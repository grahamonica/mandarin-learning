import { extension, settings, siteKey } from './settings.js'
import { makeMatcher } from './phrases.js'
import { abbreviation, eligible } from './sentences.js'

const phrases = makeMatcher(LEXICON)
const key = siteKey(location.href)
const split = new Intl.Segmenter('en', { granularity: 'sentence' })
const excluded = [
  'script',
  'style',
  'noscript',
  'template',
  'code',
  'kbd',
  'samp',
  'var',
  'pre',
  'svg',
  'math',
  'canvas',
  'textarea',
  'input',
  'select',
  'button',
  'label',
  'form',
  'datalist',
  'dialog',
  'nav',
  'footer',
  'aside',
  'audio',
  'video',
  'iframe',
  '[hidden]',
  '[inert]',
  '[aria-hidden="true"]',
  '[translate="no"]',
  '[role="navigation"]',
  '[role="toolbar"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[role="dialog"]',
  '[role="button"]',
  '[role="textbox"]',
  '[role="search"]',
  '[role="combobox"]',
  '[role="tablist"]',
  '[aria-live]:not([aria-live="off"])',
  '[contenteditable]:not([contenteditable="false"])',
  '.notranslate',
  '.pagetop',
  '.hnmore',
  '.navbar',
  '[role="menubar"]',
  '[role="tab"]',
  '[role="switch"]',
  '.sr-only',
  '.visually-hidden',
  '.visuallyhidden',
  '.skip-link',
  '[role="status"]',
  '[role="alert"]',
  '[role="banner"]',
  '[class*="cookie-banner" i]',
  '[class*="cookie-consent" i]',
  '.monaco-editor',
  '.cm-editor',
  '.CodeMirror',
  '.ace_editor',
  '.katex',
  '.MathJax',
  '[data-lexical-editor]',
  '[data-slate-editor]',
  '[data-gramm]',
  '[data-testid="tweetTextarea_0"]'
].join(',')
const states = new Map()
let seen = new WeakSet()
let options
let pointer
let position
let hoverFrame = 0
let scrollTimer
let configVersion = 0
let pending = []
let busy = false
let scans = []
let frame = 0
let discardDetached = false
let warned = false
const changesByPage = new WeakMap()
const roots = new Set()

function inside(rect, x, y) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
}

function rectangles(state, piece) {
  const range = document.createRange()
  range.setStart(state.node, piece.left)
  range.setEnd(state.node, piece.right)
  return [...range.getClientRects()]
}

function current(state) {
  return states.get(state.node) === state && state.node.data === state.rendered
}

function render(state) {
  if (!current(state)) return
  const { node, source, parts } = state
  let data = ''
  let head = 0
  for (const item of parts) {
    data += source.slice(head, item.start)
    item.left = data.length
    data +=
      pointer?.item === item
        ? source.slice(item.start, item.end)
        : options.mode === 'characters'
          ? item.zh
          : item.py
    item.right = data.length
    head = item.end
  }
  data += source.slice(head)
  if (data === state.rendered) return
  state.rendered = data
  node.data = data
}

function leave() {
  if (!pointer) return
  const { state } = pointer
  pointer = undefined
  render(state)
  if (state.ready) apply(state)
}

function reveal(state, x, y, index) {
  if (!state || !current(state) || !state.node.isConnected) return false
  const selection = window.getSelection()
  if (selection && !selection.isCollapsed && selection.containsNode(state.node, true)) return false
  for (const item of state.parts) {
    if (index !== undefined && (index < item.left || index > item.right)) continue
    const rects = rectangles(state, item)
    if (!rects.some((rect) => inside(rect, x, y))) continue
    pointer = { state, item, rects }
    render(state)
    rects.push(...rectangles(state, item))
    return true
  }
  return false
}

function hover() {
  hoverFrame = 0
  if (!position || !states.size) return
  const { x, y } = position
  if (pointer) {
    if (
      current(pointer.state) &&
      pointer.state.node.isConnected &&
      pointer.rects.some((rect) => inside(rect, x, y))
    )
      return
    leave()
  }
  const point = document.caretPositionFromPoint?.(x, y) ?? document.caretRangeFromPoint?.(x, y)
  const direct = states.get(point?.offsetNode ?? point?.startContainer)
  if (direct && reveal(direct, x, y, point.offset ?? point.startOffset)) return
  for (const element of document.elementsFromPoint(x, y)) {
    if (element === document.documentElement) break
    if (element.childNodes.length > 64) continue
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && reveal(states.get(node), x, y)) return
    }
  }
}

