#!/usr/bin/env node
/* Fiches de révision en PDF : fiches/src/<id>.html → <sortie>/<id>.pdf
   La fiche est composée par Chromium (Playwright, comme les tests) avec les polices
   et MathJax du site (aucune requête externe), puis contrôlée : formules non composées,
   formules plus larges que leur bloc, texte qui déborde.
   Usage : node tools/fiches.js [id …] [--sortie=dossier] [--apercu]   (--apercu : PNG des pages)
   Sans id : toutes les fiches de fiches/src/. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const RACINE = path.resolve(__dirname, '..');
const SRC = path.join(RACINE, 'fiches', 'src');
const args = process.argv.slice(2);
const opt = k => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : null; };
const SORTIE = path.resolve(opt('sortie') || path.join(RACINE, 'fiches', 'pdf'));
const APERCU = args.includes('--apercu');
let ids = args.filter(a => !a.startsWith('--'));
if (!ids.length) ids = fs.readdirSync(SRC).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, '')).sort();

const MATIERES = { physique: 'Physique-chimie', maths: 'Mathématiques', si: "Sciences de l'ingénieur" };
const TYPES = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const cssChaine = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

function page(id){
  const src = fs.readFileSync(path.join(SRC, id + '.html'), 'utf8');
  const m = src.match(/<article\b([^>]*)>/);
  if (!m) throw new Error(id + ' : <article data-…> manquant');
  const at = {}; m[1].replace(/data-([a-z-]+)="([^"]*)"/g, (x, k, v) => { at[k] = v; });
  ['mat', 'titre', 'domaine'].forEach(k => { if (!at[k]) throw new Error(id + ' : data-' + k + ' manquant'); });
  const pied = 'Révisions PT · ' + at.titre;
  return `<!doctype html><html lang="fr" data-mat="${esc(at.mat)}"><head><meta charset="utf-8">
<title>Fiche · ${esc(at.titre)}</title>
<link rel="stylesheet" href="/vendor/fonts/polices.css">
<link rel="stylesheet" href="/fiches/fiche.css">
<style>
@page{ @bottom-left{ content:${cssChaine(pied)}; font:600 7.5pt/1 'Source Sans 3',sans-serif; color:#63656c; letter-spacing:.03em; vertical-align:top; padding-top:4mm; } }
@page :first{ @bottom-left{ content:${cssChaine('Révisions PT · fiche de révision · 2ᵉ année')}; } }
</style>
<script>
window.MathJax = {
  tex: { inlineMath: [['\\\\(', '\\\\)']], displayMath: [['$$', '$$']],
    macros: { oiint: '\\\\mathop{\\\\vcenter{\\\\mathchoice{\\\\LARGE ∯}{∯}{∯}{∯}}}\\\\nolimits' } },
  options: { renderActions: { addMenu: [] } },
  chtml: { scale: 1.0, minScale: 0.6, matchFontHeight: false, mtextInheritFont: false }
};
</script>
<script src="/vendor/mathjax/tex-mml-chtml.js"></script>
</head><body>
<header class="tete">
  <div class="kicker">${esc(MATIERES[at.mat] || at.mat)} · ${esc(at.domaine)}</div>
  <h1>${esc(at.titre)}</h1>
  ${at.resume ? '<p class="resume">' + at.resume + '</p>' : ''}
  <div class="marque"><b>PT</b>fiche de révision<br>2ᵉ année</div>
</header>
${src}
</body></html>`;
}

function serveur(){
  return new Promise(ok => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(req.url.split('?')[0]);
      const m = u.match(/^\/__fiche\/([a-z0-9-]+)\.html$/);
      if (m){ try { const h = page(m[1]); res.writeHead(200, { 'Content-Type': TYPES['.html'] }); res.end(h); } catch (e){ res.writeHead(500); res.end(String(e)); } return; }
      const f = path.join(RACINE, path.normalize(u));
      if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

(async () => {
  fs.mkdirSync(SORTIE, { recursive: true });
  const srv = await serveur(), port = srv.address().port;
  const nav = await chromium.launch();
  // largeur de la fenêtre = largeur utile d'une page A4 (210 − 2 × 13 mm) : les contrôles voient la mise en page imprimée
  const ctx = await nav.newContext({ serviceWorkers: 'block', viewport: { width: Math.round(184 / 25.4 * 96), height: 1000 } });
  let erreurs = 0;
  for (const id of ids){
    const p = await ctx.newPage();
    const ext = [];
    p.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:' + port)) ext.push(r.url()); });
    p.on('pageerror', e => { console.log('  ! ' + id + ' : ' + e.message); erreurs++; });
    await p.emulateMedia({ media: 'print' });
    await p.goto('http://127.0.0.1:' + port + '/__fiche/' + id + '.html', { waitUntil: 'load' });
    await p.evaluate(() => MathJax.startup.promise);
    await p.evaluate(() => document.fonts.ready);
    const pb = await p.evaluate(() => {
      const out = [];
      const nu = [...document.querySelectorAll('body *')].filter(e => !e.closest('mjx-container') && !['SCRIPT', 'STYLE'].includes(e.tagName))
        .flatMap(e => [...e.childNodes].filter(n => n.nodeType === 3 && /\\\(|\\\)|\$\$/.test(n.textContent)));
      nu.forEach(n => out.push('TeX non composé : « ' + n.textContent.trim().slice(0, 60) + ' »'));
      document.querySelectorAll('mjx-merror').forEach(e => out.push('erreur MathJax : ' + (e.getAttribute('data-mjx-error') || e.textContent).slice(0, 80)));
      document.querySelectorAll('mjx-container').forEach(m => {
        const b = m.parentElement.closest('.f, li, p, td, th, .piege, .retenir, .methode, .bloc, .essentiel');
        if (!b) return;
        const r = (m.querySelector('mjx-math') || m).getBoundingClientRect(), q = b.getBoundingClientRect();
        if (r.right > q.right + 1.5 || r.left < q.left - 1.5){
          const t = m.querySelector('mjx-assistive-mml'); out.push('formule trop large (' + Math.round(r.width) + ' > ' + Math.round(q.width) + ' px) : ' + (t ? t.textContent : '').slice(0, 70));
        }
      });
      return out;
    });
    pb.forEach(x => console.log('  ! ' + id + ' : ' + x));
    if (ext.length){ console.log('  ! ' + id + ' : requête externe ' + ext[0]); erreurs++; }
    erreurs += pb.length;
    const sortie = path.join(SORTIE, id + '.pdf');
    await p.pdf({ path: sortie, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    let pages = '?';
    try { pages = execFileSync('pdfinfo', [sortie]).toString().match(/Pages:\s+(\d+)/)[1]; } catch (e) {}
    console.log((pb.length ? '✗ ' : '✓ ') + id + ' → ' + path.relative(process.cwd(), sortie) + ' (' + pages + ' page' + (pages === '1' ? '' : 's') + ', ' + Math.round(fs.statSync(sortie).size / 1024) + ' Ko)');
    if (APERCU){ try { execFileSync('pdftoppm', ['-r', '110', '-png', sortie, path.join(SORTIE, id)]); } catch (e) { console.log('  (pdftoppm indisponible)'); } }
    await p.close();
  }
  await nav.close(); srv.close();
  process.exit(erreurs ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
