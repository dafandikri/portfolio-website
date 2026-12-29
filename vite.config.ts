import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { climbingGame } from './scripts/game-routes'
import { localScores } from './scripts/local-scores'

// https://vitejs.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [react(), localScores(), climbingGame()],
  build: {
    // Optimize chunks
    rollupOptions: {
      input: ['index.html', '404.html'],
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    // Optimize assets - reduce inline limit to prioritize external loading
    assetsInlineLimit: 2048,
    chunkSizeWarningLimit: 800,
    // Enable CSS code splitting
    cssCodeSplit: true,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom'],
    // Force pre-bundling of critical dependencies
    force: true,
  },
})