function move(event) {
  if (event.buttons || event.pointerType === 'touch') return
  position = { x: event.clientX, y: event.clientY }
  if (!hoverFrame && states.size) hoverFrame = requestAnimationFrame(hover)
}

function resetHover() {
  position = undefined
  clearTimeout(scrollTimer)
  cancelAnimationFrame(hoverFrame)
  hoverFrame = 0
  leave()
}

function scrollPage(event) {
  if (!position) return
  if (pointer && event.target.contains?.(pointer.state.node)) leave()
  clearTimeout(scrollTimer)
  scrollTimer = setTimeout(() => {
    if (position && !hoverFrame) hoverFrame = requestAnimationFrame(hover)
  }, 100)
}

function apply(state) {
  if (!current(state)) return
  if (pointer?.state === state) {
    state.ready = true
    return
  }
  state.ready = false
  state.parts = state.groups.flatMap((group) => group.parts)
  render(state)
  if (!state.parts.length && !state.waiting) states.delete(state.node)
}

async function pump() {
  if (busy || document.hidden) return
  busy = true
  try {
    while (pending.length && !document.hidden) {
      const batch = []
      while (pending.length && batch.length < 5) {
        const job = pending.shift()
        if (current(job.state) && job.state.node.isConnected) batch.push(job)
      }
      if (!batch.length) break
      let replies
      try {
        replies = await extension.runtime.sendMessage({
          kind: 'sentences',
          lines: batch.map((job) => job.text)
        })
      } catch (error) {
        if (!warned) console.warn('Mandarin could not reach the offline engine', error.name)
      }
      if (!replies && !warned)
        console.warn('Mandarin is using vocabulary only. Reload the extension and refresh this page.')
      warned = !replies
      const dirty = new Set()
      for (const [i, { state, group, start, text }] of batch.entries()) {
        if (!current(state)) continue
        state.waiting--
        const result = replies?.[i]
        if (result && result.level <= options.level)
          group.parts = [{ ...result, start, end: start + text.length }]
        dirty.add(state)
      }
      for (const state of dirty) apply(state)
      if (pending.length) await new Promise((resolve) => setTimeout(resolve, 0))
    }
  } finally {
    busy = false
  }
}

function allowed(element) {
  if (!element?.isConnected || element.isContentEditable || element.closest(excluded)) return false
  const language = element.closest('[lang]')?.lang
  return !language || /^(?:en|eng)(?:-|_|$)/i.test(language)
}

function read(node) {
  if (seen.has(node) || !node.isConnected) return
  const source = node.data
  if (!/[a-z]{2}/i.test(source) || source.length > 24000) return
  if (
    /^\s*(?:(?:this (?:website|site) uses cookies|skip (?:to|navigation|.* list))|(?:accept|reject|manage|allow) (?:all )?cookies|cookie (?:policy|settings|preferences)|privacy policy|terms of (?:service|use)|sign (?:in|up)|log (?:in|out)|subscribe|show keyboard shortcuts|view keyboard shortcuts)\b/i.test(
      source
    )
  )
    return
  seen.add(node)
  const element = node.parentElement
  const state = { node, source, rendered: source, groups: [], parts: [], waiting: 0 }
  const prose =
    options.level >= 2 && !element.closest('a,h1,h2,h3,h4,h5,h6,th,summary,time,abbr,cite,figcaption')
  for (const { segment, index } of split.segment(source)) {
    const text = segment.trim()
    if (!text) continue
    const start = index + segment.indexOf(text)
    const group = {
      parts: phrases(text, options.level, document.title).map((item) => ({
        ...item,
        start: item.start + start,
        end: item.end + start
      }))
    }
    state.groups.push(group)
    if (!prose || !eligible(text, options.level)) continue
    const prefix = index
      ? source.slice(Math.max(0, index - 16), index)
      : node.previousSibling?.textContent?.slice(-16)
    if ((!index && node.previousSibling && !/[.!?]\s*$/.test(prefix ?? '')) || abbreviation.test(prefix ?? ''))
      continue
    state.waiting++
    pending.push({ state, group, start, text })
  }
  if (!state.waiting && !state.groups.some((g) => g.parts.length)) return
  states.set(node, state)
  apply(state)
}

const near = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      near.unobserve(target)
      if (!allowed(target)) continue
      for (const child of target.childNodes) if (child.nodeType === Node.TEXT_NODE) read(child)
    }
    pump()
  },
  { rootMargin: '75% 0px 120% 0px' }
)

