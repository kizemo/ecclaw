# E18 顺延批次报告：两个陈旧 `.js` 编译残留的根因取证与处置裁决 + E13 → E17 安装包差 3,157 B 逐文件归因

> **批次性质**：顺延批次 E18，承接 `handoff-ecclaw-ecommerce-e17-2026-12-24.md` §六「下一棒建议」**第 1 条**（裁决两个陈旧 `.js` 残留）与**第 3 条**（E13 → E17 包差 3,157 B 逐文件归因）。
>
> **红线**：`src/**` / `electron/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` / `.gitignore` **零改动**，零新增 npm 依赖，宿主 MCP 工具数恒 **27**，未跑真站套件（`phase3s` / `phase3q`），`F:\soft` 下真实 Office/PDF 档只读，探针只写 `C:\Temp\ecclaw-verify\`，**push 不在本轮授权内**（对外发布类不可逆动作），禁 `git add -A` / `git add .`。
>
> **本轮已按用户授权删除这两个陈旧 `.js`**（精确路径、无通配符、可恢复删除 → 本机回收站），并完成主仓重建与门禁复跑 ⇒ **E17 §六 第 1、2 条同时闭合**（见 §五）。

---

## 一、本轮范围

| # | 承接项 | 状态 | 落点 |
|---|---|---|---|
| 1 | E17 §六 第 1 条：裁决 `electron/shared/` 两个陈旧 `.js` 残留 | **已完成**（取证 → 用户拍板 → 已删除 → 主仓重建复现 → 门禁复跑） | §二 – §五 |
| 2 | E17 §六 第 3 条：E13 → E17 包差 3,157 B 逐文件归因 | **已完成，精确对账** | §六 |
| 3 | E17 §六 第 2 条：主仓 `out/` 与工作树对齐 | **已完成**（重建后与干净克隆逐字节同哈希） | §四 · §七 |
| 4 | E17 §六 第 4 条：push | **未做**（无授权） | §八① |

---

## 二、裁决对象：两个陈旧 `.js` 残留（事实卡，盘上回读 2026-12-24 21:05）

| 文件 | 大小 | sha256 | mtime | 是否入库 |
|---|---|---|---|---|
| `electron/shared/clear-data.js` | **8,547 B** | `4B68E728BC5F1C26F5250260514829622DA6FD0AE5E8C76048751DB7A7070C43` | 2026-11-25 20:07:26 | **从未入库** |
| `electron/shared/types.js` | **177 B** | `F6672A7C3E184DE377762B02678BDDE1E78C221A299DD5B4ED3006CCFE87F228` | 2026-11-25 20:07:26 | **从未入库** |

**从未入库的证据**：

- `git log --all -- 'electron/shared/clear-data.js' 'electron/shared/types.js'` ⇒ **空**（全历史无任何提交触碰过这两个路径）。
- `git log --all --diff-filter=D --` 同两路径 ⇒ **空**（不是「入库后被删」，是**从未存在过**）。
- `.gitignore` **第 42–43 行**原文：

  ```
  # tsc side-emit 产物落在源码目录（真源是同名 .ts，不入库）
  electron/shared/*.js
  ```

  ⇒ 仓级口径**明文规定**：真源是同名 `.ts`，同名 `.js` 是 tsc side-emit 产物，**不入库**。

**`electron/shared/` 目录（裁决前 5 个文件，盘上回读 2026-12-24 21:05）**：

| 文件 | 大小 | mtime | 角色 |
|---|---|---|---|
| `canvas-layer.ts` | 4,886 B | 2026-11-26 09:47:57 | 真源 |
| `clear-data.ts` | 11,009 B | 2026-11-23 21:21:05 | 真源 |
| `types.ts` | 95,069 B | 2026-12-24 18:23:08 | 真源 |
| `clear-data.js` | 8,547 B | 2026-11-25 20:07:26 | **陈旧 side-emit 残留** |
| `types.js` | 177 B | 2026-11-25 20:07:26 | **陈旧 side-emit 残留** |

> `.gitignore` 命中 ⇒ 这两个文件**默认 `git status` 看不见**，必须 `git status --ignored -uall` 才可见。

**裁决后目录现状（盘上回读 2026-12-24 21:17:51）**：两个 `.js` 的 `Test-Path` 均为 **False** ⇒ 目录只剩 **3 个真源 `.ts`**（`canvas-layer.ts` 4,886 B / `clear-data.ts` 11,009 B / `types.ts` 95,069 B，**sha 与 mtime 均未变**）；`git status --porcelain --ignored -uall -- electron/shared` ⇒ **零行**（该目录下已无任何被忽略文件）⇒ 「两个源码真相」的结构性隐患**已消除**。

---

## 三、根因坐实：可由当前 `.ts` **逐字节再生** ⇒ 删除的信息损失为零

**复现命令（tsc 5.9.3，与 11-25 那次同版本）**：

```powershell
& F:\soft\00selfmade\ecclaw\node_modules\.bin\tsc.cmd electron/shared/clear-data.ts `
  --outDir C:\Temp\ecclaw-verify\e18-tsc-repro --module commonjs --target es2022 --skipLibCheck
& F:\soft\00selfmade\ecclaw\node_modules\.bin\tsc.cmd electron/shared/types.ts `
  --outDir C:\Temp\ecclaw-verify\e18-tsc-repro2 --module commonjs --target es2022 --skipLibCheck
```

**产出对照（盘上回读）**：

| 产物 | 大小 | sha256 | 与盘上残留是否逐字节相同 |
|---|---|---|---|
| `e18-tsc-repro\clear-data.js` | 8,547 B | `4B68E728BC5F1C26F5250260514829622DA6FD0AE5E8C76048751DB7A7070C43` | **是**（哈希逐位相同） |
| `e18-tsc-repro2\types.js` | 177 B | `F6672A7C3E184DE377762B02678BDDE1E78C221A299DD5B4ED3006CCFE87F228` | **是**（哈希逐位相同） |

⇒ **两个残留都不是「独有信息」，而是当前 `.ts` 真源的确定性编译输出**。删掉它们 ⇒ **信息损失为零**，任何时候都能逐字节重建。

**残留是怎么来的**：`tsconfig.node.json` / `tsconfig.web.json` 均为 `noEmit: true` + `composite: true` ⇒ 现有构建链路**不会**产出 side-emit ⇒ 这两个文件是 **2026-11-25 某次直接调用 `tsc`（未带 `--outDir`）** 留在源码目录里的历史物（mtime 两者同为 2026-11-25 20:07:26），此后 `.ts` 真源继续被修改（`types.ts` 的 mtime 已到 2026-12-24 18:23:08），而这两个 `.js` **再也没有被同步过** ⇒ 它们的**内容恰好仍等于当时的编译结果**，属「与真源同源但已陈旧」的特例。

**导出对等性核对**：`clear-data.js` 的运行时导出符号与 `clear-data.ts` **完全一致**（TS-ONLY 5 个名字纯为类型：`ClearDataCookieScope` / `ClearDataPrefs` / `ClearDataRequest` / `ClearDataResult` / `ClearDataTimeRange`，编译后不产出）⇒ 两者**不存在「`.js` 里多出真源没有的运行时能力」**这种风险。

---

## 四、影响面：`.js` 排在 `.ts` 之前被解析 ⇒ 主仓构建多一个模块

**引用面（仓内全量扫描）**：**46 处 / 41 个文件**以**无扩展名**路径 import 这两个模块（`from '.../shared/clear-data'` / `from '.../shared/types'`），覆盖 `electron/main/**`（含 `host-service.ts` / `host-history.ts` / `host-clear-data.ts` / `host-clear-data-prefs.ts` / `canvas/**` / `ecommerce/**` / `platform-packages.ts` 等）、`electron/preload/index.ts`、`src/api.ts` / `src/views/Workbench.tsx` / `src/browser-detached/main.ts` / `src/lib/downloads-view.ts`。

无扩展名 ⇒ 解析顺序 **`.js` 优先于 `.ts`** ⇒ 只要这两个 `.js` 还在磁盘上，**主仓构建就会把 side-emit 当真源吃进去**，形成「同一个仓库、两个源码真相」。

**产物差异（E17 判别性实验 + E18 盘上回读）**：

| 产物 | 主仓（带残留） | 干净克隆（无残留） | 差 |
|---|---|---|---|
| `out/main/index.js` | 1,032,269 B / `3DE78EA0…` | **1,028,262 B / `E4F19DCA…`** | **+4,007 B**（主仓多一个模块） |
| 渲染层 JS | `index-C6O33QI-.js` 1,799,377 B | `index-CR2FBDyJ.js` 1,794,435 B | **−4,942 B**（文件名哈希连带改名） |

E17 已用**判别性实验**证明这是唯一差异源：两个 `.js` 临时改名 `.bak-e17` → 主仓重建 → 产物与干净克隆**逐字节同哈希** → 随后已原样恢复原名。

**由此坐实的一条历史订正**：E16 台账 §5.229 记的「`out/` main **1,032,269 B**」是**带残留的产物**，不是 HEAD 的忠实产物；HEAD 忠实产物是 **1,028,262 B / `E4F19DCA…`**。

**主仓 `release\dist` 里那份包也是带残留的**：`release\dist\ecclaw-0.2.0-setup.exe` = **323,668,460 B**，mtime **2026-12-24 12:39:27** ⇒ 按 `docs/ecommerce-integration/ec-13-report.md` L296 的记载，那是 **E12 期**的包（E12 = 323,668,460 B）；其 `resources\app\out\main\index.js` = **1,032,269 B** ⇒ **该历史包本身即带残留**。

**当前主仓 `out/` 的状态（盘上回读）**：`out\main\index.js` = 1,028,262 B / `E4F19DCA…`（E17 实验后的「去残留版」），`out\preload\index.js` = 26,153 B / `BB2B6A35…`，`out\preload\browser-tab.js` = 4,175 B / `CABA8DDC…`，`out\renderer\index.html` = 718 B / `197375BA…`，`out\renderer\assets\index-CR2FBDyJ.js` = 1,794,435 B / `4E9CC274…`。
✅ **裁决已执行并闭环（2026-12-24 21:17:51）**：两个 `.js` 已删除（可恢复）⇒ 主仓重建（`electron-vite build`，exit **0** / **2.1 s**）后 `out\main\index.js` = **1,028,262 B / `E4F19DCA83601201DF574BC1229A734C5E0DF6907198F90EE044B661C80D0E00`**，与干净克隆 `release\e17-clone\out\main\index.js` **逐字节同哈希**（`out\preload\index.js` 26,153 B / `BB2B6A35…`、`out\preload\browser-tab.js` 4,175 B / `CABA8DDC…`、`out\renderer\index.html` 718 B / `197375BA…` 亦全同；渲染层资源名回到 `index-CR2FBDyJ.js` 1,794,435 B / `4E9CC274…` + `index-BMP_gudJ.css` 121,342 B）⇒ **主仓 `out/` 与工作树已对齐**，E17 §六 第 2 条闭合。

---

## 五、三个处置选项与**裁决结果**（**用户已拍板：选项 ① 删除 · 已执行**）

| 选项 | 做法 | 后果 | 评价 |
|---|---|---|---|
| **① 删除（推荐）** | 删 `electron/shared/clear-data.js` 与 `electron/shared/types.js` | ① 信息损失**为零**（tsc 可逐字节再生，§三）；② 主仓构建与干净克隆**逐字节同哈希**；③ 与 `.gitignore` L42–43 既有口径一致（真源是 `.ts`）；④ 仓库回到「单一源码真相」 | **推荐**。删除属不可逆动作，按全局红线 A 组须**用户点名具体文件清单 + 明确 `rm <精确路径>`（无通配符）+ 复述确认** |
| ② 重新生成 | 用 tsc 重新生成这两个 `.js` | ① `.js` 仍然**排在 `.ts` 前面被解析** ⇒ 「两个源码真相」的结构性隐患**原样保留**；② 每次改 `.ts` 都得记得重跑 tsc，否则又陈旧 ⇒ **新造一个漂移源**；③ 主仓与克隆的产物**仍不同哈希** | 不推荐：花力气维持一个不该存在的状态 |
| ③ 加 `.gitignore` 豁免 + 迁移到别处 | 给这两个文件开豁免并挪走 | ① 与 `.gitignore` L42–43 既有口径**冲突**（真源是 `.ts`）；② 要新增豁免规则 + 维护第二处路径 ⇒ 维护面更大；③ 收益与 ① 相同 | 不推荐：成本更高、口径更乱 |

**裁决与执行结果（用户已授权，序列已全部走完）**：

1. ✅ **复述确认**：已复述两个精确路径 + 删除命令，用户回复「**删除这两个 .js**」⇒ 满足全局红线 A 组（用户点名具体文件清单 + 明确 `rm <精确路径>` + 无通配符 + 复述确认）。
2. ✅ **删除已执行**：`rm -- "F:\soft\00selfmade\ecclaw\electron\shared\clear-data.js" "F:\soft\00selfmade\ecclaw\electron\shared\types.js"` ⇒ 输出 `mavis-trash: moved to trash: …` ⇒ **两个文件已移入回收站（可恢复）**，非永久删除。
3. ✅ **主仓重建**：`electron-vite build` exit **0** / **2.1 s** ⇒ `out\main\index.js` = **1,028,262 B / `E4F19DCA…`**，与干净克隆**逐字节同哈希**（§四）⇒ **E17 §六 第 2 条「主仓 `out/` 与工作树对齐」闭合**。
4. ✅ **门禁复跑（删除后 21:17）**：`ecommerce-selftest` **PASS=1486 / FAIL=0 / WARN=3**（exit 0）· `run-gui-suites-selftest` **PASS 219 / FAIL 0**（exit 0）⇒ 与删除前**恒等**（断言集未变）⇒ **E17 §六 第 1 条闭合**。
5. ⇒ 此后「从主仓出包」与「从干净克隆出包」产物可对齐 —— 但**出包仍建议继续走干净克隆**（E13 / E17 已验证路线）。

**本轮明确不夹带的事**：不新增 `tools/` 出包自检脚本（属**新增断言** ⇒ 触发铁律 23 的基线登记义务 ⇒ 列为 E19 候选，见 §九）；不改 `.gitignore`（不新增豁免）；不改任何源码 / 配置；**不重出安装包**（本轮只做主仓重建与门禁复跑）。

---

## 六、E13 → E17 安装包差 3,157 B 逐文件归因（E17 §六 第 3 条，**已完成**）

### 6.1 两个包的身份（盘上回读）

| 包 | 路径 | 大小 | mtime | sha256 前 8 位 |
|---|---|---|---|---|
| E13 包 | `release\e13-pack2\dist\ecclaw-0.2.0-setup.exe` | **323,669,874 B** | 2026-12-24 15:41:21 | `CBF8EDA2` |
| E17 包 | `release\e17-clone\release\dist\ecclaw-0.2.0-setup.exe` | **323,666,717 B** | 2026-12-24 20:41:34 | `75410BCA` |
| **差** | | **−3,157 B** | | |

### 6.2 树内总账（`win-unpacked` 逐文件比对）

| 口径 | E13（`release\e13-pack2\dist\win-unpacked`） | E17（`release\e17-clone\release\dist\win-unpacked`） |
|---|---|---|
| 文件数 | 26,377 | 26,377 |
| 总字节 | **793,857,395 B** | **793,818,213 B** |
| **净差（B − A）** | | **−39,182 B** |

分解：**同路径同名的 26,102 个文件**（字节数相同）内容哈希全同；**269 个同路径文件字节不同**（净 **−36,647 B**）；**6 对改名**（净 **−2,535 B**）⇒ −36,647 + −2,535 = **−39,182 B** ✓。

### 6.3 269 个同路径差异文件的分类

| 类别 | 文件数 | 字节贡献 | 判据 |
|---|---|---|---|
| **纯 CRLF → LF** | **264** | **37,536 B** | 去掉全部 CR 字节后，与 E17 侧**逐字节相等**（sha256 归一化哈希相同），且字节差恰等于 CR 字节数 |
| **渲染层入口 HTML** | 3 | **217 B** | `out\renderer\index.html`(CR 16) · `cert-warning.html`(CR 16) · `browser-detached.html`(CR 185) —— 字节差**恰等于** CR 字节数，但内容差在**同名等长的 chunk 哈希名**（Vite 的 HTML → chunk 占位符 hash 传播，E17 受控实验已坐实此机理） |
| **真实内容更新** | 2 | **−1,106 B** | `resources\ecommerce\ATTRIBUTION.md` 21,798 → **22,113 B**（+315 B）· `resources\ecommerce\vendor\ocr\PROVENANCE.json` 40,420 → **41,211 B**（+791 B）⇒ 归因 commit **`a9560e1`**（E16「指纹注记与旧报告勘误」；`git log` 显示这两个文件此后**未被任何 commit 再改**） |

### 6.4 6 对改名的分类

| 旧名 → 新名 | 字节 | 判据 |
|---|---|---|
| `browser-detached-DG_Kg0Qh.js` → `browser-detached-DJ_8Kb56.js` | 16,513 → 16,513（±0） | **逐字节相同**（sha256 相同），仅文件名哈希变 |
| `cert-warning-BPZ4JVxZ.js` → `cert-warning-CVEWC_gI.js` | 2,984 → 2,984（±0） | **逐字节相同** |
| `index-DNhzKaW4.js` → `index-CR2FBDyJ.js` | 1,794,435 → 1,794,435（±0） | **逐字节相同**（内容 sha256 `4E9CC274…`，与 E17 受控实验的改名对完全一致） |
| `browser-detached-Dlma7hfL.css` → `browser-detached-BdIKRxxx.css` | 10,556 → 10,201（**−355**） | 去掉 CR 后**逐字节相等** ⇒ 纯行尾 |
| `cert-warning-BiqAfc1n.css` → `cert-warning-DnoThlya.css` | 2,579 → 2,444（**−135**） | 同上 |
| `index-Do2PGqUo.css` → `index-BMP_gudJ.css` | 123,387 → 121,342（**−2,045**） | 同上（行数均 2,671，去 CRLF 后归一化相等） |

### 6.5 精确对账（**本节是 E18 的核心结论**）

```
CRLF → LF 行尾收敛贡献  = 37,536（264 个同路径文件）
                        +    217（3 个渲染层入口 HTML）
                        +  2,535（3 对改名 CSS）
                        = 40,288 B

真实内容更新（B 比 A 大） = 315（ATTRIBUTION.md）
                        + 791（PROVENANCE.json）
                        = 1,106 B

树内净差 = 40,288 − 1,106 = 39,182 B   ← 与 §6.2 实测净差 39,182 B 精确吻合 ✅
```

⇒ **E13 → E17 的树内 39,182 B 差 = 行尾收敛 40,288 B（占 102.8%）− 真实内容更新 1,106 B（占 2.8%）**。

### 6.6 为什么安装包只差 3,157 B（≠ 树内 39,182 B）

- **NSIS 压缩流对任意字节变化都敏感**：内部 39,182 B 的文本差异经 deflate 后**既不线性放大也不线性缩小**（压缩块大小、字典复用、熵分布共同决定），安装包字节数**不能当指纹用**（与 `ec-13-report.md` L470 的既有结论一致）。
- E13 与 E17 **不是同一 HEAD**：E13 包出在 `a9560e1`（E16 内容更新）**之前**，E17 包出在其后 ⇒ 两者既有行尾差，也有那 1,106 B 的真实内容差。
- ⇒ **E17 §诚实清单第 ④ 条「E13 → E17 包差 3,157 B 未做逐文件归因 —— 其余差额未定位」在本轮闭合**：差额 100% 定位到「行尾收敛（40,288 B）− E16 期两文件真实内容更新（1,106 B）」，**无任何一处是产品功能变更导致的内容差异**。

### 6.7 对 E17 诚实清单的订正（**新增结论，不改 E17 原文**）

| 原登记（E17 task.md 第二百三十八阶段 诚实清单第 ④ 条） | E18 订正 |
|---|---|
| 「E13 → E17 包差 3,157 B 未做逐文件归因 —— 纯行尾效应的受控部分见证据八，其余差额**未定位**」 | **已定位**：树内 39,182 B 差 = CRLF 收敛 40,288 B − 真实内容更新 1,106 B（`ATTRIBUTION.md` +315 / `PROVENANCE.json` +791，均归因 `a9560e1`）；**零处产品功能变更**。安装包 3,157 B 与树内字节差**非线性对应**（NSIS 压缩流） |

---

## 七、门禁

| 门禁 | E18 实测 | 与基线 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1486 / FAIL=0 / WARN=3**（exit 0）· **删除后复跑（21:17）同值** | 与 E8 / E10 / E11 / E12 / E14 / E17 **恒等**（WARN 3 = E1 既有 `prompts:*reconstructed_diff`） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0）· **删除后复跑（21:17）同值** | 恒等 |
| L1 全量回归 | **未跑** | 本轮**零新增断言、零新增套件** ⇒ 未达触发条件 |

⇒ 按**铁律 23**（基线文件显式登记，新增断言/套件须登记基线值 + 变更来源）：本轮**零新增断言 / 零新增套件** ⇒ `docs/relay/c46-gate-baseline.md` **不加节**。

---

## 八、诚实清单（未验证 / 边界）

1. **未 push** —— `origin/main` 仍 **ahead 17 / behind 0**（本轮 3 个 commit 提交后 = ahead 20 / behind 0，仍未 push）；push 属「对外发布」类不可逆动作，**无授权不做**。
2. **已删两个 `.js`（本轮唯一删除动作）** —— 走**可恢复**路径（回收站），非永久删除；删除后 `electron/shared/` 只剩 3 个真源 `.ts`，`git status --ignored -uall -- electron/shared` 零行（§二）。除这两个文件外，**本轮零删除**。
3. **未改任何源码 / 配置** —— `src/**` / `electron/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` / `.gitignore` 一字未动；`out/` 已重建（gitignored，不入库）⇒ **主仓 `out/` 与工作树已对齐**（§四）。
4. **安装包字节不可复现** —— NSIS 含时间戳；E18 的归因只覆盖**树内文件字节**，不覆盖压缩流本身（§6.6）。
5. **归因只覆盖 E13 → E17 这一对包** —— 不外推到其它批次或未来包。
6. **机器级（UAC）安装体验仍未验** —— 本机 `EnableLUA=0`；系统级变更 + 需重启 + 会污染 E14 取证基线 ⇒ **建议继续不动**。
7. **未跑真站套件**（`phase3s` / `phase3q`），未触碰 `F:\soft` 下任何真实 Office/PDF 档。
8. **未跑 L1 全量回归**（零断言零套件变更）。
9. **未读别的项目的交接卡** —— 全部结论只写进本仓库 `docs/` 与 `task.md`。
10. **主仓 `release\dist` 仍是 E12 期历史包**（323,668,460 B，12-24 12:39:27），本轮未覆盖、未重出、未归档。
11. **`release\e17-clone` 与归档首包保留在盘上**（`release/` 已 gitignore，未入库）。

---

## 九、下一棒建议（按优先级）

1. ~~**拿到残留处置授权后**：按 §五「推荐执行序列」走 4 步~~ ⇒ **本轮已完成**（用户授权 → 精确路径删除 → 主仓重建并核 `1,028,262 B / E4F19DCA` → 删除后门禁复跑）⇒ **E17 §六 第 1、2 条已闭合**。
2. **装「出包前自检」**：新增 `tools/` 脚本，`electron/shared/*.js` 存在即 fail ⇒ 把「出包前先确认没有同名 `.js` 残留」从**纪律**升级为**可自动拦截**。⚠️ 属**新增断言** ⇒ 触发铁律 23 的基线登记义务（须同时登记基线值 + 变更来源）。
3. **push 授权** —— `origin/main` ahead 17，**须用户单独授权**。
4. **开 UAC 的机器级安装体验** —— 挂起中，**建议继续不动**。
5. **长期约定**（沿用）：新增文本文件一律 LF；`.ps1` 保持显式 `text eol=lf`；改行尾策略前先跑 `git -c core.quotepath=false git ls-files --eol` 看 `w/crlf` / `w/mixed` 是否为 0；**出包一律走干净克隆**。

---

## 十、交付物与证据路径

**本轮删除的文件（从未入库、被 `.gitignore` 忽略，已移入回收站可恢复）**：`electron/shared/clear-data.js`（8,547 B）· `electron/shared/types.js`（177 B）⇒ 删除理由与证据见 §三 / §五。

**本轮新增 / 改动的仓库文件**：

- 新增：`docs/ecommerce-integration/ec-18-residue-adjudication-and-pack-diff-attribution.md`（本文）
- 改动：`README.md`（§5.231 + L269 索引行）· `task.md`（第二百三十九阶段）
- 交接：`handoff-ecclaw-ecommerce-e18-2026-12-24.md`（仓库根，**gitignored 不入库**）；接力 prompt 会话内直出，不落盘。

**未改动**：`src/**` · `electron/**` · `tools/**` · `package.json` · `pnpm-lock.yaml` · `electron-builder.yml` · `.gitignore` · `docs/relay/c46-gate-baseline.md`（零新增断言 / 零新增套件 ⇒ 按铁律 23 不加节）。

**探针产物**（全部在 `C:\Temp\ecclaw-verify\`，**不入库**）：

| 路径 | 内容 |
|---|---|
| `e18-final-digest.txt` | **E18 关键数字总快照（权威取证，33,453 B）**：残留哈希 / tsc 再生哈希 / 两树逐文件差异清单 / CRLF 归因三桶 / 6 对改名判据 / 主仓 vs 克隆包差异 |
| `e18-residue-forensics.txt` | 早期残留取证片段（**仅 173 B、内容不完整**，仅存档参考；**完整取证以 `e18-final-digest.txt` 为准**） |
| `e18-tsc-repro\clear-data.js` · `e18-tsc-repro2\types.js` | tsc 逐字节再生产物（与盘上残留同哈希） |
| `e18-gate-ecom.out` / `.err` · `e18-gate-gui.out` / `.err` | E18 门禁复跑原始输出与终值 |
| `e18-closeout.txt` | **收官快照（52 行）：删除后目录复核 / `git status` / 主仓重建 exit 与产物 sha256 / 与干净克隆同哈希比对 / 删除后两套门禁终值** |
| `e18-build.out` / `.err` | 删除后主仓 `electron-vite build` 原始输出与 stderr（stderr 4 条 `INEFFECTIVE_DYNAMIC_IMPORT` 为既有告警，非失败） |

**权威台账**：`task.md` 第二百三十九阶段（E18）· `README.md` §5.231 · 本文（§一–§十）。
