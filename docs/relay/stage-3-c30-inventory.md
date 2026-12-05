# C30 · 环 3 产物（relay-03of04）· 干跑对拍：临时仓库正负例 + C29 复算 + 门禁全绿

> 链 `relay-chain-20261205-192204` · 环 3 / 4 · 计划 `docs/plan-relay-next27.md` · 口径真源 `docs/relay/stage-1-inventory.md`。
> 会话 `8f3c2a6e-5d41-4b90-a7c2-6e9d1f4b3a58` · 本环不做 git 写、不改产品码、零新增依赖。
> C29 同名产物已先复制为 `docs/relay/stage-3-c29-inventory.md`（复制不删原件）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=3` · `max_stages=4` · 开工 sha256 `A0B3D576…11D406` |
| 链锁 | `LOCK_STATE state=LIVE holder=8f3c2a6e-… stage=1`；`renew` 成功（19:34:19，ttl 1800s） |
| git 基线 | `HEAD == origin/main == 9c338ac`（本环未做任何 git 写） |
| 工作树 | 链前遗留 5 个 untracked + C30 链内产物；5 个链前文件经 `--exempt-file` 显式豁免 |
| 台账阶段记录 | 开工时 `stages=2`（环 3 尚未登记）⇒ 本环先 `append_stage` 一笔（`c30-stage3-append.json`，sha `A0B3D576…` → `91AA7A1D…`） |

## 1. 临时仓库干跑（真红真绿，18 / 18）

脚本 `C:/Temp/c30-stage3-dryrun.ps1`（不碰真仓库、不占锁、不删文件）；完整日志 `C:/Temp/c30-stage3-dryrun.log`。
本轮日志目录 `C:/Temp/c30-stage3-dryrun-970416/`（保留不删）。

### 1.1 正例（只在 write_set 内改动）

临时 git 仓库 `repo/`，台账 `write_set=["a.txt"]`，改 `a.txt`：

```text
$ node tools/relay-chain-guard.cjs writeset --root <tmp>/repo --ledger <tmp>/repo/ledger.json --stage 1
WRITESET_OK mode=cumulative stage=1 checked=1 exempt=0 ignored=0
```

退出码 `0`。**P1 真绿**。

### 1.2 负例三组（均真红，机器可读行 + 非零退出）

```text
# ① 写集外已跟踪文件 b.txt（git=M）
WRITESET_OUT_OF_SET path=b.txt git=M source=tracked          # exit 1

# ② 写集外未跟踪新文件 d.txt（git=??）
WRITESET_OUT_OF_SET path=d.txt git=?? source=untracked       # exit 1
```

```text
# ③ 字符校验负例（各 exit 1）
CHAR_VIOLATION file=…/bad-group.md rule=group_label line=1 col=5 detail=CHAR_GROUP_LABEL_UNKNOWN cp=U+2467
CHAR_VIOLATION file=…/fffd.md      rule=fffd  line=1 col=5 detail=count=1
CHAR_VIOLATION file=…/bom.md       rule=bom   line=1 col=1 detail=utf8_bom
CHAR_VIOLATION file=…/cr.md        rule=cr    line=1 col=2 detail=carriage_return
CHAR_VIOLATION file=…/nul.md       rule=control line=1 col=2 detail=cp=U+0000
CHAR_VIOLATION file=…/badutf8.bin  rule=utf8  line=1 col=1 detail=invalid_utf8
```

对照：合法 `⑨`/`⑹` 混用文件 ⇒ `CHAR_OK` + exit 0（⑨/⑹ 永不按码点判红，沿用环 1 裁定）。

脚本汇总：`=== c30 stage3 dryrun: PASS 18 / FAIL 0`。

## 2. C29 越界实例复算（历史台账 + 链环改动清单）

- 历史台账：`docs/relay/ledger-moved-2026-12-05-phase174c29chain.json`（C29 四环 write_set）。
- 改动清单：`git diff --name-status 1076503..9c338ac` 共 25 条；剔除人工收尾 3 条（`README.md` · `docs/plan-relay-next26.md` · 台账归档文件）后剩 **22** 条链环路径，写入 `C:/Temp/c30-stage3-dryrun-970416/c29-paths.txt`。
- 判据：用 `--paths-from` 复算，期望**恰好一条**越界且为 `task.md`。

```text
$ node tools/relay-chain-guard.cjs writeset --root F:/soft/00selfmade/ecclaw \
    --ledger F:/soft/00selfmade/ecclaw/docs/relay/ledger-moved-2026-12-05-phase174c29chain.json \
    --stage 4 --paths-from <tmp>/c29-paths.txt
