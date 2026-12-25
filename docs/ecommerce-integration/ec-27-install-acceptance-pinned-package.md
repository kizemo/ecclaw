# 电商工具箱整合 · E27 批次报告（E26 新包真机装机验收：`resources/` 来源钉死后的首次装机回归）

> 本轮是**顺延批次 E27**，承接 E26 交接卡 §七 第 1 条（E26 报告 §九 第 2 条同指）「**E26 新包真机装机复验**」。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` 零改动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**），只把 E26 `pnpm dist` 出的真包在真机上重走一遍「卸旧装 → 静默装 → 装后验证」，并**新增 Step G** 专门核对 `files:` 收窄为 8 条显式顶层条目后安装树里的 `resources/` 顶层条目与关键文件。

---

## 一、背景（为什么要做这一批）

- E26 把 `electron-builder.yml` 的 `files:` 从 `resources/**/*` 整棵通配**收窄为 8 条显式顶层条目**（6 目录 + 2 图标），并加了出包第 0.7 步 fail-closed 闸门；E26 报告只做了**机器级**核对（`--pack-app` 指向 `win-unpacked`、`--setup-exe` 指向载荷 zip），明确写着「新包真机装机复验未做」。
- 上一次真机装机验收是 **E24**（对 E23 包，安装树 26,378 文件 / 793,996,215 B）。
- 本轮目标：对 E26 新包（`release\dist\ecclaw-0.2.0-setup.exe`，**323,666,717 B** / sha256 `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` / mtime `2026-12-25T01:15:14`）做真机装机验收，确认 `files:` 收窄后装到真机仍全绿（尤其 `icon.ico` / `icon.png` 与 `resources/mcp` 在安装树里存在且与仓库同哈希）。

---

## 二、本轮目标（已完成）

| # | 目标 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | 静默卸载旧装（E24 装的 E23 包） | ✅ | 安装树 **26,378 文件 / 793,996,215 B → 0 文件 / 0 字节 / 目录不存在**；HKCU 卸载项 `792bbb91-…` **ABSENT**；`%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B 逐值等值**（未误删）；`UNINSTALL_CLEAN=True` |
| 2 | 静默安装 E26 新包（用户级 `/S`） | ✅ | `SETUP_EXIT=0` / **65 s**；装后 **26,378 文件 / 793,996,193 B**；`ecclaw.exe` + `Uninstall ecclaw.exe` 齐；HKCU 项 `ecclaw 0.2.0` `/currentuser` 就位；**残留进程 0** |
| 3 | 装后安装树校验 + **安装件引擎**实跑 OCR | ✅ | `ok: true` · `missing: []` · `leaked: []` · 7 技能包齐；OCR 识别「**空调密封圈**」`exact: true` · confidence **61** |
| 4 | 装后 `resources/app` ↔ 构建指纹清单逐文件核对 | ✅ | `--pack-app=<安装目录>\resources\app` ⇒ **exit 0**：`out: 一致 14/14` · `resources: 一致 329/329` |
| 5 | 7 页签 CDP 冒烟（安装件 / 私有虚拟桌面） | ✅ | `ok: true`，**25 / 25 检查全过**；`distinct=7/7`；面板长度 `[514,434,695,862,720,492,296]` 与 E14/E17/E24 基线**逐值一致**；结束残留进程 **0** |
| 6 | 安装件身份指纹 | ✅ | `ecclaw.exe` FileVersion **0.2.0** / ProductVersion **0.2.0.0** / 249,788,928 B；安装件 `out/main/index.js` **1,028,262 B** / sha256 `E4F19DCA…` **与仓库同哈希**；`resources/app` 整树 26,355 文件 / 469,624,999 B |
| 7 | **（本轮新增 Step G）** 安装树 `resources/` 顶层条目钉死核对 | ✅ | 安装 `resources/app/resources` 顶层恰为 8 条目 `automation-scripts,canvas,ecommerce,icon.ico,icon.png,mcp,platform-packages,skills`（`TOP_OK=True`）；5 个关键文件（`icon.ico` / `icon.png` / `mcp/host-server.mjs` / `canvas/canvas-tool.mjs` / `platform-packages/taobao/runtime.cjs`）**全部存在且与仓库 SHA 相同**；安装件 main bundle 仍含 `../../resources` + `icon.ico` + `icon.png` 图标路径 |

---

## 三、验收链与口径

