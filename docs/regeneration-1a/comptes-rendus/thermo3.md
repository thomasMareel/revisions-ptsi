# Rapport — régénération 1A : thermo3 (Deuxième principe : bilans d'entropie), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/thermo3.md` (partie 3.4 du programme
PTSI, « Deuxième principe. Bilans d'entropie », avec son commentaire : expression de l'entropie toujours
fournie, interprétation statistique citée sans développement quantitatif). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés ; aucun § nouveau)**

- Bloc « AU PROGRAMME · PTSI » réécrit dans l'ordre du programme, avec renvois aux § ; rappel du commentaire officiel (dénombrements du §3 et de l'EXO 06 signalés « pour aller plus loin ») ; le §11 annonce la partie 3.5 (`machines`) ; hors programme listé (identités thermodynamiques, entropie de mélange, troisième principe).
- §3 : formule de Boltzmann seule (\(S=k_B\ln\Omega\)) ; nouvelle sous-partie « Interpréter qualitativement une variation d'entropie » (tableau : chauffer, détendre, fondre ou vaporiser, mélanger, refroidir ou comprimer) ; l'exemple chiffré et le schéma `th3-stat` sont marqués non exigibles.
- §4 : nouvelle sous-partie « Exploiter l'extensivité de l'entropie » (formule nommée \(\Delta S=\sum_k\Delta S_k\), \(S=m\,s=n\,S_m\), exemple d'un bloc d'aluminium dans un calorimètre : \(S_{\text{créée}}\approx6{,}0\ \text{J·K}^{-1}\)).
- §6 : tableau récapitulatif des causes d'irréversibilité et de l'entropie créée correspondante.
- §8 : conditions de la loi de Laplace détaillées une par une ; paragraphe « entre les seuls états initial et final » (\(P_fV_f^\gamma\gt P_iV_i^\gamma\) pour une adiabatique irréversible) ; démonstration par l'entropie avec ses hypothèses, renvoi à `thermo2` §5.
- §9 : formule générale de l'évolution monotherme brutale, \(S_{\text{créée}}=nR(y-1-\ln y)\), \(y=P_f/P_i\) ; figure de Clapeyron : étiquettes replacées (elles chevauchaient l'isotherme).
- Méthodes : étape « Contrôler le signe » (méthode 2), conditions de Laplace précisées (méthode 5), « Pièges classiques » complétés (Laplace entre les extrêmes d'une adiabatique brutale, calorimètre oublié, degrés Celsius).
- Exercices : réordonnés par difficulté et renumérotés (★ : phase condensée, freinage, résistance ; ★★ : détente isotherme, mélange, Joule-Gay-Lussac et Boltzmann, glaçon, étapes, pompe à chaleur ; ★★★ : compression adiabatique, deux thermostats ; Concours PT en dernier). EXO 05 : nouvelle question avec calorimètre ; EXO 06 : question qualitative sur Boltzmann, dénombrements marqués non exigibles ; EXO 10 : pourquoi Laplace échoue même entre les états extrêmes (\(e^{\Delta S/C_V}\approx2{,}4\)).
- Téléphone : une quarantaine de formules coupées (`aligned`, phrases scindées) ; restent seulement trois figures fixes larges (§2, §3, §6) qui défilent dans leur cadre. Ordinateur : plus aucun avertissement (2 au départ).

**Erreurs et défauts corrigés**

- §5 : avec un thermostat à 100 °C, \(S_{\text{créée}}\approx112\ \text{J·K}^{-1}\) et non 106.
- §5, « Erreur classique » sur l'adiabatique : réécrite (\(\Delta S=0\) ne prouve pas qu'une évolution est adiabatique).
- Cartes 8 et 9 : « isentropique ⇔ adiabatique et réversible » (faux dans un sens) corrigé.
- §3, tableau : « l'extérieur en gagne davantage » → « au moins autant (égalité si réversible) ».
- Exercices : remarques de rédaction « une version précédente de cet exercice… » retirées ; ancienne question 4 du mélange (scénario confus) remplacée ; pompe à chaleur : \(T_F\) et \(T_C\) précisés.
- Cartes 1 à 26 en Unicode mal rendues par `flashPretty` (\(S_{\text{éch}}\), \(\Sigma\), logarithmes) : réécrites en `\( … \)` ; carte 33 débordait de la colonne au téléphone.
- Simulateur : badge de la détente figé (annonçait l'uniformité dès \(t=0\)), graduations du temps non entières, unité « bar » absente, renvois aux § faux dans la notice (contact : §6 et non §7 ; Joule-Gay-Lussac : §3 et §9), mélange qui débordait de la toile au téléphone.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 11 § + hors programme | sous-parties nouvelles aux §3, §4 ; tableaux §3 et §6 ; compléments §8, §9 |
| Schémas interactifs | 2 | 2 | `th3-stat` (marqué non exigible), `th3-etapes` |
| Méthodes | 10 | 10 | méthodes 2 et 5 complétées ; « Pièges classiques » |
| Exercices | 12 | 12 | réordonnés et renumérotés ; questions nouvelles aux EXO 05, 06, 10 |
| Cartes | 40 | 45 | 5 ajoutées en fin de paquet (transformation réversible, statuts de \(\Delta S\), \(S_{\text{éch}}\), \(S_{\text{créée}}\), extensivité, signe de \(\Delta S\) par Boltzmann, Laplace et adiabatique) ; 25 retouchées sur place (6 questions reformulées) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html th3` donne « th3 : 40 → 45 ;
états conservés 40/40 ; question et réponse retouchées : 2←2 4←4 5←5 6←6 24←24 25←25 » (chacune garde son
propre état).

**Simulateur `drawTh3`** (`chapitres/interactif/thermo3.js`, balisage `th3-simu`, hauteur `--h:560px`)

- Physique des 4 cas vérifiée (détente libre, contact \(C(x-1-\ln x)\), compressions, mélange) : juste.
- Détente : vitesses de normes aléatoires (loi de Rayleigh), plus d'oscillation collective artificielle ; bande \(\pm2\sigma\) des fluctuations ; badge qui évolue ; sans animation (réduction des mouvements), état à 12 s calculé d'emblée ; cocher « Animation » rejoue la détente.
- Contact : bilan d'entropie en barres (\(\Delta S\), \(S_{\text{éch}}\), \(S_{\text{créée}}\) en cascade, la somme se lit).
- Compressions : quatrième évolution, **isotherme brutale** (monotherme, même état final que l'isotherme réversible) ; tableau « bilan d'entropie du gaz » (\(\Delta S\), \(S_{\text{éch}}\), \(S_{\text{créée}}\)) pour les quatre évolutions ; travaux reçus dans les mesures.
- Mélange : mise en page proportionnelle à la largeur (téléphone), bilan en barres (\(\Delta S_1\), \(\Delta S_2\), \(S_{\text{créée}}\)).
- Captures relues : 4 cas sur ordinateur, au téléphone et en sombre, plus cas limites (10 bar et \(\gamma=1{,}67\), corps froid, 3 kg à 5 °C) : tous peints, badge rempli, aucune mesure vide, libellés ≥ 12 px, couleurs du thème.

**Fiche de révision** : `fiches/src/thermo3.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js thermo3 --apercu`), relues. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (thermo3 absente de
`__FICHES` ; onglet « fiche » sans fiche pour fluides, fluiddyn, changement, thermo1, thermo2, machines, déjà
présents à la base) ; `check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/thermo3.js` OK ;
suites `site` et `mobile` (`--chapitres=thermo3`) : OK ; `apercu-chapitre.js thermo3` ordinateur (aucun
avertissement) et `--telephone` (aucun problème) : captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- Trois figures fixes larges (bilan du §2, détente du §3, entropie créée du §6) défilent dans leur cadre au téléphone, comme à la base ; les redessiner en schéma interactif à gabarit étroit serait un chantier à part.
- Voisins : le §8 démontre Laplace par l'entropie et renvoie à `thermo2` §5 (premier principe) ; le §10 renvoie à `changement` (§9, §10) ; le §11 (Clausius, pas de moteur monotherme) prépare `machines` sans traiter Carnot.
- Numérotation des exercices changée (aucune vidéo ni aucun autre chapitre n'y renvoie aujourd'hui) (ancien 07 → 02, 08 → 03, 02 → 04, 03 → 05, 09 → 06, 10 → 07, 11 → 08, 06 → 09, 04 → 10, 05 → 11).
