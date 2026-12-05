# C30 · 环 1 取证与口径裁定（零改动）

> 链 `relay-chain-20261205-192204` · 环 1 / 4 · 计划 `docs/plan-relay-next27.md` · 本环零产品码、零工具码、零 git 写、零锁竞争。
> 本文件是 C30 环 2/3 的唯一口径真源；C29 同名产物已先复制为 `docs/relay/stage-1-c29-inventory.md`（复制不删原件）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `stages=0` · `next_session_id=dd9df73b-a838-44ef-9480-caa6da257943` |
| 台账 sha256（开工时） | `6C9F4B6E8B24B51F24F44814151A1825B3C2B66965D95FFD442B601C96A0961F` |
| 链锁 | `LOCK_STATE state=LIVE holder=dd9df73b-… stage=1`；本环 `renew` 成功（heartbeat 19:25:15，ttl 1800s） |
| git 基线 | `HEAD == origin/main == 9c338ac18250d2d6a29009b6c582e4a428c263a4` |
| 工作树 | 7 条 untracked = 链前遗留 5 个 + 链自举 2 个（`docs/relay.json`、`docs/plan-relay-next27.md`）；无已跟踪文件改动 |

## 1. 越界实例复核（C29 真证据）

### 1.1 声明写集 vs 实际改动

C29 台账终态快照 `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json` 的四环 `write_set` 逐条：

| 环 | write_set 条数 | 关键条目 |
|---|---|---|
| 1 | 5 | `stage-1-inventory.md` · `stage-1-c28-inventory.md` · `c29-stage1-{append,done}.json` · `next-relay-prompt.txt` |
| 2 | 10 | `relay-spawn.ps1` · `stage-2-inventory.md` · `stage-2-c28-inventory.md` · `c29-stage2-{append,done}.json` · `next-relay-prompt.txt` · `PS-ENCODING-SOP.md` · `ps-decode-selftest.cjs` · `relay-capture-encoding-selftest.{ps1,cjs}` |
| 3 | 6 | `stage-3-inventory.md` · `stage-3-c28-inventory.md` · `c29-stage3-{append,done}.json` · `next-relay-prompt.txt` · `PS-ENCODING-SOP.md` |
| 4 | 4 | `stage-4-inventory.md` · `stage-4-c28-inventory.md` · `c29-stage4-{append,done}.json` |

**环 2 声明写集不含 `task.md`**。C29 环 4 产物 §五/§六第 3 条已如实登记：环 2 向 `task.md` 写入 +11 行（第一百七十四阶段条目），属写集越界。收官 commit `9c338ac` 的 `git show -- task.md` 显示该条目 + 人工终态更正共 **+15/−0**，越界事实可复算。

### 1.2 全量改动集对拍（`git diff --numstat 1076503..9c338ac`，26 条）

- **在四环 write_set 并集内**：`PS-ENCODING-SOP.md` · `relay-spawn.ps1` · `stage-{1,2,3,4}-inventory.md` · `stage-{1,2,3,4}-c28-inventory.md` · `c29-stage{1,2,3,4}-{append,done}.json` · `ps-decode-selftest.cjs` · `relay-capture-encoding-selftest.{ps1,cjs}`。
- **越界（链环写入）**：`task.md`（环 2，+11 行）。
- **越界（人工收尾写入，非链环）**：`README.md` · `docs/plan-relay-next26.md` · `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json`。这三条是 C29 收官后人工 commit 时写入的，不属于链环工作树改动；复算时必须与链环越界区分，否则会把人工验收点误报成越界。

**结论**：C29 的唯一链环越界样本 = `task.md`。它是环 3 干跑的**正例库唯一真实样本**；负例库另造（写集外已跟踪文件、写集外未跟踪新文件）。

## 2. 「⑨/⑹ 字符损坏」裁定（前提复核，关键）

### 2.1 实测计数（UTF-8 严格解码后逐字符计数）

