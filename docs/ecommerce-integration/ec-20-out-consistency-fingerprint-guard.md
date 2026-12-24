# EC-20 · out/ 与工作树一致性闸门（构建指纹清单 fail-closed 拦截）

> 批次：**E20（顺延批次）** · 日期：**2026-12-24** · 性质：纯机器闸门，**零产品功能新增**
> 承接：交接卡 `handoff-ecclaw-ecommerce-e19-2026-12-24.md` §六 第 3 条待办「**把闸门扩到 `out/` 与工作树一致性**」（卡片标注「成本高、收益需评估」）。
> 本轮状态：**实现完成 + 实测全绿 + 已入库（3 个 commit）；未 push**（用户裁决 push 为「暂不 push，继续本地推进」）。

---

## §一 本轮目标与选题

E18/E19 已在机器层面堵住「源码目录有 side-emit 残留 ⇒ 构建吃进陈旧 `.js`」这一类事故（E19 的 `tools/pre-package-check.cjs`）。但 E18 结论还剩**后一半**没人管：

> 过去出包前只断言 `out/main/index.js` 等几个文件**存在**，**不校验新鲜度**。
> 于是「源码改了却忘了重新构建」时，陈旧产物会被**静默**打进安装包 —— 机器**不会**报错，只有等装到用户机器上才可能暴露。

E19 的闸门口径只覆盖「源码目录残留」，**不判定「`out/` 是否与工作树一致」**（E19 §结论三 诚实清单第 ③ 条已明写）。本轮就把这一条补上。

**选题一句话**：出包前必须证明「`out/` 里的产物，就是当前工作树源码构建出来的」——不能靠人记得先构建，要靠机器比对。

---

## §二 成本评估：两条路线对比（本轮实测数据）

卡片标注「成本高、收益需评估」，所以本轮**先量再选**，不拍脑袋。

| 路线 | 做法 | 实测成本 | 结论 |
|---|---|---|---|
| **A. 干净克隆重建 + 比对** | 每次出包前在干净克隆里重建，再逐文件比对 `out/` | **分钟级**（需重跑全量 `electron-vite build` + 依赖安装） | **放弃**：成本与出包频率不成比例；且干净克隆要求仓库处于「已入库 + 已 push」状态，本项目当前 ahead 23 未 push ⇒ 该路线在本仓库**当下根本跑不起来** |
| **B. 构建指纹清单** | 构建时把「源码指纹 + 产物指纹」落盘；出包前逐文件核对清单与现状 | **< 1 s** | **采纳** |

**路线 B 的成本实测（本轮在真实仓上量的）**：

| 目录 | 文件数 | 总体积 | 哈希耗时 |
|---|---|---|---|
| `src/` | 45 | 1.42 MB | 42 ms |
| `electron/` | 80 | 1.62 MB | 40 ms |
| `resources/` | 342 | 47.5 MB | 462 ms |
| `out/`（产物） | **14** | 3.06 MB | **28 ms** |
| **全量（src + electron + 产物）** | **139** | **6.1 MB** | **≈ 0.11 s**（加 `resources/` 亦仅 ≈ 0.6 s） |

⇒ 哈希法比「干净克隆重建」**便宜约三个数量级**，而 `out/` 只有 14 个文件、逐文件核对成本可忽略。**结论：卡片上「成本高」的顾虑，在哈希口径下不成立**（当时的顾虑应是针对「重建」口径）。

---

## §三 口径设计（本轮的关键取舍）

### 3.1 清单长什么样

构建结束后，`electron.vite.config.ts` 的指纹插件为每个 target 写一份 `仓库根/.ecclaw-fingerprint/<target>.json`：

```
.ecclaw-fingerprint/
  main.json      23,962 B
  preload.json   24,140 B
  renderer.json  25,838 B
```

每份清单含三段：

