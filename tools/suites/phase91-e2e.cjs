// 第九十一阶段 端到端（真机）：内置画布 Agent 能力
// 链路：CLI（tools/canvas-tool.mjs）→ loopback 宿主桥 → 主进程 canvas/service.ts → 画布落盘
// 断言：① 开关默认关 → 桥拒；② 开后 list/create/snapshot/apply/rename 通；
//       ③ 幂等键（同 operationId 重试 → duplicate:true）；④ 乐观锁（错 baseRevision → conflict）
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const { execFileSync, spawnSync } = require('node:child_process')

const STATE = path.join(process.env.APPDATA || '', 'ecclaw', 'openclaw', '.openclaw')
const BRIDGE = path.join(STATE, 'host-bridge.json')
const TOOL = path.join(STATE, 'tools', 'canvas-tool.mjs')
const SWITCH = path.join(STATE, 'canvas-agent.json')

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

console.log('=== 0. 前置 ===')
ok('宿主桥端点文件存在', fs.existsSync(BRIDGE), BRIDGE)
ok('内置 CLI 已安装到状态目录', fs.existsSync(TOOL), TOOL)
ok('托管技能已安装', fs.existsSync(path.join(STATE, 'skills', 'ecclaw-canvas', 'SKILL.md')))

// 1. 开关默认关 → 画布 agent 调用被拒
const hadSwitch = fs.existsSync(SWITCH)
const savedSwitch = hadSwitch ? fs.readFileSync(SWITCH, 'utf8') : null
if (hadSwitch) fs.rmSync(SWITCH)
const off = runCli(['list'])
ok('开关关着时 CLI 被拒（非 0 退出）', off.code !== 0, `code=${off.code}`)
ok('拒绝文案提到「未启用」', /未启用/.test(off.stdout + off.stderr), (off.stdout + off.stderr).slice(0, 160))
ok('拒绝时输出仍是可解析 JSON 且 ok=false', off.json && off.json.ok === false)

// 2. 开开关（落 canvas-agent.json）
fs.writeFileSync(SWITCH, JSON.stringify({ enabled: true }, null, 2) + '\n', 'utf8')
const list = runCli(['list'])
ok('开关打开后 list 成功', list.code === 0 && list.json && list.json.ok === true, `code=${list.code}`)
ok('list 返回文档数组', list.json && Array.isArray(list.json.documents))

// 3. create
const created = runCli(['create', '--text', '第九十一阶段端到端验证文本', '--title', 'phase91-e2e'])
ok('create 成功', created.code === 0 && created.json && created.json.ok === true, (created.stdout || created.stderr).slice(0, 200))
const doc = created.json && created.json.document
const documentId = doc && doc.documentId
ok('create 返回 documentId', Boolean(documentId), String(documentId))
const rev0 = doc && doc.revision

// 4. snapshot
const snap = runCli(['snapshot', '--documentId', documentId])
ok('snapshot 成功', snap.code === 0 && snap.json && snap.json.ok === true)
const revSnap = snap.json && snap.json.snapshot && snap.json.snapshot.revision
ok('snapshot 带 revision', typeof revSnap === 'number', `rev=${revSnap}`)

// 5. apply（幂等键 + 乐观锁）
const ops = JSON.stringify([
  { type: 'upsertNodes', nodes: [{ id: 'e2e-node-1', type: 'text', position: { x: 40, y: 40 }, data: { title: 'E2E', text: 'e2e 节点' }, parentId: null, width: 200, height: 120 }] }
])
const ap1 = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-1', '--baseRevision', String(revSnap), '--ops', ops])
ok('apply 成功（baseRevision 对得上）', ap1.code === 0 && ap1.json && ap1.json.ok === true, (ap1.stdout || ap1.stderr).slice(0, 240))
const ap1res = ap1.json && ap1.json.result
ok('apply 结果 duplicate=false', ap1res && ap1res.duplicate === false)
const rev1 = ap1res && ap1res.revision

const ap2 = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-1', '--baseRevision', String(revSnap), '--ops', ops])
ok('同 operationId 重试 → 不报错', ap2.code === 0 && ap2.json && ap2.json.ok === true)
ok('同 operationId 重试 → duplicate=true', ap2.json && ap2.json.result && ap2.json.result.duplicate === true)
ok('重复提交后 revision 未变', ap2.json && ap2.json.result && ap2.json.result.revision === rev1, `rev=${ap2.json && ap2.json.result && ap2.json.result.revision} 期望 ${rev1}`)

const ap3 = runCli(['apply', '--documentId', documentId, '--operationId', 'op-e2e-2', '--baseRevision', '999999', '--ops', ops])
ok('错 baseRevision → 被拒（code=conflict）',
  ap3.code !== 0 && ap3.json && ap3.json.ok === false && ap3.json.code === 'conflict',
  (ap3.stdout + ap3.stderr).slice(0, 240))
ok('冲突时 revision 一并回传（agent 可据此重试）',
  ap3.json && typeof ap3.json.revision === 'number', JSON.stringify(ap3.json && ap3.json.revision))

// 6. rename
const rn = runCli(['rename', '--documentId', documentId, '--title', 'phase91-e2e-已改名'])
ok('rename 成功', rn.code === 0 && rn.json && rn.json.ok === true, (rn.stdout || rn.stderr).slice(0, 200))

// 7. 节点真的落盘了（画布文件里有 e2e-node-1）
const canvasDir = path.join(STATE, 'canvas')
const docFile = canvasDir ? path.join(canvasDir, `${documentId}.json`) : ''
ok('画布文档已落盘', fs.existsSync(docFile), docFile)
if (fs.existsSync(docFile)) {
  const saved = JSON.parse(fs.readFileSync(docFile, 'utf8'))
  ok('落盘文档含 e2e-node-1', (saved.nodes || []).some((n) => n.id === 'e2e-node-1'))
  ok('落盘文档 revision 已递增', saved.revision > revSnap, `rev=${saved.revision}`)
}

// 8. .cmd 包装脚本可用（agent 实际会执行的就是它）
const cmdFile = path.join(STATE, 'tools', 'canvas-tool.cmd')
ok('Windows 包装脚本存在', fs.existsSync(cmdFile))
if (fs.existsSync(cmdFile)) {
  const r = spawnSync('cmd.exe', ['/c', cmdFile, 'list'], {
    env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: BRIDGE },
    encoding: 'utf8'
  })
  let j = null
  try {
    j = JSON.parse((r.stdout || '').trim())
  } catch {
    j = null
  }
  ok('包装脚本 list 成功', r.status === 0 && j && j.ok === true, `code=${r.status} err=${(r.stderr || '').slice(0, 120)}`)
}

// 9. 技能正文里占位符已渲染（不含 {{ }}）
const skillPath = path.join(STATE, 'skills', 'ecclaw-canvas', 'SKILL.md')
const skill = fs.readFileSync(skillPath, 'utf8')
ok('托管技能占位符已渲染（无 {{ }}）', !/\{\{[^}]+\}\}/.test(skill))
ok('托管技能指向真实 CLI 路径', skill.includes('canvas-tool'))

console.log(`\nphase91-e2e: ${pass} PASS / ${fail} FAIL`)
console.log(`[i] 测试画布文档 id=${documentId}（标题 phase91-e2e-已改名），可���在画布视图删除`)
process.exit(fail === 0 ? 0 : 1)
