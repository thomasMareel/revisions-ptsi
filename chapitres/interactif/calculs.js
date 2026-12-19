/* ===== Calculs algébriques et arithmétique, 1ʳᵉ année (calculs, préfixe calc) =====
   dépend : trace-maths
   Schémas interactifs du cours : §4, somme double sur un tableau de cases (carré, triangle large ou
   strict ; sommation par lignes ou par colonnes ; sommes intérieures, total, nombre de couples) ; §9,
   algorithme d'Euclide pas à pas, vu comme le pavage d'un rectangle a × b par les plus grands carrés
   possibles (divisions successives, invariant pgcd, PGCD et PPCM). Pas de simulateur.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const nb = I.nb;
  const ent = v => nb(v, 0);
  const somme = l => l.reduce((s, v) => s + v, 0);
  // somme écrite en clair : « 4 + 5 + 6 », abrégée au-delà de six termes
  const ecrire = l => l.length === 0 ? '0' : l.length <= 6 ? l.map(ent).join(' + ') : l.slice(0, 3).map(ent).join(' + ') + ' + … + ' + ent(l[l.length - 1]);

  /* ---------- §4 : somme double sur un tableau de cases ---------- */
  const TERMES = {
    un: { nom: '1', f: () => 1 },
    som: { nom: 'i + j', f: (i, j) => i + j },
    prod: { nom: 'i × j', f: (i, j) => i * j },
    min: { nom: 'min(i, j)', f: (i, j) => Math.min(i, j) }
  };
  const DOMS = {
    carre: { dans: () => true, nom: n => '1 ≤ i ≤ ' + n + ' et 1 ≤ j ≤ ' + n, nb: n => n * n, f: n => n + ' × ' + n },
    tri: { dans: (i, j) => i <= j, nom: n => '1 ≤ i ≤ j ≤ ' + n, nb: n => n * (n + 1) / 2, f: n => n + ' × ' + (n + 1) + ' / 2' },
    strict: { dans: (i, j) => i < j, nom: n => '1 ≤ i < j ≤ ' + n, nb: n => n * (n - 1) / 2, f: n => n + ' × ' + (n - 1) + ' / 2' }
  };
  // règle de la somme intérieure, en lettres : ligne j fixée (i varie) ou colonne i fixée (j varie)
  const REGLE = {
    lig: { carre: n => 'i va de 1 à ' + n, tri: () => 'i va de 1 à j', strict: () => 'i va de 1 à j − 1' },
    col: { carre: n => 'j va de 1 à ' + n, tri: n => 'j va de i à ' + n, strict: n => 'j va de i + 1 à ' + n }
  };
  I.figure('calc-double', {
    titre: 'Somme double sur un tableau de cases : par lignes ou par colonnes, le total est le même',
    vue: [600, 330], vueEtroite: [360, 600],
    reglages: [
      { id: 'n', lib: 'Taille n', min: 2, max: 7, pas: 1, val: 5, fmt: ent },
      { id: 'k', lib: 'Ligne ou colonne mise en évidence', min: 1, max: 7, pas: 1, val: 4, fmt: ent },
      { id: 'terme', type: 'choix', lib: 'Terme a(i, j)', options: [['un', '1'], ['som', 'i + j'], ['prod', 'i × j'], ['min', 'min(i, j)']], val: 'som' },
      { id: 'dom', type: 'choix', lib: 'Ensemble des couples (i, j)', options: [['carre', 'carré'], ['tri', 'i ≤ j'], ['strict', 'i < j']], val: 'tri' },
      { id: 'ordre', type: 'choix', lib: 'Ordre de sommation', options: [['lig', 'par lignes (j fixé)'], ['col', 'par colonnes (i fixé)']], val: 'lig' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n, k = Math.min(P.k, n);
      const T = TERMES[P.terme], D = DOMS[P.dom], lig = P.ordre === 'lig', coul = lig ? 'green' : 'accent2';
      const c = Math.min(40, 240 / n);
      const gx = Nn ? 50 : 48, gy = Nn ? 280 : 282;            // coin bas gauche de la case (1, 1)
      const X = i => gx + (i - 1) * c, Y = j => gy - j * c;     // coin haut gauche de la case (i, j)
      const lignes = [], colonnes = [];
      for(let t = 1; t <= n; t++){ lignes[t] = []; colonnes[t] = []; }
      for(let j = 1; j <= n; j++) for(let i = 1; i <= n; i++) if(D.dans(i, j)){ const v = T.f(i, j); lignes[j].push(v); colonnes[i].push(v); }
      const sL = lignes.slice(1).map(somme), sC = colonnes.slice(1).map(somme), total = somme(sL);
      // cases du tableau : couples retenus teintés, ligne (ou colonne) mise en évidence dans sa couleur
      for(let j = 1; j <= n; j++) for(let i = 1; i <= n; i++){
        const x = X(i), y = Y(j), dans = D.dans(i, j), mis = dans && (lig ? j === k : i === k);
        if(dans) el('rect', { x, y, width: c, height: c, class: mis ? 'fl-' + coul + '-soft' : 'fl-accent-soft' });
        el('rect', { x, y, width: c, height: c, class: dans ? 'sk-axis' : 'sk-grid' });
        if(dans) texte(f.svg, x + c / 2, y + c / 2 + 4.5, ent(T.f(i, j)), { 'text-anchor': 'middle', class: mis ? 'lab-b lab-' + coul : null });
      }
      const [a, b] = lig ? (P.dom === 'carre' ? [1, n] : P.dom === 'tri' ? [1, k] : [1, k - 1]) : (P.dom === 'carre' ? [1, n] : P.dom === 'tri' ? [k, n] : [k + 1, n]);
      if(a <= b){
        if(lig) el('rect', { x: X(a), y: Y(k), width: (b - a + 1) * c, height: c, class: 'sk-' + coul, 'stroke-width': 2.2 });
        else el('rect', { x: X(k), y: Y(b), width: c, height: (b - a + 1) * c, class: 'sk-' + coul, 'stroke-width': 2.2 });
      }
      // graduations et noms des indices
      for(let t = 1; t <= n; t++){
        texte(f.svg, X(t) + c / 2, gy + 17, ent(t), { 'text-anchor': 'middle', class: 'lab-muted' });
        texte(f.svg, gx - 8, Y(t) + c / 2 + 4, ent(t), { 'text-anchor': 'end', class: 'lab-muted' });
      }
      texte(f.svg, gx + n * c + 8, gy + 17, 'i', { class: 'lab-it' });
      texte(f.svg, gx - 8, Y(n) - 8, 'j', { 'text-anchor': 'end', class: 'lab-it' });
      // sommes intérieures : à droite de chaque ligne, ou sous chaque colonne
      if(lig){
        texte(f.svg, gx + n * c + 10, Y(n) - 8, 'somme', { class: 'lab-muted' });
        for(let j = 1; j <= n; j++) texte(f.svg, gx + n * c + 10, Y(j) + c / 2 + 4.5, ent(sL[j - 1]), { class: j === k ? 'lab-b lab-green' : null });
      } else {
        texte(f.svg, gx - 8, gy + 38, 'somme', { 'text-anchor': 'end', class: 'lab-muted' });
        for(let i = 1; i <= n; i++) texte(f.svg, X(i) + c / 2, gy + 38, ent(sC[i - 1]), { 'text-anchor': 'middle', class: i === k ? 'lab-b lab-accent2' : null });
      }
      // lecture
      const tx = Nn ? 14 : 348, dy = 21;
      let ty = Nn ? 352 : 44;
      const ligne = (t, cl) => { texte(f.svg, tx, ty, t, cl ? { class: cl } : {}); ty += dy; };
      ligne('Couples : ' + D.nom(n), 'lab-b');
      ligne('Terme : a(i, j) = ' + T.nom);
      ligne((lig ? 'Ligne j fixée : ' : 'Colonne i fixée : ') + REGLE[P.ordre][P.dom](n));
      const vals = lig ? lignes[k] : colonnes[k];
      ligne((lig ? 'j = ' : 'i = ') + k + ' : ' + (vals.length ? ecrire(vals) + ' = ' + ent(somme(vals)) : 'aucun terme, somme vide = 0'), 'lab-b lab-' + coul);
      ty += 6;
      ligne((lig ? 'Sommes des lignes j = 1, …, ' : 'Sommes des colonnes i = 1, …, ') + n + ' :');
      ligne(ecrire(lig ? sL : sC) + ' = ' + ent(total));
      ligne('Total : ' + ent(total), 'lab-b');
      ligne(lig ? 'Par colonnes, même total :' : 'Par lignes, même total :', 'lab-muted');
      ligne(ecrire(lig ? sC : sL) + ' = ' + ent(total), 'lab-muted');
      ty += 6;
      ligne('Nombre de couples : ' + D.f(n) + ' = ' + ent(D.nb(n)), 'lab-muted');
      return { valeurs: { k: ent(k) } };
    }
  });

  /* ---------- §9 : algorithme d'Euclide, pavage par des carrés ---------- */
  // divisions successives [dividende, quotient, diviseur, reste] pour a ≥ b ≥ 1
  function euclide(a, b){
    const l = []; let x = a, y = b;
    while(y !== 0){ const q = Math.floor(x / y), r = x - q * y; l.push([x, q, y, r]); x = y; y = r; }
    return l;
  }
  const FIB = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
  const COUL = ['accent', 'green', 'amber', 'accent2'];
  I.figure('calc-euclide', {
    titre: 'Algorithme d\'Euclide pas à pas : le rectangle a × b pavé par les plus grands carrés possibles',
    vue: [600, 300], vueEtroite: [360, 600],
    reglages: [
      { id: 'a', lib: 'Entier a', min: 1, max: 120, pas: 1, val: 84, fmt: ent },
      { id: 'b', lib: 'Entier b', min: 1, max: 120, pas: 1, val: 30, fmt: ent },
      { id: 's', lib: 'Divisions effectuées', min: 1, max: 9, pas: 1, val: 9, fmt: ent }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const A = Math.max(P.a, P.b), B = Math.min(P.a, P.b), L = euclide(A, B), m = L.length, s = Math.min(P.s, m);
      const pg = L[m - 1][2];
      const z = Nn ? { x: 14, y: 26, l: 306, h: 206 } : { x: 16, y: 30, l: 306, h: 250 };
      // rectangle aussi grand que possible, centré verticalement dans sa zone
      const e = Math.min(z.l / A, z.h / B), x0 = z.x, y0 = z.y + (z.h - B * e) / 2;
      // pavage : à chaque division, q carrés de côté le diviseur, le long du grand côté du rectangle restant
      let x = 0, y = 0, w = A, h = B;
      for(let t = 0; t < s; t++){
        const q = L[t][1], r1 = L[t][2], cl = COUL[t % 4], large = w >= h;
        for(let u = 0; u < q; u++){
          const sx = large ? x + u * r1 : x, sy = large ? y : y + u * r1;
          const at = { x: x0 + sx * e, y: y0 + sy * e, width: r1 * e, height: r1 * e };
          el('rect', Object.assign({ class: 'fl-' + cl + '-soft' }, at));
          el('rect', Object.assign({ class: 'sk-ink', 'stroke-width': 1 }, at));
          if(r1 * e >= 24) texte(f.svg, at.x + at.width / 2, at.y + at.height / 2 + 4.5, ent(r1), { 'text-anchor': 'middle', class: 'lab-b' + (t === m - 1 ? ' lab-amber' : '') });
        }
        if(large){ x += q * r1; w -= q * r1; } else { y += q * r1; h -= q * r1; }
      }
      if(s < m && w > 0 && h > 0){
        el('rect', { x: x0 + x * e, y: y0 + y * e, width: w * e, height: h * e, class: 'sk-dash' });
        if(w * e >= 60 && h * e >= 22) texte(f.svg, x0 + (x + w / 2) * e, y0 + (y + h / 2) * e + 4.5, w + ' × ' + h, { 'text-anchor': 'middle', class: 'lab-muted' });
      }
      el('rect', { x: x0, y: y0, width: A * e, height: B * e, class: 'sk-ink' });
      texte(f.svg, x0 + A * e / 2, y0 - 9, ent(A), { 'text-anchor': 'middle', class: 'lab-muted' });
      texte(f.svg, x0 + A * e + 6, y0 + B * e / 2 + 4, ent(B), { class: 'lab-muted' });
      // lecture : les divisions effectuées, puis l'invariant ou la conclusion
      const tx = Nn ? 14 : 360, dy = Nn ? 20 : 17;
      let ty = Nn ? 272 : 36;
      const ligne = (t, cl) => { texte(f.svg, tx, ty, t, cl ? { class: cl } : {}); ty += dy; };
      ligne('a = ' + ent(P.a) + ', b = ' + ent(P.b), 'lab-b');
      if(P.a < P.b) ligne('on commence par diviser ' + ent(A) + ' par ' + ent(B), 'lab-muted');
      for(let t = 0; t < s; t++){
        const [r0, q, r1, r] = L[t];
        ligne(ent(r0) + ' = ' + ent(q) + ' × ' + ent(r1) + ' + ' + ent(r), t === s - 1 ? 'lab-b lab-' + COUL[t % 4] : null);
      }
      ty += 4;
      if(s === m){
        ligne('Dernier reste non nul : ' + ent(pg), 'lab-b lab-amber');
        ligne('pgcd(' + ent(P.a) + ', ' + ent(P.b) + ') = ' + ent(pg), 'lab-b');
        ligne('ppcm = ' + ent(P.a) + ' × ' + ent(P.b) + ' / ' + ent(pg) + ' = ' + ent(P.a * P.b / pg));
      } else {
        const [, , r1, r] = L[s - 1];
        ligne('Reste à paver : ' + ent(r1) + ' × ' + ent(r), 'lab-muted');
        ligne('Invariant : pgcd(' + ent(A) + ', ' + ent(B) + ')', 'lab-b');
        ligne('= pgcd(' + ent(r1) + ', ' + ent(r) + ')', 'lab-b');
      }
      const iB = FIB.indexOf(B), fib = m >= 3 && iB >= 0 && FIB[iB + 1] === A;
      ligne('Divisions : ' + m + (fib ? ' (pire cas, Fibonacci)' : ''), 'lab-muted');
      return { valeurs: { s: ent(s) } };
    }
  });
})();
