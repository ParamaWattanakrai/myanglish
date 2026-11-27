# Myanglish

Type Burmese with a Latin keyboard, the way it sounds. You get standard
**Unicode** text in logical order.

It's a static site with no build step and no server: open `index.html`, or host
the folder on GitHub Pages, Netlify or any web server. It also works from
`file://` and offline, because the Burmese font is bundled.

Inspired by Burglish.

## Typing

A syllable is typed as

```
[h] consonant [h] [medials] rhyme [tone]
```

| You type | You get | Why |
| --- | --- | --- |
| `ka` | က | consonant, inherent vowel |
| `kya` `kra` `kwa` | ကျ ကြ ကွ | medials (`y` also offers ြ) |
| `hman` / `mhan` | မှန် | `h` before or after m n ng ny l w y r adds ှ |
| `kar` `kar:` `karr` `kar.` | ကာ ကား ကား ကာ့ | tones: `:` or doubled letter = high, `.` = creaky |
| `kah` | ကား က… | `h` = show both tones |
| `kan` `kam` `kat` `kak` | ကန် ကမ် ကတ် ကက် | the typed final first, same-sounding ones after |
| `kin` / `kein` | ကင် … ကိန် / ကိန် | by sound first, by letters after |
| `kate` `thane` | ကိတ် သိန် | silent e: `aXe` = `eiX` |
| `thant` | သန့် | `t` after a nasal = creaky |
| `ket` | ကက် … ကေတ် | unusual letter spellings kept, but last |
| `tf` `nnf` `nnf:` | တ် ဏ် ဏ်း | consonant + `f` = bare final with ်, for spellings rhymes can't build: `dar` `tf` → ဓာတ်, `u` `kf` → ဥက် |
| `aung` | အောင် | vowel start → အ |
| `tak` `Ka` `thol` · `p` `Pa` | တက္ကသိုလ် · ပ္ပ | a capital stacks under the previous syllable (one ending in ်, or a bare consonant) |
| `.` `,` | ။ ၊ | on their own; `ka..` → က။ |
| `ywe` `hnaik` `lagaung` | ၍ ၌ ၎င်း | symbols |
| `kyunote` `pyatthana` | ကျွန်ုပ် ပြဿနာ | whole words from `js/words.js` |
| `u` `oo:` | အု ဥ … / အူး ဦး … | common independent vowels next to their အ form |
| `25` | ၂၅ / နှစ်ဆယ့်ငါး | numbers |

Keys: **Enter / Tab** pick the highlighted candidate, **0–9** pick by number
(numbers restart at 0 on each page of ten), **↑ ↓ / Space** move, **← →** jump
ten, **Esc** keeps the Latin letters, **Backspace** right after a pick brings
back the letters and candidates, **F2** switches Myanglish off. On touch
screens, tap a candidate or press Space.

What you pick for a spelling is remembered on this device and comes first next
time (`dar` → ဓာ once you've chosen it).

Keep typing and the previous syllable is committed for you when the next
letter can't continue it (`myanmar` → မြန် | မာ).

## Files

```
index.html             page
css/style.css          styles (light theme; bundled Noto Sans Myanmar first)
js/data.js             romanization tables — hand-written, edit freely
js/words.js            whole words the rules can't build (irregular or long stacks)
js/engine.js           builds candidates from the tables (browser global or CommonJS)
js/ui.js               editor: caret popup, keys, palette, copy, draft
fonts/                 Noto Sans Myanmar (SIL OFL 1.1, see fonts/OFL.txt)
test/engine.test.js    rules: parts, finals, tones, ordering, symbols, stacking
test/compat-list.js    everyday spellings people already type (add to it)
test/compat.test.js    checks the engine offers every entry in the list
```

## How candidates are built

1. **Tone.** Read a trailing `:` `.` `h`, a doubled last letter, or `t` after a
   nasal. Each reading is tried, the plain one first.
2. **Onset.** Every way to read the start as `[h] consonant [h] [medials]`,
   longest consonant key first. Spellings that sound the same (ျ / ြ for `y`)
   are kept together so they're offered side by side.
3. **Rhyme.** The rest is looked up three ways, in this order: closed rhymes
   spelled by sound (`rhymes`), open vowels (`vowels` → `families`), and vowel
   letters + a final (`letters` + `finals`). Nasal finals get their three tones
   by rule; stop finals have none.
4. **Assemble.** Consonant + rhyme, marks sorted into Unicode order, tall ါ
   after ခ ဂ င ဒ ပ ဝ.
5. **Rank.** A whole word from `words.js` first, then usual spellings, then
   rare and Pali consonants (ဃ ဈ ဓ ဋ ဌ ဍ ဎ ဏ ဠ, stacked ္လ), then unusual
   letter spellings such as ကေတ်. ဥ ဦ ဦး sit right after their အ spelling;
   ဣ ဤ ဧ ဩ ဪ come last. The page then moves your remembered pick to the top.

## Development

```
npm test        # Node 18+
```

To change how something is typed, edit `js/data.js`; to add a whole word,
edit `js/words.js`. If people type a word and don't find it, add it to
`test/compat-list.js`.

## Licence

The code and tables are yours to license. Noto Sans Myanmar is © The Noto
Project Authors, SIL Open Font License 1.1 (`fonts/OFL.txt`). Figtree, by
Erik Kennedy, is loaded from Google Fonts under the same licence.
