# Rapport — régénération 1A : `moulage` (préfixe `moul`, lot SI-4, base `29f2079`)

## Programme
- Exigible en PTSI (G2, S2) : évaluer la capacité d'un procédé à réaliser une **pièce plastique** (injection) et une **pièce composite** ; commentaire : phénomènes physiques, contraintes technologiques et économiques, **influence du procédé sur la géométrie**.
- **Fonderie (§2 à §4) = S3, 2ᵉ année** : signalée partout (bloc programme, notice, titres des méthodes 3-4 et des exercices 01, 05, 11, 14 cartes préfixées « Hors programme en PTSI (vu en 2ᵉ année) : »). Méthode de choix complète (§12) : 2ᵉ année, notice ajoutée. Renvois : `addfab` (procédés additifs), `ingsys` §5 (ACV), `ppm` (triptyque), `rdm` (justification du clip).
- Inventaire détaillé : `inventaire.md`.

## Cours
- Bloc « AU PROGRAMME · PTSI » réécrit (capacités ligne à ligne, § exigibles, vu en avance).
- §8 : nouvelle partie **remplissage** (front, parcours \(L\), rapport \(L/e\) ≈ 100 PC à 250 PP, lignes de soudure, évent) + **schéma interactif** `moul-remplissage` (seuil au bout / au centre / deux seuils, trou de fixation, épaisseur ; fronts animés, \(L\), \(L/e\) et verdict, lignes de soudure, évents ; plus courts chemins exacts autour du trou) + exemple chiffré.
- §10 : gelcoat, détourage, renvoi FA (fibres continues). §12 : notice d'exigibilité.
- **§13 nouveau** « Lire le procédé sur la pièce » : formes permises / exclues par procédé, indices laissés sur la pièce, figure d'une coque injectée en coupe, exemple « identifier trois pièces », fonctions du modeleur 3D (coque, dépouille, nervure, congé, analyse de dépouille).
- **§14 nouveau** « Intégrer des fonctions » : charnière intégrée, crochet d'encliquetage (\(\varepsilon_{\max}=3ty/2L^2\), justifiée en fin de chapitre), vissage (fût, inserts, filetage moulé), surmoulage, exemple économique clip / vis.
- Erreurs corrigées : méthode 3, diamètre brut d'un alésage usiné (86,9 → 74,7 mm : la surépaisseur rétrécit un trou) ; carte « stratifié équilibré » (« ne se vrille pas » → ne se cisaille pas en traction) ; exercice 11 C1 ambigu.
- Affichage : formules longues coupées (`aligned`, `gathered`, phrases scindées) ; tableaux du cours enveloppés dans leur propre cadre défilant (au téléphone, c'était tout le § qui défilait et son texte s'estompait au bord droit).

## Méthodes, exercices, cartes
- Méthodes : 10 → 10 (anciennes 3 et 4 fusionnées ; nouvelle méthode 10 « Identifier le procédé d'obtention » ; méthode 5 complétée : \(L/e\), évents, fonctions intégrées) + encadré « Pièges classiques ».
- Exercices : 12 → 12 dont « Concours PT » (anciens 01 et 03 fusionnés ; nouvel exercice 04 « Reconnaître le procédé d'obtention » ; question clip ajoutée à l'exercice 08).
- Cartes : 39 → 45 (6 ajoutées en fin de paquet ; réponses de 25 cartes retouchées, questions inchangées : aucune progression perdue).

## Simulateur
- Aucun (non prévu) ; le schéma interactif du §8 suffit (le remplissage est le seul phénomène qui gagne à être animé). Fichier `chapitres/interactif/moulage.js` (schémas seulement, pas de `window.drawX`).

## Fiche
- `fiches/src/moulage.html`, `data-annee="1"` : **2 pages** A4, composée sans erreur (`--apercu`, PNG regardés).

## Contrôles
- `apercu-chapitre` ordinateur, téléphone, sombre : ✓ aucun problème. Au téléphone, restent en info 3 grands tableaux (défilement dans leur cadre) et les figures fixes de 440 px du chapitre (défilement de 54 px, comme avant) ; le schéma interactif ne défile pas.
- `validate.py` : seuls restent les messages de fiches (registre) et `drawUsi` / `drawFad` (chapitres `usinage` et `addfab` d'autres rédacteurs). `check_js.py` : 0 bloc en erreur. `node --check` OK.
- Suite `site --chapitres=moulage` : seul échec `drawFn` de `usinage` / `addfab` (hors de ce chapitre) ; tout le reste OK. Suite `mobile --chapitres=moulage` : OK.

## Points d'attention
- Valeurs indicatives données comme telles : \(L/e\) (100 PC, 250 PP), déformation admissible (1,5 à 2 % chargé, 2 à 6 % non chargé).
- Figures fixes du chapitre (dont les deux nouvelles des §13-§14, même gabarit de 440 px) : elles défilent un peu au téléphone (mécanisme `.lisible`/`.defile` du site).
- Concours PT, A2 : réponse précisée (« seuil en tunnel qui débouche à l'intérieur »).