1. **source 段**：构建输入的**逐文件**列表（相对路径 + 字节数 + 内容 sha256）与**总指纹**；
2. **artifact 段**：该 target 产物的**逐文件**列表与**总指纹**；
3. **writtenAt**：写入时刻。

**树指纹算法**：对「相对路径 `\0` 字节数 `\0` 内容 sha256」逐项拼串后**排序**，再对排序结果整体哈希 ⇒ 与遍历顺序无关（确定性），任一文件的内容/大小/路径变化都会改变总指纹。

### 3.2 三个必须钉死的口径（都是踩过坑才定下来的）

1. **构建输入的指纹里必须包含「本工具自身」与「构建配置文件」**。
   否则改了指纹算法、却拿旧清单去核对，会出现**新旧算法混用的假绿**（两边算出来「恰好一致」）。现在 `SOURCE_INPUTS` 含 `tools/out-consistency-check.cjs` 与 `electron.vite.config.ts` ⇒ **改算法必重建**，混用不可能发生。
2. **清单只由构建插件写，没有「手动全量刷新」模式**。
   若允许手动刷新，就能「把陈旧 `out/` 洗白」—— 漏检漏洞直接从后门进来。现在**清单缺失一律当违规**（`manifest-missing`），**坏 JSON 也当缺失**。
3. **构建插件 fail-open，出包检查 fail-closed**。
   写不动清单只 `console.warn`（不让构建因为写指纹失败而挂掉）；但出包那一步一旦发现不一致，**直接 `process.exit(1)`**，拦在任何副作用（staging 重建、复制、打包）之前。

### 3.3 清单目录为什么放仓库根

`.ecclaw-fingerprint/` 放**仓库根**，不进 `out/`、不进 staging、不进安装包 ⇒
① `electron-builder.yml` 的 `files` 段**一字未动**（E18 记录的产物字节哈希不受影响）；
② 清单不会被自己的产物包含（避免自指）；
③ 已在 `.gitignore` 登记（构建产物不入库）。

---

## §四 工具与接线

### 4.1 新增 `tools/out-consistency-check.cjs`

- 字节数 **21,052 B** · sha256 `E5E071C9EF9225D5B0A2F571020730509247C30AC2163D0C3E263CE22C98FFA3` · LF 行尾。
- 对外接口：`runOutConsistencyCheck({ root, quiet })` → `{ ok, problems, details, source }`（**不退出进程**，供 `require`）；CLI 形态：本仓库 / `--root=<dir>` / `--write --target=<name>` / `--selftest`。
- **退出码**：`0` = 一致 · `1` = 不一致 · `2` = 查不了（目录不存在 / 未知 target）。`2` 不是 `0`，避免「查不了」被当成「通过」（E19 沿用同一约定）。
- **问题类型（kind）**：`manifest-missing`（清单缺失/损坏）· `source-drift`（构建输入变了、产物没重建）· `artifact-drift`（产物被手改或与清单不符）；每条都带**具体点名**（哪个文件变了 / 加了 / 没了）。
- `require.main === module` 守卫 ⇒ 被 `require` 时不会跑 CLI（E19 教训③）。

### 4.2 构建接线：`electron.vite.config.ts`

- 字节数 **2,486 B** · sha256 `60597EA43DE70BE13E1D2A45C42B23955569DF9439058EE7E95BE3E84F2A18EA`。
- 新增 `buildFingerprintPlugin()`（`apply: 'build'`）：`configResolved` 由 `config.build.outDir` 推 target 名（`main` / `preload` / `renderer`）与仓库根；`closeBundle` 里 spawn `node tools/out-consistency-check.cjs --write --target=<name>` 写清单，失败只警告。
- 已挂进 **main / preload / renderer 三个 target**（源码级断言 `e20.plugin_mounted_all_targets` 守着，防"只挂一半"）。

### 4.3 出包接线：`tools/build-win-package.cjs`

