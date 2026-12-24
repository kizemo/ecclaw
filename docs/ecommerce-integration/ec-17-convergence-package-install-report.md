# ecclaw 电商工具箱 E17 · 收敛后首次出包与全新安装验收报告

> 日期：2026-12-24 · 批次：E17（电商工具箱整合批次 E0–E17） · 前序交接：`handoff-ecclaw-ecommerce-e16-2026-12-24.md`
> 本报告数值**全部为盘上回读实测**，不以摘要抄录为准。

---

## 一、目标与范围

**为什么有 E17**：E16 把 `.gitattributes` 收敛为仓级 LF 单一规范后，明确留下了一条**未验证**的尾巴 ——「收敛后未重新出包、未做真机安装验收」（E16 报告 §八第 2 条）。也就是说：*「收敛后产物字节会变」* 这件事当时只是**推断**，没有任何一次真实出包 + 真实安装来证明它不炸。

**E17 目标（一条全链路，四段）**

1. **干净克隆** —— 从本仓库 HEAD 克隆一份全新检出（不是复制工作树），验证收敛后的**首次 LF 检出**是否干净自足。
2. **自足构建** —— 只靠克隆内入库的 `.npmrc` + `pnpm-lock.yaml` 在克隆里装依赖 + 构建，不借用主仓 `node_modules`。
3. **全新安装** —— 先把上一版安装**卸载干净**（安装树、注册表项、快捷方式全部清零），再用新包做一次**全新安装**。
4. **装后验收** —— 用**安装件**（不是仓库副本）实跑 OCR，再用 CDP 走完 **7 个页签**冒烟。

**边界（重要）**

