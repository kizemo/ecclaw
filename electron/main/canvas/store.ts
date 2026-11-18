import fs from 'node:fs'
import path from 'node:path'
import { paths } from '../paths'
import type { CanvasDocument, CanvasDocumentMeta, CanvasEdge, CanvasNode } from '../../shared/types'

/**
 * 画布文档存储（第八十八阶段）。
 *
 * 落盘布局：
 *   <appData>/canvas/<documentId>.json          文档本体（nodes / edges / revision / title）
 *   <appData>/canvas/<documentId>/media/<file>  导入的图片（节点里只存 mediaCode 引用）
 *
 * 幂等表放在文档自己的 appliedOperationIds 里（跟着文档一起落盘），
 * 所以「重复投递同一 operationId」在进程重启后依然不会重复应用。
 */

/** 文档 id / 文件名安全字符集（挡路径穿越） */
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/

/** 幂等表最多留多少条 operationId */
const APPLIED_OPS_LIMIT = 200

export function isSafeId(id: string): boolean {
  return ID_RE.test(id)
}

/** 画布根目录 */
export function canvasDir(): string {
  return paths.canvasDir()
}

/** 某份文档自己的目录（媒体放这里） */
export function canvasDocDir(documentId: string): string {
  return path.join(canvasDir(), documentId)
}

/** 某份文档的媒体目录 */
export function canvasMediaDir(documentId: string): string {
  return path.join(canvasDocDir(documentId), 'media')
}

/** 某份文档的 json 路径 */
export function canvasDocFile(documentId: string): string {
  return path.join(canvasDir(), `${documentId}.json`)
}

/** 新建一个文档 id */
export function newDocumentId(): string {
  return `cv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 空文档 */
export function emptyDocument(documentId: string, title: string): CanvasDocument {
  return {
    documentId,
    title,
    revision: 0,
    nodes: [],
    edges: [],
    updatedAt: new Date().toISOString(),
    appliedOperationIds: []
  }
}

/** 结构体检（读到磁盘的 JSON 一律先过一遍，脏数据当空文档处理） */
function normalizeDocument(raw: unknown, documentId: string): CanvasDocument | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Partial<CanvasDocument>
  if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) return null
  const nodes: CanvasNode[] = []
  for (const n of obj.nodes) {
    if (!n || typeof n !== 'object') continue
    const node = n as CanvasNode
    if (typeof node.id !== 'string' || !node.id) continue
    if (node.type !== 'text' && node.type !== 'image' && node.type !== 'group') continue
    const pos = node.position
    if (!pos || typeof pos.x !== 'number' || typeof pos.y !== 'number') continue
    nodes.push({
      id: node.id,
      type: node.type,
      position: { x: pos.x, y: pos.y },
      data: node.data && typeof node.data === 'object' ? { ...node.data } : {},
      parentId: typeof node.parentId === 'string' ? node.parentId : null,
      width: typeof node.width === 'number' ? node.width : undefined,
      height: typeof node.height === 'number' ? node.height : undefined
    })
  }
  const edges: CanvasEdge[] = []
  for (const e of obj.edges) {
    if (!e || typeof e !== 'object') continue
    const edge = e as CanvasEdge
    if (typeof edge.id !== 'string' || !edge.id) continue
    if (typeof edge.source !== 'string' || typeof edge.target !== 'string') continue
    edges.push({ id: edge.id, source: edge.source, target: edge.target })
  }
  return {
    documentId,
    title: typeof obj.title === 'string' && obj.title ? obj.title : '未命名画布',
    revision: typeof obj.revision === 'number' && obj.revision >= 0 ? obj.revision : 0,
    nodes,
    edges,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    appliedOperationIds: Array.isArray(obj.appliedOperationIds)
      ? obj.appliedOperationIds.filter((x): x is string => typeof x === 'string').slice(-APPLIED_OPS_LIMIT)
      : []
  }
}

/** 读文档（不存在或读坏了都返回 null） */
export function readDocument(documentId: string): CanvasDocument | null {
  if (!isSafeId(documentId)) return null
  const file = canvasDocFile(documentId)
  if (!fs.existsSync(file)) return null
  try {
    return normalizeDocument(JSON.parse(fs.readFileSync(file, 'utf8')), documentId)
  } catch {
    return null
  }
}

/** 写文档（先写临时文件再改名，避免半截文件） */
export function writeDocument(doc: CanvasDocument): void {
  fs.mkdirSync(canvasDir(), { recursive: true })
  const file = canvasDocFile(doc.documentId)
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(doc, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

/** 列出全部画布文档（按更新时间倒序） */
export function listDocuments(): CanvasDocumentMeta[] {
  const dir = canvasDir()
  if (!fs.existsSync(dir)) return []
  const out: CanvasDocumentMeta[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue
    const documentId = entry.name.slice(0, -'.json'.length)
    if (!isSafeId(documentId)) continue
    const doc = readDocument(documentId)
    if (!doc) continue
    out.push({
      documentId: doc.documentId,
      title: doc.title,
      revision: doc.revision,
      nodeCount: doc.nodes.length,
      updatedAt: doc.updatedAt
    })
  }
  return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/**
 * 删掉一份画布文档（只删这一份：它的 json + 它自己的媒体目录）。
 * 不碰别的文档，也不碰画布目录以外的东西。
 */
export function deleteDocument(documentId: string): boolean {
  if (!isSafeId(documentId)) return false
  const file = canvasDocFile(documentId)
  const existed = fs.existsSync(file)
  if (existed) fs.rmSync(file, { force: true })
  const mediaRoot = canvasDir()
  const docDir = canvasDocDir(documentId)
  if (docDir.startsWith(mediaRoot) && fs.existsSync(docDir)) {
    fs.rmSync(docDir, { recursive: true, force: true })
  }
  return existed
}
