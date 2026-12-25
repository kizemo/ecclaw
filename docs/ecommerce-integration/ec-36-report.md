# E36 · 装机后全量界面取证 —— 一条命令（编排器 + 离线契约自检 + 跨机复现说明）

> 仓库：`ecclaw`（Electron 桌面端） · 阶段：**E36**（顺延批次） · 日期：2026-12-25
> 上游：[ec-35-report.md](./ec-35-report.md) · [ec-35-data-fixture-repro.md](./ec-35-data-fixture-repro.md)
> 本轮配套：[ec-36-visual-audit-usage.md](./ec-36-visual-audit-usage.md)

---

## 一、背景

E24 / E30 / E33 / E34 / E35 各自造了一台取证机器：有人跑空态截图、有人跑有数据态截图、有人只跑门禁。
入口、目录、端口、判据各不相同，换一台机器复现就得重新读代码。

E34 的诚实清单第 ⑭ 条写明「夹具生成器 / 截图器 / 补拍脚本在 `C:\Temp\ecclaw-verify\` ⇒ **不在版本库**」。
E35 把「有数据态取证」搬进了仓内（三个 `tools/e35-*.cjs` + 离线自检 + 复现说明），但**仍然是一次一件事**：
要干净态就单独跑 `e33` 那套，要门禁就单独跑三条命令。

**E36 的目标**：把散落的取证动作合成**一条命令**。

承接交接卡 `handoff-ecclaw-ecommerce-e35-2026-12-25.md` §七 **第 1 条**
（「把 E24 / E30 / E33 / E34 / E35 散落的取证脚本合成一条『装机后全量界面取证』命令」）。

## 二、目标判据（可验证）

| # | 判据 | 怎么验 |
|---|---|---|
| 1 | 一条命令跑完：三项收口门禁 → 干净态逐页截图 → 有数据态逐页截图 → 机器判据 → 逐张 sha256 对照 → JSON + Markdown 双份报告 | `node tools/e36-visual-audit.cjs --exe "<安装件>"` 退出码 0 + 报告落盘 |
| 2 | 干净态 = 隔离空 profile（不碰真实用户 profile / `%APPDATA%` / 仓库） | 隔离守卫 fail-closed（`assertIsolatedTarget`）+ 自检负例 |
| 3 | 有数据态 = 隔离 + 13 项自造夹具，且**复用 E35 的夹具生成器**（不改 E35 任何文件） | 夹具 `itemCount = 13` + E35 三文件 sha256 与台账登记值逐字一致 |
| 4 | 机器判据逐张成立：导航点中 ∧ 视图激活 ∧ 字节 > 1000 ∧ U+FFFD = 0 | 报告 `judge.problems` 为空 |
| 5 | 逐张 sha256 对照（干净态 ↔ 有数据态、有数据态 ↔ E35、干净态 ↔ E33） | 报告 `compareCleanVsData` / `compareDataVsRef` / `compareCleanVsRef` |
| 6 | 离线契约自检可独立跑（零 GUI、秒级） | `node tools/e36-visual-audit-selftest.cjs` 退出码 0 |
| 7 | 零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · GUI 套件数恒 122 | 台账回填 + `ps-decode-selftest` ⑹ 组普查基线 |

## 三、工具设计（三件套）

| 文件 | 作用 | 关键约束 |
|---|---|---|
| `tools/e36-visual-audit.cjs`（编排器） | 一条命令的编排：门禁 → 干净态 → 有数据态 → 判据 → 对照 → 双份报告 | 零字面量 PowerShell 捕获；路径根取自 `tools/lib/suite-paths.cjs`；实例启停走 `tools/lib/launch-sandbox-instance.cjs` |
| `tools/e36-visual-audit-selftest.cjs`（离线自检） | 解析口径 / 判据分层 / 对照 / 渲染 / 自身合规 / **E35 未被改动** 六组断言 | 零 GUI、零 Electron、零安装件依赖 |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（用法 + 跨机复现） | 前置条件、参数表、产物清单、判据口径、跨机复现六步、已知边界 | —— |

### 3.1 干净态怎么来的（关键）

应用启动时的初始化会**冲掉**预置的 `openclaw.json` / `ecclaw-settings.json`（E34/E35 的老坑），
所以「空 profile」不能靠删目录得到，必须**让应用自己建骨架**：

```
resetIsolatedDir（清空隔离 user-data）
  → primeUserDataSkeleton（起一次实例让应用自建骨架 → 杀掉）
    → runPageShots({ skipFixture: true, skipPrime: true })（不写夹具，逐页截图）
