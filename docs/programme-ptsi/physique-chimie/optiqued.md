### Inventaire du programme : « Optique ondulatoire » (optiqued)

Régénération de la 1ʳᵉ année, lot PC-2 (base `25d3560`). Programme officiel de physique-chimie PTSI
(2021) : partie 1.6 « Propagation d'un signal » (phénomène d'interférences, deux ondes lumineuses),
capacités expérimentales « Mesures de longueurs et d'angles » (longueurs d'onde, image numérique,
goniomètre) et prévention des risques (risque optique). Les capacités traitées par un chapitre voisin
y sont renvoyées : sources et spectres dans `optgeo` (§1), interférences acoustiques et mécaniques
dans `ondes` (§6, §7), réglage du collimateur et de la lunette autocollimatrice dans `optique` (§9).
Comparaison avec le programme de PT (2ᵉ année, `interf`, `dispinterf`) pour signaler sur place ce qui
est vu en 2ᵉ année.

Base : 8 § + 2 parties « Pour aller plus loin », 10 méthodes, 12 exercices (dont 1 Concours PT),
37 cartes, simulateur `drawYoung` à 4 cas.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce que j'ai fait |
|---|---|---|---|
| 1.1 Sources lumineuses : modèle de la source ponctuelle monochromatique, spectre ; relier longueur d'onde dans le vide et couleur | renvoi `optgeo` §1 ; rappel §1 | ✅ (renvoi) | Renvoi précisé dans le bloc « Au programme » ; carte « domaine visible » corrigée (400 à 750 nm, comme `optgeo`). |
| 1.6 Identifier la grandeur physique d'un signal électromagnétique ; ordres de grandeur de fréquences | §1 | ✅ | Définition rattachée au champ électromagnétique ; le modèle scalaire et le lien éclairement ↔ moyenne de \(s^2\) sont signalés « vus en 2ᵉ année ». |
| Relier le déphasage entre les deux ondes à la différence de chemin optique | §2 | ✅ | Formule coupée en lignes (téléphone) ; calculs revérifiés. |
| Conditions d'interférences constructives ou destructives | §3, §6 | ✅ | Inchangé (calculs revérifiés). |
| Exploiter la formule de Fresnel fournie pour décrire la répartition d'intensité | §3, §6 | ✅ | Formule coupée en lignes ; le « contraste » du schéma interactif signalé comme notion de 2ᵉ année. |
| Trous d'Young éclairés par une source monochromatique : établir l'expression littérale de la différence de chemin optique | §4, §5 | ✅ | Démonstration du §5 et de l'exercice 4 rendue lisible au téléphone (différence des carrés en plusieurs morceaux). |
| Franges, interfrange, ordre d'interférence | §6 | ✅ | Calculs numériques réécrits avec leurs unités (plus d'écriture ambiguë du type « /0,20 × 10⁻³ »). |
| Effet d'une lame, d'une cuve de gaz, d'un milieu d'indice \(n\) | §7 | ✅ | Exercices 5 et 6 fusionnés en un exercice complet (décalage, comptage des franges, mesure d'une épaisseur avec incertitude). |
| Mettre en œuvre un dispositif pour visualiser et caractériser les interférences de deux ondes | §8 | 🔶 (montage décrit, mais ni régression ni incertitude) | §8 complété : vérification par une droite \(i = f(D)\) passant par l'origine, régression ; méthode 5 avec étapes « régression » et « incertitude » ; nouvel exercice 6 (régression `np.polyfit`, Monte-Carlo, écart normalisé, programme Python exécuté). |
| Capacité expérimentale : évaluer une longueur sur une image numérique par comparaison à un étalon, en estimer la précision | §8 | ❌ | Nouvelle sous-partie « Mesurer sur une image numérique » : échelle par un étalon photographié, pointés au pixel, incertitude composée \(u(\lambda_0)/\lambda_0\), exemple complet (633 ± 15 nm) ; carte. |
| Capacité expérimentale : mesurer une longueur d'onde optique à l'aide d'un goniomètre à réseau | §9 (nouveau) | ❌ (le réseau n'apparaissait que dans un exercice titré à tort « hors programme en PTSI ») | Nouveau §9 : réseau, pas et traits/mm, relation des réseaux fournie (établie en 2ᵉ année), schéma du goniomètre vu de dessus, réglages, mesure entre les ordres ±1, incertitude \(u(\theta)/\tan\theta\), exemple de la raie verte du mercure, étalonnage ; nouvelle méthode 8 ; l'exercice « Réseau de diffraction — spectromètre » devient l'exercice 7 « Goniomètre à réseau » (lectures, incertitude, doublet du sodium) ; 4 cartes ; nouveau cas « Goniomètre à réseau » du simulateur. |
| Capacité expérimentale : régler et mettre en œuvre une lunette autocollimatrice et un collimateur | §9 (renvoi `optique` §9) | 🔶 (absent ici, traité dans `optique`) | Étapes de réglage rappelées au §9 avec renvoi au chapitre des lentilles. |
| Capacité expérimentale : étudier un spectre avec un spectromètre à fibre optique | renvoi `optgeo` §1 | ✅ (renvoi) | Renvoi dans le bloc « Au programme » et dans l'introduction du §9 (comparaison des précisions). |
| Prévention des risques : utiliser les sources laser et les DEL de manière adaptée | §8 | ❌ | Puce « Sécurité (risque optique) » au §8 (classe du laser, réflexions, faisceau à l'horizontale, DEL) ; carte. |
| Interférences acoustiques ou mécaniques ; amplitude en fonction du déphasage | renvoi `ondes` §6, §7 | ✅ (renvoi) | Inchangé. |
| Détecteur : éclairement proportionnel à la moyenne de \(s^2\), temps de réponse | §1 | ⚠️ (présenté sans mention) | Encadré « Hors programme en PTSI (vu en 2ᵉ année) » ; préfixe dans la réponse de la carte. |
| Lumière blanche : frange centrale, franges irisées, blanc d'ordre supérieur | §8, méthode 9, exercice 8 | ⚠️ (présenté comme exigible) | Signalé « hors programme en PTSI (vu en 2ᵉ année) » au §8, dans le titre de la méthode 9 et de l'exercice 8, et dans la réponse de la carte. |
| Diffraction par une fente, critère de Rayleigh, lames minces, anneaux de Newton | « Pour aller plus loin » | ✅ (déjà signalés) | Méthodes 9 et 10 de la base fusionnées en une méthode 10 « hors programme, pour aller plus loin » ; exercices 9 à 11 inchangés sur le fond (déjà titrés « hors programme »). |
