# E31 · 机器级安装「UAC 提权路径」复现作业单（带 UAC 的机器上照单执行）

> **性质**：作业单（work order），不是验收报告。执行者 = 在一台**开着 UAC 的机器 / 虚拟机**上跑这条路径的人；执行完把 §十 的字段回填即可。
> **背景与边界**：承接 E30 交接卡 §八 第 1 条与 `docs/ecommerce-integration/ec-30-machine-level-install-acceptance.md` §九「下一棒建议」第 1 条（推荐方案 ②：**在本仓库写一份「如何在带 UAC 的机器上复现」的作业单**）。
> **本轮（E31）状态**：按用户明确指示「**关于权限测试，可以延后**」，本轮**不执行**权限测试，只交付本作业单 + 作用域只读取证 + 全量 L1 回归（详见 `ec-31-report.md`）。

---

## 一、这份作业单要解决什么（先对齐「已验 / 未验」）

| 面 | 状态 | 证据 |
|---|---|---|
| 机器级安装的**结果面**（落点 / 注册项 / 快捷方式 / 功能 / 逐文件对账 / 卸载清理 / 还原用户级装） | ✅ **已验**（E30，静默 `/S /allusers`，74.9 s，`SETUP_EXIT=0`） | `ec-30-machine-level-install-acceptance.md` §二 / §五 |
| 交互式 MUI 向导「**为所有用户安装**」单选项的**真点击取证** | ✅ **已验**（E14，`BM_CLICK` 真点击 + `BM_GETCHECK` 回读） | `docs/relay/c46-gate-baseline.md` §四十七（radio `id=1201`，`before=0 after=1`，`MODE_SELECTED=all-users`，`CHAIN_EXIT=0`） |
| **UAC 提权弹窗本身**（是否正常弹出 / 安全桌面渲染 / 点「是」后是否得到同一套结果面） | ❌ **未验**（本机 `EnableLUA=0` ⇒ 进程自带完整管理员令牌 ⇒ 根本不弹） | 本机实测 `EnableLUA=0`、`ConsentPromptBehaviorAdmin=5`（`C:\Temp\ecclaw-verify\e31-scope-probe.out`） |

⇒ **只差最后一行。** 本作业单把「最后一行」拆成可执行、可取证、可判定的步骤。

> **不要混淆**：E14 已验的是「向导里那颗 radio 确实被点中了」，E30 已验的是「机器级安装的结果面是对的」；**两者都没回答「提权弹窗会不会正常弹出来」**。

---

## 二、前置条件（不满足就别开始）

| # | 条件 | 判定命令 / 做法 | 为什么必须是它 |
|---|---|---|---|
| 1 | Windows 10 22H2 / Windows 11 | `systeminfo` | 目标机形态 |
| 2 | **UAC 开启** | `Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System' EnableLUA` ⇒ **1** | `EnableLUA=0` 时任何进程都自带完整管理员令牌 ⇒ **永远不会弹提权框**（本机就是这样） |
| 3 | 提权策略为「默认」 | 同键 `ConsentPromptBehaviorAdmin` = **5** | `0` = 不提示直接提升 ⇒ 也不弹框 |
| 4 | **用标准用户登录**（不要用管理员账号） | `whoami /groups` 找 `Mandatory Label\Medium Mandatory Level Label` | 管理员账号的会话令牌已是 High ⇒ 不弹框；标准用户才是 Medium ⇒ 选「为所有用户安装」时才会触发提权 |
| 5 | 磁盘 ≥ 6 GB 可用 | — | 安装树 793,996,215 B + 解包副本 |
| 6 | **最好是虚拟机**（VMware / VirtualBox / Hyper-V），或可安全回滚的实体机 | — | ① 要能抓**安全桌面**画面（见 §四 Step 3）② 出问题可整台回滚 |
| 7 | 安装包 + 校验工具 | 见下表 | 测的就是这一只字节 |

