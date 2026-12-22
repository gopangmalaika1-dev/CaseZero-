/* CASEZERO caseboard.js: evidence board + journal for engine cases (Case 003 onward). Press B. Load after casengine.js and the case files. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.engine || !C.P3) { console.warn('Board needs casengine.js first.'); return; }
  const { Game } = C.P2, { LOCS } = C.P3, S = C.Save, A = C.Audio, E = C.engine;
  const $ = id => document.getElementById(id), cv = C.World.renderer.domElement;
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const DED = {};   /* caseId -> [[id, a, b, 'solid'|'herring', title, text], ...]; suspects are written as s_<id> */
  C.addBoard = (id, list) => { DED[id] = list; };
  const pair = (a, b) => [a, b].sort().join('|');
  const curCase = () => Object.keys(E.cases).map(k => E.cases[k]).find(d => d.rooms.some(r => LOCS[r.id] && LOCS[r.id].group.visible));
  const st = d => { const c = E.cx(d); if (!c.bd || typeof c.bd !== 'object') c.bd = {}; const b = c.bd;
    if (!Array.isArray(b.links)) b.links = []; if (!Array.isArray(b.found)) b.found = []; if (typeof b.note !== 'string') b.note = ''; return b; };
  const solidN = d => (DED[d.id] || []).filter(x => x[3] === 'solid' && st(d).found.includes(x[0])).length;
  const solidTotal = d => (DED[d.id] || []).filter(x => x[3] === 'solid').length;
  const nm = (d, id) => id.startsWith('s_') ? d.suspects.find(s => 's_' + s.id === id).name : d.evidence.find(e => e.id === id).name;
  const chime = () => { if (!A.ctx) return; const t = A.ctx.currentTime;
    [523, 784].forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.12; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4); o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.45); }); };

  function link(d, a, b) {
    const k = pair(a, b), x = (DED[d.id] || []).find(v => pair(v[1], v[2]) === k), B = st(d);
    if (B.links.includes(k)) return 'You have already made this connection.';
    if (!x) return 'No meaningful connection between "' + nm(d, a) + '" and "' + nm(d, b) + '".';
    B.links.push(k);
    if (x[3] !== 'solid') { S.write(); return x[4] + ': ' + x[5]; }
    if (!B.found.includes(x[0])) { B.found.push(x[0]); S.data.tokens = (S.data.tokens || 0) + 10; chime(); }
    S.write(); return 'Deduction: ' + x[4] + '. ' + x[5] + ' +10 Case Tokens.';
  }

  /* ---------- UI ---------- */
  const css = el('style'); css.textContent = '.cbonly{display:none}body.cx .cbonly{display:inline-block}#cb-hint{position:fixed;bottom:20px;left:28px;z-index:7;display:none;color:#e9e1cf;text-shadow:0 2px 8px #000;font:15px sans-serif;pointer-events:none}body.cx #cb-hint{display:block}' +
    '#cb-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.9)}#cb-ov.on{display:flex}' +
    '#cb-wrap{position:relative;padding:4px 0}#cb-wrap svg{position:absolute;left:0;top:0;pointer-events:none;z-index:0}.cbr{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0;position:relative;z-index:1}' +
    '.cbc{font-family:var(--body);font-size:.85rem;padding:10px;min-width:120px;max-width:170px;background:#2a2418;color:var(--paper);border:1px solid rgba(201,162,75,.4);cursor:pointer}.cbc.sus{background:#1e2330;border-color:#6a7aa8}.cbc.on{outline:2px solid var(--gold);background:#4a3a18}' +
    '#cb-msg{min-height:44px;color:var(--gold);margin:8px 0}#cb-note{width:100%;height:70px;background:#14171f;color:var(--paper);border:1px solid rgba(201,162,75,.4);padding:8px;font-family:var(--body)}.cbh{color:var(--gold);font-style:italic;margin-top:8px}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="cb-ov"><div class="cxp" id="cb-main"></div></div><div id="cb-hint">K = dossier | B = board and journal</div>');
  const pb = el('button', 'btn cbonly', 'Board and journal (B)'); $('lock').insertBefore(pb, $('lock-exit'));

  let open = false, tab = 'Board', sel = [], msg = 'Select two cards, then press Connect.', hint = '', d = null;
  function render() {
    const m = $('cb-main'); m.innerHTML = ''; const tabs = el('div', 'cxt');
    ['Board', 'Journal'].forEach(t => { const b = el('button', 'btn' + (t === tab ? ' on' : ''), t); b.addEventListener('click', () => { tab = t; render(); }); tabs.appendChild(b); });
    const x = el('button', 'btn', 'Close (Esc)'); x.addEventListener('click', closeOv); tabs.appendChild(x); m.appendChild(tabs);
    (tab === 'Board' ? board : journal)(m);
  }
  function board(m) {
    const B = st(d), c = E.cx(d), ids = d.suspects.map(s => 's_' + s.id).concat(d.evidence.filter(e => c.collected.includes(e.id)).map(e => e.id));
    m.appendChild(el('h2', '', 'Evidence board'));
    const wrap = el('div'); wrap.id = 'cb-wrap'; const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wrap.appendChild(svg);
    const r1 = el('div', 'cbr'), r2 = el('div', 'cbr');
    ids.forEach(id => { const b = el('button', 'cbc' + (id.startsWith('s_') ? ' sus' : '') + (sel.includes(id) ? ' on' : ''), nm(d, id)); b.dataset.id = id;
      b.addEventListener('click', () => { sel = sel.includes(id) ? sel.filter(v => v !== id) : sel.concat(id).slice(-2); render(); }); (id.startsWith('s_') ? r1 : r2).appendChild(b); });
    wrap.append(r1, r2); m.appendChild(wrap);
    const row = el('div', 'cxg'), cb = el('button', 'btn primary', 'Connect selected'); cb.disabled = sel.length !== 2;
    cb.addEventListener('click', () => { msg = link(d, sel[0], sel[1]); sel = []; render(); });
    const xb = el('button', 'btn', 'Clear selection'); xb.addEventListener('click', () => { sel = []; render(); }); row.append(cb, xb); m.appendChild(row);
    const mm = el('div', '', msg); mm.id = 'cb-msg'; m.appendChild(mm);
    m.appendChild(el('h3', '', 'Deductions (' + solidN(d) + ' of ' + solidTotal(d) + ')'));
    (DED[d.id] || []).filter(x => B.found.includes(x[0])).forEach(x => { const i = el('div', 'cxi'); i.append(el('b', '', x[4]), el('div', '', x[5])); m.appendChild(i); });
    m.appendChild(el('h3', '', 'My notes')); const ta = el('textarea'); ta.id = 'cb-note'; ta.value = B.note; ta.placeholder = 'Write your own theories here...';
    ta.addEventListener('input', () => { B.note = ta.value.slice(0, 1500); S.write(); }); m.appendChild(ta);
    requestAnimationFrame(() => { svg.setAttribute('width', wrap.scrollWidth); svg.setAttribute('height', wrap.scrollHeight); const wr = wrap.getBoundingClientRect();
      B.links.forEach(k => { const p = k.split('|'), ea = wrap.querySelector('[data-id="' + p[0] + '"]'), eb = wrap.querySelector('[data-id="' + p[1] + '"]'); if (!ea || !eb) return;
        const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect(), x = (DED[d.id] || []).find(v => pair(v[1], v[2]) === k), ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', ra.left + ra.width / 2 - wr.left); ln.setAttribute('y1', ra.top + ra.height / 2 - wr.top); ln.setAttribute('x2', rb.left + rb.width / 2 - wr.left); ln.setAttribute('y2', rb.top + rb.height / 2 - wr.top);
        ln.setAttribute('stroke', x && x[3] === 'solid' ? '#c0303a' : '#7a7a7a'); ln.setAttribute('stroke-width', '2.5'); if (!x || x[3] !== 'solid') ln.setAttribute('stroke-dasharray', '6 5'); svg.appendChild(ln); }); });
  }
  function objectives() {
    const c = E.cx(d), n = c.collected.length, total = d.evidence.length, nB = d.suspects.reduce((a, s) => a + s.contra.length, 0);
    const talked = d.suspects.filter(s => c.asked.concat(c.broken).some(k => k.indexOf(s.id) === 0)).length, need = Math.min(6, solidTotal(d));
    return [['Collect at least ' + d.minEvidence + ' pieces of evidence (' + Math.min(n, d.minEvidence) + '/' + d.minEvidence + ')', n >= d.minEvidence],
      ['Search every piece of evidence (' + n + '/' + total + ')', n >= total],
      ['Question every suspect (' + talked + '/' + d.suspects.length + ')', talked >= d.suspects.length],
      ['Expose the contradictions (' + c.broken.length + '/' + nB + ')', c.broken.length >= nB],
      ['Make ' + need + ' solid deductions on the board (' + Math.min(solidN(d), need) + '/' + need + ')', solidN(d) >= need],
      ['Name the culprit: press K, then Accuse', !!c.solved]];
  }
  function hintFor() {
    const c = E.cx(d), n = c.collected.length, talked = d.suspects.filter(s => c.asked.concat(c.broken).some(k => k.indexOf(s.id) === 0)).length, nB = d.suspects.reduce((a, s) => a + s.contra.length, 0);
    if (n < d.minEvidence) return 'Search both rooms. Gold markers can be examined.';
    if (talked < d.suspects.length) return 'Question everyone, then present evidence that might contradict what they say.';
    if (c.broken.length < nB) return 'Some statements are still unchallenged. Compare each claim with the evidence you hold.';
    if (solidN(d) < Math.min(6, solidTotal(d))) return 'Open the Board and connect clues that support or contradict each other.';
    return 'You have what you need. Press K, open Accuse, and choose the person who ties together motive, method and opportunity.';
  }
  function journal(m) {
    const c = E.cx(d); m.append(el('h2', '', 'Journal: ' + d.title), el('h3', '', 'Objectives'));
    objectives().forEach(o => m.appendChild(el('div', '', (o[1] ? '[done]  ' : '[    ]  ') + o[0])));
    const b = el('button', 'btn', 'Give me a hint'); b.style.marginTop = '12px'; b.addEventListener('click', () => { hint = hintFor(); render(); }); m.appendChild(b);
    if (hint) m.appendChild(el('div', 'cbh', hint));
    m.appendChild(el('h3', '', 'Interview notes')); if (!c.notes.length) m.appendChild(el('p', '', 'Nothing recorded yet.')); c.notes.forEach(t => m.appendChild(el('div', 'cxi', t)));
  }

  function openOv(t) {
    if (open) return; d = curCase(); if (!d) return; open = true; if (t) tab = t; sel = []; hint = ''; Game.state = 'examine';
    if (document.pointerLockElement) document.exitPointerLock(); $('lock').classList.remove('on'); $('cb-ov').classList.add('on'); render();
  }
  function closeOv() {
    open = false; $('cb-ov').classList.remove('on');
    if (Game.state === 'examine') { Game.state = 'free'; $('lock-title').textContent = 'Resume'; $('lock').classList.add('on'); }
  }
  pb.addEventListener('click', () => { if (Game.state === 'free') openOv('Board'); });
  const origStop = Game.stop; Game.stop = function () { open = false; $('cb-ov').classList.remove('on'); return origStop.apply(this, arguments); };
  window.addEventListener('keydown', e => {
    if (!Game.active || !document.body.classList.contains('cx')) return;
    const typing = e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName);
    if (open) { if (e.code === 'Escape' || (e.code === 'KeyB' && !typing)) { e.stopImmediatePropagation(); e.preventDefault(); closeOv(); } return; }
    if (e.code === 'KeyB' && !typing && Game.state === 'free' && document.pointerLockElement === cv) openOv('Board');
  }, true);

  /* ---------- Deductions for the cases built so far (suspects are written s_<id>) ---------- */
  C.addBoard('case003', [
    ['d1', 'tiepin', 'sketch1', 'solid', 'The pin in the drawing', 'The torn key-shaped tiepin matches the pin Dora drew on the visitor.'],
    ['d2', 'tiepin', 's_penrose', 'solid', "Penrose's tiepin", 'Penrose wears a gold key tiepin. One was found torn off in the workshop.'],
    ['d3', 'plate', 'sketch2', 'solid', 'The swap', "Dora's drawing of the clock swap matches the forged plate on the copy."],
    ['d4', 'plate', 'receipt', 'solid', 'A copy was consigned', 'The receipt shows Penrose consigned the clock, and the plate on it is forged.'],
    ['d5', 'ledger', 'receipt', 'solid', 'Hale knew', "Hale's ledger says P.'s marine clock is a copy, and the receipt shows Penrose consigned it."],
    ['d6', 'ladder', 'sketch1', 'solid', 'Struck, not fallen', 'Dora saw Hale struck with a weight. The ladder dust shows he never climbed it, so the fall was staged.'],
    ['d7', 'cranelog', 'sketch1', 'solid', 'A second witness', 'Mrs. Crane saw a tall man in a bowler leave at 10:05, matching the visitor Dora drew.'],
    ['d8', 'cranelog', 's_crane', 'solid', 'Mrs. Crane was awake', 'Her own window log shows she was watching the lane when she claimed to be asleep.'],
    ['d9', 'ledger', 's_penrose', 'solid', 'The motive', "Hale's ledger names Penrose as the man he meant to confront over the fake clock."],
    ['h1', 'cashbox', 's_gideon', 'herring', 'A red herring', 'Gideon took two pounds, but a small theft is not murder and he was home by six.']]);
  C.addBoard('case004', [
    ['d1', 'padlock', 'trick', 'solid', 'The padlocks were swapped', "A plain padlock hung on the chains while the real trick padlock was hidden in Isadora's trunk."],
    ['d2', 'trick', 's_isadora', 'solid', 'Her trunk', "The hidden trick padlock was in Isadora's own costume trunk."],
    ['d3', 'cue', 's_isadora', 'solid', 'The extended hold', "The cue sheet's change from 2 minutes to 7 is in the assistant's handwriting."],
    ['d4', 'glove', 's_isadora', 'solid', 'Her wet glove', 'The soaked black satin glove belongs to the assistant, who wears it on stage.'],
    ['d5', 'contract', 's_isadora', 'solid', 'The motive', 'The sale contract would have ended her engagement and cut her out of the act she built.'],
    ['d6', 'signin', 's_isadora', 'solid', 'Alone with the tank', 'She collected the padlocks and was alone on stage from 8:40 to 8:50.'],
    ['d7', 'signin', 'padlock', 'solid', 'The chance to swap', 'She handled the padlocks and had ten unobserved minutes at the tank.'],
    ['d8', 'glove', 'cue', 'solid', 'During the hold', 'The glove was wet, so she touched the tank while the curtain was held closed.'],
    ['d9', 'contract', 's_roe', 'solid', 'Roe needed him alive', "The contract needed Lorenzo's signature, so Roe gained nothing from his death."],
    ['h1', 'safety', 's_finch', 'herring', 'A red herring', 'Finch skipped a safety inspection, but that is carelessness, not a swapped lock.'],
    ['h2', 'letter', 's_roe', 'herring', 'A red herring', "Roe's letter is angry, but the sale depended on Lorenzo staying alive."],
    ['h3', 'policy', 's_odette', 'herring', 'A red herring', 'The insurance policy is routine, and Odette was in the box office all night.']]);
  C.boardOf = id => DED[id];
})();