# ecclaw 写操作示例包 · writer 页（site knowledge doc）

> 本文件是平台技能包 `ecclaw-writer-demo` 的**包内站点知识文档**：agent 命中本地示例站点
> 并被挂载本包后，这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/ecclaw/writer-demo/writer.md`）。

## 页面识别

- 典型 URL：`http://127.0.0.1:<port>/writer`（也可为 `http://localhost:<port>/writer`）
- 页面类型：`demo`（包内 page id = `builtin:ecclaw-writer-demo`）
- 站点匹配：`127.0.0.1` / `localhost`（`matchPriority` 缺省按 0）

## 页面结构（读 DOM 时的落点）

| 元素 | 选择器 | 说明 |
|---|---|---|
| 加一按钮 | `#btn-increment`（文本「加一」） | 点击后 `#count` 计数 +1 |
| 计数 | `#count` | 验证点击真的发生 |
| 滚动容器 | `#scroll-box` | 往下滚 300px 后 `scrollTop` 变大 |
| 跳转链接 | `#nav-link` | 点击后触发页面导航 |
| 回显接口 | `GET /api/writer/echo` | 用于 `interceptNext` 拦截验证 |

## 本包在该页面可执行的动作

本包的 `manifest.pages[]` **未声明 `actions`**（老包口径：能力表为空时不拦截动作执行）。
包内 `runtime.cjs`（pages 形态）提供四个写操作通道动作：

| 能力 id | 作用 | 备注 |
|---|---|---|
| `ecclaw-writer-demo.click` | `browser.click({ selector:'#btn-increment', text:'加一' })` → 返回 `{ before, after, click }` | 依赖宿主注入 `@dabi/plugins` SDK |
| `ecclaw-writer-demo.scroll` | `browser.scroll({ deltaY:300, target:{ selector:'#scroll-box' } })` → 返回 `{ state, scroll }` | 读 `scrollTop` / 矩形位置 |
| `ecclaw-writer-demo.intercept` | `browser.interceptNext('*api/writer/echo*')` + 页面内 fetch 触发 → 返回 `{ url, status, bodyPreview }` | 先 arm 拦截再触发 |
| `ecclaw-writer-demo.navigate` | 先 `browser.waitForNavigation()` 再点 `#nav-link` → 返回 `{ url }` | 先 arm 等待再触发 |

> runtime 内动作 id 为**两段**形态（`ecclaw-writer-demo.<action>`），不匹配 manifest 的
> 三段能力正则 `CAPABILITY_ID_RE`，因此**未声明**进 manifest（声明即 `capability_id_invalid` error）。

## 坑（踩过的别再踩）

1. **写操作走审批链路** —— 宿主写操作受票据与护栏管控；被拒 / 失败 / 超时是 fail-closed 三终态，不要重试掩盖。
2. **SDK 必须由宿主注入** —— `globalThis[Symbol.for('com.dabiai.plugins.sdk')]` 缺失时 `sdk()` 直接抛错，不降级。
3. **先 arm 再触发** —— `interceptNext` / `waitForNavigation` 都要先发起等待，再触发页面动作，否则漏事件。
4. **`localhost` 上 observer-demo 与 writer-demo 同优先级 0** —— 挂载赢家固定为 `ecclaw-observer-demo`；
   改优先级会改变既有匹配语义，不要动。
5. **runtime 动作 id 两段形态不可声明进 manifest** —— 见上表说明。
6. **站点匹配不认 `sites` 字段** —— `sites: ["localhost"]` 只是站点种类，匹配只看主机名。
