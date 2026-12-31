import { entries } from '../src/vocabulary.js'
import { nounReading } from '../src/reading.js'

export function lexicon() {
  const result = {}
  for (const { level, forms, zh, measure } of entries()) {
    const reading = zh.startsWith('一')
      ? 'yì ' + nounReading(zh[1]) + ' ' + nounReading(zh.slice(2))
      : nounReading(zh)
    for (const form of forms.toLowerCase().split('/')) {
      const variants = form.endsWith('+') ? [form.slice(0, -1), form.slice(0, -1) + 's'] : [form]
      for (const word of variants) {
        if (result[word]) throw Error('Duplicate entry ' + word)
        result[word] = [level, zh, reading, measure, measure && nounReading(measure)]
      }
    }
  }
  return result
}