- **零源码改动、零新增依赖**：本批次只动文档，不碰 `electron/**`、`src/**`、`tools/**`、`package.json`、`pnpm-lock.yaml`、`electron-builder.yml` ⇒ 宿主 MCP 工具数恒 27。
- **push 未获授权**：本批次**不推送**（对外发布类不可逆动作，需用户单独授权）。
- **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下任何真实 Office/PDF 档。
- 产物与中间件**全部留在项目目录内**（铁律 24）：克隆、staging、dist 都在 `<仓库根>\release\` 下。

---

## 二、干净克隆（收敛后的首次 LF 检出）

| 项 | 实测值 |
|---|---|
| 克隆路径 | `F:\soft\00selfmade\ecclaw\release\e17-clone`（项目目录内；`release/` 已被 `.gitignore` 排除，不入库） |
| 克隆 HEAD | **`9ef566c`**（= 仓内 HEAD，E16 回执 commit） |
| 分支 | `main` |
| `git status --porcelain -uall` | **0 行** |
| 受跟踪文件数（`git ls-files --eol` 计数） | **1,736** |

### 2.1 关键新证据：检出即 LF

| 行尾口径 | E13 克隆（收敛前） | **E17 克隆（收敛后）** |
|---|---|---|
| `w/lf` | 1,335 | **1,422** |
| `w/crlf` | 77 | **0** |
| `w/mixed` | 6 | **0** |

⇒ 收敛前**干净克隆检出是 CRLF**（E13 坑 5），主仓工作树却是历史写入留下的 LF ⇒ 两边打包产物字节不同但语义相同；**收敛后这个分歧消失**，克隆与主仓工作树同构。

### 2.2 打包缓存联接（避开联网重下 NSIS 资源）

全新打包根下 electron-builder 的缓存目录是**空的** ⇒ NSIS 阶段必须联网重下三个资源（`7zip-win-x64.tar.gz` / `nsis-3.0.4.1.7z` / `nsis-resources`），E13 实测第三个 TLS 断连（`⨯ read ECONNRESET`）直接出包失败。修法 = 把打包根的 `eb-cache` 做成指向主仓缓存的**目录联接（junction）**：

```
New-Item -ItemType Junction -Path '<clone>\release\eb-cache' -Target '<仓库根>\release\eb-cache'
```

盘上回读：`LinkType=**Junction**` · `Target=F:\soft\00selfmade\ecclaw\release\eb-cache` · 联接下可见 **4** 个缓存目录（`7zip@1.0.0`、`downloads`、`nsis-3.0.4.1`、`nsis-resources-3.4.1`）⇒ 三个 NSIS 资源**全部命中本地缓存，不联网**。

---

## 三、克隆内自足构建

### 3.1 依赖安装（零联网、零新增依赖）

| 项 | 实测值 |
|---|---|
| 命令 | `pnpm --dir <clone> install --frozen-lockfile --prefer-offline --config.dangerouslyAllowAllBuilds=true` |
| 退出码 | **0** |
| 耗时 | **589.0 s**（pnpm 自报 `Done in 9m 48.9s`，pnpm **v12.16.1**） |
| 解析 / 复用 / 下载 | `resolved 439, reused 439, **downloaded 0**, added 439`（`Packages: +439`） |
| lockfile | `--frozen-lockfile` ⇒ **未被改写** |
| stderr 唯一一行 | `[WARN] The "pnpm" field in package.json is no longer read by pnpm …`（既有噪音，非失败） |

⇒ 439 个依赖**全部命中本机 pnpm store**（`reused 439` / `downloaded 0`）⇒ 克隆是**真正自足**的：只靠入库的 `.npmrc` + `pnpm-lock.yaml` 就能从零装出完整依赖树，既不借主仓 `node_modules`，也不需要联网。

### 3.2 构建产物（electron-vite，exit 0 / 3.5 s）

| 产物 | 字节 |
|---|---|
| `out/main/index.js` | **1,028,262** |
| `out/preload/browser-tab.js` | **4,175** |
| `out/preload/index.js` | 26,153 |
| `out/renderer/cert-warning.html` | **610** |
| `out/renderer/index.html` | 718 |
| `out/renderer/assets/index-BMP_gudJ.css` | 121,342 |
| `out/renderer/assets/index-CR2FBDyJ.js` | 1,794,435 |

### 3.3 「主仓产物 vs 克隆产物」差 4,007 B —— 根因已定位（**本轮最有价值的发现**）

首次对比时克隆产物与主仓产物对不上：

| 产物 | 主仓（重建后） | 克隆 | 同哈希？ |
|---|---:|---:|---|
| `out/main/index.js` | 1,032,269 B / `3DE78EA0` | 1,028,262 B / `E4F19DCA` | ❌ |
| `out/preload/browser-tab.js` | 4,175 B / `CABA8DDC` | 4,175 B / `CABA8DDC` | ✅ |
| `out/preload/index.js` | 26,153 B / `BB2B6A35` | 26,153 B / `BB2B6A35` | ✅ |
| `out/renderer/cert-warning.html` | 610 B / `904EEEDF` | 610 B / `904EEEDF` | ✅ |
| `out/renderer/browser-detached.html` | 6,177 B / `06DF3FE4` | 6,177 B / `06DF3FE4` | ✅ |
| `out/renderer/index.html` | 718 B / `1CFBED88` | 718 B / `197375BA` | ❌ |
| `out/renderer/assets/index-*.js` | `index-C6O33QI-.js` 1,799,377 B | `index-CR2FBDyJ.js` 1,794,435 B | ❌ |

行级 diff（`git diff --no-index -U0`）显示主仓 bundle 里**多出一整个模块**：`// electron/main/host-history.ts`（主仓 194 行 vs 克隆 14 行对应段），连带 `__commonJSMin` 辅助函数。

**根因（已用判别性实验坐实，不是推断）**

主仓工作树 `electron/shared/` 里躺着**两个被 `.gitignore` 忽略、从未被 Git 跟踪的 11-25 陈旧 JS 编译残留**：

| 文件 | 字节 | mtime | 跟踪状态 |
|---|---:|---|---|
| `electron/shared/clear-data.js` | 8,547 | 2026-11-25 20:07 | **未跟踪**（`.gitignore:43` `electron/shared/*.js` 命中） |
| `electron/shared/types.js` | 177 | 2026-11-25 20:07 | **未跟踪**（同上） |

对应 TS 源 `clear-data.ts`（11,009 B）/ `types.ts`（95,069 B）**两边完全同哈希**（`68730625CD840640`）⇒ **源码没问题，问题在工作树残留**。`.js` 排在 `.ts` 之前被解析 ⇒ 主仓构建解析到**陈旧的 `.js`**（它 import 了 `host-history`），克隆里没有 `.js` ⇒ 解析到 `.ts` ⇒ 两者 bundle 结构不同。

**判别性实验（可回滚，已完成）**：把两个陈旧 `.js` 临时改名为 `.bak-e17` → 主仓重建 → 逐项比对：

