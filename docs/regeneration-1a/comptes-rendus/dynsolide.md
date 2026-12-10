# Rapport : régénération 1A de `dynsolide` (Dynamique du solide), base `9101262`

## Ce qui a été fait

- **Programme vérifié** (SI S1/S2 contre S3, physique 2.7 et capacités expérimentales) : en SI toute la
  dynamique est en S3 ; l'exigible PTSI vient de la physique (rotation autour d'un axe fixe, J fourni, TMC
  scalaire, couple, liaison pivot, pendule pesant, mesurer J par une période, repérer un centre de masse) et
  de S1/S2 (référentiel galiléen, actions réciproques, modèle par équation différentielle et fonction de
  transfert, confrontation modèle/mesure, erreurs de mesure et de méthode).
- **Cours** : bloc « AU PROGRAMME · PTSI » réécrit (exigible / vu en avance, avec renvois aux §) ; encadrés
  « Hors programme en PTSI (vu en 2ᵉ année) » en tête des §3 à §7 et §9 à §11 ; §2 (exigible : sens
  physique, valeur fournie) ; §8 (ce que transmet un pivot, pivot réel, premier ordre et fonction de
  transfert Ω/C_m) ; **nouveau §12** « Mesurer les caractéristiques d'inertie » (suspension, pesée sur deux
  appuis, pendule pesant composé, pendule de torsion étalonné, exemple de la bielle avec contre-essai et
  incertitudes, erreurs de mesure / de méthode / du modèle, figure). Renvois à `mvtsolide` (pendule pesant)
  et `energsi` (énergétique) au lieu de doubler.
- **Méthodes** : 10 → 10 (méthode 3 remplacée par la mesure ; titres de 2ᵉ année marqués ; méthode 8 :
  fonction de transfert).
- **Exercices** : 12 → 12 (11 + Concours PT) : roue freinée et volant fusionnés en un exercice progressif ;
  nouvel exercice ★★ « Mesurer le moment d'inertie d'une roue de vélo » (deux montages, incertitudes) ;
  titres des exercices de 2ᵉ année marqués ; toutes les valeurs recalculées.
- **Cartes** : 41 → 45 (4 ajoutées en fin) ; 17 réponses retouchées en place (préfixe « Hors programme en
  PTSI (vu en 2ᵉ année) : », réécriture en `\( … \)`), questions inchangées ; la carte 22 avait une réponse
  mal rendue.
- **Simulateur** : refait dans `chapitres/interactif/dynsolide.js` (l'ancien pendule pesant d'`index.html`,
  doublon de celui de `mvtsolide`, est retiré). Trois cas : mouvement imposé (barrière du Concours PT :
  couple moteur J ω̇ + K cos θ, action du pivot), mouvement libre (pendule pesant composé : période exacte,
  non-isochronisme, frottement visqueux, action du pivot), rouler ou glisser (2ᵉ année, signalé). Ordinateur :
  scène + deux graphes ; téléphone : scène + graphe principal. `#dyn-canvas{ --h:600px; }`.
- **Fiche** : `fiches/src/dynsolide.html`, `data-annee="1"`, **2 pages**, limitée à l'exigible (§1, §2, §8,
  §12) avec renvoi à la fiche de 2ᵉ année.

## Contrôles

- `node tools/chapitres.js` OK ; `validate.py` : messages de fiches (registre non régénéré) + 2 erreurs hors
  de ce chapitre (`liaisons → drawLia`, `energsi → drawEnsi` : simulateurs des autres chapitres du lot).
- `check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/dynsolide.js` OK.
- Suite `site --chapitres=dynsolide` : tout vert pour dynsolide (45 cartes, 6 panneaux, simulateur clair et
  sombre) ; seul échec : les deux `drawFn` ci-dessus.
- Suite `mobile --chapitres=dynsolide` : TOUT EST OK (16 contrôles, aucun débordement).
- `apercu-chapitre.js dynsolide` : ✓ ordinateur et téléphone (tous les onglets, cartes comprises après
  découpage de la réponse de la carte 26), captures regardées ; simulateur regardé dans ses 3 cas,
  ordinateur et téléphone, clair et sombre, sans erreur JS ; 3 boutons `data-dyn-mode`, badge et 5 mesures
  renseignés dans chaque cas (condition de la suite `interactions`).
- Fiche : ✓ (2 pages, regardées).
- Livraison : commit `0695a7a` « régénération 1A : dynsolide » (4 fichiers : `chapitres/dynsolide.html`,
  `index.html`, `chapitres/interactif/dynsolide.js`, `fiches/src/dynsolide.html`).

## Points d'attention

- La ligne partagée de la région SIMU `#cpx-canvas, #es-canvas, …, #dyn-canvas, …{ touch-action:none;
  cursor:grab; }` n'est plus utile pour `#dyn-canvas` (le nouveau simulateur ne se tourne pas au doigt) :
  le JS la neutralise en ligne (`touch-action:pan-y`) ; l'intégrateur peut retirer `#dyn-canvas` de cette liste.
- Téléphone : quelques formules du cours défilent encore légèrement (infos ≤ 62 px), aucune sur ordinateur.
- La relation J_G = J_O − m a² (Huygens, 2ᵉ année) est employée au §12 et dans l'exercice de mesure, en
  le signalant : elle est indispensable pour exploiter une mesure au pendule pesant.
