# Rapport — régénération 1A : suites (Suites numériques), lot MA-1

Base : `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/suites.md` (section « Nombres réels et suites
numériques » du programme de PTSI, paragraphes a) à g), avec son bandeau qualitatif / quantitatif ; bandeau de la
section « Fonctions d'une variable réelle » pour la vitesse de convergence et la méthode de Newton). `CHAPTERS`
n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres gardés)**

- Bloc « AU PROGRAMME · PTSI » : capacité « vitesse de convergence » complétée par la méthode de Newton
  (présentation, que le programme suggère), nouvelle ligne pour le bandeau qualitatif / quantitatif (§12),
  hors-programme reformulé, phrase sur les quatre vues du simulateur.
- §2 : justification de « bornée ⇔ \((\lvert u_n\rvert)\) majorée », exemple de suite stationnaire.
- §4 : tableau des opérations avec limites infinies (les formes indéterminées repérées), règle des quotients ;
  démonstration du produit de deux limites finies ajoutée à celle de la somme.
- §6 : démonstration de la monotonie des approximations décimales \((d_n)\) et \((e_n)\) (elle était affirmée).
- §8 : cas \(a\) réel \(\gt 1\) (limite \(\pm\infty\) selon le signe de \(u_0 - \ell\)) et \(a \le -1\) (pas de limite).
- §10 : renvoi précis pour « \(u_n \to \ell\), \(f\) continue en \(\ell\) ⇒ \(f(\ell) = \ell\) » (« Continuité et dérivabilité », §1).
- §11 : exemple \(u_{n+1} = \cos u_n\) refait (voir les erreurs) ; paragraphe « La méthode de Newton
  (présentation) » : construction par la tangente, formule nommée, Héron = Newton pour \(x^2 - 2\),
  \(f'(\alpha) = 0\) explique la convergence quadratique ; renvois à `pynum` §3 et `suites2a` §6.
- **§12 · Étudier une suite : qualitatif et quantitatif** (nouveau) : tableau « question → aspect → outils → § » ;
  exemple complet \(u_{n+1} = \frac{u_n + 3}{u_n + 1}\), \(u_0 = 1\) (intervalle stable \([1, 2]\), sous-suites
  par \(f \circ f\), puis erreur \(u_{n+1} - \sqrt3 = \frac{(1 - \sqrt3)(u_n - \sqrt3)}{u_n + 1}\), borne
  \((\sqrt3 - 1)k^n\) avec \(k = \frac{\sqrt3 - 1}{2}\), rang 14 pour \(10^{-6}\), contre 20 avec les
  accroissements finis et 11 en réalité) ; vitesse de **divergence** (\(\sum 1/\sqrt k \ge \sqrt n\),
  \(H_n \ge \ln(n + 1)\) : plus de 12 000 termes pour dépasser 10) ; erreur classique.
- Méthodes : introduction qui sépare les méthodes qualitatives et quantitatives (3, 5, 10) ; méthode 3 étendue
  aux suites complexes ; les deux encadrés « Piège » épars (après les méthodes 4 et 9) et l'encadré final
  réunis en un encadré **« Pièges classiques »** (sept pièges).
- Exercices : ordre de difficulté croissante (★ : 01 à 03 ; ★★ : 04 à 08 ; ★★★ : 09 à 11 ; Concours en fin),
  d'où des numéros décalés (aucun renvoi extérieur à ces numéros). Réécrits : 03 « Suite
  arithmético-géométrique : limite et rang » (question de rang : 13 pour \(10^{-3}\)), 06 « Fibonacci »
  (notations \(\lambda\), \(\mu\) du cours ; \(F_n\) entier le plus proche de \(\varphi^n/\sqrt5\), \(F_{30} = 832\,040\)),
  08 (nouvelle question 5 : rang 12 par la quantité conjuguée, 14 par les accroissements finis, 11 en réalité),
  09 Héron (\(e_{n+1} = e_n^2/(2u_n)\), \(e_3 \approx 9{,}6 \times 10^{-6}\), \(e_4 \approx 3{,}3 \times 10^{-11}\)), 10
  « \(e\) par deux suites adjacentes » (rang 9 pour \(10^{-6}\)) ; exercice 01, Q3 récrite sans « \(\ll\) ».
  Formules longues mises en `aligned` (les deux qui défilaient dans la base). Tous les nombres recalculés en Python.
- Téléphone : une vingtaine de formules du cours, des méthodes et des exercices coupées (`aligned` ou formule en ligne scindée),
  tableau du §12 ramené à trois colonnes ; « plus de 12 000 termes » écrit \(12\,000\) (le nombre était coupé
  en fin de ligne).

**Erreurs et défauts corrigés**

- §11 : « 81 itérations » pour \(u_{n+1} = \cos u_n\) reposait sur \(\lvert u_0 - \ell\rvert \le 1\) non justifié :
  intervalle stable \([0, 1]\), \(\lvert u_n - \ell\rvert \le (\sin 1)^n\), \(n \ge 6\ln 10/(-\ln \sin 1) \approx 80{,}04\).
- Exercice Fibonacci : équivalent \(\sim\) (notion du second semestre) et constantes \(A\), \(B\) au lieu de \(\lambda\), \(\mu\).
- Exercices : signes « < » bruts et « \(\ll\) » dans des formules, deux formules trop larges.
- Cartes : \(\Sigma\), \(q^k\), \(A\)/\(B\), \(I\) au lieu de \(J\) (intervalle stable), « \(\ll\) », « à partir d'un rang »
  imprécis ; cartes réécrites en `\\( … \\)` quand la mise en forme automatique les coupait.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments aux §2, §4, §6, §8, §10, §11 |
| Méthodes | 10 | 10 | introduction, méthode 3 complétée ; « Pièges classiques » unique |
| Exercices | 12 (dont Concours) | 12 (dont Concours, en fin) | réordonnés par difficulté ; 5 réécrits, questions de rang ajoutées |
| Cartes | 59 | 62 | 3 ajoutées en fin (escalier / escargot, qualitatif / quantitatif, méthode de Newton `cat:'form'`) ; 14 retouchées sur place, sans déplacement (14, 16, 20, 22, 23, 24, 27, 28, 29, 32, 41, 42, 43, 44) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html suit` donne « suit : 59 → 62 ;
états conservés 59/59 ; question et réponse retouchées : 24←24 » (chaque carte garde son état).

**Simulateur `drawSuite`** (`chapitres/interactif/suites.js`, dépend de `trace-maths` ; balisage `suit-simu`
refait ; `#suit-canvas{ --h:500px; }`, était 470 px). L'ancien simulateur (escalier seul, dans `index.html`,
avec une suite logistique hors programme) est retiré d'`index.html`. Quatre vues :

