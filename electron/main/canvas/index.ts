import fs from 'node:fs'
import path from 'node:path'
import { dialog, ipcMain } from 'electron'
import { cropMediaFile, importMediaFile, isImageFile, mediaDataUrl } from './media'
import { exportCanvasImages, exportCanvasPng, normalizePngExportOptions, safeFileName } from './export'
import { exportCanvasSvg, normalizeSvgExportOptions } from './export-svg'
import { readCanvasHistory, writeCanvasHistory } from './history'
import { deleteDocument, isSafeId, readDocument } from './store'
import {
  applyCanvasOperations,
  createCanvasDocument,
  getCanvasSelectionState,
  getCanvasSnapshot,
  listCanvasDocuments,
  renameCanvasDocument
} from './service'
import { setCanvasSelection } from './selection'
import { canvasAgentCapabilityEnabled, setCanvasAgentCapabilityEnabled } from './agent-tools'
import type {
  CanvasCrop,
  CanvasHistory,
  CanvasOperation,
  CanvasOperationResult,
  CanvasSelectionState,
  CanvasSnapshot
} from '../../shared/types'

/**
 * 画布 IPC 注册（第八十八阶段）。
 *
 * 刻意**不走宿主 MCP**：宿主 MCP 工具数恒 27 是铁律，画布入口用普通 UI 按钮 + IPC 实现。
 *
 * 第九十一阶段（阶段二缺口④）：画布 Agent 能力**内置**在应用里 ——
 * 随包分发一份技能 + 一个命令行入口（见 `canvas/skill.ts`），agent 用内核自带的 exec 调它，
 * 再经宿主桥（loopback HTTP）回到主进程。**不注册任何 MCP 服务器**（宿主工具面恒 27 个）。
 * UI 与 Agent 共用 `canvas/service.ts` 一套实现，幂等键与乐观锁不在两侧分叉。
 */

export { createCanvasDocument }

