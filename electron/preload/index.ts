import { contextBridge, ipcRenderer } from 'electron'
import type {
  BrowserPanelGroupInfo,
  BrowserPanelSnapshot,
  CanvasCrop,
  CanvasDocumentMeta,
  CanvasHistory,
  CanvasMediaInfo,
  CanvasOperation,
  CanvasOperationResult,
  CanvasSelectionState,
  CanvasImagesExportOptions,
  CanvasImagesExportResult,
  CanvasPngExportOptions,
  CanvasPngExportResult,
  CanvasSvgExportOptions,
  CanvasSvgExportResult,
  CanvasSnapshot,
  ChatMessage,
  DomSnapshot,
  EcclawApi,
  FileEntry,
  LibraryDirInfo,
  DocumentPageImage,
  DocumentPageThumbs,
  DocumentPreview,
  GatewayStatus,
  HostCommandResult,
  HostEvent,
  HostEventFilter,
  HostEventExportFile,
  HostEventLogInfo,
  HostEventSummary,
  HostEventTrendBucket,
  HostFindCommand,
  HostFindResult,
  HostEventExportOptions,
  HostEventExportResult,
  GuardRuleGroups,
  HostPageInfo,
  HostProfileState,
  HostHistorySuggestion,
  HostHistoryListItem,
  HostDownloadItem,
  HostDownloadEvent,
  HostSavedMarkdown,
  HostStatus,
  HostTabInfo,
  HostViewportBounds,
  HostWatch,
  DefaultModelInfo,
  ModelProvider,
  PlatformPackageCapabilities,
  PlatformPackageInfo,
  PlatformPackageSkillSyncResult,
  RemotePackageInstallResult,
  RemoteRepoIndex,
  RolloutLocalInfo,
  ProviderTestResult,
  SkillInfo,
  WriteApproval,
  WriteApprovalRequest,
  WriteGuardMode,
  ApprovalScope,
  AllowRule
} from '../shared/types'
import type { ClearDataPrefs, ClearDataRequest, ClearDataResult } from '../shared/clear-data'

/**
 * C12：分离窗窗口控件（红绿灯组）的跨桥契约类型。
 *
 * 就地声明而非放进 `electron/shared/types.ts`：阶段二写集不含该文件
 * （`EcclawApi` 里没有 `window` 组，无法只改 preload 就让渲染侧类型通过）。
 * 两侧同名同形，改一处必须同步另一处 —— 见 `src/browser-detached/main.ts`。
 */
interface DetachedWindowControls {
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  toggleFullscreen(): Promise<void>
  close(): Promise<void>
}

/**
 * 渲染进程只拿到这层白名单 API，不暴露 node/electron 能力。
 */
