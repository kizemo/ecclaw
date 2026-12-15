# L1 全量基线 · C47 环 3 验收补跑（2026-12-15）

> **本件取代 `docs/relay/l1-baseline-c46.md`**（C46 基线 = 111 套 / 3460 PASS / 0 FAIL / 5 SKIP）。
> 口径：跑批器全量 `node tools/run-gui-suites.cjs`，末尾汇总行实测值。
> **换基线理由（铁律 23 · 变更来源登记）**：C47 环 2 改过 `electron/preload/index.ts` 与 `electron/shared/types.ts`
> 两张**契约面**，属契约改动面 ⇒ 必须跑全量 L1 并换基线，**不得**沿用 C46 的 111/3460/0/5。

## 一、实测值（本轮唯一权威）

| 项 | 值 |
|---|---|
| 套件数 | **112**（`--list` 实测 SELF 15 / ISOLATED 6 / FIXTURE 2 / REAL 89） |
| 断言总数 | **3508**（= 3507 PASS + 1 FAIL） |
| PASS | **3507** |
| FAIL | **1** |
| SKIP | **5**（条件断言跳过，SKIP ≠ 回归） |
| 有红的套件 | **1**（`phase3p`，见 §四） |
| 零断言套件 | 0 |
| 阶段未跑全的套件 | 0 |
| 豁免（rc≠0 但不计红） | 0 |
| SKIP_HEAVY（SKIP ≥ PASS） | 0 |
| 汇总行 | `=== ALL: 3507 PASS / 1 FAIL / 5 SKIP（1 个套件有红）===` |
| 运行时长 | 约 **31 分钟**（17:59:55 → 18:30:40，112 份 `gui-*-e2e.log` 逐个落盘） |
| 跑批目录 | `C:\TEMP\ecclaw-verify\runs\2026-12-15T09-59-06-208Z-456500`（112 份日志，套件数与清单一致） |

## 二、与 C46 基线的差分（口径说明）

| 项 | C46 基线 | C47 环 3 实测 | 差 | 差的原因 |
|---|---|---|---|---|
| 套件数 | 111 | **112** | +1 | `phase190-e2e.cjs`（C47 环 3 新增画布宿主闭环套件，48 断言）登记进 `SELF` 表 |
| 断言总数 | 3460 | **3508** | +48 | **全部来自 `phase190` 的 48 条**；其余 111 套的断言总数 **3460 与 C46 逐套件等值**（零漂移，非「凑数」） |
| PASS | 3460 | 3507 | +47 | +48（phase190）−1（phase3p 红点，见 §四） |
| FAIL | 0 | **1** | +1 | `phase3p` 一条断言，**不在 C47 改动面内**（§四 有归因证据） |
| SKIP | 5 | 5 | 0 | 条件断言跳过族未变 |

**结论**：C47 的产品改动（画布宿主闭环四段）**未在既有 111 套上产生任何断言漂移或新增红点**；
本轮唯一的红点在 C47 改动面之外，已完成三次复跑与归因取证，登记在 §四。

## 三、本轮跑法与铁律遵守

- **启动前**：`pnpm -s run typecheck`（RC 0）+ `pnpm -s run build`（RC 0）—— 保证被测 `out/` = C47 环 2 的产品码。
- **沙箱**：全程走 `tools/run-gui-suites.cjs` 四表分流（`SELF` 自带实例 / `ISOLATED` 隔离 profile / `FIXTURE` 声明式夹具 / `REAL` 真实 profile），**未抢前台**（铁律 15）。
- **真站套件**：`phase3s` / `phase3q` 属真站族，本轮**未跑**（铁律 3），不计入 112 套。
- **新套件单跑**：`node tools/run-gui-suites.cjs phase190` ⇒ **48 PASS / 0 FAIL / 0 SKIP**，与全量内同值（无跨套件污染）。
- **受影响族**：`phase88` 33/0/0、`phase92-gui` 22/0/0、`phase124-gui` 20/0/0（画布四段能力的上游族）。

## 四、唯一红点：`phase3p`「重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）」

| 项 | 实测 |
|---|---|
| 断言名 | `重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）` |
| 断言 | `echoD2.includes('legacyProbe=L1')`，即**跨 Electron 重启后默认 partition 的自造 cookie 仍在** |
| 失败详情 | 页面回显 `ECCLAW 内嵌浏览器宿主验证页`，`legacyProbe=L1` 不在 cookie 回显里 |
| 同套件其它断言 | 全绿（含 `重启后 A 店的登录态仍在（persist partition 生效）` ⇒ **persist partition 的 cookie 确实落盘且跨重启存活**） |
| 复跑证据 | 全量 L1 内 **红** → 隔离复跑 #1 **红**（44 PASS / 1 FAIL）→ 隔离复跑 #2 **红**（44 PASS / 1 FAIL）⇒ **3/3 确定复现**，不是偶发抖动 |
| 套件文件状态 | `tools/suites/phase3p-e2e.cjs` 自 2026-11-26 提交 `8a36e5e`（*「补迁 phase4m/4n 夹具 + phase3p 优雅退出」*）起**未改**（worktree 干净，`git status` 无输出） |

