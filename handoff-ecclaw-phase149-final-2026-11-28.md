# handoff — ecclaw 接力链 Stage 3 收尾与交接（2026-11-28）· 第一百四十九阶段

> 本文件是**接力入口**，只给索引与判读口径，不复述代码/文档全文。
> 上一份 handoff：`F:\soft\00selfmade\ecclaw\handoff-ecclaw-stage2-assert-refresh-2026-11-27.md`（Stage 2，勿覆盖）。

---

## 一、一句话现状

接力链（`docs/plan-relay-next.md`，3 环）**收官**：Stage 1 phase148 标签拖拽排序 → Stage 2 断言刷新轮
（run183 清掉 4 条长期红）→ **Stage 3 本环 收尾与交接**。
台账 `docs/relay.json` 终态 `status=done`、`current_stage=4`、`stages` 1–3 全 `done`、`all_done=true`。
**下一轮是「新链」**（`status=running` 只接受人起）→ 立项文档已备好：`docs/plan-relay-next2.md`。

---

## 二、本轮交付（纯收尾轮 · 产品码零改动）

| 项 | 内容 |
|---|---|
| 阶段证据 | `docs/relay/stage-3-closeout.md`（三阶段证据表 + 台账收官 + 链路偏离 + 下一链立项） |
| 终版交接 | 本文件 `handoff-ecclaw-phase149-final-2026-11-28.md` |
| 下一链立项 | `docs/plan-relay-next2.md`（4 环：取证 → 实施 → 验证 → 收尾） |
| README | §5.154（第一百四十九阶段 · 接力 Stage 3） |
| task.md | 新增阶段节「第一百四十九阶段（2026-11-28 · 接力 Stage 3）」 |
| 台账 | `docs/relay.json` 经 `relay-ledger.ps1` 两段式提交（段 A 登记 stage 3 / 段 B `stage_done=3` + `bump` + `set_status=done`） |

**产品码 `src/**`、`electron/**` 零改动**；零新增依赖；未新建套件文件；未跑真站套件 phase3s / phase3q。

---

## 三、改动清单

**已提交**
- `docs/relay/stage-3-closeout.md`（新建）
- `docs/plan-relay-next2.md`（新建）
- `handoff-ecclaw-phase149-final-2026-11-28.md`（新建）
- `README.md`（§5.154）
- `task.md`（阶段节）
- `docs/relay.json`（台账终态）

**未提交（勿提交）**
- `docs/relay/p-s3a.json`、`docs/relay/p-s3b.json` —— 台账 patch 中间态（ASCII）
- `prompt-ecclaw-phase59-next.md`（历史遗留改动）· 仓内既有 `prompt-*.md`（历史遗留，**不再新增、不提交**）
- 其它历史 untracked 文件与本轮无关

---

## 四、验证证据

| 项 | 结果 | 位置 |
|---|---|---|
| `pnpm typecheck` | **退出 0** | `C:/Temp/ecclaw-verify/stage3-gates.log`（`TYPECHECK_OK`） |
| `pnpm build` | **退出 0** | 同上（`BUILD_OK` / `GATES_EXIT=0`） |
| 全量 L1 | 本轮**未重跑**（产品码零改动）→ 采纳 **run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）** | `C:/Temp/ecclaw-verify/run183-full.log` |
| 台账 CAS | 段 A / 段 B 各取一次 sha，两次 `LEDGER_COMMITED` | 闸门回显 |

> 复跑 L1 前先起 8897/8898 mock（`ecclaw_phase122_downloads_page` 铁律），并保持 `ECCLAW_SANDBOX=1`。

---

## 五、台账终态与口径（**必读，别改**）

- `status=done`、`current_stage=4`、`max_stages=4`、`stages` 1–3 全 `done`。
- **`current_stage` 口径**：计划文档只有 3 个 Stage，`max_stages=4` 是启动器取值；
  终态判据取停链条件**第 1 条**（验收全闭 + 门禁绿），
  **不为凑「`current_stage > max_stages`」而虚推阶段号**（AGENTS.md §11：不得自行加长 `max_stages`）。
- **`blocked_on` 保留 2 条历史条目**（台账只许追加 ⇒ 删不掉）：两条**事实上都已闭环**
  （stage 2 已执行完毕；stage 3 由定时任务派发 = 人工放行）。闭环结论写在 `notes` 与
  `docs/relay/stage-3-closeout.md` §四。
