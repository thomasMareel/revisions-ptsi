#!/usr/bin/env node
/* Fiches de révision en PDF : fiches/src/<id>.html → <sortie>/<id>.pdf
   La fiche est composée par Chromium (Playwright, comme les tests) avec les polices
   et MathJax du site (aucune requête externe), puis contrôlée : formules non composées,
   formules plus larges que leur bloc, encadrés plus larges que leur colonne, requête externe.
   Usage :
     node tools/fiches.js [id …] [--sortie=dossier] [--apercu]   essai (--apercu : PNG des pages)
     node tools/fiches.js [id …] --site [--force]                fiches du site : fiches/pdf/<id>.pdf,
         aperçus fiches/apercus/<id>-<n>.webp et registre window.__FICHES d'index.html (entre
         « FICHES:début » et « FICHES:fin ») ; une fiche dont la source n'a pas changé est gardée
     node tools/fiches.js --verifier                             registre à jour ? (n'écrit rien)
   Sans id : toutes les fiches de fiches/src/. Aperçus : pdftoppm (poppler) et Python avec Pillow. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const { execFileSync } = require('child_process');

const RACINE = path.resolve(__dirname, '..');
const SRC = path.join(RACINE, 'fiches', 'src');
const args = process.argv.slice(2);
const opt = k => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : null; };
const SITE = args.includes('--site'), FORCE = args.includes('--force'), VERIFIER = args.includes('--verifier');
const SORTIE = SITE ? path.join(RACINE, 'fiches', 'pdf') : path.resolve(opt('sortie') || path.join(RACINE, 'fiches', 'essai'));
const APERCUS = path.join(RACINE, 'fiches', 'apercus');
const APERCU = args.includes('--apercu');
let ids = args.filter(a => !a.startsWith('--'));
const TOUTES = fs.readdirSync(SRC).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, '')).sort();
if (!ids.length) ids = TOUTES.slice();

/* Empreinte d'une fiche : source + feuille de style + version de ce gabarit (à augmenter si la page
   générée ci-dessous change). Même calcul dans tools/validate.py. */
const VERSION_GABARIT = 'fiches-4';
/* Encadrés tolérés plus larges que leur colonne (contrôle ajouté le 2026-12-19) : quelques pixels dans la
   gouttière, sans atteindre le filet ; toute correction (formule, espacement, taille) renvoie les
   « Pièges classiques » de ces fiches de 2ᵉ année, pleines, seuls sur une 3ᵉ page. id → noms d'encadrés. */
const ENCADRES_TOLERES = { energ2a: ['Torsion'], interf: ['Onde plane'] };
const lireLF = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');   // fins de ligne normalisées (Windows)
const empreinte = id => crypto.createHash('sha1').update(VERSION_GABARIT + '\n' + lireLF(path.join(RACINE, 'fiches', 'fiche.css')) + '\n' + lireLF(path.join(SRC, id + '.html'))).digest('hex').slice(0, 10);
const INDEX = path.join(RACINE, 'index.html');
const REG = /(\/\* FICHES:début[^\n]*\n)([\s\S]*?)(\s*\/\* FICHES:fin \*\/)/;
function lireRegistre(){
  const m = fs.readFileSync(INDEX, 'utf8').match(REG);
  if (!m) throw new Error('marqueurs FICHES:début / FICHES:fin absents d\'index.html');
  const j = m[2].match(/window\.__FICHES\s*=\s*(\{[\s\S]*\});/);
  return j ? JSON.parse(j[1]) : {};
}
function ecrireRegistre(reg){
  const ordre = Object.keys(reg).sort(), o = {};
  ordre.forEach(k => { o[k] = reg[k]; });
  const h = fs.readFileSync(INDEX, 'utf8');
  // une fiche par ligne (diffs lisibles)
  const corps = ordre.map(k => '    ' + JSON.stringify(k) + ': ' + JSON.stringify(o[k])).join(',\n');
  const n = h.replace(REG, (x, a, b, c) => a + '  window.__FICHES = {' + (ordre.length ? '\n' + corps + '\n  ' : '') + '};' + c);
  if (n !== h) fs.writeFileSync(INDEX, n);
}

