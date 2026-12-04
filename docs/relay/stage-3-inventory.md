# C26 · 环 3 —— 实测对拍（自测 + 正例 + 负例）

> 链 `relay-chain-20261204-213355` · 标签 `[1204-2133]` · 环 3/4（`relay-03of04`）· session `64938a22-e2d4-4474-b2be-7f5a2f148e64` · 2026-12-04 21:59 起
> 计划文档：`docs/plan-relay-next23.md`（环 3 段：门禁 · 正例 · 负例 · 不跑全量 L1）
> 上一环产物：`docs/relay/stage-2-inventory.md`（环 2 已落地实现；**本环零产品码改动**）
> 写集：`docs/relay/stage-3-inventory.md`（本产物）· `docs/relay/stage-3-c25-inventory.md`（归档副本）· `docs/relay/c26-stage3-*.json` · `docs/relay/next-relay-prompt.txt` · 台账 patch
> **产品码零改动 · 套件零改动 · `.ps1` 零字节改动 · 零新增依赖 · MCP 恒 27**

---

## 0. 起点核验 + 锁

| 判据 | 实测 |
|---|---|
| `docs/relay.json` | `status=running` · `current_stage=3` · `max_stages=4` ✓（与 `RELAY_STAGE=3` 一致；`3 ≤ 4`） |
| 台账 sha256（起点） | `8198FDC6AC162CB1E83F059BFBD772FA327843D368066D6C0283FCA2FF7C55FC` |
| 链锁 | `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=64938a22-… ttl_s=1800`（21:59:17） |
| 上一环产物 | `docs/relay/stage-2-inventory.md` 已读（§5 交接的三条要求逐条兑现，见 §2–§4） |

**本环不实施、不改实现**：环 2 的实现已落盘（`git diff --numstat` = `81/6` + `19/0`），
本环**只做对拍与门禁**，写集不含 `tools/**`。

**归档先行**：本文件此前仍是 **C25 环 3 的产物**（首行逐字 `# C25 · 环 3 —— 实测对拍（自测 + 正例 + 负例）`）。
本环要写同名文件 ⇒ **先复制**为 `docs/relay/stage-3-c25-inventory.md`（复制不删原件），两侧 sha256 **逐字相同**：

```
ed68250c975d75afecaf6fab038b879912ec640a8a1934f5dc4ef8d8479e2e23 *docs/relay/stage-3-inventory.md
ed68250c975d75afecaf6fab038b879912ec640a8a1934f5dc4ef8d8479e2e23 *docs/relay/stage-3-c25-inventory.md
```

> 沿用环 1 / 环 2 的同纪律（**覆盖前当场归档**，不把风险留给末环）⇒ 环 4 只需再归档 `stage-4` 一份。

---

## 1. 门禁汇总（全部实测 · 可复算）

| 门禁 | 基线 | 本环实测 | 判定 |
|---|---|---|---|
| 夹具守卫自测 `node tools/fixture-guard.cjs --selftest` | 38 / 0 | **PASS 52 / FAIL 0**（rc=0） | ✅ 38 条一条不少 + 14 条新增 |
| 跑批器自测 `node tools/run-gui-suites-selftest.cjs` | 159 / 0 | **PASS 162 / FAIL 0**（rc=0） | ✅ 159 条一条不少 + **3 条新增**（见 §1.1） |
| 差分器自测 `node tools/regress-diff-selftest.cjs` | 185 / 0 | **PASS 185 / FAIL 0**（rc=0） | ✅ 逐字不变 |
| `pnpm typecheck` | RC0 | **rc=0**（`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`） | ✅ |
| `pnpm build` | RC0 | **rc=0**（`✓ built in 267ms`） | ✅ |
| MCP 工具数 | 27 | **27**（`resources/mcp/host-server.mjs` 的 `TOOLS` 数组 L245–674，27 条 `name: 'ecclaw_*'`；MCP 文件零改动） | ✅ |
| 全量 L1 | **不跑** | **不跑** —— 计划红线：仅 `tools/**` 改动 ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | ✅ 按红线 |

### 1.1 跑批器自测口径更正（**159 → 162**，不是回归）

判据原文写「跑批器自测 **159/0**」。实测是 **162 / 0**。这不是回归，是**环 2 新增了 3 条断言**：

