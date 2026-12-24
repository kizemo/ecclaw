# E1 阶段报告：电商工具箱核心合同与纯逻辑层（2026-12-22）

> 阶段：E1（依赖 E0）。写集：`resources/ecommerce/**`、`resources/platform-packages/searchpush/**`、`tools/ecommerce/**`、`tools/ecommerce-selftest.cjs`。
> 零产品代码改动（未碰 `electron/**`、`src/**`）、零新增 npm 依赖、`package.json` / `pnpm-lock.yaml` 字节未动、**未 commit / 未 push**。

## 一、搬运清单（盘上回读）

### 1.1 合同（常量 JSON）

| 目标 | 字节 | sha256(前16) | 源文件 |
|---|---:|---|---|
| `resources/ecommerce/contracts/creative-tools.json` | 1,683 | `79bb9d6e3593cbd3…` | `labs/image-prompt-lab/creative-tools-contract.js` |
| `resources/ecommerce/contracts/scene-extension.json` | 9,877 | `5049bd3239ef9d6c…` | `labs/image-prompt-lab/scene-extension-contract.js` |
| `resources/ecommerce/contracts/viral-series.json` | 6,445 | `30381a71aebaaa58…` | `labs/image-prompt-lab/viral-series-contract.js` |
| `resources/ecommerce/contracts/style-refresh.json` | 81,977 | `486f4b59f2f82cef…` | `labs/image-prompt-lab/style-refresh-contract.js` |
| `resources/ecommerce/contracts/link-main-copy.json` | 2,098 | `5ee18c457bccdfbc…` | `labs/image-prompt-lab/link-main-copy-contract.js` |
| `resources/ecommerce/contracts/link-detail-copy.json` | 2,106 | `3908092d4578406d…` | `labs/image-prompt-lab/link-detail-copy-contract.js` |
| `resources/ecommerce/contracts/video-studio.json` | 11,314 | `bc826e440fa4cb5f…` | `labs/ecommerce-video-studio/video-studio-contract.js` |
| `resources/ecommerce/contracts/contract-index.json` | 15,096 | `1a42dd5383d54a73…` | `—` |

- 每份合同 JSON 结构 = `{ contract, version, data, source }`：`data` 是从源 UMD 模块求值得到的**纯常量**，`source` 记来源文件与 sha256 与提取方式。
- `contract-index.json` 登记每份合同的 `topLevelKeyCount` / `topLevelKeys` / `keyValues`（关键计数与数组取值），自测逐项回验其与合同 JSON 一致。

### 1.2 链接企划纯逻辑（Core）

| 目标 | 字节 | sha256(前16) | 源文件 |
|---|---:|---|---|
| `resources/ecommerce/core/linkmatrix.cjs` | 97,666 | `f3fd9f6452bc4831…` | `src/linkmatrix.js` |
| `resources/ecommerce/core/linkmatrix-category.cjs` | 13,128 | `6e0e7b2da452a644…` | `src/linkmatrix-category.js` |
| `resources/ecommerce/core/linkmatrix-review.cjs` | 2,672 | `c18ff8a8c8d2e994…` | `src/linkmatrix-review.js` |
| `resources/ecommerce/core/fnv1a.cjs` | 1,275 | `e0f64976686ccb66…` | `labs/image-prompt-lab/link-main-copy-contract.js` |
| `resources/platform-packages/searchpush/core/pilot-constants.cjs` | 1,180 | `2a5928edc20c6437…` | `modules/searchpush/core/pilot.js` |

- `linkmatrix.cjs`：源 `src/linkmatrix.js` 内部 27 个导出函数**逐字搬运**，只把全局挂载改为 `module.exports`；另追加 `LINKMATRIX_COLUMNS`（= 源 `linkRowContractFields`）供上层与自测直接断言 20 列顺序。
- `fnv1a.cjs`：FNV-1a 32 位（offset basis `0x811c9dc5` / prime `16777619`），标准向量自测通过。

### 1.3 千牛搜推纯逻辑（平台包 core）

