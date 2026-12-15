# C46 环 2 实施产物（内嵌帮助模块落地）

- 链：`relay-chain-20261214-220539` · 链标签 `[1214-2205]` · 环：`relay-02of04`（stage 2 / 4）
- 会话：`aedf8d61-0b32-4cb1-ab4a-41f470570bfe` · 运行时 `cc-haha` · 模型 `MiniMax-M3.1-Flash`
- 日期：2026-12-14
- 环性质：**实施环**（改产品码；不改套件 / 不改门禁基线 / 不做 git 写）
- 上游真源：`docs/plan-relay-next42.md` §2 环 2 · 设计真源：`docs/relay/stage-1-c46-inventory.md`

---

## 0. 本环产出摘要

| 产物 | 路径 | 状态 |
|---|---|---|
| 帮助内容模块 | `src/help/content.ts` | 新增 |
| 帮助视图 | `src/views/Help.tsx` | 新增 |
| 帮助图标 | `src/views/icons.tsx`（`IconHelp`） | 修改 |
| 活动栏 / 视图接入 | `src/App.tsx` | 修改 |
| 本环产物 | `docs/relay/stage-2-c46-inventory.md` | 新增 |
| 台账 patch | `docs/relay/c46-stage2-done.json` | 新增 |
| 下一环 prompt | `docs/relay/next-relay-prompt.txt` | 刷新 |

> `src/help/index.ts` **未建** —— 没有跨模块再导出的需求，单一入口 `src/views/Help.tsx` 直接 `import ... from '../help/content'` 即可（环 1 §7 允许可选项并要求说明理由，此处记为**不需要**）。

---

## 1. 探针结论（环 1 §8 的 P1–P7，探针先行已完成）

| # | 探针 | 实测结论 |
|---|---|---|
| P1 | `SIDE_META` / `isBusinessView` / `go()` 实际签名 | `SIDE_META: Record<View, {title; filter}>`（`App.tsx:126-136`）⇒ 加 `'help'` 必须补一条，否则 TS 报错；`isBusinessView` 是「默认工作区白名单」（`App.tsx:197-208`）；`go(next: View)` 只是 `setView` + 置 `userNavRef`（`App.tsx:324-327`） |
| P2 | `.act` class 挂在哪些按钮 | `NAV.map` 的 8 个按钮（`App.tsx:537-550`）+ 底部设置按钮（`App.tsx:551-558`）**都带 `.act`** ⇒ 现值 9；加 help 后 = 10，**环 1 §5.2 的 9 → 10 推导成立** |
| P3 | 是否已有可复用的搜索 / 高亮 | 无通用实现；`<mark>` 只在 `.wb-history-row-title mark` / `.wb-dl-name mark`（`styles.css:1395/1490`）出现 ⇒ 帮助视图自带 `<mark>` 样式（用 `--accent-soft` / `--accent-sub`），**不引依赖** |
| P4 | 构建入口与导入规则 | `electron.vite.config.ts` 三个 HTML 入口；渲染层一律相对路径（`'./views/icons'`）⇒ 新增 `src/help/` + `src/views/Help.tsx` 用 `'../help/content'` |
| P5 | GUI 套件清单 | 属环 3；环 2 只记断言影响面（§8） |
| P6 | preload 只读 API | **不需要**：帮助内容不引用任何运行时状态（默认模型 / 内核状态），保持纯静态 ⇒ 零 IPC |
| P7 | chain-guard writeset 口径 | 台账 stage 2 的 `write_set` 已列全 8 项；本环落盘文件全部在写集内（§9 探针） |

---

## 2. 实施内容

### 2.1 `src/help/content.ts`（新增 · 结构化内容 + 搜索索引）

