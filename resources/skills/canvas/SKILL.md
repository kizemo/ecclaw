---
name: ecclaw-canvas
description: ecclaw 内置画布能力 —— 读画布清单、新建画布、改画布内容与标题。与用户讨论「把这几段文案排成一张画布」「改一下画布第 2 块文字」「看看我有哪些画布」时使用。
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
```

宿主桥端点文件（工具已内置该路径，必要时可用 `--bridge` 覆盖）：`{{HOST_BRIDGE_FILE}}`

所有命令在 stdout 打印 JSON；失败时打印 `{ "ok": false, "error": "..." }` 并以非 0 退出。
读取输出时请直接取 JSON 字段，不要把整段原始输出复述给用户。

## 四个动作的含义

- `list`：列出全部画布文档（documentId / title / revision / nodeCount / updatedAt）。
- `create`：用一段文案新建一张画布，自动生成一个文本节点；返回该文档的 documentId。
- `snapshot`：读一份画布的当前内容（节点 + 连线 + revision）。
- `apply`：对一份画布**批量改内容**（增删节点、改文字、连线）。返回 `{ ok, revision, duplicate, error, code, nodeCount, edgeCount }`。
- `rename`：改画布标题。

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
