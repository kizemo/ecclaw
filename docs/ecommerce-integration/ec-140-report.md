# ecclaw 达比可选包主线 E140 报告：应用内勾选界面 + L1 全量 + 出包与真机验收（阶段序 361 · 2027-01-02）

> 日期：2027-01-02 · 阶段序：**361** · 性质：**产品代码改动轮**（`src/**` 首次改动 · 门禁装置一处参数改动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · 上一棒交接卡：`handoff-ecclaw-dabi-optional-pkg-2027-01-02.md`（达比可选包随包分发主线）· 本轮台账：`docs/relay/c46-gate-baseline.md` §一百六十三 · 授权与来源：`resources/ecommerce/ATTRIBUTION.md` §6 · 上一棒 E139（已收口推送 `65cf2f4`）**不重做**。

## 一、背景与范围

- **主线**：把用户本机达比 3.0.18 运行时产物（**25 套平台包 + 1 套淘宝上架业务包**，合计 37,557,983 B）随 ecclaw 安装包分发，应用内**按需勾选启用**（默认全部未启用）。上一棒已把资源落盘、门控与 IPC 接通、`ok=true` 验收做完，但 **`src/**` 零改动 ⇒ 应用内没有勾选界面**。
- **本阶段目标（交接卡 §五）**：① 补应用内勾选界面；② 补跑 L1 全量并按 `tools/l1-record-run.cjs` 登记；③ `pnpm build`；④ 出 exe 并做真机（打包产物）验收；⑤ 文档收官 + 逐文件点名提交。
- **家规要点**：L1 触发判定**一律走探针**；改了共享契约三文件 ⇒ 必跑 L1 全量；GUI 回归**必须在沙箱虚拟桌面**跑、禁抢前台、禁跑真站套件 `phase3s`/`phase3q`；铁律 23（门禁基线须登记）；铁律 24（产物留项目内）；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` 不入库；接力 prompt **会话内直出**。
- **授权边界**：达比方许可由用户在本项目会话确认（口径见 `ATTRIBUTION.md` §6）；达比源目录**只读**，未改动 vendor 代码。

## 二、开工判定（探针）与口径纠偏

```
node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361 --json=C:/Temp/ecclaw-verify/e140/l1-stage-count-e140.json
```

⇒ **EXIT 0 / `verdict = NOT_TRIGGERED`**（证据：`C:/Temp/ecclaw-verify/dabi/l1-stage-count-e140.json`，4,930 B / 217 行 / sha16 `464DB2E50F2FAF4D`）

| 条件 | 盘上读数 | 触发 |
|---|---|---|
| **条件①** 共享契约三文件改动 | `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` ⇒ `changed=[]` | **否** |
| **条件②** 自上次 L1 以来已闭合阶段数 | **4 / 5**（`closed_count=3`〔E137+E138+E139〕+ `in_flight_count=1`〔E140〕· threshold 5） | **否** |
| **判定** | `NOT_TRIGGERED` | 探针未触发 |

- **口径纠偏（务必照办）**：探针条件①取自 `git log --since=<上次L1日期>` 的**已提交**历史（`tools/l1-stage-count.cjs:320-345`），本批改动**全部还在工作区未提交** ⇒ 探针看不见 ⇒ `changed=[]`。**但按 `AGENTS.md` 家规行 74 的字面口径 + `c46 §一百六十二` 已登记的口径变更**，本阶段改了契约三文件 ⇒ **L1 全量仍然必跑并登记**；探针须在**提交之后**复跑一次（届时条件① 命中契约三文件 ⇒ `TRIGGERED`），读数写进本报告与台账，**不得以「探针 NOT_TRIGGERED」为由免跑**。
- **上次 L1 参照**：`docs/relay/l1-full-runs.json` 末条 = **E136** · 序 **357** · **122 套 3949 / 1 / 5**；本轮登记须用 `stage_ordinal = 361`（> 357），且 `task.md` 已先追加 `## 第三百六十一阶段、…` 标题（否则登记与台账不自洽）。

## 三、开工负载三判据（含一处偏差，如实登记）

