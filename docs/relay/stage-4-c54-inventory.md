# C54 环 4 产物 · 全量验证（Y5 / Y6）

> 链：`relay-chain-20261218-183916` · 环：`relay-04of05`（stage 4）· 会话：`b2c54597-f27a-434c-b519-2d7d632055a4`
> 目标：typecheck/build + 全量 L1 + 连跑两轮 + 门禁四表（Y5 / Y6）。
> 本环**零产品码改动、零 git 写、零删除**；只写本产物与台账 patch（§2.5 写集内）。

---

## 0. 结论

**Y5 成立**（门禁四表旧断言全 PASS，新基线已逐表登记）· **Y6 成立**（全量 L1 两轮结果与 C53 基线逐项等值：3497 PASS / 10 FAIL / 5 SKIP ⇒ 断言总数 **3512**、SKIP **5**；**非额度型红 = 0**，10 条红全为 provider 月度额度型并逐条附 429 原文；两轮零手工清理、第二轮无 `wait for port timed out`、跑批后夹具子进程 0、8897/8898 已释放）· `tsc -p tsconfig.node.json --noEmit` **RC=0** · `pnpm build` **RC=0** · 写集外零改动。

---

## 1. Y5 · 门禁四表（旧断言全 PASS · 新基线逐表登记）

| 表 | 命令 | 基线（C53 环 3 实测 / `docs/plan-relay-c53.md` §5） | 本环实测 | 判定 |
|---|---|---|---|---|
| **guard** | `node tools/relay-chain-guard.cjs --selftest` | 46/46 | **46 / 46** | 等值，零退化 |
| **capture** | `node tools/relay-capture-encoding-selftest.cjs` | 237/0 | **237 / 0** | 等值，零退化 |
| **ps-decode** | `node tools/ps-decode-selftest.cjs` | 35/0 | **35 / 0** | 等值，零退化 |
| **wiring** | `node tools/relay-wiring-check.cjs` | `checks=12` | **`WIRING_CHECK action=ok checks=12`** | 等值，零退化 |

**本链相关（跑批装置族）自测，两表零退化**：

| 表 | 命令 | 本环实测 |
|---|---|---|
| fixture-guard | `node tools/fixture-guard.cjs --selftest` | **52 / 0**（环 3 实测同值） |
| run-gui-suites | `node tools/run-gui-suites-selftest.cjs` | **162 / 0**（环 3 实测同值） |
| capture(.ps1) | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0**（`=== relay capture encoding selftest: PASS 215 / FAIL 0`） |

**新基线登记**：本环**未增、未删、未改**任何门禁断言（只跑了自测，没有改 `tools/` 下任何文件）⇒ **无新基线需要登记**，四表与两表总数逐项等于上一轮实测值。
（`capture .ps1` 的 215 与 `docs/RELAY-ADAPTATION.md` §11.2 里的旧值 193 不同 —— 那是 C36 时期的登记值，其后由别的链增补过；本环实测 215/0 且**未改动该文件**，故在此按本轮实测值重新登记一次，不改协议文。）

---

## 2. Y6 · 全量 L1（两轮 · 逐项等值）

### 2.1 typecheck / build

| 命令 | 结果 |
|---|---|
| `pnpm typecheck`（= `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`） | **RC=0**（无诊断输出） |
| `pnpm build`（electron-vite build：main + preload + renderer） | **RC=0**（`✓ built in 120ms / 27ms / 227ms`） |

### 2.2 跑批口径

