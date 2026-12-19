# plan · C57 链：链外技术债治本（跑批器 taskkill 噪音 + host-events 指纹校验 O(files) 成本 + 残留 sidecar 取证）

> 编制依据：`docs/relay/stage-4-c56-inventory.md` §6-4（taskkill 噪音观察项）· `docs/relay/stage-5-c54-inventory.md` §7 开放项 5/6（O(files) 指纹校验成本 · 残留 sidecar 观察项）· C56 治本链模式
> 上一链：C56（`relay-chain-20261219-094739`，4 环全 done，Y1–Y4 全成立，commit `e52b30b` 已 push）
> 计划文编号：C57 · 链号待启动器分配 · max_stages **4**

---

## 1. 目标确认（B33）

- **用户明令（逐字）**：`启动下一条链`（同一会话前文：`push` 已执行 ⇒ HEAD `e52b30b` == origin/main；`docs/relay.json` 已 move 归档到 `docs/relay/ledger-moved-2026-12-19-phase197c56chain.json`）。
- **候选与环数裁决（如实记录）**：用户未逐字点名候选；B33 确认轮（单轮）超时自动选中 **A 链外缺陷治本链**（4 环）。**非用户逐字裁决**，按常驻授权（`feedback_delegate_decisions`）与 C54/C56 治本链先例执行。
- **起链前置于本节**：C56 终态台账已 move 归档（sha256 `829fd0ecf6b198e7eec972d3fdc8a9cdbfc1729ee6b265decc63dcf30ad068f4` 前后不变）⇒ 活台账不存在 ⇒ 启动器可 bootstrap。当前交互会话模型 `DeepSeek-Flash`（provider `MiniMax`，`d62a63c5`）⇒ 按四处同步铁律把 `docs/relay/relay-runtime.json` 的 `spawn_command` `-Model` 令牌同步为 `DeepSeek-Flash`（并追加 `model_sync_2026_12_19_deepseek_flash` note）。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
在 ecclaw 内治理三条链外技术债/观察项，修在责任方且不改口径：① 消除跑批器 stdout 残留的 taskkill 噪音（错误: 没有找到进程 "88688"。，C56 环 4 登记的良性噪音观察项），使跑批器回收时序不再打印该行且回收语义不变；② 治本 electron/main/host-events.ts 聚合索引 O(files) 指纹校验成本（C54 §7 开放项 5：4 倍文件条数口径增长 7.01×），在不改任何过滤/汇总结果逐字节口径的前提下降低该成本并实测对比；③ 对 C54 §7 开放项 6 残留 claude-sidecar 进程做一手取证与安全判定（是否为桌面会话进程/是否可安全治理），只登记结论不杀无关进程；④ 变更只落各环声明写集、链内零 git 写、零文件删除、零新增依赖、宿主 MCP 工具数恒 27、门禁四表旧断言全 PASS、全量 L1 的 SKIP 5 与非额度型红=0 口径不退化（额度型红允许），本链若新增套件或断言须逐条登记新基线与增量理由。
```

---

## 3. 背景与缺口（为什么是这条链）

- C56 环 4 实测（`docs/relay/stage-4-c56-inventory.md` §3.4 / §6-4）：全量跑批 stdout 出现一行 `错误: 没有找到进程 "88688"。`（出现于 `phase3p-e2e.cjs` 之后；pid 在 taskkill 触发前已自然退出）⇒ 跑批器回收时序的良性噪音，未判红、未修。代码落点候选：`tools/lib/launch-sandbox-instance.cjs` 的 `execFileSync('taskkill.exe', ...)` 调用点（`windowsHide: true` 但未约束 stderr 捕获/透传行为，待 Y1 一手坐实）。
- C54 §7 开放项 5（`docs/relay/stage-5-c54-inventory.md`）：`host-events.ts` 聚合索引的 `ensureDiskIndex()` 每次核对按文件 `statSync`（O(files) 指纹校验）；4 倍**文件条数**口径下优化侧增长 7.01×（4 倍事件数据量口径 0.65× 已达标）。判据采事件数据量口径 ⇒ 该项登记为链外优化项。
- C54 §7 开放项 6：上一链驻留若干 `claude-sidecar` 进程（不占端口、不是夹具、不持锁）⇒ 链外观察项，未判定是否属桌面会话进程、能否安全治理。
- 三项都不涉及新功能面，风险低，延续 C54/C56「链外缺陷治本」模式。

---

## 4. 判据 Y1–Y4（逐环，可验证）

### Y1（环 1 · 取证与设计，零产品改动）
- 一手坐实 taskkill 噪音来源：复现或源码路径证明哪一行/哪个调用点打印 `错误: 没有找到进程`（stdout vs stderr、Node/PowerShell 何者打印、为何 catch 未静默），给出最小修法与回归验证方式（不改变回收语义与退出码）。
- 一手核 `host-events.ts` 指纹校验成本：说明 `ensureDiskIndex()` / `indexMatchesDisk()` 的 O(files) 来源、给出可行优化方案（如减少每轮 stat 次数/按目录 mtime 粗判/其它不改变「指纹对不上就重建、重建失败回落全盘扫描」语义的方案）及「结果逐字节等值」验证方法；说明预期改进口径与判据。
- 一手取证残留 `claude-sidecar` 进程（进程清单 + 父进程链 + 命令行），判定是否属桌面会话/链残留、是否可安全治理；**只登记结论，不杀任何进程**。
- 产出三项修复/判定设计 + Y2/Y3/Y4 判据草案；交付物 `docs/relay/stage-1-c57-inventory.md`；**零产品代码改动**；探针只写 `C:\Temp`。

### Y2（环 2 · 跑批器 taskkill 噪音治本）
- 按 Y1 坐实的责任方修复（写集内）；保留回收语义（按 pid 连进程树终止、已退出时静默、失败仍按 C56 口径不静默吞危险错误）。
- 验证：相关自测族（run-gui-suites-selftest / fixture-guard）不退化；新增断言并入既有自测套件并登记新基线与增量理由；复现路径下不再打印该噪音行。
- 交付物：`docs/relay/stage-2-c57-inventory.md` + 声明写集内改动。

### Y3（环 3 · host-events O(files) 指纹校验成本治本 + sidecar 判定落纸）
- 优化 `electron/main/host-events.ts` 索引指纹校验成本；**不改变**任何过滤/汇总/replay 结果（Y1 设计的等值验证逐条通过：同输入优化前后输出逐字节相同）；索引失效/形态异常仍回落原全盘扫描。
- 实测对比：优化前后同一数据集的指纹校验/汇总耗时；4 倍文件条数口径增长倍数应显著低于 7.01×（或给出实测值与合理解释）；既有自测全绿，新增断言并入既有相关自测并登记基线。
- 残留 sidecar 判定结论写入产物（只登记，不杀进程）。
- 交付物：`docs/relay/stage-3-c57-inventory.md` + 声明写集内改动。

### Y4（环 4 · 验证与收尾，零产品改动）
- 门禁四表旧断言全 PASS（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）；本链新增或改动断言逐条登记（表 + 增量理由）。
- 全量 L1：套件/断言口径不退化（基线 112 套 / 3512 / SKIP 5），**非额度型红 = 0**；额度型红（`aliyun-maas/qwen3.8-max` 月度额度）允许并标注；新增套件/断言逐条登记新基线。
- `pnpm typecheck` RC=0 · `pnpm build` RC=0；宿主 MCP 工具数恒 27。
- 链尾取样：inflight-check 全 none · 8897/8898 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 9233 LISTEN=0 · 锁 LOCK_FREE。
- **零 git 写**（无 commit/push/tag/stash/checkout）· **零文件删除** · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。

---

## 5. 写集（各环只允许写自己的）

| 环 | 可写 | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c57-inventory.md` · `C:\Temp\*` 探针 | 任何产品代码 |
| 2 | `tools/lib/launch-sandbox-instance.cjs` · `tools/run-gui-suites.cjs`（仅 Y1 坐实的噪音责任点）· `tools/run-gui-suites-selftest.cjs` · `tools/fixture-guard.cjs` · `docs/relay/stage-2-c57-inventory.md` | 其它产品目录 · 门禁阈值与白名单 |
| 3 | `electron/main/host-events.ts` · 既有相关自测/套件（仅加断言）· `docs/relay/stage-3-c57-inventory.md` | `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 |
| 4 | `docs/relay/stage-4-c57-inventory.md` · 台账 patch（经闸门） | 一切产品代码（验证环零产品改动） |

**全局红线**：宿主 MCP 工具数**恒 27**（链内任何时刻不得变）· 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 是已否决方案 A，不提交不删不再评估）· 不删用户数据 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c5{0..6}-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）· 禁 `git add -A` / `git add .` · 禁新增依赖 · 不杀无关进程。

---

## 6. 环境与基线

- 分支 `main`，HEAD `e52b30b`（origin/main 同）；工作区仍有未提交的 `README.md` / `task.md`、三件链前遗留 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）以及 c52/c53 历史遗留 untracked —— **链内不要碰**。
- L1 基线（C56 环 4 实测）：112 套 · 断言总数 **3512** · SKIP **5** · `=== ALL: 3497 PASS / 10 FAIL / 5 SKIP ===`；10 红全是 `aliyun-maas/qwen3.8-max` 月度额度 429（2026-12-27 00:00 +08:00 重置）。
- 门禁基线：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` · fixture-guard 52/0 · run-gui-suites-selftest 173/0 · regress-diff 185/0 · 产品侧零依赖自测（刻意不并入 L1）：site-match 67 · taobao-package 47。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器自带夹具子进程回收；门禁四表与全量 L1 **不可并发**。
- 模型：当前交互会话 = `DeepSeek-Flash`（provider `MiniMax`）⇒ 起环命令带 `-Model DeepSeek-Flash`（已同步 `relay-runtime.json`）。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → ~20 s 后 `/delete`）⇒ 链树脱离桌面会话（记忆铁律：链树不能挂桌面会话）。
