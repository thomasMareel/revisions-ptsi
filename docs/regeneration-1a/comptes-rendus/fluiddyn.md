# Rapport — régénération 1A : fluiddyn (Dynamique des fluides), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/fluiddyn.md`.

## Cadre

La mécanique des fluides n'est pas au programme de physique-chimie de PTSI : la dynamique des fluides
relève de la 2ᵉ année (PT 1.4 et 1.5, chapitres `ecoulement` et `ecoulreel`, bilans sur système ouvert
dans `thermoouv`). Le chapitre reste un **aperçu** : bandeau « Aperçu de la 2ᵉ année · Non exigible en
PTSI » réécrit (liens vers `ecoulement`, `ecoulreel`, `thermoouv`, `fluides`) ; bloc **« AU PROGRAMME ·
PTSI »** créé (`.reveal` « Programme officiel » : les capacités de PTSI qui touchent aux fluides en
mouvement, parties 1.2, 2.2, 2.3, 3.1, 3.2, mesure d'une pression, outils transversaux, chacune avec le §
d'ici et le chapitre de 1ʳᵉ année qui la traite : `mecpt`, `energie`, `regimecontinu`, `thermo1`,
`thermo2` ; puis la liste de ce qui relève de la 2ᵉ année). Chaque section commence par un encadré « Non
exigible en PTSI (vu en 2ᵉ année) » renvoyant au § de 2ᵉ année ; encadrés « Exigible dès la PTSI » en fin
de section. Notations de la 2ᵉ année adoptées : \(D_v\), \(D_m\), \(v_d\), \(\mathrm{Re}\),
\(\nu = \eta/\rho\), \(H\), \(\Delta P_c\), \(R_h\) (au lieu de \(Q_v\), \(Q_m\), \(Re\)).

## Cours (§1 à §4 gardés, numéros et titres inchangés ; §5 à §7 nouveaux)

- §1 : particule de fluide mésoscopique, champ des vitesses, régime permanent ; lignes et tubes de
  courant (schéma SVG) ; débits et conservation du débit (exemple de la lance d'arrosage) ; Reynolds
  avec analyse dimensionnelle et interprétation (rapport inertie / viscosité), tableau d'ordres de
  grandeur ; encadrés « Exigible » : système ouvert, débit de charge, convection, choix du modèle de
  frottement.
- §2 : fluide parfait ; Bernoulli avec hypothèses complètes, lecture énergétique, démonstration (aperçu)
  par le théorème de l'énergie cinétique ; charge \(H\) ; retour à la statique ; Torricelli (veine
  contractée) ; schéma interactif ; jet horizontal par la chute libre (\(d = 2\sqrt{hz}\)) ; Venturi
  (schéma SVG, exemple chiffré), cavitation ; Pitot ; domaine de validité.
- §3 : loi de Newton, tableau \(\eta\) / \(\nu\), adhérence ; profil et loi de Poiseuille (schéma),
  contrôle dimensionnel, exemple vérifié laminaire ; résistance hydraulique ; pertes de charge
  régulières et singulières, Bernoulli avec pertes, puissance d'une pompe.
- §4 : signalée hors des deux programmes (« pour aller plus loin ») ; \(\gamma\) distingué de \(c_p/c_v\).
- §5 nouveau « Vidange d'un réservoir » : régime quasi permanent, équation à variables séparables,
  \(h(t) = h_0(1 - t/t_v)^2\), durée \(t_v = (S/s)\sqrt{2h_0/g}\), comparaison au débit constant
  (\(t_v/2\)) et à l'exponentielle d'un circuit RC, clepsydre.
- §6 nouveau « Frottement d'un fluide sur un solide » (exigible) : les deux modèles par analyse
  dimensionnelle, traînée \(\tfrac12\rho C_xSv^2\) et pression dynamique, tableau de \(C_x\), crise de
  traînée de la sphère, cycliste, mesures en TP, similitude (aperçu).
- §7 nouveau « Analogie hydraulique-électrique » : tableau, associations de \(R_h\), exemple chiffré,
  limites. Dernière section « Pour aller plus loin · Portance d'une aile » réécrite.