| 产物 | 主仓（去残留后） | 克隆 | 同哈希？ |
|---|---|---|---|
| `out/main/index.js` | 1,028,262 B / `E4F19DCA` | 1,028,262 B / `E4F19DCA` | ✅ **完全一致** |
| `out/renderer/index.html` | 718 B / `197375BA` | 718 B / `197375BA` | ✅ **完全一致** |
| `out/renderer/assets/index-*.js` | `index-CR2FBDyJ.js` 1,794,435 B | `index-CR2FBDyJ.js` 1,794,435 B | ✅ **完全一致** |

⇒ **干净克隆构建是可复现的；主仓工作树构建被两个未入库的陈旧 `.js` 污染。** E17 首包取自克隆 ⇒ 是 HEAD 的忠实产物。

> 收尾状态：两个 `.js` 已**原样恢复**（8,547 B / 177 B，sha256 `4B68E728BC5F1C26` / `F6672A7C3E184DE3`），本轮**未删除**（删除属不可逆动作，留给下一棒裁决）。副作用：主仓 `out/` 当前是「去残留版」产物（1,028,262 B），与主仓工作树现状（两个 `.js` 已恢复）不再对应，下次在主仓直接 build 会重新变回 1,032,269 B。

### 3.4 门禁复跑（构建后，主仓根；零新增断言 ⇒ 与基线恒等）

| 入口 | 实测 | 基线（E8 / E10 / E11 / E12 / E14 同值） |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 / FAIL=0 / WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） | ✅ 恒等 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0** | ✅ 恒等 |

---

## 四、出 NSIS 包（收敛后首包）

| 项 | 实测值 |
|---|---|
| 打包根（packRoot） | `<clone>\release`（`release\staging` = staging 目录，`release\dist` = 产物目录） |
| 打包脚本 | `node <clone>\tools\build-win-package.cjs`（staging 由脚本生成，`electron-builder.yml` 原样拷入 staging） |
| 退出码 | **0**（`PACK_EXIT=0`），耗时 **463.8 s** |
| builder | electron-builder **26.18.0**（`pnpm dlx electron-builder@26.18.0 --win nsis --publish never`），electron **45.2.1** |
| staging 依赖安装 | `pnpm install --prod --config.node-linker=hoisted` ⇒ **371 包全部复用、downloaded 0**；postinstall（koffi / protobufjs / esbuild / @google/genai）全部 Done |
| NSIS 资源 | 全部命中 `eb-cache` 联接（`7zip@1.0.0` / `nsis-3.0.4.1` / `nsis-resources-3.4.1`）⇒ **零联网下载**（E13 坑：第三个资源 TLS 断连 `ECONNRESET`） |
| 签名 | `no code signing certificate configured, signing is skipped`（沿用既有口径，未配置证书） |
| 安装包名 | `ecclaw-0.2.0-setup.exe`（`nsis.artifactName = ecclaw-${version}-setup.${ext}`） |
| **首包字节** | **323,666,717 B** |
| **首包 sha256** | **`75410BCAA4DDFB6A2EC76764EC7084AE331B64547164E37AFC5FD849190CA325`** |
| 免安装目录 | `win-unpacked` **26,377 文件 / 793,818,213 B** |

### 4.1 与历史包字节对照 —— 「收敛后产物字节会变」由推断升级为已验证

| 包 | 字节 | 出包路线 |
|---|---:|---|
| E12 包（收敛前） | 323,668,460 | 收敛前的常规出包 |
| E13 包（收敛前） | 323,669,874 | 克隆内出包（检出为 **CRLF**） |
| **E17 包（收敛后）** | **323,666,717** | 克隆内出包（检出为 **LF**） |

⇒ 同一条「克隆内出包」路线下，收敛前后的包字节**确实不同**（E13 → E17：**−3,157 B**）⇒ E16 留下的「收敛后产物字节会变」从**推断**升级为**已验证事实**。

> **诚实边界（重要）**：E13 与 E17 的包差 3,157 B 里**同时包含**两个来源 —— ① `.gitattributes` 行尾收敛（CRLF 检出 → LF 检出）；② E13 → E17 期间的**产品代码变更**。本轮**未做逐文件字节归因拆分**，所以「3,157 B 全部归因于行尾」**不成立**。纯行尾效应的受控实验见 §4.2。

### 4.2 受控实验：同一 HEAD 下 CRLF 检出 vs LF 检出（纯行尾效应）

