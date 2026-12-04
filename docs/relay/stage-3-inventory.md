# C24 · Stage 3 —— 实测对拍（自测 + 真跑 + 负例）

> 链 `relay-chain-20261204-095706` · 标签 `[1204-0957]` · 环 3/4（relay-03of04）· session `a1f15721-e08f-407e-943e-6f04092f8f6e`
> 台账起点核验：`status=running`、`current_stage=3`、`max_stages=4` ✓（`docs/relay.json` 原文，sha `96530954…`）。
> 本环零代码改动（只跑测试）；C23 的 `stage-3-inventory.md` 已在覆盖前复制为 `stage-3-c23-inventory.md`（复制不删原件）。

## 1. 门禁结果

| 项 | 结果 | 证据 |
|---|---|---|
| 跑批器自测 | **PASS 159 / FAIL 0**（基线 142/0，只增不减） | `C:/Temp/c24-stage3-selftest.log` 尾行 `=== 自测结果：PASS 159 / FAIL 0` |
| 差分器自测 | **PASS 72 / FAIL 0** | `C:/Temp/c24-stage3-regress-diff-selftest.log` 尾行 |
| `pnpm typecheck` | **RC=0** | `C:/Temp/c24-stage3-typecheck.log` |
| `pnpm build` | **RC=0**（`✓ built in 1.06s`） | `C:/Temp/c24-stage3-build.log` |
| 全量 L1 | **未跑**（按计划：仅 tools 改动，基线沿用 C23 3202/0/4） | — |

## 2. 正例（真跑）

### 2.1 默认按轮布局（phase100，SELF）

- 命令：`ECCLAW_LOG_ROOT=C:/Temp/c24-stage3-root node tools/run-gui-suites.cjs --only=self phase100`
- 结果：`ALL: 19 PASS / 0 FAIL / 0 SKIP`
- `RUN_DIR = C:\Temp\c24-stage3-root\runs\2026-12-04T02-12-06-173Z-450856` 内：
  `gui-summary.txt`、`gui-phase100-e2e.log`、`gui-run-scope.json` 齐全（`find` 实列）。
- 日志：`C:/Temp/c24-stage3-realrun.log`

### 2.2 稳定根共享件 + 夹具世代（phase105，SELF，需 8898）

- 命令：`ECCLAW_LOG_ROOT=C:/Temp/c24-stage3-root2 node tools/run-gui-suites.cjs --only=self phase105`
- 结果：`ALL: 14 PASS / 0 FAIL / 0 SKIP`
- 稳定根 `C:/Temp/c24-stage3-root2`：`fixture-generation.json` + `fixture-8898.err.log`（跨轮共享）；
  运行中实测存在 `gui-runner.lock`，退出后消失。
- `RUN_DIR = …\runs\2026-12-04T02-12-51-844Z-463188`：`gui-summary.txt` + `gui-phase105-e2e.log` + `gui-run-scope.json`。
- 夹具 preflight：`state=fresh action=restarted pid=457184`（在位夹具被识别并刷新，非静默 kill 用户实例）。
- 日志：`C:/Temp/c24-stage3-realrun2.log`

### 2.3 差分器消费按轮目录

- 命令：`node tools/regress-diff.cjs <RUN_DIR>/gui-summary.txt <同一份> --logs=<RUN_DIR>`
- 结果：**EXIT=0**；`=== 本轮范围（scope）… gui-run-scope.json（自动探测）`；
  `phase100-e2e.cjs: …\gui-phase100-e2e.log（命中方式：候选序）`；`扣除「新增红点」后 PASS=19 FAIL=0`。
- 证据：`C:/Temp/c24-stage3-diff-consume.log`

## 3. 负例

| 负例 | 结果 | 证据 |
|---|---|---|
| `RUN_DIR` 不可写（路径中含普通文件） | **EXIT=2**，点名 `C:/Temp/c24-stage3-blocker/sub` + `ENOTDIR`，拒绝开跑 | `C:/Temp/c24-stage3-neg-unwritable.log` |
| 锁被占（`gui-runner.lock` 写入存活 pid 1748） | **EXIT=3**，`已有跑批器在跑（pid=1748…）→ 拒绝并发跑批` | `C:/Temp/c24-stage3-neg-lock.log` |
| 在位夹具异主（8897 上起第三方 node 监听） | **EXIT=2**；`state=foreign action=aborted`，`不杀、显著告警、拒绝开跑`；**该第三方进程仍存活**（`tasklist` PID 477384） | `C:/Temp/c24-stage3-neg-foreign.log` |
| 显式 `ECCLAW_LOG_DIR` 扁平 + 中止标记落点 | `gui-run-abort.json` 落在扁平目录 `C:/Temp/c24-stage3-flat`；该目录**无** `gui-summary.txt`；稳定根只落 `fixture-generation.json` | 同上 + `find` 实列 |

## 4. 写集与红线核对

- 本环**零代码改动**。`git status --porcelain --untracked-files=all` 仅见：C24 前两环的 `tools/run-gui-suites*.cjs` 改动、
  docs 台账/计划/产物、以及链前既有 untracked（`electron/shared/*`、`resources/mcp/canvas-server.mjs`、`launch-ecclaw.vbs`、`src/logo_ec.psd`）。
- 无产品码/套件/`.ps1`/依赖改动；MCP 恒 27；9223 未触碰。
- 新增文件仅本产物与 `stage-3-c23-inventory.md`（归档副本）。

## 5. 未验证 / 风险

- `pnpm build` 会重写 `out/`（gitignore，不入库）；本环未提交任何东西（git 写属人工验收点）。
- 全量 L1 未跑，故 C23 的 3202/0/4 基线未被本轮重新证明；按计划仅在本链发现必须跑时补跑。
- 正例 2.2 的夹具恢复依赖仓内 `fixtures/fixture-server.cjs` 副本存在（C23 已保证）；若副本缺失，preflight 会 `failed` 并 fail-closed。

## 6. 环 4 交接

- 收官：`docs/relay/stage-4-inventory.md`；C23 的 `stage-4-inventory.md` 若存在，覆盖前复制为 `stage-4-c23-inventory.md`（复制不删）。
- 台账两笔 patch：① `append_stage` id=4；② `stage_done=4` + `set_status=done` + `next_session_id=""`（全部阶段 done 且 `blocked_on` 为空时才 done）。
- 终态后释放链锁（`relay-lock.ps1 -Action release`），**不再起新环**。
- 交人工：git commit + push（禁 `git add -A`）、活台账 `docs/relay.json` move 腾位、README §5.174 + §8「当前状态（2026-12-04 · C24）」+「169 个阶段」、`task.md` 第一百六十九阶段。