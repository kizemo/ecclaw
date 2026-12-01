# Stage 1 · C13 取证与计数口径裁定（产品码零改动）[1130-2110]

> 链：`relay-chain-20261130-211002` · link `relay-01of04` · 会话 `281ff0db-1acd-4586-92de-71b3ddf4052a`
> 目标句（B33 已裁决）：C13 = 回归计数口径修复：让全部 107 套件的 PASS/FAIL/SKIP 都能被跑批器记账，消除「套件全炸但账面全绿」的静默失败面；逐套对拍后收尾。
> 基线 **run190 = 107 套 / 3206 PASS / 0 FAIL / 5 SKIP**（`C:/Temp/ecclaw-verify/gui-summary-run190.txt`，107 行；日志 `C:/Temp/ecclaw-verify/run190-logs/`）。
> 本环**产品码零改动**（只写 `docs/`）。所有裁定逐条写死，Stage 2 不得自行发挥。
> 旧 C12 链同名产物已另存为 `docs/relay/stage-1-c12-inventory.md`（同链 stage2/3/4 同理），
> 覆写 `docs/relay/stage-N-inventory.md` 是本仓既有惯例（C10/C11/C12 链皆如此，见旧文件抬头）。

---

## 1. 复核激活会话的探针结论（以代码为准，不以转述为准）

激活会话转述 4 条结论。逐条复核：**3 条成立、1 条措辞需修正**，另补强 2 条转述里没有的。

| # | 转述 | 复核 | 证据 |
|---|---|---|---|
| 1 | 跑批器计数器只认 `[*] PASS` / `[*] FAIL` / `[*] SKIP` 三种正则 | **成立** | `tools/run-gui-suites.cjs:301-303` |
| 2 | 8 个套件用各自的自定格式输出 ⇒ 跑批器数不到 ⇒ summary 里 `PASS=0 FAIL=0` | **成立（措辞需修正）** | 见 §2：**`scope` 的输出格式本来就合规**（运行时输出 `[*] PASS · …`），它数不到不是格式问题，而是 `record()` **从未被调用**。格式不合规的是另外 7 个。 |
| 3 | `bad`（"有红的套件数"）只按 FAIL 计数 ⇒ `rc=1` 的套件既不进 FAIL 也不进 bad ⇒ **套件全炸、账面全绿** | **成立** | `tools/run-gui-suites.cjs:307` `if (fail) bad += 1`；`:402` ALL 汇总行；`:404` `process.exit(bad ? 1 : 0)` |
| 4 | 这 8 个套件不在 `SELF`/`ISOLATED` 两张表内 ⇒ 按排除法归 REAL 族 | **成立** | `tools/run-gui-suites.cjs:46-54`（两张表）、`:228`（REAL = 排除法）、`:388`（REAL 族一律带 MCP 宿主桥两参） |

**补强 A（转述里没有）**：`:308` 的 summary 行只在 `fail` 时打印失败明细（`:311`），summary 只落盘到 `LOG_DIR/gui-summary.txt`（`:395-400`）⇒ **summary 里没有任何一列能表达"套件炸了但没有红"**。这就是"账面全绿"能连续多轮不被发现的机制。

**补强 B（转述里没有）**：**静默失败面比 8 个套件更大**。run190 里有 **6 个**套件 `rc≠0`，其中 **3 个不在 C13 的 8 个名单内**：`phase64` / `phase65` / `phase66`（summary 第 77-79 行，均 `PASS=1 FAIL=0 rc=1`）。C13 若只修那 8 个，`rc≠0 ⇒ 红` 的兜底规则落地时会把这 3 个一起变红 ⇒ **兜底规则必须自带环境缺夹具的豁免口**，否则 L1 门禁永远绿不了（§4.3）。

---

## 2. 逐个套件取证（8 个）

> 「断言条数（设计）」= Stage 2 落地后跑批器**应当能数到**的条数；判据一律取自套件**已经采集到的字段**（括号内为来源行号），见每条。

### 2.1 `agent-guard-e2e.cjs`（REAL 族）

- **输出格式**：一整块 JSON（`console.log(JSON.stringify(out, null, 2))`，`:148`），**无任何 `[*]` 标记行** ⇒ 跑批器计 0。
- **断言现状**：**零断言**。`out`（`:108`）采集了 `mode/before/cardSeen/cardText/approved/exitCode/stdout/stderr/after/pendingLeft`，但**没有任何一处拿它们做判定**；结尾 `process.exit(0)`（`:151`）**无条件退出 0**。⇒ 卡片没弹、agent 挂了、页面没被点，账面照样是绿的。
- **退出码语义**：`main()` 抛错 ⇒ `exit 1`（`:154-157`，catch 打 `验证失败：`）；正常路径 ⇒ **恒 0**。
- **断言条数（设计）= 7**（判据全部来自已采集字段）：
  1. 护栏处于 ask 档 ⇒ `out.mode === 'ask'`（`:108`）
  2. 确认卡片出现 ⇒ `out.cardSeen === true`（`:120`）
  3. 卡片文案含目标选择器 ⇒ `out.cardText` 含 `#btn-increment`（`:121`）
  4. 「允许」被点到 ⇒ `out.approved === true`（`:125`）
  5. agent 子进程正常退出 ⇒ `out.exitCode === 0` 且 `!out.agentTimeout`（`:134-143`）
  6. 无遗留待批 ⇒ `out.pendingLeft === 0`（`:147`）
  7. 页面真被点了 ⇒ `out.after.echoCount === out.before.echoCount + 1`（`:83`/`:146`）
