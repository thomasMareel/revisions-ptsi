# Rapport — régénération 1A : emag (Champ magnétique et actions de Laplace), lot PC-2

Base : `25d3560`. Fichiers modifiés : `chapitres/emag.html`, `index.html` (paquet `emagCards` seulement),
`fiches/src/emag.html` (nouveau), inventaire `docs/programme-ptsi/physique-chimie/emag.md` (nouveau),
ce compte rendu. Simulateur (`chapitres/interactif/emag.js`, module partagé `champ-b.js`) inchangé.

## État de départ
Chapitre déjà revu le 2026-11-19, de bon niveau : 12 § + « Pour aller plus loin », 10 méthodes,
12 exercices (dont un « Concours PT »), 40 cartes, simulateur 3D à 7 cas. Toutes les valeurs numériques
du cours, des méthodes et des exercices ont été recalculées : justes, à une exception près (exercice 05).
Le manque principal était du côté expérimental, que le programme demande explicitement (1.7 :
« démarche expérimentale authentique » ; boussole ; champ tournant).

## Cours
- Bloc « AU PROGRAMME · PTSI » : capacités rangées par sous-partie (1.7.1 « Champ magnétique »,
  1.7.2 « Actions d'un champ magnétique ») avec leurs §, et rappel de la démarche expérimentale.
- §8 : énoncé « champ extérieur / champ propre » corrigé (c'est la résultante des actions internes d'un
  circuit qui est nulle, pas deux éléments de courant qui « se compensent deux à deux ») ; exemple
  chiffré nouveau : un champ propre cent fois plus intense que le champ terrestre, sans effet sur la force.
- §9 : deux figures du haut-parleur (coupe par un plan contenant l'axe ; entrefer vu de face), lisibles
  au téléphone sans défilement.
- §11 : encadré « En pratique — étudier une boussole dans un champ uniforme » (montage à bobines de
  Helmholtz, précautions, boussole des tangentes et retournement, droite \(1/T_0^2\) fonction de \(I\)
  donnant \(B_h/\kappa\) sans connaître \(\mathcal M\) ni \(J\)) ; figure \(E_p\), \(\Gamma_\Delta\) :
  graduations ±π/2 dégagées de la courbe.
- §12 : encadré « En pratique — mettre en rotation une aiguille aimantée » (GBF à deux voies en
  quadrature, basse fréquence d'abord, inversion du sens, triphasé).
- Aucun § ajouté ni renuméroté (les vidéos renvoient aux §).

## Méthodes, exercices, cartes
- Méthodes : 10 → 10 (méthode 9 : étape « Mesure d'un champ » ; encadré « Pièges classiques » en fin
  d'onglet : symétries, ordre du produit vectoriel, champ propre, circuit fermé, 47 µT / 21 µT, pôle
  nord terrestre, signe de \(\Gamma_\Delta\)).
- Exercices : 12 → 12 (11 + concours). Correction : exercice 05, « le poids d'un trentième de gramme »
  pour une force de \(3{,}8\times10^{-4}\ \text{N}\), soit le poids de 40 mg environ.
- Cartes : 40 → 45. Réponses précisées sur place (fil, bobine longue, spire : expressions fournies ou
  admises ; \(\mu_0\) et \(\mu_0/2\pi\) ; Laplace avec \(\mathrm d\vec F\) et le champ extérieur ; fil
  vertical) ; une question reformulée (couple sur \(\vec{\mathcal M}\)) ; 5 cartes ajoutées en fin (moment
  d'un aimant, mesurer \(B_h\), haut-parleur, ordres de grandeur, symétries du fil). Migration
  (`tools/regen/migration.js`) : 40/40 états conservés, aucune perte.

## Simulateur
- `drawEmagB` vérifié dans ses 7 cas (aimant, fil, deux fils, spire, bobine, champ tournant, moment
  dans un champ) sur ordinateur et téléphone : toile peinte, badge renseigné, mesures cohérentes avec les
  expressions du cours (ex. aimant : 57,2 mT à 2 cm du pôle). Aucune modification nécessaire.

## Fiche
- `fiches/src/emag.html` (`data-annee="1"`), 2 pages, composée avec `--apercu`, pages regardées.

## Vérifications
- `node tools/chapitres.js` : à jour ; `validate.py` : seuls restent les messages des fiches (registre
  `__FICHES` non régénéré, dont `emag`) ; `check_js.py` : 0 bloc en erreur ; `node --check
  chapitres/interactif/emag.js` : OK.
- Suite `site --chapitres=emag` : 15/15 OK ; suite `mobile --chapitres=emag` : 16/16 OK.
- `apercu-chapitre.js emag` et `--telephone` : « ✓ aucun problème », captures regardées (seules
  informations : formules et figures anciennes qui défilent dans leur cadre au téléphone, voulu). Une
  carte (\(\mu_0\)) qui débordait au téléphone a été scindée en deux formules.
- Simulateur : script de capture des 7 cas (ordinateur et téléphone) : toile peinte, badge renseigné,
  aucune mesure vide, aucune erreur console.
- Fiche : `node tools/fiches.js emag --apercu` → « ✓ », 2 pages regardées (colonnes équilibrées).

## Points d'attention
- À l'intégration : `node tools/fiches.js --site` (registre et PDF de la fiche), puis `node tools/chapitres.js`.
- Dans la base `25d3560`, le manifeste ne déclarait pas le simulateur `drawSim` de `rlc` (données
  périmées : « drawSim is not defined » à l'aperçu) ; `node tools/chapitres.js` le rétablit, et
  `livrer.sh` remet les données générées dans leur état de base : à régénérer à l'intégration.
