# E1 · 少壮AI「千牛搜推」核心逻辑搬运台账

> 阶段：E1（资产清单 `docs/ecommerce-integration/asset-inventory.md` §B 分类口径 / §D SaaS 剥离表的执行件）
> 源快照（只读，未改动）：`reports/shaozhuang-rea/ext-src/shaozhuang-ai-2.3.14/`
> 授权：用户 2026-12-22 在本项目会话说明已获开发者少壮许可，可搬原创源码。
> 本文所有字节数与 sha256 均**从磁盘回读**生成，未取自任何摘要或记忆。

## 0. 结论速览

- 源 `modules/searchpush/core/` 共 **29** 个 `.js`（另加 `modules/searchpush/contracts.js` 1 个）。
- **已搬 28** 个源文件 → 28 个 `.cjs` 产物（其中 `contracts.js` 单独落在包根、`pilot.js` 只贡献一个派生常量文件）。
- **未搬 2** 个源文件：`gate.js`、`pilot.js`——两者均由资产清单 §D 明确判定「不搬」，**没有任何一个文件是因为依赖 DOM / 浏览器宿主而不搬**（详见 §2）。
- 产物目录：`resources/platform-packages/searchpush/core/*.cjs`（28 个）+ `resources/platform-packages/searchpush/contracts.cjs`（1 个）= **29** 个文件。

## 1. 逐文件判定表（源 → 目标，字节数 + sha256 盘上回读）

