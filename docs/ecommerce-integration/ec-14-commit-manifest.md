# E14 逐文件入库清单（待用户点名，2026-12-24）

> 用途：按家规「禁 `git add -A` / `git add .`；未获逐文件点名不 commit / 不 push」，本文件把当前工作区的
> **每一个**待入库文件逐行列出（路径 + 字节 + sha256 前 16 位）。
> 用户点名哪些文件 → 会话按清单里的**精确路径**逐个 `git add`（不用任何通配符），再 commit。
> 生成方式：`git status --porcelain -uall`（零通配符；`.gitignore` 已排除的证据目录 / 打包产物 / 交接卡不会出现）。
> 前身 `ec-13-commit-manifest.md` 已随 `a4c938e` 入库，留作**历史快照**（不再是待入库文件）。

## 〇、Δ vs E13 清单（E13 → E14 的漂移）

> E13 的 5 个文件已随 `a4c938e` + 回执 `57c49e5` 入库 ⇒ E13 的 2 个新文件（`ec-13-report.md` · `ec-13-commit-manifest.md`）本轮**未改动**，不在 `git status` 里；另 3 个（`docs/relay/c46-gate-baseline.md` · `README.md` · `task.md`）本轮**追加段落**。E14 另新增 2 个文件（报告 + 本清单自身）。

| 变化 | 文件数 | 说明 |
|---|---|---|
| 新增（工作区未跟踪新文件） | 2 | `ec-14-report.md`（本报告）· `ec-14-commit-manifest.md`（本清单自身） |
| 内容变（已跟踪被改） | 3 | `docs/relay/c46-gate-baseline.md`（追加 §四十七）· `README.md`（追加 §5.227 + 改 L269 索引行）· `task.md`（追加 第二百三十五阶段） |
| 消失（盘上已不存在） | 0 | E13 清单里的每个文件在盘上都还在 |
| 未变（E13 清单其余文件） | 2 | `docs/ecommerce-integration/ec-13-report.md` · `docs/ecommerce-integration/ec-13-commit-manifest.md` |

**不入库**（已在 `.gitignore`，本清单里不会出现）：`release/`（打包产物，含 E13 的 `release\e13-pack2`）· `handoff-*.md`（根目录交接卡，命中 `.gitignore:22`）· `prompt-*.md`；`C:\Temp\ecclaw-verify\`（全部探针与日志）在仓库外。

## 一、总览

| 批 | 范围 | 文件数 | 其中已跟踪修改 | 新增未跟踪 | 字节合计 |
|---|---|---|---|---|---|
| 8 | 文档与门禁台账 | 2 | 1 | 1 | 252,627 |
| 9 | 仓库根配置与台账 | 2 | 2 | 0 | 2,358,244 |
| — | **合计** | **4** | **3** | **1** | **2,610,871** |

## 批 8 · 文档与门禁台账（docs/**）

共 2 个文件 / 252,627 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增）。

```
??	docs/ecommerce-integration/ec-14-report.md	29148	4d47ef5480ae2fc0
 M	docs/relay/c46-gate-baseline.md	223479	db4ec8e972b3d6f3
```

## 批 9 · 仓库根配置与台账（README.md / task.md）

共 2 个文件 / 2,358,244 B。列格式同上。

```
 M	README.md	1035509	073bb355820f314f
 M	task.md	1322735	9719030bd601f5aa
```

---

> 入库命令口径（会话执行时按此逐文件点名，不用通配符）：
> `git add -- <清单里的第 1 个路径> <第 2 个> …`（每批一次调用，路径全部来自本清单）；
> 禁 `git add -A`、禁 `git add .`、禁 `git add docs/ecommerce-integration` 这类目录级 / 通配符点名。

> 生成时工作区共 **4** 个待入库文件（已排除本清单文件自身；含本清单时 `git status --porcelain -uall` 为 5 行）。
> HEAD = `57c49e5e94e360c3cd8f9085ffc97b0b78c5f864`（`origin/main` = `ee2607ed5d870d6fec42add4ed6755df77cb2603`，**ahead 5 / behind 0**，**未 push**，push 需另行授权）。
> 未 push 的 5 个提交：`d1d25b2`（E11）· `31275fe`（E12）· `63555d1`（E12 回执）· `a4c938e`（E13）· `57c49e5`（E13 回执）。

> **完整入库面 = 5 条路径**：本清单逐行列出的 4 条 **+ 本清单文件自身**（`docs/ecommerce-integration/ec-14-commit-manifest.md`）。

> **字节 / sha 的口径**：指**工作区盘上文件**的字节与 sha256 前 16 位。`README.md` 工作区为 CRLF（`git ls-files --eol` = `i/lf w/crlf`，因**系统级** `core.autocrlf=true`）⇒ 入库后索引内 blob 为 LF，字节与本清单不同 ⇒ 核对以 `git show --stat` 为准（与 E13 清单同口径）。

> **本批次零产品代码改动**：`src/**` / `electron/**` / `resources/**` / `tools/**` / `package.json` / `pnpm-lock.yaml` / `electron-builder.yml` 全未动；宿主 MCP 工具数恒 **27**。
