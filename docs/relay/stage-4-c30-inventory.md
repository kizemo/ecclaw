# C30 接力链 · 环 4 产物（relay-04of04 · 末环 · 收尾交接）

- **链**：`relay-chain-20261205-192204` ｜ **标签**：`[1205-1922]` ｜ **环**：4 / 4（`relay-04of04`，**末环**）
- **会话 id**：`5c1e8a42-7d63-4b0f-9e21-3f84c2a6d915` ｜ **日期**：2026-12-05
- **批次**：C30 — 链环写集白名单机检 + 链环产物字符级校验（计划 `docs/plan-relay-next27.md` §2 环 4）
- **上游**：环 1（`docs/relay/stage-1-inventory.md` 取证与口径裁定）→ 环 2（`docs/relay/stage-2-inventory.md` 实施）→ 环 3（`docs/relay/stage-3-inventory.md` 干跑对拍 + 门禁全绿）
- **本环写集**：`docs/relay/stage-4-inventory.md`（本文件）· `docs/relay/stage-4-c29-inventory.md`（归档副本）· `docs/relay/c30-stage4-append.json` · `docs/relay/c30-stage4-done.json`
- **本环零代码改动**：只做 **C29 归档双核 + 收尾自测 + 台账两笔 + 放锁**；产品码、`tools/**`、任何 `.ps1` 门禁语义均未改
- **本环未 dispatch 子会话**：写集内只有文档与台账 patch，无代码改动

---

## 一、结论摘要

1. **四份 C29 同名产物已全部归档并双核**：环 1/2/3 各自由上游归档，环 4 由本环在覆盖 `stage-4-inventory.md` **之前**复制；四份副本 `git hash-object` 与 `HEAD:docs/relay/stage-N-inventory.md` 的 blob **逐字相等**；stage-4 另加 sha256 源/副本逐字相等（见 §二）。
2. **C30 交付物成立**：`tools/relay-chain-guard.cjs` 提供只读 `writeset` / `charcheck` 两个子命令 + 固定条数 `--selftest`（**46/46**）；环 1 已裁定 C29 所称「⑨/⑹ 字符损坏」**不成立**，合法组标签本就是 `⑹`，检查器**不实现码点黑名单**。
3. **本环实测**：`--selftest` **46 / 46 PASS**；真工作树 `writeset --stage 4` ⇒ `WRITESET_OK mode=cumulative stage=4 checked=15 exempt=7 ignored=0`。
4. **台账两笔**：`append_stage` 已提交（sha `A36C3A7D…` → `FBC8601C…`）；`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` 随后经同一闸门提交，终态见 §七。
5. **不做的事**：无 git 写、无产品码改动、零新增依赖、MCP 恒 **27**、不跑全量 L1（基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**）、不起第 5 环、不写 `next-relay-prompt.txt`、`max_stages` 不加长。
6. **5 个链前遗留 untracked** 未提交、未删除、未修改；`9223` 全程未碰；`C:/Temp/c30-*` 证据一律不删。

---

## 二、C29 同名产物归档（四份齐备 · sha256 + git blob 双核）

| 环 | 归档副本 | bytes | sha256（副本） | git blob（副本） | git blob（HEAD 原件） | 相等 |
|---|---|---|---|---|---|---|
| 1 | `docs/relay/stage-1-c29-inventory.md` | 18301 | `20d5bea873967a14941ca775bab775e15ddd1611539a491d4a35adda805700ff` | `af8c5e5bd444f8c9ef949e81b9e847c54e0d1fb8` | `af8c5e5bd444f8c9ef949e81b9e847c54e0d1fb8` | ✅ |
| 2 | `docs/relay/stage-2-c29-inventory.md` | 10973 | `9159e61d3045b77b0d261d9472667e5c7daeddd09ab004747ad6c7c327b2a11e` | `0891f70b52f03c04d826c91c5379176a76d501e2` | `0891f70b52f03c04d826c91c5379176a76d501e2` | ✅ |
| 3 | `docs/relay/stage-3-c29-inventory.md` | 12199 | `293dc23f9ccc32d5f1e96f3c0857bb7665c8a197527dfdde3c08a986f1fa916e` | `684274e3c2fed091c7d1621aa141194c9ee43343` | `684274e3c2fed091c7d1621aa141194c9ee43343` | ✅ |
| 4 | `docs/relay/stage-4-c29-inventory.md` | 14989 | `fad0c2f07a3866d10005e1d92a1f941766a72aa09bf376493ea591da0634b74b` | `32db76ca5f46157a38dc6961e5f387d8a0507380` | `32db76ca5f46157a38dc6961e5f387d8a0507380` | ✅ |