- **run190 实际值**（`run190-logs/run190-agent-guard-e2e.cjs.log`）：`mode=ask` / `cardSeen=true` / `approved=true` / `exitCode=0` / `before.echoCount=52` → `after.echoCount=53` / `pendingLeft=0` ⇒ **7 条全绿**，补断言不会引入新红。

### 2.2 `agent-two-stage-e2e.cjs`（REAL 族）

- **输出格式**：同 §2.1（JSON blob，无标记行）⇒ 计 0。
- **断言现状**：**零断言**，`process.exit(0)` 无条件（`:154`）。比 §2.1 多采集一个 `mcpErrorCount`（`:148`）。
- **退出码语义**：同 §2.1。
- **断言条数（设计）= 8**（= §2.1 的 7 条 + ）：8. 无 MCP 报错 ⇒ `out.mcpErrorCount === 0`（`:148`）。
- **run190 实际值**：`cardSeen=true` / `approved=true` / `exitCode=0` / `before.echoCount=53` → `after.echoCount=54` / `mcpErrorCount=0` / `pendingLeft=0` ⇒ **8 条全绿**。

### 2.3 `login-state-e2e.cjs`（REAL 族）

- **输出格式**：`[1] …` / `[2] …` / `[3] …` + 一行 `断言整体通过 = …`（`:77`/`:84`/`:88`/`:91`）⇒ 计 0。
- **断言现状**：**1 个合成断言** `ok = hasCookie && hasPartition`（`:83`/`:87`/`:90`）。
- **关键坑（跑批器接线缺失）**：套件签名 `<hostServerPath> <bridgeFile> <set|check>`（`:9`），而**跑批器只传两参**（`run-gui-suites.cjs:388` ⇒ `runOne(f, env, [hs, bridgeFile])`）⇒ `phase === undefined` ⇒ `:75` 的 `if (phase === 'set')` **整段不执行** ⇒ **从未种过 cookie** ⇒ 必然读不到 `ecclaw_probe=probe-20261102` ⇒ `ok=false`。
- **退出码语义**：`process.exit(ok ? 0 : 1)`（`:94`）；catch ⇒ 1（`:99`）。
- **run190 实际值**：`断言整体通过 = false（phase=undefined）` ⇒ **rc=1**；日志第 2 行 `bodyText:"legacyProbe=L1"`（读到的根本不是探针 cookie）。
- **断言条数（设计）= 2**（把合成断言拆成两条独立判定，**强度不变**）：① `hasCookie`（`text.includes('ecclaw_probe=probe-20261102')`）；② `hasPartition`（`Partitions/ecclaw-host/Network` 存在）。

### 2.4 `phase4v-e2e.cjs`（REAL 族）

- **输出格式**：`PASS: <msg>` / `FAIL: <msg>`（`record()`，`:52-57`），收尾 `phase4v e2e: N/M 通过`（`:100`）⇒ **跑批器计 0**（差分器反而数得到，见 §5）。
- **断言现状**：**17 条**（`record()` 调用点 `:74, 77, 78, 79, 80, 81, 82, 83, 86, 87, 90, 91, 92, 93, 96, 97, 98`）：MCP 工具数=27；TOC/REF/SEQ/HYPERLINK/fldSimple PAGE 域指令可见；域结果文本可见；无域文档不出 `[域:`（回归红线）；文本框抽取维持；数组公式带 `(数组→C1:C3)`；共享 master 带 `(共享→D1:D3)`；follower 旧口径不变；无外部链接部件不出行；外部链接行含目标路径；第二个外部链接；外部引用公式文本在位。
- **退出码语义**：`process.exit(fails ? 1 : 0)`（`:102`）；catch ⇒ 1（`:104`）。
- **run190 实际值**：`phase4v e2e: 17/17 通过` ⇒ 17 条全绿、rc=0。

### 2.5 `poll-subscribe-e2e.cjs`（REAL 族）

