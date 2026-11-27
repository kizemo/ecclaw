import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { app } from 'electron'
import { resolveMediaPath } from './media'
import { computeDrawOrder } from '../../shared/canvas-layer'
import type {
  CanvasDocument,
  CanvasImagesExportItem,
  CanvasImagesExportOptions,
  CanvasImagesExportResult,
  CanvasImagesExportSkip,
  CanvasNode,
  CanvasPngExportOptions
} from '../../shared/types'

/**
 * 画布导出 PNG（第九十阶段 · 画布线阶段二缺口③）。
 *
 * 用既有依赖 `@napi-rs/canvas` 在主进程把整份文档光栅化成 PNG（**零新增依赖**）。
 *
 * 关键事实（探针铁证，见 C:\Temp\ecclaw-verify\phase90-probe-png.cjs）：
 *   - 泛型字体 `sans-serif` 画中文 = **豆腐块**（两个不同汉字墨迹掩码完全相同，ink=104）
 *   - 注册系统中文字体（msyh.ttc）后，必须**显式写族名** `48px "Microsoft YaHei"`，
 *     中/国 掩码才不同（ink=520 / 778）→ 真实字形
 *   - 因此本模块：先注册候选系统字体，再按偏好列表挑一个真在 GlobalFonts.families 里的族。
 *
 * 坐标语义：子节点 position **相对父节点**，与 React Flow 一致（见 shared/types.ts）。
 */

/**
 * 裁剪框规整（第一百二十三阶段）。
 *
 * 主进程不引渲染侧模块（`src/lib/*` 只给渲染侧用）→ 这里放一份**同语义**的最小实现：
 * 归一化比例（0..1）、夹紧、w/h > 0。
 */
export function normalizeCrop(crop: { x: number; y: number; w: number; h: number } | null | undefined): {
  x: number
  y: number
  w: number
  h: number
} {
  const c = crop ?? { x: 0, y: 0, w: 1, h: 1 }
  const clamp01 = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0)
  const x = clamp01(c.x)
  const y = clamp01(c.y)
  const w = Math.min(clamp01(c.w), 1 - x)
  const h = Math.min(clamp01(c.h), 1 - y)
  return { x, y, w: Math.max(w, 0.0001), h: Math.max(h, 0.0001) }
}

export interface Canvas2D {
  fillStyle: string
  strokeStyle: string
  lineWidth: number
  font: string
  textBaseline: string
  fillRect(x: number, y: number, w: number, h: number): void
  strokeRect(x: number, y: number, w: number, h: number): void
  fillText(text: string, x: number, y: number): void
  measureText(text: string): { width: number }
  drawImage(img: unknown, x: number, y: number, w: number, h: number): void
  /** 带源矩形（裁剪用；第一百二十三阶段） */
  drawImage(
    img: unknown,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ): void
  setLineDash(segments: number[]): void
  scale(x: number, y: number): void
  beginPath(): void
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  stroke(): void
  save(): void
  restore(): void
}

interface CanvasSurface {
  getContext(type: '2d'): Canvas2D
  /** 第二个参数只对 image/jpeg 生效（质量 0~100） */
  toBuffer(mime: string, quality?: number): Buffer
}

interface CanvasImage {
  width: number
  height: number
}

interface CanvasModule {
  createCanvas(width: number, height: number): CanvasSurface
  loadImage?(path: string): Promise<CanvasImage>
  GlobalFonts?: {
    registerFromPath(path: string, nameAlias?: string): boolean
    families: Array<{ family: string }>
  }
}

/** 导出选项的类型定义放在共享契约里（shared/types.ts）→ 渲染侧 / preload 共用同一份 */
export type { CanvasPngExportOptions }

/** 导出结果 */
export interface CanvasPngExportResult {
  width: number
  height: number
  bytes: number
}

