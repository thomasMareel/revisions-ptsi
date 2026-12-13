# Rapport — régénération 1A : estat (Électrostatique (aperçu)), lot PC-2

Base : `25d3560`. Inventaire : `docs/programme-ptsi/physique-chimie/estat.md`.

## Cadre

L'électrostatique n'est pas au programme de physique-chimie de PTSI (elle ouvre l'électromagnétisme de
PT, chapitre `estat2a`). Le chapitre reste un **aperçu** : bandeau « Aperçu de la 2ᵉ année · Non exigible
en PTSI » réécrit, bloc **« AU PROGRAMME · PTSI »** créé (`.reveal` « Programme officiel » : les huit
capacités de PTSI qui s'appuient sur l'électrostatique, parties 1.2, 2.3, 2.4 et chimie 4.2, chacune avec
le § d'ici et le chapitre de 1ʳᵉ année qui la traite : `regimecontinu`, `premierordre`, `lorentz`,
`energie`, `molecules` ; puis la liste de ce qui relève de la 2ᵉ année). Chaque section commence par un
encadré « Hors programme en PTSI (vu en 2ᵉ année) » qui renvoie au § d'`estat2a` et dit ce que la PTSI
admet (\(E_p = qV\), \(E = U/d\), \(C\) donnée). Pas de doublon d'`estat2a` : aucun calcul nouveau par
Gauss ni distribution continue.

## Cours (§1 à §5 et section finale gardés, numéros et titres inchangés)

