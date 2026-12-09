# Rapport — régénération 1A : sys2 (« Systèmes du 2e ordre », préfixe s2), base 7a4c5a5

## Ajouts et corrections

- **Cours** (§ et titres conservés, bloc AU PROGRAMME · PTSI mis à jour) :
  - §1 : encadré « Stabilité » (définition, pôles à partie réelle négative, règle des signes de a₂p² + a₁p + a₀,
    ξ = 0 limite) et exemple « stable ou non ? » ; τ₁, τ₂ du régime apériodique dans un encadré `.formula`
    avec exemple chiffré ;
  - §4 : identification sur un **relevé fréquentiel** (encadré, formule ξ² = (1 − √(1 − 1/Q_r²))/2, figure
    d'un relevé mesuré + modèle, exemple complet avec contrôles) ;
  - notation \(t_{r5\%}\) harmonisée dans les figures (abaque, grandeurs de la réponse indicielle) ; libellés
    de la figure des pôles déplacés ; longues formules coupées en `aligned` (ordinateur sans avertissement,
    téléphone : 23 → 3 formules qui défilent, hors tableaux et figures).
- **Méthodes** : méthode 4 enrichie (identifier sur un relevé, exemple inverse) ; renvoi « §3 » corrigé en « §1 ».
- **Exercices** : l'exo 02 doublait l'exo 07 (même D₁, même ξ) → remplacé par « Identification sur un relevé
  fréquentiel » (servovalve + vérin, 10 pulsations, Q1-Q5).
- **Cartes** : doublon (26ᵉ, « Temps de réponse réduit minimal ») retiré ; 2 cartes ajoutées à la fin
  (identification fréquentielle, stabilité) ; carte 23 : ω_BP au lieu de ωc ; cartes 2-7, 9, 17, 18, 24, 31, 32,
  36, 38, 42 retouchées pour le rendu (ωp, Tp, ωr lus comme des produits, « −40dB » et « 1ers » en italique
  mathématique, formule trop large au téléphone, ponctuation orpheline).
- Tous les résultats numériques ont été recalculés (scripts dans `calc/`).

## Nombres

- Méthodes 10 → 10 ; exercices 12 → 12 (dont 1 « Concours PT ») ; cartes 44 → 45.

## Simulateur

Refondu dans `chapitres/interactif/sys2.js` (`window.drawSys2`), ancienne IIFE d'`index.html` retirée, panneau
`s2-simu` réécrit, `#s2-canvas{ --h:520px; }` (440 px avant). Cinq modes : réponses temporelles (échelon,
impulsion, rampe, sinusoïde ; D₁, t₁, Tp, t_m, t_r5% ; plan des pôles à côté, dessous au téléphone), abaque
du temps de réponse, résonance (Bode, ω_r, Q_r, K/2ξ, ω_BP, curseur u), réglage d'un gain (K/(p(1 + τp)),
lieu des pôles), identification sur trois relevés bruités (nacelle du §4 : ω₀ ≈ 16 rad/s, ξ ≈ 0,26).
Couleurs du thème, `__grandeur`, `__nb`, gabarit étroit ; vérifié en clair, sombre et au téléphone.
La ligne commune `if(typeof drawSys2==='function')drawSys2();` fonctionne (amorce globale).

## Fiche

`fiches/src/sys2.html`, `data-annee="1"`, **2 pages** A4 (✓, pages regardées ; `--site` non lancé).

## Contrôles

- `node tools/chapitres.js` puis `validate.py` : seuls restent les messages sur les fiches (registre) **et**
  4 erreurs « drawFn référencé mais fonction non définie » pour `bode`, `stabilite`, `precision`, `sequentiel`
  (simulateurs annoncés du lot, pas encore écrits : état de la base, hors de ce chapitre).
- `check_js.py` : blocs en erreur 0 ; `node --check chapitres/interactif/sys2.js` : OK.
- Suite `site --chapitres=sys2` : 14 contrôles OK sur 15, seul échec = ces 4 `drawFn` absents (mêmes chapitres).
- Suite `mobile --chapitres=sys2` : TOUT EST OK (0 débordement).
- `apercu-chapitre.js sys2` : ✓ aucun problème (ordinateur, aucun avertissement) ; `--telephone` : ✓, restent en
  information 3 formules qui défilent (réponse pseudo-périodique 56 px, ω_BP 34 px, H(p) de l'exo 02 42 px),
  3 tableaux et les figures (24 px) ; 23 formules défilaient avant. Captures regardées (`apres3/`, `apres-tel/`).
- Fiche : ✓ 2 pages.
- Livraison : commit `c1f9f0d` « régénération 1A : sys2 » (4 fichiers : `index.html`, `chapitres/sys2.html`,
  `chapitres/interactif/sys2.js`, `fiches/src/sys2.html`).

## Points d'attention

- État des cartes : migration simulée sur le paquet de base reconstitué (`calc/etat_cartes.js`) : 45/45 états
  retrouvés (retouches à question inchangée, ou cas a de `flashLoadState` entre deux voisines appariées).
- Registre des fiches non régénéré (c'est l'intégrateur qui lance `node tools/fiches.js --site`).
- Données générées (manifeste, `recherche.json`) remises à la base par `livrer.sh`.
- Au téléphone, les figures de 410 unités de large dont les graduations sont à 12 px défilent de 24 px
  (mécanisme `.lisible`/`.defile` du site) : convention commune à beaucoup de chapitres, non modifiée.
