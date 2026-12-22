   /* CASEZERO fixmsg.js: shows the right "next case" message at the end of the Case 002 report. Load last. */
   (() => {
     'use strict';
     const OLD = 'Case 003 is not playable yet, but your progress is saved.';
     const NEW = 'Case 003: The Silent Witness is now unlocked. Go back to the menu and open Case Files to start it.';
     new MutationObserver(() => {
       if (!window.CZ || !window.CZ.engine || !window.CZ.engine.cases.case003) return;
       document.querySelectorAll('#c2-main p').forEach(p => { if (p.textContent === OLD) p.textContent = NEW; });
     }).observe(document.body, { childList: true, subtree: true });
   })();