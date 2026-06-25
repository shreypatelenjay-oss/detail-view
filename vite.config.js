import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ mode }) => ({
  plugins: [
    vue(),
    // Source-map upload: only runs when SENTRY_AUTH_TOKEN is provided (CI).
    process.env.SENTRY_AUTH_TOKEN && sentryVitePlugin({
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
    }),
    mode === 'analyze' && visualizer({
      filename: 'stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ].filter(Boolean),
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    sourcemap: process.env.SENTRY_AUTH_TOKEN ? 'hidden' : false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/primeicons')) return 'primeicons'
          if (id.includes('node_modules/primevue/datepicker')) return 'primevue-datepicker'
          if (id.includes('node_modules/primevue/inputnumber')) return 'primevue-inputnumber'
          if (id.includes('node_modules/primevue/popover') || id.includes('node_modules/primevue/toast')) return 'primevue-overlays'
          if (
            id.includes('node_modules/primevue/select') ||
            id.includes('node_modules/primevue/inputtext') ||
            id.includes('node_modules/primevue/textarea') ||
            id.includes('node_modules/primevue/button') ||
            id.includes('node_modules/primevue/badge')
          ) return 'primevue-forms'
          if (id.includes('node_modules/primevue') || id.includes('node_modules/@primevue')) return 'primevue-core'
          if (id.includes('node_modules/vue')) return 'vue'
        },
      },
    },
  },
}))
