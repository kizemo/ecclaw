# C26 · 环 4 —— 收尾交接（链终环）

> 链 `relay-chain-20261204-213355` · 标签 `[1204-2133]` · 环 4/4（`relay-04of04`）· session `79e529ec-0a11-4432-a517-a35452c9212a` · 2026-12-04 22:12 起
> 计划文档：`docs/plan-relay-next23.md`（环 4 段：收官总账 · C25 同名产物归档 · 台账两笔 patch · 放锁 · 交人工）
> 上一环产物：`docs/relay/stage-3-inventory.md`（环 3 已把门禁 / 正例 / 负例 / 逐字节对拍全跑绿；**本环零代码改动**）
> 写集：`docs/relay/stage-4-inventory.md`（本产物）· `docs/relay/stage-4-c25-inventory.md`（归档副本）· `docs/relay/c26-stage4-*.json` · 台账 patch
> **产品码零改动 · 套件零改动 · `.ps1` 零字节改动 · 零新增依赖 · MCP 恒 27 · 本环零 git 写**

---

## 0. 结论速览

**C26 的验收判据全部闭合，链可收官。**

| 项 | 结论 |
|---|---|
| 目标 | 夹具世代清单每条记录补 `previousState`（处置前的世代分类）⇒ **消掉「被重起的陈旧夹具读起来像 fresh」这一静默** |
| 实施（环 2） | `tools/fixture-guard.cjs` **+81 / −6** + `tools/run-gui-suites-selftest.cjs` **+19 / −0**；产品码 / 套件 / `.ps1` / 依赖零改动 |
| 门禁（环 3 首跑 + 环 4 复跑） | 夹具守卫自测 **52/0** · 跑批器自测 **162/0** · 差分器自测 **185/0** · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27** |
| 零回归 | **9 分支 × 5 项 = 45 PASS / 0 FAIL** 逐字节对拍；既有 13 键**逐字节未变**（只多出一个 `previousState`） |
| 负例 | B1–B9 **9/9 带 `previousState`**（改前 0/9）；取值域四值，`failed` 一次都没出现 |
| 正例 | 真实 preflight 在 8898 在位夹具上落盘 `previousState=stale` + `state=fresh` + `action=restarted` ⇒ **靶心场景机器可读** |
| 全量 L1 | **不跑**（仅 `tools/**` 改动）⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）** |
| 开放项 | **无 open blocked 项**；台账 `blocked_on=[]` |
| 交给人 | git commit + push（**禁 `git add -A`**）· 活台账 `docs/relay.json` **move** 腾位 · README §5.176 + §8 + 目录行 · `task.md` 第一百七十一阶段 |

---

## 1. 四环产物齐备性核对表

### 1.1 本链（C26）四环产物

| 环 | 产物 | session | 状态 | 台账 patch |
|---|---|---|---|---|
| 1 · 取证与口径裁定（零改动） | `docs/relay/stage-1-inventory.md` | `102c66a4-aae6-4186-9c87-bb77af5c6843` | done | `c26-stage1-append.json` + `c26-stage1-done.json` |
| 2 · 实施（`previousState` 落地） | `docs/relay/stage-2-inventory.md` | `7d4e9a20-3b81-4c6f-9a2d-5e83b1047cf6` | done | `c26-stage2-append.json` + `c26-stage2-done.json` |
| 3 · 实测对拍（门禁 + 正例 + 负例 + 逐字节） | `docs/relay/stage-3-inventory.md` | `64938a22-e2d4-4474-b2be-7f5a2f148e64` | done | `c26-stage3-append.json` + `c26-stage3-done.json` |
| 4 · 收尾交接（本环） | `docs/relay/stage-4-inventory.md` | `79e529ec-0a11-4432-a517-a35452c9212a` | done | `c26-stage4-append.json` + `c26-stage4-close.json` |

**本链台账 patch 共 8 笔**（每环 2 笔：`append_stage` → `stage_done`）。

### 1.2 C25 历史副本（归档，不得覆盖）

四份 `-c25` 副本**齐备**，sha256 两侧逐字核对（复制不删原件）：

```
d0b89c8977cf68b1a2d2037f6b6ba436eda997d75a5f970e83d1aa2618fc0f06 *docs/relay/stage-1-c25-inventory.md
126b3fa26d173145d617aed496f34698b079bf650955b0b8020cf346a8323cd8 *docs/relay/stage-2-c25-inventory.md
ed68250c975d75afecaf6fab038b879912ec640a8a1934f5dc4ef8d8479e2e23 *docs/relay/stage-3-c25-inventory.md
4ce212108f8851cee751d798885f6de1697982d2a6aedaa4351d51184c37c112 *docs/relay/stage-4-c25-inventory.md
```

