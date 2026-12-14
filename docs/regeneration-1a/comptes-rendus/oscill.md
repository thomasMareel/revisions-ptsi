# Rapport — régénération 1A : oscill (Oscillateurs harmoniques), lot PC-3

Base `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/oscill.md`. Toutes les capacités du
programme sont couvertes, dans le chapitre ou par un renvoi vers un chapitre voisin : partie 1.4 côté
mécanique, pendule simple (2.2), petits mouvements et capacité numérique non linéaire (2.3). Les voisins
sont `rlc`, `filtres`, `energie`, `mecpt` et `mvtsolide`.

**Cours (§1 à §11 gardés, numéros et titres inchangés ; §12 et §13 nouveaux)**

- Bloc « Au programme · PTSI » : liste réécrite, fidèle au programme. Elle couvre toute la partie 1.4, le
  pendule (2.2), les petits mouvements et la capacité numérique (2.3), et les deux capacités
  expérimentales. Le paragraphe de renvois pointe vers `rlc` §1-§3 et §6 et vers `filtres` §1-§3.
  La mention périmée « impédances traitées dans Circuit RLC série » est corrigée.
- §1 : reconnaissance d'un oscillateur par le développement de \(E_p\) à l'ordre 2, avec \(k=E_p''(x_e)\).
  Renvoi à `energie` §7-§8.
- §3 : l'équation du pendule est maintenant **établie** par le principe fondamental projeté sur
  \(\vec e_\theta\). Avant, elle était seulement citée. Nouvelle figure : base polaire, poids, tension,
  angle \(\theta\). Liens vers `mecpt` §11 et `mvtsolide` §6.
- §6 :
  - nouveau paragraphe « Stabilité » : critère \(a\gt0\), \(b\gt0\) (renvoi à `rlc` §3), frottement
    négatif, oscillations entretenues ;
  - nouveau tableau « influence de \(m\), \(k\), \(\alpha\) » sur \(\omega_0\), \(Q\), \(\tau\) et sur
    l'allure du relevé ;
  - exemple chiffré « changer la masse ».
- §7 : réponse **détaillée** à un échelon, départ au repos (pseudo-périodique et critique, vitesse).
  Premier dépassement \(D\), avec ses valeurs pour \(Q\) = 0,7, 1, 2 et 5.
- §8 : continuités et correspondance des résonances (vitesse ↔ intensité, élongation ↔ \(u_C\)) ;
  paragraphe « Similitude des comportements ».
- §9 et §10 : contenus et numéros gardés, car `filtres` y renvoie. Équation complexe écrite
  explicitement, dérivation de \(\underline V_m\) détaillée, renvoi au §12 (bande à mi-puissance).
- **§12 « Bilans d'énergie de l'oscillateur amorti »** :
  - bilan de puissance ;
  - régime libre par paliers, avec une figure (\(E_c\), \(E_p\), \(E_m\), enveloppe \(e^{-2t/\tau}\),
    spirale de phase) ;
  - puissance moyenne en régime forcé et résonance en puissance ;
  - sens énergétique de \(Q\), exact en \(\omega_0\) ;
  - exemple chiffré.
- **§13 « En travaux pratiques : transitoire et résonance »** :
  - acquisition d'un régime libre : palette, freinage par courants de Foucault (renvoi à `induction`
    §10), capteurs, fréquence d'échantillonnage ;
  - régression de \(\ln x_n\), avec un programme Python exécuté ;
  - caractérisation d'une résonance (excitation par le point d'attache, attente de quelques \(\tau\),
    précautions) et exemple de balayage.
- Méthodes 6, 7 et 9 complétées : réponse explicite à l'échelon, régression, puissance moyenne.
- Une trentaine de formules coupées (`aligned`) ou scindées pour le téléphone. Aucune formule ne défile
  plus, ni à l'ordinateur ni au téléphone.

**Erreurs corrigées**

- Exercice 05 : « douze fois plus » devient « près de 13 fois plus » (le rapport vaut 12,6).
- Cartes retouchées sur place, réponse seule, question et rang inchangés :
  - carte 10 : seuils chiffrés, 14° pour \(\sin\theta\approx\theta\), 23° pour la période ;
  - carte 19 : la résonance en vitesse a lieu en \(\omega_0\), et non en « \(\omega_r=\omega_0\) » ;
  - carte 24 : distinction entre la puissance de la force (≤ 0) et la puissance dissipée (≥ 0) ;
  - carte 35 : \(Q=2\pi E_m/\mathcal E_{\text{diss}}\) est exact en régime forcé à \(\omega_0\) ;
  - cartes 4, 25 et 33 : réécrites (en `\( … \)` ou coupées) car elles sortaient de la colonne au
    téléphone.
