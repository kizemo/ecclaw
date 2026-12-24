# 电商工具箱整合 · E24 批次报告（E23 新包真机装机验收：卸旧装 → 静默装 → 装后 OCR + 清单核对 + 7 页签冒烟）

> 本轮是**顺延批次 E24**，承接 E23 交接卡 §七 第 1 条（E23 报告 §七 第 1 条同指）「**装机验收**」。**不新增产品功能**（`src/**` / `electron/**` / `resources/**` / `tools/**` / `electron-builder.yml` 零改动、零新增 npm 依赖、宿主 MCP 工具数恒 **27**），只把 E23 刚出的真包在真机上走一遍「卸旧装 → 静默装 → 装后验证」，闭合「交付物 ↔ 真机」最后一环。

---

## 一、背景（为什么要做这一批）

- E22 / E23 立了出包链的机器闸门（`win-unpacked/resources/app` ↔ 清单；`setup.exe` 内部载荷 zip ↔ 清单），但**两轮都没有真机跑过安装器**，各自的诚实清单都写着「未做装机验收」。
- 上一次真机装机验收是 **E17**（从干净克隆出包后验的，安装树 26,378 文件 / 793,996,193 B）。之后的 **E19–E23** 改了出包工具链（`tools/build-win-package.cjs` / `tools/out-consistency-check.cjs` / `tools/ecommerce-selftest.cjs`），E23 又端到端 `pnpm dist` 重建了包 ⇒ 当前盘上的 `release/dist/ecclaw-0.2.0-setup.exe`（**323,666,757 B** / sha256 `08EFFE20DB533CF34B0878AE1F98E3DC70A1AF0BB93E19682495DC3285E9105D` / mtime `2026-12-25T00:36:12`）是**新包**，从未装过。
- 本轮目标：对这只新包做真机装机验收（铁律 15 / 18 沙箱口径：私有虚拟桌面，不抢前台）。

---

## 二、本轮目标（已完成）

| # | 目标 | 判定 | 关键证据 |
|---|---|---|---|
| 1 | 静默卸载旧装（全新安装前置） | ✅ | 安装树 **26,378 文件 / 793,996,193 B → 0 文件 / 0 字节 / 目录不存在**；HKCU 卸载项 `792bbb91-…` **ABSENT**；`%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B 逐值等值**（未误删） |
| 2 | 静默安装 E23 新包（用户级 `/S`） | ✅ | `SETUP_EXIT=0` / **115.1 s**；装后 **26,378 文件 / 793,996,215 B**；`ecclaw.exe` + `Uninstall ecclaw.exe` 齐；HKCU 项 `ecclaw 0.2.0` `/currentuser` 就位；**残留进程 0** |
| 3 | 装后安装树校验 + **安装件引擎**实跑 OCR | ✅ | `ok: true` · `missing: []` · `leaked: []` · 7 技能包齐；OCR 识别「**空调密封圈**」`exact: true` · confidence **61** |
| 4 | 装后 `resources/app` ↔ 构建指纹清单逐文件核对（E22/E23 闸门直接指向**安装目录**） | ✅ | `--pack-app=<安装目录>\resources\app` ⇒ **exit 0**：`out: 一致 14/14` · `resources: 一致 329/329` |
| 5 | 7 页签 CDP 冒烟（安装件 / 私有虚拟桌面） | ✅ | `ok: true`，**25 / 25 检查全过**；`distinct=7/7`；面板长度 `[514,434,695,862,720,492,296]` 与 E14/E17 基线**逐值一致**；结束残留进程 **0** |
| 6 | 安装件身份指纹 | ✅ | `ecclaw.exe` FileVersion **0.2.0** / ProductVersion **0.2.0.0** / 249,788,928 B；安装件 `out/main/index.js` **1,028,262 B** / sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` **与仓库逐字节一致** |

---

## 三、验收链与口径

