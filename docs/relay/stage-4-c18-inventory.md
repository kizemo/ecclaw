# Stage 4 · C18 收尾与交接 [1203-0006]

> 链 `relay-chain-20261203-000613` · link `relay-04of04` · 会话 `9dd5e6e0-74ea-452a-9ff6-61d9f0435195`
> 计划 `docs/plan-relay-next15.md`（Stage 4 · 收尾与交接）。
> 写集：`docs/relay/stage-4-inventory.md`（本文件）· `README.md`（§5.168 + §8）· `task.md`（第一百六十三阶段）·
> 台账（经 `docs/relay/relay-ledger.ps1` 闸门，一笔 patch）；终版 handoff 写仓根**不提交**。
> 本环零产品码 / 零套件 / 零工具链改动、零套件运行、无 git 写操作、**不起下一环**（末阶段）。
> ⚠ 本文件覆盖了 C17 的同名产物；C17 版已按仓内既有惯例**复制**归档为 `docs/relay/stage-4-c17-inventory.md`
> （原件未删，与 stage 1 / 2 / 3 处理 C17 同名产物同惯例），旧内容另在 git `da3c66b`。

---

## 0. 结论速览

| 判据（计划 §Stage 4） | 结论 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.168（第一百六十三阶段 · 接力 C18 链 Stage 1–4）+ §8 首段改写 |
| `task.md` 新阶段条目（**第一百六十三阶段**） | ✅ | 第一百六十三阶段（2026-12-03 · 接力 C18 链 Stage 4/4） |
| 台账经闸门置 `status=done`（`stage_done` 与 `set_status` 同笔） | ✅ | 一笔 patch：`stage_done=4` + `stage_fields` + `notes_append` + `ledger_docs_append` + `set_status=done` + `bump_current_stage` + `next_session_id=""` |
| 终版 handoff（仓根，不提交） | ✅ | `handoff-relay-c18-closeout-2026-12-03.md` |
| 未执行的 git 写留给人工验收点 | ✅ | 本链全部改动仍在工作树未 commit（§6） |
| 下一链候选登记（C17 收官 §5 未取用者 + 本链新发现） | ✅ | §5（11 条） |
| C17 同名产物先归档再覆盖 | ✅ | `docs/relay/stage-4-c17-inventory.md`（cp，未删原件） |
| 链锁释放 | ✅ | `relay-lock.ps1 -Action release -SessionId 9dd5e6e0-…` |
| 全量 L1 | **不跑**（有据） | 工具侧改动不触产品码 ⇒ stage 1/2/3 均记零产品码改动；**L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）不变** |

---

## 1. 本链做了什么（四环总账）

