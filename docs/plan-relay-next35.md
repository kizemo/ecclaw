# 计划（待起链 · C39）· 文档预览 PDF 中文能力取证与补全（对齐达笔 3.0.28 随包 CJK cmaps / standard_fonts）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

- **确认轮时间**：2026-12-07 20:4x（激活会话内）。
- **激活指令原文（逐字）**：
  > 本轮按我新指定的目标立项，起链前先确认额度块与模型。
  > 请检查任务进度，为什么持续几个小时，没有任何任务进展的回复？
  > 请根据你的计划来推动，查找计划文档，确定当前的进度
- **目标明确性判定**：用户**未逐字给出具体目标**，但明确要求「根据你的计划来推动」；结合常驻授权
  「需要我裁决的事情，你来替我决策，继续推进」（2026-12-04）与「需要我拍板的，根据你的推荐执行。立刻执行」
  （2026-12-05）⇒ 本轮目标由激活会话**代裁决**。**如实记录：这是代裁决，不是用户逐字选定目标。**
- **额度/模型前置（2026-12-07 20:40 实测）**：本地时间 20:40，处于 20:00–01:00 额度块；会话模型
  `deepseek-v4.1-flash-1017` / 供应商 `阿里云百炼` ⇒ **非 MiniMax，按 2026-12-03 裁决不受额度块限制**。
- **代裁决理由（实测证据）**：
  1. 最新计划文档 `docs/plan-relay-next34.md` = C38（第一百八十二阶段），五环全 done、台账已归档 ⇒ 无存量计划可续。
  2. 达笔 3.0.28 相对 3.0.20 **新随包** `dist/renderer/pdfjs/`（cmaps 169 + standard_fonts 16 + wasm 6）；
     ecclaw 现有 `pdfjs-dist@6.5.438` 也带 `cmaps/` 与 `standard_fonts/`（本机已核实存在）。
  3. ecclaw `electron/main/document-preview.ts:8608` 的 `pdfjs.getDocument({ data, isEvalSupported:false,
     useSystemFonts:false, verbosity:0 })` **没有配置 `cMapUrl` / `cMapPacked` / `standardFontDataUrl`**
     ⇒ 含中文且字体未内嵌（或依赖预定义 CMap）的 PDF 存在文本抽取/位图渲染缺口的高度嫌疑，需环 1 实测定性。
  4. 该线**零新增依赖**（资源随 pdfjs-dist 已在 `node_modules`），不碰 MCP 27、不碰画布、无真站写操作。
- **非目标（本链不做）**：HEIC（需 `libheif-js`，撞零新增依赖）· 达笔插件/连接器平台 2.0（撞 MCP 恒 27）·
  真实站点 click 写操作闭环（下单风险，留人工）· PSD/视频导出（需新依赖与作业系统）· 全量 L1。
- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行）**：
  > C39 = 文档预览 PDF 中文能力取证与补全（对齐达笔 3.0.28 随包的 CJK cmaps 与 standard_fonts）：① 环 1 零产品码取证，用零依赖探针在 C:/Temp/c39-probe 复现 ecclaw 当前 pdfjs getDocument 配置（data、isEvalSupported:false、useSystemFonts:false、verbosity:0，且无 cMapUrl 与 standardFontDataUrl）在含中文且字体未内嵌的 PDF 样本上的文本抽取与位图渲染缺口，核对 pdfjs-dist 6.5.438 的 cmaps 与 standard_fonts 在 node_modules 与打包产物中的可达路径，逐件裁定最小可行边界、确切写集与可机检验收判据并产出 docs/relay/stage-1-inventory.md；② 环 2 实施，仅改 electron/main/document-preview.ts 为 pdfjs 配置 cMapUrl、cMapPacked、standardFontDataUrl（文本与位图两条路径共用同一配置），资源解析兼容开发态与打包态，零新增依赖、MCP 工具数恒 27、不改 IPC 契约；若环 1 证伪缺口则写 blocked 停链并如实记录，不得为凑绿伪造样本或放宽判定；③ 环 3 断言与回归，向环 1 定名的既有 document/PDF 预览族套件只增断言（用 C:/Temp 离线中文 PDF 夹具，断言抽取文本含预期中文、非中文样本逐字不变、配置生效），不放宽、不删改既有断言；④ 环 4 门禁全绿与收尾交接（capture .ps1 至少 215/0、.cjs 至少 231/0、fixture-guard 52/0、GUI 自测至少 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check 12、pnpm typecheck 与 build RC0、MCP 27、9223 listeners 0；台账两笔 patch + 放锁 + 交人工 commit/push/活台账 move + README 第 5.188 节与第 8 节与目录行 182 改 183 + task.md 第一百八十三阶段；不跑全量 L1）；⑤ 贯穿全链硬约束：不改 docs/relay 下 ps1、AGENTS.md、CLAUDE.md、docs/relay/relay-runtime.json、画布与 MCP 面，零新增依赖，禁 git add -A 与 git add .，链环不做 git 写，5 个链前遗留 untracked 不提交也不删，9223 全程不碰。
- **push 裁决**：用户本轮未下达 push 指令 ⇒ 链内与激活会话均不做 git 写；commit / push / 活台账 move
  全部列为环 4 人工项，等用户明示。

## 1. 基线（C38 收官实测，供本链起点核对）

| 项 | 基线 |
|---|---|
| 仓库 / 分支 / HEAD | `F:\soft\00selfmade\ecclaw` · `main` · `f8a22ab`（origin/main 同点） |
| 活台账 | `docs/relay.json` 不存在（C38 已 move）⇒ 可 bootstrap |
| 工作树 | 仅 5 个链前遗留 untracked（不提交也不删） |
| `relay-capture-encoding-selftest.ps1` | 215 / 0 |
| `relay-capture-encoding-selftest.cjs` | 231 / 0 |
| `fixture-guard --selftest` | 52 / 0 |
| `run-gui-suites-selftest` | 162 / 0 |
| `regress-diff-selftest` | 185 / 0 |
| `relay-chain-guard --selftest` | 46 / 46 |
| `pnpm typecheck` / `pnpm build` | RC 0 / RC 0 |
| MCP 工具数 / 9223 listeners | 27 / 0 |
| 全量 L1 | 未跑；基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP |

## 2. 四环设计

### 环 1 · 取证裁定（零产品码 / 零工具码改动）

1. **复现缺口**：在 `C:/Temp/c39-probe/` 写零依赖探针（`createRequire` 加载 `pdfjs-dist/legacy/build/pdf.mjs`，
   与 `document-preview.ts:8608` 同配置），对 `C:/Temp/ecclaw-verify/` 的 PDF 语料（及达笔 3.0.28 随包样本）
   筛出「含中文且字体未内嵌 / 依赖预定义 CMap」的样本，记录：当前抽取文本、配置 `cMapUrl` 后的抽取文本、位图渲染差异。
2. **资源可达性**：确认 `node_modules/pdfjs-dist/cmaps` 与 `standard_fonts` 的实际路径；核对
   `electron-builder.yml` 的打包方式（asar 开闭、files 白名单、hoisted node_modules）下这些文件在打包应用中是否可达；
   给出开发态/打包态统一的解析方案。
3. **定名套件**：找出承载 PDF/文档预览断言的既有套件（候选 `tools/suites/phase7x-e2e.cjs` 族），
   确定只增断言的插入点与离线夹具来源；**不新建重叠套件**。
4. **裁定**：最小可行边界、确切写集、可机检验收判据、非目标；产出 `docs/relay/stage-1-inventory.md`
   （同名文件已存在 ⇒ 先复制归档为 `stage-1-c38-inventory.md`，**复制不删原件**）。
5. 若实测证明**不存在缺口**（当前配置已能正确处理全部样本）⇒ 写 `blocked` 停链，如实记录，不为凑绿继续。

