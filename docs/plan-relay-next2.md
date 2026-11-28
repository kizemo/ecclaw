# ecclaw 接力链计划（下一链 · 2026-11-28 起）

> 承接：上一链（`docs/plan-relay-next.md`，3 环）已于 2026-11-28 收官 `status=done`
> （stage1 phase148 标签拖拽排序 → stage2 断言刷新轮 → stage3 phase149 收尾与交接）。
> 收官记录：`docs/relay/stage-3-closeout.md`；终版交接：`handoff-ecclaw-phase149-final-2026-11-28.md`。
> 基线：L1 = run183 = **3076 PASS / 0 FAIL / 3 SKIP**（107 套；对拍 run182 3072/4/3 → **零新红**）。
> 起链：先归档旧台账（`docs\relay\ledger-archive-2026-11-28-phase148chain.json`），
> 再由**人**执行
> `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "工作台标签排序线收官" -MaxStages 4 -PlanDoc docs\plan-relay-next2.md`
> （`status=running` 只接受人起）。

## 全局纪律（沿用上一链，未变）

1. **探针先行**：选题先在达笔 asar 快照取证，结论写进 `docs/relay/stage-<N>-<短名>.md`；无铁证不开工。
2. **不跑真站套件**：phase3s / phase3q 全程不跑。
3. **回归分级**：L0 = 受影响族套件；L1 = 全量（**改了 IPC 契约就必须跑**）。契约未变 → 不跑 L1，沿用基线并在 handoff 写明。
4. **计数坑**：断言计数按套件脚本输出的 PASS/FAIL/SKIP 三元组读；新增断言**并入已有相关套件**，不新建套件文件。
5. **禁 `git add -A` / `git add .`**：逐个点名 `git add <file>`；禁 push / tag / stash / checkout / reset / clean。
6. **删文件须逐个点名**，先复述影响清单等用户 yes。
7. **中间产物只落 `C:\Temp\`**（`C:/Temp/ecclaw-verify/`）。
8. **写文档/代码走 PowerShell `[System.IO.File]::ReadAllText` / `WriteAllText`（UTF-8 无 BOM）**：
   README.md / task.md / docs/*.md = LF。
9. **交接件**：里程碑完成即写 `handoff-<topic>-<date>.md`；接力 prompt **会话内直出、不落盘**（AGENTS.md「文档分工」）。
10. **台账**：只经 `docs/relay/relay-ledger.ps1` 两段式写回（CAS + 只追加），**严禁手改**。
11. **GPU/图形与 GUI 套件**：一律 `ECCLAW_SANDBOX=1` + 独立虚拟桌面（铁律 15），OS 级断言记 SKIP。

---

## Stage 1 · 取证与候选裁定（不写产品码）

**背景（上一链已取齐的半份铁证）**：达笔渲染层 chunk `mermaid-GHXKKRXX-BVo0TXde.js` 的三段语义
（记录见 `docs/relay/stage-3-l1-diff.md` §三/§四 与 `docs/relay/stage-1-tab-drag-sort.md` §一）：

| 达笔函数 | 语义 | ecclaw 现状 |
|---|---|---|
| `gs(k)` | 落点判定 → `{beforeId, groupId, targetIndex}` | ✅ 已对齐（phase143 + phase148） |
| `sT(e)` | 组内连续重排 | ✅ 已对齐（phase142「强制组内连续」+ phase148 桶内重排） |
| `Us(k)` | **整组挪位**（顶层槽位里整段搬到新下标） | ⚠️ **纯函数 `moveGroupInOrder` 已就位，未接 UI** |

**本环要取的三份铁证（缺一不开工）**：

1. **整组拖拽的 UI 面**：达笔怎么发起「拖一个组」？（拖分组徽标？拖组内成员？）落点判定走 `Us()` 还是别的分支？
   探针目标：渲染层 chunk 里 `Us(` 的调用点 + 分组徽标的 pointer handler（**徽标真身不在 `mermaid-*.js` 之外的猜测里——phase114/120 实证「达笔 UI 真身在渲染层 chunk」，chunk 名与业务无关，须全量扫**）。
2. **顺序是否跨重启持久化**：达笔 panel session 持久化结构（`dabi-index.js` 的 localStorage `{tabs, groups, activeTabId, mode, alwaysOnTop, internalPageBases}`）
   **是否含 tab 顺序**？ecclaw 现状：**顺序只活在主进程内存 → 不跨重启**（phase148 §五.5）。
   探针目标：达笔 localStorage 键名与字段全集（**顺序字段若有 → ecclaw 要补持久化；若没有 → 不做**）。
3. **拖拽插入线预览**：达笔渲染层是否有插入线（指示落点）？phase148 §六 已记「达笔渲染层有插入线」，
   但**未取到它的绘制函数与几何口径**。探针目标：插入线的 DOM/绘制实现。

**交付**：`docs/relay/stage-1-inventory.md`（取证记录 + 三项裁定：做 / 不做 / 缺后端）、
候选取舍结论 + 本链 stage 2 的确切范围（**只做裁定了要做的那一项**）。

**门禁**：产品码零改动；`pnpm typecheck` / `pnpm build` 退出 0；L1 不跑（沿用 run183 基线）。

---

## Stage 2 · 实施（范围由 Stage 1 裁定决定）

**预期范围（以 Stage 1 裁定为准，以下为默认预案）**：

- **整组拖拽 UI**：`moveGroupInOrder` 已就位（`src/lib/tab-groups.ts`）→ 复用 phase143/148 的 pointer 基建
  （4px 阈值 / `dragRef` / `dragSuppressRef` / `.wb-tabs { user-select: none }`），
  新增「拖分组徽标 = 整段挪位」这一路落点；
- **落点三路不变**：落徽标 = 入组（phase143）／落他组标签 = 入组（phase143）／落同组标签 = 排序（phase148）。
  **整组拖拽必须是第四条独立通道**，不得复用前三条（否则会把「拖徽标」误判成「入组」）。
- **顺序持久化（仅当 Stage 1 取证到达笔有持久化才做）**：落 settings 顶层扁平键（键名待定），
  **键不能用 `tabId`**（主进程分配、跨重启不稳 —— phase144 已实证）→ 用 `partition + NUL + url` 同族口径。

**写集**：`src/lib/tab-groups.ts`（纯函数）／`src/views/Workbench.tsx`（渲染侧）／`electron/main/browser-host.ts`
（主进程顺序状态，**仅在需要持久化时**）／`electron/shared/types.ts` + `electron/preload/index.ts` +
`electron/main/host-service.ts` + `electron/main/index.ts`（**改契约才动**）／`tools/suites/phase95-e2e.cjs`
（新增断言**并入**该套件，不新建套件文件）。

**门禁**：`pnpm typecheck` 0 / `pnpm build` 0 / 新增纯函数自测 PASS / `phase95-e2e` 绿 / 受影响族绿 /
**若改了 IPC 契约 ⇒ 必须跑全量 L1（run184）并与 run183 = 3076/0/3 对拍**（逐套差分，只改断言不回退产品）。

---

## Stage 3 · 验证与门禁（全量对拍 + 候选再评估）

- **全量 L1 run184**（本链若改契约则必须跑；未改契约则沿用 run183 并写明理由）；
- **对拍 run183（3076/0/3）**：逐套差分，**零新红**为硬判据；SKIP 不等于回归；
- **达笔下一候选再评估**：把本链未做的浏览器线剩余缺口（**达笔渲染层 `browser-passwords-*.js` 明文密码存储 = 安全红线，不做**；
  `browser-group-panel-*.js` / `browser-downloads-*.js` / `browser-history-*.js` **均已由 phase122 / phase142 / phase121 对齐**）
  复核一遍 → **给下一链的候选清单**。

**交付**：`docs/relay/stage-3-l1-diff.md`（对拍表 + 候选清单 + 铁证）。

---

## Stage 4 · 收尾与交接

汇总证据 → 交接件 `handoff-ecclaw-phase<NN>-final-<date>.md` → README §5.x + task.md → 台账 `status=done`
（只经 `docs/relay/relay-ledger.ps1`，两段式 CAS）。
**current_stage 口径**：本链 4 个 Stage 全部落在 `max_stages=4` 内 → 终态 `current_stage=5 > max_stages=4`。
