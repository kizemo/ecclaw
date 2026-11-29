# Stage 3 · C2 验证与门禁（拖拽实时让位预览）

> 链：`docs/relay.json`（本环 = Stage 3 of 4，验证与门禁）
> 依据：`docs/plan-relay-next4.md` §Stage 3 ／ `docs/relay/stage-1-c2-inventory.md`（裁定） ／ `docs/relay/stage-2-c2-implementation.md`（实施）
> 体例：镜像上一链 `docs/relay/stage-3-c3-l1-diff.md`
> 本环**产品码零改动、套件码零改动**：只写本文件 + `C:\Temp\ecclaw-verify\` 下的日志与编译产物。
> 门禁环境：`ECCLAW_SANDBOX=1`（铁律 15，独立虚拟桌面，不抢前台）；日志根 `C:\Temp\ecclaw-verify\`。

---

## 一、契约扫描（结论：**契约未变**）

| 命令 | 实际输出 | 判读 |
|---|---|---|
| `git status --short -- electron` | `?? electron/shared/clear-data.js` ／ `?? electron/shared/types.js` | 两项均为**本链之前就已存在的历史遗留 untracked 文件**（见会话开局 git status 快照，两者均已在列），**不是本链产物、不是已跟踪文件** ⇒ **不算改动** |
| `git diff --stat -- electron` | **空输出** | `electron/**` 下**零已跟踪改动** ⇒ **IPC 契约未变** |
| `git status --short -- src/ tools/` | 仅 `?? src/logo_ec.psd` | `src/` / `tools/` **零已跟踪改动**；`src/logo_ec.psd` 是既有遗留 untracked（不提交） |

**为什么 `src/` / `tools/` 现在看不到 stage-2 的四个文件**：控制器已在 stage-2 收尾后入库
`fb78a50 feat(workbench): phase152 C2 拖拽实时让位预览（单标签逐格 + 整组位移，契约零改动）`，
该提交的文件清单为：`docs/relay/stage-2-c2-implementation.md` / `src/lib/tab-groups.ts` /
`src/styles.css` / `src/views/Workbench.tsx` / `tools/suites/phase95-e2e.cjs` —— **五个文件，
`electron/` 下零文件**（比工作区扫描更强的证据：不是「暂时没改」，而是**该提交根本没碰 electron/**）。
本环工作区对 `src/` / `tools/` / `electron/` 均无任何写入。

⇒ 与 stage-2 的「IPC 契约零改动」结论一致（**独立复核通过**）。

---

## 二、门禁表（**读产物行**，不认 `$LASTEXITCODE`）

| # | 门禁 | 命令 | 实际结果 | 计数 | 日志（绝对路径） |
|---|---|---|---|---|---|
| 1 | 类型检查 | `pnpm typecheck` | **PASS**（产物行 `TYPECHECK_RC=0`；`tsc -p tsconfig.node.json --noEmit && tsc -p tsconfig.web.json --noEmit`，无报错输出） | 无报错 | `C:\Temp\ecclaw-verify\stage3-c2-typecheck.log` |
| 2 | 生产构建 | `pnpm build` | **PASS**（产物行 `BUILD_RC=0`；`✓ built in 1.18s`） | main `index.js` 637.13 kB ／ preload `index.js` 11.98 kB ／ renderer `index-Df4h6s2s.js` 1,450.20 kB ／ `index-9uVdKo-5.css` 96.25 kB | `C:\Temp\ecclaw-verify\stage3-c2-build.log` |
| 3 | 纯函数自测 | `npx tsc src/lib/tab-groups.ts --outDir C:\Temp\ecclaw-verify\c3-lib-stage3` → `node C:\Temp\ecclaw-verify\stage2-c2-selftest.cjs C:\Temp\ecclaw-verify\c3-lib-stage3\tab-groups.js` | **PASS** | **25 PASS / 0 FAIL** | `C:\Temp\ecclaw-verify\stage3-c2-selftest.log`（**重新编译当前源码**到 `c3-lib-stage3`，未复用 stage-2 的旧产物；自测脚本沿用 stage-2 的 `stage2-c2-selftest.cjs`，25 条） |
| 4 | 受影响族五套 | `ECCLAW_SANDBOX=1 ECCLAW_LOG_DIR=C:\Temp\ecclaw-verify\stage3 node tools/run-gui-suites.cjs phase95-e2e phase96-e2e phase97-e2e phase98-e2e phase81-e2e` | **1 红**（红点已独立判定为环境缺口，见 §三·2） | 批次 **553 PASS / 1 FAIL / 3 SKIP** | `C:\Temp\ecclaw-verify\stage3-c2-suites.log`；逐套 `C:\Temp\ecclaw-verify\stage3\gui-phase{95,96,97,98,81}-e2e.log` |

### 2.1 受影响族逐套（与 stage-2 基线对拍）

| 套件 | **本环（重跑）** | stage-2 基线 | 差分判读 |
|---|---|---|---|
| `phase95-e2e` | **409 PASS / 0 FAIL / 1 SKIP** | 409 / 0 / 1 | **一致** ⇒ stage-2 新增的 19 条 C2 断言**全部复跑为绿**（含单标签档 6 / 整组档 6 / 固定页 4 / 复位 3） |
| `phase96-e2e` | **59 PASS / 0 FAIL / 2 SKIP** | 59 / 0 / 2 | 一致 |
| `phase97-e2e` | **32 PASS / 1 FAIL** | 32 / 1 | **同一个红点**（`[*] FAIL 发送有明确结果（真实回复或显式失败，不静默吞掉） · bot=""`）⇒ 稳定复现，不是抖动 ⇒ 已做根因取证（§三·2） |
| `phase98-e2e` | **25 PASS / 0 FAIL** | 25 / 0 | 一致 |
| `phase81-e2e` | **28 PASS / 0 FAIL** | 27 / **1** | **stage-2 的红点本环复跑为绿** ⇒ 该红是**时间抖动**，非回归（§三·1） |
| **合计** | **553 PASS / 1 FAIL / 3 SKIP** | 552 / 2 / 3 | 断言总数同为 557；**红点从 2 减到 1**（phase81 转绿），剩余 1 红为环境缺口 |

> SKIP 计数口径：`phase95` 1 + `phase96` 2 = 3。OS 级按键断言记 SKIP（AGENTS.md：SKIP ≠ 回归）。

### 2.2 环境前置：残留 electron 实例（**本环实际遇到并处置**）

- 跑批前自检发现**有残留实例**：`electron.exe` PID **559820**，命令行含 `--remote-debugging-port=9238`（启动时间 **10:14:49**），占用真实 profile（`--user-data-dir="C:\Users\Duanyi\AppData\Roaming\ecclaw"`），端口 9238 处于 LISTEN。
- 处置：按 AGENTS.md 既有 SOP **点名清理**（`Get-CimInstance Win32_Process` 过滤 `--remote-debugging-port=9238` 且进程名 `electron` → `Stop-Process -Id 559820 -Force`），清理后 `REMAINING: 0`、`PORT9238_LISTENING: False`。
- 跑批期间**未出现** `PASS=0 / FAIL=0` 的「跑批器崩在第一段」形态（五套全部有正常 PASS 计数）；
  跑批结束后再次自检：**残留实例 0 个**（`LEFTOVER_9238=0` / `ANY_ELECTRON=0`）⇒ 本轮未复现「stopPort 不收子进程」的遗留形态。

---

## 三、两条红的独立判定（**不照抄 stage-2 的结论**，逐条取证）

### 3.1 phase81「PDF 默认自动渲染首页位图」→ **判定：冷缓存计时抖动，非回归**

**本环实测**：复跑为 **28 PASS / 0 FAIL**（全绿），stage-2 的红点**未复现**。

**时间依赖性的代码铁证**（`tools/suites/phase81-e2e.cjs`）：

- 第 162–188 行 `pickBigPdf`：**点开 PDF 后固定等 3200 ms**，然后读 `!!document.querySelector('[data-testid=doc-preview-image]')`；
  第 191 行即断言 `PDF 默认自动渲染首页位图`。
  ```js
  btn.click();
  await new Promise((r) => setTimeout(r, 3200));   // :178  ← 硬编码 3.2s
  ...
  hasBitmap: !!img
  ```
- 同一份 `pickBigPdf`（**同样的 3200 ms 预算**）在第 284 行被**第二次**调用，断言
  `打开后 PDF 自动渲染首页位图（恢复旧行为）`（第 285 行）—— **同一次运行内，冷的那次红、热的那次绿** ⇒ 判据随缓存状态漂移，**不是产品行为漂移**。
- 素材体积：`pickBigPdf` 的筛选条件是「体积 > 0.2 MB 的 PDF」，取的是**真实文件库**里的实际文件
  （`%APPDATA%\ecclaw\openclaw\.openclaw\file-library\files\`）；
  stage-2 的红点日志写明命中的是 **`ecclaw-phase74-n4567.pdf` = 12,061,196 B ≈ 11.5 MiB**
  （同目录最大档 `ecclaw-phase7{2,3,4}-modern-cpp.pdf` ≈ 29.8 MiB）。
  ⇒ **把「11.5 MiB PDF 的首页位图栅格化」压进固定 3.2 s 窗口**，冷缓存（磁盘读 + 大文档解析 + 首次栅格化）随时可能踩线。
- 归因隔离：C2 的改动面是**标签条拖拽渲染**（`src/views/Workbench.tsx` 的 16 个 hunk 全部落在
  `@294 / @384 / @1394–1531 / @2756–2836` 区段，即拖拽处理器与标签/分组渲染），
  **与文档预览链（`electron/main/document-preview.ts`）、文件库链零交集**；`electron/**` 逐字节未动。

⇒ **判定：计时抖动（flake），不是回归。** 处置：**未改套件、未改任何等待/阈值**（铁律：不得「改产品让断言变绿」，此处反之亦然 —— 不许改阈值把红抹掉）。

### 3.2 phase97「发送有明确结果（真实回复或显式失败，不静默吞掉）」→ **判定：环境缺口（本地内核卡死），非回归**

**本环实测**：稳定复现 **32 PASS / 1 FAIL**，`bot=""`（150 s 内**没有任何 bot 气泡**）。

**根因取证（脱离 ecclaw 界面、直跑内核 CLI）**——本环**新做的独立取证**（stage-2 未做这一步）：

用**与 app 完全相同的 env**（`HOME`/`USERPROFILE`=`…\ecclaw\openclaw`、`OPENCLAW_STATE_DIR`=`…\openclaw\.openclaw`、
`OPENCLAW_CONFIG_PATH`=`…\.openclaw\openclaw.json`、`ECCLAW_DESKTOP=1`）跑与 `electron/main/gateway.ts:194`
`chatViaCli` **逐字同款**的内核调用：

```
node node_modules/openclaw/openclaw.mjs agent --json --message 'PH97-STAGE3-PROBE-PING' \
     --session-id stage3-probe --local
```

实测输出（`C:\Temp\ecclaw-verify\stage3-c2-openclaw-probe.log`）：

```
[state/agent-db] agent database stale lease: owner-pid-dead; previous release not observed
[state/agent-db] agent database integrityGateReason=stale-lease-full because=legacy-provenance-missing
[state/agent-db] agent database integrity gate
[sessions/lifecycle] slow session lifecycle operation ... operation=lifecycle ... elapsedMs=1065
PROBE_RC=124 ELAPSED=172s
```

⇒ **内核 CLI 进程 172 s 未退出、被超时杀掉（RC=124），且没有吐出任何 JSON 输出**。
⇒ 机制闭合：`chatViaCli` 的 `attempt()` **只在子进程 `exit` 事件时 resolve**；
`--local` 这一路永不退出 ⇒ 回落（无 `--local` 的第二次 `attempt`）**永远不会发生** ⇒
`chatSend` 永不 resolve ⇒ 渲染层永远没有 bot 气泡 ⇒ 断言以 `bot=""` 失败。

**排除「网络/凭据」因素**：`openclaw.json` 里 `models.providers.aliyun-maas` **有 apiKey**（115 字符，仅指纹化记录）；
直连该 endpoint `POST https://token-plan.cn-beijing.maas.aliyuncs.com/apps/anthropic/` → **HTTP 404 / 0.62 s**
⇒ DNS / TLS / HTTP 均通 ⇒ **不是断网、不是缺凭据**，是**内核自身状态卡在 agent-db 完整性闸门**
（`agents/main/agent/openclaw-agent.sqlite` 19.2 MB + `.sqlite-wal` + `reindex-lock`，reindex-lock 的 mtime = **10:10**，
**早于本链跑批 10:28** ⇒ 卡死状态**先于本环存在**，不是本环造成的）。

**归因隔离**：`electron/**` 逐字节未动 ⇒ `host:chat-send` → `gateway.chatSend` → 内核 CLI 这条链路**与 C2 完全无关**；
C2 改的 16 个 Workbench hunk 无一落在聊天/网关面（§3.1 已列区段）。

⇒ **判定：环境缺口（本地 openclaw 内核状态卡死），非回归。**
**未修**：修复需要动 openclaw 的 agent-db 状态文件（清 lease / 删 sqlite / 动 reindex-lock）——
属**用户数据 + 删除操作**，本环既无写集授权、又被红线（禁删除）禁止 ⇒ 如实记录为环境缺口，不自行处理。
（另注：内核确实能起，`autoStartGateway=false` 不影响 `agent --local` 单轮调用；**不需要**起 gateway。）

---

## 四、L1 决策：**不跑全量，沿用 run183**

| 判据 | 结论 |
|---|---|
| `electron/**` 已跟踪改动 | **零**（§一：`git diff --stat -- electron` 空输出；stage-2 的提交 `fb78a50` 文件清单里也没有 `electron/`）⇒ 不满足 AGENTS.md 的 L1 触发条件之一 |
| 累计阶段未跑全量 | **未触发**（紧邻上一轮全量基线为 run183） |
| 落点/提交面 | 复用既有 `host:tabs-reorder` / `moveGroupTo`，**调用面与契约都没变** |
| 套件面 | 新增断言**并入既有** `phase95-e2e.cjs`，**未新建套件文件** ⇒ 不新增跑批面 |
| ⇒ **决策** | **不跑全量 L1**，沿用基线 **run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）** |

理由（原文口径）：契约未变 ⇒ 全量回归不会因本链改动产生新红点；本链以
「**受影响族 L0 复跑 + 纯函数自测 25/0 + 契约扫描零改动**」作为回归证据（§二）。
本环把受影响族**重跑了一遍**（不是引用 stage-2 数字），并把唯一的红做到底层根因取证（§三）。
若后续任一环动了 `electron/**`（哪怕只改常量），必须补跑全量 **run184** 并与 run183 **逐套对拍**（零新红为硬判据）。

---

## 五、C2 功能口径（一句话）

> 在**横排**标签栏上拖动标签时，中间的标签会**逐格让开**（让位量 = 被拖标签宽 + 2px 槽距），
> 并在落点缝隙画出一道细条；拖动分组徽标（或单成员组的成员）时，**整组（徽标 + 成员）一起让位**；
> 被「固定」的标签页两档都不参与让位；松手后位移与细条立即归零。垂直标签栏只有单标签档。

---

## 六、下一链候选短清单（**本环在仓库/快照里当场核对过现状**，非照抄上一链）

| 候选 | 证据状态（本环实测） | 成本 | 是否推荐 |
|---|---|---|---|
| **C8** 达笔证书警告页 | **本环已补齐一层铁证**。快照 `C:\Temp\ecclaw-verify\asar\dist\renderer\assets\browser-cert-warning-CWEeSF6X.js`（**4,340 B**）内含 **6 条中文错误文案映射**：`ERR_CERT_AUTHORITY_INVALID`「该网站的安全证书不受信任 —— 由未知机构签发,或为自签名证书。」／`ERR_CERT_COMMON_NAME_INVALID`「…与所访问的域名不匹配。」／`ERR_CERT_DATE_INVALID`「…已过期,或本机系统时间不正确。」／`ERR_CERT_REVOKED`「…已被签发机构吊销。」／`ERR_CERT_WEAK_SIGNATURE_ALGORITHM`「…使用了已不再安全的签名算法。」／`ERR_CERT_INVALID`「…无法识别或无效的安全证书。」；页面标题「您的连接不是私密连接」，显示 `NET::${code \|\| "ERR_CERT_INVALID"}`，按钮「返回安全连接」/「高级」→「继续前往（不安全）」。<br>**主进程侧**（`asar/dist-electron/electron/main.js` @5026664 / @3281982 / @4009043）：`app.on("certificate-error",(event,wc,certUrl,…,callback)=>{ let host=hostOf(certUrl); decideCertError({isThirdPartyTab:!!panel&&panel.isThirdPartyTab(wc),host,isAllowed:host?certExceptions.isAllowed(host):!1})==="allow"?(event.preventDefault(),callback(!0)):callback(!1) })`；`CertExceptionStore` = **内存内** host 白名单（`allowed:Set` / `allow` / `isAllowed` / `clear`）；`showCertInterstitial` → `wc.loadURL(certWarningUrl(base,{url,host,code}))`；`proceedCert` → `certExceptions.allow(host)` + 重载原 URL + `dropCertWarningHistoryEntries`；`goBackCert` → `loadNewTabPage`；`isThirdPartyTab(wc)=host.ownsWebContents(wc)`。<br>**IPC 面**：`browser-cert:proceed` / `browser-cert:goBack`（preload 侧 `window.__certWarning={proceed,goBack}`）。<br>**ecclaw 侧缺口**：`grep -rni "cert" src/ electron/` = **0 命中** ⇒ 无 `certificate-error` 处理、无例外白名单、无自绘警告页 ⇒ 目前只有 Chromium 原生插页 | **中高**：需 app 级 `certificate-error` 处理 + 例外存储 + 自绘内部页 + 2 条新 IPC ⇒ **动契约 ⇒ 必跑全量** | **候选（仍需补一层证据，见下）** |
| **C9** 达笔分离窗口 / 工具栏 | **本环已展开一层**：快照 `browser-detached-Bg-4f2HR.js`（**2,111 B**）是一个**独立 renderer 入口**，只挂浏览器网页区（无主界面外壳），启动即 `browser.getState()` → `{tabs, groups, activeTabId, mode, alwaysOnTop, variant, internalPageBases, mediaByTab, openSidePanelTabs}`；`browser-toolbar-1Mkkxm0V.js`（**780 B**）是更小的入口，只挂标签条 + ToastHost。达笔主进程确有第二个窗口：`hostWindows(){ return [this.getMainWindow(), this.detachedWin] }`。<br>**ecclaw 侧缺口**：`grep -rn "new BrowserWindow" electron/` = **1**（`electron/main/index.ts:173`，单窗口）；`grep -rni "alwaysOnTop\|detached" src/ electron/` = **1**（仅 `electron/main/host-session.ts:11` 的注释提到恢复载荷含 `alwaysOnTop`）⇒ 无分离窗口、无置顶开关 | **高**：新窗口生命周期 + 新 IPC（开/关分离窗、alwaysOnTop、variant/mode）⇒ **动契约** | **候选（低优先，先取证）** |
| **C1** 达笔明文密码页 | 快照 `browser-passwords-DInHm68y.js`（**146,598 B**）走 `window.__passwords` 预加载桥、**明文**回渲染层 | — | **不做（安全红线）**：明文过桥；ecclaw 亦无密码管理器后端 |
| **C4** 分组面板 | ecclaw 侧已对齐：`src/views/Workbench.tsx:403`「第一百四十二阶段：标签分组（达笔 browser-group-panel…）」、`:4211` 渲染；断言并入 `tools/suites/phase95-e2e.cjs`（`grep -rl 分组面板 tools/suites/` → 仅 `phase95-e2e.cjs`） | — | **不重做** |
| **C5** 历史记录 | `src/views/Workbench.tsx:508`「第一百二十一阶段：历史记录面板（达笔 browser-history 页）」、`:4515` 渲染；断言在 `phase95-e2e.cjs` | — | **不重做** |
| **C6** 下载内容 | `src/views/Workbench.tsx:511`「第一百二十二阶段：下载内容面板（达笔 browser-downloads 页）」、`:4527` 渲染；断言在 `phase95-e2e.cjs` | — | **不重做** |
| **C7** 垂直标签栏 | `src/views/Workbench.tsx:195–207`「第一百四十一阶段：标签页位置（垂直 / 水平标签栏），对齐达笔 `browserTabPosition`」、`:207` `TAB_POSITION_KEY`；断言在 `phase95-e2e.cjs` | — | **不重做** |
| **C10** 清理数据对话框「已保存的密码」项 | `grep -rni "password" src/ electron/ --include=*.ts --include=*.tsx` = **15 命中，全部无关**（`src/views/Models.tsx:177` 的 `type="password"` 输入框；`electron/main/document-preview.ts` 里 docx/xlsx/pdf 的**文档保护元信息**）；`grep -rni "keytar\|safeStorage\|credential" src/ electron/ package.json` = **0 命中**；`electron/shared/clear-data.ts:36` 明写「已保存的密码（ecclaw 无密码管理器 → 本轮不提供该控件，字段保留只为对齐达笔契约）」 | — | **不做（无后端）** |

### 6.1 C8「仍缺的证据」（下一链开工前必须先补，勿照猜）

1. **webContents → 面板的归属映射**：达笔靠 `browserRegistry.resolve(wc)` + `host.ownsWebContents(wc)` 判定「第三方标签页」；
   ecclaw 的标签是自建视图模型，**该映射的等价物尚未取证**。
2. **`code` 查询参数的原始取值**：页面回退值写作 `NET::${code || "ERR_CERT_INVALID"}`，
   但主进程 `showCertInterstitial(id,wc,failedUrl,code)` 里那个 `code` **到底传的是什么串**（Electron 的原始错误码？
   `NET::ERR_CERT_*` 全串？）**尚未实证**。
3. **例外白名单的存续范围**：达笔是**纯内存**（`CertExceptionStore` 有 `clear()`、无持久化）——
   ecclaw 是否照抄（会话级）还是落盘，需先定口径。
4. **自定义页与原生插页的叠加关系**：达笔在 `certificate-error` 里 `callback(false)`（不拦截），
   同时另有 `showCertInterstitial` 路径 ⇒ 二者是**并行**还是**二选一**，**尚未查清**。
5. **内部页承载方式不同构**：达笔是独立 HTML + 独立 preload（`--oc-cert-warning-base` 参数），
   ecclaw 的内部页走 React 渲染层 ⇒ 落点形态需重新设计（不是移植）。
6. 一旦开工 ⇒ **新增 2 条 IPC 通道 ⇒ 契约变更 ⇒ 必须补跑全量 run184**。

### 6.2 给下一链的短清单（按性价比）

**C8**（缺口已实证到主进程级，剩 5 条证据待补，做则必动契约）→
**C9**（分离窗口/工具栏，缺口已实证，**动契约 ⇒ 必跑全量**，且要先补「分离窗口的生命周期与数据同步口径」取证）→
C1 / C4–C7 / C10 已裁决，不再探。

---

## 七、C2 是否收官 + 剩余口径

**结论：C2 功能面已收官**（逐格让位两档 + 落点标记 + 契约零改动 + 受影响族复跑绿 + 纯函数 25/0），
但仍有 **4 条口径**留给后续链：

1. **落点插入标记只断言「是 px 值」，未断言「落在正确的缝隙」**（`tools/suites/phase95-e2e.cjs:2616` 只验 `/^-?\d+(\.\d+)?px$/`，
   `:2742` 只验存在性）⇒ 要补位置断言，须先定「**标签条内容坐标 vs 视口坐标**」的换算口径
   （`.wb-tabs` 可横向滚动，渲染侧已有 `toStripPos` 换算可复用）。
2. **达笔「被拖对象跟随指针」的 `deltaX` 档未取证**（Stage 1 未探；ecclaw 现状是被拖者**不跟随指针**，
   被拖者自身 tx 恒为 0）⇒ 要 1:1 对齐须先在达笔 chunk 取原文铁证，**别照猜**。
3. **达笔 `--group-preview-left/right` 的精确裁切区间未 1:1 还原**（达笔是组容器 `:before/:after` 的 inset，
   ecclaw 扁平渲染 ⇒ 落点降级为「插入缝细条」等价简化）；**达笔第三键 `c{id}`（徽标补偿位移）未做**
   （扁平渲染下徽标本就随组动）。
4. **竖排标签栏只有单标签档**（沿用 C3 的 `!T` 早退），**整组档在竖排不生效** ⇒ 若要补，须先取证达笔竖排整组让位口径。

---

## 八、已知风险与限制

1. **本环未跑全量 L1**（理由见 §四）；若任一后续环动了 `electron/**`，必须补 **run184** 逐套对拍。
2. **phase97 的红是环境缺口但会持续存在**（内核 agent-db 卡在完整性闸门）：在本机内核状态修好之前，
   任何依赖「内核应答」的套件都会红 ⇒ 下一链若也跑 phase97，**先跑本环的 CLI 探针**（`stage3-c2-openclaw-probe.log` 同款命令）
   判断是「内核没恢复」还是「产品回归」。
3. **phase81 的红是时间抖动但不可消除**（固定 3.2 s 窗口 vs 11.5–29.8 MiB PDF 冷缓存）：
   偶发复现时**单跑复核**即可，**不得改阈值**。
4. **跑批前必须确认没有残留的 `--remote-debugging-port=9238` electron 实例**（本环开工时确有残留 PID 559820，已清）。
5. **本环零产品码/零套件码改动**：门禁是「复跑 + 裁定」，不是「修绿」。

---

## 九、非技术语言简述（铁律 14）

这一轮做的是验收，不是改东西：我重新核对了一遍这一轮的改动有没有碰到程序对外公开的接口——答案是没有，
所以不必把全部一百来组老测试再跑一遍；只把受影响的五组界面测试重跑了一遍，并额外跑通了类型检查、打包和
一段独立的小逻辑自测（二十五项全过）。过程中冒出两次红：我都独立查了底——一次是打开一个大体积文档时的等待时间
不够长导致的偶发抖动，这次重跑就绿了；另一次是因为本机那个对话内核自己卡住了、根本没回答，
我直接把内核单独调起来验证过，确认与这次改动无关，属于环境问题，记在文档里留给下一轮处理。
另外在参考程序和代码仓库里实地核对了下一批可做的候选，把证据补到了可以直接动手的程度。

---

## 十、本环留痕

- **写集自检**：本环**只写** `docs/relay/stage-3-c2-l1-diff.md`（本文件）+ `C:\Temp\ecclaw-verify\` 下的日志与编译产物
  （`stage3-c2-typecheck.log` / `stage3-c2-build.log` / `stage3-c2-selftest.log` / `stage3-c2-suites.log` /
  `stage3-c2-openclaw-probe.log` / `c3-lib-stage3\` / `stage3\` 逐套日志）。
  **未碰** `src/` / `electron/` / `tools/` / `README.md` / `task.md` / `docs/relay.json` / `docs/relay/p-*.json` /
  上一链与本链既有产物。
- **git**：**未执行任何写操作**（无 `add` / `commit` / `push` / `tag` / `stash` / `checkout` / `reset` / `clean`）；
  控制器已把 stage-2 的四个文件入库于 `fb78a50`（本环只读该提交做核对）。
- **未跑**：真站套件 phase3s / phase3q；全量 L1（本阶段沿用 run183 基线，理由见 §四）。
- **红线遵守**：`ECCLAW_SANDBOX=1` 全程；未抢前台；OS 级断言记 SKIP；**未改任何等待/阈值**；
  **未删除任何文件**（残留 electron 实例是**终止进程**，不是删文件）。
- **编码自检**：本文件 **UTF-8 无 BOM**（首字节非 `0xEF 0xBB 0xBF`）+ **纯 LF**（全文无 `0x0D`）。
