import { resolve } from 'node:path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: { index: resolve(__dirname, 'electron/main/index.ts') }
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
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
    plugins: [react()],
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
