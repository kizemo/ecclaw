# E15 · `.gitattributes` 收敛（`* text=auto eol=lf`）影响面报告

- **批次**：E15（顺延批次 · **只出统计，不动配置**）· 2026-12-24
- **依据**：`handoff-ecclaw-ecommerce-e14-2026-12-24.md` §九「仍待用户裁决 4 项」第 2 项 + §十 下阶段建议第 4 项（原文口径：**「先出统计再决定，不动文件」**）
- **性质**：纯只读分析批次 —— 产品代码（`src/**` / `electron/**` / `resources/**` / `tools/**`）**零改动**、零新增 npm 依赖、宿主 MCP 工具数恒 **27**、零新增 MCP server、未跑真站套件（`phase3s` / `phase3q`）、**未 commit / 未 push**（铁律 8：未获逐文件点名不 commit / push）
- **探针产物**：全部落在 `C:\Temp\ecclaw-verify\`（不入库）

---

## 一、结论摘要（决策级）

1. **收敛不改任何已入库的 blob。** 索引里 `i/crlf=0`、`i/mixed=0` —— 所有文本在库内都是 LF。本次只是**改工作区/新克隆的检出字节**，不改历史、不产生假 diff（两个对照克隆的 `git status --porcelain -uall` 都是 **0 行**）。
2. **活断言零破。** 全仓 **721** 个硬编码 64-hex 指纹，逐个映射回「它所指的那个文件」再比对三种字节（主仓工作区 / CRLF 克隆 / LF 克隆）后：
   - **53** 个在两种检出下**同字节**（无行尾差）⇒ 永远绿；
   - **267** 个是 **LF 基**声明 —— 与主仓工作区现状**逐字节相符**，收敛后仍相符 ⇒ 仍绿；
   - **20** 个是 **CRLF 基**声明 —— 收敛后会变陈旧。
3. **这 20 条会陈旧的，全部落在文档台账与第三方来源登记表**，**没有任何门禁读它们**：`tools/` 对 `PROVENANCE` / `ledger-moved` **零引用**（grep 确认）⇒ 不阻断、不会让任何套件变红。
4. **收敛会顺手修掉一个今天就存在的隐患。** 上面那 267 条 LF 基声明（含 `resources/ecommerce/prompts/index.json` 每条 `sha256` / `source_sha256`、`tools/ecommerce-selftest.cjs` 的 `prompts.*.sha256` 与 `e5.vendor.sha256` 断言、`resources/ecommerce/vendor/ocr/PROVENANCE.json` 的第三方件指纹）在**主仓工作区是绿的**，但在**今天新建的克隆里是红的** —— 新克隆按系统级 `core.autocrlf=true` 检出成 CRLF，字节与 LF 基声明不符。这正是 E13 记录的「克隆包 ≠ 仓内包」那类字节差的一个**可复算成因**。收敛后克隆与工作区逐字节一致 ⇒ 该隐患消失。
5. **代价**：主仓工作区自身 **83** 个文件（77 CRLF + 6 mixed）需重新检出，CR 字节合计 **27,090 B**；全仓首次全新检出 **1,394** 个文件字节变、**净减 `256,669` B**。
6. **推荐**：**批准收敛**，并在同一次提交里把 20 条陈旧指纹按「追改」或「记为历史批次记录、按当时字节登记」二选一处理；**但本轮不执行** —— 交接卡口径是「先出统计再决定」，且 commit / push 需用户逐文件点名。

---

## 二、背景与目标

E13 首次记录了「**干净克隆的检出字节 ≠ 仓内工作区字节**」：根因是系统级 `core.autocrlf=true`，而仓库 `.gitattributes` 只钉了 `*.ps1 text eol=lf`，导致新克隆把文本检出成 CRLF，仓内工作区却是历史写入留下的 LF。E13 当时的裁决是「**只记录、不修**」（配置面变更待用户裁决）。E14 闭合了机器级安装分支后，把这条留在台账里。

E15 就是补上那块「统计」：**把 `.gitattributes` 收敛成 `* text=auto eol=lf` 到底会动哪些字节、有没有东西会因此变红、代价多大，一次性算清楚，再交用户裁决。** 按交接卡原文，本轮**不动任何配置文件**。

---

## 三、事实基线（全部盘上回读）

### 3.1 行尾策略来源

| 项 | 实测值 | 取得方式 |
|---|---|---|
| `core.autocrlf` | **true（系统级）** | `C:/Program Files/Git/etc/gitconfig`；仓库 local / 全局 user 配置**均为空** ⇒ **不随仓库走**，换机器/换 Git 安装即变 |
| `core.eol` | 未设置 | 同上 |
| 仓库 `.gitattributes` | **仅 1 条**：`*.ps1 text eol=lf` | 盘上回读 |

⇒ 现状是「**仓库只钉 .ps1，其余文本的检出行尾由机器的 Git 全局配置决定**」—— 同一份仓库在不同机器上检出字节不同。

### 3.2 主仓工作区行尾分布（受控文件 1,732 个）

| 索引行尾 | 工作区行尾 | 数量 | 含义 |
|---|---|---|---|
| `i/lf` | `w/lf` | **1,335** | 库内 LF、工作区 LF |
| `i/lf` | `w/crlf` | **77** | 库内 LF、工作区 CRLF（历史遗留） |
| `i/lf` | `w/mixed` | **6** | 库内 LF、工作区同行混用 |
| `i/-text` | `w/-text` | **262** | 二进制，Git 不做行尾转换 |
| `i/none` | `w/none` | **52** | 无换行结尾的小 JSON（`i/none` = 不适用行尾规则） |

### 3.3 索引事实（决定性）

**索引里 `i/crlf = 0`、`i/mixed = 0`** ⇒ **收敛不会改写任何已入库的 blob**，不改历史、不产生 rebase 噪音。

### 3.4 双克隆对照（决定性证据）

同一仓库克隆两次，只改「`.gitattributes` 等价规则」这一个变量：

| 克隆 | 规则 | 检出分布 | 总字节 |
|---|---|---|---|
| `ec15-clone-base` | 现状（系统 `autocrlf=true`） | crlf **1,407** / lf 11 / -text 262 / none 52 | **68,259,989** B |
| `ec15-clone-lf` | 模拟 `* text=auto eol=lf` | lf **1,418** / -text 262 / none 52 | **68,003,320** B |

⇒ **1,394 个文件的检出字节会变，净减 `256,669` B**；两个克隆的 `git status --porcelain -uall` **均为 0 行** ⇒ 不产生假 diff。

> 模拟手法：用 `git -c core.attributesFile=<临时文件>` 克隆。全局属性文件优先级**低于**仓库 `.gitattributes`，故该写法正确表达「仓库 `.gitattributes` 新增一条 `* text=auto eol=lf`」后的检出效果（仓库既有 `*.ps1` 规则同向叠加，无冲突）。

---

## 四、风险面：硬编码指纹逐条判定

### 4.1 判定方法（两轮迭代，结论以本轮为准）

- **第一轮（口径不足，已弃用）**：把每个硬编码 64-hex 常量与「它所在文件自身」的字节比对 ⇒ 只能回答「这个文件变没变」，回答不了「这个声明会不会失配」。
- **第二轮（本报告口径）**：把每个硬编码 64-hex 常量**映射回它所指的那个文件**，再比对三种字节（主仓工作区 / CRLF 克隆 / LF 克隆），分四档判定。

扫描口径：受控文本文件（28 种扩展名）全文正则 `(?<![0-9a-fA-F])[0-9a-fA-F]{64}(?![0-9a-fA-F])`，命中 **721** 个不同常量。

### 4.2 判定分布

| 判定 | 数量 | 含义 |
|---|---|---|
| `NO_TRACKED_FILE_MATCH` | **381** | 该常量不指向任何受控文件（git commit sha、提示词 id、随机标识等）⇒ 与行尾无关 |
| `SAFE_SAME_BYTES_IN_BOTH` | **53** | 所指文件在两种检出下字节相同 ⇒ 永远绿 |
| `SAFE_LF_BASED_MATCHES_WORKTREE` | **267** | 声明按 **LF 字节**记录，与主仓工作区**当前逐字节相符** ⇒ 主仓绿；**今天的 CRLF 新克隆里会红**，收敛后仍绿 |
| `RISK_CRLF_BASED_BREAKS_ON_CONVERGE` | **20** | 声明按 **CRLF 字节**记录，与主仓工作区当前相符 ⇒ 主仓绿；**收敛后会变陈旧** |

### 4.3 那 20 条会陈旧的（全部清单）

| 所指文件 | 指纹（前 16） | 记录在 |
|---|---|---|
| `docs/relay/ledger-moved-2026-12-06-phase180c36chain.json` | `368cca247add9c6f` | docs/relay/stage-4-c36-inventory.md |
| `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/LICENSE` | `45286bffeeb04f57` | resources/ecommerce/vendor/ocr/PROVENANCE.json |
| `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json` | `b40d9fec3a632405` | docs/relay/stage-4-c35-inventory.md |
| `docs/relay/ledger-moved-2026-12-18-phase195c53chain.json` | `3fedc175c9fb2c40` | docs/relay/stage-4-c53-inventory.md |
| `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/README.md` | `549168ed7c197068` | resources/ecommerce/vendor/ocr/PROVENANCE.json |
| `docs/relay/ledger-moved-2026-12-14-phase188c45chain.json` | `68ce0c4389af4719` | docs/relay/stage-4-c45-inventory.md |
| `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json` | `50d08de10c733906` | docs/relay/stage-4-c29-inventory.md |
| `docs/relay/ledger-moved-2026-12-08-phase185c41chain.json` | `cc6a10a6b2f00267` | docs/relay/stage-1-c41-inventory.md |
| `docs/relay/ledger-moved-2026-12-04-phase169c24chain.json` | `f3a2c9e5cf44caa4` | docs/relay/stage-4-c24-inventory.md |
| `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json` | `a713998f60123303` | docs/relay/stage-4-c44-inventory.md |
| `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/package.json` | `b7926d15c639d31d` | resources/ecommerce/vendor/ocr/PROVENANCE.json |
| `docs/relay/ledger-moved-2026-12-06-phase178c34chain.json` | `0a1e0c36b6ceb9c2` | docs/relay/stage-4-c34-inventory.md |
| `docs/relay/ledger-moved-2026-12-05-phase175c30chain.json` | `189bcca1d1e0124c` | docs/relay/stage-4-c30-inventory.md |
| `docs/relay/ledger-moved-2026-12-19-phase198c57chain.json` | `bce3e2f49e179b9b` | docs/relay/c58-bootstrap.json | docs/relay/ledger-moved-2026-12-19-phase199c58chain.json |
| `docs/relay/ledger-moved-2026-12-06-phase181c37chain.json` | `4061dfc41172c4d4` | docs/relay/stage-4-c37-inventory.md |
| `docs/relay/ledger-moved-2026-12-06-phase176c32chain.json` | `23b4b01edbf9730a` | docs/relay/stage-4-c32-inventory.md |
| `docs/relay/ledger-moved-2026-12-05-phase173c28chain.json` | `aad9787e93afd7eb` | docs/relay/stage-4-c28-inventory.md |
| `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/README.md.ejs` | `fd08489d45608bf4` | resources/ecommerce/vendor/ocr/PROVENANCE.json |
| `docs/relay/ledger-moved-2026-12-19-phase197c56chain.json` | `829fd0ecf6b198e7` | docs/plan-relay-c57.md | docs/relay/c57-bootstrap.json | docs/relay/ledger-moved-2026-12-19-phase198c57chain.json |
| `docs/relay/ledger-moved-2026-12-19-phase199c58chain.json` | `522c428a8648562b` | docs/relay/c58-unblock-2026-12-19.md |

**性质判定**：16 条是 relay 台账的**历史批次指纹**（`docs/relay/stage-*-inventory.md` / `c57-bootstrap.json` / `c58-unblock-*.md` / `plan-relay-c57.md` 记录归档台账文件当时的 sha256）；4 条是 OCR 第三方件的**来源登记指纹**（`resources/ecommerce/vendor/ocr/PROVENANCE.json` 记录 `wasm-feature-detect` 的 `LICENSE` / `README.md` / `README.md.ejs` / `package.json`）。

**为什么不断红**：
- `tools/` 对 `PROVENANCE` 与 `ledger-moved` **零引用**（grep 确认）⇒ 无门禁读取；
- `resources/ecommerce/vendor/ocr/PROVENANCE.json` 本身在「267 条 LF 基」清单里（即它的其它第三方件指纹是 LF 基、今天就与 CRLF 克隆不符）⇒ 该登记表本就只对「仓内工作区」成立；
- 4 个 `wasm-feature-detect` 文件里有 3 个（`LICENSE` / `README.md` / `README.md.ejs`）会被 `tools/after-pack-trim.cjs` 的文档裁剪规则**裁掉**，**根本进不了安装包**；只有 `package.json` 会随包走。

**处理建议（二选一，交给用户）**：
- **A（追改）**：收敛当次重新计算并回填这 20 条指纹；
- **B（记为历史）**：在报告与交接卡里登记「这些指纹按当时字节登记，属历史批次记录，不追改」。

### 4.4 收敛后仍然绿的活断言（关键清单）

| 断言位置 | 断言内容 | 收敛后 |
|---|---|---|
| `tools/ecommerce-selftest.cjs` L212–216 | `prompts.*.sha256`：索引里声明的落盘 `.txt` 字节 sha256 == 实际 | 绿（LF 基） |
| `tools/ecommerce-selftest.cjs` L218–222 | `prompts.*.source_sha256`：源文件字节 sha256 == 索引声明 | 绿（LF 基） |
| `tools/ecommerce-selftest.cjs` L65 / L79–84 | `contract.source_provenance`：契约来源件字节 sha256 | 绿（LF 基） |
| `tools/ecommerce-selftest.cjs` L270–272 | `icon.byte_identical`：图标两侧逐字节相等 | 绿（两侧同变） |
| `tools/ecommerce-selftest.cjs` L1316–1328 | `e5.vendor.sha256`：OCR 第三方件指纹 | 绿（LF 基） |
| `tools/ecommerce/extract-prompts.cjs` L726–735 | 提取前重算源文件 sha256 与 `EXPECTED_SOURCE_SHA256` 比对，不符即中止 | 绿（LF 基） |
| `tools/fixture-guard.cjs` | 夹具守卫 | 无行尾依赖 |

### 4.5 其他风险向量（全部已核）

| 风险向量 | 实测 | 判定 |
|---|---|---|
| 敏感扩展名（`.cmd` / `.bat` / `.sh` / `.node` / `.exe` / `.dll`） | 受控文件中**各 0 个** | 无 |
| `.ps1` | **11 个，且 11 个已全部是 LF**（受现有 `*.ps1 text eol=lf` 保护） | 收敛**不碰** .ps1 |
| 受控 `node_modules/` | **196 个**（第三方资源内） | 会被转换，但均在 §4.3 / §4.4 口径内 |
| 门禁对行尾策略的依赖 | `tools/` 内对 `gitattributes` / `autocrlf` / `eol=lf` / `core.eol` / `ls-files --eol` **零命中** | 门禁**不依赖**行尾策略 |
| 构建产物 `out/` | sourcemap **0 个**；仅 1 个文件含 CRLF（3 对） | 构建产物基本与行尾无关 |
| 打包裁剪路径重叠 | `tools/after-pack-trim.cjs` 会裁掉 node_modules 内非 openclaw 的 `*.md` / `*.mdx` / `*.txt` | §4.3 的 4 个第三方件里 3 个**进不了安装包** |
| 硬编码「文件字节长度」断言 | 扫描命中 **1** 处，但内容是 `maxImageBytes === 26214400`（常量比较，非文件字节断言） | 无关 |
| `.npmrc` | 仓内**无**；用户级 `C:\Users\Duanyi\.npmrc` 仅 `registry=https://registry.npmmirror.com`；`package.json` **无 `packageManager` 字段**；`pnpm-lock.yaml` 存在（lockfileVersion 9.0） | 与行尾无关；`.npmrc` 入库是**独立裁决项** |

