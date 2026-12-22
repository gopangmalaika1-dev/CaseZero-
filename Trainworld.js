/* CASEZERO trainworld.js: snowy station platform + train corridor for Case 005 (The Last Train).
   Load right after caseworld.js and BEFORE casengine.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P2 || !C.P3) { console.warn('trainworld needs game.js and phase3.js first.'); return; }
  const { LOCS, P } = C.P3, prevEnter = C.P3.enterRoom, { Game } = C.P2, World = C.World, scene = World.scene, T = THREE, R = World.renderer, PI = Math.PI;
  const low = (C.Save.data.settings.quality || 'high') === 'low';
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o));
  const box = (g, w, h, d, x, y, z, hex) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), M(hex)); b.position.set(x, y, z); g.add(b); return b; };
  const bas = (hex, op) => new T.MeshBasicMaterial({ color: hex, transparent: op < 1, opacity: op, side: T.DoubleSide, depthWrite: op >= 1 });
  const glowT = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })());
  const glow = (g, x, y, z, w, h, hex, op, rx, ry) => { const m = new T.MeshBasicMaterial({ map: glowT, color: hex, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
    const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx === undefined ? -PI / 2 : rx, ry || 0, 0); g.add(o); return o; };
  const lamp = (g, x, y, z, hex, range) => { const l = new T.PointLight(hex, 1.0, range); l.position.set(x, y, z); g.add(l);
    const b = new T.Mesh(new T.SphereGeometry(0.1, 8, 8), new T.MeshBasicMaterial({ color: hex })); b.position.set(x, y, z); g.add(b); };
  function label(g, text, x, y, z, ry, w) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const k = c.getContext('2d');
    k.fillStyle = '#1a1208'; k.fillRect(0, 0, 512, 96); k.strokeStyle = '#c9a24b'; k.lineWidth = 6; k.strokeRect(3, 3, 506, 90);
    k.fillStyle = '#e9e1cf'; k.font = 'bold ' + Math.min(40, Math.floor(470 / (text.length * 0.62))) + 'px Georgia'; k.textAlign = 'center'; k.fillText(text, 256, 62);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * 96 / 512), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  }
  const newGroup = ox => { const g = new T.Group(); g.position.set(ox, 0, 0); g.visible = false; scene.add(g); return g; };
  const D = { start: 'sleeper', rooms: ['sleeper', 'dining'], labels: ["SIR AUBREY'S COMPARTMENT", 'THE DINING CAR'], extId: 'c5ext', hubId: 'c5hub', extOx: 1040, hubOx: 1080 };
  const extra = { snow: null, scenery: null };

  function buildExterior() {
    const g = newGroup(D.extOx), ground = new T.Mesh(new T.PlaneGeometry(90, 90), M(0x1a1e26)); ground.rotation.x = -PI / 2; ground.position.set(0, 0, -14); g.add(ground);
    box(g, 0.2, 0.03, 30, 3.6, 0.03, -13, 0xc9a24b);                                                                                  /* platform edge line */
    box(g, 6, 3.7, 26, 7, 2.1, -19, 0x2a2f3a); box(g, 6.2, 0.4, 26.2, 7, 4.15, -19, 0x14161c); box(g, 6, 0.5, 26, 7, 0.45, -19, 0x0e0f14);   /* carriage, roof, chassis */
    for (let i = 0; i < 6; i++) { const w = new T.Mesh(new T.PlaneGeometry(1.4, 1.0), bas(0xffc070, 1)); w.position.set(3.98, 2.5, -8 - i * 3.6); w.rotation.y = -PI / 2; g.add(w); }
    box(g, 0.06, 2.6, 1.3, 3.98, 1.5, -22, 0x1a1a1f); glow(g, 3.5, 1.6, -22, 2.5, 3.2, 0xffb060, 0.5, 0, -PI / 2);                  /* open carriage door with warm light */
    box(g, 5.4, 4.4, 8, 6.8, 2.4, -34, 0x1a1c22); const ch = new T.Mesh(new T.CylinderGeometry(0.5, 0.65, 2, 8), M(0x0e0f14)); ch.position.set(6.8, 5.6, -32); g.add(ch);
    [0, 1, 2].forEach(i => glow(g, 6.8 + i * 0.6, 7 + i * 1.3, -32, 2.6 + i, 2.6 + i, 0xdde6f0, 0.22 - i * 0.05, 0));              /* steam */
    glow(g, 4.4, 2.2, -29.5, 3, 3, 0xfff1c8, 0.55, 0);
    box(g, 9.5, 0.25, 30, -1.2, 4.6, -14, 0x20242c); [-4, -12, -20].forEach(z => [-5.4, 3.0].forEach(x => { const p = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 4.6, 6), M(0x2a2f3a)); p.position.set(x, 2.3, z); g.add(p); }));
    label(g, 'WHISTLE JUNCTION', -2.2, 3.5, -12, 0, 3.4);
    [-8, -20].forEach(z => { box(g, 0.12, 3, 0.12, -3.6, 1.5, z, 0x1a1a1f); lamp(g, -3.6, 3.1, z, 0xffa850, 11); glow(g, -3.6, 0.05, z, 6, 6, 0xffa850, 0.45); });
    box(g, 2.2, 0.5, 0.6, -4.6, 0.4, -15, 0x4a3420); box(g, 2.2, 0.8, 0.12, -4.6, 0.9, -15.3, 0x4a3420);
    if (!low) { const n = 380, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([-6 + Math.random() * 12, Math.random() * 12, -27 + Math.random() * 30], i * 3);
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      extra.snow = new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); extra.snow.frustumCulled = false; g.add(extra.snow); }
    LOCS[D.extId] = { name: 'Whistle Junction: The Platform', ox: D.extOx, group: g, b: [-5.7, -24, 3.6, 2], c: [], msg: 'The night express waits in the snow. Walk to the open carriage door.',
      acts: [{ x: 3.2, z: -22, r: 2.4, text: 'Press E to board the train', go: () => toLoc(D.hubId, { x: 0, z: -1.5, yaw: 0 }) }] };
  }
  function buildCorridor() {
    const g = newGroup(D.hubOx), len = 18, wood = 0x3a2418;
    box(g, 2.8, 0.1, len + 1, 0, -0.05, -len / 2 + 0.5, 0x2a1c12); box(g, 1, 0.02, len - 1, 0, 0.02, -len / 2, 0x5a1a1a); box(g, 2.8, 0.1, len + 1, 0, 3.05, -len / 2 + 0.5, 0x2a2018);
    [-1, 1].forEach(s => box(g, 0.2, 3.1, len + 1, s * 1.4, 1.55, -len / 2 + 0.5, wood)); box(g, 2.8, 3.1, 0.2, 0, 1.55, -len - 0.1, wood); box(g, 2.8, 3.1, 0.2, 0, 1.55, 1.1, wood);
    box(g, 0.05, 0.05, len - 1, 1.25, 1.0, -len / 2, 0xc9a24b);                                                                       /* brass handrail */
    box(g, 1.2, 2.6, 0.08, 0, 1.3, 0.95, 0x2a1810);
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 64; const k = sc.getContext('2d'); k.fillStyle = '#0a1428'; k.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 26; i++) { k.fillStyle = 'rgba(255,' + (200 + Math.floor(Math.random() * 55)) + ',140,' + (0.4 + Math.random() * 0.5) + ')'; k.fillRect(Math.random() * 256, 8 + Math.random() * 48, 2 + Math.random() * 3, 2 + Math.random() * 2); }
    k.fillStyle = 'rgba(255,255,255,.18)'; k.fillRect(0, 40, 256, 2); const tx = new T.CanvasTexture(sc); tx.wrapS = T.RepeatWrapping; extra.scenery = tx;
    [-2.5, -7.5, -13.5, -16].forEach(z => { const w = new T.Mesh(new T.PlaneGeometry(1.4, 1.0), new T.MeshBasicMaterial({ map: tx })); w.position.set(1.29, 1.7, z); w.rotation.y = -PI / 2; g.add(w); box(g, 0.06, 1.2, 1.6, 1.3, 1.7, z, 0x8a6a2a); });
    [-4, -12].forEach(z => { lamp(g, 0, 2.8, z, 0xffb060, 8); glow(g, 0, 0.05, z, 3.4, 5, 0xffb060, 0.4); });
    const acts = [{ x: 0, z: 0.95, r: 1.6, text: 'Press E to step off the train', go: () => toLoc(D.extId, { x: 3.0, z: -21.6, yaw: PI / 2 }) }];
    D.rooms.forEach((id, i) => { const side = i % 2 === 0 ? -1 : 1, z = -5 - 5 * i;
      box(g, 0.06, 2.5, 1.2, side * 1.36, 1.25, z, 0x1b1210); box(g, 0.05, 0.12, 0.12, side * 1.32, 1.1, z + 0.4, 0xc9a24b); label(g, D.labels[i], side * 1.27, 2.7, z, -side * PI / 2, 1.5);
      acts.push({ x: side * 1.2, z, r: 1.6, text: 'Press E to open ' + D.labels[i].toLowerCase(), go: () => toLoc(id, null) }); });
    LOCS[D.hubId] = { name: 'The Northern Star: The Corridor', ox: D.hubOx, group: g, b: [-1.0, -len, 1.0, 0.9], c: [], msg: 'The train sways gently. Two doors lead to the carriages you can search.', acts };
  }
  let ready = false;
  function ensure() {
    if (ready) return; ready = true; buildExterior(); buildCorridor();
    D.rooms.forEach((id, i) => { const L = LOCS[id]; if (!L) return; const side = i % 2 === 0 ? -1 : 1, z = -5 - 5 * i;
      L.acts[0] = { x: 0, z: 0, r: 1.6, text: 'Press E to return to the hallway', go: () => toLoc(D.hubId, { x: side * 0.45, z, yaw: side * PI / 2 }) }; });
  }
  let pending = null;
  function toLoc(id, spawn) { pending = spawn ? { loc: id, x: spawn.x, z: spawn.z, yaw: spawn.yaw } : null; prevEnter(id, 0, 0); }
  C.P3.enterRoom = function (id) { if (id === D.start) { ensure(); return toLoc(D.extId, { x: 0, z: -1, yaw: 0 }); } return prevEnter.apply(this, arguments); };

  const here = () => Object.keys(LOCS).find(k => LOCS[k].group.visible) || null;
  const prevU = Game.update;
  Game.update = function (dt, t) {
    prevU.call(this, dt, t);
    const k = here(); if (!k || !ready) return;
    if (pending && k === pending.loc) { P.x = pending.x; P.z = pending.z; P.yaw = pending.yaw; P.pitch = 0; pending = null; }
    if (k !== D.extId && k !== D.hubId && D.rooms.indexOf(k) < 0) return;
    const out = k === D.extId, fog = scene.fog; if (fog) { fog.density = out ? 0.03 : 0.035; fog.color.set(out ? 0x0e1622 : 0x120c08); } R.setClearColor(out ? 0x080c14 : 0x0a0605);
    if (out && extra.snow) { const a = extra.snow.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= 1.3 * dt; a[i] += Math.sin(t + i) * 0.4 * dt; if (a[i + 1] < 0) a[i + 1] = 12; } extra.snow.geometry.attributes.position.needsUpdate = true; }
    if (k === D.hubId && extra.scenery) extra.scenery.offset.x += dt * 0.35;
  };
  C.trainWorld = D;
})();