- 字节数 **12,896 B** · sha256 `0A9EF7C0BC82D54DF16BD8141B6ADD2BD62AC5BCEC1D6DD1F9D4123136A6EEFA`。
- 新增 `require('./out-consistency-check.cjs')`；在 E19 残留自检（**第 0 步**）之后插入**第 0.5 步**：

```js
const outCheck = runOutConsistencyCheck({ root: repoRoot });
if (!outCheck.ok) { /* 打印问题清单 */ process.exit(1); }
```

⇒ 两道闸门都在**staging 重建之前**，拦下时**零副作用**。

### 4.4 其它接线

- `package.json`：新增 script `"check:outconsistency": "node tools/out-consistency-check.cjs"`（`dist` 脚本**未动** —— `pnpm dist` 本来就是 `electron-vite build && node tools/build-win-package.cjs`，构建在前 ⇒ 清单自然新鲜）。
- `.gitignore`：新增 `.ecclaw-fingerprint/`（带 E20 注释）。

---

## §五 实测证据

### 5.1 新工具自测

`node tools/out-consistency-check.cjs --selftest` ⇒ **PASS=34 / FAIL=0**（exit 0）。

覆盖：写清单×3 · 清单结构完整 · 一致⇒过 · 源码改动⇒`source-drift` 且点名 · 产物被改⇒`artifact-drift` 且点名 · 产物缺文件⇒列出 · 清单缺失⇒`manifest-missing` · 清单坏 JSON⇒当缺失 · 扫描确定性 · 指纹稳定 · 未知 target 拒绝 · CLI 退出码 0/1/2 · `--write` 形态。

### 5.2 真实构建

`npx electron-vite build` ⇒ **exit 0 / 2 s**（main 168 ms · preload 18 ms · renderer 270 ms），三份清单落盘（23,962 / 24,140 / 25,838 B）。

构建输入 **131 个文件**（`src` 45 + `electron` 80 + `package.json` + `tsconfig.json` / `tsconfig.node.json` / `tsconfig.web.json` + `electron.vite.config.ts` + 工具自身），源码指纹 `780ad7f821ca9499…`。

产物逐文件计数：main **1** 个 · preload **2** 个 · renderer **11** 个 = **14 个**（与 §二 实测 `out/` 14 文件吻合）。

### 5.3 正例

`node tools/out-consistency-check.cjs` ⇒ **exit 0**：

```
  main: 源码一致 · 产物一致（1 个产物文件）
  preload: 源码一致 · 产物一致（2 个产物文件）
  renderer: 源码一致 · 产物一致（11 个产物文件）
OK：out/ 与当前工作树一致（构建指纹逐文件核对通过）。
```

### 5.4 负例（四组，靶子全部是自造夹具 / 临时改动，逐个还原并校验哈希）

| # | 场景 | 做法 | 结果 |
|---|---|---|---|
| A | **源码漂移** | 在 `src/ui-prefs.ts` 末尾追加一行注释 | **exit 1**；三个 target 全部 `source-drift`，点名「内容已变：src/ui-prefs.ts」；还原后 sha256 回到 `5D9023910940…`（**与改前逐位一致**） |
| B | **产物漂移** | 在 `out/main/index.js` 末尾追加一行注释 | **exit 1**；main `artifact-drift`，点名「内容已变：out/main/index.js」；还原后 sha256 **一致** |
| C | **清单缺失** | 把 `.ecclaw-fingerprint/main.json` 改名移开 | **exit 1**；`manifest-missing`「缺少构建指纹清单 —— out/main 未经当前构建流程产出」；改名回来后**复原确认** |
| D | **复位后复检** | 以上全部还原 | **exit 0**（回到 5.3 的正例状态） |

### 5.5 出包实弹拦截

在 `out/main/index.js` 上做临时改动后跑 `node tools/build-win-package.cjs`：

