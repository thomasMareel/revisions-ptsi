# Rapport — régénération 1A : series (Séries numériques), lot MA-2

Base : `c96ad74`. Inventaire : `docs/programme-ptsi/mathematiques/series.md` (section « Séries numériques » du
programme de PTSI, paragraphes a) à c), avec son bandeau : prolonger l'étude des suites, appliquer les techniques
d'analyse asymptotique ; suites sommables sans développement théorique). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres gardés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : citation du bandeau, chapitres d'appui (suites, analyse asymptotique,
  intégrales), capacités a) à c) dans l'ordre du programme avec leurs § (§1 à §12), hors-programme (critère de
  Cauchy, semi-convergence) et notions de PT seulement (d'Alembert, séries alternées, produit de Cauchy).
- §1 : justification de la linéarité (passage à la limite dans les sommes partielles), preuve de « convergente +
  divergente = divergente ». §3 : paragraphe « dans l'autre sens » (renvoi au §11). §5 : convergence absolue de la
  série exponentielle, \(0 \le \mathrm e - S_n \le \frac{3}{(n+1)!}\), rang \(n = 9\) (dix termes) pour \(10^{-6}\).
- §6 : « même nature, pas même somme » (\(\frac{1}{n(n+1)}\) et \(\frac{1}{n^2}\)). §7 : indices de sommation de
  l'encadrement précisés, positivité inutile à l'encadrement, lien avec « Intégrales ». §8 : renvois aux nouveaux
  numéros d'exercices, primitives \(\ln(\ln t)\) et \(-\frac{1}{\ln t}\). §9 : vocabulaire des suites sommables.
  §10 : tableau des séries de référence (nature, somme).
- **§11 · Étudier une suite à l'aide d'une série** (nouveau) : \(\lim a_n = a_0 + \sum(a_{n+1} - a_n)\), méthode en
  trois étapes, constante d'Euler (\(b_n \sim -\frac{1}{2n^2}\), \(H_n = \ln n + \gamma + o(1)\)), somme des
  \(\frac{1}{\sqrt k}\) (\(2\sqrt n + C + o(1)\), \(C \approx -1{,}4604\)), renvoi à Stirling (exercice 8).
- **§12 · Valeur approchée d'une somme** (nouveau) : majorants usuels du reste (sans intégrale généralisée),
  tableau des rangs pour \(10^{-6}\) (20, 9, 708, \(10^6\), 707), somme corrigée \(M_n\) (erreur
  \(\le \frac{1}{2n(n+1)}\), 707 termes garantis, 69 suffisent en réalité), fonctions Python `somme` et `rang`
  exécutées (sortie recopiée), encadré « garanti ou constaté ».
- « Pour aller plus loin » : comparaison série-intégrale généralisée (PT) et formule de Stirling (hors programme)
  ajoutées, renvois d'exercices corrigés (6 et 9).
- Méthodes : méthode 3 « Télescoper : calculer une somme, ou étudier une suite » (étape 5 et exemple
  \(H_n - \ln n\)) ; méthode 8, étape 4 (somme corrigée) ; les deux encadrés « Piège » épars (après les méthodes 4
  et 7) fondus dans l'encadré final **« Pièges classiques »**, complété (mauvais sens de comparaison, équivalents ≠
  même somme, rectangles, \(\sum a_n\) au lieu de \(\sum(a_{n+1} - a_n)\), rang sans majorant).
- Exercices : ordre de difficulté croissante (★ : 01, 02 ; ★★ : 03 à 07 ; ★★★ : 08 à 11 ; Concours en fin), d'où
  des numéros décalés (renvois internes, cartes 11 et 19 mis à jour). Ajouts : exercice 03 Q3 (reste exact
  \(\frac{1}{2(N+1)(N+2)} \sim \frac{1}{2N^2}\), comparé à \(\sum\frac{1}{n^3}\)) ; exercice 08 Q5
  (\(a_n = \ln(n!) - (n + \frac12)\ln n + n\) converge, \(n! \sim C\sqrt n\,(n/\mathrm e)^n\), \(a_{100} \approx 0{,}9198\)
  contre \(\ln\sqrt{2\pi} \approx 0{,}9189\)). Exercice 04 Q2 : positivité justifiée. Tous les nombres (base et
  ajouts) recalculés en Python (mpmath, sympy).
- Affichage : une quarantaine de formules coupées (`aligned`, formules en ligne scindées, notations \(b_n\), \(T\))
  pour l'ordinateur et le téléphone (390 px) : plus aucune formule qui défile, ni dans le cours, ni dans les méthodes,
  ni dans les solutions ouvertes.

**Erreurs et défauts corrigés**

- Carte 25 : \(\sum\frac{(-1)^{k-1}}{k} = \ln 2\) présenté comme hors programme ; c'est un résultat exigible
  (Taylor-Lagrange), seule la semi-convergence est hors programme.
- §7 : encadrement sommé sans préciser les indices (l'inégalité de droite n'a de sens que dès \(n_0 + 1\)) ;
  « trois décimales exactes » pour une erreur \(\le 10^{-3}\) ; §5 : « neuf termes après le premier » ambigu.
- Exercices : signes « < » bruts dans des formules (exercice 01), paragraphes `<p><br>` vides. Cours et exercices :
  5 formules défilaient sur ordinateur dans la base (de 19 à 173 px).