- **全程私有虚拟桌面**（铁律 15）：卸载器桌面 `ecclaw-e26-uninstall`、安装器桌面 `ecclaw-e26-install`、冒烟实例桌面 `ecclaw-e11-installed`（沿用 E17/E24 同款参数），**不抢前台**。
- **沿用 E17/E12/E11 三支探针，仅新增驱动**：
  1. **A 静默卸载**：`C:\Temp\ecclaw-verify\ec12-uninstall.ps1`
  2. **B 静默安装**：`C:\Temp\ecclaw-verify\e17-install.ps1`
  3. **C 安装树校验 + 安装件引擎 OCR**：`C:\Temp\ecclaw-verify\ec11-installed-verify.mjs`
  4. **D 装后清单核对**：`node tools/out-consistency-check.cjs --pack-app=<安装目录>\resources\app`
  5. **E 7 页签 CDP 冒烟**：`C:\Temp\ecclaw-verify\ec11-installed-smoke.cjs`（端口 9401；`ECCLAW_SANDBOX=1`）
  6. **F 身份指纹**：安装件 exe 版本 + `out/main/index.js` sha256 ↔ 仓库产物
  7. **G（本轮新增）资源钉死核对**：安装树 `resources/` 顶层 8 条目恒等 + 关键文件 sha256 ↔ 仓库 + main bundle 图标路径字符串
  - 驱动：`C:\Temp\ecclaw-verify\e26-install-verify-smoke.ps1`（由 E24 驱动派生，加 Step G；守卫：`UNINSTALL_CLEAN=True` 才进安装；`SETUP_EXIT=0` + exe 存在才往下）。
- **零源码改动**：本轮不改任何 `tools/`、`src/`、`electron/`、`resources/`、`package.json`、`pnpm-lock.yaml`、`electron-builder.yml`；三项门禁与 E26 终值**恒等**（`99/0` · `219/0` · `1574/0/3`）。
- **铁律 23 门禁基线**：未新增/未变更任何断言 ⇒ **`docs/relay/c46-gate-baseline.md` 不加节**。

---

## 四、证据（逐项实测数字）

### 4.1 安装包身份（装前 = 装后）

| 项 | 实测值 |
|---|---|
| 路径 | `release\dist\ecclaw-0.2.0-setup.exe` |
| 大小 | **323,666,717 B** |
| sha256 | `ACC942B0632F9A22671A3EDC10B7FEAADD47A187712A4FDFED522E261B00BC1C` |
| mtime | `2026-12-25T01:15:14.8263681+08:00`（E26 `pnpm dist` 末次产物） |
| 装前机况 | E24 装的 E23 包在位：安装树 26,378 文件 / 793,996,215 B |

### 4.2 Step A：静默卸载旧装

| 项 | 卸载前 | 卸载后 |
|---|---|---|
| 安装树 `%LOCALAPPDATA%\Programs\ecclaw` | EXISTS · **26,378 文件 / 793,996,215 B** | **ABSENT** · 0 文件 / 0 字节 |
| HKCU 卸载项 `…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` | `ecclaw 0.2.0` | **空（ABSENT）** |
| `%APPDATA%\ecclaw`（用户数据） | **46,282 文件 / 5,480,038,083 B** | **46,282 文件 / 5,480,038,083 B（逐值等值）** |
| `%LOCALAPPDATA%\ecclaw` | ABSENT | ABSENT |
| 卸载器 | `UNINSTALL_OUTER_EXIT=0` · elapsed 0.1 s · `UNINSTALL_PROBE_EXIT=0` · `POST_FILES=0` | — |

### 4.3 Step B：静默安装 E26 新包（私有虚拟桌面 `/S`）

