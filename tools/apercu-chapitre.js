#!/usr/bin/env node
'use strict';
/* ============================================================
   Aperçu et contrôle d'affichage d'un chapitre
   ============================================================
   node tools/apercu-chapitre.js <id> [options]

     --onglets=cours,meth,exos   onglets à parcourir (défaut : tous ceux du chapitre sauf video et fiche ;
                                 « cartes » = toutes les cartes du paquet, rendues en liste)
     --telephone                 téléphone 390 × 844 (défaut : ordinateur 1440 × 900)
     --sombre                    thème sombre
     --sortie=dossier            où écrire captures et rapport (défaut : tests/sortie/apercu/<id>)
     --tranche=1400              hauteur d'une capture, en pixels CSS
     --sans-captures             contrôles seulement

   Ouvre le site sur un serveur local (comme les tests), affiche chaque onglet, compose TOUTES ses
   formules, monte les schémas interactifs, déplie encadrés et solutions, puis signale :
   TeX resté en clair, erreur MathJax, élément qui sort de la colonne, formule qui défile dans son cadre
   (ordinateur), image cassée, schéma vide, simulateur dont la toile reste vide, erreur JavaScript,
   requête en échec ou externe. Captures par tranches : <sortie>/<onglet>-<n>.png, à regarder.
   Sortie 0 si aucun problème (les avertissements n'en sont pas), 1 sinon.
   Conteneur Claude Code : FONTCONFIG_FILE et NODE_PATH comme pour les tests (tests/README.md). */
const fs = require('fs');
const path = require('path');
const RACINE = path.resolve(__dirname, '..');
const { demarrerServeur } = require(path.join(RACINE, 'tests/lib/serveur'));
const { suivreErreurs, attendreApp, fermerOverlays, naviguer, choisirTheme, pause } = require(path.join(RACINE, 'tests/lib/outils'));

function chargerPlaywright() {
  try { return require('playwright'); } catch (e) { /* essai suivant */ }
  try { return require('@playwright/test'); } catch (e) { /* essai suivant */ }
  console.error('Playwright introuvable (NODE_PATH ? voir tests/README.md)'); process.exit(2);
}

const args = process.argv.slice(2);
const opt = n => { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.slice(n.length + 3) : null; };
const drap = n => args.includes('--' + n);
const id = args.find(a => !a.startsWith('--'));
if (!id || drap('aide')) {
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(3, 20).map(l => l.replace(/^ {0,3}/, '')).join('\n'));
  process.exit(id ? 0 : 2);
}
const TEL = drap('telephone'), SOMBRE = drap('sombre'), CAPTURES = !drap('sans-captures');
const TRANCHE = Math.max(400, parseInt(opt('tranche') || (TEL ? '1600' : '1400'), 10));
const SORTIE = path.resolve(opt('sortie') || path.join(RACINE, 'tests/sortie/apercu', id + (TEL ? '-tel' : '') + (SOMBRE ? '-sombre' : '')));