---

## 五、逐项影响清单

### 5.1 全仓首次全新检出（1,394 个文件字节变）

| 类别 | 文件数 |
|---|---|
| DOCS_ONLY | 781 |
| RESOURCE_PACKED | 282 |
| TEST_SUITE | 197 |
| PRODUCT_SOURCE | 120 |
| OTHER | 11 |
| ROOT_DOC | 3 |

**变化最大者 Top 20（字节减少量）**：

| 文件 | Δ 字节 |
|---|---|
| `electron/main/document-preview.ts` | -9071 |
| `README.md` | -7949 |
| `task.md` | -5699 |
| `src/views/Workbench.tsx` | -5258 |
| `pnpm-lock.yaml` | -4976 |
| `tools/suites/phase95-e2e.cjs` | -3775 |
| `resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib.pretty.js` | -3752 |
| `resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib.pretty.dev.js` | -3752 |
| `resources/ecommerce/prompts/index.json` | -2986 |
| `electron/shared/types.ts` | -2667 |
| `electron/main/browser-host.ts` | -2461 |
| `src/views/Canvas.tsx` | -2114 |
| `src/styles.css` | -2045 |
| `resources/ecommerce/core/link-plan.cjs` | -1976 |
| `resources/ecommerce/contracts/style-refresh.json` | -1877 |
| `src/App.tsx` | -1788 |
| `tools/run-gui-suites.cjs` | -1577 |
| `resources/ecommerce/core/collector.cjs` | -1525 |
| `docs/relay/c46-gate-baseline.md` | -1495 |
| `tools/ecommerce-selftest.cjs` | -1478 |

