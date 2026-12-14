# Rapport — régénération 1A : machines (Machines thermiques), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/machines.md` (partie 3.5 du programme
PTSI, « Machines thermiques », avec la capacité expérimentale « mettre en œuvre une machine thermique cyclique
ditherme » et la mesure de pression). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : notions et sept capacités officielles abrégées fidèlement, avec leurs §, citation du commentaire (« applications industrielles réelles et motivantes »), outils venus de `thermo1`, `thermo2`, `changement` (liens), statut des cycles de Beau de Rochas, Diesel et Stirling (exemples à analyser à partir d'un énoncé), ce que la 2ᵉ année ajoute.
- §1 : sous-partie « Modéliser un dispositif réel » (quatre questions : fluide, sources, travail, énergie utile), tableau de six dispositifs courants, limites du modèle ditherme (thermostats, cycle d'air fictif, kilogramme de fluide en régime permanent).
- §6 : formule des efficacités de Carnot scindée en deux formules nommées (réfrigérateur, pompe à chaleur).
- **§12 · En travaux pratiques : mettre en œuvre une machine** (nouveau) : banc du moteur de Stirling instrumenté (puissance de chauffage, eau de refroidissement, thermocouples, capteurs de pression et de position, frein), figure d'un cycle enregistré (aire = travail indiqué), définitions du rendement indiqué \(\eta_i=f|W|/\mathcal P_e\) et du rendement effectif \(\eta_e=\mathcal P_{\text{méca}}/\mathcal P_e\), avec \(\eta_e\lt\eta_i\lt\eta_C\) et l'origine des écarts, méthode des trapèzes, capteur de pression relatif, programme Python exécuté (sortie recopiée : `-3.07 -3.07 18.4`), exemple chiffré « exploiter un essai » (bilan de puissance complet), lien avec la pompe à chaleur du §6, erreur classique.
- Téléphone : une vingtaine de formules en ligne coupées (§1 à §9, méthodes 2 et 7) ; espaces insécables avant « °C » dans le tableau du §1.
- Méthodes : la méthode 10 gagne l'étape « Cycle enregistré » (aire, capteur relatif, \(\eta_i\), \(\eta_e\)) et les frottements dans « Écarts » ; nouvel encadré **« Pièges classiques du chapitre »** à la fin des méthodes.
- Exercices : inchangés (12, dont le Concours PT), tous les résultats numériques recalculés : justes.

**Erreurs et défauts corrigés**

- §8 : rendement réel du Diesel « 40 à 45 % pour les gros moteurs », incohérent avec le tableau du §11 (0,40 à 0,50) : 40 à 45 % pour une voiture ou un camion, 50 % pour les gros moteurs lents de navire.
- Schéma `mth-raveau` : la somme de Clausius s'affichait en « kJ/TF » ; elle s'affiche maintenant comme \(T_F\,(Q_C/T_C+Q_F/T_F)\) en kJ, « ≤ 0 imposé ».
- Simulateur : chaque cas gardait les réglages du précédent (Beau de Rochas à \(a=3\) et \(T_3=600\ \text{K}\) : rendement 0,36, pression et travail irréalistes) et une quantité de gaz unique de 0,04 mol sans lien avec le cours (voir ci-dessous).
- Cartes : une quinzaine étaient mal rendues par `flashPretty` (« W_net », « nCᵥ », « r » au lieu de \(a\), « Q_c » en minuscule, « ( 20vs 10) », « W?Q », « 4× », °C dans une formule) : réécrites en `\( … \)` avec les notations du cours.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments au §1 (modélisation, tableau), §6, §8, §9 |
| Schémas interactifs | 2 | 2 | `mth-raveau` (texte corrigé), `mth-carnot` ; nouvelle figure fixe du cycle enregistré (§12) |
| Méthodes | 10 | 10 | + étape « Cycle enregistré » (méthode 10) ; + « Pièges classiques » |
| Exercices | 12 | 12 | dont le Concours PT, vérifiés |
| Cartes | 38 | 45 | 7 ajoutées en fin de paquet (modéliser un dispositif, pas de moteur de Carnot, Raveau, Stirling avec et sans régénérateur, mesure du travail en TP, \(\mathcal P=f|W|\), prix de la cogénération) ; 19 retouchées sur place (3, 6, 7, 8, 9, 10, 12, 13, 15, 16, 18, 19, 20, 22, 23, 24, 25, 30, 38) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html mth` donne « mth : 38 → 45 ;
états conservés 38/38 ; question et réponse retouchées : 7←7 18←18 » (chaque carte garde son propre état).

**Simulateur `drawCycle`** (`chapitres/interactif/machines.js`, balisage `mth-simu`)

- Physique des 5 cas vérifiée (bilans par transformation, rendements, efficacités, signes, sens de parcours) : juste.
- **Chaque cas s'ouvre sur l'exemple chiffré du cours**, que « Valeurs par défaut » restitue (valeurs posées en `defaultValue`) : Carnot 0,1 mol d'air, 1 L, 600 K/300 K, \(V_2/V_1=2\) (346 J, −173 J, 0,500 : §7) ; Beau de Rochas et Diesel avec l'air d'un cylindre de 500 cm³ admis à 1 bar et 300 K, \(a=10\), \(T_3=2\,200\ \text{K}\) (0,602 ; 73,3 bar ; 403 J) et \(a=18\), \(b=2\) (0,632 ; 953 K ; 57,2 bar), comme la figure du §8 ; Stirling 0,02 mol d'hélium entre 0,25 et 0,5 L, 900 K/300 K (0,667 avec régénérateur, 0,273 sans), comme la figure du §9 ; \(\gamma=1{,}67\) traité comme 5/3.
- Libellés propres à chaque cas (\(T_1\) d'admission et \(T_3\) de fin de combustion pour les moteurs à combustion interne, rapport de détente préalable \(b=V_3/V_2\)) ; badges de Beau de Rochas et Diesel : « cycle modèle non ditherme ».
- Sixième mesure : \(Q_C/T_C+Q_F/T_F\) (Carnot), pression maximale \(P_3\) (Beau de Rochas), pression de fin de compression \(P_2\) (Diesel), énergie fournie par la source chaude (Stirling), entropie créée pour 1 kJ électrique (réfrigérateur, pompe à chaleur).
- Notice du panneau réécrite (quantités de gaz de chaque cas, cycles non dithermes).
- Captures des 5 cas sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide, aucune erreur JS ; chaque case à cocher a son `<label for>`.

**Fiche de révision** : `fiches/src/machines.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js machines --apercu`), pages relues. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (machines absente de
`__FICHES` ; onglet « fiche » sans fiche pour fluides, fluiddyn, changement, thermo1, thermo2, thermo3, machines,
chapitres du lot en cours) ; `check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/machines.js`
OK ; suites `site` et `mobile` (`--chapitres=machines`) : OK ; `apercu-chapitre.js machines` ordinateur et
`--telephone` : aucun problème, captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- Au téléphone, défilent encore dans leur cadre : le tableau du §1 (74 px, dans un cadre prévu pour défiler) et
  trois figures fixes larges déjà présentes à la base (256, 216 et 14 px).
- La carte 44 reprend volontairement l'exemple de puissance du §1 (4 cylindres, 3 000 tr/min, 400 J par cycle).
