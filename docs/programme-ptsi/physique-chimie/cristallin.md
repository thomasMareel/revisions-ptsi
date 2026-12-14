### Inventaire du programme : « Solides cristallins » (cristallin)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Constitution et transformations de la matière (2) »,
partie 4.3 « Structure et propriétés physiques des solides » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1798
à 1868), avec son introduction : le modèle du cristal parfait est introduit sur la maille **cubique à faces
centrées, seule maille dont la connaissance est exigible**, puis réinvesti sur d'autres structures **dont la
constitution est fournie** ; l'étude des cristaux métalliques, covalents et ioniques sert à aborder **la notion
de modèle** (allers-retours entre le solide réel et le cristal parfait, confrontation des prévisions aux
mesures : distances, masse volumique) ; c'est l'occasion de revenir sur les **positions des éléments dans le
tableau périodique** en lien avec la nature des interactions, sur les **interactions intermoléculaires** et
sur la **solubilisation** des solides ioniques et moléculaires ; une réflexion sur la détermination des rayons
à partir des méthodes expérimentales peut être proposée.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : bloc « Au programme », 11 § plus
« Pour aller plus loin » (diffraction, réseaux de Bravais), 10 méthodes (sans « Pièges classiques »),
12 exercices (dont un « Concours PT »), 36 cartes, simulateur `drawCri` à 5 cas (CFC, cubique centrée,
diamant, NaCl, CsCl), schémas interactifs `cri-cfc` (§4) et `cri-sites` (§6).

