// @ts-check
import { existsSync, readFileSync } from 'node:fs'

/** @param {import('plop').NodePlopAPI} plop */
export function setServerFnGenerator(plop) {
  // Equality helper so templates can branch on the hook type (query | mutation).
  plop.setHelper('eq', (a, b) => a === b)

  const tpl = (name) => `plop-templates/server-fn/${name}`

  plop.setGenerator('server-fn', {
    description:
      'createServerFn endpoint + use-case + client query hook (inside-out)',
    prompts: [
      {
        type: 'input',
        name: 'context',
        message: 'Module/context (kebab-case, e.g. todos):',
      },
      {
        type: 'input',
        name: 'entity',
        message: 'Domain entity (singular, e.g. todo):',
      },
      {
        type: 'input',
        name: 'name',
        message: 'Operation name (e.g. createTodo):',
      },
      {
        type: 'list',
        name: 'type',
        message: 'Hook type:',
        choices: ['query', 'mutation'],
        default: 'query',
      },
    ],
    actions: (data) => {
      // Per-MODULE files: 'add' with skipIfExists so a SECOND operation in the
      // same module does not clobber them. The use-case is per-OPERATION (plain add).
      const addIfMissing = (path, templateFile) => ({
        type: 'add',
        path,
        templateFile,
        skipIfExists: true,
      })

      const hookTemplate =
        data && data.type === 'mutation'
          ? tpl('queries.hook.mutation.hbs')
          : tpl('queries.hook.query.hbs')

      // The feature barrel re-export of the queries file is identical for every
      // operation in a module. plop's `unique` dedup uses an UNESCAPED RegExp, so
      // the `*` in `export *` breaks it and duplicates accumulate. Decide here
      // instead: only emit the barrel-append action if the line isn't present yet.
      const kebabCase = plop.getHelper('kebabCase')
      const ctx = kebabCase(data.context)
      const featureIndexPath = `src/features/${ctx}/index.ts`
      const queriesExport = `export * from './api/${ctx}.queries'`
      const barrelHasExport =
        existsSync(featureIndexPath) &&
        readFileSync(featureIndexPath, 'utf8').includes(queriesExport)

      return [
        // --- Per-module skeletons (created once, never clobbered) ---
        addIfMissing(
          'src/shared/contracts/{{kebabCase context}}/{{kebabCase entity}}.schemas.ts',
          tpl('contract.schemas.ts.hbs'),
        ),
        addIfMissing(
          'src/shared/contracts/{{kebabCase context}}/{{kebabCase entity}}.schemas.test.ts',
          tpl('contract.schemas.test.ts.hbs'),
        ),
        addIfMissing(
          'src/server/modules/{{kebabCase context}}/domain/{{kebabCase entity}}.ts',
          tpl('domain.ts.hbs'),
        ),
        addIfMissing(
          'src/server/modules/{{kebabCase context}}/application/ports/{{kebabCase entity}}.repository.ts',
          tpl('port.ts.hbs'),
        ),
        addIfMissing(
          'src/server/modules/{{kebabCase context}}/infrastructure/{{kebabCase entity}}.drizzle.server.ts',
          tpl('repository.drizzle.server.ts.hbs'),
        ),
        // api functions file + client queries file: skeleton created once, then
        // every operation appends its imports/fn/hook (unique => no duplicates).
        addIfMissing(
          'src/server/modules/{{kebabCase context}}/api/{{kebabCase context}}.functions.ts',
          tpl('functions.ts.hbs'),
        ),
        addIfMissing(
          'src/features/{{kebabCase context}}/api/{{kebabCase context}}.queries.ts',
          tpl('queries.ts.hbs'),
        ),

        // --- Per-operation: the use-case (always added) ---
        {
          type: 'add',
          path: 'src/server/modules/{{kebabCase context}}/application/use-cases/{{kebabCase name}}.use-case.ts',
          templateFile: tpl('use-case.ts.hbs'),
        },

        // --- Per-operation appends (idempotent via unique: true) ---
        // Contract: add this operation's input schema.
        {
          type: 'append',
          path: 'src/shared/contracts/{{kebabCase context}}/{{kebabCase entity}}.schemas.ts',
          pattern: /\/\/ plop:schemas/,
          templateFile: tpl('contract.schema.hbs'),
          unique: true,
        },
        // Functions file: imports for this operation, then the server fn.
        {
          type: 'append',
          path: 'src/server/modules/{{kebabCase context}}/api/{{kebabCase context}}.functions.ts',
          pattern: /\/\/ plop:imports/,
          templateFile: tpl('functions.imports.hbs'),
          unique: true,
        },
        {
          type: 'append',
          path: 'src/server/modules/{{kebabCase context}}/api/{{kebabCase context}}.functions.ts',
          pattern: /\/\/ plop:fns/,
          templateFile: tpl('functions.fn.hbs'),
          unique: true,
        },
        // Queries file: the hook for this operation (branch on type).
        {
          type: 'append',
          path: 'src/features/{{kebabCase context}}/api/{{kebabCase context}}.queries.ts',
          pattern: /\/\/ plop:hooks/,
          templateFile: hookTemplate,
          unique: true,
        },

        // Register the queries barrel export. Only appended when the feature
        // index exists and doesn't already contain the export (see above).
        ...(barrelHasExport
          ? []
          : [
              {
                type: 'append',
                path: 'src/features/{{kebabCase context}}/index.ts',
                pattern: /\/\/ plop:exports/,
                template: "export * from './api/{{kebabCase context}}.queries'",
                abortOnFail: false,
              },
            ]),
      ]
    },
  })
}