**环 4 归档时序**：`cp docs/relay/stage-4-inventory.md docs/relay/stage-4-c29-inventory.md` → `sha256sum` 源/副本逐字相等 → `git hash-object` 副本与 `git rev-parse HEAD:docs/relay/stage-4-inventory.md` 逐字相等 ⇒ 副本就是 HEAD 上的 C29 原件本身。随后才覆盖 `stage-4-inventory.md`。
**四份原件未被删除**：现存 `docs/relay/stage-{1,2,3,4}-inventory.md` 为 C30 版本；C29 内容由四份 `-c29-` 副本承载。

---

## 三、C30 环 1–3 证据指针（不重复正文）

- **环 1** `docs/relay/stage-1-inventory.md`：
  - C29 越界实例：环 2 声明 10 条 `write_set`，`task.md` 不在其中；重放恰好一条 `WRITESET_OUT_OF_SET path=task.md`；`README.md` / `docs/plan-relay-next26.md` / 台账归档文件属人工收尾写，排除出链环语料。
  - ⑨/⑹ 裁定：C29 handoff 所称「8 处 ⑹ 为损坏」**为假**；`tools/ps-decode-selftest.cjs:20/103/305/307` 的合法组标签本就是 `⑹`，SOP `:278` 已记录编号漂移；**不存在字符损坏，也不存在码点级判别器**；`⑨` 与 `⑹` 均不得入黑名单。
  - 装置输入面：`writeset` 默认 cumulative（未被 git 提交的前序环改动留在工作树）、支持 `current` + 基线清单、`--paths-from`、`--exempt/--exempt-file`；输出 `WRITESET_OK` / `WRITESET_OUT_OF_SET` / `WRITESET_LEDGER_ERROR` / `WRITESET_INPUT_ERROR`，退出码 0/1/2；只读、不写工作树、不占锁。
- **环 2** `docs/relay/stage-2-inventory.md`：`tools/relay-chain-guard.cjs` 落地，零依赖只读 Node；`charcheck` 仅做可证实的编码完整性（严格 UTF-8 往返、逐文件 U+FFFD、BOM、CR、C0 控制符）+ 未知组标签守卫（仅当组词旁的圈码不是 ⑨/⑹ 才报）。
- **环 3** `docs/relay/stage-3-inventory.md`：
  - 临时 git 仓库正例 `WRITESET_OK` exit 0；写集外已跟踪 / 未跟踪负例 `WRITESET_OUT_OF_SET` exit 1（18/18 干跑断言全过）。
  - C29 历史复算：22 条链环路径 ⇒ 恰好 `task.md` 一条越界，exit 1。
  - 门禁全绿：`ps-decode-selftest` 35/0 · `relay-capture-encoding-selftest.ps1` 53/0 · `.cjs` 47/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 27 · 端口 8898/9223 listeners=0。
  - 真工作树 `writeset --stage 3` ⇒ `WRITESET_OK checked=11 exempt=7`。

---

## 四、本环实测（收尾自测）

```text
$ node tools/relay-chain-guard.cjs --selftest
=== relay-chain-guard selftest: PASS 46 / 46
    P1–P4 正例、N1–N5 负例、ledger/input 错误路径、rename、C1–C8 字符校验、H1 C29 历史重放（恰好 task.md）
```

```text
$ node tools/relay-chain-guard.cjs writeset --ledger docs/relay.json --stage 4 \
    --exempt-file C:/Temp/c30-stage4-exempt.txt
WRITESET_OK mode=cumulative stage=4 checked=15 exempt=7 ignored=0
```

- `C:/Temp/c30-stage4-exempt.txt` = 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）；台账文件与 `plan_doc` 由工具自动豁免。
- `checked=15` = 环 1–4 声明写集的并集内全部工作树改动；`.gitignore` 命中项自然不计入（`ignored=0` 表示本次没有额外忽略命中）。

---

## 五、台账两笔 patch（只经 `docs/relay/relay-ledger.ps1` 闸门，分次提交）

| 笔 | patch 文件 | 意图 |
|---|---|---|
| 1 | `docs/relay/c30-stage4-append.json` | `append_stage`：`id=4` · `session_id=5c1e8a42-7d63-4b0f-9e21-3f84c2a6d915` · `artifact=docs/relay/stage-4-inventory.md` · `write_set` · `acceptance`（状态由闸门盖 `pending`） |
| 2 | `docs/relay/c30-stage4-done.json` | `{"stage_done":4, "bump_current_stage":true, "set_status":"done", "next_session_id":""}` ⇒ `current_stage` 变 5（高于 `max_stages=4` 是**完成信号**），`next_session_id` 清空 |

