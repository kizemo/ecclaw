# stage-4 · C59 环 4 · 验证与收尾（Y4，本链最后一环）

> 链：`relay-chain-20261220-090948`（tag `1220-0909`）· 环 4（`relay-04of04`）· 会话 `5e8dd4da-fa0a-4564-af14-f583ef40e74f`
> 台账校验：`docs/relay.json` `status=running` · `current_stage=4` == 本环 · `max_stages=4` ✅
> 写集：本文件 + 台账 patch（`docs/relay/c59-stage4-patch.json`，经闸门）。零产品代码改动 · 零 git 写 · 零文件删除 · 零新增依赖 · 未杀任何进程。

---

## §0 结论摘要

1. **Y4 判据：全部成立。**
   - 门禁四表 + wiring：全绿且与基线等值。
   - 全量 L1 一轮：**112 套 / 3514 断言 / 3499 PASS / 10 FAIL / 5 SKIP**，与 C58 基线逐项等值；10 红 100% 是 `aliyun-maas/qwen3.8-max` 月度额度 429（日志原文：`status=429` · `Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC` ⇒ 2026-12-27 00:00 +08:00）⇒ **非额度型红 = 0**。
   - `pnpm typecheck` RC=0 · `pnpm build` RC=0 · 宿主 MCP 工具数 **27** · 无第二个 MCP server。
   - 新增断言已在 `docs/relay/c46-gate-baseline.md` §七 / §八 逐条登记（`taobao-package.selftest.mjs` 47→70→86；`site-match.selftest.mjs` 67→67）。
   - 链尾取样：8897/8898/9223/9231/9233/9238/9249 LISTEN 全 0 · electron=0 · 夹具 node 进程=0 · 本环 attempt 闭合为 `finished` ⇒ `SPAWN_INFLIGHT none`。
   - 零 git 写 · 零文件删除 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。
2. **终态口径**：本环为末环（`RELAY_STAGE=4 == max_stages=4`）⇒ 单笔 patch 写 `stage_done=4` + `bump_current_stage=true` + `set_status=done` + `next_session_id=""`；不复制 prompt、不起下一环、不跑 supervisor；释放链锁。
3. **额度裁决（跨境传递义务，原样抄录计划 §4 Y4）**：额度型红（`aliyun-maas/qwen3.8-max` 月度额度，2026-12-27 重置）允许并标注；**非额度型红 = 0**。

---

## §1 本环动作清单（时间序）

