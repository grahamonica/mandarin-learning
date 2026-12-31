import { build } from 'esbuild'
import { Resvg } from '@resvg/resvg-js'
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { assets, readAsset } from './assets.mjs'
import { lexicon } from './lexicon.mjs'
import pkg from '../package.json' with { type: 'json' }

const browsers = ['chrome', 'safari']
const art = await readFile('src/icon.svg')
const icons = {}
const files = new Map()
for (const size of [16, 32, 48, 128]) {
  icons[size] = 'icon' + size + '.png'
  files.set(icons[size], new Resvg(art, { fitTo: { mode: 'width', value: size } }).render().asPng())
}
const lex = lexicon()
for (const name of ['popup', 'reader', 'background']) {
  const bundle = await build({
    entryPoints: ['src/' + name + '.js'],
    write: false,
    bundle: true,
    format: 'iife',
    minify: true,
    legalComments: 'none',
    target: ['chrome115', 'safari17'],
    define: name === 'reader' ? { LEXICON: JSON.stringify(lex) } : {}
  })
  files.set(name + '.js', bundle.outputFiles[0].contents)
}
for (const file of ['popup.html', 'popup.css']) files.set(file, await readFile('src/' + file))
for (const name of assets) files.set('local/' + name, await readAsset(name))
const matches = ['https://*/*', 'http://*/*']
for (const browser of browsers) {
  const manifest = {
    manifest_version: 3,
    name: 'Mandarin',
    version: pkg.version,
    description: 'Read a little Mandarin as you browse. Hover for English. Works offline.',
    icons,
    action: { default_title: 'Mandarin', default_popup: 'popup.html', default_icon: icons },
    permissions: ['storage', 'activeTab'],
    content_scripts: [{ matches, js: ['reader.js'], run_at: 'document_idle' }],
    background: { service_worker: 'background.js' },
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; connect-src 'self'"
    }
  }
  await mkdir(browser + '/local', { recursive: true })
  await writeFile(browser + '/manifest.json', JSON.stringify(manifest, null, 2) + '\n')
  for (const [path, data] of files) await writeFile(browser + '/' + path, data)
  for (const pack of ['@anylang/bergamot-wasm', '@langle/mt-en-zh', 'pinyin-pro']) {
    await copyFile(
      'node_modules/' + pack + '/LICENSE',
      browser + '/local/' + pack.split('/').at(-1) + '.txt'
    )
  }
  await copyFile('docs/NOTICES.md', browser + '/local/NOTICES.md')
  console.log(browser, 'built with', Object.keys(lex).length, 'English forms')
}
