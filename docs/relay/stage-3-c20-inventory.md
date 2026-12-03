# Stage 3 · C20 实测对拍（各代码页读日志验证）

> 链 `relay-chain-20261203-132419` · 标签 `[1203-1324]` · link `relay-03of04` · session `7d5020b2-1632-40d6-8127-ff7996feb796` · 2026-12-03
> 上游：`docs/relay/stage-1-inventory.md` R5 验收矩阵 + `docs/relay/stage-2-inventory.md` §3/§5 移交注意项。
> 被测对象：`docs/PS-ENCODING-SOP.md`（规程判据）+ `tools/read-run-log.ps1`（.NET 解码工具）。
> 同名归档：C19 的 `stage-3-inventory.md` 已先 `cp` 为 `docs/relay/stage-3-c19-inventory.md`（复制不删原件，R6 惯例）。
> 本环性质：**只跑实测 + 写本产物/归档副本/台账 patch**；仓内文件零改动；夹具全部落 `C:/Temp/c20-s3/`；零 git 写。

---

## 1. 判定方法（headless 环境下的等义口径）

- **字节级回解判定**（stage-2 §3 警告的落实）：每个单元格由子进程执行，结果字符串**先落盘 UTF-8** 或**子进程 stdout 按进程级重定向捕获原始字节**，父侧用与子端相同的编码回解后与真值比对。**不拿父 harness 的外观当结论**。
- **chcp 936/65001 两态的模拟依据**：`chcp` 走 `SetConsoleOutputCP`，仅对**附加控制台**的进程有外观效应；重定向 stdout 的子进程无真实控制台。控制台字节层的权威即 `[Console]::OutputEncoding`（与 `SetConsoleOutputCP` 同源），故单元格内显式设 `OutputEncoding = 936 / UTF-8` 后捕获字节，等价于「在 chcp 936 / 65001 的真实控制台里人眼看到的内容」。
- 样本构造（驱动 `C:/Temp/c20-s3/driver.ps1`，纯 ASCII 源）：
  - `utf8.txt` = 4 行中文样本（GBK 覆盖内字符）UTF-8 无 BOM，162 B；
  - `gbk.txt` = 同文本的 codepage 936 字节形，133 B（PS5.1 侧 `GetEncoding(936)` 生成）；
  - `ascii.txt` 纯 ASCII；`bad.bin` SHA256 链式伪随机 288 B（确定性）。
- 驱动脚本与 `results.txt` 全量留痕于 `C:/Temp/c20-s3/`。

## 2. 矩阵结果（16 单元格全 PASS，亲跑）

| # | 单元格 | 判据 | 结果 |
|---|---|---|---|
| C1 | PS5.1 默认 `Get-Content` 读 UTF-8 样本 | **负例复现**：输出=乱码，且与预期乱码串（936 误读 UTF-8 字节）逐字相等、≠真值 | PASS（matches-expected-mojibake=True, differs-from-truth=True）|
| C2 | PS5.1 SOP 场景 1：`Get-Content -Raw -Encoding UTF8` | 与真值逐字相等 | PASS |
| C3 | PS5.1 SOP 场景 1 稳妥式：`ReadAllText(UTF8Encoding($false))` | 同上 | PASS |
| C4 | pwsh 默认 `Get-Content`（PS7 默认 UTF-8） | 正确（负例不复现，与 SOP §1 背景事实吻合） | PASS |
| C5 | PS5.1 工具读 utf8 样本 × 捕获层 65001 | 含真值、无 U+FFFD、exit 0、stderr 无 Exception | PASS |
| C6 | PS5.1 工具读 **gbk 样本** × 捕获层 65001（**回退层实锤**） | 同上——判据 4/6 生效，GBK 字节经 936 回退出正确中文 | PASS |
| C7 | PS5.1 工具读 utf8 样本 × 捕获层 **936**（chcp 936 控制台等义） | 936 层回解后含真值、无 U+FFFD——真实 936 控制台人眼口径正确 | PASS |
| C8 | PS5.1 工具读 gbk 样本 × 捕获层 936 | 同上（双重：回退层 + 936 显示层） | PASS |
| C9 | pwsh 工具读 utf8 样本 | 含真值 | PASS |
| C10 | pwsh 工具读 gbk 样本（K2 验） | exit 0、不抛、有输出（正确或降级皆合格） | PASS（本机 mode=gbk-available-correct，见 §3.1）|
| C11a/b | 负例：不存在文件（PS5.1 / pwsh） | exit 0、`[read-run-log]` 提示行、无异常 | PASS |
| C12 | 负例：纯 ASCII 文件 | exit 0、内容完整、无 U+FFFD | PASS |
| C13 | 负例：随机坏字节 | exit 0、无异常、有输出（**永不抛**承诺成立） | PASS（见 §3.2 诚实注记）|
| C14 | 真实在位产物 `C:/Temp/ecclaw-verify/gui-summary.txt` × 工具（936 捕获层） | exit 0、输出 251 B 正常 | PASS |
| C0 | 夹具自检 | utf8 162 B / gbk 133 B / bad 288 B 就位 | PASS |

