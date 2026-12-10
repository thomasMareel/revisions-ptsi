deform (préfixe def) · base 29f2079 · commit d7d6a6b (4 fichiers : chapitres/deform.html, chapitres/interactif/deform.js, fiches/src/deform.html, paquet defCards d'index.html)
Programme : tout le chapitre relève du S3 (G2 « capacité d'un procédé à réaliser une pièce métallique », A5 essais). Seul lien avec la 1ʳᵉ année : A1, S1 (ACV, phase fabrication), relié à `ingsys` §5. Bandeau « vu en avance » gardé ; relations d'effort présentées comme des ordres de grandeur. Inventaire : inventaire.md.
Ajouts au cours :
- §1 « Comportement élastoplastique et contrainte d'écoulement » : σ_éc, modèles parfaitement plastique et avec écrouissage, figure, ε = ε_e + ε_p, R_p0,2, A = (L_u − L_0)/L_0.
- §6 : variantes du filage.
- §8 : angle de pliage θ défini, K_s = θ_f/θ_i en formule, surpliage θ_i = θ/K_s, pli d'angle quelconque, procédés voisins (profilage, cintrage, roulage).
- §11 : lien vers l'ACV.
- §12 nouveau, « Défauts, causes et remèdes » : 12 défauts, exemple chiffré, renvoi vers `cnd`.
Schéma interactif `def-pli` (pas un simulateur) : réglages matériau, R_i/e, angle voulu et surpliage ; il montre le pli sous charge et relâché, signale la fissure si ε_ext > A et trace le graphe K_s(R_i/e). L'ancienne figure reste en repli. Pas de simulateur : le chapitre est qualitatif et le schéma suffit.
Erreurs corrigées :
- le retour élastique de l'aluminium était donné « 3 à 4 fois » celui de l'acier ; il vaut ≈ 2,5 fois (rapport des R_e/E) ;
- le sens de l'angle était ambigu (cours, méthode 8, exercice 8) ;
- 6,51 € corrigé en 6,52 € ;
- la masse comparée de l'exemple du §10 était ambiguë ;
- le libellé R_e était masqué dans la figure de traction ;
- espaces insécables ajoutées (entre nombre et %, entre milliers, entre formule et unité).
Méthodes : 10 → 10 (la méthode 8 suit maintenant K_s et le rayon minimal), plus un encadré « Pièges classiques » (9 points).
Exercices : 12 → 12, dont « Concours PT ». Ajouts : question Q5 à l'ex. 8 (fissure, angle en production) et question A3 à l'ex. 9 (cornes). Tous les calculs refaits : justes.
Cartes : 37 → 45.
- 9 réponses retouchées sur place : mots rendus en italique mathématique, R_e, degrés, angle du pli d'aluminium. Questions et rangs inchangés.
- 8 cartes ajoutées en fin de paquet : σ_éc, partage de ε, R_p0,2, effort en V, seuil N*, règles de tracé, fissure de pli, ACV.
Fiche : fiches/src/deform.html (data-annee="1"), 2 pages, ✓.
Contrôles :
- validate.py : il reste les messages sur les fiches, plus deux erreurs de la base : drawUsi et drawFad absents, simulateurs d'usinage et addfab, chapitres d'autres rédacteurs.
- check_js : 0 erreur. node --check deform.js : OK.
- aperçu ordinateur et téléphone : ✓ aucun problème.
- suite mobile : OK. Suite site : tout est vert pour deform ; seul échec, les mêmes drawUsi et drawFad de la base.
- suite interactions : l'étape des schémas interactifs (libellés ≥ 12 px au téléphone) passe pour def-pli. La suite s'arrête à son délai de 20 min dans le conteneur, et l'échec « menu Dans ce chapitre » concerne coniques, sans lien avec deform.
Points d'attention :
- le chapitre entier relève de la 2ᵉ année (S3) ;
- les tableaux des §11 et §12 défilent au téléphone, comme d'autres tableaux larges du site.
