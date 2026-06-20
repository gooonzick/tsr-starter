// @ts-check
import { setFeatureGenerator } from './plop-templates/feature/generator.mjs'
import { setServerFnGenerator } from './plop-templates/server-fn/generator.mjs'
import { setRouteGenerator } from './plop-templates/route/generator.mjs'
import { setTableGenerator } from './plop-templates/table/generator.mjs'

/**
 * Generator registry. Each generator is registered by its own task (6-9),
 * which adds an import + setter call here.
 * @param {import('plop').NodePlopAPI} plop
 */
export default function (plop) {
  setFeatureGenerator(plop)
  setServerFnGenerator(plop)
  setRouteGenerator(plop)
  setTableGenerator(plop)
}