Chapitres voisins (renvois, pas de doublon) : `atome` (« Architecture de la matière » : tableau périodique,
métaux et non-métaux, électronégativité), `molecules` (« Structure des molécules » : liaison covalente,
interactions de van der Waals et liaison hydrogène, solvants et solubilité).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Solide amorphe, cristallin, semi-cristallin ; variétés allotropiques : **illustrer l'influence des conditions expérimentales** sur la formation de solides et de solides cristallins | §1 | ✅ | Ajouts : verres métalliques (refroidissement d'environ \(10^6\) K/s), évaporation lente ou rapide d'une solution ; exemple chiffré du polyéthylène semi-cristallin (\(\rho=x\rho_c+(1-x)\rho_a\) : 72 % de cristal refroidi lentement, 59 % trempé). |
| Description du cristal parfait : **décrire un cristal parfait comme un assemblage de mailles parallélépipédiques** | §2, méthode 1 | ✅ | Inchangé (vérifié) ; positions réduites au §13. |
| Population, coordinence, compacité : **les déterminer pour une structure fournie** | §3, §4, §7, §8, §10, §13, méthodes 2, 4, 5 | ✅ | Méthode 4 : étape « distance en coordonnées réduites » ; nouvel item EXO 02 Q4 (fluorine décrite par ses positions réduites : distances Ca–F et F–F, masse volumique) ; cartes 4 à 8 réécrites en `\( … \)` (mal rendues). |
| Masse volumique : **la déterminer** pour un matériau cristallisé selon une structure fournie | §3, §4, §7 à §10, méthode 6 | ✅ | Toutes les valeurs recalculées : cuivre 8,94 et non 8,93 g·cm⁻³ (§4, tableau, méthode 10) ; EXO 04 : \(1{,}225\times10^7\) pm³ ; carte 38 (identifier une structure par \(Z=\rho N_Aa^3/M\)). |
| Rayons métallique, covalent, de van der Waals, ionique : **les relier aux paramètres d'une maille donnée** | §7 à §10, méthodes 3 et 8 | ✅ | Vérifié ; simulateur : rayons des cations déduits du contact (Na⁺ 101 pm, Cs⁺ 176 pm) au lieu de valeurs tabulées incohérentes avec la maille. |
| **Utiliser un logiciel ou des modèles cristallins** pour visualiser mailles et sites et déterminer des paramètres géométriques | §6 (une phrase), schémas, simulateur | 🔶 (cité, jamais pratiqué) | **Nouveau §13 « Modèles cristallins, logiciel et positions réduites »** : définition des positions réduites, distance \(d=a\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}\), modèles éclaté et compact, démarche type avec un logiciel (fichier CIF, mesure de distances, coordinence du cuivre), programme Python testé qui calcule distances, coordinence, compacité, masse volumique et habitabilités, application à NaCl et au diamant ; nouveau cas « Sites (CFC) » du simulateur ; carte 45. |
| Empilements compacts : **localiser les interstices tétraédriques et octaédriques** entre les plans d'empilement | §5 | ✅ | Vérifié ; carte 44 (sites d'un empilement compact). |
| Maille CFC et ses sites : **localiser, dénombrer** les sites T et O et **déterminer leur habitabilité** | §4, §6, méthode 7 | ✅ | Formule des deux habitabilités en `gathered` (téléphone) ; EXO 06 Q5 corrigé (énoncé et correction : dans le fer α, 36 pm pour les sites tétraédriques, 19 pm pour les octaédriques, et non « le plus grand site : 19 pm ») ; carte 37 (habitabilité) ; simulateur, cas « Sites (CFC) » (fer γ à 912 °C, octaèdre et tétraèdre de coordination, habitabilités 53,4 et 29,0 pm, confrontation au carbone). |
| Limites du modèle du cristal parfait : **confronter des données expérimentales aux prévisions du modèle** | §11, méthode 10 | ✅ | Ligne « Confrontation au réel » dans chaque cas du simulateur (masse volumique mesurée et écart) ; carte 43 (masse volumique mesurée plus faible : que conclure ?). |
| Métaux : **positionner dans le tableau périodique et reconnaître** métaux et non-métaux | §7, §12 | 🔶 (une phrase, sans renvoi ni critère) | §7 : semi-métaux nommés, lien vers « Architecture de la matière » (§9, tableau en couleurs) ; §12 (prévoir la famille d'un solide à partir de ses éléments) ; carte 39. |
| Relier la liaison métallique (**ordre de grandeur énergétique, non directionnalité**) aux propriétés des métaux | §7, méthode 9 | 🔶 (énergie de cohésion « 100 à 900 kJ·mol⁻¹ », démentie par le mercure) | Énergies de cohésion corrigées et chiffrées (« de quelques dizaines à près de 900 kJ·mol⁻¹ » : Hg 65, Na 107, Cu 337, Fe 413, W 859), comparées à la liaison covalente ; méthode 9 harmonisée. |
| Solides covalents et moléculaires : relier liaisons covalentes, van der Waals, liaison hydrogène (**directionnalité, ordre de grandeur des énergies**) aux propriétés | §8, §9, §12, méthode 9 | ✅ | Ordres de grandeur harmonisés avec `molecules` (van der Waals 1 à 10 kJ·mol⁻¹, liaison H 10 à 40) ; carte 41 (diamant et graphite). |
| Solides ioniques : relier l'interaction ionique (**ordre de grandeur, non directionnalité, charge localisée**) aux propriétés | §10, §12, méthode 8 | ✅ | §12 : énergies réticulaires (NaCl 787, MgO 3 800 kJ·mol⁻¹) ; carte 42 (règle des rapports de rayons). |
| Introduction : **positions des éléments dans le tableau périodique** en lien avec la nature des interactions ; **interactions intermoléculaires et solubilisation** des solides ioniques et moléculaires | dispersé (§7 à §10) | 🔶 (pas de synthèse, solubilisation à peine évoquée) | **Nouveau §12 « Quatre familles de solides »** : prévoir la famille par la place des éléments et la différence d'électronégativité (NaCl 2,23 ; MgO 2,13 ; CaF₂ 2,98 ; SiC 0,65 ; SiO₂ 1,54), tableau de synthèse (entités, cohésion, énergie, direction, propriétés), paragraphe « Solubilisation » renvoyant à `molecules` §10 et §11, exemple « prévoir sans mesurer » (Mg, CaF₂, Ge, SO₂), erreur classique ; carte 40. |
| Introduction : la **notion de modèle** (allers-retours entre solide réel et cristal parfait) | §11, bloc « Au programme » | ✅ | Bloc « Au programme » réécrit (capacités dans les termes du programme, renvois aux §, structures fournies, notion de modèle, liens vers `atome` et `molecules`) ; simulateur : calcul confronté à la mesure dans chaque cas. |
| Introduction (facultatif) : réflexion sur la **détermination expérimentale des rayons** | §10 (convention de l'ion de référence), EXO 11, Pour aller plus loin | ✅ | Vérifié ; diffraction (loi de Bragg) gardée dans « Pour aller plus loin », signalée hors programme. |
| Hors programme : loi de Bragg, réseaux de Bravais | Pour aller plus loin | ✅ (signalé) | Inchangé. |
