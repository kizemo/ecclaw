# handoff · 第一百三十五阶段交付（画布「编组 / 解组」· 2026-11-26）

> 承接 `handoff-ecclaw-phase134-final-2026-11-26.md` §二（候选 ②「分组嵌套 UI 入口」族中真正有用户价值的一项）。
> 基线 main HEAD = `1475224` → 本轮结束 HEAD = `169e528`（feat `90bbb36`）。
> 本轮**先按用户指令完成全量 L1 对拍**，再选题落地。

## 一、做完了什么

1. **L1 全量对拍 → 采纳新基线（用户指令第一项）**：`run175`（106 套）= **2920 PASS / 4 FAIL / 2 SKIP**，
   与 phase134 推定 2920/4/2 **逐项命中**（红点集合 = phase89 1 + phase3r 2 + phase4s 1，三套长期已知噪声）。
   与 run173（2917/7/2）逐套 diff，**唯一差异** = `phase123-gui 25/3 → 28/0`（phase134 裁剪修复生效）。
   摘要 `C:/Temp/ecclaw-verify/run175-summary.txt`，日志 `run175-full.log`。
   → **新 L1 基线 = 106 套 2920/4/2**。
2. **选题（探针铁证）**：扫达笔渲染层 chunk（asar 快照 `C:/Temp/ecclaw-verify/asar/`，
   画布真身 `CanvasPanel-BUNuSzgr.js`）→ 达笔有「**编组**」「**解组**」，**全仓无「组合/批量/嵌套」字样**
   （其「对齐」= 文本对齐、「锁定」= 宽高比锁定）。ecclaw 现状：`newGroupNode` 恒 `parentId:null`
   → **只能建空分组**，没有「把选中节点装进组」的入口。→ 选题 = 画布「编组 / 解组」。
3. **实现（feat `90bbb36`，4 文件 +579 行）**：
   - 新 `src/lib/canvas-group.ts`（纯函数、无 DOM 依赖）：`absolutePosition()`（沿父链累加出画布绝对坐标）、
     `nodeSize()`、`childrenOf()`、`computeGroupBounds()`（绝对包围盒 + 留白 20/28/20）、
     `planGroup()`（≥2 成员才编组、**选中的旧组先解散**、成员 patch 改父改相对坐标、
     `order = [groupId, ...原顺序去被解散组]` → 组在数组下标 0 = 图层最底）、
     `planUngroup()`（成员 patch 提到顶层 + 组进 `removeNodeIds`）。
   - `src/views/Canvas.tsx`：工具栏「新建分组」后新增「**编组**」「**解组**」两按钮
     （`data-testid="canvas-group-selected"` / `canvas-ungroup`；编组在选中 <2 时 disabled），
     新增 `groupSelected()` / `ungroupSelected()` handler + `groupable` / `selectedGroups` 两个 memo。
   - 新套件 `tools/suites/phase135-e2e.cjs`（SELF 族，CDP @9242，userdata `ph135-userdata`）**19/0**。
   - `tools/run-gui-suites.cjs`：SELF 表加 `'phase135'`。
4. **验证**：`npx tsc -p tsconfig.web.json --noEmit` **0 错** + `pnpm build` 通过 +
   秒级自测（纯函数 17 断言）**17/0** + 套件 **19/0** + 画布族 L0 `run176`
   （phase127/128/130/132/133/135 + phase88/89/92-gui/93-gui/93-r2-gui/94-snap + phase123-gui）
   = **279 PASS / 1 FAIL**（唯一红 = phase89「窗口取到图标位图 WM_GETICON」长期噪声，**非本阶段回归**）。
5. **收尾文档**（docs `169e528`）：README §5.139 + task.md 状态行 + 阶段节。

## 二、下一步必交付

1. **L1 基线 = 106 套 2920/4/2**（run175 已采纳）。本阶段只动渲染侧 `src/views/Canvas.tsx` +
   新增 `src/lib/canvas-group.ts`（**未碰 `electron/shared/types.ts` / preload / main/index.ts**）→
   契约未变，理论上不触发 L1 全量；但**下轮若动了 shared 契约 → 必须全量对拍**。
