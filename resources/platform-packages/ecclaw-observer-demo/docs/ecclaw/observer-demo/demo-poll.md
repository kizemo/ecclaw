# ecclaw 观察器示例包 · demo-poll 页（site knowledge doc）

> 本文件是平台技能包 `ecclaw-observer-demo` 的**包内站点知识文档**：agent 命中本地示例站点
> 并被挂载本包后，这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/ecclaw/observer-demo/demo-poll.md`）。

## 页面识别

- 典型 URL：`http://127.0.0.1:<port>/demo`（也可为 `http://localhost:<port>/demo`）
- 页面类型：`demo`（包内 page id = `builtin:ecclaw-observer-demo-poll`）
- 站点匹配：`127.0.0.1` / `localhost`（`matchPriority` 缺省按 0）

## 页面结构（读 DOM 时的落点）

| 元素 | 说明 |
|---|---|
| `/demo` 页面 | 与 `demo` 页共用同一夹具 URL；按包内 page id 区分观察器语义 |
| 定时触发通道 | 宿主按 `intervalMs` 定时调用 `observe(context)` |

## 本包在该页面可执行的动作

本页 `manifest.pages[]` 不单独声明 `actions`；包级能力表已由 `demo` 页声明 `ecclaw-observer-demo.observe.echo`（三段合规）。
包内 `runtime.cjs`（pages 形态）提供的观察器定义：

| 能力 id / 通道 | 作用 | 备注 |
|---|---|---|
| `observations()` → `ecclaw-demo-poll` | 返回 `mode: poll` 观察器定义：`intervalMs: 800`、`runImmediately: true`、`lifecycle: page` | 宿主定时触发 |
| `observe(context)` | 返回 `{ mode, observationId, url, title }` | 无事件时字段为 `null`，不编数据 |

## 坑（踩过的别再踩）

1. **poll 模式无 `context.event`** —— 读的是页面状态（`url` / `title`），不要等网络事件。
2. **`intervalMs: 800` 是包内固定值** —— 不要在文档/agent 侧假设可调；调节属 runtime 形态变更。
3. **与 `demo` 页共用 URL** —— 区分靠 page id / 观察器 id（`ecclaw-demo-poll`），不要按 URL 判页。
4. **包级能力表来自 `demo` 页的 `actions` 声明** —— 本页无独立动作，id 与声明规则同 `demo` 页说明。
