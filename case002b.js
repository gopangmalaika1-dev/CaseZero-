/* CASEZERO CASE 002 add-on: evidence board and timeline (press B). Load after case002.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.C2 || !C.P2) { console.warn('Case 002 board needs case002.js first.'); return; }
  const { EV, SUS, got, sd } = C.C2, { Game } = C.P2, S = C.Save, A = C.Audio;
  const $ = id => document.getElementById(id), cv = C.World.renderer.domElement;
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const nm = id => id.startsWith('s_') ? SUS.find(s => 's_' + s.id === id).name : EV.find(e => e.id === id).name;
  const pair = (a, b) => [a, b].sort().join('|');

  /* ---------- Deductions: solid ones count, herrings and weak links are recorded but not counted ---------- */
  const DED = [
    { id: 'd1', a: 'watch', b: 'note', t: 'solid', title: 'Dead before ten', text: "Julian's watch stopped at 9:40, and Lena's note asked him to the boathouse for ten. He was already dead when she arrived." },
    { id: 'd2', a: 'watch', b: 's_margaret', t: 'solid', title: 'An impossible sighting', text: 'Margaret said she saw Julian alive at 10:30. The watch says he was struck at 9:40, so her sighting cannot be true.' },
    { id: 'd3', a: 'drag', b: 'rope', t: 'solid', title: 'A staged accident', text: 'Julian was dragged to the pier and the boat was cut loose. Someone staged a drowning.' },
    { id: 'd4', a: 'button', b: 'coat', t: 'solid', title: 'The matching button', text: 'The pearl button at the scene matches the one missing from the coat in the gatehouse.' },
    { id: 'd5', a: 'coat', b: 's_margaret', t: 'solid', title: "Margaret's coat", text: 'The coat belongs to Margaret Voss, which puts her at the scene.' },
    { id: 'd6', a: 'keylog', b: 's_margaret', t: 'solid', title: 'The boathouse key', text: 'Margaret signed out the boathouse key from nine to eleven, though she claimed she never went near it.' },
    { id: 'd7', a: 'amend', b: 's_margaret', t: 'solid', title: 'The motive', text: 'The amendment is on her firm\'s paper and would have removed her as trustee of the family trust.' },
    { id: 'd8', a: 'rope', b: 's_rex', t: 'solid', title: "Rex's lie about the rope", text: 'Rex said the rope was frayed. It was cut. He lied, though only to protect his job.' },
    { id: 'd9', a: 'note', b: 's_lena', t: 'solid', title: 'Lena was invited', text: 'Lena was asked to come at ten and found Julian already dead. She lied about not speaking to him, out of fear.' },
    { id: 'h1', a: 'letter', b: 's_victoria', t: 'herring', title: 'A red herring', text: 'Victoria wished Julian blocked, but a wish is not an act, and the maid places her in the main house all night.' },
    { id: 'h2', a: 'drag', b: 's_rex', t: 'herring', title: 'A red herring', text: 'Rex keeps the boathouse, so he could have dragged a body, but nothing ties him to it.' }
  ];
  const SOLID = DED.filter(d => d.t === 'solid').length;

  /* ---------- Timeline ---------- */
  const EVENTS = [
    { id: 'e1', r: 1, t: 'Margaret signs the boathouse key out at nine.', ok: () => got('keylog'), why: 'the key log says she took it at nine' },
    { id: 'e2', r: 2, t: "Julian is struck and his watch stops at 9:40.", ok: () => got('watch'), why: 'the watch stopped at 9:40' },
    { id: 'e3', r: 3, t: 'Julian is dragged to the pier and the boat is cut loose.', ok: () => got('drag'), why: 'it happened after he was struck' },
    { id: 'e4', r: 4, t: 'Lena arrives at ten and finds Julian already dead.', ok: () => sd().broken.includes('lenak1'), why: 'Lena went at ten' },
    { id: 'e5', r: 5, t: 'Margaret says she saw Julian alive at the gate at 10:30.', ok: () => sd().broken.includes('margaretk1'), why: 'she claims it at half past ten' },
    { id: 'e6', r: 6, t: 'Margaret returns the boathouse key at eleven.', ok: () => got('keylog'), why: 'the key log says it was returned at eleven' },
    { id: 'e7', r: 7, t: 'Next morning Julian is found drowned and the police call it an accident.', ok: () => got('drag'), why: 'it happened the next morning' }
  ];
  const SCR = ['e6', 'e2', 'e7', 'e4', 'e1', 'e5', 'e3'];

  /* ---------- State ---------- */
  const bd = () => { const c = sd(); if (!c.bd || typeof c.bd !== 'object') c.bd = {}; const b = c.bd;
    if (!Array.isArray(b.links)) b.links = []; if (!Array.isArray(b.found)) b.found = []; if (typeof b.note !== 'string') b.note = ''; if (!Array.isArray(c.tl)) c.tl = []; return b; };
  const solid = () => DED.filter(d => d.t === 'solid' && bd().found.includes(d.id)).length;
  const chime = fs => { if (!A.ctx) return; const t = A.ctx.currentTime;
    fs.forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.12; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4); o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.45); }); };
  function link(a, b) {
    const k = pair(a, b), d = DED.find(x => pair(x.a, x.b) === k), B = bd();
    if (B.links.includes(k)) return { msg: 'You have already made this connection.' };
    if (!d) return { msg: 'No meaningful connection between "' + nm(a) + '" and "' + nm(b) + '".' };
    B.links.push(k);
    if (d.t !== 'solid') { S.write(); return { msg: d.title + ': ' + d.text, d }; }
    if (!B.found.includes(d.id)) { B.found.push(d.id); S.data.tokens = (S.data.tokens || 0) + 10; chime([523, 784]); }
    S.write(); return { msg: 'Deduction: ' + d.title + '. ' + d.text + ' +10 Case Tokens.', d };
  }
  function syncTl() { const c = sd(); bd(); const un = EVENTS.filter(e => e.ok()).map(e => e.id);
    c.tl = c.tl.filter(id => un.includes(id)); SCR.forEach(id => { if (un.includes(id) && !c.tl.includes(id)) c.tl.push(id); }); return un.length; }
  function checkTl() {
    const c = sd(), n = syncTl(), ev = id => EVENTS.find(e => e.id === id);
    if (n < 4) return 'You do not know enough yet. Collect more evidence and question the suspects.';
    for (let i = 0; i < c.tl.length - 1; i++) { const a = ev(c.tl[i]), b = ev(c.tl[i + 1]);
      if (a.r > b.r) return 'Reconsider: "' + b.t + '" belongs before "' + a.t + '", because ' + b.why + '.'; }
    if (n < 6) return 'So far the order holds. More events appear as you find more evidence and question suspects.';
    let m = 'The reconstruction is consistent. Julian was dead by 9:40, long before the sighting Margaret claims.';
    if (!c.tlSolved) { c.tlSolved = true; S.data.tokens = (S.data.tokens || 0) + 30; m += ' +30 Case Tokens.'; chime([392, 523, 659]); }
    S.write(); return m;
  }

  /* ---------- UI ---------- */
  const css = el('style'); css.textContent = '.c2only{display:none}body.c2 .c2only{display:inline-block}#c2b-hint{position:fixed;bottom:20px;left:28px;z-index:7;display:none;color:#e9e1cf;text-shadow:0 2px 8px #000;font:15px sans-serif;pointer-events:none}body.c2 #c2b-hint{display:block}' +
    '#c2b-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.9)}#c2b-ov.on{display:flex}' +
    '#bd-wrap{position:relative;padding:4px 0}#bd-wrap svg{position:absolute;left:0;top:0;pointer-events:none;z-index:0}.bdr{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0;position:relative;z-index:1}' +
    '.bdc{font-family:var(--body);font-size:.85rem;padding:10px;min-width:120px;max-width:170px;background:#2a2418;color:var(--paper);border:1px solid rgba(201,162,75,.4);cursor:pointer}.bdc.sus{background:#1e2330;border-color:#6a7aa8}.bdc.on{outline:2px solid var(--gold);background:#4a3a18}' +
    '#bd-msg{min-height:44px;color:var(--gold);margin:8px 0}#bd-note{width:100%;height:70px;background:#14171f;color:var(--paper);border:1px solid rgba(201,162,75,.4);padding:8px;font-family:var(--body)}' +
    '.tlr{display:flex;gap:8px;align-items:center;margin:6px 0;padding:8px;background:rgba(0,0,0,.3);border-left:3px solid var(--gold)}.tlr span{flex:1}.tlr .btn{padding:4px 10px;font-size:1rem}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="c2b-ov"><div class="c2p" id="c2b-main"></div></div><div id="c2b-hint">K = dossier | B = board and timeline</div>');
  const pb = el('button', 'btn c2only', 'Board and timeline (B)'); $('lock').insertBefore(pb, $('lock-exit'));

  let open = false, tab = 'Board', sel = [], msg = 'Select two cards, then press Connect.', tlMsg = '';
  function render() {
    const m = $('c2b-main'); m.innerHTML = ''; const tabs = el('div', 'c2t');
    ['Board', 'Timeline'].forEach(t => { const b = el('button', 'btn' + (t === tab ? ' on' : ''), t); b.addEventListener('click', () => { tab = t; render(); }); tabs.appendChild(b); });
    const x = el('button', 'btn', 'Close (Esc)'); x.addEventListener('click', closeOv); tabs.appendChild(x); m.appendChild(tabs);
    (tab === 'Board' ? board : timeline)(m);
  }
  function board(m) {
    const B = bd(), ids = SUS.map(s => 's_' + s.id).concat(EV.filter(e => got(e.id)).map(e => e.id));
    m.appendChild(el('h2', '', 'Evidence board'));
    const wrap = el('div'); wrap.id = 'bd-wrap'; const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wrap.appendChild(svg);
    const r1 = el('div', 'bdr'), r2 = el('div', 'bdr');
    ids.forEach(id => { const b = el('button', 'bdc' + (id.startsWith('s_') ? ' sus' : '') + (sel.includes(id) ? ' on' : ''), nm(id)); b.dataset.id = id;
      b.addEventListener('click', () => { sel = sel.includes(id) ? sel.filter(v => v !== id) : sel.concat(id).slice(-2); render(); }); (id.startsWith('s_') ? r1 : r2).appendChild(b); });
    wrap.append(r1, r2); m.appendChild(wrap);
    const row = el('div', 'c2g'), cb = el('button', 'btn primary', 'Connect selected'); cb.disabled = sel.length !== 2;
    cb.addEventListener('click', () => { msg = link(sel[0], sel[1]).msg; sel = []; render(); });
    const xb = el('button', 'btn', 'Clear selection'); xb.addEventListener('click', () => { sel = []; render(); }); row.append(cb, xb); m.appendChild(row);
    const mm = el('div', '', msg); mm.id = 'bd-msg'; m.appendChild(mm);
    m.appendChild(el('h3', '', 'Deductions (' + solid() + ' of ' + SOLID + ')'));
    DED.filter(d => B.found.includes(d.id)).forEach(d => { const i = el('div', 'c2i'); i.append(el('b', '', d.title), el('div', '', d.text)); m.appendChild(i); });
    m.appendChild(el('h3', '', 'My notes')); const ta = el('textarea'); ta.id = 'bd-note'; ta.value = B.note; ta.placeholder = 'Write your own theories here...';
    ta.addEventListener('input', () => { B.note = ta.value.slice(0, 1500); S.write(); }); m.appendChild(ta);
    requestAnimationFrame(() => { svg.setAttribute('width', wrap.scrollWidth); svg.setAttribute('height', wrap.scrollHeight); const wr = wrap.getBoundingClientRect();
      B.links.forEach(k => { const p = k.split('|'), ea = wrap.querySelector('[data-id="' + p[0] + '"]'), eb = wrap.querySelector('[data-id="' + p[1] + '"]'); if (!ea || !eb) return;
        const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect(), d = DED.find(x => pair(x.a, x.b) === k), ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', ra.left + ra.width / 2 - wr.left); ln.setAttribute('y1', ra.top + ra.height / 2 - wr.top); ln.setAttribute('x2', rb.left + rb.width / 2 - wr.left); ln.setAttribute('y2', rb.top + rb.height / 2 - wr.top);
        ln.setAttribute('stroke', d && d.t === 'solid' ? '#c0303a' : '#7a7a7a'); ln.setAttribute('stroke-width', '2.5'); if (!d || d.t !== 'solid') ln.setAttribute('stroke-dasharray', '6 5'); svg.appendChild(ln); }); });
  }
  function timeline(m) {
    const n = syncTl(), c = sd(), ev = id => EVENTS.find(e => e.id === id);
    m.append(el('h2', '', 'Timeline reconstruction'), el('p', '', 'Put the events of the night in order, earliest first. Events appear as you find the evidence and statements behind them (' + n + '/' + EVENTS.length + ' known).'));
    c.tl.forEach((id, i) => { const r = el('div', 'tlr'); r.appendChild(el('span', '', (i + 1) + '.  ' + ev(id).t));
      const up = el('button', 'btn', 'Up'), dn = el('button', 'btn', 'Down'); up.disabled = i === 0; dn.disabled = i === c.tl.length - 1;
      const mv = d => () => { const j = i + d; [c.tl[i], c.tl[j]] = [c.tl[j], c.tl[i]]; tlMsg = ''; S.write(); render(); }; up.addEventListener('click', mv(-1)); dn.addEventListener('click', mv(1)); r.append(up, dn); m.appendChild(r); });
    const b = el('button', 'btn primary', 'Check my timeline'); b.style.marginTop = '12px'; b.addEventListener('click', () => { tlMsg = checkTl(); render(); }); m.appendChild(b);
    if (c.tlSolved) m.appendChild(el('p', '', 'Timeline solved.')); if (tlMsg) m.appendChild(el('div', 'c2r ok', tlMsg));
  }

  function openOv(t) {
    if (open) return; open = true; if (t) tab = t; sel = []; tlMsg = ''; Game.state = 'examine';
    if (document.pointerLockElement) document.exitPointerLock(); $('lock').classList.remove('on'); $('c2b-ov').classList.add('on'); render();
  }
  function closeOv() {
    open = false; $('c2b-ov').classList.remove('on');
    if (Game.state === 'examine') { Game.state = 'free'; $('lock-title').textContent = 'Resume'; $('lock').classList.add('on'); }
  }
  pb.addEventListener('click', () => openOv('Board'));
  const origStop = Game.stop; Game.stop = function () { open = false; $('c2b-ov').classList.remove('on'); return origStop.apply(this, arguments); };
  window.addEventListener('keydown', e => {
    if (!Game.active || !document.body.classList.contains('c2')) return;
    const typing = e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName);
    if (open) { if (e.code === 'Escape' || (e.code === 'KeyB' && !typing)) { e.stopImmediatePropagation(); e.preventDefault(); closeOv(); } return; }
    if (e.code === 'KeyB' && !typing && Game.state === 'free' && document.pointerLockElement === cv) openOv('Board');
  }, true);
  window.CZ.C2B = { DED, EVENTS, link, solid, syncTl, checkTl };
})();