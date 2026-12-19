# stage 4 · C56 链 · 验证与收尾（Y4）

> 环：`relay-04of04`（**本链最后一环**）· 会话 `3d8e0301-8516-48e1-86e3-089bf71032c5` · 链 `relay-chain-20261219-094739`（tag `1219-0947`）
> 计划文：`docs/plan-relay-c56.md` §4 Y4 · 上游：`docs/relay/stage-3-c56-inventory.md`（Y3）
> 交付物：本文件 + 台账 patch（`docs/relay/c56-stage4-patch.json`，经闸门 `docs/relay/relay-ledger.ps1`）
> 口径三档：**已验证**（本环一手跑出，带命令与数字）/ **推断** / **未验证**
> 纪律：零 git 写 · 零文件删除 · 宿主 MCP 工具数恒 27 · **本环零产品代码改动**

---

## §0 结论摘要

1. **Y4 成立**（逐条见 §4）：全量 L1 **112 套 / 断言总数 3512 / SKIP 5** 与 C53 / C54 / C55 基线**逐项等值**；
   **非额度型红 = 0** —— 10 条红 100% 是 provider 月度额度型 429。
2. **上一链的 phase106 环境型假红已消失**：`phase106-e2e.cjs: PASS=15 FAIL=0`（C55 同一条套件为 14/1）⇒
   环 2 的泄漏治本在全量跑批中生效（红 11 → 10，PASS 3496 → 3497，**断言总数恒 3512**）。
3. 门禁四表**全绿**：guard **46/46** · capture .cjs **237/0** · capture .ps1 **215/0** · ps-decode **35/0** ·
   wiring `action=ok checks=12`；跑批装置族三表 **fixture-guard 52/0** · **run-gui-suites-selftest 173/0** · **regress-diff 185/0**。
4. `pnpm typecheck` **RC=0**（零诊断）· `pnpm build` **RC=0**（main 138ms / preload 50ms / renderer 790ms）。
5. 宿主 MCP 工具面 **27**（未变，红线守住）；第二个 MCP server 未新增。
6. 链尾取样全绿：8897 / 8898 / 9233 / 9243 / 9223 / 9231 / 9238 / 9245 / 9246 / 9247 **LISTEN 全 0** ·
   **electron main = 0** · **夹具进程 = 0** · 本环 attempt 闭合 · 锁 **LOCK_FREE**。
7. 收尾口径：`current_stage` 由 4 递进到 **5 > max_stages 4** ⇒ **完成信号**（不是故障）⇒ `status=done`。
8. **零 git 写 / 零文件删除 / 零产品改动**：本环只跑命令 + 写本产物与台账 patch；
   `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1` **未出现在 `git status` 里 ⇒ 字节未动**。
9. **工具调用预算**：本环 **38 次**（预算 40）⇒ **收敛，未超预算** ⇒ 环 3 登记的「若环 4 也超 40 则链必须 blocked」**未触发**。

---

## §1 本环实际动作清单（时间序）