**实验设计**：在同一 HEAD（`9ef566c`）的干净克隆里，把**全部 1,422 个受跟踪文本文件**强制转成 CRLF（`convertedToCrlf=1422`，`git status` 脏 1,422 行；取样 `electron/main/index.ts` 58,260 → 59,544 B、CRLF 1,284）→ 重建 → 取产物指纹 → `git checkout -- .` 恢复 LF（脏文件 **0** 行）→ 再重建 → 逐产物对比。**除行尾外其它变量全部固定**。

| 产物 | CRLF 工作树 | LF 工作树 | 是否同字节 | 字节差 |
|---|---|---|---|---:|
| `out/main/index.js` | 1,028,262 B / `E4F19DCA83601201` | 1,028,262 B / `E4F19DCA83601201` | ✅ **完全相同** | **0** |
| `out/preload/index.js` | 26,153 B / `BB2B6A3592DA59BD` | 26,153 B / `BB2B6A3592DA59BD` | ✅ **完全相同** | **0** |
| `out/renderer/index.html` | **734 B** / `5088155F77D8C18C` | **718 B** / `197375BAB380737F` | ❌ 不同 | **−16 B** |
| `out/renderer/assets/index-*.js` | `index-DNhzKaW4.js` 1,794,435 B / `4E9CC274529C744E` | `index-CR2FBDyJ.js` 1,794,435 B / `4E9CC274529C744E` | ⚠️ **内容字节完全相同，文件名不同** | 0（内容） |

**结论（把「收敛会改产物字节」钉死为受控事实）**

1. **行尾收敛确实改变产物字节，但影响面极其局部**：只有渲染层入口 HTML 变了（718 → 734 B，恰为 16 行行尾各 +1 B）。
2. **主进程与 preload 的 bundle 字节完全不受行尾影响**（esbuild 归一了行尾）—— 这是本轮最有价值的一条：**收敛不会让主进程产物漂移**。
3. **渲染层 JS 内容字节不变，但文件名哈希会变**（`index-CR2FBDyJ.js` → `index-DNhzKaW4.js`，内容 sha256 相同）—— 成因是 **Vite 的 HTML → chunk 占位符 hash 传播**：入口 HTML 变了，引用它的 chunk 名跟着改名，**chunk 内容本身一字未改**。
4. 因此 E13（CRLF 检出）→ E17（LF 检出）的包字节差 **−3,157 B** 中，**纯行尾效应的直接产物差异 = 入口 HTML 的 16 B + 渲染层资源文件名改名**；**NSIS 压缩包字节与内部文件字节不可线性对应**（压缩流对任何字节变化都敏感），**其余差额的逐文件归因本轮未做**，故 **「3,157 B 全部由行尾造成」不成立**。

> 收尾状态：克隆工作树已 `git checkout -- .` 恢复（脏文件 0 行，`electron/main/index.ts` 回到 58,260 B / 纯 LF），克隆 `out/` 已重建回 LF 版本（`main/index.js` = 1,028,262 B / `E4F19DCA83601201`，与首包内文件一致）。实验脚本：`C:\Temp\ecclaw-verify\e17-eol-experiment.mjs`。

---

## 五、卸载旧装（全新安装的干净前置）

| 项 | 实测值 |
|---|---|
| 旧装落点 | 用户级 `C:\Users\Duanyi\AppData\Local\Programs\ecclaw` |
| 卸载前安装树 | **26,378 文件 / 794,035,375 B**（与 E13 装后逐项等值） |
| 卸载前注册表项 | `HKCU\...\Uninstall\792bbb91-13be-5072-9302-8df1c073129b`（ecclaw 0.2.0） |
| 卸载方式 | `Uninstall ecclaw.exe /S`，跑在**私有虚拟桌面**上（铁律 15，不抢前台） |
| 卸载器返回 | `UNINSTALL_OUTER_EXIT=0`，elapsed 0.1 s |
| 卸载后安装树 | `POST_INSTALL_DIR_EXISTS=False` · `POST_FILES=0` · `POST_BYTES=0` |
| 卸载后注册表项 | **ABSENT** |
| 用户数据（`%APPDATA%\ecclaw`） | 卸载前 **46,282 文件 / 5,480,038,083 B** ⇒ 卸载后**逐值等值** ⇒ **未被误删** |
| `%LOCALAPPDATA%\ecclaw` | 卸载前后均 **ABSENT** |