| 源文件（相对源快照根） | 源字节 | 源 sha256 | 判定 | 目标文件（相对仓库根） | 目标字节 | 目标 sha256 |
| --- | ---: | --- | --- | --- | ---: | --- |
| `modules/searchpush/core/batch-order.js` | 20655 | `4221ccc8d3ef7659e67b8b200463bc3a4448f923bf343220b28522cd2900ea70` | **MOVED** | `resources/platform-packages/searchpush/core/batch-order.cjs` | 20768 | `c319647c6917e931847f9248ad245bdc050e828ecf47f868825d96fa2d441f8d` |
| `modules/searchpush/core/batch-priority.js` | 10272 | `80e722ec46db8dfa16c077c2fe8780e37915d7910f1366be5630d913190eb98a` | **MOVED** | `resources/platform-packages/searchpush/core/batch-priority.cjs` | 10454 | `826f332effca80641f39ecd6a34ee20102714733551e6077a0afd9acebbb2848` |
| `modules/searchpush/core/batch-slots.js` | 480 | `b999416c42578abacf149e5e9c857d2870542c79c5a71d801a5b0d649f90acd6` | **MOVED** | `resources/platform-packages/searchpush/core/batch-slots.cjs` | 632 | `f87c917f0bf40681b39a3048f171909ada4759a20f4972c85be6c981f5e0e5e7` |
| `modules/searchpush/core/entry-evidence.js` | 1367 | `8968dc54be07d0f297679d68fd79876c5a5bcbd217ef8322c2ab96e5c03fce6b` | **MOVED** | `resources/platform-packages/searchpush/core/entry-evidence.cjs` | 1526 | `e644a78428e79ec2c891630ac8eea71f6bfdc82b2069a8552bbe7c13cdb208c3` |
| `modules/searchpush/core/folder-evidence.js` | 3014 | `5c057aca5f9b171c2804e9526936256d22d1f7c3f756ae105100b6ebf25104d5` | **MOVED** | `resources/platform-packages/searchpush/core/folder-evidence.cjs` | 3154 | `be616886e5dc7848689006594b9c3299ea777b47afe36789cb0eefa803949a1b` |
| `modules/searchpush/core/folder-resume.js` | 10559 | `8cd8c2ff418767c146400358bddb40167a68a885c768ff3c39e2f7bacaa8a6dc` | **MOVED** | `resources/platform-packages/searchpush/core/folder-resume.cjs` | 10698 | `19da3644ccc8d9634c05c9aab41daa50122cd95386ad5303cf84c71dd1370ddd` |
| `modules/searchpush/core/gate.js` | 3653 | `72beb1732264edf771864657034785dd3835cda0ea11c48c1946783b1a72287f` | **NOT-MOVED** | — | — | — |
| `modules/searchpush/core/guanghe.js` | 8414 | `99b9198ba6f7400a56f45f4eaf9891a1303366531ae5e9c9aa11d19e7c4e1d8f` | **MOVED** | `resources/platform-packages/searchpush/core/guanghe.cjs` | 8534 | `7b03b605736343311eef50d711ca293bb666751deaff5aac726af96943cef3c1` |
| `modules/searchpush/core/incident-page.js` | 923 | `6d322f9e73bb390a1c2f9f41df42668f52ae1410187f2d67202cc9ce468a305f` | **MOVED** | `resources/platform-packages/searchpush/core/incident-page.cjs` | 1081 | `16fddb572cba813ba72394c093c8b535cdc115dfaa121aa8791cd5516f9e66e4` |
| `modules/searchpush/core/material-recovery.js` | 9416 | `fa7e1b4f736f0ceaef867ac392c14f66dedec64609056fc9cd323dd6d728d4be` | **MOVED** | `resources/platform-packages/searchpush/core/material-recovery.cjs` | 9577 | `036b4f9778e29b58de8502dbed4a950ac427f9ee701d4833be26acb063889ab0` |
| `modules/searchpush/core/media-probe.js` | 3267 | `4bffd0b7c1626a17f40149a95a6040b279049762444abce30557c5803de7c27f` | **MOVED** | `resources/platform-packages/searchpush/core/media-probe.cjs` | 3417 | `cfa85097463af332e4343aee85107e9ab62b654832ebedbfcde38e936f0c7a29` |
| `modules/searchpush/core/menu-proof.js` | 2747 | `88116fd8bb3de642bfa4d5d408446a47fd9487851d5e96b91e557b6e4aa8efa9` | **MOVED** | `resources/platform-packages/searchpush/core/menu-proof.cjs` | 2894 | `de881a160247406f00b2568fc0e98ff03a5b8337c4d938c98e4c051c659ff499` |
| `modules/searchpush/core/model-pick.js` | 1766 | `3c55b534a094f3dec42889914dbe26e03cfc6a6691baa3abf7792253c7b926a0` | **MOVED** | `resources/platform-packages/searchpush/core/model-pick.cjs` | 1907 | `a2463eacfc2010e2310692fca81caf0cb06544f390fce06f205cbca106d83981` |
| `modules/searchpush/core/music-request.js` | 4932 | `b64565bf4b10b08b9df3424469d19477d9f1922984f0f4f5fbb70fa64d1c3a13` | **MOVED** | `resources/platform-packages/searchpush/core/music-request.cjs` | 5070 | `0a9dc9c65ab3b09341a079f2e78987ba4818338cbe5eded1a21283973f3b6db9` |
| `modules/searchpush/core/naming.js` | 1832 | `e5f61e164280da6b63d5b840875b2ebedb6e5c734b7ebbce9b1ec8e64c319ff0` | **MOVED** | `resources/platform-packages/searchpush/core/naming.cjs` | 1963 | `020210954a22f43e5e4e2dbfba1ac065f952309b3ed4b07f631d67e559807348` |
| `modules/searchpush/core/pilot.js` | 20688 | `ee128776dd1afed9faa569eff1f1358bea81d88c254889f26103768b7f6c59cf` | **NOT-MOVED (仅抽纯常量)** | `resources/platform-packages/searchpush/core/pilot-constants.cjs` | 1180 | `2a5928edc20c6437ef1ad4e393e7f250919c9145e67e35af6098783e0bf3370c` |
| `modules/searchpush/core/prune.js` | 16060 | `547eec7e7db244e1967873b28e7aba40d3b024178564da999f47b09d7f74a7bb` | **MOVED** | `resources/platform-packages/searchpush/core/prune.cjs` | 16178 | `806dd5bc79f1ad6c544b81eb8f59278a2d6a30b53aaf662128c757ad3c765f9a` |
| `modules/searchpush/core/ref-images.js` | 2351 | `3feba21cb143584c8cd1a2322566e09d6d6fefc0ffe25cbf834b356b17f54b27` | **MOVED** | `resources/platform-packages/searchpush/core/ref-images.cjs` | 2489 | `c5b28cc2f1899f01fd47855e9ec0a002be2439f51dff6c63174c0414d63b9fe4` |
| `modules/searchpush/core/review.js` | 2170 | `fc972e5d0386bce45e4e3686ce60ec881739b28c99436cc0d997bdea45daa237` | **MOVED** | `resources/platform-packages/searchpush/core/review.cjs` | 2321 | `a52ba411aab1ced147236a5973b160fe40e4ede934d7db61c5a8366eaaf735e8` |
| `modules/searchpush/core/roster.js` | 4032 | `b0d1c3114862541573e6e54e1dc62672a4f265c6ee2cae79b15864b008e3bb74` | **MOVED** | `resources/platform-packages/searchpush/core/roster.cjs` | 4159 | `e421926c4cc460794cfe078347dbb3c858e01a4269685e6c68a0a90c33a15a47` |
| `modules/searchpush/core/settled-retry.js` | 1723 | `724af528834ffe92cc8955a5e31dcdd5a5f4551bef58363ed92550b02e505e2a` | **MOVED** | `resources/platform-packages/searchpush/core/settled-retry.cjs` | 1907 | `471af5bb440148d8c3426889d8063467e049463b43278ed0e16beec192946b96` |
| `modules/searchpush/core/shop-batches.js` | 2928 | `54caecf941fa930e4a311bfaa21b6e1e83988826479e9e667aeed1dba76a6f8c` | **MOVED** | `resources/platform-packages/searchpush/core/shop-batches.cjs` | 3074 | `acf4b6492aae61270acc7b78cebc0d8d1ecc5d00e0594f40cb2be52809e54a75` |
| `modules/searchpush/core/shop.js` | 7017 | `bff59b488d1ee41ef5e6331c9f4648155e9149631d7d5a2e3bc4b47a58a87cc6` | **MOVED** | `resources/platform-packages/searchpush/core/shop.cjs` | 7140 | `1185915fedbdeafb57084e00cf98cbe282b0cf4fb2d1735d49ca4c496a854050` |
| `modules/searchpush/core/support-feedback.js` | 8953 | `d840e0cd1ff4d9d279e6f4368bc2d378bf19f7f70c7e8818d6d3c44808038a08` | **MOVED** | `resources/platform-packages/searchpush/core/support-feedback.cjs` | 9125 | `4e2be07d6b587fdd5b0494b68402dba8e2ac17527c4ed92ba49e11199776ce5d` |
| `modules/searchpush/core/video-journal.js` | 3671 | `331b1fa225f2c84767c5ca3ae8c89a5a26b42379391faa3297da5a3cdb2281ab` | **MOVED** | `resources/platform-packages/searchpush/core/video-journal.cjs` | 3803 | `9282b2534c81d0965038c54b5143587d3ed5fef9522fb3e54e41d58f3359ea68` |
| `modules/searchpush/core/video-plan.js` | 15854 | `45357f1815a076a88109af3141d8657fe141d4a43df1f6b4ba7b5e47c4840439` | **MOVED** | `resources/platform-packages/searchpush/core/video-plan.cjs` | 15955 | `3192de91d112a7092ea4d2b067a6291b4de78e75aa55aadae0f913a59ca571b6` |
| `modules/searchpush/core/video-preflight.js` | 4605 | `903de29a60cec6e9c0df3bda766a34cb6c35b2fae2658e590657fdfbd228ccda` | **MOVED** | `resources/platform-packages/searchpush/core/video-preflight.cjs` | 4767 | `0c4425d21f2377a7bc9f6d92692a27ca68c9383edc8505b7961dfc3adbb10a2a` |
| `modules/searchpush/core/video-services.js` | 5928 | `7a8a8aeec7770b352e096e5c773cd439a071944beb45413ad214c265bca3f8e4` | **MOVED** | `resources/platform-packages/searchpush/core/video-services.cjs` | 5889 | `d9ff4f6ec38b82140a3f2dce03de91432f5ae549e015239ea6b04ced75a9eef5` |
| `modules/searchpush/core/video-start.js` | 1752 | `ff0562872ed9ea6456644b57eea0a711757649b72491272c2e461c6ee79c5cf8` | **MOVED** | `resources/platform-packages/searchpush/core/video-start.cjs` | 1900 | `d1136e92cb8d43f9c19896895ccb64bc5ec52a0b576b9547b0b11cbb9bb3f821` |
| `modules/searchpush/contracts.js` | 6534 | `395066e0a735173c344e1087d07af1f46fcd499dd947dc282ea31c421a7be57b` | **MOVED (删 PILOT_SITE)** | `resources/platform-packages/searchpush/contracts.cjs` | 6671 | `ab620d8bc6e2b0041d201e066eb6cbad5b6f985199fea7fa653acc99fe2fe0ef` |

