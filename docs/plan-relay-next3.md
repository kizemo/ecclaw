# ecclaw 接力链计划（下一链 · 2026-11-28 起）· C3 单成员组拖成员 = 拖整组

> 承接：上一链（`docs/plan-relay-next2.md`，4 环）已于 2026-11-28 收官 `status=done`
> （stage1 取证 → stage2 第一百五十阶段「整组拖拽 + 标签顺序跨重启持久化」→ stage3 验证 → stage4 收尾）。
> 终版交接：`handoff-ecclaw-phase150-final-2026-11-28.md`；候选清单：`docs/relay/stage-3-l1-diff.md` §四。
> 基线：L1 = **run183 = 3076 PASS / 0 FAIL / 3 SKIP**（107 套）。
> 起链：先归档旧台账（`docs\relay\ledger-archive-2026-11-28-phase150chain.json`），
> 再由**人**执行
> `pwsh -NoProfile -File docs\relay\start-relay.ps1 -Target "C3 单成员组拖成员=拖整组" -MaxStages 4 -PlanDoc docs\plan-relay-next3.md`
> （`status=running` 只接受人起）。

## 目标确认（B33）

- 2026-11-28 用户在本项目会话内明确指令：「按『下一链候选』第 1 项（C3 单成员组拖成员=拖整组）先立项 `docs\plan-relay-next3.md` 再起链。」
- 目标句（**本链唯一目标**）：**在标签条上实现达笔同款「单成员组拖成员标签 = 拖整组」第二入口**（横排布局生效，垂直标签栏不生效），不改 IPC 契约。
- 验收判据可验证、范围单一、与计划/家规无矛盾 ⇒ **目标明确，起链前不再发问**。

## 候选铁证（达笔原文，本链 Stage 1 需重新复核，偏移量不可跨阶段沿用）

探针源（2026-11-17 快照）：`C:/Temp/ecclaw-verify/asar/dist/renderer/assets/mermaid-GHXKKRXX-BVo0TXde.js`
（达笔工作台真身在渲染层 chunk，不是 `browser-*`；chunk 名与业务无关）。

```js
function ul(k, I) { k.button !== 0 || !k.isPrimary || Mn(k, "group", I.id) }   // @1173648 分组徽标入口
```

- 标签体入口 `Mn(k, "tab", id)`；**横排布局下另有一条入口**：拖「某组成员标签」时，若该组只有 1 个成员
  （`!T && I.groupId != null && ($i.get(I.groupId) ?? 0) <= 1`）→ 也走 `Mn(k, "group", groupId)`，
  即**单成员组拖成员标签 = 拖整组**（达笔原文记录见 `docs/relay/stage-1-inventory.md` §2.1）。
- 整组挪位落点走 `Us()`：顶层槽位 after-anchor（`docs/relay/stage-3-l1-diff.md` §3.3）。
- ecclaw 现状：**只有徽标入口**（第一百五十阶段已实现 `groupDragRef` 通道），成员入口**未做**。

## 全局纪律（沿用上一链，未变）