| 项 | 实测值 |
|---|---|
| 装前状态 | 安装树 ABSENT · `PRE_FILES=0` · `PRE_RUNNING_ECCLAW=0` · `PRE_UNINSTALL_KEYS` 空 |
| 安装器 | `SETUP_PROC_STARTED pid=162056 desktop=ecclaw-e26-install` · **`SETUP_EXIT=0`** · elapsed **65 s** |
| 装后安装树 | EXISTS · **26,378 文件 / 793,996,193 B** |
| 装后可执行 | `ecclaw.exe` True · `Uninstall ecclaw.exe` True |
| 装后注册表项 | `HKCU\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b \| ecclaw 0.2.0 \| 0.2.0 \| "…\Uninstall ecclaw.exe" /currentuser` |
| 用户数据 | `%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B（逐值等值）**；`%LOCALAPPDATA%\ecclaw` ABSENT |
| 装后残留进程 | **0** |

### 4.4 Step C：安装树校验 + 安装件引擎实跑 OCR（`e26-installed-verify.json`）

| 项 | 实测值 |
|---|---|
| 总体 | `ok: true` · `installedExe: true` · `missing: []` · `leaked: []` |
| 电商资源 | **252 文件 / 39,001,595 B** |
| OCR vendor | **194 文件 / 38,287,981 B** |
| OCR runtime | **187 文件 / 36,494,499 B** |
| 技能落地 | **7 / 7**：`ecommerce-fact-guard` · `ecommerce-knowledge-base` · `ecommerce-link-planning` · `ecommerce-reporting` · `ecommerce-video-studio` · `ecommerce-visual-studio` · `ecommerce-workflow` |
| **OCR 实跑**（安装件引擎，非仓库副本） | **ok: true** · 识别文本「**空调密封圈**」· `exact: true` · `confidence: 61` · 夹具 2,907 B |

⇒ **OCR 九方一致**：E5 仓库 / E8 包内 / E11 机器级 / E12 用户级 / E13 克隆装后 / E14 机器级装后 / E17 收敛后克隆装后 / E24 E23 新包装后 / **E27 E26 新包装后** —— 同一夹具、同一结果、同一置信度。

### 4.5 Step D：装后 `resources/app` ↔ 构建指纹清单

```
=== 安装包 ↔ 清单一致性检查 · appDir=C:\Users\Duanyi\AppData\Local\Programs\ecclaw\resources\app ===
  out: 一致（清单 14 个文件 / 包内 14 个文件）
  resources: 一致（清单扣排除后 329 个文件 / 包内 329 个文件）
（无）

OK：安装包 app 目录与构建指纹清单逐文件一致（out/ + resources/）。
```

⇒ `INSTALLED_PACK_CHECK_EXIT=0`。**装到盘上的 343 个文件与清单逐文件一致** —— E22（win-unpacked）→ E23（setup.exe 载荷 zip）→ E24（E23 真机安装目录）→ **E27（E26 真机安装目录）** 四点成线。

### 4.6 Step E：7 页签 CDP 冒烟（安装件 / 私有虚拟桌面 / 端口 9401）

| 项 | 实测值 |
|---|---|
| 总体 | `ok: true`，**25 / 25 检查全过** |
| 页签齐全 | `collect` / `linkplan` / `creative` / `videokb` / `searchpush` / `reports` / `workflow`（`ec-tab-*` = 7） |
| 每个页签 | 「点击 + 期望面板出现 + 面板非空」全过；`collect` / `linkplan` / `reports` / `workflow` 另断言含「数据采集」/「链接企划」/「经营报告」/「联动工作流」 |
| 面板互不相同 | `distinct = 7/7` |
| 面板文本长度 | `[514, 434, 695, 862, 720, 492, 296]` ⇒ **与 E14 / E17 / E24 基线逐值一致** |
| 结束后残留进程 | **0** |

### 4.7 Step F：安装件身份指纹

| 项 | 实测值 |
|---|---|
| `ecclaw.exe` | FileVersion **0.2.0** · ProductVersion **0.2.0.0** · **249,788,928 B** |
| 安装件 `resources/app/out/main/index.js` | **1,028,262 B** · sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` · 与仓库 `out/main/index.js` **SAME=True** |
| 安装件 `resources/app` 整树 | **26,355 文件 / 469,624,999 B** —— 与 E24 逐值等值 |

### 4.8 Step G：安装树 `resources/` 顶层条目钉死核对（E26 主题）

