/*
 * Myanglish romanization tables (hand-written; edit freely).
 *
 * A syllable is typed as:
 *
 *   [h] consonant [h] [medials] rhyme [tone]
 *
 *   h          before or after m n ng ny l w y r adds ှ      hm, mh → မှ
 *   consonant  see `consonants`                              k → က
 *   medials    see `medials`, up to two                      ky → ကျ, kyw → ကျွ
 *   rhyme      an open vowel (`vowels`), a sound-spelled closed rhyme
 *              (`rhymes`), or vowel letters + a final (`letters` + `finals`)
 *              or f for a bare final with asat: tf → တ် (see `asat`)
 *   tone       see `tones`; also: a doubled last letter = high (arr → ား),
 *              t after a nasal = creaky (thant → သန့်)
 *
 * A syllable that starts with a vowel gets အ as its consonant (aung → အောင်).
 * Everything is Unicode in logical order: the consonant always comes first.
 */
(function (root) {
  var DATA = {

    /* ---------- consonants ---------- */

    aspirate: { mark: 'ှ', takes: ['m', 'n', 'ng', 'ny', 'l', 'w', 'y', 'r'] },

    consonants: {
      'k':    ['က'],
      'kh':   ['ခ'],
      'g':    ['ဂ', 'ဃ', 'က', 'ခ'],
      'gg':   ['ဃ'],
      'gh':   ['ဃ'],
      'ng':   ['င'],

      'c':    ['စ'],
      's':    ['စ', 'ဆ'],
      'hs':   ['ဆ'],
      'ss':   ['ဆ'],
      'x':    ['ဆ', 'စ'],
      'z':    ['ဇ', 'ဈ'],
      'zh':   ['ဈ'],
      'zz':   ['ဈ'],
      'ny':   ['ည', 'ငြ', 'ဉ'],
      'ch':   ['ချ', 'ခြ'],
      'j':    ['ဂျ', 'ဂြ'],
      'sh':   ['ရှ', 'လျှ', 'သျှ'],

      't':    ['တ', 'ထ', 'ဋ'],          // names often write ထ as t (Tun)
      'tt':   ['ဋ'],
      'ht':   ['ထ', 'ဌ'],
      'tth':  ['ဌ'],
      'd':    ['ဒ', 'ဓ', 'ဍ', 'ဎ', 'တ', 'ထ'],
      'dd':   ['ဍ', 'ဎ'],
      'dh':   ['ဓ', 'ဎ'],
      'ddh':  ['ဎ'],
      'n':    ['န', 'ဏ'],
      'nn':   ['ဏ'],

      'p':    ['ပ', 'ဖ'],
      'ph':   ['ဖ'],
      'f':    ['ဖ'],
      'b':    ['ဘ', 'ဗ', 'ပ'],
      'bh':   ['ဘ'],
      'v':    ['ဗ'],
      'm':    ['မ'],

      'y':    ['ယ', 'ရ', 'လျ'],
      'yy':   ['ယ'],
      'r':    ['ရ'],
      'l':    ['လ', 'ဠ'],
      'll':   ['ဠ'],
      'w':    ['ဝ'],
      'th':   ['သ'],
      'h':    ['ဟ']
    },

    // y and r sound the same; y offers both. l is the Pali stacked la.
    medials: {
      'y':    ['ျ', 'ြ'],
      'r':    ['ြ'],
      'w':    ['ွ'],
      'l':    ['္လ']
    },

    /* ---------- open syllables (no final consonant) ----------
     * Each typed vowel lists families, by-sound first, then by-letter.
     * A family lists its spellings with their tone, in the order offered
     * when no tone is typed. Shown on က. */

    vowels: {
      'a':    ['A'],                   // က ကာ ကား ကာ့
      'ar':   ['AA'],                  // ကာ ကား ကာ့
      'i':    ['I', 'NY'],             // ကိ ကီ ကီး · ကည်
      'ee':   ['II', 'NY'],            // ကီ ကီး ကိ · ကည်
      'u':    ['U'],                   // ကု ကူ ကူး
      'oo':   ['UU', 'O'],             // ကူ ကူး ကု · ကို
      'ay':   ['E', 'NY'],             // ကေ ကေး ကေ့ · ကည်
      'ey':   ['E', 'NY'],
      'ei':   ['E', 'AI'],
      'e':    ['E', 'AI', 'NY'],       // by letters e = ေ; by sound often ဲ
      'ae':   ['AI'],                  // ကယ် ကဲ ကဲ့
      'al':   ['AI'],
      'el':   ['AI'],
      'ai':   ['AI'],                  // letters: ai = ဲ (sound "ai" is in rhymes)
      'aw':   ['AW'],                  // ကော် ကော ကော့
      'or':   ['AW'],
      'au':   ['AW'],
      'o':    ['O'],                   // ကို ကိုး ကို့
      'ou':   ['U', 'O'],              // ou = ု, like u (also ို)
      'oe':   ['O'],
      'ui':   ['O']
    },

    families: {
      'A':  [['', 'creaky'], ['ာ', 'plain'], ['ား', 'high'], ['ာ့', 'creaky']],
      'AA': [['ာ', 'plain'], ['ား', 'high'], ['ာ့', 'creaky']],
      'I':  [['ိ', 'creaky'], ['ီ', 'plain'], ['ီး', 'high']],
      'II': [['ီ', 'plain'], ['ီး', 'high'], ['ိ', 'creaky']],
      'U':  [['ု', 'creaky'], ['ူ', 'plain'], ['ူး', 'high']],
      'UU': [['ူ', 'plain'], ['ူး', 'high'], ['ု', 'creaky']],
      'E':  [['ေ', 'plain'], ['ေး', 'high'], ['ေ့', 'creaky']],
      'AI': [['ယ်', 'plain'], ['ဲ', 'high'], ['ဲ့', 'creaky'], ['ယ့်', 'creaky']],
      'AW': [['ော်', 'plain'], ['ော', 'high'], ['ော့', 'creaky']],
      'O':  [['ို', 'plain'], ['ိုး', 'high'], ['ို့', 'creaky']],
      'NY': [['ည်', 'plain'], ['ည်း', 'high'], ['ည့်', 'creaky']]
    },

    /* ---------- closed syllables, spelled by sound ----------
     * Spellings without tone. Nasal finals get their tones by rule
     * (ကန် · ကန်း · ကန့်); stop finals have none. */

    rhymes: {
      'an':   ['န်', 'မ်', 'ံ'],          // ကန် ကမ် ကံ
      'am':   ['မ်', 'ံ', 'န်'],
      'at':   ['တ်', 'ပ်'],              // ကတ် ကပ်
      'ap':   ['ပ်', 'တ်'],
      'ak':   ['က်'],                    // ကက်
      'et':   ['က်'],
      'ek':   ['က်'],

      'in':   ['င်', 'ဉ်'],              // ကင် ကဉ်
      'ing':  ['င်', 'ဉ်'],
      'it':   ['စ်'],                    // ကစ်
      'ik':   ['စ်'],
      'is':   ['စ်'],

      'ein':  ['ိန်', 'ိမ်', 'ိံ'],         // ကိန် ကိမ် ကိံ
      'eim':  ['ိမ်', 'ိံ', 'ိန်'],
      'eit':  ['ိတ်', 'ိပ်'],              // ကိတ် ကိပ်
      'eik':  ['ိတ်', 'ိပ်'],
      'eip':  ['ိပ်', 'ိတ်'],
      'ain':  ['ိန်', 'ိမ်', 'ိံ'],         // everyday spelling of ein
      'aim':  ['ိမ်', 'ိံ', 'ိန်'],
      'ait':  ['ိုက်', 'ိတ်', 'ိပ်'],       // usually means "aik"; also ိတ်
      'aip':  ['ိပ်', 'ိတ်'],

      'ai':   ['ိုင်'],                    // ကိုင်
      'aing': ['ိုင်'],
      'ine':  ['ိုင်'],
      'aik':  ['ိုက်'],                    // ကိုက်
      'ike':  ['ိုက်'],
      'ite':  ['ိုက်'],

      'aung': ['ောင်'],                   // ကောင်
      'oung': ['ောင်'],
      'auk':  ['ောက်'],                   // ကောက်
      'out':  ['ုတ်', 'ုပ်', 'ောက်'],       // ou = ု; ောက် still offered
      'owk':  ['ောက်'],

      'on':   ['ုန်', 'ုမ်', 'ုံ'],         // ကုန် ကုမ် ကုံ
      'one':  ['ုန်', 'ုမ်', 'ုံ'],
      'own':  ['ုန်', 'ုမ်', 'ုံ'],
      'oun':  ['ုန်', 'ုမ်', 'ုံ', 'ောင်'],
      'ohn':  ['ုန်', 'ုမ်', 'ုံ'],
      'oan':  ['ုန်', 'ုမ်', 'ုံ'],
      'ohm':  ['ုမ်', 'ုံ', 'ုန်'],
      'oum':  ['ုမ်', 'ုံ', 'ုန်'],
      'ote':  ['ုတ်', 'ုပ်'],              // ကုတ် ကုပ်
      'oat':  ['ုတ်', 'ုပ်'],
      'ope':  ['ုပ်', 'ုတ်'],
      'op':   ['ုပ်', 'ုတ်'],
      'oke':  ['ုက်'],                    // ကုက်
      'ok':   ['ုက်'],
      'oak':  ['ုက်'],

      'un':   ['ွန်', 'ွမ်', 'ွံ'],         // ကွန် ကွမ် ကွံ
      'oon':  ['ွန်', 'ွမ်', 'ွံ'],
      'wun':  ['ွန်', 'ွမ်', 'ွံ'],
      'um':   ['ွမ်', 'ွံ', 'ွန်'],
      'oom':  ['ွမ်', 'ွံ', 'ွန်'],
      'ut':   ['ွတ်', 'ွပ်'],              // ကွတ် ကွပ်
      'oot':  ['ွတ်', 'ွပ်'],
      'wut':  ['ွတ်', 'ွပ်'],
      'up':   ['ွပ်', 'ွတ်'],
      'oop':  ['ွပ်', 'ွတ်']
    },

    // English-style silent e: a + X + e is another way to write ei + X.
    // kate = keit → ကိတ်, thane = thein → သိန်, mane = mein → မိန်
    magicE: {
      'a':    'ei'
    },

    /* ---------- closed syllables, spelled by letters ----------
     * Any vowel letter + any final: i + n → ိန်, e + t → ေတ်.
     * Unusual results (not in `rhymes`) are offered last, for transcription. */

    letters: {
      'a':    '',
      'i':    'ိ',
      'u':    'ု',
      'ou':   'ု',                     // ouk → ုက်, out → ုတ်
      'e':    'ေ',
      'o':    'ို',
      'ui':   'ို',
      'au':   'ော'
    },

    // The typed final first, then finals that sound the same.
    finals: {
      'n':    ['န်', 'မ်', 'ံ', 'ဉ်', 'ဏ်'],
      'm':    ['မ်', 'ံ', 'န်', 'ဉ်', 'ဏ်'],
      'ng':   ['င်', 'ဉ်'],
      't':    ['တ်', 'က်', 'ပ်', 'စ်', 'ဋ်'],
      'k':    ['က်', 'တ်', 'ပ်', 'စ်', 'ဋ်'],
      'p':    ['ပ်', 'တ်', 'က်', 'စ်', 'ဋ်'],
      'c':    ['စ်', 'တ်', 'က်', 'ပ်', 'ဋ်'],
      's':    ['စ်', 'တ်', 'က်', 'ပ်', 'ဋ်'],
      'l':    ['လ်', 'ဠ်'],
      'd':    ['ဒ်', 'ဓ်', 'ဍ်'],
      'b':    ['ဗ်', 'ဘ်'],
      'v':    ['ဗ်'],
      'g':    ['ဂ်', 'ဃ်'],
      'j':    ['ဇ်', 'ဈ်'],
      'z':    ['ဇ်', 'ဈ်'],
      'th':   ['သ်'],
      'y':    ['ယ်'],
      'w':    ['ဝ်'],
      'r':    ['ရ်']
    },

    /* ---------- bare consonant + asat ----------
     * f after a consonant ends it with ် and nothing else, for spellings the
     * rhymes can't build: dar + tf → ဓာတ်, u + kf → ဥက်, gu + nnf → ဂုဏ်.
     * Tones work on it: nnf: → ဏ်း, nf. → န့်. */

    asat: {
      key:   'f',
      forms: [['်', 'plain'], ['်း', 'high'], ['့်', 'creaky']]
    },

    /* ---------- tones ---------- */

    // Typed after a syllable. h is a menu: it offers each tone it lists.
    tones: {
      '.':    ['creaky'],
      ':':    ['high'],
      'h':    ['high', 'creaky']
    },

    /* ---------- symbols ---------- */

    symbols: {
      '.':       '။',
      '..':      '။',
      ',':       '၊',
      'ywe':     '၍',
      'hnaik':   '၌',
      'lagaung': '၎င်း',
      'i':       '၏',
      'i.':      '၏'
    },

    // A medial sign on its own, typed as just y, r or w. Offered second.
    marks: {
      'y':    'ျ',      // ya pin
      'r':    'ြ',      // ya yit
      'w':    'ွ'       // wa hswe
    },

    // A letter offered second when exactly this is typed.
    seconds: {
      'th':   'ဿ'       // great sa (double sa)
    },

    // Independent vowels that are the usual spelling (ဥ egg, ဦး Mr.) are offered
    // right after their အ form; the others come last.
    commonIndependent: ['ဥ', 'ဦ', 'ဦး'],

    // A syllable written with အ that has its own letter.
    independent: {
      'အု':   'ဥ',
      'အူ':   'ဦ',
      'အူး':  'ဦး',
      'အိ':   'ဣ',
      'အီ':   'ဤ',
      'အေ':   'ဧ',
      'အော':  'ဩ',
      'အော်': 'ဪ'
    }
  };

  if (typeof module === 'object' && module.exports) module.exports = DATA;
  else root.MYANGLISH_DATA = DATA;
})(this);