(async () => {
  fs.mkdirSync(SORTIE, { recursive: true });
  for (const f of fs.readdirSync(SORTIE)) if (/\.(png|json|txt)$/.test(f)) fs.unlinkSync(path.join(SORTIE, f));
  const serveur = await demarrerServeur(RACINE);
  const env = Object.assign({}, process.env, { LC_CTYPE: 'C.UTF-8' }); delete env.LC_ALL;
  const navigateur = await chargerPlaywright().chromium.launch({ env });
  const problemes = [], avertissements = [], infos = [];
  let code = 0;
  try {
    const ctxOpts = { viewport: TEL ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      serviceWorkers: 'block', colorScheme: 'light', locale: 'fr-FR' };
    if (TEL) Object.assign(ctxOpts, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const contexte = await navigateur.newContext(ctxOpts);
    const origine = new URL(serveur.url).origin;
    await contexte.route(u => u.origin !== origine, r => r.abort('blockedbyclient'));
    const page = await contexte.newPage();
    page.setDefaultTimeout(30000);
    const journal = suivreErreurs(page, serveur.url);
    await page.goto(serveur.url + '#' + id + '/cours', { waitUntil: 'load' });
    await attendreApp(page, 60000);
    await fermerOverlays(page);
    if (SOMBRE) await choisirTheme(page, 'dark', TEL);
    const chap = await page.evaluate(id => {
      const c = CHAPTERS_BY_ID[id] || CHAPTERS_BY_PREFIX[id];
      return c ? { id: c.id, prefix: c.prefix, panels: c.panels.slice(), drawFn: c.drawFn || null, name: c.name, mat: c.matiere } : null;
    }, id);
    if (!chap) throw new Error('chapitre inconnu : ' + id);
    let onglets = (opt('onglets') || '').split(',').filter(Boolean);
    if (!onglets.length) onglets = chap.panels.filter(p => p !== 'video' && p !== 'fiche').concat(chap.panels.includes('flash') ? ['cartes'] : []);
    console.log('Chapitre ' + chap.id + ' (' + chap.name + ') · ' + (TEL ? 'téléphone' : 'ordinateur') + (SOMBRE ? ' · sombre' : '') + ' · onglets : ' + onglets.join(', '));

    for (const onglet of onglets) {
      journal.lieu = onglet;
      const reel = onglet === 'cartes' ? 'flash' : onglet;
      if (!chap.panels.includes(reel)) { problemes.push(onglet + ' : onglet absent de CHAPTERS.panels'); continue; }
      await naviguer(page, chap.id, reel);
      const pid = chap.prefix + '-' + reel;
      // 1) préparation : tout composer, monter les schémas, déplier, (cartes) rendre le paquet en liste
      const prep = await page.evaluate(async ([pid, onglet, prefix, mat]) => {
        const p = document.getElementById(pid);
        if (!p) return { erreur: 'panneau #' + pid + ' introuvable' };
        const attendre = ms => new Promise(r => setTimeout(r, ms));
        if (onglet === 'cartes') {
          const reg = window.FLASH_REGISTRY && window.FLASH_REGISTRY[prefix];
          const cartes = reg ? (Array.isArray(reg) ? reg : reg.cards || []) : [];
          const plain = mat === 'anglais', info = mat === 'info';
          const ref = p.querySelector('.flash-card') || p;
          const liste = document.createElement('div');
          liste.className = 'apercu-cartes';
          liste.style.cssText = 'width:' + Math.round(ref.getBoundingClientRect().width || 700) + 'px;margin:24px 0';
          liste.innerHTML = cartes.map((c, i) => '<div class="flash-side verso" data-carte="' + (i + 1) + '" style="position:relative;height:auto;max-height:none;overflow:visible;margin:0 0 14px;padding:14px 16px;border:1px solid var(--line-2);border-radius:8px;background:var(--sheet)">'
            + '<span class="tag">Carte ' + (i + 1) + (c.cat ? ' · ' + c.cat : '') + '</span><div class="fc-q">' + (plain ? c.q : info ? flashInfoHTML(c.q) : flashPretty(c.q)) + '</div>'
            + '<div class="fc-sep"><span class="kicker">Réponse</span></div><div class="fc-a">' + flashReponseHTML(c.a, plain, info) + '</div></div>').join('');
          p.appendChild(liste);
          try { await MathJax.typesetPromise([liste]); } catch (e) { /* signalé par les contrôles */ }
          return { racine: '.apercu-cartes', n: cartes.length };
        }
        p.querySelectorAll('.reveal').forEach(r => r.classList.add('open'));
        p.querySelectorAll('[onclick*="toggleSol"]').forEach(b => { const s = b.nextElementSibling; if (s && !s.classList.contains('shown')) b.click(); });
        if (window.__composerTout) { try { await window.__composerTout(p); } catch (e) { /* contrôlé ensuite */ } }
        if (window.__figuresPretes) { try { await window.__figuresPretes(p); } catch (e) { /* idem */ } }
        if (window.MathJax && MathJax.typesetPromise) { try { await MathJax.typesetPromise([p]); } catch (e) { /* idem */ } }
        if (window.__apresRendu) { try { window.__apresRendu(p, { immediat: true }); } catch (e) { /* idem */ } }
        await attendre(400);
        return { racine: '#' + pid };
      }, [pid, onglet, chap.prefix, chap.mat]);
      if (prep.erreur) { problemes.push(onglet + ' : ' + prep.erreur); continue; }
      // simulateur : charger le code à la demande, dessiner, vérifier que la toile n'est pas vide
      if (reel === 'simu' && chap.drawFn) {
        const sim = await page.evaluate(async ([cid, fn, pid]) => {
          try { if (window.__chargerInteractif && window.__aInteractif && window.__aInteractif(cid)) await window.__chargerInteractif(cid); } catch (e) { return 'chargement impossible : ' + e.message; }
          if (typeof window[fn] !== 'function') return 'fonction ' + fn + ' absente';
          try { window[fn](); } catch (e) { return 'exception dans ' + fn + ' : ' + e.message; }
          await new Promise(r => setTimeout(r, 600));
          const p = document.getElementById(pid);
          const toiles = Array.from(p.querySelectorAll('canvas')).filter(c => c.width && c.height && c.offsetParent);
          const vides = toiles.filter(cv => { const g = cv.getContext('2d'); if (!g) return false; const d = g.getImageData(0, 0, cv.width, cv.height).data; for (let k = 3; k < d.length; k += 4 * 53) if (d[k]) return false; return true; });
          const svgs = Array.from(p.querySelectorAll('.sim-wrapper svg')).filter(s => s.offsetParent && s.querySelectorAll('*').length > 3);
          if (!toiles.length && !svgs.length) return 'ni toile ni schéma visibles';
          return vides.length ? vides.length + ' toile(s) vide(s)' : '';
        }, [chap.id, chap.drawFn, pid]);
        if (sim) problemes.push('simu : ' + sim);
      }
      // 2) contrôles d'affichage
      const r = await page.evaluate(([sel, tel]) => {
        const p = document.querySelector(sel);
        const out = { tex: [], merror: [], deborde: [], defile: [], images: [], schemas: [], formules: 0 };
        const nom = el => { const t = (el.closest('.course-section,.method-box,.exo,.flash-side,.formula,figure') || el); const h = t.querySelector && t.querySelector('h2,h3,h4,.sec-num,.num,.tag'); return (h ? h.textContent.trim().slice(0, 60) + ' › ' : '') + el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''); };
        const EXCLUS = 'script,style,code,pre,textarea,mjx-container,.no-mathjax,.tex2jax_ignore';
        const DELIM = /\\\(|\\\)|\\\[|\\\]|\$\$/;
        const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = w.nextNode())) { const e = n.parentElement; if (e && !e.closest(EXCLUS) && DELIM.test(n.nodeValue) && e.offsetParent) out.tex.push(nom(e) + ' : « ' + n.nodeValue.trim().slice(0, 90) + ' »'); }
        p.querySelectorAll('mjx-merror').forEach(m => out.merror.push(nom(m) + ' : ' + (m.getAttribute('data-mjx-error') || m.textContent).slice(0, 100)));
        out.formules = p.querySelectorAll('mjx-container').length;
        const col = p.getBoundingClientRect();
        const defilant = el => { for (let a = el.parentElement; a && a !== p; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return a; } return null; };
        p.querySelectorAll('*').forEach(el => {
          if (!el.offsetParent && el.tagName !== 'svg') return;
          const b = el.getBoundingClientRect();
          if (!b.width) return;
          if (b.right > col.right + 2 || b.left < col.left - 2) { if (!defilant(el)) out.deborde.push(nom(el) + ' (' + Math.round(b.right - col.right) + ' px)'); }
          const ox = getComputedStyle(el).overflowX;
          if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 2 && (el.tagName === 'MJX-CONTAINER' || el.querySelector('mjx-container'))) out.defile.push(nom(el) + ' (' + (el.scrollWidth - el.clientWidth) + ' px de plus)');
        });
        p.querySelectorAll('img').forEach(i => { if (i.complete && !i.naturalWidth && i.offsetParent) out.images.push(i.getAttribute('src')); });
        p.querySelectorAll('figure svg, .schema svg').forEach(s => { if (s.offsetParent && s.getBoundingClientRect().height < 8) out.schemas.push(nom(s) + ' : hauteur nulle'); });
        p.querySelectorAll('figure[data-interactif]').forEach(f => { if (f.__echec) out.schemas.push('schéma interactif « ' + f.getAttribute('data-interactif') + ' » en échec'); });
        const uniq = a => Array.from(new Set(a));
        Object.keys(out).forEach(k => { if (Array.isArray(out[k])) out[k] = uniq(out[k]).slice(0, 25); });
        const r = p.getBoundingClientRect();
        out.haut = r.top + scrollY; out.bas = r.bottom + scrollY; out.gauche = Math.max(0, r.left - 8); out.large = Math.min(document.documentElement.clientWidth, r.width + 16);
        return out;
      }, [prep.racine, TEL]);
      r.tex.forEach(x => problemes.push(onglet + ' : TeX en clair · ' + x));
      r.merror.forEach(x => problemes.push(onglet + ' : erreur MathJax · ' + x));
      r.deborde.forEach(x => problemes.push(onglet + ' : sort de la colonne · ' + x));
      r.images.forEach(x => problemes.push(onglet + ' : image cassée · ' + x));
      r.schemas.forEach(x => problemes.push(onglet + ' : ' + x));
      r.defile.forEach(x => (TEL ? infos : avertissements).push(onglet + ' : formule qui défile dans son cadre · ' + x));
      // 3) captures par tranches
      let nCap = 0;
      if (CAPTURES) {
        const vue = page.viewportSize();
        for (let y = Math.floor(r.haut), k = 1; y < r.bas && k <= 60; y += TRANCHE, k++) {
          const h = Math.min(TRANCHE, Math.ceil(r.bas - y));
          if (h < 20) break;
          await page.screenshot({ path: path.join(SORTIE, onglet + '-' + String(k).padStart(2, '0') + '.png'), fullPage: true,
            clip: { x: TEL ? 0 : r.gauche, y, width: TEL ? vue.width : r.large, height: h } });
          nCap = k;
        }
        if (r.bas - r.haut > TRANCHE * 60) avertissements.push(onglet + ' : panneau très long, captures limitées à 60');
      }
      console.log('  ' + onglet.padEnd(7) + ' ' + String(r.formules).padStart(4) + ' formules' + (prep.n != null ? ' · ' + prep.n + ' cartes' : '') + (CAPTURES ? ' · ' + nCap + ' capture(s)' : ''));
      if (onglet === 'cartes') await page.evaluate(() => document.querySelectorAll('.apercu-cartes').forEach(l => l.remove()));
    }
    journal.erreurs.forEach(e => problemes.push('[' + e.lieu + '] ' + e.type + ' : ' + e.texte));
    journal.echecs.forEach(e => problemes.push('[' + e.lieu + '] requête en échec : ' + e.url + ' (' + e.erreur + ')'));
    journal.http.forEach(e => problemes.push('[' + e.lieu + '] HTTP ' + e.statut + ' : ' + e.url));
    journal.externes.forEach(e => problemes.push('[' + e.lieu + '] requête externe : ' + e.url));
  } catch (e) {
    problemes.push('arrêt : ' + String(e.message).split('\n')[0]);
  } finally {
    await navigateur.close().catch(() => {});
    await serveur.fermer();
  }
  const rapport = { id, appareil: TEL ? 'telephone' : 'ordinateur', theme: SOMBRE ? 'sombre' : 'clair', problemes, avertissements, infos };
  fs.writeFileSync(path.join(SORTIE, 'rapport.json'), JSON.stringify(rapport, null, 2));
  avertissements.forEach(x => console.log('  ! ' + x));
  infos.forEach(x => console.log('  · ' + x));
  problemes.forEach(x => console.log('  ✗ ' + x));
  console.log((problemes.length ? '✗ ' + problemes.length + ' problème(s)' : '✓ aucun problème') + (avertissements.length ? ', ' + avertissements.length + ' avertissement(s)' : '') + ' · captures : ' + SORTIE);
  code = problemes.length ? 1 : 0;
  process.exit(code);
})();