| 项 | 实测值 |
|---|---|
| 安装 `resources/app/resources` 顶层 | `automation-scripts,canvas,ecommerce,icon.ico,icon.png,mcp,platform-packages,skills` —— **恰 8 条目，与 `electron-builder.yml` 显式条目一一对应**（`TOP_OK=True`） |
| 安装 `resources/app/resources` 整树 | **329 文件 / 39,464,540 B**（与清单 329 一致） |
| `resources\icon.ico` | 存在 · 18,363 B（= 仓库）· **SHA_SAME=True** |
| `resources\icon.png` | 存在 · 24,330 B（= 仓库）· **SHA_SAME=True** |
| `resources\mcp\host-server.mjs` | 存在 · 40,746 B（= 仓库）· **SHA_SAME=True** |
| `resources\canvas\canvas-tool.mjs` | 存在 · 12,715 B（= 仓库）· **SHA_SAME=True** |
| `resources\platform-packages\taobao\runtime.cjs` | 存在 · 31,673 B（= 仓库）· **SHA_SAME=True** |
| 安装件 main bundle 图标路径 | 仍含 `../../resources`（`RESOURCES_REF=True`）· `icon.ico`=True · `icon.png`=True |
| 注册表卸载项 | `ecclaw 0.2.0` / `0.2.0` / `/currentuser` |
| 收尾残留进程 | **0** |

---

## 五、结论

### 5.1 七项目标逐条达成

E26 新包（323,666,717 B / `ACC942B0…`）在**`files:` 收窄为 8 条显式顶层条目之后**在真机上**能装、能跑、装出来的资源顶层与配置一枚一枚对得上**：

- 「能装」：用户级静默安装 exit 0（65 s），安装树 26,378 文件 / 793,996,193 B，注册表卸载项 + 卸载器齐备，残留进程 0，用户数据逐值等值；
- 「能跑」：安装件引擎 OCR 识别「空调密封圈」`exact:true` / conf 61，7 页签 CDP 冒烟 25/25、`distinct=7/7`、面板长度与 E14/E17/E24 基线逐值一致；
- 「收窄不漏」：装后 `resources/app` 过同一套清单核对（out 14/14 · resources 329/329，exit 0）；安装 `resources/` 顶层恰 8 条目；两枚运行期图标与 `mcp` / `canvas` / 平台包关键文件**存在且与仓库同哈希**；安装件 main bundle 仍指向 `../../resources` 的 `icon.ico` / `icon.png`。

### 5.2 门禁恒等（零改动自证）

| 门禁 | 实测值 | 与 E26 终值 |
|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=99 / FAIL=0**（exit 0） | 恒等 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） | 恒等 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1574 / FAIL=0 / WARN=3**（exit 0） | 恒等 |

⇒ 本轮零源码改动 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。证据 `e27-base-out.out` / `e27-base-gui.out` / `e27-base-ecom.out`。

### 5.3 与 E24 / E17 装后基线的对照

| 指标 | E17（克隆包） | E24（E23 新包） | E27（E26 新包） | 对照 |
|---|---|---|---|---|
| 安装树文件数 | 26,378 | 26,378 | 26,378 | 恒等 |
| 安装树总字节 | 793,996,193 | 793,996,215 | **793,996,193** | 本轮 **= E17 克隆装后值**；E24 的 +22 B **在本次全新安装中未复现**（`resources/app` 三者均 26,355 文件 / 469,624,999 B 逐值等值），未逐文件归因 |
| OCR | 「空调密封圈」conf 61 | 同 | 「空调密封圈」conf 61 | 恒等 |
| 7 页签冒烟 | 7/7 · 面板长度 `[514,434,695,862,720,492,296]` | 25/25 · 同 | 25/25 · 同 | 恒等 |
| 安装器耗时 | 72.6 s | 115.1 s | **65 s** | 同口径（安装器进程耗时），仅作量级观察、不作性能结论 |
| 安装 `resources/` 顶层 | —（E26 收窄前无此检查） | — | 恰 8 条目 + 5 关键文件同哈希 | **本轮新增 Step G** |

---

## 六、未验证 / 诚实清单

1. **机器级（`/allusers` / UAC）安装未验** —— 本机 `EnableLUA=0`，E14 已在私有虚拟桌面验过机器级分支，本轮只验用户级 `/S`，不动系统级。
2. **交互式 MUI 向导 / 结束页快捷方式未重验** —— 本轮走 `/S` 静默安装，交互式路径见 E12–E14 报告。
3. **未做逐页肉眼观感验收** —— 7 页签冒烟只验功能面。
4. **安装树全量 26,378 文件未逐文件对清单** —— 清单口径仅 `resources/app/{out,resources}` 343 文件（已过）；余下约 2.6 万文件为 Electron 运行时 / `node_modules` 等，不在清单口径内。
5. **安装树总字节本轮 = 793,996,193（= E17 克隆值）**；E24 记录的 +22 B（793,996,215）在本次全新安装中未复现，差异不在 `resources/app`，**未逐文件归因**。
6. **Step G 只核对 5 个关键文件哈希 + `resources/` 顶层 8 条目** —— 其余 324 个资源文件由 Step D 清单（329/329，按构建指纹）与 E26 报告 §五 覆盖，未在 Step G 逐个 sha256。
7. **未跑 L1 全量回归**（零断言零套件变更 ⇒ 未达触发条件）；**未跑真站套件**（`phase3s` / `phase3q`）。
8. **未 push** —— 本轮 3 个 commit 逐文件点名入库：报告（1 文件）· 台账（2 文件，`97fac2c`）· 本回执（hash 回填，3 文件）；`origin/main` 仍 **ahead 47 / behind 0**（push 需另行授权，不做）。
9. **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 七、下一棒建议（按优先级）