- **输出格式**：`[0] … [7] …` + `断言整体通过 = …`（`:101`…`:155`）⇒ 计 0。
- **断言现状**：**7 条合成判定** —— `hasAll`（三工具齐备 `:100`）、`okWatch`（拿到 watchId `:111`）、`okE1`（首个事件 `kind==='observe'` 且 `seq>0` `:115`）、`okE2`（seq 递增 `:119`）、`okE3`（seq 递增 `:123`）、`okUi`（界面事件流含 observe `:136`）、`okStop`（停止后排干最终 null `:152`）；合成 `ok = 全部与`（`:154`）。
- **退出码语义**：`process.exit(ok ? 0 : 1)`（`:158`）；catch ⇒ 1。
- **run190 实际值**：`断言整体通过 = false` ⇒ **rc=1**。逐条拆解（`run190-logs/run190-poll-subscribe-e2e.cjs.log`）：
  - `hasAll=true`（工具总数 27，三工具齐备）
  - `okWatch=true`（拿到 `w-mx394czz-2`）
  - `okE1=**false**` —— 事件 `kind` 是 `page` 不是 `observe`（`{"seq":909145,"kind":"page",…,"action":"open"}`）
  - `okE2=true`（909146 > 909145）、`okE3=true`（909147 > 909146）
  - `okUi=**false**` —— `[5] 界面事件流前几条 = `（**空**）
  - `okStop=**false**` —— `[7] 停止后排干：残留 5 条，最终 null = false`
  ⇒ **run190 条件下 4 PASS / 3 FAIL**。**真红**，不是计数问题，Stage 3 必须逐条归因。

### 2.6 `scope-e2e.cjs`（REAL 族）

- **输出格式**：**本来就合规** —— `log('*', …)` + `console.log(\`[${step}] ${msg}\`)`（`:205`/`:221`）⇒ 运行时输出 `[*] PASS · <名> · <详情>`，命中跑批器正则。
- **断言现状**：**代码里有 15 条断言，但一次都没跑**。套件签名 `<hostServerPath> <bridgeFile> <p1|p2|p3>`（`:10`）⇒ 跑批器只传两参 ⇒ `phase === undefined` ⇒ `:223`/`:250`/`:270` 三个分支**全不执行** ⇒ `results` 为空 ⇒ `ok = [].every(...) = true`（`:297`）⇒ **输出 `断言整体通过 = true（0/0）`、rc=0**。**这就是字面意义的"套件全炸但账面全绿"**：它一条断言都没做，却报"整体通过"。
- **15 条断言分布**：
  - p1（`:229` once#1 弹卡并执行 · `:233` once#2 仍弹卡（不记忆）· `:236` once 不写白名单 · `:240` session#1 弹卡并执行 · `:244` session#2 直接放行（不再弹卡）· `:247` session 不落盘）= **6 条**
  - p2（`:256` 重启后 session 失效（又弹卡）· `:260` persistent#1 弹卡并执行 · `:263` persistent 已落盘为对象条目 · `:267` persistent#2 直接放行）= **4 条**
  - p3（`:276` 重启后 persistent 仍放行 · `:283` persistent-scroll 弹卡并执行 · `:287` persistent-scroll 滚动直接放行 · `:291` persistent-scroll 点按仍弹卡 · `:294` persistent-scroll 落盘为 scroll 粒度）= **5 条**
- **退出码语义**：`process.exit(ok ? 0 : 1)`（`:305`）；catch ⇒ 1（`:311`）。
- **接线约束**：p2/p3 的语义**依赖宿主实例重启**（"重启后 session 失效" / "重启后 persistent 仍放行"）⇒ 必须由跑批器在阶段之间重启实例，套件自己做不到。

### 2.7 `two-stage-e2e.cjs`（REAL 族）

- **输出格式**：`[1] … [4] …` + `断言整体通过 = …`（`:107`…`:142`）⇒ 计 0。
- **断言现状**：**2 条** —— `ok1`（`status==='pending'` 且带 `approvalId`，`:106`）、`ok2`（终态 `executed` 且 fixture 计数 +1 / deny 时 `rejected` 且计数不变，`:138-141`）。
- **退出码语义**：`process.exit(ok1 && ok2 ? 0 : 1)`（`:145`）；catch ⇒ 1（`:150`）。
- **跑批器接线缺口**：签名 `<scriptPath> <bridgeFile> <allow|deny>`（`:6`）⇒ 跑批器只传两参 ⇒ `action === undefined` ⇒ `WANT` 取默认「允许」（`:7`）⇒ **deny 分支（`final.status === 'rejected'`）从未被跑批器覆盖过**。本链不扩到 deny（§7 风险 3），但**必须登记**。
- **run190 实际值**：`断言整体通过 = true`；`[1]` ticket `{status:pending,approvalId:w-mx394lu2-2}`、`[2]` 终态 `executed`、计数 `before=64 after=65` ⇒ **2 条全绿**。

### 2.8 `whitelist-e2e.cjs`（REAL 族）

- **输出格式**：`[0] … [7] …` + 每条 `断言 … = true/false` + `断言整体通过 = …` ⇒ 计 0。
- **断言现状**：**5 条** —— `ok1a`（pending+approvalId `:104`）、`ok1`（终态 executed 且计数 +1 `:110`）、`okWl`（白名单已落盘 `127.0.0.1` `:115`）、`ok2a`（二次点击直接 executed、不再弹卡 `:122`）、`ok2`（计数再 +1 `:127`）；合成 `ok`（`:131`）。
- **退出码语义**：`process.exit(ok ? 0 : 1)`（`:136`）；catch ⇒ 1（`:141`）。
- **run190 实际值**：`断言整体通过 = false` ⇒ **rc=1**。逐条：`ok1a=true`；`[2] 票据终态 = null` ⇒ `ok1=false`；`[4] settings.hostWriteGuardAllowlist = []` ⇒ `okWl=false`；`[5] 二次 ecclaw_click` 仍返回 `pending` ⇒ `ok2a=false`；计数 65→65 ⇒ `ok2=false`；`[7] 看门狗：` **输出为空** ⇒ `approval-watcher.cjs` **没点到「允许并信任本页面」**。
  ⇒ **run190 条件下 1 PASS / 4 FAIL**。**真红**（看门狗没生效），Stage 3 必须归因。

