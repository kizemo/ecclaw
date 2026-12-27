# EC 工具箱 E54：干净态 22 张整页目检

> 承接 `handoff-ecclaw-ecommerce-e53-2026-12-26.md` §六 **候选 1**（推荐方案）「干净态 22 张整页目检」（闭合 E50 诚实清单第 2 条）。**只读取证**：零工具 / 零断言 / 零产品代码改动；零新增 npm 依赖；宿主 MCP 工具数恒 **27**；GUI 套件数 **122** 恒等；运行期产物只写 `C:\Temp\ecclaw-verify\e54\`。数据源 = E52 端到端实跑的 51 张 PNG 中的干净态 22 张（`C:\Temp\ecclaw-verify\e52-audit\`，未改动）。

## 一、背景与目标

E50 逐张复验 E49 的 51 张 PNG 时，`docs/ecommerce-integration/ec-50-report.md` §七 诚实清单第 2 条留下一项：**干净态 22 张（页面干净态 14 + 交互干净态 8）未逐张整页目检**——它们当时只作为差异对照的左列出现在裁剪窗口里。E53 已闭合第 1 条（大跨度簇逐字细读），本轮目标：

1. 对 E52 新截图的干净态 22 张做机器体检（尺寸 / 平均亮度 / 近黑 / 近白 / 采样颜色数），排除黑图 / 白屏 / 空图 / 纯色；
2. 22 张逐张整页目视（半尺寸成对总览），检查有无豆腐块 / 乱码 / 布局塌陷 / 控件重叠 / 异常截断；
3. 记录空态与示例态文案是否与预期一致（无数据 / 未配置 / 未接线等）。

## 二、方法

1. **脚本**：`C:\Temp\ecclaw-verify\e54\sheets.cjs`（纯 JS PNG 编解码，无依赖）：
   - 机器体检：对 22 张 E52 干净态 PNG 每 3 像素采样，计算平均亮度（`0.299R+0.587G+0.114B`）、近黑（<12）占比、近白（>245）占比、采样颜色数（上限 60,000）；结果落 `health54.json`。
   - 成对总览：每张 2×2 盒式下采样到 1261×678，两页竖排拼成 1261×1362（间隔 6 px），共 11 张 `sheet-01..11.png`：`sheet-01..07` = 页面干净态 14 张（按文件名排序两两成对）；`sheet-08..11` = 交互干净态 8 张（两两成对）。
2. **目视**：11 张总览逐张读图（本轮 11 次读图），每张对应两页逐页记录内容与观感。

## 三、机器体检（22/22）

| 指标 | 实测范围 | 判定 |
|---|---|---|
| 尺寸 | 22/22 = `2522×1357` | 一致 |
| 平均亮度 | 35.3（`iclean/page-settings-search`）… 51.2（`clean/page-packages`） | 无黑屏 / 无白屏 |
| 近黑（<12）像素占比 | 22/22 均 **0%** | 无黑屏 |
| 近白（>245）像素占比 | 最大 **0.14%**（`clean/page-desktop`）；`iclean/page-wb-menu` 0.13% | 无白屏 |
| 采样颜色数 | 257（`iclean/page-history-clear-data`）… 1878（`iclean/page-wb-menu`） | 无纯色 / 空图 |

## 四、逐页目检（22 张）

### 4.1 页面干净态 14 张（`e36-audit-clean-shots`）

| # | 页 | 实读内容要点 | 判定 |
|---|---|---|---|
| 1 | `page-automation` | 左栏「脚本」6 个内置脚本（`参考成详采集` / `千牛搜推素材扫描快照` / `千牛搜推图文发布前检查` / `生意参谋关键词采集` / `淘宝销量Top 采集` / `网页文章保存为 Markdown`）；本地目录 `C:\Temp\ecclaw-verify\e36-audit-clean-userdata\automation-scripts` + 内置目录；**无**损坏脚本告警；选中 `参考成详采集`：详情「读取当前参考页面正文与公开图片引用，按不可信参考数据整理为 Markdown 存入 ecclaw 文件库。结构化合同（REFERENCE_DETAIL_SOURCE_V1、权限与草稿状态）由平台包动作 taobao.referenceDetail.capture 承担，本脚本只做薄编排。」· 平台 taobao · 起始地址 `{{url}}` · 变量「参考页面地址」必填 · 导出目录提示 `ecommerce-reference-detail` · 步骤预览 4 步 · 按钮「运行脚本」「复制到本地并编辑」· 最近运行记录空态文案 | 正常，空态与内置资源一致 |
| 2 | `page-canvas` | 「（还没有画布文档）」「还没有画布」；工具栏按钮灰显禁用；画布标题占位；空画布；底部「平移 − 100% + 适配 完整 吸附」 | 正常，空态 |
| 3 | `page-chat` | 侧栏 默认会话 0 条消息；主区空态「还没有对话。先在「大模型」页配置一个 Provider，再启动内核。」；输入框「输入消息，Ctrl+Enter 发送」+「发送」；右上「内核未启动 / 浏览器」 | 正常，空态 |
| 4 | `page-desktop` | 工作台：标签 淘宝网 / 生意参谋 / 千牛工作台；首页「晚上好，卖家朋友」「欢迎回来！选择应用开始你的工作」+ 时钟 21:55 + 日期 12月26日 星期六；快捷入口 14 个磁贴（淘宝网 · 千牛工作台 · 生意参谋 · 达摩盘 · 1688 · BI 系统 · 研报分析 · 小红书 · 抖音 · 京东 · 无限画布 · AI 助手 · 文件系统 · 技能市场）；远程插件应用空态「未接线：远程应用来源尚未接入，此处不展示任何应用条目」 | 正常（时钟与 E52 运行时刻 21:55 吻合） |
| 5 | `page-files` | 侧栏「文档」空；主列表「文件库为空」；右侧预览面板空白 | 正常，空态 |
| 6 | `page-help` | 搜索框「搜索帮助内容...」；左侧 12 个分组（快速开始选中 · 桌面与工作台 · 对话 · 大模型与服务商 · 技能与平台包 · 宿主操作与信任范围 · 文件库 · 宿主事件与 MCP · 画布 · 设置速查 · 快捷键速查 · 常见问题）；正文「快速开始 / 帮助中心本身 / 三步起步（1 打开「大模型」页… 2 点击状态栏左侧的「内核未启动」… 3 切到「对话」页按 Ctrl+Enter…）/ 对话页空态原文 / 视图导览 9 条 / 桌面与工作台…」 | 正常，文字完整 |
| 7 | `page-host-replay` | 宿主事件（poll 订阅式持续刷新）；观察器 `ecclaw-observer-demo` + pageId（可空）+「启动持续观察」；持续观察「还没有持续观察」；增量事件流三复选框 +「0 条中显示 0 条 · observe=0 · approval=0 · page=0」「还没有事件」；历史回放（事件已落盘）说明 +「当前 0 条，覆盖 0 天，占用 0 B（明文 0 个分片 / 归档 0 个）」+ 起始 seq / pageId 输入 + 三复选框 +「回放」 | 正常，空态 |
| 8 | `page-host-summary-block` | 事件汇总（按平台包 / 类型 / 天聚合）说明 + packageId 输入 + 按天下拉 +「汇总」；按平台包「没有命中的事件」；按类型 / 按天「命中 0 条，覆盖 0 天」；时间序列趋势「没有可成趋势的事件」；导出（把观察记录拿走）说明 + JSONL 格式下拉 + packageId +「导出」+ 复选框组 | 正常，空态；窄列复选框标签换行显示、无截断 |
| 9 | `page-host-summary` | 与 `page-host-replay` 干净态同画面（宿主事件页顶部，空态：0 条 / 0 天 / 0 B） | 正常，空态 |
| 10 | `page-host` | 与 `page-host-replay` 干净态同画面（宿主事件页顶部，空态） | 正常，空态 |
| 11 | `page-models` | 大模型接入说明「支持任意 OpenAI 兼容 / Anthropic 兼容端点与本地推理。配置写入 openclaw.json 的 models.providers，密钥请以 Base64/明文谨慎保存。」；左栏「尚未配置任何 Provider」；表单占位（Provider ID `my-gateway` · 显示名 `我的推理网关` · 接口类型 OpenAI 兼容 (v1/chat/completions) · Base URL `https://api.example.com/v1 或 http://127.0.0.1:11434/v1` · API Key · 默认模型 `gpt-4o-mini` · 模型清单空文本域 · 本地推理端点（Ollama / LM Studio / vLLM）复选框）+「保存」「测试连接」 | 正常，空态 |
| 12 | `page-packages` | 平台技能包：左栏 6 个内置平台包（1688 · 抖音 · 观察器示例包 · 写操作示例包 · 千牛搜推 · 淘宝/天猫）；顶部「重新扫描 / 探测能力 / 生成 Agent 技能」；「内置浏览器宿主（实验）」区：店铺登录态「默认店铺（默认）」+ 新店铺名 +「新建店铺」+ 说明「每个店铺一个独立 partition（登录态互不串味）；切换店铺会关闭当前页面，需要重新打开。」+ 地址 / 平台包 id / 数据查询 id / 动作能力 id / 页面 id 输入 + 动作按钮；「远程包仓库」区说明 + 仓库地址输入 +「拉取清单」 | 正常；窄栏按钮文字逐字竖排换行（设计所致，无重叠 / 截断） |
| 13 | `page-settings` | 设置 · 常规：搜索设置；启动段（启动行为「不自动拉起（手动启动）」· 说明 · 上次自动拉起「尚无记录…」· 内核可执行文件 `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\resources\app\node_modules\openclaw\openclaw.mjs`）；默认工作区（默认视图「对话」）；更新段「已装 6 个平台包」清单（1688 / 抖音 / 观察器示例包 / 写操作示例包 / 千牛搜推 / 淘宝/天猫，各 0.1.0 与页面数）+ 说明 | 正常 |
| 14 | `page-skills` | 技能：左栏已安装均为内置托管技能（`ecclaw-canvas` / `ecommerce-fact-guard` / `ecommerce-knowledge-base` / `ecommerce-link-planning` / `ecommerce-reporting` / `ecommerce-video-studio` / `ecommerce-visual-studio` / `ecommerce-workflow` 等，**无**用户技能）；主列技能卡描述与新文案一致；右侧编辑区占位「技能名（新技能请填写）」+ 模板 +「保存到 user-skills」 | 正常（干净态无用户技能，与夹具一致） |

