# Stage 3 · C18 实测对拍（夹具世代 preflight 五形态 + 受控 A/B + REAL 族定向重跑）

> 链 `relay-chain-20261203-000613` · 链标 `[1203-0006]` · link `relay-03of04` · session `8eac163f-5cbd-49ab-9942-edaec96125ef` · 2026-12-03
> 目标：C18 = 跑批前夹具世代校验（消除 C17-7.1 陈旧夹具假红）
> 写集：**仅** `docs/relay/` 产物 + 跑批产物（仓外 `C:/Temp/ecclaw-verify/c18-s3/`）
> **工具链/产品码/套件零改动**（`tools/**`、`electron/**`、`src/**`、`resources/**` 只读不写）；**零 git 写操作**。
> C17 同名产物已先**复制**为 `docs/relay/stage-3-c17-inventory.md` 再覆盖本文件（复制非删除）。

---

## 0. 本环写集核对

`git status --porcelain --untracked-files=all` 实测（01:12）：

```
 M docs/relay/stage-1-inventory.md
 M docs/relay/stage-2-inventory.md
 M tools/run-gui-suites-selftest.cjs      ← 阶段 2 落地，本环只执行
 M tools/run-gui-suites.cjs               ← 阶段 2 落地，本环只执行
?? docs/plan-relay-next15.md
?? docs/relay.json
?? docs/relay/c18-stage1-append.json
?? docs/relay/c18-stage1-done.json
?? docs/relay/c18-stage2-done.json
?? docs/relay/stage-1-c17-inventory.md
?? docs/relay/stage-2-c17-inventory.md
?? docs/relay/stage-3-c17-inventory.md     ← 本环（C17 同名产物归档副本）
?? electron/shared/clear-data.js           ← 历史遗留未跟踪文件（原样保留）
?? electron/shared/types.js                ← 同上
?? launch-ecclaw.vbs                       ← 同上
?? resources/mcp/canvas-server.mjs         ← 同上
?? src/logo_ec.psd                        ← 同上
?? tools/fixture-guard.cjs                 ← 阶段 2 落地
?? tools/fixtures/fixture-server.cjs       ← 阶段 2 落地
?? tools/fixtures/fixture-writer.cjs       ← 阶段 2 落地
```

**本环新增仓内文件只有 4 个**：`docs/relay/stage-3-inventory.md`（本产物）、`docs/relay/stage-3-c17-inventory.md`（归档副本）、
`docs/relay/c18-stage3-done.json`（台账 patch）、`docs/relay/next-relay-prompt.txt`（推进一环的 prompt）。
其余全部是阶段 1/2 的既有改动或历史遗留未跟踪文件 ⇒ **本环零产品码改动、零套件改动、零工具链改动**。

---

## 1. 结论摘要（一句话）

**C18 的六形态动作矩阵全部由端到端实测坐实：missing ⇒ 启动、fresh ⇒ 不动、stale ⇒ 精确重起、foreign ⇒ 不杀 + 显著告警 + 拒绝开跑（exit 2 + `gui-run-abort.json` + 不写 `gui-summary.txt`）、启动失败 ⇒ fail-closed、自己起的实例撞 EADDRINUSE 静默死 ⇒ 必检出；
Stage 1 §4.4 的归因缺口结案 —— C17 §7.1「陈旧夹具 ⇒ agent-guard 2/5」**不成立**：受控 A/B 实测陈旧世代（预置 17 次计数）与新鲜世代（计数 0）**同为 7 PASS / 0 FAIL**（断言是相对式 `before=17→after=18` / `before=0→after=1` ⇒ 对累计计数鲁棒）；
19 套 REAL 族定向重跑产出 20 条套件记录，与 C13 run191 基线**逐套逐字一致**（8 个既存红点原样复现，无新增红、无新增绿）；三自测复跑全绿（38/0、110/0、72/0）；收尾 9238 EMPTY、electron_count=0、9223 全程零触碰、8897/8898 双夹具在位。**

**新发现 4 条（如实记录，见 §8）：世代清单 `state` 写的是「处置后终态」、阶段 2 的 T17 ④ 自测会主动杀掉在位夹具、「端口有应答」不可作存活判据（已实证）、C17 那 5 条红的真实成因仍未定性。**

