# C26 · 环 2 —— 实施（`previousState` 落地）

> 链 `relay-chain-20261204-213355` · 标签 `[1204-2133]` · 环 2/4（`relay-02of04`）· session `7d4e9a20-3b81-4c6f-9a2d-5e83b1047cf6` · 2026-12-04 21:39 起
> 计划文档：`docs/plan-relay-next23.md`（目标确认 B33 + 四环设计）
> 上一环产物：`docs/relay/stage-1-inventory.md`（环 1 的三条裁定，本环**逐字照做**）
> 写集：`tools/fixture-guard.cjs`（实现 + 内建自测）· `tools/run-gui-suites-selftest.cjs`（只增断言）· 本产物 + 台账 patch
> **产品码零改动 · 套件零改动 · `.ps1` 零字节改动 · 零新增依赖 · MCP 恒 27**

---

## 0. 台账起点核验 + 归档先行

| 判据 | 实测 |
|---|---|
| `docs/relay.json` | `status=running` · `current_stage=2` · `max_stages=4` ✓（与 `RELAY_STAGE=2` 一致） |
| 链锁 | `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=7d4e9a20-… ttl_s=1800`（本环起手 + 中途各续一次） |
| 环 1 产物 | `docs/relay/stage-1-inventory.md` 存在（已读，三条裁定见 §2） |

**归档先行（本环新增动作，与环 1 同纪律）**：`docs/relay/stage-2-inventory.md` 此前仍是 **C25 环 2 的产物**
（首行逐字 `# C25 · 环 2 —— 实施（显式 scope 负例落地）`）。本环要写同名文件 ⇒ **先复制**为
`docs/relay/stage-2-c25-inventory.md`（复制不删原件），两侧 sha256 **逐字相同**：

```
126b3fa26d173145d617aed496f34698b079bf650955b0b8020cf346a8323cd8 *docs/relay/stage-2-inventory.md
126b3fa26d173145d617aed496f34698b079bf650955b0b8020cf346a8323cd8 *docs/relay/stage-2-c25-inventory.md
```

> ⚠ **对环 1 交接说明的一处更正**：环 1 §7 写「环 4 待办：`-c25` 归档只剩 `stage-{2,3,4}`」。
> 那是按「环 4 再复制」设想写的，但**环 2 一旦覆盖 `stage-2-inventory.md`，C25 的环 2 产物就不可恢复**
> —— 环 1 对 `stage-1` 就是因此才当场归档。⇒ 本环已落第 2 份，**环 4 只需归档 `stage-{3,4}`**，并核对四份 `-c25` 副本齐备。

---

## 1. 改了什么（两个文件 · 逐处说明）

### 1.1 `tools/fixture-guard.cjs` —— 实现（3 处）

**(a) `ensureFixture`：留住「分类判定那一刻」的原始分类**（裁定 1）

```js
  const owner = await c.findOwner(spec.port)
  // C26：留住「分类判定那一刻」的原始分类（事实面）⇒ previousState。
  // force 降级只改处置分支（策略面），**不污染** previousState。
  const classified = classifyOwnerState(owner, spec, c.roundStartedAtMs)
  const base = {
    …
    startedAt: '',
    previousState: classified
  }
  let state = classified
  if (c.force && (state === 'fresh' || state === 'stale')) state = 'stale'
```

- `previousState` 放进 **`base`** ⇒ **八个分支全部继承**（`{...base, …}` 展开天然覆盖），**没有分支漏写**。
- **force 降级那行逐字未动**；`state` 仍是「处置后终态」，取值域仍是 `{fresh, foreign, failed}`。
- 分类结果**单独留住**（`classified`）——**不**用 `reason` 自由文本反推、**不**靠 mtime 猜、**不**在各分支各写一份分类。
- `owner` / `classified` 两行上移到 `base` 之前（`base` 的字段不依赖 `owner`，语义不变；`sha256File` 的相对次序不变）。

**(b) `buildAbortPayload`：中止标记载荷也带 `previousState`**（裁定 3）

```js
    reason: f.reason,
    // C26：处置前的世代分类（原始分类，force 不污染）。
    // 不做 || null / ?? '' ⇒ 记录缺该字段时值为 undefined，JSON.stringify 自动省略该键。
    previousState: f.previousState
```

