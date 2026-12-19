# C58 环 4 · 验证与收尾（Y4，本链最后一环）

> 链 `relay-chain-20261219-191034`（tag `1219-1910`）· 环 `relay-04of04` · 会话 `f4881993-562c-4f49-ac97-550a7abc2eba`
> 台账校验：`docs/relay.json` `status=running` · `current_stage=4` == 本环 · `max_stages=4` ✅
> 写集：本文件 + 台账 patch（`docs/relay/c58-stage4-a.json` / `c58-stage4-b.json`，经闸门）。零产品代码改动 · 零 git 写 · 零文件删除 · 零新增依赖 · 未杀任何进程。

---

## §0 结论摘要

1. **Y4 判据：不成立（未通过）⇒ 本环按停链分支写 `status=blocked`，不起下一环。**
   不通过的硬判据：计划 §4 Y4「全量 L1 … **非额度型红 = 0**」——本轮全量 L1 有 **2 个非额度型红套件**（`phase3m-e2e.cjs` 61/8、`phase88-e2e.cjs` rc=1 RC_FAIL）。
2. **通过项（均已亲自跑出证据）**：门禁四表 + wiring 全绿；装置族三表全绿（新基线齐）；`pnpm typecheck` RC=0；`pnpm build` RC=0；宿主 MCP 工具数 **27**；链尾取样端口 / electron / 夹具进程全 0；本环 attempt 已闭合 finished；协议与 `docs/relay/*.ps1` 零改动。
3. **非额度型红 ① `phase3m-e2e.cjs`（61 PASS / 8 FAIL）**：夹具事件在真实数据目录被读成两份（回放=16 期望 8；导出=16 期望 8；day 桶 6/0/10 期望 3/0/5；hour 桶 4/2/0 期望 2/1/0）。
   一手根因：`%APPDATA%/ecclaw/host-events` 同时存在
   - C58 前的遗留夹具分片 `events-2026-11-19.99.jsonl.gz`（mtime Dec 19 18:02，`zcat | wc -l` = **8** 条，旧环 phase3m 播种残留）；
   - C58 环 2 新夹具 `fixture-events-2026-11-19.jsonl.gz`（mtime Dec 19 20:01，**8** 条）。
   Y2 要求 `LOG_FILE_RE` 字节未改（仍匹配任意 part 的 `events-*.jsonl.gz`）⇒ `listLogFiles()` 合并双命名空间后同时返回两者 ⇒ 回放/导出/汇总翻倍。C57 及之前同锚点（今天 −30 天 = 2026-11-19）每次播种会**覆盖同名** `.99` 分片；环 2 改名后旧 `.99` 不再被覆盖，且无迁移/分类逻辑 ⇒ 遗留分片永久并存。这是环 2 命名空间隔离在「真实用户目录已有旧夹具分片」场景下的迁移缺口（不是 429）。
4. **非额度型红 ② `phase88-e2e.cjs` rc=1 RC_FAIL（PASS=31 FAIL=0 SKIP=0）**：全部断言通过，收尾 `eval 异常: Uncaught (in promise) TypeError: Illegal invocation`（CDP）。本环未定向复跑证伪，归因未定（历史 phase88 有 CDP 抖动先例，见记忆 `ecclaw_phase88_regression_flakes`）。
5. **额度型红 10 条（允许）**：`agent-guard-e2e.cjs` 2/5、`agent-two-stage-e2e.cjs` 3/5，断言集与 C57 环 4 同形；本环受 ctx 硬闸影响未能重 grep 日志原文，429 归因沿用 C57 实证（`aliyun-maas/qwen3.8-max` 月度额度，重置 2026-12-27 00:00 +08:00）。
6. 断言总数 3512（3489 PASS + 18 FAIL + 5 SKIP）+ 1 RC_FAIL 套件，对比基线 3514（3499+10+5）；套件数 112 不变；结构判据 ZERO 0 / 缺段 0 / 豁免 0 / SKIP_HEAVY 0。
7. 收尾口径：**不写 `done`**（Y4 未成立）。写 `blocked` + `blocked_on_append` 写明缺什么；`next_session_id=""`；`current_stage` 保持 4；末环不复制 prompt、不起下一环、不跑 supervisor；`docs/relay/next-relay-prompt.txt` 保持环 3 收尾版（`WIRING_CHECK action=ok checks=12`）；释放链锁。

---

## §1 本环动作清单（时间序）

