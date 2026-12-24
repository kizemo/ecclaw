#!/usr/bin/env node
// out/ 与工作树一致性检查（E20 新增）。
//
// 为什么要有它（E18 结论的「后一半」）：
//   E19 拦住了「源码目录有 side-emit 残留」；剩下的一半是「出包用的 out/ 是不是当前源码构建出来的」。
//   `tools/build-win-package.cjs` 过去只断言 out/ 里那几个文件**存在**，不校验**新鲜度**
//   ⇒ 工作树改了源码却没重新构建时，打出来的包是旧产物，机器却看不出来。
//   E18 用「主仓重建 vs 干净克隆重建」证明过产物确实会不同（out/main/index.js 多 4,007 B），
//   但那是人工取证流程；本轮把它变成**机器闸门**。
//
// 机制（fail-closed）：
//   构建期：electron.vite.config.ts 里的指纹插件在每个 target 构建结束后跑本脚本 `--write --target=<name>`，
//           落盘 `.ecclaw-fingerprint/<target>.json`：
//             source   —— 构建输入（src/ electron/ + 构建配置）的逐文件 sha256 与总指纹
//             artifact —— 该 target 产物目录（out/main 等）的逐文件 sha256 与总指纹
//   出包期：本脚本把「当前工作树」与「清单」逐文件比对：
//             源码变了没重建 ⇒ source 指纹不符   ⇒ 拦
//             产物被手改/被换 ⇒ artifact 指纹不符 ⇒ 拦
//             清单缺失（out/ 不是当前构建流程产出）⇒ 拦
//   指纹算法与本文件自身都进 source 指纹 ⇒ 改了算法必须重建，不存在「新旧算法混用」的假绿。
//
// 成本（实测，见 docs/ecommerce-integration/ec-20-out-consistency-guard.md）：
//   src 42ms + electron 40ms + out 28ms ≈ 0.11 s/次（对比「干净克隆 + 全量重建」= 分钟级）。
//
// 用法：
//   node tools/out-consistency-check.cjs                          # 检查当前仓库；不一致即 exit 1
//   node tools/out-consistency-check.cjs --root=<dir>             # 检查任意目录
//   node tools/out-consistency-check.cjs --write --target=main    # 构建插件调用：写清单
//   node tools/out-consistency-check.cjs --selftest               # 自测（夹具在 C:/Temp/ecclaw-verify）
//
// 退出码：0 = 一致；1 = 不一致（有拦截项）；2 = 查不了（目录不存在 / 未知 target）——
//         「查不了」绝不记 0，避免漏检被当成通过。

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const repoRoot = path.resolve(__dirname, '..');

// 构建输入：源码目录 + 构建配置 + 本工具自身。改其中任何一个都必须重新构建。
const SOURCE_INPUTS = [
  'src',
  'electron',
  'package.json',
  'electron.vite.config.ts',
  'tsconfig.json',
  'tsconfig.node.json',
  'tsconfig.web.json',
  'tools/out-consistency-check.cjs',
];

// 构建产物分区（与 electron-vite 的 main / preload / renderer 三个 target 一一对应）
const TARGETS = [
  { name: 'main', dir: 'out/main' },
  { name: 'preload', dir: 'out/preload' },
  { name: 'renderer', dir: 'out/renderer' },
];

// 构建指纹清单目录（仓库根，.gitignore 已忽略；不入库、不进安装包）
const MANIFEST_DIR = '.ecclaw-fingerprint';

// E21：resources/ 一致性 —— 独立资源清单（.ecclaw-fingerprint/resources.json）。
// 为什么独立、不进 SOURCE_INPUTS：resources/ 不参与 electron-vite 构建（由 electron-builder.yml
// 直接拷进安装包）⇒ 塞进源码指纹会造「改资源即报未重建、但重建也不变」的假漂移源。
// 独立清单只证明一件事：本次构建时刻登记的 resources/ 树 == 出包时刻的 resources/ 树。
const RESOURCE_INPUTS = ['resources'];
const RESOURCE_MANIFEST_NAME = 'resources';

// 遍历时跳过的目录名（源码/产物指纹用）
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'release', 'out', MANIFEST_DIR]);
// E21：resources/ 扫描不能跳过 node_modules —— resources/ecommerce/vendor/ocr/node/node_modules/**
// 是 tesseract.js 运行时，electron-builder.yml 显式 include、要随包发布；跳了就是真实漏检。
// 只排除版本库元数据目录，其余一律纳入清单。
const RESOURCE_SKIP_DIRS = new Set(['.git']);

// E22：安装包 ↔ 清单 —— 出包完成后核对 win-unpacked/resources/app 里的 out/ 与 resources/
// 是否逐文件就是构建时刻登记的那份（清单 = .ecclaw-fingerprint/{main,preload,renderer,resources}.json）。
// E11 瘦身口径：以下资源按 electron-builder.yml 末尾三条 `!` 排除**不进安装包**（仓库内仍保留），
// 所以「期望进包集合」= 资源清单文件 − 本排除表；进包目录里若出现它们（或任何清单外文件）即违规。
// 口径必须与 electron-builder.yml 的 `!` 排除一一对应（电商族门禁 e22.excludes_match_builder_yml 看守）。
const PACK_EXCLUDED_RESOURCE_PREFIXES = ['resources/ecommerce/vendor/ocr/core/'];
const PACK_EXCLUDED_RESOURCE_FILES = [
  'resources/ecommerce/vendor/ocr/tesseract.min.js',
  'resources/ecommerce/vendor/ocr/worker.min.js',
];

function isPackExcludedResource(relPath) {
  if (PACK_EXCLUDED_RESOURCE_FILES.includes(relPath)) return true;
  return PACK_EXCLUDED_RESOURCE_PREFIXES.some((prefix) => relPath.startsWith(prefix));
}

// E22：electron-builder@26.18.0 打包时对 node_modules 的**确定性裁剪**（真实出包实测坐实：
// resources/ 下 vendored node_modules 有 9 个文件被裁掉、6 个 package.json 被重写）。
// 源码出处：app-builder-lib/out/fileMatcher.js（excludedNames / excludedExts）·
// util/NodeModuleCopyHelper.js（excludedFiles · excludedExts 用 name.endsWith 匹配）·
// out/fileTransformer.js（cleanupPackageJson：删 `_` 开头 / 元数据键 / keywords / bugs / babel）。
// 只建模「出包实测观察到」的规则；若 electron-builder 升版改了规则，比对会报漂移并点名文件，
// 届时按新实况更新本表（fail-closed，不得默默放过）。
// E25 补充：同包的 topLevelExcludedFiles（见下方 EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES）只作用于
// app 顶层 node_modules（NodeModuleCopyHelper.collectNodeModules），**不作用于** resources/** 下的
// 嵌套 vendored node_modules —— 实包保留那些顶层条目，故本作用域的排除表不在 resources 路径生效。
const EB_NODE_MODULE_EXCLUDED_NAMES = new Set([
  '.git', '.hg', '.svn', 'CVS', 'RCS', 'SCCS', '__pycache__', '.DS_Store', 'thumbs.db',
  '.gitignore', '.gitkeep', '.gitattributes', '.npmignore', '.idea', '.vs', '.flowconfig',
  '.jshintrc', '.eslintrc', '.circleci', '.yarn-integrity', '.yarn-metadata.json',
  'yarn-error.log', 'yarn.lock', 'package-lock.json', 'npm-debug.log', 'pnpm-lock.yaml',
  'bun.lock', 'bun.lockb', 'appveyor.yml', '.travis.yml', 'circle.yml', '.nyc_output',
  '.husky', '.github', 'electron-builder.env',
  // NodeModuleCopyHelper.excludedFiles 追加项
  'CHANGELOG.md', 'ChangeLog', 'changelog.md', 'Changelog.md', 'Changelog', 'binding.gyp', 'node_gyp_bins',
]);
const EB_NODE_MODULE_EXCLUDED_NAME_SUFFIXES = [
  'iml', 'hprof', 'orig', 'pyc', 'pyo', 'rbc', 'swp', 'csproj', 'sln', 'suo', 'xproj', 'cc',
  'd.ts', 'mk', 'a', 'o', 'obj', 'forge-meta',
];
const EB_NODE_MODULE_IGNORED_PKG_KEYS = new Set([
  'dist', 'gitHead', 'build', 'jspm', 'ava', 'xo', 'nyc', 'eslintConfig', 'contributors',
  'bundleDependencies', 'tags',
]);

function isNodeModulePath(relPath) {
  return relPath.includes('/node_modules/');
}

// E25：electron-builder@26.18.0 `app-builder-lib/out/util/NodeModuleCopyHelper.js` 的
// topLevelExcludedFiles —— 只在 collectNodeModules 拷贝 **app 顶层 node_modules** 的生产依赖时，
// 对每个依赖模块目录的顶层条目（isTopLevel = dirPath === depPath）生效。
// 实测边界（E25）：ecclaw 的嵌套 vendored node_modules（resources/…/node/node_modules/**）走的是
// fileMatcher 普通文件复制路径，只吃 excludedNames / excludedExts，**不吃** 本表 ⇒ 实包里
// 8 个模块的 12 个顶层条目（README.md / test / examples / karma.conf.js 等）确实保留。
// ⇒ 本表只在 `<app 根>/node_modules/…` 路径上生效；`resources/**` 下一律返回 false。
const EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES = new Set([
  'karma.conf.js', '.coveralls.yml', 'README.md', 'readme.markdown', 'README', 'readme.md',
  'Readme.md', 'Readme', 'readme', 'test', 'tests', '__tests__', 'powered-test', 'example',
  'examples', '.bin',
]);
// 同函数里的特例：moduleName === 'libui-node' 时追加 build / docs / src
const EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES = new Set(['build', 'docs', 'src']);

function isExcludedByElectronBuilderNodeModuleTopLevel(relPath) {
  if (!relPath.startsWith('node_modules/')) return false;
  const segs = relPath.split('/');
  let nmIdx = -1;
  for (let i = 0; i < segs.length; i++) if (segs[i] === 'node_modules') nmIdx = i;
  if (nmIdx < 0) return false;
  let modIdx = nmIdx + 1;
  if (segs[modIdx] && segs[modIdx].startsWith('@')) modIdx += 1;
  const nameIdx = modIdx + 1;
  if (segs.length <= nameIdx) return false;
  const moduleName = segs[modIdx];
  const name = segs[nameIdx];
  if (EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES.has(name)) return true;
  return moduleName === 'libui-node' && EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES.has(name);
}

function isExcludedByElectronBuilderNodeModule(relPath) {
  if (isExcludedByElectronBuilderNodeModuleTopLevel(relPath)) return true;
  if (!isNodeModulePath(relPath)) return false;
  const name = relPath.slice(relPath.lastIndexOf('/') + 1);
  if (name.startsWith('._')) return true;
  if (EB_NODE_MODULE_EXCLUDED_NAMES.has(name)) return true;
  return EB_NODE_MODULE_EXCLUDED_NAME_SUFFIXES.some((ext) => name.endsWith(ext));
}