- **全程私有虚拟桌面**（铁律 15）：卸载器桌面 `ecclaw-e24-uninstall`、安装器桌面 `ecclaw-e24-install`、冒烟实例桌面 `ecclaw-e11-installed`（沿用 E17 同款参数），**不抢前台**。
- **沿用 E17/E12/E11 三支探针，仅新增驱动**：
  1. **A 静默卸载**：`C:\Temp\ecclaw-verify\ec12-uninstall.ps1`（`Uninstall ecclaw.exe /S`）
  2. **B 静默安装**：`C:\Temp\ecclaw-verify\e17-install.ps1`（`setup.exe /S`）
  3. **C 安装树校验 + 安装件引擎 OCR**：`C:\Temp\ecclaw-verify\ec11-installed-verify.mjs`
  4. **D 装后清单核对**：`node tools/out-consistency-check.cjs --pack-app=<安装目录>\resources\app`（E22 闸门原样，靶子换成**真机安装树**）
  5. **E 7 页签 CDP 冒烟**：`C:\Temp\ecclaw-verify\ec11-installed-smoke.cjs`（端口 9401；`ECCLAW_SANDBOX=1`）
  6. **F 身份指纹**：安装件 exe 版本 + `out/main/index.js` sha256 ↔ 仓库产物
  - 驱动：`C:\Temp\ecclaw-verify\e24-install-verify-smoke.ps1`（带守卫：`UNINSTALL_CLEAN=True` 才进安装；`SETUP_EXIT=0` + exe 存在才往下）。
- **零源码改动**：本轮不改任何 `tools/`、`src/`、`electron/`、`resources/`、`package.json`、`pnpm-lock.yaml`、`electron-builder.yml`；三项门禁与 E23 终值**恒等**（`84/0` · `219/0` · `1548/0/3`）。
- **铁律 23 门禁基线**：未新增/未变更任何断言 ⇒ **`docs/relay/c46-gate-baseline.md` 不加节**。

---

## 四、证据（逐项实测数字）

### 4.1 安装包身份（装前 = 装后）

| 项 | 实测值 |
|---|---|
| 路径 | `release\dist\ecclaw-0.2.0-setup.exe` |
| 大小 | **323,666,757 B** |
| sha256 | `08EFFE20DB533CF34B0878AE1F98E3DC70A1AF0BB93E19682495DC3285E9105D` |
| mtime | `2026-12-25T00:36:12.6887444+08:00`（E23 `pnpm dist` 末次产物） |

### 4.2 Step A：静默卸载旧装（全新安装前置）

| 项 | 卸载前 | 卸载后 |
|---|---|---|
| 安装树 `%LOCALAPPDATA%\Programs\ecclaw` | EXISTS · **26,378 文件 / 793,996,193 B** | **ABSENT** · 0 文件 / 0 字节 |
| HKCU 卸载项 `…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b` | `ecclaw 0.2.0` | **空（ABSENT）** |
| `%APPDATA%\ecclaw`（用户数据） | **46,282 文件 / 5,480,038,083 B** | **46,282 文件 / 5,480,038,083 B（逐值等值）** |
| `%LOCALAPPDATA%\ecclaw` | ABSENT | ABSENT |
| 卸载器 | `UNINSTALL_PROC_STARTED pid=531216 desktop=ecclaw-e24-uninstall` · `UNINSTALL_OUTER_EXIT=0` · elapsed **0.2 s** · `UNINSTALL_PROBE_EXIT=0` | — |

### 4.3 Step B：静默安装 E23 新包（私有虚拟桌面 `/S`）

