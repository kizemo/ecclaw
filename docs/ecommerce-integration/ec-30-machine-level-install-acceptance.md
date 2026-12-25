# 电商工具箱整合 · E30 批次报告（机器级 `/allusers` 安装验收 + 安装树 22 B 差逐文件归因）

> 本轮是**顺延批次 E30**，承接 E29 交接卡 §八 第 1 条「**机器级（`/allusers` / UAC）安装验收**」—— 这是 E24 / E26 / E27 / E28 / E29 **连续五轮未闭合**的最长挂账项。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**），只把两件事做成：**①** 在真机上把「为所有用户安装」这条路径完整走一遍（清场 → 静默 `/S /allusers` 机器级装机 → 内容校验 → 清单核对 → 7 页签冒烟 → 逐页截图 → 身份指纹 → 顶层钉死 → 全量对账 → 机器级卸载 → 还原用户级装）；**②** 把 E29 诚实清单第 3 条「安装树总字节与 E27 差 22 B 未逐文件归因」从**推断**升级为**已验证**。

---

## 一、背景（为什么要做这一批）

- E26 把 `electron-builder.yml` 的 `files:` 收窄为 **8 条显式顶层条目**并加第 0.7 步 fail-closed 闸门；E27 对 E26 新包做真机装机验收（A–G 全绿）；E28 用真实 `pnpm dist` 跑通负例 / 正例 / 还原三段实弹；E29 对 E28 重出包（`1EEC6D7C…`）做真机装机复验（A–G + 新增 Step H 全量逐文件对账）。
- 五轮下来始终挂着两条：
  1. **机器级安装从未在真机上验过**（E24 / E26 / E27 / E28 / E29 同指）—— 历史理由是「本机 `EnableLUA=0`，交互式 MUI 向导的 UAC 提权弹窗路径无法复现」。
  2. **安装树总字节与 E27 差 22 B**（793,996,193 → 793,996,215），E29 只能**推断**指向 NSIS 卸载程序 `Uninstall ecclaw.exe`，拿不到 E27 当轮安装树快照 ⇒ 无法直接证。
- 本轮目标：① 用**静默 `/S /allusers`**（NSIS MultiUser 的 per-machine 分支）在本机把机器级安装的**结果面**全部走完并逐项取证；**提权弹窗面**如实记为未验；② 用「**解包两包取卸载程序 + 载荷逐文件 CRC 全等 + 算术闭合**」把 22 B 差钉到具体文件与具体字节。

---

## 二、本轮目标逐条（8 项全达成，1 项如实记为未验）

| # | 目标 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | 22 B 差逐文件归因（E29 诚实清单第 3 条） | ✅ | 两包内 `Uninstall ecclaw.exe` **177,980 B → 178,002 B**（Δ **22 B**）；两包载荷 `app-64.zip` 均 323,275,451 B、**26,377 文件 / 793,818,213 B、逐文件 size+CRC32 全等、差异 0**；算术闭合 793,818,213 + 177,980 = **793,996,193**（E27 记录值）、+ 178,002 = **793,996,215**（E29 记录值） |
| 2 | 机器级静默装机（`/S /allusers`，私有虚拟桌面） | ✅ | `SETUP_EXIT=0`（**74.9 s**）；装后 `C:\Program Files\ecclaw` **26,378 文件 / 793,996,215 B**；`ecclaw.exe` + `Uninstall ecclaw.exe` 齐；**HKLM 卸载项** `"C:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers`；用户级目录**不存在**；残留进程 **0** |
| 3 | 机器级安装件内容校验 + 引擎 OCR | ✅ | `ok:true` · `missing:[]` · `leaked:[]`；ecommerce 252 / 39,001,595 B；ocrVendor 194 / 38,287,981 B；ocrRuntime 187 / 36,494,499 B；7/7 技能包；OCR「**空调密封圈**」`exact:true` · conf **61** |
| 4 | 机器级 `resources/app` ↔ 构建指纹清单 | ✅ | `--pack-app=C:\Program Files\ecclaw\resources\app` ⇒ **exit 0**：out 一致 **14/14** · resources 一致 **329/329** |
| 5 | 7 页签 CDP 冒烟（机器级安装件 / 私有虚拟桌面 / 9402） | ✅ | `ok:true` · **25/25 检查全过** · `distinct=7/7`；面板长度 `[514,434,695,862,720,492,296]` 与 E14/E17/E24/E27/E29 基线逐值一致 |
| 6 | **逐页肉眼观感（本轮新增）** | ✅ | 8 张 PNG（108,078 – 190,852 B）全部**人工逐页查看**：7 个页签各自渲染出真实面板（数据采集 / 词根链接企划 / 图像详情 / 视频知识库 / 搜推 / 经营报告 / 联动工作流），中文正常、无黑图、无布局塌陷、无控件错位，状态栏 `MCP 27` · `v0.2.0` 正常 |
| 7 | 机器级安装件身份指纹 + 顶层钉死 | ✅ | `ecclaw.exe` FileVersion **0.2.0** / ProductVersion **0.2.0.0** / 249,788,928 B；安装件 `out/main/index.js` **1,028,262 B** sha256 `E4F19DCA…` 与仓库**同哈希**；`resources/app` 整树 **26,355 文件 / 469,624,999 B**；`resources/` 顶层**恰 8 条目**（`TOP_OK=True`）· 整树 **329 / 39,464,540** · 5 个关键文件 `SHA_SAME=True`；全用户开始菜单 `ecclaw.lnk` + 公共桌面 `ecclaw.lnk`（1,861 B）**在位** |
| 8 | 机器级安装树 ↔ `win-unpacked` 全量逐文件对账 | ✅ | installed **26,378 / 793,996,215** vs unpacked **26,377 / 793,818,213**；**逐文件全等 26,377**；仅安装侧多 `Uninstall ecclaw.exe` **1** 个、仅解包侧多 **0**、**内容不一致 0**；`resources/app` 子树两侧 **26,355 / 469,624,999**、resources 子树两侧 **329 / 39,464,540** 逐值等值；探针残留 **0 / 0**；**枚举错误 0 / 0**（`enumerationErrors={installed:[],unpacked:[]}`） |

