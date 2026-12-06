import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { relative, sep } from 'node:path'
import { renderReleaseDownloads } from './update-editor-download.mjs'

const root = new URL('../', import.meta.url)
const offlineShell = /^const shellUrl = localUrl\("shell-(\d+\.\d+\.\d+-[a-f\d]{12})\.html"\);$/m
const worker = await readFile(new URL('editor/sw.js', root), 'utf8')
const release = offlineShell.exec(worker)?.[1]
assert.ok(release, 'Missing active editor release in editor/sw.js')
const homepage = await readFile(new URL('index.html', root), 'utf8')
assert.ok(homepage === await renderReleaseDownloads(homepage, release), 'Homepage download links differ from the active editor release')

const live = 'editor/index.html'
const offline = `editor/shell-${release}.html`
const files = ['index.html', live, offline, 'plot/index.html', 'image-to-formula/index.html', '404.html']
const localAttributes = /<(?:a|img|script|link|source)\b[^>]*?\s(?:src|href)=(["'])([^"'<>]+)\1/giu
for (const filename of files) {
  const source = new URL(filename, root)
  const html = await readFile(source, 'utf8')
  for (const [, , value] of html.matchAll(localAttributes)) {
    if (value.startsWith('#') || /^([a-z][a-z\d+.-]*:|\/\/)/i.test(value)) continue
    const target = fileURLToPath(value.startsWith('/') ? new URL(value.slice(1), root) : new URL(value, source))
    const path = relative(fileURLToPath(root), target)
    assert.ok(path !== '..' && !path.startsWith('..' + sep), `${filename}: path outside site: ${value}`)
    const item = await stat(target).catch(() => null)
    assert.ok(item, `${filename}: missing local reference ${value}`)
  }
}

const liveHtml = await readFile(new URL(live, root))
assert.ok(liveHtml.equals(await readFile(new URL(offline, root))), 'Live and offline editor shells differ')
assert.ok(liveHtml.includes(`./releases/${release}/assets/`), 'Editor shell points at a different release')
await stat(new URL(`editor/releases/${release}/LICENSE`, root))
const retained = (await readdir(new URL('editor/releases/', root), { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
assert.ok(retained.length <= 2, 'The site should retain at most two online editor releases')
for (const entry of retained) await stat(new URL(`editor/shell-${entry.name}.html`, root))
const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8')
assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]),
  ['https://dadealbit.xyz/', 'https://dadealbit.xyz/editor/', 'https://dadealbit.xyz/plot/', 'https://dadealbit.xyz/image-to-formula/'])
for (const [filename, path] of [['index.html', ''], ['plot/index.html', 'plot/'], ['image-to-formula/index.html', 'image-to-formula/']]) {
  const html = await readFile(new URL(filename, root), 'utf8')
  assert.ok(html.includes(`rel="canonical" href="https://dadealbit.xyz/${path}"`), `Missing canonical URL for ${filename}`)
}
console.log(release)
