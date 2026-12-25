# E31 UAC 提权路径复现作业单 + 机器级装作用域只读取证 + L1 全量回归

> **批次**：E31（顺延批次，承接 E30 交接卡 `handoff-ecclaw-ecommerce-e30-2026-12-25.md` §八 第 1 / 2 / 3 条）
> **日期**：2026-12-25
> **性质**：零产品代码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · 未跑真站套件（`phase3s` / `phase3q`）· **未 push**
> **用户指令口径**：方向选择不询问、自动采用推荐方案；**权限测试（UAC 提权弹窗、多账户登录）延后**，推进其他任务。

---

## 一、背景与本轮目标

E30 已把「机器级（`/allusers`）安装」的**结果面**做实（装机链 A–J 十步全绿），但 E30 交接卡 §八 仍留三条挂账：

| # | E30 §八 挂账 | 本轮处置 | 结果 |
|---|---|---|---|
| 1 | **UAC 提权弹窗路径**未验（交互式 MUI 向导真点击 + 提权弹窗本体） | 按推荐方案 ②「在本仓写复现作业单」落地仓内部分；弹窗实测需换机器/VM（本机不具备条件） | **挂账从「悬空」变成「有单可派」**；弹窗面仍未验 |
| 2 | **机器级装的多用户并存**未验（另一账户下可见性与数据隔离） | 只做**只读**的作用域属性取证（ACL + 注册表作用域 + 快捷方式作用域）；真实多账户登录需建账户 = 权限类 ⇒ 延后 | 作用域面**已取证**；多账户登录**未验** |
| 3 | **L1 全量回归**未跑 | 本轮实跑 122 套全量 + 差分判读 + 基线登记 | **已跑，见 §六** |

### 1.1 方向裁决（自动采用推荐方案，未询问）

E30 §八第 1 条给出两个方案：**①** 换一台开着 UAC 的机器/虚拟机补测；**②** 在本仓写一份《UAC 提权路径复现作业单》，把「怎么复现、怎么取证、怎么判绿」写成可派发的工单。

本机实测条件（`C:\Temp\ecclaw-verify\e31-scope-probe.out`，2026-12-25 11:04:18，盘上回读）：

```
EnableLUA=0
ConsentPromptBehaviorAdmin=5
Identity=DUNYI-PC\Duanyi
IsAdminRole=True
```

`EnableLUA=0` ＝ UAC 整体关闭；本机无 Hyper-V / VirtualBox / VMware / docker；**开启 UAC 需重启用户自己的机器**（对外可见的机器状态变更，无授权不做）。方案 ① 在本机不具备条件 ⇒ **自动采用方案 ②**，把仓内可交付的部分做满；弹窗实测本身按用户指示延后。

### 1.2 L1 触发条件的口径取舍（以 AGENTS.md 为准）

E30 交接卡 §八第 3 条写的是「直到有改动落进 GUI 套件或共享契约时再触发」；而 `AGENTS.md`（铁律唯一源）第 15 行的 L1 触发条件是**二选一**：

