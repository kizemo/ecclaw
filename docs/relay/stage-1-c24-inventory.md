# C24 · Stage 1 —— 取证与口径裁定（跑批器按轮分目录 + 夹具秩序 · 零改动）

> 链 `relay-chain-20261204-095706` · 标签 `[1204-0957]` · 环 1/4（relay-01of04）· session `4c6068ea-50b9-42d4-a793-659a3f1ddaa8` · 2026-12-04 09:57–10:1x
> 台账起点核验：`status=running`、`current_stage=1`、`max_stages=4` ✓（`docs/relay.json` 原文）。
> 本环**零改动**：`tools/**` / 产品码 / 套件 / `.ps1` 未写一字节；只读取证与裁定，落盘仅本产物 + C23 同名归档副本。
> 归档：C23 的 `stage-1-inventory.md`（12409 B，2026-12-04 00:47）已在覆盖前复制为 `stage-1-c23-inventory.md`（复制不删原件）。

## 1. 取证清单（当前落点 → 消费点 → 共享/每轮）

| 产物 | 当前落点与证据 | 消费点 | 裁定 |
|---|---|---|---|
| `gui-runner.lock` | `tools/run-gui-suites.cjs:41` `LOCK_FILE = path.join(LOG_DIR,'gui-runner.lock')`；读写 `:143/:154/:158`；取锁 `:800` | 跑批器互斥（并发互杀 9238 → 整族假红） | **共享根** |
| `fixture-generation.json` | `tools/fixture-guard.cjs:362-367`（logDir 由 `run-gui-suites.cjs:846` 传入）；载荷 `:535-543` | 夹具世代清单 / 漂移与新鲜度取证 | **共享根**（计划环 1 明写「世代状态留在稳定根」） |
| `fixture-<port>.err.log` | `tools/fixture-guard.cjs:288-291`（startFixture 的 stderr 追加） | 夹具生命周期排障；夹具可跨轮存活 | **共享根** |
| `gui-summary.txt` | `run-gui-suites.cjs:1109` / 写 `:1126` | `regress-diff.cjs` 的 summary 输入；`read-run-log.ps1:16` 缺省读它 | **每轮** |
| `gui-<suite>.log` | `run-gui-suites.cjs:952` / 写 `:955` | `regress-diff.cjs:14/97-161` 的 `--logs` / `--prev-logs` 扫描 | **每轮** |
| `gui-run-scope.json` | `run-gui-suites.cjs:720-729` / 写 `:1142` | `regress-diff.cjs:18-19/71-76` 在 `--logs` 目录内自动探测 | **每轮** |
| `gui-run-abort.json` | `run-gui-suites.cjs:863-865`（preflight fail-closed 时） | 人 / 工具判读「本轮未产出基线」 | **每轮** |
| `l1-isolated-userdata` | `run-gui-suites.cjs:243`，根是 `ECCLAW_TEMP_ROOT || 'C:/Temp/ecclaw-verify'` | L1 隔离实例 userData | **不属本轮产物**，语义不动 |

外部消费（无需改码即可配合）：`tools/regress-diff.cjs:60` 用法 = 显式 `--logs=<dir>` / `--prev-logs=<dir>`；
`tools/read-run-log.ps1:15` 缺省 `$LogDir = ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'`（`.ps1` 零字节红线 ⇒ 不修改，改由使用者显式 `-LogDir`）；
`tools/lib/suite-paths.cjs:33`（TMP）与 `tools/lib/launch-sandbox-instance.cjs:29`（TEMP_ROOT）是套件/沙箱的运行期根，**不参与本轮日志布局**。

## 2. 目录布局裁定（环 2 实现口径）

**稳定根 `ROOT`**（跨轮共享，锁与世代状态唯一居所）：
`ROOT = process.env.ECCLAW_LOG_ROOT || 'C:/Temp/ecclaw-verify'`。
新增 `ECCLAW_LOG_ROOT` 只为把互斥/世代与「本轮产物」解耦，缺省值与旧行为同路径。

**本轮产物目录 `RUN_DIR`**（解析优先级写死）：
1. `ECCLAW_LOG_DIR` 非空 ⇒ **就用它**（扁平布局 = 旧语义逐字保留；显式给目录 = 精确落这里）。
2. 否则 `ECCLAW_LOG_LAYOUT=flat` ⇒ `ROOT`（旧版扁平行为，供回退）。
3. 否则 **默认** ⇒ `ROOT/runs/<round_id>/`；`round_id` 沿用 `run-gui-suites.cjs:773-774` 的
   `${ISO 把 [:. ]→-}-${pid}`（文件系统安全、天然可区分、同毫秒靠 pid 去重）。

