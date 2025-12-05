/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    // Proxy disabled - frontend not connected to any backend for now
    // proxy: {
    //   '/api': {
    //     target: 'http://localhost:3001',
    //     changeOrigin: true,
    //     rewrite: (path) => path.replace(/^\/api/, ''),
    //   },
    // },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: [
      'src/**/*.{test,spec}.{ts,tsx}',
      'src/**/__tests__/**/*.{ts,tsx}',
    ],
    exclude: [
      'aqua-bff/**',
      'node_modules/**',
    ],
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData',
        'dist/',
      ],
    },
    environmentMatchGlobs: [
      ['aqua-bff/**', 'node'],
    ],
    server: {
      deps: {
        inline: ['pino', 'pino-http', 'supertest'],
      },
      fs: {
        allow: ['..'],
      },
    },
    resolve: {
      alias: [
        {
          find: /^uuid$/,
          replacement: path.resolve(__dirname, './aqua-bff/node_modules/uuid/dist/index.js'),
        },
      ],
    },
  },
  optimizeDeps: {
    exclude: ['pino', 'pino-http', 'supertest'],
  },
})

