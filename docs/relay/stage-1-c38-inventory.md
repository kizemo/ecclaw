# C38 环 1 · 取证裁定（达笔契约复核 + ecclaw 现状探针 + 三件套边界与写集登记）

> 链 `relay-chain-20261207-100858` · tag `1207-1008` · 环 `relay-01of05` · 会话 `4f88c282-3ebd-462c-9718-9e8ac90fd900`
> 本环**零产品码 / 零工具码改动**；只写 `docs/relay/` 下的本文件、C37 同名归档副本、两笔台账 patch 与 `next-relay-prompt.txt`。
> 计划真源：`docs/plan-relay-next34.md`。台账真源：`docs/relay.json`（开工前核：`status=running` · `current_stage=1` · `max_stages=5` · `next_session_id=4f88c282…`）。
> 达笔侧取证装置：`C:/Temp/dabi-3028/`（`ctx.cjs` + 自写零依赖 `node -e` 抽取；产物落 `C:/Temp/dabi-3028/*.txt`，**未写工作树**）。
> 达笔安装目录与旧版对照（`C:\Temp\ecclaw-verify\`）**全程只读**。

---

## ★ 必读：对计划文 / 台账 `goal` / `stage_titles` 的纠正汇总（R1–R5，环 2/3/4/5 一律以此为准）

> 台账 `goal` 与 `stage_titles` 里的表述是**链启动时抄进去的旧文案**，其中五处与 3.0.28 实测不符。
> 本环是「取证裁定」环，**裁定结论覆盖计划文**；环 2 起实施时按本表执行，不要照抄计划文。

| 编号 | 计划文 / 目标句写的 | 实测裁定 | 依据 |
|---|---|---|---|
| **R1** | 处罚状态「与达笔**七态**对齐」，含 `INVALID_FILES` | **不是七态**，是**三条正交轴**：`risk_type` = `RISK_CAPTCHA` / `RISK_VERIFICATION` / `RISK_ACCOUNT_PENALTY`；`punish_reason` = `ACCESS_ABNORMAL` / `UNAUTHORIZED_DATA_ACCESS` / `UNKNOWN`；`punish_severity` = `RESTRICTED` / `ESCALATABLE`。`INVALID_FILES` 属 plugin-application 文件选择器，**与处罚无关** | §1.2 |
| **R2** | 识别 `s.taobao.com/search` 与 `list.tmall.com/search_product.htm` | 达笔 `isTaobaoSearchPage` **还含 `list.tmall.com/search.htm`** | §1.1 |
| **R3** | 「复用既有 `canvas:import-media` 落画布」 | `canvas:import-media` **只收 `documentId` 且弹文件框，吃不了路径**；应复用**已导出的** `importMediaFile(documentId, srcPath)`（`electron/main/canvas/media.ts`）拿 `mediaCode`，再用既有 `canvas:apply-operations` 落节点 ⇒ **`electron/main/canvas/index.ts` 与 `media.ts` 本链零改动** | §2.2 |
| **R4** | 在 `electron/preload/index.ts` 接线 | 浏览器标签页的 preload 是 **`electron/preload/browser-tab.ts`**（`electron/preload/index.ts` 是主窗口 preload，不带标签页上下文） | §2.1 |
| **R5** | 新套件 `phase153/154/155` · task.md「第一百五十六阶段」 | **阶段号已被占用**：`task.md` 现有到**第一百八十一阶段**，README 现状 §5.186 ⇒ 新套件用 **`phase182-` / `phase183-` / `phase184-`**，task.md 用**第一百八十二阶段**，README 用 **§5.187** 且目录行 181→182 | §2.4 |

**额度裁决四行**见 §5 末尾（逐字传递给每一环）。

## 0. 台账与链状态校验（开工第一步）

| 判据 | 值 | 结论 |
|---|---|---|
| `docs/relay.json` 存在 | 是 | 通过 |
| `status` | `running` | 通过 |
| `current_stage` | `1` | 通过（本环 = 环 1） |
| `current_stage <= max_stages` | `1 <= 5` | 通过 |
| 链锁 holder | `4f88c282-3ebd-462c-9718-9e8ac90fd900`（= 本环会话 id，`stage=1`，`ttl_s=1800`） | 通过（锁在我手上） |

**结论**：允许开工。

---

## 1. 达笔 3.0.28 侧契约复核（静态观察，未启动达笔运行时）

> 探针：`node ctx.cjs '<token|token>' <file>`（自带 200/240 字窗口，每 token 最多 3 处命中）+ `node -e` 大窗口精确抽取。
> 源文件：`new-browser-tab.js`（251,404 B，解包后的 `dist-electron/electron/browser/preload/browser-tab.js`）·
> `new-main.js`（4,334,035 B，主进程 bundle）· `new-main-runtime.js`（1,129,525 B，canvas host）· `new-newtab.js`。

### 1.1 图片助手（image-assistant）

**通道常量（逐字复核，`new-browser-tab.js` @200665–200709）**：

```js
var BUTTON_INPUT   = "image-assistant:button-input",
    BUTTON_TRACK   = "image-assistant:track-button",
    BUTTON_FRAME   = "image-assistant:button-frame",
    BUTTON_SCROLL  = "image-assistant:page-scroll",
    BUTTON_MEASURE = "image-assistant:measure-button",
    BUTTON_CARDS   = "image-assistant:visible-cards",
    BUTTON_READY   = "image-assistant:scroll-ready";