// 复现 electron-builder cleanupPackageJson（非主 package.json / removePackageScripts:false / removePackageKeywords 默认 true）。
// 返回「裁剪后序列化文本」；未发生删除时返回 null（electron-builder 保持原文件字节不变）。
function transformNodeModulePackageJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const deps = data.dependencies;
  const isRemoveBabel =
    deps != null && typeof deps === 'object' && !Object.keys(deps).some((k) => k.startsWith('babel'));
  let changed = false;
  for (const prop of Object.keys(data)) {
    if (
      prop[0] === '_' ||
      EB_NODE_MODULE_IGNORED_PKG_KEYS.has(prop) ||
      prop === 'keywords' ||
      prop === 'bugs' ||
      (isRemoveBabel && prop === 'babel')
    ) {
      delete data[prop];
      changed = true;
    }
  }
  return changed ? JSON.stringify(data, null, 2) : null;
}

// E26：resources/ 来源钉死 —— electron-builder.yml 的 files 列表对 resources/ 不再用顶层通配
// （旧写法 resources/**/* 会把 resources/ 根下任何新增条目静默打进包），改为逐项列出已核对顶层条目。
// 规则（由 evaluateResourcesSourcePinning / checkResourcesSourcePinning 判定）：
//   1) 正包含模式里 resources/ 后第一段必须是字面量（禁 * ? [ { 与整棵 resources 写法）；
//   2) 整棵排除 resources 或顶层通配排除同样违规（会把运行期必需图标一起排掉）；
//   3) 仓库 resources/ 下每个真实顶层条目必须被「正包含」或「顶层整条排除（!resources/<条目>/**）」裁决，
//      未被裁决即违规（防新目录/新文件既不进包也不报错）；
//   4) 运行期必需项（窗口图标 icon.ico / icon.png，electron/main/index.ts createWindow 读取）
//      必须以正包含出现。
const EB_RESOURCE_REQUIRED_INCLUDES = ['resources/icon.ico', 'resources/icon.png'];