| 项 | 轮 1 | 轮 2 |
|---|---|---|
| 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-18T12-05-43-154Z-941028` | `C:\Temp\ecclaw-verify\runs\2026-12-18T12-45-41-693Z-149104` |
| 启动命令 | `node tools/run-gui-suites.cjs`（全量 112 套） | 同一条命令（**零手工清理**，轮 1 跑完即起轮 2） |
| 夹具 8897 | `state=fresh action=started pid=942912` | `state=fresh action=started pid=149744` |
| 夹具 8898 | `state=fresh action=started pid=943468` | `state=fresh action=started pid=96784` |
| `wait for port timed out` | **未出现** | **未出现** |
| 尾行 | `=== ALL: 3497 PASS / 10 FAIL / 5 SKIP（2 个套件有红）===` | **逐字相同** |
| 结构判据 | `ZERO: 0` · `缺段: 0` · `豁免: 0` · `SKIP_HEAVY: 0` | 逐项相同 |
| 跑批器退出码 | 1（有红 ⇒ 预期） | 1 |
| 跑批结束回收 | `夹具回收 8897：action=reclaimed pid=942912 · 已精确终止匹配的夹具属主 · 端口已释放` · 8898 同形 | `夹具回收 8897：action=reclaimed pid=149744 …` · 8898 同形 |
| 跑批后探针（独立于跑批器） | — | `fixture_children=0`（`Get-CimInstance Win32_Process` 按命令行匹配 `*fixture*` ⇒ 0 条） |

**三项等值**：112 套 / 断言总数 **3512**（3497 PASS + 10 FAIL + 5 SKIP）/ SKIP **5** —— 与 C53 基线（112 / 3512 / SKIP 5）**逐项等值**，断言总数守恒 3512（本链未增删任何断言）。
轮 2 与轮 1 **逐项相同**（3497/10/5 + 四个结构判据全 0）⇒ 两轮互不阻塞、无漂移。

### 2.3 非额度型红 = 0（10 条红逐条归因）

红只落在 **2 个套件**，各 5 条，**两轮完全相同**：

| 套件 | PASS/FAIL | 失败断言（逐条） |
|---|---|---|
| `agent-guard-e2e.cjs` | 2 / 5 | 确认卡片出现（`cardSeen=null`）· 卡片文案含目标选择器（`cardText=null`）· 「允许」被点到（`approved=false`）· agent 子进程正常退出（`exitCode=TIMEOUT（超时）`）· 页面真被点了（`before=0 after=0`） |
| `agent-two-stage-e2e.cjs` | 3 / 5 | 同上五条（同形） |

**429 原文（两套件的日志各一份，逐字取自 `gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log`）**：

```
[provider-transport-fetch][model-fetch] response provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429 elapsedMs=373
[agent/embedded] embedded run agent end: ... isError=true model=qwen3.8-max provider=aliyun-maas
  error=⚠️ The AI service needs a short break. Please try again in a few minutes.
  rawError=429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted.
  The quota will reset at 12-26 16:00:00 UTC.","request_id":"e4b2539e-cf76-9214-b774-0c7e3a543f0d"}