| 环 | 产物 | 结论 |
|---|---|---|
| stage 1 | `stage-1-inventory.md` | 取证与口径裁定（**工具链零改动**）：**F7 确定性复现**。根因 = 8897/8898 两个夹具脚本**只存在于仓外** `C:/Temp/ecclaw-verify/`（8897 writer `ab8c3d76…bf55e`、8898 server `c4655761…50ce26`），**仓内无副本** ⇒ 跑批器依赖未跟踪的仓外状态。C17 §7.1 的陈旧夹具假红**确定性复现**：第二个实例 `EADDRINUSE` **静默死掉**（exit 1）而端口属主 pid 仍是上一代，**陈旧实例照样应答 HTTP** ⇒ 「端口有应答」是**假绿**存活判据，必须拒用。裁定：世代判据 = WMI `CreationDate ≥ 本轮起点 − 2 s`（秒级精度 ⇒ 2 s 容差）；**杀进程边界** = `node.exe` + 命令行匹配夹具 basename + 杀前二次确认 + 等端口释放 15 s；**异主属主一律不杀**，但**中止跑批 fail-closed**；**preflight 中止 ⇒ exit 2 + 不写 `gui-summary.txt` + 写 `ECCLAW_LOG_DIR/gui-run-abort.json`**（与 C17「端口残留不改退出码」是**不同的面**：C17 是跑完之后的残留，C18 是开跑之前的中止）。另记：19 套依赖 8897/8898（8 套 8897、12 套 8898，含 1 套伴随），file:line 清单在 stage-1 产物 §2.3。 |
| stage 2 | `stage-2-inventory.md` | 实施（**5 文件，产品码零改动**）：`tools/fixture-guard.cjs`（**新**：`status`/`ensure`/`restart` + `--selftest` + 世代清单 + WMI 属主采集）· `tools/fixtures/fixture-writer.cjs`（**新**，Temp 逐字副本）· `tools/fixtures/fixture-server.cjs`（**新**，Temp 逐字副本）· `tools/run-gui-suites.cjs`（**仅** preflight 钩子，CLI 逐字不变）· `tools/run-gui-suites-selftest.cjs`（**只增不改**，既有 87 条逐字保留 + T17 组 23 条）。世代清单落 `ECCLAW_LOG_DIR/fixture-generation.json`（**独立文件，永不进 `gui-summary.txt`，不命中差分器正则 `^(\S+): PASS=`**）。自测 **38/0**（夹具）+ **110/0**（跑批器，基线 87/87）+ **72/0**（差分器，逐字不变）；`--list` SELF(13)/ISOLATED(6)/REAL(88) 不变；typecheck / build 绿；MCP 恒 27；零新增依赖。 |
| stage 3 | `stage-3-inventory.md` | 实测对拍（**零源码改动**）：**preflight 六形态端到端坐实**（missing⇒启动 / fresh⇒不动 / stale⇒精确重起 / foreign⇒不杀+告警+拒跑 exit 2 / 启动失败⇒fail-closed / 自己起的实例撞 `EADDRINUSE` 静默死⇒必检出）。**stage 1 §4.4 归因缺口结案**：受控 A/B 实测「陈旧世代（预置 17 次计数）」与「新鲜世代（计数 0）」**同为 7 PASS / 0 FAIL** ⇒ **C17 §7.1「陈旧夹具 ⇒ agent-guard 2/5」不成立**（断言是相对式 `after=before+1`，对累计计数鲁棒）。**REAL 族 19 套定向重跑 = 20 条套件记录，与 C13 run191 基线逐套逐字一致**（8 个既存红点原样复现，零新增红、零新增绿）。收尾：9238 EMPTY、electron_count=0、**9223 全程零触碰**、8897/8898 双夹具在位（仓内副本）。 |
| stage 4 | 本文件 | 文档与台账收尾；链 `status=done`，stages 1–4 全 done，`current_stage` → 5，`next_session_id` 清空；**未起新会话**。 |

**本链产品码 / 套件零改动**（`git status --porcelain --untracked-files=all` 中 `electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/lib/**`、`tools/regress-diff*.cjs`、`docs/relay/*.ps1`、`package.json` 均无本链改动）；MCP 工具集恒 **27**。

---

## 2. 目标达成情况（对照 `docs/plan-relay-next15.md` Stage 4 验收）

| 计划验收项 | 状态 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.168 + §8 首段改写 |
| `task.md` 新阶段条目 | ✅ | 第一百六十三阶段 |
| 台账经闸门置 `status=done` | ✅ | 一笔 patch（`stage_done=4` 与 `set_status=done` **同笔**；若分笔，第二笔会被闸门按 `status_done_but_stages_open` 拒） |
| 终版 handoff | ✅ | `handoff-relay-c18-closeout-2026-12-03.md`（仓根，**不入库**） |
| 未执行的 git 写留给人工验收点 | ✅ | §6 逐文件清单 |
| 下一链候选登记 | ✅ | §5（11 条 = C17 收官 §5 未取用 8 条 + 本链新发现 3 条） |
| C17 同名产物先归档再覆盖 | ✅ | `stage-4-c17-inventory.md`（cp，原件未删） |
| 全量 L1 | **不跑**（有据） | 零产品码 / 零套件改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）** |

---

## 3. 本链修了什么（一句话版）

**跑批器现在会在开跑前核对 8897/8898 夹具是「哪一代」：夹具缺失或属上一轮就精确重起（只杀命令行匹配夹具脚本名的属主），异主占端口就显著告警并拒绝开跑，跑批连到哪一代夹具这件事从此是可机器判定、可落盘复查的事实。**

C18 把 C17 §7.1（陈旧夹具造成假红）从「**靠人记得起夹具**」变成「**工具链自己判**」：

