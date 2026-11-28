# ecclaw 接力链计划（下一链 · 2026-11-29 起）· C2 拖拽「实时让位」预览

> 承接：上一链（`docs/plan-relay-next3.md`，4 环，C3 单成员组拖成员=拖整组）已于 2026-11-28 收官 `status=done`
> （stage1 取证 → stage2 实施「第一百五十一阶段」→ stage3 验证 → stage4 收尾）。
> 终版交接：`handoff-ecclaw-phase151-final-2026-11-28.md`；候选清单：`docs/relay/stage-3-c3-l1-diff.md` §六。
> 基线：L1 = **run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）**。
> 起链：先归档旧台账（`docs\relay\ledger-archive-2026-11-29-phase151chain.json`），
> 再执行
> `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "C2 拖拽实时让位预览" -MaxStages 4 -PlanDoc docs\plan-relay-next4.md`
> （`status=running` 只接受人起）。

## 目标确认（B33）

- 2026-11-29 用户在本项目会话内指令：「请继续任务」——承接上一链终版交接与候选清单第 1 项。
- 目标句（**本链唯一目标**）：**在标签条拖拽过程中实现达笔同款「实时让位」预览** —— 拖动标签/整组时，
  其余标签（或整组）即时让位、并给出目标位置高亮，**优先不改 IPC 契约**。
- 目标明确（做什么已定）、具体口径（做哪几档、让位算法、是否含整组预览）**由 Stage 1 取证裁定后写死**，
  沿用本链一贯做法 ⇒ **起链前不再发问**。

## 候选铁证（达笔原文，本链 Stage 1 需重新复核，偏移量不可跨阶段沿用）

探针源（2026-11-17 快照）：`C:/Temp/ecclaw-verify/asar/dist/renderer/assets/mermaid-GHXKKRXX-BVo0TXde.js`
（达笔工作台真身在渲染层 chunk，不是 `browser-*`）。

- Stage 3 实测缺口：达笔 chunk 在 **@1189738 / @1189771** 处写 `--group-preview-left` / `--group-preview-right`
  内联变量（整组预览的让位边界）；ecclaw `grep -r "group-preview" src/` = **0 命中**（无任何实时让位预览）。
- 达笔还有**单标签逐格让位**（拖动时其余标签实时位移）+ 目标位置高亮。
- ecclaw 现状：`src/views/Workbench.tsx` 拖拽四通道（C3 已实现第二入口）**只有拖拽态样式，无让位动画/预览**。

## 全局纪律（沿用上一链，未变）

