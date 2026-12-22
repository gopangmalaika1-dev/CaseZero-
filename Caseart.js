/* CASEZERO caseart.js: richer look for Cases 002-004 (themed landmarks, textures, fake light pools).
   No shadows, no new real lights, small textures. Load AFTER caseworld.js and the case files (near the end of index.html). */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.worlds || !C.P3) { console.warn('caseart needs caseworld.js first.'); return; }
  if ((C.Save.data.settings.quality || 'high') === 'low') return;
  const { LOCS } = C.P3, { Game } = C.P2, T = THREE, rnd = (a, b) => a + Math.random() * (b - a), PI = Math.PI;
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const g8 = v => 'rgb(' + v + ',' + v + ',' + v + ')';
  const speck = (g, w, h, n, col) => { for (let i = 0; i < n; i++) { g.fillStyle = col(); g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } };

  /* ---------- Small grey textures (tinted by material colour, so one set serves every theme) ---------- */
  const TX = {
    brick: { tx: 3, ty: 3, f: () => mk(128, 128, (g, w, h) => { g.fillStyle = g8(70); g.fillRect(0, 0, w, h);
      for (let r = 0; r < 6; r++) for (let i = -1; i <= 3; i++) { g.fillStyle = g8(Math.round(rnd(165, 215))); g.fillRect(i * 42.6 + (r % 2) * 21 + 1, r * 21.3 + 1, 40, 19); }
      speck(g, w, h, 100, () => 'rgba(0,0,0,' + rnd(0.05, 0.2) + ')'); }) },
    planks: { tx: 2, ty: 2, f: () => mk(128, 128, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = g8(Math.round(rnd(170, 225))); g.fillRect(i * 32, 0, 32, h);
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(i * 32, 0, 2, h); g.fillRect(i * 32, rnd(20, 110), 32, 2); } speck(g, w, h, 80, () => 'rgba(0,0,0,.08)'); }) },
    paper: { tx: 2, ty: 4, f: () => mk(128, 256, (g, w, h) => { g.fillStyle = g8(215); g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { g.fillStyle = g8(190); g.fillRect(x, 0, 14, h); }
      g.fillStyle = g8(120); g.fillRect(0, 190, w, 66); g.fillStyle = g8(150); g.fillRect(0, 185, w, 6); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(6, 200, 52, 48); g.strokeRect(70, 200, 52, 48); }) },
    ground: { tx: 6, ty: 6, f: () => mk(128, 128, (g, w, h) => { g.fillStyle = g8(170); g.fillRect(0, 0, w, h); speck(g, w, h, 600, () => g8(Math.round(rnd(110, 230)))); }) }
  };
  const texCache = {}, matCache = {}, basicCache = {};
  const tex = n => texCache[n] || (texCache[n] = (() => { const t = new T.CanvasTexture(TX[n].f()); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })());
  const tmat = (n, hex, boost) => { const k = n + hex + boost; return matCache[k] || (matCache[k] = (() => { const m = new T.MeshStandardMaterial({ map: tex(n), roughness: 0.9 }); m.color.setHex(hex).multiplyScalar(boost); return m; })()); };
  const std = hex => matCache['s' + hex] || (matCache['s' + hex] = new T.MeshStandardMaterial({ color: hex, roughness: 0.85 }));
  const bas = (hex, op) => { const k = hex + '_' + op; return basicCache[k] || (basicCache[k] = new T.MeshBasicMaterial({ color: hex, transparent: op < 1, opacity: op, side: T.DoubleSide, depthWrite: op >= 1 })); };
  const done = new WeakSet();
  function scaleUV(geo, n) {
    if (done.has(geo) || !geo.attributes.uv) return; done.add(geo); const p = geo.parameters || {}, t = TX[n]; let rx = 1, ry = 1;
    if (geo.type === 'BoxGeometry') { if (p.height < 0.2) { rx = p.width / t.tx; ry = p.depth / t.ty; } else { rx = Math.max(p.width, p.depth) / t.tx; ry = p.height / t.ty; } }
    else if (geo.type === 'PlaneGeometry') { rx = p.width / t.tx; ry = p.height / t.ty; } else return;
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry); uv.needsUpdate = true;
  }
  /* swap flat colours for textured ones on what the world layer already built */
  function retex(g, d) {
    g.traverse(o => { if (!o.isMesh || !o.material.isMeshStandardMaterial || o.material.map) return; const hex = o.material.color.getHex(), gt = o.geometry.type; let n = null, b = 1.4;
      if (gt === 'PlaneGeometry' && o.geometry.parameters.width === 90) { n = 'ground'; b = 1.6; } else if (hex === d.wall && gt === 'BoxGeometry') { n = 'brick'; b = 1.5; }
      else if (hex === 0x4a2e1a) { n = 'planks'; b = 1.3; } else if (hex === d.tone && gt === 'BoxGeometry') { n = 'paper'; b = 1.35; } else if (hex === 0x2b2024 && gt === 'BoxGeometry') { n = 'paper'; b = 1.3; }
      if (n) { scaleUV(o.geometry, n); o.material = tmat(n, hex, b); } });
  }

  /* ---------- Builders (shared geometry and materials, no new lights) ---------- */
  const add = (g, geo, m, x, y, z, rx, ry, rz) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o); return o; };
  const bx = (g, w, h, d, x, y, z, hex, ry) => add(g, new T.BoxGeometry(w, h, d), std(hex), x, y, z, 0, ry || 0, 0);
  const glowT = new T.CanvasTexture(mk(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
  const glowM = {};
  const glow = (g, x, y, z, w, h, hex, op, rx, ry) => { const k = hex + '_' + op; const m = glowM[k] || (glowM[k] = new T.MeshBasicMaterial({ map: glowT, color: hex, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
    return add(g, new T.PlaneGeometry(w, h), m, x, y, z, rx === undefined ? -PI / 2 : rx, ry || 0, 0); };
  const clockFace = () => mk(128, 128, (g, w, h) => { g.fillStyle = '#e8dfc8'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#2a1a0a'; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.lineWidth = i % 3 ? 2 : 4; g.beginPath(); g.moveTo(64 + Math.sin(a) * 48, 64 - Math.cos(a) * 48); g.lineTo(64 + Math.sin(a) * 56, 64 - Math.cos(a) * 56); g.stroke(); } });
  let faceT = null; const face = () => faceT || (faceT = new T.CanvasTexture(clockFace()));
  const faceM = () => new T.MeshBasicMaterial({ map: face() });
  const paint = kind => new T.CanvasTexture(mk(96, 120, (g, w, h) => {
    g.fillStyle = kind === 'sea' ? '#14283a' : kind === 'clock' ? '#2a2018' : '#3a1220'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24b'; g.lineWidth = 3; g.strokeStyle = '#c9a24b';
    if (kind === 'sea') { g.strokeStyle = '#6aa0c8'; for (let y = 60; y < 110; y += 12) { g.beginPath(); g.moveTo(8, y); for (let x = 8; x < 90; x += 16) g.quadraticCurveTo(x + 4, y - 6, x + 8, y); g.stroke(); } g.fillStyle = '#e8dfc8'; g.beginPath(); g.arc(70, 24, 9, 0, 7); g.fill(); }
    else if (kind === 'clock') { g.fillStyle = '#c9a24b'; g.beginPath(); g.arc(48, 52, 30, 0, 7); g.fill(); g.fillStyle = '#2a2018'; g.beginPath(); g.arc(48, 52, 24, 0, 7); g.fill(); g.strokeStyle = '#c9a24b'; g.beginPath(); g.moveTo(48, 52); g.lineTo(48, 34); g.moveTo(48, 52); g.lineTo(60, 58); g.stroke(); }
    else { g.fillStyle = '#d8c8a0'; g.beginPath(); g.ellipse(48, 56, 26, 34, 0, 0, 7); g.fill(); g.fillStyle = '#3a1220'; g.beginPath(); g.ellipse(38, 50, 6, 3, 0, 0, 7); g.ellipse(58, 50, 6, 3, 0, 0, 7); g.fill(); g.beginPath(); g.arc(48, 72, 10, 0.2, PI - 0.2); g.stroke(); }
    g.strokeRect(2, 2, w - 4, h - 4); }));
  const frame = (g, kind, x, y, z, ry) => { bx(g, 0.08, 0.95, 0.75, 0, 0, 0, 0x8a6a2a); const f = g.children[g.children.length - 1]; g.remove(f);
    const p = new T.Group(); p.position.set(x, y, z); p.rotation.y = ry; p.add(f); f.position.set(0, 0, 0); f.rotation.y = 0; f.scale.set(1, 1, 1);
    add(p, new T.PlaneGeometry(0.62, 0.78), new T.MeshBasicMaterial({ map: paint(kind) }), 0.05, 0, 0, 0, PI / 2, 0); g.add(p); };
  const anims = [];

  /* ---------- Exterior: one landmark per case ---------- */
  function ext(d, L, g) {
    retex(g, d); const dk = (hex, w, h, x, z, op) => glow(g, x, 0.05, z, w, h, hex, op);
    [-4, 4].forEach(x => dk(0xffa850, 7, 7, x, -22, 0.5));                              /* lamp light pools on the ground */
    glow(g, 0, 3.0, -25.6, 7, 6, 0xffb060, 0.28, 0);                                    /* warm glow around the entrance */
    if (d.pre === 'c2') {                                                                /* lake, pier, rowing boat, moon streak */
      add(g, new T.PlaneGeometry(40, 24), bas(0x0b1a2a, 1), 26, 0.03, -13, -PI / 2, 0, 0); L.c.push([6.5, -25, 13, -1]);
      glow(g, 14, 0.06, -12, 5, 18, 0xbcd6ff, 0.28); bx(g, 12, 0.14, 2.2, 12, 0.35, -18, 0x4a3420);
      [4, 8, 12, 16].forEach(x => { add(g, new T.CylinderGeometry(0.14, 0.14, 1.2, 6), std(0x2a1c10), x + 2, 0.15, -19.3); add(g, new T.CylinderGeometry(0.14, 0.14, 1.2, 6), std(0x2a1c10), x + 2, 0.15, -16.7); });
      bx(g, 3.2, 0.35, 1.3, 15, 0.1, -10, 0x5a3a20); bx(g, 0.2, 0.1, 1.1, 14.4, 0.32, -10, 0x3a2410); bx(g, 0.2, 0.1, 1.1, 15.6, 0.32, -10, 0x3a2410);
      add(g, new T.PlaneGeometry(40, 5), bas(0xaec4d8, 0.1), 26, 0.7, -14, -PI / 2, 0, 0);
      add(g, new T.CylinderGeometry(0.1, 0.1, 2.4, 6), std(0x2a1c10), 7, 1.2, -22); glow(g, 7, 2.4, -22, 2, 2, 0xffa850, 0.6, 0);
    } else if (d.pre === 'c3') {                                                         /* clock facade, neighbouring shops, cobbled street */
      [-1, 1].forEach(s => { bx(g, 8, d.h - 1.5, 8, s * (d.w / 2 + 4.5), (d.h - 1.5) / 2, -30, s < 0 ? 0x3a2c30 : 0x2c3238);
        for (let i = 0; i < 2; i++) add(g, new T.PlaneGeometry(1, 1.4), bas(0xffc070, 1), s * (d.w / 2 + 4.5) + (i ? 1.6 : -1.6), 2.2, -26 + 0.03); });
      const clk = add(g, new T.PlaneGeometry(3.4, 3.4), faceM(), 0, d.h - 2.2, -26 + 0.12);
      const hand = (len, w) => { const p = new T.Group(); p.position.set(0, d.h - 2.2, -26 + 0.16); add(p, new T.BoxGeometry(w, len, 0.04), bas(0x1a1008, 1), 0, len / 2, 0); g.add(p); return p; };
      const mh = hand(1.4, 0.07), hh = hand(0.95, 0.1); anims.push({ g, fn: () => { const t = new Date(); mh.rotation.z = -t.getMinutes() * PI / 30; hh.rotation.z = -((t.getHours() % 12) + t.getMinutes() / 60) * PI / 6; } });
      add(g, new T.PlaneGeometry(14, 40), tmat('ground', 0x3a3a46, 1.6), 0, 0.035, -8, -PI / 2, 0, 0); scaleUV(g.children[g.children.length - 1].geometry, 'ground');
      [-2.4, 2.4].forEach(x => { glow(g, x, 1.8, -25.8, 2.4, 3, 0xffb060, 0.35, 0); });
    } else {                                                                              /* theatre marquee, red carpet, velvet ropes, spotlights */
      const mq = new T.CanvasTexture(mk(512, 112, (c, w, h) => { c.fillStyle = '#2a0a12'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd36a'; c.font = 'bold 44px Georgia'; c.textAlign = 'center'; c.fillText('THE GREAT LORENZO', w / 2, 56);
        c.font = 'bold 26px Georgia'; c.fillText('TONIGHT ONLY', w / 2, 92); for (let x = 8; x < w; x += 22) { c.beginPath(); c.arc(x, 8, 4, 0, 7); c.arc(x, h - 8, 4, 0, 7); c.fill(); } }));
      add(g, new T.PlaneGeometry(8, 1.75), new T.MeshBasicMaterial({ map: mq }), 0, 5.4, -26 + 0.45); bx(g, 8.2, 0.25, 1.6, 0, 4.4, -26 + 0.8, 0x5a1018); glow(g, 0, 4.4, -25, 9, 3, 0xffd36a, 0.3, 0);
      bx(g, 2.2, 0.03, 24, 0, 0.05, -13, 0x6e1018);
      [-6, -10, -14, -18, -22].forEach(z => [-1.5, 1.5].forEach(x => add(g, new T.CylinderGeometry(0.06, 0.08, 1, 6), std(0xc9a24b), x, 0.5, z)));
      [-8, -12, -16, -20].forEach(z => [-1.5, 1.5].forEach(x => bx(g, 0.05, 0.05, 4, x, 0.85, z, 0x8a1020)));
      [-6, 6].forEach((x, i) => { bx(g, 0.1, 2.4, 1.8, x, 1.3, -12, 0x1a1008, 0); add(g, new T.PlaneGeometry(1.5, 2), new T.MeshBasicMaterial({ map: paint('mask') }), x + (x < 0 ? 0.07 : -0.07), 1.5, -12, 0, x < 0 ? PI / 2 : -PI / 2, 0); });
      [-1, 1].forEach(s => { const cone = add(g, new T.ConeGeometry(2.4, 44, 14, 1, true), bas(0xfff1c8, 0.07), s * 9, 22, -24); cone.rotation.z = s * 0.22;
        anims.push({ g, fn: t => { cone.rotation.z = s * (0.22 + Math.sin(t * 0.4 + s) * 0.14); } }); });
    }
  }

  /* ---------- Hallway ---------- */
  function hub(d, L, g) {
    retex(g, d); const len = 8 + 5 * d.rooms.length, kind = d.pre === 'c2' ? 'sea' : d.pre === 'c3' ? 'clock' : 'mask';
    for (let z = -3; z > -len; z -= 6) glow(g, 0, 0.05, z, 4.2, 5.5, 0xffb060, 0.4);                                   /* light pools under the ceiling lamps */
    [-1, 1].forEach(s => { for (let z = -2.5; z > -len; z -= 5) glow(g, s * 2.3, 2.75, z, 1.3, 1.3, 0xffc070, 0.5, 0, s * PI / 2); });
    [-1, 1].forEach(s => [-2.5, -7.5, -12.5].forEach(z => { if (z > -len + 1) frame(g, kind, s * 2.38, 2.1, z, -s * PI / 2); }));
    for (let z = -1; z > -len; z -= 4.5) bx(g, 4.8, 0.2, 0.22, 0, 3.9, z, 0x2a1810);                                 /* ceiling beams */
    if (d.pre === 'c3') { const cl = bx(g, 0.9, 2.7, 0.5, 0, 1.35, -len + 0.4, 0x4a2a14); add(g, new T.PlaneGeometry(0.6, 0.6), faceM(), 0, 2.15, -len + 0.66);
      const pend = bx(g, 0.06, 0.8, 0.04, 0, 1.0, -len + 0.68, 0xc9a24b); pend.geometry.translate(0, -0.4, 0); pend.position.y = 1.5; anims.push({ g, fn: t => { pend.rotation.z = Math.sin(t * 3) * 0.35; } }); }
    else if (d.pre === 'c4') { [-1, 1].forEach(s => bx(g, 1.7, 3.5, 0.3, s * 1.65, 1.8, -len + 0.3, 0x7a1018)); bx(g, 5, 0.6, 0.4, 0, 3.55, -len + 0.3, 0x5a0c14); glow(g, 0, 1.5, -len + 1, 3, 3, 0xffd36a, 0.25, 0); }
    else { add(g, new T.TorusGeometry(0.4, 0.1, 6, 14), std(0xc8c0b0), 0, 2.0, -len + 0.15); bx(g, 0.07, 2.2, 0.1, -1.4, 1.8, -len + 0.15, 0x6a4a2a); bx(g, 0.07, 2.2, 0.1, 1.4, 1.8, -len + 0.15, 0x6a4a2a); }
  }

  /* ---------- Rooms ---------- */
  function room(d, k, g) {
    retex(g, d); [-1.5, -3.5, -5.5].forEach(z => bx(g, 8, 0.22, 0.22, 0, 3.45, z, 0x2a1810));                          /* ceiling beams */
    bx(g, 0.06, 0.22, 7, -3.97, 0.11, -3.5, 0x2a1810); bx(g, 0.06, 0.22, 7, 3.97, 0.11, -3.5, 0x2a1810); bx(g, 8, 0.22, 0.06, 0, 0.11, -6.97, 0x2a1810);   /* skirting */
    bx(g, 1.5, 1.7, 0.05, 1.2, 1.9, -6.95, 0x2a1810); add(g, new T.PlaneGeometry(1.3, 1.5), bas(0x0a1428, 1), 1.2, 1.9, -6.92); glow(g, 1.2, 1.9, -6.85, 2.4, 2.4, 0x8aa8d8, 0.25, 0);   /* moonlit window */
    bx(g, 0.06, 1.7, 0.05, 1.2, 1.9, -6.9, 0x2a1810); bx(g, 1.5, 0.06, 0.05, 1.2, 1.9, -6.9, 0x2a1810);
    glow(g, 0, 0.05, -3.5, 7, 6, 0xffb060, 0.22);
    frame(g, d.pre === 'c2' ? 'sea' : d.pre === 'c3' ? 'clock' : 'mask', 3.95, 2.1, -2.3, -PI / 2); frame(g, d.pre === 'c2' ? 'sea' : d.pre === 'c3' ? 'clock' : 'mask', -3.95, 2.1, -1.9, PI / 2);
    if (k === 'workshop') [-2, -3.6, -5.2].forEach(z => add(g, new T.PlaneGeometry(0.8, 0.8), faceM(), -3.93, 2.4, z, 0, PI / 2, 0));
    else if (k === 'stage') { [-1, 1].forEach(s => bx(g, 1.8, 3.3, 0.25, s * 3.1, 1.75, -6.8, 0x7a1018)); bx(g, 8, 0.5, 0.3, 0, 3.3, -6.8, 0x5a0c14); glow(g, 0, 3.4, -4, 5, 5, 0xfff1c8, 0.18); }
    else if (k === 'backstage') { bx(g, 2, 1.2, 0.05, -2.4, 1.9, -6.9, 0x14203a); for (let i = 0; i < 6; i++) glow(g, -3.2 + i * 0.32, 2.6, -6.85, 0.5, 0.5, 0xffe2a0, 0.7, 0); }
    else if (k === 'boathouse') { [-1, 1].forEach(s => bx(g, 0.07, 2.4, 0.16, s * 3.9, 1.8, -2.6 + s * 0.4, 0x6a4a2a)); add(g, new T.TorusGeometry(0.35, 0.09, 6, 12), std(0xc8c0b0), 3.93, 2.2, -4.2, 0, PI / 2, 0); }
  }

  const here = () => Object.keys(LOCS).find(k => LOCS[k].group.visible) || null;
  const doneLoc = {}, queue = [];
  function decorate(k) {
    doneLoc[k] = 1; const d = C.worlds.find(w => w.extId === k || w.hubId === k || w.rooms.indexOf(k) >= 0); if (!d || !LOCS[k]) return;
    if (!d.queued) { d.queued = true; [d.extId, d.hubId].concat(d.rooms).forEach(id => { if (id !== k && LOCS[id]) queue.push(id); }); }       /* the rest are built one per frame, in the background */
    const g = LOCS[k].group; if (k === d.extId) ext(d, LOCS[k], g); else if (k === d.hubId) hub(d, LOCS[k], g); else room(d, k, g);
  }
  const prevU = Game.update;
  Game.update = function (dt, t) {
    prevU.call(this, dt, t);
    const k = here(); if (k && !doneLoc[k]) { try { decorate(k); } catch (e) { console.warn('caseart:', e); } }
    else if (queue.length) { const id = queue.shift(); if (!doneLoc[id]) { try { decorate(id); } catch (e) { console.warn('caseart:', e); } } }
    for (let i = 0; i < anims.length; i++) if (anims[i].g.visible) anims[i].fn(t);
  };
})();