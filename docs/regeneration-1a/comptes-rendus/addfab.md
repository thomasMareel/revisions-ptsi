# Régénération 1A : `addfab` (Fabrication additive), lot SI-4

Base : `29f2079`. Livré par `livrer.sh` : commit `ace7934` (4 fichiers, +906 / −48). Fichiers modifiés :
- `chapitres/addfab.html` ;
- dans `index.html` : le paquet `fadCards`, le panneau `fad-simu` et une ligne de la région SIMU (`#fad-canvas{ --h:600px; }`) ;
- `chapitres/interactif/addfab.js` (nouveau) ;
- `fiches/src/addfab.html` (nouvelle).

## Cours (11 § → 13 §, plus « Pour aller plus loin »)

- **Bloc « AU PROGRAMME · PTSI »** réécrit capacité par capacité. Il couvre :
  - G2 S2, pièce plastique et pièce composite : domaines d'application et règles de conception ;
  - les commentaires du programme : phénomènes physiques, contraintes technologiques et économiques, influence sur la géométrie ;
  - B2 S2 (modeleur volumique) ;
  - ce qui est vu en avance, en S3 et S4 (métal, choix et ordonnancement, prototype) ;
  - le frittage conventionnel, signalé hors programme.
- **§1**, nouvelle sous-partie « Le modèle volumique : esquisses, contraintes et fonctions ». Contenu :
  - esquisses contraintes et paramétrées, fonctions d'ajout, d'enlèvement et d'habillage, arbre de construction ;
  - définition de l'**esquisse robuste** ;
  - volume fermé pour l'impression ;
  - formule \(N = H/h\), exemple facettes et couches.
- **§8** : encadré sur la convention d'angle des logiciels de tranchage (\(90° - \alpha\)).
- **§10** :
  - figure du contour à mi-couche (écart \(\pm c/2\)) et « Où passe la surface voulue ? » ;
  - sous-partie « Surfaces courbes et épaisseur de couche variable » : \(c(z) = h\,z/R\) ; dôme de 20 mm en 72 couches au lieu de 100, soit −28 %.
- **Nouveau §12 « Phénomènes physiques, retrait et défauts »** :
  - soudure des cordons au-dessus de \(T_g\) ;
  - retrait \(\Delta L/L = \alpha_{\text{th}}(T_g - T_{\text{amb}})\), plaque de 150 mm : PLA 0,37 mm, ABS 1,1 mm ;
  - durée minimale par couche ;
  - réticulation des résines ;
  - fenêtre 150–180 °C du PA12 ;
  - tableau défaut / cause / remède.
- **Nouveau §13 « Choisir l'orientation : un compromis chiffré »** :
  - \(H = L\sin\theta + e\cos\theta\) ;
  - durées \(t \approx N t_c\) (poudre) et \(\sum \max(1{,}25\,V_k/Q\,;\,t_{\text{min}})\) (fil) ;
  - figure du barreau incliné avec ses supports ;
  - tableau à quatre orientations du tirant du §7 (hauteur, couches, supports, durées en fil et en poudre, sécurité) ;
  - démarche en cinq étapes.
- Toutes les valeurs ont été recalculées (scripts dans `calc/`). Formules longues coupées pour le téléphone (§3, §12, exercices 04, 07, 09).
- Aucune erreur de calcul trouvée dans la base. En revanche, des cartes relevant de la 2ᵉ année ou de la culture n'étaient pas signalées (voir « Cartes »).

## Méthodes, exercices, cartes

- **Méthodes 10 → 10** :
  - M1 : première étape « modèle volumique fermé, esquisses contraintes, paramètres » ;
  - M4 : étape « chiffrer deux ou trois orientations » ;
  - M6 : étape sur le retrait ;
  - M7 : étape sur les surfaces courbes et les couches variables ;
  - les deux « Piège » regroupés en un encadré final « Pièges classiques » de six points.
- **Exercices 12 → 12**, chacun avec une nouvelle question :
  - 04 : retrait ABS / PETG ;
  - 06 : orientation de la pièce en J ;
  - 07 : pied de lampe hémisphérique en couches variables, 150 couches → 108.