**未达成（如实记为未验，不冒充已验）**：**交互式 UAC 提权弹窗路径** —— 本机 `EnableLUA=0`（UAC 关闭）、无任何可用虚拟机 ⇒ 提权框本身无法在本机复现（详见 §四）。

**结论一句话**：**机器级安装的结果面在真机上全绿**（落点 / 注册项 / 快捷方式 / 功能 / 逐文件对账 / 卸载清理 / 还原），**22 B 差已钉死在 NSIS 卸载程序并算术闭合**；**唯一未验的是「弹提权框」这件事本身**（环境不具备，非产品缺陷）。

---

## 三、22 B 差归因（E29 诚实清单第 3 条闭合：推断 → 已验证）

### 3.1 为什么不能「取 E27 快照对比」

E27 那轮的安装树快照已不存在，且当时也没单独记录 `Uninstall ecclaw.exe` 的大小 ⇒ 无法用「历史快照相减」的路子。本轮改用**不依赖历史快照**的三步取证。

### 3.2 三步取证

| 步 | 做法 | 实测结果 |
|---|---|---|
| ① 取两个历史包内的 NSIS 卸载程序 | 7-Zip 分别解包 `release\ecclaw-0.2.0-setup-e26.exe`（E27 验收过的包）与 `release\dist\ecclaw-0.2.0-setup.exe`（E29 验收过的包），只取 `Uninstall ecclaw.exe` | E26 包 **177,980 B** · E28 包 **178,002 B** ⇒ **Δ = 22 B** |
| ② 证载荷无差 | 解两包内层 `$PLUGINSDIR\app-64.zip`，`-tzip` 列表逐条比对 `Path` / `Size` / `CRC32` | 两载荷均 **323,275,451 B**；各 **26,377 文件 / 793,818,213 B**；**逐文件 size+CRC32 全等，差异 0 条**（各仅 1 条自身目录条目）；且与 `release\dist\win-unpacked` 独立枚举 **26,377 / 793,818,213** 逐值一致 |
| ③ 算术闭合 | 载荷 + 卸载程序 应等于历史记录的安装树总量 | 793,818,213 + 177,980 = **793,996,193**（= E27 记录值）✔；793,818,213 + 178,002 = **793,996,215**（= E29 记录值）✔ |

### 3.3 结论

**22 B 差 = NSIS 卸载程序 `Uninstall ecclaw.exe` 自身多出 22 B（177,980 → 178,002）。** 两个历史安装树总量都能被「载荷 + 卸载程序」**逐字节复原** ⇒ 两个历史记录值都不是测量误差 ⇒ E29 的**「推断」正式升级为「已验证」**。

