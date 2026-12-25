# 电商工具箱整合 · E29 批次报告（E28 重出包真机装机复验 + 安装树全量逐文件对账）

> 本轮是**顺延批次 E29**，承接 E28 交接卡 §八 第 1 条（E28 报告 §七 第 1 条同指）「**新哈希包的真机装机复验**」。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**），把 E28 诚实清单第 2 条「新哈希 `1EEC6D7C…` 包**未做真机装机验收**」补齐；并在 E27 的 A–G 七步装机链之外**新增 Step H**（安装树 ↔ `release\dist\win-unpacked` **全量逐文件 sha256 对账** + 探针残留核对），把 E28 诚实清单第 3 条「正例『进包』证据止于清单口径，**未逐文件核对安装树全量文件**」一并闭合。

---

## 一、背景（为什么要做这一批）

- E26 把 `electron-builder.yml` 的 `files:` 从 `resources/**/*` 整棵通配收窄为 **8 条显式顶层条目**，并加第 **0.7 步** `checkResourcesSourcePinning` fail-closed 闸门。
- E27 对 E26 新包（`ACC942B0…`）做了真机装机验收（A–G 七步全绿），但**没有动过出包链路本身**。
- E28 用真实 `pnpm dist` 跑通负例 / 正例 / 还原三段实弹，钉死闸门从「只跑过模拟」升级为「真实出包链路层」结论；但 E28 **重出了一个新包**（`1EEC6D7C…`，与 E27 验收过的 `ACC942B0…` 字节不同、源码同源），并把「**新哈希未装机回归**」写成诚实清单第 2 条。
- E28 诚实清单第 3 条同指：正例「进包」证据止于清单口径（`resources/app/{out,resources}` 343 文件），**未逐文件核对安装树全量文件**。
- 本轮目标：① 用 E27 **同口径 A–G 七步**把新哈希包装机回归补齐；② 追加 **Step H** 做安装树全量逐文件对账，把第 3 条一并闭合。

---

## 二、本轮目标逐条（8 项全达成）

