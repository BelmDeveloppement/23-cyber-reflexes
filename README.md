# Jeu 23 · « Réflexes » (cyber-reflexes)
Application web statique (écran joueur, mode solo, tour de contrôle). Relais Cloudflare `cpro-relay` en voie principale, ntfy en secours des diapositives.
- Joueurs : `#/j?s=GRAN7K3Q9X` · Tour : `#/tour?s=GRAN7K3Q9X` · Solo : `#/solo` · Règles : `#/regles` · Manche 2 solo : `#/solo?m=2` · Boîte à outils web : `#/outils`
- Adresse publiée : https://belmdeveloppement.github.io/23-cyber-reflexes/ (GitHub Pages, branche `granuval-public` ; dépôt renommé `23-cyber-reflexes` le 14/12/2026, l'ancienne adresse n'est pas redirigée)
- Tests : `node tests/test_content.js` ; `node tests/e2e.js` (Playwright, relais local `wrangler dev` sur :8787 et `python3 -m http.server 8765`)
- Fonctions : boutons ◀ ▶ (joueur et tour), Règles fixe, Signaler (non anonyme, file hors ligne, sujet relais `g`, validation par l'animateur), compte collectif (`bareme.js`), imprévus par scène, manche 2 (S1b à S8b), scènes Granuval M1 et M2 (à valider avec leur direction), badges personnels sans classement, boîte à outils web (outils actifs verrouillés tant que l'accord de Granuval n'est pas coché).
- À retester le jour J : les adresses des outils externes (SSL Labs, MDN Observatory, Security Headers, MXToolbox) peuvent changer.
## Alignement sur le support v26 (13/12/2026)
- Support de référence : `Cybersecurite_Granuval_v26_complet_v2.pptx` (162 pages, fil rouge en six parties : accueil et enjeux ; avant, se protéger ; avant, reconnaître les pièges ; pendant, réagir ; après, se relever ; bilan ; puis annexes).
- Les 60 Questions du support ont chacune une tâche dans l'application : 27 tâches existantes, 33 nouvelles (identifiants `G` + numéro de la Question dans le support, ex. `G33` pour le fichier des comptes signalés), générées à partir des pages d'énoncé et de corrigé.
- Le numéro affiché (« Question n ») est celui du support (`C.numeros`) ; la tour range les questions par parties (`C.parties`), puis les tâches hors support v26 (scènes, audit, compléments).
- Le support porte les étiquettes de synchro : `JL_SID = GRAN7K3Q9X` (présentation), `AC_Q = <id>` sur chaque énoncé et `<id>:c` sur chaque corrigé ; `slides-index.json` donne la diapositive de chaque énoncé et de chaque corrigé.
- Configuration `granuval-3h` : `sessions/granuval-3h.numeros.json` reprend la même numérotation que le support v26.
- Test : `node tests/v26.js` (diapositive → question, corrigé → note, liste par parties) avec le relais simulé.

## Aperçu joueur (règle 39)
Bouton « Aperçu joueur » dans la barre de la tour de contrôle : il ouvre l'écran joueur (`#/j?…&apercu=1`) dans un cadre de largeur téléphone, avec le bandeau orange « ■ Aperçu joueur · non compté » et le titre « JOUEUR · Aperçu joueur (non compté) ». En mode aperçu : aucun envoi au relais (inscription, réponse, resynchronisation, signalement), aucun enregistrement dans le navigateur, pas d'équipe, saisies inactives, Signaler désactivé, pas de « Quitter le jeu ». Le cadre suit la séance en direct (question, corrigé, attente). Le bouton n'existe ni sur l'écran joueur ni sur l'écran projeté.

## Reprise sur un autre appareil
La tour regroupe sous un même joueur tout appareil qui rejoint avec le même prénom (sans tenir compte des majuscules ni des espaces autour) et la même équipe (`canon`, alias `S.al`) : pas de ligne en double, réponses et notes rangées sous le joueur d'origine, quel que soit l'ordre d'arrivée des appareils. Le jeu 23 n'a pas encore de test final (règle 33) : le défaut corrigé dans le jeu 22 (résultat du test final rejeté après la reprise) ne s'applique pas ici.

Test : `node tests/relais-simule.js` (relais simulé, ports 8787 et 8788), `python3 -m http.server 8765`, puis `node tests/apercu.js` (Playwright).

© 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
