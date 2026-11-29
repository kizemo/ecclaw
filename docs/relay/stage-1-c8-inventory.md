# Stage 1 · C8 取证补齐与范围裁定（产品码零改动）

> 链：`relay-chain-20261129-120638`（tag `1129-1206`）· 环 `relay-01of04` · 阶段 1/4
> 计划：`docs/plan-relay-next5.md` · 目标：C8 证书警告插页（达笔同款 certificate-error 内部页）
> 探针源：`C:\Temp\ecclaw-verify\asar\`（2026-11-17 快照，本轮当场重取；偏移/字节数只在本轮有效）。

## 0. 结论摘要

1. 达笔实现已逐条取证（§1），5 条证据缺口全部闭合（§2）。
2. ecclaw 现状：`grep -rni cert` 在 `src/` + `electron/` = **0 命中**（本轮复核，0 文件 0 命中）⇒ 无证书处理、无例外白名单、无警告页。
3. 范围裁定（§3）：**照抄行为语义，不照抄承载方式**。ecclaw 内部页走「第二渲染入口 HTML + 标签页专用 preload」，主进程校验发送者（比达笔的 preload 侧 URL 判定更严）。
4. 安全裁定（§4）：默认 fail-closed；仅按 host 的**进程内存**例外；只有用户在自绘页点「继续前往」才 `allow`。禁止全局关闭证书校验。
5. IPC 契约（§5）：只新增 2 条 `ipcMain.on` 通道 + 1 个 preload 全局对象；无新增 invoke 通道。
6. Stage 2 逐文件写集（§6）：共 10 个文件（3 个新建、7 个改动）。超出即停链。
7. 门禁：产品码零改动；`pnpm typecheck` / `pnpm build` 结果见 §7；L1 不跑（沿用 run183，理由见 §7）。

---

## 1. 达笔原文铁证（本轮重取）

### 1.1 渲染层警告页 `dist/renderer/assets/browser-cert-warning-CWEeSF6X.js`（4,340 字节）

错误码文案映射（逐字）：

```js
const p={ERR_CERT_AUTHORITY_INVALID:"该网站的安全证书不受信任 —— 由未知机构签发,或为自签名证书。",ERR_CERT_COMMON_NAME_INVALID:"该网站的安全证书与所访问的域名不匹配。",ERR_CERT_DATE_INVALID:"该网站的安全证书已过期,或本机系统时间不正确。",ERR_CERT_REVOKED:"该网站的安全证书已被签发机构吊销。",ERR_CERT_WEAK_SIGNATURE_ALGORITHM:"该网站的安全证书使用了已不再安全的签名算法。",ERR_CERT_INVALID:"该网站发送了无法识别或无效的安全证书。"}
```

参数读取与展示（逐字）：

```js
function h(){const n=new URLSearchParams(location.search);return{url:n.get("url")??"",host:n.get("host")??"",code:n.get("code")??""}}function b(){const[n,i]=d.useState(!1),{host:s,code:a}=h(),o=s||"此网站",c=p[a]||"该网站的安全证书存在问题,无法验证其身份。";...}
```

- 标题：`"您的连接不是私密连接"`。
- 错误码行：`e.jsxs("p",{style:t.code,children:["NET::",a||"ERR_CERT_INVALID"]})` ⇒ **渲染侧自己拼 `NET::` 前缀**，`code` 本身不带前缀。
- 按钮：`"高级"`（切换详情）、`"返回安全连接"` → `window.__certWarning?.goBack()`、详情内 `"继续前往 "+o+"(不安全)"` → `window.__certWarning?.proceed()`。
- 页面不显示原 URL 全文，只显示 host；`url` 参数仅供主进程回跳（见 1.4）。

### 1.2 主进程 `dist-electron/electron/main.js`（5,065,065 字节）

偏移口径：带 `@` 的数字是 Node `fs.readFileSync(...,'utf8')` + `indexOf` 的**字符索引（UTF-16 码元）**；标注「byte」的是 `grep -b` 的字节偏移。两者不可混用。

**(a) 证书错误总闸 @5026656（逐字）**

```js
app.on("certificate-error",(event,wc,certUrl,_error,_certificate,callback)=>{let panel=browserRegistry.resolve(wc),host=hostOf(certUrl);decideCertError({isThirdPartyTab:!!panel&&panel.isThirdPartyTab(wc),host,isAllowed:host?certExceptions.isAllowed(host):!1})==="allow"?(event.preventDefault(),callback(!0)):callback(!1)});
```

**(b) 例外存储与判定 @4008811（逐字）**

```js
var CertExceptionStore=class{allowed=new Set;isAllowed(host){return this.allowed.has(host.toLowerCase())}allow(host){host&&this.allowed.add(host.toLowerCase())}clear(){this.allowed.clear()}get size(){return this.allowed.size}};function decideCertError(input){let{isThirdPartyTab,host,isAllowed}=input;return isThirdPartyTab&&host&&isAllowed?"allow":"block"}
```

- 纯内存 `Set<string>`，键 = 小写 hostname；**无任何持久化调用**；实例化点 @5009481 `certExceptions=new CertExceptionStore`。
- `decideCertError` 三个条件全真才 allow：`isThirdPartyTab && host && isAllowed` ⇒ 默认 block。

**(c) 错误判定 @3285036（逐字）**

```js
function isCertError(desc){return/^ERR_CERT_/.test(desc)}
```

**(d) 自绘页触发点 @3246971（`did-fail-load` 回调尾部，逐字）**

```js
isCertError(errorDescription)&&!this.isHostAllowed(failedUrl)&&this.showCertInterstitial(id,wc,failedUrl,errorDescription)
```

即：`code` 传的是 **`did-fail-load` 的 `errorDescription` 字符串**（形如 `ERR_CERT_AUTHORITY_INVALID`），不是数字 errorCode，也不是 `NET::` 全串。

**(e) 自绘页生命周期 @3281706（逐字）**

```js
isHostAllowed(url4){let host=hostOf(url4);return host?this.certExceptions.isAllowed(host):!1}showCertInterstitial(id,wc,failedUrl,code){if(wc.isDestroyed())return;this.certPending.set(wc,failedUrl),wc.stop();let target3=certWarningUrl(this.certWarningBaseUrl,{url:failedUrl,host:hostOf(failedUrl)??"",code});this.loads.markLoading(id),wc.loadURL(target3).catch(()=>{})}proceedCert(wc){let orig=this.certPending.get(wc);if(!orig||wc.isDestroyed())return;let host=hostOf(orig);host&&this.certExceptions.allow(host),this.certPending.delete(wc),wc.once("did-navigate",()=>this.dropCertWarningHistoryEntries(wc)),wc.loadURL(orig).catch(()=>{})}dropCertWarningHistoryEntries(wc){if(!wc.isDestroyed())try{let nav=wc.navigationHistory,entries=nav.getAllEntries();for(let i=entries.length-1;i>=0;i--)isCertWarningUrl(entries[i].url,this.certWarningBaseUrl)&&nav.removeEntryAtIndex(i)}catch{}}goBackCert(wc){this.certPending.delete(wc),!wc.isDestroyed()&&this.loadNewTabPage(wc)}
```

**(f) URL 构造 @3194890（逐字）**

```js
function certWarningUrl(base,params){let u=new URL(base);return u.searchParams.set("url",params.url),u.searchParams.set("host",params.host),u.searchParams.set("code",params.code),u.toString()}function isCertWarningUrl(href,base){let u,b2;try{u=new URL(href),b2=new URL(base)}catch{return!1}return u.protocol!==b2.protocol?!1:(u.protocol==="file:"||u.origin===b2.origin)&&u.pathname===b2.pathname}function certWarningOriginalUrl(href){try{return new URL(href).searchParams.get("url")}catch{return null}}
```

**(g) IPC 通道常量（byte 2530328，逐字）**

```js
var BROWSER_CERT_PROCEED="browser-cert:proceed",BROWSER_CERT_GOBACK="browser-cert:goBack",
```

**(h) IPC 注册 @4017872（逐字）**

```js
ipcMain.on(BROWSER_CERT_PROCEED,e=>{let panel=registry2.resolve(e.sender);panel&&panel.isCertWarningWebContents(e.sender)&&panel.proceedCert(e.sender)}),ipcMain.on(BROWSER_CERT_GOBACK,e=>{let panel=registry2.resolve(e.sender);panel&&panel.isCertWarningWebContents(e.sender)&&panel.goBackCert(e.sender)})
```

**(i) 面板层包装 @3532048（逐字）**

```js
isThirdPartyTab(wc){return this.host.ownsWebContents(wc)}isCertWarningPageUrl(u){return isCertWarningUrl(u,this.certWarningBaseUrl)}proceedCert(wc){this.setSiteVisitIntentForWebContents(wc,"link"),this.host.proceedCert(wc)}goBackCert(wc){this.host.goBackCert(wc)}isCertWarningWebContents(wc){return this.host.ownsWebContents(wc)&&this.isCertWarningPageUrl(wc.getURL())}
```

**(j) 内部页 base 装配 @5008994（逐字，节选）**

```js
certWarningBaseUrl=isDev?`${DEV_URL}/browser-cert-warning.html`:pathToFileURL(path.join(rendererRoot,"browser-cert-warning.html")).toString(),...,certExceptions=new CertExceptionStore,
```

**(k) 标签页 webPreferences（@3236297，逐字节选）**

```js
preload: path.join(__dirname,"browser-tab.js"), ..., additionalArguments:[`--oc-theme=${...}`,...,`--oc-cert-warning-base=${this.certWarningBaseUrl}`,...]
```

### 1.3 preload `dist-electron/electron/browser/preload/browser-tab.js`（逐字节选）

```js
function certWarningBase(){return argValue("oc-cert-warning-base")}function isCertWarningPage(){let base=certWarningBase();return base!==""&&isCertWarningUrl(location.href,base)}
```

```js
isMainFrame&&isCertWarningPage()&&contextBridge.exposeInMainWorld("__certWarning",{proceed:()=>ipcRenderer.send(BROWSER_CERT_PROCEED),goBack:()=>ipcRenderer.send(BROWSER_CERT_GOBACK)});
```

⇒ 桥接对象**只在当前页是警告页时**才挂；两个方法都是无参 `ipcRenderer.send`（fire-and-forget），无 invoke、无返回值。

### 1.4 导航态

`onNav` 侧对警告页 URL 特殊处理（逐字节选 @3281706 之前）：

```js
if(isCertWarningUrl(u,this.certWarningBaseUrl)){let orig=this.certPending.get(wc);if(!orig){let fromUrl=certWarningOriginalUrl(u);fromUrl&&(orig=fromUrl,this.certPending.set(wc,fromUrl))}if(orig){this.cb.onNav(id,{url:orig,interstitial:!0,insecure:!0,...navState(wc),...extra});return}}
```

⇒ 地址栏/标签条看到的是**原 URL**，并带 `interstitial:true` 标记；内部页 URL 不外露。

---

## 2. 五条证据缺口的裁定

### 2.1 `webContents → 面板`归属映射的 ecclaw 等价物

- 达笔：`browserRegistry.resolve(wc)` + `panel.isThirdPartyTab(wc) = host.ownsWebContents(wc)`（§1.2 i）。
- ecclaw：`electron/main/browser-host.ts` 里 `tabMap: Map<number, HostTab>`，每个 `HostTab.view` 是 `WebContentsView`。等价物 = **按 `wc` 身份反查 `tabMap`**：
  - 新增 `private tabByWebContents(wc): HostTab | undefined`（遍历 `tabMap.values()` 比 `tab.view.webContents === wc`）；
  - `isThirdPartyTab(wc)` 等价实现 = `this.tabByWebContents(wc) !== undefined`；
  - `isCertWarningWebContents(wc)` = `tabByWebContents(wc)` 存在且 `isCertWarningUrl(wc.getURL(), this.certWarningBaseUrl)`。
- 不存在「多 panel 注册表」：ecclaw 单窗口单 `BrowserHost`，`host-service.ts` 的模块级 `host` 即唯一实例。

### 2.2 `code` 查询参数的原始取值

**裁定：`code` = `did-fail-load` 的 `errorDescription` 原文（如 `ERR_CERT_AUTHORITY_INVALID`）。** 依据 §1.2 d。数字 `errorCode` 不参与展示；不在 `code` 前加 `NET::`（渲染侧自己加，§1.1）。未知 code 回落 `ERR_CERT_INVALID` 文案（`p[a] || 默认文案`），错误码行回落显示 `NET::ERR_CERT_INVALID`。

### 2.3 例外白名单的存续范围

**裁定：照抄达笔 = 纯内存、进程生命周期、按小写 hostname 的 `Set<string>`。** 依据 §1.2 b：`CertExceptionStore` 无任何持久化/落盘逻辑，`clear()` 存在但主流程不调用。
- **禁止**写进 `settings`、`host-session.json`、任何 `userData` 文件；
- 应用重启即清空（属预期，不是缺陷）；
- 不因标签关闭而清除（达笔同款；同 host 的其他标签也放行，直到进程退出）。

### 2.4 自绘页与原生插页的叠加关系

**裁定：互补链路，不是二选一，也不是并行两个页面。**
1. `app.on('certificate-error')`：非放行 ⇒ `callback(false)`（拒绝证书、不 `preventDefault`）；
2. 加载失败 ⇒ `did-fail-load` 收到 `ERR_CERT_*` ⇒ **`showCertInterstitial` 用自绘页替换**该 `wc` 当前内容；
3. 已放行 host ⇒ `event.preventDefault(); callback(true)` ⇒ 不产生失败、不显示任何插页。
依据 §1.2 a + d。Stage 2 必须两条都实现，缺任一条都会导致「要么原生错误页裸露、要么放行失效」。

### 2.5 内部页承载方式（ecclaw 落点重设计）

达笔 = 独立 `browser-cert-warning.html` + 独立 Vite 多页入口 + 标签页专用 preload `browser-tab.js` + `--oc-cert-warning-base` 参数（§1.2 j/k、§1.3）。

ecclaw 现状（本轮复核）：
- 渲染层单入口：`electron.vite.config.ts` renderer `input = { index: src/index.html }`；preload 单入口 `{ index: electron/preload/index.ts }`。
- 标签页 `WebContentsView` 的 `webPreferences` **没有 preload**、没有 `additionalArguments`（`browser-host.ts:306-321`）。
- 主进程主窗口用 `ELECTRON_RENDERER_URL`（dev）或 `loadFile(dist/renderer/index.html)`（prod）（`index.ts:251-258`）。

**裁定（ecclaw 落点）：**
- **第二渲染入口**：新增 `src/cert-warning.html` + `src/cert-warning/main.ts` + `src/cert-warning/cert-warning.css`，在 `electron.vite.config.ts` renderer `rollupOptions.input` 追加 `cert-warning` 条目 ⇒ 产物 `out/renderer/cert-warning.html`（本轮 `pnpm build` 实测产物根为 `out/renderer/`，不是 `dist/`）。**不**把警告页做成主渲染器的 React 路由（标签页是隔离 partition 的独立 `WebContentsView`，读不到主渲染器的 React 树）。
- **base URL**：prod = `pathToFileURL(path.join(__dirname, '../renderer/cert-warning.html'))`；dev = `${ELECTRON_RENDERER_URL}/cert-warning.html`（由 `index.ts` 计算并传入 `initHost`）。
- **标签页专用 preload**：新增 `electron/preload/browser-tab.ts`，在 `electron.vite.config.ts` preload `rollupOptions.input` 追加 `browser-tab` 条目 ⇒ 产物 `out/preload/browser-tab.js`（与主 preload 同目录；`index.ts:201` 已证 `path.join(__dirname, '../preload/index.js')` 约定，`__dirname` = `out/main`）。`createTab` 的 `webPreferences` 增加 `preload: path.join(__dirname, '../preload/browser-tab.js')`。
- **桥接判定位置**：达笔在 preload 侧比对 `--oc-cert-warning-base`。ecclaw **不需要** `additionalArguments`：preload 无条件挂 `window.__certWarning`（两个无参 `send`），但**主进程在 IPC 处理器里用 `isCertWarningWebContents(e.sender)` 校验**（§1.2 h 同款）。这比达笔更严（信任边界在主进程），且少一个参数面。
- **样式**：独立 CSS，用 CSS 变量 + 浅/深色两套（`prefers-color-scheme` 或 `data-theme`），不引主渲染器样式表。

### 2.6 ecclaw 侧额外必须处理的点（达笔对应项）

- **会话持久化排除**：`browser-host.ts` 的 `persistNow()`（`browser-host.ts:782`）按 `wc.getURL()` 写 `host-session`；警告页 URL **不得**落盘。裁定：`persistNow` 与 `restoreSession` 对 `isCertWarningUrl(...)` 的 URL 一律跳过 / 回落 `about:blank`。
- **访问历史排除**：`did-navigate` 里 `recordVisit(navUrl)` 对 dev 模式 `http://localhost:*/cert-warning.html` 会误记。裁定：`recordVisit` 前加 `isCertWarningUrl` 判定跳过。
- **导航历史整形**：照抄 `dropCertWarningHistoryEntries`（§1.2 e），`proceed` 回跳成功后移除警告页历史条目。
- **`goBack` 落点**：ecclaw 的「新标签页」= 未加载内容的空白 `WebContentsView`（`createTab` 不加载 URL）⇒ 裁定 `goBackCert` 执行 `wc.loadURL('about:blank')` 并清 `certPending`，同时 `tab.navSource = 'user'` 以免被 restore 语义影响。
- **标签条/地址栏**：`tabs()`（`browser-host.ts:725`）直接读 `wc.getURL()`；警告页显示期间，`tab.url` 语义按达笔口径返回**原 URL**（`certPending` 里的值）而不是内部页 URL，`title` 用警告页标题即可（可选字段，Stage 2 以最小改动为准）。

