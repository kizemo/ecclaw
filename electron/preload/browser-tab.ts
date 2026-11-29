import { contextBridge, ipcRenderer } from 'electron'

/**
 * 标签页专用 preload（第一百五十三阶段 · C8）。
 *
 * 只暴露证书警告页需要的两个无参动作（fire-and-forget）。
 * 信任边界在主进程：IPC 处理器先用 isCertWarningWebContents(sender) 校验来源，
 * 非警告页发来的一律忽略（比达笔在 preload 侧比对 base URL 更严）。
 */
contextBridge.exposeInMainWorld('__certWarning', {
  proceed: (): void => ipcRenderer.send('browser-cert:proceed'),
  goBack: (): void => ipcRenderer.send('browser-cert:goBack')
})