```

`runPageShots` 的 `skipFixture:true` 分支**整段跳过**「清空 → 预热 → 写夹具」三步，
所以外部先 reset + prime、再截图是安全的（E35 源码 L124–L149 逐行核实）。

### 3.2 有数据态怎么来的

直接走 E35 的 `runPageShots()`：内部自带 reset → prime → 写 13 项夹具 → 截图，**E35 一个字未改**。

### 3.3 判据分层（干净态与有数据态口径不同）

| 图组 | 张数 | 干净态 | 有数据态 |
|---|---|---|---|
| 主应用页面 11 张 | 11 | **必过** | **必过** |
| 宿主事件补拍 3 张（`host-replay` / `host-summary` / `host-summary-block`） | 3 | **豁免** | **必过** |

**为什么干净态豁免补拍**：干净态磁盘上没有事件数据，「回放 / 汇总」可能点不中、汇总区块可能根本不存在。
这是**环境缺口**，不是产品缺陷 ⇒ 豁免项只进报告 `judge.excused` 清单，**不判失败**，但也**不算通过**。

## 四、实测结果（盘上回读）

被测物 = **用户级安装件** `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe`
（**249,788,928 B**，与 E29 / E30 / E33 / E34 / E35 基线同值）；四隔离 = 私有虚拟桌面 + 隔离 user-data +
隔离下载目录 + CDP 端口。

本轮实跑窗口（权威报告落盘时间戳，盘上回读）：
`startedAt = 2026-12-25T08:58:58.100Z` → `finishedAt = 2026-12-25T09:02:39.265Z`（本地 16:58:58 → 17:02:39）。

- 干净态：私有桌面 `ecclaw-e36-audit-clean` · CDP 端口 **9425** · 骨架预热 pid `146612` / 端口 **9424**
  （桌面 `ecclaw-e36-audit-clean-prime`）· 主实例 pid `146632`；
- 有数据态：私有桌面 `ecclaw-e36-audit-data` · CDP 端口 **9415** · 骨架预热 pid `127160` / 端口 **9414`
  （桌面 `ecclaw-e36-audit-data-prime`）· 主实例 pid `176596`。

### 4.1 三项收口门禁

| 门禁 | 退出码 | PASS | FAIL | WARN | 基线 | 基线一致 | 耗时(ms) |
|---|---|---|---|---|---|---|---|
| `out-consistency-check --selftest` | 0 | 99 | 0 | —— | 99/0 | 是 | 2388 |
| `run-gui-suites-selftest` | 0 | 219 | 0 | —— | 219/0 | 是 | 32585 |
| `ecommerce-selftest` | 0 | 1574 | 0 | 3 | 1574/0/3 | 是 | 32684 |

WARN 3 = E1 既有 `prompts:*reconstructed_diff`（`prompts:image-style-refresh-qc` / `prompts:ecommerce-video-director`）。
**三项与 E34 / E35 终值恒等 ⇒ 零断言变更。**

### 4.2 干净态逐页截图（14 张）

`judge.ok = true` · 14/14 张 `clicked: true` ∧ `active: true` ∧ 字节 > 1000 ∧ `replacementChars = 0` · 豁免项 **0 条**。

| 页面 | 字节 | U+FFFD | | 页面 | 字节 | U+FFFD |
|---|---|---|---|---|---|---|
| desktop | 140,727 | 0 | | host-replay | 175,054 | 0 |
| chat | 70,382 | 0 | | host-summary | 175,129 | 0 |
| models | 113,081 | 0 | | host-summary-block | 177,798 | 0 |
| skills | 254,992 | 0 | | canvas | 102,141 | 0 |
| packages | 262,265 | 0 | | help | 291,749 | 0 |
| automation | 272,829 | 0 | | settings | 158,482 | 0 |
| files | 49,308 | 0 | | host | 175,054 | 0 |

干净态「事件汇总」区块实测文本（空态口径）：
`没有命中的事件` · `命中 0 条，覆盖 0 天` · `没有可成趋势的事件`。

### 4.3 有数据态逐页截图（14 张）

`judge.ok = true` · 14/14 张 `clicked: true` ∧ `active: true` ∧ 字节 > 1000 ∧ `replacementChars = 0`。
夹具 `itemCount = 13`（`provider-config` · `provider-meta` · `platform-package` ×2 · `automation-script` ×2 ·
`library-file` ×2 · `canvas-doc` ×2 · `host-events-fixture` · `user-skill` ×2）。