/** 注册画布相关 IPC */
export function registerCanvasIpc(): void {
  // 读快照
  ipcMain.handle('canvas:get-snapshot', (_e, documentId: string): CanvasSnapshot =>
    getCanvasSnapshot(String(documentId ?? ''))
  )

  // 文档清单
  ipcMain.handle('canvas:list-documents', () => listCanvasDocuments())

  // 会话 → 画布：以文案建一份新文档
  ipcMain.handle('canvas:create-from-text', (_e, text: string, title?: string): CanvasSnapshot => {
    return { document: createCanvasDocument(String(text ?? ''), title) }
  })

  // 应用一批操作（幂等 + 乐观锁）
  ipcMain.handle(
    'canvas:apply-operations',
    (_e, documentId: string, operation: CanvasOperation): CanvasOperationResult =>
      applyCanvasOperations(String(documentId ?? ''), operation)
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

  // 裁剪派生（第一百二十三阶段）：按裁剪框裁出一张新图；原图不动
  ipcMain.handle(
    'canvas:crop-media',
    async (_e, documentId: string, mediaCode: string, crop: CanvasCrop) => {
      const docId = String(documentId ?? '')
      if (!isSafeId(docId)) throw new Error('文档 id 非法')
      const code = String(mediaCode ?? '')
      if (!code.startsWith(`${docId}/`)) throw new Error('媒体不属于这份文档')
      return cropMediaFile(docId, code, crop)
    }
  )

  // 撤销历史（第一百二十四阶段）：跨重启恢复撤销栈
  ipcMain.handle('canvas:get-history', (_e, documentId: string): CanvasHistory | null =>
    readCanvasHistory(String(documentId ?? ''))
  )

  ipcMain.handle(
    'canvas:save-history',
    (_e, documentId: string, history: CanvasHistory): boolean => {
      const docId = String(documentId ?? '')
      if (!isSafeId(docId)) return false
      // 文档不存在就不写（避免给不存在的文档造出孤儿目录）
      if (!readDocument(docId)) return false
      return writeCanvasHistory(docId, history)
    }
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

  // 导出画布光栅图（PNG / JPG；第九十阶段 → 第一百三十七阶段加格式）
  // 通道名沿用 `canvas:export-png`（老调用方不破），格式由 options.format 决定
  ipcMain.handle(
    'canvas:export-png',
    async (_e, documentId: string, options?: unknown) => {
      const doc = readDocument(String(documentId ?? ''))
      if (!doc) throw new Error('画布文档不存在')
      const opts = normalizePngExportOptions(options)
      const format = opts.format === 'jpg' ? 'jpg' : 'png'
      const ext = format
      // 自动化钩子（与 ECCLAW_DOWNLOADS_DIR 同族）：指定目录就不弹对话框，直接落盘
      const autoDir = String(process.env.ECCLAW_CANVAS_EXPORT_DIR ?? '').trim()
      let filePath = ''
      if (autoDir) {
        fs.mkdirSync(autoDir, { recursive: true })
        filePath = path.join(autoDir, `${safeFileName(doc.title)}.${ext}`)
      } else {
        const res = await dialog.showSaveDialog({
          title: `导出画布 ${format.toUpperCase()}`,
          defaultPath: `${safeFileName(doc.title)}.${ext}`,
          filters: [{ name: format.toUpperCase(), extensions: [ext] }]
        })
        if (res.canceled || !res.filePath) return null
        filePath = res.filePath
      }
      const out = await exportCanvasPng(doc, filePath, opts)
      return {
        filePath,
        width: out.width,
        height: out.height,
        bytes: out.bytes
      }
    }
  )

  // 批量导出图片（第一百三十八阶段 · 对齐达笔「导出全部图片」）：每个图片节点落一个文件
  ipcMain.handle(
    'canvas:export-images',
    async (_e, documentId: string, options?: unknown) => {
      const doc = readDocument(String(documentId ?? ''))
      if (!doc) throw new Error('画布文档不存在')
      const opts = normalizePngExportOptions(options)
      const autoDir = String(process.env.ECCLAW_CANVAS_EXPORT_DIR ?? '').trim()
      let dir = ''
      if (autoDir) {
        dir = autoDir
      } else {
        const res = await dialog.showOpenDialog({
          title: '选择图片导出目录',
          properties: ['openDirectory', 'createDirectory']
        })
        if (res.canceled || !res.filePaths?.length) return null
        dir = res.filePaths[0]
      }
      return await exportCanvasImages(doc, dir, opts)
    }
  )

  // 导出画布 SVG（第一百三十三阶段：矢量导出；底色 / 留白与 PNG 同口径，无倍率）
  ipcMain.handle(
    'canvas:export-svg',
    async (_e, documentId: string, options?: unknown) => {
      const doc = readDocument(String(documentId ?? ''))
      if (!doc) throw new Error('画布文档不存在')
      const opts = normalizeSvgExportOptions(options)
      // 自动化钩子（同 ECCLAW_CANVAS_EXPORT_DIR 族）：指定目录就不弹对话框，直接落盘
      const autoDir = String(process.env.ECCLAW_CANVAS_EXPORT_DIR ?? '').trim()
      let filePath = ''
      if (autoDir) {
        fs.mkdirSync(autoDir, { recursive: true })
        filePath = path.join(autoDir, `${safeFileName(doc.title)}.svg`)
      } else {
        const res = await dialog.showSaveDialog({
          title: '导出画布 SVG',
          defaultPath: `${safeFileName(doc.title)}.svg`,
          filters: [{ name: 'SVG', extensions: ['svg'] }]
        })
        if (res.canceled || !res.filePath) return null
        filePath = res.filePath
      }
      return await exportCanvasSvg(doc, filePath, opts)
    }
  )

  // 改标题
  ipcMain.handle('canvas:rename', (_e, documentId: string, title: string) =>
    renameCanvasDocument(String(documentId ?? ''), title)
  )
  // 内置画布 Agent 能力开关（第九十一阶段：内置技能 + 命令行入口，不是 MCP 服务器）
  ipcMain.handle('canvas:get-agent-capability-enabled', () => canvasAgentCapabilityEnabled())

  ipcMain.handle('canvas:set-agent-capability-enabled', (_e, enabled: boolean) =>
    setCanvasAgentCapabilityEnabled(Boolean(enabled))
  )

  // 选区上报（C47 · 第一百九十阶段）：渲染层在选区变化 / 切换画布时推一把。
  // 主进程只记在内存里（不落盘、不进 settings、不进撤销历史）。
  ipcMain.handle('canvas:set-selection', (_e, documentId: string, nodeIds: string[]): boolean => {
    setCanvasSelection(String(documentId ?? ''), Array.isArray(nodeIds) ? nodeIds : [])
    return true
  })

  // 读当前选区（主进程 → 渲染层）：不传 documentId = 当前会话画布
  ipcMain.handle(
    'canvas:get-selection',
    (_e, documentId?: string): CanvasSelectionState | null =>
      getCanvasSelectionState(typeof documentId === 'string' && documentId ? documentId : undefined)
  )
}
