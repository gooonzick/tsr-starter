import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { serverOnlySpecifiers, serverInnerLayerGlobs } from './config/architecture-boundaries.mjs'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  plugins: [
    nitro(),
    tailwindcss(),
    tanstackStart({
      importProtection: {
        behavior: 'error',
        client: {
          // The framework already injects `files: ['**/*.server.*']` and the
          // `@tanstack/{react,solid,vue}-start/server` specifiers by default; the
          // rules below are ADDED on top.
          //
          // We block the server module's INNER layers by directory but deliberately
          // EXEMPT `api/` (the createServerFn boundary). createServerFn modules live
          // under `src/server/**/api/` and MUST stay importable by client code (the
          // compiler strips the handler + emits an RPC stub), and import-protection
          // scans the source graph BEFORE that strip — so a broad `src/server/**`
          // rule would false-positive on every server-function import. Blocking only
          // application/infrastructure/domain keeps the RPC path open while stopping
          // client code from reaching use-cases, repositories, or domain internals.
          files: serverInnerLayerGlobs,
          specifiers: serverOnlySpecifiers,
        },
      },
    }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  test: {
    globals: true,
    projects: [
      {
        resolve: {
          alias: { '@': resolve(import.meta.dirname, 'src') },
        },
        test: {
          name: 'client',
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/server/**'],
        },
      },
      {
        resolve: {
          alias: { '@': resolve(import.meta.dirname, 'src') },
        },
        test: {
          name: 'server',
          environment: 'node',
          include: ['src/server/**/*.test.{ts,tsx}'],
        },
      },
    ],
  },
})

export default config
