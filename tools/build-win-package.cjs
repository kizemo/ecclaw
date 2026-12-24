#!/usr/bin/env node
// 打 Windows 安装包（NSIS .exe）。
//
// 为什么不直接在仓库根跑 electron-builder：
//   pnpm 默认 symlink 布局下，electron-builder 打包 node_modules 会丢传递依赖
//   （openclaw 有 66 个依赖）⇒ 先在临时目录做一份 hoisted 安装再打包。
//   本脚本只负责 staging，builder 配置在仓库根 electron-builder.yml。
//
// 用法：
//   pnpm dist                    = electron-vite build && node tools/build-win-package.cjs
//   node tools/build-win-package.cjs   （要求 out/ 已是最新构建产物）
//
// 环境变量：
//   ECCLAW_PACK_ROOT              staging 与产物根目录，默认 <仓库根>\release
//   ECCLAW_BUILDER_VERSION        electron-builder 版本，默认 26.18.0
//
// 产物在 <packRoot>\dist\ecclaw-<version>-setup.exe（NSIS 安装包）
// 与 <packRoot>\dist\win-unpacked\（免安装目录）。
// 铁律 24：打包产物与中间件一律留在项目目录内（默认 release/，已在 .gitignore），
// 禁写项目外（防误删有价值产物、便于清理）。发版时把 setup.exe 复制到 release\ 根。

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { runPrePackageCheck } = require('./pre-package-check.cjs');
const {
  runOutConsistencyCheck,
  runResourceConsistencyCheck,
  checkResourcesSourcePinning,
  runPackConsistencyCheck,
  runInstallerPayloadCheck,
} = require('./out-consistency-check.cjs');

const repoRoot = path.resolve(__dirname, '..');
const packRoot = process.env.ECCLAW_PACK_ROOT || path.join(repoRoot, 'release');
const staging = path.join(packRoot, 'staging');
const outDir = path.join(packRoot, 'dist');
const builderVersion = process.env.ECCLAW_BUILDER_VERSION || '26.18.0';

// pnpm 默认不执行依赖的 postinstall，原生依赖（@napi-rs/canvas / koffi / esbuild /
// openclaw / protobufjs / @google/genai）需要构建步骤，否则 pnpm 以 ERR_PNPM_IGNORED_BUILDS 报错。
// pnpm 12 已不读 package.json 里的 pnpm.onlyBuiltDependencies，这里用命令行开关放开构建脚本。
const allowAllBuilds = ['--config.dangerouslyAllowAllBuilds=true'];

const isWindows = process.platform === 'win32';

function run(command, args, cwd) {
  // cmd.exe 下命令行首段不能整体加引号（会被当成一个带空格的可执行名），只给带空格的参数加引号。
  const quote = (a) => (/\s/.test(a) ? `"${a}"` : a);
  const line = [command, ...args.map(quote)].join(' ');
  console.log(`\n> ${line}\n  (cwd=${cwd})`);
  const res = spawnSync(line, {
    cwd,
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      ELECTRON_BUILDER_CACHE: path.join(packRoot, 'eb-cache'),
    },
  });
  if (res.status !== 0) {
    console.error(`\n命令失败（exit ${res.status}）：${line}`);
    process.exit(res.status || 1);
  }
}

function assertFile(p, hint) {
  if (!fs.existsSync(p)) {
    console.error(`缺少 ${p}${hint ? `\n${hint}` : ''}`);
    process.exit(1);
  }
}

