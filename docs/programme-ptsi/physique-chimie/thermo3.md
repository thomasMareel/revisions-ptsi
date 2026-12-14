### Inventaire du programme : « Deuxième principe : bilans d'entropie » (thermo3)

Programme officiel PTSI 2021 de physique-chimie, thème 3 « L'énergie : conversions et transferts », partie 3.4
« Deuxième principe. Bilans d'entropie » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1583 à 1606), avec son
commentaire : l'expression de la fonction d'état entropie est **systématiquement donnée** et sa construction
n'est pas une capacité visée ; son interprétation en termes de désordre statistique est **citée sans aucun
développement quantitatif**, pour faciliter une lecture intuitive des bilans. S'y ajoutent les notations
générales du thème 3 (grandeur extensive \(A\), massique \(a\), molaire \(A_m\)).

Régénération de la 1ʳᵉ année, lot PC-4, base `21073f9`. État de départ : bloc « AU PROGRAMME · PTSI », 11 §
plus « Pour aller plus loin · Hors programme », 10 méthodes et « Pièges classiques », 12 exercices (dont un
« Concours PT »), 40 cartes, simulateur `drawTh3` à 4 modes (détente, contact, compression, mélange), schémas
interactifs `th3-stat` (§3) et `th3-etapes` (§7).

Chapitres voisins (renvois, pas de doublon) : `thermo1` (systèmes, gaz parfait, capacités thermiques),
`thermo2` (premier principe, loi de Laplace par le premier principe, §5 ; Joule-Gay-Lussac, §6), `changement`
(entropie de changement d'état, §9 et §10), `machines` (bilans sur un cycle, Carnot, moteurs et
réfrigérateurs : partie 3.5), `thermodiff` (2ᵉ année : identités thermodynamiques, construction de \(S\)).

| Capacité exigible (programme PTSI 2021, partie 3.4) | § | État avant | Ce qui a été fait |
|---|---|---|---|
| Interpréter qualitativement l'entropie en termes de désordre statistique à l'aide de la formule de Boltzmann fournie | §3 | 🔶 formule et lecture présentes, mais dénombrements chiffrés (\(\Omega\) d'une détente, probabilités) présentés comme cours, et formule \(k_B=R/N_A\) en bloc | Formule réduite à \(S=k_B\ln\Omega\) ; tableau qualitatif « chauffer, détendre, fondre ou vaporiser, mélanger, refroidir ou comprimer » (sens de variation de \(\Omega\) et de \(S\)) ; exemple chiffré et schéma `th3-stat` signalés « pour aller plus loin, non exigible » ; carte 44 ; EXO 06 : question qualitative ajoutée, dénombrements marqués non exigibles |
| Définir un système fermé et établir pour ce système un bilan entropique (\(\Delta S=S_{\text{éch}}+S_{\text{créée}}\), \(S_{\text{éch}}=\sum Q_i/T_i\)) | §2, §5 | ✅ | Formule en trois lignes ; méthode du §5 complétée (contrôle du signe de \(S_{\text{créée}}\)) ; exemple du thermostat à 100 °C corrigé (112 et non 106 J/K) ; cartes 1, 2, 4, 5, 42 |
| Relier la création d'entropie à une ou plusieurs causes physiques de l'irréversibilité | §6, §7, §9 | 🔶 causes décrites au fil du texte | Tableau récapitulatif du §6 (cause et exemples, entropie créée : écart de température, frottement, effet Joule, écart de pression, diffusion ou réaction) ; formule générale de la monotherme brutale au §9 ; cartes 3, 41 |
| Analyser le cas particulier d'un système en évolution adiabatique | §5, §8, §9 | 🔶 « Erreur classique » incomplète (laissait croire que \(\Delta S=0\) caractérise l'adiabatique réversible) ; cartes 8 et 9 fausses (« isentropique = adiabatique et réversible ») | Encadré réécrit : adiabatique ⇒ \(S_{\text{éch}}=0\) ; \(\Delta S=0\) ne prouve pas l'adiabaticité ; cartes 8, 9 et 45 corrigées ou ajoutées ; EXO 10 (compression adiabatique) : pourquoi Laplace échoue même entre les états extrêmes |
| Utiliser l'expression fournie de la fonction d'état entropie | §4, §7, §9, §10 | ✅ | Expressions du gaz parfait en `aligned` avec la condition « \(C_V\), \(C_P\) constantes » ; méthodes 2 et 3 inchangées sur le fond |
| Exploiter l'extensivité de l'entropie | §4, §7, §10 | 🔶 un paragraphe au §4 | Sous-partie « Exploiter l'extensivité de l'entropie » : formule nommée \(\Delta S=\sum_k\Delta S_k\), \(S=m\,s=n\,S_m\), exemple chiffré (aluminium, eau et calorimètre) ; EXO 05 : question sur le calorimètre (\(C_{\text{cal}}\)) ; carte 43 |
| Citer et utiliser la loi de Laplace et ses conditions d'application | §8 | 🔶 conditions en une phrase ; démonstration sans hypothèses explicites | Conditions détaillées une par une (système fermé de gaz parfait, \(\gamma\) constant, adiabatique, réversible : quasi statique, \(P_{\text{ext}}=P\), sans frottement, lent devant la propagation du son) ; « entre les seuls états initial et final » : \(P_fV_f^\gamma\gt P_iV_i^\gamma\) pour une adiabatique irréversible ; renvoi à `thermo2` §5 ; méthode 5 et carte 45 |
| Citer et utiliser \(\Delta h_{12}(T)=T\,\Delta s_{12}(T)\) | §10 | ✅ | Formule en `aligned` ; renvoi à `changement` (§9, §10) gardé ; EXO 07 (glaçon) |
| Notations du thème 3 : extensive \(A\), massique \(a\), molaire \(A_m\) | §4 | 🔶 | \(S=m\,s=n\,S_m\) dans la sous-partie « extensivité » |

Hors programme en PTSI, signalé sur place : identités thermodynamiques et construction de \(S\) (2ᵉ année,
`thermodiff`), entropie de mélange, troisième principe (« Pour aller plus loin · Hors programme ») ;
dénombrements statistiques chiffrés (§3, EXO 06) marqués « pour aller plus loin, non exigible ». Le §11
(inégalité de Clausius, pas de moteur monotherme) applique la partie 3.4 et prépare la partie 3.5 (`machines`).