function discard(node) {
  const state = states.get(node)
  if (state) {
    if (pointer?.state === state) pointer = undefined
    states.delete(node)
    if (state.rendered !== state.source && node.data === state.rendered) node.data = state.source
  }
  seen.delete(node)
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(processScans)
}

function processScans() {
  frame = 0
  const until = performance.now() + 7
  if (discardDetached) {
    discardDetached = false
    for (const node of states.keys()) if (!node.isConnected) discard(node)
  }
  while (scans.length) {
    const walk = scans[0]
    const node = walk.root.isConnected ? walk.nextNode() : null
    if (!node) {
      roots.delete(walk.root)
      scans.shift()
    } else if (
      node.nodeType === Node.TEXT_NODE &&
      !seen.has(node) &&
      node.parentElement &&
      /[a-z]{2}/i.test(node.data)
    )
      near.observe(node.parentElement)
    if (performance.now() >= until) {
      schedule()
      break
    }
  }
}

function scan(root) {
  if (!root?.isConnected) return
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.parentElement && !seen.has(root)) near.observe(root.parentElement)
    return
  }
  if (root.nodeType !== Node.ELEMENT_NODE || roots.has(root) || root.closest(excluded)) return
  roots.add(root)
  scans.push(
    document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT
        return node.matches(excluded) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP
      }
    })
  )
  schedule()
}

const updates = new MutationObserver((changes) => {
  for (const change of changes) {
    const node = change.target
    if (change.type === 'characterData') {
      if (states.get(node)?.rendered === node.data) continue
      const previous = states.get(node)
      const reset = previous && previous.source === node.data
      if (reset) changesByPage.set(node, (changesByPage.get(node) ?? 0) + 1)
      discard(node)
      if (reset && changesByPage.get(node) >= 2) seen.add(node)
      else scan(node)
    } else if (change.type === 'attributes') {
      if (states.size && node.hasChildNodes()) {
        for (const child of states.keys())
          if (node.contains(child) && !allowed(child.parentElement)) discard(child)
      }
      scan(node)
    } else {
      if (change.removedNodes.length) {
        discardDetached = true
        for (const removed of change.removedNodes)
          if (removed.nodeType === Node.ELEMENT_NODE) near.unobserve(removed)
        schedule()
      }
      for (const child of change.addedNodes) scan(child)
    }
  }
})

const outside = (event) => {
  if (!event.relatedTarget) resetHover()
}

const movement = ['pointermove', 'pointerover', 'mousemove', 'mouseover']

function stop() {
  updates.disconnect()
  near.disconnect()
  cancelAnimationFrame(frame)
  frame = 0
  scans = []
  roots.clear()
  pending = []
  pointer = undefined
  resetHover()
  for (const node of states.keys()) discard(node)
  seen = new WeakSet()
  for (const type of movement) window.removeEventListener(type, move, true)
  window.removeEventListener('pointerout', outside, true)
  window.removeEventListener('mouseout', outside, true)
  window.removeEventListener('blur', resetHover)
  window.removeEventListener('scroll', scrollPage, true)
}

function start() {
  if (
    /^(?:just a moment|attention required|verify you are human|security verification)/i.test(
      document.title
    )
  )
    return
  if (!document.body || document.designMode === 'on' || options.paused || options.mode === 'off') return
  for (const type of movement) window.addEventListener(type, move, { capture: true, passive: true })
  window.addEventListener('pointerout', outside, true)
  window.addEventListener('mouseout', outside, true)
  window.addEventListener('blur', resetHover)
  window.addEventListener('scroll', scrollPage, { capture: true, passive: true })
  updates.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['contenteditable', 'translate', 'lang', 'hidden', 'aria-hidden']
  })
  scan(document.body)
}

async function refresh(force = false) {
  const request = ++configVersion
  const next = await settings(key)
  if (request !== configVersion) return
  const previous = options
  options = next
  if (
    !force &&
    previous &&
    previous.level === next.level &&
    previous.paused === next.paused &&
    previous.mode !== 'off' &&
    next.mode !== 'off'
  ) {
    if (previous.mode !== next.mode) {
      pointer = undefined
      for (const state of states.values()) apply(state)
    }
    return
  }
  stop()
  start()
}

extension.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.level || changes.mode || changes[key])) refresh()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetHover()
  else pump()
})
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refresh(true)
})
refresh(true)