| 项 | 实测值 |
|---|---|
| 装前状态 | 安装树 ABSENT · `PRE_FILES=0` · `PRE_RUNNING_ECCLAW=0` · `PRE_UNINSTALL_KEYS` 空 |
| 安装器 | `SETUP_PROC_STARTED pid=563756 desktop=ecclaw-e24-install` · **`SETUP_EXIT=0`** · elapsed **115.1 s** |
| 装后安装树 | EXISTS · **26,378 文件 / 793,996,215 B** |
| 装后可执行 | `ecclaw.exe` True · `Uninstall ecclaw.exe` True |
| 装后注册表项 | `HKCU\…\Uninstall\792bbb91-13be-5072-9302-8df1c073129b \| ecclaw 0.2.0 \| 0.2.0 \| "…\Uninstall ecclaw.exe" /currentuser` |
| 用户数据 | `%APPDATA%\ecclaw` **46,282 文件 / 5,480,038,083 B（逐值等值）**；`%LOCALAPPDATA%\ecclaw` ABSENT |
| 装后残留进程 | **0**（`/S` 不触发结束页「运行 ecclaw」） |

### 4.4 Step C：安装树校验 + 安装件引擎实跑 OCR（`e24-installed-verify.json`）

| 项 | 实测值 |
|---|---|
| 总体 | `ok: true` · `installedExe: true` · `missing: []` · `leaked: []` |
| 电商资源 | **252 文件 / 39,001,595 B** |
| OCR vendor | **194 文件 / 38,287,981 B** |
| OCR runtime | **187 文件 / 36,494,499 B** |
| 技能落地 | **7 / 7**：`ecommerce-fact-guard` · `ecommerce-knowledge-base` · `ecommerce-link-planning` · `ecommerce-reporting` · `ecommerce-video-studio` · `ecommerce-visual-studio` · `ecommerce-workflow` |
| **OCR 实跑**（安装件引擎，非仓库副本） | **ok: true** · 识别文本「**空调密封圈**」· `exact: true` · `confidence: 61` · 夹具 2,907 B |

⇒ **OCR 八方一致**：E5 仓库 / E8 包内 / E11 机器级 / E12 用户级 / E13 克隆装后 / E14 机器级装后 / E17 收敛后克隆装后 / **E24 E23 新包装后** —— 同一夹具、同一结果、同一置信度。

### 4.5 Step D：装后 `resources/app` ↔ 构建指纹清单（E22/E23 闸门指向真机安装树）

```
=== 安装包 ↔ 清单一致性检查 · appDir=C:\Users\Duanyi\AppData\Local\Programs\ecclaw\resources\app ===
  out: 一致（清单 14 个文件 / 包内 14 个文件）
  resources: 一致（清单扣排除后 329 个文件 / 包内 329 个文件）
（无）

OK：安装包 app 目录与构建指纹清单逐文件一致（out/ + resources/）。
```

⇒ `INSTALLED_PACK_CHECK_EXIT=0`。**装到盘上的 343 个文件与清单逐文件一致** —— E22（win-unpacked）→ E23（setup.exe 载荷 zip）→ **E24（真机安装目录）三点成线**。

### 4.6 Step E：7 页签 CDP 冒烟（安装件 / 私有虚拟桌面 / 端口 9401）

| 项 | 实测值 |
|---|---|
| 启动方式 | 安装件 `ecclaw.exe`（`ECCLAW_SANDBOX=1`，私有桌面 `ecclaw-e11-installed`，独立 user-data-dir） |
| 总体 | `ok: true`，**25 / 25 检查全过** |
| 页签齐全 | `collect` / `linkplan` / `creative` / `videokb` / `searchpush` / `reports` / `workflow`（`ec-tab-*` = 7） |
| 每个页签 | 「点击 + 期望面板出现 + 面板非空」全过；`collect` / `linkplan` / `reports` / `workflow` 另断言含「数据采集」/「链接企划」/「经营报告」/「联动工作流」 |
| 面板互不相同 | `distinct = 7/7` |
| 面板文本长度 | `[514, 434, 695, 862, 720, 492, 296]` ⇒ **与 E14 / E17 基线逐值一致** |
| 结束后残留进程 | **0** |

### 4.7 Step F：安装件身份指纹

