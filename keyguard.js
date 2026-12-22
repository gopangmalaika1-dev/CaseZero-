/* CASEZERO keyguard.js: during Case 002 and later, the old Case 001 keys (I, N, J, F) and pause-screen buttons
   open the CURRENT case's dossier instead. Load right after phase3.js, BEFORE phase4.js. */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P2 || !C.World) { console.warn('keyguard needs game.js and phase3.js first.'); return; }
  const $ = id => document.getElementById(id), cv = C.World.renderer.domElement, Game = C.P2.Game;
  const inCase = () => document.body.classList.contains('c2') || document.body.classList.contains('cx');
  const OLD = /Evidence inventory|Interview suspects|Case Journal|Final accusation/i;

  const css = document.createElement('style');
  css.textContent = 'body.c2 .c1only,body.cx .c1only{display:none!important}.dsbtn{display:none}body.c2 .dsbtn,body.cx .dsbtn{display:inline-block}';
  document.head.appendChild(css);

  /* Opens the dossier of the case being played (the same thing the K key does), even from the pause screen */
  function openDossier() {
    if (!inCase() || !Game.active || Game.state !== 'free') return;
    try {
      Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => cv });
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK', bubbles: true }));
    } catch (e) { /* ignore */ } finally { try { delete document.pointerLockElement; } catch (e) { /* ignore */ } }
  }

  /* Hide the Case 001 buttons on the pause screen while another case is running, and add one dossier button */
  const btn = document.createElement('button'); btn.className = 'btn dsbtn'; btn.textContent = 'Case dossier (K)';
  const lock = $('lock'); if (lock) lock.insertBefore(btn, $('lock-exit'));
  btn.addEventListener('click', openDossier);
  setInterval(() => document.querySelectorAll('#lock .btn').forEach(b => { if (OLD.test(b.textContent)) b.classList.add('c1only'); }), 400);
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.c1only'); if (!b || !inCase()) return;
    e.stopImmediatePropagation(); e.preventDefault(); openDossier();
  }, true);

  /* I, N, J and F belong to Case 001: in other cases they open the current dossier instead */
  window.addEventListener('keydown', e => {
    if (!inCase() || !['KeyI', 'KeyN', 'KeyJ', 'KeyF'].includes(e.code)) return;
    if (e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (!e.repeat && Game.state === 'free' && document.pointerLockElement === cv) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK', bubbles: true }));
  }, true);
})();