# Rapport — régénération 1A : oxred (Oxydoréduction), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/oxred.md` (partie 4.4.2 du programme PTSI,
« Réactions d'oxydo-réduction », hors diagrammes potentiel-pH traités dans `eph`, avec les capacités de la
formation expérimentale sur les titrages et « Réaliser une pile et étudier son fonctionnement »). `CHAPTERS`
n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : les neuf groupes de capacités abrégés fidèlement, renvoyant aux § (jusqu'au §12) et à `atome` §9 et §10 pour les deux capacités partagées ; titrages réservés aux TP ; Nernst et la relation \(K^\circ\)–\(E^\circ\) admises ; ce qui relève de `eph` ; hors programme (2ᵉ année) listé.
- §2 : paragraphe « Reconnaître une réaction d'oxydoréduction » (dismutation du dichlore, réaction acido-basique de HClO, précipitation de AgCl) ; n.o. extrêmes « sauf pour l'oxygène et le fluor » ; renvoi à `atome` §9 dans l'encadré des halogènes ; demi-équations et couleurs des quatre espèces usuelles (permanganate, hypochlorite et HClO, peroxyde d'hydrogène, thiosulfate).
- §3, §4, §8, §10 : formules longues coupées (`aligned` ou deux formules), lisibles au téléphone.
- §10 : titrage indirect et titrage en retour ; sous-partie « Repérer l'équivalence sans électrode : indicateurs de fin de titrage » (autoindicateur, indicateur spécifique, indicateur d'oxydoréduction, ferroïne) ; choix d'un indicateur sur le titrage Ce⁴⁺/Fe²⁺ (saut de 0,89 à 1,62 V, il reste moins de 0,002 % de Fe²⁺ au virage) ; « Courbe mesurée et courbe simulée » (décalage de −0,244 V avec une ECS).
- §11 : contrôle de \(E^\circ(\mathrm{AgCl/Ag})\) par combinaison d'équations (\(K^\circ = K_1^\circ/K_s = 10^{9,25}\)).
- **§12 · Réaliser et étudier une pile (travaux pratiques)** (nouveau) : protocole de la pile Daniell (décapage, pont salin, voltmètre, sécurité), potentiels mesurés avec une ECS, influence de la concentration de Cu²⁺ (figure fixe : quatre mesures, régression de pente 0,0297 V par décade et droite de Nernst), pile qui débite (\(U = e - rI\), renvoi à `regimecontinu`), exemple d'exploitation chiffré, erreurs classiques.
- Méthodes : méthode 1 (+ O et F exceptés, + reconnaître une réaction d'oxydoréduction), méthode 6 (+ pile qui débite en TP, \(r = (e-U)/I\)), méthode 10 (+ décalage de l'ECS, + choix d'un indicateur d'oxydoréduction) ; « Pièges classiques » gardés.
- Exercices réordonnés par difficulté (les anciens numéros ne sont cités nulle part) : EXO 01 (+ Q4 ClO⁻/Cl⁻ en milieu basique), EXO 02 (n.o. et espèces usuelles, ancien 06), EXO 03 (réaction globale, ancien 02), **EXO 04 enrichi** « Formule de Nernst et suivi potentiométrique d'un titrage » (Q4 à Q6 : titrage par Ce⁴⁺, points remarquables, tension lue avec une ECS, virage de la ferroïne à 12,4998 mL), **EXO 05 enrichi** « Pile Daniell : prévisions et mesures » (Q4 mesures en dilution et régression, Q5 résistance interne), EXO 06 (diagrammes, ancien 07), EXO 07 (dismutation de Cu⁺, ancien 05, ★★, + Q4 composition à l'équilibre et potentiel), EXO 08 à 11 et Concours PT inchangés.

**Erreurs et défauts corrigés**

