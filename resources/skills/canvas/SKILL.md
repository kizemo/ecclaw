---
name: ecclaw-canvas
description: ecclaw 内置画布能力 —— 读画布清单、新建画布、改画布内容与标题、读用户当前选区、解析媒体编码、把图片回写进画布。与用户讨论「把这几段文案排成一张画布」「改一下画布第 2 块文字」「看看我有哪些画布」「用我刚选中的那张图」「把这张图放进画布」时使用。
---

# 画布（ecclaw 内置能力）

> 本技能由 ecclaw 随应用分发，**不是可下载插件**，也**不走 MCP**。
> 能力本体在 ecclaw 主进程里，本技能只告诉你怎么调用它。

## 调用方式

用 shell 执行随应用分发的画布命令行工具：

```
{{CANVAS_TOOL_CMD}} list
{{CANVAS_TOOL_CMD}} create --text "第一段文案
第二段文案" --title "标题"
{{CANVAS_TOOL_CMD}} snapshot --documentId <id>
{{CANVAS_TOOL_CMD}} apply --documentId <id> --operationId <id> --baseRevision <n> --ops '<json>'
{{CANVAS_TOOL_CMD}} rename --documentId <id> --title "新标题"
{{CANVAS_TOOL_CMD}} selection [--documentId <id>]
{{CANVAS_TOOL_CMD}} media --documentId <id> --mediaCode <code> [--dataUrl]
{{CANVAS_TOOL_CMD}} import-media --documentId <id> --file <path> [--x <n>] [--y <n>]
```

宿主桥端点文件（工具已内置该路径，必要时可用 `--bridge` 覆盖）：`{{HOST_BRIDGE_FILE}}`

所有命令在 stdout 打印 JSON；失败时打印 `{ "ok": false, "error": "..." }` 并以非 0 退出。
读取输出时请直接取 JSON 字段，不要把整段原始输出复述给用户。

## 命令的含义

- `list`：列出全部画布文档（documentId / title / revision / nodeCount / updatedAt）。
- `create`：用一段文案新建一张画布，自动生成一个文本节点；返回该文档的 documentId。
- `snapshot`：读一份画布的当前内容（节点 + 连线 + revision）。
- `apply`：对一份画布**批量改内容**（增删节点、改文字、连线）。返回 `{ ok, revision, duplicate, error, code, nodeCount, edgeCount }`。
- `rename`：改画布标题。
- `selection`：读**用户当前选中的节点**。返回 `{ ok, documentId, title, nodeIds, nodes }`；
  `nodes` 里带 `mediaCode`（图片节点）——**已选中的素材可以直接当输入用，不必重新上传**。
  不带 `--documentId` = 读**用户此刻正在看的那张画布**的选区；用户没开画布 / 没选东西时返回**空选区**（不是错误）。
- `media`：把一个**媒体编码**（mediaCode）还原成素材事实 —— 本地路径、像素宽高、字节数。
  返回 `{ ok, media: { mediaCode, fileName, filePath, width, height, bytes } }`。
  媒体编码是**文档作用域**的（`<documentId>/<fileName>`），必须带该文档的 `--documentId`。
  默认**不给** data URL（会把二进制灌进上下文）；确实要像素时加 `--dataUrl`。
- `import-media`：把一张**本地图片**写进画布（给路径即可，不必走界面上的文件选择框），
  并在画布上落成一个图片节点。返回 `{ ok, mediaCode, nodeId, position: { x, y } }`。
  不给 `--x / --y` 时，主进程会挑一个**不与既有节点重叠**的落位。

## 回写结果的做法

- **文本**：用 `apply` 的 `upsertNodes`（`position` 由你给）。
- **图片**：用 `import-media`，拿回 `mediaCode` 与 `position`。
  之后要引用这张图，就用这个 `mediaCode`（配 `--documentId`）。


## apply 的两条硬语义（必须遵守）

1. **幂等键**：`--operationId` 唯一标识一批操作。同一个 operationId 重复提交**不会**重复生效（返回 `duplicate: true`）。
   所以重试时请**沿用同一个 operationId**。
2. **乐观锁**：`--baseRevision` 必须是调用方**读到的** revision。画布被人改过（revision 前进）就会冲突，
   此时返回 `{ ok: false, code: "conflict" }` —— **不要盲目重试**，先 `snapshot` 读新 revision，重新组装 ops。

建议流程：`snapshot` 拿 revision → 组 ops → `apply`（`--baseRevision` 用刚拿到的 revision）→ 冲突则重新 snapshot 再来。

## ops 的形状

ops 是一个数组，每项是 `{"type": "...", ...}`，type 取值与载荷：

| type | 载荷 |
|---|---|
| `upsertNodes` | `nodes`: 节点数组 `[{ id, type, position:{x,y}, data:{title,text}, parentId, width, height }]` |
| `patchNodes` | `patches`: `[{ id, title?, text?, ... }]`（只改局部字段，最常用） |
| `removeNodes` | `nodeIds`: 节点 id 数组 |
| `upsertEdges` | `edges`: `[{ id, source, target }]`（source/target 必须是已存在节点，不能自环） |
| `removeEdges` | `edgeIds`: 连线 id 数组 |

节点 `type` 取 `text` / `image` / `group`；顶层节点 `position` 是画布绝对坐标，
子节点（`parentId` 指向 group）的 `position` 是**相对该 group 左上角**的偏移。

## 使用边界

- 画布数据与用户界面里的画布是**同一份**（同一落盘目录），用户在界面上拖动后 revision 会前进。
- 用户在「画布视图」里可以关掉「Agent 画布能力（内置）」开关；关着时上面这些调用会被拒绝（错误信息会说明）。
- 画布的真值目前只存在本地（不做云端同步与分享）。
- `selection` 读的是**主进程内存里**的最近一次选区上报：用户没打开画布视图时它就是空的。
- `media` 的媒体编码是**文档作用域**的，跨画布不通用。
- 经本命令行写进画布的改动**不进界面的撤销栈**（撤销栈由界面侧写入）。
