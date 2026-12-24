# 电商工具箱整合 · E12 批次报告（装机链路闭环）

> 本轮是**顺延批次 E12**：不新增任何产品功能，只把 E11 §八「未验证」里剩下的 4 项装机链路缺口逐项闭合 ——
> ① 用**安装件**跑仓内电商族 GUI 套件（装好的机器 vs 仓库侧两条证据对齐）② **静默卸载**实测 ③ **交互式安装**（快捷方式 / 结束页）④ **重装后二次证据**。
> 红线：不接 shaozhuangai.com 任何接口 / 账号 / 计费、零新增 npm 依赖、宿主 MCP 工具数恒 **27**、零新增 MCP server、GUI 全程在**私有虚拟桌面**跑（铁律 15 不抢前台）、探针只写 `C:\Temp\ecclaw-verify\`、打包产物留项目内 `release/`、禁 `git add -A` / `git add .`、**本轮已入库**（`31275fe`，见 §十四 回执）**/ 未 push**（push 未获授权）。
> 编制时间：2026-12-24。
> **〔E16 勘误 · 2026-12-24〕** 本报告 L80 / L165 / L282 / L301 把 E11 的机器级落点写成 `D:\Program Files\ecclaw`（并据此设计复核命令与结论），**该落点记载不成立** —— 真实机器级落点是 `C:\Program Files\ecclaw`（E14 实测，程序文件目录未被重定向）。L155 记「`D:\Program Files\ecclaw` 不存在」与本勘误**一致**，无需改动。**原正文一字未改**。依据：`docs/ecommerce-integration/ec-14-report.md` §五、`docs/ecommerce-integration/ec-16-gitattributes-convergence-report.md`。

---

## 一、背景与本批次范围

E11（瘦身安装包 + 真机装机验收 + 逐文件入库清单）已闭合，E11 报告 §八 自列的「未验证」清单共 5 项：

| E11 未验证项 | E12 处置 | 结果 |
|---|---|---|
| 用安装件跑全套 GUI 套件（L1） | §三 | ✅ 电商族 8 套（phase193–200）两轮对齐，329/0/0 × 2 |
| 卸载器实际卸载效果 | §四 | ✅ 安装树清空 + HKLM 卸载项移除 + appData 未被误删 |
| 交互式安装（快捷方式、结束页、卸载流程）全流程 | §五 | ✅ 快捷方式（开始菜单 + 桌面）+ 结束页取证 |
| 本轮改动入库后的「干净克隆 → 全新安装」链路 | §九① | ⏸️ **本轮做不了**（前提是入库，见 §九①） |
| 逐像素肉眼观感验收 | §九② | ⏸️ 未做（沿用 E8–E11 口径：DOM 断言） |

E12 的实际产出面 = **2 个工具文件改动** + **6 个文档/台账文件**；产品代码（`src/**` / `electron/**` / `resources/**`）**零改动**。

### 一处必须更正的事实

E11 交接文档 §四 的口径是「逐文件清单**待用户点名**」。**但 E11 最终已经入库**：

- 提交 **`d1d25b2`** `feat(ecommerce): 电商工具箱 E0-E11 全量入库（482 文件 / 7 批）`（父提交 `ee2607e`），**482 files changed, 78,471 insertions(+), 47 deletions(-)**；
- 用户点名「全部 7 批入库（仅 commit）」后执行；入库后 `git status --porcelain -uall` = **0 行**；
- **`origin/main` ahead 1 / behind 0 ⇒ 未 push**（push 从未获授权）。

所以「几百个文件待点名」的历史口径**已经过期**：E12 的待入库面只有 **6 个文件**（见 §八）。E11 的入库回执本身（台账 §四十四末节 + `task.md` 第二百三十二阶段末条）**在 `d1d25b2` 之后才写入**，因此至今仍表现为工作区里的未提交修改 —— 本轮一并收进 E12 的清单。

---

## 二、工具改动：让同一套仓内 GUI 套件跑在安装件上（2 个文件）

E11 的遗留项是「用安装件跑全套 GUI 套件」，但仓内沙箱启动器**写死**仓内 `node_modules\electron\dist\electron.exe`，没有「换成一个外部 app exe」的口子。E12 加了这个口子，改动只有 2 个文件、**共 16 行新增**：

### 2.1 `tools/start-sandbox-electron.ps1`（+11 行）

新增**可选第 5 参** `$exeOverride`（外部 app exe）：给了就用它启动，并把 `$root`（cwd）切到该 exe 所在目录；**不给 ⇒ 行为与从前逐字一致**（仍起仓内 `electron.exe`）。

```
+$exeOverride = if ($args.Count -ge 5) { $args[4] } else { '' }
 $root = Split-Path -Parent $PSScriptRoot
 $exe = Join-Path $root 'node_modules\electron\dist\electron.exe'
+if ($exeOverride) {
+  if (-not (Test-Path -LiteralPath $exeOverride)) { throw "exe override not found: $exeOverride" }
+  $exe = $exeOverride
+  $root = Split-Path -Parent $exeOverride
+}
```

盘上回读：**5,857 B**，sha256 前 16 位 `6DC75F1DE38C88AD`，**LF**（crlf=0 / lf=91）。该文件**既有 BOM、既有中文注释**（本轮新增的 11 行是**纯 ASCII**，未改动文件既有编码与 BOM 状态 —— git diff 首行未变即可证 BOM 是历史既有）。

### 2.2 `tools/lib/launch-sandbox-instance.cjs`（+5 行）

新增 `const exePath = opts.exePath || process.env.ECCLAW_APP_EXE || ''`，非空时把 exe 追加为 PS1 的第 5 参。

```
+  const exePath = opts.exePath || process.env.ECCLAW_APP_EXE || ''
   const args = [ '-ExecutionPolicy', 'Bypass', ... , userDataDir ]
+  if (exePath) args.push(exePath)
```

盘上回读：**21,901 B**，sha256 前 16 位 `E46C562A8A66B523`，**LF**（crlf=0 / lf=508）。

**为什么用环境变量而不是改套件**：8 个套件都不许自己 spawn electron（铁律 19/20/21），套件统一走 `tools/lib/launch-sandbox-instance.cjs`（铁律 21）。把「换 exe」做成**启动层的可选参数 + 环境变量**，套件源码**一行未动** ⇒ 仓库侧 / 安装件侧跑的是**同一份套件代码**，两条证据可比。

---

## 三、证据一：安装件跑电商族 GUI 套件（两轮对齐）

### 3.1 口径

同一批 8 个电商族套件（`tools/suites/phase193-…` … `phase200-…`，跑批器 `SELF` 表已登记），连跑两轮，**只差一个环境变量**：

- **RUN A（仓内基线）**：不设 `ECCLAW_APP_EXE` ⇒ 起仓内 `node_modules\electron\dist\electron.exe`；
- **RUN B（安装件）**：`$env:ECCLAW_APP_EXE='D:\Program Files\ecclaw\ecclaw.exe'` ⇒ 起 E11 装好的**安装件**（机器级路径）。

两轮都由 `node tools/run-gui-suites.cjs` 串行执行（跑批器有互斥锁 `C:/Temp/ecclaw-verify/gui-runner.lock`，两轮必须串行 —— 已满足）。

### 3.2 实测（逐套数字）

| 套件 | RUN A 仓内 | RUN B 安装件 | 一致 |
|---|---|---|---|
| phase193-ecommerce-collect-ui-e2e | PASS=44 FAIL=0 SKIP=0 | PASS=44 FAIL=0 SKIP=0 | ✅ |
| phase194-ecommerce-linkplan-ui-e2e | PASS=34 FAIL=0 SKIP=0 | PASS=34 FAIL=0 SKIP=0 | ✅ |
| phase195-ecommerce-creative-ui-e2e | PASS=56 FAIL=0 SKIP=0 | PASS=56 FAIL=0 SKIP=0 | ✅ |
| phase196-ecommerce-videokb-ui-e2e | PASS=57 FAIL=0 SKIP=0 | PASS=57 FAIL=0 SKIP=0 | ✅ |
| phase197-ecommerce-searchpush-ui-e2e | PASS=63 FAIL=0 SKIP=0 | PASS=63 FAIL=0 SKIP=0 | ✅ |
| phase198-ecommerce-searchpush-automation-e2e | PASS=21 FAIL=0 SKIP=0 | PASS=21 FAIL=0 SKIP=0 | ✅ |
| phase199-ecommerce-reports-ui-e2e | PASS=34 FAIL=0 SKIP=0 | PASS=34 FAIL=0 SKIP=0 | ✅ |
| phase200-ecommerce-workflow-ui-e2e | PASS=20 FAIL=0 SKIP=0 | PASS=20 FAIL=0 SKIP=0 | ✅ |
| **合计** | **329 PASS / 0 FAIL / 0 SKIP** | **329 PASS / 0 FAIL / 0 SKIP** | ✅ |

健康度检查两轮同样全 0：零断言套件 **0** · 缺段（阶段未跑全）**0** · 豁免（rc≠0 但不计红）**0** · SKIP_HEAVY **0** —— **0 个套件有红**。

跑批器终值：**`EC12_GUI_DONE repo=0 installed=0`**（两轮退出码均 0）。

- RUN A 跑批目录：`C:\Temp\ecclaw-verify\runs\2026-12-24T05-38-41-771Z-545332`
- RUN B 跑批目录：`C:\Temp\ecclaw-verify\runs\2026-12-24T05-43-44-645Z-560716`
- 日志：`C:\Temp\ecclaw-verify\ec12-gui-repo.log` · `C:\Temp\ecclaw-verify\ec12-gui-installed.log`

### 3.3 结论

**同一套套件代码，装好的机器与仓库侧跑出逐套完全相同的断言数与 0 红** ⇒ 电商族 E0–E10 的全部界面能力在**安装件**上同样成立（不是只在仓库里成立）。这条同时把 E11 §八 第 3 项「未用安装件跑全套 GUI 套件」闭合。

---

## 四、证据二：静默卸载实测

探针：`C:\Temp\ecclaw-verify\ec12-uninstall.ps1`（6,579 B，私有虚拟桌面，不抢前台）。

口径：跑 `Uninstall ecclaw.exe /S`（裸路径传 `lpApplicationName`，E11 已证**带引号会 ERROR_INVALID_NAME 123**）⇒ 等外层进程退出 ⇒ 轮询安装树直到稳定 ⇒ 前后快照对比。

### 4.1 实测

| 项 | 卸载前 | 卸载后 | 判定 |
|---|---|---|---|
| 安装树文件数 | 26,378 | **0** | ✅ 清空 |
| 安装树字节 | 794,003,153 | **0** | ✅ 清空 |
| 安装树目录 | 存在 | **不存在**（`POST_INSTALL_DIR_EXISTS=False`） | ✅ |
| 卸载登记项 | HKLM `\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` \| `ecclaw 0.2.0` \| `0.2.0` | **空**（HKLM / HKCU 两侧都无） | ✅ 已移除 |
| `%APPDATA%\ecclaw` | 46,073 文件 / 5,425,631,218 B | **46,073 文件 / 5,425,631,218 B** | ✅ **未被误删** |
| `%LOCALAPPDATA%\ecclaw` | 不存在 | 不存在 | ✅ 未产生 |

过程量：`UNINSTALL_PROC_STARTED pid=576232 desktop=ecclaw-e12-uninst` ⇒ `UNINSTALL_OUTER_EXIT=0 elapsed=0.4s` ⇒ `UNINSTALL_PROBE_EXIT=0`。

### 4.2 结论

**卸载干净**：安装树清零、卸载登记项移除；**用户数据（appData 5.4 GB）原样保留** —— 这是装机链路里最容易被忽略的一条（卸载器不得连带删用户数据）。E11 §八 第 4 项「卸载器实际卸载效果」闭合。

---

## 五、证据三：交互式安装（快捷方式 / 结束页）

探针：`C:\Temp\ecclaw-verify\ec12-interactive-install.ps1`（10,842 B）。

口径：在**私有虚拟桌面**上启动 `setup.exe`（**不带 `/S`** ⇒ 出真实 MUI 向导），再在**同一桌面**起一个自写的 C# P/Invoke 驱动子进程，枚举安装器窗口 → **勾选所有 checkbox / radio**（覆盖「为所有用户安装」与快捷方式选项）→ 点 **control id = 1** 的 NSIS 下一步 / 安装 / 完成按钮（与界面语言无关）。驱动用 `SendMessageTimeout`（2 s 超时）⇒ **超时 = 安装正在跑**，不是点击失败。

### 5.1 实测

| 项 | 实测 |
|---|---|
| 安装器 | `SETUP_STARTED pid=550156 desktop=ecclaw-e12-inst` ⇒ **`SETUP_EXIT=0`** |
| 驱动 | `DRIVER_STARTED pid=580960` ⇒ `DRIVER_EXIT=0 elapsed=104.3s`；**clicks=3 / ticks=1**（勾了 id=1008） |
| 安装页文案 | 「正在安装」·「ecclaw 正在安装，请等候。」 |
| **结束页文案** | 「安装完成」·「安装程序已成功地运行完成。」·「ecclaw 已安装在你的系统。」+ **`完成(&F)`** 按钮（control id=1） |
| **落地路径** | `C:\Users\Duanyi\AppData\Local\Programs\ecclaw`（**用户级**）= **26,378 文件 / 794,003,153 B** |
| 主程序 | `ecclaw.exe` **249,788,928 B** · `Uninstall ecclaw.exe` **178,002 B** |
| **开始菜单快捷方式** | `C:\Users\Duanyi\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk`（**2,319 B**）→ TARGET `C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe` |
| **桌面快捷方式** | `D:\Users\Duanyi\Desktop\ecclaw.lnk`（**2,223 B**）→ 同一 TARGET |
| 机器级位置 | `C:\ProgramData\Microsoft\Windows\Start Menu\Programs`（0 个 `ecclaw*.lnk`）· `C:\Users\Public\Desktop`（0 个）· `D:\Program Files\ecclaw`（**不存在**） |
| 卸载登记项 | **HKCU** `792bbb91-13be-5072-9302-8df1c073129b` \| `ecclaw 0.2.0` \| `0.2.0` · UninstallString `"C:\Users\Duanyi\AppData\Local\Programs\ecclaw\Uninstall ecclaw.exe" /currentuser` · EstimatedSize 775,115 KB |

日志：`C:\Temp\ecclaw-verify\ec12-installer-driver.log` · `C:\Temp\ecclaw-verify\ec12-interactive-install.log`。

### 5.2 结论（并更正 E11 的口径）

1. **快捷方式缺口闭合**：开始菜单 + 桌面**两处都建出来了**。E11 §七①「静默安装未建快捷方式」的正确口径是「**`/S` 静默路径跳过 MUI 结束页**」，不是安装器缺陷 —— 交互式路径下快捷方式正常。
2. **结束页缺口闭合**：结束页文案与「完成」按钮**均被取证**。
3. **本机桌面路径是 `D:\Users\Duanyi\Desktop`**（注册表 `User Shell Folders\Desktop`），不是 `C:\Users\Duanyi\Desktop` —— 只查 C 盘会**误判成「没建桌面快捷方式」**（E11 踩过这个坑，本轮先查注册表再查盘）。
4. **交互式装的是用户级，不是机器级**：落地 `%LOCALAPPDATA%\Programs\ecclaw`，卸载项写 **HKCU**（UninstallString 带 `/currentuser`），与 E11 的 `/S` 静默机器级装（`D:\Program Files\ecclaw` + HKLM）**不同**。两条路径**文件数 / 字节数逐项相同**（26,378 / 794,003,153）⇒ 载荷一致，差别只在落点与登记位置。

---

## 六、证据四：重装后二次证据

复用 E11 的两个探针，入参换成**本轮交互式装出来的用户级安装树** `C:\Users\Duanyi\AppData\Local\Programs\ecclaw`。

### 6.1 安装树校验 + **安装件引擎**实跑 OCR

```
{"install":"…\\AppData\\Local\\Programs\\ecclaw","ok":true,"installedExe":true,
 "missing":[],"leaked":[],
 "ecommerce":{"files":252,"bytes":38999584},
 "ocrVendor":{"files":194,"bytes":38286475},
 "ocrRuntime":{"files":187,"bytes":36494866},
 "skills":["ecommerce-fact-guard","ecommerce-knowledge-base","ecommerce-link-planning",
           "ecommerce-reporting","ecommerce-video-studio","ecommerce-visual-studio","ecommerce-workflow"],
 "ocr":{"ok":true,"text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}}
```

`VERIFY_EXIT=0`。**与 E11 逐项等值**：`ok:true` · `missing: []`（18 条关键文件全在位）· `leaked: []`（4 个被瘦身的渲染层资产确实不在安装树）· `ecommerce` 252 文件 / 38,999,584 B · `ocrVendor` 194 / 38,286,475 B · `ocrRuntime` 187 / 36,494,866 B · **7 个 `ecommerce-*` 内置技能包齐** · **OCR 识别「空调密封圈」`exact:true` / conf 61**（夹具 `tools/fixtures/ecommerce/e5-ocr-fixture.png` 2,907 B）。

### 6.2 7 页签 CDP 冒烟（**23/23 全绿**）

`node C:\Temp\ecclaw-verify\ec11-installed-smoke.cjs "C:\Users\Duanyi\AppData\Local\Programs\ecclaw" 9371` ⇒ `ok:true`，**23 项断言全绿**，`SMOKE_EXIT=0`：安装件沙箱实例已启动（虚拟桌面，不抢前台）· CDP 目标就绪（`file:///C:/Users/Duanyi/AppData/Local/Programs/ecclaw/resources/app/out/renderer/index.html…`）· 活动栏出现「电商」入口 → 点击 → 进入电商工具箱视图 → 7 个页签齐全 → 逐页签「点击 + 期望面板真的出现 + 内容非空 + 关键页签含预期标识」· **7 个面板内容互不相同 `distinct=7/7`**。

面板长度 `[514, 434, 695, 862, 720, 492, 296]`。

日志：`C:\Temp\ecclaw-verify\ec12-reinstall-evidence.log`。

---

## 七、门禁复跑（与 E8–E11 基线逐项等值）

| 门禁 | 本轮实测 | 基线 | 判定 |
|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3** | E8 / E10 / E11 同值 | ✅ 等值 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） | E8–E11 同值 | ✅ 等值 |
| 电商族 GUI 套件（RUN A 仓内） | **329 PASS / 0 FAIL / 0 SKIP** | 本轮新增口径 | ✅ 0 红 |
| 电商族 GUI 套件（RUN B 安装件） | **329 PASS / 0 FAIL / 0 SKIP** | 与 RUN A 逐套一致 | ✅ 0 红 |

WARN 3 条仍是 E1 既有 `prompts:*reconstructed_diff`，非本轮引入。

**未重跑** `tsc` / `electron-vite build` / L1 全量（122 套）：本轮**零 TS、零 `src/`、零 `electron/` 改动**（只动 `tools/` 下 2 个脚本 + 文档），构建产物与 E8 收官基线一致；L1 全量沿用 E8 基线。

---

## 八、入库清单（E11 → E12 差分）

`docs/ecommerce-integration/ec-12-commit-manifest.md`（**新**，逐文件清单，**本文件自身不入清单**）。

生成器 `C:\Temp\ecclaw-verify\ec12-make-manifest.cjs`（**13,244 B** / sha256 前 16 `88C72C93FC94910D`，探针不入库）：以 `git status --porcelain -uall -z`（**零通配符**）取盘上真实状态，逐行 `状态 ⇥ 路径 ⇥ 字节 ⇥ sha256 前 16 位`，再与 E11 清单逐行差分，产出 **Δ vs E11**（**5 类**：新增 / 内容变（E11 清单内）/ 清单快照漂移 / 内容变（E11 清单未收录）/ 消失，外加「未变」计数与逐条），沿用 7 批分类（实际命中 3 批）。

**差分口径（重要，两处坑都踩过）**：① E11 的 481 个文件已随 `d1d25b2` 入库 ⇒ 它们**不在 `git status` 里**；因此「消失」**不能**按「不在 git status」判定，必须按**盘上实体**判定 —— 首版生成器按前者判，**误报「消失 454」**，已修正。② 「E11 清单记录 ≠ 当前盘上内容」也**不等于**「本轮改过」：还要比对 `HEAD`，若盘上内容 == `HEAD` 则归入 **清单快照漂移**（E11 清单生成于该文件最终入库之前，非 E12 改动）。

修正后实测 Δ：**新增 1 / 内容变（E11 清单内）3 / 清单快照漂移 1 / 内容变（E11 清单未收录的已跟踪）2 / 消失 0 / 未变 477 = 481**（481 = E11 清单条数，恒等式可复算）。

**待入库面 = 6 个文件**（不再是 E11 的 482）；**完整入库面 = 7 条路径 = 这 6 条 + 清单文件自身**（`docs/ecommerce-integration/ec-12-commit-manifest.md`）：

| 批 | 文件 | 性质 |
|---|---|---|
| 5 | `tools/start-sandbox-electron.ps1` | 改（+11 行，exe 覆盖口） |
| 5 | `tools/lib/launch-sandbox-instance.cjs` | 改（+5 行，exe 透传） |
| 6 | `docs/ecommerce-integration/ec-12-report.md` | **新**（本报告） |
| 6 | `docs/relay/c46-gate-baseline.md` | 改（E11 入库回执 + **§四十五** E12） |
| 7 | `README.md` | 改（**§5.225** + L269 索引行） |
| 7 | `task.md` | 改（E11 入库回执 + **第二百三十三阶段**） |

不入库：仓库根 `handoff-*.md`（gitignore）· `prompt-*.md` · `release/` · `reports/`。

执行口径：按**精确路径**逐个 `git add -- <路径…>`；**禁** `git add -A` / `git add .` / 目录级点名。**push 需另行授权**（当前 `origin/main` ahead 1 / behind 0）。

---

## 九、诚实清单

① **「干净克隆 → 全新安装」链路本轮做不了** —— 它的前提是文件已入库；未入库则克隆出来不含电商整合。E12 只能做「同机卸载 → 重装」（§四 → §五 → §六），已在 §八 如实标注。
② **界面验收口径仍是 DOM 断言**（面板出现 / 非空 / 关键标识 / 互不相同），**未做逐像素肉眼观感验收**。
③ **交互式安装本轮走的是「用户级」分支**（驱动只勾到 1 个复选框）⇒ **「为所有用户安装」勾选后的机器级行为未取证**；但 §五 已证两条路径的**载荷逐字节一致**，机器级落点另有 E11 的 `/S` 实测为证。
④ **面板长度有一处差异**：searchpush 页签面板由 E11 的 **854** 变 **720**（其余 6 个逐项相同），23 项断言仍全绿。推断与该面板渲染的本地状态有关，**未单独归因**。
⑤ **L1 全量 122 套未重跑**（沿用 E8 收官基线），本轮只重跑了电商族 8 套 × 2 轮。
⑥ **`tools/start-sandbox-electron.ps1` 既有 BOM + 既有中文注释**（历史遗留，非本轮引入）；本轮新增的 11 行是**纯 ASCII**，未改动文件既有编码。
⑦ **已入库**（`31275fe`，**7 files changed, 605 insertions(+), 6 deletions(-)**）/ **未 push**（未获授权）—— 逐文件清单见 `docs/ecommerce-integration/ec-12-commit-manifest.md`，**入库回执见 §十四**。
⑧ **`ECCLAW_APP_EXE` 是进程级环境变量**：用 `Remove-Item Env:` 清理会被本机硬安全策略拦截，需**置空字符串**复位（E11 已记录）。
⑨ **界面逐像素观感 / 安装器向导的视觉确认仍未做** —— 驱动是「按 control id 盲操作」，不看截图。

---

## 十、已验证 / 推断 / 未验证

**已验证（盘上实测，有日志或可复算）**
- 安装件跑电商族 GUI 套件：RUN A / RUN B **各 329 PASS / 0 FAIL / 0 SKIP**，逐套数字相同，`EC12_GUI_DONE repo=0 installed=0`。
- 静默卸载：安装树 26,378 → **0 文件 / 0 字节 / 目录不存在**；HKLM 卸载项 **消失**；`%APPDATA%\ecclaw` **46,073 文件 / 5,425,631,218 B 原样保留**。
- 交互式安装：安装器 **exit 0**；落地 `%LOCALAPPDATA%\Programs\ecclaw`（26,378 文件 / 794,003,153 B）；**开始菜单快捷方式 2,319 B** + **桌面快捷方式 2,223 B**（TARGET 均指向安装件的 `ecclaw.exe`）；**结束页文案与「完成」按钮被取证**；卸载项转 **HKCU**（`/currentuser`）。
- 重装后二次证据：安装树校验 **`ok:true`**（`missing: []` / `leaked: []` / 7 技能包齐）；**安装件引擎 OCR 识别「空调密封圈」`exact:true` / conf 61**；**7 页签 CDP 冒烟 23/23 全绿**，`distinct=7/7`。
- 门禁无回归：电商自测 **1486/0/3**、GUI 套件自测 **219/0**。
- 零新增 npm 依赖、零新增 MCP server、未接少壮官网。

**推断（由实测推导，未单独复验）**
- 交互式与静默两条路径**载荷一致**（同文件数同字节数）⇒ 差别只在落点与登记位置（HKLM vs HKCU），推断由 NSIS 的 per-user / per-machine 分支造成（未做逐条归因实验）。
- searchpush 面板长度 854 → 720，推断与本地状态残留有关（未单独复验）。

**未验证**
- 逐像素肉眼观感验收；安装器向导的**视觉**确认。
- 「为所有用户安装」勾选后的机器级交互式行为。
- 「干净克隆 → 全新安装」链路（前提是入库）。
- L1 全量 122 套（沿用 E8 基线）。
- 安装件跑**非电商族**的其余 114 套（L1 全量）—— 本轮只对齐了电商族 8 套。

---

## 十一、证据绝对路径

- 安装包：`F:\soft\00selfmade\ecclaw\release\dist\ecclaw-0.2.0-setup.exe`（323,668,460 B，sha256 `DD2C6E1D6E9092D4…`）
- 免安装目录：`F:\soft\00selfmade\ecclaw\release\dist\win-unpacked\`
- 本轮安装树（**用户级**）：`C:\Users\Duanyi\AppData\Local\Programs\ecclaw\`（26,378 文件 / 794,003,153 B）
- E11 旧安装树（**机器级**，已被 §四卸载）：`D:\Program Files\ecclaw\`
- 快捷方式：`C:\Users\Duanyi\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk` · `D:\Users\Duanyi\Desktop\ecclaw.lnk`
- GUI 跑批目录：`C:\Temp\ecclaw-verify\runs\2026-12-24T05-38-41-771Z-545332`（RUN A）· `C:\Temp\ecclaw-verify\runs\2026-12-24T05-43-44-645Z-560716`（RUN B）
- GUI 日志：`C:\Temp\ecclaw-verify\ec12-gui-repo.log` · `C:\Temp\ecclaw-verify\ec12-gui-installed.log`
- 卸载日志：`C:\Temp\ecclaw-verify\ec12-uninstall.log`
- 交互式安装日志：`C:\Temp\ecclaw-verify\ec12-interactive-install.log` · `C:\Temp\ecclaw-verify\ec12-installer-driver.log`
- 重装证据：`C:\Temp\ecclaw-verify\ec12-reinstall-evidence.log`
- 探针：`C:\Temp\ecclaw-verify\ec12-uninstall.ps1` · `ec12-interactive-install.ps1` · `ec12-make-manifest.cjs` · `ec11-installed-verify.mjs` · `ec11-installed-smoke.cjs`
- 夹具：`F:\soft\00selfmade\ecclaw\tools\fixtures\ecommerce\e5-ocr-fixture.png`（2,907 B，识别「空调密封圈」conf 61）
- 本报告：`F:\soft\00selfmade\ecclaw\docs\ecommerce-integration\ec-12-report.md`
- 入库清单：`F:\soft\00selfmade\ecclaw\docs\ecommerce-integration\ec-12-commit-manifest.md`
- 台账：`F:\soft\00selfmade\ecclaw\docs\relay\c46-gate-baseline.md` §四十五 · `F:\soft\00selfmade\ecclaw\task.md` 第二百三十三阶段
- 交接：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-ecommerce-e12-2026-12-24.md`（仓库根，gitignored 不入库）

---

## 十二、本轮工具坑（留给下一棒）

1. **桌面目录被重定向到 D 盘**：注册表 `HKCU\…\Explorer\User Shell Folders\Desktop` = `D:\Users\Duanyi\Desktop`。**查桌面快捷方式必须先读注册表**，只查 `C:\Users\<user>\Desktop` 会误判成「没建」。
2. **`/S` 与交互式装出的是两个不同的安装形态**：`/S` → 机器级 `D:\Program Files\ecclaw` + HKLM；交互式（不勾「为所有用户」）→ 用户级 `%LOCALAPPDATA%\Programs\ecclaw` + HKCU（UninstallString 带 `/currentuser`）。**查安装结果要同时看「exe 位置 + 卸载项位置 + 快捷方式位置」三处**。
3. **NSIS 下一步按钮按 control id = 1 识别**（与界面语言无关）；结束页的「完成」按钮同样是 id=1，但**此时已被前面的安装页点击拖过**，用 `SendMessageTimeout` 2 s 超时区分「安装正在跑」与「点击失败」是必须的。
4. **驱动只勾到 1 个复选框**（id=1008）⇒ 桌面快捷方式由 NSIS 默认创建、开始菜单由 NSIS 默认创建；**别把「只勾了 1 个」当成「其余选项没生效」**。
5. **启动器加「外部 exe」参数时要保证默认路径逐字不变**：`if ($args.Count -ge 5)` 判空 + 不给 ⇒ 行为不变，否则所有既有套件的启动路径都会被改写。
6. **GUI 套件日志带 ANSI 颜色码**：过滤日志要用宽松匹配（先 `-replace "\e\[[0-9;]*m"` 再匹配 `PASS=`）。
7. **`git status --porcelain -uall` 的行数别和「清单里列了多少文件」混为一谈**：E11 入库后工作区只剩 4 行（其中 2 行是 E11 入库回执的尾款），E12 的待入库面因此只有 6 个文件 —— 历史口径「几百个文件待点名」已过期。
8. **清环境变量不要用 `Remove-Item Env:`**（被本机硬安全策略拦截），**置空字符串**即可。
9. **打包 ~7.5 min / 装机 ~213 s / 交互式安装 ~104 s** 都是长任务，必须后台跑并等完成通知。

---

## 十三、下一棒建议

1. **用户逐文件点名** → 按 `ec-12-commit-manifest.md` 的 **6 个精确路径**逐个 `git add -- <路径…>` → commit（**push 需另行授权**）。
2. 入库后做**干净克隆验证**：`git clone` 到临时目录 → `pnpm install --prod` → 打包 → 安装 → 跑 OCR 与 7 页签冒烟，验证「不依赖本机残留状态」—— 这是 E11 §十一第 2 项、E12 §九① 的唯一出路。
3. **授权 push**（当前 `origin/main` ahead 1）：把 E11 + E12 两批一起推到远端。
4. 可选：把交互式安装的「为所有用户」分支也驱动一次，补齐机器级交互式行为的取证。
5. 可选：用安装件跑 **L1 全量 122 套**（而非只电商族 8 套），把「装好的机器」的覆盖面拉到与仓库侧同宽。

---

## 十四、入库回执（2026-12-24）

用户点名「**全部 7 个入库，暂不 push**」后已提交：

- commit **`31275fe`**（`31275fe5bf85652b9707579f69d7413f2064bfbc`），message `feat(ecommerce): E12 装机链路闭环（安装件跑电商族套件 / 静默卸载 / 交互式安装 / 重装复验）`
- **7 files changed, 605 insertions(+), 6 deletions(-)**（新增 2 文件：`docs/ecommerce-integration/ec-12-report.md` · `docs/ecommerce-integration/ec-12-commit-manifest.md`）；入库后 `git status --porcelain -uall` = **0 行**
- `git ls-files --eol` 7 个文件全 **i/lf**（工作区 w/lf）；**`origin/main` ahead 2 / behind 0 ⇒ 未 push**（push 未获授权；E11 的 `d1d25b2` 同样未 push）
- 入库口径：`git add -- <7 条精确路径>` 一次点名 → `git diff --cached --name-only` 与清单**逐条核对（缺 0 / 多 0）** → commit；**未用** `git add -A` / `git add .` / 目录级点名

⇒ §八「待入库面 = 6 个文件 / 完整入库面 = 7 条路径」的**待办状态已消解**；§十一 第 1 项已完成，**第 3 项（授权 push）仍未做**。
`ec-12-commit-manifest.md` 的字节 / sha 指纹对应 **commit `31275fe`** 的内容；本回执只追加文档段落，清单**不改**（它是入库前的待点名快照），核对以 `git show --stat` 为准。