| # | 目标 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | 静默卸载旧装（E27 装的 E26 包） | ✅ | `UNINSTALL_CLEAN=True`；安装树 **ABSENT / 0 文件**；HKCU 卸载项清空；`%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B 逐值等值**（未误删） |
| 2 | 静默安装 E28 重出包（用户级 `/S`，私有虚拟桌面） | ✅ | `SETUP_EXIT=0`（**66.7 s**）；装后 **26,378 文件 / 793,996,215 B**；`ecclaw.exe` + `Uninstall ecclaw.exe` 齐；HKCU `ecclaw 0.2.0` / `0.2.0` / `/currentuser`；残留进程 **0** |
| 3 | 装后安装树校验 + **安装件引擎**实跑 OCR | ✅ | `ok:true` · `missing:[]` · `leaked:[]`；ecommerce 252 / 39,001,595 B；ocrVendor 194 / 38,287,981 B；ocrRuntime 187 / 36,494,499 B；7/7 技能包；OCR「**空调密封圈**」`exact:true` · conf **61** |
| 4 | 装后 `resources/app` ↔ 构建指纹清单逐文件核对 | ✅ | `--pack-app=<安装目录>\resources\app` ⇒ **exit 0**：out 一致 **14/14** · resources 一致 **329/329** |
| 5 | 7 页签 CDP 冒烟（安装件 / 私有虚拟桌面 / 端口 9401） | ✅ | `ok:true` · **25/25 检查全过**；`distinct=7/7`；面板长度 `[514,434,695,862,720,492,296]` 与 E14/E17/E24/E27 基线逐值一致；结束残留进程 **0** |
| 6 | 安装件身份指纹 | ✅ | `ecclaw.exe` FileVersion **0.2.0** / ProductVersion **0.2.0.0** / 249,788,928 B；安装件 `out/main/index.js` **1,028,262 B** sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` 与仓库**同哈希**；`resources/app` 整树 **26,355 文件 / 469,624,999 B**（与 E27 逐值等值） |
| 7 | 安装树 `resources/` 顶层钉死核对（Step G） | ✅ | 顶层恰 **8 条目** `automation-scripts,canvas,ecommerce,icon.ico,icon.png,mcp,platform-packages,skills`（`TOP_OK=True`）；整树 **329 文件 / 39,464,540 B**；5 个关键文件 `SHA_SAME=True`；安装件 main bundle 含 `../../resources` + `icon.ico` + `icon.png` |
| 8 | **（本轮新增 Step H）** 安装树 ↔ `win-unpacked` 全量逐文件对账 + 探针残留 | ✅ | installed **26,378 文件 / 793,996,215 B** vs unpacked **26,377 / 793,818,213 B**；**逐文件 sha256 全等 26,377**；仅安装侧多 `Uninstall ecclaw.exe` **1 个**、仅解包侧多 **0**、**内容不一致 0**；`resources/app` 子树两侧 **26,355 / 469,624,999** 逐值等值；`e28-probe*` 残留 **0 / 0**；枚举错误 **0 / 0** |

**结论一句话**：E28 重出的新哈希包 `1EEC6D7C…` **真机装机回归全绿（A–G 七步 + 新增 Step H）**，安装树与构建产物**逐文件全等**（唯一差异是安装器自己的卸载程序），E28 诚实清单第 2、3 条一并闭合。

---

## 三、验收链与口径（A–H 八步）

| 步 | 内容 | 判据 | 本轮实测 |
|---|---|---|---|
| A | 静默卸载旧装（私有虚拟桌面 `ecclaw-e29-uninstall`） | `POST_INSTALL_DIR_EXISTS=False` + `POST_FILES=0` + 卸载项清空 + 用户数据未被误删 | ✅ `UNINSTALL_CLEAN=True` |
| B | 静默安装新包（私有虚拟桌面 `ecclaw-e29-install`，`/S`） | `SETUP_EXIT=0` + `POST_EXE_EXISTS=True` | ✅ 66.7 s |
| C | 装后安装树校验 + 安装件引擎 OCR | `ok:true` / `missing:[]` / `leaked:[]` / OCR 文本命中 | ✅ OCR「空调密封圈」conf 61 |
| D | 装后 `resources/app` ↔ 构建指纹清单 | `out-consistency-check.cjs --pack-app=<安装目录>\resources\app` exit 0 | ✅ out 14/14 · resources 329/329 |
| E | 7 页签 CDP 冒烟（安装件 / 私有虚拟桌面 / 9401） | `ok:true` + 25/25 + `distinct=7/7` | ✅ 面板长度与基线逐值一致 |
| F | 安装件身份指纹 | FileVersion / ProductVersion / main bundle sha256 与仓库同哈希 | ✅ 同哈希 |
| G | 安装树 `resources/` 顶层钉死 | 顶层恰 8 条目 + 5 关键文件 sha256 同仓库 | ✅ `TOP_OK=True` |
| **H** | **（新增）** 安装树 ↔ `win-unpacked` 全量逐文件对账 + 探针残留 | 全等（仅差安装器卸载程序）+ 探针残留 0 | ✅ 26,377 全等 / 不一致 0 |

### 3.1 Step H 为什么必须独立成一步

E28 的「进包」证据只到**清单口径**（`resources/app/{out,resources}` 343 文件），安装树其余约 2.6 万文件（Electron 运行时 + `node_modules`）从未被逐文件核过。Step H 用**独立枚举 + 逐文件 sha256**把整棵安装树与 `release\dist\win-unpacked` 对账，回答两个问题：**装出来的到底是不是打进去的那一份**（内容级）、**还原后有没有探针残留**（洁净度）。

### 3.2 红线（本轮全守）

- **零产品代码改动**：`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动。
- 零新增 npm 依赖；宿主 MCP 工具数恒 **27**；不跑真站套件（`phase3s` / `phase3q`）。
- 探针 / 驱动 / 证据只写 `C:\Temp\ecclaw-verify\`；打包产物只留项目内 `release\`（铁律 24）；**本轮未重出包，未覆盖 `release\dist`**。
- 禁 `git add -A` / `git add .`，逐文件点名提交；**未 push**；`handoff-*.md` 不入库；接力 prompt 会话内直出、不落盘。
- 零断言变更 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。
- 全部 GUI / 安装步骤走**私有虚拟桌面**（铁律 15），不抢用户前台。

---

## 四、证据（逐项实测数字）

### 4.1 装前机况与被测包

| 项 | 实测值 |
|---|---|
| 被测包 | `release\dist\ecclaw-0.2.0-setup.exe` **323,666,756 B** / sha256 `1EEC6D7C8FCC14735AC4182E6853B4B04D282642C33F879A1F8FA2FC3BDBDFBC` / mtime `2026-12-25T09:05:56.3261112+08:00` |
| 对照包（E27 验收过的，已留档） | `release\ecclaw-0.2.0-setup-e26.exe` 323,666,717 B / `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` |
| 装前机况 | E26 包在位：`%LOCALAPPDATA%\Programs\ecclaw` **26,378 文件 / 793,996,193 B**；`%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B** |
| 残留进程 | 0 |
| git | HEAD `c21940f` · 工作树干净 · `origin/main` ahead 54 / behind 0 |

