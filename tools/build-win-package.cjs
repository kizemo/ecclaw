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

// 6) 验收清单
const appDir = path.join(outDir, 'win-unpacked', 'resources', 'app');
const mustHave = [
  ['out/main/index.js', path.join(appDir, 'out', 'main', 'index.js')],
  ['out/renderer/cert-warning.html', path.join(appDir, 'out', 'renderer', 'cert-warning.html')],
  ['out/preload/browser-tab.js', path.join(appDir, 'out', 'preload', 'browser-tab.js')],
  ['node_modules/openclaw/openclaw.mjs', path.join(appDir, 'node_modules', 'openclaw', 'openclaw.mjs')],
  ['resources/mcp/host-server.mjs', path.join(appDir, 'resources', 'mcp', 'host-server.mjs')],
  ['resources/canvas/canvas-tool.mjs', path.join(appDir, 'resources', 'canvas', 'canvas-tool.mjs')],
  ['resources/platform-packages/taobao/runtime.cjs', path.join(appDir, 'resources', 'platform-packages', 'taobao', 'runtime.cjs')],
];
const missing = mustHave.filter(([, p]) => !fs.existsSync(p)).map(([label]) => label);
const setup = fs
  .readdirSync(outDir)
  .filter((f) => f.endsWith('.exe'))
  .map((f) => path.join(outDir, f));

console.log('\n=== 验收清单 ===');
for (const [label, p] of mustHave) {
  console.log(`${fs.existsSync(p) ? 'OK  ' : 'MISS'} ${label}`);
}
console.log('\n=== 产物 ===');
for (const p of setup) console.log(p);
if (missing.length) {
  console.error(`\n缺少 ${missing.length} 项：${missing.join(', ')}`);
  process.exit(1);
}
console.log('\n打包完成。');
console.log(`免安装目录：${path.join(outDir, 'win-unpacked')}`);
console.log('内核冒烟（不要启 GUI）：');
console.log(`  set ELECTRON_RUN_AS_NODE=1 && "${path.join(outDir, 'win-unpacked', 'ecclaw.exe')}" --version`);
