/* Myanglish — editor UI. Depends on MyanglishEngine (engine.js). */
{
  const E = window.MyanglishEngine;
  const $ = id => document.getElementById(id);
  const ed = $('editor'), pop = $('cands'), wrap = $('editwrap');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('myanglish:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('myanglish:' + k, JSON.stringify(v)); } catch (e) {} }
  };

  const opts = { on: store.get('on', true), follow: store.get('follow', true), tips: store.get('tips', true) };
  let run = null, list = [], sel = 0, dismissedAt = -1, busy = false, lastCommit = null;

  /* ---------- remembered picks: what you chose for a spelling comes first next time ---------- */
  const picks = store.get('picks', {});
  function ordered(str) {
    const l = E.candidates(str), p = picks[str.toLowerCase()];
    const i = p ? l.findIndex(c => c.text === p) : -1;
    if (i > 0) l.unshift(l.splice(i, 1)[0]);
    return l;
  }
  function remember(str, text) {
    const k = str.toLowerCase();
    delete picks[k];                                  // re-insert so the newest is last
    picks[k] = text;
    const keys = Object.keys(picks);
    if (keys.length > 500) delete picks[keys[0]];      // keep the store small
    store.set('picks', picks);
  }

  /* ---------- buffer = the romanized run just before the caret ---------- */
  function runAt(text, caret) {
    const before = text.slice(0, caret);
    // a syllable (with an optional tone key), a number, or . .. ,
    const m = /[A-Za-z`]{1,16}[.:]?$/.exec(before) || /[0-9]{1,9}$/.exec(before) || /[.,]{1,2}$/.exec(before);
    if (!m) return null;
    const start = caret - m[0].length;
    if (/[A-Za-z`]/.test(m[0]) && /[A-Za-z`]/.test(before[start - 1] || '')) return null; // a long English word
    return { start, end: caret, str: m[0] };
  }

  function refresh() {
    const r = opts.on && ed.selectionStart === ed.selectionEnd ? runAt(ed.value, ed.selectionStart) : null;
    if (!r || r.start === dismissedAt) return hide();
    const same = run && run.start === r.start && run.str === r.str;
    run = r;
    if (!same) { list = ordered(r.str); sel = 0; }
    if (!list.length) return hide();
    render();
  }

  function hide() { run = null; list = []; pop.hidden = true; }

  /* ---------- candidate popup ---------- */
  function render() {
    const page = Math.floor(sel / 10), pages = Math.ceil(list.length / 10);
    const items = list.slice(page * 10, page * 10 + 10).map((c, i) => {
      const idx = page * 10 + i;
      const t = esc(c.kind === 'mark' ? '◌' + c.text : E.isUpper(run.str) && c.kind !== 'symbol' ? '္' + c.text : c.text);
      return `<li role="option" id="c${idx}" data-i="${idx}" aria-selected="${idx === sel}"><kbd>${i}</kbd><span>${t}</span></li>`;
    }).join('');
    pop.innerHTML = `<div class="ch"><b>${esc(run.str)}</b>${E.isUpper(run.str) ? '<em>stacks</em>' : ''}<span>${pages > 1 ? `${page + 1}/${pages} ← →` : ''}</span></div><ol role="listbox">${items}</ol>`;
    ed.setAttribute('aria-activedescendant', 'c' + sel);
    pop.hidden = false;
    place();
  }

  function place() {
    const docked = !opts.follow || matchMedia('(max-width:600px), (pointer:coarse)').matches;
    pop.classList.toggle('docked', docked);
    if (docked) { pop.style.left = pop.style.top = ''; return; }
    const p = caretXY(ed, run.start);
    const lh = parseFloat(getComputedStyle(ed).lineHeight) || 36;
    let x = ed.offsetLeft + p.x - ed.scrollLeft, y = ed.offsetTop + p.y - ed.scrollTop + lh;
    x = Math.max(4, Math.min(x, wrap.clientWidth - pop.offsetWidth - 4));
    if (y + pop.offsetHeight > wrap.clientHeight && y - lh - pop.offsetHeight > 0) y = y - lh - pop.offsetHeight;
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }

  // caret position via a mirror element with the textarea's text metrics
  const mirror = document.createElement('div');
  mirror.className = 'mirror'; mirror.setAttribute('aria-hidden', 'true');
  document.body.appendChild(mirror);
  function caretXY(ta, pos) {
    const cs = getComputedStyle(ta);
    for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight',
      'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'borderRightWidth', 'boxSizing', 'tabSize'])
      mirror.style[k] = cs[k];
    mirror.style.width = ta.clientWidth + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) + 'px';
    mirror.textContent = ta.value.slice(0, pos);
    const mark = document.createElement('span'); mark.textContent = '​';
    mirror.appendChild(mark);
    return { x: mark.offsetLeft, y: mark.offsetTop };
  }

  /* ---------- committing ---------- */
  function insert(from, to, text, keep) {
    busy = true;
    ed.focus();
    ed.setSelectionRange(from, to);
    // execCommand keeps the browser's undo history; fall back if refused
    if (!document.execCommand || !document.execCommand('insertText', false, text)) {
      ed.setRangeText(text, from, to, 'end');
    }
    if (keep) ed.setSelectionRange(ed.selectionStart + keep, ed.selectionStart + keep);
    busy = false;
    save();
  }

  function commit(i, r = run, extraEnd = 0, keep = 0) {
    const c = (r === run ? list : ordered(r.str))[i] || null;
    if (!c) return false;
    remember(r.str, c.text);
    let from = r.start, text = c.text;
    if (E.isUpper(r.str)) {
      const before = ed.value.slice(0, r.start);
      const st = E.stack(before, text);
      if (st.cut) {
        // browsers snap selections to grapheme clusters, so rewrite the whole
        // previous cluster instead of selecting just its asat
        let cs = before.length - 1;                       // walk back to the base consonant
        while (cs > 0 && /[ါ-ှ]/.test(before[cs])) cs--;
        from = cs;
        text = before.slice(cs, before.length - st.cut) + st.text;
      } else text = st.text;
    }
    const restore = ed.value.slice(from, r.end);     // what Backspace brings back
    insert(from, r.end + extraEnd, text, keep);
    lastCommit = { from, to: from + text.length, text, restore };
    hide();
    return true;
  }

  // Backspace right after a commit turns the syllable back into what you typed,
  // with its candidates, so you can add a tone or pick another one.
  function reopen() {
    const lc = lastCommit;
    lastCommit = null;
    if (!lc || ed.selectionStart !== lc.to || ed.selectionEnd !== lc.to) return false;
    if (ed.value.slice(lc.from, lc.to) !== lc.text) return false;
    insert(lc.from, lc.to, lc.restore);
    dismissedAt = -1;
    refresh();
    return true;
  }

  /* ---------- events ---------- */
  ed.addEventListener('keydown', e => {
    if (e.key === 'F2') { e.preventDefault(); return toggle('on'); }
    if (e.key === 'Backspace' && pop.hidden && opts.on && !e.ctrlKey && !e.altKey && !e.metaKey && reopen()) return e.preventDefault();
    if (e.key !== 'Backspace' && !/^(Shift|Control|Alt|Meta)$/.test(e.key)) lastCommit = null;
    if (e.isComposing || pop.hidden || !list.length || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = list.length, k = e.key;
    const move = to => { e.preventDefault(); sel = (to + n) % n; render(); };
    if (k === 'ArrowDown') move(sel + 1);
    else if (k === 'ArrowUp') move(sel - 1);
    else if (k === 'ArrowRight' && n > 10) move(Math.min(n - 1, sel + 10));
    else if (k === 'ArrowLeft' && n > 10) move(Math.max(0, sel - 10));
    else if (k === ' ') {
      e.preventDefault();
      // Space cycles through candidates. On touch screens it takes the highlighted one.
      n > 1 && !e.shiftKey && !matchMedia('(pointer:coarse)').matches ? move(sel + 1) : commit(sel);
    }
    else if (k === 'Enter' || k === 'Tab') { e.preventDefault(); commit(sel); }
    else if (/^[0-9]$/.test(k) && !/^[0-9]/.test(run.str)) {
      const i = Math.floor(sel / 10) * 10 + +k;
      if (i < n) { e.preventDefault(); commit(i); }
    } else if (k === 'Escape') { e.preventDefault(); dismissedAt = run.start; hide(); }
  });

  ed.addEventListener('input', e => {
    if (busy) return;
    save();
    const caret = ed.selectionStart;
    if (opts.on && e.inputType === 'insertText' && e.data && e.data.length === 1) {
      const ch = e.data;
      const prev = runAt(ed.value, caret - 1);
      if (prev && prev.start !== dismissedAt) {
        const keepSel = run && run.start === prev.start && run.str === prev.str ? sel : 0;
        const letters = /^[A-Za-z`]/.test(prev.str);
        const fits = () => E.candidates(prev.str + ch).length > 0;
        let ends = false;
        if (ch === ' ') ends = true;                                  // mobile: space commits
        else if (letters && /[.:]$/.test(prev.str)) ends = true;      // a tone key closes the syllable
        else if (letters && /[A-Z,0-9]/.test(ch)) ends = true;        // capital, comma, digit: new buffer
        else if (letters) ends = !fits();                             // next letter/tone can't continue it
        else if (/^[.,]{1,2}$/.test(prev.str)) ends = !(prev.str === '.' && ch === '.');
        else ends = !/[0-9]/.test(ch);                                // a number ends at a non-digit

        if (ends && letters && prev.str.endsWith('.') && ch === '.') {
          // "ka.." → the first dot was a sentence end, not a tone: က။
          const r = { start: prev.start, end: prev.end, str: prev.str.slice(0, -1) };
          if (E.candidates(r.str).length) commit(0, r, 0, 1);
        } else if (ends && E.candidates(prev.str).length) {
          if (ch === ' ') commit(keepSel, prev, 1);
          else if (!splitDigraph(prev, ch)) commit(keepSel, prev, 0, 1);
        }
      }
    }
    if (!/^[A-Za-z0-9`.,:]$/.test(e.data || '')) dismissedAt = -1;
    refresh();
  });

  // When the next letter can't continue the syllable, choose where to split.
  // Move trailing consonants to the new syllable when they start it validly:
  // "Katho" -> Ka|tho, "markyay" -> mar|kyay, "parta" -> par|ta, "minga" -> min|ga.
  // Finals that are really vowel or tone spellings (ng, and r/w/y/h as in ar,
  // aw, ay, ah) stay put: "saro" -> sar|o.
  function splitDigraph(prev, ch) {
    // a capital marks the syllable boundary itself: never move letters across it
    if (!/^[A-Za-z]+$/.test(prev.str) || !/[a-z]/.test(ch)) return false;
    const vowel = /[aeiou]/.test(ch);
    for (const L of [3, 2, 1]) {
      const tail = prev.str.slice(-L), head = prev.str.slice(0, -L), t = tail.toLowerCase();
      if (!head || /[aeiou`]/i.test(tail)) continue;
      if (vowel ? (t === 'ng' || /^[rwyh]$/.test(t) || !E.isOnset(t)) : !E.isOnset(t + ch.toLowerCase())) continue;
      if (!E.candidates(head).length) continue;
      return commit(0, { start: prev.start, end: prev.end - L, str: head }, 0, L + 1);
    }
    return false;
  }

  ['click', 'focus'].forEach(t => ed.addEventListener(t, refresh));
  ed.addEventListener('mousedown', () => { lastCommit = null; });
  ed.addEventListener('keyup', e => { if (/^(Home|End|PageUp|PageDown)$/.test(e.key) || (pop.hidden && /^Arrow/.test(e.key))) refresh(); });
  ed.addEventListener('scroll', () => { if (!pop.hidden) place(); });
  ed.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== ed) hide(); }, 150));
  addEventListener('resize', () => { if (!pop.hidden) place(); });

  pop.addEventListener('pointerdown', e => e.preventDefault()); // keep focus in the editor
  pop.addEventListener('click', e => {
    const li = e.target.closest('li[data-i]');
    if (li) commit(+li.dataset.i);
  });

  /* ---------- toolbar ---------- */
  function toggle(k) {
    opts[k] = !opts[k]; store.set(k, opts[k]);
    sync();
    if (k === 'on') { dismissedAt = -1; opts.on ? refresh() : hide(); }
    if (k === 'follow' && !pop.hidden) place();
    ed.focus();
  }
  function sync() {
    for (const k of ['on', 'follow', 'tips']) $('t-' + k).setAttribute('aria-pressed', opts[k]);
    $('tip').hidden = !opts.tips;
    document.body.classList.toggle('off', !opts.on);
  }
  for (const k of ['on', 'follow', 'tips']) $('t-' + k).addEventListener('click', () => toggle(k));
  document.addEventListener('keydown', e => { if (e.key === 'F2' && e.target !== ed) { e.preventDefault(); toggle('on'); } });

  $('copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(ed.value); ok = true; } catch (e) {
      ed.select(); try { ok = document.execCommand('copy'); } catch (e2) {}
    }
    flash(ok ? 'Copied as Unicode' : 'Select the text and copy it yourself');
  });
  $('clear').addEventListener('click', () => {
    if (!ed.value) return;
    lastCleared = ed.value;
    insert(0, ed.value.length, '');
    flash('Cleared — Undo', () => { insert(0, ed.value.length, lastCleared); });
  });
  let lastCleared = '', flashT;
  function flash(msg, undo) {
    const s = $('status');
    s.innerHTML = '';
    s.append(msg.replace(' — Undo', ''));
    if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undo(); s.textContent = ''; }; s.append(' ', b); }
    clearTimeout(flashT); flashT = setTimeout(() => { s.textContent = ''; }, 5000);
  }

  /* ---------- character palette ---------- */
  const PALETTE = [
    ['Consonants', 'က ခ ဂ ဃ င စ ဆ ဇ ဈ ဉ ည ဋ ဌ ဍ ဎ ဏ တ ထ ဒ ဓ န ပ ဖ ဗ ဘ မ ယ ရ လ ဝ သ ဟ ဠ အ ဿ'],
    ['Medials', 'ျ ြ ွ ှ'],
    ['Vowels & tones', 'ါ ာ ိ ီ ု ူ ေ ဲ ံ ့ း ် ္'],
    ['Independent vowels', 'ဣ ဤ ဥ ဦ ဧ ဩ ဪ'],
    ['Symbols & digits', '၊ ။ ၌ ၍ ၎ ၏ ၀ ၁ ၂ ၃ ၄ ၅ ၆ ၇ ၈ ၉']
  ];
  const isMark = c => /[ါ-ှ]/.test(c);
  $('palette').innerHTML = PALETTE.map(([name, chars]) =>
    `<div class="pg"><h3>${name}</h3><div>${chars.split(' ').map(c =>
      `<button type="button" data-c="${c}" title="U+${c.codePointAt(0).toString(16).toUpperCase()}">${isMark(c) ? '◌' + c : c}</button>`).join('')}</div></div>`).join('');
  $('palette').addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });
  $('palette').addEventListener('click', e => {
    const b = e.target.closest('button[data-c]');
    if (b) { hide(); insert(ed.selectionStart, ed.selectionEnd, b.dataset.c); }
  });

  /* ---------- tips ---------- */
  const TIPS = [
    'Type a syllable the way it sounds, then press <kbd>Enter</kbd> or a number key to pick it.',
    'Tones go at the end: <code>:</code> or a doubled letter is high (<code>kar:</code>, <code>karr</code> → ကား), <code>.</code> is creaky (<code>kar.</code> → ကာ့), <code>h</code> shows both.',
    'Type the final you mean and it comes first: <code>kam</code> → ကမ် ကံ, <code>kan</code> → ကန်, <code>kat</code> → ကတ်.',
    'Spell by sound (<code>kein</code> → ကိန်) or by letters (<code>kin</code> also offers ကိန်). Sound spellings come first.',
    '<code>h</code> before or after m, n, ng, ny, l, w, y, r adds ◌ှ: <code>hman</code> or <code>mhan</code> → မှန်.',
    '<code>y</code> gives both ◌ျ and ◌ြ side by side; <code>r</code> gives only ◌ြ: <code>kra</code> → ကြ. On their own, <code>y</code> <code>r</code> <code>w</code> also offer just ◌ျ ◌ြ ◌ွ.',
    'Start a syllable with a capital to stack it: <code>tak Ka thol</code> → တက္ကသိုလ်, <code>min Ga lar</code> → မင်္ဂလာ.',
    'End a syllable with just ်: type the consonant + <code>f</code>. <code>dar</code> then <code>tf</code> → ဓာတ်, <code>u</code> then <code>kf</code> → ဥက်.',
    '<code>.</code> on its own (or <code>..</code> after a syllable) is ။, <code>,</code> is ၊. <code>ywe</code> ၍, <code>hnaik</code> ၌, <code>lagaung</code> ၎င်း.',
    'Numbers become Burmese digits or words: <code>25</code> → ၂၅ or နှစ်ဆယ့်ငါး.',
    'Press <kbd>Backspace</kbd> right after picking a syllable to get its letters and candidates back.',
    'What you pick is remembered on this device: next time it comes first.',
    'Some whole words are built in: <code>kyunote</code> → ကျွန်ုပ်, <code>pyatthana</code> → ပြဿနာ, <code>mingalarpar</code> → မင်္ဂလာပါ.',
    'Press <kbd>Esc</kbd> to keep the Latin letters, or <kbd>F2</kbd> to switch Myanglish off.'
  ];
  let tipI = Math.floor(Math.random() * TIPS.length);
  const showTip = () => { $('tiptext').innerHTML = TIPS[tipI % TIPS.length]; };
  $('nexttip').addEventListener('click', () => { tipI++; showTip(); });

  /* ---------- cheat sheet, computed by the engine itself ---------- */
  const EXAMPLES = ['min Ga lar par', 'myan#1 mar', 'kyayy zuu tin par tal', 'nay kaungg larr',
    'tak Ka thol', 'hman', 'thant', 'kar:', '2026', '25#1'];
  $('examples').innerHTML = EXAMPLES.map(k =>
    `<tr><td><code>${esc(k.replace(/#(\d+)/g, (m, n) => ` → ${n}`))}</code></td><td class="my">${esc(E.compose(k))}</td></tr>`).join('');

  /* ---------- draft ---------- */
  let saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { store.set('draft', ed.value); count(); }, 250); count(); }
  function count() {
    const n = [...ed.value].length;
    $('count').textContent = n ? `${n.toLocaleString()} characters · Unicode` : 'Unicode output';
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }

  ed.value = store.get('draft', 'မင်္ဂလာပါ။ ');
  sync(); showTip(); count();
  ed.focus();
  ed.setSelectionRange(ed.value.length, ed.value.length);
}
