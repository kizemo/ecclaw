# C23 · Stage 4 —— 实测对拍 + 全量 L1 立新基线（纯测量环）

> 链 `relay-chain-20261204-002630` · 标签 `[1204-0026]` · 环 4/5（relay-04of05）· session `cda8fc0e-7c09-4fdc-9c70-0d0aa764ccfd` · 2026-12-04 01:21–02:0x
> 目标：C23 = 缺陷卡 A + B 产品修复链（目标句全文见 `docs/relay.json` goal / `docs/plan-relay-next20.md` §B33）。
> 本环性质：**纯测量**——零产品码改动、零套件改动、零断言改动、零 git 写、零删除。
> 同名归档：C22 的 `stage-4-inventory.md`（16150 B）已先 `Copy-Item` 为 `docs/relay/stage-4-c22-inventory.md`（**复制，原件未删**）⇒ C22 四环归档集 `stage-{1,2,3,4}-c22-inventory.md` 就此补齐。
> 上环产物：`docs/relay/stage-3-inventory.md`（卡 B 实施）· 计划真源：`docs/plan-relay-next20.md`

---

## 0. 结论摘要（先结论后细节）

| # | 结论 | 性质 |
|---|---|---|
| C1 | **全量 L1 新基线实测：3200 PASS / 1 FAIL / 5 SKIP（107 套，1 红套件）**；C22 基线 3196/6/4 ⇒ FAIL 6→1，5 条产品红全部转绿（phase3r C2 ×1 + whitelist ×4），与环 3 预告逐字一致 | 已实测 |
| C2 | **差分器 vs C22 基线（run191 血统，`c22-stage3c/l1`）：新增红 0**；healed = phase3r 30/1→31/0 + whitelist 1/4→5/0；lost 仅 phase96 60/0→59/0（PASS+SKIP 恒 61，已知持续环境态，非回归）；mustRecheck=[]、needsHuman=[]、newSuites=[] | 已实测 |
| C3 | **唯一余红 = poll-subscribe P3「watch_stop 后不再产出新事件 · 残留 10 条，null=false」**——C22 已裁定为套件排干锚点脆弱（非产品泄漏），满负载复红与 C22 §6.1 机理一致 ⇒ **环 5 写集范围，本环如实记录不处置** | 已实测 + 引 C22 裁定 |
| C4 | 门禁与编译取证：跑批器自测 142/0、差分器自测 72/0（C22 口径逐字不变）；`pnpm typecheck` RC0、`pnpm build` RC0（196ms，renderer 1434.11 kB 与环 3 一致） | 已实测 |
| C5 | **红线复核全绿**：MCP 恒 27（静态计数 + phase3r A1 活证）；`package.json`/`pnpm-lock.yaml` 零改动（零新依赖）；`tools/**` 与 `.ps1` 零改动（零断言放宽、零新套件、门禁阈值未触）；跟踪修改 = 环 2 两文件 + 环 3 五文件 + 三份链文档，**无环 4 产品/套件改动** | 已核 |
| C6 | **事故如实登记**：本环开工时误以 `--help` 参数后台起了一次真跑批（跑批器不识别该参数、按全量起跑），~3 分钟后发现并 TaskStop；遗留 4 个孤儿 electron（ph127 实例 @9236，父链已死）已 taskkill 清理；`C:/Temp/ecclaw-verify` 根目录留有半程日志（gui-phase100~106 + fixture-generation.json，01:23–01:25）**未删除**（红线），不影响本次 L1（日志目录独立 `c23-stage4/l1/`）。详见 §6.1 | 已实测 + 已清理孤儿 |

---

## 1. 测量总表（全部真跑，非推演）

| 项 | 实测 | 期望（环 3 hint） | 判定 |
|---|---|---|---|
| 跑批器自测 `run-gui-suites-selftest.cjs` | **142 PASS / 0 FAIL** | 142/0 | ✅ 逐字不变 |
| 差分器自测 `regress-diff-selftest.cjs` | **72 PASS / 0 FAIL** | 72/0 | ✅ 逐字不变 |
| `pnpm typecheck` | RC 0（双 tsconfig） | 0 | ✅ |
| `pnpm build` | RC 0（196ms；renderer 1434.11 kB） | 0 | ✅ |
| 全量 L1 | **3200 / 1 / 5**（107 套，1 红套件；ENV_MISS 豁免 10 套与 C22 完全一致） | FAIL 6→1 | ✅ 命中 |
| phase3r-e2e（卡 A 验证） | **31/0**；C2 原文：`total=2377 vs 回放单类=2377` | 30/1→31/0 | ✅（语料 2330→2377 自然增长，仍 <<50000 上限） |
| whitelist-e2e（卡 B 验证） | **5/0**（全量负载下与单跑一致） | 1/4→5/0 | ✅ |
| scope-e2e（双通道隔离验证） | **15/0**（p1 6/0 + p2 4/0 + p3 5/0） | 不染红 | ✅ L273 对象条目断言满负载下仍绿 |
| agent-guard-e2e | **7/0** | 不染红 | ✅ |
| poll-subscribe-e2e | **6/1**（P3 红，原文见 §3） | 复红则如实记录，环 5 范围 | ✅ 按裁定不处置 |
| 差分器 vs `c22-stage3c/l1` | added=[] · healed=phase3r+whitelist · lost=phase96(非回归) · mustRecheck=[] | 新增红必须 0 | ✅ |
| MCP 工具数 | **27**（host-server.mjs 静态 `name: 'ecclaw_*'` 计数 = 27；phase3r A1 活断言绿） | 恒 27 | ✅ |
| 新增依赖 | 0（`package.json`/`pnpm-lock.yaml` 不在 git status） | 0 | ✅ |
| 套件/跑批器/差分器/`.ps1` 改动 | 0（`tools/**`、`docs/relay/*.ps1` 均不在 git status） | 0 | ✅ |

