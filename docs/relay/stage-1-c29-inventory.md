# C29 环 1 · 取证与口径裁定（零改动）

- 链：`relay-chain-20261205-154927` · 环 `relay-01of04` · 会话 `0bbc6474-b427-4efe-adf5-f7f7b793ec5d`
- 计划真源：`docs/plan-relay-next26.md`（C29 四环设计 §「C29 四环设计」环 1）
- 本环**零改动**：仓库内只新增了 `docs/relay/stage-1-c28-inventory.md`（C28 同名产物归档副本，**复制不删原件**，sha256 逐字相同）；
  其余全部证据落在 `C:/Temp/c29-stage1-probe/`（红线：不删）。
- 假工作区：`C:/Temp/c29-stage1-probe/fake-repo/`（`relay-spawn.ps1` / `relay-lock.ps1` / `relay-runtime.json` 的**副本** +
  假台账 + 假 prompt）。**真锁未被占用，真链未被启动**（全程只用无 `-Execute` 的干跑 + 直接调 `relay-lock.ps1 -Action prespawn`）。

---

## 0. 结论摘要（三条裁定）

| # | 主题 | 裁定 |
|---|---|---|
| A | 坑 A · session id 优先级 | **按计划原样实现**：显式 `-SessionId` > 台账 `next_session_id` > **prompt `RELAY_SESSION_ID=`** > 新 UUID。改动点 = `relay-spawn.ps1:388-425` 段内**新增第 3 优先级**（只加分支，不改既有分支）。**不得**覆盖显式参数或非空台账 id。 |
| B | 坑 B · prespawn 身份 | `relay-lock.ps1` **已经支持** `prespawn -SessionId`（**参数面无需扩展 ⇒ 不改锁脚本**）；但**必须传"当前锁持有者"的 id**，传"下一环的 id"会打断正常链（实测 S5 = `lock_not_mine`/exit 5）。锁 FREE（无锁文件）时**无身份可传** ⇒ 走 `SPAWN_HINT` + **保持 exit 6 语义**。 |
| ② | ⑨ 组基线 | **"基线 8→9" 与代码现状互斥，本环裁定：基线常量保持 8**，改为「白名单登记 + 新增 1 条只增断言」⇒ 结果正是计划环 3 门禁要求的 **35/0**。理由见 §3。 |

---

## 1. 坑 A 取证（session id 优先级）

**证据**（`C:/Temp/c29-stage1-probe/probe-output.txt`，假工作区干跑，无 `-Execute`）：

| 场景 | 输入 | 实测输出 | 判读 |
|---|---|---|---|
| D1 | 假台账 `next_session_id=1111…`（死 id）+ 假 prompt `RELAY_SESSION_ID=2222…` | `SPAWN_SESSION_ID id=11111111-… source=ledger` | **prompt 的 id 被忽略** ⇒ 坑 A 复现 ✔ |
| D2 | 显式 `-SessionId 3333…` | `SPAWN_SESSION_ID id=33333333-… source=parameter` | 显式参数优先级最高 ✔ |
| D3 | 台账 `next_session_id=""` | `SPAWN_SESSION_ID id=4cfeb459-… source=generated` | 台账为空 ⇒ **落到随机新 UUID**（prompt 的 id 仍被忽略）⇒ 这正是新增第 3 优先级要补的洞 |

**源码定位**：`docs/relay/relay-spawn.ps1:388-425`。现有分支：`parameter`（`:391-400`）→ `ledger`（`:401-425`，`:418-424` 落 `ledger` 或 `generated`）。
**prompt 文本已在 `:305` 读入**（`$promptText`），**零额外 IO** ⇒ 环 2 只需在 `:417` 之后、`:421` 之前插入一个分支。

**环 2 实现规格（字节级插入，注释 ASCII）**：

1. 解析：从 `$promptText` 取 `RELAY_SESSION_ID=<uuid>`（锚定行首 `(?m)^RELAY_SESSION_ID=([0-9a-fA-F-]{36})\s*$`，
   再用 `[guid]::TryParse` 复核；**只认第一处命中**，避免多行歧义）。
2. 优先级插在**台账分支之后、`generated` 之前**：台账 id **为空/非法**时才读 prompt。
3. `source=` 取值新增 `prompt`（与 `parameter` / `ledger` / `generated` 同族，便于环 3 断言）。
4. **不得**改动 `:391-400`（显式参数）与 `:401-420`（台账）任何一行；台账 id 非空时 prompt 永远不生效。

