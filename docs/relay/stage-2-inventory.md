# C24 · Stage 2 —— 实施（跑批器按轮分子目录 + 自测/在位夹具秩序）

> 链 `relay-chain-20261204-095706` · 标签 `[1204-0957]` · 环 2/4（relay-02of04）· session `7d3a9f1c-2b64-4e8a-9c15-3f6a0b2d8e47`
> 台账起点核验：`status=running`、`current_stage=2`、`max_stages=4` ✓（`docs/relay.json` 原文）。
> 本环严格按 `docs/relay/stage-1-inventory.md` §2/§4 实施；写集仅 `tools/**` 两文件。
> 归档：C23 的 `stage-2-inventory.md` 已在覆盖前复制为 `stage-2-c23-inventory.md`（复制不删原件）。

## 1. 改动清单（已落地）

| 文件 | 改动 | 证据 |
|---|---|---|
| `tools/run-gui-suites.cjs` | 新增纯函数 `resolveLogDirs(env, {roundId})` 与常量 `DEFAULT_LOG_ROOT`/`LOCK_BASENAME`；`ROOT` 只放锁/世代/夹具 stderr，`RUN_DIR` 放 summary/log/scope/abort；锁从 `LOG_DIR` 改挂 `ROOT`；stdout 打印 `LOG_ROOT=`/`LOG_DIR=` + 差分器提示；`--list` 仍在所有建目录之前返回 | 导出表见文件尾；解析优先级 = `ECCLAW_LOG_DIR` 显式 ⇒ 扁平 / `ECCLAW_LOG_LAYOUT=flat` ⇒ ROOT / 否则 `ROOT/runs/<round_id>` |
| `tools/run-gui-suites-selftest.cjs` | T14/T15/T17 E2E 补 `ECCLAW_LOG_ROOT=<临时根>` 隔离全局锁；T17④ 改为 `try/finally` 恢复在位夹具（只恢复原本存在的那一个）+ 两条新断言；新增 T19 布局组 18 条断言；T17② 两处源码锚点跟随新调用形状（`acquireRunnerLock(lockFile)` / `const sumFile =`），断言意图不变、不放宽 | 自测日志 `C:/Temp/c24-stage2-selftest.log` |
| `tools/fixture-guard.cjs` | **零改动**（`preflight` 本来接受 `logDir`，跑批器现在传 `ROOT`） | `git status` 无该文件 |

## 2. 布局实现口径（与环 1 裁定逐条对齐）

- `ROOT = ECCLAW_LOG_ROOT || 'C:/Temp/ecclaw-verify'`：`gui-runner.lock`、`fixture-generation.json`、`fixture-<port>.err.log`。
- `RUN_DIR = ECCLAW_LOG_DIR`（非空时逐字使用，扁平旧语义）否则 `ECCLAW_LOG_LAYOUT=flat ? ROOT : ROOT/runs/<round_id>`：
  `gui-summary.txt`、`gui-<suite>.log`、`gui-run-scope.json`、`gui-run-abort.json`。
- 执行顺序：`ensureLogDir(ROOT)` → `acquireRunnerLock(ROOT/gui-runner.lock)` → `ensureLogDir(RUN_DIR)` → 套件筛选 → 夹具 preflight(`logDir: ROOT`) → 开跑。
- `RUN_DIR` 建不出来 ⇒ 点名路径并 `exit 2`（锁由 `process.on('exit')` 释放）。
- 兼容：旧文件不删不迁移；显式 `ECCLAW_LOG_DIR` 用法（T14/T15/T17、C23 `stage-5-inventory.md:60`）语义逐字不变。

## 3. 在位夹具秩序（自测不再带走 8898）

- T17④ 破坏前记 `hadFixture = owner && fg.isFixtureOwner(owner, 'fixture-server.cjs')`。
- 破坏性段落包进 `try/finally`：finally 先杀诱饵并等端口释放，再按 `hadFixture` 恢复或断言端口仍空闲。
- 恢复走仓内副本 `fg.startFixture(spec8898, { logDir: <临时根> })`，并断言属主命令行匹配 `fixture-server.cjs`；恢复失败记 **FAIL** 而非 SKIP。原本无夹具则断言「未凭空起夹具」。

## 4. 实测证据

| 项 | 结果 | 证据 |
|---|---|---|
| 自测（带在位夹具，覆盖恢复分支） | **PASS 159 / FAIL 0**（基线 142/0，只增不减） | `C:/Temp/c24-stage2-selftest.log` 尾行 `=== 自测结果：PASS 159 / FAIL 0` |
| T17④ 恢复断言 | PASS `在位夹具已恢复（属主命令行匹配 fixture-server.cjs）` | 同上日志第 117 行 |
| 自测后夹具状态 | 8898 `state=stale pid=353220`，命令行 = 仓内 `fixtures/fixture-server.cjs`（证明恢复的是真夹具） | `node tools/fixture-guard.cjs status` 当场输出 |
| T19 默认布局 E2E | 生成 `ROOT/runs/<round_id>`；根目录无 `gui-summary.txt`；退出时锁已释放 | 日志 T19 ⑦ 五条 PASS |
| T19 显式 / flat | `ECCLAW_LOG_DIR` 逐字扁平；`LAYOUT=flat` 不建 `runs/` | 日志 T19 ③/④/⑧ PASS |
| 变异范围 | 仅 `tools/run-gui-suites.cjs` + `tools/run-gui-suites-selftest.cjs`；无产品码/套件/`.ps1`/依赖改动 | `git status --porcelain` 输出 |

## 5. 环 3 交接（对拍计划不变）

- 门禁：跑批器自测 ≥142/0（现 159/0）、差分器自测 72/0、`pnpm typecheck`/`pnpm build` RC0。
- 正例：真跑一轮 ⇒ `RUN_DIR` 内 summary/log/scope 齐全、`ROOT` 内锁与世代清单，`regress-diff --logs=<RUN_DIR>` 可直接消费。
- 负例：`RUN_DIR` 不可写（exit 2，已在 T15/T19 覆盖）、锁被占（exit 3）、在位夹具 stale/foreign 不变、`ECCLAW_LOG_DIR` 显式扁平。
- 不跑全量 L1；L1 基线沿用 C23 的 3202/0/4。

## 6. 未验证 / 风险

- 环 3 才跑 `pnpm typecheck`/`build` 与真跑一轮；本环只做 tools 两文件的 node 自测。
- `regress-diff` 对 `RUN_DIR` 的端到端消费留给环 3 正例（本环仅保证路径与 stdout 提示正确，T19⑥ 源码级 + T10 正则兼容已覆盖）。