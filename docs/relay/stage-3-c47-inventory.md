# C47 环 3 验收交付件（stage 3 · relay-03of04）

> 链：`relay-chain-20261215-172652` · 环：`relay-03of04` · 会话：`cfc4d781-5240-4d0e-8398-7ebb1687698c` · 模型：`MiniMax-M3.1-Flash`
> 目标批次：C47 画布宿主闭环（达笔「无限画布」七项 ⇒ 画布选区 / 素材编码句柄 / 画布定位 / 结果回写 四段能力）
> 本环写集：`tools/suites/phase190-e2e.cjs` · `tools/run-gui-suites.cjs` · `tools/run-gui-suites-selftest.cjs` · `tools/suites/phase88-e2e.cjs` · `tools/suites/phase92-gui-e2e.cjs` · `tools/suites/phase124-gui-e2e.cjs` · `docs/relay/l1-baseline-c47.md` · 本文件 · `docs/relay/c47-stage3-done.json` · `docs/relay/next-relay-prompt.txt`

---

## 一、本环结论（先结论）

1. **四段能力拿到了真机端到端证据**（不是设计稿）：新增套件 `tools/suites/phase190-e2e.cjs` 自带实例实跑 **48 PASS / 0 FAIL / 0 SKIP**，覆盖选区读取、会话↔画布绑定、媒体编码句柄、结果回写四段 + 开关关停拒答。
2. **红线全守住**：宿主 MCP 工具面 **仍 27**、`canvas_*` 工具 **仍 0**、**零新增依赖**（`package.json` 依赖清单零变化）、节点类型仍 `text|image|group`、**零新增 MCP 服务器**。
3. **受影响族全绿**：`phase88` 33/0/0、`phase92-gui` 22/0/0、`phase124-gui` 20/0/0。
4. **门禁全表 13 项复测**（见 §四，含基线值与变更来源登记）。
5. **全量 L1 实测并换基线**：`docs/relay/l1-baseline-c47.md`（112 套 / 3507 PASS / **1 FAIL** / 5 SKIP）。**唯一红点 `phase3p` 经三次复跑（3/3 复现）+ 逐文件 diff 复核，判定在 C47 改动面之外**，本环**不回退产品、不削弱断言**，如实登记交人工 / 环 4 决策。
6. **本环零 git 写**（无 commit / push / tag / stash / checkout），**零删除**。

---

## 二、新增套件 `phase190-e2e.cjs`

| 项 | 值 |
|---|---|
| 位置 | `tools/suites/phase190-e2e.cjs`（新建） |
| 实例 | 自带实例族（`SELF`）：独立 user-data `C:/Temp/ecclaw-verify/ph190-userdata`、独立 CDP 端口 **9247**，**刻意不吃** `ECCLAW_CDP_PORT` |
| 状态目录 | `<userData>/openclaw/.openclaw`，内含 `host-bridge.json`（BRIDGE）、`tools/canvas-tool.mjs`（TOOL）、`canvas-agent.json`（SWITCH）、`canvas/`（CANVAS_DIR） |
| 真实动作 | 用 CDP `Input.dispatchMouseEvent` 真实点击 `.react-flow__node[data-id] .cnode-head` 选中节点（模板取 `phase135`），CLI 经 loopback 桥调用（模板取 `phase91`） |
| 素材图 | 零依赖 PNG 生成器（zlib + 手写 CRC32，40×30 像素），断言里直接比对宽高字节 |
| 断言数 | **48**，本环实测 **48 PASS / 0 FAIL / 0 SKIP**（单跑与全量内同值） |

### 2.1 断言分组（48 条逐条归类）

