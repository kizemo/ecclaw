# C22 · Stage 3 —— 实测对拍（全量 L1 新基线 + 门禁自测 + 红线复核）

> 链 `relay-chain-20261203-200456` · 标签 `[1203-2004]` · 环 3/4（relay-03of04）· session `6e40f767-54cc-480f-a155-71044dbd3c7e` · 2026-12-03 23:0x 起
> 本环仓内改动仅三类：本产物 + C21 同名产物归档副本 `stage-3-c21-inventory.md`（23662 B，环 3 首次尝试覆盖前已归档，复制不删原件）+ 台账 patch `docs/relay/c22-stage3-*.json`。跑批日志落仓外 `C:/Temp/ecclaw-verify/c22-stage3c/`。无 git 写。**本环零套件/零产品码/零跑批器/零差分器改动**（纯测量环）。
> 台账起点核验：`status=running`、`current_stage=3`、`max_stages=4`、本环条目由 `c22-stage3-append.json` 自宣。锁 `adopt` 自 23:00:26 起 holder=本环，23:02 / 23:0x 多次 `LOCK_RENEWED`。
> **重启记录**：环 3 首次尝试（session `aa6bdc7d`）在全量 L1 跑到 phase93-r2 时死亡，半程 L1 不可复用；随后两次 respawn（`35fb0fb2` 遭 429、`6e40f767` 本环）见台账 notes。本产物四类测量全部由本环重新实测，未引用死环半程结果。

## 1. 门禁自测（先于夹具，本环重跑非引用上游）

| 命令 | 结果 | 期望 | 判定 |
|---|---|---|---|
| `node tools/run-gui-suites-selftest.cjs` | **PASS 142 / FAIL 0** | 142/0 | ✅ 逐字不变 |
| `node tools/regress-diff-selftest.cjs` | **PASS 72 / FAIL 0** | 72/0 | ✅ 逐字不变 |

日志：`C:/Temp/ecclaw-verify/c22-stage3c-runner-selftest.log`、`c22-stage3c-differ-selftest.log`（本环 23:0x）。
纪律：自测跑在夹具之前（自测 T17④ 会杀在位 8898 夹具，跑批器 preflight 随后自起新夹具）。实测前 8897/8898 有上一轮存活夹具（pid 222288/247552，22:09 起），自测后由跑批器 preflight 重新校验世代。

## 2. 编译门禁（作数记录）

| 命令 | RC | 备注 |
|---|---|---|
| `pnpm typecheck` | **0** | `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit` 无报错 |
| `pnpm build` | **0** | `✓ built in 214ms` |

日志：`c22-stage3c-typecheck.log`、`c22-stage3c-build.log`（本环 23:0x）。套件是 `.cjs` 不入编译面，结果与「预期不受影响」一致。

## 3. 红线复核

- **产品码零改动**：`git status --porcelain` 实测——修改件仅 `tools/suites/poll-subscribe-e2e.cjs`（环 2 声明写集）+ `docs/relay/stage-{1,2}-inventory.md`（环 1/2 产物）；`electron/** src/** resources/**` 零触碰。链外 5 个 untracked 文件（`electron/shared/{clear-data,types}.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）mtime 实测 = 11-18 ~ 11-25，**均为链前遗留**，与本链无因果。
- **MCP 工具数恒 27**：`resources/mcp/host-server.mjs` 中 `name: 'ecclaw_` 计数 = **27**（grep 实测，产品码零改动的直接结果）。
- **零新增依赖**：`package.json` / `pnpm-lock.yaml` 均不在 git status 修改清单中。
- **无 git 写**：本环未执行任何 commit/push/tag/stash/checkout。

## 4. 全量 L1（触发条件成立：环 2 改了套件且其 3 红消除）

命令：`ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c22-stage3/l1 node tools/run-gui-suites.cjs`（无参 = 全量轮，跑批器 preflight 自起夹具与沙箱实例，真实 profile）。

### 4.1 实测结果（`gui-summary.txt` 原文）