```

⇒ **7 条页面通道**，`image-assistant:` 前缀 + kebab 后缀；计划文写的「scroll-ready」实测为 `image-assistant:scroll-ready`（一致）。

**主进程侧开关（`new-main.js` @~1234300 邻域）**：`BROWSER_IMAGE_ASSISTANT_SHIFT = "browser:image-assistant-shift"`（逐字复核存在）。
计划文列的 `update` / `theme` / `button-tone` / `button-crop` / `action` / `port` / `preview-visible` **本环未逐条复核**（见 §4 诚实边界）。

**URL 识别（`new-browser-tab.js` @201020，逐字）**：

```js
function isTaobaoSearchPage(url) {
  return url.hostname === "s.taobao.com"  && url.pathname === "/search"
      || url.hostname === "list.tmall.com" && ["/search_product.htm","/search.htm"].includes(url.pathname);
}
```

⇒ **纠正计划文**：天猫侧除 `/search_product.htm` 外**还接受 `/search.htm`**（计划文只列了前者）。

**卡片识别与 DOM 锚点（@204664 / @205693 / @207080）**：

- 卡片区（zone）名：`mainCard`、`listCard`（`searchCards` 由「带 `replacementMainSelector` 且 name ∈ {mainCard,listCard}」的 zone 过滤得到）；
- 商品身份键（`identity`，JSON 数组逐字）：
  `[card.id, card.getAttribute("data-item-id"), card.getAttribute("data-itemid"), card.getAttribute("data-nid"), card.getAttribute("data-goods-id"), card.getAttribute("data-product-id"), (card.matches("a[href]") ? card : card.querySelector("a[href]"))?.getAttribute("href")]`；
  ⇒ **计划文列的 5 个 data-* 锚点全部命中**（`data-itemid` / `data-nid` / `data-goods-id` / `data-item-id` / `data-product-id`），另加 `id` 与链接 `href`。
- 图片锚点（`anchor` 判定，逐字）：`image.closest('[class*="mainPicAdaptWrapper"], [class*="listMainPicWrapper"], [class*="imageSwitch--"]')`，
  或 `image.parentElement?.classList.contains("img-wrapper")`（⇒ **`img-wrapper`** 命中），否则回落到 `image` 本身；
  `frames` 集合 = `:is(slide, [class*="mainPicAdaptWrapper"], [class*="listMainPicWrapper"]):not(hidden)`（⇒ **`listMainPicWrapper`** 命中）。
- 隐藏/可见过滤：`[style*="visibility: hidden" i], [style*="visibility:hidden" i]`、`[class*="videoIcon--"]`（搜索封面播放图标）、`[class*="videoSoundIcon--"]`。
- 图片源读取：`image.getAttribute("src")`、`image.getAttribute("srcset")`、`image instanceof HTMLImageElement ? image.currentSrc : undefined`；
  data URL 形态为 `image/png;base64,`（`sourceIdentity` 判定）。
- 助手面板是独立 iframe 页：`<title>达笔助手</title> <body data-image-assistant>`，
  CSP `default-src 'none'; style-src 'unsafe-inline'; img-src blob:; base-uri 'none'; form-action 'none'`。

### 1.2 电商访问风险 / 账号处罚（commerce access punish）

**通道常量（`new-browser-tab.js` @23078 与 `new-main.js` @2442691，逐字）**：

```
browser:commerce-access-risk-detected
browser:commerce-access-collection-state
browser:commerce-access-punish-notice-detected
browser:commerce-access-punish-state
browser:commerce-access-punish-landing-detected
```

⇒ **计划文列的 3 条全中**，另有 2 条计划文未列：`risk-detected`（风险类型上报）与 `collection-state`（采集开关）。

**域族（`COMMERCE_ACCESS_DOMAIN_ROOTS`，逐字）**：
`[["taobao.com","taobao"],["tmall.com","tmall"],["tmall.hk","tmall"],["alimama.com","alimama"],["1688.com","alibaba_1688"]]`；
匹配口径 = `host === root || host.endsWith("." + root)`。
⇒ 与计划文一致（域族 5 个）。

**状态取值 —— 计划文的「七态」是误读，本环予以纠正**（`new-main.js` @2443691 逐字）：

```js
var COMMERCE_ACCESS_RISK_TYPES     = ["RISK_CAPTCHA", "RISK_VERIFICATION"];
var COMMERCE_ACCESS_RISK_TYPES_V2  = [...COMMERCE_ACCESS_RISK_TYPES, "RISK_ACCOUNT_PENALTY"];
var COMMERCE_PUNISH_REASONS         = ["ACCESS_ABNORMAL", "UNAUTHORIZED_DATA_ACCESS", "UNKNOWN"];
var COMMERCE_PUNISH_SEVERITIES      = ["RESTRICTED", "ESCALATABLE"];
```

⇒ 达笔实际是**三条正交轴**，不是七个平级状态：

| 轴 | 取值 | 判定口径（逐字） |
|---|---|---|
| `risk_type` | `RISK_CAPTCHA` / `RISK_VERIFICATION` / `RISK_ACCOUNT_PENALTY` | V2 才含 `RISK_ACCOUNT_PENALTY`（V1 只有前两个） |
| `punish_reason` | `ACCESS_ABNORMAL` / `UNAUTHORIZED_DATA_ACCESS` / `UNKNOWN` | 文案含「访问行为存在异常」⇒ `ACCESS_ABNORMAL`；含「不当获取使用平台商业信息」⇒ `UNAUTHORIZED_DATA_ACCESS`；否则 `UNKNOWN` |
| `punish_severity` | `RESTRICTED` / `ESCALATABLE` | 文案含「升级处置」⇒ `ESCALATABLE`；否则 `RESTRICTED` |

**`INVALID_FILES` 与电商处罚无关**：`new-browser-tab.js` @21333 的 `INVALID_FILES` 是**插件应用（plugin-application）文件选择器**的错误码
（`webUtils.getPathForFile` 失败 / `files.length > 1000`），与 punish 无关。⇒ **计划文「状态取值与达笔七态对齐」一条不成立，必须按上表三轴实现。**

**其它实测细节**：

- `COMMERCE_PUNISH_NOTICE_MAX_CHARS = 1024`（公告文本截断上限）；
- `RISK_BLOCK_MARKERS = ["访问异常提示", "系统检测到当前访问存在异常"]`；
- 公告容器选择器族：`[role="dialog"]…`（本环未逐字取全，见 §4）；
- 主进程接收语义（`new-main.js` @3546484）：
  `ipcMain.on(COMMERCE_ACCESS_PUNISH_NOTICE_DETECTED,(e,notice)=> registry.resolve(e.sender) && telemetry.recordPunishNotice(e.sender.id, notice))`；
  `…LANDING_DETECTED ⇒ openPunishNotice(senderId)`；
  `…RISK_DETECTED,(e,riskType)=> isCommerceAccessRiskType(riskType) && recordRisk(...)`。
  ⇒ 达笔侧落点是**遥测（telemetry）**，不是用户可见的提示流。
- `browser:commerce-access-punish-state` 承载的是**布尔开关**（`desiredPunishEnabled`，主进程下发给页面/子框架，`sendToFrame` 逐帧下发），
  **不是状态字符串** ⇒ 计划文若把「state」理解为状态枚举会实现错。

### 1.3 可编辑工作台（workbench entries）

**通道（`new-browser-tab.js` @689 与 `new-main.js` @8630，逐字）**：
`browser-workbench:read` / `:save` / `:changed` / `:begin-edit` / `:end-edit`。

**上限与容量文案（逐字）**：`WORKBENCH_NAME_LIMIT = 80`、`WORKBENCH_URL_LIMIT = 8192`、`WORKBENCH_ENTRY_LIMIT = 500`、
`WORKBENCH_CAPACITY_MESSAGE = "最多添加 500 个入口"`。⇒ **与计划文一致**。

**条目模型（`BUILTIN_ENTRIES`，`new-main.js` @init_workbench，逐字）**：
`{ id, name, description, icon, color, target: { kind: "website"|"app"|"bi", url?|route? } }`。
内置 15 条，id = `taobao / qianniu / sycm / dmp / alibaba_1688 / canvas / bi / research_report / xiaohongshu / douyin / jingdong / ai / files / tasks / skills`
⇒ 与 `BROWSER_NEWTAB_ENTRY_IDS`（逐字复核，15 个）**完全一致**。

**用户可保存条目的解析口径（`parseWorkbenchEntries`，逐字）**：

- 只接受两种 kind：`"builtin"`（id 必须在内置清单里，否则报「工作台包含无法识别的内置入口」）与 `"website"`（**id 必须匹配 `/^website:[a-z\d-]{1,80}$/i`**）；
- ⇒ 达笔的**可编辑面只有 website 类**（app / bi 类仅以内置形式存在）。
- 名称：`workbenchName`（≤ 80）；网址：`workbenchWebsiteUrl` —— 拒绝含空白 / 反斜杠 / 控制字符，只允许 `http:` / `https:`，拒绝带用户名密码，
  且**编码后** `url.href.length <= 8192`；图标色：`workbenchIconColor`（`/^#[a-f\d]{6}$/i`，转小写）。
