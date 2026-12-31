# Mandarin

Learn Mandarin as you browse in Chrome or Safari. Start with a few words and work up to full sentences. Hover to see the original English in place.

[![Choosing an HSK level, reading in Pinyin and Chinese characters, and hovering to reveal English](docs/demo.webp)](docs/demo.mp4)

Open the green book icon to choose **Pinyin** or **Characters**. **Off** restores English everywhere and keeps your site preferences.

Use **Pause on this website** to skip one site. Each browser saves these settings locally.

## Levels

| Setting | Reading experience |
| --- | --- |
| HSK 1 | A few everyday nouns, dates and quantities such as sān běn shū. Short sentences normally change in just one place. |
| HSK 2 | Possessives and short sentences with familiar words. |
| HSK 3 | Everyday activities, technical topics and simple explanations. |
| HSK 4 | More abstract ideas and longer sentences, including some conditionals. |
| HSK 5 | Work, research, social topics and more complex clauses. |
| HSK 6 | Longer passages and some unfamiliar vocabulary. |
| HSK 7–9 | The broadest vocabulary and grammar range, including specialist topics. |

Levels are cumulative, approximate and manually selected. They are reading filters, not test scores. The reader uses HSK vocabulary tables, sentence length and common Mandarin constructions as guides to difficulty.

## Build and load locally

With a current version of Node.js and npm installed, run these commands from the folder containing `package.json`.

```sh
npm ci
npm run build
```

The build creates `chrome/` and `safari/` in the project root. Git ignores both folders. Keep the folder you load in place.

* **Chrome** — Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked**, and select `chrome/`. Pin Mandarin using the extensions menu if desired.
* **Safari for Mac** — Open Settings, then Advanced, and enable **Show features for web developers**. In the Developer tab, choose **Add Temporary Extension** and select `safari/`. Approve the macOS prompt and choose which websites to allow. [Apple's instructions](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension) explain temporary loading. Safari removes this installation after 24 hours or when Safari quits, whichever comes first. The folder remains available to load again.

Refresh tabs that were already open when you installed or reloaded the extension. An older tab can keep translated text after the previous extension has stopped handling hover. If even Off leaves Pinyin visible, refresh that tab once. Changing settings during normal use updates active pages without a refresh.

Neither browser requires a localhost server or any other background app. Both the vocabulary and the sentence model ship in each extension folder.

## How it works

The extension scans text near the viewport. It tries longer phrases first and skips ambiguous matches. From HSK 2, eligible sentences are translated by an English-to-Chinese neural model in the extension's own background worker. It grades the resulting Mandarin and generates Pinyin with word spacing. A translation that fails the checks falls back to the smaller vocabulary changes. A complete sentence can reorder time and location, insert measure words or use different grammar from the English.

For example, “I bought three books yesterday.” can become “Wǒ zuótiān mǎi le sān běn shū.” or “我昨天买了三本书。”

Ordinary English text is supported. Editable areas, code, most controls and opt-out sections are left alone. Text spanning multiple elements, including linked words, may be treated in smaller pieces to keep those elements functional. Browser-internal pages, PDFs, frames, canvas text, closed shadow trees and image text are outside the reader. In-place changes can rewrap a line, affect text selection or change what gets copied. Machine translation and automated pronunciation can misread idioms, names or references to previous sentences.

## Privacy and resources

All translation runs locally. The runtime fetches packaged files from its own extension URL. There is no analytics, history permission, login, paid service or companion server. The extension stores mode, level and explicit pauses in browser storage. Each translated tab retains the English needed to undo changes. The background process has a bounded in-memory cache of up to 256 sentence results. The model loads on demand. Each build includes its own model so the folder works independently.

## Development

Both browsers share the extension code in [src/](src/). The build tools in [scripts/](scripts/) overwrite the generated files in `chrome/` and `safari/`. After changes, run `npm run build`, reload the extension and refresh your test pages.

Run `npm test` for the three [tests](tests/) or `npm run benchmark` to time the local translation sample.

* [Components and attribution](docs/NOTICES.md)
