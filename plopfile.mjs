// @ts-check
import { setFeatureGenerator } from './plop-templates/feature/generator.mjs'

/**
 * Generator registry. Each generator is registered by its own task (6-9),
 * which adds an import + setter call here.
 * @param {import('plop').NodePlopAPI} plop
 */
export default function (plop) {
  setFeatureGenerator(plop)
}