- 解析失败一律 **throw**（fail-closed），不做宽松回落。

**远程插件应用来源**：`browser-newtab:list-applications` / `:applications-changed` / `:open-app`，
`BROWSER_NEWTAB_APP_ROUTES = new Set(["chat","files","schedule","skills"])`（逐字）。
⇒ 与计划文一致：**只读留位、不伪造数据源**成立。

---

## 2. ecclaw 现状探针（只读）

### 2.1 页面注入点 —— **存在，且有两条可用通道**

| 位置 | 事实 |
|---|---|
| `electron/main/browser-host.ts:1513 / 1519` | `tab.view.webContents.executeJavaScript(PAGE_TREE_SCRIPT, true)` —— 主世界注入，已有生产用法 |
| `electron/main/browser-host.ts:1618 / 1630 / 1768` | `wc.executeJavaScript(script, true)` —— 注入通道复用（agent 脚本、停止脚本、页面文本抓取） |
| `electron/main/browser-host.ts:186` | `win.webContents.send(channel, payload)` —— 主进程 → 页面推送通道 |
| `electron/main/browser-host.ts:586–602` | 标签页 `WebContentsView` 的 `webPreferences`：`contextIsolation: true`、`nodeIntegration: false`、**`sandbox: true`**、`webSecurity: true`、`preload: ../preload/browser-tab.js` |
| `electron/preload/browser-tab.ts`（13 行） | **已有「标签页专用 preload」范式**：`contextBridge.exposeInMainWorld('__certWarning', { proceed, goBack })` + `ipcRenderer.send('browser-cert:…')`；信任边界在主进程（`isCertWarningWebContents(sender)` 校验来源，非授权页一律忽略） |

