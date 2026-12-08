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
