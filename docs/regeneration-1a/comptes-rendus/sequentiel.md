# Rapport — régénération 1A : `sequentiel` (préfixe `seq`, lot SI-2, base `7a4c5a5`)

## Cours (`chapitres/sequentiel.html`, § gardés)
- Bloc « AU PROGRAMME · PTSI » mis à jour (analyser un algorithme : §6, §9 ; spécifications ; renvois
  `capteurs` §5, §10 et chapitres d'informatique).
- §2 : front descendant \(\downarrow b_k = \overline{b_k}\cdot b_{k-1}\) (formule nommée).
- §3 : cadre `stm [Éclairage] Commande` d'un sujet (syntaxe non exigible).
- §7 : « Variables dans un chronogramme » : figure SVG du distributeur (crédit \(c\) en escalier, seuil
  du prix, bande d'état), légende, exemple de lecture en 4 étapes.
- Nouveau §9 « Analyser un algorithme de commande » : types et flottants (centimes entiers), fonction,
  appel, portée (`UnboundLocalError` et correction), boucles et tests, spécification, table de trace
  (`compter_fronts`, renvoie 3), rebonds et filtre (`filtrer`, k = 3 → 1 front). Code exécuté.
- Contrôle de tout le contenu existant : aucun calcul faux.

## Méthodes 7 → 9 (+ « Pièges classiques »)
- Exemple éclair ajouté aux méthodes 1 à 7 ; méthode 3 : étape « Variables ».
- Méthode 8 « Analyser un algorithme » ; méthode 9 « Écrire et vérifier une condition logique ».

## Exercices 7 → 10 (difficulté croissante, concours en dernier)
- Nouveaux : 03 Portillon d'accès (★★), 07 Station de remplissage : analyser un programme (★★, code
  vérifié : 51ᵉ cycle, `UnboundLocalError`, 49,999… → 50,025), 09 Passage à niveau (★★★, régions,
  compteur, durées 18 / 33,3 / 41,7 / 51,7 s ; deux trains 81,7 s).
- Renumérotation ; écluse : formules longues coupées en `aligned` ; tableau de trace de l'exercice 7
  transposé pour le téléphone.

## Cartes 25 → 42 (17 ajoutées à la fin, aucune retouchée)

## Simulateur `drawSeq` (nouveau, `chapitres/interactif/sequentiel.js`)
- 4 cas : Portail (§5-§7 : télécommande, obstacle, after(Δt), course, partie opérative, événement perdu,
  chronogramme tel/obs/fo/ff/MO/MF/état) ; Distributeur (§5 : pièces, choix, annulation, gardes,
  transitions internes, achèvement, crédit en escalier) ; Lave-linge (§4, exercice 5 : configuration
  active à l'instant t, T(t), énergie, fuite) ; Mémoire et fronts (§1-§2 : marche-arrêt à arrêt ou marche
  prioritaire, télérupteur sur le niveau ou le front, table de vérité, cycles, appui maintenu).
- Programme simulé = structure du §6 (variable d'état, cycle de 20 ms, sécurité testée d'abord).
- Vérifié : 0,49 kWh et configuration (Cycle, Lavage, Tourne, Veille) à 20 min 10 s, 16 min 28 s
  d'alimentation (exercice 5) ; scénarios pilotés ordinateur / téléphone / sombre, aucune erreur.
- `index.html` : panneau `seq-simu` rempli, `#seq-canvas{ --h:560px; }` (région SIMU).

## Fiche `fiches/src/sequentiel.html` (`data-annee="1"`) : 2 pages.

## Contrôles
- `validate.py` : seuls restent les messages de fiches (registre, autres chapitres du lot) et les
  `drawFn` absents de `bode`, `stabilite`, `precision` (simulateurs d'autres rédacteurs du lot).
- `check_js.py` : 0 bloc en erreur ; `node --check` du simulateur : OK.
- Aperçu ordinateur et téléphone : ✓ aucun problème (infos téléphone restantes : tableaux larges de
  l'exercice 1 et de l'énoncé de l'écluse, tableau du §2 à 16 px).
- Suite `site --chapitres=sequentiel` : seul échec « drawFn » de `bode`, `stabilite`, `precision`.
- Suite `mobile --chapitres=sequentiel` : tout est OK (16 contrôles).
- Suite `interactions --chapitres=sequentiel` : tout est OK (48 contrôles, dont les 4 cas de `drawSeq`).

## Livraison
- Commit `ab38d85` « régénération 1A : sequentiel » sur la base `7a4c5a5` : 4 fichiers
  (`chapitres/sequentiel.html`, `chapitres/interactif/sequentiel.js`, `fiches/src/sequentiel.html`,
  `index.html` : paquet `seqCards`, panneau `seq-simu`, ligne `#seq-canvas`).

## Points d'attention
- Les échecs `drawBode`, `drawStab`, `drawPrec` ne relèvent pas de ce chapitre.
- Régénérer le registre des fiches (`node tools/fiches.js --site`) à l'intégration.