| 项 | 实测值 |
|---|---|
| `ecclaw.exe` | FileVersion **0.2.0** · ProductVersion **0.2.0.0** · **249,788,928 B** |
| 安装件 `resources/app/out/main/index.js` | **1,028,262 B** · sha256 `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00` · 与仓库 `out/main/index.js` **SAME=True** |
| 安装件 `resources/app` 整树 | **26,355 文件 / 469,624,999 B** —— 与 E17 克隆 `win-unpacked/resources/app`、当前 `release/dist/win-unpacked/resources/app` **逐值等值** |

---

## 五、结论

### 5.1 E24 六项目标逐条达成

E23 新包（323,666,757 B / `08EFFE20…`）在真机上**能装、能跑、装出来的内容与清单一致**：
- 「能装」：用户级静默安装 exit 0（115.1 s），安装树 26,378 文件 / 793,996,215 B，注册表卸载项 + 卸载器齐备，残留进程 0，用户数据逐值等值；
- 「能跑」：安装件引擎 OCR 识别「空调密封圈」`exact:true` / conf 61，7 页签 CDP 冒烟 25/25、`distinct=7/7`、面板长度与 E14/E17 基线逐值一致；
- 「与清单一致」：安装目录 `resources/app` 直接过 E22/E23 同一套清单核对（out 14/14 · resources 329/329，exit 0）；安装件 `out/main/index.js` 与仓库产物同哈希。

### 5.2 门禁恒等（零改动自证）

| 门禁 | 动手前基线（E24 开工） | 收口（与 E23 终值） |
|---|---|---|
| `node tools/out-consistency-check.cjs --selftest` | **PASS=84 / FAIL=0**（exit 0） | 84 / 0（恒等） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） | 219 / 0（恒等） |
| `node tools/ecommerce-selftest.cjs` | **PASS=1548 / FAIL=0 / WARN=3**（exit 0） | 1548 / 0 / 3（恒等） |

⇒ 本轮零源码改动 ⇒ 按铁律 23 **不在 `docs/relay/c46-gate-baseline.md` 加节**。

### 5.3 与 E17 装后基线的对照

| 指标 | E17（克隆包） | E24（E23 新包） | 对照 |
|---|---|---|---|
| 安装树文件数 | 26,378 | 26,378 | 恒等 |
| 安装树总字节 | 793,996,193 | **793,996,215** | **+22 B**，不在 `resources/app`（两者均 26,355 文件 / 469,624,999 B 逐值等值），出在安装树其余部分，未逐文件归因 |
| OCR | 「空调密封圈」conf 61 | 「空调密封圈」conf 61 | 恒等 |
| 7 页签冒烟 | 7/7 · 面板长度 `[514,434,695,862,720,492,296]` | 25/25 · 同面板长度 | 恒等 |
| 安装器耗时 | 72.6 s | 115.1 s | 同口径（安装器进程耗时），本轮较慢约 42 s，未做性能归因 |

---

## 六、未验证 / 诚实清单

1. **机器级（`/allusers` / UAC）安装未验** —— 本机 `EnableLUA=0`，E14 已在私有虚拟桌面验过机器级分支，本轮只验用户级 `/S`，不动系统级。
2. **交互式 MUI 向导 / 结束页快捷方式未重验** —— 本轮走 `/S` 静默安装（不触发结束页「运行 ecclaw」），交互式路径见 E12–E14 报告。
3. **未做逐页肉眼观感验收** —— 7 页签冒烟只验功能面（E13/E14/E17 同口径）。
4. **安装树全量 26,378 文件未逐文件对清单** —— E20–E23 清单口径仅 `resources/app/{out,resources}` 343 文件（已过）；余下约 2.6 万文件为 Electron 运行时 / `node_modules` 等，不在清单口径内。
5. **安装树总字节与 E17 差 22 B 未逐文件归因**（见 §5.3）。
6. **未跑 L1 全量回归**（零断言零套件变更 ⇒ 未达触发条件）；**未跑真站套件**（`phase3s` / `phase3q`）。
7. **未 push** —— 本轮 3 个 commit 逐文件点名入库：`752efd4` 报告（1 文件）· `6a996b4` 台账（2 文件）· 本回执（hash 回填，3 文件）；`origin/main` 仍 **ahead 38 / behind 0**（push 需另行授权，不做）。
8. **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 七、下一棒建议（按优先级）

