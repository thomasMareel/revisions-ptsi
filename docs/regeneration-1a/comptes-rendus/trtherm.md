# trtherm (Traitements thermiques, `tth`) : livré, commit `804c120` sur la base `29f2079`

**Livraison** : un commit, 4 fichiers. `chapitres/trtherm.html`, `chapitres/interactif/trtherm.js` (nouveau), `fiches/src/trtherm.html` (nouveau), paquet `tthCards` d'`index.html`. `livrer.sh` n'ajoute pas de ligne d'attribution au message.

**Programme** : rien d'exigible en 1ʳᵉ année. Le chapitre relève de G2 et A5, au S3, avec une approche fonctionnelle ; la métallurgie est hors programme en PTSI comme en PT. Le bloc « AU PROGRAMME · PTSI » le dit et renvoie aux § (notice « Vu en avance »). La métallurgie est regroupée dans « Pour aller plus loin ». Renvois vers `cristallin`, `ppm`, `deform`, `assemblage`, `cnd` et `oemcond`, sans doublon.

**Cours** : § existants gardés.
- §1 : milieu de trempe.
- §2 : courbe de revenu (schéma interactif `tth-revenu`), exemple de réglage d'un revenu, trois recuits, tableau de trempabilité de deux aciers.
- §3 : \(e \approx k\sqrt t\). §4 : épaisseur de peau.
- **§7, nouveau** : contrôle par la dureté (Vickers avec figure à 136°, Rockwell, Brinell, tableau de conversion, \(R_m \approx 3{,}2\,HV\), profondeur conventionnelle à 480 HV).
- Pour aller plus loin : diagramme fer-carbone et courbe TRC (schéma interactif `tth-trc`).

**Corrections** : phrase sur la vitesse critique ; martensite retirée des parties fonctionnelles (EXO 01, Concours A2) ; légende du revenu nuancée.

**Comptes** :
- Méthodes : 5 → 9, plus 4 pièges.
- Exercices : 7 → 12, dont le Concours PT en dernier, avec une nouvelle partie D. Tous les calculs ont été refaits.
- Cartes : 30 → 44. Migration simulée avec le vrai `flashLoadState` : 30 états sur 30 conservés.

**Simulateur** : aucun, conformément à la mission. Les deux schémas interactifs du cours (`chapitres/interactif/trtherm.js`, sans `drawFn`) en tiennent lieu.

**Fiche** : `data-annee="1"`, 2 pages, ✓.

**Contrôles** :
- `check_js` : 0 bloc en erreur. `node --check` : OK.
- Aperçus ordinateur et téléphone : ✓ aucun problème.
- Suite `mobile` : 16 contrôles sur 16.
- `validate.py` et suite `site` : seules erreurs, la fiche pas encore inscrite au registre (attendu sans `--site`) et `drawUsi` / `drawFad` absents (simulateurs d'`usinage` et `addfab`, confiés à d'autres agents). Rien d'autre ne concerne trtherm.

**Points d'attention** :
- Les valeurs des courbes de revenu et TRC sont schématiques, présentées comme indicatives.
- Préfixe de 5 cartes changé : « Hors programme en PTSI et en PT (pour aller plus loin) : ».
- Les deux tableaux d'origine à 5 colonnes (§2, §5) défilent dans leur cadre au téléphone.
- Un tableau placé directement dans une `div` du panneau (règle `.panel div:has(> table)`) la rend défilante avec un fondu : envelopper chaque tableau.