- Cartes 4, 6, 8, 10, 11, 19 imprécises (raison complexe, \(\frac{\pi^2}{6}\) admis, \(\mathrm e^z\) complexe,
  « signe constant » de quelle suite, contre-exemple explicite, preuve PTSI par suites adjacentes).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 12 § + hors programme | §11, §12 nouveaux ; compléments aux §1, §3, §5 à §10 |
| Méthodes | 10 | 10 | méthodes 3 et 8 complétées ; « Pièges classiques » unique |
| Exercices | 12 (dont Concours) | 12 (dont Concours, en fin) | réordonnés par difficulté ; 2 questions ajoutées (03 Q3, 08 Q5) |
| Cartes | 39 | 45 | 6 ajoutées en fin (nombre fini de termes, suite par série des différences, démonstration du critère de Riemann, équivalents ≠ même somme, nombre de termes pour \(10^{-6}\) `cat:'val'`, \(\sum\frac{\cos n\theta}{2^n}\) `cat:'form'`) ; 7 retouchées sur place, sans déplacement (4, 6, 8, 10, 11, 19, 25) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html ser` donne « ser : 39 → 45 ;
états conservés 39/39 ».

**Simulateur `drawSer`** (`chapitres/interactif/series.js`, dépend de `trace-maths` ; balisage `ser-simu` refait ;
`#ser-canvas{ --h:560px; }` ajouté dans la région SIMU). L'ancien simulateur (une seule vue de sommes partielles,
dans `index.html`, avec une « Riemann alternée » sans appui en PTSI) est retiré d'`index.html` (fonction, bloc et
la fonction `factorial` qui ne servait qu'à lui). Quatre vues (`data-ser-mode`) :

- « Sommes partielles » : six séries (géométrique avec \(q\) réglable de −1,1 à 1,1, exponentielle avec \(x\),
  télescopique, harmonique, Riemann avec \(\alpha\), harmonique alternée) ; termes en bâtons, sommes partielles,
  limite, courbe de référence (\(\ln n + \gamma\), \(\frac{n^{1-\alpha}}{1-\alpha}\)) ; badge : nature et raison.
- « Rectangles » : six fonctions (décroissantes \(\frac1t\), \(\frac{1}{t^2}\), \(\frac{1}{\sqrt t}\), \(\frac{1}{t\ln t}\) ;
  croissantes \(\sqrt t\), \(\ln t\)), rectangles sur \([k, k+1]\) ou \([k-1, k]\), premier terme mis à part ;
  en bas, \(S_n\) entre ses bornes intégrales.
- « Comparaison » : huit couples (majoration, minoration, équivalents, développement limité, \(\frac{n!}{n^n} \le \frac{2}{n^2}\),
  règle \(n^\alpha u_n\), convergence absolue, piège des équivalents de signe variable) ; rapport \(u_n/v_n\) et
  sommes partielles des deux séries.
- « Précision » : erreur \(\lvert S - S_n\rvert\) en échelle logarithmique pour cinq séries (\(\frac{1}{2^k}\),
  \(\frac{1}{k!}\), \(\frac{1}{k^3}\), \(\frac{1}{k^2}\), somme corrigée), \(\varepsilon = 10^{-k}\) réglable ; rang garanti
  par le majorant du reste comparé au rang effectif (mêmes valeurs que le tableau du §12).
- Essai scripté (toutes les options des quatre vues, balayage des curseurs, ordinateur, téléphone, sombre) : toile
  peinte, badge rempli, aucune mesure vide, aucun NaN, aucune erreur JS ; captures relues. Restes calculés par
  Euler-Maclaurin, vérifiés contre mpmath.

**Fiche de révision** : `fiches/src/series.html` (`data-annee="1"`, domaine « Analyse ») : en tête « Déterminer
la nature d'une série, et parfois sa somme » (tableau des séries de référence et ordre des questions), blocs §1 à
§9, §11, §12, pièges classiques ; **2 pages** en aperçu (`node tools/fiches.js series --apercu`), pages relues.
`--site` n'a pas été lancé (consigne).

**Contrôles**

`node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (series absente de `__FICHES` ; onglet
« fiche » sans fiche pour asympt, series, fdv, primitives, integrales, dl, edo) ; `check_js.py` : 0 bloc en erreur
(20 blocs, après retrait de l'ancien simulateur) ; `node --check chapitres/interactif/series.js` OK ; suite `site`
(`--chapitres=series`) : 15 contrôles OK ; suite `mobile` (`--chapitres=series`) : 16 contrôles OK, aucun
débordement à 390 px ; `apercu-chapitre.js series` : « aucun problème », sans avertissement (5 dans la base) ;
`--telephone` : « aucun problème », sans information « formule qui défile » ; captures des six onglets et des
45 cartes relues (ordinateur et téléphone).

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- `docs/programme-ptsi/mathematiques/README.md` : ajouter `series.md` à la liste (fichier hors de mon périmètre).
- `chapitres/suites2a.html` renvoie à « Séries numériques (§8) » pour la comparaison somme-intégrale : c'est le §7
  (le numéro était déjà faux dans la base ; fichier hors de mon périmètre).
- Exercices renumérotés : aucun renvoi extérieur au chapitre trouvé dans le dépôt (vidéos comprises).
