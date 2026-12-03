# Stage 2 · C18 实施产物（夹具入仓 + 世代清单 + 跑批 preflight）

- 链：`relay-chain-20261203-000613`，链标 `[1203-0006]`
- 本环：`relay-02of04`，stage 2，`session_id = 65bdd6c2-664f-49a7-b28d-b913a8e93b54`
- 产物：`docs/relay/stage-2-inventory.md`（C17 同名历史副本已归档为 `docs/relay/stage-2-c17-inventory.md`）
- 上游裁定：`docs/relay/stage-1-inventory.md`（本环**逐条落地，不做二次设计**）

---

## 0. 本环写集（恰好 5 个文件，全在 tools/）

| # | 路径 | 动作 |
|---|------|------|
| 1 | `tools/fixture-guard.cjs` | **新建**（夹具生命周期管理工具 + 世代清单 + `--selftest`） |
| 2 | `tools/fixtures/fixture-writer.cjs` | **新建**（8897 写端夹具，Temp 逐字副本） |
| 3 | `tools/fixtures/fixture-server.cjs` | **新建**（8898 服务端夹具，Temp 逐字副本） |
| 4 | `tools/run-gui-suites.cjs` | **改**（仅接入 preflight 钩子；CLI 向后兼容，参数零变化） |
| 5 | `tools/run-gui-suites-selftest.cjs` | **改**（**只增不改**：既有 87 条断言逐字保留，新增 T17 组 23 条） |

`git status --porcelain --untracked-files=all` 实测本环写集与上表**完全一致**（`M tools/run-gui-suites.cjs`、`M tools/run-gui-suites-selftest.cjs`、`?? tools/fixture-guard.cjs`、`?? tools/fixtures/fixture-writer.cjs`、`?? tools/fixtures/fixture-server.cjs`）。上表无 `electron/**`、`src/**`、`resources/**`、`tools/suites/**`、`tools/lib/**`、`tools/regress-diff*.cjs`、`docs/relay/*.ps1`、`package.json`、`AGENTS.md`、`CLAUDE.md` 任何一项。

**本环零 git 写操作**（commit/push/tag/stash/checkout 全属人工验收点；无 `git add -A`）。

---

## 1. 夹具入仓（stage 1 §5.1 / §5.4 落地）

仓内副本由 `C:/Temp/ecclaw-verify/` 的 Temp 脚本**逐字复制**而来，sha256 与 Temp **完全一致**：

| 端口 | 仓内路径 | sha256（与 Temp 一致） | Temp 源 |
|------|----------|------------------------|---------|
| 8897 | `tools/fixtures/fixture-writer.cjs` | `ab8c3d76…bf55e` | `C:/Temp/ecclaw-verify/fixture-writer.cjs` |
| 8898 | `tools/fixtures/fixture-server.cjs` | `c4655761…50ce26` | `C:/Temp/ecclaw-verify/fixture-server.cjs` |

**规则落地**：**仓内副本是被启动的那一份**；Temp 副本是派生物。两侧哈希漂移**只提示、绝不判红**（记入世代清单 `drift` 字段与控制台提示）。

实测：`status` 首次输出 `drift=false`（仓内/Temp 哈希一致）。

---

## 2. 世代判据（stage 1 §3 落地）

| 判据 | 裁定 | 实现位置 |
|------|------|----------|
| fresh | 属主 `Win32_Process.CreationDate ≥ 本轮起点 − 2 s` | `classifyOwnerState()` |
| stale | 命令行匹配夹具 basename，但 `CreationDate` 早于本轮起点 | 同上 |
| missing | 端口无监听属主 | 同上 |
| foreign | 属主进程名非 `node.exe`，或命令行不匹配 basename | 同上 |
| **端口有应答** | **明确拒绝作为存活判据** | 工具链全程不使用 HTTP 应答判定世代 |
| 本轮起点 | 跑批器进程启动时刻（`roundStartedAt`） | runner 传入 |
| CreationDate 精度 | WMI 秒级 ⇒ 2 s 容差 | `parseCreationMs()` |

取数实现：`findPortOwnerDetail(port)` → `powershell.exe`（PS5.1）跑 `Get-NetTCPConnection -LocalPort … -State Listen` + `Get-CimInstance Win32_Process`，输出 `pid|name|creationDate|commandLine`；`CreationDate` 用 `ToString('yyyy-MM-ddTHH:mm:ss.fffzzz')` 输出**带时区 ISO**，规避 PS 7 位小数解析坑。

**CreationDate 取不到 ⇒ 判 foreign ⇒ fail-closed**（不猜、不放过）。

---

## 3. 杀进程边界（stage 1 §4 落地）

