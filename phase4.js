/* CASEZERO PHASE 4: evidence, examine panel, inventory, cipher puzzle */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 4: apply the one-line patch in phase3.js first.'); return; }
  const { LOCS, buildRoom, enterRoom, P } = C.P3, { Game } = C.P2;
  const T = THREE, cv = C.World.renderer.domElement, S = C.Save, $ = id => document.getElementById(id);
  const ROOMS = { hall: 'Main Hallway', study: 'Study', bedroom: "Victim's Bedroom", dining: 'Dining Room', library: 'Library', basement: 'Basement' };

  /* ---------- Case data ---------- */
  const PLAIN = 'THE CELLAR KEY IS TAPED BEHIND THIS NOTE. THE TRUTH LIES BELOW.';
  const shift = (s, n) => s.replace(/[A-Z]/g, c => String.fromCharCode((((c.charCodeAt(0) - 65 + n) % 26) + 26) % 26 + 65));
  const CIPHER = shift(PLAIN, 3);
  const EV = [
    { id: 'ev_footprint', name: 'Muddy Footprint', room: 'hall', x: 0.5, z: -4.2, y: 0.04, type: 'print', s: 0.6,
      desc: 'A large boot print on the hallway runner, dried to a crust. The mud is the sandy yellow of the north greenhouse path.',
      obs: 'The mud is dry and crumbling. It was left hours ago, long before tonight\'s rain started.',
      rel: 'Thomas Reed says he never entered the mansion. This print says he did, but earlier in the evening, not at the time of death.',
      links: ['Thomas Reed', 'Damaged Window Latch'] },
    { id: 'ev_watch', name: 'Broken Wristwatch', room: 'study', x: -1.2, z: -3.2, y: 0.03, type: 'watch', s: 0.35,
      desc: 'Alexander\'s gold wristwatch. The crystal is cracked and the hands are frozen at 11:20.',
      obs: 'The glass is smashed outward, as if he fell against the desk. The medical report puts his death near 12:30.',
      rel: 'Contradicts the official time of death, and the report that Dr. Cross signed.',
      links: ['Dr. Samuel Cross', 'Heart Medication Bottle'] },
    { id: 'ev_letter', name: 'Torn Letter', room: 'study', x: 0.7, z: -5.9, y: 0.03, type: 'paper', s: 0.4, col: 0xd8c8a0,
      desc: 'Half a letter to his lawyer, charred at the edges: "...the estate accounts do not add up. I will confront the person responsible tomorrow morning..." The name has burned away.',
      obs: 'Someone tried to burn it. Only a person who knew what it said would bother.',
      rel: 'Motive: someone with access to the accounts was about to be exposed.',
      links: ['Financial Ledger', 'Eleanor Hayes'] },
    { id: 'ev_glass', name: 'Brandy Glass', room: 'study', x: -0.6, z: -5.0, y: 0.82, type: 'glass', s: 0.3,
      desc: 'A crystal glass with a sticky amber film and a bitter white residue at the bottom.',
      obs: 'Wiped clean on the outside, but not inside or on the rim. It smells faintly medicinal.',
      rel: 'The drink was tampered with, and someone cleaned up afterwards.',
      links: ['Heart Medication Bottle', 'Dinner Seating Note'] },
    { id: 'ev_latch', name: 'Damaged Window Latch', room: 'study', x: -2.6, z: -6.93, y: 1.5, type: 'latch', s: 0.4,
      desc: 'The study window latch is bent as if forced open.',
      obs: 'The brass filings lie on the inside sill, not the outside. It was forced from within.',
      rel: 'A staged break-in. The person who did this was already inside the house.',
      links: ['Muddy Footprint', 'Original Study Key'] },
    { id: 'ev_prescription', name: 'Heart Medication Bottle', room: 'bedroom', x: -0.5, z: -6.4, y: 0.62, type: 'bottle', s: 0.25,
      desc: 'A prescription from Dr. Cross for Alexander\'s heart condition. It was refilled yesterday, yet it is nearly empty.',
      obs: 'A month\'s supply should not vanish in a day. Dozens of tablets are missing.',
      rel: 'The likely poison source. Cross prescribed it, which makes him an obvious but possibly misleading suspect.',
      links: ['Dr. Samuel Cross', 'Brandy Glass', 'Concealed Vial'] },
    { id: 'ev_photo', name: 'Hidden Photograph', room: 'bedroom', x: 2.9, z: -2.5, y: 0.5, type: 'photo', s: 0.35,
      desc: 'A photograph tucked under the chest lid: the secretary Eleanor Hayes shaking hands with a stranger outside a bank. On the back, in Alexander\'s hand: "Who is he? Ask her."',
      obs: 'He was quietly investigating someone close to him in his last days.',
      rel: 'Alexander suspected financial dealings outside the household.',
      links: ['Eleanor Hayes', 'Financial Ledger'] },
    { id: 'ev_seating', name: 'Dinner Seating Note', room: 'dining', x: 1.0, z: -3.5, y: 0.82, type: 'paper', s: 0.3, col: 0xe2d6b4,
      desc: 'Handwritten notes on the evening: "10:15 V. and D. quarrel in the east hall. 10:30 Doctor leaves table for a telephone call. 10:40 brandy to the study, as always."',
      obs: 'A careful schedule of who was where. It does not say who carried the brandy.',
      rel: 'Timeline: the brandy reached the study at 10:40. Daniel\'s quarrel and Cross\'s call are both earlier.',
      links: ['Brandy Glass', 'Timeline'] },
    { id: 'ev_ledger', name: 'Financial Ledger', room: 'library', x: -1.8, z: -1.6, y: 0.72, type: 'ledger', s: 0.35,
      desc: 'The estate ledger. Over two years, 240,000 pounds were moved to a shell company. The approvals carry Alexander\'s signature, but the loops of the "A" are wrong.',
      obs: 'Forged. Whoever prepared these handled his paperwork every day.',
      rel: 'Motive: fraud that Alexander had just discovered.',
      links: ['Torn Letter', 'Hidden Photograph', 'Victoria Blackwood'] },
    { id: 'ev_code', name: 'Coded Note', room: 'library', x: 3.25, z: -3.5, y: 1.3, type: 'paper', s: 0.3, col: 0xcab98a,
      desc: 'A folded note wedged into a shelf. Every word is scrambled by the same letter shift.',
      obs: 'A simple cipher. Alexander began all his letters with the word THE.',
      rel: 'Solving it opens the way to the basement.',
      links: ['Basement'] },
    { id: 'ev_key', name: 'Original Study Key', room: 'basement', x: 2.5, z: -5.0, y: 1.0, type: 'key', s: 0.3,
      desc: 'A brass key stamped STUDY, hidden in a tobacco tin. The key found in the study door was a replica.',
      obs: 'Someone locked the door from outside with this, then left the replica inside to fake a locked room.',
      rel: 'Explains the locked room: the killer had access to the original keys.',
      links: ['Damaged Window Latch', 'Eleanor Hayes'] },
    { id: 'ev_vial', name: 'Concealed Vial', room: 'basement', x: -2.5, z: -6.2, y: 0.5, type: 'vial', s: 0.3,
      desc: 'An empty glass vial with crushed-tablet dust, wrapped in a handkerchief embroidered with the initials E.H.',
      obs: 'Hidden under the crates. A handkerchief is easy to take, so the monogram alone proves little.',
      rel: 'Links the poison to a person, but it needs supporting evidence.',
      links: ['Heart Medication Bottle', 'Eleanor Hayes'] }
  ];

  /* ---------- State ---------- */
  const cs = () => { const d = S.data; if (!d.case1 || !Array.isArray(d.case1.collected)) d.case1 = { collected: [], decoded: false }; return d.case1; };
  const has = id => cs().collected.includes(id);

  /* ---------- Procedural evidence meshes ---------- */
  function makeMesh(type, col, mats) {
    const g = new T.Group(), gold = 0xc9a24b;
    const add = (geo, c, x, y, z, o) => {
      const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0.15, emissive: 0xc9a24b, emissiveIntensity: 0.06 }, o));
      mats.push(m); const k = new T.Mesh(geo, m); k.position.set(x || 0, y || 0, z || 0); g.add(k); return k;
    };
    const cyl = (r, h, n) => new T.CylinderGeometry(r, r, h, n || 16), bx = (w, h, d) => new T.BoxGeometry(w, h, d);
    let k;
    switch (type) {
      case 'watch': add(cyl(0.4, 0.1, 24), gold, 0, 0.05); add(cyl(0.32, 0.12, 24), 0xe8e0c8, 0, 0.05);
        add(bx(0.5, 0.05, 0.22), 0x3a2314, -0.68, 0.03).rotation.y = 0.3; add(bx(0.5, 0.05, 0.22), 0x3a2314, 0.66, 0.03); break;
      case 'paper': add(bx(1, 0.03, 0.7), col, 0, 0.02); add(bx(0.5, 0.03, 0.4), col, 0.3, 0.05, 0.1).rotation.y = 0.4; break;
      case 'glass': add(cyl(0.25, 0.5), 0xaed0e0, 0, 0.25, 0, { transparent: true, opacity: 0.6 }); add(cyl(0.2, 0.06), 0xcfc7a0, 0, 0.05, 0); break;
      case 'latch': add(bx(0.9, 0.5, 0.06), 0x2a2c30, 0, 0.25, 0); add(bx(0.5, 0.08, 0.08), gold, 0.1, 0.3, 0.08).rotation.z = 0.5; break;
      case 'print': add(cyl(0.5, 0.02, 20), 0x4a3a22, 0, 0.01, 0).scale.z = 1.7; break;
      case 'photo': add(bx(0.8, 0.03, 0.6), 0xe8e0cc, 0, 0.02); add(bx(0.7, 0.035, 0.5), 0x555048, 0, 0.022, 0); break;
      case 'bottle': add(cyl(0.22, 0.6), 0xb06a20, 0, 0.3, 0, { transparent: true, opacity: 0.8 }); add(cyl(0.24, 0.15), 0xe8e0c8, 0, 0.67, 0); break;
      case 'ledger': add(bx(0.9, 0.15, 0.65), 0x5a1a1a, 0, 0.08); add(bx(0.85, 0.12, 0.6), 0xe8e0cc, 0.03, 0.08, 0); break;
      case 'key': add(new T.TorusGeometry(0.17, 0.045, 8, 16), gold, -0.4, 0.06, 0).rotation.x = Math.PI / 2;
        add(bx(0.75, 0.06, 0.06), gold, 0.05, 0.06, 0); add(bx(0.08, 0.06, 0.16), gold, 0.3, 0.06, 0.07); break;
      case 'vial': add(bx(0.9, 0.02, 0.9), 0xe6e0d0, 0, 0.01, 0); k = add(cyl(0.1, 0.5, 10), 0xd0e8e0, 0, 0.1, 0, { transparent: true, opacity: 0.65 }); k.rotation.z = Math.PI / 2; break;
      default: add(bx(0.5, 0.5, 0.5), gold, 0, 0.25, 0);
    }
    return g;
  }

  /* ---------- Basement room + evidence placement ---------- */
  buildRoom('basement', 'Basement', 360, [[1.2, 1, 1.2, 2.5, -5, 'wood'], [1.2, 0.5, 1, -2.5, -6.2, 'wood'], [1, 1.8, 0.8, -3.4, -2, 'stone']]);
  const bl = LOCS.basement.group.children.find(c => c.isPointLight); if (bl) bl.intensity = 0.7;
  Object.keys(LOCS).forEach(k => { LOCS[k].msg = 'Objects that glow can be examined. Press E.'; });
  const win = new T.Mesh(new T.PlaneGeometry(1.4, 1.8), new T.MeshBasicMaterial({ color: 0x0a1426 }));
  win.position.set(-2.6, 1.8, -6.98); LOCS.study.group.add(win);

  EV.forEach(ev => {
    const L = LOCS[ev.room]; ev.L = L; ev.mats = [];
    const m = makeMesh(ev.type, ev.col, ev.mats); m.scale.setScalar(ev.s); m.position.set(ev.x, ev.y, ev.z); L.group.add(m); ev.mesh = m;
    if (has(ev.id)) { m.visible = false; return; }
    ev.act = { x: ev.x, z: ev.z, r: 1.4, text: 'Press E to Examine', go: () => openEv(ev) }; L.acts.push(ev.act);
  });

  function syncBasement() {
    const a = LOCS.hall.acts.find(x => /basement/i.test(x.text)); if (!a) return;
    if (cs().decoded) { a.text = 'Press E to open the basement door'; a.go = () => enterRoom('basement', 1, -20); }
    else { a.text = 'Press E to try the basement door'; a.go = null; a.info = 'The basement door is locked. The answer may be written somewhere in this house.'; }
  }
  syncBasement();

  /* ---------- UI (injected, no HTML edits needed) ---------- */
  const css = document.createElement('style');
  css.textContent = '#ev-ov{position:fixed;inset:0;z-index:18;display:none;align-items:center;justify-content:center;background:rgba(4,6,11,.84)}#ev-ov.on{display:flex}' +
    '.evp{width:min(880px,94vw);max-height:90vh;overflow:auto;background:linear-gradient(160deg,#1a1d26,#0f1219);border:1px solid rgba(201,162,75,.45);padding:26px 30px;color:var(--ink)}' +
    '#ev-detail,#ev-list-view{display:none}#ev-detail.on{display:flex;gap:26px;flex-wrap:wrap}#ev-list-view.on{display:block}' +
    '#ev-cv{width:240px;height:240px;background:radial-gradient(#2a2418,#0c0a08);border:1px solid rgba(201,162,75,.4)}' +
    '.evt{flex:1;min-width:260px}.evt h2,#ev-list-view h2{font-family:var(--display);font-size:1.9rem;color:var(--paper);margin:0}' +
    '.evt h3{font-family:var(--display);color:var(--gold);margin:14px 0 4px}.evt p{margin:0}#ev-loc,#ev-links{font-size:.85rem;color:var(--gold);margin-top:8px}' +
    '#ev-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin:14px 0}' +
    '#ev-puz{margin-top:14px;padding-top:10px;border-top:1px dashed rgba(201,162,75,.35)}#ev-puz input{width:70px;background:#14171f;color:var(--paper);border:1px solid var(--gold);padding:5px;margin:0 8px}' +
    '#ev-cipher,#ev-plain{font-family:monospace;word-break:break-word;margin-top:8px}#ev-plain{white-space:pre-wrap;color:var(--gold)}#ev-msg{color:var(--gold);margin-top:10px}' +
    '#ev-count{position:absolute;bottom:20px;left:28px;max-width:70vw;color:var(--paper);text-shadow:0 2px 8px #000}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend',
    '<div id="ev-ov"><div class="evp"><div id="ev-list-view"><h2>Evidence inventory</h2><div id="ev-grid"></div><button class="btn" id="ev-list-close">Close</button></div>' +
    '<div id="ev-detail"><canvas id="ev-cv" width="240" height="240"></canvas><div class="evt"><h2 id="ev-name"></h2><div id="ev-loc"></div><p id="ev-desc" style="margin-top:10px"></p>' +
    '<h3>Detective\'s observation</h3><p id="ev-obs"></p><h3>Why it matters</h3><p id="ev-rel"></p><div id="ev-links"></div>' +
    '<div id="ev-puz" style="display:none"><div>Coded text:</div><div id="ev-cipher"></div><div style="margin-top:8px">Letter shift<input type="number" id="ev-shift" min="1" max="25" value="1"><button class="btn" id="ev-decode">Decode</button></div><div id="ev-plain"></div></div>' +
    '<div id="ev-msg"></div><div class="row"><button class="btn primary" id="ev-collect">Collect evidence</button><button class="btn" id="ev-close">Close</button></div></div></div></div></div>');
  $('hud').insertAdjacentHTML('beforeend', '<div id="ev-count"></div>');
  const ib = document.createElement('button'); ib.className = 'btn'; ib.textContent = 'Evidence inventory';
  $('lock').insertBefore(ib, $('lock-exit'));

  /* ---------- Mini 3D close-up ---------- */
  const mini = { r: null, scene: null, cam: null, obj: null, raf: 0 };
  function miniShow(ev) {
    try {
      if (!mini.r) {
        mini.r = new T.WebGLRenderer({ canvas: $('ev-cv'), antialias: true, alpha: true }); mini.r.setSize(240, 240, false);
        mini.scene = new T.Scene(); mini.cam = new T.PerspectiveCamera(40, 1, 0.1, 20); mini.cam.position.set(0, 1.1, 2.4); mini.cam.lookAt(0, 0.2, 0);
        mini.scene.add(new T.AmbientLight(0xffffff, 0.8)); const l = new T.DirectionalLight(0xffe0b0, 1.2); l.position.set(2, 3, 2); mini.scene.add(l);
      }
      if (mini.obj) mini.scene.remove(mini.obj);
      mini.obj = makeMesh(ev.type, ev.col, []); mini.obj.rotation.x = 0.5; mini.scene.add(mini.obj);
      cancelAnimationFrame(mini.raf);
      const loop = () => { mini.obj.rotation.y += 0.012; mini.r.render(mini.scene, mini.cam); mini.raf = requestAnimationFrame(loop); }; loop();
    } catch (e) { /* close-up unavailable, panel still works */ }
  }

  /* ---------- Panel logic ---------- */
  let cur = null, open = false, fromList = false;
  function chime() {
    const A = C.Audio; if (!A.ctx) return; const t = A.ctx.currentTime;
    [660, 990].forEach((f, i) => { const o = A.ctx.createOscillator(), g = A.ctx.createGain(), s = t + i * 0.12;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.25, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.5);
      o.connect(g); g.connect(A.sfx); o.start(s); o.stop(s + 0.55); });
  }
  function updateCount() {
    const n = EV.filter(e => has(e.id)).length, d = cs().decoded;
    const obj = n < 3 ? 'Find at least three clues.' : !d ? 'Something is locked downstairs. Keep searching.' : n < EV.length ? 'Search every room, including the basement.' : 'All evidence found. Interviews arrive in Phase 5.';
    $('ev-count').textContent = 'Evidence ' + n + '/' + EV.length + '  |  ' + obj + '  |  I = inventory';
  }
  function begin() {
    if (open) return; open = true; Game.state = 'examine';
    if (document.pointerLockElement) document.exitPointerLock();
    $('lock').classList.remove('on'); $('ev-ov').classList.add('on');
  }
  function end() {
    open = false; $('ev-ov').classList.remove('on'); cancelAnimationFrame(mini.raf); Game.state = 'free';
    $('lock-title').textContent = 'Resume'; $('lock').classList.add('on');
  }
  function showList() {
    fromList = false; $('ev-detail').classList.remove('on'); $('ev-list-view').classList.add('on');
    const grid = $('ev-grid'); grid.innerHTML = ''; const got = EV.filter(e => has(e.id));
    if (!got.length) grid.textContent = 'No evidence collected yet. Objects that glow can be examined.';
    got.forEach(ev => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = ev.name;
      b.addEventListener('click', () => { fromList = true; detail(ev, true); }); grid.appendChild(b); });
  }
  function detail(ev, viewOnly) {
    cur = ev; $('ev-list-view').classList.remove('on'); $('ev-detail').classList.add('on');
    $('ev-name').textContent = ev.name; $('ev-loc').textContent = 'Found in: ' + ROOMS[ev.room];
    $('ev-desc').textContent = ev.desc; $('ev-obs').textContent = ev.obs; $('ev-rel').textContent = ev.rel;
    $('ev-links').textContent = 'Connects to: ' + ev.links.join(', '); $('ev-msg').textContent = '';
    $('ev-collect').style.display = (viewOnly || has(ev.id)) ? 'none' : '';
    $('ev-close').textContent = fromList ? 'Back to inventory' : 'Close';
    const puz = ev.id === 'ev_code'; $('ev-puz').style.display = puz ? '' : 'none';
    if (puz) { $('ev-cipher').textContent = CIPHER; $('ev-plain').textContent = cs().decoded ? PLAIN : ''; if (cs().decoded) $('ev-shift').value = 3; }
    miniShow(ev);
  }
  function openEv(ev) { begin(); fromList = false; detail(ev, false); }

  $('ev-collect').addEventListener('click', () => {
    if (!cur || has(cur.id)) return;
    cs().collected.push(cur.id); S.data.tokens = (S.data.tokens || 0) + 10; S.write();
    cur.mesh.visible = false; cur.L.acts = cur.L.acts.filter(a => a !== cur.act);
    $('ev-collect').style.display = 'none'; $('ev-msg').textContent = 'Added to your evidence inventory. +10 Case Tokens.';
    chime(); updateCount();
  });
  $('ev-decode').addEventListener('click', () => {
    const n = parseInt($('ev-shift').value, 10) || 0, out = shift(CIPHER, -n), box = $('ev-plain');
    if (out === PLAIN) {
      box.textContent = out;
      if (!cs().decoded) { cs().decoded = true; S.data.tokens = (S.data.tokens || 0) + 25; S.write(); syncBasement(); updateCount(); chime();
        box.textContent += '\n\nA small cellar key falls out from behind the note. The basement is now open. +25 Case Tokens.'; }
    } else box.textContent = out + '\n\nStill gibberish. Alexander began every letter with the word THE.';
  });
  $('ev-close').addEventListener('click', () => { if (fromList) showList(); else end(); });
  $('ev-list-close').addEventListener('click', end);
  ib.addEventListener('click', () => { begin(); showList(); });

  /* Capture-phase keys so Esc closes the panel instead of leaving the game */
  window.addEventListener('keydown', e => {
    if (open) {
      if (e.code === 'Escape' || e.code === 'KeyI') {
        e.stopImmediatePropagation(); e.preventDefault();
        if (e.code === 'Escape' && $('ev-detail').classList.contains('on') && fromList) showList(); else end();
      }
      return;
    }
    if (e.code === 'KeyI' && Game.active && Game.state === 'free' && document.pointerLockElement === cv) { begin(); showList(); }
  }, true);

  /* Glow on nearby evidence */
  const prevUpdate = Game.update;
  Game.update = function (dt, t) {
    prevUpdate.call(this, dt, t);
    if (this.state !== 'free') return;
    const id = Object.keys(LOCS).find(k => LOCS[k].group.visible); if (!id) return;
    EV.forEach(ev => {
      if (ev.room !== id || !ev.mesh.visible) return;
      const near = Math.hypot(P.x - ev.x, P.z - ev.z) < 3, k = near ? 0.35 + 0.25 * Math.sin(t * 4) : 0.06;
      ev.mats.forEach(m => { m.emissiveIntensity = k; });
    });
  };

  /* Visible beacons + bigger objects so evidence is easy to spot */
  EV.forEach(ev => {
    ev.mesh.scale.multiplyScalar(2.2);
    const orb = new T.Mesh(new T.OctahedronGeometry(0.13), new T.MeshBasicMaterial({ color: 0xffd36a }));
    orb.position.set(ev.x, ev.y + 0.95, ev.z);
    const beam = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.8, 6), new T.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0.45 }));
    beam.position.set(0, -0.5, 0); orb.add(beam);
    ev.L.group.add(orb); ev.beacon = orb;
  });
  const beaconUpdate = Game.update;
  Game.update = function (dt, t) {
    beaconUpdate.call(this, dt, t);
    EV.forEach(ev => {
      if (!ev.beacon) return;
      ev.beacon.visible = ev.mesh.visible;
      ev.beacon.position.y = ev.y + 0.95 + Math.sin(t * 2.5 + ev.x) * 0.06;
      ev.beacon.rotation.y = t * 2;
    });
  };

  updateCount();
})();