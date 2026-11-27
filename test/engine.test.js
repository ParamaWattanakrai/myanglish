'use strict';
const test = require('node:test');
const assert = require('node:assert');
const E = require('../js/engine.js');

const texts = s => E.candidates(s).map(c => c.text);
const top = s => texts(s)[0];
const before = (s, a, b) => {
  const t = texts(s);
  assert.ok(t.includes(a) && t.includes(b), `${s}: missing ${a} or ${b}; got ${t.join(' ')}`);
  assert.ok(t.indexOf(a) < t.indexOf(b), `${s}: expected ${a} before ${b}; got ${t.join(' ')}`);
};

test('syllables are built from parts', () => {
  assert.strictEqual(top('ka'), 'က');
  assert.strictEqual(top('kya'), 'ကျ');           // medial y
  assert.ok(texts('kya').includes('ကြ'));          // y also offers ြ
  assert.strictEqual(top('kra'), 'ကြ');            // r only ြ
  assert.strictEqual(top('kwa'), 'ကွ');
  assert.strictEqual(top('kywan'), 'ကျွန်');       // two medials
  assert.strictEqual(top('hma'), 'မှ');            // h before
  assert.strictEqual(top('mha'), 'မှ');            // h after
  assert.strictEqual(top('hra'), 'ရှ');            // ရ takes h too
  assert.strictEqual(top('hnya'), 'ညှ');
  assert.strictEqual(top('ht'), 'ထ');              // ht is its own consonant
  assert.strictEqual(top('aung'), 'အောင်');        // vowel start → အ
});

test('finals: typed letter first, same-sounding ones after', () => {
  assert.strictEqual(top('kat'), 'ကတ်');
  assert.strictEqual(top('kak'), 'ကက်');
  assert.strictEqual(top('kap'), 'ကပ်');
  assert.strictEqual(top('kan'), 'ကန်');
  assert.deepStrictEqual(texts('kam').slice(0, 2), ['ကမ်', 'ကံ']);
  assert.deepStrictEqual(texts('kin').slice(0, 2), ['ကင်', 'ကဉ်']);
  before('kat', 'ကတ်', 'ကပ်');
});

test('both spelling styles: by sound first, by letters after', () => {
  before('kin', 'ကင်', 'ကိန်');     // in: sound င်, letters ိန်
  assert.strictEqual(top('kein'), 'ကိန်');
  before('ke', 'ကေ', 'ကဲ');
  before('kai', 'ကိုင်', 'ကဲ');     // ai: sound ိုင်, letters ဲ
  assert.ok(texts('kui').includes('ကို'));
});

test('unusual spellings are kept, but last', () => {
  const t = texts('ket');
  assert.strictEqual(t[0], 'ကက်');
  assert.ok(t.includes('ကေတ်'), 'ကေတ် is offered for transcription');
  before('ket', 'ကက်', 'ကေတ်');
});

test('tones', () => {
  assert.deepStrictEqual(texts('kar').slice(0, 3), ['ကာ', 'ကား', 'ကာ့']);   // plain first
  assert.deepStrictEqual(texts('ki').slice(0, 3), ['ကိ', 'ကီ', 'ကီး']);     // short i first
  assert.strictEqual(top('kar:'), 'ကား');
  assert.strictEqual(top('kar.'), 'ကာ့');
  assert.strictEqual(top('karr'), 'ကား');          // doubled = high
  assert.strictEqual(top('kann'), 'ကန်း');
  assert.deepStrictEqual(texts('kah').slice(0, 2), ['ကား', 'က']);          // h: high, then creaky
  assert.strictEqual(top('kan.'), 'ကန့်');
  assert.strictEqual(top('kant'), 'ကန့်');          // t after nasal = creaky
  assert.strictEqual(top('kam.'), 'ကမ့်');
  assert.ok(texts('kam.').includes('ကံ့'));
  assert.deepStrictEqual(texts('kat.'), []);        // stops take no tone
});

