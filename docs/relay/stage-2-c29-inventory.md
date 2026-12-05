# C29 接力链 · 环 2 产物（relay-02of04）

- **链**：`relay-chain-20261205-154927`
- **环**：2 / 4（`relay-02of04`）
- **会话 id**：`3e42f86a-b2b5-420b-9fc6-c996a2e1205d`
- **批次**：C29 — 接力驱动重跑自愈 + 编码边界残余收口
- **目标句**：见 `docs/relay.json` 的 `goal` 字段与 `docs/plan-relay-next26.md` §C29 四环设计 / 环 2
- **上游**：环 1（`docs/relay/stage-1-inventory.md`）已完成全量普查并给出坑 A / 坑 B / ⑹ 组 / CP 点 / 历史 mojibake 五项裁定
- **写集**：`docs/relay/relay-spawn.ps1`、`tools/ps-decode-selftest.cjs`、`tools/relay-capture-encoding-selftest.ps1`、`tools/relay-capture-encoding-selftest.cjs`、`docs/PS-ENCODING-SOP.md`、`docs/relay/stage-2-inventory.md`
- **回滚副本**：`C:\Temp\c29-stage2-rollback\`（5 份 `.bak`，改前留）
- **证据留档**：`C:\Temp\c29-stage2-selftest\`（探针脚本与假仓库，一律不删）

---

## 一、结论摘要

环 2 按环 1 的裁定落了 5 个文件，**产品码零改动、零新增依赖、既有断言只增不放宽**。

1. **坑 A（session id 优先级）已落地**：`relay-spawn.ps1` 的 session id 解析改为四级 —— **显式参数 > 台账 > prompt > 新 UUID**。prompt 分支插在台账分支之后、`generated` 之前，**没有动**显式参数分支（`:391-400`）与台账分支（`:401-420`）；prompt 文本在 `:305` 已经读入内存，因此**零额外 IO**。新增来源标签 `source=prompt`。
2. **坑 B（prespawn 身份）已落地，且证实"本链不改锁脚本"**：环 1 已查明 `relay-lock.ps1` **本来就支持** `prespawn -SessionId`（全局参数 `:74`，prespawn 分支 `:373-382` 消费它），所以**本环不改锁脚本**。驱动现在从**锁脚本同目录**（`<驱动目录>/.relay.lock`，即 `$PSScriptRoot`）读出 `holder`：非空则 `-SessionId <当前锁持有者>` 传给 prespawn；为空则打印**一行** `SPAWN_HINT`，**不编造身份、不自行 acquire 锁**，锁侧的 `missing_session` / **exit 6** 语义原样保留，驱动自身仍 exit 3。
   > **实测铁证**：传给 prespawn 的**必须是当前锁 holder，绝不能是下一环 id** —— 传下一环 id 会得到 `lock_not_mine` / exit 5，会打断正常链（环 1 的 S5 实证）。本环代码里因此显式禁止 `$prespawnArgs += @('-SessionId', $requestedSessionId)`，并由 G1/E8 静态守卫锁死这条禁则。
3. **⑹ 组登记口径**：代码里的组标签是 **⑹**（计划文的"⑨ 组"是编号漂移）。`tools/relay-capture-encoding-selftest.cjs` 的 PS 调用全部是**运行时解析的变量**，对普查的贡献恒为 **0**，因此"基线 8→9"与代码现状**互斥**；强行顶高会让该文件自带的 **E6** 断言翻红，等于**放宽既有断言**，违反红线。**裁定：普查基线常量保持 8**，登记形态 = 白名单加一个条目 + 一条新增只增断言（断言"该文件字面量 PS 捕获点数 = 0"），使登记事实与基线数字**同时为真**。该形态与计划环 3 的门禁"34 + 新条目 = 35/0"逐字吻合。
4. **CP-06 / CP-07 / CP-11 只登记为潜在点，不收敛**：形态与真实缺陷同形（`& pwsh … 2>&1` + 936 代码页解码），但当前载荷是 ASCII ⇒ **不是现存缺陷**；字节保真的参照形态是 **CP-09**（`relay-watch.ps1:254-255` 的 `Start-Process -RedirectStandardOutput`）。本链不碰 `relay-watch.ps1` / `start-relay.ps1`。
5. **历史 mojibake 产物：只冻结不修**。方向 D 的唯一判据是**能否反演还原原中文**（`U+FFFD` 计数恒 0，没有鉴别力）；新写一律字节保真。

---

## 二、改动清单（5 个文件，均为字节级插入）

| 文件 | 增/删 | 内容 |
|---|---|---|
| `docs/relay/relay-spawn.ps1` | **+47 / −4** | 坑 A 的 prompt 分支；坑 B 的 `$chainLockHolder` 读取、`$prespawnArgs` 组装、`SPAWN_HINT` 单行输出；prespawn 的两条调用路径（字节捕获路径 + 旧回退路径）同步改用 `$prespawnArgs`。`-Stage '0'`、nonce 正则、退出码 2/3/4/0、C28 捕获助手块**全部未动** |
| `tools/ps-decode-selftest.cjs` | **+14 / −2** | ⑹ 组白名单抽成 `registeredPsFiles` 并追加 `'relay-capture-encoding-selftest.cjs'`；新增 **1 条只增断言**（该文件字面量 PS 捕获点数 = 0）；**基线常量 8 未动** |
| `tools/relay-capture-encoding-selftest.ps1` | **+87 / −0** | 新增 **G1**（6 条静态守卫）+ **G2**（5 条干跑实测：source=ledger / source=parameter / **source=prompt** / 干跑 exit 0 且不产 `RELAY_SPAWN_OK` / 干跑不碰链锁） |
| `tools/relay-capture-encoding-selftest.cjs` | **+30 / −0** | 新增 **E8**（7 条静态守卫，与 G1 互为跨语言双证） |
| `docs/PS-ENCODING-SOP.md` | **+66 / −0**（append-only） | 新增 **§8**：8.1 session id 优先级 + "只改 prompt 不足以换 id"操作口径；8.2 prespawn 身份与 `SPAWN_HINT`；8.3 ⑹ 组登记口径；8.4 CP-06/07/11 潜在点登记；8.5 历史 mojibake 处置策略三条。**§1–§7 一字未改** |

另新增未跟踪文件：`docs/relay/stage-2-c28-inventory.md`（= 原 C28 版 `stage-2-inventory.md` 的逐字副本，sha256 `541A9E803E611D0D076C4F5AFB23411BAD370B90B2496819FD6C7E7C834481F5`，供历史留存）。

---

## 三、实测证据

| 编号 | 项目 | 命令 / 装置 | 结果 |
|---|---|---|---|
| T1 | 编码普查套件 | `node tools/ps-decode-selftest.cjs` | **35 PASS / 0 FAIL**（原 34/0，+1 只增） |
| T2 | 捕获点 PS 自测 | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **53 PASS / 0 FAIL**（原 42/0，+11） |
| T3 | 捕获点编码自测 | `node tools/relay-capture-encoding-selftest.cjs` | **47 PASS / 0 FAIL**（原 40/0，+7） |
| T4 | 字节纪律 · 驱动 | 扫描 `docs/relay/relay-spawn.ps1` | CRLF=**0** / nonASCII=**0** / BOM=**false** / **41037 B** |
| T5 | 字节纪律 · 自测脚本 | 扫描 `tools/relay-capture-encoding-selftest.ps1` | CRLF=**0** / nonASCII=**0** / BOM=**false** / **20925 B** |
| T6 | prespawn · 锁在位 | 假仓库 `C:/Temp/c29-stage2-selftest/fake-repo-2`，锁 `holder=holder-one` | 读到 `holder=[holder-one]` ⇒ `SPAWN_PERMIT ok` ⇒ `SPAWN_LOCK_PRE_ADOPTED` ⇒ `RELAY_SPAWN_OK`，**驱动 exit 0** |
| T7 | prespawn · 锁 FREE | 假仓库 `C:/Temp/c29-stage2-selftest/fake-repo-1`，无 `.relay.lock` | `SPAWN_HINT reason=chain_lock_absent` ⇒ `FAIL reason=lock_prespawn_failed exit=6`（`SPAWN_REFUSED reason=missing_session`）⇒ **驱动 exit 3** |
| T8 | 干跑三场景 | G2 干跑装置（假 workspace + 假台账 + 假 prompt，**不接触真链**） | `source=ledger` / `source=parameter` / **`source=prompt`** 三条全绿；干跑 exit 0、不产 `RELAY_SPAWN_OK`、不碰链锁 |

### 探针踩坑留档（是探针自己的错，不是驱动的错）

1. 假锁文件必须**无 BOM**（用 `[Text.UTF8Encoding]::new($false)` 写），否则 PS 5.1 侧读到 BOM 会污染 JSON 解析。
2. 假锁 JSON 里的路径必须用**正斜杠**：`Join-Path` 会把 `/` 归一成 `\`，导致 `Bad JSON escape sequence: \T`。
3. 探针脚本 `prespawn-probe.ps1` / `prespawn-probe2.ps1` 留在 `C:/Temp/c29-stage2-selftest/`，**不删**（可复跑复证）。

---

## 四、字节纪律自证

- 所有插入均为**字节级插入**（ASCII 注释 + LF 行尾），未做整文件重写。
- `relay-spawn.ps1`：CRLF=0、nonASCII=0、BOM=false、41037 B。
- `relay-capture-encoding-selftest.ps1`：CRLF=0、nonASCII=0、BOM=false、20925 B。
- `PS-ENCODING-SOP.md` 为 **append-only**（§8 追加在文末，§1–§7 未动）。
- 既有断言**只增不放宽**：基线常量 8 未动、nonce 正则未动、退出码契约未动。

---

## 五、偏离说明（2 处，均已在 §8.3 / §8.4 登记）

1. **"基线 8→9"未执行，改为"白名单条目 + 1 条只增断言"**。
   **理由**：该文件对普查的贡献恒为 0（可执行名运行时解析），顶高基线会让 E6 断言翻红 ⇒ 等于放宽既有断言 ⇒ 违反红线。**代价**：该文件的"登记"没有体现在普查计数数字上，只体现在白名单与断言里。
2. **"本链不改锁脚本"** —— 与计划环 2 预留的"`relay-lock.ps1` 仅当环 1 证明必要时才改"一致：环 1 证明**不必要**（prespawn 早已支持 `-SessionId`），故不动锁脚本，**零新增参数面**。

---

## 六、交给环 3 的活（未做，明确列出）

1. **环 3 门禁是干跑**：不得真起第二条链、不得占真锁、不得真启动 cc-haha 头less 进程；须用假 workspace / 假台账 / 假 prompt 复跑本环 G2 的三场景并追加"prompt 回退在换 id 时确实生效"的对拍。
2. **CP-06 / CP-07 / CP-11 是否收敛，由环 3 按预算裁决**：本环只登记为潜在点，未动 `relay-watch.ps1` / `start-relay.ps1`。若要收敛，参照形态是 **CP-09**（`Start-Process -RedirectStandardOutput`）。
3. **历史 mojibake 产物**：本环只冻结未修；是否逐件反演验证由环 3 裁决（判据 = 能否反演还原原中文，不是 `U+FFFD` 计数）。
4. **环 4 是人工验收点**：git commit / push 属人工动作，链内不做 git 写 ⇒ 交环 4 或人工裁决。

---

## 七、诚实清单（不确定 / 未覆盖的部分）

1. **T6/T7 用的是假仓库与假锁**，不是真链上的 prespawn；真链路径只在起环 3 时被真正走一遍（届时若 prespawn 失败会立刻暴露）。
2. **G2 的干跑用的是 `-Runtime claude-code`**，与真链的 `-Runtime cc-haha` 不同分支；干跑只验"session id 解析"与"不落 `RELAY_SPAWN_OK`"，**没有**覆盖 cc-haha 运行时分支的差异。
3. **`SPAWN_HINT` 只有一行文本**，没有配套的机器可读出口（例如 JSON/事件）；若后续要自动化判断"该补锁"，需要另外开形态。
4. **⑹ 组白名单现在有 4 个条目**，其中新登记的文件贡献 0 个字面量捕获点 ⇒ 白名单与普查基线之间**没有**数字耦合，登记事实靠新增断言保证。
5. **本环未跑全量 L1**（基线沿用 C23 / 107 套 / 3202 PASS / 0 FAIL / 4 SKIP）：本环只改 `docs/relay/*` 与 `tools/*` 下的自测与文档，**不触碰** `electron/`、`src/`、`suites/` ⇒ 按"只跑受影响族"纪律，本环的 L0 是上表 T1–T3 三套，**未跑** 3202 那套全量。
6. **没有做任何 git 写**（无 commit / 无 add / 无 push），符合"环内不做 git 写"。
7. **台账两笔 patch 走 `docs/relay/relay-ledger.ps1` 闸门**，写入顺序为**先 `append_stage`、后 `stage_done`**（否则闸门报 `stage_not_found`）。
8. **本环追加了一条项目级里程碑记录**：`task.md` 追加了"第一百七十四阶段（C29 链 Stage 1–2 进行中）"一节（全局铁律要求里程碑完成即更新 `task.md`）。该文件**不在本环台账写集内**，属全局约定动作；环 4 收尾时按同节续写即可。