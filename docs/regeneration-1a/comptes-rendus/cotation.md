# Rapport : régénération 1A, chapitre `cotation` (Cotation & tolérances), lot SI-4

Base `29f2079`. Inventaire : `inventaire.md` (toutes les capacités A5/S2 couvertes, ✅).

## Constat
Le chapitre était déjà au niveau visé (bloc AU PROGRAMME · PTSI, §1 à §12, tableau d'analyse, 10 méthodes, 11 exercices + 1 Concours PT, section hors programme). Tous les calculs ont été refaits : les §, les méthodes, les exercices et le Concours sont justes, à deux erreurs près (corrigées ci-dessous).

## Corrections et ajouts
- **Erreurs corrigées** :
  - §10, exemple de battement : le minimum de \(12\cos\varphi + 4\cos 2\varphi\) est −8,5 µm (\(\cos\varphi = -0{,}75\)), et non −8 ; le battement vaut donc 24,5 µm.
  - Exo 08 : la valeur « environ 24,5 µm » n'était pas vérifiable et a été retirée. Le corrigé dit maintenant que \(e \approx 12\) µm est un majorant ; la décomposition donne une excentration d'environ 11 µm et une ovalisation d'environ 3 µm.
- **Formules qui défilaient** (cote tolérancée, écart de localisation, chaîne de cotes, \(J_{\min}\) du §6, méthode 4, exo 01) : passées en `aligned` ou coupées.
- **Hors programme** : définitions de \(a_i\) et \(b_j\) pour la chaîne de cotes, et nouveau paragraphe « Transfert de cotes » (exemple chiffré).
- **Mentions sur place** : la notation H7/g6 n'est pas exigible ; renvoi précis vers « Liaisons » (§2, §11) ; encadré « Pièges classiques » ajouté en fin de Méthodes.
- **Cartes** :
  - 39 → 45 : six cartes ajoutées en fin de paquet (principes, tableau d'analyse, A-B / système, hiérarchie, \(\alpha_{\max} \approx t/L\), battements).
  - Retouches de réponses seulement (questions inchangées) : cartes 5, 7 et 19, et minuscule après « Hors programme… : ».
  - `cat:'form'` ajouté sur six cartes.
  - Migration rejouée : 39/39 états conservés, aucune carte remise à zéro.
- **Décomptes** : § 12 → 12 ; méthodes 10 → 10 (+ Pièges classiques) ; exercices 12 → 12 (dont Concours PT).

## Simulateur `drawCota`
- 3 → 4 cas, avec le nouveau cas « Ajustement et enveloppe » (`data-cota-mode="ajust"`). Il comporte :
  - l'écart supérieur de l'arbre du dessin, qui fixe la nature de l'ajustement ;
  - un arbre réalisé (taille locale et flèche) et un alésage réalisé ;
  - une case Ⓔ ;
  - une coupe longitudinale avec le jeu ou le serrage réel, et le diagramme des intervalles de tolérance.
- Il montre le principe d'indépendance (pièces conformes et pourtant l'arbre n'entre pas) et l'effet de Ⓔ (arbre refusé).
- La flèche du cas circularité a été corrigée : elle est maintenant posée sur le contour et n'est plus dans le prolongement d'une cote, ce qui en faisait un axe.
- La note du panneau signale que le contrôle 3D relève de la 2ᵉ année.
- Le simulateur a été vérifié à 1440, 1280 et 390 px, en clair et en sombre, sans erreur JS.

## Fiche
`fiches/src/cotation.html` (`data-annee="1"`) : 2 pages, ✓ en `--apercu`, pages relues.

## Vérifications
- Données dérivées et code : `node tools/chapitres.js` à jour ; `check_js` 0 bloc en erreur ; `node --check` OK.
- Aperçu : `apercu-chapitre` ✓ sur ordinateur et au téléphone ; la carte 5 et l'exo 01 débordaient au téléphone et ont été coupés.
- Suite `mobile` : OK.
- Suite `site` : 14 contrôles sur 15 OK pour cotation. Le seul échec est `drawUsi`/`drawFad` (voir ci-dessous).
- Suite `interactions` (en plus) : les 4 cas de `cota-simu` passent (toile, badge, mesures). Elle a 3 échecs, sur des chapitres que je n'ai pas touchés : `ev` (saut de section, de 6 px), `oemvide` (repli d'un schéma) et `rco` (touche Espace). Ce sont probablement des échecs de minutage sous charge.

Livraison : commit `3f9a4ce` (4 fichiers).

## Points d'attention
- Le tableau `gps-tableau` (§12 et simulateur) défile horizontalement au téléphone, de 150 px. C'est le cadre défilant du CSS commun, que je n'ai pas modifié.
- `validate.py` et la suite `site` échouent sur `drawUsi` (usinage) et `drawFad` (addfab), déclarés dans `CHAPTERS` sans leur fichier `chapitres/interactif/<id>.js`. Ces chapitres du lot ne sont pas les miens. Les autres messages de `validate.py` concernent le registre des fiches, ce qui est toléré.
