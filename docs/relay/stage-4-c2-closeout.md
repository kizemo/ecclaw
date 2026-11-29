# Stage 4 · C2 收尾与交接（拖拽「实时让位」预览）

> 链：`docs/relay.json`（goal = C2 拖拽实时让位预览；max_stages=4）
> 计划：`docs/plan-relay-next4.md`；终版交接：`handoff-ecclaw-phase152-final-2026-11-29.md`
> 本环为**纯收尾环**：产品码零改动，只写文档 + 台账 + 本地提交。

---

## 一、本链四环回顾

| 环 | 产物 | 结论 |
|---|---|---|
| Stage 1 取证复核与范围裁定 | `docs/relay/stage-1-c2-inventory.md` | 达笔让位铁证当场重探（偏移不沿用上一链）；裁定 `--group-preview-*` 语义 = 落点区间高亮而非预览框；算法 = 逐格 translate 两档 |
| Stage 2 实施实时让位预览 | `docs/relay/stage-2-c2-implementation.md` | 新增纯函数 + 渲染侧让位 state + 19 条并入断言；IPC 契约零改动 |
| Stage 3 验证与门禁 | `docs/relay/stage-3-c2-l1-diff.md` | 契约扫描通过 ⇒ 不跑全量 L1；受影响族 553/1/3（唯一红 = 环境缺口）；下一链候选清单 |
| **Stage 4 收尾与交接（本文）** | 本文件 + `handoff-ecclaw-phase152-final-2026-11-29.md` | README §5.157 + task.md 第一百五十二阶段节 + 台账 `status=done` |

---

## 二、本轮成品（一句话）

**拖动标签时，中间的标签实时逐格让开，落点缝隙画出一道细条；拖动分组时整组（徽标 + 成员）作为一个整体让位；松手后全部复位。**
对齐达笔渲染层的让位机制（chunk `mermaid-GHXKKRXX-BVo0TXde.js` @1178600–1180100，单标签档逐字对拍）。

---

## 三、改动清单（本链唯一的产品改动在 Stage 2）

**产品码（3 文件 + 1 套件，零新增依赖，IPC 契约零改动）**

- `src/lib/tab-groups.ts` —— 新增**纯函数** `computeGiveWayOffsets` + 类型 `GiveWayItem` / `GiveWayPlan` / `GiveWayKind`
- `src/views/Workbench.tsx` —— 新增 `giveWay` / `dropCaret` 两个 state + `giveWayBaseRef`（未位移基准）；
  拖拽刚激活时量**一次**基准，每次 `pointermove` 重算让位计划（单标签档 / 整组档各一条）；
  松手与 `pointercancel` 归零；渲染侧把位移写成 inline `transform`，落点标记写成 `--wb-drop-caret`
- `src/styles.css` —— `.wb-tab` / `.wb-group-chip` 加 `transition: transform .18s ease`（拖拽中 `.give-way-dragging` 关过渡）；
  `.wb-tabs.give-way-dragging::after` 画落点插入细条（横排 / 竖排两套规则）；**零裸 hex**
- `tools/suites/phase95-e2e.cjs` —— 并入 **19 条**断言（phase95 390 → 409），**未新建套件文件**

**文档 / 台账**

- `docs/relay/stage-1-c2-inventory.md` / `stage-2-c2-implementation.md` / `stage-3-c2-l1-diff.md` / `stage-4-c2-closeout.md`
- `docs/plan-relay-next4.md` · `docs/relay/next-relay-prompt.txt` · `docs/relay.json`（经闸门）
- `README.md` §5.157 · `task.md` 第一百五十二阶段节 · `handoff-ecclaw-phase152-final-2026-11-29.md`

---

## 四、门禁证据（Stage 2 / Stage 3 实测，日志在 `C:\Temp\ecclaw-verify\`）

