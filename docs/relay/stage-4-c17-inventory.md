# Stage 4 · C17 收尾与交接 [1202-1530]

> 链 `relay-chain-20261202-153044` · link `relay-04of04` · 会话 `a94919d0-c648-421f-8ad2-5957f60c40e8`
> 计划 `docs/plan-relay-next14.md`（Stage 4 · 收尾与交接）。
> 写集：`docs/relay/stage-4-inventory.md`（本文件）· `README.md`（§5.167 + §8）· `task.md`（第一百六十二阶段）·
> 台账（经 `docs/relay/relay-ledger.ps1` 闸门，一笔 patch）；终版 handoff 写仓根**不提交**。
> 本环零产品码 / 零套件 / 零工具改动、零套件运行、无 git 写操作、**不起下一环**（末阶段）。
> ⚠ 本文件覆盖了 C16 的同名产物；C16 版已按仓内既有惯例**复制**归档为 `docs/relay/stage-4-c16-inventory.md`
> （原件未删，与 stage 1 / 2 / 3 处理 C16 同名产物同惯例），旧内容另在 git `37fc25b`。

---

## 0. 结论速览

| 判据（计划 §Stage 4） | 结论 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.167（第一百六十二阶段 · 接力 C17 链 Stage 1–4）+ §8 首段改写 |
| `task.md` 新阶段条目（**第一百六十二阶段**） | ✅ | 第一百六十二阶段（2026-12-02 · 接力 C17 链 Stage 4/4） |
| 台账经闸门置 `status=done`（`stage_done` 与 `set_status` 同笔） | ✅ | 一笔 patch：`stage_done=4` + `stage_fields` + `notes_append` + `ledger_docs_append` + `set_status=done` + `bump_current_stage` + `next_session_id=""` |
| 终版 handoff（仓根，不提交） | ✅ | `handoff-relay-c17-closeout-2026-12-02.md` |
| 未执行的 git 写留给人工验收点 | ✅ | 本链全部改动仍在工作树未 commit（§6） |
| 下一链候选登记（C16 收官总账 §5 未取用者 + 本链新发现） | ✅ | §5（9 条） |
| C16 同名产物先归档再覆盖 | ✅ | `docs/relay/stage-4-c16-inventory.md`（cp，未删原件） |
| 活台账 `docs/relay.json` 末尾归档/移走 | ✅ | §6（下一链不被 `start-relay` exit 3 挡） |
| 链锁释放 | ✅ | `relay-lock.ps1 -Action release -SessionId a94919d0-…` |
| 全量 L1 | **不跑**（有据） | 工具侧改动不触产品码 ⇒ stage 1/2/3 均记 `l1_baseline_impact: none`；**L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）不变** |

---

## 1. 本链做了什么（四环总账）

