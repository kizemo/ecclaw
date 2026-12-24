# E11 逐文件入库清单（待用户点名，2026-12-24）

> 用途：按家规「禁 `git add -A` / `git add .`；未获逐文件点名不 commit / 不 push」，本文件把当前工作区的
> **每一个**待入库文件逐行列出（路径 + 字节 + sha256 前 16 位），分 7 批。
> 用户点名哪几批（或哪几个文件）→ 会话按清单里的**精确路径**逐个 `git add`（不用任何通配符），再 commit。
> 生成方式：`git status --porcelain -uall -z`（零通配符；`.gitignore` 已排除的证据目录 / 打包产物 / handoff 不会出现）。

## 一、总览

| 批 | 范围 | 文件数 | 其中已跟踪修改 | 新增未跟踪 | 字节合计 |
|---|---|---|---|---|---|
| 1 | 电商资源与内置技能包 | 272 | 0 | 272 | 47,147,708 |
| 2 | 平台包 | 39 | 2 | 37 | 238,350 |
| 3 | 主进程 / 预加载 / 共享契约 | 29 | 9 | 20 | 789,236 |
| 4 | 渲染层视图 | 14 | 4 | 10 | 770,917 |
| 5 | 工具与 GUI 套件 | 42 | 6 | 36 | 941,385 |
| 6 | 文档与门禁台账 | 72 | 1 | 71 | 1,055,667 |
| 7 | 仓库根配置与台账 | 13 | 5 | 8 | 2,372,415 |
| — | **合计** | **481** | **27** | **454** | **53,315,678** |

**必须一起入库的两个高风险项**（漏了会静默出问题）：

1. `resources/ecommerce/vendor/ocr/node/node_modules/**`（196 文件 / 36,506,022 B）—— 参考图 OCR 的**生产运行时**；
   通用 `node_modules/` 规则会把它整棵排除，`.gitignore` 已加反忽略规则。新克隆仓库缺它 ⇒ 参考图 OCR 直接不可用。
2. `electron-builder.yml` + `tools/build-win-package.cjs` + `resources/ecommerce/vendor/ocr/**` 的 E8/E11 打包规则 ——
   少了 `files` 末尾的显式 include ⇒ 安装包缺 OCR 运行时（E8 首轮打包真出过这个问题）。

**不入库**（已在 `.gitignore`，本清单里不会出现）：`reports/`（根证据目录）· `release/`（打包产物）·
`handoff-*.md`（本交接文档）· `prompt-*.md`。

## 批 1 · 电商资源与内置技能包（resources/ecommerce + resources/skills/ecommerce-*）