### 2.9 名单外但同源的三套（`phase64` / `phase65` / `phase66`）—— 兜底规则的受害者

- summary 第 77-79 行：`phase64-e2e.cjs: PASS=1 FAIL=0 rc=1`（65/66 同）。
- 日志首条 PASS 之后立刻抛：`Error: ENOENT: no such file or directory, open 'F:\soft\02office\rime\weasel\deps\boost_1_84_0\libs\spirit\doc\x3\cppnow_2013\Inside Spirit X3.pptx'`（栈：`previewFull` → `main`）。
- ⇒ **夹具在另一个仓（`F:\soft\02office\…`）**，本仓 `tools/fixtures/` 下无副本 ⇒ **环境缺夹具，不是产品缺陷**。但 `rc=1` 目前既不进 FAIL 也不进 bad ⇒ 账面全绿。
- ⇒ `rc≠0 ⇒ 红` 的兜底**必须**给这类留豁免口，否则 C13 一落地 L1 门禁就永久 3 红。

### 2.10 汇总表

| 套件 | 现状输出格式 | 跑批器计到 | run190 summary | 断言现状 | 断言条数（设计） | 退出码语义 |
|---|---|---|---|---|---|---|
| agent-guard | JSON blob | 0 | `PASS=0 FAIL=0` rc=0 | **零断言** | 7 | 恒 0（异常 ⇒ 1） |
| agent-two-stage | JSON blob | 0 | `PASS=0 FAIL=0` rc=0 | **零断言** | 8 | 恒 0（异常 ⇒ 1） |
| login-state | `[1][2][3]` + 整体行 | 0 | `PASS=0 FAIL=0` **rc=1** | 1 合成 | 2 | `ok?0:1` |
| phase4v | `PASS:` / `FAIL:` | 0 | `PASS=0 FAIL=0` rc=0 | 17 | 17 | `fails?1:0` |
| poll-subscribe | `[0]..[7]` + 整体行 | 0 | `PASS=0 FAIL=0` **rc=1** | 7 合成 | 7 | `ok?0:1` |
| scope | **已合规** `[*] PASS` | 0（`record()` 从未被调用） | `PASS=0 FAIL=0` rc=0 | 15（从未执行） | 15（6+4+5） | `ok?0:1` |
| two-stage | `[1]..[4]` + 整体行 | 0 | `PASS=0 FAIL=0` rc=0 | 2 | 2 | `ok1&&ok2?0:1` |
| whitelist | `[0]..[7]` + 断言行 | 0 | `PASS=0 FAIL=0` **rc=1** | 5 | 5 | `ok?0:1` |
| **合计** | | **0 / 63** | | | **63** | |

**审计锚点（Stage 3 换算的唯一定值）**：
`63 = 7(agent-guard) + 8(agent-two-stage) + 2(login-state) + 17(phase4v) + 7(poll-subscribe) + 15(scope:6+4+5) + 2(two-stage) + 5(whitelist)`。

---

## 3. 两条路的对比裁定

### 3.1 候选① 8 个套件统一输出 `[*] PASS` / `[*] FAIL` / `[*] SKIP`（改套件，断言强度不变）

- **优点**：与 99 个已合规套件口径完全一致（`grep -l "\[\*\]" tools/suites/*.cjs | wc -l` = 99；不合规的**恰好就是**这 8 个）；差分器 `tools/regress-diff.cjs` 的 `scanLog` 同时认 `[*] PASS` 与 `PASS:` 两种行首（`:77-80`）⇒ 统一后差分器与跑批器同口径；诊断文案可原样保留。
- **缺点**：只解决"格式"，不解决"没被调用"。`scope` 输出本来就合规、`login-state` 的 `set` 分支、`two-stage` 的 `deny` 分支，跑批器不传参就永远跑不到；`agent-guard` / `agent-two-stage` 根本没有断言可输出。
- **结论**：**必做，但单独不够**。

### 3.2 候选② 跑批器兜底（`rc≠0 ⇒ 计红`；`PASS=0 && FAIL=0 && rc=0` ⇒ 单列「零断言套件」）

- **优点**：这是**唯一**能兜住"套件崩了但没有红"的机制。`rc` 是套件自报的权威结论；`bad` 只按 FAIL 计数是根因（`:307`）。零断言一旦单列，"0/0 却整体通过"（scope）再也藏不住。
- **缺点**：naive 的"rc≠0 一律红"会把 `phase64/65/66` 的仓外夹具缺失误判成产品红 ⇒ L1 门禁永久不绿 ⇒ 规则必须带环境豁免口（§4.3）。
- **结论**：**必做**，且必须与①配套。