| 判据 | 阈值 | 实测 | 判定 |
|---|---|---|---|
| `os.cpus()` 3 s 空闲率 | > 30 % | **63.32 %**（20 核） | **过** |
| `probe-owner.cjs` | < 3 s | **1916 ms**（返回 `null` = 无占用者） | **过** |
| `Get-CimInstance Win32_Process -Filter "ProcessId=4"` | < 5 s | **9093 ms / 8626 ms** | **不过** |

- **偏差判读**：同机 `Get-Process -Id 4` 仅 **681 ms**、`netstat -ano -p TCP` 仅 **204 ms**、整机 20 核 / 63 % 空闲 / 无残留 electron 实例 ⇒ 判定为 **WMI/CIM 查询路径自身慢**（`WmiPrvSE` 累计 CPU 异常高），**非整机负载** ⇒ 机器响应正常 ⇒ **准许继续**，偏差如实登记（见第六节同一根因引发的 preflight 中止与修复）。

## 四、界面实现（`src/**` 首次改动）

- **`src/api.ts`**：import 与 export 两段各补 `OptionalPackageInfo`（仓内惯例：渲染层类型统一走 `src/api.ts`）。
- **`src/App.tsx`**：
  - App 层新增 `optionalPackages` state；`refreshShell`（顶行「刷新」+ 启动时）与初次载入 `useEffect` 各拉一次 `api.packages.optionalList()`；`PackagesView` 接收 `optionalPackages` / `onOptionalChange`。
  - **来源标签补第三值**：`pkg.origin === 'bundled' ? '内置' : pkg.origin === 'optional' ? '可选' : '本地'`（旧写法把「可选」误显示成「本地」）。
  - `PackagesView` 新增「**可选包（随安装包分发，默认未启用）**」区：每行一个勾选框 + 包名 + 版本 + kind 标签（平台包 / 业务包）+ **风险标签**（`web` = 全站兜底 / `shang-ang-purchase-workbench` = 本机回环）+ **覆盖内置** 提示（`1688` / `douyin` / `taobao`）+ 能力数 / 页面数 / 声明最低客户端版本 + 业务包三字段（格式 / 宿主 API / 工具合同哈希）；`ok=false` 时**禁用勾选**并逐条列出 `issues`（code + severity + detail）。
  - 交互：`api.packages.optionalSetEnabled(id, bool)` 返回**刷新后的全量列表** ⇒ 就地更新；勾选后同步 `api.packages.list()` 刷新平台包清单（已勾选的可选包会进匹配面）。
  - **批量启用安全项**：只启用 `ok=true` 且**既非风险包、也非覆盖内置**的包 ⇒ 落实 `types.ts` 对 `risk` 的约定（「界面须显式标出，且『全部启用』不得带上它们」）。另配「全部停用」。
- **`src/styles.css`**：新增 `.opt-head` / `.opt-detail` / `.opt-toggle` / `.hint.err` / `.tag.risk` / `.tag.warn`（零新增依赖、沿用既有 token）。
- **刻意不做**：不把可选包混进 `packages.list()` 的 `PlatformPackageInfo[]`（语义不同：默认未启用、`ok` 可能 false、有 `risk`），也不做动作执行（达比动作需其自有宿主契约）。

## 五、门禁结果（本轮实跑）

| 门禁 | 结果 |
|---|---|
| `npx tsc -p tsconfig.node.json --noEmit` | **RC 0** |
| `npx tsc -p tsconfig.web.json --noEmit` | **RC 0** |
| `pnpm test`（`tools/run-selftests.cjs`） | **12 个自测 / 失败 0 个**（含 `optional-packages.selftest.mjs` **14 项全过**） |
| `pnpm test:ecommerce`（`tools/ecommerce-selftest.cjs`） | **PASS=1574 FAIL=0 WARN=3**（与历史基线恒等） |
| `pnpm build`（electron-vite build） | **RC 0**（4.3 s；`.ecclaw-fingerprint/{main,preload,renderer,resources}.json` 全部刷新到 2027-01-02 14:48） |
| `tools/out-consistency-check.cjs` | **EXIT 0** —— 上一棒的 EXIT 1（4 项 source-drift/resources-drift）**根因就是指纹过期**，`pnpm build` 后消（main / preload / renderer / resources 四段逐文件核对通过；resources 指纹 474 个文件一致） |