| 环 | 产物 | 结论 |
|---|---|---|
| stage 1 | `stage-1-inventory.md` | 取证与口径裁定（**工具链零改动**）：F6 **确定性复现**。根因 = `tools/stop-sandbox-electron.ps1` 做 **1+N 次全量 `Get-CimInstance Win32_Process`**（N = 匹配 `remote-debugging-port` 的进程数；Electron 把该 flag 传播给渲染子进程 ⇒ N ≈ 实例数 ×2）。一次全量扫描实测 **16465 ms** ⇒ 3 实例约 **63–112 s**，**超过**跑批器 `spawnSync timeout=60000`（`tools/run-gui-suites.cjs:226`）⇒ 脚本在进入 kill 循环**之前**就被 SIGTERM（stdout 空、无 `killed:` 行）；而 `stopPort`（`:222-228`）**丢弃返回值** ⇒ 失败静默、端口继续 LISTENING。**对照测量**：同一 3 实例手工停 = **59603 ms** 并打印 `killed: 1145244,1153148,1151832` ⇒ 脚本本身能停，**杀手是调用方超时**。第二漏点：跑批器进程被强杀时 `finally` 不跑 ⇒ 实例泄漏 ⇒ **还须 PRE-FLIGHT 占用检查**。裁定：探针**必须用 TCP connect**，**禁** `cdpAlive`（`:180-191` 探 `/json/version`，陈旧实例也会应答）；修复形态 = 停 → 等释放 → **恰好一次**兜底二次停机 → 仍占则**显著告警**；退出码**不变**（端口残留是环境态，不是套件红）。 |
| stage 2 | `stage-2-inventory.md` | 实施（**3 文件，产品码零改动**）：`tools/stop-sandbox-electron.ps1`（**单次全量扫描**；匹配集 + 直接 electron 子进程在内存里算；kill 集 / 先子后父顺序 / `killed: <ids>` 输出行 / CLI `[port]` 默认 9223 **逐字不变**；实测 **14.28 s**）· `tools/run-gui-suites.cjs`（`stopPort` 返回结构化结果 `{port,ok,timedOut,status,error,stdout,elapsedMs}`；`defaultPortProbe :265`（node:net TCP connect）/ `isPortListening :296` / `findPortOwnerPids :327`（`Get-NetTCPConnection` 取 LISTEN 的 `OwningProcess`）/ `waitPortReleased :308`（15000 ms 预算、500 ms 轮询）/ `releasePortWithFallback :381` / `buildPortResidueWarning :350` / `buildPortResidueSection :365` / `precleanPort :414`；收尾 = 停 → 等 → **恰好一次**兜底 → 告警；**退出码仍 `bad ? 1 : 0`**，残留对象**不含任何退出码/计数字段**）· `tools/run-gui-suites-selftest.cjs`（T16 形态矩阵 `:329`，**不起 Electron**）。自测 **87/0**（基线 63/63）+ 差分器自测 **72/0**；typecheck / build 绿；零新增依赖。 |
| stage 3 | `stage-3-inventory.md` | 实测对拍（**零源码改动**）：**核心判据达成** —— REAL 族定向重跑 8 套后 `Get-NetTCPConnection -LocalPort 9238 -State Listen` **为空**（C16 同轮仍 LISTENING pid 559556），残留 electron 进程归 0，前后端口快照留证。**负例端到端验证**：收尾瞬间有 watcher 抢走端口 ⇒ 兜底路径生效，stdout 打出 `!! 端口残留：调试端口 9251 仍 LISTENING · 残留进程=218140 · 已尝试处置轮次=2`，`gui-summary.txt` 出现独立缩进小节，而**套件仍全绿（10 PASS / 0 FAIL）、退出码仍 0** ⇒ 端口残留**不改退出码**。**9223（用户自己的实例）全程未动**（pid 274264 不变，源码复核 `USER_CDP_PORT` 无停机调用点）。 |
| stage 4 | 本文件 | 文档与台账收尾；链 `status=done`，stages 1–4 全 done，`current_stage` → 5，`next_session_id` 清空；**未起新会话**。 |

**本链产品码 / 套件零改动**（`git status --porcelain` 中 `electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/regress-diff*.cjs`、`docs/relay/*.ps1`、`package.json` 均无本链改动）；MCP 工具集恒 **27**。

---

## 2. 目标达成情况（对照 `docs/plan-relay-next14.md` Stage 4 验收）

| 计划验收项 | 状态 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.167 + §8 首段改写 |
| `task.md` 新阶段条目 | ✅ | 第一百六十二阶段 |
| 台账经闸门置 `status=done` | ✅ | 一笔 patch（`stage_done=4` 与 `set_status=done` **同笔**；若分笔，第二笔会被闸门按 `status_done_but_stages_open` 拒） |
| 终版 handoff | ✅ | `handoff-relay-c17-closeout-2026-12-02.md`（仓根，**不入库**） |
| 未执行的 git 写留给人工验收点 | ✅ | §6 逐文件清单 |
| 下一链候选登记 | ✅ | §5（9 条 = C16 未取用 7 条 + 本链新发现 2 条） |
| C16 同名产物先归档再覆盖 | ✅ | `stage-4-c16-inventory.md`（cp，原件未删） |
| 活台账末尾归档 | ✅ | §6 |
| 全量 L1 | **不跑**（有据） | 零产品码 / 零套件改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）** |

