/*
 * Whole words the syllable rules can't build, or that are tedious to build.
 * Offered first when the input matches a key exactly, and last while the
 * input is still the start of a key (so the word can be typed in one go).
 *
 * Add freely: 'what people type': 'the word'. Several keys may share a word.
 */
(function (root) {
  var WORDS = {
    // irregular spellings
    'kyunote':     'ကျွန်ုပ်',      // I (formal): asat before ု
    'kyunoke':     'ကျွန်ုပ်',
    'yaukkyar':    'ယောက်ျား',     // man: ျ after a final
    'yautkyar':    'ယောက်ျား',
    'uyin':        'ဥယျာဉ်',       // garden: ယ + ျ

    // long stacked spellings
    'okkahta':     'ဥက္ကဋ္ဌ',       // chairman
    'pyatthana':   'ပြဿနာ',        // problem
    'pyatthanar':  'ပြဿနာ',
    'bokda':       'ဗုဒ္ဓ',         // Buddha
    'buddha':      'ဗုဒ္ဓ',
    'pokgol':      'ပုဂ္ဂိုလ်',      // person
    'eindray':     'ဣန္ဒြေ',        // composure
    'thingyan':    'သင်္ကြန်',      // water festival
    'mingalarpar': 'မင်္ဂလာပါ'      // hello
  };

  if (typeof module === 'object' && module.exports) module.exports = WORDS;
  else root.MYANGLISH_WORDS = WORDS;
})(this);
