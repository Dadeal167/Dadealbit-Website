import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { relative, sep } from 'node:path'

const root = new URL('../', import.meta.url)
const offlineShell = /^const shellUrl = localUrl\("shell-(\d+\.\d+\.\d+-[a-f\d]{12})\.html"\);$/m
const worker = await readFile(new URL('editor/sw.js', root), 'utf8')
const release = offlineShell.exec(worker)?.[1]
assert.ok(release, 'Missing active editor release in editor/sw.js')

const live = 'editor/index.html'
const offline = `editor/shell-${release}.html`
const files = ['index.html', live, offline, 'plot/index.html']
const localAttributes = /<(?:a|img|script|link|source)\b[^>]*?\s(?:src|href)=(["'])([^"'<>]+)\1/giu
for (const filename of files) {
  const source = new URL(filename, root)
  const html = await readFile(source, 'utf8')
  for (const [, , value] of html.matchAll(localAttributes)) {
    if (value.startsWith('#') || /^([a-z][a-z\d+.-]*:|\/\/)/i.test(value)) continue
    const target = fileURLToPath(new URL(value, source))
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
console.log(release)
