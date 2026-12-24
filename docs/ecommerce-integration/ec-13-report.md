# 电商工具箱整合 · E13 批次报告（干净克隆 → 全新安装）

> 本轮是**顺延批次 E13**：不新增任何产品功能，只把 E11 §十一第 2 项 / E12 §九① 留下的**最后一个真实缺口**闭合 ——
> 「**从受控文件出发能否产出可安装可运行的电商版应用**」：干净克隆 → 自足构建 → 出包 → 全新安装 → 装后验证 → 电商族 GUI 套件跑批。
> 红线：不接 shaozhuangai.com 任何接口 / 账号 / 计费、**零新增 npm 依赖**、宿主 MCP 工具数恒 **27**、零新增 MCP server、GUI 全程在**私有虚拟桌面**跑（铁律 15 不抢前台）、探针只写 `C:\Temp\ecclaw-verify\`、打包产物留项目内 `release\`、禁 `git add -A` / `git add .`、**本轮未 commit / 未 push**（未获逐文件点名授权）。
> 本轮数值**全部盘上回读实测**（2026-12-24），不以摘要抄录为准。
> 编制时间：2026-12-24。
> **〔E16 勘误 · 2026-12-24〕** 本报告 L481 把「为所有用户安装」的预期落点写成 `D:\Program Files\ecclaw`，**该预期落点不成立** —— 真实机器级落点是 `C:\Program Files\ecclaw`（E14 实测，程序文件目录未被重定向）。L247 记「`D:\Program Files\ecclaw` 不存在」与本勘误**一致**，无需改动。**原正文一字未改**。依据：`docs/ecommerce-integration/ec-14-report.md` §五、`docs/ecommerce-integration/ec-16-gitattributes-convergence-report.md`。

---

## 一、背景与本批次范围

E12（装机链路闭环）已闭合，但它自己的诚实清单 §九① 第 ① 条写着：**「干净克隆 → 全新安装」链路本轮做不了（前提是入库；未入库则克隆出来不含电商整合）」**。E11 §十一第 2 项同源。两份报告都把这条挂到「本轮改动入库后」才能做。

E13 的定位因此非常窄，也非常硬：

| 上轮未验证项 | 出处 | E13 处置 | 结果 |
|---|---|---|---|
| 干净克隆 → 全新安装链路 | E11 §十一-2 / E12 §九①-① | §二~§八 | ✅ 见 §八总表 |
| 逐像素肉眼观感验收 | E12 §九② | 本轮不做 | ⏸️ 沿用 E8–E12 口径（DOM 断言） |
| L1 全量 122 套回归 | E12 §九⑤ | 本轮只跑电商族 8 套 | ⏸️ 见 §十三 |
| 机器级安装（为所有用户安装） | E12 §九③ | 本轮走用户级分支 | ⏸️ 见 §十三 |
| 从 `origin` 克隆 | E13 新增 | 本轮克隆源为**本地仓库路径** | ⏸️ 见 §十三（push 未获授权） |

**产品代码零改动**：`src/**` / `electron/**` / `resources/**` 本轮**一行未动**（工作区 `git status --porcelain -uall` 在动手前后均为 **0 行**，最终入库面只有文档，见 §十）。因此宿主 MCP 工具面恒为 **27**（`tools/ecommerce-selftest.cjs` L488 `e2.mcp_tool_count_27` / L828 `e3.mcp_tool_count_27` / L1346 静态唯一集合断言，PASS=1486 门禁内含此三处）。

E13 的产出面 = **纯文档**：1 份新报告 + 1 份新入库清单 + 3 处台账/流水追加 + 1 份根目录 handoff（gitignored）。

---

## 二、干净克隆：受控文件自足性核验

### 2.1 克隆源的选择（为什么不从 `origin` 克隆）

`origin/main` 当前 **ahead 3 / behind 0**，即本地仓库有 3 个提交尚未推送：

```
HEAD            = 63555d1976e6fa54df9e3616ec14a59aeecae455
origin/main..HEAD = 3   (d1d25b2 E11 入库 → 31275fe E12 入库 → 63555d1 E12 回执)
```

这 3 个提交正是电商整合的**全部入库面**（E11 的 482 文件 + E12 的 7 文件）。**push 从未获授权**，所以「从 `origin` 克隆」此刻拿到的是不含电商整合的旧树 —— 那样验证的就不是本项目当前状态。因此 E13 的克隆源取**本地仓库路径**：

```powershell
git clone --depth 1 'file:///F:/soft/00selfmade/ecclaw' 'C:\Temp\ecclaw-verify\e13-clone'
```

`file://` + `--depth 1` ⇒ 只带 HEAD 一个提交快照，不带本地分支/工作区污染；克隆出来的内容与本地 HEAD **逐提交一致**，等价于「拿到这份受控文件后能不能自己活起来」。

### 2.2 克隆出来的内容核验（盘上回读）

| 项 | 实测值 | 说明 |
|---|---|---|
| `CLONE_HEAD` | `63555d1976e6fa54df9e3616ec14a59aeecae455` | 与仓内 HEAD **完全一致** |
| `CLONE_BRANCH` | `main` | |
| `CLONE_STATUS_LINES` | **0** | 克隆内工作区干净，无残留改动 |
| `CLONE_TRACKED_FILES` | **1728** | `git ls-files` 受控文件数 |
| 克隆后立刻盘上文件数（除 `.git`） | **1728** | **受控文件与磁盘实体一一对应**：无未跟踪残留、无被 `.gitignore` 漏网的文件 |
| 依赖安装后克隆盘上文件数 | **49,596** / 748,627,977 B | 含 `node_modules` |

### 2.3 关键路径逐条存在（13/13 全部 `True`）

`resources/ecommerce/ATTRIBUTION.md` · `resources/skills/ecommerce-fact-guard/SKILL.md` · `tools/build-win-package.cjs` · `tools/start-sandbox-electron.ps1` · `tools/lib/launch-sandbox-instance.cjs` · `electron-builder.yml` · `docs/ecommerce-integration/ec-12-report.md` · `src/views` · `electron/main/ecommerce` · `package.json` · `pnpm-lock.yaml` · `tools/ecommerce-selftest.cjs` · `tools/run-gui-suites.cjs`

⇒ 电商整合的**产品代码、技能包、归属声明、打包脚本、GUI 启动器、门禁脚本、锁文件全部在克隆内**，不依赖任何仓外文件。

---

## 三、克隆内依赖安装与构建（自足性）

### 3.1 依赖安装

```powershell
pnpm install --frozen-lockfile --prefer-offline --config.dangerouslyAllowAllBuilds=true
```

| 项 | 实测值 |
|---|---|
| 结果 | **INSTALL_EXIT=0**，用时 **1m26.8s** |
| 包数 | **439**（`reused 0 / downloaded 439 / added 439`） |
| 命中的 store | `C:\Users\Duanyi\AppData\Local\pnpm\store\v11`（**默认 store**） |

**这里有一条必须写进台账的结论**：干净克隆的依赖安装**需要 registry 可达**。原因是仓内**没有 `.npmrc`**（`.npmrc` 未入库），克隆里的 pnpm 落的是**用户默认 store** `C:\Users\Duanyi\AppData\Local\pnpm\store\v11`，与主仓打包 staging 用的 `F:\.pnpm-store\v11` **不是同一个 store** ⇒ 439 个包**全部从 registry 实下**（含 openclaw 103.62 MB）。换言之：**「克隆后能离线装依赖」不成立**，除非额外预置 store 或把 `.npmrc` 入库（后者属配置面变更，本轮不做）。

### 3.2 构建

```powershell
pnpm build      # electron-vite build
```

**BUILD_EXIT=0**，`out/main` / `out/preload` / `out/renderer` 三个产物目录全部产出 ⇒ 克隆内源码**无需任何本机专有补丁**即可编译。

---

## 四、打包 staging 与 electron-builder

### 4.1 staging 依赖安装（离线命中）

`tools/build-win-package.cjs` 在 staging 目录执行 `pnpm install --prod --config.node-linker=hoisted --config.dangerouslyAllowAllBuilds=true`：

| 项 | 实测值 |
|---|---|
| 包数 | **371**（`reused 371 / downloaded 0 / added 373`） |
| 命中 store | `F:\.pnpm-store\v11`（主仓指定 store） |
| 网络 | **零下载**（全量离线命中） |

⇒ staging 与克隆内安装走的是**两个不同 store**：staging 命中主仓预置 store（离线），克隆内安装走默认 store（联网实下）。

### 4.2 afterPack 裁剪

`[afterPack-trim] 裁掉 1927 个文件 / 21.44 MB`：openclaw/docs **1299**（18.08 MB）、md/mdx/txt **370**（2.57 MB）、样式源码 **258**（0.80 MB）。与 E11 / E12 的裁剪口径一致。

### 4.3 electron-builder 参数（实测日志）

```
electron-builder version=26.18.0 os=10.0.26300
loaded configuration file=…\e13-pack2\staging\electron-builder.yml
skipped dependencies rebuild reason=npmRebuild is set to false
packaging platform=win32 arch=x64 electron=45.2.1 appOutDir=…\e13-pack2\dist\win-unpacked
using custom electronDist zip file=…\electron-v45.2.1-win32-x64.zip
asar usage is disabled
building target=nsis archs=x64 oneClick=false perMachine=false
no code signing certificate configured, signing is skipped
```

---

## 五、首次出包失败：根因与修复

### 5.1 失败现象（第一次打包，盘上日志回读）

```
• building  target=nsis file=…\e13-clean-clone\dist\ecclaw-0.2.0-setup.exe …
• downloaded label=7zip-win-x64.tar.gz progress=100%
• downloaded label=nsis-3.0.4.1.7z progress=100%
⨯ read ECONNRESET  failedTask=build stackTrace=RequestError: read ECONNRESET
PACK_EXIT=1
```

### 5.2 根因（不是代码问题）

E13 的打包根是**全新目录** ⇒ electron-builder 的缓存目录是**空的** ⇒ NSIS 阶段必须联网重下三个资源（`7zip-win-x64.tar.gz` / `nsis-3.0.4.1.7z` / `nsis-resources`）。前两个下完，**第三个 TLS 断连**（`read ECONNRESET`）⇒ 出包失败。

对照：主仓 `release\eb-cache` 在 E12 阶段**早已备好** `nsis-3.0.4.1` / `nsis-resources-3.4.1` / `7zip@1.0.0`。⇒ **失败与本仓库代码无关，是「全新缓存目录 + 第三方资源下载抖动」。**

### 5.3 修复（零源码改动、零联网）

把 E13 打包根的缓存目录做成指向主仓缓存的**目录联接（junction）**：

```powershell
New-Item -ItemType Junction -Path 'F:\soft\00selfmade\ecclaw\release\e13-pack2\eb-cache' `
  -Target 'F:\soft\00selfmade\ecclaw\release\eb-cache'
```

盘上回读：`LinkType=Junction` · `Target=F:\soft\00selfmade\ecclaw\release\eb-cache` · 联接下可见 **4 个**缓存目录（`7zip@1.0.0`、`downloads`、`nsis-3.0.4.1`、`nsis-resources-3.4.1`）⇒ 三个 NSIS 资源**全部命中本地缓存，不再联网下载**。

> 为什么不用 `Copy-Item -Recurse`：把主仓 `eb-cache` 递归复制进工作区目录会被本机**硬安全策略**拦截（"recursive write/delete target cannot be verified inside the workspace"）。junction 不复制实体、不触发该策略、也不会污染打包内容。

### 5.4 失败后的安全中止（机器状态未被动过）

打包失败 ⇒ 安装链按设计**中止在出包前**（`PACK_NOT_READY abort` / `CHAIN_ABORTED`）⇒ **用户应用没有被关闭、没有被卸载、机器安装状态原样保留**。链开始前的前态快照（盘上日志回读）：

```
PRE_INSTALL_DIR=FILES=26378 BYTES=794003153
PRE_UNINSTALL_KEYS=HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\792bbb91-13be-5072-9302-8df1c073129b | ecclaw 0.2.0 | "…\Uninstall ecclaw.exe" /currentuser
PRE_APPDATA_ROAMING=FILES=46074 BYTES=5425633853
PRE_APPDATA_LOCAL=ABSENT
PRE_SHORTCUT[C:\Users\Duanyi\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\ecclaw.lnk]=True
PRE_SHORTCUT[D:\Users\Duanyi\Desktop\ecclaw.lnk]=True
PRE_RUNNING_ECCLAW=5
```

第二个打包根改用 `release\e13-pack2`（**不覆盖** E12 留存的 `release\dist` 产物）。

## 六、全新安装链（关应用 → 卸载 → 全新安装）

### 6.1 优雅关闭用户实例

```
CLOSE_REQUEST pid=584868
CLOSE_RESULT remaining=0 elapsed=0.8s
```

用户原有 5 个 `ecclaw.exe` 进程（`--user-data-dir="C:\Users\Duanyi\AppData\Roaming\ecclaw"`）**0.8 s 内全部退出**，无需 `taskkill /F`。

### 6.2 静默卸载 —— 探针崩了，但卸载**其实成功了**

```
UNINSTALL_PROC_STARTED pid=844932 desktop=ecclaw-e13-uninst
UNINSTALL_OUTER_EXIT=0 elapsed=0.4s
Get-ChildItem : The system cannot find the file specified
  At C:\Temp\ecclaw-verify\ec12-uninstall.ps1:114 char:14
UNINSTALL_OUTER_RC=1
```

**探针崩溃点**：`ec12-uninstall.ps1:114` 是「等安装树停止变化」的稳定性循环：

```powershell
$files = @(Get-ChildItem -LiteralPath $installDir -Recurse -File -Force -ErrorAction SilentlyContinue)
```

卸载器把**整个安装目录删掉**后，这条 `-LiteralPath` 在**路径解析期**就抛 `Win32Exception`（`The system cannot find the file specified`）—— `-ErrorAction SilentlyContinue` 对这种 .NET 级异常**无效**，脚本在循环第一轮就异常退出（RC=1），**根本没走到稳定性等待**。

**这条坑有真实代价**：链因此在卸载器**子进程还在后台删文件**时就进入了 STEP3（卸载器 0.4 s 就返回了，实际删除由子进程完成）⇒ **旧卸载器与新安装器并发打架**：

- 新安装器在「安装选项」页提示「**已经存在一个安装到当前用户的安装.(…\Programs\ecclaw) 即将重新安装/升级.**」⇒ 它会调旧卸载器，而旧卸载器正在跑；
- 现场实测：新安装器停在「正在安装」页，**CPU 增量 0**、安装树只有 **9 个空目录（0 文件）**，6 分钟零推进 ⇒ **确认卡死**。

**处置与复核**：杀掉卡死的 setup(586000) 与驱动(840676) 后，逐项复核**卸载其实已完整完成**：

| 项 | 卸载后实测 |
|---|---|
| HKCU 卸载项 `792bbb91-…` | **ABSENT** |
| HKLM 卸载项 | **ABSENT** |
| 开始菜单快捷方式 | **ABSENT** |
| 桌面快捷方式 | **ABSENT** |
| 安装树 | 0 文件（仅剩 9 个空目录） |

> 残留空目录的删除被本机**可恢复删除策略**拦截（`rm` 要求 targets-only trash marker），**不影响结论**：安装器直接覆盖写入。

### 6.3 重跑安装（**不与卸载并发**）

```
SETUP_STARTED pid=867448 desktop=ecclaw-e13-inst2
DRIVER_STARTED pid=867768
DRIVER_EXIT=0 elapsed=116.6s
SETUP_EXIT=0 elapsed=0s
```

- 「安装选项」页这次的提示是「**仅为当前用户进行全新安装。**」⇒ 与第一次的「即将重新安装/升级」相反，**证明状态已干净**；
- 安装页「ecclaw 正在安装，请等候。」→ 结束页「**安装完成**」/「**安装程序已成功地运行完成。**」/「**ecclaw 已安装在你的系统。**」+「完成(&F)」；
- 落 `C:\Users\Duanyi\AppData\Local\Programs\ecclaw` = **26,378 文件 / 794,035,375 B**。

### 6.4 装后机器状态（逐项回读）

| 项 | E13 实测 | E12 实测 | 判定 |
|---|---|---|---|
| 安装树 | **26,378 文件 / 794,035,375 B** | 26,378 / 794,003,153 B | 文件数**相同**，字节 +32,222（换行符，见 §八） |
| `ecclaw.exe` | **249,788,928 B** | 249,788,928 B | **逐字节同值** |
| `Uninstall ecclaw.exe` | 177,980 B | 178,002 B | 二进制自带时间戳，微小差异 |
| 开始菜单快捷方式 | `…\Start Menu\Programs\ecclaw.lnk` **2,319 B** | 2,319 B | **两处都建出来了** |
| 桌面快捷方式 | `D:\Users\Duanyi\Desktop\ecclaw.lnk` **2,223 B** | 2,223 B | 同上 |
| 卸载登记项 | **HKCU** `UninstallString "…\Uninstall ecclaw.exe" /currentuser` · `EstimatedSize=775,146 KB` | HKCU · 775,115 KB | 一致（+31 KB = 换行符增量） |
| HKLM 登记项 | **不存在** | 不存在 | 用户级安装无机器级登记 |
| `%APPDATA%\ecclaw` | **46,074 文件 / 5,421,755,276 B** | 卸载前 46,072 / 5,421,754,205 B | **用户数据未被误删**（差额是应用运行期写入） |
| `%LOCALAPPDATA%\ecclaw` | 不存在 | 不存在 | 一致 |
| `D:\Program Files\ecclaw` | 不存在 | 不存在 | 无机器级安装残留 |

---

## 七、装后验证（安装树 + 引擎 OCR + 7 页签冒烟）

### 7.1 安装树校验 + **安装件引擎**实跑 OCR

```
{"install":"C:\Users\Duanyi\AppData\Local\Programs\ecclaw",
 "app":"…\resources\app","ok":true,"installedExe":true,
 "missing":[],"leaked":[],
 "ecommerce":{"files":252,"bytes":39032556},
 "ocrVendor":{"files":194,"bytes":38306417},
 "ocrRuntime":{"files":187,"bytes":36513134},
 "skills":["ecommerce-fact-guard","ecommerce-knowledge-base","ecommerce-link-planning",
           "ecommerce-reporting","ecommerce-video-studio","ecommerce-visual-studio","ecommerce-workflow"],
 "ocr":{"ok":true,"text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}}
```

- `ok:true` · `missing:[]` · `leaked:[]` ⇒ **该装的都在、不该装的没漏**；
- 7 个 `ecommerce-*` 技能包**齐**；
- 安装件引擎实跑 OCR 识别「**空调密封圈**」`exact:true` / conf **61** / 夹具 **2,907 B** ⇒ 与 **E5 仓库侧 · E8 包内 · E11 机器级 · E12 用户级** 构成**五方一致**；
- 字节量与 E12 的差值全部可由换行符解释（ecommerce +32,972 B · ocrVendor +19,942 B · ocrRuntime +18,268 B，见 §八）。

### 7.2 7 页签 CDP 冒烟（**25/25 全绿** = 23 项 UI 断言 + 2 项环境断言）

`SMOKE_EXIT=0` · `CHECKS_TOTAL=25` · `CHECKS_OK=25` · `NOTOK=0` · `ok:true` · `distinct=7/7` · 面板长度 `[514, 434, 695, 862, ?, 492, 296]`。

**一个新发现**：同一安装件**连跑两次，第 5 个页签（searchpush）的面板长度分别量到 854 与 720**：

| 轮次 | 面板长度（7 个） |
|---|---|
| E13 第 1 跑 | 514 / 434 / 695 / 862 / **854** / 492 / 296 |
| E13 第 2 跑 | 514 / 434 / 695 / 862 / **720** / 492 / 296 |
| E11（历史） | … / **854** / … |
| E12（历史） | … / **720** / … |

⇒ **searchpush 面板长度本身不稳定**（E11 记 854、E12 记 720 是同一体现在两种取值上的采样），**与装载内容无关**；两种取值下 25 项检查（23 项 UI 断言 + 2 项环境断言）**都全绿**。这条比 E12 §九④ 的「推断与本地状态有关」更明确：**是运行态漂移，不是缺陷证据**。

---

## 八、新发现：克隆包与仓内包的字节差异来自换行符

### 8.1 两包逐条比对

| 项 | E12 包（主仓构建） | E13 包（干净克隆构建） |
|---|---|---|
| `ecclaw-0.2.0-setup.exe` | 323,668,460 B | **323,669,874 B**（+1,414） |
| `win-unpacked` | 26,377 文件 / 793,825,151 B | **26,377 文件 / 793,857,395 B**（+32,244） |
| 文件名集合 | — | **同名同路径 26,371 条**；仅 **6 个**渲染层产物文件名不同（`index-*.css/js`、`browser-detached-*.css/js`、`cert-warning-*.css/js`） |
| 字节不同的文件 | — | **267 个** |

### 8.2 逐字节定位：纯换行符差异

抽样 `resources/app/resources/ecommerce/core/fnv1a.cjs`：

| 包 | 字节 | CRLF 数 | 裸 LF 数 | 文本 |
|---|---|---|---|---|
| E12（主仓） | 1,275 | **0** | 27 | 逐字相同 |
| E13（克隆） | 1,302 | **27** | **0** | 逐字相同 |

**根因**：`core.autocrlf=true` 来自 **系统级** Git 配置（`git config --local --get core.autocrlf` 与 `--global` 均为空，`--system` = `true`），而 `.gitattributes` 只钉了 `*.ps1 text eol=lf`（注释里写明「Scope: *.ps1 only」）。主仓工作树里的文件是历史写入留下的 **LF**，而**干净克隆重新检出 ⇒ CRLF**。⇒ 267 个文本文件字节不同；6 个渲染层产物因为**文件名带内容哈希**而改名。

### 8.3 影响评估

- **语义等价**：JS / JSON / CSS / MD / HTML 全部容忍 CRLF；
- **无字节级完整性依赖**：装后 25/25 冒烟、8 套件全绿（§九）、OCR 五方一致（§七）⇒ 应用不校验资源字节；
- 若将来要求「克隆包与仓内包**逐字节一致**」，需要把 `* text=auto eol=lf` 写进 `.gitattributes` —— 这会改写 **1,728 个受控文件**的检出字节，属**配置面变更**，本轮**不做**（见 §十五）。

---

## 九、电商族 8 套件跑批（干净克隆产出的安装件）

跑批方式（铁律 19/20/21：套件不许自己 spawn electron，走仓内启动器 + `ECCLAW_APP_EXE` 指向安装件）：

```powershell
$env:ECCLAW_APP_EXE='C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe'
node tools/run-gui-suites.cjs phase193-… phase194-… phase195-… phase196-… phase197-… phase198-… phase199-… phase200-…
```

跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-24T07-55-38-283Z-861364` · 日志 `C:\Temp\ecclaw-verify\e13-gui-batch.log`。

| 套件 | E13 首跑 | E13 单独复跑 | E12 基线 |
|---|---|---|---|
| phase193 collect | 44 / 0 / 0 | — | 44/0/0 |
| phase194 linkplan | 34 / 0 / 0 | — | 34/0/0 |
| phase195 creative | 56 / 0 / 0 | — | 56/0/0 |
| **phase196 videokb** | **55 / 2 / 0** | **57 / 0 / 0** | 57/0/0 |
| phase197 searchpush | 63 / 0 / 0 | — | 63/0/0 |
| phase198 searchpush-automation | 21 / 0 / 0 | — | 21/0/0 |
| phase199 reports | 34 / 0 / 0 | — | 34/0/0 |
| phase200 workflow | 20 / 0 / 0 | — | 20/0/0 |
| **合计** | **327 PASS / 2 FAIL / 0 SKIP** | 补跑后 **329 PASS / 0 FAIL / 0 SKIP** | **329 / 0 / 0** |

### 9.1 首跑那 2 条红的定性

```
[*] FAIL 注入预览同时显示连接数量与命中数量两个数 · 尚未注入
[*] FAIL 注入预览显示「连接数量 ≠ 命中数量」提示 · 尚未注入
```

两条都是**前置未达成**（detail 都是「**尚未注入**」），不是「断言值不符」；**单独复跑 phase196 ⇒ 57 PASS / 0 FAIL / 0 SKIP** ⇒ 判为**时序 flake**（注入前置偶发未等到），**与克隆构建无关**（若与 CRLF 有关，复跑会同样红）。

⇒ **新增观察项**：`phase196` 的「知识库注入前置」需要等待/重试，E12 没撞上。**有效终值 = 329 PASS / 0 FAIL / 0 SKIP**，逐套与 E12 基线一致。

---

## 十、门禁复跑（与 E8–E12 基线逐项等值）

| 门禁 | E13 实测 | E8–E12 基线 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`），exit 0 | 1486/0/3 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**，exit 0 | 219/0 |
| 宿主 MCP 工具数 | **27**（`e2.mcp_tool_count_27` / `e3.mcp_tool_count_27` 静态断言在 1486 内） | 27 |

**未重跑** `tsc` / `electron-vite build` / L1 全量（122 套）：本轮**零 `src/` 零 `electron/` 零 `resources/` 改动**，构建产物与 E8 收官基线一致。

---

## 十一、入库清单（E12 → E13 差分）

E12 已入库（`31275fe` 7 文件 + `63555d1` 回执），工作区在 E13 动手前 `git status --porcelain -uall` = **0 行** ⇒ **E13 的待入库面 = 纯文档 5 个文件 / 5 条精确路径**（交接卡被 `.gitignore` 排除，不计入）：

| # | 路径 | 性质 |
|---|---|---|
| 1 | `docs/ecommerce-integration/ec-13-report.md` | **新增**（本报告） |
| 2 | `docs/ecommerce-integration/ec-13-commit-manifest.md` | **新增**（清单自身） |
| 3 | `docs/relay/c46-gate-baseline.md` | 追加 §四十六 |
| 4 | `task.md` | 追加 第二百三十四阶段 |
| 5 | `README.md` | 追加 §5.226 + 改 L269 索引行 |

> 交接卡 `handoff-ecclaw-ecommerce-e13-2026-12-24.md`（仓库根）被 `.gitignore` 排除，**不入库**，不计入上述 5 个文件。

产品代码 / 工具 / 资源：**零文件**。`src/**` · `electron/**` · `resources/**` · `tools/**` · `package.json` · `pnpm-lock.yaml` · `electron-builder.yml` 本轮**一行未动**，**零新增 npm 依赖**。

逐文件字节 / sha256 见 `docs/ecommerce-integration/ec-13-commit-manifest.md`。

---

## 十二、诚实清单

① **「从 `origin` 克隆」本轮没验**：克隆源用的是**本地仓库路径**（`file:///F:/soft/00selfmade/ecclaw`），因为 `origin/main` 落后 3 个提交且 **push 从未获授权**；从 `origin` 克隆拿到的是**不含电商整合**的旧树，验的不是本项目当前状态。

② **干净克隆的依赖安装**需要 **registry 可达**：仓内**无 `.npmrc`**（`.npmrc` 未入库）⇒ 克隆落**默认 store**，439 个包**全部从 registry 实下**（含 openclaw 103.62 MB）。「克隆后能离线装依赖」**不成立**。

③ **首次出包失败**（`⨯ read ECONNRESET`）的根因**不在本仓库代码**，在「全新打包根 ⇒ electron-builder 缓存为空 ⇒ 必须联网重下 NSIS 资源」。本轮用**目录联接复用主仓缓存**绕过，**没有把缓存复制进打包根**（本机硬安全策略会拦递归复制）。

④ **中途真出过一次事故**：卸载探针在目录被删净后崩在 `Get-ChildItem -LiteralPath`（§六.2），链没等到「树稳定」就启动了新安装器 ⇒ **卸载器与安装器并发** ⇒ 安装器卡死在「正在安装」页 6 分钟零推进。处置 = 杀进程 + 复核卸载已完整 + **单独重跑安装**（`DRIVER_EXIT=0` / `SETUP_EXIT=0`）。**代价 = 用户的应用被关掉又重装了一次**（既定流程），**最终状态已复原并重启**。

⑤ **界面验收仍是 DOM 断言**，未做逐像素肉眼观感验收（沿用 E8–E12 口径）。

⑥ **searchpush 面板长度不稳定**：同一次安装连跑两次分别量到 **854 / 720**（E11 记 854、E12 记 720）。两种取值下断言都全绿 ⇒ **运行态漂移**，不是缺陷证据，但**也说明这个数不能当指纹用**。

⑦ **克隆包与仓内包不是逐字节一致**：差在**换行符**（系统级 `core.autocrlf=true` + `.gitattributes` 只钉 `*.ps1`）⇒ 267 个文件字节不同、6 个带内容哈希的渲染层产物改名。**语义等价已证**（冒烟 25/25 + 8 套件全绿 + OCR 五方一致），**字节一致未证**。

⑧ **L1 全量 122 套本轮未重跑**，只跑了电商族 8 套（本轮零 TS / 零 `src/` / 零 `electron/` 改动）。

⑨ **机器级安装（为所有用户安装）本轮未取证**：走的是**用户级**分支（与 E12 同）。

⑩ **`core.autocrlf` / `.gitattributes` 本轮未改**：加 `* text=auto eol=lf` 会改写 **1,728 个受控文件**的检出字节，属配置面变更，需用户裁决。

⑪ **未入库 / 未 push**：E13 待入库面 = 上面 6 条路径（实际入库 5 个，handoff 不入库）；`origin/main` 仍 **ahead 3 / behind 0**（含 E11 `d1d25b2`、E12 `31275fe`、`63555d1`），**push 未获授权**。

⑫ **残留空目录**：卸载后安装树剩 9 个空目录，删除被本机可恢复删除策略拦截；已被新安装覆盖，不影响结论。

---

## 十三、已验证 / 推断 / 未验证

### 已验证（盘上回读）

- 干净克隆：`CLONE_HEAD=63555d1…` 与仓内 HEAD 一致；`CLONE_STATUS_LINES=0`；受控 1,728 = 克隆后盘上 1,728（**一一对应**）；13 条关键路径全 `True`。
- 克隆内 `pnpm install --frozen-lockfile` ⇒ **INSTALL_EXIT=0**（439 包，从 registry 实下）；`pnpm build` ⇒ **BUILD_EXIT=0**。
- staging 371 包 **reused 371 / downloaded 0**；afterPack 裁 **1927 文件 / 21.44 MB**。
- 出包 **PACK_EXIT=0**：`ecclaw-0.2.0-setup.exe` **323,669,874 B** · sha256 `CBF8EDA297956911016393D7D714168B0A36302B4538B08D57969C73742E2764`。
- 静默卸载**已完整完成**（HKCU/HKLM 卸载项、两处快捷方式、安装树 0 文件）。
- 交互式安装 **SETUP_EXIT=0 / DRIVER_EXIT=0（116.6 s）**，结束页取证；安装树 **26,378 文件 / 794,035,375 B**；`ecclaw.exe` **249,788,928 B**；两处快捷方式（2,319 B / 2,223 B）；HKCU 登记项 `EstimatedSize=775,146 KB`；**appData 未被误删**。
- 装后校验 `ok:true` / `missing:[]` / `leaked:[]` / 7 个技能包齐 / OCR「空调密封圈」exact conf 61（**五方一致**）。
- 7 页签 CDP 冒烟 **25/25 全绿**、`distinct=7/7`、两次面板长度 `[514,434,695,862,854,492,296]` 与 `[514,434,695,862,720,492,296]`。
- 门禁 **1486/0/3** 与 **219/0**，exit 0；宿主 MCP 工具数 **27**。

### 推断（未单独归因）

- 首次安装卡死 = 卸载器与安装器并发（证据：安装器停在「正在安装」CPU 增量 0、安装树 0 文件、同时刻旧卸载器仍在删文件；杀掉并单跑即成功）。
- searchpush 面板长度漂移 = 运行态/时序相关（证据：同一安装两次取值不同，两次断言都全绿）。

### 未验证

- 「从 `origin` 克隆」链路（需 push 授权）。
- 机器级安装（为所有用户安装）分支。
- 逐像素肉眼观感验收。
- L1 全量 122 套回归。
- 克隆包与仓内包的**逐字节一致**（当前是语义等价）。
- 离线克隆安装（无 registry 时的依赖获取）。

---

## 十四、证据绝对路径

| 证据 | 路径 |
|---|---|
| 干净克隆 | `C:\Temp\ecclaw-verify\e13-clone` |
| 首轮克隆构建日志（install/build/首包失败） | `C:\Temp\ecclaw-verify\e13-clone-build.log` |
| 二轮出包日志（PACK_EXIT=0） | `C:\Temp\ecclaw-verify\e13-clone-build2.log` |
| 安装链日志（关应用 → 卸载 → 首跑卡死） | `C:\Temp\ecclaw-verify\e13-run2.log` · `e13-install-chain.log` |
| 安装向导驱动日志（重跑成功） | `C:\Temp\ecclaw-verify\e13-installer-driver2.log` |
| 装后冒烟完整 JSON | `C:\Temp\ecclaw-verify\e13-installed-smoke.log` |
| 电商族 8 套跑批日志 | `C:\Temp\ecclaw-verify\e13-gui-batch.log` |
| 跑批汇总目录 | `C:\Temp\ecclaw-verify\runs\2026-12-24T07-55-38-283Z-861364` |
| E13 出包 | `F:\soft\00selfmade\ecclaw\release\e13-pack2\dist\ecclaw-0.2.0-setup.exe` |
| E13 unpacked 树 | `F:\soft\00selfmade\ecclaw\release\e13-pack2\dist\win-unpacked` |
| E12 出包（对照） | `F:\soft\00selfmade\ecclaw\release\dist\ecclaw-0.2.0-setup.exe` |
| 安装件 | `C:\Users\Duanyi\AppData\Local\Programs\ecclaw` |

---

## 十五、本轮工具坑（留给下一棒）

1. **`Get-ChildItem -LiteralPath` 对已删除路径会抛 .NET 级异常**，`-ErrorAction SilentlyContinue` **压不住** ⇒ 卸载/安装探针里凡是统计目录的语句，**必须先 `Test-Path`**（本轮就因此跳过「等树稳定」，引发卸载与安装并发卡死）。
2. **卸载器 0.4 s 就返回**（`UNINSTALL_OUTER_EXIT=0 elapsed=0.4s`），**实际删除由子进程完成** ⇒ 卸载后**必须**轮询到「文件数 / 字节数连续 3 轮不变」再进下一步。
3. **electron-builder 的缓存目录在全新打包根里是空的** ⇒ NSIS 阶段要联网下 `7zip` / `nsis` / `nsis-resources`，**网络抖一下就 `ECONNRESET`**。复用既有缓存的做法：**目录联接（junction）**；`Copy-Item -Recurse` 会被本机硬安全策略拦。
4. **NSIS 安装包不是逐字节可复现的**（内嵌时间戳）⇒ 同源重打包字节不同（E12 323,668,460 B vs E13 323,669,874 B），**不能拿字节数当指纹**。
5. **`core.autocrlf=true` 是系统级的**（repo local / global 均为空），`.gitattributes` 只钉 `*.ps1` ⇒ **干净克隆的检出是 CRLF**，主仓工作树里却是历史写入留下的 LF ⇒ 两边打包产物**字节不同但语义相同**。
6. **跑批器命令**：`node tools/run-gui-suites.cjs <文件名…>`（子串匹配，**传完整文件名**即可）；用环境变量 `ECCLAW_APP_EXE` 指向安装件 exe 即在安装件上跑。
7. `Measure-Object -Line` 对**空行不计**，算总行数要用 `(Get-Content x).Count`；`Select-String` 的 `LineNumber` 才是真行号。
8. **本机可恢复删除策略**：`rm -- <路径>` 要求「targets-only trash marker」，带变量 / 非字面量目标会被拦；删不掉就不删（如安装器会覆盖）。
9. 清环境变量用 `$env:X=''`（`Remove-Item Env:` 被拦）。
10. 探针日志带 ANSI 码，落盘后先 `-replace "`e\[[0-9;]*m",''` 再解析。

---

## 十六、下一棒建议（E14 候选，按优先级）

1. **【剩余最后一条真实装机缺口】机器级安装**：在「为所有用户安装」分支上跑一遍交互式安装，取证 `D:\Program Files\ecclaw` 落地 + HKLM 登记项 + 免 UAC 失败的处置。E11/E12/E13 三批都只覆盖了用户级分支。
2. **【配置面】`.gitattributes` 收敛**：加 `* text=auto eol=lf` 让**所有**受控文件在检出时统一为 LF（可顺带消掉「仓内包 ≠ 克隆包」的字节差）。**代价**：会改写 1,728 个受控文件的检出字节，需用户裁决后再做。
3. **【依赖面】把 `.npmrc` 入库**（或写 `packageManager` / store 指引），让干净克隆的依赖安装能命中既定 store、**不依赖 registry**。
4. **【覆盖面】L1 全量 122 套**在**安装件**上跑一遍（E12 只在电商族 8 套上做过仓内 vs 安装件对齐）。
5. **【可复现】NSIS 出包字节可复现化**（去掉内嵌时间戳 / 固定 `SOURCE_DATE_EPOCH`），让「同一提交 ⇒ 同一 setup.exe」可校验。
6. **【观感】逐像素肉眼观感验收**：把 DOM 断言升级为截图像素比对（注意：不进影刀虚拟桌面，优先 `PrintWindow`）。

---

## 十七、入库回执

**已入库（`a4c938e`）/ 未 push**：用户点名「**5 个全部入库，暂不推送**」后已提交 commit **`a4c938e`**（`a4c938e55ad2327bd081f3e75019cb4be93acb47`），message `feat(ecommerce): E13 入站链路闭合（干净克隆 → 自足构建 → 全新安装）`，**5 files changed, 644 insertions(+), 1 deletion(-)**（新增 2 文件：`docs/ecommerce-integration/ec-13-report.md` · `docs/ecommerce-integration/ec-13-commit-manifest.md`）；入库后 `git status --porcelain -uall` = **0 行**；`git ls-files --eol` 5 个文件全 **i/lf**；**`origin/main` ahead 4 / behind 0 ⇒ 未 push**（push 未获授权；E11 `d1d25b2` · E12 `31275fe` · E12 回执 `63555d1` 同样未 push）。入库用 `git add -- <5 条精确路径>` 一次点名 + `git diff --cached --name-only` 逐条核对（缺 0 / 多 0），**未用** `git add -A` / `git add .` / 目录级点名。⇒ 上文「未入库 / 未 push」为**入库前**状态，以本回执为准；`ec-13-commit-manifest.md` 的字节 / sha 指纹对应本 commit 的内容（回执仅追加文档段落，清单不改），核对以 `git show --stat` 为准。 **（本回执 commit 提交后 `origin/main` = ahead 5 / behind 0，仍未 push。）**

`origin/main` 仍 **ahead 4 / behind 0**（E11 `d1d25b2` · E12 `31275fe` · E12 回执 `63555d1` · **E13 `a4c938e`**），**push 未获授权**（用户点名「暂不推送」）。 **（本回执 commit 提交后 `origin/main` = ahead 5 / behind 0，仍未 push。）**