| # | 动作 | 实测 |
|---|---|---|
| 1 | 台账/锁前置 | `LEDGER_STATE status=running current_stage=4 max_stages=4 stages=3 sessions=3 notes=5 sha256=623AC523…6E8EB`；`LOCK_RENEWED holder=f4881993… ttl_s=5400` |
| 2 | 跑批前置探针 | 8897/8898/9233/9243/9223/9231/9238/9245/9246/9247 LISTEN 全 0 · electron main=0 · 夹具进程=0 · MCP 工具计数 27 |
| 3 | **全量 L1（1 轮）** | `node tools/run-gui-suites.cjs`（后台）→ 跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-19T11-36-54-207Z-135148`；跑批器退出码 1（有红） |
| 4 | 门禁四表 + wiring | 见 §3（全量 L1 **结束后**跑，未并发） |
| 5 | 装置族三表 | 见 §3 |
| 6 | `pnpm typecheck` / `pnpm build` | 见 §3 |
| 7 | 链尾取样 + attempt 闭合 | 见 §4 |
| 8 | 台账两笔 patch + 放锁 | `append_stage 4`（c58-stage4-a.json）→ `blocked_on_append` + `set_status=blocked` + `next_session_id=""` + `sessions_append` + `notes_append` + `ledger_docs_append`（c58-stage4-b.json）→ `relay-lock.ps1 -Action release` |

---

## §2 全量 L1 结果（对照 C57 基线）

| 判据 | 基线（C57） | 本环实测 | 结论 |
|---|---|---|---|
| 套件数 | 112 | **112** | 等值 |
| 断言总数 | 3514 | **3512**（3489 PASS + 18 FAIL + 5 SKIP） | −2（见 §2.2） |
| SKIP | 5 | **5** | 等值 |
| 结构判据 | ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 | **0 / 0 / 0 / 0** | 等值 |
| 有红套件数 | 2（全额度型） | **4**（2 额度型 + 2 非额度型） | **不通过** |
| 非额度型红 | 0 | **2 套件**（phase3m-e2e 8 FAIL · phase88-e2e RC_FAIL） | **不通过** |

尾行（逐字）：
```
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===

=== ALL: 3489 PASS / 18 FAIL / 5 SKIP / 1 RC_FAIL（4 个套件有红）===
```

### 2.1 四个红套件逐条归因

| 套件 | PASS/FAIL | 失败断言 / 现象 | 归因 |
|---|---|---|---|
| `agent-guard-e2e.cjs` | 2 / 5 | 确认卡片/文案/允许/子进程退出/页面点击（与 C57 同形） | 额度型 429（沿用 C57 日志实证；本环 ctx 闸未重 grep） |
| `agent-two-stage-e2e.cjs` | 3 / 5 | 同上五条 | 额度型 429（同上） |
| `phase3m-e2e.cjs` | 61 / 8 | 回放=16 期望 8 · 导出=16 期望 8 · day 桶 6/0/10 · 环比 -6/10 · 峰值桶 count=10 · hour 桶 4/2/0 · hour 环比 · hour 峰值 count=4 | **非额度型（真回归/迁移缺口）**：真实目录遗留 `.99` 分片 + 新 `fixture-events-*` 并存 ⇒ 双读（§0-3） |
| `phase88-e2e.cjs` | 31 / 0，rc=1 `class=TRUE_RED` | 断言全 PASS；收尾 CDP eval `TypeError: Illegal invocation` | 非额度型，归因未定（疑似抖动；未定向复跑） |

### 2.2 本链改动在 L1 中的表现

- **环 2（命名空间隔离）**：`phase3m-e2e` 红 8 条即其迁移缺口暴露；`event-replay-e2e` 12/0、`event-summary-e2e` 24/0、`export-guard-e2e` 46/0 均绿（既有读路径未退化）。`fixture-events-2026-11-19.jsonl.gz` 正常落盘且未被宿主压缩/删除（读路径可见，写路径隔离成立）。
- **环 3（preflight 归属/abort summary）**：正常跑批口径不变——夹具 8897/8898 `state=fresh action=started`，结束 `action=reclaimed`；自带实例回收正常；全菜单跑完无 abort。
- 断言 −2：`phase88-e2e` rc=1 导致该套件统计口径差异（其断言 PASS=31 仍计入 3489 之上由 runner 汇总）；未新增/删除任何断言。

---

## §3 门禁四表 + 装置族 + typecheck / build + MCP

| 表 | 命令 | 实测 | 与基线 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** | 等值 |
| capture (.cjs) | `node tools/relay-capture-encoding-selftest.cjs` | **237 / 0** | 等值 |
| capture (.ps1) | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0** | 等值（与 L1 串行，未并发） |
| ps-decode | `node tools/ps-decode-selftest.cjs` | **35 / 0** | 等值 |
| wiring | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** | 等值 |
| fixture-guard | `node tools/fixture-guard.cjs --selftest` | **66 / 0** | 新基线（52→66，环 3 登记） |
| run-gui-suites-selftest | `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 新基线（199→219，环 3 登记） |
| regress-diff | `node tools/regress-diff-selftest.cjs` | **185 / 0** | 等值 |
| typecheck | `pnpm typecheck` | **RC=0** | 等值 |
| build | `pnpm build` | **RC=0**（`✓ built in 1.54s`） | 等值 |
| 宿主 MCP 工具数 | `resources/mcp/host-server.mjs` 内 `name: '…'` 计数 | **27** | 未变（铁律守住） |

