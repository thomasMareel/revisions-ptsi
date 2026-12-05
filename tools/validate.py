#!/usr/bin/env python3
"""Validation de index.html — Révisions PTSI.

Vérifie, sans navigateur ni dépendance, les erreurs les plus fréquentes
quand on ajoute un chapitre :

  1. Cohérence CHAPTERS <-> DOM (chaque chapitre déclaré a son <div>, et
     inversement).
  2. IDs HTML dupliqués (le type de bug "int-meth").
  3. Flashcards câblées : chaque chapitre listant le panneau 'flash' a bien
     un appel makeFlash(..., '<prefix>', ...).
  4. drawFn : chaque drawFn référencé dans CHAPTERS existe comme fonction.
  5. « < » collé à une lettre dans une formule (utiliser \\lt).
  6. Délimiteurs \\[ … \\] dans le HTML (convention du site : $$ … $$ ; MathJax
     composait la formule mais laissait « \\[ » et « \\] » affichés en clair).
  7. Contenu des chapitres hors d'index.html (docs/chargement-chapitres.md) : chaque panneau
     Cours, Méthodes, Exercices est VIDE dans index.html et son contenu est dans
     chapitres/<id>.html (<template class="pan-tpl" data-panneau="…">), sans <script>,
     <style> ni </template> parasite.
  8. Données dérivées à jour : le manifeste window.__CHAPITRES porte l'empreinte de chaque
     fichier de chapitre et de chapitres/recherche.json → sinon lancer node tools/chapitres.js.
  9. Fiches de révision (onglet « Fiche ») : chaque source fiches/src/<id>.html a son PDF, ses
     aperçus et une entrée à jour du registre window.__FICHES (même empreinte que
     tools/fiches.js), et son chapitre porte l'onglet 'fiche' (et lui seul) → sinon lancer
     node tools/fiches.js --site.

Les contrôles 2, 5, 6 et --souligne portent sur index.html ET les fichiers de chapitre.

Option --souligne (information, sans échec) : liste les notations « X_y » écrites
hors formule et hors code (elles s'affichent avec un vrai indice grâce au script
CONTENU, mais \\( X_y \\) ou un indice Unicode reste préférable dans la source).

Usage :
    python tools/validate.py            # valide index.html
    python tools/validate.py fichier.html
    python tools/validate.py --souligne

Code de sortie : 0 si tout est bon, 1 s'il y a au moins une erreur.
"""

import hashlib
import json
import re
import sys
from pathlib import Path

# Sortie UTF-8 même sur une console Windows (évite UnicodeEncodeError sur les accents)
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent


def load(path: Path) -> str:
    return path.read_text(encoding="utf-8")


# Empreinte d'un fichier : mêmes règles que tools/chapitres.js (fins de ligne normalisées)


def empreinte(texte: str) -> str:
    return hashlib.sha1(texte.replace("\r\n", "\n").encode("utf-8")).hexdigest()[:8]




def extract_chapters_region(html: str) -> str:
    """Isole le contenu du tableau const CHAPTERS = [ ... ];"""
    start = html.find("const CHAPTERS")
    if start == -1:
        return ""
    bracket = html.find("[", start)
    end = html.find("];", bracket)
    return html[bracket : end if end != -1 else len(html)]


def parse_chapters(region: str):
    """Retourne une liste de dicts {id, prefix, drawFn, panels} par chapitre."""
    chapters = []
    # Découpe la région avant chaque "id:'...'"
    chunks = re.split(r"(?=id:'[a-z0-9]+')", region)
    for chunk in chunks:
        m_id = re.match(r"id:'([a-z0-9]+)'", chunk)
        if not m_id:
            continue
        cid = m_id.group(1)
        m_prefix = re.search(r"prefix:'([a-z0-9]+)'", chunk)
        prefix = m_prefix.group(1) if m_prefix else None
        m_draw = re.search(r"drawFn:\s*'([A-Za-z0-9_]+)'", chunk)
        draw = m_draw.group(1) if m_draw else None
        m_panels = re.search(r"panels:\s*\[([^\]]*)\]", chunk)
        panels = []
        if m_panels:
            panels = re.findall(r"'([a-z]+)'", m_panels.group(1))
        chapters.append({"id": cid, "prefix": prefix, "drawFn": draw, "panels": panels})
    return chapters


def dom_chapter_ids(html: str):
    """IDs des <div class="chapter..."> (sans le préfixe chap-)."""
    ids = re.findall(r'<div class="chapter[^"]*"\s+id="chap-([a-z0-9]+)"', html)
    return ids