### 4.2 Step A：静默卸载旧装

| 项 | 实测值 |
|---|---|
| 卸载进程 | `UNINSTALL_PROC_STARTED pid=54816 desktop=ecclaw-e29-uninstall`（私有虚拟桌面，不抢前台） |
| 外层退出 | `UNINSTALL_OUTER_EXIT=0`（elapsed 0.1 s，NSIS 卸载器自交还子进程） |
| 安装树 | `POST_INSTALL_DIR_EXISTS=False` · `POST_FILES=0` · `POST_BYTES=0` |
| 卸载注册项 | `POST_UNINSTALL_KEYS=`（**清空**） |
| 用户数据 | `POST_APPDATA_ROAMING=FILES=46282 BYTES=5480038083`（与装前**逐值等值**，未误删）· `POST_APPDATA_LOCAL=ABSENT` |
| 判定 | **`UNINSTALL_CLEAN=True`**（守卫：不为 True 则中止，不进安装） |

### 4.3 Step B：静默安装新包

| 项 | 实测值 |
|---|---|
| 安装进程 | `SETUP_PROC_STARTED pid=189164 desktop=ecclaw-e29-install` |
| 安装器退出 | **`SETUP_EXIT=0`**（elapsed **66.7 s**，与 E27 的 65 s 同量级） |
| 装后安装树 | **26,378 文件 / 793,996,215 B** |
| 可执行件 | `POST_EXE_EXISTS=True` · `POST_UNINSTALLER_EXISTS=True` |
| 卸载注册项 | `HKCU:\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b | ecclaw 0.2.0 | 0.2.0 | "…\Uninstall ecclaw.exe" /currentuser` |
| 用户数据 | `POST_APPDATA_ROAMING=FILES=46282 BYTES=5480038083`（未变） |
| 残留进程 | `POST_RUNNING_ECCLAW=0` |

### 4.4 Step C：安装树校验 + 安装件引擎 OCR

`node ec11-installed-verify.mjs <安装目录>` ⇒

```
{"ok":true,"installedExe":true,"missing":[],"leaked":[],
 "ecommerce":{"files":252,"bytes":39001595},
 "ocrVendor":{"files":194,"bytes":38287981},
 "ocrRuntime":{"files":187,"bytes":36494499},
 "skills":["ecommerce-fact-guard","ecommerce-knowledge-base","ecommerce-link-planning",
           "ecommerce-reporting","ecommerce-video-studio","ecommerce-visual-studio","ecommerce-workflow"],
 "ocr":{"ok":true,"text":"空调密封圈","exact":true,"confidence":61,"fixtureBytes":2907}}
```

⇒ 与 E27 逐值一致（OCR 九方一致口径未变）。

### 4.5 Step D：装后清单核对

`node tools/out-consistency-check.cjs --pack-app=C:\Users\Duanyi\AppData\Local\Programs\ecclaw\resources\app` ⇒ **exit 0**

```
  out: 一致（清单 14 个文件 / 包内 14 个文件）
  resources: 一致（清单扣排除后 329 个文件 / 包内 329 个文件）
OK：安装包 app 目录与构建指纹清单逐文件一致（out/ + resources/）。
```

### 4.6 Step E：7 页签 CDP 冒烟

`node ec11-installed-smoke.cjs <安装目录> 9401` ⇒ `ok:true` · **25 条检查全过** · `distinct=7/7` · 面板长度 `[514,434,695,862,720,492,296]`（与 E14/E17/E24/E27 基线逐值一致）· 启动实例 pid=10808 / desktop=`ecclaw-e11-installed` / cdp=9401 · 结束残留进程 **0**。

### 4.7 Step F：安装件身份指纹