| 门禁 | 结果 | 日志 |
|---|---|---|
| 契约扫描 `git diff --stat -- electron` | **空输出**（`electron/` 零**已跟踪**改动） | `docs/relay/stage-3-c2-l1-diff.md` §一 |
| `pnpm typecheck` | 0（Stage 2 / Stage 3 各跑一次） | `stage2-c2-typecheck.log` / `stage3-c2-typecheck.log` |
| `pnpm build` | 0（同上） | `stage2-c2-build.log` / `stage3-c2-build.log` |
| 纯函数自测 | **25 PASS / 0 FAIL** | `stage2-c2-selftest.log` / `stage3-c2-selftest.log` |
| 受影响族五套 | **553 PASS / 1 FAIL / 3 SKIP** | `stage3-c2-suites.log` |
| `phase95-e2e` | **409 / 0 / 1** | 同上 |
| `phase96-e2e` | 59 / 0 / 2 | 同上 |
| `phase97-e2e` | 32 / **1** | 同上 |
| `phase98-e2e` | 25 / 0 | 同上 |
| `phase81-e2e` | 28 / 0 | 同上 |
| 全量 L1 | **不要求**（契约未变）⇒ 沿用 **run183 = 3076 / 0 / 3（107 套）** | `docs/relay/stage-3-c2-l1-diff.md` §四 |

> SKIP 均为沙箱内 OS 级真按键断言（铁律 15），≠ 回归。
> Stage 2 批次为 552 PASS / **2** FAIL / 3 SKIP；Stage 3 复跑为 553 / **1** / 3（断言总数同为 557，phase81 的红转绿）。

### 四·1 两条红的独立判定（Stage 3 独立取证，**不照抄 Stage 2 结论**）

| 红点 | 判定 | 铁证 |
|---|---|---|
| `phase81`「PDF 默认自动渲染首页位图」 | **计时抖动（flake），非回归** | 套件在点开 PDF 后**硬编码固定等待 3200 ms**（`tools/suites/phase81-e2e.cjs:178`）再读位图；素材命中 `ecclaw-phase74-n4567.pdf` = 12,061,196 B ≈ 11.5 MiB；同一份 3200 ms 预算在同一次运行内第二次调用必绿 ⇒ 判据随缓存状态漂移。Stage 3 复跑 **28 / 0** 全绿。**未改套件、未改任何等待 / 阈值**（反之亦然：不许改阈值把红抹掉） |
| `phase97`「发送有明确结果（真实回复或显式失败，不静默吞掉）」 | **环境缺口（本地 openclaw 内核卡死），非回归** | 直跑内核 CLI（与 `electron/main/gateway.ts:194` 的 `chatViaCli` 同 env、同调用）→ `[state/agent-db] agent database stale lease: owner-pid-dead` + `integrityGateReason=stale-lease-full`，**172 s 未退出（RC=124，无任何 JSON 输出）**；`reindex-lock` mtime = 10:10 **早于**本链跑批 10:28 ⇒ 卡死状态先于本环存在。`chatSend` 只在子进程 `exit` 事件 resolve ⇒ 永不 resolve ⇒ 渲染层永远没有 bot 气泡。**未修**（修复需动用户 sqlite 数据 + 删除，属红线与写集之外） |

> 归因隔离：C2 的 16 个 Workbench hunk 全落在拖拽处理器与标签/分组渲染区段，与文档预览链、聊天/网关链零交集；`electron/**` 逐字节未动。

---

## 五、C2 剩余口径（功能面已收官，4 条留给下一链）

1. **落点插入标记的位置断言口径未定**：现有断言只验「是 px 值 / 存在」（`tools/suites/phase95-e2e.cjs:2616`、`:2742`）；
   要补位置断言，须先定「**标签条内容坐标 vs 视口坐标**」的换算口径（`.wb-tabs` 可横向滚动，渲染侧已有 `toStripPos` 换算可复用）。
2. **达笔「被拖对象跟随指针」的 `deltaX` 档未取证**：ecclaw 现状 = 被拖者**不跟随指针**（自身 tx 恒为 0）；
   要 1:1 对齐须先在达笔 chunk 取原文铁证，**别照猜**。
3. **达笔 `--group-preview-left/right` 精确裁切区间未 1:1 还原**：达笔是组容器 `:before/:after` 的 inset，
   ecclaw 扁平渲染无组容器 ⇒ 降级为「插入缝细条」等价简化；达笔第三键 `c{id}`（徽标补偿位移）**未做**。