---

## 3. 本链修了什么（一句话版）

**跑批器收尾现在会「停实例 → 等端口真释放 → 不释放就再停一次 → 仍不释放就显著告警」，端口残留不再静默、也不再污染退出码与差分器。**

C17 把 C16-F6（跑批结束后 **9238 仍 LISTENING** ⇒ 下一轮 REAL 族「CDP 目标来自陈旧实例」的假红风险）从「**静默失败**」变成「**显式契约**」：

- **根因层**（`tools/stop-sandbox-electron.ps1`）：旧实现 **1+N 次全量 WMI 扫描** ⇒ 单次扫描 16.465 s，N=6 时 63–112 s ⇒ **必然**被 60 s `spawnSync` 超时打断（SIGTERM 发生在 kill 循环**之前** ⇒ stdout 空、无 `killed:` 行）。新实现**只扫一次**，在内存里算匹配集与直接 electron 子进程，**kill 集、先子后父顺序、`killed: <ids>` 输出行、CLI 全部逐字不变**；实测 **14.28 s**（旧实现 63–112 s）。
- **契约层**（`tools/run-gui-suites.cjs`）：
  - `stopPort(port)` **返回**结构化结果（`ok/timedOut/status/error/stdout/elapsedMs`），不再丢弃返回值 ⇒ 超时不再是静默失败；
  - 占用探针用 **TCP connect**（`defaultPortProbe :265`，`node:net` 内置，零新依赖），**禁用** `cdpAlive`（陈旧实例也会应答 `/json/version`）；
  - 收尾 = 停 → `waitPortReleased`（**15000 ms 预算 / 500 ms 轮询**）→ **恰好一次**兜底二次停机 → 仍 LISTENING 则**显著告警**；
  - 告警落两处：stdout `!!` 行（带端口 / 是否仍 LISTENING / 残留 pid / 已尝试处置轮次四项）+ `gui-summary.txt` 独立小节 `=== 端口残留: N 个调试端口未释放 ===`（条目缩进两空格 ⇒ **不可能**命中差分器正则 `^(\S+): PASS=` ⇒ 差分器零影响）；
  - **退出码仍 `bad ? 1 : 0`**：端口残留是**环境态**（别人占着端口 / 跑批器被硬杀），不是套件断言红；残留对象**不含**任何退出码或计数字段。
- **前置层**：`precleanPort :414` 在 REAL（9238）/ ISOLATED（9231）自起实例**之前**探占用，被占则先清理并提示「上一轮残留，先预清理再起实例」；段内重启从「停 → 起」改为「**停 → 等释放 → 起**」。**9223（用户自己的实例）全程零改动**（源码复核：`USER_CDP_PORT` 仅 3 处、无停机调用点）。

实测（stage 3 · 真实路径）：

- **核心判据**：REAL 族定向重跑 8 套（`agent-guard agent-two-stage login-state phase4v poll-subscribe scope two-stage whitelist`）后 **9238 EMPTY**、残留 electron 归 0（C16 同轮 = LISTENING pid 559556）；`scope` p1/p2/p3 全绿 **PASS=15**（含 2 次段内重启）。
- **负例**：收尾瞬间被 watcher 抢端口 ⇒ 兜底路径生效 ⇒ stdout `!! 端口残留：调试端口 9251 仍 LISTENING · 残留进程=218140 · 已尝试处置轮次=2` + summary 独立小节，**套件 10 PASS / 0 FAIL、退出码 0**。
- **N1 探针**（真实 profile 实例）：`stopPort` **3300 ms**（旧实现 63–112 s 必超时）、`waitPortReleased` **4 ms**、处置轮次 **1**、`released=true`、`warning=null`、差分器正则命中 **0**、残留对象**无退出码字段**、**9223_UNTOUCHED=True**。
- **自测**：跑批器 **87/0**（基线 63/63，只增不松）· 差分器 **72/0**（逐字不变）· `pnpm typecheck` / `pnpm build` 绿 · 零新增依赖。

---

## 4. 本链新发现（3 条，已转下一链候选，本链未动手）