**归档先行**：本环动手前 `docs/relay/stage-4-inventory.md` 装的是 **C25 环 4 的产物**
（原文件 sha256 `4ce21210…c112`，Dec 4 20:45）⇒ **先复制**为 `stage-4-c25-inventory.md`，
两侧 sha256 **逐字相同**（`4ce21210…c112`），再覆盖写入本环产物。

| 副本 | 谁落的 | sha256 | 现状 |
|---|---|---|---|
| `stage-1-c25-inventory.md` | 环 1 | `d0b89c89…0f06` | ✅ 与源逐字相同 |
| `stage-2-c25-inventory.md` | 环 2 | `126b3fa2…3cd8` | ✅ 与源逐字相同 |
| `stage-3-c25-inventory.md` | 环 3 | `ed68250c…e23` | ✅ 与源逐字相同 |
| `stage-4-c25-inventory.md` | **本环** | `4ce21210…c112` | ✅ 与源逐字相同（复制即归档） |

> 沿用环 1 / 环 2 / 环 3 的同纪律（**覆盖前当场归档**，不把风险留给末环）。

---

## 2. 收官总账（一页）

### 2.1 C26 做了什么

夹具世代清单（`tools/fixture-guard.cjs` 落的 `LOG_DIR/fixture-generation.json`）的每条夹具记录，
此前只写 `state` = **处置后终态**。于是一条**被重起的上一代残留**（`state=fresh` + `action=restarted`）
与一条**被操作者强制重起的本轮新鲜夹具**（同样 `state=fresh` + `action=restarted`）
在清单里**读起来完全同形** —— 机器看不出「这轮原本是 stale」。

C26 给每条记录补一个 **`previousState`** = **该轮处置之前（分类判定那一刻）** 的世代分类，
取值域四值 `missing` / `fresh` / `stale` / `foreign`，**机器可读**。

### 2.2 判定口径 A1–A3（环 1 裁定 → 环 2 实施 → 环 3 实测闭环）

| # | 裁定 | 理由 | 落地与实测 |
|---|---|---|---|
| **A1** | `previousState` = **原始** `classifyOwnerState` 结果；`force` 降级**不污染**它 | `previousState` 是**证据面**、`force` 是**策略面**；把一个「按 CreationDate 判为新鲜」的属主记成 `stale` 会**误指上一代**。且 `(previousState, action)` 唯一编码「为什么动了它」 | B8（force + 本轮新鲜）= **`fresh`**（**不是** `stale`）；B9（force + 陈旧）= `stale`；`force` 降级行**逐字保留** |
| **A2** | 取值域 = **四值** `missing`/`fresh`/`stale`/`foreign`；`failed` **永不**入列 | `failed` 是**处置后终态**，不是分类；混进去会让 `previousState` 失去「分类」语义 | 9/9 落在四值；`failed` **一次都没出现**（只出现在 `state`）；断言写死「⊆ 四值 **且** ≠ `'failed'`」 |
| **A3** | 载体 = 世代清单 **与** 中止载荷 `gui-run-abort.json` **两者都带** | preflight **总是**写清单（哪怕 fail-closed）⇒ 同一轮两份产物都在，**形状不能一边有一边没有**；`state=failed` 恰是**世代证据最该在**的地方（B5/B6/B7 此前不可区分）；且 `gui-run-abort.json` **仓内零代码消费者** ⇒ 纯增量 | 中止载荷用 `previousState: f.previousState`，**无 `|| null`、无 `?? ''`** ⇒ `JSON.stringify` 在缺键时**省略该键**（不写 `null` 垃圾）；自测两条纯内存断言 + 一条端到端断言 |

**A1/A2/A3 的判读表（写进文档，机器与人都能用）**

| `(previousState, action)` | 含义 |
|---|---|
| `(missing, started)` | 本轮**起**的夹具 |
| `(fresh, none)` | **未动**（本轮新鲜的夹具） |
| `(stale, restarted)` | **上一代残留被换掉** |
| `(fresh, restarted)` | 操作者**强制重起**了一个本轮新鲜的夹具（`force` 的证据面） |
| `(stale, aborted)` / `(missing, aborted)` | 处置**失败**（`state=failed`）⇒ 靠 `previousState` 区分「停不掉」与「本来就没有」 |

