# État — régénération 1A, chapitre `precision` (préfixe `prec`), base `7a4c5a5`

Pause demandée le 2026-12-09. **Aucun fichier du worktree n'a été modifié** (HEAD = 7a4c5a5, arbre propre).
Seul fichier écrit : `calc/modeles.py` (vérification numérique des modèles du simulateur, scipy).

## Fait (lecture et analyse)

- Consignes, CLAUDE.md, GABARIT (« Ajouter un simulateur »), docs/interface.md (Simulateurs, Schémas
  interactifs), docs/schemas-simulateurs.md (Principes), modèles `correcteurs.js` (drawCorr : FT factorisées,
  Routh, expm/lineariser/simuler, mesures D%/t5, graduer) et `premierordre.js`, socle `commun.js`
  (`I.toile`, `I.graphe`, `I.affiche`, `I.fleche`, `I.animer`).
- Programme SI lu (`/home/user/pdf-pt/prog/si.txt`) : C1 critères du cahier des charges (S2), C2 rapidité
  (t5 %, tm, bande passante) et précision (TVF, écart/erreur statique consigne OU perturbation, erreur de
  traînage, lien classe-écart) (S2), B3 confronter modèle et mesures (S2), A3 structure, poursuite/régulation (S1).
- Chapitre lu en entier : 8 § + « Pour aller plus loin », 9 méthodes, 12 exercices (dont Concours), 40 cartes.
  **Tous les calculs vérifiés justes** (§1 à §8, méthodes, exos 04, 05, 07 à 11, Concours) ; seules
  faiblesses : notations anciennes (K₀, K_v, ε₀, v) dans exos 01-02 et cartes 2, 4, 18, 21 ; cartes PI sans
  préfixe « Hors programme en PTSI (vu en 2ᵉ année) » (cartes 9, 22).
