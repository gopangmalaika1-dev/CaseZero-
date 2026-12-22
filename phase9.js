/* CASEZERO PHASE 9 (lightweight): textures, night sky, small details. No shadows, no extra lights, no particles. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 9: Phases 2-8 must load first.'); return; }
  try { upgrade(); } catch (e) { console.warn('Phase 9 visuals skipped:', e); }

  function upgrade() {
    const T = THREE, World = C.World, scene = World.scene, { LOCS } = C.P3;
    if ((C.Save.data.settings.quality || 'high') === 'low') return;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const rgb = (r, g, b, v = 0) => 'rgb(' + [r, g, b].map(c => Math.max(0, Math.min(255, Math.round(c + v)))).join(',') + ')';
    const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
    const speck = (g, w, h, n, col) => { for (let i = 0; i < n; i++) { g.fillStyle = col(); g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } };

    /* ---------- Small procedural textures (128 to 256 px, cheap to make and to draw) ---------- */
    const blocks = (rows, base, mortar) => mk(128, 128, g => {
      g.fillStyle = mortar; g.fillRect(0, 0, 128, 128); const bh = 128 / rows, bw = 128 / 3;
      for (let r = 0; r < rows; r++) for (let i = -1; i <= 3; i++) {
        g.fillStyle = rgb(base[0], base[1], base[2], rnd(-9, 9)); g.fillRect(i * bw + (r % 2) * bw / 2 + 1, r * bh + 1, bw - 2, bh - 2);
      }
      speck(g, 128, 128, 120, () => 'rgba(0,0,0,' + rnd(0.05, 0.2) + ')');
    });
    const woodTex = (base, pw) => mk(256, 256, g => {
      for (let i = 0; i < 256 / pw; i++) {
        const x = i * pw; g.fillStyle = rgb(base[0], base[1], base[2], rnd(-10, 10)); g.fillRect(x, 0, pw, 256);
        g.globalAlpha = 0.5; g.strokeStyle = rgb(base[0] - 20, base[1] - 13, base[2] - 8);
        for (let k = 0; k < 8; k++) { const gx = x + rnd(3, pw - 3); g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + rnd(-2, 2), 256); g.stroke(); }
        g.globalAlpha = 1; g.fillStyle = 'rgba(12,6,3,.85)'; g.fillRect(x, 0, 2, 256); g.fillRect(x, rnd(40, 220), pw, 2);
      }
    });
    const TYPES = {
      plank: { f: () => woodTex([78, 48, 27], 32), tx: 2, ty: 2 },
      wood: { f: () => woodTex([60, 36, 20], 64), tx: 1.2, ty: 1.2 },
      wallpaper: { tx: 2, ty: 4, f: () => mk(128, 256, g => {
        g.fillStyle = rgb(48, 33, 38); g.fillRect(0, 0, 128, 256); g.fillStyle = rgb(48, 33, 38, 15);
        for (let y = 8; y < 190; y += 48) for (let x = 0; x < 128; x += 64) {
          const o = (((y - 8) / 48) % 2) * 32; g.beginPath(); g.moveTo(x + o + 32, y); g.lineTo(x + o + 50, y + 20); g.lineTo(x + o + 32, y + 40); g.lineTo(x + o + 14, y + 20); g.fill();
        }
        g.fillStyle = rgb(54, 33, 19); g.fillRect(0, 192, 128, 64); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2;
        g.strokeRect(5, 202, 54, 46); g.strokeRect(69, 202, 54, 46); g.fillStyle = rgb(120, 92, 45); g.fillRect(0, 187, 128, 5);
      }) },
      carpet: { tx: 1, ty: 1, f: () => mk(128, 128, g => {
        g.fillStyle = rgb(104, 15, 24); g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(201,162,75,.5)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(64, 6); g.lineTo(122, 64); g.lineTo(64, 122); g.lineTo(6, 64); g.closePath(); g.stroke();
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(64, 34); g.lineTo(94, 64); g.lineTo(64, 94); g.lineTo(34, 64); g.fill();
        speck(g, 128, 128, 250, () => 'rgba(0,0,0,0.1)');
      }) },
      plaster: { tx: 2, ty: 2, f: () => mk(64, 64, g => { g.fillStyle = rgb(30, 23, 19); g.fillRect(0, 0, 64, 64); speck(g, 64, 64, 120, () => rgb(30, 23, 19, rnd(-8, 8))); }) },
      stone: { f: () => blocks(4, [84, 82, 90], 'rgb(30,30,34)'), tx: 1.5, ty: 1.5 },
      brick: { f: () => blocks(6, [44, 46, 58], 'rgb(14,15,20)'), tx: 3, ty: 3 },
      slate: { tx: 2, ty: 2, f: () => mk(128, 128, g => {
        g.fillStyle = 'rgb(10,10,14)'; g.fillRect(0, 0, 128, 128);
        for (let r = 0; r < 8; r++) for (let i = -1; i <= 2; i++) { g.fillStyle = rgb(20, 20, 28, rnd(-5, 5)); g.fillRect(i * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); }
      }) },
      grass: { tx: 3, ty: 3, f: () => mk(128, 128, g => { g.fillStyle = rgb(14, 24, 17); g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 500, () => rgb(14, 30, 18, rnd(-8, 14))); }) },
      cobble: { tx: 1.2, ty: 1.2, f: () => mk(128, 128, g => {
        g.fillStyle = rgb(25, 25, 28); g.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 24; i++) { g.fillStyle = rgb(60, 60, 66, rnd(-12, 12)); g.beginPath(); g.ellipse(rnd(0, 128), rnd(0, 128), rnd(8, 16), rnd(6, 12), rnd(0, 3), 0, 7); g.fill(); }
      }) }
    };
    const cache = {};
    function matFor(type) {
      if (cache[type]) return cache[type];
      const map = new T.CanvasTexture(TYPES[type].f()); map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 2;
      return (cache[type] = new T.MeshStandardMaterial({ map, roughness: 0.9, metalness: 0.04 }));
    }
    const done = new WeakSet();
    function scaleUV(geo, type) {
      if (done.has(geo) || !geo.attributes.uv) return; done.add(geo);
      const p = geo.parameters || {}, t = TYPES[type]; let rx = 1, ry = 1;
      if (geo.type === 'BoxGeometry') { if (p.height < 0.2) { rx = p.width / t.tx; ry = p.depth / t.ty; } else { rx = Math.max(p.width, p.depth) / t.tx; ry = p.height / t.ty; } }
      else if (geo.type === 'PlaneGeometry') { rx = p.width / t.tx; ry = p.height / t.ty; }
      else if (geo.type === 'CylinderGeometry') { rx = 2 * Math.PI * Math.max(p.radiusTop, p.radiusBottom) / t.tx; ry = p.height / t.ty; }
      else if (geo.type === 'ConeGeometry') { rx = 2 * Math.PI * p.radius / t.tx; ry = p.height / t.ty; }
      const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry); uv.needsUpdate = true;
    }
    const HEX = { 0x4a2e1a: 'plank', 0x6e1018: 'carpet', 0x2b2024: 'wallpaper', 0x3a2314: 'wood', 0x24150d: 'wood', 0x4a2c16: 'wood', 0x55535a: 'stone',
      0x3a3b44: 'stone', 0x2a2c36: 'brick', 0x121218: 'slate', 0x0d1410: 'grass', 0x3a3a3f: 'cobble' };
    function decide(hex, g) {
      if (hex === 0x1b1210 || hex === 0x1a1410) return (g.parameters && g.parameters.height < 0.2) ? 'plaster' : 'wood';
      return HEX[hex] || null;
    }
    scene.traverse(o => {
      if (!o.isMesh || !o.material || o.material.isMeshBasicMaterial) return;
      const m = o.material;
      if (!m.isMeshStandardMaterial || m.transparent || m.map || m.emissive.getHex() !== 0) return;
      const type = decide(m.color.getHex(), o.geometry);
      if (type) { scaleUV(o.geometry, type); o.material = matFor(type); }
    });

    /* ---------- Night sky: one gradient texture with stars and a moon ---------- */
    scene.background = new T.CanvasTexture(mk(512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03060d'); gr.addColorStop(0.6, '#0a1020'); gr.addColorStop(1, '#0e1830');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) { g.fillStyle = 'rgba(255,255,255,' + rnd(0.2, 0.8) + ')'; g.fillRect(rnd(0, w), rnd(0, h * 0.6), 1.2, 1.2); }
      g.fillStyle = 'rgba(200,215,255,.18)'; g.beginPath(); g.arc(100, 60, 30, 0, 7); g.fill(); g.fillStyle = '#dfe8ff'; g.beginPath(); g.arc(100, 60, 12, 0, 7); g.fill();
    }));

    /* ---------- A few extra solid details (about 20 meshes in total) ---------- */
    const addBox = (w, h, d, x, y, z, type, parent) => {
      const g = new T.BoxGeometry(w, h, d); scaleUV(g, type); const m = new T.Mesh(g, matFor(type)); m.position.set(x, y, z); (parent || scene).add(m); return m;
    };
    addBox(4.4, 0.14, 1.3, 0, 0.07, 6.0, 'stone'); addBox(3.6, 0.14, 1.0, 0, 0.21, 5.4, 'stone');          /* entrance steps */
    addBox(0.9, 4.5, 0.9, -4, 11.4, -1, 'brick'); addBox(0.9, 4.5, 0.9, 4, 11.4, -1, 'brick');            /* chimneys */
    const skirt = (grp, x0, x1, z0, z1) => {
      addBox(0.06, 0.2, z1 - z0, x0 + 0.03, 0.1, (z0 + z1) / 2, 'wood', grp); addBox(0.06, 0.2, z1 - z0, x1 - 0.03, 0.1, (z0 + z1) / 2, 'wood', grp);
      addBox(x1 - x0, 0.2, 0.06, (x0 + x1) / 2, 0.1, z0 + 0.03, 'wood', grp);
    };
    skirt(LOCS.hall.group, -2.4, 2.4, -25.35, 0.9);
    ['study', 'bedroom', 'dining', 'library', 'basement'].forEach(k => { if (LOCS[k]) skirt(LOCS[k].group, -4, 4, -7, 0); });
    if (LOCS.study) {
      addBox(2.5, 0.12, 0.9, 0, 1.66, -6.55, 'wood', LOCS.study.group); addBox(1.6, 2.0, 0.5, 0, 2.65, -6.8, 'stone', LOCS.study.group);
    }

    /* ---------- Light per-frame touches: fireplace flicker and a slightly wider view indoors ---------- */
    const fire = LOCS.study && LOCS.study.group.children.find(c => c.isPointLight && c.color.getHex() === 0xff5a20);
    const base = World.loop;
    World.loop = function () {
      const t = performance.now() / 1000;
      if (fire) fire.intensity = 1.2 + 0.3 * Math.sin(t * 9) + Math.random() * 0.2;
      const inside = Object.keys(LOCS).some(k => LOCS[k].group.visible), fov = inside ? 66 : 55;
      if (this.camera.fov !== fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
      base.call(this);
    };
  }
})();