### 4.2 交互干净态 8 张（`e37-audit-interaction-clean-shots`）

| # | 页 | 实读内容要点 | 判定 |
|---|---|---|---|
| 15 | `page-automation-editor-invalid` | 「新建脚本」对话框（滚动到校验区）：「保存后会写到本地脚本目录：`C:\Temp\ecclaw-verify\e37-audit-interaction-clean-userdata\automation-scripts`」；步骤区「存为 Markdown / 存进文件库 / 等待 1000」；JSON 文本域 `{ "inputFrom": "article", "defaultDir": "snapshots" }`；红色校验框「有 1 处要改 / 第 2 个变量没填名字」；按钮「取消」「保存到本地目录」 | 正常，校验错误态清晰 |
| 16 | `page-automation-editor` | 同一「新建脚本」对话框（滚动到顶部）：基础信息（脚本 ID `my-script` · 名称 `给我起个名字` · 说明 `这条脚本干什么用` · 平台 `local` · 起始地址 `{{url}}`）；变量`+ 加一个变量`（`url` / `网址` / 默认值 / 必填勾选 / 删）；步骤`+ 加一步`（「等一下」「等页面渲染」）；按钮「取消」「保存到本地目录」 | 正常 |
| 17 | `page-chat-side` | 对话页 + 右侧侧栏：地址栏 +「新标签」「刷新」「附加到对话」「存为 Markdown」；「还没有打开的页面」；主区对话空态与输入框 | 正常，侧栏空态 |
| 18 | `page-help-search` | 帮助搜索「视图」：结果列表 5 条（`快速开始 › 帮助中心本身` · `快速开始 › 视图导览` · `宿主操作与信任范围 › 登录态` · `画布 › 控件条与视图` · `快捷键速查 …`）高亮命中词；下方仍显示快速开始正文 | 正常，搜索命中与高亮正确 |
| 19 | `page-history-clear-data` | 居中对话框「删除浏览数据」：说明「将删除所选的浏览器数据。时间范围仅精确作用于浏览记录；Cookie 可选择清理范围。」；时间范围下拉「时间不限」；复选项「缓存的图片和文件」（已勾选，说明「释放磁盘空间；页面会重新加载。」）·「Cookie 及其他网站数据」（未勾选，说明「将退出所有已登录的网站。」）·「浏览记录」（已勾选，说明「清除地址栏补全和历史记录中的记录（按上面的时间范围）。」）；按钮「取消」「删除数据」 | 正常（默认勾选与口径一致） |
| 20 | `page-packages-probe` | 平台包页（滚动到探针区）：上方残留动作区底部（滚动位置所致）；「远程包仓库」区说明 + 仓库地址 `https://repo.example.com/platform-packages` +「拉取清单」；6 张内置平台包卡（`1688` · `抖音` · `观察器示例包` · `写操作示例包` · `千牛搜推` · `淘宝/天猫`），站点 / 页面 / 文档 / 能力 / 工具各字段文字完整（如 1688：站点 1688.com, *.1688.com（优先级 10）· 页面 search、detail · 文档 2 篇 · 运行时 runtime.cjs · 能力 2 项 · 页面 0 个 · 工具 alibaba_1688_search_products、alibaba_1688_get_supply_detail） | 正常，字段完整；卡片底部随视口滚动自然截断 |
| 21 | `page-settings-search` | 设置 · 外观：搜索「主题」⇒「1 项命中」；主题段（配色「深色（VS Code Dark+）」·「立即生效并记住」）；字体与字号段（界面字体「系统默认（无衬线）」· 界面字号 `13 px`）；信息密度段（「常规」） | 正常，搜索命中正确 |
| 22 | `page-wb-menu` | 工作台右上菜单展开：收藏当前页 · 存为 Markdown（落文件库）· 搜索标签页（Ctrl+Shift+A）· 在页面中查找（Ctrl+F）· 隐藏书签栏（Ctrl+Shift+B）· 导入书签…（HTML）· 双击标签页关闭 · 垂直显示标签页 · 刷新 · 历史记录…（Ctrl+H）· 下载内容…（Ctrl+J）· 删除浏览数据…（Ctrl+Shift+Delete）· 打开主页；背景工作台显示 21:57 / 12月26日 星期六 | 正常（菜单无重叠 / 截断） |

