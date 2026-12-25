# 电商工具箱 E35：有数据态取证仓内化（一键复现套件三件套 + 离线契约自检 + 跨机复现说明）

> 本轮是**顺延批次 E35**，承接 E34 交接卡 §七 **第 1 条**（「把『有数据态取证』仓内化成一键复现套件」）。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**）。E34 诚实清单第 ⑭ 条明确写着「夹具生成器 / 截图器 / 补拍脚本在 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ **不在版本库**，跨机复现需按报告 §二 契约重新落盘」⇒ 本轮把这条能力**搬进仓内**，做成任何一台机器一条命令即可复现的套件，并配**离线契约自检**与**跨机复现用法说明**。

## 一、背景与本轮选题

### 1.1 从哪来

| 项 | 内容 |
|---|---|
| 上一棒交接卡 | `handoff-ecclaw-ecommerce-e34-2026-12-25.md` §七 第 1 条 |
| 上一轮交付形态 | E34 的夹具生成器 / 逐页截图器 / 汇总补拍脚本共 3 个仓外脚本（`C:\Temp\ecclaw-verify\`），**随临时目录清理即消失** |
| 本轮目标 | 把这 3 个脚本**仓内化**为可复现套件 + 离线契约自检 + 跨机复现说明 |
| 判据 | ① 离线自检 **PASS=95 / FAIL=0**；② 端到端 `ok:true` 且 14 张 PNG 全部满足「导航点中且激活 ∧ 字节 > 1000 ∧ U+FFFD = 0」；③ 门禁与 E34 终值**恒等**（零断言变更） |
| 红线 | 零产品代码改动 · 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 不跑真站套件（`phase3s` / `phase3q`）· 运行期产物只写 `C:\Temp\ecclaw-verify\` · 破坏性靶子必须是自造夹具 · GUI 动作走私有虚拟桌面（铁律 15）· **push 不在本轮授权内** · 禁 `git add -A` / `git add .` · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘 |

### 1.2 为什么值得做

E34 用 13 项自造夹具把主应用页面从「未配置空态」推进到「有数据态」，并逐张人工过目 14 张 PNG 全部通过 —— 但**整套方法只存在于临时目录**。换一台机器、换个人、临时目录一清，就只剩文档里的 JSON 原文要手工重敲。E35 把「夹具 → 起实例 → 逐页截图 → 判据 → 落报告」整条链固化成仓内工具，并把**格式契约**做成可离线执行的断言，这样：

- 任何一台机器能**一条命令**复现同样的 14 张有数据态 PNG；
- 夹具格式若与产品契约漂移，**离线自检秒级报错**，不必等到起 GUI 才发现；
- 下一棒若要扩页面 / 扩夹具，改一个数组即可，不用重写脚本。

## 二、交付物三件套（仓内，入库）

| # | 文件 | 大小 | sha256 | 职责 |
|---|---|---|---|---|
| 1 | `tools/e35-data-fixture.cjs` | **35,068 B** | `8EE50658B9E140906B3FFC2B16715DF2E63ECD990AEA0E1EF1C4ADD40D0E60BC` | 纯写盘夹具生成器：13 项夹具落盘 + 隔离守卫 + 离线校验 + 骨架预热 |
| 2 | `tools/e35-data-pageshots.cjs` | **14,325 B** | `86F4C931404DC3F08F841E511F5014B82C07882E2B7BB0D646A253A89BC417D4` | 端到端截图器：清理 → 预热骨架 → 写夹具 → 起隔离实例 → 逐页截图 → 判据 → 落 JSON 报告 → 杀实例 |
| 3 | `tools/e35-data-selftest.cjs` | **5,634 B** | `CC6BB8FF7FB6633CD71072CF03AEEE8DEEFD169FAD807A81EAC6E8C16B152A12` | **离线契约自检**（零 GUI / 零 Electron / 零安装件依赖）：T1–T10 共 95 条断言 |

配套文档：`docs/ecommerce-integration/ec-35-data-fixture-repro.md`（跨机复现用法说明 · 参数 · 目录约定 · 判据 · 排错）。

### 2.1 关键设计约束（两条普查基线，均已坐实并落进代码）

调研期普查出 `tools/**` 有两条会撞红门禁的基线，本轮实现**主动规避**，不越界改基线文件：

1. `tools/ps-decode-selftest.cjs` ⑹ 组对 `tools/**`（排除 `tools/suites/**` 与自身）的**字面量 PS 捕获点**普查基线 = **8**，且断言这些点全部落在已登记文件清单 `['fixture-guard.cjs','lib/launch-sandbox-instance.cjs','run-gui-suites.cjs','relay-capture-encoding-selftest.cjs']` 内 ⇒ **三个新文件零字面量 PowerShell 捕获**，起停实例一律复用 `tools/lib/launch-sandbox-instance.cjs`（该文件已在登记清单内）。
2. `tools/run-gui-suites.cjs` 只扫 `tools/suites/` 下 `*-e2e.cjs` ⇒ 三个新文件放 `tools/` **根目录**且**不叫 `*-e2e.cjs`** ⇒ GUI 套件数 **122 恒等**，L1 全量不因本轮触发。

### 2.2 相对 E34 仓外脚本修掉的坑

| # | E34 仓外形态 | E35 仓内形态 |
|---|---|---|
| 1 | 起停实例靠手写 PowerShell 捕获（会撞 `ps-decode-selftest` 普查） | 走仓内共享库 `tools/lib/launch-sandbox-instance.cjs` / `tools/lib/cdp-client.cjs`，**零字面量 PS 捕获** |
| 2 | 「宿主事件 · 汇总区块补拍」为此**多起了一个实例**（E34: 主实例 pid 43880 + 补拍实例 pid 105032） | 合并进**同一实例**（E35: 预热 pid 180296 / 端口 9414 · 主实例 pid 20948 / 端口 9415） |
| 3 | 路径写死 `C:\Temp\ecclaw-verify\e34-*` | 路径根取自 `tools/lib/suite-paths.cjs`（`TMP` / `USERDATA` / `FIXTURES`），可被 `ECCLAW_VERIFY_DIR` / `ECCLAW_USERDATA_DIR` 覆盖；**并由自检 T10 守护「代码里无写死盘符路径字面量」** |
| 4 | 崩溃路径可能留下孤儿实例 | 实例 pid 放**模块作用域**，`main().catch` 与正常退出都会 `stopSandboxInstance(pid)`（铁律 19） |
| 5 | 夹具脚本与截图脚本分离、需人工按顺序跑 | 截图器内部串起「清理 → 预热 → 写 → 起 → 拍 → 判 → 杀」，一条命令出全部证据 |

## 三、夹具契约（13 项 · 逐条读仓内源码核实）

与 E34 原样迁移，**文案改为 E35**；破坏性靶子一律自造，真实 profile 零读零写。

| # | kind | 落点 | 内容 |
|---|---|---|---|
| 1 | provider-config | `<userData>\openclaw.json` | 2 个假 Provider（`local-demo` / `remote-demo`），只放 `baseUrl` / `apiKey` / `api` / `models` |
| 2 | provider-meta | `<userData>\ecclaw-settings.json` | `providerMeta`（默认模型标记 `demo-chat-8b` / `demo-text`） |
| 3 | platform-package | `<userData>\platform-packages\demo-shop\manifest.json` | `demo-shop` 1.2.0 · 2 页 · `runtime.cjs` + 2 份 docs 指针文件 |
| 4 | platform-package | `<userData>\platform-packages\demo-crm\manifest.json` | `demo-crm` 0.9.1 · 1 页 · `runtime.cjs` + 1 份 docs 指针文件 |
| 5 | automation-script | `<userData>\automation-scripts\demo-shop-sales-top.json` | 4 步 · 含 `variables[]` |
| 6 | automation-script | `<userData>\automation-scripts\demo-crm-lead-export.json` | 5 步 · 含 `variables[]` |
| 7 | library-file | `<state>\file-library\files\演示销量日报.csv` | 278 B · UTF-8 · 逗号分隔 |
| 8 | library-file | `<state>\file-library\files\演示渠道明细.csv` | 174 B · UTF-8 · 逗号分隔 |
| 9 | canvas-doc | `<state>\canvas\demo-board.json` | 版本 7 · 4 节点（1 group + 1 edge） |
| 10 | canvas-doc | `<state>\canvas\demo-flow.json` | 版本 3 · 2 节点 + 1 edge |
| 11 | host-events-fixture | `<userData>\host-events\fixture-events-2026-12-25.jsonl` | 12 条（observe 8 / approval 2 / page 2），seq 1→12 |
| 12 | user-skill | `<state>\user-skills\demo-crm-review\SKILL.md` | 用户技能（frontmatter `name` / `description`） |
| 13 | user-skill | `<state>\user-skills\demo-shop-ops\SKILL.md` | 用户技能 |

格式契约逐条对着仓内源码核实（`electron/main/openclaw-config.ts` · `platform-package/protocol.ts` + `loader.ts` + `adapter.ts` · `automation-scripts.ts` · `library.ts` · `canvas/store.ts` · `host-events.ts` · `paths.ts`）：平台包能力 id 必须**点分三段**、`automationActions ⊆ actions`、docs 指针文件必须存在。

**宿主事件夹具用 `fixture-events-<day>.jsonl`**（C58 夹具命名空间）⇒ 读路径照常可见，宿主永不写 / 不压 / 不删 ⇒ 零污染。

### 3.1 骨架预热顺序（不可颠倒）

应用启动初始化会**冲掉预置的 `openclaw.json` / `ecclaw-settings.json`** ⇒ 夹具脚本必须「**先起一次隔离实例让应用自建 user-data 骨架 → 杀掉 → 再覆盖写**」。E35 把这一步固化为 `primeUserDataSkeleton()`，由截图器默认调用（`--skip-prime` 可跳过）。

## 四、隔离守卫（fail-closed）

`assertIsolatedTarget(dir)` 在**任何写盘之前**校验目标目录，违反即抛错：

| 条件 | 判定 |
|---|---|
| 必须是绝对路径 | 否则拒绝 |
| 必须位于运行期产物根 `TMP`（默认 `C:/Temp/ecclaw-verify`）之下 | 否则拒绝 |
| 不得位于仓库内 | 否则拒绝 |
| 不得位于真实 profile（`%APPDATA%\ecclaw`）或 `%APPDATA%` 内 | 否则拒绝 |

负例由自检 T1 用 5 条反例覆盖（相对路径 / 仓库内 / 真实 profile / `%APPDATA%` 内 / TMP 之外）。

## 五、离线契约自检（T1–T10 · PASS=95 / FAIL=0）

`node tools/e35-data-selftest.cjs` ⇒ **PASS=95 / FAIL=0**（exit 0，秒级，**零 GUI / 零 Electron / 零安装件依赖**）。

| 编号 | 断言组 | 内容 |
|---|---|---|
| T1 | 隔离守卫 | 正例 + **5 条负例**（相对路径 / 仓库内 / 真实 profile / `%APPDATA%` 内 / TMP 之外）全部按预期拒绝 |
| T2 | 落盘与条目总数 | 13 项夹具全部落盘、`itemCount === 13` |
| T3 | Provider 契约 | `openclaw.json` 结构 + `ecclaw-settings.json` 的 `providerMeta` |
| T4 | 平台包契约 | 能力 id 三段式 · `automationActions ⊆ actions` · docs 指针文件存在 |
| T5 | 自动化脚本契约 | 步数、`variables[]`、目录可解析 |
| T6 | 画布契约 | 版本号 / 节点数 / edge 结构 |
| T7 | 宿主事件契约 | 12 条 · seq 1→12 连续 · observe 8 / approval 2 / page 2 |
| T8 | 技能契约 | `SKILL.md` frontmatter `name` / `description` |
| T9 | 三个新工具文件**零字面量 PS 捕获点** | 守护 §2.1 第 1 条普查基线不被本轮打破 |
| T10 | 代码里**无写死盘符路径字面量** | 守护「路径根一律取自 `tools/lib/suite-paths.cjs`」 |

## 六、端到端有数据态截图实测（14 张 · ok:true）

命令（用户级安装件；私有虚拟桌面，不抢前台；约 2–4 分钟）：

```powershell
node tools/e35-data-pageshots.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe"
```

实跑结果（`C:\Temp\ecclaw-verify\e35-shots\e35-pageshots.json`）：**`ok: true`** · `shotCount=14 / expectedShotCount=14` · 夹具 `itemCount=13` · 预热 pid **180296** / 端口 **9414** / 桌面 `ecclaw-e35-shots-prime` · 主实例 pid **20948** / 端口 **9415** / 桌面 `ecclaw-e35-shots` · 隔离 user-data `C:\Temp\ecclaw-verify\e35-shots-userdata` · 隔离下载目录 `C:\Temp\ecclaw-verify\e35-downloads` · `error: ""` · `fixtureResetWarning: ""`。

| # | 页面 key | 字节 | 正文长度 | U+FFFD | 额外动作 |
|---|---|---|---|---|---|
| 1 | `desktop` | 142,439 | 452 | 0 | — |
| 2 | `chat` | 71,766 | 133 | 0 | — |
| 3 | `models` | 188,301 | 683 | 0 | — |
| 4 | `skills` | 248,625 | 1,940 | 0 | — |
| 5 | `packages` | 272,586 | 1,775 | 0 | — |
| 6 | `automation` | 281,003 | 1,687 | 0 | — |
| 7 | `files` | 134,803 | 529 | 0 | `open-file`（点开条目看表格预览） |
| 8 | `host` | 176,375 | 962 | 0 | — |
| 9 | `host-replay` | 174,907 | 1,904 | 0 | `replay` |
| 10 | `host-summary` | 174,909 | 2,262 | 0 | `summary` |
| 11 | `host-summary-block` | 156,297 | 2,262 | 0 | `summary` + `scroll-summary-block` |
| 12 | `canvas` | 186,191 | 343 | 0 | — |
| 13 | `help` | 293,157 | 4,181 | 0 | — |
| 14 | `settings` | 170,135 | 738 | 0 | — |

**判据（脚本内置，`ok` 由其决定）**：14/14 全部 `clicked: true` ∧ `active: true` ∧ 字节 > 1000 ∧ `replacementChars = 0`。

**「事件汇总」区块实测文本**（从盘上 `e35-pageshots.json` 的 `summaryBlockText` 回读）：

- 按平台包：`demo-shop 12 条` · `seq #1 → #12 · 2026/12/25 17:10:00 → 2026/12/26 00:43:00` · `observe=8 · approval=2 · page=2`
- 按类型 / 按天：`observe 8 条` · `approval 2 条` · `page 2 条` · `2026-12-25 12 条`
- 命中与趋势：`命中 12 条，覆盖 1 天` · `粒度：按天 · 1 个点 · 峰值 2026/12/25 08:00:00（12 条） · 末桶较首桶 0%`

### 6.1 与 E34 的肉眼观感对照

E34 的 14 张 PNG **仍在本机盘上**（`C:\Temp\ecclaw-verify\e34-shots\`）⇒ 本轮做了**逐张 sha256 对拍**（不做图片拼接 —— 本仓 `node_modules` 无 sharp / jimp / pngjs / canvas）：

| 结果 | 张数 | 明细 |
|---|---|---|
| **SAME** | **10** | canvas · chat · files · help · host · host-replay · host-summary · models · settings · skills |
| **DIFF** | **4** | `page-automation.png`（e35 `C3B89AF6…` / e34 `16807348…`）· `page-desktop.png`（`21D5AF43…` / `40BB9178…`）· `page-host-summary-block.png`（`FF6B6A74…` / `7D5295B3…`）· `page-packages.png`（`81E99C17…` / `7B7711A6…`） |

**4 张 DIFF 已逐张人工过目**（本轮）：均正常渲染 —— 中文**无豆腐块 / 无乱码 / 无黑图**，**无布局塌陷**，**控件无重叠或截断** ⇒ 通过。

字节级差异的归因（**推断**，非证明）：四张 DIFF 均为**含时间戳 / 相对时间 / 动态计数**的页面 —— 桌面工作台显示「下午好…16:33 · 12月25日 星期五」；自动化页与平台包页显示夹具脚本 / 包的**目录路径**（E34 = `e34-shots-userdata\automation-scripts`，E35 = `e35-shots-userdata\automation-scripts` ⇒ 路径串本身不同）；汇总区块含 `2026/12/25 17:10:00 → 2026/12/26 00:43:00` 这类时间戳。**SAME 的 10 张**恰是内容与路径均不随本轮变化的页面（聊天 / 大模型 / 技能 / 文件库 / 画布 / 帮助 / 设置 / 宿主事件首屏与回放 / 汇总首屏）⇒ 该推断与观测一致，但**未做逐像素差异定位**（无图像 diff 库）。

## 七、门禁恒等 ⇒ 零断言变更

| 项 | 本轮（E35，2026-12-25） | 上轮基线（E34） | 增量 | 变更来源 |
|---|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 / FAIL=0**（exit 0） | 99 / 0 | 0 | 零断言变更（`tools/**` 只新增 3 个非套件文件） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） | 219 / 0 | 0 | 零新增 / 零下线 GUI 套件（套件数 **122 恒等**） |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 / FAIL=0 / WARN=3**（exit 0） | 1574 / 0 / 3 | 0 | 零断言变更（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| 宿主 MCP 工具数 | **27** | 27 | 0 | 零 IPC / 零契约改动（`resources/mcp/host-server.mjs` 一字未动，盘上回读 4 空格缩进 `name:` 条目） |

⇒ 三项**恒等** ⇒ **零断言变更** ⇒ 按铁律 23，本轮在 `docs/relay/c46-gate-baseline.md` **加一节 §五十七**登记新自测基线（**这是新增自测 ⇒ 必须登记**），但**不改任何既有断言基线数值**。

**L1 全量未跑**：本轮未改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`，且自 E31 跑过 122 套全量后仅累计 4 阶段（E32 / E33 / E34 / E35）⇒ 未达 `AGENTS.md` 的 L1 触发条件。

## 八、诚实清单

① **已入库记录见交付物回执 / 未 push**（push 属对外发布类不可逆动作，无授权不做）；② **对话页仍拿不到有数据态** —— `openclaw` CLI **不在 PATH** ⇒ 无内核产生消息，且 `api.chat.history` 仅内存 Map 不落盘 ⇒ 对话区首屏恒为空态，只能以状态栏 `默认模型 demo-chat-8b` / `文件库 2 项` 证明配置生效 ⇒ **非产品缺陷，是环境缺口**；③ **宿主事件页「增量事件流」首屏仍空** —— `listHostEvents` 只读内存环形缓冲、启动时**不由磁盘回填** ⇒ 有数据的是「历史回放」「事件汇总」「落盘概况」三块（走磁盘读路径），**该块的磁盘回填行为本轮未覆盖**（属产品行为变更，需用户裁决，本轮不做）；④ **辅助记录不等于验收** —— `innerText` 长度与 U+FFFD 计数仅辅助，判据是逐张 PNG 人工过目；本轮**逐张过目了 4 张 DIFF**（E34 已过目 14 张、SAME 的 10 张字节级与 E34 已过目的图完全一致 ⇒ 无需重复过目）；⑤ **4 张 DIFF 的字节差归因是推断**，未做逐像素差异定位（本仓无图像 diff 库）；⑥ 本轮跑的是**用户级安装件**（249,788,928 B，与 E29 / E30 / E33 / E34 同值），**机器级实例未跑**；⑦ **电商 7 页签未重做**（E30 已覆盖，避免重复取证）；⑧ **未覆盖**页内二级抽屉 / 对话框 / 弹层 / 错误态 / 加载态；⑨ **未对平台包 `runtime.cjs` 做真实调用**（只验到包被加载、页面与能力探测卡片正常渲染）；⑩ 本轮**未出包**（复用 E29 / E30 两个包）；⑪ **未跑真站套件**（`phase3s` / `phase3q`，需真站凭据）；⑫ **UAC 提权弹框本体仍未验**（`EnableLUA=0` + 无标准用户 + 无 VM 实例 ⇒ 权限类未授权，延后，**非产品缺陷**）；⑬ **机器级装的多用户并存真实登录仍未验**（建账户 = 权限类，延后）；⑭ **跨机复现仅在本机验证过** —— 本轮的实测全部在 Windows 10 / PowerShell / 用户级安装件环境下取得；**其它 OS / 其它安装形态（机器级装 / 免安装跑仓库内 electron）未跑过**，跨机复现文档里的路径与端口参数按「可覆盖」设计但不等于已在其它形态验证；⑮ **自检 T9 / T10 是「防退化断言」** —— 它们保证本轮三件套自身的形态不回退，**不等于**夹具契约与产品源码永远同步（产品契约若改，需同步改自检期望值）；⑯ 未读别的项目的交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`。

## 九、跨机复现（一条命令）

详见 `docs/ecommerce-integration/ec-35-data-fixture-repro.md`。最小路径：

```powershell
# ① 离线契约自检（秒级，零 GUI）
node tools/e35-data-selftest.cjs

# ② 端到端有数据态逐页截图（私有虚拟桌面，不抢前台）
node tools/e35-data-pageshots.cjs --exe "<安装件 ecclaw.exe 的绝对路径>"
```

产物落 `C:\Temp\ecclaw-verify\e35-shots\`（14 张 PNG + `e35-pageshots.json`）。可覆盖项：`--port` · `--prime-port` · `--out` · `--userdata` · `--downloads` · `--desktop` · `--exe` · `--skip-prime` · `--skip-fixture`；夹具生成器可单独跑：`--userdata` · `--clean` · `--prime` · `--validate` · `--json`。

## 十、下阶段建议（供下一棒参考）

1. **把 E35 套件接进「一次性全量取证」作业单**：E24 / E30 / E33 / E34 / E35 的取证脚本现已陆续仓内化，可合并成一条「装机后全量界面取证」命令（当前仍是分散的几条命令）。
2. **宿主事件「增量事件流」的磁盘回填** —— 本轮诚实清单第 ③ 条留下的缺口；属**产品行为变更**（启动时由磁盘回填内存环形缓冲），需用户裁决后再动。
3. **机器级安装件实例 + 跨机复现矩阵** —— 把 E35 套件在机器级装、免安装两种形态各跑一遍，把 §八 第 ⑭ 条的推断升级为已验证。
4. **夹具契约与产品源码的自动对账** —— 当前 T3–T8 的期望值是写死在自检里的常量，可改为「从产品源码推导」，让契约漂移自动暴露。

---

**本轮交付物（仓内，入库）**：`tools/e35-data-fixture.cjs` · `tools/e35-data-pageshots.cjs` · `tools/e35-data-selftest.cjs` · `docs/ecommerce-integration/ec-35-report.md`（本文）· `docs/ecommerce-integration/ec-35-data-fixture-repro.md` · `docs/relay/c46-gate-baseline.md`（§五十七）· `README.md`（§5.248 + L269 索引行）· `task.md`（第二百五十六阶段）。

**证据路径（仓外，铁律 5）**：`C:\Temp\ecclaw-verify\e35-shots\page-*.png`（**14 张**）· `e35-shots\e35-pageshots.json`（**11,011 B**）· `e35-shots-userdata\` · `e35-downloads\` · `e35-gate-out.out` · `e35-gate-gui.out` · `e35-gate-ecom.out`。