说明：目标 sha256 与源 sha256 不同是预期的——产物在源字节序列上做了三类**纯机械**改动（见 §5），算法逻辑逐字未动。
`pilot-constants.cjs` 是**派生文件**（只含 3 个常量 + 来源注释），不是 pilot.js 的整体搬运，故其字节数与 sha256 与源无可比性。

## 2. 未搬文件清单与逐条原因

### 2.1 `modules/searchpush/core/gate.js` — 不搬

| 项 | 值 |
| --- | --- |
| 源字节 / sha256 | 3653 / `72beb1732264edf771864657034785dd3835cda0ea11c48c1946783b1a72287f` |
| 判定依据 | 资产清单 §D 表：「`modules/searchpush/core/gate.js` | 官网账号门控文案「去官网登录」「开通30天」| 不搬」 |
| 官网绑定点（原文，源文件字符偏移 1128） | `shaozhuangai.com` |

原文片段（源文件字符 1128 起）：

```js
f="在这个浏览器打开官网（shaozhuangai.com）登录你的账号，再点「重新检查」",d="请管理员在官网「管理 → 用户列表」为这个账号点「开通30天」，再点「重新检查」",O="请管理员在官网「管理 → 用户列表」为这个账号续期（「续费30天」或「开通30天」），再点「重新检查」",g={label:"去官网登录",path:x},T={label:"打开用户列表",path:b};
```