const api: EcclawApi & {
  window: DetachedWindowControls
  /* 第一百八十二阶段 · C38 环 2：图片助手接画布（内部 IPC，不进 MCP 工具面） */
  /* 第一百八十三阶段 · C38 环 3：电商处罚/访问风险只读状态（内部 IPC，不进 MCP 工具面） */
  host: EcclawApi['host'] & {
    captureImages: (opts?: { documentId?: string }) => Promise<unknown>
    commercePenalty: () => Promise<unknown>
    onCommercePenaltyChanged: (cb: (status: unknown) => void) => () => void
  }
} = {
  gateway: {
    status: (): Promise<GatewayStatus> => ipcRenderer.invoke('gateway:status'),
    start: (): Promise<GatewayStatus> => ipcRenderer.invoke('gateway:start'),
    stop: (): Promise<GatewayStatus> => ipcRenderer.invoke('gateway:stop'),
    restart: (): Promise<GatewayStatus> => ipcRenderer.invoke('gateway:restart')
  },
  providers: {
    list: (): Promise<ModelProvider[]> => ipcRenderer.invoke('providers:list'),
    save: (provider): Promise<ModelProvider[]> => ipcRenderer.invoke('providers:save', provider),
    remove: (id: string): Promise<ModelProvider[]> => ipcRenderer.invoke('providers:remove', id),
    test: (provider): Promise<ProviderTestResult> => ipcRenderer.invoke('providers:test', provider),
    setDefaultModel: (providerId: string, modelId: string): Promise<ModelProvider[]> =>
      ipcRenderer.invoke('providers:set-default', providerId, modelId),
    defaultModel: (): Promise<DefaultModelInfo | null> => ipcRenderer.invoke('providers:default')
  },
  packages: {
    list: (): Promise<PlatformPackageInfo[]> => ipcRenderer.invoke('packages:list'),
    reload: (): Promise<PlatformPackageInfo[]> => ipcRenderer.invoke('packages:reload'),
    capabilities: (): Promise<PlatformPackageCapabilities[]> =>
      ipcRenderer.invoke('packages:capabilities'),
    syncSkills: (): Promise<PlatformPackageSkillSyncResult[]> =>
      ipcRenderer.invoke('packages:sync-skills'),
    repoIndex: (baseUrl: string): Promise<RemoteRepoIndex> =>
      ipcRenderer.invoke('packages:repo-index', baseUrl),
    /** 本机灰度身份 + 分桶自检（只读、零网络） */
    rolloutInfo: (rolloutId?: string, percent?: number): Promise<RolloutLocalInfo> =>
      ipcRenderer.invoke('packages:rollout-info', rolloutId, percent),
    repoInstall: (
      baseUrl: string,
      packageId: string,
      version?: string,
      opts?: { bypassRollout?: boolean }
    ): Promise<RemotePackageInstallResult> =>
      ipcRenderer.invoke('packages:repo-install', baseUrl, packageId, version, opts),
    runDataQuery: (
      packageId: string,
      queryId: string,
      argsJson?: string,
      url?: string
    ): Promise<HostCommandResult> =>
      ipcRenderer.invoke('packages:run-data-query', packageId, queryId, argsJson, url),
    runAction: (
      packageId: string,
      capability: string,
      payloadJson?: string,
      url?: string
    ): Promise<HostCommandResult> =>
      ipcRenderer.invoke('packages:run-action', packageId, capability, payloadJson, url),
    runExtract: (packageId: string, pageId?: string, url?: string): Promise<HostCommandResult> =>
      ipcRenderer.invoke('packages:run-extract', packageId, pageId, url),
    runObserve: (packageId: string, pageId?: string, url?: string): Promise<HostCommandResult> =>
      ipcRenderer.invoke('packages:run-observe', packageId, pageId, url)
  },
  host: {
    open: (url: string): Promise<HostPageInfo> => ipcRenderer.invoke('host:open', url),
    readDom: (url: string): Promise<DomSnapshot> => ipcRenderer.invoke('host:read-dom', url),
    setViewport: (bounds: HostViewportBounds | null, target?: string): Promise<void> =>
      ipcRenderer.invoke('host:set-viewport', bounds, target),
    status: (): Promise<HostStatus> => ipcRenderer.invoke('host:status'),
    // 标签页（第九十五阶段：工作台）
    tabs: (): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:tabs'),
    openTab: (url: string, opts?: { typed?: boolean }): Promise<HostTabInfo[]> =>
      ipcRenderer.invoke('host:tab-open', url, opts),
    /* ----- 账号（第九十六阶段：多账号同时保活）----- */
    // 第一百八十二阶段 · C38 环 2：把当前搜索页可见商品图送进画布
    captureImages: (opts?: { documentId?: string }) =>
      ipcRenderer.invoke('image-assistant:capture', opts ?? {}),
    // 第一百八十三阶段 · C38 环 3：当前活动页的电商处罚/访问风险状态（只读）
    commercePenalty: () => ipcRenderer.invoke('commerce-penalty:get'),
    onCommercePenaltyChanged: (cb: (status: unknown) => void): (() => void) => {
      const listener = (_e: unknown, status: unknown): void => cb(status)
      ipcRenderer.on('commerce-penalty:changed', listener)
      return () => {
        ipcRenderer.removeListener('commerce-penalty:changed', listener)
      }
    },
    accounts: () => ipcRenderer.invoke('host:accounts'),
    openAccountTab: (profileId: string, url: string) =>
      ipcRenderer.invoke('host:account-tab-open', profileId, url),
    extractContent: () => ipcRenderer.invoke('host:content-extract'),
    // 第九十八阶段：达笔式 saveMarkdown（当前页 → .md 落文件库）
    saveMarkdown: (): Promise<HostSavedMarkdown> => ipcRenderer.invoke('host:save-markdown'),
    closeTab: (tabId: number): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:tab-close', tabId),
    switchTab: (tabId: number): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:tab-switch', tabId),
    // 第一百四十八阶段：标签拖拽排序（对齐达笔 gs()/sT()/Us()）
    reorderTabs: (order: number[]): Promise<HostTabInfo[]> =>
      ipcRenderer.invoke('host:tabs-reorder', order),
    // 第一百二十阶段：标签页右键菜单（对齐达笔 browser-ctx-menu）
    reloadTab: (tabId: number): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:tab-reload', tabId),
    setTabPinned: (tabId: number, pinned: boolean): Promise<HostTabInfo[]> =>
      ipcRenderer.invoke('host:tab-pinned', tabId, pinned),
    setTabMuted: (tabId: number, muted: boolean): Promise<HostTabInfo[]> =>
      ipcRenderer.invoke('host:tab-muted', tabId, muted),
    navigate: (url: string, typed?: boolean): Promise<HostTabInfo[]> =>
      ipcRenderer.invoke('host:navigate', url, typed),
    // 第一百零八阶段：地址栏联想 · 查历史
    historySuggest: (query: string, limit?: number): Promise<HostHistorySuggestion[]> =>
      ipcRenderer.invoke('host:history-suggest', query, limit),
    // 第一百二十一阶段：历史记录页（对齐达笔 browser-history）
    historyList: (query?: string): Promise<HostHistoryListItem[]> =>
      ipcRenderer.invoke('host:history-list', query),
    historyRemove: (urls: string[]): Promise<number> =>
      ipcRenderer.invoke('host:history-remove', urls),
    // 第一百二十二阶段：下载内容页（对齐达笔 browser-downloads）
    downloadsList: (query?: string): Promise<HostDownloadItem[]> =>
      ipcRenderer.invoke('host:downloads-list', query),
    downloadsRemove: (ids: number[]): Promise<number> =>
      ipcRenderer.invoke('host:downloads-remove', ids),
    downloadsOpen: (id: number): Promise<boolean> =>
      ipcRenderer.invoke('host:downloads-open', id),
    downloadsReveal: (id: number): Promise<boolean> =>
      ipcRenderer.invoke('host:downloads-reveal', id),
    onDownloadUpdate: (cb: (ev: HostDownloadEvent) => void): (() => void) => {
      const listener = (_e: unknown, ev: HostDownloadEvent): void => cb(ev)
      ipcRenderer.on('host:download-event', listener)
      return () => {
        ipcRenderer.removeListener('host:download-event', listener)
      }
    },
    // 第一百一十八阶段：删除浏览数据（对齐达笔 clear-data 弹窗）
    clearData: (req: ClearDataRequest): Promise<ClearDataResult> =>
      ipcRenderer.invoke('host:clear-data', req),
    // 第一百一十九阶段：删除浏览数据 · 偏好（对齐达笔 browser-clear-data-prefs.json）
    clearDataPrefs: (): Promise<ClearDataPrefs> =>
      ipcRenderer.invoke('host:clear-data-prefs'),
    // 第一百一十二阶段：页内查找（对齐达笔 findNext / findPrev）
    findInPage: (text: string, opts?: { forward?: boolean; restart?: boolean }): Promise<boolean> =>
      ipcRenderer.invoke('host:find-in-page', text, opts),
    stopFindInPage: (): Promise<boolean> => ipcRenderer.invoke('host:find-stop'),
    onFindResult: (cb: (result: HostFindResult) => void): (() => void) => {
      const listener = (_e: unknown, result: HostFindResult): void => cb(result)
      ipcRenderer.on('host:find-result', listener)
      return () => {
        ipcRenderer.removeListener('host:find-result', listener)
      }
    },
    onFindCommand: (cb: (command: HostFindCommand) => void): (() => void) => {
      const listener = (_e: unknown, command: HostFindCommand): void => cb(command)
      ipcRenderer.on('host:find-command', listener)
      return () => {
        ipcRenderer.removeListener('host:find-command', listener)
      }
    },
    goBack: (): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:go-back'),
    goForward: (): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:go-forward'),
    reload: (): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:reload'),
    stop: (): Promise<HostTabInfo[]> => ipcRenderer.invoke('host:stop'),
    onTabUpdate: (cb: (tabs: HostTabInfo[]) => void): (() => void) => {
      const listener = (_e: unknown, tabs: HostTabInfo[]): void => cb(tabs)
      ipcRenderer.on('host:tab-updated', listener)
      return () => {
        ipcRenderer.removeListener('host:tab-updated', listener)
      }
    },
    bridgeStatus: (): Promise<{ ready: boolean; port?: number; pid?: number; startedAt?: string }> =>
      ipcRenderer.invoke('host:bridge-status'),
    writeGuardMode: (): Promise<WriteGuardMode> => ipcRenderer.invoke('host:write-guard-mode'),
    setWriteGuardMode: (mode: WriteGuardMode): Promise<WriteGuardMode> =>
      ipcRenderer.invoke('host:write-guard-mode-set', mode),
    pendingApprovals: (): Promise<WriteApproval[]> => ipcRenderer.invoke('host:write-approvals'),
    approvalStatus: (id: string): Promise<WriteApproval | null> =>
      ipcRenderer.invoke('host:write-approval-status', id),
    respondApproval: (id: string, approved: boolean, scope?: ApprovalScope, legacyTrust?: boolean): Promise<boolean> =>
      ipcRenderer.invoke('host:write-approval-respond', id, approved, scope ?? 'once', legacyTrust === true),
    guardAllowlist: (): Promise<AllowRule[]> => ipcRenderer.invoke('host:write-guard-allowlist'),
    guardRuleGroups: (): Promise<GuardRuleGroups> =>
      ipcRenderer.invoke('host:write-guard-rule-groups'),
    clearSessionGuardRules: (): Promise<number> =>
      ipcRenderer.invoke('host:write-guard-clear-session'),
    removeGuardAllow: (rule: AllowRule): Promise<AllowRule[]> =>
      ipcRenderer.invoke('host:write-guard-allowlist-remove', rule),
    removeGuardRules: (
      host: string,
      path?: string,
      scope?: 'session' | 'persistent' | 'all'
    ): Promise<number> =>
      ipcRenderer.invoke('host:write-guard-remove', host, path, scope ?? 'all'),
    onWriteApproval: (cb: (request: WriteApprovalRequest) => void): (() => void) => {
      const listener = (_e: unknown, request: WriteApprovalRequest): void => cb(request)
      ipcRenderer.on('host:write-approval-request', listener)
      return () => {
        ipcRenderer.removeListener('host:write-approval-request', listener)
      }
    },
    onWriteApprovalUpdate: (cb: (approval: WriteApproval) => void): (() => void) => {
      const listener = (_e: unknown, approval: WriteApproval): void => cb(approval)
      ipcRenderer.on('host:write-approval-update', listener)
      return () => {
        ipcRenderer.removeListener('host:write-approval-update', listener)
      }
    },
    onHostEvent: (cb: (event: HostEvent) => void): (() => void) => {
      const listener = (_e: unknown, event: HostEvent): void => cb(event)
      ipcRenderer.on('host:host-event', listener)
      return () => {
        ipcRenderer.removeListener('host:host-event', listener)
      }
    },
    hostEvents: (sinceSeq?: number): Promise<HostEvent[]> =>
      ipcRenderer.invoke('host:host-events', sinceSeq ?? 0),
    nextHostEvent: (sinceSeq?: number, timeoutMs?: number): Promise<HostEvent | null> =>
      ipcRenderer.invoke('host:host-event-next', sinceSeq ?? 0, timeoutMs ?? 30000),
    startWatch: (packageId: string, pageId?: string): Promise<HostWatch[]> =>
      ipcRenderer.invoke('host:watch-start', packageId, pageId),
    stopWatch: (watchId: string): Promise<HostWatch[]> => ipcRenderer.invoke('host:watch-stop', watchId),
    listWatches: (): Promise<HostWatch[]> => ipcRenderer.invoke('host:watch-list'),
    replayHostEvents: (filter?: HostEventFilter & { limit?: number }): Promise<HostEvent[]> =>
      ipcRenderer.invoke('host:host-event-replay', filter ?? {}),
    eventSummary: (
      filter?: HostEventFilter,
      options?: { bucket?: HostEventTrendBucket }
    ): Promise<HostEventSummary> =>
      ipcRenderer.invoke('host:host-event-summary', filter ?? {}, options?.bucket ?? 'day'),
    exportHostEvents: (
      filter?: HostEventFilter,
      options?: HostEventExportOptions
    ): Promise<HostEventExportResult> =>
      ipcRenderer.invoke('host:host-event-export', filter ?? {}, {
        format: options?.format ?? 'jsonl',
        splitByKind: options?.splitByKind === true
      }),
    listEventExports: (): Promise<HostEventExportFile[]> =>
      ipcRenderer.invoke('host:event-exports'),
    removeEventExport: (name: string): Promise<boolean> =>
      ipcRenderer.invoke('host:event-export-remove', name),
    showInFolder: (file: string): Promise<boolean> => ipcRenderer.invoke('host:show-in-folder', file),
    hostEventLogInfo: (): Promise<HostEventLogInfo> =>
      ipcRenderer.invoke('host:host-event-log-info'),
    listProfiles: (): Promise<HostProfileState> => ipcRenderer.invoke('host:profiles'),
    createProfile: (name: string): Promise<HostProfileState> =>
      ipcRenderer.invoke('host:profile-create', name),
    useProfile: (id: string): Promise<HostProfileState> =>
      ipcRenderer.invoke('host:profile-use', id),
    removeProfile: (id: string): Promise<HostProfileState> =>
      ipcRenderer.invoke('host:profile-remove', id)
  },
  /* ----- C12 · 分离窗窗口控件（红绿灯组；内部 IPC，不进 MCP 工具集）----- */
  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('browser:cmd:window-minimize'),
    toggleMaximize: (): Promise<void> => ipcRenderer.invoke('browser:cmd:window-toggle-maximize'),
    toggleFullscreen: (): Promise<void> => ipcRenderer.invoke('browser:cmd:window-toggle-fullscreen'),
    close: (): Promise<void> => ipcRenderer.invoke('browser:cmd:window-close')
  },
  /* ----- C9 · 浏览器面板（分离窗口 / 工具栏）----- */
  browser: {
    detach: (): Promise<BrowserPanelSnapshot> => ipcRenderer.invoke('browser:cmd:detach'),
    merge: (): Promise<BrowserPanelSnapshot> => ipcRenderer.invoke('browser:cmd:merge'),
    toggleAlwaysOnTop: (): Promise<BrowserPanelSnapshot> =>
      ipcRenderer.invoke('browser:cmd:toggle-always-on-top'),
    // C11：上报运行时分组态（纯内存）→ 主进程补进快照运行时归属
    syncGroups: (payload: {
      groups: BrowserPanelGroupInfo[]
      tabGroupOf: Record<number, string>
    }): Promise<void> => ipcRenderer.invoke('browser:cmd:sync-groups', payload),
    // 面板全量快照：主进程单点广播（主窗 + 分离窗都收）
    onPanelSnapshot: (cb: (snapshot: BrowserPanelSnapshot) => void): (() => void) => {
      const listener = (_e: unknown, snapshot: BrowserPanelSnapshot): void => cb(snapshot)
      ipcRenderer.on('browser:panel-snapshot', listener)
      return () => {
        ipcRenderer.removeListener('browser:panel-snapshot', listener)
      }
    }
  },
  skills: {
    list: (): Promise<SkillInfo[]> => ipcRenderer.invoke('skills:list'),
    read: (name: string): Promise<string> => ipcRenderer.invoke('skills:read', name),
    save: (name: string, content: string): Promise<SkillInfo[]> =>
      ipcRenderer.invoke('skills:save', name, content)
  },
  files: {
    list: (): Promise<FileEntry[]> => ipcRenderer.invoke('files:list'),
    libraryDir: (): Promise<LibraryDirInfo> => ipcRenderer.invoke('files:library-dir'),
    read: (path: string): Promise<string> => ipcRenderer.invoke('files:read', path),
    preview: (path: string): Promise<DocumentPreview> => ipcRenderer.invoke('files:preview', path),
    renderPage: (path: string, page?: number, scale?: number): Promise<DocumentPageImage> =>
      ipcRenderer.invoke('files:preview-image', path, page, scale),
    renderThumbs: (path: string, pages?: number[], width?: number): Promise<DocumentPageThumbs> =>
      ipcRenderer.invoke('files:preview-thumbs', path, pages, width),
    // 第九十八阶段：文件库变了（新增 .md）→ 渲染侧重拉清单
    onChanged: (cb: () => void): (() => void) => {
      const listener = (): void => cb()
      ipcRenderer.on('files:changed', listener)
      return () => {
        ipcRenderer.removeListener('files:changed', listener)
      }
    }
  },
  chat: {
    send: (text: string, sessionId?: string): Promise<ChatMessage> =>
      ipcRenderer.invoke('chat:send', text, sessionId),
    history: (sessionId?: string): Promise<ChatMessage[]> =>
      ipcRenderer.invoke('chat:history', sessionId)
  },
  settings: {
    get: (): Promise<Record<string, unknown>> => ipcRenderer.invoke('settings:get'),
    set: (patch: Record<string, unknown>): Promise<Record<string, unknown>> =>
      ipcRenderer.invoke('settings:set', patch)
  },
  // 画布视图（第八十八阶段）：普通 IPC，不进 MCP
  canvas: {
    getSnapshot: (documentId: string): Promise<CanvasSnapshot> =>
      ipcRenderer.invoke('canvas:get-snapshot', documentId),
    listDocuments: (): Promise<CanvasDocumentMeta[]> => ipcRenderer.invoke('canvas:list-documents'),
    createFromText: (text: string, title?: string): Promise<CanvasSnapshot> =>
      ipcRenderer.invoke('canvas:create-from-text', text, title),
    applyOperations: (
      documentId: string,
      operation: CanvasOperation
    ): Promise<CanvasOperationResult> =>
      ipcRenderer.invoke('canvas:apply-operations', documentId, operation),
    deleteDocument: (documentId: string): Promise<boolean> =>
      ipcRenderer.invoke('canvas:delete-document', documentId),
    importMedia: (documentId: string): Promise<CanvasMediaInfo | null> =>
      ipcRenderer.invoke('canvas:import-media', documentId),
    mediaData: (mediaCode: string): Promise<string | null> =>
      ipcRenderer.invoke('canvas:media-data', mediaCode),
    // 裁剪派生（第一百二十三阶段）：按裁剪框裁出新图，原图不动
    cropMedia: (
      documentId: string,
      mediaCode: string,
      crop: CanvasCrop
    ): Promise<CanvasMediaInfo | null> =>
      ipcRenderer.invoke('canvas:crop-media', documentId, mediaCode, crop),
    // 撤销历史（第一百二十四阶段）：撤销栈跨重启持久化
    getHistory: (documentId: string): Promise<CanvasHistory | null> =>
      ipcRenderer.invoke('canvas:get-history', documentId),
    saveHistory: (documentId: string, history: CanvasHistory): Promise<boolean> =>
      ipcRenderer.invoke('canvas:save-history', documentId, history),
    exportDocument: (documentId: string): Promise<string | null> =>
      ipcRenderer.invoke('canvas:export-document', documentId),
    // 导出画布 PNG（第九十阶段：主进程光栅化整份文档；第一百三十二阶段加底色/留白/倍率）
    exportPng: (
      documentId: string,
      options?: CanvasPngExportOptions
    ): Promise<CanvasPngExportResult | null> =>
      ipcRenderer.invoke('canvas:export-png', documentId, options ?? null),
    // 批量导出图片（第一百三十八阶段：每个图片节点落一个文件；目录由主进程弹框选择）
    exportImages: (
      documentId: string,
      options?: CanvasImagesExportOptions
    ): Promise<CanvasImagesExportResult | null> =>
      ipcRenderer.invoke('canvas:export-images', documentId, options ?? null),
    // 导出画布 SVG（第一百三十三阶段：矢量；底色 / 留白，无倍率）
    exportSvg: (
      documentId: string,
      options?: CanvasSvgExportOptions
    ): Promise<CanvasSvgExportResult | null> =>
      ipcRenderer.invoke('canvas:export-svg', documentId, options ?? null),
    rename: (documentId: string, title: string): Promise<CanvasDocumentMeta[]> =>
      ipcRenderer.invoke('canvas:rename', documentId, title),
    // 内置画布 Agent 能力开关（第九十一阶段：内置能力，不是 MCP 服务器，默认关闭）
    getAgentCapabilityEnabled: (): Promise<boolean> =>
      ipcRenderer.invoke('canvas:get-agent-capability-enabled'),
    setAgentCapabilityEnabled: (enabled: boolean): Promise<boolean> =>
      ipcRenderer.invoke('canvas:set-agent-capability-enabled', enabled),
    // 选区上报（C47 · 第一百九十阶段）：渲染层 → 主进程，纯内存
    setSelection: (documentId: string, nodeIds: string[]): Promise<boolean> =>
      ipcRenderer.invoke('canvas:set-selection', documentId, nodeIds),
    // 读当前选区（主进程 → 渲染层）：不传 = 当前会话画布
    getSelection: (documentId?: string): Promise<CanvasSelectionState | null> =>
      ipcRenderer.invoke('canvas:get-selection', documentId ?? '')
  }
}

contextBridge.exposeInMainWorld('ecclaw', api)
