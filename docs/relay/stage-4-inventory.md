# C32 接力链 · 环 4 产物（relay-04of04 · 末环 · 收尾交接）

- **链**：`relay-chain-20261205-230245` ｜ **标签**：`[1205-2302]` ｜ **环**：4 / 4（`relay-04of04`，**末环**）
- **会话 id**：`4edbbf80-8359-416e-bcf2-b683fb15699b` ｜ **日期**：2026-12-05
- **批次**：C32 — 接力驱动干跑覆盖 cc-haha 分支（计划 `docs/plan-relay-next28.md` §2 环 4）
- **上游**：环 1（`docs/relay/stage-1-inventory.md`）→ 环 2（`docs/relay/stage-2-inventory.md`）→ 环 3（`docs/relay/stage-3-inventory.md`）
- **本环写集**：`docs/relay/stage-4-inventory.md`（本文件）· `docs/relay/stage-4-c30-inventory.md`（归档副本）· `docs/relay/c32-stage4-append.json` · `docs/relay/c32-stage4-done.json`
- **本环零代码改动**：只做 **C30 四产物归档双核 + 两套自测复核 + 台账两笔 + 放锁**；产品码、`tools/**`、`relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1` 一个字节都未改
- **本环未 dispatch 子会话**：写集内只有文档与台账 patch，无代码改动

---

## 一、结论摘要

1. **C30 四份同名产物已全部归档并双核**：四份副本的 `git hash-object` 与 `HEAD:docs/relay/stage-N-inventory.md` 的 blob **逐字相等**；stage-4 在覆盖 `stage-4-inventory.md` **之前**先复制（`Copy-Item` 后两份内容同源），sha256 = `554E426FBD17F12098C0010AEC61E84D58ECC0CA57F1CB971F2189422FEC13A3`（见 §二）。
2. **本环复跑两套自测，与环 3 逐字一致**：`relay-capture-encoding-selftest.ps1` **PASS 80 / FAIL 0**（H1–H6 全绿）；`relay-capture-encoding-selftest.cjs` **PASS 54 / FAIL 0**（E9 全绿，`=== 全部通过`）。
3. **台账两笔（只经闸门）**：先 `append_stage` 写入环 4；再 `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` 收终态（sha 回显见 §五）。
4. **放锁并停止**：`relay-lock.ps1 -Action release -SessionId 4edbbf80-…`；**不起第 5 环**，**不写** `docs/relay/next-relay-prompt.txt`，`max_stages` 保持 4 不加长。
5. **不做的事**：无 git 写（commit / push / tag / stash / checkout 全未执行）；无产品码改动；零新增依赖；MCP 恒 **27**（环 3 实测）；不跑全量 L1（基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**）；`9223` 全程未碰。
6. **5 个链前遗留 untracked**（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）未提交、未删除、未修改；`C:/Temp/c32-*` 与既有 `c27-*`~`c31-*` 证据一律未删。
7. **交人工**：git commit + push（**禁 `git add -A`**）· 活台账 move 腾位 · README 目录行 + `## 5.181` + §8「当前状态（… · C32）」· `task.md` 第一百七十六阶段（见 §六）。

---

## 二、C30 同名产物归档（四份齐备 · sha256 + git blob 双核）

| 环 | 归档副本 | sha256（副本） | git blob（副本） | git blob（HEAD 原件） | 相等 |
|---|---|---|---|---|---|
| 1 | `docs/relay/stage-1-c30-inventory.md` | `DD27771AF40472B910972C57AC449A7682FFF3527B0BAAB622B2BCFACF944F77` | `5d3ac4ba7a1d9194c19e00798c86186566055360` | `5d3ac4ba7a1d9194c19e00798c86186566055360` | 相等 |
| 2 | `docs/relay/stage-2-c30-inventory.md` | `52ACEA2BE0405B5E6DE54BCF683BEEC235EA076CC54C20E89EDBC4E1F4424622` | `8d83bc0f69fdeaa247ed69a5df69de5a04e71e3f` | `8d83bc0f69fdeaa247ed69a5df69de5a04e71e3f` | 相等 |
| 3 | `docs/relay/stage-3-c30-inventory.md` | `99EB95080215AD96E24ECE1F7086FEC77186AC06D10A23E87C1921E50D83560F` | `5cf2f69e805b5f05328e05936a29f32215d5add4` | `5cf2f69e805b5f05328e05936a29f32215d5add4` | 相等 |
| 4 | `docs/relay/stage-4-c30-inventory.md` | `554E426FBD17F12098C0010AEC61E84D58ECC0CA57F1CB971F2189422FEC13A3` | `d9b7912ccae8bb9853117402dd35b4041a193c57` | `d9b7912ccae8bb9853117402dd35b4041a193c57` | 相等 |

**环 4 归档时序**：`Copy-Item docs/relay/stage-4-inventory.md → docs/relay/stage-4-c30-inventory.md` → `git hash-object` 副本 = `git rev-parse HEAD:docs/relay/stage-4-inventory.md` 逐字相等 ⇒ 副本就是 HEAD 上的 C30 原件本身；随后才覆盖 `stage-4-inventory.md` 为本文件。
**四份原件未被删除**：现行 `stage-{1,2,3,4}-inventory.md` 中 1–3 为 C32 版本、4 为本文件；C30 内容由四份 `-c30-` 副本承载。

---

## 三、环 1–3 证据指针（不重复正文）

