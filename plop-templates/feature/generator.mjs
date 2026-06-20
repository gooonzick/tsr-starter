// @ts-check
/** @param {import('plop').NodePlopAPI} plop */
export function setFeatureGenerator(plop) {
  plop.setGenerator('feature', {
    description: 'FSD client feature slice (ui/ + barrel)',
    prompts: [
      { type: 'input', name: 'name', message: 'Feature name (kebab-case):' },
    ],
    actions: [
      {
        type: 'add',
        path: 'src/features/{{kebabCase name}}/index.ts',
        templateFile: 'plop-templates/feature/index.ts.hbs',
      },
      {
        type: 'add',
        path: 'src/features/{{kebabCase name}}/ui/{{kebabCase name}}.tsx',
        templateFile: 'plop-templates/feature/ui/component.tsx.hbs',
      },
    ],
  })
}
