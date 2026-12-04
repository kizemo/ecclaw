# 计划（待起链 · C26）· 世代清单加 previousState

> 本文件 = 目标确认（B33）+ 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。目标取自 `handoff-ecclaw-c25-closeout-2026-12-04.md` §5 候选池 **#3**。

## 目标确认（B33）

- **确认轮时间**：2026-12-04，激活会话内一轮合并提问（3 问：目标候选 / MaxStages / 是否并入附加环）。
- **用户裁决原文**：第一轮合并提问**超时自动选中**推荐项（#3 / 4 环 / 不并入）。按家规「超时自动选中 ≠ 裁决」，
  激活会话**当场如实汇报**，未把超时当作用户作答。依据用户在本项目会话内既有授权
  「**需要我裁决的事情，你来替我决策，继续推进**」+ 本轮指令「本轮选：handoff §5 候选池中的一项（…… —— B33 一轮确认后定）」，
  激活会话**代为裁决并继续推进**。
- **激活会话代裁决**：目标 = 候选 **#3**（世代清单加 `previousState`）；`MaxStages = 4`（与 C24 / C25 同口径）；
  **不并入**附加环（单目标成链，写集最小、判据最清晰）。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C26 = 世代清单加 previousState：给夹具世代清单（tools/fixture-guard.cjs 落的 LOG_DIR/fixture-generation.json）的每条夹具记录补一个 previousState 字段，机器可读地记录该轮处置之前（分类判定那一刻）的世代分类（missing/fresh/stale/foreign），消掉「清单 state 只写处置后终态 ⇒ 被重起的陈旧夹具读起来像 fresh、机器看不出这轮原本是 stale」这一静默；只改 tools/fixture-guard.cjs（实现 + 其内建自测，只增断言），必要时才动 tools/run-gui-suites-selftest.cjs（只增断言），不改产品码/套件/.ps1，不新增依赖，不放宽任何既有断言，不跑全量 L1。