⇒ 全新安装的前置条件达成：**安装树 0 文件 + 卸载项清零 + 用户数据完好**。

---

## 六、全新安装（新包）

| 项 | 实测值 |
|---|---|
| 安装包 | `release\e17-clone\release\dist\ecclaw-0.2.0-setup.exe`（323,666,717 B） |
| 安装方式 | **静默 `/S`**，跑在**私有虚拟桌面** `ecclaw-e17-install`（铁律 15，全程不抢前台） |
| 安装器退出码 | `SETUP_EXIT=0`，耗时 **72.6 s** |
| 装前状态 | 安装树 **ABSENT** · 无 ecclaw 进程（`PRE_RUNNING_ECCLAW=0`）· HKCU 无 ecclaw 卸载项 |
| 装后安装树 | **26,378 文件 / 793,996,193 B** |
| 装后可执行 | `ecclaw.exe` **存在** · `Uninstall ecclaw.exe` **存在** |
| 装后注册表项 | `HKCU\...\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` · ecclaw **0.2.0** · `/currentuser` |
| 用户数据 | `%APPDATA%\ecclaw` 装前 = 装后 **46,282 文件 / 5,480,038,083 B（逐值等值）** ⇒ 未被误删 |
| `%LOCALAPPDATA%\ecclaw` | 装前 = 装后 **ABSENT** |
| 装后残留进程 | **0** —— `/S` 不触发结束页默认勾选的「运行 ecclaw」自动拉起（E12 交互式向导会拉起 5 个进程，本轮为 0） |

> 安装耗时口径说明：72.6 s 是**安装器进程自身**的耗时（`WaitForSingleObject` 计时）；E12 / C72–C74 记录的 91 s 是「干净安装」整体口径（含 UI 交互与结束页），**两者口径不完全相同**，不可直接相减。结论只取「同量级、无性能退化」。

---

## 七、装后验证（安装树 + 安装件引擎 OCR + 7 页签冒烟）

### 7.1 安装树校验 + 安装件引擎实跑 OCR（`ec11-installed-verify.mjs`）

| 项 | 实测值 |
|---|---|
| 总体 | `ok: true` · `installedExe: true` · `missing: []` · `leaked: []` |
| 电商资源 | **252 文件 / 39,001,595 B** |
| OCR vendor | **194 文件 / 38,287,981 B** |
| OCR runtime | **187 文件 / 36,494,499 B** |
| 技能落地 | **7 / 7**：`ecommerce-fact-guard` · `ecommerce-knowledge-base` · `ecommerce-link-planning` · `ecommerce-reporting` · `ecommerce-video-studio` · `ecommerce-visual-studio` · `ecommerce-workflow` |
| **OCR 实跑** | **ok: true** · 识别文本「**空调密封圈**」· `exact: true` · `confidence: 61` · 夹具 2,907 B |

⇒ **OCR 七方一致**：E5 仓库 / E8 包内 / E11 机器级 / E12 用户级 / E13 克隆装后 / E14 机器级装后 / **E17 收敛后克隆装后** —— 同一张夹具、同一个识别结果、同一个置信度。

### 7.2 7 页签 CDP 冒烟（安装件 / 私有虚拟桌面）

| 项 | 实测值 |
|---|---|
| 启动方式 | 安装件 `ecclaw.exe` 跑在私有虚拟桌面 `ecclaw-e11-installed`，CDP 端口 **9401**，`ECCLAW_SANDBOX=1` |
| 渲染进程 URL | `file:///C:/Users/Duanyi/AppData/Local/Programs/ecclaw/resources/app/out/renderer/index.html?theme=dark&…` ⇒ **确为安装件**，非仓库副本 |
| 总体 | `ok: true`，**23 / 23 检查全过** |
| 电商入口 | 活动栏出现 `act-ecommerce` → 点击 → 进入 `ecom-view` |
| 7 页签齐全 | `collect` / `linkplan` / `creative` / `videokb` / `searchpush` / `reports` / `workflow` |
| 逐页签 | 每个页签「点击 + 面板出现 + 面板非空」全过；`collect` / `linkplan` / `reports` / `workflow` 另断言面板含预期标识（「数据采集」/「链接企划」/「经营报告」/「联动工作流」） |
| 面板互不相同 | `distinct = 7/7` |
| 面板文本长度 | `[514, 434, 695, 862, 720, 492, 296]` ⇒ **与 E14 基线逐值一致** |
| 结束后残留进程 | **0** |