### 3.3 裁定

> **裁定 = ① + ② 两条都要，另加 ③「phase 接线」与 ④「零断言必须清零」的收口要求。**

理由：

1. ①②**互补**：①解决"计数口径不一致"，②解决"口径一致了但套件压根没跑/崩了"。任缺一条，静默失败面都还在。
2. ①②**都不覆盖**一个更靠前的洞：**8 个里有 3 个（`scope` / `login-state` / `two-stage`）的断言依赖跑批器传参，跑批器不传 ⇒ 断言从不执行**。`scope` 尤其讽刺：格式合规，却因 `phase=undefined` 一条断言都没跑，还报 `断言整体通过 = true（0/0）`。若只做①②，`scope` 仍会被②单列为「零断言」——**问题被暴露了，但功能没被验证**。C13 的目标是"消除静默失败面"，不是"把静默改亮"。

### 3.4 ③ phase 接线（本链必须做，含实例重启）

**跑批器侧**：`tools/run-gui-suites.cjs` 新增一张「REAL 族多阶段计划表」，让有 phase 的套件按计划跑，并产出**一条** summary 行（多阶段计数合并相加，phase 列在行尾），以免撞坏差分器的按名索引：

| 套件 | 阶段序列 | 阶段间是否需重启实例 |
|---|---|---|
| `scope-e2e.cjs` | `p1` →(重启)→ `p2` →(重启)→ `p3` | **是**（p2/p3 语义依赖"重启后"） |
| `login-state-e2e.cjs` | `set` →(重启)→ `check` | **是**（check 语义是"宿主重启后只做读"） |

**重启的前置条件**：跑批器只有在**自起实例**时才能重启（`realReused === false`）。跑批器会优先复用用户已开着的 9223（`:352-355`），而**只连、绝不杀**是硬约束（`:57` 注释；`:371` 掉线时直接 break 不接管）⇒ 规则：

- **自起实例时**：按上表跑完整阶段序列，阶段之间 `stopPort(REAL_CDP_PORT)` → `startRealProfileInstance` → `waitBridgeFile`（与现有掉线重启路径 `:372-379` 同构）。
- **复用用户实例时**：**不重启**。`login-state` 只跑 `set` 段（2 条断言，非空），`scope` 只跑 `p1` 段（6 条断言，非空）；summary 行尾标 `phases_skipped=check` / `phases_skipped=p2,p3` + 原因 `reused_user_instance`，并计入 §4.4「缺段清单」，**Stage 3 必须逐套点名结案**（要么用自起实例跑一轮完整序列，要么书面登记为已知弱化项）。

**套件侧**：phase 参数接线属于「跑批器 ↔ 套件」契约，**只改跑批器的传参表，不改套件签名**（`scope`/`login-state`/`two-stage` 本来就支持 phase，只是没人传）。`two-stage` 的 `deny` 段本链**不接**（§7 风险 3）。

### 3.5 ④ 零断言必须清零

- `agent-guard` / `agent-two-stage` 是**零断言且硬编码 exit 0** ⇒ 光改格式没用（无断言可输出）⇒ **必须补断言**（§2.1 的 7 条 / §2.2 的 8 条）。
- **这是本链唯一一处"新增断言"**，必须说清性质：**判据全部取自套件已经采集到的字段**（`out.mode/cardSeen/cardText/approved/exitCode/after/pendingLeft/mcpErrorCount`），**不新增任何观测点、不新增任何环境依赖** —— 是把"观测到的东西"变成"判定"，**不是充数**，是消除"采集了却不判"的漏洞。Stage 3 必须用 §2.10 的 `63` 这个合计数做审计：任何一条断言若不是这 63 条之一，即为违规。

---

## 4. 「什么算红」口径（写死）

### 4.1 三类套件

| 类别 | 判据 | 计入 bad？ | 计入 PASS/FAIL？ | 影响退出码 |
|---|---|---|---|---|
| **绿 GREEN** | `PASS ≥ 1 && FAIL === 0 && rc === 0` | 否 | 是 | 否 |
| **红 RED** | `FAIL > 0` **或** `rc ≠ 0`（未被 §4.3 豁免） | **是** | FAIL 计入；`rc≠0 && FAIL=0` 时**额外记 `RC_FAIL=1`** | 是（exit 1） |
| **零断言 ZERO** | `PASS === 0 && FAIL === 0 && rc === 0` | 否 | 否 | 否（但必须单列 + 进缺段清单） |

- **`rc ≠ 0` 一律算红**（含 `FAIL=0` 的 `rc=1`）：本链核心修复。`rc` 是套件自报的权威结论；`FAIL=0` 只说明"没数到红断言"，不说明"没坏"。
- **`RC_FAIL` 与 `FAIL` 分开计数**：summary 行必须同时给出 `FAIL=n` 与 `RC_FAIL=n`，避免"rc≠0 被折进 FAIL"导致差分器把口径变化误判成回归。

### 4.2 SKIP（条件跳过）

