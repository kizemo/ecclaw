/**
 * 画布选区内存态（C47 · 第一百九十阶段 · 会话↔画布绑定）。
 *
 * 为什么需要这一层：选区只活在**渲染层**的 React state 里
 * （`src/views/Canvas.tsx` 的 `selected`），主进程从来不知道「用户此刻选中了哪些节点」。
 * 于是 agent 侧（内置命令行 → 宿主桥 → 主进程）**读不到选区** —— 这就是达笔
 * 「已选中媒体直接作为生成输入，无需重复上传」那条能力在 ecclaw 侧的真实缺口。
 *
 * 形状：
 *   渲染层 →（preload 通道 `canvas:set-selection`）→ 主进程内存态
 *   主进程 →（`canvas:get-selection` / 宿主桥 op `canvas-selection`）→ 调用方
 *
 * 刻意**纯内存、不落盘**：
 *   - 选区是「此刻」的瞬时状态，落盘会变成用户数据（红线：落盘没人读 = 假开关）；
 *   - 不进 settings、不进画布目录、不进撤销历史。
 *
 * 节点**详情**（mediaCode / 文本 / 坐标）不在这里展开 ——
 * 这里只记 id，展开由服务层读文档做（文档才是真值，见 `service.ts` 的 `getCanvasSelectionState`）。
 */

/** 选区内存态的一份快照 */
export interface CanvasSelectionSnapshot {
  /** 当前会话打开的画布文档 id（空 = 当前没有打开任何画布） */
  documentId: string
  /** 当前选中的节点 id（去重后） */
  nodeIds: string[]
  /** 最近一次上报时间 */
  updatedAt: string
}

/** 当前内存态（null = 还没有任何上报） */
let current: CanvasSelectionSnapshot | null = null

/**
 * 上报一次选区（渲染层调用）。
 *
 * 只做**形状校验 + 去重**，不猜、不补：
 * 非法 id 直接丢掉，空文档 id 记成空串（= 当前没有打开画布）。
 */
export function setCanvasSelection(documentId: string, nodeIds: string[]): CanvasSelectionSnapshot {
  const docId = typeof documentId === 'string' ? documentId.trim() : ''
  const ids = Array.isArray(nodeIds)
    ? nodeIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0).map((id) => id.trim())
    : []
  current = {
    documentId: docId,
    nodeIds: Array.from(new Set(ids)),
    updatedAt: new Date().toISOString()
  }
  return current
}

/** 读当前选区内存态（null = 还没有任何上报） */
export function getCanvasSelectionSnapshot(): CanvasSelectionSnapshot | null {
  return current
}

/** 清掉选区（渲染层卸载时用；主进程重启后本来就是空的） */
export function clearCanvasSelection(): void {
  current = null
}
