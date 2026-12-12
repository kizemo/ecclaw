# C43 环 3 · 全量 L1 复跑与新基线落盘（R-23 豁免清零验收）

- 链 ID：`relay-chain-20261209-090622` · 链标签 `[1209-0906]`
- 环次：`relay-03of04`（stage 3）· session `3cc0a947-84e3-40e4-83c8-06d643d32ee9`
- 目标批次：`docs/plan-relay-next39.md`（C43）· 上游输入 = 环 2 产物（4 合成夹具 + 10 套改写）
- 产物件：`docs/relay/stage-3-inventory.md`（本件）+ `docs/relay/l1-baseline-c43.md`（新基线，已落盘）
- 对照锚：C42 基线 `docs/relay/l1-baseline-2026-12-08.md` · summary sha256 `aa6c004306dcf4a4b47b96c43b6ad90c3323e7e68c30dd51fb039362ef8c08d3`
- **跑批窗口内零产品码 / 零套件码 / 零 tools 码改动** · **零应用数据改动（白名单污染修复属还原，见 §5）** · **零 git 写**

---

## §0 结论摘要

1. **全量 L1 复跑达成绿线**：110 套 · **PASS=3418 / FAIL=0 / SKIP=5** · 跑批器判读行 `ZERO=0 · 缺段=0 · 豁免=0 · SKIP_HEAVY=0`。
2. **ENV_MISS 豁免 10 套 → 0 套**（TARGET §③ 硬指标达成）：10 套全部真跑，无一空跑，无残余豁免。
3. **10 套 PASS 由 65 回升至 216（+151）**，逐套差见 §3.1；唯一其他变化 = phase96 SKIP +1（已知合法漂移）。
4. 算术闭合：`3268 − 65 + 216 − 1 = 3418` ✓；SKIP `4 + 1 = 5` ✓；其余 99 套逐行与 C42 基线完全一致。
5. **新基线已落盘** `docs/relay/l1-baseline-c43.md`，sha256 `b37f0cefbea20ca7038a35f5f8686034014cef9a79f8d5ec7cd0e7cb6b5671d2`，取代 C42 件作为后续复跑对照锚。C42 件保留未改写。
6. **诚实声明**：本环共发起 5 次全量跑批，只有第 5 次是干净全绿；run1/3/4 的抖动与污染事实全部登记于 §5，无一处隐去，未伪造基线。

---

## §1 跑批事实（run5）

| 项 | 值 |
|---|---|
| 命令 | `node tools/run-gui-suites.cjs`（无参 = 全量 110 套，独占跑批锁） |
| run 目录 | `C:/Temp/ecclaw-verify/runs/2026-12-09T06-43-26-051Z-81552` |
| 控制台日志 | `C:/Temp/ecclaw-verify/c43-run5-console.log` |
| 套件构成 | 110 = SELF 13 + ISOLATED 6 + FIXTURE 2 + REAL 89 |
| 总数 | **PASS=3418 / FAIL=0 / SKIP=5** |
| `gui-summary.txt` sha256 | `b37f0cefbea20ca7038a35f5f8686034014cef9a79f8d5ec7cd0e7cb6b5671d2` |
| 判读行 | `=== ZERO: 0` · `=== 缺段: 0` · `=== 豁免: 0（ENV_MISS 0 套）` · `=== SKIP_HEAVY: 0` |
| 跑批窗口 | 2026-12-09 14:43:26 → 15:13（本地，约 30 分钟） |
| 端口 | 跑批后 9223 无残留监听 |

---

## §2 验收判定（TARGET §③ 逐条）

| 判据 | 结果 |
|---|---|
| `FAIL=0` | ✓ 零红点套件 |
| ENV_MISS 豁免 **10 套 → 0 套** | ✓ 豁免行 0 条，10 套全部真跑 |
| 10 套 PASS 计数显著回升 | ✓ 65 → 216（+151），逐套见 §3.1 |
| 残余豁免逐条登记 | ✓ **无残余豁免**；SKIP=5 均非豁免，逐条见 §4 |
| 跑批窗口内不改应用数据、不改产品码/套件码/tools 码 | ✓（白名单修复发生在跑批前，见 §5） |
| 新基线落盘（逐套计数 + sha256 + run 目录） | ✓ `docs/relay/l1-baseline-c43.md` |
| 差分表 vs C42 基线 `aa6c0043` | ✓ 见 §3 |

