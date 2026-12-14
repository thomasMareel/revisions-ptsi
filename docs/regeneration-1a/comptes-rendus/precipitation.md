# Rapport — régénération 1A : precipitation (Réactions de dissolution et de précipitation), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/precipitation.md` (partie 4.4.1 du
programme PTSI, moitié « précipitation », avec les tests qualitatifs et les titrages de la formation
expérimentale et la prévention du risque chimique). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : capacités officielles abrégées avec leurs §, commentaire du programme (une seule réaction, diagrammes privilégiés, aucune formule de pH exigible, titrages **exclusivement en TP**), hors programme (complexes, activités) et renvois (`equilchim` §7 à §10, `acidobase`, `oxred`, `eph`).
- §1 : \(K_s\) et p\(K_s\) en deux formules nommées, activité, précipitation de constante \(1/K_s\) ; tableau des p\(K_s\) en colonnes avec la solubilité recalculée et la couleur de chaque solide (14 solides).
- §2 : solubilité massique ; cas de Cu(OH)₂ (ions HO⁻ de l'eau) à côté de celui de Fe(OH)₃. §3 : « un seul critère » (dissoudre ou précipiter) et calcaire de l'eau de mer sursaturée.
- §4 : encadré « équilibre ou transformation totale » (\(\xi_{\text{éq}}\) et \(\xi_{\max}\)), **figure** de l'état final de AgCl dans 1 L selon la masse introduite, exemples 1,0 mg (rupture d'équilibre) et 5,0 mg, programme Python à trois cas exécuté (sortie recopiée).
- §5 : espèces incompatibles et majoritaires, axe pAg. §8 : renvoi au nouveau mode du simulateur. §9 : définition du titrage, formule \(C_0V_0=CV_E\), virage et essai à blanc. §10 : **figure** du procédé d'extraction du magnésium de l'eau de mer.
- **§11 nouveau** « Tests d'identification et écriture des réactions » : tableau de 9 tests, rôle de l'acidification, démarche pour écrire la réaction adaptée au milieu, trois attaques du calcaire (\(10^{8{,}2}\), \(10^{-4{,}6}\) avec \(s=4{,}0\cdot10^{-4}\ \text{mol·L}^{-1}\) et pH 8,3, \(10^{-3{,}2}\)), soude sur Zn²⁺.
- **§12 nouveau** « En travaux pratiques : titrer par précipitation » : vocabulaire (direct, indirect, successif, simultané), protocole de Mohr (verrerie In/Ex, pH, indicateur, titrage rapide puis précis, blanc, incertitude), sécurité (pictogrammes et mentions de AgNO₃ et K₂CrO₄), déchets et choix du mode opératoire, recyclage chiffré de l'argent, titrage successif I⁻ puis Cl⁻ (**figure** calculée point par point, électrode d'argent, conductimétrie impuissante), titrage simultané Cl⁻ + Br⁻.
- Téléphone : une trentaine de formules en ligne coupées ; plus aucune formule qui défile.
- Méthodes : méthode 3 (exemple CaCO₃ + HCl, transformation totale), méthode 4 retitrée « Écrire la réaction adaptée au milieu et calculer sa constante » (étape « Choisir les espèces »), méthode 9 (virage, titrage indirect ou successif, exemple de Volhard) ; les deux « Piège » isolés réunis dans un encadré final **« Pièges classiques »** (7 points).
- Exercices : **EXO 01 nouveau** (tests d'identification, ★☆☆ ; l'ancien EXO 01, solubilité de AgCl, était contenu dans l'EXO 03, qui reprend sa conversion en mg·L⁻¹) ; EXO 05 : rupture d'équilibre nommée et vérifiée ; EXO 09 (saumure, Mohr) : Q5 sécurité, déchets, mode opératoire ; EXO 10 (Cl⁻/I⁻) : **partie C, titrage successif** ; EXO 09 et 10 échangés pour une difficulté croissante. Tous les résultats recalculés.

**Erreurs et défauts corrigés**

- EXO 04 Q3 : « SO₄²⁻ reste majoritaire même à pH 2 » est faux (p\(K_a\) de HSO₄⁻ = 2,0) : à pH 2, \(s=\sqrt{2K_s}=1{,}4\cdot10^{-5}\ \text{mol·L}^{-1}\) ; énoncé et correction refaits (la conclusion tient).
- Carte 5 : « plus \(K_s\) est petit, moins le solide est soluble » sans condition (faux entre stœchiométries différentes) ; carte 15, doublon de la carte 5 corrigée, rendue quantitative (facteur \(\sqrt{10}\) ou \(10^{1/3}\) par unité de p\(K_s\)) au lieu d'être supprimée.
- Une vingtaine de cartes mal rendues par `flashPretty` (« Ks » et formules chimiques en italique, « Q/Ks » en fraction, °C, carte 4 qui débordait au téléphone) : réécrites en `\( … \)`.
- Simulateur : mode critère ouvert sur un cas peu parlant (8 % précipité), axe log Q sans graduation, libellés superposés au téléphone ; graduations du titrage successif à 8, 23, 38 mL.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 12 § + hors programme | §11 et §12 nouveaux ; compléments aux §1 à §5, §8 à §10 |
| Figures | 2 schémas interactifs + figures fixes | 2 + 3 figures fixes nouvelles | `pre-solubilite`, `pre-ph` vérifiés ; état final (§4), procédé Mg (§10), titrage successif (§12) |
| Méthodes | 10 | 10 | + « Pièges classiques » |
| Exercices | 12 | 12 | EXO 01 remplacé, parties ou questions ajoutées aux EXO 05, 09, 10 |
| Cartes | 30 | 44 | 14 ajoutées en fin de paquet (tests, acidification, écrire la réaction, calcaire, titrages direct/indirect, successif/simultané, équivalence/virage, titrage successif, sécurité, incompatibles, facteurs, magnésium, axe pAg) ; 20 retouchées sur place (1 à 7, 9 à 13, 15, 17, 19 à 23, 27), dont 4, 6 et 13 en question et réponse |

Conservation de la progression : `node tools/regen/migration.js base.html index.html pre` donne « pre : 30 → 44 ;
états conservés 30/30 ; question et réponse retouchées : 4←4 6←6 13←13 » (chaque carte garde son état).

**Simulateur `drawPre`** (`chapitres/interactif/precipitation.js`, balisage `pre-simu`) : 4 cas.

- Critère : s'ouvre sur l'exemple du §3 (5,0·10⁻⁵ mol·L⁻¹ de chaque ion après mélange, 73 % de l'argent précipité) ; axe log Q gradué, Q initial (plein) et Q final (creux), devenir de l'argent et du chlorure en % et en mol/L.
- Titrage de Mohr : inchangé (vérifié : équivalence 15,40 mL, rouge à 15,41 mL, comme au §9).
- « Titrage successif » (ancien « Précipitations compétitives ») : repères E₁, E₂, graduations tous les 5 mL.
- **Nouveau** « Séparation par le pH » : part précipitée de Fe(OH)₃, Al(OH)₃ (aluminate), Cu(OH)₂, Mg(OH)₂ en fonction du pH (réglages pH et concentration, avec `<label for>`), badge des hydroxydes précipités et des ions restés dissous, 5 mesures.
- Captures des 4 cas sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide, aucune erreur JS. Lead et notice du panneau réécrits.

**Fiche de révision** : `fiches/src/precipitation.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js precipitation --apercu`), pages relues. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (precipitation absente de
`__FICHES`, onglets « fiche » sans fiche des chapitres de chimie du lot) et une erreur antérieure, présente à la
base, hors de ce chapitre (`equilchim` : `drawEq` référencé sans fonction) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/precipitation.js` OK ; suite `mobile` (`--chapitres=precipitation`) : tout est OK ;
suite `site` (`--chapitres=precipitation`) : 14 contrôles sur 15 OK, le seul échec est « drawFn déclarés et
existants : equilchim → drawEq », présent à la base (`equilchim.js` identique à `c216f8e`) ; `apercu-chapitre.js precipitation` ordinateur et `--telephone` : aucun problème, aucun
avertissement, captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- `equilchim` : `drawFn:'drawEq'` sans fonction définie (erreur de `validate.py` déjà présente à la base, chapitre d'un autre rédacteur).
- L'ancien EXO 01 a disparu en tant que tel (son contenu est dans l'EXO 03) ; les EXO 09 et 10 ont échangé leur numéro.