| 编号 | 发现 | 性质 | 下一链候选 |
|---|---|---|---|
| **7.1** | **陈旧夹具造成假红**：本轮起的 8897/8898 夹具因 `EADDRINUSE` **静默死掉**，跑批时连到的仍是**上一轮（C16）**的夹具（pid 527324/530088，CreationDate 09:18:29）⇒ `agent-guard` 记成 2/5。杀掉旧夹具重起（pid 329276/329288，18:02:23）后 `agent-guard` 翻成 **PASS=7 / FAIL=0** | **环境态假红**（不是产品缺陷、不是工具缺陷） | 跑批前**必须核对夹具是本轮的**（比 `CreationDate`，不能只看「端口有应答」）；候选：跑批器/夹具启动器把夹具 pid + 启动时刻落盘，跑批时校验 |
| **7.2** | **两个既有红点**：`poll-subscribe`（2 红）与 `whitelist`（4 红）—— **非 C17 引入**（零产品码改动、该轮未走任何段内重启路径、`whitelist` 单跑仍 1 PASS / 4 FAIL） | **既有噪声**，根因未取证 | 取根因证据（**取证前不动产品码**） |
| **7.3** | **GBK 控制台把中文告警显示成乱码**（经 GBK 捕获 shell 看 `!! 端口残留：…` 是花屏） | **捕获壳的代码页问题**，不是产品缺陷（跑批器自身落盘正确） | 跑批日志捕获用 UTF-8 代码页（或对告警行做 ASCII 兜底） |

---

## 5. 下一链候选（按优先级，登记在仓 + handoff）

1. `phase3r` **C2 的 2000 上限口径**（断言与 `host-events.ts` 回放 cap 对齐；run190 数据量 1926 未触顶）—— *C16 收官总账 §5 候选 ②*。
2. `whitelist` **看门狗 / 票据终态**诊断（`approval-watcher.cjs` 未点到「允许并信任本页面」）+ `poll-subscribe` **watch 过滤与 `watch_stop` 排空**（C15-F3）—— *C16 §5 候选 ③*。
3. `agent-two-stage` **超时归因**（C15-F2，抖动族）—— *C16 §5 候选 ④*。
4. C12 留项：`DetachedWindowControls` 收口进 `electron/shared/types.ts`（**需人工批准写集**）、分离窗拖拽区 + 竖排标签栏族 —— *C16 §5 候选 ⑤*。
5. 跑批器**按轮分子目录**（默认 `C:/Temp/ecclaw-verify` 仍是「多轮混住」重灾区）—— *C16 §5 候选 ⑥*。
6. 差分器 `--scope=` **显式指定路径的负例**未实测（C16 stage 3 只测了自动探测路径）—— *C16 §5 候选 ⑦*。
7. **两个既有红点的根因取证**（`poll-subscribe` 2 / `whitelist` 4）—— *C16 §5 候选 ⑧*（与本链 7.2 同源，取证一次即可）。
8. **夹具世代校验**（本链 7.1）：跑批前核对 8897/8898 夹具属本轮（`CreationDate`），杜绝陈旧夹具假红。
9. **中文告警的日志捕获代码页**（本链 7.3）：GBK 控制台捕获会把告警显示成乱码，改 UTF-8 捕获即可（不改产品行为）。

> 明文密码页 = 安全红线不做；已保存密码 = 无端不做。
> C16 收官总账 §5 的候选 ①（跑批收尾核验调试端口释放）**已在本链完成**（C17），不再留作候选。

---

## 6. 交人工（git 写操作 = 人工验收点）