⇒ **裁定：环 2 / 环 3 的页面侧能力完全可行**。
`contextIsolation: true` + `sandbox: true` 下的 preload 处于**隔离世界但共享 DOM** ⇒ DOM 查询（`querySelector` / `getBoundingClientRect`）可用，
`ipcRenderer` 在 sandboxed preload 中可用（既有 `browser-tab.ts` 就是活证据）。
且 `sandbox: true` 意味着 **preload 里没有 Node 能力** ⇒ 页面侧只做「采集 + 上报」，一切落盘/下载/写画布都放主进程。

**风险（诚实前置）**：淘宝/天猫商品图多在 `*.alicdn.com`，可能带 Referer / Cookie 校验；
主进程直接下载**可能 403**。⇒ 环 2 必须 **fail-closed**（取不到就明确提示，不落盘、不写画布）。

### 2.2 `canvas:import-media` —— **不能吃路径，但底层函数能吃路径**（关键纠正）

| 事实 | 位置 |
|---|---|
| `ipcMain.handle('canvas:import-media', async (_e, documentId) => { … dialog.showOpenDialog(…) … return importMediaFile(docId, picked) })` | `electron/main/canvas/index.ts:66–77` |
| ⇒ **该 IPC 通道只接受 `documentId`，其余走系统文件对话框**，无法从外部喂一个已存在的文件路径 | 同上 |
| `export async function importMediaFile(documentId: string, srcPath: string): Promise<CanvasMediaInfo>` —— **接受任意本地路径**：校验 docId / 是文件 / ≤20MB，按 sha1 前 16 位命名复制进 `<appData>/canvas/<docId>/media/`，返回 `{ mediaCode, fileName, width, height, bytes, dataUrl }` | `electron/main/canvas/media.ts:63–86` |
| `resolveMediaPath(mediaCode)` / `mediaDataUrl(mediaCode)` 已有 | `electron/main/canvas/media.ts:37 / 89` |
| `canvas:apply-operations`（画布操作下发，含加节点） | `electron/main/canvas/index.ts:54` |
| 画布通道全集：`get-snapshot / list-documents / create-from-text / apply-operations / delete-document / import-media / media-data / crop-media / get-history / save-history / export-document / rename / get-agent-capability-enabled / set-agent-capability-enabled` | `electron/main/canvas/index.ts:41–218` |

⇒ **裁定**：计划文「复用既有 `canvas:import-media` 落画布」**在字面上不成立**（该通道被系统对话框门控）。
可行且**不新建画布通道**的路径 = **主进程直接调用既有导出函数 `importMediaFile(docId, srcPath)`**（`electron/main/canvas/media.ts`），
再用既有 `canvas:apply-operations` 落节点。
⇒ **`electron/main/canvas/index.ts` 保持零改动**（计划文默认零改动的诉求成立，但理由要改成「复用 `importMediaFile` 而非 `canvas:import-media` 通道」）。

### 2.3 Workbench 快捷入口常量位置（落点已知）

| 事实 | 位置 |
|---|---|
| `EXTERNAL_TILES`（10 条外部磁贴：`taobao/qianniu/sycm/dmp/alibaba/bi/research/xiaohongshu/douyin/jingdong`），字段 `{id,name,domain,url,glyph,tone}` | `src/views/Workbench.tsx:115–133` |
| `INTERNAL_TILES`（4 条内部磁贴：`canvas/assistant/files/skills`），字段 `{id,name,desc,glyph,tone,view}` | `src/views/Workbench.tsx:136–148` |
| `wb-launch` 区块：`<section className="wb-launch" aria-label="快捷入口">` → `<div className="wb-grid" data-testid="wb-tiles">` → 两个 `.map()` 渲染 `<button className="wb-tile" data-testid={"wb-tile-"+id}>` | `src/views/Workbench.tsx:4843–4884` |
| 现有磁贴图标 = **文字字形**（`淘/千/参/摩/1688/BI/研/红/抖/京`）+ CSS 变量底色（`var(--wb-tile-<tone>)`） ⇒ **不是第三方商标素材**，无打包合规问题 | 同上 |
| 持久化通道：**settings 顶层扁平键**（铁律 12），既有例 `browserBookmarks` / `browserBookmarkBarVisible` / `browserBookmarkFolders` / `browserTabGroups` | `src/views/Workbench.tsx:151/154/163/173` |
| `src/lib/` 纯函数模块惯例（类型注解齐全、无副作用）：`bookmark-html.ts` / `bookmark-ops.ts` / `canvas-crop.ts` / `canvas-group.ts` / `downloads-view.ts` / `history-view.ts` / `tab-groups.ts` | `src/lib/` |
| `electron/main/` 现存浏览器相关模块仅 `browser-host.ts` / `browser-markdown.ts` / `browser-page-tree.ts` ⇒ 环 2 / 环 3 的两个新模块是**新增**，无同名冲突 | `electron/main/` |
| e2e 套件目录 `tools/suites/`，命名 `phaseNNN-<slug>-e2e.cjs`，**现存最大 phase 编号 = 135** ⇒ `phase15x` 尚未被套件占用 | `tools/suites/` |

### 2.4 阶段号 / 章节号现状（**发现硬冲突**）

