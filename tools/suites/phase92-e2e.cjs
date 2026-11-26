// 第九十二阶段 端到端（真机）：画布手动画线 —— 连线数据契约
// 链路：CLI（tools/canvas-tool.mjs）→ loopback 宿主桥 → 主进程 canvas/service.ts → 画布落盘
// 断言：① 开关默认关 → 桥拒；② 建文档 + 两个节点；③ upsertEdges 建线并落盘；
//       ④ 幂等键（同 operationId 重试 → duplicate:true）；⑤ 乐观锁（错 baseRevision → conflict）；
//       ⑥ 后端 assertEdge 拒自环；⑦ removeEdges 删线后落盘无边
// 注意：GUI 拖线（真手动画线）由 phase92-gui-e2e 单独验；本套只锁数据契约。
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const STATE = path.join(process.env.APPDATA || '', 'ecclaw', 'openclaw', '.openclaw')
const BRIDGE = path.join(STATE, 'host-bridge.json')
const TOOL = path.join(STATE, 'tools', 'canvas-tool.mjs')
const SWITCH = path.join(STATE, 'canvas-agent.json')
const CANVAS_DIR = path.join(STATE, 'canvas')

let pass = 0
let fail = 0
function ok(name, cond, detail = '') {
  if (cond) {
    pass++
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    fail++
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}

function runCli(args, extraEnv = {}) {
  const res = spawnSync(process.execPath, [TOOL, ...args], {
    env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: BRIDGE, ...extraEnv },
    encoding: 'utf8'
  })
  let json = null
  try {
    json = JSON.parse((res.stdout || '').trim())
  } catch {
    json = null
  }
  return { code: res.status, stdout: res.stdout || '', stderr: res.stderr || '', json }
}

/** 读落盘画布文档 */
function readDocFile(documentId) {
  const f = path.join(CANVAS_DIR, `${documentId}.json`)
  if (!fs.existsSync(f)) return null
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'))
  } catch {
    return null
  }
}

console.log('=== 0. 前置 ===')
ok('宿主桥端点文件存在', fs.existsSync(BRIDGE), BRIDGE)
ok('内置 CLI 已安装到状态目录', fs.existsSync(TOOL), TOOL)

const hadSwitch = fs.existsSync(SWITCH)
const savedSwitch = hadSwitch ? fs.readFileSync(SWITCH, 'utf8') : null

// 1. 开关默认关 → 画布 agent 调用被拒
if (hadSwitch) fs.rmSync(SWITCH)
const off = runCli(['list'])
ok('开关关着时 CLI 被拒（非 0 退出）', off.code !== 0, `code=${off.code}`)
ok('拒绝文案提到「未启用」', /未启用/.test(off.stdout + off.stderr), (off.stdout + off.stderr).slice(0, 160))

// 2. 开开关
fs.writeFileSync(SWITCH, JSON.stringify({ enabled: true }, null, 2) + '\n', 'utf8')
const list = runCli(['list'])
ok('开关打开后 list 成功', list.code === 0 && list.json && list.json.ok === true, `code=${list.code}`)

// 3. 建文档
const created = runCli(['create', '--text', '第九十二阶段端到端验证文本', '--title', 'phase92-e2e'])
ok('create 成功', created.code === 0 && created.json && created.json.ok === true, (created.stdout || created.stderr).slice(0, 200))
const doc = created.json && created.json.document
const documentId = doc && doc.documentId
ok('create 返回 documentId', Boolean(documentId), String(documentId))
if (!documentId) {
  console.log(`\nphase92-e2e: ${pass} PASS / ${fail} FAIL`)
  process.exit(1)
}

// 4. 建两个节点
const nodeOps = JSON.stringify([
  { type: 'upsertNodes', nodes: [
    { id: 'e2e-node-a', type: 'text', position: { x: 40, y: 40 }, data: { title: 'A', text: '节点 A' }, parentId: null, width: 200, height: 120 },
    { id: 'e2e-node-b', type: 'text', position: { x: 40, y: 320 }, data: { title: 'B', text: '节点 B' }, parentId: null, width: 200, height: 120 }
  ] }
])
const apn = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-nodes', '--ops', nodeOps])
ok('两个节点 upsert 成功', apn.code === 0 && apn.json && apn.json.ok === true, (apn.stdout || apn.stderr).slice(0, 240))
const revNodes = apn.json && apn.json.result && apn.json.result.revision
ok('节点批 revision 已递增', typeof revNodes === 'number' && revNodes > 0, `rev=${revNodes}`)

