# E19 顺延批次报告：出包前自检闸门（源码目录 side-emit 残留 fail-closed 拦截）

> **批次性质**：顺延批次 E19，承接 `handoff-ecclaw-ecommerce-e18-2026-12-24.md` §六「下一棒建议」**第 2 条**（装「出包前自检」脚本）。
>
> **红线**：零产品代码改动（`src/**` / `electron/**` / `resources/**` 一字未动）、零新增 npm 依赖、宿主 MCP 工具数恒 **27**（本轮实测复核），未跑真站套件（`phase3s` / `phase3q`），`F:\soft` 下真实 Office/PDF 档只读，探针只写 `C:\Temp\ecclaw-verify\`（+ 一次**自造**夹具落在 `electron/shared/` 内，已用可恢复删除收掉），**push 不在本轮授权内**（对外发布类不可逆动作），禁 `git add -A` / `git add .`。
>
> **本轮性质**：**新增机器闸门**（把纪律升级为可自动拦截）—— 属**新增断言** ⇒ 按**铁律 23** 已在 `docs/relay/c46-gate-baseline.md` §四十八 登记基线值 + 变更来源。

---

## 一、本轮范围

| # | 承接项 | 状态 | 落点 |
|---|---|---|---|
| 1 | E18 §六 第 2 条：装「出包前自检」脚本 | **已完成**（工具 + 出包接线 + 门禁断言 + 实弹拦截验证） | §三 – §五 |
| 2 | E18 §六 第 3 条：push 授权 | **未做**（无授权） | §七① |
| 3 | E18 §六 第 4 条：机器级（UAC）安装体验 | **未做**（建议继续不动） | §七⑤ |

---

## 二、为什么要装这道闸门

E18 已坐实的事故链（此处只列结论，取证过程见 E18 报告 §二 – §四）：

1. `electron/shared/` 下两个**从未入库、被 `.gitignore` 忽略**的 tsc side-emit 残留（`clear-data.js` 8,547 B / `types.js` 177 B）在磁盘上存在了**近一个月**（mtime 2026-11-25 20:07:26），**默认 `git status` 看不见**（`.gitignore` 命中，须 `--ignored -uall`）。
2. 仓内 **46 处 / 41 个文件**以**无扩展名**路径 import 这两个模块 ⇒ 解析顺序 **`.js` 优先于 `.ts`** ⇒ 主仓构建把 side-emit **当真源**吃进去 ⇒ 主仓 `out/main/index.js` 比干净克隆**多 4,007 B**（1,032,269 B vs 1,028,262 B），渲染层资源名也被带着改。
3. E18 已按授权删除两个残留（可恢复），主仓重建后与干净克隆**逐字节同哈希** ⇒ 当前工作树是干净的。

**E18 之后仍在的残余风险**：E18 已经证明「残留能被肉眼漏掉」—— 它被 `.gitignore` 屏蔽、默认不在 `git status` 里、也不是任何门禁的断言目标 ⇒ **同样的坑可以再踩一次**。本轮装闸门，就是把这个风险从「靠人记得」降级为「机器必拦」。

---

## 三、口径设计（两条规则 + 一条排除）

| 规则 | 内容 | 为什么这么定 |
|---|---|---|
| **A · 共享契约目录残留** | `electron/shared/*.js` 存在即违规 | E18 事故的精确口径 —— 该目录是真源契约的所在地，出现同名 `.js` 即意味着「一个仓库、两个源码真相」 |
| **B · shadowing（一般化）** | `electron/**` 与 `src/**` 下任何 `.js`，若存在**同名 `.ts`** ⇒ 违规 | 规则 A 的根因是「无扩展名 import + `.js` 优先于 `.ts`」；同一机制在 `src/`（Vite 解析顺序同理）同样成立 ⇒ 从「记两个文件名」升级为「认机制」 |
| **排除** | `.mjs` / `.cjs` 不在口径内；无同名 `.ts` 的普通 `.js` 不在口径内 | 仓内有大量 `.mjs` 自测文件（`*.selftest.mjs`），误报会让闸门被绕过；无同名 `.ts` 的普通 `.js` 不构成「两个源码真相」 |

违规项输出自带证据：**相对路径 + 字节数 + sha256 前 16 位 + mtime + 命中理由**（`shared-contract-residue` / `shadows-ts-source`）⇒ 不必再回头查。

---

## 四、实现

### 4.1 新增 `tools/pre-package-check.cjs`（13,074 B / sha256 `0C0DEF09ED57724C…`）

- **对外接口**：`collectViolations(root)` · `runPrePackageCheck({ root, quiet })`（返回 `{ ok, violations }`，**不退出进程**，由调用方决定怎么拦）· `formatViolations`。
- **CLI 三形态**：`node tools/pre-package-check.cjs`（查本仓库，有违规 exit **1**）· `--root=<dir>`（查任意目录，如干净克隆）· `--selftest`（自测，exit 0/1）。
- **退出码语义**：违规 → **1**；检查目录不存在 → **2**（**不是 0**，避免「漏检」被当成「通过」）；干净 → **0**。
- **被 `require` 时不跑 CLI**（`require.main === module` 守卫）—— 否则导入方进程会被直接 `process.exit` 掉。

### 4.2 接线（做到「真的拦得住」）

| 位置 | 改动 |
|---|---|
| `tools/build-win-package.cjs` | `require('./pre-package-check.cjs')` → 在**第 0 步**（staging 重建之前、产物断言之前）调 `runPrePackageCheck({ root: repoRoot })`；`!ok` ⇒ 打印处置指引并 `process.exit(1)` ⇒ **打包被拦下** |
| `package.json` | 新增 script `"check:prepackage": "node tools/pre-package-check.cjs"`（可单独跑；**不改** `dist` 脚本） |
| `tools/ecommerce-selftest.cjs` | 新增 **E19 断言块（9 条）** 并挂进收尾链 `…then(runE10).then(runE19).then(finish)` |

> **为什么接在第 0 步**：拦截必须发生在任何副作用（清空/重建 staging、装依赖、出包）之前 ⇒ 才有「零副作用地中止」这一性质。

### 4.3 门禁断言（新增 9 条 ⇒ 电商族 1486 → **1495**）

| 断言 | 判据 |
|---|---|
| `e19.script.exists` | `tools/pre-package-check.cjs` 存在 |
| `e19.selftest.exit_0` | 自测子进程 exit 0 |
| `e19.selftest.summary` | 自测输出含 `PASS=x FAIL=y` |
| `e19.selftest.failed_0` | 自测 `FAIL=0` |
| `e19.selftest.checks` | 自测 `PASS ≥ 21` |
| `e19.repo_check_exit_0` | **实检本仓库**零残留（防复发闸门） |
| `e19.pack_script.exists` | `tools/build-win-package.cjs` 存在 |
| `e19.pack_wired_require` | 出包脚本源码含 `require('./pre-package-check.cjs')` —— **接线不能被悄悄拆掉** |
| `e19.pack_fail_closed` | 出包脚本源码含 `if (!prePack.ok)` … `process.exit(1)` 形态的 fail-closed 拦截 —— **接线不能被悄悄降级** |

---

## 五、实测证据（本轮，全部盘上回读）

| # | 项 | 实测 |
|---|---|---|
| 1 | 新工具自测 | `node tools/pre-package-check.cjs --selftest` ⇒ **PASS=21 / FAIL=0**（exit 0） |
| 2 | 本仓库实检 | `node tools/pre-package-check.cjs` ⇒ **零违规**、exit 0；`git status --porcelain --ignored -uall -- electron/shared` ⇒ **0 行** |
| 3 | **实弹拦截** | 在 `electron/shared/` 造**自造**夹具 `__e19_probe_residue.js`（**42 B** / sha256 `0a2fbc50ca6a5693…`）⇒ `node tools/build-win-package.cjs` ⇒ **exit 1**；stdout 点名 `electron/shared/__e19_probe_residue.js  42 B  sha256=0a2fbc50ca6a5693…  [shared-contract-residue]`；stderr「出包前自检未通过：源码目录存在 1 个残留文件，已中止打包。」；拦在**第 0 步** ⇒ `release\staging` 未被本轮触碰 ⇒ **打包确实被拦下** |
| 4 | 夹具清理 | 夹具已 `rm --`（**回收站可恢复**）删除；`electron/shared` 现状 `--ignored -uall` **0 行** |
| 5 | 电商族门禁 | `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1495 / FAIL=0 / WARN=3**（exit 0；WARN 3 = E1 既有 `prompts:*reconstructed_diff`）⇒ 1486 → 1495 = **+9**，与 §4.3 设计的 9 条一一对应 |
| 6 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0）⇒ 与 E8 – E18 基线**恒等** |
| 7 | MCP 工具数 | `resources/mcp/host-server.mjs` 工具声明计数实测 **27** ⇒ 恒 27（本轮零改动 `electron/**` / `resources/**`） |
| 8 | git | 入库前 HEAD `6875f64`；本轮 8 个文件已按用户**逐文件点名**授权入库（`0fc2fc8` 闸门与报告入库 · `20511ff` 台账 · 本回执 hash 回填），工作树已清空；`origin/main` 本轮 3 个 commit 后 = **ahead 23 / behind 0**（**未 push**） |

---

## 六、门禁基线登记（铁律 23）

本轮**新增 9 条断言**（电商族）+ **新增 1 个自测工具** ⇒ 已在 `docs/relay/c46-gate-baseline.md` **§四十八** 登记：基线值（电商族 **1495 / 0**、新工具自测 **21 / 0**、GUI 跑批器自测 **219 / 0** 恒等、宿主 MCP 工具数 **27**）+ 变更来源（E19 出包前自检闸门）。

**未跑 L1 全量回归** —— 未改任何 GUI 套件，未改共享契约（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）⇒ 未达触发条件。

---

## 七、诚实清单

1. **未 push** —— `origin/main` 本轮 3 个 commit 后 = **ahead 23 / behind 0**；push 属「对外发布」类不可逆动作，**无授权不做**。
2. **已入库** —— 本轮 8 个文件已按用户**逐文件点名**授权入库（见 §九）：`0fc2fc8` 闸门与报告入库 · `20511ff` 台账 · 本回执 hash 回填。
3. **闸门只覆盖「源码目录残留」这一类** —— 它**不能**判定「`out/` 是否与工作树一致」「安装包是否与 HEAD 一致」；这两类仍靠 E13 / E17 的「干净克隆出包」路线保证。
4. **口径限定 `electron/**` 与 `src/**`** —— **不检查** `resources/**` 与 `tools/**`（side-emit 会落在这两处的源码目录；其它目录的同名 `.js` 属正常产物或不存在此风险）。
5. **机器级（UAC）安装体验仍未验** —— 本机 `EnableLUA=0`，系统级变更 + 需重启 + 会污染 E14 取证基线 ⇒ **建议继续不动**。
6. **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下真实 Office/PDF 档。
7. **未跑 L1 全量回归**（未达触发条件）。
8. **一次破坏性动作**：在 `electron/shared/` 内造过**自造**夹具（非用户文件），已用可恢复删除收掉 ⇒ 仓内现状与 E18 收官时一致（`--ignored -uall` 0 行）。
9. **未读别的项目的交接卡** —— 结论只写进本仓库 `docs/` 与 `task.md`。
10. **本轮未出包** —— 闸门验证走的是 fail-closed 中止路径，无需真出包；`release\dist` 仍是 **E12 期历史包**（本轮未覆盖 / 未重出 / 未归档）。

---

## 八、下一棒建议（按优先级）

1. **入库授权** —— 本轮 8 个文件待逐文件点名入库。
2. **push 授权** —— `origin/main` ahead 20，**须用户单独授权**。
3. **把闸门扩到「`out/` 与工作树一致性」** —— E18 的另一半结论（主仓 `out/` 可能带残留）目前靠「出包前重建」人工保证；可考虑出包前比对 `out/main/index.js` 与干净克隆产物哈希（成本较高，收益需评估）。
4. **机器级（UAC）安装体验** —— 挂起中，**建议继续不动**。
5. **长期约定**（沿用）：新增文本文件一律 LF；`.ps1` 保持显式 `text eol=lf`；改行尾策略前先跑 `git -c core.quotepath=false ls-files --eol` 看 `w/crlf` / `w/mixed` 是否为 0；**出包一律走干净克隆**。

---

## 九、交付物与证据路径

**本轮新增 / 改动的仓库文件（8 个，全部已入库）**：

| 文件 | 动作 | 字节 / sha256 前 16 位 |
|---|---|---|
| `tools/pre-package-check.cjs` | **新增** | 13,074 B / `0C0DEF09ED57724C` |
| `tools/build-win-package.cjs` | 改（第 0 步 fail-closed 拦截） | 11,800 B / `7FC24DB4C46828ED` |
| `tools/ecommerce-selftest.cjs` | 改（E19 断言块 9 条 + 收尾链） | 138,992 B / `A020E906DBF781C7` |
| `package.json` | 改（新增 script `check:prepackage`） | 1,302 B / `A5BAF6EEAAF36ECB` |
| `docs/ecommerce-integration/ec-19-pre-package-residue-guard.md` | **新增**（本文） | — |
| `docs/relay/c46-gate-baseline.md` | 改（§四十八 新增断言登记） | — |
| `README.md` | 改（§5.232 + L269 索引行） | — |
| `task.md` | 改（第二百四十阶段） | — |

交接：`handoff-ecclaw-ecommerce-e19-2026-12-24.md`（仓库根，**gitignored 不入库**）；接力 prompt 会话内直出，不落盘。

**入库回执**：本轮 3 个 commit —— `0fc2fc8` 闸门与报告入库 · `20511ff` 台账 · 本回执（hash 回填）；`origin/main` 本轮 3 个 commit 后 = **ahead 23 / behind 0，仍未 push**。

**未改动**：`src/**` · `electron/**` · `resources/**` · `pnpm-lock.yaml` · `electron-builder.yml` · `.gitignore` · `out/**`（本轮未重建产物）。

**探针产物**（全部在 `C:\Temp\ecclaw-verify\`，**不入库**）：

| 路径 | 内容 |
|---|---|
| `e19-prepack-selftest.out` / `.err` | 新工具自测原始输出（PASS=21 / FAIL=0） |
| `e19-ecom.out` / `.err` | 电商族门禁原始输出（PASS=1495 / FAIL=0 / WARN=3） |
| `e19-gui.out` / `.err` | GUI 跑批器自测原始输出（PASS 219 / FAIL 0） |
| `e19-packprobe.out` / `.err` | **实弹拦截**原始输出（exit 1 + 残留点名 + 中止提示） |
