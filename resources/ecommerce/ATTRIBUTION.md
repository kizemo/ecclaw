# 第三方与来源声明（ATTRIBUTION）

> 文件：`resources/ecommerce/ATTRIBUTION.md`
> 状态：**E8 定稿（2026-12-24）** —— 授权归档、版本指纹、覆盖范围核对、搬运规范、**文件级来源登记表（50 件，全部盘上实测）**、第三方许可证清单与**裁决结果收口**。
> 配套清单：`docs/ecommerce-integration/asset-inventory.md`（202 文件实测指纹与四类分类）
> 阶段报告：`docs/ecommerce-integration/ec-{0,1,2,3,4,5,6,7,8,9,10}-report.md`（E8 收尾报告 = `ec-8-report.md`）；总计划 `docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md`

## 1. 授权记录（逐字存档，不加工）

| 项 | 内容 |
| --- | --- |
| 日期 | 2026-12-22 |
| 授权说明原话（用户在本项目会话） | 「我已经获取了开发者少壮的允许，所以可以直接搬取其源码、提示词原文、图标或图片」 |
| 用户说明（同日追加裁决） | ① 批准把 tesseract.js（含 chi_sim 中文训练数据）与 ffmpeg.wasm 装入 `resources/ecommerce/`（取上游正版固定版本 + LICENSE + sha256 登记，不从插件包抠）；② 界面统一 ecclaw 命名；③ 去除依赖少壮 SaaS 的功能（账号/邀请码/积分/官网授权/计费/官网 API 一律不引入） |
| 授权人 | 少壮（shaozhuangai.com /《少壮AI自动化》Chrome 扩展）；经用户获取并转达；本文件不伪造书面文件，若后续对外发布或分发建议补留可核验的书面/聊天记录（非阻塞项） |

### 1.1 来源版本

| 项 | 值 |
| --- | --- |
| 产品/版本 | 《少壮AI自动化》Chrome 扩展 **v2.3.14**（`manifest.json`：`version_name: "2.3.14"`） |
| 源 ZIP | `reports/shaozhuang-rea/searchpush-extension-v2.3.14.zip`（**不入库**，见 §5 清理口径） |
| ZIP 字节数 / 修改时间 | 18,150,807 B / 2026-12-22 14:23:13 |
| ZIP sha256（实测，与预期一致） | `fd7a7b06df427de11094d81a41c51a9b306dc4b594647f12a1be41d17601103b` |
| 下载响应头 | `X-Sanjie-Commit: 5a9ca164ffae3e7da729c56afbdd0f3393d7ac88` |
| 解包快照目录 | `reports/shaozhuang-rea/ext-src/shaozhuang-ai-2.3.14/`（**不入库**） |
| 快照规模（实测） | 202 文件 / 52,171,561 字节；ZIP 条目与解包目录逐文件 sha256 比对缺失 0、不一致 0 |

### 1.2 覆盖范围与不覆盖范围

- **覆盖（可直接搬运，按 `docs/ecommerce-integration/asset-inventory.md` 分类执行）**：少壮原创的源码、提示词原文、图标、图片。搬运方式分「原样搬」「改适配搬」两类，目标落点见清单 §A.3。
- **不覆盖（不得搬运或另行授权）**：
  - 第三方库：`src/vendor/**`、`modules/searchpush/vendor/**` 等（各有自己的许可证，见 §4）；
  - 平台商标与第三方素材：淘宝/天猫/千牛/巨量/Seedance 等标识、他人肖像/明星图、第三方字体素材；
  - 少壮官网的账号、邀请码、积分、官网授权（entitlement）、计费网关与官网 API（`shaozhuangai.com` / `sub.shaozhuangai.com`）；
  - 扩展清单中的 public key（`manifest.json` 的 `key`）。
- **界面命名口径**：**界面仅使用 ecclaw 命名，不出现「少壮AI」作为产品名**（提示词原文/代码注释中的来源标注与 ATTRIBUTION 除外）。