### 2.3 门禁结果（环 3 首跑 · 环 4 复跑）

| 门禁 | 基线 | 实测 | 判定 |
|---|---|---|---|
| 夹具守卫自测 `node tools/fixture-guard.cjs --selftest` | 38 / 0 | **PASS 52 / FAIL 0**（rc=0） | ✅ 既有 38 条一条不少 + 新增 ⑪ 组 14 条 |
| 跑批器自测 `node tools/run-gui-suites-selftest.cjs` | 159 / 0 | **PASS 162 / FAIL 0**（rc=0） | ✅ 判据写 159，环 2 恰增 **3** 条 ⇒ **非回归**（静态断言名差集为证，`git diff --numstat` = 19/0） |
| 差分器自测 `node tools/regress-diff-selftest.cjs` | 185 / 0 | **PASS 185 / FAIL 0**（rc=0） | ✅ 逐字不变 |
| `pnpm typecheck` | RC0 | **rc=0** | ✅ |
| `pnpm build` | RC0 | **rc=0**（✓ built in 267ms） | ✅ |
| MCP 工具数 | 27 | **27**（`resources/mcp/host-server.mjs` TOOLS 数组 L245–674；MCP 文件零改动） | ✅ |
| 全量 L1 | **不跑** | **不跑** —— 仅 `tools/**` 改动 ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）** | ✅ 按红线 |

**本环（环 4）亲跑复跑**：夹具守卫自测 **PASS 52 / FAIL 0**
（尾行 `=== 自测结果：PASS 52 / FAIL 0` / `=== 全部通过`）——
自测走**注入的假属主** + `SELFTEST_LOG_DIR`，**不碰真实端口、不动 8898**。

### 2.4 零回归证据（逐字节，不靠肉眼）

**9 分支 × 5 项 = 45 PASS / 0 FAIL**（环 3 落盘 `C:\Temp\c26-stage3-probe\stage3-projection.json`）：

| 对拍 | 口径 | 结果 |
|---|---|---|
| **D1 落盘级** | 环 3 清单记录**删掉 `previousState` 后** vs 环 1 落盘记录 | 逐字节相同（9/9） |
| **D2 内存级** | 改后实现 vs **HEAD(024442a) 版实现**（`git show` 抽到 `C:\Temp`，零仓库改动） | 逐字节相同（9/9） |
| **D3 行级** | vs 环 1 `branch-matrix.json` 的九项（`state`/`action`/`pid`/`verdict`/`reason`/`killed`/`started`/`manifestTopKeys`/`manifestFixtureKeys`） | 九项全一致（9/9） |
| **E3 键序** | `previousState` 位置 + 既有 13 键顺序 | `previousState` 在**第 11 位**（0 基 10）；既有 13 键顺序与环 1 逐字相同 |

**唯一的规范化（逐键声明，不隐藏差异）**：`started` / `restarted` 两个动作的 `creationDate` 与 `startedAt`
是**处置那一刻的墙钟**（两次运行必然差毫秒）⇒ 换成固定占位串 `'<TS>'`，且**先断言其原值确为 ISO 时间戳**（不满足即抛错）；
D2 另有一条 `scriptPath` 规范化（只把各自实现根目录前缀换成 `'<REPO>'`，相对部分逐字参与比对）。
**其余 11 键逐字节原样比对（含键序）。**

**既有断言一条没被改**（环 3 B-1）：运行时 PASS 行对拍中，基线减现版**只剩汇总行** `PASS 38 / FAIL 0`
（汇总文本随计数变，**非断言名**）⇒ 既有 38 条断言一条不少、一条没改名；静态断言名对拍 38 → 43，**基线减现版 = 空集**。

### 2.5 正例对拍（真机 preflight · 靶心场景）

处置前**二次核对**属主命令行逐字匹配仓内 `tools/fixtures/fixture-server.cjs` ⇒ 判定为「在位夹具」，按纪律处置。

```
node tools/fixture-guard.cjs ensure --port=8898 --log-dir=C:/Temp/c26-stage3-preflight
→ port=8898 state=fresh action=restarted pid=240876
```

落盘的世代清单记录（逐字）：

```json
"8898": { "…" : "…", "previousState": "stale", "state": "fresh", "action": "restarted",
          "reason": "已精确终止匹配的夹具属主（pid=238784）；夹具已起来（属主 pid=240876）" }
```

