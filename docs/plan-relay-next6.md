# ecclaw 接力链计划（下一链 · 2026-11-30 起）· C9 分离窗口 / 工具栏

> 承接：上一链 `docs\plan-relay-next5.md`（C8 证书警告插页，4 环）已于 2026-11-29 收官 `status=done`；
> 2026-11-30 已发布首个初版 v0.1.0（GitHub Release），本链起于发布之后。
> 终版交接：`handoff-ecclaw-release-v010-2026-11-29.md`（勿覆盖）；
> 候选清单：`docs\relay\stage-3-c8-l1-diff.md` §5（C9 分离窗口 / 工具栏；C2 剩余 4 条口径；C1 安全红线不做、C10 无后端不做）。
> 基线：L1 = **run184f = 3070 PASS / 0 FAIL / 3 SKIP（107 套）**（C8 链权威轮，零新红）。
> 起链：先归档旧台账（`Move docs\relay.json → docs\relay\ledger-archive-2026-11-30-phase153c8chain.json`），
> 再执行
> `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "C9 分离窗口 / 工具栏（窗口生命周期与数据同步口径补齐）" -MaxStages 4 -PlanDoc docs\plan-relay-next6.md -StageTitles "1. stage 1 C9 取证与范围裁定（产品码零改动）; 2. stage 2 C9 实施分离窗口与工具栏; 3. stage 3 C9 验证与门禁（全量 L1 run185）; 4. stage 4 C9 收尾与交接"`
> （`status=running` 只接受人起；运行时 = `cc-haha`，起环用
> `docs\relay\relay-spawn.ps1 -Runtime cc-haha -PromptFile docs\relay\next-relay-prompt.txt -WorkspaceDir F:\soft\00selfmade\ecclaw -Execute -AdoptLock`；绝不调用 `CreateSession`。）

## 目标确认（B33）

- 2026-11-30 用户在本项目会话内指令原文：「请判断当前阶段，是否已经适合发布release安装版本？如已经适合发布初版，
  请commit，并推送到github，完善readme文档，详细介绍软件的功能、价值、使用方法。然后继续推进任务。」
  → 追加确认：「请继续任务」。发布动作已全部完成（Release v0.1.0 已发），「继续推进任务」即指向下一链。
- 目标句（**本链唯一目标**）：推进 **C9 分离窗口 / 工具栏** 这条线 —— 先把「窗口生命周期」与「跨窗口数据同步」
  两块口径**取证补齐并写死**，再按写死的口径实施；**新窗口 + 新 IPC ⇒ 全量 L1 必跑**（run185，与 run184f 逐套对拍）。
- 目标明确（做什么已定：分离窗口 / 工具栏这一族），具体口径（分离窗口的形态与触发、跨窗口状态同步的范围与时机、
  工具栏落点与命令集合、与既有工作台视图的边界）**由 Stage 1 取证裁定后写死** ⇒ **起链前不再发问**。

## 候选铁证（达笔原文；Stage 1 须当场重取，偏移 / 字节数不可跨阶段沿用）

- 候选与缺口清单：**`docs\relay\stage-3-c8-l1-diff.md` §5**（Stage 1 读它，逐条给「原文 + 偏移/字节 + 结论」）。
- 探针源（2026-11-17 快照）：`C:\Temp\ecclaw-verify\asar\`。
  **达笔 UI 真身常在渲染层 chunk**（`mermaid-*.js` / `browser-ctx-menu-*.js` 之类），不是 `dist-electron`；
  扫 dist-electron 找不到不等于不存在（见 phase114 / phase120 的教训）。
- ecclaw 侧现状：Stage 1 现场核（grep 窗口 / 工具栏相关 IPC、preload 暴露面、渲染层视图），**不预设结论**。

## Stage 1 · 取证与范围裁定（产品码零改动）

1. 重取达笔分离窗口 / 工具栏的原文（渲染层 chunk + 主进程），逐条记「原文 + 偏移/字节 + 结论」。
2. 核 ecclaw 现状：现有窗口创建路径、`BrowserWindow` 实例数、IPC 命名空间、工具栏/命令面现状、跨窗口状态来源。
3. 写死四件事：分离窗口形态与触发条件 / 跨窗口数据同步范围与时机 / 工具栏落点与命令集合 / 与既有工作台视图的边界。
4. 明确本链**是否触及新 IPC**（触则全量 L1 必跑）与**是否需要契约变更**（触则补 `electron/shared/types.ts` 与白名单）。
5. 产物：`docs\relay\stage-1-c9-evidence.md`；若裁定「本链不做实施」，直接写 `blocked` 并给理由。

## Stage 2 · 实施（写集仅限本阶段声明范围）

- 只改 Stage 1 写死的范围内文件；**不越界**；
- 若新增 IPC：同步改 `electron/shared/types.ts` + preload 白名单 + 渲染侧，且**MCP 工具数恒 27 不变**；
- 不新增运行时依赖；不改 MCP 工具面。

## Stage 3 · 验证与门禁（全量 L1 run185）

- 跑全量 L1（**新窗口 + 新 IPC ⇒ 必跑全量**），基线 run184f = 3070 PASS / 0 FAIL / 3 SKIP；
- 逐套对拍，任何新增红必须归因（真 bug / 断言脆弱 / 多实例假红），**不回退产品去迁就旧断言**；
- 结论写入 `docs\relay\stage-3-c9-l1-diff.md`。

## Stage 4 · 收尾与交接

- 更新 `README.md`（§5.x 交付流水 + §8 状态）、`task.md`、`docs\relay.json`（`status=done`）；
- 写终版 handoff（`handoff-ecclaw-phase<next>-final-<date>.md`）与下一链候选；
- `handoff-*.md` / `prompt-*.md` **不提交**（铁律 9）。

## 铁律提醒

- 禁 `git add -A`；禁 GUI 抢前台验收（铁律 15，GUI 验证走 CDP）；禁改 MCP 工具数；禁新增依赖；
- 临时产物写 `C:\Temp\`；`dist/` 已在 .gitignore；
- 人工验收点（commit / push / tag / 发版 / 删改用户数据）⇒ 写 `status=blocked` 并停下等人。
