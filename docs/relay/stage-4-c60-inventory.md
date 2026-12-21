# stage 4 · C60 链 · 交叉复核、能力矩阵汇总与收尾（Y4，本链最后一环）

> 环：`relay-04of04` · 会话 `8267b78d-5397-4155-928f-7c4c22580176` · 链 `relay-chain-20261220-210040`（tag `1220-2100`）
> 台账校验：`docs/relay.json` `status=running` · `current_stage=4` == 本环 · `max_stages=4` ✅
> 计划文：`docs/plan-relay-c60.md` §4 Y4 · 交付物：本文件 + `docs/relay/c60-capability-survey.md`
> 写集：本文件 + `docs/relay/c60-capability-survey.md` + `C:\Temp\ecclaw-verify\*` 探针 + 台账 patch（经闸门）。**零产品代码改动** · 零 git 写 · 零文件删除 · 零新增依赖 · 达笔安装态只读不写。

---

## §0 结论摘要

1. **Y4 判据全部成立。**
   - 交叉抽查：七项能力各 ≥1 条一手证据逐项复测（见 §1），与环 1–3 台账一致；两处字符偏移/行号微差已订正（不改定性），详见 `c60-capability-survey.md` §2。
   - 汇总矩阵已产出：`docs/relay/c60-capability-survey.md`（七项 × 定性 × 一手证据 × 缺口 × 最小补位轮廓 × 优先级）。
   - 零产品代码改动；门禁四表旧断言全 PASS 且与基线等值；全量 L1 一轮 **112 套 / 3514 断言 / 3509 PASS / 0 FAIL / 5 SKIP**，与 C58/b3a202e 基线逐项等值；`pnpm typecheck` RC=0；`pnpm build` RC=0；宿主 MCP 工具数 **27**。
2. **终态口径**：本环为末环（`RELAY_STAGE=4 == max_stages=4`）⇒ 单笔 patch 写 `stage_done=4` + `bump_current_stage=true` + `set_status=done` + `next_session_id=""`；**不复制 prompt、不起下一环、不跑 supervisor**；`docs/relay/next-relay-prompt.txt` 不改（completion rule 句保留）；释放链锁。
3. **七项定性汇总**：① automation-scripts 引擎=**部分**（P2）· ② 密码库=**缺位**（P3）· ③ 内核-外壳通信协议=**部分**（P2）· ④ 侧栏 OCR+表格运行时=**部分**（表格 P2 / OCR P3）· ⑤ DuckDB+dbqs=**缺位**（P3）· ⑥ 邮件=**缺位**（P3）· ⑦ 迁移框架=**缺位**（P3）。无「未核实」项（七项均有至少一条 ecclaw 侧 + 达笔侧一手证据）。

---

## §1 交叉抽查记录（七项，每项 ≥1 条一手证据，环 4 亲自跑出）

探针：`C:/Temp/ecclaw-verify/c60-s4-crosscheck.cjs` → `c60-s4-crosscheck.out.txt`；新提取副本：`C:/Temp/ecclaw-verify/c60-s4/asar/`（从 `C:/Temp/dabi-3028/app.asar` 重提 6 成员）。

