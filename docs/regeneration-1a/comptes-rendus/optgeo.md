# Rapport — régénération 1A : optgeo (Optique géométrique — Les bases), lot PC-2

Base : commit 25d3560. Inventaire : `docs/programme-ptsi/physique-chimie/optgeo.md`.

**Cadre et répartition**

- Programme PTSI 2021, partie 1.1 « Formation des images » (sources, modèle et limites, Snell-Descartes, stigmatisme, miroir plan, conditions de Gauss, fibre à saut d'indice), texte introductif (concept de modèle) et capacités expérimentales liées (spectromètre à fibre, goniomètre, goniomètre à réseau, risque optique).
- Lentilles minces, œil, appareil photographique, banc d'optique, lunette et collimateur : chapitre `optique`, renvoyé depuis le bloc « AU PROGRAMME » et le §9. Le stigmatisme, le miroir plan et les conditions de Gauss restent ici (§5 à §7) : `optique` s'appuie dessus.

**Ajouts au cours (§1 à §8 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit au plus près du programme, capacités expérimentales comprises, avec les renvois.
- §1 : spectre d'absorption ; caractériser une source (nature du spectre, maximum, largeur Δλ₀, quasi monochromatique si Δλ₀ ≪ λ₀) ; c = 2,998 × 10⁸ m·s⁻¹.
- §2 : loi de Cauchy (fournie) ; nouvelle sous-partie « Ce qu'est un modèle, et son domaine de validité » (tableau des quatre modèles de la lumière, encadré du domaine de validité).
- §3 : décalage d'une lame à faces parallèles en formule. §4 : réfractomètre (n = N sin iℓ).
- §8 : ON ≈ n₁√(2Δ) pour un faible écart d'indice, avec un exemple ; formule de δt sur deux lignes.
- **§9 nouveau « En TP : spectres, angles et sécurité »** :
  - spectromètre à fibre : principe, résolution, réglages, transmission, exemple chiffré ;
  - goniomètre : lectures, vernier, pointé, angle d'un prisme par autocollimation ;
  - goniomètre à réseau : relation fournie (établie en 2ᵉ année), protocole des ordres ±1, exemple de la raie verte du mercure avec son incertitude ;
  - vérification de la loi de la réfraction au demi-cylindre, avec régression ;
  - sécurité : classes des lasers, ordre de grandeur, gestes, LED et lampes.
- Pour aller plus loin (prisme) : mesure de A et Dm au goniomètre, loi n(λ₀).

**Erreurs corrigées**

- §2 : l'élargissement d'un faisceau à travers un trou de 5 mm valait 2θD ≈ 0,5 mm, et non 0,25 mm.
- Carte 1 : « m/s » s'affichait en fraction italique ; réécrite en `\( … \)`. Rendu retouché aussi pour les cartes 26 (coupure de ligne) et pour deux nouvelles cartes (raies du mercure, 1 mW).
- Simulateur, mode fibre :
  - le débit était donné par 1/(2Δt), alors que le cours dit 1/δt ;
  - l'indice de gaine était plafonné en silence à 1,49 alors que le curseur partagé montrait jusqu'à 2 ;
  - la notation Δt est devenue δt, comme dans le cours.
- Toutes les valeurs numériques du cours, des méthodes et des exercices ont été recalculées. Aucune autre erreur n'a été trouvée.
- Formules qui défilaient au téléphone : coupées en `aligned` ou en phrases dans le cours, les méthodes et les exercices. Il ne reste que des figures SVG et deux tableaux.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Méthodes | 10 | 10 + « Pièges classiques » | Méthodes 9 et 10 fusionnées (cône d'acceptance et dispersion intermodale). Nouvelle méthode 10 « Mesurer une longueur d'onde au goniomètre à réseau ». Les trois notices « Piège » éparses sont regroupées en fin de panneau. |
| Exercices | 12 | 12 | Exercice 3 enrichi : réfractomètre, teneur en sucre, incertitude. Exercice 11 : partie C « mesures au goniomètre » (autocollimation, minimum de déviation, incertitude sur n). |
| Cartes | 26 | 44 | 18 ajoutées en fin de paquet. Cartes 1 et 26 : réponse retouchée. `migration.js` : 26/26 états conservés. |

**Simulateur `drawOg`** (`chapitres/interactif/optgeo.js`, panneau `og-simu`, toile `--h:520px`) : réécrit, cinq cas.

- **Spectres** (nouveau, par défaut) :
  - huit sources : corps chaud de 1 500 à 10 000 K (loi de Planck), LED rouge, bleue et « blanche », lampes au sodium et au mercure, tube à hydrogène, laser He-Ne ;
  - bande du spectre observé sur un écran noir, couleurs calculées par `rgbLambda` ;
  - curseur λ₀ qui donne la couleur, ν, puis n et λ dans un verre crown.
- **Dioptre plan** :
  - un rayon fléché, avec les angles i₁, i₁′ et i₂ ;
  - traits épaissis selon la proportion réfléchie (Fresnel, hors programme, signalé) ;
  - graphe i₂(i₁) avec la diagonale, l'angle limite, la zone de réflexion totale et la réfraction limite ;
  - plus aucune mesure « — ».
- **Profondeur apparente** : étiquettes lisibles.
- **Miroir plan** :
  - objet étendu AB et image A′B′ ;
  - partie de l'objet vue, rayons utiles ;
  - hauteur de miroir utile, égale à h/2 quand l'objet est à la place de l'œil ;
  - champ de vision.
- **Fibre** :
  - indice de gaine propre au cas, débit D ;
  - rayons axial et limite, cône d'acceptance ;
  - impulsions émises et reçues (étalement uniforme sur δt) ;
  - badge D ≤ 1/δt ou chevauchement.
- Vérifié sur ordinateur et au téléphone, en clair et en sombre, avec des réglages extrêmes : aucune erreur JS.

**Fiche** : `fiches/src/optgeo.html`, `data-annee="1"`, 2 pages. La composition `--apercu` donne ✓ et les pages ont été regardées. Le registre `window.__FICHES` n'a pas été régénéré : c'est le travail de l'intégrateur.

**Contrôles**

- `chapitres.js` : OK.
- `validate.py` : seuls restent les messages du registre des fiches.
- `check_js.py` : 0 bloc en erreur. `node --check` : OK.
- `apercu-chapitre.js optgeo`, sur ordinateur et au téléphone : ✓ aucun problème.
- Suite `site` limitée à `optgeo` : OK.
- Suite `mobile` limitée à `optgeo` : OK au second passage. Au premier, un seul contrôle a échoué : un chronométrage sans lien avec le chapitre (ouverture de la page Chapitres en 280 ms au lieu de 250 ms, mesurée sur `oscelec`), alors que la machine était chargée (charge ≈ 13).
- Migration des cartes (`migration.js`) : 26/26 états conservés.

**Points d'attention**

- La relation du réseau est présentée comme fournie : la capacité expérimentale « goniomètre à réseau » est de 1ʳᵉ année, mais la relation n'est établie qu'en 2ᵉ année.
- La loi de Planck et la loi de Cauchy ne servent qu'au tracé du simulateur et à ses affichages. Elles ne sont pas exigées.
- Les questions 1 et 2 de l'exercice 3 recoupent la partie A de l'exercice « Concours PT ». Elles sont gardées : ce sont des exercices existants et justes.
