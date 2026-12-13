### Inventaire du programme : « Signaux périodiques et spectres » (signaux)

Source : programme de physique-chimie PTSI 2021, partie 1.5 « Filtrage linéaire », ligne « Signaux
périodiques » (le reste de la partie 1.5 est l'objet de « Régime sinusoïdal forcé et filtrage linéaire »,
`filtres`) ; partie 1.6, « Exemples de signaux. Signal sinusoïdal » (le reste : « Propagation d'un signal et
interférences », `ondes`) ; partie 1.4 pour les grandeurs d'un signal sinusoïdal ; formation expérimentale,
§ 2.2 « Mesures de temps et de fréquences » et § 2.3 « Électricité » (nature d'une mesure, GBF, résolution) ;
annexe 2 (valeur moyenne, série de Fourier, courbes paramétrées) ; annexe 3 (méthode des rectangles).

Inventaire refait le 2026-12-13 sur le chapitre déjà régénéré (commit `25d3560`, lot PC-1) : bloc « AU
PROGRAMME · PTSI », §1 à §11, « Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un
« Concours PT », 45 cartes (`sigCards`), simulateur `chapitres/interactif/signaux.js`. Audit de couverture :
aucun chapitre n'a été modifié.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.
FE = formation expérimentale.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État |
|---|---|---|
| **1.6** Identifier les grandeurs physiques correspondant à des signaux acoustiques, électriques, électromagnétiques | §1 (tableau « grandeur qui oscille ») ; complément : « Propagation d'un signal et interférences », §1 | ✅ |
| **1.6** Citer quelques ordres de grandeur de fréquences dans les domaines acoustique, mécanique et électromagnétique | §1 (tableau, de la houle à la lumière) ; voir aussi « Grandeurs & constantes usuelles », §6 | ✅ |
| **1.4** Caractériser un signal sinusoïdal par son amplitude, sa phase, sa période, sa fréquence, sa pulsation | §1 (définitions, lecture d'un oscillogramme) ; méthode 1 | ✅ |
| **FE 2.2** Reconnaître une avance ou un retard de phase | §2 (définition, figure, exemple « avance ou retard ? ») | ✅ |
| **FE 2.2** Passer d'un décalage temporel à un déphasage et inversement | §2 (\(\varphi = 2\pi\,\Delta t/T\), plus court décalage) ; méthode 2 | ✅ |
| **FE 2.2** Repérer précisément le passage par un déphasage de 0 ou en mode XY | §2 (« Le mode XY de l'oscilloscope », ellipse) ; méthode 3 | ✅ |
| **Annexe 2** Ellipse paramétrée \(x = a\cos\omega t\), \(y = b\cos(\omega t - \varphi)\) : la tracer pour \(\varphi = 0\), \(\pi/2\), \(\pi\) | §2 (figure du mode XY) | ✅ |
| **1.5** Définir la valeur moyenne et la valeur efficace d'un signal | §3, §4 (signaux usuels, composantes continue et alternative) | ✅ |
| **Annexe 2** Exprimer la valeur moyenne sous forme d'une intégrale ; valeurs moyennes sur une période de \(\cos\), \(\sin\), \(\cos^2\), \(\sin^2\) | §3 (définition, moyennes à connaître, moyenne d'une dérivée) ; méthode 4 | ✅ |
| **1.5** Établir par le calcul la valeur efficace d'un signal sinusoïdal | §4 (démonstration, \(S_m/\sqrt2\)) ; méthode 5 | ✅ |
| **FE 2.3** Définir la nature de la mesure effectuée (valeur efficace, valeur moyenne, amplitude, valeur crête à crête) ; limites de l'appareil (bande passante, résistance d'entrée) | §5 (oscilloscope, couplages AC/DC, multimètre DC/AC/AC+DC, appareil TRMS) ; méthode 8 | ✅ |
| **FE 2.3** Mesurer une tension ; une intensité à l'oscilloscope aux bornes d'une résistance adaptée | §5 ; détail : « Lois de l'électrocinétique — régime continu », §11 | ✅ |
| **1.5** Analyser la décomposition fournie d'un signal périodique en une somme de fonctions sinusoïdales | §6 (fondamental, harmoniques, spectre ; trois décompositions à savoir lire) ; méthode 6 | ✅ |
| **Annexe 2** Utiliser un développement en série de Fourier fourni par un formulaire | §6 (« exploiter un spectre fourni ») | ✅ |
| **1.5** Interpréter le fait que le carré de la valeur efficace d'un signal périodique est égal à la somme des carrés des valeurs efficaces de ses harmoniques | §7 (puissance portée par chaque harmonique d'un carré) ; méthode 7 | ✅ |
| **1.5** (expérimental) Détecter le caractère non linéaire d'un système par l'apparition de nouvelles fréquences | §8 (terme quadratique, écrêtage, redressement) ; méthode 9 | ✅ |
| **FE 2.2** Analyse spectrale : choisir de façon cohérente la fréquence d'échantillonnage et la durée totale d'acquisition | §9 (\(f_e \gt 2f_{\max}\), \(\Delta f = 1/T_a\)), §11 (base de temps d'un oscilloscope numérique) ; méthode 10 | ✅ |
| **FE 2.2** Effectuer l'analyse spectrale d'un signal périodique à l'aide d'un oscilloscope numérique ou d'une carte d'acquisition | §9 (programme Python : synthèse à partir d'un spectre fourni, spectre recalculé, fuite spectrale), §11 | ✅ |
| **FE 2.2** Mettre en œuvre une méthode de mesure de fréquence ou de période (fréquencemètre, oscilloscope, carte d'acquisition) | §10 (temps de porte, mode période, déclenchement) | ✅ |
| **FE 2.3** Produire au GBF un signal de valeur moyenne, de forme, d'amplitude et de fréquence données | §10 (« Régler un GBF », offset, réglage 50 Ω / High Z) | ✅ |
| **FE 2.3** Expliquer le lien entre résolution, calibre, nombre de points de mesure | §11 (\(q = U_{\text{plage}}/2^n\), calibre vertical) | ✅ |
| **Annexe 3** Méthode des rectangles (valeur approchée d'une intégrale) | §9 (moyenne et valeur efficace d'échantillons = méthode des rectangles) | ✅ |
| **1.5** (expérimental) Étudier le filtrage linéaire d'un signal non sinusoïdal à partir d'une analyse spectrale ; utiliser une fonction de transfert pour étudier la réponse à un signal périodique | renvoi « Régime sinusoïdal forcé et filtrage linéaire », §8 | ✅ |
| **1.5** Capacité numérique : simuler l'action d'un filtre sur un signal périodique dont le spectre est fourni | renvoi « Régime sinusoïdal forcé et filtrage linéaire », §12 (la synthèse d'un signal à partir de son spectre est faite ici, §9) | ✅ |
| **1.6** Somme de deux signaux sinusoïdaux de même fréquence : rôle du déphasage | §2 (amplitude de la somme) ; étude : « Propagation d'un signal et interférences », §6 | ✅ |
| Hors programme : calcul des coefficients de Fourier, phénomène de Gibbs, taux de distorsion harmonique, puissance active \(UI\cos\varphi\), fenêtres de pondération | « Pour aller plus loin · hors programme » ; exercice 11 et cartes 6 à 9, 12, 16, 23, 24 préfixés « Hors programme » | ✅ signalé |
| Cartes 17 et 18 : « puissance active » d'une résistance, d'une bobine ou d'un condensateur en régime sinusoïdal forcé (\(\cos\varphi\)) | cartes du paquet `sigCards` | ⚠️ léger |

25 capacités relevées (dont 2 renvoyées à « Régime sinusoïdal forcé et filtrage linéaire » et 2 en partie à d'autres chapitres), plus 2 lignes hors programme.

**Écarts relevés**

- ⚠️ léger : les cartes 17 (« Puissance active d'une résistance pure en RSF ») et 18 (« Quelle est la
  puissance active d'une inductance ou d'un condensateur idéaux ? », réponse par \(\cos\varphi = 0\))
  emploient la notion de puissance active, que la carte 16 et le cours (« Pour aller plus loin ») déclarent
  hors programme en physique-chimie (SI de 2ᵉ année), sans le préfixe « Hors programme en PTSI ». Le contenu
  utile reste au programme (puissance moyenne \(RI_{\text{eff}}^2\) ; puissance moyenne nulle pour L et C,
  puisque la moyenne d'une dérivée est nulle, §3) : reformuler la question en « puissance moyenne » (retouche
  de texte sur place, sans perte de progression) ou ajouter le préfixe.
- Aucune capacité absente ni à approfondir dans le périmètre du chapitre.

**Corrigé le 2026-12-13 (intégration du lot PC-1)** : questions des cartes 17 et 18 reformulées en
« puissance moyenne reçue » (réponses inchangées, progression conservée).
