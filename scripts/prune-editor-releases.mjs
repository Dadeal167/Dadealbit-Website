import { readdir, readFile, realpath, rm, unlink } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const releaseId = /^\d+\.\d+\.\d+-[a-f\d]{12}$/
const shellFile = /^shell-(\d+\.\d+\.\d+-[a-f\d]{12})\.html$/
const legacyBundle = /^editor-v\d+\.\d+\.\d+-[a-f\d]{12}\.bin$/

export async function activeRelease(editorDirectory) {
  const worker = await readFile(join(editorDirectory, 'sw.js'), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return ''
    throw error
  })
  const release = /^const shellUrl = localUrl\("shell-(\d+\.\d+\.\d+-[a-f\d]{12})\.html"\);$/m.exec(worker)?.[1]
  if (worker && !release) throw new Error('Unable to determine the active editor release')
  return release
}

export async function pruneEditorReleases(editorDirectory, active, previous) {
  if (!releaseId.test(active) || (previous && !releaseId.test(previous))) {
    throw new Error('Expected a versioned editor release ID')
  }
  const editor = await realpath(editorDirectory)
  const releases = await realpath(join(editor, 'releases'))
  if (dirname(releases) !== editor || await activeRelease(editor) !== active) {
    throw new Error('The editor must point to the active release before pruning')
  }

  const entries = (await readdir(releases, { withFileTypes: true }))
    .filter(entry => entry.isDirectory() && releaseId.test(entry.name))
  const keep = new Set([active])
  if (previous === active) {
    // Repackaging the current release can reuse the rollback release already on disk.
    previous = entries.map(entry => entry.name).filter(name => name !== active)
      .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))[0]
  }
  if (previous) keep.add(previous)

  for (const id of keep) {
    if (!entries.some(entry => entry.name === id)) throw new Error(`Missing retained editor release: ${id}`)
    await readFile(join(editor, `shell-${id}.html`))
  }

  for (const entry of entries) {
    if (keep.has(entry.name)) continue
    const target = await realpath(join(releases, entry.name))
    if (dirname(target) !== releases) throw new Error('Editor release resolved outside the release directory')
    await rm(target, { recursive: true })
  }
  for (const entry of await readdir(editor, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    const id = shellFile.exec(entry.name)?.[1]
    if ((id && !keep.has(id)) || legacyBundle.test(entry.name)) await unlink(join(editor, entry.name))
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [, , active, previous] = process.argv
  await pruneEditorReleases(fileURLToPath(new URL('../editor/', import.meta.url)), active, previous)
}