### 5.2 主仓工作区自身（83 个文件，CR 字节合计 27,090 B）

| 类别 | 文件数 | CR 字节 | 文件（CR 字节） |
|---|---|---|---|
| DOCS_ONLY | 73 | 8593 | `docs/relay/ledger-moved-2026-12-15-phase190c47chain.json`(197) · `docs/relay/ledger-moved-2026-12-14-phase187c44chain.json`(193) · `docs/relay/chain-status.json`(189) · `docs/relay/ledger-moved-2026-12-15-phase189c46chain.json`(189) · `docs/relay/ledger-moved-2026-12-08-phase185c42chain.json`(188) · `docs/relay/ledger-moved-2026-12-16-phase191c48chain.json`(179) · `docs/relay/ledger-moved-2026-12-04-phase168c23chain.json`(175) · `docs/relay/ledger-archive-2026-11-27-phase142chain.json`(159) · `docs/relay/ledger-moved-2026-12-14-phase188c45chain.json`(159) · `docs/relay/ledger-archive-2026-12-03-phase163c18chain.json`(157) · `docs/relay/ledger-moved-2026-12-03-phase163c18chain.json`(157) · `docs/relay/ledger-moved-2026-12-03-phase165c20chain.json`(151) · `docs/relay/ledger-moved-2026-12-04-phase167c22chain.json`(148) · `docs/relay/ledger-moved-2026-12-04-phase169c24chain.json`(148) · `docs/relay/ledger-moved-2026-12-18-phase195c53chain.json`(144) · `docs/relay/ledger-archive-2026-12-02-phase161c16chain.json`(142) · `docs/relay/ledger-moved-2026-12-19-phase197c56chain.json`(142) · `docs/relay/ledger-archived-2026-12-03-phase164c19chain.json`(141) · `docs/relay/ledger-archive-2026-12-02-phase160c15chain.json`(141) · `docs/relay/ledger-moved-2026-12-03-phase164c19chain.json`(141) · `docs/relay/ledger-moved-2026-12-19-phase199c58chain.json`(141) · `docs/relay/ledger-archive-2026-11-29-phase152chain.json`(140) · `docs/relay/ledger-moved-2026-12-04-phase171c26chain.json`(139) · `docs/relay/ledger-moved-2026-12-11-phase186c43chain.json`(139) · `docs/relay/ledger-moved-2026-12-05-phase172c27chain.json`(137) · `docs/relay/ledger-moved-2026-12-04-phase170c25chain.json`(134) · `docs/relay/ledger-moved-2026-12-06-phase180c36chain.json`(133) · `docs/relay/ledger-moved-2026-12-19-phase196c55chain.json`(133) · `docs/relay/ledger-moved-2026-12-06-phase177c33chain.json`(132) · `docs/relay/ledger-archive-2026-12-01-phase159c14chain.json`(132) · `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json`(131) · `docs/relay/ledger-moved-2026-12-06-phase181c37chain.json`(131) · `docs/relay/ledger-archive-2026-12-02-phase162c17chain.json`(131) · `docs/relay/ledger-moved-2026-12-06-phase178c34chain.json`(131) · `docs/relay/ledger-moved-2026-12-06-phase179c35chain.json`(131) · `docs/relay/ledger-archive-2026-11-29-phase151chain.json`(130) · `docs/relay/ledger-archive-2026-12-01-phase158c13chain.json`(130) · `docs/relay/ledger-moved-2026-12-05-phase173c28chain.json`(129) · `docs/relay/ledger-moved-2026-12-06-phase176c32chain.json`(129) · `docs/relay/ledger-moved-2026-12-03-phase166c21chain.json`(128) · `docs/relay/ledger-moved-2026-12-18-phase195c54chain.json`(127) · `docs/relay/ledger-moved-2026-12-05-phase175c30chain.json`(127) · `docs/relay/ledger-archive-2026-11-30-phase156c11chain.json`(118) · `docs/relay/ledger-moved-2026-12-19-phase198c57chain.json`(117) · `docs/relay/ledger-archive-2026-11-30-phase155c10chain.json`(117) · `docs/relay/ledger-moved-2026-12-17-phase194c51chain.json`(115) · `docs/relay/ledger-archive-2026-11-27-phase145chain.json`(115) · `docs/relay/ledger-archive-2026-12-18-c52chain.json`(113) · `docs/relay/ledger-archive-2026-11-30-phase157c12chain.json`(113) · `docs/relay/ledger-moved-2026-12-18-phase195c52chain.json`(113) · `docs/relay/ledger-moved-2026-12-07-phase182c38chain.json`(111) · `docs/relay/ledger-moved-2026-12-08-phase183c39chain.json`(111) · `docs/relay/ledger-moved-2026-12-08-phase184c40chain.json`(107) · `docs/relay/ledger-archive-2026-11-30-phase154c9chain.json`(107) · `docs/relay/ledger-moved-2026-12-17-phase193c50chain.json`(106) · `docs/relay/ledger-archive-2026-11-30-phase153c8chain.json`(106) · `docs/relay/ledger-moved-2026-12-20-phase201c60chain.json`(106) · `docs/relay/ledger-moved-2026-12-21-phase202c61chain.json`(105) · `docs/relay/ledger-archive-2026-11-28-phase150chain.json`(105) · `docs/relay/ledger-moved-2026-12-20-phase200c59chain.json`(103) · `docs/relay/ledger-archive-2026-11-28-phase148chain.json`(101) · `docs/relay/ledger-moved-2026-12-17-phase192c49chain.json`(93) · `docs/relay/ledger-moved-2026-12-08-phase185c41chain.json`(85) · `docs/relay/ledger-archive-2026-12-02-phase162c17blockchain.json`(71) · `docs/relay/ledger-moved-2026-12-03-c20blocked-1203-1320.json`(60) · `docs/relay/c43-stage3-done.json`(16) · `docs/relay/c17-stage1-port-before.txt`(12) · `docs/relay/c55-bootstrap.json`(3) · `docs/relay/c54-bootstrap.json`(3) · `docs/relay/stage-3-c8-progress-resume.md`(3) · `docs/relay/c53-restart-stage2.json`(1) · `docs/relay/relay-runtime.json`(1) · `docs/relay/stage-3-c38-inventory.md`(1) |
| RESOURCE_PACKED | 4 | 402 | `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/LICENSE`(201) · `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/README.md`(87) · `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/README.md.ejs`(79) · `resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/package.json`(35) |
| PRODUCT_SOURCE | 3 | 6268 | `electron/shared/types.ts`(2667) · `electron/main/browser-host.ts`(2461) · `electron/main/host-service.ts`(1140) |
| TEST_SUITE | 2 | 3878 | `tools/suites/phase95-e2e.cjs`(3775) · `tools/fixtures/phase54/phase54-make.py`(103) |
| ROOT_DOC | 1 | 7949 | `README.md`(7949) |