| 页面 | 字节 | U+FFFD | | 页面 | 字节 | U+FFFD |
|---|---|---|---|---|---|---|
| desktop | 142,539 | 0 | | host-replay | 174,907 | 0 |
| chat | 71,766 | 0 | | host-summary | 174,909 | 0 |
| models | 188,301 | 0 | | host-summary-block | 156,297 | 0 |
| skills | 248,625 | 0 | | canvas | 186,191 | 0 |
| packages | 272,658 | 0 | | help | 293,157 | 0 |
| automation | 281,051 | 0 | | settings | 170,135 | 0 |
| files | 134,803 | 0 | | host | 176,375 | 0 |

**「事件汇总」区块实测文本**（有数据态，盘上回读）：
`按平台包 demo-shop 12 条` · `seq #1 → #12 · 2026/12/25 17:10:00 → 2026/12/26 00:43:00` ·
`observe=8 · approval=2 · page=2` · `命中 12 条，覆盖 1 天 · 首条 2026/12/25 17:10:00 · 末条 2026/12/26 00:43:00` ·
`粒度：按天 · 1 个点 · 峰值 2026/12/25 08:00:00（12 条） · 末桶较首桶 0%`。
（夹具事件时间戳是**确定性夹具值**，两轮实跑逐字相同 ⇒ 不是实时时钟漂移。）

### 4.4 逐张 sha256 对照

| 对照 | same | diff | 仅本轮有 | 仅对方有 |
|---|---|---|---|---|
| 干净态 ↔ 有数据态 | 0 | 14 | 0 | 0 |
| 有数据态 ↔ **E35**（`e35-shots`） | **11** | 3（`automation` · `desktop` · `packages`） | 0 | 0 |
| 干净态 ↔ **E33**（`e33-shots`） | **8** | 3（`automation` · `desktop` · `packages`） | 3（`host-replay` · `host-summary` · `host-summary-block`） | 0 |

解读：

- **干净态 vs E33**：11 个主页面里 8 张**字节级完全相同**（`canvas` · `chat` · `files` · `help` · `host` ·
  `models` · `settings` · `skills`）⇒ 空态界面稳定。
- **有数据态 vs E35**：14 张里 11 张**字节级完全相同**（含 `host` / `host-replay` / `host-summary` /
  `host-summary-block` 四张）⇒ 有数据态界面稳定。
- 3 处 DIFF 的归因（**推断**）：`desktop` 含实时时钟（本轮 17:00 → 17:02，截图可见）；`automation` / `packages`
  页展示隔离目录路径（E35 用 `e35-shots-userdata`，E36 用 `e36-audit-data-userdata`）⇒ **预期内差异**。
- 干净态 ↔ 有数据态 **14 张全 DIFF**：两条链路 user-data 路径不同 + 桌面页时钟 ⇒ 预期内。

## 五、机器判据与工具自检

- 离线自检：`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=62 / FAIL=0**（exit 0）。
- `ps-decode-selftest` ⑹ 组：**普查基线仍是 8 处**，新文件零字面量 PowerShell 捕获 ⇒ 无需改该文件。
- 新文件命名不含 `-e2e.cjs` ⇒ **不参与** `run-gui-suites.cjs` 跑批 ⇒ GUI 套件数 **122 恒等**。
- 自检里有一条专门的断言：**E35 三个文件的 sha256 必须与 E35 台账登记值逐字一致**
  （`8EE50658…` / `86F4C931…` / `CC6BB8FF…`）⇒ 「E36 没碰 E35」由机器守住，不靠人记。

### 5.1 一处踩坑与修正（工具自身的 bug，已修并在第二轮复跑坐实）

首轮实跑时 GUI 门禁的 FAIL 被读成 **1**（实际 exit 0、权威行是 `=== 自测结果：PASS 219 / FAIL 0`）。
根因：GUI 自测输出里有负例夹具串 **`RC_FAIL=1`**，而首版解析用「全文本取最后一次匹配」，
把 `RC_FAIL=1` 里的 `FAIL=1` 当成了失败计数（`FAIL` 前缺标识符边界），且未按行锚定权威汇总行。

修正（`tools/e36-visual-audit.cjs` `parseGateCounts`）：

1. **按行锚定**：只认「同一行内同时给出 PASS 与 FAIL 计数」的汇总行，优先「自测结果」权威行；
2. **标识符边界**：`(?<![A-Za-z0-9_])` 前置断言 ⇒ `RC_FAIL=1` 永远读不出 `FAIL=1`；
3. 自检新增 5 条**回归断言**（含真实 GUI 输出形态与 `RC_FAIL=1` 负例）。

**第二轮复跑坐实**：修正后端到端重跑 ⇒ `ok = true` / `problems = []`，GUI 门禁读数 **219 / FAIL 0**、
`baselineMatch = true`，三项门禁 `baselineMatch` 全为 `true`。

教训已固化：**门禁计数不能「全文本抓最后一个数」，必须锚定权威汇总行 + 标识符边界**。

## 六、门禁基线登记（铁律 23）

本轮新增自测 ⇒ 按铁律 23 在 `docs/relay/c46-gate-baseline.md` **加一节 §五十八**，
登记「基线值 + 变更来源」。**既有断言基线数值一个不改**（本轮零断言变更）。

| 项 | 本轮（E36） | 上轮基线（E35） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/e36-visual-audit-selftest.cjs`（**新增自测**） | **62 / 0** | 无此项 | **+62** | 新增离线契约自检 |
| `out-consistency-check --selftest` | 99 / 0 | 99 / 0 | 0 | 零断言变更 |
| `run-gui-suites-selftest` | 219 / 0 | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件 |
| `ecommerce-selftest` | 1574 / 0 / WARN 3 | 1574 / 0 / 3 | 0 | 零断言变更 |
| 宿主 MCP 工具数 | 27 | 27 | 0 | 零 IPC / 零契约改动 |
| L1 全量套件数 | 122（本轮未跑） | 122 | 0 | 零套件改动 ⇒ 未达触发条件 |