落点分配：
- `ROOT`：`gui-runner.lock`、`fixture-generation.json`、`fixture-<port>.err.log`（三个都必须跨轮）。
- `RUN_DIR`：`gui-summary.txt`、`gui-<suite>.log`、`gui-run-scope.json`、`gui-run-abort.json`。
- 取锁顺序：`ensureLogDir(ROOT)` → `acquireRunnerLock()` → 算 `round_id` → `ensureLogDir(RUN_DIR)` → `preflight(logDir: ROOT)` → 开跑。
  `RUN_DIR` 建不出来 ⇒ 与今日 `ensureLogDir` 失败同口径：点名路径、`exit 2`（锁由 `process.on('exit')` 释放）。
- `--list` 保持零副作用（仍在任何建目录之前返回，`run-gui-suites.cjs:775-783`）。

**为什么 `ECCLAW_LOG_DIR` 显式时走扁平**：自测既有断言 `run-gui-suites-selftest.cjs:565-579`
（T17④ 以 `ECCLAW_LOG_DIR=临时目录` 断言 `gui-run-abort.json` 就在该目录）与 T14/T15（`:309/:321`）
必须原样继续通过（计划红线：不得放宽既有断言）；C23 文档也已在用 `ECCLAW_LOG_DIR=…/r1` 的显式子目录用法
（`stage-5-inventory.md:60`）。显式覆盖因此语义不变。

**共享根与旧行为的一处有意识纠正**：旧代码锁随 `LOG_DIR` 走；一旦用每轮 `ECCLAW_LOG_DIR`，锁就落在每轮目录里 ⇒ 并发闸门失效。
C24 起锁恒在 `ROOT`。默认路径（无 env）仍等于旧路径，T11 的 before/after 锁断言不动。
自测 E2E 用例（T14/T15/T17）应同时传 `ECCLAW_LOG_ROOT=<临时根>` 把锁隔离在临时目录，避免与真实跑批互相拒绝。

**兼容与可见性**：
- 旧文件一律不删、不迁移；新默认只是「不再往根写 summary」，根下旧 summary 原样保留（差分器需显式路径，不会误吃）。
- stdout 必须打印两行机器可读：`LOG_ROOT=<ROOT>`、`LOG_DIR=<RUN_DIR>`，并给差分器提示
  `node tools/regress-diff.cjs <prev>/gui-summary.txt <cur>/gui-summary.txt --logs=<RUN_DIR>`。
- `read-run-log.ps1` 不改：使用者传 `-LogDir <RUN_DIR>`；文档在人工收尾时补。

## 3. 自测带走 8898 在位夹具：确切调用点与裁定

**确切调用点**：`tools/run-gui-suites-selftest.cjs` T17④（`:525-587`）。
- `:530` 取 8898 属主；`:532` 非夹具属主才 SKIP（不碰第三方，正确）；
- `:534-541` **若是夹具属主 ⇒ 直接 `fg.killFixtureOwner(spec8898, owner)` 并等端口释放**；
- `:546-586` 起 decoy 占 8898 → 跑 `runRunner(['--only=real','phase3p'], ECCLAW_LOG_DIR=logDir)` 断言 fail-closed →
  杀 decoy → `waitPortReleased(8898)` 结束。
- **全程没有恢复步骤** ⇒ 自测结束后 8898 由「在位的 fixture-server.cjs」变成「无属主」。
- 判据（可机器复核）：自测前 `fg.isFixtureOwner(fg.findPortOwnerDetail(8898), 'fixture-server.cjs') === true`，
  自测后 `findPortOwnerDetail(8898) === null` ⇒ 在位夹具被测试带走。

**裁定：三选一取「自测后自动重启夹具」（方案 2），实现为 finally 恢复，且只恢复原本就存在的那一个。**
1. 破坏前记 `hadFixture = owner && fg.isFixtureOwner(owner, spec8898.basename)`。
2. 破坏性段落包进 `try/finally`；`finally` 内先确保 decoy 已停、端口已释放，再：
   `hadFixture === true` ⇒ `await fg.startFixture(spec8898, { logDir: ROOT })`，并新增断言
   「夹具已恢复（属主命令行匹配 fixture-server.cjs）」；恢复失败记 **FAIL**（测试不得留下破坏，不是 SKIP）。
   `hadFixture === false` ⇒ 新增断言「未凭空起夹具（8898 仍空闲）」。
3. 恢复必须走仓内副本（`fixture-guard.cjs:274-285` 已保证 startFixture 用 `tools/fixtures`），
   恢复后的夹具对新一轮而言是 stale ⇒ 下一轮 preflight 仍按世代矩阵精确重起（`:458-496`），不冲突。

