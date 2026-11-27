# handoff · ecclaw 第一百四十四阶段（2026-11-27）

> 阶段：**第一百四十四阶段** —— 工作台「标签分组」**跨重启持久化**（对齐达笔 `tab.groupId` 序列化）
> 接力链：**stage 2**（新链 stage1=phase143 拖拽入组 → 本环 phase144 → stage3=L1 对拍 run181 + 拖拽排序候选 → stage4 收尾）

## 一、基线与环境

- 仓库：`F:\soft\00selfmade\ecclaw`（主仓；本会话在 worktree 内作业，**改动落在主仓**）。
- 基线 commit：`744d26f`（docs(relay): 新链起于 stage2）。
- L1 基线：**run180 = 3002 PASS / 4 FAIL / 3 SKIP**（本轮未改 IPC 契约 → 未跑全量）。
- 阶段三实测基线：`phase95-e2e` **334 PASS / 0 FAIL / 1 SKIP**（进入本轮前）。
- 台账：`docs/relay.json`（`status=running`、`current_stage=2`、`max_stages=4`），
  写回只经 `docs\relay\relay-ledger.ps1`（status → patch 文件 → DryRun → commit）。

## 二、本轮交付（改动清单）

| 文件 | 改动 |
|---|---|
| `src/lib/tab-groups.ts` | 追加持久化纯函数：`tabGroupKey` / `serializeGroupState` / `parseGroupState` / `groupEntryId` / `restoreGroupAssignment` / `mergeGroupState` / `groupStateSignature`；`mergeGroupState` 签名升级为 `(live, disk, deletedGroupIds, removedKeys)` |
| `src/views/Workbench.tsx` | 持久化块：`TAB_GROUPS_KEY = 'browserTabGroups'`；`groupStateRef` / `groupUsedRef` / `groupsRef` / `tabGroupOfRef` / `tabsRef` / `groupsLoaded`；读回 → 按派生键还原 → 指纹比对后写回；`groupRemovedRef`（显式移出）/ `groupDeletedRef`（删组 / 关组 / 取消分组） |
| `tools/suites/phase95-e2e.cjs` | 第一百四十四阶段断言段（**并入已有套件，未新建套件文件**）：Part A = 写回 settings 的 6 条；Part B = 隔离实例跨重启 10 条 + 收尾还原原值 |
| `docs/relay/stage-2-group-persist.md` | 本阶段记录 |
| `README.md` / `task.md` | §5.150 + 状态段 + 第一百四十四阶段节 |

**键口径**：`partition + '\0' + url`（**不能用 tabId**：主进程 tabSeq 顺延分配、重启后重排）。
**落盘**：settings 顶层扁平键 `browserTabGroups`（`ecclaw-settings.json`）→ **零 IPC 契约改动**
（`electron/shared/types.ts` / preload / `main/index.ts` 全不动 → 不触发全量 L1）。

## 三、达笔铁证

- 主进程 asar `dist-electron/electron/browser/session/serialization/utility.js` 序列化 `tab.groupId`
  → **分组归属随会话跨重启恢复**（phase143 探针定位，本轮实施）。
- 达笔把 `groupId` 挂在 tab 序列化体上；ecclaw 用派生键旁路（tabId 跨重启不稳定）。

## 四、口径坑（本轮真机取证）

1. **`mergeGroupState` 的判据不能用「键在当前标签里」**：启动时归属**还没还原**，
   那样会在还原前把盘上状态抹平 → 改用「运行时已有同键归属」+ 显式
   `deletedGroupIds` / `removedKeys` 两个集合（`src/lib/tab-groups.ts` 注释已写死）。
2. **settings 是浅合并 → 键删不掉**：套件收尾只能把 `browserTabGroups` **原样写回原值**
   （原本没有则写回 `null`），不能"删键"。
3. **跨重启验证必须用隔离 profile**：`tools/lib/launch-sandbox-instance.cjs`
   （独立 user-data-dir + 独立 CDP 端口 9244）；重启时**必须用同一个 user-data-dir**
   （换目录 = 丢会话 = 假红）。参考 `tools/suites/phase105-e2e.cjs` 的跨重启打法。
4. **`tabId` 跨重启重排**：跨重启断言要比**派生键与分组 id**，不能比 tabId。
5. **用户显式移出分组 / 删除分组必须显式记账**：否则盘上旧条目被当"标签还没回来"保留
   → 重启后分组又回来（与用户操作矛盾）。

## 五、有意偏差

- 达笔：`tab.groupId` 挂在 tab 序列化体；ecclaw：settings 顶层扁平键 + 派生键旁路。
- 达笔的拖拽**排序 / 整组拖动 / 组内插入位置**本轮仍不做（留 stage 3 候选）。

## 六、门禁（证据）

- `pnpm typecheck` → rc=0；`pnpm build` → rc=0。
- 持久化纯函数自测 **26 PASS / 0 FAIL**（`C:/Temp/ecclaw-verify/tg144-selftest.cjs`）。
- `phase95-e2e` **350 PASS / 0 FAIL / 1 SKIP**（基线 334/0/1 → **+16**）；
  跨重启实测：`g1 → g1`（分组 id 一致）、组内标签恢复 `in-group`、徽标计数 = 1、
  派生键含 `\u0000`（实测 `persist:ecclaw-host\u0000http://127.0.0.1:50532/a`）。
- 受影响族 `phase96 phase97 phase98 phase99 phase100 phase105 phase106`
  **187 PASS / 0 FAIL / 2 SKIP**（与 stage 1 同值 → 无回归）。
- 未改 IPC 契约 → **不触发全量 L1**（沿用 run180 3002/4/3）。

## 七、下一步必交付（下一环 = stage 3）

1. **L1 全量对拍 run181**：本轮未改契约，但 stage 3 必须与基线 **3002 PASS / 4 FAIL / 3 SKIP**
   对拍（已知长期红：phase89 19/1、phase3r 29/2、phase4s 37/1 —— 先核是否仍是断言过期）。
2. **拖拽排序候选**（达笔渲染层 `gs()` / `sT(e)` 同族）：排序 / 整组拖动 / 组内插入位置。
3. 台账：stage 3 → `stage_done`，仍只经 `relay-ledger.ps1` 两段式写回。

## 八、避坑（下一环直接照抄）

- 跑批器**同一台机器只允许一个**（`C:/Temp/ecclaw-verify/gui-runner.lock`，并发会互杀 REAL 实例 → 整族假红）。
- 端口占用：用户实例 9223 / 跑批器 REAL 9238 / 隔离共享 9231；自选端口务必避开（stage 2 用 9244）。
- 沙箱实例用 `launchSandboxInstance`（虚拟桌面，不抢前台；铁律 15）。
- GUI 断言走 CDP，**不要用 computer-use**（Electron 截屏全黑）。
- 断言写死位置/文案易过期 → **只改断言不回退产品**。
- `git add` 逐个点名，**禁 `git add -A`**；禁 push / tag / stash / reset / clean。
- 文档写回用 `.NET ReadAllText/WriteAllText`（UTF-8 无 BOM）；README/task.md/docs = **LF**，
  `tools/suites/phase95-e2e.cjs` = **CRLF**。
- 必读顺序（本环交付物）：
  `docs/relay/stage-2-group-persist.md` → `src/lib/tab-groups.ts`（持久化段 + 坑注释）
  → `src/views/Workbench.tsx`（持久化块）→ `tools/suites/phase95-e2e.cjs`（末尾新增段）。
