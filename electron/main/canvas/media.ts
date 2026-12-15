import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { app } from 'electron'
import { canvasMediaDir, isSafeId } from './store'
import type { CanvasCrop, CanvasMediaHandle, CanvasMediaInfo } from '../../shared/types'

/**
 * 画布媒体（第八十八阶段）。
 *
 * 导入图片走系统文件对话框 → 复制进 <appData>/canvas/<docId>/media/ →
 * 节点里**只存引用**（mediaCode = `<docId>/<fileName>`），二进制不进文档 JSON。
 */

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.svg', '.avif'])

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif'
}

/** 单张图片上限（20MB） */
const MAX_BYTES = 20 * 1024 * 1024

export function isImageFile(filePath: string): boolean {
  return IMAGE_EXTS.has(path.extname(filePath).toLowerCase())
}

/** mediaCode = `<docId>/<fileName>`；解析回绝对路径 */
export function resolveMediaPath(mediaCode: string): string | null {
  if (typeof mediaCode !== 'string' || !mediaCode.includes('/')) return null
  const idx = mediaCode.indexOf('/')
  const documentId = mediaCode.slice(0, idx)
  const fileName = mediaCode.slice(idx + 1)
  if (!isSafeId(documentId)) return null
  if (!/^[A-Za-z0-9._-]{1,128}$/.test(fileName) || fileName.includes('..')) return null
  return path.join(canvasMediaDir(documentId), fileName)
}

/** 读图片原始像素宽高（异步；读不出来就 null，不猜） */
async function readImageSize(filePath: string): Promise<{ width: number; height: number } | null> {
  try {
    const req = createRequire(path.join(app.getAppPath(), 'ecclaw-canvas-anchor.cjs'))
    const mod = req('@napi-rs/canvas') as {
      loadImage?: (p: string) => Promise<{ width: number; height: number }>
    }
    if (typeof mod?.loadImage !== 'function') return null
    const img = await mod.loadImage(filePath)
    return { width: img.width, height: img.height }
  } catch {
    return null
  }
}

/** 把一张图片导入某份画布文档 */
export async function importMediaFile(documentId: string, srcPath: string): Promise<CanvasMediaInfo> {
  if (!isSafeId(documentId)) throw new Error('文档 id 非法')
  const stat = fs.statSync(srcPath)
  if (!stat.isFile()) throw new Error('不是一个文件')
  if (stat.size > MAX_BYTES) throw new Error('图片太大（上限 20MB）')
  const ext = path.extname(srcPath).toLowerCase() || '.png'
  const buf = fs.readFileSync(srcPath)
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16)
  const fileName = `${hash}${ext}`
  const dir = canvasMediaDir(documentId)
  fs.mkdirSync(dir, { recursive: true })
  const target = path.join(dir, fileName)
  if (!fs.existsSync(target)) fs.writeFileSync(target, buf)
  const size = await readImageSize(target)
  const mediaCode = `${documentId}/${fileName}`
  return {
    mediaCode,
    fileName,
    width: size?.width ?? null,
    height: size?.height ?? null,
    bytes: stat.size,
    dataUrl: `data:${MIME_BY_EXT[ext] ?? 'application/octet-stream'};base64,${buf.toString('base64')}`
  }
}

/** 取媒体的 data URL（渲染进程用；节点里不存） */
export function mediaDataUrl(mediaCode: string): string | null {
  const file = resolveMediaPath(mediaCode)
  if (!file || !fs.existsSync(file)) return null
  const ext = path.extname(file).toLowerCase()
  try {
    const buf = fs.readFileSync(file)
    return `data:${MIME_BY_EXT[ext] ?? 'application/octet-stream'};base64,${buf.toString('base64')}`
  } catch {
    return null
  }
}

