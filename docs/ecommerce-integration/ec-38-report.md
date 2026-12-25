# E38 · 交互态取证第二批（7 → 11 态）+ 像素尺寸记账—— 执行报告

> 仓库：`ecclaw` · 阶段：E38（顺延批次，承接 E37 交接卡 §七 第 1 条） · 日期：2026-12-25
> 上游：[ec-37-report.md](./ec-37-report.md) · [ec-36-visual-audit-usage.md](./ec-36-visual-audit-usage.md)
> 交接：`handoff-ecclaw-ecommerce-e38-2026-12-25.md`（仓库根，gitignored 不入库）

---

## 一、背景与目标

E37 把交互态取证接进了 E36 的一条命令（`--interaction`），共 **7 态**；E37 交接卡 §七 **第 1 条**
即写明下一步：**「交互态的第 8~N 态：补『加载态』『设置页弹层』『平台包详情』『宿主事件明细展开』等面，
把 `--interaction` 的清单做长」**。同时 E37 的过目与实跑留下两处**取证记账缺口**：

1. `automation-editor-invalid` 的红色校验文案**在 DOM 里但不在画面里**（可能落在模态滚动区之外）⇒ 建议截图前 `scrollIntoView`；
2. 窗口几何会随运行环境变化（本轮 2522×1518，E33 / E35 / E36 为 2520×1577）⇒ 建议把**像素尺寸写进报告**。

**本轮目标**（两条，同一档）：

- **A. 交互态清单 7 → 11 态**：新增 4 个真实可安全触发的交互态（帮助页搜索命中 · 设置搜索命中 · 工作台更多菜单 · 画布导出 SVG 选项）；
- **B. 两处取证记账补齐**：每态截图前把目标元素 `scrollIntoView`；每张图记录 PNG 像素宽高（`width` / `height`）并在报告里汇总。

**红线**（本轮全程遵守）：

