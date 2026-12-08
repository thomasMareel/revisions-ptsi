# Régénération 1A : capteurs (« Capteurs et chaîne de mesure », SI, préfixe cap)

**Livraison** : commit `f06fc23` (« régénération 1A : capteurs »), 4 fichiers modifiés :
- `index.html` (cartes capCards, balisage du simulateur) ;
- `chapitres/capteurs.html` ;
- `chapitres/interactif/capteurs.js` ;
- `fiches/src/capteurs.html`.

L'inventaire est dans `inventaire.md`, dans le même dossier.

- **Cours** : bloc « AU PROGRAMME · PTSI » (capacités S1/S2, plus les S3/S4 voisines, renvoyées aux §). Les §1 à §9 sont gardés et enrichis :
  - capteur actif ou passif, capteur intelligent, nature du signal et support ;
  - conditionnement affine, 4–20 mA ; métrologie (hystérésis, dérive, % EM contre % de la lecture, rapidité) ;
  - tableau des capteurs de position ; codeurs (quadrature, Gray et conversions) ; MEMS ; pont de Wheatstone démontré ; Pt100, thermocouple, CTN ;
  - CAN : quantum, code, saturation, Shannon, repliement, filtre anti-repliement, mémoire ;
  - démarche de choix et exemple comparatif du chariot.
- **Trois § nouveaux** : §10 carte programmable, §11 régler une acquisition, §12 erreurs de mesure et de méthode.
- **Figures** : 9 figures SVG et le schéma interactif `cap-repliement` (avec sa figure fixe de repli).
- **Méthodes** : 6 → 10, plus l'encadré des pièges.
- **Exercices** : 10 → 12, dont 1 « Concours PT » (il y en avait 2).
- **Cartes** : 33 → 45. 33 retouchées sur place, 12 ajoutées en fin de paquet ; migration vérifiée : chaque ancienne carte garde son état.
- **Erreurs corrigées dans les anciennes cartes** :
  - Shannon écrit avec « ≥ » au lieu d'une inégalité stricte ;
  - le filtre anti-repliement « coupant à f_max = f_e/2 » : sa coupure est en réalité entre f_max et f_e/2, il est analogique et placé avant le CAN ;
  - le facteur de jauge d'une jauge à semi-conducteur valait « ~150 » : c'est de l'ordre de 100 ;
  - la formule de l'effet Hall était mal notée ;
  - l'erreur de quantification omettait le cas d'un CAN qui tronque.
- **Cartes hors sujet** : moteur pas à pas, MCC/brushless et servomoteur sont gardés au même rang (état intouchable), précisés.
- **Simulateur** : nouveau `drawCap` dans `chapitres/interactif/capteurs.js`, en 3 modes :
  - Échantillonnage (repliement, fréquence apparente) ;
  - Quantification (CAN de n bits, erreur ±q/2) ;
  - Anti-repliement (spectre, filtre, parasite replié).

  Il a les boutons `data-cap-mode`, `#cap-canvas`, `#cap-badge` et `#cap-l1…l5` / `#cap-i1…i5`. Vérifié sur ordinateur et téléphone, en clair et en sombre.
- **Fiche** : `fiches/src/capteurs.html` (`data-annee="1"`), 3 pages bien remplies, « ✓ » ; `--site` non lancé.
- **Contrôles** :
  - `chapitres.js` OK ;
  - `check_js` : 0 erreur ; `node --check` OK ;
  - `apercu-chapitre` (ordinateur et téléphone) : ✓ aucun problème ;
  - suite `mobile` sur capteurs : OK, 16 contrôles, aucun débordement à 390 px.
- **Messages en échec qui ne viennent pas de mon travail** :
  - dans `validate.py`, seuls restent les messages sur les fiches et deux `drawFn` absents (`cvs` → `drawCvs`, `reseaux` → `drawRes`), déjà dans l'état de base (simulateurs des autres rédacteurs du lot) ;
  - la suite `site` sur capteurs passe sauf ce même contrôle « drawFn » (cvs, reseaux).
- **Points d'attention** :
  - au téléphone, les tableaux des §4, §10 et §12 défilent horizontalement (info seulement) ;
  - dans les formules du site, « 360° » s'affiche avec un petit blanc ; c'est la convention des autres chapitres, je l'ai laissée.
