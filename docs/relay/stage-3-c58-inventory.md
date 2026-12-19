# C58 · 环 3 产物 · 缺陷 ② 治本：跑批器 preflight 端口归属 fail-closed + abort summary

> 链 `relay-chain-20261219-191034`（tag `1219-1910`）· 环 `relay-03of04` · 会话 `eb581dc7-8571-419b-8ab7-4400b7c16316`
> 写集（实际改动）：`tools/run-gui-suites.cjs` · `tools/fixture-guard.cjs` · `tools/run-gui-suites-selftest.cjs` · 本产物。
> 控制器不直接改产品码：产品改动由 worker 子会话执行，控制器复核 diff + 独立重跑两套自测。
> 依据：`docs/plan-relay-c58.md` §4 Y3 · `docs/relay/stage-1-c58-inventory.md` §3.2 / §3.3。

---

## 1. 结论摘要（Y3 判据）

| 判据 | 结果 | 证据 |
|---|---|---|
| Y3-1 异主占端口 ⇒ fail-closed + abort summary | **成立（E2E 已验证）** | T17④ 诱饵 node 进程占 8908→8898：exit=2、`gui-summary.txt` 存在且含 `ABORT` + 诱饵 pid/命令行、无 `^(\S+): PASS=` 行、`gui-run-abort.json` 仍写并带 name/commandLine、诱饵进程存活未被杀 |
| Y3-2 正常路径口径不变 | **成立（源码零改 + 既有 E2E 过）** | 正常 summary 生成逻辑/退出码逐字未改；T14/T15/T19 E2E 全 PASS；正常全菜单由环 4 全量 L1 取样 |
| Y3-3 三态 unknown ⇒ fail-closed；预算充裕 | **成立（注入验证）** | fixture-guard ⑫：unknown ⇒ state=failed/action=aborted、started/killed 均为空、previousState=unknown；`FIXTURE_START_TIMEOUT_MS` 60000→120000（≥90000）；C58② 同口径注入验证 |
| Y3-4 自测全 PASS + 新基线登记 | **成立（已验证）** | `fixture-guard --selftest` **66/0**（52→66，+14）；`run-gui-suites-selftest` **219/0**（199→219，+20）；不新增 L1 套件 |
| Y3-5 门禁四表 | **交环 4** | 环 4 统一跑 guard / capture.cjs / capture.ps1 / ps-decode / wiring；`docs/relay/*.ps1` 本环零改动 |

---

## 2. 改动清单

### 2.1 `tools/fixture-guard.cjs`
- `FIXTURE_START_TIMEOUT_MS`：**60000 → 120000**（注释写明 C53 实测夹具就绪至 66 s 上沿 + C54 netstat 探测史）；并加入 `module.exports`。
- 三态属主预检接入默认路径：`defaultDeps` 增 `detectOwner: detectPortOwner` 且 `findOwner: null`；`ensureFixture` 先建 `base`，若注入的 `findOwner` 是函数则走旧兼容路径（既有 ①–⑪ 自测零改动），否则调 `detectOwner`：
  - `status='unknown'`（及任何非 found/none 取值）⇒ 立即 `state='failed'`、`action='aborted'`、`ownerState:'unknown'`、`previousState:'unknown'`，reason 点名端口 + 探测失败原因，**不起夹具、不杀进程**；
  - `status='found'` ⇒ `owner=d.owner`；`status='none'` ⇒ `owner=null`（按 missing 处置）。
- `buildAbortPayload`：条目增 additive 字段 `name` / `commandLine`（缺省空串），既有字段与 `previousState` 省略语义不变。
- `runSelftest()` 新增组 **⑫**（14 条）：unknown 三态 fail-closed（state/action/reason/previousState/不 start/不 kill）、none 按 missing 起、found fresh 不动、超时常量=120000≥90000、`defaultDeps` 接线 `detectOwner: detectPortOwner`、abort payload 含 name/commandLine。

