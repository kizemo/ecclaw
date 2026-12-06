# C37 环 3 · 实测对拍（真实仓判绿 + 假仓重装回归 + 长环无超时 + 全量门禁）

> 链 `relay-chain-20261206-200108` · tag `1206-2001` · 环 `relay-03of04` · 会话 `9b731921-0b7e-4585-9909-bb7b2751bb06`
> 上游：`docs/relay/stage-2-inventory.md` §6（环 3 brief）。计划真源：`docs/plan-relay-next33.md` §2 环 3。
> 本环**只测量，不改产品码/工具码**。C36 同名产物先复制为 `docs/relay/stage-3-c36-inventory.md`（两份 18801 B、sha256 `ec9869a8…b469ac`，复制时逐字相同），原件随后才被本文件覆盖。

## 1. 结论（一句话）

真实仓 guard 判绿（`action=ok checks=12`）；9/9 重装回归按预期正反判红；真实环 2 耗时 **951 s > 600 s 且链继续起环 3**（无 10 分钟超时实证，未用模拟）；门禁实测：capture `.ps1` 215/0、`.cjs` 206/0、fixture 52/0、run-gui 162/0、regress 185/0、chain-guard 46/46、typecheck/build RC0、MCP 27、9223 监听 0；**`ps-decode` 26/3（3 红全在 `findPortOwnerDetail` 的 CIM owner 视图，环境性假红族，本轮未改任何相关文件，如实记 26/3 不记 35/0）**。

## 2. 真实仓判绿 + `--json` 对拍

| 项 | 命令 | 结果 |
|---|---|---|
| 默认 | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12`，退出 **0** |
| JSON | 同工具 `--json` | `action=ok`，12 项全 `ok`；`rendered` 与 prompt 第 37 行 completionRule **逐字相等** |

`rendered` = `node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`（与 `relay-runtime.json` 的 `spawn_command` 渲染结果一致）。

## 3. 假仓重装回归（`C:/Temp/c37-stage3-reinstall/run-regression.cjs`）

`REGRESSION_SUMMARY failures=0 cases=9`，逐例：

| 用例 | 退出 | 判定码 |
|---|---|---|
| real_supervisor | 0 | ok |
| bare_driver（旧裸驱动覆盖） | 1 | `spawn_command_not_supervisor detail=no_double_dash` |
| restored_supervisor（恢复） | 0 | ok |
| supervisor_600000（注入回归） | 1 | `supervisor_timeout_regression detail=source_600000` |
| prompt_no_marker | 1 | `prompt_command_missing` |
| prompt_altered | 1 | `render_mismatch` |
| descriptor_missing | 1 | `descriptor_unreadable` |
| descriptor_bad_json | 1 | `descriptor_invalid_json` |
| usage_error（`--bogus`） | 2 | `usage_error` |

装置说明：假材料全在 `C:/Temp/c37-stage3-reinstall/`（含 `lib/ps-decode.cjs` 副本，供 supervisor 副本 `require`）；仓内零写入。

## 4. 真实环耗时（默认无超时的锚点 · 已成立）

| 环 | 驱动起点 | finished_at | 实测 | 链是否继续 |
|---|---|---|---|---|
| 环 1 | 20:01:09 | 20:07:04 | ≈355 s（<600） | 是 |
| 环 2 | 20:08:58 | 20:24:49 | **≈951 s（>600）** | **是（环 3 已在跑）** |

⇒ 至少一环 **>600 s 且下一环照常启动**，10 分钟隐式上限不存在的结论由**真实环**成立；未用模拟驱动补证。

## 5. 门禁实测（本环亲跑）

| 套件/命令 | 结果 | 备注 |
|---|---|---|
| `node tools/relay-capture-encoding-selftest.cjs` | **PASS 206 / FAIL 0** | 含 E13 + 嵌套 PS 自测 |
| `pwsh … tools/relay-capture-encoding-selftest.ps1` | **PASS 215 / FAIL 0** | 含 N1 |
| `node tools/fixture-guard.cjs --selftest` | **52 / 0** | |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 162 / FAIL 0** | 首跑 `EEXIST` 陈旧临时目录，重跑绿（非代码回归） |
| `node tools/regress-diff-selftest.cjs` | **185 / 0** | |
| `node tools/relay-chain-guard.cjs --selftest` | **46/46** | |
| `pnpm typecheck` | RC **0** | |
| `pnpm build` | RC **0** | 246 ms |
| `node tools/ps-decode-selftest.cjs` | **PASS 26 / FAIL 3** | 3 红全在 `findPortOwnerDetail` CIM owner 视图；两跑同形；环境性假红族，本轮未触碰相关文件；**不以 35/0 上报** |
| MCP 工具数 | **27** | `resources/mcp/host-server.mjs` 计 `name:` 27 |
| 9223 监听 | **0** | |

日志：`C:/Temp/c37-stage3-verify-ps.log`、`c37-stage3-verify-rungui2.log`、`c37-stage3-typecheck.log`、`c37-stage3-build.log`（不删）。

## 6. 写集核对

本环实际写入：`docs/relay/stage-3-inventory.md` · `docs/relay/stage-3-c36-inventory.md` · `docs/relay/c37-stage3-append.json` · `docs/relay/c37-stage3-done.json` · `docs/relay/next-relay-prompt.txt`（+ `C:/Temp` 临时件）。**未触碰** descriptor、`tools/relay-supervisor.cjs`、`tools/relay-lock-recover.cjs`、`docs/relay/*.ps1`、`AGENTS.md`、`CLAUDE.md`、产品码；零新增依赖。

## 7. 诚实清单

- `ps-decode` **未达基线 35/0**：实测 26/3，3 红为 `findPortOwnerDetail` 的 CIM 环境假红（与 C35 记录的 CIM 间歇同族），未归因到本轮改动，也未修（`.ps1` 禁止触碰）。
- 未跑全量 L1：基线沿用 **C23 = 3202 PASS / 0 FAIL / 4 SKIP（107 套）**，本链不宣称无回归。
- 未做任何 git 写（commit/push/tag 属人工验收点）；未起第二条链；未碰 9223 / 8898。
- 未改门禁阈值与白名单。

## 8. 环 4 brief（末环）

必做：回写两笔台账（append_stage 4 + stage_done 4）→ 本轮 `current_stage` 越界即 `status=done`（不得自行加长 max_stages）→ 链收官文档（`docs/relay/stage-4-inventory.md`）→ 放锁 → 不起下一环。仍需复核：环 3 证据可引用本文件，不重跑全量门禁；不跑全量 L1；不做 git 写。

## 9. QUOTA RULING（逐字，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---
产物落盘墙钟：2026-12-06T20:30+08:00 之后（见 mtime）。