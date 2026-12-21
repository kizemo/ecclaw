# plan · C61 链：侧栏表格运行时接线（readXlsxFirstSheet / saveCSV / saveXLSX 真实现，零新增依赖）

> 编制依据：`docs/relay/c60-capability-survey.md` §0 能力矩阵 ④ 行最小补位轮廓①（P2 表格接线）+ `handoff-ecclaw-relay-c60-closeout-2026-12-20.md` + 2026-12-21 盘上只读初查
> 上一链：C60（达笔剩余能力取证普查，4 环全 done；终态台账已归档为 `docs/relay/ledger-moved-2026-12-20-phase201c60chain.json`）
> 计划文编号：C61 · 链号待启动器分配 · max_stages **4**

---

## 1. 目标确认（B33）

- **用户裁决（逐字，ask_user 选择）**：`归档台账并起④补位链`（本项目会话内，2026-12-20；对应问卷选项「归档台账并起④补位链」）。
- **用户裁决（逐字，ask_user 选择）**：`提交并推送`（C60 产物提交并推送，已完成：`82464ed`，`d6af681..82464ed main -> main`）。
- **候选与环数裁决**：用户选定 ④ 补位链（C60 能力矩阵 ④ 侧栏 OCR+表格运行时中「零新增依赖可做」的表格部分，P2）。OCR 部分（tesseract.js ~20 MB）撞零新增依赖红线 ⇒ 链内只登记不实施；DuckDB/dbqs、密码库、邮件、迁移框架均需人工裁决依赖 ⇒ 本链不做。环数 4（沿用 C56–C60 先例：取证设计 → 读接线 → 写接线 → 验证收尾）。
- **起链前置已完成**：C60 终态台账已复制归档为 `docs/relay/ledger-moved-2026-12-20-phase201c60chain.json` 并移走原 `docs/relay.json` ⇒ 活台账不存在 ⇒ 启动器可 bootstrap。`docs/relay/host-project.txt` **不存在** ⇒ 启动器**不传 `-ExpectedHostProject`**。当前交互会话 = `DeepSeek-Flash` ⇒ `docs/relay/relay-runtime.json` 的 spawn_command `-Model DeepSeek-Flash` 已一致。链锁 `LOCK_FREE`。HEAD `82464ed`（origin/main 同）；工作区 tracked 干净。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
TARGET_C61=在 ecclaw 内完成侧栏表格运行时接线（零新增依赖，只做表格不做 OCR）：① 环 1 先一手取证据实三处 SDK 桩（electron/main/platform-actions.ts:141 readXlsxFirstSheet、:143 saveCSV、:148 saveXLSX）的调用契约、runner 子进程与主进程的 RPC 通道、document-preview.ts 既有 XLSX zip+XML 解析可复用面、library.ts 落盘语义与达笔侧对应签名语义，产出最窄接线设计与 Y2/Y3 判据；② 把 readXlsxFirstSheet 接到既有 XLSX 解析产出 {columns, rows}，把 saveCSV 与 saveXLSX 接到 library.ts 落盘（落 <state>/file-library/files/，同名递增不覆盖），不引 exceljs/xlsx/sheetjs 等任何新依赖，package.json 与 lockfile 字节未动；③ 暴露面走既有 platform-actions / MCP 能力面，宿主 MCP 工具数恒 27，不新增第二个 MCP server；④ 新增断言并入既有相关自测并逐条登记新基线与增量理由，门禁四表旧断言全 PASS，全量 L1 口径不退化（112 套 / 3514 断言 / 3509 PASS / 0 FAIL / 5 SKIP），typecheck/build RC=0，链内零 git 写、零文件删除、环内禁止提问与禁止改计划文。
```

---

## 3. 背景与缺口

- C60 能力矩阵 ④ 行定性「部分」：达笔有 `sidepanel-platform-runtime/spreadsheet-runtime.js`（2,803,183 B）与 `exceljs-runtime.js`（1,357,405 B）；ecclaw 侧只有 `document-preview.ts` 的 XLSX zip+XML 解析（`XLSX_WORKBOOK_ENTRY='xl/workbook.xml'` L39、`parseXlsxSheet`、`parseXlsxTableLine` L6450、导出 `extractXlsxText` L7550）与 `library.ts` 文件库落盘（`saveMarkdownFile` L119，落 `<state>/file-library/files/`，同名递增 `-1.md` 不覆盖），而插件 SDK 三处仍是桩：
  - `electron/main/platform-actions.ts:141` `readXlsxFirstSheet: async () => null`
  - `electron/main/platform-actions.ts:143` `saveCSV: async () => null`
  - `electron/main/platform-actions.ts:148` `saveXLSX: async () => null`
- runner 子进程经 `process.send({type:'eval'|'op'})` RPC 回主进程（`runRunner(runtimePath, spec, host, timeoutMs, onObservations, source, opts)`；导出 `runDataQuery` L397、`runPageAction` L422、`runPageExtract` L448 等）；主进程侧调用点集中在 `electron/main/host-service.ts`（`hostRunAction` L278、`hostSavePageMarkdown` L899-911）。
- 本链价值：用零依赖路径补齐达笔插件 SDK 的表格读写三桩，让插件/能力面能真实读 xlsx 首表并落盘 CSV/XLSX 产物；纯接线、风险低中，延续 C59 产品链模式（环 1 设计、环 2/3 实施、环 4 验证）。
- 明确不做：OCR（tesseract.js ~20 MB 撞零依赖红线，仅登记）；DuckDB/dbqs、密码库、邮件、迁移框架（需人工裁决依赖）。

---

## 4. 判据 Y1–Y4（逐环可验证）

> 全链统一口径：**已验证** = 本环一手跑出的证据（路径/行号/字节数/sha）；**推断** = 由证据合理外推；**未验证** = 本环无证据、不作断言。凡新增断言须并入既有相关自测文件并逐条登记到 `docs/relay/c46-gate-baseline.md`（新基线 + 增量理由）。**零新增依赖**：`package.json`、`pnpm-lock.yaml` 字节未动，禁止任何新第三方包。

### Y1（环 1 · 取证与设计，零产品改动）
- 一手核 `electron/main/platform-actions.ts`：`RUNNER_SCRIPT` 中三处 SDK 桩的完整上下文（`readXlsxFirstSheet` / `saveCSV` / `saveXLSX` 的调用契约：入参形状、返回值形状、失败语义）、runner 子进程与主进程既有 `type:'op'` / `type:'eval'` RPC 的注册与处理路径、`host-service.ts` / `mcp` 能力面上三者的可达入口。
- 一手核达笔侧对应语义（只读）：`C:/Temp/dabi-3028/app.asar` 或安装态中的 `spreadsheet-runtime.js` 里三处同名 SDK 的签名/返回值/错误语义（若无法定位写明已搜范围并标未核实，以 ecclaw 既有插件 SDK 约定与调用点为准并在台账写明依据）。
- 一手核 `electron/main/document-preview.ts` 的 XLSX 解析可复用面（哪些内部函数可复用或需抽出 `{columns, rows}` 导出、共享字符串/样式/合并单元格/日期单元格的处理与边界、是否需要新导出函数名），以及 `electron/main/library.ts` 落盘语义（`libraryDir()`、`saveMarkdownFile` 的命名递增与目录规则、可复用的最小抽象、路径/文件名安全校验）。
- 产出最窄接线设计（环 2 读接线 + 环 3 写接线的确切函数签名、RPC 消息形状、文件大小/行数上限、CSV 转义规则（逗号/引号/换行/BOM）、错误返回口径、回退行为、测试方案）+ Y2/Y3 判据草案，并在台账显式列出环 2/3 实际拟改文件（须落在 §5 授予范围内）。
- 交付物 `docs/relay/stage-1-c61-inventory.md`；零产品代码改动；临时产物只写 `C:\Temp\ecclaw-verify\`。

### Y2（环 2 · 读接线：`readXlsxFirstSheet` 真实现）
- 按 Y1 设计实现 `readXlsxFirstSheet`：从 xlsx 文件（或 runner 侧传入的文件路径/字节，以 Y1 契约为准）复用 `document-preview.ts` 既有 zip+XML 解析，输出首表 `{columns, rows}`（列名取首行、其余为数据行，空表/坏文件返回契约失败结果而非抛未捕获异常）；接进 `platform-actions.ts` runner SDK 桩并经既有 RPC 通道回主进程；不引任何新依赖。
- 验证：既有相关自测族全绿；新增断言并入既有相关自测（含：正常多列多行 xlsx → `{columns, rows}` 正确、空表/单行表边界、坏文件或不存在路径的失败语义、不写盘不改文件）；逐条登记到 `docs/relay/c46-gate-baseline.md`；`pnpm typecheck` RC=0。
- 交付物：`docs/relay/stage-2-c61-inventory.md` + 写集内改动（台账须列出实际改动文件清单）。

### Y3（环 3 · 写接线：`saveCSV` / `saveXLSX` 真实现）
- 按 Y1 设计实现 `saveCSV` 与 `saveXLSX`：经既有 RPC 通道在主进程落盘到 `library.ts` 文件库 `<state>/file-library/files/`（沿用同名递增不覆盖语义；文件名做安全校验，禁止路径穿越与非法字符）；CSV 按 Y1 确定的转义规则（逗号/引号/换行；是否带 BOM 以 Y1 为准）；`saveXLSX` 写出最小可被 `document-preview.ts` / 既有解析回读的 xlsx（零新增依赖实现，如必要最小 zip 写入；若零依赖实现成本过高，按 Y1 裁决以「前向声明未支持」失败语义并在台账写明，不得引新依赖）；返回落盘结果（文件名/路径等契约字段）。
- 验证：既有相关自测族全绿；新增断言并入既有相关自测（含：CSV 含逗号/引号/换行内容落盘后可读、同名再存递增不覆盖、路径穿越/非法名被拒、saveXLSX 成功或失败语义与回读一致性）；逐条登记到 `docs/relay/c46-gate-baseline.md`；`pnpm typecheck` RC=0。
- 交付物：`docs/relay/stage-3-c61-inventory.md` + 写集内改动（台账须列出实际改动文件清单）。

### Y4（环 4 · 验证与收尾，零产品改动）
- 门禁四表旧断言全 PASS（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）；装置族 fixture-guard / run-gui-suites-selftest / regress-diff 登记。
- 全量 L1：套件/断言口径不退化（基线 112 套 / 3514 断言 / 3509 PASS / 0 FAIL / 5 SKIP）；新增断言逐条登记新基线；`pnpm typecheck` RC=0 · `pnpm build` RC=0；宿主 MCP 工具数恒 27；`package.json` / `pnpm-lock.yaml` 与 HEAD `82464ed` 字节对比未变（零新增依赖）。
- 链尾取样：inflight-check 全 none · 8897/8898/9233 等 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
- 交付物 `docs/relay/stage-4-c61-inventory.md`；**零 git 写** · **零文件删除** · 零产品代码改动 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。

---

## 5. 写集（各环只允许写自己的）

| 环 | 可写 | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c61-inventory.md` · `C:\Temp\ecclaw-verify\*` 探针 | 任何产品代码 · 达笔安装态文件 |
| 2 | `electron/main/platform-actions.ts` · `electron/main/document-preview.ts` · `electron/main/host-service.ts`（仅既有 RPC/能力面接线所需）· `electron/shared/types.ts`（仅类型声明所需）· 既有相关自测（仅加断言）· `docs/relay/c46-gate-baseline.md`（新增断言登记）· `docs/relay/stage-2-c61-inventory.md` | `package.json` / `pnpm-lock.yaml`（零新增依赖）· `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 · 门禁阈值与白名单 |
| 3 | `electron/main/platform-actions.ts` · `electron/main/library.ts` · `electron/main/host-service.ts`（仅既有 RPC/能力面接线所需）· `electron/main/document-preview.ts`（仅 Y1 设计所需的最小导出调整）· `electron/shared/types.ts`（仅类型声明所需）· 既有相关自测（仅加断言）· `docs/relay/c46-gate-baseline.md`（新增断言登记）· `docs/relay/stage-3-c61-inventory.md` | `package.json` / `pnpm-lock.yaml`（零新增依赖）· `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 · 门禁阈值与白名单 |
| 4 | `docs/relay/stage-4-c61-inventory.md` · 台账 patch（经闸门） | 一切产品代码（验证环零产品改动） |