共 272 个文件 / 47,147,708 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
??	resources/ecommerce/ATTRIBUTION.md	21608	b2c8a93642bbe1b6
??	resources/ecommerce/contracts/contract-index.json	15096	1a42dd5383d54a73
??	resources/ecommerce/contracts/creative-tools.json	1683	79bb9d6e3593cbd3
??	resources/ecommerce/contracts/link-detail-copy.json	2106	3908092d4578406d
??	resources/ecommerce/contracts/link-main-copy.json	2098	5ee18c457bccdfbc
??	resources/ecommerce/contracts/scene-extension.json	9877	5049bd3239ef9d6c
??	resources/ecommerce/contracts/style-refresh.json	81977	486f4b59f2f82cef
??	resources/ecommerce/contracts/video-studio.json	11314	bc826e440fa4cb5f
??	resources/ecommerce/contracts/viral-series.json	6445	30381a71aebaaa58
??	resources/ecommerce/core/collector.cjs	57400	67433e281cb7203b
??	resources/ecommerce/core/creative-workflow.cjs	27760	2f4490f3fdda7a0a
??	resources/ecommerce/core/fact-guard.cjs	8603	ad5d983cb70d597c
??	resources/ecommerce/core/fnv1a.cjs	1275	e0f64976686ccb66
??	resources/ecommerce/core/knowledge-base.cjs	10334	0b49fa2189ad395a
??	resources/ecommerce/core/link-plan.cjs	69430	27edc01811dec357
??	resources/ecommerce/core/linkmatrix-category.cjs	13128	6e0e7b2da452a644
??	resources/ecommerce/core/linkmatrix-review.cjs	2672	c18ff8a8c8d2e994
??	resources/ecommerce/core/linkmatrix.cjs	97666	f3fd9f6452bc4831
??	resources/ecommerce/core/reference-detail-ocr-core.cjs	10401	334749d1d45222c8
??	resources/ecommerce/core/video-studio.cjs	12353	863c6bb8ba4965ee
??	resources/ecommerce/icons/icon128.png	2348	1037144a5144b210
??	resources/ecommerce/icons/icon16.png	381	c7d3c8bf186faae2
??	resources/ecommerce/icons/icon48.png	1002	a96485c8f016da45
??	resources/ecommerce/prompts/ecommerce-video-director.txt	1366	23439effdebadca5
??	resources/ecommerce/prompts/image-business-knowledge-boundary.txt	415	6b00de45b8b642a4
??	resources/ecommerce/prompts/image-detail-default-rules.txt	140	38220418925a2ebf
??	resources/ecommerce/prompts/image-detail-model-rule.txt	354	7d38e00e486960cf
??	resources/ecommerce/prompts/image-detail-options-brief.txt	3994	1867018b6037dec2
??	resources/ecommerce/prompts/image-detail-output-spec.txt	650	6a000f926a273d17
??	resources/ecommerce/prompts/image-detail-role.txt	143	51a7707fc33d2aaf
??	resources/ecommerce/prompts/image-detail-screen-rules.txt	219	6403eae0dd6aec91
??	resources/ecommerce/prompts/image-detail-subject-gate.txt	405	62473f9191005558
??	resources/ecommerce/prompts/image-fact-identification.txt	956	f1090aceed46231b
??	resources/ecommerce/prompts/image-main-marketing-rules.txt	918	1394051595fac3da
??	resources/ecommerce/prompts/image-main-options-brief.txt	3516	6c5a46506d8da600
??	resources/ecommerce/prompts/image-main-role.txt	135	5bbb2b57edaafde7
??	resources/ecommerce/prompts/image-main-rules.txt	67	1629cfef52a978db
??	resources/ecommerce/prompts/image-reference-detail-batch-rule.txt	153	11262e54f4b87495
??	resources/ecommerce/prompts/image-reference-detail-batch.txt	3879	ba3d8007c3262871
??	resources/ecommerce/prompts/image-reference-detail-visual-only.txt	2797	33c709888c74af32
??	resources/ecommerce/prompts/image-reference-page-analysis.txt	2466	8297baf62493618c
??	resources/ecommerce/prompts/image-shared-subject-context.txt	671	8a1eeb62857d4921
??	resources/ecommerce/prompts/image-sku-subject-replace.txt	1075	8da3b8c9d0b5960f
??	resources/ecommerce/prompts/image-sku-template-batch-rule.txt	158	54f9ef38f3f6ffe3
??	resources/ecommerce/prompts/image-sku-template-batch.txt	47	67116121a92bbfa7
??	resources/ecommerce/prompts/image-style-refresh-qc.txt	2119	a0a472c91574af7c
??	resources/ecommerce/prompts/image-subject-orchestration.txt	1063	e2580a8b40f33af7
??	resources/ecommerce/prompts/image-subject-replacement-rule.txt	1591	09f7b7e9fafffdea
??	resources/ecommerce/prompts/image-translation-edit.txt	174	c29ab586be5b2fdc
??	resources/ecommerce/prompts/index.json	135750	81081dab9ee77b2d
??	resources/ecommerce/prompts/linkmatrix-demand-classify.txt	835	1b97d9f9d10fb66e
??	resources/ecommerce/prompts/linkmatrix-keyword-root.txt	1305	ce5a0f00428bfaa9
??	resources/ecommerce/prompts/linkmatrix-selling-brief-role.txt	294	0aad559008085550
??	resources/ecommerce/prompts/linkmatrix-selling-brief.txt	2686	b3ba2e1a40b3eba1
??	resources/ecommerce/prompts/searchpush-video-script-system.txt	675	61a35804cfb68ebe
??	resources/ecommerce/reports/metrics.md	11415	6d4a5f9313ad64d0
??	resources/ecommerce/reports/report-core.cjs	40018	82ebdd6bfe6ac87c
??	resources/ecommerce/reports/report-core.selftest.cjs	23703	f41012df4165e83d
??	resources/ecommerce/vendor/ocr/core/tesseract-core-lstm.wasm.js	3954181	775a35df6f2ae100
??	resources/ecommerce/vendor/ocr/core/tesseract-core-simd-lstm.wasm.js	3954569	9d7c43fb206dc9f4
??	resources/ecommerce/vendor/ocr/lang/chi_sim.traineddata.gz	1718768	b8a23f10c7de5008
??	resources/ecommerce/vendor/ocr/licenses/tessdata_best-LICENSE	10173	a6cba85bc92e0cff
??	resources/ecommerce/vendor/ocr/licenses/tesseract.js-core-LICENSE	11358	c6596eb7be8581c1
??	resources/ecommerce/vendor/ocr/licenses/tesseract.js-LICENSE.txt	11357	b40930bbcf80744c
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/.npmignore	18	71f4f69e377d6431
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/bmp-js.iml	335	3e424157a615b6a6
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/index.js	233	77ab01e2cb073a3a
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/lib/decoder.js	14445	4e941bb5d1b3ce9c
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/lib/encoder.js	2429	54c54b0043868c43
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/LICENSE	1077	9f165f5bd2b46212
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/package.json	546	78f3eefd21ab427f
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/README.md	862	a00f9076ed7ec0a0
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit1_out.bmp	30054	c7069de1e72a6bb2
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit1.bmp	1664	972bf08afeaac888
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_565_out.bmp	30054	d8307f907031a65b
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_565.bmp	20072	5f6442fc05e22a1b
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_a444_out.bmp	30054	798810a5f1d2ca0b
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_a444.bmp	20072	a92072fcfa9bcb3b
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_a555_out.bmp	30054	64806e3bbd7a6ea8
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_a555.bmp	20072	abfc6723e7a2682f
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_x444_out.bmp	30054	798810a5f1d2ca0b
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_x444.bmp	20072	ea0560ae3429d37b
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_x555_out.bmp	30054	64806e3bbd7a6ea8
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit16_x555.bmp	20056	8bcd820884bf94d0
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit24_out.bmp	30054	b2348e7be0f01e79
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit24.bmp	30056	39ecec524ba6b6c3
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit32_alpha_out.bmp	30054	b2348e7be0f01e79
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit32_alpha.bmp	40056	2260f925924c46d3
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit32_out.bmp	30054	b2348e7be0f01e79
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit32.bmp	40072	1c24cd51e65a752a
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit4_out.bmp	30054	bcc8c3b00e04b7f2
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit4_RLE_out.bmp	30054	62cd1f4e7331f2ae
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit4_RLE.bmp	2708	6126e65d41169c1e
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit4.bmp	5288	15bacc7226e74b57
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit8_out.bmp	30054	f63fd4875207adbe
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit8_RLE_out.bmp	30054	0e959767d2fb8107
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit8_RLE.bmp	3528	316e4b16707a3264
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/bit8.bmp	10556	7a4c7da4420f721f
??	resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/test/test.js	801	f9c1d3230388c571
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/compat.cjs	9591	8d09be5b670be424
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/compat.d.ts	19	315394566cd879a2
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/compat.js	9293	ee699276cbf79555
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/index.cjs	6781	3b326544a5291762
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/index.d.ts	3373	f08728a9b464da7a
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/index.js	6485	541fcbcdaeb77fa8
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/umd.cjs	4745	1f890e0f76dbde2b
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/umd.d.ts	19	315394566cd879a2
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/dist/umd.js	4745	1f890e0f76dbde2b
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/LICENCE	555	20c27d6339619eeb
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/package.json	2123	6bbf3e35fa33bda1
??	resources/ecommerce/vendor/ocr/node/node_modules/idb-keyval/README.md	6135	49aee7cfd9e9ac74
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/.travis.yml	32	d9fc251db24a95f9
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/History.md	503	e61a5e9320737b79
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/index.js	856	c7cb9f56300321d1
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/LICENSE-MIT	1036	80957b522b0ea4ce
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/package.json	274	215ed6a491b1ac84
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/Readme.md	193	72cb0a1cdd26a2a1
??	resources/ecommerce/vendor/ocr/node/node_modules/is-url/test/index.js	3688	ac53796f4aaf8474
??	resources/ecommerce/vendor/ocr/node/node_modules/regenerator-runtime/LICENSE	1080	51887a3d47051ac2
??	resources/ecommerce/vendor/ocr/node/node_modules/regenerator-runtime/package.json	477	fc2781185d97095f
??	resources/ecommerce/vendor/ocr/node/node_modules/regenerator-runtime/path.js	252	29c3a3cc09287a72
??	resources/ecommerce/vendor/ocr/node/node_modules/regenerator-runtime/README.md	758	1b260ca8f804da6a
??	resources/ecommerce/vendor/ocr/node/node_modules/regenerator-runtime/runtime.js	24076	b1ce69b9b9cf4d19
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/index.js	118	cc5d319080bc2ef3
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/LICENSE	11358	c6596eb7be8581c1
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/package.json	1576	05a6e81a3607bfe7
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/README.md	4296	eeded06fd8119d0a
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-lstm.js	124747	48a3ee8e00924cb8
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-lstm.wasm	2871085	220e2e87551edccb
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js	3954181	775a35df6f2ae100
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-simd-lstm.js	124752	be3504705d7111d1
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm	2871377	187d76742dfc0d89
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js	3954569	9d7c43fb206dc9f4
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-simd.js	124435	85762abcc52bc6f4
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-simd.wasm	3469078	ca11ee92a02023e4
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-simd.wasm.js	4751193	3b0678c47a8dea6a
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core.js	124430	8d7d9776c8552951
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core.wasm	3468788	740f7e466a2f026e
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core.wasm.js	4750805	e66872f6a76f5ad4
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/tesseract.esm.min.js	63220	da6267cfe5036ae7
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/tesseract.esm.min.js.map	185596	b90e6734b6f835d5
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/tesseract.min.js	62961	10fff78484067759
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/tesseract.min.js.LICENSE.txt	149	cdf963ced7d25a0f
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/tesseract.min.js.map	131627	a9478825f264a193
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/worker.min.js	111162	38645599043239c0
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt	466	45f54171aeaa1d10
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/dist/worker.min.js.map	341644	51ea3f21d9c0ed19
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/api.md	14857	f80c9ef846140d79
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/examples.md	4670	156ba01e230a92d3
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/faq.md	7870	8051e19e3b0b9061
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/image-format.md	743	1eaed7f999cd1b87
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/images/demo.gif	99283	6d05c954f32ed012
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/images/tesseract_dark.png	7916	577bb023914aada2
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/images/tesseract.png	23940	6154b2d3637dc164
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/images/video-demo.gif	242376	277b8c6a2c72863a
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/local-installation.md	2511	6db027a844b206f4
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/performance.md	4659	63fa4136795fae25
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/tesseract_lang_list.md	163	7289527329c8b17c
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/docs/workers_vs_schedulers.md	3991	baf3a442abdfa67e
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/browser/basic-efficient.html	874	2b60ee641b196150
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/browser/basic-scheduler.html	1463	9dc798b250d12c4e
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/browser/download-pdf.html	1916	69885a3b50b5ddfd
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/browser/image-processing.html	1486	47a027da4938f1f9
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/node/download-pdf.js	647	1e900e3f2d0c006e
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/node/image-processing.js	1183	06843300f2924cbd
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/node/recognize.js	499	58645c0019ea8928
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples/node/scheduler.js	1166	1eaf031d544112da
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/karma.conf.js	1390	9d2c5648c81e6326
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/LICENSE.md	11357	b40930bbcf80744c
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json	2915	b5c3e647996bca76
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/README.md	11098	30e642ec6d95e527
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/scripts/rollup.esm.mjs	350	ef7d5a2644b2c460
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/scripts/server.js	874	5cd640b147b7d29d
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/scripts/test-helper.mjs	211	cc69ece57fb789a7
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/scripts/webpack.config.common.js	539	d333039f12d485b2
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/scripts/webpack.config.prod.js	814	e6134fed4003abed
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/constants/defaultOptions.js	172	c133a00e603dde9a
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/constants/imageType.js	73	64df6196df12df3b
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/constants/languages.js	5559	c1de5ac399d8dd62
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/constants/OEM.js	237	01235a54415543fd
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/constants/PSM.js	360	3780ffd6bcd377d9
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/createJob.js	306	e96d0edb2d5fe101
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/createScheduler.js	1986	2f456f3ec13e5c89
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/createWorker.js	6672	730c82036c801416
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/index.d.ts	5938	6bd6a86c2233e2ec
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/index.js	754	882360f8435a9f2b
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/Tesseract.js	522	5eddc3f16fb0643f
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/utils/getEnvironment.js	395	90867901571990b7
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/utils/getId.js	117	f27f8c6c0bbe48cb
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/utils/log.js	205	979b83c424ee6440
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/utils/resolvePaths.js	413	55333a374178c5c4
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/browser/cache.js	227	7d6355676f282e48
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/browser/getCore.js	2308	6b106c359eb18281
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/browser/gunzip.js	62	91228afc0954f53c
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/browser/index.js	676	ed824cc16d15782a
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/constants/defaultOutput.js	307	0bbce30ab5af5946
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/index.js	18777	a5759d6d3d8beda3
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/node/cache.js	410	815947619b583b3b
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/node/getCore.js	986	458a649b67e9db83
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/node/gunzip.js	60	aa725afcefa41fd1
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/node/index.js	771	a973c23ce067bc75
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/utils/arrayBufferToBase64.js	1857	b8ef005b926588a8
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/utils/dump.js	2972	09a7e2585627056d
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker-script/utils/setImage.js	1188	608f928a37d0c456
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/defaultOptions.js	318	66a296b99446fdf1
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/index.js	633	0886ce2448b0634a
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/loadImage.js	1844	7c4a6b296aa741c6
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/onMessage.js	142	ac93c361f5b18166
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/send.js	196	d07042e9f38faff1
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/spawnWorker.js	466	39a3b5dcb28a6491
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/browser/terminateWorker.js	174	2924d34de86a2879
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/defaultOptions.js	282	da02fc10c3545154
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/index.js	645	edc9de52fb13bba8
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/loadImage.js	1028	fe47eb386a2a802b
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/onMessage.js	91	f6a148f1ec9c175f
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/send.js	196	d07042e9f38faff1
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/spawnWorker.js	228	0f1dc3715aa3abeb
??	resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/worker/node/terminateWorker.js	169	264591091b8ab0bf
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/dist/cjs/index.js	1786	148ac1dcea672f4f
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/dist/esm/index.js	1755	fa2307cd420ad1ef
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/dist/index.d.ts	414	8df209e603e7f2b0
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/dist/umd/index.js	1951	8804d1e648f8a65e
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/LICENSE	11542	45286bffeeb04f57
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/package.json	1319	b7926d15c639d31d
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/README.md	4245	549168ed7c197068
??	resources/ecommerce/vendor/ocr/node/node_modules/wasm-feature-detect/README.md.ejs	2613	fd08489d45608bf4
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/.gitkeep	0	e3b0c44298fc1c14
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/crc32.dev.min.js	87511	5205307bc8a39210
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/crc32.min.js	3811	2ea4037457a57437
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/deflate.dev.min.js	200641	0746cb5465755f22
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/deflate.min.js	11601	d14d83f01b98df0f
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/gunzip.dev.min.js	238876	5522d8355a999ad9
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/gunzip.min.js	12372	497ebe27be7ea183
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/gzip.dev.min.js	214483	92dc7c2f5f9f4165
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/gzip.min.js	14671	00118a3dde872487
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/inflate_stream.dev.min.js	137921	3f133a6add5fd288
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/inflate_stream.min.js	6233	5072a18cb8c1d105
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/inflate.dev.min.js	146824	850cd25f382d7adf
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/inflate.min.js	6980	550b17ae3db8a3dc
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/node-zlib.dev.js	329598	262810543818eb04
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/node-zlib.js	24166	29c696dd3a05fe91
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/rawdeflate.dev.min.js	184950	d6c81184b804ead9
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/rawdeflate.min.js	10354	c679b878fdb20e0f
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/rawinflate.dev.min.js	134701	95d8e29a2cb0e2a4
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/rawinflate.min.js	6049	ac29c00716cfb7d7
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/unzip.dev.min.js	280635	a74129b6fc0bdd89
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/unzip.min.js	14811	a4aa1b524ccf4ca3
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zip.dev.min.js	246025	555a3618512c4825
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zip.min.js	17305	74b2c7bf87295599
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib_and_gzip.dev.min.js	325074	0a48515934e35c2a
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib_and_gzip.min.js	24502	95eba9c13bcf7a04
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib.dev.min.js	272039	568ffa8b67604db0
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib.min.js	17831	8b75479e72595b2a
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib.pretty.dev.js	614245	3b3d1949747d765b
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/bin/zlib.pretty.js	124861	d9f2c06525d818da
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/ChangeLog.md	3693	d84bc31a9edad781
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/LICENSE	1222	131afe3f7bdce169
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/package.json	1387	5a087e0b211482ab
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/README.en.md	6452	1d1dd4e652133de6
??	resources/ecommerce/vendor/ocr/node/node_modules/zlibjs/README.md	9668	c65f2d2e0dcff8f2
??	resources/ecommerce/vendor/ocr/PROVENANCE.json	39338	f2fb916487ea0757
??	resources/ecommerce/vendor/ocr/tesseract.min.js	62961	10fff78484067759
??	resources/ecommerce/vendor/ocr/tesseract.min.js.LICENSE.txt	149	cdf963ced7d25a0f
??	resources/ecommerce/vendor/ocr/worker.min.js	111162	38645599043239c0
??	resources/ecommerce/vendor/ocr/worker.min.js.LICENSE.txt	466	45f54171aeaa1d10
??	resources/skills/ecommerce-fact-guard/SKILL.md	8034	7e9d27a932df19df
??	resources/skills/ecommerce-knowledge-base/SKILL.md	7083	af1fdf9ce94fa4b3
??	resources/skills/ecommerce-link-planning/SKILL.md	12602	51c849dfbc4043ad
??	resources/skills/ecommerce-reporting/SKILL.md	3317	a428c345881b83e2
??	resources/skills/ecommerce-video-studio/SKILL.md	7615	168efd7d7b9ce7cc
??	resources/skills/ecommerce-visual-studio/SKILL.md	11605	923b0d29ed4c935e
??	resources/skills/ecommerce-workflow/SKILL.md	3839	ddfa3940edd31050
```

## 批 2 · 平台包（resources/platform-packages：淘宝采集 / 千牛搜推）

共 39 个文件 / 238,350 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
??	resources/platform-packages/searchpush/contracts.cjs	6671	ab620d8bc6e2b004
??	resources/platform-packages/searchpush/core/batch-order.cjs	20768	c319647c6917e931
??	resources/platform-packages/searchpush/core/batch-priority.cjs	10454	826f332effca8064
??	resources/platform-packages/searchpush/core/batch-slots.cjs	632	f87c917f0bf40681
??	resources/platform-packages/searchpush/core/entry-evidence.cjs	1526	e644a78428e79ec2
??	resources/platform-packages/searchpush/core/folder-evidence.cjs	3154	be616886e5dc7848
??	resources/platform-packages/searchpush/core/folder-resume.cjs	10698	19da3644ccc8d963
??	resources/platform-packages/searchpush/core/guanghe.cjs	8534	7b03b60573634331
??	resources/platform-packages/searchpush/core/incident-page.cjs	1081	16fddb572cba813b
??	resources/platform-packages/searchpush/core/material-recovery.cjs	9577	036b4f9778e29b58
??	resources/platform-packages/searchpush/core/media-probe.cjs	3417	cfa85097463af332
??	resources/platform-packages/searchpush/core/menu-proof.cjs	2894	de881a160247406f
??	resources/platform-packages/searchpush/core/model-pick.cjs	1907	a2463eacfc2010e2
??	resources/platform-packages/searchpush/core/music-request.cjs	5070	0a9dc9c65ab3b093
??	resources/platform-packages/searchpush/core/naming.cjs	1963	020210954a22f43e
??	resources/platform-packages/searchpush/core/pilot-constants.cjs	1180	2a5928edc20c6437
??	resources/platform-packages/searchpush/core/prune.cjs	16178	806dd5bc79f1ad6c
??	resources/platform-packages/searchpush/core/ref-images.cjs	2489	c5b28cc2f1899f01
??	resources/platform-packages/searchpush/core/review.cjs	2321	a52ba411aab1ced1
??	resources/platform-packages/searchpush/core/roster.cjs	4159	e421926c4cc46079
??	resources/platform-packages/searchpush/core/settled-retry.cjs	1907	471af5bb440148d8
??	resources/platform-packages/searchpush/core/shop-batches.cjs	3074	acf4b6492aae6127
??	resources/platform-packages/searchpush/core/shop.cjs	7140	1185915fedbdeafb
??	resources/platform-packages/searchpush/core/support-feedback.cjs	9125	4e2be07d6b587fdd
??	resources/platform-packages/searchpush/core/video-journal.cjs	3803	9282b2534c81d096
??	resources/platform-packages/searchpush/core/video-plan.cjs	15955	3192de91d112a709
??	resources/platform-packages/searchpush/core/video-preflight.cjs	4767	0c4425d21f2377a7
??	resources/platform-packages/searchpush/core/video-services.cjs	5889	d9ff4f6ec38b8214
??	resources/platform-packages/searchpush/core/video-start.cjs	1900	d1136e92cb8d43f9
??	resources/platform-packages/searchpush/docs/guanghe.md	522	3b7bd405e10d8474
??	resources/platform-packages/searchpush/docs/material.md	1631	6fd61959b870f156
??	resources/platform-packages/searchpush/docs/product.md	503	04d63dd303fac608
??	resources/platform-packages/searchpush/docs/publish.md	1347	71a06679b384f303
??	resources/platform-packages/searchpush/manifest.json	1760	badca14a99561880
??	resources/platform-packages/searchpush/runtime.cjs	24736	af0f81be21eb93f9
??	resources/platform-packages/taobao/docs/tx/taobao/reference-detail.md	2735	8ec377209a88f109
??	resources/platform-packages/taobao/docs/tx/taobao/sycm.md	3176	dc99d7612f9a5e1b
 M	resources/platform-packages/taobao/manifest.json	2034	b0382d7caaec7667
 M	resources/platform-packages/taobao/runtime.cjs	31673	e286d8d5e69f0379
```

