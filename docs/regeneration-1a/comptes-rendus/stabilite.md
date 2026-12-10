# Rapport — régénération 1A, chapitre `stabilite` (préfixe `stab`), lot SI-2, base `7a4c5a5`

**Ajouts.** §1 complété (pôle simple nul = limite de stabilité ; stabilité indépendante de l'entrée : consigne
et perturbation ont le même dénominateur \(1 + H_{BO}\), exemple chiffré) ; **nouveau §9 « Calcul numérique et
mesure »** (capacité B3, absente) : marges et pôles calculés en Python (dichotomie sur log ω, phase en somme des
arguments, `numpy.roots`, code exécuté et sorties recopiées), relevé de Bode expérimental confronté au modèle
(retard de 0,1 s identifié, dépassement 63 % expliqué, gain réglé de nouveau) ; bloc « AU PROGRAMME » : C2, C1, B3.
§1 à §8 gardés (numéros et titres).

**Erreurs corrigées.** Concours PT : trois `<div class=\"formula\">` (classe cassée) ; C3 « 9 % » → 8 % (8,3 %).
Cartes 2-25 en Unicode mal rendues (Mφ, HBO(jωc0), Klim, « −gain lu ») → `\( … \)` ; carte 4 « MG ≥ 6 dB » →
« 6 à 10 dB ». Exercices 1-6 d'ancien style (flèches, coches) repris. Formules longues coupées (`aligned`).
Toutes les valeurs numériques du chapitre revérifiées par script (détail : `inventaire.md`).

**Comptes.** Méthodes 9 → 10 (méthode 10 : marges par programme, confrontation à la mesure). Exercices 11 → 12
(11 + Concours PT ; nouveau 09 « Valider un modèle par la mesure » ★★★ ; ordre de difficulté croissante, ceux
qui touchent aux correcteurs en dernier). Cartes 41 → 45 (2-25 réécrites au même rang, 42-45 ajoutées en fin :
progression conservée).

**Simulateur `drawStab`** (nouveau, `chapitres/interactif/stabilite.js`, onglet `stab-simu`, ligne
`#stab-canvas{ --h:560px; }`) : FTBO choisie parmi les cas types du §7 (préréglée sur les exemples du cours),
K (log), τ₁, τ₂ / τa, τ₃, retard T. Vues « Pôles et réponse » (plan complexe à échelle égale, pôles hors cadre
fléchés, ±jωπ, droites ξ = 0,7, trajet des pôles en option ; réponse indicielle, D%, t5%), « Bode et marges »,
« Marges selon K » (K_lim, K pour Mφ = 45°). Revers et pôles d'accord dans 22 cas testés hors navigateur ;
retrouve 31,7°/14,8 dB/K_lim 22, 39 % et 63 % (§4, §9), 30,2 % (exercice 9). Téléphone : graphes empilés.

**Fiche** `fiches/src/stabilite.html` (`data-annee="1"`) : 2 pages, colonnes équilibrées (`--site` non lancé).

**Vérifications.** `apercu-chapitre` ordinateur et téléphone : ✓ aucun problème (captures regardées, simulateur
dans 14 réglages, clair et sombre) ; `check_js` 0 erreur ; `node --check` OK ; `validate.py` : seulement registre
des fiches (attendu) et `drawBode`/`drawPrec`/`drawSeq` absents (chapitres voisins, pas les miens) ; suite
`site --chapitres=stabilite` : même seul échec (drawFn des voisins), simulateur peint clair et sombre ;
suite `mobile` : 16 contrôles OK (0 débordement à 390 px sur les 7 panneaux, aucune erreur console).

**Points d'attention.** Exercices 10 et 11 : questions de 2ᵉ année (avance de phase, PI) signalées sur place.
Le trajet des pôles du simulateur est un lieu des racines (hors programme, signalé). Téléphone : 26 formules
ou tableaux défilent encore dans leur cadre (infos, pas d'erreur). Badge « marges insuffisantes » en classe
`aperiodique` (gris), « instable » en `critique`.
