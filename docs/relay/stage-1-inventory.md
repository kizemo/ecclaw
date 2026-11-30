# Stage 1 · C11 取证与范围裁定（产品码零改动）[1130-1449]

> 链：relay-chain-20261130-144912 · link relay-01of04 · 基线 run186 = 3148 PASS / 0 FAIL / 5 SKIP（107 套）
> 目标句（B33 已裁决「A、B都完成」）：C11 = 消除标签页瞬时掉组（快照补运行时归属）+ 补齐标签分组拖拽剩余 4 条口径；两条都验收后收尾。
> 旧 C10 链同名产物在 git 历史（`d176516`），本文件为 C11 链覆写（C10 链既有惯例）。
> 本环产品码零改动；门禁证据见 §8。

## 1. A 取证：瞬时掉组根因链（file:line 实证，2026-11-30 读码）

### 1.1 归属数据流现状

- `electron/shared/types.ts:1158-1171` — `BrowserPanelSnapshot` 载荷字段：`mode / alwaysOnTop / tabs / activeTabId / groups / groupEntries`。**没有任何运行时 tabId→groupId 字段**。
- `electron/shared/types.ts:1148-1152` — `BrowserPanelGroupEntry = { key, groupId }`；key = 派生键 `tabGroupKey(partition, url)`（`src/lib/tab-groups.ts:375-377`，分隔符实际是**空格**不是注释所称 `\0`——注释与实现不符，行为以代码为准）。
- `electron/main/browser-host.ts:1010-1020` — `panelSnapshot()` 的 `groups/entries` 来自 `readPersistedGroups()`＝**从盘上 settings 键 `browserTabGroups` 现读**。tabs 取 `this.tabs()`（运行时实时，导航即刻带新 URL）。
- `src/browser-detached/main.ts:104-108,157-178` — 分离窗 `groupIdOfTab()` 只做 `entries.get(tabGroupKey(tab.partition, tab.url))` 的 key 对拍；`renderTabs` 每收到快照就整条重画。**分离窗无运行时归属 state**。
- `src/views/Workbench.tsx:407` — 主窗运行时权威归属 `tabGroupOf: GroupAssignment`（tabId→groupId）住在渲染侧 React state；`Workbench.tsx:1216-1237` — 写回 effect：`serializeGroupState` 用**当前 URL** 重算 key → `api.settings.set` 落盘（React effect + IPC + 盘写 + 下次广播，多跳异步）。
- 广播触点：`electron/main/index.ts:397,428,440,467,476,486,775`（did-finish-load / detach / merge / tab 事件等）。**settings.set 之后没有定向立即广播**——恢复要等下一次任意原因触发的广播。

### 1.2 掉组时序（闪烁窗口的成因）

1. 标签导航 → 主进程 `tab.url` 即刻变新 → 广播快照（tabs 新 URL，groupEntries 仍旧 key）。
2. 分离窗 `groupIdOfTab` 用新 key 查旧 entries → miss → 该标签渲染成未分组单段 = **瞬时掉组**。
3. 主窗 effect 写回新 key 的条目落盘 → 下一次广播（任意触发）→ 恢复。**窗口长度 = 2→3 之间的异步跳数 + 广播时机**，不可控。
4. 主窗自身不闪：state 是 tabId 键控的 `tabGroupOf`，与 URL 无关。
- 结论：掉组不是持久性缺陷（C10 R1 口径维持），根因 = **快照载荷缺运行时归属，分离窗被迫用会随导航漂移的派生键做权威对拍**。

### 1.3 复现与断言方案（stage 2/3 用）

- 静态：`groupIdOfTab` 优先读 `snap.tabGroupOf` 的代码路径断言（DOM：导航中 `wb-tab[data-group-id]` 不掉）。
- 动态：分离窗场景（phase95 套件既有分离窗段），对已分组标签 `host.open/导航` 到 mock 站（8897/8898 夹具），在导航事件后立即拉 `wb-tab-*` 的 `data-group-id` 断言仍在组。
- 不新建套件：断言并入 `tools/suites/phase95-e2e.cjs`。

## 2. B 取证：C2 剩余 4 条口径对拍

达笔原文铁证沿用 `docs/relay/stage-1-c2-inventory.md`（chunk `mermaid-GHXKKRXX-BVo0TXde.js`，本环核该文档在库、偏移与语义未变），此处不重复粘贴，只列 ecclaw 现状差量：