test('bare consonant + asat with f', () => {
  assert.strictEqual(top('tf'), 'တ်');
  assert.strictEqual(top('nnf'), 'ဏ်');
  assert.ok(texts('nf').includes('ဏ်'));
  assert.strictEqual(top('nyf'), 'ည်');
  assert.strictEqual(top('nnf:'), 'ဏ်း');
  assert.strictEqual(top('nf.'), 'န့်');
  assert.deepStrictEqual(texts('tf').filter(t => /[း့]/.test(t)), []);   // tones only when typed
  assert.strictEqual(top('f'), 'ဖ');                                     // f alone is still ဖ
  assert.strictEqual(top('fa'), 'ဖ');
});

test('silent e: aXe = eiX', () => {
  assert.strictEqual(top('kate'), top('keit'));
  assert.strictEqual(top('thane'), 'သိန်');
  assert.strictEqual(top('thanee'), 'သိန်း');      // doubled e = high
  assert.strictEqual(top('nyame'), top('nyeim'));
  assert.strictEqual(top('kape'), 'ကိပ်');
});

test('tall aa', () => {
  assert.strictEqual(top('par'), 'ပါ');
  assert.strictEqual(top('paw'), 'ပေါ်');
  assert.strictEqual(top('pyar'), 'ပျာ');          // not after a medial
});

test('output is Unicode logical order', () => {
  for (const r of ['kyay', 'pyaw', 'myan', 'shway', 'paw', 'aung', 'hmway', 'kywan']) {
    for (const t of texts(r)) {
      assert.ok(!/^[ေြ]/.test(t), `${r}: ${t}`);
      assert.ok(!/[ၠ-႟]/.test(t), `${r}: ${t} uses Zawgyi-only code points`);
      assert.strictEqual(E.normalize(t) || t, t, `${r}: ${t} not canonical`);
    }
  }
});

test('Pali letters come after common ones', () => {
  before('ta', 'တ', 'ဋ');
  before('na', 'န', 'ဏ');
  before('la', 'လ', 'ဠ');
});

test('symbols, numbers, independent vowels', () => {
  assert.strictEqual(top('.'), '။');
  assert.strictEqual(top('..'), '။');
  assert.strictEqual(top(','), '၊');
  assert.strictEqual(top('ywe'), '၍');
  assert.strictEqual(top('hnaik'), '၌');
  assert.strictEqual(top('lagaung'), '၎င်း');
  assert.ok(texts('i.').includes('၏'));
  assert.deepStrictEqual(texts('25').slice(0, 2), ['၂၅', 'နှစ်ဆယ့်ငါး']);
  assert.strictEqual(E.spellNumber('105'), 'တစ်ရာ့ငါး');
  assert.strictEqual(E.spellNumber('1000'), 'တစ်ထောင်');
  assert.ok(texts('u').includes('ဥ'));
  assert.ok(texts('oo').includes('ဦ'));
  assert.ok(texts('ooh').includes('ဦး'));
});

test('stacking with capital letters', () => {
  const apply = (b, c) => { const s = E.stack(b, c); return b.slice(0, b.length - s.cut) + s.text; };
  assert.strictEqual(apply('တက်', 'က') + 'သိုလ်', 'တက္ကသိုလ်');
  assert.strictEqual(apply('မင်', 'ဂ') + 'လာ', 'မင်္ဂလာ');
  assert.strictEqual(apply('ပြသ်', 'သ'), 'ပြဿ');
  assert.strictEqual(apply('ကာ', 'က'), 'ကာက');          // vowel: nothing to stack on
  assert.strictEqual(apply('ပ', 'ပ'), 'ပ္ပ');           // bare consonant: stack under it
  assert.strictEqual(apply('မင', 'ဂ'), 'မင်္ဂ');        // bare င: kinzi
  assert.strictEqual(apply('ပြသ', 'သ'), 'ပြဿ');
  assert.strictEqual(apply('က္က', 'က'), 'က္ကက');       // already stacked: no double stack
  assert.strictEqual(E.compose('p Pa'), 'ပ္ပ');
});