- Panneau `prec-simu` d'index.html (l. ≈ 15025) : vide (« à écrire »), `drawFn:'drawPrec'` déjà dans CHAPTERS.
  Paquet `const precCards` à la l. ≈ 23338. Hauteurs de toile : région SIMU l. ≈ 2342-2440 (ajouter
  `#prec-canvas{ --h:560px; }` ; attention `#pre-canvas` existe déjà, c'est un autre chapitre).

## Reste à faire (dans l'ordre)

1. `inventaire.md` (tableau capacité | § | état | fait). Lacunes repérées : bande passante non définie dans
   le chapitre (🔶, renvoi bode §8) ; règle générale classe ↔ écart dû à une perturbation (🔶) ; tableau des
   critères C1 (🔶) ; stabilité (renvoi `stabilite`) ; t5 1er/2e ordre (renvois sys1/sys2).
2. Cours `chapitres/precision.html` (garder §1-§8, numéros et titres) :
   - bloc AU PROGRAMME réécrit (capacités réelles, renvois aux §) ;
   - §1 : tableau des critères du cahier des charges (stabilité / précision / rapidité, où les lire) ;
   - §2 : définition de K = lim p^α H_BO(p) et de son unité (s^−α) ;
   - §3 : formule ε(p) = E/(1 + H_BO) + G₂D/(1 + H_BO) (perturbation soustraite) et tableau général :
     aucun intégrateur → Δs = −K₂D₀/(1 + K) ; intégrateur(s) seulement en aval → Δs = −D₀/K₁ ;
     au moins un en amont → 0 (vérifié sur l'exemple 2 du §3 : −1/8) ;
   - §4 : encadré définition de la bande passante à −3 dB de la FTBF (cohérente avec bode §8).
3. Méthodes : retouches de notation ; ajouter **Méthode 10 « Confronter le modèle à des mesures »** (B3).
4. Exercices (rester à 12) : retirer l'exo 03 (PI, copie de l'exemple du §5 et redite de l'exo 08 — à
   signaler au rapport) ; retoucher 01-02 (K, εs, εv, a, retard de traînage) ; ajouter un exercice ★★
   « Lire les performances sur un relevé et confronter au modèle » (SVG d'une réponse « mesurée » d'un 3ᵉ
   ordre comparée à un modèle du 2ᵉ ordre) ; ordre proposé : 01, 02, 04, nouveau, 07, 09, 10, 11, 05 (PI),
   08 (PI), 06 (Ziegler-Nichols, hors programme), Concours ; renuméroter.
5. Cartes (40 → 45) : retouches sur place, **une seule des deux faces par carte** (réponses des cartes 2, 3,
   4, 6, 7, 9, 17, 18, 21, 22) ; ajouter à la fin : définition de t_r5 %, bande passante −3 dB, effet
   permanent d'une perturbation selon la position des intégrateurs, critères du cahier des charges (C1),
   confronter modèle et essai.
6. Simulateur `drawPrec` dans `chapitres/interactif/precision.js` + balisage du panneau `prec-simu` + ligne
   `#prec-canvas{ --h:560px; }`. Conception arrêtée :
   - FTBO (retour unitaire, = exemples du cours) : classe 0 `K/((1+0,5p)(1+0,05p))` (convoyeur §8 : K = 19 →
     εs 5 %, D₁ 26,5 %, t5 0,27 s, Mφ 44° ; K = 7,65 → D₁ 10 %) ; classe 1 `K/(p(1+0,1p))` (§4, §7) ;
     classe 2 `K(1+0,5p)/(p²(1+0,05p))` (stable ∀K) ; « classe 2 sans zéro » `K/(p²(1+0,5p))` (piège du §2,
     toujours instable). Case « constante de temps négligée 0,02 s » (pôle ajouté en amont) : limites
     K < 40 (classe 0), K < 60 (classe 1), K < 120 (classe 2) → instabilité à fort gain.
   - Chaîne amont A / aval B, perturbation D₀ = 0,5 soustraite entre les deux, à mi-essai ; réglage
     « perturbation : aucune / après l'intégrateur (intégrateur en amont) / avant l'intégrateur (en aval) ».
     Classe 0 : A = K/(1+0,05p), B = 1/(1+0,5p) ; classe 1 : A = K[/p], B = [1/p]·1/(1+0,1p) ; classe 2 :
     A = K(1+0,5p)/(1+0,05p)[/p²], B = [1/p²]. TVF : Δε = +D₀/(1 + K) (classe 0), +D₀/K (intégrateur en aval),
     0 (en amont).
   - Consigne : échelon E₀ = 1, rampe a = 1, parabole t²/2 (εs = 1/(1+K) ; εv = a/K ; εa = b/K ; 0 ou ∞).
   - Mode « Réponse temporelle » : haut e(t) et s(t) (bande ± 5 %, t5, instant de la perturbation) ; bas
     ε(t) avec la valeur finale prévue par le TVF en tirets (loupe sur le régime permanent si besoin) ;
     tuiles l1-l5 : écart prévu (TVF), écart lu, D₁ (ou retard de traînage), t5 (réponse à un échelon),
     effet de la perturbation ou Mφ ; badge : conclusion (ou « instable : TVF inapplicable »).
   - Mode « Compromis selon K » : en fonction de K (échelle log) écart permanent, t5, D₁, zone instable,
     K courant ; deux curseurs « écart toléré », « dépassement toléré » → intervalle de gains admissibles
     (classe 0 : aucun pour 5 % et 10 %, message « il faut un correcteur (2ᵉ année) »).
   - Simulation exacte par exponentielle de matrice (reprendre `lineariser`/`expm`/`simuler` de
     correcteurs.js, générateur de rampe/parabole intégré à l'état), stabilité par Routh, Mφ par Bode exact.
   - Défaut : classe 0, K = 19, échelon, sans perturbation (retrouve la figure du §8).
7. Fiche `fiches/src/precision.html` (`data-annee="1"`, 2 pages, modèles maxwell/serient/dyn2a).
8. Vérifications § 7 des consignes (chapitres.js, validate.py, check_js.py, node --check, suites site et
   mobile `--chapitres=precision`, apercu ordinateur/téléphone + captures, fiche), puis livraison
   `livrer.sh 7a4c5a5 "régénération 1A : precision"` et rapport.

## Notes pour reprendre

- Commandes Bash : une commande simple à la fois (les commandes composées avec `cd` sont refusées) ;
  écrire les scripts avec l'outil Write puis les lancer.
- Avant Playwright : `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
- Résultats de `calc/modeles.py` (D₁, t5, Mφ selon K pour chaque classe) : relancer `python3 calc/modeles.py`.
