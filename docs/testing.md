# Browser testing

## HSK progression in 1.1.0

In the installed Chrome and Safari popups I checked that the first option was HSK 1, the last was HSK 7–9 and both browsers kept the existing HSK 2 Pinyin selection. I used separate windows and left the original tabs alone.

In an isolated Chrome session I recorded the reader on Audubon’s Arctic Tern guide, The New Yorker’s Universal Paperclips article and the Alexander horned sphere page. I checked that hovering revealed “parents” and “I asked him how long it took.” and that moving away restored the Mandarin. I also checked that a numeric range stays intact, the level and script controls work, a pause is specific to the current site, and Off restores English.

## Initial browser checks in 1.0.0

Test machine used macOS 26.5.1, Safari 26.5 and Chrome 159. Both browser builds were loaded through the browsers' own extension management controls. I tested the installed extensions with Computer Use. I used the real toolbar popups, a dedicated local example and public pages with different markup. See [translation comparison](providers.md) for the separate language samples.

## Public pages

I could inspect content on these 35 websites in both browsers over the course of development. I checked how pages rendered as I scrolled or navigated and sampled the visible text. Some pages have few eligible words or mainly navigation. This count includes those cases. I tested detailed controls on selected pages and a local reading sample. I did not test every mode on every site or certify every translation.

| Page type | Sites checked in both browsers |
| --- | --- |
| Reference and culture | Wikipedia’s Computer article, Wiktionary’s book entry, Project Gutenberg, Smithsonian Institution, The Met |
| Programming and standards | GitHub Features, MDN JavaScript, Python, Node.js, React, W3C, Rust, Mozilla, GNU, Django, Perl, W3Schools |
| Universities | MIT OpenCourseWare, Harvard, Stanford, Georgia Tech |
| Science and public information | NASA, NOAA, National Park Service, Nature, United Nations, OpenStreetMap |
| Journalism and community | Hacker News, NPR Text, Smithsonian Magazine, PBS |
| Product and travel | Apple Mac, IKEA, Lonely Planet, Amtrak |

Khan Academy loaded more fully in Safari. Library of Congress and Science were obscured there by an overlay and a verification page respectively. Target and the British Museum gave limited results during the Chrome sweep. These pages, the local sample and the two translation services are outside the count.

## Manual checks

* Chrome showed the 40-concept Starter vocabulary. Pointing at shǒujī revealed “phone” and moving away restored Pinyin. On the advanced level hovering the first of two adjacent sentences revealed only that sentence. The toolbar switched among all three modes. I selected all eight levels. Changing levels updated the open tab. Newly inserted prose translated, while a code sample, editable field, editable region and an explicit translation exclusion stayed intact.
* Chrome paused only Perl.org and restored its original wording. Reloading and navigating back from Python.org left it paused. Python.org translated during the pause. Unpausing restored translations.
* In Safari, pausing metmuseum.org restored the heading and admission text. A visit to the local example still showed translated sentences. Returning to the Met showed the pause remained on. Switching it off brought back both vocabulary and sentence translations.
* Safari’s original background page failed to return sentence results. After switching to a service worker, the example returned two batches of five and four results. The clean build also translated complete sentences after the diagnostic code was removed. I checked all three display modes, the level control, keyboard operation, a pause across reload, resuming, untouched editable fields and code, and the insertion of a fresh paragraph.
* The popup uses the site’s actual host. Safari and Chrome remember settings independently. Testing did not require restarting either browser, which would remove the temporary Safari extension.
* On a second local page, moving over “Wǒ zuótiān mǎi le sān běn shū.” showed “I bought three books yesterday.” Moving to “Wǒ de shǒujī” restored the first line and showed “My phone” on the second. Leaving restored both Pinyin lines. Chrome used pointer movement. Safari used native mouse-over events generated as the test pointer clicked on the text. The reader listens for pointer events and requires no click.
* After the last reload, both browsers retained Starter Pinyin across a page refresh. Both showed “I bought three shū yesterday.” and “She left her shǒujī on the table.” I verified that the original word returned in place in both. Chrome also followed the original link when I clicked a translated restaurant name.

## Observations during development

* Python.org initially treated a programming library as a building. It now displays biāozhǔnkù for “standard library”.
* A partly translated “river bank” prompted a change to keep the phrase together. It now displays hé’àn when eligible.
* “Post office” now uses yóujú. Links in the Hacker News navigation were excluded after the jobs link changed.
* On PBS an initial had been treated as a sentence boundary. On the Met homepage only part of “New York City’s” changed. I verified on both live pages in both browsers that each name stayed intact after the fix. I also confirmed the software term on Python.org in both browsers.
* The model misread “Pay-what-you-wish” on the Met’s admission information. The reader now leaves expressions with multiple hyphens and a few common idioms alone. I confirmed the pricing phrase stayed in English while the next sentence appeared in Pinyin on the live page in both browsers. Other unfamiliar phrases and names can still be mistranslated.
* On a long Chrome browsing session, a tab on Ars Technica showed a high memory warning. Its source could not be isolated. The reader now backs off when a site repeatedly reverses the same edit, deduplicates pending roots and ignores detached work.
* The browser’s site-safety controls prevented visiting Britannica. Stack Overflow showed a verification page. Neither was counted as a successful content check.

## Hover follow-up in 1.0.1

An X tab that had been open across extension reloads kept older Pinyin even when the popup was set to Off. A fresh tab responded normally. Refreshing the old tab once on the same post cleared the stale words. A popup probe also reported a disconnected reader on an active Safari page, so I removed that warning.

I reproduced a missed word beneath a transparent link and a selection elsewhere blocking all reveals. A temporary local page sent pointer movements to eight layouts, including an inline link, an overlay, a flex container and text with selection or pointer restrictions. All eight revealed English after the fix, both with and without unrelated text selected. Native Safari pointer events also worked on the covered word.

I shut down the local server before checking live pages. In Safari on X I moved the pointer onto text with small scroll gestures, without clicking the post. Two occurrences of “gōngsī” revealed “companies” and “company” respectively. “Qián” revealed “money”. The other words stayed in Pinyin. In Chrome on Project Gutenberg, mouse movement changed “péngyou” to “friends” and back twice. The three automated checks also passed.
