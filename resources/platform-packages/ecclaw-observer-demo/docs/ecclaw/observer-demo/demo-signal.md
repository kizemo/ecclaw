# ecclaw 观察器示例包 · demo-signal 页（site knowledge doc）

> 本文件是平台技能包 `ecclaw-observer-demo` 的**包内站点知识文档**：agent 命中本地示例站点
> 并被挂载本包后，这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/ecclaw/observer-demo/demo-signal.md`）。

## 页面识别

- 典型 URL：`http://127.0.0.1:<port>/demo`（也可为 `http://localhost:<port>/demo`）
- 页面类型：`demo`（包内 page id = `builtin:ecclaw-observer-demo-signal`）
- 站点匹配：`127.0.0.1` / `localhost`（`matchPriority` 缺省按 0）

## 页面结构（读 DOM 时的落点）

| 元素 | 说明 |
|---|---|
| `/demo` 页面 | 与 `demo` / `demo-poll` 共用同一夹具 URL；按 page id 区分 |
| `window.__ecclawDemoSignal` | 安装脚本注入的计数器；每次 `console.info` 自增 |
| console 信号前缀 | `ecclaw-demo-signal:`（宿主按 `signalPrefix` 捕获） |

## 本包在该页面可执行的动作

本页 `manifest.pages[]` 不单独声明 `actions`；包级能力表已由 `demo` 页声明 `ecclaw-observer-demo.observe.echo`（三段合规）。
包内 `runtime.cjs`（pages 形态）提供的观察器定义：

| 能力 id / 通道 | 作用 | 备注 |
|---|---|---|
| `observations()` → `ecclaw-demo-signal` | 返回 `mode: dom-signal` 观察器定义：`signalPrefix: 'ecclaw-demo-signal:'`、`installScript` / `stopScript`、`lifecycle: page` | 页面内脚本通过 console 消息上报 |
| `observe(context)` | 返回 `{ mode, message, observationId }` | 无事件时字段为 `null`，不编数据 |

## 坑（踩过的别再踩）

1. **信号来自 console 消息不是网络响应** —— 只看 `message`，不要找 `request` / `response`。
2. **`installScript` 写的是全局计数器** —— 页面导航后需重新安装（`lifecycle: page`）。
3. **`stopScript` 只删全局变量** —— 不保证清掉已发出的 console 历史消息。
4. **与 `demo` / `demo-poll` 共用 URL** —— 区分靠 page id / 观察器 id（`ecclaw-demo-signal`）。
5. **包级能力表来自 `demo` 页的 `actions` 声明** —— 本页无独立动作，id 与声明规则同 `demo` 页说明。