| 项 | 实测值 |
|---|---|
| `ecclaw.exe` | FileVersion **0.2.0** · ProductVersion **0.2.0.0** · **249,788,928 B** |
| 安装件 `out/main/index.js` | **1,028,262 B** / sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` · 与仓库 `out/main/index.js` **同哈希**（`SAME=True`） |
| 安装件 `resources/app` 整树 | **26,355 文件 / 469,624,999 B**（与 E27 逐值等值） |

### 4.8 Step G：安装树 `resources/` 顶层钉死

| 项 | 实测值 |
|---|---|
| 顶层条目 | `automation-scripts,canvas,ecommerce,icon.ico,icon.png,mcp,platform-packages,skills` —— **恰 8 条**（`INSTALLED_RESOURCES_TOP_OK=True`） |
| 资源子树 | **329 文件 / 39,464,540 B** |
| `resources\icon.ico` | 18,363 B · `SHA_SAME=True` |
| `resources\icon.png` | 24,330 B · `SHA_SAME=True` |
| `resources\mcp\host-server.mjs` | 40,746 B · `SHA_SAME=True` |
| `resources\canvas\canvas-tool.mjs` | 12,715 B · `SHA_SAME=True` |
| `resources\platform-packages\taobao\runtime.cjs` | 31,673 B · `SHA_SAME=True` |
| main bundle 引用 | `RESOURCES_REF=True` · `ICO=True` · `PNG=True` |
| 残留进程 | **0** |

### 4.9 Step H（本轮新增）：安装树 ↔ `win-unpacked` 全量逐文件对账

`node e29-tree-reconcile.cjs <安装目录> F:\soft\00selfmade\ecclaw\release\dist\win-unpacked e28-probe` ⇒ exit 0

| 项 | 安装树 | `win-unpacked` |
|---|---|---|
| 文件数 | **26,378** | **26,377** |
| 字节数 | **793,996,215** | **793,818,213** |
| 枚举错误 | **0** | **0** |

对账结果：

| 项 | 实测值 |
|---|---|
| 逐文件全等（相对路径 + 大小 + sha256 三重相同） | **26,377** |
| 仅安装侧存在 | **1** —— `Uninstall ecclaw.exe`（NSIS 卸载程序，本就该多出来，178,002 B） |
| 仅解包侧存在 | **0** |
| 同路径但内容不一致 | **0** |
| `resources/app` 子树 | 两侧 **26,355 文件 / 469,624,999 B**（逐值等值） |
| `resources/app/resources` 子树 | 两侧 **329 文件 / 39,464,540 B**（逐值等值） |
| `e28-probe*` 残留 | 安装树 **0** · 解包树 **0** |

> **独立交叉核对**：同一时刻用 PowerShell `Get-ChildItem -Recurse -File -Force` 独立枚举，得安装树 **26,378 / 793,996,215**、解包树 **26,377 / 793,818,213**，与 Node 遍历结果**逐值一致** ⇒ 两个枚举器互证，对账口径可信（这一点很重要，见 §九 坑 1）。

### 4.10 收口门禁（探针无关，三项恒等）

| 门禁 | 实测值 | 与 E28/E27 终值 |
|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 FAIL=0**（exit 0） | 恒等 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） | 恒等 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 FAIL=0 WARN=3**（exit 0） | 恒等 |

⇒ 零源码改动自证 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。

---

## 五、结论

### 5.1 E28 诚实清单第 2 条闭合：新哈希包已装机回归

E28 重出的包（`1EEC6D7C…`）此前**只有出包链路层证据**，没有装机证据。本轮用 E27 **完全同口径**的 A–G 七步走完：卸旧装干净、装新包 exit 0、安装件引擎 OCR 命中「空调密封圈」（conf 61）、清单核对 out 14/14 + resources 329/329、7 页签冒烟 25/25 且面板长度与历史基线逐值一致、安装件 main bundle 与仓库同哈希、`resources/` 顶层恰 8 条目 ⇒ **新哈希包在真机上的功能表现与 E27 验收过的包一致**。

### 5.2 E28 诚实清单第 3 条闭合：安装树已做全量逐文件对账

此前「装出来的是不是打进去的那一份」只核到 343 文件的清单口径。本轮 Step H 把**整棵安装树 26,378 个文件**与构建产物 `win-unpacked` **逐文件 sha256 对账**：**26,377 个逐字节全等**，唯一差异是安装器自己的 `Uninstall ecclaw.exe`，**零内容不一致、零缺失、零多出**；`resources/app` 子树 26,355 文件两侧逐值等值；`e28-probe*` 残留 **0** ⇒ **还原后的包是干净包，且装出来的内容与打进包的内容完全一致**。

### 5.3 与 E26 / E27 / E28 的对照

| 项 | E26 | E27 | E28 | **E29** |
|---|---|---|---|---|
| `pnpm dist` | exit 0 | 未重跑 | 负例 1 / 正例 0 / 还原 0 | **未重跑**（沿用 E28 产物） |
| 钉死闸门 0.7 | 静默放行 | 未触及 | 真被触发并拦下 | 未触及（已在 E28 闭合） |
| 真机装机验收 | 未做 | ✅ A–G 全绿（对 `ACC942B0…`） | 未做（诚实清单第 2 条） | **✅ A–G 全绿 + Step H 全量对账（对 `1EEC6D7C…`）** |
| 安装树全量逐文件核对 | 未做 | 未做 | 未做（诚实清单第 3 条） | **✅ 26,377 全等 / 不一致 0** |
| 门禁 | 99/0 · 219/0 · 1574/0/3 | 同 | 同 | **同（恒等）** |

---

## 六、未验证 / 诚实清单

1. **已入库记录见交付物回执 / 未 push**：本轮按逐文件点名入库；push 属对外发布类不可逆动作，无授权不做。
2. **机器级（`/allusers` / UAC）安装未验**：本机 `EnableLUA=0`；交互式 MUI 向导未走；逐页肉眼观感未做（E24 / E26 / E27 / E28 同指，仍未闭合）。
3. **安装树总字节与 E27 差 22 B，未逐文件归因**：E27 全新安装 = 793,996,193 B，本轮 = **793,996,215 B**（与 E24 当年记录的 793,996,215 B 一致）。差异**不在 `resources/app`**（两侧均 26,355 / 469,624,999），因此落在 Electron 运行时部分。**推断（未直接证）**：落在 NSIS 卸载程序 `Uninstall ecclaw.exe` 上 —— 它是安装树里**唯一**不来自构建产物的文件（本轮 178,002 B，E27 当轮未单独记录其大小，故无法直接证）。**未做逐文件归因**。
4. **`win-unpacked` 是 E28 还原那次出包的解包目录**：本轮用它作为对账基准；两者同源（`out/main/index.js` 同哈希 + `resources/app` 子树逐值等值），但**未重新出包**复核该目录是否仍与 `release\dist` 的安装包载荷一致。
5. **Step H 首次执行用的是有缺陷的 v1 辅助脚本**：首版把「当前目录」当成相对路径基准，导致同名文件互相覆盖、对账键空间被压缩 ⇒ 首版输出的「19,922 全等 / 不一致 0」**无效**（属假绿）。已修（v2）后**独立重跑**，并用 PowerShell 独立枚举交叉核对文件数逐值一致。详见 §九 坑 1。**A–G 七步不受影响**（与该辅助脚本无关）。
6. **未跑 L1 全量回归**（零断言零套件变更 ⇒ 未达触发条件）；**未跑真站套件**（`phase3s` / `phase3q`）。
7. **交互式安装向导未走**：本轮走 `/S` 静默路径（与 E24/E27 同口径）。
8. **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 七、下一棒建议（按优先级）

1. **机器级（`/allusers` / UAC）安装验收**：本机 `EnableLUA=0`，需在启用 UAC 的机器或虚拟机上验（E24 / E26 / E27 / E28 交接卡同指，四轮未闭合，已成最长挂账项）。
2. **安装树字节差 22 B 的逐文件归因**：在能取到 E27 当轮安装树快照的前提下定位差值文件（当前推断指向 `Uninstall ecclaw.exe`），把诚实清单第 3 条从「推断」升级为「已验证」。
3. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发。
4. **push**：仍待另行授权。

---

## 八、证据路径（全部在盘上，不入库）

| 路径 | 内容 |
|---|---|
| `C:\Temp\ecclaw-verify\e29-install-verify-smoke.ps1` | **本轮新增**驱动脚本（A–H 八步；证据名 `e29-*`；守卫：`UNINSTALL_CLEAN=True` 才进安装、`SETUP_EXIT=0` + exe 存在才往下） |
| `C:\Temp\ecclaw-verify\e29-tree-reconcile.cjs` | **本轮新增** Step H 全量逐文件对账脚本（v2 修正版） |
| `C:\Temp\ecclaw-verify\e29-install-verify-smoke.log` | 整条链路日志（含每步时间戳） |
| `C:\Temp\ecclaw-verify\e29-chain-console.out` · `e29-chain.exit` | 链路控制台输出与退出码（`CHAIN_EXIT=0`） |
| `C:\Temp\ecclaw-verify\e29-uninstall-probe.out` · `.err` | Step A 卸载探针输出（exit 0） |
| `C:\Temp\ecclaw-verify\e29-install-probe.out` · `.err` | Step B 安装探针输出（exit 0） |
| `C:\Temp\ecclaw-verify\e29-installed-verify.json` | Step C 安装树校验 + OCR 结果（`ok:true`） |
| `C:\Temp\ecclaw-verify\e29-installed-pack-check.out` | Step D 清单核对输出（exit 0，out 14/14 · resources 329/329） |
| `C:\Temp\ecclaw-verify\e29-installed-smoke.json` | Step E 7 页签冒烟结果（`ok:true` · 25/25） |
| `C:\Temp\ecclaw-verify\e29-tree-reconcile.json` | **Step H v2** 全量对账结果（26,377 全等 / 不一致 0） |
| `C:\Temp\ecclaw-verify\e29-tree-reconcile-buggy-v1.json` | Step H **v1 缺陷版**输出（留作工具坑存证，结论无效） |
| `C:\Temp\ecclaw-verify\e29-base-out.out` · `e29-base-gui.out` · `e29-base-ecom.out` | 收口门禁三项（99/0 · 219/0 · 1574/0/3） |

- **入库回执**：本轮 3 个 commit —— `781f104` 报告入库（1 文件）· `617ef76` 台账（2 文件）· 本回执（hash 回填，3 文件）；`origin/main` **ahead 56 / behind 0，仍未 push**（push 属对外发布类不可逆动作，无授权不做）。
**权威台账**：`task.md` 第二百五十阶段 · `README.md` §5.242 · 本报告。

---

## 九、本轮工具坑

1. **自写遍历器做逐文件对账时，相对路径的基准必须是「树根」**：首版 `e29-tree-reconcile.cjs` 递归时把**当前目录**当成 `path.relative` 的基准 ⇒ 不同目录下同名文件（如各处的 `index.js`）**键值互相覆盖** ⇒ Map 只剩 19,923 条（真实 26,378 条）⇒ 输出的「19,922 全等 / 不一致 0」是**假绿**。**教训两条**：① 递归函数要把 root 与 current **分两个参数**传；② **任何「全量对账」类结论，必须拿一个独立枚举器（PowerShell `Get-ChildItem`）交叉核对文件数**，两个数对不上就说明遍历器漏了（这正是本轮抓到 v1 的方式：Node 19,923 vs PowerShell 26,378）。
2. **`catch` 静默吞掉枚举错误会掩盖漏检**：v1 的 `catch { return out }` 让任何读目录失败都变成「这片子树不存在」；v2 改为把错误收进 `enumerationErrors` 并输出（本轮实测 installed / unpacked 各 **0** 条错误）。
3. **门禁数字解析勿用宽松正则**（沿用 E28 坑 10）：本轮脚本用 `FAIL\s+(\d+)` 抓汇总，又把测试名文本里的 `RC_FAIL=1` 读成 1 条失败。**权威值看自测脚本自己打的「自测结果：PASS 219 / FAIL 0」行**（本轮 GUI 门禁 exit 0、权威行 219/0）。
4. **前台命令 > 60 s 自动转后台**；后台 `task_output` 看不到被重定向的中间输出 ⇒ 进度用 `Get-Content C:\Temp\ecclaw-verify\e29-install-verify-smoke.log -Tail N` 读。
5. **重出包会覆盖 `release\dist` 里的安装包** ⇒ 本轮**没有重出包**（直接用 E28 还原产物），故 `release\dist\ecclaw-0.2.0-setup.exe` 仍是 `1EEC6D7C…`，E27 验收过的 `ACC942B0…` 仍留档在 `release\ecclaw-0.2.0-setup-e26.exe`。
6. **仓库各台账文件当前是 LF 无 BOM**（`README.md` / `task.md` / `docs/**` 实测 `CRLF=0`、无 BOM），追加内容用 `[IO.File]::WriteAllText/AppendAllText(..., UTF8Encoding($false))`。
7. **`Get-ChildItem` 返回顺序不稳定** ⇒ 比较清单必须先 `Sort-Object`；对账脚本一律用**排序无关**的 Map 比较。
8. **磁盘写入脚本要自带编码自检**：本轮两个新脚本落盘后立即验 ASCII / 无 BOM / `CRLF=0`（实测 11,295 B 与 4,178 B，NONASCII=0、CRLF=0）。
