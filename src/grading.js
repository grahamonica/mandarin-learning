import {
  hsk31WordsLevel1,
  hsk31WordsLevel2,
  hsk31WordsLevel3,
  hsk31WordsLevel4,
  hsk31WordsLevel5,
  hsk31WordsLevel6,
  hsk31WordsLevel7to9
} from '@leonsilicon/hsk3.1'
import { romanize, splitChinese } from './reading.js'

const levels = [
  [],
  hsk31WordsLevel1,
  hsk31WordsLevel2,
  hsk31WordsLevel3,
  hsk31WordsLevel4,
  hsk31WordsLevel5,
  hsk31WordsLevel6,
  hsk31WordsLevel7to9
]
const ranks = new Map()
for (const [index, list] of levels.entries()) {
  for (const term of list.flat()) if (!ranks.has(term)) ranks.set(term, index)
}
for (const term of '一 二 两 三 四 五 六 七 八 九 十 了 的 们 本 个 吗 呢 吧 台 张 只 位 所 中国 北京 美国 这 那 在 我 你 他 她 它 很 没 有 是 不 和 书 桌子 昨天 今天 明天 朋友 电脑 学生 书包 学校 房子'.split(
  ' '
))
  ranks.set(term, 1)

function difficulty(zh) {
  let level = 2
  if (/被|把|因为|所以|除了|然而|如果|越来|过了|正在|虽然|但[是,，]|已经/.test(zh)) level = 3
  if (/尽管|即使|为了|既然|只要|无论|由于|否则|不仅|甚至|之所以|与其/.test(zh)) level = 4
  if (/鉴于|得以|以便|由此|并非|除非|进而|从而|一旦|何况/.test(zh)) level = 5
  let highest = 1
  let unfamiliar = 0
  let wordCount = 0
  for (const word of splitChinese(zh)) {
    if (!/\p{Script=Han}/u.test(word)) continue
    wordCount++
    let rank = ranks.get(word)
    if (!rank && word.length <= 3)
      rank = Math.min(8, Math.max(...[...word].map((c) => ranks.get(c) ?? 8)) + 1)
    if (!rank || rank > 7) unfamiliar++
    else highest = Math.max(rank, highest)
  }
  if (unfamiliar) level = unfamiliar <= Math.ceil(wordCount * 0.09) ? 6 : 7
  if (wordCount > 16) level = Math.max(level, 4)
  if (wordCount > 25) level = Math.max(level, 5)
  return Math.max(level, highest)
}

const numberList = (value) => (value.match(/\d+(?:\.\d+)?/g) ?? []).sort().join('|')
const negative = /\b(?:no|never|not|nothing|nobody|without|neither)\b|n['’]t\b/i

export function grade(en, raw) {
  let zh = raw.trim().replace(/(?<=\p{Script=Han})\s+(?=\p{Script=Han})/gu, '')
  if (!zh || !/\p{Script=Han}/u.test(zh) || /[a-z]{4}/i.test(zh) || /(\p{Script=Han}{2,})\1\1/u.test(zh))
    return null
  if (zh.length < en.length * 0.12 || zh.length > en.length * 1.25) return null
  if (numberList(en) !== numberList(zh)) return null
  if (/([\p{Script=Han}]{2,})\s*[（(]\s*\1\s*[）)]/u.test(zh)) return null
  if (/\b(?:software|code|programming|python|perl|javascript|modules?)\b/i.test(en) && /图书馆/.test(zh))
    return null
  if (negative.test(en) && !/不|没|无|未|别|非|禁止|莫/.test(zh)) return null
  if (en.endsWith('?') !== /[?？]$/.test(zh)) return null
  if (!/[。？！.!?]$/.test(zh)) return null
  if (/\briver ?bank\b/i.test(en) && /银行/.test(zh)) return null
  if (
    /\bbook (?:a |the |my |an )?(?:flight|hotel|room|table|ticket|seat)\b/i.test(en) &&
    !/订|预定|预约/.test(zh)
  )
    return null
  if (
    /\b(?:one|two|three|four|five|six|seven|eight|nine|ten) books?\b/i.test(en) &&
    !/本书|本新书|本旧书/.test(zh)
  )
    return null
  if (
    /^(?:i|we|they|you|he|she) (?:have|has) lived (?:here|there) for [a-z0-9]+ years?\.$/i.test(en) &&
    /住了.+年。$/.test(zh)
  )
    zh = zh.slice(0, -1) + '了。'
  if (/\b(?:book|reserve) a table for two\b/i.test(en)) {
    zh = zh.replace('为两个人预订一张桌子', '预订一张双人桌')
  }
  zh = zh
    .replace(/,(?!\d)/g, '，')
    .replace(/[?]$/, '？')
    .replace(/!$/, '！')
    .replace(/\.$/, '。')
  const level = difficulty(zh)
  const py = romanize(zh)
  if (/[\p{Script=Han}]/u.test(py)) return null
  return { zh, py, level }
}