| # | 能力 | 复核锚点（实测结果） |
|---|---|---|
| ① | automation-scripts 引擎 | `sha256(web-article.json)=193e1922…` 复测一致；`new-main.js:2668` 含 `click`、`:3267` 含 `loadScriptsDetailed`（行级 true）；`@64842/@1897473/@1908827/@2810763` 窗口命中 true；ecclaw `platform-actions.ts:140` `runAutomationScript: unsupported(...)` true；反证 grep 仅命中 `platform-actions.ts` |
| ② | 密码库 | 新提取 `utility/process.js` 157,070 B sha256 `73105ccb…`、`preload/browser-passwords.js` 152,601 B sha `d1cfb17c…`、`browser-passwords.html` 2,398 B sha `a61166f1…`（全等环 1 台账）；`new-main.js:4005` 含 `setPasswordStore` true；`@2532692/@3197188` true；ecclaw `host-clear-data.ts:18` + `shared/clear-data.ts:36` 注释复现；反证 grep 0 文件 |
| ③ | 内核-外壳通信协议 | `new-main.js:2870` 含 `endpointFromRuntime`、`:2867` 含 `requestControl`、`:2456` 含 `registerGatewayIpc` 均 true；`@2177205/@1285993/@34608` true；ecclaw `gateway.ts:97`（43117）/`:158` `waitForHealth`、`host-bridge.ts:67/:487`、`mcp-bridge.ts:20/:59`、`index.ts:518/:521` 均 true；`gateway:status-changed` 于 `electron/` = 0；无 runtime.json/控制 token 标识符 |
| ④ | 侧栏 OCR+表格运行时 | `ocr-runtime/` 9 文件大小全等环 3；c60-s3 提取副本 sha256 复测全等（spreadsheet `2d12391a…` / exceljs `a64cd55a…` / tesseract `d49ea668…`）；`new-main.js:1248` 含 `recognizeText`、`@565602` `LSTM_ONLY`、`@65473` `ocrRuntimeDir` true；ecclaw `document-preview.ts:18/:39/:3279/:6450` true、`platform-actions.ts:141/:143/:148` null 桩 true；反证 grep 仅命中桩 |
| ⑤ | DuckDB+dbqs | `sha256(excel.duckdb_extension)=0e51d0c5…`、`sha256(dabiai-agentworkerd.exe)=5cf3ede0…`、`sha256(dbqs-mcp/gateway.cjs)=3e960a9b…` 复测一致；`new-main.js @70069` `dbqsMcpGateway`、`@4310759` `createMcpGateway` true；ecclaw 反证 grep 0 文件；依赖空集 |
| ⑥ | 邮件 | 新提取 `mail/worker.js` 2,406,788 B sha256 `6f97a019…`（全等环 1 台账）；`new-main.js:2852` 含 `registerMailIpc`、`:2914` 含 `MAIL_SERVICE_ID` true；`@2073681/@2222719` true；ecclaw 反证 grep 0 文件 |
| ⑦ | 迁移框架 | `new-main.js:2867` 含 `registerMigrationIpc`、`:4670` 含 `LegacySkillMigrator`、`:26` 含 `external_grant_migrations`、`:30/:33` 含 `migrateLegacyJsonStore` 均 true；`@2130624/@4094369` true；ecclaw 反证 grep `electron/ src/ resources/` 0 文件（`tools/lib/p3m-fixture.cjs` 仅注释）；`protocol.ts:99/:208`、`write-guard.ts:547` true |

**订正/备注**（均不改定性，详见 `c60-capability-survey.md` §2）：
- `@2195198 endpointFromRuntime` 关键词在 L2870 首现 `@2193860`、次现 `@2194850`（环 2 记法为函数体附近偏移）；行级锚点成立。
- `@122065 external_grant_migrations` 偏移是 `initializeGrantsDb` 函数起点，字符串首现 `@122885`（L26）；行级锚点成立。
- `browser-markdown.ts:141` 为 `renderTable` 注释行、L142 为函数声明；`shared/clear-data.ts:36` 为注释、L37 为字段。
- `C:/Temp/ecclaw-verify/asar/` 是旧构建副本（`mail/worker.js` 3,418,600 B，与前账不符）；环 4 以当前快照重新提取核对，环 1–3 台账 sha 全部成立。

---

## §2 门禁四表 / 装置族 / typecheck / build / MCP

