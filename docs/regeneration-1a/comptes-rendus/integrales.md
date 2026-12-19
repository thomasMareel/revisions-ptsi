# Rapport — régénération 1A : integrales (Intégrales), lot MA-2

Base `c96ad74`. Inventaire : `docs/programme-ptsi/mathematiques/integrales.md`.

## Ajouts et corrections

- **Programme** (section « Intégration », et intégration par parties et changement de variable du
  premier semestre) : le chapitre couvrait déjà toutes les capacités. Bloc « AU PROGRAMME · PTSI »
  repris dans l'ordre du chapitre : bornes dans l'ordre décroissant, démonstration des sommes de
  Riemann pour \(\mathcal C^1\), comparaison rectangles / trapèzes (bandeau), hypothèses de régularité
  non rappelées dans les calculs (premier semestre), Taylor-Young locale / Taylor-Lagrange globale ;
  « non exigible » (Taylor avec reste intégral) et « hors programme » (égalité de Taylor-Lagrange,
  continues par morceaux, Simpson) signalés ; renvoi au §12 et au simulateur.
- **Cours** : §1 à §11 gardés (numérotation inchangée).
  - §3 : encadré « Bornes dans l'ordre décroissant » (inégalités renversées, inégalité triangulaire
    avec \(|b - a|\)).
  - §6 : encadrement d'une fonction monotone sans dérivée ; tableau des approximations de \(\pi\)
    coupé en deux ; **programmes Python** `rectangles` et `trapezes` (exécutés, sortie recopiée et
    commentée : \(n \times\) erreur tend vers 1, \(n^2 \times\) erreur vers \(0{,}1667\), comparés aux
    majorants \(\frac{M_1}{2} \approx 1{,}30\) et \(\frac{M_2}{12} \approx 0{,}67\) ; `trapezes(g, 0, 1, 41)` de
    l'exercice 10).
  - §9 : bijectivité de \(\varphi\) inutile ; hypothèses de régularité non rappelées dans un calcul
    courant, mais indispensables quand \(\varphi\) n'est pas \(\mathcal C^1\) sur tout le segment.
  - **§12 nouveau** « Les résultats du chapitre et leurs hypothèses » : tableau de 12 résultats
    (hypothèses, conclusion, contre-exemple quand une hypothèse manque : \(\int_0^{-1} 1 = -1\), \(\sin\)
    sur \([0, 2\pi]\), \(\mathrm{e}^{it}\), \(\frac1t\) et Riemann, \(\sqrt t\) et les trapèzes, \(\lfloor t\rfloor\) et le
    théorème fondamental et l'IPP, \(\frac{1}{t^2}\), \(t = \frac1s\), \(M\) pris en \(a\) seulement), et une
    rédaction modèle (\(|\mathrm{e}^x - 1 - x - \frac{x^2}{2}| \le \frac{x^3}{2}\) sur \([0, 1]\)).
  - Plusieurs dizaines de formules longues coupées (`aligned`, `gathered`, ou formule en ligne scindée) :
    plus aucune ne défile à l'ordinateur (10 avant) ; au téléphone, il reste de petits défilements
    (4 à 34 px) et le tableau du §12, qui défile dans son cadre.
- Tous les calculs (cours, méthodes, exercices, cartes, simulateur, code Python) revérifiés en Python
  et sympy : aucune erreur trouvée dans la base.
- **Méthodes** 10 → 10 (méthode 8 renvoie aux programmes Python du §6 ; une formule en ligne coupée).
- **Exercices** 12 → 12 : exercices 1 à 6 réécrits, solutions détaillées et contrôles numériques
  (EXO 1 : Q5 \(\int_{-1}^2 |x|\,\mathrm{d}x = \frac52\) ajoutée ; EXO 2 : Q3 \(\frac\pi4 - \frac{\ln 2}{2}\) ; EXO 4 :
  trois sommes de Riemann ; EXO 5 : \(\int_0^\pi \mathrm{e}^x\cos x\,\mathrm{d}x\) par deux méthodes ; EXO 6 : Q4,
  \(F\) bornée par \(\frac43\), limite \(\frac{\pi}{2\sqrt2}\)) ; exercices 7 à 12 relus, formules coupées.
- **Cartes** 39 → 43 : 4 ajoutées en fin de paquet (dérivée de \(\int_{u(x)}^{v(x)} f\), sens de l'erreur des
  rectangles et des trapèzes, inégalités avec bornes décroissantes, égalité de Taylor-Lagrange
  préfixée « Hors programme en PTSI (pour aller plus loin) »). Réponses retouchées sur place
  (questions inchangées) : 2, 10, 13, 14, 15, 16 (hypothèses précisées), 4, 11, 39 (réécrites en
  `\( … \)` : elles débordaient au téléphone). Migration (`tools/regen/migration.js`) : 39/39 états
  conservés.

## Simulateur

Refait dans `chapitres/interactif/integrales.js` (« dépend : trace-maths », `window.drawInt`, même
nom) ; ancien code retiré du grand script d'`index.html` (fonction et bloc seulement, `check_js.py`
→ 0 bloc en erreur), panneau `int-simu` réécrit, `#int-canvas{ --h:560px; }`. « L'intégrale sur un
graphe », 4 cas (`data-int-mode`), deux graphes superposés, 5 mesures, badge toujours renseigné :
- **Escaliers et aire** (§1, §2) : \(\varphi_n \le f \le \psi_n\) (minimum et maximum exacts sur chaque
  morceau), aire algébrique en deux couleurs, \(\int\varphi_k\) et \(\int\psi_k\) pour \(k \le 50\) ; \(t^2\),
  \(\sin\) sur \([0, \frac{3\pi}{2}]\), \(t^3 - t\), \(\mathrm{e}^{-t^2}\), \(\frac1t\).
- **Rectangles et trapèzes** (§6) : figures, erreurs et majorations du cours en échelles
  logarithmiques (pentes \(-1\) et \(-2\)), \(n\) garanti pour \(10^{-6}\), sens de l'erreur ; \(\pi\), \(K\),
  \(\ln 2\), \(\sin\) (rectangles = trapèzes), \(\sqrt t\) (dérivée non bornée : aucune majoration).
- **Intégrale et primitive** (§7) : aire de \(a\) à \(x\), graphe de \(F\) et sa tangente de pente \(f(x)\),
  taux d'accroissement ; bornes dans l'ordre décroissant ; \(\lfloor t\rfloor\) (point anguleux de \(F\)).
- **Taylor-Lagrange** (§10) : \(T_n\), bande \(T_n \pm M\frac{|x|^{n+1}}{(n+1)!}\), erreur et majorant selon
  \(n\) ; \(\exp\), \(\sin\), \(\cos\), \(\ln(1 + x)\) (majorant qui diverge pour \(x \gt 1\) ou \(x \lt -\frac12\)).
23 réglages essayés (valeurs revérifiées), captures regardées à l'ordinateur, au téléphone et en
sombre ; légendes placées loin des courbes, libellés ≥ 12 px, couleurs du thème.

## Fiche

`fiches/src/integrales.html`, `data-annee="1"`, 2 pages (bandeau : six résultats et leurs
hypothèses ; §1 à §11, méthodes, rédaction type, pièges). Composée en essai seulement (pas de
`--site`).

## Contrôles

`node tools/chapitres.js` ; `validate.py` (seuls les messages du registre des fiches) ; `check_js.py` →
0 bloc en erreur ; `node --check chapitres/interactif/integrales.js` ; `apercu-chapitre.js integrales`
et `--telephone` → ✓ aucun problème ; fiche → ✓ (2 pages) ; migration des cartes : 39 → 43, états
conservés 39/39 ; suites `site` et `mobile` (`--chapitres=integrales`) → TOUT EST OK.

## Points d'attention

- `GABARIT-CHAPITRE.md` (ligne « `window.drawInt = drawInt;` ») se servait de la fin de l'ancien
  simulateur comme repère pour coller un nouveau simulateur : ce repère n'existe plus (fichier hors
  de mon périmètre, à mettre à jour par l'intégrateur).
- `docs/programme-ptsi/mathematiques/README.md` : la liste des inventaires n'a pas encore de ligne
  pour le lot MA-2 (`integrales.md`).
- Ligne `#int-canvas{ --h:560px; }` modifiée dans la région SIMU (commentaire compris) : conflit de
  fusion possible si un autre rédacteur touche une ligne voisine.
