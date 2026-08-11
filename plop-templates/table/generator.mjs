// @ts-check
import { existsSync, readFileSync } from 'node:fs'

/** @param {import('plop').NodePlopAPI} plop */
export function setTableGenerator(plop) {
  plop.setGenerator('table', {
    description: 'Drizzle table + schema registration',
    prompts: [
      {
        type: 'input',
        name: 'context',
        message: 'Module/context (kebab-case):',
      },
      {
        type: 'input',
        name: 'name',
        message: 'Table name (kebab-case singular):',
      },
    ],
    actions: (data) => {
      const kebabCase = plop.getHelper('kebabCase')
      const camelCase = plop.getHelper('camelCase')

      const kebabName = kebabCase(data.name)
      const kebabCtx = kebabCase(data.context)
      const camelName = camelCase(data.name)

      const schemaPath = 'src/server/shared/db/schema.ts'
      // schema.ts uses named exports: export { todos } from '...'
      const registrationLine = `export { ${camelName} } from '@/server/modules/${kebabCtx}/infrastructure/${kebabName}.table'`
      const schemaHasExport =
        existsSync(schemaPath) &&
        readFileSync(schemaPath, 'utf8').includes(registrationLine)

      return [
        {
          type: 'add',
          path: 'src/server/modules/{{kebabCase context}}/infrastructure/{{kebabCase name}}.table.ts',
          templateFile: 'plop-templates/table/table.ts.hbs',
        },
        ...(schemaHasExport
          ? []
          : [
              {
                type: 'append',
                path: schemaPath,
                pattern: /\/\/ plop:tables/,
                template: registrationLine,
                abortOnFail: false,
              },
            ]),
      ]
    },
  })
}
