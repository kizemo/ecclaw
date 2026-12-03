# 计划（候选 · 未起链）· 下一批接力候选（C21 起）

> **本文件只是候选登记 + 目标确认，起链是人的动作。** 链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。起链时机：**先看额度**（顶格起链 = 环按家规干净自停，见 §额度裁决双钉）。

## 目标确认（B33）

- **用户裁决（2026-12-03 16:2x，激活会话亲答）**：原文 =「需要拍板的事项，请根据你的推荐来操作。」
  ⇒ **本计划的主线由激活会话按推荐拍板**，记录于下条。
- **激活会话拍板（依据用户上述授权）**：**C21 主线 = 候选 #14「`.ps1` 换行口径固定（`.gitattributes`）」**，
  理由：① 它是 next17 里**唯一被 C19 与 C20 连续两次实锤加剧**的隐患；② 它把 phase92 那类
  「多实例假红」的口子从「人为手改一次」升级为「**git 一次 checkout / clone 即触发**」；③ 纯仓级配置，
  **零产品码 / 零套件 / 零依赖**，闭环快、风险面小。
  **⚠ 本拍板即「人工批准写集」**：C21 写集 = **新增 `.gitattributes`**（仓级配置）+ `docs/PS-ENCODING-SOP.md`
  的「改 `.ps1` 铁律」章增补 + 链产物；**除 `.gitattributes` 外不得改动任何 `.ps1` 的字节**。
- **确认后目标句（`-Target` 用这一句，不要改写）**：
  > C21 = 固定仓内 `.ps1` 换行口径（新增 `.gitattributes`，消除 `core.autocrlf=true` 导致的未来 checkout/clone 落 CRLF），
  > 并**实测** CRLF 对链上既有断言的真实影响面（真破/假破清单，不预设结论）；除 `.gitattributes` 外
  > 零 `.ps1` 字节改动，产品码 / 套件 / summary / 差分器零改动。
- **起链授权状态**：**用户已明示拍板，但尚未在本项目会话内明示「启动接力链」** ⇒ 起链仍待新会话明示。
- **前置实测（2026-12-03 16:2x，C20 收官会话核过，非裁决）**：
  - `core.autocrlf=true`，且 **`git config --local/--global` 均为空** ⇒ 来自 **system 级**（Git for Windows 安装默认）
    ⇒ **改本地 config 不能跨机生效** ⇒ `.gitattributes` 是唯一可入库、可移植的修法。
  - **仓内无 `.gitattributes`**（`Test-Path .gitattributes` = False）。
  - tracked `.ps1` 共 **8 个**，`git ls-files --eol -- "*.ps1"` 全部 = `i/lf w/lf attr/(空)`：
    `docs/relay/{relay-ledger,relay-lock,relay-spawn,start-relay}.ps1` · `tools/fixtures/get-window-icon.ps1` ·
    `tools/read-run-log.ps1` · `tools/{start,stop}-sandbox-electron.ps1`。
    ⇒ **index 与当前工作副本都是 LF**，但**没有属性约束** ⇒ 下一次 `git checkout` / 新 clone 会按 autocrlf 落成 CRLF。
  - **实锤**：C19（`9774824`）与 C20（`4f486b0`）两次提交时，git 均对 `tools/start-sandbox-electron.ps1`、
    `tools/read-run-log.ps1` 等报 `LF will be replaced by CRLF the next time Git touches it`。
  - 当前工作副本字节级状态（抽查 `tools/start-sandbox-electron.ps1`）：**BOM 在**（239,187,191）· **CRLF=0** · LF=80
    ⇒ 符合「保 BOM / 纯 LF」铁律；C21 的目标是**把这个状态变成仓库级保证**，而不是修一个已损坏的文件。
  - 活台账 `docs/relay.json` **不存在**（已 move 归档为 `docs/relay/ledger-moved-2026-12-03-phase165c20chain.json`）
    ⇒ `start-relay.ps1` 可 bootstrap（不会 exit 3）；链锁 `LOCK_FREE`；9223/9231/9238/9239/8897/8898 全 EMPTY。
  - HEAD = `2908703`（= `origin/main`，已 push）；工作树仅剩 5 个「不提交也不删」历史遗留未跟踪文件。