1. **带探针真实出包实弹（E26 遗留，分钟级）**：在 `resources/` 根放临时探针文件后跑 `pnpm dist`，证明第 0.7 步 fail-closed 真能拦下（或改名成已登记目录内则照常进包后再还原），补齐 E26 诚实清单第 2 条的唯一空白。
2. **机器级（`/allusers` / UAC）安装验收**：本机 `EnableLUA=0`，需在启用 UAC 的机器或虚拟机上验（E24/E26 交接卡同指）。
3. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发。
4. **push**：仍待另行授权（当前 ahead 44，本轮提交后 ahead 47）。

---

## 八、证据路径（全部在盘上，不入库）

| 路径 | 内容 |
|---|---|
| `C:\Temp\ecclaw-verify\e26-install-verify-smoke.ps1` | **本轮新增**驱动脚本（A–G 七步，带卸载/安装守卫） |
| `C:\Temp\ecclaw-verify\e26-install-verify-smoke.log` | 装机验收链全链日志 |
| `C:\Temp\ecclaw-verify\e26-uninstall-probe.out` / `.err` | 静默卸载探针 stdout / stderr |
| `C:\Temp\ecclaw-verify\e26-install-probe.out` / `.err` | 静默安装探针 stdout / stderr |
| `C:\Temp\ecclaw-verify\e26-installed-verify.json` | 安装树校验 + 安装件引擎 OCR 结果（`ok:true`） |
| `C:\Temp\ecclaw-verify\e26-installed-pack-check.out` | 装后 `resources/app` ↔ 清单核对输出（exit 0） |
| `C:\Temp\ecclaw-verify\e26-installed-smoke.json` | 7 页签 CDP 冒烟结果（`ok:true`，25 项检查，`distinct=7/7`） |
| `C:\Temp\ecclaw-verify\e26-chain-console.out` | 驱动脚本控制台整段输出（含 `chain_exit=0`） |
| `C:\Temp\ecclaw-verify\e27-base-out.out` | 收口门禁 `out-consistency --selftest`（99/0） |
| `C:\Temp\ecclaw-verify\e27-base-gui.out` | 收口门禁 `run-gui-suites-selftest`（219/0） |
| `C:\Temp\ecclaw-verify\e27-base-ecom.out` | 收口门禁 `ecommerce-selftest`（1574/0/3） |
| `C:\Temp\ecclaw-verify\ec12-uninstall.ps1` · `e17-install.ps1` · `ec11-installed-verify.mjs` · `ec11-installed-smoke.cjs` · `ec11-start-installed.ps1` | 沿用的历史探针（未改动） |

**权威台账**：`task.md` 第二百四十八阶段 · `README.md` §5.240 · 本报告。

---

## 九、本轮工具坑

1. **后台长任务 `task_output` 看不到中间输出**：驱动脚本用 `*>` 整体重定向 + 自身日志，`task_output` 在进程退出前无输出 —— 直接 `Get-Content` 脚本自己的日志文件看进度（`e26-install-verify-smoke.log`）。
2. **前台命令超过 60 s 会自动转后台任务**：等待链完成的轮询命令会被 `task_output` 接管，等完成通知后再回读，不要重复开轮询。
3. **卸载/安装探针耗时波动大**（卸载 0.1 s 外层退出 + 探针整体约 73 s；安装 65 s）：同一口径但机器负载不同，只作量级观察。
4. **`--pack-app` 可直接指向真机安装目录**（沿用 E24 口径）。
5. **Step G 的 `resources` 顶层清单要排序比较**：`Get-ChildItem` 返回顺序不稳定，脚本对两边排序后再比对。
