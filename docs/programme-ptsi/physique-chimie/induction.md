### Inventaire du programme : « Induction électromagnétique » (induction)

Source : programme de physique-chimie PTSI 2021, partie 1.7 « Induction et forces de Laplace » :
1.7.3 « Lois de l'induction », 1.7.4 « Circuit fixe dans un champ magnétique qui dépend du temps »,
1.7.5 « Circuit mobile dans un champ magnétique stationnaire », avec l'introduction de la partie et
ses commentaires (toute étude du champ électromoteur est exclue ; circuit mobile limité aux rails de
Laplace et au cadre rectangulaire en rotation dans un champ uniforme et stationnaire).
Les parties 1.7.1 (champ magnétique) et 1.7.2 (actions d'un champ magnétique : force de Laplace sur une
barre, couple sur une spire, boussole, champ tournant) sont traitées dans « Champ magnétique et actions
de Laplace » (`emag`) : le chapitre y renvoie sans les refaire.
Base : commit 25d3560 (11 § + « Pour aller plus loin », 10 méthodes, 12 exercices dont un
« Concours PT », 39 cartes, simulateur `drawInd` à 5 cas).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Évaluer le flux d'un champ uniforme à travers une surface s'appuyant sur un contour fermé orienté plan | §1 | ✅ | Unité (1 Wb = 1 T·m²) ajoutée ; exemple du cadre incliné remis en forme (lisible au téléphone). |
| Décrire, mettre en œuvre et interpréter des expériences illustrant les lois de Lenz et de Faraday (déplacement relatif boucle / aimant ou circuit inducteur) | §2, §3 | ✅ | Bloc « Au programme » réécrit fidèlement ; schéma interactif de Lenz : flèche du champ de l'aimant complétée (pointe et nom) ; cas « Loi de Lenz » du simulateur : aimant déjà en mouvement à l'ouverture. |
| Utiliser la loi de Lenz pour prédire ou interpréter les phénomènes observés | §3 | ✅ | **Erreur corrigée** dans l'exemple de l'anneau : \(i \approx -0{,}26\) A (et non −0,27 A) ; carte « pôle nord approché d'un anneau » ajoutée. |
| Utiliser la loi de Faraday en précisant les conventions d'algébrisation | §2 | ✅ | Carte « loi de Faraday » complétée (orientation, normale, signe) ; carte de la f.é.m. des rails reformulée (signe fixé par l'orientation). |
| Différencier le flux propre des flux extérieurs | §4 | ✅ | Carte « flux propre et flux extérieur » ajoutée. |
| Utiliser la loi de modération de Lenz (auto-induction) | §4 | ✅ | Paragraphe sur la bobine réelle \(u = ri + L\,\mathrm di/\mathrm dt\) ; nouveau cas du simulateur : inverseur K (établissement puis décharge dans \(R\)). |
| Évaluer et citer l'ordre de grandeur de l'inductance propre d'une bobine de grande longueur | §4 | ✅ | Formule \(L = \mu_0N^2S/\ell = \mu_0n^2\ell S\) et sa lecture (\(L \propto N^2\)) ; exemple numérique sur plusieurs lignes ; cartes corrigées (bobine longue, \(\ell\) au lieu de l). |
| Mesurer la valeur de l'inductance propre d'une bobine | §4 | 🔶 (méthode sinusoïdale seulement citée) | Exemple complet ajouté : mesure à l'oscilloscope en régime sinusoïdal (\(R\) en série, \(Z = U_0/I_0\), \(L = \sqrt{Z^2 - r^2}/\omega \approx 80\) mH, contrôle par \(\tan\varphi\) et par \(Z^2\) affine en \(\omega^2\)). |
| Réaliser un bilan de puissance et d'énergie (auto-induction) en s'appuyant sur un schéma électrique équivalent | §4 | ✅ | Cartes du bilan et de la puissance d'une inductance réécrites (formules justes, \(U_m\)). |
| Déterminer l'inductance mutuelle entre deux bobines de même axe, de grande longueur, en « influence totale » | §5 | ✅ | \(M = \mu_0N_1N_2S/\ell = \sqrt{L_1L_2}\) justifié ; renvoi au §6 pour \(|M| \le \sqrt{L_1L_2}\) ; carte du coefficient de couplage **corrigée** (\(k = |M|/\sqrt{L_1L_2}\), \(M\) algébrique). |
| Citer des applications (industrie, vie courante) des circuits couplés | §5 | ✅ | Inchangé (transformateurs, recharge sans fil, RFID/NFC, plaques, détecteurs, pinces, boucles). |
| Établir le système d'équations en régime sinusoïdal forcé en s'appuyant sur des schémas électriques équivalents | §6 | 🔶 (aucun schéma équivalent dessiné) | **Figure ajoutée** : schéma électrique équivalent des deux mailles (bornes homologues, \(u_1\), \(u_2\), lois des mailles) ; **nouveau cas « Circuits couplés » du simulateur** (sans ou avec condensateurs d'accord, \(M\), \(R_2\), fréquence réglables ; valeurs de l'exemple du cours et de l'exercice 6). |
| Transformateur de tension : établir la loi des tensions | §7 | ✅ | Carte « loi des tensions, fonctionnement en continu » ajoutée. |
| Transformateur : réaliser un bilan de puissance et d'énergie | §7 | ✅ | Inchangé (modèle idéal, pertes cuivre et fer, rendement, très haute tension). |
| Rails de Laplace, spire en rotation : interpréter qualitativement ; écrire les équations électrique et mécanique en précisant les conventions de signe ; bilan énergétique | §8, §9 | ✅ | Formules de la spire tournante sur deux lignes ; carte du couple moyen ajoutée ; simulateur : flèche de la force de traction (cas générateur), graduations ±1 exactes sur tous les graphes (elles étaient placées à ±1,1). |
| Citer des applications (conversion mécanique → électrique) | §8, §9 | ✅ | Inchangé. |
| Freinage par induction : expliquer l'origine des courants de Foucault et citer des exemples d'utilisation | §10 | ✅ | Inchangé (origine, freinage, chauffage, détection, feuilletage). |
| Mettre en évidence qualitativement les courants de Foucault | §10 | 🔶 (expériences décrites sans figure) | **Figure ajoutée** : plaque pleine et plaque en peigne traversant une zone de champ (boucles d'entrée et de sortie, sens des courants, force opposée à la vitesse) ; carte ajoutée. |
| Moteur à courant continu à entrefer plan : analyser son fonctionnement en s'appuyant sur la configuration des rails de Laplace | §11 | ✅ | Équations regroupées (lisibles au téléphone) ; carte « constante \(\Phi_0\) d'une tige radiale » ajoutée. |
| Citer des exemples d'utilisation du moteur à courant continu | §11 | ✅ | Inchangé ; la machine côté SI reste dans « Machine à courant continu » (`mcc`), lien ajouté dans le bloc « Au programme ». |
| Hors programme (champ électromoteur, Maxwell-Faraday, formule de Neumann, énergie localisée) | Pour aller plus loin | ✅ | Regroupé en fin de cours, signalé ; renvois vers « Équations de Maxwell et ARQS » et « Ondes électromagnétiques et conducteurs ». |