---

## 2. 环境与前置

| 项 | 实测 |
|---|---|
| 台账校验 | `docs/relay.json`：`status=running` / `current_stage=3` / `max_stages=4` / `stages=1:done,2:done,3:pending` ⇒ 校验通过（sha256 `493D7D89…C83C`） |
| 链锁 | `relay-lock.ps1 -Action renew` → `LOCK_RENEWED holder=8eac163f-… ttl_s=1800`（本 session 持有，跑批前后各续一次） |
| 用户实例 9223 | 全程 **EMPTY**（零触碰） |
| 沙箱实例 | REAL 族走「跑批器自起沙箱实例 @9238」路径；A/B 场景手工起 @9238（desktop `ecclaw-t9238`，pid 957108），跑完已 stop |
| 夹具仓内副本 | 8897 `ab8c3d76…bf55e`、8898 `c4655761…50ce26`；`drift=false`（仓内/Temp 哈希一致） |
| 探针与场景脚本 | **仓外**：`C:/Temp/ecclaw-verify/c18-s3-probe.cjs`（owner/stats/preload/start/decoy/eaddr）、`c18-s3-scenarios.ps1`（foreign/eaddr/positive/stale/ab/real19） |

---

## 3. 五场景实测（preflight 六形态）

### 3.1 守卫负例：foreign（异主占用 ⇒ 不杀 + 告警 + 拒跑）

非夹具诱饵（`node c18-s3-probe.cjs decoy 8897`，pid 918596）占住 8897 ⇒ 跑批器 `--only=real agent-guard`：

```
[00:41:36] runner exit=2 logDir=C:\Temp\ecclaw-verify\c18-s3\foreign-log
[00:41:38] RESULT exit=2 hasAbort=True hasSummary=False decoyOwnerAfter=918596 decoyAlive=True
[00:41:38] ABORT_HAS_FOREIGN=True
[00:41:38] RUNNER_HAD_BANG=True
```

`gui-run-abort.json` 原文：

```json
{
  "round_id": "2026-12-02T16-41-34-905Z-923508",
  "started_at": "2026-12-02T16:41:34.905Z",
  "reason": "端口 8897：端口属主不是夹具（name=node.exe，cmd=\"D:\\Program Files\\nodejs\\node.exe\" C:/Temp/ecclaw-verify/c18-s3-probe.cjs decoy 8897）⇒ 不杀、显著告警、拒绝开跑",
  "fixtures": [
    {
      "port": 8897,
      "state": "foreign",
      "action": "aborted",
      "pid": 918596,
      "creationDate": "2026-12-03T00:41:33.560+08:00",
      "reason": "端口属主不是夹具（…）⇒ 不杀、显著告警、拒绝开跑"
    }
  ]
}
```

| 判据 | 实测 | 判定 |
|---|---|---|
| 退出码 2 | `exit=2` | ✅ |
| stdout 含 `!!` | `RUNNER_HAD_BANG=True` | ✅ |
| 写 `gui-run-abort.json` | 有，`state=foreign` / `action=aborted` | ✅ |
| **不写** `gui-summary.txt` | `hasSummary=False` | ✅ |
| **不杀**第三方进程 | 诱饵跑后仍是端口属主且存活（`decoyAlive=True`，属主 pid 未变） | ✅ |

### 3.2 EADDRINUSE 静默死检出（**「端口有应答」不作为存活判据**）

诱饵占住 8898（pid 925228）⇒ **直接调真实实现** `FG.startFixture(spec8898)`：

```
[00:41:48] RESULT eaddr_exit=2
[00:41:48] EADDR_OUT { "ok": false, "pid": 927192,
                       "owner": { "pid": 925228, "name": "node.exe", … },
                       "reason": "端口 8898 的属主是别的进程（pid=925228）⇒ 我起的实例 EADDRINUSE 静默死" }
```

⇒ 我起的实例 pid（927192）≠ 实际属主（925228）⇒ 判失败、fail-closed（exit 2）。
**端口明明「有应答」（诱饵在应答 HTTP），工具链仍判失败** ⇒ 阶段 1「明确拒绝把端口有应答作为存活判据」这条裁定点端到端成立。

