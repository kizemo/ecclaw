import { spawnSync } from 'node:child_process'
import { basename, dirname, resolve } from 'node:path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

// E20：构建指纹插件 —— 每个 target 构建结束后，把「源码指纹 + 本 target 产物指纹」写进
// .ecclaw-fingerprint/<target>.json；出包前由 tools/out-consistency-check.cjs 逐文件核对。
// 目的：挡住「源码改了却没重新构建 ⇒ 把陈旧 out/ 打进安装包」（E18 结论的后一半）。
// 写不动只警告、不让构建失败；出包那一步仍是 fail-closed（tools/build-win-package.cjs）。
function buildFingerprintPlugin() {
  let repoDir = ''
  let target = ''
  return {
    name: 'ecclaw-build-fingerprint',
    apply: 'build' as const,
    configResolved(config: any) {
      const outDir = resolve(config.root, config.build.outDir)
      target = basename(outDir)
      repoDir = dirname(dirname(outDir))
    },
    closeBundle() {
      const tool = resolve(repoDir, 'tools', 'out-consistency-check.cjs')
      // E21：main 构建结束时顺带写一份独立的 resources/ 清单（资源不参与构建、由 electron-builder 直接打包；
      // 独立清单避免把资源塞进源码指纹成假漂移源）。
      const targets = target === 'main' ? [target, 'resources'] : [target]
      for (const t of targets) {
        const r = spawnSync(process.execPath, [tool, '--write', `--target=${t}`], {
          cwd: repoDir,
          encoding: 'utf8',
        })
        if (r.status !== 0) {
          console.warn(
            `[ecclaw-build-fingerprint] 写指纹清单失败（${t}，不影响本次构建）：${String(r.stderr || r.stdout || '').slice(0, 300)}`
          )
        }
      }
    }
  }
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin(), buildFingerprintPlugin()],
    build: {
      rollupOptions: {
        input: { index: resolve(__dirname, 'electron/main/index.ts') }
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin(), buildFingerprintPlugin()],
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'electron/preload/index.ts'),
          'browser-tab': resolve(__dirname, 'electron/preload/browser-tab.ts')
        }
      }
    }
  },
  renderer: {
    root: resolve(__dirname, 'src'),
    plugins: [react(), buildFingerprintPlugin()],
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/index.html'),
          'cert-warning': resolve(__dirname, 'src/cert-warning.html'),
          // C9 · 分离窗口的第二个渲染入口（浏览器面板脱离主窗口）
          'browser-detached': resolve(__dirname, 'src/browser-detached.html')
        }
      }
    }
  }
})
