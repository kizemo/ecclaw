import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { net } from 'electron'
import type { CanvasNode, CanvasOperation } from '../shared/types'
import { applyCanvasOperations, createCanvasDocument, getCanvasSnapshot } from './canvas/service'
import { importMediaFile } from './canvas/media'

/**
 * 图片助手接画布（第一百八十二阶段 · C38 环 2）。
 *
 * 最小可行闭环 =「搜索页取图 → 落画布」，不做达笔的浮层助手 UI：
 * - 页面侧只采集（`electron/preload/browser-tab.ts`），判定一律在主进程；
 * - 主进程校验来源标签页 + URL 白名单 → 下载商品图到系统临时目录 →
 *   复用**已导出的** `importMediaFile(documentId, srcPath)` 拿 mediaCode →
 *   用既有 `canvas:apply-operations` 落图片节点。
 * - **不改** `electron/main/canvas/index.ts` 与 `media.ts`；不新增画布通道；零新增依赖。
 * - 一切失败 fail-closed：不落盘、不写画布，返回明确原因。
 */

/** 页面侧上报的一张商品卡图片 */
export interface ImageAssistantCard {
  /** 商品身份键（id / data-* / 链接，达笔口径） */
  identity: string
  /** 图片地址（http/https；data:/blob: 不收） */
  imageUrl: string
}

/** 采集结果（主进程 → 渲染侧） */
export interface ImageAssistantCaptureResult {
  ok: boolean
  /** fail 原因码：not-eligible / no-tab / no-cards / all-failed / canvas-error */
  reason?: string
  /** 人话提示（渲染侧直接展示） */
  message: string
  documentId?: string
  documentTitle?: string
  /** 新增的图片节点数 */
  added: number
  /** 下载失败被跳过的图片数 */
  failed: number
  nodeIds: string[]
}

/** 单张图片下载上限（10MB；再大不落盘） */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
/** 单次最多取多少张（防一次拉爆画布） */
const MAX_CARDS = 20

/** 达笔 `isTaobaoSearchPage` 逐字口径（R2：天猫还接受 /search.htm） */
export function isTaobaoSearchPageUrl(raw: string): boolean {
  if (typeof raw !== 'string' || !raw) return false
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return false
  }
  if (url.hostname === 's.taobao.com' && url.pathname === '/search') return true
  if (
    url.hostname === 'list.tmall.com' &&
    (url.pathname === '/search_product.htm' || url.pathname === '/search.htm')
  ) {
    return true
  }
  return isFixtureSearchPage(url)
}

/**
 * e2e 离线夹具钩子（与 ECCLAW_CANVAS_EXPORT_DIR 同族）：只有显式设了
 * `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1` 才把本机回环的 `/search` 当搜索页。
 * 生产默认关闭，不改变任何真实站点判定。
 */
function isFixtureSearchPage(url: URL): boolean {
  if (process.env.ECCLAW_IMAGE_ASSISTANT_FIXTURE !== '1') return false
  if (url.protocol !== 'http:') return false
  const host = url.hostname
  if (host !== '127.0.0.1' && host !== 'localhost') return false
  return url.pathname === '/search'
}

/** 电商域族（达笔 COMMERCE_ACCESS_DOMAIN_ROOTS 同款口径：host === root 或以 .root 结尾） */
const COMMERCE_ROOTS = ['taobao.com', 'tmall.com', 'tmall.hk', 'alimama.com', '1688.com']

/** 商品图实际来源域（阿里 CDN） */
const IMAGE_ROOTS = ['alicdn.com']

function hostMatches(host: string, root: string): boolean {
  return host === root || host.endsWith('.' + root)
}

/** 图片 URL 是否在白名单内（协议 + 域） */
export function isAllowedImageUrl(raw: string): boolean {
  if (typeof raw !== 'string' || !raw) return false
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return false
  }
  const fixture = process.env.ECCLAW_IMAGE_ASSISTANT_FIXTURE === '1'
  if (url.protocol !== 'https:' && !(fixture && url.protocol === 'http:')) return false
  const host = url.hostname.toLowerCase()
  const roots = fixture ? [...COMMERCE_ROOTS, ...IMAGE_ROOTS, '127.0.0.1', 'localhost'] : [...COMMERCE_ROOTS, ...IMAGE_ROOTS]
  return roots.some((root) => hostMatches(host, root))
}

/** 页面回报的卡片：字段名与顺序在 preload 侧固定，这里只做二次校验 */
export function normalizeCards(input: unknown): ImageAssistantCard[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const out: ImageAssistantCard[] = []
  for (const item of input) {
    if (!item || typeof item !== 'object') continue
    const raw = item as { identity?: unknown; imageUrl?: unknown }
    const identity = typeof raw.identity === 'string' ? raw.identity.trim().slice(0, 200) : ''
    const imageUrl = typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : ''
    if (!imageUrl || !isAllowedImageUrl(imageUrl)) continue
    const key = imageUrl
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ identity: identity || imageUrl, imageUrl })
    if (out.length >= MAX_CARDS) break
  }
  return out
}