| 红线 | 本轮遵守情况 |
|---|---|
| 零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts`） | ✅ 一字未动 |
| 零新增 npm 依赖 | ✅ 只用 Node 内置模块 |
| 宿主 MCP 工具数恒 **27** | ✅ 盘上回读 `resources/mcp/host-server.mjs` 4 空格 `name:` 条目 = 27 |
| 零新增 GUI 套件（套件数 **122** 恒等） | ✅ 未新增任何 `-e2e.cjs` |
| 零字面量 PowerShell 捕获 | ✅ 不撞 `ps-decode-selftest` ⑹ 组 8 处普查基线 |
| 不改 E35 任何文件（其三文件 sha256 被自检断言守护） | ✅ 只调用 |
| 运行期产物只写 `C:\Temp\ecclaw-verify\`（铁律 5） | ✅ |
| GUI 动作走私有虚拟桌面，不抢前台（铁律 15） | ✅ |
| 破坏性交互只打开、只点「取消」 | ✅ 新增 4 态全为只读交互（输入搜索词 / 展开菜单 / 展开导出选项，收尾全部复位） |
| 未获逐文件点名不 commit / push | ✅ 本轮**未提交**，收口时征询授权 |
| `handoff-*.md` 不入库 | ✅ 交接卡写仓库根，`.gitignore` 第 25 行命中 |
| 接力 prompt 会话内直出、不落盘 | ✅ |

---

## 二、设计

### 2.1 新增 4 态（全部为只读交互，收尾复位）

| # | 态 key | 形态 | 视图 | 目标 testid | 档 | 触发 | 收尾 |
|---|---|---|---|---|---|---|---|
| 8 | `help-search` | 二级结果 · 帮助页搜索命中 | 帮助 | `help-result-0` | required | 受控输入 `help-search` 写「视图」并派发 `input` | 清空输入 |
| 9 | `settings-search` | 二级结果 · 设置搜索命中 | 设置 | `set-hits-count` | required | 受控输入 `set-search` 写「主题」并派发 `input` | 清空输入 |
| 10 | `wb-menu` | 弹出菜单 · 浏览器更多菜单 | 桌面工作台 | `wb-menu-clear-data` | required | 点 `wb-more` 展开 `wb-menu` | 再点 `wb-more` 收起 |
| 11 | `canvas-export-svg-panel` | 二级抽屉 · 导出 SVG 选项 | 画布 | `canvas-export-svg-panel` | required（干净态豁免） | 选本文档 → 点 `canvas-export-svg` | 点 `canvas-export-svg-cancel` |

- 受控 input 必须用原生 `HTMLInputElement.prototype.value` setter + `input` 事件（React 受控组件直接改 `.value` 不会触发 `onChange`）⇒ 新增 `setInputValueJs(id, value)`。
- 态 11 的干净态磁盘上没有画布文档 ⇒ 干净态豁免（环境缺口，不是产品缺陷），有数据态必过。

### 2.2 截图前滚入视野（E37 取证缺口 #3）

`runInteractionShots` 在「目标出现」之后、`snap()` 之前调用 `scrollIntoViewJs(expect)`（`block: 'center'` + 300ms 稳定）。
实测效果：`automation-editor-invalid` 两张截图从「只有空变量行、看不到错误文案」变成**直接可见红字校验框**
（「有 1 处要改 / 第 2 个变量没填名字」）；字节数 clean 77,182 → **65,068**、data 77,629 → **65,554**（画面滚动位置变了）。

### 2.3 PNG 像素尺寸入报告（E37 取证缺口 #4）

- 新纯函数 `pngDimensions(buf)`（读 PNG 签名 + IHDR，偏移 16 宽 / 20 高；非 PNG / 短缓冲返回 `{width:0,height:0}` 不抛异常，导出在 `tools/e37-interaction-shots.cjs`，`e36-visual-audit.cjs` 再导出供自检与外部用）。
- 交互态 `snap()` 直接把 `width` / `height` 写进每条 shot；页面态（E35 的 `runPageShots`，**不改 E35**）由编排器用纯函数 `augmentShotDimensions(shots)` 在判据之前补齐。
- 报告：JSON 报告新增 `geometries: [{ size: "2522×1518", count: 46 }]`；Markdown 第五节新增「图像像素尺寸」行（多种尺寸时附提示「先核对尺寸再判回归」），交互态表与页签明细表各加一列「尺寸」。

---

## 三、交互态清单（E38 起 11 态）

| # | 态 key | 形态 | 档 | 干净态 | 有数据态 |
|---|---|---|---|---|---|
| 1 | `automation-editor` | 弹层 · 模态脚本编辑器 | required | 必过 | 必过 |
| 2 | `automation-editor-invalid` | 错误态 · 表单实时校验 | required | 必过 | 必过 |
| 3 | `automation-delete-confirm` | 对话框 · 内联删除确认 | required | **豁免** | 必过 |
| 4 | `chat-side` | 二级抽屉 · 内嵌浏览器侧栏 | required | 必过 | 必过 |
| 5 | `files-doc-preview` | 二级面板 · 文档预览 | required | **豁免** | 必过 |
| 6 | `canvas-export-panel` | 二级抽屉 · 导出面板 | required | **豁免** | 必过 |
| 7 | `history-clear-data` | 对话框 · 删除浏览数据 | **best-effort** | 尽力而为 | 尽力而为 |
| 8 | `help-search` | 二级结果 · 帮助页搜索命中 | required | 必过 | 必过 |
| 9 | `settings-search` | 二级结果 · 设置搜索命中 | required | 必过 | 必过 |
| 10 | `wb-menu` | 弹出菜单 · 浏览器更多菜单 | required | 必过 | 必过 |
| 11 | `canvas-export-svg-panel` | 二级抽屉 · 导出 SVG 选项 | required | **豁免** | 必过 |

分组常量随清单自动更新：干净态必过 **6**、干净态豁免 **4**、有数据态必过 **10**、尽力而为 **1**。

**未纳入的候选（如实记账）**：

- **加载态**：本应用的加载态是异步 I/O 的瞬时中间帧（< 1 帧到数百毫秒不定、依赖磁盘速度），CDP 逐态「触发 → 等目标 → 截屏」无法**确定性**地停在加载帧上 ⇒ 不硬塞进清单（宁可少一个有证据力的态，也不要一个拍不准的态）；
- 「平台包详情」「宿主事件明细展开」：需真实平台包登录态 / 事件数据形状确认，本轮未做，留作下一棒候选；
- 自动化「历史清空确认框」「问题脚本删除确认框」：夹具里无运行历史 / 无问题脚本 ⇒ 干净态与有数据态都无触发前提，未纳入。

---

## 四、离线契约自检（`tools/e36-visual-audit-selftest.cjs`）

**PASS=117 / FAIL=0**（exit 0，零 GUI / 零 Electron / 零安装件依赖）。

E37 时为 97/0 ⇒ 本轮 **+20** 条，全部来自新增**第 8 组「E38 交互态第二批 + PNG 尺寸记账」**：

1. 4 个新 key 存在、交互态总数 = **11**；
2. 新态分层正确（`help-search` / `settings-search` / `wb-menu` 干净态必过；`canvas-export-svg-panel` 干净态豁免、有数据态必过）；
3. `pngDimensions` 三例（合成 PNG 头读宽高 2522×1518 / 非 PNG 返回 0 / 短缓冲返回 0）；
4. `collectGeometries` 去重计数（跳过 `skipped` 与无尺寸记录）；
5. 报告渲染 4 条（含「图像像素尺寸」行、尺寸值可见、页签明细含尺寸列、交互态表含尺寸列）；
6. 交互态模块源码含 `scrollIntoView`（截图前滚入视野）且导出 `pngDimensions`。

沿用 E36 / E37 六组与第 7 组原样保留（含 **E35 三文件 sha256 防退化断言**）。

---

## 五、端到端实跑结果

**命令**：

```powershell
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e38-audit
```

**第二轮结论**：**`ok: true` / `problems: []`**；实跑窗口 `2026-12-25T13:44:08.393Z → 13:49:49.773Z`（约 **5 分 41 秒**）；

| 项 | 结果 |
|---|---|
| 门禁 out | **99 / 0**（exit 0 · 2,166 ms · `baselineMatch: true`） |
| 门禁 GUI | **219 / 0**（exit 0 · 14,642 ms · `baselineMatch: true`） |
| 门禁 ecom | **1574 / 0 / WARN 3**（exit 0 · 18,136 ms · `baselineMatch: true`） |
| 页面态 | **28/28**（干净 14 + 有数据 14）全部字节 > 1000 ∧ U+FFFD = 0 |
| 交互态 | **18 张 PNG**：干净态 7 张（6 必过全过 + 4 豁免 + 1 尽力而为记账）+ 有数据态 11 张（10 必过全过 + 0 豁免 + 1 尽力而为记账）；`problems: []` |
| 图像尺寸 | **2522×1518 × 46 张**（页面 28 + 交互 18） |
| 夹具 | 有数据态 `itemCount = 13`（复用 E35 `writeDataFixture`） |

### 5.1 首轮实跑暴露工具侧一处选择器错误（已修并复跑坐实）

首轮 `wb-menu` 触发失败（`ok: false`，报告问题 4 条：干净 / 有数据各 2 条）⇒ 根因：工作台的「更多」按钮是
`data-testid="wb-more"`，而 `data-testid="wb-menu"` 是**点开后出现的下拉菜单容器本身**
（`src/views/Workbench.tsx:3847-3858`）。已改为**点 `wb-more` → 等 `wb-menu` → 目标 `wb-menu-clear-data`**，收尾再点 `wb-more` 收起。
第二轮 `wb-menu` 干净态 **179,323 B** / 有数据态 **180,760 B**，`triggered: true ∧ appeared: true`，全套 `ok: true`。
**产品代码零改动**；首轮产物留证于 `C:\Temp\ecclaw-verify\e38-run1\`。

### 5.2 交互态逐态实测（第二轮）

| 态 key | 干净态（字节 / 状态） | 有数据态（字节 / 状态） |
|---|---|---|
| `automation-editor` | 71,789 | 72,213 |
| `automation-editor-invalid` | 65,068 | 65,554 |
| `automation-delete-confirm` | 豁免 | 303,865 |
| `chat-side` | 77,807 | 79,213 |
| `files-doc-preview` | 豁免 | 134,695 |
| `canvas-export-panel` | 豁免 | 184,607 |
| `history-clear-data` | 57,905（尽力而为） | 57,905（尽力而为） |
| `help-search` | **299,963** | **301,338** |
| `settings-search` | **100,850** | **102,378** |
| `wb-menu` | **179,323** | **180,760** |
| `canvas-export-svg-panel` | 豁免 | **199,154** |

---

## 六、逐张肉眼过目（本轮新增 / 变化的 8 张）

过目范围 = 4 个新态 × 2 状态（干净/有数据；`canvas-export-svg-panel` 只过目有数据态）+ `automation-editor-invalid` 两张（滚入视野后画面变了）。

| # | 图 | 过目结论 | 可辨识文案 |
|---|---|---|---|
| 1 | `interaction-clean/page-help-search.png` | **PASS** | 搜索框「视图」；结果列表 5 条（快速开始·帮助中心本身 / 快速开始·视图导览 / 宿主写操作与信任范围·登录态 / 画布·控件条与视图 / 快捷键速查）；中文无豆腐块 |
| 2 | `interaction-data/page-help-search.png` | **PASS** | 同上（状态栏「默认模型 demo-chat-8b / 文件库 2 项」） |
| 3 | `interaction-clean/page-settings-search.png` | **PASS** | 搜索框「主题」·「1 项命中」· 命中项「外观 / 主题」· 下方「主题 / 字体与字号 / 信息密度」三组控件完整 |
| 4 | `interaction-data/page-settings-search.png` | **PASS** | 同上（状态栏有数据） |
| 5 | `interaction-clean/page-wb-menu.png` | **PASS** | 右上角下拉菜单全列：收藏当前页 / 存为 Markdown（落文件库）/ 搜索标签页 / 在页面中查找 / 隐藏书签栏 / 导入书签… / 双击标签页关闭 / 垂直显示标签页 / 刷新 / 历史记录 Ctrl+H / 下载内容 Ctrl+J / 删除浏览数据 Ctrl+Shift+Delete / 打开主页；背景「早上好，卖家朋友」快捷入口完整 |
| 6 | `interaction-data/page-wb-menu.png` | **PASS** | 同上（时钟 21:48 → 21:49 属实时时钟差异，非回归） |
| 7 | `interaction-data/page-canvas-export-svg-panel.png` | **PASS**（含 1 处既有排版现象） | SVG 选项面板：白底下拉 · 数字 24 · 「确认导出」「取消」；画布 4 节点（今日概览 / 渠道分组 / 旗舰店 / 风险提示）完整可读。**既有现象**：左下缩放工具条压住「风险提示」节点首字（与 E37 `canvas-export-panel` 同源，非本轮回归） |
| 8 | `interaction-clean / interaction-data/page-automation-editor-invalid.png` | **PASS（修复坐实）** | 模态「新建脚本」底部红框「有 1 处要改 / 第 2 个变量没填名字」**清晰可见** ⇒ E37 记录的「错误态看不到校验文案」已被 `scrollIntoView` 修掉 |

- 新增 4 态均**画面与对应页面态不同**（字节：help 页面 275,613 → 搜索 299,963；settings 页面 157,895 → 搜索 100,850；desktop 页面 141,340 → 菜单 179,323；canvas 有数据页面 179,887 → SVG 面板 199,154）⇒ **证据有效**（不是「本来就这样」）。
- 其余既有态（1–7）画面逻辑未变，仅 `automation-editor-invalid` 因滚入视野变化；不改动 E37 已过目结论（含 11 张 FAIL 既有排版现象，仍记账不修）。

---

## 七、与既有基线的对照

| 对照 | 结果 |
|---|---|
| 干净态 ↔ 有数据态 | `same 0 / diff 14` |
| 干净态 ↔ E33（`e33-shots`） | `same 0 / diff 11 / 本轮独有 3` |
| 有数据态 ↔ E35（`e35-shots`） | `same 0 / diff 14` |

- **尺寸**：本轮 46 张全部 **2522×1518**（PNG IHDR 实测，报告 `geometries` 段）；E33 / E35 / E36 为 2520×1577 ⇒ 跨轮 `same: 0` 仍是**几何差异导致**（与 E37 结论一致），**不是内容回归**。
- 从本轮起「尺寸导致 vs 内容导致」**一眼可判**：报告第五节有「图像像素尺寸」行，JSON 每个 shot 有 `width` / `height`。
- 交互态仍**没有跨轮像素基线**（E37 的交互态产物可作为下一轮参考；E38 新增 4 态与 `automation-editor-invalid` 两张画面已变化，不能与 E37 逐字节对照）。

---

## 八、诚实清单

① **机器判据 ≠ 肉眼观感** —— 脚本只判「字节 / U+FFFD / 触发成功 / 目标出现」，排版崩坏 / 遮挡仍只能逐张肉眼看；
② 本轮新增态**只有 4 个**（共 11 态），**加载态未覆盖**（瞬时中间帧无法确定性截停），「平台包详情」「宿主事件明细展开」未做；
③ `automation-delete-confirm` / `files-doc-preview` / `canvas-export-panel` / `canvas-export-svg-panel` 干净态豁免（无数据 ⇒ 环境缺口，不是产品缺陷，不算通过）；
④ `history-clear-data` 仍为 best-effort（键盘投递），本轮记账 `problems: []`；
⑤ `canvas-export-svg-panel` 带既有排版现象（缩放条压节点首字，与 E37 同源）⇒ 记账不修（修它属产品代码改动）；
⑥ 「清空搜索 / 收起菜单 / 取消导出」收尾动作为工具侧复位，**不验证**搜索、导出、菜单项后续真正执行的结果画面；
⑦ 有数据态 `files-doc-preview` 仍与页面态 `files` 逐字节相同（E37 已记的取证弱点，本轮未改既有态）；
⑧ 交互态无跨轮像素基线；页面态跨轮 `same: 0` 归因于尺寸差异（本轮实测 2522×1518 vs E33/E35 2520×1577），**未做逐像素差分**（本机无图片差分库）；
⑨ 桌面页含实时时钟 ⇒ 字节数逐轮会变；
⑩ **未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 触发条件；E31 已跑 122 套）；
⑪ **未跑真站套件**（`phase3s` / `phase3q`）；**未出包**（复用 E29 / E30 两个包）；
⑫ **UAC 提权弹框本体 / 多用户并存登录仍未验**（权限类环境不具备 ⇒ 延后，非产品缺陷）；
⑬ 运行期产物全部落 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ 不入库；
⑭ 未读别的项目交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`；
⑮ **本轮未 commit / 未 push**（按铁律「未获逐文件点名不 commit / push」，收口时征询授权）。

