/* CASEZERO PHASE 3: movement, pointer lock, collisions, room doors */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P2 || !C.World.ok) { console.warn('Phase 3: apply the one-line patch in game.js first.'); return; }
  const { Game, interior, setOutside, hud, prompt, fade, creak, footstep, OX } = C.P2;
  const T = THREE, World = C.World, cam = World.camera, scene = World.scene, cv = World.renderer.domElement;
  const $ = id => document.getElementById(id);
  const R = 0.3;

  /* ---------- Lock / pause overlay (injected, no HTML edits needed) ---------- */
  const st = document.createElement('style');
  st.textContent = '#lock{position:fixed;inset:0;z-index:15;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(4,6,11,.84);text-align:center;color:var(--paper);font-family:var(--display)}#lock.on{display:flex}#lock h2{font-size:2.4rem;margin:0}#lock p{font-family:var(--body);max-width:460px;margin:0;color:var(--ink)}#lock .btn{text-align:center;min-width:240px}';
  document.head.appendChild(st);
  const lockEl = document.createElement('div'); lockEl.id = 'lock';
  lockEl.innerHTML = '<h2 id="lock-title">Take control</h2><p>W A S D to move. Mouse to look. Shift to run. E to interact. I for inventory. Esc to pause.</p><button class="btn primary" id="lock-go">Click to continue</button><button class="btn" id="lock-exit">Exit to menu</button>';
  document.body.appendChild(lockEl);
  const showLock = t => { $('lock-title').textContent = t; lockEl.classList.add('on'); };

  /* ---------- Materials ---------- */
  function bookTex() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#1a100a'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) for (let x = 0; x < 126;) {
      const w = 6 + Math.random() * 8; g.fillStyle = `hsl(${Math.random() * 360},40%,${18 + Math.random() * 14}%)`;
      g.fillRect(x, y + 4, w - 1, 28); x += w;
    }
    return new T.CanvasTexture(c);
  }
  const M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const mats = { wood: M(0x3a2314), dark: M(0x1b1210), cloth: M(0x6e1018), stone: M(0x55535a), white: M(0xd8d2c4),
    wall: M(0x2b2024), floor: M(0x4a2e1a), gold: M(0xc9a24b, { metalness: 0.7, roughness: 0.4 }), shelf: M(0xffffff, { map: bookTex() }) };

  /* ---------- Locations ---------- */
  const LOCS = {};
  LOCS.hall = {
    name: 'Blackwood Manor: Main Hallway', ox: OX, group: interior, b: [-2.4, -25.3, 2.4, 0.9],
    c: [[-2.1, -9.5], [2.1, -9], [-2.1, -2.5], [2.1, -2.5]].map(([x, z]) => [x - 0.25, z - 0.45, x + 0.25, z + 0.45]),
    msg: 'Five doors line the hall. The basement door is locked.', acts: []
  };
  function buildRoom(id, name, ox, furn, extra) {
    const g = new T.Group(); g.position.set(ox, 0, 0); g.visible = false; scene.add(g);
    const b = (w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
    b(8, 0.1, 7, 0, -0.05, -3.5, mats.floor); b(8, 0.1, 7, 0, 3.65, -3.5, mats.dark);
    b(0.2, 3.6, 7, -4.1, 1.8, -3.5, mats.wall); b(0.2, 3.6, 7, 4.1, 1.8, -3.5, mats.wall);
    b(8.4, 3.6, 0.2, 0, 1.8, -7.1, mats.wall); b(8.4, 3.6, 0.2, 0, 1.8, 0.1, mats.wall);
    b(1.5, 2.8, 0.08, 0, 1.4, -0.05, mats.wood); b(0.1, 0.1, 0.1, 0.5, 1.3, -0.12, mats.gold);
    const cols = [];
    furn.forEach(([w, h, d, x, z, m]) => { b(w, h, d, x, h / 2, z, mats[m]); cols.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); });
    const l = new T.PointLight(0xffb060, 1.3, 14); l.position.set(0, 3, -3.5); g.add(l);
    if (extra) extra(b, g);
    LOCS[id] = { name: 'Blackwood Manor: ' + name, ox, group: g, b: [-4, -7, 4, 0], c: cols,
      msg: 'Look around. Objects that glow can be examined.',
      acts: [{ x: 0, z: 0, r: 1.6, text: 'Press E to return to the hallway', go: () => exitRoom(id) }] };
  }
  buildRoom('study', 'Study', 240, [
    [2.4, 0.8, 1.1, 0, -5, 'wood'], [0.5, 0.9, 0.5, 0, -3.9, 'dark'], [0.6, 2.8, 5, -3.6, -3.5, 'shelf'],
    [0.6, 2.8, 5, 3.6, -3.5, 'shelf'], [2, 1.6, 0.7, 0, -6.6, 'stone']],
    (b, g) => { b(3, 0.02, 2.4, 0, 0.02, -3, mats.cloth);
      const f = new T.PointLight(0xff5a20, 1.2, 7); f.position.set(0, 0.8, -5.9); g.add(f);
      b(1.2, 0.8, 0.05, 0, 0.5, -6.22, new T.MeshBasicMaterial({ color: 0xff7a30 })); });
  buildRoom('bedroom', "Victim's Bedroom", 270, [
    [2, 0.6, 2.2, -2, -5.5, 'cloth'], [0.5, 0.6, 0.5, -0.5, -6.4, 'wood'], [1.6, 2.6, 0.7, 2.8, -6.5, 'wood'], [0.8, 0.5, 1.4, 2.9, -2.5, 'dark']],
    (b) => { b(0.8, 0.15, 0.5, -2, 0.65, -6.4, mats.white); });
  buildRoom('dining', 'Dining Room', 300, [
    [5, 0.8, 1.6, 0, -3.5, 'wood'], [0.5, 0.9, 0.5, -1.8, -2.2, 'dark'], [0.5, 0.9, 0.5, 0, -2.2, 'dark'], [0.5, 0.9, 0.5, 1.8, -2.2, 'dark'],
    [0.5, 0.9, 0.5, -1.8, -4.8, 'dark'], [0.5, 0.9, 0.5, 0, -4.8, 'dark'], [0.5, 0.9, 0.5, 1.8, -4.8, 'dark']],
    (b, g) => { [-1.8, 0, 1.8].forEach(x => [-3.1, -3.9].forEach(z => {
      const p = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.03, 16), mats.white); p.position.set(x, 0.82, z); g.add(p); })); });
  buildRoom('library', 'Library', 330, [
    [0.6, 2.8, 5, -3.6, -3.5, 'shelf'], [0.6, 2.8, 5, 3.6, -3.5, 'shelf'], [0.6, 2.6, 3, 0, -4, 'shelf'], [1.2, 0.7, 0.8, -1.8, -1.6, 'wood']]);

  const door = (side, z, name, room) => ({ x: side * 2.3, z, r: 1.5, text: 'Press E to open the ' + name,
    go: () => enterRoom(room, side, z) });
  LOCS.hall.acts = [
    { x: 0, z: 0.95, r: 1.5, text: 'Press E to leave the mansion', go: () => leaveMansion() },
    door(-1, -6, 'Study', 'study'), door(-1, -13, "Victim's Bedroom", 'bedroom'),
    door(-1, -20, 'Dining Room', 'dining'), door(1, -6, 'Library', 'library'),
    { x: 2.3, z: -20, r: 1.5, text: 'Press E to try the basement door',
      go: null, info: 'The basement door is locked. There must be a key somewhere in this house.' }
  ];

  /* ---------- Player ---------- */
  const keys = new Set();
  const P = { x: 0, z: 0, yaw: 0, pitch: 0, t: 0, bob: 0, step: 0 };
  let loc = null, lastTxt = '';
  const pr = txt => { lastTxt = txt; prompt(txt); };
  function setLoc(id) {
    Object.keys(LOCS).forEach(k => { LOCS[k].group.visible = (k === id); });
    loc = id ? LOCS[id] : null;
    if (loc) hud(loc.name, loc.msg);
  }
  function blocked(x, z) {
    const b = loc.b;
    if (x < b[0] + R || x > b[2] - R || z < b[1] + R || z > b[3] - R) return true;
    return loc.c.some(c => x > c[0] - R && x < c[2] + R && z > c[1] - R && z < c[3] + R);
  }
  function move(dx, dz) {
    if (!blocked(P.x + dx, P.z)) P.x += dx;
    if (!blocked(P.x, P.z + dz)) P.z += dz;
  }
  function go(fn) {
    Game.state = 'busy'; pr(''); creak();
    fade(() => { Game.state = fn() || 'free'; });
  }
 function enterRoom(id, side, z) {
  go(() => {
    LOCS[id].ret = { side, z };
    setLoc(id);
    P.x = 0;
    P.z = -1.0;
    P.yaw = 0;
    P.pitch = 0;
  });
}
  function exitRoom(id) {
    go(() => { const r = LOCS[id].ret || { side: -1, z: -6 }; setLoc('hall'); P.x = r.side * 0.6; P.z = r.z; P.yaw = r.side * Math.PI / 2; P.pitch = 0; });
  }
  function leaveMansion() {
    go(() => {
      setOutside(true); setLoc(null);
      Game.a = new T.Vector3(0, 1.7, 8); Game.b = Game.a.clone(); Game.look = new T.Vector3(0, 3.5, 0); Game.sway = 0.3; Game.t = 1;
      hud('Blackwood Estate: Grounds', 'Objective: Enter the mansion.'); pr('Press E to enter the mansion');
      if (document.pointerLockElement) document.exitPointerLock();
      return 'door';
    });
  }

  /* ---------- Hook into the Phase 2 game object ---------- */
  const origUpdate = Game.update, origStop = Game.stop;
  Game.interact = function () {
    if (this.state === 'door') {
      go(() => { setOutside(false); setLoc('hall'); P.x = 0; P.z = -1.8; P.yaw = 0; P.pitch = 0; showLock('Take control'); });
    } else if (this.state === 'free' && this.target && document.pointerLockElement === cv) {
      if (this.target.go) this.target.go(); else hud(loc.name, this.target.info);
    }
  };
  Game.stop = function () {
    if (document.pointerLockElement) document.exitPointerLock();
    lockEl.classList.remove('on'); setLoc(null); keys.clear(); lastTxt = '';
    origStop.call(this);
  };
  Game.update = function (dt, t) {
    if (this.state !== 'free' || !loc) return origUpdate.call(this, dt, t);
    let moving = false, run = false;
    if (document.pointerLockElement === cv) {
      const f = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0), s = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
      if (f || s) {
        run = keys.has('ShiftLeft') || keys.has('ShiftRight');
        const sp = (run ? 4.4 : 2.6) * dt / Math.hypot(f, s), sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
        move((-sy * f + cy * s) * sp, (-cy * f - sy * s) * sp); moving = true;
      }
    }
    if (moving) {
      P.t += dt * (run ? 12 : 9); P.bob = Math.sin(P.t) * 0.035;
      P.step -= dt; if (P.step <= 0) { footstep(); P.step = run ? 0.32 : 0.5; }
    } else P.bob *= 0.9;
    cam.rotation.order = 'YXZ'; cam.rotation.set(P.pitch, P.yaw, 0);
    cam.position.set(loc.ox + P.x, 1.7 + P.bob, P.z);
    let best = null, bd = 1e9;
    loc.acts.forEach(a => { const d = Math.hypot(P.x - a.x, P.z - a.z); if (d < a.r && d < bd) { bd = d; best = a; } });
    this.target = best;
    const txt = best ? best.text : '';
    if (txt !== lastTxt) pr(txt);
  };

  /* ---------- Input ---------- */
  document.addEventListener('keydown', e => { keys.add(e.code); });
  document.addEventListener('keyup', e => { keys.delete(e.code); });
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('mousemove', e => {
    if (document.pointerLockElement !== cv || Game.state !== 'free') return;
    const k = 0.0022 * (C.Save.data.settings.sens || 1);
    P.yaw -= e.movementX * k; P.pitch = Math.max(-1.2, Math.min(1.2, P.pitch - e.movementY * k));
  });
  $('lock-go').addEventListener('click', () => {
    const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {});
  });
  $('lock-exit').addEventListener('click', () => Game.stop());
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === cv) lockEl.classList.remove('on');
    else { keys.clear(); if (Game.active && Game.state === 'free') showLock('Paused'); }
  });

  /* Hand-off to Phase 4 (phase4.js reads this) */
  window.CZ.P3 = { LOCS, buildRoom, enterRoom, P };
})();