| # | 口径 | 达笔铁证位置（stage-1-c2-inventory.md） | ecclaw 现状（本环实测） | 差量 |
|---|---|---|---|---|
| ① | 落点细条坐标换算 | §2.2 he/Ce=组内相对 inset；§2.3 CSS 裁切 | `Workbench.tsx:1528-1537 toStripPos`（视口→内容坐标，含 scrollLeft/scrollTop）；`:1584-1593,1621-1628` caret=缝隙左/上边，落尾=右/下边+gap；`styles.css:882-898` `::after` 横/竖两版 | 换算已实现；**缺位置断言口径**（套件须按内容坐标断言，含滚动后场景）+ 缝隙口径对拍注释 |
| ② | `deltaX` 被拖者跟随指针 | §2.4 `ie===I → k.set('t'+id, Z.deltaX)`；group 档同 `k.set(Ce, Z.deltaX)`；§2.5 pointermove 即更新（无节流，阈值 jne=4） | `Workbench.tsx:420-427` tabDrag/groupDrag 仅记 id+起点；被拖者只 `opacity:.5`（`styles.css:865` 族），transform 恒 0 | **未做**。tn Map 本就把被拖者单列一档，让位位移与跟随位移不冲突，可叠加 |
| ③ | `--group-preview-*` 精确裁切 + `c{id}` 徽标补偿 | §2.1-2.3 裁切语义；§2.4 `c{id} = min(余成员 left+t位移) - he[0].left`（被拖成员出组时徽标跟剩余成员） | `GiveWayPlan` 只有 tabOffsets/groupOffsets 两表（`tab-groups.ts:674-679`）；徽标 `Workbench.tsx:3097-3110` 只吃 groupOffsets——**单标签档拖出组员时徽标无位移**，与成员脱开 | c{id} **未做**；`--group-preview-*` 1:1 裁切因 ecclaw 扁平渲染**无组容器**不照搬 DOM（C2 裁定维持），以 c{id}+现有细条为等价 |
| ④ | 竖排整组档 | group 档 `translate${T?"Y":"X"}`（§2.1）；单成员组 `!T` 仅横排（§2.4/记忆） | 单成员组入口已有 `!vertical` 门（`Workbench.tsx:1707`，对齐 `!T`）✓；`computeGroupGiveWay` 已传 axis ✓；chip transform 已分轴 ✓；**`captureGiveWayBase:1519-1524` 的 slots 只带 left/right（`collectGroupSlots` 返回值是否含 top/bottom 未证）** | 竖排下 `resolveGroupSlotDrop` 若无 top/bottom 会跳过全部槽位 → 落点恒 null → 整组让位在竖排静默失效。**stage 2 第一步核 `collectGroupSlots`**，缺则补 |

## 3. 写死裁定

### J1 · A 载荷字段与归属口径

- `BrowserPanelSnapshot` 新增 **`tabGroupOf?: Record<number, string>`**（运行时 tabId→groupId）。
- 分离窗归属判定改为：`snap.tabGroupOf?.[tab.tabId] ?? entries.get(tabGroupKey(...)) ?? null`——运行时优先，key 对拍降级为兼容回退。
- 快照 `groups` 定义同享运行时优先（report 载荷带 groups，避免新组名/色落盘前分离窗拿不到）。

### J2 · A 上报通道与全量 L1

- 新 IPC：`ipcMain.handle('browser:cmd:sync-groups', ...)`（invoke，渲染→主），载荷 `{ groups: TabGroup[], tabGroupOf: GroupAssignment }`；主进程存 `BrowserHost` 单例内存字段（**不落盘**，持久化语义不变）。
- 主窗上报点：挂在既有写回 effect（`Workbench.tsx:1217`）同段落，state 变化即 invoke；关闭标签后 `pruneAssignment` 口径由主窗 state 自然收敛。
- `panelSnapshot()`：有运行时缓存 → `groups`/`tabGroupOf` 出缓存，`groupEntries` 照旧出盘（重启恢复语义零改动）；无缓存 → 现行为。
- preload 增 `browser.syncGroups(payload)`（复用 `browser:cmd:*` 扁平通道族，模式照抄 detach/merge）。
- **触 IPC 契约 ⇒ 全量 L1 必跑**（计划已预判），对照 run186 = 3148/0/5。

### J3 · B 四条做/不做

| 条 | 裁定 | 实现口径 |
|---|---|---|
| ① 细条坐标 | **做（断言收口）** | 不改换算逻辑；phase95 断言按内容坐标（读 `--wb-drop-caret` 值，非视口 rect），补「滚动后拖拽」边界用例 |
| ② deltaX 跟随 | **做** | 拖拽 state 增 `deltaX/deltaY`（pointer−start，激活阈值 4px 对齐 jne）；被拖槽位 style transform = translate（分轴）；让位 plan 对被拖者不写位移（computeGiveWayOffsets 已排除 draggedId）⇒ 两位移天然不打架；松手清零（与 clearGiveWay 同点） |
| ③ c{id} 徽标补偿 | **做（tn Map 第三表）** | `GiveWayPlan` 增 `chipOffsets: Map<string, number>`；纯函数口径照达笔：单标签档拖出某组成员时，该组 chip 位移 = `min(余成员 left + tabOffset) - 首成员 left`；`--group-preview-*` 1:1 裁切 **不做**（无组容器，维持细条等价——C2 §3.1 裁定延续，理由在 stage-1-c2-inventory.md） |
| ④ 竖排整组档 | **做（补差量）** | stage 2 先核 `collectGroupSlots` 是否带 top/bottom，缺则补竖排 rect；单成员组 `!vertical` 门保持（已对齐 `!T`） |