- 只杀「**进程名 = node.exe**」**且**「**命令行含夹具脚本 basename**」的端口属主；
- **kill 前二次确认**（重新读属主并比对 pid + 命令行）；
- 杀用 `taskkill /PID <pid> /F`，**不杀进程树**；
- 杀后**等端口释放 15 s / 500 ms 轮询**，未释放 ⇒ fail-closed；
- **禁按端口裸杀**；**禁 `precleanPort` 用于 8897/8898**（`precleanPort` 只对 `ISOLATED_CDP_PORT` / `REAL_CDP_PORT` 使用，见第 6 节源码顺序证据）；
- **foreign 一律不杀**，只告警并拒绝开跑。

实测（陈旧路径）：旧属主 `742796` / `750084` 被**精确终止**，新属主 `760372` / `762080` 上位；foreign 诱饵进程在端到端用例中**存活未被杀**（见第 7 节）。

---

## 4. 动作矩阵（stage 1 §6 六形态，全部实现 + 自测覆盖）

| 形态 | 动作 | 实现 |
|------|------|------|
| missing | 启动夹具 | `startFixture()` |
| fresh | 不动 | `ensureFixture()` 直接返回 |
| stale | 精确重起（杀匹配属主 → 等端口释放 → 起新的） | `ensureFixture()` → `restartFixture()` |
| foreign（异主占用） | **不杀** + 显著告警 + **拒绝开跑** | `preflight()` 判 `foreign` ⇒ abort |
| 启动失败 | fail-closed | `startFixture()` 失败 ⇒ abort |
| 自己起的实例撞 EADDRINUSE（静默死） | **必须检出** | `startFixture()` 取**实际属主 pid** 与期望 pid 比对，不一致即判失败 |

CLI：`status` / `ensure` / `restart` / `--selftest`。退出码：`0` = 正常；`2` = fail-closed；`3` = 用法错误。

---

## 5. 世代清单 `ECCLAW_LOG_DIR/fixture-generation.json`

**独立文件，永不进 `gui-summary.txt`，且不命中差分器正则 `^(\S+): PASS=`。**

- 顶层：`generationId` / `roundId` / `roundStartedAt` / `checkedAt` / `logDir` / `fixtures[]` / `verdict`
- 每个夹具：`port` / `scriptPath` / `scriptSha256` / `pid` / `name` / `creationDate` / `startedAt` / `state` / `action` / `repoCopySha256` / `tempCopySha256` / `drift`

实测样本（真实 `ensure` 首次）：

```
port=8897 state=fresh action=started pid=742796 creationDate=2026-12-03T00:28:52.176+08:00
port=8898 state=fresh action=started pid=750084
```

实测样本（陈旧路径，第二次 `ensure`）：

```
port=8897 action=restarted pid=760372
port=8898 action=restarted pid=762080
```

---

## 6. preflight 接入点与源码顺序证据

**落点顺序**（stage 1 §7 裁定）：`ensureLogDir` 之后 → `acquireRunnerLock()` 之后 → **套件筛选之后**。

- 需要夹具的端口集合由 `detectFixturePorts(suiteFiles)` 派生：扫描**被选中套件的源码**里的 `(?:127\.0\.0\.1|localhost):8897|8898` 字面量；
- **当选中套件一个都不需要夹具 ⇒ 整块跳过**（实测 phase130 源 ⇒ `[]`）；
- 失败 ⇒ 打印 `!!` 行 + 写 `ECCLAW_LOG_DIR/gui-run-abort.json`（`{round_id, started_at, reason, fixtures[]}`）+ `process.exit(2)`，**不写 `gui-summary.txt`**；**既有的 `gui-summary.txt` 既不删也不覆盖**。

源码级顺序断言（T17 组，实测全绿）：

- `src.indexOf('fg.preflight(')` **>** `const selectedSuites`（套件筛选之后）
- 且 **>** `acquireRunnerLock()`（锁之后）
- 且 **<** `'gui-summary.txt'`（早于 summary 落盘）
- `precleanPort` 的调用点只涉及 `ISOLATED_CDP_PORT` / `REAL_CDP_PORT`，**绝不涉及 8897/8898**
- 含 `gui-run-abort.json` 与 `process.exit(2)`

---

## 7. fail-closed 口径：**与 C17 是两个不同的面**（重点澄清）

| 规则 | 面 | 退出码 | `gui-summary.txt` |
|------|----|--------|-------------------|
| C17「端口残留不改变退出码」 | **跑批内部**跑完后的端口残留问题 | 不影响退出码 | 正常写 |
| **C18 preflight 中止** | **开跑前**世代校验失败 | **exit 2** | **不写**（旧的不删不覆盖） |