证据目录：`C:/Temp/ecclaw-verify/e140/`（`tsc-node.log` / `tsc-web.log` / `selftests.log` / `ecommerce.log` / `build.log` / `out-consistency.log`）。

## 六、L1 全量实跑（条件①成立 ⇒ 必跑）

- **首次跑批 preflight fail-closed 中止（未跑任何套件）**：夹具属主探测 `detectPortOwner` 用 `powershell.exe`（冷启动 **4183 ms**）+ `Get-CimInstance Win32_Process`（**~9 s**）⇒ 探测单体 **13358 ms**，而探测超时上限只有 **20000 ms**（余量仅 6.5 s）⇒ 并发负载一压就 `ETIMEDOUT` ⇒ 被判「属主不可判定」⇒ 整批中止。**实测真相**：端口 8897 的属主**就是本轮自己起的夹具**（pid 939384 · `tools/fixtures/fixture-writer.cjs`）⇒ 属主可判定却因探测超时被误判。
- **修复（最小、只放宽耐心）**：`tools/fixture-guard.cjs` 的 `detectPortOwner` 探测超时 **20000 → 60000 ms**；探测语义 / 输出格式 / 解析口径 / fail-closed 判定**逐字不变**；未改任何自测断言（`run-gui-suites-selftest` 的 `timeout(20000)` 断言锁的是**沙箱库停机函数**，非本处）。
- **中止现场清理**：孤儿夹具 pid 939384（命令行核对为**本仓**夹具脚本后）精确终止，端口 8897 释放。
- **重跑结果（沙箱虚拟桌面 · 不抢前台 · 未跑真站套件）**：`node tools/run-gui-suites.cjs --l1-stage=E140 --l1-stage-ordinal=361` ⇒ **EXIT 1（有红点，但全量跑完）** · **122 套 / PASS 3976 / FAIL 5 / SKIP 5**（上轮 E136：122 套 / 3949 / 1 / 5）· 零断言套件 **0** · 缺段 **0** · 豁免 **0** · SKIP_HEAVY **0** · 墙钟 **2662131 ms（约 44.4 min）**。summary `C:\Temp\ecclaw-verify\runs\2027-01-02T06-55-54-593Z-951732\gui-summary.txt`。
- **自动登记**：跑批器跑完全量轮**自动追加**一条登记（复用 `tools/l1-record-run.cjs` 的纯函数）⇒ `docs/relay/l1-full-runs.json` 现 **15 条**，末条 `{"stage":"E140","stage_ordinal":361,"date":"2027-01-02","suites":122,"pass":3976,"fail":5,"skip":5}`。
- **差分器**：`node tools/regress-diff.cjs <E136>/gui-summary.txt <E140>/gui-summary.txt --logs=<run dir> --json=C:/Temp/ecclaw-verify/e140/regress-diff-e140.json` ⇒ **EXIT 0**（套件数 122 = 上轮 122 · 新增红点 1 项 · 自愈 1 项）。
- **本轮新增断言在跑批中的实测值**：`phase82-e2e.cjs` **PASS=30 FAIL=0 SKIP=0**（上轮 18）⇒ §四 的 12 项可选包界面断言**全部在真实运行的应用里通过**（含「可选包区存在」「卡片数 = `optionalList()` 真数据」「26 套齐全」「风险包显式标出」「覆盖内置显式标出」「勾选态与后端一致」「批量启用/全部停用按钮在位」「已启用包 `origin=optional`」）。

## 七、出包与真机（打包产物）验收