### J4 · 通道互斥不回归

- `dragRef`/`groupDragRef` 互斥（phase151 铁律）：②的 deltaX 各自挂在对应 ref 的 move 回调，两通道不共享位移 state 字段名（tabDrag.delta vs groupDrag.delta）。
- 让位只在拖拽中存在、pointerup 复位、pinned 不参与：三条既有口径不动。

### J5 · 红线

- 零新增依赖；MCP 工具恒 27（sync-groups 是内部 IPC，不暴露为 MCP 工具——stage 2 用既有 MCP 计数断言自证）；不碰明文密码页；**会话持久化不回归**：`browserTabGroups` 落盘键、serialize/parse/merge 语义零改动，运行时上报纯内存。

### J6 · 兼容性（旧载荷缺字段回退）

- `tabGroupOf` 为可选字段：盘上无运行时缓存（主窗未加载/未上报）→ 分离窗走 key 对拍 = 现行为（闪但不错）。
- 旧渲染侧收到新快照：多余字段自然忽略。IPC handle 新增不破坏既有通道。

### J7 · Stage 2 写集（逐文件，唯一允许改动面）

| 文件 | 改动 |
|---|---|
| `electron/shared/types.ts` | BrowserPanelSnapshot 增 `tabGroupOf?` |
| `electron/main/browser-host.ts` | 运行时 groups/assignment 缓存 + panelSnapshot 优先输出 |
| `electron/main/index.ts` | `browser:cmd:sync-groups` handle + 上报后广播 |
| `electron/preload/index.ts` | `browser.syncGroups` 暴露 |
| `src/views/Workbench.tsx` | 上报 effect；②delta 跟随；③chipOffsets 消费；④collectGroupSlots 补竖排 rect |
| `src/lib/tab-groups.ts` | GiveWayPlan 增 chipOffsets + computeGiveWayOffsets 第三表口径 |
| `src/browser-detached/main.ts` | groupIdOfTab 运行时优先 + groups 定义优先 |
| `src/styles.css` | 被拖者跟随位移过渡样式（零裸 hex，复用 --wb-*） |
| `tools/suites/phase95-e2e.cjs` | A 掉组断言 + B 四条断言并入（不新建套件） |
| `docs/relay/stage-2-inventory.md` | 本环产物 |

## 4. Stage 2 风险与坑（必读）

1. **上报死循环**：Workbench 上报 effect 若依赖 tabs 会造成「导航→上报→广播→…」放大；上报只在 `groups/tabGroupOf` 变化时发（依赖数组收紧），广播节流由主进程既有触点承担。
2. **tabGroupKey 注释骗人**：注释说 `\0`，实现是空格（types.ts:1148 / tab-groups.ts:374-377）——别按注释改实现，改了就对不上盘上数据。
3. **transform 矩阵读值**：断言 `getComputedStyle().transform` 是 `matrix(...)`，解析 tx/ty 比对（C2 坑 11 延续）。
4. **被拖者跟随与让位复位**：pointerup 必须同时清 delta 与 giveWay（同点 clearGiveWay），否则松手错位。
5. **竖排 caret**：`--wb-drop-caret` 竖排吃 y（Workbench.tsx:3059）——④补 rect 后回归测这一处。
6. **collectGroupSlots 是本环唯一未读实现体**（④差量落点），stage 2 开工第一步先读它。
7. **全量 L1**：A 触契约 ⇒ 必跑（J2）；起批前起 8897/8898 夹具；跑批禁第二实例。
8. `host-service.ts:254 hostPanelSnapshot()` 透传新字段无害，但若有 schema 校验点需同步——stage 2 grep 确认后处理（预计零改动）。

## 5. 下一环输入清单

- 本文件 = stage 2 唯一规格源（J1-J7 + §4）。
- 参考：`docs/relay/stage-1-c2-inventory.md`（达笔原文）、`docs/relay/stage-4-inventory.md` §5-§6（R1 登记原文）、`handoff-ecclaw-phase155-final-2026-11-30.md`。

## 6. 本环写集自证

- 唯一仓库改动：`docs/relay/stage-1-inventory.md`（本文件）+ `docs/relay.json`（仅经闸门追加）。
- 产品码（src/electron/tools）零改动；README/task.md 未动。
- 未执行任何 git 写；未起环前 renew 锁；中间日志 `C:/Temp/ecclaw-verify/stage1-c11-typecheck.log`（仓库外）。

## 7. 门禁证据（本环实测）

```
$ pnpm typecheck
tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit
RC=0
```

- 本环零产品码改动，build/L1 证据沿用 run186（链起点，README §5.160 记录在案）。

## 8. 编码自检

- 本文件：UTF-8 无 BOM + 纯 LF。