if (VERIFIER){
  const reg = lireRegistre(), pb = [];
  TOUTES.forEach(id => {
    const e = reg[id];
    if (!e) pb.push(id + ' : absente du registre');
    else if (e.v !== empreinte(id)) pb.push(id + ' : source modifiée depuis la dernière génération');
    if (!fs.existsSync(path.join(RACINE, 'fiches', 'pdf', id + '.pdf'))) pb.push(id + ' : PDF manquant');
    for (let k = 1; e && k <= e.p; k++) if (!fs.existsSync(path.join(APERCUS, id + '-' + k + '.webp'))) pb.push(id + ' : aperçu ' + k + ' manquant');
  });
  Object.keys(reg).forEach(id => { if (!TOUTES.includes(id)) pb.push(id + ' : dans le registre sans source'); });
  pb.forEach(x => console.log('  ! ' + x));
  console.log(pb.length ? '✗ fiches : régénérer avec node tools/fiches.js --site' : '✓ fiches à jour (' + TOUTES.length + ')');
  process.exit(pb.length ? 1 : 0);
}
const { chromium } = require('playwright');

const MATIERES = { physique: 'Physique-chimie', maths: 'Mathématiques', si: "Sciences de l'ingénieur", info: 'Informatique' };
const TYPES = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const cssChaine = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