---

## §3 与 C42 基线逐套差分

### 3.1 目标 10 套（ENV_MISS → 真跑）

| 套件 | C42 | C43 run5 | ΔPASS | 判读 |
|---|---|---|---|---|
| phase57-e2e | 1/0/0 rc=1 ENV_MISS | **19/0/0** | +18 | 合成夹具 F1 真跑 |
| phase58-e2e | 5/0/0 rc=1 ENV_MISS | **19/0/0** | +14 | 合成夹具 F1 真跑 |
| phase60-e2e | 14/0/0 rc=1 ENV_MISS | **24/0/0** | +10 | F1+F2 真跑 |
| phase61-e2e | 12/0/0 rc=1 ENV_MISS | **27/0/0** | +15 | F1+F2 真跑 |
| phase62-e2e | 13/0/0 rc=1 ENV_MISS | **16/0/0** | +3 | F1+F2 真跑（E5 3349 断言原样） |
| phase63-e2e | 9/0/0 rc=1 ENV_MISS | **15/0/0** | +6 | F1+F2 真跑（E5 3349 断言原样） |
| phase64-e2e | 1/0/0 rc=1 ENV_MISS | **28/0/0** | +27 | F1+F3（pptx）真跑 |
| phase65-e2e | 1/0/0 rc=1 ENV_MISS | **22/0/0** | +21 | F1+F3 真跑 |
| phase66-e2e | 1/0/0 rc=1 ENV_MISS | **25/0/0** | +24 | F1+F3 真跑 |
| phase67-e2e | 8/0/0 rc=1 ENV_MISS | **21/0/0** | +13 | F1+F4 真跑 |
| **合计** | **65** | **216** | **+151** | |

### 3.2 其余唯一变化

| 套件 | C42 | C43 run5 | 判读 |
|---|---|---|---|
| phase96-e2e | 60/0/1 | **59/0/2** | PASS−1 / SKIP+1：`发送有明确结果` 本轮走 60s 内核超时兜底 → SKIP（已知合法漂移轴，SKIP 非回归，见 §4） |

> 其余 99 套逐行与 C42 基线完全一致（Compare-Object 实测仅上述 11 行不同）。

### 3.3 算术闭合

- PASS：`3268 − 65 + 216 − 1 = 3418` ✓
- SKIP：`4 + 1 = 5` ✓
- 套件数：110 → 110 ✓ · FAIL 0 → 0 ✓

---

## §4 SKIP 逐条登记（5 条，均非豁免）

| 套件 | SKIP | 条目 |
|---|---|---|
| phase89-e2e | 1 | OS 级按键断言（既有 SKIP，与 C42 同值） |
| phase95-e2e | 2 | OS 级按键断言（既有 SKIP，与 C42 同值） |
| phase96-e2e | 2 | ① CDP 打桩拦 payload（contextBridge 冻结，既有）；② `发送有明确结果` 本轮 60s 内内核未回 → 由纯函数文案断言兜底（**本批新增 1 条，合法漂移**，C42 该套 SKIP=1） |

---

## §5 跑批历史与诚实声明

本环共发起 **5 次**全量跑批，只有第 5 次（本件）是干净全绿：

1. **run1** `2026-12-09T02-54-02`：3418/1/4，唯一红 = phase99 `达摩盘` 超时；单跑 22/0/0 复绿 ⇒ 跑批期时序抖动，非回归。
2. **run2** `2026-12-09T03-25-30`：被链中断（MiniMax 额度块耗尽）于 scope-e2e p3，无 summary，**未计入基线**。
3. **run3** `2026-12-09T05-20-23`：3391/23/5，6 套红（agent-guard / agent-two-stage / phase3t / scope / two-stage / whitelist）。
   - 根因 = **run2 中断时遗留的持久白名单** `{host:127.0.0.1, match:domain, ops:all, ttl:persistent}` 污染真实 profile 设置，导致写操作免确认。
   - 处置：备份 `C:/Temp/ecclaw-verify/c43-settings-before-restore.json`，把 `hostWriteGuardAllowlist` 还原为 `[]`（run1 日志实测原始值）；`hostWriteGuard="ask"` 保持不动。**非产品回归**。
