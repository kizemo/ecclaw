# C42 环 3 交付件 · 全量 L1 复跑与绿色新基线落盘

- 链：relay-chain-20261208-171434 · 环：relay-03of04 · session：4668ba81-d9fb-4d92-a2d7-5f54e6dd38bd · model：auto
- 日期：2026-12-08（本地窗口 19:08–19:5x）
- 交付物：`docs/relay/l1-baseline-2026-12-08.md`（新 L1 绿色基线，权威）+ 本件
- 同名旧件说明：本文件原为 C40 链环 3 产物，被本环覆盖（stage-3 写集不含归档路径，与环 2 对 stage-2-inventory 同口径）；旧文可从 `git show HEAD:docs/relay/stage-3-inventory.md` 找回。

## 0. 台账与前置校验

- `docs/relay.json`：status=running · current_stage=3 · max_stages=4 · next_session_id=本环 id ✓（开环即校验，未动他环字段）
- 链锁：开环 `renew` 成功，holder=4668ba81；跑批等待期每 ~10 分钟续心跳 ✓
- 前环事故处理（遵人工注记）：残留 run `2026-12-08T10-21-48-513Z-66020`（109 日志无 gui-summary.txt）**未复用未计入**，全量重跑新起一轮 ✓
- 起批前清场：9223/9231/9245/9246/9247 零监听；9238 有 18:56 孤儿沙箱 electron（PID 319012，前环死亡遗留，命令行仅 `--remote-debugging-port=9238`）→ 已 `Stop-Process` 清理（非 9223，非用户真实实例）✓
- 无存活 `run-gui-suites` node 进程 ⇒ 跑批器 `gui-runner.lock`（pid 存活判定）自动接管，独占成立 ✓

## 1. 全量 L1 复跑（实测）

| 项 | 值 |
|---|---|
| 命令 | `node tools/run-gui-suites.cjs`（全量 110 套，后台独占，console 落 `C:/Temp/ecclaw-verify/stage3-batch-console.log`） |
| run 目录 | `C:/Temp/ecclaw-verify/runs/2026-12-08T11-10-46-207Z-454592` |
| 窗口 | 19:10:46 → 19:40:04（summary 落盘时间），约 29 分钟 |
| 结果 | **110 套 / PASS=3268 / FAIL=0 / SKIP=4 · runner exit 0** |
| gui-summary.txt sha256 | `aa6c004306dcf4a4b47b96c43b6ad90c3323e7e68c30dd51fb039362ef8c08d3` |
| 判读行 | ZERO=0 · 缺段=0 · 豁免=10（ENV_MISS）· SKIP_HEAVY=0 |

逐套计数与差分表全量见 `docs/relay/l1-baseline-2026-12-08.md`（§4/§3），本件不重复。

## 2. 验收判定（TARGET §③ 逐条）

1. **phase100 / phase182 / phase183 / phase184 全 PASS 且 FAIL=0** ✓
   - phase100：P21/F0（加固后口径）；phase182：P14/F0；phase183：P17/F0；phase184：P27/F0
   - F-01 修复闭环：环 1 的 21 条稳定假红（phase182×7 + phase183×14）在全量批跑中全部消失
2. **本轮 gui-summary.txt** ✓（run 目录内，sha 见上）
3. **逐套差分表（对 C23）** ✓（基线件 §3；C23 件 sha 复算一致 `4be18d8f…58e7`）：
   - 新增三套 phase182/183/184（+58 PASS）
   - phase100 19→21：**断言加固计数增加（环 2 R-01 处置），非回归**，已按环 2 要求如实登记
   - phase50 39→46、two-stage 2→10：环 1 差分既有同值（C39/C40 只增断言），非本轮改动
   - phase67 17→8 rc=1 ENV_MISS：R-23 仓外夹具漂移，FAIL 恒 0 在豁免内，**仍开放、本链范围外**
   - phase96 本批回到 60/0/1 与 C23 同值（环 1 批次的 59/0/2 属抖动，本批未复现）
   - 算术闭合：3202+58+2+7+8−9=3268 ✓；SKIP 4=4 ✓；**真回归 0**
4. **新基线落盘** ✓ `docs/relay/l1-baseline-2026-12-08.md`（逐套计数 + sha256 + run 目录）
5. **无红点 ⇒ 不写 blocked、不伪造**：本批 FAIL=0，基线为真实全量跑批产物 ✓

## 3. R-01 处置结果（环 2 加固的本环佐证）

- 环 2 在 phase100-e2e.cjs 加了 UI-ready 门（add-only）；本环**首次全量批跑** phase100 P21/F0 ⇒ 加固断言在全量上下文可跑、未引入新红
- 诚实口径（承环 2，不改口）：加固是防御性的，**不宣称抖动已根除**；C41 原始崩溃点（run 2026-12-08T08-23-14-979Z-108996 `null.disabled`）至今从未复现，无红前/绿后直接对；UI-ready 门 fail-closed 分支仍未被故障注入演练（未验证，登记为未验证）

## 4. 端口与环境卫生

- 跑批后：9223 / 9231 / 9238 / 9245 / 9246 / 9247 **全部零监听** ✓（9245/9246 为新增夹具端口，夹具实例随批跑正常起停）
- 9223 全程只连接零 kill ✓；未触碰用户真实 profile 数据 ✓；临时产物仅落 C:/Temp/ecclaw-verify ✓
- 链环零 git 写 ✓；本环只写：`docs/relay/l1-baseline-2026-12-08.md`、`docs/relay/stage-3-inventory.md`（本件）、`docs/relay/c42-stage3-done.json`（台账 patch）、`docs/relay/next-relay-prompt.txt`

## 5. 诚实范围与遗留（交环 4 / 人工）

- **AGENTS.md:63 文档滞后**（仍写「三表」，跑批器现为 SELF/ISOLATED/FIXTURE/REAL 四表）：链禁改 AGENTS.md ⇒ 环 4 登记交人工
- **R-23 仍开放**：phase67（及 phase64-66 rime pptx）仓外绝对路径夹具缺失 ⇒ 交人工清单，本链不修
- **环 4 门禁清单**（TARGET §④）：capture .ps1 ≥215/0 · .cjs ≥231/0 · fixture-guard 52/0 · GUI 自测 ≥162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check 12 · pnpm typecheck+build RC0 · MCP 27 · 9223 零残留（本环已证，环 4 复核）· 台账两笔 patch+放锁 · 交人工 commit/push/活台账 move · README 184→185 + §5.190 + §8 · task.md 第一百八十五阶段（含 C41 取证与 C42 修复两段诚实口径）

## 6. 结论

**环 3 acceptance 达成**：全量 L1 复跑 110 套 / 3268 PASS / 0 FAIL / 4 SKIP，runner exit 0，四关键套件全绿，端口零残留，新绿色基线已落盘为 `docs/relay/l1-baseline-2026-12-08.md`。移交环 4 做门禁全绿与收尾交接。