| 事实 | 证据 |
|---|---|
| `task.md` 已有 `## 第一百五十二阶段` ～ `## 第一百八十一阶段`（最后一条 = **第一百八十一阶段 · 接力 C37 链 Stage 1–4 收官**） | `task.md:4335–4830` |
| ⇒ **第一百五十三 / 一百五十四 / 一百五十五 / 一百五十六 阶段号全部已被占用**（153=证书警告插页、154=分离窗口/工具栏、155=分离窗页内查找条、156=标签页归属稳定性） | `task.md:4368/4393/4420/4447` |
| `electron/preload/browser-tab.ts:4` 注释亦写「第一百五十三阶段 · C8」 | 同文件 |
| README 现状：`## 5.186 接线首验与固化…（第一百八十一阶段 · 接力 C37 链 Stage 1–4）`（README:6639）；目录行 `| 逐阶段交付流水（181 个阶段） | §5.x 各小节，§5.186 为最新 |`（README:268） | 同上 |
| **历史链的编号惯例 = 一条链一个阶段号 + 一条 README §5.x 小节 + 一条 task.md 阶段标题**（C37 → 第一百八十一阶段 + §5.186 + 目录 181 个阶段） | `task.md:4830` + `README.md:6639` |

⇒ **裁定（阶段号 / 套件名 / 交付口径）**：

1. **task.md 新增标题 = `## 第一百八十二阶段`（不是计划文写的「第一百五十六阶段」——该号已被 C11 链占用）。**
2. **README 新增小节 = `## 5.187`**（计划文正确），**目录行 181 → 182**（计划文正确）。
3. **新套件文件名改为 `phase182-*`**（`phase153/154/155` 三个编号在 task.md 已被占用，用作「本链新阶段」的套件名会造成
   「套件名 ↔ 阶段号」双义）。套件文件名不与现存任何文件冲突（现存最大 135）。
4. **一条链一个阶段号 ⇒ 本链的 README / task.md 交付物在环 5 一次写齐**（沿用 C37 惯例），环 2/3/4 只交付代码 + 套件 + 自测断言。

> 本条为**对计划文写集的最小偏离**，依据是环 1 的职责（计划文 §环1.3「逐件裁定…确切写集」）与「阶段号不可重复」这一硬事实。
> 计划文其余内容一字未改；本环**未改计划文**。

---

## 3. 逐件裁定（最小可行边界 · 确切写集 · 收判据 · 非目标）

### 3.1 环 2 · 图片助手接画布闭环

**最小可行边界（只做「取图 → 落画布」，不做达笔的浮层 UI）**

| 层 | 做什么 | 不做什么 |
|---|---|---|
| 页面侧（`electron/preload/browser-tab.ts` 扩写） | 仅当 `location` 命中白名单（`s.taobao.com/search`、`list.tmall.com/search_product.htm`、`list.tmall.com/search.htm`）时，按需采集「当前可见商品卡的图片 URL + 身份键」，`ipcRenderer.send` 上报 | **不做**业务判定；**不做**下载；**不做**DOM 改写；**不做**浮层按钮 / 悬浮卡片 / 裁剪框 |
| 主进程（**新增** `electron/main/browser-image-assistant.ts`） | ① 校验来源 webContents 属本宿主标签页（沿用 `isCertWarningWebContents` 式的 sender 校验口径）；② 校验 URL 在白名单域族内；③ 下载图片到**系统临时目录**（只对白名单域的 alicdn/static 图片）；④ 调既有 `importMediaFile(docId, tmpPath)` 拿到 `mediaCode`；⑤ 用既有 `canvas:apply-operations` 把图片节点加进目标画布 | **不新增画布通道**；**不改** `electron/main/canvas/index.ts`；**不新增依赖**；**不给宿主 MCP 面新增工具**（MCP 恒 27） |
| 渲染侧（`src/views/Workbench.tsx`） | 搜索页出现「取图送画布」入口 + 状态提示（成功 / 拿不到 / 域名不在白名单 / 未登录） | 不做批量勾选、不做多选下载 |

**确切写集（环 2）**

- 新增：`electron/main/browser-image-assistant.ts` · `tools/suites/phase182-image-assistant-e2e.cjs`
- 修改：`electron/preload/browser-tab.ts` · `electron/main/browser-host.ts` · `src/views/Workbench.tsx` ·
  `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`（**只增断言**，PS 捕获点普查基线恒 8）
- 零改动：`electron/main/canvas/index.ts` · `electron/main/canvas/media.ts` · `package.json` · 任何 MCP 注册文件 · `docs/relay/*.ps1`

**可机检验收判据**

1. `phase182-image-assistant-e2e.cjs`：**离线夹具页**（不连真实淘宝；用本地 mock server 起一个含 `data-itemid` / `data-nid` / `data-goods-id` / `data-item-id` / `data-product-id` / `img-wrapper` / `listMainPicWrapper` / `mainCard` / `listCard` 结构的搜索页）⇒ 触发「取图送画布」⇒ 画布出现图片节点，且节点 media 尺寸可读。
2. 负例：URL 不在白名单（例 `example.com/search`）⇒ **不落盘、不写画布**、返回明确提示（fail-closed）。
3. 负例：夹具页无商品图 ⇒ 明确提示，不写画布。
4. 主进程单测级断言：`electron/main/browser-image-assistant.ts` 的 URL 判定函数对 `s.taobao.com/search` / `list.tmall.com/search_product.htm` / `list.tmall.com/search.htm` 命中，对其余拒绝。
5. `electron/main/canvas/index.ts` 与 `electron/main/canvas/media.ts` **本环字节未变**（可用 `git diff --stat` 判红）。
6. MCP 工具数仍为 27（既有门禁脚本判）。

