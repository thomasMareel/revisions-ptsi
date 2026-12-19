# Fiches de révision (onglet « Fiche »)

Une fiche par chapitre de 2ᵉ année, puis de 1ʳᵉ année (régénération en cours : `docs/regeneration-1a.md`) : l'essentiel du chapitre sur **deux pages A4** (trois au plus,
la dernière bien remplie), pour retrouver en quelques secondes une formule, une condition ou une
méthode. Le site l'affiche dans l'onglet **« Fiche »** (juste après « Cours ») avec trois actions :
**Télécharger le PDF**, **Imprimer**, **Ouvrir**, puis les pages en images.

Gabarit validé par l'utilisateur le 2026-12-05 (modèles : `src/maxwell.html`, `src/serient.html`,
`src/dyn2a.html`).

## Fichiers

| Fichier | Rôle | Versionné |
|---|---|---|
| `src/<id>.html` | source de la fiche (un `<article>`), nommée par l'`id` du chapitre | oui |
| `fiche.css` | gabarit d'impression (A4, deux colonnes, encres des matières) | oui |
| `pdf/<id>.pdf` | PDF publié (téléchargé, imprimé, ouvert) | oui (produit par l'outil) |
| `apercus/<id>-<n>.webp` | une image par page (1 653 px, 200 ppp), affichée dans l'onglet | oui (produit par l'outil) |
| `essai/` | essais de composition (`node tools/fiches.js <id>` sans `--site`) | non (`.gitignore`) |

Le registre `window.__FICHES` d'`index.html` (module « FICHES DE RÉVISION », entre les marqueurs
`FICHES:début` et `FICHES:fin`) donne pour chaque fiche son nombre de pages, la taille du PDF et
son empreinte (adresses `?v=…`). Il est **écrit par l'outil**, jamais à la main.

## Écrire ou modifier une fiche

1. Source du contenu : **le cours du site** (`chapitres/<id>.html`, panneaux Cours et Méthodes ;
   `python3 tools/extraire-cours.py <id> <préfixe> 600` en donne un résumé). Rédaction condensée et
   originale ; aucune autre source (CLAUDE.md › « Contenus de 2ᵉ année »). Formules exactement
   celles du cours, avec ses notations ; pas de démonstration ; hors programme exclu.
2. Structure (celle des modèles) :

```html
<article data-mat="physique|maths|si|info" data-titre="…" data-domaine="…" data-resume="Une ou deux phrases.">
<div class="essentiel"><div class="titre-e">…</div> … le plus utile : tableau ou grille de formules … </div>
<div class="corps">
  <section class="bloc"><h2><span class="n">§1</span>Titre court</h2> … </section>
  …
  <section class="bloc"><h2><span class="n alerte">!</span>Pièges classiques</h2><div class="piege"><ul><li>…</li></ul></div></section>
</div>
</article>
```

3. Classes disponibles (rien d'autre, pas de style en ligne sauf largeur de colonnes d'un tableau) :
   `.f` (formule-clé : `<span class="nom">Nom <small>condition</small></span>$$…$$`, unité
   `<span class="unite">…</span>`), `.duo` / `.trio`, `ul.pts`, `.methode` (`<span class="lab">`,
   `ol.etapes`), `.retenir`, `.piege`, `table.tab` (`.zebre`, `.compacte`, `td.nom`, `.c`), `.note`,
   `pre.code` / `code` (informatique : ligatures coupées par `fiche.css`, donc `==`, `!=`, `<=` s'écrivent
   tels quels, sans caractère invisible qui fausserait le code copié depuis le PDF). Pleine largeur :
   seulement le bandeau `.essentiel`.
4. Formules : `\( … \)` et `$$ … $$` (jamais `\[ … \]`), `\lt` / `\gt`, pas de macro d'extension
   (`\cancel`, `\ce`, `\si`…) ; une colonne fait ≈ 88 mm : couper une formule longue en deux blocs.
5. En-tête (écrit par l'outil d'après `data-titre`, `data-domaine`, `data-resume`) : la mention
   « PT · fiche de révision · 2ᵉ année » est sur la ligne du surtitre, le titre a toute la largeur ;
   `data-domaine` s'écrit en clair (« Ondes & signaux » : l'outil échappe lui-même). **1ʳᵉ année** :
   `data-annee="1"` sur l'`<article>` → « PTSI · fiche de révision · 1ʳᵉ année » (en-tête et pied) ;
   sans l'attribut, 2ᵉ année (« PT »). Le site nomme le PDF téléchargé « Fiche PTSI - <chapitre>.pdf »
   pour un chapitre de 1ʳᵉ année (ou commun aux deux), « Fiche PT - … » en 2ᵉ année.

## Composer

```bash
export FONTCONFIG_FILE=…/fonts.conf NODE_PATH=/opt/node22/lib/node_modules   # conteneur : voir tests/README.md
node tools/fiches.js <id> --apercu        # essai : fiches/essai/<id>.pdf + PNG des pages, à regarder
node tools/fiches.js --site               # publication : PDF, aperçus, registre (fiches modifiées seulement)
node tools/fiches.js --site --force       # tout recomposer (après un changement de fiche.css)
node tools/fiches.js --verifier           # registre à jour ? (n'écrit rien)
```

L'outil compose chaque fiche dans Chromium (Playwright, comme les tests) avec les polices et
MathJax du site, et refuse une fiche dont une formule n'est pas composée, est en erreur ou
déborde de son bloc, dont un encadré (souvent dans un `.duo` ou un `.trio` : formules trop larges pour une demi-colonne) déborde de sa colonne, ou qui ferait une requête externe. Regarder les pages avant de publier :
rien de coupé ni de superposé, colonnes équilibrées, pas de dernière page presque vide.
Dépendances : `pdftoppm` / `pdfinfo` (poppler) et Python avec Pillow (aperçus WebP).

`tools/validate.py` (contrôle 9) refuse un registre périmé : source, `fiche.css` ou gabarit de
l'outil modifiés depuis la dernière composition, PDF ou aperçu manquant, onglet `fiche` d'un
chapitre sans fiche (ou l'inverse).

## Donner l'onglet à un chapitre

Un chapitre a l'onglet « Fiche » quand il a une fiche : `'fiche'` juste après `'cours'` dans
`CHAPTERS.panels`, le bouton `<button class="tab" data-panel="<prefix>-fiche"><span class="num">02</span>Fiche</button>`
après celui du Cours, et le panneau
`<section class="panel" id="<prefix>-fiche"><div class="fiche-doc" data-fiche="<id>"></div></section>`
après celui du Cours. Puis `node tools/fiches.js --site`, `validate.py`, suite `interactions`, et
bump de `CACHE_VERSION` (index.html change). Détail du module : `docs/interface.md` › « Onglet Fiche ».
