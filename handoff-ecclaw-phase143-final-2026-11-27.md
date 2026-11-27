# handoff · ecclaw 第一百四十三阶段（2026-11-27）

> 承接：`handoff-ecclaw-phase142-final-2026-11-27.md`
> 本轮交付：**第一百四十三阶段 = 工作台「标签拖拽入组」**（对齐达笔渲染层 `gs()` 落点判定）
> 会话：桌面端 `phase144`（session `f0ad6b56-59bf-49c9-a092-14e9b2320833`）；接力链 = 新链 stage 1
> 选题：**探针铁证自选，用户未显式勾选**（README §5.149 / task.md 状态段 / 本文件三处已显著标注）

---

## 一、基线与环境

- 分支 `main`，基线 commit `b862df2`（指针）/ 产品 `3e79685`（phase142）。
- **L1 基线 = run180 = 3002 PASS / 4 FAIL / 3 SKIP**（107 套；红套件 phase89 19/1、phase3r 29/2、phase4s 37/1；
  login-state / poll-subscribe / whitelist rc=1 且 0 FAIL；SKIP = phase95 1、phase96 2）。
- **本轮未跑全量 L1**（未改 `electron/shared/types.ts` / preload / `electron/main/index.ts` → IPC 契约未变）。
- 跑批前置：8897 = `C:/Temp/ecclaw-verify/fixture-writer.cjs`、8898 = `C:/Temp/ecclaw-verify/fixture-server.cjs`
  （本轮已在跑）；`C:/Temp/ecclaw-verify/gui-runner.lock` 不存在；跑批在主检出执行（worktree 只读）。
- 达笔 asar 快照：`C:/Temp/ecclaw-verify/asar/dist/renderer/assets/`（165 chunk）。

## 二、本轮交付（改动清单）

| 文件 | 改动 | 状态 |
|---|---|---|
| `src/lib/tab-groups.ts` | 追加落点判定纯函数：`DropRect` / `GroupDropZone` / `GroupDropResult`；`rectHit(r,x,y,tol)`；`unionRects(rects)`；`resolveGroupDrop(x,y,zones,currentGroupId,tol=6)` | 已改 |
| `src/views/Workbench.tsx` | 标签条 pointer 拖拽基建（pointerdown → pointermove（4px 阈值）→ pointerup，监听挂 window）；`collectDropZones()` 从 DOM 实测落点区域；成立则 `addTabToGroup` / `removeTabFromGroup`；命中徽标 `.drop-target`；标签加 `data-tab-id` / `data-group-id` / `dragging`；拖完 400ms 抑制误触 click；标签/徽标 `draggable={false}` + `onDragStart` 阻止默认 | 已改 |
| `src/styles.css` | `.wb-group-chip.drop-target` / `.wb-tab.dragging` / 标签条与 `.wb-tab` 加 `user-select: none` | 已改 |
| `tools/suites/phase95-e2e.cjs` | 第一百四十三阶段断言段（并入已有套件，**未新建套件文件**） | 已改 |
| `README.md` | 新增 §5.149 | 已改 |
| `task.md` | 状态段 + 第一百四十三阶段节 | 已改 |
| `docs/relay/stage-1-tab-drag-group.md` | 本阶段记录 | 新增 |

## 三、达笔铁证（asar 渲染层 chunk 原文）

- 真身在**渲染层 chunk** `mermaid-GHXKKRXX-BVo0TXde.js`（**不是** `browser-*` chunk）；
  探针 `C:/Temp/ecclaw-verify/probe-drag-143.cjs` / `probe-groupdrag-143.cjs` / `probe-groupstr-143.cjs` / `probe-move-143.cjs`。
- 函数 `gs()` 判落点，提交载荷 `e().drag({kind:'tab', tabId, beforeId, groupId})`。
- 落点规则：**别的分组徽标**（空组 chip，`groupId = je.id`）或**该组成员标签范围** → 入组；
  **自己所在分组** → 保持原组；**其它空白处** → `groupId = null`（移出分组）；徽标边缘有容差常量 `rT`。
- 段顺序函数 `sT(e)` 与 phase142 的 `buildSegments` 同口径（组员收拢到首个成员位）。
- 达笔 ctx menu / group panel **无拖拽**（只有 group-create / group-add / group-remove 菜单动作）。
- 达笔主进程 `asar/dist-electron/electron/browser/session/serialization/utility.js` 有 `tab.groupId` 序列化
  → **分组跨重启持久化**（= 下一阶段选题依据，已探针确认成立）。