- **本链全部改动仍在工作树未 commit**（`git status --porcelain --untracked-files=all`）：

  | 类别 | 文件 |
  |---|---|
  | 工具（stage 2 交付） | `tools/run-gui-suites.cjs`（改）· `tools/run-gui-suites-selftest.cjs`（改）· `tools/stop-sandbox-electron.ps1`（改） |
  | 产物（本链） | `docs/relay/stage-1-inventory.md` / `stage-2-inventory.md` / `stage-3-inventory.md` / `stage-4-inventory.md`（本文件，改）· `docs/relay/stage-{1,2,3,4}-c16-inventory.md`（C16 归档副本，新增） |
  | 计划 + 台账 | `docs/plan-relay-next14.md`（新增）· `docs/relay.json`（活台账，末尾归档）· `docs/relay/c17-stage{1,2,3}-*.txt|json`（取证与台账 patch，新增）· `docs/relay/ledger-archive-2026-12-02-phase162c17chain.json`（活台账归档副本，新增） |
  | 文档 | `README.md`（§5.167 + §8）· `task.md`（第一百六十二阶段） |
  | **不入库** | `handoff-relay-c17-closeout-2026-12-02.md`（仓根） |

- **禁 `git add -A`**：工作树另有 5 个「不提交也不删」的历史遗留未跟踪文件
  （`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、
  `launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`），按文件名单逐个 `git add`。
- **活台账腾位**：本环末尾把 `docs/relay.json` **复制**归档为
  `docs/relay/ledger-archive-2026-12-02-phase162c17chain.json` 后再移走 ⇒ 下一链的
  `start-relay.ps1` 不会被 exit 3（live 台账存在）挡住。
- 跑 GUI 回归前先起 8897/8898 夹具（**并核 CreationDate 属本轮**，见 §4 · 7.1）；跑批期间禁第二个 ecclaw 实例；
  跑批期间持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳（TTL 1800 s）。

---

## 7. 残余风险

1. **端口残留不再是静默的，但兜底也只有一次**：若端口被**第三方进程**长期占着（不是 electron 残留），
   兜底二次停机同样杀不掉 ⇒ 只会告警不改变退出码 ⇒ 该轮的 REAL 族结果仍可能受陈旧实例影响（**人工需看告警行**）。
2. **`waitPortReleased` 的 15000 ms 预算**是按本机实测定的（真实 profile 实例停机 3300 ms、释放 4 ms）；
   机器更慢时可能误入兜底（**只是多停一次，不改判定**）。
3. **`precleanPort` 只覆盖 9231 / 9238**：用户自用的 **9223** 由用户自己管，跑批器**故意不碰**（保护用户实例）。
4. **未跑全量 L1**（工具侧改动不触产品码，以空 diff 复核）⇒ L1 基线沿用 3263 PASS / 8 FAIL / 5 SKIP（107 套），**未变**。
5. **`findPortOwnerPids` 依赖 `Get-NetTCPConnection`**（Windows-only，秒级、无 WMI 全扫）——在非 Windows 上不适用（仓内本就 Windows-only）。
6. **`poll-subscribe` / `whitelist` 两个红点根因仍未取证**（本链再次同数，属既有噪声，但未定性）。
7. **陈旧夹具假红（7.1）没有根治**：本链只是发现并绕开，工具侧尚未做「夹具世代校验」。

---

## 8. 本阶段结论

1. C17 目标达成：**收尾核验端口释放 + 恰好一次兜底二次停机 + 未释放则显著告警**三条全部落地；
   根因层（停机脚本 1+N 次全量扫描 → 单次扫描）先修，**14.28 s** 取代 63–112 s 的必然超时。
2. **核心判据实测达成**：REAL 族定向重跑后 **9238 EMPTY**、残留 electron 归 0（C16 同轮 = LISTENING pid 559556）。
3. **负例端到端验证**：兜底路径触发时 stdout `!!` 行 + summary 独立缩进小节同时出现，**套件仍全绿、退出码仍 0**
   ⇒ 端口残留**不改退出码**、**不污染任何计数**、**差分器零影响**（正则命中 0）。
4. **9223 用户实例全程零触碰**（源码复核 + 实测 pid 不变）。
5. 自测 87/0 + 72/0 PASS、typecheck / build 通过、产品码 / 套件零改动、零新增依赖、MCP 工具恒 27、不跑全量 L1。
6. 全程**零 git 写**；台账经闸门**一笔**（`stage_done=4` + `set_status=done` + `bump_current_stage` + `next_session_id=""`）；
   链锁已释放；链终止，**未起新会话**。
