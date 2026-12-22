/* CASEZERO PHASE 5: suspects, interrogation, contradictions */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 5: Phases 2-4 must load first.'); return; }
  const { Game } = C.P2, S = C.Save, $ = id => document.getElementById(id), cv = C.World.renderer.domElement;
  const EVN = { ev_footprint: 'Muddy Footprint', ev_watch: 'Broken Wristwatch', ev_letter: 'Torn Letter', ev_glass: 'Brandy Glass',
    ev_latch: 'Damaged Window Latch', ev_prescription: 'Heart Medication Bottle', ev_photo: 'Hidden Photograph', ev_seating: 'Dinner Seating Note',
    ev_ledger: 'Financial Ledger', ev_code: 'Coded Note', ev_key: 'Original Study Key', ev_vial: 'Concealed Vial' };

  /* ---------- Suspect data ---------- */
  const SUS = [
    { id: 'victoria', name: 'Victoria Blackwood', role: "The victim's wife", hue: 350, skin: '#d9b9a0', hair: '#2a1a14', look: 'long', base: 2,
      bio: 'Married Alexander twelve years ago. Elegant, composed, and the main beneficiary of his will.',
      motive: 'Stands to inherit the estate.', alibi: 'Says she went to her room after the quarrel and stayed there.',
      claims: [{ id: 'c1', text: 'I went to my room at half past ten and did not come out until the household woke.' },
        { id: 'c2', text: 'I know nothing about the estate accounts. Alexander never let me near his money.' }],
      topics: [
        { id: 't1', q: 'How was your marriage?', a: 'Civil, in the way old marriages are. We were not close lately, but I did not wish him harm.', note: 'Victoria and Alexander had grown distant.' },
        { id: 't2', q: 'What was the quarrel about?', a: 'Daniel wanted to ask his father for money. I told him tonight was the wrong night. We argued in the east hall at a quarter past ten, then I went upstairs.', note: 'Victoria and Daniel quarrelled in the east hall, then she says she went upstairs.' },
        { id: 't3', q: 'Who handled Alexander\'s paperwork?', req: 'ev_ledger', a: 'Eleanor. Every cheque and letter. She even steadied his hand when he signed, near the end.', note: 'Eleanor handled all of Alexander\'s paperwork and sometimes "steadied" his signature.' }],
      contra: [{ id: 'k1', claim: 'c2', all: ['ev_ledger'], sus: { victoria: -1, eleanor: 1 },
        say: 'You found that... Alexander told me last week the accounts had been tampered with. He said he would deal with it once he knew who. I did not take it seriously. I should have.',
        note: 'Alexander told Victoria days before his death that someone had tampered with the accounts.' }] },
    { id: 'daniel', name: 'Daniel Blackwood', role: "The victim's son", hue: 210, skin: '#d2ad92', hair: '#4a3020', look: 'short', base: 3,
      bio: 'Thirty-one, charming, and permanently short of money. Quarrelled openly with his father at dinner.',
      motive: 'Heavy debts, and a bitter argument that night.', alibi: 'Says he cooled off alone in the east hall.',
      claims: [{ id: 'c1', text: 'We argued right before midnight, then I stormed off and sulked alone in the east hall.' },
        { id: 'c2', text: 'I was nowhere near the study tonight.' }],
      topics: [
        { id: 't1', q: 'What was the argument about?', a: 'Money. Always money. Father refused to cover my debts and called me a disappointment. I said things I regret.', note: 'Daniel was refused a loan by Alexander.' },
        { id: 't2', q: 'Did you see anyone near the study?', a: 'Eleanor, carrying the brandy tray down that corridor at about twenty to eleven. She does it every night, so I did not think twice.', note: 'Daniel saw Eleanor carry the brandy tray towards the study at about 10:40.' },
        { id: 't3', q: 'Did you see anyone else in the house?', req: 'ev_footprint', a: 'Thomas, around six, with firewood. He left by the side door. Nothing strange.', note: 'Daniel saw Thomas bring firewood into the house around six.' }],
      contra: [{ id: 'k1', claim: 'c1', all: ['ev_seating'], sus: { daniel: 1 },
        say: 'Fine. The row was at a quarter past ten, not midnight. I exaggerated so it would sound like I had been calm for hours. After that I drank alone. I have no witness, and I am not proud of it.',
        note: 'The quarrel was at 10:15, not near midnight. Daniel was alone afterwards but nothing yet links him to the death.' }] },
    { id: 'eleanor', name: 'Eleanor Hayes', role: 'Private secretary', hue: 150, skin: '#dcc0a6', hair: '#6a4a2a', look: 'bun', base: 2,
      bio: 'Eight years in service. Runs the household papers, appointments and accounts. Quiet, precise, indispensable.',
      motive: 'Knows his confidential documents and finances better than anyone.', alibi: 'Says she was cataloguing in the library until midnight.',
      claims: [{ id: 'c1', text: 'I was in the library until midnight and have not been in the study since the afternoon.' },
        { id: 'c2', text: 'I have no special access to the household keys.' },
        { id: 'c3', text: 'I only prepare Mr. Blackwood\'s papers. Every signature on them is his.' },
        { id: 'c4', text: 'I have nothing to hide, and nothing of mine has ever been found where it should not be.' }],
      topics: [
        { id: 't1', q: 'What is your role here?', a: 'Private secretary for eight years. Correspondence, accounts, appointments. Mr. Blackwood trusted me with all of it.', note: 'Eleanor manages Alexander\'s correspondence, accounts and appointments.' },
        { id: 't2', q: 'Who carried the brandy tonight?', req: 'ev_seating', a: 'I always do, at twenty to eleven. He liked it set on the study desk. Nothing unusual about it.', note: 'Eleanor says she delivered the brandy to the study at 10:40.' },
        { id: 't3', q: 'About the estate ledger...', req: 'ev_ledger', a: 'I prepare the documents. He signed them. If there are irregularities, he should have noticed.', note: 'Eleanor deflects responsibility for the ledger onto Alexander.' }],
      contra: [
        { id: 'k1', claim: 'c1', all: ['ev_seating'], sus: { eleanor: 2 },
          say: 'You are splitting hairs. Setting down a tray is not being "in the study". But yes, I was there at twenty to eleven.',
          note: 'Eleanor admits entering the study at 10:40 with the brandy, which contradicts "not in the study since the afternoon".' },
        { id: 'k2', claim: 'c2', all: ['ev_key'], sus: { eleanor: 2 },
          say: 'The household keys sit in my desk, as you would expect of a secretary. But the cabinet is not locked. Anyone could have borrowed that one.',
          note: 'Eleanor keeps the household keys in her desk, so she had access to the study key.' },
        { id: 'k3', claim: 'c3', all: ['ev_ledger'], sus: { eleanor: 2 },
          say: 'Signatures change when a man is ill. If you accuse me of forgery, you had better prove it.',
          note: 'The ledger approvals are forged, and Eleanor prepared every one of them.' },
        { id: 'k4', claim: 'c3', all: ['ev_photo'], sus: { eleanor: 1 },
          say: 'A bank officer I met at Mr. Blackwood\'s own request. He never mentioned it afterwards, that is all.',
          note: 'Eleanor was photographed with a bank contact. Alexander wrote "Ask her" on the back, so he doubted her explanation.' },
        { id: 'k5', claim: 'c4', all: ['ev_vial'], sus: { eleanor: 1 },
          say: 'My handkerchief? Those vanish from my desk constantly. You cannot hang a death on a scrap of cloth.',
          note: 'The vial was wrapped in Eleanor\'s monogrammed handkerchief. She says it was stolen, which needs backing up.' }] },
    { id: 'thomas', name: 'Thomas Reed', role: 'Groundskeeper', hue: 40, skin: '#c49a78', hair: '#555', look: 'cap', base: 3,
      bio: 'Thirty years on the estate. Gruff and loyal, and fiercely private. Lives in the cottage by the greenhouse.',
      motive: 'Was recently reprimanded by Alexander over missing tools.', alibi: 'Says he stayed in the greenhouse all night.',
      claims: [{ id: 'c1', text: 'I never set foot inside the mansion tonight. I stayed in the greenhouse.' },
        { id: 'c2', text: 'Nobody forced the study window. I would have heard it.' }],
      topics: [
        { id: 't1', q: 'What do you do here?', a: 'Gardens, gates, the furnace, the wood. Thirty years. Mr. Blackwood was a hard man but a fair one.', note: 'Thomas has served the estate for thirty years.' },
        { id: 't2', q: 'Did you see anything outside tonight?', a: 'The study window was lit at ten past eleven, curtains drawn, window shut tight. Then the storm broke and I saw nothing more.', note: 'At 11:10 the study window was lit, curtained and shut, according to Thomas.' }],
      contra: [
        { id: 'k1', claim: 'c1', all: ['ev_footprint'], sus: { thomas: -1 },
          say: 'All right. I carried firewood to the study at six. The master told me to keep quiet about the side door being left unlocked. I was back in the greenhouse by seven.',
          note: 'Thomas was inside at about 6 PM. The dried print is from then, not from the time of death.' },
        { id: 'k2', claim: 'c2', all: ['ev_latch'], sus: { thomas: -1 },
          say: 'Forced from the inside? Then no stranger did it. Whoever it was never left the house.',
          note: 'The latch was forced from inside. The "intruder" was already in the house.' }] },
    { id: 'cross', name: 'Dr. Samuel Cross', role: 'Family doctor', hue: 270, skin: '#d6b79c', hair: '#8a8a8a', look: 'glasses', base: 2,
      bio: 'The family physician for two decades. Careful and respected, and he signed the initial medical report.',
      motive: 'Prescribed the victim\'s heart medication, and his report may have been wrong.', alibi: 'Says he was at dinner, then examined the body at 12:45.',
      claims: [{ id: 'c1', text: 'Alexander died of heart failure at about 12:30. I examined him at 12:45.' },
        { id: 'c2', text: 'The medication I prescribed could never have harmed him.' },
        { id: 'c3', text: 'I did not leave the dinner table before midnight.' }],
      topics: [
        { id: 't1', q: 'Describe your medical report.', a: 'Cardiac arrest. No visible injury, no struggle. A man with his heart condition, a stressful night. I saw nothing suspicious.', note: 'Cross\'s report: cardiac arrest, time of death about 12:30.' },
        { id: 't2', q: 'Who called you to the body?', a: 'Miss Hayes woke me at twelve forty. She was remarkably composed, I remember thinking.', note: 'Eleanor called Dr. Cross to the body at 12:40.' }],
      contra: [
        { id: 'k1', claim: 'c1', all: ['ev_watch'], sus: { cross: 1, eleanor: 2 },
          say: 'Eleven twenty? Then I was wrong. Miss Hayes told me she heard him cough behind the study door at midnight. I took her word and fixed half past twelve without testing the body. That was careless.',
          note: 'Cross took the 12:30 time of death from Eleanor, who claimed she heard Alexander alive at midnight. The watch says 11:20.' },
        { id: 'k2', claim: 'c2', all: ['ev_prescription'], sus: { cross: 0 },
          say: 'One tablet a day. If a month\'s supply is gone, he did not take them himself. Someone crushed and gave them to him. That is poisoning, not natural death.',
          note: 'The missing tablets were likely crushed into a drink. Death was poisoning, not natural.' },
        { id: 'k3', claim: 'c3', all: ['ev_seating'], sus: { cross: 1 },
          say: 'A telephone call from the hospital about a patient. Ten minutes. The operator will confirm it.',
          note: 'Cross left the table at 10:30 for a call. A phone log could confirm it.' }] }
  ];
  const TOTAL_K = SUS.reduce((n, s) => n + s.contra.length, 0);

  /* ---------- State ---------- */
  const c1 = () => {
    const d = S.data; if (!d.case1 || typeof d.case1 !== 'object') d.case1 = { collected: [], decoded: false };
    if (!Array.isArray(d.case1.collected)) d.case1.collected = [];
    if (!d.case1.iv || typeof d.case1.iv !== 'object') d.case1.iv = { asked: [], broken: [], notes: [], susp: {} };
    const v = d.case1.iv; ['asked', 'broken', 'notes'].forEach(k => { if (!Array.isArray(v[k])) v[k] = []; }); if (!v.susp) v.susp = {};
    return d.case1;
  };
  const iv = () => c1().iv, got = id => c1().collected.includes(id);
  const susp = s => { const v = iv().susp[s.id]; return typeof v === 'number' ? v : s.base; };
  const bump = (id, n) => { const s = SUS.find(x => x.id === id); iv().susp[id] = Math.max(0, Math.min(10, susp(s) + n)); };
  const tx = {}; SUS.forEach(s => { tx[s.id] = []; });
  let sel = 'victoria', open = false;

  /* ---------- UI ---------- */
  const css = document.createElement('style');
  css.textContent = '#iv-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.88)}#iv-ov.on{display:flex}' +
    '.ivp{width:min(1040px,96vw);height:min(86vh,720px);display:flex;background:linear-gradient(160deg,#1a1d26,#0f1219);border:1px solid rgba(201,162,75,.45);color:var(--ink)}' +
    '#iv-list{width:230px;border-right:1px solid rgba(201,162,75,.25);overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}' +
    '.ivc{display:flex;gap:10px;align-items:center;padding:8px;background:var(--charcoal);border:1px solid rgba(201,162,75,.2);cursor:pointer;text-align:left;color:var(--paper);font-family:var(--display);font-size:1.05rem}' +
    '.ivc.on{border-color:var(--gold);background:rgba(201,162,75,.14)}.ivc small{display:block;font-family:var(--body);font-size:.75rem;color:var(--gold)}' +
    '#iv-main{flex:1;overflow:auto;padding:18px 22px}#iv-head{display:flex;gap:16px;align-items:flex-start}' +
    '#iv-head h2{font-family:var(--display);font-size:1.9rem;margin:0;color:var(--paper)}#iv-head p{margin:2px 0;font-size:.9rem}' +
    '.ivh{font-family:var(--display);color:var(--gold);margin:14px 0 4px;font-size:1.15rem}.ivb{height:8px;background:#222;border:1px solid rgba(201,162,75,.3);width:200px}' +
    '.ivb i{display:block;height:100%;background:linear-gradient(90deg,#c9a24b,#a52a33)}' +
    '#iv-log{min-height:90px;max-height:170px;overflow:auto;padding:10px;background:rgba(0,0,0,.35);border-left:3px solid var(--gold);font-size:.92rem}' +
    '#iv-log div{margin:4px 0}#iv-log .d{color:#8fa4c4}#iv-log .f{color:var(--gold);font-style:italic}' +
    '.ivr{display:flex;flex-wrap:wrap;gap:8px}.ivr .btn{font-size:.95rem;padding:7px 12px}.ivr .btn:disabled{opacity:.4}.btn.done{border-left-color:#555;opacity:.75}' +
    '#iv-notes{font-size:.85rem;margin:0;padding-left:18px}#iv-count{position:absolute;bottom:46px;left:28px;max-width:70vw;color:var(--paper);text-shadow:0 2px 8px #000}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend',
    '<div id="iv-ov"><div class="ivp"><div id="iv-list"></div><div id="iv-main"></div></div></div>');
  $('hud').insertAdjacentHTML('beforeend', '<div id="iv-count"></div>');
  const ib = document.createElement('button'); ib.className = 'btn'; ib.textContent = 'Interview suspects (N)';
  $('lock').insertBefore(ib, $('lock-exit'));

  function paint(canvas, s) {
    const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
    g.fillStyle = `hsl(${s.hue},25%,14%)`; g.fillRect(0, 0, w, h);
    if (s.look === 'long') { g.fillStyle = s.hair; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.27, h * 0.36, 0, 0, 7); g.fill(); }
    g.fillStyle = `hsl(${s.hue},30%,28%)`; g.beginPath(); g.ellipse(w / 2, h + 6, w * 0.44, h * 0.36, 0, Math.PI, 0); g.fill();
    g.fillStyle = s.skin; g.fillRect(w * 0.44, h * 0.55, w * 0.12, h * 0.12);
    g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.18, h * 0.23, 0, 0, 7); g.fill();
    g.fillStyle = s.hair;
    if (s.look === 'short') { g.beginPath(); g.ellipse(w / 2, h * 0.27, w * 0.19, h * 0.11, 0, Math.PI, 0); g.fill(); }
    if (s.look === 'long') { g.beginPath(); g.ellipse(w / 2, h * 0.27, w * 0.2, h * 0.12, 0, Math.PI, 0); g.fill(); }
    if (s.look === 'bun') { g.beginPath(); g.ellipse(w / 2, h * 0.27, w * 0.19, h * 0.11, 0, Math.PI, 0); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.14, w * 0.07, 0, 7); g.fill(); }
    if (s.look === 'cap') { g.fillStyle = '#3a3a2a'; g.beginPath(); g.ellipse(w / 2, h * 0.29, w * 0.2, h * 0.12, 0, Math.PI, 0); g.fill(); g.fillRect(w * 0.3, h * 0.28, w * 0.4, h * 0.03); }
    if (s.look === 'glasses') { g.fillStyle = s.hair; g.beginPath(); g.ellipse(w / 2, h * 0.28, w * 0.17, h * 0.07, 0, Math.PI, 0); g.fill();
      g.strokeStyle = '#c9a24b'; g.lineWidth = 2; [0.42, 0.58].forEach(x => { g.beginPath(); g.arc(w * x, h * 0.43, w * 0.06, 0, 7); g.stroke(); }); }
    g.fillStyle = '#1a1210'; [0.43, 0.57].forEach(x => { g.beginPath(); g.arc(w * x, h * 0.43, 1.6, 0, 7); g.fill(); });
    g.fillRect(w * 0.46, h * 0.52, w * 0.08, 1.5);
  }

  function render() {
    const list = $('iv-list'); list.innerHTML = '';
    SUS.forEach(s => {
      const b = document.createElement('button'); b.className = 'ivc' + (s.id === sel ? ' on' : '');
      const c = document.createElement('canvas'); c.width = 48; c.height = 60; paint(c, s);
      const t = document.createElement('div'); t.textContent = s.name; const sm = document.createElement('small'); sm.textContent = s.role; t.appendChild(sm);
      b.append(c, t); b.addEventListener('click', () => { sel = s.id; render(); }); list.appendChild(b);
    });
    const s = SUS.find(x => x.id === sel), v = iv(), m = $('iv-main'); m.innerHTML = '';
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    const head = el('div'); head.id = 'iv-head';
    const pc = document.createElement('canvas'); pc.width = 110; pc.height = 138; paint(pc, s); pc.style.border = '1px solid rgba(201,162,75,.45)';
    const info = el('div'); info.append(el('h2', '', s.name), el('p', '', s.role), el('p', '', s.bio),
      el('p', '', 'Known motive: ' + s.motive), el('p', '', 'Alibi: ' + s.alibi));
    const bar = el('div', 'ivb'); const fill = document.createElement('i'); fill.style.width = (susp(s) * 10) + '%'; bar.appendChild(fill);
    info.append(el('p', '', 'Suspicion level (a hunch only, not proof): ' + susp(s) + '/10'), bar);
    head.append(pc, info); m.appendChild(head);
    m.appendChild(el('div', 'ivh', 'Statements on record'));
    const ul = el('ul'); ul.id = 'iv-notes'; s.claims.forEach(c => ul.appendChild(el('li', '', '"' + c.text + '"'))); m.appendChild(ul);
    m.appendChild(el('div', 'ivh', 'Conversation'));
    const log = el('div'); log.id = 'iv-log';
    if (!tx[s.id].length) log.appendChild(el('div', 'd', 'Choose a question, or present a piece of evidence.'));
    tx[s.id].forEach(l => log.appendChild(el('div', l.cls || '', l.text))); m.appendChild(log);
    m.appendChild(el('div', 'ivh', 'Ask'));
    const ask = el('div', 'ivr');
    s.topics.forEach(t => {
      const b = el('button', 'btn' + (v.asked.includes(s.id + ':' + t.id) ? ' done' : ''), t.q);
      if (t.req && !got(t.req)) { b.disabled = true; b.textContent = t.q + '  (needs more evidence)'; }
      b.addEventListener('click', () => askT(s, t)); ask.appendChild(b);
    });
    m.appendChild(ask);
    m.appendChild(el('div', 'ivh', 'Present evidence'));
    const pr = el('div', 'ivr'); const mine = Object.keys(EVN).filter(got);
    if (!mine.length) pr.appendChild(el('div', '', 'You have not collected any evidence yet.'));
    mine.forEach(id => { const b = el('button', 'btn', EVN[id]); b.addEventListener('click', () => presentE(s, id)); pr.appendChild(b); });
    m.appendChild(pr);
    m.appendChild(el('div', 'ivh', 'Interview notes'));
    const nl = el('ul'); nl.id = 'iv-notes'; if (!v.notes.length) nl.appendChild(el('li', '', 'Nothing recorded yet.'));
    v.notes.forEach(n => nl.appendChild(el('li', '', n))); m.appendChild(nl);
    const lg = $('iv-log'); if (lg) lg.scrollTop = lg.scrollHeight;
  }

  function chime() {
    const A = C.Audio; if (!A.ctx) return; const t = A.ctx.currentTime;
    [440, 660, 880].forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.1;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.4);
      o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.45); });
  }
  function addNote(text) { const v = iv(); if (!v.notes.includes(text)) v.notes.push(text); }
  function askT(s, t) {
    if (t.req && !got(t.req)) return;
    tx[s.id].push({ cls: 'd', text: 'Detective: ' + t.q }, { text: s.name.split(' ')[0] + ': "' + t.a + '"' });
    const key = s.id + ':' + t.id, v = iv();
    if (!v.asked.includes(key)) { v.asked.push(key); addNote(s.name + ': ' + t.note); S.write(); }
    render(); count();
  }
  function presentE(s, evId) {
    const v = iv(), hits = s.contra.filter(k => k.all.includes(evId) && k.all.every(got));
    tx[s.id].push({ cls: 'd', text: 'Detective: Explain this: ' + EVN[evId] + '.' });
    const fresh = hits.find(k => !v.broken.includes(s.id + ':' + k.id));
    if (fresh) {
      const claim = s.claims.find(c => c.id === fresh.claim);
      tx[s.id].push({ cls: 'f', text: 'Statement challenged: "' + claim.text + '"' }, { text: s.name.split(' ')[0] + ': "' + fresh.say + '"' });
      v.broken.push(s.id + ':' + fresh.id); addNote(s.name + ': ' + fresh.note);
      Object.keys(fresh.sus || {}).forEach(id => bump(id, fresh.sus[id]));
      S.data.tokens = (S.data.tokens || 0) + 15; S.write(); chime();
      tx[s.id].push({ cls: 'f', text: 'Contradiction recorded. +15 Case Tokens.' });
    } else if (hits.length) tx[s.id].push({ text: s.name.split(' ')[0] + ': "We have been through this already."' });
    else tx[s.id].push({ text: s.name.split(' ')[0] + ': "I do not see what that has to do with me. I stand by what I said."' });
    render(); count();
  }
  function count() {
    const v = iv(), n = SUS.filter(s => v.asked.some(k => k.startsWith(s.id + ':')) || v.broken.some(k => k.startsWith(s.id + ':'))).length;
    $('iv-count').textContent = 'Interviews ' + n + '/' + SUS.length + '  |  Contradictions found ' + v.broken.length + '/' + TOTAL_K + '  |  N = interviews';
  }
  function begin() {
    if (open) return; open = true; Game.state = 'examine';
    if (document.pointerLockElement) document.exitPointerLock();
    $('lock').classList.remove('on'); $('iv-ov').classList.add('on'); render();
  }
  function end() {
    open = false; $('iv-ov').classList.remove('on'); Game.state = 'free';
    $('lock-title').textContent = 'Resume'; $('lock').classList.add('on'); count();
  }
  ib.addEventListener('click', begin);
  window.addEventListener('keydown', e => {
    if (open) {
      if (e.code === 'Escape' || e.code === 'KeyN') { e.stopImmediatePropagation(); e.preventDefault(); end(); }
      return;
    }
    if (e.code === 'KeyN' && Game.active && Game.state === 'free' && document.pointerLockElement === cv) begin();
  }, true);
  count();
})();