```
PASS T17 · ③ 中止标记带 previousState（处置前的世代分类）
PASS T17 · ③ 记录缺 previousState 时序列化后省略该键（不写 null）
PASS T17 · ④ 中止标记记着处置前的世代分类（previousState=foreign）
```

**静态断言名集合对拍（HEAD vs 现版，`tools/run-gui-suites-selftest.cjs`）**

| 比对 | 结果 |
|---|---|
| 基线断言名 **减** 现版（= 丢了哪些既有断言） | **空集** |
| 现版 **减** 基线（= 新增） | 恰为上述 **3 条**，与环 2 声明逐字一致 |

（静态名 160 → 163；运行期 PASS 行 162，因部分 `check` 在循环里多次产生。）
`git diff --numstat -- tools/run-gui-suites-selftest.cjs` = **19 插入 / 0 删除** ⇒ 无既有断言被改写。

### 1.2 夹具守卫既有 38 条逐字未改（运行时名集合对拍）

把 `HEAD:tools/fixture-guard.cjs` 抽到 `C:\Temp\c26-stage3-probe\head-repo\tools\`（**只读 `git show`，零仓库改动**），
连同**同内容**的 `fixtures/fixture-writer.cjs`（sha256 `ab8c3d76…bf55e`，与仓内逐字相同）
⇒ 其 `__dirname/fixtures` 解析正常，两版算出同样的 `repoCopySha256`。分别跑 `--selftest` 后对拍 PASS 行：

| 比对 | 结果 |
|---|---|
| 基线 PASS 行 **减** 现版 | 仅剩汇总行 `PASS 38 / FAIL 0`（**汇总行文本随计数变，非断言名**）⇒ **既有 38 条断言一条不少、一条没改名** |
| 现版 **减** 基线 | 汇总行 `PASS 52 / FAIL 0` + **⑪ 组 14 条**（B1…B9 各取值 + 取值域 + 两条可区分性 + 清单带字段） |

**静态**断言名对拍同结论：基线 38 个名字 → 现版 43 个名字，**基线减现版 = 空集**，新增 5 个名字
（⑪ 组 14 条运行期断言由 5 个名字承载，B1–B9 的逐分支断言在循环里）。

---

## 2. （a）逐字节对拍 —— 既有 13 键投影逐字不变

### 2.1 探针（与环 1 **逐字同一**的假世界 + 环外副本）

- 环 1 探针 `C:\Temp\c26-stage1-probe\probe.cjs`（sha256 `c9aeafd5…7753`）**原样保留未改**。
  ⚠ 它会**覆写** `C:\Temp\c26-stage1-probe\branch-matrix.json`（环 1 基线）⇒ **本环没有直接跑它**。
- 本环在 `C:\Temp\c26-stage3-probe\` 下另起一份 `probe-stage3-projection.cjs`：
  **假世界 / 分支表 / 端口 / 轮次起点逐字照抄环 1**（`makeWorld` 与 `BRANCHES` 两段逐字相同），
  只把输出目录换成 `c26-stage3-probe`，并**加了三重对拍 + 落盘**。
- 环 1 的落盘证据（9 份 `fixture-generation.json` + `branch-matrix.json`）**原封未动**（sha256 `0357ac32…f6a`）。

### 2.2 三重对拍（9 分支 × 5 项 = **45 PASS / 0 FAIL**）

| 对拍 | 手段 | 口径 |
|---|---|---|
| **D1 落盘级** | 环 3 落的 `C:\Temp\c26-stage3-probe\logs\<B>\fixture-generation.json` 记录 **删掉 `previousState` 后** vs 环 1 落的 `C:\Temp\c26-stage1-probe\logs\<B>\fixture-generation.json` 记录 | **逐字节相同**（9/9） |
| **D2 内存级** | 改后实现 vs **HEAD(024442a) 版实现**（`git show` 抽到 `C:\Temp`，零仓库改动）全记录 | **逐字节相同**（9/9） |
| **D3 行级** | 环 3 行 vs 环 1 `branch-matrix.json` 行的九项（`state`/`action`/`pid`/`verdict`/`reason`/`killed`/`started`/`manifestTopKeys`/`manifestFixtureKeys`） | **九项全一致**（9/9） |
| **E3 键序** | `previousState` 的位置 + 既有 13 键顺序 | `previousState` 在 **第 11 位**（0 基 10）；既有 13 键顺序与环 1 **逐字相同** |

**规范化声明（唯一一处、逐键声明、不隐藏任何差异）**

`started` / `restarted` 两个动作的 `creationDate` 与 `startedAt` 是**处置那一刻的墙钟**
（假世界 `startFixture` 用 `new Date()`、实现里 `startedAt` 也是 `new Date().toISOString()`）
⇒ 两次运行必然相差毫秒。规范化**只**把这两个键换成固定占位串 `'<TS>'`，且**先断言其原值确为 ISO 时间戳**
（不满足即抛错，不静默放行）；其余 11 键**逐字节原样比对（含键序）**。
D2 另有一条 `scriptPath` 规范化：改后实现在仓内、HEAD 版被抽到 `C:\Temp` ⇒ 绝对前缀必然不同，
**只把各自实现根目录前缀换成 `'<REPO>'`**，相对部分逐字参与比对。
两个版本各自的规范化键清单都记进了 `stage3-projection.json`，逐条可查。

> 结论：**清单里除了多出的 `previousState` 这一个键，既有字段逐字节没动过。**
> 这正是「纯增量」的实测证据（环 1 §3 的 B-2 / A-1）。

---

## 3. （b）负例取证 —— `previousState` 列不再是「缺」

环 1 的现状缺口是 **0/9 分支带 `previousState`**。本环实测 **9/9 带**，取值逐条落在环 1 裁定表上：

| 分支 | 场景 | `previousState`（处置前分类） | `state`（处置后终态） | `action` | 与环 1 裁定一致 |
|---|---|---|---|---|---|
| B1 | 端口无属主 ⇒ 起夹具 | `missing` | `fresh` | `started` | ✅ |
| B2 | 属主本轮新鲜 ⇒ 不动 | `fresh` | `fresh` | `none` | ✅ |
| B3 | 属主是夹具但陈旧 ⇒ 精确停 + 重起 | **`stale`** | `fresh` | `restarted` | ✅ |
| B4 | 属主非夹具 ⇒ fail-closed | `foreign` | `foreign` | `aborted` | ✅ |
| B5 | 陈旧 ⇒ 精确停失败 | `stale` | `failed` | `aborted` | ✅ |
| B6 | 陈旧 ⇒ 停后端口未释放 | `stale` | `failed` | `aborted` | ✅ |
| B7 | 缺失 ⇒ 起夹具失败 | `missing` | `failed` | `aborted` | ✅ |
| B8 | force + 本轮新鲜 ⇒ 降级后重起 | **`fresh`**（**不是** `stale`） | `fresh` | `restarted` | ✅ |
| B9 | force + 陈旧 ⇒ 重起 | `stale` | `fresh` | `restarted` | ✅ |

**取值域**：9/9 落在 `{missing, fresh, stale, foreign}`；`failed` **一次都没出现**（`failed` 只出现在 `state` 里）。
（断言写在环 2 的自测 ⑪ 组里：`⊆ 四值` **且** `≠ 'failed'`，本环复跑全绿。）

**C26 要消掉的两处静默，逐条消掉了（机器可分辨）**

| 静默 | 改前 | 改后 |
|---|---|---|
| B3（上一代残留被换掉） vs B8（操作者强制重起本轮新鲜夹具） | `state=fresh` + `action=restarted` **完全同形**，机器分不出 | `previousState` = `stale` vs `fresh` ⇒ **可分辨**（`state`/`action` 仍同形，正是 `previousState` 的增量价值） |
| B5/B6（上一代残留停不掉） vs B7（本来就没有夹具） | `state=failed` + `action=aborted` + `reason` 自由文本 ⇒ 同形 | `previousState` = `stale`/`stale` vs `missing` ⇒ **可分辨** |

**取证落盘（红线：不删）**：`C:\Temp\c26-stage3-probe\`
（`stage3-projection.json` · `logs\<B>\fixture-generation.json` ×9 · `logs-old\<B>\…` ×9 ·
`probe-stage3-projection.cjs` · `head-repo\`（HEAD 版实现沙盒）· `assert-name-diff.cjs` ·
`fg-head-selftest.txt` · `names-head.txt` · `names-new.txt`）
另有：`C:\Temp\c26-stage3-selftest.txt` · `c26-stage3-differ-selftest.txt` · `c26-stage3-runner-selftest.txt` ·
`c26-stage3-typecheck.txt` · `c26-stage3-build.txt` · `c26-stage3-8898-before.txt` ·
`c26-stage3-8898-after-runner.txt` · `c26-stage3-8898-final.txt` · `c26-stage3-8897-before.txt` ·
`c26-stage3-ports-before.txt` · `c26-stage3-preflight-run.txt` · `c26-stage3-preflight\`（正例清单）。

---

## 4. 正例：真实 preflight（8898 在位夹具）—— **本链要修的那个静默，在真机发生了**

环 1 §5 的处置纪律：处置前**二次核对**属主命令行逐字匹配仓内 `tools/fixtures/fixture-server.cjs`；
不匹配则一律不处置；处置走 `ensureFixture` 自带纪律（精确停 ⇒ 等释放 ⇒ 重起）。

**处置前核对（`node tools/fixture-guard.cjs status --port=8898`）**

```
port=8898 state=stale pid=238784 name=node.exe creationDate=2026-12-04T22:03:55.184+08:00
    cmd="D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs
    script=fixture-server.cjs repoSha256=c4655761…0ce26 tempSha256=c4655761…0ce26 drift=false
