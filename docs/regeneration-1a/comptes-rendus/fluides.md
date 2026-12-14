# Rapport — régénération 1A : fluides (Statique des fluides (aperçu)), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/fluides.md`.

## Cadre

Le programme de PTSI n'a pas de partie « Statique des fluides » : la relation fondamentale et le
théorème d'Archimède ouvrent la partie 1.1 du programme de PT (chapitre `fluidstat`). Le chapitre reste
un **aperçu**, mais la pression est partout en 1ʳᵉ année : il réunit maintenant les capacités de PTSI qui
la concernent. Bandeau « Aperçu de la 2ᵉ année · Non exigible en PTSI » réécrit (il pointe les §1, §5,
§6) ; bloc **« AU PROGRAMME · PTSI »** créé (`.reveal` « Programme officiel » : pression et grandeur
intensive, équilibre mécanique, conditions imposées, travail des forces de pression, « Mesurer une
pression », risques liés à la pression, bilan des forces avec poussée fournie, chacun avec le § d'ici
et le chapitre de 1ʳᵉ année qui le traite : `thermo1`, `thermo2`, `capteurs`, `mecpt` ; puis la liste de
ce qui relève de la 2ᵉ année). Les §2, §3, §4 commencent par un encadré « Hors programme en PTSI (vu en
2ᵉ année) » renvoyant au § de `fluidstat` ; la stabilité des flotteurs est signalée « Hors programme
(pour aller plus loin) ». Notations : \(p\) (comme en 2ᵉ année ; la thermodynamique de 1ʳᵉ année écrit
\(P\)) et \(\rho\) (la 2ᵉ année écrit \(\mu\)), choix expliqué dans un encadré du §1.

## Cours (§1 à §4 gardés, numéros et titres inchangés ; §5 et §6 nouveaux)

- §1 : force pressante \(\mathrm{d}\vec F = p\,\mathrm{d}S\,\vec n\) et figure, \(F = pS\), origine
  microscopique, unités, tableau d'ordres de grandeur, exemples chiffrés (table, seringue), pression
  absolue / relative, cadre et notations, encadré « Exigible dès la PTSI ».
- §2 : établissement de la RFSF par une tranche de fluide, isobares, figure des trois récipients,
  plongeur, vases communicants et figure du tube en U à deux liquides, « Et dans un gaz ? » (pression
  uniforme dans un récipient, utile dès la PTSI).
- §3 : figure refaite, démonstration par le fluide déplacé, poussée sur un cube par la RFSF, conditions de
  flottaison (équilibre indifférent compris), cargo mer/fleuve, poussée de l'air, stabilité.
- §4 : Torricelli, manomètre à liquide (figure avec réservoir), densimètre, atmosphère isotherme chiffrée
  (mont Blanc), « Océan et atmosphère ».
- **§5 « La pression d'un gaz fixée par une paroi mobile »** (exigible) : définition, figure piston + bilan
  des forces, \(p = p_0 + mg/S\), exemple chiffré jusqu'au volume, six configurations (masse nulle,
  cylindre retourné, deux gaz, butées, ressort, colonne de liquide), équilibre mécanique / thermique,
  erreur classique.
- **§6 « Capteurs absolus, relatifs et différentiels »** (exigible) : membrane et jauges, définitions,
  figure des trois capteurs, mise en œuvre, Boyle-Mariotte avec capteur absolu puis relatif, manomètres
  de Bourdon, risques liés à la pression (dessiccateur chiffré).
