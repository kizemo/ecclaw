import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { app } from 'electron'
import { canvasMediaDir, isSafeId } from './store'
import type { CanvasMediaInfo } from '../../shared/types'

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