1. **探针先行**：选题先在达笔 asar 快照取证，结论写进本链阶段文档；无铁证不开工。
2. **不跑真站套件**：phase3s / phase3q 全程不跑。
3. **回归分级**：L0 = 受影响族套件；L1 = 全量（**改了 IPC 契约就必须跑**）。契约未变 → 不跑 L1，沿用基线并在证据里写明理由。
4. **计数坑**：断言计数按套件输出的 PASS/FAIL/SKIP 三元组读；新增断言**并入已有相关套件**，不新建套件文件。
5. **禁 `git add -A` / `git add .`**：逐个点名 `git add <file>`；禁 push / tag / stash / checkout / reset / clean。
6. **删文件须逐个点名**，先复述影响清单等用户 yes。
7. **中间产物只落 `C:\Temp\`**（`C:/Temp/ecclaw-verify/`）。
8. **写文档/代码走 UTF-8 无 BOM + LF**（README.md / task.md / docs/*.md）；PS5.1 读 UTF-8 用 `[System.IO.File]::ReadAllText`。
9. **交接件**：里程碑完成即写 `handoff-<topic>-<date>.md`；接力 prompt **会话内直出、不落盘**（AGENTS.md「文档分工」）。
10. **台账**：只经 `docs/relay/relay-ledger.ps1` 两段式写回（CAS + 只追加），**严禁手改**。
11. **GPU/图形与 GUI 套件**：一律 `ECCLAW_SANDBOX=1` + 独立虚拟桌面（铁律 15），OS 级断言记 SKIP。
12. **本链产物命名**：`docs/relay/stage-<N>-c3-*.md`（stage-1-c3-inventory / stage-2-c3-implementation / stage-3-c3-l1-diff / stage-4-c3-closeout）——
    **勿覆盖上一链的** `stage-1-inventory.md` / `stage-2-implementation.md` / `stage-3-l1-diff.md`（已属上一链证据）。
13. **子会话落点**：子会话可能被 harness 放进 `.claude/worktrees/desktop-main-<sid>` →
    **所有写入 / 台账 / 锁 / 提交一律以主仓 `F:\soft\00selfmade\ecclaw` 绝对路径为准**，不在 worktree 里提交。
14. **禁止事项**：`git add -A`、push / tag / stash / checkout / reset / clean、新建套件文件、改产品让断言变绿、真站 phase3s/phase3q、改门禁阈值。

---

## Stage 1 · 取证复核与范围裁定（不写产品码）

**要复核的三份铁证（缺一不开工）**：

1. **达笔成员入口原文**：`!T && I.groupId != null && ($i.get(I.groupId) ?? 0) <= 1` → `Mn(k, "group", groupId)`
   —— 重新探针当前 asar 快照（chunk 名 / 字节长度 / 偏移量**当场重取**，不沿用上一链数值）。
2. **两个条件的精确含义**：
   - `T` 是否 = 垂直标签栏（`!T` = **仅横排布局**启用）；`I.groupId` 是否为「该标签所属组」；
   - `($i.get(groupId) ?? 0)` 是否为**组内成员数**（含被拖标签自己），`<= 1` ⇒ 该组**恰好 1 个成员**。
   （含义若与上述推断不符 → 裁定随之调整，并在文档里写明「达笔实际语义」。）
3. **ecclaw 现状复核**：`src/views/Workbench.tsx` 的 `onTabPointerDown`（标签指针入口）**无**该分支；
   `groupDragRef` 整组通道、`collectGroupSlots` / `resolveGroupSlotDrop` / `moveGroupInOrder` 已就位（可直接复用）。

**语义差异（必须写清，避免实现时踩错通道）**：

| 通道 | 触发 | 落点语义 | 标签归属是否变 |
|---|---|---|---|
| 第三通道（既有） | 拖**多成员**组的成员标签 | 入组 / 移出分组 / 同桶重排 | **会变** |
| 第四通道（既有·徽标） | 拖分组徽标 | 整组挪位（顶层槽位 after-anchor） | 不变 |
| **第四通道（新增·成员）** | 拖**单成员组**的成员标签（横排） | **整组挪位**（同徽标通道） | **不变**（仍留在原组） |

**交付**：`docs/relay/stage-1-c3-inventory.md`（铁证原文 + 偏移 + 字节数 + 三项裁定 + Stage 2 的确切范围与纯函数命名）。

**门禁**：产品码零改动；`pnpm typecheck` / `pnpm build` 退出 0；L1 不跑（沿用 run183 基线，理由写死）。

---

## Stage 2 · 实施（范围以 Stage 1 裁定为准）

**预期范围（以 Stage 1 为准）**：

- **纯函数**（`src/lib/tab-groups.ts`）：新增「某标签是否为单成员组成员」的判定函数（纯函数 → 可 node 秒级自测）；
- **渲染侧**（`src/views/Workbench.tsx`）：`onTabPointerDown` 加分支 —— 该标签属于某组 **且** 该组成员数 == 1 **且** 非垂直布局
  ⇒ 走**整组拖拽通道**（`groupDragRef`），**不设** `dragRef`（两条通道不得同时激活）；
  垂直标签栏（`vertical`）**不启用**该分支（对齐达笔 `!T`）；
- **不改 IPC 契约**：复用既有 `host.reorderTabs`（第一百五十阶段已就位）→ 契约不变 ⇒ 不触发全量 L1。

**写集**：`src/lib/tab-groups.ts` ／ `src/views/Workbench.tsx` ／ `tools/suites/phase95-e2e.cjs`
（新增断言**并入**该套件，不新建套件文件）。

**门禁**：`pnpm typecheck` 0 / `pnpm build` 0 / 新增纯函数自测 PASS / `phase95-e2e` 绿 /
受影响族（`phase96` / `phase97` / `phase98` / `phase81`）绿 / **契约未变 ⇒ 不跑全量 L1（理由写进证据）**。

---

## Stage 3 · 验证与门禁（契约复核 + 候选再评估）

- **契约扫描**：`git status --short -- electron src`（`electron/` 下零已跟踪改动 = 契约未变）；
- 复跑 typecheck / build / 纯函数自测 / 受影响族五套（读产物行，不认 `$LASTEXITCODE`）；
- **L1 决策**：契约未变 ⇒ 沿用 run183 = 3076/0/3 并写明理由；契约若变 ⇒ **必须跑全量 run184** 并与 run183 逐套对拍（零新红为硬判据）；
- **下一候选再评估**（给下一链的短清单）：
  - **C2** 拖拽「实时让位」预览（单标签逐格 translate + 整组 `--group-preview-*`）—— 已取证但成本高、断言难；
  - **C8** `browser-cert-warning-*.js`（证书警告）／**C9** `browser-detached-*.js` · `browser-toolbar-*.js` —— **needs evidence**，本轮未展开；
  - C1 达笔明文密码页 = 安全红线（不做）；C4–C7（分组面板 / 下载 / 历史 / 垂直标签栏）已对齐，不重做；C10 无后端，不做。

**交付**：`docs/relay/stage-3-c3-l1-diff.md`（门禁表 + L1 决策理由 + 候选清单）。

---

## Stage 4 · 收尾与交接

- 汇总证据 → `handoff-ecclaw-phase<NN>-final-<date>.md` → README §5.x + task.md 阶段节；
- 台账 `status=done`（只经 `docs/relay/relay-ledger.ps1`，两段式 CAS）；
- **current_stage 口径**：本链 4 个 Stage 全落在 `max_stages=4` 内 → 终态 `current_stage=5 > max_stages=4`。

---

## 人工验收点（命中即停链写 blocked，不自接力）

git push / tag / stash / checkout / reset --hard / clean；发布 / 部署 / 分发产物；
删除或覆盖用户数据；付费 / 配额 / 账号 / 权限；改用户级 hook / provider 配置；改门禁脚本阈值与白名单；
与其它会话的写集冲突。**例外（已裁决 2026-11-27）**：允许本机 `git add <精确文件>` + `git commit`（Conventional Commits，禁 `-A`）；推送仍属人工验收点。

## 停链条件

全部验收判据成立且门禁绿 → `status=done`；命中人工验收点 → `status=blocked`（写明缺什么）；
`current_stage > max_stages` 且 stages 全 done → `status=done`；同一验收连续两次失败 → `status=blocked`；
连续两阶段超出工具调用预算（单环 > 40 次）→ `status=blocked`。
