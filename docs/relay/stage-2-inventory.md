# Stage 2 · C11 实施 A+B [1130-1449]

> 链：relay-chain-20261130-144912 · link relay-02of04 · 基线 run186 = 3148 PASS / 0 FAIL / 5 SKIP（107 套）
> 规格源：`docs/relay/stage-1-inventory.md`（J1–J7 + §4）。本环严格按 J7 写集实施，产品码已改动。
> 时间：2026-11-30 15:26 (+08)。

## 1. A：瞬时掉组根除（J1/J2/J6）

- `electron/shared/types.ts`：`BrowserPanelSnapshot` 增可选 `tabGroupOf?: Record<number, string>`；`EcclawApi.browser` 增 `syncGroups(payload)`。
- `electron/main/browser-host.ts`：模块级 `RuntimeGroupCache {groups, tabGroupOf}` + `setRuntimeGroupCache()`；`panelSnapshot()` 有缓存时 `groups`/`tabGroupOf` 出缓存，`groupEntries` 始终出盘；无缓存时字段形状与旧行为一致（不带 `tabGroupOf`）。
- `electron/main/index.ts`：`ipcMain.handle('browser:cmd:sync-groups')` 校验载荷 → 写缓存 → 复用 `broadcastToHostWindows('browser:panel-snapshot', hostPanelSnapshot())` 补一次广播。
- `electron/preload/index.ts`：`browser.syncGroups` → `invoke('browser:cmd:sync-groups')`。
- `src/views/Workbench.tsx:1248-1254`：上报 effect，依赖 `[groups, tabGroupOf, groupsLoaded]`，**不含 tabs**（防「导航→上报→广播」自放大，stage 1 §4-1）。
- `src/browser-detached/main.ts`：`groupIdOfTab` 运行时优先 `snap.tabGroupOf?.[tab.tabId]`，回退 `groupEntries` 派生键（J6 旧载荷）；组定义优先 `snap.groups`（主进程有缓存时已是运行时值）。
- `electron/main/host-service.ts:254` `hostPanelSnapshot()` 为纯透传，无 schema 校验点 → 零改动（实测 grep 确认）。

## 2. B：C2 剩余 4 条（J3/J4）

| 条 | 落点 | 实施 |
|---|---|---|
| ① 细条内容坐标 | 不改换算（`toStripPos`） | 断言按内容坐标读 `--wb-drop-caret`，并入 phase95 套件 |
| ② deltaX 跟随 | `Workbench.tsx` tabDrag/groupDrag 增 `dx/dy`；渲染 `followTab/followChip/followGroup`；`styles.css` `.wb-tabs.give-way-dragging` 禁过渡 | pointermove 更新、pointerup 随 `clearGiveWay()` 清零；被拖者与让位位移叠加（computeGiveWayOffsets 本就不写被拖者） |
| ③ c{id} 徽标补偿 | `tab-groups.ts` `GiveWayPlan.chipOffsets` + `computeGiveWayOffsets` 第三表；`GiveWayItem.groupId` | 单标签档拖出组员：chip 位移 = `min(余成员 left + tabOffset) − 首成员 left`；`--group-preview-*` 1:1 裁切仍不做（无组容器） |
| ④ 竖排整组档 | **产品零改动** | `collectGroupSlots`（Workbench.tsx:1408-1452）组槽位已带 top/bottom；`resolveGroupSlotDrop` 在 `axis==='y'` 用纵向中点；单成员组 `!vertical` 门既有。仅补套件守卫断言 |

- 通道互斥保持：`dragRef` / `groupDragRef` 各自位移字段，松手同点复位；pinned 不参与让位与跟随（J4）。

## 3. 套件断言（不新建套件）

- `tools/suites/phase95-e2e.cjs`：新增 225 行。
  - C11 A：静态接线 6 条（载荷/IPC/preload/缓存/分离窗运行时优先/上报不依赖 tabs）+ 动态（建组→分离窗按运行时归属渲染→导航改 URL→仍保持分组）。
  - C11 B①：caret 内容坐标（含 scrollLeft）对拍；B②：被拖标签变换 ≈ 指针位移且松手归零；B③：拖出组首成员时 chip 位移 ≈ 首/次成员间距；B④：竖排下拖组徽标沿 y 跟随、相邻组 ty≠0（可视区不满足则显式 SKIP）。
- 未运行 L1（stage 3 专职）。

## 4. 门禁证据（实测，仓库根）

```
pnpm typecheck            # tsc node + web，RC=0（本环复跑独立确认）
pnpm build                # electron-vite build，RC=0（main 658.01 kB / renderer 1,433.74 kB）
node --check tools/suites/phase95-e2e.cjs   # RC=0
git diff --check          # 只有 LF/CRLF 提示，无空白错误
```
- 日志：`C:/Temp/ecclaw-verify/stage2-{typecheck,build,nodecheck}-final.log`（仓库外）。
- MCP 工具数未变（sync-groups 是内部 IPC，不注册 MCP）；零新增依赖。

## 5. 偏差与台账修复

1. 运行时缓存放在 `browser-host.ts` 模块级（`BrowserHost` 单例实际在 host-service，不在写集）；`panelSnapshot()` 同模块读取，行为等价。
2. B-④ 套件为守卫式（两个徽标未同时进入竖排可视区 → SKIP，不造假红）。
3. **台账结构缺口**：本链 `stages[]` 只有 id=1，上一环未 append stage 2 却把 current_stage 推到 2。本环先经闸门 append stage 2（pending），再以 stage_done=2 收官；并在收官 patch 追加 stage 3 条目，恢复「收官即追加下一环」的家规口径。

## 6. Stage 3 输入与风险

- 必读：本文件 + `docs/relay/stage-1-inventory.md`（J1–J7）+ 计划 §Stage 3。
- 全量 L1 必跑（A 触 IPC 契约）；先起 8897/8898 夹具，跑批禁第二实例；对照 run186。
- 预判风险（发现即归因，不回退产品迁就断言）：
  1. Workbench 挂载后首次上报可能先发空 `{groups:[],tabGroupOf:{}}`（`groupsLoaded` 已门控，风险低）→ 留意分离窗早开场景。
  2. B②松手归零断言在基础过渡样式下可能读到中间值（新规则只对 `.give-way-dragging` 禁过渡）；若红先判定断言时序。
  3. B③期望值假设第二次成员不被让位（拖到最左/最右时成立）；若素材组位于中间需核对。
  4. B④依赖竖排切换与两徽标同屏，素材不足按既有惯例 SKIP（SKIP≠回归）。
  5. `src/lib/tab-groups.ts` 含字面 NUL（`tabGroupKey`，HEAD 即存在，offset≈14154）→ ripgrep 视作 binary；**不要「修」**，两端口径已一致。
- 收官补丁若还需 append stage 4，请照本环 §5-3 口径操作（stage_done 与 append_stage 不能同补丁关同一 id；先 append 后 done）。

## 7. 本环写集自证

- `git diff --stat`（9 文件，+406/−22）：types.ts、browser-host.ts、index.ts、preload/index.ts、Workbench.tsx、tab-groups.ts、browser-detached/main.ts、styles.css、phase95-e2e.cjs。
- 写集外产品码零改动；docs 仅本文件 + `docs/relay.json`（仅经闸门）。
- 未做任何 git 写操作（commit/push/tag/stash/checkout 全未执行）。

## 8. 编码自检

- 本文件：UTF-8 无 BOM + LF。