// 5. 建线（upsertEdges）
const edgeId = 'e2e-edge-1'
const edgeOps = JSON.stringify([
  { type: 'upsertEdges', edges: [{ id: edgeId, source: 'e2e-node-a', target: 'e2e-node-b' }] }
])
const ape = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-edge-1', '--baseRevision', String(revNodes), '--ops', edgeOps])
ok('upsertEdges 建线成功', ape.code === 0 && ape.json && ape.json.ok === true, (ape.stdout || ape.stderr).slice(0, 240))
const apeRes = ape.json && ape.json.result
ok('建线结果 duplicate=false', apeRes && apeRes.duplicate === false)
const revEdge = apeRes && apeRes.revision
ok('建线后 revision 递增', typeof revEdge === 'number' && revEdge > revNodes, `rev=${revEdge}`)

// 6. 落盘检查：文件里有这条线，source/target 正确
const saved = readDocFile(documentId)
ok('画布文档已落盘', Boolean(saved))
if (saved) {
  const edges = saved.edges || []
  const e = edges.find((x) => x.id === edgeId)
  ok('落盘文档含该连线', Boolean(e), JSON.stringify(edges))
  ok('连线 source 正确', Boolean(e) && e.source === 'e2e-node-a')
  ok('连线 target 正确', Boolean(e) && e.target === 'e2e-node-b')
  ok('落盘文档含两个节点', (saved.nodes || []).length >= 2, `nodes=${(saved.nodes || []).length}`)
}

// 7. 幂等键：同 operationId 重试
const ape2 = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-edge-1', '--baseRevision', String(revNodes), '--ops', edgeOps])
ok('同 operationId 重试 → 不报错', ape2.code === 0 && ape2.json && ape2.json.ok === true)
ok('同 operationId 重试 → duplicate=true', ape2.json && ape2.json.result && ape2.json.result.duplicate === true)
ok('重复提交后 revision 未变', ape2.json && ape2.json.result && ape2.json.result.revision === revEdge, `rev=${ape2.json && ape2.json.result && ape2.json.result.revision} 期望 ${revEdge}`)

// 8. 乐观锁：错 baseRevision
const ape3 = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-edge-2', '--baseRevision', '999999', '--ops', edgeOps])
ok('错 baseRevision → 被拒（code=conflict）',
  ape3.code !== 0 && ape3.json && ape3.json.ok === false && ape3.json.code === 'conflict',
  (ape3.stdout + ape3.stderr).slice(0, 240))

// 9. 后端 assertEdge 拒自环
const selfOps = JSON.stringify([
  { type: 'upsertEdges', edges: [{ id: 'e2e-edge-self', source: 'e2e-node-a', target: 'e2e-node-a' }] }
])
const apself = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-edge-self', '--baseRevision', String(revEdge), '--ops', selfOps])
ok('自环连线被后端拒绝', apself.code !== 0 && apself.json && apself.json.ok === false, (apself.stdout + apself.stderr).slice(0, 240))
const afterSelf = readDocFile(documentId)
ok('自环没落盘', !(afterSelf && (afterSelf.edges || []).some((x) => x.id === 'e2e-edge-self')))

// 10. 删线
const delOps = JSON.stringify([{ type: 'removeEdges', edgeIds: [edgeId] }])
const apd = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-edge-del', '--baseRevision', String(revEdge), '--ops', delOps])
ok('removeEdges 删线成功', apd.code === 0 && apd.json && apd.json.ok === true, (apd.stdout + apd.stderr).slice(0, 240))
const afterDel = readDocFile(documentId)
ok('删线后落盘无边', !(afterDel && (afterDel.edges || []).some((x) => x.id === edgeId)))
ok('删线不影响节点', afterDel && (afterDel.nodes || []).length >= 2, `nodes=${afterDel ? (afterDel.nodes || []).length : 'n/a'}`)

// 11. 还原开关原状（原来有就写回原来内容；原来没有则保持开启，与 phase91 一致）
if (hadSwitch && savedSwitch) {
  fs.writeFileSync(SWITCH, savedSwitch, 'utf8')
  ok('开关恢复原状', fs.readFileSync(SWITCH, 'utf8') === savedSwitch)
} else {
  ok('开关原为关（本次测试后保持开启，phase91 同款）', true, 'canvas-agent.json enabled=true')
}

console.log(`\nphase92-e2e: ${pass} PASS / ${fail} FAIL`)
console.log(`[i] 测试画布文档 id=${documentId}（标题 phase92-e2e），可在画布视图删除`)
process.exit(fail === 0 ? 0 : 1)