### 2.2 `tools/run-gui-suites.cjs`
- 新增并导出纯函数 `buildAbortSummary({roundId, startedAt, reason, fixtures})`：首行 `=== RUN: aborted ===`，其余详情行**全部缩进**（`  === ABORT: preflight fail-closed ===` / round_id / started_at / reason / 逐端口 port·state·action·pid·name·creationDate + `commandLine:` + `reason:` + `previousState:`），不产生任何 `^(\S+): PASS=` 形态行（`tools/regress-diff.cjs:233` 解析正则不受污染）。
- preflight 失败分支：在 `reclaimOwnFixtures` + `process.exit(2)` **之前**经 `buildAbortSummary` 写 `path.join(dirs.runDir, 'gui-summary.txt')`（try/catch）；`gui-run-abort.json` 写入与退出码 2 不变；更新过期注释/提示文案（不再声称「不产出 gui-summary.txt」）。
- `waitBridgeFile(bridgeFile, 60000)` 两处（夹具实例 isolatedProfile；REAL 族）→ **90000 ms**（仅等待上限，覆盖 66 s 实测上沿）；`waitForCdpTarget` 90000 不变。正常跑批路径零逻辑改动。

### 2.3 `tools/run-gui-suites-selftest.cjs`
- T17 ② 断言文案更新为新契约（正常 summary 仍位于 preflight 之后；abort 分支自写 ABORT-only summary），条件不变。
- T17 ④ 按新契约改/增：`gui-summary.txt` 存在、含 ABORT 标记、含诱饵 pid 与 `decoy-not-a-fixture` 命令行、无 `^(\S+): PASS=` 行；`gui-run-abort.json` 带 `name`/`commandLine`；exit 2 与「诱饵存活」保留（+4 条净增）。
- 文件尾新增组 **`C58② 跑批器 preflight 端口归属 fail-closed + abort summary`**（16 条）：纯函数形态/缩进/正则安全/缺字段不抛；源码级 abort 写 summary 先于 exit 2、三态接线、超时常量、两处桥接预算；行为级注入 unknown ⇒ failed/aborted 且不 start 不 kill。

---

## 3. 验证证据（控制器独立复跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 夹具世代自测 | `node tools/fixture-guard.cjs --selftest` | **PASS 66 / FAIL 0**（旧 52/0，+14），RC=0 |
| 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（旧 199/0，+20），RC=0；T17④ 端到端实跑（诱饵占 8898），无 SKIP |
| diff 边界 | `git diff --stat -- <写集三件>` | 仅 3 件：fixture-guard +157、run-gui-suites +59、selftest +230（共 +427/−19） |
| 工作区 | `git status --porcelain --untracked-files=all` | 相对链前仅新增 3 件写集内改动；`docs/relay/*.ps1`、门禁脚本、`mcp-bridge.ts` 零改动 |

### 新基线登记（逐条理由）
- `fixture-guard`：**52/0 → 66/0**（+14，组 ⑫）。理由：缺陷 ② 的治本需机器化防回退——三态 `unknown` 必须 fail-closed 不 start 不 kill、`none`/`found` 口径不退化、超时预算 ≥ 90 s、默认依赖接线 detectOwner、abort payload 增属主身份字段。
- `run-gui-suites-selftest`：**199/0 → 219/0**（+20 = T17④ 净 +4 + 新组 C58② +16）。理由：旧 T17④ 编码的「abort 不写 summary」被新契约取代（abort 必须留 ABORT-only summary + 属主信息且不污染差分器正则）；新组覆盖纯函数、源码级接线顺序、行为级 unknown 注入。
- 既有 L1 套件零新增；`run-gui-suites.cjs` 纯函数导出只增不减。

---

## 4. 已证实 / 推断 / 未验证（交环 4）

- **已验证**：§3 全部；T17④ E2E 覆盖 Y3-1/Y3-3；正常 summary 生成与退出码逻辑零改动。
- **推断**：真实 8897/8898 异主占位时同一 abort 分支生效（T17④ 用 8898 诱饵实证，属主探测三态由同一 `detectPortOwner` 提供）。
- **未验证（交环 4）**：全量 L1（含正常路径与 phase3m/phase3p 等夹具族真跑）、门禁四表、typecheck/build、MCP 27、链尾取样。

---

## 5. 红线自证

零 git 写 · 零文件删除 · 零新增依赖 · `electron/main/mcp-bridge.ts` 未改（MCP 工具恒 27）· 门禁脚本/阈值/白名单未改 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 未改 · 探针/临时目录只写 `C:/Temp` · 链内未提问、未改计划文。

---

## 6. 交环 4

按 `docs/relay/stage-1-c58-inventory.md` §4 与 `docs/plan-relay-c58.md` §4 Y4：跑门禁四表（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）、装置族（fixture-guard 66/0 · run-gui-suites-selftest 219/0 · regress-diff 185/0）、全量 L1（112 套 / 3514 / SKIP 5，非额度型红=0）、`pnpm typecheck` + `pnpm build`、MCP 27、链尾取样并入账。