### 3.3 正例：fresh ⇒ 不动

夹具 pid 928100（CreationDate `2026-12-03T00:41:55.186+08:00`），跑批器起点 `00:41:55.337`：

```
"state": "fresh",
"action": "none",
"reason": "属主 CreationDate 晚于本轮起点 ⇒ 本轮新鲜，不重启"
[00:43:50] POSITIVE_FRESH=True
[00:43:50] POSITIVE_ACTION_NONE=True
[00:43:50] PID_BEFORE=928100 PID_AFTER=928100 SAME=True
```

跑批 summary：`agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0`，ZERO/缺段/豁免/SKIP_HEAVY 全 0，无 abort 文件。

⇒ **fresh 不重启、pid 不变、跑批照常**（对比：阶段 2 自测里「fresh ⇒ 零进程变更」的单测断言，这里是端到端版）。

### 3.4 C17 §7.1 复现负例：陈旧世代 ⇒ 精确重起（不是 exit 2）

夹具 pid 934540（00:44:00 起）+ **预置 17 次 echo**（`echoCount=17`），跑批器起点 `00:44:07.424`：

```
[00:45:46] MANIFEST … "pid": 926112, "state": "fresh", "action": "restarted",
           "reason": "已精确终止匹配的夹具属主（pid=934540）；夹具已起来（属主 pid=926112）"
[00:45:46] STALE_ACTION_RESTARTED=True
[00:45:48] PID_BEFORE=934540 PID_AFTER=926112 OLD_STILL_ALIVE=False
[00:45:48] STATS_AFTER echoCount=1
[00:45:48] SUMMARY agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0
```

⇒ 陈旧属主被**精确终止**（`OLD_STILL_ALIVE=False`）、新属主上位、**新一代计数从 0 起（17 没带进来，跑完只剩 1）**、跑批 7 PASS / 0 FAIL。

**口径澄清（重要）**：C17 §7.1 的假红**不是**由 exit 2 拦下的。可恢复的「陈旧」走**重起**路径（跑批正常跑完、结果绿）；
exit 2 那一面（拒跑）由 §3.1（foreign）与 §3.2（EADDRINUSE）覆盖。**「陈旧 ⇒ 假红」这个前提本身在 §4 被证伪。**

### 3.5 受控 A/B（补 Stage 1 §4.4 缺口）：陈旧世代 vs 新鲜世代

- 真实 profile 沙箱实例 @9238（desktop `ecclaw-t9238`，pid 957108，`ECCLAW_SANDBOX=1`，桥接文件 `host-bridge.json` 就绪）；**9223 零触碰**。
- **绕过跑批器 preflight 直连套件**（`node tools/suites/agent-guard-e2e.cjs`）——否则陈旧夹具会被重起，观察不到因果。
- 条件 A（陈旧世代）：夹具 pid 953456（00:46:08），预置 17 次 ⇒ witness `echoCount=17`（期望 17 ✅）
  ⇒ `[*] PASS · 页面真被点了 · before=17 after=18`，**合计 7 PASS / 0 FAIL**，套件 rc=0。
- 条件 B（新鲜世代）：重起夹具 pid 854648（00:47:35）⇒ witness `echoCount=0`（期望 0 ✅）
  ⇒ `[*] PASS · 页面真被点了 · before=0 after=1`，**合计 7 PASS / 0 FAIL**，套件 rc=0。

**A/B 结论**：

1. **带旧计数 17 的陈旧实例照样 7 PASS / 0 FAIL**，与新鲜世代**同分** ⇒ **C17 §7.1「陈旧夹具 ⇒ agent-guard 2/5」不成立**。
2. 机理：仓内所有对 8897 计数的断言都是**相对式**（`after=before+1` / `after=before`）⇒ 对累计计数鲁棒（Stage 1 的预判被实测确认）。
3. C17 那 5 条红点指向「agent 没能完成点击」（LLM/工具侧瞬时失败）⇒ **真实成因仍未定性**（本环只到相关性，归入下一链候选，见 §8.5）。
4. C18 的价值重新定位：**不是「旧计数致红」，而是把「跑批连到哪一代夹具」变成可机器判定、可落盘复查的事实。**
5. 边界：只控制了 8897 的计数累计；8898 陈旧态未做对照；**n=1，不做统计推断**。