**归因（按证据分级）**

1. **不在 C47 改动面内**（强证据）：C47 环 2 的 8 个改动文件逐份 diff 复核 —— `host-bridge.ts` 只在既有 `switch` 里**加 3 个 case**（`canvas-selection` / `canvas-media` / `canvas-import-media`），`preload/index.ts` 只**加 2 个 canvas 通道**，`shared/types.ts` 只**加 3 个类型**，`Canvas.tsx` 只**加画布选区上报**，其余为 canvas 目录内文件。**没有任何一处触及 profile / partition / session / cookie 落盘路径**。
2. **既有断言脆弱**（中等证据）：该套件源码注释自陈「旧实现直接 `Stop-Process -Force` → Chromium 来不及把 persist partition 的 cookie 落盘 → 跨重启断言**假红（run169 / run170 都复现 44/1）**」，并因此加了 `Browser.close` 优雅退出。本次失败的断言是**同族 44/1 形状的另一个断言**：默认 partition 的 cookie 在重启前 ~1–3 秒才写入、尚未被 Chromium 落盘，而 A 店 partition 的 cookie 更早写入、**已被周期性落盘**⇒ 两者在「落盘窗口」上不等价。
3. **本环未做**（诚实声明）：本环**零 git 写**（`commit/push/tag/stash/checkout` 均为人工卡点），因此**无法**用「回退到 C46 产品码再复跑」的方式做二分归因；`phase3p-e2e.cjs` 与浏览器宿主代码**均不在环 3 写集内**，本环**未修改**该断言、**未回退**任何产品码（铁律：计数变化不得靠回退产品或削弱断言掩盖）。

**处置**：本红点**登记为「C47 改动面外的既有红点」**，随链交人工 / 环 4 决策（可选项：把该断言改为轮询 cookie 回显、或给 `?setcookie=` 补持久化属性、或把默认 partition 的 cookie 落盘等待纳入重启前置）。**本环不回退产品、不削弱断言、不改写基线计数来掩盖它。**

### 四·补（2026-12-16 · 人工受控复现完成 · 归因改判为「跑批环境型」）

§四 归因的第 2 档（"cookie 落盘窗口" 的**断言脆弱**假设）**已被推翻**；实测坐实为**跑批环境型红点**（回归实例与交互端实例**双实例争用同一 user-data-dir** 的默认 partition Chromium cookie 库），**不是 C47 引入的产品缺陷**。

| 实验 | 唯一变量 | 结果 |
|---|---|---|
| **A** | user-data-dir = 隔离目录 `C:\Temp\ecclaw-verify\p3p-iso-20261216`（交互端实例照常在跑） | **44 PASS / 0 FAIL**（:287 断言转绿），rc=0 |
| **B** | user-data-dir = 默认（真实 profile），交互端实例同时在跑 | **44 PASS / 1 FAIL**，唯一红点 = `重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）` —— 与 §四 红点**逐字一致** |

- 同产品码（build 于 `059120c` HEAD）、同套件、同断言、同 `Browser.close` 优雅退出时序、同夹具 ⇒ **只有 user-data-dir 一个变量不同** ⇒ 因果坐实。
- 机制：默认 partition = `persist:ecclaw-host`，其 `Network/Cookies` 库被**交互端实例独占**（第二个进程打不开该库）⇒ 回归实例写入的自造 cookie 只活在内存 ⇒ 重启即丢；隔离目录下该库只有回归实例一个持有者 ⇒ 优雅退出即落盘 ⇒ 跨重启存活。
- 断言合法：`tools/fixtures/fixture-server.cjs:74-80` 下发 `Max-Age=86400`（持久 cookie，非 session cookie）。
- **未中断用户交互端实例**即完成坐实（不必按 §4.4 原案先关 app）；修法 = 让 phase3p 跑在**隔离 user-data-dir** 的实例上 —— `tools/suites/phase3p-e2e.cjs` 已补该支持（不设 `ECCLAW_USERDATA_DIR` 时行为与从前逐字相同，实验 B 即为兼容性实证）。

## 五、口径边界（诚实声明）

- 本基线是 **C47 环 3 时点**（画布宿主闭环四段已落地 + `phase190` 已登记 + 112 套件）的实测值；后续任何新增套件/断言都会让它过期，按铁律 23：**新增断言必须同时登记「基线值 + 变更来源」**，不得靠回退产品把计数凑回旧值。
- 本轮**未**跑真站族套件（`phase3s` / `phase3q`），也不代表真站行为。
- 本基线**含 1 个已登记红点**（§四），不是「全绿基线」；后续任何一轮若再出现第 2 个红点，归属判定必须重新做。
