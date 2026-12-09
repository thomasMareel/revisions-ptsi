# État de la mission `schblocs` (préfixe `sb`), lot SI-2, base `7a4c5a5` — en pause

## Fait

- Worktree remis sur la base `7a4c5a5` (branche `worktree-agent-a902e51eddda3cbf5`) ; **aucun fichier du dépôt
  modifié** (`git status` propre). Rien de livré.
- Lus : consignes, `CLAUDE.md`, `fiches/README.md`, `docs/interface.md` (Module CONTENU, Simulateurs, Schémas
  interactifs), API de `chapitres/interactif/commun.js` (`I.figure`, `el`, `texte`, `pts`, réglage `type:'choix'`),
  modèle `chapitres/interactif/filtres.js`, test `interactions` des schémas interactifs (scène ≥ 8 éléments,
  téléphone : libellés ≥ 11,9 px et aucun texte hors du viewBox).
- Programme SI (`/home/user/pdf-pt/prog/si.txt`) : A3 S1 « Identifier la structure d'un système asservi » (l. 360-366),
  A3 S1 « liens entre chaînes : asservis et séquentiels » (l. 268), B2 S1 « Modéliser un système par schéma-blocs »
  (l. 536-544 : organique ; élaboration, manipulation, réduction ; FT chaîne directe/retour, BO/BF) ; à renvoyer :
  linéarisation et pôles dominants (B2 S3), précision/perturbation (C2 S2 → `precision`), stabilité (`stabilite`),
  Laplace et classe (`slci`), superposition (C1 S1).
- Lu **tout** `chapitres/schblocs.html` (§1 à §8, 10 méthodes, 11 exercices + concours) et les 42 cartes `sbCards`
  (`index.html`, ligne ≈ 23411). **Tous les calculs vérifiés : justes** (MCC, boucles imbriquées et entrelacées,
  tachy, axe de robot, thermostat, régulation de pièce, RC en cascade, exos 1 à 11, concours treuil).
- Vidéo de l'onglet Vidéos : `video/slci/ch2` suit §1 à §4 (titres à garder tels quels).
- Aperçu de référence ordinateur (`base-ord/`) : ✓ aucun problème, 2 avertissements « formule qui défile » dans le
  cours (40 px et 86 px de plus : à localiser — sans doute l'exemple MCC §2 étape 2 et l'exemple §4 / méthode
  « H_E, H_D » ; couper en `aligned` ou en `.formula`). Aperçu téléphone de référence (`base-tel/`) : ✓ aucun problème,
  aucun avertissement.

## Reste à faire (dans l'ordre)

1. `inventaire.md` (tableau capacité | § | état | fait) dans ce dossier.
2. Cours (`chapitres/schblocs.html`), § et titres gardés :
   - §1 : ajouter « grandeurs d'entrée (consigne, perturbations) et de sortie » à l'encadré ;
   - §3 : permutation / regroupement de sommateurs successifs ; figure SVG des équivalences (série, parallèle,
     boucle, déplacement prélèvement et sommateur) ; **schéma interactif « réduction pas à pas »**
     (`data-interactif="sb-reduction"`, 4 étapes par segmenté : départ entrelacé, prélèvement déplacé → H₁/G₃,
     boucle intérieure réduite, résultat + valeurs de l'exemple 16/(p²+6p+12)) dans
     `chapitres/interactif/schblocs.js` ; la figure fixe (a)/(b) reste dedans comme repli ;
     `vue:[560,300]`, `vueEtroite:[340,420]`, textes repliés pour le gabarit étroit ;
   - §4 : notice « deux sens de boucle ouverte » (commande en BO ≠ FTBO) ;
   - §5 : encadré de définition « schéma-blocs organique » (un bloc par constituant) vs fonctionnel ;
   - nouveau §9 « RETOUR NON UNITAIRE ET CAPTEUR DYNAMIQUE » : H_BF = (1/B)·H_BO/(1+H_BO), adaptateur K_a = B(0),
     exemple chiffré d'un capteur à constante de temps (ordre qui monte, ξ qui baisse ; renvois `stabilite`,
     `precision` §6) ;
   - bloc « AU PROGRAMME · PTSI » : renvois aux nouveaux § ; corriger les 2 formules qui défilent.
3. Méthodes (10, garder le nombre) : enrichir méthode 5 (retour quelconque → 1/B), méthode 2 (permutation de
   sommateurs) ; « Pièges classiques » complétés.
4. Exercices (12 max, déjà 12) : remettre en difficulté croissante (07 ★ → 02 ; 06 ★★★ → 10 ; renuméroter
   EXO 01…11 + concours) ; ajouter à l'exo « retour non unitaire » une question sur un capteur dynamique.
5. Cartes (42 → 45, ajouts **à la fin**) : retour non unitaire quelconque (cat form), permutation de sommateurs,
   capteur lent dans la boucle ; retouches sur place (une face) après lecture de l'onglet « cartes » de l'aperçu
   (cartes 5, 7, 12, 18, 22 en Unicode à contrôler ; carte 27 : « poursuite » dans la réponse).
6. Fiche `fiches/src/schblocs.html` (`data-annee="1"`, `data-mat="si"`), `node tools/fiches.js schblocs --apercu
   --sortie=<ce dossier>/fiche`, pages regardées (ne pas lancer `--site`).
7. Contrôles § 7 des consignes : `node tools/chapitres.js`, `validate.py` (seuls messages tolérés : fiches),
   `check_js.py`, `node --check chapitres/interactif/schblocs.js`, aperçus ordinateur + téléphone ✓ et captures
   regardées, suites `site` puis `mobile` (`--chapitres=schblocs`, en arrière-plan, l'une après l'autre).
8. Livraison : `bash …/scratchpad/regen/livrer.sh 7a4c5a5 "régénération 1A : schblocs"`, puis `rapport.md` et
   rapport court (≤ 25 lignes).

## Notes pour reprendre

- Avant Playwright : `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
- Aperçu : `node tools/apercu-chapitre.js schblocs [--telephone] --sortie=<ce dossier>/…` (≈ 1 min).
- Pas d'onglet Simulateur (aucun prévu) ; onglets du chapitre : cours, fiche, video, meth, flash, exos.
- `figure.schema` : largeur max 540 px ; `.lab-muted` = 12 px (au téléphone, garder une vue étroite ≤ 358 px de
  large pour rester ≥ 12 px).