// 只解析 electron-builder.yml 的顶层 `files:` 列表块（每项一行 `- <pattern>`，到下一个顶层键为止）。
function parseElectronBuilderFilesBlock(ymlText) {
  const lines = String(ymlText || '').split(/\r?\n/);
  const patterns = [];
  let inFiles = false;
  for (const line of lines) {
    if (!inFiles) {
      if (/^files:\s*$/.test(line)) inFiles = true;
      continue;
    }
    if (/^\s*$/.test(line) || /^\s*#/.test(line)) continue;
    const m = line.match(/^\s*-\s+(.*)$/);
    if (!m) break;
    let item = m[1].trim();
    if (item.startsWith("'")) {
      const end = item.indexOf("'", 1);
      item = end > 0 ? item.slice(1, end) : item.slice(1);
    } else if (item.startsWith('"')) {
      const end = item.indexOf('"', 1);
      item = end > 0 ? item.slice(1, end) : item.slice(1);
    } else {
      item = item.replace(/\s+#.*$/, '').trim();
    }
    if (item) patterns.push(item);
  }
  return patterns;
}

function evaluateResourcesSourcePinning({ filesPatterns = [], topLevelEntries = [] } = {}) {
  const problems = [];
  const positives = [];
  const excludedWholeTop = new Set();
  for (const raw of filesPatterns) {
    if (typeof raw !== 'string') continue;
    const negative = raw.startsWith('!');
    const body = negative ? raw.slice(1) : raw;
    if (body !== 'resources' && !body.startsWith('resources/')) continue;
    const rest = body === 'resources' ? '' : body.slice('resources/'.length);
    const segs = rest === '' ? [] : rest.split('/');
    const first = segs[0] || '';
    if (first === '' || /[*?[{]/.test(first)) {
      problems.push({
        kind: negative ? 'resources-broad-exclude' : 'resources-broad-include',
        target: 'resources',
        pattern: raw,
        message: negative
          ? `files 中出现整棵/顶层通配排除 resources：${raw}`
          : `resources/ 来源未钉死：files 中出现整棵/顶层通配 ${raw}（应逐项列已核对顶层条目）`,
      });
      continue;
    }
    if (negative) {
      if (segs.length === 1 || (segs.length === 2 && segs[1] === '**')) excludedWholeTop.add(first);
      continue;
    }
    positives.push({ raw, top: first, segs });
  }

  for (const req of EB_RESOURCE_REQUIRED_INCLUDES) {
    if (!positives.some((p) => p.raw === req)) {
      problems.push({
        kind: 'resources-required-include-missing',
        target: 'resources',
        pattern: req,
        message: `运行期必需资源未被正包含：${req}`,
      });
    }
  }

  const normalizedEntries = topLevelEntries
    .map((e) => (typeof e === 'string' ? { name: e, isDir: true } : { name: e && e.name, isDir: !!(e && e.isDir) }))
    .filter((e) => e.name && e.name !== '.git');
  for (const entry of normalizedEntries) {
    if (excludedWholeTop.has(entry.name)) continue;
    const covered = positives.some((p) => {
      if (p.top !== entry.name) return false;
      if (entry.isDir) return p.segs.length >= 2;
      return p.segs.length === 1 && p.raw === `resources/${entry.name}`;
    });
    if (!covered) {
      problems.push({
        kind: 'resources-top-level-uncovered',
        target: 'resources',
        pattern: `resources/${entry.name}`,
        message: entry.isDir
          ? `resources/${entry.name}/ 未被 electron-builder files 正包含，也未显式整条排除 —— 请登记到 electron-builder.yml，或写成 !resources/${entry.name}/** 明确不进包`
          : `resources/${entry.name} 未被 electron-builder files 正包含，也未显式排除 —— 请登记或排除`,
      });
    }
  }

  return {
    ok: problems.length === 0,
    problems,
    includePatterns: positives.map((p) => p.raw),
    excludedWholeTop: Array.from(excludedWholeTop),
    topLevelEntries: normalizedEntries,
  };
}

function checkResourcesSourcePinning({ root = repoRoot, quiet = true } = {}) {
  const ymlPath = path.join(root, 'electron-builder.yml');
  if (!fs.existsSync(ymlPath)) {
    const problems = [
      { kind: 'builder-yml-missing', target: 'resources', message: `缺少 electron-builder 配置：${ymlPath}` },
    ];
    if (!quiet) console.error(formatProblems(problems));
    return { ok: false, problems, includePatterns: [], excludedWholeTop: [], topLevelEntries: [] };
  }
  const filesPatterns = parseElectronBuilderFilesBlock(fs.readFileSync(ymlPath, 'utf8'));
  const resDir = path.join(root, 'resources');
  let topLevelEntries = [];
  let dirMissing = false;
  if (fs.existsSync(resDir)) {
    topLevelEntries = fs
      .readdirSync(resDir, { withFileTypes: true })
      .filter((d) => d.name !== '.git')
      .map((d) => ({ name: d.name, isDir: d.isDirectory() }));
  } else {
    dirMissing = true;
  }
  const result = evaluateResourcesSourcePinning({ filesPatterns, topLevelEntries });
  if (dirMissing) {
    result.problems.push({ kind: 'resources-dir-missing', target: 'resources', message: `缺少 resources 目录：${resDir}` });
    result.ok = false;
  }
  if (!quiet) {
    console.log(`=== resources/ 来源钉死检查 · root=${root} ===`);
    if (result.ok) {
      console.log(
        `OK：resources/ 顶层 ${topLevelEntries.length} 个条目全部被 electron-builder files 显式裁决（${result.includePatterns.length} 条资源正包含模式）。`
      );
    } else {
      console.error(formatProblems(result.problems));
    }
  }
  return result;
}

function fingerprintOfFiles(files) {
  return crypto
    .createHash('sha256')
    .update(files.map((f) => `${f.path}\0${f.bytes}\0${f.sha256}`).join('\n'))
    .digest('hex');
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function walkTree(abs, rel, out, skipDirs = SKIP_DIRS) {
  let st;
  try {
    st = fs.statSync(abs);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    let entries;
    try {
      entries = fs.readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const e of entries) {
      const childAbs = path.join(abs, e.name);
      const childRel = `${rel}/${e.name}`;
      if (e.isDirectory()) {
        if (skipDirs.has(e.name)) continue;
        walkTree(childAbs, childRel, out, skipDirs);
      } else if (e.isFile()) {
        let size = 0;
        try {
          size = fs.statSync(childAbs).size;
        } catch {
          continue;
        }
        out.push({ path: childRel, abs: childAbs, bytes: size });
      }
    }
  } else if (st.isFile()) {
    out.push({ path: rel, abs, bytes: st.size });
  }
}

function sha256File(abs) {
  return crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
}

// 树指纹 = 对「相对路径\0字节数\0内容 sha256」逐行排序后再哈希（与文件顺序、遍历顺序无关）
function computeTreeFingerprint(rootAbs, relItems, skipDirs = SKIP_DIRS) {
  const collected = [];
  for (const rel of relItems) walkTree(path.join(rootAbs, rel), rel, collected, skipDirs);
  collected.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const files = collected.map((f) => ({ path: f.path, bytes: f.bytes, sha256: sha256File(f.abs) }));
  const digest = crypto
    .createHash('sha256')
    .update(files.map((f) => `${f.path}\0${f.bytes}\0${f.sha256}`).join('\n'))
    .digest('hex');
  return { fingerprint: digest, files };
}

function manifestPath(rootAbs, targetName) {
  return path.join(rootAbs, MANIFEST_DIR, `${targetName}.json`);
}

function readManifest(rootAbs, targetName) {
  try {
    const obj = JSON.parse(fs.readFileSync(manifestPath(rootAbs, targetName), 'utf8'));
    if (!obj || typeof obj !== 'object' || !obj.source || !obj.artifact) return null;
    return obj;
  } catch {
    return null;
  }
}

// E21：读资源清单（缺失 / 坏 JSON / 结构不对一律返回 null ⇒ 出包检查当违规）
function readResourcesManifest(rootAbs) {
  try {
    const obj = JSON.parse(fs.readFileSync(manifestPath(rootAbs, RESOURCE_MANIFEST_NAME), 'utf8'));
    if (!obj || typeof obj !== 'object' || obj.kind !== 'resources' || !obj.resources) return null;
    if (typeof obj.resources.fingerprint !== 'string' || !Array.isArray(obj.resources.files)) return null;
    return obj;
  } catch {
    return null;
  }
}

// E21：写资源清单（构建插件在 main 构建结束时调用；记录「当时的 resources/ 树」）
function writeResourcesManifest(rootAbs, { quiet = true } = {}) {
  const resources = computeTreeFingerprint(rootAbs, RESOURCE_INPUTS, RESOURCE_SKIP_DIRS);
  const manifest = {
    kind: 'resources',
    writtenAt: new Date().toISOString(),
    tool: 'tools/out-consistency-check.cjs',
    resources,
  };
  const p = manifestPath(rootAbs, RESOURCE_MANIFEST_NAME);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  if (!quiet) {
    console.log(
      `已写资源一致性清单：${toPosix(path.relative(rootAbs, p))}（resources=${resources.fingerprint.slice(0, 16)}… ${resources.files.length} 个文件）`
    );
  }
  return { ok: true, path: p, resources };
}

// 写清单：构建插件在 target 构建结束后调用（写的是「刚刚构建出来的 out/」+「当时的源码」）
function writeManifest(rootAbs, targetName, { quiet = true } = {}) {
  const target = TARGETS.find((t) => t.name === targetName);
  if (!target) {
    return {
      ok: false,
      error: `未知 target：${targetName}（可选：${TARGETS.map((t) => t.name).join(' / ')}）`,
    };
  }
  const source = computeTreeFingerprint(rootAbs, SOURCE_INPUTS);
  const artifact = computeTreeFingerprint(rootAbs, [target.dir]);
  const manifest = {
    target: target.name,
    artifactDir: target.dir,
    writtenAt: new Date().toISOString(),
    tool: 'tools/out-consistency-check.cjs',
    source,
    artifact,
  };
  const p = manifestPath(rootAbs, target.name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  if (!quiet) {
    console.log(
      `已写构建指纹清单：${toPosix(path.relative(rootAbs, p))}（source=${source.fingerprint.slice(0, 16)}… artifact=${artifact.fingerprint.slice(0, 16)}…）`
    );
  }
  return { ok: true, path: p, source, artifact };
}

function diffFileLists(oldFiles, newFiles) {
  const oldMap = new Map((oldFiles || []).map((f) => [f.path, f]));
  const newMap = new Map((newFiles || []).map((f) => [f.path, f]));
  const changed = [];
  const added = [];
  const removed = [];
  for (const [p, f] of newMap) {
    const prev = oldMap.get(p);
    if (!prev) added.push(p);
    else if (prev.sha256 !== f.sha256) changed.push(p);
  }
  for (const p of oldMap.keys()) if (!newMap.has(p)) removed.push(p);
  changed.sort();
  added.sort();
  removed.sort();
  return { changed, added, removed };
}

// ---------------- 对外接口 ----------------

// 出包前一致性主入口：返回 { ok, problems }，不退出进程（由调用方决定怎么拦）。
function runOutConsistencyCheck({ root = repoRoot, quiet = false } = {}) {
  const problems = [];
  const details = [];
  const source = computeTreeFingerprint(root, SOURCE_INPUTS);

  for (const target of TARGETS) {
    const manifest = readManifest(root, target.name);
    if (!manifest) {
      problems.push({
        kind: 'manifest-missing',
        target: target.name,
        message: `缺少构建指纹清单（${MANIFEST_DIR}/${target.name}.json）—— ${target.dir} 未经当前构建流程产出`,
        changed: [],
        added: [],
        removed: [],
      });
      continue;
    }
    const srcDiff = diffFileLists(manifest.source.files, source.files);
    const sourceOk = manifest.source.fingerprint === source.fingerprint;
    if (!sourceOk) {
      problems.push({
        kind: 'source-drift',
        target: target.name,
        message: `构建输入已变更但产物未重建（清单 source=${manifest.source.fingerprint.slice(0, 16)}… 当前=${source.fingerprint.slice(0, 16)}…）`,
        changed: srcDiff.changed,
        added: srcDiff.added,
        removed: srcDiff.removed,
      });
    }
    const artifact = computeTreeFingerprint(root, [target.dir]);
    const artDiff = diffFileLists(manifest.artifact.files, artifact.files);
    const artifactOk = manifest.artifact.fingerprint === artifact.fingerprint;
    if (!artifactOk) {
      problems.push({
        kind: 'artifact-drift',
        target: target.name,
        message: `产物与清单不符（清单 artifact=${manifest.artifact.fingerprint.slice(0, 16)}… 当前=${artifact.fingerprint.slice(0, 16)}…）`,
        changed: artDiff.changed,
        added: artDiff.added,
        removed: artDiff.removed,
      });
    }
    details.push({ target: target.name, sourceOk, artifactOk, files: artifact.files.length });
  }

  const ok = problems.length === 0;
  if (!quiet) {
    console.log(`=== out/ 与工作树一致性检查 · root=${root} ===`);
    console.log(`源码指纹：${source.fingerprint.slice(0, 16)}…（${source.files.length} 个构建输入文件）`);
    for (const d of details) {
      console.log(
        `  ${d.target}: 源码${d.sourceOk ? '一致' : '不一致'} · 产物${d.artifactOk ? '一致' : '不一致'}（${d.files} 个产物文件）`
      );
    }
    console.log(formatProblems(problems));
  }
  return { ok, problems, details, source };
}

function formatProblems(problems) {
  if (!problems.length) return '（无）';
  return problems
    .map((p) => {
      const lines = [`  - [${p.kind}] ${p.target}：${p.message}`];
      if (p.changed.length) lines.push(`      内容已变：${p.changed.join(', ')}`);
      if (p.added.length) lines.push(`      新增文件：${p.added.join(', ')}`);
      if (p.removed.length) lines.push(`      少了文件：${p.removed.join(', ')}`);
      return lines.join('\n');
    })
    .join('\n');
}

// ---------------- E21：resources/ 一致性 ----------------

// 资源一致性主入口：返回 { ok, problems, details }，不退出进程（由调用方决定怎么拦）。
function runResourceConsistencyCheck({ root = repoRoot, quiet = false } = {}) {
  const problems = [];
  const current = computeTreeFingerprint(root, RESOURCE_INPUTS, RESOURCE_SKIP_DIRS);
  const manifest = readResourcesManifest(root);
  if (!manifest) {
    problems.push({
      kind: 'resources-manifest-missing',
      target: RESOURCE_MANIFEST_NAME,
      message: `缺少资源一致性清单（${MANIFEST_DIR}/${RESOURCE_MANIFEST_NAME}.json）—— resources/ 未经当前构建流程登记`,
      changed: [],
      added: [],
      removed: [],
    });
  } else {
    const diff = diffFileLists(manifest.resources.files, current.files);
    if (manifest.resources.fingerprint !== current.fingerprint) {
      problems.push({
        kind: 'resources-drift',
        target: RESOURCE_MANIFEST_NAME,
        message: `resources/ 与资源清单不符（清单=${manifest.resources.fingerprint.slice(0, 16)}… 当前=${current.fingerprint.slice(0, 16)}…）`,
        changed: diff.changed,
        added: diff.added,
        removed: diff.removed,
      });
    }
  }
  const ok = problems.length === 0;
  if (!quiet) {
    console.log(`=== resources/ 与资源清单一致性检查 · root=${root} ===`);
    console.log(`资源指纹：${current.fingerprint.slice(0, 16)}…（${current.files.length} 个资源文件）`);
    console.log(formatProblems(problems));
  }
  return {
    ok,
    problems,
    details: { resourcesOk: ok, files: current.files.length, fingerprint: current.fingerprint },
    fingerprint: current.fingerprint,
    files: current.files.length,
  };
}

// ---------------- E22：安装包 ↔ 清单 ----------------

// 出包后一致性主入口：核对 appDir（win-unpacked/resources/app）里的 out/ 与 resources/
// 与构建指纹清单逐文件一致；返回 { ok, problems, details }，不退出进程。
function runPackConsistencyCheck({ root = repoRoot, appDir, quiet = false } = {}) {
  const problems = [];
  const details = { appDir: appDir || null, out: null, resources: null };
  const pushProblem = (kind, target, message, diff) => {
    problems.push({
      kind,
      target,
      message,
      changed: (diff && diff.changed) || [],
      added: (diff && diff.added) || [],
      removed: (diff && diff.removed) || [],
    });
  };

  if (!appDir || !fs.existsSync(appDir)) {
    pushProblem(
      'pack-app-dir-missing',
      'pack',
      `安装包 app 目录不存在（${appDir || '未指定'}）—— 出包未产出 win-unpacked/resources/app`
    );
    if (!quiet) {
      console.log(`=== 安装包 ↔ 清单一致性检查 · appDir=${appDir} ===`);
      console.log(formatProblems(problems));
    }
    return { ok: false, problems, details };
  }

  // 1) out/：期望 = main/preload/renderer 三份清单的 artifact 文件集
  const outManifests = TARGETS.map((t) => ({ target: t.name, manifest: readManifest(root, t.name) }));
  const missingOut = outManifests.filter((m) => !m.manifest);
  for (const m of missingOut) {
    pushProblem(
      'pack-manifest-missing',
      m.target,
      `缺少构建指纹清单（${MANIFEST_DIR}/${m.target}.json）—— 无法核对安装包里的 ${m.target} 产物`
    );
  }
  if (!missingOut.length) {
    const expectedFiles = outManifests.flatMap((m) => m.manifest.artifact.files);
    const actualTree = computeTreeFingerprint(appDir, ['out'], new Set());
    const expectedFp = fingerprintOfFiles(expectedFiles);
    const diff = diffFileLists(expectedFiles, actualTree.files);
    const outOk = expectedFp === actualTree.fingerprint;
    if (!outOk) {
      pushProblem(
        'pack-out-drift',
        'out',
        `安装包里的 out/ 与构建指纹清单不符（清单=${expectedFp.slice(0, 16)}… 包内=${actualTree.fingerprint.slice(0, 16)}…）`,
        diff
      );
    }
    details.out = { ok: outOk, expected: expectedFiles.length, actual: actualTree.files.length };
  }

  // 2) resources/：期望 = 资源清单文件集 − E11 瘦身排除表
  const resManifest = readResourcesManifest(root);
  if (!resManifest) {
    pushProblem(
      'pack-manifest-missing',
      'resources',
      `缺少资源一致性清单（${MANIFEST_DIR}/${RESOURCE_MANIFEST_NAME}.json）—— 无法核对安装包里的 resources/`
    );
  } else {
    const expectedFiles = [];
    const repoMismatch = [];
    for (const f of resManifest.resources.files) {
      if (isPackExcludedResource(f.path)) continue;
      if (isExcludedByElectronBuilderNodeModule(f.path)) continue;
      if (isNodeModulePath(f.path) && f.path.endsWith('/package.json')) {
        const repoAbs = path.join(root, ...f.path.split('/'));
        let text = null;
        try {
          text = fs.readFileSync(repoAbs, 'utf8');
        } catch {
          text = null;
        }
        if (text == null || sha256File(repoAbs) !== f.sha256) {
          repoMismatch.push(f.path);
          continue;
        }
        const transformed = transformNodeModulePackageJson(text) ?? text;
        const buf = Buffer.from(transformed, 'utf8');
        expectedFiles.push({
          path: f.path,
          bytes: buf.length,
          sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        });
      } else {
        expectedFiles.push(f);
      }
    }
    expectedFiles.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    if (repoMismatch.length) {
      pushProblem(
        'pack-repo-drift',
        'resources',
        `仓库文件与资源清单不符，无法推算安装包期望（${repoMismatch.length} 个文件）`,
        { changed: repoMismatch }
      );
    } else {
      const actualTree = computeTreeFingerprint(appDir, ['resources'], RESOURCE_SKIP_DIRS);
      const expectedFp = fingerprintOfFiles(expectedFiles);
      const diff = diffFileLists(expectedFiles, actualTree.files);
      const resOk = expectedFp === actualTree.fingerprint;
      if (!resOk) {
        pushProblem(
          'pack-resources-drift',
          'resources',
          `安装包里的 resources/ 与资源清单不符（清单扣 E11/electron-builder 裁剪后=${expectedFp.slice(0, 16)}… 包内=${actualTree.fingerprint.slice(0, 16)}…）`,
          diff
        );
      }
      details.resources = { ok: resOk, expected: expectedFiles.length, actual: actualTree.files.length };
    }
  }

  const ok = problems.length === 0;
  if (!quiet) {
    console.log(`=== 安装包 ↔ 清单一致性检查 · appDir=${appDir} ===`);
    if (details.out) {
      console.log(`  out: ${details.out.ok ? '一致' : '不一致'}（清单 ${details.out.expected} 个文件 / 包内 ${details.out.actual} 个文件）`);
    }
    if (details.resources) {
      console.log(
        `  resources: ${details.resources.ok ? '一致' : '不一致'}（清单扣排除后 ${details.resources.expected} 个文件 / 包内 ${details.resources.actual} 个文件）`
      );
    }
    console.log(formatProblems(problems));
  }
  return { ok, problems, details };
}

// ---------------- E23：安装包（setup.exe）内部载荷 ↔ 清单 ----------------

// E22 核对的是 win-unpacked/resources/app（NSIS 载荷的源目录）；E23 把 NSIS setup.exe
// 里真正的载荷再解出来核对一次：`useZip: true` ⇒ 载荷是 `$PLUGINSDIR\app-64.zip`
// （zip 根 = win-unpacked 内容），只解核对所需的 `resources/app/{out,resources}` 子集。
const SETUP_PAYLOAD_ENTRY = '$PLUGINSDIR\\app-64.zip';
const SETUP_PAYLOAD_SUBSET = ['resources/app/out/*', 'resources/app/resources/*'];

function resolveSevenZip(explicitCandidates) {
  const cands = [];
  if (process.env.ECCLAW_7Z_EXE) cands.push(process.env.ECCLAW_7Z_EXE);
  if (Array.isArray(explicitCandidates)) cands.push(...explicitCandidates);
  if (process.platform === 'win32') {
    if (process.env.ProgramFiles) cands.push(path.join(process.env.ProgramFiles, '7-Zip', '7z.exe'));
    if (process.env['ProgramFiles(x86)']) cands.push(path.join(process.env['ProgramFiles(x86)'], '7-Zip', '7z.exe'));
    if (process.env.ProgramData) cands.push(path.join(process.env.ProgramData, 'chocolatey', 'bin', '7z.exe'));
  }
  for (const c of cands) {
    if (c && fs.existsSync(c)) return c;
  }
  const where = spawnSync(process.platform === 'win32' ? 'where' : 'which', [process.platform === 'win32' ? '7z.exe' : '7z'], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (where.status === 0) {
    const first = String(where.stdout || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .find(Boolean);
    if (first && fs.existsSync(first)) return first;
  }
  return null;
}

// 解包 setup.exe 内部载荷并逐文件核对（与 E22 同一套清单口径：out 14 + resources 329）。
// 返回 { ok, problems, details }，不退出进程。问题类型：
//   setup-missing / sevenzip-missing / setup-extract-failed / payload-extract-failed
//   + 内层 runPackConsistencyCheck 的问题（pack-app-dir-missing / pack-manifest-missing /
//     pack-out-drift / pack-resources-drift / pack-repo-drift）。
// 可选参数 zipPath：直接给已取出的 app-64.zip（自测夹具复用，跳过外层 setup 解包）。
function runInstallerPayloadCheck({
  root = repoRoot,
  setupExe,
  zipPath,
  workDir,
  sevenZip,
  quiet = false,
  keepTemp = false,
} = {}) {
  const problems = [];
  const details = { setupExe: setupExe || null, payloadZip: null, workDir: null, payloadDir: null, appDir: null, pack: null };
  const push = (kind, target, message) =>
    problems.push({ kind, target, message, changed: [], added: [], removed: [] });
  const emit = () => {
    const ok = problems.length === 0;
    if (!quiet) {
      console.log(`=== 安装包内部载荷 ↔ 清单一致性检查 · setupExe=${setupExe || '（直接给 zipPath）'} ===`);
      if (details.pack) {
        if (details.pack.out) {
          console.log(
            `  out: ${details.pack.out.ok ? '一致' : '不一致'}（清单 ${details.pack.out.expected} 个文件 / 载荷内 ${details.pack.out.actual} 个文件）`
          );
        }
        if (details.pack.resources) {
          console.log(
            `  resources: ${details.pack.resources.ok ? '一致' : '不一致'}（清单扣排除后 ${details.pack.resources.expected} 个文件 / 载荷内 ${details.pack.resources.actual} 个文件）`
          );
        }
      }
      console.log(formatProblems(problems));
    }
    return { ok, problems, details };
  };

  let zip = zipPath || null;
  if (!zip && (!setupExe || !fs.existsSync(setupExe))) {
    push('setup-missing', 'setup', `安装包不存在（${setupExe || '未指定'}）`);
    return emit();
  }
  const exe7z = sevenZip === undefined ? resolveSevenZip() : sevenZip;
  if (!exe7z || !fs.existsSync(exe7z)) {
    push('sevenzip-missing', '7z', `未找到 7-Zip（7z.exe）—— 无法解包安装包内部载荷；可用 ECCLAW_7Z_EXE 指定 7z 路径`);
    return emit();
  }

  const verifyRoot = process.env.ECCLAW_VERIFY_DIR || 'C:/Temp/ecclaw-verify';
  const scratch = workDir || fs.mkdtempSync(path.join(verifyRoot, 'setup-payload-check-'));
  details.workDir = scratch;
  fs.mkdirSync(scratch, { recursive: true });
  const sevenZipOpts = { encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 };
  try {
    if (!zip) {
      const outer = spawnSync(exe7z, ['x', setupExe, '-o' + scratch, SETUP_PAYLOAD_ENTRY, '-y'], sevenZipOpts);
      zip = path.join(scratch, ...SETUP_PAYLOAD_ENTRY.split('\\'));
      if (outer.status !== 0 || !fs.existsSync(zip)) {
        push(
          'setup-extract-failed',
          'setup',
          `7z 无法从安装包取出 NSIS 载荷 ${SETUP_PAYLOAD_ENTRY}（status=${outer.status}）${outer.stderr ? '：' + String(outer.stderr).trim().slice(0, 200) : ''}`
        );
        return emit();
      }
    }
    details.payloadZip = zip;
    const payloadDir = path.join(scratch, 'payload');
    fs.mkdirSync(payloadDir, { recursive: true });
    const inner = spawnSync(
      exe7z,
      ['x', zip, '-o' + payloadDir, ...SETUP_PAYLOAD_SUBSET.map((s) => '-i!' + s), '-y'],
      sevenZipOpts
    );
    const appDir = path.join(payloadDir, 'resources', 'app');
    if (inner.status !== 0 || !fs.existsSync(appDir)) {
      push(
        'payload-extract-failed',
        'payload',
        `7z 无法从载荷 zip 取出 resources/app/{out,resources} 子集（status=${inner.status}）${inner.stderr ? '：' + String(inner.stderr).trim().slice(0, 200) : ''}`
      );
      return emit();
    }
    details.payloadDir = payloadDir;
    details.appDir = appDir;
    const packResult = runPackConsistencyCheck({ root, appDir, quiet: true });
    details.pack = packResult.details;
    for (const p of packResult.problems) problems.push(p);
    return emit();
  } finally {
    if (!keepTemp) fs.rmSync(scratch, { recursive: true, force: true });
  }
}

// ---------------- CLI 模式 ----------------

function runCli(argv) {
  const rootArg = argv.find((a) => a.startsWith('--root='));
  const root = rootArg ? path.resolve(rootArg.slice('--root='.length)) : repoRoot;
  if (!fs.existsSync(root)) {
    console.error(`检查目录不存在：${root}`);
    process.exit(2);
  }

  const packArg = argv.find((a) => a.startsWith('--pack-app='));
  if (packArg) {
    const appDir = path.resolve(packArg.slice('--pack-app='.length));
    const packResult = runPackConsistencyCheck({ root, appDir });
    if (!packResult.ok) {
      console.error(
        `\n安装包与构建指纹清单不一致：发现 ${packResult.problems.length} 项问题。\n${formatProblems(packResult.problems)}\n` +
          '处理办法：重新构建（pnpm build）并重新出包；安装包被手改过则删除产物重打。'
      );
      process.exit(1);
    }
    console.log('\nOK：安装包 app 目录与构建指纹清单逐文件一致（out/ + resources/）。');
    process.exit(0);
  }

  const setupArg = argv.find((a) => a.startsWith('--setup-exe='));
  if (setupArg) {
    const setupExe = path.resolve(setupArg.slice('--setup-exe='.length));
    const setupResult = runInstallerPayloadCheck({ root, setupExe });
    if (!setupResult.ok) {
      console.error(
        `\n安装包内部载荷与构建指纹清单不一致：发现 ${setupResult.problems.length} 项问题。\n${formatProblems(setupResult.problems)}\n` +
          '处理办法：重新构建（pnpm build）并重新出包；安装包被改过则删除产物重打；检查本机 7-Zip（可用 ECCLAW_7Z_EXE 指定）。'
      );
      process.exit(1);
    }
    console.log('\nOK：安装包（setup.exe）内部载荷与构建指纹清单逐文件一致（out/ + resources/）。');
    process.exit(0);
  }

  if (argv.includes('--write')) {
    const targetArg = argv.find((a) => a.startsWith('--target='));
    const targetName = targetArg ? targetArg.slice('--target='.length) : '';
    if (targetName === RESOURCE_MANIFEST_NAME) {
      try {
        writeResourcesManifest(root, { quiet: false });
      } catch (e) {
        console.error(`写资源清单失败：${e && e.message ? e.message : e}`);
        process.exit(2);
      }
      process.exit(0);
    }
    const r = writeManifest(root, targetName, { quiet: false });
    if (!r.ok) {
      console.error(r.error);
      process.exit(2);
    }
    process.exit(0);
  }

  const outResult = runOutConsistencyCheck({ root });
  const resResult = runResourceConsistencyCheck({ root });
  if (!outResult.ok || !resResult.ok) {
    const problems = [...outResult.problems, ...resResult.problems];
    console.error(
      `\nout/ 或 resources/ 与工作树不一致：发现 ${problems.length} 项问题。\n${formatProblems(problems)}\n` +
        '处理办法：重新构建（pnpm build）刷新构建指纹后再打包；产物或资源被手改过则先还原，或确认改动后重建。'
    );
    process.exit(1);
  }
  console.log('\nOK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。');
  process.exit(0);
}

// ---------------- 自测模式 ----------------

function selftest() {
  const verifyRoot = process.env.ECCLAW_VERIFY_DIR || 'C:/Temp/ecclaw-verify';
  const base = path.join(verifyRoot, `e20-outconsistency-selftest-${process.pid}`);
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

  // 假仓库：源码 + 三个 target 的产物
  const FIXTURE_FILES = {
    'src/App.tsx': 'export const App = () => null;\n',
    'src/index.html': '<html><body></body></html>\n',
    'electron/main/index.ts': 'export const main = 1;\n',
    'electron/preload/index.ts': 'export const preload = 1;\n',
    'electron/shared/types.ts': 'export type T = number;\n',
    'package.json': '{"name":"fixture"}\n',
    'electron.vite.config.ts': 'export default {};\n',
    'tsconfig.json': '{}\n',
    'tsconfig.node.json': '{}\n',
    'tsconfig.web.json': '{}\n',
    'out/main/index.js': 'console.log("main");\n',
    'out/preload/browser-tab.js': 'console.log("preload");\n',
    'out/renderer/index.html': '<html></html>\n',
    'resources/icon.ico': 'ICON',
    'resources/mcp/host-server.mjs': 'export const host = 1;\n',
    'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json': '{"name":"tesseract.js","version":"1.0.0"}\n',
  };

  fs.rmSync(base, { recursive: true, force: true });
  fs.mkdirSync(base, { recursive: true });

  try {
    const root = makeTree('repo', FIXTURE_FILES);

    // 1) 写清单（三 target）
    for (const t of TARGETS) {
      const w = writeManifest(root, t.name);
      ok(w.ok, 'write.ok:' + t.name, w.error || '');
    }
    ok(fs.existsSync(manifestPath(root, 'main')), 'write.manifest_exists', manifestPath(root, 'main'));

    // 2) 清单内容结构
    const m = readManifest(root, 'main');
    ok(!!m, 'read.manifest_parsed', '');
    ok(!!m && m.target === 'main', 'read.manifest_target', m ? m.target : 'no-manifest');
    ok(!!m && !!m.source && /^[0-9a-f]{64}$/.test(m.source.fingerprint), 'read.source_fingerprint', m ? m.source.fingerprint : '');
    ok(!!m && !!m.artifact && /^[0-9a-f]{64}$/.test(m.artifact.fingerprint), 'read.artifact_fingerprint', m ? m.artifact.fingerprint : '');
    ok(!!m && Array.isArray(m.source.files) && m.source.files.length > 0, 'read.source_files', '');
    ok(!!m && !Number.isNaN(Date.parse(m.writtenAt)), 'read.written_at', m ? m.writtenAt : '');

    // 3) 一致的树 ⇒ 通过
    const clean = runOutConsistencyCheck({ root, quiet: true });
    ok(clean.ok, 'clean.ok', JSON.stringify(clean.problems.map((p) => p.kind)));
    ok(clean.problems.length === 0, 'clean.no_problems', JSON.stringify(clean.problems.map((p) => p.kind)));

    // 4) 源码改了没重建 ⇒ source-drift，且点名改动的文件
    fs.writeFileSync(path.join(root, 'src', 'App.tsx'), 'export const App = () => 1;\n', 'utf8');
    const drifted = runOutConsistencyCheck({ root, quiet: true });
    ok(!drifted.ok, 'drift.not_ok', '');
    const srcDrift = drifted.problems.find((p) => p.kind === 'source-drift');
    ok(!!srcDrift, 'drift.source_drift_kind', JSON.stringify(drifted.problems.map((p) => p.kind)));
    ok(!!srcDrift && srcDrift.changed.includes('src/App.tsx'), 'drift.names_changed_file', srcDrift ? JSON.stringify(srcDrift.changed) : '');
    ok(
      !!srcDrift && drifted.problems.filter((p) => p.kind === 'source-drift').length === TARGETS.length,
      'drift.all_targets_flagged',
      String(drifted.problems.filter((p) => p.kind === 'source-drift').length)
    );

    // 5) 产物被改 ⇒ artifact-drift，且点名被改的产物文件
    fs.writeFileSync(path.join(root, 'src', 'App.tsx'), FIXTURE_FILES['src/App.tsx'], 'utf8');
    fs.writeFileSync(path.join(root, 'out', 'main', 'index.js'), 'console.log("tampered");\n', 'utf8');
    const tampered = runOutConsistencyCheck({ root, quiet: true });
    ok(!tampered.ok, 'tamper.not_ok', '');
    const artDrift = tampered.problems.find((p) => p.kind === 'artifact-drift' && p.target === 'main');
    ok(!!artDrift, 'tamper.artifact_drift_kind', JSON.stringify(tampered.problems.map((p) => p.kind)));
    ok(
      !!artDrift && artDrift.changed.includes('out/main/index.js'),
      'tamper.names_changed_artifact',
      artDrift ? JSON.stringify(artDrift.changed) : ''
    );

    // 6) 产物少了文件 ⇒ 报「少了文件」
    fs.rmSync(path.join(root, 'out', 'main', 'index.js'), { force: true });
    const removed = runOutConsistencyCheck({ root, quiet: true });
    const removedProblem = removed.problems.find((p) => p.kind === 'artifact-drift' && p.target === 'main');
    ok(
      !!removedProblem && removedProblem.removed.includes('out/main/index.js'),
      'removed.lists_missing_file',
      removedProblem ? JSON.stringify(removedProblem.removed) : ''
    );

    // 7) 清单缺失 ⇒ manifest-missing（不是「查过了所以通过」）
    fs.rmSync(manifestPath(root, 'renderer'), { force: true });
    const missing = runOutConsistencyCheck({ root, quiet: true });
    ok(!missing.ok, 'missing.not_ok', '');
    const missingProblem = missing.problems.find((p) => p.kind === 'manifest-missing');
    ok(!!missingProblem && missingProblem.target === 'renderer', 'missing.manifest_missing_kind', JSON.stringify(missing.problems.map((p) => p.kind)));

    // 8) 清单被改坏（不是合法 JSON）⇒ 也当缺失，不许静默通过
    fs.writeFileSync(manifestPath(root, 'renderer'), '{ broken json', 'utf8');
    const broken = runOutConsistencyCheck({ root, quiet: true });
    ok(
      !!broken.problems.find((p) => p.kind === 'manifest-missing' && p.target === 'renderer'),
      'broken.manifest_treated_as_missing',
      JSON.stringify(broken.problems.map((p) => p.kind))
    );

    // 9) 确定性：同一棵树两次检查结果一致
    const det1 = runOutConsistencyCheck({ root, quiet: true });
    const det2 = runOutConsistencyCheck({ root, quiet: true });
    ok(JSON.stringify(det1.problems) === JSON.stringify(det2.problems), 'deterministic.same_result', '');

    // 10) 指纹稳定：同一份内容两次计算同值
    const fp1 = computeTreeFingerprint(root, ['src']).fingerprint;
    const fp2 = computeTreeFingerprint(root, ['src']).fingerprint;
    ok(fp1 === fp2, 'fingerprint.stable', fp1 + ' vs ' + fp2);

    // 11) 未知 target ⇒ 不写清单（返回错误，不静默）
    const badTarget = writeManifest(root, 'nope');
    ok(!badTarget.ok, 'write.unknown_target_rejected', JSON.stringify(badTarget.error || ''));

    // 12) CLI 退出码：0 一致 / 1 不一致 / 2 查不了
    const { spawnSync } = require('node:child_process');
    const scriptPath = path.join(__dirname, 'out-consistency-check.cjs');
    const cleanRoot = makeTree('clean-repo', FIXTURE_FILES);
    for (const t of TARGETS) writeManifest(cleanRoot, t.name);
    writeResourcesManifest(cleanRoot);
    const cleanRun = spawnSync(process.execPath, [scriptPath, '--root=' + cleanRoot], { encoding: 'utf8' });
    ok(cleanRun.status === 0, 'cli.clean_exit_0', 'status=' + cleanRun.status + ' stderr=' + String(cleanRun.stderr || '').slice(0, 200));
    ok(/OK/.test(String(cleanRun.stdout || '')), 'cli.clean_message', String(cleanRun.stdout || '').slice(0, 200));

    fs.writeFileSync(path.join(cleanRoot, 'out', 'renderer', 'index.html'), '<html>tampered</html>\n', 'utf8');
    const dirtyRun = spawnSync(process.execPath, [scriptPath, '--root=' + cleanRoot], { encoding: 'utf8' });
    ok(dirtyRun.status === 1, 'cli.dirty_exit_1', 'status=' + dirtyRun.status);
    ok(/不一致/.test(String(dirtyRun.stderr || '')), 'cli.dirty_message', String(dirtyRun.stderr || '').slice(0, 200));

    const missingRun = spawnSync(process.execPath, [scriptPath, '--root=' + path.join(base, 'no-such-dir')], {
      encoding: 'utf8',
    });
    ok(missingRun.status === 2, 'cli.missing_root_exit_2', 'status=' + missingRun.status);

    // 13) CLI --write 走通（构建插件的调用形态）
    const writeRun = spawnSync(process.execPath, [scriptPath, '--root=' + cleanRoot, '--write', '--target=main'], {
      encoding: 'utf8',
    });
    ok(writeRun.status === 0, 'cli.write_exit_0', 'status=' + writeRun.status + ' stderr=' + String(writeRun.stderr || '').slice(0, 200));
    ok(fs.existsSync(manifestPath(cleanRoot, 'main')), 'cli.write_manifest_created', '');

    // 14) CLI --write 未知 target ⇒ exit 2
    const writeBad = spawnSync(process.execPath, [scriptPath, '--root=' + cleanRoot, '--write', '--target=nope'], {
      encoding: 'utf8',
    });
    ok(writeBad.status === 2, 'cli.write_unknown_target_exit_2', 'status=' + writeBad.status);

    // 15) E21：resources/ 独立清单（不塞进 SOURCE_INPUTS）
    ok(RESOURCE_INPUTS.length === 1 && RESOURCE_INPUTS[0] === 'resources', 'resources.inputs_defined', JSON.stringify(RESOURCE_INPUTS));
    ok(!SOURCE_INPUTS.includes('resources'), 'resources.not_in_source_inputs', JSON.stringify(SOURCE_INPUTS));

    const resRoot = makeTree('res-repo', FIXTURE_FILES);
    const rw = writeResourcesManifest(resRoot);
    ok(rw.ok, 'resources.write_ok', '');
    ok(fs.existsSync(manifestPath(resRoot, 'resources')), 'resources.manifest_exists', '');
    const rm = readResourcesManifest(resRoot);
    ok(!!rm && rm.kind === 'resources', 'resources.manifest_parsed', '');
    ok(!!rm && /^[0-9a-f]{64}$/.test(rm.resources.fingerprint), 'resources.manifest_fingerprint', '');
    ok(!!rm && Array.isArray(rm.resources.files) && rm.resources.files.length > 0, 'resources.manifest_files', '');
    ok(
      !!rm && rm.resources.files.some((f) => f.path === 'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json'),
      'resources.node_modules_included',
      rm ? JSON.stringify(rm.resources.files.map((f) => f.path)) : ''
    );
    const rclean = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    ok(rclean.ok && rclean.problems.length === 0, 'resources.clean_ok', JSON.stringify(rclean.problems.map((p) => p.kind)));

    fs.writeFileSync(path.join(resRoot, 'resources', 'mcp', 'host-server.mjs'), 'export const host = 2;\n', 'utf8');
    const rdrift = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    ok(!rdrift.ok, 'resources.drift_not_ok', '');
    const rdriftP = rdrift.problems.find((p) => p.kind === 'resources-drift' && p.target === 'resources');
    ok(!!rdriftP, 'resources.drift_kind', JSON.stringify(rdrift.problems.map((p) => p.kind)));
    ok(!!rdriftP && rdriftP.changed.includes('resources/mcp/host-server.mjs'), 'resources.drift_names_changed', rdriftP ? JSON.stringify(rdriftP.changed) : '');
    fs.writeFileSync(
      path.join(resRoot, 'resources', 'ecommerce', 'vendor', 'ocr', 'node', 'node_modules', 'tesseract.js', 'package.json'),
      '{"name":"tesseract.js","version":"2.0.0"}\n',
      'utf8'
    );
    const rnm = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    const rnmP = rnm.problems.find((p) => p.kind === 'resources-drift');
    ok(
      !!rnmP && rnmP.changed.includes('resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json'),
      'resources.node_modules_drift_detected',
      rnmP ? JSON.stringify(rnmP.changed) : ''
    );
    fs.writeFileSync(
      path.join(resRoot, 'resources', 'ecommerce', 'vendor', 'ocr', 'node', 'node_modules', 'tesseract.js', 'package.json'),
      FIXTURE_FILES['resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json'],
      'utf8'
    );
    fs.writeFileSync(path.join(resRoot, 'resources', 'mcp', 'host-server.mjs'), FIXTURE_FILES['resources/mcp/host-server.mjs'], 'utf8');

    fs.writeFileSync(path.join(resRoot, 'resources', 'extra-probe.txt'), 'probe\n', 'utf8');
    const radded = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    const raddedP = radded.problems.find((p) => p.kind === 'resources-drift');
    ok(!!raddedP && raddedP.added.includes('resources/extra-probe.txt'), 'resources.drift_names_added', raddedP ? JSON.stringify(raddedP.added) : '');
    fs.rmSync(path.join(resRoot, 'resources', 'extra-probe.txt'), { force: true });

    fs.rmSync(path.join(resRoot, 'resources', 'icon.ico'), { force: true });
    const rremoved = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    const rremovedP = rremoved.problems.find((p) => p.kind === 'resources-drift');
    ok(!!rremovedP && rremovedP.removed.includes('resources/icon.ico'), 'resources.drift_names_removed', rremovedP ? JSON.stringify(rremovedP.removed) : '');
    fs.writeFileSync(path.join(resRoot, 'resources', 'icon.ico'), FIXTURE_FILES['resources/icon.ico'], 'utf8');

    fs.rmSync(manifestPath(resRoot, 'resources'), { force: true });
    const rmissing = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    ok(
      !!rmissing.problems.find((p) => p.kind === 'resources-manifest-missing' && p.target === 'resources'),
      'resources.manifest_missing_kind',
      JSON.stringify(rmissing.problems.map((p) => p.kind))
    );
    fs.writeFileSync(manifestPath(resRoot, 'resources'), '{ broken json', 'utf8');
    const rbroken = runResourceConsistencyCheck({ root: resRoot, quiet: true });
    ok(
      !!rbroken.problems.find((p) => p.kind === 'resources-manifest-missing'),
      'resources.broken_treated_as_missing',
      JSON.stringify(rbroken.problems.map((p) => p.kind))
    );

    // CLI：--write --target=resources + 默认检查覆盖 resources
    const rWriteCli = spawnSync(process.execPath, [scriptPath, '--root=' + resRoot, '--write', '--target=resources'], {
      encoding: 'utf8',
    });
    ok(
      rWriteCli.status === 0,
      'resources.cli_write_exit_0',
      'status=' + rWriteCli.status + ' stderr=' + String(rWriteCli.stderr || '').slice(0, 200)
    );
    for (const t of TARGETS) writeManifest(resRoot, t.name);
    const rCliClean = spawnSync(process.execPath, [scriptPath, '--root=' + resRoot], { encoding: 'utf8' });
    ok(
      rCliClean.status === 0,
      'resources.cli_clean_exit_0',
      'status=' + rCliClean.status + ' stderr=' + String(rCliClean.stderr || '').slice(0, 200)
    );
    fs.writeFileSync(path.join(resRoot, 'resources', 'mcp', 'host-server.mjs'), 'export const host = 3;\n', 'utf8');
    const rCliDirty = spawnSync(process.execPath, [scriptPath, '--root=' + resRoot], { encoding: 'utf8' });
    ok(rCliDirty.status === 1, 'resources.cli_drift_exit_1', 'status=' + rCliDirty.status);
    ok(/resources-drift/.test(String(rCliDirty.stderr || '')), 'resources.cli_drift_named', String(rCliDirty.stderr || '').slice(0, 200));

    // 16) E22：安装包 ↔ 清单（win-unpacked/resources/app）
    const PACK_NM_PKG_REL = 'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/package.json';
    const PACK_NM_PKG_RAW =
      '{\n  "name": "tesseract.js",\n  "version": "1.0.0",\n  "keywords": [\n    "ocr"\n  ],\n  "bugs": {\n    "url": "https://example.invalid"\n  },\n  "contributors": [\n    "a"\n  ]\n}\n';
    const PACK_NM_PKG_TRANSFORMED = '{\n  "name": "tesseract.js",\n  "version": "1.0.0"\n}';
    const PACK_FIXTURE_FILES = Object.assign({}, FIXTURE_FILES, {
      'resources/ecommerce/vendor/ocr/core/tesseract-core-lstm.wasm.js': 'WASM-CORE\n',
      'resources/ecommerce/vendor/ocr/tesseract.min.js': 'TESS\n',
      'resources/ecommerce/vendor/ocr/worker.min.js': 'WORKER\n',
      [PACK_NM_PKG_REL]: PACK_NM_PKG_RAW,
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/.npmignore': 'x\n',
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/index.d.ts': 'export {};\n',
      'resources/ecommerce/vendor/ocr/node/node_modules/bmp-js/bmp-js.iml': 'iml\n',
      // E25：实包保留的嵌套 vendored 顶层条目（topLevelExcludedFiles 不作用于 resources/**）
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/README.md': '# tesseract.js\n',
    });
    const packRepo = makeTree('pack-repo', PACK_FIXTURE_FILES);
    for (const t of TARGETS) writeManifest(packRepo, t.name);
    writeResourcesManifest(packRepo);
    const packResManifest = readResourcesManifest(packRepo);
    ok(
      !!packResManifest && packResManifest.resources.files.length === 10,
      'pack.fixture_resources_with_excluded',
      packResManifest ? String(packResManifest.resources.files.length) : ''
    );
    const packAppDir = path.join(base, 'pack-app');
    fs.mkdirSync(packAppDir, { recursive: true });
    for (const [rel, content] of Object.entries(PACK_FIXTURE_FILES)) {
      if (!rel.startsWith('out/') && !rel.startsWith('resources/')) continue;
      if (isPackExcludedResource(rel)) continue;
      if (rel.includes('/node_modules/')) {
        const nmName = rel.slice(rel.lastIndexOf('/') + 1);
        if (nmName === '.npmignore' || nmName.endsWith('.d.ts') || nmName.endsWith('.iml')) continue;
      }
      const abs = path.join(packAppDir, rel);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      fs.writeFileSync(abs, rel === PACK_NM_PKG_REL ? PACK_NM_PKG_TRANSFORMED : content, 'utf8');
    }

    const pclean = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    ok(pclean.ok && pclean.problems.length === 0, 'pack.clean_ok', JSON.stringify(pclean.problems.map((p) => p.kind)));
    ok(
      !!pclean.details.out && pclean.details.out.ok && pclean.details.out.expected === 3,
      'pack.out_details',
      JSON.stringify(pclean.details.out)
    );
    ok(
      !!pclean.details.resources && pclean.details.resources.ok && pclean.details.resources.expected === 4,
      'pack.resources_excluded_expected',
      JSON.stringify(pclean.details.resources)
    );

    // electron-builder 裁剪规则建模：未裁剪的原始 package.json 出现在包里 ⇒ 漂移
    const packNmPkgAbs = path.join(packAppDir, ...PACK_NM_PKG_REL.split('/'));
    fs.writeFileSync(packNmPkgAbs, PACK_NM_PKG_RAW, 'utf8');
    const punkg = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const punkgP = punkg.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !punkg.ok && !!punkgP && punkgP.changed.includes(PACK_NM_PKG_REL),
      'pack.nodemodule_pkg_json_unpruned_detected',
      punkgP ? JSON.stringify(punkgP.changed) : JSON.stringify(punkg.problems.map((p) => p.kind))
    );
    fs.writeFileSync(packNmPkgAbs, PACK_NM_PKG_TRANSFORMED, 'utf8');

    // electron-builder 会裁掉的 .d.ts 若出现在包里 ⇒ 违规（视为清单外新增文件）
    const packDtsRel = 'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/src/index.d.ts';
    const packDtsAbs = path.join(packAppDir, ...packDtsRel.split('/'));
    fs.mkdirSync(path.dirname(packDtsAbs), { recursive: true });
    fs.writeFileSync(packDtsAbs, 'export {};\n', 'utf8');
    const pdts = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const pdtsP = pdts.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !pdts.ok && !!pdtsP && pdtsP.added.includes(packDtsRel),
      'pack.nodemodule_excluded_leak_detected',
      pdtsP ? JSON.stringify(pdtsP.added) : JSON.stringify(pdts.problems.map((p) => p.kind))
    );
    fs.rmSync(packDtsAbs, { force: true });

    // 仓库文件与清单不符 ⇒ 无法推算包内期望 ⇒ 明确报 pack-repo-drift（不静默）
    const packRepoNmAbs = path.join(packRepo, ...PACK_NM_PKG_REL.split('/'));
    fs.writeFileSync(packRepoNmAbs, PACK_NM_PKG_RAW + ' ', 'utf8');
    const prepo = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    ok(
      !prepo.ok && !!prepo.problems.find((p) => p.kind === 'pack-repo-drift'),
      'pack.repo_manifest_mismatch_kind',
      JSON.stringify(prepo.problems.map((p) => p.kind))
    );
    fs.writeFileSync(packRepoNmAbs, PACK_NM_PKG_RAW, 'utf8');

    const packOutAbs = path.join(packAppDir, 'out', 'main', 'index.js');
    fs.writeFileSync(packOutAbs, 'console.log("evil");\n', 'utf8');
    const pout = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const poutP = pout.problems.find((p) => p.kind === 'pack-out-drift');
    ok(
      !pout.ok && !!poutP && poutP.changed.includes('out/main/index.js'),
      'pack.out_tamper_detected',
      poutP ? JSON.stringify(poutP.changed) : JSON.stringify(pout.problems.map((p) => p.kind))
    );
    fs.writeFileSync(packOutAbs, PACK_FIXTURE_FILES['out/main/index.js'], 'utf8');

    const packResAbs = path.join(packAppDir, 'resources', 'mcp', 'host-server.mjs');
    fs.writeFileSync(packResAbs, 'export const host = 99;\n', 'utf8');
    const pres = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const presP = pres.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !pres.ok && !!presP && presP.changed.includes('resources/mcp/host-server.mjs'),
      'pack.resources_tamper_detected',
      presP ? JSON.stringify(presP.changed) : JSON.stringify(pres.problems.map((p) => p.kind))
    );
    fs.writeFileSync(packResAbs, PACK_FIXTURE_FILES['resources/mcp/host-server.mjs'], 'utf8');

    fs.writeFileSync(path.join(packAppDir, 'resources', 'extra-probe.txt'), 'probe\n', 'utf8');
    const padded = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const paddedP = padded.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !!paddedP && paddedP.added.includes('resources/extra-probe.txt'),
      'pack.extra_file_detected',
      paddedP ? JSON.stringify(paddedP.added) : JSON.stringify(padded.problems.map((p) => p.kind))
    );
    fs.rmSync(path.join(packAppDir, 'resources', 'extra-probe.txt'), { force: true });

    const packLeakRel = 'resources/ecommerce/vendor/ocr/tesseract.min.js';
    const packLeakAbs = path.join(packAppDir, ...packLeakRel.split('/'));
    fs.mkdirSync(path.dirname(packLeakAbs), { recursive: true });
    fs.writeFileSync(packLeakAbs, PACK_FIXTURE_FILES[packLeakRel], 'utf8');
    const pleak = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const pleakP = pleak.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !pleak.ok && !!pleakP && pleakP.added.includes(packLeakRel),
      'pack.e11_excluded_leak_detected',
      pleakP ? JSON.stringify(pleakP.added) : JSON.stringify(pleak.problems.map((p) => p.kind))
    );
    fs.rmSync(packLeakAbs, { force: true });

    const packIconAbs = path.join(packAppDir, 'resources', 'icon.ico');
    fs.rmSync(packIconAbs, { force: true });
    const premoved = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const premovedP = premoved.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !premoved.ok && !!premovedP && premovedP.removed.includes('resources/icon.ico'),
      'pack.missing_resource_detected',
      premovedP ? JSON.stringify(premovedP.removed) : JSON.stringify(premoved.problems.map((p) => p.kind))
    );
    fs.writeFileSync(packIconAbs, PACK_FIXTURE_FILES['resources/icon.ico'], 'utf8');

    fs.rmSync(manifestPath(packRepo, 'resources'), { force: true });
    const presMissing = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    ok(
      !presMissing.ok &&
        !!presMissing.problems.find((p) => p.kind === 'pack-manifest-missing' && p.target === 'resources'),
      'pack.resources_manifest_missing_kind',
      JSON.stringify(presMissing.problems.map((p) => p.kind))
    );
    writeResourcesManifest(packRepo);

    fs.rmSync(manifestPath(packRepo, 'main'), { force: true });
    const poutMissing = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    ok(
      !poutMissing.ok && !!poutMissing.problems.find((p) => p.kind === 'pack-manifest-missing' && p.target === 'main'),
      'pack.out_manifest_missing_kind',
      JSON.stringify(poutMissing.problems.map((p) => p.kind))
    );
    writeManifest(packRepo, 'main');

    const pnoapp = runPackConsistencyCheck({ root: packRepo, appDir: path.join(base, 'no-such-app'), quiet: true });
    ok(
      !pnoapp.ok && !!pnoapp.problems.find((p) => p.kind === 'pack-app-dir-missing'),
      'pack.app_dir_missing_kind',
      JSON.stringify(pnoapp.problems.map((p) => p.kind))
    );

    const packCliClean = spawnSync(process.execPath, [scriptPath, '--root=' + packRepo, '--pack-app=' + packAppDir], {
      encoding: 'utf8',
    });
    ok(
      packCliClean.status === 0 && /OK/.test(String(packCliClean.stdout || '')),
      'pack.cli_clean_exit_0',
      'status=' + packCliClean.status + ' stderr=' + String(packCliClean.stderr || '').slice(0, 200)
    );
    fs.writeFileSync(packOutAbs, 'tampered\n', 'utf8');
    const packCliDirty = spawnSync(process.execPath, [scriptPath, '--root=' + packRepo, '--pack-app=' + packAppDir], {
      encoding: 'utf8',
    });
    ok(
      packCliDirty.status === 1 && /pack-out-drift/.test(String(packCliDirty.stderr || '')),
      'pack.cli_dirty_exit_1',
      'status=' + packCliDirty.status + ' stderr=' + String(packCliDirty.stderr || '').slice(0, 200)
    );

    // ---------------- E23：安装包（setup.exe）内部载荷 ↔ 清单 ----------------
    fs.writeFileSync(packOutAbs, PACK_FIXTURE_FILES['out/main/index.js'], 'utf8');
    ok(
      typeof runInstallerPayloadCheck === 'function' && typeof resolveSevenZip === 'function',
      'installer.api',
      '缺少 runInstallerPayloadCheck / resolveSevenZip'
    );
    ok(
      SETUP_PAYLOAD_ENTRY === '$PLUGINSDIR\\app-64.zip' &&
        Array.isArray(SETUP_PAYLOAD_SUBSET) &&
        SETUP_PAYLOAD_SUBSET.includes('resources/app/out/*') &&
        SETUP_PAYLOAD_SUBSET.includes('resources/app/resources/*'),
      'installer.constants',
      JSON.stringify([SETUP_PAYLOAD_ENTRY, SETUP_PAYLOAD_SUBSET])
    );
    const isetupMissing = runInstallerPayloadCheck({
      root: packRepo,
      setupExe: path.join(base, 'no-such-setup.exe'),
      quiet: true,
    });
    ok(
      !isetupMissing.ok && !!isetupMissing.problems.find((p) => p.kind === 'setup-missing'),
      'installer.setup_missing_kind',
      JSON.stringify(isetupMissing.problems.map((p) => p.kind))
    );
    const dummySetup = path.join(base, 'dummy-setup.exe');
    fs.writeFileSync(dummySetup, 'MZ-dummy', 'utf8');
    const i7zMissing = runInstallerPayloadCheck({
      root: packRepo,
      setupExe: dummySetup,
      sevenZip: path.join(base, 'no-such-7z.exe'),
      quiet: true,
    });
    ok(
      !i7zMissing.ok && !!i7zMissing.problems.find((p) => p.kind === 'sevenzip-missing'),
      'installer.sevenzip_missing_kind',
      JSON.stringify(i7zMissing.problems.map((p) => p.kind))
    );

    const sevenZipExe = resolveSevenZip();
    if (ok(!!sevenZipExe && fs.existsSync(sevenZipExe), 'installer.sevenzip_found', String(sevenZipExe))) {
      const payloadSrc = path.join(base, 'payload-src');
      fs.mkdirSync(path.join(payloadSrc, 'resources'), { recursive: true });
      fs.cpSync(packAppDir, path.join(payloadSrc, 'resources', 'app'), { recursive: true });
      const zipClean = path.join(base, 'app-64-fixture.zip');
      const zclean = spawnSync(sevenZipExe, ['a', '-tzip', zipClean, 'resources'], { cwd: payloadSrc, encoding: 'utf8' });
      ok(zclean.status === 0 && fs.existsSync(zipClean), 'installer.fixture_zip_built', 'status=' + zclean.status);
      const iclean = runInstallerPayloadCheck({ root: packRepo, zipPath: zipClean, quiet: true });
      ok(
        iclean.ok && iclean.problems.length === 0,
        'installer.payload_clean_ok',
        JSON.stringify(iclean.problems.map((p) => p.kind))
      );
      ok(
        !!iclean.details.pack && iclean.details.pack.out && iclean.details.pack.out.ok && iclean.details.pack.out.expected === 3,
        'installer.payload_out_details',
        JSON.stringify(iclean.details.pack)
      );
      ok(
        !!iclean.details.workDir && !fs.existsSync(iclean.details.workDir),
        'installer.scratch_cleaned',
        String(iclean.details.workDir)
      );

      const badSrc = path.join(base, 'payload-src-bad');
      fs.cpSync(payloadSrc, badSrc, { recursive: true });
      fs.writeFileSync(path.join(badSrc, 'resources', 'app', 'out', 'main', 'index.js'), 'console.log("evil");\n', 'utf8');
      const zipBad = path.join(base, 'app-64-fixture-bad.zip');
      spawnSync(sevenZipExe, ['a', '-tzip', zipBad, 'resources'], { cwd: badSrc, encoding: 'utf8' });
      const ibad = runInstallerPayloadCheck({ root: packRepo, zipPath: zipBad, quiet: true });
      const ibadP = ibad.problems.find((p) => p.kind === 'pack-out-drift');
      ok(
        !ibad.ok && !!ibadP && ibadP.changed.includes('out/main/index.js'),
        'installer.payload_tamper_detected',
        ibadP ? JSON.stringify(ibadP.changed) : JSON.stringify(ibad.problems.map((p) => p.kind))
      );

      fs.writeFileSync(path.join(base, 'dummy.txt'), 'x\n', 'utf8');
      const zipEmpty = path.join(base, 'empty-fixture.zip');
      spawnSync(sevenZipExe, ['a', '-tzip', zipEmpty, 'dummy.txt'], { cwd: base, encoding: 'utf8' });
      const iempty = runInstallerPayloadCheck({ root: packRepo, zipPath: zipEmpty, quiet: true });
      ok(
        !iempty.ok && !!iempty.problems.find((p) => p.kind === 'payload-extract-failed'),
        'installer.payload_missing_kind',
        JSON.stringify(iempty.problems.map((p) => p.kind))
      );

      const icli = spawnSync(
        process.execPath,
        [scriptPath, '--root=' + packRepo, '--setup-exe=' + path.join(base, 'no-such-setup.exe')],
        { encoding: 'utf8' }
      );
      ok(
        icli.status === 1 && /setup-missing/.test(String(icli.stderr || '')),
        'installer.cli_missing_exit_1',
        'status=' + icli.status + ' stderr=' + String(icli.stderr || '').slice(0, 200)
      );
    }

    // 17) E25：electron-builder topLevelExcludedFiles 作用域实锤 + 建模
    const eb25Names = [
      'karma.conf.js', '.coveralls.yml', 'README.md', 'readme.markdown', 'README', 'readme.md',
      'Readme.md', 'Readme', 'readme', 'test', 'tests', '__tests__', 'powered-test', 'example',
      'examples', '.bin',
    ];
    ok(
      typeof isExcludedByElectronBuilderNodeModuleTopLevel === 'function' &&
        EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES instanceof Set &&
        EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES instanceof Set &&
        EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES.size === 16 &&
        EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES.size === 3,
      'eb25.api_constants',
      'top=' + EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES.size + ' libui=' + EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES.size
    );
    ok(
      eb25Names.every((n) => isExcludedByElectronBuilderNodeModuleTopLevel('node_modules/tesseract.js/' + n)) &&
        eb25Names.every((n) => isExcludedByElectronBuilderNodeModuleTopLevel('node_modules/@scope/pkg/' + n)) &&
        isExcludedByElectronBuilderNodeModuleTopLevel('node_modules/libui-node/docs/readme.txt') &&
        isExcludedByElectronBuilderNodeModuleTopLevel('node_modules/a/node_modules/b/README.md'),
      'eb25.top_level_hits',
      '16 名字 / scoped / libui 特例 / 嵌套模块顶层应命中'
    );
    const eb25Miss = [
      'node_modules/tesseract.js/lib/README.md',
      'node_modules/tesseract.js/package.json',
      'node_modules/libui-node/other.md',
      'package.json',
    ];
    ok(
      eb25Miss.every((p) => !isExcludedByElectronBuilderNodeModuleTopLevel(p)),
      'eb25.non_top_level_miss',
      eb25Miss.filter((p) => isExcludedByElectronBuilderNodeModuleTopLevel(p)).join(',')
    );
    const eb25ResPaths = [
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/README.md',
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/test',
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/examples',
      'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/karma.conf.js',
      'resources/ecommerce/vendor/ocr/node/node_modules/is-url/Readme.md',
    ];
    ok(
      eb25ResPaths.every(
        (p) => !isExcludedByElectronBuilderNodeModuleTopLevel(p) && !isExcludedByElectronBuilderNodeModule(p)
      ),
      'eb25.resources_scope_false',
      eb25ResPaths.filter((p) => isExcludedByElectronBuilderNodeModule(p)).join(',')
    );
    ok(
      !!pclean.details.resources && pclean.details.resources.ok && pclean.details.resources.expected === 4,
      'eb25.pack_readme_kept',
      JSON.stringify(pclean.details.resources)
    );
    const eb25PackReadmeRel = 'resources/ecommerce/vendor/ocr/node/node_modules/tesseract.js/README.md';
    const eb25ReadmeAbs = path.join(packAppDir, ...eb25PackReadmeRel.split('/'));
    const eb25ReadmeBackup = fs.existsSync(eb25ReadmeAbs) ? fs.readFileSync(eb25ReadmeAbs) : null;
    fs.rmSync(eb25ReadmeAbs, { force: true });
    const eb25Drift = runPackConsistencyCheck({ root: packRepo, appDir: packAppDir, quiet: true });
    const eb25DriftP = eb25Drift.problems.find((p) => p.kind === 'pack-resources-drift');
    ok(
      !eb25Drift.ok && !!eb25DriftP && eb25DriftP.removed.includes(eb25PackReadmeRel),
      'eb25.pack_readme_missing_detected',
      eb25DriftP ? JSON.stringify(eb25DriftP.removed) : JSON.stringify(eb25Drift.problems.map((p) => p.kind))
    );
    if (eb25ReadmeBackup) fs.writeFileSync(eb25ReadmeAbs, eb25ReadmeBackup);

    // 18) E26：resources/ 来源钉死（files 禁顶层通配 + 顶层条目逐个裁决 + 图标必须正包含）
    const eb26Yml = [
      'files:',
      '  - out/**/*',
      '  # 注释行应被跳过',
      "  - 'resources/**/*'",
      '  - package.json',
      'afterPack: ./tools/after-pack-trim.cjs',
    ].join('\n');
    const eb26Parsed = parseElectronBuilderFilesBlock(eb26Yml);
    ok(
      typeof parseElectronBuilderFilesBlock === 'function' &&
        typeof evaluateResourcesSourcePinning === 'function' &&
        typeof checkResourcesSourcePinning === 'function' &&
        Array.isArray(EB_RESOURCE_REQUIRED_INCLUDES) &&
        EB_RESOURCE_REQUIRED_INCLUDES.includes('resources/icon.ico') &&
        EB_RESOURCE_REQUIRED_INCLUDES.includes('resources/icon.png'),
      'eb26.api',
      '缺少 E26 来源钉死 API 或必需图标常量'
    );
    ok(
      eb26Parsed.length === 3 &&
        eb26Parsed[0] === 'out/**/*' &&
        eb26Parsed[1] === 'resources/**/*' &&
        eb26Parsed[2] === 'package.json' &&
        !eb26Parsed.some((p) => p.startsWith('afterPack')),
      'eb26.parse_files_block',
      JSON.stringify(eb26Parsed)
    );
    const eb26Entries = [
      { name: 'ecommerce', isDir: true },
      { name: 'icon.ico', isDir: false },
      { name: 'icon.png', isDir: false },
    ];
    const eb26Broad = evaluateResourcesSourcePinning({ filesPatterns: eb26Parsed, topLevelEntries: eb26Entries });
    ok(
      !eb26Broad.ok && eb26Broad.problems.some((p) => p.kind === 'resources-broad-include' && p.pattern === 'resources/**/*'),
      'eb26.broad_include_detected',
      JSON.stringify(eb26Broad.problems.map((p) => [p.kind, p.pattern]))
    );
    const eb26WildTop = evaluateResourcesSourcePinning({
      filesPatterns: ['out/**/*', 'resources/*', 'resources/icon.ico', 'resources/icon.png'],
      topLevelEntries: eb26Entries,
    });
    ok(
      !eb26WildTop.ok && eb26WildTop.problems.some((p) => p.kind === 'resources-broad-include' && p.pattern === 'resources/*'),
      'eb26.wildcard_top_detected',
      JSON.stringify(eb26WildTop.problems.map((p) => [p.kind, p.pattern]))
    );
    const eb26Pinned = ['resources/ecommerce/**/*', 'resources/icon.ico', 'resources/icon.png'];
    const eb26Ok = evaluateResourcesSourcePinning({ filesPatterns: ['out/**/*', ...eb26Pinned], topLevelEntries: eb26Entries });
    ok(
      eb26Ok.ok && eb26Ok.includePatterns.length === 3,
      'eb26.pinned_ok',
      JSON.stringify(eb26Ok.problems)
    );
    const eb26Uncovered = evaluateResourcesSourcePinning({
      filesPatterns: ['out/**/*', ...eb26Pinned],
      topLevelEntries: [...eb26Entries, { name: '__e26_newdir', isDir: true }, { name: '__e26_probe.txt', isDir: false }],
    });
    ok(
      !eb26Uncovered.ok &&
        eb26Uncovered.problems.filter((p) => p.kind === 'resources-top-level-uncovered').length === 2 &&
        eb26Uncovered.problems.some((p) => p.pattern === '__e26_newdir' || p.pattern === 'resources/__e26_newdir') &&
        eb26Uncovered.problems.some((p) => p.pattern === 'resources/__e26_probe.txt'),
      'eb26.uncovered_top_detected',
      JSON.stringify(eb26Uncovered.problems.map((p) => [p.kind, p.pattern]))
    );
    const eb26Excluded = evaluateResourcesSourcePinning({
      filesPatterns: ['out/**/*', ...eb26Pinned, '!resources/ocr-core/**'],
      topLevelEntries: [...eb26Entries, { name: 'ocr-core', isDir: true }],
    });
    ok(
      eb26Excluded.ok && eb26Excluded.excludedWholeTop.includes('ocr-core'),
      'eb26.excluded_whole_top_allowed',
      JSON.stringify(eb26Excluded.problems)
    );
    const eb26NoIcon = evaluateResourcesSourcePinning({
      filesPatterns: ['out/**/*', 'resources/ecommerce/**/*', 'resources/icon.ico'],
      topLevelEntries: eb26Entries,
    });
    ok(
      !eb26NoIcon.ok &&
        eb26NoIcon.problems.some((p) => p.kind === 'resources-required-include-missing' && p.pattern === 'resources/icon.png'),
      'eb26.required_icon_missing_detected',
      JSON.stringify(eb26NoIcon.problems.map((p) => [p.kind, p.pattern]))
    );
    const eb26ExcludedWhole = evaluateResourcesSourcePinning({
      filesPatterns: ['out/**/*', ...eb26Pinned, '!resources/**'],
      topLevelEntries: eb26Entries,
    });
    ok(
      !eb26ExcludedWhole.ok && eb26ExcludedWhole.problems.some((p) => p.kind === 'resources-broad-exclude'),
      'eb26.broad_exclude_detected',
      JSON.stringify(eb26ExcludedWhole.problems.map((p) => [p.kind, p.pattern]))
    );
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }

  console.log('--- out-consistency-check selftest ---');
  for (const f of failures) console.log('[FAIL] ' + f);
  console.log('PASS=' + pass + ' FAIL=' + fail);
  process.exit(fail > 0 ? 1 : 0);
}

module.exports = {
  SOURCE_INPUTS,
  TARGETS,
  MANIFEST_DIR,
  RESOURCE_INPUTS,
  RESOURCE_MANIFEST_NAME,
  PACK_EXCLUDED_RESOURCE_PREFIXES,
  PACK_EXCLUDED_RESOURCE_FILES,
  isPackExcludedResource,
  isExcludedByElectronBuilderNodeModule,
  isExcludedByElectronBuilderNodeModuleTopLevel,
  EB_NODE_MODULE_TOP_LEVEL_EXCLUDED_NAMES,
  EB_NODE_MODULE_LIBUI_TOP_LEVEL_EXCLUDED_NAMES,
  EB_RESOURCE_REQUIRED_INCLUDES,
  parseElectronBuilderFilesBlock,
  evaluateResourcesSourcePinning,
  checkResourcesSourcePinning,
  transformNodeModulePackageJson,
  computeTreeFingerprint,
  writeManifest,
  readManifest,
  writeResourcesManifest,
  readResourcesManifest,
  manifestPath,
  diffFileLists,
  runOutConsistencyCheck,
  runResourceConsistencyCheck,
  runPackConsistencyCheck,
  SETUP_PAYLOAD_ENTRY,
  SETUP_PAYLOAD_SUBSET,
  resolveSevenZip,
  runInstallerPayloadCheck,
  formatProblems,
};

// 只有被直接执行时才跑 CLI（被 require 时只导出函数，否则会在导入方进程里直接退出）。
if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv.includes('--selftest')) {
    selftest();
  } else {
    runCli(argv);
  }
}