---

## 3. 安全裁定（硬约束，Stage 2 不得推翻）

1. **默认 fail-closed**：`certificate-error` 处理器只有在 `isThirdPartyTab && host && isAllowed` 三真时才 `callback(true)`；其余一律 `callback(false)`。
2. **禁止全局关闭证书校验**：不得调用 `app.commandLine.appendSwitch('ignore-certificate-errors')`，不得 `session.setCertificateVerifyProc(() => callback(0))`，不得 `webSecurity:false`。
3. **放行最小面**：例外只能按 host（小写 hostname 精确匹配），不得按端口/路径/通配后缀；不得放行 `about:`/`file:` 等非 http(s)。
4. **放行必须由用户显式动作触发**：只有 `browser-cert:proceed` IPC（来自用户点击自绘页「继续前往」）才能 `allow(host)`。
5. **仅内存**：例外不进任何持久化文件（§2.3）。
6. **IPC 侧校验**：两个 `ipcMain.on` 处理器都必须先过 `isCertWarningWebContents(e.sender)`；非警告页来源一律忽略（不抛错、不记录敏感信息）。

---

## 4. IPC 契约清单（Stage 2 必须逐字实现）

| # | 通道 | 方向 | 形状 | 语义 | 校验 |
|---|---|---|---|---|---|
| 1 | `browser-cert:proceed` | renderer → main，`ipcRenderer.send` | 无参数、无返回（fire-and-forget） | `allow(hostOf(pendingUrl))` → 删 `certPending` → `loadURL(pendingUrl)` → 成功后移除警告页历史条目 | `isCertWarningWebContents(e.sender)` |
| 2 | `browser-cert:goBack` | renderer → main，`ipcRenderer.send` | 无参数、无返回 | 删 `certPending` → `loadURL('about:blank')` | 同上 |

