/* CASEZERO PHASE 10: movement fixes + leaving rooms */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 10: Phases 2-8 must load first.'); return; }
  const { Game } = C.P2, { LOCS, P } = C.P3, $ = id => document.getElementById(id), cv = C.World.renderer.domElement, R = 0.3;
  console.info('Phase 10 v4 loaded: walk out the door, or press Q / X / Backspace');
  const here = () => Object.keys(LOCS).find(k => LOCS[k].group.visible) || null;
  const hit = (L, x, z) => x < L.b[0] + R || x > L.b[2] - R || z < L.b[1] + R || z > L.b[3] - R ||
    L.c.some(c => x > c[0] - R && x < c[2] + R && z > c[1] - R && z < c[3] + R);

  /* Always start inside a room on a free spot near the door */
  function safeSpawn(L) {
    for (const z of [-1, -0.7, -1.3, -1.6]) for (const x of [0, -0.8, 0.8, -1.6, 1.6, -2.4, 2.4]) if (!hit(L, x, z)) { P.x = x; P.z = z; return; }
    P.x = 0; P.z = -0.5;
  }
  /* If the player ever ends up inside furniture, push them out */
  function unstick(L) {
    for (let n = 0; n < 4; n++) {
      let stuck = false;
      L.c.forEach(c => {
        const x0 = c[0] - R, x1 = c[2] + R, z0 = c[1] - R, z1 = c[3] + R;
        if (P.x > x0 && P.x < x1 && P.z > z0 && P.z < z1) {
          stuck = true; const d = [P.x - x0, x1 - P.x, P.z - z0, z1 - P.z], i = d.indexOf(Math.min(...d));
          if (i === 0) P.x = x0 - 0.01; else if (i === 1) P.x = x1 + 0.01; else if (i === 2) P.z = z0 - 0.01; else P.z = z1 + 0.01;
        }
      });
      P.x = Math.max(L.b[0] + R + 0.01, Math.min(L.b[2] - R - 0.01, P.x));
      P.z = Math.max(L.b[1] + R + 0.01, Math.min(L.b[3] - R - 0.01, P.z));
      if (!stuck) break;
    }
  }

  document.head.insertAdjacentHTML('beforeend', '<style>#q-hint{position:absolute;bottom:20px;right:28px;display:none;color:var(--paper);text-shadow:0 2px 8px #000}</style>');
  $('hud').insertAdjacentHTML('beforeend', '<div id="q-hint">Leave the room: walk back to the door, or press Q / X</div>');
  const lp = document.querySelector('#lock p'); if (lp) lp.textContent += ' Walk back to the door (or press Q / X) to leave a room. Enter or Space also resumes.';

  let last = null, enteredAt = 0;
  function exitNow(k) {
    const a = LOCS[k].acts.find(x => /return to the hallway/i.test(x.text));
    if (a && a.go) a.go();
  }
  const prev = Game.update;
  Game.update = function (dt, t) {
    const k = here();
    if (k !== last) {
      if (k && k !== 'hall') { safeSpawn(LOCS[k]); P.yaw = 0; P.pitch = 0; }
      enteredAt = performance.now(); last = k; $('q-hint').style.display = (k && k !== 'hall') ? 'block' : 'none';
    }
    if (this.state === 'free' && k) unstick(LOCS[k]);
    /* Walking back into the door leaves the room, no key needed */
    if (this.state === 'free' && k && k !== 'hall' && performance.now() - enteredAt > 1200 && P.z > -0.45 && Math.abs(P.x) < 1.1) exitNow(k);
    prev.call(this, dt, t);
  };

  /* Leaving a room: Q / X / Backspace (captured first so nothing else can swallow it) or the pause-screen button */
  const say = m => { const h = $('hud-msg'); if (h) h.textContent = m; };
  function leave() {
    if (!Game.active) return;
    const k = here(); if (!k) return;
    if (k === 'hall') { say('This is the hallway. To leave the mansion, stand at the front door and press E.'); return; }
    if (Game.state === 'examine') { say('Close the open panel first, then press Q.'); return; }
    if (Game.state !== 'free') return;
    exitNow(k);
  }
  window.addEventListener('keydown', e => {
    const ch = (e.key || '').toLowerCase();
    if (!(e.code === 'KeyQ' || e.code === 'KeyX' || e.code === 'Backspace' || ch === 'q' || ch === 'x') || e.repeat) return;
    if (e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) return;
    if (!Game.active) return;
    if (e.code === 'Backspace') e.preventDefault();
    if (!here()) { say('You can only leave a room from inside one.'); return; }
    leave();
  }, true);
  const lb = document.createElement('button'); lb.className = 'btn'; lb.textContent = 'Leave this room'; lb.style.display = 'none';
  lb.addEventListener('click', leave); $('lock').insertBefore(lb, $('lock-exit'));
  const showBtn = () => { const k = here(); lb.style.display = (k && k !== 'hall') ? '' : 'none'; };
  new MutationObserver(showBtn).observe($('lock'), { attributes: true, attributeFilter: ['class'] });

  /* Getting mouse control back: Enter / Space on the pause screen, or click the 3D view */
  window.addEventListener('keydown', e => {
    if ((e.code === 'Enter' || e.code === 'Space') && Game.active && $('lock').classList.contains('on') && !document.pointerLockElement) {
      e.preventDefault(); $('lock-go').click();
    }
  });
  document.addEventListener('click', e => {
    if (e.target !== cv || !Game.active || Game.state !== 'free' || document.pointerLockElement || $('lock').classList.contains('on')) return;
    const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {});
  });
})();