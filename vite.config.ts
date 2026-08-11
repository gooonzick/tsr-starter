import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { serverOnlySpecifiers, serverInnerLayerGlobs } from './config/architecture-boundaries.mjs'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

// vitest sets VITEST=true during test runs. The app framework plugins (nitro,
// tanstack-start) force `react` into optimizeDeps.include and set up SSR virtual
// modules that make Vite 8's module runner inline the CJS `react` entry — which
// throws `ReferenceError: module is not defined` (react 19 ships no ESM entry).
// They aren't needed to run unit tests, so we skip them under VITEST. viteReact +
// babel stay (client JSX tests need them); react then falls back to native node
// CJS interop.
//
// TRADEOFF: with tanstackStart() disabled, Vite `importProtection` does NOT run
// during tests. Architecture boundaries are therefore enforced by ESLint during
// `pnpm test`, and by importProtection only during `pnpm build`. Keep the ESLint
// rules in eslint.config.js in exact parity with config/architecture-boundaries.mjs.
const isTest = process.env.VITEST === 'true'

const config = defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  plugins: [
    isTest ? null : nitro(),
    tailwindcss(),
    isTest
      ? null
      : tanstackStart({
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
  ].filter(Boolean),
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