- 六种内容块：`para` / `list` / `steps` / `table` / `keys` / `faq`；块可带可选 `title`（见 D-8）。
- 12 个章节（id 与环 1 §4.1 一致）：`getting-started` · `workbench` · `chat` · `models` · `skills` · `guard` · `files` · `host` · `canvas` · `settings` · `shortcuts` · `faq`。
- **全文索引在模块作用域构建一次**（`HELP_INDEX`）：把每章标题 + 章节摘要 + 每个块的标题与正文平铺成小写纯文本数组；**零 IO、零索引服务、零落盘、零网络**。
- `searchHelp(query)`：纯 `String.includes` 包含判断；命中章节本身（`blockIndex = -1`）与命中块（`blockIndex >= 0`）分别给出；结果上限 40 条；结果标题为「章节 › 块标题」。
- 锚点 slug = `章节 id + "-" + 块序号`（`blockSlug`），目录 / 搜索结果 / 正文三处指向同一锚点。

### 2.2 `src/views/Help.tsx`（新增 · 帮助视图）

- 布局：标题 + 搜索框 → 结果区；下方两栏 = 左目录（220px）+ 右正文。
- 目录项 `data-testid="help-toc-<sectionId>"`；正文块 `data-testid="help-anchor-<章节id>-<块序号>"`；章节容器 `data-testid="help-section-<sectionId>"`。
- 搜索命中后点击结果 ⇒ 切锚点 + 目标块加 `hit` 高亮 + 命中关键词包 `<mark>`（与设置页既有 `<mark>` 口径一致）。
- FAQ 用原生 `<details>`（可折叠），testid `help-faq-<i>` —— **i 是全文档全局序号**（多个 faq 块不会撞号）。
- 快捷键表 `data-testid="help-keys"`（`keys` 块渲染成 table）。
- 样式内联在本文件（`<style>` + `.help-*`），**只用 CSS 变量，渲染侧零裸 hex**（见 D-5）。

### 2.3 `src/views/icons.tsx`（修改 · 新增 `IconHelp`）

- 复用既有 `base()` 规格：20×20 / `viewBox 0 0 24 24` / `fill none` / `stroke currentColor` / `strokeWidth 1.6` / round cap+join。
- 图形：圆 + 问号（纯内联 SVG，**零图片资源**）。

### 2.4 `src/App.tsx`（修改 · 接入点）

| 位置 | 改动 |
|---|---|
| import（`:31-33`） | 新增 `import Help from './views/Help'` |
| import icons（`:46-49`） | 新增 `IconHelp` |
| `type View`（`:61-71`） | 追加 `\| 'help'` |
| `NAV`（`:114-124`） | 末尾追加 `{ key: 'help', label: '帮助', Icon: IconHelp }`（**追加在末尾**，保证活动栏第一项仍是「桌面」，phase95 两个套件的「第一项是桌面」断言不破） |
| `SIDE_META`（`:126-137`） | 追加 `help: { title: '帮助', filter: '' }` |
| `shellClass`（`:527`） | `view === 'settings' \|\| view === 'help'` ⇒ 进 `set-mode`（见 D-7） |
| 设置页 `viewOptions`（`:626`） | `NAV.filter((n) => n.key !== 'help')`（见 D-6） |
| 主区渲染（`:646` 之后） | `{view === 'help' && <Help />}` |

> `isBusinessView` **未改**：帮助不是工作区（见 D-6）。
> `data-view` 无需新写：既有 `data-view={view}` 机制自动给出 `data-view="help"`。

---

## 3. 帮助内容与环 1 取证清单的对应关系

| 章节 | 内容来源（环 1 §3） | 关键源码 |
|---|---|---|
| 快速开始 | §3.2 空态原文 + §3.1–§3.9 视图导览 | `Chat.tsx:212` |
| 桌面与工作台 | §3.1 标签页/标签组/书签栏/面板/账号/删数据 | `Workbench.tsx`（phase105/107/114/116/118/141–152） |
| 对话 | §3.2 Ctrl+Enter / 附件 / 画布跳转 / 侧边浏览器存 Markdown | `Chat.tsx:218-225`、`:255-262`、`:320` |
| 大模型与服务商 | §3.3 Provider 增删改 / 默认模型 / 测试连接 / 兼容接口 / 本地端点 | `Models.tsx` |
| 技能与平台包 | §3.4 + §3.5 技能列表/来源/编辑/保存、平台包扫描/探测/生成技能 | `App.tsx:735-791`、`:793-1419` |
| 宿主写操作与信任范围 | §3.5 写操作三档 / 信任规则 / profile / 宿主动作五项 | `App.tsx` 平台包页 |
| 文件库 | §3.6 格式 / 预览 meta / PDF 目录 / 缩略图 / 空态 | `App.tsx:166-172`、`:1551` |
| 宿主事件与 MCP | §3.7 事件流/回放/汇总/导出 + MCP 27 | `HostEvents.tsx`、`App.tsx:151` |
| 画布 | §3.8 节点类型 / 多文档 / 工具栏 / 导出面板 / 控件条 | `Canvas.tsx`、`canvas/nodes.tsx:57-61` |
| 设置速查 | §3.9 3 导航组 × 7 section × 21 group + 「尚未接入」口径 | `Settings.tsx:124-217`、`:1355` |
| 快捷键速查 | 环 1 §4.3 穷举实测表（18 行，含「不存在」声明） | 见 §5 |
| 常见问题 | 环 1 §4.1 第 12 章（五类） | 见 §6 |

