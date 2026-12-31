import { idiom } from './sentences.js'

const counts = ['a', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const countReadings = ['yī', 'yī', 'liǎng', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ', 'shí']
const possessives = new Map([
  ['my', ['我的', 'wǒ de']],
  ['your', ['你的', 'nǐ de']],
  ['his', ['他的', 'tā de']],
  ['her', ['她的', 'tā de']],
  ['our', ['我们的', 'wǒmen de']],
  ['their', ['他们的', 'tāmen de']]
])
const exceptions = {
  book: [
    /\b(?:to|can|could|will|should|must|would|us|by the|throw the|cook the|lets|let's|please|we|you|they|i) $/,
    /^(?: (?:a|an|your|my|our|the|it|now|online|tickets?|flights?|hotels?|today|in advance))\b/
  ],
  table: [
    /\b(?:data|database|periodic|pivot|truth|hash|sql|league|contents|on the negotiating|off the|(?:book|reserve)(?:d)? a) $/,
    /^ (?:of|below|above|shows?|lists?|contains?|summarizes?|\d|tennis|for (?:one|two|three|four|five|six))\b/
  ],
  office: [/\b(?:post|box|hold|in|take|took|taking|run for|running for|public|elected|out of) $/],
  river: [null, /^ banks?\b/],
  safety: [null, /^ nets?\b/],
  organization: [/\b(?:storage|home|closet|kitchen|garage|office)(?: &| and)? $/],
  organisation: [/\b(?:storage|home|closet|kitchen|garage|office)(?: &| and)? $/],
  library: [
    /\b(?:code|class|javascript|standard|python|shared|runtime|static|software|programming|package|component|ui|function|math|system|media|image|graphics|photo|video|music|asset|font|digital|game|third.party) $/,
    /^ (?:function|file|package|version|for|of (?:code|modules|songs|movies|images|videos|files|components))\b/
  ],
  store: [/\b(?:app|play|online|web|data|memory) $/],
  train: [null, /^ (?:of thought|a|the|your|my|our|an|models?|with|for)\b/],
  photo: [null, /^ library\b/],
  music: [null, /^ library\b/],
  computer: [null, /^ (?:vision|science|mouse|graphics)\b/],
  name: [/\b(?:class|user|variable|function|domain|file|component|display|package) $/],
  country: [null, /^ music\b/],
  world: [null, /^ (?:cup|war|wide web|series|health organization|bank|trade|record|of warcraft)\b/],
  dog: [/\bhot $/],
  school: [null, /^ of (?:thought|fish)\b/],
  child: [
    /\b(?:parent|first|last|nth) $/,
    /^ (?:node|process|element|component|class|selector|object|theme)\b/
  ],
  team: [null, /^ up\b/],
  house: [/\b(?:white|upper|lower|opera) $/, /^ of (?:commons|representatives|lords|cards)\b/],
  room: [
    /\b(?:make|makes|making|leave|leaves|little|much|enough|more|some|any|no) $/,
    /^ (?:for|to|temperature)\b/
  ],
  water: [/\b(?:to|please|must|should|can|you|i|we|they) $/, /^ (?:your|my|the|a|those|our|his|her)\b/],
  mouse: [/\b(?:computer|wireless|gaming|right|left) $/, /^ (?:button|pointer|click|event)\b/],
  earth: [/\b(?:rare|scorched) $/],
  apple: [null, /^ (?:inc|music|tv|watch|pay|store|intelligence|silicon|news|id)\b/],
  coffee: [null, /^ table\b/],
  file: [null, /^ (?:a|an|your|the)\b/],
  patient: [/\b(?:be|stay|remain|very|more|so|most) $/],
  phone: [null, /^ (?:home|number|numbers|call|calls|booth|us|me|them|you)\b/]
}
const riskyVerbs = new Set(
  'book phone film photograph chair train plane store shop test answer plan question park gift name address interview report message email file document model process screen map house team water game'.split(
    ' '
  )
)
const nounCue =
  /\b(a|an|the|another|any|this|these|that|those|new|old|last|first|no|my|his|her|our|their|its|your|one|two|three|four|five|six|seven|eight|nine|ten|by|via|every|each|\d+) $/
const nextVerb = /^ (?:is|are|was|were|will|has|have|had|that|with|which|from|on|at|for|in|to)\b/
const irregular = new Map([
  ['children', 'child'],
  ['countries', 'country'],
  ['libraries', 'library'],
  ['mice', 'mouse']
])
const exceptionKey = (word) => irregular.get(word) ?? word.replace(/s$/, '')

const computing =
  /\b(?:python|perl|rust|java(?:script)?|programming|software|frameworks?|compilers?|modules?|runtime|api|developer|install|packages?|open.source|html|css|react|django|github|node\.js|documentation)\b/i

function allowed(text, start, end, key, software) {
  const word = text.slice(start, end)
  const left = text.slice(Math.max(0, start - 60), start).toLowerCase()
  const right = text.slice(end, end + 52).toLowerCase()
  if (/[\p{L}\p{N}_@/#.’'-]$/u.test(left) || /^[\p{L}\p{N}_@/’-]|^['-][a-z]|^\.[a-z]/u.test(right))
    return false
  if (word === word.toUpperCase() || /^Apple\b/.test(word)) return false
  if (
    /^[A-Z]/.test(word) &&
    !['china', 'new york', 'new york city', 'beijing', 'united states', 'earth', 'chinese language'].includes(key)
  ) {
    if (left.trim() && !/[.!?:“"]\s*$/.test(left)) return false
    if (/^ [A-Z][a-z]/.test(text.slice(end))) return false
  }
  if (/^jobs?$/.test(key) && word.toLowerCase() === text.trim().toLowerCase()) return false
  if (key === 'new york' && /^ [A-Z]/.test(text.slice(end))) return false
  const root = exceptionKey(key)
  if (
    software &&
    /^(?:library|family|development|tree|mouse|child|window|table|memory|name|store)$/.test(root)
  )
    return false
  if (
    root === 'library' &&
    !/\b(?:local|public|school|town|city|university|campus|neighborhood|college|book|books|read|reading|visit|visited|borrow|borrowed|walk|walked|librarian|downtown|nearest|building|buildings)\b/i.test(
      text
    )
  )
    return false
  const [before, after] = exceptions[root] ?? []
  if (before?.test(left) || after?.test(right)) return false
  if (riskyVerbs.has(root) && !nounCue.test(left) && !nextVerb.test(right) && !key.endsWith('s'))
    return false
  if (riskyVerbs.has(root) && /\b(?:to|must|please|will|can|should|they|we|i|you|she|he) $/.test(left))
    return false
  return true
}

function expand(text, start, zh, py, measure, measurePy, level) {
  const previous = text.slice(0, start).match(/\b([a-z]+|10|[1-9]) $/i)
  if (!previous) return { start, zh, py }
  const prefix = previous[1].toLowerCase()
  if (/^\d+$/.test(prefix) && /\d\s*(?:[-–—.,/]|to)\s*$/i.test(text.slice(0, previous.index)))
    return null
  const owner = possessives.get(prefix)
  if (owner && level >= 2 && !zh.startsWith('一')) {
    return { start: previous.index, zh: owner[0] + zh, py: owner[1] + ' ' + py }
  }
  if (zh.startsWith('一') && prefix === 'a') return { start: previous.index, zh, py }
  if (zh.startsWith('一')) return null
  if (!measure) return { start, zh, py }
  const index = /^\d+$/.test(prefix) ? Number(prefix) : counts.indexOf(prefix === 'an' ? 'a' : prefix)
  if (index < 0) return { start, zh, py }
  const numeral = '一一两三四五六七八九十'[index]
  const pronunciation = index <= 1 ? (/[àèìòùǜ]/.test(measurePy) ? 'yí' : 'yì') : countReadings[index]
  return {
    start: previous.index,
    zh: numeral + measure + zh,
    py: pronunciation + ' ' + (measure === '个' ? 'ge' : measurePy) + ' ' + py
  }
}

export function makeMatcher(entries) {
  const lookup = new Map(Object.entries(entries))
  const starts = new Set([...lookup.keys()].map((word) => word.split(' ')[0]))
  return (text, level, topic = '') => {
    if (idiom.test(text)) return []
    const software = computing.test(text) || computing.test(topic)
    const matches = []
    const tokens = [...text.matchAll(/[a-z]+(?:-[a-z]+)*/gi)]
    const maximum =
      level === 1
        ? Math.max(1, Math.min(3, Math.ceil(tokens.length / 15)))
        : Math.max(2, Math.ceil(tokens.length / 4))
    let last = 0
    for (let i = 0; i < tokens.length && matches.length < maximum; i++) {
      const start = tokens[i].index
      if (!starts.has(tokens[i][0].toLowerCase())) continue
      for (let j = Math.min(i + 3, tokens.length - 1); j >= i; j--) {
        const end = tokens[j].index + tokens[j][0].length
        const key = text.slice(start, end).toLowerCase()
        const entry = lookup.get(key)
        if (!entry) continue
        const [need, zh, py, measure, measurePy] = entry
        if (need > level) {
          if (
            j > i &&
            /^(?:post office|river bank|safety net|social safety net|standard library|software library|web development|software development|computer science|artificial intelligence|business trip|machine learning|phone number|whole number|credit card|data|united states|new york city)/.test(
              key
            )
          ) {
            i = j
            break
          }
          continue
        }
        if (!allowed(text, start, end, key, software)) break
        const choice = expand(text, start, zh, py, measure, measurePy, level)
        if (!choice || choice.start < last) break
        const capital = /^[A-Z]/.test(text[choice.start])
        if (capital) choice.py = choice.py[0].toUpperCase() + choice.py.slice(1)
        matches.push({ ...choice, end })
        last = end
        i = j
        break
      }
    }
    return matches
  }
}
