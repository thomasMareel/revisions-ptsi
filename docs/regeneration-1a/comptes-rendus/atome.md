# Rapport — régénération 1A : atome (Architecture de la matière), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/atome.md` (parties 4.2.1, 4.3 et 4.4.2 du
programme PTSI, prévention du risque de la formation expérimentale). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés ; `molecules` et `constantes` renvoient aux §1, §5 à §8)**

- Bloc « AU PROGRAMME · PTSI » réécrit : le programme n'a pas de partie « atome » ; capacités des parties 4.2.1, 4.3 et 4.4.2 citées fidèlement avec leurs §, liens vers `molecules`, `cristallin`, `oxred`, acquis du lycée et liste du hors programme.
- §1 : hypothèse (énergie de liaison des nucléons négligée). §5 : le rappel de configuration électronique du lycée devient un encadré « Hors programme en PTSI (rappel du lycée, pour vérifier) ».
- §8 : électronégativités de C, H, Na ; paragraphe « Pourquoi ces deux tendances ? » (charge du noyau, couche externe).
- §9 : non-métaux du milieu (H, C, P, S réducteurs face à O₂, S oxydant face au fer) ; sous-partie « Ce que confirment les potentiels standard » (15 couples, métaux nobles de la colonne 11, nuance du lithium) ; exemple complété (test au cyclohexane, Mg et Cu dans l'acide) ; encadré « Prévention du risque au laboratoire » (sodium H260/H314, dichlore H331, dibrome H330/H314, cyclohexane).
- §10 : sous-partie « Ce que le n.o. dit du rôle d'une espèce » : tableau des quatre espèces du programme (permanganate, hypochlorite, thiosulfate, peroxyde d'hydrogène), bloc d (colonnes 3 à 7 : n.o. maximal = colonne), hydrogène à −I face aux métaux et au silicium.
- **§11 · Synthèse : ce que dit la position d'un élément** (nouveau) : tableau par colonne (électrons de valence, ion, liaisons, n.o.), exceptions, sous-partie « Nature de la liaison entre deux éléments » (covalente, ionique, métallique ; tableau Cl₂, HCl, SiO₂, AlCl₃, NaCl, AlF₃), schéma interactif **`atm-case`** (34 éléments des blocs s et p, périodes 1 à 5 : clic ou curseur, fiche de l'élément avec Lewis de l'atome, ion, liaisons, jauge de χ, corps simple, n.o. extrêmes ; gabarit étroit pour le téléphone ; figure fixe de repli), exemple sélénium et strontium.
- « Pour aller plus loin » : origine de l'échelle de Pauling (exemple HCl), hors programme ; `atm-ionisation` passé en kJ·mol⁻¹ (eV entre parenthèses).
- Méthodes : 1 et 2 fusionnées (composition et masse molaire) ; méthode 2 étendue aux périodes 6 et 7 ; méthode 3 : électrons de cœur, Lewis de l'atome ; méthode 6 : nature de la liaison ; méthode 7 : métaux nobles et \(E^\circ\) ; méthode 8 : bloc d et rôle de l'espèce ; **nouvelle méthode 9 « Identifier un élément d'après des indices »** ; « Pièges classiques » en fin de panneau.
- Exercices : anciens EXO 01 et 02 fusionnés (EXO 01, deux parties) ; **EXO 03 « Enquête : identifier trois éléments »** (réécriture de l'ancien exercice sur le soufre : S, Sr, Br) ; EXO 04 + B3 (sodium et eau, précautions) ; EXO 07 + Q5 (AlF₃ et AlCl₃) ; EXO 08 + test au cyclohexane et Q5 (Mg, Zn, Cu dans HCl) ; EXO 09 + Q4 (MnO₄⁻, Cr₂O₇²⁻, H₂O₂) ; anciens EXO 12 et 13 (hors programme) fusionnés en un EXO 11 à trois parties ; **Concours PT en dernier** (il était avant les deux exercices hors programme).

**Erreurs et défauts corrigés**

- §7 : longueur d'onde de rupture de H–H 275 nm (et non 274), de Cl–Cl 493 nm (et non 492) ; ancien EXO 11 (EXO 10) et Concours B3 : H–I 402 nm (et non 401) ; Concours A3 : rapports des pics 9,8 : 6,3 : 1 (et non 6,2).
- §10, figure : SiH₄ donné comme exemple du n.o. −IV du silicium, faux (H, 2,20, est plus électronégatif que Si, 1,90 : Si est à +IV dans SiH₄) : remplacé par Mg₂Si ; PH₃, ambigu (\(\chi_{\mathrm P}\approx\chi_{\mathrm H}\)), remplacé par Ca₃P₂.
- Configuration électronique (non exigible en PTSI) présentée sans mention au §5, dans la carte 13 et dans deux questions d'exercice : signalée « hors programme en PTSI (rappel du lycée) ».
- Méthode 8 : « l'ion phosphate ne peut être qu'oxydant » nuancé (rôle possible, pas force).
- Cartes 4 et 30 : formules trop larges au téléphone (débordement de 12 et 74 px) : réécrites en formules courtes ; carte 13 : espace perdue par `flashPretty`, réécrite en `\( … \)`.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 11 § + hors programme | §11 nouveau ; compléments aux §1, §5, §8, §9, §10 |
| Schémas interactifs | 1 | 2 | `atm-case` (§11) ; `atm-ionisation` en kJ·mol⁻¹ |
| Méthodes | 10 | 10 | 1 et 2 fusionnées, méthode 9 nouvelle ; « Pièges classiques » |
| Exercices | 14 | 12 | 01+02 et 12+13 fusionnés ; EXO 03 réécrit ; Concours PT en dernier |
| Cartes | 30 | 44 | 14 ajoutées en fin de paquet ; 6 réponses retouchées sur place (4, 11, 12, 13, 14, 30) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html atm` donne « atm : 30 → 44 ;
états conservés 30/30 ».

**Simulateur** : aucun (le chapitre n'en a pas et le programme n'en appelle pas) ; le schéma interactif `atm-case`
tient lieu d'outil d'exploration du tableau.

**Fiche de révision** : `fiches/src/atome.html` (`data-annee="1"`, domaine « Chimie »), **2 pages** en aperçu
(`node tools/fiches.js atome --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (onglet « fiche » sans fiche pour
atome et les autres chapitres de chimie, déjà présents à la base) et `equilchim : drawFn 'drawEq' référencé mais
fonction non définie`, présent à la base (fichiers d'`equilchim` non touchés) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/atome.js` OK ; suite `site --chapitres=atome` : seul échec « drawFn déclarés et
existants » (equilchim → drawEq, même cause, hors de ce chapitre), 14 autres contrôles OK ; suite
`mobile --chapitres=atome` : OK (16 contrôles, aucun débordement à 390 px) ; `apercu-chapitre.js atome` ordinateur et `--telephone` : aucun
problème après correction des cartes 4 et 30, captures relues (tableaux du §9 et du §11 défilants au téléphone,
`atm-case` en gabarit étroit).

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- `equilchim` : `drawFn:'drawEq'` sans fonction à la base (probablement le lot du chapitre voisin, en cours) ; il fait échouer `validate.py` et la suite `site` quel que soit le chapitre testé.
- Choix : le seuil « liaison ionique » reste « Δχ de l'ordre de 2 » (formulation du cours existant), présenté comme un repère ; AlCl₃ (1,55, moléculaire) et AlF₃ (2,37, ionique) l'illustrent.
- Données de `atm-case` (ions, n.o., caractère des corps simples) écrites à la main pour 34 éléments : relues une à une, mais à garder en tête si une valeur du cours change.
