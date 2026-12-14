# Rapport — régénération 1A : thermo1 (Introduction thermodynamique), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/thermo1.md` (partie 3.1 du programme PTSI,
« Descriptions microscopique et macroscopique d'un système à l'équilibre », sans le corps pur diphasé, traité par
`changement`). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §9 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : notation du programme (\(a=A/m\), \(A_m=A/n\)), toutes les capacités de
  la partie 3.1 avec renvois aux §, ce qui est hors programme et ce qui est traité ailleurs (liens vers
  `changement`, `thermo2`, `fluides`).
- §1 : définition de l'échelle mésoscopique (\(\ell\ll a\ll L\)) et « Pourquoi cette échelle est nécessaire » ;
  « Le type dépend du système choisi » (pneu que l'on gonfle).
- §2 : encadré grandeurs massiques et molaires ; équilibre « soumis aux seules forces de pression » ; état fixé
  par deux variables ; libre parcours moyen : ordres de grandeur et proportionnalité à \(1/P\).
- §3 : distribution homogène et isotrope, \(\langle v_x^2\rangle=\langle v_y^2\rangle=\langle v_z^2\rangle=\langle v^2\rangle/3\) ;
  loi de Maxwell signalée hors programme.
- §4 : pression cinétique \(P=\frac13n^*mu^2\) (admise), validité de \(u=\sqrt{3RT/M}\) pour tout gaz parfait,
  tableau de \(u\) à 300 K, vérification numérique de \(R=N_Ak_B\).
- §5 réécrit : forme microscopique de l'équation d'état, \(V_m\) à 0, 20 et 25 °C, énergie interne (extensive,
  fonction d'état), **gaz polyatomiques** (tableau de \(C_{V,m}/R\)), première loi de Joule pour tout gaz parfait,
  « Exploiter \(U_m=U_m(T)\) » avec un exemple à deux chemins, \(C_V\), \(C_{V,m}\), \(c_v\).
- §6 réécrit : modèle de la phase condensée (ordre de grandeur de l'approximation), énergie interne
  \(\mathrm dU=C_V\,\mathrm dT=mc_v\,\mathrm dT\), capacités thermiques usuelles, exemple de la casserole.
- §7 : encadré des conditions d'équilibre complété (ressort, paroi fixe, thermostat, paroi calorifugée).
- **§10 · Échelle mésoscopique et libre parcours moyen** (nouveau) : distance moyenne \(\delta=(n^*)^{-1/3}\),
  tableau air/eau, fluctuations relatives \(1/\sqrt N\), figure log-log (SVG aux couleurs du thème), tableau de
  \(N\) et \(1/\sqrt N\) de 10 nm à 10 µm, estimation de \(\ell\) (non exigible), cas où la description
  macroscopique tombe en défaut (vide poussé), exemple du capillaire.
- « Pour aller plus loin » : calcul simplifié de la pression cinétique, puis Van der Waals avec sa limite.
- Méthodes : 8 → 10 (9 « Identifier la nature d'un système », 10 « Choisir un volume mésoscopique ») ; chaque
  méthode a un exemple chiffré ; « Pièges classiques » (9 points, l'ancien « Piège » isolé y est fondu).
- Exercices : 10 → 12. Nouveaux **EXO 04** « Piston lesté et ressort : pression et température d'équilibre » et
  **EXO 05** « Un gaz vu de près : échelles et libre parcours moyen » ; EXO 01 Q4 et EXO 10 Q5 (CO₂) ajoutées ;
  Concours PT : B3 (distances moléculaires) et partie D (gonflage d'un pneu : système ouvert/fermé, masse
  ajoutée, échauffement). EXO 07 et 08 gardent leur numéro (le §8 y renvoie) ; ancien 04 → 06, 05 → 10, 06 → 11.

**Erreurs et défauts corrigés**

- Ancien EXO 05 (EXO 10), Q4 : « 5/3 de plus » → « 5/3 fois plus ». Ancien EXO 03 : poids noté \(\vec P\)
  (confusion avec la pression) et orientation de l'axe incohérente.
- Concours B2 : l'air (diatomique) traité en gaz monoatomique ; réécrit (argon, puis comparaison avec l'air).
- Ancien EXO 09 : utilisait la statique des fluides (\(\rho gz\), 2ᵉ année) sans le dire : désormais admise, avec
  lien. Ancien EXO 04 (mélange) : \(\Delta U=0\) sans justification : renvoi au premier principe.
- Méthode 5 (« déduire une température ») : passait par la calorimétrie, qui demande le premier principe ;
  réécrite (thermomètre à gaz), calorimétrie renvoyée à `thermo2`.
- Cartes : 25 retouchées sur place, dont une vingtaine mal rendues par `flashPretty` (unités en italique
  mathématique, « 500 m/s » en fraction) réécrites en `\( … \)` ; carte 20 (loi de Maxwell) préfixée « Hors
  programme en PTSI (pour aller plus loin) » ; carte 41 : \(c\) → \(c_v\).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 9 § + hors programme | 10 § + hors programme | §10 nouveau ; §5 et §6 réécrits, compléments aux §1 à §4 et §7 |
| Schémas | 2 interactifs | 2 interactifs + 1 figure | `th1-vitesses`, `th1-clapeyron` inchangés ; figure log-log du §10 |
| Méthodes | 8 | 10 | + « Pièges classiques » |
| Exercices | 10 | 12 | EXO 04 et 05 nouveaux ; Concours PT en dernier |
| Cartes | 53 | 64 | 11 ajoutées en fin de paquet ; 25 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html thermo1` donne « thermo1 : 53 →
64 ; états conservés 53/53 ; question et réponse retouchées : 18←18 26←26 30←30 » (chacune garde son état).

**Simulateur `drawThermo1`** (`chapitres/interactif/thermo1.js`, balisage `thermo1-simu`)

- **Nouveau mode « Échelle mésoscopique »** (bouton `data-thermo1-mode="meso"`, réglage `thermo1-a` avec son
  `<label for>`) : 3 000 particules sans interaction, carré compté de côté réglable, courbe \(N/\langle N\rangle\)
  avec la bande \(1\pm1/\sqrt{\langle N\rangle}\), fluctuation mesurée et prévue (accord à quelques % près de
  \(\langle N\rangle\approx5\) à 270), côté du cube d'air contenant autant de molécules.
- « Écart au gaz parfait » : le modèle de Van der Waals donnait −3,7 % à 300 K sous 100 bar alors que le tableau du
  §8 donne +0,5 % ; remplacé par une équation d'état du diazote ajustée sur les données de référence (écart sur
  \(Z\) inférieur à 1 %, 150 à 1 000 K, jusqu'à 600 bar ; température de Boyle 333 K pour 327 K mesurée), donnée
  comme hors programme ; axe de 0,4 à 1,9 (l'isotherme de 150 K sortait du cadre) ; mesures sous 1, 100, 400 bar.
- « Pression cinétique » : historique remis à zéro quand la largeur de la boîte change (le rapport affiché était
  faux) ; premières mesures calculées d'emblée (graphe rempli sans animation) ; mesures de la fluctuation et de
  l'isotropie \(\langle v_x^2\rangle/\langle v_y^2\rangle\) ; badge selon le nombre de particules.
- « Liquide et gaz » inchangé. Captures des 4 modes (ordinateur, téléphone, sombre) : tous peints, badge rempli,
  aucune mesure vide, aucune erreur JavaScript.

**Fiche de révision** : `fiches/src/thermo1.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js thermo1 --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (thermo1 absente de
`__FICHES` ; onglet « fiche » sans fiche pour fluides, fluiddyn, changement, thermo1, thermo2, thermo3, machines,
déjà présents à la base) ; `check_js.py` : 0 bloc en erreur ; `node --check` OK ; suites `site` (15 contrôles) et
`mobile` (16 contrôles) avec `--chapitres=thermo1` : tout est OK ; `apercu-chapitre.js thermo1` ordinateur et
`--telephone` : aucun problème, captures relues. Au téléphone, plus aucune formule ne déborde : formules
longues du cours en `aligned`/`gathered`, chaînes de calcul en ligne coupées en formules adjacentes ; seuls
défilent dans leur cadre des tableaux larges et les figures fixes `figure.schema` (§6, §8 et la nouvelle du §10),
comme celles de la base.

**Points d'attention**

- Notations : le cours suit la notation du programme (\(c_v=C_V/m\), \(C_{V,m}=C_V/n\)) ; `thermo2` à la base écrit
  \(c_V\), \(c_P\) : à harmoniser au passage de `thermo2`.
- Le simulateur (+0,3 % à 300 K sous 100 bar) et le tableau du §8 (+0,5 %) diffèrent de 0,2 % : dans la marge
  annoncée de l'équation ajustée.
- Registre des fiches : à composer par l'intégrateur avec `node tools/fiches.js --site`.
