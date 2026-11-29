# Stage 2 · C2 实施（拖拽让位实时预览）

> 链：`docs/relay.json`（本环只做 Stage 2 实施；台账由控制器回写，**本环未碰台账**）
> 依据：`docs/relay/stage-1-c2-inventory.md`（范围已固定）
> 目标：标签条补齐达笔同款「拖拽让位预览」（中间槽位实时让开 + 落点插入标记），**IPC 契约零改动**。

---

## 一、实施摘要（本环改了 4 个产品/测试文件 + 1 个产物）

| # | 文件 | 改了什么 |
|---|---|---|
| 1 | `src/lib/tab-groups.ts` | 新增**纯函数** `computeGiveWayOffsets` + 类型 `GiveWayItem` / `GiveWayPlan` / `GiveWayKind`（见 §二） |
| 2 | `src/views/Workbench.tsx` | ① 新增 `giveWay` / `dropCaret` 两个 state + `giveWayBaseRef`（未位移基准）；② 拖拽刚激活时 `captureGiveWayBase()` 量**一次**基准；③ 每次 `pointermove` 重算让位计划（单标签档 / 整组档各一条）；④ 松手与 `pointercancel` 归零；⑤ 渲染侧把位移写成 inline `transform`；⑥ 落点插入标记写成 `--wb-drop-caret` |
| 3 | `src/styles.css` | ① `.wb-tab` / `.wb-group-chip` 加 `transition: transform .18s ease`（拖拽中用 `.give-way-dragging` 关掉过渡）；② `.wb-tabs.give-way-dragging::after` 画落点插入细条（横排 / 竖排两套规则）；③ **零裸 hex**（全部走既有 CSS 变量） |
| 4 | `tools/suites/phase95-e2e.cjs` | 新增 **19 条断言**（并入既有套件，**未新建套件文件**），覆盖：单标签档让位 / 整组档让位 / 固定页不参与 / 松手归零 |
| 5 | `docs/relay/stage-2-c2-implementation.md` | 本产物 |

落点提交**零改动**：仍走既有 `resolveOrderDrop`（单标签）/ `resolveGroupSlotDrop`（整组）→ `reorderTab` / `moveGroupTo`。
**IPC 契约零改动**：`electron/**` 一行未碰（`git status --short -- electron` 只有两个**本环之前就已存在**的未跟踪文件）。

**19 条新断言清单**（`tools/suites/phase95-e2e.cjs`，C2 段）：

| 组 | 断言 |
|---|---|
| ① 单标签档（6） | 找到相邻两个未分组标签 / 取到坐标 / 标签条进入让位态 `give-way-dragging` / 落点标记 `--wb-drop-caret` 是 px 值 / **被拖标签自身 tx = 0** / 被挤开的标签右移 ≈ 被拖宽 + 2 |
| ② 整组档（6） | 至少两个分组 / 两个分组滚进可视区 / 取到徽标坐标与落点 / 左侧组徽标右移 ≈ 组宽 + 2 / **组内成员与徽标同量位移**（整块一起让位）/ 被拖的组自身 tx = 0 |
| ③ 固定页（4） | 找到三个相邻标签 / 取到坐标 / **固定页自身 tx = 0** / 让位落到固定页前面那个标签（固定页被跳过、不占下标） |
| ④ 复位（3） | 松手后所有标签位移归零 / 所有分组徽标位移归零 / 落点插入标记已撤除 |

---

## 二、纯函数语义（`computeGiveWayOffsets`）

```ts
export function computeGiveWayOffsets<TId = string>(
  items: GiveWayItem<TId>[],   // { id, left, width, kind: 'tab' | 'group', pinned? }
  draggedId: TId,
  targetIndex: number,         // 落点缝隙下标（在「被拖者摘掉后的序列」里）
  gap: number                  // 槽位间距（ecclaw = 2px）
): GiveWayPlan<TId>            // { tabOffsets: Map, groupOffsets: Map }
```

**语义**：把被拖槽位从「原缝隙」挪到「落点缝隙」⇒ **两个缝隙之间的槽位逐个让位一格**：

- 往右落 ⇒ 中间槽位逐个**左移** `-(被拖宽 + gap)`；往左落 ⇒ 逐个**右移** `+(被拖宽 + gap)`；
- 被拖者自身**不让位**（ecclaw 的被拖对象不跟随指针移动）；
- 让位量级 = **被拖槽位宽 + gap**（达笔 `F = 元素宽 + nT(2)`），**逐格平移、不是整段位移**。

| 早退条件 | 结果 |
|---|---|
| 被拖对象不在 live 序里（标签已关 / 槽位已删） | 空计划 |
| 被拖对象是**固定页**（pinned） | 空计划（对齐达笔 pinned 分支先 `return`） |
| `targetIndex` 越界 / 非整数 | 空计划 |
| `targetIndex === I`（落回原位） | 空计划 |

