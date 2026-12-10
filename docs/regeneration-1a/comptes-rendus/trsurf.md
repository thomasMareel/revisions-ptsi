# Rapport · trsurf (Traitements de surface, culture) · base 29f2079

**Cadre** : chapitre de culture gardé comme tel. Bloc « AU PROGRAMME · PTSI » honnête : seule l'oxydoréduction de 1ʳᵉ année (PC 4.4.2) est exigible ; SI G2 (traitements thermiques surfaciques), A5/G2 (choix) et PC PT 6.3/6.4 (électrolyse, corrosion) renvoient aux chapitres de 2ᵉ année (trtherm, ppm, electrochimie) ; le reste est signalé « culture ». Inventaire : `inventaire.md`.

**Cours** : §1 à §4 gardés (titres et numéros), réécrits et approfondis ; nouveaux §5 (épaisseur, dureté, température), §6 (loi de Faraday, encadré « hors programme en PTSI, vu en 2ᵉ année »), §7 (rugosité \(R_a\), \(R_t\)), §8 (choisir un traitement, cotes, place dans la gamme, Cr(VI)/REACH). 8 figures SVG (2 avant, libellés 8-9 px redessinés à 12 px et plus), tableaux de E°, de procédés, de \(R_a\).

**Erreurs corrigées** : carte 15 (chromage dur proposé pour un outil coupant : c'est PVD/CVD), carte 16-17 (réponses vagues), anciens schémas illisibles ; formulation « revêtement noble rayé » précisée (corrosion concentrée).

**Méthodes** : 2 → 7 (+ Pièges classiques), chacune avec exemple éclair chiffré.
**Exercices** : 4 → 9, dont « Concours PT » (essieu de remorque porte-bateau : galvanisation, grenaillage, cohérence de la gamme) ; tous les calculs refaits (Faraday zinc/nickel/chrome, durées de galvanisation, cotes).
**Cartes** : 20 → 37 ; 20 anciennes retouchées sur place (19 par la réponse ; la 20ᵉ par la question seule, « trempe+revenu » s'affichait en italique mathématique, réponse remise à l'identique) ; 17 ajoutées à la fin. Migration simulée avec `flashLoadState` : 20/20 états conservés.
**Simulateur** : aucun (chapitre de culture, aucun n'était prévu ; rien de quantitatif qui le justifie).
**Fiche** : `fiches/src/trsurf.html`, `data-annee="1"`, 2 pages A4 bien remplies.

**Contrôles** : `chapitres.js` OK ; `validate.py` : seulement les messages de fiches (registre) + 2 erreurs préexistantes de la base hors de mon périmètre (`drawUsi` d'usinage, `drawFad` d'addfab non définis) ; `check_js.py` 0 bloc en erreur ; aperçu ordinateur et téléphone ✓ sans avertissement ; suite `mobile` OK ; suite `site` : 14/15, seul échec « drawFn déclarés et existants » (`drawUsi`, `drawFad`, préexistant à la base). Livré : commit `d3e4691` sur `29f2079`.

**Choix chiffrés** : zinc 2 A/dm², ρ_F 0,85 (bain acide courant) ; chrome dur 40 A/dm², ρ_F 0,20, n = 6 (→ 36 µm/h, valeur d'atelier) ; galvanisation 610 g/m² ≈ 85 µm, consommation du zinc 0,7 / 1,5 / 3 / 6 µm/an (ordres de grandeur des classes d'atmosphère) ; facteur duplex 1,5 ; grenaillage σ_rés −250 MPa ; F = 96 500 C·mol⁻¹ (comme electrochimie).

**Points d'attention** : inox « au moins 10,5 % de chrome » (eph dit 10,5 %, electrochimie §9 dit 12 %) : à harmoniser ailleurs ; la définition de \(R_a\) est dans la partie hors programme de « Cotation » ; les espaces entre nombre et unité sont ordinaires dans tout le site (une unité peut passer seule à la ligne).
