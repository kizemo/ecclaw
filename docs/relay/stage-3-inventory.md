# Stage 3 · C10 验证与门禁（全量 L1） [1130-1048]

> 链：relay-chain-20261130-104811 · link relay-03of04 · 基线 run185b = 3116 PASS / 0 FAIL / 4 SKIP（107 套）
> 依据：`docs/relay/stage-1-inventory.md`（J1-J9）· `docs/relay/stage-2-inventory.md`（6 文件改动清单）

## 0. 结论摘要（先结论后细节）

1. **门禁三项全绿**：`pnpm typecheck` RC=0；`pnpm build` 成功（`out/renderer/browser-detached.html` 3.99 kB + js 14.82 kB + css 8.28 kB）；全量 L1 = **3148 PASS / 0 FAIL / 5 SKIP（107 套）**。
2. **对拍基线 run185b（3116 / 0 / 4）**：**+32 PASS / +1 SKIP / 0 FAIL**；107 套逐套对拍**唯一差异 = `phase95-e2e.cjs`（471 → 503，SKIP 1 → 2）**，其余 106 套逐字一致。
3. **净增全部是 C10 新断言**：C10 静态 22 条 + 动态 10 条 = 32 条全过；+1 SKIP = R2 动态进程观察（U4 口径 SKIP-with-reason，静态接线断言已覆盖）。
4. **零新增红，无需归因**（无真 bug / 无断言脆弱 / 无多实例假红 / 无缺夹具迹象）。
5. **C10 动态 R6 实测通过**：分离窗 Ctrl+F 开条 → 焦点在输入框 → 1/4 → 2/4 → 无结果 0/0 染红 → Esc 收条 → 并回 embedded 恢复。

## 1. 环境纪律（跑前）

- 夹具 8897 / 8898 已起（`fixture-writer.cjs` pid 217420；`fixture-server.cjs` pid 206492；日志 `C:/Temp/ecclaw-verify/fixture-*-run186.log`）。
- 跑批期间无第二个 ecclaw 实例（跑前 `Get-Process electron` 为空，实例全部由跑批器自起自停）。
- 跑法：`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`（独立虚拟桌面，不抢前台）。

## 2. 门禁三项

| 项 | 命令 | 结果 |
|---|---|---|
| 类型 | `pnpm typecheck` | **RC=0**（tsc node + web 两份 tsconfig，0 error） |
| 构建 | `pnpm build` | **成功**（主进程 657.34 kB；preload 12.49 kB + browser-tab 0.60 kB；`browser-detached.html` 3.99 kB / js 14.82 kB / css 8.28 kB） |
| 回归 | `ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs` | **3148 / 0 / 5（107 套）**，rc=0 |

证据：`C:/Temp/ecclaw-verify/gui-summary.txt`（本轮）；基线副本 `gui-summary-run185b.txt`；套件日志 `gui-phase95-e2e.log`。

## 3. 逐套差分（vs run185b）

107 套逐行对拍，**唯一差异**：

| 套件 | run185b 基线 | 本轮 | 归因 |
|---|---|---|---|
| `phase95-e2e.cjs` | 471 / 0 / 1 | **503 / 0 / 2** | **C10 断言域**：静态 22 条 + 动态 10 条 = +32 PASS 全过；+1 SKIP = R2 动态进程观察（U4） |
| 其余 106 套 | — | **逐字一致** | 无差异 |

`rc=1` 套件（login-state / phase64 / phase65 / phase66 / poll-subscribe / whitelist）与基线**同形同名**（依赖真实 profile 常驻），runner 未计红，非本轮引入。

## 4. C10 断言明细（`gui-phase95-e2e.log`）

- 静态（22 PASS）：DOM 顺序在 nav-bar 与 wb-page 之间、6 个 testid、缺省 hidden、120ms 防抖、IME+compositionend、复用 `host:find-*` 零 IPC 改动、stepFind 快路径+自愈、键位族、0/0 红字、hidden 样式优先级、n/m 文案、切页/模式收条；R2 静态 4 条（主窗 close 接线、destroy 绕过 merge、before-quit 兜底、分离窗自身 close merge 语义未改）；J5 2 条（detached 守卫、模式变化收条）。
- 动态 R6（10 PASS）：分离窗 CDP 就绪 → 条缺省隐藏 → Ctrl+F 开条 → 焦点入输入框 → 防抖计 1/4 → 下一个 2/4 → 无结果 0/0 → 染红（is-empty）→ Esc 收条 → 并回 embedded。
- R2 动态（1 SKIP）：主窗关闭 ⇒ 进程干净退出需 OS 级 PID 观察且会终止共享实例，按 U4 SKIP-with-reason；静态接线已覆盖。

## 5. 结论

Stage 3 门禁通过：**全量 L1 零新增红**，产品码与断言保持 Stage 2 交付状态（本环未改产品码、未改套件）。C10 的 R6 与 R2 静态接线均已实证；R2 动态进程观察保留为已知 SKIP。链可进 Stage 4 收尾。