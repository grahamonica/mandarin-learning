import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lexicon } from '../scripts/lexicon.mjs'
import { makeMatcher } from '../src/phrases.js'
import { openModel } from '../src/model.js'
import { readAsset } from '../scripts/assets.mjs'
import { grade } from '../src/grading.js'
import { eligible } from '../src/sentences.js'
import { defaults, siteKey } from '../src/settings.js'

test('HSK 1 starts with a light touch and uses a classifier for books', () => {
  const words = lexicon()
  const match = makeMatcher(words)
  assert.equal(defaults.level, 1)
  assert.equal(Math.min(...Object.values(words).map(([level]) => level)), 1)
  assert.equal(match('My friend has a new computer.', 1).length, 1)
  assert.deepEqual(match('We need to book a table for two.', 1), [])
  assert.equal(match('I bought three books yesterday.', 1)[0].py, 'sān běn shū')
  assert.deepEqual(match('An Arctic Tern usually lays 1-3 eggs.', 1), [])
})

test('Offline translation reorders time and uses measure words before the difficulty check', async () => {
  const english = 'I bought three books yesterday.'
  const translate = await openModel(readAsset)
  const [raw] = translate([english])
  assert.equal(eligible(english, 1), false)
  assert.equal(eligible(english, 2), true)
  assert.deepEqual(grade(english, raw), {
    level: 2,
    zh: '我昨天买了三本书。',
    py: 'Wǒ zuótiān mǎi le sān běn shū.'
  })
  assert.equal(grade('We did not leave.', '我们走了。'), null)
})

test('Website pause covers www and the bare site but keeps distinct services independent', () => {
  assert.equal(siteKey('https://www.example.com/a'), siteKey('http://example.com/b'))
  assert.notEqual(siteKey('https://mail.example.com/'), siteKey('https://example.com/'))
  assert.equal(siteKey('chrome://extensions'), '')
})
