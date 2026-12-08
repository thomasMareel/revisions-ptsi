# Régénération 1A : hacheurs (prefix `hach`, SI, Électrotechnique)

Commit livré : `87a7ccf` sur la base `2a4c891`.
Fichiers : `chapitres/hacheurs.html`, `chapitres/interactif/hacheurs.js` (nouveau), `fiches/src/hacheurs.html` (nouveau), `index.html` (cartes `hachCards`, balisage du simulateur, ancienne IIFE `drawHach` retirée).

## Cours
- Bloc « AU PROGRAMME · PTSI » : capacités exigibles en S1/S2 séparées de ce qui est « vu en avance » (programme 2ᵉ année, S3/S4). Les renvois pointent vers les §.
- Tous les § existants sont gardés. Ajouts et corrections :
  - §1 : chaîne de puissance ;
  - §2 : synthèse d'une cellule, avec un tableau K1/K2 et les plans (u, i) des interrupteurs ;
  - §3 : figure à trois segments ;
  - §5 : filtrage (vu en avance) ;
  - §6 : commande en couple et en vitesse ;
  - §9 (nouveau) : contraintes et calibres des composants.
- Notations harmonisées avec cvs et mcc : interrupteurs T1 à T4, diodes D1 à D4, source E, tension u, courant i, f.é.m. E_m.
- Affichage au téléphone :
  - les viewBox de 7 figures ont été recadrées pour qu'aucune ne défile ;
  - les tableaux §2, §4 et §7 ont été restructurés.

## Erreurs corrigées
- Carte 10 : elle laissait croire que α fixe ⟨i⟩.
- Exercice : la vitesse valait 2 860 tr/min, la bonne valeur est 2 865 tr/min.
- Les notations U_e/U_s ont été remplacées par E, u, i et E_m.
- Cartes 18 à 21 : le rendu était cassé (« T1 », « 0(Q1) ») ; elles sont réécrites en `\( … \)`.

## Volumes
- Méthodes : 9 → 10 (nouvelle méthode 10 « Choisir les composants »).
- Exercices : 11 → 12. Nouveaux exercices :
  - EXO 10, vélo (★★★) ;
  - EXO 11, boost (hors programme, signalé) ;
  - Concours PT en dernier.
- Cartes : 38 → 45.
- Migration de l'état des cartes simulée : 45 cartes sur 45 conservées.

## Simulateur
- Refait dans `chapitres/interactif/hacheurs.js` ; `drawFn` `drawHach` gardé.
- Il propose 4 structures : série, réversible en courant, pont en H bipolaire, pont en H séquentiel.
- Le régime périodique établi est calculé exactement.
- Une bande montre les composants qui conduisent, et le point de fonctionnement est tracé dans le plan (u, i).

## Fiche
- `data-annee="1"`, 2 pages A4, composée avec `--apercu` (pas `--site`). Les deux pages ont été vérifiées à l'œil.

## Contrôles
- `check_js` : 0 erreur ; `node --check` du simulateur : OK.
- `validate.py` : ne signale que le registre des fiches (régénéré par l'intégrateur) et l'absence de `drawCvs`, `drawCap` et `drawRes` (chapitres cvs, capteurs, reseaux). Cette absence existe déjà sur la base.
- Suite `site` : seuls les mêmes `drawFn` déjà absents sur la base échouent.
- Suite `mobile` : OK.
- `apercu-chapitre` (ordinateur et `--telephone`) : ✓, captures regardées.

## Points d'attention
- Cartes 18 à 21 : la question et la réponse ont été retouchées ensemble, à rang inchangé. La simulation conserve leur état.
- Les viewBox de figures qui existaient déjà ont été recadrées (aucun contenu retiré).
- La cohérence avec cvs et mcc a été vérifiée sur la base, sans modifier ces chapitres. Si leurs rédacteurs changent une notation, un alignement sera peut-être nécessaire.