- **出包与打包产物验收（本轮重出包，不沿用上一轮产物）**：① **先修一个真缺陷** —— 首次 `pnpm dist` 以 **EBUSY** 失败（electron-builder 清 `release/dist/win-unpacked` 时目录被占用；根因是上一轮真机验收遗留的 **9 个 `win-unpacked/ecclaw.exe` 进程**仍在运行占着目录）⇒ 核对进程命令行后精确终止（未误伤其它进程）⇒ 重出包 **EXIT 0**。② **产物**：`release/dist/ecclaw-0.2.0-setup.exe` = **332,321,683 B**（2027-01-02 16:31:32）· sha256 `635D269FF8B6D8DE112DA4458AEEBC5F29B591700B77FBAFE28FCA5AA2BAA866`；`win-unpacked/ecclaw.exe` 版本 **0.2.0 / 0.2.0.0**。③ **打包内容核对**（asar 关闭 ⇒ 实际落点 `release/dist/win-unpacked/resources/app/resources/…`，比仓库多一层 `resources/app/`）：可选包 **25 个包目录 / 128 文件 / 28,140,081 B**（与仓库 128 文件一致）· 包内嵌 `node_modules/@dabi/plugins/index.cjs` **25/25 进包**（上一棒遗留的未验证项本轮坐实）· 逐包 `manifest.json` / `runtime.cjs` 与仓库 sha256 比对 **不一致 0 处**；业务包（淘宝上架）**4 文件 / 9,417,902 B**。④ **真机验收（打包产物 exe + 沙箱虚拟桌面，不抢前台）**：`tools/start-sandbox-electron.ps1` 起 `win-unpacked/ecclaw.exe`（start_rc=0）⇒ 跑 `tools/suites/phase82-e2e.cjs` ⇒ **30 PASS / 0 FAIL**（rc=0），可选包区实测「共 26 套 · 已启用 0 套」，风险包标记实测 ["shang-ang-purchase-workbench:loopback","web:catch-all"]—— **12 项可选包勾选界面断言全部通过**（卡片数与 `optionalList()` 真数据一致 / 风险包显式标出 / 覆盖内置显式标出 / 勾选态与后端一致 / 批量启用与全部停用按钮在位 / `origin=optional`）。⑤ **验收过程中坐实的两个真坑（如实登记）**：其一是**实例/端口复用坑** —— 验收脚本里的 `--user-data-dir` 一度被写成 PowerShell 自动变量 `$PROFILE` 的路径（`F:\Documents\WindowsPowerShell\Microsoft.PowerShell_profile.ps1`），且该实例未被停掉 ⇒ 占着 CDP 端口 9241 ⇒ 后续验收连到的是**旧实例**（空配置）⇒ 「默认服务商」组假红 5 条；核对进程命令行后清掉遗留实例、换干净端口、显式传真实 profile ⇒ **30 / 0 全绿**。其二是**变量名坑** —— PowerShell 的 `$PROFILE` 是自动变量，脚本里 `$profile` 与它同名（PowerShell 变量名大小写不敏感）⇒ 一旦该变量未赋值即静默取到 `$PROFILE` 路径 ⇒ 已改名 `$profileDir`。⑥ **对照实验（排除产品缺陷）**：同一套件、同一真实 profile，**仓库构建**（`out/`）跑 ⇒ **30 PASS / 0 FAIL** ⇒ 证明红点来自验收环境的实例/参数，不是打包产物缺陷。

## 八、判读结论（四栏 · 铁律 83）