**非目标**：达笔的浮层助手 UI（`button-frame` / `track-button` / `measure-button` / `page-scroll` / `scroll-ready` / `button-input` 7 条通道的 UI 语义）、
`browser:image-assistant-shift` 快捷键、裁剪、主题、预览、iframe 助手面板、批量、多画布、代理下载。

### 3.2 环 3 · 电商账号处罚与访问风险检测

**最小可行边界（只观测不处置）**

- 状态模型：**三轴**（`risk_type` / `punish_reason` / `punish_severity`），取值与达笔**逐字对齐**（见 §1.2 表）；
  计划文的「七态 / INVALID_FILES」**不采纳**（已证伪）。
- 域族白名单：`taobao.com` / `tmall.com` / `tmall.hk` / `alimama.com` / `1688.com`（含子域匹配）。
- 判定口径（对齐达笔文案）：
  - 公告/拦截标记命中「访问异常提示」或「系统检测到当前访问存在异常」⇒ 判为访问异常候选；
  - 文案含「不当获取使用平台商业信息」⇒ `punish_reason = UNAUTHORIZED_DATA_ACCESS`；
  - 文案含「访问行为存在异常」⇒ `punish_reason = ACCESS_ABNORMAL`；
  - 文案含「升级处置」⇒ `punish_severity = ESCALATABLE`，否则 `RESTRICTED`；
  - 判不出 ⇒ `punish_reason = UNKNOWN`（**不猜、不放宽**）。
- 公告文本截断上限 1024 字（对齐 `COMMERCE_PUNISH_NOTICE_MAX_CHARS`）。
- **fail-closed**：拿不到站点 / 非白名单域 / 判不出 ⇒ 状态为 `UNKNOWN` 且**不弹提示**（不误报）。
- **只观测不处置**：不代替用户做任何店铺动作、不改账号设置、不自动申诉。

**确切写集（环 3）**

- 新增：`electron/main/browser-commerce-penalty.ts` · `tools/suites/phase182-commerce-penalty-e2e.cjs`
- 修改：`electron/preload/browser-tab.ts` · `electron/main/browser-host.ts` · `src/views/Workbench.tsx` ·
  `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`（只增断言）

**可机检验收判据**

1. 离线夹具页（含达笔那两段中文文案）⇒ 判定出正确的 `punish_reason` 与 `punish_severity`（两条正例：UNAUTHORIZED_DATA_ACCESS、ACCESS_ABNORMAL；一条升级处置 ⇒ ESCALATABLE）。
2. 负例：普通页面（无处罚文案）⇒ 不产生任何处罚状态、不弹提示。
3. 负例：非电商白名单域 ⇒ 不进入检测（域族过滤生效）。
4. 负例：站点不可达 / 页面未加载 ⇒ `UNKNOWN` 且 fail-closed（**不得**用假数据凑绿）。
5. 渲染侧：状态以「哪个域 / 什么状态 / 建议动作由用户自己决定」的形式展示，**无自动处置按钮**。

**非目标**：达笔的遥测管道（`telemetry.recordRisk` / `recordPunishNotice`）、处罚公告落地页（`openPunishNotice`）、
`collection-state` 采集开关、`punish-state` 下发通道、远程上报。

### 3.3 环 4 · 可编辑工作台与新标签页应用列表

**最小可行边界**

| 项 | 裁定 |
|---|---|
| 条目模型 | `{ id, name, description?, icon?, color?, target: { kind: "website" \| "app", url? \| route? } }`（`src/lib/workbench-entries.ts`，纯函数、无副作用、类型注解齐全） |
| 用户可增删改的条目 | **只允许 `kind:"website"`**，且 `id` 必须匹配 `/^website:[a-z\d-]{1,80}$/i`（与达笔 `parseWorkbenchEntries` 逐字一致）；内置条目不可改 target |
| 上限 | name ≤ **80**；url ≤ **8192**（**编码后** `href.length`）；条目总数 ≤ **500**；超限文案「最多添加 500 个入口」 |
| URL 校验 | 仅 `http:` / `https:`；拒绝空白 / 反斜杠 / 控制字符；拒绝带用户名密码 |
| 图标色 | `/^#[a-f\d]{6}$/i`（小写归一） |
| 持久化 | **settings 顶层扁平键**（铁律 12），建议键名 `browserWorkbenchEntries`；**排序与条目同存一份**（顺序即数组序） |
| 图标 | 内置磁贴**沿用现有文字字形 + CSS 变量**（非商标素材，零新增依赖、零网络）；**用户新增的 website 条目**用**运行时 favicon**（`https://<host>/favicon.ico`），取不到 ⇒ 回落到「名称首字」，**不打进任何第三方 logo 素材** |
| 远程插件应用来源 | `browser-newtab:list-applications` **无后端 ⇒ 只做只读留位**：条目模型能容纳 `kind:"app"`、`route ∈ {chat, files, schedule, skills}`，但界面必须显示「未接线」占位，**不伪造任何应用数据** |
| 坏数据 | 落盘数据解析失败 ⇒ **回落内置默认**（fail-closed），不抛给用户、不半加载 |

**确切写集（环 4）**

- 新增：`src/lib/workbench-entries.ts` · `tools/suites/phase182-workbench-entries-e2e.cjs`
- 修改：`src/views/Workbench.tsx` · `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs`（只增断言）
- 可复用不改：`src/lib/tab-groups.ts`（排序工具）；**默认不改**

**可机检验收判据**

