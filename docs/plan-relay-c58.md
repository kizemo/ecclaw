# plan · C58 链：两条链外缺陷治本（夹具/宿主日归档同名副作用 + 跑批器 preflight 端口归属）

> 编制依据：`docs/relay/stage-4-c53-inventory.md` §10 开放项 #2（夹具与宿主日归档同名副作用，属链外设计项）与 #3（`tools/run-gui-suites.cjs` preflight 端口归属缺陷，C53 时因不在写集「只报告不修」）
> 上一链：C57（`relay-chain-20261219-172350`，4 环全 done，Y1–Y4 全成立，commit `50b3c57` + `f0b6613` 已 push，台账已 move 归档）
> 计划文编号：C58 · 链号待启动器分配 · max_stages **4**

---

## 1. 目标确认（B33）

- **用户明令（逐字）**：`当前已经更改了另外的token plan，请起链`（本项目会话内，2026-12-19；前文已完成 C57 收官人工项：commit/push、台账 move 归档、sidecar 观察）。
- **候选与环数裁决（如实记录）**：用户未逐字点名候选；按常驻授权（`feedback_delegate_decisions`）沿用 C55/C56/C57 先例，激活会话代裁候选 A（两条链外缺陷治本，4 环）。**非用户逐字裁决**。
- **起链前置已完成**：C57 终态台账已 move 归档为 `docs/relay/ledger-moved-2026-12-19-phase198c57chain.json`（sha256 `bce3e2f4…a1a6ab6` 不变）⇒ 活台账不存在 ⇒ 启动器可 bootstrap。当前交互会话 = `DeepSeek-Flash`（provider `MiniMax M-Plan`，providerId `dbe517a4-0796-471e-be83-d7c9e2805eba`，配额为周额度）⇒ `docs/relay/relay-runtime.json` 的 spawn_command `-Model DeepSeek-Flash` 已一致，无需改。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
TARGET_C58=在 ecclaw 内治理两条链外缺陷，修在责任方且不改口径：① 治本夹具与宿主日归档同名副作用（夹具写 events-<day>.jsonl.gz 与宿主按日归档同名，须产品侧口径：宿主归档命名或夹具目录隔离，使夹具播种不再可能覆盖宿主真实归档，且宿主 listLogFiles 等既有读取口径不退化）；② 治本 tools/run-gui-suites.cjs preflight 端口归属缺陷（8897/8898 被别的属主占住时 fail-closed 且不写 gui-summary.txt，须先查端口属主并给足端口就绪超时预算（实测夹具就绪需 26–66 s），使 abort 前留下 gui-summary.txt 与属主信息，正常跑批口径不变）；③ 变更只落各环声明写集、链内零 git 写、零文件删除、零新增依赖、宿主 MCP 工具数恒 27、门禁四表旧断言全 PASS、全量 L1 的 SKIP 5 与非额度型红=0 口径不退化（额度型红允许），本链若新增套件或断言须逐条登记新基线与增量理由。
```

---

## 3. 背景与缺口

- C54 已把夹具落盘名改为 `events-DAY.99.jsonl.gz`（宿主 `LOG_FILE_RE` 支持的分片名）以避开 `compressOldLogs` 同名冲突；但 C53 §10-#2 仍登记：夹具写 `events-<day>.jsonl.gz` 与宿主按日归档同名（宿主 `listLogFiles()` 只认该命名）⇒ 播种可能覆盖该日宿主归档；C54 的 `.99` 分片只是缓解，需环 1 一手取证确认残留面与根治设计（宿主归档命名 / 夹具目录隔离 / 其它不破读取口径方案）。
- C53 §10-#3：跑批器在 8897/8898 被别的属主（如残留 fixture-writer）占住时 fail-closed 且不写 `gui-summary.txt`（2026-12-18 当日四轮 abort）；端口就绪预算不足（实测夹具就绪需 26 s / 66 s）。C53 时 `tools/run-gui-suites.cjs` 不在写集 ⇒ 只报告不修。
- 两项均为链外纯缺陷治本，无新功能面，风险低，延续 C54/C56/C57 治本链模式。

---

## 4. 判据 Y1–Y4（逐环可验证）

### Y1（环 1 · 取证与设计，零产品改动）
- 一手核夹具落盘命名与宿主归档/读取路径（`tools/lib/p3m-fixture.cjs` · `tools/fixture-guard.cjs` · `electron/main/host-events.ts` `listLogFiles`/`compressOldLogs`/`sweepDisk` 等）：确认 `.99` 分片是否仍会覆盖/串味宿主归档，给出不破口径的最小治本方案与回归验证方式。
- 一手核 `tools/run-gui-suites.cjs` preflight 端口检测、属主判定、超时预算、`gui-summary.txt` 写入时序与 abort 分支：坐实缺陷与最小修法。
- 产出 Y2/Y3/Y4 判据草案 + 写集；交付物 `docs/relay/stage-1-c58-inventory.md`；零产品代码改动；探针只写 `C:\Temp`。

### Y2（环 2 · 夹具/宿主日归档同名副作用治本）
- 按 Y1 方案在声明写集内修复；夹具播种不得覆盖宿主真实归档文件，宿主既有读取/汇总/replay 输出口径与索引快路径语义不变。
- 验证：相关自测/既有套件全绿；新增断言并入既有相关自测并逐条登记新基线与增量理由；探针证明修复前后口径等值。
- 交付物：`docs/relay/stage-2-c58-inventory.md` + 写集内改动。

### Y3（环 3 · 跑批器 preflight 端口归属缺陷治本）
- 按 Y1 方案修复 `tools/run-gui-suites.cjs`：preflight 查端口属主、端口就绪超时预算充足（覆盖实测 26–66 s）、abort 路径仍留下 `gui-summary.txt` 与属主信息；正常跑批与回收语义不变。
- 验证：相关自测族（run-gui-suites-selftest 等）不退化；新增断言并入既有自测并登记新基线与增量理由；探针复现旧/新行为。
- 交付物：`docs/relay/stage-3-c58-inventory.md` + 写集内改动。

### Y4（环 4 · 验证与收尾，零产品改动）
- 门禁四表旧断言全 PASS（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）；装置族 fixture-guard / run-gui-suites-selftest（新基线）/ regress-diff 登记。
- 全量 L1：套件/断言口径不退化（基线 112 套 / 3514 / SKIP 5），**非额度型红 = 0**；额度型红（`aliyun-maas/qwen3.8-max` 月度额度，2026-12-27 重置）允许并标注；新增断言逐条登记新基线。
- `pnpm typecheck` RC=0 · `pnpm build` RC=0；宿主 MCP 工具数恒 27。
- 链尾取样：inflight-check 全 none · 8897/8898/9233 等 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
- **零 git 写** · **零文件删除** · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。

---

## 5. 写集（各环只允许写自己的）

| 环 | 可写 | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c58-inventory.md` · `C:\Temp\*` 探针 | 任何产品代码 |
| 2 | 环 1 坐实的夹具/宿主归档相关文件（预计 `tools/lib/p3m-fixture.cjs` · `tools/fixture-guard.cjs` · `electron/main/host-events.ts` 或既有相关自测，以环 1 设计为准，环 2 台账须显式列入）· `docs/relay/stage-2-c58-inventory.md` | 其它产品目录 · 门禁阈值与白名单 |
| 3 | `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` · 既有相关自测（仅加断言）· `docs/relay/stage-3-c58-inventory.md` | `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 |
| 4 | `docs/relay/stage-4-c58-inventory.md` · 台账 patch（经闸门） | 一切产品代码（验证环零产品改动） |

**全局红线**：宿主 MCP 工具数**恒 27** · 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 已否决方案 A，不提交不删不再评估）· 不删用户数据 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c5{0..7}-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）· 禁 `git add -A` / `git add .` · 禁新增依赖 · 不杀无关进程 · 链自有产物一律用链专属名 `stage-N-c58-inventory.md`。

---

## 6. 环境与基线

- 分支 `main`，HEAD `f0b6613`（origin/main 同）；工作区仅有链前既有 `README.md` / `task.md` 改动与历史 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` · c52/c53 历史遗留）⇒ **链内不要碰**。
- L1 基线（C57 环 4 实测）：112 套 · 断言总数 **3514** · SKIP **5** · 3499 PASS / 10 FAIL；10 红全是 `aliyun-maas/qwen3.8-max` 月度额度 429（2026-12-27 00:00 +08:00 重置）。
- 门禁基线：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` · fixture-guard 52/0 · run-gui-suites-selftest 183/0 · regress-diff 185/0 · typecheck/build RC=0 · MCP 27。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器自带夹具子进程回收；门禁四表与全量 L1 **不可并发**。
- 模型：当前交互会话 = `DeepSeek-Flash`（provider `MiniMax M-Plan`，周额度）⇒ `relay-runtime.json` spawn_command `-Model DeepSeek-Flash` 已一致。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → ~15 s 后 `/delete`）⇒ 链树脱离桌面会话。