**这就是 C26 的靶心场景在真机上的样子**：一条**真被重起的陈旧夹具**，清单里 `state=fresh`（处置后终态）、
`action=restarted`，而 **`previousState=stale`** 把「处置之前它是上一代的残留」**机器可读地**记了下来。
改前这条记录读起来就是「一个 fresh 夹具被重启了」—— **静默消掉**。

---

## 3. 门禁逐项结果表（本环亲跑）

### 3.1 红线自查（本环亲跑）

```
git diff --numstat
81	6	tools/fixture-guard.cjs              ← 环 2
19	0	tools/run-gui-suites-selftest.cjs    ← 环 2
246	243	docs/relay/stage-1-inventory.md    ← 环 1
179	222	docs/relay/stage-2-inventory.md    ← 环 2
200	215	docs/relay/stage-3-inventory.md    ← 环 3
```

| 红线 | 实测 | 判定 |
|---|---|---|
| 产品码零改动（`electron/` `src/` `resources/`） | `git diff --numstat` **无任何条目** | ✅ |
| 套件零改动（`suites/`） | 无条目 | ✅ |
| `.ps1` **零字节**改动 | 无条目 | ✅ |
| 依赖清单未改（`package.json` / lockfile） | 无条目 ⇒ **零新增依赖** | ✅ |
| MCP 恒 27 | MCP 文件零改动 | ✅ |
| 零断言放宽 / 零删除既有断言 | 既有 38 + 既有 159 全部逐字保留（见 §2.4） | ✅ |
| 不跑全量 L1 | 未跑，理由写明 | ✅ |
| 9223 全程不碰 | 未碰 | ✅ |
| **未 kill 任何进程**（环 4） | 本环只做只读 `status` | ✅ |
| `C:\Temp\c26-*` 证据不删 | 一律保留 | ✅ |
| 5 个链前遗留 untracked 不提交也不删 | `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` | ✅ |
| 链环零 git 写 | 本环未 commit / push / tag | ✅ |

### 3.2 8898 在位夹具（本环只读，如实登记）

```
port=8898 state=stale pid=240876 name=node.exe creationDate=2026-12-04T22:05:31.084+08:00
    cmd="D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs
    script=fixture-server.cjs repoSha256=c4655761…0ce26 tempSha256=c4655761…0ce26 drift=false
```

（`status` 的 `fresh` 口径 = 起于 2 s 内；已跑过的夹具显示 `stale` —— 那正是「上一轮留下」。）

**pid 变化全链如实登记**

| 时点 | pid | 处置方 | 备注 |
|---|---|---|---|
| 环 1 起（只读探测） | `341100` | — | 未处置 |
| 环 3 跑批器自测 T17④ 后 | `238784` | 跑批器自测**真的**停掉并重起了在位夹具 | 命令行仍逐字匹配仓内夹具，`drift=false` |
| 环 3 真实 preflight 后 | `240876` | 环 3（核对命令行后按纪律处置） | `drift=false` |
| **环 4 收尾（本环只读）** | **`240876`** | **未处置** | 仍在监听、命令行逐字匹配仓内夹具 |

**未碰的**：8897（**始终 `missing`**，未起任何新夹具进程，无孤儿）· 9223 / 9231 / 9238 / 9239（**全程不碰**）·
`C:\Temp` 遗留（一律不删）· 5 个链前遗留 untracked（不提交也不删）。

---

## 4. 风险登记 R1–R8 最终状态

| # | 风险 | 最终态 |
|---|---|---|
| **R1** | 字段名与既有字段撞车 | **已消** —— 既有 13 键里无 `previousState`（环 1 实测）⇒ 纯增量 |
| **R2** | force 路径被误读成「环境陈旧」 | **已消** —— 裁定 A1 落地 + B8=`fresh` 断言写死 + 判读表写进文档 |
| **R3** | 中止载荷里出现 `"previousState": null` | **已消** —— `previousState: f.previousState`，无 `|| null` / `?? ''` ⇒ 缺键时 `JSON.stringify` 省略（自测断言） |
| **R4** | 既有 38 条断言被顺手「优化」⇒ 回归不可比 | **已消** —— 环 2 diff 自审 + 环 3 复核 B-1（基线减现版 = 空集） |
| **R5** | 8898 在位夹具被真实 preflight 处置 | **已发生** —— 处置前逐字核对属主命令行；pid 341100 → 238784 → 240876 如实登记；**无无主静默 kill** |
| **R6** | 环 3 误以为要跑全量 L1 | **已消** —— 计划红线不跑；沿用 3202/0/4，理由写明 |
| **R7** | 改动泄漏到产品码 / `.ps1` | **已消** —— 写集只有 `tools/` 两个文件；`git diff --numstat` 自证 |
| **R8** | C25 环 1–4 产物被覆盖 | **已消** —— 四份 `-c25` 副本齐备，sha256 逐字核对（§1.2） |