- **入仓层**：`tools/fixtures/fixture-writer.cjs`（8897）+ `tools/fixtures/fixture-server.cjs`（8898）是 Temp 脚本的**逐字副本**（sha256 与 Temp 完全一致）⇒ 夹具不再只活在仓外 `C:/Temp/`，**仓内副本是被启动的那一份**，Temp 副本降级为派生物（漂移只提示、不判红）。
- **判据层**（`tools/fixture-guard.cjs`）：世代 = 端口属主的 WMI `CreationDate` vs **本轮起点**（跑批器进程启动时刻，2 s 容差）。**「端口有应答」被明确排除**为存活判据 —— stage 3 实测：诱饵在 8898 正常应答 HTTP，工具链仍判「我起的实例 `EADDRINUSE` 静默死」并 fail-closed。
- **动作层**：missing ⇒ 启动 · fresh ⇒ 不动 · stale ⇒ **精确重起**（杀前二次确认、只杀 `node.exe` + 命令行匹配 basename 的属主、杀后等端口释放 15 s）· **foreign ⇒ 不杀、显著告警、拒绝开跑**（exit 2 + `gui-run-abort.json` + **不写** `gui-summary.txt`）· 启动失败 ⇒ fail-closed。
- **契约层**：`tools/run-gui-suites.cjs` 只加了一个 preflight 钩子（**CLI 逐字不变**）；preflight 放在 `ensureLogDir` 之后、`acquireRunnerLock` 之后、套件选择之后；所需端口由**被选套件的源码**扫出来（无套件需要夹具 ⇒ 整块跳过）；`precleanPort` **绝不用于 8897/8898**（它只服务 9231 / 9238）。
- **落盘层**：世代清单 `ECCLAW_LOG_DIR/fixture-generation.json`（pid / name / creationDate / scriptPath / scriptSha256 / startedAt / state / action / repoCopySha256 / tempCopySha256 / drift + generationId / roundId / roundStartedAt / checkedAt + 总 verdict）—— **独立文件，永不进 `gui-summary.txt`，不命中差分器正则**。

实测（stage 3 · 真实路径）：

- **六形态端到端**：foreign（诱饵 pid 918596 占 8897）⇒ 跑批器 **exit 2** + `!!` 行 + `gui-run-abort.json`(`state=foreign`/`action=aborted`) + **无** `gui-summary.txt` + **诱饵存活未被杀**；`EADDRINUSE` 静默死 ⇒ 我起 pid 927192 ≠ 实际属主 925228 ⇒ 判失败 fail-closed；fresh（pid 928100，CreationDate 早于起点 0.15 s）⇒ `state=fresh action=none`、**pid 前后不变**、跑批 `agent-guard` **PASS=7 FAIL=0**；stale（pid 934540 + 预置 17 次计数）⇒ **精确终止**（`OLD_STILL_ALIVE=False`）→ 新属主 926112 上位、**新一代计数归零**、跑批 **7 PASS / 0 FAIL**。
- **受控 A/B 结案**（stage 1 §4.4 缺口）：绕开 preflight 直连套件（为了观察因果的必要偏离），陈旧世代 `before=17 → after=18` **7/0**，新鲜世代 `before=0 → after=1` **7/0** ⇒ **C17 §7.1 的归因被证伪**（既存断言是相对式，对累计计数鲁棒）；C17 那 5 条红的真实成因指向 LLM/工具侧瞬时失败，**仍未定性**。
- **REAL 族 19 套定向重跑 = 20 条套件记录，与 C13 run191 基线逐套逐字一致**（`phase3r` 30/1、`poll-subscribe` 4/3、`whitelist` 1/4 三个既存红点原样复现；零新增红、零新增绿；ZERO=0 / 缺段=0 / 豁免=0 / SKIP_HEAVY=0）。
- **自测三连全绿**：夹具 **38/0** · 跑批器 **110/0**（基线 87/87，只增不松）· 差分器 **72/0**（逐字不变）；typecheck / build 绿；零新增依赖；MCP 恒 27。

---

## 4. 本链新发现（3 条，已转下一链候选，本链未动手）

