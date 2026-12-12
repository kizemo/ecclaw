# C43 环 4 · 门禁全表与收尾交接（末环）

- 链 `relay-chain-20261209-090622` · 链标签 `[1209-0906]` · 环 `relay-04of04`（**末环**）· session `7046a009-61de-4234-a7d1-160516a39e23`
- 目标批次 `docs/plan-relay-next39.md`（C43）· 上游 = 环 3 产物 `docs/relay/stage-3-inventory.md` + 新基线 `docs/relay/l1-baseline-c43.md`（sha256 `b37f0cef…71d2` · run `C:/Temp/ecclaw-verify/runs/2026-12-09T06-43-26-051Z-81552`）
- **结论先行：门禁 8 绿 / 3 红。三红同属一类「provider 模型路由漂移 + 末环 prompt 无 completionRule」的既有装置漂移，不是 C43 环 1–3 的代码回归。红线禁止本环改 `docs/relay/relay-runtime.json` 与门禁断言，本环无法诚实闭环 ⇒ 台账如实写 `status=blocked`（不外推 done），交人工对齐。未起第 5 环、未跑全量 L1、零 git 写。**

---

## §1 门禁实测（本环真跑，逐条，串行隔离）

| # | 门禁 | 命令 | 期望 | 实测 | 判定 |
|---|---|---|---|---|---|
| 1 | capture 编码自测 `.ps1` | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | ≥215/0 | **210 / 5** | ❌ 漂移（§2-A/B） |
| 2 | capture 编码自测 `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | ≥231/0 | **219 / 12** | ❌ 漂移（§2-A/B） |
| 3 | fixture-guard 自测 | `node tools/fixture-guard.cjs --selftest` | 52/0 | **52 / 0** | ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | ≥162/0 | **162 / 0** | ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | 185/0 | **185 / 0** | ✅ |
| 6 | 链装置守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | **46 / 46** | ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | `ok checks=12` | **`fail code=prompt_command_missing`**（exit 1） | ❌ 漂移（§2-B） |
| 8 | 类型检查 | `pnpm typecheck` | RC0 | **RC 0** | ✅ |
| 9 | 构建 | `pnpm build` | RC0 | **RC 0**（main 403ms / preload 56ms / renderer 996ms） | ✅ |
| 10 | MCP 工具数 | `grep -c "name: '" resources/mcp/host-server.mjs` | 恒 27 | **27** | ✅ |
| 11 | 跑批后端口残留 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | 0 | **0** | ✅ |

- 门禁全程串行跑，未并发；8 绿 3 红。

---

## §2 三红根因（两条，均可机读复现）

### A. 门禁断言钉死 `-Model auto`，权威 spawn_command 已两次换 token

| 证据 | 值 |
|---|---|
| 权威工作树 `docs/relay/relay-runtime.json` `spawn_command` | `… -Runtime cc-haha -Model deepseek-v4.1-flash-1017 -PromptFile …`（未提交改动） |
| `git show HEAD:docs/relay/relay-runtime.json` | `… -Model MiniMax-M3.1-Flash …` |
| `tools/relay-capture-encoding-selftest.ps1:1157,1162` | 期望字面量硬编码 `-Model auto` |
| `tools/relay-capture-encoding-selftest.cjs:779,803,811` | 期望字面量硬编码 `-Model auto` |

- `auto` 属百炼模型表；headless sidecar 只认当前激活 provider 的真实 id（`auto` ⇒ API Error 400 unknown model，见项目记忆 `ecclaw_relay_model_routing.md`）。2026-12-09 两次 provider 切换把 runtime / prompt / 起环命令同步了，**门禁自测的期望字面量未同步**。
- 因此 `.ps1` 的 M1×2、`.cjs` 的 E12×3 恒红；`.cjs` E1×3 是 PS 自测汇总的连带红。
- **不是 C43 环 1–3 回归**：本轮零改 `tools/`、零改 runtime.json、零改套件（环 2 的 10 套改写已在环 3 全绿基线中验证）。

### B. 末环 prompt 无 completionRule ⇒ 接线检查族假红

- `docs/relay/next-relay-prompt.txt` 全文 **0 处** `then start the next link with: ` 标记（`grep` 实测），故 `relay-wiring-check.cjs` 的 `prompt_command` 检查返回 `prompt_command_missing`（exit 1），连带 `.ps1` N1×3、`.cjs` E13×6。
- 该 prompt 是链启动期生成的、被 `.gitignore` 排除的产物；本末环不再起第 5 环，故 completionRule 对本链无执行意义。
- **既有先例**：README §8 C38 段（同文件 :6758）记录过同一假红族，处置 = **补回该行并标注「不执行」后全绿，未改阈值**。本环未改该 prompt：终态已由 §2-A 决定为 blocked，补行不能把门禁翻绿（A 类仍红），且避免在历史 prompt 里留下会再起环的指令。

### C. 为什么本环不自行修复

- 改 `docs/relay/relay-runtime.json`：链红线明令禁止（且 `auto` 已被实测 400 拒绝，回退不可行）。
- 改 capture 自测的期望字面量/取值方式：属**门禁脚本断言**变更。`RELAY-ADAPTATION.md` §6 与 `AGENTS.md` 把门禁脚本阈值/白名单类改动列为**人工验收点**；本环无权替人决定「断言钉当前 provider id 还是改为从 descriptor 动态取」。
- 故按家规：门禁红且不能诚实闭环 ⇒ `status=blocked`，**不伪造全绿**。

---

## §3 本链已交付（环 1–3，实测，非本环改动）

- **环 1** 取证：仓外引用 10 套、4 个不可复现文件（M1–M4）、67 条绑外断言逐条裁定；产物 `stage-1-inventory.md`（C42 原件归档 `stage-1-c42-inventory.md`）。
- **环 2** 实施：`tools/fixtures/` 下 4 个带 `synthetic` 标识的合成夹具 + 4 个可重跑生成器（自检不过 exit 1）；`tools/lib/suite-paths.cjs` 单一 FIXTURES 根；23 处仓外路径改写、57 条断言等价重钉（47 A 类仅改标签、10 B 类字面量等价替换）；未删、未放宽任何断言；零新增依赖。
- **环 3** 验收：独占全量 L1 **110 套 / PASS=3418 / FAIL=0 / SKIP=5**，**ENV_MISS 豁免 10 → 0（零残余）**，10 套 65 → 216（+151），算术闭合 `3268−65+216−1=3418`；新基线 `docs/relay/l1-baseline-c43.md`（sha256 `b37f0cef…71d2`，run `…/2026-12-09T06-43-26-051Z-81552`）。run1–run5 历史（含 run3 持久白名单污染与还原）见 stage-3 inventory §5。
- 本环**未重跑全量 L1**（无门禁失败指向 L1；沿环 3 基线）。

---

## §4 本环写集

| 路径 | 动作 |
|---|---|
| `docs/relay/stage-4-inventory.md` | 覆盖写（本件；C42 同名件已归档为 `stage-4-c42-inventory.md`，未删） |
| `README.md` | 目录行 185→186 个阶段 · 新增 `## 5.191` · §8 顶部新增「当前状态（2026-12-09 · C43）」 |
| `task.md` | 追加「第一百八十六阶段」 |
| `docs/relay/c43-stage4-append.json` / `c43-stage4-done.json` | 台账两笔 patch（经闸门提交） |

