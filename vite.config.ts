import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'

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
          // `@tanstack/{react,solid,vue}-start/server` specifiers by default. We
          // intentionally do NOT add a `files: ['src/server/**']` directory rule:
          // createServerFn modules live under src/server/** and MUST stay
          // importable by client code (the compiler strips the handler and emits
          // an RPC stub), but import-protection scans the source graph BEFORE that
          // strip — a directory rule would false-positive on every server-function
          // import. Isolation is enforced by the `.server.` suffix convention plus
          // the specifiers below.
          specifiers: [
            // node-postgres driver
            'pg',
            // drizzle server adapters / node bindings (glob covers all subpaths:
            // node-postgres, pg-core, etc.). Core type-only imports are skipped by
            // import-protection, so this is safe.
            'drizzle-orm/**',
            // better-auth server factory + all server adapters and the SSR-cookie
            // integration. `better-auth/react` and `better-auth/client` are NOT
            // matched by these patterns and remain client-importable.
            'better-auth',
            'better-auth/adapters/**',
            'better-auth/tanstack-start',
            // node builtins used only on the server (defense in depth)
            'node:fs',
            'node:path',
            'node:crypto',
          ],
        },
      },
    }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
})

export default config
