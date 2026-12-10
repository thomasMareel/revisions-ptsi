# Rapport — régénération 1A : `cine` (Cinématique, préfixe `cine`), lot SI-3

Base `9101262`. Livraison : commit `08699fe` (4 fichiers : `chapitres/cine.html`,
`chapitres/interactif/cine.js`, `fiches/src/cine.html`, `index.html`). Inventaire : `inventaire.md` (même dossier).

## Ajouts et corrections

- **Cours** : AU PROGRAMME + 6 § → AU PROGRAMME + 10 § (§1 à §6 gardés, titres inchangés). Bloc AU
  PROGRAMME refait (S1/S2, renvois aux chapitres voisins, notations). Compléments : paramétrage (repère
  lié, figure de changement de base, produits des vecteurs de base), trajectoire et dépendance au
  référentiel, formule de dérivation dans une base mobile (démontrée), démonstration de « BABAR » et de
  l'équiprojectivité, formes particulières du torseur, composition démontrée (grue : triangle des
  vitesses, spirale). Nouveaux : §7 accélération d'un point d'un solide (axe fixe, meuleuse ; transport
  des accélérations « pour aller plus loin »), §8 loi entrée-sortie géométrique (fermetures, démarche,
  bielle-manivelle complète), §9 loi cinématique (dérivation ou fermeture cinématique, points morts),
  §10 contact entre solides mobiles (vitesse de glissement, roues de friction, came excentrique).
  13 figures SVG nouvelles + schéma interactif `cine-bielle` (bielle-manivelle animée, §8/§9).
  Repère de Frenet et coordonnées cylindriques signalés comme rappels de physique ; Coriolis « pour
  aller plus loin ».
- **Méthodes** : 5 → 10 (paramétrer, dériver dans une base mobile, composer, roulement/glissement,
  accélération) + encadré des pièges.
- **Exercices** : 7 → 12 (11 + 1 « Concours PT », robot mobile à deux roues motrices). Erreurs
  corrigées : exo 04 (\(\Omega\) vecteur/scalaire), titre de l'exo 06, exo 07 (0,692 → 0,693),
  notations \(\vec v\) → \(\vec V(P, i/j)\), « ê_r » des figures, U+20D7 des anciens libellés ; schéma
  encombré du train planétaire (exo 08) redessiné, schémas des exos 03 et 07 décollés.
- **Cartes** : 27 → 45 (18 ajoutées en fin de paquet) ; 17 réponses retouchées sur place, aucune question.
  Migration vérifiée avec le vrai `flashLoadState` : 27 états gardés, 0 remis à zéro.
- **Simulateur** : refait dans `chapitres/interactif/cine.js` (`window.drawCine`) : l'ancien traçait des
  trajectoires de point (déjà dans « Cinématique du point »). 3 cas (`data-cine-mode`) : bielle-manivelle
  (construction de \(\vec V(B)\) par BABAR, CIR de la bielle), excentrique et poussoir à galet,
  système à coulisse (retour rapide) ; loi E/S et vitesses tracées, composition visible. Ancien code
  retiré d'`index.html`, panneau `cine-simu` réécrit ; ligne `#cine-canvas{ --h:600px; }` ajoutée dans
  la région SIMU (la ligne de redimensionnement commune n'est pas touchée). Regardé sur ordinateur,
  téléphone et en sombre ; valeurs vérifiées à la main.
- **Fiche** : `fiches/src/cine.html`, `data-annee="1"`, 2 pages (✓).

## Contrôles

- `node tools/chapitres.js` OK (`--verifier` : données à jour) ; `check_js.py` : 0 bloc en erreur ;
  `node --check chapitres/interactif/cine.js` OK.
- `validate.py` : messages sur les fiches (registre à régénérer par `--site`) et deux erreurs **déjà
  présentes dans la base** (`drawLia`, `drawEnsi` déclarés sans fichier : chapitres `liaisons` et
  `energsi` du lot).
- Suite `site --chapitres=cine` : seul échec, ces mêmes `drawLia`/`drawEnsi` (base) ; simulateur peint
  en clair et en sombre, 45 cartes, aucune erreur console. Suite `mobile --chapitres=cine` : OK.
- Suite `interactions` (lancée en plus, à cause du point signalé) : rien sur `cine` (schéma `cine-bielle`
  monté, réagit à son curseur, libellés ≥ 12 px et non coupés au téléphone ; `cine-simu` : 3 cas peints,
  badge renseigné, aucune mesure vide). Seul échec de contenu : `prec-simu : 2 cas seulement` (chapitre
  `precision`, pas le mien) ; puis délai maximal de 14 min dépassé (même arrêt dans le journal de `transm`).
- `apercu-chapitre.js cine` : ✓ aucun problème, aucun avertissement. `--telephone` : ✓ aucun problème ;
  22 avertissements « formule qui défile dans son cadre » (5 à 51 px : torseurs et transports du §3,
  solutions des exos 08, 10, 11), restants après découpage de plus de 50 formules.
- Fiche : `node tools/fiches.js cine --apercu` → ✓, 2 pages.

## Points d'attention

- Hauteur de toile : `#cine-canvas` figure encore dans la règle commune
  `#stat-canvas, #cc-canvas, #cpx-canvas, #cine-canvas{ --h:480px; }` (région SIMU, non touchée) ; j'ai
  ajouté juste après `#mcin-canvas` une ligne à moi `#cine-canvas{ --h:600px; }` qui l'emporte (la toile
  porte le mécanisme et deux graphes). L'intégrateur peut retirer `#cine-canvas` de la règle commune.
- Le tableau des liaisons du §4 (un `array` MathJax de 9 lignes, illisible au téléphone) est désormais
  un tableau HTML ; les
  définitions détaillées du roulement et du glissement restent dans « Liaisons » (renvoi, pas de doublon).
- Accélération : notation \(\vec\Gamma\) des chapitres de dynamique ; transport des accélérations et
  Coriolis « pour aller plus loin ».
- Registre des fiches non régénéré (`--site` laissé à l'intégrateur).
