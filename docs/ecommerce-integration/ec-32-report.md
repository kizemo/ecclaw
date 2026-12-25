# E32 UAC 复现作业单转可执行脚本（只读预检 + MUI radio 真点击驱动）+ 环境缺口精确化

> **批次**：E32（顺延批次，承接 E31 交接卡 `handoff-ecclaw-ecommerce-e31-2026-12-25.md` §八 **第 1 条**「UAC 复现环境就位 + 作业单转可执行脚本」）
> **日期**：2026-12-25
> **性质**：零产品代码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · 未跑真站套件（`phase3s` / `phase3q`）· 未出包 · **未 push**
> **用户指令口径**：方向选择不询问、自动采用推荐方案；**权限类实测若环境仍不具备则继续延后并如实记账**。

---

## 一、背景与本轮目标

E31 把「UAC 提权弹窗本体未验」从「悬空挂账」做成了「**有单可派**」（`docs/ecommerce-integration/ec-31-uac-elevation-repro-worksheet.md`，§一–§十一），并把收敛后的唯一未验面钉死为：**结果面已验、弹框面未验**。

E31 交接卡 §八 第 1 条给出两件互不重叠的事：

| # | 事项 | 本轮处置 | 结果 |
|---|---|---|---|
| 1 | 把作业单 §三 的「只读自检片段」落地为**独立脚本** `C:\Temp\ecclaw-verify\e32-uac-precheck.ps1` | **已完成**：脚本落地 + 本机实跑 + 机器可读判据 | ✅ 脚本可用 |
| 2 | 在一台开着 UAC 的机器 / 虚拟机上按作业单 Step 0–6 实跑，收齐「弹框截图 + 不依赖画面的独立证据」双证据，回填 §十 回填表并在 c46 登记 | **环境仍不具备** ⇒ 按用户口径延后；但本轮**把环境缺口坐实到具体可执行的三步**（不再是笼统的「无虚拟机」） | ⏸ 延后（诚实记账） |

**顺带补掉一个 E31 记在案的缺口**：E31 作业单 §四 Step 2 明写「E14 当轮的驱动脚本已不在 `C:\Temp\ecclaw-verify\`，全仓 `BM_CLICK` / `BM_GETCHECK` / `BS_AUTORADIOBUTTON` 零命中 ⇒ **复现者须自写驱动**」。本轮把该驱动**写出来并用自制夹具自测通过** ⇒ 复现者到目标机上只需跑两个脚本，不再需要自写 Win32 驱动。

---

## 二、本轮红线与口径（沿用 E31，逐条自证）

| 红线 | 本轮状态 |
|---|---|
| 零产品代码改动（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts`） | 一字未动（本轮只新增/修改文档；脚本与证据全在 `C:\Temp\ecclaw-verify\`） |
| 零新增 npm 依赖 | 无 |
| 宿主 MCP 工具数恒 27 | **27**（盘上回读，见 §六） |
| 不跑真站套件（`phase3s` / `phase3q`） | 未跑 |
| 探针 / 驱动 / 证据只写 `C:\Temp\ecclaw-verify\` | 是（3 个脚本 + 3 份产物，全部在该目录） |
| 打包产物只留项目内 `release\` | 未出包（复用 E29/E30 的两个包，脚本只读校验其 SHA256） |
| push 属对外发布类不可逆动作 | **未 push**（无授权） |
| 禁 `git add -A` / `git add .` | 逐文件点名 |
| `handoff-*.md` 不入库 | gitignored |
| 接力 prompt 会话内直出、不落盘 | 是 |
| 结论只写本仓库 `docs/` 与 `task.md` | 是（未读别的项目的交接卡） |
| 铁律 15：GUI / 安装类动作不得抢用户前台 | 驱动夹具窗口开在**屏外**（-32000,-32000）且 `SW_SHOWNOACTIVATE` ⇒ 不闪现、不抢焦点 |

---

## 三、结论一：作业单 §三 → 独立只读预检脚本（落地可用）

**交付物**：`C:\Temp\ecclaw-verify\e32-uac-precheck.ps1`（**12,315 B**，`FDC806C1E43E262F…`）

### 3.1 脚本口径

| 项 | 规定 |
|---|---|
| **只读契约** | 只读注册表 / 文件系统 / 令牌组 / CIM / 进程；**不写任何系统状态、不安装、不提权、不启动安装器** |
| **输出形态** | `KEY = value` 机器可读行；逐条 `CHECK_<条件> = PASS/FAIL (实测值)`；末尾 `PRECHECK_VERDICT=READY|NOT_READY` |
| **退出码** | `0` = READY · `3` = NOT_READY · `4` = 探针自身失败 |
| **覆盖条件** | C1 `EnableLUA=1` · C2 `ConsentPromptBehaviorAdmin=5` · C3 令牌完整性 = **Medium** · C4 当前账户**不是**管理员 · C5 可用内存 ≥ 6 GB · C6 C 盘可用 ≥ 6 GB · C7 安装态干净（机器级与用户级目录都不在位）· A1 有可用 VM 实例（**仅告警**，不阻断） |
| **附带输出** | 令牌完整性等级与来源 · 内存 / 磁盘余量 · 虚拟化能力（含 Hyper-V 服务与 VM 数）· 安装现状与卸载项（**按 `DisplayName` 匹配**）· 安装包字节数与 SHA256 比对 |

### 3.2 本机实跑结果（`e32-uac-precheck.out`，2026-12-25 13:41:26）

```
EnableLUA = 0                          ConsentPromptBehaviorAdmin = 5
PromptOnSecureDesktop = 0              LocalAccountTokenFilterPolicy = absent
Identity = DUNYI-PC\Duanyi             IsAdminRole = True
IntegrityLevel = High                  IntegritySid = S-1-16-12288   (IntegritySource = whoami-groups-fallback)
FreeMemoryGB = 40.44   TotalMemoryGB = 63.9   DiskCFreeGB = 66.19
HyperVModulePresent = True   HyperVVirtualMachineCount = 0
SERVICE_vmms = Running/Automatic      SERVICE_vmcompute = Running/Manual
MachineDirExists = False              PerUserDirExists = True
PerUserFileCount = 26378              PerUserBytes = 793996215
HKLM_UninstallCount = 0               HKCU_UninstallCount = 1
SetupPackageSha256 = 1EEC6D7C…DBC    SetupPackageMatchesExpected = True

