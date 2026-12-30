import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: [
        'src/App.tsx',
        'src/scrollMotion.ts',
        'src/components/soundEffects.ts',
        'src/climb/audio.ts',
        'src/data/**/*.ts',
        'src/climb/**/*.tsx',
        'src/components/**/*.tsx',
      ],
      exclude: ['**/*.test.*', 'src/climb/main.tsx'],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 70,
      },
    },
  },
})