C18 preflight 中止的轮次**不得喂给差分器**（没有 summary 可差分）；中止信息改由 `gui-run-abort.json` 承载。

**端到端 fail-closed 实测**（T17 第 4 组）：用 `decoy-not-a-fixture.cjs`（**非**夹具）占住 8898，跑 `node tools/run-gui-suites.cjs --only=real phase3p`（`ECCLAW_LOG_DIR` 指向临时目录）⇒

- 进程退出码 **rc = 2**
- 输出含 **`!!`** 行
- **未写** `gui-summary.txt`
- **写了** `gui-run-abort.json`，其中 `state = foreign`
- **诱饵进程仍存活**（foreign 从未被杀）

---

## 8. 向后兼容与回归证据（全部实测）

| 检查项 | 结果 |
|--------|------|
| `node tools/fixture-guard.cjs --selftest` | **PASS 38 / FAIL 0**（六形态矩阵 + 判定边界 + 杀边界 + 清单形态 + 空端口跳过） |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 110 / FAIL 0**（既有 87 条逐字保留 + 新增 T17 组 23 条） |
| `node tools/regress-diff-selftest.cjs` | **PASS 72 / FAIL 0**（差分器未受影响） |
| `node tools/run-gui-suites.cjs --list` | `SELF(13) / ISOLATED(6) / REAL(88)` —— 与改动前**逐字一致** |
| `pnpm typecheck` | 绿（tsc node + web 无错） |
| `pnpm build` | 绿（✓ built in 214ms） |
| MCP 工具数 `grep -c "name: 'ecclaw_" resources/mcp/host-server.mjs` | **27**（恒定未变） |
| 套件目录 `tools/suites/**` | **零改动** |
| 产品码 `electron/**`、`src/**`、`resources/**` | **零改动** |
| 新增依赖 | **零**（只用 node 内置 + `powershell.exe` + `taskkill`） |

**L1 基线**：工具侧零产品码改动 ⇒ **L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（C13 run191）**，本环未跑全量 L1（跑全量需 Stage 3 在沙箱内做定向重跑）。

---

## 9. 诚实记录（未做项 / 已知限制）

1. **8898 夹具当前未在跑**：T17 端到端自测按杀进程边界精确停掉了自家夹具与自家诱饵；8897 夹具**仍在跑**（pid `760372`，仓内副本起）。8898 空缺由 Stage 3 的 preflight 自动补起。
2. **T17 端到端在 8898 被第三方占用时会 SKIP**（第三方案主则跳过并打印 SKIP），不是绿——该情形已由 8897/8898 双端口的实际 foreign 复现覆盖。
3. **Stage 1 §4.4 的受控 A/B 缺口仍在**：C17 `agent-guard` 2/5 → 7/0 的改善从未做过受控 A/B（旧夹具先被杀才复跑），且 `tools/suites/agent-guard-e2e.cjs:174-177` 的断言对旧计数鲁棒 ⇒ 归因**只到相关性**。**Stage 3 必须补受控 A/B**，本环未做。
4. **未跑全量 L1 回归**（理由见第 8 节）。
5. **零 git 写操作**：本环改动全部留在工作区，等人工验收点统一 commit。
6. 夹具**默认留在位**（Stage 1 §5.5 裁定），本环不做「跑完自动回收」，8897 的 pid `760372` 即为在位证据。

---

## 10. 交接给 Stage 3（实测对拍）

Stage 3 必交付：

1. **受控 A/B**（补 Stage 1 §4.4 缺口）：同一套件在「陈旧夹具」与「新鲜夹具」两种世代下的对照，断言必须**对旧计数敏感**（不能复用 `agent-guard-e2e.cjs:174-177` 的鲁棒断言）。
2. **正例**：新鲜夹具下 `preflight` 判 `fresh` → 不动 → 跑批正常。
3. **7.1 复现负例**：复现 C17 §7.1 陈旧夹具假红，并确认本环 preflight **提前拦下**（exit 2）而不是让假红进 summary。
4. **守卫负例**：foreign 异主占端口 ⇒ 不杀 + 告警 + 拒绝开跑。
5. **REAL 族定向重跑**：19 个依赖 8897/8898 的套件（8 个 8897 族 + 12 个 8898 族，`export-guard` 重叠）以 Stage 1 §2.3 的 file:line 清单为准定向重跑。
6. 跑 GUI 回归**必须沙箱化**（独立虚拟桌面 + `ECCLAW_SANDBOX=1`），**9223（用户自己的实例）零触碰**。
7. Stage 3 只写 `docs/relay/` 产物 + 跑批产物；**禁改产品码/套件、禁 git 写**。