- `[*] SKIP` **单独计数，计入 SKIP 合计**，**不算红**（沿用既有铁律：SKIP ≠ 回归）。
- SKIP 必须**逐套可见**（summary 行带 `SKIP=n`）。
- **SKIP_HEAVY**（`SKIP ≥ PASS` 且 `PASS ≥ 1`）：单列提示，**不自动判红**，但进 Stage 3 复核清单。理由：run190 的 5 条 SKIP 分布在 phase89(1) / phase95(2) / phase96(2)，都是既有条件跳过，判红会制造假红。

### 4.3 `rc≠0` 的豁免口（环境缺夹具 / 整族假红）

`rc ≠ 0` 时，**跑批器必须读该套件日志的第一条 `Error:` / `FATAL` / `ENOENT`**，按下表归类：

| 首条错误的形态 | 归类 | 计入 bad？ | 处置 |
|---|---|---|---|
| `ENOENT` 且路径是**仓外绝对路径**（不在 `<repo>/tools/fixtures/` 下） | `ENV_MISS` | **否** | 单列统计 + Stage 3 给出处置（夹具搬进仓内 fixture 目录，或书面登记为环境项） |
| `CDP 主应用目标未就绪` | `MULTI_INSTANCE_FAKE_RED`（整族假红） | **否** | 单列统计 + 沿用既有判读铁律（跑批器头部注释 `run-gui-suites.cjs:24-25`） |
| 工具报错 / 断言不成立 / 其它异常 | `TRUE_RED` | **是** | 真红 |
| 超时（单套 10 分钟上限 `:287`） | `TIMEOUT` | **是** | 真红（登记超时套件名） |

- **`ENV_MISS` / `MULTI_INSTANCE_FAKE_RED` 不计入 bad，但仍必须出现在 summary 里**（不允许"消失"）。理由：C13 要消除的是**静默**，不是**误报**；豁免 ≠ 隐身。
- run190 落在这条豁免里的具体对象：**`phase64` / `phase65` / `phase66`**（仓外 `F:\soft\02office\rime\weasel\…\Inside Spirit X3.pptx` 缺失）。Stage 3 必须逐套结案。

### 4.4 缺段清单（phases_skipped）

- 复用用户实例导致阶段没跑全的套件（§3.4），summary 行尾标 `phases_skipped=…`，并进缺段清单。
- **缺段 ≠ 绿**：它既不是 ZERO（跑了一些断言），也不算满血。Stage 3 必须逐套点名结案。

### 4.5 整体退出码

- `bad > 0` ⇒ 跑批器 `exit 1`（保持 `:404` 语义，但 `bad` 的定义按 §4.1 扩大）。
- `bad === 0` ⇒ `exit 0`。
- **ZERO 与缺段不单独影响退出码**（否则本链完成前 L1 永远红），但 **summary 必须单列两段**（`=== ZERO: n 个零断言套件 ===` / `=== 缺段: n 个套件阶段未跑全 ===`），且 **C13 的完成判据是「ZERO = 0 且缺段清单结案」** ⇒ 写进 Stage 3 门禁。

---

## 5. Stage 2 写集（逐文件，写死）

**允许改动的文件恰好 9 个，一字不多**：

| # | 文件 | 改什么 | 不许改什么 |
|---|---|---|---|
| 1 | `tools/suites/agent-guard-e2e.cjs` | 补 §2.1 的 7 条断言 + 输出 `[*] PASS/FAIL` 行 | 不得删 JSON blob（诊断信息）；不得改观测逻辑 |
| 2 | `tools/suites/agent-two-stage-e2e.cjs` | 补 §2.2 的 8 条断言 + 同上 | 同上 |
| 3 | `tools/suites/login-state-e2e.cjs` | 合成断言拆成 2 条 + 输出 `[*] PASS/FAIL`；保留 `[1]/[2]/[3]` 诊断行 | 不得改 `hasCookie` / `hasPartition` 判据 |
| 4 | `tools/suites/phase4v-e2e.cjs` | `record()` 输出改为 `[*] PASS/FAIL`（或追加等价的 `[*]` 行）；保留 `PASS:/FAIL:` 原文与收尾汇总 | 不得改 17 条断言的判据与条数 |
| 5 | `tools/suites/poll-subscribe-e2e.cjs` | 7 条合成判定拆成 7 条独立 `[*]` 输出；保留 `[0]..[7]` 诊断行 | 不得改判据 |
| 6 | `tools/suites/scope-e2e.cjs` | `record()` 已合规，**只需**保证逐条 `[*] PASS/FAIL` 输出，且 `phase` 缺失时**不得**再报"整体通过 = true（0/0）"，须显式失败退出 | 不得改 15 条断言判据 |
| 7 | `tools/suites/two-stage-e2e.cjs` | 2 条断言拆成 2 条 `[*]` 输出；保留 `[1]..[4]` 诊断行 | 不得改判据 |
| 8 | `tools/suites/whitelist-e2e.cjs` | 5 条断言拆成 5 条 `[*]` 输出；保留 `[0]..[7]` 诊断行 | 不得改判据 |
| 9 | `tools/run-gui-suites.cjs` | ① 计数与 `bad` 口径按 §4 落地（`rc` / ZERO / ENV_MISS / 假红 / 缺段）；② summary 逐套可见 + 单列统计段；③ REAL 族多阶段计划表 + 阶段间实例重启（仅自起实例时）；④ 退出码按 §4.5 | **不得**改 `SELF`/`ISOLATED`/`REAL` 三张表归属；**不得**改单套 10 分钟上限；**不得**改跑批器互斥锁语义；**不得**改产品码（`electron/` `src/` `resources/`） |

