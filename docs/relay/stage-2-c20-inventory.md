# Stage 2 · C20 实施（常驻规程 + 只读小工具落地）

> 链 `relay-chain-20261203-132419` · 标签 `[1203-1324]` · link `relay-02of04` · session `8086f135-9a9d-4497-b243-1d83cd3e5f4c` · 2026-12-03
> 上游：`docs/relay/stage-1-inventory.md`（裁定 R1–R7，本环照此实施，无二次设计）。
> 同名归档：C19 的 `stage-2-inventory.md` 已先 `cp` 为 `docs/relay/stage-2-c19-inventory.md`（复制不删原件，R6 惯例）。
> 本环性质：**只新增两个仓内文件**（`docs/PS-ENCODING-SOP.md` + `tools/read-run-log.ps1`）+ 本产物 + 归档副本 + 台账 patch；
> 存量文件零改动；零 git 写。额度顶格提醒按人类裁决（1203 13:25）持续覆盖执行。

---

## 1. 交付清单（R1/R2 逐项闭合）

### 1.1 `docs/PS-ENCODING-SOP.md`（新建，常驻唯一真源）

- 命名/风格随 `docs/RELAY-SOP.md`，正文中文。
- 章节与来源对照：
  | SOP 章节 | 来源 |
  |---|---|
  | §0 一句话版 + §1 判症状表 | C19 `stage-4-inventory.md` §5.1/§5.3 逐字 |
  | §2 方向 B 人工规程（四场景，含禁默认 `Get-Content`/`type`/`more`） | C19 §5.2 逐字（场景 1 增补工具入口） |
  | §3.1–3.4 双保险口径（两层分工 / 为何两层 / 7 步判据逐字 / 残余歧义声明 + ASCII 镜像定位） | C19 §4.1–4.4 逐字 |
  | §3.5 GetEncoding(936) 可移植性 + Write-Host 通道事实（**C20 新增**） | stage-1 §2.2 |
  | §4 改 `.ps1` 铁律（BOM / 纯 LF / `::new($false)`） | C19 §4.5 逐字 |
  | §5 工具用法 | 本环（与实现互证） |
  | §6 关联文件与基线 | stage-1 §2.3 + E5 产物清单 |
- 文首声明「链产物是历史证据，口径以本文为准」，引用路径降级 C19 产物 ⇒ R1「唯一真源」达成。

### 1.2 `tools/read-run-log.ps1`（新建，只读零依赖）

- 参数、默认值、`-All`/目录=清单模式、单文件=判据解码后 `Write-Host` 全文 —— 逐条按 R2。
- `LOG_DIR` 语义对齐跑批器（E5）：`$env:ECCLAW_LOG_DIR` 优先，缺省 `C:/Temp/ecclaw-verify`；相对 `-Path` 自动在 LOG_DIR 下解析。
- 解码 = R2 .NET 判据：宽松 UTF8（`[Text.UTF8Encoding]::new($false,$false)`）⇒ 无 U+FFFD 即返回 ⇒
  `GetEncoding(936)` try/catch（pwsh 7 拿不到 ⇒ 退回 UTF-8 结果，同 ps-decode 小 ICU 回退）⇒ 双坏退回 UTF-8 ⇒ **永不抛**。
- 清单模式列 `gui-*`/`fixture-*` 及字节大小；缺文件/读失败打 `[read-run-log] …` 提示行返回，不抛。

---

## 2. 判据逐条对照（R4.1 差分留痕）

SOP §3.3 七步（逐字 = C19 §4.3） vs `tools/lib/ps-decode.cjs` 头注释五步（语义同构，无漂移）：

| SOP 七步 | ps-decode.cjs 头 | 代码落点 |
|---|---|---|
| 1) string ⇒ 原样返回 | 前置约束（判型） | L79 `typeof input === 'string'` |
| 2) utf8 宽松解码 | 判据 1 | L85 |
| 3) 无 U+FFFD ⇒ 返回 utf8 | 判据 2 | L90 |
| 4) gbk 重解 | 判据 3 | L93–98 |
| 5) gbk 仍坏 ⇒ 返回 utf8 | 判据 4 | L101 |
| 6) 否则返回 gbk | 判据 3/4 之间 | L102 |
| 7) gbk 不可用 ⇒ gb18030 ⇒ 纯 UTF-8 | 判据 5 | L36–49 |

工具（.NET 版）映射：SOP 步 2–3 = `Decode-RunLogBytes` 第一分支；步 4–6 = gbk 分支；步 7 = try/catch 降级
（.NET Core 拿不到 936 直接回 UTF-8，无 gb18030 中间层——与 SOP §3.5 声明一致，**非漂移**）。

---

## 3. 冒烟实测（本环亲跑，R4.2/R4.3）

| # | 用例 | 结果 |
|---|---|---|
| S1 | 字节自检 | `bytes=3253 BOM=True CR=0 LF=73 CRLF=0` ⇒ R2「BOM+LF」达成（交付即合规，未需补修） |
| S2 | 进程内默认路径（`gui-summary.txt` 251 B 真实 UTF-8 产物） | 输出中文**逐字正确**（`零断言套件/缺段/豁免/不计红`），与 `ReadAllText` 真值一致 |
| S3 | 相对名 `-Path gui-phase103-e2e.log` | 自动解析到 LOG_DIR 下，1119 B 中文正文正确 |
| S4 | `-All` 清单模式 | 170 行：表头 + `gui-*/fixture-*` 带大小逐行 |
| S5 | 负例：不存在文件 | `[read-run-log] 文件不存在: …` 提示行，**无异常** |
| S6 | `powershell.exe`（PS5.1）子进程 `-File` 执行 | exit 0、无 ParserError（BOM 生效）、24 行输出 |

⚠ 移交 Stage 3 的注意项（勿误读）：S6 里**父侧捕获**的中文外观经子进程 stdout 字节层再编码，属「捕获边界」现象（SOP §2/§3 所述问题本身）；
人眼在 chcp 936 控制台直接看 `Write-Host` 才是工具定位。R5 矩阵判读须**在真实控制台或字节级回解**下做，不能拿父 harness 外观当结论。

## 4. 写集自审（R4.4）

`git status --porcelain -uall` 本环新增恰三件：`docs/PS-ENCODING-SOP.md`、`tools/read-run-log.ps1`、
`docs/relay/stage-2-c19-inventory.md`（+ 本产物、下笔 `c20-stage2-*.json`）。
禁改清单（`electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/lib/**`、既有 `.cjs`/`.ps1`、根文件、计划文档）
**零命中**；`M docs/plan-relay-next17.md`/`M stage-1-inventory.md` 等为链前既有状态非本环改动。
summary 格式、差分器、产品码、套件**逐字不变**（零改动 ⇒ 基线 142/0 · 72/0 · L1 3263/8/5 维持；双自测回归复跑归 Stage 3）。

## 5. 下一环（Stage 3）提示

- 照 stage-1 R5 跑矩阵：`chcp 936/65001` × `PS5.1/pwsh` × 三读法 × UTF-8 真产物 + **构造 GBK 字节样本**（验回退层）+ pwsh 下 GBK 样本验「退回 UTF-8 不抛」（K2）；
  负例三件套（缺文件/纯 ASCII/随机双坏字节）；双自测 142/0、72/0；`git diff --stat` 红线复核。
- 双自测先跑；T17④ 杀在位 8898 夹具属已知（C19 §6.4），无需补。
- 本环未动工具语义，若矩阵暴露缺陷，Stage 3 **只记不修**（确需修回则在产物留痕）；不跑全量 L1（零产品码/套件改动）。
