import fs from 'node:fs'
import type {
  CanvasDocument,
  CanvasDocumentMeta,
  CanvasMediaHandle,
  CanvasNode,
  CanvasOperation,
  CanvasOperationResult,
  CanvasSelectionNode,
  CanvasSelectionState,
  CanvasSnapshot
} from '../../shared/types'
import { applyCanvasOperation } from './operations'
import { describeMediaFile, importMediaFile, isImageFile } from './media'
import { getCanvasSelectionSnapshot } from './selection'
import { emptyDocument, isSafeId, listDocuments, newDocumentId, readDocument, writeDocument } from './store'

/**
 * 画布服务层（阶段二缺口④：Agent 侧画布工具面）。
 *
 * 为什么抽这一层：
 *   - UI（IPC）与 Agent（宿主桥 → MCP）**走同一套实现**，语义不会分叉；
 *   - 幂等键（documentId:operationId）与乐观锁（baseRevision）都在这里生效，
 *     Agent 侧不能绕开这两条语义（agent 与人共用同一份画布数据）。
 *
 * 这一层**不含**「Agent 工具是否启用」的判断 —— 那是宿主桥那一层的事
 * （开关关着时 UI 照常能用画布，只有 agent 侧被拒）。
 */

/** 从一段文案生成画布标题（取首行前 24 字） */
function titleFromText(text: string): string {
  const first = String(text ?? '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .find((s) => s.length > 0)
  if (!first) return '未命名画布'
  return first.length > 24 ? `${first.slice(0, 24)}…` : first
}

/** 新建一份画布文档（可带一个初始文本节点） */
export function createCanvasDocument(text: string, title?: string): CanvasDocument {
  const documentId = newDocumentId()
  const doc = emptyDocument(documentId, title && title.trim() ? title.trim() : titleFromText(text))
  const body = String(text ?? '')
  if (body.trim()) {
    doc.nodes.push({
      id: `${documentId}-n1`,
      type: 'text',
      // 顶层节点：position 是画布绝对坐标
      position: { x: 80, y: 80 },
      data: { title: doc.title, text: body },
      parentId: null,
      width: 320,
      height: 200
    })
  }
  writeDocument(doc)
  return doc
}

/** 文档清单（按更新时间倒序） */
export function listCanvasDocuments(): CanvasDocumentMeta[] {
  return listDocuments()
}

/** 读一份文档快照（不存在就抛错） */
export function getCanvasSnapshot(documentId: string): CanvasSnapshot {
  const doc = readDocument(String(documentId ?? ''))
  if (!doc) throw new Error('画布文档不存在')
  return { document: doc }
}

/**
 * 应用一批操作（幂等 + 乐观锁 + 校验）。
 *
 * 失败不抛异常，返回 ok:false + code（conflict / invalid / not-found），
 * 让调用方（UI 与 agent）都能如实把冲突原因报回去。
 */
export function applyCanvasOperations(
  documentId: string,
  operation: CanvasOperation
): CanvasOperationResult {
  const doc = readDocument(String(documentId ?? ''))
  if (!doc) {
    return { ok: false, revision: 0, document: null, error: '画布文档不存在', code: 'not-found' }
  }
  const outcome = applyCanvasOperation(doc, operation)
  if (!outcome.ok) {
    return {
      ok: false,
      revision: outcome.revision,
      document: outcome.document,
      error: outcome.error,
      code: outcome.code
    }
  }
  if (!outcome.duplicate) writeDocument(outcome.document)
  return {
    ok: true,
    revision: outcome.revision,
    document: outcome.document,
    duplicate: outcome.duplicate
  }
}

/** 改标题（空标题忽略），返回改后的文档清单 */
export function renameCanvasDocument(documentId: string, title: string): CanvasDocumentMeta[] {
  const doc = readDocument(String(documentId ?? ''))
  if (!doc) throw new Error('画布文档不存在')
  const next: CanvasDocument = {
    ...doc,
    title: String(title ?? '').trim() || doc.title,
    updatedAt: new Date().toISOString()
  }
  writeDocument(next)
  return listDocuments()
}

/** 文档摘要（给 agent 用：省掉整份文档，只回清单级信息） */
export function canvasDocumentMeta(doc: CanvasDocument): CanvasDocumentMeta {
  return {
    documentId: doc.documentId,
    title: doc.title,
    revision: doc.revision,
    nodeCount: doc.nodes.length,
    updatedAt: doc.updatedAt
  }
}

/* ------------------------------------------------------------------
 * C47 · 第一百九十阶段：画布宿主闭环的四段能力
 *   ① 画布选区读取  ② 素材编码句柄  ③ 画布定位  ④ 结果回写
 *
 * 四段全部走**既有通道**（内置命令行 → 宿主桥 → 本服务层），
 * 零新增依赖 · 零新增 MCP 服务器 · 宿主 MCP 工具面恒 27。
 * ------------------------------------------------------------------ */

/** 图片节点最大显示宽度（与渲染层 `IMAGE_MAX_W` 同口径） */
const IMAGE_MAX_W = 420

/**
 * 读当前选区（C47 · 第一百九十阶段 · 会话↔画布绑定 + 选区读取）。
 *
 * - 不传 documentId ⇒ 取**当前会话打开的画布**（渲染层上报的那份）。
 * - 传了 documentId ⇒ 取那份文档的选区；当前会话不在它上面时返回**空选区**（不报错）。
 * - 节点详情**从文档展开**（文档才是真值）；内存态只记 id。
 *   文档里已经不存在的节点（被删了）自动剔除 ⇒ nodeIds 永远指向活节点。
 *
 * 返回 null = 当前根本没有打开任何画布（连会话画布都不知道）。
 */
export function getCanvasSelectionState(documentId?: string): CanvasSelectionState | null {
  const snap = getCanvasSelectionSnapshot()
  const target = String(documentId ?? '').trim() || snap?.documentId || ''
  if (!target) return null
  const doc = readDocument(target)
  const wanted = snap && snap.documentId === target ? snap.nodeIds : []
  const wantedSet = new Set(wanted)
  const nodes: CanvasSelectionNode[] = []
  for (const n of doc?.nodes ?? []) {
    if (!wantedSet.has(n.id)) continue
    nodes.push({
      id: n.id,
      type: n.type,
      title: n.data?.title,
      text: n.data?.text,
      mediaCode: n.data?.mediaCode,
      position: { x: n.position.x, y: n.position.y },
      width: n.width,
      height: n.height
    })
  }
  return {
    documentId: target,
    title: doc?.title ?? '',
    nodeIds: nodes.map((n) => n.id),
    nodes,
    updatedAt: snap?.updatedAt ?? ''
  }
}

/**
 * 解析媒体句柄（C47 · 第一百九十阶段 · 素材编码句柄）。
 *
 * 媒体码是**文档作用域**的（`<docId>/<fileName>`）⇒ 跨文档的编码直接拒，
 * 不猜「它属于哪份文档」。
 */
export async function resolveCanvasMedia(
  documentId: string,
  mediaCode: string,
  includeDataUrl = false
): Promise<CanvasMediaHandle> {
  const docId = String(documentId ?? '')
  if (!isSafeId(docId)) throw new Error('文档 id 非法')
  const code = String(mediaCode ?? '')
  if (!code.startsWith(`${docId}/`)) throw new Error('媒体不属于这份文档')
  const handle = await describeMediaFile(code, includeDataUrl)
  if (!handle) throw new Error('媒体文件不存在或已失效')
  return handle
}

/**
 * 图片回写（C47 · 第一百九十阶段 · 结果回写）。
 *
 * 这是达笔「素材上传」的对立项：**给路径即上传**（渲染层那条
 * `canvas:import-media` 是系统文件对话框，agent 够不着）。
 *
 * 落点策略：调用方给了坐标就用给的；没给 ⇒ 主进程自己算一个**不与既有顶层节点重叠**的位置
 * （既有节点包围盒下沿 + 间距）—— 这里**不搬**渲染层的 `placeFreeSlot`
 * （渲染层那套依赖视口，主进程没有视口）。
 */
export async function importCanvasMedia(
  documentId: string,
  filePath: string,
  position?: { x?: number; y?: number }
): Promise<{ mediaCode: string; nodeId: string; position: { x: number; y: number } }> {
  const docId = String(documentId ?? '')
  if (!isSafeId(docId)) throw new Error('文档 id 非法')
  const doc = readDocument(docId)
  if (!doc) throw new Error('画布文档不存在')
  const src = String(filePath ?? '').trim()
  if (!src) throw new Error('缺少文件路径')
  if (!fs.existsSync(src)) throw new Error(`文件不存在：${src}`)
  if (!isImageFile(src)) throw new Error('不是一个图片文件')
  const media = await importMediaFile(docId, src)
  const ratio = media.width && media.height ? media.height / media.width : 0.62
  const w = Math.min(IMAGE_MAX_W, media.width ?? IMAGE_MAX_W)
  const h = Math.max(1, Math.round(w * ratio))
  const pos = pickCanvasSlot(doc, position)
  const nodeId = `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const node: CanvasNode = {
    id: nodeId,
    type: 'image',
    position: pos,
    data: {
      title: media.fileName,
      // 节点里**只存引用**，二进制不进文档
      mediaCode: media.mediaCode,
      mediaWidth: media.width ?? undefined,
      mediaHeight: media.height ?? undefined
    },
    parentId: null,
    width: w,
    height: h
  }
  const outcome = applyCanvasOperations(docId, {
    operationId: `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    baseRevision: doc.revision,
    ops: [{ type: 'upsertNodes', nodes: [node] }]
  })
  if (!outcome.ok) throw new Error(outcome.error ?? '回写失败')
  return { mediaCode: media.mediaCode, nodeId, position: pos }
}

/**
 * 找一个不与既有顶层节点重叠的落位（主进程侧的默认落点策略）。
 *
 * 既有节点按画布绝对坐标（顶层节点）算包围盒 ⇒ 落在**下沿之下**必然不重叠。
 */
function pickCanvasSlot(
  doc: CanvasDocument,
  position?: { x?: number; y?: number }
): { x: number; y: number } {
  const x = Number(position?.x)
  const y = Number(position?.y)
  if (Number.isFinite(x) && Number.isFinite(y)) return { x, y }
  const tops = doc.nodes.filter((n) => !n.parentId)
  if (tops.length === 0) return { x: 80, y: 80 }
  let bottom = Number.NEGATIVE_INFINITY
  let left = Number.POSITIVE_INFINITY
  for (const n of tops) {
    bottom = Math.max(bottom, n.position.y + (n.height ?? 0))
    left = Math.min(left, n.position.x)
  }
  return {
    x: Number.isFinite(left) ? left : 80,
    y: (Number.isFinite(bottom) ? bottom : 0) + 24
  }
}