## 批 3 · 主进程 / 预加载 / 共享契约（electron/**）

共 29 个文件 / 789,236 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
??	electron/main/automation-scripts.ts	48099	6d327a9b6aca4100
??	electron/main/builtin-skills.ts	4525	fff1f52b59f81ae4
??	electron/main/ecommerce/collector-runner.ts	37133	139cd0354791248a
??	electron/main/ecommerce/creative-panel.ts	20308	8e16c80d9bf44b60
??	electron/main/ecommerce/creative-runner.ts	22856	5735ab6891f97ff3
??	electron/main/ecommerce/link-plan-panel.ts	16976	8cf5d8f6439cbd84
??	electron/main/ecommerce/link-plan-runner.ts	13519	f849015d35b3de0e
??	electron/main/ecommerce/model-client.ts	11374	7408026c4b88c2c6
??	electron/main/ecommerce/prompts.ts	5667	9365e917e8e7e2e6
??	electron/main/ecommerce/reports/report-panel.ts	6093	4cce0852359bb4fb
??	electron/main/ecommerce/reports/report-runner.ts	24553	0b3b510f4d75e6b0
??	electron/main/ecommerce/searchpush-panel.ts	40110	fd34727a62951f95
??	electron/main/ecommerce/searchpush-ticket.ts	5712	35a63c2481ac6643
??	electron/main/ecommerce/searchpush-write.ts	5944	dcad9c40d5e245fb
??	electron/main/ecommerce/video-knowledge-panel.ts	25918	3066515ba9d9c82d
??	electron/main/ecommerce/workflows/workflow-core.selftest.mjs	15666	79f3828e4243c882
??	electron/main/ecommerce/workflows/workflow-core.ts	20102	e2c8a7ba4b678e70
??	electron/main/ecommerce/workflows/workflow-panel.ts	6772	02b467338fc5fd7e
??	electron/main/ecommerce/workflows/workflow-runner.ts	20626	bca57bc583074631
 M	electron/main/host-bridge.ts	21841	e024f8d189122b39
 M	electron/main/host-service.ts	43282	35cf61d7418e3f7d
 M	electron/main/index.ts	58260	ed821d610c1ee4f8
 M	electron/main/paths.ts	4518	2a1558aff3c3d7c0
 M	electron/main/platform-actions.ts	40996	1274a68ba198eca7
