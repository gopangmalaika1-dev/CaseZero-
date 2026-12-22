/* CASEZERO caseworld.js: gives Case 002, 003 and 004 an outdoor approach, a building and an entrance hallway (like Case 001).
   Load right after phase10.js, BEFORE case002.js and casengine.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P2 || !C.P3) { console.warn('caseworld needs game.js and phase3.js first.'); return; }
  const { LOCS, P } = C.P3, origEnter = C.P3.enterRoom, { Game } = C.P2, World = C.World, scene = World.scene, T = THREE, R = World.renderer;
  const low = (C.Save.data.settings.quality || 'high') === 'low';
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9 }, o));
  const box = (g, w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  const lamp = (g, x, y, z, col, range) => { const l = new T.PointLight(col, 1.0, range); l.position.set(x, y, z); g.add(l);
    const b = new T.Mesh(new T.SphereGeometry(0.1, 8, 8), new T.MeshBasicMaterial({ color: col })); b.position.set(x, y, z); g.add(b); };
  function label(g, text, x, y, z, ry, w) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const k = c.getContext('2d');
    k.fillStyle = '#1a1208'; k.fillRect(0, 0, 512, 96); k.strokeStyle = '#c9a24b'; k.lineWidth = 6; k.strokeRect(3, 3, 506, 90);
    k.fillStyle = '#e9e1cf'; k.font = 'bold ' + Math.min(40, Math.floor(470 / (text.length * 0.62))) + 'px Georgia'; k.textAlign = 'center'; k.fillText(text, 256, 62);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * 96 / 512), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  }
  const newGroup = ox => { const g = new T.Group(); g.position.set(ox, 0, 0); g.visible = false; scene.add(g); return g; };

  const WORLDS = [
    { start: 'boathouse', rooms: ['boathouse', 'gatehouse'], labels: ['The Boathouse', 'The Gatehouse'], pre: 'c2', extOx: 800, hubOx: 840, sign: 'BLACKWOOD BOATHOUSE',
      extName: 'Blackwood Estate: The Grounds', hubName: 'Blackwood Estate: The Lodge', wall: 0x3a3228, roof: 0x1a1410, tone: 0x2a2f3a, carpet: 0x1f3a4a, w: 15, h: 5, bd: 9 },
    { start: 'workshop', rooms: ['workshop', 'parlour'], labels: ['The Workshop', 'The Parlour'], pre: 'c3', extOx: 880, hubOx: 920, sign: 'HALE AND SON, CLOCKMAKERS',
      extName: 'Millbrook Lane: The Street', hubName: "Hale's Shop: The Passage", wall: 0x4a3a2c, roof: 0x241a14, tone: 0x3a2a24, carpet: 0x5a2a18, w: 9, h: 8, bd: 8 },
    { start: 'stage', rooms: ['stage', 'backstage'], labels: ['The Stage', 'The Backstage Rooms'], pre: 'c4', extOx: 960, hubOx: 1000, sign: 'THE GRAND MERIDIAN THEATRE',
      extName: 'The Meridian: The Forecourt', hubName: 'The Meridian: The Wings Corridor', wall: 0x3a2a38, roof: 0x14101a, tone: 0x2b1a2a, carpet: 0x6e1018, w: 20, h: 10, bd: 10 }
  ];
  const START = {}; WORLDS.forEach(d => { d.extId = d.pre + 'ext'; d.hubId = d.pre + 'hub'; START[d.start] = d; });

  function buildExterior(d) {
    const g = newGroup(d.extOx), wall = M(d.wall), roof = M(d.roof);
    const ground = new T.Mesh(new T.PlaneGeometry(90, 90), M(0x0d1410)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -14); g.add(ground);
    box(g, 3, 0.04, 26, 0, 0.02, -13, M(0x3a3a3f));
    box(g, d.w, d.h, d.bd, 0, d.h / 2, -26 - d.bd / 2, wall);
    const r = new T.Mesh(new T.ConeGeometry(Math.max(d.w, d.bd) * 0.78, d.h * 0.5, 4), roof); r.rotation.y = Math.PI / 4; r.position.set(0, d.h + d.h * 0.25, -26 - d.bd / 2); g.add(r);
    const win = new T.MeshBasicMaterial({ color: 0xffc070 }), cols = Math.floor(d.w / 3);
    for (let i = 0; i < cols; i++) for (let row = 0; row < (d.h > 6 ? 2 : 1); row++) {
      const x = -d.w / 2 + (i + 0.5) * (d.w / cols); if (Math.abs(x) < 1.6 && row === 0) continue;
      const w = new T.Mesh(new T.PlaneGeometry(1, 1.5), win); w.position.set(x, d.h * (row ? 0.72 : 0.38), -26 + 0.02); g.add(w);
    }
    box(g, 2.4, 3.6, 0.15, 0, 1.8, -26 + 0.08, M(0x4a2c16)); box(g, 3.2, 4.2, 0.1, 0, 2.1, -26 + 0.03, M(0x1a1a1f));
    label(g, d.sign, 0, 4.6, -26 + 0.1, 0, 5);
    [-4, 4].forEach(x => { box(g, 0.2, 3, 0.2, x, 1.5, -22, M(0x1a1a1f)); lamp(g, x, 3.1, -22, 0xffa850, 12); });
    [-2.2, 2.2].forEach(x => box(g, 0.7, 3.4, 0.7, x, 1.7, 1.5, M(0x2a2c36)));
    [-8, 8].forEach(x => { box(g, 11, 0.12, 0.1, x * 1.1, 1.6, 1.5, M(0x0a0a0c)); box(g, 11, 0.12, 0.1, x * 1.1, 0.5, 1.5, M(0x0a0a0c)); });
    const trunk = M(0x1c1410), leaf = M(0x0a1a12);
    [[-10, -6], [10, -9], [-12, -16], [12, -15], [-9, -23], [9, -22], [-16, -3], [16, -4]].forEach(p => {
      const t = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(0.3, 0.45, 3, 6), trunk); tr.position.y = 1.5; t.add(tr);
      for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.ConeGeometry(2.2 - i * 0.5, 3, 7), leaf); c.position.y = 3.5 + i * 1.7; t.add(c); }
      t.position.set(p[0], 0, p[1]); g.add(t); });
    const moon = new T.DirectionalLight(0x7f9ccc, 0.9); moon.position.set(-20, 30, 10); g.add(moon);
    let rain = null;
    if (!low) {
      const n = 500, pos = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 30, y = Math.random() * 20, z = -28 + Math.random() * 31; pos.set([x, y, z, x, y - 0.6, z], i * 6); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      rain = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0x8aa0c0, transparent: true, opacity: 0.35 })); rain.frustumCulled = false; g.add(rain);
    }
    LOCS[d.extId] = { name: d.extName, ox: d.extOx, group: g, b: [-13, -25, 13, 2], c: [], rain, msg: 'Walk up to the entrance and press E.',
      acts: [{ x: 0, z: -24.2, r: 2.4, text: 'Press E to enter the building', go: () => toLoc(d.hubId, { x: 0, z: -1.5, yaw: 0 }) }] };
  }
  function buildHub(d) {
    const g = newGroup(d.hubOx), n = d.rooms.length, len = 8 + 5 * n, wood = M(0x3a2314), wallM = M(d.tone), gold = M(0xc9a24b, { metalness: 0.6, roughness: 0.4 });
    box(g, 5, 0.1, len + 1, 0, -0.05, -len / 2 + 0.5, M(0x4a2e1a)); box(g, 2, 0.02, len - 1, 0, 0.02, -len / 2, M(d.carpet));
    [-1, 1].forEach(s => box(g, 0.12, 0.025, len - 1, s, 0.03, -len / 2, gold));
    box(g, 5, 0.1, len + 1, 0, 4.05, -len / 2 + 0.5, M(0x1a1410));
    [-1, 1].forEach(s => box(g, 0.2, 4, len + 1, s * 2.5, 2, -len / 2 + 0.5, wallM));
    box(g, 5, 4, 0.2, 0, 2, -len - 0.1, wallM); box(g, 5, 4, 0.2, 0, 2, 1.1, wallM);
    box(g, 1.6, 2.9, 0.08, 0, 1.45, 0.95, wood); box(g, 1.9, 3.1, 0.05, 0, 1.55, 1.0, M(0x1b1210));
    for (let z = -3; z > -len; z -= 6) lamp(g, 0, 3.4, z, 0xffb060, 10);
    [-1, 1].forEach(s => { for (let z = -2.5; z > -len; z -= 5) { box(g, 0.1, 0.25, 0.1, s * 2.35, 2.5, z, gold); } });
    const acts = [{ x: 0, z: 0.95, r: 1.6, text: 'Press E to leave the building', go: () => toLoc(d.extId, { x: 0, z: -24, yaw: Math.PI }) }];
    d.rooms.forEach((id, i) => {
      const side = i % 2 === 0 ? -1 : 1, z = -5 - 5 * i, x = side * 2.38;
      box(g, 0.05, 3.0, 1.5, x + side * 0.02, 1.5, z, M(0x1b1210)); box(g, 0.08, 2.8, 1.3, x, 1.4, z, wood); box(g, 0.1, 0.1, 0.1, x - side * 0.06, 1.3, z + 0.5, gold);
      label(g, d.labels[i], x - side * 0.03, 3.25, z, -side * Math.PI / 2, 1.6);
      acts.push({ x: side * 2.3, z, r: 1.5, text: 'Press E to open ' + d.labels[i], go: () => toLoc(id, null) });
    });
    LOCS[d.hubId] = { name: d.hubName, ox: d.hubOx, group: g, b: [-2.4, -len, 2.4, 0.9], c: [], msg: 'Each door leads to a room you can search.', acts };
  }
  function ensure(d) {
    if (d.ready) return; d.ready = true; buildExterior(d); buildHub(d);
    d.rooms.forEach((id, i) => { const L = LOCS[id]; if (!L) return; const side = i % 2 === 0 ? -1 : 1, z = -5 - 5 * i;
      L.acts[0] = { x: 0, z: 0, r: 1.6, text: 'Press E to return to the hallway', go: () => toLoc(d.hubId, { x: side * 0.6, z, yaw: side * Math.PI / 2 }) }; });
  }

  let pending = null;
  function toLoc(id, spawn) { pending = spawn ? { loc: id, x: spawn.x, z: spawn.z, yaw: spawn.yaw } : null; origEnter(id, 0, 0); }
  /* Cases call enterRoom(firstRoom) to begin: send them to the outdoor approach instead */
  C.P3.enterRoom = function (id) {
    const d = START[id]; if (d) { ensure(d); return toLoc(d.extId, { x: 0, z: -1, yaw: 0 }); }
    return origEnter.apply(this, arguments);
  };

  const here = () => Object.keys(LOCS).find(k => LOCS[k].group.visible) || null;
  const prevU = Game.update;
  Game.update = function (dt, t) {
    prevU.call(this, dt, t);
    const k = here(); if (!k) return;
    if (pending && k === pending.loc) { P.x = pending.x; P.z = pending.z; P.yaw = pending.yaw; P.pitch = 0; pending = null; }
    const d = WORLDS.find(w => w.extId === k || w.hubId === k || w.rooms.indexOf(k) >= 0); if (!d || !d.ready) return;
    const out = k === d.extId, fog = scene.fog;
    if (fog) { fog.density = out ? 0.02 : 0.035; fog.color.set(out ? 0x0a1020 : 0x120c08); }
    R.setClearColor(out ? 0x05080f : 0x0a0605);
    const rain = LOCS[k].rain;
    if (rain) { const a = rain.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 6) { a[i + 1] -= 18 * dt; a[i + 4] -= 18 * dt; if (a[i + 1] < 0) { a[i + 1] = 20; a[i + 4] = 19.4; } } rain.geometry.attributes.position.needsUpdate = true; }
  };
  C.worlds = WORLDS;
})();