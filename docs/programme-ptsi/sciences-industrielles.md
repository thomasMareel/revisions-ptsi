# Programme officiel PTSI de sciences industrielles ↔ chapitres de 1ʳᵉ année

Régénération de la 1ʳᵉ année (demande du 2026-12-08, plan : `docs/regeneration-1a.md`). Chaque chapitre a été
confronté ligne à ligne aux capacités exigibles des semestres S1 et S2 du programme officiel de sciences
industrielles de l'ingénieur PTSI-PT (2021) ; les capacités traitées dans un autre chapitre y sont renvoyées.

Légende commune : ✅ couvert ; 🔶 couvert en partie (bases en 1ʳᵉ année, suite en 2ᵉ année) ; ❌ absent ;
⚠️ renvoi ou hors programme. La colonne « ce qui a été fait » décrit la révision du chapitre.

## Lot SI-1 : chaîne d'information, chaîne de puissance électrique (2026-12-08)

### Inventaire programme ↔ chapitre `ingsys` (Ingénierie système : besoin, exigences, architecture)

Programme officiel PTSI-PT 2021, sciences industrielles , lignes S1 et S2
qui concernent l'analyse système. Les capacités traitées ailleurs sont renvoyées (pas de doublon).
Base : commit 2a4c891 (chapitre réécrit au lot 3 du 2026-11-21 ; 10 § + « Pour aller plus loin »,
10 méthodes, 12 exercices, 29 cartes).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **A1** Décrire le besoin et les exigences · ingénierie système et diagrammes associés, **cahier des charges** (syntaxe SysML non exigible, diagrammes à lire ou compléter) | S1 | §1, §3, §4 | 🔶 (cahier des charges jamais défini) | Définition du **cahier des charges** ajoutée au §4 (contenu, rôle contractuel, référence des essais de réception). |
| **A1** Traduire un besoin fonctionnel en exigences | S1 | §3, §4 | ✅ | Méthode 2 refondue : du cas d'utilisation à l'exigence chiffrée. |
| **A1** Définir les **domaines d'application** et les **critères technico-économiques** et environnementaux | S1 | §4, §5 | 🔶 (domaine d'application absent ; coût seulement cité) | Définition du **domaine d'application** (§4) ; nouvelle sous-partie « Critères technico-économiques : le coût sur le cycle de vie » (§5) avec coût global robot / tondeuse thermique sur 8 ans ; méthode 4 (impact **et** coût) ; question de coût par kilomètre (exercice 8) ; cartes. |
| **A1** Qualifier et quantifier les exigences · critères et niveaux | S1 | §4 | ✅ | Carte sur la flexibilité (F0 à F3). |
| **A1** Évaluer l'impact environnemental et sociétal · ACV (extraction, fabrication, utilisation, fin de vie, recyclage, transport) | S1 | §5 | ✅ | Calculs revérifiés ; carte « phase dominante ». |
| **A2** Isoler un système et justifier l'isolement ; éléments influents du milieu extérieur · frontière, milieu extérieur | S2 | §2 | ✅ | — |
| **A2** Identifier la nature des flux traversant la frontière · matière, énergie, information (définition, nature et **codage**) | S2 | §2 | ✅ | Renvoi vers §11 pour les grandeurs d'effort et de flux ; exercice de codage (station météo) avancé en exercice 4. |
| **A3** Associer les fonctions aux constituants · architecture fonctionnelle et structurelle, bdd, ibd (à lire ou compléter) | S1 | §6, §7 | 🔶 (allocation fonction → constituant jamais montrée explicitement) | Tableau d'**allocation fonctions → constituants** du robot ajouté au §6 ; cartes « architecture fonctionnelle / structurelle », « association, agrégation, généralisation ». |
| **A3** Identifier et décrire les chaînes fonctionnelles · acquérir, traiter, communiquer ; alimenter, moduler, convertir, transmettre, agir | S1 | §8 | ✅ | Carte « préactionneur, actionneur, transmetteur, effecteur » ; carte d'ordres de grandeur des rendements. |
| **A3** Identifier et décrire les liens entre les chaînes fonctionnelles · systèmes asservis et séquentiels | S1 | §9 | ✅ | Renvoi complété vers `schblocs` §5 (place des deux chaînes dans un asservissement). |
| **A3** Identifier la structure d'un système asservi (consigne, comparateur, correcteur, chaîne directe et de retour, capteur, perturbation ; poursuite, régulation) | S1 | renvoi | ✅ (traité dans `schblocs` §1, §4) | — |
| **A3** Interpréter l'évolution d'un système séquentiel · diagramme d'états | S2 | §9 (aperçu) | ✅ (traité dans `sequentiel`) | — |
| **A3** Caractériser un constituant de la chaîne d'information (capteurs) ; réseaux ; algorithmes | S1-S2 | renvois | ✅ (`capteurs`, `reseaux`, chapitres d'informatique) | — |
| **D1** Repérer les constituants réalisant les principales fonctions des chaînes fonctionnelles | S1 | §8 | ✅ | Méthode 7 étendue (chaînes **et** grandeurs). |
| **D1** **Identifier les grandeurs physiques d'effort et de flux** | S2 | §2 (une ligne) | 🔶 | **Nouveau §11** « Grandeurs d'effort et de flux : les repérer, les mesurer » : tableau des couples effort/flux, appareils de mesure, figure de la chaîne de puissance instrumentée du robot (effort, flux et puissance à chaque liaison), exemple de rendements mesurés sur banc comparés au modèle ; exercice 9 (treuil) complété par une partie « mesures sur banc » ; cartes. |
| **B3** Vérifier la cohérence du modèle en confrontant résultats analytiques ou numériques et expérimentaux · critères de performances | S2 | §10 | ✅ | Exemple du §11 (rendement mesuré / modèle) ; exercice 9, partie C. |
| **A4** Indicateur de performance, écarts, causes (exigible S4, introduit ici) | S4 | §10 | ✅ (introduction) | Carte « écart relatif ». |
| **E1** Rechercher des informations (outils, mots-clés) ; distinguer les types de documents et de données ; vérifier la pertinence (obtention, véracité, fiabilité, précision) ; extraire les informations utiles d'un dossier technique ; trier ; synthétiser | S2 | — | ❌ | **Nouveau §12** « Exploiter un dossier technique » : types de documents et de données, recherche, quatre questions de pertinence, données à ramener aux conditions de l'exigence, tri et synthèse ; exemple chiffré (documentation d'un robot concurrent : pente en degrés, autonomie en mode éco, bruit mesuré à 3 m) ; méthode 10 ; exercice 10 (drone) complété par le choix d'une batterie dans un dossier technique (une donnée commerciale invraisemblable) ; cartes. |
| **E2** Présenter de manière argumentée une synthèse des résultats ; choisir un outil de communication adapté | S2 | — | ❌ | §12 (synthèse argumentée : conclusion, chiffres, réserves ; choix du support) ; méthode 10. |
| **E1/E2** Lire, produire des documents techniques (SysML…) | S4 | §3 à §9 | ✅ (lecture, complétion) | — |
| **F1** Proposer une architecture, écoconception (S4) | S4 | renvoi | ✅ (`chfonc`) | — |
| Diagrammes de séquence, d'activité, paramétrique ; APTE (bête à cornes, pieuvre, FAST) ; ACV normalisée ; MBSE | — | Pour aller plus loin | ✅ signalés hors programme | Carte 1 garde son préfixe « Hors programme ». |

#### Corrections et retouches

- §7 : la consommation du pont diviseur était ramenée à « une année d'hivernage » (2,4 A·h) : ramenée à un
  hivernage de six mois (1,2 A·h, 40 % de la capacité).
- Exercice « halage » : écart attendu–simulé arrondi (+ 2,7 m/min pour + 26 %) rendu cohérent (+ 2,7 m/min,
  soit + 27 % de l'exigence).
- Exercice « trottinette », Q3 : « la fabrication, environ 95 % » comptait en fait fabrication, transport et fin
  de vie ; parts corrigées (extraction et fabrication 84 %, 95 % avec transport et fin de vie ; libre-service 46 %
  / 51 %).
- Cartes 5, 6, 10 et 17 : texte pris pour des formules par la mise en forme automatique (« id », « matière/énergie/
  information », « Attendu ↔ Simulé » en italique mathématique, parenthèse rejetée à la ligne) : réponses
  réécrites, même rang. Carte 8 : « 5 » → « cinq » (question seule). Carte 2 : réponse complétée (exigences,
  domaine d'application, critères technico-économiques).
- Exercices remis en ordre de difficulté croissante (légendes des figures renumérotées) : portail, consigne,
  asservi ou séquentiel, station météo, monte-escalier, fauteuil, arrosage, trottinette (+ Q6 coût global),
  treuil (+ partie C, mesures sur banc), drone (+ Q5, choix d'une batterie dans un dossier technique), halage,
  concours.
- Méthodes : 2 et 3 fusionnées (du cas d'utilisation aux exigences), 4 étendue au coût global, 7 étendue aux
  grandeurs d'effort et de flux, nouvelle méthode 10 (dossier technique) ; les trois encadrés « Piège » réunis
  avec quatre autres dans « Pièges classiques » en fin de panneau.
- Cartes : 29 → 44 (15 ajoutées en fin de paquet ; 6 corrigées sur place, une seule face chacune).
- Fiche de révision `fiches/src/ingsys.html` (`data-annee="1"`) : 2 pages.

### Inventaire du programme : « Capteurs et chaîne de mesure » (capteurs)

Source : programme SI PTSI-PT 2021, lignes S1 et S2 (plus les S3/S4 qui touchent au chapitre, signalées).
Légende : ✅ couvert ; 🔶 couvert en partie ou bases seulement (volontaire) ; ❌ absent ; ⚠️ traité dans un autre chapitre (renvoi).

| Capacité exigible (compétence, semestre) | § | État | Ce que j'ai fait |
|---|---|---|---|
| Identifier et décrire les chaînes fonctionnelles : fonctions acquérir, traiter, communiquer (A3, S1) | §1, §10 | ✅ | Schéma de la chaîne d'acquisition (capteur → conditionneur → CAN → carte) ; fonction acquérir (§1), traiter (§10 nouveau) ; « communiquer » renvoyé à « Réseaux de communication ». |
| Identifier la structure d'un système asservi : capteur, chaîne de retour (A3, S1) | §1 | ✅ | Le capteur dans la chaîne de retour, gain du capteur et adaptateur de consigne ; le reste (comparateur, correcteur…) est dans les chapitres d'asservissement. |
| Identifier la nature des flux d'information : définition, nature, codage (A2, S2) | §2, §5 | ✅ | Signal logique / analogique / numérique (figure), support (câble, fibre, radio) ; code binaire et code Gray avec conversions (§5) ; autres codes : renvoi « Ingénierie système ». |
| Caractériser un capteur : fonctions, nature des grandeurs d'entrée et de sortie, nature du signal, support de l'information (A3, S2) | §1, §2, §4 à §7 | ✅ | Tableau entrée → capteur → sortie, actif/passif, capteur intelligent ; conditionnement (affine, pont diviseur, 4–20 mA) ; position (tableau de 6 technologies, détecteurs TOR), codeurs, vitesse/accélération (MEMS), effort/pression (pont de Wheatstone démontré), température (thermocouple, Pt100, CTN). |
| Caractériser la carte programmable (A3, S2) | §10 | ✅ | Nouveau § : microcontrôleur, mémoires, tableau des entrées/sorties (logique, analogique, comptage, port, MLI, CNA), cycle lire-calculer-écrire cadencé à \(T_e\), niveaux électriques ; exemple du portail. |
| Identifier les erreurs de mesure : incertitudes, résolution, quantification, échantillonnage, justesse, fidélité, linéarité, sensibilité (D3, S2) | §3, §5, §8, §12 | ✅ | Définitions métrologiques (figure des cibles, caractéristique statique) ; quantum, code, erreur de quantification (figure) ; Shannon, repliement (schéma interactif + simulateur), filtre anti-repliement ; incertitude-type \(q/(2\sqrt3)\) (renvoi « Mesures et incertitudes », sans calcul long, comme le veut le commentaire). |
| Identifier les erreurs de méthode (D3, S2) | §12 | ✅ | Nouveau § : erreur de mesure / de méthode, tableau par maillon, quatre familles d'erreurs de méthode, hiérarchisation ; méthode 10 et exercices. |
| Choisir les réglages du système en fonction de l'objectif de l'expérimentation (D2, S2) | §11 | ✅ | Nouveau § : calibre, \(f_e\), durée, déclenchement, volume ; règles \(T_e \le \tau/10\), \(D \ge 5\tau\) ; exemple du motoréducteur, méthode 9. |
| Choisir la grandeur physique à mesurer ou justifier son choix (D2, S2) | §11 | ✅ | Mesurer au plus près du phénomène, couple effort/flux pour une puissance, mesurer l'entrée réellement appliquée. |
| Choisir les entrées à imposer et les sorties pour identifier un modèle (D2, S2) | §11 | ✅ | Échelon (gain statique, \(\tau\), dépassement), sinusoïdes (points de Bode), choix de l'amplitude ; l'identification elle-même reste dans « Systèmes du 1er / 2e ordre ». |
| Vérifier la pertinence des informations, dont la précision annoncée (E1, S2) | §3, §9 | ✅ | Lire « % EM » contre « % de la lecture », conversion en unités du mesurande au point de fonctionnement (exemple chiffré), méthode 1. |
| Régler les paramètres de fonctionnement d'un système (D3, S1) | §11 | 🔶 | Capacité générale de TP : seul le réglage d'une acquisition relève de ce chapitre. |
| Justifier le choix d'un capteur ou d'un appareil de mesure (D2, **S3**) | §9 | 🔶 | Démarche en 7 critères et exemple du chariot (tableau comparatif) : bases posées en 1ʳᵉ année, reprises en 2ᵉ année. |
| Choisir et dimensionner les composants de la chaîne d'information : capteurs (EM, précision, justesse, fidélité, sensibilité), carte (résolution, mémoire), débit (F2/F3, **S4**) | §8 à §10 | 🔶 | Résolution ramenée au mesurande, mémoire d'un enregistrement, choix du nombre de bits (méthode 3) ; débit de communication : renvoi « Réseaux de communication » ; reprise en 2ᵉ année dans « Chaînes fonctionnelles ». |
| Effectuer des traitements à partir de données : moyenne, écart-type, filtres numériques (D3, **S3**) | — | ⚠️ | Hors périmètre 1ʳᵉ année : moyenne et écart-type seulement utilisés (exemple de la cale étalon, §3) ; filtres numériques en 2ᵉ année. |

Hors programme signalé : aucun encadré nécessaire (les principes physiques des capteurs sont présentés comme culture technique, sans calcul exigible ; le spectre d'un signal échantillonné n'est pas traité).

### Inventaire — Réseaux de communication (`reseaux`, préfixe `rsx`)

Programme PTSI de SI, semestre S2 , l. 327-341) : « Identifier les architectures matérielles et fonctionnelles d'un réseau de communication » et « Décoder une trame en vue d'analyser les différents champs et les données échangées ». Commentaire : l'étude porte sur les concepts communs aux protocoles usuels. Le programme cite aussi le « débit de communication » en F3, semestre S4 (l. 1331), pour dimensionner un composant de la chaîne d'information.

| Capacité ou connaissance | § | État | Contenu du cours révisé |
|---|---|---|---|
| Caractéristiques d'un réseau : débit, dimension, robustesse, topologie | §1, §2 | couvert | Définitions des quatre caractéristiques et du déterminisme ; tableau des réseaux courants ; tableau des topologies (liaisons, coupure, panne d'un nœud) ; encadré sur le point unique de défaillance ; exemple chiffré sur une ligne de conditionnement ; figure 1 |
| Supports de l'information | §3 | couvert | Tableau des supports (principe, atouts, limites) ; transmission différentielle avec sa démonstration |
| Caractéristiques d'un canal de transmission | §3 | couvert | Bande passante, atténuation en dB, bruit et RSB, temps de propagation ; \(D = R\log_2V\) et \(R \le 2B\) ; figure interactive 2 (bande passante et bruit) ; exemple chiffré à 3 étapes |
| Émission des bits : série ou parallèle, synchrone ou asynchrone (base du décodage) | §4 | couvert | Sens des échanges ; chronogramme UART (figure 3) décodé pas à pas ; tolérance sur les horloges \(\varepsilon \lt 1/19\) ; erreur classique sur l'ordre des bits |
| Multiplexage temporel et fréquentiel | §5 | couvert | Conditions \(D \ge \sum D_i\), \(D = Nn/T_c\), \(B \ge Nb + (N-1)g\) ; figure 4 ; exemples MIC et canaux Wi-Fi ; méthodes d'accès à un bus et arbitrage CAN |
| Protocole, trame et champs (rôle des champs) | §6 | couvert | Figure 5 (structure générale et trame CAN) ; tableau des champs ; binaire, hexadécimal, complément à deux, résolution ; parité, somme de contrôle, CRC (calcul hors programme) ; trame I²C décodée en entier |
| Adressage physique et logique d'un constituant | §7 | couvert | Définitions ; MAC, bus de terrain, IPv4 ; masque et adresse du réseau (\(N_h = 2^{32-n} - 2\)) ; figure 6 (trame Ethernet et paquet IP) ; trame Ethernet décodée octet par octet ; traversée d'un routeur |
| Débit de communication pour dimensionner (F3, S4, préparé ici) | §8 | couvert | Durée d'une trame, efficacité, débit utile, taux d'occupation ; exemple du bus CAN d'un robot à 4 axes |
| Architectures matérielle et fonctionnelle | §9 (nouveau) | couvert, nouveau § | Coupleur (contrôleur et émetteur-récepteur) ; équipements d'interconnexion ; modes d'échange ; niveaux d'un réseau industriel ; figure 7 ; lecture d'une architecture en 5 étapes ; diagramme de blocs internes |
| Hors programme | fin de cours | regroupé, signalé | Regroupé dans « Pour aller plus loin » : modèle OSI, routage, ARP, DHCP, NAT, calcul d'un CRC, codes correcteurs, Shannon, modulations |

#### Volumes

| Contenu | Avant | Après |
|---|---|---|
| Méthodes | 8 | 10 (8 : canal de transmission ; 9 : multiplexage ; les autres revues) |
| Exercices | 8 | 11, dont un « Concours PT » (navette autonome, 3 parties) |
| Cartes | 30 | 43 (13 ajoutées en fin de paquet ; cartes 36, 38 et 43 corrigées à leur rang) |
| Figures du cours | — | 7, dont la figure 2 interactive (`rsx-bande`) |

#### Simulateur `drawRes` (`chapitres/interactif/reseaux.js`)

Il a 5 modes.

1. **Décoder une trame** : 6 trames d'exemple (radio avec somme modulo 256, requête et réponse Modbus RTU avec CRC-16, I²C, CAN avec CRC-15, Ethernet et IP avec FCS). Champs à l'échelle, cliquables ou survolés. Valeurs en binaire, en hexadécimal ou en décimal, avec les poids \(2^k\). On peut altérer un bit et voir si le contrôle détecte l'erreur.
2. **Liaison série** : chronogramme UART (8N1, 8E1, 7E1, 7O1, 8N2) avec l'échantillonnage du récepteur décalé de \(\varepsilon\). Il montre la tolérance, une erreur de format, une erreur de parité et une erreur non détectée.
3. **Débit** : composition d'un message (UART, Modbus, CAN, Ethernet) et occupation de la période \(T_e\). Une jauge donne \(U\) avec les zones 50 % et 70 %.
4. **Multiplexage temporel** : signaux de trois voies, trame multiplexée, intervalles de service, échantillon codé. Exemple : le MIC.
5. **Multiplexage fréquentiel** : bande du support, canaux, gardes, porteuses et nombre maximal de voies.

### Inventaire programme ↔ chapitre « Machine à courant continu » (`mcc`)

Programme officiel de SI PTSI-PT 2021 (`si.txt`) et programme de physique-chimie PTSI (`ptsi.txt`, partie 1.7.5).
Le chapitre est rangé en 1ʳᵉ année, mais le cœur de son modèle relève de la 2ᵉ année en SI (S4) : les mêmes
équations sont pourtant exigibles dès la 1ʳᵉ année en physique (moteur à entrefer plan).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

#### 1ʳᵉ année : SI (S1, S2) et physique de PTSI

| Capacité exigible (texte du programme, abrégé) | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Identifier et décrire les chaînes fonctionnelles ; fonctions alimenter, moduler, convertir, transmettre, agir | A3, S1 | §1 | 🔶 (texte et exemple, sans figure) | Figure de la chaîne de puissance de la visseuse (fonctions, constituants, grandeurs d'effort et de flux, puissances) |
| Repérer les constituants réalisant les principales fonctions des chaînes fonctionnelles | D1, S1 | §1, exo 03 | ✅ | — |
| Identifier les grandeurs physiques d'effort et de flux | D1, S2 | §1 | ✅ | Formule « puissance = effort × flux » encadrée |
| Identifier la nature des flux traversant la frontière d'étude (énergie) | A2, S2 | §1 | ✅ | — |
| Identifier la structure d'un système asservi (capteur, comparateur, correcteur, perturbation) | A3, S1 | §11 | ❌ (renvoi d'une ligne) | Nouveau §11 : boucle de vitesse d'une MCC (dynamo tachymétrique, correcteur, hacheur, perturbation \(C_r\)) |
| Établir un modèle de connaissance par des fonctions de transfert (forme canonique, gain, ordre, pôles) | B2, S1 | §4, §6 | ✅ | — |
| Modéliser un système par schéma-blocs (élaboration, réduction, chaîne directe et de retour) | B2, S1 | §4, §6, §11 | ✅ | Schéma-blocs de la boucle de vitesse (§11) |
| Modéliser le signal d'entrée (échelon, rampe) | B2, S1 | §6, §8 | ✅ | — |
| Déterminer la réponse temporelle (ordre 1 et 2, échelon) | C2, S1 | §6 | ✅ | Valeurs du §6 recalculées (pic 16,8 A à 3,4 ms ; 37 ms ; 40 ms) |
| Déterminer les performances d'un système asservi (rapidité, précision, écart statique en consigne et en perturbation) | C2, S2 | §11 | ❌ | §11 : écart statique de consigne et de perturbation, constante de temps en boucle fermée ; concours, partie E |
| Établir un modèle de comportement à partir d'une réponse temporelle | B2, S2 | §9 | ✅ | — |
| Choisir les entrées à imposer et les sorties pour identifier un modèle de comportement | D2, S2 | §9 | ✅ | — |
| Vérifier la cohérence du modèle en confrontant résultats analytiques ou numériques et mesures | B3, S2 | §9, exo 07 | ✅ | — |
| Modéliser les convertisseurs statiques : caractéristiques, réversibilité (appliqué à l'alimentation de la MCC) | B2, S2 | §4, §8 | ✅ | Tableau des trois freinages (rhéostatique, récupération, contre-courant) au §4 |
| Physique 1.7.5 : analyser le fonctionnement du moteur à courant continu à entrefer plan en s'appuyant sur la configuration des rails de Laplace | PC | §2 | 🔶 (renvoi seulement) | Tableau de correspondance rails de Laplace ↔ MCC (force, f.é.m., conversion parfaite, constante) |
| Physique 1.7.5 : écrire les équations électrique et mécanique en précisant les conventions de signe | PC | §3 | ✅ | — |
| Physique 1.7.5 : effectuer un bilan énergétique | PC | §5, §6 | ✅ | — |
| Physique 1.7.5 : citer des exemples d'utilisation du moteur à courant continu | PC | §10 | ✅ | — |

#### Vu en avance : 2ᵉ année (S3)

| Capacité exigible | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Caractériser un constituant de la chaîne de puissance : actionneurs (caractéristiques, réversibilité, domaines d'application) | A3, S3 | §4, §8, §10 | 🔶 (pas de comparaison avec les autres actionneurs) | Tableau « la MCC parmi les actionneurs électriques » (§10), renvoi à `machalt` §9 |
| Simplifier un modèle : pôles dominants, réduction de l'ordre | B2, S3 | §6 | ✅ (non signalé comme S3) | Signalé dans le bloc programme |
| Rendement en régime permanent ; inertie et masse équivalentes | C1, S3 | §5, §7 | ✅ | — |
| Puissance active en continu ; ondulation des grandeurs électriques dans les convertisseurs | C1, S3 | §5, §8 | ✅ | — |

#### Vu en avance : 2ᵉ année (S4)

| Capacité exigible | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Modéliser un convertisseur électromécanique : modèle électromécanique de la MCC | B2, S4 | §3, §4, §6 | ✅ | — |
| Bilan des puissances du convertisseur électromécanique en régime permanent | B2, S4 | §5 | ✅ | — |
| Modéliser la commande d'un ensemble modulateur + machine + charge : commande en couple, commande en vitesse | B2, S4 | §8, §11 | ❌ (une note) | §11 : boucle de courant (commande en couple, limitation), boucle de vitesse, renvoi à `correcteurs` §7 |
| Préciser les limites de validité d'un modèle : non-linéarités (saturation) | B3, S4 | §11 | ❌ | §11 : saturation de la tension du hacheur et de la consigne de courant |
| Choisir et dimensionner un composant de la chaîne de puissance : puissance, couple thermique équivalent, rapport de transmission | F2, F3, S4 | §10 | 🔶 (courant permanent seulement) | Couple thermique équivalent sur un cycle (exemple chiffré, renvoi à `energ2a` §9) |

#### Hors programme (signalé sur place)

| Contenu | § | État |
|---|---|---|
| Physique interne des machines (formule de la f.é.m. selon le bobinage, réaction d'induit, commutation), excitations, défluxage | fin de chapitre, exo 06, carte 7 | ✅ signalé « hors programme » |
| Forme matricielle (représentation d'état) | exo 10 | ✅ signalé « hors programme » |

#### Corrections et vérifications

- Exercice « freinage par contre-courant » : la vitesse initiale (100 rad/s) était incompatible avec la tension inversée (± 220 V pour \(K = 1{,}5\)) ; énoncé rendu cohérent (150 V, à vide).
- Toutes les valeurs numériques du cours, des méthodes et des exercices recalculées (simulation RK4 pour les figures du §6 et du §8, programme Python de l'exercice d'Euler exécuté).
- Exercices remis dans l'ordre de difficulté (le fauteuil roulant, ★, passe en 03).
- Cartes : réponses harmonisées avec le cours (\(P_c\), \(C_u\), \(K\)) et formules mal découpées réécrites en `\( … \)` (13 réponses retouchées, questions inchangées).
- Cartes : 46 → 45. Trois cartes retirées (doublons : anciennes 18, 32, 39), une question reformulée (réversibilité, quadrants écrits en toutes lettres), deux ajoutées en fin de paquet (rails de Laplace ↔ MCC, boucle de vitesse et gain de boucle). Migration vérifiée avec le vrai `flashLoadState` : 43 cartes gardent leur progression, seules les 2 nouvelles partent de zéro.
- Méthodes : 10 (méthode 9 complétée par la boucle de vitesse). Exercices : 11 + concours (concours augmenté d'une partie E : asservissement de vitesse, écarts statiques).

#### Simulateur

- Ancien simulateur (dans `index.html`) remplacé par `chapitres/interactif/mcc.js` (même `drawFn` `drawMcc`), en quatre modes : quadrants (point de fonctionnement dans le plan \((C_{em}, \Omega)\)), rendement (bilan de puissance), démarrage (réponse à un échelon, ordre 1 ou 2), boucle de vitesse (cohérent avec le §11). Libellés ≥ 12 px, couleurs du thème, gabarit téléphone.

#### Affichage

- Formules en bloc longues coupées (`aligned`) pour tenir à 360-390 px ; formules en ligne trop longues passées en bloc ; espaces insécables (milliers, nombre-unité) ; libellés de quatre figures déplacés (chevauchements). Aperçu ordinateur et téléphone : aucun problème signalé, captures regardées.
- Fiche `fiches/src/mcc.html` (`data-annee="1"`) : 2 pages.

### Inventaire programme ↔ chapitre `cvs` (Convertisseurs statiques)

Programme officiel PTSI 2021, SI  : compétences de 1ʳᵉ année (S1, S2) qui
concernent le chapitre. Chapitres voisins : `ingsys` (chaîne de puissance complète, flux d'énergie),
`hacheurs` (fonctionnement détaillé des hacheurs), `mcc` (machine à courant continu), et en 2ᵉ année
`triphase` (S3 : ondulation, filtrage, puissances, triphasé, harmoniques) et `machalt`.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce que j'ai fait |
|---|---|---|---|
| A3 (S1) — Identifier et décrire les chaînes fonctionnelles : fonctions alimenter, moduler, convertir, transmettre, agir | §1 | ✅ | Gardé (renvoi à `ingsys`). |
| C3/D1 (S2) — Identifier les grandeurs physiques d'effort et de flux | §2 | ❌ | Ajout en §2 : « Grandeurs d'effort et de flux » (définition, tableau électrique / mécanique / hydraulique, P = effort × flux, lien source de tension ↔ effort imposé, source de courant ↔ flux imposé, exemple chiffré). Carte ajoutée. |
| B2 (S2) — Associer un modèle aux composants : sources parfaites (tension, courant), réversibilité | §2, §3 | ✅ | Gardé. |
| B2 (S2) — Modèles des interrupteurs parfaits ; étude fonctionnelle des interrupteurs à deux ou trois segments | §4, §5 | ✅ | Gardé ; cartes 7 et 8 (diode) réécrites en `\( … \)` (rendu fautif, réponse contradictoire « V_A > V_K » et « V_AK = 0 »). |
| B2 (S2) — Association des interrupteurs : règles d'association des sources parfaites, cellule élémentaire de commutation | §6 | ✅ | Gardé. |
| B2 (S2) — Synthèse des convertisseurs (modulateurs d'énergie) : nature des sources, réversibilité, bidirectionnalité des interrupteurs ; limitée au hacheur, à l'onduleur, au redresseur | §7, §8, §9, §10 | ✅ | Gardé ; renvois vers les nouveaux §12 et §13. |
| B2 (S2) — Étude structurelle des convertisseurs à **deux** cellules de commutation | §7, §8, §9, §10 | ✅ | Gardé. |
| B2 (S2) — Étude structurelle des convertisseurs à **trois** cellules de commutation | §9, §10 (deux paragraphes) | 🔶 | Nouveau **§12 · TROIS CELLULES : PONT PD3 ET ONDULEUR TRIPHASÉ** : synthèse, règle de conduction, séquences de conduction (figure PD3 : tensions, enveloppes, diodes passantes), ⟨u_s⟩ = 3U√2/π ≈ 1,35 U démontrée, contraintes sur les diodes, courant de ligne ; onduleur triphasé : trois bras, 8 états, commande pleine onde (180°), tableau des six séquences, tension composée et sa valeur efficace E√(2/3) (figure) ; harmoniques, tensions simples et MLI triphasée renvoyées à `triphase` (2ᵉ année). Nouvel exercice EXO 11, méthode 7 complétée, cartes ajoutées. |
| B2 (S2) — Caractéristiques des convertisseurs : nature des grandeurs d'entrée-sortie, réversibilité | §1, §2, §3 (dispersé) | 🔶 | Nouveau **§13 · BILAN : CARACTÉRISTIQUES DES CONVERTISSEURS** : tableau récapitulatif (entrée, sortie, cellules, interrupteurs, réglage, quadrants/réversibilité), propriété « la réversibilité se paie en interrupteurs commandés », exemple chiffré du freinage d'un variateur (PD3 non réversible, énergie stockée dans le condensateur du bus). Carte ajoutée. |
| Pertes et rendement en ordres de grandeur (justification du fonctionnement en commutation) | §1, §11 | ✅ | Gardé ; exemple éclair de la méthode 9 complété (pertes de la diode du bras, rendement corrigé 98,8 %). |
| S3 (2ᵉ année) — ondulation et filtrage, puissances réactive et apparente, facteur de puissance, triphasé, harmoniques, dimensionnement | renvois §8, §9, §10, §12 | ✅ (signalé) | Toujours signalé « 2ᵉ année » sur place ; EXO 08 Q4 marquée « 2ᵉ année : filtrage ». |
| Hors programme : gradateur, thyristor, redresseurs commandés, quatre segments, convertisseurs indirects | POUR ALLER PLUS LOIN | ✅ (signalé) | Gardé ; l'exercice « thyristor » (ancien EXO 11) devient la question Q4 « hors programme, pour aller plus loin » du redresseur monoalternance (EXO 04), pour libérer une place à l'exercice trois cellules sans dépasser 12 exercices. |

#### Autres constats et corrections

- Cartes 18 à 20 : notation `f_com` → `f_déc` (celle du cours).
- Carte 26 : `U_moy` → `⟨u⟩` (notation du cours), écrite en `\( … \)`.
- Méthodes : étapes balisées `<span class="step">`, trois « Piège » dispersés regroupés en un encadré final « Pièges classiques » enrichi.
- Exercices : ordre de difficulté rétabli (le redresseur monoalternance ★ passe en EXO 04).
- Simulateur `drawCvs` créé (cellule / hacheur série, onduleur en pont pleine onde ou MLI, redresseur P1 ou PD2) : chronogrammes, composants passants, valeurs moyennes et efficaces comparées aux formules du cours.

### Inventaire programme ↔ chapitre « Les hacheurs » (`hacheurs`, préfixe `hach`)

Programme officiel de SII PTSI-PT (2021), . Le chapitre est rangé en
1ʳᵉ année ; les capacités des semestres S1 et S2 sont exigibles en PTSI, celles de S3 et S4 sont
**vues en avance** (2ᵉ année) et signalées comme telles dans le bloc « AU PROGRAMME · PTSI » et sur place.
Chapitres voisins : « Convertisseurs statiques » (`cvs` : sources, interrupteurs, cellule, synthèse
générale, onduleur, redresseur), « Machine à courant continu » (`mcc` : modèle de la machine, §8 hacheur),
« Régimes alternatifs, redresseurs et onduleurs » (`triphase`, 2ᵉ année : filtrage de sortie, choix des
composants), « Correction des SLCI » (`correcteurs`, 2ᵉ année : boucles imbriquées courant-vitesse).

État : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

#### Capacités exigibles en PTSI (S1, S2)

| Capacité (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| A3 · Identifier et décrire les chaînes fonctionnelles : fonctions alimenter, **moduler**, convertir, transmettre, agir | S1 | §1 | 🔶 (fonction moduler citée, chaîne non représentée) | §1 : nouvelle figure de la chaîne de puissance (batterie → hacheur → MCC → réducteur → roue, consigne α venue de la chaîne d'information), nature des grandeurs à chaque frontière |
| A3 · Associer les fonctions aux constituants | S1 | §1 | 🔶 | même figure : fonction ↔ constituant ↔ grandeurs (tension, courant, couple, vitesse) |
| B2 · Modèles des **interrupteurs parfaits** ; étude fonctionnelle des interrupteurs à deux ou trois segments | S2 | §2, §3 | 🔶 (décrits en mots seulement) | §2 : nouvelle sous-partie « Synthèse : du cycle de fonctionnement aux composants » (points de fonctionnement de K1 et K2 dans leur plan \((v_K, i_K)\), commutations commandées ou spontanées, figure des caractéristiques) ; §3 : figure des caractéristiques à trois segments (transistor + diode antiparallèle) |
| B2 · **Association des interrupteurs** (cellule élémentaire de commutation) ; règles d'association des sources parfaites | S2 | §2, §3, §4 | ✅ | texte relu ; la règle « source de tension → source de courant » est rappelée dans la synthèse du §2 |
| B2 · **Synthèse des convertisseurs**, limitée au continu-continu ici (hacheur) ; réversibilité des sources, bidirectionnalité des interrupteurs | S2 | §2 à §4 (démarche générale : `cvs` §7) | 🔶 (renvoi seulement) | synthèse du hacheur série déroulée au §2 (tableau interrupteur / état / courant / tension / segments / composant), Méthode 10 « Faire la synthèse d'un hacheur », exercice 10 (vélo) |
| B2 · Caractéristiques des convertisseurs : **nature des grandeurs d'entrée-sortie** | S2 | §1, §2 | ✅ | phrase explicite au §1 (continu fixe → créneau de valeur moyenne réglable ; source de tension → source de courant) |
| B2 · Caractéristiques des convertisseurs : **réversibilité** ; quadrants | S2 | §3, §4, §7 | ✅ | inchangé (vérifié) |
| Étude structurelle à deux ou trois cellules de commutation | S2 | §4 (pont en H : deux cellules) | ✅ | inchangé ; trois cellules = onduleur triphasé (2ᵉ année) |
| B2 · Établir un modèle de connaissance par fonctions de transfert (modèle moyen du hacheur = gain) | S1 | §6 | ✅ | inchangé ; ex. 05 (ancien 09) |
| Rendement, pertes, justification du fonctionnement en commutation | S2 (avec `cvs` §11) | §1, §8 | ✅ | inchangé (calculs revérifiés) |

#### Vu en avance (2ᵉ année)

| Capacité (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| C2 · Ondulation des grandeurs électriques en régime permanent dans les convertisseurs | S3 | §5 | ✅ (signalé « vu en avance ») | inchangé, signalé dans le bloc programme |
| C2 · **Composants de filtrage** | S3 | §5 | 🔶 (inductance de lissage seule) | §5 : nouvelle sous-partie « Composants de filtrage » : inductance de lissage côté charge, **condensateur d'entrée** côté source (courant \(i_e\) découpé, \(\Delta v_C \approx \alpha(1-\alpha)\langle i\rangle/(Cf)\)) ; filtre LC de sortie renvoyé à `triphase` §8 |
| A3 · Caractériser un constituant de la chaîne de puissance : association préactionneur-actionneur (caractéristiques, réversibilité, domaines d'application) | S3 | §7 | ✅ | signalé « vu en avance » |
| B2 · Modèle électromécanique de la MCC ; bilan des puissances | S4 | §7, §8 (modèle : `mcc`) | ✅ | signalé « vu en avance » |
| B2 · Modéliser la commande d'un ensemble modulateur + machine + charge : commande en couple, en vitesse | S4 | §6, §7 | 🔶 | §6 : encadré « vu en avance » sur la boucle de courant (couple) et la boucle de vitesse, renvoi à `correcteurs` §7 et `mcc` §8 |
| F2 · Choisir les composants de la chaîne de puissance (modulateur de puissance) ; F3 · dimensionner (puissance) | S4 | §4 (structure), §8, §9 | ❌ (contraintes des interrupteurs absentes) | **§9 nouveau** « Contraintes sur les interrupteurs » : tensions bloquées, courants maximal, moyen et efficace, calibres, chronogrammes \(v_T\), \(v_D\) ; Méthode 10 (étape dimensionnement), exercice 10 ; démarche complète renvoyée à `triphase` §9 |
| C2 · Puissance active (continu) | S3 | §8 | ✅ | inchangé |

#### Hors programme (signalé sur place, fin de chapitre)

| Notion | Où | État |
|---|---|---|
| Hacheur parallèle (élévateur) utilisé seul | « Pour aller plus loin », exercice 11 (ancien 06) | ✅ signalé |
| Conduction discontinue | §2, §5 (encadrés), simulateur | ✅ signalé |
| Filtre LC de sortie (alimentation à découpage) | « Pour aller plus loin » | précisé : vu en 2ᵉ année (`triphase` §8), plus « hors programme » |
| Commutation douce, redressement synchrone | « Pour aller plus loin », §8 | ✅ culture |

#### Méthodes, exercices, cartes, simulateur (état final)

- Méthodes : 9 → 10 (Méthode 10 « Faire la synthèse d'un hacheur et dimensionner ses interrupteurs »,
  avec exemple éclair 24 V) ; deux pièges ajoutés (α ne fixe pas le courant moyen ; calibres sur le seul
  régime nominal, moyenne / efficace).
- Exercices : 11 → 12, en ordre de difficulté croissante (01 à 09, 10 ★★★, 11 hors programme, puis
  Concours PT) ; nouvel exercice 10 « Variateur d'un vélo à assistance électrique : de la synthèse au choix
  des composants » (Q1 synthèse, Q2 bilan, Q3 ondulation, Q4-Q5 calibres et condensateur d'entrée vus en
  avance, Q6 récupération) ; tous les corrigés recalculés (une seule erreur : 2 860 → 2 865 tr/min) ;
  tableaux des exercices et du cours resserrés pour tenir à 390 px.
- Cartes : 38 → 45. Notations harmonisées sur le cours (\(E\), \(u\), \(i\), \(E_m\), \(T_1\)…\(T_4\)) ;
  carte 10 corrigée (le rapport cyclique ne fixe pas le courant moyen en régime permanent) ; cartes 18 à 21
  réécrites en \( … \) (« T1 », « 0(Q1) » mal rendus) ; 7 cartes ajoutées à la fin (fonction moduler,
  synthèse, trois segments, condensateur d'entrée, contraintes, moyenne ou efficace, ondulation bipolaire).
  Migration de l'état vérifiée par simulation de `flashLoadState` : les 38 cartes existantes gardent leur
  progression, les 7 nouvelles partent de zéro.
- Cours : §1 chaîne de puissance (schéma), §2 synthèse de la cellule (tableau, plans des interrupteurs),
  §3 caractéristique trois segments, §5 composants de filtrage (condensateur d'entrée), §6 commande en
  couple et en vitesse, §9 nouveau (contraintes, calibres, chronogrammes) ; figures recadrées pour le
  téléphone (plus aucune figure ni tableau qui défile à 390 px).
- Simulateur : refait dans `chapitres/interactif/hacheurs.js` (même `drawFn` `drawHach`) : quatre
  structures (série, réversible en courant, pont bipolaire, pont séquentiel), régime périodique calculé
  exactement (conduction discontinue du hacheur série comprise), bande des composants passants, plan
  \((u, i)\) avec droite de charge ; l'ancien (série sur R-L, Euler, échelle dilatée) est retiré
  d'`index.html`.
- Fiche : `fiches/src/hacheurs.html`, `data-annee="1"`, 2 pages.

## Lot SI-2 : automatique (2026-12-09)

### Inventaire programme ↔ chapitre `slci` (SLCI : modélisation et transformée de Laplace)

Programme officiel de SI PTSI-PT 2021, lignes S1 et S2 qui concernent la modélisation des SLCI (compétences B2, B3,
C2, D1), avec les capacités S3-S4 qui touchent au chapitre (signalées). Base : commit 7a4c5a5 (bloc « AU PROGRAMME »,
§1 à §8, 10 méthodes, 12 exercices, 52 cartes, simulateur `drawSlci` dans `index.html`). Les capacités traitées dans
un chapitre voisin y sont renvoyées.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **B2** Établir un modèle de connaissance par des fonctions de transfert · SLCI, **causalité** | S1 | §1 | ✅ | Encadré « hypothèses d'un modèle SLCI » ajouté au §6 (ce que chaque hypothèse permet, comment la vérifier). |
| **B2** · modélisation par **équations différentielles** | S1 | §1, §6 | ✅ | — |
| **B2** · **transformées de Laplace** (énoncés, propriétés strictement nécessaires ; valeur initiale, finale, retard sans démonstration) | S1 | §2 | ✅ | — |
| **B2** · **fonction de transfert**, **forme canonique**, **gain, ordre, classe, pôles et zéros** | S1 | §3 | ✅ | — |
| **B2** Modéliser le signal d'entrée · impulsion, échelon, rampe | S1 | §2 | ✅ | — |
| **B2** Modéliser le signal d'entrée · **signaux périodiques** | S1 | §2 (une phrase), §7 | 🔶 | Nouvelle sous-partie du §2 « Les signaux périodiques » : sinusoïde (amplitude, pulsation, phase, transformée), signal périodique = valeur moyenne + fondamental + harmoniques, créneau (coefficients \(2E_0/(k\pi)\)), figure du créneau et de son fondamental ; exemple du §7 « créneau périodique à travers un premier ordre » (superposition : la moyenne passe, le fondamental est atténué) ; méthode 8 étendue ; nouvel exercice 08 (chauffage par tout ou rien) ; carte. |
| **B2** Établir un modèle de comportement · premier, deuxième ordre, dérivateur, intégrateur, gain et retard ; allures des réponses | S2 | §5 | ✅ | Paramètres caractéristiques et identification : renvoi `sys1`, `sys2`, `bode`. |
| **B2** Modéliser par schéma-blocs | S1 | renvoi | ✅ (`schblocs`) | — |
| **B2** Associer un modèle aux composants des chaînes fonctionnelles · paramètres d'un modèle, grandeurs flux et effort | **S3** | §6 | 🔶 (colonne « Exemples » du §5 seulement) | Nouvelle sous-partie du §6 « Le modèle de chaque constituant » : tableau capteur, variateur, réducteur, poulies-courroie, pignon-crémaillère, vis-écrou, vitesse → position \(1/p\), moteur à courant continu (renvoi `mcc`), charge inertielle, réservoir, enceinte, convoyeur ; exemple d'un tapis roulant ; renvoi `schblocs` §5 pour la boucle ; carte. |
| **B3** Vérifier la cohérence d'un modèle (confrontation calcul, simulation, mesure) | S2 | §8 | ✅ | Renvois `sys1` §8, `sys2` §8. |
| **C2** Déterminer la réponse temporelle · expressions (ordre 1 et 2, échelon), allures (impulsion, échelon, rampe, sinus en régime permanent) ; résolution des équations différentielles et Laplace inverse **hors programme** | S1 | §4 (pour aller plus loin), §5, §7 ; `sys1`, `sys2` | ✅ | Décomposition en éléments simples gardée, signalée hors programme ; les deux exercices de décomposition réunis en un seul (exercice 09). |
| **C2** Déterminer les performances · position des pôles dans le plan complexe ; théorème de la valeur finale | S2 | §4, §7 | ✅ | Simulateur refait : mode « Pôles et réponse indicielle » (plan complexe ↔ allure, instable, oscillation entretenue) et mode « Lire S(p) » (valeurs initiale et finale, pente à l'origine). Suite : `stabilite`, `precision`. |
| **C2** Déterminer la réponse fréquentielle (régime sinusoïdal permanent) | S2 | §7 | ✅ | Suite : `bode`. |
| **D1** Identifier les grandeurs physiques d'effort et de flux | S2 | §6 | ✅ | — |
| Simulation numérique (Euler, lien avec l'informatique) | S1 | §8 | ✅ | Mode « Méthode d'Euler » du simulateur (pas, stabilité numérique \(|1 + h\lambda|\)). |
| Linéarisation autour d'un point de fonctionnement | **S3** | §1, méthode 5, exercice 10 | ✅ signalé hors programme | — |
| Non-linéarités (saturation, seuil, hystérésis) comme limites de validité, retard pur | **S4** | §1 | ✅ signalé hors programme | — |
| Pôles dominants et réduction de l'ordre | **S3** | §4 | ✅ signalé hors programme | — |

###### Corrections et retouches

- Exercices remis en ordre de difficulté croissante ; exercices « décomposition en éléments simples » (pôles réels,
  pôles complexes) réunis en un seul exercice hors programme à deux parties ; nouvel exercice 08 (entrée périodique).
- Cartes : réponses mêlant texte et formules (rendu irrégulier : « δ(t) = 1 », « ε∞ », « M_φ », « ω_π », « K_p »)
  réécrites entièrement en \( … \), même rang ; carte 17 corrigée (la stabilité d'un SLCI porte sur les pôles de **sa**
  fonction de transfert ; la FTBF n'intervient que pour un système asservi).
- Trois formules ou tableaux qui défilaient sur ordinateur (§5, §6, méthodes) remis en forme.
- Au téléphone : 29 formules longues coupées (`aligned`, formules en ligne scindées au signe =) ; restent à défiler
  les deux grands tableaux (§5, §6), une figure et la forme canonique du §3.

### Inventaire programme ↔ chapitre `schblocs` (préfixe `sb`)

Programme SI PTSI-PT (2021) ; « état » = avant la régénération (base `7a4c5a5`).

| Capacité (programme) | Savoirs associés | § | État avant | Ce qui a été fait |
|---|---|---|---|---|
| A3 · Identifier et décrire les chaînes fonctionnelles du système (S1) | acquérir, traiter, communiquer ; alimenter, moduler, convertir, transmettre, agir | §5 | traité (exemple de l'axe de robot) | encadré « schéma-blocs organique » ajouté ; cartes 10 et 11 (question 10 reformulée) |
| A3 · Identifier et décrire les liens entre les chaînes fonctionnelles (S1) | systèmes asservis et séquentiels | §6, §7 | traité | inchangé (thermostat, exercice four à thermostat) |
| A3 · Identifier la structure d'un système asservi (S1) | grandeurs d'entrée et de sortie | §1 | partiel (entrées non nommées comme telles) | encadré §1 : grandeurs d'entrée (consigne, perturbations) et de sortie |
| idem | capteur, chaîne directe, chaîne de retour, commande, comparateur, consigne, correcteur, perturbation | §1, §4 | traité | notice §4 « boucle ouverte a deux sens » (commande en BO ≠ FTBO, qui comprend le capteur) |
| idem | poursuite et régulation | §1 | traité | carte 27 : « poursuite » dans la réponse |
| B2 · Modéliser un système par schéma-blocs (S1) | schéma-blocs organique d'un système | §5 | traité (figure de l'axe) | définition explicite, distinction avec le schéma tiré des équations |
| idem | élaboration de schéma-blocs | §2 | traité | équations du MCC mises en `aligned` ; phrase sur l'orientation, la causalité et les sommateurs à plus de deux entrées |
| idem | manipulation et réduction de schéma-blocs | §3 | traité, sans permutation de sommateurs ni figure des équivalences | permutation et fusion de sommateurs, glissement d'un prélèvement, interdiction de traverser un sommateur ; figure SVG des équivalences ; **schéma interactif « réduction pas à pas »** (4 étapes, `chapitres/interactif/schblocs.js`) ; méthode 2 complétée ; carte 44 |
| idem | fonctions de transfert de la chaîne directe et de la chaîne de retour ; boucle ouverte et boucle fermée | §4, **§9** | traité pour un retour unitaire ou de gain constant ; retour dynamique absent | nouveau §9 : retour quelconque ramené à un retour unitaire, \(H_{BF} = (K_a/B)\,H_{BO}/(1+H_{BO})\), exemple chiffré du bain et de sa sonde lente (calculs scipy), chronogramme ; méthode 5 complétée ; exercice 03 Q5 (capteur lent) ; cartes 43 et 45 |
| B2 · Linéarisation d'un modèle (S3) | — | renvoi | renvoyé à `slci` | renvoi conservé dans le bloc programme |
| C1 · Théorème de superposition | consigne + perturbation | §4 | traité | phrase du bloc programme renvoyant au §4 |
| C2 · Précision, effet d'une perturbation | — | §4, renvoi | traité (effet statique) et renvoyé à `precision` | renvoi `precision` §6 pour le retour non unitaire (notice du §9) |
| Stabilité | — | renvoi | renvoyé à `stabilite` | renvoi depuis l'exemple du §9 (gain doublé) |
| Hors programme | règle de Mason ; équation d'état | bloc programme ; carte 23 | signalés | inchangés |

#### Contenus du chapitre (avant → après)

- Cours : §1 à §8 gardés (numéros et titres inchangés : la vidéo `video/slci/ch2` suit §1 à §4) + §9 nouveau.
- Méthodes : 10 → 10 (méthodes 2 et 5 enrichies, pièges complétés).
- Exercices : 11 + concours → 11 + concours, remis en difficulté croissante et renumérotés ; Q5 ajoutée à « Retour non unitaire » (EXO 03).
- Cartes : 42 → 45 (7 retouches sur place d'une seule face, 3 ajouts en fin de paquet).
- Simulateur : aucun (non prévu) ; un schéma interactif dans le cours.

### Inventaire programme ↔ chapitre « Systèmes du 1er ordre » (`sys1`, préfixe `s1`)

Programme officiel de SI PTSI-PT 2021 (`si.txt` : B2 l. 485-530, B3 l. 760-780, C1 l. 785-800, C2 l. 855-910,
D2/D3 l. 1075-1130). Chapitre du lot SI-2 (automatique), révisé le 2026-12-09 sur la base `7a4c5a5`.
Chapitres voisins (renvois, pas de doublon) : `slci` (Laplace, théorèmes), `bode` (tracé général),
`precision` (performances d'un asservissement), `stabilite`, `schblocs`, `sys2`.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

###### 1ʳᵉ année : SI (S1, S2)

| Capacité exigible (texte du programme, abrégé) | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Établir un modèle de connaissance par des fonctions de transfert : forme canonique, gain, ordre, classe, pôles | B2, S1 | §1 | 🔶 (ordre et classe non dits) | §1 : « ordre 1, classe 0, sans zéro », pôle \(-1/\tau\) réel négatif ⇒ stable |
| Modéliser le signal d'entrée (échelon, rampe, impulsion, sinusoïde) | B2, S1 | §2, §3, §4 | ✅ | — |
| Déterminer la réponse temporelle (échelon : expression ; impulsion, rampe : allures) — résolution d'EDO et transformées inverses non exigibles | C2, S1 | §2, §3 | ✅ | §2 : valeur finale et pente à l'origine par les théorèmes de la valeur finale et initiale (sans revenir au temps) ; méthode 2 et carte 45 |
| Déterminer la réponse fréquentielle (Bode réel et asymptotique du premier ordre) | C2, S2 | §4 | ✅ | Renvoi au chapitre `bode` (tracé général), pas de doublon |
| Établir un modèle de comportement à partir d'une réponse temporelle ou fréquentielle | B2, S2 | §5, §7 | 🔶 (dérivateur absent ; identification sur Bode des modèles voisins absente) | §7 : dérivateur pur et filtré \(\dfrac{K\tau p}{1+\tau p}\) (tableau, exemple u_R d'un RC) ; nouveau h3 « Reconnaître un modèle sur un diagramme de Bode » (signatures gain/phase de 7 modèles ; phase d'un premier ordre retardé, exemple chiffré) ; méthode 8 élargie ; exercice 03 Q4 (dérivateur filtré) |
| Choisir les entrées à imposer, les sorties et les réglages de l'essai | D2, S2 | §5 | ✅ | Bloc « Programme officiel » complété (réglages de l'essai) |
| Vérifier la cohérence du modèle (résultats analytiques ou numériques ↔ expérimentaux) | B3, S2 | §8 | ✅ | Programme Euler du §8 réexécuté (valeurs inchangées) ; mode « Identifier » du simulateur (écart quadratique chiffré) |
| Critères de performances : temps de réponse à 5 %, temps de montée, bande passante | C1, S2 | §2, §4 | ✅ | — |
| Retard de traînage (terme du programme) et écart de traînage | C1, S2 | §3 | 🔶 (terme non nommé) | §3 : « retard de traînage τ » (décalage horizontal) et « écart de traînage aτ » (vertical) nommés ; écart par la valeur finale \(\varepsilon(p) = \dfrac{a\tau}{p(1+\tau p)}\) ; exercice 02 Q4 (rampe, K ≠ 1) |
| Écart statique d'un premier ordre bouclé ; théorème de la valeur finale | C2, S2 | §6 | 🔶 (TVF non utilisé) | §6 : écart statique retrouvé par la valeur finale dans la démonstration ; renvoi `precision` pour le cas général |
| Stabilité (position des pôles) | C2, S2 | §1 | ✅ | Renvoi `stabilite` |

###### Vu en avance : 2ᵉ année (S3, S4), signalé sur place

| Notion | Réf. | Où | Ce qui a été fait |
|---|---|---|---|
| Linéarisation autour d'un point de fonctionnement (réservoir) | B2, S3 | Pour aller plus loin, carte 44 | Gardé, signalé « Hors programme en PTSI (vu en 2ᵉ année) » |
| Filtres numériques passe-bas du premier ordre | S3 | Pour aller plus loin (nouveau h3) | \(y_{k+1} = y_k + \dfrac{h}{\tau_f}(x_k - y_k)\) = Euler sur \(\tau_f y' + y = x\) ; exemple : \(\tau_f = 20\) s retarde les 63 % de l'étuve d'environ 21 s |
| Non-linéarités (saturation), limites de validité d'un modèle | S4 | §6 (remarque), §8, simulateur | Saturation de la commande montrée dans le simulateur (mode « Boucle fermée »), dite non linéaire et vue en 2ᵉ année |

###### Méthodes, exercices, cartes, simulateur, fiche (état final)

- Méthodes : 10 (2 enrichie : valeur finale et pente par les théorèmes ; 8 élargie : dérivateur, lecture d'un Bode, exemple éclair).
- Exercices : 12 dont le Concours PT, remis en difficulté croissante (01-02 ★, 03-10 ★★, 11 ★★★, Concours) ; ajouts : 03 Q4 (tension aux bornes de R : dérivateur filtré, passe-haut), 02 Q4 (rampe avec K = 2 : l'écart diverge) ; ancien 06 passé de ★★★ à ★★☆. Toutes les valeurs recalculées (Python), programme Euler et Python du Concours exécutés.
- Cartes : 44 → 45 (carte 45 : valeur finale et pente à l'origine sans revenir au temps). Retouches au même rang (réponses de 14 cartes, questions de 2, question et réponse de 3 cartes entourées de voisines reconnues) : formules en `\( … \)`, unités, « 99 % à 5τ » exact (99,3 %), capacité thermique massique, gain K avec unité ; aucune carte remise à zéro attendue.
- Simulateur : refait dans `chapitres/interactif/sys1.js` (`window.drawSys1`), l'ancienne IIFE d'`index.html` retirée (badge de classe `.pseudo` du 2ᵉ ordre, couleurs `withA` en hexadécimal, `dpr` lu une fois, une seule entrée). Six cas : échelon (équilibre de départ, retard pur, tangente, 63 %, 10-90 %, bande ± 5 %, piège « 63 % de la valeur finale »), rampe (retard et écart de traînage, K ≠ 1, graphe de l'écart), impulsion (impulsion réelle de durée t₁ comparée à A·h(t)), sinusoïde (depuis le repos, Sₘ, Δt, point courant sur le Bode gain et phase), boucle fermée (correcteur proportionnel, saturation de la commande, comparaison au modèle linéaire et à la commande sans retour, commande u(t)), identifier (4 relevés bruités à graine fixe : étuve du §5, moteur du §5, sonde du §3, échangeur retardé ; curseurs K, τ, T ; lecture guidée ; écart modèle − relevé en % de la variation, verdict). Hauteur de toile 480 px (`#s1-canvas`, ligne séparée de `#int-canvas`).
- Fiche : `fiches/src/sys1.html` (`data-annee="1"`), 2 pages.

### Inventaire — « Systèmes du 2e ordre » (sys2, préfixe s2), lot SI-2

Programme PTSI de sciences industrielles (compétences B2, B3, C1, C2, D2 ; semestres S1 et S2),
confronté ligne à ligne au chapitre de la base 7a4c5a5.
État avant régénération : ✅ traité correctement · 🔶 traité en partie · ❌ absent · ⚠️ erreur ou défaut.

| Capacité (programme) | § | État | Fait |
|---|---|---|---|
| Modèle de connaissance par fonction de transfert : forme canonique, K, ω₀, ξ (B2, S1) | §1 | ✅ | Formule coupée en deux lignes (téléphone) ; rien d'autre. |
| Pôles dans le plan complexe selon ξ, module ω₀, cos α = ξ (B2, S1 ; C1, S2) | §1 | ✅ | Libellés « ξ = 0,2 » et « ξ = 0,7 » de la figure déplacés (ils chevauchaient l'axe et un trait). |
| Régime apériodique : deux constantes de temps τ₁, τ₂ (B2, S1) | §1 | 🔶 | Formules de τ₁, τ₂ et H = K/((1 + τ₁p)(1 + τ₂p)) mises dans un encadré `.formula` (trois lignes), exemple chiffré. |
| Stabilité : définition, position des pôles, ξ > 0 ; règle des signes des coefficients (C1, S2) | §1 | 🔶 | Encadré « Stabilité » ajouté (définition EB/SB, pôles à partie réelle négative, a₂, a₁, a₀ de même signe, ξ = 0 limite) + exemple « stable ou non ? » en 3 cas. |
| Réponse indicielle selon ξ : pseudo-périodique, critique, apériodique (C2, S1) | §2 | ✅ | Formules coupées en `aligned` ; étiquettes de la figure des réponses réduites. |
| Dépassements D₁, D_k, instants des extremums, pseudo-période (C1, C2, S2) | §2 | ✅ | Démonstration repliable : formules coupées (téléphone). |
| Temps de réponse à 5 % (abaque), temps de montée (C1, S2) | §2 | ✅ | Notation de l'abaque et de la figure des grandeurs harmonisée en \(t_{r5\%}\) (était « t₅% ») ; tables vérifiées numériquement. |
| Réponse fréquentielle : Bode réel et asymptotique, résonance ω_r, Q_r, bande passante ω_BP (C2, S2) | §3 | ✅ | Gain et phase sur deux lignes ; unités « dB » attachées aux valeurs. Le tracé général reste dans `bode` (pas de doublon). |
| Identification sur une réponse indicielle (B2, S2) | §4, M3, exo 07 | ✅ | — |
| Identification sur un relevé fréquentiel (B2, S2) | §4, M4, exo 02 | 🔶 | §4 : encadré « Sur un relevé fréquentiel » (formule ξ² = (1 − √(1 − 1/Q_r²))/2), figure d'un relevé mesuré + modèle, exemple chiffré complet (actionneur : K = 2, ω₀ = 9 rad/s, ξ = 0,26, contrôles). Méthode 4 enrichie (sens inverse + exemple). |
| Choisir les entrées à imposer et les sorties à mesurer (D2, S2) | §4 | ✅ | Essai fréquentiel décrit (faible amplitude, régime permanent, pulsations en échelle log resserrées au pic). |
| Réponses à une impulsion, une rampe (traînage 2ξ/ω₀), une sinusoïde (C2, S1) | §6, M8, exo 09 | ✅ | Démonstration du traînage coupée (téléphone). |
| Traduction d'un cahier des charges en ξ, ω₀ ; réglage d'un gain (C1, C2, S2) | §5, §7, M5, M7, exos 04, 10, 12 (Concours PT) | ✅ | — |
| Validation : simulation par la méthode d'Euler, confrontation à l'expérience (B3, S2) | §8, M10, carte 41 | ✅ | — |
| Pôles dominants, réduction de l'ordre | §5, fin | ✅ (2ᵉ année, S3) | Laissé signalé « 2ᵉ année » ; détail dans `correcteurs`. |

#### Autres constats

- ⚠️ Exo 02 « Identification sur une réponse indicielle » doublait l'exo 07 (même D₁ = 30 %, même ξ = 0,358) :
  remplacé par « Identification sur un relevé fréquentiel » (servovalve + vérin, tableau de 10 pulsations, Q1-Q5,
  chaque valeur recalculée).
- ⚠️ Carte « Temps de réponse réduit minimal d'un deuxième ordre ? » (26ᵉ) : doublon exact de la carte 14 → retirée.
- ⚠️ Méthode 4 renvoyait au §3 pour les cassures ω₀(ξ ± √(ξ² − 1)) : elles sont au §1 (corrigé).
- ⚠️ Cartes en Unicode mal rendues par MathJax : « ωp », « Tp », « ωr » lus comme des produits (cartes 5, 6, 9, 17),
  « −40dB/décade » en italique mathématique (7), « 1ers » en formule (24) : réécrites en `\( … \)` (états conservés,
  migration simulée 45/45).
- Simulateur : l'ancien (dans `index.html`) n'avait ni graduation du temps, ni Tp/t_m, et son encart des pôles
  masquait la courbe → refondu dans `chapitres/interactif/sys2.js` (5 modes).
- Tous les résultats numériques du cours, des méthodes et des exercices ont été recalculés (scripts `calc/`).

### Inventaire programme ↔ chapitre `bode` (Réponse fréquentielle et diagrammes de Bode)

Programme officiel PTSI-PT 2021, sciences industrielles, lignes S1 et S2 qui concernent la réponse
fréquentielle ; les capacités traitées ailleurs sont renvoyées (pas de doublon). Base : commit 7a4c5a5
(9 § + « Pour aller plus loin », 10 méthodes, 11 exercices dont 1 « Concours PT », 32 cartes, pas de simulateur).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **B2** Modéliser le signal d'entrée · signaux canoniques : impulsion, échelon, rampe, **signaux périodiques** | S1 | §1, §10 | 🔶 (sinusoïde seule ; signal périodique quelconque absent) | **Nouveau §10** « Entrées périodiques : superposer les sinusoïdes » : linéarité, composante continue autour du point de fonctionnement, harmoniques (décomposition fournie, renvoi au chapitre de physique « Filtrage linéaire »), ondulation de vitesse d'un moteur sous hacheur, non-linéarité = fréquences nouvelles ; méthode, exercice, cartes. |
| **C2** Déterminer la réponse temporelle · allures des solutions d'ordre 1 et 2 pour une entrée **sinus (en régime permanent)** | S1 | §1 (+ `sys2` §6) | ✅ | §1 : cas d'une FTBO de classe 1 (réponse de \(K/p\) à une sinusoïde : sinusoïde du Bode + constante) ; renvoi au 2ᵉ ordre ; mode « Réponse à une sinusoïde » du simulateur (transitoire exact puis régime permanent). |
| **C2** Déterminer la réponse fréquentielle · **allures des diagrammes réel et asymptotique de Bode** | S2 | §2 à §7 | ✅ | §2 : gain négatif ; §3 : esquisse à main levée de la phase réelle d'un 1ᵉʳ ordre (droite de 0,1/τ à 10/τ, écart ≤ 5,7°) ; erreur de phase corrigée (exemple 2) ; simulateur (Bode réel et asymptotique, briques séparées, lecture au curseur). |
| **C2 ⇆ I** Réponse fréquentielle calculée par un programme | S2 | §4 | ✅ | Code Python revérifié (sorties exactes). |
| **B2** Établir un modèle de comportement à partir d'une réponse temporelle **ou fréquentielle** · 1ᵉʳ ordre, 2ᵉ ordre, dérivateur, intégrateur, gain, retard ; paramètres caractéristiques ; allures des réponses indicielle et fréquentielle ; diagramme de Bode | S2 | §2, §5, §6, §7, §11 | 🔶 (lecture fréquentielle traitée ; lien entre réponse indicielle et réponse fréquentielle jamais fait) | **Nouveau §11** « Temps et fréquence : deux lectures d'un même modèle » : tableau modèle ↔ réponse indicielle ↔ Bode, correspondances (palier, classe, pente finale et départ de la réponse indicielle, résonance et dépassement, bande passante et temps de réponse, retard), exemple ; méthode ; exercice ; mode « Identifier un relevé » du simulateur. |
| **C2** Rapidité : **bande passante** | S2 | §5, §8 | ✅ | Formule du 2ᵉ ordre : renvoi à `sys2` §3 ; lien bande passante ↔ temps de réponse au §11. |
| **C1** Proposer une démarche d'évaluation des performances (rapidité, bande passante) | S2 | §8 (+ `precision` §4) | ✅ | — |
| **D2** Choisir les entrées à imposer et les sorties pour identifier un modèle de comportement ; choisir les réglages en fonction de l'objectif | S2 | §9 | ✅ | — |
| **D3** Identifier les erreurs de mesure (résolution, échantillonnage…) | S2 | §9 | ❌ (pour un relevé fréquentiel) | Complément au §9 « Précision d'un relevé » : erreur de phase \(360°\,f\,\delta t\), \(360°/N\) avec \(N\) points par période, exemple chiffré ; carte. Le reste des erreurs de mesure est dans `capteurs`. |
| **B3** Vérifier la cohérence d'un modèle en confrontant résultats analytiques et expérimentaux | S2 | §9 | ✅ | Exercice 8 : écarts de phase corrigés. |
| Marges de stabilité lues sur le Bode | S2 | renvoi | ✅ (`stabilite` §4) | — |
| Correcteur à avance de phase ; lieux de Black-Nichols et de Nyquist | S4 / hors programme | Pour aller plus loin | ✅ signalés hors programme | — |

###### Corrections et retouches

- §3, exemple 2 : phase en 10 rad/s \(-111{,}5°\) (écrite \(-112°\)), marge de phase 68,5° ; libellé de la figure corrigé.
- Exercice 5 : légende de la figure (\(\omega_{c0} \approx 30{,}2\)) alignée sur le texte (30,1 rad/s).
- Exercice 8, Q3 : écart de phase à 1 Hz 3,4° (et non 3,5°) ; retards trouvés aux quatre points entre 9,6 et 10,1 ms.
- Affichage au téléphone : formules longues (§1 intégrateur, §3 exemple 2, §4 module, §6, §7, §9, §10) coupées sur deux lignes (`aligned`).

###### Bilan

- Méthodes : 10 → 10 (étiquettes d'étapes partout ; méthodes 1, 5, 8, 9 enrichies : sortie en régime permanent, segment oblique, lien avec la réponse indicielle, précision d'un relevé ; pièges complétés).
- Exercices : 11 → 12 (nouvel exercice 11 « L'inertie thermique d'un bâtiment », Concours PT toujours en dernier).
- Cartes : 32 → 42 (ajoutées en fin de paquet, aucune déplacée ni retouchée).
- Simulateur : nouveau `drawBode` (`chapitres/interactif/bode.js`) : trois modes (Bode réel et asymptotique avec lecture au curseur ; réponse à une sinusoïde depuis le repos, amplitude et phase lues sur la courbe ; identification d'un relevé bruité).
- Fiche : `fiches/src/bode.html`, `data-annee="1"`, 3 pages (la dernière remplie).

### Inventaire programme ↔ chapitre `stabilite` (Stabilité des systèmes asservis)

Programme officiel PTSI-PT 2021, sciences industrielles de l'ingénieur, lignes S1 et S2 qui concernent la
stabilité d'un système asservi. Les capacités traitées ailleurs sont renvoyées (pas de doublon).
Base : commit 7a4c5a5 (8 § + « Pour aller plus loin », 9 méthodes, 11 exercices dont un Concours PT,
41 cartes, pas de simulateur).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **C2** Déterminer les performances d'un système asservi · stabilité : **définition** | S2 | §1 | 🔶 (cas d'un pôle nul de la FTBF et indépendance vis-à-vis de l'entrée non dits) | §1 complété : pôle simple en 0 de la FTBF (limite de stabilité : la réponse à un échelon est une rampe), la stabilité est une propriété de la boucle (consigne et perturbation : même dénominateur \(1 + H_{BO}\)), exemple chiffré ; cartes 42, 43. |
| **C2** Stabilité : **position des pôles dans le plan complexe** | S2 | §1, §2, §6 | ✅ | Valeurs revérifiées (pôles, gains limites) ; simulateur (plan complexe, trajet des pôles au passage du gain limite). |
| **C2** Stabilité : **amortissement** (lien pôles, amortissement, dépassement ; marge de phase et amortissement) | S2 | §4, §6 | ✅ | Tableau \(M_\varphi \leftrightarrow \xi \leftrightarrow D_1\) revérifié ; simulateur (ξ des pôles dominants, dépassement mesuré, règle \(\xi \approx M_\varphi/100\) confrontée). |
| **C2** Stabilité : **marges de stabilité** (lecture sur le Bode de la FTBO, critère du revers, influence du gain et d'un retard) | S2 | §3, §4, §5, §7, §8 | ✅ | Calculs revérifiés numériquement (§3 à §8) ; simulateur (Bode de la FTBO, \(\omega_{c0}\), \(M_\varphi\), \(\omega_\pi\), \(M_G\) ; balayage du gain). |
| **C2** Déterminer la réponse fréquentielle · diagrammes de Bode | S2 | renvoi | ✅ (`bode`) | — |
| **C2** Performances : rapidité, précision | S2 | renvoi | ✅ (`precision`) | — |
| **C1** Proposer une démarche permettant d'évaluer les performances · critères du cahier des charges : **stabilité (marges, amortissement, dépassement relatif)** | S2 | §4, §6, §8 | ✅ | Méthode 9 ; exercice Concours ; fiche. |
| **B3** Vérifier la cohérence du modèle en confrontant résultats analytiques et/ou numériques aux résultats expérimentaux · critères de performances | S2 | — | ❌ (rien sur la confrontation modèle–mesure ni sur le calcul numérique des marges) | **Nouveau §9** « Calcul numérique et mesure » : marges et pôles calculés en Python (dichotomie, `numpy.roots`, code exécuté), relevé de Bode expérimental confronté au modèle (retard non modélisé identifié, dépassement expliqué, gain corrigé) ; méthode 10 ; exercice 09 « Valider un modèle par la mesure » ; cartes 44, 45 ; simulateur (retard réglable). |
| **B2** Modèle de comportement, retard pur | S2 | §5, §7 | ✅ | — |
| **C1** Proposer une démarche de réglage d'un correcteur (P, PI, avance de phase) | **S3** | §8 (gain seul), exos 10-11 | ✅ signalé 2ᵉ année | Exercices « avance de phase » et « PI » rangés en fin, titres « (vu en 2ᵉ année) ». |
| Pôles dominants et réduction de l'ordre | **S3** | §6 (renvoi) | ✅ signalé 2ᵉ année | — |
| Critères de Routh et de Nyquist, lieux de Black-Nichols et de Nyquist (exclus par le commentaire du programme) ; lieu des racines | — | Pour aller plus loin, §2 (encadré), exo 4 Q4 | ✅ signalés hors programme | Le trajet des pôles du simulateur est présenté comme une visualisation, sa construction signalée hors programme. |

###### Corrections et retouches

- Concours PT, solutions C1 et D2 : trois `<div class=\"formula\">` (guillemets échappés dans le HTML : la
  classe valait `\"formula\"`, formules non encadrées) → `<div class="formula">`.
- Concours PT, C3 : dépassement « environ 9 % » → « environ 8 % » (8,3 % sur la réponse exacte).
- Cartes 2 à 25 : écrites en Unicode (« Mφ », « HBO(jωc0) », « Klim », « −gain lu ») et mal rendues par la
  mise en forme automatique (italique mathématique, indices perdus) : réécrites en `\( … \)`, même rang.
  Carte 4 : « MG ≥ 6 dB » → « 6 à 10 dB » (comme au §4).
- Exercices 1 à 6 (ancien style : flèches « → », coches, fractions en ligne) : rédaction reprise ; exercices
  remis en ordre de difficulté croissante, ceux qui touchent aux correcteurs (2ᵉ année) en dernier.

###### Valeurs revérifiées (script Python)

§3 (\(\omega_{c0}\) = 0,77 et 1,91 rad/s, phases −112° et −187°) ; §4 (\(\omega_{c0}\) = 2,49 rad/s,
\(M_\varphi\) = 31,7°, \(\omega_\pi\) = 6,32 rad/s, \(M_G\) = 14,8 dB, dépassement 39 %) ; §6 (tableau
30/45/60/70° → ξ = 0,27/0,42/0,61/0,80, \(D_1\) = 42/23/9/1,4 % ; pôles −2 ± 3j : 12,3 %, 1,47 s) ; §8
(K = 22 : 16,8 rad/s, 45,2°, 20 dB, pôles −8,8 ± 18,9j ; retard 10 ms : 35,6°, K = 16 → 45,0°, 13 dB) ;
méthodes 1 à 9 ; exercices 2 à 10 ; Concours (B2 47,4°, 20,8 dB ; C2 pôles −4,4 ± 9,5j et −101, 23 % ;
D2 6,05 rad/s, 45,0°, 14,8 rad/s, 11,6 dB).

###### Simulateur `drawStab` (nouveau)

`chapitres/interactif/stabilite.js` + onglet `stab-simu` d'`index.html` (+ `#stab-canvas{ --h:560px; }`).
FTBO au choix parmi les cas types du §7 (préréglées sur les exemples du cours), gain K (log), τ₁, τ₂ (ou τa),
τ₃, retard T. Vues : pôles de la FTBF (plan complexe à échelle égale, pôles hors cadre fléchés, ±jωπ,
droites ξ = 0,7, trajet des pôles en option signalé hors programme) + réponse indicielle (D%, t5%) ; Bode de
la FTBO (ωc0, Mφ, ωπ, MG) ; marges en fonction de K (K_lim, K pour Mφ = 45°). Calculs vérifiés hors
navigateur (`calc/test-calc.js`) : critère du revers et pôles d'accord dans 22 cas (avec et sans retard),
K_lim = 22 / 8 / 7,11 (retard 0,1 s), Mφ = 31,7° / 17,5°, dépassements 39,4 % et 63,1 % (= §4 et §9),
30,2 % (exercice 9).

### Inventaire programme ↔ chapitre `precision` (Performances : précision et rapidité)

Programme officiel PTSI-PT 2021, sciences industrielles, lignes S1 et S2 qui concernent les performances d'un
système asservi. Base : commit 7a4c5a5 (8 § + « Pour aller plus loin », 9 méthodes, 12 exercices, 40 cartes,
pas de simulateur). Capacités traitées ailleurs : stabilité, pôles et marges (`stabilite`) ; réponses du 1er
et du 2e ordre, abaque du temps de réponse (`sys1`, `sys2`) ; schéma-blocs, FTBO, FTBF (`schblocs`) ;
transformée de Laplace et théorèmes (`slci`) ; Bode de la boucle fermée (`bode` §8) ; correcteurs (2ᵉ année,
`correcteurs`).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **C1** Proposer une démarche permettant d'évaluer les performances · critères du cahier des charges : stabilité (marges, amortissement, dépassement relatif), précision (écart/erreur statique, erreur de traînage), rapidité (t5 %, bande passante, temps de montée, retard de traînage) | S2 | §1, §8 | 🔶 (critères définis un à un, jamais rassemblés) | Tableau des critères du cahier des charges au §1 (grandeur, définition, où la lire, chapitre qui la traite) ; carte. |
| **C2** Rapidité : temps de réponse à 5 % ; temps de montée | S2 | §1, §4 | ✅ | Carte « temps de réponse à 5 % » ; simulateur (t5 % mesuré sur la courbe). |
| **C2** Rapidité : bande passante | S2 | §4 | 🔶 (citée, jamais définie dans le chapitre) | Définition de la bande passante à −3 dB de la boucle fermée au §4, exemples 1er et 2e ordre, lien avec ωc0 ; carte. |
| **C2** Précision : théorème de la valeur finale | S2 | §2 | ✅ | Carte retouchée (énoncé général, condition d'existence). |
| **C2** Précision : écart/erreur statique vis-à-vis de la consigne ; lien avec la classe de la FTBO | S2 | §2 | ✅ | Définition du gain K = lim p^α H_BO(p) et de son unité ; notations harmonisées dans les exercices 1-2 et les cartes (K, εs, εv au lieu de K₀, Kv, ε₀). |
| **C2** Précision : écart/erreur statique vis-à-vis d'une **perturbation** | S2 | §3 | 🔶 (seulement sur des exemples) | Au §3 : écart ε(p) avec consigne et perturbation, règle générale selon la position des intégrateurs (aucun : K₂D₀/(1 + K) ; en aval seulement : D₀/K₁ ; en amont : 0) ; méthode 4 complétée ; carte ; simulateur (perturbation avant ou après l'intégrateur). |
| **C2** Erreur de traînage vis-à-vis de la consigne ; **C1** retard de traînage | S2 | §2, §7 | ✅ | Exercice 2 complété (retard de traînage) ; simulateur (rampe, retard de traînage). |
| **C2** Stabilité d'un système asservi (définition, amortissement, pôles, marges) | S2 | renvoi | ✅ (traité dans `stabilite`) | Renvois ; Mφ affichée par le simulateur. |
| **A3** Structure d'un système asservi : perturbation ; poursuite et régulation | S1 | §3 | ✅ (définitions dans `schblocs`) | — |
| **B3** Vérifier la cohérence du modèle en confrontant résultats analytiques/numériques et expérimentaux · critères de performances | S2 | §8 | 🔶 (un exemple, aucune méthode ni exercice) | Méthode 10 « Confronter le modèle à un essai » ; nouvel exercice 3 (relevé d'un essai comparé au modèle du 2e ordre) ; carte. |
| Correcteurs P, PI, avance de phase (S3/S4, 2ᵉ année) ; PD, PID, Ziegler-Nichols (hors programme) | — | §5, Pour aller plus loin | ✅ (signalés) | Cartes PI préfixées « Hors programme en PTSI (vu en 2ᵉ année) » ; exercice 3 (PI, copie de l'exemple du §5 et de l'exercice 10) retiré ; exercices PI et Ziegler-Nichols regroupés en fin de liste. |

### Inventaire programme ↔ chapitre `sequentiel` (préfixe `seq`)

Source : programme SI PTSI. Légende : ✅ traité, 🔶 partiel avant la
régénération (complété), ➜ renvoi vers un chapitre voisin.

| Capacité (bloc, semestre) | § | État avant | Ce qui a été fait |
|---|---|---|---|
| A3 S1 Identifier et décrire les liens entre les chaînes fonctionnelles : systèmes asservis et séquentiels (l. 268) | §2 | ✅ | Gardé (tableau asservi / séquentiel, ascenseur) ; renvoi ➜ `ingsys` §9 |
| A3 S1 Analyser un algorithme : définition et appel d'une fonction, variables (type et portée), boucles et tests (l. 300-306) | §6, §9 | 🔶 (effleuré au §6) | **Nouveau §9** : types `bool`/`int`/`float`/`str` et flottants (`0.1 + 0.2`, centimes entiers), fonction, appel, portée (`UnboundLocalError` et correction), boucles et tests, spécification, table de trace (`compter_fronts`), rebonds et filtre ; méthode 8 ; exercice 7 ; 6 cartes |
| A3 S2 Interpréter l'évolution temporelle d'un système séquentiel : diagramme d'états ; état, transition, événement, condition de garde, activité, action ; chronogramme des états et des variables (l. 343-356) | §3, §4, §7 | 🔶 (variables absentes des chronogrammes) | §3 : cadre `stm [bloc] nom` ; §7 : « Variables dans un chronogramme » (figure du distributeur, crédit en escalier, seuil de garde) et exemple de lecture ; exercices 3, 9 ; simulateur (4 cas) ; cartes |
| B2 S2 Décrire le comportement d'un système séquentiel : diagramme d'états (l. 683-688) | §5 | ✅ | Gardé ; méthodes 1 à 7 enrichies d'un exemple éclair ; exercices 3 (portillon), 9 (passage à niveau, régions et compteur) |
| E2 S4 Spécifications d'algorithmes (l. 1212-1222) | §5, §9 | 🔶 | Spécification (docstring : rôle, entrées, sortie) au §9, exercice 7 |
| F2 S4 Modifier un programme (système séquentiel, structures algorithmiques) (l. 1312-1316) | §6, §9 | ✅ | Gardé ; exercice 7 (corriger un programme fautif), exercice 6 (barrière) |
| Logique combinatoire (hors programme, outil de lecture des conditions) | §1, §2 | ✅ | Gardée en rappel ; front descendant ajouté (§2) ; méthode 9 (condition, De Morgan, gardes complémentaires) |
| Codage de l'information, carte programmable, échantillonnage | — | ➜ | Renvoi `capteurs` §5 et §10, chapitres d'informatique (pas de doublon) |

Hors programme : GRAFCET, réseaux de Petri, Moore / Mealy (« POUR ALLER PLUS LOIN », inchangé).

## Lot SI-3 : mécanique (2026-12-10)

### Inventaire du programme : « Cinématique » (cine)

Source : programme SI PTSI-PT 2021, lignes S1 et S2 (plus les S3 voisines, signalées).
Légende : ✅ couvert au niveau attendu ; 🔶 à approfondir ; ❌ absent ; ⚠️ hors programme présenté comme exigible.
État = état **avant** la révision ; la dernière colonne dit ce qui a été fait.

| Capacité exigible (compétence, semestre) | § | État avant | Ce que j'ai fait |
|---|---|---|---|
| Modéliser la cinématique d'un ensemble de solides : **vecteur position** (B2, S1) | §1, §2 | ✅ | Gardé ; vecteur position d'un point d'un solide écrit dans le repère d'étude (§3). |
| **Paramètres géométriques linéaires et angulaires** ; repère lié à un solide, équivalence solide/repère (B2, S1 ; S3 pour l'équivalence) | §1 | ❌ | Compléments au §1 : repère lié à chaque classe, un paramètre par degré de liberté, figure de changement de base (figure SVG), relations de projection, produits scalaires et vectoriels des vecteurs de base, exemple. Méthode 6. |
| **Trajectoire d'un point** (B2 et C2, S1) | §2, §5 | ❌ | Définition, dépendance au référentiel (valve d'un vélo : cercle ou cycloïde), équation paramétrique puis cartésienne ; trajectoire dans un mouvement composé (chariot de grue : spirale) au §5 ; exercices 2 et 10. |
| **Mouvements simples (translation, rotation) et composé** ; caractériser le mouvement d'un repère par rapport à un autre (B2 et C2, S1) | §3, §5 | 🔶 | Définitions gardées (translation circulaire, rotation autour d'un axe fixe) ; formes particulières du torseur (couple, glisseur, automoment) ; mouvement composé = chaîne de mouvements simples (§5). |
| **Définition du vecteur vitesse et du vecteur taux de rotation** (B2, S1) | §2, §3 | 🔶 | Vitesse d'un point d'un solide définie par dérivation dans le repère d'étude ; notion de point coïncident ; taux de rotation défini par la dérivée des vecteurs de base ; formule de dérivation dans une base mobile (démontrée, exemple) ; démonstration de la relation de transport (« BABAR ») et de l'équiprojectivité. Méthode 7. |
| **Définition du vecteur accélération** (B2, S1) | §2, §7 | 🔶 (point seulement) | Nouveau §7 : accélération d'un point d'un solide par dérivation, pas de transport (relation démontrée en complément), rotation autour d'un axe fixe (tangentielle, normale), exemples chiffrés (disque de meuleuse, piston au point mort haut). Méthode 10. Notation \(\vec\Gamma\) des chapitres de dynamique. |
| **Composition des mouvements** (vitesses, vecteurs rotation, torseurs) (B2, S1) | §5 | ✅ | Démonstration ajoutée (relation de Chasles des mouvements, chaîne de n solides, mouvement inverse), figure de la grue (triangle des vitesses). Méthode 8. |
| **Contact ponctuel entre deux solides : roulement et glissement** (B2, S1) | §6, §10 | 🔶 | Définitions détaillées dans « Liaisons », §5 (pas de doublon) ; §6 gardé ; nouveau §10 : vitesse de glissement par composition, maintien du contact, roues de friction (rapport \(-R_1/R_2\)), came excentrique et poussoir plat (figure du triangle des vitesses). Méthode 9. |
| **Torseur cinématique (champ des vecteurs vitesse)** (B2, S1) | §3, §6 | ✅ | Gardé ; ajouts : formes particulières (couple, glisseur), automoment, existence du CIR en mouvement plan. |
| Liaisons, degrés de liberté, schéma cinématique, graphe (B2, S1) | §4, §6 | ✅ (renvoi) | Rappel gardé, notations harmonisées avec « Liaisons » (\(\vec V(P, 2/1)\)) ; tout le reste dans « Liaisons ». |
| Proposer une démarche permettant d'obtenir une **loi entrée-sortie géométrique** : fermetures géométriques (C1, S1, ⇆ I) | §6, §8 | 🔶 (méthode sans exemple dans ce chapitre) | Nouveau §8 : démarche en six étapes, fermeture vectorielle et angulaire, bielle-manivelle traitée entièrement (figure paramétrée, élimination, choix de la racine, course, points morts, désaxage), résolution numérique (exercice Python 11). |
| Déterminer les relations entre les grandeurs géométriques ou cinématiques : **loi entrée-sortie géométrique et cinématique** (C2, S2, ⇆ I) | §8, §9, §10 | 🔶 | Nouveau §9 : dériver la loi ou la fermeture, ou écrire la fermeture cinématique (même système, démontré sur la bielle-manivelle), rapport instantané, points morts, chiffrage (vitesse du piston à 3 000 tr/min). Méthode 4 enrichie. |
| Transmetteurs de puissance : vis-écrou, roue et vis sans fin, trains d'engrenages, trains épicycloïdaux, pignon-crémaillère, poulies-courroie (C2, S2) | — | renvoi | Traités dans « Transmission de puissance » ; ici le principe commun (roulement sans glissement des cercles primitifs, §10) et deux exercices (train simple, train planétaire). |
| Mobilité, hyperstatisme (B2, S2) | §6 | renvoi | Gardé (rappel), renvoi « Liaisons », §10. |
| Repère de Frenet, accélération en coordonnées cylindriques | §1, §2 | ⚠️ (présentés sans le dire) | Signalés comme rappels du cours de physique « Cinématique du point » (pas au programme de SI). |
| Composition des accélérations, accélération de Coriolis | §5 | ✅ (signalée « pour aller plus loin ») | Gardée et signalée. |
| Torseur des petits déplacements (B2, **S3**) | — | — | Cité comme 2ᵉ année dans le bloc « Au programme ». |

Méthodes : 5 → 10 (paramétrer, dériver dans une base mobile, composer, roulement et glissement, accélération), plus l'encadré des pièges.
Exercices : 7 → 12, dont 1 « Concours PT » (robot mobile à deux roues motrices).
Cartes : 27 → 45.
Simulateur : refait (l'ancien traçait des trajectoires de point, déjà dans « Cinématique du point ») : mécanismes plans (bielle-manivelle, excentrique et poussoir, système à coulisse), loi entrée-sortie, vitesses et composition.

### Inventaire programme ↔ chapitre `liaisons` (Liaisons, graphe et schéma cinématique)

Programme officiel de SI PTSI-PT 2021, lignes S1 et S2 qui concernent la modélisation des mécanismes
(compétences B2 « Proposer un modèle de connaissance et de comportement », C1 « Proposer une démarche de
résolution »), avec les capacités S3-S4 voisines (signalées). Base : commit 9101262 (bloc « AU PROGRAMME »,
§1 à §12 + « Pour aller plus loin », 10 méthodes, 12 exercices dont 1 « Concours PT », 30 cartes, pas de
simulateur). Capacités traitées dans un chapitre voisin : renvoyées (`cine` : vitesses, composition des
mouvements, roulement sans glissement ; `statique` : actions mécaniques, PFS, frottement ; `transm` :
transmetteurs ; `chaines` en 2ᵉ année).

Remarque de semestre : associations de liaisons, liaisons équivalentes, mobilité, hyperstatisme,
substitution de liaisons et modélisation plane sont des lignes **S2** du programme (l. 649-668) : elles sont
**exigibles en 1ʳᵉ année** et le restent dans le chapitre (le chapitre `chaines` de 2ᵉ année les reprend).
Relèvent de la 2ᵉ année : graphe de structure et choix des isolements (S3), torseur des petits
déplacements (S3), lecture et production de schémas en E1/E2 (S4, pratiquées dès la 1ʳᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **B2** Proposer une modélisation des liaisons · liaisons parfaites, degrés de liberté | S1 | §1 | ✅ | — |
| **B2** · classe d'équivalence cinématique | S1 | §7 | ✅ | Sous-partie « Depuis une maquette numérique » (§7) : contraintes d'assemblage du modeleur ↔ liaisons, animation de la maquette pour trouver les classes ; méthode 4 complétée. |
| **B2** · géométrie des contacts entre deux solides | S1 | §2 | ✅ | Tableau « Des solutions technologiques aux modèles » (§2) : roulements, paliers lisses, douille à billes, rail à billes, vis à billes, embout à rotule, galet, joint de cardan → modèle usuel. |
| **B2** · liaisons normalisées, caractéristiques géométriques, repères d'expression privilégiés ; symboles normalisés | S1 | §3, §4, §6 | ✅ | Simulateur, mode « Les onze liaisons » : chaque liaison en 3D (à tourner), ses mouvements animés, symboles plan, torseurs cinématique et transmissible, et leur forme en un point d'écriture choisi (domaine de validité). |
| **B2** Proposer un modèle cinématique paramétré (système réel, maquette numérique, plan d'ensemble) · paramètres linéaires et angulaires, graphe de liaisons, schéma cinématique | S1 | §1, §7, §8 | ✅ | Maquette numérique (§7, voir plus haut). |
| **B2** Modéliser la cinématique d'un ensemble de solides · torseur cinématique (champ des vitesses) ; contact ponctuel (roulement, glissement) | S1 | §4, §5 | ✅ (vitesses, trajectoires, composition : `cine`) | Renvois vers `cine` précisés ; formules trop larges coupées. |
| **C1** Proposer une démarche permettant d'obtenir une loi entrée-sortie géométrique · fermetures géométriques | S1 | §8 | ✅ (aussi `cine`) | — |
| **B2** Modéliser une action mécanique · torseur des actions transmissibles ; torseurs couple et glisseur ; résistance au roulement et au pivotement | S2 | §5, §6 | ✅ (PFS, frottement, action extérieure : `statique`) | Formule de la puissance des actions mutuelles coupée (elle défilait). |
| **B2** Simplifier un modèle · associations de liaisons en série et en parallèle ; **liaisons équivalentes (approches cinématique et statique)** | S2 | §9 | 🔶 (série traitée seulement en cinématique, parallèle seulement en statique) | Nouvelle sous-partie du §9 « Deux approches pour chaque association » : tableau (série : somme des torseurs cinématiques ou torseur transmis commun ; parallèle : mouvement commun ou somme des torseurs transmissibles), porte sur deux gonds par l'approche cinématique, patin à rotule par l'approche statique ; méthode 8 refondue ; exercice 07 Q5 ; simulateur, mode « Liaisons équivalentes » (rangs calculés) ; cartes. |
| **B2** · conditions et limites de la modélisation plane | S2 | §12 | ✅ | — |
| **B2** Modifier un modèle pour le rendre isostatique · mobilité, hyperstatisme du modèle ; substitution de liaisons et ajout de solide ; conditions géométriques associées | S2 | §10, §11 | ✅ | Simulateur, mode « Pompe : mobilité et hyperstatisme » : on choisit les liaisons de la pompe du cours, le rang de la fermeture cinématique donne \(m\), \(h\) et les lignes « 0 = 0 » (conditions géométriques) ; formules coupées ; cartes. |
| **C1** Graphe de structure, choix des isolements | **S3** | Pour aller plus loin | ✅ signalé 2ᵉ année | — |
| **B2** Modéliser les petits déplacements · torseur des petits déplacements | **S3** | Pour aller plus loin | ✅ signalé 2ᵉ année | — |
| **E1/E2** Lire et produire un schéma cinématique | **S4** | §8 | ✅ (pratiqué dès la 1ʳᵉ année) | Mentionné dans le bloc « AU PROGRAMME ». |
| Calcul des inconnues hyperstatiques (modèle déformable) | hors programme | §10, Pour aller plus loin | ✅ signalé | — |

**Vérifications.** Toutes les valeurs numériques du cours, des méthodes et des exercices ont été recalculées
(pompe : course 82,1 mm et 316 cm³ ; porte : 73,6 N ; arbre sur trois paliers : 975 N, 1 125 N ; presse à vis :
23,6 kN ; ouvre-trappe : λ, course 304 mm, \(\dot\theta\) = 0,04 rad/s, F = 530 N et 465 N à 45°, couples 0,34 et
0,96 N·m ; SCARA : 0,97 m/s ; décomptes \(I_c\), \(I_s\), \(m\), \(h\) de tous les exemples) : aucune erreur de calcul.
Une incohérence corrigée : l'exemple « bague longue » du §2 prenait \(L/D = 1{,}5\), à la frontière de la règle \(L/D \gt 1{,}5\)
qu'il illustrait ; il prend désormais \(L = 40\ \text{mm}\) (\(L/D = 2\), \(\alpha \approx 1\cdot10^{-3}\ \text{rad}\)).
Six formules défilaient sur ordinateur (§4, §5, §6, §10 ×2, exercice 11) : coupées.

Cartes : 30 → 44 (14 ajoutées en fin de paquet, les 30 existantes inchangées). Fiche de révision : `fiches/src/liaisons.html`, 3 pages.

### Inventaire programme ↔ chapitre `statique` (Statique)

Programme officiel PTSI de sciences industrielles, semestre S2, compétences A2, B2, C2 (base `9101262`).

| Capacité | § | État | Ce que j'ai fait |
|---|---|---|---|
| A2 · Isoler un système et justifier l'isolement (frontière, milieu extérieur) | §7, §13 | 🔶 → ✅ | Le §7 « Isoler » demandait seulement le bilan. Ajout du **§13** « Mécanisme à plusieurs solides : choisir les isolements » : critères d'un isolement pertinent, ordre (graphe, solides à deux glisseurs, au plus 3 inconnues, actions réciproques), contrôle par le dénombrement, figure et exemple de la presse à genouillère. Méthode 1 et carte 46 mises à jour. |
| B2 · Actions à distance et de contact ; modèle local (densités linéique, surfacique, volumique) | §1 | ✅ | Relu. |
| B2 · Modèle global : torseur d'une action mécanique extérieure ; moment, transport | §2 | ✅ | Formules trop larges découpées (`aligned`). |
| B2 · Torseurs glisseur et couple | §3 | ✅ | Exemple du tournevis précisé ; démonstration (automoment, point où le moment s'annule) découpée pour le téléphone. |
| B2 · Passage du modèle local au modèle global (charges réparties, pression uniforme, pression hydrostatique) | §4 | ✅ | Formules découpées. |
| B2 · Pression de contact sous un appui plan (répartition linéaire, tiers central) | §5 | ✅ | Relu. |
| B2 · Torseur des actions mécaniques transmissibles par une liaison parfaite | §6 | ✅ | Tableau MathJax `array` → tableau HTML (il défilait). Renvoi au tableau complet de « Liaisons » §6. |
| B2 · Mobilité, hyperstatisme du modèle (dénombrement statique) | §6 | ✅ | Relu ; approche cinématique : renvoi « Liaisons » §10-§11. |
| B2 · Liaisons équivalentes par l'approche statique (association série et parallèle) | renvoi | ❌ → ✅ | Le cours n'y renvoyait pas : renvoi explicite à « Liaisons » §9 dans le bloc AU PROGRAMME. |
| B2 · Conditions et limites de la modélisation plane | §8 | ✅ | Relu ; renvoi « Liaisons » §12. |
| C2 · Référentiel galiléen, principe fondamental de la statique (TRS, TMS) | §7 | ✅ | Formule du PFS allégée : les noms des théorèmes passent dans le texte. |
| C2 · Principe des actions réciproques | §7 | ✅ | Carte 6 reformulée (« Énoncer le principe… »). |
| C2 · Solide soumis à deux ou trois glisseurs ; résolution graphique | §9, §10 | 🔶 → ✅ | Ajout au §10 d'un encadré « Résolution graphique avec le cône » (réaction de direction connue au seuil, triangle des forces). Exemple de la caisse sur une pente (traction au seuil). Méthode 8 complétée. Nouvel exercice 08 (bride de serrage, résolutions graphique et analytique). |
| B2/C2 · Frottement sec : lois de Coulomb, adhérence, glissement, cône de frottement | §10 | ✅ | Tableau des coefficients → tableau HTML. Cartes 15, 16, 26, 27 corrigées (f₀, φ₀, démarche hypothèse puis vérification, usage graphique du cône). |
| C2 · Arc-boutement | §11 | ✅ | **Erreur corrigée** : point K de la figure (209,5 ; 123,2) mal placé ; zone commune des cônes dessinée. Carte 29 : l'échelle n'est plus donnée comme exemple d'arc-boutement. |
| B2 · Frottement visqueux, résistance au roulement et au pivotement | §12 | ✅ | Formules découpées. |
| Graphe de structure / graphe des liaisons et des efforts (S3, démarche systématique) | §13 (amorce) | 2ᵉ année | Utilisé au §13 pour ordonner les isolements ; la démarche systématique reste en 2ᵉ année (signalé dans le bloc AU PROGRAMME). |
| Hors programme : statique des solides déformables, méthode des travaux virtuels | POUR ALLER PLUS LOIN | ⚠️ | Laissé en fin de cours, signalé ; la question Q6 de l'exercice 10 (travaux virtuels) est marquée « Hors programme ». |

#### Méthodes, exercices, cartes, simulateur

- Méthodes : 10 → 10 (méthode 1 : justifier l'isolement + étape « Mécanisme » ; méthode 5 : deux pivots coaxiaux ; méthode 8 : triangle au seuil).
- Exercices : 12 → 12, remis par difficulté croissante (★ → ★★★, puis Concours PT « frein à sabot ») ; anciens 01 et 06 fusionnés (poutre encastrée avec couple, Q5 cohésion en 2ᵉ année) ; nouvel exercice 08 « bride de serrage ».
- Cartes : 45 → 46 (une ajoutée en fin de paquet ; retouches en place, une seule face à la fois ; migration de l'état vérifiée : aucune carte remise à zéro).
- Simulateur : réécrit dans `chapitres/interactif/statique.js`, 3 cas (échelle contre un mur, caisse sur un plan incliné, coulisseau et arc-boutement), cône de frottement, triangle ou polygone des forces, graphe F/Q.
- Fiche : `fiches/src/statique.html`, `data-annee="1"`, 2 pages.

### Inventaire programme ↔ chapitre « Transmission de puissance » (`transm`)

Programme officiel de SI PTSI-PT 2021 (`si.txt`) : lignes S1 et S2 qui concernent les transmetteurs de
puissance, et lignes S3/S4 voisines (rendement, réversibilité, choix), vues en avance. Base : commit
`9101262` (9 § ; 6 méthodes ; 12 exercices dont 4 « Concours PT » ; 38 cartes ; simulateur `drawTrain`
dans `index.html`, train épicycloïdal seul).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

#### 1ʳᵉ année : exigible (S1, S2)

| Capacité exigible (texte du programme, abrégé) | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Déterminer les relations entre les grandeurs géométriques ou cinématiques : loi entrée-sortie géométrique et cinématique des transmetteurs (vis-écrou, roue et vis sans fin, trains d'engrenages simples, trains épicycloïdaux, pignon-crémaillère, poulies-courroie) | C2, S2 | §1 à §4, §6, §10, §12 | 🔶 (lois cinématiques données ; ni entraxe, ni sens d'une roue et vis, ni loi géométrique de la vis, ni chaîne complète, ni satellites doubles) | Module, rayon primitif, entraxe et exemple chiffré (§1) ; roue et vis : loi et sens de rotation (§2, méthode 8) ; Willis sous forme linéaire, condition de montage des satellites (§3) ; courroie avec glissement (§4) ; lois géométriques \(x = p_h\theta/2\pi\), \(x = R\theta\) (§6) ; nouveaux §10 (rapport global \(k\) d'une chaîne, \(v = k\,\omega_m\)) et §12 (satellites doubles, coaxialité, différentiel) ; méthodes 1, 2, 3, 7, 8, 9, 10 ; exercices 01 à 06, 08, 09, 11 ; simulateur à quatre cas |
| Modéliser la cinématique d'un ensemble de solides : contact ponctuel, roulement sans glissement, composition des mouvements | B2, S1 | §1, §3 (approches 1 et 3) | ✅ (renvoi « Cinématique », §5 et §6) | Méthode 7 (loi entrée-sortie par roulement sans glissement, champ des vitesses projeté sur la tangente) ; renvois précisés |
| Proposer un modèle cinématique paramétré : symboles normalisés, graphe de liaisons, schéma cinématique | B2, S1 | §11 | ❌ | Nouveau §11 : symboles des transmetteurs (figure), classe d'équivalence d'un arbre et de ses roues, liaison « engrenage » dans le graphe ; renvoi « Liaisons », §7 et §8 |
| Identifier et décrire les chaînes fonctionnelles (fonction transmettre) ; grandeurs d'effort et de flux | A3, S1 ; D1, S2 | §10 | 🔶 (une phrase de l'introduction) | Nouveau §10 : figure d'un axe de machine (moteur, réducteur, courroie, vis), effort et flux à chaque frontière, \(F = \eta\,C_m/k\), exemple chiffré |
| Modéliser une action mécanique : frottement sec (lois de Coulomb) | B2, S2 | §4, §5, §8, §11 | 🔶 (réversibilité d'une vis seulement) | Adhérence d'une courroie (tensions des brins, \(F_1/F_2 \le e^{f\theta}\) fournie, tension de pose), couple d'un embrayage \(C = n\,f\,F_n\,R_{moy}\), action d'une dent sur l'autre (\(F_t\), \(F_r\), \(\alpha_0 = 20°\)) ; renvoi « Statique », §10 et §11 ; méthode 10, exercice 05 |
| Déterminer les actions mécaniques en statique (PFS, actions réciproques) appliqué aux transmetteurs | C2, S2 | §11, §12 | ❌ | Action d'une dent et efforts sur les paliers (§11) ; équilibre des couples d'un train épicycloïdal \(C_p + C_c + C_{ps} = 0\) (§12, la conservation de la puissance étant vue en avance) ; exercices 09 (moyeu) et 11 (différentiel) |

#### 2ᵉ année : vu en avance (S3, S4)

| Capacité (texte du programme, abrégé) | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Caractériser un constituant de la chaîne de puissance : transmetteurs, caractéristiques, réversibilité, domaines d'application | A3, S3 | §2, §4, §5, §7 à §9 | ✅ (annoncé « préparé ici », sans être marqué comme vu en avance) | Bloc AU PROGRAMME séparé « exigible / vu en avance » ; mention « Vu en avance » en tête des §7, §8, §9 ; titres « (vu en avance) » des méthodes 4 à 6 et des exercices 07, 10 et du concours ; tableau de synthèse du §9 resserré (5 colonnes) |
| Rendement en régime permanent | C2, S3 | §7 | ✅ | Rendement inverse \(\eta'\), marche directe et inverse, ordre de grandeur des pertes ; renvoi « Énergétique des systèmes », §8 ; méthode 4 ; simulateur (couples de sortie, rendements d'une vis) |
| Proposer et hiérarchiser des critères de choix ; choisir un transmetteur ; dimensionner à partir du rapport de transmission | F2, F3, S4 | §9, §10 | 🔶 (tableau et exemple) | Méthode 6, exemple de la plateforme élévatrice, exercice 10 (portail), concours (vérin électrique) ; renvoi « Chaînes fonctionnelles : choisir et dimensionner les composants », §6 et §7 |

#### Culture technique (à savoir exploiter)

| Notion | § | État avant | Ce qui a été fait |
|---|---|---|---|
| Formule d'Euler des courroies, accouplements et embrayages, rendement d'une vis par l'angle d'hélice | §4, §5, §8 | ✅ (signalés) | Euler « fournie par l'énoncé » dans la méthode 10, l'exercice 05 et la carte 43 ; liste complétée par le profil des dentures et l'angle de pression (§11) |

Aucun contenu hors programme n'était présenté comme exigible (pas de ⚠️).

### Inventaire programme ↔ chapitre `dynsolide` (Dynamique du solide)

Programme officiel PTSI-PT 2021 : sciences industrielles (lignes S1 à S4) et physique-chimie PTSI (partie 2.7
« Mouvement d'un solide », capacité expérimentale « Mesurer une masse, un moment d'inertie »). Base : commit
`9101262` (chapitre réécrit au lot 8 du 2026-11-22 : 11 § + « Pour aller plus loin », 10 méthodes,
12 exercices, 41 cartes, simulateur `drawPend` dans `index.html`).

**Constat de départ.** En sciences industrielles, **toute la dynamique est au semestre S3** (2ᵉ année) :
caractéristiques d'inertie (B2), torseurs cinétique et dynamique, principe fondamental, mouvement imposé, loi
de mouvement (C2), démarche PFD ou théorème de l'énergie cinétique (C1). Ce qui est exigible en PTSI autour de
ce chapitre vient de la **physique** (solide en rotation autour d'un axe fixe, moment d'inertie fourni,
théorème scalaire du moment cinétique, couple, liaison pivot, pendule pesant ; mouvement plan général exclu)
et de quelques capacités de SI des semestres S1 et S2 (référentiel galiléen, actions réciproques,
mouvements de rotation, modèle par équation différentielle et fonction de transfert, confrontation
modèle-mesure, erreurs de mesure). L'ancien bloc programme disait « tout ce chapitre relève du S3 » : vrai
pour la SI, mais il oubliait ce que la physique exige et ne signalait rien sur place.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

#### Exigible en PTSI

| Capacité exigible (texte du programme, abrégé) | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Définition d'un solide ; repère lié ; masse | PC 2.7 ; SI S3 (B2) | §1 | ✅ | — |
| Rotation autour d'un axe fixe : trajectoire circulaire d'un point, vitesse \(r\omega\) ; accélérations tangentielle et normale | PC 2.7 ; SI S1 (cinématique) | §5, §6 | ✅ | Renvoi « Cinématique » ; signalé exigible. |
| Moment cinétique d'un solide en rotation autour d'un axe : \(\sigma_\Delta = J_\Delta\omega\), moment d'inertie **fourni** ; relier qualitativement \(J\) à la répartition des masses | PC 2.7 | §2, §5 | ✅ (non signalé) | Signalé exigible au §2 ; le calcul intégral reste une explication. |
| Couple ; liaison pivot : la définir et justifier le moment qu'elle peut produire | PC 2.7 | §8 | 🔶 (pivot parfait seulement) | §8 : ce qu'un pivot peut transmettre (résultante, moments transversaux, aucun moment sur l'axe s'il est parfait ; pivot réel = couple de frottement). |
| Théorème scalaire du moment cinétique, solide en rotation autour d'un axe fixe, référentiel galiléen | PC 2.7 | §8 | ✅ | Signalé exigible ; lien avec la physique. |
| Pendule pesant : équation, intégrale première, étude énergétique | PC 2.7 | §8, exo | ✅ (renvoi `mvtsolide`) | Mode « mouvement libre » du simulateur (actions du pivot pendant l'oscillation). |
| Énergie cinétique \(\tfrac12 J\omega^2\), théorème de l'énergie cinétique, équivalence avec le TMC scalaire | PC 2.7 | renvoi `energsi`, `mvtsolide` | ✅ | — (pas de doublon) |
| **Mesurer un moment d'inertie à partir d'une période ; repérer la position d'un centre de masse** | PC, capacités expérimentales | — | ❌ (traité nulle part sur le site) | **Nouveau §12** (suspension, pesée sur deux appuis, pendule pesant composé, pendule de torsion avec étalon), méthode 3, exercice, cartes. |
| Référentiel galiléen ; principe des actions réciproques | SI S2 (C2) | §7 | ✅ | Signalés S2 (déjà vus en statique). |
| Modèle de connaissance par équation différentielle et fonction de transfert | SI S1 (B2) | §8 | 🔶 (premier ordre écrit, transfert absent) | §8 : \(\Omega/C_m = 1/(f_v + Jp)\), renvoi « Machine à courant continu » §4 et « Systèmes du premier ordre ». |
| Vérifier la cohérence d'un modèle en confrontant résultats analytiques/numériques et expérimentaux | SI S2 (B3) | — | ❌ | §12 : modeleur 3D ↔ mesure, écart relatif, contre-essai par une 2ᵉ suspension. |
| Identifier les erreurs de mesure et de méthode (incertitudes, résolution) | SI S2 (D3) | — | ❌ | §12 : chronométrage sur plusieurs périodes, amplitude, frottement, incertitude sur \(J_G\) obtenu par différence. |

#### Vu en avance : 2ᵉ année (S3)

| Capacité | Réf. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Caractéristiques d'inertie : centre d'inertie, moment d'inertie, matrice d'inertie (calculs intégraux non évalués) | B2, S3 | §1 à §4 | ✅ (non signalé sur place) | Encadré « Hors programme en PTSI (vu en 2ᵉ année) » en tête des §3 et §4. |
| Torseurs cinétique et dynamique d'un solide | C2, S3 | §5, §6 | ✅ | Signalés sur place. |
| Principe fondamental de la dynamique en référentiel galiléen | C2, S3 | §7 | ✅ | Signalé sur place. |
| Déterminer les actions mécaniques en dynamique quand le mouvement est imposé | C2, S3 | §8, §9 | ✅ | Signalé (§9) ; ce qui se fait avec le seul TMC scalaire est dit. |
| Déterminer la loi de mouvement quand les efforts sont connus | C2, S3 | §8, §10 | ✅ | — |
| Mouvement plan (rouler, glisser) — exclu explicitement du programme de physique | C2, S3 | §10 | ✅ | Signalé sur place ; mode « Rouler ou glisser » du simulateur. |
| Démarche : graphe de structure, choix des isolements, PFD ou théorème de l'énergie cinétique | C1, S3 | §11 | ✅ | Signalé sur place. |
| Énergie cinétique, inertie et masse équivalentes, puissances, rendement | C2, S3 | renvoi `energsi` | ✅ | — |
| Équilibrage, Huygens généralisé, 3D | 2ᵉ année | Pour aller plus loin | ✅ | — |

#### Bilan de la révision

- **Cours** : bloc « AU PROGRAMME · PTSI » réécrit (exigible / vu en avance, avec références) ; encadrés
  « Hors programme en PTSI (vu en 2ᵉ année) » en tête des §3 à §7 et §9 à §11 ; §2 (exigible : sens physique,
  valeur fournie), §8 (ce que transmet un pivot, pivot réel, fonction de transfert d'un axe) ; **nouveau §12**
  « Mesurer les caractéristiques d'inertie » (suspension, pesée sur deux appuis, pendule pesant composé,
  pendule de torsion étalonné, exemple de la bielle avec contre-essai et incertitudes, erreurs de mesure, de
  méthode et du modèle). Formules longues mises en `aligned` (aucune formule qui défile sur ordinateur).
- **Méthodes** : 10 → 10 (méthode 3 remplacée par « Mesurer un moment d'inertie et repérer un centre
  d'inertie » ; titres des méthodes de 2ᵉ année marqués ; méthode 8 : fonction de transfert).
- **Exercices** : 12 → 12 (11 + Concours PT) : roue freinée et volant fusionnés en un exercice progressif ;
  nouvel exercice « Mesurer le moment d'inertie d'une roue de vélo » (deux montages, incertitudes) ; titres
  des exercices de 2ᵉ année marqués ; valeurs vérifiées par calcul.
- **Cartes** : 41 → 45 (4 ajoutées en fin : mesure au pendule, repérer G, liaison pivot, fonction de
  transfert) ; 17 réponses retouchées (préfixe hors programme, réécriture en `\( … \)`) ; la carte 22 avait
  une réponse mal rendue.
- **Simulateur** : l'ancien pendule pesant d'`index.html` (doublon de `mvtsolide`) remplacé par
  `chapitres/interactif/dynsolide.js`, trois cas : mouvement imposé (barrière du Concours PT : couple
  moteur C = J ω̇ + K cos θ, action du pivot), mouvement libre (pendule pesant composé : période exacte,
  non-isochronisme, frottement visqueux, action du pivot), rouler ou glisser (2ᵉ année).
- **Fiche** : `fiches/src/dynsolide.html`, `data-annee="1"`, 2 pages, limitée à l'exigible (§1, §2, §8, §12),
  renvoi à la fiche de 2ᵉ année pour le reste.

### Inventaire programme ↔ cours : `energsi` (Énergétique des systèmes, préfixe `ensi`)

Programme réel : physique PTSI (parties 2.3 et 2.7) pour ce qui est exigible en 1ʳᵉ année ; SI PTSI
(S1, S2) pour la chaîne de puissance ; l'essentiel de l'énergétique des solides est en SI au semestre S3
(vu en avance), le choix du rapport et le couple thermique en S4.

| capacité | § | état | ce que j'ai fait |
|---|---|---|---|
| Physique 2.3 : puissance et travail d'une force ; force motrice ou résistante | §2 | ✅ | ligne Programme ; inchangé |
| Physique 2.3 : énergies potentielles de pesanteur et élastique, énergie mécanique, conservation | §4 | ✅ | ligne Programme |
| Physique 2.7 : énergie cinétique d'un solide en rotation autour d'un axe fixe (J donné) | §1 | ✅ | ligne Programme ; formule raccourcie |
| Physique 2.7 : TEC pour un solide en rotation, équivalent au théorème scalaire du moment cinétique | §5 | 🔶 → ✅ | réciproque ajoutée à la démonstration (division par ω, renvoi « Mouvement d'un solide » §8) |
| Physique 2.7 : système déformable, travail des forces intérieures (tabouret d'inertie) | §3 | 🔶 → ✅ | phrase ajoutée dans l'encadré, renvoi « Mouvement d'un solide » §10 |
| SI A3/D1 S1 : chaînes fonctionnelles, constituants (alimenter… agir) | §12 | ❌ → ✅ | renvoi « Ingénierie système » §8 ; §12 nouveau (bilan d'énergie sur la chaîne) |
| SI A2 S2 : nature des flux ; D1 S2 : grandeurs d'effort et de flux | §12 | ❌ → ✅ | encadré « Puissance = effort × flux » (u i, C ω, F v, p Q_v) |
| SI B2 S2 : réversibilité des convertisseurs statiques | §12 | ❌ → ✅ | réversibilité de toute la chaîne (renvois « Convertisseurs statiques », « Les hacheurs ») |
| SI C2 S1 : réponse temporelle d'un premier ordre | §7, §11 | ✅ | rappel au §11 (MCC sous tension constante, 3τ) |
| SI S3 (avance) : énergie cinétique d'un ensemble, König | §1 | ✅ | — |
| SI S3 : puissance d'une action extérieure (torseurs) | §2 | ✅ | formule coupée en trois lignes (téléphone) |
| SI S3 : puissance intérieure, liaisons parfaites, frottements | §3 | ✅ | formules coupées |
| SI S3 : TEC d'un ensemble | §5 | ✅ | — |
| SI S3 : inertie et masse équivalentes | §6 | ✅ | — |
| SI S3 : loi de mouvement quand les efforts sont connus | §7, §11 | 🔶 → ✅ | §11 nouveau : durée de démarrage à couple constant, avec pertes, bilan d'énergie, exemple chiffré |
| SI S3 : rendement en régime permanent | §8, §12 | ✅ | rendement de retour (η′) dans l'exemple du cycle |
| SI S3 : couple et puissance moteur sur un cycle | §9 | ✅ | — |
| SI C1 S3 : choix PFD ou TEC | §10 | ✅ | — |
| SI A3 S3 : réversibilité des transmetteurs et actionneurs | §12 | ❌ → ✅ | h3 « Réversibilité », exemple d'élévateur avec et sans récupération, figure |
| SI S4 : choix du rapport de transmission, adaptation d'inertie | §11 | ⚠️ | encadré « Hors programme en PTSI (vu en 2ᵉ année) » ; influence du rapport traitée comme application du §11, figure t_d(n) |
| SI S4 : couple thermique équivalent | fin | ⚠️ | reste dans « Pour aller plus loin » |
| Comoment 3D, rendement inverse (C_m = η′C_r), inertie variable | fin, §6 | ⚠️ | signalés 2ᵉ année (bloc programme, §12, carte 38 préfixée) |

Méthodes : 10 (M7 : durée de démarrage ; M8 : flux inversé et cycle ; 2 pièges ajoutés).
Exercices : 12 (EXO 05 Q4 récupération ; treuil passé de ★ à ★★ avec Q3-Q7 ; démarrage du premier ordre
Q4 ; réordonnés par difficulté croissante, aucune vidéo ne renvoie à leurs numéros).
Cartes : 39 → 45 (5 retouchées en réponse seule, 2 coupées pour le téléphone, 6 ajoutées à la fin).

## Lot SI-4 : conception et fabrication (2026-12-10)

### Inventaire : cotation (« Cotation & tolérances »), programme SII PTSI-PT 2021

Source : `/home/user/pdf-pt/prog/si.txt`, compétence A5 (bloc S2, 1ʳᵉ année), commentaires compris.

| Capacité / connaissance du programme | § du cours | État avant | Fait |
|---|---|---|---|
| Justifier le besoin fonctionnel d'une spécification | §1, §12 (méthode 10) | ✅ | rien à ajouter (carte 19 réalignée sur le libellé du programme) |
| Principes : indépendance, pièce rigide, élément, dualité, invocation, responsabilité | §2 | ✅ | carte ajoutée (invocation, élément, responsabilité) |
| Modèles : nominal, extrait, skin model | §3 | ✅ | — |
| Opérations : partition, collection, filtrage, extraction, construction, association | §3, méthode 5 | ✅ | — |
| Définition d'une spécification (condition unilimite) | §4 | ✅ | — |
| Décoder les spécifications par taille | §5 | ✅ | formule « Cote tolérancée » en `aligned` (défilait) |
| … par zone | §8 à §10 | ✅ | formule « Écart de localisation » en `aligned` ; exemple de battement du §10 recalculé (minimum −8,5 µm, battement 24,5 µm) ; exo 08 corrigé |
| … par gabarit (exigence de l'enveloppe Ⓔ, seul modificateur) | §7, méthode 4 | ✅ | méthode 4 « Forme admise » réécrite ; 4ᵉ cas du simulateur |
| Nature des ajustements (glissant, incertain, serré) | §6, méthodes 2 et 3 | ✅ | légende de la figure : notation H7/g6 non exigible |
| Analyser le lien entre liaison et systèmes de références | §11, méthode 7 | ✅ | renvoi vers « Liaisons » (§2 critères L/D, §11 conditions géométriques) |
| Fiche GPS (tableau d'analyse) | §12, méthode 9, simulateur | ✅ | carte ajoutée |

Hors programme, signalé sur place (section « POUR ALLER PLUS LOIN · HORS PROGRAMME ») : ajustements normalisés ISO 286 (« non exigibles »), exigence du maximum de matière Ⓜ (seul modificateur au programme : Ⓔ), chaîne de cotes (définitions de \(a_i\), \(b_j\) ajoutées), transfert de cotes (paragraphe nouveau, exemple chiffré).

2ᵉ année, signalé sur place : états de surface (rugosité \(R_a\)), contrôle tridimensionnel de la conformité (dispositifs, nuages de points, méthodes d'association chiffrées, S3), calibres, ajustements d'un montage de roulements.

Renvois vers les chapitres voisins au lieu de doublons : « Liaisons, graphe et schéma cinématique » (critères L/D, angle de basculement, conditions géométriques d'un modèle hyperstatique) ; suite en 2ᵉ année : « Conception des liaisons », « Triptyque produit–procédé–matériau ».

### Inventaire programme ↔ chapitre « Moulage » (`moulage`, préfixe `moul`)

Programme de SII PTSI (compétence G2 « Industrialiser un produit », et capacités voisines). État avant la
révision → ce qui a été fait (régénération 1A, lot SI-4).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| S2 — Évaluer la capacité d'un procédé à réaliser une **pièce plastique** : injection plastique | §5, §6, §7, §8 | ✅ | Conservé ; §8 complété par le **remplissage** (front, parcours \(L\), rapport \(L/e\), lignes de soudure, évent) et un **schéma interactif** `moul-remplissage` (3 emplacements de seuil, trou, épaisseur) ; exemple chiffré « où placer le seuil ». |
| S2 — pièce plastique : **règles de conception** | §8, §14 | 🔶 (règles de tracé seules) | Nouveau **§14 « Intégrer des fonctions »** : charnière intégrée, crochet d'encliquetage (\(\varepsilon_{\max}=3ty/2L^2\), exemple, démoulage par fenêtre), vissage (fût, inserts, filetage moulé), surmoulage ; exemple économique clip / vis. Méthode 5 complétée. |
| S2 — pièce plastique : **domaines d'application** | §5, §12, §13 | ✅ | Tableau « ce que chaque procédé permet et exclut » (§13). |
| S2 — pièce plastique ou composite : **procédés additifs** | renvoi | ✅ (renvoi) | Renvois à `#addfab/cours` (§6 pour les composites à fibres continues) ; aucun doublon. |
| S2 — Évaluer la capacité d'un procédé à réaliser une **pièce composite** : mise en forme | §10 | ✅ | Gelcoat, détourage, renvoi FA ajoutés ; tableau des procédés (\(V_f\), série) conservé. |
| S2 — pièce composite : **domaines d'application, règles de conception** | §9, §11 | ✅ | Conservé ; carte « taux de fibres par procédé » ajoutée. |
| Commentaire — **phénomènes physiques** (écoulement, refroidissement, contraction) | §1, §7, §8 | ✅ | Remplissage et \(L/e\) ajoutés au §8. |
| Commentaire — **contraintes technologiques et économiques** | §6, §7, §12, §14 | ✅ | Notice « ce qui est exigible en PTSI » au §12 ; exemple de coût d'un clip (§14). |
| Commentaire — **influence du procédé sur la géométrie** des pièces | §13 | ❌ | Nouveau **§13 « Lire le procédé sur la pièce »** : tableaux formes permises / exclues et indices (plan de joint, dépouille, éjecteurs, seuil, retassure, soudure, gelcoat…), figure d'une coque injectée en coupe, exemple « identifier trois pièces », méthode 10, exercice 04. |
| S2 (voisine) — Modifier une pièce avec un **modeleur volumique 3D** (fonctions d'ajout et d'enlèvement de matière) | §13 | ❌ | Sous-partie « Dans le modeleur volumique 3D » : coque, dépouille (plan neutre), nervure, congés, ordre conseillé, analyse de dépouille (la capacité elle-même relève des TP de CAO). |
| S1 (voisine) — Impact environnemental, cycle de vie | renvoi | ✅ (renvoi) | Renvoi à `#ingsys/cours` (§5) dans le bloc programme ; argument de fin de vie dans l'exemple du §14. |
| S3 — Évaluer la capacité d'un procédé à réaliser une **pièce métallique** par moulage (2ᵉ année) | §2, §3, §4 | ⚠️ (non signalé) | Signalé partout « 2ᵉ année, vu en avance » : bloc programme, notice du §2, méthodes 3 (partie) et 4, exercices 01, 05, 11 (titres), 14 cartes préfixées « Hors programme en PTSI (vu en 2ᵉ année) ». Erreur corrigée (méthode 3 : diamètre brut d'un alésage). |
| S3 — **Choisir et ordonnancer** des procédés (2ᵉ année) | §12 | ⚠️ (non signalé) | Notice au §12 (exigible : évaluer ; méthode de choix complète : 2ᵉ année) ; renvoi `#ppm/cours`. |
| A5 / S4 — Compromis produit–procédé–matériau, triptyque (2ᵉ année) | renvoi | ✅ (renvoi) | Renvoi `#ppm/cours` (bloc programme, §9 sandwich, §12). |

### Mise en forme par déformation et découpage (`deform`, préfixe `def`)

Source : programme SI PTSI-PT 2021. **Tout le chapitre relève du semestre S3** (2ᵉ année) : compétence G2
« Industrialiser un produit » (« évaluer la capacité d'un procédé à réaliser une pièce métallique » : mise en
forme des bruts par déformation plastique, moulage et découpage, domaines d'application, règles de
conception ; commentaires : approche qualitative, phénomènes physiques, contraintes technologiques et
économiques, influence du procédé sur la géométrie) et A5 (propriétés des matériaux caractérisées par les
essais de traction, dureté, résilience, fatigue). Seule capacité de 1ʳᵉ année qui s'y rattache : A1, S1
(impact environnemental, analyse du cycle de vie, dont la phase « fabrication »). Le chapitre était déjà
signalé « vu en avance (2ᵉ année) » ; il le reste. Base : commit 29f2079.

| Capacité (texte du programme, abrégé) | Semestre | § du cours | État initial | Ce qui a été fait |
|---|---|---|---|---|
| A1 · Évaluer l'impact environnemental : ACV (extraction, **fabrication**, utilisation, fin de vie, recyclage, transport) | **S1** | §11 | 🔶 (non rattaché au programme de 1ʳᵉ année) | Bloc programme : capacité de 1ʳᵉ année signalée ; §11 « Environnement » rattaché à l'ACV (renvoi `ingsys` §5) ; carte 45. |
| G2 · Phénomènes physiques des procédés : déformation plastique, écrouissage, conservation du volume, température, fibrage | S3 | §1, §2, §4 | ✅ (comportement élastoplastique non nommé, contrainte d'écoulement définie en passant, \(R_{p0,2}\) absent) | §1 : sous-partie « Comportement élastoplastique et contrainte d'écoulement » (\(\sigma_{\text{éc}}\), modèles parfaitement plastique et avec écrouissage, figure à deux volets, \(\varepsilon = \varepsilon_e + \varepsilon_p\), dislocations en culture) ; \(R_{p0,2}\), \(A = (L_u - L_0)/L_0\) ; cartes 38 à 40. |
| A5 · Propriétés mécaniques par l'essai de traction (\(E\), \(R_e\), \(R_m\), \(A\)) | S3 | §1 | ✅ (libellé \(R_e\) de la figure masqué par un trait) | Libellé \(R_e\) déplacé ; renvoi à `ppm` pour dureté, résilience, fatigue (bloc programme). |
| G2 · Capacité d'un procédé : forgeage, estampage, matriçage | S3 | §3 | ✅ | Calculs revérifiés ; inchangé. |
| G2 · Capacité d'un procédé : laminage, filage (extrusion), tréfilage | S3 | §6 | ✅ (variantes du filage absentes) | §6 : variantes du filage (direct, inverse, par choc) ; cartes 13 et 14 précisées. |
| G2 · Capacité d'un procédé : découpage, poinçonnage (effort, jeu, bord découpé, imbrication) | S3 | §7 | ✅ | Calculs revérifiés ; inchangé. |
| G2 · Capacité d'un procédé : pliage (rayon minimal, développé, retour élastique, effort) | S3 | §8 | 🔶 (sens de l'angle de pliage ambigu ; rapport acier/aluminium du retour faux : « 3 à 4 fois » au lieu de ≈ 2,5) | §8 : angle de pliage \(\theta\) défini, \(K_s = \theta_f/\theta_i\) en formule, surpliage \(\theta_i = \theta/K_s\), compromis rayon/retour, rapport corrigé (≈ 2,5), développé d'un pli quelconque, procédés voisins (profilage, cintrage, roulage) ; **schéma interactif `def-pli`** (ancien graphe gardé en repli) ; méthode 8 et exercice 8 alignés ; carte 41. |
| G2 · Capacité d'un procédé : emboutissage (outillage, défauts, flan, rapport, passes) | S3 | §9 | ✅ | Exercice 9 : question A3 (cornes d'emboutissage, anisotropie). |
| G2 · Influence du procédé sur la géométrie, règles de conception (pièces forgées et estampées) | S3 | §5 | ✅ | Inchangé. |
| G2 · Règles de conception des pièces en tôle (découpées, pliées, embouties ; rigidité par la forme) | S3 | §10 | ✅ (masse comparée ambiguë dans l'exemple) | Exemple de rigidité : masse comparée précisée ; carte 43. |
| G2 · Critères de choix des procédés (forme, matériau, coûts, série, environnement) | S3 | §11 | ✅ (un arrondi : 6,515 € écrit 6,51 €) | Arrondi corrigé (6,52 €) ; carte 42 (seuil \(N^*\)). |
| G2 · Contraintes technologiques : défauts propres à chaque procédé, causes et remèdes | S3 | — | ❌ (dispersés dans les « erreurs classiques ») | **§12 nouveau** « Défauts, causes et remèdes » (tableau de 12 défauts, exemple chiffré, renvoi `cnd`) ; exercice 8 Q5 ; « Pièges classiques » en fin de méthodes ; carte 44. |
| Hors programme : déformations vraies, limite du tréfilage, modèle du retour élastique, autres procédés | — | Pour aller plus loin | ✅ signalé | Inchangé ; modèle du retour élastique relié au schéma interactif ; formage superplastique cité au bloc programme. |

Voisins (renvois, pas de doublon) : `moulage` (fonderie, coût \(C_u\)), `usinage`, `assemblage`, `trtherm`
(recuit), `cnd` (contrôle des criques), `cotation` ; en 2ᵉ année `ppm` §7 (choix et argumentation d'un
procédé, découpes thermiques), `rdm` (loi de comportement, \(R_e\), \(R_{p0,2}\), \(R_{pg}\)), `conception`.
Notations communes : \(\sigma\), \(E\), \(R_e\), \(R_{p0,2}\), \(R_m\), \(A\), \(R_g\) (résistance au cisaillement, comme `ppm`).

Bilan : méthodes 10 (gardées) + encadré « Pièges classiques » ; exercices 12 (gardés, dont « Concours PT ») ;
cartes 37 → 45 (9 réponses retouchées sur place, 8 cartes ajoutées en fin de paquet) ; fiche `fiches/src/deform.html`
(`data-annee="1"`) ; pas de simulateur (chapitre qualitatif), un schéma interactif.

### Inventaire programme ↔ chapitre « Usinage » (`usinage`, préfixe `usi`), lot SI-4

Source : programme SI PTSI-PT 2021, compétence G2 « Industrialiser un produit » (lignes **S3** : tout
l'usinage est au programme de 2ᵉ année) et les capacités S1-S2 qu'il emploie (isostatisme, spécifications).
Base : commit 29f2079. Chapitres voisins (renvois, pas de doublon) : `ppm` §8-§9 (gamme, puissance de
coupe, critères de choix d'un procédé), `moulage` (bruts), `liaisons` (degré d'hyperstatisme),
`cotation` (spécifications, qualités IT). État avant : bloc intitulé « AU PROGRAMME · PT » (faux pour un
chapitre de 1ʳᵉ année), §1 à §8 + « Pour aller plus loin », 6 méthodes, 7 exercices, 29 cartes, pas de
simulateur.

#### Vu en avance : 2ᵉ année (G2, S3), signalé dans le bloc programme et sur place

| Capacité (texte du programme, abrégé) | Réf. | § | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Évaluer la capacité d'un procédé à réaliser des opérations de finition · enlèvement de matière (principe de génération et cinématique) | G2, S3 | §1, §2, §4 | 🔶 (principe et génération présents ; rien sur ce qui se passe à l'arête) | §1 : sous-partie « À la pointe de l'outil » (cisaillement, faces de coupe et de dépouille, chaleur, effets sur la cote) ; §2 : opérations et outils usuels, ordres de grandeur ; §4 inchangé (forme / enveloppe, fraisage en bout ou de profil). Méthode 3, exercice 03. |
| Choix de cinématique de machine · classification des machines à commande numérique (tours 2 et 3 axes, centres 3, 4 et 5 axes) | G2, S3 | §5 | ✅ | Gardé ; méthode 4 (directions d'accès, nombre de prises), exercices 04, 09, Concours PT. |
| Choix des phases (définition détaillée des phases hors programme) | G2, S3 | §8 | 🔶 (logique de gamme seule) | Vocabulaire phase / prise / opération / gamme ; règles d'ordonnancement ; « contrat de phase détaillé : hors programme » écrit sur place. Méthode 6, exercices 02 et 09 (gamme d'un arbre de réducteur, nouveau). |
| Choix d'une mise en position (seul le symbole d'élimination d'un degré de liberté en translation) | G2, S3 | §6 | 🔶 (dispositions types et placement des normales) | Sous-parties « Normales de repérage et liaisons : compter pour vérifier » (\(h = m + I_s - 6\), groupes appui plan / orientation / butée / centrages ↔ liaisons, renvoi `liaisons`) et « Maintien en position et porte-pièces usuels » (étau, mandrin, montage entre pointes, flasque ; le serrage n'est pas une normale). Méthodes 5 et 8, exercice 05 (nouveau). |
| Évaluer la capacité d'un procédé : précision (IT) et état de surface accessibles | G2, S3 (et A5) | §7 | ❌ (« Place de l'usinage » qualitative, sans tableau) | Sous-partie « Capacité d'un procédé : qualité IT et rugosité accessibles » (tableau procédé → IT, \(R_a\) ; opération supplémentaire si la tolérance est plus serrée, renvoi `cotation`). Méthode 7, exercice 06 (nouveau). |
| Choisir et ordonnancer des procédés du matériau à la pièce finie (critères : forme, matériau, coûts, série) | G2, S3 | §7, renvoi `ppm` | ✅ (place de l'usinage après moulage, forgeage) | Gardé ; renvoi à `ppm` pour les critères de choix, pas de doublon. |
| Influence du procédé sur la géométrie ; règles de conception | G2, S3 (A5) | §10 (nouveau) | ❌ | §10 « Concevoir une pièce usinable » : coins de poche, trou borgne, gorges de dégagement, bossages et lamages, directions d'accès, parois, appuis prévus. Méthode 9, exercice 07 (nouveau). |

#### Exigible en PTSI (S1, S2), employé dans le chapitre

| Capacité | Réf. | § | État avant | Ce qui a été fait |
|---|---|---|---|---|
| Degré d'hyperstatisme d'un modèle ; liaisons normalisées | B2, S1-S2 | §6 | ❌ (lien non fait) | Correspondance normales ↔ liaisons et formule \(h = m + I_s - 6\) des deux classes ; renvoi `liaisons`. |
| Spécifications de taille et géométriques, qualités IT | B2, S2 | §6, §7, §8 | 🔶 | Références du dessin = appuis ; tolérance fixée par la fonction ; renvois `cotation`. |

#### Hors programme (signalé sur place, « pour aller plus loin »)

| Contenu | § | État avant | Ce qui a été fait |
|---|---|---|---|
| Conditions de coupe chiffrées : \(V_c = \pi D N\), \(N = 1000\,V_c/(\pi D)\), \(f\), \(f_z\), \(V_f\), \(t_c\) | §3, Pour aller plus loin | ✅ (signalé) | Gardé ; méthode 2 « (pour aller plus loin) » ; exercice 08 (tournage, fraisage, perçage), exercice 10 partie B ; cartes préfixées « Hors programme en PT (pour aller plus loin) : ». |
| Débit de copeaux, puissance et effort de coupe (\(Q\), \(k_c\), \(P_c\), \(F_c\), couple) | Pour aller plus loin | 🔶 | Sous-partie « Débit de copeaux et puissance de coupe » (notations de `ppm` §9) ; simulateur. |
| Rugosité théorique en tournage (\(R_t \approx f^2/(8 r_\varepsilon)\)) ; durée de vie d'un outil | Pour aller plus loin | ❌ | Deux sous-parties nouvelles ; simulateur (cas « État de surface »). |

#### Culture technique

| Contenu | § | Ce qui a été fait |
|---|---|---|
| Matériaux d'outil (acier rapide, carbure, céramiques, CBN, diamant), usure, fluide de coupe | §9 (nouveau) | Qualitatif, ordres de grandeur de température. |
| Plages usuelles de \(V_c\) et d'avance | §3 | Tableau matière × outil ; mêmes plages dans le simulateur. |

#### Méthodes, exercices, cartes, simulateur (état final)

- Méthodes : 6 → 9 (+ pièges). Exercices : 7 → 11 : quatre nouveaux (05, 06, 07, 09), questions
  ajoutées à 01, 08 (tournage étendu au fraisage et au perçage) et 10 ; « Concours PT » (chape de vérin)
  en dernier ; l'ancien concours « Reprise d'un moyeu » passé en exercice ★★★ avec une partie chiffrée
  « pour aller plus loin ».
- Cartes : 29 → 44 (15 ajoutées en fin de paquet ; cartes 8 à 14, 20, 21, 26 retouchées sur place).
- Simulateur nouveau `drawUsi` (`chapitres/interactif/usinage.js`) : tournage, fraisage, perçage, état de
  surface ; matière et outil, grandeurs calculées, plages usuelles, limites de la machine.
- Fiche de révision `fiches/src/usinage.html` (`data-annee="1"`, 2 pages).

### Inventaire programme ↔ chapitre `assemblage` (« Assemblages : soudage, rivetage, collage, vissage », préfixe `asm`)

Programme officiel PTSI-PT 2021, sciences industrielles de l'ingénieur. Base : commit `29f2079` (chapitre de
12 § + « Pour aller plus loin », 10 méthodes, 11 exercices + 1 « Concours PT », 37 cartes, pas de simulateur).

**Constat** : aucune capacité propre aux assemblages n'est exigible en PTSI. Le soudage apparaît en G2
(« Évaluer la capacité d'un procédé à réaliser une pièce métallique », S3), l'exigence technique
« assemblage » en F3 (« Concevoir et dimensionner une liaison mécanique », S4), les critères de choix des
procédés en G2 (S3), la résistance des matériaux en S3. Le chapitre, rangé en 1ʳᵉ année, est donc « vu en
avance » ; la révision l'appuie explicitement sur les capacités de 1ʳᵉ année qu'il mobilise (liaisons,
actions mécaniques, frottement, statique, vis-écrou, cycle de vie, modeleur 3D), signalées dans le bloc
« AU PROGRAMME » et au début des § concernés. Chapitres voisins : `liaisons` (encastrement, classes
d'équivalence, modeleur), `statique` (Coulomb, frottement réparti), `transm` (vis-écrou, filet en plan
incliné), `cotation` (ajustements), `deform` (pliage), `trtherm`, `cnd` ; 2ᵉ année : `conception` (§3, §4),
`rdm` (§7), `ppm`.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

#### Capacités de 1ʳᵉ année (S1, S2) mobilisées

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **B2** Proposer une modélisation des liaisons · liaisons normalisées (encastrement), classe d'équivalence cinématique | S1 | §1 | 🔶 (« liaison encastrement » citée en une phrase) | Sous-partie « Modéliser un assemblage » au §1 : encastrement, une seule classe d'équivalence (renvoi « Liaisons » §3, §7), tableau « par où passe chaque composante » (poulie en bout d'arbre) ; carte. |
| **B2** Modéliser une action mécanique · torseur des actions transmissibles | S2 | §1 | ❌ | Torseur à six composantes de l'encastrement (renvoi « Liaisons » §6) ; concevoir un assemblage = un chemin pour chaque composante. |
| **B2** Modéliser une action mécanique · modèle local, passage au modèle global | S2 | §10, §13, §14 | 🔶 (seulement \(F/S\)) | Pression sous la tête d'une vis (rondelle), frottement réparti sous la tête (rayon moyen, renvoi « Statique » §10), pression d'un fluide sur un couvercle → effort par vis (§14). |
| **B2** Frottement sec, lois de Coulomb | S2 | §11, §13, §14 | 🔶 (\(T_{max}=f\,n_f\,n\,F_0\) seulement) | Notation \(f\) comme en « Statique » (\(f_0 = f\)) ; nouveau §13 : couple de serrage déduit du plan incliné et du frottement sous la tête ; desserrage ; §14 : adhérence d'un accouplement à plateaux, adhérence contre obstacle. |
| **C2** Déterminer les actions mécaniques en statique · PFS | S2 | §14, concours | 🔶 (concours seulement) | §14 : effort dans les vis d'un couvercle sous pression, condition de non-décollement ; exercices 09, 11, concours. |
| **C2** Relations géométriques · transmetteur vis-écrou | S2 | §13 | ❌ | Filet = plan incliné d'angle \(\alpha\), \(\tan\alpha = p/(\pi d_2)\) (renvoi « Transmission » §6, §8) ; serrage à l'angle : la tête avance de \(p\,\theta/2\pi\). |
| **A1** Critères technico-économiques et environnementaux · ACV (fin de vie, recyclage) | S1 | §12 | ✅ | Renvoi « Ingénierie système » §5 ajouté. |
| Intégrer ou modifier une pièce dans un assemblage à l'aide d'un modeleur volumique 3D | S2 | §1 | ❌ | Paragraphe au §1 : contraintes d'assemblage supprimant les six mouvements, ensemble soudé modélisé comme une pièce (renvoi « Liaisons » §7). |

#### Vu en avance (2ᵉ année), signalé sur place

| Capacité (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **G2** Évaluer la capacité d'un procédé à réaliser une pièce métallique · assemblage par soudage : phénomènes physiques, domaines d'application, règles de conception, influence du procédé sur la géométrie (approche qualitative) | S3 | §2 à §8 | ✅ | Calculs revérifiés (énergie, ZAT, sections de chanfrein, gorge, métal déposé) ; renvois `trtherm`, `cnd`, `deform` complétés. |
| **G2** Critères de choix des procédés (forme, matériau, coûts, série, impact environnemental) | S3 | §12 | ✅ | — |
| **F3** Concevoir et dimensionner une liaison mécanique · exigence technique « assemblage » | S4 | §9 à §11, §13, §14 | 🔶 (vissage en une liste ; ni couple de serrage, ni vis cisaillée, ni répartition des efforts) | Nouveaux §13 « Serrer une vis : précharge et couple de serrage » (éléments filetés, classe de qualité, section résistante, tableau M6-M20, pourquoi précharger, formule du couple de serrage démontrée, répartition du couple, dispersion selon \(f\), desserrage et freinage, méthodes de serrage ; 2 figures) et §14 « Transmettre les efforts dans un assemblage vissé » (effort axial et non-décollement, pression sous la tête, effort transversal par adhérence ou par obstacle — cisaillement et matage d'une vis ajustée —, couple d'un accouplement à plateaux ; 1 figure). |
| **F3/G2** Influence du procédé sur la géométrie ; triptyque produit-procédé-matériau | S4 | §5, §8 | ✅ | — |
| **C2** RDM : contraintes dans une section (dimensionnement par contrainte moyenne) | S3 | §7, §9, §10, §13, §14 | ✅ | Renvoi « Résistance des matériaux » §7. |

#### Culture technique et hors programme

| Contenu | § | État avant | Ce qui a été fait |
|---|---|---|---|
| Procédés (tableau), familles de colles, rivets aveugles, clinchage, brasage | §2, §3, §9, §10 | ✅ (culture) | Signalé « culture technique » dans le bloc AU PROGRAMME. |
| Relation d'Adams, carbone équivalent, Volkersen, procédés particuliers, méthode directionnelle | Pour aller plus loin | ✅ hors programme | Ajout : raideurs d'un assemblage boulonné (part de l'effort extérieur vue par la vis, ouverture du joint) et serrage à l'angle chiffré. |

#### Corrections

- Bloc « AU PROGRAMME » : liste réécrite d'après le texte réel du programme (l'ancienne liste prêtait au
  programme des capacités qu'il ne nomme pas : « dimensionner un assemblage soudé, riveté, collé ou
  vissé », « assemblages permanents par déformation ») ; compétence F3 nommée exactement.
- Exercice « plat soudé sur un gousset », Q4 : « 48 mm, environ 55 mm avec les extrémités » sans
  justification (48 + 2a = 60) : précisé (contour continu : une seule extrémité libre par cordon latéral).
- Cartes 9, 15, 17 : « MIG/MAG », « et/ou » composés en fraction en italique mathématique ; carte 18 mêlant
  texte et formules (« + » mathématique dans la phrase) réécrite en `\( … \)` ; carte 30 : « 60° » en
  formule (espace parasite) ; cartes 19 et 22 complétées ; carte 33 : exemple chiffré sans la contrainte
  admissible utilisée (\(\tau_{adm} = 180\) MPa ajoutée). Réponses seules retouchées, même rang.
- Formules en ligne trop longues pour le téléphone (§3, §7, §10, frettage) coupées en morceaux.

#### Méthodes, exercices, cartes

- Méthodes : 10 → 10. Anciennes 3 et 4 (joint, métal déposé) fusionnées ; nouvelle méthode 9 « Serrer une
  vis : précharge et couple de serrage » ; méthode 10 étendue (statique, non-décollement, plateaux, appuis,
  frettage) ; rivetage élargi aux vis ajustées et aux pions ; « Pièges classiques » (8) en fin.
- Exercices : 11 + concours → 11 + concours. Anciens 01 et 03 fusionnés (+ partie « Modéliser » de
  1ʳᵉ année : classes d'équivalence, chemin des composantes) ; ordre de difficulté croissante ; console :
  Q5 couple de serrage ; nouvel exercice 11 « Accouplement à plateaux » (précharge nécessaire, couple de
  serrage, dispersion du frottement, variante par obstacle) ; concours : D2 précharge, couple, joint fermé.
- Cartes : 37 → 45 (8 ajoutées en fin : classe de qualité, précharge, couple de serrage, répartition du
  couple, desserrage, vis ajustée, plateaux, modélisation). Migration : 37 états gardés, 0 remis à zéro.

### Inventaire programme ↔ chapitre `addfab` (Fabrication additive)

Programme officiel PTSI-PT 2021, sciences industrielles, compétence **G2** « Industrialiser un produit »
(lignes S2 sur les pièces plastiques et composites, avec leurs commentaires), et compétence **B2** (modeleur
volumique, S2), traitée ici parce qu'aucun autre chapitre ne la couvrait. Les capacités traitées ailleurs sont
renvoyées. Base : commit 29f2079 (11 § + « Pour aller plus loin · frittage conventionnel », 10 méthodes,
12 exercices, 36 cartes, pas de simulateur).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | Sem. | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **G2** Évaluer la capacité d'un procédé à réaliser une **pièce plastique** · injection plastique et **procédés additifs** | S2 | §1 à §4 (injection : renvoi à `moulage` §5 à §8) | ✅ | Bloc « AU PROGRAMME · PTSI » réécrit, capacité par capacité. Chaîne numérique complétée (formule \(N = H/h\), exemple facettes et couches). Cartes 12 et 33 corrigées (métal = 2ᵉ année). |
| **G2** Évaluer la capacité d'un procédé à réaliser une **pièce composite** · mise en forme des composites et procédés additifs | S2 | §6 (moulage des composites : renvoi à `moulage` §9 à §11) | ✅ | Calculs revérifiés. |
| **G2** **Domaines d'application** (pièces plastiques et composites) | S2 | §3, §4, §6, §11 | ✅ | Formule du coût unitaire nommée (`data-nom`). Calculs revérifiés. |
| **G2** **Règles de conception** | S2 | §7 à §10, §13 | 🔶 (orientation traitée qualitativement seulement ; surfaces courbes absentes ; convention d'angle des logiciels non signalée) | **§10** : contour à mi-couche (figure, écart \(\pm c/2\)) ; nouvelle sous-partie « Surfaces courbes et épaisseur de couche variable » (\(c(z) = h\,z/R\), exemple du dôme : 72 couches au lieu de 100). **§8** : encadré sur la convention d'angle. **Nouveau §13** « Choisir l'orientation : un compromis chiffré » : \(H = L\sin\theta + e\cos\theta\), durées en poudre et en fil, figure, tableau à quatre orientations du tirant du §7, démarche en cinq étapes. Méthodes 1, 4, 6 et 7 complétées. Exercices 06 et 07 : nouvelle question. Cartes. Simulateur `drawFad`. |
| **Commentaire** : appui sur les **phénomènes physiques** associés aux procédés | S2 | §3, §4, §12 | ❌ (fusion et soudure à peine évoquées) | **Nouveau §12** « Phénomènes physiques, retrait et défauts » : soudure des cordons au-dessus de \(T_g\) ; retrait \(\Delta L/L = \alpha_{\text{th}}(T_g - T_{\text{amb}})\) avec l'exemple PLA / ABS ; durée minimale par couche ; réticulation des résines ; fenêtre de température du PA12 ; tableau défaut / cause / remède. Méthode 6 et exercice 04 (nouvelle question) complétés. Cartes. |
| **Commentaire** : **contraintes technologiques et économiques** | S2 | §3, §11, §13 | ✅ | Durées chiffrées selon le procédé au §13. |
| **Commentaire** : **influence du procédé sur la géométrie** des pièces | S2 | §1, §8 à §10 | ✅ | Voir les règles de conception. Simulateur : marches, porte-à-faux, dôme. |
| **B2** Intégrer ou modifier une pièce dans un assemblage à l'aide d'un **modeleur volumique 3D** · esquisse (contrainte, robustesse, paramétrage), fonctions (ajout et enlèvement de matière) | S2 | §1 | ❌ (aucun chapitre) | Nouvelle sous-partie du §1 « Le modèle volumique : esquisses, contraintes et fonctions ». Définition de l'**esquisse robuste**. Contraintes d'assemblage renvoyées vers `liaisons` §7. Exigences pour l'impression : volume fermé, épaisseurs paramétrées. Première étape de la méthode 1. Carte. |
| **G2** Évaluer la capacité d'un procédé à réaliser une **pièce métallique** · procédés additifs | S3 | §5 | ✅ (déjà signalé « 2ᵉ année ») | Signalement gardé. Cartes 17 à 20 : préfixe « Hors programme en PTSI (vu en 2ᵉ année) ». |
| **G2** Choisir et ordonnancer des procédés (critères de choix) | S3 | §11 | ✅ (signalé) | Renvoi à « Triptyque produit–procédé–matériau ». |
| **G1** Réaliser tout ou partie d'un **prototype** (prototypage rapide) | S4 | §11 | ✅ (cité) | Signalé « vu en avance » dans le bloc programme. |
| Frittage conventionnel (métallurgie des poudres) | — | Pour aller plus loin | ✅ (signalé culture) | Cartes 1 à 6 : préfixe « Hors programme en PTSI (pour aller plus loin) ». |

### Inventaire du programme : `trtherm` (« Traitements thermiques », SI, préfixe `tth`)

Source : programme de sciences industrielles de l'ingénieur PTSI-PT (2021), texte `si.txt`.
Base : commit `29f2079` (bloc « AU PROGRAMME · PT », §1 à §6 + « Pour aller plus loin », 5 méthodes + pièges,
7 exercices dont 1 « Concours PT », 30 cartes, pas de simulateur).

#### Constat principal

**Aucune capacité de ce chapitre n'est de 1ʳᵉ année.** Les traitements thermiques des aciers relèvent de la
compétence G2 « Industrialiser un produit », capacité « Évaluer la capacité d'un procédé à réaliser une pièce
métallique », au semestre **S3** (2ᵉ année), avec ce commentaire : « Les traitements thermiques des aciers se
limitent aux aspects fonctionnels. L'étude des phénomènes métallurgiques est exclue. » Les essais de dureté et de
résilience relèvent de A5 (S3) ; les désignations normalisées des matériaux ne sont pas au programme.
Le chapitre est rangé en 1ʳᵉ année avec les autres procédés : c'est une **avance de culture technique**, non
exigible en PTSI, remobilisée en 2ᵉ année dans `ppm` (« Triptyque produit–procédé–matériau », §2 essais, §7
procédés). La métallurgie (diagramme fer-carbone, courbes TRC, martensite) est **hors programme en PTSI comme en
PT** : regroupée en fin de cours, « pour aller plus loin ».

Chapitres voisins (renvois, pas de doublon) : `cristallin` (physique-chimie PTSI 4.3 : variétés allotropiques du
fer, sites interstitiels de la maille CFC, insertion du carbone) ; `deform` (écrouissage, recristallisation) ;
`usinage` (rectification) ; `assemblage` (soudage) ; `cnd` (contrôle des fissures) ; `ppm` (essais, procédés) ;
`oemcond` (effet de peau, physique de 2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité (texte du programme, abrégé) | Sem. | § du cours | État de départ | Ce qui a été fait |
|---|---|---|---|---|
| G2 · Traitements thermiques des aciers : **principes physiques** | S3 | §1 à §4 | 🔶 (les trois réglages d'un cycle, sans effet du milieu de trempe ; profondeur de diffusion et effet de peau seulement cités) | §1 : sévérité des milieux de trempe et son prix (déformations, tapures) ; §3 : loi de profondeur \(e \approx k\sqrt t\) (ordre de grandeur, non exigible) avec exemple chiffré ; §4 : épaisseur de peau \(\delta\) en formule (physique de 2ᵉ année, fournie) et application chiffrée |
| G2 · **Matériaux associés** | S3 | §2, §3, §4, §5 | ✅ | Tableau « deux aciers, plusieurs états » (§2) qui chiffre la trempabilité (limite d'élasticité minimale selon le diamètre) ; nuances signalées non exigibles |
| G2 · **Caractéristiques mécaniques modifiées** par les traitements volumiques (trempe, revenu, recuit) | S3 | §2 | 🔶 (tableau qualitatif ; revenu en deux phrases ; recuits non distingués) | Courbe de revenu (schéma interactif `tth-revenu`, figure fixe de repli) : dureté, résistance estimée, usinabilité, zone de revenu évitée ; les trois recuits (complet, de détente, de recristallisation) ; ordres de grandeur chiffrés |
| G2 · ... et surfaciques (trempe superficielle, cémentation, nitruration) | S3 | §3, §4, §5 | ✅ | Durées et profondeurs chiffrées (§3), choix de la fréquence d'induction (§4) |
| G2 · **Domaines d'application** | S3 | §5 | ✅ | inchangé (relu) |
| G2 · **Règles de conception** | S3 | §6 | ✅ | inchangé (relu) ; renvoi au nouveau §7 pour la spécification de la profondeur |
| A5 · Propriétés caractérisées par les **essais de dureté** (et de résilience) | S3 | §7 (nouveau) | ❌ (renvoi à `ppm` seulement) | §7 « Contrôler un traitement : la dureté » : Vickers (formule, exemple), Rockwell C, Brinell, table de correspondance HV–HRC, estimation \(R_m \approx 3{,}2\,HV\), profil de dureté et profondeurs conventionnelles (cémentation, trempe superficielle, nitruration), contrôle sur éprouvette témoin |
| G2 (commentaire) · étude des phénomènes métallurgiques **exclue** | — | Pour aller plus loin | ✅ (déjà regroupée en fin de cours) | Complétée et toujours signalée : diagramme fer-carbone simplifié (figure), courbe TRC (schéma interactif `tth-trc`, figure fixe de repli), dureté de la martensite selon le carbone ; liens avec `cristallin` |
| A5 (commentaire) · désignations normalisées **non exigibles** | — | partout | ✅ | Rappel dans le bloc programme ; énoncés d'exercices qui décrivent l'acier (« non allié à 0,45 % de carbone ») avant de le nommer |

Hors programme signalé sur place : titre « Pour aller plus loin » (métallurgie), mentions « ordre de grandeur,
non exigible » (lois de profondeur, épaisseur de peau, relation dureté–résistance), titres des exercices et de la
méthode qui lisent une courbe TRC, préfixe « Hors programme en PTSI et en PT (pour aller plus loin) : » des
cartes de métallurgie.

### Inventaire programme ↔ chapitre `trsurf` (Traitements de surface, culture technologique)

Programme officiel PTSI-PT 2021 : sciences industrielles (lignes S1 à S4) et physique-chimie (PTSI 4.4.2,
PT 6.3 et 6.4). **Aucune capacité exigible ne porte sur les revêtements, les dépôts, la conversion ou le
grenaillage** : le programme de SI ne cite, en G2 (S3), que les traitements thermiques des aciers, volumiques
et surfaciques (trempe superficielle, cémentation, nitruration), traités dans `trtherm`. Le chapitre reste
donc de la **culture technologique** ; il s'appuie sur des capacités exigibles ailleurs, auxquelles il renvoie.
Base : commit `29f2079` (4 §, 2 méthodes + pièges, 4 exercices dont 1 « Concours PT », 20 cartes).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité ou notion (texte du programme, abrégé) | Sem. / chapitre de référence | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|---|
| **G2** Évaluer la capacité d'un procédé à réaliser une pièce métallique · traitements thermiques des aciers **surfaciques** (trempe, cémentation, nitruration) : caractéristiques modifiées, domaines, règles de conception | S3 · `trtherm` §3 à §6 | §5 (renvoi, situation) | 🔶 (nitruration citée comme « côté thermochimique » sans renvoi précis) | **Nouveau §5** : diffusion et trempe superficielle situées parmi les traitements de surface (épaisseur, dureté, température), renvoi à `trtherm` ; aucun doublon des règles de conception. |
| **G2** Critères de choix des procédés (forme, matériau, coût, série, **impact environnemental**) ; **A5** justifier le choix d'un matériau et/ou d'un procédé | S3 · `ppm` | §8 | 🔶 (choix par objectif seulement, en 4 lignes) | **Nouveau §8** « Choisir un traitement » : besoin, contraintes (substrat, température du procédé et revenu, cotes, géométrie, série), environnement et santé (Cr(VI), cadmium, COV, effluents), place dans la gamme ; tableau besoin → solutions ; méthodes 1 et 7. |
| **PC PTSI 4.4.2** Oxydants, réducteurs, demi-équations ; nombre d'oxydation ; prévoir le caractère favorisé d'une réaction à partir des \(E^\circ\) (règle du γ, \(K^\circ\)) | S1-S2 (exigible) · `oxred` §1, §2, §4 | §3, §6 | ❌ (« moins noble » jamais relié aux potentiels standard) | §3 : demi-équations de la corrosion du fer, échelle des \(E^\circ\) des métaux usuels, règle du γ et \(K^\circ\) (Zn/Fe²⁺, Fe/Sn²⁺) ; §6 : \(n\) lu sur le nombre d'oxydation (Cr(VI) → Cr). Méthode 2, exercice 04. |
| **PC PT 6.4** Corrosion uniforme et de deux métaux en contact ; protection par **revêtement**, **anode sacrificielle**, courant imposé ; **passivation** | 2ᵉ année · `electrochimie` §7 à §9 | §3 | ⚠️ (protection barrière / sacrificielle présentée sans dire où elle est exigible) ; 🔶 (revêtement plus noble rayé, passivation, rapport des surfaces absents) | §3 réécrit en aperçu signalé « Hors programme en PTSI (vu en 2ᵉ année) » : trois modes (barrière, sacrificiel, passivation), revêtement plus noble rayé (corrosion concentrée), piège des \(E^\circ\) (aluminium, chrome passivés), rapport des surfaces, anode sacrificielle et courant imposé en une ligne avec renvoi. Figure refaite (deux cas). Méthode 3, exercices 02 et 04. |
| **PC PT 6.3** Électrolyse : déterminer la **masse de produit formé**, le **rendement faradique** | 2ᵉ année · `electrochimie` §6 | §6 | ❌ | **Nouveau §6** « Estimer une épaisseur déposée » (signalé « vu en 2ᵉ année ») : établi avec les seuls outils de 1ʳᵉ année (demi-équation, \(Q = I\,\Delta t\), \(F\)) ; densité de courant, rendement faradique, hydrogène et fragilisation, effet de pointe. Méthodes 4 et 5, exercices 05 et 07. |
| États de surface : rugosité \(R_a\) (définie dans `cotation`, rugosité théorique en usinage dans `ppm` §9) | 2ᵉ année (cotation, usinage) | §7 | ❌ (polissage cité en une ligne) | **Nouveau §7** : \(R_a\), \(R_t\), profil en dents de scie \(R_a = R_t/4\), ordres de grandeur par procédé, effets (fatigue, frottement, étanchéité, adhérence, corrosion), finitions (rectification, rodage, polissage, galetage), revêtement mince qui recopie la rugosité. |
| Culture : revêtements et dépôts (électrolytiques, nickel chimique, galvanisation, anodisation, conversion, PVD/CVD, peinture, poudre, cataphorèse) | — | §2 | 🔶 (une liste de 5 lignes, sans principe ni ordre de grandeur) | §2 réécrit : principe de chaque famille, schéma de la cuve d'électrolyse, épaisseurs, températures, usages ; préparation de surface ; tableau de repères. |
| Culture : grenaillage de précontrainte, galetage | — | §4 | ✅ (principe) ; 🔶 (ni ordre de grandeur, ni limites) | §4 complété : profil des contraintes résiduelles (figure), superposition avec la contrainte de service, limites (relaxation à chaud, surcharge), décapage ≠ précontrainte, galetage. Exercice 03, Concours partie B. |
| Culture : situer les traitements (épaisseur, dureté, température) | — | §5 | ❌ | Figure « échelle des épaisseurs » (12 traitements, échelle logarithmique) et tableau dureté / température. Méthode 7. |
| Culture : épaisseur ajoutée et cotation (cote avant traitement) | `cotation` (1ʳᵉ année) | §8 | ❌ | Règle de l'épaisseur par face (\(2e\) sur un diamètre, moitié vers l'intérieur pour l'anodisation) ; méthode 6, exercice 08. |

Points de vigilance relevés (hors de mon périmètre) :
- `electrochimie` §9 donne « au moins 12 % de chrome » pour un inox, `eph` « au moins 10,5 % » (seuil de la
  norme) : le présent chapitre écrit « au moins 10,5 % (souvent 12 % et plus) ».

### Inventaire du programme : « Contrôle non destructif (culture, hors programme) » (`cnd`, SI, préfixe `cnd`)

Programme de SI PTSI-PT (2021) lu en entier : **aucune ligne ne cite le contrôle non destructif**, en
1ʳᵉ comme en 2ᵉ année. Le seul « contrôle » du programme de SI est le contrôle de **conformité
géométrique et dimensionnelle** (G2, S3 : dispositifs de contrôle, nuages de points, méthodes
d'association), traité en 2ᵉ année dans `ppm` §10. Le chapitre reste donc de la **culture
technologique** ; il s'appuie sur des capacités exigibles d'autres chapitres (physique de PTSI surtout),
auxquels il renvoie au lieu de les refaire.

| Capacité (texte du programme, abrégé) | § du cours | État avant | Ce que j'ai fait |
|---|---|---|---|
| **Physique 1.6** : onde progressive \(f(t-x/c)\), célérité, **retard temporel** (exigible PTSI, chapitre `ondes` §2) | §3, §5 | 🔶 seulement \(p=ct/2\) donné | §5 nouveau : temps de vol, écho de fond, mesure d'épaisseur, étalonnage de \(c\), A-scan ; renvoi à `ondes` §2 (pas de doublon) |
| **Physique 1.6** : relation \(\lambda=c/f\), ordres de grandeur des fréquences acoustiques (ultrasons) (`ondes` §1, §3) | §5 | ❌ | §5 : longueur d'onde dans l'acier, plus petit défaut détectable, compromis résolution / atténuation |
| **Physique 1.6** : milieu dispersif ou non ; célérités (ordres de grandeur) | §5 | ❌ | tableau des célérités (ondes longitudinales et transversales, acier, aluminium, eau, air, plexiglas) |
| **Physique (optique)** : lois de Snell-Descartes (`optgeo` §3, §4) | §5 | ❌ | traducteur d'angle : application qualitative, calcul de l'angle d'incidence en « pour aller plus loin » (exercice 5) |
| **Physique 1.7.5** : expliquer l'origine des **courants de Foucault** et en citer des exemples d'utilisation (exigible PTSI, `induction` §10) | §3, §6 | 🔶 une phrase | §6 nouveau : principe, effet sur l'impédance de la sonde, usages (fissures, corrosion, revêtements, conductivité) ; renvoi à `induction` §10 |
| **Physique 1.7.4** : circuits couplés en régime sinusoïdal, impédance ramenée \(\underline Z_e=R_1+jL_1\omega+M^2\omega^2/(R_2+jL_2\omega)\) (`induction` §6) | §6 | ❌ | modèle de la sonde comme deux circuits couplés (§6, exercice 7) |
| **Physique 3 (thermo)** : distinguer conduction, convection, rayonnement | §7 | ❌ | thermographie (caméra infrarouge, thermographie active) |
| **Physique PT (2ᵉ année)** : effet de peau, \(\delta=\sqrt{2/(\mu_0\sigma\omega)}\) (`oemcond` §4) | §6 | ❌ | encadré « Hors programme en PTSI (vu en 2ᵉ année) » : \(\delta=1/\sqrt{\pi f\mu\sigma}\), tableau à 100 kHz, profondeur sondée ≈ 3δ, choix de la fréquence |
| **Physique PT (2ᵉ année)** : diffusion thermique, \(\tau\sim L^2/a\) (`diffth` §5) | §7 | ❌ | ordre de grandeur du temps d'apparition d'un défaut en thermographie (hors programme en PTSI) |
| **SI G2 (S3)** : procédés (moulage, soudage, traitements thermiques), **défauts** associés (`moulage` §4, `assemblage` §4, `trtherm`) | §1 | 🔶 liste de défauts sans origine | §1 : tableau des défauts (origine, position, forme), renvois aux chapitres des procédés |
| **SI G2 (S2)** : mise en forme des composites | §1, §7 | ❌ | délaminage, décollement : ultrasons et thermographie |
| **SI G2 (S3)** : contrôler la conformité géométrique et dimensionnelle (2ᵉ année, `ppm` §10) | §4 | ✅ complémentarité citée | gardé, renvoi précis à `ppm` §10 |
| **SI D2 (S2, S3)** : choisir la grandeur à mesurer ; justifier le choix d'un capteur ou d'un appareil (`capteurs` §9) | §4 | 🔶 trois critères | §4 : démarche de choix (matériau, position, orientation, taille, géométrie, cadence, sécurité, coût), tableau comparatif des six méthodes |
| **SI D3 (S2)** : identifier les erreurs de mesure et de méthode (`capteurs` §12) | §5 | ❌ | erreur de célérité (étalonnage), zone morte, résolution en profondeur |
| **Culture (hors des deux programmes)** : ressuage, magnétoscopie, ultrasons, radiographie, courants de Foucault, thermographie ; impédance acoustique, loi d'atténuation des rayons X | §2 à §7 | ⚠️ cadre déjà honnête (notice « hors programme ») | bloc « AU PROGRAMME · PTSI » créé ; chaque notion hors programme signalée sur place ; thermographie ajoutée (§7) |

#### Erreurs ou faiblesses corrigées dans l'existant

- §3 rangeait les courants de Foucault parmi les méthodes « volumiques » : ils ne sondent que la surface et
  la sous-surface (épaisseur de peau) ; précisé.
- Cartes : « ultrasons pour matériaux denses » (vague : il faut un matériau qui transmet les ultrasons et un
  couplant) ; radiographie « plus sombre sur l'image » (vrai sur un film, inversé sur bien des écrans) ;
  méthodes de surface sans les courants de Foucault ; CND limité « après l'obtention » (il sert aussi en
  maintenance).
- Figures : libellés à 8,5 px (illisibles, repli en défilement) → figures redessinées à 13 px.