⇒ 这 83 个文件在收敛提交后需要**重新检出**（`git checkout -- <路径>` 或重新克隆），否则会显示为「工作区已修改」。

---

## 六、交接卡第九节四项待裁决 —— 事实依据与推荐

| # | 待裁决项 | 本轮实测事实 | 推荐 |
|---|---|---|---|
| 1 | **是否 push 7 个提交** | `origin/main` **ahead 7 / behind 0**，7 个提交为 E11 `d1d25b2` · E12 `31275fe` · E12 回执 `63555d1` · E13 `a4c938e` · E13 回执 `57c49e5` · E14 `b7ad43f` · E14 回执 `5d42905`；用户上轮已点名「暂不推送」 | **维持不推送**（无新授权；push 是对外动作） |
| 2 | **是否执行 `.gitattributes` 收敛（`* text=auto eol=lf`）与 `.npmrc` 入库** | 收敛：索引零 blob 变化、活断言零破、20 条会陈旧的全是文档台账、无门禁读取 ⇒ **技术上低风险**；代价 = 首次全新检出 1,394 个文件字节变（净 −`256,669` B）+ 主仓 83 个文件需重新检出。`.npmrc` 入库：仓内无 `.npmrc`、用户级仅设 registry、`package.json` 无 `packageManager` ⇒ 入库可让「干净克隆装依赖」不依赖用户机器的 `.npmrc`（E13 实测：干净克隆装依赖 **reused 0 / downloaded 439**，需 registry 可达） | **两项都批**（收敛 + `.npmrc` 入库），但**分两次提交**：先 `.npmrc`，再 `.gitattributes` + 20 条指纹处理 ⇒ 回滚互不牵连 |
| 3 | **是否给 E11 / E12 / E13 旧报告「D 盘落点」加勘误行** | E14 实测机器级落点是 `C:\Program Files\ecclaw`（`ProgramFiles` / `ProgramFilesDir` / `ProgramW6432` 全指向 `C:\Program Files`；`C:\Program Files` 与 `D:\Program Files` 都是真实目录、非 junction）⇒ 旧报告记载不成立。精确行号已定位：`docs/ecommerce-integration/ec-11-report.md` L66 / L72 / L158 / L166 / L181 / L197 · `ec-12-report.md` L80 / L155 / L165 / L282 / L301 · `ec-13-report.md` L247 / L481 | **批**：在三个旧报告加一行勘误（指向 E14 §五 / 本报告），**不改原正文**（与 E14 的既定口径一致） |
| 4 | **是否临时打开 UAC（`EnableLUA=1`）** | 本机 `EnableLUA=0`（系统级关闭），是 E14 取证前提之一；改动属**系统级变更且需重启生效**，会**污染 E14 的复算基线** | **不批**（本轮不建议动；如要验「开 UAC 机器上的安装体验」，另起独立批次并单独记录基线） |