**必须写进 SOP 的一条口径**（否则操作者会踩坑）：
> 计划规定的优先级里台账 `next_session_id` **高于** prompt ⇒ **只改 prompt 里的 `RELAY_SESSION_ID=` 不足以换 id**。
> 重跑被杀环要换新 id，只能 ① 显式传 `-SessionId <新 id>`，或 ② 用台账闸门把 `next_session_id` 改成新 id
> （watcher 的自动重跑就是走 ②：`relay-watch.ps1:217` 写 patch + `:242` 取锁）。**被杀环的 session id 永不复用。**

---

## 2. 坑 B 取证与裁定（prespawn 身份）

### 2.1 参数面：**锁脚本已支持 `-SessionId`，本链不改 `relay-lock.ps1`**

- `relay-lock.ps1:74` 已有全局参数 `[string]$SessionId`；`:373-382` 的 `prespawn` 分支**显式消费**它
  （注释原文：缺省时回落为锁内 holder，"An explicit id still wins"）。
- ⇒ 计划里"若锁脚本不支持则最小扩展"这一分支**不触发**：**环 2 不改 `relay-lock.ps1`**（写集里的 `relay-lock.ps1` 授权不使用）。
- 兼容面核对：`acquire` / `renew` / `release` / `adopt` / `verify` 的语义、锁文件格式、TTL 心跳**一律不动**。

### 2.2 语义面：实测 7 个场景（假锁目录，真脚本副本）

| # | 锁盘面 | 调用 | 实测 | 判读 |
|---|---|---|---|---|
| S1 | **无锁文件** | 不传 id | `SPAWN_REFUSED reason=missing_session`，**exit 6** | ← **坑 B 复现**（C28 观察到的现象） |
| S2 | 无锁文件 | `-SessionId H` | `SPAWN_REFUSED reason=lock_missing`，**exit 3** | 传参**改变不了** FREE 局面（无锁可认） |
| S3 | holder=H | 不传 id | `SPAWN_PERMIT ok nonce=… owner=H`，exit 0 | 现行内部回落（holder 当身份） |
| S4 | holder=H | `-SessionId H` | `SPAWN_PERMIT ok nonce=… owner=H`，exit 0 | **显式传 holder 与内部回落等价** ✔ |
| S5 | holder=H | `-SessionId N`（N≠H，即"下一环的 id"） | `SPAWN_REFUSED reason=lock_not_mine holder=H requester=N`，**exit 5** | ⚠ **把"下一环 id"传给 prespawn 会打断正常链** |
| S6 | holder="" | 不传 id | `missing_session`，exit 6 | 空 holder 等价于 FREE |
| S7 | holder="" | `-SessionId H` | `lock_not_mine holder= requester=H`，exit 5 | 传参把 6 变成 5，仍失败 |

### 2.3 裁定与环 2 实现规格

**核心判据（必须写死，否则下一环起不来）**：
> prespawn 校验的是 `existing.holder -eq $SessionId`（`relay-lock.ps1:392-395`）⇒ **传给 prespawn 的 id 必须是"当前锁持有者"**。
> 正常链流程里当前持有者 = **本环**（H），而驱动解析出的 `$requestedSessionId` = **下一环**（N）⇒ **两者不同**。
> 所以"把已知 session id 传给 prespawn"这句话里的"已知 id"只能取 **holder**，**绝不能取 `$requestedSessionId`**（S5 是反证）。

**环 2 实现规格**：

1. 驱动读锁文件（`<workspace>/docs/relay/.relay.lock`）取 `holder`；
   **holder 非空 ⇒ 用它调 prespawn**（`-SessionId <holder>`；与 S4 等价 ⇒ 正常流程行为**逐字不变**，
   只是把身份从"锁脚本内部回落"变成"驱动显式给出"⇒ 幂等、无回归）。
2. **holder 为空 / 锁文件缺失 / 锁文件读不出** ⇒ **不编造身份**（不传 `-SessionId`）⇒ 锁脚本保持
   `missing_session` / **exit 6** 原语义；驱动额外打印一行
   `SPAWN_HINT reason=chain_lock_absent holder=<空> action=acquire_the_chain_lock_before_respawn hint=relay-lock.ps1 -Action acquire -SessionId <target-id> -Stage <n> -Title <title>`
   然后按**现行退出码语义**退出（驱动自身 = exit 3「锁转交失败」；回显行 `FAIL reason=lock_prespawn_failed exit=6` **原样保留**，
   即"保持 exit 6 语义"= 锁侧的 6 不被改写、不被掩盖）。
