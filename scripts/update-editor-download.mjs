import { readFile, stat, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const homepage = new URL('../index.html', import.meta.url)
const downloadLink = /(<a\b[^>]*\sdata-editor-download\s+href=")[^"]+("[^>]*>)/g
const mirrorLink = /(<a\b[^>]*\sdata-editor-download-mirror)(?: hidden| href="[^"]+" download)>/g

export function editorDownloadUrl(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) throw new Error('Expected an editor version such as 1.3.1')
  return `https://github.com/Dadeal167/Dadeal.bit-Markdown-Editor/releases/download/v${version}/Dadealbit-Markdown-Editor-v${version}.html`
}

export function renderEditorDownload(html, version) {
  const href = editorDownloadUrl(version)
  if ([...html.matchAll(downloadLink)].length !== 1) throw new Error('Expected one homepage link marked data-editor-download')
  return html.replace(downloadLink, `$1${href}$2`)
}

export async function renderReleaseDownloads(html, release) {
  const version = /^(\d+\.\d+\.\d+)-[a-f\d]{12}$/.exec(release)?.[1]
  if (!version) throw new Error('Expected a versioned editor release ID')
  const path = `./editor/releases/${release}/Dadealbit-Markdown-Editor-v${version}.zip`
  const file = await stat(new URL(path, homepage)).catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  if (![...html.matchAll(mirrorLink)].length) throw new Error('Expected at least one homepage link marked data-editor-download-mirror')
  const attributes = file?.isFile() && file.size > 0 ? ` href="${path}" download` : ' hidden'
  return renderEditorDownload(html, version).replace(mirrorLink, `$1${attributes}>`)
}

export async function syncEditorDownload(release) {
  const html = await readFile(homepage, 'utf8')
  const updated = await renderReleaseDownloads(html, release)
  if (html !== updated) await writeFile(homepage, updated)
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await syncEditorDownload(process.argv[2])
}
