# Stage 4 · C10 收尾与交接 [1130-1048]

> 链：`relay-chain-20261130-104811` · link relay-04of04（终环）· 计划 `docs/plan-relay-next7.md`
> 目标：C10 分离窗生命周期与查找条（C9 遗留环：R6 分离窗页内查找可见反馈 + R2 主窗关闭随关分离窗 + R1 评估）
> 基线：run185b = 3116 PASS / 0 FAIL / 4 SKIP（107 套）

## 1. 结论摘要

1. **C10 四环全部收官**：stage 1 取证裁定（J1-J9，产品码零改动）→ stage 2 实施（6 文件）→ stage 3 全量 L1 门禁 → stage 4 收尾（本环）。
2. **R6 已闭环**：分离窗内新增在流查找条（Ctrl+F 开条、120ms 防抖、IME 保护、`n/m` 计数、`0/0` 染红、Esc 收条、Enter/Shift+Enter/Ctrl+G/Shift+G 键位族），复用既有 `host:find-*` IPC，**零 IPC 契约改动**。
3. **R2 已闭环（静态接线 + 动态环境 SKIP）**：主窗 `close` 时 `destroyDetachedOnMainClose()` 先销毁分离窗（绕过 merge 拦截），`before-quit` 兜底；进程干净退出需 OS 级 PID 观察，按 U4 口径记 SKIP-with-reason，不伪造证据。
4. **R1 本链不根除**：根除需把快照载荷扩到运行时 tabId→groupId 归属（契约改动，顶撞 J2），保留为下一链候选。
5. **门禁全绿**：typecheck RC=0 / build 成功 / 全量 L1 **run186 = 3148 PASS / 0 FAIL / 5 SKIP（107 套）**。
6. **台账**：本环经闸门写 `stage_done=4` + `bump_current_stage` + `set_status=done` + 清空 `next_session_id`，链终止，不起下一环。

## 2. 各环交付与证据

| 环 | 交付 | 关键结论 |
|---|---|---|
| stage 1 | `docs/relay/stage-1-inventory.md` | 达笔 popover 原文取证；ecclaw 现状核验证明 find IPC 已到分离窗，缺口仅在 UI；裁定 J1-J9；声明 stage 2 写集 |
| stage 2 | `docs/relay/stage-2-inventory.md` | 6 文件改动；查找条状态机 + stepFind 自愈移植；R2 主窗联关；typecheck/build 通过 |
| stage 3 | `docs/relay/stage-3-inventory.md` | 全量 L1 3148/0/5；对拍 run185b 唯一差异 phase95-e2e 471→503（+32 PASS 全为 C10 断言，+1 SKIP=R2 动态） |
| stage 4 | 本文件 | README §5.160 / task.md 第一百五十五阶段 / 台账 done / 终版 handoff |

## 3. 最终改动清单（工作树，未 commit —— git 属人工验收点）

- `src/browser-detached.html` — `#nav-bar` 与 `.wb-page` 之间插入 `#wb-find` 在流查找条（6 个 testid，缺省 hidden）。
- `src/browser-detached/browser-detached.css` — `.wb-find*` 样式族 + `[hidden]` 优先级 + `.is-empty` danger 染红。
- `src/browser-detached/main.ts` — 查找条状态机、120ms 防抖、IME guard、`onFindResult`/`onFindCommand`、stepFind 快路径+自愈、键位族、快照切页/模式收条。
- `electron/main/index.ts` — `destroyDetachedOnMainClose()` + 主窗 `close` 接线 + `before-quit` 兜底。
- `src/views/Workbench.tsx` — J5：`panelMode === 'detached'` 守卫 + 模式切换收主窗查找条。
- `tools/suites/phase95-e2e.cjs` — C10 静态 22 + 动态 R6 10 = 32 条断言（未新建套件）。

**零改动确认**：preload / shared types / browser-host / host-service 均未动；MCP 工具恒 27；零新增依赖。

## 4. 门禁证据（stage 3 实测，本环未重跑）

- `pnpm typecheck` RC=0；`pnpm build` 成功（`browser-detached.html` 3.99 kB / js 14.82 kB / css 8.28 kB）。
- `ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs` = **3148 / 0 / 5（107 套，rc=0）**。
- 对拍 run185b = 3116/0/4：**+32 PASS / +1 SKIP / 0 FAIL**；107 套中仅 phase95-e2e 变化，其余逐字一致。
- 环境纪律：跑前起 8897/8898 夹具；跑批期间无第二个 ecclaw 实例；日志 `C:/Temp/ecclaw-verify/gui-summary.txt`。

## 5. 未决项（显式保留）

- **U4 / R2 动态进程观察**：需 OS 级 PID 观察且会终止共享实例，永久 SKIP-with-reason；静态接线断言已覆盖主窗 close → destroy + before-quit。
- **R1 瞬时掉组**：非缺陷，登记为下一链候选（快照扩运行时归属）。

## 6. 下一链候选

1. **R1 根除**：把 `browser:panel-snapshot` 载荷扩到运行时 tabId→groupId 归属，消除导航写回窗口的瞬时掉组/闪烁；属同步范围调整，需先探针并跑全量 L1。
2. **C2 剩余 4 条口径**（第一百五十二阶段遗留）：落点细条坐标换算口径 / 达笔 `deltaX` 跟随指针档取证 / `--group-preview-*` 精确裁切值与 `c{id}` 补偿位移 / 竖排整组档。
3. 安全红线不变：明文密码页不做；已保存密码无后端不做。

## 7. 交接与状态

- 终版 handoff：`handoff-ecclaw-phase155-final-2026-11-30.md`（根目录，**不提交**，铁律 9）。
- 台账终态：`status=done`、`current_stage=5`、stages 1-4 全 done、`next_session_id` 已清空。
  `doctor` 对 `current_stage=5 > max_stages=4` 报 `beyond_stage_cap` / `stage_missing=5`（2 条）——
  按 `AGENTS.md` 铁律 11「`current_stage > max_stages` 是完成信号，不是故障」与 `relay.json`
  `stop_conditions` 判定为终态约定，非台账损坏；本环不为此改写台账（闸门也只允许 bump，不允许回退）。
- 本环写集自证：`docs/relay/stage-4-inventory.md`（本文件）· `README.md`（§5.160 + 导航行 + §8）· `task.md`（第一百五十五阶段）· `docs/relay.json`（仅经闸门）· 根目录 handoff（不提交）。
- 产品码本环零改动；无 git 写操作；无起环（终环）；锁已 renew 并收尾 release。