- Aucune erreur de calcul trouvée : tous les résultats chiffrés du cours, des méthodes et des exercices ont été refaits ; potentiels standard conformes aux tables et à `constantes` (\(\frac{RT}{F}\ln 10 \approx 0{,}06\) V partout).
- Cartes mal rendues par `flashPretty` (chimie en italique, « Fe³⁺/Fe²⁺ » transformé en fraction, « mol » et « K » en italique, carte 9 où \(RT\ln(10)/F\) devenait \(RT\ln(10/F)\)) : réécrites en `\( … \)`.
- Simulateur, mode « Règle du γ » : valeurs de \(E^\circ\), flèches et texte qui se chevauchaient, texte coupé au bas de la toile au téléphone. Mode « Pile qui débite » : capacité en mA·h et énergie \(\int U\,\mathrm{d}Q\) affichées (2ᵉ année) ; « U » pour la tension à vide.
- Schéma `oxr-pile` : « tension à vide U » → « e » (notation du cours) ; libellé « électrons » qui touchait la ligne des potentiels. Schéma `oxr-titrage` : graduation « 40 mL » coupée au téléphone.
- Phrase maladroite (« activités … à ces concentrations ») corrigée au §12.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments aux §2, §10, §11 |
| Schémas | 2 interactifs | 2 interactifs + 1 figure fixe | figure des mesures de la pile Daniell (§12) |
| Méthodes | 10 | 10 | étapes ajoutées aux méthodes 1, 6, 10 ; « Pièges classiques » |
| Exercices | 12 (dont Concours PT) | 12 (dont Concours PT) | EXO 01, 04, 05, 07 enrichis ; ordre par difficulté ; Concours PT en dernier |
| Cartes | 33 | 45 | 12 ajoutées en fin de paquet (reconnaître une réaction, ESH, pont salin, conventions des diagrammes, domaines disjoints, potentiel apparent, précipitation, titrage potentiométrique, titrage par le permanganate, indicateur, blocage cinétique, pile en TP) ; 17 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html oxr` donne « oxr : 33 → 45 ;
états conservés 33/33 ; question et réponse retouchées : 9←9 » (la carte 9 garde son propre état).

**Simulateur `drawOxred`** (`chapitres/interactif/oxred.js`, balisage `oxr-simu`)

- Quatre modes vérifiés (physique juste) : règle du γ, formule de Nernst, pile qui débite, état final (5 réactions, dismutation comprise).
- « Règle du γ » remis en page (ordinateur et téléphone). « Formule de Nernst » : légende des tirets (concentration du réducteur) et du pointillé \(E^\circ\) ou \(E^{\circ\prime}\) dans le coin libre du graphe. « Pile qui débite » : tension à vide \(e\) en fonction des électrons transférés ; mesures \(e_0\) (et \(e^\circ\)), \(e\), concentrations, \(n(e^-)\), \(Q = n(e^-)F\) ; flèche des électrons sous les graduations au téléphone. « État final » : légende sur deux lignes au téléphone.
- Balisage : libellé du curseur de décharge (`<label for="oxr-q">`) et notice « À noter » mis à jour (tension à vide \(e\), charge débitée). Hauteur de toile inchangée.
- Captures : 18 cas sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide.

**Fiche de révision** : `fiches/src/oxred.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js oxred --apercu`), colonnes équilibrées. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (oxred absente de `__FICHES` ;
onglet « fiche » sans fiche pour atome, molecules, cristallin, acidobase, precipitation, cinetique, equilchim,
oxred, eph, présents à la base) et « chapitre 'equilchim' : drawFn 'drawEq' référencé mais fonction non définie »
(préparation du lot, chapitre d'un autre rédacteur, non touché) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/oxred.js` OK ; suite `mobile` (`--chapitres=oxred`) : tout est OK ; suite `site` (`--chapitres=oxred`) : 14 contrôles sur 15 OK (chapitre, MathJax, 45 cartes, simulateur peint en clair et en sombre, aucune erreur), seul échec « drawFn déclarés et existants : equilchim → drawEq », le même défaut de base que ci-dessus ;
`apercu-chapitre.js oxred` ordinateur et `--telephone` : aucun problème, captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- `docs/programme-ptsi/physique-chimie/README.md` (index des inventaires) n'était pas dans les fichiers autorisés : la ligne d'`oxred` y reste à ajouter.
- Valeurs retenues : \(E^\circ(\mathrm{Ce^{4+}/Ce^{3+}}) = 1{,}74\) V (milieu perchlorique ; 1,44 V en milieu sulfurique), \(E^\circ(\mathrm{Cr_2O_7^{2-}/Cr^{3+}}) = 1{,}33\) V, ECS 0,244 V, ferroïne 1,06 V. Les mesures de TP du §12 et de l'EXO 05 sont inventées (vraisemblables : léger décalage sous la droite de Nernst).
- Au téléphone, des formules affichées défilent encore dans leur cadre (informations de l'aperçu, pas des problèmes), et les figures fixes larges défilent horizontalement (comportement « lisible » du site).