**假开关铁律执行情况**：帮助正文出现的每一条能力都能在 §3 找到出处；**零**「即将支持」「TODO」「计划」式表述；对源码没有的东西一律写成「没有」——例如「没有定时任务」「没有远控通道」「没有账号/点数/充值」「没有全局快捷键」。

---

## 4. 快捷键速查落地（与环 1 §4.3 逐条一致 · 18 行）

对话 1 行（`Ctrl+Enter`）· 工作台 11 行（`Ctrl+Shift+A/T/B/R/Delete`、`Ctrl+H/J/F/G`、`Ctrl+Shift+G`、`Esc`）· 工作台/分离窗 2 行（`Ctrl+F`、`Ctrl+G`）· 画布 5 行（`Tab`、`H`、`V`、`G`、`Ctrl+滚轮`）· 画布文本节点 1 行（`Enter`）。

**同时落地「不存在的绑定」声明**（原文写进正文）：没有全局快捷键注册、没有菜单加速键表、**不存在 F1**、**不存在 Ctrl+1..9 视图切换**、**不存在 Ctrl+, 打开设置**。

---

## 5. FAQ 落地（15 条 · 五类）

| 类 | 条数 | 样例 |
|---|---|---|
| 起步与离线 | 3 | 第一次用要先做什么 / 帮助内容需要联网吗 / ecclaw 有账号吗 |
| 内核与模型 | 3 | 状态栏「内核未启动」怎么办 / 换模型去哪里改 / 支持哪些接口类型 |
| 权限与护栏 | 3 | 宿主操作页面被拦住了怎么办 / 为什么写着「尚未接入」 / 已登录却读不到登录态 |
| 文件与画布 | 3 | 哪些文件能预览 / 怎么裁剪图片 / 怎么导出透明底 |
| 技能与任务 | 3 | 技能可以改吗 / 有定时任务吗 / 有远控通道吗 |

---

## 6. 断言影响面（交环 3 处置）

| 套件 / 位置 | 断言 | 现在 | 处置 |
|---|---|---|---|
| `tools/suites/phase76-e2e.cjs:89` | `活动栏 .act 数量 = 9` | 实际 10 | **环 3 改断言为 10**（先例 phase141：改断言，不回退产品） |
| `tools/suites/phase76-e2e.cjs:103-141` | 遍历所有 `.act`，断言 `data-view` == key | 新增 `act-help` | 环 3 覆盖：`act-help` 必须真的切到 `data-view="help"` 且主区非空（`work` 内渲染，正文有字） |
| `tools/suites/phase95-e2e.cjs:175-181` / `phase95-workbench-e2e.cjs:113-119` | 活动栏**第一项**是「桌面」 | help 追加在末尾 ⇒ 仍是 desktop | 不受影响 |
| 设置页 `.set-nav .si` / `.sec` 计数与 label（phase76:181-183 / phase77 / phase78） | 设置页结构 | 未动 | 不受影响 |
| GUI 套件总数 | 110 → **111** | 新增 phase189 | 环 3 做**门禁基线口径登记**（基线值 + 变更来源） |

> 环 1 §5.2 已点名「`tools/` 内无硬编码 162」，162/0 是跑批器自测实测 PASS 数、非断言常量」——环 3 同步登记口径时按此口径处理。