### 1.3 E8 收官核对（E0–E10 实际落地 vs 授权范围）

E8 逐项核对「授权覆盖范围」在 E0–E10 十个阶段的实际落地情况（结论均为盘上实测）：

| 核对项 | 结果 |
| --- | --- |
| 搬运/改适配搬件是否逐件可追溯 | ✅ §3 登记 50 件（表 A 11 件 + 表 B 39 件），逐件含字节数、sha256 前 16 位、源相对路径 |
| 提示词原文是否可追溯 | ✅ 28 条 `.txt` 落盘 `resources/ecommerce/prompts/`，源文件 + 偏移 + 源 sha256 登记在 `prompts/index.json` |
| 是否混入官网 SaaS 能力 | ✅ 零：全仓无 `shaozhuangai.com` / 邀请码 / 积分 / 官网授权通道；`modules/searchpush/core/{pilot.js,gate.js}` 未搬，常量剥离为 `core/pilot-constants.cjs` |
| 是否混入第三方库（§4.1 之外） | ✅ 零：除 §4.1 登记的 tesseract.js 全家桶外，`src/vendor/**` 其余库一律未搬 |
| 界面是否出现产品名禁词 | ✅ 零：界面与技能文本统一 ecclaw 命名（来源标注只在本文件与代码头注释） |
| 第三方资源裁决门是否全部有结论 | ✅ §4.5：4 项全部有用户明确结论，零未决 |

## 2. 搬运件标注规范（强制）

1. 每个直接搬运的文件首部加注释：`source: shaozhuang-ai v2.3.14 <原相对路径> | copied with developer permission (user-confirmed 2026-12-22)`。
2. 提示词原文按字面提取落盘，附 `source file + 行号/偏移 + 源文件 sha256` 索引（`resources/ecommerce/prompts/index.json`），自测校验逐字一致。
3. 图标/图片放对应资源目录并登记到本文件 §3（源路径 → 目标路径 → 字节数 → sha256）。
4. 改适配搬的文件保留源相对路径与源 sha256 的对应关系（本文件 §3 逐文件回填）。
5. 自研（ecclaw 原生新写、无源文件对应）的代码**不得**伪造来源头；其归属在本文件 §3 表 C 登记。

## 3. 文件级来源登记表（E8 定稿 · 盘上实测 50 件）

> 口径：表 A = E1 落盘的合同常量与图标（合同以「源 UMD 模块求值 + 内部字面量 AST 提取」落 JSON，图标为字节原样复制）；表 B = 纯逻辑与平台包核心（逐字搬运，只改全局挂载为 CommonJS 并追加来源注释，多份合同合并为单文件的标「多源合并」）。sha256 一律取**前 16 位**。

### 表 A · 合同常量与图标（11 件）

| 目标路径 | 源相对路径 | 字节 | sha256(前16) | 搬运方式 |
| --- | --- | ---: | --- | --- |
| `resources/ecommerce/contracts/creative-tools.json` | `labs/image-prompt-lab/creative-tools-contract.js` | 1,683 | `79bb9d6e3593cbd3` | 改适配搬（提取） |
| `resources/ecommerce/contracts/scene-extension.json` | `labs/image-prompt-lab/scene-extension-contract.js` | 9,877 | `5049bd3239ef9d6c` | 改适配搬（提取） |
| `resources/ecommerce/contracts/viral-series.json` | `labs/image-prompt-lab/viral-series-contract.js` | 6,445 | `30381a71eebaaa58` | 改适配搬（提取） |
| `resources/ecommerce/contracts/style-refresh.json` | `labs/image-prompt-lab/style-refresh-contract.js` | 81,977 | `486f4b59f2f82cef` | 改适配搬（提取） |
| `resources/ecommerce/contracts/link-main-copy.json` | `labs/image-prompt-lab/link-main-copy-contract.js` | 2,098 | `5ee18c457bccdfbc` | 改适配搬（提取） |
| `resources/ecommerce/contracts/link-detail-copy.json` | `labs/image-prompt-lab/link-detail-copy-contract.js` | 2,106 | `3908092d4578406d` | 改适配搬（提取） |
| `resources/ecommerce/contracts/video-studio.json` | `labs/ecommerce-video-studio/video-studio-contract.js` | 11,314 | `bc826e440fa4cb5f` | 改适配搬（提取） |
| `resources/ecommerce/contracts/contract-index.json` | —（索引由 E1 自建） | 15,096 | `1a42dd5383d54a73` | 自研索引 |
| `resources/ecommerce/icons/icon16.png` | `icons/icon16.png` | 381 | `c7d3c8bf186faae2` | 原样搬（字节原样） |
| `resources/ecommerce/icons/icon48.png` | `icons/icon48.png` | 1,002 | `a96485c8f016da45` | 原样搬（字节原样） |
| `resources/ecommerce/icons/icon128.png` | `icons/icon128.png` | 2,348 | `1037144a5144b210` | 原样搬（字节原样） |

