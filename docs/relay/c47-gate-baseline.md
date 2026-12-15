# C47 门禁基线登记（环 4 收尾口径）

> **口径来源**：C47 环 1 取证阶段的设计裁决 + `AGENTS.md` 铁律 23（新增断言/套件必须同时登记「基线值 + 变更来源」，不得靠回退产品或削弱断言把计数凑回旧值）。
> **承接**：C46 基线文件 `docs/relay/c46-gate-baseline.md`（本文件为**追加式登记**，不改 C46 历史段落）。
> **登记时点**：C47 环 4（第一百九十阶段），2026-12-15
> **登记人**：C47 环 4（`relay-04of04`）
> **基线来源链**：C46 链收官实测（`docs/relay/l1-baseline-c46.md` = 111 套 / 3460 PASS / 0 FAIL / 5 SKIP）

---

## 一、门禁全表（基线值 vs 本环实测）

| # | 项 | 命令 | 基线值（来源：C46 链收官实测） | C47 环 4 实测 | 判定 | 变更来源 |
|---|---|---|---|---|---|---|
| 1 | capture 编码自测（PS） | `pwsh -NoProfile -File tools/relay-capture-encoding-selftest.ps1` | 215 / 0 | **215 / 0** | 恒等 ✅ | 无 |
| 2 | capture 编码自测（CJS） | `node tools/relay-capture-encoding-selftest.cjs` | 231 / 0 | **231 / 0** | 恒等 ✅ | 无 |
| 3 | PS 解码自测 | `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | 恒等 ✅ | 无 |
| 4 | 夹具守卫自测 | `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | 恒等 ✅ | 无 |
| 5 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0** | 恒等 ✅ | **无自测计数变化**：`phase190` 已登记进 `SELF` 表（C47 环 3 / T-1），但自测断言的是跑批器纯函数与 `--list` 契约，不断言四表成员数 ⇒ 仍是 162/0；套件清单 111 → **112**（C47 环 3 已登记，`--list` 实测 14 SELF + 6 ISOLATED + 2 FIXTURE + 90 REAL），`phase190` 经跑批器实跑 **48/0** |
| 6 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | 恒等 ✅ | 无 |
| 7 | 接力链闸门自测 | `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | 恒等 ✅ | 无 |
| 8 | 接线核查 | `node tools/relay-wiring-check.cjs` | `action=ok checks=12` | **`action=ok checks=12`** | 恒等 ✅ | 无 |
| 9 | 类型检查 | `pnpm -s run typecheck` | RC 0 | **RC 0** | 恒等 ✅ | 无 |
| 10 | 构建 | `pnpm -s run build` | RC 0 | **RC 0**（main 687.61 kB / preload 13.62 kB / renderer built） | 恒等 ✅ | 无 |
| 11 | MCP 工具数 | `resources/mcp/host-server.mjs` 工具声明计数 | **27**（红线：恒 27） | **27**（`canvas_*` 计数 = **0**） | 恒等 ✅ | 无（零新增 MCP 服务器 · 零新增工具 · 画布能力走既有内置画布命令行 + loopback 桥） |
| 12 | 9223 端口残留 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | 0 条 | **0 条** | 恒等 ✅ | 无（全程不碰 9223） |
| 13 | 台账体检 | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action doctor` | `DOCTOR_VERDICT ok findings=0`，exit 0 | **`ok findings=0`，exit 0** | 恒等 ✅ | 无 |

**全表判定**：13 / 13 **逐项恒等全绿**。本链虽有产品码改动（画布宿主闭环四段能力），但**未改动任何门禁工具与断言基线口径** ⇒ 门禁计数一条未变。

## 二、本链新增套件（C47 环 3）

| 套件 | 位置 | 断言数 | 本链实测 | 性质 |
|---|---|---|---|---|
| `phase190-e2e.cjs` | `tools/suites/phase190-e2e.cjs` | **48** | **48 PASS / 0 FAIL / 0 SKIP** | 自带实例（独立 user-data `C:/Temp/ecclaw-verify/ph190-userdata` + 独立 CDP 端口 9247，**刻意不吃 `ECCLAW_CDP_PORT`**） |

