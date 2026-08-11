//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import {
  serverOnlySpecifiers,
  serverInnerLayerGlobs,
} from './config/architecture-boundaries.mjs'

// Architecture boundaries enforced at lint time, mirroring EXACTLY what
// TanStack Start's importProtection blocks at build time
// (config/architecture-boundaries.mjs).
//
// Parity with Vite's matcher (import-protection/matchers.ts): a specifier with no
// glob metacharacters is matched by STRICT EQUALITY (`value === pattern`), while a
// glob specifier is matched with picomatch. We replicate that split here so we block
// no more and no less than Vite:
//   - literal specifiers (e.g. `better-auth`, `pg`, `node:fs`) => `paths` (exact match),
//     so client-safe subpaths like `better-auth/react` stay allowed.
//   - glob specifiers (e.g. `drizzle-orm/**`) => `patterns` (glob match).
//
// `no-restricted-imports` is a single rule key; flat-config does NOT merge rule
// options across config objects (last match wins). Patterns are computed once at
// module scope so every layer-specific block below carries the FULL restriction set
// that applies to its files.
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
  // Match alias imports (@/server/...) and any relative import resolving into the layer.
  return {
    group: [`@/${rel}`, `**/${rel}`],
    message: INNER_LAYER_MESSAGE,
  }
})

// Every client-reachable file is forbidden from importing server-only npm
// packages and from reaching into server inner layers. The FSD blocks below
// reuse this base so they don't drop those protections (last-match-wins).
const clientBasePatterns = [...serverOnlyGlobPatterns, ...innerLayerPatterns]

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
  // Client-reachable files (excludes *.server.ts and the server tree).
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.server.ts', 'src/server/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: serverOnlyPaths, patterns: clientBasePatterns },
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
  // Server clean-architecture inward-direction rule. Built-in no-restricted-imports
  // scoped per layer through `files` — no resolver needed: the globs match the
  // import specifier directly, so both @/ alias and relative imports are caught.
  //
  // These blocks intentionally omit serverOnlyPaths/clientBasePatterns: files under
  // src/server/** are excluded from the client-reachable block above, so nothing is
  // being dropped.
  {
    name: 'architecture/server-domain-isolation',
    files: ['src/server/**/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/application/**'],
              message:
                'Domain layer must not import the application layer — dependency direction is inward only.',
            },
            {
              group: ['**/infrastructure/**'],
              message:
                'Domain layer must not import the infrastructure layer — dependency direction is inward only.',
            },
            {
              group: ['**/api/**'],
              message:
                'Domain layer must not import the api layer — dependency direction is inward only.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'architecture/server-application-isolation',
    files: ['src/server/**/application/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/infrastructure/**'],
              message:
                'Application layer must not import the infrastructure layer — depend on ports + domain instead.',
            },
            {
              group: ['**/api/**'],
              message:
                'Application layer must not import the api layer — depend on ports + domain instead.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'architecture/server-infrastructure-isolation',
    files: ['src/server/**/infrastructure/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/api/**'],
              message:
                'Infrastructure layer must not import the api layer — dependency direction is inward only.',
            },
          ],
        },
      ],
    },
  },
  // Client FSD layering: layers import DOWNWARD only
  // (app/routes → pages → widgets → features → shared). Upward imports and
  // cross-slice internal access are forbidden. Each block carries clientBasePatterns
  // so server-only-specifier / inner-server-layer protection is preserved
  // (flat config = last-match-wins; options are REPLACED, never merged).
  //
  // LIMITATION: these groups match ALIAS imports (`@/...`) only. A relative
  // escape such as `../../widgets/foo` from a feature is NOT caught. Broadening
  // to `**/widgets/**` risks false positives on npm specifiers containing those
  // segments, so we accept the gap and rely on the alias being the house style.
  {
    name: 'architecture/fsd-pages',
    files: ['src/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: serverOnlyPaths,
          patterns: [
            ...clientBasePatterns,
            {
              group: ['@/routes/**', '@/app/**'],
              message:
                'FSD: pages import downward only (widgets/features/shared) — not routes or app.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'architecture/fsd-widgets',
    files: ['src/widgets/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: serverOnlyPaths,
          patterns: [
            ...clientBasePatterns,
            {
              group: ['@/pages/**', '@/routes/**', '@/app/**'],
              message:
                'FSD: widgets import downward only (features/shared) — not pages/routes/app.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'architecture/fsd-features',
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: serverOnlyPaths,
          patterns: [
            ...clientBasePatterns,
            {
              group: ['@/widgets/**', '@/pages/**', '@/routes/**', '@/app/**'],
              message:
                'FSD: features import downward only (shared/contracts, and other features via their public barrel) — not widgets/pages/routes/app.',
            },
            {
              group: ['@/features/*/ui/**', '@/features/*/api/**'],
              message:
                'FSD: reach another feature through its public barrel (@/features/<name>), not its internal ui/api files.',
            },
          ],
        },
      ],
    },
  },
  {
    name: 'architecture/fsd-shared',
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: serverOnlyPaths,
          patterns: [
            ...clientBasePatterns,
            {
              group: [
                '@/features/**',
                '@/widgets/**',
                '@/pages/**',
                '@/routes/**',
                '@/app/**',
              ],
              message:
                'FSD: shared is the lowest layer — it must not import from app layers.',
            },
          ],
        },
      ],
    },
  },
]