- **`status=running` 是人类专属**：闸门 `relay-ledger.ps1` 会判死（`status_running_is_human_only`），
  **agent 不得伪造**。本链 Stage 1/2/3 全程 `status` 停在 `blocked`/`done`，未伪造过。

---

## 六、下一步必交付（下一链 = `docs/plan-relay-next2.md`，4 环）

1. **人工前置**：先 `Move-Item docs\relay.json docs\relay\ledger-archive-2026-11-28-phase148chain.json`
   （**移走，不是复制** —— `start-relay.ps1` 只在台账文件不存在时才 bootstrap），
   再 `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "工作台标签排序线收官" -MaxStages 4 -PlanDoc docs\plan-relay-next2.md`。
2. **Stage 1 = 取证与候选裁定**（产品码零改动）三份铁证：
   ① 达笔**整组拖拽的 UI 面**（`Us()` 调用点 + 分组徽标 pointer handler —— **真身在渲染层 chunk，chunk 名与业务无关，须全量扫**）；
   ② 达笔 panel session 是否持久化 tab **顺序**（ecclaw 现状：顺序只活在主进程内存、不跨重启）；
   ③ **拖拽插入线**的绘制实现与几何口径。
3. **Stage 2 = 实施**（范围由 Stage 1 裁定；默认预案 = 整组拖拽 UI 接已就位的 `moveGroupInOrder`，
   落点作为**第四条独立通道**，不得复用「入组/排序」三条）。
4. **Stage 3 = 验证**：改 IPC 契约 ⇒ **必须跑全量 L1 run184** 并与 **run183 = 3076/0/3** 对拍（零新红为硬判据）。
5. **Stage 4 = 收尾交接**。

**已被证伪、不再探的候选**：达笔书签导出 / 书签复制链接 / 达笔 `other` 根 UI 入口 / 达笔明文密码页（安全红线）。

---

## 七、避坑清单

- **台账只能经** `docs\relay\relay-ledger.ps1`：status 取 sha → ASCII patch → `-DryRun` → `-Action commit -ExpectSha256`。
  **禁手改 relay.json**（append-only + CAS，裸写会被下一环判死 `exit=3`）。
- **`stage_done` 与 `append_stage` 不能同一段提交**：闸门先查 `stage_done` 再追加 stage ⇒ 新阶段必须**两段**。
- **锁**：`docs\relay\relay-lock.ps1`（acquire / renew / adopt / release），原子 CreateNew；同一时刻只允许一个 in_progress stage。
- **禁**：`git add -A`、push / tag（人工验收点）、新建套件文件、改产品码让断言变绿、真站套件 phase3s / phase3q。
- **GUI 回归**：`ECCLAW_SANDBOX=1` + 独立虚拟桌面；OS 级按键/窗口断言在沙箱下只能记 SKIP（不是回归）。
- **PS5.1 读 UTF-8** 用 `[IO.File]::ReadAllText(path)`；`.ps1` 无 BOM 会被按 GBK 读吞 LF。
- **子会话可能被放进** `F:\soft\00selfmade\ecclaw\.claude\worktrees\...`，所有写入必须落主仓。
- **接力 prompt 不落盘**（AGENTS.md「文档分工」）：会话内直出，仓内既有 `prompt-*.md` 不提交、不再新增。

---

## 八、环境基线

- 工作区：`F:\soft\00selfmade\ecclaw`（git 分支 `main`）
- 平台：Windows 11 Pro 26300，bash（Unix 语法）
- 当前 L1 基线：**run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）**
- 临时产物目录：`C:\Temp\ecclaw-verify\`

---

## 九、必读顺序（绝对路径）

1. `F:\soft\00selfmade\ecclaw\docs\relay.json`（台账终态）
2. `F:\soft\00selfmade\ecclaw\docs\AGENT-RELAY.md`（通用协议）
3. `F:\soft\00selfmade\ecclaw\docs\RELAY-ADAPTATION.md`（本项目裁决）
4. `F:\soft\00selfmade\ecclaw\docs\plan-relay-next2.md`（**下一链计划**）
5. `F:\soft\00selfmade\ecclaw\docs\relay\stage-3-closeout.md`（本轮）
6. `F:\soft\00selfmade\ecclaw\docs\relay\stage-2-assert-refresh.md`（上一环）
7. `F:\soft\00selfmade\ecclaw\docs\relay\stage-1-tab-drag-sort.md`（上一环）
8. `F:\soft\00selfmade\ecclaw\AGENTS.md`（项目铁律唯一源）
