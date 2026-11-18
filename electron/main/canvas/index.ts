import fs from 'node:fs'
import path from 'node:path'
import { dialog, ipcMain } from 'electron'
import { applyCanvasOperation } from './operations'
import { importMediaFile, isImageFile, mediaDataUrl } from './media'
import {
  deleteDocument,
  emptyDocument,
  isSafeId,
  listDocuments,
  newDocumentId,
  readDocument,
  writeDocument
} from './store'
import type {
  CanvasDocument,
  CanvasOperation,
  CanvasOperationResult,
  CanvasSnapshot
} from '../../shared/types'

/**
 * 画布 IPC 注册（第八十八阶段）。
 *
 * 刻意**不走 MCP**：MCP 工具数恒 27 是铁律，画布入口用普通 UI 按钮 + IPC 实现。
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

/** 注册画布相关 IPC */
export function registerCanvasIpc(): void {
  // 读快照
  ipcMain.handle('canvas:get-snapshot', (_e, documentId: string): CanvasSnapshot => {
    const doc = readDocument(String(documentId ?? ''))
    if (!doc) throw new Error('画布文档不存在')
    return { document: doc }
  })

  // 文档清单
  ipcMain.handle('canvas:list-documents', () => listDocuments())

  // 会话 → 画布：以文案建一份新文档
  ipcMain.handle('canvas:create-from-text', (_e, text: string, title?: string): CanvasSnapshot => {
    return { document: createCanvasDocument(String(text ?? ''), title) }
  })

  // 应用一批操作（幂等 + 乐观锁）
  ipcMain.handle(
    'canvas:apply-operations',
    (_e, documentId: string, operation: CanvasOperation): CanvasOperationResult => {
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
  )

  // 删一份画布文档（只删这一份）
  ipcMain.handle('canvas:delete-document', (_e, documentId: string) =>
    deleteDocument(String(documentId ?? ''))
  )

  // 导入图片（系统文件对话框 → 复制进 appData/canvas/<docId>/media/）
  ipcMain.handle('canvas:import-media', async (_e, documentId: string) => {
    const docId = String(documentId ?? '')
    if (!isSafeId(docId)) throw new Error('文档 id 非法')
    const res = await dialog.showOpenDialog({
      title: '导入图片到画布',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: '图片', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'avif'] }]
    })
    if (res.canceled || res.filePaths.length === 0) return null
    const picked = res.filePaths.find((p) => isImageFile(p)) ?? res.filePaths[0]
    return importMediaFile(docId, picked)
  })

  // 取媒体 data URL（渲染时用；节点里只存引用）
  ipcMain.handle('canvas:media-data', (_e, mediaCode: string) =>
    mediaDataUrl(String(mediaCode ?? ''))
  )

  // 导出文档 JSON
  ipcMain.handle('canvas:export-document', async (_e, documentId: string) => {
    const doc = readDocument(String(documentId ?? ''))
    if (!doc) throw new Error('画布文档不存在')
    const res = await dialog.showSaveDialog({
      title: '导出画布文档',
      defaultPath: `${doc.title || 'canvas'}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }]
    })
    if (res.canceled || !res.filePath) return null
    fs.mkdirSync(path.dirname(res.filePath), { recursive: true })
    fs.writeFileSync(res.filePath, JSON.stringify(doc, null, 2), 'utf8')
    return res.filePath
  })

  // 改标题
  ipcMain.handle('canvas:rename', (_e, documentId: string, title: string) => {
    const doc = readDocument(String(documentId ?? ''))
    if (!doc) throw new Error('画布文档不存在')
    const next: CanvasDocument = {
      ...doc,
      title: String(title ?? '').trim() || doc.title,
      updatedAt: new Date().toISOString()
    }
    writeDocument(next)
    return listDocuments()
  })
}