## 七、肉眼判据（逐张人工过目）

判据：**中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 控件无重叠或截断**。

**过目覆盖口径**（本轮 28 张 = 干净态 14 + 有数据态 14）：

- **9 张本轮有独立像素的图**（干净态 `automation` / `desktop` / `packages` + 干净态宿主补拍
  `host-replay` / `host-summary` / `host-summary-block` + 有数据态 `automation` / `desktop` / `packages`）
  ⇒ **本轮逐张打开过目**；
- **其余 19 张**与 E33（干净态 8 张）/ E35（有数据态 11 张）参考目录**字节级完全相同**
  （sha256 一致 ⇒ 画面逐像素相同）⇒ 沿用 E33 / E35 阶段的过目记录。
- 未过目的图一律不计入验收（**本轮不存在未过目的图**）。

| 图 | 状态 | 过目结论 |
|---|---|---|
| `page-automation.png` | 干净态 | **通过** —— 6 个内置脚本列表（标题 / 步数 / 摘要完整无截断）+ 详情面板（平台 `taobao` · 起始地址 · 变量区 · 步骤预览 4 步 · 「运行脚本 / 复制到本地并编辑」按钮）；中文无豆腐块 |
| `page-desktop.png` | 干净态 | **通过** —— 15 个快捷入口卡片（淘 / 千牛工作台 / 生意参谋 / 达摩盘 / 1688 / BI 系统 / 研报分析 / 小红书 / 抖音 / 京东 / 无限画布 / AI 助手 / 文件系统 / 技能市场）+ 「远程插件应用」行明确提示「未接线」；无豆腐块 |
| `page-packages.png` | 干净态 | **通过** —— 平台包列表 6 项 + 「内嵌浏览器宿主（实验）」面板；该实验面板示意图区存在**竖条与标签视觉交叠**（既有现象，E35 参考图 `e35-shots/page-packages.png` 同形 ⇒ **非本轮回归**，不计红点）；其余排版完整 |
| `page-host-replay.png` | 干净态 | **通过** —— 「历史回放（事件已落盘）」区块 + 「起始 seq / packageId」输入框 + 事件类型复选框，标签完整 |
| `page-host-summary.png` | 干净态 | **通过** —— 宿主事件页首屏；「持续观察」空态 + 「增量事件流」0 条提示 + 回放区块 |
| `page-host-summary-block.png` | 干净态 | **通过** —— 汇总区块空态（`没有命中的事件` / `命中 0 条，覆盖 0 天`）+ 导出区块；「导出」按钮窄列换行但文字完整可读 |
| `page-automation.png` | 有数据态 | **通过** —— 本地脚本 2 个（「演示 CRM 线索导出」`demo-crm` / 「演示店铺销量抓取」`demo-shop`）+ 详情含变量（负责人 · 起始地址）、步骤预览 5 步、「运行脚本 / 编辑脚本 / 删除脚本」；中文无豆腐块 |
| `page-desktop.png` | 有数据态 | **通过** —— 快捷入口同干净态；状态栏显示「默认模型 `demo-chat-8b`」+「文件库 2 项」⇒ 夹具生效 |
| `page-packages.png` | 有数据态 | **通过** —— 本地包「演示 CRM 平台包」0.9.1 / 「演示店铺平台包」1.2.0 正常渲染，实验面板与干净态同形 |

**0 处红点。**

## 八、诚实清单

