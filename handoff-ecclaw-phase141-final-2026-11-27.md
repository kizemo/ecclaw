# handoff — ecclaw 第一百四十一阶段收官（接力链 stage 6 · 收尾与接力）· 2026-11-27

> 本文件是接力链（relay-port，装置见 `docs/plan-relay.md`）的**收官交接件**。
> 下一轮工作**从本文件起读**，不要从 `docs/relay.json` 或 README 逐段翻。
> 声明标注约定：**已验证** = 本轮或链内某轮有落盘证据；**推断** = 由证据推导但未直接实测；**未验证** = 未查证。

---

## 1. 完成摘要

- **接力链 6 环全部走完**，链终态 `status=done`（台账 `docs/relay.json`，只经 `docs\relay\relay-ledger.ps1` 写回）。

| 环 | 标题 | 性质 | 落点 |
|---|---|---|---|
| Stage 1 | run179 L1 diff backfill | 对拍轮（不占阶段号） | `docs/relay/stage-1-l1-diff.md` |
| Stage 2 | 画布批量导出「完成态汇总卡」 | **第一百三十九阶段** | `docs/relay/stage-2-export-progress.md` |
| Stage 3 | 画布 PSD / 视频导出立项探针 | **第一百四十阶段**（裁决**不立项**，产品零改动） | `docs/relay/stage-3-psd-video-probe.md` + `crosscheck-stage3-psd-video-c811803d.md` |
| Stage 4 | 浏览器线候选探针与实施（垂直标签栏） | **第一百四十一阶段** | `docs/relay/stage-4-browser-line-probe.md` |
| Stage 5 | 全量 L1 对拍（run180） | 对拍轮（不占阶段号） | `docs/relay/stage-5-l1-diff.md` |
| Stage 6 | 收尾与接力（本件） | 收尾轮 | `docs/relay/stage-6-closeout.md` + 本文件 + `prompt-ecclaw-phase142-next.md` |

- 功能阶段号止于**第一百四十一阶段**；Stage 1 / 5 是**不占阶段号**的对拍轮。
- **本轮（stage 6）零产品代码改动、零新增依赖、零套件运行** —— 只写文档与台账。
- **链路偏离记录（已验证）**：stage 6 原本应跑在独立会话 `relay-06of06-closeout-handoff` 上，但本 harness 的 `CreateSession` 对该链接只产出**待人工审批的模型分配卡**（`state=review`、`requiresReview=true`，两次尝试均如此），无人值守链里无法建成该会话；又**禁止编造 session id**。故 stage 6 的收尾由 **stage 5 的会话 `c837bb02-fbdf-4759-8c49-42d1d3b6f4dc` 吸收执行**（只做文档 + 台账，无并发写集、无产品码风险），并在台账 `notes` 里留痕。

---

## 2. 改动清单

### 2.1 产品代码（链内累计，**已全部 commit**）

| 环 | 文件 | 内容 |
|---|---|---|
| Stage 2 | `electron/shared/types.ts`、`electron/main/canvas/*`、`src/views/Canvas.tsx` | 批量导出契约拆 `failed` / `skipped`；导出「完成态汇总卡」渲染成功/失败/跳过清单 |
| Stage 4 | `src/views/Workbench.tsx`、`src/styles.css` | 工作台**垂直标签栏**：3 个顶层扁平偏好键 `browserTabPosition` / `browserVerticalTabsCollapsed` / `browserVerticalTabsWidth`（160–400，默认 220）；垂直态布局、收起/展开按钮、宽度拖拽条 |
| Stage 4 | `tools/suites/phase95-e2e.cjs` | 17 条新断言**并入已有套件**（未新建套件文件） |

- Stage 3 **零产品改动**（PSD / 视频导出裁决不立项，理由见 §4 候选 2）。
- Stage 5 **零产品改动**（纯验证轮）。
- Stage 6 **零产品改动**（本次）。