**达笔对拍**（渲染层 chunk @1178600–1180100，单标签档）：
`ie===I ? k.set('t'+he, Z.deltaX) : I<ie&&ie<=G ? k.set('t'+he, -F) : G<=ie&&ie<I && k.set('t'+he, F)`
⇒ 本函数的 `targetIndex` ≡ 达笔的 `G`；「逐格平移、不是整段位移」是达笔的硬口径，两档都逐字对齐。

**纯函数自测**（无 DOM / 无 Electron，编译后 node 直跑）：**25 PASS / 0 FAIL**，覆盖逐格 vs 整段、gap 计入、pinned 三种口径、越界 / 非整数 / 找不到被拖对象、组档与标签档分流、数字 id、入参不被修改。

---

## 三、两档口径与通道隔离

| 档 | 触发入口 | 作用对象 | 结果写哪张表 |
|---|---|---|---|
| 单标签档 | 通道三：拖标签（多成员组成员也走这条） | 中间的**标签** | `tabOffsets` |
| 整组档 | 通道四：拖组徽标 / 单成员组拖成员 | 中间的**顶层槽位**（组徽标 + 组内成员整块） | `groupOffsets` |

- 两条通道**互斥**（沿用 C3 的 `dragRef` / `groupDragRef` 隔离），没有新增第二条拖拽基建；
- ecclaw 标签条是**扁平渲染**（没有分组容器）⇒ 整组档落到「组徽标 + 组内成员一起平移」：徽标吃 `groupOffsets[组 id]`，组内成员吃同一个 `groupOffsets[组 id]`（渲染侧 `gwOwn`）；
- **固定页**两档都不参与：既不进 live 序（不占下标、也不被挤开），也不吃整组位移（`gwOwn` 加 `!t.pinned` 守卫）——与既有 `collectGroupSlots` 把固定页排除在组块几何之外的口径一致。

**本环裁定的三处等价简化**（Stage 1 遗留歧义，本环定案）：

1. 达笔的 `--group-preview-left/right` 是**组落点区间高亮的裁切区间**，**不是**拖拽预览框；ecclaw 扁平渲染没有组容器 ⇒ 等价简化为「落在插入缝上的一道细条」（`::after` 伪元素，**不加 DOM 节点**），既有 `.wb-group-chip.drop-target` 描边保留为组级落点提示。
2. 达笔第三键 `c{id}`（组徽标随组内成员补偿位移）**不做**——ecclaw 扁平渲染，徽标本就随组一起动。
3. ecclaw 的被拖对象**不跟随指针**（保持现状）⇒ 让位只作用于别的槽位，被拖者自身 tx 恒为 0（不可能与位移打架）。

**落点锚点**：复用既有中点法（`resolveOrderDrop` / `resolveGroupSlotDrop`），**不新写第二套规则**。
**基准快照**：让位会把别的槽位 translate 掉，而 `getBoundingClientRect()` 量的是**已位移**的位置 → 拖拽激活时量一次基准并缓存，之后每次 `pointermove` 都用这份（否则落点判定会越漂越远）。
**复位**：松手（`pointerup`）与 `pointercancel`（浏览器接管 / 指针丢失）都归零位移；`pointercancel` **不提交落点**（取消的拖拽不落盘）。

---

## 四、门禁表（实际结果 + 日志路径）

| 门禁 | 命令 | 实际结果 | 日志 |
|---|---|---|---|
| 类型检查 | `pnpm typecheck` | `TYPECHECK_RC=0` | `C:/Temp/ecclaw-verify/stage2-c2-typecheck.log` |
| 纯函数自测 | `tsc src/lib/tab-groups.ts` 编译后 node 直跑 | **25 PASS / 0 FAIL**，`SELFTEST_RC=0` | `C:/Temp/ecclaw-verify/stage2-c2-selftest.log` |
| 生产构建 | `pnpm build` | `BUILD_RC=0` | `C:/Temp/ecclaw-verify/stage2-c2-build.log` |
| 受影响族套件（5 套） | `ECCLAW_SANDBOX=1 ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/stage2 node tools/run-gui-suites.cjs phase95-e2e phase96-e2e phase97-e2e phase98-e2e phase81-e2e` | **552 PASS / 2 FAIL / 3 SKIP** | `C:/Temp/ecclaw-verify/stage2-c2-suites-final.log` |

套件逐条（读 `[*] PASS/FAIL/SKIP` 行计数，不读退出码）：

| 套件 | 本环结果 | 上链基线 | 判读 |
|---|---|---|---|
| `phase95-e2e` | **409 PASS / 0 FAIL / 1 SKIP** | 390 / 0 / 1 | ✅ 绿（+19 = 本环新断言全过） |
| `phase96-e2e` | 59 PASS / 0 FAIL / 2 SKIP | 59 / 0 / 2 | ✅ 绿 |
| `phase97-e2e` | 32 PASS / **1 FAIL** | 33 / 0 / 0 | ⚠️ 红，**与 C2 无关**（见 §五·2） |
| `phase98-e2e` | 25 PASS / 0 FAIL | 25 / 0 / 0 | ✅ 绿 |
| `phase81-e2e` | 27 PASS / **1 FAIL** | 28 / 0 / 0 | ⚠️ 红，**与 C2 无关**（见 §五·1） |