/** 中文字体候选路径（按优先级） */
const CJK_FONT_PATHS = [
  'C:/Windows/Fonts/msyh.ttc',
  'C:/Windows/Fonts/simhei.ttf',
  'C:/Windows/Fonts/simsun.ttc',
  '/System/Library/Fonts/PingFang.ttc',
  '/Library/Fonts/Arial Unicode.ttf',
  '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
  '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
]

/** 中文字族偏好列表（注册后按此顺序挑一个真存在的族） */
const CJK_FAMILY_PREF = [
  'Microsoft YaHei',
  'SimHei',
  'SimSun',
  'PingFang SC',
  'Heiti SC',
  'Noto Sans CJK SC',
  'WenQuanYi Zen Hei',
  'Microsoft JhengHei',
  'Arial Unicode MS'
]

/** 导出配色（主进程侧；渲染侧零裸 hex 不变量只约束 src/） */
export const PALETTE = {
  nodeFill: '#ffffff',
  nodeBorder: '#cecece',
  groupFill: '#f3f3f3',
  groupBorder: '#b9b9b9',
  title: '#1f1f1f',
  body: '#3c3c3c',
  edge: '#9aa0a6',
  white: '#ffffff'
}

export const DEFAULT_PADDING = 24
const TEXT_NODE_DEFAULT_W = 260
const TEXT_NODE_DEFAULT_H = 140
const TITLE_SIZE = 13
const BODY_SIZE = 12
const LINE_HEIGHT = 18

let cachedModule: CanvasModule | null = null
let cachedFamily: string | null = null

/** 取 @napi-rs/canvas（沿用 media.ts 的 createRequire 写法，打包后也能解析） */
export function canvasModule(): CanvasModule {
  if (cachedModule) return cachedModule
  const req = createRequire(path.join(app.getAppPath(), 'ecclaw-canvas-anchor.cjs'))
  cachedModule = req('@napi-rs/canvas') as CanvasModule
  return cachedModule
}

/**
 * 挑一个能出中文的字体族。
 *
 * 泛型 `sans-serif` 在本机画中文是豆腐块（探针实证），所以必须显式族名。
 * 先注册候选系统字体，再在 GlobalFonts.families 里按偏好列表找一个中文字族。
 */
export function resolveCjkFamily(): string {
  if (cachedFamily) return cachedFamily
  const mod = canvasModule()
  const fonts = mod.GlobalFonts
  if (!fonts) {
    cachedFamily = 'sans-serif'
    return cachedFamily
  }
  // 注册系统字体（已注册过会返回 false，不影响）
  for (const p of CJK_FONT_PATHS) {
    if (!fs.existsSync(p)) continue
    try {
      fonts.registerFromPath(p)
    } catch {
      /* 注册失败就换下一个候选 */
    }
  }
  const families = new Set((fonts.families || []).map((f) => f.family))
  for (const fam of CJK_FAMILY_PREF) {
    if (families.has(fam)) {
      cachedFamily = fam
      return cachedFamily
    }
  }
  // 兜底：只要注册进来过任何带 CJK 关键字的族就用它
  for (const fam of families) {
    if (/YaHei|Hei|Sun|Song|Ming|Yahei|CJK|Noto|WenQuan|PingFang/i.test(fam)) {
      cachedFamily = fam
      return cachedFamily
    }
  }
  cachedFamily = 'sans-serif'
  return cachedFamily
}

/** 字体串（显式族名，避免中文变豆腐块） */
function fontOf(size: number, family: string, bold = false): string {
  return `${bold ? '600 ' : ''}${size}px "${family}"`
}

/** 节点绝对坐标（子节点 position 相对父节点） */
function absolutePosition(doc: CanvasDocument, node: CanvasNode): { x: number; y: number } {
  const byId = new Map(doc.nodes.map((n) => [n.id, n]))
  let x = node.position.x
  let y = node.position.y
  let cursor = node.parentId ?? null
  let guard = 0
  while (cursor && guard++ < 64) {
    const parent = byId.get(cursor)
    if (!parent) break
    x += parent.position.x
    y += parent.position.y
    cursor = parent.parentId ?? null
  }
  return { x, y }
}