**不在写集内（明确排除）**：

- `tools/regress-diff.cjs` —— **本链不并**。理由（Stage 3 只需复核，不必修）：差分器按 `<prefix>-<name>.log` 找日志（`tools/regress-diff.cjs:117`），跑批器写 `gui-<name>-e2e.log`（`run-gui-suites.cjs:279`），**名字约定不一致**；run190 的做法是人工把日志改名/复制成 `run190-<name>.log` 放进 `run190-logs/`。改成一致会牵动 `scanLog` 与 `--prefix` 语义，风险面大于收益 ⇒ **登记为下一链候选 ②**（成本最低）。
- `electron/` `src/` `resources/` —— **产品码零改动**（本链全程）。
- 其它 99 个套件 —— 不动。
- MCP 工具数恒 27；不新建套件；不放宽任何既有断言；不动明文密码页；会话持久化语义零改动（`browserTabGroups` / `browserTabOrder` / `host-session.json` / `host-history.json` / `host-downloads.json` / `host-clear-data-prefs.json`）。

---

## 6. L1 基线口径影响预期（Stage 3 必须给换算）

- **这是口径更新，不是回归**。8 个套件的**既有**断言会计入合计 ⇒ 合计数必涨。
- **审计锚点：新增可计数断言 = 63 条**（§2.10 公式）。Stage 3 换算表必须证明：**新增 PASS 全部来自这 63 条**，不多不少。
  分解：agent-guard 7 + agent-two-stage 8 + login-state 2 + phase4v 17 + poll-subscribe 7 + scope 15（6+4+5）+ two-stage 2 + whitelist 5 = **63**。
- **新基线 = 3206 + 63 − (这 63 条里的失败条数)**，SKIP 仍为 5（除非条件跳过有变，Stage 3 如实记录）。
- **按 run190 观测值做的条件预测**（Stage 3 以实跑值为准，本表只是预期区间）：
  - `agent-guard` 7 全绿、`agent-two-stage` 8 全绿、`phase4v` 17 全绿、`two-stage` 2 全绿 —— run190 日志已证实这四条满足全部判据（§2.1/2.2/2.4/2.7）。
  - `poll-subscribe` run190 下 **3 红**（`okE1`/`okUi`/`okStop`）、`whitelist` run190 下 **4 红**（`ok1`/`okWl`/`ok2a`/`ok2`）⇒ 这两套**大概率仍红**，必须逐条归因（真 bug / 断言脆弱 / 环境 / 多实例假红），**不许回退产品迁就旧断言**。
  - `login-state` 接线 `set` 段后预计转绿（2 条）；`scope` 接线 p1 段后预计转绿（6 条），p2/p3 取决于实例重启是否执行。
  - ⇒ **乐观上界** = 3206 + 63 = **3269 PASS / 0 FAIL / 5 SKIP**；**若 poll-subscribe 与 whitelist 的红被确认为真红** ⇒ ≈ **3262 PASS / 7 FAIL / 5 SKIP**。**Stage 3 必须以实跑值为准。**
- **`phase64` / `phase65` / `phase66`** 的 `rc=1` 在新口径下归 `ENV_MISS`（不计红），它们那 1 条 `[*] PASS`（MCP 工具数=27）在 summary 里照旧计数。
- **`phase96` 那条在线半条断言**：run190 是 `PASS=59 FAIL=0 SKIP=2`（summary 第 101 行）。本链**只如实记录**当前状态，不解决。
- **差分注意**：`tools/regress-diff.cjs` 用 `PASS=0 && FAIL=0` 判「计数口径漏计」（`:93`/`:117-122`）。新口径下这 8 个不再是 `PASS=0 FAIL=0` ⇒ 差分器不再报"漏计" ⇒ 属**预期**，Stage 3 差分表须写明这 8 个套件的漏计告警消失是**修复的证据**，不是回归。

---

## 7. 风险与已知缺口（Stage 2/3 必须带着走）

