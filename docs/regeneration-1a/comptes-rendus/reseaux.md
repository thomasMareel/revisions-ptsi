# Rapport — régénération 1A : `reseaux` (Réseaux de communication, SI, préfixe `rsx`)

Le cours couvre maintenant toutes les lignes du programme S2 sur les réseaux, plus le débit de communication de F3 (S4). Le détail ligne par ligne est dans `inventaire.md`.

## Cours (`chapitres/reseaux.html`)

Les § existants sont gardés, et il y a un nouveau **§9 « Architectures matérielle et fonctionnelle »** :
- coupleur (contrôleur et émetteur-récepteur) ;
- répéteur, concentrateur, commutateur, routeur, passerelle ;
- modes d'échange ;
- niveaux d'un réseau industriel ;
- figure 7 et un exemple de lecture d'une architecture.

Ajouts dans les § existants :
- **§2** : tableau des topologies et point unique de défaillance.
- **§3** : caractéristiques d'un canal (bande passante, atténuation en dB, bruit, propagation, \(D = R\log_2V\), \(R \le 2B\)), transmission différentielle, figure 2 interactive (bande passante et bruit).
- **§4** : tolérance sur les horloges d'une UART.
- **§5** : formules du multiplexage temporel et fréquentiel, exemples MIC et Wi-Fi, arbitrage CAN.
- **§6** : codage (binaire, hexadécimal, complément à deux), contrôle d'erreur, trame I²C décodée.
- **§7** : masque IP, trame Ethernet décodée, traversée d'un routeur.
- **§8** : débit utile et taux d'occupation.

Le hors-programme est regroupé en fin de cours. Côté forme :
- espaces insécables entre nombre et unité (≈ 320) ;
- les 7 tableaux du cours sont mis dans un cadre défilant, pour éviter que tout le § défile au téléphone ;
- deux formules sont coupées pour tenir sur un téléphone.

## Méthodes, exercices, cartes

| | Avant | Après |
|---|---|---|
| Méthodes | 8 | 10 |
| Exercices | 8 | 11, dont « Navette autonome » (Concours PT, 3 parties) |
| Cartes | 30 | 43 |

- Les 13 cartes nouvelles sont ajoutées en fin de paquet.
- Les cartes 36, 38 et 43 sont corrigées à leur rang.
- Les CRC Modbus des exercices et du simulateur ont été recalculés et concordent.

## Simulateur `drawRes` (`chapitres/interactif/reseaux.js`)

Il a 5 modes :
- **trame** : 6 exemples (radio, Modbus requête et réponse, I²C, CAN, Ethernet et IP), champs cliquables, binaire, hexadécimal ou décimal, bit altéré et contrôle d'erreur ;
- **liaison série** : format, décalage d'horloge, parité ;
- **débit** : occupation de la période ;
- **multiplexage temporel** ;
- **multiplexage fréquentiel**.

Les couleurs viennent du thème (vérifié en clair et en sombre). Le simulateur a un gabarit étroit pour le téléphone et 22 scénarios ont été vérifiés sur ordinateur et téléphone.

## Fiche (`fiches/src/reseaux.html`, `data-annee="1"`)

Composée « ✓ », **3 pages**, la dernière remplie à environ 80 %.

## Contrôles

- `check_js` : 0 bloc en erreur.
- `node --check` : OK.
- `validate.py` : seuls les messages de registre des fiches, plus `drawCvs` et `drawCap` absents (chapitres `cvs` et `capteurs`, onglets préparés dans la base, hors de ce lot).
- Suite `site` : un seul échec, ce même contrôle `drawCvs`/`drawCap` ; tout le reste est vert pour `reseaux`, simulateur en clair et en sombre compris.
- Suite `mobile` : OK.
- Suite `interactions` : TOUT EST OK.
- Aperçu ordinateur et téléphone : ✓, captures regardées. Seule info au téléphone : le tableau des topologies défile, ce qui est voulu.

## Livraison

Commit `d8fdab9` « régénération 1A : reseaux », fait par `livrer.sh` sur la base `2a4c891`. 4 fichiers : `index.html`, `chapitres/reseaux.html`, `chapitres/interactif/reseaux.js`, `fiches/src/reseaux.html`.

## Points d'attention

- La fiche fait 3 pages : le programme est large et les tableaux de référence (réseaux, topologies, équipements) ont été gardés.
- L'intégrateur doit lancer `node tools/fiches.js --site` après la fusion.