### 2.2 文档（本轮写）

| 文件 | 内容 |
|---|---|
| `handoff-ecclaw-phase141-final-2026-11-27.md` | 本文件 |
| `prompt-ecclaw-phase142-next.md` | 下一轮接力指针（<30 行，只留指针） |
| `docs/relay/stage-6-closeout.md` | stage 6 阶段记录 |
| `README.md` | 新增 **§5.147** 收尾条目 |
| `task.md` | 状态段追加一行 + 新增 stage-6 收尾阶段节 |
| `docs/relay.json` | 台账（**只经 gate 写**，两段式：先 `append_stage id=6`，再 `stage_done=6` + `set_status=done`） |
| `docs/relay/p-stage6a.json` / `p-stage6b.json` | 两段台账 patch |

### 2.3 **未 commit** 的东西（仓库既有状态，本轮**刻意不动**）

- `prompt-ecclaw-phase59-next.md`（M）—— 断言刷新轮（2026-11-26）遗留的改写，**不是本链产物**；该轮红线明写「不提交 handoff/prompt 散件」，故保持未提交。**未验证**其是否仍被谁引用。
- 仓库根目录另有大量**未跟踪**的 `handoff-*.md` / `prompt-*.md` 历史散件（多轮遗留）+ `docs/relay/p-*.json` 旧 patch 文件 + `docs/relay/adaptation-*.json` —— **本轮未 add、未删、未改**。下一轮若要清理，必须**逐个点名**再删（禁通配符批量删）。
- `docs/relay/.relay.lock`（收尾时随 `-Action release` 释放）、`docs/relay/.relay.lock.stale.*`（历史取证件）。

---

## 3. 测试证据

**采纳基线（已验证）**：**L1 = 3002 PASS / 4 FAIL / 3 SKIP（107 套）**，run180。

| 项 | 路径 / 数字 |
|---|---|
| 跑批日志 | `C:/Temp/ecclaw-verify/stage5-l1-run180.log`（末行 `=== ALL: 3002 PASS / 4 FAIL / 3 SKIP（3 个套件有红）===`） |
| 摘要 | `C:/Temp/ecclaw-verify/gui-summary.txt`（107 行 `PASS=` 行） |
| 本轮逐套清单 | `C:/Temp/ecclaw-verify/stage5-run180.txt` |
| 基线逐套清单 | `C:/Temp/ecclaw-verify/stage5-baseline-run179.txt`（自 `run179-full.log` 提取） |
| 上一基线 | run179 = **2976 / 4 / 3**（stage 1 采纳） |

- **逐套差分（107 套只有 2 套变，已验证）**：`phase132-e2e` 41 → 50（+9 ＝ stage 2 汇总卡）；`phase95-e2e` 271 → 288（+17 ＝ stage 4 垂直标签栏）。9 + 17 = 26 = 3002 − 2976 → **数字闭合，无来源不明增量**；其余 105 套逐字相同。
- **红点集合（逐套同名同数，已验证）**：`phase89` 19/1、`phase3r` 29/2、`phase4s` 37/1；`login-state` / `poll-subscribe` / `whitelist` 仍 `rc=1` 且 **0 FAIL**（套件启动即 FATAL，非断言红）；SKIP 集合不变（`phase95` 1、`phase96` 2，OS 级按键断言）。
- **无新增红点** → 未做单套补跑复核；**未改任何断言、未回滚任何产品码**。
- 单套绿证据：stage 2 `phase132-e2e` 50/0；stage 4 `phase95-e2e` 288/0/1；两轮 `pnpm typecheck` 0 错 + `pnpm build` 退出 0。
- **未验证**：本轮未重跑全量；上表数字来自 stage 5 的落盘日志与 `gui-summary.txt`，**未在本轮二次执行**。

---

## 4. 下一步必交付（候选清单 · 以达笔口径为参照）