??	electron/main/platform-package/searchpush-package.selftest.mjs	18338	8c6fadd52c4dd3ba
 M	electron/main/platform-package/taobao-package.selftest.mjs	79227	2774ed7b9ed9e268
 M	electron/main/write-guard.ts	28890	2cb5fa7a622838a7
 M	electron/preload/index.ts	44195	bd34d01a7c0d3531
 M	electron/shared/types.ts	97736	9154b5bc1c50579a
```

## 批 4 · 渲染层视图（src/**）

共 14 个文件 / 770,917 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
 M	src/api.ts	6063	60e53822a9a73acd
 M	src/App.tsx	67181	53a47d98ebe24349
??	src/logo_ec.psd	286488	811bc00d86787d33
 M	src/styles.css	102737	53d96d977313685d
??	src/views/AutomationScriptEditor.tsx	23256	98d57c8b1920db2f
??	src/views/AutomationScripts.tsx	36083	a6d4c1ca48c00135
??	src/views/Ecommerce.tsx	27881	548a7316884ef627
??	src/views/EcommerceCreative.tsx	35283	ce3b5b830c499ae5
??	src/views/EcommerceLinkPlan.tsx	27081	55408f5a5e2ce6fb
??	src/views/EcommerceReports.tsx	28041	823334c911d203cb
??	src/views/EcommerceSearchPush.tsx	47228	5c6e3a713e0f351f
??	src/views/EcommerceVideoKnowledge.tsx	53244	fa59e9d2a4864cff
??	src/views/EcommerceWorkflows.tsx	23907	9262151506db66e3
 M	src/views/icons.tsx	6444	5e828436bbc10506
```

