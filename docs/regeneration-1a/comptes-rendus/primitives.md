# Rapport — régénération 1A : primitives (Primitives), lot MA-2

Base : `c96ad74`. Inventaire : `docs/programme-ptsi/mathematiques/primitives.md` (partie « Calcul de
primitives » de la section « Techniques fondamentales de calcul différentiel et intégral » du programme de
mathématiques PTSI, premier semestre, avec les renvois « Polynômes » f) et linéarisation). `CHAPTERS` n'a pas
été modifié (pas de simulateur : `drawFn` reste `null`). Le contenu de base était juste et couvrait tout le
programme : ses calculs ont été refaits avec sympy (primitives, intégrales, Wallis, exercices) et mpmath
(valeurs numériques), sans erreur de fond. Le travail a porté sur un complément (§11), un schéma interactif,
l'affichage (54 formules qui défilaient au téléphone, 3 avertissements sur ordinateur) et les cartes.

**Ajouts au cours (§1 à §10 gardés, numéros et titres gardés)**

- Bloc « AU PROGRAMME · PTSI » : ligne « Complément » (§11, sans capacité nouvelle) ; paragraphe de renvoi à
  la 2ᵉ année (intégration par parties et changement de variable sur un intervalle quelconque,
  « Intégrales généralisées », §3).
- §1 : phrase sur les fonctions à valeurs complexes (renvoi au §5).
- §2 : **schéma interactif `prim-aire`** (`chapitres/interactif/primitives.js`, « dépend : trace-maths ») :
  en haut \(f\) et l'aire algébrique de 0 à \(x\) (vert si comptée +, rouge si comptée −) ; en bas une
  primitive \(F\), le segment vertical \(F(x) - F(0)\) égal à l'aire, la tangente de pente \(f(x)\), et en option
  d'autres primitives \(F + k\) (tangentes parallèles). Réglages : fonction (\(3x^2 - 4x + 1\), \(\cos x\),
  \(\frac{1}{1 + x^2}\), \(\mathrm e^{-x^2}\), cette dernière intégrée numériquement par Simpson), abscisse \(x\),
  constante \(c = F(0)\), case « Afficher d'autres primitives » (label relié). Gabarit étroit pour le téléphone ;
  figure fixe de repli tirée du rendu (état par défaut), avec `aria-label` descriptif.
- **§11 · Lire une primitive : variations, parité, périodicité** (nouveau, avant « Pour aller plus loin ») :
  variations et encadrement \(m(b - a) \le F(b) - F(a) \le M(b - a)\) (renvoi aux accroissements finis) ;
  parité (primitives d'une fonction impaire toutes paires ; d'une fonction paire, seule celle nulle en 0 est
  impaire), avec démonstration ; périodicité \(F(x + T) - F(x) = \int_0^T f\) (formule nommée), avec
  démonstration ; exemples \(\sin^3\) (périodique) et \(\cos^2\) (non périodique) ; sinus intégral
  \(\mathrm{Si}\) étudié sans formule (maximum en \(\pi\), \(\mathrm{Si}(\pi) \approx 1{,}852\),
  \(\mathrm{Si}(2\pi) \approx 1{,}418\), \(\mathrm{Si}(3\pi) \approx 1{,}675\), vérifiés avec mpmath) ; renvoi
  « Intégrales » §7 ; erreur classique.
- §5 : démonstration de la primitive de \(\mathrm e^{ax}\cos(bx)\) réécrite avec \(C = \cos(bx)\),
  \(S = \sin(bx)\) (même calcul, lisible et sans débordement).
- §6 : produits en sommes écrits « \(2\cos a\cos b = \cos(a + b) + \cos(a - b)\) » (et les deux autres), plus
  courts ; exemples adaptés.
- §8 : contrôle de l'exemple reformulé (numérateur \(-(x^2 - 1) + 3x^2 = 2x^2 + 1\) explicité).
- Affichage : intervalles `]-a, b[` réécrits `\left]-a, b\right[` (le moins y était composé comme une
  soustraction, avec une espace parasite) ; `\Big[-…` et `\big[-…` réécrits `\Big[{-}…` (même défaut) ;
  une quarantaine de formules longues mises en colonnes (`aligned`) ou scindées par « soit », dans le cours,
  les méthodes et les exercices ; tableau du §4 allégé (condition sur \(u^\alpha\) sortie du tableau).

**Méthodes** : 10 → 10. Exemples éclair des méthodes 2, 5, 6, 7, 10 remis en forme (intervalles, formules en
colonnes) ; contenu inchangé (revérifié).

