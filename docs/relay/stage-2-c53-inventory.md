# C53 环 2 · stage 2 修复归零产物

- 链：`relay-chain-20261218-103845`（chain_tag `1218-1038`）
- 本环：link `relay-02of04` · stage `2` · session `bbe043cd-f136-46c6-8295-8dfddb3961ee`
- 产物：`docs/relay/stage-2-c53-inventory.md`（链专属名，未覆盖任何历史归档件）
- 产物时间：2026-12-18 11:50 → 12:05 (+08:00)
- 写集：`tools/suites/phase3m-e2e.cjs` · `tools/suites/phase3o-e2e.cjs` · `tools/suites/phase3t-e2e.cjs`
  （声明写集内另两个文件 `tools/lib/p3m-fixture.cjs` / `tools/fixtures/p3m-fixture-meta.json` **未改**，理由见 §3.2）
  + 本文件 + 台账 patch（`docs/relay/c53-stage2-*.json`）+ `docs/relay/next-relay-prompt.txt`
- **零产品码改动 · 零 git 写 · 零文件删除**

---

## §1 一句话结论

环 1 归因的两条机制**已按「只放宽等待 / 只改取样口径」修掉**，三个套件**单跑全绿**：
`phase3m-e2e` **69 PASS / 0 FAIL / 0 SKIP**、`phase3o-e2e` **44 PASS / 0 FAIL / 0 SKIP**、`phase3t-e2e` **16 PASS / 0 FAIL / 0 SKIP**，
合计 **129 PASS / 0 FAIL / 0 SKIP**；三个套件的**断言条数与起链基线逐个等值**（69 / 44 / 16）⇒ **不增不删断言** ⇒ 断言总数守恒 3512 的前提成立（**全量 L1 的 3512 由环 3 取样**）；
`node tools/relay-wiring-check.cjs` 仍 **`action=ok checks=12`**（Y1 在环 2 仍成立）。

---

## §2 修复内容（逐条对应环 1 的归因）

### 2.1 机制 A（14 红 · phase3m m1–m6 + phase3o o1–o8）⇒ 固定等待改轮询

根因（环 1 §3）：宿主 `scanDiskEvents()` **先读完整个 host-events 目录再按 packageId 过滤** ⇒ 汇总耗时 = 全盘扫描
（实测 **3,116 ms** / 45 文件 / 13,228 行 / 12,751 事件 / 33 数据日），
而套件写死 `await sleep(1800)`（phase3m）/ `setTimeout(2200)`（phase3o）⇒ **1.8 s < 3.1 s 必红**。

修法（**不碰产品码**，只改套件内的等待口径）：把「点汇总 → 固定睡 N 毫秒 → 读 DOM」
改成「点汇总 → **轮询 DOM 直到本次汇总的结果已渲染**（上限 30 s，步进 250 ms）」。

| 套件 | 位置 | 改前 | 改后 | 判读条件 |
|---|---|---|---|---|
| `tools/suites/phase3m-e2e.cjs` | 按天汇总块（原 439–466 行） | `await new Promise(r=>setTimeout(r,1800))` | 轮询 ≤30 s | 面板 `h3` 存在 **且** 出现含「粒度：」的 hint **且** `li` 条目 ≥ 1 ⇒ 采信 |
| `tools/suites/phase3m-e2e.cjs` | 切按小时块（原 469–484 行） | 同上 `sleep(1800)` | 轮询 ≤30 s | 必须等 hint **含「按小时」**；否则会读到上一次按天汇总留下的旧 hint（C52 的 m6 正是这样假红的） |
| `tools/suites/phase3o-e2e.cjs` | 趋势图块（原 331–353 行） | `await new Promise(r=>setTimeout(r,2200))` | 轮询 ≤30 s | `svg.trend-chart` 存在 **且** 出现含「粒度：」的 hint ⇒ 才取柱子 |

**为什么不是「把 1800 改成 6000」**：汇总耗时随事件总量线性增长（每天新增事件 ⇒ 扫描更慢），
固定加常数只是把同一个坑推后 ⇒ 轮询口径与数据量无关，是**可长期成立的修法**。

### 2.2 机制 B（1 红 · phase3t B2）⇒ 取样改 seq 增量

