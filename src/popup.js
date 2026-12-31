import { extension, settings, siteKey } from './settings.js'

const modes = document.querySelector('fieldset')
const level = document.querySelector('#level')
const pause = document.querySelector('#pause')
const site = document.querySelector('#site')
const error = document.querySelector('output')

function fail() {
  error.hidden = false
  error.textContent = 'Could not save settings. Reopen Mandarin to try again.'
}

async function show() {
  const [tab] = await extension.tabs.query({ active: true, currentWindow: true })
  const key = siteKey(tab?.url)
  const prefs = await settings(key)
  modes.querySelector('[value="' + prefs.mode + '"]').checked = true
  level.value = String(prefs.level)
  modes.disabled = false
  level.disabled = false
  if (key) {
    site.textContent = key.slice(7)
    site.title = site.textContent
    pause.checked = prefs.paused
    pause.closest('label').hidden = false
  }
  const checked = () => modes.querySelector('input:checked')
  checked().focus({ preventScroll: true })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return
    const controls = key ? [checked(), level, pause] : [checked(), level]
    const i = controls.indexOf(event.target)
    if (i === -1) return
    const next = controls[i + (event.shiftKey ? -1 : 1)]
    if (!next) return
    event.preventDefault()
    next.focus()
  })
  document.addEventListener('change', async (event) => {
    error.hidden = true
    try {
      if (event.target === pause && key) {
        if (pause.checked) await extension.storage.local.set({ [key]: true })
        else await extension.storage.local.remove(key)
      } else if (event.target === level)
        await extension.storage.local.set({ level: Number(level.value) })
      else if (event.target.name === 'mode')
        await extension.storage.local.set({ mode: event.target.value })
    } catch {
      fail()
    }
  })
}

show().catch(fail)