## 批 5 · 工具与 GUI 套件（tools/**）

共 42 个文件 / 941,385 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
??	tools/after-pack-trim.cjs	3749	158b8f61e61a07bd
 M	tools/build-win-package.cjs	11016	eff68b4d19ac5e6e
??	tools/ecommerce-selftest.cjs	136751	c510d97f18975bbf
??	tools/ecommerce/extract-prompts.cjs	32591	e411a67f16904f61
??	tools/fixtures/ecommerce/collector-fixture-server.cjs	2528	10bbef22a6b38c3b
??	tools/fixtures/ecommerce/collector-login.html	160	2232d659f99da82d
??	tools/fixtures/ecommerce/collector-network.html	1492	d4156c8855cb386e
??	tools/fixtures/ecommerce/collector-verify.html	175	d9a5216d146261fe
??	tools/fixtures/ecommerce/e4-fixtures-build.mjs	3091	2de7f442c8e0d5b3
??	tools/fixtures/ecommerce/e4-market-rank.xlsx	2119	a99447dfdfbbf3b8
??	tools/fixtures/ecommerce/e4-plan-e2e.mjs	21310	aa2bc879ff7817be
??	tools/fixtures/ecommerce/e4-word-roots.xlsx	1780	6c45d1796af163a5
??	tools/fixtures/ecommerce/e5-ocr-e2e.mjs	1880	c1f2c985f87f0dba
??	tools/fixtures/ecommerce/e5-ocr-fixture.png	2907	59c72636c7ebddfe
??	tools/fixtures/ecommerce/e5-workflow-e2e.mjs	25316	665af232f7edf7e4
??	tools/fixtures/ecommerce/e9-fixtures-build.mjs	2857	2b50e5e7ad84de91
??	tools/fixtures/ecommerce/reference-detail.html	616	d08b2f96cf9403c5
??	tools/fixtures/ecommerce/reference-detail.json	912	a2aaf61debfdb2eb
??	tools/fixtures/ecommerce/roundtrip-export-check.mjs	8613	cf3cbe4bcfaa6a52
??	tools/fixtures/ecommerce/sku-raw.json	1321	ca32b0667dc110a5
??	tools/fixtures/ecommerce/sycm-keywords.json	1364	28d0b1b09209be71
??	tools/fixtures/ecommerce/sycm-market-rank.json	1761	73ddd74d1d36d0e1
??	tools/fixtures/ecommerce/taobao-sales-top.json	2257	11094e824aae4bcd
??	tools/fixtures/searchpush-fake/material.html	3489	86910b222b7d49d5
??	tools/fixtures/searchpush-fake/product.html	790	5f1ac5b9431ff4a0
??	tools/fixtures/searchpush-fake/publish.html	1303	ffe73359a39e5907
 M	tools/lib/stub-llm.cjs	12591	962cf44f45a5592f