**未改**：`electron/**` · `src/**` · `resources/**` · `tools/**` · `docs/relay/*.ps1` · `docs/relay/relay-runtime.json` · `AGENTS.md` · `CLAUDE.md` · 4 个夹具/4 个生成器/10 个改写套件；未做任何 git 写；未起第 5 环。

---

## §5 台账与锁

- 两笔 patch 全程经 `docs/relay/relay-ledger.ps1` 闸门（先 `-DryRun` 再 `-Action commit`，CAS sha 逐笔衔接），未手改台账。
- 终态：`status=blocked` · stage 4 `done`（本环工作完成）· 其余 1–3 `done` · `blocked_on` 载 §2-A/B 两项 · `next_session_id=""`。
- 链锁 `relay-lock.ps1 -Action release` 交还 FREE。

---

## §6 交人工（本链只列不做）

### 6.1 解锁终态（门禁三红）

1. 把 `tools/relay-capture-encoding-selftest.ps1:1157,1162` 与 `.cjs:779,803,811` 的期望模型字面量对齐当前权威 `spawn_command`（现为 `deepseek-v4.1-flash-1017`），或改为从 descriptor 读取该 token（属门禁断言变更，须人工裁决）。
2. 按 C38 先例（README §8 :6758）在 `docs/relay/next-relay-prompt.txt` 补回 `then start the next link with: <rendered spawn_command> (the driver reads …)` 行并标注**不执行**。
3. 复跑三门禁至 `capture .ps1 ≥215/0` · `.cjs ≥231/0` · `wiring-check ok checks=12`，再以台账闸门把 `status` blocked→done（终态翻转属人工）。

### 6.2 git 收尾（逐文件点名，禁 `git add -A` / `git add .`；二进制夹具逐个点名）