- preload 暴露面（仅标签页 preload）：`window.__certWarning = { proceed(): void, goBack(): void }`；**只有这两个方法**，不透传任何 `ipcRenderer` 原语。
- 内部页 URL：`<certWarningBase>?url=<encodeURIComponent(原URL)>&host=<hostname>&code=<ERR_CERT_*>`；参数名与达笔一致（`url` / `host` / `code`）。
- 不新增任何 `ipcMain.handle`；不改动现有任何通道名与参数形状。
- `electron/shared/types.ts` **不改**（通道名以字面量出现在 `index.ts` / preload，与项目现有 `'host:...'` 风格一致）。

---

## 5. Stage 2 逐文件写集（超出即停链）

新建：
1. `electron/main/cert-exceptions.ts` — 纯逻辑：`CertExceptionStore`（`isAllowed/allow/clear/size`）、`decideCertError`、`isCertErrorDescription`（`/^ERR_CERT_/`）、`certWarningUrl`、`isCertWarningUrl`、`certWarningOriginalUrl`、`certWarningHostOf`（避免与既有 `host-of` 重名；`electron/main/host-history.ts:162` / `write-guard.ts:265` 已有同名函数，禁止重复定义或改动它们）。
2. `electron/preload/browser-tab.ts` — `contextBridge.exposeInMainWorld('__certWarning', { proceed, goBack })`，仅两条无参 `ipcRenderer.send`。
3. `src/cert-warning.html` — 第二渲染入口。
4. `src/cert-warning/main.ts` — 读 `URLSearchParams`，渲染色块/DOM/按钮；错误码映射表逐字照抄 §1.1 六条 + 默认文案。
5. `src/cert-warning/cert-warning.css` — 独立样式（浅/深两套变量）。

