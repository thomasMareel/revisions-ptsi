# Régénération de la 1ʳᵉ année (demande du 2026-12-08)

> « J'aimerais que la régénération des chapitres de première année commence. Attaque par la SI, puis par la
> physique, et finis par les maths. Prends bien ton temps pour t'assurer que tout le programme est bien
> retranscrit. Assure-toi que l'affichage des formules ou autre est parfait. Crée un simulateur pour les
> chapitres sujets à ce besoin. Crée une fiche pour chaque chapitre. En résumé applique la même méthode que
> ce qu'on a fait en deuxième année sur la première année ! »

Choix de l'utilisateur (2026-12-08) :
- **révision approfondie** de chaque chapitre (pas une réécriture à plan libre) : confrontation ligne à
  ligne au programme officiel PTSI, compléments, corrections, passages faibles réécrits, méthodes,
  exercices et cartes enrichis ; **numéros de § gardés** (vidéos et cartes y renvoient), progression des
  cartes préservée ;
- ordre : **SI, puis physique-chimie, puis maths, puis informatique** (14 chapitres, à la fin) ;
- **tout enchaîner**, publication lot par lot ;
- référence : le **programme officiel PTSI 2021** (texte dans `/home/user/pdf-pt/prog/`, hors dépôt, refait par `bash tools/regen/programmes.sh` : PDF de l'UPSTI convertis par `pdftotext -layout`) et les
  cours actuels ; rédaction originale.

## Méthode

Un rédacteur par chapitre (agent dans son propre worktree git), consignes communes :
**`docs/regeneration-1a/consignes.md`**. Pour chaque chapitre :
1. inventaire programme ↔ chapitre (`docs/programme-ptsi/<matière>.md`) ;
2. cours révisé (`chapitres/<id>.html`), méthodes (6-10), exercices (8-12 dont un « Concours PT »),
   cartes (30-45, règle d'état des cartes respectée) ;
3. affichage contrôlé par **`tools/apercu-chapitre.js`** (ordinateur et téléphone : TeX en clair, erreurs
   MathJax, débordements, schémas, simulateur, cartes rendues en liste ; captures regardées) ;
4. simulateur (nouveau quand le chapitre s'y prête, sinon revu) dans `chapitres/interactif/<id>.js` ;
5. fiche de révision `fiches/src/<id>.html` (`data-annee="1"` : en-tête « PTSI · 1ʳᵉ année », PDF
   « Fiche PTSI - … »).

Intégration (par lot) : l'intégrateur prépare d'abord `index.html` (onglets « Fiche » et, s'il y a lieu,
« Simulateur » : panneaux, boutons, `CHAPTERS.panels`, `drawFn`), lance les rédacteurs depuis ce commit,
fusionne leurs livraisons (données générées remises à l'état de base par le script de livraison), puis
régénère manifeste, index de recherche et fiches (`node tools/chapitres.js`, `node tools/fiches.js --site`),
relit, lance `validate.py`, `check_js.py`, les suites concernées (batterie complète avant publication),
monte `CACHE_VERSION` et publie.

Outils (`tools/regen/`, versionnés depuis le 2026-12-13 : le conteneur avait changé et le bloc-notes, où
ils vivaient, avait été perdu avec les travaux non livrés du moment) :
- `preparer_lot.py id[:drawFn] …` : onglets « Fiche » et « Simulateur » d'un lot dans `index.html` ;
- `livrer.sh <base> "message"` : livraison d'un rédacteur (données générées remises à l'état de base, commit) ;
- `migration.js <ancien index> <nouvel index> <prefix>…` : rejoue `flashLoadState` et dit si une
  progression de carte est perdue (à lancer sur chaque paquet à l'intégration) ;
- `programmes.sh` : programmes officiels en texte dans `/home/user/pdf-pt/prog/` ;
- `fonts.conf` : polices des tests sans Latin Modern.

Depuis le lot PC-2, chaque rédacteur versionne lui-même son inventaire (`docs/programme-ptsi/<matière>/<id>.md`)
et son compte rendu (`docs/regeneration-1a/comptes-rendus/<id>.md`) dans sa livraison.

## Lots

| Lot | Chapitres | Nouveaux simulateurs |
|---|---|---|
| SI-1 | `ingsys`, `capteurs`, `reseaux`, `mcc`, `cvs`, `hacheurs` | `capteurs` (échantillonnage, quantification), `reseaux` (trame, débit), `cvs` (convertisseurs) |
| SI-2 | `slci`, `schblocs`, `sys1`, `sys2`, `bode`, `stabilite`, `precision`, `sequentiel` | `bode`, `stabilite`, `precision`, `sequentiel` |
| SI-3 | `cine`, `liaisons`, `statique`, `transm`, `dynsolide`, `energsi` | `liaisons` (3D, mobilités), `energsi` (inertie équivalente, démarrage) |
| SI-4 | `cotation`, `moulage`, `deform`, `usinage`, `assemblage`, `addfab`, `trtherm`, `trsurf`, `cnd` | `usinage` (conditions de coupe), `addfab` (effet d'escalier) |
| PC-1 | `regimecontinu`, `premierordre`, `rlc`, `signaux`, `filtres`, `incertitudes`, `constantes` | `regimecontinu` (circuits en régime continu) ; les autres simulateurs existants sont revus |
| PC-2 | `ondes`, `optgeo`, `optique`, `optiqued`, `estat`, `emag`, `induction`, `lorentz` | simulateurs existants revus |
| PC-3 | `cinept`, `mecpt`, `energie`, `oscill`, `mcinc`, `chcentral`, `mvtsolide` | simulateurs existants revus |
| PC-4 | `thermo1`, `thermo2`, `thermo3`, `machines`, `changement`, `fluides`, `fluiddyn` (aperçus : statique et dynamique des fluides sont au programme de PT) | simulateurs existants revus |
| PC-5 | `atome`, `molecules`, `cristallin`, `equilchim`, `cinetique`, `acidobase`, `precipitation`, `oxred`, `eph` | `equilchim` (évolution vers l'équilibre) ; les autres revus |
| MA-1 | `logique`, `calculs`, `complexes`, `polynomes`, `fonctions`, `suites`, `contderiv`, `matrices` | `fonctions` (graphes), `contderiv` (grands théorèmes) ; `complexes` et `suites` réécrits |
| MA-2 | `asympt`, `dl`, `primitives`, `integrales`, `edo`, `series`, et le chapitre nouveau `fdv` (fonctions de deux variables, absent en 1ʳᵉ année) | `dl`, `edo`, `fdv` ; `integrales` et `series` revus |
| MA-3 | `ev`, `applin`, `det`, `geometrie`, `geo3d`, `denombrmt`, `proba`, `va` | à décider (`applin` revu) |
| IN-… | informatique (14 chapitres) | — |

## Suivi

| Lot | État | Version |
|---|---|---|
| SI-1 | publié (6 chapitres, 3 nouveaux simulateurs, 2 refaits, 6 fiches) | v154 |
| SI-2 | publié (8 chapitres, 4 nouveaux simulateurs, 3 refaits, 8 fiches ; pause d'une journée après l'analyse) | v155 |
| SI-3 | publié (6 chapitres, 2 nouveaux simulateurs, 4 refaits, 6 fiches) | v156 |
| SI-4 | publié (9 chapitres, 2 nouveaux simulateurs, 1 complété, 4 schémas interactifs, 9 fiches) | v157 |
| PC-1 et PC-2 | publiés ensemble (15 chapitres ; 1 nouveau simulateur, 5 refaits ou réécrits, 6 complétés d'un cas ; 15 fiches ; travail de `filtres` et de PC-2 refait après le changement de conteneur du 2026-12-13 ; écarts des inventaires de PC-1 corrigés à l'intégration) | v158 |
| PC-3 | publié (7 chapitres de mécanique ; 3 simulateurs réécrits ou refaits, dont 2 avec un cas de plus, 4 complétés d'un cas ; 1 schéma interactif ; 7 fiches) | v159 |
| PC-4 | publié (7 chapitres de thermodynamique et de fluides, dont 2 aperçus ; 5 simulateurs revus et enrichis d'un cas ou d'un réglage ; 2 schémas interactifs refaits ; 7 fiches) | v160 |
| PC-5 | publié (9 chapitres de chimie ; 1 nouveau simulateur, `drawEq` ; 6 simulateurs revus, dont 4 enrichis d'un ou deux cas ; 1 nouveau schéma interactif, 4 refaits ; 9 fiches) | v161 |
| MA-1 | publié (8 chapitres de mathématiques ; 2 nouveaux simulateurs, 2 réécrits ; 9 schémas interactifs nouveaux ; 8 fiches ; contrôle des encadrés de fiche plus larges que leur colonne) | v162 |
| MA-2 | publié (6 chapitres d'analyse revus et le chapitre nouveau `fdv` « Fonctions de deux variables » ; 3 nouveaux simulateurs, 2 refaits ; 7 schémas interactifs nouveaux ; 7 fiches) | v163 |