/**
 * 媒体句柄解析（C47 · 第一百九十阶段）：把 `mediaCode` 还原成 agent 能用的素材事实。
 *
 * 为什么需要：媒体编码是**文档作用域**的（`<docId>/<fileName>`），
 * agent 光拿到一串编码，既不知道文件在哪、也不知道多大 —— 没法直接当生成输入。
 *
 * `includeDataUrl` 默认**不开**：data URL 会把二进制灌进 agent 上下文，
 * 要用的时候显式要（`--dataUrl`）。
 */
export async function describeMediaFile(
  mediaCode: string,
  includeDataUrl = false
): Promise<CanvasMediaHandle | null> {
  const file = resolveMediaPath(mediaCode)
  if (!file || !fs.existsSync(file)) return null
  let bytes = 0
  try {
    bytes = fs.statSync(file).size
  } catch {
    return null
  }
  const size = await readImageSize(file)
  return {
    mediaCode,
    fileName: path.basename(file),
    filePath: file,
    width: size?.width ?? null,
    height: size?.height ?? null,
    bytes,
    ...(includeDataUrl ? { dataUrl: mediaDataUrl(mediaCode) ?? undefined } : {})
  }
}

/** @napi-rs/canvas 的最小接口（裁剪派生用；既有依赖，零新增依赖） */
interface CanvasModuleLite {
  createCanvas(width: number, height: number): {
    getContext(type: '2d'): {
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
    }
    toBuffer(mime: string): Buffer
  }
  loadImage(p: string): Promise<{ width: number; height: number }>
}

/** 载入 @napi-rs/canvas；载入不到返回 null（不抛，交调用方给可见提示） */
function loadCanvasModule(): CanvasModuleLite | null {
  try {
    const req = createRequire(path.join(app.getAppPath(), 'ecclaw-canvas-anchor.cjs'))
    const mod = req('@napi-rs/canvas') as CanvasModuleLite
    if (typeof mod?.createCanvas !== 'function') return null
    return mod
  } catch {
    return null
  }
}

/**
 * 裁剪派生（第一百二十三阶段）：按裁剪框把媒体裁成**新的一张 PNG**。
 *
 * - 裁剪框是**相对源图的归一化比例**（0..1），不是像素。
 * - 原图**不动**；新图按内容哈希命名落进 `<appData>/canvas/<docId>/media/`。
 * - 只支持位图（PNG/JPG/WEBP/BMP/GIF/AVIF）；SVG 等矢量格式读不出像素 → 明确报错，不猜。
 */
export async function cropMediaFile(
  documentId: string,
  mediaCode: string,
  crop: CanvasCrop
): Promise<CanvasMediaInfo> {
  if (!isSafeId(documentId)) throw new Error('文档 id 非法')
  const file = resolveMediaPath(mediaCode)
  if (!file || !fs.existsSync(file)) throw new Error('原图不存在')
  if (!crop || typeof crop !== 'object') throw new Error('裁剪框非法')
  const mod = loadCanvasModule()
  if (!mod) throw new Error('画布光栅化模块不可用')
  let img: { width: number; height: number }
  try {
    img = await mod.loadImage(file)
  } catch {
    throw new Error('这个图片格式不支持裁剪（只支持位图）')
  }
  const iw = Math.max(1, img.width || 0)
  const ih = Math.max(1, img.height || 0)
  const sx = Math.min(iw - 1, Math.max(0, Math.round(crop.x * iw)))
  const sy = Math.min(ih - 1, Math.max(0, Math.round(crop.y * ih)))
  const sw = Math.min(iw - sx, Math.max(1, Math.round(crop.w * iw)))
  const sh = Math.min(ih - sy, Math.max(1, Math.round(crop.h * ih)))
  const surface = mod.createCanvas(sw, sh)
  const ctx = surface.getContext('2d')
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
  const buf = surface.toBuffer('image/png')
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16)
  const fileName = `${hash}.png`
  const dir = canvasMediaDir(documentId)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, fileName), buf)
  return {
    mediaCode: `${documentId}/${fileName}`,
    fileName,
    width: sw,
    height: sh,
    bytes: buf.length,
    dataUrl: `data:image/png;base64,${buf.toString('base64')}`
  }
}