| 目标 | 字节 | sha256(前16) | 源文件 |
|---|---:|---|---|
| `resources/platform-packages/searchpush/core/batch-order.cjs` | 20,768 | `c319647c6917e931…` | `modules/searchpush/core/batch-order.js` |
| `resources/platform-packages/searchpush/core/batch-priority.cjs` | 10,454 | `826f332effca8064…` | `modules/searchpush/core/batch-priority.js` |
| `resources/platform-packages/searchpush/core/batch-slots.cjs` | 632 | `f87c917f0bf40681…` | `modules/searchpush/core/batch-slots.js` |
| `resources/platform-packages/searchpush/core/entry-evidence.cjs` | 1,526 | `e644a78428e79ec2…` | `modules/searchpush/core/entry-evidence.js` |
| `resources/platform-packages/searchpush/core/folder-evidence.cjs` | 3,154 | `be616886e5dc7848…` | `modules/searchpush/core/folder-evidence.js` |
| `resources/platform-packages/searchpush/core/folder-resume.cjs` | 10,698 | `19da3644ccc8d963…` | `modules/searchpush/core/folder-resume.js` |
| `resources/platform-packages/searchpush/core/guanghe.cjs` | 8,534 | `7b03b60573634331…` | `modules/searchpush/core/guanghe.js` |
| `resources/platform-packages/searchpush/core/incident-page.cjs` | 1,081 | `16fddb572cba813b…` | `modules/searchpush/core/incident-page.js` |
| `resources/platform-packages/searchpush/core/material-recovery.cjs` | 9,577 | `036b4f9778e29b58…` | `modules/searchpush/core/material-recovery.js` |
| `resources/platform-packages/searchpush/core/media-probe.cjs` | 3,417 | `cfa85097463af332…` | `modules/searchpush/core/media-probe.js` |
| `resources/platform-packages/searchpush/core/menu-proof.cjs` | 2,894 | `de881a160247406f…` | `modules/searchpush/core/menu-proof.js` |
| `resources/platform-packages/searchpush/core/model-pick.cjs` | 1,907 | `a2463eacfc2010e2…` | `modules/searchpush/core/model-pick.js` |
| `resources/platform-packages/searchpush/core/music-request.cjs` | 5,070 | `0a9dc9c65ab3b093…` | `modules/searchpush/core/music-request.js` |
| `resources/platform-packages/searchpush/core/naming.cjs` | 1,963 | `020210954a22f43e…` | `modules/searchpush/core/naming.js` |
| `resources/platform-packages/searchpush/core/pilot-constants.cjs` | 1,180 | `2a5928edc20c6437…` | `modules/searchpush/core/pilot-constants.js` |
| `resources/platform-packages/searchpush/core/prune.cjs` | 16,178 | `806dd5bc79f1ad6c…` | `modules/searchpush/core/prune.js` |
| `resources/platform-packages/searchpush/core/ref-images.cjs` | 2,489 | `c5b28cc2f1899f01…` | `modules/searchpush/core/ref-images.js` |
| `resources/platform-packages/searchpush/core/review.cjs` | 2,321 | `a52ba411aab1ced1…` | `modules/searchpush/core/review.js` |
| `resources/platform-packages/searchpush/core/roster.cjs` | 4,159 | `e421926c4cc46079…` | `modules/searchpush/core/roster.js` |
| `resources/platform-packages/searchpush/core/settled-retry.cjs` | 1,907 | `471af5bb440148d8…` | `modules/searchpush/core/settled-retry.js` |
| `resources/platform-packages/searchpush/core/shop-batches.cjs` | 3,074 | `acf4b6492aae6127…` | `modules/searchpush/core/shop-batches.js` |
| `resources/platform-packages/searchpush/core/shop.cjs` | 7,140 | `1185915fedbdeafb…` | `modules/searchpush/core/shop.js` |
| `resources/platform-packages/searchpush/core/support-feedback.cjs` | 9,125 | `4e2be07d6b587fdd…` | `modules/searchpush/core/support-feedback.js` |
| `resources/platform-packages/searchpush/core/video-journal.cjs` | 3,803 | `9282b2534c81d096…` | `modules/searchpush/core/video-journal.js` |
| `resources/platform-packages/searchpush/core/video-plan.cjs` | 15,955 | `3192de91d112a709…` | `modules/searchpush/core/video-plan.js` |
| `resources/platform-packages/searchpush/core/video-preflight.cjs` | 4,767 | `0c4425d21f2377a7…` | `modules/searchpush/core/video-preflight.js` |
| `resources/platform-packages/searchpush/core/video-services.cjs` | 5,889 | `d9ff4f6ec38b8214…` | `modules/searchpush/core/video-services.js` |
| `resources/platform-packages/searchpush/core/video-start.cjs` | 1,900 | `d1136e92cb8d43f9…` | `modules/searchpush/core/video-start.js` |

