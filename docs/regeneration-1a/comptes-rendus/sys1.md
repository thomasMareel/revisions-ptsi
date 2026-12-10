# Rapport — régénération 1A : `sys1` (Systèmes du 1er ordre, préfixe `s1`), lot SI-2

Livré : commit `6cb6a62` (4 fichiers modifiés depuis la base : `chapitres/sys1.html`, `chapitres/interactif/sys1.js`, `fiches/src/sys1.html`, `index.html`).
Base `7a4c5a5` (modification du bloc « Programme officiel » déjà commitée par l'intégrateur : `4ef1f30`).
Inventaire détaillé : `inventaire.md` (même dossier).

## Cours (`chapitres/sys1.html`, § 1 à 8 gardés, numéros et titres inchangés sauf le h2 du §7 retouché)

- Bloc « AU PROGRAMME · PTSI » : liste des capacités complétée (ordre, classe, dérivateur, identification
  sur Bode, réglages de l'essai, retard de traînage, théorème de la valeur finale, stabilité par le pôle) ;
  « Relève de la 2ᵉ année » : filtres numériques passe-bas (S3).
- §1 : ordre 1, classe 0, sans zéro ; pôle réel négatif ⇒ stable.
- §2 : nouveau `.reveal` « Sans revenir au temps » : valeur finale \(KE_0\) et pente à l'origine \(KE_0/\tau\)
  par les théorèmes de la valeur finale et initiale.
- §3 : « retard de traînage » (décalage horizontal) et « écart de traînage » (vertical) nommés ; écart \(a\tau\)
  retrouvé par la valeur finale (formule `data-nom`).
- §6 : écart statique retrouvé par la valeur finale dans la démonstration.
- §7 : h2 « Premier ordre, intégrateur, dérivateur, retard » ; dérivateur pur (irréalisable) et filtré
  \(\dfrac{K\tau p}{1+\tau p}\) (ligne du tableau, exemple \(u_R\) d'un RC) ; nouveau h3 « Reconnaître un modèle
  sur un diagramme de Bode » (signatures de 7 modèles ; phase d'un premier ordre retardé, exemple chiffré) ;
  formule « Premier ordre retardé » coupée en `aligned` (elle défilait sur ordinateur).
- Pour aller plus loin : nouveau h3 « Lisser un relevé : le filtre numérique passe-bas du premier ordre »
  (2ᵉ année, S3) ; exemple corrigé après calcul (un filtre de 20 s retarde les 63 % de l'étuve de 21 s).

## Méthodes, exercices, cartes

- Méthodes : 10 → 10 (2 : théorèmes ; 8 : dérivateur, lecture d'un Bode, exemple éclair).
- Exercices : 12 → 12 (Concours compris), remis en difficulté croissante ; ajouts : EXO 03 Q4 (dérivateur
  filtré), EXO 02 Q4 (rampe avec K = 2) ; toutes les valeurs, le programme Euler et le Python du Concours revérifiés.
- Cartes : 44 → 45 (ajout en fin de paquet). Retouches au même rang : réponses seules (14 cartes), questions
  seules (c4, c16), question et réponse (c15, c22, c25, voisines reconnues) : pas de remise à zéro attendue.

## Simulateur

Refait dans `chapitres/interactif/sys1.js` (`window.drawSys1`, chargé à la demande) ; ancienne IIFE
d'`index.html` retirée (la ligne `resize` commune est gardée). Six cas : échelon, rampe, impulsion,
sinusoïde (avec Bode), boucle fermée (saturation de la commande), identifier (4 relevés bruités, graine fixe,
écart chiffré, lecture guidée). Hauteur : `#s1-canvas{ --h:480px; }`, sur une ligne séparée de `#int-canvas`
(430 px inchangés). Captures regardées : ordinateur, téléphone, sombre.

## Fiche

`fiches/src/sys1.html` (`data-annee="1"`) : 2 pages A4, colonnes équilibrées.

## Contrôles

- `node tools/chapitres.js` : à jour. `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/sys1.js` : OK.
- `validate.py` : messages sur les fiches (tolérés) **et** 4 erreurs `drawFn` d'autres chapitres
  (`bode` → `drawBode`, `stabilite` → `drawStab`, `precision` → `drawPrec`, `sequentiel` → `drawSeq`) :
  déjà présentes à la base, sans rapport avec `sys1` (fonctions jamais définies dans ce worktree).
- Aperçu ordinateur : ✓ aucun problème, aucun avertissement. Téléphone : ✓ aucun problème (avertissements
  « formule qui défile dans son cadre », normaux à 390 px).
- `site --chapitres=sys1` : tous les contrôles de `sys1` OK ; seul échec : les mêmes 4 `drawFn` absents des autres chapitres.
- `mobile --chapitres=sys1` : TOUT EST OK (sortie 0).
- `interactions --chapitres=sys1` : 40 contrôles OK, dont « schémas interactifs du cours et simulateurs à la demande »
  (les 6 cas de `s1-simu` se dessinent, badge et mesures renseignés) ; la suite a ensuite atteint son délai global
  (14 min, `delaiMax`) pendant l'étape « onglet Fiche » : les 8 contrôles suivants (fiche, audio, raccourcis, thème,
  sauvegarde) n'ont pas tourné (« browser has been closed »). Cause : l'étape des simulateurs parcourt les 105 chapitres
  interactifs (≈ 9 min dans ce conteneur) ; `sys1` n'en ajoute qu'un, rien de ces 8 contrôles ne dépend de `sys1`.

## Points d'attention

- Suite `interactions` : son délai global de 14 min ne suffit plus dans le conteneur (106 fichiers interactifs à
  parcourir) ; à relever par l'intégrateur (`tests/suites/interactions.js`, `delaiMax`, hors de mon périmètre).
- `docs/interface.md` (liste des hauteurs de toile) ne mentionne pas encore `#s1-canvas` à 480 px ; le
  simulateur `drawSys1` est désormais « à la demande » (`__CHAPITRES.s.sys1`, régénéré par l'intégrateur).
- La saturation de la commande (mode « Boucle fermée ») est une non-linéarité de 2ᵉ année : elle est
  signalée comme telle dans la notice du simulateur, en écho à la remarque du §6.