3. **不得**让驱动自动 `acquire` 锁（B33 裁决 3 已否决：会改变锁语义）。FREE 局面的正解由**人/看门狗**完成：
   看门狗路径已经自带这一步（`relay-watch.ps1:242` acquire → `:251` 起驱动）⇒ **正常自动重跑路径不受本坑影响**。
4. `-Stage 0` 硬编码保持不动（`:628`）；nonce 正则 `SPAWN_PERMIT ok nonce=(\w+)` 保持不动。

**环 3 必须断言**（否则等于没修）：S1/S6 仍 exit 6 + 出现 `SPAWN_HINT`；S3/S4 仍 `SPAWN_PERMIT ok`；
**S5 形态禁止出现**（驱动不得把"下一环 id"当身份传）；正常链实跑不得出现 `lock_not_mine`。

---

## 3. ② ⑨ 组登记：裁定 = **基线常量保持 8**（"8→9" 与代码现状互斥）

### 3.1 实测现状（本环亲跑，`node tools/ps-decode-selftest.cjs`）

`=== 自测结果：PASS 34 / FAIL 0`，其中 `PASS ⑹ · tools/** 的 PS 捕获点已全部扫到（普查基线 = 8 处）` ✔
⇒ **当前基线仍是 8，34/0 全绿**（C28 之后没人跑过，但结果未漂）。

### 3.2 互斥点（为什么"8→9"做不到）

| 事实 | 证据 |
|---|---|
| ⑨ 组在代码里的组标签是 **`⑹`**（`tools/ps-decode-selftest.cjs:307`；文件头注释 `:20` 也写 ⑹）——**计划里的"⑨ 组"是编号漂移**，功能目标唯一（"普查基线 = 8 处"那条断言 + 其白名单），无歧义。 | `:307` `:320` |
| 扫描范围 = `tools/**/*.{cjs,mjs,js}`，排除 `tools/suites/**` 与本文件（`:142-165`）；**`.ps1` 不在范围内**。 | `:158-159` |
| 命中判据 = 首参是**字符串字面量** `'powershell'/'pwsh'`（`:316`）。 | `:316` |
| `tools/relay-capture-encoding-selftest.cjs` 的 PS 调用**全部是运行时解析的变量**（`spawnSync(SH_EXE…)` / `spawnSync(PS51_EXE…)` / `spawnSync(c…)`），**零字面量** ⇒ 它对 `psCalls` 的贡献 = **0** ⇒ 基线**不可能**因"登记"而变 9。 | `tools/relay-capture-encoding-selftest.cjs:90/125/179` |
| 该文件**自带**一条既有断言 **E6**：「本文件不硬写 PS 可执行名字面量（避免顶高 C27 ⑨ 组普查基线）」⇒ 要让它贡献 1 个捕获点就必须写一个字面量 PS 调用 ⇒ **E6 必然翻红** ⇒ 违反红线「既有断言一条不放宽、一条不删」。 | `:260-262` |
| C28 交付时**就是刻意**这样设计的（文件头注释 `:24-26` 明写"新文件若用字面量调 powershell，会把该普查基线从 8 顶到 9"）⇒ C29 若强行顶到 9，等于**推翻 C28 的既定决策**。 | `tools/relay-capture-encoding-selftest.cjs:24-26` |

### 3.3 裁定与环 2 实现规格

**裁定**：B33 给的授权是"**仅此一处**允许改既有断言常量"（**许可**，不是**义务**）。在本链唯一能同时满足
「登记」「不放宽既有断言」「环 3 门禁 35/0」三条的形态是：

1. **白名单登记**：把 `'relay-capture-encoding-selftest.cjs'` 加进 `:323-324` 的已登记文件数组
   （语义不变：仍是"每个被扫到的 PS 捕获点都必须落在已登记文件内"；因该文件贡献 0 个捕获点，
   **实际判定结果不变**，属**登记**而非放宽）。
2. **新增 1 条只增断言**（写在同组内）：「已登记文件 `relay-capture-encoding-selftest.cjs` 已纳入 ⑹ 组白名单，
   且其**字面量** PS 捕获点数 = 0（运行时解析可执行名 ⇒ 刻意不顶高普查基线）」。
   （合成 1 条最稳 ⇒ 结果正好 35/0。）
3. **基线常量 `8` 保持不动** ⇒ 不需要动用授权。
4. ⇒ `tools/ps-decode-selftest.cjs` 结果 = **34 + 1 = 35 PASS / 0 FAIL**，与计划环 3 门禁
   「ps-decode（34 + 新条目 = 35/0）」**逐字吻合**。

