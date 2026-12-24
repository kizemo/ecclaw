# 电商工具箱整合 · E11 批次报告（瘦身安装包 + 真机装机验收 + 入库清单）

> 日期：2026-12-24 · 批次：E11（计划 `docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md` 阶段序列 E0–E8 之后的顺延批次） · 前序交接：`handoff-ecclaw-ecommerce-e8-2026-12-24.md`
> 本报告数值**全部为盘上回读实测**，不以摘要抄录为准。
> **〔E16 勘误 · 2026-12-24〕** 本报告把机器级安装落点记为 `D:\Program Files\ecclaw`（L66 / L72 / L158 / L166 / L181 / L197 共六处断言），**该落点记载不成立** —— 本机「程序文件」目录**未被重定向**，真实机器级落点是 `C:\Program Files\ecclaw`（E14 实测：`ProgramFiles` / `ProgramFilesDir` / `ProgramW6432` 全指向 `C:\Program Files`，且 `C:\Program Files` 与 `D:\Program Files` 均为真实目录、非 junction）。**原正文一字未改**（保留取证原文），L82 / L102 为原始日志摘录亦不改。依据：`docs/ecommerce-integration/ec-14-report.md` §五、`docs/ecommerce-integration/ec-16-gitattributes-convergence-report.md`。

---

## 一、背景与本批次范围

E8 收官时留下的三项顺延工作（`docs/ecommerce-integration/ec-8-report.md` §十一「下一步」）：① 用户逐文件点名入库；② 真机装机验收；③ 可选瘦身安装包。

本批次（E11）的定位是**不新增产品功能**，只把这三件事各推进一步：

| 项 | 计划顺序 | 本轮结果 | 状态 |
|---|---|---|---|
| ③ 瘦身安装包 | 最后 | 渲染层 OCR 资产（4 个文件 / 8,082,873 B）从**安装包**排除，仓库内保留；重打包 + 负向护栏 | ✅ 已完成并实测 |
| ② 真机装机验收 | 次之 | 真机静默安装 → 校验安装树 → **安装件**引擎实跑 OCR → 安装件 7 个页签 CDP 冒烟 **23/23 全绿** | ✅ 已完成并实测 |
| ① 用户逐文件点名入库 | 最先 | 逐文件清单（7 批 / 逐行路径 + 字节 + sha256 前 16 位）已落盘 | ⏸ **待用户点名**：本轮**不 commit / 不 push**（家规：未获逐文件点名不 commit） |

