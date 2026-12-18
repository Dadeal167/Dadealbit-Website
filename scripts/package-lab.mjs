import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const editor = new URL('../../Dadealbit/', import.meta.url)
const require = createRequire(new URL('package.json', editor))
const { build, transform } = require('esbuild')
const reactDomRequire = createRequire(require.resolve('react-dom/package.json'))
const locate = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url))

const license = (await readFile(locate('assets/lab/ui-library/LICENSE'), 'utf8')).trim()
const notice = `/*! UI Library — https://uilibrary.dev/lab/glow/code/raw, https://uilibrary.dev/lab/project/code/raw, https://uilibrary.dev/lab/steam/code/raw and https://uilibrary.dev/lab/cat/code/raw\n${license}\n*/`
const reactLicenses = await Promise.all([
  require.resolve('react/package.json'),
  require.resolve('react-dom/package.json'),
  reactDomRequire.resolve('scheduler/package.json'),
].map(async (path) => (await readFile(join(dirname(path), 'LICENSE'), 'utf8')).trim()))
const jsNotice = [notice, ...reactLicenses.map((text) => `/*!\n${text}\n*/`)].join('\n')
const target = 'es2022'

const result = await build({
  entryPoints: [locate('assets/lab/home.ts')],
  outfile: locate('assets/home-lab.js'),
  nodePaths: [fileURLToPath(new URL('node_modules/', editor))],
  bundle: true,
  // Keep CSS module identifiers distinct from the separately bundled Peel Button.
  minifyWhitespace: true,
  minifySyntax: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  target,
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { css: notice },
  metafile: true,
})

if (Object.values(result.metafile.outputs).some(({ imports }) => imports.some(({ external }) => external))) {
  throw new Error('Unexpected run-time dependency in the homepage Lab bundle')
}

await Promise.all(result.outputFiles.map(async (file) => {
  if (!file.path.endsWith('.js')) return writeFile(file.path, file.contents)
  const { code } = await transform(file.text, { target, minify: true })
  return writeFile(file.path, `${jsNotice}\n${code}`)
}))
