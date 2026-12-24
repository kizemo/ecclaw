# 自动化脚本（用户指南）

ecclaw 内置的「自动化脚本」是一种 **JSON 步骤 DSL**：你用一段 JSON 描述「打开页面 → 等一下 → 点某个按钮 → 等跳转 → 检查页面状态 → 抓正文 → 存成 Markdown 文件」这样一条固定流程，ecclaw 负责按步骤执行，并把产物存进 ecclaw 文件库。

- 脚本本身**只是数据**（一个 `.json` 文件），不含可执行命令。
- 脚本的动作被限制在固定的 **7 个白名单动作**里，写错会直接报错，不会被静默跳过。
- 脚本可以放在应用自带目录，也可以放在你自己的本地目录；**同名 id 时本地目录那份优先**。

本文面向会写一点 JSON 的普通用户：照着字段表填，就能做出自己的脚本。

**不想碰 JSON 文件？直接在界面里写 —— 见 §9「在界面里新建 / 编辑脚本」。**
**跑过的脚本想回看上次跑成什么样 —— 见 §10「运行历史」。**

---

## 1. 脚本放在哪里

ecclaw 会扫描两个目录：

| 目录 | 位置 | 性质 |
|---|---|---|
| 内置只读目录 | `<应用安装目录>/resources/automation-scripts` | 随应用发布，用户一般不用管 |
| **本地可写目录** | `<用户数据目录>/automation-scripts` | 你的脚本放这里；Windows 上通常是 `%APPDATA%\ecclaw\automation-scripts` |

说明：

- 应用读取脚本清单时，如果本地目录还不存在会**自动创建**，你也可以自己先建好。
- 同名 `id` 冲突时，**本地目录的脚本覆盖内置脚本**。
- 两个目录下的 `.json` 文件都会被**递归**扫描（子目录里的也算）。
- 写坏的脚本（JSON 语法错、字段不合法等）**不会拖垮其它脚本**：它会被跳过，并把原因列进「问题列表（issues）」。用 `ecclaw_list_capabilities` 可以看到这份问题列表。
- 每个被扫描的目录就是一个「**脚本根目录**」：`fnFile` 只能引用该根目录内部的 `.js` 文件（见 §7 安全边界）。

可复制的样例脚本见：`docs/templates/automation-script.sample.json`。

---

## 2. 怎么跑

自动化脚本通过 **MCP 工具**执行（openclaw 里工具名会带服务器前缀，实际形如 `ecclaw-host__ecclaw_run_action`）：

| 工具 | 用途 |
|---|---|
| `ecclaw_list_capabilities` | 只读。返回可用脚本清单（脚本 id、名称、变量、步骤数、来源文件）以及问题列表 `issues` |
| `ecclaw_run_action` | 执行。传 `scriptId`（+ 可选 `variables`）即可；传了 `scriptId` 就不需要 `packageId` / `capability` |

MCP 调用示例（JSON 形态）：

```json
{
  "name": "ecclaw_run_action",
  "arguments": {
    "scriptId": "local-page-snapshot",
    "variables": {
      "url": "https://example.com/article"
    }
  }
}
```

提示：

- `variables` 里的键必须和脚本里声明的变量 `key` 对应。
- 调用时另外传 `url`，可以作为脚本 `url` 变量的兜底值。

---

## 3. 脚本文件字段表