根因（环 1 §5）：`ecclaw_event_replay({kinds:['page'], limit:2000})` 已被 page 事件总量（约 3,600 条）饱和，
且 `replayHostEvents` 保留的是 **seq 最小的前 N 条** ⇒ `after[after.length-1]` 取到的是**历史事件**
（C52 实测 url = `http://127.0.0.1:8897/sess`，而本轮开的是 `http://127.0.0.1:8898/demo`）。

修法（照抄同文件 B1 已在用的口径，**不增删断言**）：
`tools/suites/phase3t-e2e.cjs` 的 B2 改为从 **B1 已经取到的 `freshList`（`ecclaw_events_since` 的 seq 增量）**
里挑 **seq 最大**的那条作为 `latest`（原来是 `after[after.length-1]`）。
`freshList` 与总量无关 ⇒ 该断言恒定判读；`after` 变量保留（B1 的 detail 文案仍在用它）。

### 2.3 夹具未改的理由（写集内两个文件保持原样）

`tools/lib/p3m-fixture.cjs` · `tools/fixtures/p3m-fixture-meta.json` **未改**：
环 1 已证伪「夹具日期炸弹」（夹具自播种，锚点 = 今天往前 30 天，MCP 侧 day 桶 / 峰值 / +66.7% 断言全 PASS），
环 1 归因的 15 条红**无一指向夹具** ⇒ 改夹具属于无据改动，反而会破坏「锚点远离今天 ⇒ 不被 90 天归档策略回收」这条已被验证的约定。

**登记给环 3 的已知副作用（环 1 §6 移交，本环未处理）**：夹具写的 `events-<d0>.jsonl.gz` 与宿主**自己的按日归档同名**
（宿主 `compressOldLogs` / `sweepDisk` 用同一命名，`listLogFiles()` 只认 `events-<day>.jsonl(.gz)`）
⇒ 播种会覆盖宿主该日的归档。夹具**不能改名**（会破坏宿主归档识别）；
本链**不改宿主侧**（产品码红线），故此项按「已知副作用」登记，不在本环判定范围内。

---

## §3 验收证据

### 3.1 三套件单跑（全绿 · 一手日志）

- 命令：`node tools/run-gui-suites.cjs phase3m phase3o phase3t`
- 运行目录：`C:\Temp\ecclaw-verify\runs\2026-12-18T03-53-55-657Z-721724`
- 夹具：`8897 state=fresh action=started pid=727824` · `8898 state=fresh action=started pid=730844`
  （**本轮没有出现环 1 记录的 preflight 端口占用 abort**：跑批前 8897/8898 空闲、electron 主进程数 0）

| 套件 | PASS | FAIL | SKIP | 对比 C52（`…T00-46-52-544Z-193900`） | 对比起链基线（激活会话 10:36 一手跑） |
|---|---|---|---|---|---|
| `phase3m-e2e` | **69** | **0** | 0 | 63 PASS / 6 FAIL（合计 69） | 69 PASS / 0 FAIL |
| `phase3o-e2e` | **44** | **0** | 0 | 36 PASS / 8 FAIL（合计 44） | 44 PASS / 0 FAIL |
| `phase3t-e2e` | **16** | **0** | 0 | 15 PASS / 1 FAIL（合计 16） | 15 PASS / 1 FAIL（合计 16） |
| 合计 | **129** | **0** | **0** | 114 PASS / 15 FAIL | 128 PASS / 1 FAIL |

跑批器自检行：`=== ALL: 129 PASS / 0 FAIL / 0 SKIP（0 个套件有红）===` ·
`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===`

### 3.2 断言守恒（3512 的前提）

- **执行条数逐套件等值**：69 / 44 / 16，与 C52 红点轮（合计相同）与起链基线**完全一致**
  ⇒ 本环**没有新增也没有删除任何断言**，只在断言内部改了等待口径与取样口径。
- **源码侧交叉核对**：`record(` 出现次数 = phase3m **69** / phase3o **45** / phase3t **16**
  （phase3o 源码 45 处 `record(`、实际执行 44 条 ⇒ 有 1 条位于条件分支内未走到，**C52 与本轮同此形态**，非本环引入）。
- 全量 L1 的 **断言总数 3512 / 112 套 / SKIP 5** 由**环 3**取样（本环只跑目标三套件，符合计划红线 7「只有环 3 跑全量 L1」）。

### 3.3 改动范围（`git diff --numstat`，只读）

```
30	12	tools/suites/phase3m-e2e.cjs
14	5	tools/suites/phase3o-e2e.cjs
6	1	tools/suites/phase3t-e2e.cjs
```