**全局红线**：宿主 MCP 工具数**恒 27** · 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 已否决方案 A，不提交不删不再评估）· 不删用户数据 · **零新增依赖**（不引 exceljs / xlsx / sheetjs / papaparse / tesseract 等）· 达笔安装态/宿主快照只读、一个字节都不写 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c50..c60-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）· 禁 `git add -A` / `git add .` · 不杀无关进程 · 链自有产物一律用链专属名 `stage-N-c61-inventory.md`。

---

## 6. 环境与基线

- 分支 `main`，HEAD `82464ed`（origin/main 同）；工作区 tracked 干净；历史 untracked 遗留（`docs/plan-relay-c52/53/54.md` · `docs/relay/c52-*.json` 等 · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` 等）⇒ **链内不要碰**。
- L1 基线（C60 环 4 实测，见 `docs/relay/c46-gate-baseline.md` §十）：**112 套 · 3509 PASS · 0 FAIL · 5 SKIP**（断言总数 3514）。
- 门禁基线：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` · fixture-guard 66/0 · run-gui-suites-selftest 219/0 · regress-diff 185/0 · typecheck/build RC=0 · MCP 27。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器自带夹具子进程回收；门禁四表与全量 L1 **不可并发**。
- 模型：当前交互会话 = `DeepSeek-Flash` ⇒ `relay-runtime.json` spawn_command `-Model DeepSeek-Flash` 已一致。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → ~15–20 s 后 `/delete`）⇒ 链树脱离桌面会话。