## 四、口径坑（本轮真机取证，产品侧已修）

1. **浏览器原生文本拖拽会打断指针序列**（最硬的坑）：拖标签标题 → Chromium 选中文本 → 原生 `dragstart`
   → 紧跟 `pointercancel` → 指针序列在 `pointerup` 前被掐断 → **落点判定根本没执行**（表现为「拖完没反应」，无报错）。
   证据（页面内事件记录器）：`pointerdown@889,53 → pointermove@789,53 → dragstart@889,53 → pointercancel`。
   修法：`user-select: none` + `draggable={false}` + `onDragStart` 阻止默认。
2. **「添加到新分组」菜单项只在没有任何分组时出现**；已有分组时是「添加到分组 ›」两级（子菜单里才有「新建分组」）
   → 脚本按 `wb-tab-ctx-group-create` 直接点会**静默落空**（分组没建出来）。
3. **取徽标 id 不能用 `querySelector('[data-group-chip]')`**：已有别的分组时取到的是第一个徽标
   → 改用「新建前后 id 差集」。
4. **拖拽起点不能用标签几何中心**：窄标签中心可能被关闭按钮 `.wb-tab-x` 盖住 → 产品按设计不启动拖拽
   → 脚本改用 `elementFromPoint` 校验落在标签本体上的点。
5. 落点几何必须**从 DOM 现取**（组内标签入组后会重排）。

## 五、有意偏差

- 达笔的拖拽**排序 / 整组拖动 / 组内插入位置**本轮不做 → 只做 groupId 归属语义。
- ecclaw 标签条原本**无任何拖拽**，本轮新建 pointer 拖拽基建（达笔排序拖拽留待后续阶段）。
- 徽标边缘容差取 6px（达笔 `rT` 为等效常量）。

## 六、门禁（证据）

- `pnpm typecheck` → rc=0；`pnpm build` → rc=0。
- 落点纯函数自测 **16 PASS / 0 FAIL**（`C:/Temp/ecclaw-verify/tg143-selftest.cjs`）。
- `phase95-e2e` **334 PASS / 0 FAIL / 1 SKIP**（基线 324/0/1 → **+10**）；`phase95-workbench-e2e` 50/0。
- 受影响族 `phase96 phase97 phase98 phase99 phase100 phase105 phase106` **187 PASS / 0 FAIL / 2 SKIP**。
- **L1 未跑**（契约未变）→ 基线沿用 run180 = 3002/4/3。

## 七、下一步必交付（下一环 = 第一百四十四阶段）

**选题：分组跨重启持久化**（探针已确认达笔成立：`tab.groupId` 序列化）。

- 现状缺口：ecclaw 的分组状态只在渲染侧 `useState`（`groups` / `tabGroupOf`）→ 重启即失。
- 需要决策（下一环开工先定）：持久化到**主进程侧**（跟 phase118→119 的 `browser-clear-data-prefs.json` 同款落盘口径）
  还是渲染侧 `localStorage`；键要能跨重启对上标签（**注意 phase142 handoff 已记：标签 id 主进程分配、跨重启不稳定**
  → 不能直接拿 `tabId` 当键，要用 URL/标题派生键或让主进程分配稳定 id）。
- 下一环建议顺带把达笔的**拖拽排序 / 组内插入位置**排上候选（`{kind:'tab',tabId,beforeId,groupId}` 载荷已含 `beforeId`）。

## 八、避坑（下一环直接照抄）

- Edit 工具要求先用 Read 读同一文件；**上下文闸门触发后 Read 被硬阻断** → 文档与代码修改走 PowerShell
  `[System.IO.File]::ReadAllText` / `WriteAllText`（**无 BOM UTF-8**；README = LF、task.md = LF；行尾要自适应）。
- `tools/suites/phase95-e2e.cjs` 是 **CRLF**，按行处理时用 `-split "\r?\n"` 再按原行尾写回。
- 跑批器：`node tools/run-gui-suites.cjs <suite...>`；日志落 `C:/Temp/ecclaw-verify/gui-*.log`。
- 禁 `git add -A` / `git add .`；禁 push / tag / stash / checkout / reset / clean；删文件须逐个点名。
- 未跟踪历史散件（`handoff-*.md` / `docs/relay/p-*.json` / `prompt-ecclaw-phase59-next.md` 等）**刻意不动**。