**R5.1 三判据全部闭合**：默认读法乱码负例复现（问题真实）；SOP 规程与工具在两代码页层、两 PS 版本下均正确；GBK 样本经工具回退层出正确中文（C6/C8）。

## 3. 诚实注记（环境实测与预期偏差，不影响验收判据）

1. **K2 的「pwsh 拿不到 936」分支本机未触发**：本机 `pwsh` 7 实际 `GetEncoding(936)` **可用**（C10 mode=gbk-available-correct），推断 CodePages provider 已在该机注册。SOP §3.5 的「pwsh 默认抛」是 .NET Core **一般**行为声明，本机属例外——**try/catch 降级分支仍是正确的可移植性保证**：行为经代码走查（工具 L26 `catch { }` 吞后 L27 退回 utf8）+ 与 `ps-decode.cjs` 小 ICU 回退同构（C19 自测覆盖）背书。SOP 文字不改（陈述通用事实）。
2. **C13 随机样本落为「单坏」而非「双坏」**：288 B 伪随机字节恰为合法 GBK（utf8-bad=True / gbk-bad=False），工具按判据 4/6 返回 GBK 解码——**本单元格判据是「永不抛」，成立**。双坏退 UTF-8 分支（判据 5）由 C19 `ps-decode.cjs` 单测矩阵覆盖（142/0 内含），本轮不重复构造。
3. C1 乱码形与「936 误读 UTF-8 字节」理论值逐字相等，证明 PS5.1 默认 `Get-Content` 确按系统 ANSI(936) 解码——与 SOP §1 判症状表一致。

## 4. 回归与红线（R5.3/R5.4/R5.5）

| 口径 | 期望 | 实测 |
|---|---|---|
| `node tools/run-gui-suites-selftest.cjs` | 142/0 不变 | **142 / 0**（本环亲跑）|
| `node tools/regress-diff-selftest.cjs` | 72/0 不变 | **72 / 0**（本环亲跑）|
| `git diff --stat`（tracked 改动） | 仅链前/前环既有三件（`plan-relay-next17` / `stage-1/2-inventory`），本环零新增 | **吻合**——本环对 tracked 文件零写（产物 stage-3-inventory.md 属声明写集）|
| `git status --porcelain -uall` 新增 | 本环仅 `stage-3-c19-inventory.md` + `c20-stage3-*.json`（+ 本产物） | **吻合**；禁改清单（`tools/lib/**`、既有 `.cjs`/`.ps1`、`electron/**`、根文件）零命中 |
| 全量 L1 | 不跑（R5.5：零产品码/套件改动） | 基线维持 3263/8/5（C13 run191 口径） |

## 5. 工具缺陷清单

**空**。矩阵未暴露需回修项；stage-2 交付的 SOP 与 `read-run-log.ps1` 按 R5 全口径通过。

## 6. 下一环（Stage 4）提示

- 收尾交接：收官总账 §8 诚实清单可引用本文件 §3 三条注记（K2 本机例外 / C13 单坏降级覆盖口径 / 负例复现证据）。
- **人工项登记**（stage-1 R1/K5 遗留）：根级 `AGENTS.md`/`README.md` 各加一行 `docs/PS-ENCODING-SOP.md` 指针——链上不写根文件，留收官后人工提交一并处理。
- 台账腾位：收官后 `docs/relay.json` 活台账需 move 归档（`ledger-moved-<date>-...json` 惯例），否则下一链 `start-relay` exit 3（记忆 [[feedback_relay_ledger_archive_trap]]）。
- git commit/push 是人工验收点：链只出产物，提交由人。

## 7. 本环写集自审

写入/新增：`docs/relay/stage-3-inventory.md`（本文件，覆盖前已归档 C19 版）、`docs/relay/stage-3-c19-inventory.md`（归档副本）、`docs/relay/c20-stage3-append.json` + `c20-stage3-done.json`（台账 patch）、`C:/Temp/c20-s3/**`（夹具+驱动+results 留痕）。
零产品码/工具/SOP/套件/根文件改动；零 git 写；链锁 holder=本 session 已两次 renew（收尾随起环 adopt 转交）。
