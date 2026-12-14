# Rapport — régénération 1A : mecpt (Principes de la dynamique : lois de Newton), lot PC-3

Base : `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/mecpt.md` (partie 2.2 « Lois de Newton »
du programme PTSI, thème 2, premier semestre, avec son commentaire et l'annexe numérique). `CHAPTERS` n'a
pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit :
  - les capacités officielles, abrégées fidèlement, avec leurs renvois ;
  - les trois attentes du commentaire du programme : mise en équations, analyse qualitative et limites de validité ;
  - l'annexe numérique : Euler, `odeint` (§10) et `polyfit` (§13).
- §1 : démonstration de \(\vec p=m\,\vec v(G)\) réécrite avec \(m=m_1+m_2\) explicite.
- §3 : la figure des deux blocs est coupée en deux schémas, « situation » et « bilan sur chaque bloc isolé », pour qu'elle passe sur téléphone.
- §7 :
  - encadré « Domaine de validité du modèle » : champ uniforme ; rapport traînée/poids \(=(v/v_{\text{lim}})^2\) ;
  - sous-partie « Le centre de masse d'un objet lancé » ;
  - exemple « viser une cible qui tombe ».
- §10 : codes Python raccourcis et relancés. Les résultats sont inchangés : parachutiste ; balle de tennis, portée 31,7 m en 1,54 s. La limite de stabilité \(h=\tau\) du schéma d'Euler est rattachée au §12.
- **§12 · Analyse qualitative d'une équation du mouvement** (nouveau) :
  - équilibre, et ordre 1 : signe de \(F\), monotonie, linéarisation, \(\tau_e=1/|F'(v_e)|\) ;
  - figure \(F(v)\) des deux modèles de frottement ;
  - exemple de la vitesse limite : en quadratique, la durée typique vaut \(\tau/2\), ce qui explique \(1{,}8\,\tau\) contre \(3{,}0\,\tau\) pour atteindre 95 % ;
  - ordre 2 : oscillation ou divergence, avec l'exemple des deux équilibres du pendule ;
  - tableau des types d'évolution.
- **§13 · Étudier une loi de force au laboratoire** (nouveau), qui répond aux deux protocoles du programme :
  - ressort relevé par un capteur de force et un microcontrôleur, avec une variante dynamique au capteur à ultrasons ;
  - exploitation du ressort par `np.polyfit` : \(k=24{,}8\ \text{N·m}^{-1}\), \(\ell_0=9{,}93\) cm, incertitudes par Monte-Carlo, écarts normalisés entre −1,4 et +1,5 (code relancé) ;
  - filtres à café empilés : \(v_{\text{lim}}\propto n\) ou \(\sqrt n\) selon le modèle, droite en échelles logarithmiques de pente 0,50, \(C_x\approx1{,}3\), nombre de Reynolds, hauteur de chute nécessaire ;
  - figure log-log des filtres.
- **§14 · Synthèse : modèles de forces et limites de validité** (nouveau) :
  - tableau de neuf modèles : domaine de validité et signe qu'un modèle cesse d'être valable ;
  - démarche « modéliser, mettre en équation, exploiter, valider ».
- Pour aller plus loin : « Pendule aux grandes amplitudes » (\(T\approx T_0(1+\theta_0^2/16)\)) et « Masse inerte et masse grave ».
- Méthodes :
  - méthode 7 : étape « Test expérimental » ;
  - méthode 8 étendue : exploiter l'équation adimensionnée sans la résoudre (équilibres, stabilité, durée typique) ;
  - section finale « Pièges classiques » (10 pièges).
- Exercices :
  - EXO 08 : nouvelle Q4, l'équilibre \(\theta=\pi\) avec une tige rigide ;
  - EXO 06 Q2 : la régression attendue est précisée ;
  - plusieurs corrigés coupés pour le téléphone.
- Mise en page pour le téléphone :
  - de nombreuses formules sont coupées (`aligned`, phrases scindées) et le tableau du ressort (§13) est transposé ;
  - l'aperçu au téléphone ne signale **aucun** débordement (cours, méthodes, exercices, cartes) ;
  - la figure de la balle de tennis et celle du pendule sont recadrées.
- Valeurs chiffrées vérifiées (parachutiste, balle de tennis, volant, pendule de 80 cm ; codes et régressions relancés en Python) : celles de départ sont justes. Seule erreur trouvée, dans mon propre brouillon du §13 (écarts annoncés « −1,5 et +1,6 ») : corrigée.

**Cartes corrigées sur place (questions inchangées)**

- 1 et 2 : « au repos **ou** en mouvement rectiligne uniforme ». Les formules sont en vecteurs.
- 4 : les deux forces s'exercent sur deux corps différents.
- 7 et 8 : domaines de validité par le nombre de Reynolds (\(\mathrm{Re}\lesssim1\) ; \(10^3\) à \(10^5\)), \(\beta=\tfrac12\rho C_xS\), écriture \(-\beta v|v|\) sur un axe.
- 10 : \(\vec u\) était défini « dans le sens de l'allongement », ce qui était ambigu. Il est maintenant dirigé de l'extrémité fixe vers l'objet.
- 13 : le PFD sert aussi à trouver une force inconnue.
- 14 : l'accélération polaire est écrite par composantes \(a_r\), \(a_\theta\). L'ancienne version débordait de 38 px au téléphone.
- 3, 6, 9 et 12 : réécrites en `\( … \)` (carte 9 : « au repos » devient « sans glissement »).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 14 § + hors programme | §12, §13, §14 ; ajouts aux §7, §10 et hors programme |
| Figures | 5 | 8 | §3 coupée en deux ; \(F(v)\) au §12 ; filtres au §13 |
| Méthodes | 10 | 10 | + « Pièges classiques » ; méthodes 7 et 8 étendues |
| Exercices | 12 | 12 | EXO 08 : + Q4 ; EXO 06 Q2 précisée |
| Cartes | 29 | 43 | 14 ajoutées en fin de paquet, 12 corrigées sur place |

Les 14 cartes nouvelles couvrent :
- la validité de la chute libre et le frottement quadratique sur un axe vertical ;
- les situations-types : Atwood, bosse, ascenseur, plan incliné ;
- le pendule (\(T_0\) et sa validité, tension au point bas, équilibres) ;
- l'analyse d'ordre 1 ;
- les filtres à café, le microcontrôleur avec `polyfit`, le choix du pas d'Euler ;
- le centre de masse d'un obus qui explose.

Conservation de la progression : `node tools/regen/migration.js base.html index.html mp` donne « mp : 29 → 43 ; états conservés 29/29 ».

**Simulateur `drawMp`** (`chapitres/interactif/mecpt.js`, balisage `mp-simu`)

Le simulateur est réécrit. Les schémas `mp-plan` et `mp-vlim` ne changent pas. Il compte maintenant **5 cas** au lieu de 4, et chacun remplit `drawMp.etat`.

- **Chute** :
  - intégration RK4 des deux modèles ;
  - la vitesse initiale est réglable de \(-v_{\text{lim}}\) à \(2v_{\text{lim}}\) (réglage `mp-u0`, qui remplace l'ancien réglage de masse `mp-m`, sans effet sur l'équation adimensionnée) ;
  - axes en unités de \(\tau\) ;
  - mesures : temps pour arriver à 5 % de \(v_{\text{lim}}\), rapport traînée/poids.
- **Tir** :
  - mesure nouvelle : angle de portée maximale dans l'air (38° contre 45° dans le vide pour les réglages par défaut) ;
  - barre d'échelle ;
  - le badge signale quand le frottement est négligeable.
- **Euler** : graduations lisibles ; affiche le facteur d'amplification \(1-h/\tau\) avec son critère de stabilité.
- **Pendule** :
  - période exacte, avec \(T/T_0=2{,}877\) à 175°, vérifiée ;
  - au-delà de 90°, le fil est remplacé par une tige rigide, la compression est signalée et le badge passe en « critique » ;
  - tensions au point bas et aux extrémités ;
  - légende sortie du graphe.
- **Filtres à café** (nouveau) :
  - de 1 à 10 filtres empilés, avec une chute de 2 m entre deux repères (1,0 et 1,8 m) ;
  - graphe log-log de \(v_{\text{lim}}(n)\), avec les mesures et les deux modèles ;
  - le badge prévient quand la vitesse limite est atteinte trop bas pour la mesure ;
  - mesures : \(v_{\text{lim}}\), hauteur pour 95 %, vitesse mesurée, \(\mathrm{Re}\).

Vérifications du simulateur :
- chaque cas peint la toile et remplit le badge, sans mesure vide ;
- essayé sur ordinateur, sur téléphone, en clair et en sombre ;
- réglages extrêmes essayés ;
- valeurs comparées à la théorie : \(t_{5\%}=3\tau\) et \(1{,}83\,\tau\) ;
- toutes les cases à cocher ont un `<label for>` ;
- la hauteur de toile (480 px) n'a pas changé.

**Fiche** : `fiches/src/mecpt.html`, `data-annee="1"`, **2 pages**.
- Bandeau : PFD, système de points, actions réciproques, tableau des forces.
- Blocs §1 à §14, dont un tableau de situations-types (plan incliné, ascenseur, Atwood, bosse).
- « Pièges » en fin de fiche.
- `node tools/fiches.js mecpt --apercu` donne ✓ et les deux pages ont été regardées. `--site` n'a pas été lancé.

**Contrôles**

- `node tools/chapitres.js` : OK.
- `validate.py` : il ne reste que les messages sur les fiches (registre non régénéré), qui sont tolérés.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/mecpt.js` : OK.
- Suite `site --chapitres=mecpt` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=mecpt` : TOUT EST OK (16 contrôles, 0 débordement à 390 px).
- `apercu-chapitre.js mecpt` (ordinateur) et `--telephone` : ✓ aucun problème. Les captures ont été regardées.

**Points d'attention**

- Le réglage `mp-m` (masse) est retiré du simulateur et remplacé par `mp-u0`. Ni les tests, ni `index.html`, ni l'assistant ne le lisaient (vérifié par grep).
- La carte 9 (Coulomb) garde son préfixe « Hors programme en physique-chimie (vu en SI de 1ʳᵉ année) : ». Il est exact, mais il diffère des deux formules types.
- Le chapitre `energie` annonce +2 % de période pour le pendule à 30°. Ce chapitre donne +1,7 % (\(\theta_0^2/16\)). Les deux sont compatibles à l'arrondi près ; on pourrait les harmoniser.
- Le registre `__FICHES`, le PDF et le bump de `CACHE_VERSION` sont laissés à l'intégrateur.