// 找本机现成的 electron 运行时（zip 优先，其次解压目录），避免打包时联网下载。
// electron-builder 的 electronDist 三种形态都吃：zip / 含 zip 的目录 / 已解压的 dist 目录。
function resolveLocalElectron() {
  const electronPkg = path.join(repoRoot, 'node_modules', 'electron', 'package.json');
  if (!fs.existsSync(electronPkg)) return null;
  const { version } = JSON.parse(fs.readFileSync(electronPkg, 'utf8'));
  const zipName = `electron-v${version}-win32-x64.zip`;
  const cacheRoot = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'electron', 'Cache') : null;
  if (cacheRoot && fs.existsSync(cacheRoot)) {
    for (const dir of fs.readdirSync(cacheRoot)) {
      const candidate = path.join(cacheRoot, dir, zipName);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  const dist = path.join(repoRoot, 'node_modules', 'electron', 'dist');
  if (fs.existsSync(path.join(dist, 'electron.exe'))) return dist;
  return null;
}

// 0) E19：出包前自检 —— 源码目录若有 side-emit 残留（.js 遮蔽 .ts），一律拦下不许打包。
//    背景：E18 取证坐实 `electron/shared/*.js` 残留曾被主仓构建当真源吃进去
//    （out/main/index.js 比干净克隆多 4,007 B）⇒ 「出包前确认无残留」必须由机器拦，不能只靠纪律。
const prePack = runPrePackageCheck({ root: repoRoot });
if (!prePack.ok) {
  console.error(
    `\n出包前自检未通过：源码目录存在 ${prePack.violations.length} 个残留文件，已中止打包。\n` +
      '处理办法：确认确属编译残留后删除（可由同名 .ts 逐字节再生），再重跑 `pnpm dist`。'
  );
  process.exit(1);
}

// 0.5) E20：out/ 与工作树一致性 —— 产物必须由当前源码构建出来，否则拦下不许打包。
//      背景：E18 结论的「后一半」—— 过去只断言 out/ 里那几个文件存在，不校验新鲜度，
//      于是「源码改了却没重新构建」会把陈旧产物静默打进安装包。
//      构建指纹清单（源码指纹 + 产物指纹）由 electron.vite.config.ts 的指纹插件在每个 target
//      构建结束时写入 .ecclaw-fingerprint/；这里逐文件核对，不一致即 fail-closed。
const outCheck = runOutConsistencyCheck({ root: repoRoot });
if (!outCheck.ok) {
  console.error(
    `\n出包前一致性检查未通过：发现 ${outCheck.problems.length} 项问题，已中止打包。\n` +
      outCheck.problems.map((p) => `  - [${p.kind}] ${p.target}：${p.message}`).join('\n') +
      '\n处理办法：重新构建（pnpm build）刷新构建指纹后再打包；产物被手改过则先删掉 out/ 重建。'
  );
  process.exit(1);
}

// 0.6) E21：resources/ 一致性 —— 资源不参与构建，由 electron-builder 直接打进安装包；
//      构建时指纹插件另写独立资源清单 .ecclaw-fingerprint/resources.json，这里逐文件核对，
//      不一致即拦下（拦在 staging 重建之前，零副作用）。
const resCheck = runResourceConsistencyCheck({ root: repoRoot });
if (!resCheck.ok) {
  console.error(
    `\n出包前资源一致性检查未通过：发现 ${resCheck.problems.length} 项问题，已中止打包。\n` +
      resCheck.problems.map((p) => `  - [${p.kind}] ${p.target}：${p.message}`).join('\n') +
      '\n处理办法：重新构建（pnpm build）刷新资源清单后再打包；资源被手改过则先还原，或确认改动后重建。'
  );
  process.exit(1);
}
// 0.7) E26：resources/ 来源钉死 —— electron-builder.yml 的 files 对 resources/ 只允许逐项列出已核对
//      顶层条目（禁 resources/**/* 这类顶层通配）；仓库 resources/ 每个真实顶层条目必须被正包含或
//      顶层整条排除（!resources/<条目>/**）裁决，运行期必需图标必须正包含。未登记的新目录/新文件
//      在这里拦下（拦在 staging 重建之前，零副作用），不许静默不进包也不许被整棵放行漏检。
const srcPinCheck = checkResourcesSourcePinning({ root: repoRoot });
if (!srcPinCheck.ok) {
  console.error(
    `\n出包前 resources 来源钉死检查未通过：发现 ${srcPinCheck.problems.length} 项问题，已中止打包。\n` +
      srcPinCheck.problems.map((p) => `  - [${p.kind}] ${p.target}：${p.message}`).join('\n') +
      '\n处理办法：把 resources/ 新增顶层条目登记进 electron-builder.yml files（逐项列已核对目录/文件），或写成 !resources/<条目>/** 明确不进包。'
  );
  process.exit(1);
}
// 1) 前置：构建产物必须是最新的
assertFile(path.join(repoRoot, 'out', 'main', 'index.js'), '先跑 `pnpm build`（或 `pnpm dist`）');
assertFile(path.join(repoRoot, 'out', 'renderer', 'cert-warning.html'));
assertFile(path.join(repoRoot, 'out', 'preload', 'browser-tab.js'));
assertFile(path.join(repoRoot, 'resources', 'icon.ico'));
assertFile(path.join(repoRoot, 'resources', 'mcp', 'host-server.mjs'));
assertFile(path.join(repoRoot, 'resources', 'canvas', 'canvas-tool.mjs'));
assertFile(path.join(repoRoot, 'resources', 'platform-packages', 'taobao', 'runtime.cjs'));

// 2) 清空并重建 staging
fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });
fs.cpSync(path.join(repoRoot, 'out'), path.join(staging, 'out'), { recursive: true });
fs.cpSync(path.join(repoRoot, 'resources'), path.join(staging, 'resources'), { recursive: true });
fs.cpSync(path.join(repoRoot, 'electron-builder.yml'), path.join(staging, 'electron-builder.yml'));
// C74：afterPack 钩子（electron-builder.yml 里 afterPack 路径相对 staging 解析）
fs.mkdirSync(path.join(staging, 'tools'), { recursive: true });
fs.cpSync(path.join(repoRoot, 'tools', 'after-pack-trim.cjs'), path.join(staging, 'tools', 'after-pack-trim.cjs'));
// C75：nsis.include 自定义 installer nsh（electron-builder.yml 里路径相对 staging 解析）
fs.cpSync(
  path.join(repoRoot, 'tools', 'nsis-custom-check-app-running.nsh'),
  path.join(staging, 'tools', 'nsis-custom-check-app-running.nsh')
);
if (fs.existsSync(path.join(repoRoot, 'pnpm-lock.yaml'))) {
  fs.cpSync(path.join(repoRoot, 'pnpm-lock.yaml'), path.join(staging, 'pnpm-lock.yaml'));
}

