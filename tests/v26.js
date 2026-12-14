// © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
// Test : synchro du support v26 (diapositives étiquetées AC_Q) avec le jeu 23, relais simulé (tests/relais-simule.js).
const { chromium } = require('playwright'); const WS = require('ws');
const ORI = 'http://localhost:8765', RLY = 'ws://localhost:8787'; const SID = 'V26T' + Date.now().toString(36).toUpperCase().slice(-6);
const K = require('../corriges.js'); global.window = global; require('../content.js'); const C = window.CR; const SI = require('../slides-index.json');
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK     ' : 'ÉCHEC  ') + m); if (!c) bad++; };
const slide = (g) => new Promise(r => { const w = new WS(RLY + '/ps?room=' + SID); w.on('open', () => { w.send(JSON.stringify({ a: 'pub', t: C.prefixe + SID + 's', m: JSON.stringify({ k: 'S', g, n: SI.slideOf[g.replace(':c', '')] || 0, _u: Math.random().toString(36) }), u: 'x' })); setTimeout(() => { w.close(); r(); }, 300); }); });
(async () => {
  const br = await chromium.launch(); const errs = [];
  const mk = async (anim) => { const c = await br.newContext({ viewport: { width: 1300, height: 900 } }); if (anim) await c.addInitScript(() => sessionStorage.setItem('cr_an', '1')); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const q = '?s=' + SID + '&relay=' + encodeURIComponent(RLY);
  const T = await mk(true); await T.goto(ORI + '/index.html#/tour' + q); await T.waitForSelector('text=Tour · Jeu');
  const P = await mk(); await P.goto(ORI + '/index.html#/j' + q); await P.fill('input[aria-label="Votre prénom"]', 'Chloé'); await P.click('.grp button >> nth=0'); await P.click('text=Rejoindre la partie'); await P.waitForTimeout(1000);
  for (const id of ['G33', 'F2', 'G26']) {
    const t = C.tasks.find(x => x.id === id), k = K[id];
    await slide(id); await P.waitForSelector('button.opt', { timeout: 8000 });
    const bar = await P.textContent('.jeu-q'); ok(bar.includes('Question ' + C.numeroQuestion(id)) && bar.includes('Diapo ' + SI.slideOf[id]), id + ' : la diapositive ouvre la question (' + bar.trim() + ')');
    const best = t.options.find(o => o.id === k.best).t; await P.evaluate(b => [...document.querySelectorAll('button.opt')].find(x => x.textContent === b).click(), best); await P.click('text=Envoyer ma réponse'); await P.waitForTimeout(700);
    await slide(id + ':c'); await P.waitForSelector('text=3 / 3 points', { timeout: 8000 }).then(() => ok(true, id + ' : corrigé révélé par la diapositive, 3 / 3 points'), () => ok(false, id + ' : corrigé ou note'));
  }
  await slide('G48'); await P.waitForTimeout(1200); const sel = await P.$$('main select, main .grp'); ok(sel.length >= 12, 'G48 : les douze gestes s\'affichent (' + sel.length + ' champs)');
  const tl = await T.textContent('.tl'); ok(tl.includes('Partie 3 · Avant : reconnaître les pièges') && /Q33 · (G33 · )?Le fichier des comptes signalés/.test(tl), 'tour : liste rangée par parties du support v26');
  ok(errs.length === 0, 'aucune erreur de script' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await br.close(); console.log(bad ? bad + ' échec(s)' : 'Tous les contrôles passent'); process.exit(bad ? 1 : 0);
})();
