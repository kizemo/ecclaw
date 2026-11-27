# handoff · ecclaw 第一百四十二阶段（工作台「标签分组」）· 2026-11-27

> **选题说明（重要）**：本轮**用户未显式勾选**具体选题 —— 用户指令是「承接 phase141 handoff，按候选清单选题并先探针后落码」，
> 选题由本会话按八步法第 2 步自选（phase141 handoff §四 候选清单**头号候选**：浏览器标签分组）。
> 已在 **README §5.148 / task.md 状态段 / 本 handoff 三处**显著标注。
> 接力链（relay-port，`docs/relay.json`）已于 2026-11-27 闭环 `status=done`；**本轮是新的**人工任务，不是 stage 7。

## 一、本轮做了什么

对齐达笔 `browser-group-panel` / `browser-group-chip`，落地工作台「标签分组」：

1. **纯函数模块 `src/lib/tab-groups.ts`（新增）** —— 9 色常量、`groupLabel`（空名→「未命名分组」）、
   `createGroup`（id `gN` 冲突顺延）、`buildSegments`（段位置 = 组首个成员标签位置 + 段内收全部成员 → 强制组内连续）、
   `groupMembers` / `assignTab` / `unassignTab` / `pruneEmptyGroups` / `pruneAssignment`。
   无 DOM / 无 Electron 依赖 → tsc 产物可在 node 里秒级自测。
2. **渲染侧 `src/views/Workbench.tsx`** —— 标签条按分段渲染（分组徽标 + 组内标签，组内标签 class 加 `in-group group-<color>`）；
   标签页右键菜单加分组动作位（无分组→「添加到新分组」／有分组→「添加到分组 ›」子菜单 +「新建分组」／已在组里→「从分组中移除」）；
   徽标点开**分组面板**（改名 / 9 色 / 折叠展开 / 组内加页 / 关闭分组 / 取消分组 / 删除分组）+ 两个确认弹层；
   「最近关闭」支持**整组记录与整组恢复**（重建同名同色分组并重新归属）。
3. **样式 `src/styles.css`** —— `--wb-group-<color>` 9 个变量 + `.group-<color>` 映射 + 徽标 / 色点 / 计数 /
   组内标签底部色条（inset 阴影，不改布局高度）/ 分组面板 / 颜色圆点 / 动作位 / 确认弹层 / 子菜单。

## 二、改动清单（本轮）

| 文件 | 状态 | 说明 |
|---|---|---|
| `src/lib/tab-groups.ts` | 新增 | 分组纯函数模块 |
| `src/views/Workbench.tsx` | 改 | 分段渲染 + 右键菜单分组动作位 + 分组面板 + 确认弹层 + 整组关闭/恢复 |
| `src/styles.css` | 改 | 第一百四十二阶段样式区块 |
| `tools/suites/phase95-e2e.cjs` | 改 | ① phase120 菜单项断言改宽松判据（8→9/10）；② 末尾新增第一百四十二阶段断言段（36 条），**未新建套件文件** |
| `README.md` | 改 | 新增 §5.148 |
| `task.md` | 改 | 状态段 + 第一百四十二阶段节 |

**未改（重要）**：`electron/shared/types.ts` / `electron/preload` / `electron/main/index.ts` → **IPC 契约未变** → 不触发全量 L1。
**零新增依赖**；MCP 工具数恒 27。

**提交**：`3e79685` feat(workbench): 标签分组（分组徽标 / 分组面板 / 9 色 / 折叠展开 / 整组关闭与恢复）。

## 三、测试证据（全部实测）

| 项 | 结果 |
|---|---|
| `pnpm typecheck` | 退出 0 |
| `pnpm build` | 退出 0 |
| 纯函数自测 `C:/Temp/ecclaw-verify/tab-groups-selftest.cjs` | **12 PASS / 0 FAIL** |
| `phase95-e2e.cjs`（真实 profile） | **324 PASS / 0 FAIL / 1 SKIP**（基线 288/0/1 → **+36**，全绿） |
| `phase95-workbench-e2e.cjs` | 50 PASS / 0 FAIL |
| 受影响族 L0：phase81 / phase96 / phase97 / phase98 / phase106 | **161 PASS / 0 FAIL / 1 SKIP**（phase81 28/0、phase96 60/0/1、phase97 33/0、phase98 25/0、phase106 15/0；phase96 那 1 个 SKIP 是 contextBridge 冻结导致的 CDP 打桩拦截，属既有口径） |
| L1 基线 | 沿用 run180 = **3002 PASS / 4 FAIL / 3 SKIP**（未改契约，未跑全量） |