> **L1 全量**（`run165` 实测 86 套，约 25 分钟；含仓内 9 套 + 旧套件 77 套）触发条件二选一：改了 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`；**或累计 5 阶段未跑过全量**。

E23 之后 E24–E30 共 **7 个阶段**未跑过全量 ⇒ 二选一条件已满足 ⇒ **本轮照跑全量**，给出一个当前时点的全绿参照（本轮零源码改动 ⇒ 该参照同时是「零改动基线」）。铁律唯一源优先于历史交接卡的建议性措辞，故本轮执行全量。

---

## 二、本轮红线与口径（沿用 E30，逐条自证）

| 红线 | 本轮状态 |
|---|---|
| 零产品代码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts`） | 一字未动（本轮只新增文档） |
| 零新增 npm 依赖 | 无 |
| 宿主 MCP 工具数恒 27 | 见 §七（盘上回读） |
| 不跑真站套件（`phase3s` / `phase3q`） | 未跑 |
| 探针 / 驱动 / 证据只写 `C:\Temp\ecclaw-verify\` | 是（本轮只新增 `e31-scope-probe.out`、`l1-e31.log` 与跑批目录） |
| 打包产物只留项目内 `release\` | 未出包（复用 E29/E30 已在 `release\` 的两个包） |
| push 属对外发布类不可逆动作 | **未 push**（无授权） |
| 禁 `git add -A` / `git add .` | 逐文件点名 |
| `handoff-*.md` 不入库 | gitignored |
| 接力 prompt 会话内直出、不落盘 | 是 |
| 跑批窗口内不碰应用数据（铁律 22） | L1 跑批期间只做只读工作；三项门禁与两个附带复核**在跑批结束后**才跑 |
| 结论只写本仓库 `docs/` 与 `task.md` | 是（未读别的项目的交接卡） |

---

## 三、结论一：UAC 提权路径从「悬空挂账」变成「有单可派」

**交付物**：`docs/ecommerce-integration/ec-31-uac-elevation-repro-worksheet.md`（**21,824 B**，§一–§十一）。

### 3.1 作业单写了什么

| 节 | 内容 | 为什么需要 |
|---|---|---|
| §一 | 「已验 / 未验」对照表（把口径钉死，避免下一棒再重复纠结） | 交接卡历史上多次出现「结果面已验、弹框面未验」被混为一谈 |
| §二 | 前置条件（`EnableLUA=1`、`ConsentPromptBehaviorAdmin=5`、**标准用户 Medium 令牌**、≥6 GB 内存、建议虚拟机） | UAC 只在「标准用户 + 管理员组」组合下弹框；用管理员账户自己跑**不弹框** |
| §三 | 开机前**只读**自检片段（粘贴即用） | 先自检再动手，避免白跑一趟 |
| §四 | Step 0–6 逐步流程 | 逐步可勾 |
| §五 | 取证判据表（逐项含**期望值** + 取数命令 + 判读口径） | 期望值全部取自 E30 / E14 的实测值，不拍脑袋 |
| §六 | 只读取证片段（全程只读，不改任何状态） | 可在任意机器上先取证再决定要不要动手 |
| §七 | 失败排查表（按本仓历史踩过的坑整理） | 把 E14 / E30 的坑前移到复现者身上 |
| §八 | 本单**不**覆盖的范围（诚实清单） | 不让人误以为拿到单子就等于闭环 |
| §九 | 证据归档建议 | 产出物可回传、可比对 |
| §十 | 回填表 | 复现者填完贴回即可闭环 |
| §十一 | 相关文档（仓内全路径） | 不用回翻聊天记录 |

### 3.2 关键取证设计（为什么这份单子不是「再写一遍流程」）

1. **真点击而非坐标点击**：NSIS 向导里的「为使用这台电脑的任何人安装（所有用户）」是 `BS_AUTORADIOBUTTON`（E14 实测 `type=9`、`id=1201`；另一项 `id=1202`「仅为我安装」）。作业单要求用 `BM_CLICK` 真点击 + `BM_GETCHECK` 回读（`before=0` → `after=1`），**不靠坐标、不靠中文文案**（文案与控件 ID 可能随版本变）。
2. **UAC 对话框在安全桌面**：普通截图 / `PrintWindow` / `CopyFromScreen` **抓不到**提权弹框。作业单明确：要么用**虚拟机控制台截图**，要么**外部拍照**，并要求**双证据判定**（弹框截图 + 弹框消失后 `HKLM` 写入/落点证据），不接受只有截图或只有落点。
3. **弹框文案判据写成中英双份**：本仓 `electron-builder.yml` 的 nsis 段**未设 `language` / `installerLanguages`**（见 §四回读）⇒ 弹框文案由**系统语言**决定，判据表里「是(Y)·否(N)」在英文系统上会是「Yes / No」，作业单已注明。
4. **驱动脚本不复用**：E14 当时用的驱动脚本**已不在** `C:\Temp\ecclaw-verify\`（无 `e14-*` 文件），且**全仓检索 `BM_CLICK` / `BM_GETCHECK` / `BS_AUTORADIOBUTTON` 零命中** ⇒ 复现者**必须自写驱动**（作业单已写全定位三要素：控件类型 + 控件 ID + 页面上下文）；不想写驱动就人工点 + 截图。

### 3.3 一处口径更正（重要）

E30 报告诚实清单第 3 条写的是「交互式 MUI 向导未走」；**这一表述需要更正**：

- **交互式 MUI 向导「为所有用户安装」单选项的真点击取证，E14 已经做过并闭环**（`docs/relay/c46-gate-baseline.md` §四十七：radio `id=1201` / `id=1202`、`type=9` = `BS_AUTORADIOBUTTON`、`BM_CLICK` 真点击 `before=0 after=1`、`MODE_SELECTED=all-users`、`CHAIN_EXIT=0`、结束页文案与「运行 ecclaw」默认勾选导致自起 5 进程）。
- E30 那一轮走的是 `/S` **静默**路径，所以准确表述是「**本轮未重做**」，不是「未验」。
- ⇒ 收敛后的未验面只有一条：**UAC 提权弹窗本体**（安全桌面上的那个确认框）。**结果面已验、弹框面未验**，两件事不混。

---

## 四、结论二：机器级装「多用户并存」的作用域属性只读取证

> 本节全部数字来自 `C:\Temp\ecclaw-verify\e31-scope-probe.out`（2026-12-25 11:04:18，探针只读、未改任何状态）。

### 4.1 本机安装现状（盘上回读）

```
MachineDirExists=False                     ← C:\Program Files\ecclaw 不存在（机器级装已按 E30 Step I 卸干净）
PerUserDirExists=True
PerUserFiles=26378  PerUserBytes=793996215   ← 用户级装在位，与 E30 结束态逐值等值
```

### 4.2 注册表作用域

卸载项枚举**必须按 `DisplayName` 匹配**（键名是 GUID `792bbb91-13be-5072-9302-8df1c073129b`，按键名匹配 `'ecclaw'` 会得到 0 条假阴性）：

| 视图 | 命中条数 | 内容 |
|---|---|---|
| `HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall` | **0** | 机器级装已卸净（与 E30 Step I 一致） |
| `HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall` | **1** | `DN=ecclaw 0.2.0` · `DV=0.2.0` · `UninstallString="C:\Users\Duanyi\AppData\Local\Programs\ecclaw\Uninstall ecclaw.exe" /currentuser` · `InstallLocation=`（空） |

⇒ **注册表作用域跟随安装作用域**：用户级装写 HKCU（`/currentuser`），机器级装写 HKLM（E30 实测 `HKLM:\…\Uninstall\792bbb91-…` + `"C:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers`）。两者并存时分别落在 HKLM / HKCU 两个视图，**键名相同但互不覆盖**。

