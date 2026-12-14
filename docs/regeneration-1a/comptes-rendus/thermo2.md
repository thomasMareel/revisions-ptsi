# Rapport — régénération 1A : thermo2 (Premier principe : bilans d'énergie), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/thermo2.md` (parties 3.2 « Énergie
échangée par un système au cours d'une transformation » et 3.3 « Premier principe. Bilans d'énergie » du
programme PTSI). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §9 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : capacités de 3.2 et 3.3 dans l'ordre du programme, renvois aux § et aux méthodes, commentaire sur \(U_m(T,V_m)\) et \(H_m(T,P)\) donnés, Laplace (partie 3.4) démontrée ici, hors programme.
- §2 « Trois modes de transfert thermique » : figure de la casserole sur une plaque chauffante (conduction par le fond et le manche, convection dans l'eau, rayonnement de la plaque), tableau des trois modes (support, mécanisme, exemples), ordres de grandeur, sens précis de « adiabatique ».
- §3 « Découper et sommer sur un chemin donné » : paragraphe « Pourquoi découper ? » et figure du découpage en tranches sous \(P_{\text{ext}}(V)\) (capacité « évaluer un travail par découpage » du programme).
- §4 : sous-partie « Bilans avec changement d'état : un terme de plus » (\(\Delta H=\sum_k m_kc_k\,\Delta T_k+m\,\Delta h_{12}\), formule nommée), avec renvoi à `changement` §7 et §8 ; démonstration du bilan d'enthalpie écrite \(U_f+P_fV_f=U_i+P_iV_i+Q\).
- §5 : tableau monoatomique / diatomique en HTML (l'ancien tableau MathJax défilait au téléphone), relation de Mayer sur deux lignes, tableau des capacités massiques raccourci.
- Téléphone : une soixantaine de formules coupées (`aligned`, phrases scindées), aux §1 à §9, dans les méthodes et les exercices. Restent qui défilent dans leur cadre : le tableau du §7 (167 px, cadre défilant prévu) et trois figures fixes larges.
- Méthodes : méthode 1, étape « Repérer les transferts thermiques » ; méthode 2, étape « Découper » réécrite ; méthodes 1, 2 et 9 aérées. « Pièges classiques » gardés.
- Exercices remis dans l'ordre du cours (anciens numéros entre parenthèses) : 01 Vocabulaire (01), 02 Grenaille (06), 03 Piston lesté (07), 04 Cycle rectangulaire (02), 05 Pompe à vélo (03), 06 Trois chemins (08), 07 Calorimétrie de l'aluminium (04), 08 Méthode électrique (09), 09 Ballon d'eau chaude (10), 10 Joule-Gay-Lussac (05), 11 Compression brutale (11), Concours PT en dernier. Questions ajoutées : EXO 01 Q5 (thermostats : canette, clou, barre de fer) et Q6 (modes de transfert) ; EXO 03 Q5 (piston retenu par un ressort, état final et bilan ; l'exercice passe à ★★) ; EXO 07 Q5 (glaçon fondu dans le calorimètre, \(\Delta h_{\text{fus}}\) donné). Tous les calculs refaits.

**Erreurs et défauts corrigés**

- Schéma `th2-travail` : la quantité de gaz ne correspondait pas à l'état initial affiché (état final à 301 K et \(\Delta U\) = 1,2 J pour une isotherme) ; \(n=P_0V_0/(RT_0)\) recalculé, isochore de référence ajoutée.
- §6 : renvoi vers l'« exercice Concours PT » au lieu de l'exercice 11 (compression brutale).
- Notations : \(c_P\), \(c_V\) remplacés par \(c_p\), \(c_v\) (notations communes).
- EXO 10 : \(\Delta T\) employé sans être défini. Concours PT : étape \(W_e=Q_1=\Delta U_1-W_1\) explicitée.
- Cartes : 26 (Laplace annoncée pour une transformation « adiabatique » : ajouté « et réversible »), 13 (travail adiabatique valable aussi en brutale), 2, 7, 8, 11, 17, 31, 32, 46 précisées ou réécrites en `\( … \)` (11, 13, 26, 31 débordaient au téléphone).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 9 § + hors programme | 9 § + hors programme | compléments aux §2, §3, §4, §5 |
| Figures | 8 (dont 2 schémas interactifs) | 10 | casserole (§2), découpage (§3) |
| Méthodes | 10 | 10 | étapes ajoutées ou réécrites (méthodes 1, 2) |
| Exercices | 12 | 12 | réordonnés ; 4 questions ajoutées (EXO 01, 03, 07) |
| Cartes | 46 | 50 | 4 ajoutées en fin (extensivité, 1 bar·L, travail par découpage, bilan avec changement d'état) ; 10 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html th2` donne « th2 : 46 → 50 ;
états conservés 46/46 ; question et réponse retouchées : 26←26 » (la carte 26 garde son propre état).

**Simulateur `drawTh2`** (`chapitres/interactif/thermo2.js`, balisage `th2-simu` d'`index.html`)

- Physique des 4 modes vérifiée (signes, conventions \(W\) et \(Q\) reçus, gaz parfait, calorimétrie, puissance).
- Mode « Transformation » : nouveau type **« brutale, calorifugée »** (\(P_2=P_1V_1/(\gamma V_2-(\gamma-1)V_1)\), comparaison avec Laplace dans le badge ; compression impossible au-delà de \(V_1/V_2=\gamma/(\gamma-1)\) : courbe des états finaux possibles et volume minimal) ; l'ancien « brutale » devient « brutale, avec un thermostat » ; nouveau réglage **« Découpage en tranches »** (`th2-N`, 0 à 20, transformations quasi statiques : rectangles, somme approchée et valeur exacte).
- Tous les modes : graduations rondes (pas 1, 2, 2,5, 5), étiquettes sur fond papier, lisibles au téléphone ; mode « Chauffage et pertes » : « Conductance des pertes \(G\) », « Température ambiante \(T_a\) », mesures \(T_a+\mathcal P/G\) et \(\tau=mc/G\).
- Notice du panneau corrigée (renvois aux §, \(C_{V,m}\), \(C_{P,m}\), loi des pertes \(G\,(T-T_a)\)).
- Captures : 14 cas sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide, aucune erreur JS.

**Fiche de révision** : `fiches/src/thermo2.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js thermo2 --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (thermo2 absente
de `__FICHES` ; onglet « fiche » sans fiche pour les 7 chapitres du lot, déjà présents à la base) ;
`check_js.py` : 0 bloc en erreur ; `node --check` OK ; suites `site` et `mobile` (`--chapitres=thermo2`) : OK ;
`apercu-chapitre.js thermo2` ordinateur et `--telephone` : aucun problème, captures relues.

**Points d'attention**

- Exercices renumérotés (ordre du cours) : aucun renvoi externe vers un numéro d'exercice de `thermo2` trouvé.
- Libellé du réglage « Température ambiante T<sub>a</sub> » : balise `<sub>` dans le `<label>` du panneau `th2-simu`.
- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