| 文件 | U+2468（⑨） | U+2479（⑹） | U+FFFD | BOM | CR |
|---|---|---|---|---|---|
| `tools/ps-decode-selftest.cjs` | 0 | 4 | 0 | false | 0 |
| `docs/PS-ENCODING-SOP.md` | 1 | 1 | 0 | false | 0 |
| `docs/relay/stage-2-inventory.md` | 1 | 6 | 0 | false | 0 |
| `task.md` | 7 | 2 | **4** | false | 0 |
| `docs/relay/stage-1-inventory.md`（C29 版） | 6 | 8 | 0 | false | 0 |

### 2.2 逐处上下文核对

`stage-2-inventory.md` 的 6 个 `⑹` 全部落在**代码组标签引用**语义位：

- 行 8：「…⑹ 组 / CP 点…」——指上游普查分组；
- 行 22：「**⑹ 组登记口径**：代码里的组标签是 **⑹**（计划文的"⑨ 组"是编号漂移）」——**同一行同时保留 ⑨ 与 ⑹**，且明确写出二者关系；
- 行 33：「⑹ 组白名单抽成 `registeredPsFiles`…」；
- 行 36：「§8.3 ⑹ 组登记口径」；
- 行 95：「⑹ 组白名单现在有 4 个条目」。

`task.md` 的 2 个 `⑹`（行 4743、4748）同样是「⑹ 组登记口径 / ⑹ 组白名单」引用。

**反证**：若发生「⑨→⑹ 的整词替换」，行 22 引号内的 `⑨ 组` 与 `task.md` 的 7 个 `⑨` 不可能原样保留。现有证据是**语义正确的混用**，不是字符损坏。

### 2.3 代码与规程的既有口径

- 组标签在代码里就是 **`⑹`**：`tools/ps-decode-selftest.cjs:20`（文件头注释）、`:103`（源级扫描节）、`:305`（静态源级守卫）、`:307`（`const g = '⑹'`）。
- `docs/PS-ENCODING-SOP.md:278` 已明文：「代码内组标签为 **⑹**，计划文里称「⑨ 组」是编号漂移，功能目标唯一」。

### 2.4 裁定

1. **C29 handoff §8 第 8 条所称「task.md 2 处 + stage-2-inventory.md 6 处 ⑨ 组被写成 ⑹」不成立**：这 8 处全部是合法的代码组标签 `⑹` 引用，不是损坏。该条属**误报**，不得据此立项「按码点黑名单修字符」。
2. **不存在只按码点可判别的「⑨/⑹ 损坏」判据**：二者均为合法字符，合法性由语义位决定（代码组标签 = ⑹；计划/语义名 = ⑨ 组，且文档已登记编号漂移）。**禁止**把任一码点列为损坏。
3. **C30 环 2 的 charcheck 范围据此收窄**（不造伪需求）：只做**可证实的编码完整性校验** + **未知组标签守卫**；不实现「⑨/⑹ 互斥」规则。
4. **U+FFFD 规则的边界**：`task.md` 现有 4 个 U+FFFD（行 369、1718），是历史取证文本（phase74 的缺陷复现记录），**不是 C29 链写入**。因此 U+FFFD 零容忍只能**按文件/按链产物**施加，不得做全库规则，也不得把 `task.md` 纳入默认校验目标。

## 3. 检查器输入面与输出协议（环 2 实现契约）

### 3.1 `writeset` 子命令（只读）

**输入**
- `--ledger <path>`：默认 `docs/relay.json`；只读解析，不写台账。
- `--stage <id>`：默认台账 `current_stage`；按 `id` 匹配阶段记录，兼容旧键 `stage`（与 `relay-ledger.ps1` 的 B32 兼容口径一致；新旧同号以 `id` 为准）。
- 白名单来源：阶段记录的 `write_set` 数组（字符串、repo 相对、正斜杠）。
- **模式**
  - `--mode cumulative`（默认）：白名单 = 台账中**所有已登记阶段**（`id <= --stage`）`write_set` 的并集。理由：链环全程不做 git 写，前序环改动会累积在工作树里，只用当前环写集会大面积误报。
  - `--mode current`：只用当前环 `write_set`；调用方必须另给 `--baseline-manifest`（链前路径清单）排除前序改动。
