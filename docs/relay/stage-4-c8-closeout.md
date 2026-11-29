# Stage 4 · C8 收尾与交接（证书警告插页）

> 链：`relay-chain-20261129-120638`（tag `1129-1206`）· stage 4/4 · 环 `relay-04of04`
> 计划：`docs/plan-relay-next5.md` §Stage 4 · 终版交接：`handoff-ecclaw-phase153-final-2026-11-29.md`
> 本环为**纯收尾环**：产品码零改动、套件零改动，只写文档 + 台账。

---

## 一、本链四环回顾

| 环 | 产物 | 结论 |
|---|---|---|
| Stage 1 取证补齐与范围裁定 | `docs/relay/stage-1-c8-inventory.md` | 达笔 `certificate-error` 全链逐字取证；5 条证据缺口闭合；裁定「照抄行为语义、不照抄承载方式」；安全默认 fail-closed；写集 10 文件（超即停链）；产品码零改动 |
| Stage 2 实施证书警告插页 | `docs/relay/stage-2-c8-implementation.md` | 5 新建 + 5 改动；新增 `browser-cert:proceed` / `browser-cert:goBack` 两条 IPC；断言并入 `tools/suites/phase95-e2e.cjs`；typecheck 0 / build 0；受影响族绿 |
| Stage 3 验证与门禁 | `docs/relay/stage-3-c8-l1-diff.md` | 全量 L1 **run184f = 3070 PASS / 0 FAIL / 3 SKIP（107 套，零新红）**；逐套对拍差异全部可归因 |
| **Stage 4 收尾与交接（本文）** | 本文件 + `handoff-ecclaw-phase153-final-2026-11-29.md` | README §5.158 + task.md 第一百五十三阶段 + 台账 `status=done` |

---

## 二、本轮成品（一句话）

**浏览器宿主遇到 `ERR_CERT_*` 时显示自绘内部警告页（六条中文错误码文案 + `NET::<code>` + 「返回安全连接」/「高级」→「继续前往（不安全）」），
用户点「继续前往」只对当前 host 做进程内存级放行并重载原 URL；默认 fail-closed，禁止全局关闭证书校验。**

对齐达笔：渲染层 chunk `browser-cert-warning-CWEeSF6X.js`（4,340 B）+ 主进程 `certificate-error` 处理 +
`CertExceptionStore`（纯内存 `Set`）+ 两条 IPC。

---

## 三、写集（10 文件，全部**未 commit**）

**新建（5）**

1. `electron/main/cert-exceptions.ts` —— `CertExceptionStore`（纯内存 Set）、`decideCertError`、
   `isCertErrorDescription`、`certWarningHostOf`、`certWarningUrl`、`isCertWarningUrl`、`certWarningOriginalUrl`
2. `electron/preload/browser-tab.ts` —— 仅暴露 `window.__certWarning = { proceed, goBack }`（两条无参 `send`）
3. `src/cert-warning.html` —— 第二渲染入口（CSP 自限）
4. `src/cert-warning/main.ts` —— 六条 `ERR_CERT_*` 文案逐字 + `NET::` 前缀 + 两按钮；全部 `textContent`
5. `src/cert-warning/cert-warning.css` —— 独立样式，浅/深两套变量

**改动（5）**

6. `electron/main/browser-host.ts` —— `certWarningBaseUrl` / `certExceptions` / `certPending`；`did-fail-load`
   触发自绘页；`proceedCert` / `goBackCert` / `dropCertWarningHistoryEntries`；`persistNow` / `restoreSession` /
   `recordVisit` 排除警告页；`tabs()` 警告页期间返回原 URL
7. `electron/main/host-service.ts` —— `initHost(win, certWarningBaseUrl)`；导出 `hostCertError` /
   `browserCertProceed` / `browserCertGoBack`
8. `electron/main/index.ts` —— `app.on('certificate-error')` 默认 `callback(false)`，仅三真才放行；
   注册两条 IPC
9. `electron.vite.config.ts` —— preload 追加 `browser-tab`，renderer 追加 `cert-warning`
10. `tools/suites/phase95-e2e.cjs` —— 末尾追加 C8 断言段（**并入既有套件，未新建套件文件**）

**非本链（勿动）**：`electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd`
（链前既有 untracked，未触碰）；`prompt-ecclaw-phase59-next.md`（历史遗留已跟踪改动）。

---

## 四、门禁与 run184f 数据

| 项 | 结果 | 日志（`C:/Temp/ecclaw-verify/`） |
|---|---|---|
| `pnpm typecheck` | **RC=0** | `stage2-c8-typecheck.log` |
| `pnpm build` | **RC=0**；产物 `out/renderer/cert-warning.html`、`out/preload/browser-tab.js` | `stage2-c8-build.log` |
| `phase95`（e2e + workbench） | **474 PASS / 0 FAIL / 1 SKIP**（e2e **424/0/1**；workbench 50/0/0） | `stage2-c8-phase95.log` |
| `phase96` | 59 / 0 / 2 | `stage2-c8-phase96.log` |
| `phase98` | 25 / 0 / 0 | `stage2-c8-phase98.log` |
| `phase81` | 28 / 0 / 0 | `stage2-c8-phase81.log` |
| 全量 L1 **run184f** | **3070 PASS / 0 FAIL / 3 SKIP · 107/107 套 · 掉线 0** | `stage3-c8-l1-run184f.log` |
| 契约扫描 | 仅 C8 写集，无无关 IPC | `docs/relay/stage-3-c8-l1-diff.md` §1 |

