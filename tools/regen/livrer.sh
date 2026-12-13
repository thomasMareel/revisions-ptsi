#!/bin/bash
# Livraison d'un rédacteur de la régénération de la 1ʳᵉ année (docs/regeneration-1a/consignes.md, § 8).
# usage (depuis son worktree) : bash tools/regen/livrer.sh <commit de base> "régénération 1A : <id>"
# Remet dans leur état de base les données générées (manifeste __CHAPITRES et registre __FICHES
# d'index.html, chapitres/recherche.json, PDF et aperçus des fiches : c'est l'intégrateur qui les
# régénère), puis commite tout le reste sur la branche du worktree.
set -e
base="$1"; msg="$2"
if [ -z "$base" ] || [ -z "$msg" ]; then echo 'usage : livrer.sh <base> "message"'; exit 2; fi
cd "$(git rev-parse --show-toplevel)"
git cat-file -e "$base^{commit}"
git checkout "$base" -- chapitres/recherche.json fiches/pdf fiches/apercus
python3 - "$base" <<'PY'
import subprocess, sys
base = sys.argv[1]
old = subprocess.run(['git', 'show', base + ':index.html'], capture_output=True, check=True).stdout.decode('utf-8')
cur = open('index.html', encoding='utf-8').read()
for d, f in (('/* CHAPITRES : DÉBUT', '/* CHAPITRES : FIN */'), ('/* FICHES:début', '/* FICHES:fin')):
    a0 = old.index(d); b0 = old.index(f, a0)
    a1 = cur.index(d); b1 = cur.index(f, a1)
    cur = cur[:a1] + old[a0:b0] + cur[b1:]
open('index.html', 'w', encoding='utf-8').write(cur)
PY
# fichiers de fiches ajoutés depuis la base (PDF, aperçus) : retirés aussi
git clean -fdq -- fiches/pdf fiches/apercus
git add -A
git status --short
git commit -q -m "$msg"
git log --oneline -1