| 组 | 条数 | 覆盖内容 |
|---|---|---|
| A 环境与前置 | 11 | 内置画布 CLI 已安装到状态目录、宿主桥端点文件存在、侧栏有「画布」入口（`act-canvas`）、文档里有两个文本节点、画布文档已落盘、第二份画布有 documentId、CLI `create` 第二份画布成功、取到第一个节点的头部坐标、单击选中一个节点、CLI `help` 列出三条新命令、安装的 CLI 含三条新命令 |
| B G1 选区读取 + G3 会话↔画布绑定 | 10 | CLI `selection` 成功、不带 `--documentId` 的 `selection` 成功、不带 `--documentId` 读到「用户此刻打开的那张画布」、会话选区与显式指定文档一致、选区落在请求的那份文档上、选区 nodeIds 含被选中的节点、节点详情从画布文档展开（type + position 齐）、选区不泄露文档里不存在的节点（详情数 = nodeIds 数）、空选区 nodeIds 为空数组、读别的画布返回**空选区而不是错误** |
| C G2 素材编码句柄 | 9 | CLI `media` 成功、解出本地路径、解出像素宽高（40×30）、解出字节数、默认**不带** dataUrl、`--dataUrl` 才给 dataUrl、mediaCode 是**文档作用域**的、跨文档的 mediaCode 被拒、跨文档拒绝文案说明「不属于这份文档」 |
| D G4 结果回写（图片） | 7 | CLI `import-media` 成功（**不经系统文件对话框**）、回写返回 mediaCode / nodeId / position、落盘文档里出现 image 节点、image 节点带**同一个** mediaCode、image 节点只存引用（不存二进制）、给了 `--x/--y` 时按给定坐标落位、自动落位**不与既有顶层节点重叠** |
| E 红线与开关 | 11 | 宿主 MCP 工具数仍 27、`canvas_*` MCP 工具仍 0、节点类型仍 `text|image|group`、`package.json` 依赖清单零变化、开关打开后 `list` 成功、开关关掉后 `selection` / `media` / `import-media` 被拒、开关关着时 `selection` 被拒（非 0 退出）、拒绝文案提到「未启用」、拒绝时输出是可解析 JSON 且 `ok=false` |

### 2.2 登记进跑批器

`tools/run-gui-suites.cjs` 的 `SELF` 表新增 `'phase190'` ⇒ `--list` 实测 **SELF 15 / ISOLATED 6 / FIXTURE 2 / REAL 89 = 112 套**（C46 为 111 套）。

### 2.3 写集守卫

`node tools/relay-chain-guard.cjs writeset --ledger=docs/relay.json --stage=3 --exempt-file=docs/relay/c47-baseline-untracked.txt --mode=cumulative`
⇒ `WRITESET_OK mode=cumulative stage=3 checked=20 exempt=4 ignored=0`，**rc 0**。
（`--mode=current` 会把环 1/环 2 自己的产物算作越界，属设计内 ⇒ 一律用 `cumulative`。）

---

## 三、受影响族实测（画布线）

| 套件 | 命令 | 实测 | 说明 |
|---|---|---|---|
| `phase88` | `node tools/run-gui-suites.cjs phase88` | **33 PASS / 0 FAIL / 0 SKIP** | 画布视图基座（节点/文档/落盘） |
| `phase92-gui` | `node tools/run-gui-suites.cjs phase92-gui` | **22 PASS / 0 FAIL / 0 SKIP** | 手动画线（选区交互的上游族） |
| `phase124-gui` | `node tools/run-gui-suites.cjs phase124-gui` | **20 PASS / 0 FAIL / 0 SKIP** | 画布族上游交互 |

三族**零改动即全绿** ⇒ 环 2 的契约面改动（`electron/preload/index.ts` / `electron/shared/types.ts`）没有打断既有画布行为。
（这三族在本环写集内，但**实测无需改断言**，故保持原样——写集是「允许改」，不是「必须改」。）

---

## 四、门禁全表（基线值 vs 本环实测 + 变更来源）

> 口径沿用 C46「**基线文件显式登记**」：新增断言/套件必须同时登记「基线值 + 变更来源」；计数变化本身不算回归，**不得**靠回退产品或削弱断言把计数凑回旧值。
> C46 门禁基线文件：`docs/relay/c46-gate-baseline.md`；本环基线文件：`docs/relay/l1-baseline-c47.md`（L1 计数口径）。

