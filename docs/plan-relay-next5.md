# ecclaw 接力链计划（下一链 · 2026-11-29 起）· C8 证书警告插页

> 承接：上一链 `docs/plan-relay-next4.md`（C2 拖拽实时让位预览，4 环）已于 2026-11-29 收官 `status=done`。
> 终版交接：`handoff-ecclaw-phase152-final-2026-11-29.md`；候选清单：`docs/relay/stage-3-c2-l1-diff.md` §六
> （§6.1 C8 的 5 条证据缺口 / §6.2 短清单：C8 → C9）。
> 基线：L1 = **run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）**。本链改 `electron/` ⇒ 全量 L1 必跑 **run184** 并逐套对拍。
> 起链：先归档旧台账（`Move docs\relay.json → docs\relay\ledger-archive-2026-11-29-phase152chain.json`，已完成），
> 再执行
> `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "C8 证书警告插页（达笔同款 certificate-error 内部页）" -MaxStages 4 -PlanDoc docs\plan-relay-next5.md -StageTitles "1. stage 1 C8 取证补齐与范围裁定（产品码零改动）; 2. stage 2 C8 实施证书警告插页; 3. stage 3 C8 验证与门禁（全量 L1 run184）; 4. stage 4 C8 收尾与交接"`
> （`status=running` 只接受人起；运行时 = `cc-haha`，起环用
> `docs\relay\relay-spawn.ps1 -Runtime cc-haha -PromptFile docs\relay\next-relay-prompt.txt -WorkspaceDir F:\soft\00selfmade\ecclaw -Execute -AdoptLock`；绝不调用 `CreateSession`。）

## 目标确认（B33）

- 2026-11-29 用户在本项目会话内指令原文：「承接 `handoff-ecclaw-phase152-final-2026-11-29.md`，先归档
  `docs\relay.json` → `docs\relay\ledger-archive-2026-11-29-phase152chain.json`，再写 `docs\plan-relay-next5.md`
  并起链；起链前不要发问，具体口径由 Stage 1 取证裁定后写死。」
- 目标句（**本链唯一目标**）：实现达笔同款「证书警告页」——浏览器宿主在 `certificate-error` 失败时显示自绘内部页
  （错误码中文文案 + `NET::<code>` + 「返回安全连接」/「继续前往（不安全）」），把「继续前往」落成**按 host 的例外允许**
  并重载原 URL；**默认 fail-closed**，未经用户显式动作不得绕过证书校验。
- 目标明确（做什么已定），具体口径（例外存续范围、`code` 原始取值、内部页承载、与原生插页的叠加关系、
  `webContents → 面板`映射）**由 Stage 1 取证裁定后写死** ⇒ **起链前不再发问**。

## 候选铁证（达笔原文；Stage 1 须当场重取，偏移 / 字节数不可跨阶段沿用）