| 项 | 值 |
|---|---|
| 开工 `-Action status` sha256 | `A36C3A7DFD3A4B718C44283537175BA72431C167D6F537F4788046CF3BBD0BAE`（`status=running current_stage=4 max_stages=4 stages=3 sessions=3 notes=0`） |
| 第 1 笔 `-DryRun` | `LEDGER_CAS_OK` · `LEDGER_RULES_OK stages=3->4 sessions=3->3 notes=0->0` · `LEDGER_DRYRUN verified=true would_be_stages=4` |
| 第 1 笔 `-Action commit` | `LEDGER_COMMITED before=A36C3A7D… after=FBC8601CE7BFD8576978A445DBDD3753A8509DD4960376D432C43AAD246D7D26 stages=3->4 sessions=3->3 current_stage=4->4` |
| 第 2 笔 | 见 §七（本产物落盘后经闸门提交并回读） |
| 末环后**不做**的事 | **不起第 5 环** · **不写 `next-relay-prompt.txt`** · **不加长 `max_stages`** · **不做任何 git 写** · **不调用 `CreateSession`** |

---

## 六、如实清单

1. **未跑全量 L1**（写集只落在 `tools/**` + `docs/relay/**` + 台账 patch，非产品码）⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**，未声称复验。
2. **未做任何 git 写**（commit / add / push / tag / stash / checkout 全属人工验收点）。
3. **未起第二条链、未占第二把锁**：本环 `renew` 两次 + 末环 `release`；`9223` 全程未碰；未发任何 kill。
4. **未改产品码、未改 `tools/relay-chain-guard.cjs`**；零新增依赖；MCP 恒 27（环 3 实测计数，本环无产品码改动）。
5. **5 个链前遗留 untracked 不提交也不删**；`C:/Temp/c30-*` 与既有 `c27-*` `c28-*` `c29-*` 证据一律不删。
6. **C29 归档只复制不删原件**；四份副本与 HEAD 原件 blob 逐字相等（§二）。
7. **`docs/relay/next-relay-prompt.txt` 仍是环 3 写下的环 4 版**：本环按末环规则**未重写**，链收官后它**作废且不得据此起第 5 环**。
8. **⑨/⑹ 裁定沿用环 1**：不存在字符损坏；检查器不实现码点黑名单；`task.md` 的 4 个历史 U+FFFD（phase74 证据）不在默认校验目标内。
9. **额度裁决四行（逐字传递，随 hand-off 走）**：
   - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
   - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
   - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
   - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---

## 七、收尾回读（终态）

| 项 | 值 |
|---|---|
| 第 2 笔前重读 sha256 | `FBC8601CE7BFD8576978A445DBDD3753A8509DD4960376D432C43AAD246D7D26` |
| 第 2 笔 `-DryRun` | `LEDGER_SESSION_REGISTERED session=5c1e8a42-… stage=4 source=stage_field` · `LEDGER_NEXT_SESSION_CLEARED before=5c1e8a42-… after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=3->4 notes=0->0` · `LEDGER_DRYRUN verified=true` |
| 第 2 笔 `-Action commit` | `LEDGER_COMMITED before=FBC8601C… after=189BCCA1D1E0124C35253956631705C621A8A2DD99AD2279BFA6F1A82A955C2D stages=4->4 sessions=3->4 notes=0->0 current_stage=4->5` |
| 终态 `-Action status` | `sha256=189BCCA1D1E0124C35253956631705C621A8A2DD99AD2279BFA6F1A82A955C2D` · **`status=done`** · `current_stage=5` · `max_stages=4` · `stages=4 sessions=4 notes=0` · `LEDGER_CHAIN … stages=1:done,2:done,3:done,4:done all_done=true open_stages=0` |
| `next_session_id` | **`""`（已清空）** |
| 本产物字符校验 | `CHAR_OK file=docs/relay/stage-4-inventory.md rules=utf8,fffd,bom,cr,control,group_label` |
| 放锁 | `relay-lock.ps1 -Action release -SessionId 5c1e8a42-7d63-4b0f-9e21-3f84c2a6d915` ⇒ `LOCK_RELEASED holder=5c1e8a42-7d63-4b0f-9e21-3f84c2a6d915` |

---

## 八、交人工清单（本环**不执行**，命中即人工验收点）

1. `git add <逐个点名>` —— **禁 `git add -A`**（5 个链前遗留 untracked 不提交也不删）；再 `git commit`（Conventional Commits）。
2. `git push`（本机 push 端口时变，push 前先探；遇 schannel 握手失败加 `-c http.sslBackend=openssl`）。
3. **活台账腾位**：`docs/relay.json` **move（不是 copy）** 走（建议 `docs/relay/ledger-moved-2026-12-05-phase175c30chain.json`），否则下一链 `start-relay` 会 `exit 3`。
4. **README**：目录行 + 新增 `## 5.180` + §8「当前状态（2026-12-05 · C30）」。
5. **`task.md` 第一百七十五阶段**（C30 收官条目）。
6. **入仓清单**：`tools/relay-chain-guard.cjs` · `docs/relay/stage-{1,2,3,4}-c29-inventory.md` · `docs/relay/c30-stage{1,2,3,4}-{append,done}.json` · 四份 C30 `stage-{1,2,3,4}-inventory.md` · `docs/plan-relay-next27.md` · 台账归档副本。
7. **不得据此起第 5 环**：`max_stages=4`，全环已完成，链已 `status=done`。