---

## 九、交付物与证据路径

### 9.1 入库文件（本轮写集）

| 文件 | 动作 | 说明（盘上回读） |
|---|---|---|
| `tools/e37-interaction-shots.cjs` | 改 | 23,871 B / sha256 `C4B3B58C…`：4 个新态 + `setInputValueJs` / `scrollIntoViewJs` + `pngDimensions` + 截图前滚入视野 |
| `tools/e36-visual-audit.cjs` | 改 | 36,039 B / `1F25F630…`：像素尺寸入报告（`augmentShotDimensions` / `collectGeometries` / `geometries` 段 / 报告尺寸列与尺寸行） |
| `tools/e36-visual-audit-selftest.cjs` | 改 | 20,535 B / `4606B6EB…`：第 8 组断言，PASS 97 → **117** |
| `docs/ecommerce-integration/ec-38-report.md` | **新增** | 本文件 |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 12,317 B / `8A6178ED…`：11 态清单 + 尺寸记账 + 期望 PASS=117 + 已知边界 |
| `docs/relay/c46-gate-baseline.md` | 改 | **§六十**（新增自测基线登记，既有基线数值一个不改） |
| `README.md` | 改 | **§5.251** + L269 索引行 |
| `task.md` | 改 | **第二百五十九阶段** |

### 9.2 仓外证据（不入库，铁律 5）

```
C:\Temp\ecclaw-verify\e38-audit\e36-visual-audit.json      ← 54,615 B（含 interaction 段 + geometries）
C:\Temp\ecclaw-verify\e38-audit\e36-visual-audit.md        ← 6,865 B
C:\Temp\ecclaw-verify\e38-audit\e36-audit-clean-shots\     ← 14 张
C:\Temp\ecclaw-verify\e38-audit\e36-audit-data-shots\      ← 14 张
C:\Temp\ecclaw-verify\e38-audit\e37-audit-interaction-clean-shots\ ← 7 张（11 态中 4 豁免无图）
C:\Temp\ecclaw-verify\e38-audit\e37-audit-interaction-data-shots\  ← 11 张
C:\Temp\ecclaw-verify\e38-run1\                            ← 首轮快照（wb-menu 选择器修复前）
C:\Temp\ecclaw-verify\e38-run2.out                         ← 第二轮 stdout
```

### 9.3 复现命令

```powershell
cd F:\soft\00selfmade\ecclaw
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e38-audit
```