function page(id){
  const src = fs.readFileSync(path.join(SRC, id + '.html'), 'utf8');
  const m = src.match(/<article\b([^>]*)>/);
  if (!m) throw new Error(id + ' : <article data-…> manquant');
  const at = {}; m[1].replace(/data-([a-z-]+)="([^"]*)"/g, (x, k, v) => { at[k] = v; });
  ['mat', 'titre', 'domaine'].forEach(k => { if (!at[k]) throw new Error(id + ' : data-' + k + ' manquant'); });
  // année : data-annee="1" (PTSI) ; absent = 2ᵉ année (PT), sortie inchangée pour les fiches existantes
  const an1 = at.annee === '1';
  if (at.annee && !an1) throw new Error(id + ' : data-annee="' + at.annee + '" (seule valeur admise : 1)');
  const classe = an1 ? 'PTSI' : 'PT', annee = an1 ? '1ʳᵉ année' : '2ᵉ année';
  const pied = 'Révisions ' + classe + ' · ' + at.titre;
  return `<!doctype html><html lang="fr" data-mat="${esc(at.mat)}"><head><meta charset="utf-8">
<title>Fiche · ${esc(at.titre)}</title>
<link rel="stylesheet" href="/vendor/fonts/polices.css">
<link rel="stylesheet" href="/fiches/fiche.css">
<style>
@page{ @bottom-left{ content:${cssChaine(pied)}; font:600 7.5pt/1 'Source Sans 3',sans-serif; color:#63656c; letter-spacing:.03em; vertical-align:top; padding-top:4mm; } }
@page :first{ @bottom-left{ content:${cssChaine('Révisions ' + classe + ' · fiche de révision · ' + annee)}; } }
</style>
<script>
window.MathJax = {
  tex: { inlineMath: [['\\\\(', '\\\\)']], displayMath: [['$$', '$$']],
    macros: { oiint: '\\\\mathop{\\\\vcenter{\\\\mathchoice{\\\\LARGE ∯}{∯}{∯}{∯}}}\\\\nolimits' } },
  options: { renderActions: { addMenu: [] } },
  // caractère absent des fontes TeX (é d'un \\text{…}) : la police du texte, pas la serif du système
  chtml: { scale: 1.0, minScale: 0.6, matchFontHeight: false, mtextInheritFont: false, unknownFamily: "'Source Serif 4', serif" }
};
</script>
<script src="/vendor/mathjax/tex-mml-chtml.js"></script>
</head><body>
<header class="tete">
  <div class="marque"><b>${classe}</b><span>fiche de révision · ${annee}</span></div>
  <div class="kicker">${esc(MATIERES[at.mat] || at.mat)} · ${esc(at.domaine)}</div>
  <h1>${esc(at.titre)}</h1>
  ${at.resume ? '<p class="resume">' + at.resume + '</p>' : ''}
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
  const reg = SITE ? lireRegistre() : null;
  for (const id of ids){
    const v = empreinte(id);
    if (SITE && !FORCE && reg[id] && reg[id].v === v && fs.existsSync(path.join(SORTIE, id + '.pdf'))){ console.log('= ' + id + ' (à jour)'); continue; }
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
      // encadré plus large que sa colonne (un .duo ou un .trio s'élargit à la taille de son contenu)
      const corps = document.querySelector('.corps');
      if (corps){
        const c = corps.getBoundingClientRect(), cs = getComputedStyle(corps);
        const gap = parseFloat(cs.columnGap) || 0, n = parseInt(cs.columnCount, 10) || 1, w = (c.width - gap * (n - 1)) / n;
        corps.querySelectorAll('.f, .piege, .retenir, .methode, table, figure, .duo, .trio').forEach(e => {
          if (e.closest('.pleine, .pieges')) return;
          const r = e.getBoundingClientRect();
          if (!r.width) return;
          const i = Math.max(0, Math.min(n - 1, Math.floor((r.left - c.left + 1) / (w + gap)))), droite = c.left + i * (w + gap) + w;
          if (r.right > droite + 1.5){
            const nom = e.querySelector('.nom');
            out.push('encadré plus large que sa colonne (' + Math.round(r.right - droite) + ' px de trop) : ' + (nom ? nom.textContent : e.className || e.tagName).trim().slice(0, 60));
          }
        });
      }
      return out;
    });
    const tolere = x => /^encadré plus large/.test(x) && (ENCADRES_TOLERES[id] || []).some(n => x.includes(' : ' + n));
    pb.filter(tolere).forEach(x => console.log('  (toléré) ' + id + ' : ' + x));
    pb.splice(0, pb.length, ...pb.filter(x => !tolere(x)));
    pb.forEach(x => console.log('  ! ' + id + ' : ' + x));
    if (ext.length){ console.log('  ! ' + id + ' : requête externe ' + ext[0]); erreurs++; }
    erreurs += pb.length;
    const sortie = path.join(SORTIE, id + '.pdf');
    await p.pdf({ path: sortie, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    let pages = '?';
    try { pages = execFileSync('pdfinfo', [sortie]).toString().match(/Pages:\s+(\d+)/)[1]; } catch (e) {}
    console.log((pb.length ? '✗ ' : '✓ ') + id + ' → ' + path.relative(process.cwd(), sortie) + ' (' + pages + ' page' + (pages === '1' ? '' : 's') + ', ' + Math.round(fs.statSync(sortie).size / 1024) + ' Ko)');
    if (APERCU){ try { execFileSync('pdftoppm', ['-r', '110', '-png', sortie, path.join(SORTIE, id)]); } catch (e) { console.log('  (pdftoppm indisponible)'); } }
    if (SITE && !pb.length){
      // aperçus du site : une image WebP par page, 1 653 px de large (200 ppp : net sur un écran haute densité)
      fs.mkdirSync(APERCUS, { recursive: true });
      const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'fiche-'));
      execFileSync('pdftoppm', ['-r', '200', '-png', sortie, path.join(tmp, 'p')]);
      const pngs = fs.readdirSync(tmp).filter(f => f.endsWith('.png')).sort();
      execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfor a, b in zip(sys.argv[1::2], sys.argv[2::2]): Image.open(a).convert("RGB").save(b, "WEBP", quality=70, method=6)',
        ...pngs.flatMap((f, i) => [path.join(tmp, f), path.join(APERCUS, id + '-' + (i + 1) + '.webp')])]);
      fs.rmSync(tmp, { recursive: true, force: true });
      fs.readdirSync(APERCUS).filter(f => f.startsWith(id + '-') && +f.slice(id.length + 1, -5) > pngs.length).forEach(f => fs.unlinkSync(path.join(APERCUS, f)));
      reg[id] = { p: +pages, ko: Math.round(fs.statSync(sortie).size / 1024), v };
    }
    await p.close();
  }
  if (SITE){
    Object.keys(reg).forEach(id => { if (!TOUTES.includes(id)) delete reg[id]; });
    ecrireRegistre(reg);
  }
  await nav.close(); srv.close();
  process.exit(erreurs ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