### 1.1 基线口径（实测，不虚报）

- 本机本轮全量：**3200 PASS / 1 FAIL / 5 SKIP**（107 套；含 10 套 ENV_MISS 豁免，其中 7 套因两个仓外夹具缺失少 ~70 PASS，与 C22 完全同口径，differ mustRecheck=[] 佐证两侧一致）。
- 扣除仓外夹具缺失的可比口径：**≈3270 / 1 / 5**。
- SKIP 4→5 的 +1：出现在本轮汇总（差分器未列为 lost/added，套件级红绿无变化；phase96 SKIP=2 恒定）；poll-subscribe P1 有界跳过取样机制在满负载下计入 SKIP 属环 2 加固的既定语义，非新增跳过面。
- **新基线句（交人工口径）**：C23 环 4 后，产品既存红 5 条（phase3r C2 ×1 + whitelist ×4）**全部转绿**；唯一常驻红 = poll-subscribe P3（套件排干锚点脆弱，环 5 加固范围）；全量 L1 **3200/1/5（107 套）**，可比口径 ≈3270/1/5；门禁 142/0、72/0；MCP 27；零新增依赖。**不要**再沿用「3196/6/4」旧基线句。

---

## 2. 卡 A / 卡 B 满负载对拍结论

- **卡 A（回放取满对账）**：C2 断言在全量 L1 下绿——`event_summary` total=2377（全量语义未动）与 `event_replay` 单类取满 2377 相等；B3 并集公式在 cap 未命中分支下自洽（环 2 单跑已证，本轮全量再证）。上限 50000 余量 ~21x（2377/50000），边界（单类 >50000 复红）沿用环 2 登记，未触发。
- **卡 B（票据终态 + 白名单落盘）**：whitelist-e2e 四条缺陷断言（票据 executed + 计数 +1、白名单落盘含 `127.0.0.1` 字符串、二次点击放行 + 计数 +1）在全量负载下全绿，与环 3 单跑 5/0 一致 ⇒ 非「单跑才绿」的时序侥幸。scope-e2e 15/0 证明对象格式通道未被字符串通道污染（双格式隔离满负载成立）；agent-guard-e2e 7/0 证明精确匹配「允许」未被新按钮文案碰撞。
- 跑批器隔离：REAL 族快照/还原机制照常工作（9238 自起自停，本环结束时 9238/9223 均 down）。

---

## 3. poll-subscribe P3 余红原文（环 5 输入，逐字）

```
[*] FAIL · watch_stop 后不再产出新事件 · 残留 10 条，null=false
断言合计：6 PASS / 1 FAIL / 0 SKIP
```

- 与 C22 §6.1 机理一致：满负载/积压条件下 `afterSeq=0` 从全局流最旧保留事件取样，排干预算 10 条在到达 stop 时刻活尾前被停机前积压耗尽 ⇒ `nullSeen=false` 不含「停后仍产出」信息。**非产品泄漏**（C19 与 C22 三轮沙箱绿为证）。
- 环 5 修法（计划 §环5 逐字）：排干锚点改为 **stop 时刻活尾**（而非 `afterSeq=0` 最旧保留事件）或增大有界预算；**断言名与判定语义零改动、不放宽、不删、不新建套件文件**；三证核对：满负载全量 L1 下 P3 转绿。

---

## 4. 红线与纪律核对（本环）