- 改动来源（默认）：`git -C <root> status --porcelain=v1 -z --untracked-files=all`，拆 NUL 分隔；`R` 重命名同时检查新旧两路径。
- `--paths-from <file>`：跳过 git，直接读 newline 分隔的相对路径清单（供 C29 历史复算 / 临时仓库对拍）。
- `--root <dir>`：git 仓库根，默认 `git rev-parse --show-toplevel`。
- `--exempt <path>`（可重复）/ `--exempt-file <file>`：显式豁免（逐行，`#` 注释）。
- **自动豁免**：台账文件本身、台账 `plan_doc`、`docs/relay/next-relay-prompt*.txt`（已 gitignore）、`.relay.lock*`、`.ledger.lock`、`.spawn-permit.json`、`.jobs.json`、`docs/relay/p*.json`、`docs/relay/relay-spawn-output/**`。
- `.gitignore` 命中项：`git status` 默认不输出被忽略文件（不加 `--ignored`）⇒ 天然排除；`--paths-from` 模式不做 ignore 推断，调用方自行保证。
- **本仓链前遗留 5 个 untracked 必须由 `--exempt-file` 显式传入**（不写死进工具，避免换仓库时误豁免）：`electron/shared/clear-data.js`、`electron/shared/types.js`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`。外加链自举 `docs/relay.json`、`docs/plan-relay-next27.md`（前者自动豁免，后者需显式传）。
- 路径匹配：逐字精确；条目以 `/` 结尾 = 目录前缀；条目以 `/**` 结尾 = 递归前缀；不做大小写折叠。

**输出（机器可读，每行一条）**
- `WRITESET_OK mode=<cumulative|current> stage=<id> checked=<n> exempt=<n> ignored=<n>`
- `WRITESET_OUT_OF_SET path=<repo-relative> git=<M|A|D|R|??> source=<tracked|untracked>`
- `WRITESET_LEDGER_ERROR reason=<...>`（台账缺失 / 阶段不存在 / write_set 非数组）
- `WRITESET_INPUT_ERROR reason=<...>`（参数、路径清单不可读）
- 退出码：`0` 全绿；`1` 存在越界；`2` 输入/台账不可用。

### 3.2 `charcheck` 子命令（只读）

**输入**：一个或多个文件路径；`--rules <csv>` 默认 `utf8,fffd,bom,cr,control,group_label`；`--allow-fffd` 可关闭 FFFD 规则；`--max-fffd <n>` 默认 0。

**规则（全部可证实，零码点黑名单）**
- `utf8`：严格 UTF-8 解码（`TextDecoder('utf-8',{fatal:true})`）成功，且重编码字节与原文逐字相等。
- `fffd`：U+FFFD 计数 ≤ `--max-fffd`（默认 0）。**只对显式传入的链产物施加**；不得做全库。
- `bom`：文件不以 `EF BB BF` 开头。
- `cr`：不含 CR（新链产物 LF-only）。
- `control`：不含 NUL 与 C0 控制字符（`\t`、`\n` 除外）。
- `group_label`：形如「<圈号> 组」的引用中，圈号只允许 **⑨（U+2468）或 ⑹（U+2479）**；其他圈号（U+2460–U+2473）⇒ `CHAR_GROUP_LABEL_UNKNOWN`。**⑨ 与 ⑹ 本身永不判红**。

**输出**
- `CHAR_OK file=<path> bytes=<n> rules=<csv>`
- `CHAR_VIOLATION file=<path> rule=<utf8|fffd|bom|cr|control|group_label> line=<n> col=<n> detail=<...>`
- `CHAR_INPUT_ERROR file=<path> reason=<...>`
- 退出码：`0` 全绿；`1` 有违规；`2` 输入不可读。

### 3.3 非目标（红线）

检查器不得修改工作树、不得写锁、不得起会话、不得联网、不得读进程树；零新增依赖；不改 `relay-ledger.ps1` / `relay-lock.ps1` / `relay-spawn.ps1` 门禁语义；不改产品码。

## 4. 正负例库（环 2 自测与环 3 干跑共用）

| 编号 | 场景 | 期望 |
|---|---|---|
| P1 | 临时仓库，只改 write_set 内已跟踪文件 | `WRITESET_OK` + exit 0 |
| P2 | 临时仓库，write_set 内新增未跟踪文件 | 计入白名单，exit 0 |
| P3 | 累积模式，前序环 write_set 内文件改动 | exit 0（不误报） |
| N1 | write_set 外已跟踪文件改动 | `WRITESET_OUT_OF_SET` + exit 1 |
| N2 | write_set 外**未跟踪**新文件 | `WRITESET_OUT_OF_SET` + exit 1（未跟踪必须检查） |
| N3 | 被 `.gitignore` 命中的写集外文件 | 不报告（git status 天然排除） |
| N4 | 显式 `--exempt` 的写集外文件 | 不报告 |
| N5 | 当前环模式 + 前序改动 | 报告（文档化行为，非 bug） |
| H1 | C29 历史复算：archive 台账四环 write_set 并集 + 链环改动路径清单 | 仅 `task.md` 越界；README/plan/ledger archive 不列入链环清单 |
| C1 | 正常 UTF-8 链产物 | `CHAR_OK` |
| C2 | 含合法 ⑨ 组 / ⑹ 组混用（如 stage-2-inventory.md 行 22） | `CHAR_OK`（**不得判红**） |
| C3 | 构造「⑧ 组」未知组标签 | `CHAR_GROUP_LABEL_UNKNOWN` + exit 1 |
| C4 | 构造 U+FFFD | `CHAR_VIOLATION rule=fffd` + exit 1 |
| C5 | 构造 BOM / CRLF / NUL | 对应规则判红 |
| C6 | 非法 UTF-8 字节序列 | `rule=utf8` 判红 |
| C7 | task.md 作为目标（4 个历史 FFFD） | 仅当显式传入且未 `--allow-fffd` 时判红；默认目标不含它 |

## 5. 本环验收判据（逐条已成立）

| 判据 | 证据 |
|---|---|
| 越界实例复核完成 | §1：task.md 越界可复算；与人工收尾三类文件区分 |
| ⑨/⑹ 判据裁定完成 | §2：逐处上下文 + 行 22 反证 + 代码/SOP 既有口径；裁定「无真实损坏」 |
| 装置输入面裁定完成 | §3：输入、白名单展开、豁免、输出协议、退出码 |
| 正负例库就绪 | §4：P1–P3 / N1–N5 / H1 / C1–C7 |
| 零改动 | 本环只写 `docs/relay/stage-1-inventory.md` + 复制件 + 两笔台账 patch；产品码 / 工具码 / 锁脚本零改动 |

## 6. 如实清单

1. **C29 handoff §8.8 的「字符损坏」结论被推翻**：8 处均为合法 `⑹` 组标签；C30 不实现 ⑨/⑹ 互斥校验。
2. **charcheck 不含 mojibake 反向判据**：C28 已在驱动捕获路径实现方向 D 判据；C30 目标只要求链产物字符级校验，编码完整性规则已覆盖可证实项。若环 2 发现可低成本复用的既有 `tools/lib/ps-decode.cjs` 能力，可作为**只增**规则追加，但不得重复实现或放宽既有断言。
3. **U+FFFD 全库计数不为 0**：`task.md` 有 4 个历史取证用 U+FFFD（行 369、1718），故 FFFD 规则按文件施加。
4. **本环未跑任何套件、未跑 L1**（零代码改动）⇒ 基线沿用 3202 PASS / 0 FAIL / 4 SKIP；环 3 只跑计划列出的门禁族，不跑全量 L1。
5. **本环未做 git 写**（commit / add / push / tag / stash / checkout 全属人工验收点）。
6. **本环未起第二条链、未占第二把锁**：只 `renew` 一次。
7. **C29 台账 patch 归档与 5 个链前 untracked 未改动**；`C:\Temp\c29-*`、`c27-*`、`c28-*` 证据不删。
8. **额度裁决四行（逐字传递）**：
   - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
   - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
   - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
   - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.