import { pinyin } from 'pinyin-pro'
import { entries } from './vocabulary.js'

const words = new Intl.Segmenter('zh-Hans', { granularity: 'word' })
const readings = {
  双人桌: 'shuāngrénzhuō',
  朋友: 'péngyou',
  衣服: 'yīfu',
  眼睛: 'yǎnjing',
  兄弟: 'xiōngdì',
  东西: 'dōngxi',
  孩子: 'háizi',
  房子: 'fángzi',
  名字: 'míngzi',
  汉语: 'Hànyǔ',
  北京: 'Běijīng',
  纽约: 'Niǔyuē',
  纽约市: 'Niǔyuē Shì',
  中国: 'Zhōngguó',
  美国: 'Měiguó',
  银行: 'yínháng',
  早上: 'zǎoshang',
  晚上: 'wǎnshang',
  时候: 'shíhou',
  觉得: 'juéde',
  什么: 'shénme',
  妈妈: 'māma',
  爸爸: 'bàba',
  椅子: 'yǐzi',
  桌子: 'zhuōzi',
  儿子: 'érzi',
  妻子: 'qīzi',
  关系: 'guānxi',
  消息: 'xiāoxi',
  故事: 'gùshi',
  心脏: 'xīnzàng',
  假日: 'jiàrì',
  哥哥: 'gēge'
}

function joinSyllables(parts) {
  return parts.map((unit, i) => (i && /^[aāáǎàeēéěèoōóǒò]/i.test(unit) ? "'" + unit : unit)).join('')
}

export function nounReading(value) {
  if (value.length > 3) return romanize(value, false)
  return readings[value] ?? joinSyllables(pinyin(value, { type: 'array' }))
}

const punctuation = {
  '，': ',',
  '。': '.',
  '？': '?',
  '！': '!',
  '：': ':',
  '、': ',',
  '；': ';',
  '“': '“',
  '”': '”'
}
const compounds = new Set([
  '双人桌', '河岸', '电动', '计算机', '航班', '文档', '入住', '笔记本', '多样性',
  '可持续性', '公交', '经济学家', '数学家', '量子', '光合', '微处理器'
])
for (const { zh } of entries()) if (zh.length === 3 && !zh.startsWith('一')) compounds.add(zh)
const cut = new RegExp(
  '(' + [...compounds].join('|') +
    '|我们|你们|他们|她们|它们|孩子们|朋友们|[我你他她它](?!们)|[一二三四五六七八九十两几这那][本张个台位只辆座所家间条杯瓶部把份名种栋列支匹场棵朵扇套段首件根年天次周颗块封节架幅项趟款篇片顿])',
  'gu'
)
const segmenter = (text) => Array.from(words.segment(text), (item) => item.segment)

export function* splitChinese(value) {
  for (const [i, group] of value.split(cut).entries()) {
    if (!group) continue
    if (i % 2 === 0) {
      for (const segment of segmenter(group)) {
        if (/^(?:留在|坐在|放在|站在|住在|喝杯|很好|包里|性的)$/.test(segment)) yield* segment
        else yield segment
      }
    } else if (/^[一二三四五六七八九十两几这那]/.test(group)) yield* group
    else if (group === '孩子们' || group === '朋友们') yield* [group.slice(0, -1), '们']
    else yield group
  }
}

export function romanize(zh, capitalize = true) {
  const units = pinyin(zh, { type: 'array', toneSandhi: true })
  const output = []
  let position = 0
  for (const word of splitChinese(zh)) {
    const n = Array.from(word).length
    const part = units.slice(position, position + n)
    position += n
    if (!word.trim()) continue
    if (/^[，。！？：、；,.?!:;”]$/.test(word)) {
      if (output.length) output[output.length - 1] += punctuation[word] ?? word
    } else if (word === '个' && /^(yí|liǎng|sān|zhè|nà|jǐ)$/.test(output.at(-1))) {
      output.push('ge')
    } else if (word === '们' && output.length) {
      output[output.length - 1] += 'men'
    } else {
      output.push(readings[word] ?? joinSyllables(part))
    }
  }
  const py = output.join(' ')
  return capitalize ? py.charAt(0).toUpperCase() + py.slice(1) : py
}