该文件是**官网账号门控**（存储 key `qsp_gate`、路径 `/login` 与 `/management`、「去官网登录 / 开通30天 / 续费30天」文案、`judgeGate` 判定）。ecclaw 无对应官网账号体系，搬入即为死代码 + SaaS 残留。

### 2.2 `modules/searchpush/core/pilot.js` — 不搬（仅抽 3 个纯常量）

| 项 | 值 |
| --- | --- |
| 源字节 / sha256 | 20688 / `ee128776dd1afed9faa569eff1f1358bea81d88c254889f26103768b7f6c59cf` |
| 判定依据 | 资产清单 §D 表：「`modules/searchpush/core/pilot.js` | `searchpush-pilot API v2`、`/api/searchpush-pilot/v2`、`X-Material-Pilot-Grant`、额度/价格常量| 不搬」 |
| 官网绑定点（源文件字符偏移） | `57` `searchpush-pilot API v2`；`164` `/api/searchpush-pilot/v2`；`196` `/searchpush-pilot/`；`253` `X-Material-Pilot-Grant`；`281` `X-Material-Pilot-Shop`；`308` `X-Material-Pilot-Extension-Version`；`483` `qsp_pilot_grant`；`504` `qsp_pilot_jobs` |

原文片段（源文件字符 57 起）：

```js
name:"searchpush-pilot API v2",commit:"2279579",catalog:"catalog-20261115-2",price:"price-20261116-draft4",path:"/api/searchpush-pilot/v2",page:"/searchpush-pilot/"}),ee="mp-contract-20261118",te="X-Material-Pilot-Grant",ne="X-Material-Pilot-Shop",re="X-Material-Pilot-Extension-Version",oe=e=>{const t=/^(\d{1,4})\.(\d{1,4})\.(\d{1,4})(?:\.\d{1,5})?$/.exec(String(e||""));return t?`${t[1]}.${t[2]}.${t[3]}`:String(e||"")},ie="qsp_pilot_grant",se="qsp_pilot_jobs",U="searchpush",A=3,
```

该文件绑定官网「搜推试用」v2 接口（接口路径、三个鉴权请求头、授权态存储 key、额度与结算逻辑）。**整体不搬**。

但 `batch-order.js` / `batch-priority.js` / `settled-retry.js` 依赖它的**纯常量**，按资产清单 §B.3 第 3 条「需把纯常量抽出或内联，不得带入官网 API」，这 3 个常量被抽到新文件 `resources/platform-packages/searchpush/core/pilot-constants.cjs`（见 §3）。

### 2.3 关于「是否有文件因依赖 DOM / 浏览器宿主而不搬」

**没有。** 全部 29 个源 `core/*.js` 均已实测扫描过浏览器宿主 API，命中为 0：

