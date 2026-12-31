import { openModel } from './model.js'
import { grade } from './grading.js'
import { eligible } from './sentences.js'

const extension = globalThis.browser ?? globalThis.chrome
const cache = new Map()
let model
let idle
let chain = Promise.resolve()

async function read(name) {
  const response = await fetch(extension.runtime.getURL('local/' + name))
  if (!response.ok) throw Error('Unable to read translation files')
  return new Uint8Array(await response.arrayBuffer())
}

async function translate(lines) {
  const missing = [...new Set(lines.filter((line) => !cache.has(line)))]
  if (missing.length) {
    clearTimeout(idle)
    model ??= await openModel(read)
    const outputs = model(missing)
    for (const [index, line] of missing.entries()) cache.set(line, grade(line, outputs[index]))
    idle = setTimeout(() => {
      model = undefined
      cache.clear()
    }, 120000)
  }
  const values = lines.map((line) => cache.get(line))
  while (cache.size > 256) cache.delete(cache.keys().next().value)
  return values
}

extension.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.kind !== 'sentences') return false
  const lines = message.lines
  if (
    !Array.isArray(lines) ||
    !lines.length ||
    lines.length > 5 ||
    !lines.every((line) => typeof line === 'string' && eligible(line, 7))
  )
    return false
  const task = chain
    .then(() => translate(lines))
    .catch((error) => {
      model = undefined
      console.error('Mandarin could not run the offline model', error.name)
      return null
    })
  chain = task.then(() => undefined)
  if (globalThis.browser) return task
  task.then(respond)
  return true
})

extension.storage.onChanged.addListener((changes, area) => {
  if (area === 'local') {
    cache.clear()
    if (changes.mode?.newValue === 'off' || changes.level?.newValue < 2) model = undefined
  }
})