WRITESET_OUT_OF_SET path=task.md git=?? source=listed
```

退出码 `1`；`WRITESET_OUT_OF_SET` 行数 = **1**。**C29 环 2 的 `task.md` 越界可被机检捕获**，与环 1 §1 裁定一致；三条人工收尾写入未被误报。

## 3. 门禁复跑（全绿，与 C29 基线逐项一致）

脚本 `C:/Temp/c30-stage3-gate.ps1`；各套件完整输出在 `C:/Temp/c30-stage3-gate-<name>.log`（保留不删）。

| 门禁 | 结果 | 退出码 |
|---|---|---|
| `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0** | 0 |
| `node tools/relay-capture-encoding-selftest.cjs` | **PASS 47 / FAIL 0** | 0 |
| `pwsh -File tools/relay-capture-encoding-selftest.ps1` | **PASS 53 / FAIL 0** | 0 |
| `node tools/fixture-guard.cjs --selftest` | **PASS 52 / FAIL 0** | 0 |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 162 / FAIL 0** | 0 |
| `node tools/regress-diff-selftest.cjs` | **PASS 185 / FAIL 0** | 0 |
| `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** | 0 |
| `pnpm typecheck` | RC0 | 0 |
| `pnpm build` | RC0（built in 280ms） | 0 |
| MCP 运行时工具数（`resources/mcp/host-server.mjs` 的 `ecclaw_*` 去重） | **27** | — |
| 端口 8898 / 9223 listeners | **0** | — |

未跑全量 L1 ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**。9223 全程未碰；8898 无在位夹具被误杀。

## 4. 真工作树写集门禁（cumulative · stage=3）

```text
$ node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 3 --exempt-file C:/Temp/c30-stage3-exempt.txt
WRITESET_OK mode=cumulative stage=3 checked=11 exempt=7 ignored=0
```

`C:/Temp/c30-stage3-exempt.txt` = 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）。台账文件、`plan_doc`、`next-relay-prompt*.txt` 由工具自动豁免。链内 11 条改动全部落在环 1/2/3 声明的 write_set 并集内。

## 5. 本环验收判据（逐条已成立）

| 判据 | 证据 |
|---|---|
| 临时仓库正例 `WRITESET_OK` + exit 0 | §1.1 |
| 写集外已跟踪 / 未跟踪负例真红 | §1.2 ①② |
| 字符校验负例真红、合法 ⑨/⑹ 真绿 | §1.2 ③ + C0 |
| C29 `task.md` 越界复算，恰好一条 | §2（exit 1，行数=1） |
| 门禁全绿 | §3（35/0 · 47/0 · 53/0 · 52/0 · 162/0 · 185/0 · 46/46 · typecheck RC0 · build RC0 · MCP 27 · 端口 0） |
| 真工作树写集不越界 | §4 `WRITESET_OK checked=11` |
| 只改 `tools/**` + `docs/relay/**` + 台账 patch | 本环新增/改动文件均在环 3 write_set 内；产品码零改动 |

## 6. 如实清单

1. **未发现 `tools/relay-chain-guard.cjs` 缺陷**，本环**未修改该工具**（文件字节与环 2 交付一致）；干跑脚本自身的 1 处 PowerShell 单元素数组索引写错已修正后重跑，非工具问题。
2. 临时仓库、字符夹具、路径清单、门禁日志全部位于 `C:/Temp/c30-stage3-*`，**一律不删**。
3. 未跑全量 L1，基线沿用 **3202 PASS / 0 FAIL / 4 SKIP**（107 套）。
4. **未做任何 git 写**（commit / add / push / tag / stash / checkout 全属人工验收点）；链环不做 git 写。
5. 未起第二条链、未额外占锁（链锁本环 `renew` 一次）；9223 全程不碰；5 个链前 untracked 不提交也不删。
6. ⑨/⑹ 裁定沿用环 1：**不存在字符损坏**，检查器不实现码点黑名单；`task.md` 的 4 个历史 FFFD 不纳入默认目标。
7. **额度裁决四行（逐字传递）**：
   - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
   - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
   - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
   - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 7. 交给环 4

- 环 4 按计划 §2 环 4：收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C29 四份同名产物为 `stage-{1,2,3,4}-c29-inventory.md`（**先 copy 再覆盖** + sha256/git blob 双核；注意 `stage-3-c29-inventory.md` 本环已复制，仍应按环 4 口径复核）。
- 台账两笔：先 `append_stage`（环 4 记录），再 `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`；释放锁。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，**不得**起不存在的第 5 环。