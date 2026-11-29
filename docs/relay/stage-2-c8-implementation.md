# Stage 2 · C8 证书警告插页实施 —— 状态：**完成**（验收已过）

> 链：`relay-chain-20261129-120638`（tag `1129-1206`）· 环 `relay-02of04`（resume）· 阶段 2/4
> 计划：`docs/plan-relay-next5.md` · 裁定：`docs/relay/stage-1-c8-inventory.md`（写集与 IPC 契约）
> 本环为 stage-2 续跑环：实现由上一位 stage-2 link 完成，本环只做验收收口（含两处断言修正）。

## 1. 产品码改动（工作树，未 commit）

新建（5）：
1. `electron/main/cert-exceptions.ts` —— `CertExceptionStore`（纯内存 Set）、`decideCertError`、
   `isCertErrorDescription`、`certWarningHostOf`、`certWarningUrl`、`isCertWarningUrl`、
   `certWarningOriginalUrl`。
2. `electron/preload/browser-tab.ts` —— 仅暴露 `window.__certWarning = { proceed, goBack }`。
3. `src/cert-warning.html` —— 第二渲染入口（CSP：`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'`）。
4. `src/cert-warning/main.ts` —— 六条错误码文案逐字 + `NET::<code>` + 「返回安全连接」/「高级」→「继续前往 …(不安全)」；
   全部 `textContent`；testid：`cert-warning` / `cert-warning-code` / `cert-warning-back` /
   `cert-warning-advanced` / `cert-warning-proceed`。
5. `src/cert-warning/cert-warning.css` —— 独立样式，浅/深两套变量（`prefers-color-scheme`）。

改动（5）：
6. `electron/main/browser-host.ts` —— 字段 `certWarningBaseUrl` / `certExceptions` / `certPending`；
   `tabByWebContents`、`isThirdPartyTab`、`isHostAllowed`、`certErrorDecision`、`showCertInterstitial`、
   `proceedCert`、`goBackCert`、`isCertWarningWebContents`、`dropCertWarningHistoryEntries`；
   `wireTab` 挂 `did-fail-load`（mainFrame + `^ERR_CERT_` + http(s) + host 未放行 → 自绘页）；
   `did-navigate` 对警告页 URL 跳过 `recordVisit`；`createTab` 的 `preload = ../preload/browser-tab.js`；
   `persistNow` / `restoreSession` 排除警告页 URL；`tabs()` 警告页期间对外返回 `certPending` 原 URL。
7. `electron/main/host-service.ts` —— `initHost(win, certWarningBaseUrl)`；导出 `hostCertError`、
   `browserCertProceed`、`browserCertGoBack`（后两者先过 `isCertWarningWebContents`）。
8. `electron/main/index.ts` —— dev/prod `certWarningBaseUrl()`；`app.on('certificate-error')` 默认
   `callback(false)`，仅 `hostCertError` 为真才 `preventDefault()+callback(true)`；注册
   `browser-cert:proceed` / `browser-cert:goBack`。
9. `electron.vite.config.ts` —— preload 追加 `browser-tab`，renderer 追加 `cert-warning` 入口。
10. `tools/suites/phase95-e2e.cjs` —— 末尾追加 C8 断言段（并入既有套件，未新建套件文件）。

工作树核对：`git status --short -- electron src tools` 输出与本写集一致（另见 3 个链前既有未跟踪文件
`electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd`，非本环产物，未动）。
`electron.vite.config.ts` 在仓库根，不在上述路径过滤内。

## 2. 本环两处断言修正（只改套件断言，未改产品语义/阈值）

- **真链路 DOM 未就绪竞态**：CDP 目标一出现就断言，文档尚未解析 → `cert-warning-code` 取到 `null`、
  点击落空、警告页不撤除（首轮 6 红）。修法：新增 `waitWarnDom()` 轮询等 `cert-warning-code` /
  `cert-warning-back` 出现（200 ms 间隔、12 s 上限），不依赖固定 sleep。
- **host 文案断言取错面**：`继续前往 127.0.0.1(不安全)` 位于「高级」折叠区内，`innerText` 不返回
  隐藏子树 → 改为断言 `cert-warning-proceed` 的 `textContent` 含 `127.0.0.1`。
- 一次独立的 `隔离实例跨重启验证 · CDP 目标未就绪：9244` 红：单独重跑即绿（启动抖动，非 C8 断言，
  未改任何断言/等待）。

## 3. 门禁实测（本环执行；日志均在 `C:/Temp/ecclaw-verify/`）

| # | 命令 | 结果 | 日志 / 三连 |
|---|---|---|---|
| 1 | `pnpm typecheck` | **RC=0** | `stage2-c8-typecheck.log` |
| 2 | `pnpm build` | **RC=0**（产物 `out/renderer/cert-warning.html` 610 B、`out/preload/browser-tab.js` 607 B） | `stage2-c8-build.log` |
| 3 | `ECLAW_SANDBOX=1 node tools/run-gui-suites.cjs phase95` | **rc=0**；2 套件合计 **474 PASS / 0 FAIL / 1 SKIP**（phase95-e2e **424/0/1**；workbench **50/0/0**） | `stage2-c8-phase95.log` |
| 4 | `ECLAW_SANDBOX=1 node tools/run-gui-suites.cjs phase96` | rc=0；**59 PASS / 0 FAIL / 2 SKIP** | `stage2-c8-phase96.log` |
| 5 | `ECLAW_SANDBOX=1 node tools/run-gui-suites.cjs phase98` | rc=0；**25 PASS / 0 FAIL / 0 SKIP** | `stage2-c8-phase98.log` |
| 6 | `ECLAW_SANDBOX=1 node tools/run-gui-suites.cjs phase81` | rc=0；**28 PASS / 0 FAIL / 0 SKIP** | `stage2-c8-phase81.log` |
| 7 | phase97 CLI 探针（`stage-3-c2-l1-diff.md` §3.2 同款命令，session=`stage2-c8-probe`） | **RC=1，约 1.5 s 退出**（此前为 172 s 挂死） | `stage2-c8-phase97-probe.log` |

## 4. phase97 探针判定（与上一链环境缺口的差异）

- 上链记录的缺口：`agent --local --json` **172 s 不退出（RC=124）**，agent-db 卡在完整性闸门。
- 本环同款命令：**kernel 正常启动并在 ~1.5 s 内退出**，`[state/agent-db] clean-close receipt: written`；
  唯一报错是 `No route-compatible authentication source is configured for openai.`（未带 `--model`
  时默认 `openai/gpt-6-astra` 的 CLI 侧路由错误，属探针环境差异）。
- 判定：**上一链的「内核挂死」环境缺口本环已不复现**；phase97 套件**本轮未跑**（不在受影响族），
  其红/绿由 Stage 3 全量 L1 run184 判定；本环不据此宣称 phase97 绿。

## 5. 验收结论

- 写集内产品码 + 断言全部到位；`pnpm typecheck` / `pnpm build` 均 0。
- 受影响族 phase95 / 96 / 98 / 81 全绿；phase97 经探针判定（见 §4）。
- 未改门禁阈值/等待语义、未新建套件文件、未改无关契约、未 commit。
- 全量 L1 run184 按计划留给 Stage 3。

## 6. 禁止事项（未变）

git push/tag/stash/checkout/reset/clean；`git add -A`；全局关闭证书校验
（`ignore-certificate-errors` / `setCertificateVerifyProc` / `webSecurity:false`）；`.pem/.key` 入库；
覆盖任何历史 `stage-*-inventory.md`。