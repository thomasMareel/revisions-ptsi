### Inventaire du programme : « Circuit linéaire du premier ordre » (premierordre)

Source : programme de physique-chimie PTSI 2021, partie 1.3 « Circuit linéaire du premier ordre » (avec le
commentaire commun aux parties 1.3 et 1.4) et fin de la partie 1.2 (condensateur, bobine) ; annexe 2,
« Équations différentielles » ; annexe 3, « Équations différentielles » (méthode d'Euler).

Inventaire refait le 2026-12-13 sur le chapitre déjà régénéré (commit `25d3560`, lot PC-1) : bloc « AU
PROGRAMME · PTSI », §1 à §10, 10 méthodes, 12 exercices dont un « Concours PT », 42 cartes (`poCards`),
simulateur `chapitres/interactif/premierordre.js` (modes « Réponse à un créneau », « Méthode d'Euler »…).
Audit de couverture : aucun chapitre n'a été modifié.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État |
|---|---|---|
| **1.2** Condensateur, bobine : utiliser les relations entre l'intensité et la tension | §1, §2 (conventions, bobine réelle \(L\) + \(r\), erreurs de signe) | ✅ |
| **1.2** Citer des ordres de grandeur des composants L et C | §1, §2 (tableaux, du pF au supercondensateur, du µH au henry) ; R : « Lois de l'électrocinétique — régime continu », §6 | ✅ |
| **1.2** Exprimer l'énergie stockée dans un condensateur ou une bobine | §1, §2 (démonstration par la puissance reçue) | ✅ |
| **1.3** Distinguer, sur un relevé expérimental, régime transitoire et régime permanent (échelon de tension) | §6 (« Mesurer τ sur un relevé expérimental »), §10 | ✅ |
| **1.3** Interpréter et utiliser la continuité de la tension aux bornes d'un condensateur ou de l'intensité traversant une bobine | §1, §2 (justification énergétique), §3 à §5, §10 ; méthode 2 | ✅ |
| **1.3** Établir l'équation différentielle du premier ordre vérifiée par une grandeur électrique dans un circuit à une ou deux mailles | §3, §4, §5 (une maille), §7 (deux mailles, loi des nœuds) | ✅ |
| **1.3** Déterminer la réponse temporelle dans le cas d'un régime libre ou d'un échelon de tension | §3 (charge), §4 (décharge), §5 (RL), §6 (forme générale), §7 ; suite d'échelons : §10 (créneau) | ✅ |
| **1.3** Déterminer un ordre de grandeur de la durée du régime transitoire | §6 (\(t_{5\,\%} = \tau\ln 20 \approx 3\tau\), \(5\tau\)) | ✅ |
| **1.3** (expérimental) Réaliser l'acquisition d'un régime transitoire, analyser ses caractéristiques ; confronter aux expressions théoriques | §6 (GBF en créneaux, méthodes des 63 %, de la tangente et du logarithme, résistance de sortie du GBF, confrontation par l'écart normalisé), §10 ; méthode 7 | ✅ |
| **1.3** Capacité numérique : méthode d'Euler pour simuler la réponse d'un système du premier ordre à une excitation de forme quelconque | §9 (programme Python, validation sur l'échelon, choix du pas, entrée sinusoïdale) ; méthodes 9, 10 ; exercice « Réponse à une rampe » | ✅ |
| **1.3** Stockage et dissipation d'énergie : réaliser un bilan énergétique | §8 (RC : moitié dissipée ; RL : pas de « moitié ») ; méthode 8 | ✅ |
| **Annexe 2** ED du 1er ordre à coefficients constants : identifier l'ordre, forme canonique, solution homogène, second membre constant | §3 (démonstration), §6 (forme canonique) ; méthodes 4, 5 | ✅ |
| **Annexe 2** Second membre \(A\cos(\omega t + \varphi)\) en notation complexe | §9 (réponse sinusoïdale calculée par Euler et comparée) ; notation complexe : renvoi « Régime sinusoïdal forcé et filtrage linéaire », §1 | ✅ |
| **Annexe 3** Mettre en œuvre la méthode d'Euler explicite pour une équation d'ordre 1 | §9 | ✅ |
| Constante de temps \(R_{\text{th}}C\) ou \(L/R_{\text{th}}\), \(R_{\text{th}}\) résistance vue sources éteintes (« raccourci de Thévenin ») | §6, §7 ; carte « Comment trouver rapidement τ dans un circuit à deux mailles ? » | ⚠️ léger |

14 capacités relevées (dont 2 en partie renvoyées), plus 1 ligne sur un outil hors de la lettre du programme.

**Écarts relevés**

- ⚠️ léger, à trancher (même remarque que pour « Lois de l'électrocinétique — régime continu », méthode 8) :
  la résistance « vue des bornes, sources éteintes » (§6, §7, une carte) n'est pas écrite dans le programme ;
  le chapitre établit toujours l'équation par les lois de Kirchhoff avant d'en donner ce raccourci, ce qui
  reste dans l'esprit du programme. Aucun autre écart : toutes les capacités de la partie 1.3 sont couvertes.

**Suite donnée le 2026-12-13** : statut du raccourci précisé dans « Lois de l'électrocinétique — régime
continu », méthode 8 ; ici, le chapitre établit toujours l'équation par les lois de Kirchhoff d'abord : gardé
tel quel.