def all_html_ids(html: str):
    return re.findall(r'\sid="([^"]+)"', html)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    souligne = "--souligne" in sys.argv[1:]
    target = Path(args[0]) if args else ROOT / "index.html"
    if not target.exists():
        print(f"[ERREUR] fichier introuvable : {target}")
        return 1

    html = load(target)
    errors = []
    warnings = []
    # Fichiers de chapitre (contenu des onglets Cours, Méthodes, Exercices)
    dossier = target.parent / "chapitres"
    chap_textes = {}
    if target.name == "index.html" and dossier.is_dir():
        for f in sorted(dossier.glob("*.html")):
            chap_textes[f.stem] = load(f)
    tout = html + "\n".join(chap_textes.values())

    # --- Parsing ---
    region = extract_chapters_region(html)
    if not region:
        print("[ERREUR] tableau CHAPTERS introuvable.")
        return 1
    chapters = parse_chapters(region)
    chapter_ids = [c["id"] for c in chapters]
    dom_ids = dom_chapter_ids(html)

    # --- 1. Cohérence CHAPTERS <-> DOM ---
    set_decl, set_dom = set(chapter_ids), set(dom_ids)
    for cid in sorted(set_decl - set_dom):
        errors.append(f"CHAPTERS déclare '{cid}' mais aucun <div id=\"chap-{cid}\"> dans le DOM.")
    for cid in sorted(set_dom - set_decl):
        errors.append(f"<div id=\"chap-{cid}\"> présent dans le DOM mais absent de CHAPTERS.")

    # IDs de chapitre dupliqués dans CHAPTERS
    seen = set()
    for cid in chapter_ids:
        if cid in seen:
            errors.append(f"id de chapitre dupliqué dans CHAPTERS : '{cid}'.")
        seen.add(cid)

    # --- 2. IDs HTML dupliqués ---
    counts = {}
    for hid in all_html_ids(tout):
        counts[hid] = counts.get(hid, 0) + 1
    for hid, n in sorted(counts.items()):
        if n > 1:
            if hid == "MathJax-script":
                warnings.append(
                    f"id \"{hid}\" présent {n}× — bénin (2e occurrence dans le template d'impression)."
                )
            else:
                errors.append(f"id HTML dupliqué : \"{hid}\" ({n} occurrences).")

    # --- 3. Flashcards câblées ---
    makeflash_prefixes = set(re.findall(r"makeFlash\([^,]+,\s*'([a-z0-9]+)'", html))
    for c in chapters:
        if "flash" in c["panels"]:
            if not c["prefix"]:
                errors.append(f"chapitre '{c['id']}' : prefix manquant dans CHAPTERS.")
            elif c["prefix"] not in makeflash_prefixes:
                errors.append(
                    f"chapitre '{c['id']}' liste 'flash' mais aucun makeFlash(..., '{c['prefix']}', ...) trouvé."
                )

    # --- 4. drawFn existants ---
    # (dans index.html, ou posée sur window par chapitres/interactif/<id>.js : simulateur à la demande)
    defined_fns = set(re.findall(r"function\s+([A-Za-z0-9_]+)\s*\(", html))
    dossier_i = target.parent / "chapitres" / "interactif"
    for c in chapters:
        f_i = dossier_i / f"{c['id']}.js"
        if c["drawFn"] and c["drawFn"] not in defined_fns and f_i.exists() \
                and re.search(r"window\." + re.escape(c["drawFn"]) + r"\s*=", f_i.read_text(encoding="utf-8")):
            continue
        if c["drawFn"] and c["drawFn"] not in defined_fns:
            errors.append(
                f"chapitre '{c['id']}' : drawFn '{c['drawFn']}' référencé mais fonction non définie."
            )

    # --- 5. « < » littéral suivi d'une lettre dans une formule MathJax ---
    # « <X » (X lettre) dans \(...\), $$...$$ ou \[...\] est interprété par le
    # navigateur comme une balise HTML → formule cassée + DOM corrompu.
    # Utiliser \lt (et \gt pour la cohérence) à la place. NB : « <0 », « <\eta »
    # ou « >x » sont sûrs (pas un début de balise).
    # On ne scanne que le corps HTML : le JS (<script>) contient des « \( »
    # littéraux (regex de flashConvertMath, LaTeX des flashcards) qui ne sont
    # pas des formules MathJax du cours et fausseraient l'appariement.
    html_body = re.sub(r"<script.*?</script>", "", tout, flags=re.S)
    math_spans = []
    math_spans += re.findall(r"\\\((.*?)\\\)", html_body)        # \( ... \)
    math_spans += re.findall(r"\$\$(.*?)\$\$", html_body, re.S)   # $$ ... $$
    # (?<!\\) : ne pas confondre « \[1.1em] » (espacement de ligne LaTeX dans
    # un array, précédé de \\) avec une formule « \[ ... \] ».
    math_spans += re.findall(r"(?<!\\)\\\[(.*?)\\\]", html_body, re.S)  # \[ ... \]
    bad = set()
    for span in math_spans:
        if re.search(r"<[A-Za-z]", span):
            bad.add(span.strip()[:70])
    for snippet in sorted(bad):
        errors.append(
            "formule avec « < » collé à une lettre (utiliser \\lt) : " + snippet
        )

    # --- 6. Délimiteurs \[ … \] (hors \\[1.1em] d'un array) dans le HTML ---
    for m in re.finditer(r"(?<!\\)\\\[(.{0,60})", html_body):
        errors.append("formule entre \\[ … \\] (écrire $$ … $$) : \\[" + m.group(1).split("\n")[0])

    # --- 7. Contenu des chapitres dans chapitres/<id>.html, panneaux vides dans index.html ---
    if target.name == "index.html":
        attendus = {}
        for m in re.finditer(r'<section class="panel(?: active)?" id="([a-z0-9]+)-(cours|meth|exos)">', html):
            chap = html.rfind('<div class="chapter', 0, m.start())
            mc = re.match(r'<div class="chapter[^"]*" id="chap-([^"]+)"', html[chap:chap + 120]) if chap != -1 else None
            pid = m.group(1) + "-" + m.group(2)
            if not html.startswith("</section>", m.end()):
                errors.append(f"panneau {pid} non vide dans index.html (son contenu va dans chapitres/<id>.html)")
            if mc:
                attendus.setdefault(mc.group(1), []).append(pid)
        for cid, pids in sorted(attendus.items()):
            texte = chap_textes.get(cid)
            if texte is None:
                errors.append(f"chapitre '{cid}' : fichier chapitres/{cid}.html absent")
                continue
            dans = re.findall(r'<template class="pan-tpl" data-panneau="([a-z0-9-]+)">', texte)
            if dans != pids:
                errors.append(f"chapitres/{cid}.html : panneaux {dans} au lieu de {pids} (ordre d'index.html)")
            if texte.count("</template>") != len(dans):
                errors.append(f"chapitres/{cid}.html : </template> parasite dans le contenu")
            if re.search(r"<(script|style)\b", texte):
                errors.append(f"chapitres/{cid}.html : <script> ou <style> interdit dans un chapitre")
        for cid in sorted(set(chap_textes) - set(attendus)):
            errors.append(f"chapitres/{cid}.html ne correspond à aucun chapitre d'index.html")

    # --- 8. Données dérivées (manifeste + chapitres/recherche.json, voir tools/chapitres.js) ---
    if target.name == "index.html":
        rech = dossier / "recherche.json"
        m = re.search(r"window\.__CHAPITRES = (\{.*?\});\n", html)
        if not rech.exists() or not m:
            errors.append("données dérivées absentes (chapitres/recherche.json ou manifeste) : lancer node tools/chapitres.js")
        else:
            texte = rech.read_text(encoding="utf-8")
            try:
                source = json.loads(texte).get("source")
                manif = json.loads(m.group(1))
            except ValueError:
                source, manif = None, {}
            v = {cid: empreinte(x) for cid, x in chap_textes.items()}
            ensemble = empreinte("\n".join(f"{cid}:{v[cid]}" for cid in sorted(v)))
            if manif.get("v") != v or source != ensemble or manif.get("recherche") != empreinte(texte):
                errors.append("données dérivées périmées (chapitre modifié depuis) : lancer node tools/chapitres.js")
            # schémas et simulateurs à la demande (chapitres/interactif/<nom>.js)
            d_i = dossier / "interactif"
            fichiers_i = [f for f in sorted(d_i.glob("*.js")) if re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", f.stem)] \
                if d_i.exists() else []
            i_attendu, d_attendu = {}, {}
            for f in fichiers_i:
                t = f.read_text(encoding="utf-8")
                i_attendu[f.stem] = empreinte(t)
                m_d = re.search(r"^\s*dépend\s*:\s*(.+)$", "\n".join(t.split("\n")[:12]), re.M)
                if m_d:
                    d_attendu[f.stem] = [x.strip() for x in m_d.group(1).split(",") if x.strip()]
            if (manif.get("i") or {}) != i_attendu or (manif.get("d") or {}) != d_attendu:
                errors.append("manifeste des fichiers interactifs périmé (chapitres/interactif/) : lancer node tools/chapitres.js")
            utilises = {x for l in d_attendu.values() for x in l}
            for nom in i_attendu:
                if "-" in nom:
                    if nom not in utilises:
                        errors.append(f"chapitres/interactif/{nom}.js : module partagé dont aucun fichier ne dépend")
                elif nom != "commun" and nom not in {c["id"] for c in chapters}:
                    errors.append(f"chapitres/interactif/{nom}.js ne correspond à aucun chapitre")
            for nom, l in d_attendu.items():
                for x in l:
                    if "-" not in x or x not in i_attendu:
                        errors.append(f"chapitres/interactif/{nom}.js dépend de « {x} » : module partagé introuvable")

    # --- 9. Fiches de révision (fiches/src/<id>.html → PDF, aperçus, registre ; tools/fiches.js) ---
    if target.name == "index.html":
        racine = target.parent
        d_src = racine / "fiches" / "src"
        m_f = re.search(r"window\.__FICHES = (\{.*?\});\s*/\* FICHES:fin", html, re.S)
        ids_src = sorted(f.stem for f in d_src.glob("*.html")) if d_src.is_dir() else []
        if not m_f:
            if ids_src:
                errors.append("registre window.__FICHES introuvable (marqueurs FICHES:début / FICHES:fin d'index.html)")
        else:
            try:
                reg = json.loads(m_f.group(1))
            except ValueError:
                reg = None
                errors.append("registre window.__FICHES illisible : lancer node tools/fiches.js --site")
            if reg is not None:
                outil = load(racine / "tools" / "fiches.js")
                gab = re.search(r"VERSION_GABARIT = '([^']+)'", outil).group(1)
                css = load(racine / "fiches" / "fiche.css").replace("\r\n", "\n")
                par_id = {c["id"]: c for c in chapters}
                for fid in ids_src:
                    source = load(d_src / f"{fid}.html").replace("\r\n", "\n")
                    v = hashlib.sha1((gab + "\n" + css + "\n" + source).encode("utf-8")).hexdigest()[:10]
                    e = reg.get(fid)
                    if fid not in par_id:
                        errors.append(f"fiches/src/{fid}.html ne correspond à aucun chapitre")
                    if not e:
                        errors.append(f"fiche {fid} absente du registre window.__FICHES : lancer node tools/fiches.js --site")
                        continue
                    if e.get("v") != v:
                        errors.append(f"fiche {fid} périmée (source, fiche.css ou gabarit modifiés) : lancer node tools/fiches.js --site")
                    if not (racine / "fiches" / "pdf" / f"{fid}.pdf").exists():
                        errors.append(f"fiches/pdf/{fid}.pdf manquant : lancer node tools/fiches.js --site")
                    for k in range(1, int(e.get("p") or 0) + 1):
                        if not (racine / "fiches" / "apercus" / f"{fid}-{k}.webp").exists():
                            errors.append(f"fiches/apercus/{fid}-{k}.webp manquant : lancer node tools/fiches.js --site")
                for fid in reg:
                    if fid not in ids_src:
                        errors.append(f"fiche {fid} dans le registre sans source fiches/src/{fid}.html")
                # l'onglet « Fiche » : exactement les chapitres qui ont une fiche
                for c in chapters:
                    a_onglet = "fiche" in c["panels"]
                    if a_onglet and c["id"] not in reg:
                        errors.append(f"{c['id']} : onglet 'fiche' sans fiche (fiches/src/{c['id']}.html, puis node tools/fiches.js --site)")
                    elif not a_onglet and c["id"] in reg:
                        errors.append(f"{c['id']} : fiche prête mais pas d'onglet 'fiche' dans CHAPTERS.panels")
                    if a_onglet and f'data-fiche="{c["id"]}"' not in html:
                        errors.append(f"{c['id']} : panneau .fiche-doc[data-fiche=\"{c['id']}\"] absent")

    # --- Option : notations « X_y » hors formule et hors code (information) ---
    if souligne:
        corps = re.sub(r"<(style|pre|code|textarea)\b.*?</\1>|<!--.*?-->", " ", html_body, flags=re.S)
        corps = re.sub(r'<span class="code-inline">.*?</span>', " ", corps, flags=re.S)
        corps = re.sub(r"\\\(.*?\\\)|\$\$.*?\$\$", " ", corps, flags=re.S)
        texte = " ".join(re.findall(r">([^<>]*)<", corps))
        trouves = re.findall(r"(?<![\w\\$])[A-Za-zΑ-Ωα-ωÀ-ÿ]_(?:\{[^{}]{1,12}\}|[A-Za-z0-9]{1,6})(?!\w)", texte)
        from collections import Counter
        c = Counter(trouves)
        warnings.append(f"{len(trouves)} notation(s) « X_y » hors formule (indice posé à l'affichage) : "
                        + ", ".join(f"{k}×{n}" for k, n in c.most_common(25)) + (" …" if len(c) > 25 else ""))

    # --- Rapport ---
    print(f"Validation de {target.name}")
    print(f"  {len(chapters)} chapitres dans CHAPTERS / {len(dom_ids)} <div class=\"chapter\"> dans le DOM")
    for w in warnings:
        print(f"  [info] {w}")
    if errors:
        print(f"\n{len(errors)} ERREUR(S) :")
        for e in errors:
            print(f"  [X] {e}")
        return 1
    print("\n[OK] Tout est coherent.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
