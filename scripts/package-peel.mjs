import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const require = createRequire(new URL('../../Dadealbit/package.json', import.meta.url))
const { build } = require('esbuild')
const locate = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url))
const license = (await readFile(locate('assets/peel/ui-library/LICENSE'), 'utf8')).trim()
const notice = `/*! UI Library — https://uilibrary.dev/lab/peel/code/raw\n${license}\n*/`

const result = await build({
  entryPoints: [locate('assets/peel/editor-link.ts')],
  outfile: locate('assets/editor-peel.js'),
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2022',
  banner: { js: notice, css: notice },
  metafile: true,
  plugins: [{
    name: 'unused-ui-library-react-imports',
    setup(build) {
      // The bundled link uses Sheet and boxOf. The original React examples stay in source.
      build.onResolve({ filter: /^(react|@\/registry\/motion)$/ }, ({ path }) => ({
        path,
        external: true,
        sideEffects: false,
      }))
    },
  }],
})

if (Object.values(result.metafile.outputs).some(({ imports }) => imports.some(({ external }) => external))) {
  throw new Error('Unexpected run-time dependency in the Peel Button bundle')
}