test('phrases', () => {
  const cases = {
    'min Ga lar par': 'မင်္ဂလာပါ',
    'myan#1 mar': 'မြန်မာ',      // y offers ျ then ြ side by side
    'kyayy zuu tin par tal': 'ကျေးဇူးတင်ပါတယ်',
    'nay kaungg larr': 'နေကောင်းလား',
    'tak Ka thol': 'တက္ကသိုလ်',
    'shway': 'ရွှေ',
    '2026': '၂၀၂၆',
    '25#1': 'နှစ်ဆယ့်ငါး',
    'dar#9 tf': 'ဓာတ်',                // ာ + final, built from two pieces
    'u#1 kf Ka ttf Ttha': 'ဥက္ကဋ္ဌ',          // independent vowel + final, then stacking
    'gu nnf': 'ဂုဏ်',
    'go nnf:': 'ဂိုဏ်း'
  };
  for (const [keys, want] of Object.entries(cases)) assert.strictEqual(E.compose(keys), want, keys);
});

test('onset check used for splitting', () => {
  for (const s of ['k', 'ky', 'th', 'hm', 'mh', 'shw', 'kyw']) assert.ok(E.isOnset(s), s);
  for (const s of ['a', 'kx', 'aung']) assert.ok(!E.isOnset(s), s);
});

test('no junk', () => {
  for (const r of ['a', 'kaw', 'xyz', 'qq', '']) for (const t of texts(r)) assert.ok(!/[a-z$]/i.test(t), `${r}: ${t}`);
  assert.deepStrictEqual(texts('qqqq'), []);
});

test('word list: exact match first, still reachable while typing', () => {
  assert.strictEqual(top('kyunote'), 'ကျွန်ုပ်');
  assert.strictEqual(top('yaukkyar'), 'ယောက်ျား');
  assert.strictEqual(top('mingalarpar'), 'မင်္ဂလာပါ');
  assert.ok(texts('kyuno').includes('ကျွန်ုပ်'));        // prefix keeps it offered
  assert.ok(!texts('kyu').includes('ကျွန်ုပ်'));         // but not from 3 letters
});

test('common independent vowels sit next to their အ form; rare ones last', () => {
  const u = texts('u');
  assert.strictEqual(u.indexOf('ဥ'), u.indexOf('အု') + 1);
  const oo = texts('oo:');
  assert.strictEqual(oo.indexOf('ဦး'), oo.indexOf('အူး') + 1);
  const e = texts('e');
  assert.strictEqual(e[e.length - 1], 'ဧ');
});

test('rare consonants come after the common ones', () => {
  before('dar', 'တာ', 'ဓာ');
  before('ga', 'ခ', 'ဃ');
  before('za', 'ဇ', 'ဈ');
});

test('y r w alone also offer the medial sign, second', () => {
  assert.deepStrictEqual(texts('y').slice(0, 2), ['ယ', 'ျ']);
  assert.deepStrictEqual(texts('r').slice(0, 2), ['ရ', 'ြ']);
  assert.deepStrictEqual(texts('w').slice(0, 2), ['ဝ', 'ွ']);
  assert.ok(!texts('ya').includes('ျ'));
  assert.ok(texts('i').includes('၏'));
  assert.strictEqual(E.compose('pya#1 thf Tha nar'), 'ပြဿနာ');     // ဿ by stacking
  assert.deepStrictEqual(texts('th').slice(0, 2), ['သ', 'ဿ']);      // or second for th
  assert.strictEqual(E.compose('pya#1 th#1 nar'), 'ပြဿနာ');
  assert.ok(!texts('tha').includes('ဿ'));
});
