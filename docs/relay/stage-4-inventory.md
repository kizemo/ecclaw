# Stage 4 · C20 收官总账（收尾交接 · 链闭环）

> 链 `relay-chain-20261203-132419` · 标签 `[1203-1324]` · link `relay-04of04`（**末环**，无 relay-05of04）· session `2fe8dc86-724d-4dec-93be-e7477ca15eff` · 2026-12-03
> 目标：**C20 = C19 读码规程的仓内常驻载体**（#11 方向 C 读日志给仓内可读性载体，不动 summary 格式；#12 方向 B「PS 捕获 Node 输出」正确做法写进常驻文档一处）。
> 同名归档：C19 的 `stage-4-inventory.md` 已先 `cp` 为 `docs/relay/stage-4-c19-inventory.md`（复制不删原件，R6 惯例）。
> 本环性质：收官总账 + 台账终态（两笔 patch）+ 释放锁；**零代码改动、零 git 写、不起下一环**。
> 额度口径：quota-guard 顶格提醒按人类裁决（1203 13:25「已换模型，不管额度，继续执行」）持续覆盖，仅真实 429/卡死才算停链——本链四环均未遇。

---

## 1. 四环总账（#11+#12 载体落地并验证）

| 环 | link | 性质 | 交付 | 判定 |
|---|---|---|---|---|
| 1 | relay-01of04 | 取证与口径裁定 | 缺口实证 E1–E7（AGENTS.md 编码条款零命中；规程全文只在 C19 链产物 §4/§5）+ 裁定 R1–R7（载体 = 新建 `docs/PS-ENCODING-SOP.md` 唯一真源 + 新建只读工具 `tools/read-run-log.ps1`；只新增不改存量写集 R3） | pass |
| 2 | relay-02of04 | 实施 | 两文件落地：SOP（C19 §4/§5 逐字 + 新增 GetEncoding(936) 可移植性 §3.5 + 工具用法 §5）；工具 3253 B / BOM=true / crlf=0，utf8-first + cp936 try/catch 回退 + Write-Host + 永不抛；冒烟 S1–S6；判据与 `ps-decode.cjs` 七步对照零漂移 | pass |
| 3 | relay-03of04 | 实测对拍 | R5 矩阵 16/16 PASS（字节级回解判定，chcp 经 Console.OutputEncoding 同源模拟）：C1 默认 `Get-Content` 乱码负例逐字复现（问题真实）；C2–C4 SOP 读法正确；C5–C8 PS5.1 工具 × 936/65001 两层 × UTF-8/GBK 样本全对（含回退层实锤）；C9–C13 pwsh + 负例三件套 exit 0 不抛；C14 真实 gui-summary 经工具正常 | pass |
| 4 | relay-04of04 | 收尾交接 | 本文件（收官总账）+ 台账两笔 patch（append → done+status=done）+ 锁释放 | 本环 |

**目标闭合判据核对**：
- #11 载体 ✅ `tools/read-run-log.ps1`（仓内常驻，读 LOG_DIR 产物免踩坑；summary 格式零改动）；
- #12 载体 ✅ `docs/PS-ENCODING-SOP.md`（仓内常驻规程唯一真源；文首声明 C19 链产物降级为历史证据）；
- 红线 ✅ 产品码、套件、summary 格式、差分器**逐字零改动**（stage-2 §4、stage-3 §4 红线表；本环 `git status --porcelain -uall` 复核吻合——改动 tracked 仅链前既有四件，禁改清单零命中）。

## 2. 仓内新增清单（待人工提交）

| 文件 | 角色 |
|---|---|
| `docs/PS-ENCODING-SOP.md` | 常驻编码规程（判症状表 / 四场景人工规程 / 双保险 7 步判据 / GetEncoding(936) 可移植性 / 改 `.ps1` 铁律 / 工具用法） |
| `tools/read-run-log.ps1` | 只读日志工具（默认 LOG_DIR=`C:/Temp/ecclaw-verify`，`-All`=清单模式；.NET 判据同构 ps-decode，永不抛） |

链产物（同批提交或按既往惯例分型提交）：`docs/relay/stage-{1,2,3,4}-inventory.md`（本链版覆盖）、
`docs/relay/stage-{1,2,3,4}-c19-inventory.md`（C19 归档副本）、`docs/relay/c20-stage*.json`（台账 patch 留痕）、
`docs/plan-relay-next17.md`（M，B33 裁决追加为链前人工改动）、`docs/relay.json`（活台账，收官后由人 move 归档，见 §5.3）。

## 3. §8 诚实清单（引 stage-3-inventory.md §3 为指针，不重复正文）