**必须写进 SOP 的一条口径**：
> 计划文中"⑨ 组 / 普查基线 8→9"的表述，以本环裁定为准：**组标签 = ⑹**；**扫描计数基线保持 8**；
> 登记体现为「白名单条目 + 1 条新断言」；**若日后要让该文件进入计数，必须先撤掉它自带的 E6 断言**——
> 那是另一次授权（改既有断言），**不在 C29 授权范围内**。

---

## 4. ③ CP-06 / CP-07 / CP-11 复核（**只登记，非现存缺陷**）

| 编号 | 位置（本轮复核行号） | 捕获形态 | 当前载荷 | 结论 |
|---|---|---|---|---|
| CP-06 | `docs/relay/relay-watch.ps1:226`（`commit -DryRun`）→ abort 分支 `:229` 把 `detail=$((@($dry) -join ' | '))` 写进 watch 日志 | `& pwsh … 2>&1`，**经控制台代码页 936 解码** | 闸门输出为 ASCII（`LEDGER_*` 键值行） | 🟡 **潜在**：一旦闸门回显**含中文的路径**（台账/补丁路径落中文目录），此处成为第二类 mojibake 源。**当前不是缺陷**。 |
| CP-07 | `docs/relay/relay-watch.ps1:232`（`commit`）→ abort 分支 `:234` 同形态 | 同上 | 同上 | 🟡 同 CP-06 |
| CP-11 | `docs/relay/start-relay.ps1:543`（`commit`）→ `:546-549` 取 `^LEDGER_FAIL ` 行 → 抛错 → `:564+` WARN 回显 | 同上 | 同上 | 🟡 同 CP-06 |

**登记口径**（环 2 报告里**不得**写成"已损坏"）：

- 三处都是**同形态**（`& pwsh … 2>&1` + 936 代码页解码），与 C28 已修的 CP-01/02/03 属同一类。
- 触发条件是**载荷面**变了才成立（闸门开始回显中文路径），不是当前就成立 ⇒ **只登记、不修**。
- 仓内**已字节保真的参照形态** = CP-09（`relay-watch.ps1:254-255` 的 `Start-Process … -RedirectStandardOutput`，字节直落盘）⇒
  若日后要收敛 CP-06/07/11，**照 CP-09 抄**。
- **本链不收敛这三处**（环 2 写集不含 `relay-watch.ps1` / `start-relay.ps1` 的捕获块；改它们要另一次授权）。

### 4.1 历史 mojibake 产物处置策略（**只写策略，不修历史文件**）

本轮新鲜扫描（`docs/relay/relay-spawn-output/` 与 `docs/relay/relay-watch.log`）：

| 产物 | 现状 | 处置 |
|---|---|---|
| `docs/relay/relay-spawn-output/*.txt`（**91 个文件**） | 抽样 3 个：`U+FFFD=0`、`nonAscii=40 / 435 / 291` ⇒ **典型方向 D mojibake**（GBK 字节被 936 解读后再落盘，无 U+FFFD 但信息已错） | **不可逆**：GBK 反演后仍留 `?`（沿用 C28 证据 E2：`invertible=False`）⇒ **不修、不重跑、不声称已修**。策略：① 冻结（只增不改）；② 在 SOP 登记"历史产物 = 证据，不是可读日志"；③ 新写产物一律走字节保真路径（CP-09 形态）。 |
| `docs/relay/relay-watch.log`（62 592 B） | `U+FFFD=0`、`nonAscii=0` ⇒ **纯 ASCII**，无 mojibake | ✅ 不需处置；它同时是"闸门载荷当前是 ASCII"的实测支撑（与 C28 E11 同一结论） |

**策略三条（写进 SOP）**：
1. **方向 D 唯一判据 = 能否反演还原原中文**（不是 U+FFFD 计数；U+FFFD 恒 0 无鉴别力）；
2. **历史产物只冻结不修**：mojibake 不可逆 ⇒ 任何"已修复历史文件"的说法都是假的；
3. **新写路径必须字节保真**：捕获一律走 Buffer/字节直落盘（CP-09 形态），不得回退到 `& … 2>&1` 的 936 解码。

---

## 5. 环 2 实施清单（本环交付给下一环的施工单）

**写集（严格限定，越界即停）**：

