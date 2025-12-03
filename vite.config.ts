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
    // Use node environment for backend tests
    environmentMatchGlobs: [
      ['aqua-bff/**', 'node'],
    ],
    // Handle CommonJS modules for backend tests
    server: {
      deps: {
        inline: ['pino', 'pino-http', 'supertest'],
      },
      fs: {
        // Allow reading from BFF node_modules
        allow: ['..'],
      },
    },
    // Resolve modules from BFF directory
    resolve: {
      alias: [
        {
          find: /^uuid$/,
          replacement: path.resolve(__dirname, './aqua-bff/node_modules/uuid/dist/index.js'),
        },
      ],
    },
  },
  // Optimize dependencies for Node.js modules
  optimizeDeps: {
    exclude: ['pino', 'pino-http', 'supertest'],
  },
})