/** 节点矩形（绝对坐标） */
export function nodeRect(doc: CanvasDocument, node: CanvasNode): { x: number; y: number; w: number; h: number } {
  const pos = absolutePosition(doc, node)
  const w = node.width ?? (node.type === 'text' ? TEXT_NODE_DEFAULT_W : 0)
  const h = node.height ?? (node.type === 'text' ? TEXT_NODE_DEFAULT_H : 0)
  return { x: pos.x, y: pos.y, w, h }
}

/**
 * 内容包围盒（含分组子节点自身包围盒与 group 自身尺寸）。
 *
 * `allowed` 非空 = 只算这些节点（第一百三十七阶段「导出选中内容」）；null = 全量。
 */
export function contentBBox(
  doc: CanvasDocument,
  allowed: Set<string> | null = null
): { x: number; y: number; w: number; h: number } | null {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const add = (x: number, y: number, w: number, h: number): void => {
    if (w <= 0 || h <= 0) return
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x + w)
    maxY = Math.max(maxY, y + h)
  }
  for (const node of doc.nodes) {
    if (allowed && !allowed.has(node.id)) continue
    // group 的框按自身尺寸算；其子节点已按绝对坐标单独计入
    const r = nodeRect(doc, node)
    add(r.x, r.y, r.w, r.h)
  }
  if (!Number.isFinite(minX)) return null
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

/**
 * IPC 边界：节点子集参数（第一百三十七阶段）。
 *
 * 只收非空字符串、去重、上限 5000 个；空数组 / 非数组 = 缺省（全量）。
 */
export function normalizeNodeIds(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const out: string[] = []
  const seen = new Set<string>()
  for (const v of raw) {
    if (typeof v !== 'string') continue
    const id = v.trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    out.push(id)
    if (out.length >= 5000) break
  }
  return out.length ? out : undefined
}

/**
 * 把「选中节点」扩展成可导出的节点集合：选中的分组连同其全部后代一起导出。
 *
 * 缺省（undefined / 空数组）= null（全量）。
 * 给了 id 但一个都不在当前文档里 → 抛错（不静默退回全量：用户点了「只导选中」）。
 */
export function resolveExportSubset(doc: CanvasDocument, nodeIds: string[] | undefined): Set<string> | null {
  const ids = normalizeNodeIds(nodeIds)
  if (!ids) return null
  const byId = new Map(doc.nodes.map((n) => [n.id, n]))
  const roots = ids.filter((id) => byId.has(id))
  if (!roots.length) throw new Error('选中的内容不在当前画布中')
  const subset = new Set(roots)
  // 分组后代：父链能追到某个选中分组即算（guard 防脏数据成环）
  for (const node of doc.nodes) {
    let cursor = node.parentId ?? null
    let guard = 0
    while (cursor && guard++ < 64) {
      if (subset.has(cursor)) {
        subset.add(node.id)
        break
      }
      cursor = byId.get(cursor)?.parentId ?? null
    }
  }
  return subset
}

/** 按像素宽度折行（中文按字断行） */
function wrapText(ctx: Canvas2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    if (raw === '') {
      lines.push('')
      continue
    }
    let cur = ''
    for (const ch of raw) {
      const next = cur + ch
      if (cur && ctx.measureText(next).width > maxWidth) {
        lines.push(cur)
        cur = ch
      } else {
        cur = next
      }
    }
    lines.push(cur)
  }
  return lines
}

/** 倍率夹紧（外来值不可信：非正数 = 1；上限 8 倍，避免一张图把内存撑爆） */
export function clampScale(value: number | undefined): number {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return 1
  return Math.min(8, Math.max(0.1, n))
}

/**
 * 规整导出参数（IPC 边界：外来值一律夹紧，非法值回落缺省，不猜）。
 *
 * 第一百三十二阶段：底色 / 留白 / 倍率三项。
 */
