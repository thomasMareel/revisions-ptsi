# Rapport — régénération 1A : `assemblage` (Assemblages : soudage, rivetage, collage, vissage, préfixe `asm`), lot SI-4

Base `29f2079`, livré dans le commit `166ff8c` (3 fichiers : `chapitres/assemblage.html`,
`fiches/src/assemblage.html`, `index.html`). Inventaire : `inventaire.md` (même dossier).

## Programme

Aucune capacité propre aux assemblages n'est exigible en PTSI : soudage (G2, S3), critères de choix des
procédés (G2, S3), exigence technique « assemblage » de F3 (S4). Le chapitre est donc « vu en avance » ;
la révision l'appuie sur les capacités de 1ʳᵉ année qu'il mobilise (encastrement et classe d'équivalence,
torseur transmissible, modèle local → global, lois de Coulomb, PFS, vis-écrou, ACV, modeleur 3D), listées
dans le bloc AU PROGRAMME avec le texte réel du programme (l'ancienne liste prêtait au programme des
capacités qu'il ne nomme pas).

## Ajouts et corrections

- **Cours** : 12 § → 14 § (§1 à §12 gardés, titres inchangés). Bloc AU PROGRAMME refait (exigible S1/S2,
  vu en avance S3/S4, culture, notations, notice « vu en avance »). §1 : « Modéliser un assemblage
  (1ʳᵉ année) » (classe d'équivalence, torseur de l'encastrement, chemin de chaque composante, exemple de la
  poulie, modeleur 3D). §8 : contrôles non destructifs (renvoi `cnd`) ; §11 : notation \(f\) comme en
  « Statique », renvois ; §12 : ACV (renvoi `ingsys` §5). Nouveaux : §13 « Serrer une vis : précharge et
  couple de serrage » (éléments filetés, classe a.b, tableau M6-M20, pourquoi précharger, couple de
  serrage établi par le plan incliné et le frottement sous la tête, exemple M10, dispersion selon \(f\),
  méthodes de serrage, desserrage et freinage ; 2 figures) ; §14 « Transmettre les efforts dans un
  assemblage vissé » (PFS, non-décollement, couvercle de vérin, pression sous la tête, adhérence ou
  obstacle, vis ajustées, accouplement à plateaux ; 1 figure). Pour aller plus loin : raideurs d'un
  assemblage boulonné, serrage à l'angle. Formules longues coupées pour le téléphone.
- **Erreurs corrigées** : exercice du gousset (Q4, longueur 55 mm non justifiée : contour continu, une
  extrémité libre) ; cartes 9, 15, 17 (« MIG/MAG », « et/ou » composés en fractions), 18 (texte et
  formules mêlés), 30 (« 60° » en formule), 33 (exemple sans la contrainte admissible utilisée) ;
  cartes 19 et 22 complétées.
- **Méthodes** : 10 → 10 (3 et 4 fusionnées ; nouvelle « Serrer une vis » ; adhérence étendue au PFS, au
  non-décollement et aux plateaux ; rivetage élargi aux vis ajustées) + « Pièges classiques » (8).
- **Exercices** : 11 + concours → 11 + concours (01 et 03 fusionnés avec une partie « Modéliser » de
  1ʳᵉ année ; ordre de difficulté croissante ; console : Q5 couple de serrage ; nouvel exercice 11
  « Accouplement à plateaux » : précharge nécessaire, couple de serrage, dispersion du frottement,
  variante par obstacle ; concours : D2 précharge, couple de serrage, joint fermé). Tous les calculs
  refaits (script Python).
- **Cartes** : 37 → 45 (8 ajoutées en fin) ; 9 réponses retouchées sur place. Migration vérifiée avec le
  vrai `flashLoadState` : 37 états gardés, 0 remis à zéro, 0 décalé.
- **Simulateur** : non créé (chapitre surtout qualitatif ; calculs de contraintes moyennes et de couple de
  serrage, mieux servis par les figures et les exercices).
- **Fiche** : `fiches/src/assemblage.html`, `data-annee="1"`, 2 pages (✓).

## Contrôles

- `node tools/chapitres.js` OK ; `check_js.py` : 0 bloc en erreur.
- `validate.py` : messages sur les fiches, et deux erreurs **déjà présentes dans la base** (`drawUsi`,
  `drawFad` déclarés sans fichier : chapitres `usinage` et `addfab` du lot).
- Suite `site --chapitres=assemblage` : seul échec, ces mêmes `drawUsi`/`drawFad`. Suite `mobile --chapitres=assemblage` : TOUT EST OK.
- `apercu-chapitre.js assemblage` et `--telephone` : ✓ aucun problème ; au téléphone, trois figures
  défilent en largeur (dont deux de la base), comme ailleurs dans le site.

## Points d'attention

- Chapitre entier « vu en avance » : cartes sans préfixe « Hors programme en PTSI » (précédent `transm`).
- Le frottement \(f\) d'adhérence (plan de joint) et celui des filets et du dessous de tête sont distincts
  dans certains exercices (valeurs données dans l'énoncé).