| 文件 | 改什么 | 不得碰 |
|---|---|---|
| `docs/relay/relay-spawn.ps1` | ① session id 优先级新增 `prompt` 第 3 级（`:417` 与 `:421` 之间）；② prespawn 调参：holder 非空 ⇒ 显式传 `-SessionId <holder>`；holder 缺失 ⇒ 不传 + 打 `SPAWN_HINT` | `:391-400`（显式参数）、`:401-420`（台账）、`:628` 的 `-Stage 0`、nonce 正则、退出码契约（2/3/4/0）、C28 捕获助手块 |
| `docs/relay/relay-lock.ps1` | **不改**（参数面已支持 ⇒ §2.1 裁定） | — |
| `tools/ps-decode-selftest.cjs` | ⑹ 组：白名单数组 +1 条 `'relay-capture-encoding-selftest.cjs'`；**新增 1 条只增断言**；**基线常量 8 不动** | 其余断言一条不改；`tools/lib/ps-decode.cjs` 一字不改 |
| `tools/relay-capture-encoding-selftest.cjs` / `.ps1` | **只增**断言组（优先级顺序 / prompt 回退 / prespawn 传参 / SPAWN_HINT / 白名单登记） | 既有断言一条不放宽；E6 不得删改 |
| `docs/PS-ENCODING-SOP.md` | **append-only** 追加（C29 重跑自愈口径 + §4.1 三条策略） | 既有行一字不改 |

**字节纪律**：`.ps1` 字节级插入 · CRLF 计数 = 0 · 非 ASCII = 0 · 无 BOM · 源码注释 **ASCII**；
改前留 `C:\Temp\c29-stage2-rollback\`（本环已把两份脚本副本留在 `C:\Temp\c29-stage1-probe\fake-repo\docs\relay\`，环 2 另存正式回滚副本）。

**环 3 验收清单（干跑，假工作区）**：

- 三场景 session id：① 显式 `-SessionId` ⇒ `source=parameter`；② 台账非空 ⇒ `source=ledger`；③ 台账空 + prompt 有 id ⇒ `source=prompt`（**新能力**）。
- 锁 FREE：holder 缺失 ⇒ `SPAWN_REFUSED reason=missing_session` **exit 6** + 出现 `SPAWN_HINT`；
  holder 存在 ⇒ `SPAWN_PERMIT ok`（**不得**出现 `lock_not_mine`）。
- 零回归：既有 `session_id`/`thread_id` 正则、`SPAWN_OUTPUT` 尾 20 行、退出码 2/3/4/0、permit nonce 逐字不变、
  `SPAWN_LEDGER` 行不变。
- 门禁：relay-capture `.ps1`/`.cjs` 只增后 **≥42 / ≥40**；ps-decode **35/0**；fixture-guard 52/0；run-gui-suites 162/0；
  regress-diff 185/0；typecheck/build RC0；MCP 27；8898/9223 监听 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill；不跑全量 L1（基线沿用 3202/0/4）。

---

## 6. 证据清单

| # | 证据 | 位置 |
|---|---|---|
| E1 | 假工作区探针脚本 + 原始输出（7 个锁场景 + 3 个驱动场景） | `C:/Temp/c29-stage1-probe/probe.ps1`、`probe-output.txt` |
| E2 | 假工作区（脚本副本 + 假台账 + 假 prompt） | `C:/Temp/c29-stage1-probe/fake-repo/` |
| E3 | ⑹ 组现状实测（34/0，基线 8） | 本环 `node tools/ps-decode-selftest.cjs` 输出（终端） |
| E4 | 历史产物扫描（91 个 spawn-output 抽样 + watch.log 纯 ASCII） | 本环 `node -e` 扫描（终端） |
| E5 | C28 同名产物归档副本（sha256 与 C28 原件逐字相同） | `docs/relay/stage-1-c28-inventory.md`（C28 原件已完整留在该副本；C29 版本写回 `docs/relay/stage-1-inventory.md`） |
| E6 | 源码复核点 | `relay-spawn.ps1:305/388-425/628`；`relay-lock.ps1:74/373-382/392-395`；`relay-watch.ps1:226/229/232/234`；`start-relay.ps1:543/546-549`；`ps-decode-selftest.cjs:142-165/307/316/320/322-325`；`relay-capture-encoding-selftest.cjs:24-26/90/125/179/260-262` |

**已验证**：锁参数面与 7 场景语义（S1–S7）、驱动优先级 3 场景（D1–D3）、⑹ 组基线与 34/0、
历史产物编码面、C28 副本 sha256。
**推断（未实跑）**：环 2 改完后的 D1/D2/D3 新输出、prespawn 传 holder 后的 permit 行为、SPAWN_HINT 文案 ——
**留给环 3 干跑实测**。
**未验证**：全量 L1（本链不跑，沿用 3202/0/4）；环 2/3 的实现（下一环交付）。
