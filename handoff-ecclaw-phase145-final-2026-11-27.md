# handoff · ecclaw 第一百四十五阶段（2026-11-27）

> 阶段：**第一百四十五阶段** —— **L1 全量对拍 run181** + **达笔拖拽排序候选评估（立项，实施顺延下一环）**
> 接力链：**stage 3**（stage1=phase143 拖拽入组 → stage2=phase144 分组跨重启持久化 → **本环** → stage4=收尾交接）

## 一、基线与环境

- 仓库：`F:\soft\00selfmade\ecclaw`（主仓；本会话在 worktree 内作业，**改动落在主仓**）。
- 基线 commit：`c0b2e79`（docs(relay): stage3 已起）。
- L1 基线：**run180 = 3002 PASS / 4 FAIL / 3 SKIP**（107 套）。
- 跑批前置（三个全绿才开跑）：fixture-writer / fixture-server（**8897 / 8898 均在 LISTENING**）、
  **同名跑批器 `C:/Temp/ecclaw-verify/gui-runner.lock` 不存在**（并发跑批会互杀 REAL 实例 → 整族假红）、
  **主检出执行**（worktree 只读）；`pnpm build` rc=0。
- 产物：`C:/Temp/ecclaw-verify/run181-build.log`、`C:/Temp/ecclaw-verify/run181-full.log`。
- 台账：`docs/relay.json`（`status=running`、`current_stage=3`、`max_stages=4`），
  写回只经 `docs\relay\relay-ledger.ps1`（status → patch 文件 → DryRun → commit）。

## 二、本轮交付（改动清单）

| 文件 | 改动 |
|---|---|
| `docs/relay/stage-3-l1-diff.md` | 新增：本阶段记录（L1 对拍 + 探针铁证 + 落地方案 + 立项结论） |
| `README.md` | 追加 §5.151 |
| `task.md` | 状态段追加一条 + 新增「第一百四十五阶段」节 |
| `handoff-ecclaw-phase145-final-2026-11-27.md` | 本交接件 |
| `prompt-ecclaw-phase147-next.md` | 下一环指针（<30 行、只留指针） |
| `docs/relay/next-relay-prompt.txt` | 下一环提示词（stage 3 → stage 4） |
| `docs/relay.json` | 台账（只经 `docs\relay\relay-ledger.ps1` 写回） |

