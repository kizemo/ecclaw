# ecclaw 观察器示例包 · demo 页（site knowledge doc）

> 本文件是平台技能包 `ecclaw-observer-demo` 的**包内站点知识文档**：agent 命中本地示例站点
> 并被挂载本包后，这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/ecclaw/observer-demo/demo.md`）。

## 页面识别

- 典型 URL：`http://127.0.0.1:<port>/demo`（也可为 `http://localhost:<port>/demo`）
- 页面类型：`demo`（包内 page id = `builtin:ecclaw-observer-demo`）
- 站点匹配：`127.0.0.1` / `localhost`（`matchPriority` 缺省按 0）

## 页面结构（读 DOM 时的落点）

| 元素 | 说明 |
|---|---|
| `/demo` 页面 | 本地夹具页；页面脚本会发出 `GET /api/demo/echo` 请求 |
| 网络请求 `/api/demo/echo` | 观察器模式 `network-response` 的捕获目标 |

## 本包在该页面可执行的动作

本包在 `demo` 页的 `manifest.pages[]` **已声明 `actions`**：`ecclaw-observer-demo.observe.echo`（点分三段，符合 `CAPABILITY_ID_RE`）。
包内 `runtime.cjs`（pages 形态）提供观察器契约与一个最小动作：

| 能力 id / 通道 | 作用 | 备注 |
|---|---|---|
| `observations()` → `ecclaw-demo-network` | 返回 `mode: network-response` 观察器定义（`urlIncludes: ['/api/demo/echo']`、`method: GET`、`captureBody: true`） | 宿主匹配响应后把事件作为 `context.event` 喂回 `observe(context)` |
| `extract(context)` | 只读提取 `{ url, title, tabId, pageIdentity }` | 证明同一页面也能走 extract 通道 |
| `observe(context)` | 消费网络事件，返回 `{ mode, url, method, status, base64Encoded, bodyText, observationId }` | 事件缺失时字段为 `null`，不编数据 |
| `ecclaw-observer-demo.observe.echo` | 最小动作：回显 `{ url, title, tabId, pageIdentity }` | 已声明进 manifest（`builtin:ecclaw-observer-demo` 页 `actions`） |

## 坑（踩过的别再踩）

1. **能力 id 是点分三段形态** —— `ecclaw-observer-demo.observe.echo`（命名空间 `ecclaw-observer-demo` · 域 `observe` · 动作 `echo`），
   匹配 `CAPABILITY_ID_RE`；改 id 必须同步改 runtime `actions` 键与 manifest `actions`，只改一边会被能力校验拦下。
2. **`localhost` 与 `127.0.0.1` 两 demo 同优先级 0** —— 挂载赢家固定为 `ecclaw-observer-demo`
   （按 packageId 序先胜）；改优先级会改变既有匹配语义，不要动。
3. **观察器只消费 `context.event`** —— 没有事件时字段一律 `null`，不要假定响应体一定存在。
4. **模式是 `network-response` 不是 `poll`** —— 定时轮询见 `demo-poll` 页，DOM 信号见 `demo-signal` 页。