- « \(u_{n+1} = f(u_n)\) » : cinq fonctions (\(\sqrt{2 + x}\), \(1/(1 + x)\), \(\cos x\), \((x^2 + 1)/2\),
  \(ax + 1 - a\) avec \(a\) réglable), \(u_0\), \(N\) ; escalier ou escargot, zones \(f(x) \gt x\) (vert) et
  \(f(x) \lt x\) (orange), graphe des termes ; mesures : point fixe et \(f'(\ell)\), intervalle stable, sens de
  variation, \(u_N\) et son erreur ; badge (croissante, décroissante, termes alternés, stationnaire, 2-périodique,
  divergence).
- « Limite et rang N » : quatre suites, \(\varepsilon\) de 0,5 à 0,02 ; bande \([\ell - \varepsilon, \ell + \varepsilon]\),
  majorant \(v_n\), rang garanti \(v_n \le \varepsilon\) comparé au premier rang effectif, zoom.
- « Suites adjacentes » : sommes alternées (\(\ln 2\)), série de \(e\), décimales de \(\sqrt2\), dichotomie pour
  \(\cos x = x\) ; encadrement au rang \(n\), écart en échelle logarithmique.
- « Vitesse de convergence » : \(\varepsilon = 10^{-k}\) ; erreur en échelle logarithmique de \(\cos\)
  (géométrique), Héron (quadratique), \(\sum 1/k^2\) (lente), rangs atteints et rang garanti par \((\sin 1)^n\).
- Essai scripté (33 réglages, ordinateur, téléphone, sombre) : toile peinte, badge rempli, au plus une mesure
  vide, aucune erreur JS ; captures relues.

**Fiche de révision** : `fiches/src/suites.html` (`data-annee="1"`, domaine « Analyse ») : en tête « Prouver une
limite : quel outil pour quelle question » (tableau hypothèse → conclusion et démarche qualitatif puis
quantitatif), blocs §1 à §11, pièges classiques ; **2 pages** en aperçu (`node tools/fiches.js suites
--apercu`), pages relues. `--site` n'a pas été lancé (consigne).

**Contrôles**

`node tools/chapitres.js` OK (`--verifier` : données dérivées à jour) ; `validate.py` : seuls les messages des fiches
(suites absente de `__FICHES` ; onglet « fiche » sans fiche pour les huit chapitres du lot MA-1) ; `check_js.py` :
0 bloc en erreur (20 blocs, après retrait de l'ancien simulateur) ; `node --check chapitres/interactif/suites.js`
OK ; suite `site` (`--chapitres=suites`) : 15 contrôles OK ; suite `mobile` (`--chapitres=suites`) : 16 contrôles
OK, aucun débordement à 390 px ; `apercu-chapitre.js suites` : « aucun problème », sans avertissement (la
formule du produit de limites, qui défilait de 48 px, est coupée) ; `--telephone` : « aucun problème », 11
informations « formule qui défile dans son cadre », toutes de 38 px au plus (33 avant les coupures) ; captures
des six onglets et des 62 cartes relues (ordinateur et téléphone).

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- La suite logistique de l'ancien simulateur a été retirée (hors programme, comportement chaotique) ; Héron
  passe dans la vue « Vitesse de convergence ».
- Exercices renumérotés (ordre de difficulté) : si une vidéo ou un document extérieur cite un numéro
  d'exercice de ce chapitre, il est à revoir (aucun renvoi trouvé dans le dépôt).
