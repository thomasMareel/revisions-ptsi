# Rapport — régénération 1A : lorentz (Particules chargées — Lorentz), lot PC-2

Base : `25d3560`. Inventaire : `docs/programme-ptsi/physique-chimie/lorentz.md` (partie 2.4 du programme
PTSI, thème 2, second semestre). `CHAPTERS` n'a pas été modifié : le chapitre garde son tag « Mécanique » dans
le groupe « Électromagnétisme ».

**Ajouts au cours (§1 à §8 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : capacités officielles abrégées fidèlement, avec leurs renvois (§1 à §7) ; situations physiques variées (commentaire du programme) ; ce qui est admis (\(E_p=qV\), \(E=U/d\)) et ce qui relève de la 2ᵉ année.
- §1 : paragraphe « Unités et homogénéité » (1 T en unités de base ; \(vB\) est un champ électrique) ; sous-partie « Des champs uniformes et stationnaires » (condensateur plan, solénoïde long, bobines de Helmholtz, électroaimant ; renvois à `estat` et `emag`).
- §2 : tableau des particules compacté (\(m_p\approx1836\,m_e\), unité de masse atomique) ; champ terrestre et vent solaire précisés.
- §5 : figure du **canon à électrons**, avec le diagramme des énergies cinétique, potentielle et mécanique le long du trajet.
- §8 : sous-partie « **Tube à faisceau fin** : mesure de \(e/m\) » (exemple chiffré, 1,74 × 10¹¹ C·kg⁻¹) ; sous-partie « **Accélérateur linéaire** » (tubes de glissement, \(L_n=L_1\sqrt n\), figure à l'échelle, exemple « injecteur de protons », comparaison avec le cyclotron).
- **§9 · Synthèse** (nouveau) : tableau champ électrique / champ magnétique (force, accélération, énergie, trajectoire, durée, tri des masses, usages) et démarche en quatre étapes pour étudier un dispositif.
- Méthodes : section finale « Pièges classiques » (10 pièges).
- Exercice 10 (cyclotron) : nouvelle Q6, l'accélérateur linéaire équivalent (\(L_1\approx10{,}2\) cm, dernier tube 1,6 m, ≈ 250 m en tout).
- Mise en page pour le téléphone : une cinquantaine de formules coupées (`aligned`, phrases scindées). Il ne reste **aucune formule qui défile** au téléphone : Cours, Méthodes et Exercices sont à 0.
- Tous les calculs numériques du cours, des méthodes et des exercices ont été refaits ; ils sont justes.

**Erreurs et défauts corrigés**

- Concours PT, A1 : la distance \(\ell\) entre les électrodes n'était pas définie. Elle est maintenant donnée : 2,0 cm.
- §8, cyclotron : la tension notée \(U_m\) entrait en conflit avec la notation commune (\(U_m\) = énergie magnétique). Elle s'écrit maintenant \(U\).
- Hors programme, « Lorentz et Laplace » : le symbole \(e\) est la f.é.m. (notation du chapitre `induction`) et non la charge. C'est maintenant dit, et la relation s'écrit \(P_L+e\,i=0\).
- Le texte nommait un mode « Hélicoïdal » qui n'existe pas dans le simulateur ; il renvoie maintenant au mode « Hélice ».
- Cartes :
  - la carte 25 doublait la carte 1 ; elle porte maintenant sur la norme de la force magnétique et les cas où elle s'annule ;
  - les cartes 4 et 21 écrivaient \(q\) au lieu de \(|q|\) ;
  - la réponse de la carte 22 contredisait sa question ;
  - la carte 24 omettait la condition \(\vec v_0\perp\vec B\) ;
  - la question de la carte 20 reposait sur une prémisse fausse (« Pourquoi peut-on toujours négliger… ») ;
  - les cartes 1, 2, 6, 7, 9, 12, 13, 15, 16, 19 et 38 étaient mal rendues : formules Unicode coupées en italique mathématique, « v a » lu comme une formule. Elles sont réécrites en `\( … \)`.
- Simulateur : le mode « Spectromètre » ne mettait pas à jour `lorDraw.etat`, qui gardait l'état du mode précédent.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 8 § + hors programme | 9 § + hors programme | §9 Synthèse ; sous-parties nouvelles aux §1 et §8 |
| Figures | 9 | 11 | canon à électrons (§5), accélérateur linéaire (§8) |
| Méthodes | 10 | 10 | + « Pièges classiques » ; méthode 2 remise en forme |
| Exercices | 12 | 12 | exercice 10 : + Q6 ; exercices 01 à 11 et Concours remis en forme |
| Cartes | 39 | 45 | 6 ajoutées en fin de paquet, 17 corrigées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html lor` donne « 39 → 45 ; états conservés 39/39 ; question et réponse retouchées : 25←25 ». La carte 25 (l'ancien doublon) hérite de son propre état. Aucune autre carte n'a ses deux champs retouchés.

**Simulateur `lorDraw`** (`chapitres/interactif/lorentz.js`, balisage `lor-simu`)

- Vérification des 6 cas existants (champ B seul, déviation électrique, spectromètre, cyclotron, champs croisés, hélice) :
  - la physique est juste ;
  - le sens de rotation suit le signe de la charge (proton horaire sous ⊙) ;
  - les valeurs affichées sont justes.
- **Nouveau 7ᵉ cas : « Miroir électrostatique »** (bouton `data-lor-mode="miroir"`, réglages `lor-Ec`, `lor-be`, `lor-Ur`). Une particule (proton, électron ou α) traverse une grille sous l'angle β, face à une plaque qui la repousse.
  - Le tracé montre l'arrivée rectiligne, la parabole, puis le départ rectiligne ou l'impact sur la plaque.
  - Il porte aussi la hauteur maximale \(y_{\max}\), les vecteurs \(\vec v\) et \(\vec F\), et le champ \(\vec E\) orienté selon le signe de la charge.
  - Des barres d'énergie (\(E_c\), \(E_p=qV\), \(E_m\), en eV) suivent la particule, avec un repère à \(|q|U\).
  - Mesures : \(E\), \(E_{c0}\sin^2\beta\) et \(|q|U\), \(y_{\max}\), \(x_r\) (ou le point d'impact), durée dans le champ.
  - Le badge passe en « critique » quand la plaque est atteinte.
  - Les valeurs par défaut sont celles de l'exercice 05 : \(y_{\max}=1{,}20\) cm et \(x_r=4{,}80\) cm, vérifiés à la main, ainsi que le cas d'impact (2,84 cm).
- `lorDraw.etat` est rempli dans tous les modes : `miroir` (`renvoie`, `ymax`, `xr`, `impact`, `tfin`) et désormais `spectro` (`R`).
- Les champs lus par la suite `interactions` sont inchangés.
- Captures sur ordinateur et téléphone regardées ; aucune erreur JS.
- La hauteur de toile n'a pas changé (520 px).

**Fiche** : `fiches/src/lorentz.html`, `data-annee="1"`, **2 pages**.
- Bandeau « Force de Lorentz et les deux situations de base » : formules et tableau E / B.
- Sections §1 à §9, puis « Pièges classiques ».
- `node tools/fiches.js lorentz --apercu` donne ✓ ; les deux pages ont été regardées.
- `--site` n'a pas été lancé (c'est l'intégrateur qui le fait).

**Contrôles**

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls restent les messages sur les fiches (registre non régénéré), tolérés.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/lorentz.js` : OK.
- Suite `site --chapitres=lorentz` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=lorentz` : TOUT EST OK (16 contrôles).
- Suite `interactions --chapitres=lorentz`, lancée en plus :
  - l'étape « simulateur de Lorentz » est OK (rayon, sens, déviation, filtre, hélice, cyclotron) ;
  - deux essais, chacun pendant que d'autres rédacteurs faisaient tourner leurs suites : l'étape « schémas interactifs du cours et simulateurs à la demande » a fait planter le navigateur (« Target crashed ») ; elle parcourt tous les chapitres interactifs dans une seule page. Les étapes suivantes (Vidéos, Fiche, thème, sauvegarde…) ont échoué en chaîne sur la page morte ;
  - au 2ᵉ essai, l'étape « formules composées au fil du défilement » a échoué de 6 px. Elle porte sur le chapitre `ev`, pas sur `lorentz`, et elle était OK au 1ᵉʳ essai ;
  - j'ai rejoué à part, pour `lorentz` seul, les vérifications de l'étape qui plante : schéma `lor-force` monté, et les 7 cas du simulateur avec toile peinte, badge renseigné et 0 mesure vide. Tout est OK, sans erreur JS (tas JS ≈ 26 Mo).
- `apercu-chapitre.js lorentz` sur ordinateur et au téléphone : ✓ aucun problème, aucune information « formule qui défile ». Captures regardées (Cours, Méthodes, Simulateur, Exercices et 45 cartes).

**Points d'attention**

- La carte 25 a ses deux champs retouchés : c'était un doublon de la carte 1. Sa progression est conservée par la règle de contrepartie (`migration.js` : 25←25).
- La carte 22 garde sa question (« B⃗ = B u⃗_z (entrant) », notation \(\vec u\)). Le cours écrit \(\vec e_z\) ; harmoniser la question remettrait la carte à zéro.
- Le simulateur a maintenant 7 cas. `docs/interface.md` et `docs/schemas-simulateurs.md` ne les énumèrent pas et n'ont pas à changer.
- La suite `interactions` complète est à relancer sur une machine moins chargée, au moment de l'intégration du lot (voir les plantages ci-dessus).