- **107 套全部跑完**（`缺段: 0`、`ZERO: 0`）：**3196 PASS / 6 FAIL / 4 SKIP**，**3 个套件有红**。
- 红点套件：`phase3r-e2e` 30/1、`poll-subscribe-e2e` 6/1、`whitelist-e2e` 1/4。
- 豁免：**10 个套件 rc≠0 但不计红**（`class=ENV_MISS`，仓外夹具缺失）；`SKIP_HEAVY: 0`。
- SKIP 明细：phase89 1、phase95 2、phase96 1 = 4。

### 4.2 基线口径（实测，不虚报）

| 口径 | 值 | 说明 |
|---|---|---|
| 本机本轮全量 | **3196 / 6 / 4**（107 套） | 含 10 套 ENV_MISS 豁免 |
| 扣除环境差异的可比口径 | **≈3266 / 6 / 4** | 7 套仓外夹具缺失共少 70 条 PASS（§5），补回后与 run191 可比 |
| 相对 run191（3263/8/5） | PASS −67、FAIL −2、SKIP −1 | FAIL −2 = poll-subscribe P1/P2 自愈；PASS −70+ 由 ENV_MISS 完全解释 |
| 预测 3266/5/5 | **未达成，但差距全部归因** | poll-subscribe P3 复红 1 条（§6.3），产品既存红 5 条不变 |

**基线句**：C22 后可复现口径 = 产品既存红 5 条（phase3r 1 + whitelist 4）不变；poll-subscribe 3 红 → 1 红（P1/P2 已消除）；机器环境补齐仓外夹具时全量约 3266/6/4，当前机器状态实测 3196/6/4。不把 ENV_MISS 少跑的断言算成“通过”，也不把 P3 复红说成“全绿”。

## 5. 差分器对拍（基线 = C13 run191 全量 L1：3263 PASS / 8 FAIL / 5 SKIP）

命令：`node tools/regress-diff.cjs C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt C:/Temp/ecclaw-verify/c22-stage3c/l1/gui-summary.txt --logs=C:/Temp/ecclaw-verify/c22-stage3c/l1 --prev-logs=C:/Temp/ecclaw-verify/c13-stage3-logs --json=C:/Temp/ecclaw-verify/c22-stage3c/regress-diff.json`（RC=0）。

| 字段 | 值 | 解读 |
|---|---|---|
| 套件数 | 107 / 107 | 全量，无漏跑 |
| 原始 | 3196/6（上轮 3263/8） | §4 |
| **新增红点** | **0 项** | 无新增红 |
| 必须单跑复核 | 7 项（phase57/58/60/61/62/63/67） | **全部 class=ENV_MISS**，Pass 少 3–18 条；仓外夹具实测缺失（§6.4），非回归 |
| 红点自愈 | poll-subscribe 4/3 → 6/1（**2 红点自愈**） | P1/P2 加固生效 |
| 同名同数既有噪声 | phase3r 30/1、whitelist 1/4 | 产品既存红，未变 |
| 日志来源 | 107/107 命中候选序，无歧义 | — |
| scope | 全量（selected=107，ran=107） | — |

## 6. 红点归因（不静默接受）

1. **phase3r 1 红（产品真缺陷 · 缺陷卡 A · 交人工）**：`C2 summary total=2306 vs 回放单类=2000`。随真实 profile 事件持续增长（2029 → 2234 → 2306），与夹具无关；口径差 = summary 不设上限 vs replay 上限 2000，>2000 后永不相等。产品码零改动，未改断言（改 `min(total,2000)` = 放宽，禁止）。卡片全文见 `stage-2-inventory.md §4`。
2. **whitelist 4 红（产品真缺陷疑似 · 缺陷卡 B · 交人工）**：`1 PASS / 4 FAIL` 逐条与 run191 / C17 / C22-R1 相同——票据 `final=undefined`、计数 23→23 冻结、白名单 `[]`、二次点击仍 `pending`。同族 `agent-guard-e2e` 本轮绿（7/0）⇒ 非卡片全局失效；断言如实反映产品状态，未加固、未放宽。卡片全文见 `stage-2-inventory.md §5`。
3. **poll-subscribe P3 复红 1 条（套件脆弱断言 · 环境时序，非产品泄漏）**：满负载全量 L1 下 `watch_stop 后不再产出新事件` → `残留 10 条，null=false`。铁证链：
   - e1/e2/e3 取到的是**陈旧积压**（seq 910005/910006/910007，`at` = 23:18:16–18），而 [5] 界面已显示当前尾部 #910035–910038（23:29:08–09）——`afterSeq=0` 从全局流最旧保留事件起取样；
   - 排干从 `e3.seq`（910007）起、上限 10 条，在到达 stop 时尾部（>910038）之前就被 10 条**停机前**积压事件耗尽（9 条在飞 observe + 1 条其它），因此 `null=false` **不包含任何“停后仍产出”的信息**；
   - 陈旧积压来源 = 死环遗留夹具自 22:09 起持续产出 + 全量跑批拉长 UI 段；C19 与 stage-2 三轮绿（R2/R3/R4）已证 `watch_stop` 无泄漏。
   - 结论：**环境时序 / 套件锚点脆弱**，不是产品缺陷；本环零改动授权，未改套件。后续链候选：排干锚点改为“stop 时刻活尾”或放宽有界预算（须另立写集，本环不动）。