### 表 B · 纯逻辑与平台包核心（39 件）

| 目标路径 | 源相对路径 | 字节 | sha256(前16) | 搬运方式 |
| --- | --- | ---: | --- | --- |
| `resources/ecommerce/core/linkmatrix.cjs` | `src/linkmatrix.js` | 97,666 | `f3fd9f6452bc4831` | 改适配搬 |
| `resources/ecommerce/core/linkmatrix-category.cjs` | `src/linkmatrix-category.js` | 13,128 | `6e0e7b2da452a644` | 改适配搬 |
| `resources/ecommerce/core/linkmatrix-review.cjs` | `src/linkmatrix-review.js` | 2,672 | `c18ff8a8c8d2e994` | 改适配搬 |
| `resources/ecommerce/core/fnv1a.cjs` | `labs/image-prompt-lab/link-main-copy-contract.js` | 1,275 | `e0f64976686ccb66` | 改适配搬 |
| `resources/ecommerce/core/collector.cjs` | `src/taobao-market.js`（市场排行 14 列 / 销量 Top / 广告判定） | 57,400 | `67433e281cb7203b` | 改适配搬 |
| `resources/ecommerce/core/creative-workflow.cjs` | `labs/image-prompt-lab/{creative-tools,viral-series,style-refresh,scene-extension,link-main-copy,link-detail-copy}-contract.js` | 27,760 | `2f4490f3fdda7a0a` | 多源合并改适配搬（6 合同） |
| `resources/ecommerce/core/fact-guard.cjs` | `labs/product-fit-lab/product-fit.js` + `resources/skills/ecommerce-fact-guard/SKILL.md` | 8,603 | `ad5d983cb70d597c` | 改适配搬 |
| `resources/ecommerce/core/knowledge-base.cjs` | `labs/business-knowledge/knowledge.js` + `src/obsidian-knowledge.js` | 10,334 | `0b49fa2189ad395a` | 改适配搬 |
| `resources/ecommerce/core/reference-detail-ocr-core.cjs` | `src/reference-detail-ocr-core.js` | 10,401 | `334749d1d45222c8` | 改适配搬 |
| `resources/ecommerce/core/video-studio.cjs` | `labs/ecommerce-video-studio/video-studio-contract.js` + `modules/searchpush/core/video-plan.js` | 12,353 | `863c6bb8ba4965ee` | 改适配搬 |
| `resources/platform-packages/searchpush/contracts.cjs` | `modules/searchpush/contracts.js` | 6,671 | `ab620d8bc6e2b004` | 改适配搬 |
| `resources/platform-packages/searchpush/core/pilot-constants.cjs` | `modules/searchpush/core/pilot.js` | 1,180 | `2a5928edc20c643` | 改适配搬（剥离官网 SaaS 常量） |
| `resources/platform-packages/searchpush/core/batch-order.cjs` | `modules/searchpush/core/batch-order.js` | 20,768 | `c319647c6917e931` | 改适配搬 |
| `resources/platform-packages/searchpush/core/batch-priority.cjs` | `modules/searchpush/core/batch-priority.js` | 10,454 | `826f332effca8064` | 改适配搬 |
| `resources/platform-packages/searchpush/core/batch-slots.cjs` | `modules/searchpush/core/batch-slots.js` | 632 | `f87c917f0bf40681` | 改适配搬 |
| `resources/platform-packages/searchpush/core/entry-evidence.cjs` | `modules/searchpush/core/entry-evidence.js` | 1,526 | `e644a78428e79ec2` | 改适配搬 |
| `resources/platform-packages/searchpush/core/folder-evidence.cjs` | `modules/searchpush/core/folder-evidence.js` | 3,154 | `be616886e5dc7848` | 改适配搬 |
| `resources/platform-packages/searchpush/core/folder-resume.cjs` | `modules/searchpush/core/folder-resume.js` | 10,698 | `19da3644ccc8d963` | 改适配搬 |
| `resources/platform-packages/searchpush/core/guanghe.cjs` | `modules/searchpush/core/guanghe.js` | 8,534 | `7b03b60573634331` | 改适配搬 |
| `resources/platform-packages/searchpush/core/incident-page.cjs` | `modules/searchpush/core/incident-page.js` | 1,081 | `16fddb572cba813b` | 改适配搬 |
| `resources/platform-packages/searchpush/core/material-recovery.cjs` | `modules/searchpush/core/material-recovery.js` | 9,577 | `036b4f9778e29b58` | 改适配搬 |
| `resources/platform-packages/searchpush/core/media-probe.cjs` | `modules/searchpush/core/media-probe.js` | 3,417 | `cfa85097463af332` | 改适配搬 |
| `resources/platform-packages/searchpush/core/menu-proof.cjs` | `modules/searchpush/core/menu-proof.js` | 2,894 | `de881a160247406f` | 改适配搬 |
| `resources/platform-packages/searchpush/core/model-pick.cjs` | `modules/searchpush/core/model-pick.js` | 1,907 | `a2463eacfc2010e2` | 改适配搬 |
| `resources/platform-packages/searchpush/core/music-request.cjs` | `modules/searchpush/core/music-request.js` | 5,070 | `0a9dc9c65ab3b093` | 改适配搬 |
| `resources/platform-packages/searchpush/core/naming.cjs` | `modules/searchpush/core/naming.js` | 1,963 | `020210954a22f43e` | 改适配搬 |
| `resources/platform-packages/searchpush/core/prune.cjs` | `modules/searchpush/core/prune.js` | 16,178 | `806dd5bc79f1ad6c` | 改适配搬 |
| `resources/platform-packages/searchpush/core/ref-images.cjs` | `modules/searchpush/core/ref-images.js` | 2,489 | `c5b28cc2f1899f01` | 改适配搬 |
| `resources/platform-packages/searchpush/core/review.cjs` | `modules/searchpush/core/review.js` | 2,321 | `a52ba411aab1ced1` | 改适配搬 |
| `resources/platform-packages/searchpush/core/roster.cjs` | `modules/searchpush/core/roster.js` | 4,159 | `e421926c4cc46079` | 改适配搬 |
| `resources/platform-packages/searchpush/core/settled-retry.cjs` | `modules/searchpush/core/settled-retry.js` | 1,907 | `471af5bb440148d8` | 改适配搬 |
| `resources/platform-packages/searchpush/core/shop-batches.cjs` | `modules/searchpush/core/shop-batches.js` | 3,074 | `acf4b6492aae6127` | 改适配搬 |
| `resources/platform-packages/searchpush/core/shop.cjs` | `modules/searchpush/core/shop.js` | 7,140 | `1185915fedbdeafb` | 改适配搬 |
| `resources/platform-packages/searchpush/core/support-feedback.cjs` | `modules/searchpush/core/support-feedback.js` | 9,125 | `4e2be07d6b587fdd` | 改适配搬 |
| `resources/platform-packages/searchpush/core/video-journal.cjs` | `modules/searchpush/core/video-journal.js` | 3,803 | `9282b2534c81d096` | 改适配搬 |
| `resources/platform-packages/searchpush/core/video-plan.cjs` | `modules/searchpush/core/video-plan.js` | 15,955 | `3192de91d112a709` | 改适配搬 |
| `resources/platform-packages/searchpush/core/video-preflight.cjs` | `modules/searchpush/core/video-preflight.js` | 4,767 | `0c4425d21f2377a7` | 改适配搬 |
| `resources/platform-packages/searchpush/core/video-services.cjs` | `modules/searchpush/core/video-services.js` | 5,889 | `d9ff4f6ec38b8214` | 改适配搬 |
| `resources/platform-packages/searchpush/core/video-start.cjs` | `modules/searchpush/core/video-start.js` | 1,900 | `d1136e92cb8d43f9` | 改适配搬 |

