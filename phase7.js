/* CASEZERO PHASE 7: final accusation, case resolution, report */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 7: Phases 2-6 must load first.'); return; }
  const { Game } = C.P2, S = C.Save, $ = id => document.getElementById(id), cv = C.World.renderer.domElement;

  /* ---------- Case solution data ---------- */
  const EVN = { ev_footprint: 'Muddy Footprint', ev_watch: 'Broken Wristwatch', ev_letter: 'Torn Letter', ev_glass: 'Brandy Glass',
    ev_latch: 'Damaged Window Latch', ev_prescription: 'Heart Medication Bottle', ev_photo: 'Hidden Photograph', ev_seating: 'Dinner Seating Note',
    ev_ledger: 'Financial Ledger', ev_code: 'Coded Note', ev_key: 'Original Study Key', ev_vial: 'Concealed Vial' };
  const SUS = [['victoria', 'Victoria Blackwood, the wife'], ['daniel', 'Daniel Blackwood, the son'], ['eleanor', 'Eleanor Hayes, the secretary'],
    ['thomas', 'Thomas Reed, the groundskeeper'], ['cross', 'Dr. Samuel Cross, the family doctor']];
  const MOT = [['m1', 'To inherit the estate'], ['m2', 'To cover up years of embezzlement that Alexander had just discovered'],
    ['m3', 'To clear his gambling debts'], ['m4', 'Revenge for a recent reprimand']];
  const MET = [['x1', 'Crushed heart tablets dissolved in his brandy'], ['x2', 'Smothered in his sleep'],
    ['x3', 'A deliberately wrong dose prescribed by his doctor'], ['x4', 'A fall down the cellar stairs']];
  const SEQ = [
    ['q1', 'Quarrel at 10:15. Brandy delivered at 10:40. Alexander dies around 11:20. The study is staged and locked. A false "heard alive at midnight" claim. The doctor records 12:30.'],
    ['q2', 'Alexander dies near 12:30 as the report says. An intruder forces the window from outside, and the locked room is a coincidence.'],
    ['q3', 'The doctor leaves the table at 10:30 and drugs the brandy. Alexander dies at 12:30, and the secretary only finds him.'],
    ['q4', 'The groundskeeper enters at six, poisons the decanter, and Alexander dies around 12:30 behind a door he locked himself.']];
  const SOL = [['d_watch_cross', 'The medical report is wrong'], ['d_watch_eleanor', "Eleanor's false midnight"], ['d_foot_thomas', 'Thomas was inside, but earlier'],
    ['d_latch_key', 'A staged locked room'], ['d_seat_glass', 'Brandy at 10:40'], ['d_seat_eleanor', 'Eleanor delivered the brandy'],
    ['d_presc_glass', 'The poison source'], ['d_ledger_letter', 'The motive: fraud'], ['d_ledger_eleanor', 'The forger handled his papers'],
    ['d_photo_eleanor', 'A secret bank contact'], ['d_key_eleanor', 'Access to the study keys']];
  const CATS = [['means', 'how the poison was delivered (the brandy glass or the missing tablets)', ['ev_glass', 'ev_prescription']],
    ['opp', 'who had the chance to tamper with the drink (the seating schedule)', ['ev_seating']],
    ['stage', 'how the locked room was staged (the original key or the window latch)', ['ev_key', 'ev_latch']],
    ['motive', 'a motive (the ledger, the burned letter or the photograph)', ['ev_ledger', 'ev_letter', 'ev_photo']]];
  const RELEV = CATS.reduce((a, k) => a.concat(k[2]), []).concat(['ev_watch', 'ev_vial']);
  const REBUT = {
    victoria: 'Victoria had a motive, but nothing ties her to the brandy, the study keys or the forged ledger. Look at who handled his papers and his drink.',
    daniel: 'Daniel lied about when the quarrel happened, but that was wounded pride, not murder. Nothing ties him to the brandy or the keys.',
    thomas: 'Thomas was caught in a lie, but his print is hours old, and the window was forced from inside. Think about who was already in the house.',
    cross: 'Dr. Cross prescribed the tablets and got the time wrong, but he was away from the table at 10:30, and someone else carried the brandy at 10:40.' };
  const TRUTH = [
    'Eleanor Hayes, the private secretary, had been siphoning money from the estate for two years: 240,000 pounds moved to a shell company, hidden behind forged approvals.',
    'Alexander found out. He photographed her with her bank contact and wrote a letter to his lawyer, meaning to confront her in the morning.',
    'At 10:40 she carried his nightly brandy to the study, laced with crushed tablets from his own heart prescription. He died around 11:20, and his watch stopped.',
    'She burned the letter, forced the window latch from inside, and locked the study with the original key, leaving a replica in the door. The real key and the vial, wrapped in her handkerchief, went into the basement.',
    'At midnight she told Dr. Cross she had heard Alexander alive, pushing the time of death to 12:30 when she could say she was in the library. At 12:40 she woke the doctor. He signed the report without testing her story.',
    'Thomas lied only about bringing firewood at six. Daniel lied about the hour of his row. Victoria and the doctor hid nothing that mattered.'];

  /* ---------- State ---------- */
  const cs = () => {
    const d = S.data; if (!d.case1 || typeof d.case1 !== 'object') d.case1 = { collected: [], decoded: false };
    const c = d.case1; if (!Array.isArray(c.collected)) c.collected = [];
    if (!c.iv || typeof c.iv !== 'object') c.iv = { asked: [], broken: [], notes: [], susp: {} }; if (!Array.isArray(c.iv.broken)) c.iv.broken = [];
    if (!c.bd || typeof c.bd !== 'object') c.bd = { links: [], found: [], note: '' }; if (!Array.isArray(c.bd.found)) c.bd.found = [];
    if (typeof c.secs !== 'number') c.secs = 0; if (typeof c.fails !== 'number') c.fails = 0; return c;
  };
  const got = id => cs().collected.includes(id);
  const solidN = () => SOL.filter(s => cs().bd.found.includes(s[0])).length;
  const ready = () => cs().collected.length >= 10 && solidN() >= 6 && !!cs().tlSolved;
  const fmt = s => Math.floor(s / 60) + ' min ' + String(Math.floor(s % 60)).padStart(2, '0') + ' s';
  const F = { culprit: null, motive: null, method: null, seq: null, ev: [] };
  let open = false, view = 'form', result = null;

  /* ---------- Evaluation ---------- */
  function evaluate() {
    const c = cs(), cul = SUS.find(s => s[0] === F.culprit)[0];
    if (cul !== 'eleanor') {
      c.fails++; S.write();
      return { kind: 'wrong', head: 'Incorrect accusation', lines: [REBUT[cul], 'Your progress is safe. Review the board and the timeline, and try again.'] };
    }
    const flaws = [];
    if (F.motive !== 'm2') flaws.push('Your stated motive does not fit the evidence.');
    if (F.method !== 'x1') flaws.push('Your stated method does not fit the evidence.');
    if (F.seq !== 'q1') flaws.push('Your sequence of events contradicts the timeline you reconstructed.');
    CATS.forEach(k => { if (!k[2].some(id => F.ev.includes(id))) flaws.push('You have not proven ' + k[1] + '.'); });
    if (flaws.length) {
      c.fails++; S.write();
      return { kind: 'weak', head: 'Correct suspect, but insufficient evidence', lines: ['Your suspect is right, but this accusation would not hold up in court.'].concat(flaws, ['Strengthen your case and try again.']) };
    }
    return { kind: 'solved' };
  }
  function finish() {
    const c = cs(), irr = F.ev.filter(id => !RELEV.includes(id)).length, n = c.collected.length, sol = solidN(), br = c.iv.broken.length;
    const bonus = Math.max(0, 175 - Math.floor(c.secs / 60) * 5);
    const score = Math.max(0, n * 30 + sol * 25 + br * 10 + (c.tlSolved ? 50 : 0) + bonus - c.fails * 60 - irr * 10);
    const rank = score >= 850 ? 'Chief Inspector' : score >= 650 ? 'Inspector' : score >= 450 ? 'Detective' : 'Constable';
    const first = !c.solved;
    c.solved = true; c.report = { score, rank, secs: c.secs, fails: c.fails, irr };
    if (first) {
      if (!Array.isArray(S.data.completed)) S.data.completed = [];
      if (!S.data.completed.includes('case001')) S.data.completed.push('case001');
      S.data.tokens = (S.data.tokens || 0) + 100; S.data.profile = S.data.profile || {}; S.data.profile.rank = rank; S.data.profile.solved = S.data.completed.length;
    }
    S.write(); chime(); view = 'report'; render();
  }

  /* ---------- UI ---------- */
  const css = document.createElement('style');
  css.textContent = '#ac-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.92)}#ac-ov.on{display:flex}' +
    '.acp{position:relative;width:min(900px,96vw);max-height:90vh;overflow:auto;background:linear-gradient(160deg,#1a1d26,#0f1219);border:1px solid rgba(201,162,75,.5);padding:26px 32px;color:var(--ink)}' +
    '.acp h2{font-family:var(--display);font-size:2rem;margin:0 0 6px;color:var(--paper)}.acp h3{font-family:var(--display);color:var(--gold);margin:16px 0 6px;font-size:1.2rem}' +
    '.acg{display:flex;flex-wrap:wrap;gap:8px}.acb{font-family:var(--body);font-size:.9rem;padding:8px 12px;max-width:100%;text-align:left;background:#14171f;color:var(--paper);border:1px solid rgba(201,162,75,.3);cursor:pointer}' +
    '.acb.on{background:rgba(201,162,75,.25);border-color:var(--gold)}.acb:hover{filter:brightness(1.25)}' +
    '.acr{margin:12px 0;padding:12px 14px;border-left:4px solid #a52a33;background:rgba(0,0,0,.35)}.acr.weak{border-color:var(--gold)}.acr h3{margin-top:0}.acr p{margin:4px 0}' +
    '.rp>*{opacity:0;transform:translateY(8px);animation:rpIn .9s forwards}@keyframes rpIn{to{opacity:1;transform:none}}' +
    '.rpstamp{display:inline-block;border:3px solid #2e8b57;color:#2e8b57;font-family:var(--display);font-size:1.8rem;font-weight:700;letter-spacing:.2em;padding:4px 16px;transform:rotate(-4deg);margin:6px 0 14px}' +
    '.rpstat{display:grid;grid-template-columns:1fr auto;gap:6px 24px;max-width:420px}.rpstat b{color:var(--gold)}.rpl{margin:3px 0;padding-left:14px;font-size:.92rem}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="ac-ov"><div class="acp" id="ac-main"></div></div>');
  const ab = document.createElement('button'); ab.className = 'btn'; ab.textContent = 'Final accusation (F)';
  $('lock').insertBefore(ab, $('lock-exit'));
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function chime() {
    const A = C.Audio; if (!A.ctx) return; const t = A.ctx.currentTime;
    [392, 523, 659, 784].forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.18;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.25, s + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.9);
      o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.95); });
  }
  function render() {
    const m = $('ac-main'); m.innerHTML = '';
    if (cs().solved && view === 'report') return reportView(m);
    if (!ready()) return lockedView(m);
    formView(m);
  }
  function addClose(row) { const b = el('button', 'btn', 'Close'); b.addEventListener('click', end); row.appendChild(b); }
  function lockedView(m) {
    const c = cs(), n = c.collected.length, sd = solidN();
    m.append(el('h2', '', 'Investigation incomplete'), el('p', '', 'You cannot accuse anyone yet. A weak case collapses in court. You still need:'));
    [['At least 10 pieces of evidence (' + n + '/10)', n >= 10], ['At least 6 solid deductions on the board (' + Math.min(sd, 6) + '/6)', sd >= 6], ['The timeline reconstructed', !!c.tlSolved]]
      .forEach(o => m.appendChild(el('p', '', (o[1] ? '[done]  ' : '[    ]  ') + o[0])));
    const row = el('div', 'row'); addClose(row); m.appendChild(row);
  }
  function group(m, title, items, key) {
    m.appendChild(el('h3', '', title)); const g = el('div', 'acg');
    items.forEach(it => { const b = el('button', 'acb' + (F[key] === it[0] ? ' on' : ''), it[1]);
      b.addEventListener('click', () => { F[key] = it[0]; render(); }); g.appendChild(b); });
    m.appendChild(g);
  }
  function formView(m) {
    m.append(el('h2', '', 'Final accusation'), el('p', '', 'Name the culprit and make your case. Every part of your accusation will be tested against the facts.'));
    if (result) { const r = el('div', 'acr' + (result.kind === 'weak' ? ' weak' : '')); r.appendChild(el('h3', '', result.head)); result.lines.forEach(l => r.appendChild(el('p', '', l))); m.appendChild(r); }
    group(m, 'Who did it?', SUS, 'culprit'); group(m, 'Motive', MOT, 'motive'); group(m, 'Method', MET, 'method'); group(m, 'Sequence of events', SEQ, 'seq');
    m.appendChild(el('h3', '', 'Supporting evidence (' + F.ev.length + ' selected)'));
    const g = el('div', 'acg'), mine = Object.keys(EVN).filter(got);
    mine.forEach(id => { const b = el('button', 'acb' + (F.ev.includes(id) ? ' on' : ''), EVN[id]);
      b.addEventListener('click', () => { F.ev = F.ev.includes(id) ? F.ev.filter(x => x !== id) : F.ev.concat(id); render(); }); g.appendChild(b); });
    m.appendChild(g);
    const row = el('div', 'row'), go = el('button', 'btn primary', 'Accuse'); go.disabled = !(F.culprit && F.motive && F.method && F.seq);
    go.addEventListener('click', () => { result = evaluate(); if (result.kind === 'solved') finish(); else { chime2(); render(); $('ac-main').scrollTop = 0; } });
    row.appendChild(go); addClose(row); m.appendChild(row);
  }
  function chime2() {
    const A = C.Audio; if (!A.ctx) return; const t = A.ctx.currentTime, o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.5);
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); o.connect(g); g.connect(A.sfx); o.start(t); o.stop(t + 0.6);
  }
  function reportView(m) {
    const c = cs(), r = c.report || { score: 0, rank: 'Constable', secs: c.secs, fails: 0, irr: 0 }, rp = el('div', 'rp'), parts = [];
    const add = e => { parts.push(e); rp.appendChild(e); };
    add(el('div', 'rpstamp', 'CASE CLOSED')); add(el('h2', '', 'Case 001: The Midnight Manor'));
    add(el('p', '', 'Outcome: Case solved correctly. Eleanor Hayes is under arrest for the murder of Alexander Blackwood.'));
    const t = el('div'); t.appendChild(el('h3', '', 'What really happened')); TRUTH.forEach(x => t.appendChild(el('p', '', x))); add(t);
    const st = el('div', 'rpstat'); [['Investigation score', r.score + ' / 1000'], ['Detective rank', r.rank], ['Completion time', fmt(r.secs)],
      ['Evidence discovered', c.collected.length + ' / 12'], ['Contradictions exposed', c.iv.broken.length + ' / 14'], ['Failed accusations', String(r.fails)],
      ['Case Tokens', String(S.data.tokens || 0)]].forEach(p => { st.appendChild(el('span', '', p[0])); st.appendChild(el('b', '', p[1])); });
    add(el('h3', '', 'Case report')); add(st);
    const dd = el('div'); dd.appendChild(el('h3', '', 'Correct deductions (' + solidN() + '/' + SOL.length + ')'));
    SOL.filter(s => c.bd.found.includes(s[0])).forEach(s => dd.appendChild(el('div', 'rpl', s[1]))); if (!solidN()) dd.appendChild(el('div', 'rpl', 'None recorded.')); add(dd);
    const miss = Object.keys(EVN).filter(id => !got(id)), mm = el('div'); mm.appendChild(el('h3', '', 'Missed evidence'));
    if (miss.length) miss.forEach(id => mm.appendChild(el('div', 'rpl', EVN[id]))); else mm.appendChild(el('div', 'rpl', 'None. You found everything.'));
    const missD = SOL.length - solidN(); if (missD) mm.appendChild(el('div', 'rpl', missD + ' deduction(s) still unmade on the board.')); add(mm);
    add(el('p', '', 'Case 002 and the deeper files are not playable yet, but your progress and rank are saved.'));
    const row = el('div', 'row'), k = el('button', 'btn', 'Keep exploring'), q = el('button', 'btn primary', 'Return to menu');
    k.addEventListener('click', end); q.addEventListener('click', () => { open = false; $('ac-ov').classList.remove('on'); Game.stop(); });
    row.append(k, q); add(row); m.appendChild(rp);
    parts.forEach((p, i) => { p.style.animationDelay = (i * 0.45) + 's'; });
  }

  function begin() {
    if (open) return; open = true; Game.state = 'examine'; result = null; view = cs().solved ? 'report' : 'form';
    if (document.pointerLockElement) document.exitPointerLock();
    $('lock').classList.remove('on'); $('ac-ov').classList.add('on'); render(); $('ac-main').scrollTop = 0;
  }
  function end() {
    open = false; $('ac-ov').classList.remove('on'); Game.state = 'free';
    $('lock-title').textContent = 'Resume'; $('lock').classList.add('on');
  }
  ab.addEventListener('click', begin);
  window.addEventListener('keydown', e => {
    if (open) { if (e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); end(); } return; }
    if (e.code === 'KeyF' && Game.active && Game.state === 'free' && document.pointerLockElement === cv) begin();
  }, true);

  /* Count active play time for the case report */
  const prev = Game.update;
  Game.update = function (dt, t) {
    prev.call(this, dt, t);
    if (this.state === 'free' || this.state === 'examine') { const c = cs(); if (!c.solved) c.secs += dt; }
  };
  setInterval(() => { if (Game.active) S.write(); }, 15000);
})();