- Toutes les valeurs numériques du cours, des méthodes et des exercices ont été recalculées. Seule
  l'erreur de l'exercice 05 a été trouvée.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Méthodes | 10 | 10 | méthodes 6, 7 et 9 complétées |
| Exercices | 12 | 12 | 11 (dont le 11 hors programme, signalé) + « Concours PT » ; corrigés recalculés, formules coupées |
| Cartes | 39 | 45 | 40 stabilité, 41 échelon et dépassement, 42 influence de \(m\), \(k\), \(\alpha\), 43 puissance moyenne, 44 mesure de \(\tau\) par régression, 45 équation du pendule |

Migration (`tools/regen/migration.js`) : 39 → 45, 39 états conservés sur 39.

**Simulateur `drawOsc` (enrichi)** : `chapitres/interactif/oscill.js`, panneau `osc-simu`.

- Les quatre modes existants sont justes (vérifiés contre le cours). Le mode **« Énergie »** est ajouté
  (bouton `data-osc-mode="energie"`) :
  - \(E_c\), \(E_p\), \(E_m\) rapportées à \(E_0=\tfrac12kX_0^2\) ;
  - énergie dissipée en aplat, enveloppe \(e^{-2t/\tau}\) ;
  - portrait de phase en \((x,\dot x/\omega_0)\), où les courbes d'énergie constante sont des cercles ;
  - mêmes couleurs que la figure du §12.
- Le badge du régime forcé est maintenant fondé sur le déphasage réel. Avant, il annonçait une
  « quadrature de phase » pour \(|u-1|\lt0{,}08\) alors que la phase valait −56° à \(u=0{,}95\).
- Mesures du régime libre : les racines \(r_1\), \(r_2\) (ou la racine double) remplacent un doublon
  (« temps de réponse à 5 % » apparaissait deux fois). En mode échelon, le premier dépassement \(D\) est
  affiché.
- Au téléphone :
  - 3 graduations de temps au lieu de 5 (elles se chevauchaient) ;
  - l'étiquette « réponse à 5 % » passe à gauche du trait près du bord droit ;
  - la légende du mode forcé est dégagée des courbes.
- Lead et notice du panneau mis à jour (cinq situations, §12).
- Cas extrêmes essayés (\(\alpha=0\) ; \(m=5\), \(k=1\), \(\alpha=20\)) : aucune erreur, aucune mesure
  vide.
- Captures regardées à l'ordinateur, au téléphone et en thème sombre.

**Fiche** : `fiches/src/oscill.html` (`data-annee="1"`, modèle `rlc`), 2 pages.

- L'essentiel : forme canonique, \(\omega_0\), \(Q\), \(\tau\), tableau des trois régimes, stabilité.
- Puis §1 à §13 et les pièges.
- `node tools/fiches.js oscill --apercu` → ✓, pages regardées. `--site` n'a pas été lancé.

**Contrôles**

- `chapitres.js` : OK.
- `validate.py` : restent seulement les messages sur les fiches (registre non régénéré).
- `check_js` : 0 bloc en erreur. `node --check chapitres/interactif/oscill.js` : OK.
- Suite `site --chapitres=oscill` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=oscill` : TOUT EST OK (16 contrôles).
- Aperçus ordinateur et téléphone : ✓, captures regardées. Au téléphone, seuls défilent dans leur cadre
  six schémas SVG fixes, comme prévu.
- Migration des cartes : 39 → 45, 39/39 états conservés.
- Le contrôle « simulateurs : chaque cas se dessine » de la suite `interactions` a été reproduit par un
  script de capture. Les 5 cas peignent la toile et remplissent le badge et les 5 mesures.

**Points d'attention**

- Le tableau du §6 utilise des flèches (↗, ↘, =), expliquées dans la phrase qui le précède. Elles le
  font tenir sans défilement au téléphone.
- `Q ≈ 2π E_m/|ΔE_m|` reste une approximation en régime libre (§5). Le §12 précise qu'elle est exacte en
  régime forcé à \(\omega_0\). La carte 35 le dit aussi.
- Le registre `__FICHES` est à régénérer par l'intégrateur (`--site`).