```text
扫描词表：chrome. / window. / document. / localStorage / sessionStorage / chrome.storage /
          navigator. / location. / postMessage / FileReader / new Image / XMLHttpRequest /
          fetch( / requestAnimationFrame / MutationObserver / ResizeObserver / getComputedStyle /
          customElements / HTMLElement / Node. / Element. / importScripts / indexedDB /
          caches. / WebSocket / Worker( / OffscreenCanvas / createImageBitmap /
          URL.createObjectURL / atob( / btoa( / structuredClone / process. / require(
结果：29 个源文件命中数 = 0
```

唯一的浏览器宿主依赖是 `naming.js` 里的 `crypto.subtle`（WebCrypto，Node ≥ 19 内置 `globalThis.crypto.subtle` 即可满足，非浏览器专有）与 `media-probe.js` 的 `Uint8Array`/`DataView`（ECMAScript 标准）。两者都不构成「本质依赖 DOM / 浏览器宿主」，故按「已搬」处理。

### 2.4 未搬文件的反向取证（确认真的没搬）

对全部产物做标记串扫描，确认未搬文件的内容没有以任何形式泄漏进来：

| 未搬源文件 | 特征标记串 | 在产物中的命中 |
| --- | --- | --- |
| `core/gate.js` | `去官网登录`、`开通30天`、`续费30天`、`judgeGate`、`GATE_KEY`、`LOGIN_PATH`、`USERS_PATH` | **0（全不命中）** |
| `core/pilot.js` | `searchpush-pilot`、`X-Material-Pilot`、`/api/searchpush-pilot/v2`、`qsp_pilot_grant`、`mp-contract-`、`catalog-2026`、`price-2026`、`PlatformError` | **0（全不命中）** |

另：产物中 `shaozhuangai.com` / `sub.shaozhuangai` / `sanjie_session` / `x-sanjie-session` 命中数 = shaozhuangai.com → 0，sub.shaozhuangai → 0，sanjie_session → 0，x-sanjie-session → 0。

## 3. 从 `core/pilot.js` 抽出的常量清单

`pilot.js` 经打包压缩为单行（第 1 行共 17746 字符，第 2 行为空），故按「行号 + 字符区间」定位。

| 常量名 | 值 | 源位置 | 源 minified 标识符 | 被谁引用 |
| --- | --- | --- | --- | --- |
| `MAX_ATTEMPTS` | `3` | pilot.js 第 1 行，字符 536-539（声明 `A=3,`） | `A` | `batch-order.cjs` |
| `UUID_RE` | `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/` | pilot.js 第 1 行，字符 568-633 | `I` | `settled-retry.cjs` |
| `validMaxPoints` | `(e) => Number.isSafeInteger(e) && e >= 1 && e <= 1e6` | pilot.js 第 1 行，字符 3405-3453（原式 `const T=e=>Number.isSafeInteger(e)&&e>=1&&e<=1e6;`） | `T` | `batch-order.cjs`、`batch-priority.cjs` |

三条取值均与源文件字面量逐字比对确认（`A=3,` / `I=/^[0-9a-f]{8}-…$/` / `const T=e=>Number.isSafeInteger(e)&&e>=1&&e<=1e6;`）。

产物 `core/pilot-constants.cjs` 只含这 3 个常量 + 来源说明注释，**不含任何官网 API / URL / 鉴权头 / 额度常量**。

## 4. 删除的官网绑定点清单

