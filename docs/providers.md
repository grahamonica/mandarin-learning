# Translation comparison

I used six original English sentences for the same comparison in the Google Translate and DeepL web interfaces and the local Bergamot engine. I used the public interfaces only for these examples. No website text is sent to either service by the extensions.

| English | Local engine before editing | Google Translate | DeepL |
| --- | --- | --- | --- |
| I bought three books yesterday. | 我昨天买了三本书。 | 我昨天买了三本书。 | 我昨天买了三本书。 |
| She left her phone on the table. | 她把手机留在了桌子上。 | 她把手机落在了桌子上。 | 她把手机留在桌子上了。 |
| We need to book a table for two. | 我们需要为两个人预订一张桌子。 | 我们需要预订一张双人桌。 | 我们需要预订一张双人桌。 |
| The children are playing by the river bank. | 孩子们正在河岸边玩耍。 | 孩子们正在河岸边玩耍。 | 孩子们正在河边玩耍。 |
| I have lived here for three years. | 我在这里住了三年。 | 我在这里住了三年了。 | 我已经在这里住了三年。 |
| He did not go to school because it was raining. | 他没有去上学，因为下雨了。 | 因为下雨，他没去上学。 | 因为下雨，他没去上学。 |

Google and DeepL both gave a more idiomatic restaurant reservation. Google made the ongoing duration especially clear. The local model chose the reservation sense of “book” and the geographical sense of “bank” correctly. All three positioned time before the verb and used the appropriate classifier for books.

The extension uses the local engine. It can run offline in both browsers and does not require an account. Two small edits cover the ongoing duration and reservation patterns above when the original and translation match. On the installed builds at the highest level, the reservation displayed as “我们需要预订一张双人桌。” and the ongoing duration as “我在这里住了三年了。” They still have to pass the difficulty check.

Three Node runs on this Mac took 128–227 ms to load the weights and runtime, 312–418 ms for the first six-sentence batch and 99–105 ms when warm. These are sample timings of the model alone. The browser also spends time on page scanning, messaging, grading and rendering. The web services were evaluated for wording only. HSK 1 uses the built-in vocabulary without loading the model.

Run `npm run benchmark` to repeat the local measurement. Six examples help distinguish specific strengths and weaknesses. They cannot establish the most accurate provider for all pages or guarantee grammatical accuracy.