- **Erreurs corrigées** (numéros d'origine) : EXO 03 Q3 (Venturi, aujourd'hui EXO 04) pression
  dynamique 2142 Pa → 2,1 kPa (\(v_2\) = 2,066 m/s) ; EXO 04 (artériole, aujourd'hui EXO 06) « Re ≈ 0,37
  ≪ 1, très laminaire ✓ (Stokes) » : Stokes concerne un objet dans un fluide, pas une conduite ; EXO 06
  (aujourd'hui EXO 09) appliquait Poiseuille en régime turbulent (Re = 3,2×10⁴) : refait (Blasius,
  1,5×10⁴ Pa au lieu de 1,3×10³) ; carte 7 « laminaire Re ≪ 2000 / turbulent Re ≫ 2000 » ; carte 22
  « laminaire : énergie conservée » (faux) ; carte 23 (l'incompressibilité n'est pas dans la définition
  d'un fluide parfait) ; carte 16 et ancien EXO 05 (portance) : explication simpliste corrigée ; carte 21
  (« explique l'hypertension » retiré, chiffres précisés). Une centaine de formules longues coupées
  (`aligned`, formule scindée aux signes = et ≈) : plus aucune formule qui défile, ni sur ordinateur
  ni au téléphone.

## Méthodes, exercices, cartes

- Méthodes : **3 → 8** (Bernoulli, Torricelli, Venturi gardées et complétées ; + Reynolds et choix du
  modèle, analyse dimensionnelle, durée de vidange, résistances hydrauliques, pertes de charge et pompe),
  chacune avec étapes et exemple éclair ; encadré « Pièges classiques » complété.
- Exercices : **7 → 10** (difficulté croissante) : EXO 01 (+ Q4 Reynolds), nouvel EXO 02 « Analyse
  dimensionnelle » (exigible), EXO 03 Torricelli (+ Q4 durées), EXO 04 Venturi corrigé, nouvel EXO 05
  « Pollen, bruine, balle de ping-pong : quel modèle de frottement ? » (exigible), EXO 06 artériole
  (+ Q4 sténose), nouvel EXO 07 « Seringue et aiguille », EXO 08 portance (pour aller plus loin),
  EXO 09 pertes de charge eau / huile (refait), **CONCOURS PT** vidange étendu (jet et portée optimale,
  durée de vidange, Reynolds, veine contractée). Toutes les valeurs recalculées.
- Cartes : **25 → 39**, aucune déplacée ni supprimée, questions inchangées ; réponses corrigées en place
  et réécrites en `\( … \)` ; préfixe « Hors programme en PTSI (vu en 2ᵉ année) : » sur les cartes de
  2ᵉ année, « (pour aller plus loin) » sur 10, 16, 17, 18 ; quatorze cartes nouvelles en fin de paquet
  (débit de charge, choix du modèle de frottement, traînée, analyse dimensionnelle, durée de vidange,
  viscosités, température, adhérence, charge, Bernoulli avec pompe, fluide au repos, système ouvert,
  convection, veine contractée). `migration.js` : **25/25 états conservés**.

## Schéma interactif `fd-vidange` (pas de simulateur)

Pas de simulateur créé (chapitre d'aperçu, consigne). Schéma refait : l'eau flottait au-dessus d'un
réservoir vide (rectangle d'eau dessiné à partir de l'orifice) et le dessin, à échelle variable, était
petit. Désormais : réservoir posé sur un support, orifice dans la paroi, échelle fixe (le jet raccourcit
vraiment), cotes \(h\), \(z\), \(d\), vitesse \(\mathbf v\) en gras ; réglage du rapport \(S/s\) ; bouton
**Lecture** : vidange en temps accéléré, \(h(t) = h_0(1 - t/t_v)^2\), courbe \(h(t)\) avec le point
courant et, en tirets, la vidange à débit initial gardé ; gabarit étroit (téléphone) avec le graphe sous
le dessin. Couleurs du thème seulement ; vérifié ordinateur, téléphone et thème sombre, sans erreur.

## Fiche

`fiches/src/fluiddyn.html`, `data-annee="1"`, **2 pages** (✓) : bandeau « Ce qui sert dès la PTSI »
(frottement fluide et Reynolds, vitesse limite, chute libre et jet, débits et débit de charge), §1, §2,
§3, §5, §6 (formules d'aperçu marquées « aperçu »), méthode « appliquer Bernoulli », repères chiffrés,
« Où c'est exigible en 1ʳᵉ année », pièges. Tension superficielle et portance exclues (hors des deux
programmes).

## Contrôles

`node tools/chapitres.js` ; `validate.py` : seuls les messages de fiches (registre non régénéré) ;
`check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/fluiddyn.js` : OK ; suites `site`
et `mobile` (`--chapitres=fluiddyn`) : OK ; `apercu-chapitre.js fluiddyn` et `--telephone` : ✓ aucun
problème, aucune information « formule qui défile », captures regardées (cours, schémas, méthodes,
exercices, 39 cartes) ; fiche ✓, deux pages regardées.

## Points d'attention

- Renvois aux § de `thermo1`, `thermo2`, `fluides` et `mecpt` (chapitres régénérés en parallèle) : à
  vérifier après fusion du lot.
- La notation \(Q_v\) disparaît au profit de \(D_v\) (2ᵉ année) ; signalée dans le cours (« certains
  ouvrages notent \(Q_v\) »).