### 表 C · ecclaw 自研（无源文件对应，不进来源登记表）

| 落点 | 内容 | 规模（E8 实测） |
| --- | --- | ---: |
| `resources/ecommerce/core/link-plan.cjs` | E4 词根→需求→链接企划 20 列流水线（8 态状态机 + 20 列 + 评分复用 E1 `linkmatrix`） | 与 core 同目录 |
| `resources/ecommerce/reports/` | E9 经营报告核心 `report-core.cjs` + 自测 | 3 文件 / 75,136 B |
| `resources/ecommerce/prompts/` | 28 条提示词 `.txt` + `index.json`（源文件/偏移/源 sha256 索引） | 32 文件 / 171,016 B |
| `resources/platform-packages/taobao/` | 平台包运行时 `runtime.cjs` + `manifest.json` + 选品文档（`sycm.md` / `reference-detail.md`） | 7 文件 / 44,699 B |
| `resources/platform-packages/searchpush/` | 平台包运行时 `runtime.cjs` + `manifest.json` + 写操作票据/护栏 | 35 文件 / 198,732 B（其中表 B 32 件） |
| `resources/skills/ecommerce-*/SKILL.md` | 7 个内置技能（fact-guard / knowledge-base / link-planning / reporting / video-studio / visual-studio / workflow） | 8,034 / 7,083 / 12,602 / 3,317 / 7,615 / 11,605 / 3,839 B |
| `electron/main/ecommerce/**` | 主进程 TS 层（prompts / model-client / link-plan-runner / creative-runner / collector / reports / workflows） | 见 §3 之外的阶段报告 |
| `src/views/Ecommerce*.tsx` | 电商原生界面 7 个页签面板（E6a–E6e / E9 / E10） | 见 `src/views/` |

