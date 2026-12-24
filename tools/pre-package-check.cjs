#!/usr/bin/env node
// 出包前自检：源码目录 side-emit 残留检查（E19 新增）。
//
// 为什么要有它（E18 取证结论）：
//   `electron/shared/clear-data.js` 与 `electron/shared/types.js` 两个 tsc side-emit 残留
//   （从未入库、被 .gitignore 忽略）在磁盘上存在时，因无扩展名 import 的解析顺序
//   「.js 优先于 .ts」，主仓构建会把 side-emit 当真源吃进去 ⇒ 同一个仓库出现「两个源码真相」，
//   产物与干净克隆不同哈希（out/main/index.js 1,032,269 B vs 1,028,262 B，+4,007 B）。
//   残留本身可由当前 .ts 逐字节再生（信息损失为零），但只要它在，出包就可能带上错源码。
//   ⇒ 本脚本把「出包前先确认没有同名 .js 残留」从纪律升级为**可自动拦截**。
//
// 口径（fail-closed）：
//   规则 A（E18 事故的精确口径）：`electron/shared/*.js` 存在即违规。
//   规则 B（一般化的 shadowing 隐患）：`electron/**` 与 `src/**` 下任何 `.js`，若存在同名 `.ts`
//          ⇒ 违规（.js 会遮蔽 .ts 真源）。Vite 与 electron-vite 的扩展名解析顺序同理。
//   不在口径内：`.mjs` / `.cjs`（仓内有大量 .mjs 自测文件），以及无同名 .ts 的普通 .js。
//
// 用法：
//   node tools/pre-package-check.cjs                # 检查当前仓库；有违规即 exit 1
//   node tools/pre-package-check.cjs --root=<dir>   # 检查任意目录（如干净克隆）
//   node tools/pre-package-check.cjs --selftest     # 自测（临时夹具在 C:/Temp/ecclaw-verify）
//
// 环境变量：
//   ECCLAW_VERIFY_DIR  自测夹具根目录，默认 C:/Temp/ecclaw-verify（铁律 5：探针只写这里）

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const repoRoot = path.resolve(__dirname, '..');

