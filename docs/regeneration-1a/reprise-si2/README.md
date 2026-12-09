# Lot SI-2 en pause (2026-12-09)

Le lot SI-2 (`slci`, `schblocs`, `sys1`, `sys2`, `bode`, `stabilite`, `precision`, `sequentiel`) a été
mis en pause à la demande de l'utilisateur, après la phase d'analyse des huit rédacteurs. Base du lot :
commit `7a4c5a5` (onglets « Fiche » et « Simulateur » préparés dans `index.html`, panneaux à remplir).

- **Rien n'est publié** : le site en ligne reste à la v154 (lot SI-1). Les onglets préparés n'existent que
  sur la branche de travail, jamais sur `main` tant que le lot n'est pas fini.
- Une seule modification de contenu : `chapitres/sys1.html`, liste « Programme officiel » complétée.
- Un fichier par chapitre (`<id>.md`) : ce qui a été lu et vérifié, erreurs relevées, plan arrêté
  (sections à ajouter, méthodes, exercices, cartes, conception du simulateur), ordre des tâches restantes.
  Les chemins `…/scratchpad/regen/<id>/` qu'ils citent étaient le dossier de sortie du rédacteur
  (non conservé) ; à la reprise, le recréer.
- `calc/` : scripts de vérification déjà écrits (`bode`, `sys2`, `precision`).

**Reprise** : un rédacteur par chapitre, depuis la branche de travail, avec `docs/regeneration-1a/consignes.md`
et la note de son chapitre ; base = le commit de reprise (le `livrer.sh` de l'intégrateur remet les
données générées dans l'état de cette base).