**无 `|| null`、无 `?? ''`** ⇒ 传入缺该字段的记录时键**被 `JSON.stringify` 自动省略**，
不会产出 `"previousState": null`（R3 已闭合，实测见 §3.3）。

**(c) 内建自测：假世界加两个可注入项（纯增量，不改既有断言）**

| 位置 | 改动 | 理由 |
|---|---|---|
| `makeWorld` | 新增 `waitReleasedOk: o.waitReleasedOk !== false` | B6（陈旧 ⇒ 停后端口未释放）原本**无法构造** |
| `makeWorld` | `waitReleased` 改为条件返回（默认仍是 `{released:true, waitedMs:1, attempts:1}`） | 同上 |
| `runOne` | 新增 `force: opts.force === true` | B8/B9（force 路径）原本**无法构造** |

### 1.2 `tools/fixture-guard.cjs` —— 自测只增

- **⑨ 字段表收紧一行**（**授权项**，环 1 §4.2 明确要求）：
  `'repoCopySha256', 'tempCopySha256', 'drift'` ⇒ `'repoCopySha256', 'tempCopySha256', 'drift', 'previousState'`
  ⇒ 缺 `previousState` 即红 ⇒ **收紧**，非放宽。
- **新增 ⑪ 组 · 14 条断言**，覆盖 B1–B9 全部分支 + force 路径 + 取值域 + 两个核心可区分性。

### 1.3 `tools/run-gui-suites-selftest.cjs` —— 只增（3 条）

| 位置 | 新增断言 | 环境副作用 |
|---|---|---|
| ③ | `③ 中止标记带 previousState（处置前的世代分类）`（`previousState==='stale'`） | 无（纯内存） |
| ③ | `③ 记录缺 previousState 时序列化后省略该键（不写 null）` | 无（纯内存） |
| ④ | `④ 中止标记记着处置前的世代分类（previousState=foreign）` | **有**（T17④ 端到端会真停/重起 8898 在位夹具）⇒ **本环不跑**，留给环 3 |

既有 T17③/④ 断言**一字未改**（该文件 diff = **19 插入 / 0 删除**）。

---

## 2. 环 1 三条裁定的落地对照（逐条）

| 裁定 | 要求 | 本环实现 | 实测 |
|---|---|---|---|
| **裁定 1** | `previousState` = `classifyOwnerState()` **原样返回值**；force 不污染 | `base.previousState = classified`（force 降级前）；`state` 另算 | **B8 → `fresh`**（不是 `stale`）；**B9 → `stale`** ✓ |
| **裁定 2** | 取值域 = **四值** `missing/fresh/stale/foreign`；**`failed` 永不出现** | 取值直接来自分类函数，天然同域 | ⑪ 断言「⊆ 四值 且 ≠ failed」全绿 ✓ |
| **裁定 3** | 载体 = **世代清单 + 中止标记载荷**（两个都进） | `base` 落地 ⇒ 清单带；`buildAbortPayload` 显式映射 ⇒ 中止载荷带 | 清单实测带；中止载荷序列化实测带/缺两种形状都正确 ✓ |

**B1–B9 实测对照（⑪ 组逐条 PASS，输出见 §3.2）**

| 分支 | `previousState` | `state` | `action` |
|---|---|---|---|
| B1 缺失⇒起 | `missing` | `fresh` | `started` |
| B2 本轮新鲜⇒不动 | `fresh` | `fresh` | `none` |
| B3 陈旧⇒重起 | **`stale`** | `fresh` | `restarted` |
| B4 异主⇒fail-closed | `foreign` | `foreign` | `aborted` |
| B5 陈旧⇒停不掉 | `stale` | `failed` | `aborted` |
| B6 陈旧⇒端口未释放 | `stale` | `failed` | `aborted` |
| B7 缺失⇒起不来 | `missing` | `failed` | `aborted` |
| B8 force+本轮新鲜⇒重起 | **`fresh`** | `fresh` | `restarted` |
| B9 force+陈旧⇒重起 | `stale` | `fresh` | `restarted` |

**C26 要消掉的两处静默，现已消掉**（⑪ 组的两条核心断言全绿）：