### 7.3 包内字节 vs 克隆构建产物（逐字节 sha256）

| 文件 | 包内 vs 克隆 | 字节 |
|---|---|---:|
| `out/main/index.js` | **same = True** | 1,028,262 |
| `out/preload/browser-tab.js` | **same = True** | 4,175 |
| `resources/mcp/host-server.mjs` | **same = True** | 40,746 |
| `resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js` | **same = True** | 3,954,181 |

⇒ **装出来的每个关键文件都与克隆里的构建产物逐字节一致** ⇒ 收敛后的「构建 → 打包 → 安装」整条链路**没有引入任何字节漂移**。

---

## 八、结论

### 8.1 E17 四段目标达成情况（逐条）

| # | 目标 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | 干净克隆（收敛后**首次 LF 检出**） | ✅ | `release\e17-clone`，HEAD `9ef566c`，`status` **0 行**，受跟踪 **1,736**，`ls-files --eol` **w/lf 1,422 / w/crlf 0 / w/mixed 0**（E13 时代为 1,335 / 77 / 6） |
| 2 | 克隆内**自足构建** | ✅ | `pnpm install --frozen-lockfile --prefer-offline` exit **0** / 589.0 s / `reused 439` `downloaded 0`；`electron-vite build` exit **0** / 3.5 s |
| 3 | **全新安装** | ✅ | 先静默卸载旧装（安装树 0 文件 + HKCU 项清零 + 用户数据逐值等值），再 `/S` 静默装新包：`SETUP_EXIT=0` / **72.6 s** / 装后 **26,378 文件 / 793,996,193 B** / HKCU 项就位 / 残留进程 **0** |
| 4 | **装后验收**（安装件 OCR + 7 页签冒烟） | ✅ | OCR「空调密封圈」`exact:true` conf **61**（**七方一致**）；7 页签冒烟 **23/23**、`distinct=7/7`、面板长度 `[514,434,695,862,720,492,296]` 与 E14 基线**逐值一致** |

### 8.2 E16 留下的那条「未验证」推断 —— 已升级为**已验证**

E16 §诚实清单第 ② 条写的是「收敛后**未重新出包、未做真机安装验收**」。E17 把这半句话的两头都补上了：

| E16 的顾虑 | E17 的实测答案 |
|---|---|
| 「收敛后产物字节会变」只是推断 | ✅ **受控实验坐实**（§4.2）：同 HEAD 下 CRLF→LF 工作树，入口 HTML 变 **16 B**、渲染层资源**文件名**改名；**主进程与 preload bundle 字节零漂移** |
| 「收敛后能不能出包」未知 | ✅ **能**：首包 `ecclaw-0.2.0-setup.exe` **323,666,717 B** / sha256 `75410BCAA4DDFB6A…`，`PACK_EXIT=0` |
| 「收敛后能不能装」未知 | ✅ **能**：静默安装 exit 0，26,378 文件树，注册表项 + 卸载器齐备，残留进程 0 |
| 「装后还能不能用」未知 | ✅ **能用**：安装件引擎 OCR 识别正确、7 个页签面板全部正常 |
| 「克隆能不能自足」未知 | ✅ **能**：439 依赖零下载复用，build + pack 全在克隆内完成，**零联网** |

### 8.3 本轮附带查出的一个真问题（**未修复，留给下一棒裁决**）

主仓工作树 `electron/shared/` 里有**两个从未入库、被 `.gitignore` 忽略的 11-25 陈旧 JS 编译残留**（`clear-data.js` 8,547 B、`types.js` 177 B）。它们**劫持了模块解析**（`.js` 排在 `.ts` 之前），使主仓构建产物比 HEAD 的忠实产物**多一个模块**：

| 产物 | 主仓（带残留） | 主仓（去残留）= 克隆 | 差 |
|---|---|---|---:|
| `out/main/index.js` | 1,032,269 B / `3DE78EA0` | 1,028,262 B / `E4F19DCA` | **−4,007 B** |
| `out/renderer/index.html` | 718 B / `1CFBED88` | 718 B / `197375BA` | 同字节不同哈希 |
| `out/renderer/assets/index-*.js` | `index-C6O33QI-.js` 1,799,377 B | `index-CR2FBDyJ.js` 1,794,435 B | −4,942 B |

