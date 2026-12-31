# .minimax/ · MCode 项目级配置

> 本目录是 **MiniMax Code 官方约定的项目级落点**：`<项目根>/.minimax/hooks.json`（见 MCode 官方文档「用户与项目 Hook」）。
> 用户级 Hook 在 `{{DATA_DIR}}/hooks.json`；**云端会话（Web / App）不加载这两处**。
> 本仓的**项目说明（agents.md 标准结构）在仓根 `AGENTS.md`**，不在本目录。

## contents

| 文件 | 作用 |
|---|---|
| `hooks.json` | 项目级 Hook：`PreToolUse`（matcher = `bash`）→ 调用 `tools/guard-git-usage.cjs` |
| `../tools/guard-git-usage.cjs` | 护栏实现：命中禁用的 git 写法即 `exit 2` 阻止本次工具调用 |
| `../tools/guard-git-usage-selftest.cjs` | 护栏自测（并入 `pnpm test`）：37 个用例，逐条喂参核对退出码 |

## 启用方式（**默认不生效，必须手动开**）

1. 桌面端：**设置 → 钩子 → 项目** → 选中本项目（`ecclaw`）→ 打开开关。
   （设置页的「全局」页签管的是用户级 `{{DATA_DIR}}/hooks.json`，**不显示本目录里的项目级 hook**。）
2. 打开后从**下一轮对话/下一轮**开始生效（当前轮不生效）。
3. 改了 hook 的事件 / matcher / command / 超时后，开关会自动关闭，需重新打开。

## 护栏规则（与仓根 `AGENTS.md` 铁律 8、全局红线一致）

| 命中写法 | 判定 |
|---|---|
| `git add -A` / `git add --all` / `git add .` / `git add ./` | **阻止** —— 只允许逐文件点名 `git add -- <path>` |
| `git add '*'`（通配 pathspec，交给 git 展开 = 批量暂存） | **阻止** |
| `git commit -a` / `git commit --all` / `git commit -am` | **阻止** |
| `git reset --hard` | **阻止** —— 需用户点名具体文件清单并二次确认 |
| `git clean -f` / `git clean -fd` / `git clean -xdf` | **阻止** |
| `git checkout -- <path>` | **阻止** —— 需用户点名具体文件清单并二次确认 |
| `git restore <path>` / `git restore`（丢弃工作树改动） | **阻止**（`git restore --staged` 只动索引，放行） |
| `git switch --discard-changes` / `git switch -f` | **阻止** |

阻止时退出码为 `2`，stderr 文案作为阻止原因回给 Agent；其余命令一律放行（退出码 `0`）。

### 绕过写法（E124 收尾后补丁，2026-12-31 已补）

| 曾经的绕过 | 现状 |
|---|---|
| `git -C <dir> add -A`、`git --git-dir=… add --all` | **已拦** —— 跳过 git 全局选项后再判子命令 |
| `git commit -am "msg"`（合并短参） | **已拦** |
| `git add '*'`（通配 pathspec） | **已拦** |
| `git restore <path>`（等价 `checkout --`） | **已拦** |
| `git switch --discard-changes` / `-f` | **已拦** |
| `sh -c "git add -A"`（引号内会被执行） | **已拦** —— 引号内容按「是否会被执行」区分 |
| `git commit -m "记录 git add -A 的规则"`（引号内是数据） | **放行** —— 不误伤 |

## 边界

- 本 hook **只读**：不删文件、不改工作树、不起进程。
- 它拦的是**写法**，不是意图：`git add -- docs/a.md`（点名）放行。
- 官方限制：单个 hook 文件最多 64 个可执行 handler、256 KiB；`timeout` 取值 1~10 秒（默认 5）。
- 本仓另有 Claude Code 侧的个人红线 `~/.claude/CLAUDE.md`（禁删文件、临时目录、额度纪律等）——**两处并存，MCode 侧以本目录为准，Claude Code 侧以 `~/.claude/` 为准**。