- **Cartes 36 → 45**, les neuf nouvelles en fin de paquet : esquisse robuste, \(N\) et durée, contour à mi-couche, dôme, retrait, soudure, photopolymérisation, PA12, orientation.
- Cartes corrigées sur place, sans changer de rang :
  - 1 à 6 (frittage) : préfixe « Hors programme en PTSI (pour aller plus loin) » ;
  - 17 à 20 et 33 (métal) : préfixe « (vu en 2ᵉ année) » ;
  - 12 : mention de la poudre métallique précisée ;
  - 1, 2, 4, 8, 9, 12 et 16 : réponses retouchées, questions inchangées (aucune perte de progression). Ces cartes étaient mal rendues par `flashPretty` : « métal/céramique », « fondre/usiner » et « précision/état » s'affichaient en fractions italiques, « PA12 » en italique ; des mots étaient en capitales (« COUCHE PAR COUCHE », « SOUS », « DIFFUSION »).

## Simulateur `drawFad` (nouveau, `chapitres/interactif/addfab.js`), 3 cas

| Cas | Ce qu'il montre | Réglages |
|---|---|---|
| « Face inclinée » | escalier vu de près (hauteur \(c\), enveloppes \(\pm c/2\)) et surplomb (débord \(d\) comparé à \(w/2\)) ; graphe de \(c(\alpha)\) et \(d(\alpha)\) avec l'angle limite | \(h\), \(\alpha\), \(w\) |
| « Profil courbe » | dôme de rayon \(R\) en couches, loupe du sommet, écart signé exact le long du profil ; nombre de couches constantes ou variables | \(h\), \(R\), convention de contour (mi-couche, intérieur, extérieur) |
| « Orientation » | tirant du §7 incliné de \(\theta\) : couches, supports, poudre, hauteur \(H\) ; graphe de la durée selon \(\theta\) | \(\theta\), \(h\), procédé (fil ou poudre) |

- Badge et mesures comparés aux valeurs du cours (vérifié : 41,6°, 72 couches, 46,9 mm / 235 couches / 2,2 cm³ / ≈ 30 min).
- Mise en page proportionnelle à la hauteur de la toile, étiquettes directes au téléphone ; vérifié en clair, en sombre et au téléphone.

## Fiche

`fiches/src/addfab.html`, `data-annee="1"`. Composition : ✓, **3 pages**, la dernière remplie aux trois quarts (le chapitre a 13 §). Contenu :
- bandeau de six relations, puis la chaîne numérique ;
- un bloc par § exigible (§5 « métal » omis : 2ᵉ année) ;
- pièges classiques.

## Contrôles

| Contrôle | Résultat |
|---|---|
| `node tools/chapitres.js` | à jour |
| `validate.py` | seulement les messages de fiches (registre non régénéré, fiches des autres chapitres du lot) et `usinage : drawFn 'drawUsi'` (voir les points d'attention) |
| `check_js.py` | 20 blocs, 0 erreur |
| `node --check addfab.js` | OK |
| suite `site --chapitres=addfab` | tout est vert pour addfab : 6 panneaux, 45 cartes, simulateur peint en clair et en sombre, aucune erreur console ; seul échec : `drawUsi` |
| suite `mobile --chapitres=addfab` | tout est OK (16 contrôles, 0 débordement) |
| suite `interactions --chapitres=addfab` | tout est OK, simulateurs et schémas à la demande compris |
| `apercu-chapitre.js addfab` (ordinateur, tous les onglets) | ✓ sans avertissement |
| `apercu-chapitre.js addfab --telephone` | ✓, infos seulement : figures et tableaux défilants, voulus |

## Points d'attention

- **B2 (modeleur volumique)** n'était couvert par aucun chapitre. Je l'ai placé au §1 d'`addfab`, où le modèle ouvre la chaîne numérique. L'intégrateur jugera s'il faut un renvoi depuis `conception` ou un autre chapitre.
- **Conventions de modèle, annoncées dans le cours** : \(t_{\text{min}} = 5\) s par couche, facteur 1,25 pour les déplacements à vide, supports remplis à 20 %. Règle prudente pour la sécurité : dès que l'effort sort du plan des couches, on prend la résistance à travers les couches, d'où \(s = 1{,}1\) à 30°, 45° et 90°.
- **`drawUsi`** : échec de `validate.py` et de la suite `site` qui ne vient pas d'`addfab`. Le chapitre `usinage` déclare ce simulateur alors que son fichier `chapitres/interactif/usinage.js` n'existe pas encore (autre rédacteur du lot). L'erreur était déjà là à la base.