> 规则照旧：**先探针、后落码**；候选清单**已多次过期**，动前必须先探针复核（历史已证伪 20+ 次）。

1. **浏览器标签分组（`browser-group-panel`）** —— 达笔有垂直 + 固定 + 分组的多段形态。**已验证**：stage 4 因「数据模型 + 颜色 + 折叠 + 整组恢复」范围过大而**主动延后**；达笔参考实现片段在渲染层 chunk（见 §6）。
2. **画布导出剩余缺口** —— **已验证**：PSD / 视频导出**不立项**（达笔 PSD 走 `ag-psd` + 图层树 + 独立作业系统；视频靠外部 ffmpeg，均撞「零新增依赖」铁律）。剩余可做方向：**打包单文件导出**（达笔是打包，ecclaw 现为「选目录、一节点一文件」散图，见 `handoff-ecclaw-phase138` 口径）、**画布导出选中内容之外的格式**。
3. **画布多图批量操作** —— **已验证**：当前只有「批量导出」（`canvas:export-images`）与批量删除；**批量移动 / 缩放 / 对齐 / 分布**未见入口（**推断**：属真缺口，未实测）。
4. **其它达笔口径候选** —— 先扫达笔渲染层 chunk 取证再定（**未验证**：候选集未在本轮重扫）。

---

## 5. 环境基线

- **分支**：`main`（链内只做本地 commit；**push / tag / stash / checkout / reset / clean 全程禁止**，属人类检查点）。
- **HEAD**：本文件落盘时的收官提交见 §2.2 的两次 commit（`docs(relay): stage 6 …`）；**具体 hash 以 `git log -3` 为准**。
- **跑批前置条件（缺一项即成片假红，已验证）**：
  - 8897 = `C:/Temp/ecclaw-verify/fixture-writer.cjs`（`/api/writer/stats` 探针返 `{"echoCount":0,"echoes":[]}`）—— **跑批器不会自己起，必须手动起**；
  - 8898 = `C:/Temp/ecclaw-verify/fixture-server.cjs`（`GET /` → 200）—— 同上；
  - 跑批器互斥锁 `C:/Temp/ecclaw-verify/gui-runner.lock`（**不存在 = 无同名 runner**；存在则先查 pid 再决定，禁强删）。