- **前置实测（2026-12-04，激活会话亲核）**：`HEAD == origin/main == 024442a`（`git fetch` 后两值逐字相同）；
  `docs/relay.json` **不存在**（C25 已 move 腾位）；`relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**；
  端口 9223 / 9231 / 9238 / 9239 / 8897 **无监听**，**8898 监听中**（属主 pid **341100**，命令行
  `"D:\Program Files\nodejs\node.exe" F:\soft\00selfmade\ecclaw\tools\fixtures\fixture-server.cjs`）
  ⇒ **仓内夹具**（属主命令行逐字匹配仓内 `tools/fixtures/fixture-server.cjs`）⇒ 属「在位夹具」，**不是残留**；
  工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` ·
  `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）—— **不提交也不删**。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C26 起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套 · 0 红套件）**；可比口径 ≈3272/0/4 | C23 环 5 终版（C24 / C25 未跑全量 L1，沿用） |
| 夹具守卫自测 | **38 PASS / 0 FAIL**（`node tools/fixture-guard.cjs --selftest`） | 激活会话 2026-12-04 实测 |
| 跑批器自测 | **159 / 0** | C25 环 3 |
| 差分器自测 | **185 / 0** | C25 环 4 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | — |
| `.ps1` | 零字节改动；`i/lf w/lf attr/text eol=lf` | `.gitattributes` 仓级保证 |

## 已知事实（环 1 起点，激活会话亲核）

### 世代清单落盘面（`tools/fixture-guard.cjs`）

- `L361-367`：`writeGenerationManifest(logDir, manifest)` ⇒ 落 `LOG_DIR/fixture-generation.json`
  （**独立文件，永不进 `gui-summary.txt`**，不命中差分器的 `^(\S+): PASS=` 形态）。
- `L510-545`：`preflight(opts)` 逐端口跑 `ensureFixture`，把结果原样塞进 `manifest.fixtures[port]`，
  再写 `verdict`（`aborted` / `ok`）。
- `L535-543`：清单顶层字段 = `generationId` / `roundId` / `roundStartedAt` / `checkedAt` / `logDir` /
  `fixtures` / `verdict`。
- `L397-408`：`base` 对象 = `port` / `scriptPath` / `scriptSha256` / `repoCopySha256` / `tempCopySha256` /
  `drift` / `pid` / `name` / `creationDate` / `startedAt`；各分支再补 `state` / `action` / `reason`。
- `L410-411`：`let state = classifyOwnerState(owner, spec, roundStartedAtMs)`；随后
  `if (c.force && (state === 'fresh' || state === 'stale')) state = 'stale'`（**force 降级**）。

### 处置分支与「处置前分类」的映射（**环 1 须逐条复核并裁定期望行为**）

| 分支 | 处置后 `state` | `action` | 处置**前**分类（候选 `previousState`） | 备注 |
|---|---|---|---|---|
| 端口无属主 | `fresh` | `started` | `missing` | 起夹具成功后的终态 |
| 属主本轮新鲜 | `fresh` | `none` | `fresh` | 零进程变更 |
| 属主是夹具但陈旧 | `fresh` | `restarted` | **`stale`** | ★ **本链要修的核心**：改前清单只写 `fresh`，机器看不出这轮原本是 stale |
| 属主非夹具 | `foreign` | `aborted` | `foreign` | 不杀、fail-closed |
| 陈旧 ⇒ 精确停失败 | `failed` | `aborted` | `stale` | |
| 陈旧 ⇒ 停后端口未释放 | `failed` | `aborted` | `stale` | |
| 缺失 ⇒ 起夹具失败 | `failed` | `aborted` | `missing` | |
| `force=true` 且属主本轮新鲜 | `fresh` | `restarted` | **`fresh` 还是 `stale`？** | ⚠ **口径分歧点**，见下 |

### 必须由环 1 裁定的三个口径分歧（不得自行拍板）

1. **force 降级路径**：`force` 把「本轮新鲜」降级成「stale」再处置 ⇒ `previousState` 记**原始分类**（`fresh`）
   还是**强制后的分类**（`stale`）？两种都能自圆 ⇒ 必须给出**判据 + 理由 + 对下游读者的含义**，
   并在实现里只取一种、断言写死。
2. **`previousState` 的取值域**：只允许 `missing` / `fresh` / `stale` / `foreign` 四值？
   `failed` 属**处置后终态**（不是分类），是否要进 `previousState`？⇒ 明确「四值」还是「五值」并写进断言。
3. **载体范围**：`previousState` 只进 `fixture-generation.json`（世代清单），还是也进
   `gui-run-abort.json`（中止标记载荷 `buildAbortPayload` L549-566，逐字段复制 `state`/`action`/`pid`/
   `creationDate`/`reason`）？⇒ 裁定并写清；**若选「也进」**，则 `tools/run-gui-suites-selftest.cjs`
   的 T17④ 断言面需**只增**断言（既有断言一字不改）。

### 兼容面事实（环 1 须再核一遍）

- **仓内消费者普查**：激活会话初查 —— `fixture-generation.json` 的**代码消费者只有 `tools/fixture-guard.cjs` 自身**
  （`tools/run-gui-suites.cjs:825` 只是错误提示里提到这个文件名，不读它的内容）；
  `docs/PS-ENCODING-SOP.md:173` 只是把它列入「被读产物」清单。
  **差分器不读它**（`regress-diff.cjs` 只读 `gui-summary.txt` / `gui-*.log` / `gui-run-scope.json`）。
  ⇒ 环 1 复核此结论（用 grep 全仓搜 `fixture-generation` + `readFileSync`）。
- **既有断言的形状**：自测 ⑨ 的「单夹具字段齐全」断言用的是
  `['port','scriptPath',…].every((k) => k in f)` ⇒ **往字段表里加 `previousState` 是收紧、不是放宽**，
  允许做（但必须逐条记下这是「加了哪个字段」）；**既有断言的其它部分一字不改**。
- **`state` 语义不动**：`state` 继续是「处置后终态」⇒ 既有消费者逐字兼容；`previousState` 是**纯增量**字段。
- **JSON 多一个字段 ⇒ 不是破坏性变更**（无严格 schema 消费者；环 1 复核）。

### 环境事实

- 9223 = 用户自己的实例，**全程不碰**；8897 / 8898 = 工具夹具。
- 8898 当前属主 pid 341100 = **仓内**夹具 ⇒ 属「在位夹具」；**禁止静默 kill**。
  若环 3 需要真实 preflight 证据 ⇒ 必须先核对属主命令行**逐字匹配**仓内 `tools/fixtures/fixture-server.cjs`，
  再按「二次确认 → 精确停 → 等释放 → 重起」处置（`ensureFixture` 自带这套纪律），并**如实登记 pid 变化**。
- `tools/read-run-log.ps1` 是 `.ps1`（**零字节红线**）⇒ 本链不碰它。
- `tools/fixture-guard.cjs --selftest` 用**注入的假属主**（`runOne({owner})`）+ `SELFTEST_LOG_DIR`，
  **不碰真实端口**（端口探测走计数器 `findOwnerCalls`）⇒ 跑它不会动 8898。

## C26 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. 逐条复核上表**八个处置分支**与**三个口径分歧**：读码 + **实跑探针**（临时目录一律 `C:\Temp\`）确认现状，
   不改任何文件。
2. 给出**裁定表**：每个分支的 `previousState` 取值；force 路径取哪一种（连同理由）；取值域几值；
   是否进 abort 载荷。**每条裁定都要写「为什么」**，不许只写结论。
3. 复核兼容面（仓内消费者 / 差分器不读 / 既有断言形状），给出**零回归证据设计**
   （哪些是「只增字段」必不破坏、哪些是「老用法逐字节不变」必测）。
4. 给出方案：改哪些文件 / 怎么改 / 风险 / 验收判据；写集越界 ⇒ `blocked`。
5. 本环**零改动**，只落 `docs/relay/stage-1-inventory.md`（含分支复核表 + 三条裁定 + 兼容面结论 + 8898 在位夹具判定）。

### 环 2 · 实施（previousState 落地）

- `tools/fixture-guard.cjs`：按环 1 裁定落地 —— 给每条夹具记录补 `previousState`（**纯增量**：
  既有 `state` / `action` / `reason` / 既有字段表与语义**一字不改**）。
  实现上把「处置前的分类判定结果」单独留住（**不得**用 `reason` 自由文本反推、**不得**靠 mtime 猜）。
- `tools/fixture-guard.cjs` 的内建自测：**只增** `previousState` 相关断言（覆盖八个分支 + force 路径），
  **不得放宽或删除既有断言**；既有 38 条逐字保留。
- `tools/run-gui-suites-selftest.cjs`：**仅当**环 1 裁定「也进 abort 载荷」时才动，且**只增**断言。
- 验收：夹具守卫自测 **≥ 38/0**（只增不松，新增组全绿）；既有断言逐字未改（用 diff 证明）。

### 环 3 · 实测对拍

- 门禁：夹具守卫自测（≥38/0 且新增组全绿）· 跑批器自测 **159/0** · 差分器自测 **185/0**；
  `pnpm typecheck` / `pnpm build` RC0；MCP 运行时 **27**。
- 正例：真实 preflight 落一份 `fixture-generation.json` ⇒ 逐条**机读**验证 `previousState`
  与处置前分类一致；清单既有字段投影与改前**逐字节相同**（只多出新字段）。
- 负例：**八分支 + force 路径逐条实跑取证**（`previousState` 取值 / `state` 终态 / `action` /
  既有字段不动），落盘日志留 `C:\Temp\c26-stage3-*`（**红线：不删**）。
- **不跑全量 L1**（仅 `tools/**` 改动）⇒ L1 基线沿用 3202/0/4；若实测认为必须跑则如实写明理由。
- 8898 在位夹具若被本环处置 ⇒ 按环 1 裁定的口径执行（属主命令行逐字匹配才处置），**不得无主静默 kill**、
  不得删 `C:\Temp` 遗留；收尾如实登记 pid 变化。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C25 同名产物为
  `docs/relay/stage-{1..4}-c25-inventory.md`（**复制不删原件**）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + 终态 `done` + `next_session_id=""`；释放链锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
  README §5.176 新增 + §8「当前状态（2026-12-04 · C26）」+ 目录行「171 个阶段」；`task.md` 第一百七十一阶段。

---

## 红线（本链专用）

- 写集仅 `tools/fixture-guard.cjs`（+ 条件性的 `tools/run-gui-suites-selftest.cjs`）
  + `docs/relay/stage-*-inventory.md` 产物 + 台账 patch。
  **产品码零改动、套件零改动、`.ps1` 零字节改动**；MCP 恒 27；零新增依赖。
- **只增不松**：既有断言一条不放宽、一条不删；既有 `state` / `action` / `reason` 语义与文案不动；
  `previousState` 是**纯增量**字段，既有消费者逐字兼容。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；**禁止无主静默 kill 进程**
  （8898 在位夹具按环 1 裁定处置；处置前后如实登记 pid 与属主命令行）。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件。
- `C:\Temp\c26-*` 证据与 `C:\Temp` 既有遗留**一律不删**；5 个链前遗留 untracked **不提交也不删**。

## 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next23.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动）; 2. 实施（previousState 落地）; 3. 实测对拍（自测 + 正例 + 负例）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传仓库相对路径；起链后按 ACTIVATION-PROMPT STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`。

## 铁律提醒（沿用 C21–C25）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 判「某环做完了」须三证核对（台账该环 `done` + `c26-stageN-done.json` + 产物无 `PLACEHOLDER`）；
  被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`(+`bump_current_stage`/`next_session_id`) 一笔；
  末环 `set_status=done` 与 `stage_done` 同笔。
