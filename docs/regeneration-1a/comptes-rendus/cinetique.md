# Rapport — régénération 1A : cinetique (Cinétique chimique), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/cinetique.md` (partie 4.1.2 du programme
PTSI, « Évolution temporelle d'un système chimique », avec la formation expérimentale « suivis cinétiques »,
l'annexe Python et les critères de validation des mesures et incertitudes). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §12 gardés, numéros gardés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : notions et capacités au mot près du programme, avec leurs §, formation expérimentale (§8, §9, §13), méthode d'Euler citée, hors-programme (mécanismes) rappelé.
- §2 : différence avant comparée à la valeur du modèle du §10 (chiffres corrigés, voir plus bas) ; différence centrée convertie en mol·L⁻¹·s⁻¹.
- §3 : exemple « mettre en évidence les deux facteurs au laboratoire » (thiosulfate et acide, croix masquée, quatre essais : ordre partiel 1, facteur 1,9 pour 10 °C), demandé par le commentaire du programme (« dégager expérimentalement ») ; formules de la trempe et du réfrigérateur coupées.
- §7 renommé « Temps de demi-réaction et temps de demi-vie » : les deux notions du programme définies séparément (\(\xi(t_{1/2})=\xi_f/2\) pour la réaction ; \([\mathrm A]=[\mathrm A]_0/2\) pour un réactif), cas où elles coïncident, exemple A + 2 B où A n'a pas de temps de demi-vie, encadré « Erreurs classiques ».
- §9 : renvoi au §13 ; §12 : **quatrième programme** (méthode d'Euler sur A + B en excès variable, comparée au pseudo-ordre 1 : écart 17 %, 6 %, 3 %, 0,3 % pour un excès de 2, 5, 10, 100), exemple d'interprétation, régression pondérée dans les pièges numériques.
- **§13 · En travaux pratiques : réaliser un suivi cinétique** (nouveau) : méthodes chimiques et physiques ; choix de la grandeur (absorbance, conductivité, pression) ; figure de l'allure d'un spectre et du choix de \(\lambda\) ; conditions d'un bon suivi (thermostat \(\mathrm dk/k=E_a\,\mathrm dT/(RT^2)\), 7 % par degré à 50 kJ·mol⁻¹ ; origine des dates ; excès ; durée et cadence ; blanc, \(A\lt1{,}5\)) ; exemple « concevoir le suivi du fil rouge » (\(k_{\text{app}}=2{,}0\times10^{-3}\ \text{s}^{-1}\), \(t_{1/2}\approx6\) min) ; mesure de \(E_a\) à concentrations égales ; exemple d'horloge chimique à cinq températures (\(E_a=48\ \text{kJ·mol}^{-1}\) par régression) ; erreurs classiques.
- Téléphone : plus de trente formules en ligne coupées et une dizaine de formules en bloc mises en `aligned` (cours, méthodes, exercices) ; tableaux larges des exercices 3, 5, 7, 11 et du Concours coupés en deux ou trois groupes de lignes.
- Méthodes : méthode 7 (garder une vitesse mesurable), méthode 8 étendue (« Concevoir un suivi physique et le traduire en concentrations »), méthode 9 (grandeurs proportionnelles à \(k\) à concentrations égales, horloge chimique) ; les cinq encadrés « Piège » fusionnés en un encadré **« Pièges classiques du chapitre »** (sept pièges, dont demi-réaction/demi-vie, \(R^2\), concentrations changées d'une température à l'autre).
- Exercices : **exercice 12 nouveau** « Préparer un suivi cinétique au laboratoire » (colorant fictif D⁺ : longueur d'onde, \([\mathrm{D^+}]_0=1{,}5\times10^{-5}\ \text{mol·L}^{-1}\), \([\mathrm{HO^-}]_0\) pour \(t_{1/2}\approx5\) min, demi-réaction et demi-vie, durée et cadence, précision du thermostat ±0,25 °C, \(E_a=60{,}0\ \text{kJ·mol}^{-1}\) à partir de trois \(t_{1/2}\)) ; les deux exercices hors programme (mécanismes) réunis en un exercice 13 à deux parties ; le **Concours PT placé en fin** ; l'exercice de dégénérescence (ancien 8, ★★★) placé après les deux exercices d'Arrhenius (★★☆) pour une difficulté croissante (numéros 8 à 10 décalés ; aucun renvoi ailleurs). Tous les calculs refaits ; les six programmes Python du chapitre exécutés, sorties conformes aux commentaires.

**Erreurs et défauts corrigés**

- §2 : différence avant « \(6{,}59\times10^{-7}\), 1,4 % » → \(6{,}57\times10^{-7}\) et 1,2 %.
- §10 : ordre par les vitesses initiales « 1,99 » → 1,98 (\(\ln(9{,}5/2{,}4)/\ln 2\)).
- Concours PT, A2 : \(\ln 92{,}9\) « 4,531 » → 4,532. Exercice 5 : le calcul de \(n\) affiché avec des vitesses arrondies donnait 2,04, pas 2,03 ; il utilise maintenant les différences non arrondies. Exercice 11 : « plusieurs dizaines » → écarts normalisés de 28 et 147.
- Cartes : « demi-vie d'une réaction » (cartes 4, 6, 8) au lieu de temps de demi-réaction ; « Keq » et ΔrG° (carte 16) au lieu de \(K^\circ\) ; ordre partiel « p » (carte 20) au lieu de \(\alpha\) ; « vs » (carte 5) ; « réaction élémentaire » (carte 19) ; définition de \(E_a\) par la seule théorie des collisions (carte 23) ; critère « \(R^2\) » (carte 26) remplacé par les écarts normalisés. Une vingtaine de cartes mal rendues par la mise en forme automatique (\(t_{1/2}\) affiché en fraction, unités en italique, carte 14 illisible) réécrites entièrement en `\\( … \\)`.
- Simulateur : le mode « Méthode intégrale » désignait l'ordre de plus grand coefficient de corrélation \(\lvert r\rvert\), ce que le cours interdit (§10, §12) ; le mode « Dégénérescence » donnait l'écart en % de \([\mathrm A]_0\) (1,0 %) alors que le cours parle d'un écart relatif de 2 % ; notation \(k'\) au lieu de \(k_{\text{app}}\) ; graduations 0,26 / 0,53 / 0,79.
- Schéma `cin-ordres` : l'ordre 1 était tracé à la couleur du chapitre alors que la légende et la figure fixe disent « bleu » : couleurs alignées (rouge, bleu, vert).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 12 § + hors programme | 13 § + hors programme | §13 nouveau ; §7 renommé et complété ; compléments aux §2, §3, §9, §12 |
| Schémas interactifs | 2 | 2 | `cin-arrhenius` (valeurs vérifiées), `cin-ordres` (couleurs) ; nouvelle figure fixe du spectre (§13) |
| Méthodes | 11 (dont 1 hors programme) | 11 (dont 1 hors programme) | méthodes 7, 8, 9 complétées ; « Pièges classiques » unique |
| Exercices | 14 (dont 2 hors programme, Concours avant eux) | 14 (dont 1 hors programme, Concours en fin) | + exercice 12 (TP) ; 2 exercices hors programme réunis |
| Cartes | 42 | 45 | 3 ajoutées en fin (méthodes de suivi et trempe, conditions d'un suivi spectrophotométrique, \(E_a\) en TP) ; 25 retouchées sur place, sans déplacement (2 à 12, 14, 15, 16, 19, 20, 23, 25 à 29, 35, 36, 38 ; `cat:'form'` ajouté aux cartes 4, 5, 6) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html cin` donne « cin : 42 → 45 ;
états conservés 42/42 ; question et réponse retouchées : 3←3 4←4 5←5 6←6 7←7 8←8 15←15 16←16 » (chaque carte garde son état).

**Simulateur `drawCin`** (`chapitres/interactif/cinetique.js`, balisage `cin-simu`, `#cin-canvas{ --h:560px; }`)

- « Lois de vitesse » : \([\mathrm A]/[\mathrm A]_0\) de 0 à 1,25, courbe en tirets pour \([\mathrm A]_0\) doublée (le \(t_{1/2}\) double, ne change pas ou est divisé par 2 selon l'ordre), unité de temps adaptée (s, min, h, jours), mesures : \(t_{1/2}\), \(t_{1/2}\) pour \([\mathrm A]_0\) doublée, expression, \(v_0\), grandeur affine.
- « Méthode intégrale » refait : 13 mesures simulées (bruit gaussien reproductible, réglages « bruit \(u\) » 0,5 à 8 % de \([\mathrm A]_0\) et nouvelle « durée du suivi » 0,5 à 4 \(t_{1/2}\), avec `<label for>`), régressions pondérées par \(1/u^2\), barres \(\pm2u\), points où \([\mathrm A]\lt3u\) écartés pour \(\ln\) et \(1/[\mathrm A]\), bande des écarts normalisés ; badge « seul l'ordre n est compatible : ordre confirmé » ou « ordres … compatibles : bruit trop fort ou suivi trop court, on ne peut pas conclure ». Graines choisies pour que l'ordre réel reste compatible pour tous les réglages (vérifié sur la grille complète) et soit seul compatible aux réglages modérés. Au téléphone, une ligne par représentation (graphe et écarts côte à côte).
- « Dégénérescence » : écart relatif à \(t_{1/2}\) (1,9 % pour un excès de 10, comme le cours), constante apparente \(k[\mathrm B]_0\). « Température » : inchangé sur le fond (graduations, températures négatives).
- Notice du panneau réécrite (\(k_{\text{app}}\), critère des écarts normalisés, \([\mathrm A]\) droit).
- Captures des 4 modes (10 réglages) sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide, aucune erreur JS.

**Fiche de révision** : `fiches/src/cinetique.html` (`data-annee="1"`, domaine « Chimie »), **2 pages** en aperçu
(`node tools/fiches.js cinetique --apercu`), pages relues. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (cinetique absente de `__FICHES` ;
onglet « fiche » sans fiche pour les chapitres du lot) et `equilchim : drawFn 'drawEq' … non définie`, présent à
la base (`chapitres/interactif/equilchim.js` ne définit pas `drawEq` dans `c216f8e`, fichier non touché) ;
`check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/cinetique.js` OK ; suite `site`
(`--chapitres=cinetique`) : 14 contrôles sur 15 OK, le seul échec est ce même `drawEq` d'equilchim ; suite
`mobile` (`--chapitres=cinetique`) : tout est OK (16 contrôles) ; `apercu-chapitre.js cinetique` ordinateur et
`--telephone` : « aucun problème » ; ordinateur sans aucun avertissement
(aucune formule qui défile) ; téléphone sans avertissement, 25 informations « formule qui défile dans son cadre »
(cours 18, dont les schémas et tableaux larges ; exercices 7), toutes lisibles par défilement du cadre ; captures
des onglets et des 45 cartes relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- `drawEq` (equilchim) manque dans la base : à régler dans le lot (rédacteur d'equilchim ou intégration).
- Nombres au-dessus des fourchettes des consignes, faute de pouvoir retirer des éléments justes : 11 méthodes
  (dont une hors programme), 14 exercices (dont un hors programme et le Concours).
- Les valeurs du colorant D⁺ de l'exercice 12 et de l'horloge chimique du §13 sont fictives (dites telles).
