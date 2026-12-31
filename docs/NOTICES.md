# Components

The extension includes Mozilla's English to Chinese translation model from [Firefox Translations](https://mozilla.github.io/translations/model-registry/), packaged as @langle/mt-en-zh, and [Bergamot](https://github.com/browsermt/bergamot-translator) via [@anylang/bergamot-wasm](https://github.com/translate-tools/core/tree/master/packages/bergamot-wasm). These components are available under MPL 2.0. Model parts are rejoined into their original files during the build. The npm packages in package-lock.json identify the exact versions. The [source model files](https://storage.googleapis.com/moz-fx-translations-data--303e-prod-translations-data/models/en-zh/llmaat_finetune10M_qe8_f2_ByQcSxGXQRqGi-UTxYE43g/exported/) and [Bergamot source version](https://github.com/browsermt/bergamot-translator/tree/05a87784973b6e1cc591f1f1a9a05c5873d9971e) are available upstream.

[Pinyin Pro](https://github.com/zh-lx/pinyin-pro) supplies pronunciation data under the MIT license. The local folder includes the license texts.

Vocabulary difficulty estimates use the [HSK vocabulary tables](https://github.com/becky82/mteh/tree/main/sources/HSK3.1) packaged by [@leonsilicon/hsk3.1](https://github.com/leonsilicon/hsk3.1). The levels are an approximation for reading practice.