判别性实验（把两个 `.js` 临时改名 → 重建 → 产物与克隆**逐字节同哈希**）已证明这是**唯一**差异源（§3.3）。

**影响面**

- E16 README §5.229 记录的「`out/` main **1,032,269 B**」= **带残留**的产物，**不是 HEAD 的忠实产物**（E16 当时的实测值本身没错，但它是"被污染工作树"的产物）。
- 任何**直接从主仓出包**的批次，拿到的都是被污染的包；**从干净克隆出包**（E13 / E17 路线）才是可复现、可对齐入库的产物。
- 本轮已把两个 `.js` **原样恢复**（未删除 —— 删除属不可逆动作）⇒ **主仓当前状态与开工前一样仍带残留**，问题**未修复**。

### 8.4 诚实清单

① **未 push** —— `origin/main` 仍 ahead **14** / behind **0**（本轮提交后 ahead 15），push 属对外发布类不可逆动作，**无授权不做**。
② **未删任何用户文件** —— 两个陈旧 `.js` 已原样恢复（sha256 `4B68E728BC5F1C26` / `F6672A7C3E184DE3`）；主仓 `out/` 被重建过（`out/` 已 gitignore，无入库影响）。
③ **NSIS 包字节不可复现** —— 包内含时间戳，**同 HEAD 再出一次包不会得到同 sha256**；E17 的「可复现」结论只覆盖**内部文件字节**（§7.3 逐字节一致），**不覆盖安装包整体字节**。
④ **E13→E17 包差 3,157 B 未做逐文件归因** —— 纯行尾效应的受控部分见 §4.2；其余差额**未定位**。
⑤ **机器级（UAC）安装体验仍未验** —— 本机 `EnableLUA=0`，系统级变更 + 需重启 + 会污染 E14 取证基线 ⇒ 继续不动。
⑥ **本轮零源码改动** —— `electron/**`、`src/**`、`tools/**`、`package.json`、`pnpm-lock.yaml`、`electron-builder.yml` 一字未动；**宿主 MCP 工具数恒 27**；零新增 npm 依赖。
⑦ **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下任何真实 Office/PDF 档。
⑧ **未跑 L1 全量回归** —— 本轮零断言零套件变更 ⇒ 按铁律 23 门禁基线**不加节**；只复跑了电商自测（1486/0/3）与跑批器自测（219/0），与 E8/E10/E11/E12/E14 基线**恒等**。
⑨ **7 页签冒烟只验功能面** —— 未做逐页肉眼观感验收（E13/E14 同口径）。
⑩ **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/`。

---

## 九、证据路径（全部在盘上，不入库）

| 路径 | 内容 |
|---|---|
| `F:\soft\00selfmade\ecclaw\release\e17-clone\` | E17 干净克隆 + 自足构建 + 出包根（`release\staging` / `release\dist` / `release\eb-cache` 联接） |
| `F:\soft\00selfmade\ecclaw\release\e17-clone\release\dist\ecclaw-0.2.0-setup.exe` | E17 首包（NSIS 安装包） |
| `F:\soft\00selfmade\ecclaw\release\e17-clone\release\dist\win-unpacked\` | 免安装目录 |
| `C:\Temp\ecclaw-verify\e17-clone-build.log` | 克隆 → 构建 → 出包全链日志 |
| `C:\Temp\ecclaw-verify\e17-{install,build,pack}.out` / `.err` | 各阶段原生输出 |
| `C:\Temp\ecclaw-verify\e17-install.ps1` | 静默安装探针（私有虚拟桌面） |
| `C:\Temp\ecclaw-verify\ec12-uninstall.ps1` | 静默卸载探针（沿用 E12/E13/E14 同款） |
| `C:\Temp\ecclaw-verify\ec11-installed-verify.mjs` | 安装树校验 + 安装件引擎实跑 OCR |
| `C:\Temp\ecclaw-verify\ec11-installed-smoke.cjs` | 7 页签 CDP 冒烟 |
| `C:\Temp\ecclaw-verify\e17-*.json` / `e17-*.log` | 装后验证与冒烟输出 |
| `C:\Temp\ecclaw-verify\e17-install-verify-smoke.log` | **装后验收全链日志**（安装 → 校验+OCR → 7 页签冒烟 → 字节比对 → 归档） |
| `C:\Temp\ecclaw-verify\e17-install-probe.out` / `.err` | 静默安装探针的 stdout / stderr（**分离重定向**，见 §十第 6 条） |
| `C:\Temp\ecclaw-verify\e17-installed-verify.json` | 装后校验 + **安装件引擎实跑 OCR** 结果（`ok:true`，「空调密封圈」conf 61） |
| `C:\Temp\ecclaw-verify\e17-installed-smoke.json` | **7 页签 CDP 冒烟**结果（`ok:true`，23 项检查，`distinct=7/7`） |
| `C:\Temp\ecclaw-verify\e17-eol-experiment.mjs` | **CRLF vs LF 受控实验**脚本（§4.2） |
| `C:\Temp\ecclaw-verify\e17-watch-pack.ps1` | 首包落盘守望脚本 |
| `F:\soft\00selfmade\ecclaw\release\ecclaw-0.2.0-setup-e17.exe` + `.sha256` | **归档首包**（323,666,717 B；不覆盖 12-15 留档的 `ecclaw-0.2.0-setup.exe`） |

**权威台账**：`task.md` 第二百三十八阶段 · `README.md` §5.230 · 本报告。

---

## 十、本轮工具坑

1. **PowerShell 函数里的 `Write-Output` 会污染返回值** —— 探针脚本里日志函数若用 `Write-Output`，则 `return $exitCode` 的返回值会变成「日志行 + 退出码」的数组，比较时必然误判失败（本轮第一版脚本就栽在这里：克隆其实 exit 0，却被判成「clone failed」）。**日志一律走 `Write-Host`，退出码走脚本级变量。**
2. **NSIS 静默安装可用**（`setup.exe /S`）—— E12/E13/E14 都走了交互式 MUI 向导，本轮改用 `/S` + 私有虚拟桌面，**全程不抢用户前台**，且不会触发结束页默认勾选的「运行 ecclaw」自动拉起（装完 0 个残留进程）。
3. **安装前必须先杀掉 ecclaw 进程** —— 安装器的 `customCheckAppRunning`（`tools/nsis-custom-check-app-running.nsh`）会按进程名找 `ecclaw.exe`，命中后走模板原始实现（spawn powershell 探测安装目录内进程）⇒ 残留实例会让安装器停在确认页。
4. **卸载器 0.1 s 就返回，实际删除由子进程完成** ⇒ 卸载后必须轮询到「文件数 / 字节数连续 3 轮不变」或目录 ABSENT 再进下一步（E13/E14 同款坑，本轮沿用）。
5. **被 `.gitignore` 忽略的陈旧编译残留会劫持模块解析** —— `electron/shared/*.js` 被 ignore ⇒ **干净克隆里根本没有** ⇒ 主仓与克隆构建出来的**不是同一份产物**，且主仓那份**多一个模块**。判别性实验：把两个陈旧 `.js` 临时改名 → 主仓重建 → 产物立刻与克隆**逐字节同哈希**。**凡「主仓构建 vs 干净克隆构建」对不上，先查被 ignore 的残留**（`git status --ignored` 才看得到）。
6. **`DllImportAttribute` 没有 `CharType` 属性** —— 写虚拟桌面 / 原生调用的 C# 时正确写法是 `CharSet = CharSet.Unicode`；写成 `CharType` 会让 `Add-Type` **编译失败**，脚本在**安装启动之前**就退出 ⇒ 表现为「静默 0 秒返回」的假绿。配套铁律：**子进程 stdout 必须与 stderr 分离重定向到文件** —— 用 `2>&1` 合并后，错误消息会混进 `$out`，随后正则抓 `KEY=` 全部落空，看起来像「脚本什么都没输出」。
7. **受控实验脚本的「归一化后比较」陷阱** —— 想把 LF 转成 CRLF，若写成「先归一化再比较，相同就跳过」，**纯 LF 文件会被判成「本来就相同」而全部跳过**（本轮第一版实验 `converted=0`，实验假做）。**转换条件必须按「目标状态」判定**，不是按「与源状态是否不同」判定。
8. **`pnpm install` 在本机极慢** —— 克隆内 439 包复用也要 **589 s**（约 10 分钟），staging 的 `--prod` 安装 371 包约 **3m 51s**；`electron-vite build` 反而只要 **3.5 s** ⇒ **出包/装包链路的时间几乎全在依赖安装上**，排期时先估这一步。

---

*本报告随 E17 批次入库；`handoff-*.md` 不入库。*