// 扫描根：electron/ 与 src/（side-emit 残留可能出现的地方）
const SCAN_ROOTS = ['electron', 'src'];
// 规则 A 的作用域（相对仓库根、正斜杠）
const SHARED_CONTRACT_PREFIX = 'electron/shared/';
// 扫描时跳过的目录名
const SKIP_DIRS = new Set(['node_modules', 'out', 'dist', 'release', '.git']);

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function listJsFiles(absDir) {
  const out = [];
  let entries;
  try {
    entries = fs.readdirSync(absDir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const abs = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      out.push(...listJsFiles(abs));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out;
}

// 收集违规项。root 为待检查目录（默认为本仓库根）。
function collectViolations(root) {
  const violations = [];
  for (const relRoot of SCAN_ROOTS) {
    for (const jsAbs of listJsFiles(path.join(root, relRoot))) {
      const rel = toPosix(path.relative(root, jsAbs));
      const tsAbs = jsAbs.slice(0, -'.js'.length) + '.ts';
      const hasTsSibling = fs.existsSync(tsAbs);
      const inSharedContract = rel.startsWith(SHARED_CONTRACT_PREFIX);
      // 不在口径内：既不在共享契约目录，也没有同名 .ts 兄弟
      if (!inSharedContract && !hasTsSibling) continue;
      const stat = fs.statSync(jsAbs);
      const reasons = [];
      if (inSharedContract) reasons.push('shared-contract-residue');
      if (hasTsSibling) reasons.push('shadows-ts-source');
      violations.push({
        path: rel,
        bytes: stat.size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(jsAbs)).digest('hex'),
        mtime: stat.mtime.toISOString(),
        reasons,
      });
    }
  }
  violations.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return violations;
}

function formatViolations(violations) {
  if (!violations.length) return '（无）';
  return violations
    .map((v) => `  - ${v.path}  ${v.bytes} B  sha256=${v.sha256.slice(0, 16)}…  [${v.reasons.join(', ')}]`)
    .join('\n');
}

// ---------------- 对外接口 ----------------

// 出包前自检主入口：返回 { ok, violations }，不退出进程（由调用方决定怎么拦）。
// build-win-package.cjs 用它在打包前 fail-closed 拦截。
function runPrePackageCheck({ root = repoRoot, quiet = false } = {}) {
  const violations = collectViolations(root);
  if (!quiet) {
    console.log(`=== 出包前自检（残留检查）· root=${root} ===`);
    console.log(formatViolations(violations));
  }
  return { ok: violations.length === 0, violations };
}

// ---------------- CLI 模式 ----------------

function runCli(argv) {
  const rootArg = argv.find((a) => a.startsWith('--root='));
  const root = rootArg ? path.resolve(rootArg.slice('--root='.length)) : repoRoot;
  if (!fs.existsSync(root)) {
    console.error(`检查目录不存在：${root}`);
    process.exit(2);
  }
  const result = runPrePackageCheck({ root });
  if (!result.ok) {
    console.error(
      `\n出包前自检失败：发现 ${result.violations.length} 个源码目录残留（side-emit / .js 遮蔽 .ts）。\n` +
        '处理办法：确认这些 .js 确属编译残留后删除（可用 tsc 从同名 .ts 逐字节再生，信息损失为零），\n' +
        '再重跑本脚本。注意：仓内无扩展名 import 的解析顺序是 .js 优先于 .ts，残留会被当真源打进安装包。'
    );
    process.exit(1);
  }
  console.log('\nOK：源码目录无 side-emit 残留。');
  process.exit(0);
}

// ---------------- 自测模式 ----------------

function selftest() {
  const verifyRoot = process.env.ECCLAW_VERIFY_DIR || 'C:/Temp/ecclaw-verify';
  const base = path.join(verifyRoot, `e19-prepack-selftest-${process.pid}`);
  let pass = 0;
  let fail = 0;
  const failures = [];

  function ok(cond, label, detail) {
    if (cond) {
      pass++;
      return true;
    }
    fail++;
    failures.push(label + (detail ? ' :: ' + detail : ''));
    return false;
  }

  function makeTree(name, files) {
    const dir = path.join(base, name);
    for (const [rel, content] of Object.entries(files)) {
      const abs = path.join(dir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, content, 'utf8');
    }
    return dir;
  }

  fs.rmSync(base, { recursive: true, force: true });
  fs.mkdirSync(base, { recursive: true });

  try {
    // 1) 干净树：无违规
    const clean = makeTree('clean', {
      'electron/shared/types.ts': 'export const x = 1;\n',
      'electron/main/index.ts': 'export const y = 2;\n',
      'src/App.tsx': 'export const z = 3;\n',
    });
    const cleanViolations = collectViolations(clean);
    ok(cleanViolations.length === 0, 'clean.no_violation', JSON.stringify(cleanViolations));
    ok(
      cleanViolations.every((v) => v.path !== 'electron/shared/types.js'),
      'clean.no_types_js',
      JSON.stringify(cleanViolations.map((v) => v.path))
    );

    // 2) E18 事故复现：electron/shared/types.js 残留 ⇒ 命中两条理由
    const residue = makeTree('residue', {
      'electron/shared/types.ts': 'export const x = 1;\n',
      'electron/shared/types.js': 'exports.x = 1;\n',
    });
    const residueViolations = collectViolations(residue);
    ok(residueViolations.length === 1, 'residue.one_violation', JSON.stringify(residueViolations));
    const hit = residueViolations.find((v) => v.path === 'electron/shared/types.js');
    ok(!!hit, 'residue.path_exact', JSON.stringify(residueViolations.map((v) => v.path)));
    ok(
      !!hit && hit.reasons.includes('shared-contract-residue'),
      'residue.reason_shared_contract',
      hit ? JSON.stringify(hit.reasons) : 'no-hit'
    );
    ok(
      !!hit && hit.reasons.includes('shadows-ts-source'),
      'residue.reason_shadows_ts',
      hit ? JSON.stringify(hit.reasons) : 'no-hit'
    );

    // 3) E18 事故复现：electron/shared/clear-data.js 残留（另一个被删文件）
    const residue2 = makeTree('residue2', {
      'electron/shared/clear-data.ts': 'export const c = 1;\n',
      'electron/shared/clear-data.js': 'exports.c = 1;\n',
    });
    const residue2Violations = collectViolations(residue2);
    ok(
      residue2Violations.length === 1 && residue2Violations[0].path === 'electron/shared/clear-data.js',
      'residue2.clear_data_js',
      JSON.stringify(residue2Violations.map((v) => v.path))
    );

    // 4) 规则 A 独立生效：共享契约目录里的 .js 即便没有同名 .ts 也算违规
    const residue3 = makeTree('residue3', {
      'electron/shared/orphan.js': 'module.exports = 1;\n',
    });
    const residue3Violations = collectViolations(residue3);
    ok(residue3Violations.length === 1, 'residue3.orphan_js_flagged', JSON.stringify(residue3Violations));
    ok(
      residue3Violations[0] && !residue3Violations[0].reasons.includes('shadows-ts-source'),
      'residue3.only_shared_contract_reason',
      residue3Violations[0] ? JSON.stringify(residue3Violations[0].reasons) : 'no-hit'
    );

    // 5) 规则 B：src/ 下同名 .ts + .js ⇒ 违规（shadowing）
    const shadow = makeTree('shadow', {
      'src/lib/x.ts': 'export const x = 1;\n',
      'src/lib/x.js': 'exports.x = 1;\n',
    });
    const shadowViolations = collectViolations(shadow);
    ok(
      shadowViolations.length === 1 && shadowViolations[0].path === 'src/lib/x.js',
      'shadow.src_shadow_flagged',
      JSON.stringify(shadowViolations.map((v) => v.path))
    );

    // 6) 不误报：src/ 下无同名 .ts 的普通 .js
    const noShadow = makeTree('nonshadow', {
      'src/lib/plain.js': 'module.exports = 1;\n',
    });
    ok(collectViolations(noShadow).length === 0, 'nonshadow.not_flagged', JSON.stringify(collectViolations(noShadow)));

    // 7) 不误报：.mjs 不在口径内（仓内有大量 .mjs 自测）
    const mjs = makeTree('mjs', {
      'electron/shared/thing.mjs': 'export const t = 1;\n',
      'electron/main/x.selftest.mjs': 'console.log(1);\n',
    });
    ok(collectViolations(mjs).length === 0, 'mjs.not_flagged', JSON.stringify(collectViolations(mjs)));

    // 8) 违规项带证据字段：bytes / sha256 / mtime
    const withEvidence = makeTree('evidence', {
      'electron/shared/types.ts': 'export const x = 1;\n',
      'electron/shared/types.js': 'exports.x = 1;\n',
    });
    const evViolations = collectViolations(withEvidence);
    const ev = evViolations[0];
    ok(!!ev && typeof ev.bytes === 'number' && ev.bytes > 0, 'evidence.bytes', ev ? String(ev.bytes) : 'no-hit');
    ok(!!ev && /^[0-9a-f]{64}$/.test(ev.sha256), 'evidence.sha256', ev ? ev.sha256 : 'no-hit');
    ok(!!ev && !Number.isNaN(Date.parse(ev.mtime)), 'evidence.mtime', ev ? ev.mtime : 'no-hit');

    // 9) 扫描确定性：同一棵树两次扫描结果一致
    const det = collectViolations(residue);
    const det2 = collectViolations(residue);
    ok(
      JSON.stringify(det) === JSON.stringify(det2),
      'deterministic.same_result',
      JSON.stringify(det) + ' vs ' + JSON.stringify(det2)
    );

    // 10) CLI fail-closed：有残留 ⇒ exit 1
    const { spawnSync } = require('node:child_process');
    const scriptPath = path.join(__dirname, 'pre-package-check.cjs');
    const dirtyRun = spawnSync(process.execPath, [scriptPath, '--root=' + residue], { encoding: 'utf8' });
    ok(dirtyRun.status === 1, 'cli.dirty_exit_1', 'status=' + dirtyRun.status);
    ok(
      /出包前自检失败/.test(String(dirtyRun.stderr || '')),
      'cli.dirty_message',
      String(dirtyRun.stderr || '').slice(0, 200)
    );
    ok(
      /electron\/shared\/types\.js/.test(String(dirtyRun.stdout || '')),
      'cli.dirty_lists_path',
      String(dirtyRun.stdout || '').slice(0, 300)
    );

    // 11) CLI 干净 ⇒ exit 0
    const cleanRun = spawnSync(process.execPath, [scriptPath, '--root=' + clean], { encoding: 'utf8' });
    ok(cleanRun.status === 0, 'cli.clean_exit_0', 'status=' + cleanRun.status);

    // 12) 根目录不存在 ⇒ exit 2（不是 0，避免漏检被当成通过）
    const missingRun = spawnSync(process.execPath, [scriptPath, '--root=' + path.join(base, 'no-such-dir')], {
      encoding: 'utf8',
    });
    ok(missingRun.status === 2, 'cli.missing_root_exit_2', 'status=' + missingRun.status);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }

  console.log('--- pre-package-check selftest ---');
  for (const f of failures) console.log('[FAIL] ' + f);
  console.log('PASS=' + pass + ' FAIL=' + fail);
  process.exit(fail > 0 ? 1 : 0);
}

module.exports = { collectViolations, runPrePackageCheck, formatViolations, SHARED_CONTRACT_PREFIX, SCAN_ROOTS };

// 只有被直接执行时才跑 CLI（被 require 时只导出函数，否则会在导入方进程里直接退出）。
if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) {
    selftest();
  } else {
    runCli(argv);
  }
}