**产品代码零改动**（`src\` / `electron\` / `tools\` 全未动）→ IPC 契约未变 → 本环的 run181 就是
**phase143 + phase144 交付态**的全量对拍数字。

## 三、L1 全量对拍 run181（证据）

| 项 | run180（基线） | run181（本环） | 差 |
|---|---|---|---|
| 套件数 | 107 | 107 | 0 |
| **PASS** | 3002 | **3065** | **+63** |
| **FAIL** | 4 | **4** | **0** |
| **SKIP** | 3 | **2** | **-1** |
| 有红套件 | 3（phase89 / phase3r / phase4s） | 3（同 3 个） | **0** |

逐套差分（107 套逐条比对，只有 2 套不同，其余 105 套**逐套完全一致**）：

| 套件 | run180 | run181 | 差 | 归因 |
|---|---|---|---|---|
| `phase95-e2e` | 288 PASS / 0 FAIL / 1 SKIP | 350 PASS / 0 FAIL / 1 SKIP | **+62 PASS** | phase141 垂直标签栏 / phase142 标签分组 / phase143 拖拽入组 / phase144 分组持久化 的新增断言（全部并入 phase95，**未新建套件文件**） |
| `phase96-e2e` | 59 PASS / 0 FAIL / **2 SKIP** | 60 PASS / 0 FAIL / **1 SKIP** | **+1 PASS / -1 SKIP** | 一条原本 SKIP 的断言本轮跑通 |
| 其余 105 套 | — | — | **0** | 零回归 |

合计校验：3002 + 62 + 1 = **3065** ✓；SKIP 3 - 1 = **2** ✓

### 红套件定性

| 套件 | run180 | run181 | 失败断言数 | 定性 |
|---|---|---|---|---|
| `phase89-e2e` | 19 PASS / 1 FAIL | 19 PASS / 1 FAIL | 1 | **既有长期红**（断言过期），非本环回归 |
| `phase3r-e2e` | 29 PASS / 2 FAIL | 29 PASS / 2 FAIL | 2 | 同上 |
| `phase4s-e2e` | 37 PASS / 1 FAIL | 37 PASS / 1 FAIL | 1 | 同上 |

失败断言逐条比对（run180 vs run181，共 4 条，**断言文本全部同名**）：

- `B3 kinds=[observe,approval] = 两类之和`、`C3 summary 不带 kinds 时按全量聚合` —— 断言文本逐字相同，
  只有**事件计数随会话时长漂移**（单类之和 3549 → 3577；observe/approval/page 4157/1549/2349 → 4196/1577/2379）
  → 与本环改动无关（phase143/144 只碰工作台标签条与分组持久化，不碰事件汇总）。
- 其余 2 条（phase89 / phase4s 各 1 条）同样逐字一致。

→ **结论：4 个红全部是既有的长期红（断言过期），本环零新红、零回归。**
按铁律「只改断言不回退产品」——本轮**不动**这些断言：它们是跨阶段历史问题，应在专门的断言刷新轮统一处理；
混进本环对拍会让「本环是否引入回归」这条判据失去可比性。

## 四、达笔拖拽排序候选：铁证与结论

- **铁证源**：达笔渲染层 chunk `C:/Temp/ecclaw-verify/asar/dist/renderer/assets/mermaid-GHXKKRXX-BVo0TXde.js`
  （len 1200790）—— **工作台真身在渲染层 chunk**。
- `gs(k)`（落点判定）返回 `{beforeId, groupId, targetIndex}`；
  **`beforeId` = 落位后紧跟在自己后面的那个标签 id（after-anchor 插入点语义）**，不是「插到谁前面」。
- `sT(e)`：遍历标签序，遇某组首个标签 → 该组全部成员按原序整体 push → **保证组内连续**。
- `Us(k)`：顶层槽位里把**整组段**挪到新下标 → 返回后一段的 `firstTabId` 作 `beforeId`。
- 提交载荷：`{kind:'tab'|'group', tabId, beforeId, groupId}`。
- **ecclaw 差距**：顺序在**主进程**（`tabs()` 按 tabId 升序，**主进程没有 order 数组**）
  → 真排序必须主进程加顺序状态 + 新 IPC；分组归属在**渲染侧**（settings 顶层键 `browserTabGroups`）
  → 顺序与分组**双源**，落码前必须先定权威。
- **结论**：候选**成立** → **下一链 stage 1 实施**（方案已完整写在 `docs/relay/stage-3-l1-diff.md` §四：
  纯函数 `resolveOrderDrop` / `moveTabInOrder` / `moveGroupInOrder` + 主进程 `tabOrder` +
  `host:tabs-reorder` IPC + 渲染侧落点分三路）。

## 五、本环不落码的理由（决策记录）

1. **对拍口径**：run181 必须与基线 3002/4/3 严格可比 → 对拍对象锁定 phase143+144 交付态。
   同环落码排序会改 IPC 契约 → 对拍对象变成 phase145 → run181 失去可比性，须再补一次 run182；
   **拆两环**才能拿到「排序前 / 排序后」两次可比的全量数字。
2. **改动面**：排序要动主进程顺序状态 + preload + shared/types + 渲染侧拖拽落点，
   而标签条是断言最密的地方（phase95-e2e ⑫ 段 phase110 顺序稳定 7 条、phase120 / phase142 逐字断言）
   → 同环内「落码 + 全量对拍」会让回归定位被自己引入的改动污染。

## 六、下一步必交付（下一环 = stage 4 收尾交接）

1. 汇总本链四阶段证据 → 终版交接两件套
   （`handoff-ecclaw-phase146-final-2026-11-27.md` + `prompt-ecclaw-phase148-next.md`，<30 行）。
2. README 下一节号（§5.152 起）+ `task.md` 状态段与阶段节 + `docs/relay/stage-4-closeout.md`。
3. 台账 `status=done`（仍只经 `relay-ledger.ps1` 两段式写回 + CAS）。
4. **下一链 stage 1 = 拖拽排序实施**（§四 方案已就绪；实施后必须跑全量 L1 run182 与 run181 对拍）。

## 七、避坑（下一环直接照抄）

- 跑批器**同一台机器只允许一个**（`C:/Temp/ecclaw-verify/gui-runner.lock`，并发会互杀 REAL 实例 → 整族假红）。
- 跑批前必查 **8897 / 8898 fixture 在监听**（缺 mock → 大面积假红）；**不要杀这两个进程**。
- 端口占用：用户实例 9223 / 跑批器 REAL 9238 / 隔离共享 9231；自选端口务必避开（stage 2 用 9244）。
- 沙箱实例用 `launchSandboxInstance`（虚拟桌面，不抢前台；铁律 15）。
- GUI 断言走 CDP，**不要用 computer-use**（Electron 截屏全黑）。
- 断言写死位置/文案易过期 → **只改断言不回退产品**。
- `git add` 逐个点名，**禁 `git add -A`**；禁 push / tag / stash / checkout / reset / clean。
- 文档写回用 `.NET ReadAllText/WriteAllText`（UTF-8 无 BOM）；README/task.md/docs = **LF**，
  `tools/suites/phase95-e2e.cjs` = **CRLF**。
- 必读顺序（本环交付物）：
  `docs/relay/stage-3-l1-diff.md` → `handoff-ecclaw-phase145-final-2026-11-27.md`
  → `docs/relay.json` → `prompt-ecclaw-phase147-next.md`。
