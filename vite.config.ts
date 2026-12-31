import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { climbingGame } from './scripts/game-routes'
import { localScores } from './scripts/local-scores'

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), localScores(), climbingGame()],
  build: {
    rollupOptions: {
      input: ['index.html', '404.html'],
      output: { manualChunks: { react: ['react', 'react-dom/client'] } },
    },
    // Let larger, below-the-fold logos use native lazy loading and caching.
    assetsInlineLimit: 1536,
    chunkSizeWarningLimit: 700,
  },
})
