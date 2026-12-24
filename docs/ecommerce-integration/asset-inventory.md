# 少壮AI自动化 v2.3.14 资产清单（E0）

> 所属计划：`docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md` · E0 阶段动作 1（指纹）、动作 2（逐文件分类）、动作 3（第三方许可证核对）、动作 5（来源声明配套数据）
> 生成时间：2026-12-22（实测）
> 只读源快照：`reports/shaozhuang-rea/`（未修改任何源文件）
> 授权口径：用户 2026-12-22 在本项目会话说明「我已经获取了开发者少壮的允许，所以可以直接搬取其源码、提示词原文、图标或图片」；覆盖少壮原创源码/提示词原文/图标/图片，不覆盖第三方库、平台商标、他人肖像、字体、官网账号/积分/API。

## A. 快照指纹（逐项实测）

### A.1 ZIP 指纹

| 项 | 实测值 | 预期值 | 比对 |
| --- | --- | --- | --- |
| ZIP 路径 | `reports/shaozhuang-rea/searchpush-extension-v2.3.14.zip` | 同 | — |
| 字节数 | 18150807（18,150,807 B） | — | — |
| 修改时间 | 2026-12-22 14:23:13 | — | — |
| sha256 | `fd7a7b06df427de11094d81a41c51a9b306dc4b594647f12a1be41d17601103b` | `fd7a7b06df427de11094d81a41c51a9b306dc4b594647f12a1be41d17601103b` | **一致** |
| 下载响应头 | `X-Sanjie-Commit: 5a9ca164ffae3e7da729c56afbdd0f3393d7ac88`（见 `reports/shaozhuang-rea/dl-headers.txt` 第 7 行） | `5a9ca164ffae3e7da729c56afbdd0f3393d7ac88` | 一致 |
| content-disposition | `attachment; filename="shaozhuang-ai-v2.3.14.zip"`；filename* 为「少壮AI自动化-v2.3.14.zip」 | — | — |

### A.2 扩展解包目录

- 目录：`reports/shaozhuang-rea/ext-src/shaozhuang-ai-2.3.14/`
- 实测文件数：**202**（预期 202 → 一致，无增减）
- 实测总字节数：**52171561**（= 52.17 MB 十进制 / 49.75 MiB；与计划 §4.1 的「202 文件 / 52.17 MB」一致）
- ZIP 与解包目录一致性（实测）：ZIP 条目 202 个、条目解压总字节 52171561；条目均位于根目录 `shaozhuang-ai-2.3.14/` 下；逐条目解压计算 sha256 与盘上文件比对：缺失 0、不一致 0。
- 快照内不存在任何 `package.json` 文件（第三方版本证据来自 `PROVENANCE.json` / `ASSETS.json` / `NOTICE.txt` / 文件头，见 §C）。

顶层分布（实测）：

| 顶层项 | 文件数 | 字节 | KiB |
| --- | ---: | ---: | ---: |
| `modules/` | 64 | 33,745,216 | 32954.3 |
| `src/` | 94 | 15,373,749 | 15013.4 |
| `labs/` | 40 | 3,042,683 | 2971.4 |
| `manifest.json` | 1 | 6,182 | 6.0 |
| `icons/` | 3 | 3,731 | 3.6 |
| **合计** | **202** | **52171561** | **50948.8** |

### A.3 完整文件清单（202/202）

说明：`相对路径` 相对 `reports/shaozhuang-rea/ext-src/shaozhuang-ai-2.3.14/`；`字节`、`sha256` 均为逐文件实测；四类分类定义见 §B；`目标落点` 中的 `（E1 提取）` 等括号为阶段/方式备注，`—` 表示不搬运或无目标文件。

