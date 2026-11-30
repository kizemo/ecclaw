# 计划 · C10 分离窗生命周期与查找条（C9 遗留环）

> 起链口令（由人在本项目会话内执行）：
> `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "C10 分离窗生命周期与查找条（C9 遗留环：R6 分离窗页内查找可见反馈 + R2 主窗关闭随关分离窗 + R1 评估）" -MaxStages 4 -PlanDoc docs\plan-relay-next7.md -StageTitles "1. stage 1 C10 取证与范围裁定（产品码零改动）; 2. stage 2 C10 实施查找条与主窗联关; 3. stage 3 C10 验证与门禁（全量 L1）; 4. stage 4 C10 收尾与交接"`
> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。

## 目标确认（B33）

- 2026-11-30 用户在本项目会话内裁决（AskUserQuestion 原文）：
  - 下一链 = **「候选 A（推荐）」**（C9 遗留环：R6 分离窗页内查找条 + R2 主窗关闭后分离窗处置，顺带评估 R1）。
  - R2 语义 = **「随主窗一起关闭（推荐）」**（主窗关闭即销毁分离窗与宿主，进程干净退出；标签页会话照常持久化）。
- 确认后目标句：**C10 = C9 遗留环：给分离窗补页内查找的可见反馈（R6），并让主窗关闭时分离窗随主窗一起关闭（R2）；R1 瞬时掉组评估是否本链根除。**

## 背景与依据

- 来源：`docs/relay/stage-3-c9-l1-diff.md` §10 遗留（R6 / R2）、`docs/relay/stage-4-c9-closeout.md`「下一链候选」。
- 基线：**run185b = 3116 PASS / 0 FAIL / 4 SKIP（107 套）**（前基线 run184f 3070/0/3）。
- C9 已交付：面板级分离窗、换父不重载、主进程单点广播、`host:set-viewport` 分槽、3 条 `browser:cmd:*`。

## Stage 1 · 取证与范围裁定（产品码零改动）

- deliverable：`docs/relay/stage-1-c10-inventory.md`。
- 必做：
  - 达笔分离窗**查找条**原文（渲染层 chunk / 主进程；DOM 结构、快捷键、Esc、命中计数与无结果态文案、与工具栏关系）。
  - ecclaw 现状现场核：phase112 `findInPage` 主窗实现（IPC `host:find-in-page` / `host:find-result`）、分离窗渲染入口 `src/browser-detached/main.ts`、preload 面、`browser:panel-snapshot` 载荷、主进程窗口 `close` / `closed` / `before-quit` 生命周期、会话持久化路径。
  - 写死裁定（数量不限，至少覆盖）：① 查找条形态（分离窗内 overlay/工具栏，不新建独立窗口）；② **复用既有 `host:find-in-page` IPC，不新增 IPC、不改契约**（若确需新增则本阶段判定全量 L1 必跑并在裁定写明）；③ R2 = 主窗 `close` 时**先关分离窗再退出**（同一 webContents 换父回主窗与否须裁定），不阻塞主窗退出；④ 窗口事件与广播不回归（8 条推送仍广播）；⑤ R1 评估结论（本链做 / 留候选，给出理由）；⑥ 会话持久化与登录态不丢；⑦ MCP 工具恒 27、零新增依赖。
  - 声明 Stage 2 写集（新建 / 改动，逐文件）；产品码本阶段零改动。

## Stage 2 · 实施查找条与主窗联关

- deliverable：`docs/relay/stage-2-c10-implementation.md`。
- 验收：严格按 Stage 1 裁定的写集实施；分离窗查找条有可见反馈（输入、命中计数 `n/m`、无结果文案、Esc 关闭）；主窗关闭时分离窗随主窗一起关闭且进程干净退出；标签页/分组/会话持久化不回归；`pnpm typecheck` 与 `pnpm build` 通过；C10 断言并入既有 `tools/suites/phase95-e2e.cjs`（不新建套件）；MCP 恒 27、无新依赖；当场核 Stage 1 的未决项（U1…Un）并落产物。

## Stage 3 · 验证与门禁（全量 L1）

- deliverable：`docs/relay/stage-3-c10-l1-diff.md`。
- 验收：先起夹具 8897/8898，跑批期间禁第二个 ecclaw 实例；全量 L1 至少一轮，对照基线 run185b = 3116/0/4；任何新增红必须归因（真 bug / 断言脆弱 / 多实例假红 / 缺夹具），不回退产品迁就旧断言；结论与逐条归因写入产物。若 Stage 1 判定无需全量，则至少跑受影响族并在产物写明判据。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-c10-closeout.md`。
- 验收：更新 `README.md`（§5.x 交付流水 + §8 状态）、`task.md`；`docs/relay.json` 经闸门置 `status=done`；写终版 handoff（根目录，**不提交**）与下一链候选；`handoff-*.md` / `prompt-*.md` 不入库。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 基线口径与环境纪律见 `AGENTS.md` 与 `handoff-ecclaw-phase154-final-2026-11-30.md`。