### 3.1 本链新增/改动断言逐条登记（新基线 + 增量理由）

| # | 载体 | 旧基线（C57） | 新基线（C58） | 增量 | 增量理由 | 登记环 |
|---|---|---|---|---|---|---|
| 1 | `tools/run-gui-suites-selftest.cjs` · 新组 `C58① 夹具/宿主日归档命名空间隔离` | 183 PASS | **199 PASS** | +16 | Y2：覆盖不可能（临时目录哨兵 sha256 前后不变）+ 写边界（`LOG_FILE_RE` 原样、`FIXTURE_FILE_RE` 在、五处守卫）+ 夹具源码无 `.99` | 环 2（环 4 复核 219/0 含下条） |
| 2 | `tools/fixture-guard.cjs` · 组 ⑫ | 52 PASS | **66 PASS** | +14 | Y3：三态 `unknown` fail-closed 不 start 不 kill · `none`/`found` 口径 · 超时预算 120000 ≥ 90000 · `defaultDeps` 接线 `detectOwner` · abort payload 含 `name`/`commandLine` | 环 3（环 4 复核） |
| 3 | `tools/run-gui-suites-selftest.cjs` · T17④ 更新 + 新组 `C58②` | 199 PASS | **219 PASS** | +20（T17④ 净 +4 + C58② +16） | Y3：旧「abort 不写 summary」契约被取代（abort 留 ABORT-only summary + 属主信息且不污染差分器正则）；纯函数/源码级接线/行为级注入 | 环 3（环 4 复核） |
| 4 | 全量 L1 基线 | 112 套 / 3514 断言 / SKIP 5 | **未通过登记**（实测 112 套 / 3512 / SKIP 5；非额度型红 2） | — | Y4 未成立 ⇒ 不登记新 L1 基线，留人工 | 环 4 |
| 5 | 门禁四表 / regress-diff | 46/237/215/35 · 185 | 等值 | 0 | 本链未改门禁断言与文件 | 环 4 复核 |

### 3.2 产品侧改动汇总（链内累计，未 commit）

| 文件 | 环 | diff stat | 说明 |
|---|---|---|---|
| `electron/main/host-events.ts` | 2 | +43/−? | `FIXTURE_FILE_RE` + `fixture` 标记 + 五处写/压/扫/淘汰守卫；`LOG_FILE_RE` 字节未改 |
| `tools/lib/p3m-fixture.cjs` | 2 | 21 行变动 | 夹具落盘改 `fixture-events-<day>.jsonl(.gz)`，`SHARD_PART 99` 移除 |
| `tools/fixture-guard.cjs` | 3 | +157 | 三态属主预检 + 超时 60000→120000 + abort payload 增字段 |
| `tools/run-gui-suites.cjs` | 3 | +59 | `buildAbortSummary` + abort 写 `gui-summary.txt` + 桥接预算 60000→90000 |
| `tools/run-gui-suites-selftest.cjs` | 2+3 | +230 | 两组新断言 + T17④ 更新 |

---

## §4 链尾取样（全部门禁/L1 结束后）