export function normalizePngExportOptions(raw: unknown): CanvasPngExportOptions {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const pad = Number(o.padding)
  const format = o.format === 'jpg' ? 'jpg' : 'png'
  return {
    // JPG 没有 alpha 通道 → 透明底无意义，强制白底（不猜用户的意图）
    background: format === 'jpg' || o.background !== 'transparent' ? 'white' : 'transparent',
    padding: Number.isFinite(pad) ? Math.min(200, Math.max(0, Math.round(pad))) : DEFAULT_PADDING,
    scale: clampScale(Number(o.scale)),
    format,
    nodeIds: normalizeNodeIds(o.nodeIds)
  }
}

/** 把一份文档渲染成光栅缓冲（PNG / JPG，不落盘） */
export async function renderCanvasPng(
  doc: CanvasDocument,
  options?: CanvasPngExportOptions
): Promise<{ buffer: Buffer; width: number; height: number }> {
  if (!doc || !Array.isArray(doc.nodes)) throw new Error('画布文档不存在')
  // 选中子集（第一百三十七阶段）：bbox / 连线 / 节点都只看这些节点
  const subset = resolveExportSubset(doc, options?.nodeIds)
  const nodes = subset ? doc.nodes.filter((n) => subset.has(n.id)) : doc.nodes
  const bbox = contentBBox(doc, subset)
  if (!bbox) throw new Error('画布里没有可导出的内容')

  const padding = Math.max(0, options?.padding ?? DEFAULT_PADDING)
  const background = options?.background ?? 'white'
  // 透明底导出（第一百三十二阶段）：只导出「作品本身」—— 不画节点底板 / 边框 / 分组脚手架
  const transparent = background === 'transparent'
  // 倍率（第一百三十二阶段）：内容按 1 倍坐标绘制，整体再放大 → 输出像素 = 内容像素 × 倍率
  const scale = clampScale(options?.scale)
  const baseW = Math.max(1, Math.ceil(bbox.w + padding * 2))
  const baseH = Math.max(1, Math.ceil(bbox.h + padding * 2))
  const width = Math.max(1, Math.ceil(baseW * scale))
  const height = Math.max(1, Math.ceil(baseH * scale))

  const mod = canvasModule()
  const surface = mod.createCanvas(width, height)
  const ctx = surface.getContext('2d')

  if (background === 'white') {
    ctx.fillStyle = PALETTE.white
    ctx.fillRect(0, 0, width, height)
  }

  const family = resolveCjkFamily()
  const offsetX = padding - bbox.x
  const offsetY = padding - bbox.y
  // 之后的绘制都在**内容坐标系（1 倍）**里做，整体缩放交给 ctx.scale
  ctx.save()
  ctx.scale(scale, scale)

  // ---- 连线（先画，压在节点下面）----
  const rects = new Map<string, { x: number; y: number; w: number; h: number }>()
  for (const node of nodes) rects.set(node.id, nodeRect(doc, node))
  ctx.save()
  ctx.strokeStyle = PALETTE.edge
  ctx.lineWidth = 1
  for (const edge of doc.edges ?? []) {
    const a = rects.get(edge.source)
    const b = rects.get(edge.target)
    if (!a || !b) continue
    ctx.beginPath()
    ctx.moveTo(a.x + a.w / 2 + offsetX, a.y + a.h / 2 + offsetY)
    ctx.lineTo(b.x + b.w / 2 + offsetX, b.y + b.h / 2 + offsetY)
    ctx.stroke()
  }
  ctx.restore()

  // ---- 节点（按文档顺序画；父节点一定先于子节点）----
  // 第一百三十阶段：图层顺序 = 文档 nodes 数组顺序（屏幕 zIndex 同源），
  // 不再把 group 一律压到底 —— 那样导出跟屏幕看到的层叠对不上。
  const ordered = computeDrawOrder(nodes)

  for (const node of ordered) {
    const r = rects.get(node.id)
    if (!r || r.w <= 0 || r.h <= 0) continue
    const x = r.x + offsetX
    const y = r.y + offsetY

    if (node.type === 'group') {
      // 分组是编辑器脚手架 → 透明底导出时整块不画
      if (!transparent) {
        ctx.save()
        ctx.fillStyle = PALETTE.groupFill
        ctx.fillRect(x, y, r.w, r.h)
        ctx.strokeStyle = PALETTE.groupBorder
        ctx.lineWidth = 1
        ctx.setLineDash([5, 4])
        ctx.strokeRect(x + 0.5, y + 0.5, r.w - 1, r.h - 1)
        ctx.setLineDash([])
        ctx.fillStyle = PALETTE.body
        ctx.font = fontOf(11, family)
        ctx.textBaseline = 'top'
        ctx.fillText(node.data?.title || '分组', x + 8, y + 4)
        ctx.restore()
      }
      continue
    }

    if (node.type === 'image') {
      const code = node.data?.mediaCode
      if (!code) throw new Error(`图片节点缺少媒体引用：${node.id}`)
      const file = resolveMediaPath(code)
      if (!file || !fs.existsSync(file)) throw new Error(`图片缺失：${code}`)
      if (!mod.loadImage) throw new Error('图片解码不可用（缺少 @napi-rs/canvas loadImage）')
      const img = await mod.loadImage(file)
      ctx.save()
      // 透明底导出：不画节点底板 / 边框 → 导出图里只有图片本身
      if (!transparent) {
        ctx.fillStyle = PALETTE.nodeFill
        ctx.fillRect(x, y, r.w, r.h)
        ctx.strokeStyle = PALETTE.nodeBorder
        ctx.lineWidth = 1
        ctx.strokeRect(x + 0.5, y + 0.5, r.w - 1, r.h - 1)
      }
      // contain 适配（与渲染侧一致：裁剪区域 contain 进节点框 —— 第一百二十三阶段）
      const iw = img.width || 1
      const ih = img.height || 1
      const crop = normalizeCrop(node.data?.crop)
      const sx = crop.x * iw
      const sy = crop.y * ih
      const sw = Math.max(1, crop.w * iw)
      const sh = Math.max(1, crop.h * ih)
      const fitScale = Math.min(r.w / sw, r.h / sh)
      const dw = sw * fitScale
      const dh = sh * fitScale
      ctx.drawImage(img, sx, sy, sw, sh, x + (r.w - dw) / 2, y + (r.h - dh) / 2, dw, dh)
      ctx.restore()
      continue
    }

    // text 节点
    ctx.save()
    // 透明底导出：不画节点底板 / 边框 → 导出图里只有文字本身
    if (!transparent) {
      ctx.fillStyle = PALETTE.nodeFill
      ctx.fillRect(x, y, r.w, r.h)
      ctx.strokeStyle = PALETTE.nodeBorder
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, y + 0.5, r.w - 1, r.h - 1)
    }
    ctx.textBaseline = 'top'
    const title = node.data?.title || ''
    if (title) {
      ctx.fillStyle = PALETTE.title
      ctx.font = fontOf(TITLE_SIZE, family, true)
      ctx.fillText(title, x + 10, y + 8)
    }
    const bodyLines = wrapText(ctx, node.data?.text || '', Math.max(20, r.w - 20))
    ctx.fillStyle = PALETTE.body
    ctx.font = fontOf(BODY_SIZE, family)
    let ty = y + (title ? 28 : 8)
    for (const line of bodyLines) {
      if (ty > y + r.h - 6) break
      ctx.fillText(line, x + 10, ty)
      ty += LINE_HEIGHT
    }
    ctx.restore()
  }

  ctx.restore()
  // 格式（第一百三十七阶段）：JPG 走 Skia 默认质量上限（0.92），避免默认低质量糊成一片
  const isJpg = options?.format === 'jpg'
  const buffer = isJpg ? surface.toBuffer('image/jpeg', 92) : surface.toBuffer('image/png')
  return { buffer, width, height }
}

