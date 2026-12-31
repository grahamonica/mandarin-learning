import createBergamot from '@anylang/bergamot-wasm'

const config = `beam-size: 1
normalize: 1.0
word-penalty: 0
cpu-threads: 0
gemm-precision: int8shiftAlphaAll
skip-cost: true
alignment: soft
quiet: true
quiet-translation: true
max-length-break: 128
mini-batch-words: 512
workspace: 96
max-length-factor: 2.5
`

export async function openModel(read) {
  const engine = await createBergamot({ wasmBinary: await read('engine.wasm') })
  async function load(file, alignment = 64) {
    const bytes = await read(file)
    const memory = new engine.AlignedMemory(bytes.byteLength, alignment)
    memory.getByteArrayView().set(new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength))
    return memory
  }
  const [weights, lexicon, source, target] = await Promise.all([
    load('model', 256),
    load('lex'),
    load('srcvocab'),
    load('trgvocab')
  ])
  const vocabs = new engine.AlignedMemoryList()
  vocabs.push_back(source)
  vocabs.push_back(target)
  const model = new engine.TranslationModel(config, weights, lexicon, vocabs, null)
  const service = new engine.BlockingService({ cacheSize: 0 })
  return (sentences) => {
    const texts = new engine.VectorString()
    const options = new engine.VectorResponseOptions()
    let results
    try {
      for (const text of sentences) {
        texts.push_back(text)
        options.push_back({ alignment: false, html: false, qualityScores: false })
      }
      results = service.translate(model, texts, options)
      return sentences.map((_, index) => {
        const line = results.get(index)
        try {
          return line.getTranslatedText()
        } finally {
          line.delete()
        }
      })
    } finally {
      results?.delete()
      texts.delete()
      options.delete()
    }
  }
}