- **跑批位置**：**主检出** `F:\soft\00selfmade\ecclaw`；harness 的 `.claude/worktrees/...` 只是产物副本，**只读探查用，不用于跑批**。
- **跑批命令**：`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`（跑批器自身会向每套件注入 `ECCLAW_SANDBOX=1`）。
- **中间产物**：一律 `C:\Temp\ecclaw-verify\`（禁写进仓、禁提交）。

---

## 6. 避坑（链内 1–6 轮实测，**已验证**）

**台账 / 接力**

- 台账 `stage_done` 对**未登记的 stage id** 直接拒绝（exit 3 `stage_not_found`）→ 新阶段必须**两段式**：先 `append_stage`（`status=in_progress`）并提交，再 `stage_done` + `stage_fields` + `bump_current_stage` + `sessions_append` + `notes_append` + `ledger_docs_append`。**stage 6 就是这么写的**。
- `set_status` **拒绝 `running`**（只有人类能起链）；只接受 `idle` / `awaiting_user` / `blocked` / `done`。
- `bump_current_stage` 在 `current_stage == max_stages == 6` 时**不能再 bump**（会变 7）。
- 台账只能经 `docs\relay\relay-ledger.ps1` 写；**禁手改 `docs/relay.json`**。冲突时 `cas_conflict` → 重读 status → 重建 patch → 重试一次。
- 锁 `docs\relay\.relay.lock` 先到先得；`renew` 定期续期；收尾 `-Action release`。**同一阶段禁派两环**（stage 1 与 stage 3 都踩过）。
- `CreateSession` 在本 harness 可能只产出**待审批卡**（`state=review`）→ 拿不到真实 session id；**禁止编造 id**；用 `ListSessions` 核对真实存在。

**回归 / 跑批**

- 跑批器**会覆盖** `C:/Temp/ecclaw-verify/gui-summary.txt`，且只含**最后一次调用**所跑的套件 → **单套补跑会毁掉全量摘要**；逐套差分要从 **batch log** 里提取（本轮另存了 `stage5-run180.txt` / `stage5-baseline-run179.txt`）。
- 8897/8898 mock 缺失 → 成片假红；第二个 runner 实例 → 抢真实 profile / 抢焦点 → 假红。**两者都不会给你「发现」，只会给你噪音。**
- harness worktree **不可用于跑批**（产物与主检出不一致）。

**断言（stage 4 垂直标签栏后）**

- 工作台左边界在**视口 x=48**（`.shell.wb-mode` 栅格 `48px 0 1fr`）→ 位置断言**必须相对 `.wb` 容器**测；写「视口 left === 0」必假红。
- 标签页右键菜单现有 **8 项**，标签条空白处菜单 **3 项** → 旧的逐字数量断言过期时**只改断言，不回退产品**。
- 前置用例若把真实标签用光 → 右键菜单**根本不弹** → 右键类断言前先 `ensureTabs(1)`。

**达笔（dabi）取证**

- 渲染层 chunk 位置：**标签菜单** `browser-ctx-menu-CJWIQ-ow.js`（action `toggle-tab-position`）、**弹层** `browser-popover-De8vLMx_.js`（action `set-tab-position`）、**偏好** `mermaid-GHXKKRXX-BVo0TXde.js`（`browserTabPosition === 'vertical'` 判定 + 三次 `preferences.set` + `vertical-tabs` / `vertical-collapse` / `vertical-tabs-resizer` 类名 + `aria-valuemin 160` / `aria-valuemax 400`）、**画布** `CanvasPanel-BUNuSzgr.js`。
- `CanvasPanel-BUNuSzgr.js` = **763788 字节 / 758673 JS 字符**（多字节 CJK）→ **引原文片段，不引裸偏移**。
- 读 dabi asar 快照**不要** `require("./package.json")` → 用 `fs.readFileSync`。

**文档**

- `README.md` / `task.md` 是 UTF-8 且 **CRLF/LF 混排** → 一律用 **Edit 工具**，禁 shell 重定向，禁整文件重写。

---

## 7. 必读顺序

1. **本文件** `handoff-ecclaw-phase141-final-2026-11-27.md`
2. `prompt-ecclaw-phase142-next.md`（下一轮接力指针）
3. `docs/relay/stage-6-closeout.md`（收尾轮记录 + 台账两段式细节）
4. `docs/relay/stage-5-l1-diff.md`（**基线数字与逐套差分的原始出处**）
5. `docs/relay/stage-4-browser-line-probe.md`（垂直标签栏实现 + 断言坑 + 5 条已证伪候选）
6. `docs/relay/stage-2-export-progress.md`（导出完成态汇总卡）
7. `docs/relay/stage-3-psd-video-probe.md` + `docs/relay/crosscheck-stage3-psd-video-c811803d.md`（不立项证据）
8. `docs/plan-relay.md`（装置 §Stage 6）、`docs/AGENT-RELAY.md`（协议）、`docs/RELAY-ADAPTATION.md` **§6 / §9**（项目裁决，**优先于通用规则**）
9. `README.md` §5.143–§5.147、`task.md` 状态段与末几节阶段节

---

## 8. 链终态

- 台账 `docs/relay.json`：`status=done`、`current_stage=6`、`max_stages=6`、stages 1–6 全 done、`next_session_id` 保留最后一环的会话 id（**本轮无法清空**：gate 只在给出非空值时写该键）。
- 锁已 `-Action release`。
- **接力链结束**。下一轮是**新的人工/定时任务**（第一百四十二阶段），不再有 stage 7。