- 合计 28 个文件 / 161,562 字节。
- **SaaS 剥离点已处理**：`core/pilot.js`（官网 searchpush-pilot API / 额度 / 授权头）与 `core/gate.js`（官网账号门控）**未搬**；被 3 个模块引用的纯常量抽到 `pilot-constants.cjs`（注明抽自 pilot.js 的哪几行）；`contracts.js` 的 `PILOT_SITE` 与 `core/video-services.js` 的 `relay`（sub.shaozhuangai.com / IMAGE_SERVICE_KEY）已删除。
- 逐文件判定台账（源 ↔ 目标、字节数、sha256、未搬原因、反向取证、pilot 常量清单、删除的官网绑定点、ESM↔CJS 差分结果）：`docs/ecommerce-integration/ec-1-searchpush-core-notes.md`（23,856 B / sha256 84834cffdd9ba3352b238833d3964f61a969dc9d26535d5e5590894e8bf2f7de）

### 1.4 提示词原文

| 目标 | 字节 | sha256(前16) | 源文件 |
|---|---:|---|---|
| `resources/ecommerce/prompts/ecommerce-video-director.txt` | 1,366 | `23439effdebadca5…` | — |
| `resources/ecommerce/prompts/image-business-knowledge-boundary.txt` | 415 | `6b00de45b8b642a4…` | — |
| `resources/ecommerce/prompts/image-detail-default-rules.txt` | 140 | `38220418925a2ebf…` | — |
| `resources/ecommerce/prompts/image-detail-model-rule.txt` | 354 | `7d38e00e486960cf…` | — |
| `resources/ecommerce/prompts/image-detail-options-brief.txt` | 3,994 | `1867018b6037dec2…` | — |
| `resources/ecommerce/prompts/image-detail-output-spec.txt` | 650 | `6a000f926a273d17…` | — |
| `resources/ecommerce/prompts/image-detail-role.txt` | 143 | `51a7707fc33d2aaf…` | — |
| `resources/ecommerce/prompts/image-detail-screen-rules.txt` | 219 | `6403eae0dd6aec91…` | — |
| `resources/ecommerce/prompts/image-detail-subject-gate.txt` | 405 | `62473f9191005558…` | — |
| `resources/ecommerce/prompts/image-fact-identification.txt` | 956 | `f1090aceed46231b…` | — |
| `resources/ecommerce/prompts/image-main-marketing-rules.txt` | 918 | `1394051595fac3da…` | — |
| `resources/ecommerce/prompts/image-main-options-brief.txt` | 3,516 | `6c5a46506d8da600…` | — |
| `resources/ecommerce/prompts/image-main-role.txt` | 135 | `5bbb2b57edaafde7…` | — |
| `resources/ecommerce/prompts/image-main-rules.txt` | 67 | `1629cfef52a978db…` | — |
| `resources/ecommerce/prompts/image-reference-detail-batch-rule.txt` | 153 | `11262e54f4b87495…` | — |
| `resources/ecommerce/prompts/image-reference-detail-batch.txt` | 3,879 | `ba3d8007c3262871…` | — |
| `resources/ecommerce/prompts/image-reference-detail-visual-only.txt` | 2,797 | `33c709888c74af32…` | — |
| `resources/ecommerce/prompts/image-reference-page-analysis.txt` | 2,466 | `8297baf62493618c…` | — |
| `resources/ecommerce/prompts/image-shared-subject-context.txt` | 671 | `8a1eeb62857d4921…` | — |
| `resources/ecommerce/prompts/image-sku-subject-replace.txt` | 1,075 | `8da3b8c9d0b5960f…` | — |
| `resources/ecommerce/prompts/image-sku-template-batch-rule.txt` | 158 | `54f9ef38f3f6ffe3…` | — |
| `resources/ecommerce/prompts/image-sku-template-batch.txt` | 47 | `67116121a92bbfa7…` | — |
| `resources/ecommerce/prompts/image-style-refresh-qc.txt` | 2,119 | `a0a472c91574af7c…` | — |
| `resources/ecommerce/prompts/image-subject-orchestration.txt` | 1,063 | `e2580a8b40f33af7…` | — |
| `resources/ecommerce/prompts/image-subject-replacement-rule.txt` | 1,591 | `09f7b7e9fafffdea…` | — |
| `resources/ecommerce/prompts/image-translation-edit.txt` | 174 | `c29ab586be5b2fdc…` | — |
| `resources/ecommerce/prompts/index.json` | 135,750 | `81081dab9ee77b2d…` | — |
| `resources/ecommerce/prompts/linkmatrix-demand-classify.txt` | 835 | `1b97d9f9d10fb66e…` | — |
| `resources/ecommerce/prompts/linkmatrix-keyword-root.txt` | 1,305 | `ce5a0f00428bfaa9…` | — |
| `resources/ecommerce/prompts/linkmatrix-selling-brief-role.txt` | 294 | `0aad559008085550…` | — |
| `resources/ecommerce/prompts/linkmatrix-selling-brief.txt` | 2,686 | `b3ba2e1a40b3eba1…` | — |
| `resources/ecommerce/prompts/searchpush-video-script-system.txt` | 675 | `61a35804cfb68ebe…` | — |

