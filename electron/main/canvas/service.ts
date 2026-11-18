import type {
  CanvasDocument,
  CanvasDocumentMeta,
  CanvasOperation,
  CanvasOperationResult,
  CanvasSnapshot
} from '../../shared/types'
import { applyCanvasOperation } from './operations'
import { emptyDocument, listDocuments, newDocumentId, readDocument, writeDocument } from './store'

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