探针源（2026-11-17 快照）：`C:\Temp\ecclaw-verify\asar\`。

- 渲染层 `dist/renderer/assets/browser-cert-warning-CWEeSF6X.js`（**4,340 B**）：6 条 `ERR_CERT_*` 中文文案
  （`AUTHORITY_INVALID` / `COMMON_NAME_INVALID` / `DATE_INVALID` / `REVOKED` / `WEAK_SIGNATURE_ALGORITHM` / `INVALID`）、
  标题「您的连接不是私密连接」、展示 `NET::${code || "ERR_CERT_INVALID"}`、按钮「返回安全连接」/「高级」→「继续前往（不安全）」。
- 主进程 `dist-electron/electron/main.js`：`app.on("certificate-error", …)` → `hostOf(certUrl)` +
  `decideCertError({isThirdPartyTab, host, isAllowed})` → `callback(true/false)`；`CertExceptionStore`（**纯内存** host 白名单
  `allowed:Set` / `allow` / `isAllowed` / `clear`）；`showCertInterstitial` → `wc.loadURL(certWarningUrl(...))`；
  `proceedCert` → `certExceptions.allow(host)` + 重载原 URL + `dropCertWarningHistoryEntries`；
  `goBackCert` → `loadNewTabPage`；`isThirdPartyTab(wc)=host.ownsWebContents(wc)`。
- IPC：`browser-cert:proceed` / `browser-cert:goBack`（preload 侧 `window.__certWarning={proceed,goBack}`）。
- **ecclaw 缺口**：`grep -rni "cert" src/ electron/` = **0 命中** ⇒ 无 `certificate-error` 处理、无例外白名单、无自绘警告页。

---

## Stage 1 · 取证补齐与范围裁定（不写产品码）

必须补齐 `docs/relay/stage-3-c2-l1-diff.md` §6.1 的 5 条证据，逐条给「原文 + 偏移/字节 + 结论」：

1. **`webContents → 面板`归属映射的 ecclaw 等价物**（达笔 `browserRegistry.resolve(wc)` + `host.ownsWebContents(wc)`；
   ecclaw 是自建标签视图模型）。
2. **`code` 查询参数的原始取值**（Electron 原始错误码？`NET::ERR_CERT_*` 全串？）。须抄主进程 `showCertInterstitial` 调用点原文。
3. **例外白名单的存续范围**（达笔纯内存、无持久化）——ecclaw 照抄会话级还是落盘，必须裁定。
4. **自绘页与原生插页的叠加关系**（达笔 `callback(false)` 不拦截 + 另有 `showCertInterstitial` 路径：并行还是二选一）。
5. **内部页承载方式**（达笔独立 HTML + 独立 preload + `--oc-cert-warning-base`；ecclaw 走 React 内部页 ⇒ 落点重设计，不是移植）。
6. **契约清单**：新增 IPC 的通道名 / 参数 / 返回 / preload 暴露面；以及 Stage 2 的**逐文件写集**（全部将改文件列全）。

**安全裁定（硬约束，Stage 1 不得推翻）**：默认 fail-closed；不得全局关闭证书校验；放行只能按 host、且必须由用户
在自绘页显式点击「继续前往」触发；例外默认仅内存（除非 Stage 1 有达笔原文铁证支持落盘）。

**门禁**：产品码零改动；`pnpm typecheck` 0；`pnpm build` 0；L1 不跑（沿用 run183，理由写死）。
**交付**：`docs/relay/stage-1-c8-inventory.md`（**勿覆盖**历史 `stage-1-inventory.md` / `stage-*-c2-*.md`）。

---

## Stage 2 · 实施（范围以 Stage 1 裁定为准）

**预期范围（以 Stage 1 为准）**：

- **主进程**（`electron/main/`）：`certificate-error` 判定；`CertExceptionStore`（默认会话级纯内存）；
  `showCertInterstitial` / `proceedCert` / `goBackCert`；失败 URL 历史整形。
- **渲染层内部页**（`src/`）：错误码文案映射、`NET::<code>` 展示、两个按钮；默认 fail-closed；
  内部页 base 的注册方式按 Stage 1 裁定。
- **IPC**：2 条（`browser-cert:proceed` / `browser-cert:goBack`）+ preload 桥；形状以 Stage 1 清单为准。
- **测试**：断言**并入**既有 `tools/suites/phase95-e2e.cjs`（**不新建套件文件**）；证书 fixture 须可控、可离线
  （本地自签 HTTPS 或等价源，方案由 Stage 1 定；**禁止**把 `.pem`/`.key` 入库）。
- **不新增无关通道**；除上述 2 条外契约不变。

**写集**：`electron/main/**` ／ `electron/preload/**` ／ `electron/shared/**`（仅必要时）／ `src/**`（内部页）／
`tools/suites/phase95-e2e.cjs`。逐文件清单由 Stage 1 写死；超出清单 = 停链。

**门禁**：`pnpm typecheck` 0 / `pnpm build` 0 / 受影响族 L0 绿（`phase95` / `phase96` / `phase98` / `phase81`；
`phase97` 先跑 CLI 探针判定是否环境缺口）/ 纯函数自测（如有）。全量 L1 在 Stage 3。

---

## Stage 3 · 验证与门禁（契约已变 ⇒ 全量 L1 run184）

- **契约扫描**：`git status --short -- electron` 有**已跟踪**改动 ⇒ 契约变更成立（这不是可选结论）。
- 复跑 typecheck / build / 纯函数自测 / 受影响族五套（读产物行，不认 `$LASTEXITCODE`）。
- **全量 L1**：先起 8897/8898 mock、确认无同名 runner、清理残留 `--remote-debugging-port=9238` 实例，再
  `ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs` ⇒ **run184**；与 run183 **逐套对拍**，**零新红为硬判据**。
  已知红须独立判定：`phase97` = 内核 agent-db 环境缺口（先跑 CLI 探针）；`phase81` = 11.5 MiB PDF 冷缓存计时抖动
  （同套件后段同预算断言为绿；**不得改等待/阈值**）。
- **下一候选再评估**：C9 分离窗口 / 工具栏（先补生命周期与数据同步取证）、C2 剩余 4 条口径；
  C1 明文密码页 = 安全红线（不做）、C10 无后端（不做）、C4–C7 已对齐（不重做）。
- **交付**：`docs/relay/stage-3-c8-l1-diff.md`。

---

## Stage 4 · 收尾与交接

- 汇总证据 → `handoff-ecclaw-phase153-final-<date>.md` → `README.md` §5.158 + `task.md` 阶段节（第一百五十三阶段）；
- 台账 `status=done`（只经 `docs/relay/relay-ledger.ps1` 两段式 CAS）；`current_stage` 口径：4 个 Stage 全在
  `max_stages=4` 内 → 终态 `current_stage=5 > max_stages=4`。
- push / tag 属人工验收点，链内不做。

---

## 全局纪律（沿用上一链，未变）

1. **探针先行**：选题先在达笔 asar 快照取证，结论写进本链阶段文档；无铁证不开工。
2. **不跑真站套件**：`phase3s` / `phase3q` 全程不跑。
3. **回归分级**：L0 = 受影响族套件；L1 = 全量（**本链改了 IPC 契约 ⇒ Stage 3 必须跑全量 run184**）。
4. **计数坑**：断言计数按套件输出 PASS/FAIL/SKIP 三元组读；新增断言**并入已有相关套件**，不新建套件文件。
5. **禁 `git add -A` / `git add .`**：逐个点名 `git add <file>`；禁 push / tag / stash / checkout / reset / clean。
6. **删文件须逐个点名**，先复述影响清单等用户 yes。
7. **中间产物只落 `C:\Temp\`**（`C:/Temp/ecclaw-verify/`）。
8. **写文档/代码走 UTF-8 无 BOM + LF**；PS5.1 读 UTF-8 用 `[System.IO.File]::ReadAllText`。
9. **交接件**：里程碑完成即写 `handoff-<topic>-<date>.md`；接力 prompt **会话内直出、不落盘**。
10. **台账**：只经 `docs/relay/relay-ledger.ps1` 两段式写回（CAS + 只追加），**严禁手改**；
    `append_stage` 只能声明 `pending`，阶段由自己的 `stage_done` 关闭。
11. **GPU/图形与 GUI 套件**：一律 `ECCLAW_SANDBOX=1` + 独立虚拟桌面（铁律 15），OS 级断言记 SKIP（≠ 回归）。
12. **本链产物命名**：`docs/relay/stage-<N>-c8-*.md`（`stage-1-c8-inventory` / `stage-2-c8-implementation` /
    `stage-3-c8-l1-diff` / `stage-4-c8-closeout`）。启动器 prompt 里 `RELAY_ARTIFACT` 的默认
    `stage-<N>-inventory.md` 是模板占位，**本链一律以本计划为准，禁止覆盖任何历史 `stage-*-inventory.md`**。
13. **子会话落点**：所有写入 / 台账 / 锁 / 提交一律以主仓 `F:\soft\00selfmade\ecclaw` 绝对路径为准，不在 worktree 里提交。
14. **禁止事项**：`git add -A`、push / tag / stash / checkout / reset / clean、新建套件文件、改产品让断言变绿、
    真站 phase3s/phase3q、改门禁阈值。
15. **派发口径**：运行时 `cc-haha` 只能用 `relay-spawn.ps1 -Runtime cc-haha ... -Execute -AdoptLock` 起下一环；
    **绝不调用 `CreateSession`**（只在主会话存在、恒为 `state=review`、等人确认）。
16. **证书安全红线**：不得全局 `disableCertificateVerification` / 忽略所有证书错误；例外按 host、仅内存、
    且必须用户显式动作；默认 fail-closed。
17. **L1 不可跳过**：本链动了 `electron/`，Stage 3 必须以 run184 与 run183 逐套对拍，零新红；不得以「只加了两条 IPC」为由跳过。

## 人工验收点（命中即停链写 blocked，不自接力）

git push / tag / stash / checkout / reset --hard / clean；发布 / 部署 / 分发产物；删除或覆盖用户数据；
付费 / 配额 / 账号 / 权限；改用户级 hook / provider 配置；改门禁脚本阈值与白名单；与其它会话的写集冲突。
**例外（已裁决 2026-11-27）**：允许本机 `git add <精确文件>` + `git commit`（Conventional Commits，禁 `-A`）；
推送仍属人工验收点。

## 停链条件

全部验收判据成立且门禁绿 → `status=done`；命中人工验收点 → `status=blocked`（写明缺什么）；
`current_stage > max_stages` 且 stages 全 done → `status=done`；同一验收连续两次失败 → `status=blocked`；
连续两阶段超出工具调用预算（单环 > 40 次）→ `status=blocked`。