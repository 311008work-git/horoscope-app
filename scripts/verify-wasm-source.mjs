import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(path.join(root, 'licenses/wasm-source.json'), 'utf8'))
const installed = JSON.parse(await readFile(path.join(root, 'node_modules/swisseph-wasm/package.json'), 'utf8'))
if (installed.version !== manifest.version) {
  throw new Error('swisseph-wasm version changed. Update its corresponding source and manifest.')
}

for (const file of [{ path: manifest.archive, sha256: manifest.archiveSha256 }, ...manifest.files]) {
  const actual = createHash('sha256').update(await readFile(path.join(root, file.path))).digest('hex')
  if (actual !== file.sha256) {
    throw new Error(`Source provenance mismatch: ${file.path}. Review the source snapshot before building.`)
  }
}
console.log(`Verified swisseph-wasm@${manifest.version} and source archive (${manifest.revision})`)
