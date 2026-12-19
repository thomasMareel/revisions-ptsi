# Rapport — régénération 1A : calculs (Calculs algébriques et arithmétique), lot MA-1

Base : commit `17a3943`. Fichiers livrés : `chapitres/calculs.html`, `chapitres/interactif/calculs.js`
(nouveau, « dépend : trace-maths »), `fiches/src/calculs.html` (nouveau), paquet `calcCards` d'`index.html`,
inventaire `docs/programme-ptsi/mathematiques/calculs.md` (nouveau) et ce compte rendu.

**Programme** : parties a) « Sommes et produits » et c) « Inégalités » des « Compléments de calcul
algébrique et de trigonométrie », partie c) « Ensembles de nombres usuels » de « Raisonnement et
vocabulaire ensembliste ». Pivot → `matrices`, trigonométrie → `fonctions`, récurrence et absurde →
`logique`, combinatoire des binomiaux → `denombrmt` (renvois, sans doublon). Bloc « AU PROGRAMME · PTSI »
mis à jour (11 lignes de capacités avec renvoi aux §, Python, hors programme). Inventaire : 20 capacités,
une seule absente (❌ entiers relatifs, décimaux, rationnels, réels, irrationnels), cinq à approfondir.

**Cours** (§1 à §10 gardés, numéros et titres inchangés) :
- §1 : ensembles d'indices qui ne sont pas des intervalles (diviseurs de 12 : 28 ; premiers < 10 : 210).
- §2 : rédaction avec points de suspension (liberté donnée par le programme) ; contrôle réécrit.
- §3 : somme géométrique de \(m\) à \(n\) réécrite (premier terme × (1 − raison^N)/(1 − raison)).
- §4 : **schéma interactif `calc-double`** (n, domaine carré / triangle large / triangle strict, terme
  général, sommation par lignes ou par colonnes avec les deux totaux identiques), figure fixe en repli.
- §5 : convention \(\binom nk = 0\) dans la définition, démonstration de Pascal détaillée, triangle de
  Pascal (n = 0 à 6).
- §6 : démonstration des règles de compatibilité de l'ordre (somme, produit, inverse, carré, racine).
- §7 : encadrement de la partie entière sous ses deux formes ; formule ⌊x⌋ + ⌊y⌋ ≤ ⌊x + y⌋ ≤ ⌊x⌋ + ⌊y⌋ + 1
  avec démonstration (unicité démontrée, existence admise car liée à la construction de ℝ).
- §9 : encadré « Diviseurs communs » (ce sont les diviseurs du PGCD) ; **schéma interactif
  `calc-euclide`** (a, b, avancée division par division, invariant, pire cas de Fibonacci), figure fixe en
  repli ; session Python exécutée sous le code `pgcd` (14, 6, 1, PPCM 252 252).
- §10 : crible d'Ératosthène en Python, exécuté (25 premiers < 100, 168 < 1 000) ; décomposition en formule.
- **§11, nouveau** « Ensembles de nombres usuels » : ℕ, ℤ, 𝔻, ℚ, ℝ, irrationnels ; inclusions strictes,
  stabilités ; forme irréductible ; critère des fractions décimales (q = 2^α 5^β, démontré) ; développement
  périodique de 1/7 ; √n rationnel ssi n carré parfait (démontré) ; rationnel + irrationnel ; `0.1 + 0.2 == 0.3`
  en Python ; méthode en exemples ; erreur classique.
- Pour aller plus loin : existence de la décomposition (récurrence forte), développement décimal d'un
  rationnel (0,2727… = 3/11).
- Affichage : toutes les formules longues coupées (`aligned`, ou en plusieurs morceaux en ligne) ; à
  l'ordinateur, 12 formules défilaient au départ, 0 maintenant.

**Erreurs corrigées** :
- Exercice « Encadrer des sommes » : \(\sum 1/k^2 \to \pi^2/6\) était dit « établi en 2ᵉ année » (faux en PT)
  → résultat admis, démonstration hors programme.
- Exercice « Partie entière », remarque sur la précision de \(\log_{10} 3\) confuse → réécrite
  (0,4771 à 5 × 10⁻⁵ près, donc 50 log₁₀ 3 à 2,5 × 10⁻³ près, entre 23,85 et 23,86 : 24 chiffres).
- Carte Bézout : hors programme non signalé → préfixe « Hors programme en PTSI (pour aller plus loin) : ».

**Comptes** :
- Méthodes : 10 → 10 (anciennes 1 et 2 fusionnées ; nouvelle méthode 9 « Prouver une divisibilité, tester
  la primalité » ; méthode 10 complétée par la fraction irréductible et décimale ; les 4 « Piège »
  dispersés regroupés en un encadré final « Pièges classiques » de 9 points).
- Exercices : 12 → 12 dont le Concours PT en dernier, rangés par difficulté et renumérotés ; questions
  ajoutées sur les décimaux (exercice 4, Q3 et Q5) et l'irrationalité de \(\sqrt{n^2 + n}\) (exercice 10, Q5).
  Tous les calculs refaits (Python).
- Cartes : 30 → 45 (15 ajoutées à la fin ; 3 réponses retouchées sur place : division euclidienne en
  Python, exemple PGCD / PPCM complété, préfixe Bézout). Migration : « calc : 30 → 45 ; états conservés 30/30 ».

**Simulateur** : aucun (pas d'onglet prévu) ; les deux schémas interactifs du cours en tiennent lieu. Un
vrai simulateur ne s'impose pas pour ce chapitre de calcul.

**Fiche** : `data-annee="1"`, 2 pages, ✓ (bandeau des formules de calcul, §1 à §11, deux méthodes,
pièges classiques).

**Contrôles** :
- `node tools/chapitres.js` à jour ; `validate.py` : seules erreurs, le registre des fiches (fiche `calculs`
  non inscrite, attendu sans `--site`, et onglets « fiche » des autres chapitres du lot).
- `check_js` : 0 bloc en erreur ; `node --check chapitres/interactif/calculs.js` : OK.
- Suites `site` (15 contrôles) et `mobile` (16 contrôles) avec `--chapitres=calculs` : tout est OK.
- Aperçus : ordinateur ✓ aucun problème, aucun avertissement ; téléphone ✓ aucun problème, 13 formules qui
  défilent de 4 à 31 px (avertissements). Captures regardées. Les deux schémas interactifs passés à un essai
  de contrainte (ordinateur et téléphone, de nombreux réglages) : rien de coupé, rien sous 12 px.

**Points d'attention** :
- §11 voisin de `logique` (irrationalité de √2, √3, log₁₀ 2 en exercices) et de `suites` (densité,
  approximations décimales) : le §11 renvoie à `logique` et reste au niveau « savoir situer un nombre ».
- Dans `calc-double`, le curseur « ligne ou colonne mise en évidence » (1 à 7) est ramené à n quand il le dépasse : la valeur affichée est
  la valeur utilisée.
- 13 petites formules défilent encore au téléphone (sommes télescopiques, exercices 3 et 5, Concours).