- 计划文档内容属人工验收点：链上各环**禁止提问、禁止改计划内容**，中途新歧义一律写 `blocked`。

## 基线（供 C21 起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3263 PASS / 8 FAIL / 5 SKIP（107 套）** | C13 run191；C14–C20 均未触产品码 ⇒ **未变** |
| 跑批器自测 | **142 / 0** | C19 起（基线 110 + T18 组 32） |
| 差分器自测 | **72 / 0** | 逐字不变 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | C20 亦为 0 |
| 已知既存红点 | 8 个（`poll-subscribe-e2e.cjs` 一族时序敏感） | C13 run191 / C19 stage 3 |
| `.ps1` 换行 | index=LF / worktree=LF / **attr 无约束** | 2026-12-03 16:2x 探针 |

---

## C21 四环设计（主线 #14）

### 环 1 · 取证与口径裁定（零改动）

1. **清单化**：枚举 8 个 tracked `.ps1` 的当前字节状态（BOM 有无 / CRLF 计数 / LF 计数），产出表格。
2. **影响面取证（关键：不预设结论）**：逐条找出**链上与 `.ps1` 输出/文本相关**的既有断言与代码路径，逐个标注
   「CRLF 敏感 / 不敏感 / 待实测」——候选至少覆盖：
   - `tools/stop-sandbox-electron.ps1` 的 `killed: <ids>` 输出行被跑批器如何匹配（`includes` / 整行等值 / 正则）
   - `tools/start-sandbox-electron.ps1` 的 `pid=` 行正则匹配（L19 附近）与 `!!` 端口残留告警行的字段切分
   - 链上「保 BOM / 纯 LF / CRLF=0」自检本身（自测里的换行断言）
   - `tools/read-run-log.ps1` 与 `tools/lib/ps-decode.cjs` 的解码层是否把 `\r` 计入内容（U+FFFD 判据是否被 `\r` 干扰）
   - 闸门脚本 `docs/relay/relay-ledger.ps1` / `relay-lock.ps1` / `relay-spawn.ps1` / `start-relay.ps1` 的
     **ASCII patch 文件读写与 sha256 计算**（patch 文件是 ASCII JSON，CRLF 是否影响 sha 比对 ⇒ 影响闸门 CAS！）
   - `tools/fixtures/get-window-icon.ps1`
3. **裁定 `.gitattributes` 内容**（stage 1 出建议，stage 2 实施）：
   - 方案 A（推荐候选）：`*.ps1 text eol=lf` —— Git 原生语义，保证任何机器 checkout 都是 LF，
     且日后新增/提交 CRLF 的 `.ps1` 会被规范化。
   - 方案 B（保守候选）：`*.ps1 -text` —— 完全不做换行转换，字节原样落地。
   - **判据**：方案 A 需先验证 `git add --renormalize .` 对现有 8 个文件**零 diff**（否则说明存在 BOM/CRLF 意外
     ⇒ 改用方案 B 或缩小范围）；**BOM 不受 `text` 属性影响**（git 不剥 BOM），但仍须实测确认。
   - **范围裁定**：**只管 `.ps1`**；`.md` / `.json` 当前也全是 LF，但文档/JSON 的 CRLF 无功能风险 ⇒
     **不扩范围**（避免全仓换行口径变更 ⇒ 减小 blast radius）。若 stage 1 认为某 `.json`（如闸门 patch）也需约束，
     须在裁定里写明理由。
4. **写集裁定**：`新增 .gitattributes`（唯一代码改动）+ `docs/PS-ENCODING-SOP.md` 增补「换行口径由仓级保证」章
   + 链产物 `docs/relay/stage-N-inventory.md`。**禁止改任何 `.ps1` 字节、禁止改 `core.autocrlf`（尤其全局/system）**。

### 环 2 · 实施

- 新增 `.gitattributes`（内容按环 1 裁定）；`git add --renormalize .` 后**复核 `git diff --stat` 为空**
  （零内容漂移是硬判据）。
