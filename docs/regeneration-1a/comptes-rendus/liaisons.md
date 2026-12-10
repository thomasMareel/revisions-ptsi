# Régénération 1A : liaisons (« Liaisons, graphe et schéma cinématique », SI, préfixe lia)

**Livraison** : commit `df08b6d` (« régénération 1A : liaisons »), base `9101262`. Fichiers modifiés :
- `chapitres/liaisons.html` ;
- `index.html` (deck `liaCards`, balisage du panneau `lia-simu`, une ligne de hauteur `#lia-canvas` dans la région SIMU) ;
- `chapitres/interactif/liaisons.js` (nouveau) ;
- `fiches/src/liaisons.html` (nouveau).

L'inventaire programme ↔ chapitre est dans `inventaire.md`, dans le même dossier.

- **Cours** : bloc « AU PROGRAMME · PTSI » complété : les lignes S2 (associations, liaisons équivalentes, mobilité, hyperstatisme, modélisation plane) sont exigibles en 1ʳᵉ année, et E1/E2 (lecture et tracé de schémas) se pratiquent dès la 1ʳᵉ année. Renvois vers `cine` et `statique`. Les §1 à §12 sont gardés, sans nouveau § numéroté. Trois sous-parties ont été ajoutées :
  - §2 « Des solutions technologiques aux modèles » : tableau des roulements, paliers, douilles, rails, vis à billes, rotules, galets et cardans, avec leur modèle usuel ;
  - §7 « Depuis une maquette numérique » : contraintes d'assemblage du modeleur, classes trouvées en animant la maquette ;
  - §9 « Deux approches pour chaque association » : tableau, porte sur deux gonds par l'approche cinématique, patin à rotule par l'approche statique.
- **Méthodes** : 10 → 10. La méthode 8 a une étape de contrôle par l'autre approche, la méthode 4 une étape sur la maquette numérique.
- **Exercices** : 12 → 12, dont 1 « Concours PT ». L'exercice 07 a une Q5 : la liaison équivalente par l'approche cinématique.
- **Cartes** : 30 → 44. Les 14 nouvelles sont ajoutées en fin de paquet ; les 30 existantes sont justes et restent inchangées, donc aucun état n'est perdu.
- **Erreurs trouvées et corrigées** :
  - l'exemple « bague longue » du §2 prenait \(L/D = 1{,}5\), à la frontière exacte de la règle \(L/D \gt 1{,}5\) qu'il illustrait. Il prend maintenant \(L = 40\) mm (\(L/D = 2\)) ;
  - six formules débordaient sur ordinateur (§4, §5, §6, §10 deux fois, exercice 11) : elles sont coupées (`aligned`, `gathered`, ou deux `.formula`).

  Toutes les valeurs numériques ont été recalculées, sans autre erreur.
- **Simulateur** : nouveau `drawLia` dans `chapitres/interactif/liaisons.js`, avec 3 modes (boutons `data-lia-mode`) :
  - « Les onze liaisons » : la liaison en 3D (on peut la faire tourner) avec ses mouvements animés, ses torseurs cinématique et transmissible, et leur transport symbolique vers un point choisi. Les composantes interdites qui apparaissent sont en rouge ;
  - « Liaisons équivalentes » : 7 associations en série ou en parallèle. Le rang est calculé, avec \(h\) ou \(m_i\) et les mouvements communs ;
  - « Pompe : m et h » : on choisit les liaisons de la pompe du cours. Le simulateur calcule le rang de la fermeture, \(m\), \(h\), et montre les lignes « 0 = 0 » ; l'angle θ est animé.

  Le moteur de calcul a été vérifié à part : roulements h = 0, paliers h = 5, patin \(m_i = 1\), pompe \(I_c = 5\), \(r_c = 4\), m = 1, h = 2, toutes conformes au cours. Le rendu est vérifié sur ordinateur et téléphone, en clair et en sombre.
- **Fiche** : `fiches/src/liaisons.html` (`data-annee="1"`), 3 pages, « ✓ ». La 3ᵉ page est remplie aux trois quarts. `--site` n'a pas été lancé.
- **Contrôles** :
  - `chapitres.js` : OK ;
  - `node --check` : OK ;
  - `check_js` : 0 erreur ;
  - `validate.py` : restent seulement les messages sur les fiches, et le `drawFn` `drawEnsi` absent d'`energsi` (simulateur d'un voisin du lot) ;
  - `apercu-chapitre`, ordinateur et téléphone : ✓ aucun problème (au téléphone, seulement des formules qui défilent dans leur cadre : info) ;
  - suite `site` : 14 contrôles sur 15 OK ; le seul échec est le contrôle « drawFn » sur `energsi` → `drawEnsi`, déjà dans l'état de base ;
  - suite `mobile` : OK, 16 contrôles, aucun débordement à 390 px.
- **Points d'attention** :
  - notation \(\vec V(P, 2/1)\) ici, \(\vec v(P\in 2/1)\) dans `cine` : l'équivalence est signalée dans le cours ;
  - sur la toile du simulateur, `touch-action: pan-y` est posé par le JS (la page défile au doigt, la vue 3D tourne à l'horizontale) ;
  - la phrase « Le tableau défile au téléphone. » du tableau récapitulatif du §6 vient de la base et est gardée.