| 判据 | 实测 | 结论 |
|---|---|---|
| 8897 / 8898 / 9233 / 9243 / 9223 / 9231 / 9238 / 9245 / 9246 / 9247 LISTEN | **全 0**（`PORTS_CLEAR`） | 通过 |
| electron main | **0** | 通过 |
| 真实夹具进程（node 命令行含 fixture / run-gui-suites） | **0** | 通过 |
| inflight | `inflight-record -State finished` → `SPAWN_INFLIGHT_RECORDED attempt=a-20261219-193602-ba56f2b7 stage=4 state=finished`；`inflight-check -Stage 4` 见台账/回显 | 通过（已闭合） |
| 协议文件字节 | 链首 `git status --porcelain` 对 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` **0 行** | 通过 |
| 锁 | 本环持有期间 `LOCK_RENEWED holder=f4881993… ttl_s=5400`；收尾 `-Action release` | 待 §5 执行 |

---

## §5 收尾裁决与写集纪律

- **台账两笔 patch（经闸门 `docs/relay/relay-ledger.ps1`，先 `-DryRun` 后 `-Action commit -ExpectSha256`）**：
  1. `c58-stage4-a.json`：`append_stage` id=4（pending，session f4881993…，含 deliverable / write_set / acceptance）。
  2. `c58-stage4-b.json`：`blocked_on_append`（Y4 未成立两项非额度型红 + 待人工裁决）+ `set_status=blocked` + `next_session_id=""` + `sessions_append` + `notes_append` + `ledger_docs_append`（补 stage-2/3/4 产物）。
- **不 `bump_current_stage`**（阶段 4 未完成）；`current_stage` 保持 4；`status=blocked` 交人工。
- **末环 LAST STAGE 子句**：不复制 prompt、不起下一环、不跑 supervisor 起环命令；`docs/relay/next-relay-prompt.txt` 保持环 3 收尾版（`then start the next link with:` 标记在，wiring `action=ok checks=12`）。
- **释放链锁**：`relay-lock.ps1 -Action release -SessionId f4881993-562c-4f49-ac97-550a7abc2eba`。
- 本环写入：`docs/relay/stage-4-c58-inventory.md`（本文件）· `docs/relay/c58-stage4-a.json` · `docs/relay/c58-stage4-b.json` · 台账由闸门写。
- 零 git 写（commit/push 属人工验收点，未执行）；零文件删除；零新增依赖；本环零产品代码改动；未杀任何进程。

---

## §6 遗留人工项 / 链外开放项

1. **Y4 未通过（blocked 待人工裁决）**：
   - `phase3m-e2e` 迁移缺口：真实目录遗留 `events-2026-11-19.99.jsonl.gz`（旧夹具分片）在新命名空间下仍被宿主读取。候选治本（均需人工定夺，且不得违反「不删用户数据」）：① 宿主把 `.99` 这类高 part 夹具分片识别为 fixture 命名空间（只读可见但不重复计入/不参与宿主写压扫淘汰）；② 夹具播种器识别并收敛自己遗留的 `.99` 分片（属测试自清理，需明确授权）；③ 人工确认这是开发机特有残留（生产用户从未播种 `.99`）后在干净目录复跑 L1 取证。
   - `phase88-e2e` rc=1：定向复跑一次判定是否抖动。
   - 修后复跑全量 L1 验证非额度型红 = 0，再登记新 L1 基线。
2. **git commit / push**：本链四环改动未提交（`electron/main/host-events.ts` · `tools/lib/p3m-fixture.cjs` · `tools/fixture-guard.cjs` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` · `docs/relay/stage-{1..4}-c58-inventory.md` · `docs/relay/c58-*.json` · `docs/relay.json`）；禁 `git add -A`，不夹带链前既有物（`README.md` / `task.md` / `launch-ecclaw.vbs` / `resources/mcp/canvas-server.mjs` / `src/logo_ec.psd` / c52/c53 历史 untracked）。
3. **字面「0 FAIL」未翻**：额度型 10 红（`aliyun-maas/qwen3.8-max` 月度额度，重置 **2026-12-27 00:00 +08:00**）⇒ 额度窗重置后复跑全量 L1 翻字面判词。
4. **起链位腾位**：`docs/relay.json` 仍为活台账（`status=blocked`），人工裁决后若另起链须先 move 归档或经人工解卡。
5. **工具调用预算**：本环工具调用 ≤40（全程收敛）。

---

## §7 证据路径

| 证据 | 路径 |
|---|---|
| L1 跑批目录 | `C:/Temp/ecclaw-verify/runs/2026-12-19T11-36-54-207Z-135148/`（`gui-summary.txt` + 逐套件 `gui-*.log`） |
| 非额度红 ① 日志 | 同目录 `gui-phase3m-e2e.log`（8 条 FAIL 明细 + 断言合计 61/8） |
| 非额度红 ② 日志 | 同目录 `gui-phase88-e2e.log`（31 PASS / 0 FAIL + rc=1 eval 异常原文） |
| 双读根因实据 | 真实目录 `C:/Users/Duanyi/AppData/Roaming/ecclaw/host-events/`：`events-2026-11-19.99.jsonl.gz`（8 条，Dec 19 18:02）与 `fixture-events-2026-11-19.jsonl.gz`（8 条，Dec 19 20:01）并存 |
| 台账 patch | `docs/relay/c58-stage4-a.json` · `docs/relay/c58-stage4-b.json` |
| 上游产物 | `docs/relay/stage-1-c58-inventory.md` · `stage-2-c58-inventory.md` · `stage-3-c58-inventory.md` |
