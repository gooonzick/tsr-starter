// @ts-check

/**
 * Module specifiers that must never reach the client bundle.
 * Mirrors the server-only specifiers blocked by TanStack Start importProtection.
 * @type {string[]}
 */
export const serverOnlySpecifiers = [
  'pg',
  'drizzle-orm/**',
  'better-auth',
  'better-auth/adapters/**',
  'better-auth/tanstack-start',
  'node:fs',
  'node:path',
  'node:crypto',
];

/**
 * Server inner-layer directories that client-reachable code must not import.
 * The `api/` layer is deliberately EXEMPT so server functions stay client-importable.
 * @type {string[]}
 */
export const serverInnerLayerGlobs = [
  'src/server/**/application/**',
  'src/server/**/infrastructure/**',
  'src/server/**/domain/**',
];
