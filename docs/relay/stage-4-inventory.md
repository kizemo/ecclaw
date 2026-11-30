# Stage 4 · C11 收尾与交接 [1130-1449]

> 链：`relay-chain-20261130-144912` · link relay-04of04（终环）· 计划 `docs/plan-relay-next8.md`
> 目标：C11 标签页归属稳定性（A）+ 分组拖拽收口（B：C2 剩余 4 条口径）
> 输入：`stage-1-inventory.md`（J1–J7）· `stage-2-inventory.md`（A/B 实施）· `stage-3-inventory.md`（run188 门禁）
> 本环：文档 + 台账收尾；产品码零改动、零套件运行、无起环、无 git 写操作。

## 1. 结论摘要

1. **C11 四环收官**：stage 1 取证裁定（J1–J7，产品码零改动）→ stage 2 实施 A+B（9 文件）→
   stage 3 全量 L1 门禁 → stage 4 收尾（本环）。
2. **A 已闭环**：快照载荷增运行时 `tabGroupOf`，内部 IPC `browser:cmd:sync-groups` 上报 + 主进程运行时缓存，
   分离窗运行时优先、旧载荷回退派生键；上报 effect 不依赖 `tabs`，消除自放大。
3. **B 四条已收口**：①细条内容坐标（断言口径）②`deltaX/deltaY` 跟随指针 + 松手归零
   ③`c{id}` 徽标补偿位移（1:1 组预览裁切不移植，平铺渲染无组容器）④竖排整组档 product-zero-change（补套件守卫）。
4. **stage 3 唯一产品修复**：`Workbench.tsx` `collectDropZones(excludeTabId)` 剔除被拖标签自身，
   修复「拖到空白仍判 self、永远移不出分组」（run187 首轮 8 条级联红的根因）。
5. **门禁全绿**：typecheck / build / node --check / git diff --check 均 RC=0；
   全量 L1 **run188 = 3175 PASS / 0 FAIL / 4 SKIP（107 套，0 红）**。
6. **台账**：本环经闸门写 `stage_done=4` + `bump_current_stage` + `set_status=done` + 清空 `next_session_id`，
   链终止，不起下一环。

## 2. 各环交付与证据

| 环 | 交付 | 关键结论 |
|---|---|---|
| stage 1 | `docs/relay/stage-1-inventory.md` | A 根因链（派生键漂移 + 盘读组定义 + 运行时归属只在 Workbench state）；B 四条对拍达笔原文；裁定 J1–J7 + stage 2 写集 |
| stage 2 | `docs/relay/stage-2-inventory.md` | 9 文件 +406/−22；`tabGroupOf` / `sync-groups` / 运行时缓存 / 分离窗运行时优先；B②③ 落地、B④ 零产品改动；typecheck/build 绿 |
| stage 3 | `docs/relay/stage-3-inventory.md` | run188 3175/0/4；对拍 run186 仅 phase95 503→529（+26 C11 断言）与 phase96 条件 SKIP 转 PASS；修复 stage-2 drop-zone 回归 |
| stage 4 | 本文件 | README §5.161 + §8 / task.md 第一百五十六阶段 / 台账 done / 终版 handoff |

## 3. 最终改动清单（工作树，未 commit —— git 属人工验收点）

- `electron/shared/types.ts` — `BrowserPanelSnapshot.tabGroupOf?` + `EcclawApi.browser.syncGroups`。
- `electron/main/browser-host.ts` — 模块级 `RuntimeGroupCache` + `setRuntimeGroupCache()`；`panelSnapshot()` 优先出运行时值。
- `electron/main/index.ts` — `browser:cmd:sync-groups` handler + 补一次 `browser:panel-snapshot` 广播。
- `electron/preload/index.ts` — `browser.syncGroups`。
- `src/views/Workbench.tsx` — 上报 effect（依赖不含 tabs）；拖拽 `dx/dy` 跟随；`collectDropZones(excludeTabId)` 修复。
- `src/lib/tab-groups.ts` — `GiveWayPlan.chipOffsets` + `GiveWayItem.groupId`（第三表）。
- `src/browser-detached/main.ts` — `groupIdOfTab` 运行时优先 + 派生键回退。
- `src/styles.css` — `.wb-tabs.give-way-dragging` 禁过渡。
- `tools/suites/phase95-e2e.cjs` — C11 A/B 断言并入（未新建套件）。

**红线确认**：MCP 工具恒 27（sync-groups 为内部 IPC）；零新增依赖；会话持久化语义未动。

## 4. 门禁证据（stage 3 实测，本环未重跑）

- `pnpm typecheck` RC=0；`pnpm build` RC=0；`node --check` RC=0；`git diff --check` RC=0。
- `ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs` = **3175 / 0 / 4（107 套）**。
- 对拍 run186 = 3148/0/5：phase95 503/0/2 → 529/0/2；phase96 59/0/2 → 60/0/1；其余 105 套逐字一致。
- 环境纪律：跑前起 8897/8898 夹具；跑批期间无第二个 ecclaw 实例。
- 日志：`gui-summary-run188.txt`、`run18{7b-f,8}-console.log`（`C:/Temp/ecclaw-verify/`，仓库外）。

## 5. 文档与台账

- `README.md`：§5.160 之后新增 **§5.161**（第一百五十六阶段 · 接力 C11 链 Stage 1–4）；
  导航行「155 个阶段 / §5.160 为最新」同步为 156 / §5.161；§8「当前状态」改为 C11 收官 + run188 新基线。
- `task.md`：新增 **第一百五十六阶段** 小节（置于第一百五十五阶段之后）。
- `docs/relay.json`：经 `relay-ledger.ps1` 闸门提交 `stage_done=4` + `bump_current_stage` +
  `set_status=done` + `next_session_id=""` + `ledger_docs_append` 本文件 + 收官 note。
- 终版 handoff：`handoff-ecclaw-phase156-final-2026-11-30.md`（仓根，`.gitignore` 已忽略 `handoff-*.md`，不入库）。

## 6. 未决项（显式保留）

- **B③ 1:1 组预览裁切**：达笔 `--group-preview-*` 精确裁切需组容器渲染，本链平铺渲染不移植；
  保留为下一链候选（属渲染模型改造）。
- **历史遗留未跟踪物**：`electron/shared/{types,clear-data}.js`、`src/logo_ec.psd` 非本链产物，
  是否入库 / 清理属人决策（agent 不删用户文件）。

## 7. 下一链候选

1. **B③ 组容器渲染 + 1:1 预览裁切**（`--group-preview-*` 真实裁切值）。
2. **分离窗遗留**：R6 分离窗查找条无可见反馈（达笔有）；分离窗自身窗口控件补齐。
3. 安全红线不变：明文密码页不做；已保存密码无后端不做。

## 8. 写集自证

- 本环仅写：`docs/relay/stage-4-inventory.md`、`README.md`、`task.md`、`docs/relay.json`（仅经闸门）、
  仓根 handoff（未跟踪）。
- 产品码本环零改动；stage 2/3 的 9 文件写集仍待人工 commit；未执行任何 git 写操作。
- 终态台账：`status=done`、`current_stage=5`；`current_stage > max_stages` 是完成信号（铁律 11），
  闸门只允许 bump 不允许回退，不为此改写台账。

## 9. 编码自检

- 本文件：UTF-8 无 BOM + LF。