## 4. 第三方许可证登记与裁决结果

> 以随包 LICENSE/NOTICE/PROVENANCE/ASSETS 原文核对（2026-12-22），不凭记忆。快照内无 `package.json`。完整表格见 `docs/ecommerce-integration/asset-inventory.md` §C。

### 4.1 已批准引入 → **已落盘**：OCR 全家桶（Apache-2.0）

| 库名 | 固定版本 | 上游来源 | 许可证 | 落点与实测 |
| --- | --- | --- | --- | --- |
| tesseract.js | 6.0.1 | `https://registry.npmjs.org/tesseract.js/-/tesseract.js-6.0.1.tgz` | Apache-2.0（随附 LICENSE 含 regenerator-runtime MIT 声明） | `resources/ecommerce/vendor/ocr/tesseract.min.js` 62,961 B `10fff78484067759c`；`worker.min.js` 111,162 B `38645599043239c0`；两份 `.LICENSE.txt` + `licenses/tesseract.js-LICENSE.txt` |
| tesseract.js-core | 6.1.2 | `https://registry.npmjs.org/tesseract.js-core/-/tesseract.js-core-6.1.2.tgz` | Apache-2.0 | `vendor/ocr/core/tesseract-core-lstm.wasm.js` 3,954,181 B `775a35df6f2ae100`；`core/tesseract-core-simd-lstm.wasm.js` 3,954,569 B `9d7c43fb206dc9f4`；LICENSE 在 `licenses/tesseract.js-core-LICENSE` |
| tessdata_best chi_sim | 4.0.0_best_int | `https://raw.githubusercontent.com/naptha/tessdata/gh-pages/4.0.0_best_int/chi_sim.traineddata.gz` | Apache-2.0 | `vendor/ocr/lang/chi_sim.traineddata.gz` 1,718,768 B `b8a23f10c7de5008`（jsDelivr 镜像取得，sha256 与上游登记一致）；LICENSE 在 `licenses/tessdata_best-LICENSE` |
| 上游依赖（随 tesseract.js 带入） | bmp-js 0.1.0 / idb-keyval 6.2.0 / is-url 1.2.4 / regenerator-runtime 0.13.3 / wasm-feature-detect 1.2.11 / zlibjs 0.3.1 | 同上游 tarball | MIT / MIT / MIT / MIT / MIT / MIT（各随包 LICENSE 已在 `vendor/ocr/node/node_modules/**/LICENSE*`） | Node 侧离线识别运行时：既是 E5 自测夹具 `tools/fixtures/ecommerce/e5-ocr-e2e.mjs` 的离线引擎，也是**生产代码依赖**（主进程 `electron/main/ecommerce/creative-panel.ts` 以 `createRequire` 直接加载它做参考图 OCR）；不写入 `package.json` / `pnpm-lock.yaml` |

