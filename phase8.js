/* CASEZERO PHASE 8: pause panel, restart, case files, token shop, settings, ambience */
(() => {
  'use strict';
  const C = window.CZ;
  if (!C || !C.P3 || !C.P2) { console.warn('Phase 8: Phases 2-7 must load first.'); return; }
  const { Game } = C.P2, { LOCS } = C.P3, S = C.Save, UI = C.UI, A = C.Audio, $ = id => document.getElementById(id);
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* ---------- Styles and injected markup ---------- */
  const css = document.createElement('style');
  css.textContent = '#pz{display:flex;flex-direction:column;gap:6px;margin-top:6px;width:min(320px,90vw);font-family:var(--body);font-size:.9rem;color:var(--ink)}' +
    '#pz label{display:flex;justify-content:space-between;gap:12px;align-items:center}#pz input[type=range]{width:150px;accent-color:var(--gold)}#pz .btn{text-align:center}' +
    '#toast{position:fixed;bottom:26px;right:26px;z-index:30;padding:10px 16px;background:rgba(10,14,22,.92);border:1px solid var(--gold);color:var(--paper);opacity:0;transition:opacity .3s;pointer-events:none}#toast.on{opacity:1}' +
    '#tk-doc{margin-top:14px;padding:14px 18px;background:rgba(0,0,0,.35);border-left:3px solid var(--gold)}#tk-doc p{margin:6px 0}.case-art{width:100%;height:auto;display:block;border:1px solid rgba(201,162,75,.3)}' +
    'body.hc{--ink:#ffffff;--paper:#ffffff}body.hc .dossier,body.hc .evp,body.hc .ivp,body.hc .jnp,body.hc .acp{background:#000;border-color:#fff}body.hc .btn{background:#000;border-color:#fff}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend',
    '<section class="screen panel-screen" id="screen-tokens"><article class="dossier wide"><header><h2>Case Tokens</h2></header>' +
    '<p id="tk-bal"></p><p class="note">Case Tokens are simulated in-game points with no real-world value. Everything here is optional, and the game is fully playable without spending any.</p>' +
    '<div class="cards" id="tk-list"></div><p id="tk-msg" class="note"></p><div id="tk-doc"></div>' +
    '<div class="row"><button class="btn" data-action="back">Back to menu</button></div></article></section>');
  const menu = document.querySelector('.menu'), tb = el('button', 'btn', 'Case Tokens'); tb.dataset.action = 'tokens';
  menu.insertBefore(tb, menu.querySelector('[data-action="settings"]'));
  document.addEventListener('click', e => { if (e.target.closest('[data-action="tokens"]')) UI.show('tokens'); });

  /* ---------- Settings: look, toast, mute ---------- */
  function cfg() { const s = S.data.settings; if (typeof s.ui !== 'number' || s.ui < 0.8 || s.ui > 1.3) s.ui = 1; s.contrast = !!s.contrast; return s; }
  function applyLook() {
    const s = cfg(); document.documentElement.style.fontSize = (16 * s.ui) + 'px'; document.body.style.fontSize = (17 * s.ui) + 'px';
    document.body.classList.toggle('hc', s.contrast);
  }
  let toastT = 0;
  function toast(msg) {
    let t = $('toast'); if (!t) { t = el('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function setMute(v) {
    cfg().mute = v; A.apply(); S.write();
    const a = $('pz-mute'), b = $('set-mute'); if (a) a.checked = v; if (b) b.checked = v; toast(v ? 'Audio muted' : 'Audio on');
  }

  /* ---------- Restart (2-click confirm) ---------- */
  function armRestart(btn, label) {
    btn.textContent = label;
    btn.addEventListener('click', () => {
      if (btn.dataset.arm !== '1') {
        btn.dataset.arm = '1'; btn.textContent = 'Click again to erase Case 001 progress';
        setTimeout(() => { btn.dataset.arm = ''; btn.textContent = label; }, 4000); return;
      }
      delete S.data.case1; S.write(); location.reload();
    });
  }

  /* ---------- Pause panel (inside the existing lock overlay) ---------- */
  const pz = el('div'); pz.id = 'pz';
  pz.innerHTML = '<label>Music <input type="range" id="pz-music" min="0" max="1" step="0.05"></label>' +
    '<label>Effects <input type="range" id="pz-sfx" min="0" max="1" step="0.05"></label>' +
    '<label>Mouse <input type="range" id="pz-sens" min="0.4" max="2" step="0.1"></label>' +
    '<label><span>Mute audio (M)</span><input type="checkbox" id="pz-mute"></label><button class="btn danger" id="pz-restart"></button><div id="pz-tk"></div>';
  $('lock').appendChild(pz);
  [['pz-music', 'music'], ['pz-sfx', 'sfx'], ['pz-sens', 'sens']].forEach(p =>
    $(p[0]).addEventListener('input', e => { cfg()[p[1]] = +e.target.value; A.apply(); S.write(); }));
  $('pz-mute').addEventListener('change', e => setMute(e.target.checked));
  armRestart($('pz-restart'), 'Restart this case');
  function syncPz() {
    const s = cfg(); $('pz-music').value = s.music; $('pz-sfx').value = s.sfx; $('pz-sens').value = s.sens; $('pz-mute').checked = !!s.mute;
    $('pz-tk').textContent = 'Case Tokens: ' + (S.data.tokens || 0);
  }
  new MutationObserver(() => { if ($('lock').classList.contains('on')) syncPz(); }).observe($('lock'), { attributes: true, attributeFilter: ['class'] });

  /* ---------- Settings screen additions ---------- */
  const srow = document.querySelector('#screen-settings .row');
  srow.insertAdjacentHTML('beforebegin',
    '<label class="field">Interface size <select id="set-ui"><option value="0.9">Small</option><option value="1">Normal</option><option value="1.15">Large</option></select></label>' +
    '<label class="field check"><input type="checkbox" id="set-contrast"> High contrast text</label>');
  const rb = el('button', 'btn danger'); rb.id = 'set-restart'; srow.insertBefore(rb, srow.firstChild); armRestart(rb, 'Restart Case 001');
  $('set-ui').addEventListener('change', e => { cfg().ui = +e.target.value; applyLook(); S.write(); });
  $('set-contrast').addEventListener('change', e => { cfg().contrast = e.target.checked; applyLook(); S.write(); });
  $('btn-reset').addEventListener('click', () => { setTimeout(() => { if ($('btn-reset').textContent === 'Progress erased') location.reload(); }, 800); });
  const showOrig = UI.show;
  UI.show = function (n) {
    showOrig.call(this, n);
    if (n === 'settings') { $('set-ui').value = String(cfg().ui); $('set-contrast').checked = cfg().contrast; }
    if (n === 'tokens') renderShop();
  };

  /* ---------- Case Files screen ---------- */
  function art(id) {
    const c = document.createElement('canvas'); c.width = 230; c.height = 76; c.className = 'case-art'; const g = c.getContext('2d');
    const H = { case001: 215, case002: 160, case003: 280, case000: 0 }[id] || 200;
    const gr = g.createLinearGradient(0, 0, 0, 76); gr.addColorStop(0, 'hsl(' + H + ',35%,10%)'); gr.addColorStop(1, 'hsl(' + H + ',30%,24%)');
    g.fillStyle = gr; g.fillRect(0, 0, 230, 76); g.fillStyle = 'hsl(' + H + ',40%,52%)'; g.strokeStyle = g.fillStyle; g.lineWidth = 3;
    if (id === 'case001') {
      g.fillRect(75, 34, 80, 42); g.fillRect(60, 44, 18, 32); g.fillRect(152, 44, 18, 32);
      g.beginPath(); g.moveTo(70, 34); g.lineTo(115, 10); g.lineTo(160, 34); g.fill(); g.fillStyle = '#ffc070'; [90, 110, 130].forEach(x => g.fillRect(x, 46, 7, 10));
    } else if (id === 'case002') { g.fillRect(98, 42, 34, 6); g.fillRect(101, 48, 5, 24); g.fillRect(124, 48, 5, 24); g.fillRect(98, 16, 6, 28); }
    else if (id === 'case003') { g.beginPath(); g.ellipse(115, 38, 44, 20, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(115, 38, 10, 0, 7); g.fill(); }
    else { g.beginPath(); g.ellipse(115, 38, 26, 30, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(95, 62); g.lineTo(135, 14); g.stroke(); }
    return c;
  }
  UI.renderCases = function () {
    const list = $('case-list'); list.innerHTML = '';
    C.CASES.forEach(cs => {
      const un = !cs.requires || S.data.completed.includes(cs.requires), done = S.data.completed.includes(cs.id), play = cs.playable && un;
      const prev = C.CASES.find(x => x.id === cs.requires), card = el('div', 'case-card ' + (play ? 'playable' : 'locked'));
      card.append(art(cs.id), el('h4', '', cs.title), el('p', '', cs.teaser));
      let st = done ? 'Solved. You can replay it any time.' : play ? (S.data.started ? 'In progress' : 'Available now')
        : un ? 'Unlocked, but this case file is still being prepared and is not playable yet.' : 'Locked. Solve ' + (prev ? prev.title.split(':')[0] : 'the previous case') + ' first.';
      card.appendChild(el('div', 'req', st));
      if (play) {
        const b = el('button', 'btn', S.data.started ? 'Open briefing' : 'Start investigation');
        b.addEventListener('click', () => { A.click(); UI.show('briefing'); }); card.appendChild(b);
      }
      list.appendChild(card);
    });
  };

  /* ---------- Token shop ---------- */
  const THEMES = { classic: ['Classic Gold', '#c9a24b', '#8a1f27'], crimson: ['Crimson Noir', '#d4545c', '#6a1218'],
    emerald: ['Emerald Ledger', '#4fb286', '#1d4a38'], silver: ['Silver Rain', '#b8c4d6', '#3a4660'] };
  const ARCHIVE = ['Alexander Blackwood built his fortune in shipping and trusted almost nobody with it.',
    'His private papers mention a relative the household never talks about: a nephew named Julian, who left the estate eleven years ago after a quarrel nobody will describe.',
    'A margin note in an old account book reads: "J. is owed more than he knows."',
    'In the study, one drawer still held an unsigned amendment to the will, naming its beneficiary only as "the one who left".',
    'The police have not yet worked out who that is.'];
  function shop() {
    const d = S.data; if (!d.shop || typeof d.shop !== 'object') d.shop = { owned: [], theme: 'classic', claimed: [] };
    ['owned', 'claimed'].forEach(k => { if (!Array.isArray(d.shop[k])) d.shop[k] = []; });
    if (!THEMES[d.shop.theme]) d.shop.theme = 'classic'; return d.shop;
  }
  function applyTheme() {
    const t = THEMES[shop().theme], r = document.documentElement.style; r.setProperty('--gold', t[1]); r.setProperty('--blood', t[2]);
  }
  let tkMsg = '', docOpen = false;
  function renderShop() {
    const d = S.data, sh = shop(), list = $('tk-list'); list.innerHTML = '';
    $('tk-bal').textContent = 'Balance: ' + (d.tokens || 0) + ' Case Tokens'; $('tk-msg').textContent = tkMsg;
    const card = (title, desc, foot, btn) => { const c = el('div', 'case-card playable'); c.append(el('h4', '', title), el('p', '', desc), el('div', 'req', foot)); if (btn) c.appendChild(btn); list.appendChild(c); };
    const mk = (label, fn, dis) => { const b = el('button', 'btn', label); b.disabled = !!dis; b.addEventListener('click', fn); return b; };
    const buy = (id, cost) => {
      if (sh.owned.includes(id)) return;
      if ((d.tokens || 0) < cost) tkMsg = 'Not enough Case Tokens yet. Earn more by finding evidence and making deductions.';
      else { d.tokens -= cost; sh.owned.push(id); S.write(); tkMsg = 'Unlocked.'; }
      renderShop();
    };
    Object.keys(THEMES).forEach(k => {
      const own = k === 'classic' || sh.owned.includes('theme_' + k);
      const btn = sh.theme === k ? mk('Equipped', null, true)
        : own ? mk('Equip', () => { sh.theme = k; applyTheme(); S.write(); tkMsg = ''; renderShop(); }) : mk('Unlock (40 tokens)', () => buy('theme_' + k, 40));
      card('Theme: ' + THEMES[k][0], 'A cosmetic colour scheme for the interface.', own ? 'Owned' : '40 Case Tokens', btn);
    });
    const hasA = sh.owned.includes('file_archive');
    card('Bonus file: The Blackwood Archive', 'A private dossier on the Blackwood family that hints at what comes next.', hasA ? 'Owned' : '30 Case Tokens',
      hasA ? mk(docOpen ? 'Close file' : 'Read file', () => { docOpen = !docOpen; renderShop(); }) : mk('Unlock (30 tokens)', () => buy('file_archive', 30)));
    const hasC = sh.owned.includes('chal_flawless'), c1 = d.case1, r = c1 && c1.report;
    const ok = !!(c1 && c1.solved && r && r.fails === 0 && r.secs <= 1800), claimed = sh.claimed.includes('flawless');
    card('Challenge: Flawless Detective', 'Solve Case 001 with no failed accusations in under 30 minutes. Reward: 50 tokens.', hasC ? (claimed ? 'Completed' : ok ? 'Requirements met' : 'Accepted') : '20 Case Tokens',
      hasC ? (claimed ? mk('Reward claimed', null, true) : ok ? mk('Claim +50 tokens', () => { d.tokens = (d.tokens || 0) + 50; sh.claimed.push('flawless'); S.write(); tkMsg = '+50 Case Tokens.'; renderShop(); }) : mk('In progress', null, true))
        : mk('Accept (20 tokens)', () => buy('chal_flawless', 20)));
    const doc = $('tk-doc'); doc.innerHTML = ''; doc.style.display = docOpen && hasA ? '' : 'none';
    if (docOpen && hasA) { doc.appendChild(el('h3', '', 'The Blackwood Archive')); ARCHIVE.forEach(p => doc.appendChild(el('p', '', p))); }
  }

  /* ---------- Mansion ambience (indoors only) ---------- */
  function blip(f, dur, gain, type) {
    if (!A.ctx) return; const t = A.ctx.currentTime, o = A.ctx.createOscillator(), v = A.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(gain, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(A.sfx); o.start(t); o.stop(t + dur + 0.02);
  }
  let tk = 0;
  setInterval(() => {
    if (!Game.active || !Object.keys(LOCS).some(k => LOCS[k].group.visible)) return;
    tk++; blip(tk % 2 ? 1500 : 1100, 0.04, 0.05, 'square');
    if (Math.random() < 0.08) blip(70 + Math.random() * 40, 0.6, 0.12, 'sawtooth');
  }, 1000);

  /* ---------- Keys, init ---------- */
  window.addEventListener('keydown', e => {
    const typing = e.target && /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName);
    if (e.code === 'Escape' && Game.active && $('lock').classList.contains('on')) {
      e.stopImmediatePropagation(); e.preventDefault(); toast('Use the buttons to resume or leave'); return;
    }
    if (e.code === 'KeyM' && Game.active && !typing) setMute(!cfg().mute);
  }, true);
  window.addEventListener('beforeunload', () => S.write());
  applyLook(); applyTheme();
})();