改动：
6. `electron/main/browser-host.ts` — `certWarningBaseUrl` / `certExceptions` / `certPending`；`tabByWebContents`、`isThirdPartyTab`、`isHostAllowed`、`showCertInterstitial`、`proceedCert`、`goBackCert`、`isCertWarningWebContents`、`dropCertWarningHistoryEntries`；`wireTab` 挂 `did-fail-load`；`createTab` 加标签页 preload；`persistNow`/`restoreSession`/`recordVisit` 排除警告页；`tabs()` 对警告页返回原 URL。
7. `electron/main/host-service.ts` — `initHost(win, certWarningBaseUrl)` 透传；导出 `browserCertProceed(sender)` / `browserCertGoBack(sender)` / `isCertWarningSender(sender)`（避免 `index.ts` 直接摸 `BrowserHost` 私有成员）。
8. `electron/main/index.ts` — 计算 dev/prod `certWarningBaseUrl` 并传入 `initHost`；`app.on('certificate-error', ...)`（§1.2 a 的 ecclaw 版）；`registerIpc()` 内注册两条 `ipcMain.on`。
9. `electron.vite.config.ts` — preload `input` 加 `browser-tab`；renderer `input` 加 `cert-warning`。
10. `tools/suites/phase95-e2e.cjs` — 断言**并入**本套件（不新建套件文件）。

