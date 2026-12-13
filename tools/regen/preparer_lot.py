#!/usr/bin/env python3
"""Prépare un lot de la régénération 1A dans index.html (à lancer depuis la racine du dépôt).
usage : python3 tools/regen/preparer_lot.py id[:drawFn] ...   ex. capteurs:drawCap ingsys
- ajoute l'onglet « Fiche » (panels, bouton, panneau) s'il manque ;
- avec :drawFn, ajoute l'onglet « Simulateur » (panels 'simu' après 'meth', drawFn, bouton, panneau gabarit)."""
import re, sys
s = open('index.html', encoding='utf-8').read()
for arg in sys.argv[1:]:
    cid, _, fn = arg.partition(':')
    m = re.search(r"\{\s*id:'" + re.escape(cid) + r"',\s*prefix:'([^']+)'", s)
    assert m, cid
    p = m.group(1)
    deb = m.start(); fin = s.index('}', s.index('mobLabel', deb)) + 1
    ent = s[deb:fin]
    pm = re.search(r"panels:\[([^\]]*)\]", ent)
    panels = [x.strip().strip("'") for x in pm.group(1).split(',') if x.strip()]
    if 'fiche' not in panels: panels.insert(panels.index('cours') + 1, 'fiche')
    if fn:
        assert 'simu' not in panels, cid + ' a déjà un simulateur'
        k = panels.index('meth') + 1 if 'meth' in panels else panels.index('flash')
        panels.insert(k, 'simu')
        ent = re.sub(r"drawFn:(null|'[^']*')", "drawFn:'" + fn + "'", ent)
    ent = ent[:pm.start()] + ent[pm.start():].replace(pm.group(0), "panels:[" + ",".join("'" + x + "'" for x in panels) + "]", 1)
    s = s[:deb] + ent + s[fin:]
    # bloc DOM
    c0 = re.search(r'<div class="chapter[^"]*" id="chap-' + re.escape(cid) + '">', s).start()
    nav_fin = s.index('</nav>', c0)
    if ('data-panel="' + p + '-fiche"') not in s[c0:nav_fin]:
        t = s.index('data-panel="' + p + '-cours"', c0); t = s.index('</button>', t) + len('</button>')
        s = s[:t] + '\n  <button class="tab" data-panel="' + p + '-fiche"><span class="num">02</span>Fiche</button>' + s[t:]
        q = s.index('id="' + p + '-cours"', c0); q = s.index('</section>', q) + len('</section>')
        s = s[:q] + '\n<section class="panel" id="' + p + '-fiche"><div class="fiche-doc" data-fiche="' + cid + '"></div></section>' + s[q:]
    if fn:
        c0 = re.search(r'<div class="chapter[^"]*" id="chap-' + re.escape(cid) + '">', s).start(); nav_fin = s.index('</nav>', c0)
        ancre = 'data-panel="' + p + '-meth"' if ('data-panel="' + p + '-meth"') in s[c0:nav_fin] else 'data-panel="' + p + '-fiche"'
        t = s.index(ancre, c0); t = s.index('</button>', t) + len('</button>')
        s = s[:t] + '\n  <button class="tab" data-panel="' + p + '-simu"><span class="num">03</span>Simulateur</button>' + s[t:]
        pan = p + '-meth' if ('id="' + p + '-meth"') in s[c0:] else p + '-fiche'
        q = s.index('id="' + pan + '"', c0); q = s.index('</section>', q) + len('</section>')
        s = s[:q] + ('\n<section class="panel" id="' + p + '-simu">\n<div class="sim-wrapper">\n  <h2>Simulateur — (à écrire : régénération 1A)</h2>\n</div>\n</section>') + s[q:]
    print(cid, p, panels, fn or '')
open('index.html', 'w', encoding='utf-8').write(s)
