export const extension = globalThis.browser ?? globalThis.chrome
export const defaults = { mode: 'pinyin', level: 1 }

export function siteKey(url) {
  try {
    const current = new URL(url)
    if (['http:', 'https:'].includes(current.protocol))
      return 'paused:' + current.hostname.toLowerCase().replace(/^www\./, '')
  } catch {}
  return ''
}

export async function settings(key) {
  const result = await extension.storage.local.get(['mode', 'level', key])
  return {
    mode: ['pinyin', 'characters', 'off'].includes(result.mode) ? result.mode : defaults.mode,
    level:
      Number.isInteger(result.level) && result.level >= 1 && result.level <= 7
        ? result.level
        : defaults.level,
    paused: !!key && result[key] === true
  }
}
