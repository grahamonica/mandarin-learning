import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import manifest from '@langle/mt-en-zh/manifest.json' with { type: 'json' }

export const assets = ['engine.wasm', ...Object.keys(manifest.files)]

export async function readAsset(name) {
  if (name === 'engine.wasm')
    return readFile(createRequire(import.meta.url).resolve('@anylang/bergamot-wasm/wasm'))
  const { parts, sha256 } = manifest.files[name]
  const data = Buffer.concat(
    await Promise.all(parts.map((file) => readFile('node_modules/@langle/mt-en-zh/' + file.path)))
  )
  if (createHash('sha256').update(data).digest('hex') !== sha256)
    throw Error('Model file corrupted: ' + name)
  return data
}