1. **`electron-builder` `topLevelExcludedFiles` 建模**（E22 遗留，未触发未建模；升版触发漂移时按新实况补表）。
2. **E19–E21 余项**：`electron-builder.yml` 的 `resources/` 来源是否钉死为「已核对目录」。
3. **机器级 UAC 安装体验**（需在 `EnableLUA=1` 的机器上验；本机不动）。
4. **L1 全量回归**：直到有改动落进 GUI 套件或共享契约时再触发。
5. **入库与 push**：push 前需另行授权（当前 ahead 35 / behind 0，本轮提交后 ahead 38）。

---

## 八、证据路径（全部在盘上，不入库）

| 路径 | 内容 |
|---|---|
| `C:\Temp\ecclaw-verify\e24-install-verify-smoke.log` | 装机验收链全链日志（A–F 每步输出） |
| `C:\Temp\ecclaw-verify\e24-install-verify-smoke.ps1` | **本轮新增**驱动脚本（带卸载/安装守卫） |
| `C:\Temp\ecclaw-verify\e24-uninstall-probe.out` / `.err` | 静默卸载探针 stdout / stderr |
| `C:\Temp\ecclaw-verify\e24-install-probe.out` / `.err` | 静默安装探针 stdout / stderr |
| `C:\Temp\ecclaw-verify\e24-installed-verify.json` | 安装树校验 + 安装件引擎 OCR 结果（`ok:true`） |
| `C:\Temp\ecclaw-verify\e24-installed-pack-check.out` | 装后 `resources/app` ↔ 清单核对输出（exit 0） |
| `C:\Temp\ecclaw-verify\e24-installed-smoke.json` | 7 页签 CDP 冒烟结果（`ok:true`，25 项检查，`distinct=7/7`） |
| `C:\Temp\ecclaw-verify\e24-chain-console.out` | 驱动脚本控制台整段输出 |
| `C:\Temp\ecclaw-verify\e24-base-out.out` | 开工基线 `out-consistency --selftest`（84/0） |
| `C:\Temp\ecclaw-verify\e24-base-gui.out` | 开工基线 `run-gui-suites-selftest`（219/0） |
| `C:\Temp\ecclaw-verify\e24-base-ecom.out` | 开工基线 `ecommerce-selftest`（1548/0/3） |
| `C:\Temp\ecclaw-verify\ec12-uninstall.ps1` · `e17-install.ps1` · `ec11-installed-verify.mjs` · `ec11-installed-smoke.cjs` · `ec11-start-installed.ps1` | 沿用的历史探针（未改动） |

**权威台账**：`task.md` 第二百四十五阶段 · `README.md` §5.237 · 本报告。

---

## 九、本轮工具坑

1. **后台长任务 `task_output` 看不到中间输出**：驱动脚本用了 `*>` 整体重定向 + 自身日志，`task_output` 在进程退出前无输出 —— 直接 `Get-Content` 脚本自己的日志文件看进度（`e24-install-verify-smoke.log`）。
2. **静默安装/卸载探针的耗时不要与 E17 直接相减**：本轮安装器进程 115.1 s（E17 72.6 s），同一口径但机器负载不同，只作同量级观察、不作性能结论。
3. **驱动脚本守卫写法**：`Set-Content` 写 UTF-8 日志、日志走 `Add-Content -Encoding utf8`；`Start-Process ... -RedirectStandardOutput/-RedirectStandardError` 分离重定向，避免 stdout/stderr 混写导致解析 `SETUP_EXIT=0` 失败。
4. **`--pack-app` 可直接指向真机安装目录**：`runPackConsistencyCheck` 只看 `appDir` 下 `out/` 与 `resources/` 两棵树，`resources/app` 放在 `%LOCALAPPDATA%\Programs\ecclaw` 下同样适用（这是本轮 D 步的新用法，`pack-repo-drift` 与 E22 口径不变）。