### 环 2 · 实施（仅产品码 + 必要打包配置）

- **改** `electron/main/document-preview.ts`：为 `getDocument` 增加 `cMapUrl` / `cMapPacked: true` /
  `standardFontDataUrl`（保持 `isEvalSupported:false`、`useSystemFonts:false`、`verbosity:0` 不变）；
  文本抽取与位图渲染两条路径**共用同一配置**；路径解析兼容开发态与打包态（`app.getAppPath()` 基准）。
- **条件写**：仅当环 1 证明打包产物缺资源时，允许最小改 `electron-builder.yml`（不新增依赖、不改依赖版本）。
- **不改**：IPC 契约、preload、画布、MCP 面、`docs/relay/*.ps1`。
- **验收**：同一中文样本在改动后抽取文本与预期一致；非中文样本逐字不变；`pnpm typecheck` RC0。

### 环 3 · 断言与回归

- 向环 1 定名的既有套件**只增断言**：中文样本抽取含预期字符；配置项实际传入（可测点由环 1 定）；
  非中文样本零变化；坏 PDF/空样本 fail-closed 行为不变。
- 夹具只落 `C:/Temp/c39-probe/`，**不进仓库**；不放宽、不删改既有断言；门禁阈值不动。

### 环 4 · 门禁全绿与收尾交接

- **门禁**：上表全部项（`ps-decode` 只按实测如实标注，不改阈值）。
- **断言族**：受影响套件（环 1 定名的 PDF/文档套件）+ 既有自测；不新建重叠套件。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：逐文件 `git add` + commit + push（禁 `git add -A` / `git add .`）；活台账 move 腾位；
  README 目录行 182→183 + 新 `## 5.188` + §8「当前状态（2026-12-07 · C39）」；`task.md` 第一百八十三阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，不得起第 5 环。

## 3. 红线（本链专用）

- **新增**：`docs/relay/stage-{1,2,3,4}-inventory.md`（含 C38 归档副本）·
  `docs/relay/c39-stage{1,2,3,4}-{append,done}.json` · `docs/relay/next-relay-prompt.txt` · 本计划文件。
- **改**：`electron/main/document-preview.ts` · `electron-builder.yml`（**仅环 1 授权时**）·
  `tools/suites/<环 1 定名的既有 PDF/文档套件>`（**只增断言**）· `README.md` / `task.md`（**仅环 4**）。
- **不改**：`docs/relay/*.ps1` 一个字节 · `docs/relay/relay-runtime.json` · `AGENTS.md` · `CLAUDE.md` ·
  `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `electron/main/canvas/**` · `electron/preload/**` ·
  宿主 MCP 面（工具数恒 27）· `package.json` 依赖字段 ⇒ **本链无写集豁免**。
- **只读**：`C:/Temp/ecclaw-verify/`、达笔安装目录与解包树；临时产物只落 `C:/Temp/`，不写工作树。
- **诚实口径**：探针先行；实测与假设冲突以实测为准；拿不到证据一律 `blocked`，**不得伪造样本或放宽阈值**。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；5 个链前 untracked 不提交也不删。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 4. 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next35.md -Runtime cc-haha `
  -StageTitles "1. 取证裁定（复现 PDF 中文缺口 + cmaps/standard_fonts 可达性 + 写集与判据登记）; 2. 实施（document-preview.ts 配置 cMapUrl/standardFontDataUrl + 打包资源兜底）; 3. 断言与回归（既有 PDF/文档套件只增断言 + C:/Temp 中文夹具）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/move + README 5.188 + task.md 第一百八十三阶段）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 用 **detached `Start-Process`** 起
`tools/relay-supervisor.cjs`（不是裸驱动）；有界等待 ≤90s 核对锁 holder = 本环 session id，随后
`relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 末环按 C28/C29 配方「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」三证核对（台账 `done` + `c39-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改产品码。