### 4.3 目录 ACL 作用域（决定「别的用户看不看得见、跑不跑得动」）

| 目录 | 关键 ACL 主体 | 判读 |
|---|---|---|
| `C:\Program Files` | `BUILTIN\Users:(RX)` + `BUILTIN\Users:(OI)(CI)(GR,GE)` | 普通用户**可读可执行**、可遍历子目录 ⇒ 机器级装的程序本体对所有用户开放 |
| `C:\ProgramData\Microsoft\Windows\Start Menu\Programs` | `BUILTIN\Users:(RX)` + `Everyone:(RX)` | 全用户开始菜单对所有用户可见 ⇒ 全用户安装的「开始菜单入口」是共享的 |
| `C:\Users\Public\Desktop` | `NT AUTHORITY\INTERACTIVE:(RX)` | 公共桌面快捷方式对交互式会话用户可见 |
| `C:\Users\Duanyi\AppData\Local\Programs\ecclaw`（用户级装） | 仅 `NT AUTHORITY\SYSTEM:(F)` + `BUILTIN\Administrators:(F)` + `DUNYI-PC\Duanyi:(F)` | **严格按用户隔离**，其他用户既看不见也进不去 |

⇒ **多用户并存的形态推演（基于 ACL 的推断，不是登录实测）**：机器级装时，程序本体 + 开始菜单项 + 公共桌面快捷方式这三项**所有用户都看得到、点得开**；而用户数据 `%APPDATA%\ecclaw` 落在**每个用户自己的配置目录**里，天然按用户隔离。所以「多用户并存」的真实风险点不是「互相看到对方的程序」，而是**「换另一个账户登录后，应用是否仍能正常启动（配置/凭据/索引在该账户下从零重建）」** —— 这恰恰需要真实账户才能验。

### 4.4 安装器配置回读（`electron-builder.yml` nsis 段，盘上回读）

```
oneClick: false                       ← 走 MUI 向导（不是 oneClick 静默）
perMachine: false                     ← 默认装到用户级；「为所有用户安装」靠运行期勾选
allowElevation: true                  ← 允许提权（UAC 弹框的来源）
allowToChangeInstallationDirectory: true
createDesktopShortcut: true
createStartMenuShortcut: true
shortcutName: ecclaw
useZip: true
include: tools/nsis-custom-check-app-running.nsh
（未设 language / installerLanguages ⇒ 向导与弹框文案跟随系统语言）
```

### 4.5 本节未验（诚实记账）

- **另一账户下的登录实测**（程序能否在另一个账户正常启动、数据是否真的隔离）—— 需新建账户 = 权限类，按用户指示延后。
- **机器级装与用户级装同时存在时**的快捷方式 / 卸载项 / 进程共存行为 —— 需按「先机器级后用户级」串行实测（本轮只做只读取证，未动安装状态）。

