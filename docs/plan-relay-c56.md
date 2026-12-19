# plan · C56 链：C55 开放项治本（phase106 实例泄漏根因 + 1688 docs 悬空 + 旧 matchPackages 收敛）

> 编制依据：`handoff-ecclaw-relay-c55-closeout-2026-12-19.md` §7/§8（候选 B1）· C54 治本链模式 · 基线 `docs/relay/stage-4-c55-inventory.md`
> 上一链：C55（`relay-chain-20261218-231230`，4 环全 done，Y1–Y4 全成立，commit `aa95251` 已 push）
> 计划文编号：C56 · 链号待启动器分配 · max_stages **4**

---

## 1. 目标确认（B33）

- **用户明令（逐字）**：`请直接起链，不用再等其它指示`（同一会话前文：`按 handoff §6 先做 commit+push … 再按 §8 起下一条链`）。
- **候选与环数裁决（如实记录）**：用户未逐字点名候选；按常驻授权「需要我裁决的事项你来替我决策」（`feedback_delegate_decisions`）与 handoff §8 的排序默认项，激活会话代裁决选 **B1 开放项治本链**（phase106 自带实例泄漏根因 + 1688 docs 悬空 + 旧 `matchPackages()` 收敛），环数 **4**。**非用户逐字裁决**。
- **起链前置于本节**：C55 终态台账已 move 归档到 `docs/relay/ledger-moved-2026-12-19-phase196c55chain.json` ⇒ 活台账 `docs/relay.json` 不存在 ⇒ 启动器可 bootstrap。C55 改动已在同会话 commit `aa95251` 并 push（未夹带 `README.md` / `task.md` / `resources/mcp/canvas-server.mjs`）。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
在 ecclaw 内对 C55 链登记的开放项做纯缺陷治本：① 定位并根治 phase106 自带实例泄漏（残留 electron 实例占用 9233 致恢复 URL 断言环境型假红）的根因，修在责任方而非只做事后清理；② 治本 1688 平台包的 docs 指针悬空（当前 ok=false 按 fail-closed 不挂载）使该包按既有协议契约可用；③ 收敛旧 electron/main/platform-packages.ts 的 matchPackages() 语义（仍把 sites 当域名用）与新协议实现，消除双实现分叉；④ 变更只落各环声明写集、链内零 git 写、零文件删除、零新增依赖、宿主 MCP 工具数恒 27、门禁四表旧断言全 PASS、全量 L1 的 SKIP 5 与非额度型红=0 口径不退化（额度型红允许），本链若新增套件或断言须逐条登记新基线与增量理由。
```

---

## 3. 背景与缺口（为什么是这条链）

- C55 环 4 实测：全量 L1 的 11 条红中 10 条为 `aliyun-maas/qwen3.8-max` 月度额度 429，另 1 条 `phase106-e2e` 为**环境型假红**（跑批后残留 6 个 `electron.exe`，`--user-data-dir=C:\Temp\ecclaw-verify\ph106-userdata`，主进程 pid 191464 仍 LISTEN **9233**）；定向复跑 `PASS=15 FAIL=0` 证伪，但**泄漏根因未定位未修**。
- C55 环 3 实测：`resources/platform-packages/1688/` 声明的 2 条 docs 指针（`docs/al/1688/search-results.md`、`product-detail.md`）在磁盘不存在 ⇒ 包校验 `ok=false` ⇒ 按 fail-closed **不挂载**。
- C55 环 1 实测：旧 `electron/main/platform-packages.ts` 的 `matchPackages()` 无调用点、无语义同构（把 `sites` 当域名用）；与新协议 `electron/main/platform-package/` 并存，双实现待收敛。
- 以上三项都是 C54 链验证过的「链外缺陷治本」模式，风险最低，不涉及新功能面。

---

## 4. 判据 Y1–Y4（逐环，可验证）

### Y1（环 1 · 取证与设计，零产品改动）
- 一手复现 phase106 泄漏：跑 `node tools/run-gui-suites.cjs phase106`（跑前先清 8897/8898 + electron main=0），坐实谁创建了 `ph106-userdata` 实例、谁负责回收、为何退出后残留（含端口/进程/代码路径证据）。
- 一手核 1688 包：逐条列出 manifest 声明的 docs 指针与磁盘事实、`ok=false` 判定路径。
- 一手核旧 `matchPackages()`：调用点（含零调用证据）、`sites` 语义、与新协议 `site-match.ts` 的差异表、收敛方案（保留哪一份/如何 fail-closed）。
- 产出三项修复设计 + Y2/Y3/Y4 判据草案；交付物 `docs/relay/stage-1-c56-inventory.md`；**零产品代码改动**；探针只写 `C:\Temp`。

### Y2（环 2 · phase106 实例泄漏根因治本）
- 按 Y1 坐实的责任方修复泄漏根因（套件/跑批器/宿主三者之一或组合，以证据为准）；保留「按 `--user-data-dir` 精确终止」作兜底但不作为唯一修复。
- 复现验证：连续跑 ≥2 轮 `phase106` 定向套件，每轮后 9233 LISTEN=0、ph106 实例数=0、套件 `PASS=15 FAIL=0`；跑批器自测族（run-gui-suites-selftest / fixture-guard）不退化。
- 交付物：`docs/relay/stage-2-c56-inventory.md` + 声明写集内改动。

### Y3（环 3 · 1688 docs 悬空 + 旧 matchPackages 收敛）
- 1688 包按协议契约补齐/修正 docs 指针 ⇒ 包校验 `ok=true`；正例（1688 域名）可挂载、非 1688 域名不挂载（负例同为判据）；不新增 MCP 工具（恒 27）。
- 旧 `matchPackages()` 与新协议收敛为单一真源（消除把 `sites` 当域名的语义分叉）；既有自测保持全绿，新增断言并入既有相关套件。
- 交付物：`docs/relay/stage-3-c56-inventory.md` + 包资源与声明写集内改动。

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
| 1 | `docs/relay/stage-1-c56-inventory.md` · `C:\Temp\*` 探针 | 任何产品代码 |
| 2 | `tools/run-gui-suites.cjs` · `tools/suites/phase106-e2e.cjs` · `tools/fixture-guard.cjs` · `tools/run-gui-suites-selftest.cjs` · `tools/lib/**`（仅受影响辅助） · `electron/main/**`（仅 Y1 坐实的泄漏责任文件） · `docs/relay/stage-2-c56-inventory.md` | 其它产品目录 · 门禁阈值与白名单 |
| 3 | `resources/platform-packages/1688/**` · `resources/platform-packages/taobao/**`（仅当被收敛波及） · `electron/main/platform-packages.ts` · `electron/main/platform-package/**` · `electron/main/host-service.ts` · `electron/main/host-bridge.ts`（仅接线需要） · 既有相关自测/套件（仅加断言） · `docs/relay/stage-3-c56-inventory.md` | `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 |
| 4 | `docs/relay/stage-4-c56-inventory.md` · 台账 patch（经闸门） | 一切产品代码（验证环零产品改动） |

**全局红线**：宿主 MCP 工具数**恒 27**（链内任何时刻不得变）· 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 是已否决方案 A，不提交不删不再评估）· 不删用户数据 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c5{0..5}-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）· 禁 `git add -A` / `git add .` · 禁新增依赖。

---

## 6. 环境与基线

- 分支 `main`，HEAD `aa95251`（C55 已 push）；工作区仍有未提交的 `README.md` / `task.md` 与三件链前遗留 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）—— **链内不要碰**。
- L1 基线（C55 环 4 实测）：112 套 · 断言总数 **3512** · SKIP **5** · `=== ALL: 3496 PASS / 11 FAIL / 5 SKIP ===`；其中 10 红全是 `aliyun-maas/qwen3.8-max` 月度额度 429（2026-12-27 00:00 +08:00 重置），1 红 phase106 环境型假红由定向复跑证伪。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器自带夹具子进程回收；门禁四表与全量 L1 **不可并发**。
- 额度：遇 429 用 `feedback_relay_429_recover` 配方（判 failed → prompt 头改回本阶段 → 显式 `--session-id` → 先 acquire 再 spawn）。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → 约 18 s 后 `/delete`）⇒ 链树脱离桌面会话（记忆铁律：链树不能挂桌面会话）。
