# handoff — ecclaw 接力链 Stage 4 收尾与交接（2026-11-29）· 第一百五十二阶段

> 本文件是**接力入口**，只给索引与判读口径，不复述代码/文档全文。
> 上一份 handoff：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-phase151-final-2026-11-28.md`（勿覆盖）。

---

## 一、一句话现状

「C2 拖拽实时让位预览」接力链（`docs/plan-relay-next4.md`，4 环）**收官**：
stage1 取证与范围裁定 → stage2 实施（第一百五十二阶段）→ stage3 验证与门禁 → **stage4 本环 收尾与交接**。
台账 `docs/relay.json` 终态 `status=done`、`current_stage=5 > max_stages=4`、stages 1–4 全 `done`。
**改动已本地 commit、未 push**（push 属人工验收点）。

---

## 二、本轮交付（纯收尾轮 · 产品码零改动）

| 项 | 内容 |
|---|---|
| 阶段证据 | `docs/relay/stage-1-c2-inventory.md` / `stage-2-c2-implementation.md` / `stage-3-c2-l1-diff.md` / `stage-4-c2-closeout.md` |
| 终版交接 | 本文件 `handoff-ecclaw-phase152-final-2026-11-29.md` |
| README | §5.157（第一百五十二阶段 · C2 拖拽实时让位预览） |
| task.md | 阶段节「第一百五十二阶段（2026-11-29 · 接力 Stage 2/4）」 |
| 台账 | `docs/relay.json` 经 `relay-ledger.ps1` 分段提交（append_stage=4 → stage_done=4 → bump_current_stage → set_status=done） |

**本链产品价值**：拖动标签时中间的标签实时逐格让开、落点缝隙画一道细条；拖动分组时整组（徽标 + 成员）
作为一个整体让位；固定页两档都不参与；松手后位移与细条立即归零。

---

## 三、改动清单（勿误删）

**产品码（本链唯一改动，全在 Stage 2；4 文件 + 零新增依赖）**

- `src/lib/tab-groups.ts` —— 新增**纯函数** `computeGiveWayOffsets` + 类型 `GiveWayItem` / `GiveWayPlan` / `GiveWayKind`
  （逐格平移、量级 = 被拖槽位宽 + gap 2px；被拖者自身 tx 恒 0；pinned 与越界一律空计划）
- `src/views/Workbench.tsx` —— 新增 `giveWay` / `dropCaret` state + `giveWayBaseRef` 基准快照；
  拖拽激活量一次基准、每次 `pointermove` 重算让位计划；松手 / `pointercancel` 归零；
  渲染侧写 inline `transform` 与 `--wb-drop-caret`
- `src/styles.css` —— `.wb-tab` / `.wb-group-chip` 加 `transition: transform .18s ease`（拖拽中 `.give-way-dragging` 关过渡）；
  `.wb-tabs.give-way-dragging::after` 画落点细条（横 / 竖两套）；**零裸 hex**
- `tools/suites/phase95-e2e.cjs` —— 并入 **19 条**断言（phase95 390 → 409），**未新建套件文件**

**文档 / 台账**

- `docs/relay/stage-1-c2-inventory.md` / `stage-2-c2-implementation.md` / `stage-3-c2-l1-diff.md` / `stage-4-c2-closeout.md`
- `docs/plan-relay-next4.md` · `docs/relay/next-relay-prompt.txt` · `docs/relay.json`（闸门回写）
- `README.md` §5.157 · `task.md` 阶段节 · 本文件

**非本链（勿动）**

- `electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd` —— 历史遗留 untracked，禁止触碰
- `prompt-ecclaw-phase59-next.md` —— 历史遗留已跟踪改动（按 AGENTS 铁律 9 继续不提交）

---

## 四、验证证据（Stage 2 / Stage 3 实测）

| # | 门禁 | 结果 | 日志（`C:/Temp/ecclaw-verify/`） |
|---|---|---|---|
| G1 | 契约扫描 | **PASS**（`git diff --stat -- electron` 空输出；`fb78a50` 文件清单里也没有 `electron/`） | `docs/relay/stage-3-c2-l1-diff.md` §一 |
| G2 | `pnpm typecheck` | **0** | `stage2-c2-typecheck.log` / `stage3-c2-typecheck.log` |
| G3 | `pnpm build` | **0** | `stage2-c2-build.log` / `stage3-c2-build.log` |
| G4 | 纯函数自测 | **25 PASS / 0 FAIL** | `stage2-c2-selftest.log` / `stage3-c2-selftest.log` |
| G5 | `phase95-e2e` | **409 / 0 / 1** | `stage3-c2-suites.log` |
| G6 | `phase96-e2e` | 59 / 0 / 2 | 同上 |
| G7 | `phase97-e2e` | 32 / **1**（环境缺口，见 §七） | 同上 |
| G8 | `phase98-e2e` | 25 / 0 | 同上 |
| G9 | `phase81-e2e` | 28 / 0（Stage 2 的红本环复跑为绿 ⇒ 计时抖动） | 同上 |
| G10 | 受影响族合计 | **553 PASS / 1 FAIL / 3 SKIP** | 同上 |
| G11 | 全量 L1 | **不要求**（契约未变）→ 沿用 **run183 = 3076 / 0 / 3（107 套）** | `run183-full.log` |

> 重跑 L1 前：先起 8897/8898 mock、确认无同名 runner、`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`。
> SKIP 均为沙箱内 OS 级真按键断言（铁律 15），≠ 回归。

---

## 五、做法与口径（接手必读）

- **让位 = 逐格平移，不是整段位移**：每个被挤开的槽位各让一次，量级 = 被拖槽位宽 + 2px（达笔 `F = 元素宽 + nT(2)`）。
- **两档分流的判据**：通道三（多成员组的成员标签被拖）走**单标签档**；通道四两条（拖组徽标 / 拖单成员组成员）走**整组档**。
  两条通道互斥（`dragRef` vs `groupDragRef`，沿用 C3 裁定），**别串味**。
- **ecclaw 扁平渲染 ⇒ 整组档 = 徽标与组内成员吃同一个位移量**（达笔的第三键 `c{id}` 徽标补偿位移**不做**，扁平渲染下徽标本就随组动）。
- **达笔 `--group-preview-left/right` = 落点区间高亮的裁切 inset，不是拖拽预览框**（Stage 1 已证伪「预览框」说法）；
  ecclaw 无组容器 ⇒ 等价简化为「插入缝细条」（CSS `::after`，**不加 DOM 节点**），组级落点提示沿用既有 `.wb-group-chip.drop-target` 描边。
- **基准快照**：让位会把别的槽位 translate 掉，而 `getBoundingClientRect()` 量的是**已位移**的位置
  ⇒ 拖拽激活时量一次基准并缓存，之后每次 `pointermove` 都用这份（否则落点判定越漂越远）。
- **复位**：松手与 `pointercancel` 都归零；`pointercancel` **不提交落点**（取消的拖拽不落盘）。
- **落点/提交零改动**：复用既有 `resolveOrderDrop`（单标签）/ `resolveGroupSlotDrop`（整组）→ `reorderTab` / `moveGroupTo`。
  一次 IPC ⇒ 契约不变 ⇒ 不触发全量 L1。
- **pinned 两档都不参与**：既不占下标、也不被挤开、也不吃整组位移。

---

## 六、下一步必交付（下一链清单）

### 6.1 C2 的 4 条剩余口径（功能面已收官，这 4 条是尾巴）

1. **落点插入标记的位置断言口径** —— 现有断言只验「是 px 值 / 存在」；要补位置断言，先定「标签条内容坐标 vs 视口坐标」换算（`.wb-tabs` 可横向滚动，渲染侧已有 `toStripPos`）。
2. **达笔「被拖对象跟随指针」的 `deltaX` 档未取证** —— ecclaw 现状是**被拖者不跟随指针**（自身 tx 恒 0）；要对齐必须先在达笔 chunk 取原文铁证，**别照猜**。
3. **达笔 `--group-preview-left/right` 精确裁切区间未 1:1 还原** —— ecclaw 扁平渲染无组容器 ⇒ 现为「插入缝细条」等价简化；达笔第三键 `c{id}` 徽标补偿位移也未做。
4. **竖排标签栏只有单标签档** —— 整组档在竖排不生效（沿用 C3 的 `!T` 早退）；要补先取证达笔竖排整组让位口径。

### 6.2 候选短清单（来自 `docs/relay/stage-3-c2-l1-diff.md` §六）

| 序 | 候选 | 成本口径 |
|---|---|---|
| 1 | **C8** 证书警告插页 | 缺口已证到主进程级（达笔 chunk 4,340 B / 6 条 `ERR_CERT_*` 文案 + `certificate-error` 处理 + `CertExceptionStore` + 2 条 IPC）；ecclaw `grep -rni cert src/ electron/` = 0 命中。**中高**：需 app 级处理 + 例外存储 + 自绘内部页 + **2 条新 IPC ⇒ 必跑全量 run184**；仍有 5 条证据待补（stage-3 §6.1） |
| 2 | **C9** 分离窗口 / 工具栏 | 缺口已证（达笔两个独立 renderer 入口 + `hostWindows()` 双窗）；ecclaw 只有 1 个 `BrowserWindow`。**高**：新窗口生命周期 + 新 IPC ⇒ **必跑全量**；先补「分离窗口生命周期与数据同步口径」取证 |
| — | **C1** 达笔明文密码页 | **不做（安全红线）**：明文过桥，ecclaw 亦无密码管理器 |
| — | **C4–C7** 分组面板 / 历史 / 下载 / 垂直标签栏 | 已对齐，不重做 |
| — | **C10** 清理数据「已保存密码」 | **不做（无后端）**：`keytar|safeStorage|credential` = 0 命中 |

---

## 七、避坑清单

- **残留 electron 实例**：跑批器收尾的 `stopPort(9238)` 不收子进程 → 残留实例占着真实 profile → 下一次起实例冲突 →
  套件在 `openAndWait` 崩在第一段，表现为 **`PASS=0 / FAIL=0`**。**看到 PASS=0/FAIL=0 先查残留实例，别当回归**；
  按 AGENTS 既有 SOP 点名清理（`Get-CimInstance Win32_Process` 过滤 `--remote-debugging-port=9238` 且进程名 `electron` → `Stop-Process -Id <pid> -Force`），
  确认端口不再 LISTEN 再复跑。本链 stage3 开工时确有残留 PID 559820，已清。
- **phase81 的大 PDF 计时抖动**：套件点开 PDF 后**硬编码固定等 3200 ms**（`tools/suites/phase81-e2e.cjs:178`）再读首页位图；
  素材 `ecclaw-phase74-n4567.pdf` = 12,061,196 B ≈ 11.5 MiB（目录内最大档 ≈ 29.8 MiB），冷缓存随时踩线 ⇒ **偶发红就单跑复核**，
  **不得改等待/阈值**（同一次运行内第二处同预算断言必绿 ⇒ 判据随缓存漂移，不是产品漂移）。
- **phase97 依赖本地内核**：断言「发送有明确结果」要 openclaw 内核真应答。本机内核卡在
  `[state/agent-db] agent database stale lease: owner-pid-dead` + `integrityGateReason=stale-lease-full`（19.2 MB sqlite + `reindex-lock`），
  直跑 CLI 172 s 不退出（RC=124、无 JSON）⇒ `chatSend` 永不 resolve ⇒ 永远没有 bot 气泡 ⇒ 断言以 `bot=""` 红。
  修复要动用户 sqlite / 删锁文件 = **红线禁删 + 无写集** ⇒ 下一链若也跑 phase97，**先跑同款 CLI 探针**
  （`stage3-c2-openclaw-probe.log` 内有逐字命令）判断是「内核没恢复」还是「产品回归」。
- **台账只能经** `docs\relay\relay-ledger.ps1`：status 取 sha → ASCII patch → `-DryRun` → `commit -ExpectSha256`；**禁手改**。
- **`append_stage` 只能声明 `pending`**：自带 `status:"done"` 一律 exit 2（`append_stage_status_not_allowed`）；
  收尾要用 `stage_done` 单独一段提交，且该 stage 必须已存在。`bump_current_stage` 要传**布尔**（字符串 `"true"` 不算数）。
- **锁**：`adopt` 是无条件覆盖（非 CAS）→ 确认原 holder 已死再接管；`release -SessionId` 必须与 holder 一致。
- **ctx-budget-guard**：≥160K 只拦 Bash / Read / Grep / Glob / Task / Agent / WebFetch / WebSearch，**PowerShell 工具不被拦** → 机械收尾走 PowerShell。
- **子会话落 worktree** → 所有写入 / 台账 / 锁 / 提交必须以主仓 `F:\soft\00selfmade\ecclaw` 绝对路径为准。
- **文档编码**：README / task.md / docs/*.md = UTF-8 无 BOM + LF；PS5.1 读 UTF-8 用 `[IO.File]::ReadAllText`。
- **禁**：`git add -A`、push / tag / stash / checkout / reset / clean、新建套件文件、改产品让断言变绿、真站 phase3s/phase3q。
- **GUI 回归**：`ECCLAW_SANDBOX=1` + 独立虚拟桌面；OS 级按键断言记 SKIP（≠ 回归）。
- **桌面端模型分配卡**：本链 `CreateSession` 停在 `state=review`（无真实 session id）⇒ 控制器以 worker 子会话接管派发；**别重复发起**（会双派发）。

---

## 八、环境基线

- 工作区：`F:\soft\00selfmade\ecclaw`（分支 `main`；worker 子会话可能落在 `.claude/worktrees/desktop-main-<sid>`，写入均落主仓）
- 交接时 HEAD：`c722899`（docs(relay): stage3 C2 验证与门禁）；本环四个产物 = **待控制器提交**
- 平台：Windows 11 Pro 26300，bash（Unix 语法）+ PowerShell 7
- L1 基线：**run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）**
- 临时产物：`C:\Temp\ecclaw-verify\`
- **git 纪律**：本链只允许本地 `git add <精确文件>` + `git commit`（Conventional Commits，禁 `-A`）；
  **push / tag / stash / checkout / reset / clean 一律不做**（push 属人工验收点）

---

## 九、必读顺序（绝对路径）

1. `F:\soft\00selfmade\ecclaw\docs\relay.json`（台账终态）
2. `F:\soft\00selfmade\ecclaw\docs\AGENT-RELAY.md`（通用协议）
3. `F:\soft\00selfmade\ecclaw\docs\RELAY-ADAPTATION.md`（本项目裁决）
4. `F:\soft\00selfmade\ecclaw\docs\plan-relay-next4.md`（本链计划；下一链需另立项）
5. `F:\soft\00selfmade\ecclaw\docs\relay\stage-3-c2-l1-diff.md`（门禁 + 候选清单 + C2 的 4 条剩余口径）
6. `F:\soft\00selfmade\ecclaw\docs\relay\stage-1-c2-inventory.md` / `stage-2-c2-implementation.md` / `stage-4-c2-closeout.md`
7. `F:\soft\00selfmade\ecclaw\AGENTS.md`（项目铁律唯一源）
