# Rapport — régénération 1A : polynomes (Polynômes), lot MA-1

Base : `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/polynomes.md` (section « Polynômes » du
programme de mathématiques PTSI, parties a à f, avec son bandeau : équations algébriques et fonctions
numériques). `CHAPTERS` n'a pas été modifié (pas de simulateur : `drawFn` reste `null`). Le contenu de base
était juste et couvrait presque tout le programme : tous ses calculs ont été refaits avec sympy (aucune
erreur de calcul) ; le travail a porté sur les manques (algorithme de division, exploitation pour les
fonctions numériques, règles de divisibilité et de multiplicité), des imprécisions et l'affichage.

**Ajouts au cours (§1 à §11 gardés, numéros et titres gardés)**

- Bloc « AU PROGRAMME · PTSI » : objectif double du bandeau, algorithme de division « avec sa programmation en Python », racine « (ou zéro) » en lien avec les équations algébriques, fonctions symétriques élémentaires signalées hors programme, forme fournie pour la décomposition, nouvelle ligne « Exploitation pour les fonctions numériques » (§6, §12) ; paragraphe hors programme complété.
- §1 : \(\mathbb R[X] \subset \mathbb C[X]\). §2 : démonstration de \(\deg(P\circ Q) = \deg P\cdot\deg Q\).
- §3 : définition de la divisibilité corrigée ; encadré « Règles de calcul » (combinaison \(A_1U + A_2V\), transitivité, polynômes associés, associé unitaire) avec démonstration ; **schéma interactif `pol-division`** (potence pas à pas, réglages « Exemple » : cours, diviseur non unitaire, reste nul, quotient incomplet ; « Étape » 0 à 3 ; ligne retranchée en couleur, signes changés ; figure fixe de repli tirée du rendu) ; **« L'algorithme en Python »** : fonction `division(A, B)` sur les listes de coefficients, exécutée (sorties affichées vérifiées : \(Q = 2X^2 - X - 3\), \(R = -X - 2\) ; \(X^5 - 2X^3 + X^2 + 1 = (X^2 - 1)(X^3 - X + 1) - X + 2\)).
- §4 : résolution d'une équation algébrique par factorisations successives (renvoi « Nombres complexes », §7).
- §6 : encadré « Compter avec multiplicité » (multiplicité d'un produit, \(\prod(X - a_i)^{m_i} \mid P\), \(\sum m_i \le \deg P\), égalité ⇔ scindé) avec démonstration ; encadré « Signe au voisinage d'une racine » (formule nommée) ; **schéma interactif `pol-multiplicite`** : \(P = (X+1)^k(X-1)^m\), curseurs \(k\) et \(m\) (1 à 4), case « Afficher P′ » (label relié), racines de \(P'\) et racine de Rolle \(\frac{k-m}{k+m}\) ; l'ancienne figure fixe à trois panneaux reste en repli.
- §9 : racines \(n\)-ièmes d'un complexe (\(X^3 + 8\)). §10 : factorisation réelle de \(X^{2p+1} - 1\) et \(X^{2p} - 1\) (vérifiée de \(n = 2\) à 9) ; degré impair renvoyé au §12.
- §11 : exemple « de \(\mathbb C\) à \(\mathbb R\) » (\(1/(X^3 - 1)\), regroupement des pôles \(j\), \(\overline j\)) ; dérivée \(n\)-ième valable pour un pôle complexe ; quatrième usage : \(g^{(n)}(x) = (-1)^n n!\operatorname{Im}\frac{1}{(x - i)^{n+1}}\) pour \(g = \frac{1}{1 + x^2}\), \(g^{(2p)}(0) = (-1)^p(2p)!\) (vérifié jusqu'à \(n = 6\)) ; renvoi aux primitives de \(\frac{bx + c}{x^2 + px + q}\) (« Primitives », §7-§8).
- **§12 · Polynômes réels et fonctions numériques** (nouveau) : degré impair (TVI), Rolle (\(P\) scindé sur \(\mathbb R\) ⇒ \(P'\) scindé, racines entrelacées, démonstration par comptage), signe ; exemple \(X^3 - 3X + 1\) (trois racines localisées, dichotomie, valeurs \(2\cos\frac{2k\pi}{9}\)) ; erreur classique (réciproque de Rolle fausse, TVI sans unicité).
- Affichage : sept formules qui défilaient sur ordinateur mises en `aligned`/`gathered` ou scindées ; neuf autres formules longues (méthodes, exercices) coupées pour le téléphone ; intervalles \(]{-2}, -1[\) écrits sans espace parasite.

**Méthodes** : 10 → 10. Méthode 7 étendue (« Compter les racines : polynôme nul, déterminé, racines réelles », localisation TVI + Rolle) ; les trois encadrés « Piège » fusionnés en un encadré final **« Pièges classiques »** (huit pièges). Exemples éclair revérifiés.

**Exercices** : 12 → 12, réordonnés par difficulté (aucune vidéo, aucun renvoi extérieur aux numéros) : 01 division et racines, 02 Horner et Python (ancien 08), 03 multiplicité (ancien 02, **+ Q3** : racine double imposée à \(X^4 + aX^2 + bX + 3\), \(a = 0\), \(b = -4\), \((X-1)^2(X^2 + 2X + 3)\)), 04 degré, 05 restes, 06 \(X^4 + 4\), 07 éléments simples, **08 nouveau** « Racines réelles de \(X^3 + pX + q\) : TVI, Rolle, multiplicité » (remplace l'ancien 11, hors programme : relations de Viète complètes), 09 pôle double, 10 racines de l'unité, 11 éléments simples et sommes, Concours PT en fin **+ C5** (racines de \(T_n'\) par Rolle : les \(\cos\frac{k\pi}{n}\), vérifié de \(n = 2\) à 6). Tous les résultats vérifiés avec sympy ; codes Python du chapitre exécutés.

**Erreurs et défauts corrigés**

- §3 : « huit étapes » → neuf (le quotient de \(X^{10}\) par \(X - 2\)… a neuf termes) ; définition « les diviseurs de degré 0 de tout polynôme sont les constantes non nulles », maladroite, réécrite.
- §10 : encadré « (et 3) » incohérent → « en degré 1 et 3 il y a toujours une racine réelle ; en degré ≥ 4, \(X^4 + 1\) ».
- « Pour aller plus loin » : renvoi PGCD « Calculs algébriques, fin » → §9.
- Cartes : « intègre » (2), divisibilité par le seul reste (4), « au plus \(n\) (sans multiplicité) » (8), « Viète » et « coeff » (13, 14), sigle « DES » et « résidu » (17, 18), « Hors programme en PTSI » pour Lagrange, absent des deux programmes (40) ; cartes mal rendues par la mise en forme automatique (\(\mathbb C\), \(\mathbb R\), \(\mathbb K\) en italique, « deg » en italique, « n a » collé) réécrites en `\\( … \\)` ; cartes 23 et 29 qui débordaient au téléphone raccourcies.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments aux §1, §2, §3, §4, §6, §9, §10, §11 |
| Schémas interactifs | 0 | 2 | `pol-division` (§3), `pol-multiplicite` (§6), dans `chapitres/interactif/polynomes.js` (« dépend : trace-maths ») |
| Méthodes | 10 | 10 | méthode 7 étendue ; « Pièges classiques » unique |
| Exercices | 12 (dont 1 hors programme) | 12 (aucun hors programme) | 1 nouveau, 1 retiré, 2 questions ajoutées, ordre par difficulté |
| Cartes | 40 | 45 | 5 ajoutées en fin (dérivée formelle, \(\mathbb K_n[X]\), décomposition dans \(\mathbb R[X]\), signe près d'une racine, Rolle) ; 21 retouchées sur place sans déplacement (1 à 6, 8, 10 à 14, 17, 18, 20, 21, 23, 24, 25, 29, 40) |

Conservation de la progression : `node tools/regen/migration.js base.html index.html pol` donne « pol : 40 → 45 ;
états conservés 40/40 ; question et réponse retouchées : 2←2 3←3 4←4 11←11 13←13 14←14 » (ces six cartes,
retouchées sur leurs deux faces, gardent leur état par leur rang : chaque carte garde le sien).

**Simulateur** : aucun (le programme n'en appelle pas ; `drawFn` reste `null`). Les deux schémas interactifs
couvrent ce qu'un simulateur apporterait (algorithme pas à pas, allure selon la multiplicité, Rolle). Captures
de 12 états (4 exemples × étapes, 4 réglages de multiplicités avec et sans \(P'\)) sur ordinateur, téléphone et
thème sombre : textes lisibles, aucune erreur JS.

**Fiche de révision** : `fiches/src/polynomes.html` (`data-annee="1"`, domaine « Algèbre »), **2 pages** en
aperçu (`node tools/fiches.js polynomes --apercu`), pages relues ; `--site` non lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (polynomes absente
de `__FICHES` ; onglet « fiche » sans fiche pour les chapitres du lot MA-1) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/polynomes.js` OK ; suite `site --chapitres=polynomes` : tout est OK
(15 contrôles) ; suite `mobile --chapitres=polynomes` : tout est OK (16 contrôles) ; `apercu-chapitre.js
polynomes` : ordinateur « ✓ aucun problème », sans avertissement ; `--telephone` : « ✓ aucun problème »,
informations « formule qui défile dans son cadre » seulement (formules d'exercices lisibles par défilement).

**Points d'attention**

- L'ancien exercice 11 (relations coefficients-racines complètes, hors programme) a été remplacé par un exercice au programme ; les fonctions symétriques restent présentées dans « Pour aller plus loin ».
- Cartes 2, 3, 4, 11, 13, 14 retouchées sur leurs deux faces : progression gardée par rang (vérifié par l'outil de migration).
