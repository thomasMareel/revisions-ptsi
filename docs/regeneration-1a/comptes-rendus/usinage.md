# Rapport : régénération 1A, chapitre `usinage` (préfixe `usi`), lot SI-4

Base 29f2079. Inventaire : `inventaire.md` (même dossier).

## Ajouts et corrections

- **Programme** : tout l'usinage est en G2 **S3** (2ᵉ année). Bloc « AU PROGRAMME · PT » (faux en 1ʳᵉ
  année) refait en « AU PROGRAMME · PTSI » : chapitre vu en avance, approche qualitative ; capacités S1-S2
  employées (isostatisme, spécifications) ; calculs de coupe « pour aller plus loin ».
- **Cours** : §1 à §8 gardés (titres inchangés), enrichis : §1 « À la pointe de l'outil » ; §2 opérations
  et outils usuels, ordres de grandeur ; §6 normales ↔ liaisons et \(h = m + I_s - 6\) (renvoi
  `liaisons`), maintien et porte-pièces ; §7 capacité d'un procédé (tableau IT / \(R_a\), renvoi
  `cotation`) ; §8 vocabulaire phase / prise / opération / gamme. Nouveaux : §9 l'outil (matériaux, usure,
  fluide), §10 concevoir une pièce usinable. « Pour aller plus loin » : débit et puissance (notations de
  `ppm` §9), rugosité théorique, durée de vie d'un outil.
- **Méthodes** 6 → 9 (+ pièges) ; **exercices** 7 → 11 (05 porte-pièce, 06 capacité, 07 pièce usinable,
  09 gamme d'un arbre ; 01, 08, 10 complétés ; 08 et 10 B chiffrés « pour aller plus loin » ; Concours PT
  chape de vérin en dernier). **Cartes** 29 → 44 (15 ajoutées en fin de paquet).
- **Cartes retouchées sur place** (même rang) : 8, 9, 10, 11, 12, 13, 14, 20, 21, 26 (rendu des formules :
  « m/min » lu comme une fraction, « Vc » comme un produit ; écrites en \( \)). Questions **et** réponses
  changées pour 8, 10, 11, 21 : sans perte d'après la règle de `flashLoadState` (contrepartie par rang),
  mais à signaler à l'utilisateur.

## Simulateur

Nouveau `drawUsi` (`chapitres/interactif/usinage.js`, hauteur `#usi-canvas{ --h:580px; }`) : 4 cas
(`data-usi-mode`) tournage, fraisage, perçage, état de surface ; matière (\(k_c\)) et outil (acier rapide /
carbure) fixent la plage usuelle de \(V_c\) ; scène du procédé + jauges (\(V_c\), \(N\) et plafond de
broche, avance, puissance moteur) ; badge (plafond, puissance, hors plage, trou profond, pleine fraise) ;
5 mesures. Téléphone et thème sombre contrôlés ; « Valeurs par défaut » cohérent.

## Fiche

`fiches/src/usinage.html`, `data-annee="1"`, **2 pages** (aperçu composé, pages regardées).

## Contrôles

- `node tools/chapitres.js` OK ; `validate.py` : seuls les messages sur les fiches (registre non
  régénéré) + `addfab → drawFad` absent (chapitre d'un autre rédacteur, déjà dans la base) ;
  `check_js.py` 0 bloc en erreur ; `node --check chapitres/interactif/usinage.js` OK.
- `apercu-chapitre.js usinage` ✓ (ordinateur) et `--telephone` ✓ (infos seulement : schéma de la coupe
  orthogonale du §1 et tableau du §5 qui défilent dans leur cadre, voulu) ; captures regardées.
- Suite `site --chapitres=usinage` : 14/15, seul échec `addfab → drawFad` (hors de mon chapitre) ;
  suite `mobile --chapitres=usinage` : OK.
- Fiche : 2 pages, aperçus regardés.
- Livraison : commit `0701180` (4 fichiers : `index.html`, `chapitres/usinage.html`,
  `chapitres/interactif/usinage.js`, `fiches/src/usinage.html`).

## Points d'attention

- Chapitre entièrement S3 : tout est signalé « vu en avance » ; les chiffrages (V_c, N, Q, P_c, R_t)
  restent « pour aller plus loin », avec les notations de `ppm` §9.
- Registre `__FICHES` à régénérer par l'intégrateur (`node tools/fiches.js --site`).