/** 把一份文档导出成 PNG 文件（落盘） */
export async function exportCanvasPng(
  doc: CanvasDocument,
  filePath: string,
  options?: CanvasPngExportOptions
): Promise<CanvasPngExportResult> {
  const target = String(filePath ?? '')
  if (!target) throw new Error('导出路径为空')
  const { buffer, width, height } = await renderCanvasPng(doc, options)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, buffer)
  return { width, height, bytes: buffer.length }
}

/** 文件名净化（标题里可能有 : / \ 等非法字符） */
export function safeFileName(title: string, fallback = 'canvas'): string {
  const raw = String(title ?? '').trim().replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim()
  if (!raw) return fallback
  return raw.slice(0, 80)
}

/** 批量导出：节点标题（标题 → 媒体文件名 → 「未命名素材」，与达笔同口径） */
function imageNodeTitle(node: CanvasNode): string {
  const title = String(node.data?.title ?? '').trim()
  if (title) return title
  const code = String(node.data?.mediaCode ?? '').trim()
  const base = code.split(/[\\/]/).pop() || ''
  const stem = base.replace(/\.[^.]+$/, '')
  return stem || '未命名素材'
}

/** 批量导出：重名文件自动加 `-2` / `-3`（同一目录内不覆盖） */
function uniqueImageName(base: string, ext: string, used: Set<string>): string {
  let name = base
  let n = 2
  while (used.has(`${name}.${ext}`.toLowerCase())) {
    name = `${base}-${n++}`
  }
  used.add(`${name}.${ext}`.toLowerCase())
  return name
}

