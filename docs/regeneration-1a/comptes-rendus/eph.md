# Rapport — régénération 1A : eph (Diagrammes E-pH), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/eph.md` (partie 4.4.2 du programme PTSI,
bloc « Diagrammes potentiel-pH », avec l'introduction de la partie 4.4). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : les sept capacités officielles et la capacité expérimentale, avec leurs § et méthodes ; la construction n'est exigible que dans son principe ; conventions de tracé toujours précisées ; renvois en liens vers `oxred`, `acidobase`, `precipitation` ; hors programme (corrosion, immunité, passivation) annoncé en fin de chapitre.
- §4 : encadré « Quelles frontières bougent avec \(c_{\text{tr}}\) ? » (une pour une et deux solides : fixes ; ion/solide et I₂/I⁻ : \(E = 0{,}54 - 0{,}03\log c_{\text{tr}}\)) ; §5 : couples de l'eau écrits en milieu basique (mêmes droites) ; §6 : constante toujours calculée avec les \(E^\circ\) (lien avec « Oxydoréduction » §4), lenteur de l'oxydation de Fe²⁺ en milieu acide ; §8 : seuil général \(\text{pH}_d = 4{,}5 + 2\log c_{\text{tr}}\) ; §9 : les couples de l'eau sont lents (lien `cinetique`).
- **§11 · Un procédé lu sur les diagrammes : purifier une solution de zinc** (nouveau) : superposition fer, zinc, Cu²⁺/Cu et O₂/H₂O (figure à trois étapes), précipitation sélective du fer après oxydation par l'air et neutralisation par ZnO, cémentation du cuivre par le zinc, exemple chiffré sur 1,0 m³ (pH d'apparition, \([\mathrm{Fe^{3+}}]\) résiduel, masses de O₂, de zinc et de cuivre), confrontation à la cinétique, renvoi à `electrochimie` (2ᵉ année) et `precipitation` §8.
- Schéma interactif `eph-fer` refait : domaines colorés, noms des espèces, lecture « espèce dissoute majoritaire / solide présent / le métal existe », vue étroite du téléphone ; le mot « corrosion » n'y figure plus. `eph-eau` : écart constant de 1,23 V affiché, vue étroite. Légende de la figure : pH 7,45.
- Méthodes : méthode 7 corrigée (\(\log K^\circ\) avec les \(E^\circ\), l'écart entre frontières seulement qualitatif) ; **méthode 10** « Choisir le pH et le réactif d'une séparation » ; un piège ajouté aux « Pièges classiques ».
- Exercices : nouveaux **EXO 09** « Le peroxyde d'hydrogène, une espèce sans domaine » (★★ : frontières, dismutation à tout pH, \(E^\circ(\mathrm{O_2/H_2O})\) retrouvé, métastabilité) et **EXO 11** « Lire un diagramme fourni : l'aluminium » (★★★ : figure à domaines A à D, frontières verticales par \(K_s\) et \(K\), pentes −0,06 et −0,08, eau, casserole et soude) ; déferrisation devenue EXO 08 et iode EXO 10 pour une difficulté croissante ; Concours PT en dernier.
- Téléphone : une quinzaine de formules en ligne coupées, formule du §7 sur quatre lignes.

**Erreurs et défauts corrigés**

- Carte 24 : « les frontières entre deux espèces dissoutes n'en dépendent pas » (faux pour I₂/I⁻) ; méthode 7 : \(\log K^\circ\) « d'après l'écart entre les frontières ».
- EXO 06 : \(K_s(\mathrm{Fe(OH)_2}) = 10^{-15}\) au lieu du pK<sub>s</sub> 15,1 du cours (pH 9,5 → 9,45), notations OH⁻, pOH en italique, mol/L ; Q2 ne répondait pas à la question (espèces stables à pH 7) ; équation écrite avec H⁺ à pH 7.
- EXO 04 : « caractère totale » ; conventions de tracé absentes de la lecture des domaines. EXO 02 : flèches dans les demi-équations. Étoiles de difficulté non croissantes (★★★ en 04 et 06).
- Carte 2 : date « 1938 » incertaine retirée. Cartes 18, 19 : dismutation « auto-oxydation », « domaine vide pincé ». « Pour aller plus loin » : le domaine de l'or « recoupe » la bande de l'eau (il l'englobe).
- Simulateur : graduations trompeuses, aucun nom d'espèce, zones de corrosion (2ᵉ année) au cœur du mode principal.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 11 § + hors programme | §11 nouveau ; compléments aux §4, §5, §6, §8, §9 |
| Schémas | 2 interactifs | 2 interactifs refaits + 2 figures | figure du §11, diagramme de l'aluminium (EXO 11) |
| Méthodes | 9 | 10 | méthode 10 ; méthode 7 corrigée ; « Pièges classiques » |
| Exercices | 10 | 12 | EXO 09 et EXO 11 nouveaux ; 06 réécrit ; Concours PT en dernier |
| Cartes | 33 | 44 | 11 ajoutées en fin de paquet ; 7 réponses retouchées sur place (2, 4, 17, 18, 19, 24, 25) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html eph` donne « eph : 33 → 44 ;
états conservés 33/33 ».

**Simulateur `drawEph`** (`chapitres/interactif/eph.js`, balisage `eph-simu` d'`index.html`)

- Réécrit : 4 modes `data-eph-mode` — « Diagramme du fer » (concentration de tracé, point (pH, \(E\))), « Stabilité de l'eau », « Fer, eau et dioxygène » (eau aérée ou non), « Dichlore et pH » (seuil de dismutation, médiamutation, réaction au pH choisi) ; zones de corrosion, d'immunité et de passivation seulement par la case « (2ᵉ année) » (`<label for>`).
- Badge et cinq mesures remplis dans tous les modes ; `drawEph.etat` rempli ; noms d'espèces détourés ; hauteur de toile inchangée.
- Captures : 10 cas sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide, aucune erreur JS.

**Fiche de révision** : `fiches/src/eph.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js eph --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (eph absente de `__FICHES` ;
onglet « fiche » sans fiche pour les chapitres de chimie du lot, déjà à la base) et une erreur présente à la base
(`equilchim` : `drawEq` non défini dans `chapitres/interactif/equilchim.js`, fichier non touché) ; `check_js.py` :
0 bloc en erreur ; `node --check` OK ; suite `mobile` (`--chapitres=eph`) : OK ; suite `site`
(`--chapitres=eph`) : 14 contrôles sur 15, le seul échec étant cette même fonction `drawEq` absente (`equilchim`) ;
`apercu-chapitre.js eph` ordinateur et `--telephone` : aucun problème, captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- Erreur `drawEq` (`equilchim`) héritée de la base : à régler avec le rédacteur de ce chapitre.
- Le panneau `eph-simu` d'`index.html` a été remplacé (nouveaux boutons et réglages) : bump de `CACHE_VERSION` à la publication.