| # | 文件 | 原文片段（源文件） | 处理方式 |
| --- | --- | --- | --- |
| 1 | `modules/searchpush/contracts.js` | `PILOT_SITE:"https://shaozhuangai.com",`（源文件字符 91 起） | **整项删除**：`PILOT_SITE` 不再出现在 `contracts.cjs`。删后该文件 21 个顶层 key 为 `EDIT, FOLDERS, FORM, FRAMES, GH, HOST, IMAGE_HOSTS, MAX_IMAGES, MAX_IMAGE_BYTES, MAX_POSTS_PER_ITEM, MIN_IMAGES, ORIGIN, PICKER, PICTURE, PRUNE, SCENE_HINTS, SEL, UPLOAD, URLS, VERSION, VFORM`——**其中再无任何 pilot / grant / shaozhuang / session 相关常量**（`PILOT_SITE in QSP === false`） |
| 2 | `modules/searchpush/core/video-services.js` | `relay:{origin:"https://sub.shaozhuangai.com",label:"与生图同一个服务（sub.shaozhuangai.com）",secret:"IMAGE_SERVICE_KEY"},`（源文件字符 100 起） | **整项删除**：从 `TEXT_SERVICES` 冻结对象里去掉 `relay` 键，保留 `openai` 项。产物中 `TEXT_SERVICES.relay === undefined`，`TEXT_SERVICES.openai.origin === "https://api.openai.com"` |
| 3 | `modules/searchpush/core/pilot.js` | 官网「搜推试用」v2 接口全套绑定（`searchpush-pilot API v2` / `/api/searchpush-pilot/v2` / `/searchpush-pilot/` / `X-Material-Pilot-Grant` / `X-Material-Pilot-Shop` / `X-Material-Pilot-Extension-Version` / `qsp_pilot_grant` / `qsp_pilot_jobs`） | **整文件不搬**（资产清单 §D 判定「不搬」）；仅按 §3 抽出 3 个纯常量到 `pilot-constants.cjs` |
| 4 | `modules/searchpush/core/gate.js` | 官网账号门控（`shaozhuangai.com` 登录/开通/续期文案） | **整文件不搬**（资产清单 §D 判定「不搬」） |

### 4.1 仍留在产物里的「非官网绑定」字面量（已逐条判定为必须保留）

下列命中经逐条取证后**保留**，理由是它们不是官网接口绑定，且改动会破坏算法或数据契约：

| 命中 | 出现位置 | 判定 |
| --- | --- | --- |
| `qsp_pilot_jobs` / `qsp_pilot_receipts`（共 14 处，`prune.cjs` 7、`batch-priority.cjs` 3、`video-preflight.cjs` 2、`material-recovery.cjs` 1、`shop-batches.cjs` 1） | 状态对象字段名 | **不是官网绑定**：只是入参状态对象的属性名（源扩展里它们是 `chrome.storage` 的 key 名，端口里退化为普通属性名）。不含 URL / 鉴权头 / session。改名会破坏与 E5/E7 状态层的数据契约 |
| `少壮AI自动化`（共 10 处：`contracts.cjs` 1、`support-feedback.cjs` 7、`folder-evidence.cjs` 2） | 千牛图片空间的目标文件夹名 + 诊断文案 | **不是官网绑定**：是商家自己千牛后台里的一个文件夹名（工具会创建/定位它）。属资产清单 §C.3.1「代码选择器/文案中出现平台名，作为页面定位与必要指称保留在对内代码」 |
| `官网`（共 6 处：`shop.cjs` 1、`batch-order.cjs` 1、`support-feedback.cjs` 2、`video-start.cjs` 1、`pilot-constants.cjs` 1（注释）） | 用户可见提示文案 | **不是官网绑定**：纯文案，无 URL/接口。`shop.cjs` 的那处属「平台授权」分支（`grant-mismatch`），该分支不在资产清单 §D 的删除表内 |
| `/api/v3/contents/generations/tasks`、`/api/v3/images/generations`（`video-services.cjs` 各 1） | 模型请求构造 | **不是官网接口**：其 host 是 `https://ark.cn-beijing.volces.com`（火山引擎 Ark），与官网无关。删除会破坏 `arkCreateBody` / `arkTaskUrl` |
| `api.fish.audio` / `api.openai.com` / `ark.cn-beijing.volces.com`（`video-services.cjs`） | 第三方模型服务 host | 第三方服务，非少壮官网 |
| `myseller.taobao.com`（`contracts.cjs`） | 千牛商家后台 host | 目标平台域名，非少壮官网 |

> 说明：以上均为**字面量层面**的取证结论。若后续评审要求把「少壮AI自动化」这类品牌字面量也去品牌化（例如改为可配置常量），那是**行为变更**，不在 E1「纯搬运+适配」授权范围内，须单独立项。

## 5. 产物做了哪些改动（相对源字节序列）

