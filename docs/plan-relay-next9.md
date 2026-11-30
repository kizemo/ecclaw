# 计划 · C12 分离窗剩余对齐项

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）。

## 目标确认（B33）

- 2026-11-30 用户在本项目会话内完成 B33 单轮确认（激活会话内选择题，一轮为限），裁决：
  **「C12 下一链目标选哪个候选？= 候选乙 · 分离窗剩余对齐项」**。
  - 候选甲（B③ 组容器渲染 + 1:1 预览裁切）= 达笔 `--group-preview-*` 真实裁切值需要「组容器」渲染模型，
    ecclaw 当前平铺渲染 ⇒ 属**渲染模型改造**，工作量大、风险高 ⇒ **本链不做**，留作后续链候选。
  - 候选乙 = **分离窗剩余对齐项**：对拍达笔分离窗窗口控件清单，补齐 ecclaw 分离窗自身窗口控件缺口。
  - 注：C11 收尾文档（`stage-4-inventory.md` §7 第 2 条）里「R6 分离窗查找条无可见反馈」是**措辞陈旧** ——
    页内查找条已于 C10 交付（`d176516`），**不是**本链缺口。
- 确认后目标句：**C12 = 分离窗剩余对齐项：对拍达笔分离窗窗口控件清单，补齐 ecclaw 分离窗自身窗口控件缺口；逐项验收后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §7、`handoff-ecclaw-c12-bootstrap-2026-11-30.md` §二/§三、
  `handoff-ecclaw-phase156-final-2026-11-30.md` §四。
- 确认后无其它目标歧义 ⇒ 直接进 Stage 1；链上各环禁止提问、禁止改计划内容，中途新歧义写 `blocked`。

## 背景与基线

- 新 L1 基线 **run188 = 3175 PASS / 0 FAIL / 4 SKIP（107 套）**（C11 链，2026-11-30）。
- C11 已收官并 push（`656f945` + 台账归档 `0e0281c`）；`docs/relay.json` 已归档不存在 ⇒ 本链由启动器 bootstrap。
- 分离窗现状源码：`src/browser-detached/main.ts`（610 行）+ `src/browser-detached/browser-detached.css`（299 行）
  + `src/browser-detached.html`；分离窗无自身 React 状态，归属靠快照对拍（C11 已加运行时 `tabGroupOf` 优先）。
- 红线不变：MCP 工具恒 27、零新增依赖、不碰明文密码页、不改写既有会话持久化语义
  （`browserTabGroups` / `browserTabOrder` / `host-session.json` / `host-history.json` / `host-downloads.json` /
  `host-clear-data-prefs.json` 语义零改动）。

## Stage 1 · 取证与范围裁定（产品码零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - **达笔侧取证**：达笔分离窗（弹出独立浏览器窗）的**自身窗口控件全集** —— 逐项给原文位置
    （原文在 `C:\Temp\ecclaw-verify\asar\`，`asar-tool.cjs` 解包后**扫渲染层 chunk**，不只看主进程）。
    至少覆盖：窗口按钮/标题栏、标签条、地址栏与导航键（前/后/刷新/停）、收藏/书签、菜单、
    查找、分组徽标与分组面板、下载/历史入口、竖排或收起等。
  - **ecclaw 侧盘点**：`src/browser-detached/main.ts` / `browser-detached.css` / `browser-detached.html`
    当前已有哪些控件、行为口径是什么、缺哪些，逐条给 file:line。
  - **差量表 + 裁定**：逐条写死「做 / 不做 + 理由 + 实现口径 + 断言落点」；
    断言**并入既有相关套件**（`tools/suites/phase95-e2e.cjs` 及其分离窗段），**不新建套件**。
  - 写死裁定（至少）：①达笔分离窗控件清单与 ecclaw 差量表；②每条做/不做与理由；③**Stage 2 写集（逐文件）**；
    ④是否新增/扩展 IPC 契约 ⇒ 是否必须全量 L1；⑤零新依赖 + MCP 恒 27；⑥会话持久化不回归；
    ⑦拖拽/分组通道互斥（`dragRef` / `groupDragRef`）与分离窗归属（运行时 `tabGroupOf` 优先）不回归。
  - **本阶段产品码零改动**。

## Stage 2 · 实施

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：严格按 Stage 1 写集实施；每条「做」的控件落地且**行为可验证**（静态 DOM 断言 + 关键交互断言）；
  达笔对拍口径写入产物；断言并入既有套件（不新建套件）；`pnpm typecheck` 与 `pnpm build` 通过；
  MCP 恒 27、零新依赖；不动明文密码页；会话持久化语义零改动。

## Stage 3 · 验证与门禁（全量 L1）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：先起夹具 8897/8898；跑批期间禁第二个 ecclaw 实例；全量 L1 至少一轮，对照
  **run188 = 3175/0/4**；任何新增红必须归因（真 bug / 断言脆弱 / 多实例假红 / 缺夹具），
  **不回退产品迁就旧断言**；逐套差分与结论写入产物（`node tools/regress-diff.cjs`）。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（新阶段小节 + §8 当前状态）、`task.md`（新阶段）；台账经
  `docs/relay/relay-ledger.ps1` 闸门置 `status=done`；写终版 handoff（仓根，**不提交**）与下一链候选；
  `handoff-*.md` / `prompt-*.md` 不入库；未执行的 git 写操作留给人工验收点。

## 起链（人执行，本文件确认后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C12 = 分离窗剩余对齐项：对拍达笔分离窗窗口控件清单，补齐 ecclaw 分离窗自身窗口控件缺口；逐项验收后收尾。" -MaxStages 4 -PlanDoc docs/plan-relay-next9.md -Runtime cc-haha -StageTitles "1. stage 1 C12 取证与范围裁定（产品码零改动）; 2. stage 2 C12 实施; 3. stage 3 C12 验证与门禁（全量 L1）; 4. stage 4 C12 收尾与交接"
```

然后按装置起首环（bash 路径一律正斜杠，隐藏窗口避免控制台弹窗打扰用户）：

```
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File','F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1','-Runtime','cc-haha','-PromptFile','F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt','-WorkspaceDir','F:/soft/00selfmade/ecclaw','-Execute','-AdoptLock','-Model','auto' -WindowStyle Hidden -Wait"
```

判活看 `docs/relay/relay-lock.ps1 -Action status` 的 holder 是否为新 session id；
原始输出落 `docs/relay/relay-spawn-output/<session_id>.txt`。

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）；**禁 `git add -A`**。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台。
- 基线口径与环境纪律见 `AGENTS.md`、`handoff-ecclaw-phase156-final-2026-11-30.md`。