- **本环仓内改动**：仅 `docs/relay/stage-4-inventory.md`（本产物）+ `docs/relay/stage-4-c22-inventory.md`（C22 原件归档副本，复制不删）+ 台账 patch `docs/relay/c23-stage4-*.json`。**零产品码、零套件、零跑批器/差分器、零 `.ps1` 改动。**
- **无 git 写**：未执行 commit/push/tag/stash/checkout（人工检查点）。
- **未删任何文件**（含事故半程日志，见 §6.1）；归档 = 复制。
- **锁**：开工 `LOCK_RENEWED holder=cda8fc0e…`，L1 长跑期间每 ~8 分钟续心跳一次（01:22/01:30/01:38/01:46/01:54/02:00），无超时窗口。
- **夹具**：8897/8898 由本次 L1 preflight 自起（起批时二者已 down——环 3 遗留夹具随误跑批停止而亡，见 §6.1，**非本环主动杀**）；跑批结束后 8897/8898 保持 alive、**保留不动**；9238 runner 自起自停；9223 全程未触碰。
- **提问数**：0（链环禁提问）。
- 证据路径：`C:/Temp/ecclaw-verify/c23-stage4/l1/`（107 套日志 + gui-summary.txt + fixture-generation.json）、`C:/Temp/ecclaw-verify/c23-stage4/regress-diff.json`、`l1-runner-console.log`。

---

## 5. 环 5 交接（末环：P3 加固 + 收官 + 台账终态）

1. **写集**：`tools/suites/poll-subscribe-e2e.cjs`（唯一产品外代码写集）+ `docs/relay/stage-5-inventory.md` + `docs/relay/c23-stage5-*.json`。卡 A/B 产品文件与其余套件**不许触碰**。
2. **加固**：按 §3 修法改 P3 排干锚点（stop 时刻活尾 / 有界预算调优），断言名与判定语义零改动。
3. **验收三证**：① 沙箱单跑 poll-subscribe 多轮绿（建议 ≥3 轮，含高负载前置）；② **改过套件 ⇒ 必须重跑全量 L1 立终版基线**（家规），期望 320x/0/5 量级、新增红 0（差分 vs 本环 `c23-stage4/l1`）；③ 门禁自测 142/0、72/0 复跑。
4. **收官总账** `stage-5-inventory.md`：五环总账 + 目标句逐条闭合核对 + 全链红线复核（产品 7 文件写集引用环 1 §2.4 授权论证，留人工复核）+ 基线句 + 交人工清单。
5. **同名归档**：C22/C21 均为四环链，**无 `stage-5-*` 同名产物**，环 5 产物直接新建、无需归档动作（计划 §环5 的 stage-{1..5}-c22 表述中 5 为空集，如实记录）。
6. **台账终态（一笔 patch）**：`stage_done=5` + `set_status=done`（current_stage > max_stages 为完成信号）+ `next_session_id` 清空 + `bump_current_stage`；**不起下一环**；`relay-lock.ps1 -Action release -SessionId <环5 session id>` 释放链锁。
7. **交人工（链外，环 5 不做）**：git commit + push（**禁 `git add -A`**；产品 7 文件 = 环 2 两件 + 环 3 五件，链前遗留 untracked 保持原样）；活台账 `docs/relay.json` move 腾位；README §5.173 + §8 / task.md 第一百六十八阶段；观察项（看门狗装置入库与否、ENV_MISS 两仓外夹具、误跑批根目录半程日志是否清理——**只许人工点名删除**）。

---

## 6. 诚实清单（未闭合 / 事故，不粉饰）

### 6.1 误跑批事故（本环自身，已闭环）

- 01:22 本环以 `node tools/run-gui-suites.cjs --help` 后台探查用法——跑批器不识别 `--help`，按「无参 = 跑全部」起了一次真跑批（默认日志目录 `C:/Temp/ecclaw-verify` 根）。01:25 发现（第二次调用被并发锁拒绝 `pid=87944`）→ TaskStop 停任务（跑批 node 进程 87944 与 8897/8898 夹具进程随之终止）→ 遗留孤儿 electron 树（根 193004，ph127-userdata @9236，父 135060 已死）经核对后 `taskkill /T /F` 清理（4 进程）。
- 残留物：根目录半程日志 `gui-phase100/102/103/105/106-e2e.log` + `fixture-generation.json`（01:23–01:25）+ 陈旧 `gui-runner.lock`（pid 已死）。**一律未删**（红线：删除只许人工点名）；正式 L1 用独立日志目录与新鲜锁，判定不受污染（phase100~106 在正式 L1 中全部重跑，见 l1/ 目录同名日志）。
- 教训（供环 5 与后续链）：**跑批器无 `--help`，探查用法只读文件头注释，绝不用参数试跑。**

### 6.2 其它

1. poll-subscribe P3 满负载红 1 条 —— 环 5 写集，本环未动（§3）。
2. 7 套 ENV_MISS 仓外夹具缺失（docx/pptx 两件）—— 与 C22 相同，未采购未移动。
3. 卡 B 环 3 登记的边界（raw 列表已有等价对象规则时字符串不追加）本轮未触发（real profile 白名单快照/还原后为空），沿用登记。
4. 全链产品写集越过 `electron/main`（App.tsx/preload/types）—— 环 1 §2.4 授权论证照旧，**留人工收官复核**；本环 git status 复核改动面 = 恰好 7 个产品文件，无扩散。
