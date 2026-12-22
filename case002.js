/* CASEZERO CASE 002: THE MISSING HEIR (self-contained). Load after phase3.js (and after phase8/phase10 if you use them). */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P2 || !C.P3) { console.warn('Case 002 needs phase3.js first.'); return; }
  const { Game, setOutside } = C.P2, { LOCS, buildRoom, enterRoom } = C.P3, S = C.Save, UI = C.UI, A = C.Audio;
  const $ = id => document.getElementById(id), cv = C.World.renderer.domElement, T = THREE;
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---------- Case data ---------- */
  const EV = [
    { id: 'drag', room: 'boathouse', name: 'Drag Marks', x: -1.2, z: -2.8, y: 0.03, col: 0x5a4a3a,
      desc: 'Two wet furrows run across the floor from the middle of the boathouse to the open edge of the pier. Boot heels have dug in along the way.',
      obs: 'Julian was not walking when he reached the water. He was dragged there.', rel: 'He did not fall in by accident. Someone moved him.' },
    { id: 'watch', room: 'boathouse', name: "Julian's Pocket Watch", x: 1.6, z: -2.2, y: 0.05, col: 0xc9a24b,
      desc: 'A silver pocket watch, the glass cracked across the face. The hands are frozen at 9:40.',
      obs: 'The crack is from a hard blow, not from water. The watch stopped when he was struck.', rel: 'Julian was already hurt by 9:40, long before anyone claims to have seen him alive.' },
    { id: 'amend', room: 'boathouse', name: 'Unsigned Will Amendment', x: -3.0, z: -3.6, y: 0.1, col: 0xe2d6b4,
      desc: "A copy of Alexander Blackwood's amendment, found in Julian's coat. It names Julian heir to the Blackwood estate and removes the family solicitor as trustee. The signature page is torn off. The letterhead reads Voss & Partners.",
      obs: 'It is typed on the law firm\'s own paper, so someone at the firm drew it up.', rel: 'The amendment would have stripped Margaret Voss of control of the trust.' },
    { id: 'rope', room: 'boathouse', name: 'Cut Mooring Rope', x: 3.2, z: -3.6, y: 0.05, col: 0x9a7b4a,
      desc: 'The rope that held the rowing boat. One end is sliced straight through.',
      obs: 'Frayed rope looks like a broom. This is a single clean cut from sharp shears.', rel: 'The drifting boat was staged to suggest an accident on the water.' },
    { id: 'button', room: 'boathouse', name: 'Pearl Button', x: 0.2, z: -3.2, y: 0.04, col: 0xf2efe6,
      desc: 'A small pearl coat button with a few threads of dark wool still attached, lying by the drag marks.',
      obs: 'It was torn off in a struggle or while lifting something heavy. It belongs to a good winter coat.', rel: 'Whoever dragged Julian lost this button at the scene.' },
    { id: 'note', room: 'boathouse', name: "Lena's Note", x: -2.2, z: -1.8, y: 0.05, col: 0xd8c8a0,
      desc: 'A damp note from Julian\'s pocket: "Meet me at the boathouse at ten. I need to see you. L."',
      obs: 'The handwriting matches Lena Marsh. Ten o\'clock is after the watch stopped.', rel: 'Lena was invited to the boathouse but could not have been there when he was struck.' },
    { id: 'keylog', room: 'gatehouse', name: 'Key Log', x: -2.2, z: -5.6, y: 0.85, col: 0x6a4a2a,
      desc: 'The estate key register. Last night\'s entry reads: "Boathouse key, M. Voss, out 9:00 p.m., returned 11:00 p.m." in her own hand.',
      obs: 'Only three people hold boathouse keys. This is the only entry for the night.', rel: 'Margaret Voss had the key to the boathouse from 9 to 11.' },
    { id: 'letter', room: 'gatehouse', name: "Victoria's Letter", x: 0, z: -3.8, y: 0.75, col: 0xe2d6b4,
      desc: 'A draft letter to the solicitor: "See to it that the boy never receives a penny of what is ours."',
      obs: 'Cold and bitter, but only a wish put on paper.', rel: 'Victoria had a motive to block Julian, but this is not proof she acted.' },
    { id: 'coat', room: 'gatehouse', name: "Margaret's Winter Coat", x: 3.3, z: -3.2, y: 1.2, col: 0x2a2f3a,
      desc: 'A dark wool coat on the hook by the bed. The second button from the top is missing, the threads torn rather than cut.',
      obs: 'The remaining buttons are pearl, exactly like the one on the boathouse floor.', rel: 'The button at the scene came from Margaret Voss\'s coat.' }
  ];
  const SUS = [
    { id: 'margaret', name: 'Margaret Voss', role: 'Family solicitor and trustee', bio: 'Sixty, precise, and trusted by the Blackwoods for thirty years. She manages the family trust and keeps the estate keys.',
      claims: [['c1', 'I saw Julian alive at half past ten at the front gate. He said he was going for a walk.'], ['c2', 'I have never seen that amendment. Alexander never showed me anything.'], ['c3', 'I stayed in the main house all evening and never went near the boathouse.']],
      topics: [['t1', 'How did you know Julian?', 'He was a boy when I took over Alexander\'s affairs. I met him again only yesterday.', 'Margaret last met Julian the day before his death.'],
        ['t2', 'What was his claim?', 'He said Alexander meant to name him heir. Without a signed document, that is hearsay.', 'Julian arrived claiming Alexander had amended the will in his favour.']],
      contra: [['k1', 'watch', 'c1', 'Then I was mistaken about the hour. It was dark and the rain was heavy.', 'Margaret\'s "10:30 sighting" is impossible: the watch stopped at 9:40.', 2],
        ['k2', 'amend', 'c2', 'That is our firm\'s paper, yes. A draft Alexander asked for. I advised against it and did not think it worth mentioning.', 'The amendment is on Voss & Partners paper. Margaret knew of it, and it would have removed her as trustee.', 2],
        ['k3', 'keylog', 'c3', 'I signed for the key to inventory the property. Is that a crime?', 'Margaret took the boathouse key from 9:00 to 11:00, though she claims she never went near it.', 2],
        ['k4', 'coat', 'c3', 'A button can come off anywhere. I have worn that coat all week.', 'Margaret\'s coat is missing the same kind of pearl button found at the scene.', 1]] },
    { id: 'rex', name: 'Rex Calloway', role: 'Boatman and caretaker', bio: 'Fifty-five, weathered, and loyal to a fault. He lives at the gatehouse and keeps the boats.',
      claims: [['c1', 'The mooring rope was frayed through in the storm. The boat just drifted off.']],
      topics: [['t1', 'What do you do here?', 'Boats, ropes, the pier. Twenty years. I know every board of that boathouse.', 'Rex has kept the boathouse for twenty years.'],
        ['t2', 'Did you see anyone near the boathouse?', 'Mrs. Voss crossed the lawn with the key around nine, lantern in hand. She signs my wages, so I said nothing.', 'Rex saw Margaret Voss walk to the boathouse with the key around 9:00.', 'rope']],
      contra: [['k1', 'rope', 'c1', 'All right, it was not frayed. But I sleep through storms, not cut rope in them. I should have said.', 'The rope was cut cleanly. Rex admits it was not frayed.', 1]] },
    { id: 'lena', name: 'Lena Marsh', role: 'Housekeeper\'s niece', bio: 'Twenty-nine and quiet. She and Julian were engaged before he left eleven years ago.',
      claims: [['c1', 'I have not spoken to Julian since he left eleven years ago.']],
      topics: [['t1', 'Who was Julian to you?', 'The boy I was going to marry. He left without a word.', 'Lena and Julian were once engaged.'],
        ['t2', 'Did you hear anything last night?', 'Only the storm. I stayed in my room.', 'Lena says she stayed in her room.']],
      contra: [['k1', 'note', 'c1', 'He sent word at supper, so I wrote back. I went at ten. He was already lying by the water, cold. I ran. I was afraid no one would believe me.', 'Lena found Julian already dead at ten, which fits the watch that stopped at 9:40.', -1]] },
    { id: 'victoria', name: 'Victoria Blackwood', role: 'Alexander\'s widow', bio: 'Composed and sharp. She stands to lose part of the estate if Julian\'s claim is honoured.',
      claims: [['c1', 'I wanted nothing to do with Julian\'s claim. Let him have what he likes.']],
      topics: [['t1', 'Where were you last night?', 'In the main house with Hannah the maid until midnight. She will say so.', 'Victoria says the maid Hannah was with her until midnight.']],
      contra: [['k1', 'letter', 'c1', 'Yes, I wrote that. I did not want to share the estate. But wanting is not doing, and Hannah will tell you I never left my chair.', 'Victoria wanted Julian blocked but has a witness for the whole night.', -1]] }
  ];
  const MOT = [['a', 'To keep control of the trust she had been draining, which the amendment would have taken from her'], ['b', 'To inherit the estate herself'], ['c', 'Revenge for an old insult'], ['d', 'To protect Victoria\'s share']];
  const MET = [['a', 'Struck him in the boathouse, dragged him to the water, and cut the boat loose to fake an accident'], ['b', 'Pushed him off the pier during the storm'], ['c', 'Poisoned his evening tea']];
  const STRONG = ['watch', 'amend', 'keylog', 'button', 'coat'];
  const REBUT = { victoria: 'Victoria wanted Julian blocked, but the maid places her in the main house all night, and nothing links her to the boathouse.',
    rex: 'Rex lied about the rope, but only to protect his job. Think about who he saw carrying the key.',
    lena: 'Lena was at the boathouse, but she arrived at ten and found Julian already dead. His watch stopped at 9:40.' };
  const TRUTH = ['Margaret Voss had been draining the Blackwood trust for years. Alexander\'s amendment, drawn up on her own firm\'s paper, would have named Julian heir and removed her as trustee.',
    'At nine she took the boathouse key and met Julian there. When he showed her the amendment, she struck him. His watch stopped at 9:40.',
    'She dragged him to the pier, cut the boat loose, and staged a drowning in the storm. A pearl button from her coat was torn off in the struggle.',
    'She returned the key at eleven and told everyone she had seen him alive at half past ten. Rex saw her go, but kept quiet for fear of his job.',
    'Lena found the body at ten and ran. Victoria wanted Julian blocked, but she never left the house.'];

  /* ---------- State ---------- */
  const sd = () => { const d = S.data; if (!d.case2 || typeof d.case2 !== 'object') d.case2 = {}; const c = d.case2;
    ['collected', 'broken', 'notes', 'asked'].forEach(k => { if (!Array.isArray(c[k])) c[k] = []; }); if (typeof c.fails !== 'number') c.fails = 0; return c; };
  const got = id => sd().collected.includes(id);
  const chime = (fs) => { if (!A.ctx) return; const t = A.ctx.currentTime;
    fs.forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.12; o.frequency.value = f; g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.22, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.5); o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.55); }); };

  /* ---------- 3D rooms (built once, hidden until Case 002 starts) ---------- */
  buildRoom('boathouse', 'The Boathouse', 400, [[2, 0.9, 0.8, -2.6, -5.6, 'wood'], [2.8, 0.5, 1.1, 1.4, -4.6, 'wood'], [0.9, 0.8, 0.9, 3.3, -2.2, 'dark']],
    (b) => { b(3, 0.02, 1.2, 1.5, 0.02, -6.4, new T.MeshStandardMaterial({ color: 0x0e1c2a, roughness: 0.2 })); });
  buildRoom('gatehouse', 'The Gatehouse', 430, [[1.8, 0.8, 0.8, -2.2, -5.6, 'wood'], [2, 0.5, 1.2, 2.6, -5.6, 'cloth'], [1.2, 0.7, 1, 0, -3.8, 'wood'], [0.6, 2.8, 3, -3.6, -3, 'shelf']]);
  const door = (to, name) => [{ x: 0, z: 0, r: 1.6, text: 'Press E to cross to the ' + name, go: () => enterRoom(to, -1, -6) }];
  LOCS.boathouse.acts = door('gatehouse', 'gatehouse'); LOCS.gatehouse.acts = door('boathouse', 'boathouse');
  LOCS.boathouse.msg = 'Gold markers can be examined. Press K for your dossier.'; LOCS.gatehouse.msg = LOCS.boathouse.msg;
  EV.forEach(ev => {
    const L = LOCS[ev.room], m = new T.Mesh(new T.BoxGeometry(0.4, 0.08, 0.28), new T.MeshStandardMaterial({ color: ev.col, roughness: 0.6, emissive: 0x4a3a10 }));
    m.position.set(ev.x, ev.y, ev.z); L.group.add(m); ev.mesh = m;
    const b = new T.Mesh(new T.OctahedronGeometry(0.12), new T.MeshBasicMaterial({ color: 0xffd36a })); b.position.set(ev.x, ev.y + 0.9, ev.z); L.group.add(b); ev.beacon = b;
    ev.act = { x: ev.x, z: ev.z, r: 1.4, text: 'Press E to Examine', go: () => openEv(ev.id) };
    if (got(ev.id)) { m.visible = b.visible = false; } else L.acts.push(ev.act);
  });

  /* ---------- Dossier UI ---------- */
  const css = el('style'); css.textContent = 'body.c2 #q-hint,body.c2 #ev-count,body.c2 #iv-count,body.c2 #jn-count{display:none!important}' +
    '#c2-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.9)}#c2-ov.on{display:flex}' +
    '.c2p{width:min(980px,96vw);height:min(86vh,720px);overflow:auto;background:linear-gradient(160deg,#1a1d26,#0f1219);border:1px solid rgba(201,162,75,.5);padding:20px 26px;color:var(--ink)}' +
    '.c2p h2{font-family:var(--display);font-size:1.9rem;margin:0 0 8px;color:var(--paper)}.c2p h3{font-family:var(--display);color:var(--gold);margin:14px 0 4px}.c2p p{margin:4px 0}' +
    '.c2t{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}.c2t .btn.on{background:rgba(201,162,75,.25);border-color:var(--gold)}' +
    '.c2g{display:flex;flex-wrap:wrap;gap:8px}.c2g .btn{font-size:.95rem;padding:7px 12px}.c2g .btn.on{background:rgba(201,162,75,.28)}.c2g .btn.done{opacity:.7}' +
    '.c2i{padding:8px 10px;margin:6px 0;background:rgba(0,0,0,.3);border-left:3px solid var(--gold)}.c2l{max-height:170px;overflow:auto;padding:8px;background:rgba(0,0,0,.35);border-left:3px solid var(--gold)}' +
    '.c2r{margin:10px 0;padding:10px 14px;border-left:4px solid #a52a33;background:rgba(0,0,0,.35)}.c2r.ok{border-color:#2e8b57}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="c2-ov"><div class="c2p" id="c2-main"></div></div>');
  let open = false, playing = false, view = 'Briefing', selS = 'margaret', result = null; const log = {}, form = { culprit: null, motive: null, method: null, ev: [] };

  function openOv(v) {
    if (open) return; open = true; if (v) view = v; if (playing) Game.state = 'examine';
    if (document.pointerLockElement) document.exitPointerLock(); $('lock').classList.remove('on'); $('c2-ov').classList.add('on'); render();
  }
  function closeOv() {
    open = false; $('c2-ov').classList.remove('on');
    if (playing && Game.state === 'examine') { Game.state = 'free'; $('lock-title').textContent = 'Resume'; $('lock').classList.add('on'); }
  }
  const openEv = id => { view = 'ev:' + id; openOv(); };
  const note = t => { const c = sd(); if (!c.notes.includes(t)) c.notes.push(t); };

  function render() {
    const m = $('c2-main'); m.innerHTML = '';
    if (view.startsWith('ev:')) return evView(m, EV.find(e => e.id === view.slice(3)));
    const tabs = el('div', 'c2t'); ['Briefing', 'Evidence', 'Suspects', 'Accuse'].forEach(t => {
      const b = el('button', 'btn' + (t === view ? ' on' : ''), t); b.addEventListener('click', () => { view = t; render(); }); tabs.appendChild(b); });
    if (playing) { const x = el('button', 'btn', 'Close (Esc)'); x.addEventListener('click', closeOv); tabs.appendChild(x); }
    m.appendChild(tabs); ({ Briefing: bView, Evidence: eView, Suspects: sView, Accuse: aView })[view](m);
  }
  function evView(m, ev) {
    m.append(el('h2', '', ev.name), el('p', '', 'Found in: ' + (ev.room === 'boathouse' ? 'The Boathouse' : 'The Gatehouse')), el('p', '', ev.desc),
      el('h3', '', "Detective's observation"), el('p', '', ev.obs), el('h3', '', 'Why it matters'), el('p', '', ev.rel));
    const row = el('div', 'c2g'); row.style.marginTop = '16px';
    if (!got(ev.id)) { const c = el('button', 'btn primary', 'Collect evidence'); c.addEventListener('click', () => collect(ev.id)); row.appendChild(c); }
    const x = el('button', 'btn', 'Close'); x.addEventListener('click', closeOv); row.appendChild(x); m.appendChild(row);
  }
  function collect(id) {
    if (got(id)) return; const ev = EV.find(e => e.id === id); sd().collected.push(id); S.data.tokens = (S.data.tokens || 0) + 10; S.write();
    ev.mesh.visible = ev.beacon.visible = false; LOCS[ev.room].acts = LOCS[ev.room].acts.filter(a => a !== ev.act); chime([660, 990]); render();
  }
  function bView(m) {
    m.append(el('h2', '', 'Case 002: The Missing Heir'),
      el('p', '', 'A week after Alexander Blackwood\'s murder, his estranged nephew Julian came home after eleven years, carrying a copy of an amendment that named him heir. By morning he was found drowned beside the estate boathouse. The police call it a storm accident.'),
      el('p', '', 'Four people were on the grounds that night: Victoria Blackwood, the family solicitor Margaret Voss, the boatman Rex Calloway, and Lena Marsh. Search the boathouse and the gatehouse, question each of them, and find out what really happened.'),
      el('p', '', 'Controls: WASD to move, E to examine, K for this dossier, Esc to pause. Walk back to a room\'s door and press E to cross between rooms.'));
    if (!playing) { const b = el('button', 'btn primary', 'Begin investigation'); b.style.marginTop = '14px'; b.addEventListener('click', beginPlay); m.appendChild(b); }
  }
  function eView(m) {
    m.appendChild(el('h2', '', 'Evidence (' + sd().collected.length + '/' + EV.length + ')'));
    EV.filter(e => got(e.id)).forEach(e => { const d = el('div', 'c2i'); d.append(el('b', '', e.name), el('div', '', e.rel)); m.appendChild(d); });
    if (!sd().collected.length) m.appendChild(el('p', '', 'Nothing collected yet.'));
  }
  function sView(m) {
    const row = el('div', 'c2g'); SUS.forEach(s => { const b = el('button', 'btn' + (s.id === selS ? ' on' : ''), s.name); b.addEventListener('click', () => { selS = s.id; render(); }); row.appendChild(b); }); m.appendChild(row);
    const s = SUS.find(x => x.id === selS), c = sd(), nm = s.name.split(' ')[0]; log[s.id] = log[s.id] || [];
    m.append(el('h2', '', s.name), el('p', '', s.role + '. ' + s.bio), el('h3', '', 'Statements on record'));
    s.claims.forEach(cl => m.appendChild(el('p', '', '"' + cl[1] + '"')));
    m.appendChild(el('h3', '', 'Conversation')); const lg = el('div', 'c2l'); if (!log[s.id].length) lg.textContent = 'Choose a question or present evidence.';
    log[s.id].forEach(l => lg.appendChild(el('div', '', l))); m.appendChild(lg);
    m.appendChild(el('h3', '', 'Ask')); const ask = el('div', 'c2g');
    s.topics.forEach(t => { const need = t[4] && !got(t[4]), b = el('button', 'btn' + (c.asked.includes(s.id + t[0]) ? ' done' : ''), need ? t[1] + ' (needs more evidence)' : t[1]); b.disabled = !!need;
      b.addEventListener('click', () => { log[s.id].push('Detective: ' + t[1], nm + ': "' + t[2] + '"'); if (!c.asked.includes(s.id + t[0])) { c.asked.push(s.id + t[0]); note(s.name + ': ' + t[3]); S.write(); } render(); }); ask.appendChild(b); });
    m.appendChild(ask); m.appendChild(el('h3', '', 'Present evidence')); const pr = el('div', 'c2g');
    EV.filter(e => got(e.id)).forEach(e => { const b = el('button', 'btn', e.name); b.addEventListener('click', () => present(s.id, e.id)); pr.appendChild(b); });
    if (!pr.children.length) pr.textContent = 'You have not collected any evidence yet.'; m.appendChild(pr);
    m.appendChild(el('h3', '', 'Interview notes')); if (!c.notes.length) m.appendChild(el('p', '', 'Nothing recorded yet.')); c.notes.forEach(n => m.appendChild(el('div', 'c2i', n)));
  }
  function present(sid, eid) {
    const s = SUS.find(x => x.id === sid), c = sd(), nm = s.name.split(' ')[0]; log[sid] = log[sid] || [];
    log[sid].push('Detective: Explain this: ' + EV.find(e => e.id === eid).name + '.');
    const k = s.contra.find(x => (x[1] === eid || (x[1] === 'coat' && eid === 'button' && got('coat'))) && !c.broken.includes(sid + x[0]) && got(x[1]));
    if (k) { const cl = s.claims.find(x => x[0] === k[2]); c.broken.push(sid + k[0]); note(s.name + ': ' + k[4]); S.data.tokens = (S.data.tokens || 0) + 15; S.write();
      log[sid].push('Statement challenged: "' + cl[1] + '"', nm + ': "' + k[3] + '"', 'Contradiction recorded. +15 Case Tokens.'); chime([440, 660, 880]); }
    else log[sid].push(nm + ': "I do not see what that has to do with me."');
    render();
  }
  function aView(m) {
    const c = sd(); if (c.solved) return report(m);
    m.append(el('h2', '', 'Final accusation'), el('p', '', 'Name the culprit and make your case. A weak accusation will not hold up.'));
    if (result) { const r = el('div', 'c2r'); r.appendChild(el('b', '', result.head)); result.lines.forEach(l => r.appendChild(el('p', '', l))); m.appendChild(r); }
    const grp = (title, items, key) => { m.appendChild(el('h3', '', title)); const g = el('div', 'c2g'); items.forEach(i => { const b = el('button', 'btn' + (form[key] === i[0] ? ' on' : ''), i[1]);
      b.addEventListener('click', () => { form[key] = i[0]; render(); }); g.appendChild(b); }); m.appendChild(g); };
    grp('Who did it?', SUS.map(s => [s.id, s.name]), 'culprit'); grp('Motive', MOT, 'motive'); grp('Method', MET, 'method');
    m.appendChild(el('h3', '', 'Supporting evidence (' + form.ev.length + ' selected)')); const g = el('div', 'c2g');
    EV.filter(e => got(e.id)).forEach(e => { const b = el('button', 'btn' + (form.ev.includes(e.id) ? ' on' : ''), e.name);
      b.addEventListener('click', () => { form.ev = form.ev.includes(e.id) ? form.ev.filter(x => x !== e.id) : form.ev.concat(e.id); render(); }); g.appendChild(b); }); m.appendChild(g);
    const go = el('button', 'btn primary', 'Accuse'); go.style.marginTop = '14px'; go.disabled = !(form.culprit && form.motive && form.method);
    go.addEventListener('click', () => { result = evaluate(form); if (result.kind === 'solved') finish(); else { c.fails++; S.write(); } render(); }); m.appendChild(go);
  }
  function evaluate(f) {
    const c = sd();
    if (c.collected.length < 5) return { kind: 'incomplete', head: 'Investigation incomplete', lines: ['You need at least 5 pieces of evidence before accusing anyone (' + c.collected.length + '/5).'] };
    if (f.culprit !== 'margaret') return { kind: 'wrong', head: 'Incorrect accusation', lines: [REBUT[f.culprit], 'Your progress is safe. Review the evidence and try again.'] };
    const flaws = [], strong = f.ev.filter(id => STRONG.includes(id)).length;
    if (f.motive !== 'a') flaws.push('Your stated motive does not fit the evidence.');
    if (f.method !== 'a') flaws.push('Your stated method does not fit the evidence.');
    if (strong < 2) flaws.push('You need at least two pieces of evidence that place her at the scene or tie her to the amendment.');
    return flaws.length ? { kind: 'weak', head: 'Correct suspect, but insufficient evidence', lines: ['This accusation would not hold up in court.'].concat(flaws) } : { kind: 'solved' };
  }
  function finish() {
    const c = sd(), first = !c.solved, score = Math.max(0, c.collected.length * 50 + c.broken.length * 40 + 200 - c.fails * 80);
    c.solved = true; c.report = { score, rank: score >= 750 ? 'Chief Inspector' : score >= 550 ? 'Inspector' : score >= 380 ? 'Detective' : 'Constable' };
    if (first) { if (!Array.isArray(S.data.completed)) S.data.completed = []; if (!S.data.completed.includes('case002')) S.data.completed.push('case002'); S.data.tokens = (S.data.tokens || 0) + 100; }
    S.write(); chime([392, 523, 659, 784]);
  }
  function report(m) {
    const c = sd(), r = c.report || { score: 0, rank: 'Constable' };
    m.append(el('h2', '', 'CASE CLOSED'), el('p', '', 'Case solved. Margaret Voss is under arrest for the murder of Julian Blackwood.'), el('h3', '', 'What really happened'));
    TRUTH.forEach(t => m.appendChild(el('p', '', t)));
    m.append(el('h3', '', 'Case report'), el('p', '', 'Score: ' + r.score + ' / 800'), el('p', '', 'Rank: ' + r.rank), el('p', '', 'Evidence: ' + c.collected.length + ' / ' + EV.length),
      el('p', '', 'Contradictions exposed: ' + c.broken.length + ' / ' + SUS.reduce((n, s) => n + s.contra.length, 0)), el('p', '', 'Failed accusations: ' + c.fails),
      el('p', '', 'Missed evidence: ' + (EV.filter(e => !got(e.id)).map(e => e.name).join(', ') || 'none')), el('p', '', 'Case 003 is not playable yet, but your progress is saved.'));
  }

  /* ---------- Starting, stopping, keys ---------- */
  function beginPlay() {
    closeOv(); playing = true; document.body.classList.add('c2');
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); $('hud').classList.remove('hidden');
    Game.active = true; setOutside(false); enterRoom('boathouse', -1, -6);
    setTimeout(() => { $('lock-title').textContent = 'Take control'; $('lock').classList.add('on'); }, 1200);
  }
  function start() { playing = false; document.querySelectorAll('.screen').forEach(s => s.classList.remove('active')); view = 'Briefing'; open = false; openOv('Briefing'); }
  const origStop = Game.stop;
  Game.stop = function () { playing = false; open = false; $('c2-ov').classList.remove('on'); document.body.classList.remove('c2'); return origStop.apply(this, arguments); };
  const prevU = Game.update;
  Game.update = function (dt, t) { prevU.call(this, dt, t); if (playing) EV.forEach(e => { if (e.beacon.visible) e.beacon.rotation.y = t * 2; }); };
  window.addEventListener('keydown', e => {
    if (!playing) return;
    if (open) { if (e.code === 'Escape' || (e.code === 'KeyK' && !/^(TEXTAREA|INPUT)$/.test(e.target.tagName))) { e.stopImmediatePropagation(); e.preventDefault(); closeOv(); } return; }
    if (e.code === 'KeyK' && Game.active && Game.state === 'free' && document.pointerLockElement === cv) openOv('Evidence');
  }, true);

  /* Make Case 002 playable and hook it into the Case Files screen */
  const entry = C.CASES.find(c => c.id === 'case002'); if (entry) { entry.playable = true; entry.teaser = 'Alexander\'s estranged nephew returns to claim his inheritance, and ends up dead by the boathouse. Four people were on the grounds.'; }
  const origCases = UI.renderCases;
  UI.renderCases = function () {
    origCases.apply(this, arguments);
    document.querySelectorAll('#case-list .case-card').forEach(card => {
      const h = card.querySelector('h4'), b = card.querySelector('button'); if (!h || !b || !/Case 002/.test(h.textContent)) return;
      const nb = b.cloneNode(true); nb.textContent = sd().solved ? 'Replay (report)' : 'Start investigation'; nb.addEventListener('click', () => { A.click(); start(); }); b.replaceWith(nb);
    });
  };
  window.CZ.C2 = { EV, SUS, collect, present, evaluate, start, beginPlay, got, sd };
})();