一个脚本文件就是一个 JSON 对象。字段如下：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` | string | ✅ | 脚本唯一标识。字母数字开头，只含字母数字与 `.` `_` `-`，长度 ≤ 64 |
| `name` | string | | 显示名称；不写就用 `id` |
| `description` | string | | 一句话说明这个脚本干什么 |
| `platform` | string | | 平台标记（如 `web`、`local`），只用于清单展示，不改变执行语义 |
| `startUrl` | string | | 起始页面地址；可以包含 `{{变量}}` |
| `variables` | array | | 需要调用者填写的参数，见下表 |
| `steps` | array | ✅ | 步骤列表，**必须非空** |

### 3.1 `variables` 每一项

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `key` | string | ✅ | 变量名。字母数字、下划线、点、横线；不可重复 |
| `label` | string | | 显示给用户看的名称 |
| `type` | string | | 类型提示（如 `string`、`text`）；只用于界面展示，实际取值按文本处理 |
| `required` | boolean | | 为 `true` 时，调用时必须给值（否则直接报错） |
| `placeholder` | string | | 输入框占位提示 |
| `default` | any | | 兜底值：调用时没给（或给了空串）就用它 |

### 3.2 `steps` 每一项（步骤字段）

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `action` | string | ✅ | 动作名，只能取白名单里的 7 个之一 |
| `description` | string | | 这一步在做什么（会出现在执行记录里） |
| `duration` | number \| number[] | | 毫秒数；给数组 `[最小,最大]` 表示在该区间随机等待（仅 `wait` 用） |
| `timeout` | number | | 该步骤的默认超时（毫秒）；当 `params.timeoutMs` 没给时作为回退值 |
| `postWait` | number | | 这一步做完之后额外再等多少毫秒 |
| `params` | object | | 动作自己的参数，见 §5 |

---

## 4. 变量与模板

- **必填变量缺值 → 直接报错**：声明了 `required: true` 的变量没有值（也没默认值）时，脚本不会开跑。
- **`default` 兜底**：调用时没给值、或给了空串，就用 `default`。
- **模板替换**：文本里的 `{{变量名}}` 会被替换成该变量的值。可用于 `startUrl`、`click` 的选择器/文本、`scroll` 的选择器、`saveMarkdown` 的目录参数。
- **模板引用了未声明的变量 → 报错**：模板里出现 `{{xxx}}` 但 `variables` 里没有 `xxx`，执行直接失败（不会当成空字符串糊过去）。

---

## 5. 动作白名单（7 个）

只允许下面 7 个动作。**未列出的动作一律报错**（错误码 `AUTOMATION_ACTION_UNSUPPORTED`），不会被静默跳过。

### 5.1 `wait` —— 等一下

| params | 说明 |
|---|---|
| （无） | 用步骤字段 `duration` 控制 |

`duration` 支持两种写法：

- 数字：固定等待多少毫秒，例如 `1200`。
- 数组 `[最小, 最大]`：在该区间内随机等待，例如 `[800, 1600]`。

### 5.2 `click` —— 点某个按钮（写操作）

| params | 说明 |
|---|---|
| `target` | 目标对象：`{"selector": "..."}` 或 `{"text": "..."}`；可再加 `"frame": "..."` 指定同源 iframe |
| `options` | 透传给宿主的选项对象，如 `{"timeoutMs": 8000}`、`{"humanize": true}` |
| `timeoutMs` | 等待目标出现的超时（毫秒）；不写则回落到步骤字段 `timeout` |

- `selector` / `text` / `frame` 里可以写 `{{变量}}`。
- 至少要给出 `selector` 或 `text` 之一，否则报错（`AUTOMATION_STEP_INVALID`）。
- **这是写操作**：由 agent 触发时会走「写操作护栏」，可能需要你在界面上确认（`click` / `scroll` 属于会改动页面的操作；只读操作不受影响）。

### 5.3 `scroll` —— 滚动页面（写操作）

| params | 说明 |
|---|---|
| `deltaY` | 滚动距离（像素），可正可负 |
| `target` | 目标对象 `{"selector": "..."}`（可加 `{"frame": "..."}`），表示滚到某个元素 |

两种写法二选一：给 `deltaY` 按距离滚，或给 `target` 滚到某个元素。`selector` / `frame` 支持 `{{变量}}`。
和 `click` 一样，`scroll` 是写操作，agent 触发时可能需要你确认。

### 5.4 `waitForNavigation` —— 等新页面落地

| params | 说明 |
|---|---|
| `urlIncludes` | 落地页 URL 必须包含的片段（例如 `"/article/"`） |
| `timeoutMs` | 总超时（毫秒），默认 `10000` |
| `settleMs` | URL 需要连续稳定多久才算「到位」，默认 `300` |

用途：点了按钮之后等新页面加载完。判定方式是**轮询当前 URL**：URL 命中 `urlIncludes`（没写 `urlIncludes` 则只要 URL 稳定）并且连续稳定达到 `settleMs` 才算到位；超时未到位会报错（`AUTOMATION_NAVIGATION_TIMEOUT`）。

### 5.5 `execute` —— 在页面里跑一小段函数

| params | 说明 |
|---|---|
| `fn` | **页面上下文里的函数源码**，形如 `(ctx) => {...}` |
| `fnFile` | 改成引用一个 `.js` 文件（只允许脚本根目录内的 `.js`）；与 `fn` 二选一 |
| `saveAs` | 执行结果在上下文里存成哪个键，默认 `result` |
| `timeoutMs` | 该次求值的超时（毫秒），默认 `30000` |

- `ctx`（函数收到的唯一参数）结构：`{ variables, page: { url, title } }` —— `variables` 是本次解析出来的变量表，`page` 是当前页面的地址与标题。
- 函数源码会被包成 `(fn)(ctx)` 在页面里执行，所以请写成**一个表达式**（箭头函数或函数表达式都行）。
- 执行结果按 `saveAs` 存进上下文，后续步骤可以取用（例如给 `saveMarkdown` 用）。
- `fnFile` 的路径越界、不是 `.js`、不存在都会报错（`AUTOMATION_FN_PATH_REJECTED` / `AUTOMATION_FN_NOT_FOUND`）。

### 5.6 `assertPageState` —— 检查页面状态

| params | 说明 |
|---|---|
| `failWhen` | 条件数组，每项 `{"type": "text"\|"selector"\|"url"\|"title", "value": "..."}` |
| `errorMessage` | 失败时给出的提示文字 |
| `timeoutMs` | 轮询超时（毫秒），默认 `3000` |

**语义要特别注意**：条件是「**出现即失败**」。也就是说 `failWhen` 列出的是「这些坏状态都不许出现的东西」，而不是「必须出现的东西」。

例：`failWhen: [{"type":"text","value":"404"}]` 的意思是「页面上只要出现 404 这个字样，就算失败」。

判定方式是轮询：只要没命中坏状态就算通过；命中了会一直重试到 `timeoutMs`，仍然命中才报错（`AUTOMATION_ASSERT_FAILED`）。

### 5.7 `saveMarkdown` —— 存成 Markdown 文件

| params | 说明 |
|---|---|
| `inputFrom` | 从上下文哪个键取内容，默认 `article`（即上一步 `execute` 的输出） |
| `destDir` | 目录意图（可含 `{{变量}}`） |
| `defaultDir` | 目录意图的兜底值 |
| `saveAs` | 结果在上下文里存成哪个键，默认 `savedMarkdown` |

要点：

- **文件永远存进 ecclaw 文件库**，不会写到任意磁盘路径。`destDir` / `defaultDir` 只是**目录意图**，会记录在结果里（`requestedDir`）供追溯，不决定实际落盘位置。
- `inputFrom` 指向的内容一般是一个对象；`saveMarkdown` 会从里读 `title`、`url`、`contentText`（或 `markdown`，或 HTML 文本 `contentHtml`）来组装 Markdown。
- 内容为空会报错（`AUTOMATION_INPUT_EMPTY`）；`inputFrom` 指向的键不存在会报错（`AUTOMATION_INPUT_MISSING`）。
- 文件库重名不会覆盖，ecclaw 会自动改成 `名字-1.md`、`名字-2.md`。

---

## 6. 常见报错与含义

| 错误码 | 含义 | 常见原因 |
|---|---|---|
| `AUTOMATION_SCRIPT_INVALID` | 脚本格式非法 | JSON 语法错；`id` 不合法或缺失；`steps` 为空或不是数组；`variables` / `params` 类型不对 |
| `AUTOMATION_SCRIPT_NOT_FOUND` | 找不到脚本 | `scriptId` 写错，或脚本没放在两个目录里 |
| `AUTOMATION_VARIABLE_MISSING` | 缺变量 / 模板引用了未声明的变量 | 必填变量没传值且无 `default`；模板里的变量没在 `variables` 里声明 |
| `AUTOMATION_ACTION_UNSUPPORTED` | 动作不在白名单 | `action` 拼错，或用了白名单以外的动作名 |
| `AUTOMATION_ASSERT_FAILED` | 断言命中坏状态 | `assertPageState` 的 `failWhen` 命中（页面出现了被列为「坏状态」的内容） |
| `AUTOMATION_STEP_INVALID` | 步骤参数不对 | 例如 `click` 既没给 `target.selector` 也没给 `target.text` |
| `AUTOMATION_FN_PATH_REJECTED` | `fnFile` 越界或不是 `.js` | 路径写到了脚本根目录之外，或扩展名不是 `.js` |
| `AUTOMATION_FN_NOT_FOUND` | `fnFile` 指向的文件不存在 | 相对路径写错，或文件不是普通文件 |
| `AUTOMATION_FN_TOO_LARGE` | `fnFile` 太大 | 文件超过 512 KB |
| `AUTOMATION_FN_MISSING` | `execute` 既没给 `fn` 也没给 `fnFile` | 步骤缺函数 |
| `AUTOMATION_ASSERT_INVALID` | 断言条件类型不认识 | `failWhen[].type` 不是 `text` / `selector` / `url` / `title` |
| `AUTOMATION_NAVIGATION_TIMEOUT` | 等跳转超时 | `waitForNavigation` 的 `timeoutMs` 内 URL 没稳定到位 |
| `AUTOMATION_INPUT_MISSING` | `saveMarkdown` 找不到输入 | `inputFrom` 指向的键没被前面的步骤写入 |
| `AUTOMATION_INPUT_EMPTY` | `saveMarkdown` 输入没正文 | 上一步抓到的是空内容 |
| `AUTOMATION_HOST_MISSING` | 宿主能力不可用 | 宿主页面未就绪或不支持该步骤所需的操作 |

脚本加载阶段的问题（JSON 语法错、字段不合法等）不会中断其它脚本：它们会进入「问题列表（issues）」，可用 `ecclaw_list_capabilities` 查看是哪个文件、什么原因。

---

## 7. 安全边界

- **`fnFile` 只能读脚本根目录内的 `.js`**：路径越出根目录、或不是 `.js` 扩展名，一律拒绝（`AUTOMATION_FN_PATH_REJECTED`）。
- **写操作仍走写操作护栏**：`click` / `scroll` 会改动页面，agent 触发时需要你在界面上确认；护栏档位由「平台包」页的 `agent 写操作：` 下拉控制（`ask` / `allow` / `deny`）。
- **产物只落文件库**：`saveMarkdown` 的输出永远进 ecclaw 文件库，不会写到任意磁盘路径；`destDir` / `defaultDir` 只是意图记录。
- **脚本本身只是 JSON**：不会执行任意本地命令。脚本能做的事被限制在 7 个白名单动作之内；`execute` 里跑的函数源码在页面上下文里执行（能读页面 DOM，不能越出页面）。
- **写坏了不会拖垮别人**：非法脚本被跳过并进问题列表，其余脚本照常可用。

---

## 8. 最小可跑示例

把下面这段内容保存成本地目录里的 `local-page-snapshot.json`（路径见 §1），即可被 `ecclaw_list_capabilities` 列出、被 `ecclaw_run_action` 执行。
同一份内容也作为可复制文件放在 `docs/templates/automation-script.sample.json`。

```json
{
  "id": "local-page-snapshot",
  "name": "本地样例：抓取页面并存为 Markdown",
  "description": "打开一个网址，等页面就绪，确认没有错误页，然后抓取标题与正文并存进 ecclaw 文件库。",
  "platform": "local",
  "startUrl": "{{url}}",
  "variables": [
    { "key": "url", "label": "网址", "type": "string", "required": true, "placeholder": "https://example.com/article" }
  ],
  "steps": [
    { "action": "wait", "description": "等页面渲染", "duration": [800, 1600] },
    { "action": "assertPageState", "description": "确认不是错误页", "params": { "failWhen": [ { "type": "text", "value": "404" }, { "type": "text", "value": "页面不存在" } ], "errorMessage": "目标页面不可访问", "timeoutMs": 3000 } },
    { "action": "execute", "description": "抓标题与正文", "params": { "saveAs": "article", "fn": "(ctx) => { const t = (document.querySelector('h1')?.innerText || document.title || '').trim(); const body = (document.querySelector('article')?.innerText || document.body?.innerText || '').trim(); return { title: t, url: ctx.page.url, contentText: body.slice(0, 8000) }; }" } },
    { "action": "saveMarkdown", "description": "存进文件库", "params": { "inputFrom": "article", "defaultDir": "snapshots", "saveAs": "savedMarkdown" } }
  ]
}
```

执行它（`ecclaw_run_action`）：

```json
{
  "name": "ecclaw_run_action",
  "arguments": {
    "scriptId": "local-page-snapshot",
    "variables": { "url": "https://example.com/article" }
  }
}
```

---

## 9. 在界面里新建 / 编辑脚本（不用手写 JSON）

> 前面 §1–§8 讲的是「脚本文件长什么样」。这一节讲**不用碰文件**也能写脚本：
> ecclaw 的「脚本」页面里有「新建脚本 / 编辑脚本」入口。

### 9.1 入口在哪

1. 点活动栏的 **脚本**（排在「平台包」之后、「文件库」之前）。
2. 页面右上角有 **新建脚本**；选中一个已有脚本后，详情区有 **编辑脚本**（内置脚本显示为 **复制到本地并编辑**）。
3. 编辑器是**表单**，不是 JSON 文本框：
   - **基础信息**：脚本 ID（唯一）、名称、说明、平台、起始地址（可以写 `{{变量}}`）。
   - **变量**：一行一个变量（变量名 / 显示名 / 默认值 / 是否必填 / 占位提示），点「**+ 加一个变量**」增删。
   - **步骤**：一行一步（动作下拉 / 这一步在做什么 / 等待毫秒数 / 参数 JSON），点「**+ 加一步**」增删。

> 只有**参数**这一格要写 JSON（它本来就是结构化对象）；其余全是普通输入框。

### 9.2 起步模板

点「新建脚本」会带出一份可跑的草稿：**1 个变量 `url`** + **3 步**（等一下 → 页面内取数 → 存为 Markdown）。照着改就行。

动作下拉里是 7 个白名单动作的中文名（等一下 / 点击 / 滚动页面 / 等新页面 / 页面内取数 / 检查页面状态 / 存为 Markdown）；换动作时会自动带上一份**默认参数**（比如点「点击」会给 `target.selector` 的空模板）。

### 9.3 实时校验

编辑器在你停止输入约 0.35 秒后自动校验一次，问题直接列在下方：

| 校验项 | 含义 |
|---|---|
| 结构 | 缺字段 / 类型不对 / 步骤不是数组等 |
| 动作白名单 | 动作不在那 7 个里 |
| 模板变量 | `{{xxx}}` 里的变量没有在「变量」区声明过 |
| `fn` 语法 | `execute` 步骤里那段代码能不能编译过（**只检查语法，绝不执行**） |
| `fn` / `fnFile` 互斥 | 两者不能同时给 |

校验不过时，**「保存到本地目录」按钮是禁用的**（点了没反应）；全部通过会显示「校验通过，可以保存。」

> 校验和真正跑脚本用的是**同一套规则**（都放在主进程里），所以界面说通过的脚本，运行时的判断也是一样的。

### 9.4 保存到哪里

- 一律存到**本地脚本目录**（§1 表格第二行），文件名默认 `<脚本 ID>.json`。
- 编辑一个已有的**本地**脚本时，会**写回原来那个文件**（不会多出一份同 id 的副本）。目标文件必须在本地目录内、且是 `.json`。
- **内置脚本是只读的**：点它会进「复制到本地并编辑」，保存后在本地目录多出一份副本，原脚本**完全不受影响**。副本的脚本 ID 建议写成 `<原 ID>-copy`（编辑器自动给这个建议值，撞了就再加 `-2`）。
- 保存是**先写临时文件、再改名替换**的原子操作，不会留半截文件。
- 点「取消」直接关掉编辑器，**不落盘**。

### 9.5 删除脚本

删掉不想要的本地脚本（或写坏了的脚本文件），不用去文件夹里手动删：

1. **删本地脚本**：选中一个**本地**脚本，详情区「编辑脚本」旁边有 **删除脚本**。
2. **两步确认**：点「删除脚本」不会立刻删，而是出现确认条「确定删除本地脚本「…」？文件会被永久删除，无法恢复。」—— 再点 **确认删除** 才真正删，点 **取消** 什么都不做。
3. **内置脚本不能删**：内置脚本的详情区**没有**删除按钮（要改就「复制到本地并编辑」）。
4. **写坏的脚本也有出路**：页面上方「N 个脚本有问题」的问题列表里，**本地目录**里的坏文件旁边有 **删除文件** 按钮，同样要再点 **确认删除**（写坏的 JSON 不需要先修好才能删）。
5. **程序兜底**：主进程只允许删**本地脚本目录内**的 `.json` **普通文件**；目录外路径、`..` 穿越、非 `.json`、同名文件夹、内置脚本路径一律拒绝。
6. 删成功后页面上方显示「已删除：<文件名>」，清单自动刷新；当前选中脚本被删时会切到剩下的第一个脚本。
7. **删了就是删了**：不进回收站，没有撤销，请看清确认条再点。

### 9.6 当前还没有的能力

- **撤销删除 / 回收站**：删除是直接删文件，删错只能自己重新建。
- **换存放目录**：保存目标固定是本地脚本目录。
- **改内置脚本本体**：内置脚本随应用发布，只读；能做的只是复制一份到本地再改。

---

## 10. 运行历史（回看上次跑成什么样）

每次脚本**运行结束**（无论成功还是失败），ecclaw 都会把这次运行记一条历史，存在本机用户数据目录里。

### 10.1 存在哪里

| 项 | 说明 |
|---|---|
| 文件 | `<用户数据目录>/openclaw/.openclaw/automation-runs.json`（Windows 上用户数据目录通常是 `%APPDATA%\ecclaw`） |
| 覆盖方式 | 环境变量 `ECCLAW_AUTOMATION_RUNS_FILE` 可指定别的路径（主要给测试用） |
| 条数上限 | **最近 50 条**，最新的排在最前，超出后**最老的自动丢弃** |
| 写入方式 | 先写临时文件再改名替换（原子落盘），不会留半截文件 |
| 写失败时 | 只跳过「记历史」，**不影响脚本本身的运行结果** |
| 文件损坏时 | 读历史时当作空历史容错，不报错；下一次运行会重新从零写起 |

### 10.2 一条历史里记了什么

| 字段 | 含义 |
|---|---|
| `scriptId` / `name` | 哪个脚本、当时叫什么名字 |
| `ok` / `error` | 成功还是失败；失败时带失败原因（最多 2000 字符） |
| `startedAt` / `finishedAt` / `durationMs` | 开始时间（本地时间字符串）、落盘时刻（ISO）、耗时毫秒 |
| `source` | 触发来源：`ui` = 在界面点「运行」；`agent` = agent 经宿主触发 |
| `variables` | 这次填进去的变量值 |
| `steps` | 每一步的动作、是否成功、耗时、摘要与结果值 |
| `outputs` | 这次产出的产物（比如 `saveMarkdown` 存下的文件路径与摘要） |

> **长文本会被截断**：文本最多 1000 字符（超出部分用「…（已截断，原长 N 字符）」标注），数组最多留 20 项，对象最多留 30 个键。
> 历史里**不存**浏览器 cookie / 登录态；但步骤产物若本身带页面正文，也会按上面的截断规则记下来 —— 历史文件在本机，介意的话别在脚本里把敏感内容当产物输出。

### 10.3 在界面里看

在「脚本」页面选中任意脚本后，下方有 **最近运行记录**：

- 每条一行：**成功 / 失败** 标记 + 开始时间 + `N 步 · X ms` + 「删除」按钮；
- 失败的那条会直接把**失败原因**显示出来；
- 点「**看步骤与产物**」展开，能看到这一步一步的动作与结果、以及这次存下来的产物；
- 空的时候显示「还没有运行记录。跑一次后这里会留下步骤与结果摘要（保存在本机，最近 50 条）。」；
- 只显示**当前选中脚本**的记录；重进界面（包括重开应用）记录还在；
- 历史区右上角有「清空全部」按钮（有记录时才显示），点击后先出确认条。

### 10.4 当前还没有的能力

- **按时间筛选 / 导出**：暂不支持。

### 10.5 删除单条 / 清空全部

有两种删除方式，都在「最近运行记录」区，**都要先点确认条上的按钮才会真的删**：

| 操作 | 入口 | 删什么 | 确认条文案 |
|---|---|---|---|
| 删除单条 | 每条记录头部的「删除」 | 只删这一条记录 | 「确定删除这条运行记录？删除后无法恢复。」 |
| 清空全部 | 历史区右上角「清空全部」 | 删掉**所有脚本**的本机运行记录 | 「确定清空全部运行历史？所有脚本的本机运行记录都会被删除，无法恢复（脚本文件与已保存的产物不受影响）。」 |

- **只动 `automation-runs.json` 这一个文件**：脚本文件（本地脚本目录里的 `.json`）与已经保存到文件库的产物（如 `.md`）**都不会被删除**；
- 确认后界面立刻刷新记录列表并显示提示（如「已删除 1 条运行记录（剩余 1 条）」「已清空全部运行记录（共 N 条）」）；下一次运行会重新开始记；
- **删了就不能恢复、不进回收站**；
- 若历史文件里找不到对应记录（比如文件已被别处改过），界面会报错且不改动文件；
- 清空时如果历史文件本来就不存在，不会凭空建一个空文件；文件内容损坏时清空会把文件修成合法的空列表 `[]`。
