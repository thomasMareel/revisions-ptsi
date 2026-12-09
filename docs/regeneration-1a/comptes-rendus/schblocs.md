# Rapport — régénération 1A : `schblocs` (préfixe `sb`), lot SI-2, base `7a4c5a5`

## Ajouté ou corrigé

- **Cours** : § 1 à 8 gardés, avec leurs numéros et leurs titres (la vidéo `video/slci/ch2` suit les § 1 à 4) ; un § 9 a été ajouté.
  - **Bloc « Au programme »** : renvois aux nouveaux contenus ; la superposition renvoie au § 4 et la linéarisation à `slci`.
  - **§ 1** : grandeurs d'entrée (consigne choisie, perturbations subies) et grandeur de sortie.
  - **§ 2** :
    - orientation des blocs et causalité ;
    - sommateur à plus de deux entrées ;
    - équations du MCC mises en `aligned`.
  - **§ 3** :
    - permutation et fusion de sommateurs successifs ;
    - glissement d'un point de prélèvement ;
    - interdiction de faire passer un prélèvement de l'autre côté d'un sommateur ;
    - **figure des équivalences** (SVG fixe) ;
    - **schéma interactif « réduction pas à pas »** des boucles entrelacées : 4 étapes, `chapitres/interactif/schblocs.js`, gabarit étroit pour le téléphone, ancienne figure gardée en repli.
  - **§ 4** : encadré « « Boucle ouverte » a deux sens » (commande en boucle ouverte ≠ FTBO, qui comprend le capteur) ; renvoi au § 9.
  - **§ 5** : définition du schéma-blocs organique, à distinguer d'un schéma tiré des équations.
  - **§ 9 (nouveau) « Chaîne de retour non unitaire et capteur lent »** :
    - formule \(H_{BF} = (K_a/B)\cdot H_{BO}/(1+H_{BO})\) et sa figure (a)/(b) ;
    - exemple d'un bain thermostaté et de sa sonde (\(\tau_c = 20\) s) : la sonde fait passer la boucle fermée du 1ᵉʳ au 2ᵉ ordre, avec \(\xi = 0{,}55\) ; le bain dépasse de 24 % et la mesure de 13 % ; un gain doublé donne \(\xi = 0{,}39\) ;
    - chronogramme calculé avec scipy ;
    - renvois à `stabilite` et à `precision` § 6.
- **Méthodes** (10 → 10) :
  - méthode 2 : simplifications gratuites (sommateurs, prélèvements) ;
  - méthode 5 : cas d'un retour quelconque, avec un exemple de capteur lent (\(\xi \approx 0{,}52\)) ;
  - pièges : capteur oublié dans la FTBO, FTBO confondue avec la commande en boucle ouverte, prélèvement passé de l'autre côté d'un sommateur.
- **Exercices** (11 + concours → 11 + concours) :
  - remis en difficulté croissante et renumérotés : le niveau ★ passe en 02, les deux boucles avec perturbation ★★★ en 10 ;
  - Q5 « capteur lent » ajoutée à l'EXO 03 (retour non unitaire) : \(\omega_0 \approx 5{,}2\) rad/s, \(\xi \approx 0{,}52\), dépassement de 29 % (simulé), alors que Q4 prévoyait un premier ordre.
- **Cartes** (42 → 45) :
  - 7 retouches sur place, sur une seule face à chaque fois : questions 10, 12, 18 et 21 ; réponses 16, 22 et 27 (« poursuite ») ;
  - 3 ajouts en fin de paquet : retour quelconque (`form`), permutation de sommateurs, capteur lent.
- **Téléphone** : une quarantaine de formules ont été coupées (`aligned`, phrases scindées), et le chronogramme du § 9 a été resserré pour s'afficher sans défilement. Restent 2 formules antérieures qui défilent de 24 et 4 px (MCC au § 2, Ω/U de l'EXO 04) et 5 figures fixes antérieures, larges, en défilement.
- **Erreurs trouvées dans l'existant** : aucune ; tous les calculs ont été revérifiés.

## Fiche

`fiches/src/schblocs.html` : `data-annee="1"`, 2 pages A4, composition ✓. La colonne de droite de la page 2 est remplie aux deux tiers.

## Simulateur

Aucun (non prévu dans la mission) ; à la place, un schéma interactif dans le cours.

## Contrôles

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls restent les messages sur les fiches et 4 erreurs `drawFn` d'autres chapitres du lot (bode, stabilite, precision, sequentiel), déjà présentes à la base et étrangères à `schblocs`.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/schblocs.js` : OK.
- Aperçu ordinateur : ✓ aucun problème, aucun avertissement. Aperçu téléphone : ✓ (avertissements restants : 2 formules antérieures, de 24 et 4 px, et 5 figures fixes antérieures en défilement). Captures regardées.
- Suite `site --chapitres=schblocs` : 14 contrôles sur 15 passent ; le seul échec, « drawFn déclarés et existants », vient des 4 simulateurs pas encore écrits des autres chapitres du lot (déjà présent à la base).
- Suite `mobile --chapitres=schblocs` : OK (16 contrôles).
- Suite `interactions` (lancée en plus) : 47 contrôles sur 48 passent, dont le test des schémas interactifs, qui couvre `sb-reduction`. Le seul échec, « sauts et composition », porte sur les chapitres `ev` et `coniques` (décalages de −6 et −89 px), sans lien avec `schblocs`.

## Livraison

Commit `8aa9e76` « régénération 1A : schblocs » sur la base `7a4c5a5`. Il modifie 4 fichiers : `chapitres/schblocs.html`, `chapitres/interactif/schblocs.js` (créé), `fiches/src/schblocs.html` (créé) et `index.html` (paquet `sbCards` seulement).
