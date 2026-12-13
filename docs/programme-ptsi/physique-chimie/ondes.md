### Inventaire du programme : « Propagation d'un signal et interférences » (ondes)

Programme officiel de physique-chimie PTSI (2021), partie 1.6 « Propagation d'un signal », avec son
commentaire (approche expérimentale ou par simulation, **aucune équation d'onde** ; rôle du déphasage
dans la somme de deux signaux ; différence de chemin optique pour les interférences lumineuses).
Base : commit 25d3560 (8 § + deux parties « Pour aller plus loin », 10 méthodes dont une hors
programme, 12 exercices dont 5 hors programme, 38 cartes). Lot PC-2, régénération du 2026-12-13.

Voisins : `signaux` (sinusoïde, déphasage à l'oscilloscope : renvoi), `optiqued` « Optique
ondulatoire » (trous d'Young : calcul de \(\delta\) et figure, renvoi plutôt que doublon), 2ᵉ année
`interf`, `dispinterf`, `oemvide` (équation d'onde, cohérence, ondes stationnaires).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Identifier les grandeurs physiques correspondant à des signaux acoustiques, **électriques**, électromagnétiques | §1 | 🔶 (signal électrique absent ; champ \(B\) oublié pour l'onde électromagnétique) | Tableau du §1 : ligne « signal électrique dans un câble coaxial » (tension, intensité), champs \(E\) et \(B\) ; paragraphe « Un signal électrique se propage aussi » (retard dans un circuit, lien avec l'ARQS) ; exercice 02 (câble coaxial) ; carte. Unités du tableau passées dans l'en-tête (lisible au téléphone). |
| Écrire les signaux sous la forme \(f(x-ct)\) ou \(g(x+ct)\), \(f(t-x/c)\) ou \(g(t+x/c)\) | §2 | ✅ | Relu ; méthode 1 inchangée. |
| Prévoir l'évolution temporelle à position fixée et l'évolution spatiale à différents instants | §2 | ✅ | Relu ; méthode 2, exercices 01 et 04. |
| Citer quelques ordres de grandeur de fréquences (acoustique, mécanique, électromagnétique) | §1 | ✅ | Relu ; carte « grandeurs physiques des signaux » ajoutée. |
| Établir la relation entre fréquence, longueur d'onde et vitesse de phase | §3 | ✅ | Formule longue coupée pour le téléphone. |
| Relier le déphasage entre deux points au retard dû à la propagation | §4 | ✅ | Formule coupée ; exercice 02 (quadrature, opposition selon la fréquence). |
| Mesurer la vitesse de phase, la longueur d'onde et le déphasage dû à la propagation | §4 | ✅ | Relu ; méthode 5, exercice 03 ; carte « lire un déphasage à l'oscilloscope ». |
| Définir un milieu dispersif ; citer des exemples de propagation dispersive et non dispersive | §5 | ✅ | Relu ; carte « milieu dispersif » réécrite (déformation, prisme). |
| Exprimer les conditions d'interférences constructives ou destructives | §7 | ✅ | Nouveau schéma du §7 (deux sources sur le même générateur, trajets \(r_1\), \(r_2\), \(\delta\)). |
| Déterminer l'amplitude de l'onde résultante en un point en fonction du déphasage | §6, §7, §8 | ✅ | Démonstration et formules coupées pour le téléphone ; simulateur « Interférences » (amplitude le long d'une règle, construction de Fresnel). |
| Relier le déphasage entre deux ondes lumineuses à la **différence de chemin optique** | §9 (nouveau) | ❌ (rien sur la lumière dans ce chapitre) | Nouveau §9 « Des ondes mécaniques à la lumière » : chemin optique \((AB)=n\,AB\), \(\lambda=\lambda_0/n\), \(\Delta\varphi=2\pi\delta/\lambda_0\) ; méthode 8 complétée ; cartes. |
| Trous d'Young : établir l'expression de la différence de chemin optique | §8, §9 → « Optique ondulatoire » | 🔶 (\(\delta\approx ax/D\) cité sans lien avec la lumière) | §9 « Les trous d'Young en bref » : analogie avec le §8, \(i=\lambda_0D/a\), tableau ultrasons ↔ lumière ; l'établissement de \(\delta\) reste dans `optiqued` (renvoi, pas de doublon). |
| Exploiter la formule de Fresnel fournie pour décrire la répartition d'intensité | §9 (nouveau) | ❌ | Formule de Fresnel reliée à \(A^2\) du §6 (intensité \(\propto A^2\)), cas des intensités égales et inégales, exemple chiffré (franges non noires, montage dans l'eau) ; cohérence : diviser l'onde d'une source unique ; cartes. |
| Mettre en œuvre un dispositif expérimental pour visualiser et caractériser des interférences de deux ondes | §8 | 🔶 (dispositifs seulement cités) | Sous-partie « Visualiser et caractériser des interférences en TP » (cuve à ondes, ultrasons : protocole, preuve, exploitation chiffrée) ; nouvelle méthode 10 ; exercice 07 (relevé de TP) ; mode « Interférences » du simulateur (récepteur déplacé sur une règle, sources en opposition possibles). |
| *(Hors programme)* Équation de d'Alembert, ondes stationnaires, modes propres, vitesse de groupe, décibels, effet Doppler | « Pour aller plus loin » | ⚠️ (méthode 10 « modes propres » rangée parmi les méthodes exigibles ; mention « Doppler 2ᵉ année » erronée dans le simulateur) | Méthode des modes propres déplacée dans « Pour aller plus loin » du cours ; exercices hors programme regroupés (2 au lieu de 4) et signalés ; simulateur : battements, onde stationnaire et Doppler annoncés hors programme. |