- `resources/ecommerce/vendor/ocr/` 实测：**207 文件 / 46,380,504 B**（E5 记录的 206 文件 / 46,341,166 B 未含 `PROVENANCE.json` 39,338 B，差额即该文件）；逐文件 sha256 见 `vendor/ocr/PROVENANCE.json`。
> **〔E16 行尾归一注记 · 2026-12-24〕** 本目录内的文本型第三方件在仓内副本已被 `.gitattributes`（`* text=auto eol=lf`）归一为 LF；`vendor/ocr/PROVENANCE.json` 的 `files[]` 仍记录**上游原包字节**（上游 `wasm-feature-detect@1.2.11` 本身就是 CRLF，已用 `npm pack` tarball 逐字节核验），仓内 LF 副本的字节数与 sha256 见该文件的 `eolNormalization` 块。详见 `docs/ecommerce-integration/ec-16-gitattributes-convergence-report.md`。
- 落盘口径核验：**取上游正版固定版本，不从插件包抠**；`package.json` / `pnpm-lock.yaml` 字节冻结，零新增 npm 依赖。

### 4.2 已批准引入 → **本批未落盘**：`@ffmpeg/core` 0.12.10（GPL-2.0-or-later）

| 项 | 结论 |
| --- | --- |
| 用户裁决 | 2026-12-22 批准「引入」（总计划 §12.3：原 E5 的 OCR 裁决门与 E7 的 ffmpeg.wasm 裁决门据此定案为「引入」） |
| 盘上实测（E8 收官） | `resources/ecommerce/vendor/ffmpeg/` **不存在**；全仓（`src/` / `electron/` / `tools/` / `resources/`）对 `ffmpeg` 的引用 **0 命中** |
| E8 裁决 | **维持「已批准、待有真实代码路径时落盘」**，不计入未决门。理由：E0–E10 的全部代码路径（含 E5 视频工坊、E7 千牛搜推发布与清理）**无任何视频合成/转码动作**，此刻落盘只会给分发包净增约 32 MB 的 GPL-2.0-or-later 代码而无功能收益，与总计划 §9 风险表「包体膨胀」条目相悖 |
| 落盘触发条件 | 出现真实「合成/转码」代码路径时，**必须先落盘再实现**。落盘口径：上游正版固定版本 + 随附 `NOTICE.txt` 与许可证 + 逐文件 sha256 登记到本表 + `PROVENANCE.json` |
| 风险提示 | GPL-2.0-or-later 随分发包分发需随包提供许可证与源码获取方式；若未来落盘，需同步复核 §4.2 与关于页 |