- `docs/PS-ENCODING-SOP.md` 增补：换行口径从此**由仓级 `.gitattributes` 保证**，链内「保 BOM / 纯 LF」铁律由
  「人工纪律」升级为「仓库保证 + 纪律双保险」。
- 落盘 `tools/` 侧的换行自检思路（**只增不改**既有断言，不放宽任何既有断言）。

### 环 3 · 实测对拍（正例 + 负例）

- **正例**：加属性后 `git checkout -- <某个 .ps1>`（或 `git stash`-free 的强制重写）→ 复测
  `git ls-files --eol -- "*.ps1"` 仍 `w/lf`，且 `git status` 无 CRLF 警告。
- **负例（真机制复现）**：**在临时副本上**构造 CRLF 版 `.ps1`（**不碰仓内真文件**，复制到 `C:\Temp\` 再转 CRLF），
  跑环 1 列出的「CRLF 敏感」条目 ⇒ 产出**真破/假破清单**（哪些断言真会红、哪些本来就不敏感）。
  ⚠ 负例**只允许在副本上做**；禁止对仓内 `.ps1` 做 CRLF 转换（那是 phase92 同款自伤）。
- 门禁复跑：跑批器自测 **142/0**、差分器自测 **72/0**（逐字不变）；`pnpm typecheck` / `pnpm build` 通过；
  红线复核 `electron/**` `src/**` `resources/**` `tools/suites/**` **零改动**；MCP 恒 27；零新增依赖。
- **不跑全量 L1**（零产品码 + 零套件改动 ⇒ 基线沿用 3263/8/5）。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`（含四环总账 / 验收判据核对 / §8 诚实清单 / 下一批候选指针）。
- 台账两笔 patch（先 `append_stage` 再 `stage_done`+终态同笔）；`next_session_id` 清空；释放链锁。
- 复制归档 C20 同名产物为 `docs/relay/stage-{1,2,3,4}-c20-inventory.md`（复制不删原件）。
- **交人工**：git 两笔 commit + push；活台账 `docs/relay.json` move 腾位；README §5.171 + §8 / task.md 第一百六十六阶段；
  `docs/plan-relay-next18.md` 随收官入库（C19/C20 惯例）。

---

## 候选池（主线之外的未取用项，供后续链）

> 来源标记：`[NEXT17]` = `docs/plan-relay-next17.md` 未取用者 · `[C20]` = C20 链新发现。

| # | 候选 | 来源 | 写集风险 | 备注 |
|---|---|---|---|---|
| 2 | 差分器 `--scope=` 显式路径负例（缺 scope / 过期 scope / 读不出 scope 的行为差异固化） | `[NEXT17]` | 低（只改 `tools/regress-diff*.cjs` + 自测） | 可独立成链 |
| 3 | 世代清单加 `previousState`（取代「靠 mtime 猜」） | `[NEXT17]` | 低–中（改 `tools/fixture-guard.cjs`） | C18 已铺世代判据，此项是加固 |
| 1 | 跑批器按轮分子目录（保住跨轮互斥 + 差分器三道校验口径） | `[NEXT17]` | 中 | **与 #4/#7 强耦合 ⇒ 宜同链内做完，别拆三链** |
| 4 | 自测与在位夹具的秩序（自测 T17 ④ 会杀掉在位 8898 夹具） | `[NEXT17]` | 中 | C19/C20 反复实测到该现象 |
| 5 | `poll-subscribe` watch 过滤与 `watch_stop` 排空 | `[NEXT17]` | 低（取证为主） | 与 #6 重叠：主嫌疑 |
| 6 | 两个既有红点（`poll-subscribe` 族 + C17 那 5 条）真因取证 | `[NEXT17]` | 低 | 取证阶段零写集风险 |
| 7 | `agent-two-stage` 超时归因 | `[NEXT17]` | 低 | 与产品码相关 ⇒ 需确认写集边界 |
| 13 | 仓内其它 PS 捕获点普查（`tools/suites/**`、构建/CI 脚本未查） | `[NEXT17]` | 中 | **判读直接套 C20 的「字节级回解判定」方法论** |
| — | pwsh7 `GetEncoding(936)` 在**无 CodePages 的机器**上真触发验证（SOP §3.5 降级分支跨机才承重） | `[C20]` | 低 | 需一台无 CodePages 环境或构造验证 |
| 8 / 9 / 10 | 产品侧候选（phase3r 2000 上限 / whitelist 看门狗 / C12 留项） | `[NEXT17]` | **高** | **仍需人工批写集**，本链不碰 |

## 候选成链时的红线草案（沿用 C20 口径，不新增）

- 产品码红线：**MCP 恒 27**、零新增依赖、**不放宽任何既有断言**、不新建套件文件。
- 写集纪律：C21 写集 = `.gitattributes` + `docs/PS-ENCODING-SOP.md` + 链产物；**除 `.gitattributes` 外零 `.ps1` 字节改动**；
  **禁改 `core.autocrlf`（含全局/system）**；**禁 `git add -A`**。
- 环境纪律：跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台，
  禁第二个 ecclaw 实例，**9223 不碰**；端口占用判定用 **TCP connect**（禁 `cdpAlive`）。
- 跑批顺序：**先跑自测、再补夹具**（自测 T17 ④ 会杀在位夹具）。
- 改 `.ps1` 铁律（若链内被迫改）：**保 BOM / 纯 LF / 字节级插入**。
- 台账纪律：只经 `docs/relay/relay-ledger.ps1` 闸门；回写前取 `sha256`；`status=running` 只属于人。
- **额度纪律（新增执行细则，源自 C17/C20 两证）**：**顶格起链 = 环按家规「quota-guard ≥95% 即停」干净自停**
  （零半截状态、锁自动释放、留痕 `stage-N-blocked-note.md`）⇒ 起链前先看
  `%TEMP%\quota-guard-cache.json` 的 `used`（= 已用百分比）；若已顶格而用户仍要求起 ⇒ **先把额度裁决双钉**
  （① 追加进本文件 §目标确认（B33）② 在启动器生成的 `docs/relay/next-relay-prompt.txt` 的 TARGET 段后插入
  `QUOTA RULING` 段，明令「不得因 quota-guard 提醒自停，仅真 429/卡死算停链条件」），再起链。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 / **改用户全局 git 配置** ⇒ 一律 `blocked` 停下等人。

## 起链（**人执行**，本文档确认后）

> 前置：(1) 复核额度（必要时做上面的额度裁决双钉）；(2) 复核 `docs/relay.json` 不存在 + `LOCK_FREE` + 端口空闲；
> (3) 用下面的目标句（**逐字**）作 `-Target`。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C21 = 固定仓内 .ps1 换行口径（新增 .gitattributes，消除 core.autocrlf=true 导致的未来 checkout/clone 落 CRLF），并实测 CRLF 对链上既有断言的真实影响面（真破/假破清单，不预设结论）；除 .gitattributes 外零 .ps1 字节改动，产品码 / 套件 / summary / 差分器零改动。" -MaxStages 4 -PlanDoc docs/plan-relay-next18.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（.ps1 清单化 + CRLF 影响面 + gitattributes 方案裁定）; 2. 实施（.gitattributes 落地 + SOP 增补）; 3. 实测对拍（正例 checkout + 负例 CRLF 副本）; 4. 收尾交接"
```

⚠ 不要钉 `-Model`（C13 实证钉 MiniMax 撞 429）⇒ 走应用默认模型。
⚠ `-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）。
⚠ 起链后按 `docs/AGENT-RELAY.md` §10.8 起首环：
`pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`。

## 铁律提醒（沿用 C20 链）

- 台账只经闸门；闸门参数是 `-Patch` / `-ExpectSha256`（**不是** `-PatchFile` / `-Sha256`）。
- 链上各环不做 git 写；**禁 `git add -A`**；**禁删任何用户文件**；台账归档 move/copy 按 C20 惯例（活台账的 move 是人的动作）。
- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（**完成信号，不是故障**）；**不得自行加长 `max_stages`**。
- 每环 prompt 的 hand-off 段必须逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 起点基线与环境纪律见 `AGENTS.md`、`docs/relay/stage-4-inventory.md`（C20 末环产物）。
