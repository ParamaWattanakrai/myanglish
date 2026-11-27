/*
 * Myanglish engine — romanized Burmese -> Unicode Burmese candidates.
 * Builds syllables from the tables in data.js. Pure functions, no DOM.
 * Works as a browser global (MyanglishEngine) or a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./data.js'), require('./words.js'));
  else root.MyanglishEngine = factory(root.MYANGLISH_DATA, root.MYANGLISH_WORDS || {});
})(this, function (D, WORDS) {
  'use strict';

  var MAX = 40;
  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  /* ---------- Unicode helpers ---------- */

  // Canonical storage order of dependent marks within a cluster.
  var RANK = { 'ျ': 1, 'ြ': 2, 'ွ': 3, 'ှ': 4, 'ေ': 5, 'ိ': 6, 'ီ': 6, 'ု': 7, 'ူ': 7,
    'ဲ': 8, 'ါ': 9, 'ာ': 9, 'ံ': 10, '့': 11, '်': 12, 'း': 13 };

  function isBase(c) { return (c >= 'က' && c <= 'ဪ') || c === 'ဿ'; }
  function isConsonant(c) { return c >= 'က' && c <= 'အ'; }

  /* Sort the marks after each base into canonical order. Returns null when a
   * cluster gets two marks of the same kind (e.g. medial wa twice). */
  function normalize(s) {
    var out = '', base = null, marks = [];
    function flush() {
      if (base === null) return true;
      marks.sort(function (a, b) { return RANK[a] - RANK[b]; });
      for (var i = 1; i < marks.length; i++) if (RANK[marks[i]] === RANK[marks[i - 1]]) return false;
      out += base + marks.join('');
      base = null; marks = [];
      return true;
    }
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (RANK[c] && base !== null) marks.push(c);
      else { if (!flush()) return null; if (isBase(c)) base = c; else out += c; }
    }
    return flush() ? out : null;
  }

  // ာ is written tall (ါ) after round consonants with no medial.
  function tallAa(s) { return s.replace(/^([ခဂငဒပဝ])(ေ?)ာ/, '$1$2ါ'); }

  /* ---------- tones on closed rhymes ---------- */

  var NASAL = /(?:[နမငဉဏ]်|ံ)$/;
  function withTone(base, tone) {
    if (tone === 'plain') return base;
    if (tone === 'high') return base + 'း';
    return /ံ$/.test(base) ? base + '့' : base.replace(/်$/, '့်');   // creaky
  }
  // all tone forms of a list of closed-rhyme spellings: plain ones first
  function closedForms(bases, tier) {
    var out = [];
    ['plain', 'high', 'creaky'].forEach(function (tone) {
      bases.forEach(function (b) {
        if (NASAL.test(b)) out.push({ form: withTone(b, tone), tone: tone, tier: tier });
        else if (tone === 'plain') out.push({ form: b, tone: 'stop', tier: tier });
      });
    });
    return out;
  }

  // every spelling in `rhymes`, to tell usual letter-spellings from unusual
  var USUAL = {};
  Object.keys(D.rhymes).forEach(function (k) { D.rhymes[k].forEach(function (b) { USUAL[b] = 1; }); });

  /* All spellings of a typed rhyme: by sound, open vowels, then by letters. */
  function rhymeForms(r) {
    if (r === '') r = 'a';
    if (r === D.asat.key) return D.asat.forms.map(function (f) { return { form: f[0], tone: f[1], tier: 0, toneOnly: f[1] !== 'plain' }; });
    var out = [];
    if (own(D.rhymes, r)) out = out.concat(closedForms(D.rhymes[r], 0));
    // silent-e spelling: a + X + e = ei + X (kate = keit, thane = thein)
    var me = /^([a-z]+?)([^aeiou]+)e$/.exec(r);
    if (me && own(D.magicE, me[1]) && own(D.rhymes, D.magicE[me[1]] + me[2]))
      out = out.concat(closedForms(D.rhymes[D.magicE[me[1]] + me[2]], 0));
    if (own(D.vowels, r)) D.vowels[r].forEach(function (fam) {
      D.families[fam].forEach(function (f) { out.push({ form: f[0], tone: f[1], tier: 0 }); });
    });
    for (var i = 1; i < r.length; i++) {
      var v = r.slice(0, i), f = r.slice(i);
      if (!own(D.letters, v) || !own(D.finals, f)) continue;
      var bases = D.finals[f].map(function (fin) { return D.letters[v] + fin; });
      var usual = bases.filter(function (b) { return USUAL[b]; });
      var rare = bases.filter(function (b) { return !USUAL[b]; });
      out = out.concat(closedForms(usual, 0), closedForms(rare, 2));
    }
    return out;
  }

  /* ---------- onsets ---------- */

  var TAKES = {};
  D.aspirate.takes.forEach(function (k) { TAKES[k] = 1; });
  var MEDIAL_ORDER = { y: 1, r: 1, w: 2, l: 3 };

  /* Every way to read the start of s as [h] consonant [h] [medials].
   * Returns [{ groups, rest }], longest consonant key first. `groups` is a
   * list of groups of spellings; a group holds spellings that sound the same
   * (ျ and ြ for typed y), which are offered side by side. */
  function onsets(s) {
    var out = [];
    if (/^[aeiou]/.test(s)) return [{ groups: [['အ']], rest: s }];
    [true, false].forEach(function (pre) {   // hm → မှ before ဟ + m
      if (pre && s[0] !== 'h') return;
      var i0 = pre ? 1 : 0;
      for (var L = Math.min(3, s.length - i0); L >= 1; L--) {
        var key = s.substr(i0, L);
        if (!own(D.consonants, key) || (pre && !TAKES[key])) continue;
        var base = D.consonants[key].map(function (c) { return [pre ? c + D.aspirate.mark : c]; });
        var heads = [{ groups: base, at: i0 + L }];
        if (!pre && TAKES[key] && s[i0 + L] === 'h')
          heads.push({ groups: base.map(function (g) { return [g[0] + D.aspirate.mark]; }), at: i0 + L + 1 });
        heads.forEach(function (h) { addMedials(s, h.groups, h.at, 0, out); });
      }
    });
    return out;
  }
  function addMedials(s, groups, at, last, out) {
    out.push({ groups: groups, rest: s.slice(at) });
    var m = s[at];
    if (!m || !own(D.medials, m) || MEDIAL_ORDER[m] <= last) return;
    var next = groups.map(function (g) {
      var ng = [];
      g.forEach(function (c) { D.medials[m].forEach(function (md) { ng.push(c + md); }); });
      return ng;
    });
    addMedials(s, next, at + 1, MEDIAL_ORDER[m], out);
  }

  function isOnset(s) {
    return onsets(s.toLowerCase()).some(function (p) { return p.rest === '' && !/^[aeiou]/.test(s); });
  }

  /* ---------- syllables ---------- */

  // Ways to read a trailing tone: [{ core, tones|null }]
  function toneReadings(s) {
    var out = [{ core: s, tones: null }];
    var last = s[s.length - 1];
    if (s.length > 1 && own(D.tones, last)) out.push({ core: s.slice(0, -1), tones: D.tones[last] });
    if (s.length > 2 && /[a-z]/.test(last) && last === s[s.length - 2]) out.push({ core: s.slice(0, -1), tones: ['high'] });
    if (s.length > 2 && last === 't' && /(?:n|m|ng)$/.test(s.slice(0, -1))) out.push({ core: s.slice(0, -1), tones: ['creaky'] });
    return out;
  }

  // Pali/retroflex and rare consonants: offered after the common ones
  var RARE = /[ဋဌဍဎဏဠဃဓဈ]|္လ/;

  /* All spellings of one typed syllable, best first. */
  function syllables(input) {
    var s = input.toLowerCase();
    if (!/^[a-z`]+[.:]?$/.test(s)) return [];
    var found = [], seen = {}, seq = 0;
    toneReadings(s).forEach(function (t) {
      onsets(t.core).forEach(function (on) {
        var forms = rhymeForms(on.rest);
        if (t.tones) forms = forms.filter(function (f) { return t.tones.indexOf(f.tone) >= 0; })
          .sort(function (a, b) { return t.tones.indexOf(a.tone) - t.tones.indexOf(b.tone); });
        else forms = forms.filter(function (f) { return !f.toneOnly; });
        on.groups.forEach(function (g) {
          forms.forEach(function (f) {
            g.forEach(function (c) {
              var w = normalize(c + f.form);
              if (!w) return;
              w = tallAa(w);
              if (seen[w]) return;
              seen[w] = 1;
              found.push({ text: w, tier: Math.max(f.tier, RARE.test(c) ? 1 : 0), seq: seq++ });
            });
          });
        });
      });
    });
    found.sort(function (a, b) { return a.tier - b.tier || a.seq - b.seq; });
    return found.map(function (x) { return x.text; });
  }

  /* ---------- numbers ---------- */

  var DIGITS = '၀၁၂၃၄၅၆၇၈၉';
  var NUM_WORDS = ['တစ်', 'နှစ်', 'သုံး', 'လေး', 'ငါး', 'ခြောက်', 'ခုနစ်', 'ရှစ်', 'ကိုး'];
  // [plain, creaky form used when more digits follow]
  var NUM_UNITS = [['ဆယ်', 'ဆယ့်'], ['ရာ', 'ရာ့'], ['ထောင်', 'ထောင့်'],
    ['သောင်း', 'သောင်း'], ['သိန်း', 'သိန်း'], ['သန်း', 'သန်း'], ['ကုဋေ', 'ကုဋေ']];

  function spellNumber(digits) {
    var n = digits.replace(/^0+(?=\d)/, '');
    if (n === '0' || n.length > NUM_UNITS.length + 1) return '';
    var rev = n.split('').reverse(), word = '', more = false;
    for (var i = 0; i < rev.length; i++) {
      var d = +rev[i];
      if (d === 0) continue;
      word = NUM_WORDS[d - 1] + (i ? NUM_UNITS[i - 1][more ? 1 : 0] : '') + word;
      more = true;
    }
    return word;
  }
  function burmeseDigits(s) { return s.replace(/[0-9]/g, function (d) { return DIGITS[+d]; }); }

  /* ---------- candidates ---------- */

  function candidates(input) {
    if (!input) return [];
    var list = [], seen = {}, lower = input.toLowerCase();
    function add(text, kind) {
      if (!text || seen[text]) return;
      seen[text] = 1;
      list.push({ text: text, roman: input, kind: kind });
    }
    if (own(WORDS, lower)) add(WORDS[lower], 'word');
    var sym = own(D.symbols, lower) ? D.symbols[lower] : null;
    if (sym && lower.length >= 3) add(sym, 'symbol');          // ywe, hnaik, lagaung
    if (/^[0-9]+$/.test(input)) { add(burmeseDigits(input), 'number'); add(spellNumber(input), 'number'); }
    var syl = syllables(input);
    // common independent vowels (ဥ ဦ ဦး) right after their အ spelling; rare ones last
    var rareVowels = [];
    syl.forEach(function (w) {
      add(w, 'syllable');
      if (!own(D.independent, w)) return;
      var iv = D.independent[w];
      if (D.commonIndependent.indexOf(iv) >= 0) add(iv, 'vowel'); else rareVowels.push(iv);
    });
    list = list.slice(0, MAX);
    function second(text, kind) {
      if (seen[text]) return;
      seen[text] = 1;
      list.splice(Math.min(1, list.length), 0, { text: text, roman: input, kind: kind });
    }
    if (own(D.marks, lower)) second(D.marks[lower], 'mark');       // y r w: the medial sign alone
    if (own(D.seconds, lower)) second(D.seconds[lower], 'letter'); // th: ဿ
    rareVowels.forEach(function (iv) { add(iv, 'vowel'); });
    if (sym) add(sym, 'symbol');
    // words still being typed: keep them reachable at the end
    if (lower.length >= 4) Object.keys(WORDS).forEach(function (k) {
      if (k !== lower && k.indexOf(lower) === 0) add(WORDS[k], 'word');
    });
    return list;
  }

  /* Capital-letter stacking. Given the text before the buffer and the chosen
   * candidate, return {cut, text}: delete `cut` chars, then insert `text`.
   * Kinzi (င်္), great sa (ဿ) and ordinary stacking (C် + C -> C္C). */
  function stack(before, cand) {
    if (!isConsonant(cand[0])) return { cut: 0, text: cand };
    var m = /([က-အ])်$/.exec(before);
    if (!m) {
      // a bare consonant (no vowel, not already stacked): stack straight under it, p + Pa → ပ္ပ
      var b = /(?:^|[^္])([က-ဠ])$/.exec(before);
      if (!b) return { cut: 0, text: cand };
      if (b[1] === 'င') return { cut: 0, text: '်္' + cand };                 // kinzi
      if (b[1] === 'သ' && cand[0] === 'သ') return { cut: 1, text: 'ဿ' + cand.slice(1) };
      return { cut: 0, text: '္' + cand };
    }
    if (m[1] === 'င') return { cut: 0, text: '္' + cand };
    if (m[1] === 'သ' && cand[0] === 'သ') return { cut: 2, text: 'ဿ' + cand.slice(1) };
    return { cut: 1, text: '္' + cand };
  }

  /* Simulate typing: "min Ga lar par" commits each token's top candidate;
   * "kaung#1" picks the second. Used by the cheat sheet and tests. */
  function compose(keys) {
    var out = '';
    keys.split(/\s+/).forEach(function (tok) {
      var m = /^(.*?)(?:#(\d+))?$/.exec(tok), c = candidates(m[1])[+(m[2] || 0)];
      var t = c ? c.text : m[1];
      if (c && /^[A-Z]/.test(m[1])) {
        var st = stack(out, t);
        out = out.slice(0, out.length - st.cut); t = st.text;
      }
      out += t;
    });
    return out;
  }

  return {
    candidates: candidates,
    syllables: syllables,
    compose: compose,
    stack: stack,
    normalize: normalize,
    spellNumber: spellNumber,
    burmeseDigits: burmeseDigits,
    isOnset: isOnset,
    isUpper: function (s) { return /^[A-Z]/.test(s); }
  };
});
