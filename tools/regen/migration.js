// Rejoue flashLoadState (extrait d'index.html) : un état stocké avec le paquet de l'ancien index
// est rechargé avec le paquet du nouvel index ; dit si une progression est perdue ou mal appariée.
// usage : node tools/regen/migration.js <ancien index.html> <nouvel index.html> <prefix>...
//   (ancien index : git show <base>:index.html > /chemin/ancien.html)
const fs = require('fs');
const vieux = fs.readFileSync(process.argv[2], 'utf8'), html = fs.readFileSync(process.argv[3], 'utf8');
const a = html.indexOf('function flashBlankState'), b = html.indexOf('function flashSaveState');
const store = {};
const Store = { getJSON: k => (k in store ? JSON.parse(store[k]) : null), setJSON: (k, v) => { store[k] = JSON.stringify(v); }, get: k => store[k] ?? null, set: (k, v) => { store[k] = String(v); } };
const f = new Function('Store', html.slice(a, b) + '\nreturn { flashCardIds, flashLoadState };')(Store);
const paquet = (src, p) => { const i0 = src.indexOf('const ' + p + 'Cards = ['), i1 = src.indexOf('];', i0) + 2; return new Function(src.slice(i0, i1) + '\nreturn ' + p + 'Cards;')(); };
let erreur = false;
for (const p of process.argv.slice(4)) {
  const avant = paquet(vieux, p), apres = paquet(html, p);
  store['flash:' + p] = JSON.stringify(avant.map((c, i) => ({ h: i + 1, o: 0, e: 0, last: 1, box: 1, due: 0 })));
  store['flashids:' + p] = JSON.stringify(f.flashCardIds(avant));
  const r = f.flashLoadState(p, apres);
  const recus = new Set(r.state.map(s => s && s.h).filter(Boolean));
  const perdus = avant.map((c, i) => i + 1).filter(h => !recus.has(h));
  const douteux = [];
  apres.forEach((c, i) => { const s = r.state[i]; if (s && s.h) { const o = avant[s.h - 1]; if (o.q !== c.q && o.a !== c.a) douteux.push((i + 1) + '←' + s.h); } });
  if (perdus.length) erreur = true;
  console.log(p + ' : ' + avant.length + ' → ' + apres.length + ' ; états conservés ' + (avant.length - perdus.length) + '/' + avant.length + (perdus.length ? ' ; PERDUS : ' + perdus.join(',') : '') + (douteux.length ? ' ; question et réponse retouchées : ' + douteux.join(' ') : ''));
}
process.exit(erreur ? 1 : 0);