**被测安装包（本仓 `release\`，盘上回读 2026-12-25）**

| 文件 | 字节 | sha256 |
|---|---|---|
| `release\dist\ecclaw-0.2.0-setup.exe`（E28 还原产物 · E29/E30 用的就是它） | **323,666,756** | `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC` |
| `release\ecclaw-0.2.0-setup-e26.exe`（对照包 · E27 验收过的那只） | **323,666,717** | `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` |

**装到目标机后先校验**：`Get-FileHash .\ecclaw-0.2.0-setup.exe -Algorithm SHA256` ⇒ 必须等于 `1EEC6D7C…DFBC`。不等就别往下走（测的就不是同一只包了）。

---

## 三、开机前自检（只读，粘贴即用）

```powershell
$sys = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System'
'EnableLUA              = ' + (Get-ItemProperty $sys -Name EnableLUA).EnableLUA
'ConsentPromptBehaviorAdmin = ' + (Get-ItemProperty $sys -Name ConsentPromptBehaviorAdmin).ConsentPromptBehaviorAdmin
'Identity               = ' + ([Security.Principal.WindowsIdentity]::GetCurrent()).Name
'IsAdminRole            = ' + (New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
whoami /groups | Select-String 'Mandatory Label'
```

**判据**：`EnableLUA=1` · `ConsentPromptBehaviorAdmin=5` · `IsAdminRole=False` · `Mandatory Label` 为 **Medium**。四条全中才有资格往下走。

> 中英对照：`Mandatory Label` 为 **Medium** = 标准用户会话；`High` = 已提权 ⇒ 后面不会出现提权框。

> **E32 增补（2026-12-25）**：上面这段已落地为**独立只读脚本** `C:\Temp\ecclaw-verify\e32-uac-precheck.ps1` ⇒ 目标机上直接跑它即可拿到机器可读判据：逐条 `CHECK_* = PASS/FAIL (实测值)` 行 + `PRECHECK_VERDICT=READY|NOT_READY`（**退出码 0 = READY / 3 = NOT_READY / 4 = 探针自身失败**），同时输出令牌完整性等级、内存 / 磁盘余量、虚拟机可用性、安装现状与安装包 SHA256。
> ⚠ **中文系统坑**：中文 Windows 上 `whoami /groups` 打印的是本地化标签（`强制标签\…` 而非 `Mandatory Label`）⇒ 直接 `Select-String 'Mandatory Label'` **会匹配不到**。脚本改用**与语言无关的 SID** 判定：`S-1-16-8192` = Medium · `S-1-16-12288` = High · `S-1-16-16384` = System。

---

## 四、执行步骤

### Step 0 · 清场

确认目标机上**没有**既有 ecclaw 安装（两套并存会让机器级分支取证失真 —— E13 首轮就栽在这）：

```powershell
'MachineDir = ' + (Test-Path 'C:\Program Files\ecclaw')
'PerUserDir = ' + (Test-Path "$env:LOCALAPPDATA\Programs\ecclaw")
foreach ($root in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall')) {
  foreach ($k in (Get-ChildItem $root -ErrorAction SilentlyContinue)) {
    $p = Get-ItemProperty $k.PSPath -ErrorAction SilentlyContinue
    if ($p.DisplayName -like '*ecclaw*') { "$root => $($k.PSChildName) | $($p.UninstallString)" }
  }
}
```

> ⚠️ 卸载项的**键名是 GUID**（`792bbb91-13be-5072-9302-8df1c073129b`），按键名找 `'ecclaw'` 永远找不到 ⇒ **按 `DisplayName` 匹配**（E31 本轮踩过这个坑，见 `ec-31-report.md` §四）。

### Step 1 · 正常启动安装包

双击 `ecclaw-0.2.0-setup.exe`。**不要**用「以管理员身份运行」—— 那会让进程直接是 High 令牌、**跳过提权路径**，测的就不是本单要测的东西了。

### Step 2 · 安装选项页：真点「为所有用户安装」

向导第 2 页有两颗 radio（**中文文案**，控件特征见 E14 实测）：

| radio | 控件 id | 控件类型 | 文案 |
|---|---|---|---|
| 全用户 | **`1201`** | **9 = `BS_AUTORADIOBUTTON`**（真值是 9，不是 5） | 「为使用这台电脑的任何人安装（所有用户）」 |
| 仅本人 | `1202` | 同上 | 「仅为我安装」 |

- **人工取证**：鼠标点中「为使用这台电脑的任何人安装（所有用户）」，截图存证（截到圆点被选中）。
- **脚本取证（推荐，能读回选中态）**：按「页 + 控件类型 + ID」三要素定位该 radio ⇒ `BM_CLICK` 真点击 ⇒ `BM_GETCHECK` 回读。**硬证据形态**（E14 实测）：`MODE_CLICK all-users id=1201 before=0 after=1 cur_before=1 cur_after=0` · `MODE_SELECTED=all-users`。
- **坑**：只按控件 ID 匹配会误伤结束页的同名静态文本（各页复用 1201/1202）⇒ 必须叠「页 + 控件类型」；`BM_SETCHECK` 不会触发 NSIS 的兄弟单选钮互斥 ⇒ **必须 `BM_CLICK`**。
- **驱动脚本现状（2026-12-25 盘上回读）**：E14 当轮用的驱动脚本**已不在 `C:\Temp\ecclaw-verify\`**（该目录下无 `e14-*` 驱动文件），仓内也**没有**等价的 radio 点击实现（`BM_CLICK` / `BM_GETCHECK` / `BS_AUTORADIOBUTTON` 全仓无命中）⇒ 复现者需按本节口径**自写驱动**；本页已把定位三要素（页 + 控件类型 + ID）、真值（`type=9`）、点击方式（`BM_CLICK`）与回读方式（`BM_GETCHECK`）写全，E14 的原始硬证据形态见 `docs/relay/c46-gate-baseline.md` §四十七。
  - 若**不写驱动**：人工用鼠标点中该 radio + 截图存证，也可满足 §五 第 2 项的「选中态有证据」；但 §五 第 2 项若要求 `before/after` 数值形态，就必须走驱动。
  - **E32 增补（2026-12-25）**：**本仓已把该驱动写出来并用自制夹具自测通过** ⇒ 复现者**不必再自写**。脚本 `C:\Temp\ecclaw-verify\e32-radio-driver.ps1`：`-SelfTest` 走**自制 Win32 夹具**（两颗 `BS_AUTORADIOBUTTON`，ID 1201 / 1202，窗口开在屏外且 `SW_SHOWNOACTIVATE` ⇒ 不抢前台）；默认模式对**活的 NSIS 安装器窗口**执行「**按 ID + 控件类型定位 → `BM_CLICK` → `BM_GETCHECK` 回读**」，**只点那颗 radio，绝不点「下一步」**（不能推进向导）。实测自测输出 `C:\Temp\ecclaw-verify\e32-radio-selftest.out`：`MODE_CLICK all-users id=1201 before=0 after=1 cur_before=1 cur_after=0` · `MODE_SELECTED=all-users` · 判定 **PASS**（组互斥与 E14 同形态）。配套只读前置自检脚本见 §三 增补。

### Step 3 · 提权弹框（**本单的核心取证点**）

点「下一步」后应弹出 UAC 提权框。

| 期望 | 值 |
|---|---|
| 标题 | 「用户账户控制」/ User Account Control |
| 正文 | 「是否允许此应用对你的设备进行更改?」 |
| 发布者 | **「未知发布者」/ Unknown publisher** —— 安装包**未签名**，属**预期**，不是缺陷 |
| 按钮 | 「是(Y)」/「否(N)」 |
| 渲染位置 | **安全桌面**（Secure Desktop） |

> **取证难点（务必先解决再开跑）**：UAC 对话框画在**安全桌面**上，**普通窗口截图 / `PrintWindow` / `CopyFromScreen` 抓不到它**（本仓 AGENTS.md 与 E14 坑 2 都踩过：自造提权证据会被编码坑毁）。可行做法二选一：
> ① **虚拟机控制台截图**（VMware / VirtualBox 控制台画面含安全桌面）—— 推荐；
> ② **外部拍照**（手机拍屏幕）。
> 抓不到弹框画面 ≠ 弹框没弹；**是否弹框**用另一条独立证据交叉判定（见 Step 3 的「双证据」）。

> **E32 增补（2026-12-25 · 本机实测 `PromptOnSecureDesktop=0`）**：`PromptOnSecureDesktop`（`HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System`）**= 1** 时对话框画在**安全桌面**（普通截图抓不到）；**= 0** 时画在**普通交互桌面**，**普通截图即可抓到**。本机实测 `PromptOnSecureDesktop=0`，但 `EnableLUA=0` 使 UAC 整体关闭 ⇒ 本机**无论策略如何都不会弹框**。目标机若 `PromptOnSecureDesktop=0`，取证难度显著下降（可直接截图，无需虚拟机控制台）；但**修改该策略属安全策略变更且需重启目标机 ⇒ 由目标机所有者决定，本仓不代改**（见 §八 第 4 条）。

**双证据判定（避免「看不见」被误判成「没弹」）**

- 证据 A（画面）：控制台截图 / 拍照，见上。
- 证据 B（进程/状态，不依赖画面）：
  - 弹框期间，安装器窗口**被遮挡且不可交互**（标准 UI 不该能点到向导后面的页面）—— 用 `Get-Process` + 窗口枚举判断 `ecclaw-0.2.0-setup` 是否处于等待态；
  - 或：先关掉 UAC 弹框的「否」⇒ 安装应当**中止**（无落点、无 HKLM 项），这本身就证明「提权请求被系统接管」。

### Step 4 · 继续安装 → 结束页

- 安装位置页应显示 **`C:\Program Files\ecclaw`**（`allowToChangeInstallationDirectory: true`，但机器级分支的默认落点就是这里）。
- 「安装」页结束后到结束页：文案「正在完成 ecclaw 安装向导」·「ecclaw 已安装在你的系统。单击 [完成(F)] 关闭此向导。」· 按钮「完成(&F)」· 复选框「运行 ecclaw(&R)」**默认勾选**。
- ⚠️ 勾选状态下装完会**自起 5 个 `ecclaw.exe` 进程**（单实例锁会干扰后续冒烟/跑批）⇒ **验证前先全部收掉**：
  ```powershell
  Get-Process ecclaw -ErrorAction SilentlyContinue | Stop-Process -Force
  ```

### Step 5 · 按 §五 逐项取证

### Step 6 · 复原（必须做）

卸载机器级装 ⇒ 装回用户级装 ⇒ 复核 §五 的「复原期望」两行（机器级树消失、HKLM 空、HKCU `/currentuser` 恢复、`%APPDATA%\ecclaw` 未被误删）。

---

## 五、取证清单与判据表

> 「期望值」列全部取自 **E30 实测**（包 `1EEC6D7C…`）与 **E14 实测**（向导点击），是本单的权威对照基准。

| # | 取证点 | 怎么取 | 期望值 | 证据文件 |
|---|---|---|---|---|
| 1 | **UAC 提权弹框** | 虚拟机控制台截图 / 拍照 | 标题「用户账户控制」· 发布者「未知发布者」· 有「是/否」 | `uac-dialog.png` |
| 2 | **向导选项页选中态** | 截图 + `BM_GETCHECK` 回读 | 「为使用这台电脑的任何人安装（所有用户）」被选中（`id=1201`, `before=0 after=1`） | `install-mode-page.png` + `mode-click.txt` |
| 3 | 机器级落点 | `Get-ChildItem 'C:\Program Files\ecclaw' -Recurse -File -Force` 计数 + 求和 | **26,378 文件 / 793,996,215 B** | `install-tree.txt` |
| 4 | HKLM 卸载项 | 按 `DisplayName` 匹配枚举（见 Step 0 片段） | `HKLM:\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` · `UninstallString "C:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` | `uninstall-keys.txt` |
| 5 | HKCU 卸载项 | 同上 | **无**（用户级登记项必须消失，不能两套并存） | 同上 |
| 6 | 全用户快捷方式 | `Get-ChildItem 'C:\ProgramData\Microsoft\Windows\Start Menu\Programs' -Filter 'ecclaw*'`、`C:\Users\Public\Desktop` | 两处**各 1 个 `.lnk`**（桌面那份约 1,861 B） | `shortcuts.txt` |
| 7 | 用户级快捷方式 | `%APPDATA%\Microsoft\Windows\Start Menu\Programs` | **无** | 同上 |
| 8 | 用户级安装目录 | `Test-Path "$env:LOCALAPPDATA\Programs\ecclaw"` | **False**（机器级分支下不应存在） | `install-tree.txt` |
| 9 | 用户数据未误删 | 计数 `%APPDATA%\ecclaw` | 与操作前**逐值等值**（本机基线 46,282 文件 / 5,480,038,083 B） | `appdata.txt` |
| 10 | 安装件功能（7 页签） | 复用 E30 探针 `C:\Temp\ecclaw-verify\e30-tabshots.cjs`（指向 `C:\Program Files\ecclaw\ecclaw.exe`） | 冒烟 **25/25** · `distinct=7/7` · 面板长度 `[514,434,695,862,720,492,296]` | `e31-smoke.json` |
| 11 | 安装件 OCR | 复用 E30 装后校验探针 | 「空调密封圈」`exact:true` · conf **61** | `e31-verify.json` |
| 12 | 清单核对 | `node tools/out-consistency-check.cjs --pack-app="C:\Program Files\ecclaw\resources\app"` | exit **0** · out **14/14** · resources **329/329** | `pack-check.out` |
| 13 | 全量逐文件对账 | 复用 E29/E30 的 `e29-tree-reconcile.cjs`（installed vs `release\dist\win-unpacked`） | 全等 **26,377** · 仅安装侧多 `Uninstall ecclaw.exe` 1 个 · 内容不一致 **0** | `tree-reconcile.json` |
| 14 | **复原**（Step 6 后） | 同 Step 0 片段 | 机器级树 ABSENT · HKLM **0** 条 · HKCU `/currentuser` 恢复 · `%APPDATA%\ecclaw` 逐值等值 | `restore.txt` |

**总判据**

| 结论 | 条件 |
|---|---|
| ✅ **PASS** | §五 第 1、2 项有证据，且第 3–13 项**全部**等于期望值 |
| ❌ **FAIL-产物缺陷** | 第 1、2 项有证据，但第 3–13 项出现与期望值不一致 ⇒ **产品缺陷**，回本仓修 |
| ⚠️ **FAIL-环境** | 第 1 项抓不到且第 2 项证据 B 不成立 ⇒ 环境前置条件没满足，**不是产品缺陷**（回 §二 重查） |

---

## 六、只读取证片段（全程只读，不改任何状态）

执行者可随时粘贴，用来确认「这台机器现在到底是什么状态」：

```powershell
$sys = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System'
'EnableLUA                   = ' + (Get-ItemProperty $sys -Name EnableLUA).EnableLUA
'ConsentPromptBehaviorAdmin  = ' + (Get-ItemProperty $sys -Name ConsentPromptBehaviorAdmin).ConsentPromptBehaviorAdmin
'MachineDirExists            = ' + (Test-Path 'C:\Program Files\ecclaw')
'PerUserDirExists            = ' + (Test-Path "$env:LOCALAPPDATA\Programs\ecclaw")
'--- 卸载项（按 DisplayName 匹配；键名是 GUID）---'
foreach ($root in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall','HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall')) {
  $n = 0
  foreach ($k in (Get-ChildItem $root -ErrorAction SilentlyContinue)) {
    $p = Get-ItemProperty $k.PSPath -ErrorAction SilentlyContinue
    if ($p.DisplayName -like '*ecclaw*') { $n++; "$root => $($k.PSChildName) | $($p.UninstallString)" }
  }
  "$root => count=$n"
}
'--- 作用域 ACL（多用户可见性的前置条件）---'
icacls 'C:\Program Files'
icacls 'C:\ProgramData\Microsoft\Windows\Start Menu\Programs'
icacls 'C:\Users\Public\Desktop'
icacls "$env:LOCALAPPDATA\Programs\ecclaw"
```

**本机实测（2026-12-25 · `C:\Temp\ecclaw-verify\e31-scope-probe.out`）的解读基线**

| 位置 | 实测 ACE | 含义 |
|---|---|---|
| `C:\Program Files` | `BUILTIN\Users:(RX)` + `(OI)(CI)(GR,GE)` | **机器级安装目录默认对所有用户可读可执行** ⇒ 装完对其他账户可见（前提成立） |
| `C:\ProgramData\...\Start Menu\Programs` | `BUILTIN\Users:(RX)` + `Everyone:(RX)` | 全用户开始菜单对所有用户可读 |
| `C:\Users\Public\Desktop` | `NT AUTHORITY\INTERACTIVE:(RX)` | 公共桌面快捷方式对所有交互式用户可见 |
| `%LOCALAPPDATA%\Programs\ecclaw`（用户级装） | 只有 `SYSTEM` / `Administrators` / 本用户 | **用户级装天然按用户隔离** |

⇒ 作用域层面的「多用户并存」前提**成立**；但「换另一个账户登录后真的能启动、能各自隔离数据」**仍未验**（需要新建账户 ⇒ 属权限类操作，按用户指示延后）。

---

## 七、失败排查表（按本仓历史踩过的坑整理）

| 现象 | 根因 | 处置 |
|---|---|---|
| **不弹提权框** | ① 用了管理员账号登录（令牌已 High）② `EnableLUA=0` ③ `ConsentPromptBehaviorAdmin=0` ④ 右键「以管理员身份运行」⑤ 选了「仅为我安装」（只有全用户分支才请求提权） | 回 §二 逐条核；本机命中 **②**（`EnableLUA=0`）—— 会话身份虽是管理员账户，但 UAC 关闭时进程自带完整管理员令牌，同样不弹框 |
| **弹框抓不到画面** | UAC 对话框在**安全桌面**上，普通截图/`PrintWindow` 抓不到 | 改用虚拟机控制台截图或外部拍照；并用 §四 Step 3 的「证据 B」交叉判定 |
| **装成了用户级** | radio 没真正选中（E12 坑：把 `BS_AUTORADIOBUTTON` 真值 9 误写成 5，且只按 style 位匹配） | 用 E14 口径：页 + 控件类型 + ID 三要素定位 ⇒ `BM_CLICK` ⇒ `BM_GETCHECK` 回读 |
| **两套安装并存 / 装停在「正在安装」不推进** | 用户级装没先卸干净（E13 首轮） | 先卸载用户级再装机器级，**严格串行** |
| **冒烟失败、提示已在运行** | 结束页「运行 ecclaw」默认勾选 ⇒ 自起 5 个进程 | 验证前 `Get-Process ecclaw | Stop-Process -Force` |
| **落点被记成 `D:\Program Files`** | 历史报告的**错误记载** | 实测落点是 `C:\Program Files\ecclaw`（E14 §五 已更正） |
| **探针报「文件全缺 / 目录不存在」** | `Start-Process -ArgumentList` **不给含空格路径加引号** ⇒ `C:\Program Files\ecclaw` 被切成 `C:\Program` | 调用方加引号：`'"' + $path + '"'`；探针侧加「多槽拼合 + `\ecclaw` 后缀校验」兜底 |
| **自造的提权证据变成乱码** | C# 返回的 UTF-16 字符串在 PS 写出时被双重编码（U+1D53 之类） | 不要自己造提权证据：用 `whoami /groups` + HKLM 写入 + 落点三条硬证据（E14 裁决 3） |
| **卸载项「找不到」** | 卸载项键名是 GUID，按键名匹配永远 0 条 | 按 `DisplayName` 匹配（§四 Step 0 / §六 片段） |

---

## 八、本单**不**覆盖的范围（诚实清单）

1. **多用户并存的真实登录验证**（另一账户下启动机器级装 + 数据隔离）—— 需新建账户，属权限类操作，**按用户指示延后**；本轮只交付 §六 的作用域只读取证作为前提证据。
2. **提权后卸载程序是否完整删除 `C:\Program Files` 树** —— E30 已在等价权限下用静默 `/S /allusers` 验过（树 ABSENT / HKLM 清空 / 两个全用户 `.lnk` 消失），本单不重复。
3. **安装包数字签名** —— 当前包未签名 ⇒ UAC 弹框显示「未知发布者」属预期；签名是另一条产品议题。
4. **本仓不提供、也不代跑**任何需要在目标机上改动系统安全策略（开启 UAC 需重启目标机，须由目标机所有者决定）。

---

## 九、证据归档建议

执行完把产物放一个目录，按 `ec-31-uac-<机器名>-<日期>/` 命名：

```
ec-31-uac-<host>-<date>/
  uac-dialog.png              # Step 3 提权弹框（控制台截图/拍照）
  install-mode-page.png       # Step 2 向导选项页选中态
  mode-click.txt              # BM_CLICK / BM_GETCHECK 原始输出
  install-tree.txt            # 落点文件数 / 字节数
  uninstall-keys.txt          # HKLM / HKCU 卸载项枚举
  shortcuts.txt               # 全用户 / 用户级快捷方式
  appdata.txt                 # %APPDATA%\ecclaw 前后对照
  e31-smoke.json              # 7 页签冒烟
  e31-verify.json             # 装后校验 + OCR
  pack-check.out              # 清单核对
  tree-reconcile.json         # 全量逐文件对账
  restore.txt                 # Step 6 复原
  result.md                   # §十 的回填表
```

---

## 十、回填表（执行完把这段填了贴回来即可）

```
目标机        : <机器名 / VM 名>
系统版本      : <winver>
UAC 状态      : EnableLUA=<1> ConsentPromptBehaviorAdmin=<5>
登录账号层级  : <Medium / High>
安装包 sha256 : 1EEC6D7C...DFBC（一致 / 不一致）
提权弹框      : <出现 / 未出现>   画面证据: <文件名>
弹框发布者    : <未知发布者 / 其他>
向导 radio    : id=1201 before=<0> after=<1>  MODE_SELECTED=<...>
落点          : <C:\Program Files\ecclaw>  <文件数> 文件 / <字节数> B
HKLM 卸载项   : <有 / 无>  UninstallString=<...>
HKCU 卸载项   : <有 / 无>
全用户快捷方式: <ProgramData 有 / 无>  <Public\Desktop 有 / 无>
用户级目录    : <存在 / 不存在>
7 页签冒烟    : <25/25 或实际>
OCR           : <conf 值>
清单核对      : <exit 0/1>  out <n/n>  resources <n/n>
逐文件对账    : 全等 <n> / 不一致 <n> / 仅安装侧多 <n>
复原          : 机器级树 <ABSENT/在位>  HKLM <n 条>  HKCU <...>  %APPDATA% <前/后>
总判据        : PASS / FAIL-产物 / FAIL-环境
备注          : <异常现象与处置>
```

---

## 十一、相关文档（仓内）

| 文档 | 用途 |
|---|---|
| `docs/ecommerce-integration/ec-30-machine-level-install-acceptance.md` | E30 机器级装机链 A–J 全绿报告（本单期望值的来源） |
| `docs/ecommerce-integration/ec-31-report.md` | E31 批次报告（本单的位置、作用域只读取证、L1 全量） |
| `docs/relay/c46-gate-baseline.md` §四十七 | E14 向导「为所有用户安装」真点击取证的完整记录（radio ID / 控件类型 / 硬证据形态） |
| `docs/ecommerce-integration/ec-14-report.md` | E14 批次报告（向导点击取证 + 机器级落点） |
| `AGENTS.md` 铁律 15 / 22 | GUI 与安装步骤一律走私有虚拟桌面 / 沙箱；跑批窗口内不动应用数据 |
