# E5 阶段报告：创作工作流（图像 / 详情 / 视频 / 知识库 / 事实护栏 / OCR）（2026-12-22）

> 阶段：E5（依赖 E1、E2，均已验收）。写集：`resources/ecommerce/**`（含 `core/**`、`vendor/ocr/**`）、`electron/main/ecommerce/**`、`tools/fixtures/ecommerce/**`、`tools/ecommerce-selftest.cjs`（E1 先例扩展）、`docs/ecommerce-integration/*`、`docs/relay/c46-gate-baseline.md`、`README.md`、`task.md`。
> 策略决定：**不接线渲染层 IPC**（属 E6），**未改** `electron/main/host-service.ts` / `platform-actions.ts` / `electron/main/index.ts` / `electron/preload/**` / `electron/shared/types.ts` / `resources/mcp/**` ⇒ **不触发 L1 全量**；新增 `electron/main/ecommerce/creative-runner.ts` 并扩展 `prompts.ts`，收尾已实跑 `pnpm typecheck`（RC=0）与 `npx electron-vite build`（RC=0）。`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；**未 commit / 未 push**。
> 红线：不接 shaozhuangai.com 任何接口 / 账号 / 积分 / 授权 / 计费；不用「少壮AI」「三阶引擎」「Sower Work」作产品名；**未发起真实付费模型外呼、未访真站**——全部模型调用为 mock；OCR 用本地 vendor + 固定夹具离线识别；探针 / 临时产物只写 `C:\Temp\ecclaw-verify\`。

## 一、目标

把少壮创作「合同 + 提示词 + 流程」跑在 ecclaw 模型配置与本地存储上，交付 5 个子块：

1. **创作合同工作流**：二阶段生成（每链接先出 3 个短方案 → 用户选中 → 逐张规划/执行，可暂停续做）；详情 5–16 屏编辑（改/重排/删/复制/合并 → 绑定主体图 → 锁结构 → 批量生成可暂停续做/处理未完成/长图预览）；爆款复刻默认 5 变体（1–20）与 7 条差异化轴；风格焕新三档 45/68/86；场景延展 V3；内部词黑名单 28 条拒收；档案落盘。
2. **事实护栏运行时**：识别结果=建议草稿（`draft_pending_user_confirmation`）→ 两段式写票据 → 用户确认 → `approved` + 事件落盘可回放；反推不可见属性/营销扩写/缺图均拒；生成后质检 11 条拒收项。
3. **视频工坊**：三模式参数校验（direct/assist/remix + 别名）、音频三态、分镜 JSON 合同、编导合规（钩子 ≤3 秒、卖点可追溯、scene/motion 默认不写人、person ≤ 一半段、禁催单/绝对化/价格促销/医疗/踩竞品/编造参数认证销量评价）；本地任务台账。
4. **业务知识库**：三步引导底稿 + 11 字段；导入 ≤8 份（TXT/MD/CSV/JSON/XLS/XLSX），>8 整批拒收、逐份报错；三作用域各自注入不串用；连接数量 ≠ 命中数量；Obsidian 仅本机回环可选。
5. **参考详情 OCR**：上游正版 tesseract.js 6.0.1 + tesseract.js-core 6.1.2 + tessdata_best chi_sim 4.0.0_best_int 落 `resources/ecommerce/vendor/ocr/`（Apache-2.0，附 LICENSE 与 PROVENANCE），固定中文小图夹具离线出字。

## 二、交付物（盘上回读，2026-12-22）

| 目标 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `resources/ecommerce/core/creative-workflow.cjs` | 27,760 | `2F4490F3FDDA7A0A` | 新增：视觉二阶段状态机、详情 5–16 屏编辑、爆款/风格/场景延展、内部词黑名单 |
| `resources/ecommerce/core/fact-guard.cjs` | 8,603 | `AD5D983CB70D597C` | 新增：事实草稿/两段式票据/批准事件/11 条质检/缺图报错 |
| `resources/ecommerce/core/video-studio.cjs` | 12,353 | `863C6BB8BA4965EE` | 新增：三模式参数、音频三态、分镜 JSON 与编导合规校验、任务状态迁移 |
| `resources/ecommerce/core/knowledge-base.cjs` | 10,334 | `0B49FA2189AD395A` | 新增：三步底稿、11 字段、≤8 文件导入、三作用域注入、Obsidian 本地校验 |
| `resources/ecommerce/core/reference-detail-ocr-core.cjs` | 10,401 | `334749D1D45222C8` | 新增：源 `src/reference-detail-ocr-core.js` 原样搬运 + 来源头注释（LIMITS/flattenLines/findStop/mapStopToPage） |
| `electron/main/ecommerce/prompts.ts` | 5,667 | `9365E917E8E7E2E6` | 扩展：新增 `CREATIVE_PROMPT_IDS`（25 条）+ `loadCreativePrompt` + `buildCreativeMessages`；E4 链接白名单 3 条行为不变 |
| `electron/main/ecommerce/creative-runner.ts` | 22,856 | `5735AB6891F97FF3` | 新增：视觉/详情/事实护栏/知识库/视频台账/档案落盘与 mock 注入运行器 |
| `tools/fixtures/ecommerce/e5-workflow-e2e.mjs` | 25,316 | `665AF232F7EDF7E4` | 新增：mock 端到端（提示词/视觉二阶段/详情/裂变/风格/场景/黑名单/事实护栏/视频/知识库/档案） |
| `tools/fixtures/ecommerce/e5-ocr-e2e.mjs` | 1,880 | `C1F2C985F87F0DBA` | 新增：本地 vendor OCR 端到端（固定夹具 OCR 出字） |
| `tools/fixtures/ecommerce/e5-ocr-fixture.png` | 2,907 | `59C72636C7EBDDFE` | 新增：固定中文小图夹具（白底黑字「空调密封圈」，460×160） |
| `tools/ecommerce-selftest.cjs` | 130,255 | `7B21A4432FDFF0FE` | 新增 §13 E5 段（+104 条断言；1365 → 1469；链 `runE3Runtime().then(runE4).then(runE5)`） |
| `resources/ecommerce/vendor/ocr/**` | 206 文件 / 46,341,166 | `PROVENANCE.json` 39,338 B | 新增：上游正版 OCR 资源 + Node 离线运行时 + 逐文件 sha256 来源登记 |

OCR vendor 关键文件（sha256 与 E0 盘点登记一致）：

| 文件 | 字节 | sha256(前16) | 来源 |
|---|---:|---|---|
| `vendor/ocr/tesseract.min.js` | 62,961 | `10FFF78484067759` | tesseract.js 6.0.1（npm registry 正版） |
| `vendor/ocr/worker.min.js` | 111,162 | `38645599043239C0` | 同上 |
| `vendor/ocr/core/tesseract-core-lstm.wasm.js` | 3,954,181 | `775A35DF6F2AE100` | tesseract.js-core 6.1.2 |
| `vendor/ocr/core/tesseract-core-simd-lstm.wasm.js` | 3,954,569 | `9D7C43FB206DC9F4` | 同上 |
| `vendor/ocr/lang/chi_sim.traineddata.gz` | 1,718,768 | `B8A23F10C7DE5008` | tessdata_best 4.0.0_best_int（jsDelivr 镜像取得，sha256 与上游登记一致） |

`resources/ecommerce/ATTRIBUTION.md` 追加第三方 vendor 登记段（上游正版版本、sha256、LICENSE 位置、Node 运行时依赖清单）。

## 三、接线与机制

- **创作工作流核心 `creative-workflow.cjs`**：消费 E1 合同 JSON（`creative-tools` 14 比例 / 21 语言 / 11 负面词；`viral-series` 7 轴 / 5 默认 / 30 / 70 / `strict_same_sku`；`style-refresh` 68 风格 / 三档 45-68-86 / 默认 `gallery-white`+`none`；`scene-extension` 4 角色 / 4 镜头 / 7 类目 / 5 比例 / 3 分辨率 / 11 字段 / 23 负面词；`link-main-copy` 28 条内部词正则）。二阶段状态：`awaiting_selection`（方案 3 条）→ `selectPlan`（`final`/`queued`）→ `planShots`（只对选中方案逐张规划，未选中抛 `PLAN_NOT_SELECTED`）→ `markShotDone`（逐张落盘，全完成 `done`）；`pause/resume/terminate` 支持续做跳过已完成。详情：5–16 屏硬界（`SCREEN_COUNT_OUT_OF_RANGE`），改/重排/删/复制/合并、绑定主体图（`SUBJECT_REQUIRED`）、锁结构（`STRUCTURE_LOCKED`）、批量生成暂停/继续/未完成页/长图预览。`validateVisualOutput` 检查 schema + 来源声明 + 黑名单（命中 `INTERNAL_WORD_REJECTED`）。
- **事实护栏 `fact-guard.cjs`**：`assertNoInvisibleInference` 拒不可见字段（材质/结构/性能/认证/产地/销量/评价/价格等）与营销词；`createFactDraft` 强制草稿态与 `待补证据` 标签、缺图抛 `MISSING_SUBJECT_IMAGES`（文案开头「本设备缺少部分主体素材」）；`requestFactApproval` → `approveFacts` 需 `confirmedByUser===true` + `approvalId` + 有效 pending 票据（`APPROVAL_TICKET_REQUIRED` / `APPROVAL_TICKET_INVALID` / `CONFIRMATION_REQUIRED`）并产出 `kind:'approval'` 事件；`assertApprovedFacts` 拒未批准事实与未确认项写成卖点；`qualityCheck` 对 11 条拒收项逐项模式命中。
- **视频工坊 `video-studio.cjs`**：合同 `MODES`/`MODE_ALIASES`/`AUDIO_MODES`/`CREATIVE_ROUTES`/`STYLE_PROFILES`/`MODEL_CAPABILITIES`/`TRANSITIONS`。`validateVideoParams` 校验素材上下限（direct/assist 图 0–30 视频 0–10 音频 ≤10；remix 图 1–30 视频必须 0 音频 ≤3 参考帧 1–6）、assist/remix 需分析与确认、路由/风格/模型/分辨率/比例/时长；`validateStoryboard` 校验分镜 JSON 形状、hookSeconds ≤3、卖点可追溯、图片来自主图、person 段 ≤ 一半、非 person 段 scene/motion 不写人、音频三态口播约束、禁词（URGE_ORDER/ABSOLUTE_TERM/PRICE_PROMO/MEDICAL_CLAIM/COMPETITOR/FABRICATED_CLAIM）；`transitionTask` 按合同迁移（终态不可迁移）。
- **知识库 `knowledge-base.cjs`**：`buildGuidedDraft` 三步（产品身份/品牌身份/表达底线）→ 11 字段缺项 `待补证据`；`validateKnowledge` 校验 11 字段 / sources ≤8 / 作用域 / scopeStats；`importSourceFiles` >8 整批 `KNOWLEDGE_TOO_MANY_FILES`，逐份返回 `errors`（`UNSUPPORTED_FORMAT` / `PARSE_FAILED` 等不静默跳过），文本标 `untrusted:true`；`injectScope` 按 `SCOPE_FIELDS` 只取本作用域字段与带同 scope 的来源，返回 `linkedCount`（连接数）/`hitCount`（命中数）与 `连接数量 ≠ 命中数量`；`validateObsidianEndpoint` 仅放行 `http://127.0.0.1:27123`（不发请求）。
- **落盘运行器 `creative-runner.ts`**：`<openclawStateDir>/ecommerce/{jobs,archives,knowledge}` 原子写；`loadCreativeCore` 用 `createRequire` 绝对路径加载 4 个核心；`resolveModel` 优先注入 `callModel`，否则走 `createChatTransport`（可注入 `fetchImpl`）；视觉 `createPersistedVisualJob` → `buildPersistedVisualShortlist`（模型产 3 方案）→ `selectPersistedVisualPlan` → `planPersistedVisualShots` → `runPersistedVisualShots`（控制对象 `{paused,terminated}`，逐张落盘）；详情 `createPersistedDetailPlan` / `editPersistedDetailPlan`（edit/reorder/remove/copy/merge/bind/lock）/ `runPersistedDetailBatch`；事实护栏 `createPersistedFactDraft` / `runPersistedFactIdentification` / `requestPersistedFactApproval` / `approvePersistedFacts` / `rejectPersistedFacts` / `replayPersistedApprovalEvents`（事件追写 `ecommerce/events.jsonl`）；知识库 `save/load/buildDraft/importSources/inject`；档案 `writePersistedArchive`/`listPersistedArchives`；视频台账 `createPersistedVideoTask`/`transitionPersistedVideoTask`/`validatePersistedVideoStoryboard`/`listPersistedVideoTasks`。
- **提示词白名单 `prompts.ts`**：抽 `loadWhitelistedPrompt` 内部实现；`loadLinkPrompt` 仍仅 3 条链接提示词，`loadCreativePrompt` 为 E5 的 25 条创作提示词（均查 `index.json` + sha256 + 路径穿越防护，拒绝码 `PROMPT_NOT_ALLOWED`）；`buildCreativeMessages` 产 `system` 原文 + `user` JSON。
- **OCR**：`reference-detail-ocr-core.cjs` 原样搬运（仅加头注释）；vendor 根保留计划要求的浏览器端 `tesseract.min.js`/`worker.min.js`/core `.wasm.js`/语言包；因浏览器 dist 在 Node 下报 `self is not defined`，另在 `vendor/ocr/node/node_modules/` 放入上游正版 Node 运行时（tesseract.js 6.0.1 src、tesseract.js-core 6.1.2、bmp-js / idb-keyval / is-url / regenerator-runtime / wasm-feature-detect / zlibjs），`e5-ocr-e2e.mjs` 通过 `createRequire(vendor/ocr/node/anchor.cjs)` 离线加载，不写 `package.json`/`pnpm-lock.yaml`。
- **未触碰**：`host-service.ts`、`platform-actions.ts`、`electron/main/index.ts`、`electron/preload/**`、`electron/shared/types.ts`、`resources/mcp/**`、`resources/skills/ecommerce-*`（E2 文本已含规则，本轮未改）。

## 四、Y5 验收判据逐条

| # | 判据（`task.md` E5 行） | 证据（实测） | 结论 |
|---|---|---|---|
| 1 | 合同/提示词/schema 校验通过 | 自测 `e5.creative.constants`（任务 12 / 比例 14 / 语言 21 / 负面 11 / 轴 7 / 风格 68 / 场景负面 23 / 详情 5–16 / 方案 3）、`e5.fact.constants`、`e5.knowledge.constants`、`e5.video.constants`、`e5.ts.creative_prompt_whitelist`（25 条）；e2e `prompts`：25 条创作提示词可加载（role/fact/video 三条实测），链接/创作白名单互不串用（`PROMPT_NOT_ALLOWED`），路径穿越拒绝；`validateVisualOutput` 校验 schema/来源声明 | 通过 |
| 2 | mock 端到端：二阶段生成（3 方案→选中→逐张规划）、暂停/续做、详情 5–16 屏编辑、裂变 5 变体与 7 轴、风格三档、内部词黑名单拒收 | e2e `visual`：`planBeforeSelect:'PLAN_NOT_SELECTED'`、3 方案 `P1,P2,P3`、选中 `P2` → `stage:'final'` → 4 张规划；运行到第 2 张后暂停（`run1Completed:2`、落盘 `paused`），恢复后只跑余下 2 张（`run2Calls:2`、总 `image-main-role` 4 次、`run2Status:'done'`）；`detail`：6 屏 → 改标题/重排 `sc-5` 置顶/复制 7/删副本回 6/合并回 5、4 屏拒绝 `SCREEN_COUNT_OUT_OF_RANGE`、无主体锁结构 `SUBJECT_REQUIRED`、锁后编辑 `STRUCTURE_LOCKED`、批量暂停（3 屏）续做完成 5 屏、长图预览顺序 `sc-5,sc-1,sc-2,sc-4,sc-6`；`viral`：默认 5 变体 5 条不同轴（7 轴集合）、30/70/`strict_same_sku`、0/21 拒绝、20 通过；`style`：默认 `commercial` 68 / 默认 4 张 / `gallery-white` / `none`、`stable` 45、`breakthrough` 86、非法强度/风格/张数拒绝；`scene`：23 负面词、`macro,ultrawide`、非法类目/字段拒绝；`output`：合法输出通过、含「待补证据」命中 `INTERNAL_WORD_REJECTED`、`assertCopyText('这是内部说明…')` 拒收 | 通过 |
| 3 | 事实护栏反例全拒（反推不可见属性/改色增件/虚构认证/缺图不兜底）；未确认项不写成卖点 | e2e `fact`：草稿 `draft_pending_user_confirmation`、不确定项 `待补证据`；不可见字段（材质成分/认证）、非 visible、营销词（高端爆款）分别 `INVISIBLE_INFERENCE_REJECTED`/`INVISIBLE_INFERENCE_REJECTED`/`MARKETING_EXTENSION_REJECTED`；缺图 `MISSING_SUBJECT_IMAGES` 且消息含「本设备缺少部分主体素材」；11 条质检逐条命中 true、干净文本 pass；未批准事实作卖点 `FACT_NOT_APPROVED`、批准后未确认项作卖点 `UNCERTAIN_AS_SELLING_POINT`；落盘流程：无票据 `APPROVAL_TICKET_REQUIRED`、未确认 `CONFIRMATION_REQUIRED`、两段式票据 pending → 批准 `approved` + `approvalTicket` + 事件 `kind:'approval'/'fact_approved'` 回放 1 条 | 通过 |
| 4 | 视频三模式非法参数被拒 + 分镜 JSON/禁词合规校验 | e2e `video`：direct 图 31 `IMAGE_COUNT_OUT_OF_RANGE`；remix 传视频 `REMIX_VIDEO_FORBIDDEN`；参考帧 0/7 `REFERENCE_FRAMES_OUT_OF_RANGE`；assist 无分析 `ANALYSIS_REQUIRED`/无确认 `CONFIRMATION_REQUIRED`；direct 别名 `omni` 合法（providerModel `doubao-seedance-2-0-260128`）；坏音频模式/路由/分辨率分别 `AUDIO_MODE_INVALID`/`ROUTE_NOT_SUPPORTED_FOR_MODE`/`RESOLUTION_INVALID`；`storyboard`：合法通过，hook=4 `HOOK_EXCEEDS_3S`、person 4/4 `PERSON_TOO_MANY`、非 person 写模特 `PERSON_IN_SCENE_WITHOUT_FLAG`、silent 带口播 `NARRATION_NOT_ALLOWED`、卖点不可追溯 `SEGMENT_POINT_UNTRACED`、「赶紧下单」`URGE_ORDER`、「最好的」`ABSOLUTE_TERM`、「治疗」`MEDICAL_CLAIM`、图片非主图 `IMAGE_NOT_PROVIDED`、narration 无引号 `NARRATION_QUOTE_MISSING`；视频任务台账落盘 `draft` → `analyzing`，非法迁移 `INVALID_TRANSITION`；分镜持久校验 `ok:true` | 通过 |
| 5 | 知识库 3 步底稿/≤8 文件导入/三作用域不串用/连接数、命中数分别展示 | e2e `knowledge`：底稿 11 字段、缺项 `待补证据`、`guidedSteps` 3；9 份 `KNOWLEDGE_TOO_MANY_FILES`；混合导入 2 成功 + 2 条逐份错误（`UNSUPPORTED_FORMAT,PARSE_FAILED`）；`main-image-prompt` 关键词不存在时 `linkedCount:1 / hitCount:0`、命中「浅色」时 `hitCount:1` 且注入 `brand-tone.md`；主图注入不含详情页来源、详情页注入不含主图来源；非法作用域 `SCOPE_INVALID`；Obsidian 本机地址通过、外部地址 `OBSIDIAN_ENDPOINT_NOT_LOCAL`；知识库落盘回读 2 来源、缺字段保存 `FIELD_MISSING` | 通过 |
| 6 | OCR 固定中文小图夹具出字 | `e5-ocr-e2e.mjs`：本地 vendor tesseract.js（`chi_sim`，`langPath=vendor/ocr/lang`，`cacheMethod:'none'`）识别 `e5-ocr-fixture.png`（2,907 B）⇒ 文本 `空调密封圈`（`exact:true`、`containsExpected:true`、`confidence:61`）；`reference-detail-ocr-core.cjs` 导出 4 项与 `LIMITS`（maxLines 2048 / minConfidence 70 / maxText 256 等）；vendor 5 个关键文件 sha256 逐项等于 E0 盘点上游值，LICENSE 5 份在位 | 通过 |
| 7 | 无真实付费模型外呼；宿主 MCP 工具数仍 27；无新增 npm 依赖（除已批准 vendor 资源） | 全部模型调用为 `callModel` mock（e2e 无任何网络代码）；OCR 纯本地 vendor；`resources/mcp/**` 静态唯一 `ecclaw_*` id 集合 = 27（自测 `e5.mcp.tool_count_27`）；`package.json`/`pnpm-lock.yaml` 字节未动；`git status` 不含 MCP / preload / types 改动 | 通过 |

## 五、测试与门禁

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node tools/ecommerce-selftest.cjs` | **PASS=1469 FAIL=0 WARN=3**（exit 0） | E4 基线 1365 → 新增 **104** 条；输出 `C:\Temp\ecclaw-verify\e5-selftest-out.txt` |
| `node tools/fixtures/ecommerce/e5-workflow-e2e.mjs` | RC=0，单行 JSON `ok:true` | 输出 `C:\Temp\ecclaw-verify\e5-e2e-out.txt`；任务/知识库/档案落 `C:\Temp\ecclaw-verify\e5-check\` |
| `node tools/fixtures/ecommerce/e5-ocr-e2e.mjs` | RC=0，单行 JSON `ok:true`、`text:'空调密封圈'` | 输出 `C:\Temp\ecclaw-verify\e5-ocr-out.txt` |
| `pnpm typecheck` | **RC=0**（`tsc -p tsconfig.node.json --noEmit` + `tsconfig.web.json`） | 输出 `C:\Temp\ecclaw-verify\e5-typecheck-out.txt` |
| `npx electron-vite build` | **RC=0**（built in 221ms） | 输出 `C:\Temp\ecclaw-verify\e5-build-out.txt` |

- 自测 E5 段（`// ---------- 13. E5：创作工作流 ---------- ` 块 `runE5`）覆盖：常量与核心导出、纯逻辑冒烟（方案数守卫/未选中不可规划/黑名单/裂变 5+7 轴/风格三档/详情编辑/事实草稿与 11 条质检/视频三模式与分镜/知识库底稿与 8 份上限/作用域隔离/Obsidian 本地）、`prompts.ts` 25 条创作白名单与 `creative-runner.ts` 导出静态检查、spawn `e5-workflow-e2e.mjs` 断言全部字段、spawn `e5-ocr-e2e.mjs` 断言出字、vendor 5 文件 sha256 与 LICENSE 在位、禁词扫描（`少壮AI`/`三阶引擎`/`Sower Work`/`shaozhuangai.com`/`sanjie_session` 等）、MCP 唯一 id 27。
- 未跑项及理由：**未跑 L1 全量**（未改共享契约面 `types.ts`/`preload`/`main/index.ts`，按 E2 之后口径只跑新增 TS 的 typecheck + electron-vite build）；**未做 GUI 验收**（无界面改动，属 E6）；**未调真实模型、未发真实视频/配音/配乐请求**（红线，全部 mock/配置校验）；**ffmpeg.wasm 未落盘**（视频工坊只做参数/分镜/合规校验，无合成动作）。
- 运行环境：Windows / pwsh 7.7.1 / **Node v26.13.0**。

## 六、写集扩展与诚实清单

1. **写集扩展登记**：新增 `resources/ecommerce/core/{creative-workflow,fact-guard,video-studio,knowledge-base,reference-detail-ocr-core}.cjs`、`resources/ecommerce/vendor/ocr/**`（新增 206 文件 + `PROVENANCE.json`，写集 `resources/ecommerce/**` 内）；扩展 `electron/main/ecommerce/prompts.ts`（+25 条创作白名单，E4 行为不变）并新增 `creative-runner.ts`（写集 `electron/main/ecommerce/**` 内）；新增 `tools/fixtures/ecommerce/e5-{workflow-e2e.mjs,ocr-e2e.mjs,ocr-fixture.png}`；`tools/ecommerce-selftest.cjs` 新增 §13（1365 → 1469，+104）；`ATTRIBUTION.md` 追加第三方 vendor 登记段；新增本报告；更新 `docs/relay/c46-gate-baseline.md` §三十四、`README.md` §5.222、`task.md` 第二百二十二阶段。均已登记进 `docs/relay/c46-gate-baseline.md` §三十四。
2. **OCR vendor 诚实清单**：
   - chi_sim 训练数据原 URL（raw.githubusercontent.com）下载超时，改由 jsDelivr 镜像取同一路径 `4.0.0_best_int/chi_sim.traineddata.gz`（1,718,768 B，sha256 与 E0 登记的上游值逐字一致）。
   - 浏览器 dist 包（`tesseract.min.js`）在 Node 直接 `require` 报 `self is not defined`，因此额外在 `vendor/ocr/node/node_modules/` 放入上游正版 Node 运行时（tesseract.js 6.0.1 源码 + core 6.1.2 + 6 个上游依赖），使 OCR 验收可在 Node 离线跑；未修改 `package.json`/`pnpm-lock.yaml`。vendor/ocr 合计 206 文件 / 46,341,166 B（含 node 运行时）；后续 E8 打包可按需裁剪（当前保留完整以便重跑）。
   - ffmpeg.wasm（@ffmpeg/core 0.12.10，GPL-2.0-or-later）已获批但 E5 **未落盘**（无合成动作）；如后续 E7/合成需要，按同口径取上游正版并登记。
3. **自测缺陷修复（测试侧，非产品放宽）**：E5 首跑 FAIL=1，`e5.detail.edit_ops` 合成 6 屏任务先删 1 屏再合并 2 屏 → 剩 4 屏被产品规则正确拒绝（`SCREEN_COUNT_OUT_OF_RANGE`）；改为先复制成 7 屏、删 1 回 6、再合并回 5。产品逻辑未改。
4. **行为说明**：详情批量暂停 e2e 完成 3 屏（mock 在调用 `sc-2` 时置 `paused`，循环在下一屏前边界停顿，此时已落盘 3 屏）属预期边界语义；视觉暂停完成 2 张同理；内部词正则从 `link-main-copy.json` 的 `source` 加 `g` 标志复编译；`validateVideoParams` 对非 remix 模式传参考帧直接拒绝（`REFERENCE_FRAMES_NOT_ALLOWED`）；`remix` 专属规则在分镜文本出现「照抄参考/复制第三方」时追加 `REMIX_COPY_FORBIDDEN`。
5. **未改技能文本**：`resources/skills/ecommerce-visual-studio/SKILL.md` 等 E2 版本已包含合同计数、二阶段流程、黑名单、三模式、三作用域等规则，与 E5 核心实现一致；本轮未修改技能文件。
6. **未验证 / 推断**：真实模型对三阶段/详情/分镜提示词的服从度（红线，全部 mock）；真实视频供应商（火山 Ark Seedance / 豆包 Seedream / fish.audio / 火山配乐）接口形状与 Key 配置（未发起请求）；OCR 除固定夹具外的真实截图识别质量；Agent 按内置技能驱动 runner 的端到端会话（属 E6/E7 范围）；渲染层 IPC/GUI（E6）；`vendor/ocr/node` 在打包产物内的加载路径（E8）。
7. **未 commit / 未 push**：工作区含 C62 起累积改动；本轮新增 / 改动文件 = `resources/ecommerce/core/{creative-workflow.cjs,fact-guard.cjs,video-studio.cjs,knowledge-base.cjs,reference-detail-ocr-core.cjs}`（5 新）、`resources/ecommerce/vendor/ocr/**`（新，含 `PROVENANCE.json`）、`resources/ecommerce/ATTRIBUTION.md`、`electron/main/ecommerce/prompts.ts`、`electron/main/ecommerce/creative-runner.ts`（新）、`tools/fixtures/ecommerce/e5-{workflow-e2e.mjs,ocr-e2e.mjs,ocr-fixture.png}`（3 新）、`tools/ecommerce-selftest.cjs`、`docs/ecommerce-integration/ec-5-report.md`（新）、`docs/relay/c46-gate-baseline.md`、`README.md`、`task.md`；`handoff-ecclaw-ecommerce-e5-2026-12-22.md` gitignored 不入库；提交须逐文件点名（禁 `git add -A` / `git add .`）。

## 七、交付与后续

- 交付：5 个核心模块 + `creative-runner.ts` + `prompts.ts` 扩展 + E5 夹具 3 文件 + `tools/ecommerce-selftest.cjs` 扩展 + vendor OCR（含 PROVENANCE 与 ATTRIBUTION 登记）+ 本报告 + 门禁登记 §三十四 + `README.md` §5.222 + `task.md` 第二百二十二阶段。
- 下一阶段：**E6 电商工具箱原生界面与画布/文件库集成**（依赖 E3、E4、E5，三者均已验收；按 E6a→E6e 逐个交付：数据采集面板 / 词根与链接企划面板 / 创作工作流面板 / 视频工坊面板 / 搜推发布与清理面板；每个子阶段做沙箱 GUI e2e：隔离 profile、不抢前台；若改 `electron/preload/index.ts` / `electron/shared/types.ts` / `electron/main/index.ts` 等共享契约面则触发 **L1 全量**，基线 `docs/relay/c46-gate-baseline.md:457` 114 套 / 3637 PASS）。