| 表 | 命令 | 实测 | 与基线 |
|---|---|---|---|
| guard | `node tools/relay-chain-guard.cjs --selftest` | **PASS 46 / 46** | 等值 |
| capture (.cjs) | `node tools/relay-capture-encoding-selftest.cjs` | **PASS 237 / FAIL 0** | 等值 |
| capture (.ps1) | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | **PASS 215 / FAIL 0** | 等值（未与 L1 并发） |
| ps-decode | `node tools/ps-decode-selftest.cjs` | **PASS 35 / FAIL 0** | 等值 |
| wiring | `node tools/relay-wiring-check.cjs` | **`WIRING_CHECK action=ok checks=12`** | 等值 |
| fixture-guard | `node tools/fixture-guard.cjs --selftest` | **PASS 66 / FAIL 0** | 等值 |
| run-gui-suites-selftest | `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0** | 等值 |
| regress-diff | `node tools/regress-diff-selftest.cjs` | **PASS 185 / FAIL 0** | 等值 |
| typecheck | `pnpm -s run typecheck` | **RC=0**（日志 `C:/Temp/ecclaw-verify/c60-s4-typecheck.log`） | 等值 |
| build | `pnpm -s run build` | **RC=0**（日志 `c60-s4-build.log`） | 等值 |
| 宿主 MCP 工具数 | `resources/mcp/host-server.mjs` `name:` 计数 | **27** | 恒 27 |

---

## §3 全量 L1（一轮，跑批前置 8897/8898/9233 等 LISTEN=0 · electron=0）

- 命令：`node tools/run-gui-suites.cjs`（日志 `C:/Temp/ecclaw-verify/c60-s4-l1.log`）· **L1_RC=0**。
- 尾行（逐字）：`=== ALL: 3509 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`
- 结构判据（逐字）：`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===`
- 对照计划 §6 基线（112 套 · 3509 PASS · 0 FAIL · 5 SKIP · 断言总数 3514）：**逐项等值**；117 条 `>>>` 行（含 5 条分阶段行）全部 `FAIL=0`。
- 本链零产品代码改动 ⇒ L1 为 b3a202e 基线的复核复跑。

---

## §4 链尾取样（全部门禁 / L1 结束后）

| 判据 | 实测 | 结论 |
|---|---|---|
| 端口 8897/8898/9223/9231/9233/9238/9247/9249 LISTEN | **空（0）** | 干净 |
| electron 进程 | **0** | 干净 |
| 夹具 node 进程 | **0** | 干净 |
| 本环 attempt | `SPAWN_INFLIGHT_RECORDED attempt=a-20261220-213012-0fef042f stage=4 state=finished pid=948012` | 已闭合 |
| inflight-check | `SPAWN_INFLIGHT none stage=4` | 无在飞 |
| 链锁 | 收尾 release ⇒ `LOCK_FREE` | 已释放 |

---

## §5 写集与红线核对

- `git status --porcelain --untracked-files=all` 删除条目计数 = **0**（零文件删除）；`git diff --name-only` 条目 = **0**（tracked 无改动；产品代码零改动、协议与 `docs/relay/*.ps1` 字节未动）；HEAD `b3a202e`。
- 本链产物仅新增未跟踪文件：`docs/relay/stage-1..4-c60-inventory.md`、`docs/relay/c60-capability-survey.md`、`docs/relay/c60-*.json` patch；另 `docs/relay.json`（台账）与 `docs/relay/.spawn-inflight.json`、`docs/relay/.relay.lock` 由闸门/锁装置更新。零 git 写（无 commit/push/tag/stash/checkout）。
- 未新增依赖（`package.json` 无相关依赖）· 未改 `resources/mcp/host-server.mjs` / `electron/main/mcp-bridge.ts`（无第二个 MCP server，工具数 27）· 达笔安装态/宿主快照只读（仅 `readFileSync` + 向 `C:\Temp\ecclaw-verify\c60-s4\asar\` 提取副本）。

---

## §6 已验证 / 推断 / 未验证

- **已验证**：七项交叉抽查逐项实跑（§1）；门禁四表 + 装置族三表（46/237/215/35 · wiring ok/12 · 66/219/185）；全量 L1 一轮 3509/0/5（112 套、结构四判据全 0）；typecheck/build RC=0；MCP 27；链尾端口/进程/attempt/锁全清；零产品改动/零删除/零 git 写/协议与脚本未动。
- **推断**：无。
- **未验证 / 移交人工（开放项）**：
  1. `git commit` / `push`（人工验收点；禁 `git add -A`）——含本链新增 docs/relay 产物。
  2. 活台账 `docs/relay.json` 需人工 move 归档以腾出下条链起链位（本环因末环写 `status=done` 留档）。
  3. 补位链立项与人工裁决项（见 `c60-capability-survey.md` §1.2）：tesseract.js ~20MB 资源、DuckDB 二进制/扩展、imapflow/nodemailer 依赖冲突、dbqs-mcp 接入形态；邮件/密码库等安全敏感项排期。
  4. 达笔侧未逐行读的细节（§1.2）：mail worker 工具协议、密码库加密调用点、DuckDB worker 工具清单、邮件 UI 页面。
