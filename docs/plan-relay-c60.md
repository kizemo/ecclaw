# plan · C60 链：达笔剩余能力取证普查（七项逐项先取证后定性，纯文档不改产品）

> 编制依据：`handoff-ecclaw-relay-c55-closeout-2026-12-19.md` §8 候选 B2（达笔剩余能力取证普查）+ `docs/relay/stage-1-c55-inventory.md` 的取证法 + 2026-12-20 盘上只读初查
> 上一链：C59（平台包体系扩面，4 环全 done；终态台账已归档为 `docs/relay/ledger-moved-2026-12-20-phase200c59chain.json`）
> 计划文编号：C60 · 链号待启动器分配 · max_stages **4**

---

## 1. 目标确认（B33）

- **用户明令（逐字）**：`C60 计划文与起链`（本项目会话内，2026-12-20）。
- **候选与环数裁决（如实记录）**：用户未逐字点名候选；按常驻授权（`feedback_delegate_decisions`）沿用 C56/C57/C58/C59 先例，激活会话代裁「C55 §8 候选 B2 达笔剩余能力取证普查」（C55 §8 的 B1 已由 C56 消费、B3 已由 C59 消费，B2 是唯一未消费候选），4 环。**非用户逐字裁决**。
- **起链前置已完成**：C59 终态台账已归档为 `docs/relay/ledger-moved-2026-12-20-phase200c59chain.json`（`docs/relay.json` 不存在）⇒ 活台账不存在 ⇒ 启动器可 bootstrap。`docs/relay/host-project.txt` **不存在** ⇒ 启动器**不传 `-ExpectedHostProject`**。当前交互会话 = `DeepSeek-Flash` ⇒ `docs/relay/relay-runtime.json` 的 spawn_command `-Model DeepSeek-Flash` 已一致，无需改。链锁 `LOCK_FREE`。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
TARGET_C60=在 ecclaw 内完成达笔剩余能力取证普查，先取证后下结论、链内只出文档不改产品：① 承 C55 环 1 取证法，对七项能力逐一在本仓库与只读达笔安装态/宿主快照中找一手证据——automation-scripts 引擎、密码库、内核-外壳通信协议、侧栏 OCR+表格运行时、DuckDB+dbqs、邮件、迁移框架；② 每项结论只允许四档定性（已有 / 部分 / 缺位 / 未核实）并逐条附 file:line 或路径+字节数/sha 证据，判「缺位」必须记录反证搜索关键词与零命中范围，禁止凭旧口径「ecclaw 为零」或记忆断言；③ 每项缺位/部分缺口给出最小补位轮廓与建议优先级，环 4 交叉抽查每项至少 1 条一手证据后产出七项汇总能力矩阵 docs/relay/c60-capability-survey.md；④ 零产品代码改动、链内零 git 写、零文件删除、达笔安装态只读不写、门禁四表旧断言全 PASS、全量 L1 口径不退化（套件/断言/SKIP 不退化、0 FAIL）、typecheck/build RC=0、宿主 MCP 工具数恒 27。
```

---

## 3. 背景与缺口

- C55 环 1 用「达笔安装态 + 宿主主进程快照 + 本仓库源码」三源一手取证，证伪过旧口径「ecclaw 平台包协议为零」。C55 §8 登记候选 B2：把其余七项能力按同一取证法逐项核实，先取证再下结论。
- 七项能力（来自 C55 closeout §8）：① automation-scripts 引擎 · ② 密码库 · ③ 内核-外壳通信协议 · ④ 侧栏 OCR+表格运行时 · ⑤ DuckDB+dbqs · ⑥ 邮件 · ⑦ 迁移框架。
- 已知达笔取证源（C55 环 1 一手读取记录，见 `docs/relay/stage-1-c55-inventory.md` §1.1）：
  - 包安装态 `C:/Users/Duanyi/AppData/Roaming/com.dabiai.desktop/platform-packages/`
  - 达笔 3.0.28 宿主主进程快照 `C:/Temp/dabi-3028/new-main.js`（4,333,589 B；目录另有 `app.asar` 43,903,546 B 等）
  - 业务包 `D:/Program Files/dabi/resources/taobao-launch-package/<ver>-<sha>/`
- 本链价值：把「达笔有而 ecclaw 没有」的剩余能力清单钉成有证据的矩阵，为后续补位链提供事实底账；纯只读取证、零产品改动，风险最低。

---

## 4. 判据 Y1–Y4（逐环可验证）

> 全链统一取证口径（同 C55 环 1）：**已验证** = 本环一手跑出的证据（带路径/行号/字节数/sha）；**推断** = 由证据合理外推；**未验证** = 本环无证据、不作断言。能力定性四档：**已有 / 部分 / 缺位 / 未核实**。每条「缺位」必须写出搜索关键词/路径与零命中记录；每条「已有/部分」必须给出最窄入口（file:line）与实现规模。禁止凭记忆或旧口径下结论。达笔侧只读、不得写入或改动安装态。

### Y1（环 1 · 取证三项：automation-scripts 引擎 · 密码库 · 邮件，零产品改动）
- 对 ①automation-scripts 引擎 ②密码库 ③邮件 逐项取证：ecclaw 侧现状（源码/docs + 反证搜索记录）、达笔侧对应实现（本机安装态/宿主快照/业务包，只读；若无线索写明已搜范围并标「未核实」）、四档定性、缺口与最小补位轮廓、建议优先级。
- 交付物 `docs/relay/stage-1-c60-inventory.md`；零产品代码改动；临时产物只写 `C:\Temp\ecclaw-verify\`。

### Y2（环 2 · 取证两项：内核-外壳通信协议 · 迁移框架，零产品改动）
- 对「内核-外壳通信协议」「迁移框架」逐项按统一口径取证并定性，附证据与最小补位轮廓。
- 交付物 `docs/relay/stage-2-c60-inventory.md`；零产品代码改动；临时产物只写 `C:\Temp\ecclaw-verify\`。

### Y3（环 3 · 取证两项：侧栏 OCR+表格运行时 · DuckDB+dbqs，零产品改动）
- 对「侧栏 OCR+表格运行时」「DuckDB+dbqs」逐项按统一口径取证并定性，附证据与最小补位轮廓。
- 交付物 `docs/relay/stage-3-c60-inventory.md`；零产品代码改动；临时产物只写 `C:\Temp\ecclaw-verify\`。

### Y4（环 4 · 交叉复核、汇总与收尾，零产品改动）
- 交叉复核：对七项结论逐项抽查至少 1 条一手证据（核对 file:line 存在、口径与环 1–3 台账一致；不一致处标出并订正），七项全部有定性且无「凭旧口径断言」。
- 产出汇总能力矩阵 `docs/relay/c60-capability-survey.md`：七项 × 定性 × 一手证据（路径:行号/字节数/sha）× 缺口 × 最小补位轮廓 × 建议优先级 + 已核实/未核实清单。
- 验证零产品改动：门禁四表旧断言全 PASS（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）；装置族 fixture-guard / run-gui-suites-selftest / regress-diff 登记；全量 L1 套件/断言/SKIP 口径不退化（基线 112 套 / 3509 PASS / 0 FAIL / 5 SKIP，断言总数 3514）；`pnpm typecheck` RC=0 · `pnpm build` RC=0；宿主 MCP 工具数恒 27。
- 链尾取样：inflight-check 全 none · 8897/8898/9233 等 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
- 交付物 `docs/relay/stage-4-c60-inventory.md` + `docs/relay/c60-capability-survey.md`；**零 git 写** · **零文件删除** · 零产品代码改动 · 达笔安装态字节未动 · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。

---

## 5. 写集（各环只允许写自己的）

| 环 | 可写 | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c60-inventory.md` · `C:\Temp\ecclaw-verify\*` 探针 | 任何产品代码 · 任意达笔安装态文件 |
| 2 | `docs/relay/stage-2-c60-inventory.md` · `C:\Temp\ecclaw-verify\*` 探针 | 任何产品代码 · 任意达笔安装态文件 |
| 3 | `docs/relay/stage-3-c60-inventory.md` · `C:\Temp\ecclaw-verify\*` 探针 | 任何产品代码 · 任意达笔安装态文件 |
| 4 | `docs/relay/stage-4-c60-inventory.md` · `docs/relay/c60-capability-survey.md` · `C:\Temp\ecclaw-verify\*` 探针 · 台账 patch（经闸门） | 一切产品代码（取证链零产品改动）· 任意达笔安装态文件 |

