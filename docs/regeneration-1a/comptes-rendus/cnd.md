# Rapport : régénération 1A, chapitre `cnd` (lot SI-4)

Base `29f2079`, commit de livraison `9df2e44` (« régénération 1A : cnd ») : 3 fichiers,
`chapitres/cnd.html`, paquet `cndCards` d'`index.html`, `fiches/src/cnd.html` (nouveau).

## Cadre (programme)

Le CND ne figure ni au programme de SI de PTSI ni à celui de PT (2021) : chapitre de culture, gardé comme
tel. Seul contrôle au programme de SI : la conformité géométrique et dimensionnelle (G2, S3, 2ᵉ année,
`ppm` §10). Le bloc « AU PROGRAMME · PTSI » (nouveau, sans §) dit ce qui est exigible ailleurs :
physique de PTSI (propagation, retard, λ = c/f ; Snell-Descartes ; courants de Foucault et circuits
couplés ; transferts thermiques), SI (choix d'un moyen de mesure, erreurs de mesure et de méthode :
`capteurs` §9, §12 ; défauts propres aux procédés : `moulage`, `assemblage`, `trtherm`), 2ᵉ année (effet
de peau `oemcond` §4, diffusion `diffth` §5, contrôle dimensionnel `ppm` §10), puis ce qui est culture
pure. Renvois par liens plutôt que doublons. Inventaire détaillé : `inventaire.md`.

## Contenu

- §1 à §4 gardés (les vidéos y renvoient) et enrichis : tableau des défauts (origine, position, forme),
  quand contrôler, examen visuel, indication et critère d'acceptation (§1) ; ressuage pas à pas avec figure,
  magnétoscopie et fuite de flux avec figure (§2) ; figure coupe + A-scan, mise en garde « Foucault = proche
  surface » (§3) ; tableau de choix à 4 colonnes, exemple « Trois pièces, trois choix », place dans la
  fabrication et lien au contrôle dimensionnel (§4).
- Nouveaux : §5 Ultrasons (célérités, p = ct/2, e = c t_f/2, λ, résolution, zone morte, traducteur d'angle
  avec figure ; sabot et Snell-Descartes, impédance acoustique en « pour aller plus loin ») ; §6 Courants
  de Foucault (Faraday, Lenz, sonde = deux circuits couplés, épaisseur de peau « Hors programme en PTSI (vu
  en 2ᵉ année) » avec tableau de valeurs, usages) ; §7 Radiographie (orientation des fissures, sécurité, loi
  d'atténuation en « pour aller plus loin ») et thermographie (active, passive, t ~ z²/a signalé 2ᵉ année).
- Erreurs corrigées : Foucault rangé parmi les méthodes « volumiques » ; cartes « matériaux denses »
  (ultrasons), « plus sombre sur l'image » (vrai sur film seulement), méthodes de surface sans Foucault, CND
  limité à la fabrication (il sert aussi en service) ; libellés de figures à 8,5 px → figures redessinées à
  13 px.
- Méthodes 3 → 6 (+ « Pièges classiques ») : débouchant ou interne, matériau, UT droit, traducteur
  d'angle, fréquence d'un contrôle Foucault, orientation et taille.
- Exercices 4 → 9, dont le « Concours PT » en fin (gardé et complété : B3 échos multiples, D1/D2 portées
  trempées) ; nouveaux : A-scan (étalonnage, résolution, zone morte), traducteur d'angle (rebond, Snell),
  épaisseur de peau et fréquence, sonde = circuits couplés (★★★), radiographie (contraste, orientation).
- Cartes 20 → 37 : 17 ajoutées à la fin ; questions 1 à 20 inchangées, réponses retouchées sur place
  (8 à 19). Rejeu de `flashLoadState` (script `calc/migration.js`) : 20 états sur 20 conservés.
- Simulateur : non (pas d'onglet prévu ; chapitre de culture, les figures suffisent).
- Fiche `data-annee="1"` : 2 pages A4 (tableau de choix en bandeau, puis §1 à §7 et pièges) ; ✓.

## Nombres retenus et pourquoi

- Célérités (m/s), valeurs usuelles des tables de CND : acier c_L 5 900 / c_T 3 230 ; aluminium 6 300 /
  3 130 ; cuivre 4 700 / 2 260 ; plexiglas 2 730 / 1 430 (matériau des sabots) ; eau 1 480 ; air 343 (20 °C).
  λ acier à 5 MHz ≈ 1,2 mm.
- Épaisseur de peau δ = 1/√(π f μ σ) à 100 kHz : cuivre σ = 6,0×10⁷ S/m → 0,21 mm ; alliage d'aluminium
  σ = 1,8×10⁷ S/m (≈ 30 % IACS, alliages aéronautiques 2024/7075, plutôt que l'aluminium pur 3,7×10⁷)
  → 0,38 mm ; inox austénitique 1,4×10⁶ → 1,3 mm ; acier non allié σ ≈ 6×10⁶, μ_r ≈ 100 (ordre de
  grandeur, très variable) → ≈ 0,065 mm. Vérifiés par calcul (`calc/valeurs.py`).
- Radiographie : α acier ≈ 1 cm⁻¹ vers 200 keV (demi-atténuation ≈ 7 mm), seuil de détection 1 à 2 % de
  l'épaisseur. Notation α (et non μ) pour ne pas confondre avec la perméabilité du §6.
- Impédances acoustiques : acier 4,6×10⁷, air 4×10² kg·m⁻²·s⁻¹ → transmission ≈ 4×10⁻⁵ ; acier/eau 12 %.
  Angle critique plexiglas → acier (longitudinales) ≈ 28°.
- Diffusivités : composite carbone 4×10⁻⁷ m²/s (z = 2 mm → ~10 s), aluminium 7×10⁻⁵ (centièmes de s).

## Contrôles

- `node tools/chapitres.js` : OK. `validate.py` : messages sur les fiches (tolérés) et 2 erreurs venues de
  la base, hors de ce chapitre : `drawUsi` (usinage) et `drawFad` (addfab) référencés sans fonction (onglets
  préparés pour les simulateurs d'autres rédacteurs du lot).
- `check_js.py` : 0 bloc en erreur.
- Suite `site --chapitres=cnd` : 14/15, seul échec « drawFn déclarés et existants » (mêmes usinage/addfab,
  base). Suite `mobile --chapitres=cnd` : OK.
- `apercu-chapitre.js cnd` : ✓ aucun problème, aucun avertissement ; `--telephone` : ✓, une seule info
  (tableau de choix du §4, 4 colonnes, qui défile au téléphone). Captures regardées, cartes comprises.
- `fiches.js cnd --apercu` : ✓, 2 pages, regardées.

## Points d'attention

- Préfixe des cartes « Hors programme (culture technologique) : » gardé (cohérent avec `trsurf`) ;
  « Hors programme en PTSI (vu en 2ᵉ année en physique) : » pour δ, « (pour aller plus loin) » pour
  l'atténuation.
- Formules longues des corrigés scindées en plusieurs formules en ligne (téléphone) ; tableau des célérités
  transposé (3 colonnes) pour tenir au téléphone.
- L'intégrateur doit régénérer manifeste, recherche et registre des fiches (`node tools/fiches.js --site`).