??	tools/nsis-custom-check-app-running.nsh	1925	0a2c61c79e7b0dde
 M	tools/run-gui-suites.cjs	70006	f896c31e735bdcf8
??	tools/suites/phase191-automation-ui-e2e.cjs	31981	748351a6ace79635
??	tools/suites/phase192-automation-editor-e2e.cjs	26572	d02aef289e9f774d
??	tools/suites/phase193-ecommerce-collect-ui-e2e.cjs	27406	ffa3c94577467ba6
??	tools/suites/phase194-ecommerce-linkplan-ui-e2e.cjs	22745	a106f8d53249dff8
??	tools/suites/phase195-ecommerce-creative-ui-e2e.cjs	31790	6c25dff3d5d9a68f
??	tools/suites/phase196-ecommerce-videokb-ui-e2e.cjs	42694	d1bae90e9d858a62
??	tools/suites/phase197-ecommerce-searchpush-ui-e2e.cjs	48479	78c81d8b06816376
??	tools/suites/phase198-ecommerce-searchpush-automation-e2e.cjs	22412	a9afdc98352aa8c7
??	tools/suites/phase199-ecommerce-reports-ui-e2e.cjs	38286	dafbf74c26c6d5e2
??	tools/suites/phase200-ecommerce-workflow-ui-e2e.cjs	24207	fb702d8a818c6b50
 M	tools/suites/phase76-e2e.cjs	10948	adbd0edba4359654
 M	tools/suites/phase77-e2e.cjs	13385	bc8b0478bd543530
 M	tools/suites/phase95-e2e.cjs	243810	92466cd5a494ecc6
