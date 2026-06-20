//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import {
  serverOnlySpecifiers,
  serverInnerLayerGlobs,
} from './config/architecture-boundaries.mjs'

export default [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
    },
  },
  {
    ignores: [
      'eslint.config.js',
      'prettier.config.js',
      'dist/**',
      'dist-ssr/**',
      '.nitro/**',
      '.tanstack/**',
      '.output/**',
      '.vinxi/**',
    ],
  },
  // Architecture boundaries enforced at lint time, mirroring EXACTLY what
  // TanStack Start's importProtection blocks at build time (config/architecture-boundaries.mjs).
  //
  // Parity with Vite's matcher (import-protection/matchers.ts): a specifier with no
  // glob metacharacters is matched by STRICT EQUALITY (`value === pattern`), while a
  // glob specifier is matched with picomatch. We replicate that split here so we block
  // no more and no less than Vite:
  //   - literal specifiers (e.g. `better-auth`, `pg`, `node:fs`) => `paths` (exact match),
  //     so client-safe subpaths like `better-auth/react` stay allowed.
  //   - glob specifiers (e.g. `drizzle-orm/**`) => `patterns` (glob match).
  //
  // Both rule sets share the single `no-restricted-imports` rule key; flat-config does
  // NOT merge rule options across config objects (last match wins), so each scope below
  // carries the FULL set of restrictions that applies to it.
  //   - Server-only specifiers: forbidden in client-reachable files only; *.server.ts and
  //     the src/server/** tree legitimately use them.
  //   - Server inner layers: forbidden everywhere outside src/server/**; the api/ layer
  //     (server functions) stays importable and is deliberately EXEMPT.
  ...(() => {
    const SERVER_ONLY_MESSAGE =
      'Server-only module: must not be imported from client-reachable code. Use a server function (createServerFn) instead.'
    const INNER_LAYER_MESSAGE =
      'Inner server layer: import via the api/ layer (server functions), not directly.'

    const globLikeRE = /[*?![\]{}()]/
    // Literal specifiers => exact-match `paths`.
    const serverOnlyPaths = serverOnlySpecifiers
      .filter((s) => !globLikeRE.test(s))
      .map((name) => ({ name, message: SERVER_ONLY_MESSAGE }))
    // Glob specifiers => `patterns`.
    const serverOnlyGlobPatterns = serverOnlySpecifiers
      .filter((s) => globLikeRE.test(s))
      .map((s) => ({ group: [s], message: SERVER_ONLY_MESSAGE }))

    const innerLayerPatterns = serverInnerLayerGlobs.map((g) => {
      // 'src/server/**/domain/**' -> 'server/**/domain/**'
      const rel = g.replace(/^src\//, '')
      return {
        // Match alias imports (@/server/...) and any relative import resolving into the layer.
        group: [`@/${rel}`, `**/${rel}`],
        message: INNER_LAYER_MESSAGE,
      }
    })

    return [
      // Client-reachable files (excludes *.server.ts and the server tree):
      // both server-only specifiers AND inner-layer imports are forbidden.
      {
        files: ['src/**/*.{ts,tsx}'],
        ignores: ['**/*.server.ts', 'src/server/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              paths: serverOnlyPaths,
              patterns: [...serverOnlyGlobPatterns, ...innerLayerPatterns],
            },
          ],
        },
      },
      // *.server.ts files outside the server tree: may use server-only specifiers,
      // but still must not reach into server inner layers (use the api/ layer).
      {
        files: ['src/**/*.server.ts'],
        ignores: ['src/server/**'],
        rules: {
          'no-restricted-imports': ['error', { patterns: innerLayerPatterns }],
        },
      },
    ]
  })(),
]
