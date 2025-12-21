import { fileURLToPath, URL } from 'node:url'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import ui from '@nuxt/ui/vite'

// Vite 配置文檔：https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // 載入環境變數（根據當前模式：development / production）
  const env = loadEnv(mode, process.cwd(), '')

  // 判斷是否為 production 模式（Vite 最佳實踐）
  const isProduction = mode === 'production'

  return {
    // ==================== 靜態資源基礎路徑 ====================
    // 使用相對路徑，確保部署到 GitHub Pages 時 JS/CSS/圖片能正確載入
    base: './',

    // ==================== Plugins ====================
    plugins: [
      vue(),           // Vue 3 支援
      vueDevTools(),   // Vue DevTools 整合（開發時可用）
      tailwindcss(),   // Tailwind CSS v4 支援
      ui()             // Nuxt UI 元件庫
    ],

    // ==================== 路徑別名 ====================
    // 使用方式：import Foo from '@/components/Foo.vue'
    //          import { api } from '@/service/api.ts'
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@/types': fileURLToPath(new URL('./src/types', import.meta.url)),
        '@/styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
        '@/assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
        '@/service': fileURLToPath(new URL('./src/service', import.meta.url)),
        '@/composables': fileURLToPath(new URL('./src/composables', import.meta.url)),
        '@/components': fileURLToPath(new URL('./src/components', import.meta.url)),
        '@/utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
        '@/plugin': fileURLToPath(new URL('./src/plugin', import.meta.url)),
      }
    },

    // ==================== 開發伺服器 ====================
    server: {
      port: 3000,  // 開發伺服器端口
      // API 代理設定：將 /api 開頭的請求轉發到後端
      // 範例：fetch('/api/users') → 轉發到 VITE_BASE_API/users
      proxy: {
        '/api': {
          target: env.VITE_BASE_API,    // 後端 API 網址（從 .env 讀取）
          changeOrigin: true,            // 修改 Origin header（避免 CORS 問題）
          rewrite: (path) => path.replace(/^\/api/, '')  // 移除 /api 前綴
        },
      }
    },

    // ==================== 建置設定 ====================
    build: {
      rollupOptions: {
        output: {
          /**
           * 手動分割程式碼 chunks（Code Splitting）
           *
           * 目的：
           * 1. 將不常變動的第三方套件分開打包
           * 2. 提升瀏覽器快取效率（vendor 改動少，使用者不需重新下載）
           * 3. 減少主包體積，加快初始載入速度
           *
           * 輸出結果：
           * - js/vue-vendor.[hash].js  （Vue 核心套件，約 50-100KB）
           * - js/ui-vendor.[hash].js   （Nuxt UI 套件，約 100-200KB）
           * - js/vendor.[hash].js      （其他第三方套件）
           * - js/index.[hash].js       （你的應用程式碼）
           *
           * @param id - 模組的完整路徑
           */
          manualChunks(id) {
            // 只處理 node_modules 中的第三方套件
            if (id.includes('node_modules')) {
              // Vue 核心及相關套件單獨打包成 vue-vendor.js
              // 包含：vue, vue-router, @vue/runtime-core 等
              if (id.includes('vue') || id.includes('@vue')) {
                return 'vue-vendor'
              }
              // Nuxt UI 及相關 UI 套件單獨打包成 ui-vendor.js
              // 包含：@nuxt/ui, @headlessui/vue 等
              if (id.includes('@nuxt/ui') || id.includes('@headlessui')) {
                return 'ui-vendor'
              }
              // 其他第三方套件統一打包成 vendor.js
              // 包含：axios, pinia 等
              return 'vendor'
            }
          },
          // JavaScript chunk 檔案的命名格式：js/檔名.hash值.js
          chunkFileNames: "js/[name].[hash].js",
          // 入口檔案的命名格式：js/檔名.hash值.js
          entryFileNames: "js/[name].[hash].js",
            /**
             * 靜態資源檔案命名規則（根據檔案類型分類到不同資料夾）
             *
             * @param assetInfo - PreRenderedAsset 物件，包含資源檔案的資訊
             *
             * 可用的命名變數（placeholders）：
             * - [name]    : 原始檔案名稱（不含副檔名）
             * - [hash]    : Vite 生成的 hash 值（用於瀏覽器快取控制）
             * - [extname] : 副檔名（包含 .，例如 .png）
             *
             * 輸出範例：
             * - logo.png         → img/logo-a1b2c3d4.png
             * - main.css         → css/main-e5f6g7h8.css
             * - Roboto-Bold.woff → fonts/Roboto-Bold-i9j0k1l2.woff
             */
            assetFileNames: (assetInfo) => {
              // 【重要】使用新版 Rollup API，避免 deprecated 警告
              // ❌ 舊 API：assetInfo.name (Rollup 5 將完全移除)
              // ✅ 新 API：assetInfo.names[0] 或 assetInfo.originalFileNames[0]
              //
              // 為什麼用陣列？因為一個資源可能有多個名稱（透過 alias 或多次引用）
              // 使用可選鏈 ?. 和 || 運算符確保型別安全，避免 undefined 錯誤
              const fileName = assetInfo.names?.[0] || assetInfo.originalFileNames?.[0] || 'unknown'

              // 從檔名中提取副檔名
              // 使用 .pop() 取得陣列最後一個元素（比 [length-1] 更簡潔且有預設值）
              // 範例：'logo.png' → ['logo', 'png'] → 'png'
              //      'style.min.css' → ['style', 'min', 'css'] → 'css'
              const extType = fileName.split('.').pop() || ''

              // ========== 圖片類型 ==========
              // 使用正則表達式檢查：png, jpg, jpeg, gif, svg, webp, ico
              // /i = 不區分大小寫（PNG 和 png 都會匹配）
              if (/png|jpe?g|gif|svg|webp|ico/i.test(extType)) {
                return `img/[name]-[hash][extname]`
              }

              // ========== CSS 檔案 ==========
              if (/css/i.test(extType)) {
                return `css/[name]-[hash][extname]`
              }

              // ========== 字型檔案 ==========
              // 支援：woff, woff2, eot, ttf, otf
              if (/woff|woff2|eot|ttf|otf/i.test(extType)) {
                return `fonts/[name]-[hash][extname]`
              }

              // ========== 其他類型（預設） ==========
              // JSON、XML、其他格式的檔案
              return `assets/[name]-[hash][extname]`
            },
          }
        },
        // 使用 esbuild 進行程式碼壓縮（比 terser 更快）
        minify: 'esbuild',
      },

      // ==================== esbuild 設定 ====================
      esbuild: {
        /**
         * 生產環境自動移除 console 和 debugger
         *
         * drop: 完全移除指定的語句（不留任何程式碼痕跡）
         * pure: 標記函數為無副作用，允許 tree-shaking 移除
         *
         * 注意：這會移除所有 console.*，包括我們的 logger
         * 但因為 logger 在 production 時 level=1，所以不影響
         */
        drop: isProduction ? ['console', 'debugger'] : [],
        pure: isProduction ? ['console.log', 'console.info', 'console.debug'] : [],
      },

      // ==================== CSS 設定 ====================
      css: {
        // 開發環境啟用 CSS source map（方便除錯）
        devSourcemap: true,
      }
    }
  }
)
