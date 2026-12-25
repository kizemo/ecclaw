# E37 · 交互态取证扩展（`--interaction` 档）—— 执行报告

> 仓库：`ecclaw` · 阶段：E37（顺延批次，承接 E36 交接卡 §七 第 1 条） · 日期：2026-12-25
> 上游：[ec-36-report.md](./ec-36-report.md) · [ec-36-visual-audit-usage.md](./ec-36-visual-audit-usage.md)
> 交接：`handoff-ecclaw-ecommerce-e37-2026-12-25.md`（仓库根，gitignored 不入库）

---

## 一、背景与目标

E36 把「装机后全量界面取证」合成**一条命令**（门禁 → 干净态逐页截图 → 有数据态逐页截图 → 机器判据 →
逐张 sha256 对照 → JSON + Markdown 双份报告），并在诚实清单第 ⑪ 条明确记下**未覆盖面**：

> **未覆盖**页内二级抽屉 / 对话框 / 弹层 / 错误态 / 加载态

E36 交接卡 §七 **第 1 条**即据此写明下一步方向：**把取证矩阵扩到「交互态」**。

**本轮目标**：在 E36 编排器上加 `--interaction` 一档 —— 在页面里**真的点开**抽屉 / 对话框 / 弹层 /
表单校验错误态，每态追加一张截图 + 一条机器判据，产出并入同一条命令、同一份 JSON / Markdown 报告。

**红线**（本轮全程遵守）：

| 红线 | 本轮遵守情况 |
|---|---|
| 零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts`） | ✅ 一字未动 |
| 零新增 npm 依赖 | ✅ 只用 Node 内置模块 |
| 宿主 MCP 工具数恒 **27** | ✅ 零 IPC / 零契约改动 |
| 零新增 GUI 套件（套件数 **122** 恒等） | ✅ 新文件不含 `-e2e.cjs` |
| 零字面量 PowerShell 捕获（不撞 `ps-decode-selftest` ⑹ 组 8 处普查基线） | ✅ |
| 不改 E35 任何文件（其三文件 sha256 被自检断言守护） | ✅ 只**调用** E35 的 `writeDataFixture` / `primeUserDataSkeleton` / `assertIsolatedTarget` |
| 运行期产物只写 `C:\Temp\ecclaw-verify\` | ✅ |
| GUI 动作走私有虚拟桌面，不抢前台（铁律 15） | ✅ 4 个私有桌面 |
| 破坏性靶子必须是自造夹具 | ✅ 删除确认框 / 清数据弹窗**只打开、只点「取消」**，不真删、不真清 |
| 权限类实测环境不具备则延后并如实记账 | ✅ 见 §九 |
| 未获逐文件点名不 commit / push | ✅ 本轮**未提交**，收口时征询授权 |
| `handoff-*.md` 不入库 | ✅ 交接卡写仓库根，`.gitignore` 第 25 行命中 |
| 接力 prompt 会话内直出、不落盘 | ✅ |

---

## 二、设计：新增「交互态」这一档

### 2.1 为什么单独起文件，而不是把逻辑塞进 E36 编排器

E36 编排器（`tools/e36-visual-audit.cjs`）已经承担门禁解析、两档页面取证、sha256 对照、报告渲染。
交互态的「触发序列 → 目标出现 → 收尾复位」是一条独立的长链，塞进去会让编排器体积与耦合度失控。
因此本轮**新增** `tools/e37-interaction-shots.cjs`（只调用 E36 / E35，不反向依赖），E36 编排器只做「加一段 + 加一个开关」。

### 2.2 隔离布局（8 个端口互不相同）

| 布局 | 输出目录 | user-data | 下载目录 | 私有桌面 | 端口 / 预热端口 |
|---|---|---|---|---|---|
| 干净态页面 | `e36-audit-clean-shots` | `e36-audit-clean-userdata` | `e36-audit-clean-downloads` | `ecclaw-e36-audit-clean` | 9425 / 9424 |
| 有数据态页面 | `e36-audit-data-shots` | `e36-audit-data-userdata` | `e36-audit-data-downloads` | `ecclaw-e36-audit-data` | 9415 / 9414 |
| **交互态干净态** | `e37-audit-interaction-clean-shots` | `e37-audit-interaction-clean-userdata` | `e37-audit-interaction-clean-downloads` | `ecclaw-e37-audit-interaction-clean` | **9435 / 9434** |
| **交互态有数据态** | `e37-audit-interaction-data-shots` | `e37-audit-interaction-data-userdata` | `e37-audit-interaction-data-downloads` | `ecclaw-e37-audit-interaction-data` | **9405 / 9404** |

交互态**不复用** E35 `runPageShots` 的实例，避免改动 E35；端口全部独立 ⇒ 与其它取证批次可并存。
「有数据态」交互实例复用 E35 的 `writeDataFixture`（13 项夹具）写入同一个隔离 user-data ⇒ 交互态与页面态看到**同一份数据**。

### 2.3 一个状态的执行流程

```
reset（复位到目标视图，必要时清空浮层）
 → prime（起一次实例让应用自建 user-data 骨架 → 杀进程 → 覆盖写夹具）
 → launch（带 --remote-debugging-port 起隔离实例）
 → actions（逐条触发：JS 表达式 / CDP 键盘事件；每步等目标 testid 出现）
 → capture（Page.captureScreenshot 抓一张）
 → cleanup（关掉浮层，避免遮罩挡住下一个状态的导航点击）
 → stop（杀实例）