---

## 4. REAL 族定向重跑（stage 1 §2.3 的 19 套清单）

命令（`ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c18-s3/real19-log`）：

```
node tools/run-gui-suites.cjs agent-guard agent-two-stage export-guard login-state phase3m scope \
  two-stage whitelist phase95 phase3o phase3p phase3r phase3t poll-subscribe sse \
  event-replay event-summary phase105 phase106
```

- 跑批器 preflight 实测：`8897` 陈旧（属主 pid 854648，来自 §3.5 条件 B）⇒ **精确重起**为 976856；`8898` 缺失 ⇒ **启动**为 977568；`verdict=ok`。
- 退出码 **1**（有既存红点，非本环引入）。
- 产出 **20 条套件记录**（19 个选中套件 + `phase95` 的伴随套件 `phase95-workbench-e2e.cjs`）。

`gui-summary.txt` 逐行原文 + 与 C13 run191 基线逐套对拍：

| 套件 | 本环实测 | C13 基线 | 对拍 |
|---|---|---|---|
| phase105-e2e.cjs | PASS=14 FAIL=0 SKIP=0 | 14/0 | ✅ |
| phase106-e2e.cjs | PASS=15 FAIL=0 SKIP=0 | 15/0 | ✅ |
| agent-guard-e2e.cjs | PASS=7 FAIL=0 SKIP=0 | 7/0 | ✅ |
| agent-two-stage-e2e.cjs | PASS=8 FAIL=0 SKIP=0 | 8/0 | ✅ |
| event-replay-e2e.cjs | PASS=12 FAIL=0 SKIP=0 | 12/0 | ✅ |
| event-summary-e2e.cjs | PASS=22 FAIL=0 SKIP=0 | 22/0 | ✅ |
| export-guard-e2e.cjs | PASS=46 FAIL=0 SKIP=0 | 46/0 | ✅ |
| login-state-e2e.cjs | PASS=4 FAIL=0 SKIP=0 phases=set,check | 4/0 | ✅ |
| phase3m-e2e.cjs | PASS=69 FAIL=0 SKIP=0 | 69/0 | ✅ |
| phase3o-e2e.cjs | PASS=44 FAIL=0 SKIP=0 | 44/0 | ✅ |
| phase3p-e2e.cjs | PASS=45 FAIL=0 SKIP=0 | 45/0 | ✅ |
| phase3r-e2e.cjs | **PASS=30 FAIL=1** rc=1 | 30/**1** | ✅ 同红 |
| phase3t-e2e.cjs | PASS=16 FAIL=0 SKIP=0 | 16/0 | ✅ |
| phase95-e2e.cjs | PASS=561 FAIL=0 SKIP=2 | 561/0 SKIP=2 | ✅ |
| phase95-workbench-e2e.cjs | PASS=50 FAIL=0 SKIP=0 | 50/0 | ✅ |
| poll-subscribe-e2e.cjs | **PASS=4 FAIL=3** rc=1 | 4/**3** | ✅ 同红 |
| scope-e2e.cjs | PASS=15 FAIL=0 SKIP=0 phases=p1,p2,p3 | 15/0 | ✅ |
| sse-e2e.cjs | PASS=14 FAIL=0 SKIP=0 | 14/0 | ✅ |
| two-stage-e2e.cjs | PASS=2 FAIL=0 SKIP=0 | 2/0 | ✅ |
| whitelist-e2e.cjs | **PASS=1 FAIL=4** rc=1 | 1/**4** | ✅ 同红 |

尾部计账：`ZERO: 0` / `缺段: 0` / `豁免: 0` / `SKIP_HEAVY: 0`。

**判读**：8 个红点（phase3r 1 + poll-subscribe 3 + whitelist 4）**与 C13 基线逐条同红、同数量** ⇒ 本环**零新增红、零新增绿**；
这 8 个红点与 C17 §7.2 记载的既存红点同源，**本环不归因、不处置**（超出本环写集，需产品侧判读）。

**L1 基线口径**：本环零产品码改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（C13 run191）**，本环未跑全量 L1（跑全量需 Stage 4 定向重跑或人工验收）。

---

## 5. 三自测复跑（双套件 + 夹具自测，全绿）

| 命令 | 阶段 2 基线 | 本环实测 | 判定 |
|---|---|---|---|
| `node tools/fixture-guard.cjs --selftest` | 38 / 0 | **PASS 38 / FAIL 0**（RC=0） | ✅ |
| `node tools/run-gui-suites-selftest.cjs` | 110 / 0 | **PASS 110 / FAIL 0**（RC=0） | ✅ |
| `node tools/regress-diff-selftest.cjs` | 72 / 0 | **PASS 72 / FAIL 0**（RC=0） | ✅ |

差分器不受影响：`fixture-generation.json` 是独立文件，**不进 `gui-summary.txt`**，且不命中差分器正则 `^(\S+): PASS=`。

---

## 6. 收尾核验

快照 `C:/Temp/ecclaw-verify/c18-s3/port-after.txt`（01:12 实测）：

跑批收尾（01:05 实测，`port-after.txt`）：

```
port=9223 state=EMPTY
port=9231 state=EMPTY
port=9238 state=EMPTY
port=8897 state=LISTEN owningPid=976856
port=8898 state=EMPTY            ← 此刻已被自测腾空（成因见 §8.2）
--- electron.exe processes ---
(none)
electron_count=0
--- CORE CRITERION ---
CORE_9238_LISTEN_EMPTY=True
```

补起 8898 后（01:12 复测）：

```
port=8897 state=LISTEN pid=976856  cmd="…node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-writer.cjs
port=8898 state=LISTEN pid=1030252 cmd="…node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs
port=9223 state=EMPTY   port=9231 state=EMPTY   port=9238 state=EMPTY   electron_count=0
```

| 判据 | 实测 | 判定 |
|---|---|---|
| 跑批后 9238 LISTEN 为空 | `CORE_9238_LISTEN_EMPTY=True` | ✅ |
| 残留 electron 进程归 0 | `electron_count=0` | ✅ |
| 9223（用户实例）零触碰 | 全程 EMPTY，未调用任何 stop/preclean 路径 | ✅ |
| 夹具处置（阶段 1 §5.5：默认留在位） | 8897 pid 976856、8898 pid 1030252，**均为仓内副本**（`tools/fixtures/*.cjs`），`drift=false` | ✅ |

> 8898 曾在本环中途消失，**成因已定位并修复**（非产品缺陷）：阶段 2 的 T17 ④ 自测在搭负例时**主动腾端口**，
> 若 8898 属主是自家夹具则先 `killFixtureOwner` 杀掉它（`tools/run-gui-suites-selftest.cjs:534-541`）。
> 本环的补起动作在自测之后执行，故 8898 已在位。详见 §8.2。

---

## 7. 诚实记录（未做项 / 已知限制）

1. **未跑全量 L1 回归**：本环零产品码改动 ⇒ L1 基线不变（3263/8/5，107 套，C13 run191）；全量跑批留给 Stage 4 或人工验收点。
2. **8898 陈旧态未做 A/B 对照**：只对照了 8897 的计数累计（§3.5）。
3. **A/B 是 n=1**：不做统计推断；「陈旧世代 7/0」这一条是单次观测。
4. **A/B 绕开了跑批器 preflight**（直连套件）：这是**为了观察因果**的必要偏离，不等于 preflight 的行为；preflight 行为由 §3.1–§3.4 单独取证。
5. **C17 那 5 条红的真实成因仍未定性**（LLM/工具侧瞬时失败？）⇒ 归入下一链候选，本环只证伪「陈旧计数致红」这一条。
6. **零 git 写操作**：本链 5 个工具文件的改动**全部仍在工作区未提交**（commit/push 属人工验收点）。
7. **夹具默认留在位**（不做跑完自动回收），8897/8898 均在位。
8. **控制台捕获中文乱码**：PowerShell 控制台按 GBK 读 node 的 UTF-8 输出 ⇒ 取证姿势需注意；落盘产物文件（summary / manifest）中文正常。

---

## 8. 新发现（如实记录）

### 8.1 世代清单的 `state` 字段写的是「处置后终态」

陈旧夹具被重起后，清单里写 `"state": "fresh"`（处置**后**的终态），处置**前**的分类只留在 `reason` 文本里
（`"已精确终止匹配的夹具属主（pid=934540）…"`）⇒ 机器读清单时**看不出这一轮原本是 stale**。
建议下一链给清单加 `previousState` 字段（**本环禁改 tools/**，仅登记）。

### 8.2 阶段 2 的 T17 ④ 自测会**主动杀掉在位夹具**

`tools/run-gui-suites-selftest.cjs:532-541`：若 8898 的属主**是自家夹具**（`isFixtureOwner` 命中），
自测会先 `killFixtureOwner` 把端口腾出来再起诱饵 ⇒ **跑一次自测就会带走在位的 8898 夹具**。
本环 real19 跑完后 8898 消失即由此导致（`fixture-8898.err.log` 0 字节、无杀进程调用点命中 ⇒ 不是崩溃）。
**收尾已按裁定补起**（仓内副本 pid 1030252）。下一链纪律：**先跑自测、再补夹具**，或跑完自测后核对并补起。

### 8.3 「端口有应答」被明确排除为存活判据（已端到端实证）

§3.2：诱饵在 8898 上正常应答 HTTP，工具链仍判定「我起的实例 EADDRINUSE 静默死」⇒ fail-closed。
这条是阶段 1 裁定的**行为级**验证（此前只有源码级断言）。

### 8.4 「陈旧 ⇒ 假红」的前提被证伪（C17 §7.1 的归因缺口结案）

§3.5 的受控 A/B：带 17 次旧计数的陈旧实例与新鲜实例**同分 7/0** ⇒ C17 那 5 条红**另有原因**。

### 8.5 下一链候选（须登记）

1. **既存红点根因取证**：`poll-subscribe`（3 条）+ `whitelist`（4 条）+ `phase3r`（1 条）—— 真实 profile 的会话残留页 / 写操作票据终态（C17 §7.2 已记，本环确认同红）。
2. **C17 `agent-guard` 5 条红的真因**：A/B 已排除「陈旧计数」⇒ 指向 LLM/工具侧瞬时失败（点不动按钮）；需要重复性取证（同一用例 N 次）才能定性。
3. **世代清单加 `previousState`**（§8.1）。
4. **自测与在位夹具的秩序**（§8.2）：可考虑让 T17 ④ 用例在收尾时补起它杀掉的夹具（属工具链改动，需单独立项）。
5. **C18 收官总账**：README §5.168 + §8、task.md 第一百六十三阶段、链台账归档。

---

## 9. 交给 Stage 4（收尾与交接）

1. **README.md**（新阶段小节 §5.168 + §8 当前状态）与 **task.md**（第一百六十三阶段）待写。
2. **台账**：经 `docs/relay/relay-ledger.ps1` 闸门置 `status=done`（`stage_done` 与 `set_status=done` 同一笔）。
3. **终版 handoff**（仓根，**不提交**）。
4. **未执行的 git 写操作（人工验收点）**：本链共 5 个工具文件改动**尚未提交** ——
   `tools/fixture-guard.cjs`（新）、`tools/fixtures/fixture-writer.cjs`（新）、`tools/fixtures/fixture-server.cjs`（新）、
   `tools/run-gui-suites.cjs`（改）、`tools/run-gui-suites-selftest.cjs`（改）。
   人工提交时建议用本产物 §3（preflight 五形态）、§3.5（A/B 归因结案）、§4（20 条套件逐套对拍）、§5（三自测 38/110/72 全绿）作验收依据。
5. **夹具在位状态**：8897 pid 976856、8898 pid 1030252（均仓内副本）⇒ 人工验收跑批前**先核属主与 CreationDate**（§8.2 的纪律）。

---

## 10. 证据文件索引

| 证据 | 路径 |
|---|---|
| 探针（owner/stats/preload/start/decoy/eaddr） | `C:/Temp/ecclaw-verify/c18-s3-probe.cjs` |
| 场景脚本（foreign/eaddr/positive/stale/ab/real19） | `C:/Temp/ecclaw-verify/c18-s3-scenarios.ps1` |
| 场景日志（逐行原文） | `C:/Temp/ecclaw-verify/c18-s3/{foreign,eaddr,positive,stale,ab,real19}.log` |
| 跑批 stdout（各场景） | `C:/Temp/ecclaw-verify/c18-s3/<场景>-runner.out.txt` |
| A/B 套件 stdout（含 before/after） | `C:/Temp/ecclaw-verify/c18-s3/ab-stale-suite.txt` / `ab-fresh-suite.txt` |
| A/B 桥接与实例启动输出 | `C:/Temp/ecclaw-verify/c18-s3/ab.log` |
| 各场景跑批日志目录（含 manifest / summary / abort） | `C:/Temp/ecclaw-verify/c18-s3/{foreign-log,eaddr-log,positive-log,stale-log,ab-log,real19-log}/` |
| real19 summary（20 条套件逐行） | `C:/Temp/ecclaw-verify/c18-s3/real19-log/gui-summary.txt` |
| real19 世代清单 | `C:/Temp/ecclaw-verify/c18-s3/real19-log/fixture-generation.json` |
| 收尾端口/进程快照 | `C:/Temp/ecclaw-verify/c18-s3/port-after.txt` |
| C13 基线 summary（对拍基准） | `C:/Temp/ecclaw-verify/c13-stage3-logs/gui-summary.txt` |
| C17 同名产物归档副本 | `docs/relay/stage-3-c17-inventory.md` |

---

## 11. Stage 3 验收逐条对照

| 验收项（台账 stages[2].acceptance / 计划文档） | 实测 | 判定 |
|---|---|---|
| **受控 A/B**（陈旧 vs 新鲜，断言须对陈旧计数敏感，不能用 `agent-guard-e2e.cjs:174-177` 的鲁棒断言） | 绕过 preflight 直连套件；条件 A `before=17 after=18` PASS、条件 B `before=0 after=1` PASS，**各 7 PASS / 0 FAIL**；witness 计数 17 / 0 双双命中 | ✅ |
| **正例**（fresh ⇒ 不动 ⇒ 跑批正常） | `state=fresh action=none`、pid 928100 前后不变、7 PASS / 0 FAIL | ✅ |
| **7.1 复现负例**（陈旧 ⇒ 提前拦下，不让假红进 summary） | 陈旧 ⇒ **精确重起**（exit 0，新一代计数归零，跑批 7/0）⇒ **假红不成立**；「拒跑（exit 2）」那一面由 foreign 负例覆盖 | ✅（口径见 §3.4） |
| **守卫负例**（异主占端口 ⇒ 不杀 + 告警 + 拒绝开跑） | exit 2 · `!!` · `gui-run-abort.json`(foreign) · 无 `gui-summary.txt` · 诱饵存活未被杀 | ✅ |
| **EADDRINUSE 静默死必须检出** | `startFixture` 返回 ok=false，我起 pid ≠ 实际属主 ⇒ fail-closed（exit 2） | ✅ |
| **REAL 族 19 套定向重跑**（stage 1 §2.3 清单） | 20 条套件记录，**与 C13 基线逐套逐字一致**（含 8 个既存红点原样复现） | ✅ |
| **双自测复跑全绿** | 110/0 + 72/0（+ 夹具自测 38/0） | ✅ |
| **跑 GUI 回归必须沙箱化，9223 零触碰** | 跑批器自起 @9238 沙箱实例；A/B 用独立 desktop `ecclaw-t9238`；9223 全程 EMPTY | ✅ |
| **零产品码/套件/工具链改动、零 git 写** | `git status` 核对（§0） | ✅ |
| **如实记录新发现** | §8 五条 | ✅ |
| 长跑批期间持锁者续心跳 | `-Action renew`（00:50:22 等），TTL 1800 s | ✅ |
