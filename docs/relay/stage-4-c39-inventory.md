# C39 · 环 4 门禁全绿与收尾交接 —— 文档预览 PDF 中文能力（cmaps / standard_fonts）

> 链：`relay-chain-20261207-212150` · 环 `relay-04of04`（**末环**） · 会话 `165476b5-e745-4840-8e5f-202507f7a1f6` · 2026-12-08
> 前置：环 1 `docs/relay/stage-1-inventory.md`（缺口裁定）· 环 2 `docs/relay/stage-2-inventory.md`（实施）· 环 3 `docs/relay/stage-3-inventory.md`（断言与回归）。
> 旧同名产物（C38）已复制归档为 `docs/relay/stage-4-c38-inventory.md`（复制不删原件）；本文件覆盖 C38 版本。
> **结论先行：TARGET 行列出的全部门禁逐条实跑并记录真实数字 —— capture `.ps1` 215/0 · `.cjs` 231/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 27 · 9223 listeners 0；受影响套件 phase50 e2e 46 PASS / 0 FAIL / 0 SKIP。本环产品码零改动。**

---

## 1. 门禁实测数字（本条真跑，逐条）

| # | 门禁 | 命令 | 实测 | 阈值 | 判定 |
|---|---|---|---|---|---|
| 1 | capture 编码自测 `.ps1` | `node tools/relay-capture-encoding-selftest.ps1` | **215 / 0** | ≥215/0 | ✅ |
| 2 | capture 编码自测 `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | **231 / 0** | ≥231/0 | ✅ |
| 3 | fixture-guard 自测 | `node tools/fixture-guard.cjs --selftest` | **52 / 0** | 52/0 | ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **162 / 0** | ≥162/0 | ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | **185 / 0** | 185/0 | ✅ |
| 6 | 链装置守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | **46 / 46** | 46/46 | ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | **`action=ok checks=12`**（RC 0） | 12 | ✅ |
| 8 | 类型检查 | `pnpm typecheck` | **RC 0** | RC0 | ✅ |
| 9 | 构建 | `pnpm build` | **RC 0** | RC0 | ✅ |
| 10 | MCP 工具数 | phase50 e2e 既有断言「MCP 工具数仍 = 27」 | **27** | 恒 27 | ✅ |
| 11 | 9223 listeners | `netstat -ano` 过滤 `9223` + `LISTENING` | **0** | 0 | ✅ |
| 12 | 受影响套件 | `node tools/run-gui-suites.cjs phase50` | **46 PASS / 0 FAIL / 0 SKIP** | 不低于环 3 的 46/0 | ✅ |
| 13 | `ps-decode` 自测 | — | **未跑** | 不在 TARGET 门禁行 | ➖ 如实标注 |

补充：`pnpm typecheck` / `pnpm build` 在环 2 已通过，本环**复跑确认 RC0**，未改动产品码。

### 1.1 phase50 e2e 的真实运行证据

- 跑批器：`node tools/run-gui-suites.cjs phase50` ⇒ REAL 族**自起沙箱实例 @9238**（隔离 profile · 虚拟桌面）。
  **9223 全程未碰**（本次连都没连）。
- 日志：`C:/Temp/ecclaw-verify/runs/2026-12-07T17-52-43-054Z-395252/gui-phase50-e2e.log`
  汇总行：`phase50 e2e: 46/46 通过` / `断言合计：46 PASS / 0 FAIL / 0 SKIP`。
- 中文链路的真实输出（原文）：
  ```
  [*] PASS · C39 · 预定义 CMap 中文 PDF 抽出中文 · "[页面尺寸] A4 纵向(595×842pt) · 共 1 页\n[第 1 页]\n中文"
  [*] PASS · C39 · 非中文样本逐字不变（plain.pdf 基线） · "[页面尺寸] A4 纵向(595×842pt) · 共 3 页\n[第 1 页]\nPHASE4F PAGE ONE\n\n[第 2 页]\nPHASE4F PAGE TWO\n\n[第 3 页]\nPHASE4F PAGE THREE"
  ```
- 46 = 既有 39 条 + 环 3 新增 7 条，**既有断言一条未放宽、未删改**。

---

## 2. 首跑 3 红的根因与处置（**如实登记，不藏首跑**）

### 2.1 首跑结果

| 门禁 | 首跑 | 复跑 | 差异 |
|---|---|---|---|
| capture `.ps1` | **212 / 3** | 215 / 0 | 3 红 |
| capture `.cjs` | **222 / 9** | 231 / 0 | 9 红 |
| wiring-check | `action=fail code=prompt_command_missing`（RC 非 0） | `action=ok checks=12` | 判红 |

### 2.2 根因

3 红与 9 红**全部集中在 `E13` / `N1` 接线检查族**，不在 C39 的产品改动面上：

- `docs/relay/next-relay-prompt.txt`（**链脚手架文件，被 `.gitignore` 第 24 行 `docs/relay/next-relay-prompt*.txt` 排除，不入 git**）
  在上游环 3 把它改写成末环「THIS LINK」形态时，**删去了启动器 `completionRule` 行**
  （该行内含 `then start the next link with: node …/tools/relay-supervisor.cjs -- …`）。
- `tools/relay-wiring-check.cjs` 的 12 项检查里有 1 项要求「prompt 内嵌的起环命令 = descriptor `spawn_command` 经启动器渲染后的逐字结果」。
  该行被删 ⇒ 主检项报 `prompt_command_missing`，连带产生 3 条假红：
  `render_mismatch` / `supervisor_timeout_regression` / `supervisor_api_missing`。
- descriptor（`docs/relay/relay-runtime.json`）与 supervisor 源码本身**全部 12 项检查在补行前也只差这一条**，
  其余检查**本就全绿** ⇒ 与 C39 的产品改动（`electron/main/document-preview.ts`、`tools/suites/phase50-e2e.cjs`）**无关**。

独立佐证：把现文件补回该行另存为 `C:/Temp/c39-probe/prompt-with-marker.txt`，用 `relay-wiring-check.cjs --prompt <该文件>` 跑 ⇒ `action=ok checks=12`。
即「缺的只有那一行」。

### 2.3 处置（**照项目既有先例**，见 C38 链环 5）

项目先例：**C38 链环 5**（`docs/relay/stage-5-inventory.md` §2.1 与 README §5.187 第 6665 行）遇到**完全相同的签名**
（`.cjs` 222/9 · `.ps1` 212/3 · 同族假红），当时的处置是：
「在 prompt 末尾补回**逐字渲染后**的 `then start the next link with: node …/tools/relay-supervisor.cjs -- …` 一行，
并显式标注『wiring-check 契约用，末环**不执行**』；**未改任何门禁脚本、阈值或白名单**；该文件本就是链脚手架，未被执行」。

本环**照此执行**（PowerShell `[IO.File]::AppendAllText`，UTF-8 无 BOM、CR=0、LF）：

- 追加行 1（标注不执行）：
  `wiring-check contract line: rendered verbatim from docs/relay/relay-runtime.json spawn_command; final link does NOT execute it; it does not authorise a 5th link.`
- 追加行 2（descriptor `spawn_command` 经启动器规则渲染后的**逐字**结果）：
  `then start the next link with: node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock (the driver reads next_session_id from the ledger and hands the lock over before the new link starts).`
- 结果文件：**10766 bytes**，sha256 `4354A9213D8998FA8521AB06E891BE1EFB4EA39722D83A3E4841E6683FDB7779`，无 BOM、CR=0。
- 复跑三门禁 ⇒ **215/0 · 231/0 · `action=ok checks=12`** 全绿。

**未做**：未改 `tools/relay-capture-encoding-selftest.*` / `tools/relay-wiring-check.cjs` / `tools/relay-chain-guard.cjs`
任一字节；未改任何阈值、白名单或期望值；**未起第 5 环**（标注「不执行」，该行只是契约文本）；
`docs/relay/*.ps1` 一个字节未改。

---

## 3. 本环写集与实际改动

| 文件 | 动作 | 说明 |
|---|---|---|
| `docs/relay/stage-4-inventory.md` | **覆盖写** | 本文件（C38 旧件保留在 `stage-4-c38-inventory.md`） |
| `README.md` | 改 3 处 | 目录行 182→183（`§5.187`→`§5.188`）· 新增 `## 5.188` · §8 顶部新增「当前状态（2026-12-08 · C39）」 |
| `task.md` | 追加 | `## 第一百八十三阶段（2026-12-08 · 接力 C39 链 Stage 1–4 收官）` |
| `docs/relay/c39-stage4-append.json` | 已有，本环作为第一笔 patch 提交 | append_stage intent（id 4） |
| `docs/relay/c39-stage4-done.json` | **新建** | 第二笔 patch：stage_done=4 + bump + set_status=done + next_session_id="" + ledger_docs_append + notes_append |
| `docs/relay/next-relay-prompt.txt` | 追加 2 行（见 §2.3） | 链脚手架，gitignored，不入 git；未重写既有内容 |

**本环产品码零改动**：`electron/main/document-preview.ts`（环 2 已绿）与 `tools/suites/phase50-e2e.cjs`（环 3 已绿）
**一个字节未动**（`git diff --shortstat` 相对 HEAD 的这两处变化全部来自环 2 / 环 3，本环未再触碰）。

---

## 4. 台账与锁

- 闸门：`docs/relay/relay-ledger.ps1`（两笔 patch 全部经 `-DryRun` 校验后 `-Action commit` 提交，未手改台账一个字节）。
- **第一笔（计划为 `append_stage`）实际被闸门按设计拒绝**：上游环 3 收尾时已把 **stage 4 的声明**（id 4 / title
  `Stage 4: gates green and closing handover` / deliverable `docs/relay/stage-4-inventory.md` / 本链要求的 acceptance 逐字）
  追加进台账，`docs/relay.json` 的 `stages[3]` 早已存在且 `status=pending`。
  本环照计划先提交 `docs/relay/c39-stage4-append.json`（内容与要求逐字一致），闸门返回
  **`LEDGER_FAIL reason=append_stage_duplicate_id id=4`（exit 3）** ⇒ **未重复追加、未手改台账**。
  改用等价的 append-only 意图：**`docs/relay/c39-stage4-open.json`** =
  `sessions_append`（本环会话 id）+ `notes_append`（记录「stage 4 声明已在上游落地、重复 append 被拒」与门禁数字）。
  提交后：`LEDGER_COMMITED before=640D1EE3… after=AA085CD0… stages=4->4 sessions=3->4 notes=3->4`。
- **第二笔**：`docs/relay/c39-stage4-done.json` = `stage_done=4` + `bump_current_stage` + `set_status=done` +
  `next_session_id=""` + `ledger_docs_append`（本环写的文件）+ `notes_append`（门禁数字）。
  提交输出：`LEDGER_COMMITED before=AA085CD0… after=824DA23E… stages=4->4 sessions=4->4 notes=4->5 current_stage=4->5`，
  另见 `LEDGER_NEXT_SESSION_CLEARED before=165476b5-… after=(empty)`。
- 终态（`-Action status` 实测）：`status=done` · `current_stage=5`（> `max_stages=4` = **完成信号，不是故障**）·
  `stages=1:done,2:done,3:done,4:done`（`all_done=true` · `open_stages=0`）· `sessions=4` · `notes=5` ·
  `blocked_on=[]` · `next_session_id` 已清空。
- 锁：末环 `renew`（心跳 2026-12-08T01:59:31+08:00，TTL 1800s）后 `release` ⇒ `LOCK_RELEASED` ⇒ `LOCK_FREE`。
- **末环未起第 5 环、未跑 supervisor、未重写 prompt 正文**。

---

## 5. 诚实清单（本链全链口径）

- **未跑全量 L1**（基线沿用 C23 = **3202 PASS / 0 FAIL / 4 SKIP**）⇒ **不得宣称无回归**。
- `ps-decode` 自测**未跑**（不在 TARGET 门禁行）——如实标注为「未跑」，**不报任何数字**。
- 首跑 3 红 / 9 红**如实登记**在 §2，未隐藏。
- `standard_fonts` 的**文本缺口至今未被证明**（环 1 裁定）：本链只认「文本逐字不变」，不认 ink 数值
  （环 1 探针里 standard-font 的 ink 1875→1860 属字形替代差异，**不是修复**）。
- 链内**零 git 写**：`commit` / `push` / 活台账 `docs/relay.json` 的 move **全部是人工项，本环未做**。
- 零新增依赖（`pdfjs-dist@6.5.438` 随包自带 `cmaps/` 与 `standard_fonts/`）；MCP 工具数恒 **27**；
  IPC 契约未动；`electron-builder.yml` 未改（环 1 已证资源随包可达）。
- `docs/relay/*.ps1` / `AGENTS.md` / `CLAUDE.md` / `docs/relay/relay-runtime.json` / 画布面 / MCP 面 **一个字节未改**。
- 链前 5 个遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
  `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。
- **9223 全程未碰**（自起沙箱实例一律 9238+）。
- 真实淘宝/天猫、真实站点写操作、PSD/视频、全量 L1 属本链**非目标**，未做。

---

## 6. 交人工项（**本环只列不做**）

1. `git add`（**逐文件点名，禁 `git add -A` / `git add .`**）+ `git commit` + `git push`。
2. 活台账 `docs/relay.json` **move** 到 `docs/relay/ledger-moved-2026-12-08-phase183c39chain.json`
   （**是 move 不是 copy**，否则下一链 `start-relay.ps1` 会 exit 3）。
3. 本链新增/修改的仓内文件清单（供人工 `git add` 点名）：
   `docs/relay/stage-1-inventory.md` · `docs/relay/stage-2-inventory.md` · `docs/relay/stage-3-inventory.md` ·
   `docs/relay/stage-4-inventory.md` · `docs/relay/stage-{1,2,3,4}-c38-inventory.md` ·
   `docs/relay/c39-stage{1,2,3,4}-{append,done}.json` · `docs/plan-relay-next35.md` · `docs/relay.json` ·
   `electron/main/document-preview.ts` · `tools/suites/phase50-e2e.cjs` · `README.md` · `task.md`
   （`docs/relay/next-relay-prompt.txt` 被 `.gitignore` 排除，**不入 git**）。

---

## 7. 证据索引

- 环 1 探针：`C:/Temp/c39-probe/probe.mjs` · 报告 `C:/Temp/c39-probe/probe-report.json`
- 夹具生成：`C:/Temp/c39-probe/make-fixtures.mjs`（`cjk-cid.pdf` sha256 `2ea79cdaa2edb7ee06256b92dc6549b0509ad8e2b2e73970e77c478beacaffbf`）
- 环 2 探针：`C:/Temp/c39-probe/stage2-verify.mjs` · 报告 `STAGE2_VERIFY total=15 pass=15 fail=0`
- 环 3 探针：`C:/Temp/c39-probe/stage3-baseline.mjs` · 报告 `C:/Temp/c39-probe/stage3-baseline.json`（`allIdentical=true`）
- 接线佐证：`C:/Temp/c39-probe/prompt-with-marker.txt`（补回该行 ⇒ `action=ok checks=12`）
- 本环 GUI 日志：`C:/Temp/ecclaw-verify/runs/2026-12-07T17-52-43-054Z-395252/gui-phase50-e2e.log`
- 仓内夹具：`tools/fixtures/plain.pdf` · `cn.pdf` · `dummy.pdf` · `multipage.pdf`
- 链产物：`docs/relay/stage-{1,2,3}-inventory.md` · `docs/relay/stage-{1,2,3,4}-c38-inventory.md`
- 计划文：`docs/plan-relay-next35.md`

---

## QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