> 成因解释（推断级，不影响上面的结论）：NSIS 卸载程序由 NSIS 在**每次出包时按当轮脚本重新编译**，两包的脚本参数 / 编译期差异会让它自身多出几十字节。它是安装树里**唯一不来自构建产物**的文件，因此 `resources/app` 与任何产品内容**不受影响**。

---

## 四、本机环境事实（哪些能验、哪些不能验）

| 项 | 实测值 | 影响 |
|---|---|---|
| UAC 开关 | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\EnableLUA` = **0** | UAC **关闭** ⇒ 非提权进程即拥有完整管理员令牌 ⇒ `/allusers` 静默装机**不会**弹提权框 ⇒ **提权弹窗路径无法在本机复现** |
| 提权策略 | `ConsentPromptBehaviorAdmin` = **5** | 同上 |
| 当前会话 | `Duanyi`，`IsInRole(Administrator)` = **True**（完整管理员令牌） | 机器级写入（`C:\Program Files`、HKLM）无需提权即可完成 |
| 虚拟机 | `Get-VM` → **0** 台；`VBoxManage.exe` / `vmrun.exe` / `docker.exe` → **均不存在** | 本轮**无法**在「开启 UAC 的干净机 / 虚拟机」里复现提权弹窗 ⇒ 该路径如实记为未验 |
| NSIS 配置（`electron-builder.yml`） | `oneClick: false`（**assisted / MUI 向导**）、`perMachine: false`（默认落用户级，但 **MultiUser 插件允许选「为所有用户安装」**）、`allowElevation: true`、`allowToChangeInstallationDirectory: true`、`createDesktopShortcut: true`、`createStartMenuShortcut: true`、`useZip: true`、`artifactName: ecclaw-${version}-setup.${ext}` | `/allusers` 是 NSIS MultiUser 的标准 per-machine 分支；向导模式下对应「为所有用户安装」单选项 |
| NSIS 工具链 | `C:\Program Files (x86)\NSIS` **存在** | 可查 MultiUser 插件语义 |

**能验的**：机器级安装的**结果面** —— 落点 `C:\Program Files\ecclaw`、HKLM 卸载项（含 `/allusers`）、全用户开始菜单与公共桌面快捷方式、安装件功能表现与逐页观感、安装树逐文件对账、机器级卸载是否清理干净。
**不能验的**：**交互式 UAC 提权弹窗本身**（`EnableLUA=0` 且无虚拟机；开启 UAC 需重启本机，属影响用户机器的未授权动作，不做）。

---

## 五、验收链与口径（A–J 十步）

| 步 | 内容 | 判据 | 本轮实测 |
|---|---|---|---|
| 0 | 清场：先卸掉上一轮遗留的机器级装 | 安装树 ABSENT / 0 文件 + HKLM 卸载项清空 + `%APPDATA%\ecclaw` 未被误删 | ✅ `STEP0_MACHINE_CLEAN=True`（树 ABSENT、卸载项清空、`%APPDATA%` **46,282 文件 / 5,480,038,083 B 逐值等值**） |
| B | **机器级静默装机**（`/S /allusers`，私有虚拟桌面 `ecclaw-e30-install-machine`） | `SETUP_EXIT=0` + `C:\Program Files\ecclaw` 存在 + exe 存在 + **HKLM 卸载项含 `/allusers`** + 用户级目录不存在 | ✅ **74.9 s**；26,378 文件 / 793,996,215 B；`MACHINE_INSTALL_OK=True` · `MACHINE_HKLM_KEY_PRESENT=True` · `TARGET_DIR_ARG_OK=True` |
| C | 装后安装树校验 + 安装件引擎 OCR | `ok:true` / `missing:[]` / `leaked:[]` / OCR 命中「空调密封圈」 | ✅ OCR「空调密封圈」`exact:true` conf **61** |
| D | 装后 `resources/app` ↔ 构建指纹清单 | `--pack-app=<机器级安装目录>\resources\app` exit 0 | ✅ exit 0 · out **14/14** · resources **329/329** |
| E | 7 页签 CDP 冒烟（机器级安装件 / 私有虚拟桌面 / 9402） | `ok:true` + 25/25 + `distinct=7/7` | ✅ 面板长度与基线逐值一致 |
| E2 | **7 页签逐页截图**（私有虚拟桌面 / 9403） | 每页一张 PNG 且非空 + 人工逐页查看 | ✅ 8 张 PNG 全部非空，7 页逐一过目（见 §六） |
| F | 安装件身份指纹 | exe 版本 + 安装件 main bundle 与仓库同哈希 | ✅ 同哈希 |
| G | `resources/` 顶层钉死 + HKLM 注册项 + 全用户快捷方式 | 顶层恰 8 条目 + 5 关键文件 SHA 同仓库 + HKLM 项 + ProgramData/公共桌面快捷方式在位 | ✅ `TOP_OK=True` · 5 关键文件 `SHA_SAME=True` · HKLM 项 `/allusers` · `ecclaw.lnk` ×2 在位 |
| H | 机器级安装树 ↔ `win-unpacked` 全量逐文件对账 | 全等（仅差安装器卸载程序）+ 探针残留 0 + 枚举错误 0 | ✅ **26,377 全等 / 不一致 0** |
| I | **机器级卸载** | 安装树 ABSENT / 0 文件 + HKLM 卸载项消失 + 全用户快捷方式消失 | ✅ 树 ABSENT · 卸载项清空 · ProgramData `.lnk` 消失 · 公共桌面 `.lnk` 消失（**独立复查：HKLM ecclaw 项 0 条**） |
| J | **还原用户级装**（机器回到 E29 结束态） | `%LOCALAPPDATA%\Programs\ecclaw` 装回且文件数一致 | ✅ `SETUP_EXIT=0`（**90.7 s**）· **26,378 文件 / 793,996,215 B** · exe 在位 · HKCU 项 `/currentuser` · `%APPDATA%` 46,282 文件未变 |

### 5.1 机器级装机与注册项实测

| 项 | 实测值 |
|---|---|
| 被测包 | `release\dist\ecclaw-0.2.0-setup.exe` **323,666,756 B** / sha256 `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC`（E28 还原产物，本轮**未重出包**） |
| 安装进程 | `SETUP_PROC_STARTED pid=254584 desktop=ecclaw-e30-install-machine`（私有虚拟桌面，不抢前台） |
| 安装器退出 | **`SETUP_EXIT=0`**（elapsed **74.9 s**；用户级同口径为 66.7 s / 90.7 s，同量级） |
| 装后安装树 | **26,378 文件 / 793,996,215 B**（与用户级装**逐值等值**） |
| 机器级落点 | `C:\Program Files\ecclaw`（`POST_MACHINE_DIR_EXISTS=True`）· `POST_PERUSER_DIR_EXISTS=False` |
| 注册项 | `HKLM:\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b | ecclaw 0.2.0 | 0.2.0 | "C:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` |
| 全用户快捷方式 | `C:\ProgramData\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk` · `C:\Users\Public\Desktop\ecclaw.lnk`（1,861 B） |
| 用户数据 | `POST_APPDATA_ROAMING=FILES=46282 BYTES=5480038083`（**未变**，未被误删）· `POST_APPDATA_LOCAL=ABSENT` |
| 残留进程 | `POST_RUNNING_ECCLAW=0` |