4. **7 项 mustRecheck（ENV_MISS · 非回归）**：`F:\soft\v0.4-话术质检报告-2026-07-06.docx` 与 `F:\soft\02office\rime\weasel\deps\boost_1_84_0\libs\spirit\doc\x3\cppnow_2013\Inside Spirit X3.pptx` 经 `Test-Path` 实测均为 `False`；PASS 减少 70 条与缺失夹具一一对应，FAIL 未增。补齐外部文件后可复现 run191 断言数。
5. **C17 五条 agent-guard cardSeen 族**：本轮 `agent-guard-e2e` 7/0 绿，与环 1「环境时序瞬时」裁定一致，维持观察项，无动作。

## 7. 越界与纪律核对（本环）

- **本环仓内改动**：仅 `docs/relay/stage-3-inventory.md` + 台账 patch `docs/relay/c22-stage3-*.json`。`tools/suites/**`、`tools/run-gui-suites.cjs`、`tools/regress-diff*.cjs`、`electron/**`、`src/**`、`resources/**`、`.ps1` **零改动**（纯测量环）。
- **产品码零改动**：`git status --porcelain` 跟踪修改件仅 `tools/suites/poll-subscribe-e2e.cjs`（环 2 声明写集）+ `docs/relay/stage-{1,2,3}-inventory.md`；产品三目录零触碰。
- **MCP 恒 27**：`grep -c "name: 'ecclaw_" resources/mcp/host-server.mjs` = **27**。
- **零新增依赖**：`package.json` / `pnpm-lock.yaml` 无改动。
- **无 git 写**：未执行 commit/push/tag/stash/checkout。
- **跑批纪律**：自测先于夹具；GUI 全量走跑批器 preflight 沙箱；9223 全程未触碰；端口判定用 TCP connect。日志全部落 `C:/Temp/ecclaw-verify/c22-stage3c/`（含 `l1/` 107 套日志、自测、编译、差分）。
- **锁**：23:00 acquire → 多次 `LOCK_RENEWED`（holder=本环）。
- **C21 同名归档**：`docs/relay/stage-3-c21-inventory.md` 23662 B 已于环 3 首次尝试覆盖前归档（复制不删原件）；本环未覆盖该归档。

## 8. 交给 Stage 4（收尾交接）

1. **缺陷卡 A/B 交人工**（全文在 `stage-2-inventory.md §4/§5`）：phase3r 2000 上限口径、whitelist 票据终态/白名单落盘链路。链内不动产品码。
2. **新基线口径**：§4.2 基线句；不要沿用“3263/8/5 未变”的旧说法，也不要写“poll-subscribe 全绿”——P3 在满负载/积压条件下复红 1 条，已归因为套件锚点脆弱。
3. **后续链候选**：poll-subscribe P3 排干锚点加固（stop 时刻活尾 / 有界预算另立写集）；补齐仓外夹具后复跑 ENV_MISS 7 套以恢复可比断言数。
4. **收尾动作**：台账两笔 patch（`append_stage` 环 4 + `stage_done` 环 3 同笔 `bump_current_stage` + `next_session_id`）；复制归档 C21 同名产物；活台账 move 腾位与 git commit/push 属人工。
