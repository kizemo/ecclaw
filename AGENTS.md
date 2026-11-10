# ecclaw · 项目级 Agent 铁律（唯一源）

> 本文件是 ecclaw 仓库稳定规则的唯一权威源，CLAUDE.md 通过 `@AGENTS.md` 引入。
> 全局个人红线（禁删文件、临时目录、额度纪律等）见 `~/.claude/CLAUDE.md`，此处不复述。
> 逐阶段证据与当前状态看 `task.md` 状态段 + 最新 `handoff-ecclaw-phase*-final-*.md`，本文件不记录易变状态。

## 项目是什么
- Electron 应用（electron-vite + TypeScript）：内嵌浏览器宿主 + 文档预览线 + MCP 工具桥。
- 文档预览核心文件：`electron/main/document-preview.ts`；输出为带标记纯文本块（如 `[单元格对齐]`、`[图片页]`）。
- 回归套件按轮递增命名 `runNN-*`（最新见 task.md 状态段）；每轮收尾块现编（`tsout-head` 惯例）。

## 每轮改码铁律
1. MCP 工具数恒 27，未获用户批准不得增减；无新增依赖。
2. 每轮只改一个产品文件（文档预览线即 `document-preview.ts`），不顺手重构。
3. 不跑真站套件 `phase3s` / `phase3q`（会操作真实淘宝/生意参谋登录态）。
4. `F:\soft` 下真实 Office/PDF 档一律只读（是探针语料，不是工作对象）。
5. 探针/自测/临时产物只写 `C:\Temp\ecclaw-verify\`；跑自测需 `export NODE_PATH="F:/soft/00selfmade/ecclaw/node_modules"`。
6. 改 `electron/main/*.ts` 后必须 `npx electron-vite build`，再用 `Start-Process` 脱离会话重启 Electron。
7. GUI 验证走 CDP，不用 computer-use（本应用截屏全黑）。
8. 禁 `git add -A` / `git add .`；只精确点名提交；Conventional Commits；收官提交序列 feat → docs → docs 回填 hash，不 amend。
9. `handoff-*.md` / `prompt-*.md` 不提交；历史遗留的已跟踪 prompt 修改（如 `prompt-ecclaw-phase59-next.md`）继续不提交（prompt 已不落盘，见「文档分工」）。
10. 无人值守跑批禁用 AskUserQuestion：选题自选，并在 README / task.md 状态段 / handoff-final 三处标注「用户未显式勾选」。

## 八步法（每阶段流程）
探针先行 → 选题 → 改码 → 自测 → build → 回归 → 文档收官（README §5.x + task.md 交付表与状态段）→ 提交。
- 选题前必跑 `node tools/axe-census.cjs F:/soft --json C:/Temp/ecclaw-verify/axe-census-NN.json`（结构元素频次普查），不要再手写一次性探针。
- 候选清单必然过期（已 19 次命中）：任何「未做/已做/无档」声明先落盘实测再执行。
- 禁止用几何启发式做版面判定（中文文档假阳性高）。

## 文档分工
- `README.md` §5.x：逐阶段交付记录与覆盖矩阵（CRLF，收尾脚本按 EOL 自适应）。
- `task.md`：任务台账 + 状态段（LF）。
- `handoff-*.md`：跨会话交接，多会话串行不覆盖；写路径索引，不复述全文。
- 接力 prompt：**不落盘**（用户 2026-11-10 定）—— 任务收尾时直接写在会话里给出，不再生成 `prompt-*-next.md` 文件；内容仍按 <30 行、只写指针（承接哪份 handoff + 本轮变化）的口径，具体内容以 handoff 为准。
  - 本条覆盖全局「两件套（handoff + prompt）」里的 prompt 部分：**handoff 仍必须落盘**，只有 prompt 改为会话内直出。
  - 仓库里既有的 `prompt-*.md` 是历史遗留，不提交、不再新增。

## 范围锁（防项目偏移）
- 开局指令若指向其他项目/目录（含用户转发的历史 prompt），先拒绝执行、核对归属，再行动。
- 收到过期 prompt（引用的 phase 已收官）：以 task.md 状态段与最新 final handoff 为准，并向用户点明偏移。