- 合成夹具（二进制，逐个点名）：`tools/fixtures/phase57/synthetic-v04-qa-report.docx` · `tools/fixtures/phase57/synthetic-v05-sales-diagnosis.docx` · `tools/fixtures/phase64/synthetic-spirit-x3.pptx` · `tools/fixtures/phase67/synthetic-ckeditor-pfo-sample.docx`
- 生成器（4）：`tools/fixtures/make-synthetic-v04-qa-report.cjs` · `make-synthetic-v05-sales-diagnosis.cjs` · `make-synthetic-spirit-x3.cjs` · `make-synthetic-ckeditor-pfo-sample.cjs`
- 套件（10）：`tools/suites/phase{57,58,60,61,62,63,64,65,66,67}-e2e.cjs`
- 工具：`tools/lib/suite-paths.cjs`
- 文档：`docs/plan-relay-next39.md` · `docs/relay/stage-{1,2,3,4}-inventory.md` · `docs/relay/stage-{1,2,3,4}-c42-inventory.md`（归档）· `docs/relay/l1-baseline-c43.md` · `README.md` · `task.md`
- 台账：`docs/relay/c43-stage*-*.json` · `docs/relay.json`（move 前终态）
- **5 个链前遗留 untracked 不提交也不删**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）。
- 随后 `git commit` + `git push`（链环不做）。

### 6.3 活台账 move 腾位

- `docs/relay.json` → 建议 `docs/relay/ledger-moved-2026-12-09-phase186c43chain.json`（**move 不是 copy**，否则下一链 `start-relay.ps1` exit 3）。

### 6.4 仍开放（本链写集外，继续登记）

- `AGENTS.md:63` 三表→四表口径滞后（补丁文本见 plan §7.1；AGENTS.md = 家规源，链环无权改）。
- R-01 UI-ready fail-closed 故障注入验证（plan §7.2）。
- 仓外仍在盘的真实档引用清单（plan §7.3；本链只登记不改，业务/客户文档一律不入仓）。

---

## §7 QUOTA RULING（逐字随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---

## §8 诚实声明

- 本件所有门禁数字均为本环终端实测，无推导、无占位、无伪造。
- 环 3 的 L1 绿基线属实（110/3418/0/5、豁免 0），但**门禁三红阻塞链终态** ⇒ 链记 `blocked` 而非 `done`，不把未全绿写成全绿。
- 链内零 git 写；零新增依赖；MCP 恒 27；9223 全程未碰（仅只读探测，结果 0）；`docs/relay/*.ps1` / `relay-runtime.json` / `AGENTS.md` / `CLAUDE.md` 一字未改；环 4 未重跑 110 套全量。

---

## §9 2026-12-11 收尾（blocked → done，人工监督会话）

- **F3（doctor 终态豁免）**：`docs/relay/relay-ledger.ps1` 的 doctor 增加 `$terminal` 判据 —— `current_stage > max_stages` 且全部 stage `done` 且 `status ∈ {done, blocked}` 时视为终态，不再报 `beyond_stage_cap` / `stage_missing`，不再 exit 3。
- **F6（末环 completionRule 假红）**：按 C38 先例，在 `docs/relay/next-relay-prompt.txt` 末尾补回一行 completionRule，并明确标注「final link - NOT EXECUTED；链已完成、无第五环」。未改 `relay-wiring-check.cjs` 阈值或判定逻辑。
- **F7（模型 id 单一真源）**：`tools/relay-capture-encoding-selftest.ps1` 与 `.cjs` 的期望模型字面量不再硬编码 `-Model auto`，改为从 `docs/relay/relay-runtime.json` 的 `spawn_command` 读取 `-Model` token；其余命令形态仍逐字节钉住。检查总数不变（`.ps1` 215、`.cjs` 231）。
- **门禁复跑（2026-12-11，串行）**：capture `.ps1` **215/0** · capture `.cjs` **231/0** · `relay-wiring-check` **`action=ok checks=12`** · `fixture-guard` **52/0** · `run-gui-suites-selftest` **162/0** · `regress-diff-selftest` **185/0** · `relay-chain-guard --selftest` **46/46** · `pnpm typecheck` **RC0** · `pnpm build` **RC0** · MCP **27** · 9223 listeners **0** · doctor **`ok findings=0`**。
- **台账**：经 `relay-ledger.ps1` 闸门提交 `docs/relay/c43-closeout-done.json`（CAS `4F19057E…D55` → `9DFC1A4B…4AE`）：`status=blocked → done`、`next_session_id` 清空、notes +1。`blocked_on` 两条历史项保留（append-only，不再阻塞终态）。`current_stage=5 > max_stages=4` = 完成信号。链锁 `LOCK_FREE`。
- **仍待人工**：逐文件点名 `git add`（禁 `-A` / `.`；二进制夹具逐个点名）+ `git commit` + `git push`；活台账 `docs/relay.json` move 腾位（move 不是 copy）。仍开放：`AGENTS.md:63` 四表口径滞后 · R-01 UI-ready fail-closed 故障注入 · 仓外仍在盘真实档引用清单（plan §7.3）。