4. **竖排标签栏只有单标签档**：整组档在竖排不生效（沿用 C3 的 `!T` 早退）；要补须先取证达笔竖排整组让位口径。

---

## 六、下一链候选（来自 `docs/relay/stage-3-c2-l1-diff.md` §六，已在仓库 / 快照当场核对，非照抄上一链）

| 序 | 候选 | 证据状态 | 成本 |
|---|---|---|---|
| 1 | **C8** 证书警告插页 | 缺口已证到主进程级：达笔 chunk `browser-cert-warning-CWEeSF6X.js`（4,340 B，6 条 `ERR_CERT_*` 中文文案）+ 主进程 `certificate-error` 处理 + `CertExceptionStore` + 2 条 IPC（`browser-cert:proceed` / `browser-cert:goBack`）；ecclaw `grep -rni "cert" src/ electron/` = **0 命中** | 中高：需 app 级 `certificate-error` 处理 + 例外存储 + 自绘内部页 + **2 条新 IPC ⇒ 必跑全量 run184**；仍有 **5 条证据**待补（见 stage-3 §6.1） |
| 2 | **C9** 分离窗口 / 工具栏 | 缺口已证：达笔 `browser-detached-Bg-4f2HR.js`（2,111 B）+ `browser-toolbar-1Mkkxm0V.js`（780 B）+ `hostWindows()` 双窗；ecclaw `grep "new BrowserWindow" electron/` = **1**（`electron/main/index.ts:173`） | 高：新窗口生命周期 + 新 IPC ⇒ **必跑全量**；先补「分离窗口生命周期与数据同步口径」取证 |
| — | C1 达笔明文密码页 | 明文过桥 | **不做（安全红线）** |
| — | C4–C7 | phase142 / 122 / 121 / 141 已对齐 | 不重做 |
| — | C10 清理数据「已保存密码」 | `keytar|safeStorage|credential` = 0 命中，无密码管理器后端 | **不做（无后端）** |

---

## 七、链路偏离留痕

- **桌面端模型分配卡未获批**：本链 `CreateSession` 停在 `state=review / requiresReview=true`（只有草稿行 id，无真实 session id）⇒
  按接力协议 B2 **未编造 session id**、**未重复发起**（避免同阶段双派发）⇒ 控制器（session `88544396`）以
  **worker 子会话**派发 Stage 1 / 2 / 3（台账 sessions：`a23d7a0cb4c085ecc` / `a9cd23caad698f7ae` / `a069f2fb4ae822ce9`），
  台账 notes 已逐段留痕。
- **Stage 4 由控制器派发 worker 子会话执行**：本环写集只有文档 + 台账（无产品码）⇒ 按 B2 允许。
- **git**：全程仅本地 `git add <精确文件>` + `git commit`；**未 push / tag / stash / checkout / reset / clean**。

---

## 八、本链本地提交

| 提交 | 内容 |
|---|---|
| `68fca40` | docs(relay): next4 立项 + stage1 取证复核（C2 实时让位预览·三项裁定） |
| `fb78a50` | feat(workbench): phase152 C2 拖拽实时让位预览（单标签逐格 + 整组位移，契约零改动） |
| `c722899` | docs(relay): stage3 C2 验证与门禁（契约未变 + 受影响族 553/1/3 + 候选清单） |
| （本环） | docs(relay): stage4 C2 收尾与交接 —— **待控制器提交** |

---

## 九、非技术语言简述

这一轮把浏览器标签栏「拖动时让出位置」的效果做出来了：拖动一个标签时，中间的标签会实时让开一段，
落点处出现一道细线提示会插到哪里；拖动一个分组时，整组标签作为一个整体让位，不会散开；
松手之后所有标签立刻回到原位。整个改动只发生在界面表现层，没有改动程序对外公开的任何接口，
所以不必把全部一百多组老测试再跑一遍，只把受影响的五组界面测试重跑了一遍，并额外跑通了类型检查、打包
和一段独立的小逻辑自测（二十五项全过）。过程中冒出的两次红分别查明是「打开大体积文档时的等待时间不够长」
和「本机对话内核自己卡住没回答」，都与本次改动无关，已如实记录留给后续处理。