> **⚠ 环 3 必须先裁决的一处张力**：`AGENTS.md` 铁律 21 明写「新增断言**并入已有的相关套件**（例：视图状态断言并入 `phase76-e2e.cjs`），不要另起一份断言重叠的新套件文件」，而计划 §3 环 3 写的是「新增 `tools/suites/phase189-e2e.cjs`」。两条不是同一条路：**要么**新增 phase189 套件（套件数 110 → 111，基线来源写「C46 新增 phase189」），**要么**把帮助断言并入 phase76（套件数不变，基线来源写「phase76 断言数 +N」）。环 3 须二选一并同步登记口径，不得含糊带过。

---

## 7. 零红线核验

| 红线 | 核验方式 | 结果 |
|---|---|---|
| 零新增依赖 | `package.json` sha256 | `8f01f9da…a28f79` = 环 1 §7 基线，**字节未变** |
| 零 IPC / 零契约 | `git status --porcelain` | `electron/**`、`resources/mcp/**` **无任何条目** ⇒ MCP 恒 27 成立 |
| 零网络 / 离线可用 | 渲染层 bundle 内容探针 | 帮助文案与 `help-toc-*` testid **已内嵌进 `out/renderer/assets/index-BjJXg0x2.js`**（grep 命中 3 处）；帮助模块**不引用** `api.*`、不 `fetch`、不引远程字体/图片 |
| 零图片依赖 | 渲染层无图片导入管线 | 帮助内容与 `IconHelp` 均为纯文本 / 内联 SVG |
| 链内零 git 写 | 本环未执行任何 commit / push / add / stash / checkout | 成立（工作树保持未提交） |

---

## 8. 自验结果（实测，非推断）

| 项 | 命令 / 方法 | 结果 |
|---|---|---|
| typecheck | `pnpm -s run typecheck` | **RC0**（首轮 3 个 TS2322/TS2345 报在 `markText` 返回类型，已改为 `JSX.Element \| string` 后复跑 RC0） |
| build | `pnpm -s run build` | **RC0**（main 679.64 kB / preload 13.40 kB / renderer 1,486.06 kB） |
| bundle 内嵌探针 | grep `out/renderer/assets/index-BjJXg0x2.js` | 命中 3 处（帮助文案 + testid） |
| 写集探针 | `git status --porcelain` | 本环新增 `src/help/` `src/views/Help.tsx`；修改 `src/App.tsx` `src/views/icons.tsx`；**无越界文件** |
| sha256（本环后） | sha256sum | `src/App.tsx` `4c4d460ea5ff3710d437fa29d9785613e9d08baa5f4192fbd63dd00f22ebe1c1`；`src/views/icons.tsx` `d4c60604143c4d712ab2960956fbbcb6d61cbffe6b692aad98c34048ac44fcaa`；`src/views/Help.tsx` `8d075fd3d68f000dfffe51c00ffb0839a85946447f2d6efedceefd8ff978759e`；`src/help/content.ts` `d7b101ce8c36a5544b6fd8ed77b57a78a7f6044412d9abd7308c0445c993abf9`；`package.json` `8f01f9dab94507782ecdb3bbcc2c6a9544a3be794133ab57cbdf22a9ada28f79`（未变） |

**未做项（如实登记）**：
1. **本环未跑任何 GUI 套件、未跑门禁全表、未跑全量 L1** —— 属环 3 / 环 4 职责。
2. **本环未做运行时渲染级验证**（未起 Electron 实例点 `act-help`）：渲染层行为验证由环 3 的 `phase189` 套件承担；本环只做到「编译通过 + bundle 内嵌 + 写集核验」。**若 phase189 报出布局或交互问题，按「加固实现 / 改断言，不回退产品」处理并回写本文件 §8。**
3. **本环未做 `src/styles.css` 改动**（不在写集内，见 D-5）。
4. **本环未新增任何测试套件**（环 3 职责）。

---

## 9. 偏离登记

