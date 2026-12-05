# C30 · 环 2 产物（relay-02of04）· 实施：只读检查器 + 只增自测

> 链 `relay-chain-20261205-192204` · 环 2 / 4 · 计划 `docs/plan-relay-next27.md` · 口径真源 `docs/relay/stage-1-inventory.md`。
> 会话 `37cd667b-bb67-4485-ab58-af048837a122` · 本环不做 git 写、不改产品码、零新增依赖。
> C29 同名产物已先复制为 `docs/relay/stage-2-c29-inventory.md`（复制不删原件）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=2` · `max_stages=4` · 开工 sha256 `E4D4CDDA…271168` |
| 链锁 | `LOCK_RENEWED holder=37cd667b-… ttl_s=1800` |
| git 基线 | `HEAD == origin/main == 9c338ac`（本环未做任何 git 写） |
| 工作树 | 链前遗留 5 个 untracked + 链内产物；`--exempt-file` 显式传入 5 个链前文件 |

## 1. 交付物

| 文件 | 说明 |
|---|---|
| `tools/relay-chain-guard.cjs` | 零依赖 Node 只读检查器（writeset / charcheck / `--selftest`） |
| `docs/relay/stage-2-inventory.md` | 本文件 |
| `docs/relay/stage-2-c29-inventory.md` | C29 同名产物副本（先 copy 再覆盖） |
| `docs/relay/c30-stage2-{append,done}.json` | 两笔台账 patch |
| `docs/relay/next-relay-prompt.txt` | 下一环 prompt |

**未改**：`relay-ledger.ps1` / `relay-lock.ps1` / `relay-spawn.ps1` / `tools/lib/ps-decode.cjs` / 任何产品码 / 既有套件 / `RELAY-ADAPTATION.md`（环 1 未证明需要，故不追加）。

## 2. 实现要点（严格按环 1 §3 契约）

### 2.1 `writeset`

- 台账只读解析；`--stage` 默认 `current_stage`；按数字 `id` 匹配，兼容旧键 `stage`（新旧同号以 `id` 为准）。
- **`--mode cumulative`（默认）**：白名单 = `id <= target` 的全部已登记阶段 `write_set` 并集（链环不 git 写，前序改动留在工作树）。
- **`--mode current`**：只用当前环 `write_set`；`--baseline-manifest` 的行按豁免处理（链前脏文件）。
- 改动来源：`git status --porcelain=v1 -z --untracked-files=all`；未跟踪文件**计入**，`.gitignore` 命中项天然不出现；重命名同时检查新旧两路径。
- `--paths-from`：确定性复算（历史台账 + 路径清单），不推断 ignore。
- 豁免：`--exempt` / `--exempt-file` / `--baseline-manifest` + 自动豁免（台账文件、`plan_doc`、`next-relay-prompt*.txt`、`.relay.lock*`、`.ledger.lock`、`.spawn-permit.json`、`.jobs.json`、`docs/relay/p*.json`、`docs/relay/relay-spawn-output/**`）。
- 匹配：逐字精确；`dir/` 目录前缀；`dir/**` 递归前缀。
- 输出与退出码：`WRITESET_OK` / `WRITESET_OUT_OF_SET path=… git=… source=…` / `WRITESET_LEDGER_ERROR` / `WRITESET_INPUT_ERROR`，0 / 1 / 2。

### 2.2 `charcheck`（按环 1 §2 裁定收窄，不造伪需求）

- `utf8`：严格解码（fatal）+ 字节级重编码逐字相等。
- `fffd`：按文件计数 ≤ `--max-fffd`（默认 0）；`--allow-fffd` 关闭；**不做全库规则**（`task.md` 有 4 个历史取证 FFFD）。
- `bom` / `cr` / `control`：UTF-8 BOM、CR、C0 控制字符（`\t` `\n` `\r` 除外）。
- `group_label`：只把「其他圈号 + 组」判 `CHAR_GROUP_LABEL_UNKNOWN`；**⑨（U+2468）与 ⑹（U+2479）永不判红**，不实现任何 ⑨/⑹ 互斥或码点黑名单。
- 输出与退出码：`CHAR_OK` / `CHAR_VIOLATION` / `CHAR_INPUT_ERROR`，0 / 1 / 2。

### 2.3 `--selftest`

固定 **46 条**断言（低于/超出固定条数即判红），覆盖环 1 §4 全部样本：

- P1 写集内已跟踪改动 · P2 写集内未跟踪新文件 · P3 累积模式前序环改动 · P4 目录前缀条目；
- N1 写集外已跟踪 · N2 写集外未跟踪 · N3 `.gitignore` 命中不误报 · N4 `--exempt` · N5 current 模式报告前序改动（文档化行为）；
- 台账阶段不存在（exit 2）· `--paths-from` 不可读（exit 2）· 重命名新旧两路径都检查；
- C1 正常 UTF-8 · C2 **合法 ⑨/⑹ 混用判绿** · C3 未知圈号判红 · C4 FFFD · C5 BOM/CR/NUL · C6 非法 UTF-8 · C7 `--allow-fffd` 与 `--max-fffd` · 输入不可读（exit 2）；
- H1 C29 历史复算：四环 `write_set` 并集 + 链环路径清单 ⇒ **只有 `task.md` 越界，且恰好 1 条**（README / plan / 台账归档不在链环清单）。

自测只在 `C:\Temp\c30-relay-guard-selftest-<pid>\` 下建临时仓库与夹具（**不删**），不碰真仓库、不占锁、不起会话。

## 3. 证据（本环实测）

```text
=== relay-chain-guard selftest: PASS 46 / 46

WRITESET_OK mode=cumulative stage=2 checked=7 exempt=7 ignored=0
（真工作树；5 个链前 untracked 经 C:\Temp\c30-stage2-writeset-exempt.txt 豁免）

CHAR_OK file=tools/relay-chain-guard.cjs bytes=31112 rules=utf8,fffd,bom,cr,control,group_label
```

- 新文件无 BOM、CR=0、无 U+FFFD（charcheck 自身即证据）。
- 既有装置零改动，故无需重跑既有自测；未跑全量 L1。

## 4. 给环 3 的调用口径

- 临时仓库正例：`node tools/relay-chain-guard.cjs writeset --root <tmp> --ledger <tmp>/ledger.json --stage <n>`。
- 负例：构造写集外已跟踪改动 / 写集外未跟踪新文件 / 字符负例（未知圈号 + 组、U+FFFD、BOM、CR、NUL、非法 UTF-8）。
- C29 复算：`--paths-from` + `docs/relay/ledger-moved-2026-12-05-phase174c29chain.json`（或自测内嵌四环样本）。
- 真工作树检查：默认 cumulative；链前 5 个 untracked 用 `--exempt-file` 传入；**不得**起第二条链、不得占真锁、9223 全程不碰。

## 5. 如实清单

1. 新增 1 个工具文件（31,112 字节）+ 1 份 C29 副本；**产品码零改动、零新增依赖、MCP 恒 27**。
2. 未跑全量 L1，基线沿用 **3202 PASS / 0 FAIL / 4 SKIP**（107 套）。
3. 未做任何 git 写（commit / add / push / tag / stash / checkout 全属人工验收点）。
4. 未起第二条链、未额外占锁；只 `renew` 一次。
5. ⑨/⑹ 裁定沿用环 1：**不存在字符损坏**，检查器不实现码点黑名单；`task.md` 的 4 个历史 FFFD 不纳入默认目标。
6. `C:\Temp\c30-*` 证据与既有 `c27-*` `c28-*` `c29-*` 一律不删；5 个链前 untracked 不提交也不删。
7. **额度裁决四行（逐字传递）**：
   - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
   - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
   - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
   - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.