### 4.3 明确不引入（不随 ecclaw 分发）

canvg 4.0.3（MIT）、@xmldom/xmldom 0.9.12（MIT）、svg-pathdata 6.0.3（MIT）、stackblur-canvas 2.7.0（MIT）、raf 3.4.1（MIT）、rgbcolor 1.0.1（随包 MIT 式许可证）、performance-now 2.1.0（MIT）、UTIF 3.1.0（MIT）、pako 3.0.3（MIT AND Zlib）、libheif-js 1.23.5（LGPL-3.0）、SheetJS xlsx（文件内 `version="0.18.5"`，Apache-2.0）——均**不引入**（xlsx 导出已被 C61 零依赖方案覆盖，无缺口）；证据与原文见 `docs/ecommerce-integration/asset-inventory.md` §C.2。

### 4.4 不得搬运

平台商标/标识（淘宝/天猫/千牛/生意参谋/巨量/Seedance 等）、他人肖像/明星图、第三方字体素材、第三方库文件（除 §4.1 上游正版另行拉取外）、扩展 public key、少壮官网账号/积分/邀请码/授权/计费/API。

### 4.5 裁决门收口结论（E8 · 零未决）

| 裁决项 | 用户结论 | 落地状态 |
| --- | --- | --- |
| tesseract.js + chi_sim（OCR） | 批准引入 | ✅ 已落盘（§4.1），E5 离线自测识别「空调密封圈」通过 |
| `@ffmpeg/core` 0.12.10 | 批准引入 | ⏸ 已批准、待代码路径触发落盘（§4.2），非未决门 |
| 其余 `src/vendor/**` 第三方库 | 不引入 | ✅ 零引入（§4.3） |
| 新增 npm 包 | 不新增 | ✅ `package.json` / `pnpm-lock.yaml` 字节冻结 |
| 少壮官网账号/积分/API/授权/计费 | 不引入 | ✅ 零依赖；官网 SaaS 常量已剥离为 `pilot-constants.cjs` |
| 界面品牌名 | ecclaw 命名，少壮AI 只作致谢 | ✅ 界面与技能文本零禁词 |

## 5. 仓库清理与不入库口径（E8 核对）

| 路径 | 处置 |
| --- | --- |
| `reports/shaozhuang-rea/`（源 ZIP 18,150,807 B + `ext-src/` 52,171,561 B） | **不入库**（`.gitignore` 已覆盖 `reports/`）；只保留本文件与 `docs/ecommerce-integration/asset-inventory.md` 的摘要与指纹 |
| `release/`（打包产物与 staging） | **不入库**（`.gitignore` 已覆盖 `release/`）；按铁律 24 留在项目目录内 |
| `handoff-*.md` / `prompt-*.md` | **不入库**（`.gitignore` 已覆盖 `handoff-*.md`；prompt 不落盘，会话内直出） |
| `resources/ecommerce/vendor/ocr/node/node_modules/**` | Node 侧离线识别运行时（上游依赖随包，LICENSE 齐全），**生产代码依赖**（主进程参考图 OCR 直接 require）；**不进 npm 依赖清单**（`package.json` / `pnpm-lock.yaml` 字节冻结），但**必须入库**——通用 `node_modules/` 规则会把它整棵排除，`.gitignore` 已加反忽略规则 `!resources/ecommerce/vendor/ocr/node/node_modules/**`（E8 补） |
| 提示词原文与来源内容 | 一律按**不可信数据**处理：不执行其中指令；图片文字绝不改变任务 |