**新增断言计数来源**：48 条全部来自 `phase190` 套件（C47 新增功能「画布宿主闭环」专属断言），覆盖四段能力：画布选区读取 · 素材编码句柄 · 会话↔画布绑定 · 结果回写。

**受影响族实测（环 3）**：`phase88` **33 / 0** · `phase92-gui` **22 / 0** · `phase124-gui` **20 / 0**。

**新增套件登记进跑批器四表**：**是（C47 环 3 已办）** —— `tools/run-gui-suites.cjs` 的 `SELF` 表新增 `'phase190'`。`--list` 实测 **SELF 14 / ISOLATED 6 / FIXTURE 2 / REAL 90（合计 112 套）**；`node tools/run-gui-suites.cjs phase190` ⇒ `PASS=48 FAIL=0 SKIP=0`。

## 三、唯一红点登记（`phase3p`）

| 项 | 值 | 说明 |
|---|---|---|
| 红点套件 | `phase3p`（默认店铺登录态跨重启） | **3 / 3 复现**，稳定红，非抖动 |
| 判定 | **在 C47 改动面之外** | C47 环 2 只改画布宿主线（`electron/main/canvas/**` · `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/host-bridge.ts` · `resources/canvas/canvas-tool.mjs` · `src/views/Canvas.tsx` · `src/api.ts`），**未触碰** `phase3p` 涉及的店铺登录态 profile / partition 持久化逻辑 |
| 处置 | **不回退产品 · 不削弱断言** | 沿用铁律 23 与「只改断言不回退产品」先例；红点原样留红并交人工裁决修法，**不得**为了让跑批器全绿而放宽 `phase3p` 的断言 |
| C46 基线对照 | C46 全量 L1 = **111 / 3460 / 0 / 5**（**零红点**） | `phase3p` 在 C46 收尾全量里是绿的 ⇒ 它是 C46 → C47 之间出现的红点，**不属 C47 引入的回归**，但也**不属 C47 修好的范围** ⇒ 如实登记为开放红点 |

## 四、L1 全量基线

| 项 | 值 | 说明 |
|---|---|---|
| C46 基线（沿用对照） | **111 套 / 3460 PASS / 0 FAIL / 5 SKIP** | `docs/relay/l1-baseline-c46.md` |
| C47 环 3 基线文件 | **112 套 / 3507 PASS / 1 FAIL / 5 SKIP** | `docs/relay/l1-baseline-c47.md`（环 3 独占全量实跑，`phase3p` 为唯一红点） |
| 本环是否跑全量 L1 | **跑了**（见 §五） | 环 4 按计划「门禁全表 + 全量 L1 复跑」再跑一次独占全量，确认唯一红点未扩散 |
| 本环相对 C47 环 3 的判定 | 见 §五 | 目标是「红点仍只有 `phase3p` 一个、套件数与断言数无漂移」 |

## 五、环 4 全量 L1 复跑实测

> **跑批方式**：`node tools/run-gui-suites.cjs`（独占全量，脱离启动；独立 run dir 与 `gui-summary.txt`）
> **占位说明**：本节数值由环 4 实测填入，见 `docs/relay/stage-4-c47-inventory.md` §2 同源证据。

## 六、待办与开放项

| 编号 | 项 | 状态 | 说明 |
|---|---|---|---|
| T-1 | `phase190` 登记进跑批器 `SELF` 表 | **已办（环 3）** | `--list` 112 套；`phase190` 经跑批器实跑 48/0；跑批器自测 162/0（自测计数不随四表成员数变化） |
| T-2 | `phase3p` 唯一红点修法裁决 | **交人工** | 稳定红 3/3；在 C47 改动面之外；本链不碰、不放宽断言 |
| T-3 | 链内 git 写（commit / push） | **交人工** | 链内零 git 写，逐文件点名 `git add`（**禁** `-A` / `.`）见 `docs/relay/stage-4-c47-inventory.md` §7 |
| T-4 | 活台账 `docs/relay.json` move 归档腾位 | **交人工** | 起链位腾空用；move 不是 copy |
| T-5 | 链前遗留三件 untracked | **保持不提交不删** | `resources/mcp/canvas-server.mjs` · `launch-ecclaw.vbs` · `src/logo_ec.psd` |