| # | 偏离 | 理由 |
|---|---|---|
| D-5 | **帮助视图样式内联在 `src/views/Help.tsx`**（`<style>` + `.help-*`），未改 `src/styles.css` | `src/styles.css` **不在本环写集**（台账 stage 2 write_set 八项）；内联样式只动本环允许的两个新文件 ⇒ 写集边界零扩张。样式只用 `var(--*)` 变量，**渲染侧零裸 hex** 不变量不破。**环 3 若认为应并入全局样式表，需先扩写集并重跑门禁。** |
| D-6 | 帮助**不**计入 `isBusinessView`，且设置页「默认工作区」选项列表用 `NAV.filter(n => n.key !== 'help')` 排除帮助 | 帮助是文档视图不是工作区；`isBusinessView` 是「默认工作区白名单」，若把帮助放进可选项却不被 `isBusinessView` 接受，就会出现「设置项能选但不生效」的**假开关**（落盘没人读）。两者必须成对处理 ⇒ 排除帮助。 |
| D-7 | 帮助视图沿用 `set-mode`（收起外侧栏） | 帮助自带左侧章节目录；若保留外侧栏，界面会同时出现两个列表，外侧栏只会显示「帮助 / 没有匹配的条目」。`set-mode` 只是栅格列宽归零的既有 CSS 机制（`styles.css:268`），零新增 CSS。 |
| D-8 | 帮助内容块增加**可选** `title` 字段 | 环 1 §4.2 的类型定义未给块标题，但同一节要求搜索结果显示「章节 › 块标题」——没有标题就无法产出该结果项。以功能为准加**可选**字段，原有六种块类型语义不变。 |
| D-9 | 本环未做运行时 GUI 探针 | 见 §8「未做项」第 2 条；渲染级验证按链设计归环 3 的 `phase189` 套件，避免本环在额度紧张的时段里起长跑批实例。 |
| D-10 | `src/help/index.ts` **不建** | 环 1 §7 的可选项，仅当需要统一导出时才建；本轮无此需求 ⇒ 不建文件、不扩写集。 |

---

## 10. 环 3 必做清单（交棒）

1. **先跑最小 smoke**：起一次沙箱实例，点 `act-help`，确认 `data-view="help"`、`help-root` / `help-toc` / `help-body` 在、目录 12 项、正文有字；**再**写 `tools/suites/phase189-e2e.cjs` 全量断言。
2. **phase189 套件断言清单**（对齐环 1 §4.4 testid）：`help-root` / `help-search` / `help-results` / `help-result-<i>` / `help-toc` / `help-toc-<sectionId>` / `help-body` / `help-anchor-<slug>` / `help-keys` / `help-faq-<i>`；目录项数 = 12；搜索命中与清空；点结果 ⇒ 目标块带 `hit` 且正文出现 `<mark>`；快捷键表 18 行；FAQ 15 条。
3. **零网络断言**（B1）：拦截 `fetch` / `XHR` 后打开帮助视图，断言零调用。
4. **改 `tools/suites/phase76-e2e.cjs:89`**：`.act` 计数 9 → **10**（只改断言，不回退产品）。
5. **受影响族**：phase76 / phase95 / phase95-workbench / phase77 / phase78 / phase81 / phase100 / phase104 / phase141 等受活动栏与 `data-view` 影响的套件。
6. **门禁全表复跑**并按计划 §6 第 2 项做**基线口径登记**（GUI 套件 110 → 111，来源写明「C46 新增 phase189」）。
7. **L1**：本链不改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ 不触发 L1 强制条件；跑了才写跑了，未跑须如实写「未跑全量 L1」，L1 基线仍为 C43 版 110/3418/0/5。
8. **若 phase189 报出帮助视图的布局/交互问题**：改 `src/views/Help.tsx`（环 3 写集需增列该文件，扩写集须在台账里显式登记），或加固断言；**不回退产品**。

---

## 11. 环 2 自查

- 产品码：4 个文件（2 新增 + 2 修改），全部在台账 stage 2 写集内。
- 套件 / 门禁 / 门禁基线：**零改动**（属环 3 / 环 4）。
- git：**零写**（工作树未提交，交给人工）。
- 达比文案：**零照抄**；帮助正文全部是 ecclaw 自身事实，取证逐条对应 §3。
- 网络 / 远程资源：**零**。
- 依赖：**零新增**（`package.json` sha 未变）。