1. 501 条 ⇒ 拒第 501 条，提示「最多添加 500 个入口」。
2. name 81 字 ⇒ 拒；url 编码后 8193 字 ⇒ 拒；`ftp://` ⇒ 拒；含空格 / 反斜杠 ⇒ 拒；重复 id ⇒ 拒。
3. 增删改后**排序持久化**：重启后顺序不变。
4. 落盘 JSON 损坏 ⇒ 回落内置默认（不白屏、不半加载）。
5. `kind:"app"` 远程来源区显示「未接线」占位，**界面里没有任何伪造的应用条目**。
6. favicon 取不到 ⇒ 回落首字字形，**无 404 死循环 / 无第三方素材打包**。

**非目标**：内置条目的 target 编辑、应用商店 / 插件生态对接、拖拽排序（除非顺带零成本）、导入导出、图标上传、多用户同步。

### 3.4 环 5 · 门禁与收尾（写集）

- 门禁基线：`ps-decode-selftest` 26/0（**或再现 26/3 环境性假红 —— 须如实标注，不得改阈值**）· `relay-capture-encoding-selftest.ps1` ≥ **215**/0 ·
  `.cjs` ≥ **206**/0 · `fixture-guard` 52/0 · `run-gui-suites-selftest` ≥ **162**/0 · `regress-diff-selftest` 185/0 ·
  `relay-chain-guard --selftest` 46/46 · `pnpm typecheck` RC0 · `pnpm build` RC0 · MCP 工具数 **27** · 9223 listeners = 0 · PS 捕获点普查基线恒 **8**。
- **不跑全量 L1**（基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP）。
- 写集：`README.md`（**§5.187** + **§8** + 目录行 **181 → 182**）· `task.md`（**新增 `## 第一百八十二阶段`**）· 台账两笔 patch · `docs/relay/stage-5-inventory.md`（若同名存在先复制归档）· `next-relay-prompt.txt`。
- **交人工**：git commit + push（禁 `git add -A` / `git add .`）、活台账 move 腾位。链内**不做 git 写**。
- 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**。

### 3.5 写集登记（append-only · 五环）

| 环 | 新增 | 修改 | 零改动（红线） |
|---|---|---|---|
| 1 | `docs/relay/stage-1-inventory.md`（C37 同名已复制为 `stage-1-c37-inventory.md`）· `docs/relay/c38-stage1-append.json` · `docs/relay/c38-stage1-done.json` | 无 | 全部产品码 |
| 2 | `electron/main/browser-image-assistant.ts` · `tools/suites/phase182-image-assistant-e2e.cjs` | `electron/preload/browser-tab.ts` · `electron/main/browser-host.ts` · `src/views/Workbench.tsx` · `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` | `electron/main/canvas/**` · `package.json` · MCP 注册 |
| 3 | `electron/main/browser-commerce-penalty.ts` · `tools/suites/phase182-commerce-penalty-e2e.cjs` | 同环 2（不含 `browser-image-assistant.ts`） | 同上 |
| 4 | `src/lib/workbench-entries.ts` · `tools/suites/phase182-workbench-entries-e2e.cjs` | `src/views/Workbench.tsx` · `tools/relay-capture-encoding-selftest.ps1` · `tools/relay-capture-encoding-selftest.cjs` | `src/lib/tab-groups.ts`（默认）· 其它 |
| 5 | `docs/relay/stage-5-inventory.md`（同名先归档）· 台账 patch | `README.md`（§5.187 / §8 / 目录行）· `task.md`（第一百八十二阶段） | 根级其它文件 |

**全链零写集豁免**：本链**没有**任何豁免；`docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/relay-runtime.json` ·
`tools/relay-*.cjs` · `tools/run-gui-suites.cjs` · 门禁阈值与白名单 **一个字节都不改**。

---

## 4. 诚实边界（本环结论的强度）

1. **达笔侧全部结论是静态观察**（解包 + 字符串/上下文抽取），**本轮未启动达笔运行时**、未做行为观察。
   若环 2/3/4 的运行时实证与本文件冲突，**以运行时为准**并如实记录差异。
2. **未逐条复核**的达笔细节（下次需要时再取）：
   - 主进程侧图片助手子通道 `update` / `theme` / `button-tone` / `button-crop` / `action` / `port` / `preview-visible` 的字面串；
   - 达笔 `image-assistant` 的 zone 定义表（`wrapperSelector` / `targetImageSelector` / `triggerSelector` 的完整取值）；
   - 达笔处罚公告容器选择器族（`[role="dialog"]…`）的完整取值；
   - `parsePunishReason` 依赖的完整公告文案来源（达笔是否另有标题 / 弹层 / 时间戳判据）。
3. **ecclaw 侧结论**为**代码静态观察**（行级定位 + 既有生产用法），**未启动 ecclaw**；
   「淘宝商品图能否在主进程下载成功（Referer / Cookie / 反爬）」**未实证** ⇒ 环 2 必须把它当已知风险并 fail-closed。
4. **「主进程直接下载 alicdn 图」是本环的推断路径**，不是达笔路径（达笔走页面内采集 + blob）⇒ 环 2 若下载失败，
   可退路为「页面内 `canvas.toDataURL` / `fetch` → 数据 URL → 临时文件」，但**不得为此改画布通道**。
5. `tools/suites/` 现存最大 phase 编号 **135** 是 `ls` 列举所得；`phase153/154/155` 无同名文件，冲突只在**阶段号语义**上。

---

## 5. 下一环（环 2 · 图片助手接画布闭环）必读顺序与必交付