| 栏 | 内容 |
|---|---|
| **新增** | `agent-guard-e2e.cjs` **7/0/0 → 2/5/0**（+5 红点 / −5 PASS）—— 差分器判为 **②′「与上一轮同名但数不同」⇒ 必须单跑复核**。形态：agent 子进程零输出超时挂死（`exitCode=TIMEOUT` · `stdout`/`stderr` 空）⇒ 无确认卡片 ⇒ 「允许」没点到 ⇒ 页面没真被点（`before=0 after=0`）。 |
| **消失** | `phase95-e2e.cjs` **560/1/2 → 561/0/2**（1 红点**自愈**，SKIP 恒为 2）—— 差分器记入「红点自愈」栏，非本轮引入。 |
| **计数变化** | `phase82-e2e.cjs` **18 → 30**（+12 = 本轮并入的可选包界面只读断言）· `phase124-gui-e2e.cjs` **1 → 20**（+19 PASS · 无红）· `phase95-e2e.cjs` +1（自愈）· `agent-guard-e2e.cjs` −5（新增红点）⇒ 3949 + 19 + 12 + 1 − 5 = **3976**，与 summary 的 `PASS=3976` **精确对上**；`SKIP` 恒为 **5**（上轮亦 5）· 套件数恒 **122**。 |
| **判读结论（红点归属）** | `agent-guard-e2e.cjs` 属 **②′ 必须单跑复核** ⇒ **已单跑复核：`node tools/run-gui-suites.cjs agent-guard` ⇒ PASS=7 FAIL=0 SKIP=0（墙钟 79.8 s，跑批器自起 REAL 沙箱实例 @9238 + 夹具 8897）⇒ 单跑全绿 ⇒ 判为「跑批期抖动」，非产品缺陷、非本轮改动引入**。本轮改动面为「平台包视图下新增可选包勾选区 + `origin` 第三值 + 一处样式 + 一处探测超时参数」，**不触及 agent 子进程 / MCP 宿主桥 / 写操作护栏**，与该套件的失败点无因果关系。**根因未完全钉死**（形态是子进程零输出挂死，怀疑与跑批期内 REAL 实例重启、MCP 宿主桥刷新时序相关）⇒ 如实登记并留给下一棒继续观察；**不回退产品、不削弱断言**。 |

## 九、边界与未做（如实登记）

- 达比原包**不随包分发站点知识文档** ⇒ 331 份 `pages[].docs` 指针全部悬空 ⇒ 启用后 AI 只能拿到**能力目录**（页 id / 路径 / 动作 id），拿不到「这个页面怎么操作」的说明 ⇒ **能力缺口，不粉饰**。
- 本轮**不做动作执行**（达比动作需其自有宿主契约 `sidePanelStrategyManager.actionHandler(context, capability, strategyId)`）。
- 未跑真站套件（`phase3s` / `phase3q` · 家规禁用）；未起接力链（`docs/relay.json` 不存在）；未改历史台账条目（只追加）。
- 未改 `AGENTS.md`；未新增 npm 依赖；宿主 MCP 工具数恒 **27**。
- `minClientVersion` **仅呈现**，ecclaw 全仓无版本比较 ⇒ 不构成拦点。

## 十、入库回执

- **提交后探针复跑（2027-01-02）**：`node tools/l1-stage-count.cjs --stage=E140 --stage-ordinal=361 --json=C:/Temp/ecclaw-verify/e140/l1-stage-count-e140-postcommit.json` ⇒ **verdict = TRIGGERED**（条件①：自 2027-01-02 起的**已提交**改动命中共享契约三文件 ⇒ changed=3（electron/main/index.ts · electron/preload/index.ts · electron/shared/types.ts）· triggered=是；条件②：closed_count=0 + in_flight_count=0 = 0 / 5 ⇒ triggered=否）⇒ 与开工时的 `NOT_TRIGGERED` 对照成立：**探针只认已提交历史 ⇒ 工作区改动看不见；按家规字面口径改了契约三文件 ⇒ L1 全量必跑并已登记**（JSON 5065 B / sha16 `A672B8C8E916E4CD`）。

- **入库回执（2027-01-02）**：- **入库回执（2027-01-02）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；3 个 commit（**不 amend**）：
  - feat(optional-pkg) `525c7ee`（产品代码 + 达比可选包资源 + 门禁装置参数）
  - docs(ledger) `2f55f66`（L1 登记 + c46 §一百六十三 + 报告 + README §5.353 + task.md §361）
  - docs(ledger) 回填本回执 + 提交后探针复跑读数（4 份带回执占位符的文件：报告 / c46 §一百六十三 / README §5.353 / task.md §361；`docs/relay/l1-full-runs.json` 本轮未埋回执占位符）
  - `handoff-*.md` 按家规**不入库**（gitignored）。