---

## 七、若批准的执行方案（可复算，建议顺序）

1. **`.npmrc` 入库**（独立提交）：只加 `registry=https://registry.npmmirror.com` 一行。
2. **`.gitattributes` 收敛**（独立提交）：在现有 `*.ps1 text eol=lf` 之后加 `* text=auto eol=lf`；**不动索引**（索引本来就是 LF）。
3. **重新检出工作区**：`git checkout -- .` 或对 §5.2 的 83 个文件逐个重新检出 ⇒ 主仓工作区与新克隆逐字节一致。
4. **处理 20 条陈旧指纹**：按 §4.3 的 A / B 二选一。
5. **验收**：
   - `git status --porcelain -uall` = 0 行；
   - 重建一个干净克隆 ⇒ `git ls-files --eol` 全部 `w/lf`（除 `-text` / `none`）且**与主仓工作区逐字节一致**；
   - `node tools/ecommerce-selftest.cjs` ⇒ 与基线 **PASS=1486 / FAIL=0 / WARN=3** 等值；
   - `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**；
   - L1 全量 122 套 ⇒ **3969 PASS / 0 FAIL / 5 SKIP**、0 个套件有红（耗时最长的一项，约 40 分钟）。
6. **回滚**：删掉 `.gitattributes` 的那一行 + `git checkout -- .` ⇒ 立即回到现状；`.npmrc` 同理。

---

## 八、诚实清单（未验证项）

1. **本轮未改任何配置文件**（`.gitattributes` / `.npmrc` 均未动）—— 只出统计。
2. **未跑任何门禁套件**（`ecommerce-selftest` / `run-gui-suites-selftest` / `tsc` / `electron-vite build` / L1 全量）—— 本轮**零源码改动**，构建产物与 E8–E14 基线一致；按铁律，无源码改动不触发 L1 全量。
3. **未重新出包、未做真机安装验收** —— 行尾策略不影响打包路径的可执行性，但**「收敛后重新出包，产物字节与现在逐字节不同」这一条未实测**（NSIS 出包本身含时间戳、不可复现）。
4. **未验证「收敛后在新克隆里跑 `ecommerce-selftest` 会绿」** —— 本报告是用「声明指纹 ↔ 文件字节三方比对」推出来的，**不是实跑出来的**；执行时应按 §七第 5 步实跑确认。
5. **§4.5 的「门禁无行尾依赖」是 grep 口径**（零命中），不等于「门禁在任何情况下都与行尾无关」。
6. **20 条陈旧指纹的处理方式（A 追改 / B 记为历史）本轮不代裁**，留给用户。
7. **`docs/relay/c46-gate-baseline.md` 本轮未加节** —— 按铁律 23（新增断言 / 套件时必须登记），本轮**零新增断言、零新增套件** ⇒ 无登记义务。
8. **交接卡第九节「4 项」的措辞以 `handoff-ecclaw-ecommerce-e14-2026-12-24.md` 原文为准**；本报告 §六按实质归纳，未逐字引用。
9. **未读任何别的项目的交接卡**；全部结论只写进本仓库 `docs/`。

---

## 九、证据路径（探针产物，全部在 `C:\Temp\ecclaw-verify\`，不入库）

| 文件 | 内容 |
|---|---|
| `ec15-collect.ps1` | 本报告全部数字的主采集脚本 |
| `ec15-verify2.ps1` | 硬编码指纹判定分布脚本（第二轮口径） |
| `ec15-hash-risk2.ps1` | 指纹映射法核验（中间版） |
| `ec15-final.json` | 采集结果：行尾分布 / 主仓 83 文件清单 / 双克隆字节 / 类别分布 / 风险 20 条 |
| `ec15-verdict.json` | 721 个硬编码指纹的逐条判定结果 |
| `ec15-clone-base\` | 对照克隆 A（现状规则，CRLF 检出） |
| `ec15-clone-lf\` | 对照克隆 B（模拟 `* text=auto eol=lf`，LF 检出） |
| `ec15-attrs-gitattributes` | 模拟用的全局属性文件（内容：`* text=auto eol=lf`） |

---

*本报告为 E15 批次交付物；本轮**未入库 / 未 push**（待用户逐文件点名）。*

## 十、收尾修正（E15 交付时，2026-12-24）

1. **§5.2 里 `README.md` 的 CR 字节（7,949 B）是「收尾修复前」的工作区状态**：修复 §5.228 重复插入时，`README.md` 被重写为**纯 LF**（`git ls-files --eol` ⇒ `i/lf w/lf`，CR 字节 = 0）⇒ 该项已不在「收敛执行时需重新检出的 83 个文件」里。**§三–§五 的结论不受影响**：双克隆对照是独立测量（不受主仓工作区状态影响），收敛影响面（1,394 文件 / 净减 256,669 B）不变。
2. **§5.228 重复插入已修复为 1 份**：首次写入时插入锚点串 `## 6. 技能与文件库` 被历史正文里的同名引用命中 5 处 ⇒ §5.228 被插入 5 份；现已修复，回读校验：`## 5.228` 标题计数 = **1**、`## 6. 技能与文件库` 精确标题计数 = **1**，`README.md` 净改动 = **16 增 / 1 删**（含 L269 索引行改指 §5.228）。
3. **`README.md` 工作区行尾现为 LF**：与 `AGENTS.md` §「`README.md` §5.x …（CRLF，收尾脚本按 EOL 自适应）」的注记不一致。**取 LF 的理由**：仓内 `HEAD:README.md` blob 本身是 LF（1,028,641 B），保持 LF 才能让 `git diff --numstat` 收敛为 16/1、让入库 blob 继续是 LF（与前 7 个提交同风格）；若把工作区留成 CRLF，实测 git 不做 CRLF→LF 归一化，diff 会退化成整文件重写（7,964 增 / 7,949 删）。**下一棒写 README 时按「EOL 自适应」处理即可（当前读到 LF ⇒ 写 LF）**，若要改回 CRLF，须同步决定 blob 风格。
