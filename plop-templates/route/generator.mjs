// @ts-check
/** @param {import('plop').NodePlopAPI} plop */
export function setRouteGenerator(plop) {
  plop.setGenerator('route', {
    description: 'TanStack Router file-based route (+ optional page)',
    prompts: [
      {
        type: 'input',
        name: 'path',
        message: 'Route path (e.g. dashboard/reports):',
      },
      {
        type: 'confirm',
        name: 'authed',
        message: 'Behind the _authed guard?',
        default: true,
      },
    ],
    actions: (data) => {
      const base = data?.authed ? 'src/routes/_authed' : 'src/routes'
      return [
        {
          type: 'add',
          path: `${base}/{{kebabCase path}}.tsx`,
          templateFile: 'plop-templates/route/route.tsx.hbs',
        },
        {
          type: 'add',
          path: 'src/pages/{{kebabCase path}}/ui/{{kebabCase path}}-page.tsx',
          templateFile: 'plop-templates/route/page.tsx.hbs',
          skipIfExists: true,
        },
        {
          type: 'add',
          path: 'src/pages/{{kebabCase path}}/index.ts',
          templateFile: 'plop-templates/route/index.ts.hbs',
          skipIfExists: true,
        },
      ]
    },
  })
}