/** 按 Content-Type / 路径猜扩展名（importMediaFile 按扩展名定 MIME） */
function extensionFor(contentType: string, url: string): string {
  const ct = contentType.toLowerCase()
  if (ct.includes('png')) return '.png'
  if (ct.includes('jpeg') || ct.includes('jpg')) return '.jpg'
  if (ct.includes('webp')) return '.webp'
  if (ct.includes('gif')) return '.gif'
  if (ct.includes('bmp')) return '.bmp'
  if (ct.includes('svg')) return '.svg'
  if (ct.includes('avif')) return '.avif'
  try {
    const ext = path.extname(new URL(url).pathname).toLowerCase()
    if (/^\.(png|jpe?g|webp|gif|bmp|svg|avif)$/.test(ext)) return ext
  } catch {
    /* 落回默认 */
  }
  return '.png'
}

/** 下载一张商品图到系统临时目录；失败返回 null（调用方 fail-closed 计数） */
async function downloadToTemp(imageUrl: string, referer: string): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const res = await net.fetch(imageUrl, {
      signal: controller.signal,
      headers: {
        // 淘宝图床对无 Referer 的请求可能 403；带上搜索页来源，仍失败就跳过
        Referer: referer,
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
      }
    })
    if (!res.ok) return null
    const len = Number(res.headers.get('content-length') ?? '0')
    if (len > MAX_IMAGE_BYTES) return null
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) return null
    const ext = extensionFor(res.headers.get('content-type') ?? '', imageUrl)
    const dir = path.join(os.tmpdir(), 'ecclaw-image-assistant')
    fs.mkdirSync(dir, { recursive: true })
    const file = path.join(dir, `${crypto.randomBytes(8).toString('hex')}${ext}`)
    fs.writeFileSync(file, buf)
    return file
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** 把一张临时图导入画布（失败抛错，由调用方计入 failed） */
async function importTempToCanvas(documentId: string, tempFile: string): Promise<{ mediaCode: string; width: number | null; height: number | null }> {
  const info = await importMediaFile(documentId, tempFile)
  return { mediaCode: info.mediaCode, width: info.width, height: info.height }
}

export interface CaptureOptions {
  /** 目标画布文档；缺省 = 新建一份 */
  documentId?: string
  /** 来源搜索页 URL（下载 Referer 用） */
  pageUrl: string
  cards: ImageAssistantCard[]
}

/**
 * 主流程：卡片 → 临时文件 → 画布图片节点。
 * `addNode` 由宿主注入（生产直接用 canvas/service），便于离线断言不依赖 Electron。
 */
export async function captureCardsToCanvas(opts: CaptureOptions): Promise<ImageAssistantCaptureResult> {
  const cards = normalizeCards(opts.cards)
  if (cards.length === 0) {
    return { ok: false, reason: 'no-cards', message: '没找到可用的商品图（或图片域名不在白名单）', added: 0, failed: 0, nodeIds: [] }
  }

  let documentId = typeof opts.documentId === 'string' ? opts.documentId.trim() : ''
  let documentTitle = ''
  if (documentId) {
    try {
      documentTitle = getCanvasSnapshot(documentId).document.title
    } catch {
      return { ok: false, reason: 'canvas-error', message: '目标画布不存在', added: 0, failed: 0, nodeIds: [] }
    }
  } else {
    const doc = createCanvasDocument('从商品搜索页取图', '商品图收藏')
    documentId = doc.documentId
    documentTitle = doc.title
  }

  let failed = 0
  const nodes: CanvasNode[] = []
  for (const card of cards) {
    const temp = await downloadToTemp(card.imageUrl, opts.pageUrl)
    if (!temp) {
      failed++
      continue
    }
    try {
      const media = await importTempToCanvas(documentId, temp)
      const width = media.width && media.width > 0 ? media.width : 320
      const height = media.height && media.height > 0 ? media.height : 320
      const idx = nodes.length
      nodes.push({
        id: `img-${crypto.randomBytes(6).toString('hex')}`,
        type: 'image',
        position: { x: (idx % 3) * 340, y: Math.floor(idx / 3) * 360 },
        width,
        height,
        data: {
          title: card.identity.slice(0, 60),
          mediaCode: media.mediaCode,
          mediaWidth: media.width ?? undefined,
          mediaHeight: media.height ?? undefined
        }
      })
    } catch {
      failed++
    } finally {
      // 只删本函数刚在系统临时目录里创建的文件
      try {
        if (temp.startsWith(os.tmpdir())) fs.rmSync(temp, { force: true })
      } catch {
        /* 临时文件删不掉不影响主流程 */
      }
    }
  }

  if (nodes.length === 0) {
    return {
      ok: false,
      reason: 'all-failed',
      message: '图片下载全部失败（可能需要登录或图床拒绝访问）',
      documentId,
      documentTitle,
      added: 0,
      failed,
      nodeIds: []
    }
  }

  const snapshot = getCanvasSnapshot(documentId)
  const operation: CanvasOperation = {
    operationId: `image-assistant:${crypto.randomUUID()}`,
    baseRevision: snapshot.document.revision,
    ops: [{ type: 'upsertNodes', nodes }]
  }
  const result = applyCanvasOperations(documentId, operation)
  if (!result.ok) {
    return {
      ok: false,
      reason: 'canvas-error',
      message: result.error ?? '写入画布失败',
      documentId,
      documentTitle,
      added: 0,
      failed,
      nodeIds: []
    }
  }

  return {
    ok: true,
    message: `已送 ${nodes.length} 张商品图到画布${documentTitle ? `「${documentTitle}」` : ''}`,
    documentId,
    documentTitle,
    added: nodes.length,
    failed,
    nodeIds: nodes.map((n) => n.id)
  }
}