- **exit 1**；stdout 点名 `[artifact-drift] main：产物与清单不符（清单 artifact=cfb43c69bd97bc36… 当前=9955cdf03e85e816…）`，stderr「出包前一致性检查未通过：发现 1 项问题，已中止打包。」；
- **staging 未被触碰**：前后都是 **45,391 文件**、最新 mtime 均为 `2026-12-24T04:31:57.3954026Z` ⇒ **拦在 staging 重建之前，零副作用**；
- 产物已还原（sha256 **一致**）。

---

## §六 门禁与基线（铁律 23）

| 自测 / 门禁 | 原基线 | 新基线 | 增量 | 理由 |
|---|---|---|---|---|
| `node tools/ecommerce-selftest.cjs` | 1495 / 0（WARN 3） | **1507 / 0**（WARN 3） | **+12** | E20 断言块 12 条（工具存在 + 自测 exit 0 + 摘要可解析 + 自测 FAIL=0 + 自测断言数 ≥ 34 + 出包脚本存在 + **出包脚本已 require 一致性模块** + **出包脚本含 fail-closed 退出** + 构建配置存在 + **指纹插件存在** + **插件在 `closeBundle` 写清单** + **插件挂到 ≥3 个 target**；其中 4 条是**接线防拆断言**） |
| `node tools/out-consistency-check.cjs --selftest`（**新工具**） | —— | **34 / 0** | **+34** | E20 新增自测（见 §5.1） |
| `node tools/run-gui-suites-selftest.cjs` | 219 / 0 | **219 / 0** | 0 | 本环未改跑批器与任何 GUI 套件 |
| 宿主 MCP 工具数 | 27 | **27** | 0 | 零 IPC 改动（`resources/mcp/host-server.mjs` 一字未动） |

已在 `docs/relay/c46-gate-baseline.md` **§四十九** 登记（基线值 + 变更来源），符合铁律 23。

**未做「实仓一致性」断言**：干净克隆里既没有 `out/` 也没有清单，直接断言会假红。
⇒ 一致性由「新工具自测（34 条）+ 出包脚本实弹拦截」覆盖，**不写进电商族门禁**。

**未跑 L1 全量**：本轮未改任何 GUI 套件、未改共享契约（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）⇒ 未达触发条件。

---

## §七 改动清单（写集，6 个文件）

| 文件 | 动作 | 字节 | sha256 |
|---|---|---|---|
| `tools/out-consistency-check.cjs` | **新增** | 21,052 | `E5E071C9EF9225D5B0A2F571020730509247C30AC2163D0C3E263CE22C98FFA3` |
| `electron.vite.config.ts` | 改 | 2,486 | `60597EA43DE70BE13E1D2A45C42B23955569DF9439058EE7E95BE3E84F2A18EA` |
| `tools/build-win-package.cjs` | 改 | 12,896 | `0A9EF7C0BC82D54DF16BD8141B6ADD2BD62AC5BCEC1D6DD1F9D4123136A6EEFA` |
| `package.json` | 改 | 1,370 | `D9C0D5E87A756DC584626AC13506039F7109BB2F5513A2261E54613366ADEB9E` |
| `.gitignore` | 改 | 2,102 | `14BC7D102CA387FB025C9FA8D95BA83D724283899EB18793E858BAB49F8C1E31` |
| `tools/ecommerce-selftest.cjs` | 改 | 142,103 | `D230EC2B54D2B0793FCA6480C952DA170EB14E1DC6F0886CE44147753D73CD1C` |

另有三份文档同批入库：`docs/ecommerce-integration/ec-20-out-consistency-fingerprint-guard.md`（本文件，**新增**）· `docs/relay/c46-gate-baseline.md`（§四十九）· `README.md`（§5.233 + L269 索引行）· `task.md`（第二百四十一阶段）。

**零产品代码改动**：`src/**` / `electron/**` / `resources/**` **一字未动** · 零新增 npm 依赖 · `electron-builder.yml` 一字未动。

交接 `handoff-ecclaw-ecommerce-e20-2026-12-24.md`（仓库根，gitignored **不入库**）；接力 prompt 会话内直出，**不落盘**。

