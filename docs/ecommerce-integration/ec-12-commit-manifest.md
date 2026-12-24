# E12 逐文件入库清单（待用户点名，2026-12-24）

> 用途：按家规「禁 `git add -A` / `git add .`；未获逐文件点名不 commit / 不 push」，本文件把当前工作区的
> **每一个**待入库文件逐行列出（路径 + 字节 + sha256 前 16 位），沿用 E11 的 7 批分类（实际命中 3 批）。
> 用户点名哪几批（或哪几个文件）→ 会话按清单里的**精确路径**逐个 `git add`（不用任何通配符），再 commit。
> 生成方式：`git status --porcelain -uall -z`（零通配符；`.gitignore` 已排除的证据目录 / 打包产物 / handoff 不会出现）。
> 前身 `ec-11-commit-manifest.md` 留作**历史快照**（其内容已随 `d1d25b2` 入库，不再是待入库文件）。

## 〇、Δ vs E11 清单（E11 → E12 的漂移）

> **差分口径**：E11 的 481 个文件已随 `d1d25b2` 入库 ⇒ 它们**不在 `git status` 里**。
> 因此「消失」**不能**按「不在 git status」判定，必须按**盘上实体**判定（E12 首版生成器按前者判，
> 曾误报「消失 454」—— 已修正）。下表每项都可复算。

| 变化 | 文件数 | 说明 |
|---|---|---|
| 新增（工作区未跟踪新文件） | 1 | E12 新产出、此前不在仓里 |
| 内容变（E11 清单内、本轮改过） | 3 | 字节或 sha256 与 E11 清单记录不一致，且当前盘上内容与 HEAD 不同 |
| 清单快照漂移（内容与 HEAD 一致，非本轮改动） | 1 | E11 清单记录的是该文件入库前的旧快照，入库后内容已更新 |
| 内容变（E11 清单未收录、本轮新改的已跟踪文件） | 2 | E11 时它们已是仓内文件且未被改动 |
| 消失（盘上已不存在） | 0 | E11 清单里的文件被真删 |
| 未变（E11 清单其余文件） | 477 | 盘上内容与 E11 清单记录逐字节一致 |

> E11 清单共 481 条 = 未变 477 + 内容变 3 + 快照漂移 1 + 消失 0。

**内容变（E11 清单内，逐条）**：

```
docs/relay/c46-gate-baseline.md	195996->208274 B	sha a584ca5bad4c6454->7cc75fc1760d4f0a
README.md	1004893->1010342 B	sha 963c1f380567aef8->7fc773f8ef1aeb16
task.md	1288099->1297815 B	sha e13ae54a18a67d78->5a72a156ee9ade2c
```

**清单快照漂移（E11 清单记录 ≠ 入库内容，但当前盘上 == HEAD ⇒ 不是 E12 改动，逐条）**：

```
docs/ecommerce-integration/ec-11-report.md	E11 记录 18485 B / d007050925cee429	当前 18652 B / f6bdacbcf3e3f806
```

**内容变（E11 清单未收录的已跟踪文件，逐条）**：

```
 M	tools/lib/launch-sandbox-instance.cjs	21901	e46c562a8a66b523
 M	tools/start-sandbox-electron.ps1	5857	6dc75f1de38c88ad
```

**新增（未跟踪新文件，逐条）**：

```
??	docs/ecommerce-integration/ec-12-report.md	25826	2983706787ca438e
```

**消失**：**0**（E11 清单里的每个文件在盘上都还在，内容未变者已计入「未变」）。

## 一、总览

| 批 | 范围 | 文件数 | 其中已跟踪修改 | 新增未跟踪 | 字节合计 |
|---|---|---|---|---|---|
| 5 | 工具与 GUI 套件 | 2 | 2 | 0 | 27,758 |
| 6 | 文档与门禁台账 | 2 | 1 | 1 | 234,100 |
| 7 | 仓库根配置与台账 | 2 | 2 | 0 | 2,308,157 |
| — | **合计** | **6** | **5** | **1** | **2,570,015** |

**必须一起入库的两个高风险项**（漏了会静默出问题）：

1. `resources/ecommerce/vendor/ocr/node/node_modules/**`（196 文件 / 36,506,022 B）—— 参考图 OCR 的**生产运行时**；
   通用 `node_modules/` 规则会把它整棵排除，`.gitignore` 已加反忽略规则。新克隆仓库缺它 ⇒ 参考图 OCR 直接不可用。
2. `electron-builder.yml` + `tools/build-win-package.cjs` + `resources/ecommerce/vendor/ocr/**` 的 E8/E11 打包规则 ——
   少了 `files` 末尾的显式 include ⇒ 安装包缺 OCR 运行时（E8 首轮打包真出过这个问题）。

**不入库**（已在 `.gitignore`，本清单里不会出现）：`reports/`（根证据目录）· `release/`（打包产物）·
`handoff-*.md`（本交接文档）· `prompt-*.md`。

## 批 5 · 工具与 GUI 套件（tools/**）

共 2 个文件 / 27,758 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
 M	tools/lib/launch-sandbox-instance.cjs	21901	e46c562a8a66b523
 M	tools/start-sandbox-electron.ps1	5857	6dc75f1de38c88ad
```

## 批 6 · 文档与门禁台账（docs/**）

共 2 个文件 / 234,100 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
??	docs/ecommerce-integration/ec-12-report.md	25826	2983706787ca438e
 M	docs/relay/c46-gate-baseline.md	208274	7cc75fc1760d4f0a
```

## 批 7 · 仓库根配置与台账（README / task.md / electron-builder.yml / .gitignore 等）

共 2 个文件 / 2,308,157 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
 M	README.md	1010342	7fc773f8ef1aeb16
 M	task.md	1297815	5a72a156ee9ade2c
```

---

> 入库命令口径（会话执行时按此逐文件点名，不用通配符）：
> `git add -- <清单里的第 1 个路径> <第 2 个> …`（每批一次调用，路径全部来自本清单）；
> 禁 `git add -A`、禁 `git add .`、禁 `git add resources/ecommerce` 这类目录级 / 通配符点名。

> 本文件由 `C:\Temp\ecclaw-verify\ec12-make-manifest.cjs` 生成（探针不入库）。生成时工作区共 6 个待入库文件（已排除本清单文件自身；含本清单时 `git status --porcelain -uall` 为 7 行）。

> **完整入库面 = 7 条路径**：本清单逐行列出的 6 条 **+ 本清单文件自身**（`docs/ecommerce-integration/ec-12-commit-manifest.md`）。
