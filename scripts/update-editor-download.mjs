import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const homepage = new URL('../index.html', import.meta.url)
const downloadLink = /(<a\b[^>]*\sdata-editor-download\s+href=")[^"]+("[^>]*>)/g

export function editorDownloadUrl(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('Expected an editor version such as 1.3.1')
  return `https://github.com/Dadeal167/Dadeal.bit-Markdown-Editor/releases/download/v${version}/Dadealbit-Markdown-Editor-v${version}.html`
}

export function renderEditorDownload(html, version) {
  const href = editorDownloadUrl(version)
  if ([...html.matchAll(downloadLink)].length !== 1) throw new Error('Expected one homepage link marked data-editor-download')
  return html.replace(downloadLink, `$1${href}$2`)
}

export async function syncEditorDownload(version) {
  const html = await readFile(homepage, 'utf8')
  const updated = renderEditorDownload(html, version)
  if (html !== updated) await writeFile(homepage, updated)
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await syncEditorDownload(process.argv[2])
}
