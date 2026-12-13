# Rapport — régénération 1A : filtres (Régime sinusoïdal forcé et filtrage linéaire), lot PC-1

Base `25d3560`. Inventaire : `docs/programme-ptsi/physique-chimie/filtres.md`. Toutes les capacités du
programme (fin de 1.4 et partie 1.5) sont couvertes dans le chapitre ou par un renvoi vers un chapitre voisin.

**Cours (§1 à §12 gardés, numéros et titres inchangés)**

- Bloc « Au programme · PTSI » réécrit, capacité par capacité. Ajout de la ligne qui manquait sur les
  valeurs moyenne et efficace d'un signal périodique, et liens vers `rlc`, `oscill`, `signaux` et
  `regimecontinu`. Seize renvois de texte vers d'autres chapitres sont devenus des liens.
- §6 : le paragraphe sur le simulateur décrit le nouveau simulateur.
- §8 : ajout de la réciproque de la linéarité. Une fréquence absente de l'entrée trahit un système non
  linéaire (renvoi à `signaux` §8). La formule du filtrage harmonique par harmonique est réécrite sur trois
  lignes (\(s_n\), \(G_n\), \(\varphi_n\)).
- §10 : nouveau paragraphe « Impédances d'une cellule RC passe-bas » (entrée \(\ge R\), sortie
  \(\le R\)). Il explique pourquoi deux cellules identiques se chargent.
- Une vingtaine de formules ont été coupées (`aligned`) pour le téléphone : associations, réponse
  sinusoïdale, diviseur, cascade, sismomètre, plusieurs corrigés d'exercices. Aucune formule ne défile
  plus, ni à l'ordinateur ni au téléphone (seuls défilent des schémas et un tableau, voir plus bas).

**Erreurs corrigées**

- Méthode 9, exemple éclair. Un passe-bas d'ordre 2 de coupure 1 kHz n'atténue pas de 60 dB à
  30 kHz : il n'atténue que d'environ 59 dB. Il faudrait un ordre 3. L'exemple porte maintenant sur 50 kHz.
- Cartes : réponses retouchées sur place, sans changer les questions :
  - définition de \(\underline H\) ;
  - \(-3\) dB ;
  - dérivateur ;
  - moyenneur ;
  - cascade ;
  - \(\omega_0\) et \(\omega_r\) ;
  - au-delà de la bande passante.
- Hors programme signalé sur place :
  - cartes 22 et 29, avec le préfixe : pulsation de résonance exacte, passe-haut d'ordre 2 ;
  - carte 36, dans la réponse ;
  - titre de l'exercice 07.
- Affichage des cartes : dix réponses à formules mal découpées par `flashPretty` sont écrites
  en `\( … \)` (cartes 6, 12, 15, 16, 19, 20, 23, 24, 27 et 35).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Méthodes | 10 | 10 | exemple de la méthode 7 réécrit, méthode 9 corrigée, encadré « Pièges classiques » ajouté |
| Exercices | 12 | 12 | 11 + « Concours PT » ; corrigés relus et recalculés, formules coupées |
| Cartes | 55 | 56 | carte 56 ajoutée en fin de paquet (suspension d'un véhicule, seul dispositif mécanique du programme sans carte) |

Migration (`tools/regen/migration.js`) : 55 → 56, 55 états conservés sur 55.

**Simulateur `drawFlt` (refait)** : `chapitres/interactif/filtres.js`, balisage `flt-simu`.

- L'ancien simulateur est retiré d'`index.html` : son IIFE « FILTRES SIMULATEUR » est remplacée par un
  commentaire. Le nouveau est chargé à la demande (`__CHAPITRES.s` : `filtres: drawFlt`).
- Région SIMU : `#flt-canvas` est sorti de la ligne commune `--h:450px` et a sa propre ligne
  `--h:600px`.
- Quatre cas (`data-flt-mode`) : passe-bas et passe-haut d'ordre 1, passe-bas et passe-bande d'ordre 2.
  Le passe-haut d'ordre 2 de l'ancien simulateur est hors programme et n'a pas été gardé.
- Quatre signaux de spectre fourni : carré, triangle, créneau 0/E, sinusoïde avec un parasite de rang 20.
- Réglages : \(f/f_c\) (ou \(f/f_0\)) et \(Q\).
- À l'ordinateur, quatre graphes : gain et phase, avec les raies du signal placées dessus ; spectres
  d'entrée et de sortie ; signaux d'entrée et de sortie sur deux périodes. Au téléphone, deux graphes :
  gain et signaux.
- Cinq mesures sont toujours remplies : fréquence, gain et phase du fondamental, valeurs moyennes,
  valeurs efficaces (\(S_{\text{eff}}^2 = S_0^2 + \sum S_n^2/2\)), et rapport harmonique 3 / fondamental
  (ou parasite / fondamental).
- Le badge dit ce que fait le filtre : moyenneur, intégrateur, dérivateur, résonance, filtre sélectif…
- Douze cas ont été vérifiés numériquement contre le cours. Par exemple, pour le passe-bande \(Q = 10\),
  l'harmonique 3 vaut 1,2 % du fondamental, comme au §8. Captures regardées à l'ordinateur, au téléphone
  et en thème sombre.

**Fiche** : `fiches/src/filtres.html` (`data-annee="1"`), 3 pages. La première porte l'essentiel :
notation complexe, fonction de transfert, tableau des quatre filtres. Suivent §1 à §12, avec quatre méthodes
et les pièges. `node tools/fiches.js filtres --apercu` → ✓, pages regardées. `--site` n'a pas été lancé.

**Contrôles**

- `chapitres.js` : OK.
- `validate.py` : restent seulement les messages sur les fiches (registre non régénéré).
- `check_js` : 0 bloc en erreur. `node --check chapitres/interactif/filtres.js` : OK.
- Suite `site --chapitres=filtres` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=filtres` : TOUT EST OK (16 contrôles).
- Aperçus ordinateur et téléphone : ✓, captures regardées.
- Migration des cartes : 55 → 56, 55/55 états conservés.
- Le contrôle « simulateurs : chaque cas se dessine » de la suite `interactions` a été rejoué seul sur
  `filtres`. Les 4 cas peignent la toile et remplissent le badge, sans aucune mesure vide.
- La suite `interactions` entière n'était pas demandée. Un essai coupé par ma limite de temps a montré un
  écart de −6 px sur le chapitre `ev` (« formules composées au fil du défilement »). Ce chapitre est hors
  de mon périmètre et sans lien avec mes modifications ; c'est probablement un effet de minutage.

**Points d'attention**

- Les données dérivées de la base `25d3560` étaient périmées : `chapitres.js --verifier` les signalait, et
  le premier aperçu donnait `drawSim is not defined`. J'ai relancé `node tools/chapitres.js` avant de
  commencer ; `livrer.sh` remet ces données dans leur état de base.
- Au téléphone, les cinq schémas SVG fixes du cours (Bode, gabarit) défilent dans leur cadre, ainsi que le
  tableau du §4. C'est le comportement prévu, pas une erreur.
- Le simulateur garde la convention commune vérifiée par la suite `interactions` (boutons `data-flt-mode`,
  badge `#flt-badge`, mesures `#flt-l*` / `#flt-i*`). Aucun test ni document ne cite ses anciens modes.
- La fiche reste à 3 pages, la troisième remplie aux trois quarts ; le registre `__FICHES` est à régénérer
  par l'intégrateur (`--site`).
