# 电商工具箱整合 · E14 批次报告（机器级安装分支闭合：为所有用户安装）

> 本轮是**顺延批次 E14**：**不新增任何产品功能**，只把 E11 §十一 / E12 §九③ / E13 §十二③ 三批都挂着的一条真实装机缺口闭合 ——
> **NSIS 安装向导「为所有用户安装」这条机器级分支**：落点在哪、登记项写哪、快捷方式范围多大、提权怎么处置，以及装完之后功能是否还成立。
> 红线：不接 shaozhuangai.com 任何接口 / 账号 / 计费、**零新增 npm 依赖**、宿主 MCP 工具数恒 **27**、零新增 MCP server、GUI 全程在**私有虚拟桌面**跑（铁律 15 不抢前台）、探针只写 `C:\Temp\ecclaw-verify\`、**本轮未 commit / 未 push**（未获逐文件点名授权）。
> 本轮数值**全部盘上回读实测**（2026-12-24），不以摘要抄录为准。
> 编制时间：2026-12-24。

---

## 一、背景与本批次范围

E13 的诚实清单第 ③ 条写着：「**机器级安装分支（为所有用户安装）仍未取证**（E11/E12/E13 三批都只覆盖用户级）」。这是电商族三批交付里最后一条**真实装机缺口** —— E11 闭合「包瘦身 + 真机装机验收」、E12 闭合「装机链路闭环」、E13 闭合「入站链路（干净克隆 → 全新安装）」，而「为所有用户安装」这条分支**从来没被真正走过一次**。

E14 选它，因为它同时满足三个条件：① 是 `handoff-ecclaw-ecommerce-e13-2026-12-24.md` §六 排第一位的 E14 候选；② 属「真实装机证据」而非配置面 / 依赖面变更，**不需要用户裁决**；③ 零产品代码改动即可完成。

| 上轮未验证项 | 出处 | E14 处置 | 结果 |
|---|---|---|---|
| 机器级安装分支（为所有用户安装） | E11 §十一 / E12 §九③ / E13 §十二③ | §二~§八 | ✅ 见 §五总表 |
| 从 `origin` 克隆 | E13 §十二① | 本轮不做（push 未获授权） | ⏸️ 沿用 E13 口径 |
| 逐像素肉眼观感验收 | E13 §十二③ | 本轮不做 | ⏸️ 沿用 DOM 断言口径 |
| L1 全量 122 套回归 | E13 §十二④ | 本轮只跑电商族 8 套 | ⏸️ 见 §十一 |
| NSIS 出包字节可复现 | E13 §十二⑤ | 本轮复用 E13 出包，不重新出包 | ⏸️ 沿用 |
| `.gitattributes` 收敛 / `.npmrc` 入库 | E13 §十二 | 本轮不动（配置面变更，待裁决） | ⏸️ 见 §十五 |

**产品代码零改动**：`src/**` / `electron/**` / `resources/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` 本轮**一行未动**（动手前后 `git status --porcelain -uall` 均为 **0 行**，最终待入库面只有文档，见 §十四）。宿主 MCP 工具面因此恒为 **27**。

**本轮复用 E13 的出包**：`release\e13-pack2\dist\ecclaw-0.2.0-setup.exe` = **323,669,874 B**（sha256 `CBF8EDA297956911016393D7D714168B0A36302B4538B08D57969C73742E2764`，盘上回读一致）⇒ **不重新出包**，避免把「出包可复现性」这条未验证项搅进来。

---

## 二、根因：E11–E13 为什么从没选到「所有用户」

这一条不是「没跑」，是**跑过但选不中**。

NSIS 向导的「安装选项」页有两颗 radio。E14 驱动在**同一个安装器实例**上打到了这一页，并把控件属性原样记进日志（`C:\Temp\ecclaw-verify\ec14-machine-driver.log`）：

```
[drive]   kid cls=Static id=1200 type=0 vis=True en=True text=请选择为当前用户还是所有用户安装该软件
[drive]   kid cls=Button id=1201 type=9 vis=True en=True text=为使用这台电脑的任何人安装 (所有用户)
[drive]   kid cls=Button id=1202 type=9 vis=True en=True text=仅为我安装 (Duanyi)
[drive]   kid cls=Static id=1203 type=0 vis=True en=True text=仅为当前用户进行全新安装.
```

关键点在 `type=9`：`BS_AUTORADIOBUTTON` 的真值就是 **9**（`0x0009`）。**E12 的交互式安装驱动把这个常量写成了 5**，而且**只按 style 位**去匹配 radio ⇒ 两颗 radio 永远匹配不上、永远不被勾选 ⇒ 安装器全程按默认值走「仅为我安装」。这就是 E11 / E12 / E13 三批都只装成用户级的**直接原因**（属**测试装置缺陷**，不是产品缺陷）。

E14 的修法（纯探针侧，零产品改动）：

1. **按控件 ID 识别** radio（`id=1201` / `id=1202`），不再依赖 style 位；
2. 用 `BM_CLICK` **真点击**（只有真点击才会触发 NSIS 的选中切换与兄弟单选钮互斥），不用 `BM_SETCHECK`；
3. 点击前后用 `BM_GETCHECK` **回读**两颗 radio 的状态并打印，硬证据：

```
[drive] MODE_CLICK all-users id=1201 before=0 after=1 cur_before=1 cur_after=0
[drive] MODE_SELECTED=all-users
[drive] done clicks=3 ticks=1 modeClicks=1 modeSelected=True
```

`before=0 after=1`（所有用户：未选 → 已选）、`cur_before=1 cur_after=0`（仅为我：已选 → 被互斥掉）—— 这一行同时证明**选中生效**与**互斥生效**。

顺带澄清一处容易误读的地方：**「安装选项」页的 `id=1201/1202` 与结束页的 `id=1201/1202` 不是同一对控件**（结束页这两个 ID 是 Static 文本「正在完成 ecclaw 安装向导」/「ecclaw 已安装在你的系统…」）。NSIS 各页独立复用控件 ID ⇒ 探针**必须按页 + 按类型识别**，不能只按 ID 全局认。

---

## 三、提权处置：为什么不点 UAC 同意框

机器级安装在 Windows 上本来要 UAC 弹窗。E14 的处置是**不弹**，理由与证据（全部盘上回读）：

| 项 | 值 |
|---|---|
| 本会话是否已提权 | `IS_ADMIN=True`（`WindowsPrincipal.IsInRole(Administrator)`） |
| 系统 UAC 开关 | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\EnableLUA = 0`（**系统级关闭 UAC**） |
| 本会话令牌完整性级别 | `whoami /groups` ⇒ `Mandatory Label\High Mandatory Level Label  S-1-16-12288` |
| 安装器实际写入位置 | `C:\Program Files\ecclaw` + `HKLM\...\Uninstall`（**写这两处本身就要求管理员权限**） |

⇒ 安装器子进程继承高完整性令牌 ⇒ 机器级安装**全程无 UAC 弹窗**、**不抢用户前台**（GUI 全程在私有虚拟桌面 `ecclaw-e14-machine`，铁律 15/18/19/21）。

**诚实点一条**：驱动自己打的 `SETUP_INTEGRITY` / `SESSION_INTEGRITY` 两个字段在**写出环节**被编码搞坏了 —— 落盘字节是 `e2 b5 93 e2 b4 b1 e3 98 b1 e3 84 ad e3 88 b2 e3 a0 b8 e7 bc 80`（U+1D53 U+2D31 …，UTF-8 存储），属「UTF-16 串被当单字节流再按 GBK 映射」一类的双重编码产物，**不是可读的 SID**。因此本轮**不引用**这两个字段，改用上表 `whoami` 实测 + 安装器写 `HKLM` / `C:\Program Files` 这两条硬证据判定「已提权」。（记为本轮工具坑 #4。）

---

## 四、装前状态与「先卸干净、再装机器级」

装前取证（`C:\Temp\ecclaw-verify\ec14-evidence-pre.log`）：

| 项 | 装前实测 |
|---|---|
| 机器级候选落点 | `C:\Program Files\ecclaw` = ABSENT · `D:\Program Files\ecclaw` = ABSENT · `C:\Program Files (x86)\ecclaw` = ABSENT |
| 用户级安装树 | `%LOCALAPPDATA%\Programs\ecclaw` = **26,378 文件 / 794,035,375 B** |
| HKLM / HKLM32 卸载项 | **无** |
| HKCU 卸载项 | `HKCU\...\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` · `ecclaw 0.2.0` · `UninstallString "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\Uninstall ecclaw.exe" /currentuser` |
| 开始菜单快捷方式 | 全用户 `C:\ProgramData\...\Programs\ecclaw.lnk` = **False**；用户级 `...\Start Menu\Programs\ecclaw.lnk` = **True**（2,319 B） |
| 桌面快捷方式 | 公共 `C:\Users\Public\Desktop\ecclaw.lnk` = **False**；用户桌面 `D:\Users\Duanyi\Desktop\ecclaw.lnk` = **True**（2,223 B） |
| `%APPDATA%\ecclaw` | **46,072 文件 / 5,421,756,931 B**（用户数据，**必须不被误删**） |
| `%LOCALAPPDATA%\ecclaw` | ABSENT |
| 运行中 ecclaw 进程 | **0** |

卸载（静默，**先卸干净再装机器级**）：

```
UNINSTALL_STARTED pid=952120
UNINSTALL_EXIT=0 elapsed=0.4s
UNINSTALL_WAIT FILES=26378 → 24046 → 20804 → 18187 → 15516 → 11985 → 9368 → 6268 → 3597 → 2041 → 571 → ABSENT
POST_UNINSTALL_TREE=ABSENT
POST_UNINSTALL_HKCU=（空）
```

⇒ 卸载器 **0.4 s 即返回**，实际删除由子进程完成 ⇒ **必须轮询到树稳定 / 变 ABSENT** 才可启动安装（E13 教训 2）。

**裁决**：① **先卸用户级再装机器级** —— 否则两套安装树 + 两套登记项并存，机器级分支无法干净取证；② **卸载与安装必须串行** —— E13 首轮把两者并发，安装器停在「正在安装」页、6 分钟零推进。

---

## 五、机器级安装实测（本轮主证据）

驱动与安装器（`C:\Temp\ecclaw-verify\ec14-machine-chain.log`）：

```
INST SETUP_STARTED pid=955264 desktop=ecclaw-e14-machine
INST DRIVER_STARTED pid=946308
INST DRIVER_EXIT=0 elapsed=121.6s
INST SETUP_EXIT=0
INST [drive] done clicks=3 ticks=1 modeClicks=1 modeSelected=True
INSTALL_CHAIN_ELAPSED=128s
CHAIN_DONE_TS=2026-12-24 16:50:39
CHAIN_EXIT=0
```

结束页取证（同一驱动日志）：「正在完成 ecclaw 安装向导」/「ecclaw 已安装在你的系统。单击 [完成(F)] 关闭此向导。」/「完成(&F)」+ 复选框「运行 ecclaw(&R)」。

装前 → 装后逐项对照（`ec14-evidence-post.log`）：

| 项 | 装前（用户级） | 装后（机器级） |
|---|---|---|
| 安装树 | `%LOCALAPPDATA%\Programs\ecclaw`（26,378 文件 / 794,035,375 B） | **`C:\Program Files\ecclaw`（26,378 文件 / 794,035,375 B）** |
| `ecclaw.exe` | 249,788,928 B | **249,788,928 B**（逐字节同值） |
| `Uninstall ecclaw.exe` | 177,980 B | **177,980 B** |
| HKLM 卸载项 | 无 | **`HKLM\...\Uninstall\792bbb91-13be-5072-9302-8df1c073129b`** · `ecclaw 0.2.0` · `UninstallString "C:\Program Files\ecclaw\Uninstall ecclaw.exe" /allusers` |
| HKCU 卸载项 | 有（`/currentuser`） | **无** |
| HKLM32 卸载项 | 无 | 无 |
| 开始菜单快捷方式 | 用户级 2,319 B | **全用户 `C:\ProgramData\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk` = True（1,873 B）**；用户级 = False |
| 桌面快捷方式 | 用户桌面 2,223 B | **公共 `C:\Users\Public\Desktop\ecclaw.lnk` = True（1,861 B）**；用户桌面 = False |
| `D:\Program Files\ecclaw` | 不存在 | **不存在** |
| `%APPDATA%\ecclaw` | 46,072 文件 / 5,421,756,931 B | 46,075 文件 / 5,421,755,846 B（**未被误删**；净增 3 个文件 / 净减 1,085 B 属应用自启动后的状态churn） |
| 运行中 ecclaw 进程 | 0 | **5 个，路径全部 `C:\Program Files\ecclaw\ecclaw.exe`** |

★ **一处必须更正的旧记载**：E11 报告写「程序文件目录被重定向到 D 盘」，于是 E12 / E13 报告里的机器级落点写作 `D:\Program Files\ecclaw`。本轮实测：注册表 `ProgramFiles` / `ProgramFilesDir` / `ProgramW6432Dir` **全部指向 `C:\Program Files`**；`C:\Program Files` 与 `D:\Program Files` **都是真实目录（非 junction，`linkType` 为空）**；NSIS 实际落点是 **`C:\Program Files\ecclaw`**，`D:\Program Files\ecclaw` 实测 **ABSENT**。⇒ **旧报告的「D 盘落点」记载不成立，以本轮实测为准**（本轮不改旧报告正文，只在此更正并在新章节登记）。

另注：安装器结束页的「运行 ecclaw(&R)」复选框**默认勾选** ⇒ 装完即自动拉起应用（本轮实测 **5 个进程**）。做验证前必须先全部收掉，否则 Electron 单实例锁会干扰冒烟与跑批。

---

## 六、装后验证（安装树 + 安装件引擎 OCR + 7 页签冒烟）

安装树校验（`ec11-installed-verify.mjs`，入参 = 机器级安装树）：

```json
{"install":"C:\\Program Files\\ecclaw","app":"C:\\Program Files\\ecclaw\\resources\\app","ok":true,"installedExe":true,
 "missing":[],"leaked":[],
 "ecommerce":{"files":252,"bytes":39032556},
 "ocrVendor":{"files":194,"bytes":38306417},
 "ocrRuntime":{"files":187,"bytes":36513134},
 "skills":["ecommerce-fact-guard","ecommerce-knowledge-base","ecommerce-link-planning","ecommerce-reporting",
           "ecommerce-video-studio","ecommerce-visual-studio","ecommerce-workflow"],
 "ocr":{"ok":true,"text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}}
```

- `ok:true` · `missing: []` · `leaked: []` · 7 个 `ecommerce-*` 技能包齐（另含 `canvas` 共 8 个技能目录）；
- ecommerce 252 文件 / 39,032,556 B、ocrVendor 194 / 38,306,417 B、ocrRuntime 187 / 36,513,134 B ⇒ **与 E12 用户级 / E13 克隆装后逐项等值**；
- **安装件引擎实跑 OCR 识别「空调密封圈」`exact:true` conf 61**（夹具 2,907 B）⇒ **第六方一致**（E5 仓库侧 / E8 包内 / E11 机器级 / E12 用户级 / E13 克隆装后 / **E14 机器级装后**）。

7 页签 CDP 冒烟（`ec11-installed-smoke.cjs`，私有虚拟桌面，端口 9401）：

- **25/25 全绿**（= **23 项 UI 断言 + 2 项环境断言**，与 E11 / E12 / E13 同口径）· `ok:true` · `distinct=7/7`；
- 面板长度序列 `[514, 434, 695, 862, 720, 492, 296]` ⇒ 与 E12 / E13 同档（E11 记 854 ⇒ **搜索推送面板长度的运行态漂移依旧**，断言仍全绿）。

## 七、电商族 8 套件跑批（机器级安装件）

`ECCLAW_APP_EXE='C:\Program Files\ecclaw\ecclaw.exe'` + `node tools/run-gui-suites.cjs phase193 phase194 phase195 phase196 phase197 phase198 phase199 phase200` ⇒ **首跑即全绿，0 个套件有红**：

| 套件 | PASS | FAIL | SKIP | 与 E13 有效终值对比 |
|---|---|---|---|---|
| `phase193-ecommerce-collect-ui-e2e.cjs` | 44 | 0 | 0 | 一致 |
| `phase194-ecommerce-linkplan-ui-e2e.cjs` | 34 | 0 | 0 | 一致 |
| `phase195-ecommerce-creative-ui-e2e.cjs` | 56 | 0 | 0 | 一致 |
| `phase196-ecommerce-videokb-ui-e2e.cjs` | **57** | 0 | 0 | 一致（**E13 首跑 55+2 红是时序 flake，本轮首跑直接 57/0**） |
| `phase197-ecommerce-searchpush-ui-e2e.cjs` | 63 | 0 | 0 | 一致 |
| `phase198-ecommerce-searchpush-automation-e2e.cjs` | 21 | 0 | 0 | 一致 |
| `phase199-ecommerce-reports-ui-e2e.cjs` | 34 | 0 | 0 | 一致 |
| `phase200-ecommerce-workflow-ui-e2e.cjs` | 20 | 0 | 0 | 一致 |
| **合计** | **329** | **0** | **0** | **与 E13 有效终值 329/0/0 逐套等值** |

跑批器自检四段也全绿：`ZERO: 0 个零断言套件` · `缺段: 0 个套件阶段未跑全` · `豁免: 0 个套件 rc≠0 但不计红` · `SKIP_HEAVY: 0 个套件 SKIP≥PASS`。

跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T08-57-22-275Z-851504`，日志 `C:\Temp\ecclaw-verify\ec14-suites.log`（含每套 `gui-*.log` 与 `gui-summary.txt`）。

⇒ **机器级安装件上的电商族功能与用户级安装件逐项等值**：把安装范围从「仅当前用户」放大到「所有用户」，**没有带来任何功能回归**。

---

## 八、用户环境复原（卸机器级 → 装回用户级 → 复核）

复原链 `C:\Temp\ecclaw-verify\ec14-restore.ps1` 在门禁复跑之后**串行**执行（17:05:34 起 → 17:08:43 收），**RESTORE exit=0**：

| 步骤 | 动作 | 结果 |
|---|---|---|
| STEP0 | 清点残留 ecclaw 进程 | `running_ecclaw=0` |
| STEP1 | 静默卸载机器级安装（`C:\Program Files\ecclaw\Uninstall ecclaw.exe /allusers /S`，pid=975424） | exit 0 → `machineTree=ABSENT` · `HKLM=False` · `HKCU=False`（轮询 44 s 等删除稳定） |
| STEP2 | 装回用户级（`setup.exe /currentuser /S`，pid=981352） | exit 0（17:06:28 → 17:07:54）→ `userTree=FILES=26378 BYTES=794035375` · `HKCU=True` · `HKLM=False` |
| STEP3 | 复原后取证 + 安装树校验 | evidence exit 0 / verify exit 0 → `ok:true` |

**复原后取证**（`C:\Temp\ecclaw-verify\ec14-evidence-restored.log`，`LABEL=RESTORED`，`TS=2026-12-24 17:08:14`，盘上回读）：

- `INSTALL_ROOT[C:\Program Files\ecclaw]=ABSENT` · `INSTALL_ROOT[D:\Program Files\ecclaw]=ABSENT` · `INSTALL_ROOT[C:\Program Files (x86)\ecclaw]=ABSENT` ⇒ **机器级落点已完全消失**；
- `USER_INSTALL_ROOT=FILES=26378 BYTES=794035375` ⇒ **用户级安装树已装回**，文件数 / 字节数与机器级安装期间**逐值等值**；
- `HKCU_UNINSTALL=HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\792bbb91-13be-5072-9302-8df1c073129b | ecclaw 0.2.0 | uninst="C:\Users\Duanyi\AppData\Local\Programs\ecclaw\Uninstall ecclaw.exe" /currentuser`；`HKLM_UNINSTALL=`（空）· `HKLM32_UNINSTALL=`（空）⇒ **登记项回到用户级**（GUID 与机器级安装时同值，只有 `UninstallString` 换回 `/currentuser`）；
- 快捷方式：`C:\ProgramData\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk=False` · `C:\Users\Public\Desktop\ecclaw.lnk=False`（**全用户两处已消失**）；`%APPDATA%\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk=True BYTES=2319` · `D:\Users\Duanyi\Desktop\ecclaw.lnk=True BYTES=2223`（**用户级两处已建回**，字节与 E13 装后同值）；
- `APPDATA_ROAMING=FILES=46075 BYTES=5421757128` ⇒ 用户数据**未被误删**（与机器级安装期间同值）· `APPDATA_LOCAL=ABSENT` · `RUNNING_ECCLAW=0` ⇒ **无残留进程**。

**复原后校验**（`C:\Temp\ecclaw-verify\ec14-verify-restored.json`）：`ok:true` · `installedExe:true` · `missing:[]` · `leaked:[]` · ecommerce **252 文件 / 39,032,556 B** · ocrVendor **194 / 38,306,417 B** · ocrRuntime **187 / 36,513,134 B** · 7 个 `ecommerce-*` 技能包齐 · **OCR「空调密封圈」`exact:true` / conf 61**（夹具 2,907 B）⇒ 与机器级安装期间的校验结果**逐字段等值**。

⇒ **用户机器已复原到本轮接手时的用户级安装状态**：机器级安装树 / HKLM 登记项 / 全用户快捷方式全部清除；用户级安装树 / HKCU 登记项 / 用户级开始菜单与桌面快捷方式 / 用户数据完好；复原后的安装件仍能实跑 OCR 并识别「空调密封圈」conf 61。

---

## 九、门禁复跑

门禁与用户环境复原在同一条链里**串行**执行（`C:\Temp\ecclaw-verify\ec14-gates-restore.ps1`，17:00:09 → 17:08:44），**先等装后验证链结束**（`WAIT validation chain end = True`）再起门禁 ⇒ 门禁跑批期间机器上没有并发的安装 / 卸载动作。

| 门禁 | 命令 | 终值 | 与 E8–E13 基线对比 |
|---|---|---|---|
| GATE1 | `node tools/ecommerce-selftest.cjs` | exit **0** · **PASS=1486 FAIL=0 WARN=3** | **逐项等值**（WARN 3 = E1 既有 `prompts:image-fact-identification` / `prompts:image-style-refresh-qc` / `prompts:ecommerce-video-director` 三条 `reconstructed_diff`） |
| GATE2 | `node tools/run-gui-suites-selftest.cjs` | exit **0** · **PASS 219 / FAIL 0**（自测结果「=== 全部通过」） | **逐项等值** |

**未重跑**：`tsc` / `electron-vite build` / L1 全量 122 套 —— 本轮**零 TS / 零 `src/` / 零 `electron/` 改动**，构建产物与 E8 收官基线一致（沿用 E13 口径，见 §十 第 5 条）。

日志：`C:\Temp\ecclaw-verify\ec14-gate-ecommerce.txt` · `C:\Temp\ecclaw-verify\ec14-gate-guiselftest.txt` · `C:\Temp\ecclaw-verify\ec14-gates-restore.log`（门禁 + 复原两段的完整台账，含每条 WARN 的原文）。

---

## 十、诚实清单

1. **机器级安装分支已取证**（本轮闭合 E11 §十一 / E12 §九③ / E13 §十二③）：落点 `C:\Program Files\ecclaw`、HKLM 登记项 `/allusers`、全用户开始菜单 + 公共桌面快捷方式、无 UAC 弹窗（UAC 系统级关闭 + 会话已提权）、装后功能与用户级**逐项等值**。
2. **旧报告的「D 盘落点」记载不成立**：E11/E12/E13 写的 `D:\Program Files\ecclaw` 与本轮实测（`C:\Program Files\ecclaw`）不符 ⇒ **以本报告为准**；旧报告正文**未改**（避免无授权地改历史批次记录）。
3. **提权证据里的两个字段本轮不作数**：驱动写出的 `SETUP_INTEGRITY` / `SESSION_INTEGRITY` 被编码搞坏（见 §三），本轮改用 `whoami` + 写 `HKLM`/`C:\Program Files` 两条硬证据。
4. **界面验收仍是 DOM 断言**，未做逐像素肉眼观感验收（沿用 E8–E13 口径）。
5. **L1 全量 122 套未在安装件上重跑**：本轮只对齐电商族 8 套（沿用 E13 口径）。
6. **未重新出包**：复用 E13 包 ⇒ **NSIS 出包字节不可复现**这条未验证项原样保留。
7. **「从 `origin` 克隆」仍未验证**（push 未获授权）。
8. **搜索推送面板长度运行态漂移**（E11 记 854、E12/E13/E14 记 720），断言全绿。
9. **phase196 本轮首跑直出 57 PASS / 0 FAIL**（E13 首跑的 2 红是时序 flake，E14 未复现，无需单独复跑）—— 详见 §七。
10. **未入库 / 未 push**：`origin/main` 仍 **ahead 5 / behind 0**（E11 `d1d25b2` · E12 `31275fe` · E12 回执 `63555d1` · E13 `a4c938e` · E13 回执 `57c49e5`），**push 从未获授权**。
11. **本轮零源码改动** —— `src/**` / `electron/**` / `resources/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` 全未动，宿主 MCP 工具数恒 **27**。
12. **本轮新增 / 改动仓库文件** = `docs/ecommerce-integration/ec-14-report.md`（新）· `docs/ecommerce-integration/ec-14-commit-manifest.md`（新）· `README.md`（§5.227 + L269 索引行）· `docs/relay/c46-gate-baseline.md`（§四十七）· `task.md`（第二百三十五阶段）；`handoff-ecclaw-ecommerce-e14-2026-12-24.md` gitignored **不入库**；**提交须逐文件点名**（禁 `git add -A` / `git add .`），**push 不在本轮授权内**。

---

## 十一、已验证 / 推断 / 未验证

### 已验证（盘上回读）

- NSIS 安装选项页存在两颗 radio（`id=1201` 所有用户 / `id=1202` 仅为我），`type=9`（`BS_AUTORADIOBUTTON`）；
- `BM_CLICK` 真点击后 `BM_GETCHECK` 回读：`before=0 after=1 cur_before=1 cur_after=0`，`modeSelected=True`；
- 机器级落点 = `C:\Program Files\ecclaw`（26,378 文件 / 794,035,375 B），`ecclaw.exe` 249,788,928 B；
- HKLM 卸载项带 `/allusers`、HKCU 卸载项消失；
- 全用户开始菜单 + 公共桌面快捷方式建出，用户级两处消失；
- 安装后应用可自动启动（5 个进程，路径全在机器级安装树）；
- 装后安装树校验 `ok:true`、7 个电商技能包齐、OCR「空调密封圈」conf 61；
- 7 页签冒烟 25/25 全绿、`distinct=7/7`；
- 电商族 8 套在**机器级安装件**上的跑批结果（见 §七）；
- 门禁复跑结果（见 §九）；
- 用户环境复原结果（见 §八）。

### 推断（未单独归因）

- `EnableLUA=0` ⇒ 任何进程都拿高完整性令牌 ⇒ 本轮「无 UAC 弹窗」既是事实也是该系统配置的必然结果（换一台开了 UAC 的机器仍会弹窗，本轮**未验证**开 UAC 场景）。
- `%APPDATA%\ecclaw` 字节数净减 1,085 B 属应用自启动后的状态 churn，未逐文件归因。

### 未验证

- 逐像素肉眼观感验收；L1 全量 122 套在安装件上的回归；NSIS 出包字节可复现；
- 从 `origin` 克隆；开启 UAC 的机器上的机器级安装体验；
- 多用户同时使用同一台机器的机器级安装场景（本轮只有单一用户）。

---

## 十二、证据绝对路径

| 证据 | 路径 |
|---|---|
| 安装链编排脚本 | `C:\Temp\ecclaw-verify\ec14-machine-chain.ps1` |
| 交互式安装驱动（radio 真点击） | `C:\Temp\ecclaw-verify\ec14-machine-install.ps1` |
| 装前 / 装后取证脚本 | `C:\Temp\ecclaw-verify\ec14-machine-evidence.ps1` |
| 装前取证 | `C:\Temp\ecclaw-verify\ec14-evidence-pre.log` |
| 装后取证 | `C:\Temp\ecclaw-verify\ec14-evidence-post.log` |
| 复原取证 | `C:\Temp\ecclaw-verify\ec14-evidence-restored.log` |
| 安装链总日志 | `C:\Temp\ecclaw-verify\ec14-machine-chain.log` |
| 驱动日志（含 radio 页控件属性） | `C:\Temp\ecclaw-verify\ec14-machine-driver.log` |
| 装后验证链脚本 / 日志 | `C:\Temp\ecclaw-verify\ec14-validate.ps1` · `ec14-validate.log` |
| 安装树校验输出（机器级） | `C:\Temp\ecclaw-verify\ec14-verify.json` |
| 7 页签冒烟输出 | `C:\Temp\ecclaw-verify\ec14-smoke.log` |
| 电商族 8 套跑批输出 | `C:\Temp\ecclaw-verify\ec14-suites.log` · `C:\Temp\ecclaw-verify\runs\<timestamp>\gui-summary.txt` |
| 门禁输出 | `C:\Temp\ecclaw-verify\ec14-gate-ecommerce.txt` · `ec14-gate-guiselftest.txt` |
| 复原脚本 / 日志 | `C:\Temp\ecclaw-verify\ec14-restore.ps1` · `ec14-restore.log` |
| 安装介质 | `F:\soft\00selfmade\ecclaw\release\e13-pack2\dist\ecclaw-0.2.0-setup.exe`（323,669,874 B） |

---

## 十三、本轮工具坑（留给下一棒）

1. **`Get-ChildItem -LiteralPath <已被删净的路径> -ErrorAction SilentlyContinue` 仍抛 .NET `Win32Exception`** —— `-ErrorAction SilentlyContinue` 压不住**路径解析期**异常 ⇒ 统计目录前必须先 `Test-Path`。（E13 坑 1，本轮沿用）
2. **卸载器 0.4 s 即返回，实际删除由子进程完成** ⇒ 卸载后必须轮询到「文件数 / 字节数连续 3 轮不变」或变 ABSENT 才可启动安装。（E13 坑 2，本轮沿用）
3. **`Start-Process -ArgumentList` 不给含空格路径加引号 ⇒ 参数被空格切开**。本轮第一次跑安装树校验时，`'C:\Program Files\ecclaw'` 被切成 `C:\Program` + `Files\ecclaw`，校验脚本对着 `C:\Program\resources\app` 找文件 ⇒ 报「16 个关键文件全缺」**假红**。修法：`-ArgumentList` 传**单个整串**并手工嵌引号（`'"' + $path + '"'`），或用 `&` 调用原生命令。本轮 E12 起复用的 `ec11-installed-verify.mjs` / `ec11-installed-smoke.cjs` **本身没有 bug**（`process.argv[2]` 原样取参），坏在调用方。
4. **C# 侧返回 UTF-16 字符串、在 PowerShell 里写出时会被双重编码**：本轮 `SETUP_INTEGRITY` / `SESSION_INTEGRITY` 落盘成 U+1D53 U+2D31 …（GBK 映射的 PUA 区），完全不可读 ⇒ **探针里凡要落盘的字符串一律走 ASCII**（SID、级别名），或改用 `whoami /groups` 这类系统自带出口。**结论：提权证据不要自己造。**
5. **NSIS 各页复用控件 ID**：安装选项页的 `id=1201/1202` 是 radio，结束页的 `id=1201/1202` 是 Static 文本 ⇒ 探针**必须按页 + 按控件类型**识别，不能按 ID 全局认。
6. **安装器结束页「运行 ecclaw」默认勾选** ⇒ 装完自动起 5 个进程；做 GUI 验证前必须先全部收掉，否则 Electron 单实例锁会让冒烟/跑批连到旧实例。
7. **`rm -- <路径>` 删除需「targets-only trash marker」；`Remove-Item` / `Remove-Item Env:` 被拦** ⇒ 清环境变量用 `$env:X=''`。（E13 坑 3/4，本轮沿用）
8. **切工作目录（`Set-Location`）后再写文件会被本机硬安全策略拦**（「write/delete targets cannot be verified safely after a command working directory change」）⇒ 跑仓内脚本用 `Start-Process -WorkingDirectory <repo>`，**不要改会话 cwd**。

---

## 十四、入库清单（E13 → E14 差分）

待入库面 = **5 个文件 / 5 条精确路径**：

| 状态 | 路径 | 说明 |
|---|---|---|
| 新增 | `docs/ecommerce-integration/ec-14-report.md` | 本报告 |
| 新增 | `docs/ecommerce-integration/ec-14-commit-manifest.md` | 逐文件入库清单（清单自身） |
| 修改 | `docs/relay/c46-gate-baseline.md` | 追加 §四十七（E14） |
| 修改 | `README.md` | 追加 §5.227 + 改 L269 索引行 |
| 修改 | `task.md` | 追加 第二百三十五阶段（E14） |

**不入库**（已在 `.gitignore`）：`release/`（含 `release\e13-pack2` 出包）· `handoff-*.md`（根目录交接卡）· `prompt-*.md`；`C:\Temp\ecclaw-verify\` 全部探针与日志在仓库外。

执行口径：按清单**精确路径**逐个 `git add -- <路径…>`；**禁** `git add -A` / `git add .` / 目录级 / 通配符点名；**push 需另行授权**。

---

## 十五、下一棒建议（E15 候选，按优先级）

1. **旧报告机器级落点记载更正**（E11/E12/E13 正文里的 `D:\Program Files\ecclaw`）：要么在这三份历史报告加一条勘误行，要么统一改为引用本报告 §五。属**历史文档面**改动，需用户点头。
2. **`.gitattributes` 收敛**（`* text=auto eol=lf`）：会改写 **1,728 个受控文件**的检出字节 ⇒ 配置面变更，**待用户裁决**（E13 起挂到现在）。
3. **`.npmrc` 入库**：让干净克隆不依赖用户级 pnpm store 命中，**待用户裁决**（会改变依赖安装行为）。
4. **L1 全量 122 套在安装件上重跑**：补齐 E13/E14 都挂着的覆盖面缺口（耗时最长）。
5. **开 UAC 机器上的机器级安装体验**：本轮在 `EnableLUA=0` 的机器上完成 ⇒ 该场景未验。
6. **多用户场景**：机器级安装的核心价值是「多用户共用」，本轮只有单一用户 ⇒ 未验。
7. **NSIS 出包字节可复现**：需固定时间戳源与 `SOURCE_DATE_EPOCH` 之类手段，属构建面改动。

---

> 本批次到此收口：机器级分支闭合，用户机器已复原为**用户级安装**（见 §八）。下一棒从 §十五 第 1 / 2 条开始即可。