- Erreurs corrigées dans l'existant : ancien EXO 02 « Manomètre en U — deux fluides » physiquement
  incohérent (sa correction concluait à un non-équilibre) → réécrit (EXO 06) ; flèche combinante U+20D7 dans
  la figure et la légende du §3 (carré à l'écran) → gras et \(\vec\Pi\) ; isobares limitées à tort aux
  fluides incompressibles ; densimètre : « enfoncement proportionnel à \(1/\rho\) » → volume immergé en
  \(1/\rho\), graduations resserrées en bas ; \(H \approx 8{,}5\) km « à 20 °C » → 8,6 km ; « moitié tous
  les 5,5 km » → 5,9 km dans le modèle (5,5 km réels) ; « densité \(\rho\) » → masse volumique ;
  « le flottaison », « décroit » ; piège « séparés par un gaz » ambigu réécrit ; définition du
  métacentre précisée ; formule du barrage qui défilait coupée.
- Formules longues coupées (`aligned`) ou scindées : aucune formule qui défile sur ordinateur, aucune au
  téléphone (restent deux figures fixes de 560 unités qui défilent au téléphone pour garder leurs
  libellés à 12 px : comportement voulu du site).

## Méthodes, exercices, cartes

- Méthodes : **4 → 7** + encadré « Pièges classiques » (7 points) : 1 à 4 marquées « aperçu de 2ᵉ année »
  (exemples éclair chiffrés ajoutés ; méthode 4 limitée à la paroi verticale, profondeur définie) ;
  **5** « Calculer une pression par l'équilibre mécanique d'une paroi mobile » et **6** « Exploiter la
  mesure d'un capteur de pression » (exigibles) ; **7** « Écrire l'équilibre ou le mouvement d'un objet
  plongé » (mécanique de PTSI, poussée fournie). Moins de 8 : chapitre d'aperçu.
- Exercices : **7 → 11**, renumérotés par difficulté (aucun lien externe vers leurs numéros). Nouveaux :
  EXO 02 « Piston chargé » ★, EXO 04 « Capteurs de pression : absolu, relatif ou différentiel ? » ★★,
  EXO 05 « Deux gaz séparés par un piston mobile » ★★, EXO 09 « Atmosphère isotherme : du mont Blanc à
  la salle de TP » ★★ ; EXO 06 « Tube en U » réécrit (incertitude-type) ; EXO 07 (bois) + Q4, EXO 08
  (sous-marin) + Q3 (instabilité) ; **CONCOURS PT** restructuré : « Plongée, cloche et ludion » (partie A
  gardée ; l'ancienne partie iceberg, doublon de l'EXO 03, remplacée par la cloche à plongeur, équation du
  second degré, et le ludion, équilibre instable ; figure nouvelle). Chaque énoncé porte sa mention
  (« Aperçu de 2ᵉ année », « Savoir-faire exigible dès la PTSI »). Tous les calculs refaits.
- Cartes : **25 → 43** (la consigne en annonçait 66 : le paquet de base en a 25). Aucune supprimée ni
  déplacée ; réponses réécrites en `\( … \)` ; préfixe « Hors programme en PTSI (vu en 2ᵉ année) : » sur
  les cartes 3 à 13, 15, 16, 18, 19, 22 à 25 et 37, 41 à 43 ; « Hors programme (pour aller plus loin) : »
  sur la 20 ; ancienne carte 1 (force subie par le fluide, \(-p\,\mathrm dS\,\vec n_{\text{sortant}}\))
  alignée sur le cours ; questions 10 et 22 passées en LaTeX (unités mal rendues) ; question 24, doublon
  exact de la 11, reformulée (hauteur de mercure). 18 cartes nouvelles en fin de paquet (piston, cylindre
  retourné, deux gaz, butées, méthode, capteurs, pneu, membrane, gaz uniforme, risques, bille, navire,
  glaçon…). `migration.js` : **25/25 états conservés** (10, 22, 24 retouchées question et réponse,
  appariées).

## Schéma interactif `flu-flottaison` (pas de simulateur : aperçu)

Poids appliqué en G, poussée au centre de poussée C (centre de la partie immergée), points repérés ;
longueurs des flèches proportionnelles aux forces (échelle réduite quand le corps est au fond) ; trois
états : flotte, **équilibre indifférent** (ρ = ρ du liquide, corps à mi-profondeur) et **coule** (réaction
R du fond, P = Π + R) ; valeurs P et Π rapportées au poids du liquide de même volume ; pas de 5 kg/m³
(l'eau de mer à 1 025 est atteignable) ; couleurs de la figure fixe du §3 (Π vert, P bleu). Vérifié
ordinateur et téléphone dans sept états, sans erreur.

## Fiche

`fiches/src/fluides.html`, `data-annee="1"`, **2 pages** (✓) : bandeau « Ce qui sert dès la PTSI »
(force pressante, absolue / relative, gaz sous un piston, capteurs), §1 à §6 (résultats de 2ᵉ année
signalés « non exigible en PTSI »), méthode de l'équilibre d'une paroi mobile, capteurs et risques,
repères chiffrés, « Où c'est exigible en 1ʳᵉ année », pièges.

## Contrôles

`node tools/chapitres.js` ; `validate.py` : seuls les messages de fiches (registre non régénéré, et
fiches d'autres chapitres absentes) ; `validate.py --souligne` : rien pour `fluides` ; `check_js.py` :
0 bloc en erreur ; `node --check chapitres/interactif/fluides.js` : OK ; suites `site` et `mobile`
(`--chapitres=fluides`) : OK ; `apercu-chapitre.js fluides` et `--telephone` : ✓ aucun problème, captures
regardées (cours, méthodes, exercices, 43 cartes) ; fiche ✓, deux pages regardées.

## Points d'attention pour l'intégrateur

- Exercices renumérotés (seul `constantes.html` pointe vers `#fluides/cours`, inchangé).
- Le paquet comptait 25 cartes, pas 66 comme l'annonçait la consigne.
- Notation \(p\) / \(\rho\) ici, \(P\) en thermodynamique de 1ʳᵉ année, \(\mu\) en 2ᵉ année : signalé
  dans le cours ; une harmonisation éventuelle dépasse ce chapitre.