两条红的复核证据（各自单独复跑过）：

- **phase81「PDF 默认自动渲染首页位图」**：首开 12MB PDF 时冷缓存渲染慢于脚本固定的 3.2s 等待。三次运行分别 26/2、28/0、27/1，**同一次运行内稍后的「打开后 PDF 自动渲染首页位图（恢复旧行为）」都能过** ⇒ 冷缓存计时抖动。C2 只碰标签条，不碰预览链。
- **phase97「发送有明确结果（真实回复或显式失败，不静默吞掉）」**：要本地 openclaw 内核 + provider 应答；本机当时**无内核进程** → 150s 内没有任何 bot 气泡（上链 11-28 那次是拿到 `cli_error` 气泡而 PASS）。**单独跑 phase97（不经 phase95）同样红** ⇒ 与 C2 无关。

---

## 五、未做与已知限制

1. **达笔「组落点区间高亮」未做 1:1 还原**：达笔是组容器 `:before/:after` 装饰层的裁切区间，ecclaw 扁平渲染无组容器 ⇒ 只做了「插入缝细条」这一等价简化（§三·1）。
2. **达笔第三键 `c{id}`（徽标补偿位移）未做**：ecclaw 无组容器，徽标本就随组动（§三·2）。
3. **被拖对象仍不跟随指针**：保持现状（本环未改），故让位只作用于别的槽位（§三·3）。
4. **落点区间高亮与拖拽预览框**：达笔**没有**拖拽预览框元素，别按「预览框」去找（Stage 1 已证伪）。
5. **让位是逐格平移、不是整段位移**：跨多槽位时中间每一槽各让一格（不是累计），这是达笔硬口径（纯函数自测第 ⑫ 条钉住）。
6. **竖排标签栏**：让位沿轴切换（横排走 X、竖排走 Y）已实现，但**竖排不入整组通道**（沿用 C3 的 `!T` 早退），故竖排只有单标签档。

### 环境坑（留给后续链，**不是**产品缺陷）

- **跑批器残留实例**：跑批器收尾的 `stopPort(9238)` 没有把 electron 子进程收干净 → 残留实例占着真实 profile → 下一次起实例冲突 → 套件在 `host.tabs()` 的 CDP evaluate 上超时，表现为 `(list || []).find is not a function` **崩在第一段**（PASS=0/FAIL=0）。处置：手动清掉所有 `--remote-debugging-port=9238` 的残留 electron 主进程后复跑即恢复。**看到某套件 PASS=0 FAIL=0 先查残留实例，别当回归。**
- **phase81 首开大 PDF 冷缓存**：见 §四。
- **phase97 依赖本地内核 + provider**：内核没起来就是空回复（不静默吞掉的反面：什么都不来）。

---

## 六、L1 决策理由（不跑全量 L1）

- `electron/**` **零改动**（契约未变）⇒ 沿用上链基线 **run183**（107 套 / 3076 PASS / 0 FAIL / 3 SKIP）。
- 本环只动渲染层（`src/lib` 纯函数 + `src/views/Workbench.tsx` + `src/styles.css`）+ **并入既有** `phase95-e2e` 套件的断言 → 受影响族 = 浏览器工作台族（phase95/96/97/98/81），已按上表全跑。
- 断言数从 390 涨到 409，**没有新建套件文件** ⇒ 不新增跑批面。

---

## 七、给 Stage 3 的提示

1. **可复核点**：① 让位计划的两档分流（单标签档 vs 整组档）在 e2e 里是**可观察**的（tx 数值 + 徽标/成员同量）——Stage 3 若要再改，让位断言直接并进 `phase95-e2e` 的 C2 段，不要另起套件；② 落点插入标记目前只有「有/无 + 是 px 值」的粗断言，Stage 3 若要验位置，得先想清楚「标签条内容坐标 vs 视口坐标」的换算口径（`.wb-tabs` 可横向滚动，`toStripPos` 已做换算）。
2. **别重复**：纯函数自测脚本在 `C:/Temp/ecclaw-verify/stage2-c2-selftest.cjs`（25 条），Stage 3 若动 `computeGiveWayOffsets`，**先跑它**再跑套件。
3. **环境坑**：跑批前先确认没有残留的 `--remote-debugging-port=9238` electron 实例（见 §五）。
4. **候选提醒**：达笔侧仍有未取证的让位相关行为（如「被拖者跟随指针」的 `deltaX` 档、落点区间的精确裁切），Stage 1 已把它们列为未做；下一环若要 1:1 对齐，**先在达笔 chunk 里取原文铁证**，别照猜。

---

## 八、非技术语言简述

拖动浏览器标签页时，中间的标签会实时让开一段，把落点位置直接演出来；拖动一个分组时，整组标签会作为一个整体让位，而不是散开。落点处会出现一道细竖线提示「插到这里」，松手后所有标签立刻回到原位，不留痕迹。整个改动只发生在界面表现层，没有改任何底层通信方式，也不影响原有的分组、排序和持久化行为。