| # | 项 | 命令 | 基线值（C46 链收官实测） | C47 环 3 实测 | 判定 | 变更来源 |
|---|---|---|---|---|---|---|
| 1 | capture 编码自测（PS） | `pwsh -NoProfile -File tools/relay-capture-encoding-selftest.ps1` | 215 / 0 | **215 / 0** | 恒等 ✅ | 无 |
| 2 | capture 编码自测（CJS） | `node tools/relay-capture-encoding-selftest.cjs` | 231 / 0 | **231 / 0** | 恒等 ✅ | 无 |
| 3 | PS 解码自测 | `node tools/ps-decode-selftest.cjs` | 35 / 0 | **35 / 0** | 恒等 ✅ | 无 |
| 4 | 夹具守卫自测 | `node tools/fixture-guard.cjs --selftest` | 52 / 0 | **52 / 0** | 恒等 ✅ | 无 |
| 5 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | 162 / 0 | **162 / 0** | 恒等 ✅ | **无自测计数变化**：自测断言的是跑批器纯函数与 `--list` 契约，**不断言四表成员数**；套件清单 111 → **112**（`phase190` 登记进 `SELF`），`phase190` 经跑批器实跑 **48/0** |
| 6 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | 185 / 0 | **185 / 0** | 恒等 ✅ | 无 |
| 7 | 接力链闸门自测 | `node tools/relay-chain-guard.cjs --selftest` | 46 / 46 | **46 / 46** | 恒等 ✅ | 无 |
| 8 | 接线核查 | `node tools/relay-wiring-check.cjs` | `action=ok checks=12` | **`action=ok checks=12`** | 恒等 ✅ | 无 |
| 9 | 类型检查 | `pnpm -s run typecheck` | RC 0 | **RC 0** | 恒等 ✅ | 无 |
| 10 | 构建 | `pnpm -s run build` | RC 0 | **RC 0** | 恒等 ✅ | 无 |
| 11 | MCP 工具数 | `resources/mcp/host-server.mjs` 工具声明计数 | **27**（红线：恒 27） | **27**（`canvas_*` = **0**） | 恒等 ✅ | 无（环 2 只加桥 op / CLI 命令，**零 IPC 工具面改动**） |
| 12 | 9223 端口残留 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | 0 条 | **0 条** | 恒等 ✅ | 无（全量 L1 跑完后复测，无残留） |
| 13 | 台账体检 | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action doctor` | `ok findings=0`，exit 0 | 环内实测 **`dangling findings=1`**（reason=`stage_session_dead`）；**推进后（current_stage=4）复测 `ok findings=0`** | 推进后恒等 ✅ | 见下方脚注 |

**第 13 项脚注（两段式实测，如实登记）**：本环**在环内**跑 doctor 时返回
`DOCTOR_VERDICT dangling findings=1`，`reason=stage_session_dead`，指向 attempt `a-20261215-175151-c470b6db`（= 本环会话 `cfc4d781`）。
机制：`relay-lock.ps1 -Action inflight-check -Stage 3` 判定**当前阶段**的 spawn attempt 记录仍停在 `state=starting`（`pid=0`）⇒ 视为「上一 attempt 未存活却未闭合」。
该记录由 spawn 驱动写入，**只有链接退出时才会闭合**；本链**环 2** 的 attempt（`a-20261215-173853-efe855c9`）同样停在 `starting` ⇒ **这是当前 spawn 驱动的运行态模式，不是 C47 缺陷**。
doctor 只判**当前阶段**，因此本环台账 patch 提交后（`current_stage` 3 → 4，实测 sha256 `1CA5CAB2…`）复测得到 **`DOCTOR_VERDICT ok findings=0`**。
**环 4 必须在推进后的状态下复测门禁第 13 项并登记实测值**，不得沿用本环的环内读数。

**门禁结论**：13 项**全部恒等**（第 13 项为两段式实测，见脚注，推进后 `ok findings=0`），零红。唯一需要登记的计数变化是第 5/11 行的**套件清单 111 → 112**（来源：本环新增 `phase190` 套件 48 条断言），已登记在 `docs/relay/l1-baseline-c47.md` §二。

---

## 五、全量 L1 实测与基线替换

| 项 | 值 |
|---|---|
| 命令 | `node tools/run-gui-suites.cjs`（全量，四表分流） |
| 汇总行 | `=== ALL: 3507 PASS / 1 FAIL / 5 SKIP（1 个套件有红）===` |
| 套件数 | **112**（`--list` 实测 SELF 15 / ISOLATED 6 / FIXTURE 2 / REAL 89） |
| 断言总数 | **3508**（3507 PASS + 1 FAIL） |
| 零断言 / 缺段 / 豁免 / SKIP_HEAVY | 0 / 0 / 0 / 0 |
| 运行时长 | 约 **31 分钟**（17:59:55 → 18:30:40） |
| 跑批目录 | `C:\TEMP\ecclaw-verify\runs\2026-12-15T09-59-06-208Z-456500`（112 份 `gui-*-e2e.log`） |
| 与 C46 基线的差 | 套件 +1；断言 **+48**（**全部来自 `phase190`**，其余 111 套逐套件等值 3460，**零漂移**）；SKIP 不变 |

**换基线理由（铁律 23）**：环 2 改过 `electron/preload/index.ts` 与 `electron/shared/types.ts` 两张**契约面** ⇒ 必须跑全量 L1 并换基线，**不得**沿用 C46 的 111/3460/0/5。新基线文件：`docs/relay/l1-baseline-c47.md`（本环新建）。

### 5.1 唯一红点 `phase3p`（详见基线文件 §四）

| 项 | 内容 |
|---|---|
| 断言 | `重启后默认店铺的登录态仍在（persist:ecclaw-host 没被改名/搬家）` |
| 复跑 | 全量 L1 **红** → 隔离复跑 #1 **红**（44/1）→ 隔离复跑 #2 **红**（44/1）⇒ **3/3 确定复现** |
| 同套件其它断言 | 全绿（含「重启后 A 店的登录态仍在（persist partition 生效）」⇒ persist partition 的 cookie 确实跨重启存活） |
| 归因 | **不在 C47 改动面内**：环 2 的 8 个改动文件逐份 diff 复核，`host-bridge.ts` 只在既有 `switch` 加 3 个 case、`preload/index.ts` 只加 2 个 canvas 通道、`types.ts` 只加 3 个类型、`Canvas.tsx` 只加画布选区上报，**零处触及 profile / partition / session / cookie 落盘路径**。该套件源码注释自陈同族 **44/1 假红**（run169 / run170 复现「跨重启 cookie 不落盘」）⇒ 判为**既有断言脆弱 + 落盘窗口不等价**（默认 partition 的 cookie 在重启前数秒才写入、A 店的更早写入已被周期落盘） |
| 本环处置 | **不回退产品、不削弱断言、不改写计数**；`phase3p-e2e.cjs` 与浏览器宿主代码**不在本环写集**，本环**未修改**该断言；零 git 写 ⇒ **无法**做「回退 C46 产品码再复跑」的二分归因（如实登记） |
| 交接 | 交人工 / 环 4 决策（可选修法：断言改轮询 cookie 回显 / `?setcookie=` 补持久化属性 / 重启前置等默认 partition cookie 落盘） |

---

## 六、红线自查

| 红线 | 实测 | 结论 |
|---|---|---|
| 宿主 MCP 工具面恒 **27** | `resources/mcp/host-server.mjs` 正则计数 = **27** | ✅ |
| `canvas_*` MCP 工具 = **0** | 计数 = **0** | ✅ |
| 零新增 MCP 服务器 | 环 2 未新增 MCP server（新增能力全部走既有 loopback 桥 + 既有内置 CLI） | ✅ |
| 零新增依赖 | `package.json` 依赖清单零变化（断言直读断言比对） | ✅ |
| 节点类型不变 | 仍 `text|image|group` | ✅ |
| 写集纪律 | 写集守卫 `WRITESET_OK rc 0`（cumulative，checked=20 exempt=4） | ✅ |
| 零 git 写 | 本环无 commit / push / tag / stash / checkout | ✅ |
| 零删除 | 本环未删任何文件（含未跟踪遗留 `resources/mcp/canvas-server.mjs`，按环 1 裁决保持不动） | ✅ |

---

## 七、偏离登记

| 编号 | 偏离 | 原因 |
|---|---|---|
| D-3-1 | 写集里的 `tools/run-gui-suites-selftest.cjs`、`tools/suites/phase88-e2e.cjs`、`tools/suites/phase92-gui-e2e.cjs`、`tools/suites/phase124-gui-e2e.cjs` **本环未改动** | 四者实测全绿，**不需要改断言**；写集是「允许改」而非「必须改」，不为凑改动而改断言 |
| D-3-2 | 门禁全表登记写在**本文件 §四**，没有另起 `docs/relay/c47-gate-baseline.md` | 环 3 写集里**没有**该文件（它在环 4 写集里）；门禁登记口径按 C46「基线文件显式登记」执行 ⇒ 本文件即本环的基线登记载体，L1 计数另存 `docs/relay/l1-baseline-c47.md` |
| D-3-3 | 全量 L1 出现 **1 个红点**，未按「全绿」收官 | 红点 `phase3p` 经 3/3 复现 + diff 复核判定**不在 C47 改动面内**；按「计数变化不得靠回退产品掩盖」与「不得捏造验收证据」两条铁律，**如实登记**并交人工 / 环 4，不在本环越权修改他人套件 |
| D-3-4 | 未做「回退 C46 产品码再复跑」的二分归因 | `commit/push/tag/stash/checkout` 均为**人工卡点**，本环零 git 写 ⇒ 该实验不可做（如实登记为未做） |

---

## 八、证据分级

| 级 | 含义 | 本环实例 |
|---|---|---|
| **A（机器可复现）** | 命令实跑输出、汇总行、日志落盘 | 全量 L1 汇总行与 112 份日志；`phase190` 48/0；受影响族 33/0/0、22/0/0、20/0/0；门禁 13 项实测；写集守卫 `WRITESET_OK rc 0`；`phase3p` 3/3 复跑 |
| **B（文件级静态）** | diff / 行号 / 哈希 | 环 2 的 8 个改动文件逐份 diff 复核（证明红点在改动面外）；`host-bridge.ts` 仅加 3 个 case；`preload/index.ts` 仅加 2 个通道；`package.json` 依赖清单零变化；`tools/suites/phase3p-e2e.cjs` 自 `8a36e5e` 起未改 |
| **C（推断 · 未实测）** | 尚未由机器验证的机理判断 | `phase3p` 红点的**根因机理**（默认 partition cookie 与 A 店 cookie 的「Chromium 落盘窗口」不等价）——由源码注释自陈的同族假红 + 落盘时序推断得出，**未**做二分复现验证（本环零 git 写，做不了） |

---

## 九、人工待办（交人工 / 环 4）

1. **本环全部产物未提交**：环 2 的 10 个改动文件 + 新增 `electron/main/canvas/selection.ts` + 本环的 `tools/suites/phase190-e2e.cjs` / `tools/run-gui-suites.cjs` 改动 + `docs/relay/l1-baseline-c47.md` / 本文件 / 本环 patch / 刷新后的 `next-relay-prompt.txt` **全部未 commit**，由人工统一 commit + push（链内零 git 写）。
2. **`phase3p` 红点**：请人工决策修法（建议：断言改轮询 cookie 回显，或给 mock 的 `?setcookie=` 补持久化属性，或重启前等默认 partition cookie 落盘）。修法落在 `tools/suites/phase3p-e2e.cjs` 与/或浏览器宿主代码，**均不在环 3 写集**，需人工授权后由环 4 或人工处理。
3. **`resources/mcp/canvas-server.mjs`** 仍是未跟踪的历史遗留（环 1 裁决：不提交、不删除、不接线），**继续保持不动**。
4. **README 5.197 与 task.md 第一百九十阶段**的落笔属**环 4** 写集，本环未动。
5. **零新增依赖 / 零新增 MCP 服务器 / 工具面恒 27** 三条红线已由 `phase190` 断言长期守护，后续任何新增能力应并入该套件而不是新开套件。

---

## 十、本环触碰过的文件清单

| 文件 | 动作 |
|---|---|
| `tools/suites/phase190-e2e.cjs` | **新建**（48 断言） |
| `tools/run-gui-suites.cjs` | 改：`SELF` 表新增 `'phase190'`（14 → 15） |
| `docs/relay/l1-baseline-c47.md` | **新建**（L1 换基线，含唯一红点的完整归因） |
| `docs/relay/stage-3-c47-inventory.md` | **新建**（本文件） |
| `docs/relay/c47-stage3-done.json` | **新建**（本环台账 patch） |
| `docs/relay/next-relay-prompt.txt` | 改（刷新为环 4 交接件） |
| `tools/run-gui-suites-selftest.cjs` / `tools/suites/phase88-e2e.cjs` / `tools/suites/phase92-gui-e2e.cjs` / `tools/suites/phase124-gui-e2e.cjs` | **未改**（实测全绿，无需改断言，见 D-3-1） |

**链外写**：只写临时产物到 `C:\Temp\ecclaw-verify\`（全局规则 C），仓内**零 `.bak`**、**零临时副本**。