**为什么不选另两条**：
- **自测改端口**：`detectFixturePorts`（`run-gui-suites.cjs:737-761`）与 `FIXTURE_SPECS`（`fixture-guard.cjs:72-75`）
  只认 8897/8898，套件源码也硬编码这两个端口；换端口等于改套件/夹具契约（越界），且只是把破坏换个端口发生。
- **跑批 preflight 强制世代校验与自愈**：这条**已经存在**——`fixture-guard.cjs:413-427` 对 `missing` 就是起夹具，
  stale 是精确重起（`:458-496`）。它只能在「下一次跑批」时补救，无法消除「自测本身破坏了在位夹具」；
  测试借用的状态必须由测试归还。preflight 保留为纵深防线，环 2 用断言把两层都钉住。

## 4. 环 2 改动清单（只改 `tools/**`）

| 文件 | 改什么 | 风险 |
|---|---|---|
| `tools/run-gui-suites.cjs` | 新增纯函数 `resolveLogDirs(env)`（ROOT/RUN_DIR 解析，导出供自测）；用 `ROOT` 建锁与 preflight `logDir`；用 `RUN_DIR` 写 summary/log/scope/abort；stdout 打印 `LOG_ROOT=`/`LOG_DIR=` + 差分器提示；`--list` 不变 | 锁位置对显式 `ECCLAW_LOG_DIR` 用法是行为纠正（并发闸门变真）；旧扁平目录不再自动更新 summary（可 `--logs` 显式消费） |
| `tools/run-gui-suites-selftest.cjs` | T14/T15/T17 的 E2E 调用补 `ECCLAW_LOG_ROOT=<临时根>` 隔离锁；T17④ 加 finally 恢复 + 两条新断言；新增 T19 组断言新布局（默认 `runs/<round_id>`、`ECCLAW_LOG_DIR` 扁平、`LAYOUT=flat`、锁/世代在 ROOT、abort 在 RUN_DIR、无 env 时根不产 summary） | 仅增断言，不改既有断言；T19 仍只跑 `--only=real phase3p` 的 fail-closed 短路径，不跑套件 |
| `tools/fixture-guard.cjs` | **预计零改动**（`preflight` 已接受 `logDir`，由跑批器传 ROOT）；仅当恢复路径需要导出才动，且仍在 `tools/**` | 若动须保证 T17 六形态矩阵与 fixture-guard 自测不回归 |

红线复述：不碰 `tools/suites/**`、`tools/fixtures/**` 内容、`electron/**`、`src/**`、`resources/**`、任何 `.ps1`；
零新增依赖；MCP 恒 27；不放宽任何既有断言；不跑全量 L1。

## 5. 验收判据与环 3 对拍计划

- 环 2：跑批器自测 **≥ 142 PASS / 0 FAIL**（只增不减）；新增断言覆盖「布局解析 + 锁/世代在 ROOT + 产物在 RUN_DIR + 夹具恢复」。
- 环 3：跑批器自测 ≥142/0；差分器自测 **72/0**；`pnpm typecheck` / `pnpm build` RC0。
  正例：真跑一轮（选最小可跑的 REAL 或 SELF 套件）⇒ `RUN_DIR` 内 `gui-summary.txt` + `gui-<suite>.log` +
  `gui-run-scope.json` 齐全；`ROOT` 内锁与 `fixture-generation.json`；`regress-diff --logs=<RUN_DIR>` 可直接消费。
  负例：`RUN_DIR` 不可写（路径被文件占）⇒ 点名路径并 `exit 2`；锁被占 ⇒ `exit 3`；在位夹具 stale/foreign 行为不变；
  `ECCLAW_LOG_DIR` 显式覆盖 ⇒ 扁平且 abort 落该目录。
  **不跑全量 L1**；L1 基线沿用 C23 的 3202/0/4。
- 环 4：`stage-{2,3,4}-inventory.md` 覆盖前，先各自复制 C23 同名产物为 `stage-{2,3,4}-c23-inventory.md`
  （stage-1 已在本环完成），再收官台账与人工清单。

## 6. 本环结论

1. 共享 vs 每轮的分界已经可执行：锁 + 世代清单 + 夹具 stderr 留 `ROOT`；summary/log/scope/abort 进 `RUN_DIR`；
   默认 `ROOT/runs/<round_id>`，`ECCLAW_LOG_DIR` 显式覆盖保持扁平旧语义。
2. 8898 在位夹具消失的根因是自测 T17④ 的「只腾不还」（`:534-541` 杀、`:546-586` 无恢复），
   裁定用 finally 恢复原夹具，并以断言钉死；preflight 自愈保留为第二层。
3. 写集 `tools/**` 足以完成，无越界；环 2 可直接按本文件 §4 实施。