```

⇒ 命令行**逐字**匹配仓内夹具 ⇒ 「在位夹具」，按纪律处置（**无无主静默 kill**）。

**真实 preflight（只跑 8898；8897 不跑，见下）**

```
node tools/fixture-guard.cjs ensure --port=8898 --log-dir=C:/Temp/c26-stage3-preflight
→ port=8898 state=fresh action=restarted pid=240876 creationDate=2026-12-04T22:05:31.084+08:00
   已精确终止匹配的夹具属主（pid=238784）；夹具已起来（属主 pid=240876）
   世代清单：C:\Temp\c26-stage3-preflight\fixture-generation.json
```

**落盘的世代清单记录（逐字）**

```json
"8898": {
  "port": 8898, "scriptPath": "...\\tools\\fixtures\\fixture-server.cjs",
  "scriptSha256": "c4655761…0ce26", "repoCopySha256": "c4655761…0ce26",
  "tempCopySha256": "c4655761…0ce26", "drift": false,
  "pid": 240876, "name": "node.exe",
  "creationDate": "2026-12-04T22:05:31.084+08:00",
  "startedAt": "2026-12-04T14:05:33.163Z",
  "previousState": "stale",
  "state": "fresh",
  "action": "restarted",
  "reason": "已精确终止匹配的夹具属主（pid=238784）；夹具已起来（属主 pid=240876）"
}
```

**这就是 C26 的靶心场景在真机上的样子**：
一条**真被重起的陈旧夹具**，清单里 `state=fresh`（处置后终态）、`action=restarted`，
而 **`previousState=stale`** 把「处置之前它是上一代的残留」**机器可读地**记了下来。
改前这条记录读起来就是「一个 fresh 夹具被重启了」——**静默消掉**。

**8898 处置前后 pid 变化（如实登记）**

| 时点 | pid | creationDate | 处置 |
|---|---|---|---|
| 环 1 起（只读探测） | 341100 | 2026-12-04T20:41:48.943+08:00 | 未处置 |
| 环 3 跑批器自测前 | 341100 | 同上 | 跑批器自测 **T17④** 真实停掉并重起了 8898 ⇒ pid → **238784**（creationDate 2026-12-04T22:03:55.184+08:00，命令行仍逐字匹配仓内夹具，drift=false） |
| 环 3 真实 preflight 前 | 238784 | 2026-12-04T22:03:55.184+08:00 | 二次核对命令行 ⇒ 处置（精确停 ⇒ 等释放 ⇒ 重起）⇒ pid → **240876**（creationDate 2026-12-04T22:05:31.084+08:00） |
| 环 3 收尾 | **240876** | 2026-12-04T22:05:31.084+08:00 | **在位夹具，监听中**（命令行逐字匹配仓内夹具、drift=false） |

**未碰的**：8897（**始终 `missing`，未起任何新夹具进程**，避免留孤儿）·
9223 / 9231 / 9238 / 9239（**全程不碰**，收尾实测仍无监听）· `C:\Temp` 遗留（一律不删）·
5 个链前遗留 untracked（不提交也不删）。

---

## 5. 写集自证（产品码 / 套件 / `.ps1` / 依赖零改动）

```
git status --porcelain --untracked-files=all
 M docs/relay/stage-1-inventory.md      ← 环 1
 M docs/relay/stage-2-inventory.md      ← 环 2
 M tools/fixture-guard.cjs               ← 环 2（81 插入 / 6 删除）
 M tools/run-gui-suites-selftest.cjs     ← 环 2（19 插入 / 0 删除）