### 4.1 与 run183 逐套对拍（run183 = 3076 / 0 / 3）

差异仅 4 套，全部可归因：

| 套件 | run183 | run184f | 判定 |
|---|---|---|---|
| phase95-e2e | 358/0/1 | 424/0/1 | **预期**：C8 新增 66 条断言，SKIP 不变 |
| phase64-e2e | 28/0 | 1/0 rc=1 | 外部夹具缺失（见 §5） |
| phase65-e2e | 22/0 | 1/0 rc=1 | 同上 |
| phase66-e2e | 25/0 | 1/0 rc=1 | 同上 |

总账：3076 − 72（phase64/65/66 早退）+ 66（phase95 新增）= **3070**，闭口。

---

## 五、环境坑（本链实测，后续接手必读）

1. **host-bridge 双实例抢写**（run184c 作废轮根因）：控制侧遗留的第二个真实 profile 实例 @9223（pid 68380）
   与跑批实例 @9238 同时写 `host-bridge.json`，端口互指到已销毁的宿主桥 ⇒ 7 套红
   （`宿主桥接请求失败：connect ECONNREFUSED` / `[ecclaw-mcp] 事件推送通道断开`）。
   精确 PID 杀掉 68380 → run184d（单实例）2644/0/2 → run184f 全量 3070/0/3。
   **跑 L1 前先确认只有一个实例在写 host-bridge。**
2. **`cdpAlive()` 慢启动误判**：跑批器用 `powershell.exe` 探活（15 s 上限），本机冷启动曾达 8–33 s，
   会误判「实例掉线」。run184d/f 在单实例低负载下 0 误判；**未改跑批器**。
3. **phase64/65/66 外部夹具缺失**：三套在 `previewFull` 读
   `F:\soft\02office\rime\weasel\deps\boost_1_84_0\libs\spirit\doc\x3\cppnow_2013\Inside Spirit X3.pptx`
   时 `ENOENT`（run183 时该文件存在，本轮已被移走）。表现为 `FAIL=0 rc=1`（早退，未产生失败断言），
   属**外部夹具缺口**，与 C8 写集无关；仓库外文件未恢复。
4. **phase105/106 harness 假红**：沙箱实例 kill 不净 / 端口残留时，后续用例连到前一实例，
   出现 phase105 `12/2`、phase106 `0/7` 级联红；干净单跑 phase105 **14/0**、phase106 **15/0**，
   全量表中两套均绿。**PASS=0/FAIL=0 先查残留实例，别当回归。**
5. **phase95 断言两处修正（Stage 2，只改套件断言）**：① CDP 目标一出现就断言会撞 DOM 未解析
   ⇒ 新增 `waitWarnDom()` 轮询等 testid 出现；② `继续前往 …(不安全)` 在「高级」折叠区内，
   `innerText` 不返回隐藏子树 ⇒ 改断言 `cert-warning-proceed` 的 `textContent`。
6. **SKIP=3**：phase89 / phase95 / phase96 各 1，均为沙箱内 OS 级真按键断言，≠ 回归。

---

## 六、未 commit 状态说明

- 本链 Stage 1 产品码零改动；Stage 2 的 **10 文件写集全部仍在工作树，未 commit**；Stage 3 未改产品码；
  本 Stage 4 只写文档 + 台账，同样**不 commit**。
- `git commit` 属人工验收点（`docs/relay.json` → `human_checkpoints`），链内不做；**push / tag 同理**。
- 交接时 HEAD：`23a4f90`。工作树另有链前既有改动/未跟踪文件（见 §3「非本链」与
  `docs/relay.json` / `docs/relay/next-relay-prompt.txt` 等），接手时勿混入本次提交。

---

## 七、下一步

1. **人工提交**（人工验收点）：按精确文件清单提交 C8 写集 + 本轮文档，禁 `git add -A`。
2. **下一链候选**（`docs/relay/stage-3-c8-l1-diff.md` §5 已刷新）：
   - **C9 分离窗口 / 工具栏**：需先补窗口生命周期与数据同步取证；新窗口 + 新 IPC ⇒ 必跑全量。
   - **C2 剩余 4 条口径**：落点细条位置断言坐标换算 / 达笔 `deltaX` 跟随指针档 / `--group-preview-*`
     精确裁切与 `c{id}` 补偿 / 竖排整组档。
   - **C1 明文密码页 = 安全红线，不做；C10 = 无后端，不做。**
3. 下一链需**另立计划文档**并归档现台账；起链只能由用户在本项目会话内明确指令触发。

---

## 八、台账写回

- 经 `docs/relay/relay-ledger.ps1` 两段式：`-Action status` 取 sha → ASCII patch →
  `-DryRun` → `-Action commit -ExpectSha256`。
- patch 内容：`stage_done=4` + `set_status="done"` + `sessions_append=[本环 session]` +
  `notes_append` + `ledger_docs_append`；`current_stage` 保持 **4**（4 个 Stage 全 done，不虚推）。
- `next_session_id` 清空（终态不留死指针）；链内不做 git 提交。