1. **探针先行**：选题先在达笔 asar 快照取证，结论写进本链阶段文档；无铁证不开工。
2. **不跑真站套件**：phase3s / phase3q 全程不跑。
3. **回归分级**：L0 = 受影响族套件；L1 = 全量（**改了 IPC 契约就必须跑**）。契约未变 → 不跑 L1，沿用基线并在证据里写明理由。
4. **计数坑**：断言计数按套件输出的 PASS/FAIL/SKIP 三元组读；新增断言**并入已有相关套件**，不新建套件文件。
5. **禁 `git add -A` / `git add .`**：逐个点名 `git add <file>`；禁 push / tag / stash / checkout / reset / clean。
6. **删文件须逐个点名**，先复述影响清单等用户 yes。
7. **中间产物只落 `C:\Temp\`**（`C:/Temp/ecclaw-verify/`）。
8. **写文档/代码走 UTF-8 无 BOM + LF**（README.md / task.md / docs/*.md）；PS5.1 读 UTF-8 用 `[System.IO.File]::ReadAllText`。
9. **交接件**：里程碑完成即写 `handoff-<topic>-<date>.md`；接力 prompt **会话内直出、不落盘**（AGENTS.md「文档分工」）。
10. **台账**：只经 `docs/relay/relay-ledger.ps1` 两段式写回（CAS + 只追加），**严禁手改**。
11. **GPU/图形与 GUI 套件**：一律 `ECCLAW_SANDBOX=1` + 独立虚拟桌面（铁律 15），OS 级断言记 SKIP。
12. **本链产物命名**：`docs/relay/stage-<N>-c2-*.md`（stage-1-c2-inventory / stage-2-c2-implementation /
    stage-3-c2-l1-diff / stage-4-c2-closeout）——**勿覆盖上一链的** `stage-1-inventory.md` /
    `stage-2-implementation.md` / `stage-3-l1-diff.md`，也勿覆盖本项目历史任何 `stage-*-c3-*.md`。
13. **子会话落点**：子会话可能被 harness 放进 `.claude/worktrees/desktop-main-<sid>` →
    **所有写入 / 台账 / 锁 / 提交一律以主仓 `F:\soft\00selfmade\ecclaw` 绝对路径为准**，不在 worktree 里提交。
14. **禁止事项**：`git add -A`、push / tag / stash / checkout / reset / clean、新建套件文件、改产品让断言变绿、
    真站 phase3s/phase3q、改门禁阈值。
15. **派发口径（上一链实证，新增）**：桌面端 `CreateSession` 连续两链停在 `state=review`（无真实 session id）⇒
    **控制器直接以 worker 子会话派发**（一次把简报 + 单一写集说全），**不重复发起 CreateSession**
    （避免同阶段双派发）；偏离原因逐段写进台账 notes 与本链产物文档。

---

## Stage 1 · 取证复核与范围裁定（不写产品码）

**要复核的三份铁证（缺一不开工）**：

1. **达笔实时让位原文**：重新探针当前 asar 快照（chunk 名 / 字节长度 / 偏移量**当场重取**，不沿用上一链数值），
   定位让位变量的写入点与调用点，抄出**逐字原文**（至少覆盖：让位边界的计算、变量写在哪、
   单标签让位与整组让位是否同一机制）。
2. **精确含义**：
   - `--group-preview-left/right`（或等价变量）表达的是「让位后的目标区间」还是「拖拽预览框」？
   - 单标签让位是「逐格 translate」还是「整体位移」？让位时机是 pointermove 实时还是节流/动画过渡？
   - 预览是否只在**拖拽中**出现（`dragSuppressRef` / `dragging` 态）？pinned 是否参与让位？
   （含义若与上述推断不符 → 裁定随之调整，并在文档里写明「达笔实际语义」。）
3. **ecclaw 现状复核**：`src/views/Workbench.tsx` 四条拖拽通道 + `src/styles.css` 现有拖拽态样式
   （是否有可复用的位移/过渡机制）；`src/lib/tab-groups.ts` 是否已有可复用的槽位计算。

**语义差异（必须写清，避免实现时踩错通道）**：

| 通道 | 触发 | 落点语义 | 标签归属是否变 | 本链是否加预览 |
|---|---|---|---|---|
| 第三通道（既有） | 拖**多成员**组的成员标签 | 入组 / 移出分组 / 同桶重排 | 会变 | 待裁定（单标签让位） |
| 第四通道（既有·徽标） | 拖分组徽标 | 整组挪位（顶层槽位 after-anchor） | 不变 | 待裁定（整组让位） |
| 第四通道（既有·成员） | 拖**单成员组**的成员标签 | 整组挪位 | 不变 | 待裁定（整组让位） |

**交付**：`docs/relay/stage-1-c2-inventory.md`（铁证原文 + 偏移 + 字节数 + 三项裁定 + Stage 2 的确切范围与写集）。

**门禁**：产品码零改动；`pnpm typecheck` / `pnpm build` 退出 0；L1 不跑（沿用 run183 基线，理由写死）。

---

## Stage 2 · 实施（范围以 Stage 1 裁定为准）

**预期范围（以 Stage 1 为准）**：

- **渲染侧**（`src/views/Workbench.tsx`）：拖拽过程中按 Stage 1 裁定的算法算让位目标，写入状态并在
  pointermove 时更新；**不新增第四条通道**，只在既有通道上加「预览态」。
- **样式侧**：让位位移/过渡的落点（可能涉及 `src/styles.css` 的 CSS 变量或 transition，**具体写集由 Stage 1 定**）。
- **纯函数**（如需要，落 `src/lib/tab-groups.ts`）：把「让位计算」抽成纯函数 ⇒ 可 node 秒级自测。
- **不改 IPC 契约**：预览是纯渲染侧 ⇒ 契约不变 ⇒ 不触发全量 L1。
  **若 Stage 1 裁定必须动 `electron/` ⇒ 本链必须跑全量 run184 并与 run183 逐套对拍。**

**写集**：`src/views/Workbench.tsx` ／ `src/styles.css`（若 Stage 1 判定需要）／ `src/lib/tab-groups.ts`（若需要纯函数）／
`tools/suites/phase95-e2e.cjs`（新增断言**并入**该套件，**不新建套件文件**）。

**门禁**：`pnpm typecheck` 0 / `pnpm build` 0 / 纯函数自测 PASS / `phase95-e2e` 绿 /
受影响族（`phase96` / `phase97` / `phase98` / `phase81`）绿 / **契约未变 ⇒ 不跑全量 L1（理由写进证据）**。

---

## Stage 3 · 验证与门禁（契约复核 + 候选再评估）

- **契约扫描**：`git status --short -- electron`（`electron/` 下零**已跟踪**改动 = 契约未变；
  `electron\shared\clear-data.js`、`electron\shared\types.js` 是历史遗留 untracked，**不算改动**）。
- 复跑 typecheck / build / 纯函数自测 / 受影响族五套（读产物行，不认 `$LASTEXITCODE`）。
- **L1 决策**：契约未变 ⇒ 沿用 run183 = 3076/0/3 并写明理由；契约若变 ⇒ **必须跑全量 run184** 并逐套对拍（零新红为硬判据）。
- **下一候选再评估**（给下一链的短清单）：
  - **C8** `browser-cert-warning-*.js`（证书警告）——缺口已证，需再补一层证据；
  - **C9** `browser-detached-*.js` · `browser-toolbar-*.js` ——**会动契约 ⇒ 必跑全量**，先取证；
  - C1 达笔明文密码页 = 安全红线（不做）；C4–C7 已对齐，不重做；C10 无后端，不做；
  - C2 若本链做完后仍有缺口，列出剩余口径（下一链继续收口）。

**交付**：`docs/relay/stage-3-c2-l1-diff.md`（门禁表 + L1 决策理由 + 候选清单）。

---

## Stage 4 · 收尾与交接

- 汇总证据 → `handoff-ecclaw-phase<NN>-final-<date>.md` → README §5.x + task.md 阶段节；
- 台账 `status=done`（只经 `docs/relay/relay-ledger.ps1`，两段式 CAS）；
- **current_stage 口径**：本链 4 个 Stage 全落在 `max_stages=4` 内 → 终态 `current_stage=5 > max_stages=4`。

## 人工验收点（命中即停链写 blocked，不自接力）

git push / tag / stash / checkout / reset --hard / clean；发布 / 部署 / 分发产物；
删除或覆盖用户数据；付费 / 配额 / 账号 / 权限；改用户级 hook / provider 配置；改门禁脚本阈值与白名单；
与其它会话的写集冲突。**例外（已裁决 2026-11-27）**：允许本机 `git add <精确文件>` + `git commit`
（Conventional Commits，禁 `-A`）；推送仍属人工验收点。

## 停链条件

全部验收判据成立且门禁绿 → `status=done`；命中人工验收点 → `status=blocked`（写明缺什么）；
`current_stage > max_stages` 且 stages 全 done → `status=done`；同一验收连续两次失败 → `status=blocked`；
连续两阶段超出工具调用预算（单环 > 40 次）→ `status=blocked`。