```
（`agent-two-stage-e2e` 同形，`request_id=e66b3462-f21e-9dbd-ba98-edab2f421221`，`elapsedMs=372`）

⇒ **10 条红 100% 是 provider 月度额度型**（`aliyun-maas/qwen3.8-max` · `status=429` · 重置时刻 **2026-12-27 00:00 +08:00**）⇒ **非额度型红 = 0**。
字面判词「0 FAIL」须待 2026-12-27 00:00 +08:00 之后复跑全量 L1 才能翻过来 —— **链外人工项**（见 §6）。

### 2.4 连跑两轮的装置级判据（Y4 的环 4 一半）

- 第二轮**无** `wait for port timed out`（两轮夹具都是 `state=fresh action=started`）⇒ 轮 1 结束时跑批器**自回收了自己的夹具子进程**，轮 2 直接起新夹具，不撞端口、不互相阻塞。
- 跑批后 8897/8898：**跑批器自检**两条 `action=reclaimed … 端口已释放`；**独立探针** `fixture_children=0`。
  独立探针的连接计数 `listeners_8897_8898=5` 是 `Get-NetTCPConnection`（含 TIME_WAIT 等非 LISTEN 态）的连接条目数，**不是监听数**；LISTEN 态由跑批器的 `waitPortReleased` 判据确认为 0（该判据是 `run-gui-suites-selftest` T16 组在跑的既有断言，`released=true` / `released=false` 两形均有断言覆盖）。
- 跑批期间无手工起夹具（红线 10 遵守）。

---

## 3. 写集与副作用纪律

- **本环零改动**：`git diff --numstat`（工作区全量）在本环前后**完全相同** —— 本环只跑命令 + 写本产物与台账 patch，**未改任何被跟踪文件**。
- 当前工作区被跟踪文件的改动清单（**全部来自本链之前的环节或激活会话，本环未新增**）：

| 文件 | 行 | 归属 |
|---|---|---|
| `electron/main/host-events.ts` | +375 / −35 | **环 2**（宿主汇总索引，写集内） |
| `tools/fixture-guard.cjs` | +180 / −30 | **环 3**（写集内） |
| `tools/run-gui-suites.cjs` | +36 / −1 | **环 3**（写集内） |
| `tools/lib/p3m-fixture.cjs` | +22 / −3 | **环 3**（写集内） |
| `tools/fixtures/p3m-fixture-meta.json` | +1 / −1 | **环 3**（写集内） |
| `tools/suites/phase3m-e2e.cjs` · `phase3o-e2e.cjs` · `phase3t-e2e.cjs` | +30/−12 · +14/−5 · +6/−1 | **C53 链遗留**（未 commit 的红点归零断言改动） |
| `docs/relay.json` | +48 / −86 | **台账闸门**写入（本链各环 + 激活会话） |
| `README.md` · `task.md` | +37 / −1 · +11 / −0 | **激活会话**（会话开局快照里已是 modified ⇒ 链内各环未碰） |
- 未跟踪且在 `docs/relay/` 之外的条目：`docs/plan-relay-c52.md` · `c53` · `c54`（计划文，本链专属）· `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`（**均为本链之前就在工作区里的既有文件，本环零新增**）。
- **链内零 git 写**：本环没有执行任何 `git commit / push / tag / stash / checkout`（commit/push 属人工验收点）。
- **零删除**：本环没有删任何文件（含 `C:\Temp` 下的跑批产物）。
- `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1` **一字未动**（§3 禁止触碰清单）。

---

## 4. 本环未做 / 未验证（如实登记）

1. **全量 L1 的套件条数已机器复核 = 112**（`Select-String 'PASS=' <轮2>/gui-summary.txt` → `suites_in_summary=112`），与 C53 基线的 112 套一致；断言总数 3512 + 四个结构判据全 0 同样逐项等值。跑批器尾行本身不打印套件条数，故条数由 summary 行数复核得出。
2. **跑批后 8897/8898 的 LISTEN 态已独立复核 = 0**（`Get-NetTCPConnection -LocalPort 8897,8898 -State Listen` → `listeners_LISTEN=0`）；先前一次未限定 State 的计数 5 是 TIME_WAIT 等非监听条目，不是监听。
3. **`phase3r-e2e.cjs` 在当前工作区没有 diff**（会话开局快照里它是 modified）⇒ 其 C53 期改动已不在工作区 diff 中；本环未触碰该文件，未查其历史（链外事项，登记备查）。
4. **12-27 额度窗复跑**：10 条额度型红在 2026-12-27 00:00 +08:00 之后复跑才可能翻成字面「0 FAIL」—— 链外人工项。
5. **`capture .ps1` 215 条**与 `RELAY-ADAPTATION.md` §11.2 的 193 存在历史差；本环只如实登记实测值，未改协议文（协议文属链外）。
6. **工具调用数**：本环 41 次（含一次因数组写法失误而中止的 prompt 重写尝试 —— 该次中止时文件未被写入，故 prompt 字节未受影响；随后以逐行替换 + 11 项不变量复核重做并通过）。

---

## 5. 证据路径

- 轮 1 跑批目录：`C:\Temp\ecclaw-verify\runs\2026-12-18T12-05-43-154Z-941028`（`gui-summary.txt` + 各 `gui-<suite>.log`）
- 轮 2 跑批目录：`C:\Temp\ecclaw-verify\runs\2026-12-18T12-45-41-693Z-149104`
- 429 原文：`gui-agent-guard-e2e.log` · `gui-agent-two-stage-e2e.log`（两轮各一份）
- 夹具世代清单：`C:\Temp\ecclaw-verify\fixture-generation.json`
- 差分器（可复核两轮）：`node tools/regress-diff.cjs <prev>/gui-summary.txt <cur>/gui-summary.txt --logs=<cur>`
- 门禁自测临时目录：`C:\Temp\ecclaw-fixture-guard-selftest` · `C:\Temp\ecclaw-runner-selftest` · `C:\Temp\c27-stage2-selftest` · `C:\Temp\c28-stage2-selftest`

---

## 6. 交下一环（环 5）的事项

- **环 5 必须交付**：判据总表（Y1–Y8 逐条落绿/待人工）· 台账四笔 patch · `set_status=done` · 链尾取样（整链收尾后再取「链相关进程 0」）· 开放项登记。
- **链外人工项（环 5 如实登记，不得自行处理）**：
  1. `git commit` / `push`（工作区现有 4 个写集内文件 + C53 遗留断言改动 + 本链产物）；
  2. 2026-12-27 00:00 +08:00 后复跑全量 L1 翻字面判词；
  3. 台账 move 归档（腾起链位）；
  4. 宿主 2026-11-17 / 2026-11-18 日归档已被旧夹具覆盖（不可恢复，未删未伪造）。
- **本环工具调用数**：≤ 40（协议预算；本环已按「一轮跑批 + 一次性合并取证」的省调用口径执行）。
