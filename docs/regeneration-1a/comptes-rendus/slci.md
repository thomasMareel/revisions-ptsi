# Rapport — régénération 1A : `slci` (lot SI-2, base 7a4c5a5)

## Ajouts et corrections

- **Cours** (`chapitres/slci.html`, § 1 à 8 gardés avec leurs titres) :
  - bloc AU PROGRAMME mis à jour ;
  - §2 : nouvelle sous-partie « Les signaux périodiques » (sinusoïde ; créneau = moyenne + fondamental + harmoniques impairs, avec figure SVG) ;
  - §6 : hypothèses du modèle, tableau des constituants usuels (gains purs, intégrateur, moteur à courant continu, enceinte, retard), exemple du tapis roulant ;
  - §7 : encadré « Entrée périodique quelconque » et exemple du moteur sous créneau ;
  - tableaux des §5 et §6 resserrés (ils ne défilent plus sur ordinateur) ;
  - téléphone : 29 formules longues coupées (`aligned`, ou formule en ligne scindée au signe =).
- **Méthodes** : la méthode 8 couvre aussi les entrées périodiques ; la méthode 5 (linéarisation) porte « hors programme en PTSI, vu en 2ᵉ année » dans son titre ; la formule de la méthode 2 est coupée en lignes.
- **Exercices** :
  - remis en difficulté croissante ;
  - les deux exercices de décomposition en éléments simples (pôles réels, pôles complexes) sont fusionnés en un seul (EXO 09, parties A et B, hors programme, pour aller plus loin) ;
  - nouvel EXO 08 « Plaque de cuisson à régulateur d'énergie » (entrée périodique : moyenne, fondamental, harmonique 3, filtrage), calculs vérifiés en Python.
- **Cartes** :
  - 11 réponses mêlant texte et formules réécrites entièrement en `\( \)`, au même rang, questions inchangées ;
  - carte 17 corrigée : la stabilité porte sur les pôles de la fonction de transfert du système, et sur ceux de \(H_{BF}\) pour un asservissement ;
  - 4 cartes ajoutées en fin de paquet : signal périodique et créneau, réponse à une entrée périodique, modèles des constituants, hypothèses de linéarité.

## Comptes (avant → après)

| | Avant | Après |
|---|---|---|
| Méthodes | 10 | 10 |
| Exercices | 12 | 12, dont 1 Concours PT |
| Cartes | 52 | 56 |

## Simulateur

L'ancien simulateur (1er ordre, 2e ordre, Bode) faisait doublon avec `sys1`, `sys2` et `bode`. Il est refondu dans `chapitres/interactif/slci.js`, avec `window.drawSlci` et le panneau `slci-simu` réécrit. Le code d'`index.html` est retiré et la hauteur de toile reste à 450 px.

Quatre modes :

- **Pôles et réponse indicielle** : plan complexe et réponse, ξ de −0,3 à 2 (cas instables compris), t₅%, D₁, valeur finale ;
- **Lire S(p)** : \(K(1 + τ₀p)/((1 + τ₁p)(1 + τ₂p))\), valeur initiale, pente, valeur finale, réponse inverse ;
- **Entrées composées** : créneau, rampe saturée, créneau périodique ; composantes, ondulation, fondamental ;
- **Méthode d'Euler** : pas h, comparaison avec la solution exacte, \(|1 + hλ|\), pas limite.

Le contrat du test `regressions` B3 est respecté : mode `t2`, curseurs `slci-K`, `slci-w0` et `slci-z`, tuile t₅%, axe des temps à l'encre.

## Fiche

`fiches/src/slci.html` (`data-annee="1"`) : **2 pages**. Les captures ont été regardées : colonnes équilibrées, rien n'est coupé. Le registre n'est pas régénéré (pas de `--site`).

## Contrôles

- `node tools/chapitres.js` : OK.
- `python3 tools/validate.py` : erreurs restantes sur les fiches (tolérées), plus 4 erreurs `drawFn` qui ne viennent pas de ce chapitre (voir Points d'attention).
- `python3 tools/check_js.py` : `blocs en erreur: 0`.
- `node --check chapitres/interactif/slci.js` : OK.
- Suite `site --chapitres=slci` : 14 contrôles sur 15 OK. Le seul échec est « drawFn déclarés et existants », pour `bode`, `stabilite`, `precision` et `sequentiel` ; il ne concerne pas ce chapitre.
- Suite `mobile --chapitres=slci` : OK (16 contrôles).
- Suite `interactions` : OK (48 contrôles).
- Suite `regressions` : OK (29 contrôles, dont B3).
- `apercu-chapitre.js slci` sur ordinateur et `--telephone` : ✓ aucun problème, captures regardées. Au téléphone, il ne reste que 4 cadres qui défilent : 2 tableaux, 1 figure et la forme canonique du §3.

## Points d'attention

- **drawFn manquants** : `drawBode`, `drawStab`, `drawPrec` et `drawSeq` sont déclarés dans `CHAPTERS` dès la base, mais aucun fichier ne les définit encore (simulateurs attendus des autres rédacteurs du lot). C'est pour cela que `validate.py` et la suite `site` échouent.
- Registre `__FICHES` non régénéré (à faire à l'intégration) ; bump de `CACHE_VERSION` à faire à la publication.
- Choix du simulateur : les anciens modes « 1er ordre / Bode » sont retirés au profit des chapitres dédiés `sys1`, `sys2` et `bode`.

## Livraison

Commit `24298b8` « régénération 1A : slci » (4 fichiers : `chapitres/slci.html`, `index.html`, `chapitres/interactif/slci.js`, `fiches/src/slci.html`).
