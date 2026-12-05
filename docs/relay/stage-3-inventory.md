# C29 接力链 · 环 3 产物（relay-03of04）

- **链**：`relay-chain-20261205-154927` ｜ **环**：3 / 4（`relay-03of04`）
- **会话 id**：`75cb3ddf-f538-428c-8e1c-2ad6c766c2fc`
- **批次**：C29 — 接力驱动重跑自愈 + 编码边界残余收口
- **上游**：环 1（`docs/relay/stage-1-inventory.md`）裁定 → 环 2（`docs/relay/stage-2-inventory.md`）实施 5 个文件
- **写集（本环）**：`docs/relay/stage-3-inventory.md`、`docs/relay/stage-3-c28-inventory.md`、`docs/PS-ENCODING-SOP.md`（append-only §8.6）、台账 patch ×2、`docs/relay/next-relay-prompt.txt`
- **证据留档**：`C:\Temp\c29-stage3-verify\`（干跑装置、方向 D 探针、SOP 追加脚本，**一律不删**）
- **C28 同名产物归档**：`docs/relay/stage-3-inventory.md` → `docs/relay/stage-3-c28-inventory.md`（复制不删原件，sha256 两值同为 `1959df50…86e17`）

---

## 一、结论摘要

环 3 是**干跑环**：**零产品码改动、零新增依赖、零断言改动**（唯一新增是 SOP 的 §8.6 登记段，append-only）。

1. **门禁全绿**：受影响的 3 套自测（35/0 · 53/0 · 47/0）+ 相关族 3 套（52/0 · 162/0 · 185/0）+ `pnpm typecheck` RC0 + `pnpm build` RC0 + MCP 工具数 **27** + 端口 **8898 / 9223 listeners = 0**。
2. **假工作区三场景 + 换 id 对拍全绿**（S1–S5）：`source=parameter` > `source=ledger` > `source=prompt`，且**改写 prompt 里的 id 确实换掉解析结果**（S4）。
3. **锁 FREE 自愈按裁定口径落地**（S6）：驱动打印**恰好一行** `SPAWN_HINT reason=chain_lock_absent`，锁侧 `missing_session` / **exit 6** 语义原样保留，驱动自身 **exit 3**，**不编造身份、不自行 acquire 锁**。
4. **锁在位时自愈不打断正常链**（S7）：holder 被带进 prespawn ⇒ `SPAWN_LOCK_PRE_ADOPTED` ⇒ `RELAY_SPAWN_OK`，**exit 0**；并以 S8 反证「把下一环 id 传给 prespawn」会得 `lock_not_mine` / exit 5。
5. **真链锁全程零触碰**：干跑前后 `docs/relay/.relay.lock` 的 sha256 **逐字相同**（`8f50046d…19f2`），holder 仍是本环。
6. **历史 mojibake 产物按方向 D 判据重新分档**（见 §五）：91 件中 **41 件原文仍在**、**46 件已丢字节不可逆**，全库 U+FFFD 计数 = 0。

---

## 二、门禁证据（实测）

| 编号 | 项目 | 命令 / 装置 | 结果 |
|---|---|---|---|
| T1 | 编码普查套件 | `node tools/ps-decode-selftest.cjs` | **35 PASS / 0 FAIL**（环 2 后基线，环 3 未改） |
| T2 | 捕获点 PS 自测 | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **53 PASS / 0 FAIL**（含 G1/G2 干跑三场景） |
| T3 | 捕获点编码自测 | `node tools/relay-capture-encoding-selftest.cjs` | **47 PASS / 0 FAIL**（含 E8 静态守卫） |
| T4 | 夹具守卫 | `node tools/fixture-guard.cjs --selftest` | **52 PASS / 0 FAIL**（恰等基线） |
| T5 | 跑批器 | `node tools/run-gui-suites-selftest.cjs` | **162 PASS / 0 FAIL**（恰等基线） |
| T6 | 差分器 | `node tools/regress-diff-selftest.cjs` | **185 PASS / 0 FAIL**（恰等基线） |
| T7 | 类型检查 | `pnpm typecheck` | **RC0**（日志 `C:\Temp\c29-stage3-typecheck.log`） |
| T8 | 构建 | `pnpm build` | **RC0**（日志 `C:\Temp\c29-stage3-build.log`） |
| T9 | MCP 工具数 | `resources/mcp/host-server.mjs` 工具定义计数 | **27**（红线，未增减） |
| T10 | 端口占用 | `Get-NetTCPConnection -LocalPort 8898 / 9223` | **8898 = 0**、**9223 = 0**（9223 全程未碰；**本环未发出任何 kill**） |
| T11 | 字节纪律 | 扫描 4 个改动文件 | `relay-spawn.ps1` 41037 B / `relay-capture-encoding-selftest.ps1` 20925 B：**CRLF=0 · nonASCII=0 · BOM=false**；两个 `.cjs`：CRLF=0（中文断言文本使 nonASCII>0，属预期） |
| T12 | 字节纪律 · SOP | `docs/PS-ENCODING-SOP.md` | `git diff --numstat` = **76 / 0**（环 2 的 66/0 + 本环 §8.6 的 10/0）⇒ **append-only，零删除** |

**零回归核对**（计划环 3 要求逐项对照）：`git diff -- docs/relay/relay-spawn.ps1` 全文只有 **2 个 hunk**
——① session id 解析（`:421` 后新增 prompt 分支）、② prespawn 取参（`:641` 后新增 holder 读取与 `$prespawnArgs`）。
**permit nonce 正则 `SPAWN_PERMIT ok nonce=(\w+)`、`SPAWN_OUTPUT` 回显、退出码 2/3/4/0、`-Stage '0'` 均不在 diff 内 ⇒ 逐字未变**。

---

## 三、假工作区干跑对拍（`C:\Temp\c29-stage3-verify\run-stage3.ps1`，15/0）

装置：把 `relay-spawn.ps1` 与 `relay-lock.ps1` **逐字复制**到假仓库 `C:/Temp/c29-stage3-verify/fake-repo/docs/relay/`
（`$PSScriptRoot` 因此指向假目录 ⇒ 驱动读的是**假锁**），假台账 `fake-repo/docs/relay.json` + 假 prompt；
PATH 前置 `C:/Temp/c28-stage3-selftest/bin`（假 `claude.exe`）⇒ **不启动任何真实运行时**。

| 编号 | 场景 | 期望 | 实测 |
|---|---|---|---|
| S1 | 台账 `1111…` + prompt `2222…` + 显式 `-SessionId 3333…` | 显式参数最高 | `source=parameter id=3333…` ✅ |
| S2 | 台账 `1111…` + prompt `2222…`，无参数 | 台账压 prompt | `source=ledger id=1111…` ✅ |
| S3 | 台账 `next_session_id=""` + prompt `4444…` | 回退 prompt | `source=prompt id=4444…` ✅ |
| S4 | 同一工作区**改写 prompt 为 `5555…`** 后重跑 | 换 id 生效 | `source=prompt id=5555…`，干跑 **exit 0**、**不产 `RELAY_SPAWN_OK`** ✅ |
| S5 | 台账 `1111…` + prompt `6666…` | 台账仍压 prompt（已登记口径） | `source=ledger id=1111…` ✅ |
| S6 | **锁 FREE**（无 `.relay.lock`）+ `-Execute -AdoptLock` | 一行 HINT + 保留 exit 6 | `SPAWN_HINT reason=chain_lock_absent` **恰好 1 行**；`SPAWN_REFUSED reason=missing_session`；`FAIL reason=lock_prespawn_failed exit=6`；驱动 **exit 3**；**锁文件未被创建** ✅ |
| S7 | 锁在位（`holder=holder-one`）+ `-Execute -AdoptLock` | 不得打断正常链 | `LOCK_ADOPTED … prev_holder=holder-one`（holder 被带进 prespawn，**无 `lock_not_mine`**）+ `SPAWN_LOCK_PRE_ADOPTED` + `RELAY_SPAWN_OK`，**exit 0** ✅ |
| S8 | 直接对**假锁脚本**传**外来 id** | 锁必须拒绝 | `lock_not_mine`，**exit 5** ✅（反证驱动绝不能传下一环 id） |

**真链零触碰**：干跑前后 `docs/relay/.relay.lock` sha256 = `8f50046d980ec2f032db5ea115ce124baaf180493e2f1b6c33ebee93d0bf19f2`（**逐字相同**），
holder 仍是 `75cb3ddf…`；假仓库之外的目录没有任何写入，**未真起第二条链、未占真锁**。

---

## 四、本环唯一的一处文件改动：SOP §8.6（append-only）

`docs/PS-ENCODING-SOP.md` 文末追加 §8.6「历史产物的可逆性分档」（**10 行，零删除**），
把 §8.5 的策略从「既有 mojibake 不可逆」这一句**量化并加档**（见 §五），**策略本身不变**（仍是不修历史文件）。

---

## 五、历史 mojibake 产物：方向 D 判据的实测分档（只登记，**不修任何历史文件**）

判据仍是 §7 / §8.5 的那条：**能否反演还原原中文**；「含 U+FFFD」**零鉴别力**。

- 91 件产物：**纯 ASCII 4** 件、带非 ASCII **87** 件；**全库 U+FFFD 计数 = 0** ⇒ 再次实测确认该判据无效。
- 分档：**41** 件字节是合法 UTF-8 且**不含 `?`**（原文仍在文件里；抽样 3 件中 `00054ee4…` / `01a23464…` 确认是原始中文，
  如「（stage 3 已结束并将交接推进到 …」「C16 链已收官。」）；**46** 件含 `?`（合计 **1096** 个）⇒ **捕获当时已丢字节，不可逆**。
- **GBK 反演必然再丢**：把 cp936 视图反演回 UTF-8，抽样 3 件的 U+FFFD 分别 **2 / 54 / 63**、`?` **2 / 54 / 83** ⇒ 反演救不回。
- **处置策略不变**（§8.5 三条照旧）：历史产物只冻结不修；那 41 件「原文仍在」的可读件**也不批量改写** ——
  它们是**证据**，改写历史产物属**人工验收点**；新写路径继续走字节保真（CP-09 形态）。

---

## 六、偏离说明（1 处）

**计划环 3 的门禁「⑨ 组基线 34 + 新条目 = 35/0」已达成（T1 = 35/0）**，但**普查基线常量仍是 8** ——
环 1 已裁定：`tools/relay-capture-encoding-selftest.cjs` 的 PS 调用全部运行时解析，对普查贡献恒为 **0**，
顶高基线会让该文件自带的 **E6** 断言翻红 ⇒ 等于**放宽既有断言** ⇒ 违反红线。
登记形态 = **白名单加一个条目 + 一条新增只增断言**（断言"该文件字面量 PS 捕获点数 = 0"）。

**诚实核对**：`tools/ps-decode-selftest.cjs` 的既有断言「全部落在已登记文件内」的白名单**由 3 个条目扩为 4 个**
（新增 `relay-capture-encoding-selftest.cjs`）—— 这**就是**登记本身，断言语义（「所有捕获点必须落在登记名单内」）与
**基线常量 `psCalls.length === 8`** 逐字未改；本环实测 T1 = 35/0。

---

## 七、诚实清单（未做 / 不确定 / 未覆盖）

1. **干跑用的是 `-Runtime claude-code` 分支**（环 2 遗留项仍在）：真链走 `cc-haha` 分支，二者的 session id 解析代码路径**相同**
   （`$isClaudeCli` 同时为真），但 cc-haha 的**可执行名解析与启动**差异**未被本环干跑覆盖**（真链首次起环时才会真正走一遍）。
2. **S7 用的是假 `claude.exe`**（C28 留下的替身），**没有真起过任何运行时**；真链的 prespawn 只在起环 4 时被真正走一遍。
3. **`SPAWN_HINT` 仍只有一行文本**，没有机器可读出口（JSON / 事件）—— 需要自动化判断「该补锁」时需另开形态。
4. **⑨ 组白名单（4 条）与普查基线（8）之间没有数字耦合**：新登记文件的贡献恒为 0，登记事实靠**新增断言**保证。
5. **未跑全量 L1**（基线沿用 C23 / 107 套 / **3202 PASS / 0 FAIL / 4 SKIP**）：本环只动 `docs/**` 与 `tools/**` 下的自测与文档，
   **不触碰** `electron/`、`src/`、`suites/` ⇒ 按「只跑受影响族」纪律，本环门禁 = §二 的 T1–T10。
6. **8898 端口当前无在位夹具**（listeners = 0）：如实登记，**未发出任何 kill**，也不追查（与本环无关）。
7. **没有做任何 git 写**（无 commit / 无 add / 无 push），符合「链内不做 git 写」；台账两笔 patch 走 `docs/relay/relay-ledger.ps1` 闸门，
   顺序为**先 `append_stage`、后 `stage_done`**。
8. **下一环 prompt 相对本环 prompt 多改了 3 处**（非强制项，均为末环适配）：① `CHAIN … | link relay-04of04` 的序号位；
   ② 「Session naming」行的「this link is relay-04of04 / the next one is **none**（本链末环，不造第 5 环）」；
   ③ 「On completion」条改写为**末环收尾配方**（两笔台账 patch：`append_stage`(id=4) → `stage_done`+`bump_current_stage`+`set_status=done`+`next_session_id=""`；
   **释放链锁**；**不起第 5 环**；git 写仍属人工验收点）。
   —— 否则末环会按模板去起一个不存在的 relay-05（C28 同款坑，已在 SOP/记忆里留档）。
   强制要求的 5 项改动（`RELAY_STAGE` / `RELAY_ARTIFACT` / `RELAY_SESSION_ID` / `RELAY_LINK` / 「relay stage 3」→「relay stage 4」）**逐项落地**。

---

## 八、交给环 4 的活（未做，明确列出）

1. **收官总账** `docs/relay/stage-4-inventory.md`；**复制归档 C28 的四份同名产物**为 `stage-{1,2,3,4}-c28-inventory.md`
   （本环已归档第 3 份；第 1、2 份由环 1/环 2 产出，第 4 份由环 4 自行归档），**复制不删原件 + sha256 核对**。
2. **台账两笔 patch**：先 `append_stage`（id=4），再 `stage_done`（id=4）+ `bump_current_stage` + 终态 `set_status=done`
   + `next_session_id=""`；**释放链锁**（`relay-lock.ps1 -Action release`）。
3. **交人工**（链内不做 git 写）：`git commit` + `push`（**禁 `git add -A`**）；活台账 **move** 腾位；README 目录行 + `## 5.179` +
   §8「当前状态（… · C29）」；`task.md` 第一百七十四阶段。
4. **人工验收点清单**（命中即 `blocked` 停下）：git 写 / 发布 / 删数据 / 改门禁阈值 / 写集冲突。