```

## 批 6 · 文档与门禁台账（docs/**）

共 72 个文件 / 1,055,667 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
??	docs/逆向分析-shaozhuangai-AI工具-2026-12-22.md	39484	ca9a2f8a837d4b69
??	docs/automation-scripts.md	24256	fdc8c1ac5c6af3bc
??	docs/ecommerce-integration/asset-inventory.md	68613	8dd8acb54043dc4d
??	docs/ecommerce-integration/ec-0-ecclaw-integration-probe.md	51476	f7fbba98a2bbc197
??	docs/ecommerce-integration/ec-1-report.md	17521	17a027c934a3b1a7
??	docs/ecommerce-integration/ec-1-searchpush-core-notes.md	23856	84834cffdd9ba335
??	docs/ecommerce-integration/ec-10-report.md	13365	61e402fd46d50dec
??	docs/ecommerce-integration/ec-11-report.md	18485	d007050925cee429
??	docs/ecommerce-integration/ec-2-report.md	15829	a1cb9d2425259fba
??	docs/ecommerce-integration/ec-3-report.md	16177	8fb517ed8d202b18
??	docs/ecommerce-integration/ec-4-report.md	22608	77234f1f3c631d64
??	docs/ecommerce-integration/ec-5-report.md	24110	2d753ad67ca94e89
??	docs/ecommerce-integration/ec-6-report.md	57250	7e5e67575f4dc4c7
??	docs/ecommerce-integration/ec-6c-design.md	8856	3b99a897a2843832
??	docs/ecommerce-integration/ec-6d-design.md	30679	1d02ca3a4cc4adb7
??	docs/ecommerce-integration/ec-6e-design.md	34204	d6c8140677ef205e
??	docs/ecommerce-integration/ec-7-design.md	7738	856556d63d572ab0
??	docs/ecommerce-integration/ec-7-report.md	14298	12fb4c3a0df091c7
??	docs/ecommerce-integration/ec-8-report.md	22862	a1ea41e6de318e28
??	docs/ecommerce-integration/ec-9-design.md	11101	9032c795938fe8e3
??	docs/ecommerce-integration/ec-9-report.md	12696	b7db763647216b27
??	docs/ecommerce-integration/feasibility-sower-sanjie-dmp-2026-12-22.md	13164	dda03221d07a454a
??	docs/plan-relay-c52.md	14720	0a2e26e4f54ccf38
??	docs/plan-relay-c53.md	13587	1fd1694d36a216c0
??	docs/plan-relay-c54.md	17357	881a635fed051ff5
??	docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md	60284	324e83c948112420
 M	docs/relay/c46-gate-baseline.md	195996	a584ca5bad4c6454
??	docs/relay/c52-next-session-patch.json	58	2e66006f4f9e11e4
??	docs/relay/c52-next-session.json	58	2e66006f4f9e11e4
??	docs/relay/c52-stage1-a.json	556	da5a51511b77460e
??	docs/relay/c52-stage1-b.json	65	c3fb2c36d3365f08
??	docs/relay/c52-stage1-c.json	1031	4a3c8aa54b6fb583
??	docs/relay/c52-stage2-a.json	682	de69cf291953a6df
??	docs/relay/c52-stage2-b.json	65	4da1c35f89de28b5
??	docs/relay/c52-stage2-c.json	1171	7bbd440c97ecc30a
??	docs/relay/c52-stage3-a.json	656	33b97cc43917daea
??	docs/relay/c52-stage3-ab.json	718	dc7d8539fdec138b
??	docs/relay/c52-stage3-b.json	65	01bfc2f6b7cde364
??	docs/relay/c52-stage3-final.json	1922	22d96957a3da5733
??	docs/relay/c52-stage3-recover-note.json	1079	50297c1f8b49962d
??	docs/relay/c52-stage3-recover.json	126	fb1d5c79af72bd5a
??	docs/relay/c52-stage3-recover2.json	1396	807f027f8f032f89
??	docs/relay/c52-stage4-a.json	557	d1d8633d0a60eb88
??	docs/relay/c52-stage4-b.json	60	fa0ea01319d934ff
??	docs/relay/c52-stage4-c.json	3330	866218a6eb0b1f99
??	docs/relay/c53-baseline.json	2799	fbe7145f45f9c0f7
??	docs/relay/c53-bootstrap.json	1309	0ca98a8199d404f7
??	docs/relay/c53-next-session.json	58	e9406027be828a3b
??	docs/relay/c53-observe.json	3025	0daca3378faf56e9
??	docs/relay/c53-restart-stage2.json	60	38d91e73fcde6832
??	docs/relay/c53-stage1-a.json	3362	377e3545be68316d
??	docs/relay/c53-stage1-b.json	5575	4c66cd20913ae1a3
??	docs/relay/c53-stage1-verdict.json	2614	3d45e55b599ebabb
??	docs/relay/c53-stage2-a.json	4139	722ef23df2b43bda
??	docs/relay/c53-stage2-b.json	65	1151237dd9fe895b
??	docs/relay/c53-stage2-c.json	4288	d988388b2d5ba73f
??	docs/relay/c53-stage3-a.json	2648	b69b45b1258fa024
??	docs/relay/c53-stage3-b.json	65	55f685e6a6c3ea48
??	docs/relay/c53-stage3-c.json	5747	8599b4b7eba5db56
??	docs/relay/c53-stage3-d.json	2422	9163a40a6bbf28ba
??	docs/relay/c53-stage4-a.json	3550	5cace43cfad70b0e
??	docs/relay/c53-stage4-b.json	65	23788f3a60d8cadd
??	docs/relay/c53-stage4-c.json	4117	37e2761f2a43d528
??	docs/relay/c53-stage4-d.json	52	5c31793f85795007
??	docs/relay/ledger-archive-2026-12-18-c52chain.json	17469	c77d630946ceb247
??	docs/relay/ledger-moved-2026-12-18-phase195c52chain.json	17469	c77d630946ceb247
??	docs/relay/ledger-moved-2026-12-18-phase195c53chain.json	49507	3fedc175c9fb2c40
??	docs/relay/stage-1-c52-inventory.md	14198	e2fa243c3c2fe945
??	docs/relay/stage-2-c52-inventory.md	13615	08bcdae889f43f39
??	docs/relay/stage-3-c52-inventory.md	13989	c8d9670e73daab65
??	docs/relay/stage-4-c52-inventory.md	17969	fb6f9dc26c38c84e
??	docs/templates/automation-script.sample.json	1324	72e2165563b0a8f3
```