| # | 动作 | 实测 |
|---|---|---|
| 1 | 台账 / 锁前置 | `LEDGER_STATE status=running current_stage=4 max_stages=4 stages=4 sessions=3 notes=1 sha256=66A881D5…F2D49D2E`；`LOCK_RENEWED holder=5e8dd4da… ttl_s=5400`（中途续约 1 次） |
| 2 | 跑批前置探针 | 8897/8898/9223/9233/9249 LISTEN 全 0 · electron=0 ⇒ 干净可跑 |
| 3 | 门禁四表 + 装置族三表 + typecheck/build + MCP 计数 | 见 §2（全量 L1 **之前**跑，未与 L1 并发） |
| 4 | 全量 L1（1 轮） | `node tools/run-gui-suites.cjs`（后台）→ 跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-20T01-34-04-811Z-316380`；`L1_RC=1`（有 2 个红套件，均额度型） |
| 5 | 链尾取样 + attempt 闭合 | 见 §4 |
| 6 | 台账单笔 patch + 放锁 | `docs/relay/c59-stage4-patch.json` 经闸门（DryRun → commit）→ `relay-lock.ps1 -Action release` |

---

## §2 门禁四表 / 装置族 / typecheck / build / MCP

| 表 | 命令 | 实测 | 与基线 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** | 等值 |
| capture (.cjs) | `node tools/relay-capture-encoding-selftest.cjs` | **237 / 0** | 等值 |
| capture (.ps1) | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0** | 等值（未与 L1 并发） |
| ps-decode | `node tools/ps-decode-selftest.cjs` | **35 / 0** | 等值 |
| wiring | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** | 等值 |
| fixture-guard | `node tools/fixture-guard.cjs --selftest` | **66 / 0** | 等值 |
| run-gui-suites-selftest | `node tools/run-gui-suites-selftest.cjs` | **219 / 0** | 等值 |
| regress-diff | `node tools/regress-diff-selftest.cjs` | **185 / 0** | 等值 |
| typecheck | `pnpm -s run typecheck` | **RC=0**（tsc node + web 零诊断） | 等值 |
| build | `pnpm -s run build` | **RC=0**（main / preload / renderer 三段 built） | 等值 |
| 宿主 MCP 工具数 | `resources/mcp/host-server.mjs` `name:` 字段计数 | **27** | 恒 27（铁律守住） |
| 平台包自测（本链改动面） | `taobao-package.selftest.mjs` / `site-match.selftest.mjs` | **86 / 0** 与 **67 / 0** | 与环 3 登记新基线等值 |

### 2.1 本链新增断言逐条登记（均已写入 `docs/relay/c46-gate-baseline.md`）

| # | 载体 | 旧基线（C58） | 新基线（C59） | 增量 | 增量理由 | 登记环 |
|---|---|---|---|---|---|---|
| 1 | `electron/main/platform-package/taobao-package.selftest.mjs` | 47 / 0 | **70 / 0** | +23 | Y2：douyin / 两 demo `docs` 声明与实体、loader ok、`readPackageDocFromRoots` 可读、挂载 docs 数、1688/taobao/`example.org`/localhost 不退化 | 环 2（baseline §七） |
| 2 | `electron/main/platform-package/taobao-package.selftest.mjs` | 70 / 0 | **86 / 0** | +16 | Y3：导航事件流接线 10 条源码级断言 + 6 条导航目标解析断言（1688 / douyin / taobao / hash → taobao / example.org → null / about:blank → null） | 环 3（baseline §八） |
| 3 | `electron/main/platform-package/site-match.selftest.mjs` | 67 / 0 | 67 / 0 | 0 | 匹配语义冻结，逐字节未动 | 环 2/3 |
| 4 | 全量 L1 基线 | 112 套 / 3514 / SKIP 5 | **112 套 / 3514 / SKIP 5** | 0 | 本链只向产品侧既有自测加断言（不并入 `tools/suites/` 跑批族），未新增套件 | 环 4 实测等值 |
| 5 | 门禁四表 / 装置族 | 46/237/215/35 · 12 · 66/219/185 | 等值 | 0 | 本链未改门禁断言与文件 | 环 4 复核 |

---

## §3 全量 L1 结果（对照 C58 基线）

| 判据 | 基线（C58） | 本环实测 | 结论 |
|---|---|---|---|
| 套件数 | 112 | **112** | 等值 |
| 断言总数 | 3514 | **3514**（3499 PASS + 10 FAIL + 5 SKIP） | 等值 |
| SKIP | 5 | **5** | 等值 |
| 结构判据 | ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 | **0 / 0 / 0 / 0** | 等值 |
| 有红套件数 | 2（全额度型） | **2**（全额度型） | 等值 |
| 非额度型红 | 0 | **0** | 成立 ✅ |

尾行（逐字）：
```
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===
```

### 3.1 两个红套件逐条归因（日志原文）

| 套件 | PASS/FAIL | 归因 |
|---|---|---|
| `agent-guard-e2e.cjs` | 2 / 5 | 额度型 429：`model-fetch response provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429` · `[model] … rawError=429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted. The quota will reset at 12-26 16:00:00 UTC."…}` |
| `agent-two-stage-e2e.cjs` | 3 / 5 | 同上（同形 5 条失败断言，429 原文一致） |

- 重置时点：`12-26 16:00:00 UTC` = **2026-12-27 00:00:00 +08:00**；与计划 §6 / 环 1–3 登记一致。
- `L1_RC=1` 为跑批器对 2 个红套件的退出码（非产品回归）；本环零产品改动（写集仅本文件 + 台账 patch）。

