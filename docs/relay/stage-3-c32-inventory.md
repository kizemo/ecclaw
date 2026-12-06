# C32 · 环 3 实测对拍（cc-haha 干跑组 + 门禁全绿）

> 链 `relay-chain-20261205-230245` · 环 3 / 4 · 计划 `docs/plan-relay-next28.md` · tag `[1205-2302]`
> 会话 `6149894b-f63e-4c9a-a190-c24605c7bbbd` · 本环不做 git 写、不改产品码、零新增依赖。
> C30 同名产物已先复制为 `docs/relay/stage-3-c30-inventory.md`（复制不删原件；两份 sha256 均为
> `99EB95080215AD96E24ECE1F7086FEC77186AC06D10A23E87C1921E50D83560F`）。

## 0. 开工校验（本环亲核）

| 项 | 实测 |
|---|---|
| 台账 `docs/relay.json` | `status=running` · `current_stage=3` · `max_stages=4` · 开工 `stages=2`（环 1/2 done） |
| 台账 sha256（开工） | `EC1763C734891AA02222A6A25DCA2194FFA718C34914351D75B60282E29072D6` |
| 链锁 | `LOCK_RENEWED holder=6149894b-… ttl_s=1800`（本环持有并续心跳） |
| 基线 | 环 2 交付 `.ps1` 80/0 · `.cjs` 54/0 |

## 1. 正例：新组（H1–H6 / E9）真绿