- 合计 32 个文件 / 171,016 字节；提取脚本 `tools/ecommerce/extract-prompts.cjs` 入仓（可重跑、确定性；重跑时重算源文件 sha256 校验）。
- 逐字要求：提取文本字节与源文件对应片段**逐字一致**，索引记 sha256 + 源路径 + 字符偏移 + 字节数；自测按索引回切源文件逐字比对。

### 1.5 图标

| 目标 | 字节 | sha256(前16) | 源文件 |
|---|---:|---|---|
| `resources/ecommerce/icons/icon16.png` | 381 | `c7d3c8bf186faae2…` | `icons/icon16.png` |
| `resources/ecommerce/icons/icon48.png` | 1,002 | `a96485c8f016da45…` | `icons/icon48.png` |
| `resources/ecommerce/icons/icon128.png` | 2,348 | `1037144a5144b210…` | `icons/icon128.png` |

- 三个图标**字节原样**搬运（目视为通用橙色圆角放大镜图形，无平台商标 / 文字 / 肖像），已登记到 `resources/ecommerce/ATTRIBUTION.md`。

## 二、测试证据（自测脚本入仓）

- 命令：`node tools/ecommerce-selftest.cjs`（零 npm 依赖、零网络、零 Electron）。
- **实测结果：PASS=592 FAIL=0 WARN=3**（exit 0）。
- 断言覆盖：
  1. 7 份合同 JSON 存在 / 可解析 / 常量非空 / 带来源指纹；
  2. 合同索引：源文件 sha256 现场重算比对、`topLevelKeyCount` 与键序自洽、`keyValues` 里的数组长度与取值与合同 JSON 逐项一致；
  3. `linkmatrix.cjs`：20 列固定顺序逐字相等、L 编号 `L001/L042/L999/L1000` 零填充、评分权重常量（220 / 35 / 180 / 18 / 90 / 80 / 75 / 70 / 65 / 55 / 45 / 25）在源内可查；
  4. `fnv1a.cjs`：FNV-1a 32 位标准向量 `hash("abc")=1a47e90b`、`hash("")=811c9dc5`；
  5. 纯逻辑层静态扫描（去注释后判定）：无 `chrome.` / `window.` / `document.` / `localStorage.`，无 `shaozhuangai.com` / `sanjie_session` / `x-sanjie-session` / `X-Material-Pilot-Grant` / `searchpush-pilot`；
  6. searchpush core 每个模块 `require` 不抛错；
  7. 提示词索引：目标文件存在、sha256 一致、源文件 sha256 一致、按字符偏移回切逐字一致；
  8. 图标字节原样；
  9. 类目三源投票规则（35/35/30、支持度 >50%）的载体核验。

## 三、已知删改点与偏差（诚实清单）