## 五、判定与结论

- **22/22 通过**：机器体检无黑图 / 白屏 / 空图 / 纯色；22 张逐张整页目视——**未见**豆腐块（□）、乱码、黑图、白屏、空图、布局塌陷、控件重叠或截断。
- 空态文案与设计一致：文件库空、画布无文档、对话空态、大模型无 Provider、自动化无运行记录、宿主事件 0 条 / 0 天 / 0 B、平台包 6 个内置包、技能 8 项托管（无用户技能）等；交互干净态 8 张（新建脚本表单与校验错误、对话侧栏、帮助搜索、删除浏览数据对话框、探针区平台包卡、设置搜索、工作台菜单）渲染正常。
- 观察到的正常布局行为（非缺陷）：`page-packages` / `page-packages-probe` 窄栏动作按钮文字逐字竖排换行；`page-host-*` 窄列复选框标签换行；滚动视口底缘内容自然截断（滚动条可见）。均为既定样式，无重叠 / 遮挡。
- E50 诚实清单第 2 条**已闭合**。

## 六、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；工作区含 E41–E53 未提交改动；HEAD `c6440b2`。
2. 本轮只目检干净态 22 张（E52 新截图）；数据态 22 张与其余 7 张交互数据态已由 E50（E49 截图）逐张体检 / 目视，本轮未重做。
3. 总览为 2×2 盒式下采样半尺寸（1261×678 / 成对 1261×1362），文字以目视读出为准，未使用 OCR；关键文字与内置资源（`resources/skills/*/SKILL.md` 等）在 E53 已核对之处沿用结论。
4. 机器体检每 3 像素采样，颜色数上限 60,000；统计不进入任何门禁计数。
5. F3（路径串噪声）/ F4（状态条矩形）未处理；未跑端到端 / L1 全量 / 真站套件 / 未出包。
6. 运行期产物全部落 `C:\Temp\ecclaw-verify\e54\`（铁律 5）；未读别的项目交接卡，结论只写本仓库 `docs/` 与 `task.md`。

## 七、证据路径与复现

- 目录：`C:\Temp\ecclaw-verify\e54\`（`sheets.cjs` · `health54.json` · `sheet-01.png` … `sheet-11.png`）
- 总览配对：`sheet-01` clean automation + canvas · `sheet-02` clean chat + desktop · `sheet-03` clean files + help · `sheet-04` clean host-replay + host-summary-block · `sheet-05` clean host-summary + host · `sheet-06` clean models + packages · `sheet-07` clean settings + skills · `sheet-08` iclean automation-editor-invalid + automation-editor · `sheet-09` iclean chat-side + help-search · `sheet-10` iclean history-clear-data + packages-probe · `sheet-11` iclean settings-search + wb-menu
- 数据源：`C:\Temp\ecclaw-verify\e52-audit\`（`e36-audit-clean-shots` 14 · `e37-audit-interaction-clean-shots` 8）
- 复现：`node C:\Temp\ecclaw-verify\e54\sheets.cjs`（体检 + 总览生成）
- 上游：`docs/ecommerce-integration/ec-50-report.md`（§七 诚实清单）· `ec-53-report.md` · `handoff-ecclaw-ecommerce-e53-2026-12-26.md`