1. **K2 pwsh-936 降级分支本机未触发**：本机 pwsh 7 `GetEncoding(936)` 可用（CodePages provider 已注册，C10 mode=gbk-available-correct）。「pwsh 默认抛」是 .NET Core 一般行为声明，本机属例外——try/catch 降级分支的正确性由代码走查（工具 L26 catch 吞后 → L27 退回 utf8）+ 与 `ps-decode.cjs` 小 ICU 回退同构（C19 自测覆盖）背书。SOP §3.5 文字不改（陈述通用事实）。
2. **C13 随机样本落为「单坏」而非「双坏」**：288 B 伪随机字节恰为合法 GBK，工具按判据 4/6 返回 GBK 解码——该单元格判据「永不抛」仍成立；双坏退 UTF-8 分支（判据 5）由 C19 `ps-decode.cjs` 单测矩阵（142/0 内含）覆盖，本轮不重复构造。
3. **C1 乱码形与理论值逐字相等**：PS5.1 默认 `Get-Content` 确按系统 ANSI(936) 解码——负例真实，与 SOP §1 判症状表一致。
4. 工具定位边界（SOP 已写明，非缺陷）：`Write-Host` 走宿主 UI，PS5.1 下 `>` 重定向接不走——要转发先落盘；父 harness 捕获 PS5.1 子进程输出经控制台字节层再编码，判读须真实控制台或字节级回解（stage-2 §3 注意项，stage-3 已按此口径执行）。

## 4. 基线表（收官口径，全部未变）

| 口径 | 值 | 证据 |
|---|---|---|
| 跑批器自测 | **142 / 0** | stage-3 本环亲跑 |
| 差分器自测 | **72 / 0** | stage-3 本环亲跑 |
| L1 全量 | **3263 PASS / 8 FAIL / 5 SKIP（107 套）** | C13 run191 基线；本链零产品码/套件改动 ⇒ 未跑未变（R5.5 口径） |
| MCP 工具数 / 新增依赖 | 27 / 0 | 不变 |
| 产品码 / 套件 / summary 格式 / 差分器 | **零改动** | 见 §1 红线核对 |

## 5. 人工后续（链不做，登记于此）

1. **git commit / push**：§2 清单新文件 + 覆盖的链产物（四环零 git 写；惯例=链外人工分型提交，如 C19 `9774824` fix(tools) + `09c49cf` docs(relay) 两笔）。**禁 `git add -A`**——工作树含 5 个「不提交也不删」历史遗留未跟踪文件（`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`）。
2. **根级指针一行**：`AGENTS.md` / `README.md` 各加一行指向 `docs/PS-ENCODING-SOP.md`（R1/K5 遗留——链不写根文件；不加则新会话仍可能不知道 SOP 存在）。
3. **台账腾位**：本环收官（status=done）后活台账 `docs/relay.json` 必须 **move** 归档（如 `docs/relay/ledger-moved-2026-12-03-phase165c20chain.json`），否则下一链 `start-relay.ps1` `exit 3`（记忆 [[feedback_relay_ledger_archive_trap]]）。
4. **锁已释放**：本环收尾 `relay-lock.ps1 -Action release -SessionId 2fe8dc86-…`；下一链起链前仍复核 `LOCK_FREE`。

## 6. 下一批候选指针（登记属人/下一链工作，本链不写 plan-relay-next18.md）

- `docs/plan-relay-next17.md` 未取用者仍有效：**#2+#3**（差分器 `--scope=` 负例 + 世代清单 `previousState`，低风险纯工具侧）、**#5+#6**（既存红点取证，零写集风险）、**#1**（按轮分子目录，与 #4/#7 耦合宜同链）。
- **C20 新发现**（供 next18 登记）：
  - 本机 pwsh 7 已可 `GetEncoding(936)`（CodePages provider 注册态）——SOP §3.5 降级分支在跨机部署时才真正承重；若在无 CodePages 的机器上跑，值得补一次真触发验证（§3.1）。
  - 「父 harness 再编码外观」已有字节级回解判定方法论（stage-3 §1），可复用于任何跨进程编码取证——候选 #13（仓内其它 PS 捕获点普查）若启动，判读直接套此法。
- **仍需人工批写集**：#14（`.gitattributes`）、#10（C12 留项）、#8/#9（产品侧）。

## 7. 必读顺序（给下一个会话）

1. `docs/PS-ENCODING-SOP.md`（常驻规程，口径唯一真源）
2. `docs/relay/stage-4-inventory.md`（本文件）→ `stage-3-inventory.md`（矩阵细节）→ `stage-1-inventory.md`（R1–R7 裁定原文）
3. `docs/plan-relay-next17.md`（B33 裁决史 + 候选清单）
4. 归档参照：`docs/relay/stage-4-c19-inventory.md`（C19 总账，收官写法模板）

## 8. 本环写集自审

写入/新增：`docs/relay/stage-4-inventory.md`（本文件，覆盖前已归档 C19 版为 `stage-4-c19-inventory.md`）、
`docs/relay/c20-stage4-append.json` + `c20-stage4-done.json`（台账两笔 patch）。
零代码/产品/SOP/工具改动；零 git 写；台账终态 `status=done`（四环全 done + `blocked_on` 空 + `current_stage` → 5 > `max_stages` 4 = 完成信号非故障）；
`next_session_id` 清空（ dead pointer 撤除）；锁随收尾释放；不起下一环（04of04 末环，无 next prompt 文件）。