**需人工判断的开放项（本链不裁决）**

| # | 开放项 | 现状 | 需要人工决定 |
|---|---|---|---|
| **R5 后续** | 8898 在位夹具收尾后的归属 | 本环**未处置**（仍是仓库夹具、`drift=false`、pid 240876）；8897 **仍 `missing`** | 是否需要人工把 8898/8897 恢复到某个期望状态？（起/停均在 `tools/fixture-guard.cjs ensure` 纪律内） |
| **口径留白** | `run-gui-suites-selftest.cjs` 判据写 159、实测 162 | **非回归**（环 2 恰增 3 条，静态断言名差集为证），但判据文本未同步 | 是否把下一链计划里的跑批器自测基线从 159 改成 **162**？属计划外变更，留人工 |
| **口径留白** | `previousState` 的对外文案可见性 | 仓内消费者仅自测，**仓外零影响** | 仓外是否有脚本按固定键序解析世代清单？若有，是否需要兼容期？ |

---

## 5. 交人工清单（**只列，不执行**）

> 本环**未做任何 git 写**；以下全部为人工动作。

### 5.1 git commit + push（按文件名逐个 add，**禁 `git add -A`**）

**应提交（本链产物）**：

```
tools/fixture-guard.cjs                                  （+81 / −6）
tools/run-gui-suites-selftest.cjs                        （+19 / −0）
docs/relay/stage-1-inventory.md
docs/relay/stage-2-inventory.md
docs/relay/stage-3-inventory.md
docs/relay/stage-4-inventory.md
docs/relay/stage-1-c25-inventory.md
docs/relay/stage-2-c25-inventory.md
docs/relay/stage-3-c25-inventory.md
docs/relay/stage-4-c25-inventory.md
docs/relay/c26-stage1-append.json
docs/relay/c26-stage1-done.json
docs/relay/c26-stage2-append.json
docs/relay/c26-stage2-done.json
docs/relay/c26-stage3-append.json
docs/relay/c26-stage3-done.json
docs/relay/c26-stage4-append.json
docs/relay/c26-stage4-close.json
docs/plan-relay-next23.md
```

**不提交也不删**（链前遗留未跟踪文件）：`electron/shared/clear-data.js` · `electron/shared/types.js` ·
`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。

**活台账**：`docs/relay.json` —— 见 §5.2（先 move 再提交归档副本）。

### 5.2 活台账腾位（否则下一条链起不来）

`docs/relay.json` **必须 move**（不是 copy）出 `docs/relay/` 根目录，否则 `start-relay.ps1` 会因
「存在活台账 / in_progress 阶段」**exit 3**，下一条链起不来。沿用 C21–C25 惯例：

```
git mv docs/relay.json docs/relay/ledger-moved-2026-12-04-phase171c26chain.json
```

（若 `git mv` 因未跟踪状态失败，用普通 `mv` 后再 `git add` 该归档路径。）

### 5.3 README 三处改动的**确切文字**（供人工粘贴，本环**未改** README）

**(a) 目录行** —— `README.md` 第 206 行，现文：

```
| 逐阶段交付流水（170 个阶段） | §5.x 各小节，§5.175 为最新 |
```

改为：

```
| 逐阶段交付流水（171 个阶段） | §5.x 各小节，§5.176 为最新 |
```

**(b) 新增 `## 5.176` 小节** —— 插在现有 `## 5.175 …` 小节**之后**、`## 6. 技能与文件库` **之前**
（现 `README.md` 第 6407 行之后；`## 6.` 在第 6408 行）：