| # | 相对路径 | 字节 | sha256 | 分类 | 目标落点/说明 |
| ---: | --- | ---: | --- | --- | --- |
| 1 | `icons/icon128.png` | 2348 | `1037144a5144b210a556c7874e8cf72cb3eebed948a7e76871c28000c5086959` | 原样搬 | `resources/ecommerce/icons/icon128.png`：少壮原创扩展图标（同上图形，128px，已目视核对） |
| 2 | `icons/icon16.png` | 381 | `c7d3c8bf186faae251def11e0ec88c3650364e43592eac8d2aabb66eb60bfb79` | 原样搬 | `resources/ecommerce/icons/icon16.png`：少壮原创扩展图标（通用橙色放大镜图形，无平台商标/文字/肖像）；授权覆盖 |
| 3 | `icons/icon48.png` | 1002 | `a96485c8f016da4530cb5b4b24446f58ba7041801337f0e521c30b860accf65f` | 原样搬 | `resources/ecommerce/icons/icon48.png`：少壮原创扩展图标（同上图形，48px） |
| 4 | `labs/business-knowledge/knowledge.css` | 18015 | `f9811b585f63e8028e6721c626025e8125bf2f9117ff59148879e91ff14bb6bb` | 只作参考重写 | `src/views/（E6 参考）`：业务知识库界面（chrome.storage + DOM 绑定）；E5/E6 按 ecclaw 主进程存储与视图重写 |
| 5 | `labs/business-knowledge/knowledge.html` | 24316 | `cb6eb06a906b18da62558ca0de8cd792d0d6ed9776beef716af0d2d7c6646255` | 只作参考重写 | `src/views/（E6 参考）`：业务知识库界面（chrome.storage + DOM 绑定）；E5/E6 按 ecclaw 主进程存储与视图重写 |
| 6 | `labs/business-knowledge/knowledge.js` | 51153 | `dc882c9e0fb3331c8e7f0b3a798ba997b6b41e0ade0b8b3bea9f79ef70b03680` | 只作参考重写 | `src/views/（E6 参考）`：业务知识库界面（chrome.storage + DOM 绑定）；E5/E6 按 ecclaw 主进程存储与视图重写 |
| 7 | `labs/ecommerce-video-studio/asset-library-ui.js` | 11589 | `f9b2759992847343912485b17d7db6963e269b2f3a672c66bcf9b3013be361e7` | 只作参考重写 | `src/views/（E6 参考）`：素材库 UI，含官网素材域白名单；E5/E6 重写 |
| 8 | `labs/ecommerce-video-studio/bound-video-providers.js` | 3231 | `c3abc187782b5617ed6aa689137dd000786f47063afd75405f9dda99b3d4dd4e` | 改适配搬 | `resources/ecommerce/core/bound-video-providers.cjs`：纯 UMD 视频服务端点校验；剔除少壮 relay 默认值后并入 core |
| 9 | `labs/ecommerce-video-studio/video-studio-contract.js` | 35348 | `255efdde8b06baee0e79a13d9b7e3234c1827771ae916a62dfbf4aa83e59fed3` | 改适配搬 | `resources/ecommerce/contracts/video-studio.json`：纯常量合同 ECOMMERCE_VIDEO_STUDIO_V1（无 chrome/DOM）；E1 提取为 JSON |
| 10 | `labs/ecommerce-video-studio/video-studio-store.js` | 7631 | `4382a3a4a309d8280d9fb1d9bc5d61c41dda6165ba204118c3c51aa143ec5e11` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：chrome.storage 存储封装；E5 改主进程状态目录存储 |
| 11 | `labs/ecommerce-video-studio/video-studio.css` | 33458 | `96e0f66e4388506bd60f83d09c775872e72b82869db9a93b67070b6016fdeaa9` | 只作参考重写 | `src/views/（E6 参考）`：视频工坊样式；E6 重写 |
| 12 | `labs/ecommerce-video-studio/video-studio.html` | 659 | `8625d9b507b89b700a09d8bb69b9e29fa52cdb5cf628b79adb6527a18d9069ba` | 只作参考重写 | `src/views/（E6 参考）`：labs 入口页（跳官网重定向，不搬该跳转）；E6 重写 |
| 13 | `labs/ecommerce-video-studio/video-studio.js` | 133465 | `91a85dd9552c2e2beb5cad22d957e1f4364d952849bc59ea303e3f2f473360c8` | 只作参考重写 | `src/views/（E6 参考）`：视频工坊 DOM 主控（chrome/DOM 绑定）；E5/E6 重写 |
| 14 | `labs/image-prompt-lab/background.js` | 817868 | `537785b6ed7702ec5b8af699849527c01432ba2133cbc61e6c009ca1a259fd96` | 只作参考重写 | `resources/ecommerce/prompts/（E1 提取）`：SW 后台（818 KB）：模型调用/官网 relay/作业编排；含 15 条提示词原文由 E1 逐字提取（HOSTED_API_BASE=sub.shaozhuangai.com 不搬） |
| 15 | `labs/image-prompt-lab/context-card.js` | 14930 | `d9887f1801f4a556d0b0f5a75eb552931bccfc1683c4b6b105da99966d379e09` | 只作参考重写 | `src/views/（E6 参考）`：生意参谋页面提示卡 DOM 注入；E6 重写 |
| 16 | `labs/image-prompt-lab/creative-tools-contract.js` | 34389 | `1767e42315b149b76f43f63fc088804dd0342dd8df7986bb8e83717f03086640` | 改适配搬 | `resources/ecommerce/contracts/creative-tools.json`：纯常量合同 CREATIVE_TOOLS_V1（无 chrome/DOM）；E1 提取为 JSON 并登记源 sha256 |
| 17 | `labs/image-prompt-lab/creative-tools-ui.js` | 64343 | `5e44fde17408a06f5fa54a9c8f7f1d9e0eb2028622259a7ef32862e2875c3375` | 只作参考重写 | `src/views/（E6 参考）`：创作工具 DOM 界面；E6 重写 |
| 18 | `labs/image-prompt-lab/creative-tools.css` | 11693 | `066b54ddb162d83724fccc924b8922d3e5ddb85ddc6e0a7c18f5adff6bff0856` | 只作参考重写 | `src/views/（E6 参考）`：创作工具样式；E6 重写 |
| 19 | `labs/image-prompt-lab/fixtures/link-row.sample.json` | 615 | `5d03e75a532a3febae7e6240999576bd90808cab56b6ad0c6561d481148a0d12` | 原样搬 | `resources/ecommerce/contracts/fixtures/link-row.sample.json`：链接行合同自测样例（615 B 纯数据，无改动） |
| 20 | `labs/image-prompt-lab/guide-model-profile.js` | 7735 | `e3d40edf3bc390bc7c468272c2f55fcf89b08a6a160c49d2944ac26452869e82` | 改适配搬 | `resources/ecommerce/core/guide-model-profile.cjs`：纯 UMD 引导模型档案（GUIDE_MODEL_PROFILE，无 chrome/DOM）；E5 用 |
| 21 | `labs/image-prompt-lab/image-archive-legacy-export.js` | 10117 | `0201a6d92a013f46b41a18947275270eb013de0053bc126d743aee6450832427` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：旧版档案导出；E5 按主进程存储重写 |
| 22 | `labs/image-prompt-lab/image-archive-library.css` | 2026 | `c39ea1a27807aeaaee7d62019edc2f4c19f9212f7772be3e8050054580413569` | 只作参考重写 | `src/views/（E6 参考）`：档案库样式；E6 重写 |
| 23 | `labs/image-prompt-lab/image-archive-library.js` | 24407 | `523c1138b2e7d7a6148d1ee0bb9c1e837b1e0432037045c22d4eb606616eb272` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：档案库索引纯逻辑（无 chrome）；E5 随主进程档案存储重写 |
| 24 | `labs/image-prompt-lab/image-archive-store.js` | 79433 | `4a1322edce291eb19b153ab31b3c2ddc153113ff83cb3842e9bda6e1cf8d2a43` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：IndexedDB 档案存储（chrome 依赖）；E5 重写 |
| 25 | `labs/image-prompt-lab/image-archive-ui.js` | 24493 | `b9a70189990b35428a7fd2daf444ac6ac6895a074e10ee817ddbde54215ef6df` | 只作参考重写 | `src/views/（E6 参考）`：档案库 DOM UI；E6 重写 |
| 26 | `labs/image-prompt-lab/link-detail-copy-contract.js` | 14694 | `fe48e612302a30416f5a5b5dad8ef854afccc5d674268292f63ea905d7dd2cac` | 改适配搬 | `resources/ecommerce/contracts/link-detail-copy.json`：纯常量合同 LINK_DETAIL_OPTIONS_V1；E1 提取为 JSON |
| 27 | `labs/image-prompt-lab/link-main-copy-contract.js` | 13687 | `a2be03ae1ede59c0b3d0069a27ecccce7799b261eba5afb9dd11380b76e3ea78` | 改适配搬 | `resources/ecommerce/contracts/link-main-copy.json`：纯常量合同 LINK_MAIN_OPTIONS_V1（含内部词黑名单、FNV-1a）；E1 提取 JSON + core/fnv1a.cjs |
| 28 | `labs/image-prompt-lab/local-video-history.js` | 13255 | `ea2640e4aa9a56ca4049a4198fe42c4f0a7bb3479625e51a7432d62e4a03736a` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：本机视频历史存储（chrome 依赖）；E5 重写 |
| 29 | `labs/image-prompt-lab/manifest.json` | 699 | `86b09981af5498dbf319e99579c4c2809eebf4bd27e6a323a2a228669f9da0a5` | 不搬 | 子应用扩展清单（少壮图片实验室 1.9.84），ecclaw 无对应扩展入口 |
| 30 | `labs/image-prompt-lab/promptlab.css` | 110261 | `0865aaabf89d937c4a058d94a36130282422b2bc49e5890cf499bed069fb75ce` | 只作参考重写 | `src/views/（E6 参考）`：图像创作实验台样式；E6 重写 |
| 31 | `labs/image-prompt-lab/promptlab.html` | 659 | `0b370e5dcd3270ed68005278b5565900c5d24867bfc9aa9677bd93b8b9e56acb` | 只作参考重写 | `src/views/（E6 参考）`：labs 入口页（跳官网重定向，不搬）；E6 重写 |
| 32 | `labs/image-prompt-lab/promptlab.js` | 1072404 | `6ae50c30b601f65306047164a4956a46c41c7a709d31918905f665972f9cfcd6` | 只作参考重写 | `src/views/（E6 参考）`：图像创作 UI 主控（1.07 MB，chrome/DOM 绑定）；E5/E6 重写，提示词/合同走 E1 提取件 |
| 33 | `labs/image-prompt-lab/reference-detail-batch.js` | 112683 | `378339de4b03fe106843be9e5a30d97ee59124f1f9c88249d0c53172e096a43c` | 只作参考重写 | `resources/platform-packages/taobao（E3 参考）`：批量成详编排（依赖合同/UI）；E3/E5 重写 |
| 34 | `labs/image-prompt-lab/reference-detail-blueprint.css` | 13972 | `8f1b75b49339d33298ecb5c40812605ffd89de5d105da08a7fb535830bad9b14` | 只作参考重写 | `src/views/（E6 参考）`：成详蓝图样式；E6 重写 |
| 35 | `labs/image-prompt-lab/reference-detail-blueprint.js` | 106769 | `63bf1918934826834f9a7b19ca52efb9aee07500b8f73e118ea73aeb8e18f135` | 只作参考重写 | `src/views/（E6 参考）`：成详蓝图渲染 UI；E6 重写 |
| 36 | `labs/image-prompt-lab/scene-extension-contract.js` | 23317 | `4f51f46d0c970bf9e47332a5503650e78830472f35fe01c49c07318f6326e451` | 改适配搬 | `resources/ecommerce/contracts/scene-extension.json`：纯常量合同 SCENE_EXTENSION_V3（无 chrome/DOM）；E1 提取为 JSON |
| 37 | `labs/image-prompt-lab/scene-extension-ui.js` | 24279 | `7bb164ab96bd8a50ee195263ddd0c353a534fee46e4fcbcbd9820ff63a501c1d` | 只作参考重写 | `src/views/（E6 参考）`：场景延展 DOM UI；E6 重写 |
| 38 | `labs/image-prompt-lab/scene-extension.css` | 7528 | `158a5b312b6aa240654fb45b8266bee196ffac3fd8eb5aee17991da760c92403` | 只作参考重写 | `src/views/（E6 参考）`：场景延展样式；E6 重写 |
| 39 | `labs/image-prompt-lab/style-refresh-contract.js` | 69204 | `8eae2a88d78beaa40def247ac315ec6368365ef2d3de4d1ed748794cd4afcb1e` | 改适配搬 | `resources/ecommerce/contracts/style-refresh.json`：纯常量合同 STYLE_REFRESH_V10；E1 提取为 JSON |
| 40 | `labs/image-prompt-lab/viral-series-contract.js` | 10825 | `114c8adef9d6dc986a4bdf1fc2fcd9627caf319fc8854a24c949a6557178d1e1` | 改适配搬 | `resources/ecommerce/contracts/viral-series.json`：纯常量合同 VIRAL_SERIES_V3；E1 提取为 JSON |
| 41 | `labs/product-fit-lab/product-fit.css` | 7853 | `78193387eaccf8c7b1c037341e8fc3d770cd7bfa56581b08257a0b244ab783d3` | 只作参考重写 | `resources/ecommerce/prompts/（E1 提取）`：商品承接/事实识别界面与提示词（chrome/DOM）；E5 事实护栏重写，提示词 E1 逐字提取 |
| 42 | `labs/product-fit-lab/product-fit.html` | 8652 | `7da6db116ea90d5707923b85e8f8f9581d40b9945ad66fc06245286fa2d07af9` | 只作参考重写 | `resources/ecommerce/prompts/（E1 提取）`：商品承接/事实识别界面与提示词（chrome/DOM）；E5 事实护栏重写，提示词 E1 逐字提取 |
| 43 | `labs/product-fit-lab/product-fit.js` | 21028 | `0d99724ceb39b24b11937089adfc17dc44d532b3c5e2ce24e938e3fd0e40b101` | 只作参考重写 | `resources/ecommerce/prompts/（E1 提取）`：商品承接/事实识别界面与提示词（chrome/DOM）；E5 事实护栏重写，提示词 E1 逐字提取 |
| 44 | `manifest.json` | 6182 | `de58635eb5605d80fffa5da5eb6e8d7828b7f7cf2754112a4ddaa58b1af33073` | 不搬 | 扩展清单：含扩展名/扩展 public key/官网 host_permissions 与 externally_connectable，不适用于 ecclaw |
| 45 | `modules/searchpush/background/site-session.js` | 2896 | `40f7d17e6349bfd284f86a4835434cfb9ab26010d7490bfc4f55294a369db624` | 不搬 | 官网会话鉴权（/api/auth/me、/api/feature-access、sanjie_session cookie） |
| 46 | `modules/searchpush/background/store.js` | 1171 | `834926d7237087c8c0d5cf702dd5f6ff9dd0c35d968542b9589097ca25109148` | 只作参考重写 | `electron/main/ecommerce（E5/E7 参考）`：IndexedDB 媒体暂存（qsp库 images/media 表）；E5/E7 改主进程或本地文件 |
| 47 | `modules/searchpush/content/archive.js` | 18685 | `246fde0de4aad3135c3c4121b2f1bcf9dd2d2aa9ce58ea3517815847e0df736a` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 48 | `modules/searchpush/content/dom.js` | 11071 | `4580f48e7335d5814ab9d6aa432d1e5136986e66731722777cd2c4221d1a69a2` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 49 | `modules/searchpush/content/edit.js` | 2573 | `994325bc21f9d97511ce6c8858057aac106792de4a470c44e3a60d073d2f01f5` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 50 | `modules/searchpush/content/form.js` | 9751 | `42833921188fb16e051ef94e3bf778f3fb0a0d57e1a4f8e170c857917372107b` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 51 | `modules/searchpush/content/guanghe.js` | 22212 | `eac332a8551ddce5f5a3b98b568ce222baae5f285346100908100aa883a7ddda` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 52 | `modules/searchpush/content/pages.js` | 25580 | `60729fb19ac004088dcf79bb635b196ea186c6c75ef6a804a8b6870d9c10f00e` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 53 | `modules/searchpush/content/picker.js` | 13822 | `4222f510b46804d5a04efdbbedaf17ee17888395b48fb8f86f8647b24efad76e` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 54 | `modules/searchpush/content/prune.js` | 10950 | `cab4578cd279597152399f4a14fb2f19c315fc88250284491ab5d910664dadba` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 55 | `modules/searchpush/content/submit.js` | 3687 | `5bcb9cd76d5d32abadbb488eef41745e27f4959ad596bc3b87a01c923a4c0a86` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 56 | `modules/searchpush/content/upload.js` | 3986 | `ab509b795f643d673f2205f26581e710c437ffae060bde96bbafaba10e5f8934` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 57 | `modules/searchpush/content/vform.js` | 6994 | `0c451a8c97de055f972482a5e7a6b629119d153d6788cc3df53dbbd108d50b15` | 只作参考重写 | `resources/platform-packages/searchpush/（E7 重写参考）`：千牛页面 DOM 自动化（仅少量 chrome 引用）；E7 按 ecclaw 内嵌浏览器 + 平台包协议重写 |
| 58 | `modules/searchpush/contracts.js` | 6534 | `395066e0a735173c344e1087d07af1f46fcd499dd947dc282ea31c421a7be57b` | 改适配搬 | `resources/platform-packages/searchpush/contracts.cjs`：千牛 URL/选择器/框架常量（QSP VERSION 1.9.80）；改适配时删除 PILOT_SITE 等官网常量 |
| 59 | `modules/searchpush/core/batch-order.js` | 20655 | `4221ccc8d3ef7659e67b8b200463bc3a4448f923bf343220b28522cd2900ea70` | 改适配搬 | `resources/platform-packages/searchpush/core/batch-order.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 60 | `modules/searchpush/core/batch-priority.js` | 10272 | `80e722ec46db8dfa16c077c2fe8780e37915d7910f1366be5630d913190eb98a` | 改适配搬 | `resources/platform-packages/searchpush/core/batch-priority.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 61 | `modules/searchpush/core/batch-slots.js` | 480 | `b999416c42578abacf149e5e9c857d2870542c79c5a71d801a5b0d649f90acd6` | 改适配搬 | `resources/platform-packages/searchpush/core/batch-slots.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 62 | `modules/searchpush/core/entry-evidence.js` | 1367 | `8968dc54be07d0f297679d68fd79876c5a5bcbd217ef8322c2ab96e5c03fce6b` | 改适配搬 | `resources/platform-packages/searchpush/core/entry-evidence.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 63 | `modules/searchpush/core/folder-evidence.js` | 3014 | `5c057aca5f9b171c2804e9526936256d22d1f7c3f756ae105100b6ebf25104d5` | 改适配搬 | `resources/platform-packages/searchpush/core/folder-evidence.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 64 | `modules/searchpush/core/folder-resume.js` | 10559 | `8cd8c2ff418767c146400358bddb40167a68a885c768ff3c39e2f7bacaa8a6dc` | 改适配搬 | `resources/platform-packages/searchpush/core/folder-resume.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 65 | `modules/searchpush/core/gate.js` | 3653 | `72beb1732264edf771864657034785dd3835cda0ea11c48c1946783b1a72287f` | 不搬 | 官网账号门控（去官网登录/开通30天/续期文案与 judgeGate），SaaS 依赖去除 |
| 66 | `modules/searchpush/core/guanghe.js` | 8414 | `99b9198ba6f7400a56f45f4eaf9891a1303366531ae5e9c9aa11d19e7c4e1d8f` | 改适配搬 | `resources/platform-packages/searchpush/core/guanghe.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 67 | `modules/searchpush/core/incident-page.js` | 923 | `6d322f9e73bb390a1c2f9f41df42668f52ae1410187f2d67202cc9ce468a305f` | 改适配搬 | `resources/platform-packages/searchpush/core/incident-page.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 68 | `modules/searchpush/core/material-recovery.js` | 9416 | `fa7e1b4f736f0ceaef867ac392c14f66dedec64609056fc9cd323dd6d728d4be` | 改适配搬 | `resources/platform-packages/searchpush/core/material-recovery.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 69 | `modules/searchpush/core/media-probe.js` | 3267 | `4bffd0b7c1626a17f40149a95a6040b279049762444abce30557c5803de7c27f` | 改适配搬 | `resources/platform-packages/searchpush/core/media-probe.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 70 | `modules/searchpush/core/menu-proof.js` | 2747 | `88116fd8bb3de642bfa4d5d408446a47fd9487851d5e96b91e557b6e4aa8efa9` | 改适配搬 | `resources/platform-packages/searchpush/core/menu-proof.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 71 | `modules/searchpush/core/model-pick.js` | 1766 | `3c55b534a094f3dec42889914dbe26e03cfc6a6691baa3abf7792253c7b926a0` | 改适配搬 | `resources/platform-packages/searchpush/core/model-pick.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 72 | `modules/searchpush/core/music-request.js` | 4932 | `b64565bf4b10b08b9df3424469d19477d9f1922984f0f4f5fbb70fa64d1c3a13` | 改适配搬 | `resources/platform-packages/searchpush/core/music-request.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 73 | `modules/searchpush/core/naming.js` | 1832 | `e5f61e164280da6b63d5b840875b2ebedb6e5c734b7ebbce9b1ec8e64c319ff0` | 改适配搬 | `resources/platform-packages/searchpush/core/naming.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 74 | `modules/searchpush/core/pilot.js` | 20688 | `ee128776dd1afed9faa569eff1f1358bea81d88c254889f26103768b7f6c59cf` | 不搬 | 官网 searchpush-pilot API 配置（/api/searchpush-pilot/v2、X-Material-Pilot-Grant、额度/价格常量）；依赖它的 batch-order/batch-priority/settled-retry 改适配时需剥离 pilot 引用 |
| 75 | `modules/searchpush/core/prune.js` | 16060 | `547eec7e7db244e1967873b28e7aba40d3b024178564da999f47b09d7f74a7bb` | 改适配搬 | `resources/platform-packages/searchpush/core/prune.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 76 | `modules/searchpush/core/ref-images.js` | 2351 | `3feba21cb143584c8cd1a2322566e09d6d6fefc0ffe25cbf834b356b17f54b27` | 改适配搬 | `resources/platform-packages/searchpush/core/ref-images.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 77 | `modules/searchpush/core/review.js` | 2170 | `fc972e5d0386bce45e4e3686ce60ec881739b28c99436cc0d997bdea45daa237` | 改适配搬 | `resources/platform-packages/searchpush/core/review.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 78 | `modules/searchpush/core/roster.js` | 4032 | `b0d1c3114862541573e6e54e1dc62672a4f265c6ee2cae79b15864b008e3bb74` | 改适配搬 | `resources/platform-packages/searchpush/core/roster.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 79 | `modules/searchpush/core/settled-retry.js` | 1723 | `724af528834ffe92cc8955a5e31dcdd5a5f4551bef58363ed92550b02e505e2a` | 改适配搬 | `resources/platform-packages/searchpush/core/settled-retry.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 80 | `modules/searchpush/core/shop-batches.js` | 2928 | `54caecf941fa930e4a311bfaa21b6e1e83988826479e9e667aeed1dba76a6f8c` | 改适配搬 | `resources/platform-packages/searchpush/core/shop-batches.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 81 | `modules/searchpush/core/shop.js` | 7017 | `bff59b488d1ee41ef5e6331c9f4648155e9149631d7d5a2e3bc4b47a58a87cc6` | 改适配搬 | `resources/platform-packages/searchpush/core/shop.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 82 | `modules/searchpush/core/support-feedback.js` | 8953 | `d840e0cd1ff4d9d279e6f4368bc2d378bf19f7f70c7e8818d6d3c44808038a08` | 改适配搬 | `resources/platform-packages/searchpush/core/support-feedback.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 83 | `modules/searchpush/core/video-journal.js` | 3671 | `331b1fa225f2c84767c5ca3ae8c89a5a26b42379391faa3297da5a3cdb2281ab` | 改适配搬 | `resources/platform-packages/searchpush/core/video-journal.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 84 | `modules/searchpush/core/video-plan.js` | 15854 | `45357f1815a076a88109af3141d8657fe141d4a43df1f6b4ba7b5e47c4840439` | 改适配搬 | `resources/platform-packages/searchpush/core/video-plan.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 85 | `modules/searchpush/core/video-preflight.js` | 4605 | `903de29a60cec6e9c0df3bda766a34cb6c35b2fae2658e590657fdfbd228ccda` | 改适配搬 | `resources/platform-packages/searchpush/core/video-preflight.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 86 | `modules/searchpush/core/video-services.js` | 5928 | `7a8a8aeec7770b352e096e5c773cd439a071944beb45413ad214c265bca3f8e4` | 改适配搬 | `resources/platform-packages/searchpush/core/video-services.cjs`：模型请求构造纯函数；改适配时删除少壮 relay 项（sub.shaozhuangai.com / IMAGE_SERVICE_KEY） |
| 87 | `modules/searchpush/core/video-start.js` | 1752 | `ff0562872ed9ea6456644b57eea0a711757649b72491272c2e461c6ee79c5cf8` | 改适配搬 | `resources/platform-packages/searchpush/core/video-start.cjs`：纯逻辑模块（无 chrome/DOM）；统一加 "use strict" 与源标注，不改算法（计划 E1） |
| 88 | `modules/searchpush/distribution.json` | 14 | `95126042a47f95f8a48074803edae221211e8e64a5c5a89a9d1cdeadaed89402` | 不搬 | 发行标记占位 {"mark":null}，无业务内容 |
| 89 | `modules/searchpush/offscreen/compose.html` | 190 | `81e76532dca67fcf981f0d05cd96df0ca0dca8d4aa0839de6410f451c1c19fb4` | 只作参考重写 | `electron/main/ecommerce（E5/E7 参考）`：Chrome offscreen ffmpeg.wasm 合成适配页/脚本；E5/E7 在主进程/utilityProcess 重写 |
| 90 | `modules/searchpush/offscreen/compose.js` | 3652 | `8c84870c077b36abbe90c0d4b817c69c30ee67800e2f3dfb8a0e3f3b2e24bcde` | 只作参考重写 | `electron/main/ecommerce（E5/E7 参考）`：Chrome offscreen ffmpeg.wasm 合成适配页/脚本；E5/E7 在主进程/utilityProcess 重写 |
| 91 | `modules/searchpush/recon/collector.js` | 14069 | `41aeed1d58f0d86e2c1a545016d721bec392d84d369c6bbf5542086c769ac1d1` | 不搬 | 开发期只读侦察面板/采集器（M0 工具），不进产品 |
| 92 | `modules/searchpush/recon/panel.css` | 1731 | `14164194cd1974baaa5b220a3dd201e4b826bfbcb5df725f6f11b0bab8832559` | 不搬 | 开发期只读侦察面板/采集器（M0 工具），不进产品 |
| 93 | `modules/searchpush/recon/panel.html` | 2033 | `0758e1fc8d5615a3dd5327e9e5a3a8da98027929ffef469376696078daee74d4` | 不搬 | 开发期只读侦察面板/采集器（M0 工具），不进产品 |
| 94 | `modules/searchpush/recon/panel.js` | 6292 | `391f32d3512ae87e4ec16c863c6f7d078dfa0e2dce7f1ae8da8ac76b2e2c98a1` | 不搬 | 开发期只读侦察面板/采集器（M0 工具），不进产品 |
| 95 | `modules/searchpush/sw-bundle.js` | 877391 | `a456281f840332ff63e0a6e9b973fbd4286c50ce1b427b4f6a122209c69b3255` | 不搬 | 构建产物（聚合型 MV3 service worker，877 KB），源模块已覆盖，无独立搬运价值 |
| 96 | `modules/searchpush/ui/app.css` | 15949 | `2b70eeefedbcb981876e9b287c9d5bf6150b5483256d42ff9f6aeaa7e528faa9` | 只作参考重写 | `src/views/（E6 参考）`：千牛搜推侧栏样式；E6 重写为 ecclaw 视图 |
| 97 | `modules/searchpush/ui/diagnostic-copy.js` | 2815 | `d7af8f6a81e63c47d6381fcdacd5ef523364e90161de41e97a13ba74dc9f31dd` | 改适配搬 | `resources/platform-packages/searchpush/core/diagnostic-copy.cjs`：诊断码/诊断号文案纯函数（无 chrome/DOM） |
| 98 | `modules/searchpush/ui/main.html` | 27451 | `621576de37125bb12a91c1af4efdc92e465d99a3f99624db4a19ef499441f788` | 只作参考重写 | `src/views/（E6 参考）`：千牛搜推侧栏页面；E6 重写 |
| 99 | `modules/searchpush/ui/main.js` | 104890 | `4a0e532e9f1a0e22c163abb75ab90928bf9e6fc581d15e011cdb3def6e1f3a4f` | 只作参考重写 | `src/views/（E6 参考）`：千牛搜推侧栏主控（chrome.storage/DOM）；E6 重写 |
| 100 | `modules/searchpush/ui/material-recovery.js` | 10885 | `242ae7c638638aa47af9eada4a4fd805d5b012272b52a722fba54ed5d4eed060` | 只作参考重写 | `src/views/（E6 参考）`：素材恢复 UI（chrome.storage）；E7 重写 |
| 101 | `modules/searchpush/ui/notice.html` | 613 | `a92644c9ef323c00634eecbae742fac0a8fcf0dd571e0876456b9708d3f37400` | 只作参考重写 | `src/views/（E6 参考）`：通知页；E6 重写 |
| 102 | `modules/searchpush/ui/notice.js` | 3720 | `0af4717deceaf9d5010b2b4bc773bc1d422a3a060bf29734130f5052d9ae80cf` | 只作参考重写 | `src/views/（E6 参考）`：通知页逻辑（含官网登录/授权分支，不搬该分支）；E6 重写 |
| 103 | `modules/searchpush/ui/support.css` | 1858 | `ae79c6b2a3151157421b454b2dbeb5008b043c5af23e9c47d3024f02818e230b` | 只作参考重写 | `src/views/（E6 参考）`：支持/反馈区样式；E6 重写 |
| 104 | `modules/searchpush/ui/upgrade.js` | 4583 | `123077508df564dd376c49d81eb6169a190c4bda5561a5f613d3d0cbfaff67f7` | 不搬 | 官网 shaozhuangai.com 版本检查/升级提示 |
| 105 | `modules/searchpush/ui/usage.js` | 1322 | `2ac7f34c574eaf76eb5f2f64febcee06eb49170a491a3b923f4e925c6decb9b0` | 不搬 | 读取官网 session 用量（/api） |
| 106 | `modules/searchpush/vendor/ffmpeg/ffmpeg-core.js` | 111804 | `67a48f11645f85439f3fde4f2119042c16b374b910206b7a7a24f342e28dcae3` | 不搬 | `resources/ecommerce/vendor/ffmpeg/（仅上游正版）`：第三方 @ffmpeg/core 0.12.10（NOTICE.txt：GPL-2.0-or-later）；用户已批准引入，但须取上游正版固定版本 + NOTICE + sha256 登记，不从插件包抠 |
| 107 | `modules/searchpush/vendor/ffmpeg/ffmpeg-core.wasm` | 32232419 | `9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7` | 不搬 | `resources/ecommerce/vendor/ffmpeg/（仅上游正版）`：同上（32,232,419 B WASM 二进制） |
| 108 | `modules/searchpush/vendor/ffmpeg/NOTICE.txt` | 594 | `ff91b3f1d060b326750b7c830b34a4f58367faea493e17e302e371f6f40bc54e` | 不搬 | `resources/ecommerce/vendor/ffmpeg/（仅上游登记参照）`：ffmpeg.wasm 许可证声明（GPL-2.0-or-later，@ffmpeg/core 0.12.10）；上游登记时参照 |
| 109 | `src/background.js` | 275847 | `75deaecf08b2152adb2694bf0d6ba0aad319ff02d5044eaec179c9b5e47f0e70` | 只作参考重写 | `resources/ecommerce/prompts/（E1 提取）`：MV3 SW 总控（275 KB，chrome 195 处 + 官网 SITE/会话 cookie）；词根拆解/需求分类 2 条提示词由 E1 逐字提取 |
| 110 | `src/business-knowledge.js` | 7932 | `fe9da219601dc383309623aee33bea6624cc9de9d147c90310cbdef360c4a1fa` | 改适配搬 | `resources/ecommerce/core/business-knowledge.cjs`：业务知识库 10 类字段 schema/归一化纯逻辑（无 chrome） |
| 111 | `src/content.js` | 66830 | `468936673c3c3b2b03541d0ea5e9c507eab372076f83aa529f65d14c7e5653c2` | 只作参考重写 | `resources/platform-packages/taobao（E3 重写参考）`：生意参谋 content script 采集（chrome.storage/DOM）；E3 按平台包动作 + 自动化脚本重写 |
| 112 | `src/creative-tools-popup.js` | 581 | `d8e8999752eb2f648d13b82059f250f14f423fcd38a4232f5ff20f8baf9d837d` | 只作参考重写 | `src/views/（E6 参考）`：popup 创作工具入口按钮；E6 重写 |
| 113 | `src/derive-date-job.js` | 2545 | `f0b38b823f6ce25c1fe7bda18b130fa6a1a646b9b6aa455fa1d50d0fc3275167` | 只作参考重写 | `resources/platform-packages/taobao（E3 参考）`：SW 日期推导作业（chrome.tabs/storage）；E3 由平台包动作接 |
| 114 | `src/derive-date.js` | 14901 | `54963f3480eff54477b7e86531a6050c682667e0493369d43c7288252a4616db` | 改适配搬 | `resources/ecommerce/core/derive-date.cjs`：日期推导 UMD 纯逻辑；剥离少量 DOM 辅助引用 |
| 115 | `src/durable-media-background.js` | 13402 | `0c97470d089da1fd72080e74de64f47f0bb89c19d077b481a770929fcb479539` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：SW 持久媒体归档（chrome.runtime/storage）；E5 主进程重写 |
| 116 | `src/durable-video-archive.js` | 9699 | `4a3ac208054da5e8c39445aa21689c497ca2cceb06aa7ae0380a200af96186ba` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：任务档案存储（chrome.storage）；E5 主进程重写 |
| 117 | `src/ecommerce-video-background.js` | 58877 | `f936f4632cde2a139ff3c32ade84de52d6cf7dde9019f713283e353e956ed155` | 只作参考重写 | `resources/ecommerce/prompts/（E1 提取）`：视频工坊后台作业（含 1 条提示词原文由 E1 提取；官网跳转分支不搬） |
| 118 | `src/ecommerce-video-popup.css` | 2902 | `60c80b607b4757c6826ee4b501f9144857ee2d9b9f39f3f43a0b5e29856985b2` | 只作参考重写 | `src/views/（E6 参考）`：视频工坊 popup 样式；E6 重写 |
| 119 | `src/ecommerce-video-popup.js` | 8488 | `c303b0660b23e97e942c9190548781da3e97bcf33b523e15c2448b6e101e5dec` | 只作参考重写 | `src/views/（E6 参考）`：视频工坊 popup 入口逻辑；E6 重写 |
| 120 | `src/feature-gate-host.js` | 7180 | `e6d6581dfe5d2a7976b31e20a335ae141901ae828f3f5c06df859d09c38f5862` | 不搬 | 官网工具授权门控（sz_tool_entitlement / OFFICIAL_SITE），SaaS 授权不引入 |
| 121 | `src/feature-gate-ui.js` | 2341 | `4accf02986842c7cb2831743d93fe2e36c3ef9ebad63740d920105b209a8c891` | 不搬 | 官网工具授权提示 UI（依赖官网校验） |
| 122 | `src/history.html` | 1393 | `b551eed423a81696a14aab1a0cde84ac8f915b8230af20fb3d6a35b11d6e386b` | 只作参考重写 | `src/views/（E6 参考）`：本机历史入口页（含官网链接，不搬该链接）；E6 重写 |
| 123 | `src/history.js` | 4438 | `d0234fd381aabd2acd6900dd88a5e2c4e1116622c27d24a5b14854e883bffb5f` | 只作参考重写 | `src/views/（E6 参考）`：本机历史页逻辑（chrome.runtime 消息）；E6 重写 |
| 124 | `src/image-translate-offscreen.html` | 356 | `2b0dde908b2f074f28a2955bdc99ad6a07e045779c017fa25848071fb1b82700` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：图片翻译 offscreen 页（加载 OCR 资源）；E5 重写 |
| 125 | `src/image-translate-offscreen.js` | 3134 | `877f63dc13816951d563bd600f0ca757704115d8fea06bdcc24fdc774f554021` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：图片翻译打包脚本（chrome 依赖）；E5 配合上游 OCR 资源重写 |
| 126 | `src/interceptor.js` | 1293 | `9d751576d98075f112a6e395f22c1133c07e8cb853720938dfe401adbea0b1ed` | 改适配搬 | `resources/platform-packages/taobao/page-hooks/interceptor.js`：MAIN 世界 fetch/XHR 钩子（1.3 KB 无 chrome）；E3 改为宿主注入脚本 |
| 127 | `src/keyword-analysis-client.js` | 12228 | `ffbe88eab04fc8819ab6d7ce9499a32f1fd217d74b36550a54830ca5727eb36a` | 不搬 | 官网 /api/keyword-analysis 客户端（shaozhuangai.com） |
| 128 | `src/keyword-analysis-job.js` | 10949 | `284e17078bde5953dc5a7d0c0b0688a4bf3438c63bdc8615f87434f487a8edbc` | 不搬 | 关键词分析作业：积分计费（billing.mode==="points"）与官网调用 |
| 129 | `src/link-refine-client.js` | 16803 | `cb67cc11197cdd3a758d6152e3b92a600beb3f77107fd3d3a46ab7deca211379` | 不搬 | 官网 /api/link-refine 客户端（shaozhuangai.com） |
| 130 | `src/link-refine-job.js` | 17940 | `c3afdb04d177fd7e9c4a1ecccf3d451a7d52adf427409d23a1004a4504265bf4` | 不搬 | 链接精修积分作业（LM_POINTS_* / 官网 API） |
| 131 | `src/linkmatrix-category.js` | 12867 | `97d75957c3e51581b793485ee33063325408e30917d745c67b3786f18be308d3` | 改适配搬 | `resources/ecommerce/core/linkmatrix-category.cjs`：类目三源投票纯 UMD 逻辑（无 chrome） |
| 132 | `src/linkmatrix-review-worker.js` | 13076 | `b86e49f13164a018662df6e8fe621b0cad6981c3d34bc9f0619dc6775cad0513` | 只作参考重写 | `electron/main/ecommerce（E4 参考）`：chrome.storage 复核令牌 worker；E4 复核流重写 |
| 133 | `src/linkmatrix-review.js` | 2411 | `aca317851323c3c89abc17b2ea1167a6e0ef95d10217747337fe06619824716f` | 改适配搬 | `resources/ecommerce/core/linkmatrix-review.cjs`：人工复核标识纯 UMD 逻辑（无 chrome） |
| 134 | `src/linkmatrix-selling-brief.js` | 5910 | `636954a14f6d25544374c3b666daf9e55785634faffb94cd2921918d23222db4` | 改适配搬 | `resources/ecommerce/prompts/（+ index.json）`：含 1 条营销企划/卖点 brief 提示词原文；E1 逐字提取并登记源 sha256 |
| 135 | `src/linkmatrix.js` | 96993 | `8efaf15b24bcab89671c0055382c5dc1cb464723e3036e3139bcabe2b60e8e5d` | 改适配搬 | `resources/ecommerce/core/linkmatrix.cjs`：20 列 schema / 评分 / L 编号纯函数（无 chrome）；剥离宿主引用（计划 E1 明定） |
| 136 | `src/local-import.js` | 33926 | `f6655884edc9209849b7a372abb89d0bba7705029edd1c474ce57ce9e109b3ac` | 改适配搬 | `resources/ecommerce/core/local-import.cjs`：本地数据导入解析纯逻辑（无 chrome；引用全局 XLSX 处 E4 改接既有 SDK） |
| 137 | `src/market-visual-client.js` | 56117 | `54932d4c10f8f441cf804b2d9e20bb3fb5d9cb43782ea1c6d60e253bd663357b` | 不搬 | 官网市场视觉 API 客户端（shaozhuangai.com + chrome.storage） |
| 138 | `src/market-visual-popup.js` | 11678 | `25894c1f4cd9bf0bd8fabdce8f5d707221c5e9db7d91e554ee455d867c886135` | 不搬 | 官网市场视觉配套 popup UI，依赖上述客户端 |
| 139 | `src/market-visual-representatives.js` | 10305 | `9517011c58d75eb1f38904a18f704ad6665aec49c93b90e9d4275c68b5e60cc0` | 改适配搬 | `resources/ecommerce/core/market-visual-representatives.cjs`：代表商品挑选纯 UMD 算法（无 chrome） |
| 140 | `src/obsidian-knowledge.js` | 33872 | `25731d2680a396b972d1ad77187fff7eeab3383402f3b8e2cbf858bd9be7136c` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：Obsidian 本地 REST（127.0.0.1:27124）桥；E5 知识库按 ecclaw 存储重写，是否保留 Obsidian 桥另定 |
| 141 | `src/official-navigation.js` | 4528 | `b65e5be67b239b8bbd234ce6308721354b4cfde4f24f279ef6de98e834ee4416` | 不搬 | 官网导航 URL 映射与 popup tab 钩子 |
| 142 | `src/official-redirect.js` | 415 | `ec24664076bc59fe5295c9cd1c98003a2272eff53accddd43b85bce5a29a6e73` | 不搬 | labs 入口页跳转官网重定向 |
| 143 | `src/popup.css` | 50518 | `1d81dd3b02e464f4265524474e145fc27f30e128075fd06feeaa34aad209bd28` | 只作参考重写 | `src/views/（E6 参考）`：扩展弹窗样式；E6 重写（ecclaw 命名） |
| 144 | `src/popup.html` | 66608 | `c2727d549cd12971990810263e21400c30d6f9efd7c750798d8fb8c2d7b12a25` | 只作参考重写 | `src/views/（E6 参考）`：扩展弹窗页面（含 22 处官网登录/购买积分链接，不搬）；E6 重写 |
| 145 | `src/popup.js` | 350750 | `89344f3c826942b018eb5ca69a7a15cdc9a62d63afdd8f7af35800aec2ef0630` | 只作参考重写 | `src/views/（E6 参考）`：扩展弹窗主控（350 KB，官网登录/积分/模型设置）；E6 重写，模型调用走 ecclaw 配置 |
| 146 | `src/reference-detail-background.js` | 78451 | `f0883b712c29b7d2a89e82f3ca4f64ccf123fb5bdd1407e9bad8f95f18b58df3` | 只作参考重写 | `resources/platform-packages/taobao（E3 重写参考）`：参考成详后台编排；E3 平台包动作重写 |
| 147 | `src/reference-detail-capture-core.js` | 28016 | `f5dff5459f954c2c2999b3007e1e81d6c5911076df8cf04cb3cbbb9eded321d5` | 改适配搬 | `resources/platform-packages/taobao/core/reference-detail-capture-core.cjs`：参考成详采集核心纯逻辑（require 同目录合同） |
| 148 | `src/reference-detail-content.js` | 138916 | `d2e25b6382062aa4af7f3e9607aeeb3e0c94917b7a0f350d727f1ef3ee78df7c` | 只作参考重写 | `resources/platform-packages/taobao（E3 重写参考）`：详情页 DOM 采集 content script（chrome 5 处）；E3 重写 |
| 149 | `src/reference-detail-contract.js` | 182161 | `ebe252deaf47a661dc0fedbc02bbed07fc0fd1b05856e144f203c72a5dffba55` | 改适配搬 | `resources/platform-packages/taobao/core/reference-detail-contract.cjs`：参考成详数据合同纯逻辑（无 chrome/DOM） |
| 150 | `src/reference-detail-interceptor.js` | 36948 | `070023597af593f2725cb1caa84dc4f64aa4dabf3354e79f6b1a8a035fcfbe7b` | 改适配搬 | `resources/platform-packages/taobao/page-hooks/reference-detail-interceptor.js`：MAIN 世界参考成详拦截器（无 chrome）；E3 适配宿主注入 |
| 151 | `src/reference-detail-ocr-background.js` | 7693 | `14bc1f31e553490ffd261cdd5c03e286265b4b949ab6db58a108e2d2c620029a` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：OCR 后台作业；E5 用 resources/ecommerce/vendor OCR 重写 |
| 152 | `src/reference-detail-ocr-core.js` | 10137 | `e543dadf8eef484f42aa8b80fc80c912736295737a203bf203b0a8894858e9d2` | 改适配搬 | `resources/ecommerce/core/reference-detail-ocr-core.cjs`：OCR 限额/参数纯逻辑（无 chrome）；E5 配合上游 tesseract.js 使用 |
| 153 | `src/reference-detail-ocr-offscreen.js` | 11469 | `185bf61c5074834a245a3f8c6eb97bdb0e9ebc84dbe9661fbf7912cfda7446c7` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：chrome.offscreen OCR 适配；E5 主进程重写 |
| 154 | `src/scene-extension-popup.css` | 242 | `81d1aea43931c44c28892d4699606971984b648bf3ec0bd2321b36345822a00c` | 只作参考重写 | `src/views/（E6 参考）`：场景延展 popup 样式；E6 重写 |
| 155 | `src/scene-extension-popup.js` | 2747 | `0493b91a00dfc961c84f71c669043a41620651562dd7be32bf245fa113981d57` | 只作参考重写 | `src/views/（E6 参考）`：场景延展 popup 入口；E6 重写 |
| 156 | `src/searchpush-host.js` | 2650 | `932ff65124022b36cda35db2d9355c5dd6128378265dada9ebc366d6580560bd` | 只作参考重写 | `electron/main/ecommerce（E7 参考）`：SW 内 offscreen 协调器（chrome 14 处），仅 MV3 运行时需要 |
| 157 | `src/searchpush-natives.js` | 332 | `a401a93ab2411c044dc26d7198efc958cbdfd96a378f25ea168a27b8638182a2` | 不搬 | Chrome API addListener 兼容补丁，仅 MV3 SW 需要 |
| 158 | `src/searchpush-open.js` | 290 | `e391fd8fd5d675ad6866adde8138c4addfd16f83e5908417e6d1807836db2a52` | 不搬 | 打开 Chrome sidePanel 的小脚本，仅扩展运行时需要 |
| 159 | `src/subject-assets.js` | 3514 | `1e478731565408d4e70715fe36c6b294ebb1344bf364df20748c79adb6a2213b` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：IndexedDB 素材库封装；E5 改主进程存储重写 |
| 160 | `src/subject-orchestration.js` | 18186 | `4e2ea5d70d4698e5c73f6a2b798db7cc624ba6499fc2cdc5f51fa68d59e8ee8b` | 改适配搬 | `resources/ecommerce/core/subject-orchestration.cjs`：SUBJECT_PLAN_V1 / 20 列承接定位纯逻辑（无 chrome） |
| 161 | `src/taobao-image-translate.js` | 61758 | `5a1dd6484c3777e146fd98e76fdc01c163c7ea75c235128da06ad4f9d1c317a3` | 只作参考重写 | `resources/platform-packages/taobao（E3/E5 参考）`：淘宝搜索页图片翻译 DOM UI（chrome.storage）；E3/E5 重写 |
| 162 | `src/taobao-market.js` | 43326 | `ae04d2372f832e44dfd0646638fcde52abe7327bb2e22d9935340bda2c05ff72` | 只作参考重写 | `resources/platform-packages/taobao（E3 重写参考）`：淘宝搜索页市场数据采集 DOM 脚本；E3 重写 |
| 163 | `src/taobao-sku-background.js` | 30373 | `0d7b6e795d58fbeb8d2e81b8bc663bba804c16ed9892914a874d59cf67145dce` | 只作参考重写 | `resources/platform-packages/taobao（E3 重写参考）`：SKU 快照后台编排；E3 重写 |
| 164 | `src/taobao-sku-content.js` | 29041 | `bf9d7651ea952f34029b5e338ce9a032b377adc98239484e9f78b796a94d49bf` | 只作参考重写 | `resources/platform-packages/taobao（E3 重写参考）`：SKU 采集 content script（chrome 5 处）；E3 重写 |
| 165 | `src/taobao-sku-core.js` | 51717 | `0166ce2128aed6f785bc12b3d9ac213028eedaec85221f66f49e6180c2380287` | 改适配搬 | `resources/platform-packages/taobao/core/taobao-sku-core.cjs`：淘宝/天猫/1688 SKU 快照纯逻辑（无 chrome） |
| 166 | `src/taobao-sku-interceptor.js` | 46321 | `b40fb11c663ffb5949b6679049e532e1c6c3ccb2ad7fd984e6ad298b6b666c5c` | 改适配搬 | `resources/platform-packages/taobao/page-hooks/taobao-sku-interceptor.js`：MAIN 世界 SKU 接口拦截纯脚本；E3 适配宿主注入 |
| 167 | `src/taobao-sku-preview.css` | 11016 | `463bbac2bb65e674ab725aaefb2e339e80ad629dcd8cdf44189f8d7def00915d` | 只作参考重写 | `src/views/（E6 参考）`：SKU 预览样式；E6 重写 |
| 168 | `src/taobao-sku-preview.js` | 54818 | `caaa0b73478a47ee5d0ee702fdb6a817ba351b54147fb555dee45e7f2c6d0dee` | 只作参考重写 | `src/views/（E6 参考）`：SKU 预览 DOM UI；E6 重写 |
| 169 | `src/taobao-visual-lab-background.js` | 17638 | `e8f68a16b43fac3bd1968316800c8f9da65780c53cd3181951459dd63b48add7` | 只作参考重写 | `electron/main/ecommerce（E5 参考）`：视觉实验后台（chrome 5 处）；E5 重写 |
| 170 | `src/taobao-visual-lab.js` | 56162 | `fc01b10e12eb72b09e9ab14b036ab5bdbb0901499731a5904c3fb9ce442bffdf` | 只作参考重写 | `src/views/（E6 参考）`：视觉实验 DOM UI；E6 重写 |
| 171 | `src/vendor/LICENSE` | 11355 | `4d2a38ac35cda06a555c84074a819d413339cd3691b822cae50f8f322fe01f64` | 不搬 | SheetJS Apache-2.0 许可证原文（对应 xlsx.full.min.js）；不引入 |
| 172 | `src/vendor/reference-codecs/canvg-LICENSE` | 1144 | `86622ffc909487e6029235d31503263b796895679b0926f4a4d6f02d2623fde0` | 不搬 | canvg 4.0.3 MIT 许可证原文；不引入 |
| 173 | `src/vendor/reference-codecs/libheif-bundle-1.23.5.js` | 2044206 | `074b2b55ef3de477ba9f794ca381f3f0324c1cba8c91b4af07395f39c22d54cc` | 不搬 | 第三方 libheif-js 1.23.5（LGPL-3.0）；不引入 |
| 174 | `src/vendor/reference-codecs/libheif-js-LICENSE` | 7652 | `e3a994d82e644b03a792a930f574002658412f62407f5fee083f2555c5f23118` | 不搬 | libheif-js LGPL-3.0 许可证原文；不引入 |
| 175 | `src/vendor/reference-codecs/libheif-WASM-LICENSE` | 44366 | `fa81ce652315b013359d6e8e4744335f31a50c7c192907176d3632f78a3b4596` | 不搬 | libheif WASM 许可证原文（libheif LGPL，封装 MIT）；不引入 |
| 176 | `src/vendor/reference-codecs/pako-inflate-3.0.3.js` | 32553 | `04a895459e5b456d4883d55f14e2e414864ee023b90b1ce51c759cf7b7ade73b` | 不搬 | 第三方 pako 3.0.3（MIT AND Zlib）；不引入 |
| 177 | `src/vendor/reference-codecs/pako-LICENSE` | 1104 | `a04665b3b2de56c66730c1f720f528175739e4104f79073614aa611da1e85539` | 不搬 | pako 3.0.3 MIT 许可证原文；不引入 |
| 178 | `src/vendor/reference-codecs/performance-now-license.txt` | 1052 | `c3af1272f30870168177e888b184c1f802e5081e75a126c794670c0b562d3783` | 不搬 | performance-now 2.1.0 MIT 许可证原文；不引入 |
| 179 | `src/vendor/reference-codecs/PROVENANCE.json` | 5737 | `a27512e5c6ecfa47a39dc29045e36a8880dd4d35b40331b26041e3827b0b07b4` | 不搬 | 第三方件来源登记（SZ_REFERENCE_CODECS_PROVENANCE_V1）；随包参考，不随 ecclaw 分发 |
| 180 | `src/vendor/reference-codecs/raf-LICENSE` | 1075 | `6b2194e178545b3dcde4a40a09b5f6c00bd9b5b695db0c826c14995c6c9b4ec5` | 不搬 | raf 3.4.1 MIT 许可证原文；不引入 |
| 181 | `src/vendor/reference-codecs/rgbcolor-LICENSE.txt` | 1182 | `86045408b01f66f9319a2fe7bc7f7e115f272956ac44d2d840fc00127124a78c` | 不搬 | rgbcolor 1.0.1 随包 MIT 式许可证原文；不引入 |
| 182 | `src/vendor/reference-codecs/stackblur-canvas-LICENSE-MIT.txt` | 1060 | `609e3755e6e7a048b8ca85de25233cfc4f62ec7cb9afeea603269a03b73db197` | 不搬 | stackblur-canvas 2.7.0 MIT 许可证原文；不引入 |
| 183 | `src/vendor/reference-codecs/svg-codec-canvg4-xmldom0.9.12.js` | 202172 | `aa5205e71f5a9b27d9a5366242c9dc30e9ec8d61eee2706c7fe0deb6ab348769` | 不搬 | 第三方合并包 canvg 4.0.3 + @xmldom/xmldom 0.9.12（MIT）；不引入 |
| 184 | `src/vendor/reference-codecs/svg-pathdata-LICENSE` | 1089 | `cd05e8e2516f46a2cd79494bbabdea76f874e8d049dbc19a76b367534a4e013e` | 不搬 | svg-pathdata 6.0.3 MIT 许可证原文；不引入 |
| 185 | `src/vendor/reference-codecs/UTIF-3.1.0.js` | 58271 | `e3e76115f49571e39624c3316a76b3c4c5b2c5ca518dfec4b66a9f7af8c6d059` | 不搬 | 第三方 UTIF 3.1.0（MIT）；不引入 |
| 186 | `src/vendor/reference-codecs/UTIF-LICENSE` | 1065 | `c1fb8861eca211bf5aea574358aba7039396c0c1824c2a1477cc126d398efd89` | 不搬 | UTIF 3.1.0 MIT 许可证原文；不引入 |
| 187 | `src/vendor/reference-codecs/xmldom_xmldom-LICENSE` | 1298 | `4da724fc305d81606b245b324d4d2586916b9d248b23d82183df753ace0fdf71` | 不搬 | @xmldom/xmldom 0.9.12 MIT 许可证原文；不引入 |
| 188 | `src/vendor/reference-detail-ocr/ASSETS.json` | 3305 | `a8b36365aa71334f0a96953eba3e1d0abdd05b09a2c578f04cce5eb11093e9dd` | 不搬 | tesseract 资产来源登记（SZ_LOCAL_OCR_ASSETS_V1）；上游拉取时参照 |
| 189 | `src/vendor/reference-detail-ocr/core/tesseract-core-lstm.wasm.js` | 3954181 | `775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687` | 不搬 | `resources/ecommerce/vendor/ocr/（仅上游正版）`：第三方 tesseract.js-core 6.1.2 LSTM（Apache-2.0）；同上，取上游正版 |
| 190 | `src/vendor/reference-detail-ocr/core/tesseract-core-simd-lstm.wasm.js` | 3954569 | `9d7c43fb206dc9f48475228b46bf35f888fa9e6259da2e67d5a75c77049f2dc7` | 不搬 | `resources/ecommerce/vendor/ocr/（仅上游正版）`：第三方 tesseract.js-core 6.1.2 SIMD LSTM（Apache-2.0）；同上 |
| 191 | `src/vendor/reference-detail-ocr/lang/chi_sim.traineddata.gz` | 1718768 | `b8a23f10c7de500891eb458a8adc9cc58ab7f242f08b7d149f5e9aea4ad5db7c` | 不搬 | `resources/ecommerce/vendor/ocr/（仅上游正版）`：第三方 tessdata_best chi_sim 4.0.0_best_int（Apache-2.0）；用户已批准，取上游正版 |
| 192 | `src/vendor/reference-detail-ocr/licenses/tessdata_best-LICENSE` | 10173 | `a6cba85bc92e0cff7a450b1d873c0eaa2e9fc96bf472df0247a26bec77bf3ff9` | 不搬 | tessdata_best 许可证原文（Apache-2.0）；随上游件登记 |
| 193 | `src/vendor/reference-detail-ocr/licenses/tesseract.js-core-LICENSE` | 11358 | `c6596eb7be8581c18be736c846fb9173b69eccf6ef94c5135893ec56bd92ba08` | 不搬 | tesseract.js-core 6.1.2 许可证原文（Apache-2.0）；随上游件登记 |
| 194 | `src/vendor/reference-detail-ocr/licenses/tesseract.js-LICENSE.txt` | 11357 | `b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1` | 不搬 | tesseract.js 6.0.1 许可证原文（Apache-2.0）；随上游件登记 |
| 195 | `src/vendor/reference-detail-ocr/tesseract.min.js` | 62961 | `10fff78484067759c43028a02a72d76d0b90eb17302bb23b58a9ec5410bc928b` | 不搬 | `resources/ecommerce/vendor/ocr/（仅上游正版）`：第三方 tesseract.js 6.0.1（Apache-2.0）；用户已批准，取上游 npm 正版固定版本，不从插件包抠 |
| 196 | `src/vendor/reference-detail-ocr/tesseract.min.js.LICENSE.txt` | 149 | `cdf963ced7d25a0f98901a547647b4d6e2dbe0197fd78c87a059a87b0e542fe2` | 不搬 | tesseract.min.js 随包附带声明（regenerator-runtime MIT）；上游登记时参照 |
| 197 | `src/vendor/reference-detail-ocr/worker.min.js` | 111162 | `38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842` | 不搬 | `resources/ecommerce/vendor/ocr/（仅上游正版）`：第三方 tesseract.js 6.0.1 worker（Apache-2.0）；同上 |
| 198 | `src/vendor/reference-detail-ocr/worker.min.js.LICENSE.txt` | 466 | `45f54171aeaa1d10c0c1a66f374b7bba1f02472b1487fbe892eec04f840002ac` | 不搬 | worker.min.js 随包附带声明（buffer MIT / ieee754 BSD-3-Clause / regenerator-runtime MIT / zlib.js MIT）；上游登记时参照 |
| 199 | `src/vendor/xlsx.full.min.js` | 881727 | `c9506197caf809a075b6dee1da0d36fb19da7158ffe8a88e7b0c96c5d8623c99` | 不搬 | 第三方 SheetJS xlsx（文件内 version="0.18.5"，Apache-2.0）；不引入，ecclaw 用既有 saveXLSX / readXlsxFirstSheet |
| 200 | `src/video-asset-bridge.js` | 5816 | `36969dc5aaba8db9ba461be07b0b8ab2d9bc30217155bcc1442a1a2108facba9` | 不搬 | 官网素材桥（ORIGIN https://shaozhuangai.com 素材/任务 API） |
| 201 | `src/visual-lab-popup.js` | 5639 | `50f91eb65e68af5a11aefdb91ca85529dd4c66d379c2f5534fc1f21a4201f880` | 只作参考重写 | `src/views/（E6 参考）`：视觉实验 popup 入口；E6 重写 |
| 202 | `src/xlsx.js` | 11782 | `b8ab046d4b8d59f497114555c4cdd9d7b651efd9c9ba8177e76c4ae40533d449` | 只作参考重写 | `electron/main/ecommerce（E4 参考）`：少壮原创轻量 xlsx 读取器（挂 DOM）；ecclaw 复用既有 SDK readXlsxFirstSheet，不直接搬 |

## B. 分类口径与统计

- **原样搬**：字节不改直接落盘（附源标注）；目标路径明确。
- **改适配搬**：以源文件为底本拷贝后做最小适配（加 `'use strict'`/源标注、剥离 chrome/DOM/官网常量、提取常量等），算法不改；目标路径明确。
- **只作参考重写**：源文件不直接拷贝，作为 ecclaw 侧（`src/views`、`electron/main/ecommerce`、`resources/platform-packages/*`）重写的逐行参考；含界面/存储/Chrome MV3 宿主绑定的文件归此类。
- **不搬**：第三方件（`src/vendor/**`、`modules/searchpush/vendor/**`，其中 tesseract.js/ffmpeg.wasm 仅按用户批准从上游正版拉取，不从插件包抠）、少壮 SaaS 站点 API/鉴权/积分/官网授权/官网跳转、平台商标与无关模块、扩展清单与构建产物。

分类统计（实测，合计应 = 202）：

| 分类 | 文件数 | 字节 |
| --- | ---: | ---: |
| 原样搬 | 4 | 4346 |
| 改适配搬 | 54 | 938491 |
| 只作参考重写 | 86 | 4659180 |
| 不搬 | 58 | 46569544 |
| **合计** | **202** | **52171561** |

分类要点：

1. **原样搬（4）**：仅 `icons/icon16|48|128.png`（目视核对为通用橙色圆角放大镜图形，无平台商标/文字/肖像）与 `labs/image-prompt-lab/fixtures/link-row.sample.json`。
2. **改适配搬（54）**：E1 核心合同（7 份 `labs/*-contract.js` → `resources/ecommerce/contracts/*.json`）、纯逻辑 core（linkmatrix 等 → `resources/ecommerce/core/*.cjs`）、searchpush 合同与纯逻辑 core（24 个 `core/*.js` + `contracts.js` + `ui/diagnostic-copy.js` → `resources/platform-packages/searchpush/`）、taobao 包纯逻辑与页面钩子（`taobao-sku-core`、`reference-detail-*` → `resources/platform-packages/taobao/`）。
3. **searchpush core 的 SaaS 剥离点（已核对源码）**：
   - `modules/searchpush/core/pilot.js`（`/api/searchpush-pilot/v2`、`X-Material-Pilot-Grant`、额度/价格常量）与 `core/gate.js`（官网账号门控、去官网登录/开通30天文案）标 **不搬**；但 `batch-order.js`、`batch-priority.js`、`settled-retry.js` 引用 `pilot.js` 的常量（如 `MAX_ATTEMPTS`、`validMaxPoints`、`UUID_RE`），E1/E7 改适配时需把纯常量抽出或内联，不得带入官网 API。
   - `contracts.js` 含 `PILOT_SITE:"https://shaozhuangai.com"`；`core/video-services.js` 含 `relay:{origin:"https://sub.shaozhuangai.com", secret:"IMAGE_SERVICE_KEY"}` → 改适配时删除。
4. **只作参考重写（86）**：界面/Chrome 宿主/存储层文件。提示词原文所在源文件（`src/background.js`、`labs/image-prompt-lab/background.js`、`src/ecommerce-video-background.js`、`modules/searchpush/core/video-plan.js`、`src/linkmatrix-selling-brief.js`、`labs/product-fit-lab/product-fit.js` 等）由 E1 逐字提取到 `resources/ecommerce/prompts/` 并写 `index.json`。
5. **不搬（58）**：第三方件 32 个（`src/vendor/**` 29 + `modules/searchpush/vendor/ffmpeg/**` 3）+ 官网 API/鉴权/积分/授权/跳转 22 个 + 开发期侦察/构建产物/扩展清单/Chrome 兼容脚本 9 个；详见 §C、§D。

## C. 第三方许可证核对（以随包文件为准，逐项）

核对依据（不凭记忆）：`src/vendor/reference-codecs/PROVENANCE.json`、`src/vendor/reference-detail-ocr/ASSETS.json`、`modules/searchpush/vendor/ffmpeg/NOTICE.txt`、各 `*-LICENSE*` 原文首尾、`src/vendor/LICENSE`、各打包文件头注释。快照内无 `package.json`。

### C.1 用户裁决门：已批准引入 `resources/ecommerce/`（取上游正版固定版本 + LICENSE + sha256 登记，不从插件包抠）

| 库名 | 版本证据（随包） | 许可证要点（随包原文） | 大小（快照内文件） | 用途 | 处置 |
| --- | --- | --- | --- | --- | --- |
| tesseract.js | `ASSETS.json`：`tesseractJs: "6.0.1"`；源 `registry.npmjs.org/tesseract.js/-/tesseract.js-6.0.1.tgz`（modified=false） | Apache-2.0（`licenses/tesseract.js-LICENSE.txt` 为 Apache 2.0 全文）；`tesseract.min.js.LICENSE.txt` 含 regenerator-runtime (MIT)；`worker.min.js.LICENSE.txt` 含 buffer (MIT)、ieee754 (BSD-3-Clause)、regenerator-runtime (MIT)、zlib.js (MIT) | `tesseract.min.js` 62,961 B；`worker.min.js` 111,162 B；两份 LICENSE 共 11,357 + 149 + 466 B | 参考成详 / 图片翻译本地 OCR（offscreen） | **已批准引入** → `resources/ecommerce/vendor/ocr/`；取上游 npm 正版 6.0.1，保留全部 LICENSE，拉取后登记实际 sha256（快照参考 sha256：`tesseract.min.js` `10fff784…c928b`、`worker.min.js` `38645599…b842`） |
| tesseract.js-core | `ASSETS.json`：`tesseractCore: "6.1.2"`；源 `registry.npmjs.org/tesseract.js-core/-/tesseract.js-core-6.1.2.tgz`（modified=false） | Apache-2.0（`licenses/tesseract.js-core-LICENSE` 为 Apache 2.0 全文） | `core/tesseract-core-lstm.wasm.js` 3,954,181 B；`core/tesseract-core-simd-lstm.wasm.js` 3,954,569 B | LSTM_ONLY OCR 内核（WASM 内嵌于两个 .wasm.js） | **已批准引入** → `resources/ecommerce/vendor/ocr/core/`；取上游 npm 正版 6.1.2 + LICENSE（参考 sha256：`775a35df…0687`、`9d7c43fb…2dc7`） |
| tessdata_best chi_sim | `ASSETS.json`：`language: "chi_sim"`、`languageVariant: "4.0.0_best_int"`；源 `raw.githubusercontent.com/naptha/tessdata/gh-pages/4.0.0_best_int/chi_sim.traineddata.gz`（modified=false） | Apache-2.0（`licenses/tessdata_best-LICENSE` 为 Apache 2.0 全文，来源 tesseract-ocr/tessdata_best） | `lang/chi_sim.traineddata.gz` 1,718,768 B | 简体中文训练数据 | **已批准引入** → `resources/ecommerce/vendor/ocr/lang/`；取上游正版 4.0.0_best_int + LICENSE（参考 sha256：`b8a23f10…db7c`） |
| @ffmpeg/core（ffmpeg.wasm） | `NOTICE.txt`：`@ffmpeg/core 0.12.10 (single-thread build), unmodified, as published on npm`；项目 `github.com/ffmpegwasm/ffmpeg.wasm` | **GPL-2.0-or-later**（NOTICE.txt 原文；源码可从项目地址获取） | `ffmpeg-core.js` 111,804 B；`ffmpeg-core.wasm` 32,232,419 B；`NOTICE.txt` 594 B | offscreen 视频拼接 + 配音合成 | **已批准引入** → `resources/ecommerce/vendor/ffmpeg/`；取上游 npm `@ffmpeg/core@0.12.10` 正版固定版本，随附 NOTICE.txt 与许可证并登记 sha256（快照参考 sha256：`67a48f11…cae3`、`9f57947a…b7b7`）；GPL 分发需保留源码可获取说明 |

### C.2 其余第三方件（暂不引入，不进 ecclaw 分发包）

| 库名 | 版本证据 | 许可证要点（随包文件） | 大小 | 用途（源包内） | 处置 |
| --- | --- | --- | --- | --- | --- |
| canvg | `PROVENANCE.json`：4.0.3 | MIT（`canvg-LICENSE`，Copyright 2010-present Gabe Lerner） | 合并在 `svg-codec-canvg4-xmldom0.9.12.js`（202,172 B） | 参考图 SVG 转码 | 暂不引入 |
| @xmldom/xmldom | `PROVENANCE.json`：0.9.12 | MIT（`xmldom_xmldom-LICENSE`） | 同上合并包 | 同上 | 暂不引入 |
| svg-pathdata | `PROVENANCE.json`：6.0.3 | MIT（`svg-pathdata-LICENSE`） | 同上合并包（传递依赖） | 同上 | 暂不引入 |
| stackblur-canvas | `PROVENANCE.json`：2.7.0 | MIT（`stackblur-canvas-LICENSE-MIT.txt`） | 同上合并包（传递依赖） | 同上 | 暂不引入 |
| raf | `PROVENANCE.json`：3.4.1 | MIT（`raf-LICENSE`） | 同上合并包（传递依赖） | 同上 | 暂不引入 |
| rgbcolor | `PROVENANCE.json`：1.0.1（备注 `MIT OR SEE LICENSE IN FEEL-FREE.md`） | 随包 `rgbcolor-LICENSE.txt` 为 MIT 式授权（Copyright 2016 Stoyan Stefanov） | 同上合并包（传递依赖） | 同上 | 暂不引入 |
| performance-now | `PROVENANCE.json`：2.1.0 | MIT（`performance-now-license.txt`） | 同上合并包（传递依赖） | 同上 | 暂不引入 |
| UTIF | `PROVENANCE.json`：3.1.0 | MIT（`UTIF-LICENSE`） | `UTIF-3.1.0.js` 58,271 B | 参考图 TIFF 解码 | 暂不引入 |
| pako | `PROVENANCE.json`：3.0.3（`MIT AND Zlib`） | MIT（`pako-LICENSE`，Copyright 2014-2017 Vitaly Puzrin and Andrei Tuputcyn） | `pako-inflate-3.0.3.js` 32,553 B | 参考图解压 | 暂不引入 |
| libheif-js | `PROVENANCE.json`：1.23.5（tarball/integrity 已登记） | **LGPL-3.0**（`libheif-js-LICENSE` 为 LGPLv3 全文；`libheif-WASM-LICENSE`：libheif 为 LGPL，示例/封装为 MIT） | `libheif-bundle-1.23.5.js` 2,044,206 B | 参考图 HEIC 解码 | 暂不引入 |
| SheetJS xlsx | 文件内 `version="0.18.5"`；头注释 `xlsx.js (C) 2013-present SheetJS` | Apache-2.0（`src/vendor/LICENSE` 为 Apache 2.0 全文，Copyright 2012-present SheetJS LLC） | `xlsx.full.min.js` 881,727 B | 扩展内 Excel 导入导出 | 暂不引入（ecclaw 复用既有 SDK `saveXLSX` / `readXlsxFirstSheet`） |

### C.3 不得搬运清单（授权不覆盖）

1. **平台商标/标识**：淘宝/天猫/千牛/生意参谋/巨量/Seedance 等名称、Logo、图形标识不随授权；快照内未提供这些商标的独立图形文件（仅代码选择器/文案中出现平台名，作为页面定位与必要指称保留在对内代码，**不得**作为 ecclaw 产品 UI 品牌名或 Logo）。UI 统一 ecclaw 命名，不出现「少壮AI」作为产品名。
2. **他人肖像 / 明星图 / 商品图**：快照内无任何肖像或商品图片素材（唯一图片资源为 `icons/icon16|48|128.png` 通用图标）。运行期采集到的平台/店铺图片不入库分发。
3. **第三方字体素材**：实测 `*.css`/`*.html` 中无 `@font-face`、`fonts.googleapis/gstatic`、`.woff/.woff2`、`data:image` 命中；快照内无字体文件。
4. **第三方库**：`src/vendor/**` 与 `modules/searchpush/vendor/**` 全部不随包搬运（tesseract.js / ffmpeg.wasm 仅按 §C.1 由上游正版拉取）。
5. **扩展 public key**：`manifest.json` 中的 `key` 字段不搬运。
6. **少壮官网账号/积分/邀请码/授权/计费/API**：见 §D，一律不引入。

## D. 站点 API / 鉴权 / 官网积分相关（不搬，SaaS 依赖去除）

实测命中（域名 `shaozhuangai.com` 共 65 处、跨 23 个文件；核心命中如下）：

| 文件 | 实测命中内容 | 处置 |
| --- | --- | --- |
| `src/background.js` | `SITE="https://shaozhuangai.com"`、`SESSION_COOKIE_NAME="sanjie_session"`、`chrome.cookies.getAll({name:"sanjie_session",domain:"shaozhuangai.com"})`、`/api/auth/me` | 不搬（仅提示词原文由 E1 提取） |
| `manifest.json` | `host_permissions` 含 `https://shaozhuangai.com/*`、`https://*.shaozhuangai.com/*`；`externally_connectable.matches` 含 `https://shaozhuangai.com/searchpush-pilot/*` | 不搬 |
| `src/feature-gate-host.js` / `src/feature-gate-ui.js` | `STORAGE_KEY="sz_tool_entitlement"`、`OFFICIAL_SITE="https://shaozhuangai.com"`、读 `sanjie_session` cookie、官网授权校验 | 不搬 |
| `src/keyword-analysis-client.js` / `keyword-analysis-job.js` | `ORIGIN="https://shaozhuangai.com"`、`BASE="/api/keyword-analysis"`；`billing.mode==="points"` 积分 | 不搬 |
| `src/link-refine-client.js` / `link-refine-job.js` | `ORIGIN="https://shaozhuangai.com"`、`BASE="/api/link-refine"`；`LM_POINTS_*` 积分确认 | 不搬 |
| `src/market-visual-client.js` / `market-visual-popup.js` | `ORIGIN="https://shaozhuangai.com"` 市场视觉 API | 不搬 |
| `src/video-asset-bridge.js` | `ORIGIN="https://shaozhuangai.com"` 素材/任务桥接 API | 不搬 |
| `src/official-navigation.js` / `src/official-redirect.js` | 官网导航 URL 映射；labs 入口页 `location.replace` 跳官网 | 不搬 |
| `modules/searchpush/background/site-session.js` | `/api/auth/me`、`/api/feature-access`、`sanjie_session`、`x-sanjie-session` | 不搬 |
| `modules/searchpush/core/gate.js` | 官网账号门控文案「去官网登录」「开通30天」 | 不搬 |
| `modules/searchpush/core/pilot.js` | `searchpush-pilot API v2`、`/api/searchpush-pilot/v2`、`X-Material-Pilot-Grant`、额度/价格常量 | 不搬 |
| `modules/searchpush/core/video-services.js` | `relay:{origin:"https://sub.shaozhuangai.com", secret:"IMAGE_SERVICE_KEY"}` | 改适配搬时删除 relay 项 |
| `modules/searchpush/contracts.js` | `PILOT_SITE:"https://shaozhuangai.com"` | 改适配搬时删除 |
| `modules/searchpush/ui/upgrade.js` / `usage.js` / `notice.js` | 官网版本检查；官网 session 用量；「去官网登录/查看官网说明」分支 | upgrade/usage 不搬；notice 只作参考重写且不搬官网分支 |
| `labs/image-prompt-lab/background.js` | `HOSTED_API_BASE="https://sub.shaozhuangai.com/v1"`（托管网关）、官网跳转 | 不搬（提示词原文由 E1 提取） |
| `src/ecommerce-video-background.js`、`src/popup.html`、`src/popup.js`、`src/history.html` | 官网视频入口跳转；popup 22 处官网登录/「购买官网积分」链接；`visionBaseUrl:"https://sub.shaozhuangai.com/v1"`；历史页官网链接 | 不搬官网/积分/托管网关（界面 E6 重写，模型调用走 ecclaw 既有配置） |
| `modules/searchpush/sw-bundle.js` | 构建产物内含站点引用 | 整体不搬 |

---

## 自检（实测核对）

- 文件清单表头 1 行 + 分隔行 1 行 + **数据行 202 行**；实测扩展目录文件数 **202** → 数据行数 == 实测文件数：**通过（202 == 202）**。
- 清单为 202 个实测路径的 1:1 映射（排序与实测 TSV 一致，无重复、无遗漏、无多余）。
- 字节列合计：52171561（== 实测目录总字节 52171561，一致）。
- 分类计数合计：原样搬 4 + 改适配搬 54 + 只作参考重写 86 + 不搬 58 = 202（== 202，通过）。
- ZIP sha256 实测 `fd7a7b06df427de11094d81a41c51a9b306dc4b594647f12a1be41d17601103b`与预期 `fd7a7b06df427de11094d81a41c51a9b306dc4b594647f12a1be41d17601103b`：一致。
- ZIP 条目 202 / 解压字节 52171561 / 逐文件 sha256 比对缺失 0、不一致 0（实测）。
- 说明：sha256 为小写十六进制；字节数为文件实际大小（`Get-ChildItem -Force` 递归 + `Get-FileHash`，2026-12-22 实测）。
