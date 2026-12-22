/* CASEZERO PHASE 6: journal, evidence board, timeline, objectives */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 6: Phases 2-5 must load first.'); return; }
  const { Game } = C.P2, S = C.Save, $ = id => document.getElementById(id), cv = C.World.renderer.domElement;

  /* ---------- Case data ---------- */
  const EVI = {
    ev_footprint: ['Muddy Footprint', 'Hallway', 'A dry boot print with greenhouse mud. Left hours before the death.'],
    ev_watch: ['Broken Wristwatch', 'Study', "Alexander's watch, stopped at 11:20."],
    ev_letter: ['Torn Letter', 'Study', 'A half-burned letter: the accounts do not add up, and he would confront someone.'],
    ev_glass: ['Brandy Glass', 'Study', 'Wiped outside, bitter residue inside.'],
    ev_latch: ['Damaged Window Latch', 'Study', 'Forced from the inside, with filings on the inner sill.'],
    ev_prescription: ['Heart Medication Bottle', "Victim's Bedroom", 'A month of tablets, nearly gone after one day.'],
    ev_photo: ['Hidden Photograph', "Victim's Bedroom", 'Eleanor with a bank contact. "Who is he? Ask her."'],
    ev_seating: ['Dinner Seating Note', 'Dining Room', 'Evening schedule: quarrel 10:15, doctor leaves 10:30, brandy to the study 10:40.'],
    ev_ledger: ['Financial Ledger', 'Library', '240,000 pounds diverted with forged approvals.'],
    ev_code: ['Coded Note', 'Library', 'A cipher that led to the basement.'],
    ev_key: ['Original Study Key', 'Basement', 'The real key. The one in the study door was a replica.'],
    ev_vial: ['Concealed Vial', 'Basement', 'A vial with tablet dust, wrapped in a monogrammed handkerchief (E.H.).']
  };
  const SUSP = [
    ['victoria', 'Victoria Blackwood', "The victim's wife", 'Elegant and composed. Married twelve years.', 'Stands to inherit the estate.', 'Says she went to her room after the quarrel.'],
    ['daniel', 'Daniel Blackwood', "The victim's son", 'Charming and permanently short of money.', 'Debts, and a bitter row that night.', 'Says he sulked alone in the east hall.'],
    ['eleanor', 'Eleanor Hayes', 'Private secretary', 'Eight years in service. Runs his papers and accounts.', 'Knows his confidential documents and finances.', 'Says she was in the library until midnight.'],
    ['thomas', 'Thomas Reed', 'Groundskeeper', 'Thirty years on the estate. Gruff and private.', 'Was reprimanded over missing tools.', 'Says he never left the greenhouse.'],
    ['cross', 'Dr. Samuel Cross', 'Family doctor', 'Twenty years as the family physician.', 'Prescribed the medication and signed the report.', 'Says he was at dinner, then examined the body at 12:45.']
  ];
  const DED = [
    { id: 'd_watch_cross', a: 'ev_watch', b: 's_cross', t: 'solid', title: 'The medical report is wrong', text: "The watch stopped at 11:20, an hour before the 12:30 time of death in Dr. Cross's report." },
    { id: 'd_watch_eleanor', a: 'ev_watch', b: 's_eleanor', t: 'solid', title: "Eleanor's false midnight", text: 'Eleanor told Dr. Cross she heard Alexander alive at midnight. The watch says he was already dead, so her claim fixed the wrong time.' },
    { id: 'd_foot_thomas', a: 'ev_footprint', b: 's_thomas', t: 'solid', title: 'Thomas was inside, but earlier', text: 'The print is old and dry. Thomas lied about entering, but it was around six, long before the death.' },
    { id: 'd_latch_key', a: 'ev_latch', b: 'ev_key', t: 'solid', title: 'A staged locked room', text: 'The window was forced from inside and a replica key was left in the door. Nobody broke in: someone already in the house faked it.' },
    { id: 'd_seat_glass', a: 'ev_seating', b: 'ev_glass', t: 'solid', title: 'Brandy at 10:40', text: 'The brandy reached the study at 10:40. Whoever carried it had the chance to tamper with it.' },
    { id: 'd_seat_eleanor', a: 'ev_seating', b: 's_eleanor', t: 'solid', title: 'Eleanor delivered the brandy', text: 'Eleanor carried the brandy at 10:40, though she said she had not been in the study since the afternoon.' },
    { id: 'd_presc_glass', a: 'ev_prescription', b: 'ev_glass', t: 'solid', title: 'The poison source', text: 'Crushed heart tablets match the residue in the glass. This was poisoning, not a natural death.' },
    { id: 'd_ledger_letter', a: 'ev_ledger', b: 'ev_letter', t: 'solid', title: 'The motive: fraud', text: 'Alexander found the forged accounts and meant to confront the culprit. Someone burned the letter that named them.' },
    { id: 'd_ledger_eleanor', a: 'ev_ledger', b: 's_eleanor', t: 'solid', title: 'The forger handled his papers', text: 'Eleanor prepared every document the forged signatures appear on.' },
    { id: 'd_photo_eleanor', a: 'ev_photo', b: 's_eleanor', t: 'solid', title: 'A secret bank contact', text: 'Alexander photographed Eleanor with a bank contact and wrote "Ask her" on the back.' },
    { id: 'd_key_eleanor', a: 'ev_key', b: 's_eleanor', t: 'solid', title: 'Access to the study keys', text: 'Eleanor keeps the household keys, so she could have made the replica and locked the study from outside.' },
    { id: 'w_vial_eleanor', a: 'ev_vial', b: 's_eleanor', t: 'weak', title: 'A weak link', text: 'Her handkerchief wraps the vial, but a handkerchief can be taken by anyone. This needs other evidence behind it.' },
    { id: 'h_presc_cross', a: 'ev_prescription', b: 's_cross', t: 'herring', title: 'A red herring', text: 'Cross prescribed the tablets, which looks suspicious. But prescribing them says nothing about who crushed them.' }
  ];
  const QS = [
    ['Which suspect had access to the study keys?', 'd_key_eleanor'], ['Whose alibi conflicts with the timeline?', 'd_seat_eleanor'],
    ['Which clue contradicts the medical report?', 'd_watch_cross'], ['How was the locked room staged?', 'd_latch_key'],
    ['How was Alexander killed?', 'd_presc_glass'], ['Why was he killed?', 'd_ledger_letter'], ["Was Thomas Reed's story true?", 'd_foot_thomas']
  ];

  /* ---------- State ---------- */
  const c1 = () => {
    const d = S.data; if (!d.case1 || typeof d.case1 !== 'object') d.case1 = { collected: [], decoded: false };
    const c = d.case1; if (!Array.isArray(c.collected)) c.collected = [];
    if (!c.iv || typeof c.iv !== 'object') c.iv = { asked: [], broken: [], notes: [], susp: {} };
    ['asked', 'broken', 'notes'].forEach(k => { if (!Array.isArray(c.iv[k])) c.iv[k] = []; }); if (!c.iv.susp) c.iv.susp = {};
    if (!c.bd || typeof c.bd !== 'object') c.bd = { links: [], found: [], note: '' };
    if (!Array.isArray(c.bd.links)) c.bd.links = []; if (!Array.isArray(c.bd.found)) c.bd.found = []; if (typeof c.bd.note !== 'string') c.bd.note = '';
    if (!Array.isArray(c.tl)) c.tl = []; return c;
  };
  const got = id => c1().collected.includes(id);
  const asked = k => c1().iv.asked.includes(k), broke = k => c1().iv.broken.includes(k);
  const pair = (a, b) => [a, b].sort().join('|');
  const nm = id => id.startsWith('s_') ? SUSP.find(s => 's_' + s[0] === id)[1] : EVI[id][0];
  const solid = () => DED.filter(d => d.t === 'solid' && c1().bd.found.includes(d.id)).length;
  const interviewed = () => SUSP.filter(s => c1().iv.asked.concat(c1().iv.broken).some(k => k.startsWith(s[0] + ':'))).length;

  /* ---------- Timeline ---------- */
  const EVENTS = [
    { id: 'e1', r: 1, t: 'Thomas carries firewood into the study and leaves by the side door.', ok: () => broke('thomas:k1'), why: 'it happened at about six, before dinner' },
    { id: 'e2', r: 2, t: 'Victoria and Daniel quarrel in the east hall.', ok: () => got('ev_seating'), why: 'the seating note puts it at a quarter past ten' },
    { id: 'e3', r: 3, t: 'Dr. Cross leaves the dinner table for a telephone call.', ok: () => got('ev_seating'), why: 'the note puts it at half past ten' },
    { id: 'e4', r: 4, t: 'Eleanor delivers the brandy to the study.', ok: () => got('ev_seating'), why: 'the note puts it at twenty to eleven' },
    { id: 'e5', r: 5, t: 'Thomas sees the study window lit, curtained and shut.', ok: () => asked('thomas:t2'), why: 'Thomas saw it just after ten past eleven' },
    { id: 'e6', r: 6, t: "Alexander's watch stops: the real moment of death.", ok: () => got('ev_watch'), why: 'the watch stopped at 11:20' },
    { id: 'e7', r: 7, t: 'Eleanor tells Dr. Cross she heard Alexander alive at midnight.', ok: () => broke('cross:k1'), why: 'she claimed it at midnight, after he was already dead' },
    { id: 'e8', r: 8, t: 'The official time of death is recorded as 12:30.', ok: () => asked('cross:t1'), why: 'it is the later time written in the report' },
    { id: 'e9', r: 9, t: 'Eleanor wakes Dr. Cross and he examines the body.', ok: () => asked('cross:t2'), why: 'she called him at twelve forty' }
  ];
  const SCR = ['e7', 'e3', 'e9', 'e1', 'e5', 'e8', 'e2', 'e6', 'e4'];
  let tlMsg = '';
  function syncTl() {
    const c = c1(), un = EVENTS.filter(e => e.ok()).map(e => e.id);
    c.tl = c.tl.filter(id => un.includes(id));
    SCR.forEach(id => { if (un.includes(id) && !c.tl.includes(id)) c.tl.push(id); });
    return un.length;
  }
  function checkTl() {
    const c = c1(), n = syncTl(), ev = id => EVENTS.find(e => e.id === id);
    if (n < 4) { tlMsg = 'You do not know enough yet. Collect more evidence and question the suspects.'; return; }
    for (let i = 0; i < c.tl.length - 1; i++) {
      const a = ev(c.tl[i]), b = ev(c.tl[i + 1]);
      if (a.r > b.r) { tlMsg = 'Reconsider: "' + b.t + '" belongs before "' + a.t + '", because ' + b.why + '.'; return; }
    }
    if (n < 7) { tlMsg = 'So far the order holds. More events will appear as you uncover more.'; return; }
    tlMsg = 'The reconstruction is consistent. The official time of death was wrong, and the real death came an hour earlier.';
    if (!c.tlSolved) { c.tlSolved = true; S.data.tokens = (S.data.tokens || 0) + 30; tlMsg += ' +30 Case Tokens.'; chime(); }
    S.write();
  }

  /* ---------- Objectives and hints ---------- */
  function objectives() {
    const c = c1(), n = c.collected.length, study = ['ev_watch', 'ev_letter', 'ev_glass', 'ev_latch'].some(got);
    const ready = n >= 10 && solid() >= 6 && !!c.tlSolved; c.ready = ready;
    return [
      ['Enter the mansion', !!c.entered], ['Examine the study', study], ['Find at least three clues (' + Math.min(n, 3) + '/3)', n >= 3],
      ['Open the basement', !!c.decoded], ['Interview all five people (' + interviewed() + '/5)', interviewed() >= 5],
      ['Find every piece of evidence (' + n + '/12)', n >= 12], ['Make six solid deductions on the board (' + Math.min(solid(), 6) + '/6)', solid() >= 6],
      ['Resolve the timeline contradiction', !!c.tlSolved],
      ['Determine the culprit: final accusation' + (ready ? ' (ready, arrives in Phase 7)' : ' (needs 10 clues, 6 deductions, timeline)'), false]
    ];
  }
  function hint() {
    const c = c1(), n = c.collected.length;
    if (n < 3) return 'Search the hallway and the study first. Golden diamonds mark things worth examining.';
    if (!c.decoded) return 'Some doors are locked. Somewhere among the books a message is hidden. Alexander began all his letters with the same word.';
    if (interviewed() < 5) return 'Talk to everyone. Present evidence to anyone whose story it might contradict.';
    if (n < 12) return 'Not everything has been found. Check each room again, including the basement.';
    if (solid() < 6) return 'Open the Board. Connect clues that support or contradict each other. Think about who could reach the study with the brandy and the keys.';
    if (!c.tlSolved) return 'Compare the time on the wristwatch with the official time of death. Who gave Dr. Cross his time?';
    return 'You have what you need. Motive, method and opportunity should all point to the same person.';
  }

  /* ---------- UI ---------- */
  const css = document.createElement('style');
  css.textContent = '#jn-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.9)}#jn-ov.on{display:flex}' +
    '.jnp{width:min(1080px,96vw);height:min(88vh,740px);display:flex;background:linear-gradient(160deg,#1a1d26,#0f1219);border:1px solid rgba(201,162,75,.45);color:var(--ink)}' +
    '#jn-tabs{width:170px;border-right:1px solid rgba(201,162,75,.25);padding:10px;display:flex;flex-direction:column;gap:6px}' +
    '#jn-tabs .btn{font-size:1rem;padding:8px 10px}#jn-tabs .btn.on{background:rgba(201,162,75,.2);border-color:var(--gold)}' +
    '#jn-main{flex:1;overflow:auto;padding:18px 24px}#jn-main h2{font-family:var(--display);font-size:1.8rem;margin:0 0 10px;color:var(--paper)}' +
    '#jn-main h3{font-family:var(--display);color:var(--gold);margin:14px 0 4px}#jn-main p{margin:4px 0}.jni{padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.3);border-left:3px solid var(--gold)}' +
    '.jni b{color:var(--paper)}.jno{margin:6px 0}.jno.d{color:var(--gold)}.jnh{color:var(--gold);font-style:italic;margin-top:8px}' +
    '#bd-wrap{position:relative;padding:6px 0}#bd-wrap svg{position:absolute;left:0;top:0;pointer-events:none;z-index:0}' +
    '.bdr{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0;position:relative;z-index:1}.bdc{font-family:var(--body);font-size:.85rem;padding:10px;min-width:130px;max-width:170px;background:#2a2418;color:var(--paper);border:1px solid rgba(201,162,75,.4);cursor:pointer;transform:rotate(-1deg)}' +
    '.bdc.sus{background:#1e2330;border-color:#6a7aa8}.bdc.on{outline:2px solid var(--gold);background:#4a3a18}.bdc:hover{filter:brightness(1.2)}' +
    '#bd-msg{min-height:44px;color:var(--gold);margin:8px 0}#bd-note{width:100%;height:80px;background:#14171f;color:var(--paper);border:1px solid rgba(201,162,75,.4);padding:8px;font-family:var(--body)}' +
    '.tlr{display:flex;gap:8px;align-items:center;margin:6px 0;padding:8px;background:rgba(0,0,0,.3);border-left:3px solid var(--gold)}.tlr span{flex:1}.tlr .btn{padding:4px 10px;font-size:1rem}' +
    '#jn-count{position:absolute;bottom:72px;left:28px;max-width:70vw;color:var(--paper);text-shadow:0 2px 8px #000}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="jn-ov"><div class="jnp"><div id="jn-tabs"></div><div id="jn-main"></div></div></div>');
  const jb = document.createElement('button'); jb.className = 'btn'; jb.textContent = 'Case Journal (J)';
  $('lock').insertBefore(jb, $('lock-exit'));

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const TABS = ['Briefing', 'Objectives', 'Evidence', 'Suspects', 'Interviews', 'Board', 'Timeline', 'Questions'];
  let tab = 'Objectives', sel = [], bdMsg = 'Select two cards, then press Connect.', hintTxt = '', open = false;

  function chime() {
    const A = C.Audio; if (!A.ctx) return; const t = A.ctx.currentTime;
    [523, 784].forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.12;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4);
      o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.45); });
  }

  function render() {
    const tb = $('jn-tabs'); tb.innerHTML = '';
    TABS.forEach(t => { const b = el('button', 'btn' + (t === tab ? ' on' : ''), t); b.addEventListener('click', () => { tab = t; render(); }); tb.appendChild(b); });
    const m = $('jn-main'); m.innerHTML = '';
    ({ Briefing: pBrief, Objectives: pObj, Evidence: pEv, Suspects: pSus, Interviews: pInt, Board: pBoard, Timeline: pTl, Questions: pQ })[tab](m);
    count();
  }
  function pBrief(m) {
    m.append(el('h2', '', 'Case 001: The Midnight Manor'),
      el('p', '', 'Alexander Blackwood, a wealthy businessman, was found dead in his study during a storm. The mansion was locked from the inside. Five people were present that night, and the initial medical report named a natural death.'),
      el('p', '', 'The local police are not convinced. Find the truth: how he died, who was responsible, and how the locked room was staged.'),
      el('h3', '', 'Those present'));
    SUSP.forEach(s => m.appendChild(el('p', '', s[1] + ', ' + s[2].toLowerCase())));
  }
  function pObj(m) {
    m.appendChild(el('h2', '', 'Current objectives'));
    objectives().forEach(o => m.appendChild(el('div', 'jno' + (o[1] ? ' d' : ''), (o[1] ? '[done]  ' : '[    ]  ') + o[0])));
    const b = el('button', 'btn', 'Give me a hint'); b.style.marginTop = '14px';
    b.addEventListener('click', () => { hintTxt = hint(); render(); }); m.appendChild(b);
    if (hintTxt) m.appendChild(el('div', 'jnh', hintTxt));
  }
  function pEv(m) {
    m.appendChild(el('h2', '', 'Evidence collected'));
    const ids = Object.keys(EVI).filter(got);
    if (!ids.length) m.appendChild(el('p', '', 'Nothing collected yet.'));
    ids.forEach(id => { const d = el('div', 'jni'); d.append(el('b', '', EVI[id][0]), el('div', '', 'Found in: ' + EVI[id][1]), el('div', '', EVI[id][2])); m.appendChild(d); });
    m.appendChild(el('p', '', Object.keys(EVI).length - ids.length + ' still undiscovered.'));
  }
  function pSus(m) {
    m.appendChild(el('h2', '', 'Suspect profiles'));
    SUSP.forEach(s => { const d = el('div', 'jni'); d.append(el('b', '', s[1] + ' (' + s[2] + ')'), el('div', '', s[3]), el('div', '', 'Motive: ' + s[4]), el('div', '', 'Alibi: ' + s[5])); m.appendChild(d); });
  }
  function pInt(m) {
    const v = c1().iv; m.appendChild(el('h2', '', 'Interview notes'));
    m.appendChild(el('p', '', 'Interviews ' + interviewed() + '/5. Contradictions found: ' + v.broken.length + '.'));
    if (!v.notes.length) m.appendChild(el('p', '', 'Nothing recorded yet. Press N in the game to interview suspects.'));
    v.notes.forEach(n => m.appendChild(el('div', 'jni', n)));
  }
  function pQ(m) {
    m.appendChild(el('h2', '', 'Questions'));
    QS.forEach(q => { const f = c1().bd.found.includes(q[1]), d = DED.find(x => x.id === q[1]);
      const x = el('div', 'jni'); x.append(el('b', '', (f ? '[answered]  ' : '[open]  ') + q[0]));
      if (f) x.appendChild(el('div', '', d.text)); m.appendChild(x); });
  }
  function pTl(m) {
    const n = syncTl(), ev = id => EVENTS.find(e => e.id === id), c = c1();
    m.append(el('h2', '', 'Timeline reconstruction'), el('p', '', 'Put the events of the night in order, earliest at the top. Events appear as you find the evidence and statements behind them (' + n + '/9 known).'));
    c.tl.forEach((id, i) => {
      const r = el('div', 'tlr'); r.appendChild(el('span', '', (i + 1) + '.  ' + ev(id).t));
      const up = el('button', 'btn', 'Up'), dn = el('button', 'btn', 'Down'); up.disabled = i === 0; dn.disabled = i === c.tl.length - 1;
      const mv = d => () => { const j = i + d; [c.tl[i], c.tl[j]] = [c.tl[j], c.tl[i]]; tlMsg = ''; S.write(); render(); };
      up.addEventListener('click', mv(-1)); dn.addEventListener('click', mv(1)); r.append(up, dn); m.appendChild(r);
    });
    const b = el('button', 'btn primary', 'Check my timeline'); b.style.marginTop = '12px'; b.addEventListener('click', () => { checkTl(); render(); });
    m.appendChild(b); if (c.tlSolved) m.appendChild(el('p', 'jnh', 'Timeline solved.')); if (tlMsg) m.appendChild(el('div', 'jnh', tlMsg));
  }
  function pBoard(m) {
    const bd = c1().bd, ids = SUSP.map(s => 's_' + s[0]).concat(Object.keys(EVI).filter(got));
    m.appendChild(el('h2', '', 'Evidence board'));
    const wrap = el('div'); wrap.id = 'bd-wrap';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wrap.appendChild(svg);
    const r1 = el('div', 'bdr'), r2 = el('div', 'bdr');
    ids.forEach(id => {
      const b = el('button', 'bdc' + (id.startsWith('s_') ? ' sus' : '') + (sel.includes(id) ? ' on' : ''), nm(id)); b.dataset.id = id;
      b.addEventListener('click', () => { sel = sel.includes(id) ? sel.filter(x => x !== id) : sel.concat(id).slice(-2); render(); });
      (id.startsWith('s_') ? r1 : r2).appendChild(b);
    });
    wrap.append(r1, r2); m.appendChild(wrap);
    const row = el('div', 'row'); row.style.marginTop = '4px';
    const cb = el('button', 'btn primary', 'Connect selected'); cb.disabled = sel.length !== 2;
    cb.addEventListener('click', connect); const xb = el('button', 'btn', 'Clear selection'); xb.addEventListener('click', () => { sel = []; render(); });
    row.append(cb, xb); m.appendChild(row);
    m.appendChild(el('div', '', bdMsg)).id = 'bd-msg';
    m.appendChild(el('h3', '', 'Deductions (' + solid() + ' of ' + DED.filter(d => d.t === 'solid').length + ')'));
    DED.filter(d => bd.found.includes(d.id)).forEach(d => { const x = el('div', 'jni'); x.append(el('b', '', d.title), el('div', '', d.text)); m.appendChild(x); });
    m.appendChild(el('h3', '', 'My notes'));
    const ta = el('textarea'); ta.id = 'bd-note'; ta.value = bd.note; ta.placeholder = 'Write your own theories here...';
    ta.addEventListener('input', () => { bd.note = ta.value.slice(0, 1500); S.write(); }); m.appendChild(ta);
    requestAnimationFrame(() => {
      svg.setAttribute('width', wrap.scrollWidth); svg.setAttribute('height', wrap.scrollHeight);
      const wr = wrap.getBoundingClientRect();
      bd.links.forEach(k => {
        const [a, b] = k.split('|'), ea = wrap.querySelector('[data-id="' + a + '"]'), eb = wrap.querySelector('[data-id="' + b + '"]'); if (!ea || !eb) return;
        const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect(), d = DED.find(x => pair(x.a, x.b) === k);
        const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', ra.left + ra.width / 2 - wr.left); ln.setAttribute('y1', ra.top + ra.height / 2 - wr.top);
        ln.setAttribute('x2', rb.left + rb.width / 2 - wr.left); ln.setAttribute('y2', rb.top + rb.height / 2 - wr.top);
        ln.setAttribute('stroke', d && d.t === 'solid' ? '#c0303a' : '#7a7a7a'); ln.setAttribute('stroke-width', '2.5');
        if (!d || d.t !== 'solid') ln.setAttribute('stroke-dasharray', '6 5'); svg.appendChild(ln);
      });
    });
  }
  function connect() {
    if (sel.length !== 2) return; const bd = c1().bd, key = pair(sel[0], sel[1]), d = DED.find(x => pair(x.a, x.b) === key);
    if (bd.links.includes(key)) bdMsg = 'You have already made this connection.';
    else if (!d) bdMsg = 'No meaningful connection. These two do not support or contradict each other.';
    else {
      bd.links.push(key);
      if (d.t === 'solid') { if (!bd.found.includes(d.id)) { bd.found.push(d.id); S.data.tokens = (S.data.tokens || 0) + 10; }
        bdMsg = 'Deduction: ' + d.title + '. ' + d.text + ' +10 Case Tokens.'; chime(); }
      else bdMsg = d.title + ': ' + d.text;
    }
    sel = []; S.write(); render();
  }

  function count() {
    const o = objectives(), done = o.filter(x => x[1]).length;
    $('jn-count').textContent = 'Objectives ' + done + '/' + (o.length - 1) + '  |  Deductions ' + solid() + '  |  J = journal';
  }
  $('hud').insertAdjacentHTML('beforeend', '<div id="jn-count"></div>');
  function begin() {
    if (open) return; open = true; Game.state = 'examine'; sel = []; hintTxt = ''; tlMsg = '';
    if (document.pointerLockElement) document.exitPointerLock();
    $('lock').classList.remove('on'); $('jn-ov').classList.add('on'); render();
  }
  function end() {
    open = false; $('jn-ov').classList.remove('on'); Game.state = 'free';
    $('lock-title').textContent = 'Resume'; $('lock').classList.add('on'); count();
  }
  jb.addEventListener('click', begin);
  window.addEventListener('keydown', e => {
    const typing = e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT');
    if (open) {
      if (e.code === 'Escape' || (e.code === 'KeyJ' && !typing)) { e.stopImmediatePropagation(); e.preventDefault(); end(); }
      return;
    }
    if (e.code === 'KeyJ' && Game.active && Game.state === 'free' && document.pointerLockElement === cv) begin();
  }, true);

  /* Mark "entered mansion" and keep the HUD counter fresh */
  const prev = Game.update; let tick = 0;
  Game.update = function (dt, t) {
    prev.call(this, dt, t);
    if (this.state === 'free') {
      if (!c1().entered) { c1().entered = true; S.write(); }
      tick -= dt; if (tick <= 0) { tick = 1; if (!open) count(); }
    }
  };
  count();
})();