// 3) staging 专用 package.json —— 只留运行时真正需要的字段
const repoPkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
const stagePkg = {
  name: repoPkg.name,
  version: repoPkg.version,
  private: false,
  description: repoPkg.description,
  author: repoPkg.author,
  homepage: repoPkg.homepage,
  repository: repoPkg.repository,
  main: repoPkg.main,
  scripts: { start: 'electron .' },
  dependencies: repoPkg.dependencies,
};
fs.writeFileSync(path.join(staging, 'package.json'), `${JSON.stringify(stagePkg, null, 2)}\n`, 'utf8');

// 4) hoisted 安装生产依赖（扁平 node_modules，electron-builder 才不会丢传递依赖）
run('pnpm', ['install', '--prod', '--config.node-linker=hoisted', ...allowAllBuilds], staging);

// 5) 打包
//    electron 本体优先用本机已有的 zip / 解压目录（electron-builder 的 electronDist），
//    否则它会从 GitHub 下载 —— 走本机代理时实测只有 ~9KB/s，一个 158MB 的包要几小时。
fs.mkdirSync(outDir, { recursive: true });
const forwardOut = outDir.replace(/\\/g, '/');
const builderArgs = ['--win', 'nsis', '--publish', 'never', `--config.directories.output=${forwardOut}`];
const localElectron = resolveLocalElectron();
if (localElectron) {
  builderArgs.push(`--config.electronDist=${localElectron.replace(/\\/g, '/')}`);
  console.log(`\n使用本机 electron：${localElectron}`);
} else {
  console.warn('\n未找到本机 electron 包 —— electron-builder 将联网下载（走代理会很慢）。');
}
run(`pnpm dlx electron-builder@${builderVersion}`, builderArgs, staging);

// 5.5) E22：安装包 ↔ 清单 —— 刚产出的 win-unpacked/resources/app 里的 out/ 与 resources/
//      必须逐文件就是构建时刻登记的那份（E11 排除的三类瘦身资源按口径不计入期望、出现即违规）。
//      出包后核对：拦下时安装包已生成但流程以 exit 1 失败，不许把漂移的包当成功产物（fail-closed）。
const appDir = path.join(outDir, 'win-unpacked', 'resources', 'app');
const packCheck = runPackConsistencyCheck({ root: repoRoot, appDir });
if (!packCheck.ok) {
  console.error(
    `\n出包后安装包一致性检查未通过：发现 ${packCheck.problems.length} 项问题，出包失败。\n` +
      packCheck.problems.map((p) => `  - [${p.kind}] ${p.target}：${p.message}`).join('\n') +
      '\n处理办法：删除 win-unpacked 重跑出包；若清单本身陈旧，先重新构建（pnpm build）刷新清单再出包。'
  );
  process.exit(1);
}

// 5.6) E23：安装包内部载荷 ↔ 清单 —— 刚产出的 NSIS setup.exe 里的 $PLUGINSDIR\app-64.zip
//      解包后同样逐文件核对 out/ 与 resources/（与 5.5 同一套清单口径）；不一致即 fail-closed。
const setupExeForCheck = fs
  .readdirSync(outDir)
  .filter((f) => f.endsWith('.exe'))
  .sort()
  .map((f) => path.join(outDir, f))
  .pop();
const payloadCheck = runInstallerPayloadCheck({ root: repoRoot, setupExe: setupExeForCheck });
if (!payloadCheck.ok) {
  console.error(
    `\n出包后安装包内部载荷一致性检查未通过：发现 ${payloadCheck.problems.length} 项问题，出包失败。\n` +
      payloadCheck.problems.map((p) => `  - [${p.kind}] ${p.target}：${p.message}`).join('\n') +
      '\n处理办法：删除 dist 重跑出包；检查本机 7-Zip（可用 ECCLAW_7Z_EXE 指定）；若清单陈旧先重新构建刷新清单。'
  );
  process.exit(1);
}

