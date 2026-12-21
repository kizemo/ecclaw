import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { app } from 'electron'
import { unzipSync } from 'fflate'
import { paths } from './paths'
import type {
  DocumentKind,
  DocumentOutlineNode,
  DocumentPageImage,
  DocumentPreview,
  DocumentPreviewPage
} from '../shared/types'

/**
 * 第二十一阶段：文档预览（先做 PDF）。
 * 第二十二阶段：补 DOCX 文本抽取 + PDF 单页位图渲染。
 * 第二十三阶段：补 PPTX / XLSX 文本抽取（复用同一套 zip + XML 路径）。
 * 第二十四阶段：XLSX 日期还原（读 styles.xml 的 numberFormat，序列号 → 日期）。
 * 第二十五阶段：XLSX 照搬 Excel 显示样式（日期/数字统一按 formatCode 渲染）+ DOCX 表格转 Markdown。
 * 第三十阶段：PDF 多页缩略图（按目标宽度归一渲染）+ 渲染参数（page / scale）暴露到界面。
 * 第三十一阶段：PDF 目录（书签）解析 + 可指定页码范围抽取（startPage / endPage）。
 *
 * 设计约束（本阶段）：
 *   - **只读**：只读文件库里已有的文件，不写回、不改用户数据；
 *   - **本地**：不外发任何内容，不联网（解析/渲染全在本进程完成）；
 *   - **Office 纯 JS**：fflate 解 zip，**只解需要的条目**（不解图片/媒体，避免 zip 炸弹）；
 *   - **PDF 位图用 @napi-rs/canvas**（N-API，ABI 稳定，Electron 可直接加载）；
 *     位图只给界面试用，agent 仍然读文本（不把 base64 灌进模型上下文）。
 *
 * 抽取出来的文字会做 NFKC 归一化：PDF 的 ToUnicode 常把「色」映射成康熙部首「⾊」，
 * 归一化后才是人能读、agent 能用的文本。
 */

const PDF_MAGIC = '%PDF-'
const ZIP_MAGIC = 'PK\u0003\u0004'
const DOCX_ENTRY = 'word/document.xml'
const PPTX_PRESENTATION_ENTRY = 'ppt/presentation.xml'
const XLSX_WORKBOOK_ENTRY = 'xl/workbook.xml'
/** 单文件上限（超过就不预览，避免把超大文件读进内存） */
const MAX_FILE_BYTES = 64 * 1024 * 1024
/** 单个 zip 条目解压后的上限（防 zip 炸弹：只要需要的条目，且每个条目也有上限） */
const MAX_ENTRY_BYTES = 16 * 1024 * 1024
/** 最多抽多少页 */
const MAX_PAGES = 200
/** 最多抽多少字 */
const MAX_CHARS = 200_000
/** 位图渲染缩放范围 */
const MIN_SCALE = 0.5
const MAX_SCALE = 3
/** 缩略图默认目标宽度（像素）：比 scale 更贴近「导航条」的语义 */
const THUMB_WIDTH = 132
/** 缩略图宽度上下限 */
const MIN_THUMB_WIDTH = 48
const MAX_THUMB_WIDTH = 400
/** 一次最多渲染多少张缩略图（防止一次渲染几十页把主进程卡住） */
const MAX_THUMBS = 24
/** 目录最大层数（畸形文件里可能有自引用 → 限深） */
const MAX_OUTLINE_DEPTH = 8

/** 文件库根目录（文件库 = <state>/file-library/files 下的平铺文件） */
function libraryRoot(): string {
  return path.join(paths.fileLibraryDir(), 'files')
}

/**
 * 路径守卫：只允许文件库根目录内的文件。
 * 比 library.readFile 的 startsWith 更严（用 path.relative 判越界），
 * 并且比一次真实路径（防符号链接绕出去）。
 */
export function resolveLibraryFile(filePath: string): string {
  const root = path.resolve(libraryRoot())
  const resolved = path.resolve(filePath)
  const rel = path.relative(root, resolved)
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('路径越界：只允许访问文件库内的文件')
  // 符号链接逃逸：真实路径必须仍在根目录内
  try {
    const realRoot = fs.realpathSync(root)
    const real = fs.realpathSync(resolved)
    const realRel = path.relative(realRoot, real)
    if (realRel.startsWith('..') || path.isAbsolute(realRel)) throw new Error('路径越界：只允许访问文件库内的文件')
  } catch (e) {
    if (e instanceof Error && /路径越界/.test(e.message)) throw e
    /* 根目录或文件不存在 → 后面按「文件不存在」处理 */
  }
  return resolved
}

/** 读 fd 的一段（越界自动截短） */
function readAt(fd: number, position: number, length: number): Buffer {
  const buf = Buffer.alloc(Math.max(0, length))
  const n = fs.readSync(fd, buf, 0, buf.length, position)
  return n === buf.length ? buf : buf.subarray(0, n)
}

/**
 * 列 zip 的中央目录条目名（不解压、不读正文）。
 *
 * 为什么不用「探头部/尾部找子串」：条目名散落在 zip 里，靠子串匹配会
 *   ①误判（压缩数据里碰巧出现同样的字节）；
 *   ②漏判（条目在文件中部时，头尾都探不到）。
 * 中央目录（EOCD 指向）里一定列着全部条目名，读它最准也最省（只读目录，不碰正文）。
 */
function listZipEntryNames(filePath: string): string[] {
  let fd = -1
  try {
    fd = fs.openSync(filePath, 'r')
    const size = fs.fstatSync(fd).size
    const tailLen = Math.min(size, 64 * 1024)
    const tail = readAt(fd, size - tailLen, tailLen)
    // EOCD（PK\x05\x06）可能有 comment → 从后往前找最后一个
    let eocd = -1
    for (let i = tail.length - 4; i >= 0; i--) {
      if (tail[i] === 0x50 && tail[i + 1] === 0x4b && tail[i + 2] === 0x05 && tail[i + 3] === 0x06) {
        eocd = i
        break
      }
    }
    if (eocd < 0 || eocd + 22 > tail.length) return []
    const cdSize = tail.readUInt32LE(eocd + 12)
    const cdOffset = tail.readUInt32LE(eocd + 16)
    if (cdSize === 0 || cdOffset + cdSize > size) return []
    const cd = readAt(fd, cdOffset, cdSize)
    const names: string[] = []
    let p = 0
    // 中央目录文件头：文件名长度 @28、扩展长度 @30、注释长度 @32、文件名 @46
    while (p + 46 <= cd.length) {
      if (cd[p] !== 0x50 || cd[p + 1] !== 0x4b || cd[p + 2] !== 0x01 || cd[p + 3] !== 0x02) break
      const nameLen = cd.readUInt16LE(p + 28)
      const extraLen = cd.readUInt16LE(p + 30)
      const commentLen = cd.readUInt16LE(p + 32)
      names.push(cd.subarray(p + 46, p + 46 + nameLen).toString('utf8'))
      p += 46 + nameLen + extraLen + commentLen
    }
    return names
  } catch {
    return []
  } finally {
    if (fd >= 0) {
      try {
        fs.closeSync(fd)
      } catch {
        /* 忽略 */
      }
    }
  }
}

/** zip 里是什么 Office 文档（按中央目录条目名判定） */
function detectZipDocumentKind(filePath: string): DocumentKind {
  const names = listZipEntryNames(filePath)
  if (names.length > 0) {
    if (names.includes(DOCX_ENTRY)) return 'docx'
    if (names.includes(PPTX_PRESENTATION_ENTRY)) return 'pptx'
    if (names.includes(XLSX_WORKBOOK_ENTRY)) return 'xlsx'
    return 'other'
  }
  // 回退：中央目录读不出来（少见）→ 探头部/尾部找标记条目名
  try {
    const fd = fs.openSync(filePath, 'r')
    try {
      const size = fs.fstatSync(fd).size
      const probeLen = Math.min(size, 128 * 1024)
      const probe = Buffer.concat([
        readAt(fd, 0, probeLen),
        readAt(fd, Math.max(0, size - probeLen), probeLen)
      ])
      if (probe.includes(DOCX_ENTRY)) return 'docx'
      if (probe.includes(PPTX_PRESENTATION_ENTRY)) return 'pptx'
      if (probe.includes(XLSX_WORKBOOK_ENTRY)) return 'xlsx'
    } finally {
      fs.closeSync(fd)
    }
  } catch {
    /* 读不了就当「其他」 */
  }
  return 'other'
}

/**
 * 按文件头判定文档类型：
 *   - `%PDF-` → pdf；
 *   - zip 头 `PK\x03\x04` → 看中央目录里的条目名：
 *     `word/document.xml` → docx，`ppt/presentation.xml` → pptx，`xl/workbook.xml` → xlsx；
 *   - `.csv` 扩展名 → csv（纯文本容器没有魔数可认，只能按扩展名认；
 *     魔数优先级更高，所以改名叫 .csv 的 PDF 仍然判 pdf）；
 *   - 其余 → other。
 */
export function detectDocumentKind(filePath: string): DocumentKind {
  try {
    const fd = fs.openSync(filePath, 'r')
    try {
      const size = fs.fstatSync(fd).size
      const head = readAt(fd, 0, Math.min(5, size))
      if (head.toString('latin1') === PDF_MAGIC) return 'pdf'
      if (head.length >= 4 && head.subarray(0, 4).toString('latin1') === ZIP_MAGIC) {
        return detectZipDocumentKind(filePath)
      }
    } finally {
      fs.closeSync(fd)
    }
  } catch {
    /* 读不了就当「其他」 */
  }
  if (/\.csv$/i.test(filePath)) return 'csv'
  return 'other'
}

/* ------------------------------ pdfjs 加载 ------------------------------ */

interface PdfTextItem {
  str?: string
  hasEOL?: boolean
  /** 文字矩阵 [a,b,c,d,e,f]：e/f 是 x/y 位置（PDF 用户空间，原点在左下，y 向上） */
  transform?: number[]
  /** 该文本项的渲染宽度 / 高度（pt） */
  width?: number
  height?: number
}
interface PdfViewport {
  width: number
  height: number
}
interface PdfPage {
  getTextContent(): Promise<{ items: unknown[] }>
  getViewport(opts: { scale: number }): PdfViewport
  render(opts: unknown): { promise: Promise<void> }
  /** 页内注释（链接 / 便笺 / 表单域）；pdfjs 有，别的实现可能没有 → 可选 + 运行时兜底 */
  getAnnotations?(): Promise<PdfAnnotation[]>
  /** MediaBox（未缩放）：[x1, y1, x2, y2]；读不到就不给页面尺寸 */
  view?: number[]
  /** 页面旋转角（0 / 90 / 180 / 270） */
  rotate?: number
  /** 标签结构（pdfjs 6 起挂在**页**上，不是文档上）；没有这方法的实现就跳过 */
  getStructTree?(): Promise<PdfStructNode>
  /** 页面绘制指令表（判「这一页有没有画图片」用）；没有这方法的实现就跳过 */
  getOperatorList?(): Promise<{ fnArray: number[]; argsArray: unknown[][] }>
}
/** PDF 标签结构节点（pdfjs StructTreeNode） */
interface PdfStructNode {
  role?: string
  lang?: string
  children?: PdfStructNode[]
}
interface PdfOutlineItem {
  title?: string
  dest?: unknown
  items?: PdfOutlineItem[]
}
/** PDF 注释（pdfjs getAnnotations 的返回项，只取用得到的字段） */
interface PdfAnnotation {
  subtype?: string
  /** 外部链接目标 */
  url?: string
  /** 注释正文 */
  contentsObj?: { str?: string }
  /** 注释作者 */
  titleObj?: { str?: string }
  /** 表单域字段名 */
  fieldName?: string
  /** 表单域已填值 */
  fieldValue?: string
  /** 内部跳转目标 */
  dest?: unknown
}
interface PdfDocument {
  numPages: number
  getPage(n: number): Promise<PdfPage>
  /** 目录（书签）；pdfjs 有，别的实现可能没有 → 用可选方法 + 运行时兜底 */
  getOutline?(): Promise<PdfOutlineItem[] | null>
  /** 命名目标 → 目标数组 */
  getDestination?(id: string): Promise<unknown>
  /** 页面引用 → 0 起的页序号 */
  getPageIndex?(ref: unknown): Promise<number>
  /** 文档元数据（Info 字典）；pdfjs 有 → 可选 + 运行时兜底 */
  getMetadata?(): Promise<{ info?: Record<string, unknown> }>
  /**
   * 标记信息（catalog 的 /MarkInfo）：pdfjs 有 → 可选 + 运行时兜底。
   * pdfjs 把它解析成 `Map([["Marked", true]])`，不是普通对象。
   */
  getMarkInfo?(): Promise<Map<string, unknown> | { Marked?: boolean } | null>
  /** 页码标签（catalog 的 /PageLabels）：pdfjs 有 → 可选 + 运行时兜底 */
  getPageLabels?(): Promise<string[] | null>
  /** 内嵌附件（catalog 的 /Names /EmbeddedFiles）；pdfjs 有 → 可选 + 运行时兜底 */
  getAttachments?(): Promise<
    Map<string, { filename?: string; rawFilename?: string; description?: string }> | null
  >
  /** 内嵌附件的字节内容（pdfjs 是按需拉的，getAttachments 只给元信息） */
  getAttachmentContent?(id: string): Promise<Uint8Array | null>
}
interface PdfjsModule {
  getDocument(opts: unknown): { promise: Promise<PdfDocument> }
  /** 绘制操作符编号表（运行时提供）：按指令名取编号，不写死数字 */
  OPS?: Record<string, number>
}

let pdfjsCache: PdfjsModule | null = null

/**
 * 加载 pdfjs-dist 的 legacy 构建。
 * 为什么用 createRequire 而不是 import()：主进程产物是 CJS，
 * 打包器会把 import() 改写成 require()，而 pdfjs 只发 ESM（.mjs）→ require 会炸。
 * Electron 的 Node 24 支持 require(ESM)（pdfjs 无顶层 await，已实测）。
 */
function loadPdfjs(): PdfjsModule {
  if (pdfjsCache) return pdfjsCache
  const req = createRequire(path.join(app.getAppPath(), 'ecclaw-pdfjs-anchor.cjs'))
  pdfjsCache = req('pdfjs-dist/legacy/build/pdf.mjs') as PdfjsModule
  return pdfjsCache
}

/**
 * pdfjs 资源目录 URL（cmaps / standard_fonts）。
 * 开发态与打包态都以 app.getAppPath() 为根：打包后 = <install>/resources/app，
 * node_modules 随包（asar:false），同一表达式通吃。
 * pdfjs 的 getFactoryUrlProp 要求 baseUrl 以 "/" 结尾，Windows 反斜杠结尾会被拒 ⇒ 统一正斜杠。
 */
function pdfjsResourceUrl(kind: 'cmaps' | 'standard_fonts'): string {
  return path.join(app.getAppPath(), 'node_modules', 'pdfjs-dist', kind).replace(/\\/g, '/') + '/'
}

/**
 * PDF 打开参数的唯一构造入口：文本抽取与位图渲染两条路径共用（防止只改一条）。
 * C39：中文 PDF 若依赖预定义 CMap（如 UniGB-UCS2-H），不配 cMapUrl 时文本抽取为空、渲染空白
 * （环 1 零依赖探针实测）；standardFontDataUrl 统一未内嵌标准字体的字形来源。
 * 资源全部来自随包 pdfjs-dist，零联网、零新增依赖。
 */
function pdfDocumentOptions(data: Uint8Array): Record<string, unknown> {
  return {
    data,
    isEvalSupported: false,
    useSystemFonts: false,
    verbosity: 0,
    cMapUrl: pdfjsResourceUrl('cmaps'),
    cMapPacked: true,
    standardFontDataUrl: pdfjsResourceUrl('standard_fonts')
  }
}

/**
 * 页面画了多少张图片（按绘制指令数，同一张图重复绘制只算一张）。
 * 只在**整页抽不出文字**时才调用：那多半是扫描件 / 纯图示页，
 * 不说一声 agent 会把「没字」误判成解析失败（与第六十三阶段的截断提示同一思路）。
 */
async function pdfPageImageCount(page: PdfPage, pdfjs: PdfjsModule): Promise<number> {
  const ops = pdfjs.OPS
  if (!ops || typeof page.getOperatorList !== 'function') return 0
  const named = ['paintImageXObject', 'paintInlineImageXObject', 'paintImageMaskXObject']
    .map((k) => ops[k])
    .filter((v): v is number => typeof v === 'number')
  if (named.length === 0) return 0
  const paint = new Set(named)
  // 带对象 id 的指令（XObject 图片）：按 id 去重，避免同一张图重绘一次就算两张
  const byId = new Set([ops.paintImageXObject, ops.paintImageMaskXObject].filter((v): v is number => typeof v === 'number'))
  const { fnArray, argsArray } = await page.getOperatorList()
  const ids = new Set<string>()
  let inline = 0
  for (let i = 0; i < fnArray.length; i++) {
    if (!paint.has(fnArray[i])) continue
    const arg = argsArray[i]?.[0]
    if (byId.has(fnArray[i]) && typeof arg === 'string') ids.add(arg)
    else inline++
  }
  return ids.size + inline
}

/* ------------------------------ canvas 加载 ------------------------------ */

interface Canvas2D {
  fillStyle: string
  fillRect(x: number, y: number, w: number, h: number): void
  [key: string]: unknown
}
interface CanvasHandle {
  width: number
  height: number
  getContext(type: '2d'): Canvas2D
  toBuffer(type: 'image/png'): Buffer
}
interface CanvasModule {
  createCanvas(width: number, height: number): CanvasHandle
  DOMMatrix: unknown
  ImageData: unknown
  Path2D: unknown
}

let canvasCache: CanvasModule | null = null

/**
 * 加载 @napi-rs/canvas 并补齐 pdfjs 在 Node 侧渲染依赖的 Web API。
 * 只在真正要渲染位图时加载（文本预览不需要原生依赖）。
 */
function loadCanvas(): CanvasModule {
  if (canvasCache) return canvasCache
  const req = createRequire(path.join(app.getAppPath(), 'ecclaw-pdfjs-anchor.cjs'))
  const mod = req('@napi-rs/canvas') as CanvasModule
  const g = globalThis as unknown as Record<string, unknown>
  g.DOMMatrix = g.DOMMatrix ?? mod.DOMMatrix
  g.ImageData = g.ImageData ?? mod.ImageData
  g.Path2D = g.Path2D ?? mod.Path2D
  canvasCache = mod
  return mod
}

/** pdfjs 的文本项 → 可读文本（按 hasEOL 换行 + NFKC 归一化） */
function itemsToText(items: unknown[]): string {
  let out = ''
  for (const item of items as PdfTextItem[]) {
    if (typeof item.str === 'string') out += item.str
    if (item.hasEOL) out += '\n'
  }
  return normalizeText(out)
}

/** 统一清洗：NFKC + 行尾/空白归一化 */
function normalizeText(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/* ------------------------------ PDF 表格重建 ------------------------------ */

/** 参与表格重建的文本片段（坐标齐全的 pdfjs text item） */
interface PdfTableRun {
  /** 文本内容 */
  str: string
  /** 左边缘 x（PDF 用户空间） */
  x: number
  /** 渲染宽度（pt） */
  width: number
  /** 字号（pt），用来定列间距阈值 */
  size: number
  /** 距页面顶部的距离（pt，越大越靠上） */
  top: number
}

/** 表格单元格：文本 + 该列的起始 x（列对齐判据要用） */
interface PdfTableCell {
  text: string
  x: number
}

/** 单页表格护栏：防止畸形 PDF 把预览撑爆 */
const MAX_PDF_TABLES = 20
const MAX_PDF_TABLE_ROWS = 50
const MAX_PDF_TABLE_COLS = 30

/**
 * PDF 表格结构重建：把「按行摊平的文字」还原成行列。
 *
 * 为什么用「列起始 x 对齐」判定表格：两端对齐的正文每行字数不同，
 * 列起点必然错位；真表格的每一列在所有行里都从同一个 x 起笔。
 * 这条判据能把正文段落与真表格区分开，避免整页正文被误判成一张大表。
 *
 * 只做「追加」不做「删除」：正文行原样保留，表格块另起一段补在后面；
 * 没有表格的 PDF 输出与改造前逐字节一致。
 */
function pdfTableBlocks(items: unknown[], viewport: PdfViewport): string[] {
  const runs: PdfTableRun[] = []
  for (const raw of items as PdfTextItem[]) {
    const str = typeof raw.str === 'string' ? raw.str : ''
    if (!str.trim()) continue
    const tf = raw.transform
    if (!Array.isArray(tf) || tf.length < 6) continue
    const x = Number(tf[4])
    const y = Number(tf[5])
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    const width = Number(raw.width)
    runs.push({
      str,
      x,
      width: Number.isFinite(width) ? width : 0,
      size: Math.abs(Number(tf[3])) || Math.abs(Number(tf[0])) || 10,
      top: viewport.height - y
    })
  }
  if (runs.length === 0) return []

  // 聚行：同一基线的文字 top 相差不超过 3pt；锚点固定取本行第一项，避免行内漂移
  const rowRuns: PdfTableRun[][] = []
  for (const run of runs) {
    const cur = rowRuns[rowRuns.length - 1]
    if (cur && Math.abs(run.top - cur[0].top) <= 3) cur.push(run)
    else rowRuns.push([run])
  }

  // 聚列：行内按 x 升序；与前一段文字的右边界拉开超过阈值就另起一格
  const rowCells: PdfTableCell[][] = []
  for (const row of rowRuns) {
    const sorted = [...row].sort((a, b) => a.x - b.x)
    const cells: PdfTableCell[] = []
    let buf = ''
    let cellX = sorted[0]?.x ?? 0
    let prev: PdfTableRun | null = null
    for (const run of sorted) {
      if (prev) {
        const gap = run.x - (prev.x + prev.width)
        if (gap > Math.max(4, 0.8 * run.size)) {
          cells.push({ text: buf.trim(), x: cellX })
          buf = ''
          cellX = run.x
        }
      } else {
        cellX = run.x
      }
      // 拉丁词之间补空格（PDF 里词间空格常被丢掉），中文之间直接相连
      if (prev && /[A-Za-z0-9]$/.test(prev.str) && /^[A-Za-z0-9]/.test(run.str)) buf += ' '
      buf += run.str
      prev = run
    }
    cells.push({ text: buf.trim(), x: cellX })
    rowCells.push(cells)
  }

  // 分区：≥2 格的行才算候选表行，连续的候选行构成一个区域
  const regions: PdfTableCell[][][] = []
  let region: PdfTableCell[][] = []
  for (const cells of rowCells) {
    if (cells.length >= 2) region.push(cells)
    else if (region.length > 0) {
      regions.push(region)
      region = []
    }
  }
  if (region.length > 0) regions.push(region)

  const blocks: string[] = []
  for (const regionRows of regions) {
    if (regionRows.length < 2) continue
    const cols = regionRows[0].length
    if (regionRows.some((r) => r.length !== cols)) continue
    // 列起始 x 对齐：首行与末行逐列比（容差 6pt）——这是区分真表格与正文的关键判据
    const first = regionRows[0]
    const last = regionRows[regionRows.length - 1]
    let aligned = true
    for (let k = 0; k < cols; k++) {
      if (Math.abs(first[k].x - last[k].x) > 6) {
        aligned = false
        break
      }
    }
    if (!aligned) continue

    const lines: string[] = ['[表格]']
    for (const cells of regionRows.slice(0, MAX_PDF_TABLE_ROWS)) {
      let line = cells
        .slice(0, MAX_PDF_TABLE_COLS)
        .map((c) => c.text)
        .join(' | ')
      if (cells.length > MAX_PDF_TABLE_COLS) line += ` | ...(共${cells.length}列)`
      lines.push(line)
    }
    if (regionRows.length > MAX_PDF_TABLE_ROWS) lines.push(`...(共${regionRows.length}行)`)
    blocks.push(normalizeText(lines.join('\n')))
    if (blocks.length >= MAX_PDF_TABLES) break
  }
  return blocks
}

/* ------------------------------ DOCX 抽取 ------------------------------ */

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
}

/** 段落 → 文本：保留 w:t 内容、制表符、换行 */
function docxParagraphText(paragraph: string): string {
  const out: string[] = []
  const re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:(tab|br|cr)\s*\/>/g
  for (const m of paragraph.matchAll(re)) {
    if (m[1] !== undefined) out.push(decodeXmlEntities(m[1]))
    else if (m[2] === 'tab') out.push('\t')
    else out.push('\n')
  }
  return out.join('')
}

/* ---------------------- DOCX 结构：标题 / 列表 / 富文本 / 页眉脚注 ---------------------- */

const DOCX_STYLES_ENTRY = 'word/styles.xml'
const DOCX_NUMBERING_ENTRY = 'word/numbering.xml'
const DOCX_FOOTNOTES_ENTRY = 'word/footnotes.xml'
/** 尾注部件（与 footnotes.xml 同构，w:endnote 换 w:footnote） */
const DOCX_ENDNOTES_ENTRY = 'word/endnotes.xml'
const DOCX_SETTINGS_ENTRY = 'word/settings.xml'
const DOCX_HEADER_RE = /^word\/header\d*\.xml$/
const DOCX_FOOTER_RE = /^word\/footer\d*\.xml$/
const DOCX_RELS_ENTRY = 'word/_rels/document.xml.rels'
const DOCX_COMMENTS_ENTRY = 'word/comments.xml'
/** 批注扩展部件：记录批注之间的回复关系（paraId → paraIdParent） */
const DOCX_COMMENTS_EXTENDED_ENTRY = 'word/commentsExtended.xml'
/** 图表部件（word/charts/chartN.xml） */
const DOCX_CHART_RE = /^word\/charts\/chart\d*\.xml$/
/** SmartArt 数据部件（word/diagrams/dataN.xml） */
const DOCX_DIAGRAM_RE = /^word\/diagrams\/data\d*\.xml$/
/** OLE 嵌入对象部件（word/embeddings/*：Excel / Word / PDF 之类） */
const DOCX_EMBEDDING_RE = /^word\/embeddings\/[^/]+$/
/** 自定义 XML 数据部件（customXml/itemN.xml；itemProps 只是元数据，不算） */
const DOCX_CUSTOM_XML_RE = /^customXml\/item\d*\.xml$/
/** 主题部件（word/theme/themeN.xml：配色与主题字体） */
const DOCX_THEME_RE = /^word\/theme\/theme\d*\.xml$/
/** 最多读几个 OLE 嵌入对象（防大文件里塞一堆） */
const MAX_DOCX_EMBEDDINGS = 20

/** DOCX 内嵌图片部件（word/media/*）：读文件头拿原生像素 */
const DOCX_MEDIA_RE = /^word\/media\/[^/]+$/
/** 最多输出多少个书签名 */
const MAX_DOCX_BOOKMARKS = 40
/** 最多输出多少个块级内容控件 */
const MAX_DOCX_CONTENT_CONTROLS = 20

/** 最多读多少个图片部件（防止畸形文档把 zip 全解出来） */
const MAX_DOCX_MEDIA = 60
/** 自定义 XML 正文最多显示多少字符 */
const MAX_CUSTOM_XML_CHARS = 400

/** OOXML 三兄弟共用的文档属性部件（DOCX / XLSX / PPTX 位置相同） */
const DOC_CORE_PROPS_ENTRY = 'docProps/core.xml'
/** app.xml：应用 / 公司 / 页数 / 字数（三格式位置相同） */
const DOC_APP_PROPS_ENTRY = 'docProps/app.xml'
/** custom.xml：用户自定义属性（三格式位置相同） */
const DOC_CUSTOM_PROPS_ENTRY = 'docProps/custom.xml'

/** core.xml 里对阅读有用的元数据（空字段不输出） */
interface DocCoreProps {
  title: string
  creator: string
  lastModifiedBy: string
  modified: string
}

/**
 * 解析 `docProps/core.xml`。
 * XML 前缀可以任意绑定，`dc:` / `cp:` / `dcterms:` 只是惯例，
 * 所以只认本地名（`<任意前缀:title>`），不硬编码前缀。
 */
function parseCoreProps(xml: string): DocCoreProps {
  const pick = (local: string): string => {
    const re = new RegExp(
      `<(?:[\\w.-]+:)?${local}\\b[^>]*>([\\s\\S]*?)</(?:[\\w.-]+:)?${local}>`
    )
    return decodeXmlEntities(re.exec(xml)?.[1] ?? '').trim()
  }
  return {
    title: pick('title'),
    creator: pick('creator'),
    lastModifiedBy: pick('lastModifiedBy'),
    modified: pick('modified')
  }
}

/** `docProps/app.xml` 里对阅读有用的字段（空字段不输出） */
interface DocAppProps {
  application: string
  company: string
  pages: string
  words: string
}

/** `docProps/custom.xml` 的一条自定义属性 */
interface DocCustomProp {
  name: string
  value: string
}

/**
 * 解析 `docProps/app.xml`。
 * 与 core.xml 一样按**本地名**匹配（前缀可任意绑定）；只取有阅读价值的字段。
 */
function parseAppProps(xml: string): DocAppProps {
  const pick = (local: string): string => {
    const re = new RegExp(
      `<(?:[\\w.-]+:)?${local}\\b[^>]*>([\\s\\S]*?)</(?:[\\w.-]+:)?${local}>`
    )
    return decodeXmlEntities(re.exec(xml)?.[1] ?? '').trim()
  }
  return {
    application: pick('Application'),
    company: pick('Company'),
    pages: pick('Pages'),
    words: pick('Words')
  }
}

/**
 * 解析 `docProps/custom.xml`：`<property name="…">` + 任意 `vt:*` 值。
 * 值为多段（如 `vt:vector`）时按出现顺序拼成 `a, b`；空名或空值跳过。
 */
function parseCustomProps(xml: string): DocCustomProp[] {
  const out: DocCustomProp[] = []
  for (const m of xml.matchAll(
    /<(?:[\w.-]+:)?property\b([^>]*)>([\s\S]*?)<\/(?:[\w.-]+:)?property>/g
  )) {
    const name = decodeXmlEntities(/\bname="([^"]*)"/.exec(m[1])?.[1] ?? '').trim()
    const value = decodeXmlEntities(
      m[2].replace(/<\/(?:[\w.-]+:)?(?:lpstr|lpwstr|bstr)\s*>/g, ', ').replace(/<[^>]+>/g, '')
    )
      .trim()
      .replace(/,\s*$/, '')
    if (name && value) out.push({ name, value })
  }
  return out
}

/**
 * docProps 家族 → 置顶行：core + app 合成一行 `[文档信息]`，custom 单独一行 `[自定义属性]`。
 * 空字段逐个省略；全部为空返回空数组（不出噪音行）。
 */
function docPropsLines(coreXml: string, appXml: string, customXml: string): string[] {
  const props = parseCoreProps(coreXml)
  const app = parseAppProps(appXml)
  const parts: string[] = []
  if (props.title) parts.push(`标题: ${props.title}`)
  if (props.creator) parts.push(`作者: ${props.creator}`)
  if (props.lastModifiedBy) parts.push(`修改人: ${props.lastModifiedBy}`)
  if (props.modified) parts.push(`修改时间: ${props.modified}`)
  if (app.application) parts.push(`应用: ${app.application}`)
  if (app.company) parts.push(`公司: ${app.company}`)
  if (app.pages) parts.push(`页数: ${app.pages}`)
  if (app.words) parts.push(`字数: ${app.words}`)
  const lines: string[] = []
  if (parts.length > 0) lines.push(`[文档信息] ${parts.join(' · ')}`)
  const custom = parseCustomProps(customXml)
  if (custom.length > 0) {
    lines.push(`[自定义属性] ${custom.map((p) => `${p.name}: ${p.value}`).join(' · ')}`)
  }
  return lines
}

/** DOCX 要抽的部件：正文 + 样式 + 编号 + 脚注尾注 + 页眉页脚 + 超链接关系 + 批注（含回复链）+ 文档属性 */
interface DocxParts {
  document: string
  styles: string
  numbering: string
  footnotes: string
  endnotes: string
  /** 文档级设置（documentProtection 文档保护在这里） */
  settings: string
  /** 页眉部件：zip 内路径（word/headerN.xml）+ xml（类型标注要靠路径对上 sectPr 的 r:id） */
  headers: Array<{ name: string; xml: string }>
  footers: Array<{ name: string; xml: string }>
  rels: string
  comments: string
  /** 批注回复的线程结构（可缺失） */
  commentsExtended: string
  /** 图形部件（图表 / SmartArt）：zip 内路径 → xml */
  graphics: Record<string, string>
  /** OLE 嵌入对象部件：zip 内路径 → 字节数（读不出大小就没有这条） */
  embeddings: Record<string, number>
  /** 自定义 XML 数据部件：部件名 → xml 原文 */
  customXml: Array<{ name: string; xml: string }>
  /** 内嵌图片部件：zip 内路径 → 字节（读文件头拿原生像素） */
  media: Record<string, Uint8Array>
  /** 主题部件（word/theme/themeN.xml）：配色与主题字体 */
  theme: string
  coreProps: string
  appProps: string
  customProps: string
}

/** 缩进哨兵：归一化会把连续空格压成一个，所以先用哨兵占位，最后再还原成空格 */
const DOCX_INDENT = '\u0000'

/**
 * 自定义 XML 部件里有没有实际数据。
 * 空容器（比如 Word 模板里那个空的参考文献表 `<b:Sources …/>`）不算内容 → 不出标记。
 */
function customXmlHasContent(xml: string): boolean {
  const body = xml.replace(/<\?xml[^>]*\?>/i, '').trim()
  const tags = body.match(/<[A-Za-z_][\w.:-]*[\s>/]/g)
  return (tags?.length ?? 0) > 1
}

interface DocxStyleInfo {
  name: string
  /** 标题级别（1~9）；不是标题为 null */
  headingLevel: number | null
}

/** 样式名 → 标题级别：认「heading 1」「标题 1」（Word 中文版样式名） */
function headingLevelFromStyleName(name: string): number | null {
  const m = /^(?:heading|标题)\s*(\d{1,2})$/i.exec(name.trim())
  if (!m) return null
  const lv = Number(m[1])
  return lv >= 1 && lv <= 9 ? lv : null
}

/** styles.xml → styleId → { 名称, 标题级别 } */
function parseDocxStyles(xml: string): Map<string, DocxStyleInfo> {
  const map = new Map<string, DocxStyleInfo>()
  if (!xml) return map
  for (const m of xml.matchAll(/<w:style\b[^>]*>([\s\S]*?)<\/w:style>/g)) {
    const styleId = /\bw:styleId="([^"]*)"/.exec(m[0])?.[1] ?? ''
    if (!styleId) continue
    const body = m[1]
    const name = decodeXmlEntities(/\bw:name\b[^>]*\bw:val="([^"]*)"/.exec(body)?.[1] ?? '')
    const outline = Number(/<w:outlineLvl\b[^>]*\bw:val="(\d+)"/.exec(body)?.[1] ?? Number.NaN)
    const level = Number.isFinite(outline) ? outline + 1 : headingLevelFromStyleName(name)
    map.set(styleId, { name, headingLevel: level })
  }
  return map
}

interface DocxNumLevel {
  numFmt: string
  lvlText: string
  start: number
}

interface DocxNumbering {
  /** numId → abstractNumId */
  nums: Map<string, string>
  /** abstractNumId → ilvl → 级别定义 */
  levels: Map<string, Map<number, DocxNumLevel>>
}

/** numbering.xml → 编号定义 */
function parseDocxNumbering(xml: string): DocxNumbering {
  const nums = new Map<string, string>()
  const levels = new Map<string, Map<number, DocxNumLevel>>()
  if (!xml) return { nums, levels }
  for (const m of xml.matchAll(/<w:abstractNum\b[^>]*>([\s\S]*?)<\/w:abstractNum>/g)) {
    const absId = /\bw:abstractNumId="([^"]*)"/.exec(m[0])?.[1] ?? ''
    if (!absId) continue
    const lv = new Map<number, DocxNumLevel>()
    for (const lm of m[1].matchAll(/<w:lvl\b[^>]*>([\s\S]*?)<\/w:lvl>/g)) {
      const ilvl = Number(/\bw:ilvl="(\d+)"/.exec(lm[0])?.[1] ?? Number.NaN)
      if (!Number.isFinite(ilvl)) continue
      const body = lm[1]
      const start = Number(/\bw:start\b[^>]*\bw:val="(\d+)"/.exec(body)?.[1] ?? '1')
      lv.set(ilvl, {
        numFmt: /\bw:numFmt\b[^>]*\bw:val="([^"]*)"/.exec(body)?.[1] ?? 'decimal',
        lvlText: decodeXmlEntities(/\bw:lvlText\b[^>]*\bw:val="([^"]*)"/.exec(body)?.[1] ?? ''),
        start: Number.isFinite(start) && start > 0 ? start : 1
      })
    }
    levels.set(absId, lv)
  }
  for (const m of xml.matchAll(/<w:num\b[^>]*>([\s\S]*?)<\/w:num>/g)) {
    const numId = /\bw:numId="([^"]*)"/.exec(m[0])?.[1] ?? ''
    const absId = /\bw:abstractNumId\b[^>]*\bw:val="([^"]*)"/.exec(m[1])?.[1] ?? ''
    if (numId && absId) nums.set(numId, absId)
  }
  return { nums, levels }
}

/** 26 → z，27 → aa */
function toAlpha(value: number): string {
  let n = Math.max(1, Math.floor(value))
  let out = ''
  while (n > 0) {
    const rest = (n - 1) % 26
    out = String.fromCharCode(65 + rest) + out
    n = Math.floor((n - 1) / 26)
  }
  return out
}

const ROMAN_TABLE: Array<[number, string]> = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
]

/** 4 → iv（罗马数字上限 3999） */
function toRoman(value: number): string {
  let n = Math.floor(value)
  if (!Number.isFinite(n) || n < 1 || n > 3999) return String(value)
  let out = ''
  for (const [num, sym] of ROMAN_TABLE) {
    while (n >= num) {
      out += sym
      n -= num
    }
  }
  return out
}

const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']

/** 中文数字（1~9999），用于 chineseCounting 一类的编号格式 */
function toChineseNumber(value: number): string {
  const n = Math.floor(value)
  if (!Number.isFinite(n) || n < 1) return String(value)
  if (n < 10) return CN_DIGITS[n]
  if (n < 20) return '十' + (n % 10 ? CN_DIGITS[n % 10] : '')
  if (n < 100) {
    const t = Math.floor(n / 10)
    const o = n % 10
    return CN_DIGITS[t] + '十' + (o ? CN_DIGITS[o] : '')
  }
  if (n < 1000) {
    const h = Math.floor(n / 100)
    const rest = n % 100
    if (rest === 0) return CN_DIGITS[h] + '百'
    return CN_DIGITS[h] + '百' + (rest < 10 ? '零' + CN_DIGITS[rest] : toChineseNumber(rest))
  }
  const k = Math.floor(n / 1000)
  const rest = n % 1000
  if (rest === 0) return CN_DIGITS[k] + '千'
  return CN_DIGITS[k] + '千' + (rest < 100 ? '零' + toChineseNumber(rest) : toChineseNumber(rest))
}

/** 编号格式 → 编号文本 */
function formatListNumber(value: number, numFmt: string): string {
  switch (numFmt) {
    case 'lowerLetter':
      return toAlpha(value).toLowerCase()
    case 'upperLetter':
      return toAlpha(value)
    case 'lowerRoman':
      return toRoman(value).toLowerCase()
    case 'upperRoman':
      return toRoman(value)
    case 'chineseCounting':
    case 'chineseCountingThousand':
    case 'ideographTraditional':
      return toChineseNumber(value)
    case 'none':
      return ''
    default:
      return String(value)
  }
}

/** 渲染一个列表项的编号文本（按 lvlText 模板替换 %1/%2…），并推进该 numId 的计数器 */
function docxListLabel(
  numbering: DocxNumbering,
  numId: string,
  ilvl: number,
  counters: Map<string, number[]>
): string {
  const absId = numbering.nums.get(numId)
  const lvls = absId ? numbering.levels.get(absId) : undefined
  const lvl = lvls?.get(ilvl)
  if (!lvl) return ''
  const cs = counters.get(numId) ?? []
  while (cs.length < ilvl) cs.push(0)
  // 本级 +1（首次从 start 开始），更深层级清零
  cs[ilvl] = (cs[ilvl] ?? lvl.start - 1) + 1
  cs.length = ilvl + 1
  counters.set(numId, cs)
  const template = lvl.lvlText || (lvl.numFmt === 'bullet' ? '•' : '%1.')
  if (lvl.numFmt === 'bullet') return template
  return template.replace(/%(\d)/g, (_m, d: string) => {
    const idx = Number(d) - 1
    const fmt = lvls?.get(idx)?.numFmt ?? 'decimal'
    return formatListNumber(cs[idx] ?? 0, fmt)
  })
}

interface DocxParaProps {
  headingLevel: number | null
  numId: string
  ilvl: number
}

/** 段落属性：标题级别 / 列表编号（只看段落自己的 pPr） */
function docxParagraphProps(paragraph: string, styles: Map<string, DocxStyleInfo>): DocxParaProps {
  // pPr 里嵌着 pPrChange 时，非贪婪正则会在**内层旧 pPr** 的 </w:pPr> 处提前收尾
  // → 旧属性被当成当前属性（段落会渲染成错误的标题级别）。先剥掉修订子元素再取。
  const pPr = /<w:pPr(?:\s[^>]*)?>([\s\S]*?)<\/w:pPr>/.exec(stripPropRevisions(paragraph))?.[1] ?? ''
  const styleId = /\bw:pStyle\b[^>]*\bw:val="([^"]*)"/.exec(pPr)?.[1] ?? ''
  let headingLevel = styles.get(styleId)?.headingLevel ?? null
  if (headingLevel === null) {
    const outline = Number(/<w:outlineLvl\b[^>]*\bw:val="(\d+)"/.exec(pPr)?.[1] ?? Number.NaN)
    if (Number.isFinite(outline)) headingLevel = outline + 1
  }
  const numId = /\bw:numId\b[^>]*\bw:val="([^"]*)"/.exec(pPr)?.[1] ?? ''
  const ilvl = Number(/\bw:ilvl\b[^>]*\bw:val="(\d+)"/.exec(pPr)?.[1] ?? '0')
  return { headingLevel, numId, ilvl: Number.isFinite(ilvl) && ilvl > 0 ? ilvl : 0 }
}

interface DocxRun {
  text: string
  bold: boolean
  italic: boolean
  /** 字符级强调标记（颜色/底纹/高亮/下划线/删除线/上下标/着重号），没有则空串 */
  mark?: string
}

/** rPr 里某个开关是否打开（`<w:b/>` 开、`<w:b w:val="0"/>` 关） */
function docxToggleOn(rPr: string, tag: string): boolean {
  const m = new RegExp(`<${tag}((?:\\s[^>]*?)?)(/?)>`).exec(rPr)
  if (!m) return false
  const val = /\bw:val="([^"]*)"/.exec(m[1] ?? '')?.[1]
  if (val === undefined) return true
  return val !== '0' && val !== 'false' && val !== 'off'
}

/** 图片（wp:docPr）的替代文字：descr 优先、title 兜底；都空不输出（name 是「图片 N」这类噪音） */
/**
 * 剥掉属性里的**修订子元素**（w:rPrChange / w:pPrChange …）。
 * 它们内层的 <w:rPr> / <w:pPr> 记的是**旧属性**，不能当当前属性读
 * —— 不剥会把旧格式当成当前格式（格式修订文档的正文会被渲染错）。
 */
function stripPropRevisions(props: string): string {
  return props.replace(
    /<w:(?:rPr|pPr|tblPr|tcPr|trPr|sectPr)Change\b[^>]*?(?:\/>|>[\s\S]*?<\/w:(?:rPr|pPr|tblPr|tcPr|trPr|sectPr)Change>)/g,
    ''
  )
}

/** run 属性摘要（格式修订的新旧对比用） */
function docxRunPropSummary(rPr: string): string {
  const out: string[] = []
  if (docxToggleOn(rPr, 'w:b')) out.push('粗体')
  if (docxToggleOn(rPr, 'w:i')) out.push('斜体')
  if (docxToggleOn(rPr, 'w:u')) out.push('下划线')
  if (docxToggleOn(rPr, 'w:strike')) out.push('删除线')
  const sz = /\bw:sz\b[^>]*?\bw:val="(\d+)"/.exec(rPr)?.[1]
  if (sz) out.push(`字号${Number(sz) / 2}pt`)
  const color = /<w:color\b[^>]*?\bw:val="([^"]*)"/.exec(rPr)?.[1]
  if (color && color.toLowerCase() !== 'auto') out.push(`颜色${color}`)
  const hl = /<w:highlight\b[^>]*?\bw:val="([^"]*)"/.exec(rPr)?.[1]
  if (hl) out.push(`高亮${hl}`)
  return out.join('+')
}

/**
 * 十六进制颜色 → 中文色名（按色相分桶；低饱和度算灰）。
 * 认不出就回空串，调用方退回输出 hex。
 */
function hexColorName(hex: string): string {
  const h = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return ''
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  if (d === 0) {
    if (max === 0) return '黑'
    if (max === 255) return '白'
    if (max < 70) return '深灰'
    if (max < 180) return '灰'
    return '浅灰'
  }
  if (d < 25) return max < 110 ? '深灰' : '灰'
  let hue = 0
  if (max === r) hue = ((g - b) / d) % 6
  else if (max === g) hue = (b - r) / d + 2
  else hue = (r - g) / d + 4
  hue *= 60
  if (hue < 0) hue += 360
  if (hue < 15) return '红'
  if (hue < 45) return '橙'
  if (hue < 70) return '黄'
  if (hue < 165) return '绿'
  if (hue < 195) return '青'
  if (hue < 255) return '蓝'
  if (hue < 290) return '紫'
  if (hue < 345) return '粉'
  return '红'
}

/**
 * run 级「强调」属性 → 行内标记（如 `红字·底纹:蓝·下划线`）。
 * 只取作者显式标注的强调项：文字颜色 / 底纹 / 高亮 / 下划线 / 删除线 / 上下标 / 着重号。
 * 字号（每 run 都带）、字体（模板默认）不取 —— 全是噪声。
 * 黑色文字（000000）是默认色，不报；auto 也不报。
 */
function docxRunCharMark(rPr: string): string {
  const out: string[] = []
  const color = /<w:color\b[^>]*?\bw:val="([^"]*)"/.exec(rPr)?.[1] ?? ''
  // 黑色（默认）与白色（深底表头/反白的配色补偿）不报：前者是默认，后者是表格样式的对比色，都不是语义标注
  if (color && color.toLowerCase() !== 'auto' && !['000000', 'FFFFFF'].includes(color.toUpperCase())) {
    const name = hexColorName(color)
    out.push(name ? `${name}字` : `颜色:${color}`)
  }
  const fill = /<w:shd\b[^>]*?\bw:fill="([^"]*)"/.exec(rPr)?.[1] ?? ''
  if (fill && fill.toLowerCase() !== 'auto' && fill.toUpperCase() !== 'FFFFFF') {
    const name = hexColorName(fill)
    out.push(name ? `底纹:${name}` : `底纹:${fill}`)
  }
  const hl = /<w:highlight\b[^>]*?\bw:val="([^"]*)"/.exec(rPr)?.[1] ?? ''
  if (hl && hl !== 'none') {
    const map: Record<string, string> = {
      yellow: '黄', green: '绿', cyan: '青', magenta: '品红', blue: '蓝', red: '红',
      darkBlue: '深蓝', darkGreen: '深绿', darkCyan: '深青', darkMagenta: '深品红',
      darkYellow: '褐', darkGray: '深灰', lightGray: '浅灰', black: '黑', white: '白'
    }
    out.push(`高亮:${map[hl] ?? hl}`)
  }
  const uTag = /<w:u\b([^>]*)\/?>/.exec(rPr)?.[1] ?? ''
  const uVal = /\bw:val="([^"]*)"/.exec(uTag)?.[1]
  if (uVal !== undefined && uVal !== 'none') out.push('下划线')
  if (docxToggleOn(rPr, 'w:strike') || docxToggleOn(rPr, 'w:dstrike')) out.push('删除线')
  const va = /<w:vertAlign\b[^>]*?\bw:val="([^"]*)"/.exec(rPr)?.[1] ?? ''
  if (va === 'superscript') out.push('上标')
  else if (va === 'subscript') out.push('下标')
  const em = /<w:em\b[^>]*?\bw:val="([^"]*)"/.exec(rPr)?.[1] ?? ''
  if (em && em !== 'none') out.push('着重号')
  return out.join('·')
}

/** run 级字号 / 字体名（只取显式值；缺省继承 styles.xml，不做继承解析） */
function docxRunSizeFont(rPr: string): { sz: string; font: string } {
  const sz = /\bw:sz\b[^>]*?\bw:val="(\d+)"/.exec(rPr)?.[1] ?? ''
  const rf = /<w:rFonts\b([^>]*)>/.exec(rPr)?.[1] ?? ''
  // 中文字体看 eastAsia，西文看 ascii/hAnsi/cs；同一个 run 里按这个优先级取一个名字
  const font =
    /\bw:eastAsia="([^"]+)"/.exec(rf)?.[1] ??
    /\bw:ascii="([^"]+)"/.exec(rf)?.[1] ??
    /\bw:hAnsi="([^"]+)"/.exec(rf)?.[1] ??
    /\bw:cs="([^"]+)"/.exec(rf)?.[1] ??
    ''
  return { sz, font }
}

/** run 里的纯文字（只取 w:t，不含图片/分页等标记）→ 判「这个 run 有没有可见内容」 */
function docxRunPlainText(body: string): string {
  let out = ''
  for (const t of body.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)) out += t[1]
  return out
}

/** 文档正文部件的「基准字号 / 基准字体」：run 级众数（只统计有可见文字的 run） */
function docxRunFontBaseline(documentXml: string): { sz: string; font: string } {
  const szCount = new Map<string, number>()
  const fontCount = new Map<string, number>()
  for (const m of documentXml.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)) {
    const body = m[1]
    const rPr = /<w:rPr(?:\s[^>]*)?>([\s\S]*?)<\/w:rPr>/.exec(stripPropRevisions(body))?.[1] ?? ''
    const { sz, font } = docxRunSizeFont(rPr)
    if (!sz && !font) continue
    // 空白 run 不参与：Word 常把行首全角缩进写成另一种字体，那是伪信号
    if (!/\S/.test(docxRunPlainText(body))) continue
    if (sz) szCount.set(sz, (szCount.get(sz) ?? 0) + 1)
    if (font) fontCount.set(font, (fontCount.get(font) ?? 0) + 1)
  }
  const top = (m: Map<string, number>): string =>
    [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
  return { sz: top(szCount), font: top(fontCount) }
}

/** run 级字号 / 字体的跨段落状态（基准 + 当前显式值） */
interface DocxRunFontState {
  /** 全文众数字号（半磅单位） */
  baseSz: string
  /** 全文众数字体名 */
  baseFont: string
  /** 上一处显式字号（跨段落延续；缺省继承不更新） */
  curSz: string
  /** 上一处显式字体名 */
  curFont: string
  /** 当前正在报的字号（'' = 不报；标记覆盖整段同档 run，落在段落末尾） */
  markSz: string
  /** 当前正在报的字体名（'' = 不报） */
  markFont: string
}

/**
 * run 级「字号 / 字体名」→ 行内标记（`[字号12pt]` / `[字体:宋体]`）。
 *
 * 只报**与基准明显不同**的档位，否则 86% 的 run 都带 w:sz → 输出会炸：
 * - 字号：与全文众数字号相差 ≥2pt（半磅≥4）才报（1pt 之差多是表格/正文微调，属噪声）；
 * - 字体：与全文众数字体不同才报；
 * - 标记覆盖**整段同档 run**（否则标记会落在档位块中间，读起来像只标了前半句）；
 * - 空白 run 不参与判定（行首缩进的另一种字体是伪信号）。
 */
function docxRunSizeFontMark(
  sf: { sz: string; font: string },
  visible: boolean,
  state: DocxRunFontState
): string {
  if (!visible) return ''
  const out: string[] = []
  if (sf.sz && sf.sz !== state.curSz) {
    state.curSz = sf.sz
    state.markSz = state.baseSz && Math.abs(Number(sf.sz) - Number(state.baseSz)) >= 4 ? sf.sz : ''
  }
  if (state.markSz && sf.sz === state.markSz) out.push(`字号${Number(sf.sz) / 2}pt`)
  if (sf.font && sf.font !== state.curFont) {
    state.curFont = sf.font
    state.markFont = state.baseFont && sf.font !== state.baseFont ? sf.font : ''
  }
  if (state.markFont && sf.font === state.markFont) out.push(`字体:${sf.font}`)
  return out.join('·')
}

/** 段落属性摘要（格式修订的新旧对比用） */
function docxParaPropSummary(pPr: string): string {
  const out: string[] = []
  const jc = /<w:jc\b[^>]*?\bw:val="([^"]*)"/.exec(pPr)?.[1] ?? ''
  if (jc) {
    const names: Record<string, string> = {
      both: '两端对齐',
      center: '居中',
      right: '右对齐',
      left: '左对齐',
      start: '左对齐',
      end: '右对齐'
    }
    out.push(names[jc] ?? `对齐${jc}`)
  }
  const ind = /<w:ind\b([^>]*)>/.exec(pPr)?.[1] ?? ''
  const left = /\b(?:w:)?left="(-?\d+)"/.exec(ind)?.[1]
  if (left) out.push(`左缩进${Number((Number(left) / 566.929).toFixed(2))}cm`)
  const style = /\bw:pStyle\b[^>]*?\bw:val="([^"]*)"/.exec(pPr)?.[1]
  if (style) out.push(`样式${style}`)
  const numId = /\bw:numId\b[^>]*?\bw:val="([^"]*)"/.exec(pPr)?.[1]
  if (numId) out.push(`编号${numId}`)
  return out.join('+')
}

/**
 * 正文段落的**直接段落格式**行尾标记：` [段落格式: 居中 · 左缩进1cm · 段前12pt 行距1.5倍]`。
 *
 * 只看段落自身 pPr 上的作者显式格式（样式表默认不算），Markdown 抽取会丢这些信息。
 * left/start 对齐是默认值**不出**（防噪声）；缩进 twips→cm、间距 twips→pt，
 * 中文 Word 的「按行」间距（beforeLines/afterLines，100=1 行）优先于按磅值。
 * 先例：PPTX 行尾 `[链接:…]`、XLSX `[颜色:…]`。
 */
function docxParaFormatMark(paragraph: string): string {
  // 与 docxParagraphProps 同口径：先剥修订子元素，再取段落自己的 pPr（外层 pPr 在前，嵌套段落抢不到）
  const pPr = /<w:pPr(?:\s[^>]*)?>([\s\S]*?)<\/w:pPr>/.exec(stripPropRevisions(paragraph))?.[1] ?? ''
  if (!pPr) return ''
  const out: string[] = []
  const jc = /<w:jc\b[^>]*?\bw:val="([^"]*)"/.exec(pPr)?.[1] ?? ''
  const jcNames: Record<string, string> = { center: '居中', right: '右对齐', both: '两端对齐', end: '右对齐' }
  if (jc && jcNames[jc]) out.push(jcNames[jc])
  const ind = /<w:ind\b([^>]*)>/.exec(pPr)?.[1] ?? ''
  const twipsToCm = (raw: string | undefined): string | null => {
    if (raw === undefined || raw === '0') return null
    const cm = Number((Number(raw) / 566.929).toFixed(2))
    return Number.isFinite(cm) && cm !== 0 ? String(cm) : null
  }
  for (const [label, attrs] of [
    ['左缩进', ['left', 'start']],
    ['右缩进', ['right', 'end']],
    ['首行缩进', ['firstLine']],
    ['悬挂缩进', ['hanging']]
  ] as Array<[string, string[]]>) {
    for (const attr of attrs) {
      const v = twipsToCm(new RegExp(`\\bw:${attr}="(-?\\d+)"`).exec(ind)?.[1])
      if (v) {
        out.push(`${label}${v}cm`)
        break
      }
    }
  }
  const spacing = /<w:spacing\b([^>]*)>/.exec(pPr)?.[1] ?? ''
  const linesToNum = (raw: string | undefined): string | null => {
    if (raw === undefined || raw === '0') return null
    const n = Number((Number(raw) / 100).toFixed(2))
    return Number.isFinite(n) && n !== 0 ? String(n) : null
  }
  const beforeLines = linesToNum(/\bw:beforeLines="(-?\d+)"/.exec(spacing)?.[1])
  if (beforeLines) out.push(`段前${beforeLines}行`)
  else {
    const before = /\bw:before="(-?\d+)"/.exec(spacing)?.[1]
    if (before !== undefined && Number(before) > 0) out.push(`段前${Number(before) / 20}pt`)
  }
  const afterLines = linesToNum(/\bw:afterLines="(-?\d+)"/.exec(spacing)?.[1])
  if (afterLines) out.push(`段后${afterLines}行`)
  else {
    const after = /\bw:after="(-?\d+)"/.exec(spacing)?.[1]
    if (after !== undefined && Number(after) > 0) out.push(`段后${Number(after) / 20}pt`)
  }
  const line = /\bw:line="(-?\d+)"/.exec(spacing)?.[1]
  if (line !== undefined && Number(line) > 0) {
    const rule = /\bw:lineRule="([^"]*)"/.exec(spacing)?.[1] ?? 'auto'
    if (rule === 'exact') out.push(`固定行距${Number(line) / 20}pt`)
    else if (rule === 'atLeast') out.push(`最小行距${Number(line) / 20}pt`)
    else out.push(`行距${Number((Number(line) / 240).toFixed(2))}倍`)
  }
  // 段落边框（w:pBdr）：线型 + 粗细（w:sz 是八分之一磅，sz=4 → 0.5pt）+ 非 auto 颜色；
  // 四边同款压成 `四边框实线(0.5pt)`，否则逐边 `上框双线(1pt)`。
  const pBdr = /<w:pBdr\b[^>]*>([\s\S]*?)<\/w:pBdr>/.exec(pPr)?.[1] ?? ''
  if (pBdr) {
    const edgeDescs = docxBorderEdgeDescs(pBdr)
    const descs = edgeDescs.map((e) => e.desc)
    if (descs.length === 4 && new Set(descs).size === 1) out.push(`四边${descs[0]}`)
    else for (const e of edgeDescs) out.push(`${e.label}${e.desc}`)
  }
  if (out.length === 0) return ''
  return ` [段落格式: ${out.join(' · ')}]`
}

/**
 * 段落里的**格式修订**标记：`[格式修订+alice(2026-11-03T10:00:00Z): 原属性 → 新属性]`。
 *
 * w:rPrChange = run 属性改过，w:pPrChange = 段落属性改过；
 * 两者内层的 rPr / pPr 是**旧属性**，与当前属性对比后给出差异。
 */
function docxFormatRevisionMarks(paragraph: string): string[] {
  const out: string[] = []
  const push = (attrs: string, oldProps: string, newProps: string): void => {
    if (!oldProps && !newProps) return
    const author = /\bw:author="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const date = /\bw:date="([^"]*)"/.exec(attrs)?.[1] ?? ''
    out.push(
      `[格式修订+${author}${date ? `(${date})` : ''}: ${oldProps || '无格式'} → ${newProps || '无格式'}]`
    )
  }
  for (const el of xmlElements(paragraph, 'rPr')) {
    const change = xmlElements(el.body, 'rPrChange')[0]
    if (!change) continue
    const oldProps = docxRunPropSummary(
      stripPropRevisions(xmlElements(change.body, 'rPr')[0]?.body ?? '')
    )
    const newProps = docxRunPropSummary(stripPropRevisions(el.body))
    push(change.open, oldProps, newProps)
  }
  for (const el of xmlElements(paragraph, 'pPr')) {
    const change = xmlElements(el.body, 'pPrChange')[0]
    if (!change) continue
    const oldProps = docxParaPropSummary(
      stripPropRevisions(xmlElements(change.body, 'pPr')[0]?.body ?? '')
    )
    const newProps = docxParaPropSummary(stripPropRevisions(el.body))
    push(change.open, oldProps, newProps)
  }
  return out
}

/** 纸张类型（按 twips 匹配，容差 2 twips；横竖都试） */
function docxPaperName(w: number, h: number): string {
  const papers: Array<[string, number, number]> = [
    ['A3', 16838, 23811],
    ['A4', 11906, 16838],
    ['A5', 8391, 11906],
    ['Letter', 12240, 15840],
    ['Legal', 12240, 20160]
  ]
  const a = Math.min(w, h)
  const b = Math.max(w, h)
  for (const [name, pw, ph] of papers) {
    if (Math.abs(a - pw) <= 2 && Math.abs(b - ph) <= 2) return name
  }
  return ''
}

/**
 * 页面设置（w:sectPr）：纸张 + 方向 + 页边距 → `[页面设置] A4 纵向 · 边距 上2.54cm …`
 *
 * - 纸张按 pgSz 的 twips 匹配（A4 = 11906×16838），横向页宽高互换也认；
 * - 页边距 twips → cm（1cm = 566.929 twips），去尾零；
 * - 没有 sectPr（也没有 pgSz/pgMar）→ 不出这一行（旧口径逐字不变）。
 */
/** 页码格式（w:pgNumType@w:fmt）→ 中文名 */
const DOCX_PGNUM_FMT: Record<string, string> = {
  decimal: '阿拉伯数字',
  decimalZero: '阿拉伯数字补零',
  upperRoman: '大写罗马',
  lowerRoman: '小写罗马',
  upperLetter: '大写字母',
  lowerLetter: '小写字母',
  ordinal: '序数',
  cardinalText: '基数文字',
  ordinalText: '序数文字',
  hex: '十六进制',
  chicago: '芝加哥',
  ideographDigital: '中文数字',
  ideographTraditional: '中文天干',
  ideographLegalTraditional: '中文大写'
}

/** 行号重编方式（w:lnNumType@w:restart）→ 中文名 */
const DOCX_LNNUM_RESTART: Record<string, string> = {
  continuous: '每页连续',
  eachPage: '每页重编',
  newSection: '每节重编'
}

function docxPageSetupLines(documentXml: string): string[] {
  const out: string[] = []
  for (const sect of xmlElements(documentXml, 'sectPr')) {
    const pgSz = xmlElements(sect.body, 'pgSz')[0]
    const pgMar = xmlElements(sect.body, 'pgMar')[0]
    const parts: string[] = []
    if (pgSz) {
      const w = Number(/\bw:w="(\d+)"/.exec(pgSz.open)?.[1] ?? '')
      const h = Number(/\bw:h="(\d+)"/.exec(pgSz.open)?.[1] ?? '')
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        const name = docxPaperName(w, h)
        const orient = /\borient="landscape"/.test(pgSz.open)
          ? '横向'
          : h > w
            ? '纵向'
            : h < w
              ? '横向'
              : ''
        parts.push([name, orient].filter(Boolean).join(' '))
      }
    }
    if (pgMar) {
      const margin = (tag: string): string => {
        const raw = new RegExp(`\\b${tag}="(-?\\d+)"`).exec(pgMar.open)?.[1]
        if (raw === undefined) return ''
        const cm = Number(raw) / 566.929
        if (!Number.isFinite(cm)) return ''
        return `${Number(cm.toFixed(2))}cm`
      }
      const top = margin('top')
      const bottom = margin('bottom')
      const left = margin('left')
      const right = margin('right')
      const seg = [
        top && `上${top}`,
        bottom && `下${bottom}`,
        left && `左${left}`,
        right && `右${right}`
      ]
        .filter(Boolean)
        .join(' ')
      if (seg) parts.push(`边距 ${seg}`)
    }
    if (parts.length > 0) out.push(`[页面设置] ${parts.join(' · ')}`)
    // 页码格式（起始页码 / 编号格式）
    const pgNum = xmlElements(sect.body, 'pgNumType')[0]
    if (pgNum) {
      const fmt = /\bw:fmt="([^"]*)"/.exec(pgNum.open)?.[1] ?? ''
      const start = /\bw:start="(\d+)"/.exec(pgNum.open)?.[1] ?? ''
      const seg: string[] = []
      if (start) seg.push(`起始${start}`)
      if (fmt) seg.push(`格式${DOCX_PGNUM_FMT[fmt] ?? fmt}`)
      if (seg.length > 0) out.push(`[页码格式] ${seg.join(' · ')}`)
    }
    // 行号（w:lnNumType）：每几行编号 + 重编方式
    const lnNum = xmlElements(sect.body, 'lnNumType')[0]
    if (lnNum) {
      const countBy = /\bw:countBy="(\d+)"/.exec(lnNum.open)?.[1] ?? ''
      const restart = /\bw:restart="([^"]*)"/.exec(lnNum.open)?.[1] ?? ''
      const seg: string[] = []
      if (countBy && countBy !== '1') seg.push(`每${countBy}行`)
      if (restart) seg.push(DOCX_LNNUM_RESTART[restart] ?? restart)
      if (seg.length === 0) seg.push('启用')
      out.push(`[行号] ${seg.join(' · ')}`)
    }
  }
  return out
}

/**
 * 文档保护（word/settings.xml 的 w:documentProtection）→ `[文档保护] 只读 · 已强制 · 密码(SHA-512)`
 *
 * - w:edit 决定「还能改什么」：readOnly=只读 / comments=仅批注 / trackedChanges=仅修订 / forms=仅填表；
 * - w:enforcement="1" 才是真强制（只声明限制类型但没强制 → 不出这一行）；
 * - 密码：现代写法是 w:algorithmName + w:hash，老式是 w:password。
 */
function docxProtectionLine(settingsXml: string): string {
  if (!settingsXml) return ''
  const attrs = /<w:documentProtection\b([^>]*?)\/?>/.exec(settingsXml)?.[1] ?? ''
  if (!attrs) return ''
  const pick = (name: string): string =>
    decodeXmlEntities(new RegExp(`\\b(?:\\w+:)?${name}="([^"]*)"`).exec(attrs)?.[1] ?? '').trim()
  const labels: Record<string, string> = {
    readOnly: '只读',
    comments: '仅批注',
    trackedChanges: '仅修订',
    forms: '仅填写表单',
    none: '无限制'
  }
  const edit = pick('edit')
  const parts: string[] = []
  if (edit && labels[edit]) parts.push(labels[edit])
  else if (edit) parts.push(edit)
  const enforcement = pick('enforcement')
  if (enforcement === '1' || enforcement === 'true') parts.push('已强制')
  const algo = pick('algorithmName')
  if (pick('hash')) parts.push(`密码(${algo || '已设置'})`)
  else if (pick('password')) parts.push('密码(已设置)')
  if (parts.length === 0) return ''
  return `[文档保护] ${parts.join(' · ')}`
}

/**
 * 书签（w:bookmarkStart@w:name）→ `[书签] SalesTotal · _Ref1`
 *
 * - 按文档出现顺序去重；
 * - Word 的自动书签 `_GoBack`（记录光标位置）不是文档内容，跳过；
 * - `_Ref…` 这类交叉引用书签要留着：REF 域就是指向它们的。
 */
function docxBookmarkLine(documentXml: string): string {
  const names: string[] = []
  const seen = new Set<string>()
  for (const m of documentXml.matchAll(/<w:bookmarkStart\b([^>]*?)\/?>/g)) {
    const name = decodeXmlEntities(
      /\b(?:\w+:)?name="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? ''
    ).trim()
    if (!name || name === '_GoBack' || seen.has(name)) continue
    seen.add(name)
    names.push(name)
  }
  if (names.length === 0) return ''
  const shown = names.slice(0, MAX_DOCX_BOOKMARKS).join(' · ')
  return `[书签] ${shown}${names.length > MAX_DOCX_BOOKMARKS ? ` …(共${names.length}个)` : ''}`
}

/** 内容控件（w:sdt）的类型标记（sdtPr 里的第一个类型子元素） */
const DOCX_SDT_TYPES: Array<[RegExp, string]> = [
  [/<w:date\b/i, '日期'],
  [/<w:dropDownList\b/i, '下拉列表'],
  [/<w:comboBox\b/i, '组合框'],
  [/<w:checkbox\b/i, '复选框'],
  [/<w:picture\b/i, '图片'],
  [/<w:docPartObj\b/i, '文档部件'],
  [/<w:citation\b/i, '引用'],
  [/<w:bibliography\b/i, '参考文献'],
  [/<w:equation\b/i, '公式'],
  [/<w:group\b/i, '分组'],
  [/<w:richText\b/i, '富文本'],
  [/<w:text\b/i, '文本']
]

/** 一个内容控件的关键信息 */
interface DocxContentControl {
  alias: string
  tag: string
  type: string
  /** 块级控件（sdtContent 里含段落或表格）→ 单独成行；行内控件 → 挂在段落末尾 */
  block: boolean
}

/** w:sdt 元素 → 别名 / 标签 / 类型 / 是否块级 */
function docxContentControl(sdtXml: string): DocxContentControl {
  const pr = /<w:sdtPr\b[^>]*>([\s\S]*?)<\/w:sdtPr>/.exec(sdtXml)?.[1] ?? ''
  const alias = decodeXmlEntities(
    /<w:alias\b[^>]*\b(?:\w+:)?val="([^"]*)"/.exec(pr)?.[1] ?? ''
  ).trim()
  const tag = decodeXmlEntities(
    /<w:tag\b[^>]*\b(?:\w+:)?val="([^"]*)"/.exec(pr)?.[1] ?? ''
  ).trim()
  let type = ''
  for (const [re, label] of DOCX_SDT_TYPES) {
    if (re.test(pr)) {
      type = label
      break
    }
  }
  const content = /<w:sdtContent\b[^>]*>([\s\S]*?)<\/w:sdtContent>/.exec(sdtXml)?.[1] ?? ''
  const block = /<w:p[\s>]/.test(content) || /<w:tbl[\s>]/.test(content)
  return { alias, tag, type, block }
}

/** 内容控件的显示名：`客户名称(cust_name,文本)` */
function docxContentControlLabel(c: DocxContentControl): string {
  const extra: string[] = []
  if (c.tag && c.alias && c.tag !== c.alias) extra.push(c.tag)
  if (c.type) extra.push(c.type)
  const tail = extra.length > 0 ? `(${extra.join(',')})` : ''
  const name = c.alias || c.tag
  if (name) return `${name}${tail}`
  return c.type ? `(${c.type})` : '(无标题)'
}

/** 段落里的行内内容控件 → 标记（`[内容控件: 客户名称(cust_name,文本)]`） */
function docxContentControlMarks(paragraph: string): string[] {
  const out: string[] = []
  for (const el of xmlElements(paragraph, 'sdt')) {
    const c = docxContentControl(el.body)
    if (c.block) continue
    out.push(`[内容控件: ${docxContentControlLabel(c)}]`)
  }
  return out
}

/** 块级内容控件 → 文档级一行（`[内容控件] 客户名称(cust_name,文本) · 日期(dt,日期)`） */
function docxContentControlLine(documentXml: string): string {
  const labels: string[] = []
  for (const el of xmlElements(documentXml, 'sdt')) {
    const c = docxContentControl(el.body)
    if (!c.block) continue
    labels.push(docxContentControlLabel(c))
    if (labels.length >= MAX_DOCX_CONTENT_CONTROLS) break
  }
  if (labels.length === 0) return ''
  return `[内容控件] ${labels.join(' · ')}`
}

function docxImageAlt(attrs: string): string {
  const pick = (name: string): string =>
    decodeXmlEntities(
      new RegExp(`(?:[\\w.-]+:)?${name}="([^"]*)"`).exec(attrs)?.[1] ?? ''
    ).trim()
  return pick('descr') || pick('title')
}

/** EMU → cm 文本（两位小数、去尾零）；读不出返回空串 */
function emuToCm(emu: number): string {
  if (!Number.isFinite(emu) || emu <= 0) return ''
  return String(Number((emu / 360000).toFixed(2)))
}

/**
 * 图片原生像素尺寸（PNG / JPEG / GIF / BMP）；只读文件头，不解码像素。
 * 认不出格式 / 读不到 → null（输出与旧口径逐字一致）。
 */
function imagePixelSize(bytes: Uint8Array): { w: number; h: number } | null {
  if (bytes.length < 16) return null
  const u8 = bytes
  const view = (): DataView => new DataView(u8.buffer, u8.byteOffset, u8.byteLength)
  // PNG：8 字节签名 + IHDR（宽高各 4 字节大端，偏移 16 / 20）
  if (u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47 && u8.length >= 24) {
    const w = view().getUint32(16)
    const h = view().getUint32(20)
    return w > 0 && h > 0 ? { w, h } : null
  }
  // GIF：'GIF8x' + 宽高各 2 字节小端（偏移 6 / 8）
  if (u8[0] === 0x47 && u8[1] === 0x49 && u8[2] === 0x46 && u8.length >= 10) {
    const w = view().getUint16(6, true)
    const h = view().getUint16(8, true)
    return w > 0 && h > 0 ? { w, h } : null
  }
  // BMP：'BM' + 宽高各 4 字节小端有符号（偏移 18 / 22）
  if (u8[0] === 0x42 && u8[1] === 0x4d && u8.length >= 26) {
    const w = view().getInt32(18, true)
    const h = Math.abs(view().getInt32(22, true))
    return w > 0 && h > 0 ? { w, h } : null
  }
  // JPEG：扫段找 SOF0..SOF15（跳过 DHT / DAC / RST）
  if (u8[0] === 0xff && u8[1] === 0xd8) {
    let i = 2
    while (i + 9 < u8.length) {
      if (u8[i] !== 0xff) {
        i++
        continue
      }
      const marker = u8[i + 1]
      if (marker === 0xff) {
        i++
        continue
      }
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
        i += 2
        continue
      }
      const len = (u8[i + 2] << 8) | u8[i + 3]
      const isSof =
        marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
      if (isSof) {
        const h = view().getUint16(i + 5)
        const w = view().getUint16(i + 7)
        return w > 0 && h > 0 ? { w, h } : null
      }
      i += 2 + len
    }
  }
  return null
}

/**
 * 图片尺寸后缀：`(8.89×6.67cm)`；读到原生像素时追加 ` · 200×100px` 与有效 DPI。
 * 没有像素信息时逐字等于旧口径（回归红线）。
 */
function imageSizeSuffix(cx: number, cy: number, px: { w: number; h: number } | null): string {
  const w = emuToCm(cx)
  const h = emuToCm(cy)
  if (!w || !h) return ''
  const parts = [`${w}×${h}cm`]
  if (px) {
    parts.push(`${px.w}×${px.h}px`)
    const dpi = Math.round(px.w / (Number(w) / 2.54))
    if (dpi >= 1) parts.push(`${dpi}DPI`)
  }
  return ` (${parts.join(' · ')})`
}

/**
 * 图片显示尺寸（EMU）：取 docPr **之前**最近的 wp:extent（schema 顺序 extent 先于 docPr）。
 * 读不到（老式 v:imagedata 等）→ null，输出与旧口径逐字一致。
 */
function docxImageExtent(runBody: string, docPrIndex: number): { cx: number; cy: number } | null {
  let last: RegExpExecArray | null = null
  for (const m of runBody.matchAll(/<(?:[\w.-]+:)?extent\b[^>]*?\bcx="(\d+)"[^>]*?\bcy="(\d+)"/g)) {
    if ((m.index ?? 0) < docPrIndex) last = m
    else break
  }
  if (!last) return null
  return { cx: Number(last[1]), cy: Number(last[2]) }
}

/**
 * 图片裁剪（`a:srcRect`）→ ` · 裁剪: 左5.4% 上16.6%`。
 *
 * - srcRect 的 l/t/r/b 是**千分比**（l="5441" → 5.441%），四边全 0 = 没裁 → 不出这一段；
 * - srcRect 藏在 `pic:blipFill` 里，位置在 `wp:docPr` **之后**；一个 run 里有多张图时取 docPr 之后最近的那一个；
 * - 只报非 0 的边（四边全裁才凑齐「左/上/右/下」）。
 */
function docxImageCrop(runBody: string, docPrIndex: number): string {
  const re = /<(?:[\w.-]+:)?srcRect\b([^>]*?)\/?>/g
  let picked: string | null = null
  let m: RegExpExecArray | null
  while ((m = re.exec(runBody))) {
    if ((m.index ?? 0) >= docPrIndex) {
      picked = m[1] ?? ''
      break
    }
    if (picked === null) picked = m[1] ?? ''
  }
  if (picked === null) return ''
  const num = (name: string): number => {
    const v = Number(new RegExp(`\\b${name}="(\\d+)"`).exec(picked ?? '')?.[1] ?? '0')
    return Number.isFinite(v) ? v : 0
  }
  const sides: Array<[string, number]> = [
    ['左', num('l')],
    ['上', num('t')],
    ['右', num('r')],
    ['下', num('b')]
  ]
  const parts = sides
    .map(([k, v]) => [k, v / 1000] as [string, number])
    .filter(([, pct]) => pct > 0 && Math.round(pct * 10) / 10 > 0)
    .map(([k, pct]) => `${k}${pct.toFixed(1).replace(/\.0$/, '')}%`)
  if (parts.length === 0) return ''
  return ` · 裁剪: ${parts.join(' ')}`
}

/** 图片引用的关系 id（a:blip@r:embed / v:imagedata@r:id） */
function docxImageRelId(runBody: string): string {
  const blip = /<(?:[\w.-]+:)?blip\b[^>]*?\br:embed="([^"]*)"/.exec(runBody)
  if (blip) return blip[1] ?? ''
  const old = /<(?:[\w.-]+:)?imagedata\b[^>]*?\br:id="([^"]*)"/.exec(runBody)
  return old?.[1] ?? ''
}

/**
 * 正文 rels → 图片关系 id → 原生像素尺寸。
 * 图片部件在 word/media/ 下，靠 rels 的 image 关系落到具体文件；读不出像素就没有这条。
 */
function docxMediaPixels(
  rels: string,
  media: Record<string, Uint8Array>
): Map<string, { w: number; h: number }> {
  const map = new Map<string, { w: number; h: number }>()
  for (const e of parseRelEntries(rels)) {
    if (!e.type.endsWith('/image')) continue
    if (isExternalTarget(e.target)) continue
    const bytes = media[resolveRelTarget('word', e.target)]
    if (!bytes) continue
    const px = imagePixelSize(bytes)
    if (px) map.set(e.id, px)
  }
  return map
}

/** 段落里的 run（按文档顺序）：文本 + 粗体/斜体标记 + 脚注/尾注引用角标 + 图片替代文字 */
function docxRuns(
  paragraph: string,
  footnoteNumbers: Map<string, number>,
  endnoteNumbers: Map<string, number>,
  media?: Map<string, { w: number; h: number }>,
  fontState?: DocxRunFontState
): DocxRun[] {
  const runs: DocxRun[] = []
  const re = /<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g
  for (const m of paragraph.matchAll(re)) {
    const body = m[1]
    // rPr 里的 w:rPrChange 记的是**旧属性**，先剥掉再读开关（否则旧格式会被当成当前格式）
    const rPr = /<w:rPr(?:\s[^>]*)?>([\s\S]*?)<\/w:rPr>/.exec(stripPropRevisions(body))?.[1] ?? ''
    const bold = docxToggleOn(rPr, 'w:b')
    const italic = docxToggleOn(rPr, 'w:i')
    let text = ''
    let plain = ''
    const inner =
      /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:(tab|br|cr)\b([^>]*?)\/>|<w:footnoteReference\b[^>]*\bw:id="(\d+)"[^>]*\/>|<w:endnoteReference\b[^>]*\bw:id="(\d+)"[^>]*\/>|<wp:docPr\b([^>]*)>/g
    for (const t of body.matchAll(inner)) {
      if (t[1] !== undefined) {
        text += decodeXmlEntities(t[1])
        plain += t[1]
      }
      else if (t[2] === 'tab') text += '\t'
      else if (t[2] !== undefined) {
        // 显式分页符：`<w:br w:type="page"/>` 带属性，旧正则根本匹配不上（等于被整段丢掉）
        const brType = /\bw:type="([^"]*)"/.exec(t[3] ?? '')?.[1] ?? ''
        text += brType === 'page' ? '[分页]' : '\n'
      } else if (t[4] !== undefined) {
        const num = footnoteNumbers.get(t[4])
        if (num) text += `[${num}]`
      } else if (t[5] !== undefined) {
        const num = endnoteNumbers.get(t[5])
        if (num) text += `[${num}]`
      } else {
        // alt 优先 wp:docPr（descr→title）；都空退读 pic:cNvPr@descr（WPS/LibreOffice 常见写法）
        let alt = docxImageAlt(t[6] ?? '')
        if (!alt) {
          const m = /<(?:[\w.-]+:)?cNvPr\b([^>]*)>/.exec(body)
          if (m) alt = decodeXmlEntities(/\bdescr="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? '').trim()
        }
        if (alt) {
          const extent = docxImageExtent(body, t.index ?? 0)
          const px = media?.get(docxImageRelId(body)) ?? null
          const crop = docxImageCrop(body, t.index ?? 0)
          text += `[图片: ${alt}${extent ? imageSizeSuffix(extent.cx, extent.cy, px) : ''}${crop}]`
        }
      }
    }
    const charMark = docxRunCharMark(rPr)
    const sizeFontMark = fontState
      ? docxRunSizeFontMark(docxRunSizeFont(rPr), /\S/.test(plain), fontState)
      : ''
    const mark = charMark && sizeFontMark ? `${charMark}·${sizeFontMark}` : charMark || sizeFontMark
    runs.push({ text, bold, italic, mark })
  }
  return runs
}

/** run 序列 → 文本（粗体 `**x**`、斜体 `*x*`、粗斜体 `***x***`；字符强调行内标记 `[红字·底纹:蓝]`） */
function docxRunsText(runs: DocxRun[]): string {
  const parts: string[] = []
  let i = 0
  while (i < runs.length) {
    const head = runs[i]
    const headMark = head.mark ?? ''
    let text = head.text
    let j = i + 1
    while (
      j < runs.length &&
      runs[j].bold === head.bold &&
      runs[j].italic === head.italic &&
      (runs[j].mark ?? '') === headMark
    ) {
      text += runs[j].text
      j++
    }
    if (text) {
      let s: string
      if (head.bold && head.italic) s = `***${text}***`
      else if (head.bold) s = `**${text}**`
      else if (head.italic) s = `*${text}*`
      else s = text
      // 标记跟在强调符之外；整组只有空白就不挂标记（免得出现孤零零的 [红字]）
      // 标记后紧跟标点时不留空格（否则中文里会出现 `**注意** :xxx` 的脏空格）
      if (headMark && /\S/.test(text)) {
        const tight = /^\s*[,.!?;:、，。；：！？」』）】》·…]/.test(runs[j]?.text ?? '')
        s += tight ? `[${headMark}]` : ` [${headMark}]`
      }
      parts.push(s)
    }
    i = j
  }
  return parts.join('')
}

/** DOCX 渲染上下文（样式表 / 编号表 / 计数器 / 脚注尾注序号 / 超链接 / 批注与回复链） */
interface DocxRenderCtx {
  styles: Map<string, DocxStyleInfo>
  numbering: DocxNumbering
  counters: Map<string, number[]>
  footnoteNumbers: Map<string, number>
  endnoteNumbers: Map<string, number>
  /** r:id → 超链接目标（外部 URL 或锚点） */
  hyperlinks: Map<string, string>
  /** 批注 id → {作者, 正文, 首段 paraId} */
  comments: Map<string, { author: string; text: string; paraId: string }>
  /** 根批注 id → 后代的回复 id（按 comments.xml 文档顺序，多级已摊平） */
  commentThread: Map<string, string[]>
  /** 作为回复存在的批注 id（跟根批注一起输出，不单独再出） */
  commentReplyIds: Set<string>
  /** r:id → 图表 / SmartArt 标记行（如 `[图表: …]`、`[图表系列] …`） */
  graphics: Map<string, string[]>
  /** r:id → OLE 嵌入对象（部件名 / 字节数；ProgID 在正文标签上） */
  oleObjects: Map<string, { name: string; size: number | null }>
  /** r:id → 图片原生像素（读不到就没有这条） */
  media: Map<string, { w: number; h: number }>
  /** run 级字号 / 字体的基准与当前值（跨段落延续） */
  runFont: DocxRunFontState
}

/**
 * 段落 → 文本。
 * structure=true 时带结构标记：标题 `#`~`######`、列表项编号（真实多级编号 + 缩进）。
 */
function renderDocxParagraph(
  paragraph: string,
  ctx: DocxRenderCtx,
  structure: boolean
): string {
  const props = docxParagraphProps(paragraph, ctx.styles)
  const text = docxRunsText(
    docxRuns(paragraph, ctx.footnoteNumbers, ctx.endnoteNumbers, ctx.media, ctx.runFont)
  )
  const extras = docxExtras(paragraph, ctx)
  if (!text.trim()) return extras.trim()
  if (!structure) return text.trim() + extras
  let prefix = ''
  if (props.headingLevel !== null) {
    prefix = '#'.repeat(Math.min(props.headingLevel, 6)) + ' '
  } else if (props.numId) {
    const label = docxListLabel(ctx.numbering, props.numId, props.ilvl, ctx.counters)
    if (label) prefix = DOCX_INDENT.repeat(2 * props.ilvl) + label + ' '
  }
  return (prefix + text).trim() + extras
}

/** 脚注/尾注引用编号：按正文出现顺序给 1、2、3… */
function docxNoteNumbers(documentXml: string, kind: 'footnote' | 'endnote'): Map<string, number> {
  const map = new Map<string, number>()
  const re = new RegExp(`<w:${kind}Reference\\b[^>]*\\bw:id="(\\d+)"`, 'g')
  for (const m of documentXml.matchAll(re)) {
    if (!map.has(m[1])) map.set(m[1], map.size + 1)
  }
  return map
}

/** footnotes.xml / endnotes.xml → 注 id → 正文（分隔符/续行分隔符这类 id ≤ 0 的不要） */
function parseDocxNotes(xml: string, kind: 'footnote' | 'endnote'): Map<string, string> {
  const map = new Map<string, string>()
  if (!xml) return map
  const re = new RegExp(`<w:${kind}\\b[^>]*>([\\s\\S]*?)</w:${kind}>`, 'g')
  for (const m of xml.matchAll(re)) {
    const id = /\bw:id="(-?\d+)"/.exec(m[0])?.[1] ?? ''
    if (!id || Number(id) <= 0) continue
    const paras: string[] = []
    for (const p of docxChildElements(m[1], ['w:p'])) {
      const t = docxParagraphText(p.body).trim()
      if (t) paras.push(t)
    }
    if (paras.length > 0) map.set(id, paras.join(' '))
  }
  return map
}

/** 段落里的超链接目标（按出现顺序）：r:id 查 rels 的 Target；w:anchor 用 #锚点 */
function docxHyperlinkTargets(paragraph: string, rels: Map<string, string>): string[] {
  const out: string[] = []
  for (const m of paragraph.matchAll(/<w:hyperlink\b([^>]*)>/g)) {
    const attrs = m[1] ?? ''
    const rid = /\br:id="([^"]*)"/.exec(attrs)?.[1]
    const anchor = /\bw:anchor="([^"]*)"/.exec(attrs)?.[1]
    const target = rid ? rels.get(rid) : undefined
    if (target) out.push(target)
    else if (anchor) out.push(`#${anchor}`)
  }
  return out
}

/** 段落里批注范围的起始 id（<w:commentRangeStart w:id="N"/>） */
function docxCommentIds(paragraph: string): string[] {
  const out: string[] = []
  for (const m of paragraph.matchAll(/<w:commentRangeStart\b[^>]*\bw:id="([^"]*)"/g)) {
    out.push(m[1] ?? '')
  }
  return out
}

/** comments.xml → 批注 id → {作者, 正文, 首段 paraId}（正文只取纯文本，不带粗斜体标记） */
function parseDocxComments(
  xml: string
): Map<string, { author: string; text: string; paraId: string }> {
  const map = new Map<string, { author: string; text: string; paraId: string }>()
  if (!xml) return map
  for (const m of xml.matchAll(/<w:comment\b([^>]*)>([\s\S]*?)<\/w:comment>/g)) {
    const id = /\bw:id="([^"]*)"/.exec(m[1] ?? '')?.[1]
    if (!id) continue
    const author = /\bw:author="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? ''
    const paras: string[] = []
    for (const p of docxChildElements(m[2] ?? '', ['w:p'])) {
      const t = docxParagraphText(p.body).trim()
      if (t) paras.push(t)
    }
    const text = paras.join(' ')
    if (!text) continue
    // 首段的 paraId（w14:paraId 这类前缀按本地名匹配）；
    // 不会误配 paraIdParent —— 那串在 paraId 后还有 Parent，接不上 `="`
    const paraId = /(?:[\w.-]+:)?paraId="([^"]*)"/.exec(m[2] ?? '')?.[1] ?? ''
    map.set(id, { author, text, paraId })
  }
  return map
}

/**
 * commentsExtended.xml → 批注线程结构。
 * `commentEx` 的 paraId → paraIdParent 表示「这条批注回复了那一条」；
 * 回复挂在根批注之后按文档顺序摊平输出。部件缺失或解析不出时返回空结构，
 * 输出与没有回复链之前逐字一致（回归红线）。
 */
function buildDocxCommentThreads(
  comments: Map<string, { author: string; text: string; paraId: string }>,
  xml: string
): { thread: Map<string, string[]>; replies: Set<string> } {
  const thread = new Map<string, string[]>()
  const replies = new Set<string>()
  if (!xml || comments.size === 0) return { thread, replies }
  const attr = (attrs: string, name: string): string =>
    new RegExp(`(?:[\\w.-]+:)?${name}="([^"]*)"`).exec(attrs)?.[1] ?? ''
  const byParaId = new Map<string, string>()
  for (const [id, c] of comments) {
    if (c.paraId && !byParaId.has(c.paraId)) byParaId.set(c.paraId, id)
  }
  const parentOf = new Map<string, string>()
  for (const m of xml.matchAll(/<(?:[\w.-]+:)?commentEx\b([^>]*)>/g)) {
    const self = attr(m[1] ?? '', 'paraId')
    const parent = attr(m[1] ?? '', 'paraIdParent')
    if (!self || !parent) continue
    const id = byParaId.get(self)
    const root = byParaId.get(parent)
    if (!id || !root || id === root) continue
    parentOf.set(id, root)
  }
  // 沿 parentOf 上溯找根；seen 防环
  const rootOf = (id: string): string => {
    let cur = id
    const seen = new Set<string>()
    while (parentOf.has(cur) && !seen.has(cur)) {
      seen.add(cur)
      cur = parentOf.get(cur) as string
    }
    return cur
  }
  // comments 是 Map，迭代顺序 = comments.xml 文档顺序，挂到根下后回复保持原文顺序
  for (const [id] of comments) {
    if (!parentOf.has(id)) continue
    const root = rootOf(id)
    if (root === id) continue // 成环自指：当独立批注输出，不挂任何人、也不被任何人藏起
    replies.add(id)
    const list = thread.get(root) ?? []
    list.push(id)
    thread.set(root, list)
  }
  return { thread, replies }
}

/** 删除类修订的文本：`<w:delText>`（没有就回退 `<w:t>`） */
function docxDeletedText(body: string): string {
  const out: string[] = []
  for (const m of body.matchAll(/<w:delText(?:\s[^>]*)?>([\s\S]*?)<\/w:delText>/g)) {
    out.push(decodeXmlEntities(m[1]))
  }
  if (out.length === 0) return docxParagraphText(body)
  return out.join('')
}

/**
 * 段落里的修订痕迹标记（按文档顺序）。
 *
 * - `<w:ins>` = 插入（+），`<w:del>` = 删除（-）；
 * - `<w:moveTo>` = 移动到（按插入算），`<w:moveFrom>` = 移动自（按删除算）；
 * - 自闭合的 `<w:ins/>`（段落标记修订：`<w:pPr><w:rPr><w:ins/></w:rPr></w:pPr>`）没有块体 → 天然排除；
 * - 块体里没有文本（空壳修订）也不产生标记。
 */
function docxRevisionMarks(paragraph: string): string[] {
  const out: string[] = []
  const re = /<w:(ins|del|moveFrom|moveTo)\b([^>]*?)(\/>|>([\s\S]*?)<\/w:\1>)/g
  for (const m of paragraph.matchAll(re)) {
    const tag = m[1] ?? ''
    const body = m[4] ?? ''
    if (!body) continue
    const author = /\bw:author="([^"]*)"/.exec(m[2] ?? '')?.[1] ?? ''
    const date = /\bw:date="([^"]*)"/.exec(m[2] ?? '')?.[1] ?? ''
    const inserted = tag === 'ins' || tag === 'moveTo'
    const text = inserted ? docxParagraphText(body) : docxDeletedText(body)
    if (!text) continue
    out.push(`[修订${inserted ? '+' : '-'}${author}${date ? `(${date})` : ''}: ${text}]`)
  }
  return out
}

/** 域指令输出上限（超长截断，避免撑爆一行） */
const MAX_FIELD_INSTR = 80

/**
 * 段落里的域代码标记（按文档顺序）。
 *
 * - 复合域 `<w:fldChar begin/separate/end>` + `<w:instrText>`：栈式配对支持嵌套；
 *   指令在 separate 时即出（TOC 这类域的 end 落在后面段落，等 end 永远出不来），
 *   没有 separate 的域在 end 出；
 * - 简单域 `<w:fldSimple w:instr="…">`：直接取 instr；
 * - HYPERLINK 域：对齐 w:hyperlink 口径出 `[链接: URL]`（URL 取指令里第一个带引号段）；
 * - 其余出 `[域: 指令]`；指令折叠空白、超 MAX_FIELD_INSTR 截断。
 */
function docxFieldMarks(paragraph: string): string[] {
  const out: string[] = []
  const emit = (raw: string): void => {
    const instr = decodeXmlEntities(raw).replace(/\s+/g, ' ').trim()
    if (!instr) return
    if (instr.split(' ')[0].toUpperCase() === 'HYPERLINK') {
      const url = /"([^"]*)"/.exec(instr)?.[1] ?? ''
      out.push(url ? `[链接: ${url}]` : `[域: ${instr}]`)
      return
    }
    out.push(`[域: ${instr.length > MAX_FIELD_INSTR ? instr.slice(0, MAX_FIELD_INSTR) + '...' : instr}]`)
  }
  const re =
    /<w:fldChar\b[^>]*\bw:fldCharType="(\w+)"[^>]*\/?>|<w:instrText(?:\s[^>]*)?>([\s\S]*?)<\/w:instrText>|<w:fldSimple\b([^>]*?)(?:\/>|>([\s\S]*?)<\/w:fldSimple>)/g
  const stack: Array<{ instr: string; emitted: boolean }> = []
  for (const m of paragraph.matchAll(re)) {
    if (m[1] !== undefined) {
      const top = stack.length > 0 ? stack[stack.length - 1] : null
      if (m[1] === 'begin') stack.push({ instr: '', emitted: false })
      else if (m[1] === 'separate' && top) {
        if (!top.emitted && top.instr.trim()) {
          emit(top.instr)
          top.emitted = true
        }
      } else if (m[1] === 'end' && top) {
        if (!top.emitted && top.instr.trim()) emit(top.instr)
        stack.pop()
      }
    } else if (m[2] !== undefined) {
      const top = stack.length > 0 ? stack[stack.length - 1] : null
      if (top && !top.emitted) top.instr += m[2]
    } else if (m[3] !== undefined) {
      const instr = /\bw:instr="([^"]*)"/.exec(m[3] ?? '')?.[1]
      if (instr) emit(instr)
    }
  }
  return out
}

/**
 * 正文 rels 里的 OLE 嵌入对象：r:id → {部件名, 字节数}。
 * 关系类型是 …/oleObject，目标在 word/embeddings/ 下（二进制，只记大小不抽内容）。
 */
function docxOleObjects(
  rels: string,
  embeddings: Record<string, number>
): Map<string, { name: string; size: number | null }> {
  const map = new Map<string, { name: string; size: number | null }>()
  for (const e of parseRelEntries(rels)) {
    if (!e.type.endsWith('/oleObject')) continue
    const part = resolveRelTarget('word', e.target)
    map.set(e.id, { name: path.basename(part), size: embeddings[part] ?? null })
  }
  return map
}

/**
 * 段落里的 OLE 嵌入对象 → 标记行（如 `[嵌入对象: Excel.Sheet.12 → oleObject1.bin (640 B)]`）。
 * ProgID 来自正文里的 o:OLEObject 标签；r:id 查不到部件时只报 ProgID。
 */
function docxOleMarks(paragraph: string, ctx: DocxRenderCtx): string[] {
  const out: string[] = []
  for (const m of paragraph.matchAll(/<(?:[\w.-]+:)?OLEObject\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    const progId = decodeXmlEntities(/\bProgID="([^"]*)"/.exec(attrs)?.[1] ?? '').trim()
    const rid = /\br:id="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const obj = rid ? ctx.oleObjects.get(rid) : undefined
    const head = [progId || 'OLE 对象', obj?.name ?? ''].filter(Boolean).join(' → ')
    const size = obj?.size
    out.push(`[嵌入对象: ${head}${size === null || size === undefined ? '' : ` (${size} B)`}]`)
  }
  return out
}

/** 段落末尾附加的修订 / 链接 / 批注（含回复）/ 域代码 / 嵌入对象 / 文本框标记（没有就返回空串） */
function docxExtras(paragraph: string, ctx: DocxRenderCtx): string {
  const parts: string[] = docxRevisionMarks(paragraph)
  // 格式修订（run / 段落属性改过）：`[格式修订+作者(日期): 原属性 → 新属性]`
  parts.push(...docxFormatRevisionMarks(paragraph))
  for (const target of docxHyperlinkTargets(paragraph, ctx.hyperlinks)) {
    parts.push(`[链接: ${target}]`)
  }
  for (const id of docxCommentIds(paragraph)) {
    if (ctx.commentReplyIds.has(id)) continue // 回复：跟着根批注一起输出
    const c = ctx.comments.get(id)
    if (c) parts.push(`[批注(${c.author}): ${c.text}]`)
    for (const rid of ctx.commentThread.get(id) ?? []) {
      const r = ctx.comments.get(rid)
      if (r) parts.push(`[回复(${r.author}): ${r.text}]`)
    }
  }
  for (const mark of docxFieldMarks(paragraph)) parts.push(mark)
  parts.push(...docxOleMarks(paragraph, ctx))
  // 文本框（w:txbxContent / wps:txbx）：内容已经在正文里，只是丢了「这是文本框」这个标记
  if (/<w:txbxContent\b|<wps:txbx\b/.test(paragraph)) parts.push('[文本框]')
  // 行内内容控件（w:sdt）：正文在，但「这段是哪个控件」这个信息丢了
  parts.push(...docxContentControlMarks(paragraph))
  return parts.length > 0 ? ` ${parts.join(' ')}` : ''
}

/**
 * 正文 rels → 关系 id → 图表 / SmartArt 标记。
 * 图表的关系类型是 …/chart，SmartArt 数据部件是 …/diagramData。
 */
function docxGraphicMarkMap(relsXml: string, graphics: Record<string, string>): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const e of parseRelEntries(relsXml)) {
    if (isExternalTarget(e.target)) continue
    const xml = graphics[resolveRelTarget('word', e.target)]
    if (!xml) continue
    if (e.type.endsWith('/chart')) {
      const marks = chartMarkerLines(xml)
      if (marks.length > 0) map.set(e.id, marks)
    } else if (e.type.endsWith('/diagramData')) {
      const mark = smartArtMarker(xml)
      if (mark) map.set(e.id, [mark])
    }
  }
  return map
}

/**
 * XML 片段里的图形引用 → 图表 / SmartArt 标记（DOCX 段落 / PPTX graphicFrame 共用）。
 * 图表是 `<c:chart r:id="…"/>`，SmartArt 是 `<dgm:relIds r:dm="…"/>`（数据部件的关系 id）。
 */
function graphicRefMarks(xml: string, graphics: Map<string, string[]>): string[] {
  const out: string[] = []
  for (const m of xml.matchAll(/<(?:[\w.-]+:)?chart\b([^>]*)/g)) {
    const rid = /\br:id="([^"]*)"/.exec(m[1] ?? '')?.[1]
    const marks = rid ? graphics.get(rid) : undefined
    if (marks) out.push(...marks)
  }
  for (const m of xml.matchAll(/<(?:[\w.-]+:)?relIds\b([^>]*)/g)) {
    const rid = /\br:dm="([^"]*)"/.exec(m[1] ?? '')?.[1]
    const marks = rid ? graphics.get(rid) : undefined
    if (marks) out.push(...marks)
  }
  return out
}

/** 页眉/页脚部件 → 文本行（纯文本，不带结构标记） */
function docxHeaderLines(xml: string): string[] {
  const lines: string[] = []
  for (const p of docxChildElements(xml, ['w:p'])) {
    const t = docxParagraphText(p.body).trim()
    if (t) lines.push(t)
  }
  return lines
}

/**
 * 页眉/页脚引用类型 → 标注后缀。
 * 默认类型**维持原样**（`[页眉] …`），老文件（只有一条 default 引用）输出逐字不变。
 */
const DOCX_HF_TYPE_SUFFIX: Record<string, string> = {
  default: '',
  first: '(首页)',
  even: '(偶数页)'
}

/**
 * 按 sectPr 的 `w:headerReference` / `w:footerReference` 的 `w:type` 标注页眉页脚。
 *
 * sectPr 里一条引用都没有的老文件（Word 也会这么存）→ 退化为「按部件名顺序平铺」的旧口径，
 * 否则会凭部件名瞎猜类型。
 */
function docxHeaderFooterTypedLines(
  documentXml: string,
  relsXml: string,
  parts: Array<{ name: string; xml: string }>,
  label: '页眉' | '页脚'
): string[] {
  const refLocal = label === '页眉' ? 'headerReference' : 'footerReference'
  const relMap = new Map(parseRelEntries(relsXml).map((e) => [e.id, e.target]))
  const byName = new Map(parts.map((p) => [p.name, p.xml]))
  const out: string[] = []
  const seen = new Set<string>()
  const used = new Set<string>()
  for (const sect of xmlElements(documentXml, 'sectPr')) {
    for (const ref of xmlElements(sect.body, refLocal)) {
      const type = /\bw:type="([^"]*)"/.exec(ref.open)?.[1] ?? 'default'
      const rid = /\br:id="([^"]*)"/.exec(ref.open)?.[1] ?? ''
      const target = rid ? relMap.get(rid) : undefined
      if (!target || isExternalTarget(target)) continue
      const name = resolveRelTarget('word', target)
      const xml = byName.get(name)
      if (!xml) continue
      used.add(name)
      for (const line of docxHeaderLines(xml)) {
        const key = `${type}:${line}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push(`[${label}${DOCX_HF_TYPE_SUFFIX[type] ?? ''}] ${line}`)
      }
    }
  }
  for (const p of parts) {
    if (used.has(p.name)) continue
    for (const line of docxHeaderLines(p.xml)) {
      const key = `default:${line}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(`[${label}] ${line}`)
    }
  }
  return out
}

/**
 * `w:titlePg`（在 sectPr 里）/ `w:evenAndOddHeaders`（在 settings.xml 里）
 * → `[页眉页脚] 首页不同 · 奇偶页不同`
 *
 * 注意 titlePg 不是 settings 元素 —— 两个开关分居两个部件，别一起往 settings 里找。
 */
function docxHeaderFooterSettingsLine(documentXml: string, settingsXml: string): string {
  const flagOn = (xml: string, local: string): boolean => {
    const m = new RegExp(`<(?:\\w+:)?${local}\\b([^>]*?)\\/?>`).exec(xml)
    if (!m) return false
    const val = /\bw:val="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? ''
    return val === '' || !/^(?:0|false|off)$/i.test(val)
  }
  const parts: string[] = []
  if (xmlElements(documentXml, 'titlePg').some((el) => flagOn(el.open, 'titlePg'))) parts.push('首页不同')
  if (flagOn(settingsXml, 'evenAndOddHeaders')) parts.push('奇偶页不同')
  return parts.length > 0 ? `[页眉页脚] ${parts.join(' · ')}` : ''
}

/** DOCX 的结构容器标签：只有这四种标签的嵌套会影响「直接子级」判定 */
const DOCX_CONTAINER_TAGS = 'w:tbl|w:tr|w:tc|w:p'

/** XML 结构元素（只取结构容器，w:r / w:t / a:r 等叶子不建节点） */
interface XmlElement {
  /** 标签名，如 w:tbl */
  tag: string
  /** 开始标签原文（如 `<a:tc gridSpan="2">`），属性要靠它读 */
  open: string
  /** 内部 XML */
  body: string
}

/**
 * 深度感知地取 content 里 wanted 的**直接子元素**（按文档顺序）。
 *
 * 为什么不能用非贪婪正则：`<w:tc>…</w:tc>` 会在**内层**单元格的 `</w:tc>` 提前收尾，
 * 表格一旦嵌套，外层的行列位就全错。这里按容器标签做栈式配对，同名嵌套不会打断匹配。
 * 只跟踪 containerTags 里的容器标签，其余标签（w:r / w:t / w:sdt …）不参与层级判定。
 */
function xmlChildElements(content: string, containerTags: string, wanted: string[]): XmlElement[] {
  const want = new Set(wanted)
  const out: XmlElement[] = []
  const tokenRe = new RegExp(`<(/?)(${containerTags})(?:\\s[^>]*?)?(/?)>`, 'g')
  const stack: string[] = []
  let curTag = ''
  let curOpen = ''
  let curStart = 0
  let m: RegExpExecArray | null
  while ((m = tokenRe.exec(content)) !== null) {
    const closing = m[1] === '/'
    const tag = m[2]
    const selfClosing = m[3] === '/'
    if (closing) {
      // 闭标签：与栈顶配对才出栈（异常 XML 的错配闭标签直接忽略，不猜）
      if (stack.length > 0 && stack[stack.length - 1] === tag) {
        const popped = stack.pop() as string
        if (stack.length === 0 && popped === curTag) {
          out.push({ tag: popped, open: curOpen, body: content.slice(curStart, m.index) })
          curTag = ''
          curOpen = ''
        }
      }
      continue
    }
    if (selfClosing) {
      // 自闭合（如 <w:p/>）没有内容，按空子元素记
      if (stack.length === 0 && want.has(tag)) out.push({ tag, open: m[0], body: '' })
      continue
    }
    if (stack.length === 0 && want.has(tag)) {
      curTag = tag
      curOpen = m[0]
      curStart = m.index + m[0].length
    }
    stack.push(tag)
  }
  return out
}

/** DOCX 版的「直接子级」提取（容器标签固定为 DOCX_CONTAINER_TAGS） */
function docxChildElements(content: string, wanted: string[]): XmlElement[] {
  return xmlChildElements(content, DOCX_CONTAINER_TAGS, wanted)
}

/**
 * 单元格底纹（`w:tcPr/w:shd`）→ 行内标记 `[底纹:红]`。
 *
 * 只取单元格自身的 tcPr（与 docxCellSpan 同口径：嵌套表格的 tcPr 不参与）。
 * 白色 / auto / 无填充是默认底色，不报 —— 表格样式自带的白底不是语义标注。
 * 真实档里 run 级 `w:shd` 0 命中，底纹**全部**挂在单元格上（表头蓝底、评级色块），
 * 所以这层信息此前完全丢失，agent 看不见表格的颜色编码。
 */
function docxCellShadeMark(cell: XmlElement): string {
  const props = cell.body.match(/^\s*(<w:tcPr(?:\s[^>]*)?>[\s\S]*?<\/w:tcPr>)/)?.[1] ?? ''
  const shd = /<w:shd\b([^>]*?)\/?>/.exec(props)?.[1] ?? ''
  if (!shd) return ''
  const fill = /\bw:fill="([^"]*)"/.exec(shd)?.[1] ?? ''
  if (!fill || fill.toLowerCase() === 'auto' || fill.toUpperCase() === 'FFFFFF') return ''
  const name = hexColorName(fill)
  return `[底纹:${name || fill}]`
}

/**
 * 边框（`w:pBdr` / `w:tcBorders`）逐边描述：`框实线(0.5pt)` / `框双线(1pt)`。
 *
 * 线型 + 粗细（`w:sz` 是八分之一磅，sz=4 → 0.5pt）+ 非 auto 颜色；
 * 显式无边框（`w:val="nil"` / `none`）不算边 —— 真实档里 24 处 tcBorders 全是 nil。
 */
function docxBorderEdgeDescs(bordersXml: string): Array<{ label: string; desc: string }> {
  const lineNames: Record<string, string> = {
    single: '实线',
    double: '双线',
    dashed: '虚线',
    dotted: '点线',
    thick: '粗线',
    wave: '波浪线',
    dotDash: '点划线',
    dotDotDash: '双点划线',
    triple: '三线',
    dashSmallGap: '点划线',
    thinThickSmallGap: '细粗线',
    thickThinSmallGap: '粗细线'
  }
  const edgeDescs: Array<{ label: string; desc: string }> = []
  for (const [side, label] of [
    ['top', '上'],
    ['left', '左'],
    ['bottom', '下'],
    ['right', '右']
  ] as Array<[string, string]>) {
    const m = new RegExp(`<w:${side}\\b([^>]*?)\\/?>`).exec(bordersXml)
    if (!m) continue
    const attrs = m[1] ?? ''
    const val = /\bw:val="([^"]*)"/.exec(attrs)?.[1] ?? ''
    if (!val || val === 'nil' || val === 'none') continue
    const sz = Number(/\bw:sz="(\d+)"/.exec(attrs)?.[1] ?? '')
    const color = /\bw:color="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const bits: string[] = []
    if (Number.isFinite(sz) && sz > 0) bits.push(`${sz / 8}pt`)
    if (color && color.toLowerCase() !== 'auto') {
      const name = hexColorName(color)
      bits.push(name || color)
    }
    edgeDescs.push({ label, desc: `框${lineNames[val] ?? val}${bits.length > 0 ? `(${bits.join('·')})` : ''}` })
  }
  return edgeDescs
}

/** 单元格自身的 tcPr（只认紧跟在 <w:tc> 后的那段；嵌套表格的 tcPr 不参与） */
function docxCellProps(cell: XmlElement): string {
  return cell.body.match(/^\s*(<w:tcPr(?:\s[^>]*)?>[\s\S]*?<\/w:tcPr>)/)?.[1] ?? ''
}

/**
 * 单元格垂直对齐（`w:tcPr/w:vAlign`）→ `垂直居中` / `垂直底`。
 *
 * Word 的单元格默认垂直对齐是**顶部**（缺省即 top），所以 top 不报；
 * 水平对齐在段落层（`w:pPr/w:jc`，第五十六阶段已报），这里不重复。
 */
function docxCellVerticalAlign(cell: XmlElement): string {
  const val = /<w:vAlign\b[^>]*?\bw:val="([^"]*)"/.exec(docxCellProps(cell))?.[1] ?? ''
  if (val === 'center' || val === 'both') return '垂直居中'
  if (val === 'bottom') return '垂直底'
  return ''
}

/**
 * 单元格边框（`w:tcPr/w:tcBorders`）→ `四边框实线(0.5pt)` / `上框实线(0.5pt)+下框双线(1pt)`。
 *
 * 四边同款压成 `四边框实线(0.5pt)`（与段落边框第六十一阶段同写法），否则逐边用 `+` 连。
 */
function docxCellBorderKey(cell: XmlElement): string {
  const inner = /<w:tcBorders\b[^>]*?(?:\/>|>([\s\S]*?)<\/w:tcBorders>)/.exec(docxCellProps(cell))?.[1] ?? ''
  if (!inner) return ''
  const edgeDescs = docxBorderEdgeDescs(inner)
  if (edgeDescs.length === 0) return ''
  const descs = edgeDescs.map((e) => e.desc)
  if (descs.length === 4 && new Set(descs).size === 1) return `四边${descs[0]}`
  return edgeDescs.map((e) => `${e.label}${e.desc}`).join('+')
}

/**
 * 表格单元格 → 文本
 * - 自身段落：多段用空格连接（沿用既有口径）；
 * - 内嵌表格：每行占一行，行内各列用 ` | ` 连接（渲染时转义成 `\|`，仍落在同一个外层格子里）。
 * - 单元格底纹：附在文本末尾 `[底纹:红]`（与 XLSX 的 `[颜色:…;底色:…]` 同一思路）。
 */
function docxCellText(cell: XmlElement, ctx: DocxRenderCtx): string {
  const lines: string[] = []
  const own: string[] = []
  const flush = (): void => {
    if (own.length > 0) {
      lines.push(own.join(' '))
      own.length = 0
    }
  }
  for (const child of docxChildElements(cell.body, ['w:p', 'w:tbl'])) {
    if (child.tag === 'w:p') {
      const t = renderDocxParagraph(child.body, ctx, false)
      if (t) own.push(t)
      // 单元格里的图表 / SmartArt：并进同一格，不破坏管道表结构
      const marks = graphicRefMarks(child.body, ctx.graphics)
      if (marks.length > 0) own.push(marks.join(' '))
    } else {
      flush()
      for (const row of docxChildElements(child.body, ['w:tr'])) {
        const cells = docxChildElements(row.body, ['w:tc']).map((c) => docxCellText(c, ctx))
        if (cells.length > 0) lines.push(cells.join(' | '))
      }
    }
  }
  flush()
  const text = lines.join('\n')
  const shade = docxCellShadeMark(cell)
  return shade ? (text ? `${text} ${shade}` : shade) : text
}

/** Markdown 单元格转义：竖线要转义、换行变 <br> */
function markdownCell(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\n/g, '<br>')
}

/** 单格横向合并跨的列数上限（防畸形文件把表格撑爆） */
const MAX_GRID_SPAN = 32

/** 单元格自身的横向跨度：只认紧跟在 <w:tc> 后的 tcPr，嵌套表格的 tcPr 不参与 */
function docxCellSpan(cell: XmlElement): number {
  const props = cell.body.match(/^\s*(<w:tcPr(?:\s[^>]*)?>[\s\S]*?<\/w:tcPr>)/)?.[1] ?? ''
  const raw = Number(props.match(/<w:gridSpan\b[^>]*?\bw:val="(\d+)"/)?.[1] ?? 1)
  if (!Number.isFinite(raw) || raw < 1) return 1
  return Math.min(Math.floor(raw), MAX_GRID_SPAN)
}

/**
 * word 表格 → Markdown 表格（首行作表头，缺的列补空）
 *
 * Markdown 表格没有 colspan / rowspan，合并单元格的表示口径：
 * - 横向 `w:gridSpan="N"`：内容只放首格，其余 N-1 格补空，后续列位因此与其它行对齐；
 * - 纵向 `w:vMerge`：restart 格照常输出，续格通常无内容 → 输出空格（内容留在起始行）；
 *   续格若自带文本也照常输出，不丢数据（fail-safe）。
 *
 * 单元格里的内嵌表格：Markdown 无法再套一层管道表，按行摊平进所在格子
 * （每行一行、行内列以 ` \| ` 分隔），位置与内容都不丢。
 */
/**
 * 表格的套用样式（`w:tblPr/w:tblStyle` + `w:tblLook`）→ `[表格样式] TableGrid · 首行`
 *
 * 表格正文只给得出「有哪些格子」，给不出**作者套的是哪套表格样式**（TableGrid / LightShading…）。
 * 没有 tblStyle 就不出这一行 —— Word 默认表格也可能带 tblLook，报出来全是噪声。
 */
function docxTableStyleLine(tableXml: string): string {
  // w:tblPr 不是容器标签（DOCX_CONTAINER_TAGS 只收 tbl/tr/tc/p）→ 直接扫第一个 tblPr
  const tblPr = /<w:tblPr\b[^>]*>([\s\S]*?)<\/w:tblPr>/.exec(tableXml)?.[1] ?? ''
  const style = decodeXmlEntities(
    /\b(?:w:)?val="([^"]*)"/.exec(/<w:tblStyle\b[^>]*>/.exec(tblPr)?.[0] ?? '')?.[1] ?? ''
  ).trim()
  if (!style) return ''
  const parts: string[] = [style]
  const look = /<w:tblLook\b([^>]*?)\/?>/.exec(tblPr)?.[1] ?? ''
  if (look) {
    const on = (name: string): boolean =>
      new RegExp(`\\b(?:w:)?${name}="(?:1|true)"`).test(look)
    if (on('firstRow')) parts.push('首行')
    if (on('lastRow')) parts.push('末行')
    if (on('firstColumn')) parts.push('首列')
    if (on('lastColumn')) parts.push('末列')
    if (/\b(?:w:)?noHBand="0"/.test(look)) parts.push('带状行')
    if (/\b(?:w:)?noVBand="0"/.test(look)) parts.push('带状列')
  }
  return `[表格样式] ${parts.join(' · ')}`
}

function docxTableMarkdown(tableXml: string, ctx: DocxRenderCtx): string {
  const rows: string[][] = []
  const alignCounts = new Map<string, number>()
  const borderCounts = new Map<string, number>()
  for (const row of docxChildElements(tableXml, ['w:tr'])) {
    const cells: string[] = []
    for (const cell of docxChildElements(row.body, ['w:tc'])) {
      const span = docxCellSpan(cell)
      // 单元格层：垂直对齐 + 单元格边框（与 XLSX 侧 `[单元格对齐]` / `[单元格边框]` 同口径）
      const align = docxCellVerticalAlign(cell)
      if (align) alignCounts.set(align, (alignCounts.get(align) ?? 0) + 1)
      const border = docxCellBorderKey(cell)
      if (border) borderCounts.set(border, (borderCounts.get(border) ?? 0) + 1)
      cells.push(markdownCell(docxCellText(cell, ctx)))
      for (let i = 1; i < span; i++) cells.push('')
    }
    if (cells.length > 0) rows.push(cells)
  }
  if (rows.length === 0) return ''
  const cols = Math.max(...rows.map((r) => r.length))
  const line = (cells: string[]): string => {
    const padded = [...cells]
    while (padded.length < cols) padded.push('')
    return `| ${padded.join(' | ')} |`
  }
  const out = [line(rows[0]), `| ${Array(cols).fill('---').join(' | ')} |`]
  for (const row of rows.slice(1)) out.push(line(row))
  // 表头说明行：套用的表格样式 + 重复标题行（首行 trPr 里的 w:tblHeader，跨页会重复出现）
  const head: string[] = []
  const styleLine = docxTableStyleLine(tableXml)
  if (styleLine) head.push(styleLine)
  const firstRow = docxChildElements(tableXml, ['w:tr'])[0]
  if (firstRow && /<w:tblHeader\b/.test(firstRow.body)) head.push('[重复标题行] 表头跨页重复')
  const widthLine = docxTableWidthLine(tableXml, cols)
  if (widthLine) head.push(widthLine)
  // 单元格层的汇总（标签与 XLSX 侧一致，便于跨格式对照）
  const alignLine = styleSummaryLine('单元格对齐', alignCounts)
  if (alignLine) head.push(alignLine)
  const borderLine = styleSummaryLine('单元格边框', borderCounts)
  if (borderLine) head.push(borderLine)
  if (head.length > 0) return head.join('\n') + '\n' + out.join('\n')
  return out.join('\n')
}

/**
 * 表格首行的各列宽度（w:tcPr/w:tcW@w，dxa twips → cm）。
 * 列数与渲染出来的列数对不上（首行有合并单元格），或列宽类型不齐（auto / pct），就不出这一行。
 */
function docxTableWidthLine(tableXml: string, cols: number): string {
  const first = docxChildElements(tableXml, ['w:tr'])[0]
  if (!first) return ''
  const cells = docxChildElements(first.body, ['w:tc'])
  if (cells.length !== cols) return ''
  const widths: string[] = []
  for (const cell of cells) {
    const tcPr = /<w:tcPr(?:\s[^>]*)?>([\s\S]*?)<\/w:tcPr>/.exec(cell.body)?.[1] ?? ''
    const w = /<w:tcW\b([^>]*)\/?>/.exec(tcPr)?.[1] ?? ''
    const type = /\bw:type="([^"]*)"/.exec(w)?.[1] ?? ''
    const val = /\bw:w="(\d+)"/.exec(w)?.[1] ?? ''
    if (type !== 'dxa' || !val || Number(val) <= 0) return ''
    widths.push(`${Number((Number(val) / 566.929).toFixed(2))}cm`)
  }
  if (widths.length === 0) return ''
  return `[表格列宽] ${widths.join(' · ')}`
}

/**
 * DOCX → 纯文本。
 * 正文段落 + 表格转 Markdown 表格；标题带 `#`、列表项带真实编号、粗斜体带 `**`/`*`；
 * 页眉置顶、页脚置底、脚注尾注在正文之后（引用处内联 `[N]`，脚注段在前、尾注段在后）。
 */
function extractDocxText(parts: DocxParts): string {
  const comments = parseDocxComments(parts.comments)
  const threads = buildDocxCommentThreads(comments, parts.commentsExtended)
  const ctx: DocxRenderCtx = {
    styles: parseDocxStyles(parts.styles),
    numbering: parseDocxNumbering(parts.numbering),
    counters: new Map<string, number[]>(),
    footnoteNumbers: docxNoteNumbers(parts.document, 'footnote'),
    endnoteNumbers: docxNoteNumbers(parts.document, 'endnote'),
    hyperlinks: parseRels(parts.rels),
    comments,
    commentThread: threads.thread,
    commentReplyIds: threads.replies,
    graphics: docxGraphicMarkMap(parts.rels, parts.graphics),
    oleObjects: docxOleObjects(parts.rels, parts.embeddings),
    media: docxMediaPixels(parts.rels, parts.media),
    runFont: (() => {
      const base = docxRunFontBaseline(parts.document)
      return {
        baseSz: base.sz,
        baseFont: base.font,
        curSz: base.sz,
        curFont: base.font,
        markSz: '',
        markFont: ''
      }
    })()
  }
  const footnotes = parseDocxNotes(parts.footnotes, 'footnote')
  const endnotes = parseDocxNotes(parts.endnotes, 'endnote')
  const blocks: string[] = []

  // 文档属性：core（标题/作者/修改人/修改时间）+ app（应用/公司/页数/字数）+ custom
  for (const line of docPropsLines(parts.coreProps, parts.appProps, parts.customProps)) {
    blocks.push(line)
  }

  // 主题（word/theme/themeN.xml）：配色与主题字体（与 PPTX 同一套解析）
  const themeLine = pptxThemeLine(parts.theme)
  if (themeLine) blocks.push(themeLine)

  // 页面设置（纸张 / 方向 / 页边距）与页码格式 / 行号：来自 w:sectPr，没有就不出这一行
  blocks.push(...docxPageSetupLines(parts.document))

  // 页眉页脚开关（settings.xml）：首页不同 / 奇偶页不同
  const hfSettings = docxHeaderFooterSettingsLine(parts.document, parts.settings)
  if (hfSettings) blocks.push(hfSettings)

  // 文档保护（settings.xml 的 w:documentProtection）：只读 / 仅批注 / 仅修订
  const protection = docxProtectionLine(parts.settings)
  if (protection) blocks.push(protection)

  // 书签（交叉引用与跳转的锚点）
  const bookmarks = docxBookmarkLine(parts.document)
  if (bookmarks) blocks.push(bookmarks)

  // 块级内容控件（w:sdt）：别名叫什么、标签是什么
  const contentControls = docxContentControlLine(parts.document)
  if (contentControls) blocks.push(contentControls)

  // 页眉（按 sectPr 引用类型标注：默认 / 首页 / 偶数页；跨部件去重）
  blocks.push(...docxHeaderFooterTypedLines(parts.document, parts.rels, parts.headers, '页眉'))

  // 深度感知地按文档顺序取正文里的段落与表格（表格里的段落归表格，不再重复抽）
  for (const block of docxChildElements(parts.document, ['w:p', 'w:tbl'])) {
    if (block.tag === 'w:tbl') {
      const table = docxTableMarkdown(block.body, ctx)
      if (table) blocks.push(table)
    } else {
      const text = renderDocxParagraph(block.body, ctx, true)
      if (text) blocks.push(text + docxParaFormatMark(block.body))
      // 图表 / SmartArt：多行标记单独成块，排在所在段落之后
      blocks.push(...graphicRefMarks(block.body, ctx.graphics))
    }
  }

  // 脚注：按正文引用顺序编号
  const fnLines: string[] = []
  for (const [id, num] of [...ctx.footnoteNumbers.entries()].sort((a, b) => a[1] - b[1])) {
    const text = footnotes.get(id)
    if (text) fnLines.push(`${num}. ${text}`)
  }
  if (fnLines.length > 0) blocks.push('[脚注]', ...fnLines)

  // 尾注：与脚注同口径（按正文引用顺序编号），独立成段、排在脚注之后
  const enLines: string[] = []
  for (const [id, num] of [...ctx.endnoteNumbers.entries()].sort((a, b) => a[1] - b[1])) {
    const text = endnotes.get(id)
    if (text) enLines.push(`${num}. ${text}`)
  }
  if (enLines.length > 0) blocks.push('[尾注]', ...enLines)

  // 页脚（同页眉：按引用类型标注）
  blocks.push(...docxHeaderFooterTypedLines(parts.document, parts.rels, parts.footers, '页脚'))

  // 自定义 XML（customXml/itemN.xml）：文档自带的业务数据，原样给出来
  for (const item of parts.customXml) {
    if (!customXmlHasContent(item.xml)) continue
    const body = item.xml.replace(/<\?xml[^>]*\?>/i, '').trim()
    if (!body) continue
    const shown = body.length > MAX_CUSTOM_XML_CHARS ? `${body.slice(0, MAX_CUSTOM_XML_CHARS)}...` : body
    blocks.push(`[自定义XML] ${item.name}: ${shown}`)
  }

  // 缩进哨兵在归一化之后还原成空格（归一化会把连续空格压成一个）
  return normalizeText(blocks.join('\n')).replace(/\u0000/g, ' ')
}

/** SpreadsheetML 主命名空间 URI */
const XLSX_MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'

/**
 * 把**绑定到指定命名空间**的元素名前缀去掉。
 *
 * 为什么要做：真实档里 20 个 xlsx 有 17 个把 SpreadsheetML 主命名空间绑到 `x:` 前缀
 * （`<x:workbook>` / `<x:sheet>` / `<x:row>` / `<x:c>` / `<x:si>`…），
 * 而产品内部一律按**无前缀**元素名匹配 → 这些工作簿整本抽不出一个字（只剩 [主题] 一行）。
 *
 * 只改「绑到该 URI 的那一个前缀」：r:（关系）/ x14: / x15: / mc: / xcalcf: 等别的命名空间
 * 原样保留 → 扩展元素不会被误认成主命名空间元素。
 * 前缀是默认命名空间（`xmlns="…"`）时元素本来就没有前缀 → 直接原样返回。
 */
function stripMainNsPrefix(xml: string, nsUri: string): string {
  const m = new RegExp(`xmlns:([A-Za-z0-9_.-]+)\\s*=\\s*["']${nsUri}["']`).exec(xml)
  const prefix = m?.[1]
  if (!prefix) return xml
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // 只改元素名的前缀（`<x:` / `</x:`）→ 文本内容里的「<x:」在 XML 里是转义过的，不会误伤
  return xml.replace(new RegExp(`<(/?)${escaped}:`, 'g'), '<$1')
}

/** XLSX 部件：主命名空间前缀归一（认不出前缀就原样返回） */
function normalizeXlsxEntries(entries: Record<string, Uint8Array>): Record<string, Uint8Array> {
  for (const [name, bytes] of Object.entries(entries)) {
    if (!name.startsWith('xl/') || !name.endsWith('.xml')) continue
    const text = new TextDecoder('utf-8').decode(bytes)
    const fixed = stripMainNsPrefix(text, XLSX_MAIN_NS)
    if (fixed !== text) entries[name] = new TextEncoder().encode(fixed)
  }
  return entries
}

/** 解出 zip 里需要的条目（只解这些条目，且每个条目有解压上限 → 拒 zip 炸弹） */
function readZipEntries(filePath: string, match: (name: string) => boolean): Record<string, Uint8Array> {
  const data = new Uint8Array(fs.readFileSync(filePath))
  return normalizeXlsxEntries(
    unzipSync(data, { filter: (f) => match(f.name) && f.originalSize <= MAX_ENTRY_BYTES })
  )
}

/** 解出 DOCX 要用的部件（正文 + 样式 + 编号 + 脚注尾注 + 页眉页脚 + 批注含回复 + 嵌入对象 + 自定义 XML，拒绝 zip 炸弹） */
function readDocxParts(filePath: string): DocxParts {
  let embeddingCount = 0
  let mediaCount = 0
  const files = readZipEntries(
    filePath,
    (n) =>
      n === DOCX_ENTRY ||
      n === DOCX_STYLES_ENTRY ||
      n === DOCX_NUMBERING_ENTRY ||
      n === DOCX_FOOTNOTES_ENTRY ||
      n === DOCX_ENDNOTES_ENTRY ||
      n === DOCX_SETTINGS_ENTRY ||
      n === DOCX_RELS_ENTRY ||
      n === DOCX_COMMENTS_ENTRY ||
      n === DOCX_COMMENTS_EXTENDED_ENTRY ||
      n === DOC_CORE_PROPS_ENTRY || n === DOC_APP_PROPS_ENTRY || n === DOC_CUSTOM_PROPS_ENTRY ||
      DOCX_HEADER_RE.test(n) ||
      DOCX_FOOTER_RE.test(n) ||
      DOCX_CHART_RE.test(n) ||
      DOCX_DIAGRAM_RE.test(n) ||
      DOCX_CUSTOM_XML_RE.test(n) ||
      DOCX_THEME_RE.test(n) ||
      (DOCX_EMBEDDING_RE.test(n) ? embeddingCount++ < MAX_DOCX_EMBEDDINGS : false) ||
      (DOCX_MEDIA_RE.test(n) ? mediaCount++ < MAX_DOCX_MEDIA : false)
  )
  const entry = files[DOCX_ENTRY]
  if (!entry) throw new Error(`缺少 ${DOCX_ENTRY}，不是有效的 DOCX 文件`)
  const dec = (u: Uint8Array | undefined): string =>
    u ? new TextDecoder('utf-8').decode(u) : ''
  const names = Object.keys(files)
  const graphics: Record<string, string> = {}
  for (const n of names.filter((n) => DOCX_CHART_RE.test(n) || DOCX_DIAGRAM_RE.test(n))) {
    graphics[n] = dec(files[n])
  }
  // OLE 嵌入对象：只要字节数（二进制不抽内容）
  const embeddings: Record<string, number> = {}
  for (const n of names.filter((n) => DOCX_EMBEDDING_RE.test(n))) {
    embeddings[n] = files[n]?.length ?? 0
  }
  // 自定义 XML：部件名 + 原文
  const customXml = names
    .filter((n) => DOCX_CUSTOM_XML_RE.test(n))
    .sort()
    .map((n) => ({ name: path.basename(n), xml: dec(files[n]) }))
  // 内嵌图片：字节（只读文件头拿原生像素）
  const media: Record<string, Uint8Array> = {}
  for (const n of names.filter((n) => DOCX_MEDIA_RE.test(n))) media[n] = files[n]
  return {
    document: dec(entry),
    styles: dec(files[DOCX_STYLES_ENTRY]),
    numbering: dec(files[DOCX_NUMBERING_ENTRY]),
    footnotes: dec(files[DOCX_FOOTNOTES_ENTRY]),
    endnotes: dec(files[DOCX_ENDNOTES_ENTRY]),
    settings: dec(files[DOCX_SETTINGS_ENTRY]),
    headers: names
      .filter((n) => DOCX_HEADER_RE.test(n))
      .sort()
      .map((n) => ({ name: n, xml: dec(files[n]) })),
    footers: names
      .filter((n) => DOCX_FOOTER_RE.test(n))
      .sort()
      .map((n) => ({ name: n, xml: dec(files[n]) })),
    rels: dec(files[DOCX_RELS_ENTRY]),
    comments: dec(files[DOCX_COMMENTS_ENTRY]),
    commentsExtended: dec(files[DOCX_COMMENTS_EXTENDED_ENTRY]),
    graphics,
    embeddings,
    customXml,
    media,
    theme: dec(files[names.find((n) => DOCX_THEME_RE.test(n)) ?? '']),
    coreProps: dec(files[DOC_CORE_PROPS_ENTRY]),
    appProps: dec(files[DOC_APP_PROPS_ENTRY]),
    customProps: dec(files[DOC_CUSTOM_PROPS_ENTRY])
  }
}

/* --------------------- 图形内容轴：图表 / SmartArt / 透视表 --------------------- */

/**
 * 取 XML 里所有指定**本地名**的元素（忽略命名空间前缀）。
 *
 * 与 xmlChildElements 的区别：不限深度，本地名匹配就收；自闭合标签记空体，
 * 同名嵌套按栈配对（不会在内层提前收尾）。
 * prefixes 给定时只收这些前缀的标签（'' = 无前缀），用于区分同名不同前缀的元素。
 */
function xmlElements(xml: string, local: string, prefixes?: string[]): XmlElement[] {
  const out: XmlElement[] = []
  const tokenRe = new RegExp(`<(/?)(?:([\\w.-]+):)?${local}\\b(?:\\s[^>]*?)?(/?)>`, 'g')
  const stack: string[] = []
  let curOpen = ''
  let curStart = 0
  let m: RegExpExecArray | null
  while ((m = tokenRe.exec(xml)) !== null) {
    const prefix = m[2] ?? ''
    if (prefixes && !prefixes.includes(prefix)) continue
    if (m[1] === '/') {
      if (stack.length === 0) continue
      stack.pop()
      if (stack.length === 0) out.push({ tag: local, open: curOpen, body: xml.slice(curStart, m.index) })
      continue
    }
    if (m[3] === '/') {
      out.push({ tag: local, open: m[0], body: '' })
      continue
    }
    if (stack.length === 0) {
      curOpen = m[0]
      curStart = m.index + m[0].length
    }
    stack.push(local)
  }
  return out
}

/** 片段里所有文本节点（DrawingML 的 <a:t>）拼起来 */
function joinXmlTexts(fragment: string): string {
  const parts: string[] = []
  for (const el of xmlElements(fragment, 't', ['a', ''])) {
    parts.push(decodeXmlEntities(el.body))
  }
  return parts.join('')
}

/** 元素列表里第一个非空文本 */
function firstXmlText(els: XmlElement[]): string {
  for (const el of els) {
    const text = decodeXmlEntities(el.body).trim()
    if (text) return text
  }
  return ''
}

/** 图表信息：标题 + 系列名 */
interface ChartSeriesData {
  /** 系列名 */
  name: string
  /** 数值（与 ChartInfo.categories 对齐；没有类别时就是一串值） */
  values: string[]
}

interface ChartInfo {
  title: string
  /** 类别轴（横轴）标题 */
  catAxisTitle: string
  /** 数值轴（纵轴）标题 */
  valAxisTitle: string
  /** 类别（多系列时取第一个有类别的系列的） */
  categories: string[]
  /** 各系列的数据 */
  seriesData: ChartSeriesData[]
  /** 有没有数据标签部件（c:dLbls） */
  hasDataLabels: boolean
  /** 数据标签开了哪几项（数值 / 类别名 / 系列名 …） */
  dataLabels: string[]
  /** 有没有图例部件（c:legend） */
  hasLegend: boolean
  /** 图例位置（b/t/l/r/tr；空串 = 位置没写） */
  legendPos: string
  /** 次数值轴标题（plotArea 里有第二根 valAx 才可能有） */
  secValAxisTitle: string
  /** 图表类型修饰（堆积 / 百分比堆积 / 组合；单组默认类型 = 空串，不出标记） */
  typeLabel: string
}

/** 绘制组标签 → 中文类型名（plotArea 的直接子级；出现多组 = 组合图） */
const CHART_PLOT_TYPES: Array<[string, string]> = [
  ['barChart', '柱形'],
  ['lineChart', '折线'],
  ['areaChart', '面积'],
  ['pieChart', '饼'],
  ['doughnutChart', '环形'],
  ['scatterChart', '散点'],
  ['bubbleChart', '气泡'],
  ['radarChart', '雷达'],
  ['stockChart', '股价']
]

/** 图表数据标签的开关项（XML 标签 → 中文说法） */
const CHART_LABEL_FLAGS: Array<[string, string]> = [
  ['showVal', '数值'],
  ['showCatName', '类别名'],
  ['showSerName', '系列名'],
  ['showPercent', '百分比'],
  ['showLegendKey', '图例项'],
  ['showBubbleSize', '大小']
]

/** XML 开关元素（<c:showVal val="1"/>）→ 是不是打开 */
function isXmlOn(open: string): boolean {
  const v = /\bval="([^"]*)"/.exec(open)?.[1]
  if (v === undefined) return true
  return v !== '0' && v.toLowerCase() !== 'false'
}

/** 图例位置（c:legendPos）→ 中文说法 */
function chartLegendPosLabel(pos: string): string {
  switch (pos) {
    case 'b':
      return '底部'
    case 't':
      return '顶部'
    case 'l':
      return '左侧'
    case 'r':
      return '右侧'
    case 'tr':
      return '右上'
    default:
      return '有'
  }
}

/**
 * 图表部件（c:chartSpace）→ 标题 + 系列名。
 *
 * 标题取**图表级**的 c:title（在 c:plotArea 之前）；坐标轴标题在 c:plotArea 里，不算图表标题。
 * 标题两种写法都认：c:tx/c:rich 的富文本，或 c:tx/c:strRef 的缓存值。
 * 系列名取 c:ser/c:tx：c:strRef 缓存值或字面量 c:v。
 *
 * resolveFormula 是兜底：strRef 没写缓存值时（openpyxl 就不写 strCache），
 * 按 c:f 里的单元格公式回查原表。DOCX/PPTX 的图表没有单元格上下文，不传。
 */
function parseChartInfo(
  xml: string,
  resolveFormula?: (formula: string) => string,
  resolveRange?: (formula: string) => string[]
): ChartInfo {
  const info: ChartInfo = {
    title: '',
    catAxisTitle: '',
    valAxisTitle: '',
    categories: [],
    seriesData: [],
    hasDataLabels: false,
    dataLabels: [],
    hasLegend: false,
    legendPos: '',
    secValAxisTitle: '',
    typeLabel: ''
  }
  if (!xml) return info
  const chartEl = xmlElements(xml, 'chart')[0]
  const body = chartEl ? chartEl.body : xml
  const plotIdx = /<(?:[\w.-]+:)?plotArea\b/.exec(body)?.index ?? -1
  const head = plotIdx >= 0 ? body.slice(0, plotIdx) : body
  // strRef 取值：先读缓存值（c:strCache 里的 c:v），没有再按 c:f 公式回查
  const strRefText = (refBody: string): string => {
    const cached = firstXmlText(xmlElements(refBody, 'v'))
    if (cached) return cached
    if (!resolveFormula) return ''
    const formula = firstXmlText(xmlElements(refBody, 'f'))
    return formula ? resolveFormula(formula).trim() : ''
  }
  // 缓存里的数据点：c:pt 按 idx 排序（c:ptCount 只是声明数量）
  const cachePoints = (cacheBody: string): string[] => {
    const pts = xmlElements(cacheBody, 'pt')
    if (pts.length === 0) return []
    const indexed = pts.map((p) => ({
      idx: Number(/\bidx="(\d+)"/.exec(p.open)?.[1] ?? '0') || 0,
      v: firstXmlText(xmlElements(p.body, 'v')).trim()
    }))
    indexed.sort((a, b) => a.idx - b.idx)
    return indexed.map((p) => p.v)
  }
  // 一个引用（c:cat / c:val 里的 strRef 或 numRef）→ 数据点：缓存优先，公式回查兜底
  const refPoints = (containerBody: string): string[] => {
    const ref = xmlElements(containerBody, 'strRef')[0] ?? xmlElements(containerBody, 'numRef')[0]
    if (!ref) return []
    const cache = xmlElements(ref.body, 'numCache')[0] ?? xmlElements(ref.body, 'strCache')[0]
    if (cache) {
      const pts = cachePoints(cache.body)
      if (pts.length > 0) return pts
    }
    if (!resolveRange) return []
    const formula = firstXmlText(xmlElements(ref.body, 'f')).trim()
    return formula ? resolveRange(formula) : []
  }
  // 标题元素的文字：富文本（c:rich）或引用缓存（c:strRef）
  const titleText = (titleBody: string): string => {
    const rich = xmlElements(titleBody, 'rich')[0]
    if (rich) {
      const text = joinXmlTexts(rich.body).trim()
      if (text) return text
    }
    const ref = xmlElements(titleBody, 'strRef')[0]
    if (ref) return strRefText(ref.body)
    return ''
  }
  let title = ''
  for (const t of xmlElements(head, 'title')) {
    const text = titleText(t.body)
    if (text) {
      title = text
      break
    }
  }
  info.title = title
  // 坐标轴标题：类别轴（c:catAx）与数值轴（c:valAx），都在 c:plotArea 里
  const plotArea = xmlElements(body, 'plotArea')[0]
  if (plotArea) {
    const axTitleOf = (ax: { body: string }): string => {
      const t = xmlElements(ax.body, 'title')[0]
      return t ? titleText(t.body) : ''
    }
    const catAx = xmlElements(plotArea.body, 'catAx')[0]
    if (catAx) info.catAxisTitle = axTitleOf(catAx)
    // 数值轴可能有两条（组合图次轴）：XML 顺序里第一根是主轴，最后一根是次轴
    const valAxs = xmlElements(plotArea.body, 'valAx')
    if (valAxs.length > 0) info.valAxisTitle = axTitleOf(valAxs[0])
    if (valAxs.length > 1) info.secValAxisTitle = axTitleOf(valAxs[valAxs.length - 1])
    // 绘制组：多组 = 组合图；单组且 grouping 非默认（堆积/百分比堆积）也出类型修饰
    const groups: Array<{ label: string; grouping: string }> = []
    for (const [tag, label] of CHART_PLOT_TYPES) {
      for (const g of xmlElements(plotArea.body, tag)) {
        const mod = /\bval="([^"]*)"/.exec(xmlElements(g.body, 'grouping')[0]?.open ?? '')?.[1] ?? ''
        groups.push({ label, grouping: mod })
      }
    }
    if (groups.length > 0) {
      const descs = groups.map((g) =>
        g.grouping === 'stacked'
          ? `堆积${g.label}`
          : g.grouping === 'percentStacked'
            ? `百分比堆积${g.label}`
            : g.label
      )
      if (groups.length > 1) info.typeLabel = `组合: ${descs.join(' + ')}`
      else if (descs[0] !== groups[0].label) info.typeLabel = descs[0]
    }
  }
  // 数据标签（c:dLbls）：图表类型级（c:barChart 里）或系列级都认；<c:delete val="1"/> 表示删掉了
  for (const d of xmlElements(body, 'dLbls')) {
    if (xmlElements(d.body, 'delete').length > 0) continue
    info.hasDataLabels = true
    const flags: string[] = []
    for (const [tag, label] of CHART_LABEL_FLAGS) {
      const el = xmlElements(d.body, tag)[0]
      if (el && isXmlOn(el.open)) flags.push(label)
    }
    if (flags.length > 0) {
      info.dataLabels = flags
      break
    }
  }
  // 图例（c:legend）：只有开关信息，位置写在 c:legendPos
  const legend = xmlElements(body, 'legend')[0]
  if (legend && xmlElements(legend.body, 'delete').length === 0) {
    info.hasLegend = true
    const pos = xmlElements(legend.body, 'legendPos')[0]
    info.legendPos = (/\bval="([^"]*)"/.exec(pos?.open ?? '')?.[1] ?? '').toLowerCase()
  }
  for (const ser of xmlElements(body, 'ser')) {
    const tx = xmlElements(ser.body, 'tx')[0]
    let name = ''
    if (tx) {
      const ref = xmlElements(tx.body, 'strRef')[0]
      name = ref ? strRefText(ref.body) : ''
      if (!name) name = firstXmlText(xmlElements(tx.body, 'v')).trim()
    }
    const catEl = xmlElements(ser.body, 'cat')[0]
    const valEl = xmlElements(ser.body, 'val')[0]
    const cats = catEl ? refPoints(catEl.body) : []
    const values = valEl ? refPoints(valEl.body) : []
    if (!name && cats.length === 0 && values.length === 0) continue
    info.seriesData.push({ name, values })
    if (cats.length > 0 && info.categories.length === 0) info.categories = cats
  }
  return info
}

/** 图表里数据点的展示上限（超出截断，防大图刷爆上下文） */
const MAX_CHART_POINTS = 12

/**
 * 图表部件 → 多行标记：
 *   [图表: 标题]
 *   [坐标轴] 类别轴: X · 数值轴: Y
 *   [图表系列] 系列名: 类别=数值, 类别=数值
 * 标题与系列都空则不出标记。
 */
function chartMarkerLines(
  xml: string,
  resolveFormula?: (formula: string) => string,
  resolveRange?: (formula: string) => string[]
): string[] {
  const info = parseChartInfo(xml, resolveFormula, resolveRange)
  if (!info.title && info.seriesData.length === 0) return []
  const lines: string[] = [info.title ? `[图表: ${info.title}]` : '[图表]']
  if (info.typeLabel) lines.push(`[图表类型] ${info.typeLabel}`)
  const axes: string[] = []
  if (info.catAxisTitle) axes.push(`类别轴: ${info.catAxisTitle}`)
  if (info.valAxisTitle) axes.push(`数值轴: ${info.valAxisTitle}`)
  if (info.secValAxisTitle) axes.push(`次数值轴: ${info.secValAxisTitle}`)
  if (axes.length > 0) lines.push(`[坐标轴] ${axes.join(' · ')}`)
  // 数据标签 / 图例开关（图表部件里没有这两样就不出这行）
  const switches: string[] = []
  if (info.hasDataLabels) {
    switches.push(`数据标签: ${info.dataLabels.length > 0 ? info.dataLabels.join('、') : '无'}`)
  }
  if (info.hasLegend) switches.push(`图例: ${chartLegendPosLabel(info.legendPos)}`)
  else if (info.hasDataLabels) switches.push('图例: 无')
  if (switches.length > 0) lines.push(`[图表标签] ${switches.join(' · ')}`)
  const cats = info.categories.slice(0, MAX_CHART_POINTS)
  info.seriesData.forEach((s, i) => {
    const values = s.values.slice(0, MAX_CHART_POINTS)
    const body = values.map((v, k) => {
      const cat = cats[k]
      return cat ? `${cat}=${v}` : v
    }).join(', ')
    const tail = s.values.length > values.length ? ` …(共${s.values.length}点)` : ''
    const label = s.name || `系列${i + 1}`
    lines.push(body ? `[图表系列] ${label}: ${body}${tail}` : `[图表系列] ${label}`)
  })
  return lines
}

/**
 * 图表里的单元格公式（`'数据'!B1` / `Sheet1!$B$1`）→ 工作表名 + 单元格引用。
 * 只认「表名!单元格」这种单格引用；区间、跨表数组等一律不解析。
 */
function parseChartFormula(formula: string): { sheet: string; ref: string } | null {
  const t = formula.trim()
  const quoted = /^'((?:[^']|'')+)'!\$?([A-Z]+)\$?(\d+)$/.exec(t)
  if (quoted) return { sheet: quoted[1].replace(/''/g, "'"), ref: `${quoted[2]}${quoted[3]}` }
  const plain = /^([^!]+)!\$?([A-Z]+)\$?(\d+)$/.exec(t)
  if (plain) return { sheet: plain[1].trim(), ref: `${plain[2]}${plain[3]}` }
  return null
}

/** 图表里的区间公式（`'数据'!$A$2:$A$4`）→ 工作表名 + 起止单元格 */
function parseChartRange(formula: string): { sheet: string; start: string; end: string } | null {
  const t = formula.trim()
  const quoted = /^'((?:[^']|'')+)'!\$?([A-Z]+\$?\d+)(?::\$?([A-Z]+\$?\d+))?$/.exec(t)
  if (quoted) {
    return {
      sheet: quoted[1].replace(/''/g, "'"),
      start: quoted[2],
      end: quoted[3] ?? quoted[2]
    }
  }
  const plain = /^([^!]+)!\$?([A-Z]+\$?\d+)(?::\$?([A-Z]+\$?\d+))?$/.exec(t)
  if (plain) return { sheet: plain[1].trim(), start: plain[2], end: plain[3] ?? plain[2] }
  return null
}

/** 图表区间回查时最多展开多少格（防畸形范围撑爆） */
const MAX_CHART_RANGE_CELLS = 200

/** 单元格区间 → 逐格引用（按行优先） */
function expandCellRange(start: string, end: string): string[] {
  const a = parseCellPosition(start)
  const b = parseCellPosition(end)
  if (!a || !b) return []
  const c0 = Math.min(a.col, b.col)
  const c1 = Math.max(a.col, b.col)
  const r0 = Math.min(a.row, b.row)
  const r1 = Math.max(a.row, b.row)
  if ((c1 - c0 + 1) * (r1 - r0 + 1) > MAX_CHART_RANGE_CELLS) return []
  const out: string[] = []
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) out.push(`${colLetters(c)}${r}`)
  }
  return out
}

/**
 * SmartArt 数据部件（dgm:dataModel）→ `[SmartArt: 节点1, 节点2]`。
 * 文本在 dgm:pt 里的 a:t；type="doc" 的根节点不算内容。
 */
function smartArtMarker(xml: string): string {
  if (!xml) return ''
  const texts: string[] = []
  const seen = new Set<string>()
  for (const pt of xmlElements(xml, 'pt')) {
    if (/\btype="doc"/.test(pt.open)) continue
    const text = joinXmlTexts(pt.body).trim()
    if (!text || seen.has(text)) continue
    seen.add(text)
    texts.push(text)
  }
  return texts.length > 0 ? `[SmartArt: ${texts.join(', ')}]` : ''
}

/** 数据透视表部件（pivotTableDefinition）→ `[透视表: 名称 · 字段: …]` */
function pivotTableMarker(xml: string): string {
  if (!xml) return ''
  const def = /<(?:[\w.-]+:)?pivotTableDefinition\b([^>]*)>/.exec(xml)
  if (!def) return ''
  const name = decodeXmlEntities(/\bname="([^"]*)"/.exec(def[1] ?? '')?.[1] ?? '').trim()
  const fields: string[] = []
  for (const f of xmlElements(xml, 'pivotField')) {
    const field = decodeXmlEntities(/\bname="([^"]*)"/.exec(f.open)?.[1] ?? '').trim()
    if (field && !fields.includes(field)) fields.push(field)
  }
  const head = name || '未命名'
  return fields.length > 0
    ? `[透视表: ${head} · 字段: ${fields.join(', ')}]`
    : `[透视表: ${head}]`
}

/* ------------------------------ PPTX / XLSX 抽取 ------------------------------ */

const PPTX_PRESENTATION_RELS = 'ppt/_rels/presentation.xml.rels'
const PPTX_SLIDE_RE = /^ppt\/slides\/slide\d+\.xml$/
const XLSX_WORKBOOK_RELS = 'xl/_rels/workbook.xml.rels'
const XLSX_SHARED_STRINGS_ENTRY = 'xl/sharedStrings.xml'
const XLSX_STYLES_ENTRY = 'xl/styles.xml'
const XLSX_SHEET_RE = /^xl\/worksheets\/sheet\d+\.xml$/
const XLSX_SHEET_RELS_RE = /^xl\/worksheets\/_rels\/sheet\d+\.xml\.rels$/
const XLSX_COMMENTS_RE = /^xl\/comments\d+\.xml$/
const XLSX_TABLES_RE = /^xl\/tables\/table\d+\.xml$/
const XLSX_THREADED_COMMENTS_RE = /^xl\/threadedComments\/[^/]+\.xml$/
/** 图表部件（xl/charts/chartN.xml） */
const XLSX_CHART_RE = /^xl\/charts\/chart\d*\.xml$/
const XLSX_CHART_RELS_RE = /^xl\/charts\/_rels\/chart\d*\.xml\.rels$/
/** 绘图部件（xl/drawings/drawingN.xml，工作表里的图表挂在它下面） */
const XLSX_DRAWING_RE = /^xl\/drawings\/drawing\d*\.xml$/
/** 绘图部件自己的 rels（drawing → chart 是第二层关系） */
const XLSX_DRAWING_RELS_RE = /^xl\/drawings\/_rels\/drawing\d*\.xml\.rels$/
/** 数据透视表部件（xl/pivotTables/pivotTableN.xml） */
const XLSX_PIVOT_RE = /^xl\/pivotTables\/pivotTable\d*\.xml$/
/** 主题部件（xl/theme/themeN.xml：配色与主题字体） */
const XLSX_THEME_RE = /^xl\/theme\/theme\d*\.xml$/
/** 内嵌图片部件（xl/media/*：工作表里插的图） */
const XLSX_MEDIA_RE = /^xl\/media\/[^/]+$/
const XLSX_PERSONS_ENTRY = 'xl/persons/person.xml'
/** 外部链接部件（xl/externalLinks/externalLinkN.xml） */
const XLSX_EXT_LINK_RE = /^xl\/externalLinks\/externalLink\d*\.xml$/
/** 外部链接部件的关系（目标文件路径在这里） */
const XLSX_EXT_LINK_RELS_RE = /^xl\/externalLinks\/_rels\/externalLink\d*\.xml\.rels$/

/** XLSX 内嵌工作簿（图表 externalData 指向的 xlsx 包） */
const XLSX_EMBEDDING_RE = /^xl\/embeddings\/[^/]+$/
/** 外部链接缓存值最多显示几个单元格 */
const MAX_EXT_LINK_CACHE = 20

/** 解码 zip 条目为 UTF-8 文本 */
function decodeEntry(entry: Uint8Array | undefined): string {
  if (!entry) return ''
  return new TextDecoder('utf-8').decode(entry)
}

/** rels 里的一个关系 */
interface RelEntry {
  id: string
  target: string
  /** 关系类型（如 .../hyperlink、.../comments） */
  type: string
}

/**
 * rels 关系表 → 关系清单（Id / Target / Type）。
 * （ppt/presentation.xml 里只有 r:id，真实路径在 rels 里）
 */
function parseRelEntries(xml: string): RelEntry[] {
  const out: RelEntry[] = []
  // 只认自闭合会漏掉一部分真实文档（Mac Excel 写的是 `<Relationship ...></Relationship>`）——
  // 那类文档的整张 rels 表会被忽略，图片 / 链接 / 图表全丢。这里按**开始标签**认。
  for (const m of xml.matchAll(/<Relationship\s[^>]*>/g)) {
    const id = /\bId="([^"]*)"/.exec(m[0])?.[1]
    const target = /\bTarget="([^"]*)"/.exec(m[0])?.[1]
    if (!id || !target) continue
    out.push({
      id,
      target: decodeXmlEntities(target),
      type: /\bType="([^"]*)"/.exec(m[0])?.[1] ?? ''
    })
  }
  return out
}

/**
 * rels 关系表 → Id → Target。
 * （ppt/presentation.xml 里只有 r:id，真实路径在 rels 里）
 */
function parseRels(xml: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const e of parseRelEntries(xml)) map.set(e.id, e.target)
  return map
}

/** 目标带协议（http: / mailto: 等）就是外部资源，原样保留，不当 zip 内路径解析 */
function isExternalTarget(target: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(target)
}

/** 把 rels 里的相对 Target 拼成 zip 内绝对路径（处理 ../ 与前导 /） */
function resolveRelTarget(baseDir: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1)
  const stack: string[] = []
  for (const part of (baseDir ? `${baseDir}/${target}` : target).split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') stack.pop()
    else stack.push(part)
  }
  return stack.join('/')
}

/** PPTX 一段文字（<a:p>）里的全部 run */
function pptxParagraphText(paragraph: string): string {
  const out: string[] = []
  // 软换行 <a:br> 有两种写法：自闭合 `<a:br/>`（可带属性），以及带 rPr 子元素的
  // `<a:br><a:rPr …/></a:br>`（PowerPoint 默认写法）。只认自闭合的话，带子元素那种
  // 整段匹配不上 → 换行被吞 → 前后文字粘连。子元素分支用负向前瞻禁止跨越 </a:p>，
  // 避免畸形 XML 里找不到 </a:br> 时把整段吞掉。
  const re =
    /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>|<a:br\b[^>]*\/>|<a:br\b[^>]*>(?:(?!<\/a:p>)[\s\S])*?<\/a:br>/g
  for (const m of paragraph.matchAll(re)) {
    if (m[1] !== undefined) out.push(decodeXmlEntities(m[1]))
    else out.push('\n')
  }
  return out.join('')
}

/* ---------------------- PPTX 结构：表格 / 备注 / 图片 alt ---------------------- */

/**
 * PPTX 里影响「直接子级」判别的容器标签。
 * 注意**不含 p:sld**：它是最外层包装，不跟踪它，扫描时 <p:cSld> 才落在深度 0。
 */
const PPTX_CONTAINER_TAGS =
  'p:cSld|p:spTree|p:sp|p:pic|p:graphicFrame|p:grpSp|p:txBody|a:txBody|a:tbl|a:tr|a:tc|a:p'

/** 幻灯片自己的 rels（用来找 notesSlide） */
const PPTX_SLIDE_RELS_RE = /^ppt\/slides\/_rels\/slide\d+\.xml\.rels$/
/** 备注页 */
const PPTX_NOTES_RE = /^ppt\/notesSlides\/notesSlide\d+\.xml$/
/** 批注部件（旧的 ppt/comments/comment1.xml / 新的 ppt/comments/modernComment_*.xml） */
const PPTX_COMMENTS_RE = /^ppt\/comments\/[^/]+\.xml$/
/** 作者表部件（旧的 ppt/commentAuthors.xml / 新的 ppt/authors.xml） */
const PPTX_AUTHORS_RE = /^ppt\/(?:[^/]*[Aa]uthor[^/]*\.xml|[Aa]uthors\/[^/]+\.xml)$/
/** 图表部件（ppt/charts/chartN.xml） */
const PPTX_CHART_RE = /^ppt\/charts\/chart\d*\.xml$/
/** SmartArt 数据部件（ppt/diagrams/dataN.xml） */
const PPTX_DIAGRAM_RE = /^ppt\/diagrams\/data\d*\.xml$/
/** 母版部件（ppt/slideMasters/slideMasterN.xml） */
const PPTX_MASTER_RE = /^ppt\/slideMasters\/slideMaster\d+\.xml$/
/** 版式部件（ppt/slideLayouts/slideLayoutN.xml） */
const PPTX_LAYOUT_RE = /^ppt\/slideLayouts\/slideLayout\d+\.xml$/

/** PPTX 内嵌图片部件（ppt/media/*）：读文件头拿原生像素 */
const PPTX_MEDIA_RE = /^ppt\/media\/[^/]+$/
const PPTX_THEME_RE = /^ppt\/theme\/theme\d*\.xml$/

/** 最多读多少个图片部件（防止畸形文档把 zip 全解出来） */
const MAX_PPTX_MEDIA = 60

/** 只是占位的形状类型：页码 / 日期 / 页眉页脚（抽出来是噪音，不是内容） */
const PPTX_SKIP_PLACEHOLDERS = new Set(['sldNum', 'dt', 'hdrFtr', 'ftr'])

/** PPTX 部件：幻灯片 + 每页的 rels + 备注页 + 批注 + 作者表 */
interface PptxParts {
  presentation: string
  presentationRels: string
  slides: Array<{ name: string; xml: string; rels: string }>
  /** 母版部件（版式名来自 p:cSld@name） */
  masters: Array<{ name: string; xml: string }>
  /** 版式部件 */
  layouts: Array<{ name: string; xml: string }>
  notes: Record<string, string>
  /** 批注部件：zip 内路径 → xml */
  comments: Record<string, string>
  /** 作者表部件：zip 内路径 → xml */
  authors: Record<string, string>
  /** 图形部件（图表 / SmartArt）：zip 内路径 → xml */
  graphics: Record<string, string>
  /** 内嵌图片部件：zip 内路径 → 字节（读文件头拿原生像素） */
  media: Record<string, Uint8Array>
  /** 主题部件（ppt/theme/themeN.xml）：配色与字体 */
  theme: string
  /** 全部主题部件里的 latin 字体名（并集）：判断 run 显式字体是不是「等于默认」 */
  themeFonts: Set<string>
  /** docProps/core.xml 原文 */
  coreProps: string
  /** docProps/app.xml 原文 */
  appProps: string
  /** docProps/custom.xml 原文 */
  customProps: string
}

/**
 * 段落级结构格式 → `[段落格式: 层级2 · 居中]`
 *
 * PPTX 把段落属性写在 `<a:pPr>` 里：
 * - `lvl` 是列表层级（**0 基**，`lvl="1"` 是第二级）；`lvl="0"` 就是第一级＝默认，不报；
 * - `algn` 是对齐；左对齐（`l`）是默认，不报，只报居中 / 右对齐 / 两端对齐 / 分散对齐。
 *
 * 只看段落自己的 a:pPr，不做母版 / 版式的 lvlXpPr 继承解析 —— 继承出来的缩进对每页都一样，
 * 报出来是噪音；**段落显式写的层级才是这一页自己的结构信息**。
 */
function pptxParaFormatMark(paragraph: string): string {
  // 前缀容错：DrawingML 通常是 a:，但别把 <a:lvl1pPr> 误认成 pPr（前缀里不能含冒号）
  const pPr = /<(?:([\w.-]+):)?pPr\b([^>]*?)(?:\/>|>)/.exec(paragraph)?.[2] ?? ''
  if (!pPr) return ''
  const out: string[] = []
  const lvl = /\blvl="(\d+)"/.exec(pPr)?.[1]
  if (lvl !== undefined && Number(lvl) >= 1) out.push(`层级${Number(lvl) + 1}`)
  const algn = /\balgn="(\w+)"/.exec(pPr)?.[1] ?? ''
  const algnNames: Record<string, string> = {
    ctr: '居中',
    r: '右对齐',
    just: '两端对齐',
    dist: '分散对齐'
  }
  if (algnNames[algn]) out.push(algnNames[algn])
  if (out.length === 0) return ''
  return `[段落格式: ${out.join(' · ')}]`
}

/**
 * 主题里的 majorFont / minorFont 拉丁字体名（多个主题部件取并集）。
 *
 * 用来判断 run 上的显式字体名是不是「等于默认」——与主题字体相同的不报。
 */
function pptxThemeLatinFonts(themes: string[]): Set<string> {
  const out = new Set<string>()
  for (const theme of themes) {
    if (!theme) continue
    const scheme = /<a:fontScheme\b[^>]*>([\s\S]*?)<\/a:fontScheme>/.exec(theme)?.[1] ?? ''
    for (const which of ['majorFont', 'minorFont']) {
      const body = new RegExp(`<a:${which}\\b[^>]*>([\\s\\S]*?)</a:${which}>`).exec(scheme)?.[1] ?? ''
      const name = decodeXmlEntities(/<a:latin\b[^>]*\btypeface="([^"]*)"/.exec(body)?.[1] ?? '').trim()
      if (name) out.add(name)
    }
  }
  return out
}

/**
 * run 级「显式字体名」→ 行尾标记（`[字体:Segoe]`）。
 *
 * PPTX 的字体有三个来源，只报作者**显式写在 run 上**的那一种：
 * - 主题引用 `+mj-lt` / `+mn-lt` → 不报（主题行 `[主题] … 字体 标题 X / 正文 Y` 已经报了）；
 * - 段落默认 `<a:pPr><a:lstStyle><a:defRPr>` → 不报（那是模板默认，不是这一段的实际格式）；
 * - run 自己的 `<a:rPr><a:latin typeface="Segoe"/>` → 报（Markdown 抽取会把它丢掉）。
 *
 * 口径与 DOCX 的 `[字体:宋体]` 一致（第六十一阶段）：
 * - 字体名优先级 中文 a:ea → 西文 a:latin → 复杂文种 a:cs（DOCX 侧是 eastAsia→ascii→cs，同序）；
 * - 与主题字体（major/minor latin）相同的不报（那等于默认，报出来是噪音）；
 * - 空白 run 不参与判定；**整段带文字的 run 字体一致**时才报，混排的段落不报（免得误导）。
 */
function pptxRunFontMark(paragraph: string, themeFonts: Set<string>): string {
  const fonts: string[] = []
  for (const rm of paragraph.matchAll(/<a:r(?:\s[^>]*)?>([\s\S]*?)<\/a:r>/g)) {
    const text = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/.exec(rm[1])?.[1] ?? ''
    if (!decodeXmlEntities(text).trim()) continue
    const rPr = /<a:rPr(?:\s[^>]*)?>([\s\S]*?)<\/a:rPr>/.exec(rm[1])?.[1] ?? ''
    if (!rPr) {
      fonts.push('')
      continue
    }
    const pick = (tag: string): string =>
      new RegExp(`<a:${tag}\\b[^>]*?\\btypeface="([^"]*)"`).exec(rPr)?.[1] ?? ''
    const name = pick('ea') || pick('latin') || pick('cs')
    if (!name || name.startsWith('+') || themeFonts.has(name)) {
      fonts.push('')
      continue
    }
    fonts.push(name)
  }
  if (fonts.length === 0) return ''
  const distinct = [...new Set(fonts)]
  if (distinct.length !== 1 || !distinct[0]) return ''
  return `[字体:${distinct[0]}]`
}

/**
 * 形状（p:sp）里的文字：每个段落一行（段落里的超链接挂在该行末尾）
 *
 * paraFormat 为真时额外挂上段落的结构格式标记（层级 / 对齐）与 run 级显式字体名——
 * 只对**幻灯片正文**开；备注页与母版 / 版式的文字是模板与讲稿，不标段落格式。
 */
function pptxShapeLines(shapeXml: string, ctx?: PptxRenderCtx, paraFormat = false): string[] {
  const lines: string[] = []
  for (const body of xmlChildElements(shapeXml, PPTX_CONTAINER_TAGS, ['p:txBody'])) {
    for (const para of xmlChildElements(body.body, PPTX_CONTAINER_TAGS, ['a:p'])) {
      const text = pptxParagraphText(para.body).trim()
      if (!text) continue
      const marks: string[] = []
      if (paraFormat) {
        const fmt = pptxParaFormatMark(para.body)
        if (fmt) marks.push(fmt)
        const font = ctx ? pptxRunFontMark(para.body, ctx.themeFonts) : ''
        if (font) marks.push(font)
      }
      if (ctx) marks.push(...pptxLinkMarks(para.body, ctx.links))
      lines.push(marks.length > 0 ? `${text} ${marks.join(' ')}` : text)
    }
  }
  return lines
}

/** 形状的占位符类型（p:ph@type；没有 p:ph 就是普通文本框） */
function pptxPlaceholderType(shapeXml: string): string {
  return /<p:ph\b[^>]*?\btype="([^"]*)"/.exec(shapeXml)?.[1] ?? ''
}

/** 占位符类型 → 中文标签（p:ph 没写 type 时按 OOXML 默认当「对象」；不是占位符就空串） */
function pptxPlaceholderLabel(shapeXml: string): string {
  if (!/<p:ph\b/.test(shapeXml)) return ''
  const type = pptxPlaceholderType(shapeXml)
  const map: Record<string, string> = {
    title: '标题',
    ctrTitle: '标题',
    subTitle: '副标题',
    body: '正文',
    obj: '对象',
    tbl: '表格',
    chart: '图表',
    clipArt: '剪贴画',
    dgm: 'SmartArt',
    media: '媒体',
    pic: '图片',
    sldImg: '幻灯片图片'
  }
  return map[type] ?? (type || '对象')
}

/** 形状几何：位置 / 尺寸 / 旋转（EMU → cm；rot 是 1/60000 度） */
function pptxShapeGeometry(shapeXml: string): string {
  const xfrmTag = /<a:xfrm\b[^>]*>/.exec(shapeXml)?.[0] ?? ''
  const xfrm = /<a:xfrm\b[^>]*>([\s\S]*?)<\/a:xfrm>/.exec(shapeXml)?.[1] ?? ''
  if (!xfrmTag && !xfrm) return ''
  const parts: string[] = []
  const offTag = /<a:off\b[^>]*\/?>/.exec(xfrm)?.[0] ?? ''
  const extTag = /<a:ext\b[^>]*\/?>/.exec(xfrm)?.[0] ?? ''
  const cm = (v: number): string => emuToCm(v) || '0'
  const x = /\bx="(-?\d+)"/.exec(offTag)?.[1]
  const y = /\by="(-?\d+)"/.exec(offTag)?.[1]
  if (x !== undefined && y !== undefined) parts.push(`位置:${cm(Number(x))}×${cm(Number(y))}cm`)
  const cx = /\bcx="(\d+)"/.exec(extTag)?.[1]
  const cy = /\bcy="(\d+)"/.exec(extTag)?.[1]
  if (cx !== undefined && cy !== undefined && Number(cx) > 0 && Number(cy) > 0) {
    parts.push(`尺寸:${cm(Number(cx))}×${cm(Number(cy))}cm`)
  }
  const rot = /\brot="(-?\d+)"/.exec(xfrmTag)?.[1]
  if (rot !== undefined) {
    const deg = Math.round(Number(rot) / 60000)
    if (deg) parts.push(`旋转${deg}°`)
  }
  if (parts.length === 0) return ''
  return `[几何: ${parts.join(' · ')}]`
}

/** 图片替代文字（alt）：p:pic 的 cNvPr@descr；没有 descr 就不出噪音行 */
function pptxPictureAlt(picXml: string): string {
  const nv = /<p:nvPicPr(?:\s[^>]*)?>[\s\S]*?<\/p:nvPicPr>/.exec(picXml)?.[0] ?? picXml
  const descr = /\bdescr="([^"]*)"/.exec(nv)?.[1] ?? ''
  return decodeXmlEntities(descr).trim()
}

/** 图片显示尺寸：p:pic 里 a:ext 的 cx/cy（EMU→cm）+ 原生像素；读不到 → 空串（旧口径逐字不变） */
function pptxPictureSize(picXml: string, media?: Map<string, { w: number; h: number }>): string {
  const m = /<(?:[\w.-]+:)?ext\b[^>]*?\bcx="(\d+)"[^>]*?\bcy="(\d+)"/.exec(picXml)
  if (!m) return ''
  const rid = /<(?:[\w.-]+:)?blip\b[^>]*?\br:embed="([^"]*)"/.exec(picXml)?.[1] ?? ''
  const px = rid ? media?.get(rid) ?? null : null
  return imageSizeSuffix(Number(m[1]), Number(m[2]), px)
}

/** 幻灯片 rels → 图片关系 id → 原生像素尺寸 */
function pptxMediaPixels(
  relsXml: string,
  media: Record<string, Uint8Array>
): Map<string, { w: number; h: number }> {
  const map = new Map<string, { w: number; h: number }>()
  for (const e of parseRelEntries(relsXml)) {
    if (!e.type.endsWith('/image')) continue
    if (isExternalTarget(e.target)) continue
    const bytes = media[resolveRelTarget('ppt/slides', e.target)]
    if (!bytes) continue
    const px = imagePixelSize(bytes)
    if (px) map.set(e.id, px)
  }
  return map
}

/* ---------------------- PPTX 链接 / 批注 ---------------------- */

/** PPTX 一条批注 */
interface PptxComment {
  author: string
  text: string
  /** 归属形状 id（p:cm@idx）；没有就是空串 */
  shapeId: string
  /** 挂在这个批注下的回复（多级已摊平到根） */
  replies: PptxComment[]
}

/** 一页幻灯片的渲染上下文 */
interface PptxRenderCtx {
  /** rId → 外部链接 URL（内部跳转不进这里） */
  links: Map<string, string>
  /** 形状 id → 该形状上的批注 */
  comments: Map<string, PptxComment[]>
  /** 已经挂到形状上的形状 id（剩下的 = 找不到归属） */
  used: Set<string>
  /** 没有归属形状 id 的批注 → 该页末尾 */
  loose: PptxComment[]
  /** r:id → 图表 / SmartArt 标记行 */
  graphics: Map<string, string[]>
  /** r:id → 图片原生像素（读不到就没有这条） */
  media: Map<string, { w: number; h: number }>
  /** 主题字体名（major/minor latin）：run 显式字体与它相同就不报 */
  themeFonts: Set<string>
}

/** slide rels 里的外部超链接：rId → URL（内部跳转 / 内部部件不进） */
function pptxLinkTargets(relsXml: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const e of parseRelEntries(relsXml)) {
    if (!e.type.endsWith('/hyperlink')) continue
    if (!isExternalTarget(e.target)) continue
    map.set(e.id, e.target)
  }
  return map
}

/** xml 里的超链接标记（按出现顺序；r:id 查不到就跳过） */
function pptxLinkMarks(xml: string, links: Map<string, string>): string[] {
  const out: string[] = []
  for (const m of xml.matchAll(/<a:hlinkClick\b([^>]*?)\/?>/g)) {
    const rid = /\br:id="([^"]*)"/.exec(m[1] ?? '')?.[1]
    if (!rid) continue
    const url = links.get(rid)
    if (url) out.push(`[链接: ${url}]`)
  }
  return out
}

/** 形状自己的 id（p:cNvPr@id）：批注靠它找归属 */
function pptxShapeId(shapeXml: string): string {
  return /<p:cNvPr\b[^>]*?\bid="([^"]*)"/.exec(shapeXml)?.[1] ?? ''
}

/**
 * 形状级链接标记（p:cNvPr 里的 a:hlinkClick —— 整个形状可点）。
 * 靠「属性段是否以 / 结尾」区分自闭合标签（与 DOCX 修订同一套路）。
 */
function pptxShapeLinkMarks(shapeXml: string, links: Map<string, string>): string[] {
  const cnv = /<p:cNvPr\b([^>]*?)(\/>|>([\s\S]*?)<\/p:cNvPr>)/.exec(shapeXml)
  if (!cnv) return []
  return pptxLinkMarks(cnv[3] ?? '', links)
}

/** 批注正文：旧格式 p:text；新格式 p188:txBody 里的 a:t */
function pptxCommentText(body: string): string {
  const direct = /<(?:\w+:)?text\b[^>]*>([\s\S]*?)<\/(?:\w+:)?text>/.exec(body)
  if (direct) return decodeXmlEntities(direct[1]).trim()
  const parts: string[] = []
  for (const m of body.matchAll(/<(?:\w+:)?t\b[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g)) {
    parts.push(decodeXmlEntities(m[1]))
  }
  return parts.join('').trim()
}

/**
 * 批注部件 → 批注清单（旧的 p:cm / 新的 p188:cm 都认）。
 *
 * 回复两种写法都认：
 * - 注解版（2018/annotation）：回复是独立的 p188:cm，用 paraIdParent 指回父批注；
 * - 规范版（2018/8/main）：回复是 p188:replyLst 里的 p188:reply。
 * 多级回复摊平挂到根批注；父批注找不到就按独立批注输出（不猜）。
 */
function parsePptxComments(xml: string, authors: Map<string, string>): PptxComment[] {
  const out: PptxComment[] = []
  if (!xml) return out
  interface Node {
    comment: PptxComment
    paraId: string
    parentParaId: string
  }
  const nodes: Node[] = []
  const byParaId = new Map<string, Node>()
  for (const m of xml.matchAll(/<((?:\w+:)?)cm\b([^>]*?)(\/>|>([\s\S]*?)<\/\1cm>)/g)) {
    const attrs = m[2] ?? ''
    const body = m[4] ?? ''
    if (!body) continue
    const authorId = /\bauthorId="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const shapeId = /\bidx="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const paraId = /\bparaId="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const parentParaId = /\bparaIdParent="([^"]*)"/.exec(attrs)?.[1] ?? ''
    // 回复体（p188:replyLst 里的 p188:reply）单独摘出来，根批注正文不含它们
    const replies: PptxComment[] = []
    for (const rm of body.matchAll(/<((?:\w+:)?)reply\b([^>]*?)(\/>|>([\s\S]*?)<\/\1reply>)/g)) {
      const rBody = rm[4] ?? ''
      if (!rBody) continue
      const rAuthorId = /\bauthorId="([^"]*)"/.exec(rm[2] ?? '')?.[1] ?? ''
      const rText = pptxCommentText(rBody)
      if (!rText) continue
      replies.push({ author: authors.get(rAuthorId) ?? '', text: rText, shapeId: '', replies: [] })
    }
    const ownBody = body.replace(/<((?:\w+:)?)replyLst\b[^>]*>[\s\S]*?<\/\1replyLst>/g, '')
    const text = pptxCommentText(ownBody)
    if (!text && replies.length === 0) continue
    const comment: PptxComment = { author: authors.get(authorId) ?? '', text, shapeId, replies }
    const node: Node = { comment, paraId, parentParaId }
    nodes.push(node)
    if (paraId) byParaId.set(paraId, node)
  }
  // 沿 paraIdParent 上溯到根批注（多级摊平；成环时停在当前节点）
  const rootOf = (node: Node): Node => {
    let cur = node
    const seen = new Set<Node>([cur])
    while (cur.parentParaId && byParaId.has(cur.parentParaId)) {
      const parent = byParaId.get(cur.parentParaId) as Node
      if (seen.has(parent)) break
      seen.add(parent)
      cur = parent
    }
    return cur
  }
  for (const node of nodes) {
    if (!node.parentParaId || !byParaId.has(node.parentParaId)) continue
    const root = rootOf(node)
    if (root === node) continue
    root.comment.replies.push(node.comment)
  }
  return nodes
    .filter((n) => !n.parentParaId || !byParaId.has(n.parentParaId))
    .map((n) => n.comment)
}

/** 批注（含回复）→ 输出标记：根批注 `[批注(作者): …]`，回复 `[回复(作者): …]` */
function pptxCommentMarks(c: PptxComment): string[] {
  const out: string[] = []
  if (c.text) out.push(`[批注(${c.author}): ${c.text}]`)
  for (const r of c.replies) out.push(`[回复(${r.author}): ${r.text}]`)
  return out
}

/** 作者表：commentAuthors.xml / authors.xml → authorId → 姓名 */
function parsePptxAuthors(xml: string): Map<string, string> {
  const map = new Map<string, string>()
  if (!xml) return map
  for (const m of xml.matchAll(/<(?:\w+:)?(?:cm)?[Aa]uthor\b([^>]*?)\/?>/g)) {
    const id = /\bid="([^"]*)"/.exec(m[1] ?? '')?.[1]
    const name = /\bname="([^"]*)"/.exec(m[1] ?? '')?.[1]
    if (id && name) map.set(id, decodeXmlEntities(name))
  }
  return map
}

/** 表格单元格文本：多段用空格连接（沿用 DOCX 口径） */
function pptxCellText(cellXml: string): string {
  const parts: string[] = []
  for (const body of xmlChildElements(cellXml, PPTX_CONTAINER_TAGS, ['a:txBody'])) {
    for (const para of xmlChildElements(body.body, PPTX_CONTAINER_TAGS, ['a:p'])) {
      const text = pptxParagraphText(para.body).trim()
      if (text) parts.push(text)
    }
  }
  return parts.join(' ')
}

/** 单元格横向跨几列（DrawingML 的 gridSpan 是 a:tc 自己的属性） */
function pptxCellGridSpan(cell: XmlElement): number {
  const raw = Number(/\bgridSpan="(\d+)"/.exec(cell.open)?.[1] ?? 1)
  if (!Number.isFinite(raw) || raw < 1) return 1
  return Math.min(Math.floor(raw), MAX_GRID_SPAN)
}

/**
 * PPTX 表格 → Markdown 管道表（首行作表头，缺的列补空）
 *
 * 合并单元格口径与 DOCX 一致：
 * - 横向 `gridSpan="N"`：内容只放首格，其余 N-1 格补空，后续列位因此与其它行对齐；
 * - 纵向 `rowSpan` / `hMerge` / `vMerge`：内容留在起始格，续格本身没有内容 → 输出空格。
 */
/**
 * 表格的排版开关（`a:tblPr` 的 firstRow / bandRow 等）→ `[表格样式] 首行 · 带状行`
 *
 * 与 DOCX 的 `w:tblStyle` 不同，PPTX 的 a:tblPr 不带样式名（只有「首行/带状行」这类开关），
 * 但它说明作者**把哪一行当表头、要不要斑马纹** —— 我们渲染时一律拿首行当表头，
 * 这一行给出的是作者的原意。
 */
function pptxTableStyleLine(tblXml: string): string {
  const attrs = /<a:tblPr\b([^>]*?)\/?>/.exec(tblXml)?.[1] ?? ''
  if (!attrs) return ''
  const parts: string[] = []
  const on = (name: string): boolean => new RegExp(`\\b${name}="(?:1|true)"`).test(attrs)
  if (on('firstRow')) parts.push('首行')
  if (on('lastRow')) parts.push('末行')
  if (on('firstCol')) parts.push('首列')
  if (on('lastCol')) parts.push('末列')
  if (on('bandRow')) parts.push('带状行')
  if (on('bandCol')) parts.push('带状列')
  if (parts.length === 0) return ''
  return `[表格样式] ${parts.join(' · ')}`
}

function pptxTableMarkdown(frameXml: string): string {
  const tbl = xmlChildElements(frameXml, PPTX_CONTAINER_TAGS, ['a:tbl'])[0]
  if (!tbl) return ''
  const rows: string[][] = []
  for (const tr of xmlChildElements(tbl.body, PPTX_CONTAINER_TAGS, ['a:tr'])) {
    const cells: string[] = []
    for (const tc of xmlChildElements(tr.body, PPTX_CONTAINER_TAGS, ['a:tc'])) {
      const span = pptxCellGridSpan(tc)
      cells.push(markdownCell(pptxCellText(tc.body)))
      for (let i = 1; i < span; i++) cells.push('')
    }
    if (cells.length > 0) rows.push(cells)
  }
  if (rows.length === 0) return ''
  const cols = Math.max(...rows.map((r) => r.length))
  const line = (cells: string[]): string => {
    const padded = [...cells]
    while (padded.length < cols) padded.push('')
    return `| ${padded.join(' | ')} |`
  }
  const out = [line(rows[0]), `| ${Array(cols).fill('---').join(' | ')} |`]
  for (const row of rows.slice(1)) out.push(line(row))
  const styleLine = pptxTableStyleLine(tbl.body)
  if (styleLine) return styleLine + '\n' + out.join('\n')
  return out.join('\n')
}

/** 取 spTree 的内容（幻灯片 / 备注页 / 组合形状都有一层 spTree） */
function pptxSpTreeBody(xml: string): string {
  const cSld = xmlChildElements(xml, PPTX_CONTAINER_TAGS, ['p:cSld'])[0]
  const tree = cSld ? xmlChildElements(cSld.body, PPTX_CONTAINER_TAGS, ['p:spTree'])[0] : undefined
  return tree?.body ?? ''
}

/** 演讲者备注：优先 body 占位符；页码 / 日期 / 页眉页脚占位符跳过 */
function pptxNotesText(notesXml: string): string {
  if (!notesXml) return ''
  const bodyLines: string[] = []
  const otherLines: string[] = []
  for (const sp of xmlChildElements(pptxSpTreeBody(notesXml), PPTX_CONTAINER_TAGS, ['p:sp'])) {
    const type = pptxPlaceholderType(sp.body)
    if (PPTX_SKIP_PLACEHOLDERS.has(type)) continue
    const lines = pptxShapeLines(sp.body)
    if (lines.length === 0) continue
    if (type === 'body') bodyLines.push(...lines)
    else otherLines.push(...lines)
  }
  return (bodyLines.length > 0 ? bodyLines : otherLines).join(' ')
}

/**
 * 母版 / 版式里的文字：用户在模板里写的内容（页脚口号、公司名等）。
 * 只取形状正文；页码 / 日期 / 页眉页脚占位跳过，PowerPoint 的提示语也过滤掉。
 */
function pptxTemplateText(xml: string): string {
  const texts: string[] = []
  for (const sp of xmlChildElements(pptxSpTreeBody(xml), PPTX_CONTAINER_TAGS, ['p:sp'])) {
    if (PPTX_SKIP_PLACEHOLDERS.has(pptxPlaceholderType(sp.body))) continue
    for (const line of pptxShapeLines(sp.body)) {
      const t = line.trim()
      if (!t || pptxTemplateNoise(t)) continue
      if (!texts.includes(t)) texts.push(t)
    }
  }
  return texts.join(' · ')
}

/** 模板提示语 / 占位噪音：不是用户写的内容 */
function pptxTemplateNoise(text: string): boolean {
  if (/^click to edit master/i.test(text)) return true
  if (/^(second|third|fourth|fifth) level$/i.test(text)) return true
  if (/^[‹#›#]+$/.test(text)) return true
  if (/^\d{1,4}\/\d{1,2}\/\d{1,4}$/.test(text)) return true
  return false
}

/** 母版 / 版式文字 → 标记行（模板信息排在幻灯片之前） */
function pptxTemplateLines(parts: PptxParts): string[] {
  const out: string[] = []
  parts.masters.forEach((m, i) => {
    const text = pptxTemplateText(m.xml)
    if (text) out.push(`[母版${i > 0 ? ` ${i + 1}` : ''}] ${text}`)
  })
  parts.layouts.forEach((l) => {
    const text = pptxTemplateText(l.xml)
    if (text) out.push(`[版式: ${l.name || '未命名'}] ${text}`)
  })
  return out
}

/**
 * 一页 spTree 里的内容块：形状文字 / 表格 / 图片 alt，按形状在页面里的先后顺序。
 * 形状级链接与该形状的批注挂在它的首个块末尾（表格不挂，会破坏 Markdown 表）。
 */
function pptxTreeBlocks(treeXml: string, ctx: PptxRenderCtx): string[] {
  const blocks: string[] = []
  for (const child of xmlChildElements(treeXml, PPTX_CONTAINER_TAGS, [
    'p:sp',
    'p:pic',
    'p:graphicFrame',
    'p:grpSp'
  ])) {
    const start = blocks.length
    if (child.tag === 'p:sp') {
      if (PPTX_SKIP_PLACEHOLDERS.has(pptxPlaceholderType(child.body))) continue
      blocks.push(...pptxShapeLines(child.body, ctx, true))
    } else if (child.tag === 'p:grpSp') {
      const tree = xmlChildElements(child.body, PPTX_CONTAINER_TAGS, ['p:spTree'])[0]
      if (tree) blocks.push(...pptxTreeBlocks(tree.body, ctx))
    } else if (child.tag === 'p:graphicFrame') {
      const table = pptxTableMarkdown(child.body)
      if (table) blocks.push(table)
      blocks.push(...graphicRefMarks(child.body, ctx.graphics))
    } else {
      const alt = pptxPictureAlt(child.body)
      if (alt) blocks.push(`[图片: ${alt}${pptxPictureSize(child.body, ctx.media)}]`)
    }
    if (child.tag === 'p:graphicFrame') continue
    const marks = pptxShapeLinkMarks(child.body, ctx.links)
    if (child.tag === 'p:sp') {
      const geo = pptxShapeGeometry(child.body)
      if (geo) marks.unshift(geo)
      const ph = pptxPlaceholderLabel(child.body)
      if (ph) marks.unshift(`[占位符: ${ph}]`)
    }
    const id = pptxShapeId(child.body)
    if (id) {
      const cs = ctx.comments.get(id)
      if (cs) {
        ctx.used.add(id)
        for (const c of cs) marks.push(...pptxCommentMarks(c))
      }
    }
    if (marks.length > 0 && blocks.length > start) {
      blocks[start] = `${blocks[start]} ${marks.join(' ')}`
    }
  }
  return blocks
}

/** 一页（slideN.xml）里的内容块 */
function pptxSlideBlocks(slideXml: string, ctx: PptxRenderCtx): string[] {
  return pptxTreeBlocks(pptxSpTreeBody(slideXml), ctx)
}

/** rels 里按关系类型找目标路径（Type 以 typeSuffix 结尾） */
function relTargetByType(relsXml: string, typeSuffix: string, baseDir: string): string {
  for (const m of relsXml.matchAll(/<Relationship\s[^>]*\/>/g)) {
    const type = /\bType="([^"]*)"/.exec(m[0])?.[1] ?? ''
    if (!type.endsWith(typeSuffix)) continue
    const target = /\bTarget="([^"]*)"/.exec(m[0])?.[1]
    if (target) return resolveRelTarget(baseDir, target)
  }
  return ''
}

/** rels 里按关系类型找全部目标路径（Type 以 typeSuffix 结尾） */
function relTargetsByType(relsXml: string, typeSuffix: string, baseDir: string): string[] {
  const out: string[] = []
  for (const m of relsXml.matchAll(/<Relationship\s[^>]*\/>/g)) {
    const type = /\bType="([^"]*)"/.exec(m[0])?.[1] ?? ''
    if (!type.endsWith(typeSuffix)) continue
    const target = /\bTarget="([^"]*)"/.exec(m[0])?.[1]
    if (target) out.push(resolveRelTarget(baseDir, target))
  }
  return out
}

/** slideN.xml 的序号（用于兜底排序） */
function slideNo(name: string): number {
  return Number(/slide(\d+)\.xml$/.exec(name)?.[1] ?? 0)
}

/** 解出 PPTX 要用的部件（幻灯片 + 幻灯片 rels + 备注页） */
function readPptxParts(filePath: string): PptxParts {
  let mediaCount = 0
  const files = readZipEntries(
    filePath,
    (n) =>
      n === PPTX_PRESENTATION_ENTRY ||
      n === PPTX_PRESENTATION_RELS ||
      PPTX_SLIDE_RE.test(n) ||
      PPTX_SLIDE_RELS_RE.test(n) ||
      PPTX_NOTES_RE.test(n) ||
      PPTX_COMMENTS_RE.test(n) ||
      PPTX_AUTHORS_RE.test(n) ||
      PPTX_CHART_RE.test(n) ||
      PPTX_DIAGRAM_RE.test(n) ||
      PPTX_MASTER_RE.test(n) ||
      PPTX_LAYOUT_RE.test(n) ||
      PPTX_THEME_RE.test(n) ||
      (PPTX_MEDIA_RE.test(n) ? mediaCount++ < MAX_PPTX_MEDIA : false) ||
      n === DOC_CORE_PROPS_ENTRY || n === DOC_APP_PROPS_ENTRY || n === DOC_CUSTOM_PROPS_ENTRY
  )
  const dec = (u: Uint8Array | undefined): string =>
    u ? new TextDecoder('utf-8').decode(u) : ''
  const names = Object.keys(files)
  const slideNames = names.filter((n) => PPTX_SLIDE_RE.test(n))
  if (slideNames.length === 0) throw new Error('没有找到幻灯片（ppt/slides/*.xml）')
  const notes: Record<string, string> = {}
  for (const n of names.filter((n) => PPTX_NOTES_RE.test(n))) notes[n] = dec(files[n])
  const comments: Record<string, string> = {}
  for (const n of names.filter((n) => PPTX_COMMENTS_RE.test(n))) comments[n] = dec(files[n])
  const authors: Record<string, string> = {}
  for (const n of names.filter((n) => PPTX_AUTHORS_RE.test(n))) authors[n] = dec(files[n])
  const graphics: Record<string, string> = {}
  for (const n of names.filter((n) => PPTX_CHART_RE.test(n) || PPTX_DIAGRAM_RE.test(n))) {
    graphics[n] = dec(files[n])
  }
  // 内嵌图片：字节（只读文件头拿原生像素）
  const media: Record<string, Uint8Array> = {}
  for (const n of names.filter((n) => PPTX_MEDIA_RE.test(n))) media[n] = files[n]
  const slides = slideNames
    .sort((a, b) => slideNo(a) - slideNo(b))
    .map((name) => ({
      name,
      xml: dec(files[name]),
      rels: dec(files[`ppt/slides/_rels/${path.basename(name)}.rels`])
    }))
  // 母版 / 版式：名字取 p:cSld@name（版式名如「标题幻灯片」）
  const templateName = (xml: string): string =>
    decodeXmlEntities(/<p:cSld\b[^>]*\bname="([^"]*)"/.exec(xml)?.[1] ?? '').trim()
  const templateNo = (n: string): number => Number(/(\d+)\.xml$/.exec(n)?.[1] ?? 0)
  const masters = names
    .filter((n) => PPTX_MASTER_RE.test(n))
    .sort((a, b) => templateNo(a) - templateNo(b))
    .map((n) => ({ name: templateName(dec(files[n])), xml: dec(files[n]) }))
  const layouts = names
    .filter((n) => PPTX_LAYOUT_RE.test(n))
    .sort((a, b) => templateNo(a) - templateNo(b))
    .map((n) => ({ name: templateName(dec(files[n])), xml: dec(files[n]) }))
  return {
    presentation: dec(files[PPTX_PRESENTATION_ENTRY]),
    presentationRels: dec(files[PPTX_PRESENTATION_RELS]),
    slides,
    masters,
    layouts,
    notes,
    comments,
    authors,
    graphics,
    media,
    theme: dec(files[names.find((n) => PPTX_THEME_RE.test(n)) ?? '']),
    themeFonts: pptxThemeLatinFonts(
      names.filter((n) => PPTX_THEME_RE.test(n)).map((n) => dec(files[n]))
    ),
    coreProps: dec(files[DOC_CORE_PROPS_ENTRY]),
    appProps: dec(files[DOC_APP_PROPS_ENTRY]),
    customProps: dec(files[DOC_CUSTOM_PROPS_ENTRY])
  }
}

/**
 * 放映顺序：优先按 `ppt/presentation.xml` 的 sldIdLst（那是真实放映顺序），
 * 读不到再退回按 slideN.xml 的编号排。
 */
function pptxSlideOrder(parts: PptxParts): PptxParts['slides'] {
  const byName = new Map(parts.slides.map((s) => [s.name, s]))
  if (parts.presentation && parts.presentationRels) {
    const rels = parseRels(parts.presentationRels)
    const ids: string[] = []
    for (const m of parts.presentation.matchAll(/<p:sldId\s[^>]*\/>/g)) {
      const rid = /\br:id="([^"]*)"/.exec(m[0])?.[1]
      if (rid) ids.push(rid)
    }
    const targets = ids
      .map((id) => rels.get(id))
      .filter((t): t is string => !!t)
      .map((t) => resolveRelTarget('ppt', t))
    if (targets.length > 0 && targets.every((t) => byName.has(t))) {
      return targets.map((t) => byName.get(t) as PptxParts['slides'][number])
    }
  }
  return parts.slides
}

/** 一页幻灯片的渲染上下文：外部链接 + 批注（按形状 id 分组） */
function pptxRenderCtx(parts: PptxParts, slide: PptxParts['slides'][number]): PptxRenderCtx {
  const authors = new Map<string, string>()
  Object.keys(parts.authors).forEach((p) => {
    parsePptxAuthors(parts.authors[p]).forEach((name, id) => authors.set(id, name))
  })
  const comments = new Map<string, PptxComment[]>()
  const loose: PptxComment[] = []
  relTargetsByType(slide.rels, '/comments', 'ppt/slides').forEach((p) => {
    parsePptxComments(parts.comments[p] ?? '', authors).forEach((c) => {
      if (!c.shapeId) {
        loose.push(c)
        return
      }
      const arr = comments.get(c.shapeId) ?? []
      arr.push(c)
      comments.set(c.shapeId, arr)
    })
  })
  return {
    links: pptxLinkTargets(slide.rels),
    comments,
    used: new Set<string>(),
    loose,
    graphics: pptxGraphicMarkMap(slide.rels, parts.graphics),
    media: pptxMediaPixels(slide.rels, parts.media),
    themeFonts: parts.themeFonts
  }
}

/** 幻灯片 rels → 关系 id → 图表 / SmartArt 标记 */
function pptxGraphicMarkMap(relsXml: string, graphics: Record<string, string>): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const e of parseRelEntries(relsXml)) {
    if (isExternalTarget(e.target)) continue
    const xml = graphics[resolveRelTarget('ppt/slides', e.target)]
    if (!xml) continue
    if (e.type.endsWith('/chart')) {
      const marks = chartMarkerLines(xml)
      if (marks.length > 0) map.set(e.id, marks)
    } else if (e.type.endsWith('/diagramData')) {
      const mark = smartArtMarker(xml)
      if (mark) map.set(e.id, [mark])
    }
  }
  return map
}

/** 主题配色项（a:clrScheme 的子元素） */
const PPTX_THEME_COLORS: Array<[string, string]> = [
  ['dk1', '深1'],
  ['lt1', '浅1'],
  ['dk2', '深2'],
  ['lt2', '浅2'],
  ['accent1', '强调1'],
  ['accent2', '强调2'],
  ['accent3', '强调3'],
  ['accent4', '强调4'],
  ['accent5', '强调5'],
  ['accent6', '强调6'],
  ['hlink', '超链接'],
  ['folHlink', '已访问']
]

/** 幻灯片切换类型 → 中文名（p: 与 p14: 两代都收） */
const PPTX_TRANSITION_NAMES: Record<string, string> = {
  blinds: '百叶窗',
  checker: '棋盘格',
  circle: '圆形',
  comb: '梳齿',
  cover: '覆盖',
  cut: '切入',
  diamond: '菱形',
  dissolve: '溶解',
  fade: '淡入淡出',
  newsflash: '快速闪烁',
  plus: '十字',
  pull: '拉动',
  push: '推进',
  random: '随机',
  randomBar: '随机条',
  split: '分割',
  strips: '条形',
  wedge: '楔形',
  wheel: '轮形',
  wipe: '擦除',
  zoom: '缩放',
  ripple: '波纹',
  glitter: '闪烁',
  honeycomb: '蜂窝',
  vortex: '旋涡',
  pan: '平移',
  ferris: '飞轮',
  reveal: '显露',
  conveyor: '传送带',
  rotate: '旋转',
  window: '窗口',
  doors: '门',
  box: '方块',
  shutter: '卷帘',
  flip: '翻转',
  gallery: '画廊'
}

/**
 * 主题（ppt/theme/themeN.xml）→ `[主题] 配色 强调1 4472C4 · … · 字体 标题 Calibri Light / 正文 Calibri]`
 *
 * - 颜色两种写法：`<a:srgbClr val>` 直接取，`<a:sysClr>` 取 lastClr（系统色的实际值）；
 * - 字体取 majorFont（标题）/ minorFont（正文）的 latin typeface（空的不出）。
 */
function pptxThemeLine(themeXml: string): string {
  if (!themeXml) return ''
  const parts: string[] = []
  const scheme = /<a:clrScheme\b[^>]*>([\s\S]*?)<\/a:clrScheme>/.exec(themeXml)?.[1] ?? ''
  const colors: string[] = []
  for (const [tag, label] of PPTX_THEME_COLORS) {
    const body = new RegExp(`<a:${tag}\\b[^>]*>([\\s\\S]*?)</a:${tag}>`).exec(scheme)?.[1] ?? ''
    if (!body) continue
    const srgb = /<a:srgbClr\b[^>]*\bval="([0-9A-Fa-f]{6})"/.exec(body)?.[1]
    const sys = /<a:sysClr\b[^>]*\blastClr="([0-9A-Fa-f]{6})"/.exec(body)?.[1]
    const hex = (srgb ?? sys ?? '').toUpperCase()
    if (!hex) continue
    colors.push(`${label} ${hex}`)
  }
  if (colors.length > 0) parts.push(`配色 ${colors.join(' · ')}`)
  const fontScheme = /<a:fontScheme\b[^>]*>([\s\S]*?)<\/a:fontScheme>/.exec(themeXml)?.[1] ?? ''
  const latinFont = (which: string): string => {
    const body = new RegExp(`<a:${which}\\b[^>]*>([\\s\\S]*?)</a:${which}>`).exec(fontScheme)?.[1] ?? ''
    return decodeXmlEntities(/<a:latin\b[^>]*\btypeface="([^"]*)"/.exec(body)?.[1] ?? '').trim()
  }
  const fonts: string[] = []
  const major = latinFont('majorFont')
  const minor = latinFont('minorFont')
  if (major) fonts.push(`标题 ${major}`)
  if (minor) fonts.push(`正文 ${minor}`)
  if (fonts.length > 0) parts.push(`字体 ${fonts.join(' / ')}`)
  if (parts.length === 0) return ''
  return `[主题] ${parts.join(' · ')}`
}

/**
 * 幻灯片切换（p:transition）→ `[切换] 淡入淡出(fade) · 慢速]`
 *
 * p14 的新切换（波纹 / 蜂窝…）包在 mc:AlternateContent 里，一并认；
 * advTm 有值 = 定时自动切换，advClick=0 = 不随单击切换。
 */
function pptxTransitionMark(slideXml: string): string {
  const m = /<p:transition\b([^>]*?)(?:\/>|>([\s\S]*?)<\/p:transition>)/.exec(slideXml)
  if (!m) return ''
  const attrs = m[1] ?? ''
  const body = m[2] ?? ''
  const parts: string[] = []
  for (const [name, label] of Object.entries(PPTX_TRANSITION_NAMES)) {
    if (new RegExp(`<(?:\\w+:)?${name}\\b`).test(body)) {
      parts.push(`${label}(${name})`)
      break
    }
  }
  const spd = /\bspd="([^"]*)"/.exec(attrs)?.[1] ?? ''
  if (spd === 'slow') parts.push('慢速')
  else if (spd === 'med') parts.push('中速')
  else if (spd === 'fast') parts.push('快速')
  const advTm = /\badvTm="([^"]*)"/.exec(attrs)?.[1] ?? ''
  if (advTm) parts.push(`定时切换(${advTm}ms)`)
  else if (/\badvClick="(?:0|false)"/i.test(attrs)) parts.push('不随单击切换')
  if (parts.length === 0) parts.push('有切换效果')
  return `[切换] ${parts.join(' · ')}`
}

/** 幻灯片动画（p:timing 里的 animEffect）→ `[动画] fade×2 · wipe(left)]` */
function pptxAnimationMark(slideXml: string): string {
  const timing = /<p:timing\b[^>]*>([\s\S]*?)<\/p:timing>/.exec(slideXml)?.[1] ?? ''
  if (!timing) return ''
  const counts = new Map<string, number>()
  for (const m of timing.matchAll(/<p:animEffect\b([^>]*?)\/?>/g)) {
    const filter = /\bfilter="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? ''
    const label = filter || '动画'
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  if (counts.size === 0) return ''
  const shown = [...counts.entries()].map(([k, v]) => (v > 1 ? `${k}×${v}` : k)).join(' · ')
  return `[动画] ${shown}`
}

/**
 * PPTX → 文本。
 * 一页一个块：`[幻灯片 N]` + 形状文字 + 表格（Markdown 管道表）+ 图片 alt，
 * 行尾带超链接 `[链接: …]` 与批注 `[批注(作者): …]`，
 * 末尾挂这一页的演讲者备注 `[备注] …`。
 */
/**
 * 幻灯片尺寸（presentation.xml 的 p:sldSz，EMU）。
 * 输出 `[幻灯片尺寸] 25.4×19.05cm(4:3)`；认不出常见比例就只给尺寸。
 */
function pptxSlideSizeLine(presentationXml: string): string {
  const tag = /<p:sldSz\b([^>]*?)\/?>/.exec(presentationXml)?.[1] ?? ''
  const cx = Number(/\bcx="(\d+)"/.exec(tag)?.[1] ?? '')
  const cy = Number(/\bcy="(\d+)"/.exec(tag)?.[1] ?? '')
  if (!Number.isFinite(cx) || !Number.isFinite(cy) || cx <= 0 || cy <= 0) return ''
  const w = Number((cx / 360000).toFixed(2))
  const h = Number((cy / 360000).toFixed(2))
  const ratio = cx / cy
  const common: Array<[string, number]> = [
    ['4:3', 4 / 3],
    ['16:9', 16 / 9],
    ['16:10', 16 / 10],
    ['1:1', 1]
  ]
  const hit = common.find(([, r]) => Math.abs(ratio - r) < 0.02)
  return `[幻灯片尺寸] ${w}×${h}cm${hit ? `(${hit[0]})` : ''}`
}

/** 隐藏幻灯片：幻灯片根元素 `show="0"`（放映时跳过这一页） */
function pptxSlideHiddenMark(slideXml: string): string {
  const root = /<p:sld\b[^>]*>/.exec(slideXml)?.[0] ?? ''
  return /\bshow="0"/.test(root) ? '(隐藏)' : ''
}

export function extractPptxText(filePath: string): string {
  const parts = readPptxParts(filePath)
  const meta = docPropsLines(parts.coreProps, parts.appProps, parts.customProps).join('\n')
  const blocks: string[] = []
  // 母版 / 版式里的文字（模板信息排前面）
  blocks.push(...pptxTemplateLines(parts))
  pptxSlideOrder(parts).forEach((slide, i) => {
    const ctx = pptxRenderCtx(parts, slide)
    const lines = [`[幻灯片 ${i + 1}${pptxSlideHiddenMark(slide.xml)}]`, ...pptxSlideBlocks(slide.xml, ctx)]
    // 切换 / 动画：这一页放映时怎么出来的（不可再生信息）
    const transition = pptxTransitionMark(slide.xml)
    if (transition) lines.push(transition)
    const animation = pptxAnimationMark(slide.xml)
    if (animation) lines.push(animation)
    // 挂不到形状上的批注 → 该页末尾（备注仍在最后）
    const orphans: PptxComment[] = ctx.loose.slice()
    ctx.comments.forEach((cs, id) => {
      if (!ctx.used.has(id)) orphans.push(...cs)
    })
    for (const c of orphans) lines.push(...pptxCommentMarks(c))
    const notesPath = relTargetByType(slide.rels, '/notesSlide', 'ppt/slides')
    const notes = pptxNotesText(notesPath ? (parts.notes[notesPath] ?? '') : '')
    if (notes) lines.push(`[备注] ${notes}`)
    blocks.push(lines.join('\n'))
  })
  const body = normalizeText(blocks.join('\n\n'))
  const themeLine = pptxThemeLine(parts.theme)
  const sizeLine = pptxSlideSizeLine(parts.presentation)
  const top = [meta, themeLine, sizeLine].filter((s) => s !== '').join('\n')
  return top ? `${top}\n${body}` : body
}

/** 富文本里每段文字最多显示多少字（超长截断，避免把整段正文搬两遍） */
const MAX_RICH_SEG_TEXT = 12

/**
 * 一个 `<si>` 的富文本分段描述 → `加粗加粗部分/普通部分`（不足两段不算富文本，返 ''）
 *
 * 段内样式只取能落在文字上的：粗 / 斜 / 下划线 / 删除线 / 字号 / 颜色 / 上下标。
 * 一段文字都没样式的标「普通」——否则读者看不出分段的意义。
 */
function richRunsDescriptor(siBody: string): string {
  const runs: string[] = []
  for (const m of siBody.matchAll(/<r(?:\s[^>]*)?>([\s\S]*?)<\/r>/g)) {
    const inner = m[1] ?? ''
    let text = ''
    for (const t of inner.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) text += decodeXmlEntities(t[1])
    if (text === '') continue
    const rPr = /<rPr(?:\s[^>]*)?>([\s\S]*?)<\/rPr>/.exec(inner)?.[1] ?? ''
    const style: string[] = []
    if (/<b\b(?![^>]*\bval="(?:0|false)")/.test(rPr)) style.push('加粗')
    if (/<i\b(?![^>]*\bval="(?:0|false)")/.test(rPr)) style.push('斜体')
    if (/<u\b(?![^>]*\bval="none")/.test(rPr)) style.push('下划线')
    if (/<strike\b(?![^>]*\bval="(?:0|false)")/.test(rPr)) style.push('删除线')
    const sz = /\bsz="([\d.]+)"/.exec(rPr)?.[1] ?? ''
    if (sz) style.push(`${Number(sz) / 2}pt`)
    const color = /\bcolor="([^"]*)"/.exec(rPr)?.[1] ?? ''
    if (/^[0-9A-Fa-f]{6,8}$/.test(color)) style.push(`#${color.slice(-6)}`)
    const va = /\bvertAlign="([^"]*)"/.exec(rPr)?.[1] ?? ''
    if (va === 'superscript') style.push('上标')
    else if (va === 'subscript') style.push('下标')
    const shown = text.length > MAX_RICH_SEG_TEXT ? `${text.slice(0, MAX_RICH_SEG_TEXT)}…` : text
    runs.push(`${style.join('')}${shown}`)
  }
  return runs.length >= 2 ? runs.join('/') : ''
}

/**
 * XLSX 的 sharedStrings：`<si>` 一条，`<t>` 多段要拼起来。
 * richOut 给定时同时回填「字符串下标 → 富文本分段描述」（单元格输出时追加标记用）。
 */
function parseSharedStrings(xml: string, richOut?: Map<number, string>): string[] {
  const out: string[] = []
  const re = /<si(?:\s[^>]*)?\/>|<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g
  for (const m of xml.matchAll(re)) {
    const idx = out.length
    if (m[1] === undefined) {
      out.push('')
      continue
    }
    let text = ''
    for (const t of m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) text += decodeXmlEntities(t[1])
    out.push(text)
    if (richOut) {
      const desc = richRunsDescriptor(m[1])
      if (desc) richOut.set(idx, desc)
    }
  }
  return out
}

/** 单元格引用 `B7` → 列号 1（0 起） */
function colFromRef(ref: string): number {
  const letters = /^([A-Z]+)/.exec(ref)?.[1] ?? ''
  let n = 0
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64)
  return n - 1
}

/** 列号（0 起）→ 字母（0 → A，26 → AA） */
function colLetters(col: number): string {
  let n = col + 1
  let s = ''
  while (n > 0) {
    const r = (n - 1) % 26
    s = String.fromCharCode(65 + r) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

/** 取 `<v>` 里的原始值 */
function cellRawValue(inner: string): string {
  const v = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(inner)?.[1]
  return v === undefined ? '' : decodeXmlEntities(v)
}

/* ------------------------------ XLSX 数字格式渲染 ------------------------------ */

/**
 * 内置 numFmtId → 格式码。
 * 日期/时间与普通数字都在这里，统一交给同一套「格式码 → 显示文本」渲染器；
 * 没列的（0=General）保持单元格原值。
 */
const BUILTIN_NUM_FMT_CODES: Record<number, string> = {
  1: '0',
  2: '0.00',
  3: '#,##0',
  4: '#,##0.00',
  9: '0%',
  10: '0.00%',
  11: '0.00E+00',
  37: '#,##0;(#,##0)',
  38: '#,##0;[Red](#,##0)',
  39: '#,##0.00;(#,##0.00)',
  40: '#,##0.00;[Red](#,##0.00)',
  48: '##0.0E+0',
  49: '@',
  14: 'm/d/yy',
  15: 'd-mmm-yy',
  16: 'd-mmm',
  17: 'mmm-yy',
  18: 'h:mm AM/PM',
  19: 'h:mm:ss AM/PM',
  20: 'h:mm',
  21: 'h:mm:ss',
  22: 'm/d/yy h:mm',
  27: 'yyyy"年"m"月"',
  28: 'm"月"d"日"',
  29: 'm"月"d"日"',
  30: 'm-d-yy',
  31: 'yyyy"年"m"月"d"日"',
  32: 'h"时"mm"分"',
  33: 'h"时"mm"分"ss"秒"',
  45: 'mm:ss',
  46: '[h]:mm:ss',
  47: 'mm:ss.0',
  50: 'yyyy"年"m"月"',
  51: 'm"月"d"日"',
  52: 'm"月"d"日"',
  53: 'm-d-yy',
  54: 'yyyy"年"m"月"d"日"',
  55: 'h"时"mm"分"',
  56: 'h"时"mm"分"ss"秒"'
}

/* ------------------------------ XLSX 颜色 ------------------------------ */

/** rgb 的 RRGGBB → 常见中文色名；其它颜色输出 `#RRGGBB`（不猜近似色） */
const BASE_COLOR_NAMES: Record<string, string> = {
  'FF0000': '红',
  '00FF00': '绿',
  '0000FF': '蓝',
  'FFFF00': '黄',
  'FF00FF': '品红',
  '00FFFF': '青',
  '000000': '黑',
  'FFFFFF': '白'
}

/** 格式码里的具名颜色（`[Red]` 等） */
const NAMED_FORMAT_COLORS: Record<string, string> = {
  black: '黑',
  blue: '蓝',
  cyan: '青',
  green: '绿',
  magenta: '品红',
  red: '红',
  white: '白',
  yellow: '黄'
}

/** OOXML 颜色值（AARRGGBB / RRGGBB）→ RRGGBB；认不出返回 null */
function normalizeRgb(value: string | undefined): string | null {
  if (!value) return null
  const hex = value.trim().replace(/^#/, '').toUpperCase()
  if (!/^(?:[0-9A-F]{6}|[0-9A-F]{8})$/.test(hex)) return null
  return hex.length === 8 ? hex.slice(2) : hex
}

function colorLabel(rgb: string): string {
  return BASE_COLOR_NAMES[rgb] ?? `#${rgb}`
}

/** 一段 XML 里第一个带 rgb 的 `<color>`（字体色 / dxf 字体色） */
function firstRgbColor(xml: string): string | null {
  return normalizeRgb(/<color\b[^>]*\brgb="([^"]+)"/.exec(xml)?.[1])
}

/** dxf 填充色：`fgColor` 优先，退回 `bgColor`（两者都不是 `<color>` 标签） */
function firstFillRgb(xml: string): string | null {
  const fg = /<fgColor\b[^>]*\brgb="([^"]+)"/.exec(xml)?.[1]
  const bg = /<bgColor\b[^>]*\brgb="([^"]+)"/.exec(xml)?.[1]
  return normalizeRgb(fg) ?? normalizeRgb(bg)
}

/** `<fonts>` → 每个 font 的显式字体色；黑色（默认前景色）与 theme/indexed 色一律不报 */
function parseFontColors(xml: string): Array<string | null> {
  const block = /<fonts(?:\s[^>]*)?>([\s\S]*?)<\/fonts>/.exec(xml)?.[1] ?? ''
  const out: Array<string | null> = []
  for (const m of block.matchAll(/<font(?:\s[^>]*)?\/>|<font(?:\s[^>]*)?>([\s\S]*?)<\/font>/g)) {
    const rgb = firstRgbColor(m[1] ?? '')
    out.push(rgb === null || rgb === '000000' ? null : colorLabel(rgb))
  }
  return out
}

/** `<fills>` → 每个 fill 的可见底色（只认显式 rgb；none / 白色 / theme 不报） */
function parseFillColors(xml: string): Array<string | null> {
  const block = /<fills(?:\s[^>]*)?>([\s\S]*?)<\/fills>/.exec(xml)?.[1] ?? ''
  const out: Array<string | null> = []
  for (const m of block.matchAll(/<fill(?:\s[^>]*)?\/>|<fill(?:\s[^>]*)?>([\s\S]*?)<\/fill>/g)) {
    const inner = m[1] ?? ''
    const patternTag = /<patternFill\b[^>]*>/.exec(inner)?.[0] ?? ''
    const patternType = /\bpatternType="([^"]+)"/.exec(patternTag)?.[1] ?? 'none'
    if (patternType === 'none') {
      out.push(null)
      continue
    }
    const patternInner = /<patternFill\b[^>]*>([\s\S]*?)<\/patternFill>/.exec(inner)?.[1] ?? ''
    const fg = /<fgColor\b[^>]*\brgb="([^"]+)"/.exec(patternInner)?.[1]
    const bg = /<bgColor\b[^>]*\brgb="([^"]+)"/.exec(patternInner)?.[1]
    // solid 的可见色在 fgColor（bgColor 常是 indexed=64 自动色）；其它图案退到 bgColor
    const rgb = normalizeRgb(patternType === 'solid' ? fg : (bg ?? fg))
    out.push(rgb === null || rgb === 'FFFFFF' ? null : colorLabel(rgb))
  }
  return out
}

/** 条件格式的 dxf（差异格式）：字体色 / 底色 */
interface XlsxDxfColors {
  font: string | null
  fill: string | null
}

function parseDxfs(xml: string): XlsxDxfColors[] {
  const block = /<dxfs(?:\s[^>]*)?>([\s\S]*?)<\/dxfs>/.exec(xml)?.[1] ?? ''
  const out: XlsxDxfColors[] = []
  for (const m of block.matchAll(/<dxf(?:\s[^>]*)?\/>|<dxf(?:\s[^>]*)?>([\s\S]*?)<\/dxf>/g)) {
    const inner = m[1] ?? ''
    const fontBlock = /<font(?:\s[^>]*)?>([\s\S]*?)<\/font>/.exec(inner)?.[1] ?? ''
    const fillBlock = /<fill(?:\s[^>]*)?>([\s\S]*?)<\/fill>/.exec(inner)?.[1] ?? ''
    const fontRgb = firstRgbColor(fontBlock)
    const fillRgb = firstFillRgb(fillBlock)
    out.push({
      font: fontRgb === null ? null : colorLabel(fontRgb),
      fill: fillRgb === null || fillRgb === 'FFFFFF' ? null : colorLabel(fillRgb)
    })
  }
  return out
}

/**
 * 解析 xl/styles.xml：
 *   - numFmts：自定义格式码（id ≥ 164）；
 *   - cellXfs：第 i 个 `<xf>` 的 numFmtId / fontId / fillId（单元格 `s="i"` 就指向第 i 个 xf）；
 *   - fonts / fills：静态字体色与底色；
 *   - dxfs：条件格式的差异格式（字体色 / 底色）。
 */
interface XlsxStyles {
  numFmtCodes: Map<number, string>
  cellXfFmtIds: number[]
  cellXfFontIds: number[]
  cellXfFillIds: number[]
  /** 第 i 个 xf 的边框索引（`<border>` 在 `<borders>` 里的序号） */
  cellXfBorderIds: number[]
  /** 第 i 个 xf 的非默认对齐项（如 `['水平居中','垂直居中','自动换行']`；空数组 = 全默认） */
  cellXfAligns: string[][]
  /** `<borders>` 第 i 个 border 的归一化 key（如 `四周细线`；空串 = 无边框） */
  borders: string[]
  fontColors: Array<string | null>
  fillColors: Array<string | null>
  dxfs: XlsxDxfColors[]
}

function parseXlsxStyles(xml: string): XlsxStyles {
  const numFmtCodes = new Map<number, string>()
  for (const m of xml.matchAll(/<numFmt\s[^>]*\/>/g)) {
    const id = Number(/\bnumFmtId="(\d+)"/.exec(m[0])?.[1])
    const code = /\bformatCode="([^"]*)"/.exec(m[0])?.[1]
    if (Number.isFinite(id) && code !== undefined) numFmtCodes.set(id, decodeXmlEntities(code))
  }
  const cellXfFmtIds: number[] = []
  const cellXfFontIds: number[] = []
  const cellXfFillIds: number[] = []
  const cellXfBorderIds: number[] = []
  const cellXfAligns: string[][] = []
  const cellXfs = /<cellXfs(?:\s[^>]*)?>([\s\S]*?)<\/cellXfs>/.exec(xml)?.[1] ?? ''
  for (const m of cellXfs.matchAll(/<xf(?:\s[^>]*)?\/>|<xf(?:\s[^>]*)?>([\s\S]*?)<\/xf>/g)) {
    const id = Number(/\bnumFmtId="(\d+)"/.exec(m[0])?.[1] ?? '0')
    cellXfFmtIds.push(Number.isFinite(id) ? id : 0)
    const fontId = Number(/\bfontId="(\d+)"/.exec(m[0])?.[1] ?? '0')
    cellXfFontIds.push(Number.isFinite(fontId) ? fontId : 0)
    const fillId = Number(/\bfillId="(\d+)"/.exec(m[0])?.[1] ?? '0')
    cellXfFillIds.push(Number.isFinite(fillId) ? fillId : 0)
    const borderId = Number(/\bborderId="(\d+)"/.exec(m[0])?.[1] ?? '0')
    cellXfBorderIds.push(Number.isFinite(borderId) ? borderId : 0)
    // 成对的 xf 才能带 <alignment>；自闭合 xf 一定没有
    cellXfAligns.push(m[1] ? parseXlsxAlignment(m[1]) : [])
  }
  return {
    numFmtCodes,
    cellXfFmtIds,
    cellXfFontIds,
    cellXfFillIds,
    cellXfBorderIds,
    cellXfAligns,
    borders: parseXlsxBorders(xml),
    fontColors: parseFontColors(xml),
    fillColors: parseFillColors(xml),
    dxfs: parseDxfs(xml)
  }
}

/**
 * xf 内 `<alignment>` → 非默认对齐项的标签清单。
 * 默认值一律不出：horizontal 缺省/general、vertical 缺省/bottom、wrapText=0、indent=0、textRotation=0。
 */
function parseXlsxAlignment(xfInner: string): string[] {
  const tag = /<alignment\b([^>]*?)\/?>/.exec(xfInner)?.[1] ?? ''
  if (!tag) return []
  const out: string[] = []
  const hNames: Record<string, string> = {
    left: '水平左',
    center: '水平居中',
    right: '水平右',
    fill: '水平填充',
    justify: '水平两端',
    centerContinuous: '水平跨列居中',
    distributed: '水平分散'
  }
  const h = /\bhorizontal="([^"]*)"/.exec(tag)?.[1] ?? ''
  if (hNames[h]) out.push(hNames[h])
  const vNames: Record<string, string> = {
    top: '垂直顶',
    center: '垂直居中',
    justify: '垂直两端',
    distributed: '垂直分散'
  }
  const v = /\bvertical="([^"]*)"/.exec(tag)?.[1] ?? ''
  if (vNames[v]) out.push(vNames[v])
  const wrap = /\bwrapText="([^"]*)"/.exec(tag)?.[1] ?? ''
  if (wrap === '1' || wrap.toLowerCase() === 'true') out.push('自动换行')
  const indent = Number(/\bindent="(\d+)"/.exec(tag)?.[1] ?? '0')
  if (Number.isFinite(indent) && indent > 0) out.push(`缩进${indent}`)
  const rot = Number(/\btextRotation="(\d+)"/.exec(tag)?.[1] ?? '0')
  if (Number.isFinite(rot) && rot !== 0) out.push(rot === 255 ? '竖排文字' : `旋转${rot}°`)
  return out
}

/** 边框线型 → 中文 */
const XLSX_BORDER_STYLE_NAMES: Record<string, string> = {
  thin: '细线',
  medium: '中粗线',
  thick: '粗线',
  double: '双线',
  dotted: '点线',
  dashed: '虚线',
  hair: '极细线',
  mediumDashed: '中粗虚线',
  dashDot: '点划线',
  mediumDashDot: '中粗点划线',
  dashDotDot: '双点划线',
  mediumDashDotDot: '中粗双点划线',
  slantDashDot: '斜点划线'
}

/**
 * `<borders>` → 每条边框的归一化 key（按 `<border>` 出现顺序，与 xf@borderId 对应）。
 *
 * 边元素有自闭合 `<left/>` 与成对 `<left>…</left>` 两种写法（Mac Excel 写后者），
 * 颜色在子元素里（`<left style="thin"><color rgb="FFFF0000"/></left>`）。
 * 没有 style 的边不算；四边同款压成 `四周细线`，仅左右同款压成 `竖线细线`。
 */
function parseXlsxBorders(xml: string): string[] {
  const block = /<borders(?:\s[^>]*)?>([\s\S]*?)<\/borders>/.exec(xml)?.[1] ?? ''
  const out: string[] = []
  for (const m of block.matchAll(/<border(?:\s[^>]*)?\/>|<border(?:\s[^>]*)?>([\s\S]*?)<\/border>/g)) {
    const open = m[0]
    const inner = m[1] ?? ''
    const diagUp = /\bdiagonalUp="(?:1|true)"/i.test(open)
    const diagDown = /\bdiagonalDown="(?:1|true)"/i.test(open)
    const sides: Array<{ label: string; style: string; color: string }> = []
    for (const [side, label] of [
      ['left', '左'],
      ['right', '右'],
      ['top', '上'],
      ['bottom', '下'],
      ['diagonal', '斜']
    ] as Array<[string, string]>) {
      const em = new RegExp(
        `<(?:[\\w.-]+:)?${side}\\b([^>]*?)(?:\\/>|>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${side}>)`
      ).exec(inner)
      if (!em) continue
      const attrs = em[1] ?? ''
      const body = em[2] ?? ''
      const style = /\bstyle="([^"]*)"/.exec(attrs)?.[1] ?? ''
      if (!style || style === 'none') continue
      const rgb = /\brgb="([0-9A-Fa-f]{6,8})"/.exec(attrs)?.[1] ?? /\brgb="([0-9A-Fa-f]{6,8})"/.exec(body)?.[1] ?? ''
      const hex = rgb ? (rgb.length === 8 ? rgb.slice(2) : rgb).toUpperCase() : ''
      sides.push({ label, style, color: hex })
    }
    out.push(xlsxBorderKey(sides, diagUp, diagDown))
  }
  return out
}

/** 一条边框的四边+斜线 → 归一化 key（`四周细线` / `竖线细线` / `上细线+下粗线` / `斜线(左上→右下)`） */
function xlsxBorderKey(
  sides: Array<{ label: string; style: string; color: string }>,
  diagUp: boolean,
  diagDown: boolean
): string {
  const named = (style: string): string => XLSX_BORDER_STYLE_NAMES[style] ?? style
  const line = sides.filter((s) => s.label !== '斜')
  const diag = sides.find((s) => s.label === '斜')
  const pieces: string[] = []
  // 颜色只在四边同色、且不是黑/白时标记（黑白是默认配色，不报）
  const colors = new Set(line.map((s) => s.color).filter(Boolean))
  const sameColor = colors.size === 1 ? [...colors][0] : ''
  const colorSuffix =
    sameColor && !['000000', 'FFFFFF'].includes(sameColor)
      ? `(${hexColorName(sameColor) || sameColor})`
      : ''
  if (line.length === 4 && new Set(line.map((s) => `${s.style}|${s.color}`)).size === 1) {
    pieces.push(`四周${named(line[0].style)}`)
  } else if (
    line.length === 2 &&
    line.every((s) => s.label === '左' || s.label === '右') &&
    line[0].style === line[1].style
  ) {
    pieces.push(`竖线${named(line[0].style)}`)
  } else {
    for (const label of ['上', '下', '左', '右']) {
      const hit = line.find((s) => s.label === label)
      if (hit) pieces.push(`${label}${named(hit.style)}`)
    }
  }
  if (diag) {
    const dir = diagUp && diagDown ? '交叉' : diagDown ? '左上→右下' : diagUp ? '左下→右上' : ''
    pieces.push(`斜线${dir ? `(${dir})` : ''}`)
  }
  return pieces.length > 0 ? `${pieces.join('+')}${colorSuffix}` : ''
}

/** 单元格样式索引 → 静态字体色 / 底色（null = 默认，不输出） */
function staticCellColors(styles: XlsxStyles, styleIdx: number): { font: string | null; fill: string | null } {
  const fontId = styles.cellXfFontIds[styleIdx] ?? 0
  const fillId = styles.cellXfFillIds[styleIdx] ?? 0
  return {
    font: styles.fontColors[fontId] ?? null,
    fill: styles.fillColors[fillId] ?? null
  }
}

/** 格式段里的颜色标记（`[Red]` / `[Color10]`）→ 色名；没有返回 null */
function sectionColorName(section: string): string | null {
  for (const m of section.matchAll(/\[([^\]]*)\]/g)) {
    const inner = (m[1] ?? '').trim()
    const named = NAMED_FORMAT_COLORS[inner.toLowerCase()]
    if (named) return named
    const indexed = /^color\s*(\d+)$/i.exec(inner)
    if (indexed) return `Color${Number(indexed[1])}`
  }
  return null
}

/** 颜色信息附在单元格文本后（只在有颜色时出现，不改变无颜色单元格的既有输出） */
function colorMarker(font: string | null, fill: string | null): string {
  const parts: string[] = []
  if (font) parts.push(`颜色:${font}`)
  if (fill) parts.push(`底色:${fill}`)
  return parts.length > 0 ? ` [${parts.join(';')}]` : ''
}

/* ------------------------------ XLSX 条件格式 ------------------------------ */

interface XlsxCellRange {
  c1: number
  c2: number
  r1: number
  r2: number
}

interface XlsxCfRule {
  /** 规则在清单里的稳定序号（区间级命中集合按它索引） */
  id: number
  ranges: XlsxCellRange[]
  type: string
  operator: string
  text: string
  formulas: string[]
  dxfId: number
  stopIfTrue: boolean
  priority: number
  /** top10：取前/后 N 项；`percent` 为真时 N 是百分比 */
  rank: number
  percent: boolean
  bottom: boolean
  /** aboveAverage：默认「高于均值」；`aboveAverage=false` 即低于均值 */
  aboveAverage: boolean
  /** aboveAverage：是否把「恰好等于均值」也算命中 */
  equalAverage: boolean
  /** aboveAverage：是否改成「偏离均值超过 1 个标准差」 */
  stdDev: boolean
}

function parseCellPosition(ref: string): { col: number; row: number } | null {
  const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(ref.trim())
  if (!m) return null
  const row = Number(m[2])
  if (!Number.isFinite(row) || row <= 0) return null
  return { col: colFromRef(m[1] ?? ''), row }
}

function parseSqref(sqref: string): XlsxCellRange[] {
  const out: XlsxCellRange[] = []
  for (const token of sqref.trim().split(/\s+/)) {
    if (!token) continue
    const [startRef, endRef] = token.split(':')
    const start = parseCellPosition(startRef ?? '')
    if (!start) continue
    const end = endRef ? parseCellPosition(endRef) : start
    if (!end) continue
    out.push({
      c1: Math.min(start.col, end.col),
      c2: Math.max(start.col, end.col),
      r1: Math.min(start.row, end.row),
      r2: Math.max(start.row, end.row)
    })
  }
  return out
}

/** 工作表里的 `<conditionalFormatting>` → 规则清单（只收带 dxfId 的；图形类规则 colorScale/dataBar/iconSet 与表达式仍不处理） */
function parseConditionalFormatting(xml: string): XlsxCfRule[] {
  const out: XlsxCfRule[] = []
  for (const block of xml.matchAll(/<conditionalFormatting\b([^>]*)>([\s\S]*?)<\/conditionalFormatting>/g)) {
    const ranges = parseSqref(/\bsqref="([^"]*)"/.exec(block[1] ?? '')?.[1] ?? '')
    if (ranges.length === 0) continue
    for (const rm of (block[2] ?? '').matchAll(/<cfRule\b([^>]*?)(?:\/>|>([\s\S]*?)<\/cfRule>)/g)) {
      const attrs = rm[1] ?? ''
      const dxfId = Number(/\bdxfId="(\d+)"/.exec(attrs)?.[1])
      if (!Number.isFinite(dxfId)) continue
      const formulas: string[] = []
      for (const fm of (rm[2] ?? '').matchAll(/<formula(?:\s[^>]*)?>([\s\S]*?)<\/formula>/g)) {
        formulas.push(decodeXmlEntities(fm[1] ?? '').trim())
      }
      out.push({
        id: out.length,
        ranges,
        type: /\btype="([^"]*)"/.exec(attrs)?.[1] ?? '',
        operator: /\boperator="([^"]*)"/.exec(attrs)?.[1] ?? '',
        text: decodeXmlEntities(/\btext="([^"]*)"/.exec(attrs)?.[1] ?? ''),
        formulas,
        dxfId,
        stopIfTrue: /\bstopIfTrue="(?:1|true)"/i.test(attrs),
        priority: Number(/\bpriority="(\d+)"/.exec(attrs)?.[1] ?? '0'),
        rank: Number(/\brank="(\d+)"/.exec(attrs)?.[1] ?? '10'),
        percent: /\bpercent="(?:1|true)"/i.test(attrs),
        bottom: /\bbottom="(?:1|true)"/i.test(attrs),
        aboveAverage: !/\baboveAverage="(?:0|false)"/i.test(attrs),
        equalAverage: /\bequalAverage="(?:1|true)"/i.test(attrs),
        stdDev: /\bstdDev="(?:1|true)"/i.test(attrs)
      })
    }
  }
  return out
}

/** cellIs 的比较运算符 → 中文（认不出的不猜） */
const XLSX_CF_OPERATOR_TEXT: Record<string, string> = {
  greaterThan: '大于',
  lessThan: '小于',
  greaterThanOrEqual: '不小于',
  lessThanOrEqual: '不大于',
  equal: '等于',
  notEqual: '不等于'
}

/** 条件格式规则的适用区间 → 文本（`A1:C10`；多区间用逗号隔开） */
function xlsxCfRangesText(ranges: XlsxCellRange[]): string {
  return ranges
    .map((r) => {
      // XlsxCellRange 的列号是 0 基（colFromRef 返回 0 基），行号是 1 基
      const c1 = colLetters(r.c1)
      const c2 = colLetters(r.c2)
      return r.c1 === r.c2 ? `${c1}${r.r1}` : `${c1}${r.r1}:${c2}${r.r2}`
    })
    .join(',')
}

/**
 * 一条条件格式规则 → 可读条件描述（认不出的规则类型返回 ''，不猜）。
 *
 * 之前条件格式**只出颜色**（`[颜色:红]`）—— agent 看得见格子红，却不知道**为什么**红：
 * 「大于 100」还是「包含'急'」还是「前 25%」，全丢了。规则语义是不可再生信息，补在这里。
 */
function xlsxCfRuleDesc(rule: XlsxCfRule): string {
  const f = rule.formulas.map(cfFormulaValue)
  const f1 = f[0] ?? ''
  switch (rule.type) {
    case 'cellIs': {
      if (rule.operator === 'between') return f1 && f[1] ? `介于${f1}~${f[1]}` : `介于${f1}`
      if (rule.operator === 'notBetween') return f1 && f[1] ? `不介于${f1}~${f[1]}` : `不介于${f1}`
      const opText = XLSX_CF_OPERATOR_TEXT[rule.operator]
      if (!opText) return ''
      return f1 ? `${opText}${f1}` : opText
    }
    case 'containsText':
      return rule.text ? `包含"${rule.text}"` : ''
    case 'notContainsText':
      return rule.text ? `不包含"${rule.text}"` : ''
    case 'beginsWith':
      return rule.text ? `开头是"${rule.text}"` : ''
    case 'endsWith':
      return rule.text ? `结尾是"${rule.text}"` : ''
    case 'expression':
      return f1 ? `公式=${f1}` : ''
    case 'top10': {
      const n = Number.isFinite(rule.rank) ? rule.rank : 10
      if (rule.percent) return rule.bottom ? `后${n}%` : `前${n}%`
      return rule.bottom ? `后${n}名` : `前${n}名`
    }
    case 'aboveAverage':
      if (rule.aboveAverage) return rule.equalAverage ? '不低于均值' : '高于均值'
      return rule.equalAverage ? '不高于均值' : '低于均值'
    case 'duplicateValues':
      return '重复值'
    case 'uniqueValues':
      return '唯一值'
    case 'containsBlanks':
      return '含空值'
    case 'notContainsBlanks':
      return '不含空值'
    case 'containsErrors':
      return '含错误值'
    case 'notContainsErrors':
      return '不含错误值'
    case 'timePeriod':
      return '时间段'
    default:
      return ''
  }
}

/** 最多显示几条条件格式规则 */
const MAX_XLSX_CF_RULES = 20

/**
 * 条件格式规则清单 → `[条件格式] A1:C10: 大于100 · B1:B9: 包含"急"`
 *
 * 只收**带 dxfId** 的规则（也就是真给单元格上色的那批）：
 * colorScale / dataBar / iconSet 图形类规则不上文字颜色，报出来会让 agent 以为它生效了。
 */
function xlsxConditionalFormatLine(rules: XlsxCfRule[]): string {
  const items: string[] = []
  for (const rule of rules) {
    const desc = xlsxCfRuleDesc(rule)
    if (!desc) continue
    const range = xlsxCfRangesText(rule.ranges)
    const stop = rule.stopIfTrue ? '（命中即停）' : ''
    items.push(range ? `${range}: ${desc}${stop}` : `${desc}${stop}`)
  }
  if (items.length === 0) return ''
  const shown = items.slice(0, MAX_XLSX_CF_RULES)
  return `[条件格式] ${shown.join(' · ')}${items.length > MAX_XLSX_CF_RULES ? ` …(共${items.length}条)` : ''}`
}

/**
 * 图形类条件格式（色阶 / 数据条 / 图标集）→ `[图形条件格式] A1:A5: 色阶(3色: F8696B→FFEB84→63BE7B)`
 *
 * 这些规则**不带 dxfId**（它们不设文字颜色，只在格子上画图形）⇒ 上一版 `parseConditionalFormatting`
 * 直接跳过它们 —— agent 看到格子有渐变/图标，却不知道是什么规则。
 * 这里只做**描述**：逐格配色对图形类不适用（`matchCfRule` 仍 fail-safe 跳过），不参与着色。
 */
const XLSX_GRAPHIC_CF_TYPES = new Set(['colorScale', 'dataBar', 'iconSet'])

/** 图形类规则 → 可读描述（认不出的返回 ''，不猜） */
function xlsxGraphicCfDesc(type: string, body: string): string {
  if (type === 'colorScale') {
    const colors: string[] = []
    for (const m of body.matchAll(/<color\b[^>]*\brgb="([0-9A-Fa-f]{8})"/g)) colors.push(m[1].slice(2).toUpperCase())
    return colors.length ? `色阶(${colors.length}色: ${colors.join('→')})` : '色阶'
  }
  if (type === 'dataBar') {
    const rgb = /<color\b[^>]*\brgb="([0-9A-Fa-f]{8})"/.exec(body)?.[1]
    return rgb ? `数据条(${rgb.slice(2).toUpperCase()})` : '数据条'
  }
  if (type === 'iconSet') {
    const name = /\biconSet="([^"]*)"/.exec(body)?.[1] ?? ''
    return name ? `图标集(${name})` : '图标集'
  }
  return ''
}

/** 工作表里的图形类条件格式 → `[图形条件格式] A1:A5: 色阶(3色: …) · B1:B5: 数据条(…)` */
function xlsxGraphicCfLine(xml: string): string {
  const items: string[] = []
  for (const block of xml.matchAll(/<conditionalFormatting\b([^>]*)>([\s\S]*?)<\/conditionalFormatting>/g)) {
    const ranges = parseSqref(/\bsqref="([^"]*)"/.exec(block[1] ?? '')?.[1] ?? '')
    if (ranges.length === 0) continue
    for (const rm of (block[2] ?? '').matchAll(/<cfRule\b([^>]*?)(?:\/>|>([\s\S]*?)<\/cfRule>)/g)) {
      const type = /\btype="([^"]*)"/.exec(rm[1] ?? '')?.[1] ?? ''
      if (!XLSX_GRAPHIC_CF_TYPES.has(type)) continue
      const desc = xlsxGraphicCfDesc(type, rm[2] ?? '')
      if (!desc) continue
      const range = xlsxCfRangesText(ranges)
      items.push(range ? `${range}: ${desc}` : desc)
    }
  }
  if (items.length === 0) return ''
  const shown = items.slice(0, MAX_XLSX_CF_RULES)
  return `[图形条件格式] ${shown.join(' · ')}${items.length > MAX_XLSX_CF_RULES ? ` …(共${items.length}条)` : ''}`
}

function cfFormulaValue(formula: string): string {
  const text = formula.trim()
  if (text.length >= 2 && text.startsWith('"') && text.endsWith('"')) {
    return text.slice(1, -1).replace(/""/g, '"')
  }
  return text
}

/** 逐格判定的规则类型（确定性强的）；区间级类型走 rangeLevelCfMatches，图形类与表达式一律跳过（fail-safe） */
function matchCfRule(rule: XlsxCfRule, text: string, num: number | null): boolean {
  const lower = text.toLowerCase()
  switch (rule.type) {
    case 'cellIs': {
      const a = cfFormulaValue(rule.formulas[0] ?? '')
      const numA = Number(a)
      const hasNumA = a !== '' && Number.isFinite(numA)
      const cmp = num !== null && hasNumA
      switch (rule.operator) {
        case 'greaterThan': return cmp && (num as number) > numA
        case 'greaterThanOrEqual': return cmp && (num as number) >= numA
        case 'lessThan': return cmp && (num as number) < numA
        case 'lessThanOrEqual': return cmp && (num as number) <= numA
        case 'between':
        case 'notBetween': {
          const b = cfFormulaValue(rule.formulas[1] ?? '')
          const numB = Number(b)
          if (!cmp || b === '' || !Number.isFinite(numB)) return false
          const lo = Math.min(numA, numB)
          const hi = Math.max(numA, numB)
          const inside = (num as number) >= lo && (num as number) <= hi
          return rule.operator === 'between' ? inside : !inside
        }
        case 'equal':
          return cmp ? (num as number) === numA : text === a
        case 'notEqual':
          return cmp ? (num as number) !== numA : text !== a
        default:
          return false
      }
    }
    case 'containsText':
      return rule.text !== '' && lower.includes(rule.text.toLowerCase())
    case 'notContainsText':
      return rule.text !== '' && !lower.includes(rule.text.toLowerCase())
    case 'beginsWith':
      return rule.text !== '' && lower.startsWith(rule.text.toLowerCase())
    case 'endsWith':
      return rule.text !== '' && lower.endsWith(rule.text.toLowerCase())
    default:
      return false
  }
}

/* --------------------- 区间级条件格式（top10 / aboveAverage / 重复值） --------------------- */

/**
 * 区间级规则：判定要看整段范围的数据（排名 / 均值 / 出现次数），不能只靠当前格子的值。
 * 这几类规则之前被静默丢弃（`matchCfRule` 只处理逐格判定的类型）。
 */
const RANGE_LEVEL_CF_TYPES = new Set(['top10', 'aboveAverage', 'duplicateValues', 'uniqueValues'])

function isRangeLevelCf(type: string): boolean {
  return RANGE_LEVEL_CF_TYPES.has(type)
}

/** 单元格坐标键（区间命中集合用） */
function cfCellKey(row: number, col: number): string {
  return `${row}:${col}`
}

/** 重复值比较键：数值与文本不同类；文本大小写不敏感（与 Excel 一致） */
function dupKey(cell: { value: string; num: number | null }): string {
  return cell.num !== null ? `n:${cell.num}` : `t:${cell.value.toLowerCase()}`
}

/** 样本标准差（n−1；Excel 的 stdDev 选项用的就是样本标准差） */
function sampleStdDev(nums: number[]): number {
  if (nums.length < 2) return 0
  const avg = nums.reduce((s, n) => s + n, 0) / nums.length
  const variance = nums.reduce((s, n) => s + (n - avg) ** 2, 0) / (nums.length - 1)
  return Math.sqrt(variance)
}

/** 某个单元格在「本段范围」里是否命中这条区间级规则 */
function matchRangeLevelCf(
  rule: XlsxCfRule,
  inRange: Array<{ value: string; num: number | null }>,
  cell: { value: string; num: number | null }
): boolean {
  switch (rule.type) {
    case 'top10': {
      const nums = inRange.map((c) => c.num).filter((n): n is number => n !== null)
      if (nums.length === 0 || cell.num === null) return false
      // `percent` 时 rank 表示百分比，取名次 = ceil(个数 × 百分比)
      const k = rule.percent
        ? Math.max(1, Math.ceil((nums.length * rule.rank) / 100))
        : Math.min(rule.rank, nums.length)
      if (k < 1) return false
      const sorted = [...nums].sort((a, b) => (rule.bottom ? a - b : b - a))
      const threshold = sorted[k - 1]
      // 并列取「≥ 阈值」（bottom 取「≤ 阈值」）
      return rule.bottom ? cell.num <= threshold : cell.num >= threshold
    }
    case 'aboveAverage': {
      const nums = inRange.map((c) => c.num).filter((n): n is number => n !== null)
      if (nums.length === 0 || cell.num === null) return false
      const avg = nums.reduce((s, n) => s + n, 0) / nums.length
      const eps = 1e-9
      if (rule.stdDev) {
        const bound = rule.aboveAverage ? avg + sampleStdDev(nums) : avg - sampleStdDev(nums)
        return rule.aboveAverage ? cell.num > bound + eps : cell.num < bound - eps
      }
      if (rule.aboveAverage) {
        return cell.num > avg + eps || (rule.equalAverage && Math.abs(cell.num - avg) <= eps)
      }
      return cell.num < avg - eps || (rule.equalAverage && Math.abs(cell.num - avg) <= eps)
    }
    case 'duplicateValues':
    case 'uniqueValues': {
      if (cell.value === '') return false
      const key = dupKey(cell)
      let count = 0
      for (const c of inRange) {
        if (c.value !== '' && dupKey(c) === key) count++
      }
      return rule.type === 'duplicateValues' ? count >= 2 : count === 1
    }
    default:
      return false
  }
}

/**
 * 为每条区间级规则算出「命中哪些格子」。
 * 聚合范围 = 该规则 sqref 的每一段（多段时**各段独立**排名 —— Excel 对多区域选择的语义有歧义，
 * 单区域是绝大多数情况，两者等价）。
 */
function rangeLevelCfMatches(
  rules: XlsxCfRule[],
  cells: Array<{ row: number; col: number; value: string; num: number | null }>
): Map<number, Set<string>> {
  const out = new Map<number, Set<string>>()
  for (const rule of rules) {
    if (!isRangeLevelCf(rule.type)) continue
    const hits = new Set<string>()
    for (const range of rule.ranges) {
      const inRange = cells.filter(
        (c) => c.row >= range.r1 && c.row <= range.r2 && c.col >= range.c1 && c.col <= range.c2
      )
      for (const c of inRange) {
        if (matchRangeLevelCf(rule, inRange, c)) hits.add(cfCellKey(c.row, c.col))
      }
    }
    out.set(rule.id, hits)
  }
  return out
}

/** 命中规则 → 字体色 / 底色（按 priority 升序；stopIfTrue 截断） */
function conditionalColors(
  rules: XlsxCfRule[],
  styles: XlsxStyles,
  row: number,
  col: number,
  text: string,
  num: number | null,
  rangeMatches: Map<number, Set<string>>
): { font: string | null; fill: string | null } {
  let font: string | null = null
  let fill: string | null = null
  const ordered = rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => rule.ranges.some((r) => row >= r.r1 && row <= r.r2 && col >= r.c1 && col <= r.c2))
    .sort((x, y) => x.rule.priority - y.rule.priority || x.index - y.index)
  for (const { rule } of ordered) {
    // 区间级规则查预先算好的命中集合；逐格规则照旧按当前格子的值判定
    const hit = isRangeLevelCf(rule.type)
      ? (rangeMatches.get(rule.id)?.has(cfCellKey(row, col)) ?? false)
      : matchCfRule(rule, text, num)
    if (!hit) continue
    const dxf = styles.dxfs[rule.dxfId]
    if (dxf) {
      if (font === null) font = dxf.font
      if (fill === null) fill = dxf.fill
    }
    if (rule.stopIfTrue) break
  }
  return { font, fill }
}

/** 按分号切格式段（引号 / 转义 / 方括号里的分号不算分隔） */
function splitFormatSections(code: string): string[] {
  const out: string[] = []
  let cur = ''
  let i = 0
  while (i < code.length) {
    const ch = code[i]
    if (ch === '"') {
      const end = code.indexOf('"', i + 1)
      const stop = end < 0 ? code.length : end + 1
      cur += code.slice(i, stop)
      i = stop
      continue
    }
    if (ch === '\\' || ch === '_' || ch === '*') {
      cur += code.slice(i, i + 2)
      i += 2
      continue
    }
    if (ch === '[') {
      const end = code.indexOf(']', i)
      const stop = end < 0 ? code.length : end + 1
      cur += code.slice(i, stop)
      i = stop
      continue
    }
    if (ch === ';') {
      out.push(cur)
      cur = ''
      i++
      continue
    }
    cur += ch
    i++
  }
  out.push(cur)
  return out
}

type DateTokenType = 'y' | 'm' | 'd' | 'h' | 's' | 'ampm' | 'ap' | 'eh' | 'em' | 'es' | 'literal' | 'locale'

interface DateToken {
  type: DateTokenType
  text: string
  count: number
}

/** 格式码 → token 流（引号/转义/宽度/填充都先摊平；方括号只认时长与货币符号） */
function tokenizeDateCode(section: string): DateToken[] {
  const tokens: DateToken[] = []
  let i = 0
  while (i < section.length) {
    const ch = section[i]
    if (ch === '"') {
      const end = section.indexOf('"', i + 1)
      const stop = end < 0 ? section.length : end + 1
      tokens.push({ type: 'literal', text: section.slice(i + 1, stop - 1).replace(/""/g, '"'), count: 0 })
      i = stop
      continue
    }
    if (ch === '\\') {
      tokens.push({ type: 'literal', text: section[i + 1] ?? '', count: 0 })
      i += 2
      continue
    }
    if (ch === '_') {
      tokens.push({ type: 'literal', text: ' ', count: 0 })
      i += 2
      continue
    }
    if (ch === '*') {
      i += 2
      continue
    }
    if (ch === '[') {
      const end = section.indexOf(']', i)
      const inner = end < 0 ? '' : section.slice(i + 1, end)
      // `[$-804]` = locale 前缀（zh-CN）；只记 locale，不产生任何字面量
      const locale = /^\$-([0-9A-Fa-f]+)$/.exec(inner)
      if (locale) {
        tokens.push({ type: 'locale', text: locale[1], count: 0 })
      } else {
        const elapsed = /^([hms])\1*$/i.exec(inner)
        if (elapsed) {
          const unit = elapsed[1].toLowerCase()
          tokens.push({ type: unit === 'h' ? 'eh' : unit === 'm' ? 'em' : 'es', text: inner, count: inner.length })
        } else {
          const currency = /^\$([^\]-]*)/.exec(inner)?.[1]
          if (currency) tokens.push({ type: 'literal', text: currency, count: 0 })
        }
      }
      i = end < 0 ? section.length : end + 1
      continue
    }
    if (ch === 'a' || ch === 'A') {
      const rest = section.slice(i)
      const m = /^(AM\/PM|A\/P)/i.exec(rest)
      if (m) {
        tokens.push({ type: m[1].length === 5 ? 'ampm' : 'ap', text: m[1], count: 1 })
        i += m[1].length
        continue
      }
    }
    const lower = ch.toLowerCase()
    if (lower === 'y' || lower === 'm' || lower === 'd' || lower === 'h' || lower === 's') {
      let j = i
      while (j < section.length && section[j].toLowerCase() === lower) j++
      tokens.push({ type: lower, text: section.slice(i, j), count: j - i })
      i = j
      continue
    }
    tokens.push({ type: 'literal', text: ch, count: 0 })
    i++
  }
  return tokens
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]
const WEEK_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEK_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** 中文月/星期名（只在格式码写了 zh locale 前缀时启用，见 §5.37 / §5.38） */
const MONTH_ZH = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
const WEEK_ZH = ['日', '一', '二', '三', '四', '五', '六']

/** 日语：Excel 的月份就是「3月」这种数字 + 月，没有字母缩写 */
const MONTH_JA = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const WEEK_JA_LONG = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日']
const WEEK_JA_SHORT = ['日', '月', '火', '水', '木', '金', '土']

/** 德语 */
const MONTH_DE_LONG = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
]
const MONTH_DE_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
const WEEK_DE_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const WEEK_DE_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

/** 法语 */
const MONTH_FR_LONG = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
]
const MONTH_FR_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const WEEK_FR_LONG = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const WEEK_FR_SHORT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']

type LocaleLang = 'zh' | 'zhTW' | 'ja' | 'de' | 'fr' | 'en'

interface LocaleNames {
  /** 月名风格：latin = mmm→缩写 / mmmm→全名 / mmmmm→首字母；zh =「三月」型；cjkNum =「3月」型 */
  monthStyle: 'latin' | 'zh' | 'cjkNum'
  /** 星期名风格：latin = ddd→缩写 / dddd→全名；zh =「周三」/「星期三」型 */
  weekStyle: 'latin' | 'zh'
  monthShort: string[]
  monthLong: string[]
  weekShort: string[]
  weekLong: string[]
  am: string
  pm: string
}

const LOCALE_NAMES: Record<LocaleLang, LocaleNames> = {
  en: {
    monthStyle: 'latin',
    weekStyle: 'latin',
    monthShort: MONTH_SHORT,
    monthLong: MONTH_LONG,
    weekShort: WEEK_SHORT,
    weekLong: WEEK_LONG,
    am: 'AM',
    pm: 'PM'
  },
  zh: {
    monthStyle: 'zh',
    weekStyle: 'zh',
    monthShort: MONTH_ZH,
    monthLong: MONTH_ZH,
    weekShort: WEEK_ZH,
    weekLong: WEEK_ZH,
    am: '上午',
    pm: '下午'
  },
  // 繁体中文的月/星期/上下午写法与简体一致，只是前缀不同
  zhTW: {
    monthStyle: 'zh',
    weekStyle: 'zh',
    monthShort: MONTH_ZH,
    monthLong: MONTH_ZH,
    weekShort: WEEK_ZH,
    weekLong: WEEK_ZH,
    am: '上午',
    pm: '下午'
  },
  ja: {
    monthStyle: 'cjkNum',
    weekStyle: 'latin',
    monthShort: MONTH_JA,
    monthLong: MONTH_JA,
    weekShort: WEEK_JA_SHORT,
    weekLong: WEEK_JA_LONG,
    am: '午前',
    pm: '午後'
  },
  de: {
    monthStyle: 'latin',
    weekStyle: 'latin',
    monthShort: MONTH_DE_SHORT,
    monthLong: MONTH_DE_LONG,
    weekShort: WEEK_DE_SHORT,
    weekLong: WEEK_DE_LONG,
    am: 'AM',
    pm: 'PM'
  },
  fr: {
    monthStyle: 'latin',
    weekStyle: 'latin',
    monthShort: MONTH_FR_SHORT,
    monthLong: MONTH_FR_LONG,
    weekShort: WEEK_FR_SHORT,
    weekLong: WEEK_FR_LONG,
    am: 'AM',
    pm: 'PM'
  }
}

/**
 * Excel locale id（LCID 十六进制）→ locale。
 * 认得的：zh-CN 0x804 · zh-TW 0x404 · ja-JP 0x411 · de-DE 0x407 · fr-FR 0x40C · en-US 0x409。
 * 认不出的（以及压根没写 locale 前缀的）一律落英文 —— 保持可复现，不猜。
 */
function localeKind(localeId: string): LocaleLang | null {
  const id = localeId.trim().toLowerCase().replace(/^0+(?=\d)/, '')
  switch (id) {
    case '804':
      return 'zh'
    case '404':
      return 'zhTW'
    case '411':
      return 'ja'
    case '407':
      return 'de'
    case '40c':
      return 'fr'
    case '409':
      return 'en'
    default:
      return null
  }
}

/** 月名 → 显示文本（按 locale 的月份风格；count<=2 是纯数字） */
function renderMonthName(count: number, mo: number, names: LocaleNames): string {
  if (names.monthStyle === 'zh') {
    if (count >= 5) return names.monthLong[mo - 1].slice(0, 1)
    if (count === 4) return `${names.monthLong[mo - 1]}月`
    if (count === 3) return `${mo}月`
  } else if (names.monthStyle === 'cjkNum') {
    const text = names.monthShort[mo - 1]
    if (count >= 5) return text.slice(0, 1)
    if (count >= 3) return text
  } else {
    if (count >= 5) return names.monthLong[mo - 1].slice(0, 1)
    if (count === 4) return names.monthLong[mo - 1]
    if (count === 3) return names.monthShort[mo - 1]
  }
  return count === 1 ? String(mo) : String(mo).padStart(2, '0')
}

/** 星期名 → 显示文本（count<=2 是「几号」，返回空串交给调用方） */
function renderWeekName(count: number, weekday: number, names: LocaleNames): string {
  if (names.weekStyle === 'zh') {
    if (count >= 4) return `星期${names.weekLong[weekday]}`
    if (count === 3) return `周${names.weekShort[weekday]}`
    return ''
  }
  if (count >= 4) return names.weekLong[weekday]
  if (count === 3) return names.weekShort[weekday]
  return ''
}

/** 判断一段格式码是不是日期/时间（含 [h] 时长） */
function isDateFormat(code: string): DateToken[] | null {
  const section = splitFormatSections(code)[0] ?? ''
  const tokens = tokenizeDateCode(section)
  const hasDateToken = tokens.some(
    (t) => t.type === 'y' || t.type === 'm' || t.type === 'd' || t.type === 'h' || t.type === 's' ||
      t.type === 'eh' || t.type === 'em' || t.type === 'es' || t.type === 'ampm' || t.type === 'ap'
  )
  return hasDateToken ? tokens : null
}

/**
 * 日期格式码 → 显示文本（照搬 Excel 的显示样式）。
 *   - 支持 y/yy/yyyy、m/mm/mmm/mmmm、d/dd/ddd/dddd、h/hh、s/ss、AM/PM、A/P；
 *   - m 的月/分歧义看最近的日期 token：前面是 h、后面是 s → 分钟，否则月份；
 *   - [h]/[m]/[s] → 已用时长（序列号 × 24h 起算）；
 *   - 月名/星期名固定用英文，不依赖系统 locale（可复现）。
 */
function renderDateCode(serial: number, p: SerialParts, tokens: DateToken[]): string {
  const pad = (n: number, width: number): string => String(n).padStart(width, '0')
  const ampmToken = tokens.find((t) => t.type === 'ampm' || t.type === 'ap')
  const use12h = ampmToken !== undefined
  // 写了 locale 前缀（`[$-804]` 等）→ 月/星期/上下午按该 locale 本地化；
  // 没写前缀或 locale 认不出 → 固定英文（可复现）
  const localeToken = tokens.find((t) => t.type === 'locale')
  const lang: LocaleLang = (localeToken ? localeKind(localeToken.text) : null) ?? 'en'
  const names = LOCALE_NAMES[lang]
  const cjkAmPm = lang === 'zh' || lang === 'zhTW' || lang === 'ja'
  const hour12 = p.hh % 12 === 0 ? 12 : p.hh % 12
  const isMinuteAt = (k: number): boolean => {
    let prev: DateToken | null = null
    for (let j = k - 1; j >= 0; j--) {
      if (tokens[j].type !== 'literal') {
        prev = tokens[j]
        break
      }
    }
    let next: DateToken | null = null
    for (let j = k + 1; j < tokens.length; j++) {
      if (tokens[j].type !== 'literal') {
        next = tokens[j]
        break
      }
    }
    return prev?.type === 'h' || prev?.type === 'eh' || next?.type === 's'
  }
  const totalSec = Math.round(serial * 86_400)
  // 时长上下文：格式码里出现 [h]/[m]/[s] 之后，后面的 h/m/s 按「总时长的分量」算，
  // 而不是当天时钟的时分秒（两者平时相等，亚秒舍入边界会差 1 秒）
  let inDuration = false
  let out = ''
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k]
    switch (t.type) {
      case 'literal':
        out += t.text
        break
      case 'y':
        out += t.count === 2 ? pad(p.y % 100, 2) : String(p.y)
        break
      case 'm':
        if (inDuration) out += pad(Math.floor(totalSec / 60) % 60, t.count)
        else if (isMinuteAt(k)) out += t.count === 1 ? String(p.mi) : pad(p.mi, 2)
        else out += renderMonthName(t.count, p.mo, names)
        break
      case 'd': {
        const weekday = new Date(Date.UTC(p.y, p.mo - 1, p.d)).getUTCDay()
        const weekText = renderWeekName(t.count, weekday, names)
        out += weekText !== '' ? weekText : t.count === 1 ? String(p.d) : pad(p.d, 2)
        break
      }
      case 'h':
        if (inDuration) out += pad(Math.floor(totalSec / 3600), t.count)
        else out += t.count === 1 ? String(use12h ? hour12 : p.hh) : pad(use12h ? hour12 : p.hh, 2)
        break
      case 's':
        if (inDuration) out += pad(totalSec % 60, t.count)
        else out += t.count === 1 ? String(p.ss) : pad(p.ss, 2)
        break
      case 'ampm':
        if (cjkAmPm) out += p.hh < 12 ? names.am : names.pm
        else out += p.hh < 12 ? t.text.slice(0, 2).toUpperCase() : t.text.slice(3).toUpperCase()
        break
      case 'ap':
        if (cjkAmPm) out += p.hh < 12 ? names.am : names.pm
        else out += p.hh < 12 ? 'A' : 'P'
        break
      case 'eh':
        inDuration = true
        out += pad(Math.floor(totalSec / 3600), t.count)
        break
      case 'em':
        inDuration = true
        out += pad(Math.floor(totalSec / 60), t.count)
        break
      case 'es':
        inDuration = true
        out += pad(totalSec, t.count)
        break
    }
  }
  return out
}

/** 数字格式码里的一个数值占位段 */
/* ------------------------------ 格式段摊平（结构 vs 字面量） ------------------------------ */

/** 掩码符：摊平时把字面量字符替换成它，用来区分「结构字符」和「字面量字符」 */
const LITERAL_MASK = '\u0001'

interface FlatSection {
  /** 摊平后的文本：字面量内容保留，引号/转义符/填充符去掉 */
  text: string
  /** 与 text 等长的掩码串：字面量位置是 LITERAL_MASK，结构位原样 */
  masked: string
}

/**
 * 格式段摊平。
 * 除了文本（沿用原口径：引号内容保留、`\` 取后一位、`_` 记一个空格、`*` 丢弃、
 * `[...]` 只留货币符号），还产出等长掩码串。
 * 没有掩码就分不清 `"E"0.00`（字面量 E）和 `0.00E+00`（科学计数法）、
 * `"a/b"0.00`（字面量斜杠）和 `# ?/?`（分数格式）—— 掩码把字面量位置挖空。
 */
function flattenFormatSection(section: string): FlatSection {
  let text = ''
  let masked = ''
  const put = (s: string, literal: boolean): void => {
    text += s
    for (const ch of s) masked += literal ? LITERAL_MASK : ch
  }
  let i = 0
  while (i < section.length) {
    const ch = section[i]
    if (ch === '"') {
      const end = section.indexOf('"', i + 1)
      const stop = end < 0 ? section.length : end + 1
      put(section.slice(i + 1, stop - 1), true)
      i = stop
      continue
    }
    if (ch === '\\') {
      put(section[i + 1] ?? '', true)
      i += 2
      continue
    }
    if (ch === '_') {
      put(' ', true)
      i += 2
      continue
    }
    if (ch === '*') {
      i += 2
      continue
    }
    if (ch === '[') {
      const end = section.indexOf(']', i)
      const inner = end < 0 ? '' : section.slice(i + 1, end)
      // `[$-804]` = locale 前缀（不是货币）：不产生任何字面量
      if (!/^\$-[0-9A-Fa-f]+$/.test(inner)) {
        const currency = /^\$([^\]-]*)/.exec(inner)?.[1]
        if (currency) put(currency, true)
      }
      i = end < 0 ? section.length : end + 1
      continue
    }
    put(ch, false)
    i++
  }
  return { text, masked }
}

/** 小数位槽位收尾：`#` 去掉尾零、`?` 换成空格再截掉（与既有数字渲染同口径） */
function trimDecSlots(fracPart: string, decPat: string): string {
  let out = fracPart
  for (let k = out.length - 1; k >= 0; k--) {
    const spec = decPat[k]
    if (spec === '0') break
    if (out[k] !== '0') break
    out = out.slice(0, k) + (spec === '?' ? ' ' : '')
  }
  return out.replace(/ +$/, '')
}

/* ------------------------------ 科学计数法 ------------------------------ */

interface SciPattern {
  prefix: string
  intPat: string
  decPat: string
  mid: string
  /** 格式里写的是 `E+` → 正指数也带 `+` 号；`E` / `E-` → 只有负指数带号 */
  expSignAlways: boolean
  /** 指数最少几位（格式里 `0` 的个数，至少 1） */
  expDigits: number
  /** 工程格式（尾数整数位 ≥2 个槽，如 `##0.0E+0`）：指数取 3 的倍数 */
  engineering: boolean
  suffix: string
}

/** 格式段 → 科学计数法模板；不是科学计数法返回 null */
function parseScientificPattern(section: string): SciPattern | null {
  const { text, masked } = flattenFormatSection(section)
  const eIdx = masked.search(/[Ee]/)
  if (eIdx < 0) return null
  const m = /^([Ee])([+-]?)([#0?]*)/.exec(masked.slice(eIdx))
  if (!m) return null
  const core = /[#0?][#0?,]*(?:\.[#0?]+)?/.exec(masked.slice(0, eIdx))
  if (!core) return null
  const dot = core[0].indexOf('.')
  const intPat = dot >= 0 ? core[0].slice(0, dot) : core[0]
  const decPat = dot >= 0 ? core[0].slice(dot + 1) : ''
  const zeros = (m[3].match(/0/g) ?? []).length
  return {
    prefix: text.slice(0, core.index),
    intPat,
    decPat,
    mid: text.slice(core.index + core[0].length, eIdx),
    expSignAlways: m[2] === '+',
    expDigits: Math.max(1, zeros),
    engineering: (intPat.match(/[#0?]/g) ?? []).length >= 2,
    suffix: text.slice(eIdx + m[0].length)
  }
}

/** 科学计数法渲染：`0.00E+00` → `1.23E+04`；不支持的返回 null（调用方保留原值） */
function renderScientific(value: number, section: string, autoMinus: boolean): string | null {
  const pat = parseScientificPattern(section)
  if (!pat) return null
  const abs = Math.abs(value)
  let exp = 0
  let mant = abs
  if (abs !== 0) {
    exp = Math.floor(Math.log10(abs))
    mant = abs / Math.pow(10, exp)
    // log10 的浮点误差可能把尾数甩到 [0.1,1) 或 [10,100)：纠正一次
    if (mant >= 10) {
      mant /= 10
      exp += 1
    } else if (mant < 1) {
      mant *= 10
      exp -= 1
    }
    // 工程格式（`##0.0E+0`）：指数向下取到 3 的倍数，尾数落在 [1, 1000)
    if (pat.engineering) {
      exp = Math.floor(exp / 3) * 3
      mant = abs / Math.pow(10, exp)
    }
  }
  const decimals = pat.decPat.length
  let mantRounded = Number(mant.toFixed(decimals))
  // 尾数四舍五入进位到 10（9.999 → 10.00）→ 尾数归 1、指数加 1
  // 工程格式的尾数落在 [1, 1000)，不能按 10 归一（否则 12.3E+3 会被压回 1.2E+4）
  if (!pat.engineering && Math.abs(mantRounded) >= 10) {
    mantRounded = mantRounded / 10
    exp += 1
  }
  const fixed = mantRounded.toFixed(decimals)
  const dot = fixed.indexOf('.')
  let intPart = dot >= 0 ? fixed.slice(0, dot) : fixed
  const fracPart = dot >= 0 ? trimDecSlots(fixed.slice(dot + 1), pat.decPat) : ''
  intPart = intPart.padStart((pat.intPat.match(/0/g) ?? []).length, '0')
  const body = fracPart ? `${intPart}.${fracPart}` : intPart
  const expText = String(Math.abs(exp)).padStart(pat.expDigits, '0')
  const sign = exp < 0 ? '-' : pat.expSignAlways ? '+' : ''
  return `${autoMinus ? '-' : ''}${pat.prefix}${body}${pat.mid}E${sign}${expText}${pat.suffix}`
}

/* ------------------------------ 分数 ------------------------------ */

interface FractionPattern {
  prefix: string
  intPat: string
  sep: string
  numPat: string
  denPat: string
  /** 固定分母（`# ?/4` 里的 4）；null = 分母由槽位决定 */
  denFixed: number | null
  suffix: string
}

/** 格式段 → 分数模板；不是分数格式返回 null */
function parseFractionPattern(section: string): FractionPattern | null {
  const { text, masked } = flattenFormatSection(section)
  const slashIdx = masked.indexOf('/')
  if (slashIdx < 0) return null
  const leftMasked = masked.slice(0, slashIdx)
  // 分子 = 紧贴斜杠左侧的那段占位符
  const numMatch = /([#0?]+)$/.exec(leftMasked)
  if (!numMatch) return null
  const numStart = numMatch.index
  const headOnly = leftMasked.slice(0, numStart)
  // 整数位 = 更靠左的第一段占位符（`# ?/?` 里的 `#`）
  const intMatch = /([#0?][#0?,]*)/.exec(headOnly)
  const intPat = intMatch ? intMatch[1] : ''
  const intEnd = intMatch ? intMatch.index + intMatch[0].length : 0
  const rightMasked = masked.slice(slashIdx + 1)
  const denMatch = /^[#0?]+/.exec(rightMasked)
  let denPat = ''
  let denFixed: number | null = null
  let denLen = 0
  if (denMatch) {
    denPat = denMatch[0]
    denLen = denPat.length
  } else {
    // `# ?/4` 这种固定分母
    const fixedMatch = /^\d+/.exec(text.slice(slashIdx + 1))
    if (!fixedMatch) return null
    denFixed = Number(fixedMatch[0])
    denLen = fixedMatch[0].length
    if (!Number.isFinite(denFixed) || denFixed < 1) return null
  }
  return {
    prefix: text.slice(0, intMatch ? intMatch.index : numStart),
    intPat,
    sep: text.slice(intEnd, numStart),
    numPat: numMatch[1],
    denPat,
    denFixed,
    suffix: text.slice(slashIdx + 1 + denLen)
  }
}

/**
 * 最佳有理逼近（连分数收敛分数）。
 * Excel 的分数格式取法：取「分母不超过槽位上限」的最后一个收敛分数。
 * 不能简单就近取整 —— 那会把 0.3 取成 2/7，而 Excel 给 1/3。
 */
function bestFraction(x: number, maxNum: number, maxDen: number): { num: number; den: number } | null {
  if (!Number.isFinite(x) || x < 0) return null
  if (x === 0) return { num: 0, den: 1 }
  if (maxNum < 1 || maxDen < 1) return null
  let pPrev = 0
  let qPrev = 1
  let pCur = 1
  let qCur = 0
  let v = x
  let best: { num: number; den: number } | null = null
  for (let i = 0; i < 64; i++) {
    const a = Math.floor(v)
    if (!Number.isFinite(a)) break
    const pNext = a * pCur + pPrev
    const qNext = a * qCur + qPrev
    pPrev = pCur
    qPrev = qCur
    pCur = pNext
    qCur = qNext
    if (qCur > maxDen) break
    if (pCur > maxNum) break
    best = { num: pCur, den: qCur }
    const frac = v - a
    if (frac <= 1e-12) break
    v = 1 / frac
    if (!Number.isFinite(v)) break
  }
  if (best) return best
  // 收敛分数超限（分子放不下）→ 退一步：在分子/分母都不超上限的前提下就近取
  let fallback: { num: number; den: number } | null = null
  let fallbackErr = Infinity
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(x * d)
    if (n > maxNum) continue
    const err = Math.abs(x - n / d)
    if (err < fallbackErr - 1e-12) {
      fallbackErr = err
      fallback = { num: n, den: d }
    }
  }
  return fallback
}

/** 整数位按占位符渲染（`0` 补零、`,` 千分位） */
function formatInt(value: number, intPat: string): string {
  let out = String(Math.trunc(value))
  out = out.padStart((intPat.match(/0/g) ?? []).length, '0')
  if (intPat.includes(',')) out = out.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return out
}

/** 分数渲染：`# ?/?` → `2 1/2`；不支持的返回 null（调用方保留原值） */
function renderFraction(value: number, section: string, autoMinus: boolean): string | null {
  const pat = parseFractionPattern(section)
  if (!pat) return null
  const abs = Math.abs(value)
  const hasInt = /[#0?]/.test(pat.intPat)
  let intVal = 0
  let fracVal = abs
  if (hasInt) {
    intVal = Math.floor(abs)
    fracVal = abs - intVal
  }
  let num = 0
  let den = 1
  if (pat.denFixed !== null) {
    den = pat.denFixed
    num = Math.round(fracVal * den)
  } else {
    const maxNum = Math.pow(10, pat.numPat.length) - 1
    const maxDen = Math.pow(10, pat.denPat.length) - 1
    const best = bestFraction(fracVal, maxNum, maxDen)
    if (!best) return null
    num = best.num
    den = best.den
  }
  // 小数部分被四舍五入成了 1（2.999 → 4/4）→ 进位到整数
  if (num === den) {
    intVal += 1
    num = 0
  }
  const sign = autoMinus ? '-' : ''
  if (num === 0) {
    if (!hasInt) return `${sign}${pat.prefix}0${pat.suffix}`
    return `${sign}${pat.prefix}${formatInt(intVal, pat.intPat)}${pat.suffix}`
  }
  const fracText = `${num}/${den}`
  if (!hasInt) return `${sign}${pat.prefix}${fracText}${pat.suffix}`
  return `${sign}${pat.prefix}${formatInt(intVal, pat.intPat)}${pat.sep}${fracText}${pat.suffix}`
}

interface NumberPattern {
  prefix: string
  suffix: string
  intPattern: string
  decPattern: string
  percent: number
  scale: number
  grouping: boolean
  autoMinus: boolean
}

/**
 * 格式段 → 数值占位段（前置/后置字面量、小数位、千分位、百分比、缩进千位）。
 * 不支持的（科学计数法、分数、文本 @）返回 null → 调用方保留原值。
 *
 * 占位段在**掩码串**上定位（字面量位置已挖空）—— 这样「字面量里的数字 / 逗号 / 句点」
 * 不会被误当成数值占位（`"12"0.00` 的 12 是字面量，不是占位段的一部分）。
 */
function parseNumberPattern(section: string, autoMinus: boolean): NumberPattern | null {
  const { text: flat, masked } = flattenFormatSection(section)
  if (/[Ee][+-]/i.test(flat) || flat.includes('/') || flat.includes('@')) return null
  // 掩码位上还留着 E 或「/」= 科学计数法 / 分数格式（字面量里的 E、斜杠已被挖空）→
  // 这类交给专用渲染器；这里解析不了就保留原值，不硬解成普通数字
  if (/[Ee]/.test(masked) || masked.includes('/')) return null

  // 扫出数值占位段：数字槽（#0?）、逗号（千分位或缩放）、小数点
  const start = masked.search(/[#0?]/)
  if (start < 0) return null
  let end = start
  let seenDot = false
  while (end < masked.length) {
    const ch = masked[end]
    if (ch === '#' || ch === '0' || ch === '?') {
      end++
      continue
    }
    if (ch === ',') {
      end++
      continue
    }
    if (ch === '.' && !seenDot) {
      seenDot = true
      end++
      continue
    }
    break
  }
  const core = masked.slice(start, end)

  // 占位段末尾的逗号 = 缩放逗号（每个逗号除以 1000）；整数位中间的逗号 = 千分位
  let scale = 0
  let body = core
  while (body.endsWith(',')) {
    scale++
    body = body.slice(0, -1)
  }
  const dot = body.indexOf('.')
  const intPattern = dot >= 0 ? body.slice(0, dot) : body
  const decPattern = dot >= 0 ? body.slice(dot + 1) : ''

  const grouping = intPattern.includes(',')
  if (!/[#0?]/.test(intPattern + decPattern)) return null
  return {
    prefix: flat.slice(0, start),
    suffix: flat.slice(end),
    intPattern,
    decPattern,
    percent: (masked.match(/%/g) ?? []).length,
    scale,
    grouping,
    autoMinus
  }
}

/** 千分位分组（1234567 → 1,234,567） */
function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * 整数位按占位槽渲染（照搬 Excel 的槽位语义）：
 *   - 数字右对齐填进最右边的槽；槽位不够就把数字原样多出来（不截断）；
 *   - 空着的槽：`0` 槽显示 0、`#` 槽不显示、`?` 槽显示空格。
 * `zeroValue` 为真时，整数位的 0 不占 `?` 槽 —— Excel 会计格式零段
 * `_($* "-"??_)` 就是靠这个只出横线、不出「0」。
 */
function renderIntSlots(intPattern: string, digits: string, grouping: boolean, zeroValue: boolean): string {
  const slots = [...intPattern].filter((c) => c === '#' || c === '0' || c === '?')
  const effective = zeroValue && digits === '0' && !intPattern.includes('0') ? '' : digits
  const grouped = grouping && effective.length > 3 ? groupThousands(effective) : effective
  if (slots.length === 0 || effective.length > slots.length) return grouped
  const offset = slots.length - effective.length
  let out = ''
  let gi = 0
  for (let i = 0; i < slots.length; i++) {
    if (i < offset) {
      out += slots[i] === '0' ? '0' : slots[i] === '?' ? ' ' : ''
      continue
    }
    while (gi < grouped.length && grouped[gi] === ',') {
      out += ','
      gi++
    }
    out += grouped[gi] ?? ''
    gi++
  }
  return out
}

/** 按数值正负/零选格式段（第 1/2/3 段；没有对应段时退回第 1 段） */
function pickFormatSection(code: string, num: number): string {
  const sections = splitFormatSections(code)
  if (num < 0) return sections.length >= 2 ? sections[1] ?? '' : sections[0] ?? ''
  if (num === 0) return sections.length >= 3 ? sections[2] ?? '' : sections[0] ?? ''
  return sections[0] ?? ''
}

/** 数字格式码 → 显示文本（0.00 / #,##0 / 0% / 货币 → 照搬 Excel；不支持则 null） */
function renderNumberCode(num: number, code: string): string | null {
  const sections = splitFormatSections(code)
  const section = pickFormatSection(code, num)
  let value = num
  let autoMinus = false
  if (num < 0) {
    value = Math.abs(num)
    autoMinus = sections.length < 2
  }
  // 科学计数法 / 分数：先走专用渲染器，解析不了才落到普通数字
  const sci = renderScientific(value, section, autoMinus)
  if (sci !== null) return sci
  const frac = renderFraction(value, section, autoMinus)
  if (frac !== null) return frac

  const pattern = parseNumberPattern(section, autoMinus)
  if (!pattern) return null

  value = (value / Math.pow(1000, pattern.scale)) * Math.pow(100, pattern.percent)
  const decimals = pattern.decPattern.length
  const fixed = value.toFixed(decimals)
  let intPart = fixed.split('.')[0] ?? ''
  let fracPart = decimals > 0 ? fixed.split('.')[1] ?? '' : ''

  // 可选小数位：`#` 去掉尾零，`?` 去掉后补空格
  fracPart = trimDecSlots(fracPart, pattern.decPattern)

  // 整数位：0 槽补零 / ? 槽补空格 / # 槽不显示；数字右对齐填槽
  intPart = renderIntSlots(pattern.intPattern, intPart, pattern.grouping, value === 0)

  const body = fracPart ? `${intPart}.${fracPart}` : intPart
  return `${pattern.autoMinus ? '-' : ''}${pattern.prefix}${body}${pattern.suffix}`
}

/** 数值单元格：按样式格式码渲染；识别不了就保留原值 */
function renderNumericCell(raw: string, code: string, date1904: boolean): string {
  const num = Number(raw)
  if (!Number.isFinite(num)) return raw
  const dateTokens = isDateFormat(code)
  if (dateTokens) {
    const parts = excelSerialToParts(num, date1904)
    return parts ? renderDateCode(num, parts, dateTokens) : raw
  }
  return renderNumberCode(num, code) ?? raw
}

/**
 * 文本单元格 → 显示文本：格式码里 `@` 前后的字面量要显示出来（`"¥"@` → `¥abc`）。
 * Excel 的文本占位符 `@` 本身不产出内容，只把两侧的字面量夹住文本；
 * 没有**结构** `@` 的格式段（纯数字格式）对文本不生效 —— 文本原样输出。
 */
function renderTextCell(value: string, code: string): string {
  const sections = splitFormatSections(code)
  // Excel 的文本格式有 4 段（正 / 负 / 零 / 文本）；不足 4 段时文本用第 1 段
  const section = sections.length >= 4 ? sections[3] ?? '' : sections[0] ?? ''
  const { text, masked } = flattenFormatSection(section)
  const at = masked.indexOf('@')
  if (at < 0) return value
  return `${text.slice(0, at)}${value}${text.slice(at + 1)}`
}

/** 单元格样式索引 → 格式码（null = General / 未识别） */
function resolveFormatCode(styles: XlsxStyles, styleIdx: number): string | null {
  const numFmtId = styles.cellXfFmtIds[styleIdx] ?? 0
  const code = styles.numFmtCodes.get(numFmtId) ?? BUILTIN_NUM_FMT_CODES[numFmtId]
  if (code === undefined || code === 'General') return null
  return code
}

/** Excel 序列号 → 日历字段 */
interface SerialParts {
  y: number
  mo: number
  d: number
  hh: number
  mi: number
  ss: number
}

const MS_PER_DAY = 86_400_000

/**
 * Excel 序列号 → 日期。
 *   - 1900 历元（默认）：1899-12-31 + 天数；Excel 塞了个不存在的 1900-02-29，所以号 ≥ 61 要减 1 天；
 *   - 1904 历元（workbookPr@date1904="1"）：1904-01-01 + 天数（号 0 = 1904-01-01）；
 *   - 号 60 在 1900 历元里就是那个假的 1900-02-29 → 按字面输出。
 */
function excelSerialToParts(serial: number, date1904: boolean): SerialParts | null {
  if (!Number.isFinite(serial)) return null
  const whole = Math.floor(serial)
  let totalSec = Math.round((serial - whole) * 86_400)
  let dayShift = 0
  if (totalSec >= 86_400) {
    totalSec -= 86_400
    dayShift = 1
  }
  const hh = Math.floor(totalSec / 3600)
  const mi = Math.floor((totalSec % 3600) / 60)
  const ss = totalSec % 60

  if (!date1904 && whole === 60) return { y: 1900, mo: 2, d: 29, hh, mi, ss }

  const base = date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 31)
  const days = (date1904 ? whole : whole < 60 ? whole : whole - 1) + dayShift
  const dt = new Date(base + days * MS_PER_DAY)
  return {
    y: dt.getUTCFullYear(),
    mo: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
    hh,
    mi,
    ss
  }
}

/**
 * 一个工作表的行 → 单元格文本（按列号定位，缺的列补空；有颜色时文本后附 `[颜色:…]`）。
 * 三趟：①解析全部单元格 → ②按整段范围算区间级条件格式的命中集合 → ③逐格套颜色后拼行。
 */
/* ---------------------- XLSX 超链接 / 批注 ---------------------- */

/** 一个 ref 展开成单元格时能覆盖的格数上限（区间过大直接放弃，防爆） */
const MAX_LINK_CELLS = 4096

/** ref（`A1` / `A1:B2` / `A1 B2`）覆盖的单元格键（`行:列`） */
function xlsxRefCellKeys(ref: string): string[] {
  const out: string[] = []
  for (const range of parseSqref(ref)) {
    const count = (range.r2 - range.r1 + 1) * (range.c2 - range.c1 + 1)
    if (count > MAX_LINK_CELLS) continue
    for (let r = range.r1; r <= range.r2; r++) {
      for (let c = range.c1; c <= range.c2; c++) out.push(cfCellKey(r, c))
    }
  }
  return out
}

/**
 * 工作表里的 `<hyperlinks>` → 单元格键 → 目标。
 * 外部链接（http: / mailto: …）原样保留；内部链接用 `location`（如 `Sheet2!A1`）。
 */
function parseXlsxHyperlinks(sheetXml: string, rels: Map<string, string>): Map<string, string> {
  const map = new Map<string, string>()
  for (const m of sheetXml.matchAll(/<hyperlink\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    const ref = /\bref="([^"]*)"/.exec(attrs)?.[1]
    if (!ref) continue
    const rid = /\br:id="([^"]*)"/.exec(attrs)?.[1]
    const location = /\blocation="([^"]*)"/.exec(attrs)?.[1]
    let target = rid ? rels.get(rid) : undefined
    if (target && !isExternalTarget(target)) target = resolveRelTarget('xl/worksheets', target)
    if (!target && location) target = decodeXmlEntities(location)
    if (!target) continue
    for (const key of xlsxRefCellKeys(ref)) map.set(key, target)
  }
  return map
}

/** comments.xml → 单元格 ref → 批注列表（作者 + 正文；正文多段用空格连） */
function parseXlsxComments(xml: string): Map<string, Array<{ author: string; text: string }>> {
  const map = new Map<string, Array<{ author: string; text: string }>>()
  if (!xml) return map
  const authors: string[] = []
  for (const m of xml.matchAll(/<author>([\s\S]*?)<\/author>/g)) {
    authors.push(decodeXmlEntities(m[1] ?? ''))
  }
  for (const m of xml.matchAll(/<comment\b([^>]*)>([\s\S]*?)<\/comment>/g)) {
    const attrs = m[1] ?? ''
    const ref = /\bref="([^"]*)"/.exec(attrs)?.[1]
    if (!ref) continue
    const authorId = Number(/\bauthorId="(\d+)"/.exec(attrs)?.[1] ?? '0')
    const author = authors[authorId] ?? ''
    const textXml = /<text\b[^>]*>([\s\S]*?)<\/text>/.exec(m[2] ?? '')?.[1] ?? ''
    const texts = (body: string): string =>
      [...body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)]
        .map((t) => decodeXmlEntities(t[1] ?? ''))
        .join('')
    const paras: string[] = []
    for (const p of textXml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
      const t = texts(p[1] ?? '')
      if (t) paras.push(t)
    }
    const text = paras.length > 0 ? paras.join(' ') : texts(textXml)
    if (!text) continue
    const list = map.get(ref) ?? []
    list.push({ author, text })
    map.set(ref, list)
  }
  return map
}

/**
 * workbook.xml definedNames → 置顶行 `[定义名称] 销售额 → 数据!$A$1:$A$10 …`（工作表级名标作用域；无则 ''）
 *
 * `hidden="1"` 的是 Excel 自己维护的隐式名（`_FilterDatabase` 之类），对读者没有信息量 → 不进这一行。
 */
function parseXlsxDefinedNames(workbook: string, sheetNames: string[]): string {
  const items: string[] = []
  for (const m of workbook.matchAll(/<definedName\b([^>]*?)>([\s\S]*?)<\/definedName>/g)) {
    const attrs = m[1] ?? ''
    if (/\bhidden="(?:1|true)"/i.test(attrs)) continue
    const name = decodeXmlEntities(/\bname="([^"]*)"/.exec(attrs)?.[1] ?? '')
      .trim()
      .replace(/^_xlnm\./, '')
    const value = decodeXmlEntities((m[2] ?? '').replace(/<[^>]*>/g, '')).trim()
    if (!name || !value) continue
    const local = /\blocalSheetId="(\d+)"/.exec(attrs)?.[1]
    // localSheetId 是 `<sheets>` 里的 0 起下标；越界不标（不猜）
    const scope =
      local !== undefined && Number(local) < sheetNames.length
        ? ` (工作表「${sheetNames[Number(local)]}」)`
        : ''
    items.push(`${name}${scope} → ${value}`)
  }
  return items.length === 0 ? '' : `[定义名称] ${items.join(' · ')}`
}

/** definedName 的值里逗号可能落在带引号的表名内（'A,B'!$A$1）→ 按引号外切分 */
function splitXlsxDefinedValue(value: string): string[] {
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (const ch of value) {
    if (ch === "'") quoted = !quoted
    if (ch === ',' && !quoted) {
      out.push(cur)
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}

/** definedName 值里表名的单引号去掉（'PRINT'!$A$1 → PRINT!$A$1） */
function stripXlsxSheetQuotes(value: string): string {
  return value.replace(/'([^']+)'!/g, '$1!')
}

/**
 * `_xlnm.Print_Area` / `_xlnm.Print_Titles` → `[打印区域] …` / `[打印标题] 行标题=… · 列标题=…`
 *
 * Print_Titles 的值是逗号分隔的若干段：`$1:$1` 这种纯数字段是重复行，`$A:$A` 是重复列。
 * 多个工作表各自有打印区域时按 ` · ` 并排（localSheetId 不在这条口径里）。
 */
function parseXlsxPrintNames(workbook: string): string[] {
  const areas: string[] = []
  const rowTitles: string[] = []
  const colTitles: string[] = []
  const otherTitles: string[] = []
  for (const m of workbook.matchAll(/<definedName\b([^>]*?)>([\s\S]*?)<\/definedName>/g)) {
    const name = decodeXmlEntities(/\bname="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? '').trim()
    const value = stripXlsxSheetQuotes(
      decodeXmlEntities((m[2] ?? '').replace(/<[^>]*>/g, '')).trim()
    )
    if (!value) continue
    if (name === '_xlnm.Print_Area') {
      areas.push(value)
      continue
    }
    if (name !== '_xlnm.Print_Titles') continue
    for (const seg of splitXlsxDefinedValue(value)) {
      const ref = seg.includes('!') ? seg.slice(seg.lastIndexOf('!') + 1) : seg
      if (/^\$?\d+:\$?\d+$/.test(ref)) rowTitles.push(seg)
      else if (/^\$?[A-Z]+:\$?[A-Z]+$/i.test(ref)) colTitles.push(seg)
      else otherTitles.push(seg)
    }
  }
  const lines: string[] = []
  if (areas.length > 0) lines.push(`[打印区域] ${areas.join(' · ')}`)
  const titleParts: string[] = []
  if (rowTitles.length > 0) titleParts.push(`行标题=${rowTitles.join(',')}`)
  if (colTitles.length > 0) titleParts.push(`列标题=${colTitles.join(',')}`)
  if (titleParts.length === 0 && otherTitles.length > 0) titleParts.push(otherTitles.join(','))
  if (titleParts.length > 0) lines.push(`[打印标题] ${titleParts.join(' · ')}`)
  return lines
}

/** 数据校验类型 / 操作符的中文译名（认不出原样显示） */
const DATAVAL_TYPE_TEXT: Record<string, string> = {
  whole: '整数',
  decimal: '小数',
  textLength: '文本长度',
  date: '日期',
  time: '时间',
  list: '列表',
  custom: '自定义公式'
}
const DATAVAL_OPERATOR_TEXT: Record<string, string> = {
  between: '介于',
  notBetween: '不介于',
  equal: '等于',
  notEqual: '不等于',
  greaterThan: '大于',
  lessThan: '小于',
  greaterThanOrEqual: '大于等于',
  lessThanOrEqual: '小于等于'
}

/** worksheet 的 dataValidations → 表末行 `[数据校验] 范围: 描述`（空单元格不跟格关联；无则 ''） */
function parseXlsxDataValidations(sheetXml: string): string {
  const block = /<dataValidations\b[^>]*>([\s\S]*?)<\/dataValidations>/.exec(sheetXml)?.[1] ?? ''
  const items: string[] = []
  for (const m of block.matchAll(/<dataValidation\b([^>]*?)(\/>|>([\s\S]*?)<\/dataValidation>)/g)) {
    const attrs = m[1] ?? ''
    const inner = m[3] ?? ''
    const type = /\btype="([^"]*)"/.exec(attrs)?.[1] ?? ''
    if (type === '' || type === 'none' || type === 'any') continue
    const sqref = /\bsqref="([^"]*)"/.exec(attrs)?.[1]?.trim() ?? ''
    if (!sqref) continue
    const formula = (name: string): string =>
      decodeXmlEntities(
        new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`).exec(inner)?.[1] ?? ''
      ).trim()
    let desc: string
    if (type === 'list') {
      const f1 = formula('formula1')
      // `"a,b,c"` 是字面选项；否则是引用区域 → 原样显示公式
      desc = `列表(${/^".*"$/.test(f1) ? f1.slice(1, -1) : f1})`
    } else if (type === 'custom') {
      desc = `自定义公式(${formula('formula1')})`
    } else {
      const typeText = DATAVAL_TYPE_TEXT[type] ?? type
      const op = /\boperator="([^"]*)"/.exec(attrs)?.[1] ?? 'between'
      const opText = DATAVAL_OPERATOR_TEXT[op] ?? op
      const f1 = formula('formula1')
      const f2 = formula('formula2')
      const rangeLike = op === 'between' || op === 'notBetween'
      desc = rangeLike && f2 ? `${typeText} ${opText} ${f1}~${f2}` : `${typeText} ${opText} ${f1}`
    }
    items.push(`${sqref}: ${desc}`)
  }
  return items.length === 0 ? '' : `[数据校验] ${items.join(' · ')}`
}

/** tables/tableN.xml → 一条表格对象 `名字 (区间)`（无名字返 ''；name 是显示名，displayName 兜底） */
function parseXlsxTableLine(tableXml: string): string {
  const attrs = /<table\b([^>]*)>/.exec(tableXml)?.[1] ?? ''
  if (!attrs) return ''
  const pick = (name: string): string =>
    decodeXmlEntities(new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1] ?? '').trim()
  const name = pick('name') || pick('displayName')
  if (!name) return ''
  const ref = pick('ref')
  // 表头列名（tableColumns）：ListObject 的列名是不可再生信息（表里看到的只是数据行）
  const cols: string[] = []
  for (const m of tableXml.matchAll(/<tableColumn\b([^>]*?)\/?>/g)) {
    const colName = decodeXmlEntities(/\bname="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? '').trim()
    if (colName) cols.push(colName)
    if (cols.length >= MAX_XLSX_TABLE_COLS) break
  }
  const colPart = cols.length > 0 ? ` · 列 ${cols.join('|')}` : ''
  return ref ? `${name} (${ref})${colPart}` : `${name}${colPart}`
}

/**
 * tables/tableN.xml 的表对象属性 → `[表格属性] 样式 TableStyleMedium2 · 表内筛选 A1:C10 · 表头1行`
 *
 * - `tableStyleInfo@name` 是套用的表样式（数据行本身看不出用的是哪种样式）；
 * - `autoFilter@ref` 是**表内**筛选范围（与工作表级 `[视图] 自动筛选` 不是一回事）；
 * - `headerRowCount` 缺省按 Excel 语义当 1 行。
 */
function parseXlsxTablePropsLine(tableXml: string): string {
  const openAttrs = /<table\b([^>]*)>/.exec(tableXml)?.[1] ?? ''
  const parts: string[] = []
  const style = decodeXmlEntities(
    /<tableStyleInfo\b[^>]*?\bname="([^"]*)"/.exec(tableXml)?.[1] ?? ''
  ).trim()
  if (style) parts.push(`样式 ${style}`)
  const afAttrs = /<autoFilter\b([^>]*?)\/?>/.exec(tableXml)?.[1] ?? ''
  const afRef = /\bref="([^"]*)"/.exec(afAttrs)?.[1] ?? ''
  if (afRef) parts.push(`表内筛选 ${afRef}`)
  const headerCount = /\bheaderRowCount="(\d+)"/.exec(openAttrs)?.[1] ?? '1'
  if (headerCount !== '0') parts.push(`表头${headerCount}行`)
  const totals = Number(/\btotalsRowCount="(\d+)"/.exec(openAttrs)?.[1] ?? '0')
  if (Number.isFinite(totals) && totals > 0) parts.push(`汇总${totals}行`)
  return parts.length > 0 ? `[表格属性] ${parts.join(' · ')}` : ''
}

/** xl/persons/person.xml → personId → 显示名 */
function parseXlsxPersons(xml: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const m of xml.matchAll(/<person\b([^>]*?)(\/>|>[\s\S]*?<\/person>)/g)) {
    const id = /\bid="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? ''
    const displayName = decodeXmlEntities(
      /\bdisplayName="([^"]*)"/.exec(m[1] ?? '')?.[1] ?? ''
    ).trim()
    if (id && displayName) map.set(id, displayName)
  }
  return map
}

/** 线程批注决议态译名（未知的态不标，不猜） */
const THREAD_STATE_TEXT: Record<string, string> = { resolved: '已解决', accepted: '已接受' }

/**
 * threadedComments 部件 → 单元格键 → 批注标记（回复摊平挂根、按文档顺序；父未知 → 独立批注；成环 seen 兜底）。
 * 作者经 person.xml 的 personId→displayName 解析；resolutionState 认得出才标注。
 */
function parseXlsxThreadedComments(
  xml: string,
  persons: Map<string, string>
): Map<string, string> {
  const map = new Map<string, string>()
  if (!xml) return map
  interface ThreadNode {
    id: string
    parentId: string
    ref: string
    author: string
    text: string
    state: string
  }
  const nodes: ThreadNode[] = []
  for (const m of xml.matchAll(/<threadedComment\b([^>]*?)>([\s\S]*?)<\/threadedComment>/g)) {
    const attrs = m[1] ?? ''
    const pick = (name: string): string =>
      decodeXmlEntities(
        new RegExp(`(?:[\\w.-]+:)?${name}="([^"]*)"`).exec(attrs)?.[1] ?? ''
      ).trim()
    const ref = pick('ref')
    const text = decodeXmlEntities((m[2] ?? '').replace(/<[^>]*>/g, '')).trim()
    if (!ref || !text) continue
    nodes.push({
      id: pick('id'),
      parentId: pick('parentId'),
      ref,
      author: persons.get(pick('personId')) ?? '',
      text,
      state: THREAD_STATE_TEXT[/\bresolutionState="([^"]*)"/.exec(attrs)?.[1] ?? ''] ?? ''
    })
  }
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const findRoot = (start: ThreadNode): ThreadNode | null => {
    let cur = start
    const seen = new Set([start.id])
    while (cur.parentId) {
      const parent = byId.get(cur.parentId)
      if (!parent || seen.has(parent.id)) return null
      seen.add(parent.id)
      cur = parent
    }
    return cur
  }
  const repliesOf = new Map<string, ThreadNode[]>()
  const replyIds = new Set<string>()
  for (const n of nodes) {
    if (!n.parentId) continue
    const root = findRoot(n)
    if (!root || root === n) continue
    const list = repliesOf.get(root.id) ?? []
    list.push(n)
    repliesOf.set(root.id, list)
    replyIds.add(n.id)
  }
  for (const n of nodes) {
    if (replyIds.has(n.id)) continue
    const head = n.state ? `[批注(${n.author})(${n.state}): ${n.text}]` : `[批注(${n.author}): ${n.text}]`
    const parts = [head]
    for (const r of repliesOf.get(n.id) ?? []) parts.push(`[回复(${r.author}): ${r.text}]`)
    const marker = parts.join(' ')
    for (const key of xlsxRefCellKeys(n.ref)) {
      const prev = map.get(key)
      map.set(key, prev ? `${prev} ${marker}` : marker)
    }
  }
  return map
}

/** 单元格键 → 链接 / 批注 / 线程批注标记文本（`[链接: …] [批注(作者): …]`） */
function xlsxCellExtras(
  links: Map<string, string>,
  comments: Map<string, Array<{ author: string; text: string }>>,
  threaded: Map<string, string>
): Map<string, string> {
  const map = new Map<string, string>()
  const add = (key: string, marker: string): void => {
    const prev = map.get(key)
    map.set(key, prev ? `${prev} ${marker}` : marker)
  }
  for (const [key, target] of links) add(key, `[链接: ${target}]`)
  for (const [ref, list] of comments) {
    const marker = list.map((c) => `[批注(${c.author}): ${c.text}]`).join(' ')
    if (!marker) continue
    for (const key of xlsxRefCellKeys(ref)) add(key, marker)
  }
  for (const [key, marker] of threaded) add(key, marker)
  return map
}

function parseXlsxSheet(
  xml: string,
  shared: string[],
  styles: XlsxStyles,
  date1904: boolean,
  extras: Map<string, string>,
  cellMap?: Map<string, string>,
  sharedRich?: Map<number, string>
): string[] {
  interface Cell {
    row: number
    col: number
    value: string
    num: number | null
    sectionColor: string | null
    styleIdx: number
    font: string | null
    fill: string | null
    /** 单元格公式体（共享公式的 follower 已回填 master 的公式体） */
    formula: string
    /** `<f t="…">`：array / shared（普通公式为空） */
    formulaKind: string
    /** `<f ref="…">`：数组公式溢出范围 / 共享公式归属范围 */
    formulaRef: string
    /** 公式的 si（共享公式分组号） */
    formulaSi: string
    /** 本格是共享公式的 follower（公式体继承自 master） */
    sharedFollower: boolean
    /** sharedStrings 里的富文本分段描述（无则为 ''） */
    rich: string
  }
  const rows: Array<{ row: number; cells: Cell[] }> = []
  /** 全部单元格（含空值）—— 区间级规则按范围取数时用 */
  const allCells: Cell[] = []
  const fmtCache = new Map<number, string | null>()
  const fmtOf = (styleIdx: number): string | null => {
    if (!fmtCache.has(styleIdx)) fmtCache.set(styleIdx, resolveFormatCode(styles, styleIdx))
    return fmtCache.get(styleIdx) ?? null
  }
  const cfRules = parseConditionalFormatting(xml)

  let autoRow = 0
  for (const rm of xml.matchAll(/<row(?:\s[^>]*)?\/>|<row(?:\s[^>]*)?>([\s\S]*?)<\/row>/g)) {
    const tag = rm[0]
    const explicitRow = Number(/\br="(\d+)"/.exec(tag)?.[1] ?? 0)
    const rowNo = explicitRow > 0 ? explicitRow : autoRow + 1
    autoRow = rowNo
    const inner = rm[1] ?? ''
    const cells: Cell[] = []
    let autoCol = 0
    for (const cm of inner.matchAll(/<c\s[^>]*\/>|<c\s[^>]*>([\s\S]*?)<\/c>/g)) {
      const cellTag = cm[0]
      const cellInner = cm[1] ?? ''
      const ref = /\br="([A-Z]+\d+)"/.exec(cellTag)?.[1]
      const type = /\bt="([^"]*)"/.exec(cellTag)?.[1] ?? 'n'
      const styleIdx = Number(/\bs="(\d+)"/.exec(cellTag)?.[1] ?? '0')
      const col = ref ? colFromRef(ref) : autoCol
      autoCol = col + 1

      let value = ''
      let num: number | null = null
      let sectionColor: string | null = null
      let rich = ''
      if (type === 's') {
        const idx = Number(cellRawValue(cellInner))
        value = shared[idx] ?? ''
        rich = sharedRich?.get(idx) ?? ''
      } else if (type === 'inlineStr') {
        const is = /<is(?:\s[^>]*)?>([\s\S]*?)<\/is>/.exec(cellInner)?.[1] ?? ''
        for (const t of is.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) value += decodeXmlEntities(t[1])
      } else if (type === 'b') {
        value = cellRawValue(cellInner) === '1' ? 'TRUE' : 'FALSE'
      } else {
        value = cellRawValue(cellInner)
        // 数值单元格按样式格式码渲染（日期还原 / 0.00 / 千分位 / 百分比…）
        if (type === 'n' && value.trim() !== '') {
          const parsed = Number(value)
          if (Number.isFinite(parsed)) num = parsed
          const code = fmtOf(styleIdx)
          if (code) {
            value = renderNumericCell(value, code, date1904)
            if (num !== null) sectionColor = sectionColorName(pickFormatSection(code, num))
          }
        }
      }
      // 文本单元格：格式码里 @ 前后的字面量要显示（`"¥"@` → `¥abc`）；颜色在第 4 个格式段
      if (sectionColor === null && (type === 's' || type === 'inlineStr' || type === 'str')) {
        const code = fmtOf(styleIdx)
        if (code) {
          value = renderTextCell(value, code)
          const sections = splitFormatSections(code)
          if (sections.length >= 4) sectionColor = sectionColorName(sections[3] ?? '')
        }
      }

      // 单元格文本索引（图表系列名兜底：strRef 无缓存值时按公式回查这张表）
      if (cellMap && value !== '') cellMap.set(ref ?? `${colLetters(col)}${rowNo}`, value)

      // 公式：`<f>` 的体（普通 / 数组公式直接取；共享公式 follower 只有 si，靠 master 回填）
      const fEl = /<f\b([^>]*?)(\/>|>([\s\S]*?)<\/f>)/.exec(cellInner)
      const fBody = fEl?.[3] ?? ''
      const cell: Cell = {
        row: rowNo,
        col,
        value,
        num,
        sectionColor,
        styleIdx,
        font: null,
        fill: null,
        formula: fBody.trim() === '' ? '' : decodeXmlEntities(fBody).trim(),
        formulaSi: /\bsi="(\d+)"/.exec(fEl?.[1] ?? '')?.[1] ?? '',
        formulaKind: /\bt="([^"]*)"/.exec(fEl?.[1] ?? '')?.[1] ?? '',
        formulaRef: /\bref="([^"]*)"/.exec(fEl?.[1] ?? '')?.[1] ?? '',
        sharedFollower: false,
        rich
      }
      cells.push(cell)
      allCells.push(cell)
    }
    rows.push({ row: rowNo, cells })
  }

  // 共享公式：follower 只有 si 没有公式体 → 按 si 找回 master 的公式体（不做相对引用重写）
  const sharedMasters = new Map<string, string>()
  for (const cell of allCells) {
    if (cell.formula !== '' && cell.formulaSi !== '') sharedMasters.set(cell.formulaSi, cell.formula)
  }
  for (const cell of allCells) {
    if (cell.formula === '' && cell.formulaSi !== '') {
      const master = sharedMasters.get(cell.formulaSi)
      if (master) {
        cell.formula = master
        cell.sharedFollower = true
      }
    }
  }

  // 区间级规则（top10 / aboveAverage / 重复值 / 唯一值）要先拿整段范围的数据才能判定
  const rangeMatches = rangeLevelCfMatches(cfRules, allCells)
  for (const r of rows) {
    for (const cell of r.cells) {
      if (cell.value === '') continue
      // 优先级：条件格式 > 格式段颜色 > 静态字体色；底色来自条件格式或静态填充
      const cf = conditionalColors(cfRules, styles, cell.row, cell.col, cell.value, cell.num, rangeMatches)
      const staticColors = staticCellColors(styles, cell.styleIdx)
      cell.font = cf.font ?? cell.sectionColor ?? staticColors.font
      cell.fill = cf.fill ?? staticColors.fill
    }
  }

  const out: string[] = []
  for (const r of rows.sort((a, b) => a.row - b.row)) {
    const filled = r.cells
      .filter((c) => c.value !== '' || c.formula !== '' || extras.has(cfCellKey(c.row, c.col)))
      .sort((a, b) => a.col - b.col)
    if (filled.length === 0) continue
    const parts: string[] = []
    let expect = filled[0].col
    for (const c of filled) {
      while (expect < c.col) {
        parts.push('')
        expect++
      }
      const extra = extras.get(cfCellKey(c.row, c.col)) ?? ''
      // 顺序：值 → 公式 → 链接 / 批注 → 颜色标记（颜色恒在最末）
      const markers: string[] = []
      if (c.formula !== '') {
        // t="array" 带溢出范围、t="shared" 的 master 带归属范围 → 标注出来（follower 没有 ref，维持旧输出）
        const rangeTail =
          c.formulaKind === 'array'
            ? `(数组${c.formulaRef ? `→${c.formulaRef}` : ''})`
            : c.formulaKind === 'shared' && c.formulaRef
              ? `(共享→${c.formulaRef})`
              : ''
        markers.push(`[公式: ${c.sharedFollower ? `共享 ${c.formula}` : c.formula}${rangeTail}]`)
      }
      if (c.rich) markers.push(`[富文本: ${c.rich}]`)
      if (extra) markers.push(extra)
      const text = [c.value, ...markers].filter((s) => s !== '').join(' ')
      parts.push(text + colorMarker(c.font, c.fill))
      expect = c.col + 1
    }
    while (parts.length > 0 && parts[parts.length - 1] === '') parts.pop()
    out.push(parts.join(' | '))
  }
  return out
}

/** 首表矩阵上限（C61 · Y2）：数据行 / 列数 / 单格字符数，超限截断并置 truncated */
const MAX_SHEET_ROWS = 5000
const MAX_SHEET_COLS = 200
const MAX_SHEET_CELL_CHARS = 16384

/** 首表读取结果（C61 · 平台包 SDK readXlsxFirstSheet 契约） */
export interface XlsxFirstSheet {
  sheetName: string
  columns: string[]
  rows: string[][]
  truncated: boolean
}

/**
 * XLSX 工作表 XML → 首行作 columns、其余作 rows 的矩阵（C61 · Y2）。
 * 只复用既有渲染函数出纯值：不带预览的 `[公式:…]` / `[颜色]` / `[批注]` 标记。
 * 空行跳过；列数不足补 `''`；空表返回 `{columns:[], rows:[], truncated}`。
 */
export function parseXlsxSheetMatrix(
  xml: string,
  shared: string[],
  styles: XlsxStyles,
  date1904: boolean
): { columns: string[]; rows: string[][]; truncated: boolean } {
  let truncated = false
  const fmtCache = new Map<number, string | null>()
  const fmtOf = (styleIdx: number): string | null => {
    if (!fmtCache.has(styleIdx)) fmtCache.set(styleIdx, resolveFormatCode(styles, styleIdx))
    return fmtCache.get(styleIdx) ?? null
  }
  const rowList: Array<{ rowNo: number; cells: Map<number, string> }> = []
  let autoRow = 0
  let maxCol = -1
  for (const rm of xml.matchAll(/<row(?:\s[^>]*)?\/>|<row(?:\s[^>]*)?>([\s\S]*?)<\/row>/g)) {
    const tag = rm[0]
    const explicitRow = Number(/\br="(\d+)"/.exec(tag)?.[1] ?? 0)
    const rowNo = explicitRow > 0 ? explicitRow : autoRow + 1
    autoRow = rowNo
    const inner = rm[1] ?? ''
    const cells = new Map<number, string>()
    let autoCol = 0
    for (const cm of inner.matchAll(/<c\s[^>]*\/>|<c\s[^>]*>([\s\S]*?)<\/c>/g)) {
      const cellTag = cm[0]
      const cellInner = cm[1] ?? ''
      const ref = /\br="([A-Z]+\d+)"/.exec(cellTag)?.[1]
      const type = /\bt="([^"]*)"/.exec(cellTag)?.[1] ?? 'n'
      const styleIdx = Number(/\bs="(\d+)"/.exec(cellTag)?.[1] ?? '0')
      const col = ref ? colFromRef(ref) : autoCol
      autoCol = col + 1
      if (col >= MAX_SHEET_COLS) {
        truncated = true
        continue
      }
      let value = ''
      if (type === 's') {
        value = shared[Number(cellRawValue(cellInner))] ?? ''
      } else if (type === 'inlineStr') {
        const is = /<is(?:\s[^>]*)?>([\s\S]*?)<\/is>/.exec(cellInner)?.[1] ?? ''
        for (const t of is.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) value += decodeXmlEntities(t[1])
      } else if (type === 'b') {
        value = cellRawValue(cellInner) === '1' ? 'TRUE' : 'FALSE'
      } else {
        value = cellRawValue(cellInner)
        if (type === 'n' && value.trim() !== '') {
          const code = fmtOf(styleIdx)
          if (code) value = renderNumericCell(value, code, date1904)
        }
      }
      if (type === 's' || type === 'inlineStr' || type === 'str') {
        const code = fmtOf(styleIdx)
        if (code) value = renderTextCell(value, code)
      }
      if (value === '') continue
      if (value.length > MAX_SHEET_CELL_CHARS) {
        value = value.slice(0, MAX_SHEET_CELL_CHARS)
        truncated = true
      }
      cells.set(col, value)
      if (col > maxCol) maxCol = col
    }
    if (cells.size > 0) rowList.push({ rowNo, cells })
  }
  rowList.sort((a, b) => a.rowNo - b.rowNo)
  if (rowList.length > MAX_SHEET_ROWS + 1) {
    rowList.length = MAX_SHEET_ROWS + 1
    truncated = true
  }
  if (rowList.length === 0) return { columns: [], rows: [], truncated }
  const width = maxCol + 1
  const pad = (cells: Map<number, string>): string[] => {
    const arr: string[] = []
    for (let c = 0; c < width; c++) arr.push(cells.get(c) ?? '')
    return arr
  }
  return {
    columns: pad(rowList[0].cells),
    rows: rowList.slice(1).map((r) => pad(r.cells)),
    truncated
  }
}

/**
 * XLSX → 纯文本。
 * 工作表顺序按 `xl/workbook.xml` 的 `<sheets>`（表名在这里），工作表正文在 rels 指向的 worksheet 里。
 * 单元格值分三类：`t="s"` 走 sharedStrings、`t="inlineStr"` 走内联字符串、其余是 `<v>` 里的原始值。
 * 日期还原：单元格 `s="i"` → `xl/styles.xml` 的 cellXfs[i] → numFmtId → 是日期/时间格式就把序列号转成日期。
 */
/**
 * 内嵌工作簿（xlsx 字节流）→ 单元格索引（`Sheet1!B1` → 单元格文本）。
 * 图表的 externalData 指向的就是这种内嵌包：图表里的公式引的是**内嵌表**的单元格。
 */
function embeddedWorkbookIndex(bytes: Uint8Array): Map<string, string> {
  const map = new Map<string, string>()
  let entries: Record<string, Uint8Array>
  try {
    entries = normalizeXlsxEntries(unzipSync(bytes, { filter: (f) => f.originalSize <= MAX_ENTRY_BYTES }))
  } catch {
    return map
  }
  const shared = parseSharedStrings(decodeEntry(entries['xl/sharedStrings.xml']))
  const styles = parseXlsxStyles(decodeEntry(entries['xl/styles.xml']) ?? '')
  const workbook = decodeEntry(entries['xl/workbook.xml']) ?? ''
  const date1904 = /<workbookPr[^>]*\bdate1904="(?:1|true)"/i.test(workbook)
  const rels = parseRels(decodeEntry(entries['xl/_rels/workbook.xml.rels']))
  const sheets: Array<{ name: string; path: string }> = []
  for (const m of workbook.matchAll(/<sheet\s[^>]*\/>/g)) {
    const tag = m[0]
    const name = /\bname="([^"]*)"/.exec(tag)?.[1] ?? ''
    const rId = /\br:id="([^"]*)"/.exec(tag)?.[1]
    const target = rId ? rels.get(rId) : undefined
    if (!target) continue
    sheets.push({ name: decodeXmlEntities(name), path: resolveRelTarget('xl', target) })
  }
  if (sheets.length === 0) {
    for (const p of Object.keys(entries).filter((n) => XLSX_SHEET_RE.test(n)).sort()) {
      sheets.push({ name: p.replace(/^xl\/worksheets\//, '').replace(/\.xml$/, ''), path: p })
    }
  }
  for (const s of sheets) {
    const xml = decodeEntry(entries[s.path]) ?? ''
    if (!xml) continue
    const cellMap = new Map<string, string>()
    parseXlsxSheet(xml, shared, styles, date1904, new Map(), cellMap)
    for (const [ref, value] of cellMap) map.set(`${s.name}!${ref}`, value)
  }
  return map
}

/** 图表 externalData：chart 部件自己的 rels → 内嵌工作簿 → 单元格索引 */
function chartEmbeddedCells(
  chartXml: string,
  chartRelsXml: string,
  entries: Record<string, Uint8Array>
): Map<string, string> {
  const empty = new Map<string, string>()
  const rid = /<(?:[\w.-]+:)?externalData\b[^>]*?\br:id="([^"]*)"/.exec(chartXml)?.[1] ?? ''
  if (!rid) return empty
  const target = parseRels(chartRelsXml).get(rid)
  if (!target || isExternalTarget(target)) return empty
  const bytes = entries[resolveRelTarget('xl/charts', target)]
  if (!bytes) return empty
  return embeddedWorkbookIndex(bytes)
}

/** 内嵌工作簿里的单格回查（图表公式 → 单元格文本） */
function embeddedFormula(index: Map<string, string>, formula: string): string {
  if (index.size === 0) return ''
  const parsed = parseChartFormula(formula)
  if (!parsed) return ''
  return index.get(`${parsed.sheet}!${parsed.ref}`) ?? ''
}

/** 内嵌工作簿里的区间回查（图表公式 → 逐格文本） */
function embeddedRange(index: Map<string, string>, formula: string): string[] {
  if (index.size === 0) return []
  const parsed = parseChartRange(formula)
  if (!parsed) return []
  const out: string[] = []
  for (const ref of expandCellRange(parsed.start, parsed.end)) {
    out.push(index.get(`${parsed.sheet}!${ref}`) ?? '')
  }
  return out
}

/**
 * 工作表里的图表与数据透视表标记。
 *
 * 图表要过两层关系：工作表 → xl/drawings/drawingN.xml → xl/charts/chartN.xml；
 * 数据透视表是一层：工作表 → xl/pivotTables/pivotTableN.xml。
 */
function xlsxSheetGraphics(
  sheetXml: string,
  relEntries: RelEntry[],
  entries: Record<string, Uint8Array>,
  resolveFormula?: (formula: string) => string,
  resolveRange?: (formula: string) => string[]
): string[] {
  const out: string[] = []
  const rels = new Map(relEntries.map((e) => [e.id, e.target]))
  const drawingRel = relEntries.find((e) => e.type.endsWith('/drawing'))
  if (drawingRel && !isExternalTarget(drawingRel.target)) {
    const drawingPath = resolveRelTarget('xl/worksheets', drawingRel.target)
    const drawingXml = decodeEntry(entries[drawingPath]) ?? ''
    const drawingRelsPath = drawingPath.replace(/([^/]+)$/, '_rels/$1.rels')
    const drawingRels = parseRels(decodeEntry(entries[drawingRelsPath]) ?? '')
    const anchorPos = xlsxAnchorPositions(drawingXml)
    for (const m of drawingXml.matchAll(/<(?:[\w.-]+:)?chart\b([^>]*)/g)) {
      const rid = /\br:id="([^"]*)"/.exec(m[1] ?? '')?.[1]
      const target = rid ? drawingRels.get(rid) : undefined
      if (!target || isExternalTarget(target)) continue
      const chartPath = resolveRelTarget('xl/drawings', target)
      const chartXml = decodeEntry(entries[chartPath]) ?? ''
      // 图表的 externalData（内嵌工作簿）：父工作簿回查不到时用它兜底
      const chartRelsPath = chartPath.replace(/([^/]+)$/, '_rels/$1.rels')
      const embedded = chartEmbeddedCells(chartXml, decodeEntry(entries[chartRelsPath]) ?? '', entries)
      const marks = chartMarkerLines(
        chartXml,
        (formula: string): string =>
          (resolveFormula ? resolveFormula(formula) : '') || embeddedFormula(embedded, formula),
        (formula: string): string[] => {
          const parent = resolveRange ? resolveRange(formula) : []
          if (parent.some((v) => v !== '')) return parent
          const fromEmbedded = embeddedRange(embedded, formula)
          // 内嵌表也查不到时保留父工作簿的结果（点数结构不变，旧输出逐字一致）
          return fromEmbedded.length > 0 ? fromEmbedded : parent
        }
      )
      if (marks.length > 0) {
        // 图表挂在工作表的哪个位置（xl/drawings 里的 twoCellAnchor）
        const pos = anchorPos.get(rid ?? '')
        if (pos) marks[0] += ` · 位置: ${pos}`
        out.push(...marks)
      }
    }
  }
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?pivotTablePart\b([^>]*)/g)) {
    const rid = /\br:id="([^"]*)"/.exec(m[1] ?? '')?.[1]
    const target = rid ? rels.get(rid) : undefined
    if (!target || isExternalTarget(target)) continue
    const mark = pivotTableMarker(decodeEntry(entries[resolveRelTarget('xl/worksheets', target)]) ?? '')
    if (mark) out.push(mark)
  }
  return out
}

/**
 * 工作簿外部链接表：`<externalReferences>` 里的**次序**就是公式里 `[1] [2] …` 的编号。
 * 逐条走：reference 的 r:id → workbook rels 找部件 → 部件里的 sheetNames →
 * 部件自己的 rels 里 externalLinkPath 的 Target（完整路径 / URL）。
 * 输出 `[外部链接] [1] Sheet1 → 路径 · [2] …`；部件或路径解析不出就跳过该条（不猜）。
 */
function parseXlsxExternalLinks(
  workbook: string,
  rels: Map<string, string>,
  entries: Record<string, Uint8Array>
): string {
  const items: string[] = []
  let idx = 0
  for (const m of workbook.matchAll(/<(?:[\w.-]+:)?externalReference\b([^>]*?)\/?>/g)) {
    idx++
    const rid = /\br:id="([^"]*)"/.exec(m[1] ?? '')?.[1]
    const target = rid ? rels.get(rid) : undefined
    if (!target || isExternalTarget(target)) continue
    const partPath = resolveRelTarget('xl', target)
    const xml = decodeEntry(entries[partPath]) ?? ''
    if (!xml) continue
    const sheetNames: string[] = []
    for (const s of xml.matchAll(/<(?:[\w.-]+:)?sheetName\b[^>]*?\bval="([^"]*)"/g)) {
      sheetNames.push(decodeXmlEntities(s[1] ?? ''))
    }
    const relsPath = partPath.replace(/([^/]+)$/, '_rels/$1.rels')
    let path = ''
    for (const e of parseRelEntries(decodeEntry(entries[relsPath]) ?? '')) {
      if (e.type.endsWith('/externalLinkPath')) {
        path = decodeXmlEntities(e.target)
        break
      }
    }
    if (!path) continue
    const cached = xlsxExtLinkCached(xml)
    items.push(
      `[${idx}]${sheetNames.length > 0 ? ` ${sheetNames.join(', ')}` : ''} → ${path}${cached ? ` (缓存值: ${cached})` : ''}`
    )
  }
  return items.length > 0 ? `[外部链接] ${items.join(' · ')}` : ''
}

/** 外部链接部件里缓存下来的值（externalBook/sheetDataSet）：`A1=100, B1=200` */
function xlsxExtLinkCached(xml: string): string {
  const ds = xmlElements(xml, 'sheetDataSet')[0]
  if (!ds) return ''
  const items: string[] = []
  for (const cell of xmlElements(ds.body, 'cell')) {
    const ref = /\br="([^"]*)"/.exec(cell.open)?.[1] ?? ''
    const v = firstXmlText(xmlElements(cell.body, 'v'))
    if (!ref || !v) continue
    items.push(`${ref}=${v}`)
    if (items.length >= MAX_EXT_LINK_CACHE) break
  }
  return items.join(', ')
}

/** 合并单元格区域上报上限（超出只报总数） */
const MAX_MERGE_RANGES = 30

/** 行列尺寸 / 视图 / 保护规则每类最多上报多少项（超出只报已取的） */
const MAX_XLSX_GEOMETRY = 30
/** 最多输出多少个隐藏行/列 */
const MAX_XLSX_HIDDEN = 50
/** 最多读多少个内嵌图片部件（防畸形工作簿塞一堆图） */
const MAX_XLSX_MEDIA = 60
/** 最多输出多少个表格列名 */
const MAX_XLSX_TABLE_COLS = 30

/**
 * 工作表保护规则（sheetProtection）→ `[保护规则] 禁止格式化单元格 · …`
 *
 * 语义（ECMA-376 + openpyxl SheetProtection 文档）：属性值为 1 = 该项**保护生效**，
 * 也就是「用户不能做这件事」；objects / scenarios 为 1 = 对象 / 方案已锁定。
 * 只报 XML 里**显式出现**且为 1 的属性（没写出来的按默认值，不猜）。
 */
function parseXlsxProtectionRules(sheetXml: string): string {
  const el = /<(?:[\w.-]+:)?sheetProtection\b([^>]*?)\/?>/.exec(sheetXml)
  if (!el) return ''
  const attrs = el[1] ?? ''
  const isOn = (name: string): boolean => {
    const v = new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1]
    return v === '1' || v === 'true'
  }
  const labels: Array<[string, string]> = [
    ['objects', '编辑对象'],
    ['scenarios', '编辑方案'],
    ['formatCells', '格式化单元格'],
    ['formatColumns', '格式化列'],
    ['formatRows', '格式化行'],
    ['insertColumns', '插入列'],
    ['insertRows', '插入行'],
    ['insertHyperlinks', '插入超链接'],
    ['deleteColumns', '删除列'],
    ['deleteRows', '删除行'],
    ['selectLockedCells', '选择锁定单元格'],
    ['selectUnlockedCells', '选择未锁定单元格'],
    ['sort', '排序'],
    ['autoFilter', '自动筛选'],
    ['pivotTables', '数据透视表']
  ]
  const parts: string[] = []
  for (const [name, label] of labels) {
    if (isOn(name)) parts.push(`禁止${label}`)
  }
  const algo = /\balgorithmName="([^"]*)"/.exec(attrs)?.[1] ?? ''
  const hash = /\bhashValue="([^"]*)"/.exec(attrs)?.[1] ?? ''
  const legacy = /\bpassword="([^"]*)"/.exec(attrs)?.[1] ?? ''
  if (hash) parts.push(`密码(${algo || '已设置'})`)
  else if (legacy) parts.push('密码(已设置)')
  if (parts.length === 0) return ''
  return `[保护规则] ${parts.join(' · ')}`
}

/**
 * 行列尺寸（cols 的 width / row 的 ht）→ `[行列尺寸] 列宽 A=22.5 · B=13.75 · 行高 1=33pt`
 *
 * - 列宽单位是「字符数」（最大数字宽度），行高单位是磅（pt），原样给出；
 * - `<col min max>` 跨多列时按列字母逐列展开；畸形范围不展开。
 */
function parseXlsxGeometry(sheetXml: string): string {
  const colParts: string[] = []
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?col\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    const min = Number(/\bmin="(\d+)"/.exec(attrs)?.[1] ?? '')
    const max = Number(/\bmax="(\d+)"/.exec(attrs)?.[1] ?? '')
    const width = /\bwidth="([\d.]+)"/.exec(attrs)?.[1] ?? ''
    if (!width || !Number.isFinite(min) || !Number.isFinite(max)) continue
    const count = max - min + 1
    if (count <= 0 || count > MAX_XLSX_GEOMETRY) continue
    for (let c = min; c <= max; c++) {
      colParts.push(`${colLetters(c - 1)}=${width}`)
      if (colParts.length >= MAX_XLSX_GEOMETRY) break
    }
    if (colParts.length >= MAX_XLSX_GEOMETRY) break
  }
  const rowParts: string[] = []
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?row\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    const r = /\br="(\d+)"/.exec(attrs)?.[1] ?? ''
    const ht = /\bht="([\d.]+)"/.exec(attrs)?.[1] ?? ''
    if (!r || !ht) continue
    rowParts.push(`${r}=${ht}pt`)
    if (rowParts.length >= MAX_XLSX_GEOMETRY) break
  }
  const parts: string[] = []
  if (colParts.length > 0) parts.push(`列宽 ${colParts.join(' · ')}`)
  if (rowParts.length > 0) parts.push(`行高 ${rowParts.join(' · ')}`)
  return parts.length > 0 ? `[行列尺寸] ${parts.join(' · ')}` : ''
}

/**
 * 视图特征（冻结窗格 / 自动筛选）→ `[视图] 冻结窗格 A2（冻结 1 行） · 自动筛选 A1:B2`
 *
 * - 冻结窗格看 `<pane state="frozen">` 的 xSplit（列数）/ ySplit（行数）与 topLeftCell；
 * - 自动筛选看 `<autoFilter ref="…">`。
 */
function parseXlsxViewFeatures(sheetXml: string): string {
  const parts: string[] = []
  const pane = /<(?:[\w.-]+:)?pane\b([^>]*?)\/?>/.exec(sheetXml)
  if (pane) {
    const attrs = pane[1] ?? ''
    const state = /\bstate="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const topLeft = /\btopLeftCell="([^"]*)"/.exec(attrs)?.[1] ?? ''
    const xSplit = Number(/\bxSplit="(\d+)"/.exec(attrs)?.[1] ?? '0')
    const ySplit = Number(/\bySplit="(\d+)"/.exec(attrs)?.[1] ?? '0')
    if (state === 'frozen' || state === 'frozenSplit' || xSplit > 0 || ySplit > 0) {
      const dim = [
        xSplit > 0 ? `${xSplit} 列` : '',
        ySplit > 0 ? `${ySplit} 行` : ''
      ]
        .filter(Boolean)
        .join(' · ')
      const head = topLeft ? `冻结窗格 ${topLeft}` : '冻结窗格'
      parts.push(dim ? `${head}（冻结 ${dim}）` : head)
    }
  }
  const af = /<(?:[\w.-]+:)?autoFilter\b([^>]*?)\/?>/.exec(sheetXml)
  if (af) {
    const ref = /\bref="([^"]*)"/.exec(af[1] ?? '')?.[1] ?? ''
    if (ref) parts.push(`自动筛选 ${ref}`)
  }
  // sheetView 的属性：缩放 / 网格线 / 当前标签 / 阅读方向（缺省值不报，避免噪声）
  const sv = /<(?:[\w.-]+:)?sheetView\b([^>]*?)\/?>/.exec(sheetXml)?.[1] ?? ''
  if (sv) {
    const zoom = Number(/\bzoomScale="(\d+)"/.exec(sv)?.[1] ?? '')
    if (Number.isFinite(zoom) && zoom > 0 && zoom !== 100) parts.push(`缩放${zoom}%`)
    if (/\bshowGridLines="(?:0|false)"/i.test(sv)) parts.push('隐藏网格线')
    if (/\btabSelected="(?:1|true)"/i.test(sv)) parts.push('当前标签')
    if (/\brightToLeft="(?:1|true)"/i.test(sv)) parts.push('从右到左')
  }
  // 选区：A1 是默认值（openpyxl 每张表都会写）→ 只有非默认才报
  const sel = /<(?:[\w.-]+:)?selection\b([^>]*?)\/?>/.exec(sheetXml)?.[1] ?? ''
  if (sel) {
    const active = /\bactiveCell="([^"]*)"/.exec(sel)?.[1] ?? ''
    const sqref = /\bsqref="([^"]*)"/.exec(sel)?.[1] ?? ''
    const area = sqref || active
    if (area && !(active === 'A1' && (sqref === '' || sqref === 'A1'))) parts.push(`选中 ${area}`)
  }
  return parts.length > 0 ? `[视图] ${parts.join(' · ')}` : ''
}

/** 自动筛选的比较运算符 → 中文（认不出的不猜） */
const XLSX_FILTER_OPERATOR_TEXT: Record<string, string> = {
  equal: '等于',
  notEqual: '不等于',
  greaterThan: '大于',
  lessThan: '小于',
  greaterThanOrEqual: '不小于',
  lessThanOrEqual: '不大于',
  containsText: '包含',
  notContainsText: '不包含',
  beginsWith: '开头是',
  endsWith: '结尾是',
  between: '介于',
  notBetween: '不介于'
}

/**
 * 工作表级 `<autoFilter>` 里的**筛选条件** → `[筛选条件] B列 大于100 · C列 属于 甲|乙`
 *
 * `[视图] 自动筛选 A1:C10` 只说了「这片区域被筛选了」，没说**按什么筛**——
 * 筛选条件同样是不可再生信息（agent 看到「只有 3 行可见」却不知道筛的是金额 > 100）。
 *
 * `colId` 是**相对筛选区起点的 0 基列号**，要加上 autoFilter ref 的起始列才是真实列号。
 */
function parseXlsxFilterConditions(sheetXml: string): string {
  const block = /<(?:[\w.-]+:)?autoFilter\b([^>]*?)>([\s\S]*?)<\/(?:[\w.-]+:)?autoFilter>/.exec(sheetXml)
  if (!block) return ''
  const ref = /\bref="([^"]*)"/.exec(block[1] ?? '')?.[1] ?? ''
  const inner = block[2] ?? ''
  const startCol = /^\$?([A-Z]+)/.exec((ref.split(':')[0] ?? '').trim())?.[1] ?? ''
  // colFromRef 返回 0 基列号
  const startColNum = startCol ? colFromRef(startCol) : 0
  const items: string[] = []
  for (const fm of inner.matchAll(
    /<(?:[\w.-]+:)?filterColumn\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[\w.-]+:)?filterColumn>)/g
  )) {
    const attrs = fm[1] ?? ''
    const body = fm[2] ?? ''
    const colId = Number(/\bcolId="(\d+)"/.exec(attrs)?.[1] ?? '')
    const colLabel = Number.isFinite(colId) ? colLetters(startColNum + colId) : ''
    const conds: string[] = []
    for (const cm of body.matchAll(/<(?:[\w.-]+:)?customFilter\b([^>]*?)\/?>/g)) {
      const opText = XLSX_FILTER_OPERATOR_TEXT[/\boperator="([^"]*)"/.exec(cm[1] ?? '')?.[1] ?? ''] ?? ''
      if (!opText) continue
      const val = decodeXmlEntities(/\bval="([^"]*)"/.exec(cm[1] ?? '')?.[1] ?? '').trim()
      conds.push(val ? `${opText}${val}` : opText)
    }
    for (const fm2 of body.matchAll(
      /<(?:[\w.-]+:)?filters\b([^>]*?)>([\s\S]*?)<\/(?:[\w.-]+:)?filters>/g
    )) {
      const vals: string[] = []
      for (const vm of (fm2[2] ?? '').matchAll(/<(?:[\w.-]+:)?filter\b[^>]*\bval="([^"]*)"/g)) {
        vals.push(decodeXmlEntities(vm[1] ?? ''))
      }
      if (vals.length > 0) conds.push(`属于${vals.join('|')}`)
    }
    if (conds.length === 0) continue
    items.push(`${colLabel ? colLabel + '列' : '筛选列'} ${conds.join(' ')}`)
  }
  if (items.length === 0) return ''
  return `[筛选条件] ${items.join(' · ')}`
}

/**
 * 隐藏行列（row@hidden="1" / col@hidden="1"）→ `[隐藏] 行 1,3 · 列 B`
 *
 * 隐藏的行/列**内容照样抽出来**（不丢数据），但要标出来 ——
 * agent 得知道哪几行/几列是作者藏起来的（常见于「只给管理层看」的表）。
 */
function parseXlsxHidden(sheetXml: string): string {
  const rows: string[] = []
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?row\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    if (!/\bhidden="(?:1|true)"/i.test(attrs)) continue
    const r = /\br="(\d+)"/.exec(attrs)?.[1] ?? ''
    if (r) rows.push(r)
    if (rows.length >= MAX_XLSX_HIDDEN) break
  }
  const cols: string[] = []
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?col\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    if (!/\bhidden="(?:1|true)"/i.test(attrs)) continue
    const min = Number(/\bmin="(\d+)"/.exec(attrs)?.[1] ?? '')
    const max = Number(/\bmax="(\d+)"/.exec(attrs)?.[1] ?? '')
    if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) continue
    if (max - min >= MAX_XLSX_GEOMETRY) continue
    for (let c = min; c <= max; c++) cols.push(colLetters(c - 1))
    if (cols.length >= MAX_XLSX_HIDDEN) break
  }
  const parts: string[] = []
  if (rows.length > 0) parts.push(`行 ${rows.join(',')}`)
  if (cols.length > 0) parts.push(`列 ${cols.join(',')}`)
  return parts.length > 0 ? `[隐藏] ${parts.join(' · ')}` : ''
}

/** Excel 纸张编号 → 名称（认不出的不猜） */
const XLSX_PAPER_NAMES: Record<string, string> = {
  '1': 'Letter',
  '5': 'Legal',
  '8': 'A3',
  '9': 'A4',
  '11': 'A5'
}

/** 页眉页脚里的格式代码 → 可读文字（位置码 &C/&L/&R 直接丢） */
const XLSX_HEADER_FOOTER_CODES: Record<string, string> = {
  '&C': '',
  '&L': '',
  '&R': '',
  '&P': '页码',
  '&N': '总页数',
  '&D': '日期',
  '&T': '时间',
  '&Z': '文件名'
}

/**
 * 页眉/页脚文本 → 去掉格式代码的可读串
 *
 * 注意**先解实体再剥代码**：XML 里写的是 `&amp;C`（& 本身被转义过），
 * 先剥会把 `&a` 当成未知代码吃掉，剩下的 `mp;CHEADER_TEXT` 是乱的。
 */
function xlsxHeaderFooterText(xml: string): string {
  return decodeXmlEntities(xml)
    .replace(/&[A-Za-z]/g, (m) => (m in XLSX_HEADER_FOOTER_CODES ? XLSX_HEADER_FOOTER_CODES[m] : m))
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 打印设置（pageSetup / pageMargins / headerFooter / printOptions）
 * → `[打印设置] 横向 · A4 · 页边距 上1.9cm 下1.9cm 左1.78cm 右1.78cm · 页眉 HEADER_TEXT`
 *
 * - 纸张按 paperSize 编号认（A4=9 / Letter=1 …），认不出就只给方向；
 * - 页边距单位是**英寸** → cm（1 inch = 2.54 cm），去尾零；
 * - 页眉页脚里的 &P（页码）/&D（日期）这类代码翻成中文，位置码（&C/&L/&R）丢掉。
 *
 * 判据：**只有真存在打印配置（pageSetup / printOptions / headerFooter）才出这一行**。
 * openpyxl 存的每个文件都带 pageMargins（还是它自己的默认值 0.75/1），只按边距出行
 * 会给大批文件平白各加一行噪声 —— 和空 `<workbookProtection/>` 同一类坑。
 */
function parseXlsxPrintSetup(sheetXml: string): string {
  const hasPrintConfig =
    /<(?:[\w.-]+:)?pageSetup\b/.test(sheetXml) ||
    /<(?:[\w.-]+:)?printOptions\b/.test(sheetXml) ||
    /<(?:[\w.-]+:)?headerFooter\b/.test(sheetXml)
  if (!hasPrintConfig) return ''
  const parts: string[] = []
  const setup = /<(?:[\w.-]+:)?pageSetup\b([^>]*?)\/?>/.exec(sheetXml)?.[1] ?? ''
  if (setup) {
    const orient = /\borientation="([^"]*)"/.exec(setup)?.[1] ?? ''
    if (orient === 'landscape') parts.push('横向')
    else if (orient === 'portrait') parts.push('纵向')
    const paperSize = /\bpaperSize="([^"]*)"/.exec(setup)?.[1] ?? ''
    const paper = XLSX_PAPER_NAMES[paperSize]
    if (paper) parts.push(paper)
    const fitW = /\bfitToWidth="([^"]*)"/.exec(setup)?.[1] ?? ''
    const fitH = /\bfitToHeight="([^"]*)"/.exec(setup)?.[1] ?? ''
    if (fitW && fitW !== '0') parts.push(`适合${fitW}页宽`)
    if (fitH && fitH !== '0' && fitH !== '1') parts.push(`适合${fitH}页高`)
  }
  const margins = /<(?:[\w.-]+:)?pageMargins\b([^>]*?)\/?>/.exec(sheetXml)?.[1] ?? ''
  if (margins) {
    const inch = (name: string): number | null => {
      const raw = new RegExp(`\\b${name}="([^"]*)"`).exec(margins)?.[1]
      if (raw === undefined) return null
      const n = Number(raw)
      return Number.isFinite(n) ? n : null
    }
    const edges: Array<[string, string]> = [
      ['top', '上'],
      ['bottom', '下'],
      ['left', '左'],
      ['right', '右']
    ]
    const shown: string[] = []
    for (const [name, label] of edges) {
      const v = inch(name)
      if (v === null) continue
      shown.push(`${label}${(v * 2.54).toFixed(2).replace(/\.?0+$/, '')}cm`)
    }
    if (shown.length > 0) parts.push(`页边距 ${shown.join(' ')}`)
  }
  const opts = /<(?:[\w.-]+:)?printOptions\b([^>]*?)\/?>/.exec(sheetXml)?.[1] ?? ''
  if (opts) {
    if (/\bhorizontalCentered="(?:1|true)"/i.test(opts)) parts.push('水平居中')
    if (/\bverticalCentered="(?:1|true)"/i.test(opts)) parts.push('垂直居中')
    if (/\bgridLines="(?:1|true)"/i.test(opts)) parts.push('打印网格')
    if (/\bheadings="(?:1|true)"/i.test(opts)) parts.push('打印标题行')
  }
  const hf = /<(?:[\w.-]+:)?headerFooter\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?headerFooter>/.exec(sheetXml)?.[1] ?? ''
  if (hf) {
    const header = xlsxHeaderFooterText(/<(?:\w+:)?oddHeader\b[^>]*>([\s\S]*?)<\/(?:\w+:)?oddHeader>/.exec(hf)?.[1] ?? '')
    const footer = xlsxHeaderFooterText(/<(?:\w+:)?oddFooter\b[^>]*>([\s\S]*?)<\/(?:\w+:)?oddFooter>/.exec(hf)?.[1] ?? '')
    if (header) parts.push(`页眉 ${header}`)
    if (footer) parts.push(`页脚 ${footer}`)
  }
  return parts.length > 0 ? `[打印设置] ${parts.join(' · ')}` : ''
}

/**
 * 工作簿保护（workbook.xml 的 w:workbookProtection）→ `[工作簿保护] 结构已锁定 · 密码(SHA-512)`
 *
 * 只报**真带属性**的：openpyxl 默认会写一个空的 `<workbookProtection/>`（什么也没锁），
 * 照报会给大批文件各加一行噪声。
 */
function parseXlsxWorkbookProtection(workbookXml: string): string {
  const attrs = /<(?:[\w.-]+:)?workbookProtection\b([^>]*?)\/?>/.exec(workbookXml)?.[1] ?? ''
  if (!attrs) return ''
  const on = (name: string): boolean => {
    const v = new RegExp(`\\b(?:\\w+:)?${name}="([^"]*)"`).exec(attrs)?.[1]
    return v === '1' || v === 'true'
  }
  const parts: string[] = []
  if (on('lockStructure')) parts.push('结构已锁定')
  if (on('lockWindows')) parts.push('窗口已锁定')
  const algo = /\b(?:\w+:)?algorithmName="([^"]*)"/.exec(attrs)?.[1] ?? ''
  const hash = /\b(?:\w+:)?hashValue="([^"]*)"/.exec(attrs)?.[1] ?? ''
  const legacy = /\b(?:\w+:)?workbookPassword="([^"]*)"/.exec(attrs)?.[1] ?? ''
  if (hash) parts.push(`密码(${algo || '已设置'})`)
  else if (legacy) parts.push('密码(已设置)')
  if (parts.length === 0) return ''
  return `[工作簿保护] ${parts.join(' · ')}`
}

/** 合并单元格（mergeCell ref）→ `[合并单元格] A1:B2 · C5:E5`；没有部件 → 空串 */
function parseXlsxMergeCells(sheetXml: string): string {
  const refs: string[] = []
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?mergeCell\b[^>]*?\bref="([^"]*)"/g)) {
    if (m[1]) refs.push(m[1])
  }
  if (refs.length === 0) return ''
  const shown = refs.slice(0, MAX_MERGE_RANGES).join(' · ')
  return `[合并单元格] ${shown}${refs.length > MAX_MERGE_RANGES ? ` …(共${refs.length}处)` : ''}`
}

/** 样式汇总行每类最多报几项 */
const MAX_STYLE_SUMMARY = 6

/** sheetData 里每个 `<c>` 的样式索引（缺 s 就是 0） */
function xlsxCellStyleIndices(sheetXml: string): number[] {
  const block = /<sheetData\b[^>]*>([\s\S]*?)<\/sheetData>/.exec(sheetXml)?.[1] ?? ''
  const out: number[] = []
  // 逐个切 `<c …>` 开始标签（兼容自闭合 / 成对），`\b` 防把 `<col>` 认成 `<c>`
  for (const m of block.matchAll(/<c\b([^>]*?)\/?>/g)) {
    const s = Number(/\bs="(\d+)"/.exec(m[1] ?? '')?.[1] ?? '0')
    out.push(Number.isFinite(s) ? s : 0)
  }
  return out
}

/** 汇总行：`[标签] 项A 3格 · 项B 1格`，按格数降序、最多 6 项，超出标总数（XLSX 工作表 / DOCX 表格共用） */
function styleSummaryLine(label: string, counts: Map<string, number>): string {
  const entries = [...counts.entries()]
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  if (entries.length === 0) return ''
  const shown = entries.slice(0, MAX_STYLE_SUMMARY).map(([k, n]) => `${k} ${n}格`)
  const more = entries.length > MAX_STYLE_SUMMARY ? ` …(共${entries.length}项)` : ''
  return `[${label}] ${shown.join(' · ')}${more}`
}

/** 单元格对齐汇总 → `[单元格对齐] 垂直居中 78格 · 水平居中 12格`；全默认 → 空串 */
function xlsxAlignSummary(styles: XlsxStyles, sheetXml: string): string {
  const counts = new Map<string, number>()
  for (const idx of xlsxCellStyleIndices(sheetXml)) {
    for (const label of styles.cellXfAligns[idx] ?? []) counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return styleSummaryLine('单元格对齐', counts)
}

/** 单元格边框汇总 → `[单元格边框] 四周细线 120格 · 上中粗线 3格`；无边框 → 空串 */
function xlsxBorderSummary(styles: XlsxStyles, sheetXml: string): string {
  const counts = new Map<string, number>()
  for (const idx of xlsxCellStyleIndices(sheetXml)) {
    const key = styles.borders[styles.cellXfBorderIds[idx] ?? 0] ?? ''
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return styleSummaryLine('单元格边框', counts)
}

/**
 * 工作表标签颜色（sheetPr/tabColor）。
 * 只认显式 rgb（ARGB：前两位是 alpha，丢掉）；theme / indexed 颜色不报（不猜）。
 */
function xlsxTabColorLine(sheetXml: string): string {
  const tag = /<(?:[\w.-]+:)?tabColor\b([^>]*?)\/?>/.exec(sheetXml)?.[1] ?? ''
  const rgb = /\brgb="([0-9A-Fa-f]{6,8})"/.exec(tag)?.[1]
  if (!rgb) return ''
  const hex = (rgb.length === 8 ? rgb.slice(2) : rgb).toUpperCase()
  return `[标签色] ${hex}`
}

/**
 * 行分组（大纲级别 outlineLevel）：按级别把连续行并成段。
 * 输出 `[行分组] 级别1 行2-5 · 级别2 行3-4`。
 */
function xlsxOutlineLevelLine(sheetXml: string): string {
  const byLevel = new Map<number, number[]>()
  for (const m of sheetXml.matchAll(/<(?:[\w.-]+:)?row\b([^>]*?)\/?>/g)) {
    const attrs = m[1] ?? ''
    const level = Number(/\boutlineLevel="(\d+)"/.exec(attrs)?.[1] ?? '')
    const row = Number(/\br="(\d+)"/.exec(attrs)?.[1] ?? '')
    if (!Number.isFinite(level) || level <= 0) continue
    if (!Number.isFinite(row) || row <= 0) continue
    const rows = byLevel.get(level) ?? []
    rows.push(row)
    byLevel.set(level, rows)
  }
  if (byLevel.size === 0) return ''
  const parts: string[] = []
  for (const level of [...byLevel.keys()].sort((a, b) => a - b)) {
    const rows = [...new Set(byLevel.get(level) ?? [])].sort((a, b) => a - b)
    const segs: string[] = []
    let start = rows[0]
    let prev = rows[0]
    for (let i = 1; i <= rows.length; i++) {
      const cur = rows[i]
      if (cur !== prev + 1) {
        segs.push(start === prev ? `行${start}` : `行${start}-${prev}`)
        start = cur
      }
      prev = cur
    }
    parts.push(`级别${level} ${segs.join(' · ')}`)
  }
  return `[行分组] ${parts.join(' · ')}`
}

/**
 * 工作表里的内嵌图片：sheet → drawing → media。
 * 输出 `[图片: image1.png (2.54×2.54cm · 100×100px · 39DPI)]`（与 DOCX/PPTX 同一口径）。
 */
/**
 * XLSX 图形锚定位置（xl/drawings/drawingN.xml）→ 关系 id → `B2:H20`。
 *
 * - `<xdr:twoCellAnchor>` 有 from/to 两个单元格 → `from:to`；
 * - `<xdr:oneCellAnchor>` 只有 from → 只给起始格；
 * - 锚定块里的图表（`c:chart@r:id`）与图片（`a:blip@r:embed`）共用一张表。
 */
function xlsxAnchorPositions(drawingXml: string): Map<string, string> {
  const map = new Map<string, string>()
  const re = /<(?:[\w.-]+:)?(twoCellAnchor|oneCellAnchor)\b([\s\S]*?)<\/(?:[\w.-]+:)?\1>/g
  for (const m of drawingXml.matchAll(re)) {
    const body = m[2] ?? ''
    const cell = (which: 'from' | 'to'): string => {
      const seg =
        new RegExp(`<(?:[\\w.-]+:)?${which}\\b([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${which}>`).exec(body)?.[1] ?? ''
      // 元素缺失时不能当成 0/0（oneCellAnchor 根本没有 <to>）→ 取不到就是取不到
      const cm = /<(?:[\w.-]+:)?col\b[^>]*>(\d+)</.exec(seg)
      const rm = /<(?:[\w.-]+:)?row\b[^>]*>(\d+)</.exec(seg)
      if (!cm || !rm) return ''
      const col = Number(cm[1])
      const row = Number(rm[1])
      if (!Number.isFinite(col) || !Number.isFinite(row)) return ''
      return `${colLetters(col)}${row + 1}`
    }
    const from = cell('from')
    const to = cell('to')
    if (!from) continue
    const pos = to && to !== from ? `${from}:${to}` : from
    const ids: string[] = []
    for (const im of body.matchAll(/<(?:[\w.-]+:)?chart\b([^>]*)/g)) {
      const rid = /\br:id="([^"]*)"/.exec(im[1] ?? '')?.[1]
      if (rid) ids.push(rid)
    }
    for (const im of body.matchAll(/<(?:[\w.-]+:)?blip\b([^>]*)/g)) {
      const rid = /\br:embed="([^"]*)"/.exec(im[1] ?? '')?.[1]
      if (rid) ids.push(rid)
    }
    for (const id of ids) if (!map.has(id)) map.set(id, pos)
  }
  return map
}

function xlsxSheetImageLines(
  relEntries: RelEntry[],
  entries: Record<string, Uint8Array>
): string[] {
  const out: string[] = []
  const drawingRel = relEntries.find((e) => e.type.endsWith('/drawing'))
  if (!drawingRel || isExternalTarget(drawingRel.target)) return out
  const drawingPath = resolveRelTarget('xl/worksheets', drawingRel.target)
  const drawingXml = decodeEntry(entries[drawingPath]) ?? ''
  if (!drawingXml) return out
  const drawingRelsPath = drawingPath.replace(/([^/]+)$/, '_rels/$1.rels')
  const drawingRels = parseRels(decodeEntry(entries[drawingRelsPath]) ?? '')
  const anchorPos = xlsxAnchorPositions(drawingXml)
  for (const m of drawingXml.matchAll(/<(?:[\w.-]+:)?pic\b([\s\S]*?)<\/(?:[\w.-]+:)?pic>/g)) {
    const picXml = m[0]
    const embed = /<(?:[\w.-]+:)?blip\b[^>]*?\br:embed="([^"]*)"/.exec(picXml)?.[1]
    const target = embed ? drawingRels.get(embed) : undefined
    if (!target || isExternalTarget(target)) continue
    const mediaPath = resolveRelTarget('xl/drawings', target)
    const bytes = entries[mediaPath]
    if (!bytes) continue
    const ext = /<(?:[\w.-]+:)?ext\b[^>]*?\bcx="(\d+)"[^>]*?\bcy="(\d+)"/.exec(picXml)
    const px = imagePixelSize(bytes)
    // 显示尺寸（EMU）读不到时只给原生像素，不让整条标记消失
    const suffix =
      ext && Number(ext[1]) > 0 && Number(ext[2]) > 0
        ? imageSizeSuffix(Number(ext[1]), Number(ext[2]), px)
        : px
          ? ` (${px.w}×${px.h}px)`
          : ''
    const pos = anchorPos.get(embed ?? '')
    out.push(`[图片: ${path.basename(mediaPath)}${suffix}${pos ? ` · 位置: ${pos}` : ''}]`)
  }
  return out
}

export function extractXlsxText(filePath: string): string {
  let mediaCount = 0
  const entries = readZipEntries(
    filePath,
    (n) =>
      n === XLSX_WORKBOOK_ENTRY ||
      n === XLSX_WORKBOOK_RELS ||
      n === XLSX_SHARED_STRINGS_ENTRY ||
      n === XLSX_STYLES_ENTRY ||
      XLSX_SHEET_RE.test(n) ||
      XLSX_SHEET_RELS_RE.test(n) ||
      XLSX_COMMENTS_RE.test(n) ||
      XLSX_TABLES_RE.test(n) ||
      XLSX_THREADED_COMMENTS_RE.test(n) ||
      XLSX_CHART_RE.test(n) ||
      XLSX_CHART_RELS_RE.test(n) ||
      XLSX_DRAWING_RE.test(n) ||
      XLSX_DRAWING_RELS_RE.test(n) ||
      XLSX_PIVOT_RE.test(n) ||
      XLSX_THEME_RE.test(n) ||
      (XLSX_MEDIA_RE.test(n) ? mediaCount++ < MAX_XLSX_MEDIA : false) ||
      XLSX_EXT_LINK_RE.test(n) ||
      XLSX_EXT_LINK_RELS_RE.test(n) ||
      XLSX_EMBEDDING_RE.test(n) ||
      n === XLSX_PERSONS_ENTRY ||
      n === DOC_CORE_PROPS_ENTRY || n === DOC_APP_PROPS_ENTRY || n === DOC_CUSTOM_PROPS_ENTRY
  )
  const workbook = decodeEntry(entries[XLSX_WORKBOOK_ENTRY])
  if (!workbook) throw new Error(`缺少 ${XLSX_WORKBOOK_ENTRY}，不是有效的 XLSX 文件`)

  const sharedRich = new Map<number, string>()
  const shared = parseSharedStrings(
    decodeEntry(entries[XLSX_SHARED_STRINGS_ENTRY]),
    sharedRich
  )
  const rels = parseRels(decodeEntry(entries[XLSX_WORKBOOK_RELS]))
  const styles = parseXlsxStyles(decodeEntry(entries[XLSX_STYLES_ENTRY]))
  const date1904 = /<workbookPr[^>]*\bdate1904="(?:1|true)"/i.test(workbook)

  const sheets: Array<{ name: string; path: string; state: string }> = []
  for (const m of workbook.matchAll(/<sheet\s[^>]*\/>/g)) {
    const tag = m[0]
    const name = /\bname="([^"]*)"/.exec(tag)?.[1] ?? ''
    const rid = /\br:id="([^"]*)"/.exec(tag)?.[1]
    const target = rid ? rels.get(rid) : undefined
    if (!target) continue
    const sheetPath = resolveRelTarget('xl', target)
    if (!XLSX_SHEET_RE.test(sheetPath)) continue
    // 工作表可见性：hidden / veryHidden（不写 state 就是 visible）
    const state = /\bstate="([^"]*)"/.exec(tag)?.[1] ?? ''
    sheets.push({ name: decodeXmlEntities(name), path: sheetPath, state })
  }
  // 兜底：workbook.xml 读不出表清单 → 直接按 worksheets 目录里的文件名排
  if (sheets.length === 0) {
    for (const name of Object.keys(entries).filter((n) => XLSX_SHEET_RE.test(n)).sort()) {
      sheets.push({ name: name.replace(/^xl\/worksheets\//, '').replace(/\.xml$/, ''), path: name, state: '' })
    }
  }
  if (sheets.length === 0) throw new Error('没有找到工作表（xl/worksheets/*.xml）')

  const meta = docPropsLines(
    decodeEntry(entries[DOC_CORE_PROPS_ENTRY]),
    decodeEntry(entries[DOC_APP_PROPS_ENTRY]),
    decodeEntry(entries[DOC_CUSTOM_PROPS_ENTRY])
  ).join('\n')
  const definedLine = parseXlsxDefinedNames(workbook, sheets.map((s) => s.name))
  const extLinkLine = parseXlsxExternalLinks(workbook, rels, entries)
  const persons = parseXlsxPersons(decodeEntry(entries[XLSX_PERSONS_ENTRY]))
  const blocks: string[] = []
  // 先把每个工作表解析完再出块：图表系列名可能要回查别的表的单元格（strRef 没缓存值时）
  interface PreparedSheet {
    name: string
    state: string
    sheetXml: string
    relEntries: RelEntry[]
    rows: string[]
    tableLine: string
    dvLine: string
    mergeLine: string
    /** 工作表保护标记：sheetProtection 部件存在 → (受保护) */
    protectedMark: string
    /** 工作表保护规则明细 */
    protectionLine: string
    /** 行列尺寸（列宽 / 行高） */
    geometryLine: string
    /** 单元格对齐汇总（工作表级） */
    alignLine: string
    /** 单元格边框汇总（工作表级） */
    borderLine: string
    /** 视图特征（冻结窗格 / 自动筛选） */
    viewLine: string
    /** 自动筛选的筛选条件（哪一列按什么筛） */
    filterLine: string
    /** 条件格式规则清单（条件语义，不只是颜色） */
    cfLine: string
    /** 图形类条件格式（色阶 / 数据条 / 图标集） */
    cfGraphicLine: string
    /** 隐藏行列标记 */
    hiddenLine: string
    /** 打印设置（纸张 / 方向 / 页边距 / 页眉页脚） */
    printLine: string
    /** 标签颜色（sheetPr/tabColor） */
    tabColorLine: string
    /** 行分组（outlineLevel 大纲级别） */
    outlineLine: string
    /** 内嵌图片（sheet → drawing → media） */
    imageLines: string[]
    cellMap: Map<string, string>
  }
  const prepared: PreparedSheet[] = []
  for (const sheet of sheets) {
    const sheetXml = decodeEntry(entries[sheet.path]) ?? ''
    // 工作表自己的 rels：超链接目标 + 批注部件都在这里
    const sheetRelsPath = sheet.path.replace(/([^/]+)$/, '_rels/$1.rels')
    const relEntries = parseRelEntries(decodeEntry(entries[sheetRelsPath]) ?? '')
    const rels = new Map(relEntries.map((e) => [e.id, e.target]))
    const links = parseXlsxHyperlinks(sheetXml, rels)
    const commentsRel = relEntries.find((e) => e.type.endsWith('/comments'))
    let commentsPath = commentsRel ? resolveRelTarget('xl/worksheets', commentsRel.target) : ''
    // 兜底：rels 里没指向批注部件就按命名约定找 xl/commentsN.xml（N 取工作表序号）
    if (!commentsPath) {
      const no = /sheet(\d+)\.xml$/.exec(sheet.path)?.[1]
      const guess = no ? `xl/comments${no}.xml` : ''
      if (guess && entries[guess]) commentsPath = guess
    }
    const comments = parseXlsxComments(commentsPath ? decodeEntry(entries[commentsPath]) ?? '' : '')
    // 线程批注（Excel 365）：rels 指向 threadedComments 部件；rels 缺失按命名约定兜底（批注同款套路）
    let threadXml = ''
    const threadRel = relEntries.find((e) => e.type.endsWith('/threadedComment'))
    if (threadRel && !isExternalTarget(threadRel.target)) {
      threadXml = decodeEntry(entries[resolveRelTarget('xl/worksheets', threadRel.target)]) ?? ''
    }
    if (!threadXml) {
      const no = /sheet(\d+)\.xml$/.exec(sheet.path)?.[1]
      const guess = no ? `xl/threadedComments/threadedComment${no}.xml` : ''
      if (guess && entries[guess]) threadXml = decodeEntry(entries[guess]) ?? ''
    }
    const threaded = parseXlsxThreadedComments(threadXml, persons)
    const extras = xlsxCellExtras(links, comments, threaded)
    const cellMap = new Map<string, string>()
    const rows = parseXlsxSheet(sheetXml, shared, styles, date1904, extras, cellMap, sharedRich)
    // 表格对象：rels 里 Type 结尾 /table 的部件（一表可多个，**每个表一行**：
    // 多个表挤在一行里、每表又带自己的列名，' · ' 分隔会看不出列名属于哪个表）
    const tableFrags: Array<{ line: string; props: string }> = []
    for (const e of relEntries) {
      if (!e.type.endsWith('/table') || isExternalTarget(e.target)) continue
      const tableXml = decodeEntry(entries[resolveRelTarget('xl/worksheets', e.target)]) ?? ''
      const frag = parseXlsxTableLine(tableXml)
      if (frag) tableFrags.push({ line: frag, props: parseXlsxTablePropsLine(tableXml) })
    }
    prepared.push({
      name: sheet.name,
      state: sheet.state,
      sheetXml,
      relEntries,
      rows,
      tableLine: tableFrags
        .map((f) => (f.props ? `[表格] ${f.line}\n${f.props}\n` : `[表格] ${f.line}\n`))
        .join(''),
      dvLine: parseXlsxDataValidations(sheetXml),
      mergeLine: parseXlsxMergeCells(sheetXml),
      protectedMark: /<(?:[\w.-]+:)?sheetProtection\b/.test(sheetXml) ? '(受保护)' : '',
      protectionLine: parseXlsxProtectionRules(sheetXml),
      geometryLine: parseXlsxGeometry(sheetXml),
      alignLine: xlsxAlignSummary(styles, sheetXml),
      borderLine: xlsxBorderSummary(styles, sheetXml),
      viewLine: parseXlsxViewFeatures(sheetXml),
      filterLine: parseXlsxFilterConditions(sheetXml),
      cfLine: xlsxConditionalFormatLine(parseConditionalFormatting(sheetXml)),
      cfGraphicLine: xlsxGraphicCfLine(sheetXml),
      hiddenLine: parseXlsxHidden(sheetXml),
      printLine: parseXlsxPrintSetup(sheetXml),
      tabColorLine: xlsxTabColorLine(sheetXml),
      outlineLine: xlsxOutlineLevelLine(sheetXml),
      imageLines: xlsxSheetImageLines(relEntries, entries),
      cellMap
    })
  }
  // 全工作簿单元格索引（`表名!A1` → 单元格文本）
  const cellIndex = new Map<string, string>()
  for (const p of prepared) {
    for (const [ref, value] of p.cellMap) cellIndex.set(`${p.name}!${ref}`, value)
  }
  // 图表里 strRef 没有缓存值时的兜底：按 `表名!单元格` 公式回查
  const resolveChartFormula = (formula: string): string => {
    const ref = parseChartFormula(formula)
    if (!ref) return ''
    return cellIndex.get(`${ref.sheet}!${ref.ref}`) ?? ''
  }
  // 图表的类别 / 数值：缓存缺失时按 `表名!A2:A4` 区间回查原表
  const resolveChartRange = (formula: string): string[] => {
    const parsed = parseChartRange(formula)
    if (!parsed) return []
    const out: string[] = []
    for (const ref of expandCellRange(parsed.start, parsed.end)) {
      out.push(cellIndex.get(`${parsed.sheet}!${ref}`) ?? '')
    }
    return out
  }
  for (const p of prepared) {
    if (p.rows.length === 0) continue
    const tailLines = [
      p.dvLine,
      p.mergeLine,
      p.viewLine,
      p.filterLine,
      p.cfLine,
      p.cfGraphicLine,
      p.hiddenLine,
      p.geometryLine,
      p.alignLine,
      p.borderLine,
      p.printLine,
      p.protectionLine,
      p.tabColorLine,
      p.outlineLine,
      ...p.imageLines
    ].filter((s) => s !== '')
    const tail = tailLines.length > 0 ? `\n${tailLines.join('\n')}` : ''
    // 图表与数据透视表：挂在所属工作表末尾
    const graphicLines = xlsxSheetGraphics(
      p.sheetXml,
      p.relEntries,
      entries,
      resolveChartFormula,
      resolveChartRange
    )
    const graphicTail = graphicLines.length > 0 ? `\n${graphicLines.join('\n')}` : ''
    const stateMark =
      (p.state === 'hidden' ? '(隐藏)' : p.state === 'veryHidden' ? '(veryHidden)' : '') +
      p.protectedMark
    blocks.push(`[工作表 ${p.name}${stateMark}]\n${p.tableLine}${p.rows.join('\n')}${tail}${graphicTail}`)
  }
  const body = normalizeText(blocks.join('\n\n'))
  const wbProtLine = parseXlsxWorkbookProtection(workbook)
  const themeEntry = Object.keys(entries).find((n) => XLSX_THEME_RE.test(n)) ?? ''
  const themeLine = pptxThemeLine(decodeEntry(entries[themeEntry]) ?? '')
  const top = [meta, themeLine, definedLine, ...parseXlsxPrintNames(workbook), wbProtLine, extLinkLine]
    .filter((s) => s !== '')
    .join('\n')
  return top ? `${top}\n${body}` : body
}

/** 文件库 files 目录绝对路径（C61 · readXlsxFirstSheet 的 fileName 形式解析用） */
export function fileLibraryFilesDir(): string {
  return libraryRoot()
}

function xlsxSheetError(message: string, code: string): Error {
  return Object.assign(new Error(message), { code })
}

/** 首表读取只解这几个部件（zip 炸弹防护同 readZipEntries） */
function isFirstSheetEntry(name: string): boolean {
  return (
    name === XLSX_WORKBOOK_ENTRY ||
    name === XLSX_WORKBOOK_RELS ||
    name === XLSX_SHARED_STRINGS_ENTRY ||
    name === XLSX_STYLES_ENTRY ||
    XLSX_SHEET_RE.test(name)
  )
}

function firstSheetFromEntries(entries: Record<string, Uint8Array>): XlsxFirstSheet {
  const workbook = decodeEntry(entries[XLSX_WORKBOOK_ENTRY])
  if (!workbook) throw xlsxSheetError(`缺少 ${XLSX_WORKBOOK_ENTRY}，不是有效的 XLSX 文件`, 'XLSX_WORKBOOK_INVALID')
  const shared = parseSharedStrings(decodeEntry(entries[XLSX_SHARED_STRINGS_ENTRY]))
  const rels = parseRels(decodeEntry(entries[XLSX_WORKBOOK_RELS]))
  const styles = parseXlsxStyles(decodeEntry(entries[XLSX_STYLES_ENTRY]))
  const date1904 = /<workbookPr[^>]*\bdate1904="(?:1|true)"/i.test(workbook)
  const sheets: Array<{ name: string; path: string }> = []
  for (const m of workbook.matchAll(/<sheet\s[^>]*\/>/g)) {
    const tag = m[0]
    const name = /\bname="([^"]*)"/.exec(tag)?.[1] ?? ''
    const rid = /\br:id="([^"]*)"/.exec(tag)?.[1]
    const target = rid ? rels.get(rid) : undefined
    if (!target) continue
    const sheetPath = resolveRelTarget('xl', target)
    if (!XLSX_SHEET_RE.test(sheetPath)) continue
    sheets.push({ name: decodeXmlEntities(name), path: sheetPath })
  }
  if (sheets.length === 0) {
    for (const name of Object.keys(entries).filter((n) => XLSX_SHEET_RE.test(n)).sort()) {
      sheets.push({ name: name.replace(/^xl\/worksheets\//, '').replace(/\.xml$/, ''), path: name })
    }
  }
  if (sheets.length === 0) throw xlsxSheetError('没有找到工作表（xl/worksheets/*.xml）', 'XLSX_SHEET_MISSING')
  const first = sheets[0]
  const sheetXml = decodeEntry(entries[first.path]) ?? ''
  const matrix = parseXlsxSheetMatrix(sheetXml, shared, styles, date1904)
  return { sheetName: first.name, columns: matrix.columns, rows: matrix.rows, truncated: matrix.truncated }
}

/** 从文件库内的 xlsx 文件读首表矩阵（只读；C61 · Y2） */
export function extractXlsxFirstSheet(filePath: string): XlsxFirstSheet {
  let size = 0
  try {
    size = fs.statSync(filePath).size
  } catch {
    throw xlsxSheetError(`文件不存在或不可读：${path.basename(filePath)}`, 'XLSX_OPEN_FAILED')
  }
  if (size > MAX_FILE_BYTES) throw xlsxSheetError('XLSX 文件过大', 'XLSX_FILE_TOO_LARGE')
  let entries: Record<string, Uint8Array>
  try {
    entries = readZipEntries(filePath, isFirstSheetEntry)
  } catch {
    throw xlsxSheetError('不是有效的 XLSX 文件（zip 解析失败）', 'XLSX_OPEN_FAILED')
  }
  return firstSheetFromEntries(entries)
}

/** 从内存字节读首表矩阵（纯内存；C61 · Y2） */
export function extractXlsxFirstSheetFromBytes(bytes: Uint8Array): XlsxFirstSheet {
  if (!(bytes instanceof Uint8Array)) throw xlsxSheetError('XLSX 字节输入无效', 'XLSX_OPEN_FAILED')
  if (bytes.byteLength > MAX_FILE_BYTES) throw xlsxSheetError('XLSX 文件过大', 'XLSX_FILE_TOO_LARGE')
  let entries: Record<string, Uint8Array>
  try {
    entries = normalizeXlsxEntries(
      unzipSync(bytes, { filter: (f) => isFirstSheetEntry(f.name) && f.originalSize <= MAX_ENTRY_BYTES })
    )
  } catch {
    throw xlsxSheetError('不是有效的 XLSX 文件（zip 解析失败）', 'XLSX_OPEN_FAILED')
  }
  return firstSheetFromEntries(entries)
}

/* ------------------------------ 对外接口 ------------------------------ */

/** 文件库文档清单（给 agent 用：先知道有哪些文件，再点名预览） */
export interface DocumentListItem {
  name: string
  path: string
  size: number
  modifiedAt: string
  kind: DocumentKind
}

export function listDocuments(): DocumentListItem[] {
  const dir = libraryRoot()
  if (!fs.existsSync(dir)) return []
  const out: DocumentListItem[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    const full = path.join(dir, entry.name)
    const stat = fs.statSync(full)
    out.push({
      name: entry.name,
      path: full,
      size: stat.size,
      modifiedAt: stat.mtime.toISOString(),
      kind: detectDocumentKind(full)
    })
  }
  return out.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt))
}

/** 在文件库里按文件名找（精确名优先，其次忽略大小写；同名取最近修改的） */
function findByName(name: string): string {
  const items = listDocuments()
  const exact = items.find((i) => i.name === name)
  const hit = exact ?? items.find((i) => i.name.toLowerCase() === name.toLowerCase())
  if (!hit) throw new Error(`文件库里没有这个文件：${name}`)
  return hit.path
}

/** 解析 path/name 入参（二选一） */
function resolveInputPath(input: { path?: string; name?: string }): string {
  const rawPath = input.path?.trim() ? input.path.trim() : input.name?.trim() ? findByName(input.name.trim()) : ''
  if (!rawPath) throw new Error('缺少参数：path 或 name')
  const resolved = resolveLibraryFile(rawPath)
  if (!fs.existsSync(resolved)) throw new Error(`文件不存在：${path.basename(resolved)}`)
  return resolved
}

export interface DocumentPreviewInput {
  path?: string
  name?: string
  maxPages?: number
  maxChars?: number
  /** 起始页（1 起；第三十一阶段起可只抽一段页码范围） */
  startPage?: number
  /** 结束页（含） */
  endPage?: number
}

/** 把页码夹到 [min, max]；非数字 / NaN 一律退回 fallback（不猜） */
function clampInt(value: number | undefined, fallback: number, min: number, max: number): number {
  const n = Math.floor(Number(value))
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(n, max))
}

/**
 * 书签目标 → 页码（1 起）。
 *
 * pdfjs 给的 dest 有三种形态：
 *   - 字符串（命名目标）→ 先 getDestination 换成目标数组；
 *   - 目标数组 [页面引用, /XYZ, ...] → getPageIndex 把页面引用换成 0 起的页序号；
 *   - 其它 → null（**不猜页码**：猜错了点了跳到别的页，比不跳更糟）。
 */
async function outlineDestPage(doc: PdfDocument, dest: unknown): Promise<number | null> {
  let target = dest
  if (typeof target === 'string') {
    if (typeof doc.getDestination !== 'function') return null
    try {
      target = await doc.getDestination(target)
    } catch {
      return null
    }
  }
  if (!Array.isArray(target) || target.length === 0) return null
  const ref = target[0]
  if (!ref || typeof ref !== 'object') return null
  if (typeof doc.getPageIndex !== 'function') return null
  try {
    const index = await doc.getPageIndex(ref)
    if (typeof index !== 'number' || !Number.isFinite(index) || index < 0) return null
    return index + 1
  } catch {
    return null
  }
}

/**
 * 读 PDF 目录（书签）→ 树。
 * 解析失败一律当「没有目录」——目录是加分项，不该把整份预览拖垮。
 */
async function readPdfOutline(doc: PdfDocument): Promise<DocumentOutlineNode[]> {
  if (typeof doc.getOutline !== 'function') return []
  let items: PdfOutlineItem[] | null = null
  try {
    items = await doc.getOutline()
  } catch {
    return []
  }
  if (!Array.isArray(items) || items.length === 0) return []
  const walk = async (list: PdfOutlineItem[], depth: number): Promise<DocumentOutlineNode[]> => {
    // 畸形文件里可能有自引用 → 限深，不递归到爆栈
    if (depth > MAX_OUTLINE_DEPTH) return []
    const out: DocumentOutlineNode[] = []
    for (const item of list) {
      const title = normalizeText(typeof item?.title === 'string' ? item.title : '')
      const page = await outlineDestPage(doc, item?.dest)
      const children = Array.isArray(item?.items) ? await walk(item.items, depth + 1) : []
      out.push({ title, page, children })
    }
    return out
  }
  return walk(items, 0)
}

/**
 * 预览一个文档（PDF / DOCX / PPTX / XLSX；其余类型明确告知，不猜）。
 * 出错也不抛：把原因写进 error 字段，界面与 agent 都能读到人话。
 */
/** PDF 日期串（`D:20260101120000Z` / `D:20260101120000+08'00'`）→ 可读文本；认不出来就原样返回 */
function pdfDateText(raw: string): string {
  const s = raw.trim()
  const m = /^D?:?(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/.exec(s)
  if (!m) return s
  const zone = /([+-])(\d{2})'(\d{2})'/.exec(s)
  const suffix = zone ? ` ${zone[1]}${zone[2]}:${zone[3]}` : ''
  return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6]}${suffix}`
}

/** PDF 的 Info 字典 → 一行文档信息（空字段逐个省略；全空不出行） */
function pdfInfoLine(info: Record<string, unknown>): string {
  const pick = (key: string): string => {
    const v = info?.[key]
    return typeof v === 'string' ? v.trim() : ''
  }
  const parts: string[] = []
  const put = (label: string, value: string): void => {
    if (value) parts.push(`${label}: ${value}`)
  }
  put('标题', pick('Title'))
  put('作者', pick('Author'))
  put('主题', pick('Subject'))
  put('关键词', pick('Keywords'))
  put('创建工具', pick('Creator'))
  put('生成器', pick('Producer'))
  put('创建时间', pdfDateText(pick('CreationDate')))
  put('修改时间', pdfDateText(pick('ModDate')))
  return parts.length > 0 ? `[文档信息] ${parts.join(' · ')}` : ''
}

/** 文档元数据（Info 字典）→ 一行；没有 getMetadata 的实现 / 读失败都返回空串 */
/** PDF 纸张名（按点匹配，容差 2pt） */
function pdfPaperName(w: number, h: number): string {
  const papers: Array<[string, number, number]> = [
    ['A3', 842, 1191],
    ['A4', 595, 842],
    ['A5', 420, 595],
    ['Letter', 612, 792],
    ['Legal', 612, 1008]
  ]
  const a = Math.min(w, h)
  const b = Math.max(w, h)
  for (const [name, pw, ph] of papers) {
    if (Math.abs(a - pw) <= 2 && Math.abs(b - ph) <= 2) return name
  }
  return ''
}

/** 一页的版面信息（MediaBox 尺寸 + 旋转） */
interface PdfPageBox {
  page: number
  w: number
  h: number
  rotate: number
}

/**
 * 页面尺寸（每页 MediaBox + /Rotate）→ `[页面尺寸] A4 纵向(595×842pt) · 共 3 页`
 *
 * - 尺寸按**显示口径**给：旋转 90/270 时宽高互换（读者看到的就是换过之后的）；
 * - 所有页一样 → 合并成一行；不一样 → 页数少时逐页列，页数多时按尺寸归并计数
 *   （30 页逐页列会变成一行巨无霸）。
 */
const MAX_PDF_PAGE_SIZE_LIST = 8

/** 最多列多少个页标签（页数多时归并） */
const MAX_PDF_PAGE_LABELS = 20

/**
 * 标记信息（catalog 的 /MarkInfo）→ `[标记信息] 已标记`。
 * 只有**已标记**（Tagged）的 PDF 才出这一行：未标记是常态，报出来全是噪声。
 *
 * pdfjs 的 `getMarkInfo()` 返回的是 `Map([["Marked", true]])`，不是普通对象 ——
 * 直接读 `info.Marked` 永远拿到 undefined（踩过一次）。
 */
async function pdfMarkInfoLine(doc: PdfDocument): Promise<string> {
  if (typeof doc.getMarkInfo !== 'function') return ''
  try {
    const info = await doc.getMarkInfo()
    if (!info) return ''
    const marked = info instanceof Map ? info.get('Marked') : info.Marked
    return marked === true ? '[标记信息] 已标记' : ''
  } catch {
    return ''
  }
}

/**
 * 页码标签（catalog 的 /PageLabels）→ `[页标签] 第1页=i · 第2页=ii`。
 * 标签与页序一致（普通数字）就不报 —— 那种情况没有信息量。
 */
async function pdfPageLabelLine(doc: PdfDocument): Promise<string> {
  if (typeof doc.getPageLabels !== 'function') return ''
  try {
    const labels = await doc.getPageLabels()
    if (!Array.isArray(labels) || labels.length === 0) return ''
    const diff: string[] = []
    labels.forEach((label, i) => {
      if (typeof label !== 'string' || label === '') return
      if (label === String(i + 1)) return
      diff.push(`第${i + 1}页=${label}`)
    })
    if (diff.length === 0) return ''
    const shown = diff.slice(0, MAX_PDF_PAGE_LABELS)
    return `[页标签] ${shown.join(' · ')}${diff.length > shown.length ? ` · …(共${diff.length}页)` : ''}`
  } catch {
    return ''
  }
}

function pdfPageSizeLine(boxes: PdfPageBox[]): string {
  if (boxes.length === 0) return ''
  const desc = (b: PdfPageBox): string => {
    const rot = ((Math.round(b.rotate) % 360) + 360) % 360
    const swap = rot === 90 || rot === 270
    const w = Math.round(swap ? b.h : b.w)
    const h = Math.round(swap ? b.w : b.h)
    const name = pdfPaperName(w, h)
    const orient = w >= h ? '横向' : '纵向'
    const rotPart = rot === 0 ? '' : `·旋转${rot}°`
    return `${name ? `${name} ` : ''}${orient}${rotPart}(${w}×${h}pt)`
  }
  const first = desc(boxes[0])
  const uniform = boxes.every((b) => desc(b) === first)
  if (uniform) return `[页面尺寸] ${first} · 共 ${boxes.length} 页`
  if (boxes.length <= MAX_PDF_PAGE_SIZE_LIST) {
    return `[页面尺寸] ${boxes.map((b) => `第${b.page}页 ${desc(b)}`).join(' · ')}`
  }
  const counts = new Map<string, number>()
  for (const b of boxes) {
    const d = desc(b)
    counts.set(d, (counts.get(d) ?? 0) + 1)
  }
  const merged = [...counts.entries()].map(([d, n]) => `${d}×${n}页`).join(' · ')
  return `[页面尺寸] 共 ${boxes.length} 页 · ${merged}`
}

/** 标签结构统计（跨页合并） */
interface PdfStructSummary {
  lang: string
  roles: Map<string, number>
  th: number
  td: number
}

/** 结构树里不计入角色计数的容器角色 */
const PDF_STRUCT_SKIP_ROLES = new Set(['Root', 'NonStruct', 'Document', 'Part', 'TR', 'TH', 'TD'])

/** 递归统计结构节点：角色计数 + 表头格/数据格 + 语言 */
function pdfStructWalk(node: PdfStructNode, out: PdfStructSummary): void {
  for (const child of node.children ?? []) {
    const role = child.role ?? ''
    // Root / NonStruct / Document 是容器（Document 上挂语言）；TR/TH/TD 的数量
    // 已经在 Table 的「表头/数据」里体现，不再单列，免得噪声。
    if (role && !PDF_STRUCT_SKIP_ROLES.has(role)) {
      out.roles.set(role, (out.roles.get(role) ?? 0) + 1)
    }
    if (role === 'TH') out.th++
    if (role === 'TD') out.td++
    if (child.lang && !out.lang) out.lang = child.lang
    pdfStructWalk(child, out)
  }
}

/**
 * 标签结构（pdfjs 的 getStructTree）→ `[标签结构] 语言 zh-CN · H1×1 · P×2 · Table×1(表头5 数据10)]`
 *
 * - 没有结构树（未标记 PDF）→ 不出这一行；
 * - Root / NonStruct 是容器，不计数。
 */
function pdfStructLine(summary: PdfStructSummary): string {
  if (summary.roles.size === 0) return ''
  const parts: string[] = []
  if (summary.lang) parts.push(`语言 ${summary.lang}`)
  const roles: string[] = []
  for (const [role, n] of summary.roles) {
    if (role === 'Table') roles.push(`Table×${n}(表头${summary.th} 数据${summary.td})`)
    else roles.push(`${role}×${n}`)
  }
  if (roles.length > 0) parts.push(roles.join(' · '))
  if (parts.length === 0) return ''
  return `[标签结构] ${parts.join(' · ')}`
}

/** PDF 字面量串 `(…)` 的转义还原（\n / \( / 八进制…） */
function pdfLiteralText(raw: string): string {
  return raw.replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, e: string) => {
    if (/^[0-7]+$/.test(e)) return String.fromCharCode(parseInt(e, 8))
    const map: Record<string, string> = {
      n: '\n',
      r: '\r',
      t: '\t',
      b: '\b',
      f: '\f',
      '(': '(',
      ')': ')',
      '\\': '\\'
    }
    return map[e] ?? e
  })
}

/** PDF 文本串（`(…)` 或 `<hex>`，hex 带 FEFF 按 UTF-16BE）→ 可读文字 */
function pdfTextString(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.startsWith('<')) {
    const hex = trimmed.slice(1, -1).replace(/\s+/g, '')
    if (!/^[0-9A-Fa-f]+$/.test(hex) || hex.length % 4 !== 0) return ''
    let out = ''
    const be = hex.slice(0, 4).toUpperCase() === 'FEFF'
    for (let i = be ? 4 : 0; i + 3 < hex.length; i += 4) {
      out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16))
    }
    return out
  }
  return pdfLiteralText(trimmed.slice(1, -1))
}

/** /ViewerPreferences 里值得报的键（缺省值不报） */
const PDF_VIEWER_PREF_LABELS: Array<[string, string]> = [
  ['DisplayDocTitle', '显示标题栏'],
  ['HideToolbar', '隐藏工具栏'],
  ['HideMenubar', '隐藏菜单栏'],
  ['HideWindowUI', '隐藏界面元素'],
  ['FitWindow', '窗口适应页面'],
  ['CenterWindow', '窗口居中'],
  ['PickTrayByPDFSize', '按页面尺寸选纸']
]

/** catalog 的 `/PageMode` → 打开文档时的显示模式（认不出的不猜） */
const PDF_PAGE_MODE_TEXT: Record<string, string> = {
  UseNone: '文档',
  UseOutlines: '大纲',
  UseThumbs: '缩略图',
  FullScreen: '全屏',
  UseOC: '可见内容',
  UseAttachments: '附件'
}

/**
 * catalog 的 `/Lang` 与 `/ViewerPreferences` → `[文档语言] …` / `[显示偏好] …`
 *
 * pdfjs 没有暴露这两个字段的公开接口，只能扫原始字节（对象流压缩过的 PDF 扫不到 → 不出行，不猜）。
 */
function pdfCatalogInfoLines(bytes: Uint8Array): string[] {
  const raw = new TextDecoder('latin1').decode(bytes)
  const out: string[] = []
  const lang = /\/Lang\s*(\((?:\\[\s\S]|[^\\()])*\)|<[0-9A-Fa-f\s]+>)/.exec(raw)?.[1] ?? ''
  const langText = lang ? pdfTextString(lang).trim() : ''
  if (langText) out.push(`[文档语言] ${langText}`)
  // 打开时的显示模式（大纲 / 缩略图 / 全屏…）——目录型 PDF 的入口形态
  const pageMode = /\/PageMode\s*\/(\w+)/.exec(raw)?.[1] ?? ''
  const modeText = PDF_PAGE_MODE_TEXT[pageMode] ?? ''
  if (modeText) out.push(`[显示模式] ${modeText}`)
  const vp = /\/ViewerPreferences\s*<<([\s\S]{0,800}?)(?:>>)/.exec(raw)?.[1] ?? ''
  if (!vp) return out
  const parts: string[] = []
  for (const [key, label] of PDF_VIEWER_PREF_LABELS) {
    if (new RegExp(`/${key}\\s+true\\b`).test(vp)) parts.push(label)
  }
  if (/\/PrintScaling\s*\/None\b/.test(vp)) parts.push('打印不缩放')
  if (/\/Direction\s*\/R2L\b/.test(vp)) parts.push('从右到左')
  if (/\/NonFullScreenPageMode\s*\/UseOutlines\b/.test(vp)) parts.push('全屏显示书签')
  if (/\/NonFullScreenPageMode\s*\/UseThumbs\b/.test(vp)) parts.push('全屏显示缩略图')
  if (parts.length > 0) out.push(`[显示偏好] ${parts.join(' · ')}`)
  return out
}

async function pdfMetadataLine(doc: PdfDocument): Promise<string> {
  if (typeof doc.getMetadata !== 'function') return ''
  try {
    const meta = await doc.getMetadata()
    const info = meta?.info
    if (!info || typeof info !== 'object') return ''
    return pdfInfoLine(info as Record<string, unknown>)
  } catch {
    return ''
  }
}

/**
 * PDF 截断提示行（第七十二阶段）。
 *
 * 背景：PDF 分支有两处上限 —— 页数上限（MAX_PAGES=200）与字符上限（maxChars=200000）。
 * 之前两处都只有信封上的 truncated=true，**正文从头到尾不提「还有多少页没给」**；
 * 而 PDF 正文里没有任何页码标记，agent 只读正文时根本看不出自己拿到的是全书第几页。
 * Office 分支第六十三阶段已有同口径提示行（全文 N 字符/M 行…）→ 这里补齐跨格式不对称。
 *
 * 只在真的截断时出现；未截断的 PDF 正文逐字不变（回归红线）。
 */
function pdfTruncationNotice(
  total: number,
  start: number,
  lastExtracted: number,
  extracted: number,
  reasons: string[]
): string {
  const dropped = total - extracted
  const head = `全文 ${total} 页，此处仅输出第 ${start}-${lastExtracted} 页`
  const tail = dropped > 0 ? `，其余 ${dropped} 页未输出` : ''
  const why = reasons.length ? ` · 原因：${reasons.join('、')}` : ''
  // 刻意不过 normalizeText：Office 分支第六十三阶段的提示行保留全角标点（e2e 断言按全角写），
  // 这里跟着同一口径，别让两种格式的提示行长得不一样。
  return `[注意：文档过长，已截断——${head}${tail}${why}]`
}

/**
 * PDF 正文单元定位标记（第七十三阶段）。
 *
 * 背景：PDF 是唯一的「离散单元」格式却没有单元定位标记 —— PPTX 正文每页有 `[幻灯片 N]`、
 * XLSX 每个表有 `[工作表 名]`，PDF 的页与页之间只有空行（174 档真实语料实测：正文含任何
 * `[第 N 页]` 的档 = 0）。agent 只读正文时无从判断一句话落在第几页，也无法引用页码。
 *
 * 口径：标记放在**每页正文的最前面**，与 Office 分支的单元块头同位置；
 * 页号用 PDF 的 1 起物理页序（与信封 pages[].page / pageStart / pageEnd 同一口径），
 * 不用文档自带的 /PageLabels（那是 `[页标签]` 那一行的职责）。
 */
function pdfPageMark(page: number): string {
  return `[第 ${page} 页]`
}

/** 一页的正文块 = 定位标记 + 该页文字；空白页只留标记（明确告诉 agent「这页没有文字」）。 */
function pdfPageBlock(page: number, text: string): string {
  const mark = pdfPageMark(page)
  return text ? `${mark}\n${text}` : mark
}

/** 内部跳转目标 → 目标页号（1 起）；解析不出来返回 null（不猜） */
async function pdfDestPage(doc: PdfDocument, dest: unknown): Promise<number | null> {
  const ref = Array.isArray(dest) ? dest[0] : dest
  if (!ref || typeof ref !== 'object') return null
  const num = (ref as { num?: unknown }).num
  if (typeof num !== 'number') return null
  if (typeof doc.getPageIndex !== 'function') return null
  try {
    const idx = await doc.getPageIndex(ref)
    return typeof idx === 'number' && idx >= 0 ? idx + 1 : null
  } catch {
    return null
  }
}

/**
 * 其它注释子类型 → 中文名（高亮 / 下划线 / 删除线 / 方框…）。
 *
 * 这些注释**类型本身就是信息**：Word / Acrobat 导出的批注多数是「高亮」或「删除线」，
 * 之前一律被丢掉 —— agent 只看到正文，看不出作者划掉了哪段。
 */
const PDF_ANNOTATION_SUBTYPE_TEXT: Record<string, string> = {
  Highlight: '高亮',
  Underline: '下划线',
  StrikeOut: '删除线',
  Squiggly: '波浪线',
  Square: '方框',
  Circle: '圆形',
  Line: '线条',
  Polygon: '多边形',
  PolyLine: '折线',
  Stamp: '图章',
  FileAttachment: '文件附件',
  Sound: '声音',
  Movie: '影片',
  Screen: '屏幕',
  PrinterMark: '打印标记',
  TrapNet: '网络陷阱',
  Watermark: '水印',
  Redact: '密文'
}

/**
 * 一页的注释 / 链接 / 表单域 → 标记文本。
 *
 * - `Link` + `url` → `[链接: …]`；`Link` + `dest` → `[跳转: 第 N 页]`（页号解析不出就写「内部链接」）
 * - `Text` / `FreeText` 便笺 → `[注释(作者): 正文]`
 * - `Widget` 表单域 → `[表单: 字段名 = 已填值]`
 * - 其它子类型（高亮 / 删除线…）→ `[标注(作者): 高亮]`
 *
 * 注释读不出来不影响正文（调用方 try/catch）。
 */
async function pdfAnnotationMarks(doc: PdfDocument, annots: PdfAnnotation[]): Promise<string> {
  const out: string[] = []
  for (const a of annots) {
    const subtype = a.subtype ?? ''
    if (subtype === 'Link') {
      if (a.url) out.push(`[链接: ${a.url}]`)
      else if (a.dest) {
        const page = await pdfDestPage(doc, a.dest)
        out.push(page ? `[跳转: 第 ${page} 页]` : '[跳转: 内部链接]')
      }
      continue
    }
    if (subtype === 'Text' || subtype === 'FreeText') {
      const contents = (a.contentsObj?.str ?? '').trim()
      const author = (a.titleObj?.str ?? '').trim()
      if (contents) out.push(author ? `[注释(${author}): ${contents}]` : `[注释: ${contents}]`)
      continue
    }
    if (subtype === 'Widget') {
      const name = (a.fieldName ?? '').trim()
      const value = typeof a.fieldValue === 'string' ? a.fieldValue.trim() : ''
      if (name || value) out.push(`[表单: ${name}${value ? ` = ${value}` : ''}]`)
      continue
    }
    const subtypeText = PDF_ANNOTATION_SUBTYPE_TEXT[subtype]
    if (subtypeText) {
      const contents = (a.contentsObj?.str ?? '').trim()
      const author = (a.titleObj?.str ?? '').trim()
      const body = contents ? `${subtypeText} · ${contents}` : subtypeText
      out.push(author ? `[标注(${author}): ${body}]` : `[标注: ${body}]`)
      continue
    }
  }
  return out.length > 0 ? ` ${out.join(' ')}` : ''
}

/** 最多显示几个 PDF 内嵌附件 */
const MAX_PDF_ATTACHMENTS = 20
/** 内嵌附件正文最多显示多少字符（超了只给头部） */
const MAX_ATTACHMENT_CHARS = 2000

/**
 * PDF 内嵌附件（catalog 的 /Names /EmbeddedFiles）→ 标记行。
 * 附件名 + 字节数；内容是 UTF-8 文本时顺手给一段正文（二进制不给，免得刷屏）。
 * 没有 getAttachments 的实现 / 读失败 → 不出标记。
 */
async function pdfAttachmentLines(doc: PdfDocument): Promise<string[]> {
  if (typeof doc.getAttachments !== 'function') return []
  let atts: Map<string, { filename?: string; rawFilename?: string; description?: string }> | null = null
  try {
    atts = await doc.getAttachments()
  } catch {
    return []
  }
  if (!atts) return []
  const out: string[] = []
  for (const [key, item] of atts) {
    if (out.length >= MAX_PDF_ATTACHMENTS) break
    const name = item?.filename || key
    // 内容是按需拉的（getAttachments 只给元信息），拉不到就只报名字
    let content: Uint8Array | null = null
    if (typeof doc.getAttachmentContent === 'function') {
      try {
        content = await doc.getAttachmentContent(key)
      } catch {
        content = null
      }
    }
    const size = content?.length ?? 0
    const text = attachmentText(content ?? undefined)
    const desc = (item?.description ?? '').trim()
    out.push(
      `[附件] ${name} (${size} B)${desc ? ` · 说明: ${desc}` : ''}${text ? `: ${text}` : ''}`
    )
  }
  return out
}

/** 附件字节 → 可读文本（不是 UTF-8 文本 / 太大 / 含 NUL → 返回空串） */
function attachmentText(content: Uint8Array | undefined): string {
  if (!content || content.length === 0) return ''
  if (content.length > MAX_ATTACHMENT_CHARS * 4) return ''
  let decoded = ''
  try {
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(content)
  } catch {
    return ''
  }
  if (decoded.includes('\u0000')) return ''
  const flat = decoded.replace(/\s+/g, ' ').trim()
  if (!flat) return ''
  return flat.length > MAX_ATTACHMENT_CHARS ? `${flat.slice(0, MAX_ATTACHMENT_CHARS)}...` : flat
}

/* ------------------------------ CSV 表格 ------------------------------ */

/**
 * CSV 分隔符候选（按优先级）。
 * 实测语料（F:\soft 下 100 档真实 csv）：逗号 72 档 · 竖线 27 档 · 制表符 1 档
 * → 分隔符必须自己认，不能写死逗号。
 */
const CSV_DELIMITERS = [',', ';', '\t', '|']

/** 分隔符 → 中文标签（给标记行用） */
const CSV_DELIMITER_LABEL: Record<string, string> = {
  ',': '逗号',
  ';': '分号',
  '\t': '制表符',
  '|': '竖线'
}

/** CSV 解码结果 */
interface CsvDecodeResult {
  /** 解码后的文本 */
  text: string
  /** 编码名（给标记行用） */
  encoding: string
}

/**
 * CSV 文本解码：BOM 优先 → 严格 UTF-8 → GB18030（中文 CSV 常见）→ 宽松 UTF-8 兜底。
 *
 * 判据必须是「能不能严格解码」，不能是「解码结果里有没有 U+FFFD」：
 * 数据里本来就可能有合法的 U+FFFD 字符（实测语料 _memory-audit-e.csv 就是这种），
 * 用「含 U+FFFD」当判据会把合法 UTF-8 误判成坏字，还可能改用 GB18030 把中文解成乱码。
 */
function decodeCsvBuffer(buf: Buffer): CsvDecodeResult {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return { text: buf.slice(3).toString('utf8'), encoding: 'UTF-8（含 BOM）' }
  }
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    try {
      return { text: new TextDecoder('utf-16le').decode(buf.subarray(2)), encoding: 'UTF-16LE' }
    } catch {
      /* 运行时没有这个解码器就落到下面 */
    }
  }
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    try {
      return { text: new TextDecoder('utf-16be').decode(buf.subarray(2)), encoding: 'UTF-16BE' }
    } catch {
      /* 同上 */
    }
  }
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(buf), encoding: 'UTF-8' }
  } catch {
    /* 不是合法 UTF-8 → 试 GB18030 */
  }
  try {
    return { text: new TextDecoder('gb18030', { fatal: true }).decode(buf), encoding: 'GB18030' }
  } catch {
    /* 两种编码都不干净 → 兜底 */
  }
  const loose = new TextDecoder('utf-8').decode(buf)
  return { text: loose, encoding: loose.includes('\ufffd') ? 'UTF-8（含坏字）' : 'UTF-8' }
}

/**
 * 猜分隔符：数前 60 行里各候选分隔符的出现次数（引号内的不算）。
 * 计数相同就按候选表顺序取靠前的（逗号优先）。
 */
function sniffCsvDelimiter(text: string): string {
  const sample = text.split('\n', 60).join('\n')
  let best = ','
  let bestCount = -1
  for (const d of CSV_DELIMITERS) {
    let count = 0
    let inQuote = false
    for (let i = 0; i < sample.length; i++) {
      const ch = sample[i]
      if (ch === '"') {
        inQuote = !inQuote
        continue
      }
      if (!inQuote && ch === d) count++
    }
    if (count > bestCount) {
      bestCount = count
      best = d
    }
  }
  return best
}

/**
 * CSV 记录解析（RFC 4180 口径）：双引号包裹的字段里可以有分隔符与换行，
 * 两个双引号表示一个双引号。末尾的空行丢掉（文件常以换行结尾）。
 */
function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuote = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuote) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
          continue
        }
        inQuote = false
        continue
      }
      cell += ch
      continue
    }
    if (ch === '"' && cell === '') {
      inQuote = true
      continue
    }
    if (ch === delimiter) {
      row.push(cell)
      cell = ''
      continue
    }
    if (ch === '\r') continue
    if (ch === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
      continue
    }
    cell += ch
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  while (rows.length > 0 && rows[rows.length - 1].every((c) => c.trim() === '')) rows.pop()
  return rows
}

/**
 * CSV 文件 → 预览文本：一条结构标记行 + Markdown 表格。
 *
 * 口径与 DOCX 表格一致：首行作表头、缺的列补空、竖线转义、格内换行变 <br>。
 * 不做 NFKC 归一（那是「排版噪声」，数据里的全角字符要原样保留）。
 */
function extractCsvText(filePath: string): string {
  const buf = fs.readFileSync(filePath)
  const { text, encoding } = decodeCsvBuffer(buf)
  const delimiter = sniffCsvDelimiter(text)
  const rows = parseCsvRows(text, delimiter)
  if (rows.length === 0) return ''
  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0)
  const lines: string[] = []
  lines.push(
    `[CSV] 编码: ${encoding} · 分隔符: ${CSV_DELIMITER_LABEL[delimiter] ?? delimiter} · ${rows.length} 行 · ${maxCols} 列`
  )
  lines.push(`| ${rows[0].map((c) => markdownCell(c)).join(' | ')} |`)
  lines.push(`| ${new Array(maxCols).fill('---').join(' | ')} |`)
  for (let i = 1; i < rows.length; i++) {
    const padded = [...rows[i]]
    while (padded.length < maxCols) padded.push('')
    lines.push(`| ${padded.map((c) => markdownCell(c)).join(' | ')} |`)
  }
  return lines.join('\n')
}

export async function previewDocument(input: DocumentPreviewInput): Promise<DocumentPreview> {
  const resolved = resolveInputPath(input)
  const stat = fs.statSync(resolved)

  const base: DocumentPreview = {
    kind: detectDocumentKind(resolved),
    name: path.basename(resolved),
    path: resolved,
    size: stat.size,
    modifiedAt: stat.mtime.toISOString(),
    pageCount: null,
    pages: [],
    text: '',
    truncated: false,
    error: null,
    outline: []
  }

  const maxChars = Math.max(1, Math.min(input.maxChars ?? MAX_CHARS, MAX_CHARS))

  // Office 三兄弟（DOCX / PPTX / XLSX）都是「zip + XML」，解出文本即可；
  // 第七十五阶段补 CSV（纯文本表格，编码与分隔符自己认）
  if (base.kind === 'docx' || base.kind === 'pptx' || base.kind === 'xlsx' || base.kind === 'csv') {
    const label = base.kind === 'csv' ? 'CSV' : base.kind.toUpperCase()
    if (stat.size > MAX_FILE_BYTES) {
      return { ...base, error: `文件过大（${stat.size} B），超过 ${MAX_FILE_BYTES} B 上限，不做预览` }
    }
    try {
      const text =
        base.kind === 'docx'
          ? extractDocxText(readDocxParts(resolved))
          : base.kind === 'pptx'
            ? extractPptxText(resolved)
            : base.kind === 'xlsx'
              ? extractXlsxText(resolved)
              : extractCsvText(resolved)
      if (!text) return { ...base, error: `${label} 里没有可抽取的文字` }
      if (text.length <= maxChars) return { ...base, text, truncated: false, error: null }
      // 第六十三阶段：截断改为「行边界切 + 尾部提示」。
      // 此前是裸 slice(0, maxChars)：真实档 红绿灯报表.xlsx（全文 480460 字符/916 行）
      // 被静默切掉 58%（280460 字符/311 行），切点卡在公式中间，agent 毫无察觉。
      const cutIdx = text.lastIndexOf('\n', maxChars)
      const head = cutIdx > 0 && cutIdx < maxChars ? text.slice(0, cutIdx) : text.slice(0, maxChars)
      const keptLines = head.split('\n').length
      const totalLines = text.split('\n').length
      return {
        ...base,
        text: `${head}\n[注意：文档过长，已截断——全文 ${text.length} 字符/${totalLines} 行，此处仅输出前 ${head.length} 字符/${keptLines} 行，其余 ${text.length - head.length} 字符/${totalLines - keptLines} 行未输出]`,
        truncated: true,
        error: null
      }
    } catch (e) {
      const msg = String((e as Error)?.message ?? e)
      return { ...base, error: `${label} 解析失败：${msg.slice(0, 200)}` }
    }
  }

  if (base.kind !== 'pdf') {
    return { ...base, error: '暂只支持 PDF / DOCX / PPTX / XLSX 预览（其他格式请用文件列表里的文本读取）' }
  }
  if (stat.size > MAX_FILE_BYTES) {
    return { ...base, error: `文件过大（${stat.size} B），超过 ${MAX_FILE_BYTES} B 上限，不做预览` }
  }

  const maxPages = Math.max(1, Math.min(input.maxPages ?? MAX_PAGES, MAX_PAGES))

  try {
    const pdfjs = loadPdfjs()
    const data = new Uint8Array(fs.readFileSync(resolved))
    // catalog 的 /Lang 与 /ViewerPreferences 必须先扫：pdfjs 会把 data 的底层缓冲区转移走
    const catalogLines = pdfCatalogInfoLines(data)
    const doc = await pdfjs.getDocument(pdfDocumentOptions(data)).promise
    const total = doc.numPages
    // 文档元数据（Info 字典）→ 置顶一行（没有 getMetadata 的实现就跳过）
    const infoLine = await pdfMetadataLine(doc)
    // 第三十一阶段：可指定页码范围（startPage / endPage），越界一律夹住
    // 不给 startPage → 从第 1 页起；不给 endPage → 到最后一页止（各自有自己的默认值）
    const start = clampInt(input.startPage, 1, 1, total)
    const end = clampInt(input.endPage, total, start, total)
    const take = Math.min(end - start + 1, maxPages)
    const lastPage = start + take - 1
    const pages: DocumentPreviewPage[] = []
    const pageBoxes: PdfPageBox[] = []
    const structSummary: PdfStructSummary = { lang: '', roles: new Map(), th: 0, td: 0 }
    let chars = infoLine.length
    let truncated = false
    let hitCharCap = false
    for (let i = start; i <= lastPage; i++) {
      const page = await doc.getPage(i)
      // 页面尺寸（MediaBox + 旋转）：多尺寸/横竖混排的文档要靠这个才看得出来
      if (Array.isArray(page.view) && page.view.length >= 4) {
        pageBoxes.push({
          page: i,
          w: Math.abs(page.view[2] - page.view[0]),
          h: Math.abs(page.view[3] - page.view[1]),
          rotate: typeof page.rotate === 'number' ? page.rotate : 0
        })
      }
      // 标签结构（未标记的 PDF 没有这棵树 → 读不到就跳过）
      if (typeof page.getStructTree === 'function') {
        try {
          const tree = await page.getStructTree()
          if (tree) pdfStructWalk(tree, structSummary)
        } catch {
          /* 结构树读不出来不影响正文 */
        }
      }
      const content = await page.getTextContent()
      let text = itemsToText(content.items)
      // 第五十阶段：PDF 表格结构重建（按坐标还原行列）
      // 只在真的认出表格时追加 [表格] 块；没有表格时正文逐字节不变
      try {
        const tableBlocks = pdfTableBlocks(content.items, page.getViewport({ scale: 1 }))
        if (tableBlocks.length > 0) {
          const tableText = tableBlocks.join('\n\n')
          text = text ? `${text}\n\n${tableText}` : tableText
        }
      } catch {
        /* 表格重建读不出坐标不影响正文 */
      }
      // 注释 / 链接 / 表单域（pdfjs 的 getAnnotations；没有这个方法的实现就跳过）
      if (typeof page.getAnnotations === 'function') {
        try {
          const marks = await pdfAnnotationMarks(doc, (await page.getAnnotations()) ?? [])
          if (marks) text = text ? `${text}${marks}` : marks.trim()
        } catch {
          /* 注释读不出来不影响正文 */
        }
      }
      // 第六十八阶段：整页抽不出文字时，本页若画了图片就明确说出来
      // （扫描件 / 纯图示页否则只剩空正文，agent 会误以为解析失败）
      if (!text.trim()) {
        try {
          const n = await pdfPageImageCount(page, pdfjs)
          if (n > 0) text = `[图片页] 本页无文字 · 含 ${n} 张图片`
        } catch {
          /* 绘制指令表读不出来不影响正文 */
        }
      }
      pages.push({ page: i, text })
      // 第七十三阶段：定位标记同样占 agent 的上下文 → 一并计入字符预算
      chars += pdfPageBlock(i, text).length
      if (chars >= maxChars) {
        truncated = true
        hitCharCap = true
        break
      }
    }
    const lastExtracted = pages.length ? pages[pages.length - 1].page : start
    // 页数上限真的咬到了（requested 区间比 maxPages 还长）
    const hitPageCap = end - start + 1 > maxPages
    if (lastExtracted < total) truncated = true
    const outline = await readPdfOutline(doc)
    // 内嵌附件（不可再生信息：正文里看不到，只能从附件里读）
    const attachmentLines = await pdfAttachmentLines(doc)
    // 第七十三阶段：每页正文前加一行 [第 N 页] 单元定位标记
    // （PPTX 有 [幻灯片 N]、XLSX 有 [工作表 名]；PDF 之前页与页之间只有空行）
    const body = pages.map((p) => pdfPageBlock(p.page, p.text)).join('\n\n')
    const pageSizeLine = pdfPageSizeLine(pageBoxes)
    const markInfoLine = await pdfMarkInfoLine(doc)
    const pageLabelLine = await pdfPageLabelLine(doc)
    const structLine = pdfStructLine(structSummary)
    const head = [
      infoLine,
      ...catalogLines,
      ...attachmentLines,
      pageSizeLine,
      markInfoLine,
      pageLabelLine,
      structLine
    ].filter(Boolean)
    // 第七十二阶段：截断时把「还剩多少页没给」写进正文（Office 分支第六十三阶段同口径）。
    // 之前只有信封上的 truncated=true —— agent 只读正文时看不出自己只拿到了前 200 页。
    const reasons: string[] = []
    if (hitCharCap) reasons.push(`已达字符上限 ${maxChars} 字符`)
    if (hitPageCap) reasons.push(`已达页数上限 ${maxPages} 页`)
    if (reasons.length === 0 && end < total) reasons.push('按指定页码范围抽取')
    const notice = truncated
      ? pdfTruncationNotice(total, start, lastExtracted, pages.length, reasons)
      : ''
    const bodyText = head.length > 0 ? `${head.join('\n')}\n${body}` : body
    return {
      ...base,
      pageCount: total,
      pages,
      text: notice ? `${bodyText}\n${notice}` : bodyText,
      truncated,
      error: null,
      pageStart: start,
      pageEnd: lastExtracted,
      outline
    }
  } catch (e) {
    const msg = String((e as Error)?.message ?? e)
    const reason = /password|encrypt/i.test(msg) ? 'PDF 已加密，需要密码才能预览' : `PDF 解析失败：${msg.slice(0, 200)}`
    return { ...base, error: reason }
  }
}

/* ------------------------------ PDF 位图渲染 ------------------------------ */

export interface DocumentPageImageInput {
  path?: string
  name?: string
  page?: number
  scale?: number
}

/** 打开 PDF（解析一次，供文本抽取 / 位图渲染共用） */
async function openPdfDoc(filePath: string): Promise<PdfDocument> {
  const pdfjs = loadPdfjs()
  const data = new Uint8Array(fs.readFileSync(filePath))
  return pdfjs.getDocument(pdfDocumentOptions(data)).promise
}

/** 把 PDF 的某一页渲染成 PNG（只给界面看；agent 读文本即可） */
async function renderPdfPageToPng(
  doc: PdfDocument,
  canvasMod: CanvasModule,
  pageNo: number,
  scale: number
): Promise<DocumentPageImage> {
  const page = await doc.getPage(pageNo)
  const viewport = page.getViewport({ scale })
  const canvas = canvasMod.createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height))
  const ctx = canvas.getContext('2d')
  await page.render({ canvas, canvasContext: ctx, viewport }).promise
  const png = canvas.toBuffer('image/png')
  return {
    page: pageNo,
    width: canvas.width,
    height: canvas.height,
    dataUrl: `data:image/png;base64,${png.toString('base64')}`
  }
}

/**
 * 把 PDF 的某一页渲染成 PNG data URL（只给界面看；agent 读文本即可）。
 * 出错直接抛（调用方是 IPC/界面，不是 agent），由界面显示原因。
 */
export async function renderDocumentPage(input: DocumentPageImageInput): Promise<DocumentPageImage> {
  const resolved = resolveInputPath(input)
  const stat = fs.statSync(resolved)
  if (detectDocumentKind(resolved) !== 'pdf') throw new Error('只有 PDF 支持位图预览')
  if (stat.size > MAX_FILE_BYTES) {
    throw new Error(`文件过大（${stat.size} B），超过 ${MAX_FILE_BYTES} B 上限，不渲染`)
  }

  const canvasMod = loadCanvas()
  const doc = await openPdfDoc(resolved)
  const pageNo = Math.max(1, Math.min(Math.floor(input.page ?? 1), doc.numPages))
  const scale = Math.max(MIN_SCALE, Math.min(input.scale ?? 1.5, MAX_SCALE))

  return renderPdfPageToPng(doc, canvasMod, pageNo, scale)
}

export interface DocumentThumbsInput {
  path?: string
  name?: string
  /** 要出缩略图的页码（1 起）；不给则取前若干页 */
  pages?: number[]
  /** 缩略图目标宽度（像素，默认 132） */
  width?: number
}

export interface DocumentPageThumbs {
  /** 文档总页数 */
  pageCount: number
  /** 已渲染的缩略图（按请求顺序） */
  thumbs: DocumentPageImage[]
}

/**
 * 渲染多页缩略图（导航条用；只给界面看，agent 读文本即可）。
 *
 * 缩略图按**目标宽度**归一，而不是按固定 scale —— PDF 页面尺寸不一（A4 / Letter / 横向），
 * 固定 scale 会让缩略图宽窄不一。宽度相同才排得齐。
 * 出错直接抛（调用方是 IPC/界面），由界面显示原因。
 */
export async function renderDocumentThumbs(input: DocumentThumbsInput): Promise<DocumentPageThumbs> {
  const resolved = resolveInputPath(input)
  const stat = fs.statSync(resolved)
  if (detectDocumentKind(resolved) !== 'pdf') throw new Error('只有 PDF 支持位图预览')
  if (stat.size > MAX_FILE_BYTES) {
    throw new Error(`文件过大（${stat.size} B），超过 ${MAX_FILE_BYTES} B 上限，不渲染`)
  }

  const canvasMod = loadCanvas()
  const doc = await openPdfDoc(resolved)
  const width = Math.max(MIN_THUMB_WIDTH, Math.min(Math.round(input.width ?? THUMB_WIDTH), MAX_THUMB_WIDTH))

  // 请求的页码先过滤掉越界 / 非法的；全空则退回「前若干页」
  const asked = (input.pages ?? []).filter((n) => Number.isFinite(n) && Math.floor(n) >= 1 && Math.floor(n) <= doc.numPages)
  const wanted = (asked.length ? asked : Array.from({ length: Math.min(doc.numPages, MAX_THUMBS) }, (_, i) => i + 1)).slice(
    0,
    MAX_THUMBS
  )

  const thumbs: DocumentPageImage[] = []
  for (const raw of wanted) {
    const pageNo = Math.floor(raw)
    const page = await doc.getPage(pageNo)
    const base = page.getViewport({ scale: 1 })
    const scale = width / Math.max(1, base.width)
    const viewport = page.getViewport({ scale })
    // 用 round 而不是 ceil：scale 是除法算出来的，viewport.width 常是 400.00000000000006 这种值，
    // ceil 会把它顶成 401（缩略图就比目标宽多 1 px，宽度不归一）。
    const canvas = canvasMod.createCanvas(Math.round(viewport.width), Math.round(viewport.height))
    const ctx = canvas.getContext('2d')
    // PDF 页面本身不画背景（透明），先铺白底再渲染，避免缩略图发黑
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    await page.render({ canvas, canvasContext: ctx, viewport }).promise
    const png = canvas.toBuffer('image/png')
    thumbs.push({
      page: pageNo,
      width: canvas.width,
      height: canvas.height,
      dataUrl: `data:image/png;base64,${png.toString('base64')}`
    })
  }

  return { pageCount: doc.numPages, thumbs }
}