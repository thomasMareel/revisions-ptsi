"""Résumé structuré du cours d'un chapitre (titres §, formules nommées, encadrés, titres des méthodes),
pour rédiger sa fiche de révision (fiches/src/<id>.html).
Usage : python3 tools/extraire-cours.py <id> <prefix> [longueur max d'un encadré, défaut 420]"""
import re, sys, html, os
from html.parser import HTMLParser
cid, pre = sys.argv[1], sys.argv[2]
s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'chapitres', cid + '.html'), encoding='utf-8').read()
def panneau(nom):
    m = re.search(r'<template class="pan-tpl" data-panneau="%s-%s">(.*?)</template>' % (pre, nom), s, re.S)
    return m.group(1) if m else ''
def texte(h):
    h = re.sub(r'<(script|style|svg|figure)[^>]*>.*?</\1>', ' ', h, flags=re.S)
    h = re.sub(r'<br\s*/?>', ' ', h); h = re.sub(r'<li[^>]*>', ' • ', h)
    h = re.sub(r'<[^>]+>', ' ', h); h = html.unescape(h)
    return re.sub(r'\s+', ' ', h).strip()
cours = panneau('cours')
# découpage par blocs de premier niveau intéressants
pat = re.compile(r'<div class="sec-num">(.*?)</div>|<h2>(.*?)</h2>|<div class="formula"( data-nom="([^"]*)")?>(.*?)</div>|<div class="(def-box|prop-box|notice|method-box)">(.*?)</div>\s*(?=<(?:div|h2|p|figure|ul|ol|table|/div))', re.S)
lim = int(sys.argv[3]) if len(sys.argv) > 3 else 420
for m in pat.finditer(cours):
    if m.group(1): print('\n=== ' + texte(m.group(1)))
    elif m.group(2): print('## ' + texte(m.group(2)))
    elif m.group(5) is not None: print('  F[' + (m.group(4) or '') + '] ' + re.sub(r'\s+', ' ', m.group(5)).strip()[:300])
    else:
        t = texte(m.group(7)); print('  [' + m.group(6) + '] ' + (t[:lim] + ('…' if len(t) > lim else '')))
meth = panneau('meth')
print('\n=== MÉTHODES')
for m in re.finditer(r'<div class="method-box">\s*<strong>(.*?)</strong>', meth, re.S): print('  - ' + texte(m.group(1)))