```

### 2.4 判据三层

| 档 | 含义 | 是否判失败 | 是否算通过 |
|---|---|---|---|
| **必过（required）** | 触发成功 ∧ 目标元素出现（可见且有文本）∧ 字节 > 1000 ∧ U+FFFD = 0 | ✅ 是 | ✅ 是 |
| **豁免（excused）** | 该态在当前状态下**没有触发前提**（干净态磁盘上无脚本 / 无文件 / 无文档）⇒ **环境缺口，不是产品缺陷** | ❌ 否 | ❌ 否 |
| **尽力而为（best-effort）** | 靠 CDP 键盘投递触发（`Ctrl+H`），在不同桌面环境下可能不稳 | ❌ 否（但**必须记账**） | ❌ 否（记账：触发成功与否 + 原因） |

豁免 / 尽力而为都进报告，**不静默丢弃** —— 这是本轮设计的核心纪律：机器判不了的东西必须留痕。

---

## 三、交互态清单（7 态）

| # | 态 key | 形态 | 视图 | 目标 testid | 档 | 干净态 | 有数据态 |
|---|---|---|---|---|---|---|---|
| 1 | `automation-editor` | 弹层 · 模态脚本编辑器 | 自动化脚本 | `auto-ed-mask` | required | 必过 | 必过 |
| 2 | `automation-editor-invalid` | 错误态 · 表单实时校验 | 自动化脚本 | `auto-ed-error` | required | 必过 | 必过 |
| 3 | `automation-delete-confirm` | 对话框 · 内联删除确认 | 自动化脚本 | `auto-delete-confirm-box` | required | **豁免**（无脚本可删） | 必过 |
| 4 | `chat-side` | 二级抽屉 · 内嵌浏览器侧栏 | 对话 | `chat-side` | required | 必过 | 必过 |
| 5 | `files-doc-preview` | 二级面板 · 文档预览 | 文件库 | `doc-preview` | required | **豁免**（无文件） | 必过 |
| 6 | `canvas-export-panel` | 二级抽屉 · 导出面板 | 画布 | `canvas-export-panel` | required | **豁免**（无文档） | 必过 |
| 7 | `history-clear-data` | 对话框 · 删除浏览数据 | 桌面工作台 | `wb-clear-data` | **best-effort** | 尽力而为 | 尽力而为 |

- **态 2（校验错误态）**：打开模态编辑器后点「添加变量」，留空 ⇒ 触发 `draftToScript` 本地校验 ⇒ 错误文案出现。
- **态 3（内联删除确认）**：点第一个脚本的删除图标 ⇒ 出现内联确认框 ⇒ **点「取消」收尾**（不真删）。
- **态 7（清数据弹窗）**：用 CDP 键盘投递 `Ctrl+H` 打开工作台历史面板，再点「删除浏览数据」⇒ 弹窗出现 ⇒ **点「取消」收尾**（不真清）。

---

## 四、离线契约自检（`tools/e36-visual-audit-selftest.cjs`）

**PASS=97 / FAIL=0**（退出码 0，零 GUI / 零 Electron / 零安装件依赖，秒级可跑）。

E36 时为 62/0 ⇒ 本轮 **+35** 条，全部来自新增的**第 7 组「交互态契约」**：

1. 状态清单：`key` 唯一、字段齐全（`view` / `kind` / `tier` / `expect` / `actions`）；
2. 必过与豁免**不相交**（`INTERACTION_REQUIRED_CLEAN` ∩ `INTERACTION_EXCUSED_CLEAN` = ∅）；
3. 判据分层正确（`INTERACTION_REQUIRED_DATA` = 全部 `required` 档）；
4. 跳过与豁免**都记账**（进 `excused` 清单，不静默丢弃）；
5. 尽力而为**必须记账**（进 `bestEffort` 段，含触发结果与原因）；
6. 张数不符**判失败**；
7. 合规检查：交互态模块零字面量 PS 子进程调用 / 零字面量 PS 字符串 / 文件名不含 `-e2e.cjs` / 不含硬编码用户目录；
8. 沿用 E36 的六组：门禁输出解析 · 判据分层 · 逐张 sha256 对照 · 报告渲染 · 本文件自身合规 ·
   **E35 三文件 sha256 与台账登记值逐字一致**（防「E36 / E37 碰 E35」退化）；
9. 章节号断言随报告章节重排同步更新（一 门禁 / 二 干净态 / 三 有数据态 / **四 交互态** / 五 sha256 对照 /
   六 问题清单 / 七 页签明细 / 八 诚实口径）。

---

## 五、端到端实跑结果

**命令**（一条命令跑完全量取证）：

```powershell
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e37-audit
```

**结论**：`ok: true` / `problems: []`；实跑窗口 `2026-12-25T12:38:17.512Z → 12:43:26.296Z`（约 5 分 9 秒）。

| 项 | 结果 |
|---|---|
| 门禁 out（`out-consistency-check.cjs --selftest`） | **99 / 0**（exit 0 · 2,568 ms · `baselineMatch: true`） |
| 门禁 GUI（`run-gui-suites-selftest.cjs`） | **219 / 0**（exit 0 · 17,273 ms · `baselineMatch: true`） |
| 门禁 ecom（`ecommerce-selftest.cjs`） | **1574 / 0 / WARN 3**（exit 0 · 20,883 ms · `baselineMatch: true`） |
| 页面态 | **28/28**（干净态 14 + 有数据态 14）全部「字节 > 1000 ∧ U+FFFD = 0」 |
| 交互态 | **11 张全过**：干净态 **3 必过 + 3 豁免 + 1 尽力而为**、有数据态 **6 必过 + 0 豁免 + 1 尽力而为**，`problems: []` |
| 夹具 | 有数据态交互实例复用 E35 的 `writeDataFixture`，`itemCount = 13` |

字节数（干净态页面）：desktop 141,340 · chat 70,233 · models 112,499 · skills 250,906 · packages 255,132 · automation 272,131 · files 48,687 · host 171,370 · host-replay 171,370 · host-summary 171,404 · host-summary-block 162,591 · canvas 101,171 · help 275,613 · settings 157,895。

字节数（有数据态页面）：desktop 142,113 · chat 71,692 · models 187,664 · skills 241,572 · packages 266,632 · automation 289,985 · files 134,695 · host 172,699 · host-replay 172,974 · host-summary 172,942 · host-summary-block 148,425 · canvas 179,887 · help 277,105 · settings 169,232。

字节数（交互态）：干净态 automation-editor 71,789 · automation-editor-invalid 77,182 · chat-side 77,807 · history-clear-data 57,905（3 个豁免态无图）；
有数据态 automation-editor 72,213 · automation-editor-invalid 77,629 · automation-delete-confirm 304,080 · chat-side 79,213 · files-doc-preview 134,695 · canvas-export-panel 184,607 · history-clear-data 57,905。

### 5.1 首轮实跑暴露工具自身一处选择器 bug，已修并在第二轮复跑坐实

首轮实跑 7 态里 `history-clear-data` **触发失败**（记进 `bestEffort`：`触发动作未执行成功` + `交互目标未出现（wb-clear-data）`）。
根因：**「删除浏览数据」不是 `<button>`**，而是 `div[data-testid="wb-history-rail-clear"]`（`src/views/HistoryPanel.tsx:203-209`）
⇒ 只按 `button, .link` 找文本会漏掉。已改为**先按 testid 点、文本兜底**（新增 `clickTestIdOrTextJs`），
第二轮复跑该态 **`triggered: true` ∧ `appeared: true` ∧ `problems: []`**（字节 27,038 → 57,905 ⇒ 弹窗真的出现在画面上）。
**产品代码零改动**（只改工具侧的选择器）。首轮产物已留证于 `C:\Temp\ecclaw-verify\e37-run1\`。

---

## 六、逐张肉眼过目

**过目范围**：本轮实跑 **39 张** PNG（页面态 28 = 干净 14 + 有数据 14；交互态 11 = 干净 4 + 有数据 7）。
**结论**：**PASS 28 / FAIL 11**；中文**全部 39 张无豆腐块、无乱码**、**无黑图 / 无空图**、**无底部裁切**
（客观证据：28 张主窗口图最后 3 个像素行的亮像素数全为 0）。

> 说明：过目由**独立检查会话**逐张打开 PNG 完成（含放大裁切取证，裁切图只落在临时目录 `C:\Temp\ecclaw-verify-zoom\`，**未改动任何被审计文件**）。
> 机器判据（本轮 39 张全过）与肉眼判据（11 张 FAIL）**不是一回事**：机器只判「字节 / U+FFFD / 目标出现 / 触发成功」，
> 排版崩坏、控件文字溢出、元素重叠**只有肉眼过目能发现**。

### 6.1 11 张 FAIL 清单（按严重度）

| # | 图 | 现象 | 判据 | 是否本轮引入 |
|---|---|---|---|---|
| 1 | `page-packages.png`（干净 + 有数据，2 张） | 右侧动作栏**栅格崩坏**：「执行数据查询」6 字逐字竖排、「新建店铺」4 字竖排、「当前 partition: persist:ecclaw-host」折成 4 行、「拉取清单」折成 2 行；左侧标签「店铺 / 登录 / 态:」逐字竖排、「agent 写操作:」断词 | 布局塌陷 + 文字溢出 | **否** —— E36 已记「平台包页内嵌浏览器宿主（实验）面板示意图区竖条与标签视觉交叠（E35 参考图同形）⇒ 既有现象」；本轮零产品代码改动 |
| 2 | host 家族 8 张（干净 / 有数据 × `host` · `host-replay` · `host-summary` · `host-summary-block`） | 右侧窄栏「回放」「汇总」按钮中文**一字一行**竖排（回/放、汇/总） | 控件文字溢出 | **否** —— 与 E36「3 处排版观察（窄按钮换行 2 处）」同源 |
| 3 | `page-canvas-export-panel.png`（1 张） | 画布缩放工具条「平移 − 139% + 适配 完整 吸附」浮在「风险提示」节点正文上，节点首字被按钮边缘盖住 | 元素重叠 | **否**（既有 HUD 行为）—— 但**首次被取证**：E36 未覆盖画布导出态 |

**裁决**：3 类都是**既有排版现象**，不是本轮引入的回归（本轮零产品代码改动）；但「平台包页栅格崩坏」严重度最高，
**是否修属产品代码改动、超出本轮「零产品代码改动」边界 ⇒ 记账并交产品侧裁决**。

### 6.2 证据力问题（截图内容与预期不符，机器判据抓不到）

| # | 发现 | 影响 |
|---|---|---|
| 1 | `clean page-host.png` ≡ `clean page-host-replay.png`（**SHA256 一致**）；`host-summary` 与 `host` 仅 0.04% 像素差 | 干净态的 3 张宿主补拍**拍的是同一屏**，没拍到「历史回放 / 事件汇总」区（E36 把这 3 张列为干净态豁免，**豁免是对的**） |
| 2 | `data page-files.png` ≡ `interaction-data page-files-doc-preview.png`（**逐字节相同**） | 交互态 `files-doc-preview` 在有数据态**没有产生画面差异** —— 预览面板在有数据态**本就常驻** ⇒ 该态取证有效性打折（目标 testid 出现 ≠ 交互后才出现） |
| 3 | 两张 `page-automation-editor-invalid.png` 里**看不到任何红色校验文案 / 红框**（只多了一行空变量）；但机器判据 `auto-ed-error` **出现了** | 「错误态」这一态**可能被截到模态滚动区之外** ⇒ 下一版建议在截图前把目标元素 `scrollIntoView` |
| 4 | `interaction-clean page-history-clear-data.png` ≡ `interaction-data page-history-clear-data.png`（逐字节相同） | 弹窗打开后背景被遮罩盖住 ⇒ 两种状态画面本就应一致，**属合理**；且本轮已修好触发（run2 画面上确实弹出「删除浏览数据」对话框，见 §五.1 与 §6.3） |
| 5 | `data page-chat.png` 与 `clean page-chat.png` 仅 0.07% 像素差 | 有数据态**未注入任何对话消息** ⇒ 对话页实际只验到空态（环境缺口，E36 已记） |

### 6.3 本会话亲自过目的 2 张（run2 终版）

- `page-history-clear-data.png`（有数据态 · run2）：**「删除浏览数据」对话框真的弹出** —— 标题「删除浏览数据」· 说明文案 ·
  「时间范围」下拉「时间不限」· 三个勾选项（保存的隐私与文件 ✔ · Cookie 及其他网站数据 ☐ · 浏览记录 ✔）·
  「取消」「删除数据」两枚按钮齐全；中文无豆腐块、弹窗未被裁切 ⇒ **通过**。
- `page-automation-editor-invalid.png`（有数据态 · run2）：模态「新建脚本」完整（基础信息 5 项 + 变量 2 行 + 步骤 3 步 +
  「取消 / 保存到本地目录」两枚按钮），**但看不到可见的校验错误文案** ⇒ 与 §6.2 第 3 条一致，**记账**。

---

## 七、与既有基线的对照

页面态逐张 sha256 对照（工具自带）：

| 对照 | 结果 |
|---|---|
| 干净态 ↔ **E33**（`e33-shots`） | `same: 0` / `diff: 11` / 本轮独有 3（`host-replay` · `host-summary` · `host-summary-block`） |
| 有数据态 ↔ **E35**（`e35-shots`） | `same: 0` / `diff: 14` |
| 干净态 ↔ 有数据态 | `same: 0` / `diff: 14` |

**`same: 0` 的原因是窗口几何变了，不是内容回归**（**推断**，但有盘上证据）：

- 本轮 PNG 头 IHDR 实测 **2522 × 1518**；E33 / E35 / E36 三轮实测均为 **2520 × 1577**（宽度差 2 px、高度差 59 px）。
- 本轮页面态用的**布局代码路径与 E36 完全相同**（同一组 `LAYOUT.clean` / `LAYOUT.data`、同名私有桌面
  `ecclaw-e36-audit-clean` / `ecclaw-e36-audit-data`）⇒ 差异来自**当次运行时的显示工作区**，不是代码改动。
- 两轮实测互证：**run1（修 bug 前）↔ run2（修 bug 后）页面态 28 张里 26 张字节级完全相同**，
  只有 `desktop`（含实时时钟）与 `packages` 两张不同（`packages` 的差异未逐像素核对，归因属**推断**）
  ⇒ **页面渲染本身稳定**。
- 因本机无 sharp / jimp / pngjs / canvas，**做不了逐像素差分** ⇒ 上一条是**字节级对照**，不是像素级证明。

**交互态没有上一轮的像素基线可比**（新增图组，E33 / E35 / E36 都没有交互态目录）⇒ 本轮**只做过目**，无字节级对照基线。
下一轮可把 `e37-audit-interaction-*-shots` 当作交互态的对照基线。

---

## 八、诚实清单

① **机器判据不等于肉眼观感** —— 脚本只判「字节 / U+FFFD / 目标元素出现 / 触发成功」，
「无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断」只能**逐张打开 PNG 用眼睛过**；
② **交互态只覆盖「能安全触发」的面** —— 需要真实账号 / 真站点 / 真删除的交互不在本套件内；
③ **尽力而为一档不参与成败判定** —— `history-clear-data` 靠键盘投递，不稳时只记账；
④ **干净态的 3 个豁免态是环境缺口** —— 磁盘上没有脚本 / 文件 / 文档 ⇒ 属**环境缺口不是产品缺陷**；
⑤ **对话页仍恒为空态** —— `openclaw` CLI 不在 PATH ⇒ 无内核产生消息，`api.chat.history` 仅内存 Map 不落盘
⇒ **环境缺口，非产品缺陷**（E36 已记，本轮未变）；
⑥ **宿主事件「增量事件流」首屏仍空** —— 只读内存环形缓冲、启动时不由磁盘回填 ⇒
属**产品行为变更，未实施**（需用户裁决）；
⑦ **交互态没有上一轮的像素基线可比** —— 页面态有 E33（干净）/ E35（有数据）参考目录可逐张 sha256 对照，
交互态是**新增图组** ⇒ 本轮**只做过目**，无字节级对照基线；
⑧ **未跑 L1 全量**（零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件；E31 已跑 122 套）；
⑨ **未跑真站套件**（`phase3s` / `phase3q`，需真站凭据）；
⑩ **未出包**（复用 E29 / E30 两个包）；
⑪ **UAC 提权弹框本体仍未验** —— `EnableLUA=0` + 无标准用户 + 无 VM 实例 ⇒ 权限类未授权，**延后，非产品缺陷**；
⑫ **机器级装的多用户并存真实登录仍未验** —— 建账户 = 权限类，**延后**；
⑬ 运行期产物（截图 / 报告 / 隔离 profile）全部落 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ **不入库**；
⑭ **未读别的项目的交接卡**，全部结论只写进本仓库 `docs/` 与 `task.md`；
⑮ **本轮未 commit / 未 push** —— 按用户铁律「未获逐文件点名不 commit / push」，收口时已征询授权。

---

## 九、交付物与证据路径

### 9.1 入库文件（本轮写集）

| 文件 | 动作 | 说明 |
|---|---|---|
| `tools/e37-interaction-shots.cjs` | **新增** | 交互态清单 + 捕获 + 机器判据（只调用 E35 / E36） |
| `tools/e36-visual-audit.cjs` | 改 | `--interaction` 开关 + `interaction` 段 + 报告「四、交互态取证」章节 + 新增导出 |
| `tools/e36-visual-audit-selftest.cjs` | 改 | 章节号断言更新 + 第 7 组「交互态契约」（PASS 62 → **97**） |
| `docs/ecommerce-integration/ec-37-report.md` | **新增** | 本文件 |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 增补 `--interaction` 一档（参数 / 产物 / 判据 / 已知边界） |
| `docs/relay/c46-gate-baseline.md` | 改 | **§五十九**（新增自测基线登记，既有基线数值一个不改） |
| `README.md` | 改 | **§5.250** + L269 索引行 |
| `task.md` | 改 | **第二百五十八阶段** |

### 9.2 仓外证据（不入库，铁律 5）

```
C:\Temp\ecclaw-verify\e37-audit\e36-visual-audit.json      ← 机器可读全量报告（含 interaction 段）
C:\Temp\ecclaw-verify\e37-audit\e36-visual-audit.md        ← 人可读报告（八节）
C:\Temp\ecclaw-verify\e37-audit\e36-audit-clean-shots\      ← 干净态页面 14 张
C:\Temp\ecclaw-verify\e37-audit\e36-audit-data-shots\       ← 有数据态页面 14 张
C:\Temp\ecclaw-verify\e37-audit\e37-audit-interaction-clean-shots\  ← 交互态（干净态）7 张
C:\Temp\ecclaw-verify\e37-audit\e37-audit-interaction-data-shots\   ← 交互态（有数据态）7 张
```

对照参考目录（上一轮）：`C:\Temp\ecclaw-verify\e33-shots\`（干净态）· `C:\Temp\ecclaw-verify\e35-shots\`（有数据态）

### 9.3 复现命令

```powershell
cd F:\soft\00selfmade\ecclaw
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e37-audit
```