**入库回执**：本轮 3 个 commit —— `6400117` 闸门与报告入库（8 文件）· `275dba1` 台账（2 文件）· 本回执（hash 回填，3 文件）；`origin/main` **ahead 26 / behind 0，仍未 push**。

---

## §八 诚实清单

1. **已入库 / 未 push**：本轮 10 个文件已按用户逐文件点名授权入库（`6400117` 闸门与报告 8 文件 · `275dba1` 台账 2 文件 · 本回执 hash 回填 3 文件）；`origin/main` 仍 **ahead 26 / behind 0**（用户裁决「暂不 push，继续本地推进」）。push 属对外发布类不可逆动作，无授权不做。
2. **闸门只管「`out/` 是否由当前源码构建」，不管「安装包是否与 HEAD 一致」** —— 后者仍靠 E13 / E17 的干净克隆出包路线保证。
3. **清单不覆盖 `resources/**`**：本轮把 `resources/` 放进指纹会让 342 个文件 / 47.5 MB 进入每次比对（+462 ms），而 `resources/` 在构建中**不参与产物生成**（它由 `electron-builder.yml` 直接打包）⇒ 放进源码指纹属**假漂移源**（改一个资源文件就报「未重建」，但重建也不会变）。当前口径：`resources/` **不进**指纹，仍由 E19 的残留闸门与干净克隆路线覆盖。
4. **构建插件 fail-open**：写清单失败只警告 ⇒ 极端情况下构建成功但**没有清单** ⇒ 出包那一步会以 `manifest-missing` 拦下（**fail-closed 兜住了**，不会漏检，但会「本该能出的包出不来」）。
5. **清单不进版本库** ⇒ 干净克隆里第一次构建前必然 `manifest-missing` ⇒ 出包流程必须先构建（这是 `pnpm dist` 的既有语义，本轮未改）。
6. **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下真实 Office/PDF 档。
7. **未跑 L1 全量回归**（未达触发条件）。
8. **本轮唯一破坏性动作** = 临时改动 `src/ui-prefs.ts` 与 `out/main/index.js`（均为自造夹具式临时改动，已逐字节还原并用 sha256 验证）；`release/staging` 未被触碰。
9. **未读别的项目的交接卡**（共享路径 `maintenance\task-state\LATEST.md` 属别的项目，按用户纪律不读），全部结论只写进本仓库 `docs/` 与 `task.md`。
10. **本轮未出包**，`release\dist` 仍是 E12 期历史包。
11. **`out/main/index.js` 的哈希与 E18 记录一致吗** —— 一致（E18 记录 `1,028,262 B / E4F19DCA…`，本轮构建产物同为该哈希），说明本轮构建口径未改变产物字节；E20 的**清单机制**不改变任何产物字节（清单在仓库根，不进产物树）。

---

## §九 下一棒建议

1. **把 `resources/` 的一致性也管起来**（本轮 §八 第 ③ 条留下的缺口）：E19 的闸门只管 `electron/**` 与 `src/**`；`resources/` 会被 `electron-builder.yml` 直接打包进安装包，若源码仓里的资源与出包时用到的资源不一致，陈旧资源照样进包。可考虑给 `resources/` 也做「清单 + 比对」，或至少在 `electron-builder.yml` 里把 `resources/` 的来源钉死为某个已核对的目录。
2. **出包链加一条「安装包 ↔ 清单」的比对**：现在清单证明的是「`out/` 与工作树一致」，**没有**证明「装出来的 exe 里就是这份 `out/`」。E13/E17 的干净克隆路线覆盖了这一点，但没有机器闸门。
3. **`handoff` 里 §六 第 3 条已闭合**，建议把卡片里另外两条待办（若仍有效）排进下一棒。

---

*本报告所有数字均来自本轮盘上实测；产物哈希、文件字节数、门禁计数均可按 §七 的 sha256 复核。*
