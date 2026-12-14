### Inventaire du programme : « Diagrammes E-pH » (eph)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Constitution et transformations de la matière »,
partie 4.4.2 « Réactions d'oxydo-réduction », bloc « Diagrammes potentiel-pH » (`/home/user/pdf-pt/prog/ptsi.txt`,
lignes 1990 à 2010), avec l'introduction de la partie 4.4 (lignes 1871 à 1890) : les diagrammes sont un **outil
de prévision et d'interprétation** (traitement des eaux, analyses, extraction des métaux de leurs minerais,
corrosion), et **les conventions de tracé sont toujours précisées** ; l'analyse des conditions d'un protocole est
une mise en situation attendue.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : 10 § plus « Pour aller plus loin »
(corrosion), 9 méthodes et « Pièges classiques », 10 exercices (dont un « Concours PT »), 33 cartes, schémas
interactifs `eph-fer` et `eph-eau`, simulateur `drawEph` à 3 modes (corrosion du fer, stabilité de l'eau, fer
dans l'eau aérée), fiche absente.

Chapitres voisins (renvois, pas de doublon) : `oxred` (formule de Nernst, règle du γ, \(\log K^\circ\),
dismutation, eau de Javel, titre en volumes de l'eau oxygénée), `acidobase` (diagrammes de prédominance),
`precipitation` (domaines d'existence, précipitation sélective, amphotérie de Al(OH)₃), `cinetique` (vitesses),
`electrochimie` (2ᵉ année : courbes courant-potentiel, électrolyse du zinc, corrosion), `constantes` (0,06 V,
\(K_e\)).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Principe de construction d'un diagramme potentiel-pH | §4, §7, méthode 4 | ✅ | Bloc « Au programme » : la construction n'est exigible que dans son principe ; formule de vérification du §7 coupée sur plusieurs lignes (téléphone). |
| **Identifier les différents domaines d'un diagramme fourni** associés à des espèces données | §1, §2, méthode 1, schéma `eph-fer`, simulateur | ✅ mais 🔶 (un seul diagramme « fourni » à lire, le cuivre du Concours) | Nouvel **EXO 11** « Lire un diagramme fourni : l'aluminium » (figure à domaines A à D, amphotérie, frontières, confrontation à l'expérience) ; schéma `eph-fer` refait (domaines colorés, noms des espèces, téléphone) ; simulateur : nom des espèces et nature du domaine (prédominance ou existence) dans la lecture ; cartes 34 et 42. |
| **Déterminer la valeur de la pente** d'une frontière | §3, §7, méthode 2 | ✅ | EXO 02 : pentes justifiées par la demi-équation (notation « = » au lieu des flèches) ; carte 34 (frontières du fer). |
| **Justifier la position d'une frontière verticale** | §4, méthode 3 | ✅ | Nouvel encadré « Quelles frontières bougent avec \(c_{\text{tr}}\) ? » (une pour une, deux solides ; ion/solide, I₂/I⁻) ; carte 24 corrigée (elle disait à tort que toute frontière entre espèces dissoutes est fixe) ; EXO 06 réécrit (\(c_{\text{tr}} = 10^{-6}\), pK<sub>s</sub> 15,1 cohérent avec le cours, notations HO⁻ et pOH). |
| **Prévoir le caractère thermodynamiquement favorisé** d'une transformation **par superposition** | §6, §11, méthodes 7 et 10, simulateur (mode « Fer, eau et dioxygène ») | ✅ mais 🔶 (\(\log K^\circ\) « d'après l'écart entre les frontières », faux en général) | §6 et méthode 7 : \(\log K^\circ\) toujours calculé avec les \(E^\circ\), l'écart entre frontières ne donnant qu'une conclusion qualitative ; **nouveau §11** (hydrométallurgie du zinc : superposition fer, zinc, cuivre, figure, exemple chiffré) ; **méthode 10** « Choisir le pH et le réactif d'une séparation » ; cartes 36, 40, 41. |
| Diagramme de l'eau ; **prévoir la stabilité des espèces dans l'eau** | §5, méthode 6, schéma `eph-eau`, simulateur (mode « Stabilité de l'eau ») | ✅ | §5 : couples de l'eau écrits en milieu basique (mêmes droites) ; schéma `eph-eau` (écart constant de 1,23 V, téléphone) ; EXO 06 Q2 (espèces du fer stables dans l'eau à pH 7) ; carte 35. |
| **Prévoir une dismutation ou une médiamutation en fonction du pH** | §6, §8, méthode 8, simulateur (mode « Dichlore et pH ») | ✅ | Seuil général \(\text{pH}_d = 4{,}5 + 2\log c_{\text{tr}}\) ajouté au §8 (cohérent avec EXO 05 et le Concours d'« Oxydoréduction ») ; nouvel **EXO 09** (H₂O₂, espèce sans domaine) ; nouveau mode du simulateur sur le chlore ; cartes 18 et 19 (retouchées), 38 et 44. |
| **Confronter les prévisions à des données expérimentales**, interpréter les écarts en termes cinétiques | §9, méthode 9 | ✅ | §9 : les couples de l'eau sont lents (renvoi à `cinetique`) ; §6 (c) : oxydation de Fe²⁺ lente en milieu acide ; EXO 09 Q4 (eau oxygénée métastable), EXO 11 Q5 (aluminium : eau neutre et soude), §11 étape 4 ; cartes 37 et 43. |
| Capacité expérimentale : **mettre en œuvre des réactions d'oxydoréduction en s'appuyant sur des diagrammes potentiel-pH** | §10 (Winkler), §11, méthodes 9 et 10 | 🔶 (Winkler seulement) | §11 (choix du pH, de l'oxydant et du réducteur d'une purification) ; cartes 39 (Winkler : pourquoi basique puis acide) et 40. |
| Hors programme : domaines de corrosion, d'immunité, de passivation | Pour aller plus loin | ⚠️ (zones de corrosion au cœur du simulateur et du schéma du cours) | Zones gardées en fin de cours, marquées « 2ᵉ année » ; dans le simulateur, case à cocher « (2ᵉ année) », jamais affichées par défaut ; le mot « corrosion » retiré de la lecture du schéma `eph-fer` ; inox « au moins 10,5 % de chrome » ; phrase sur l'or corrigée (son domaine englobe la bande de l'eau). |