**红线（全部保持）**：未接 shaozhuangai.com 任何接口 / 账号 / 计费 · 零新增 npm 依赖（`package.json` / `pnpm-lock.yaml` 字节未动）· 零新增 MCP server（宿主 MCP 工具数仍 27）· GUI 一律沙箱虚拟桌面跑、不抢前台 · 探针只写 `C:\Temp\ecclaw-verify\` · 打包产物留在项目内 `release/`（已 gitignore）· 禁 `git add -A` / `git add .`。

---

## 二、瘦身改动：只从安装包排除，仓库内保留

### 2.1 判定依据（三条实测证据）

1. **产品代码只引用 OCR 的 Node 运行时**：`electron/main/ecommerce/creative-panel.ts` 用 `createRequire(resources/ecommerce/vendor/ocr/node/anchor.cjs)` 加载 `vendor/ocr/node/node_modules/tesseract.js`，其引擎文件来自 `tesseract.js-core` 自带的 `tesseract-core-lstm.wasm.js`。
2. **渲染层构建产物零命中**：`out/renderer` 对 `vendor/ocr` / `tesseract.min` / `worker.min` **0 命中** ⇒ 浏览器端 OCR 资产当前无任何渲染层引用。
3. **`core/**` 与生产运行时同名同尺寸，纯重复**：`vendor/ocr/core/tesseract-core-lstm.wasm.js` = **3,954,181 B**，与 `vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js` **同名同尺寸**；`core/tesseract-core-simd-lstm.wasm.js` 同理。

### 2.2 改动（2 个文件）

| 文件 | 字节 / sha256 前 16 位 | 改动 |
|---|---|---|
| `electron-builder.yml` | 5,470 B `76DC1569C2F8A8AA` | `files` 列表**末尾**追加 3 条排除：`- '!resources/ecommerce/vendor/ocr/core/**'`、`- '!resources/ecommerce/vendor/ocr/tesseract.min.js'`、`- '!resources/ecommerce/vendor/ocr/worker.min.js'` + 机制注释（排除位置规则同 E8：必须排在 `resources/**/*` 之后，因为 electron-builder 的 `files` 语义是「后匹配者胜」） |
| `tools/build-win-package.cjs` | 11,016 B `EFF68B4D19AC5E6E` | 新增 `mustNotHave` **4 条负向护栏**（上述 4 个渲染层资产若进包 ⇒ 打包失败退出，不再静默产出坏包）+ 新增「瘦身负向清单」打印段 |

**仓库内的 4 个文件全部保留**（E5 门禁校验其 sha256）：将来若要做渲染层 OCR，可直接复用，无需重新拉取上游资产。**只改了「装什么进包」，没改「仓库里有什么」。**

---

## 三、打包实测（瘦身版）

`node tools/build-win-package.cjs` ⇒ **PACK_EXIT=0**（总耗时 **7m30.8s**，其中 `pnpm install --prod` **4m33.9s**，371 个包全部 reused、0 网络下载）。

| 项 | E11 实测 | 对照 E8（`ec-8-report.md` §七） |
|---|---|---|
| 安装包 `release/dist/ecclaw-0.2.0-setup.exe` | **323,668,460 B**（sha256 `DD2C6E1D6E9092D4…`，mtime 2026-12-24 12:39:27） | E8 326,550,042 B ⇒ **−2,881,582 B（−2.75 MiB，压缩后）** |
| 免安装目录 `release/dist/win-unpacked` | **26,377 文件 / 793,825,151 B** | E8 26,381 文件 / 801,908,024 B ⇒ **−4 文件 / −8,082,873 B（−7.71 MiB）** |
| `resources/ecommerce`（包内） | **252 文件 / 38,999,584 B** | E8 256 文件 / 47,082,457 B ⇒ **−4 文件 / −8,082,873 B** |
| afterPack 裁剪 | **1,927 文件 / 21.44 MB** | 与 E8 **逐项一致**（openclaw/docs 1,299 / 18.08 MB、非 openclaw 的 md/mdx/txt 370 / 2.57 MB、样式源码 258 / 0.80 MB）⇒ 瘦身的 4 个文件在 `resources/` 下，不在裁剪范围 |
| 验收清单 | **9/9 全 OK** | 与 E8 同（9 条，含 2 条 OCR 生产运行时断言） |
| 瘦身负向清单 | **4/4 全 OK**（4 个渲染层资产均**不在**包内） | 本轮新增 |

**归因自洽**：省下的体积 **恰好等于**被排除的 4 个文件之和（8,082,873 B），多一个文件都没有少 ⇒ 排除规则只命中目标资产、未误伤；E8 的 OCR 生产运行时（187 文件 / 36,494,866 B）**仍完整在包内**。

---

## 四、真机装机验收（E8 遗留项，本轮闭合）

### 4.1 装机口径

安装器在**私有虚拟桌面**上以 `/S` 静默启动（铁律 15：不抢前台；即便弹出界面也只落在该虚拟桌面上）。本机环境：

- `EnableLUA = 0`（UAC 已关闭）⇒ 安装器**自动提权** ⇒ 按**机器级**安装，落 `D:\Program Files\ecclaw`（本机「程序文件」目录被重定向到 D 盘；`$PROGRAMFILES` 环境变量仍是 `C:\Program Files`，安装器走的是 shell 目录 API）。
- 卸载登记项写入 **HKLM**（`ecclaw 0.2.0` / `DisplayVersion 0.2.0`），HKCU 无对应项。

| 项 | 实测 |
|---|---|
| 安装器退出码 | **0**（外层进程耗时 213.2 s：载荷解包 + 落盘 2.6 万个文件） |
| 安装目录 | `D:\Program Files\ecclaw` |
| 安装树规模 | **26,378 文件 / 794,003,153 B**（比免安装目录多 1 个文件 = `Uninstall ecclaw.exe` **178,002 B**） |
| 主程序 | `ecclaw.exe` **249,788,928 B**（与 E8 记录逐字节一致） |
| 快捷方式 | ⚠️ **未创建**开始菜单 / 桌面快捷方式（见 §七·①） |

### 4.2 安装件校验 + **安装件引擎**实跑 OCR

探针 `C:\Temp\ecclaw-verify\ec11-installed-verify.mjs`（对**安装目录**做校验，不看仓库副本）⇒ **`"ok": true`**：

```json
{"install":"D:\\Program Files\\ecclaw","app":"D:\\Program Files\\ecclaw\\resources\\app","ok":true,
 "installedExe":true,"missing":[],"leaked":[],
 "ecommerce":{"files":252,"bytes":38999584},
 "ocrVendor":{"files":194,"bytes":38286475},
 "ocrRuntime":{"files":187,"bytes":36494866},
 "skills":["ecommerce-fact-guard","ecommerce-knowledge-base","ecommerce-link-planning",
           "ecommerce-reporting","ecommerce-video-studio","ecommerce-visual-studio","ecommerce-workflow"],
 "ocr":{"ok":true,"text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}}
```

- `missing: []` —— 18 条关键文件（主进程产物 / 渲染层页面 / MCP 与画布宿主 / 两个平台包运行时 / OCR 生产运行时 / 中文语言包 / 7 个内置电商技能包 / ATTRIBUTION）**全部在位**。
- `leaked: []` —— 4 个被瘦身的渲染层 OCR 资产**确实不在安装树里**（瘦身目标达成）。
- `ocr.exact: true, confidence: 61` —— 用**安装件内的引擎**跑 E5 同一夹具图（2,907 B），识别结果「空调密封圈」与 E5 仓库侧基线、E8 包内基线**三方完全一致** ⇒ **装机后参考图 OCR 可用**。

### 4.3 安装件 7 个页签 CDP 冒烟（**23/23 全绿**，exit 0）

探针 `C:\Temp\ecclaw-verify\ec11-installed-smoke.cjs`：在私有虚拟桌面启动**安装目录里的** `ecclaw.exe`（带 `--remote-debugging-port`），经 CDP 点活动栏「电商」入口 → 进电商工具箱 → 逐个点开 7 个子页签，断言「**期望面板真的出现**」（不是「主区域非空」）+ 面板内容非空 + 关键页签含预期标识 + 7 个面板内容互不相同。

| 检查项 | 结果 |
|---|---|
| 沙箱实例启动 / CDP 目标就绪 | ✅ pid=336044 · `file:///D:/Program%20Files/ecclaw/resources/app/out/renderer/index.html?…` |
| 活动栏「电商」入口 → `ecom-view` → 7 个页签齐全 | ✅ |
| 页签 collect（数据采集） | ✅ 面板长 514 |
| 页签 linkplan（链接企划） | ✅ 面板长 434 |
| 页签 creative（创作） | ✅ 面板长 695 |
| 页签 videokb（视频知识库） | ✅ 面板长 862 |
| 页签 searchpush（搜推发布） | ✅ 面板长 854 |
| 页签 reports（经营报告） | ✅ 面板长 492 |
| 页签 workflow（联动工作流） | ✅ 面板长 296 |
| 7 个面板内容互不相同 | ✅ `distinct = 7/7` |

---

## 五、门禁复跑（与 E8 基线逐项等值）

| 项 | 实测 | 与 E8 基线 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 FAIL=0 WARN=3**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`），exit 0 | 逐项等值 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**，exit 0 | 逐项等值 |

**未重跑 `tsc` / `electron-vite build` / L1 全量**：本轮**零 TS / 零 `src/` 改动**（只改 `electron-builder.yml` 与 `tools/build-win-package.cjs`），构建产物 `out/` 与 E8 收官基线一致；L1 全量（122 套 / 3969 PASS / 0 FAIL / 5 SKIP / 0 红）沿用 E8 收官基线。**门禁全绿不等于装机可用** —— 本轮补的正是装机这一环。

---

## 六、入库清单（待用户逐文件点名）

清单：**`docs/ecommerce-integration/ec-11-commit-manifest.md`**（45,442 B `0DD96CB5FD1A0D38`，567 行，由 `C:\Temp\ecclaw-verify\ec11-make-manifest.cjs` 生成；共列 **481** 个待入库文件 = 27 条 ` M` 已跟踪修改 + 454 条 `??` 未跟踪新增，清单文件自身已排除）。

- 生成方式：`git status --porcelain -uall -z`（**零通配符**），逐行给出 `状态 ⇥ 路径 ⇥ 字节 ⇥ sha256 前 16 位`。
- 分 **7 批**：① 电商资源与内置技能包 ② 平台包 ③ 主进程 / 预加载 / 共享契约 ④ 渲染层视图 ⑤ 工具与 GUI 套件 ⑥ 文档与门禁台账 ⑦ 仓库根配置与台账。
- 会话执行口径：按清单里的**精确路径**逐个 `git add -- <路径…>`；**禁** `git add -A`、`git add .`、`git add <目录>` 这类通配 / 目录级点名。
- 两个高风险项（漏了会静默出问题）：`resources/ecommerce/vendor/ocr/node/node_modules/**`（196 文件 / 36,506,022 B，OCR **生产运行时**，`.gitignore` 已反忽略）与 `electron-builder.yml` + `tools/build-win-package.cjs` 末尾的打包规则。
- 不入库（`.gitignore` 已排除）：`reports/` · `release/` · `handoff-*.md` · `prompt-*.md`。

---

## 七、诚实清单

① **静默安装没有创建开始菜单 / 桌面快捷方式**（NSIS 的 MUI 结束页在 `/S` 下被跳过）——交互式安装才是完整形态；本轮走的是无人值守静默路径，所以快捷方式缺席。这是**静默安装的口径差异**，不是安装失败（安装树 / 卸载项 / 主程序全部到位）。下一棒若要验证快捷方式，需交互式跑一次。
② **界面验收口径是 DOM 断言**（面板是否出现、内容是否非空、是否互不相同），**未做逐像素肉眼观感验收**。
③ **未用安装件跑全套 7 个 GUI 套件**（L1 117/122 套是仓库侧跑的，不是在装好的机器上跑的）——本轮只做了 7 个页签的定点冒烟。
④ **L1 全量未重跑**，沿用 E8 收官基线（理由见 §五）。
⑤ **瘦身的 4 个文件仍在仓库里**（E5 门禁校验其 sha256）。将来若要启用渲染层 OCR，必须把 `electron-builder.yml` 里那 3 条排除改回 include，并重跑打包 + 验收清单 —— 否则会得到一个「仓库里有、包里没有」的坏包。`tools/build-win-package.cjs` 的 4 条负向护栏会在那种情况下**主动让打包失败**（这是有意设计）。
⑥ **ffmpeg.wasm（`@ffmpeg/core` 0.12.10，GPL-2.0-or-later）仍未落盘**（E8 已批准、待真实视频合成代码路径触发落盘；触发时须取上游正版 + NOTICE/LICENSE + sha256 登记）。
⑦ **未 commit / 未 push**，整个电商整合（E0–E11）在盘上仍为未跟踪 / 已修改状态。
⑧ **本轮我自己写错的探针期望，不是产品缺陷**：初版校验探针把「电商创意技能包 `ecommerce-creative`」列进必备清单、并按 8 个技能包计数 —— 实测**仓库、免安装目录、安装树三处一致地只有 7 个 `ecommerce-*` 技能包**（`fact-guard` / `knowledge-base` / `link-planning` / `reporting` / `video-studio` / `visual-studio` / `workflow`），本仓库**不存在** `ecommerce-creative` 技能包。修正探针期望后 `missing: []`。E8 台账里「`resources/skills/ecommerce-*` 8 件」的口径应读作「8 个技能目录（含 `canvas`）」，以盘上回读为准。
⑨ **瘦身护栏的覆盖范围**：负向清单只管「渲染层 OCR 资产不得进包」；「OCR 生产运行时不得被误删」由 E8 的 9 条验收清单兜住。两者共同构成打包期的双向护栏。
⑩ **`/S` 静默安装会提权**（本机 UAC 已关闭故无感）；在 UAC 开启的机器上，静默安装路径可能因提权交互而需要人工批准。

---

## 八、已验证 / 推断 / 未验证

**已验证（盘上实测，有日志或可复算）**
- 瘦身生效：免安装目录比 E8 少 4 文件 / 8,082,873 B；安装树 `leaked: []`。
- 打包通过：PACK_EXIT=0，验收清单 9/9 + 瘦身负向清单 4/4。
- 真机装机：安装器 exit 0，落地 `D:\Program Files\ecclaw`，26,378 文件 / 794,003,153 B，HKLM 卸载项 `ecclaw 0.2.0`。
- 装机后 OCR 可用：安装件引擎识别「空调密封圈」exact=true / conf 61 / 夹具 2,907 B。
- 装机后界面可用：7 个页签 CDP 冒烟 23/23 全绿，7 个面板内容互不相同。
- 门禁无回归：电商自测 1486/0/3、GUI 套件自测 219/0，与 E8 基线逐项等值。
- 零新增依赖、零新增 MCP server、未接少壮官网。

**推断（由实测推导，未单独复验）**
- 安装包体积只省下 2.75 MiB 而非 7.71 MiB，是因为被排除的是已压缩度很高的 `.wasm.js` / minified JS，二次压缩收益有限（推断，未做压缩率对比实验）。
- 静默安装落在 `D:\Program Files\ecclaw` 而非 `%LOCALAPPDATA%\Programs\ecclaw`，推断与「UAC 关闭 ⇒ 自动提权 ⇒ 按机器级路径安装」及本机程序文件目录重定向到 D 盘有关（未做逐条归因实验）。

**未验证**
- 逐像素肉眼观感验收。
- 交互式安装（快捷方式、结束页、卸载流程）全流程。
- 用安装件跑全套 GUI 套件（L1）。
- 卸载器实际卸载效果（`Uninstall ecclaw.exe` 存在但未执行卸载验证）。
- 本轮改动入库后的「干净克隆 → 全新安装」链路（等入库后由用户点名前的清单确认）。

---

## 九、证据绝对路径

- 安装包：`F:\soft\00selfmade\ecclaw\release\dist\ecclaw-0.2.0-setup.exe`（323,668,460 B，sha256 `DD2C6E1D6E9092D4…`）
- 免安装目录：`F:\soft\00selfmade\ecclaw\release\dist\win-unpacked\`
- 安装树：`D:\Program Files\ecclaw\`（含 `Uninstall ecclaw.exe`）
- 打包日志：`C:\Temp\ecclaw-verify\ec11-pack.log`
- 装机日志：`C:\Temp\ecclaw-verify\ec11-installed-verify.log` · `C:\Temp\ecclaw-verify\ec11-installed-smoke.log`
- 探针：`C:\Temp\ecclaw-verify\ec11-install.ps1` · `ec11-start-installed.ps1` · `ec11-installed-verify.mjs` · `ec11-installed-smoke.cjs` · `ec11-make-manifest.cjs`
- 夹具：`F:\soft\00selfmade\ecclaw\tools\fixtures\ecommerce\e5-ocr-fixture.png`（2,907 B，识别「空调密封圈」conf 61）
- 本报告：`F:\soft\00selfmade\ecclaw\docs\ecommerce-integration\ec-11-report.md`
- 入库清单：`F:\soft\00selfmade\ecclaw\docs\ecommerce-integration\ec-11-commit-manifest.md`
- 台账：`F:\soft\00selfmade\ecclaw\docs\relay\c46-gate-baseline.md` §四十四 · `F:\soft\00selfmade\ecclaw\task.md` 第二百三十二阶段
- 交接：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-ecommerce-e11-2026-12-24.md`（仓库根，gitignored 不入库）

---

## 十、本轮工具坑（留给下一棒）

1. **`CreateProcess` 的 `lpApplicationName` 不能带引号**：写成 `'"' + $exe + '"'` 会返回 **ERROR_INVALID_NAME (123)**；必须传**裸路径**，命令行里再自己加引号。已实测三组对照（A 引号失败 / B 引号失败 / C 裸路径成功）。
2. **`GetLastWin32Error()` 要紧跟 P/Invoke 读取**：写在 `throw` 的字符串插值里会被运行时调用改写，报出来的错误码可能是假的（本次一度把真实原因掩盖成 123）。
3. **静默安装落地路径不等于 `%LOCALAPPDATA%\Programs`**：本机安装器按机器级落到 `D:\Program Files\ecclaw`（程序文件目录被重定向到 D 盘 + UAC 关闭自动提权）。**查安装结果要从「卸载项 + `ecclaw.exe` 位置 + 快捷方式」三处同时确认**，只查 C 盘会误判成「没装上」。
4. **静默安装不建快捷方式**（MUI 结束页被 `/S` 跳过），别把「无快捷方式」当安装失败。
5. **`/S` 静默安装会提权**：UAC 开启的机器上需要人工批准；本机 `EnableLUA=0` 故无感。
6. **electron-builder `files` 的排除同样受「后匹配者胜」约束**：新加的排除必须排在 `resources/**/*` 之后，否则会被自动插入的 `'!**/node_modules/**'` 之类的规则反超。
7. **README 段号必须先 grep 再写**：`5.222`（E5）与 `5.223`（E8）已被占用 ⇒ 本轮用 `5.224`，且 §5.x 段在 README **中部**（L7180 附近，`## 6.` 之前），不是文件末尾。
8. **打包与装机都是长任务**：打包 ~7.5 min、装机 ~213 s，必须后台跑并等完成通知，别用前台命令硬等。

---

## 十一、下一棒建议

1. **用户逐文件点名** → 按 `ec-11-commit-manifest.md` 的 7 批清单逐个 `git add -- <精确路径>` → commit（**push 需另行授权**）。
2. 入库后做一次**干净克隆验证**：`git clone` 到临时目录 → `pnpm install --prod` → 打包 → 安装 → 跑 OCR 与 7 页签冒烟，验证「不依赖本机残留状态」。
3. 交互式装一次（人工点完 NSIS 界面），补齐快捷方式 / 结束页 / 卸载流程的验收缺口。
4. 可选：用安装件跑 L1 全量 GUI 套件，把「装好的机器」与「仓库侧」两条证据对齐。