**明确不动**：`electron/shared/types.ts`、`electron/main/host-history.ts`、`electron/main/write-guard.ts`、任何 `docs/relay/*.ps1`、门禁脚本与阈值、`.pem/.key/.pfx`。
**为零**：产品码本阶段零改动（本文件以外不写任何文件）。

### 5.1 测试 fixture 裁定

- 证书材料**禁止入库**（`**\*.pem` / `**\*.key` 在禁碰清单）。
- 首选：套件运行时用 `openssl`（Git for Windows 自带）在 `C:/Temp/ecclaw-verify/` 生成一次性自签证书 + 起本地 HTTPS mock（如 `https://127.0.0.1:<port>/`），跑真 `certificate-error → did-fail-load → 自绘页` 链路。
- `openssl` 不可用 ⇒ 该条**记 SKIP（写明 `openssl_missing`）**，不得伪造 PASS；同套件仍断言：警告页可直接 `loadURL` 渲染、六条文案映射、两按钮 IPC（proceed 触发回跳、goBack 回空白页）、非警告页来源的 IPC 被忽略。
- 断言计数按套件输出 `PASS/FAIL/SKIP` 三元组读；SKIP ≠ 回归。

---

## 6. 门禁结果

| 门禁 | 命令 | 结果 |
|---|---|---|
| 产品码零改动 | `git status --short -- electron src tools` | 见 §6.1 |
| typecheck | `pnpm typecheck` | 见 §6.1 |
| build | `pnpm build` | 见 §6.1 |
| L1 | 不跑 | 沿用 run183（3076 PASS / 0 FAIL / 3 SKIP / 107 套）。理由：本阶段产品码零改动，L1 在 Stage 3 跑 run184。 |