// 6) 验收清单
const mustHave = [
  ['out/main/index.js', path.join(appDir, 'out', 'main', 'index.js')],
  ['out/renderer/cert-warning.html', path.join(appDir, 'out', 'renderer', 'cert-warning.html')],
  ['out/preload/browser-tab.js', path.join(appDir, 'out', 'preload', 'browser-tab.js')],
  ['node_modules/openclaw/openclaw.mjs', path.join(appDir, 'node_modules', 'openclaw', 'openclaw.mjs')],
  ['resources/mcp/host-server.mjs', path.join(appDir, 'resources', 'mcp', 'host-server.mjs')],
  ['resources/canvas/canvas-tool.mjs', path.join(appDir, 'resources', 'canvas', 'canvas-tool.mjs')],
  ['resources/platform-packages/taobao/runtime.cjs', path.join(appDir, 'resources', 'platform-packages', 'taobao', 'runtime.cjs')],
  // E8：参考图 OCR 的生产运行时。必须随包发布（creative-panel.ts 直接 require 它），
  // 但 electron-builder 会对嵌套 node_modules 自动插入 '!**/node_modules/**' 把它整棵挡掉
  // （见 electron-builder.yml files 段注释）。这两条是回归护栏：运行时再被排除，打包必须失败。
  [
    'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json',
    path.join(appDir, 'resources', 'ecommerce', 'vendor', 'ocr', 'node', 'node_modules', 'tesseract.js', 'package.json'),
  ],
  [
    'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
    path.join(
      appDir,
      'resources',
      'ecommerce',
      'vendor',
      'ocr',
      'node',
      'node_modules',
      'tesseract.js-core',
      'tesseract-core-lstm.wasm.js'
    ),
  ],
];
const missing = mustHave.filter(([, p]) => !fs.existsSync(p)).map(([label]) => label);

// E11（瘦身护栏）：渲染层 OCR 资产**不得**进安装包。
// 仓库内保留（E5 门禁校验 sha256），但产品 OCR 走主进程 Node 运行时
// （creative-panel.ts → node/anchor.cjs → node_modules/tesseract.js-core 自带 wasm），
// 浏览器端那套（core/*.wasm.js + tesseract.min.js + worker.min.js ≈ 7.71 MiB）无任何引用。
// 若将来真要做渲染层 OCR，必须先改 E11 口径 + E5 门禁，再删掉这里的负向断言。
const mustNotHave = [
  ['resources/ecommerce/vendor/ocr/core/tesseract-core-lstm.wasm.js'],
  ['resources/ecommerce/vendor/ocr/core/tesseract-core-simd-lstm.wasm.js'],
  ['resources/ecommerce/vendor/ocr/tesseract.min.js'],
  ['resources/ecommerce/vendor/ocr/worker.min.js'],
];
const leaked = mustNotHave
  .filter(([label]) => fs.existsSync(path.join(appDir, ...label.split('/'))))
  .map(([label]) => label);
const setup = fs
  .readdirSync(outDir)
  .filter((f) => f.endsWith('.exe'))
  .map((f) => path.join(outDir, f));

console.log('\n=== 验收清单 ===');
for (const [label, p] of mustHave) {
  console.log(`${fs.existsSync(p) ? 'OK  ' : 'MISS'} ${label}`);
}
console.log('\n=== 瘦身负向清单（E11：渲染层 OCR 资产不得进包）===');
for (const [label] of mustNotHave) {
  const present = fs.existsSync(path.join(appDir, ...label.split('/')));
  console.log(`${present ? 'LEAK' : 'OK  '} ${label}`);
}
console.log('\n=== 产物 ===');
for (const p of setup) console.log(p);
if (missing.length) {
  console.error(`\n缺少 ${missing.length} 项：${missing.join(', ')}`);
  process.exit(1);
}
if (leaked.length) {
  console.error(
    `\n瘦身口径被破坏：${leaked.length} 项渲染层 OCR 资产仍在包内：${leaked.join(', ')}\n` +
      '若确需渲染层 OCR，先改 E11 口径与 E5 门禁，再删掉本断言。'
  );
  process.exit(1);
}
console.log('\n打包完成。');
console.log(`免安装目录：${path.join(outDir, 'win-unpacked')}`);
console.log('内核冒烟（不要启 GUI）：');
console.log(`  set ELECTRON_RUN_AS_NODE=1 && "${path.join(outDir, 'win-unpacked', 'ecclaw.exe')}" --version`);