| 命令 | 结果 |
|---|---|
| `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | **PASS 80 / FAIL 0** |
| `node tools/relay-capture-encoding-selftest.cjs` | **PASS 54 / FAIL 0** · `=== 全部通过` |

H 组 27 条与 E9 组 7 条全部 PASS，覆盖：

- **H1** 夹具命中：`SPAWN_CC_HAHA_CLI` 四字段逐字（exe / `prefix=cli --app-root <appRoot>` /
  config_dir / `source=claude-haha.cmd`）、`SPAWN_RUNTIME runtime=cc-haha`、`SPAWN_EXECUTE=false`、
  工作区递归为空、零 `SPAWN_LOCK*`、零 `RELAY_SPAWN_OK`、exit 0。
- **H2** 命令形状：夹具 sidecar + `cli --app-root` 前缀在全部 Claude 旗标之前；旗标顺序
  output-format < session-id < add-dir < permission-mode < allowedTools < settings；`-p <prompt>` 末位且只出现一次。
- **H3** session id 来源三路：`source=prompt` / `source=parameter` / `source=ledger`。
- **H4** 假 sidecar `-Execute`：exit 0 + `RELAY_SPAWN_OK`；`CONFIG_DIR` 逐字透传；真实 argv 前缀与末位 prompt
  对拍；父进程 `CLAUDE_CONFIG_DIR` 不被污染；未传 `-AdoptLock` 时不取链锁。
- **H5** 负例真红（见 §2）。
- **H6** 夹具卫生（见 §3）。

E9 只增的七条源码不变量（组存在性 / `CC_HAHA_CLI` 夹具 / 机读行 / 三源解析 / `source=claude-haha.cmd` /
前缀与 prompt 末位 / 干跑早停）全部 PASS，既有 A–G 与 E1–E8 断言语义未动。

## 2. 负例：H5 三条真红（exit 2 + 逐字字面量）

自测内 H5 组逐条断言「**退出码 2** 且输出含**精确字面量**」，本轮全部 PASS：

| 负例 | 断言字面量 | 结果 |
|---|---|---|
| 缺 prompt 文件 | `FAIL reason=prompt_file_missing path=…` | PASS（exit=2） |
| 60001 字符 prompt | `FAIL reason=prompt_too_large chars=60001 limit=60000` | PASS（exit=2） |
| 非 UUID session id | `FAIL reason=session_id_not_uuid value=not-a-uuid` | PASS（exit=2） |

口径说明：本环没有在自测之外另做一次独立负例转录（该尝试的子进程无输出并挂住，已终止，未产生证据）；
上面报的是 H5 断言与其绿跑结果，属「断言级证据」，不冒充实跑转录。

## 3. 夹具卫生与本环亲核

| 项 | 实测 |
|---|---|
| 父进程 `CC_HAHA_CLI` | 空串（与测试前一致；每例 `finally` 还原） |
| 父进程 `CLAUDE_CONFIG_DIR` | `E:\Users\Duanyi\.claude`（前后相同，夹具未污染） |
| 夹具根 `C:/Temp/c32-stage2-selftest` | 仅 13 个预期条目（`bin` `config` `app-root` `claude-haha.cmd` `fake-sidecar.cs` `prompt-selftest.txt` `prompt-large.txt` 与 6 个 `ws-*`），无游离产物 |
| `tools/relay-capture-encoding-selftest.ps1` | 34726 bytes · BOM=false · CR=0 |
| `tools/relay-capture-encoding-selftest.cjs` | 19718 bytes · BOM=false · CR=0 |

## 4. 门禁全绿（本轮逐条亲跑）

| 门禁 | 结果 |
|---|---|
| `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0** |
| `tools/relay-capture-encoding-selftest.ps1` | **PASS 80 / FAIL 0** |
| `node tools/relay-capture-encoding-selftest.cjs` | **PASS 54 / FAIL 0** |
| `node tools/fixture-guard.cjs --selftest` | **PASS 52 / FAIL 0** |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 162 / FAIL 0** |
| `node tools/regress-diff-selftest.cjs` | **PASS 185 / FAIL 0** |
| `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** |
| `pnpm typecheck` | **RC0** |
| `pnpm build` | **RC0**（main 154ms / preload 23ms / renderer 288ms） |
| MCP 运行时工具数（`resources/mcp/host-server.mjs` 的 `ecclaw_*` 去重） | **27** |
| 端口 8898 / 9223 listeners | **0** |

未跑全量 L1 ⇒ 基线沿用 **3202 PASS / 0 FAIL / 4 SKIP（107 套）**。

## 5. 工作树与红线核对

`git status --porcelain --untracked-files=all` 中本链产生的改动仅：

- `M tools/relay-capture-encoding-selftest.ps1`、`M tools/relay-capture-encoding-selftest.cjs`（环 2 写集）；
- `M docs/relay/stage-{1,2}-inventory.md`（环 1/2 产物，覆盖 C30 同名件）；
- `?? docs/relay/stage-3-c30-inventory.md`、`?? docs/relay/c32-stage{1,2}-*.json`、`?? docs/relay.json`、`?? docs/plan-relay-next28.md`。

5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` ·
`resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**未提交也未删除**；产品码零改动。

- 未改 `relay-spawn.ps1` / `relay-lock.ps1` / `relay-ledger.ps1` / `start-relay.ps1`。
- 未真起第二条链、未占真锁（只续本环心跳）、9223 全程未碰、未杀任何第三方进程。
- 无 git 写（commit / push / tag / stash / checkout 全未执行）。
- 台账只经闸门：`append_stage` 一笔 `EC1763C7… → 06757314…`（`stages 2→3`）。

## 6. 诚实清单

- 本环没有独立于自测的负例转录；证据为 H5 的断言级绿跑（已如实标注）。
- H 组只覆盖环 1 判为「测」的路径；`source=env`、`source=install_root`、`WARN cc_haha_cli_not_found`、
  真 sidecar 端到端、`-AdoptLock` 仍按环 1 裁定登记为「不测」，本环未伪造断言。
- 未跑全量 L1；未做 git 写；未起链；未取锁以外动作；未新增依赖。

## 7. QUOTA RULING（逐字保留，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 8. 下一步（环 4 指针）

环 4 做收尾交接：收官总账 `stage-4-inventory.md`；先复制归档 C30 四份同名产物为
`stage-{1,2,3,4}-c30-inventory.md`（copy 不删，sha256 / `git hash-object` 双核）；台账两笔
（先 `append_stage`，再 `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`），
然后放锁、停止，**不得起第 5 环**。门禁复跑沿用本轮数字。