### 6.1 实测输出

- `git status --short -- electron src tools` ⇒ **无已跟踪文件改动**；仅 3 个**先前就存在**的未跟踪文件（`electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd`），非本环创建、未触碰。
- `pnpm typecheck` ⇒ 输出为 `tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`，**无任何错误行**，退出 0。
- `pnpm build` ⇒ `✓ built in 17ms`（preload/main）+ `vite v8.3.5 ... ✓ 57 modules transformed` + `out/renderer/index.html 0.63 kB` / `index-Df4h6s2s.js 1,450.20 kB` + `✓ built in 251ms`，退出 0。
- 结论：产品码零改动，门禁绿；L1 不跑（沿用 run183）。

---

## 7. Stage 2 风险与停链条件

- `electron/main/host-history.ts` 的 `recordVisit` 是否导出、以何签名导出 —— Stage 2 开工先核对；若不可直接调用/改造，`recordVisit` 排除逻辑写在 `browser-host.ts` 调用点（不越写集）。
- `@electron/` 版本对 `WebContentsView` 的 `webPreferences.preload` 支持需 typecheck 确认（`sandbox:true` 下 preload 只能用 `contextBridge`/`ipcRenderer`）。
- 若 `did-fail-load` 在 `certificate-error` 拒绝后不触发（平台差异）⇒ 停链写 `blocked`，不得改用 `webRequest` 伪造。
- 超出 §5 写集 ⇒ 停链。