**全局红线**：宿主 MCP 工具数**恒 27** · 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 已否决方案 A，不提交不删不再评估）· 不删用户数据 · 达笔安装态/宿主快照只读、一个字节都不写 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c50..c59-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）· 禁 `git add -A` / `git add .` · 禁新增依赖 · 不杀无关进程 · 链自有产物一律用链专属名 `stage-N-c60-inventory.md` / `c60-capability-survey.md`。

---

## 6. 环境与基线

- 分支 `main`，HEAD `b3a202e`；工作区 tracked 干净；历史 untracked 遗留（`docs/plan-relay-c52/53/54.md` · `docs/relay/c52-*.json` 等 · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` 等）⇒ **链内不要碰**。
- L1 基线（2026-12-20 额度桩改造后实测，见 `docs/relay/c46-gate-baseline.md` §十）：**112 套 · 3509 PASS · 0 FAIL · 5 SKIP**（断言总数 3514；原 10 条 `aliyun-maas/qwen3.8-max` 额度型红已由本地桩 LLM 转为 PASS）。
- 门禁基线：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` · fixture-guard 66/0 · run-gui-suites-selftest 219/0 · regress-diff 185/0 · typecheck/build RC=0 · MCP 27。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器自带夹具子进程回收；门禁四表与全量 L1 **不可并发**。
- 模型：当前交互会话 = `DeepSeek-Flash` ⇒ `relay-runtime.json` spawn_command `-Model DeepSeek-Flash` 已一致。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → ~20 s 后 `/delete`）⇒ 链树脱离桌面会话。