- **B3 vs B8**：`previousState` 不同（`stale` vs `fresh`），而 `state`/`action` **同形** ⇒ 机器可分辨「上一代残留被换掉」与「操作者强制重起本轮新鲜夹具」。
- **B5/B6/B7**：`state` 同为 `failed`，但 `previousState` 分别 `stale`/`stale`/`missing` ⇒ 可分辨「上一代残留停不掉」与「本来就没有夹具」。

---

## 3. 实测证据（全部可复算）

### 3.1 台账与锁

| 证据 | 命令 | 结果 |
|---|---|---|
| 台账起点 | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action status` | 见 §6 收尾记录 |
| 链锁续心跳 | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action renew` | `LOCK_RENEWED holder=7d4e9a20-… ttl_s=1800`（21:39:46 · 21:42:01 两次） |

### 3.2 夹具守卫自测：**PASS 52 / FAIL 0**（改前 **38 / 0**）

```
node tools/fixture-guard.cjs --selftest
```

产物：`C:\Temp\c26-stage2-selftest.txt`（改前基线：`C:\Temp\c26-stage2-baseline-selftest.txt`）。

**断言名集合对拍（B-1 · 既有 38 条逐字未改）**

| 比对 | 结果 |
|---|---|
| 改前 PASS 名集合 **减去** 改后 PASS 名集合 | **空集**（38 条一条不少、一条没改名） |
| 改后 PASS 名集合 **减去** 改前 | 14 条，**全部是 ⑪ 组新增** |
| `FAIL` 断言行 | **0**（`rc=0`） |

> 改后 52 = 38（既有，逐字保留）+ 14（⑪ 新增）；⑨ 字段表那条**名字没变**，只是字段表**增了一个元素**。

### 3.3 中止载荷的序列化实测（纯内存 · 无环境副作用）

`C:\Temp\c26-stage2-abort-smoke.cjs` ⇒ **PASS 5 / FAIL 0**（产物 `C:\Temp\c26-stage2-abort-smoke.txt`）：

```
{"port":8898,"state":"foreign","action":"aborted","pid":1,"creationDate":"x","reason":"异主"}
{"port":8898,"state":"fresh","action":"restarted","pid":2,"creationDate":"x","reason":"陈旧属主被换掉","previousState":"stale"}
```

⇒ 缺 `previousState` 的记录**键被省略**（无 `null`）；带它的记录**保留**；**既有六个字段的顺序与取值逐字不变**。

### 3.4 diff 自审（B-1 / R4 / R7）

```
git diff --numstat -- tools/
81	6	tools/fixture-guard.cjs
19	0	tools/run-gui-suites-selftest.cjs
```

**两个文件的**删除行**共 6 行，逐行点名（`git diff -U0` 实测）**：

| # | 删除行 | 为什么删 | 替代物 |
|---|---|---|---|
| 1 | `    startedAt: ''` | base 字面量要加一个键 | `    startedAt: '',` + `    previousState: classified` |
| 2 | `  const owner = await c.findOwner(spec.port)` | 上移（`classified` 必须在 `base` 之前算出） | 同名行原样上移 |
| 3 | `  let state = classifyOwnerState(owner, spec, c.roundStartedAtMs)` | 分类结果已单独留住 | `  let state = classified`（force 降级行**逐字不动**） |
| 4 | `    reason: f.reason` | 中止载荷映射要加一个键 | `    reason: f.reason,` + `    previousState: f.previousState` |
| 5 | `      waitReleased: async () => ({ released: true, waitedMs: 1, attempts: 1 }),` | 假世界要能构造「端口未释放」 | 条件返回（**默认分支逐字等价**） |
| 6 | `        'repoCopySha256', 'tempCopySha256', 'drift'].every((k) => k in f),` | ⑨ 字段表**收紧**（授权项） | 同行追加 `, 'previousState'` |

**没有任何一条既有断言被删除或改写**（第 6 行是**授权的字段表收紧**，断言名与语义不变，只多要求一个键）。

**写集自证**：改动只落在 `tools/fixture-guard.cjs` · `tools/run-gui-suites-selftest.cjs` ·
`docs/relay/stage-2-inventory.md`（本产物）· `docs/relay/stage-2-c25-inventory.md`（归档副本）·
`docs/relay/next-relay-prompt.txt`（收尾要写）· 台账 patch 文件。
**产品码 / 套件 / `.ps1` / 依赖清单 / MCP 工具集：零改动**（`docs/relay/stage-1-inventory.md` 的 modified 状态是**环 1**留下的，非本环）。

