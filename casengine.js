/* CASEZERO case engine: CZ.registerCase(def) turns a data definition into a playable case. Load after casemenu.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P2 || !C.P3 || !C.UI) { console.warn('Case engine needs game.js and phase3.js first.'); return; }
  const { Game, setOutside } = C.P2, { LOCS, buildRoom, enterRoom } = C.P3, S = C.Save, UI = C.UI, A = C.Audio;
  const $ = id => document.getElementById(id), cv = C.World.renderer.domElement, T = THREE;
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const cases = {}; let cur = null, open = false, playing = false, view = 'Briefing', selS = null, result = null, log = {}, form = {};

  const cx = d => { const x = S.data.cx || (S.data.cx = {}); if (!x[d.id] || typeof x[d.id] !== 'object') x[d.id] = {}; const c = x[d.id];
    ['collected', 'broken', 'notes', 'asked'].forEach(k => { if (!Array.isArray(c[k])) c[k] = []; }); if (typeof c.fails !== 'number') c.fails = 0; return c; };
  const got = id => cx(cur).collected.includes(id);
  const chime = fs => { if (!A.ctx) return; const t = A.ctx.currentTime;
    fs.forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.12; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.5); o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.55); }); };

  const css = el('style'); css.textContent = 'body.cx #q-hint,body.cx #ev-count,body.cx #iv-count,body.cx #jn-count{display:none!important}' +
    '#cx-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.9)}#cx-ov.on{display:flex}' +
    '.cxp{width:min(980px,96vw);height:min(86vh,720px);overflow:auto;background:linear-gradient(160deg,#1a1d26,#0f1219);border:1px solid rgba(201,162,75,.5);padding:20px 26px;color:var(--ink)}' +
    '.cxp h2{font-family:var(--display);font-size:1.9rem;margin:0 0 8px;color:var(--paper)}.cxp h3{font-family:var(--display);color:var(--gold);margin:14px 0 4px}.cxp p{margin:4px 0}' +
    '.cxt{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}.cxt .btn.on{background:rgba(201,162,75,.25);border-color:var(--gold)}' +
    '.cxg{display:flex;flex-wrap:wrap;gap:8px}.cxg .btn{font-size:.95rem;padding:7px 12px}.cxg .btn.on{background:rgba(201,162,75,.28)}.cxg .btn.done{opacity:.7}' +
    '.cxi{padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.3);border-left:3px solid var(--gold)}.cxl{max-height:170px;overflow:auto;padding:8px;background:rgba(0,0,0,.35);border-left:3px solid var(--gold)}' +
    '.cxr{margin:10px 0;padding:10px 14px;border-left:4px solid #a52a33;background:rgba(0,0,0,.35)}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="cx-ov"><div class="cxp" id="cx-main"></div></div>');

  function registerCase(d) {
    cases[d.id] = d;
    d.rooms.forEach(r => buildRoom(r.id, r.name, r.ox, r.furn, r.extra));
    d.rooms.forEach((r, i) => { const nx = d.rooms[(i + 1) % d.rooms.length];
      LOCS[r.id].acts = d.rooms.length > 1 ? [{ x: 0, z: 0, r: 1.6, text: 'Press E to cross to the ' + nx.name, go: () => enterRoom(nx.id, -1, -6) }] : [];
      LOCS[r.id].msg = 'Gold markers can be examined. Press K for your dossier.'; });
    d.evidence.forEach(ev => {
      const L = LOCS[ev.room], m = new T.Mesh(new T.BoxGeometry(0.4, 0.08, 0.28), new T.MeshStandardMaterial({ color: ev.col, roughness: 0.6, emissive: 0x4a3a10 }));
      m.position.set(ev.x, ev.y, ev.z); L.group.add(m); ev.mesh = m;
      const b = new T.Mesh(new T.OctahedronGeometry(0.12), new T.MeshBasicMaterial({ color: 0xffd36a })); b.position.set(ev.x, ev.y + 0.9, ev.z); L.group.add(b); ev.beacon = b;
      ev.act = { x: ev.x, z: ev.z, r: 1.4, text: 'Press E to Examine', go: () => { cur = d; view = 'ev:' + ev.id; openOv(); } };
      if (cx(d).collected.includes(ev.id)) m.visible = b.visible = false; else L.acts.push(ev.act);
    });
    const entry = C.CASES.find(c => c.id === d.id); if (entry) entry.playable = true;
  }

  function openOv(v) {
    if (open) return; open = true; if (v) view = v; if (playing) Game.state = 'examine';
    if (document.pointerLockElement) document.exitPointerLock(); $('lock').classList.remove('on'); $('cx-ov').classList.add('on'); render();
  }
  function closeOv() {
    open = false; $('cx-ov').classList.remove('on');
    if (playing && Game.state === 'examine') { Game.state = 'free'; $('lock-title').textContent = 'Resume'; $('lock').classList.add('on'); }
  }
  const note = t => { const c = cx(cur); if (!c.notes.includes(t)) c.notes.push(t); };
  const roomName = id => cur.rooms.find(r => r.id === id).name;

  function render() {
    const m = $('cx-main'); m.innerHTML = '';
    if (view.startsWith('ev:')) return evView(m, cur.evidence.find(e => e.id === view.slice(3)));
    const tabs = el('div', 'cxt'); ['Briefing', 'Evidence', 'Suspects', 'Accuse'].forEach(t => {
      const b = el('button', 'btn' + (t === view ? ' on' : ''), t); b.addEventListener('click', () => { view = t; render(); }); tabs.appendChild(b); });
    if (playing) { const x = el('button', 'btn', 'Close (Esc)'); x.addEventListener('click', closeOv); tabs.appendChild(x); }
    m.appendChild(tabs); ({ Briefing: bView, Evidence: eView, Suspects: sView, Accuse: aView })[view](m);
  }
  function evView(m, ev) {
    m.append(el('h2', '', ev.name), el('p', '', 'Found in: ' + roomName(ev.room)), el('p', '', ev.desc), el('h3', '', "Detective's observation"), el('p', '', ev.obs), el('h3', '', 'Why it matters'), el('p', '', ev.rel));
    const row = el('div', 'cxg'); row.style.marginTop = '16px';
    if (!got(ev.id)) { const c = el('button', 'btn primary', 'Collect evidence'); c.addEventListener('click', () => collect(ev.id)); row.appendChild(c); }
    const x = el('button', 'btn', 'Close'); x.addEventListener('click', closeOv); row.appendChild(x); m.appendChild(row);
  }
  function collect(id) {
    if (got(id)) return; const ev = cur.evidence.find(e => e.id === id); cx(cur).collected.push(id); S.data.tokens = (S.data.tokens || 0) + 10; S.write();
    ev.mesh.visible = ev.beacon.visible = false; LOCS[ev.room].acts = LOCS[ev.room].acts.filter(a => a !== ev.act); chime([660, 990]); render();
  }
  function bView(m) {
    m.appendChild(el('h2', '', cur.title)); cur.briefing.forEach(p => m.appendChild(el('p', '', p)));
    m.appendChild(el('p', '', 'Controls: WASD to move, E to examine or cross rooms, K for this dossier, Esc to pause.'));
    if (!playing) { const b = el('button', 'btn primary', 'Begin investigation'); b.style.marginTop = '14px'; b.addEventListener('click', beginPlay); m.appendChild(b); }
  }
  function eView(m) {
    const c = cx(cur); m.appendChild(el('h2', '', 'Evidence (' + c.collected.length + '/' + cur.evidence.length + ')'));
    cur.evidence.filter(e => got(e.id)).forEach(e => { const d = el('div', 'cxi'); d.append(el('b', '', e.name), el('div', '', e.rel)); m.appendChild(d); });
    if (!c.collected.length) m.appendChild(el('p', '', 'Nothing collected yet.'));
  }
  function sView(m) {
    const c = cx(cur), row = el('div', 'cxg'); cur.suspects.forEach(s => { const b = el('button', 'btn' + (s.id === selS ? ' on' : ''), s.name); b.addEventListener('click', () => { selS = s.id; render(); }); row.appendChild(b); }); m.appendChild(row);
    const s = cur.suspects.find(x => x.id === selS), nm = s.name.split(' ')[0]; log[s.id] = log[s.id] || [];
    m.append(el('h2', '', s.name), el('p', '', s.role + '. ' + s.bio));
    if (s.claims.length) { m.appendChild(el('h3', '', 'Statements on record')); s.claims.forEach(cl => m.appendChild(el('p', '', '"' + cl[1] + '"'))); }
    m.appendChild(el('h3', '', 'Conversation')); const lg = el('div', 'cxl'); if (!log[s.id].length) lg.textContent = 'Choose a question or present evidence.'; log[s.id].forEach(l => lg.appendChild(el('div', '', l))); m.appendChild(lg);
    m.appendChild(el('h3', '', 'Ask')); const ask = el('div', 'cxg');
    s.topics.forEach(t => { const need = t[4] && !got(t[4]), b = el('button', 'btn' + (c.asked.includes(s.id + t[0]) ? ' done' : ''), need ? t[1] + ' (needs more evidence)' : t[1]); b.disabled = !!need;
      b.addEventListener('click', () => { log[s.id].push('Detective: ' + t[1], nm + ': ' + t[2]); if (!c.asked.includes(s.id + t[0])) { c.asked.push(s.id + t[0]); note(s.name + ': ' + t[3]); S.write(); } render(); }); ask.appendChild(b); });
    m.appendChild(ask); m.appendChild(el('h3', '', 'Present evidence')); const pr = el('div', 'cxg');
    cur.evidence.filter(e => got(e.id)).forEach(e => { const b = el('button', 'btn', e.name); b.addEventListener('click', () => present(s.id, e.id)); pr.appendChild(b); });
    if (!pr.children.length) pr.textContent = 'You have not collected any evidence yet.'; m.appendChild(pr);
    m.appendChild(el('h3', '', 'Interview notes')); if (!c.notes.length) m.appendChild(el('p', '', 'Nothing recorded yet.')); c.notes.forEach(n => m.appendChild(el('div', 'cxi', n)));
  }
  function present(sid, eid) {
    const s = cur.suspects.find(x => x.id === sid), c = cx(cur), nm = s.name.split(' ')[0]; log[sid] = log[sid] || [];
    log[sid].push('Detective: Explain this: ' + cur.evidence.find(e => e.id === eid).name + '.');
    const k = s.contra.find(x => x[1] === eid && !c.broken.includes(sid + x[0]) && got(x[1]));
    if (k) { const cl = s.claims.find(x => x[0] === k[2]); c.broken.push(sid + k[0]); note(s.name + ': ' + k[4]); S.data.tokens = (S.data.tokens || 0) + 15; S.write();
      log[sid].push('Statement challenged: "' + cl[1] + '"', nm + ': "' + k[3] + '"', 'Contradiction recorded. +15 Case Tokens.'); chime([440, 660, 880]); }
    else log[sid].push(nm + ': ' + (s.noReply || '"I do not see what that has to do with me."'));
    render();
  }
  function aView(m) {
    const c = cx(cur); if (c.solved) return report(m);
    m.append(el('h2', '', 'Final accusation'), el('p', '', 'Name the culprit and make your case. A weak accusation will not hold up.'));
    if (result) { const r = el('div', 'cxr'); r.appendChild(el('b', '', result.head)); result.lines.forEach(l => r.appendChild(el('p', '', l))); m.appendChild(r); }
    const grp = (title, items, key) => { m.appendChild(el('h3', '', title)); const g = el('div', 'cxg'); items.forEach(i => { const b = el('button', 'btn' + (form[key] === i[0] ? ' on' : ''), i[1]);
      b.addEventListener('click', () => { form[key] = i[0]; render(); }); g.appendChild(b); }); m.appendChild(g); };
    grp('Who did it?', cur.suspects.map(s => [s.id, s.name]), 'culprit'); grp('Motive', cur.motives, 'motive'); grp('Method', cur.methods, 'method');
    m.appendChild(el('h3', '', 'Supporting evidence (' + form.ev.length + ' selected)')); const g = el('div', 'cxg');
    cur.evidence.filter(e => got(e.id)).forEach(e => { const b = el('button', 'btn' + (form.ev.includes(e.id) ? ' on' : ''), e.name);
      b.addEventListener('click', () => { form.ev = form.ev.includes(e.id) ? form.ev.filter(x => x !== e.id) : form.ev.concat(e.id); render(); }); g.appendChild(b); }); m.appendChild(g);
    const go = el('button', 'btn primary', 'Accuse'); go.style.marginTop = '14px'; go.disabled = !(form.culprit && form.motive && form.method);
    go.addEventListener('click', () => { result = evaluate(cur, form); if (result.kind === 'solved') finish(); else { c.fails++; S.write(); } render(); }); m.appendChild(go);
  }
  function evaluate(d, f) {
    const c = cx(d); cur = d;
    if (c.collected.length < d.minEvidence) return { kind: 'incomplete', head: 'Investigation incomplete', lines: ['You need at least ' + d.minEvidence + ' pieces of evidence before accusing anyone (' + c.collected.length + '/' + d.minEvidence + ').'] };
    if (f.culprit !== d.culprit) return { kind: 'wrong', head: 'Incorrect accusation', lines: [d.rebuttals[f.culprit] || 'The evidence does not point to that person.', 'Your progress is safe. Review the evidence and try again.'] };
    const flaws = [], strong = f.ev.filter(id => d.strong.includes(id)).length;
    if (f.motive !== d.motive) flaws.push('Your stated motive does not fit the evidence.');
    if (f.method !== d.method) flaws.push('Your stated method does not fit the evidence.');
    if (strong < 2) flaws.push('You need at least two pieces of evidence that tie the culprit to the scene or the motive.');
    return flaws.length ? { kind: 'weak', head: 'Correct suspect, but insufficient evidence', lines: ['This accusation would not hold up in court.'].concat(flaws) } : { kind: 'solved' };
  }
  function finish() {
    const c = cx(cur), first = !c.solved, nB = cur.suspects.reduce((n, s) => n + s.contra.length, 0), max = cur.evidence.length * 50 + nB * 40 + 200;
    const score = Math.max(0, c.collected.length * 50 + c.broken.length * 40 + 200 - c.fails * 80);
    c.solved = true; c.report = { score, max, rank: score >= max * 0.85 ? 'Chief Inspector' : score >= max * 0.65 ? 'Inspector' : score >= max * 0.45 ? 'Detective' : 'Constable' };
    if (first) { if (!Array.isArray(S.data.completed)) S.data.completed = []; if (!S.data.completed.includes(cur.id)) S.data.completed.push(cur.id); S.data.tokens = (S.data.tokens || 0) + 100; }
    S.write(); chime([392, 523, 659, 784]);
  }
  function report(m) {
    const c = cx(cur), r = c.report || { score: 0, max: 0, rank: 'Constable' }, nB = cur.suspects.reduce((n, s) => n + s.contra.length, 0);
    m.append(el('h2', '', 'CASE CLOSED'), el('p', '', cur.solveMsg), el('h3', '', 'What really happened')); cur.truth.forEach(t => m.appendChild(el('p', '', t)));
    m.append(el('h3', '', 'Case report'), el('p', '', 'Score: ' + r.score + ' / ' + r.max), el('p', '', 'Rank: ' + r.rank), el('p', '', 'Evidence: ' + c.collected.length + ' / ' + cur.evidence.length),
      el('p', '', 'Contradictions exposed: ' + c.broken.length + ' / ' + nB), el('p', '', 'Failed accusations: ' + c.fails),
      el('p', '', 'Missed evidence: ' + (cur.evidence.filter(e => !got(e.id)).map(e => e.name).join(', ') || 'none')));
  }

  function beginPlay() {
    closeOv(); playing = true; document.body.classList.add('cx');
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); $('hud').classList.remove('hidden');
    Game.active = true; setOutside(false); enterRoom(cur.rooms[0].id, -1, -6);
    setTimeout(() => { $('lock-title').textContent = 'Take control'; $('lock').classList.add('on'); }, 1200);
  }
  function start(d) {
    cur = d; playing = false; open = false; view = 'Briefing'; selS = d.suspects[0].id; result = null; log = {}; form = { culprit: null, motive: null, method: null, ev: [] };
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); openOv('Briefing');
  }
  const origStop = Game.stop;
  Game.stop = function () { playing = false; open = false; $('cx-ov').classList.remove('on'); document.body.classList.remove('cx'); return origStop.apply(this, arguments); };
  const prevU = Game.update;
  Game.update = function (dt, t) { prevU.call(this, dt, t); if (playing && cur) cur.evidence.forEach(e => { if (e.beacon && e.beacon.visible) e.beacon.rotation.y = t * 2; }); };
  window.addEventListener('keydown', e => {
    if (!playing) return;
    if (open) { if (e.code === 'Escape' || e.code === 'KeyK') { e.stopImmediatePropagation(); e.preventDefault(); closeOv(); } return; }
    if (e.code === 'KeyK' && Game.active && Game.state === 'free' && document.pointerLockElement === cv) openOv('Evidence');
  }, true);

  /* Put a Start button on the Case Files card of every registered case */
  const prevR = UI.renderCases;
  UI.renderCases = function () {
    prevR.apply(this, arguments);
    document.querySelectorAll('#case-list .case-card').forEach(card => {
      const h = card.querySelector('h4'), b = card.querySelector('button'); if (!h || !b) return;
      const d = Object.keys(cases).map(k => cases[k]).find(x => h.textContent.indexOf(x.label) === 0); if (!d) return;
      const nb = b.cloneNode(true); nb.textContent = cx(d).solved ? 'Replay (report)' : 'Start investigation'; nb.addEventListener('click', () => { A.click(); start(d); }); b.replaceWith(nb);
    });
  };
  C.registerCase = registerCase;
  C.engine = { cases, start, beginPlay, collect, present, evaluate, cx, use: d => { cur = d; } };
})();