| 编号 | 发现 | 性质 | 下一链候选 |
|---|---|---|---|
| **8.1** | **世代清单的 `state` 写的是「处置后终态」**：陈旧夹具被重起后清单里写 `"state": "fresh"`，处置**前**的分类只留在 `reason` 自由文本里 ⇒ **机器读清单看不出这一轮原本是 stale** | 工具链设计缺口（阶段 3 §8.1） | 清单加 `previousState` 字段（**属 tools/ 改动，本环写集禁改** ⇒ 登记下一链） |
| **8.2** | **阶段 2 的自测 T17 ④ 会主动杀掉在位夹具**：`tools/run-gui-suites-selftest.cjs:532-541` 在 8898 属主是自家夹具时先 `killFixtureOwner` 腾端口 ⇒ **跑一次自测就带走在位的 8898**（stage 3 中途 8898 消失即由此导致，非崩溃） | 自测与在位夹具的**秩序**问题 | 让 T17 ④ 用例在收尾时补起它杀掉的夹具（属工具链改动，需单独立项）；下一链纪律：**先跑自测、再补夹具** |
| **8.3** | **C17 §7.1 的归因被证伪**：「陈旧夹具 ⇒ agent-guard 2/5」**不成立**（受控 A/B 双条件同分 7/0）⇒ 那 5 条红另有原因，指向 LLM/工具侧瞬时失败（点不动按钮） | 归因缺口结案，但**真因仍未定性** | 同一用例 N 次重复取证才能定性（C18 只到相关性）；边界：8898 陈旧态未做 A/B 对照、n=1 不做统计推断 |

> 另：本链确认了 C17 §7.2 的两个既有红点（`poll-subscribe` 3 条 / `whitelist` 4 条）与 `phase3r` 1 条**同源同数复现**，**本链不归因、不处置**（超出写集）。

---

## 5. 下一链候选（按优先级，登记在仓 + handoff）

1. `phase3r` **C2 的 2000 上限口径**（断言与 `host-events.ts` 回放 cap 对齐）—— *C17 收官 §5 候选 ①*。
2. `whitelist` **看门狗 / 票据终态**诊断（`approval-watcher.cjs` 未点到「允许并信任本页面」）+ `poll-subscribe` **watch 过滤与 `watch_stop` 排空** —— *C17 §5 候选 ②③*。
3. `agent-two-stage` **超时归因**（抖动族）—— *C17 §5 候选 ④*。
4. C12 留项：`DetachedWindowControls` 收口进 `electron/shared/types.ts`（**需人工批准写集**）、分离窗拖拽区 + 竖排标签栏族 —— *C17 §5 候选 ⑤*。
5. 跑批器**按轮分子目录**（默认 `C:/Temp/ecclaw-verify` 仍是「多轮混住」重灾区；须连带保住 `gui-runner.lock` 的跨轮互斥与差分器三道校验口径）—— *C17 §5 候选 ⑥*。
6. 差分器 `--scope=` **显式指定路径的负例**未实测 —— *C17 §5 候选 ⑦*。
7. **两个既有红点根因取证**（`poll-subscribe` / `whitelist`）—— *C17 §5 候选 ⑧*。
8. **中文告警的日志捕获代码页**（GBK ⇒ UTF-8，C17 §7.3）—— *C17 §5 候选 ⑩*。
9. **世代清单加 `previousState`**（本链 8.1）。
10. **自测与在位夹具的秩序**：T17 ④ 收尾时补起夹具（本链 8.2）。
11. **C17 `agent-guard` 5 条红的真因取证**（重复性观测，n>1）（本链 8.3）。

> 明文密码页 = 安全红线不做；已保存密码 = 无端不做。
> C17 收官 §5 的候选 ⑨（夹具世代校验）**已在本链完成**（C18），不再留作候选。

---

## 6. 交人工（git 写操作 = 人工验收点）

- **本链全部改动仍在工作树未 commit**（`git status --porcelain --untracked-files=all`）：

  | 类别 | 文件 |
  |---|---|
  | 工具（stage 2 交付） | `tools/fixture-guard.cjs`（新）· `tools/fixtures/fixture-writer.cjs`（新）· `tools/fixtures/fixture-server.cjs`（新）· `tools/run-gui-suites.cjs`（改）· `tools/run-gui-suites-selftest.cjs`（改） |
  | 产物（本链） | `docs/relay/stage-1-inventory.md` / `stage-2-inventory.md` / `stage-3-inventory.md` / `stage-4-inventory.md`（本文件，改）· `docs/relay/stage-{1,2,3,4}-c17-inventory.md`（C17 归档副本，新增） |
  | 计划 + 台账 | `docs/plan-relay-next15.md`（新增）· `docs/relay.json`（活台账，已 `status=done`）· `docs/relay/c18-stage{1,2,3,4}-*.json`（台账 patch，新增）· `docs/relay/ledger-archive-2026-12-03-phase163c18chain.json`（活台账归档副本，新增，sha256 与活台账逐字相同） |
  | 文档 | `README.md`（§5.168 + §8）· `task.md`（第一百六十三阶段） |
  | **不入库** | `handoff-relay-c18-closeout-2026-12-03.md`（仓根） |