**Exercices** : 13 → 13 (dont le « Concours PT », toujours en fin), ordre inchangé. **Exercice 03 + Q4** :
parité et périodicité des primitives \(F_2\), \(F_3\) de \(\sin^2\), \(\sin^3\) nulles en 0, sans les calculer
(\(F_2\) impaire, non périodique car \(\int_0^{2\pi}\sin^2 = \pi\) ; \(F_3\) paire et \(2\pi\)-périodique ;
contrôle par \(F_2 = \frac x2 - \frac{\sin 2x}{4}\), \(F_3 = \frac23 - \cos x + \frac{\cos^3 x}{3}\), vérifiés avec
sympy). Exercice 06 (Wallis) : étapes intermédiaires de \(W_{2p+2}\), \(W_{2p+3}\) simplifiées d'une ligne.
Exercice 12 (charge d'un condensateur) : primitive réécrite avec \(B(s) = \sin(\omega s) + \omega\tau\cos(\omega s)\),
\(q(t) = \frac{I_0\tau}{1 + \omega^2\tau^2}\big(\omega\tau - \mathrm e^{-t/\tau}B(t)\big)\), et justification de la
limite ajoutée (\(\lvert B\rvert \le 1 + \omega\tau\)) ; même résultat. Concours : décomposition de \(f\) factorisée
par \(\frac13\), limite de E1 écrite avec `\lim`. Partout ailleurs : mise en forme seulement.

**Erreurs et défauts corrigés**

- Aucune erreur de calcul trouvée (cours, méthodes, exercices, cartes revérifiés).
- Carte 5 : « \(\ln\lvert x\rvert + c\) (sur \(\mathbb R^*\) ; attention, constantes…) » → « sur
  \(\left]-\infty, 0\right[\) comme sur \(\left]0, +\infty\right[\) » d'abord (une primitive se donne sur un
  intervalle : erreur classique du §1), la remarque sur les constantes ensuite.
- Exercice 12 : la limite de \(q(t)\) était affirmée sans dire que le facteur trigonométrique reste borné.
- Affichage : moins binaires dans les intervalles et les crochets (environ 30 occurrences), formules trop
  larges (3 avertissements sur ordinateur, 54 informations au téléphone) ; cartes en texte brut dont la mise en
  forme automatique séparait mal texte et formules (18, 19 surtout) réécrites en `\\( … \\)`.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 11 § + hors programme | §11 nouveau ; compléments aux §1, §2, §5, §6, §8 |
| Schémas interactifs | 0 | 1 | `prim-aire` (§2), dans `chapitres/interactif/primitives.js` (« dépend : trace-maths ») |
| Méthodes | 10 | 10 | exemples éclair remis en forme |
| Exercices | 13 (dont 1 Concours PT) | 13 (dont 1 Concours PT) | 1 question ajoutée (03 Q4) ; 06, 12, Concours réécrits par endroits |
| Cartes | 39 | 45 | 6 ajoutées en fin (puissances \(x^\alpha\) et \(1/x^n\) ; \(u'/\sqrt{1 - u^2}\), \(u'\cos u\), \(u'\operatorname{ch} u\) ; piège \(\int_{-1}^1 \mathrm dx/x^2\) ; parité ; périodicité ; primitive qui vaut \(y_0\) en \(x_0\)) ; 16 retouchées sur place sans déplacement (2, 3, 5, 6, 10, 11, 13, 16, 17, 18, 19, 23, 30, 34, 35, 37) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html prim` donne « prim : 39 → 45 ;
états conservés 39/39 ; question et réponse retouchées : 6←6 13←13 » (ces deux cartes, retouchées sur leurs
deux faces, gardent leur état par leur rang).

**Simulateur** : aucun (le programme n'en appelle pas pour ce chapitre ; `drawFn` reste `null`). Le schéma
interactif `prim-aire` couvre ce qu'un simulateur apporterait (lien aire ↔ primitive, constante d'intégration,
famille de primitives). Captures des quatre fonctions et de plusieurs réglages sur ordinateur, téléphone et
thème sombre : textes lisibles, aucune erreur JS.

**Fiche de révision** : `fiches/src/primitives.html` (`data-annee="1"`, domaine « Analyse ») : encadré « Les six
formules du chapitre », puis §1 à §11 et « Pièges classiques » ; **2 pages** en aperçu
(`node tools/fiches.js primitives --apercu`), pages relues ; `--site` non lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (primitives absente
de `__FICHES` ; onglet « fiche » sans fiche pour les chapitres du lot MA-2) ; `check_js.py` : 20 blocs,
0 en erreur ; `node --check chapitres/interactif/primitives.js` OK ; suite `site --chapitres=primitives` : tout
est OK (15 contrôles, 45 cartes) ; suite `mobile --chapitres=primitives` : tout est OK (16 contrôles, aucun
débordement à 390 px) ; `apercu-chapitre.js primitives` : ordinateur « ✓ aucun problème », sans avertissement
ni information ; `--sombre` : « ✓ aucun problème » ; `--telephone` : « ✓ aucun problème », 10 informations
« formule qui défile dans son cadre » (5 à 23 px : tableau du §4, produits en sommes, quelques lignes
d'exercices), contre 54 au départ.

**Points d'attention**

- Pour l'intégrateur : composer la fiche avec `node tools/fiches.js --site` (registre `__FICHES`, aperçus),
  ajouter `primitives.md` à la liste de `docs/programme-ptsi/mathematiques/README.md`, et faire le bump de
  `CACHE_VERSION` à la publication.
- La figure fixe de la vitesse au §2 (déjà présente à la base, non modifiée) défile horizontalement au
  téléphone ; elle reste lisible.
- §11 est un complément d'application (aucune capacité nouvelle) : il prépare « Intégrales » §7 et l'étude
  des fonctions définies par une intégrale ; signalé comme tel dans le bloc AU PROGRAMME.