---

## 五、包与配置基线（盘上回读，供下一棒比对）

| 文件 | 字节 | sha256 |
|---|---|---|
| `release\dist\ecclaw-0.2.0-setup.exe` | 323,666,756 | `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC` |
| `release\ecclaw-0.2.0-setup-e26.exe` | 323,666,717 | `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` |

两包 22 B 差仍以 E30 结论为准（NSIS 卸载程序 177,980 → 178,002 B，与产品内容无关）；本轮**未出包**。

---

## 六、L1 全量回归（122 套）

### 6.1 本轮口径

- **触发条件**：`AGENTS.md`（铁律唯一源）L1 触发条件为**二选一**，其「累计 5 阶段未跑过全量」已满足（E23 之后 E24–E30 共 **7 阶段**）⇒ 本轮照跑。E30 §八第 3 条写的是「直到有改动落进 GUI 套件或共享契约时再触发」，本轮以 AGENTS.md 为准。
- 本轮**零源码改动** ⇒ 该全量参照同时是「零改动基线」。
- 跑批器：`node tools/run-gui-suites.cjs`（全量，122 套）；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-25T03-14-57-529Z-419572`；跑批日志 `C:\Temp\ecclaw-verify\l1-e31-r2.log`（11:15 起，12:22 收尾，`L1_EXIT=1`）。
- 第一次起跑（11:03）未带显式超时 ⇒ 被后台 1 小时运行上限强杀 ⇒ 该轮作废重来（浪费 12 分钟，已记入 §八）。

### 6.2 终值

| 项 | 本轮（E31） | 上轮基线（2026-12-24） |
|---|---|---|
| 套件数 | **122** | 122 |
| PASS | **3935** | 3969 |
| FAIL | **5** | 0 |
| SKIP | **5** | 5 |
| RC_FAIL | **2** | 0 |
| 有红套件数 | **3**（`agent-guard` / `phase4u` / `phase58`） | 0 |
| 零断言套件 | **0** | 0 |
| 阶段未跑全 | **0** | 0 |
| rc≠0 但不计红（豁免） | **0** | — |
| SKIP≥PASS（SKIP_HEAVY） | **0** | — |

### 6.3 差分判读（`node tools/regress-diff.cjs`，基线 `runs\2026-12-24T10-28-05-584Z-781992`）

- **套件数 122（上轮 122）** ⇒ 恒等，零新增 / 零下线套件。
- 原始 **PASS=3935 FAIL=5**（上轮 PASS=3969 FAIL=0）。
- 范围探测：全量；`gui-run-scope.json` 自动探测 `picked=[] / only="" / selected=122 / ran=122`。
- **新增红点 1 项**：`agent-guard-e2e.cjs` 上轮 7/0 → 本轮 2/5（+5 红点 / −5 PASS）⇒ 差分器判「同名但【数不同】⇒ 仍算新增红点，必须单跑复核」。
- **PASS 减少但 FAIL 未增 2 项**：`phase4u-e2e.cjs` 43/0 → 27/0（少 16 条，SKIP 已知为 0 ⇒ 断言缺失 / 套件中途挂，必须单跑复核）；`phase58-e2e.cjs` 19/0 → 6/0（少 13 条，同上）。
- **红点自愈 0 项**；扣除「新增红点」后 **PASS=3940 FAIL=0**。
- **算术闭合**：断言缺口 5 + 16 + 13 = **34** = 3969 − 3935 ⇒ 全部差异有归属，**无不明缺口**。

### 6.4 三个红点的定向单跑复核与根因

差分器给出的「待单跑复核清单 3 项」已全部定向单跑复核：`node tools/run-gui-suites.cjs agent-guard phase4u phase58`（日志 `C:\Temp\ecclaw-verify\e31-rerun3.log`，跑批目录 `runs\2026-12-25T04-25-18-035Z-555244`，12:25 起、12:30 收尾，`RERUN_EXIT=0`）。

| 套件 | 全量轮 | 定向单跑 | 判定 |
|---|---|---|---|
| `agent-guard-e2e.cjs` | PASS=2 FAIL=5 rc=1 | **PASS=7 FAIL=0** | 环境抖动 |
| `phase4u-e2e.cjs` | PASS=27 FAIL=0 rc=1（RC_FAIL） | **PASS=43 FAIL=0** | 环境抖动（中途中止） |
| `phase58-e2e.cjs` | PASS=6 FAIL=0 rc=1（RC_FAIL） | **PASS=19 FAIL=0** | 环境抖动（中途中止） |

单跑终值：**ALL: 69 PASS / 0 FAIL / 0 SKIP（0 个套件有红）** ⇒ 三项均恢复到基线数值 **7 / 43 / 19**。

根因证据（取自全量轮原始日志 `gui-agent-guard-e2e.log` / `gui-phase4u-e2e.log` / `gui-phase58-e2e.log`）：

1. **`agent-guard`**：stderr 出现 `[sqlite/transaction] slow SQLite transaction … database=C:\Users\Duanyi\AppData\Roaming\ecclaw\openclaw\.openclaw\state\openclaw.sqlite operation=config.health.patch elapsedMs=4727 phases={prepareMs:12887,…} mode=immediate` ⇒ agent 子进程顶到超时（`agentTimeout:true` / `exitCode=TIMEOUT`）⇒ 确认卡片未出现（`cardSeen=null`）⇒ **5 条断言连带 FAIL**。**基线轮（绿）的同一条日志同样存在该慢事务告警**，但 `elapsedMs=1119`（prepareMs=11860）⇒ agent 正常退出（`exitCode=0`）⇒ 同一环境症状，本轮幅度更大越过超时阈值。
2. **`phase4u` / `phase58`**：两份日志末尾分别停在「断言合计：27 PASS / 0 FAIL / 0 SKIP」「6 PASS / 0 FAIL / 0 SKIP」，且**无 Error/FATAL 行**（故被跑批器判 TRUE_RED）⇒ rc=1 异常中止、断言未跑完。
3. 全量跑批日志另有两条环境事件：`!! 端口 9231 预清失败（异常）· 已用 4672 ms`、`!! REAL 实例 @9238 已掉线 → 重启` ⇒ 共享 REAL 实例掉线。

**归因结论**：E31 零源码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）+ 三套定向单跑全绿并恢复到基线数值 ⇒ **三个红点 = 跑批环境抖动**（共享 REAL 实例掉线 + 应用自身状态库 SQLite 慢事务顶到子进程超时），**不是代码回归**。**诚实口径**：本轮全量终值仍记 **3935 PASS / 5 FAIL / 5 SKIP / 2 RC_FAIL（3 套有红）**，不粉饰成全绿；扣除环境抖动后的等价零改动基线 = **3969 PASS / 0 FAIL**。

---

## 七、收口门禁与附带复核

### 7.1 三项收口门禁

| 门禁 | 权威终值 | exit | 证据 |
|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0** | 0 | `C:\Temp\ecclaw-verify\e31-gate-out.out` |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（权威行「自测结果：PASS 219 / FAIL 0」） | 0 | `C:\Temp\ecclaw-verify\e31-gate-gui.out` |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） | 0 | `C:\Temp\ecclaw-verify\e31-gate-ecom.out` |
| 宿主 MCP 工具数（`resources/mcp/host-server.mjs` 的 TOOLS 数组内 4 空格缩进 `name:` 条目） | **27** | — | `C:\Temp\ecclaw-verify\e31-post.out` |

三项收口门禁与 E26 终值**恒等**（99/0 · 219/0 · 1574/0/3）⇒ **零断言变更** ⇒ 按铁律 23，**门禁基线不加节**；本轮 `docs/relay/c46-gate-baseline.md` 新增 §五十五 只登记 **L1 全量实测基线**（非门禁基线变更）。

### 7.2 两个附带复核（闭合 E30 诚实清单第 5 条）

| 复核 | 结果 | exit | 证据 |
|---|---|---|---|
| `--pack-app=release\dist\win-unpacked\resources\app` | **一致**：out **14/14** · resources **329/329** | 0 | `C:\Temp\ecclaw-verify\e31-pack-app.out` |
| `--setup-exe=release\dist\ecclaw-0.2.0-setup.exe` | **一致**：载荷内 out **14/14** · resources **329/329** | 0 | `C:\Temp\ecclaw-verify\e31-setup-exe.out` |

### 7.3 包哈希盘上回读（本轮未出包，与 §五 同值）

- `release\dist\ecclaw-0.2.0-setup.exe` ⇒ **323,666,756 B** / `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC`
- `release\ecclaw-0.2.0-setup-e26.exe` ⇒ **323,666,717 B** / `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C`

---

## 八、诚实清单

① **已入库记录见交付物回执 / 未 push**（push 属对外发布类不可逆动作，无授权不做）。
② **UAC 提权弹窗本体仍未验**（环境不具备：`EnableLUA=0` + 无 Hyper-V / VirtualBox / VMware / docker + 开 UAC 需重启用户机器 ⇒ 按用户指示延后，非产品缺陷）。
③ **机器级装的多用户并存真实登录未验**（需新建账户 = 权限类，延后；本轮只交付作用域属性只读取证）。
④ 本轮**更正 E30 的口径**：「交互式 MUI 向导未走」→「本轮未重做」（E14 已验真点击，见 `docs/relay/c46-gate-baseline.md` §四十七）⇒ 收敛后**唯一未验面 = UAC 提权弹框本体**。
⑤ **L1 全量本轮不是全绿**：终值 3935 PASS / 5 FAIL / 5 SKIP / 2 RC_FAIL（3 套有红）⇒ 定向单跑 3 套全绿（ALL 69/0/0）归因为跑批环境抖动（共享 REAL 实例掉线 + 应用自身状态库 SQLite 慢事务），**不是**「全量通过」；等价零改动基线记 3969 PASS / 0 FAIL。且归因是**排除法**（同环境症状 + 单跑恢复），非直接证明；`agent-guard` 的 SQLite 慢事务阈值（`elapsedMs` 4727 vs 基线 1119）只能说明本轮越过超时阈值，**不能证明**其它机器也必然抖动。
⑥ L1 第一次起跑（11:03）因未带显式超时被后台 1 小时运行上限强杀而作废（浪费 12 分钟）；权威轮 = 第二轮（11:15 起）。
⑦ 本轮**未出包**（复用 E29 / E30 已在 `release\` 的两个包；两包 22 B 差仍以 E30 结论为准）。
⑧ 未跑真站套件（`phase3s` / `phase3q`）。
⑨ 作用域只读取证是**只读**结论：未在「机器级装 + 用户级装并存」状态下取样 ⇒ 并存态下的快捷方式 / 卸载项 / 进程共存行为仍属未验。
⑩ 作业单里的判据期望值全部**取自 E30 / E14 实测**，未在本轮机器上重测（UAC 环节延后）⇒ 复现时若环境不同需以实测覆盖。
⑪ 未读别的项目的交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 九、交付物与证据路径

### 9.1 交付物（仓库内，入库）

| 文件 | 说明 |
|---|---|
| `docs/ecommerce-integration/ec-31-uac-elevation-repro-worksheet.md` | **新增**（21,824 B，§一–§十一）机器级安装 UAC 提权路径复现作业单 |
| `docs/ecommerce-integration/ec-31-report.md` | **新增**（本文件，§一–§九）E31 顺延批次报告 |
| `docs/relay/c46-gate-baseline.md` | 改：**新增 §五十五**（L1 全量实测基线登记） |
| `README.md` | 改：**§5.244**（含 L1 结论 / 诚实清单 / 交付物）+ **L269 索引行** |
| `task.md` | 改：**第二百五十二阶段** |
| `handoff-ecclaw-ecommerce-e31-2026-12-25.md` | **新增**（仓库根，gitignored 不入库）；接力 prompt 会话内直出，不落盘 |

### 9.2 证据路径（全部在 `C:\Temp\ecclaw-verify\`）

| 文件 | 内容 |
|---|---|
| `e31-scope-probe.out` | 作用域只读取证（2026-12-25 11:04:18，全程只读） |
| `e31-post.ps1` / `e31-post.out` | 收口后处理脚本与汇总（差分 + 三门禁 + 两附带复核 + MCP 27 + 包哈希） |
| `l1-e31-r2.log` | **权威** L1 全量跑批日志（11:15–12:22，`L1_EXIT=1`） |
| `runs\2026-12-25T03-14-57-529Z-419572\` | L1 全量跑批目录（`gui-summary.txt` 126 行 + 122 份 `gui-*.log` + `gui-run-scope.json`） |
| `e31-rerun3.log` | 定向单跑复核日志（12:25–12:30，`RERUN_EXIT=0`，ALL 69/0/0） |
| `runs\2026-12-25T04-25-18-035Z-555244\` | 定向单跑跑批目录 |
| `e31-gate-out.out` / `e31-gate-gui.out` / `e31-gate-ecom.out` | 三项收口门禁输出 |
| `e31-pack-app.out` / `e31-setup-exe.out` | 两个附带复核输出 |
| `l1-e31.log` | 第一轮已作废（超时被强杀），仅留作工具坑证据 |