1. **类目三源投票 35/35/30 + 支持度 >50% 不在代码层**：该规则只以**提示词文本**存在于源 `src/background.js`（AI 指令），三个 linkmatrix 源文件里没有对应代码。自测核验方式为「源文件含该规则 + 已提取提示词是否承载」；若提取的提示词未覆盖该段，则在 E2（内置技能）阶段必须把这条规则写进 `ecommerce-link-planning` 技能文本，否则该验收项不算达成。
2. **合同只搬常量**：源合同文件里的函数（createPlan / validatePayload / transitionTask 等）无法用 JSON 承载，仍留在源快照与已搬的 `.cjs` 逻辑里；调用侧需要在 E2/E5 按需从 `core/` 取函数。
3. **源实现的既有怪癖（非搬运引入）**：`linkmatrix.js` 导出项 `titlePlatformUnits` 导出的是源内部函数（字符数函数）而非数值常量，搬运前后一致。
4. **搜索核心里与浏览器宿主强绑定的模块未硬搬**：详见 `docs/ecommerce-integration/ec-1-searchpush-core-notes.md`（未搬清单 + 原因）。
5. **合同关键计数与计划文档里"预期数字"的两处差异**（以源实现为准，已登记在 `contract-index.json`）：creative-tools 的语言项实测 **21** 条（计划文档写 20）、场景延展负面约束实测 **23** 条（计划文档写"统一负面约束 9 项"对应的是另一处集合）。
6. **未跑 L1 全量回归**：E1 未改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`，按回归分级不触发；本阶段零 TypeScript 改动，`pnpm typecheck` 未重跑（沿用基线）。
7. **未做 GUI 验收**：E1 无界面改动。
8. **搜推产物里仍有少量非官网的品牌/状态字面量**（按 §C.3.1 作必要指称保留，属行为变更未在 E1 授权内，须单独立项）：千牛后台目标文件夹名与诊断文案中的「少壮AI自动化」10 处；状态字段名 `qsp_pilot_jobs` / `qsp_pilot_receipts` 14 处（改名会破坏 E5/E7 数据契约）；纯文案「官网」6 处。第三方 host（`api.fish.audio`、`api.openai.com`、`ark.cn-beijing.volces.com`、`myseller.taobao.com`）为正常外部服务，未属官网 SaaS。
9. **提示词侧有 3 条「重组 vs 落盘」长度差（4~7 字符，记 WARN 未判 FAIL）**：`image-fact-identification`（575/568）、`image-style-refresh-qc`（1244/1237）、`ecommerce-video-director`（786/790）。**已验证的硬事实**：这三条的源字面量片段按 `char_offset..char_end` 回切源文件**逐字一致**（断言 PASS），落盘 .txt 的 sha256 与索引登记**一致**（断言 PASS），即「源片段 ↔ 落盘文件」链路成立；差异只出现在「把片段反转义并按 join_separator 重组」的二次还原口径上（外层引号与转义还原规则差异）。该子会话在修完前 12 条差异后又产出这 3 条差异时已超时被停止（运行 33 分钟未产出终态报告），故这 3 条留作**人工核对项**：E2 写技能文本时，应以 `resources/ecommerce/prompts/*.txt` 为准并回看索引 `source_segments`，不要凭重组口径反推。
10. **提示词提取子会话的终态报告未交付**（被额度闸门停止）：可核验事实以盘上产物与自测断言为准；`tools/ecommerce/extract-prompts.cjs` 的幂等性（重跑不改变落盘字节）**未获独立复核**，E2 开工前应先跑一次该脚本并 diff。

## 四、交付与后续

- 交付：`resources/ecommerce/**`、`resources/platform-packages/searchpush/**`、`tools/ecommerce/**`、`tools/ecommerce-selftest.cjs`、本报告、`docs/ecommerce-integration/feasibility-sower-sanjie-dmp-2026-12-22.md`、计划文档 §13、`task.md` / README / 门禁基线回填。
- 下一阶段：**E2 内置技能包与提示词工作流**（5 个 `resources/skills/ecommerce-*/SKILL.md`；E0 勘察回填要求同时补 `electron/main` 内置技能发现/注入接线）。
- 提交：仍待用户逐文件点名（禁 `git add -A` / `git add .`；工作区带 C62–C77 累积改动）。