## 批 7 · 仓库根配置与台账（README / task.md / electron-builder.yml / .gitignore 等）

共 13 个文件 / 2,372,415 B。列格式：`状态	路径	字节	sha256前16位`（状态取 git 原始两字符 XY：` M` = 已跟踪被改、`??` = 未跟踪新增、`A ` = 已暂存新增）。

```
 M	.gitignore	1984	52331466e172d330
 M	electron-builder.yml	5470	76dc1569c2f8a8aa
??	launch-ecclaw.vbs	1185	acb01fd51b687b3c
 M	README.md	1004893	963c1f380567aef8
??	resources/automation-scripts/ecommerce-reference-detail.json	2962	8b513ceeb5836c22
??	resources/automation-scripts/ecommerce-searchpush-material-scan.json	3280	33d2dc573e969549
??	resources/automation-scripts/ecommerce-searchpush-publish-graphic.json	3036	57dc437a4ae56960
??	resources/automation-scripts/ecommerce-sycm-keywords.json	3098	6f2a0ece2a129058
??	resources/automation-scripts/ecommerce-taobao-sales-top.json	3359	439d8a90d5944555
??	resources/automation-scripts/web-article.json	3049	cc12b71979ccbb4f
??	resources/mcp/canvas-server.mjs	11254	8679348ece76d06d
 M	resources/mcp/host-server.mjs	40746	fa9d8304fb17bb5c
 M	task.md	1288099	e13ae54a18a67d78
```

---

> 入库命令口径（会话执行时按此逐文件点名，不用通配符）：
> `git add -- <清单里的第 1 个路径> <第 2 个> …`（每批一次调用，路径全部来自本清单）；
> 禁 `git add -A`、禁 `git add .`、禁 `git add resources/ecommerce` 这类目录级 / 通配符点名。

> 本文件由 `C:\Temp\ecclaw-verify\ec11-make-manifest.cjs` 生成（探针不入库）。生成时工作区共 481 个待入库文件（已排除本清单文件自身；含本清单时 `git status --porcelain -uall` 为 482 行）。