### 3.5 改动后文件指纹

| 文件 | sha256 |
|---|---|
| `tools/fixture-guard.cjs` | `cdf4ad3d96057a46dcf01c7ecb89cc1251c02c4ebb6a03e0c8a0181bfa29d469` |
| `tools/run-gui-suites-selftest.cjs` | `b6d619de158cd365e2e15a363bb7f8281210fd850d80a026d77ca7d4187ef23a` |

`node --check` 两个文件 ⇒ `SYNTAX_OK`。

---

## 4. 本环**未**跑的门禁（及理由 · 全部留给环 3）

| 门禁 | 归属 | 本环为何不跑 |
|---|---|---|
| 跑批器自测 **159/0** | 环 3 | T17④ **真实停掉并重启 8898 在位夹具** ⇒ 属环境变更（环 1 §B-3 同口径）。本环只对 ③ 的**纯内存**部分做了等价冒烟（§3.3） |
| 差分器自测 **185/0** | 环 3 | 未改差分器；环 3 与 159/0 同批跑 |
| `pnpm typecheck` / `pnpm build` RC0 · MCP **27** | 环 3 | 本环只改 `tools/**` 的 `.cjs`（不进 tsconfig）；门禁统一在环 3 跑 |
| 全量 L1 | **不跑** | 计划红线（仅 `tools/**` 改动）⇒ L1 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）** |
| 真实 preflight（正例） | 环 3 | 需处置 8898 在位夹具（按环 1 §5 纪律） |

---

## 5. 交给环 3 的话

**环 3 = 实测对拍**。本环已把「实现」做完并自证，环 3 只需补齐**对拍与门禁**：

1. **门禁**：夹具守卫自测 **52/0**（本环已跑，环 3 复跑确认）· 跑批器自测 **159/0**（含本环新增的 T17③/④ 三条断言）· 差分器自测 **185/0** ·
   `pnpm typecheck` / `pnpm build` RC0 · MCP 工具数 **27**。
2. **正例**：用**环 1 的同一个探针**（`C:\Temp\c26-stage1-probe\probe.cjs`）跑改后的实现 ⇒
   逐分支断言「**删掉 `previousState` 后的记录 == 环 1 `branch-matrix.json` 里的记录**」（逐字段逐字节对拍，B-2）。
   预期：既有 13 键顺序与取值**逐字不变**，`previousState` 落在第 11 位。
3. **负例**：B1–B9 逐条实跑取证（`previousState` 列不再是「缺」）⇒ 落盘 `C:\Temp\c26-stage3-*`（**红线：不删**）。
4. **8898 在位夹具**：若环 3 要跑真实 preflight ⇒ **先二次核对属主命令行逐字匹配**仓内 `tools/fixtures/fixture-server.cjs`
   （环 1 实测 pid **341100**、`repoSha256==tempSha256==c4655761…`、`drift=false`、`creationDate=2026-12-04T20:41:48.943+08:00` ⇒ 相对任何新轮次均为 `stale`），
   **不得无主静默 kill**，收尾**如实登记 pid 变化**。
5. **归档提醒**：`-c25` 副本现已落 **2 份**（`stage-1-c25-inventory.md` · `stage-2-c25-inventory.md`）⇒ **环 4 只需归档 `stage-{3,4}`**，
   并核对四份齐备（复制不删原件）。
6. **环 4 仍欠人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
   README §5.176 + §8 + 目录行「171 个阶段」；`task.md` 第一百七十一阶段。

---

## 6. 收尾台账记录

| 动作 | 凭据 |
|---|---|
| 本环 patch 文件 | `docs/relay/c26-stage2-done.json`（`stage_done=2` + `bump_current_stage` + `next_session_id`） |
| 下一环 session id | `64938a22-e2d4-4474-b2be-7f5a2f148e64`（本环 `crypto.randomUUID()` 新分配，**不复用任何被杀环 id**） |
| 台账 sha256 | 起点与提交后值见收尾回执（CAS 同一笔提交） |