> **观察（非缺陷）**：HKLM 卸载项的 `InstallLocation` 字段为空（electron-builder 的 NSIS MultiUser 在 per-machine 模式下不写该字段），但 `UninstallString` 是绝对路径 ⇒ 卸载入口可用、且实测卸载干净。

### 5.2 Step H 全量对账（机器级）

`node e29-tree-reconcile.cjs "C:\Program Files\ecclaw" F:\soft\00selfmade\ecclaw\release\dist\win-unpacked e28-probe` ⇒ **exit 0**（helperVersion **v2**）

| 项 | 机器级安装树 | `win-unpacked` |
|---|---|---|
| 文件数 | **26,378** | **26,377** |
| 字节数 | **793,996,215** | **793,818,213** |
| 枚举错误 | **0**（`installed:[]`） | **0**（`unpacked:[]`） |

| 项 | 实测值 |
|---|---|
| 逐文件全等（相对路径 + 大小 + sha256 三重相同） | **26,377** |
| 仅安装侧存在 | **1** —— `Uninstall ecclaw.exe`（NSIS 卸载程序，本就该多出来，178,002 B） |
| 仅解包侧存在 | **0** |
| 同路径但内容不一致 | **0** |
| `resources/app` 子树 | 两侧 **26,355 文件 / 469,624,999 B**（逐值等值） |
| `resources/app/resources` 子树 | 两侧 **329 文件 / 39,464,540 B**（逐值等值） |
| `e28-probe*` 残留 | 安装树 **0** · 解包树 **0** |

