/* CASEZERO: Detective Files, PHASE 1 */
(() => {
  'use strict';

  /* ================= SAVE ================= */
  const SAVE_KEY = 'casezero_save_v1';
  const defaults = () => ({
    version: 1, started: false, completed: [], tokens: 0,
    settings: { music: 0.5, sfx: 0.7, sens: 1, quality: 'high', mute: false },
    profile: { rank: 'Rookie', solved: 0 }
  });
  const Save = {
    data: defaults(),
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
        if (raw && raw.version === 1) {
          const d = defaults();
          this.data = { ...d, ...raw, settings: { ...d.settings, ...(raw.settings || {}) }, profile: { ...d.profile, ...(raw.profile || {}) } };
          if (!Array.isArray(this.data.completed)) this.data.completed = [];
        }
      } catch (e) { this.data = defaults(); }
    },
    write() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* storage blocked */ } },
    reset() { this.data = defaults(); try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
  };

  /* ================= CASES (add new cases here) ================= */
  const CASES = [
    { id: 'case001', title: 'Case 001: The Midnight Manor', playable: true, requires: null,
      teaser: 'A businessman dead in a locked mansion. Five suspects. One storm.' },
    { id: 'case002', title: 'Case 002: The Missing Heir', playable: false, requires: 'case001',
      teaser: 'An heir vanishes days before the will is read. Someone already knows where.' },
    { id: 'case003', title: 'Case 003: The Silent Witness', playable: false, requires: 'case002',
      teaser: 'The only witness refuses to speak. Silence can be evidence too.' },
    { id: 'case000', title: 'Case Zero: The Original Secret', playable: false, requires: 'case003',
      teaser: 'The file that started it all. Sealed until every other case is closed.' }
  ];
  const isUnlocked = c => !c.requires || Save.data.completed.includes(c.requires);

  /* ================= AUDIO (generated, no files) ================= */
  const Audio = {
    ctx: null, music: null, sfx: null, started: false,
    init() {
      if (this.started) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.music = this.ctx.createGain(); this.music.connect(this.ctx.destination);
        this.sfx = this.ctx.createGain(); this.sfx.connect(this.ctx.destination);
        this.buildRain(); this.buildDrone();
        this.started = true; this.apply();
        this.scheduleThunder();
      } catch (e) { this.ctx = null; }
    },
    apply() {
      if (!this.ctx) return;
      const s = Save.data.settings, m = s.mute ? 0 : 1;
      this.music.gain.value = s.music * m * 0.6;
      this.sfx.gain.value = s.sfx * m;
    },
    noiseBuffer(sec) {
      const b = this.ctx.createBuffer(1, this.ctx.sampleRate * sec, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return b;
    },
    buildRain() {
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuffer(3); src.loop = true;
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.4;
      const g = this.ctx.createGain(); g.gain.value = 0.35;
      src.connect(f); f.connect(g); g.connect(this.sfx); src.start();
    },
    buildDrone() {
      [55, 82.4, 110.7].forEach((fr, i) => {
        const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr;
        const l = this.ctx.createOscillator(); l.frequency.value = 0.05 + i * 0.03;
        const lg = this.ctx.createGain(); lg.gain.value = 0.15;
        const g = this.ctx.createGain(); g.gain.value = 0.25;
        l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(this.music);
        o.start(); l.start();
      });
    },
    thunder() {
      if (!this.ctx) return;
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuffer(3);
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
      const g = this.ctx.createGain(), t = this.ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.2, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
      src.connect(f); f.connect(g); g.connect(this.sfx); src.start(t); src.stop(t + 3);
    },
    scheduleThunder() {
      setTimeout(() => { World.flash(); setTimeout(() => this.thunder(), 700 + Math.random() * 800); this.scheduleThunder(); },
        9000 + Math.random() * 14000);
    },
    click() {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.08);
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 0.12);
    }
  };

  /* ================= 3D WORLD (menu backdrop) ================= */
  const World = {
    renderer: null, scene: null, camera: null, rain: null, rainPos: null, moon: null,
    clock: null, flashT: 0, ok: false,
    init() {
      const host = document.getElementById('stage');
      if (!window.THREE) { host.style.background = 'radial-gradient(#101830,#05070c)'; return; }
      try {
        this.renderer = new THREE.WebGLRenderer({ antialias: Save.data.settings.quality !== 'low' });
      } catch (e) { host.style.background = 'radial-gradient(#101830,#05070c)'; return; }
      this.ok = true;
      const r = this.renderer;
      r.setClearColor(0x05080f);
      host.appendChild(r.domElement);
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x0a1020, 0.022);
      this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
      this.clock = new THREE.Clock();
      this.buildLights(); this.buildGround(); this.buildMansion(); this.buildGate(); this.buildTrees(); this.buildRain();
      this.applyQuality(); this.resize();
      window.addEventListener('resize', () => this.resize());
      this.loop();
    },
    applyQuality() {
      const q = Save.data.settings.quality;
      this.renderer.setPixelRatio(q === 'high' ? Math.min(devicePixelRatio, 2) : q === 'medium' ? 1 : 0.75);
      this.rain.visible = q !== 'low';
      this.rain.geometry.setDrawRange(0, q === 'high' ? 1800 : 900);
    },
    resize() {
      if (!this.ok) return;
      this.renderer.setSize(innerWidth, innerHeight);
      this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
    },
    mat(color, extra) { return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.05, ...extra }); },
    buildLights() {
      this.scene.add(new THREE.AmbientLight(0x1a2640, 0.9));
      this.moon = new THREE.DirectionalLight(0x7f9ccc, 0.9);
      this.moon.position.set(-20, 30, -10); this.scene.add(this.moon);
      const door = new THREE.PointLight(0xffb060, 1.4, 14); door.position.set(0, 3, 6); this.scene.add(door);
    },
    buildGround() {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), this.mat(0x0d1410));
      g.rotation.x = -Math.PI / 2; this.scene.add(g);
      const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 26), this.mat(0x3a3a3f));
      path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, 17); this.scene.add(path);
    },
    buildMansion() {
      const m = new THREE.Group(), wall = this.mat(0x2a2c36), roof = this.mat(0x121218);
      const winMat = new THREE.MeshBasicMaterial({ color: 0xffc070 });
      const block = (w, h, d, x) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wall); b.position.set(x, h / 2, 0); m.add(b);
        const r = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.5, 4), roof);
        r.rotation.y = Math.PI / 4; r.position.set(x, h + h * 0.25, 0); m.add(r);
        const cols = Math.floor(w / 3);
        for (let i = 0; i < cols; i++) for (let row = 0; row < 2; row++) {
          if (Math.random() < 0.25) continue;
          const wx = x - w / 2 + (i + 0.5) * (w / cols), wy = h * (row ? 0.72 : 0.3);
          const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6), winMat);
          win.position.set(wx, wy, d / 2 + 0.02); m.add(win);
        }
      };
      block(14, 10, 8, 0); block(8, 7, 7, -11); block(8, 7, 7, 11);
      [-4.5, 4.5].forEach(x => {
        const t = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 14, 12), wall); t.position.set(x * 2.3, 7, -2); m.add(t);
        const tr = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4, 12), roof); tr.position.set(x * 2.3, 16, -2); m.add(tr);
      });
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.6, 0.2), this.mat(0x4a2c16));
      door.position.set(0, 1.8, 4.05); m.add(door);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3, 4.2, 0.15), this.mat(0x1a1a1f));
      frame.position.set(0, 2.1, 4.0); m.add(frame);
      [-1.8, 1.8].forEach(x => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 4.5, 8), this.mat(0x3a3b44));
        c.position.set(x, 2.25, 5); m.add(c);
      });
      this.scene.add(m);
    },
    buildGate() {
      const iron = this.mat(0x0a0a0c, { metalness: 0.6 });
      for (let x = -24; x <= 24; x += 1.2) {
        if (Math.abs(x) < 2) continue;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 0.1), iron); bar.position.set(x, 1.2, 30); this.scene.add(bar);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(48, 0.1, 0.1), iron); rail.position.set(0, 2, 30); this.scene.add(rail);
      [-2, 2].forEach(x => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 3.4, 0.7), this.mat(0x2a2c36)); p.position.set(x, 1.7, 30); this.scene.add(p);
      });
    },
    buildTrees() {
      const trunk = this.mat(0x1c1410), leaf = this.mat(0x0a1a12);
      const spots = [[-18, 14], [18, 12], [-26, 4], [26, 2], [-14, 24], [15, 22], [-34, -6], [34, -8], [-8, -16], [9, -18]];
      spots.forEach(([x, z]) => {
        const s = 0.8 + Math.random() * 0.7, t = new THREE.Group();
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 3, 6), trunk); tr.position.y = 1.5; t.add(tr);
        for (let i = 0; i < 3; i++) {
          const c = new THREE.Mesh(new THREE.ConeGeometry(2.2 - i * 0.5, 3, 7), leaf); c.position.y = 3.5 + i * 1.7; t.add(c);
        }
        t.scale.setScalar(s); t.position.set(x, 0, z); this.scene.add(t);
      });
    },
    buildRain() {
      const n = 1800, pos = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) {
        const x = (Math.random() - 0.5) * 60, y = Math.random() * 30, z = Math.random() * 50 - 10;
        pos.set([x, y, z, x, y - 0.6, z], i * 6);
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x8aa0c0, transparent: true, opacity: 0.35 }));
      this.rain.frustumCulled = false; this.scene.add(this.rain);
    },
    flash() { this.flashT = 0.35; },
    loop() {
      requestAnimationFrame(() => this.loop());
      const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime;
      this.camera.position.set(Math.sin(t * 0.07) * 7, 4.5 + Math.sin(t * 0.13) * 0.6, 27 - Math.sin(t * 0.05) * 2);
      this.camera.lookAt(0, 6, 0);
      const p = this.rain.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 6) {
        p[i + 1] -= 28 * dt; p[i + 4] -= 28 * dt;
        if (p[i + 1] < 0) { p[i + 1] = 30; p[i + 4] = 29.4; }
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
      if (this.flashT > 0) { this.flashT -= dt; this.moon.intensity = 0.9 + Math.random() * 3; }
      else this.moon.intensity = 0.9;
      this.renderer.render(this.scene, this.camera);
    }
  };

  /* ================= UI ================= */
  const $ = id => document.getElementById(id);
  const UI = {
    resetArmed: false,
    show(name) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      $('screen-' + name).classList.add('active');
      if (name === 'files') this.renderCases();
      if (name === 'profile') this.renderProfile();
      if (name === 'settings') this.syncSettings();
    },
    refreshMenu() { $('btn-continue').disabled = !Save.data.started; },
    renderCases() {
      const list = $('case-list'); list.innerHTML = '';
      CASES.forEach(c => {
        const unlocked = isUnlocked(c), done = Save.data.completed.includes(c.id);
        const el = document.createElement('div');
        el.className = 'case-card ' + (c.playable && unlocked ? 'playable' : 'locked');
        const h = document.createElement('h4'); h.textContent = c.title;
        const p = document.createElement('p'); p.textContent = c.teaser;
        const r = document.createElement('div'); r.className = 'req';
        r.textContent = done ? 'Solved' : c.playable && unlocked ? 'Available now'
          : c.playable ? 'Locked' : 'Not yet available. Unlocks after ' + CASES.find(x => x.id === c.requires).title.split(':')[0] + ' is solved.';
        el.append(h, p, r);
        if (c.playable && unlocked) {
          const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Open briefing';
          b.addEventListener('click', () => { Audio.click(); this.show('briefing'); });
          el.append(b);
        }
        list.append(el);
      });
    },
    renderProfile() {
      const d = Save.data, rows = [
        ['Rank', d.profile.rank], ['Cases solved', d.completed.length + ' of ' + CASES.length],
        ['Case Tokens', d.tokens + ' (in-game only, no real value)'],
        ['Investigation', d.started ? 'In progress' : 'Not started']
      ];
      const dl = $('profile-stats'); dl.innerHTML = '';
      rows.forEach(([k, v]) => {
        const dt = document.createElement('dt'); dt.textContent = k;
        const dd = document.createElement('dd'); dd.textContent = v; dl.append(dt, dd);
      });
    },
    syncSettings() {
      const s = Save.data.settings;
      $('set-music').value = s.music; $('set-sfx').value = s.sfx; $('set-sens').value = s.sens;
      $('set-quality').value = s.quality; $('set-mute').checked = s.mute;
      this.resetArmed = false; $('btn-reset').textContent = 'Reset progress'; $('btn-reset').classList.remove('armed');
    },
    bind() {
      document.addEventListener('click', e => {
        Audio.init(); $('audio-hint').style.display = 'none';
        const b = e.target.closest('[data-action]'); if (!b) return;
        Audio.click();
        const a = b.dataset.action;
        if (a === 'start') { Save.data.started = true; Save.write(); this.refreshMenu(); this.show('briefing'); }
        else if (a === 'continue') this.show('briefing');
        else if (a === 'files') this.show('files');
        else if (a === 'profile') this.show('profile');
        else if (a === 'settings') this.show('settings');
        else if (a === 'back') this.show('menu');
      });
      const set = (id, key, parse) => $(id).addEventListener('input', e => {
        Save.data.settings[key] = parse(e.target); Save.write(); Audio.apply();
        if (key === 'quality' && World.ok) World.applyQuality();
      });
      set('set-music', 'music', t => +t.value); set('set-sfx', 'sfx', t => +t.value);
      set('set-sens', 'sens', t => +t.value); set('set-quality', 'quality', t => t.value);
      set('set-mute', 'mute', t => t.checked);
      $('set-quality').addEventListener('change', e => { Save.data.settings.quality = e.target.value; Save.write(); if (World.ok) World.applyQuality(); });
      $('set-mute').addEventListener('change', e => { Save.data.settings.mute = e.target.checked; Save.write(); Audio.apply(); });
      $('btn-reset').addEventListener('click', () => {
        const btn = $('btn-reset');
        if (!this.resetArmed) { this.resetArmed = true; btn.textContent = 'Click again to confirm'; btn.classList.add('armed'); return; }
        Save.reset(); Audio.apply(); this.refreshMenu(); this.syncSettings(); if (World.ok) World.applyQuality();
        btn.textContent = 'Progress erased';
      });
    }
  };

  /* ================= BOOT ================= */
  window.CZ = { Save, Audio, World, UI, CASES };
  Save.load();
  UI.bind();
  UI.refreshMenu();
  World.init();
})();
/* ===== PHASE 2: Exterior walk-in, entrance, interior hallway ===== */
(() => {
  'use strict';
  const { World, Audio, UI } = window.CZ;
  if (!World.ok) return;
  const T = THREE, $ = id => document.getElementById(id);
  const scene = World.scene, cam = World.camera, OX = 200;

  const interior = new T.Group();
  interior.position.set(OX, 0, 0); interior.visible = false; scene.add(interior);
  const mat = (c, e) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, ...e });
  const box = (w, h, d, x, y, z, m, p = interior) => {
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b;
  };
  const wood = mat(0x3a2314), dark = mat(0x1b1210), gold = mat(0xc9a24b, { metalness: 0.7, roughness: 0.4 });

  function label(text, x, y, z, ry) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#1a1208'; g.fillRect(0, 0, 256, 64);
    g.strokeStyle = '#c9a24b'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60);
    g.fillStyle = '#e9e1cf'; g.font = 'bold 24px Georgia'; g.textAlign = 'center'; g.fillText(text, 128, 40);
    const m = new T.Mesh(new T.PlaneGeometry(1.2, 0.3), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }));
    m.position.set(x, y, z); m.rotation.y = ry; interior.add(m);
  }
  function portrait(x, z, ry, hue) {
    const g = new T.Group(); g.position.set(x, 2.1, z); g.rotation.y = ry;
    box(0.08, 1.3, 0.95, 0, 0, 0, gold, g);
    const c = document.createElement('canvas'); c.width = 80; c.height = 115;
    const k = c.getContext('2d');
    k.fillStyle = `hsl(${hue},25%,12%)`; k.fillRect(0, 0, 80, 115);
    k.fillStyle = `hsl(${hue},20%,30%)`; k.beginPath(); k.ellipse(40, 115, 34, 40, 0, Math.PI, 0); k.fill();
    k.fillStyle = '#c8a98a'; k.beginPath(); k.ellipse(40, 48, 15, 20, 0, 0, 7); k.fill();
    const p = new T.Mesh(new T.PlaneGeometry(0.8, 1.15), new T.MeshStandardMaterial({ map: new T.CanvasTexture(c) }));
    p.rotation.y = Math.PI / 2; p.position.x = 0.05; g.add(p); interior.add(g);
  }
  function door(side, z, name, locked) {
    const x = side * 2.38, ry = -side * Math.PI / 2;
    box(0.05, 3.0, 1.5, x + side * 0.02, 1.5, z, dark);
    box(0.08, 2.8, 1.3, x, 1.4, z, locked ? mat(0x2a2c30, { metalness: 0.6 }) : wood);
    box(0.1, 0.1, 0.1, x - side * 0.06, 1.3, z + 0.5, locked ? mat(0x8a1f27) : gold);
    label(name, x - side * 0.03, 3.25, z, ry);
  }
  function chandelier(z) {
    const g = new T.Group(); g.position.set(0, 3.5, z);
    const ring = new T.Mesh(new T.TorusGeometry(0.4, 0.04, 8, 16), gold); ring.rotation.x = Math.PI / 2; g.add(ring);
    box(0.03, 0.6, 0.03, 0, 0.3, 0, gold, g);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const b = new T.Mesh(new T.SphereGeometry(0.07, 8, 8), new T.MeshBasicMaterial({ color: 0xffd9a0 }));
      b.position.set(Math.cos(a) * 0.4, 0.1, Math.sin(a) * 0.4); g.add(b);
    }
    const l = new T.PointLight(0xffb060, 1.1, 11); l.position.y = -0.2; g.add(l);
    interior.add(g);
  }
  function buildInterior() {
    box(5, 0.1, 27, 0, -0.05, -12, mat(0x4a2e1a));
    box(2, 0.02, 25.5, 0, 0.02, -12.5, mat(0x6e1018));
    [-1, 1].forEach(s => box(0.12, 0.025, 25.5, s * 1.0, 0.03, -12.5, gold));
    box(5, 0.1, 27, 0, 4.05, -12, mat(0x1a1410));
    [-1, 1].forEach(s => box(0.2, 4, 27, s * 2.5, 2, -12, mat(0x2b2024)));
    box(5, 4, 0.2, 0, 2, -25.5, mat(0x2b2024));
    box(5, 4, 0.2, 0, 2, 1.1, mat(0x2b2024));
    box(1.5, 2.9, 0.08, 0, 1.45, 0.95, wood); box(1.8, 3.1, 0.05, 0, 1.55, 1.0, dark);
    for (let z = -2; z > -25; z -= 3) [-1, 1].forEach(s => box(0.06, 1.1, 2.4, s * 2.38, 0.7, z - 1.5, mat(0x24150d)));
    door(-1, -6, 'Study', false); door(-1, -13, "Victim's Bedroom", false); door(-1, -20, 'Dining Room', false);
    door(1, -6, 'Library', false); door(1, -20, 'Basement (Locked)', true);
    [[-1, -2.5], [1, -2.5], [-1, -9.5], [-1, -16.5], [1, -9], [1, -13], [1, -16.5]]
      .forEach(([s, z], i) => portrait(s * 2.4, z, -s * Math.PI / 2, 20 + i * 45));
    [-4, -12, -20].forEach(chandelier);
    [-2, -9.5, -16.5, -23].forEach(z => [-1, 1].forEach(s => {
      box(0.1, 0.25, 0.1, s * 2.35, 2.5, z, gold);
      const b = new T.Mesh(new T.SphereGeometry(0.09, 8, 8), new T.MeshBasicMaterial({ color: 0xffc070 }));
      b.position.set(s * 2.3, 2.75, z); interior.add(b);
    }));
    [[-2.1, -9.5], [2.1, -9], [-2.1, -2.5], [2.1, -2.5]].forEach(([x, z]) => {
      box(0.5, 0.7, 0.9, x, 0.35, z, wood);
      const v = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 0.3, 10), mat(0x2a4a5a)); v.position.set(x, 0.85, z); interior.add(v);
    });
  }
  buildInterior();

  function creak() {
    if (!Audio.ctx) return;
    const c = Audio.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.8);
    f.type = 'lowpass'; f.frequency.value = 400;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(f); f.connect(g); g.connect(Audio.sfx); o.start(t); o.stop(t + 1);
  }
  function footstep() {
    if (!Audio.ctx) return;
    const c = Audio.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.1);
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(Audio.sfx); o.start(t); o.stop(t + 0.14);
  }

  const V = (x, y, z) => new T.Vector3(x, y, z);
  const Game = { active: false, state: 'idle', t: 0, dur: 1, a: V(0, 1.7, 37), b: V(0, 1.7, 8), look: V(0, 3.5, 0), sway: 0.3, stepT: 0 };
  const quality = () => window.CZ.Save.data.settings.quality;

  function setOutside(out) {
    interior.visible = !out;
    World.rain.visible = out && quality() !== 'low';
    World.moon.visible = out;
    scene.fog.density = out ? 0.022 : 0.035;
    scene.fog.color.set(out ? 0x0a1020 : 0x120c08);
    World.renderer.setClearColor(out ? 0x05080f : 0x0a0605);
  }
  const hud = (loc, msg) => { $('hud-loc').textContent = loc; $('hud-msg').textContent = msg; };
  const prompt = txt => { const p = $('hud-prompt'); p.textContent = txt || ''; p.classList.toggle('hidden', !txt); };
  function fade(cb) {
    const f = $('fade'); f.classList.add('on');
    setTimeout(() => { cb(); setTimeout(() => f.classList.remove('on'), 150); }, 850);
  }
  function walk(a, b, look, dur, sway, state) {
    Object.assign(Game, { a, b, look, dur, sway, state, t: 0 });
  }

  Game.start = function () {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $('hud').classList.remove('hidden'); this.active = true; setOutside(true);
    walk(V(0, 1.7, 37), V(0, 1.7, 8), V(0, 3.5, 0), 9, 0.3, 'approach');
    hud('Blackwood Estate: Grounds', 'Objective: Enter the mansion.'); prompt('');
  };
  Game.stop = function () {
    this.active = false; this.state = 'idle'; setOutside(true);
    $('hud').classList.add('hidden'); prompt(''); UI.show('menu');
  };
  Game.interact = function () {
    if (this.state === 'door') {
      this.state = 'busy'; prompt(''); creak();
      fade(() => {
        setOutside(false); hud('Blackwood Manor: Main Hallway', 'Objective: Search the rooms for evidence.');
        cam.position.set(OX, 1.7, 0.5);
        walk(V(OX, 1.7, 0.5), V(OX, 1.7, -9), V(OX, 1.6, -14), 8, 0, 'walkin');
      });
    } else if (this.state === 'hall') {
      this.state = 'busy'; prompt(''); creak();
      fade(() => {
        setOutside(true); hud('Blackwood Estate: Grounds', 'Objective: Enter the mansion.');
        walk(V(0, 1.7, 8), V(0, 1.7, 8), V(0, 3.5, 0), 1, 0.3, 'door'); this.t = 1; prompt('Press E to enter the mansion');
      });
    }
  };
  Game.update = function (dt, t) {
    this.t += dt;
    const s = this.state;
    if (s === 'approach' || s === 'walkin') {
      const k = Math.min(this.t / this.dur, 1), e = k * k * (3 - 2 * k);
      cam.position.lerpVectors(this.a, this.b, e); cam.position.y = 1.7 + Math.sin(this.t * 7) * 0.03;
      this.stepT -= dt; if (this.stepT <= 0) { footstep(); this.stepT = 0.55; }
      cam.lookAt(this.look.x, this.look.y, this.look.z);
      if (k >= 1) {
        if (s === 'approach') { this.state = 'door'; prompt('Press E to enter the mansion'); }
        else { this.state = 'hall'; this.sway = 2.4; prompt('Press E to leave the mansion'); hud('Blackwood Manor: Main Hallway', 'Five doors line the hall. One is locked.'); }
      }
    } else if (s === 'door' || s === 'hall') {
      cam.position.copy(this.b); cam.position.y = 1.7;
      cam.lookAt(this.look.x + Math.sin(t * 0.4) * this.sway, this.look.y, this.look.z);
    }
  };

  World.loop = function () {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime;
    if (Game.active) Game.update(dt, t);
    else {
      this.camera.position.set(Math.sin(t * 0.07) * 7, 4.5 + Math.sin(t * 0.13) * 0.6, 27 - Math.sin(t * 0.05) * 2);
      this.camera.lookAt(0, 6, 0);
    }
    if (this.rain.visible) {
      const p = this.rain.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 6) {
        p[i + 1] -= 28 * dt; p[i + 4] -= 28 * dt;
        if (p[i + 1] < 0) { p[i + 1] = 30; p[i + 4] = 29.4; }
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
    }
    if (this.flashT > 0) { this.flashT -= dt; this.moon.intensity = 0.9 + Math.random() * 3; } else this.moon.intensity = 0.9;
    this.renderer.render(this.scene, this.camera);
  };

  /* Hand-off to Phase 3 (phase3.js reads this) */
  window.CZ.P2 = { Game, interior, setOutside, hud, prompt, fade, creak, footstep, OX };

  document.addEventListener('click', e => { if (e.target.closest('[data-action="begin"]')) Game.start(); });
  $('hud-prompt').addEventListener('click', () => Game.interact());
  $('hud-exit').addEventListener('click', () => Game.stop());
  document.addEventListener('keydown', e => {
    if (!Game.active) return;
    if (e.code === 'KeyE') Game.interact();
    else if (e.code === 'Escape') Game.stop();
  });
})();