- **环 1** `docs/relay/stage-1-inventory.md`：覆盖矩阵证明既有 dry-run 只走 `-Runtime claude-code`；cc-haha 分支面映射为可判定断言；环境不可控路径（`source=env` / `source=install_root` / `WARN cc_haha_cli_not_found` / 真 sidecar 端到端 / `-AdoptLock`）如实裁定不测；夹具策略固定于 `C:/Temp/c32-stage2-selftest`。
- **环 2** `docs/relay/stage-2-inventory.md`：`H1–H6` 组 +27 条（53/0 → 80/0），`E9` 组 +7 条（47/0 → 54/0）；既有 A–G 与 E1–E8 断言语义未动；两文件字节纪律保持（ps1 34726 bytes、cjs 19718 bytes，BOM=false、CR=0）。
- **环 3** `docs/relay/stage-3-inventory.md`：新组正例真绿、H5 负例 exit 2 且逐字字面量；夹具卫生（`CC_HAHA_CLI` / `CLAUDE_CONFIG_DIR` 还原、夹具根仅预期条目）；门禁全绿——`ps-decode-selftest` 35/0 · `.ps1` 80/0 · `.cjs` 54/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` 162/0 · `regress-diff-selftest` 185/0 · `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 27 · 8898/9223 listeners=0。
- 环 3 的诚实口径：无自测外的独立负例转录，证据为 H5 断言级绿跑；H 组只覆盖环 1 判为「测」的路径。

---

## 四、本环实测（2026-12-05 亲跑）

| 项 | 结果 |
|---|---|
| 开工台账 | `status=running` · `current_stage=4` · `max_stages=4` · `stages=1:done,2:done,3:done` · sha256 `EB123E625D0D3565208D59A0ECF50CA6D49E8606082F24C228E5F882D584AC39` |
| 链锁 | `LOCK_STATE state=LIVE holder=4edbbf80-… stage=1` → `LOCK_RENEWED holder=4edbbf80-… ttl_s=1800 ttl_source=recorded` |
| `relay-capture-encoding-selftest.ps1` | **PASS 80 / FAIL 0**（H1–H6 全部 PASS） |
| `relay-capture-encoding-selftest.cjs` | **PASS 54 / FAIL 0** · `=== 全部通过` |
| C30 归档双核 | 四份副本 sha256 如上；`git hash-object` × 4 与 `HEAD:` 原件逐一相等 |
| 工作树 | `git status --porcelain --untracked-files=all` 仅本链预期文件（见 §六）与 5 个链前遗留 untracked |

本环没有另行重跑 typecheck / build / 其余门禁：环 3 已在本链内逐条亲跑并全绿，本环未改任何代码或门禁输入，`tools/**` 两文件未动，故沿用环 3 数字；未跑全量 L1 ⇒ 基线沿用 3202/0/4。

---

## 五、台账两笔与终态

- **第一笔** `docs/relay/c32-stage4-append.json`：`append_stage` 环 4（`session_id=4edbbf80-…`，`artifact=docs/relay/stage-4-inventory.md`）。
  - 提交回显：`LEDGER_COMMITED before=EB123E625D0D3565208D59A0ECF50CA6D49E8606082F24C228E5F882D584AC39 after=C28D57D17DC2D8A3964A1C5FF590481F4A9EEA35ADA36C2D34FA775617E4FDF3 stages=3->4 current_stage=4->4`。
- **第二笔** `docs/relay/c32-stage4-done.json`：`stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`。
  - 提交回显：`LEDGER_COMMITED before=C28D57D17DC2D8A3964A1C5FF590481F4A9EEA35ADA36C2D34FA775617E4FDF3 after=23B4B01EDBF9730A4A3493869B40FB4DB62C321BB68E6BA61181622F88712829 stages=4->4 sessions=3->4 current_stage=4->5`；闸门回显 `LEDGER_SESSION_REGISTERED session=4edbbf80-… stage=4 source=stage_field` 与 `LEDGER_NEXT_SESSION_CLEARED before=4edbbf80-… after=(empty)`。
- **终态（回读核对）**：`sha256=23B4B01E… status=done current_stage=5 max_stages=4 stages=4 sessions=4` · `stages=1:done,2:done,3:done,4:done all_done=true open_stages=0`。
- **放锁**：`LOCK_RELEASED holder=4edbbf80-8359-416e-bcf2-b683fb15699b`。
- **不起下一环**：无第 5 环；`docs/relay/next-relay-prompt.txt` 本环不写、不覆盖。

---

## 六、人工后续项（链在此停下等人）

1. **git commit + push**（人工执行，**禁 `git add -A`**）。本链预期改动：
   - `M tools/relay-capture-encoding-selftest.ps1`
   - `M tools/relay-capture-encoding-selftest.cjs`
   - `M docs/relay/stage-1-inventory.md` · `M docs/relay/stage-2-inventory.md` · `M docs/relay/stage-3-inventory.md` · `M docs/relay/stage-4-inventory.md`
   - `?? docs/plan-relay-next28.md` · `?? docs/relay.json` · `?? docs/relay/c32-stage{1,2,3,4}-{append,done}.json` · `?? docs/relay/stage-{1,2,3,4}-c30-inventory.md`
   - 5 个链前遗留 untracked 不属于本链，按既有约定不提交也不删除。
2. **活台账 move 腾位**：`docs/relay.json` 在下一链起链前必须移走（否则 `start-relay.ps1` exit 3）。
3. **README**：目录行 + `## 5.181` + §8「当前状态（… · C32）」。
4. **`task.md`**：第一百七十六阶段。
5. `C:/Temp/c32-*` 证据与四份 `-c30-` 归档保留，不删。

---

## 七、QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

---

## 八、下一步

链收终态 `done`：C32 四环全部完成，C30 四产物归档双核通过，台账两笔经闸门提交，锁已释放。**不再起环**；等人执行 §六 的 commit/push、台账 move、README 与 `task.md` 收尾。