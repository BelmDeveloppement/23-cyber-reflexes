// © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
// Test : Aperçu joueur (règle 39) et reprise sur un autre appareil, jeu 23.
const { chromium } = require('playwright');
const ORI = 'http://localhost:8765', RLY = 'ws://localhost:8787';
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK     ' : 'ÉCHEC  ') + m); if (!c) bad++; };
const log = async () => (await (await fetch('http://localhost:8788')).json());
const q = sid => '?s=' + sid + '&relay=' + encodeURIComponent(RLY);
(async () => {
  const br = await chromium.launch(); const errs = [];
  const mk = async (name, anim) => { const c = await br.newContext({ viewport: { width: 1300, height: 900 } }); if (anim) await c.addInitScript(() => { try { sessionStorage.setItem('cr_an', '1'); } catch (e) {} }); const p = await c.newPage(); p.on('pageerror', e => errs.push(name + ' : ' + e.message)); return { c, p }; };
  const join = async (p, sid, name) => { await p.goto(ORI + '/index.html#/j' + q(sid)); await p.fill('input[aria-label="Votre prénom"]', name); await p.click('.grp button >> nth=0'); await p.click('text=Rejoindre la partie'); await p.waitForSelector('text=Jeu 23 · Question', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(800); };
  const tourJoueurs = async (p) => p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(x => /^Joueurs \(/.test(x.textContent)); return h ? h.textContent : ''; });
  const hote = async (p, sid) => p.evaluate(s => JSON.parse(localStorage.getItem('cr_hote_' + s)), sid);
  // ---- Séance 1 : un joueur, puis Aperçu joueur
  const SID = 'APTEST' + Date.now().toString(36).toUpperCase().slice(-4);
  const T = await mk('tour', true); await T.p.goto(ORI + '/index.html#/tour' + q(SID)); await T.p.waitForSelector('text=Tour · Jeu', { timeout: 15000 });
  const P1 = await mk('joueur1'); await join(P1.p, SID, 'Alice');
  await T.p.fill('input[aria-label="Identifiant manuel"]', 'F2'); await T.p.click('button:has-text("Ouvrir") >> nth=0'); await T.p.waitForTimeout(800);
  await P1.p.waitForSelector('button.opt'); await P1.p.click('button.opt >> nth=0'); await P1.p.click('text=Envoyer ma réponse'); await T.p.waitForTimeout(1200);
  ok(/Joueurs \(1\)/.test(await tourJoueurs(T.p)), 'tour : 1 joueur avant l\'aperçu');
  const keys0 = await T.p.evaluate(() => Object.keys(localStorage).sort());
  const before = (await log()).filter(x => x.room === SID && /[rg]$/.test(x.t)).length;
  await T.p.click('button:has-text("Aperçu joueur")');
  const fr = await (await T.p.waitForSelector('#apif')).contentFrame();
  await fr.waitForSelector('#apbanner', { timeout: 10000 });
  ok((await fr.textContent('#apbanner')).includes('■ Aperçu joueur · non compté'), 'cadre : bandeau « ■ Aperçu joueur · non compté »');
  ok((await fr.title()) === 'JOUEUR · Aperçu joueur (non compté)', 'cadre : titre JOUEUR · Aperçu joueur (non compté)');
  await fr.waitForSelector('button.opt', { timeout: 10000 }); ok(true, 'cadre : la question ouverte (F2) s\'affiche en direct');
  await fr.click('button.opt >> nth=1', { force: true }).catch(() => {});
  await fr.evaluate(() => { const b = [...document.querySelectorAll('main button')].find(x => /Envoyer ma réponse/.test(x.textContent)); if (b) b.click(); });
  await fr.evaluate(() => { const b = [...document.querySelectorAll('.bar button')].find(x => x.textContent === 'Resynchroniser'); if (b) b.click(); });
  const sigBtn = await fr.evaluate(() => { const b = [...document.querySelectorAll('.bar button')].find(x => x.textContent === 'Signaler'); return b ? b.disabled : 'absent'; });
  ok(sigBtn === true, 'cadre : bouton Signaler désactivé');
  ok(!(await fr.$('text=Quitter le jeu')), 'cadre : pas de bouton Quitter le jeu');
  await T.p.waitForTimeout(1500);
  await T.p.evaluate(() => document.querySelector('.ovl') && 0); // la fenêtre reste ouverte
  await T.p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent === 'Révéler la correction'); if (b) b.click(); }); await T.p.waitForTimeout(2000);
  ok(await fr.$('text=Classement des équipes') !== null, 'cadre : le corrigé s\'affiche après la révélation');
  const after = (await log()).filter(x => x.room === SID && /[rg]$/.test(x.t));
  ok(after.length === before, 'relais : aucun envoi joueur ni signalement depuis le cadre (' + (after.length - before) + ')');
  ok(!after.some(x => /apercu|Aperçu/.test(x.m)), 'relais : aucun message au nom de l\'aperçu');
  ok(/Joueurs \(1\)/.test(await tourJoueurs(T.p)), 'tour : toujours 1 joueur après l\'aperçu');
  const H = await hote(T.p, SID); ok(Object.keys(H.pl).length === 1 && !H.pl.apercu && Object.keys(H.ans.F2 || {}).length === 1, 'tour : ni joueur ni réponse ajoutés par l\'aperçu');
  const keys1 = await T.p.evaluate(() => Object.keys(localStorage).sort());
  ok(JSON.stringify(keys0) === JSON.stringify(keys1), 'navigateur de la tour : aucune clé de stockage ajoutée (' + keys1.join(', ') + ')');
  // ---- Reprise sur un autre appareil (même prénom, même équipe)
  const p1 = Object.keys(H.pl)[0];
  const P2 = await mk('joueur2'); await join(P2.p, SID, 'alice ');
  await T.p.keyboard.press('Escape').catch(() => {}); await T.p.evaluate(() => { const o = document.querySelector('.ovl'); if (o) o.remove(); });
  await T.p.fill('input[aria-label="Identifiant manuel"]', 'F4'); await T.p.click('button:has-text("Ouvrir") >> nth=0'); await T.p.waitForTimeout(800);
  await P2.p.waitForSelector('button.opt'); await P2.p.click('button.opt >> nth=0'); await P2.p.click('text=Envoyer ma réponse'); await T.p.waitForTimeout(1500);
  const H2 = await hote(T.p, SID);
  ok(Object.keys(H2.pl).length === 1, 'reprise : un seul joueur après connexion du 2e appareil');
  ok(Object.keys(H2.ans.F4 || {}).join() === p1, 'reprise : la réponse du 2e appareil est rangée sous le joueur d\'origine');
  await T.p.click('text=Révéler la correction', { force: true }); await T.p.waitForTimeout(800);
  const H3 = await hote(T.p, SID); ok(H3.res.F4 && H3.res.F4.per[p1] !== undefined && Object.keys(H3.res.F4.per).length === 1, 'reprise : la note de F4 est attribuée au joueur d\'origine, sans doublon');
  // ---- Reprise avant que la tour ne voie l'ancien appareil (les deux appareils se connectent avant la tour)
  const SID2 = 'APTSTB' + Date.now().toString(36).toUpperCase().slice(-4);
  const A = await mk('a'); const B = await mk('b'); await join(A.p, SID2, 'Bruno'); await join(B.p, SID2, 'Bruno');
  const T2 = await mk('tour2', true); await T2.p.goto(ORI + '/index.html#/tour' + q(SID2)); await T2.p.waitForSelector('text=Tour · Jeu'); await T2.p.waitForTimeout(2000);
  ok(/Joueurs \(1\)/.test(await tourJoueurs(T2.p)), 'reprise avant la tour : un seul joueur');
  ok(errs.length === 0, 'aucune erreur de script' + (errs.length ? ' : ' + errs.join(' | ') : ''));
  await br.close(); console.log(bad ? bad + ' échec(s)' : 'Tous les contrôles passent'); process.exit(bad ? 1 : 0);
})();