### 3.2 本链改动在 L1 中的表现（验证面）

- 环 2（平台包 docs 补齐）：L1 112 套全跑完，无新增红；`phase3m-e2e` / `phase88-e2e` 等 C58 曾红套件本轮全绿（`phase88` 抖动未复现）。
- 环 3（导航事件流接线：`browser-host.ts` / `host-service.ts` / `host-bridge.ts`）：无套件新增红；MCP 工具数仍 27。
- 断言总数 3514 与 C58 恒等（本链新增断言在 `electron/main/platform-package/*.selftest.mjs`，不属 `tools/suites/` 跑批族）。

---

## §4 链尾取样（全部门禁 / L1 结束后）

| 判据 | 实测 | 结论 |
|---|---|---|
| 端口 8897 / 8898 / 9223 / 9231 / 9233 / 9238 / 9249 LISTEN | **全 0** | 干净 |
| electron 进程 | **0** | 干净 |
| 夹具 node 进程 | **0** | 干净 |
| 本环 attempt | `SPAWN_INFLIGHT_RECORDED attempt=a-20261220-092835-0c1cf44b stage=4 state=finished pid=276500` | 已闭合 |
| inflight-check | `SPAWN_INFLIGHT none stage=4` | 无在飞 |
| 链锁 | 收尾 release ⇒ `LOCK_FREE` | 已释放 |

---

## §5 写集与红线核对

- `git status --porcelain --untracked-files=all` 删除条目（`^D` / `^ D`）计数 = **0**（零文件删除）。
- `git diff --name-only -- docs/AGENT-RELAY.md docs/RELAY-ADAPTATION.md docs/relay/` 仅 `docs/relay/c46-gate-baseline.md`（环 2/3 登记面；`docs/relay/*.ps1` 零条目）⇒ 协议与装置字节未动。
- 产品侧改动（未 commit，链内零 git 写）：
  - 环 2：`resources/platform-packages/{douyin,ecclaw-observer-demo,ecclaw-writer-demo}/manifest.json`（+6 docs 新文件）· `docs/relay/c46-gate-baseline.md` §七 · `stage-2-c59-inventory.md`
  - 环 3：`electron/main/browser-host.ts` · `electron/main/host-service.ts` · `electron/main/host-bridge.ts` · `electron/main/platform-package/taobao-package.selftest.mjs`（仅加断言）· `docs/relay/c46-gate-baseline.md` §八 · `stage-3-c59-inventory.md`
  - 环 4（本环）：仅本文件 + 台账 patch（经闸门）；零产品改动。
- 未新增依赖 · 未改 `resources/mcp/host-server.mjs` / `electron/main/mcp-bridge.ts`（无第二个 MCP server，工具数 27）· `taobao/**` 与 `1688/**` 未动。

---

## §6 已验证 / 推断 / 未验证

- **已验证**：门禁四表 + 装置族三表逐项实跑（46/237/215/35 · wiring ok/12 · 66/219/185）；全量 L1 一轮（112 / 3514 / SKIP 5 / 3499 PASS / 10 FAIL 全额度型）；typecheck/build RC=0；MCP 27；链尾端口/进程/attempt/锁全清；零删除/零 git 写/协议与脚本未动。
- **推断**：无。
- **未验证 / 移交人工（开放项）**：
  1. `git commit` / `push`（人工验收点；禁 `git add -A`）——含 C59 链未提交改动。
  2. 2026-12-27 00:00 +08:00 额度窗重置后复跑全量 L1 以翻字面 `0 FAIL` 判词。
  3. 活台账 `docs/relay.json` 需人工 move 归档以腾出下条链的起链位。
  4. 链外开放项（环 2/3 登记）：demo 两段 action id 与 1688/douyin tools 形态的能力 id 规范化；localhost 上 writer-demo 被 `ecclaw-observer-demo` 同优先级遮蔽（匹配语义冻结，仅登记）。
  5. 真实 Electron 实例导航演示（环 3 未起 GUI，纯 node 口径已覆盖接线与解析面）。