⇒ 改动**全部落在环 2 声明写集内**；`src/` · `resources/` · `electron/` · `tools/run-gui-suites.cjs` · `tools/lib/` · `tools/fixtures/` **零改动**；
**零 git 写**（未执行 commit/push/tag/stash/checkout）。

### 3.4 Y1（启动器修复端到端）在环 2 仍成立

- `node tools/relay-wiring-check.cjs` → **`WIRING_CHECK action=ok checks=12`**（exit 0，本环跑批前后各一次均为 ok）
- 起链 prompt 的 completionRule 标记 `(the driver reads` 仍**只由启动器渲染**、本环**零手改标记**
  （本环只改了 stage 号 / artifact 名 / session uuid / 链专属 STAGE PLAN 四类内容，见 §5）。

### 3.5 门禁四表在本环的覆盖

| 表 | 本环 | 归属 |
|---|---|---|
| wiring `action=ok checks=12` | ✅ 本环实测 | 本环 + 环 3 |
| guard 46/46 | 未跑 | **环 3**（计划 §2 阶段划分） |
| capture 237/0 | 未跑 | **环 3** |
| ps-decode 35/0 | 未跑 | **环 3** |

---

## §4 本环纪律自证

| 纪律 | 自证 |
|---|---|
| 只落声明写集 | `git diff --numstat` 只有三个套件文件（§3.3）；夹具两文件未改 |
| 零产品码改动 | 未写 `electron/` · `src/` · `resources/`（环 1 已坐实产品无缺陷，无需动产品码） |
| 零 git 写 | 未执行任何 `git commit/push/tag/stash/checkout` |
| 零删除 | 未执行任何 `rm` / `Remove-Item`；只停掉了**本轮跑批自己拉起的两个夹具进程**（pid 727824 / 730844），非文件删除 |
| 不重复跑旧套件 | 本环只跑目标三套件（计划红线 7） |
| 台账闸门 | 三笔 patch 全部经 `docs/relay/relay-ledger.ps1`（`-DryRun` 后 `-Action commit -ExpectSha256`），未手改 `docs/relay.json` |
| 产物命名 | 唯一仓内新文件 `docs/relay/stage-2-c53-inventory.md`（链专属名）；历史归档件一字未碰 |
| 不编造证据 | 全部数字取自本轮一手跑批日志与只读命令输出 |

---

## §5 给环 3 的交接

### 5.1 环 3 必做（计划 §2 第 3 环 · Y4 + Y5）

1. **门禁四表**：guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `action=ok checks=12`（不得退化）。
2. **全量 L1**：与起链快照对拍 ⇒ **112 套 / 断言总数 3512 / SKIP 5**；**非额度型红 = 0**
   （provider 月度额度型红允许，须逐条附 429 文本；该额度窗 **2026-12-27 00:00 +08:00** 重置 ⇒ 链外复跑项）。
3. **跑批前置（硬）**：每轮跑批前 `Get-NetTCPConnection -LocalPort 8897,8898 -State Listen` 找属主，
   若是 `fixture-server.cjs` / `fixture-writer.cjs` 残留则 `Stop-Process -Id <pid> -Force`（**不得杀无关进程**），
   并确认 **electron 主进程数 = 0**；跑批器在端口被外部进程占用时会 **fail-closed 中止且不写 `gui-summary.txt`**（环 1 实测 4 次 abort）。
   本环跑批结束后已把本轮的两个夹具孤儿停掉并复查 `PORTS_FREE` + `electron_mains=0` ⇒ **环 3 可直接开跑**。

### 5.2 环 3 交棒环 4 时要带的事实

- 环 2 已把三套件修绿，**环 3 的全量 L1 里这三个套件应继续 0 红**；若仍红 ⇒ 说明修法不稳（轮询上限 30 s 不够），
  按「同一验收失败两次 ⇒ blocked」处理。
- 夹具同名覆盖宿主的副作用**仍未处置**（§2.3），按「已知副作用」在环 4 登记为开放项，不擅自改产品码。

### 5.3 环 3 的写集

`docs/relay/stage-3-c53-inventory.md` · `docs/relay/c53-stage3-*.json` · `docs/relay/next-relay-prompt.txt`
（**环 3 不应再改任何套件或产品码**：若发现必须改代码，属新缺陷 ⇒ 走 `blocked`，不要扩写集）。