1. **已入库记录见交付物回执 / 未 push**（push 属对外发布类不可逆动作，无授权不做）。
2. **机器判据不等于肉眼观感**。脚本只判「字节 / U+FFFD / 导航点中 / 视图激活」；
   「无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断」只能**逐张打开 PNG 用眼睛过**。
3. **干净态的宿主事件补拍在无事件数据时点不中属环境缺口**，本轮实测 3 张补拍**都拍到了**（豁免清单为空），
   但那是空表/空区块的截图，**不代表宿主事件功能在干净态可用**。
4. **对话页恒为空态**（`openclaw` CLI 不在 PATH ⇒ 无内核产生消息；`api.chat.history` 仅内存 Map 不落盘）
   ⇒ **环境缺口，非产品缺陷**。
5. **宿主事件页「增量事件流」首屏恒空** —— `listHostEvents` 只读内存环形缓冲、启动时不由磁盘回填
   ⇒ 有数据的只有「历史回放」「事件汇总」「落盘概况」三块；**该块的磁盘回填行为属产品行为变更，未实施**（需用户裁决）。
6. **3 处 DIFF 的字节差归因是推断**，未做逐像素差异定位（本机无 sharp / jimp / pngjs / canvas）。
7. **跨机复现仅在本机验证过** —— 其它 OS / 机器级装 / 免安装形态未跑过。
8. **未跑 L1 全量**：本轮零源码 / 零套件改动 ⇒ 未达 `AGENTS.md` 触发条件（自 E31 跑过 122 套后累计 4 阶段）。
9. **未跑真站套件**（`phase3s` / `phase3q`，需真站凭据）。
10. **未出包**（复用 E29 / E30 两个包）。
11. **未覆盖**页内二级抽屉 / 对话框 / 弹层 / 错误态 / 加载态。
12. **UAC 提权弹框本体仍未验**（`EnableLUA=0` + 无标准用户 + 无 VM 实例 ⇒ 权限类未授权，延后，**非产品缺陷**）。
13. **机器级装的多用户并存真实登录仍未验**（建账户 = 权限类，延后）。
14. **未读别的项目的交接卡**，全部结论只写进本仓库 `docs/` 与 `task.md`。
15. 运行期产物（截图 / 报告 / 隔离 profile）全部落在 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ **不入库**。
16. **平台包页「内嵌浏览器宿主（实验）」面板存在示意图区竖条与标签视觉交叠**（E35 参考图同形）⇒ 既有现象，
    本轮**未修**（修它属产品代码改动，超出本轮「零产品代码改动」边界）。

## 九、交付物

| 交付物 | 位置 | 入库 |
|---|---|---|
| 编排器 | `tools/e36-visual-audit.cjs` | ✅ |
| 离线契约自检 | `tools/e36-visual-audit-selftest.cjs` | ✅ |
| 本报告 | `docs/ecommerce-integration/ec-36-report.md` | ✅ |
| 用法 + 跨机复现说明 | `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | ✅ |
| 门禁基线登记 | `docs/relay/c46-gate-baseline.md` §五十八 | ✅ |
| 交付流水 | `README.md` §5.249 + L269 索引行 | ✅ |
| 阶段记录 | `task.md` 第二百五十七阶段 | ✅ |
| 交接卡 | `handoff-ecclaw-ecommerce-e36-2026-12-25.md`（仓库根，gitignored） | ❌ 不入库 |
| 接力 prompt | 会话内直出 | ❌ 不落盘 |
| 截图 / 报告 / 隔离 profile | `C:\Temp\ecclaw-verify\e36-audit\` | ❌ 运行期产物 |

## 十、证据路径

- `C:\Temp\ecclaw-verify\e36-audit\e36-visual-audit.json` —— 机器可读全量报告
- `C:\Temp\ecclaw-verify\e36-audit\e36-visual-audit.md` —— 人可读报告
- `C:\Temp\ecclaw-verify\e36-audit\e36-audit-clean-shots\page-*.png` —— 干净态 **14 张**
- `C:\Temp\ecclaw-verify\e36-audit\e36-audit-data-shots\page-*.png` —— 有数据态 **14 张**
- `C:\Temp\ecclaw-verify\e36-audit-clean-userdata\` · `e36-audit-clean-downloads\`
- `C:\Temp\ecclaw-verify\e36-audit-data-userdata\` · `e36-audit-data-downloads\`
- `C:\Temp\ecclaw-verify\e36-gate-gui.out` —— GUI 门禁原始输出（解析修正的取证依据）
- 对照参考目录：`C:\Temp\ecclaw-verify\e33-shots\`（干净态基线）· `C:\Temp\ecclaw-verify\e35-shots\`（有数据态基线）