| # | 动作 | 命令 / 实测 |
|---|---|---|
| 1 | 台账前置校验 | `relay-ledger.ps1 -Action status` → `status=running current_stage=4 max_stages=4 stages=4 sessions=3 sha256=5BD6B8DD…0065F` |
| 2 | 锁核对 + 续心跳 | `relay-lock.ps1 -Action status` → `LOCK_STATE state=LIVE holder=3d8e0301…`（持有者 = 本环）· `-Action renew` → `LOCK_RENEWED ttl_s=5400` |
| 3 | 跑批前置环境清理 | 探针：`8897 LISTEN=1`（**残留夹具** `tools/fixtures/fixture-writer.cjs` pid 276940）· 8898/9233/9243 = 0 · electron = 0 ⇒ 精确终止该 pid（**只杀进程，不动文件**）⇒ 复探四口全 0 · electron = 0 |
| 4 | 宿主 MCP 工具面计数 | `resources/mcp/host-server.mjs` 内 `name: '…'` 条目 = **27** |
| 5 | **全量 L1 一轮** | `node tools/run-gui-suites.cjs` ⇒ 跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-19T02-44-19-030Z-270756` · 跑批器退出码 **1**（口径：0 干净 / 1 有红 / 2 崩溃 / 3 并发锁 ⇒ **预期值**） |
| 6 | 门禁四表 + wiring | 见 §4 表 |
| 7 | 跑批装置族三表 | 见 §4 表（**逐张单独跑，不与全量 L1 并发** —— C55 §3.4 并发假红教训） |
| 8 | `pnpm typecheck` / `pnpm build` | 见 §4 表 |
| 9 | 链尾取样 | 见 §5.1 |
| 10 | 台账收尾 | patch `docs/relay/c56-stage4-patch.json`（`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` + `notes_append` + `ledger_docs_append`） |
| 11 | attempt 闭合 + 放锁 | `relay-lock.ps1 -Action inflight-record -SessionId 3d8e0301… -State finished` ⇒ `-Action inflight-check -Stage 4` ⇒ `-Action release` |

---

## §2 变更清单（本环实际写入）

| 文件 | 状态 | 说明 |
|---|---|---|
| `docs/relay/stage-4-c56-inventory.md` | 新增 | 本产物 |
| `docs/relay/c56-stage4-patch.json` | 新增 | 台账 patch（经闸门校验后提交） |
| `docs/relay.json` | 改（**仅由闸门写**） | 台账本体：本环 stage 4 → done · `current_stage` 4 → 5 · `status` → done · `next_session_id` 置空 · notes / ledger_docs 各追加一条 |

> **本环零产品代码改动**：写集 = 台账 stage 4 条目 `docs/relay/stage-4-c56-inventory.md`（+ 台账 patch）。
> 跑批产物全部落 `C:\Temp\ecclaw-verify\`，构建产物落 `out/`（构建目录），**均不在仓内写集内**。
> `git status --porcelain --untracked-files=all` 中**没有** `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` /
> `docs/relay/*.ps1` ⇒ 三个协议文件**字节未动**。

---

## §3 Y4-1 · 全量 L1（1 轮）

### 3.1 结果（跑批器尾行 + summary 复核）

| 判据 | 基线（C53 / C54 / C55） | 本环实测 | 结论 |
|---|---|---|---|
| 套件数 | 112 | **112**（`gui-summary.txt` 内 `PASS=` 行计数 = 112） | 等值 |
| 断言总数 | 3512 | **3512**（3497 PASS + 10 FAIL + 5 SKIP） | 等值 |
| SKIP | 5 | **5** | 等值 |
| 结构判据 | ZERO 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 | **0 / 0 / 0 / 0** | 等值 |
| 有红套件数 | 3（C55） | **2** | phase106 环境型假红已消失 |
| PASS / FAIL 分布 | 3496 / 11 | **3497 / 10** | 同一断言由红转绿，总数不变 |

尾行（逐字）：
```
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 0 个套件 rc≠0 但不计红 ===
=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===
=== ALL: 3497 PASS / 10 FAIL / 5 SKIP（2 个套件有红）===
```

跑批器**自回收**（环 2 的治本在本轮全程生效，逐字）：
```
自带实例回收 端口=9249：pid=41528 · 杀掉=无 · 仍存活=否 · 套件 phase189-e2e.cjs 跑完
自带实例回收 端口=9238：pid=55408 · 杀掉=无 · 仍存活=否 · 跑批结束
自带实例回收 端口=9238：pid=142964 · 杀掉=无 · 仍存活=否 · 跑批结束
夹具回收 8897：action=reclaimed pid=270740 · 已精确终止匹配的夹具属主（pid=270740）· 端口已释放
夹具回收 8898：action=reclaimed pid=293600 · 已精确终止匹配的夹具属主（pid=293600）· 端口已释放
夹具回收完成（跑批结束）
```
⇒ **跑批结束后 8897 / 8898 / 9233 / 9243 全 0**（§5.1 复探同值），**泄漏未复发**。

### 3.2 10 条红逐条归因 ⇒ **非额度型红 = 0**

| 套件 | PASS/FAIL | 失败断言 | 归因 |
|---|---|---|---|
| `agent-guard-e2e.cjs` | 2 / 5 | 确认卡片出现（`cardSeen=null`）· 卡片文案含目标选择器（`cardText=null`）· 「允许」被点到（`approved=false`）· agent 子进程正常退出（`exitCode=TIMEOUT`）· 页面真被点了（`before=0 after=0`） | **额度型 429** |
| `agent-two-stage-e2e.cjs` | 3 / 5 | 同上五条（同形） | **额度型 429** |

**额度型 429 原文**（逐字取自本轮 `gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log`）：
```
[provider-transport-fetch][model-fetch] response provider=aliyun-maas api=anthropic-messages model=qwen3.8-max status=429 elapsedMs=442
[agent/embedded] embedded run agent end: … isError=true model=qwen3.8-max provider=aliyun-maas
  error=⚠️ The AI service needs a short break. Please try again in a few minutes.
  rawError=429: {"code":"Thrott…uota","message":"Your token-plan 1-month quota has been exhausted.
  The quota will reset at 12-26 16:00:00 UTC.","request_id":"c5f7331e-d6bc-95c9-8563-914fed91fe32"}
[agent/embedded] transient same-model retry 1/9 for aliyun-maas/qwen3.8-max reason=rate_limit: delayMs=651804000
```
（`agent-two-stage-e2e` 同形：`elapsedMs=305` · `request_id=5fb456c0-e98f-9c55-934e-dbb34d1d2c33`）
⇒ 10 条红 **100% 是 provider 月度额度型**（`aliyun-maas/qwen3.8-max` · `status=429` · 重置时刻 **2026-12-27 00:00 +08:00**）。

### 3.3 与本链改动的相关性排查（自证非回归）

- 环 2 改的是**跑批装置与 phase106 套件**（泄漏治本）⇒ 直接证据是 phase106 由 14/1 转 **15/0**，且跑批后四口全 0。
- 环 3 改的是**平台包加载/匹配层**（1688 docs + `matchPackages` 收敛）⇒ 该层不在本轮任何红套件的调用路径上；
  宿主 MCP 工具面恒 **27** ⇒ 未新增任何工具面。
- 本轮**零新增红套件**：有红套件 3 → 2，且少的正是 C55 登记的环境型假红。

### 3.4 跑批器 stdout 的一行噪音（如实登记，非红）

```
错误: 没有找到进程 "88688"。
```
出现在 `phase3p-e2e.cjs` 之后（pid 88688 在 taskkill 触发前已自然退出 ⇒ `taskkill` 找不到属主）。
**影响：无** —— 该行不是任何套件的 `[*] FAIL` 断言行，未进入 `FAIL=` 计数（结构判据 ZERO/缺段/豁免/SKIP_HEAVY 全 0，
断言总数 3512 等值）。登记为观察项（跑批器回收时序的良性噪音），**不判红、不改产品**。

---

## §4 Y4-2 · 门禁四表 + 跑批装置族 + typecheck / build

| 表 | 命令 | 本环实测 | 与基线 |
|---|---|---|---|
| **guard** | `node tools/relay-chain-guard.cjs --selftest` | **46 / 46** | 等值 |
| **capture (.cjs)** | `node tools/relay-capture-encoding-selftest.cjs` | **237 / 0** | 等值 |
| **capture (.ps1)** | `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **215 / 0** | 等值 |
| **ps-decode** | `node tools/ps-decode-selftest.cjs` | **35 / 0** | 等值 |
| **wiring** | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** | 等值 |
| fixture-guard（跑批装置族） | `node tools/fixture-guard.cjs --selftest` | **52 / 0** | 等值 |
| run-gui-suites-selftest（跑批装置族） | `node tools/run-gui-suites-selftest.cjs` | **173 / 0** | **新基线（162 → 173，环 2 登记）** |
| regress-diff-selftest | `node tools/regress-diff-selftest.cjs` | **185 / 0** | 等值 |
| typecheck | `pnpm typecheck`（= `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`） | **RC=0**（零诊断输出） | 等值 |
| build | `pnpm build`（electron-vite：main + preload + renderer） | **RC=0**（`✓ built in 138ms / 50ms / 790ms`） | 等值 |
| 宿主 MCP 工具数 | `resources/mcp/host-server.mjs` 内 `name: '…'` 条目计数 | **27** | 未变（铁律守住） |
| 第二个 MCP server | `resources/mcp/` 目录 | 未新增（`host-server.mjs` + 链前已存在的未提交未删 `canvas-server.mjs`） | 未变 |

> **本环未增、未删、未改任何门禁断言**（只跑自测，未改 `tools/` 下任何文件）⇒ **门禁侧无新基线需要登记**。

### §4.1 本链新增/改动断言的逐条登记（计划文 §4「逐条登记」义务）

| # | 载体 | 旧基线 | 新基线 | 增量 | 增量理由（为什么必须新增） | 登记环 |
|---|---|---|---|---|---|---|
| 1 | `tools/run-gui-suites-selftest.cjs` · **T20 组** | 162 | **173** | **+11** | 环 2 新增「跨进程沙箱实例登记表」⇒ 必须验证：登记后表里有一条 · 同 pid 重复登记幂等 · 条目字段完整（port / userDataDir / scope / roundId）· 按 scope 过滤 · 按 roundId 过滤 · scope+roundId 组合过滤 · 轮次不匹配的条目取不到 · 回收只动命中 scope+roundId 的条目 · 终止函数只对命中项调用一次（非命中 scope 不误杀）· 回收后命中条目已注销 · 注销后表空 | 环 2 |
| 2 | `tools/run-gui-suites-selftest.cjs` · **T18 ⑧ 子项** | 沙箱库 buffer 捕获点 **2** | **3** | **+1** | 环 2 把 `tools/lib/launch-sandbox-instance.cjs` 的第三处 PS 捕获改为 buffer + 解码层 ⇒ 普查基线必须跟着从 2 升到 3，否则该断言会漏检新增的硬解点 | 环 2 |
| 3 | `electron/main/platform-package/site-match.selftest.mjs` | 48 | **67** | **+19** | 环 3 把匹配语义收敛为单一真源（只认主机名 · 归一化 · 通配语法 · `matchPriority` 降序 · `ok=false` 排除 · `sites` 永不参与匹配）⇒ 必须逐条钉住，否则双实现分叉会复发 | 环 3 |
| 4 | `electron/main/platform-package/taobao-package.selftest.mjs` | 39 | **47** | **+8** | 环 3 收敛后须验证淘宝包的协议一致性与「淘宝 URL 仍命中淘宝包」不被新规则误伤 | 环 3 |
| 5 | **全量 L1 跑批族** | 112 套 / 3512 断言 / SKIP 5 | **112 套 / 3512 断言 / SKIP 5** | **0** | 环 3 的两条自测是**产品侧零依赖纯逻辑自测**，刻意**不并入 L1 跑批族**（纯逻辑断言不得依赖应用启动，否则制造「断言脆弱」反模式）⇒ **L1 基线不变，本环无新增基线需登记** | 环 3 登记 · 环 4 复核 |

**门禁四表与跑批装置族全部逐项等值或按上表登记 ⇒ 门禁不退化。**

---

## §5 Y4-3 · 链尾取样 + Y4-4 收尾

### 5.1 链尾取样（全部在本环所有跑批与门禁结束后取样）

| 判据 | 实测 | 结论 |
|---|---|---|
| inflight | 本环 attempt `a-20261219-104307-4b2ad381`（stage=4 · sid=本环）在收尾时仍为 `state=starting`（驱动未闭合，因为本环是末环且驱动在子进程退出后才回卷）⇒ 本环 `-Action inflight-record -SessionId 3d8e0301… -State finished` **主动闭合** ⇒ 再 `-Action inflight-check -Stage 4` ⇒ **无在飞 attempt** | 通过（闭合后取样） |
| 8897 / 8898 LISTEN | **0 / 0** | 通过 |
| 9233 / 9243 LISTEN | **0 / 0**（9233 = 环 2 解耦前的 phase106 旧口；9243 = 解耦后的新口） | 通过 |
| 9223 / 9231 / 9238 / 9245 / 9246 / 9247 LISTEN | **全 0** | 通过 |
| electron main | **0**（`electron.exe` 进程数 = 0） | 通过 |
| 真实夹具进程（node 命令行含 fixture / run-gui-suites） | **0** | 通过 |
| 链锁 | 本环持有期间 `state=LIVE`（ttl 5400s，续心跳 1 次）；收尾 `-Action release` ⇒ **LOCK_FREE**（起链位腾空） | 通过 |

### 5.2 收尾裁决

- `current_stage` 由 **4 → 5**（`bump_current_stage`）⇒ **5 > max_stages 4** = **完成信号**（不是故障，见 `CLAUDE.md` §11）。
- 四环（1/2/3/4）**全部 done**、`blocked_on` **无未结项** ⇒ `status=done`。
- **本环是最后一环**：按 completion rule 的 LAST STAGE 子句 —— **不复制 prompt 到 `next-relay-prompt.txt`**、
  **不起下一环**、**不分配新 uuid**、**不跑 supervisor 起环命令**；
  `docs/relay/next-relay-prompt.txt` 保持环 3 写完时的原样（completion rule 行仍在文件里，wiring check 继续 `action=ok checks=12`）。
- `next_session_id` **置空**：末环没有下一环，残留指针会被闸门判为 `DANGLING next_session_id reason=dead_pointer`。
- 链锁在本环结束时**释放**（`-Action release`）：没有下一环可交棒，留锁会挡住下一条链的起链位（`start-relay.ps1` 退 4）。

### 5.3 写集纪律

- 本环写集（台账 stage 4 条目）：`docs/relay/stage-4-c56-inventory.md` · `docs/relay/c56-stage4-patch.json`（台账 patch）·
  `docs/relay.json`（**仅由闸门写**）。
- 台账写入**全部经闸门** `docs/relay/relay-ledger.ps1`（`-Action commit -ExpectSha256 5BD6B8DD… -Patch …`，
  先 `-DryRun` 校验再实提），**无手改台账**。
- **零 git 写**（无 commit / push / tag / stash / checkout）；commit / push 属**人工验收点**，本环只报告不执行。
- **零文件删除**（本环唯一一次进程终止：跑批前残留夹具 `fixture-writer.cjs` pid 276940，**只杀进程，不动文件**）；
  **零新增依赖**；历史归档件（`stage-*-c5{0..5}-inventory.md` / `ledger-moved-*.json` / `ledger-archive-*.json`）未触碰。

---

## §6 诚实登记的未结项 / 链外人工项

1. **字面判词「0 FAIL」仍未翻过来**：10 条额度型红（`aliyun-maas/qwen3.8-max` 月度额度 429，重置 **2026-12-27 00:00 +08:00**）
   ⇒ 需在额度窗重置后复跑全量 L1 才能把「0 FAIL」字面判词翻过来 ⇒ **链外人工项**（与 C53 / C54 / C55 同一项，未结转交）。
2. **git commit / push 属人工验收点**：本链四环产物**未提交**，工作区仍带本链改动
   （`electron/main/platform-package/**` · `resources/platform-packages/1688/docs/**` · `electron/main/platform-packages.ts` ·
   `electron/main/platform-package/loader.ts` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` ·
   `tools/suites/phase106-e2e.cjs` · `tools/lib/launch-sandbox-instance.cjs` · `docs/relay/stage-{1,2,3,4}-c56-inventory.md` ·
   `docs/relay/c56-*.json` · `docs/relay.json`）。
   ⇒ 提交时**禁 `git add -A` / `git add .`**（会夹带 `README.md` / `task.md` / `launch-ecclaw.vbs` /
   `resources/mcp/canvas-server.mjs` / `src/logo_ec.psd` 等链前既有物）。
3. **下一条链的起链位**：本台账（`docs/relay.json`）仍在本仓、状态 `done`、链锁已释放；
   按既有惯例（C53 / C54 / C55 链的做法），下一条链开工前须把本台账 **move 归档**
   （如 `docs/relay/ledger-moved-2026-12-19-phase19Nc56chain.json`），否则 `start-relay.ps1` 会退 3（活台账未腾位）。
4. **跑批器 stdout 的一行 taskkill 噪音**（§3.4）：`错误: 没有找到进程 "88688"。` ⇒ 不判红、不改产品；登记为观察项。
5. **环 2 的泄漏验收证据在本环未重跑**：Y2 的「连跑 2 轮 phase106 + 孤儿场景回收」是环 2 的一手证据；
   本环只以**全量 L1 中 phase106 PASS=15 FAIL=0 + 跑批后四口全 0** 佐证治本在真实跑批中生效（未重复跑定向套件，遵守「不重复跑旧套件」纪律）。

---

## §7 证据路径

| 证据 | 路径 |
|---|---|
| L1 跑批目录 | `C:\Temp\ecclaw-verify\runs\2026-12-19T02-44-19-030Z-270756\`（`gui-summary.txt` + 逐套件 `gui-*.log`） |
| L1 跑批器控制台输出 | `C:\Users\Duanyi\AppData\Local\Temp\claude\F--soft-00selfmade-ecclaw\3d8e0301-8516-48e1-86e3-089bf71032c5\tasks\b5yek75si.output` |
| 额度型 429 原文 | 跑批目录内 `gui-agent-guard-e2e.log` / `gui-agent-two-stage-e2e.log` |
| 门禁四表 + 装置族三表 + typecheck/build 输出 | 同一跑批器输出目录（本次会话工具输出；`capture .ps1` 单独跑，未与全量 L1 并发） |
| 跑批前清理证据 | 本环会话内 PowerShell 探针输出（8897 属主 `tools/fixtures/fixture-writer.cjs` pid 276940 → 终止 → 四口全 0） |
| 台账 patch | `docs/relay/c56-stage4-patch.json`（stage_done + bump + set_status=done + 置空 + notes + ledger_docs） |
| 上游产物 | `docs/relay/stage-1-c56-inventory.md` · `stage-2-c56-inventory.md` · `stage-3-c56-inventory.md` |

---

## §8 交人工

1. **人工验收点**：commit / push（工作区带本链四环全部改动，见 §6-2；提交时禁 `git add -A`）。
2. **额度窗**：2026-12-27 00:00 +08:00 后复跑全量 L1，翻字面「0 FAIL」判词。
3. **起链位腾位**：下一条链开工前把 `docs/relay.json` move 归档（见 §6-3）。
4. **本链结论**：Y1–Y4 **四项全成立**；C55 登记的三项开放项（phase106 泄漏根因 · 1688 docs 悬空 · 旧 `matchPackages` 分叉）
   **已全部治本并在本环复验**（phase106 全量跑批转绿 + 泄漏未复发；其余两项的验收证据在环 3）。