?? docs/plan-relay-next23.md  ?? docs/relay.json
?? docs/relay/c26-stage{1,2}-{append,done}.json
?? docs/relay/stage-{1,2}-c25-inventory.md
?? electron/shared/clear-data.js  ?? electron/shared/types.js  ?? launch-ecclaw.vbs
?? resources/mcp/canvas-server.mjs  ?? src/logo_ec.psd      ← 链前遗留 5 个，未提交未删
```

- **本环（环 3）自己写的东西**：`docs/relay/stage-3-inventory.md`（本产物）· `docs/relay/stage-3-c25-inventory.md`（归档副本）·
  `docs/relay/c26-stage3-append.json` · `docs/relay/c26-stage3-done.json` · `docs/relay/next-relay-prompt.txt` · 台账 patch。
- `git diff --numstat` 全仓：**没有任何产品码 / 套件 / `.ps1` 条目** ⇒ `.ps1` **零字节改动**成立。
- MCP 文件（`resources/mcp/host-server.mjs`）**零改动** ⇒ 工具数 **27** 不变。
- 依赖清单**未改** ⇒ 零新增依赖。
- 环外证据全在 `C:\Temp\c26-stage3-*` ⇒ **不在仓内**，不污染工作树。

---

## 6. 交给环 4 的话

**环 4 = 收尾交接**。本环的对拍与门禁已全绿，环 4 只剩**收官与交人工**：

1. **归档先行（环 4 第一件事）**：`-c25` 副本现已落 **3 份**（`stage-1-c25-inventory.md` · `stage-2-c25-inventory.md` ·
   `stage-3-c25-inventory.md`〔本环落〕）。环 4 只需把 **`stage-4-inventory.md` 复制**为 `stage-4-c25-inventory.md`
   （**复制不删原件**），再核对**四份 `-c25` 副本齐备**。
   ⚠ `stage-4-inventory.md` 现在装的是 **C25 环 4 的产物** ⇒ **必须先复制再覆盖**（否则 C25 环 4 产物不可恢复）。
2. **收官总账** `docs/relay/stage-4-inventory.md`。
3. **台账两笔 patch**：`append_stage`（stage 4 条目）→ `stage_done=4` + `set_status=done` + **空** `next_session_id`
   + `bump_current_stage`（同笔）⇒ 之后 `current_stage(5) > max_stages(4)` 且全部 done ⇒ **完成信号，不是故障**。
4. **释放链锁**：`relay-lock.ps1 -Action release -SessionId <环 4 自己的 RELAY_SESSION_ID>`。
   **不要**再起下一环（末环不 `relay-spawn`）。
5. **交人工**（环 4 不做 git 写）：git commit + push（**禁 `git add -A`**）；
   活台账 `docs\relay.json` **move 腾位**（不 copy！否则下一链起不来）；
   README §5.176 + §8「当前状态（2026-12-04 · C26）」+ 目录行「171 个阶段」；`task.md` 第一百七十一阶段。
6. **交人工时附上的实测结论**：C26 目标达成且逐字节无回归（见 §1–§4）；
   真实 preflight 已证明 `previousState=stale` 落盘；8898 在位夹具当前 pid **240876**（仓库夹具、drift=false）。
7. **不跑全量 L1** 的理由已写明（仅 `tools/**` 改动 ⇒ 沿用 3202/0/4 基线），交人工时原样转述即可。

**本环结论：C26 的验收判据全部闭合（正例 + 负例 + 门禁 + 零回归），无 open blocked 项。**