1. **首行来源注释**：`// source: shaozhuang-ai v2.3.14 <原相对路径> | copied with developer permission (user-confirmed 2026-12-22)`
2. **第 2 行**：`'use strict';`
3. **模块语法 ESM → CJS**：
   - `import{A as b}from"./x.js"` → `const {A: b} = require("./x.cjs")`
   - `import"../contracts.js"` → `require("../contracts.cjs")`（仅 `prune.cjs` 一处）
   - `export{a as B,c as D}` → `module.exports = {B: a, D: c}`
   - `./pilot.js` → `./pilot-constants.cjs`（3 个引用方）
4. **SaaS 剥离**：`contracts.cjs` 删 `PILOT_SITE`；`video-services.cjs` 删 `TEXT_SERVICES.relay`。
5. **算法逻辑：逐字未动**（见 §6 差分验证）。

### 5.1 模块依赖图（已搬部分）

```text
contracts.cjs ──(prune.cjs side-effect require)──> core/prune.cjs
core/pilot-constants.cjs  <── batch-order.cjs, batch-priority.cjs, settled-retry.cjs
core/shop.cjs            <── batch-order, batch-priority, guanghe, material-recovery,
                              prune, review, settled-retry, shop-batches, video-preflight
core/naming.cjs          <── batch-priority, guanghe, material-recovery, prune, ref-images, review
core/batch-order.cjs     <── batch-priority, material-recovery, prune
core/folder-resume.cjs   <── batch-order, batch-priority, material-recovery
core/batch-priority.cjs  <── prune
core/settled-retry.cjs   <── prune
core/shop-batches.cjs    <── prune
core/menu-proof.cjs      <── folder-resume
core/folder-evidence.cjs <── support-feedback
core/entry-evidence.cjs  <── support-feedback
core/incident-page.cjs   <── support-feedback
core/video-journal.cjs   <── video-preflight
```

**无循环依赖**：源 core 目录做 DFS 环检测，环数 0。故全部用顶层 `require`，无需惰性 require。

## 6. 验证结果（全部实跑）

### 6.1 加载自测

- 逐个 `require()` 全部 29 个产物文件：**29/29 成功，0 失败**。
- 导出名与源 ESM `export{...}` 块**逐名比对**：28 个直接搬运文件全部一致（`pilot-constants.cjs` 为派生文件，不参与比对）。

### 6.2 差分验证（最强证据）

把**原始 ESM 源**按 `.mjs` 暂存到临时目录并以原生 ESM 加载，与产物 `.cjs` 逐导出、逐参数形状对比返回值/抛错：

```text
导出比对次数 exportsCompared = 31926
函数调用次数 calls             = 31857
真实差异     realDiffs         = 0
有意差异     intendedDiffs     = 1  ← video-services.cjs :: TEXT_SERVICES（删 relay，属预期剥离）
```

（时间戳类字段 `Date.now()` 在比对时统一掩码为 `<NOW>`；每次调用前对入参深拷贝，避免被调方就地改写入参造成假差异。）

### 6.3 功能冒烟

对 30 组代表性调用做断言式冒烟（含 `identityFrom` / `parseItemIds` / `sha256Hex` / `parseScript` / `audioDuration` / `planTracks` / `pick` / `vAdvance` / `addPage` 等）：**30/30 通过**。

### 6.4 静态扫描

按主会话 `tools/ecommerce-selftest.cjs` 的**同款规则**（先剥注释，再查下表）对 29 个产物文件扫描：

```text
宿主 API：chrome. / window. / document. / localStorage.  → 0 命中
SaaS 绑定：shaozhuangai.com / sanjie_session / x-sanjie-session /
          x-material-pilot-grant / searchpush-pilot      → 0 命中
```

### 6.5 编码与换行

全部 29 个产物：**UTF-8 无 BOM、仅 LF**（无 CRLF）。

## 7. 遗留与后续

- `core/pilot-constants.cjs` 的 3 个常量目前只被 `batch-order` / `batch-priority` / `settled-retry` 消费；若 E5/E7 的状态层要统一命名，可再单独立项重命名。
- 产物是**纯逻辑层**：不含浏览器宿主调用，不含网络请求，不含 npm 依赖（只用 Node 内置能力：`fs`/`path`/`crypto` 由调用方注入，`globalThis.crypto.subtle` 用于 WebCrypto 摘要）。
- `contracts.cjs` 沿用源文件行为：加载时把冻结对象挂到 `globalThis.QSP`（`prune.cjs` 依赖此副作用），同时 `module.exports = globalThis.QSP`。
