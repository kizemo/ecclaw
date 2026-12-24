// electron-builder afterPack 钩子（C74 安装提速）：裁掉 node_modules 里运行期不加载的文档 / 样式源码。
//
// 为什么不写在 electron-builder.yml 的 files 排除里：
//   electron-builder 的 ! 排除无法「排除全部 md 但保留 openclaw 的 SKILL.md/HOOK.md」，
//   只能逐个包列 glob；afterPack 在 appOutDir 生成之后、NSIS 打包之前执行，一处规则即可精确处理。
//
// 裁什么（均已在 C74 探测坐实运行期不读）：
//   1. node_modules/openclaw/docs/ 整个目录 —— 唯一被运行期探测的是 docs/docs.json（docs-path-*.mjs
//      fs.existsSync），缺失时 docsPath=null，系统提示词侧 `docsPath ?? void 0` 回退到在线文档地址；
//      dist 里所有 fs 调用涉及 docs 的仅此一处（无任何读 .md 的调用）。
//   2. 非 openclaw 的 *.md / *.mdx / *.txt —— 包说明文档。
//   3. 非 openclaw 的 *.scss / *.less / *.sass / *.styl —— 样式预处理器源码（运行期不会编译）。
// 保留：openclaw 的 *.md（custodian-skills/*/SKILL.md、dist/bundled/*/HOOK.md 运行期要读）与 *.ts。
const fs = require('node:fs');
const path = require('node:path');

const DOC_RE = /\.(md|mdx|txt)$/i;
const STYLE_SRC_RE = /\.(scss|less|sass|styl)$/i;

function dirStats(dir) {
  let files = 0;
  let bytes = 0;
  (function walk(d) {
    let es;
    try {
      es = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of es) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        files++;
        try {
          bytes += fs.statSync(p).size;
        } catch {}
      }
    }
  })(dir);
  return { files, bytes };
}

function walkFiles(dir, skipDir, onFile) {
  let es;
  try {
    es = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of es) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (skipDir && p === skipDir) continue;
      walkFiles(p, skipDir, onFile);
    } else if (e.isFile()) {
      onFile(p);
    }
  }
}

module.exports = async function afterPack(context) {
  const appDir = path.join(context.appOutDir, 'resources', 'app');
  const nm = path.join(appDir, 'node_modules');
  if (!fs.existsSync(nm)) {
    console.warn(`[afterPack-trim] 未找到 ${nm}，跳过`);
    return;
  }
  const ocDir = path.join(nm, 'openclaw');
  const stat = { docs: { files: 0, bytes: 0 }, md: { files: 0, bytes: 0 }, style: { files: 0, bytes: 0 } };

  // 1) openclaw/docs 整目录
  const docsDir = path.join(ocDir, 'docs');
  if (fs.existsSync(docsDir)) {
    const s = dirStats(docsDir);
    stat.docs = s;
    fs.rmSync(docsDir, { recursive: true, force: true });
  }

  // 2/3) 非 openclaw 的 md/mdx/txt 与样式源码
  const victims = [];
  walkFiles(nm, ocDir, (p) => {
    if (DOC_RE.test(p)) victims.push(['md', p]);
    else if (STYLE_SRC_RE.test(p)) victims.push(['style', p]);
  });
  for (const [cat, p] of victims) {
    let size = 0;
    try {
      size = fs.statSync(p).size;
    } catch {}
    try {
      fs.unlinkSync(p);
    } catch {
      continue;
    }
    stat[cat].files++;
    stat[cat].bytes += size;
  }

  const mb = (b) => (b / 1048576).toFixed(2);
  const totalFiles = stat.docs.files + stat.md.files + stat.style.files;
  const totalBytes = stat.docs.bytes + stat.md.bytes + stat.style.bytes;
  console.log(
    `[afterPack-trim] 裁掉 ${totalFiles} 个文件 / ${mb(totalBytes)} MB：` +
      `openclaw/docs ${stat.docs.files} (${mb(stat.docs.bytes)} MB)、` +
      `md/mdx/txt ${stat.md.files} (${mb(stat.md.bytes)} MB)、` +
      `样式源码 ${stat.style.files} (${mb(stat.style.bytes)} MB)`
  );
};
