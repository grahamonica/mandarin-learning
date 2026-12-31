import { openModel } from '../src/model.js'
import { readAsset } from './assets.mjs'

const lines = [
  'I bought three books yesterday.',
  'She left her phone on the table.',
  'We need to book a table for two.',
  'The children are playing by the river bank.',
  'I have lived here for three years.',
  'He did not go to school because it was raining.'
]
const start = performance.now()
const translate = await openModel(readAsset)
console.log('Ready in', Math.round(performance.now() - start), 'ms')
for (const group of [lines, lines]) {
  const before = performance.now()
  const results = translate(group)
  console.log('Batch in', Math.round(performance.now() - before), 'ms')
  for (const [i, text] of results.entries()) console.log(lines[i], text)
}