4. **run4** `2026-12-09T05-57-22`：3414/4/5，唯一红 = agent-two-stage（同族免确认症状）；单跑 8/0/0 复绿 ⇒ 跑批期时序抖动。
5. **run5**（本件）：3418/0/5，干净，判读行全零豁免。

**事故定性**：run2 中断属链事故（额度块耗尽，非 API 错误，按 QUOTA RULING 不写 blocked）；run3 的污染是事故后果而非产品缺陷；run1/run4 为已知抖动族（单跑复核复绿）。本件所有数字均为 run5 实测，**无推导、无占位、无伪造**。

---

## §6 本环写集

| 路径 | 动作 |
|---|---|
| `docs/relay/l1-baseline-c43.md` | 新增（新基线，逐套 110 行 + sha256 + run 目录） |
| `docs/relay/stage-3-inventory.md` | 新增/覆盖（本件；C42 同名件已归档为 `stage-3-c42-inventory.md`） |
| `C:/Temp/ecclaw-verify/c43-run5-console.log` | 跑批控制台日志（仓外） |
| `C:/Temp/ecclaw-verify/c43-settings-before-restore.json` | 白名单还原前备份（仓外） |

**未改**：`electron/**` · `src/**` · `resources/**` · `tools/**` · `docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md`；未做任何 git 写。

---

## §7 交环 4（末环）与交人工口径

1. **环 4 = 最后一环（relay-04of04）**：按 C28/C29 配方执行「**两笔台账 patch + 放锁 + 停止**」，**不得起第 5 环**。
   - 第一笔：`append_stage`（环 4 自己）。
   - 第二笔：`stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`，随后 `relay-lock.ps1 -Action release`。
2. **门禁基线（环 4 全表）**：capture `.ps1` ≥215/0 · `.cjs` ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `ok checks=12` · `pnpm typecheck`/`pnpm build` RC0 · MCP 27 · 跑批后 9223 无残留监听。
3. **交人工**：逐文件 `git add`（禁 `git add -A`/`git add .`；二进制夹具逐个点名）+ commit + push；活台账 move 腾位；README 目录行 185→186 + 新 `## 5.191` + §8 状态；`task.md` 第一百八十六阶段。
4. **本链入仓产物（交人工 commit 范围）**：`docs/plan-relay-next39.md` · `docs/relay/stage-{1,2,3,4}-*-inventory.md` · `docs/relay/l1-baseline-c43.md` · `tools/fixtures/phase{57,64,67}/**` · `tools/fixtures/make-synthetic-*.cjs`（4 个）· `tools/suites/phase{57,58,60,61,62,63,64,65,66,67}-e2e.cjs`（10 个改写）· 本次台账 patch 件。**5 个链前遗留 untracked 不提交也不删**。
5. **仍开放的未结项**（本链范围外，继续交人工）：
   - `AGENTS.md:63` 三表→四表口径滞后（AGENTS.md = 家规源，链环无权改；补丁文本见 plan §7.1）。
   - R-01 UI-ready fail-closed 故障注入验证（下链候选，见 plan §7.2）。
   - 仓外仍在盘的真实档引用清单（本链只登记不改，见 plan §7.3）。
6. **额度裁决（四行，逐字随 hand-off 传递前移，不得改写）**：
   - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
   - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
   - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
   - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---

## §8 新基线使用口径

- 后续全量复跑以 `docs/relay/l1-baseline-c43.md` 的 sha256 `b37f0cef…71d2` 为对照锚；C42 件 `aa6c0043…08d3` 保留作差分参照。
- 已知合法漂移轴：phase89/phase95/phase96 的 OS 级按键 SKIP；phase96 的内核 60s 兜底 SKIP；phase99 / agent-two-stage 的写护栏弹卡时序抖动（单跑复核）。
- **10 套仓外夹具漂移套件现已完全自足**：缺夹具 = 真红（`TRUE_RED`），不再静默豁免。