/*
 * Everyday romanized spellings that people already type, and what they mean.
 * The engine must offer the expected spelling. "top" means it must be the
 * first candidate; "any" means it must be somewhere in the list.
 *
 * Add a line whenever someone types a word and doesn't find it.
 */
module.exports = [
  // greetings and everyday words
  ['min',     'မင်',     'top'],
  ['ga',      'ဂ',       'top'],
  ['lar',     'လာ',      'top'],
  ['par',     'ပါ',      'top'],
  ['kyayy',   'ကျေး',    'top'],
  ['zuu',     'ဇူး',     'top'],
  ['tin',     'တင်',     'top'],
  ['tal',     'တယ်',     'top'],
  ['nay',     'နေ',      'top'],
  ['kaung',   'ကောင်း',  'any'],
  ['larr',    'လား',     'top'],
  ['thu',     'သူ',      'any'],
  ['chit',    'ချစ်',    'top'],
  ['ko',      'ကို',     'top'],
  ['nyi',     'ညီ',      'any'],
  ['mar',     'မာ',      'top'],
  ['bar',     'ဘာ',      'top'],
  ['sar',     'စာ',      'top'],
  ['ywar',    'ရွာ',     'any'],
  ['yay',     'ရေ',      'any'],

  // names
  ['aung',    'အောင်',   'top'],
  ['kyaw',    'ကျော်',   'top'],
  ['myint',   'မြင့်',   'any'],
  ['thant',   'သန့်',    'top'],
  ['hlaing',  'လှိုင်',  'top'],
  ['thein',   'သိန်း',   'any'],
  ['shwe',    'ရွှေ',    'any'],
  ['shway',   'ရွှေ',    'top'],
  ['hnin',    'နှင်း',   'any'],
  ['khin',    'ခင်',     'top'],
  ['phyu',    'ဖြူ',     'any'],
  ['moe',     'မိုး',    'any'],
  ['zaw',     'ဇော်',    'top'],
  ['tun',     'ထွန်း',   'any'],
  ['htun',    'ထွန်း',   'any'],
  ['soe',     'စိုး',    'any'],
  ['oo',      'ဦး',      'any'],
  ['myo',     'မျိုး',   'any'],

  // places and things
  ['myan',    'မြန်',    'any'],
  ['pyi',     'ပြည်',    'any'],
  ['yan',     'ရန်',     'any'],
  ['gon',     'ကုန်',    'any'],
  ['paw',     'ပေါ်',    'top'],
  ['khaw',    'ခေါ်',    'top'],
  ['pyaw',    'ပျော်',   'top'],
  ['hman',    'မှန်',    'top'],
  ['mhan',    'မှန်',    'top'],
  ['kyun',    'ကျွန်',   'top'],
  ['mya',     'မြ',      'any'],
  ['saw',     'စော',     'any'],
  ['hnaip',   'နှိပ်',   'top'],
  ['hout',    'ဟုတ်',    'top'],
  ['ouk',     'အုက်',    'top'],
  ['thane',   'သိန်း',   'any'],
  ['kate',    'ကိတ်',    'top'],
  ['hnait',   'နှိုက်',  'top'],
  ['thain',   'သိန်း',   'any'],
  ['nyain',   'ငြိမ်',   'any']
];