- **禁 `git add -A`**：工作树另有 5 个「不提交也不删」的历史遗留未跟踪文件
  （`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、
  `launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`），按文件名单逐个 `git add`。
- **活台账腾位**（人工动作，**只剩一步**）：归档副本**已做**（`docs/relay/ledger-archive-2026-12-03-phase163c18chain.json`，
  sha256 `6429B134…A0E3`，与活台账逐字相同）；**人工只需把 `docs/relay.json` 移走**（复制非删除）
  ⇒ 下一链的 `start-relay.ps1` 不会被 exit 3（live 台账存在）挡住。
- 跑 GUI 回归前先起 8897/8898 夹具（**用仓内副本 `tools/fixtures/*.cjs`，且核属主与 CreationDate 属本轮**，
  见 §4 · 8.2）；**跑批顺序：先跑自测、再补夹具**；跑批期间禁第二个 ecclaw 实例；
  跑批期间持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳（TTL 1800 s）。

---

## 7. 残余风险

1. **C18 只保证了「夹具是本轮的」，不保证「夹具是对的」**：世代判据看的是进程 `CreationDate` 与脚本哈希，
   **不看夹具内部数据**；陈旧夹具仍可能在别的维度带病（stage 3 只控制了 8897 的计数累计，**8898 陈旧态未做 A/B 对照**）。
2. **A/B 是 n=1**：不做统计推断；「陈旧世代 7/0」这一条是单次观测。
3. **世代清单的 `state` 是处置后终态**（本链 8.1）：机器读清单看不出「这一轮原本是 stale」，只做机器复查时需读 `reason`。
4. **跑一次自测会带走在位的 8898 夹具**（本链 8.2）⇒ 跑批前的夹具在位性必须**人工/脚本复核**，不能假定。
5. **C17 那 5 条红的真因仍未定性**（本链 8.3）：A/B 只证伪了「陈旧计数致红」，真实成因（LLM/工具侧瞬时失败？）未取证。
6. **`poll-subscribe` / `whitelist` / `phase3r` 三个既有红点根因仍未取证**（本链再次同数复现，属既有噪声，但未定性）。
7. **未跑全量 L1**（工具侧改动不触产品码，以空 diff 复核）⇒ L1 基线沿用 3263 PASS / 8 FAIL / 5 SKIP（107 套），**未变**。
8. **世代判据依赖 WMI `Get-CimInstance`**（Windows-only）——在非 Windows 上不适用（仓内本就 Windows-only）。
9. **`CreationDate` 取不到 ⇒ 判 foreign ⇒ fail-closed**（不猜、不放过）：极端情况下 WMI 短暂失败会让跑批**拒绝开跑**，
   这是**有意的 fail-closed 方向**，但值得人工知情（表现为「本来能跑却 exit 2」）。
10. **`precleanPort` 仍不覆盖 8897/8898**（刻意）：这两个端口归 C18 的 preflight 处置，与 9223/9231/9238 两条通道互不重叠。

---

## 8. 本阶段结论

1. C18 目标达成：**夹具入仓 + 世代判据（`CreationDate` vs 本轮起点）+ 精确重起 + 异主 fail-closed + 世代清单落盘**五项全部落地。
2. **核心判据实测达成**：preflight 六形态端到端坐实（missing / fresh / stale / foreign / 启动失败 / `EADDRINUSE` 静默死）；
   REAL 族 19 套定向重跑 = 20 条套件记录，与 C13 基线**逐套逐字一致**（零新增红、零新增绿）。
3. **归因缺口结案（诚实结论）**：C17 §7.1「陈旧夹具 ⇒ agent-guard 2/5」**不成立**（受控 A/B 双条件同分 7/0）；
   C18 的价值重新定位为「把跑批连到哪一代夹具变成可机器判定、可落盘复查的事实」，**不是**「旧计数把批次跑红」。
4. **9223 用户实例全程零触碰**；9238 跑批后 EMPTY；残留 electron 归 0；双夹具在位（仓内副本，`drift=false`）。
5. 自测 38/0 + 110/0 + 72/0 全绿、typecheck / build 通过、产品码 / 套件零改动、零新增依赖、MCP 工具恒 27、不跑全量 L1。
6. 全程**零 git 写**；台账经闸门**一笔**（`stage_done=4` + `set_status=done` + `bump_current_stage` + `next_session_id=""`）；
   链锁已释放；链终止，**未起新会话**。