1. 先读本文件 §2.1 / §2.2 / §3.1（**别再重复取证**，达笔契约已复核、注入点已定位、画布落点已裁定）。
2. 写集 = §3.1 表 + §3.5 环 2 行；**先写 `electron/main/browser-image-assistant.ts`**，再扩 `electron/preload/browser-tab.ts`，
   再接 `electron/main/browser-host.ts`，最后改 `src/views/Workbench.tsx`。
3. **禁止**改 `electron/main/canvas/index.ts` 与 `electron/main/canvas/media.ts`（复用 `importMediaFile` + `canvas:apply-operations`）。
4. 断言：新建 `tools/suites/phase182-image-assistant-e2e.cjs`（**离线夹具页**，不连真实淘宝）+
   `tools/relay-capture-encoding-selftest.ps1/.cjs` **只增断言**（PS 捕获点基线恒 8）。
5. 硬约束：零新增依赖 · MCP 恒 27 · 禁 `git add -A` / `git add .` · 链环不做 git 写 · 9223 全程不碰 · 不改 `docs/relay/*.ps1`。
6. 收尾：写 `docs/relay/stage-2-inventory.md`（若同名存在 ⇒ 先复制归档，**复制不删原件**）→ 台账两笔 patch
   （先 `append_stage` 环 2，再 `stage_done` + `bump_current_stage` + `next_session_id`）→ 复制并改写 `docs/relay/next-relay-prompt.txt` →
   起下一环（`node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`）。

**额度裁决（四行，逐字传递给下一环）**

```
You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.
```

---

## 6. 交接实证（环 2 起环前后）

### 6.1 台账三笔 patch（全部经 `docs/relay/relay-ledger.ps1`，无手改）

| # | patch 文件 | 意图 | 提交结果 |
|---|---|---|---|
| A | `docs/relay/c38-stage1-append.json` | `append_stage`（环 1 阶段条目 + `session_id` 署名） | `LEDGER_COMMITED before=DE5D395D… after=78F568CC… stages=0->1 current_stage=1->1` |
| B | `docs/relay/c38-stage1-done.json` | `stage_done=1` + `bump_current_stage` + `next_session_id=0caf163c-…` | `LEDGER_COMMITED before=78F568CC… after=2B941679… current_stage=1->2 sessions=0->1` |
| C | `docs/relay/c38-stage1-notes.json` | `notes_append`（R1–R5 纠正摘要，供环 2 读 `docs/relay.json` 时直接看到） | `LEDGER_COMMITED before=2B941679… after=0646F678… notes=0->1` |

最终台账状态：`status=running` · `current_stage=2` · `max_stages=5` · `stages=1`（stage 1 = `done`）· `sessions=1` · `notes=1` · `next_session_id=0caf163c-69e2-4a97-b806-927bc50b0c40`。

### 6.2 下一环 prompt 改写（`docs/relay/next-relay-prompt.txt`）

已改：`RELAY_STAGE=2` · `RELAY_LINK=relay-02of05` · `RELAY_ARTIFACT=docs/relay/stage-2-inventory.md` ·
`RELAY_SESSION_ID=0caf163c-…` · CHAIN 头行 link 字段 = `relay-02of05` · 「You are relay stage 2」·
命名句「this link is relay-02of05, the next one is relay-03of05-…」·
交接段（On completion）按历史惯例**整体再前推一步**（`start-relay.ps1` 的模板只写死了第 1 步，
链要走到第 5 环必须每环整体前推，否则环 2 会拿到过期指令）· READ FIRST 第 4 项追加一句指向本文件的 R1–R5 表与台账 `notes[0]`。
其余字节（含 TARGET / STAGE PLAN / RULES 正文）未动。

### 6.3 起环实证

命令（与 prompt 的 completion rule 一致）：`node F:/soft/00selfmade/ecclaw/tools/relay-supervisor.cjs -- -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`
（以 detached 方式启动，stdout/stderr → `C:\Temp\c38-link2-supervisor.log` / `.err.log`，**不阻塞本环会话**）

- 进程链：`node tools/relay-supervisor.cjs` PID **738436** → `pwsh docs/relay/relay-spawn.ps1 -Runtime cc-haha …` PID **738768** → `claude-sidecar … cli --print --agent-profile …` PID **738636**（10:25:12 起，即环 2 的无头运行时）
- 锁交接：`LOCK_STATE state=LIVE holder=0caf163c-69e2-4a97-b806-927bc50b0c40 prev_holder=4f88c282-3ebd-462c-9718-9e8ac90fd900`
- 票据：`docs/relay/.spawn-permit.json` 的 nonce 已被 `0caf163c-…` 于 10:25:12 消费（`consumed_by`）
- 旁证：本次检查同时看到本环自己的 supervisor（PID 682828 / spawn 691312 / sidecar 691968）仍在等本环退出 —— 这是**一环一 supervisor** 的正常形态，**不是第二条链**；判正主仍以 `sidecar --session-id` + jsonl mtime + 锁 holder 三项为准
- 已知链级小瑕疵（**本链硬约束不改 `docs/relay/*.ps1`**，故只记录不修）：`relay-spawn.ps1` 的 prespawn 用 `-Stage 0`、adopt 不带 `-Stage`，故 `.relay.lock` 与 `.spawn-permit.json` 的 `stage` 字段停在 0/1，与台账 `current_stage` 不同步；台账闸门与锁协议都不读该字段做判定，链逻辑不受影响