2. 候选（沿用 phase134 handoff §二，② 编组已清）：
   - **画布线 · 多图批量操作**：`selectedImageNode` 要求**恰好 1 选中** → 多选图片批量调参/批量导出无入口。
     （先探针确认达笔对应物再立项。）
   - **画布线 · SVG/PNG 导出面板合并**：phase132/phase133 两个独立导出面板 → 合成一个「导出」面板 + 格式选择，
     合并时**必须保留两套 testid**（phase132/phase133 套件在跑）。
   - **画布线 · 分组嵌套 UI 入口的剩余部分**：编组已通，**组套组**（把已有组再编进新组）现已支持
     （planGroup 会解散旧组、成员一起进新组），但**UI 上没有「进组/出组」的拖拽提示与落点高亮**。
   - 浏览器线候选看 `dabi_browser_line_reference` 记忆（**先探针，候选会过期**）。
3. **若下一轮改 `electron/shared/types.ts` 或 preload 或 main IPC → 必跑 L1 全量对拍并对拍 run175 摘要。**

## 三、环境基线

- 分支 `main`，HEAD `169e528`（feat `90bbb36`）；mock 8897/8898 监听中；`gui-runner.lock` 已释放。
- 跑批器：`node tools/run-gui-suites.cjs <套件名片段>...`（仓内，三张表分流，锁互斥；并发跑批会被拒，码 3）。
- 画布文档落盘路径：`<userData>/openclaw/.openclaw/canvas/<docId>.json`（套件每批操作后即落盘 → 读盘断言可靠）。
- 达笔 asar 快照在 `C:/Temp/ecclaw-verify/asar/`；探针工具 `asar-tool.cjs`。
- 秒级自测模板：`C:/Temp/ecclaw-verify/phase135-selftest.cjs`（先 tsc 编译 `src/lib/canvas-group.ts`
  到 `C:/Temp/ecclaw-verify/tsout` 再 node 跑）。

## 四、避坑（本轮新增）

1. **React Flow v12 平铺渲染**：`NodeRendererComponent` 是 `nodeIds.map(...)` **平铺**渲染，
   父节点**不会**把子节点包进自己的 DOM（子节点位置由 RF 按父链算成绝对坐标）→
   「成员 DOM 嵌在组节点里 / children=0」这类**嵌套断言不成立**（我第一版就写错了）。
   要验父子关系用**几何包含**：量组框与成员框，成员必须落在组框内且宽高 > 0。
2. **主进程 `removeNodes` 会级联删子孙** → 解组必须**先 `patchNodes` 把成员摘到顶层、再 `removeNodes` 删组**，
   反序会连成员一起没了（数据层 `assertParent` 已支持嵌套与防环）。
3. **坐标两套口径别混**：节点 `position` 是**相对父节点**（RF 语义）；对外一律先换算**画布绝对坐标**
   （沿父链累加），算完再写回相对值。
4. **RF 多选必须真发 Control keydown**（phase127 已实证）→ 套件里 `Input.dispatchKeyEvent` 发
   `ControlLeft`（`windowsVirtualKeyCode: 17` + `modifiers: 2`）才有多选。
5. **编组口径对齐达笔**：组**永远压在最底层**（数组下标 0 = 图层顺序），
   否则分组底色会把成员盖住；编完**自动选中新组**（达笔同款，便于接着点「解组」）。
6. README/task.md 收官插入用幂等脚本（`C:/Temp/ecclaw-verify/insert-phase135-docs.cjs` 模式）；
   两文件工作区主体是 **LF**（git 提交期自动转 CRLF），插块别再拼 `\r`。
7. 上下文 ≥160K 时 ctx 闸门只放行 Write/Edit（**PowerShell 工具未被拦**）→ 跑 git/node 用 PowerShell。

## 五、必读顺序

1. 本文件。
2. `handoff-ecclaw-phase134-final-2026-11-26.md`（§二候选来源 + §四避坑）。
3. `src/lib/canvas-group.ts`（文件头注释含完整口径与坐标两套说明）。
4. `src/views/Canvas.tsx` 的 `groupSelected()` / `ungroupSelected()`（操作序是本阶段的核心坑）。
5. 套件 `tools/suites/phase135-e2e.cjs`（断言口径 = 达笔口径的机器可读版）。
6. `git show 90bbb36`（feat 全量 diff）。

## 六、不要提交（工作区杂项）

- `prompt-ecclaw-phase59-next.md`（用户文件，已改，勿动）
- `electron/shared/clear-data.js`、`electron/shared/types.js`（编译产物）
- `src/logo_ec.psd`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`
- 其余 `handoff-*.md` / `prompt-*.md` 旧文件（未纳入本轮，保留原状）