/**
 * 批量导出图片（第一百三十八阶段 · 对齐达笔「导出全部图片」）。
 *
 * 文档顺序遍历**所有图片节点**（含分组内），每个节点沿用单张 PNG 导出的同一套参数
 * （裁剪 / 底色 / 留白 / 倍率 / 格式）渲染成独立文件：
 *   - 文件名 = 节点标题（→ 媒体文件名 → 「未命名素材」），重名自动 `-2`；
 *   - 缺媒体的节点计入 skipped（不中断整批）；
 *   - 渲染 / 写盘出错计入 failed（第一百三十九阶段：与 skipped 分开，对齐达笔口径）；
 *   - 一个图片节点都没有 → 抛错（不静默成功）。
 */
export async function exportCanvasImages(
  doc: CanvasDocument,
  dir: string,
  options?: CanvasImagesExportOptions
): Promise<CanvasImagesExportResult> {
  if (!doc || !Array.isArray(doc.nodes)) throw new Error('画布文档不存在')
  const targetDir = String(dir ?? '')
  if (!targetDir) throw new Error('导出目录为空')
  const base = normalizePngExportOptions(options)
  const ext = base.format === 'jpg' ? 'jpg' : 'png'
  const images = doc.nodes.filter((n) => n.type === 'image')
  if (!images.length) throw new Error('画布里没有可导出的图片')

  fs.mkdirSync(targetDir, { recursive: true })
  const files: CanvasImagesExportItem[] = []
  const skipped: CanvasImagesExportSkip[] = []
  // 第一百三十九阶段：失败与跳过分开记（达笔同口径）—— 渲染 / 写盘出错 ≠ 没开始
  const failed: CanvasImagesExportSkip[] = []
  const used = new Set<string>()

  for (const node of images) {
    const title = imageNodeTitle(node)
    if (!node.data?.mediaCode) {
      skipped.push({ nodeId: node.id, title, message: '图片节点缺少媒体引用' })
      continue
    }
    try {
      const { buffer, width, height } = await renderCanvasPng(doc, {
        ...base,
        nodeIds: [node.id]
      })
      const name = uniqueImageName(safeFileName(title, 'image'), ext, used)
      const filePath = path.join(targetDir, `${name}.${ext}`)
      fs.writeFileSync(filePath, buffer)
      files.push({ nodeId: node.id, title, filePath, width, height, bytes: buffer.length })
    } catch (err) {
      failed.push({ nodeId: node.id, title, message: (err as Error).message })
    }
  }
  return { dir: targetDir, files, skipped, failed }
}