跑批命令：`node tools/run-gui-suites.cjs phase95` / `node tools/run-gui-suites.cjs phase96 phase97 phase98 phase81 phase106`。
日志：`C:/Temp/ecclaw-verify/gui-phase95-e2e.log`、`run-phase142-l0.log`。
（跑批前置：8897 / 8898 mock 须已起；`C:/Temp/ecclaw-verify/gui-runner.lock` 须不存在。）

## 四、有意偏差（对齐达笔时的取舍，勿当缺陷）

1. 达笔分组面板是**独立窗口**，ecclaw 用**渲染侧弹层**。
2. **分组不跨重启持久化**（标签 id 主进程分配、跨重启不稳定 → 分组只在会话内有效）。
   持久化按项目惯例**另立阶段**（沿用 phase118→119「单独成阶段」的先例）。
3. 组内连续由 ecclaw **显式收敛**（达笔 store 本身保证连续，ecclaw 允许把任意标签加入分组）。
4. 垂直标签栏态未做达笔的「固定标签页单独分段」（phase141 已记为有意不做）。

## 五、口径坑（下一轮别再踩）

1. 标签页右键菜单项数 **8 → 9**（已在组里时 10）→ phase120 的逐字断言必须改宽松判据，**只改断言、不回退产品**。
2. 「添加到分组」按钮内含箭头 `span` → `textContent` = 「添加到分组›」→ 只能 `startsWith` 判，不能等值。
3. 颜色容器 testid `wb-group-colors` 与按钮 `wb-group-color-*` 前缀相近 → 选择器须带尾随连字符，否则多算 1 个。
4. 折叠态组内标签**不渲染**（不是隐藏）→ 断言要判 DOM 里没有该标签元素。
5. 达笔铁证在**渲染层 chunk**（`browser-group-panel-*.js` / `browser-ctx-menu-*.js` / `mermaid-*.js`），
   探针脚本在 `C:/Temp/ecclaw-verify/probe-groups-142{,b,c}.cjs`（可重跑）。

## 六、下一步候选（按优先级，供下一轮选题；本轮**未获用户勾选**）

1. **分组持久化**（跨重启保留分组归属）——需先把标签 id 换成稳定标识（呼应 phase105「只存 url+partition」口径）。
2. **拖拽标签入组 / 组间拖拽**（达笔标签条拖拽已带 group 语义）。
3. **垂直态固定标签页单独分段**（达笔 `.vertical-pinned-viewport`）。
4. **分组面板独立窗口化**（达笔原样）。
5. 其余浏览器线候选见 `docs/relay/stage-4-browser-line-probe.md` 与 phase141 handoff §四。

## 七、环境 / 分支基线

- 仓库：`F:\soft\00selfmade\ecclaw`，分支 `main`（不直接改 main 的动作一律先问）。
- 达笔 asar 快照：`C:/Temp/ecclaw-verify/asar/dist/renderer/assets/`（165 个 chunk）。
- 既有红点（非本轮引入）：`phase89 19/1`、`phase3r 29/2`、`phase4s 37/1`；
  `login-state` / `poll-subscribe` / `whitelist` 仍 rc=1 且 0 FAIL；SKIP 集合 = phase95 1、phase96 2。

## 八、必读顺序

1. `README.md` §5.148（阶段总览 + 铁证 + 坑）
2. `task.md` 状态段 + 第一百四十二阶段节
3. `src/lib/tab-groups.ts`（纯函数模型，改动前先看 `buildSegments` 的连续性收敛口径）
4. `src/views/Workbench.tsx` 的分组区块（state `groups` / `tabGroupOf` / `groupPanel` / `groupConfirm` / `groupMenuOpen`）