CHECK_C1_EnableLUA       = FAIL (EnableLUA=0 (need 1))
CHECK_C2_ConsentPrompt   = PASS
CHECK_C3_IntegrityMedium = FAIL (IntegrityLevel=High (need Medium))
CHECK_C4_NotAdminAccount = FAIL (IsAdminRole=True (need False))
CHECK_C5_FreeMemoryGE6   = PASS        CHECK_C6_DiskFreeGE6 = PASS
CHECK_C7_CleanInstallState = FAIL (MachineDir=False PerUserDir=True)
CHECK_A1_VirtualMachine  = FAIL (advisory: a usable VM instance, not only the hypervisor)
PRECHECK_VERDICT = NOT_READY   PRECHECK_BLOCKERS = C1_EnableLUA,C3_IntegrityMedium,C4_NotAdminAccount,C7_CleanInstallState
```

**判定**：本机**不具备**跑 UAC 复现的前置条件，**不弹框的机理已坐实**（不是推测）：`EnableLUA=0` ⇒ UAC 整体关闭 ⇒ 进程自带**完整管理员令牌**（实测完整性等级 **High / `S-1-16-12288`**，管理员角色 = True）⇒ **任何提权请求都不会产生确认框**。

### 3.3 顺带订正 E31 作业单的一处判据（中文系统）

E31 作业单 §三 的判据写法是 `whoami /groups | Select-String 'Mandatory Label'`。**本机是中文 Windows（`Microsoft Windows 11 专业版`）**，`whoami /groups` 打印的是**本地化标签**（实测原文：`Mandatory Label\High Mandatory Level Label  S-1-16-12288` —— 但中文系统上会显示为 `强制标签\…`）⇒ 按英文字面串匹配**存在匹配不到的风险**。

⇒ 脚本改用**与语言无关的 SID** 判定完整性等级：`S-1-16-8192` = Medium · `S-1-16-12288` = High · `S-1-16-16384` = System，并保留 `whoami /groups` 正则回退。作业单 §三 已同步增补该判据与坑位说明。

**附带发现**：.NET 侧 `WindowsIdentity.Groups`（本机 14 组）**未返回**强制标签组（组内无 `S-1-16-*`）⇒ 完整性等级**必须**由 `whoami /groups` 取（脚本已按此实现并打印 `IntegritySource`）。这不是脚本缺陷，是 API 覆盖面差异，记录在此以免下一棒重复踩。

---

## 四、结论二：NSIS MUI radio 真点击驱动（E31 记在案的缺口已补）

**交付物**：`C:\Temp\ecclaw-verify\e32-radio-driver.ps1`（**14,592 B**，`EAEA618F2B27A279…`）

### 4.1 驱动口径（与作业单 §四 Step 2 一一对应）

| 作业单要求 | 驱动实现 |
|---|---|
| 定位三要素：**页 + 控件类型 + 控件 ID** | 顶层窗口筛选（进程名 / 标题模式）+ 子控件枚举 + `GetDlgCtrlID == 1201` + `GWL_STYLE & 0x0F == 9`（`BS_AUTORADIOBUTTON`）+ 类名 `Button*` ⇒ **不靠坐标、不靠中文文案**（各页复用 1201/1202 的坑已由「类型 + 类名」过滤挡住） |
| **真点击** | `BM_CLICK (0x00F5)`（`BM_SETCHECK` 不会触发 NSIS 兄弟单选钮互斥 ⇒ 不用它） |
| **回读** | `BM_GETCHECK (0x00F0)`，点击前后各读一次；兄弟钮 1202 同时回读 |
| 安全边界 | **只点那颗 radio，绝不点「下一步」** ⇒ 不推进向导、不产生任何安装副作用 |

### 4.2 自测（**自制夹具**，非安装器；`e32-radio-selftest.out`）

夹具 = 自造的 Win32 窗口（两个 `BS_AUTORADIOBUTTON`，ID 1201 / 1202，窗口开在屏外且 `SW_SHOWNOACTIVATE` ⇒ 不抢用户前台），初始把「仅为我安装」那颗置为选中，再对 1201 执行真点击：

```
SELFTEST_CONTROL id=1201 type=9 class=Button visible=True
SELFTEST_CONTROL id=1202 type=9 class=Button visible=True
SELFTEST_RADIO_CANDIDATES = 1
MODE_CLICK all-users id=1201 before=0 after=1 cur_before=1 cur_after=0
MODE_SELECTED = all-users
SELFTEST_LOCATE_BY_ID_AND_TYPE = PASS
SELFTEST_BM_CLICK_TOGGLE       = PASS
SELFTEST_GROUP_EXCLUSIVITY     = PASS
SELFTEST_VERDICT = PASS
```

⇒ 输出形态与 **E14 硬证据同形**（`before=0 after=1 cur_before=1 cur_after=0`），且**组互斥**在真点击后成立。

**诚实口径**：夹具验证的是「**控件定位 + 真点击 + 状态回读 + 组互斥**」这四件事本身；**不等于**在真实 NSIS 安装器窗口上验过 —— 真机那一跑仍需 UAC 环境到位后执行（§五 三步）。

---

## 五、结论三：环境缺口的精确化（**更正 E30 / E31 的旧记载**）

### 5.1 更正点

E30 报告与 E31 报告均写「本机**无** Hyper-V / VirtualBox / VMware / docker」。E32 实测（`e32-hyperv-probe.out` + 预检脚本的虚拟化段）：

| 项 | E30/E31 旧记载 | E32 实测（盘上回读） |
|---|---|---|
| Hyper-V | 「无」 | **平台已安装且运行中**：`vmms` = `Running/Automatic`、`vmcompute` = `Running/Manual`、Hyper-V 模块在位（`Get-VM` 命令存在） |
| 虚拟机实例 | 「无」（隐含） | **`Get-VM` = 0 ⇒ 没有任何一台 VM**（宿主在、实例无） |
| VirtualBox / VMware / docker | 「无」 | 实测**均无**（无 `VBoxService` / `VMTools` / `docker` CLI） |
| `Get-WindowsOptionalFeature -Online` | — | **不可用**：非提权会话下 WMI 报「没有注册类」⇒ Hyper-V 特性启用状态**未能从脚本侧确认**（只确认了服务与模块在位） |

⇒ **准确表述**：「本机**有** Hyper-V 宿主（服务运行中），但**没有现成的虚拟机实例**；且 UAC 整体关闭 ⇒ 即便临时开一台 VM，VM 内也需另行开启 UAC 并用标准用户登录。」

### 5.2 剩余缺口收窄为三步（**全部需要用户授权，本轮不做**）

| 步 | 动作 | 权限性质 | 本轮状态 |
|---|---|---|---|
| 1 | 在 Hyper-V 上新建一台 VM（装 Windows） | 管理员权限（建 VM / 挂盘） | ⏸ 未授权 |
| 2 | 在 VM 内把 `EnableLUA` 置 1（`ConsentPromptBehaviorAdmin` 保持 5） | 改系统安全策略 + **需重启 VM**（不碰用户本机） | ⏸ 未授权 |
| 3 | 在 VM 内用**标准用户**（管理员组内的非管理员账号）登录，再跑作业单 Step 0–6 | 建账户 = 权限类 | ⏸ 未授权 |

**可选简化**：本机 `PromptOnSecureDesktop = 0`。若目标机同值 ⇒ UAC 对话框画在**普通交互桌面**（而非安全桌面）⇒ **普通截图即可抓到弹框**，不再必须「虚拟机控制台截图 / 外部拍照」（见 §四 增补与作业单 §四 Step 3 增补）。该策略的修改属安全策略变更 ⇒ 由目标机所有者决定，**本仓不代改**。

**新 VM 的获取方式**：既可在 Hyper-V 上新建，也可在别的机器上跑（作业单对硬件无要求，只要满足 §二 七条前置条件 + 能截图安全桌面）。

---

## 六、收口门禁与附带核对（与 E31 终值恒等 ⇒ 零断言变更）

| 门禁 / 核对 | 权威终值 | exit | 证据 |
|---|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0** | 0 | `C:\Temp\ecclaw-verify\e32-gate-out.out` |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（权威行「自测结果：PASS 219 / FAIL 0」） | 0 | `C:\Temp\ecclaw-verify\e32-gate-gui.out` |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） | 0 | `C:\Temp\ecclaw-verify\e32-gate-ecom.out` |
| 宿主 MCP 工具数 | **27** | — | `resources/mcp/host-server.mjs` 的 TOOLS 数组内 4 空格缩进 `name:` 条目（盘上回读） |
| 安装包 SHA256 只读比对 | `release\dist\ecclaw-0.2.0-setup.exe` **323,666,756 B** / `1EEC6D7C…DBC` ⇒ **与期望值一致** | — | `e32-uac-precheck.out` 的 SETUP_PACKAGE 段 |

三项门禁与 E31 终值**恒等**（99/0 · 219/0 · 1574/0/3）⇒ **零断言变更** ⇒ 按铁律 23，**门禁基线不加节**；本轮 `docs/relay/c46-gate-baseline.md` 新增 §五十六 只登记 **E32 实测基线与脚本化交付**（非门禁基线变更）。

---

## 七、诚实清单

① **已入库记录见交付物回执 / 未 push**（push 属对外发布类不可逆动作，无授权不做）。
② **UAC 提权弹窗本体仍未验**（环境不具备：`EnableLUA=0` + 令牌 High + 无标准用户账户 + 无 VM 实例 ⇒ 按用户口径延后，**非产品缺陷**）。
③ **驱动脚本只在自制夹具上验过**，**未在真实 NSIS 安装器窗口上验过**（真机那跑需 UAC 环境到位；夹具只证明「定位 / 真点击 / 回读 / 组互斥」四个动作本身成立）。
④ **本轮更正 E30 / E31 的旧记载**：「本机无 Hyper-V」→ **「Hyper-V 宿主在位且运行中，但没有 VM 实例」**。
⑤ `Get-WindowsOptionalFeature -Online` 在非提权会话下不可用（WMI「没有注册类」）⇒ **Hyper-V 特性启用状态未从脚本侧确认**，只有服务与模块在位的证据。
⑥ 本轮**未出包**（复用 E29 / E30 已在 `release\` 的两个包），两包 22 B 差仍以 E30 结论为准。
⑦ 本轮**未跑 L1 全量**（零源码改动、零套件改动 ⇒ 未达 `AGENTS.md` 的 L1 触发条件；上轮 E31 已跑 122 套并登记于 c46 §五十五）。
⑧ 未跑真站套件（`phase3s` / `phase3q`）。
⑨ 机器级装的多用户并存真实登录仍未验（需新建账户 = 权限类，延后）。
⑩ 脚本与证据在 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ **不在版本库里**，跨机复现需按作业单重新落盘；仓内只保留**方法与判据**（作业单 + 本报告 + c46 §五十六）。
⑪ 未读别的项目的交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 八、交付物与证据路径

### 8.1 交付物（仓库内，入库）

| 文件 | 说明 |
|---|---|
| `docs/ecommerce-integration/ec-32-report.md` | **新增**（本文件）E32 批次报告 |
| `docs/ecommerce-integration/ec-31-uac-elevation-repro-worksheet.md` | 改：§三 增补预检脚本入口与中文标签坑 · §四 Step 2 增补驱动脚本 · §四 Step 3 增补 `PromptOnSecureDesktop` 判据 |
| `docs/relay/c46-gate-baseline.md` | 改：**新增 §五十六**（E32 实测基线与脚本化交付登记） |
| `README.md` | 改：**§5.245** + **L269 索引行** |
| `task.md` | 改：**第二百五十三阶段** |
| `handoff-ecclaw-ecommerce-e32-2026-12-25.md` | **新增**（仓库根，gitignored 不入库）；接力 prompt 会话内直出，不落盘 |

### 8.2 证据路径（全部在 `C:\Temp\ecclaw-verify\`）

| 文件 | 内容 |
|---|---|
| `e32-uac-precheck.ps1` | 只读预检脚本（**12,315 B**） |
| `e32-uac-precheck.out` | 预检脚本本机实跑输出（13:41:26，**NOT_READY**） |
| `e32-radio-driver.ps1` | NSIS MUI radio 真点击驱动 + 自制夹具自测（**14,592 B**） |
| `e32-radio-selftest.out` | 驱动自测输出（**SELFTEST_VERDICT = PASS**，E14 同形态证据） |
| `e32-hyperv-probe.ps1` / `e32-hyperv-probe.out` | Hyper-V / 令牌完整性只读取证（**vmms + vmcompute 运行中 · VM 数 0 · `S-1-16-12288`**） |
| `e32-gate-out.out` / `e32-gate-gui.out` / `e32-gate-ecom.out` | 三项收口门禁输出 |

---

## 九、下一棒建议（E33）

### 第 1 条（推荐，无需新授权即可推进）：主应用其余页面的逐页肉眼观感

- **内容**：E30 诚实清单第 ⑩ 条写明逐页肉眼观感只覆盖「电商工具箱 7 页签 + 总览」，主应用其余页面不在范围 ⇒ 可在私有虚拟桌面起机器级安装件实例，把主应用其余页面逐页截图并**逐页人工过目**（中文无豆腐块、无乱码、无黑图、无布局塌陷、无控件重叠或截断）。
- **为什么做**：零产品代码改动、零权限依赖，能实打实扩一个未覆盖面；证据形态与 E24/E30 一致（PNG 逐张打开看）。注意 `AGENTS.md` 已写明「拿不到 webview console 是本项目的常态」⇒ 走截图 + 肉眼，不走 console 断言。

### 第 2 条（需用户授权才可做）：UAC 弹框实测（三步，见 §五.2）

- **内容**：授权后按 §五.2 建 VM → VM 内开 UAC → 标准用户登录 → 跑两个脚本 + 作业单 Step 0–6 → 收「弹框截图 + 独立证据」双证据 → 回填作业单 §十 → c46 登记。
- **卡点**：建 VM / 改安全策略 / 建账户三条都属权限类，**无授权不做**；本轮继续延后。

### 第 3 条（可选，需外部条件）：真站套件 `phase3s` / `phase3q` 端到端回归

- **卡点**：需真实店铺凭据与真站环境；若无凭据则不可做，**不要**用模拟数据假装通过（记为未验更诚实）。
