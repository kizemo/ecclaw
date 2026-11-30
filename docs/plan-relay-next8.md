# 计划 · C11 标签页归属稳定性（A）+ 分组拖拽收口（B）

> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链由人在本项目会话内执行（命令见 §起链）。

## 目标确认（B33）

- 2026-11-30 用户在本项目会话内裁决（原文）：**「A、B都完成」**。
  - A = C10 遗留候选 R1：**瞬时掉组根除** —— 把 `browser:panel-snapshot` 载荷扩到运行时
    tabId→groupId 归属，消除切换/导航写回时标签短暂跳到别处的闪烁。
  - B = **C2 剩余 4 条口径**（第一百五十二阶段遗留）：①落点细条坐标换算口径；②达笔 `deltaX`
    跟随指针档取证；③`--group-preview-*` 精确裁切值与 `c{id}` 补偿位移；④竖排整组档。
- 确认后目标句：**C11 = 消除标签页瞬时掉组（快照补运行时归属）+ 补齐标签分组拖拽剩余 4 条口径；
  两条都验收后收尾。**
- 依据：`docs/relay/stage-4-inventory.md` §5–§6、`docs/relay/stage-1-c2-inventory.md`、
  `docs/reminder` 记忆 [[ecclaw_phase152_c2_giveway]] / [[ecclaw_phase150_tab_group_drag]]。

## 背景与基线

- 新 L1 基线 **run186 = 3148 PASS / 0 FAIL / 5 SKIP（107 套）**（C10 链，2026-11-30）。
- A 大概率触达 IPC 载荷/契约（快照字段扩展）⇒ **全量 L1 必跑**；B 若纯 UI/几何则并入既有套件。
- 红线不变：MCP 工具恒 27、零新增依赖、不碰明文密码页、不改写既有会话持久化语义。

## Stage 1 · 取证与范围裁定（产品码零改动）

- deliverable：`docs/relay/stage-1-inventory.md`。
- 必做：
  - **A 取证**：`hostPanelSnapshot` / `browser-host` 现有载荷字段、渲染侧 `tab-groups.ts` 与
    `Workbench` 的归属推导路径；复现「导航写回窗口」掉组时序；写死补齐字段与兼容策略
    （旧客户端缺字段时的回退），确认是否新增 IPC、是否需要全量 L1。
  - **B 取证**：达笔渲染层真身（`browser-group-panel-*.js` 等 chunk）中落点细条坐标、`deltaX`
    跟随指针档、`--group-preview-*` 裁切参数与 `c{id}` 补偿位移、竖排整组档；对拍 ecclaw 现值。
  - 写死裁定（至少）：①A 的载荷字段与归属口径；②A 是否新增/扩展 IPC 与全量 L1 判据；
    ③B 四条各自「做/不做」与实现口径；④并发/拖拽通道互斥不回归；⑤零新依赖、MCP 恒 27；
    ⑥会话持久化不回归；⑦声明 Stage 2 写集（逐文件）。
  - 本阶段产品码零改动。

## Stage 2 · 实施 A+B

- deliverable：`docs/relay/stage-2-inventory.md`。
- 验收：严格按 Stage 1 写集实施；掉组不再出现（静态+动态断言）；B 四条按裁定落地或写明不做理由；
  断言并入既有 `tools/suites/phase95-e2e.cjs` / `phase143` 相关套件（**不新建套件**）；
  `pnpm typecheck` 与 `pnpm build` 通过；MCP 恒 27、无新依赖。

## Stage 3 · 验证与门禁（全量 L1）

- deliverable：`docs/relay/stage-3-inventory.md`。
- 验收：先起夹具 8897/8898，跑批期间禁第二个 ecclaw 实例；全量 L1 至少一轮，对照 run186 = 3148/0/5；
  任何新增红必须归因（真 bug / 断言脆弱 / 多实例假红 / 缺夹具），不回退产品迁就旧断言；
  逐套差分与结论写入产物。

## Stage 4 · 收尾与交接

- deliverable：`docs/relay/stage-4-inventory.md`。
- 验收：更新 `README.md`（§5.161 + §8）、`task.md`（第一百五十六阶段）；台账经闸门置 `status=done`；
  写终版 handoff（根目录，**不提交**）与下一链候选；`handoff-*.md` / `prompt-*.md` 不入库。

## 起链（人执行，本文件确认后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "C11 标签页归属稳定性（A：瞬时掉组根除）+ 分组拖拽收口（B：C2 剩余 4 条口径）" -MaxStages 4 -PlanDoc docs/plan-relay-next8.md -Runtime cc-haha -StageTitles "1. stage 1 C11 取证与范围裁定（产品码零改动）; 2. stage 2 C11 实施 A+B; 3. stage 3 C11 验证与门禁（全量 L1）; 4. stage 4 C11 收尾与交接"
```

然后按装置起首环（bash 路径用正斜杠）：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File F:/soft/00selfmade/ecclaw/docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile F:/soft/00selfmade/ecclaw/docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock -Model auto
```

## 铁律提醒

- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；回写前重读 sha256；状态机只允许追加。
- 链上各环不做 git 写（commit / push / tag 是人工验收点）。
- 每环一个阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- 基线口径与环境纪律见 `AGENTS.md` 与 `handoff-ecclaw-phase155-final-2026-11-30.md`。