1. **实例重启会打断 REAL 族**：自起实例时在 `scope` / `login-state` 的阶段之间重启实例，重启窗口内不跑其它套件（串行跑完再重启），但**重启后桥接文件可能仍是旧实例写的**（`waitBridgeFile` 只等"能解析出 port"，不校验实例身份）—— 现有掉线重启路径（`:372-379`）有同样的问题，本链**沿用现状、不扩大范围**；Stage 3 若见整族假红先查这条。
2. **复用用户实例时阶段跑不全** ⇒ `scope` 只 p1、`login-state` 只 set ⇒ 缺段清单必须结案（§4.4）。
3. **`two-stage` 的 `deny` 段本链不接** ⇒ 该分支仍无跑批器覆盖，登记为下一链候选。
4. **`agent-guard` / `agent-two-stage` 依赖真实 LLM agent（`openclaw agent --local`）+ MCP 点击** ⇒ 慢（240s 上限 `:132`/`:134`）且受模型行为影响。补断言后它们**从"永远绿"变成"可能红"** —— 这是本链的目的；若模型当轮不配合，Stage 3 会表现为真红，**须归因，不得回退断言**。
5. **`poll-subscribe` / `whitelist` 的红疑似环境/看门狗问题**（`okUi` 空、`okStop` 未 null、看门狗输出为空、`[2] 票据终态 = null`）—— Stage 3 必须逐条查清是"看门狗没点到"还是"产品没弹卡"。`whitelist` 的 `[2] 票据终态 = null` 说明 `pollStatus` 40 次轮询都没拿到终态，而 `[1]` 显示票据确实是 `pending` ⇒ **票据卡在 pending**，更像产品/宿主侧问题，不是输出格式问题。
6. **跑批锁 TTL（1800s）**：全量 L1 20–30 分钟 ⇒ 跑批期间必须由持锁者用同一 session id 定期 `relay-lock.ps1 -Action renew` 续心跳。
7. **跑 GUI 回归一律沙箱**：`ECCLAW_SANDBOX=1`（跑批器已内置 `:270`）+ 独立虚拟桌面实例，禁抢用户前台。

---

## 8. Stage 2 交付判据（自检用）

- 严格按 §5 写集实施；每条断言输出一行 `[*] PASS` / `[*] FAIL`，**原有诊断文案一并保留**。
- 跑批器按 §4 口径补兜底，summary **逐套可见**。
- **断言强度零放宽**：改前改后逐条对照，断言条数与判据不变（唯一例外是 §3.5 写死的 agent-guard 7 条 / agent-two-stage 8 条）。
- 不新建套件；`pnpm typecheck` 与 `pnpm build` 通过；MCP 恒 27；零新依赖；产品码零改动；不动明文密码页；会话持久化语义零改动。
- 单独跑这 8 个套件，逐套贴出改后的 summary 行，证明「有红会变红、有绿会计 PASS」。

---

## 9. 本环的交接说明（含两处主动偏离，如实记录）

1. **旧链产物另存**：本链的 `RELAY_ARTIFACT` 是通用名 `docs/relay/stage-N-inventory.md`，而该名上还是 C12 链的产物。按本仓既有惯例（覆写同名文件，C10/C11/C12 链皆如此，旧件在 git 历史里），本环**覆写**该名，同时**另存** C12 的 4 份为 `docs/relay/stage-{1,2,3,4}-c12-inventory.md`（与仓内 `stage-1-c9-inventory.md` / `stage-1-c8-inventory.md` 等既有命名同构），使 C12 的取证在**工作树**里也留得下。⇒ 人工验收点：git 提交时这 4 个是新增文件，`docs/relay/stage-N-inventory.md` 是修改文件。
2. **下一环 prompt 的序位推进**：交接规程要求「只改 5 处、其余一字不动」。本环**额外**把 prompt 里描述本环身份的三处序位同步推进（`CHAIN … | link relay-01of04` → `relay-02of04`；`Session naming: this link is relay-01of04, the next one is relay-02of04-…` → `relay-02of04` / `relay-03of04-…`；交接规程里的「1→2 / stage-1→stage-2 / 01of04→02of04」同步改为「2→3 / stage-2→stage-3 / 02of04→03of04」）。**理由**：不推进的话，第 2 环会读到「this link is relay-01of04」并把下一环命名成重复的 `relay-02of04`，链序在人类可见的会话列表里就断了。其余内容逐字未动。
3. **闸门调用是两次 commit**：台账 `stages` 初始为空数组，而闸门的 `stage_done` 只按 `id` 解析已存在的 stage（`docs/relay/relay-ledger.ps1:582-601`），且 `append_stage` 在 `stage_done` 之后才生效（同文件 `:702`）⇒ 单个 patch 里放不下。故先 `append_stage(id=1)`，再 `stage_done=1 + bump_current_stage + next_session_id`（规程要求的三个意图在**第二个** patch 里一次提交）。两次 patch 文件留档在 `docs/relay/patch-stage1-append.json` / `patch-stage1-done.json`。
4. **本环台账回写结果**：`current_stage 1→2`；`next_session_id = f5b9c89e-52c6-4c09-808e-bdf857d4f1d3`；`sessions` 记录本环会话 `281ff0db-1acd-4586-92de-71b3ddf4052a`（由闸门自动登记）；`notes` 追加 3 条裁定摘要；stage 1 条目带 `verdict / red_rule / stage2_write_set / countable_assertions_after_stage2=63 / baseline_expectation`。
5. **未执行的 git 写操作**（人工验收点）：本环**没有** commit / push / tag。工作树新增：`docs/relay/stage-1-inventory.md`（改写）、`docs/relay/stage-{1,2,3,4}-c12-inventory.md`（新增）、`docs/relay/patch-stage1-*.json`（新增）、`docs/relay/next-relay-prompt.txt`（改写）。