> **独立交叉核对**：同一时刻用 PowerShell `Get-ChildItem -Recurse -File -Force` 独立枚举，得机器级安装树 **26,378 / 793,996,215**、解包树 **26,377 / 793,818,213**，与 Node 遍历**逐值一致** ⇒ 双枚举器互证，对账口径可信（沿用 E29 坑 1 的教训）。

### 5.3 机器级卸载与还原（Step I / J）

| 项 | Step I（机器级卸载）实测 | Step J（还原用户级装）实测 |
|---|---|---|
| 进程 | `UNINSTALL_PROC_STARTED pid=292596 desktop=ecclaw-e30-uninst-machine` | `SETUP_PROC_STARTED pid=301664 desktop=ecclaw-e30-restore` |
| 退出 | `UNINSTALL_OUTER_EXIT=0`（0.1 s，NSIS 卸载器自交还子进程） | **`SETUP_EXIT=0`**（elapsed **90.7 s**） |
| 安装树 | `POST_INSTALL_DIR_EXISTS=False` · `POST_FILES=0` · `POST_BYTES=0` | `POST_FILES=26378` · `POST_BYTES=793996215` |
| 注册项 | `POST_UNINSTALL_KEYS=`（**清空**） | HKCU `792bbb91-…` · `"…\AppData\Local\Programs\ecclaw\Uninstall ecclaw.exe" /currentuser` |
| 快捷方式 | ProgramData `.lnk` **已消失** · 公共桌面 `.lnk` **已消失**（独立复查 `Test-Path` = False） | — |
| 用户数据 | `%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B 逐值等值**（未误删） | 同样未变 |
| 独立复查 | **HKLM 下 ecclaw 卸载项 0 条** · `C:\Program Files\ecclaw` 不存在 | 装回 **26,378 文件 / 793,996,215 B** · exe 在位 · `%APPDATA%` 46,282 文件 |

### 5.4 收口门禁（探针无关，三项恒等）

| 门禁 | 实测值 | 与 E29/E28/E27 终值 |
|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0**（exit 0） | 恒等 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0，权威行「自测结果：PASS 219 / FAIL 0」） | 恒等 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3**（exit 0） | 恒等 |

⇒ 零源码改动自证 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。

---

## 六、逐页肉眼观感（E24 起挂账的第 5 条备选，本轮做掉「逐页」这一半）

截图脚本 `e30-tabshots.cjs` 在私有虚拟桌面起**机器级安装件**实例（端口 9403），逐个点 7 个页签各截一张图；8 张 PNG **全部由本人逐页打开查看**（非仅查文件大小）：

| # | 截图 | 大小 | 看到的实际内容 | 判定 |
|---|---|---|---|---|
| 0 | `00-ecom-view.png` | 158,985 B | 电商工具箱总览（数据采集页签激活态）：7 个页签条、任务选择、新建采集任务表单（采集类型 / 数据来源 / 时间跨度 / 最长间隔 / 最多结果条目）、派生采集区 | ✅ 正常 |
| 1 | `tab-collect.png` | 158,985 B | 数据采集面板（同上，与总览同页） | ✅ 正常 |
| 2 | `tab-linkplan.png` | 157,785 B | 词根/链接企划：方案列表、新建企划任务（类目 / 页面类目 / 热搜词类目 / 用户类目）、读取关键词表 / 市场排行榜、估算与策略确认门、执行控制 | ✅ 正常 |
| 3 | `tab-creative.png` | 190,852 B | 图像/详情工作台：视觉二阶段（方案→选中→逐张规划→执行）、详情 5–16 屏编辑（编辑/锁结构/批量生成/长图预览） | ✅ 正常 |
| 4 | `tab-videokb.png` | 140,816 B | 视频工坊 + 知识库：模式 / 音频模式 / 创意路线 / 风格档案 / 模型 / 分辨率 / 比例 / 时长 / 数量、知识库三步成稿表单 | ✅ 正常（含「尚未校验参数」红框提示，属正常空态校验提示） |
| 5 | `tab-searchpush.png` | 161,902 B | 搜推发布/清理：离线连播模式说明、店铺切换、批次配置与进度、指定商品 ID、待核对发布（含「提交结果不可回退」警告） | ✅ 正常 |
| 6 | `tab-reports.png` | 139,004 B | 经营报告工作台：报告类型 / 标题 / 备注、数据角色 / 导出路径、待生成报告集、已保存报告 | ✅ 正常 |
| 7 | `tab-workflow.png` | 108,078 B | 联动工作流：阶段 5 状态提示、新建联动工作流（采集任务 ID / 类目 / 工作流名称）、工作流列表 | ✅ 正常（列表为空属无数据正常态） |

**观感结论**：7 个页签**各自渲染出真实且互不相同的面板**（面板文本长度 `[509,429,685,862,854,482,291]` 互异），中文无豆腐块、无乱码、无黑图、无布局塌陷、无控件重叠或截断；左侧导航、顶部页签条、底部状态栏（`待确认 0` · `MCP 27` · `v0.2.0`）均正常。**「逐页肉眼观感」这一项本轮闭合**（仅限电商工具箱 7 个页签；主应用其余页面不在本轮范围）。

---

## 七、结论

### 7.1 E29 交接卡 §八 第 1 条闭合：机器级安装验收（结果面）

机器级（`/allusers`）安装此前五轮只挂着「本机 UAC 关闭，验不了」。本轮把**能验的部分全部验完**：静默 `/S /allusers` 装机 **exit 0 / 74.9 s**，落点正确落在 `C:\Program Files\ecclaw`（**26,378 文件 / 793,996,215 B**，与用户级装逐值等值），**HKLM 卸载项带 `/allusers`**、全用户开始菜单与公共桌面快捷方式在位；装后的功能面与用户级装**逐项等值**（安装树校验 `ok:true` + OCR「空调密封圈」conf 61、清单核对 exit 0、7 页签冒烟 25/25 且面板长度与历史基线逐值一致、身份指纹同哈希、顶层恰 8 条目 + 5 关键文件同 SHA）；**全量逐文件对账 26,377 个全等、零内容不一致、零探针残留**；机器级卸载把安装树 / HKLM 项 / 两个全用户快捷方式**全部清干净**；最后**把用户级装还原回机器**，回到 E29 结束时的机况。

**唯一未验**：**交互式 UAC 提权弹窗本身**（本机 `EnableLUA=0`、无虚拟机；开启 UAC 需重启用户机器，未授权不做）。这是**环境限制**，不是产品缺陷 —— 且**安装结果**（提权成功后会得到的那套落点/注册项/快捷方式）已被本轮在等价权限下完整验过。

### 7.2 E29 诚实清单第 3 条闭合：22 B 差已归因到具体文件

`Uninstall ecclaw.exe` **177,980 → 178,002 B（+22 B）**，且两包载荷**逐文件 size+CRC32 全等**、两个历史安装树总量都能被「载荷 + 卸载程序」**逐字节复原** ⇒ 22 B 差**确定落在 NSIS 卸载程序**上，与产品内容无关。

### 7.3 与 E26 / E27 / E28 / E29 的对照

| 项 | E26 | E27 | E28 | E29 | **E30** |
|---|---|---|---|---|---|
| 真机装机验收 | 未做 | ✅ 用户级 A–G 全绿 | 未做 | ✅ 用户级 A–G + Step H | **✅ 机器级 `/allusers` A–J 全绿（+ 逐页观感）** |
| 安装树全量逐文件核对 | 未做 | 未做 | 未做 | ✅ 26,377 全等 | **✅ 机器级 26,377 全等** |
| 22 B 差归因 | — | 记录 793,996,193 | — | 推断指向卸载程序 | **✅ 已验证：卸载程序 177,980 → 178,002** |
| 逐页肉眼观感 | 未做 | 未做 | 未做 | 未做 | **✅ 7 页签 + 总览共 8 张已逐页过目** |
| UAC 提权弹窗 | 未验 | 未验 | 未验 | 未验 | **仍未验（环境不具备）** |
| 门禁 | 99/0 · 219/0 · 1574/0/3 | 同 | 同 | 同 | **同（恒等）** |

---

## 八、未验证 / 诚实清单

1. **交互式 UAC 提权弹窗路径未验**：本机 `EnableLUA=0`、无任何可用虚拟机 ⇒ 提权框无法复现。**结果面已验**，**弹框面未验**，不得混为一谈。
2. **交互式 MUI 向导未走**：本轮走 `/S` 静默路径（与 E24/E27/E29 同口径）；「为所有用户安装」那个单选项的**点击取证**仍未做（E14 记录的向导点击取证结论沿用，未重做）。
3. **已入库记录见交付物回执 / 未 push**：push 属对外发布类不可逆动作，无授权不做。
4. **机器级装的「多用户并存」未验**：未在另一台用户账户下验证机器级装对其他用户可见（本轮只验证了安装落点、注册项与快捷方式的作用域属性）。
5. **`win-unpacked` 沿用 E28 还原那次出包的解包目录**：本轮未重新出包复核该目录与安装包载荷仍一致（但 §三 已用**两包载荷互比 + CRC 全等**独立佐证载荷一致）。
6. **Step I 的 `MACHINE_HKLM_KEY_GONE=False` 是探针日志的假阴性，不是残留**：该布尔是「整段输出里是否出现 `HKLM` 字符串」，而输出里 `PRE_UNINSTALL_KEYS=HKLM:…`（卸载**前**的行）也含该串。权威证据是 `POST_UNINSTALL_KEYS=`（**空**）+ 本轮**独立复查**（HKLM 下 ecclaw 卸载项 **0 条**、`C:\Program Files\ecclaw` 不存在、两个 `.lnk` 均已消失）。
7. **Step G 的 `PROGRAMDATA_STARTMENU=False` 是探针探错了路径形态**：探针查的是目录 `…\Programs\ecclaw`，而实际产物是**文件** `…\Programs\ecclaw.lnk`（已确认在位，卸载后已消失）。属探针口径瑕疵，非产品缺陷。
8. **Step H 日志里 `ENUM_ERRORS_INSTALLED=` 为空**：该脚本把枚举错误放在顶层 `enumerationErrors={installed:[],unpacked:[]}` 字段（**0 / 0**），链脚本读的是不存在的子字段；已回读 JSON 原文确认。
9. **未跑 L1 全量回归**（零断言零套件变更 ⇒ 未达触发条件）；**未跑真站套件**（`phase3s` / `phase3q`）。
10. **逐页肉眼观感只覆盖电商工具箱 7 个页签 + 总览**，主应用其余页面不在本轮范围。
11. **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 九、证据路径（全部在盘上，不入库）

| 路径 | 内容 |
|---|---|
| `C:\Temp\ecclaw-verify\e30-machine-chain2.ps1` | **本轮新增**机器级验收链驱动脚本（v2，修了带空格路径传参；A–J 十步） |
| `C:\Temp\ecclaw-verify\e30-install-allusers.ps1` | **本轮新增**机器级静默安装探针（`/S /allusers`，私有虚拟桌面；含带空格路径拼合回退） |
| `C:\Temp\ecclaw-verify\e30-uninstall-allusers.ps1` | **本轮新增**机器级静默卸载探针（`/S /allusers`） |
| `C:\Temp\ecclaw-verify\e30-tabshots.cjs` | **本轮新增**7 页签逐页截图脚本（机器级安装件实例 / 9403） |
| `C:\Temp\ecclaw-verify\e30-machine-chain2.log` | 整条链路日志（含每步时间戳） |
| `C:\Temp\ecclaw-verify\e30-chain2-console.out` | 链路控制台输出 |
| `C:\Temp\ecclaw-verify\e30-clean-machine.out` | Step 0 清场（机器级旧装卸载）探针输出 |
| `C:\Temp\ecclaw-verify\e30-install-allusers.out` | Step B 机器级装机探针输出（`SETUP_EXIT=0` / 74.9 s） |
| `C:\Temp\ecclaw-verify\e30-uninstall-machine.out` | Step I 机器级卸载探针输出 |
| `C:\Temp\ecclaw-verify\e30-restore-peruser.out` | Step J 还原用户级装探针输出（`SETUP_EXIT=0` / 90.7 s） |
| `C:\Temp\ecclaw-verify\e30-installed-verify.json` | Step C 安装树校验 + OCR 结果（`ok:true`） |
| `C:\Temp\ecclaw-verify\e30-installed-pack-check.out` | Step D 清单核对输出（exit 0，out 14/14 · resources 329/329） |
| `C:\Temp\ecclaw-verify\e30-installed-smoke.json` | Step E 7 页签冒烟结果（`ok:true` · 25/25） |
| `C:\Temp\ecclaw-verify\e30-tabshots.out` | Step E2 逐页截图结果（8 张 PNG + 面板文本长度） |
| `C:\Temp\ecclaw-verify\e30-shots\*.png` | **逐页肉眼观感**取证图（8 张，108,078 – 190,852 B） |
| `C:\Temp\ecclaw-verify\e30-tree-reconcile.json` | Step H 全量对账结果（26,377 全等 / 不一致 0 / 枚举错误 0） |
| `C:\Temp\ecclaw-verify\e30-attr1\{u26,u28,z26,z28}\` | **§三 22 B 归因**取证（两包的 `Uninstall ecclaw.exe` 177,980 / 178,002 B + 两包载荷 `app-64.zip` 各 323,275,451 B） |
| `C:\Temp\ecclaw-verify\e30-base-out.out` · `e30-base-gui.out` · `e30-base-ecom.out` | 收口门禁三项（99/0 · 219/0 · 1574/0/3） |

- **入库回执**：本轮 3 个 commit —— `{{C1}}` 报告入库（1 文件）· `{{C2}}` 台账（2 文件）· 本回执（hash 回填，3 文件）；`origin/main` **ahead {{AHEAD}} / behind 0，仍未 push**（push 属对外发布类不可逆动作，无授权不做）。
**权威台账**：`task.md` 第二百五十一阶段 · `README.md` §5.243 · 本报告。

### 下一棒建议（按优先级）

1. **交互式 MUI 向导的「为所有用户安装」真点击取证**（E14 有过一次，本轮未重做）+ **UAC 提权弹窗**：需要一台**开着 UAC 的机器或一台虚拟机**；本机 `EnableLUA=0` 且无虚拟化环境 ⇒ 建议在**别的机器/VM** 上补，或在仓库里写一份「如何在带 UAC 的机器上复现」的作业单（本仓库可写，属文档工作）。
2. **机器级装的多用户并存验证**：在另一用户账户下确认机器级装对其可见、用户数据隔离仍在。
3. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发。
4. **push**：仍待另行授权。

---

## 十、本轮工具坑

1. **`Start-Process -ArgumentList` 会把带空格的路径拆成多个参数**（本轮头号坑）：E30 首轮链脚本用 `@(…, '900', $machineDir)` 传 `C:\Program Files\ecclaw` ⇒ 子进程收到 `TARGET_INSTALL_DIR=C:\Program` ⇒ 探针盯错目录 ⇒ 误报 `POST_MACHINE_DIR_EXISTS=False / POST_FILES=0` ⇒ 链判失败退出（**是脚本缺陷，不是产品缺陷**）。修法两条并用：① 链里统一用 `Q()` 给含空格的参数加引号；② 探针内做「多槽拼合 + 末尾 `\ecclaw` 后缀校验」的兜底回退。**教训**：`powershell.exe -File script.ps1 <带空格路径>` 与 `node x.cjs <带空格路径>` **都会**按空格拆槽，凡是带空格的路径都要按「槽位」而不是「字符串」来设计参数传递。
2. **探针的布尔判定要看清匹配面**：`-not ($out -match 'HKLM')` 这种「整段输出里有没有某字符串」的写法，会被**卸载前**的行误伤（§八 第 6 条）⇒ 结论必须用「卸载后字段」或**独立复查**来定，别直接信布尔。
3. **探针查路径要看清产物形态**：目录 vs 文件（§八 第 7 条，`…\Programs\ecclaw` vs `…\Programs\ecclaw.lnk`）⇒ 用 `Get-ChildItem -Filter 'ecclaw*'` 列举，别写死形态。
4. **自写脚本的字段名要对齐**：链里读 `rec.installed.enumerationErrors` 读不到值，因为该字段在**顶层** `enumerationErrors={installed:[],unpacked:[]}` ⇒ 结论一律**回读 JSON 原文**，别凭链日志的渲染结果下判断。
5. **门禁数字勿用宽松正则**（沿用 E28 坑 10）：权威值只看自测脚本自己打的「自测结果：PASS x / FAIL y」行。
6. **前台命令 > 60 s 自动转后台**；后台 `task_output` 看不到被重定向的中间输出 ⇒ 进度用日志文件 `Get-Content … -Tail N` 读。
7. **任何「全量对账」结论必须双枚举器交叉核对**（Node + PowerShell `Get-ChildItem`），文件数对不上就是遍历器漏检（E29 坑 1 的教训，本轮继续沿用，本轮两侧逐值一致）。
8. **重出包会覆盖 `release\dist`** ⇒ 本轮**未重出包**，沿用 E28 还原产物 `1EEC6D7C…`；`release\ecclaw-0.2.0-setup-e26.exe`（`ACC942B0…`）仍留档。
9. **销毁性验收的靶子必须是自造夹具**：本轮卸载动作只作用于 ecclaw 自己的安装树，且每次卸载后都复查 `%APPDATA%\ecclaw` 的文件数与字节数**逐值等值**（46,282 / 5,480,038,083）⇒ 确认未误删用户数据。