```markdown
## 5.176 世代清单加 `previousState`（处置前的世代分类 · 第一百七十一阶段 · 接力 C26 链 Stage 1–4）

> **接力链 stage 1–4**（链 `relay-chain-20261204-213355` / tag `1204-2133`，4/4 done，锁已释放）；
> 计划 `docs/plan-relay-next23.md`；
> 证据 `docs/relay/stage-{1,2,3,4}-inventory.md`（C25 同名产物已归档 `stage-{1,2,3,4}-c25-inventory.md`）。

- **目标**：给夹具世代清单（`tools/fixture-guard.cjs` 落的 `LOG_DIR/fixture-generation.json`）的每条夹具记录补一个
  `previousState`，**机器可读**地记录该轮**处置之前**（分类判定那一刻）的世代分类
  （`missing` / `fresh` / `stale` / `foreign`）。
  红线：只改 `tools/**`；产品码 / 套件 / `.ps1` / 依赖零改动；零断言放宽；不跑全量 L1。
- **消掉的静默**：改前清单里的 `state` 只写**处置后终态** ⇒ 一条**被重起的上一代残留**（`state=fresh` + `action=restarted`）
  与一条**被操作者强制重起的本轮新鲜夹具**（同样 `state=fresh` + `action=restarted`）读起来**完全同形**，
  机器看不出这轮原本是 `stale`。改后两条分别读 `previousState=stale` 与 `previousState=fresh` ⇒ **可机读区分**。
  同理 `state=failed` 的三条（停不掉 / 端口未释放 / 本来就没有）此前同形，改后分别带 `stale` / `stale` / `missing`。
- **取值口径（环 1 裁定 A1–A3）**：A1 `previousState` = **原始** `classifyOwnerState` 结果，`force` 降级**不污染**证据面
  （故 B8 是 `fresh` 不是 `stale`）；A2 取值域**四值** `missing` / `fresh` / `stale` / `foreign`，
  `failed` 是处置后终态、**永不出现在** `previousState`；A3 载体 = 世代清单 **与** 中止载荷 `gui-run-abort.json`
  **两者都带**（缺键时 `JSON.stringify` 省略该键，不写 `null`）。
- **实现**：`ensureFixture` 先取 `const classified = classifyOwnerState(...)` 存入 `base.previousState`，
  各分支经 `{...base, ...}` **继承**（**不**从 `reason` 自由文本反推、**不**靠 mtime 猜）；
  `force` 降级行**逐字保留**（只改策略面）；`state` / `action` / `reason` 的取值与文案**一字未动**。
- **写集**：`tools/fixture-guard.cjs`（+81 / −6）+ `tools/run-gui-suites-selftest.cjs`（+19 / −0，只增断言）；
  产品码 / 套件 / `.ps1` / 依赖零改动。
- **实测（环 3 首跑 + 环 4 复跑）**：夹具守卫自测 **52/0**（既有 38 条逐字保留 + 新增 ⑪ 组 14 条，只增不松）·
  跑批器自测 **162/0**（判据写 159，环 2 恰新增 3 条 ⇒ **非回归**，静态断言名差集为证）· 差分器自测 **185/0** ·
  `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27**；
  零回归**逐字节**对拍 9 分支 × 5 项 = **45/0**（落盘级 / 内存级 vs HEAD / 行级 vs 环 1 基线 / 键序），
  既有 13 键**逐字节未变**（唯一规范化：`started`/`restarted` 的墙钟时间戳换成 `'<TS>'`）；
  负例 B1–B9 **9/9** 带 `previousState`（改前 0/9），取值 `missing/fresh/stale/foreign/stale/stale/missing/fresh/stale`。
- **正例（真机 preflight）**：8898 在位夹具（属主命令行逐字匹配仓内 `tools/fixtures/fixture-server.cjs`）处置后落盘
  `previousState=stale` + `state=fresh` + `action=restarted` ⇒ **靶心场景机器可读**。
- **基线**：不跑全量 L1（仅 `tools/**` 改动）⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，
  可比口径 **≈3272 / 0 / 4**（本链未重新证明）。
- **交人工**：git commit + push（**禁 `git add -A`** —— 5 个链前遗留未跟踪文件不提交也不删）；活台账
  `docs/relay.json` **move** 为 `docs/relay/ledger-moved-2026-12-04-phase171c26chain.json`；
  `C:/Temp/c26-stage{1,2,3}-*` 与 `C:/Temp/c26-stage3-preflight` 证据保留不删。
```

**(c) §8 状态行** —— `README.md` 第 6442 行 `**当前状态（2026-12-04 · C25）**：…` **之前**插入新段：

```markdown
**当前状态（2026-12-04 · C26）**：接力链 C26「世代清单加 `previousState`」四环收官（§5.176 / 第一百七十一阶段），
夹具世代清单（`LOG_DIR/fixture-generation.json`）的每条记录现在带 `previousState` —— **机器可读**地记下该轮**处置之前**的
世代分类（`missing` / `fresh` / `stale` / `foreign` 四值，`failed` 永不入列）：改前「被重起的上一代残留」与「被强制重起的
本轮新鲜夹具」都是 `state=fresh` + `action=restarted`，**同形、机器分不出**；改后分别读 `stale` 与 `fresh` ⇒ **可区分**。
`state=failed` 的三条（停不掉 / 端口未释放 / 本来就没有）此前同形，改后分别带 `stale` / `stale` / `missing`。
`force` 降级**不污染**证据面（原始分类入账），中止载荷 `gui-run-abort.json` 同步带该键（缺键时省略、不写 `null`）。
门禁：夹具守卫自测 **52/0**（既有 38 逐字保留 + 新增 14，只增不松）· 跑批器自测 **162/0** · 差分器自测 **185/0** ·
`pnpm typecheck` / `pnpm build` RC0 · MCP **27** · 零回归逐字节对拍 **45/0**（9 分支 × 5 项，既有 13 键逐字节未变）。
**产品码 / 套件 / `.ps1` / 依赖零改动**，不跑全量 L1 ⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**
（可比口径 ≈3272 / 0 / 4，本链未重新证明）。**C25 的成果继续在位**：
```

### 5.4 `task.md` 第一百七十一阶段条目（供人工粘贴，追加在文件末尾）

```markdown
## 第一百七十一阶段（2026-12-04 · 接力 C26 链 Stage 1–4）：世代清单加 `previousState` 收官 ✅

- **性质**：C26 链收官轮（仅 `tools/**` + 文档；**链环零 git 写**）。链：`relay-chain-20261204-213355` / tag `1204-2133`，4/4 done。目标 = `docs/plan-relay-next23.md`（B33 裁决目标候选 #3）。首环 session `102c66a4-aae6-4186-9c87-bb77af5c6843`。
- **本链四环**：stage1 取证与口径裁定（零改动：8 分支复核表 + A1–A3 裁定 + 兼容面复核 + 零回归证据设计 + R1–R8）→ stage2 实施（`fixture-guard.cjs` +81/−6 + 自测只增 + `run-gui-suites-selftest.cjs` +19/−0 只增）→ stage3 纯实测对拍（门禁 / 正例 / B1–B9 负例 / 9×5 逐字节投影）→ stage4 收尾交接（收官总账 + C25 四份归档副本核对 + 门禁复跑 + 台账终态 + 放锁）。
- **裁定口径 A1–A3**：A1 `previousState` = **原始**分类结果，`force` 降级**不污染**（证据面 vs 策略面；B8=`fresh`）；A2 取值域**四值** `missing`/`fresh`/`stale`/`foreign`，`failed` 是处置后终态、**永不入列**；A3 载体 = 世代清单 **与** 中止载荷**两者都带**，缺键时 `JSON.stringify` 省略（不写 `null`）。
- **写集**：`tools/fixture-guard.cjs`（+81 / −6）+ `tools/run-gui-suites-selftest.cjs`（+19 / −0）；产品码 / 套件 / `.ps1` / 依赖零改动；零断言放宽、零删除既有断言。
- **实测对拍（环 3 首跑 + 环 4 复跑）**：夹具守卫自测 **52/0**（既有 38 逐字保留 + 新增 ⑪ 组 14 条）· 跑批器自测 **162/0**（判据 159，环 2 恰增 3 条 ⇒ **非回归**）· 差分器自测 **185/0** · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP **27**；零回归逐字节对拍 9 分支 × 5 项 = **45/0**，既有 13 键**逐字节未变**（唯一规范化：`started`/`restarted` 墙钟时间戳 → `'<TS>'`）；负例 B1–B9 取值 `missing/fresh/stale/foreign/stale/stale/missing/fresh/stale`，**9/9** 带 `previousState`（改前 0/9）。
- **正例**：真实 preflight 在 8898 在位夹具上落盘 `previousState=stale` + `state=fresh` + `action=restarted`（靶心场景机器可读）；pid 变化如实登记 341100 → 238784 → 240876（收尾仍为在位夹具、`drift=false`、本环只读未处置）。
- **基线**：不跑全量 L1（仅 `tools/**` 改动）⇒ **L1 基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，可比口径 **≈3272 / 0 / 4**（本链未重新证明）。
- **风险登记最终态**：R1 已消（`previousState` 不与既有 13 键撞车）· R2 已消（force 语义写死 + 判读表）· R3 已消（缺键省略、不写 `null`）· R4 已消（既有 38 条逐字保留，静态差集为空）· R5 已发生且按纪律处置（属主命令行逐字核对后才处置，pid 如实登记）· R6 已消（不跑全量 L1，理由写明）· R7 已消（写集仅 `tools/` 两文件）· R8 已消（C25 四份归档副本齐备）。
- **交付**：`tools/fixture-guard.cjs` + `tools/run-gui-suites-selftest.cjs`（唯一代码改动）· `docs/relay/stage-{1,2,3,4}-inventory.md`（C26 版，C25 版归档 `stage-{1,2,3,4}-c25-inventory.md`）· `docs/relay/c26-stage{1,2,3}-{append,done}.json` + `c26-stage4-{append,close}.json`（8 笔台账 patch）· `docs/plan-relay-next23.md` · `docs/relay/ledger-moved-2026-12-04-phase171c26chain.json`（活台账 move 归档）· README §5.176 + §8 + 目录行 · 本阶段。
- **状态**：台账 `status=done`、`current_stage=5`（> `max_stages=4` = 完成信号）、四环全 done、`blocked_on=[]`、`next_session_id` 清空、锁已释放（`LOCK_FREE`）；活台账已 move 腾位；本阶段 commit 按清单逐文件点名（**禁 `git add -A`** —— 5 个链前遗留未跟踪文件不提交也不删），push 按用户明示授权执行。
```

---

## 6. 终态与锁处置记录

| 项 | 值 |
|---|---|
| 台账（环 4 收尾前） | `status=running` · `current_stage=4` · `max_stages=4` · `blocked_on=[]` · `next_session_id=79e529ec-0a11-4432-a517-a35452c9212a` · `stages` 1/2/3 = done，4 未声明 |
| 台账 sha256（起点） | `BD3C25DE6D4C66197AC83D0AAD52CF5420C4D566CE504C3D3B6D133DAB89BA2D` |
| 链锁 | `relay-lock.ps1 -Action renew` ⇒ `LOCK_RENEWED holder=79e529ec-… ttl_s=1800`（22:12:38） |
| 台账 patch 1（`docs/relay/c26-stage4-append.json`） | `append_stage` id=`4`，title = **`relay-04of04-收尾交接 [1204-2133]`**，session_id = `79e529ec-0a11-4432-a517-a35452c9212a`，artifact = `docs/relay/stage-4-inventory.md` |
| 台账 patch 2（`docs/relay/c26-stage4-close.json`） | `stage_done=4` + `stage_fields`（verdict / key_rulings / evidence）+ `notes_append` + `ledger_docs_append` + `bump_current_stage=true` + `set_status=done` + `next_session_id=""` |
| 门禁结果 | **两笔 patch 均须 exit 0**；若任一被拒（exit 3）则**如实写明并交人工，绝不手改台账** |
| 终态台账（预期） | `status=done` · `current_stage=5`（> `max_stages=4` = **完成信号，不是故障**）· 四环全 done · `blocked_on=[]` · `next_session_id` 清空 |
| 链锁 | 收尾后 `relay-lock.ps1 -Action release -SessionId 79e529ec-0a11-4432-a517-a35452c9212a`（**放锁；不留死锁**） |
| 下一环 | **不起**（本链 `max_stages=4`，4/4 结束）· **不写** `next-relay-prompt.txt`（保持环 3 写入的 stage-4 版本不变） |
| 活台账腾位 | **人工动作**（§5.2）：`docs/relay.json` move 归档，否则下一条链 `start-relay` exit 3 |

---

## 7. 本环零改动声明

本环**未修改** `tools/**` 一行，**未修改**任何产品码 / 套件 / `.ps1` / `package.json`；
仓内写入仅 `docs/relay/stage-4-inventory.md`（本产物）、`docs/relay/stage-4-c25-inventory.md`（归档副本）
与台账 patch（`docs/relay/c26-stage4-append.json` / `c26-stage4-close.json`）。

**未做任何 git 写**（commit / push / tag 属人工验收点）；**9223 全程不碰**；**本环未 kill 任何进程**
（8898 只做只读 `status`）；**`C:\Temp\c26-stage{1,2,3}-*` 与 `C:\Temp\c26-stage3-preflight` 一律未删**；
5 个链前遗留未跟踪文件**不提交也不删**。

**本环结论：C26 验收判据全部闭合，无 open blocked 项。**
