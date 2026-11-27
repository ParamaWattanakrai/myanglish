'use strict';
const test = require('node:test');
const assert = require('node:assert');
const E = require('../js/engine.js');
const LIST = require('./compat-list.js');

test('everyday spellings are offered', () => {
  const misses = [];
  for (const [typed, want, mode] of LIST) {
    const got = E.candidates(typed).map(c => c.text);
    const ok = mode === 'top' ? got[0] === want : got.includes(want);
    if (!ok) misses.push(`${typed} → ${want} (${mode}); got: ${got.slice(0, 6).join(' ')}`);
  }
  assert.deepStrictEqual(misses, []);
});