- §1 : « Quantification et grandeurs continues » (capacité 1.2, chiffrée) ; nouveau sous-titre « Charges
  dans la matière : la permittivité relative » (tableau ε_r, Na⁺Cl⁻ dans l'eau, renvoi `molecules` §10).
- §3 : nouveau sous-titre « Ce que la 1ʳᵉ année en retient » (encadré `data-nom="Force et puissance
  électriques"` : \(\vec F = q\vec E = -\overrightarrow{\operatorname{grad}}\,E_p\), \(\mathcal P =
  -\mathrm dE_p/\mathrm dt\) ; potentiel des circuits ; équilibre et stabilité, Earnshaw signalé).
- §4 : lien avec les cartes de champ magnétique de PTSI (`emag` §2) et leur différence (lignes fermées).
- §5 : nouveau sous-titre « Du condensateur plan au condensateur des circuits » (\(q = Cu_C\),
  \(i = C\,\mathrm du_C/\mathrm dt\), \(\mathcal E_C = W_e\), pourquoi le courant « traverse »).
- Section finale : analogie avec la gravitation (\(1/\varepsilon_0 \to -4\pi G\)), dipôle et conducteurs
  signalés hors des deux programmes, moment dipolaire relié à la chimie de PTSI.
- Encadrés « Exigible dès la PTSI » de fin de section complétés avec leurs renvois.
- Erreurs : aucune erreur de physique ni de calcul dans l'existant (tous les exemples et corrigés refaits :
  Coulomb, F_e/F_g, superposition, particule α, condensateurs, méthodes 1 à 6, exercices). Notation
  \(\vec u_r\) harmonisée en \(\vec e_r\). Une trentaine de formules longues coupées (`aligned`, phrase
  scindée, bloc au lieu d'une formule en ligne) : plus aucune formule qui défile, ni sur ordinateur ni au
  téléphone.

## Méthodes, exercices, cartes

- Méthodes : **6 → 7** (+ méthode 7 « Étudier un équilibre avec l'énergie potentielle électrique », avec
  exemple \(+4q/-q\) et piège ; + encadré « Pièges classiques »). Moins de 8 : le chapitre est un aperçu ;
  les savoir-faire exigibles (particule dans un champ uniforme, bilans) ont leurs méthodes dans `lorentz`.
- Exercices : **8 → 10** : nouvel EXO 03 « Pendule électrostatique : mesurer une charge avec une règle »
  (exigible en partie : ordres de grandeur, comparaison au poids et à la gravitation) ; nouvel exercice
  **CONCOURS PT** « Un électrofiltre pour dépoussiérer des fumées » (champ uniforme, condensateur plan,
  frottement fluide, vitesse de migration, dimensionnement, bilan d'énergie ; valeurs recalculées).
  Chaque énoncé porte sa mention (« Aperçu de 2ᵉ année », « Savoir-faire exigible dès la PTSI »…).
- Cartes : **30 → 39**, aucune déplacée ni supprimée ; préfixe « Hors programme en PTSI (vu en 2ᵉ
  année) : » sur les cartes 1, 3 à 6, 8 à 14, 25 (questions inchangées) ; réponses réécrites en
  LaTeX `\( … \)` (2, 7, 16 à 20, 24) ; `cat` ajouté ; neuf cartes nouvelles en fin de paquet (quantification,
  potentiel des circuits, puissance, équilibre, ordres de grandeur de champs et de capacités,
  permittivité relative, densité d'énergie, courant dans un condensateur). `migration.js` : **30/30
  états conservés**.

## Simulateur `drawEstat` (5 cas gardés)

Physique juste (champ et potentiel par superposition, condensateur par Laplace). Corrigé : têtes de
flèches des lignes de champ invisibles (bornées par la longueur du pas : ≈ 4 px) → 10 px quel que soit
le pas ; libellés (±U/2, q₁, M, échelle, consigne) entourés d'un liseré papier, lisibles sur les lignes ;
équipotentielles plus nombreuses (pas vref/6) ; **point neutre N** calculé dans tous les cas (même signe :
entre les charges ; signes opposés inégaux : au-delà de la plus petite) et marqué sur la toile ; mesure
« — (signes opposés) » remplacée par la distance de N ; cas « Condensateur » : 6ᵉ mesure (lien PTSI)
« Électron parti de l'armature − : vitesse à l'armature + » (\(\sqrt{2eU/m}\)) ; bouton « Deux charges + »
renommé « Deux charges » ; introduction et note du panneau `es-simu` complétées (aperçu, point N).
Vérifié ordinateur, téléphone et thème sombre : toile peinte, badge renseigné, aucune mesure vide.

## Fiche

`fiches/src/estat.html`, `data-annee="1"`, **2 pages** (✓) : bandeau « Ce qui sert dès la PTSI » (force
et énergie, champ uniforme, condensateur des circuits, constantes), §1 à §5 (formules d'aperçu marquées
« aperçu »), méthode « bilan d'énergie d'une particule », repères chiffrés, tableau « Où c'est exigible
en 1ʳᵉ année », pièges. Choix : les résultats de 2ᵉ année y figurent, signalés, car c'est le contenu même
de l'aperçu (précédent : fiche `assemblage`).

## Contrôles

`node tools/chapitres.js` ; `validate.py` : seuls les messages de fiches (registre non régénéré) ;
`check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/estat.js` : OK ; suites `site` et
`mobile` (`--chapitres=estat`) : OK ; `apercu-chapitre.js estat` et `--telephone` : ✓ aucun problème,
aucune information « formule qui défile », captures regardées (cours, méthodes, simulateur, exercices,
39 cartes) ; fiche ✓, deux pages regardées.

## Points d'attention

- Hors de mon périmètre : dans `index.html`, le gestionnaire de redimensionnement appelle `drawSim()`
  sans garde ; avec le manifeste de la base (sans amorce pour `rlc`), `apercu-chapitre.js` signale 72
  « drawSim is not defined » tant que `node tools/chapitres.js` n'a pas été relancé.
- Cartes 16 à 18, 20 et 21 (champ magnétique d'un solénoïde et d'un fil, force magnétique, μ₀, rayon
  de la trajectoire) : hors sujet ici (elles relèvent d'`emag` et `lorentz`), justes, gardées à leur rang
  (progression) et réécrites.
- Suite `interactions --chapitres=estat` essayée en plus : le navigateur a manqué de mémoire (autres
  rédacteurs en parallèle) ; son seul échec avant le plantage porte sur `ev`/`coniques`, pas sur ce
  chapitre. Le contrôle des cas du simulateur a été refait à part (script Playwright).
