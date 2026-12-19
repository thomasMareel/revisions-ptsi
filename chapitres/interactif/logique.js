/* ===== Logique, ensembles, applications (logique, préfixe log) =====
   dépend : trace-maths
   Schémas interactifs du cours :
   - « log-images » (§10) : image directe f(A) d'un intervalle A et image réciproque f⁻¹(B) d'un
     intervalle B, pour x ↦ x², x ↦ x³ − 3x et x ↦ eˣ (bornes réglables) ; f(A) n'est pas l'intervalle des
     images des bornes dès qu'un extremum est atteint dans A, f⁻¹(B) peut avoir plusieurs morceaux, et
     f(f⁻¹(B)) = B ∩ f(ℝ) ;
   - « log-sagittal » (§11) : diagramme sagittal d'une application de E = {a, b, c} dans F (2, 3 ou
     4 éléments) dont on choisit les images ; injective, surjective, bijective, et ce qu'en dit le cardinal.
   Pas de simulateur. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb;
  /* nombre affiché : entier si la valeur l'est (à 0,005 près), sinon deux décimales */
  const fm = v => Math.abs(v - Math.round(v)) < 5e-3 ? nb(Math.round(v), 0) : nb(v, 2);
  /* intervalle à la française (« ; » entre les bornes, décimales à virgule) */
  function itv(lo, hi, ouvG, ouvD){
    if(lo === hi) return '{' + fm(lo) + '}';
    const g = (lo === -Infinity || ouvG) ? ']' : '[', d = (hi === Infinity || ouvD) ? '[' : ']';
    return g + (lo === -Infinity ? '−∞' : fm(lo)) + ' ; ' + (hi === Infinity ? '+∞' : fm(hi)) + d;
  }
  /* lignes de texte coupées à la largeur l (largeur d'un caractère estimée, 13 px) */
  function lignes(f, x, y, morceaux, l, cls, pas){
    const lc = 7.1, out = [];
    let cour = '';
    morceaux.forEach(m => {
      if(cour && (cour + m).length * lc > l){ out.push(cour.replace(/\s+$/, '')); cour = m.replace(/^\s+/, ''); }
      else cour += m;
    });
    if(cour) out.push(cour);
    out.forEach((t, i) => f.texte(f.svg, x, y + i * (pas || 19), t, { class: cls || '' }));
    return y + out.length * (pas || 19);
  }

  /* ---------- §10 : image directe, image réciproque ---------- */
  const cube = x => x * x * x - 3 * x;
  /* antécédents de [c, d] par une fonction strictement monotone sur chacun de ses morceaux :
     morceaux { lo, hi, croit, vlo, vhi } (valeurs, éventuellement limites infinies, aux extrémités) */
  function antecedents(g, morceaux, c, d){
    const out = [];
    morceaux.forEach(p => {
      const inv = t => {        // dichotomie sur le morceau (bornes infinies ramenées à ±20 : |g| y dépasse 7 000)
        let u = Math.max(p.lo, -20), v = Math.min(p.hi, 20);
        for(let k = 0; k < 80; k++){ const m = (u + v) / 2; if((g(m) < t) === p.croit) u = m; else v = m; }
        return (u + v) / 2;
      };
      let L, R;
      if(p.croit){
        if(d < p.vlo || c > p.vhi) return;
        L = c <= p.vlo ? p.lo : inv(c); R = d >= p.vhi ? p.hi : inv(d);
      } else {
        if(d < p.vhi || c > p.vlo) return;
        L = d >= p.vlo ? p.lo : inv(d); R = c <= p.vhi ? p.hi : inv(c);
      }
      const der = out[out.length - 1];
      if(der && Math.abs(der.hi - L) < 1e-9) der.hi = R; else out.push({ lo: L, hi: R });
    });
    return out;
  }
  const FONCS = {
    carre: {
      g: x => x * x, nom: 'x ↦ x²', crit: [0],
      ant: (c, d) => d < 0 ? [] : c <= 0 ? [{ lo: -Math.sqrt(d), hi: Math.sqrt(d) }] : [{ lo: -Math.sqrt(d), hi: -Math.sqrt(c) }, { lo: Math.sqrt(c), hi: Math.sqrt(d) }],
      inter: (c, d) => d < 0 ? '∅' : itv(Math.max(c, 0), d), image: '[0 ; +∞['
    },
    cube: {
      g: cube, nom: 'x ↦ x³ − 3x', crit: [-1, 1],
      ant: (c, d) => antecedents(cube, [
        { lo: -Infinity, hi: -1, croit: true, vlo: -Infinity, vhi: 2 },
        { lo: -1, hi: 1, croit: false, vlo: 2, vhi: -2 },
        { lo: 1, hi: Infinity, croit: true, vlo: -2, vhi: Infinity }], c, d),
      inter: (c, d) => itv(c, d), image: 'ℝ'
    },
    exp: {
      g: Math.exp, nom: 'x ↦ eˣ', crit: [],
      ant: (c, d) => d <= 0 ? [] : c <= 0 ? [{ lo: -Infinity, hi: Math.log(d) }] : [{ lo: Math.log(c), hi: Math.log(d) }],
      inter: (c, d) => d <= 0 ? '∅' : c <= 0 ? itv(0, d, true) : itv(c, d), image: ']0 ; +∞['
    }
  };
  const FEN = { xmin: -2.6, xmax: 2.6, ymin: -3.4, ymax: 5.6, gx: [-2, -1, 1, 2], gy: [-2, 2, 4], nomX: 'x', nomY: 'y' };

  I.figure('log-images', {
    titre: 'Image directe d\'un intervalle A et image réciproque d\'un intervalle B par une fonction réelle',
    vue: [560, 360], vueEtroite: [360, 712],
    reglages: [
      { id: 'fn', lib: 'Fonction f', type: 'choix', options: [['carre', 'x ↦ x²'], ['cube', 'x ↦ x³ − 3x'], ['exp', 'x ↦ eˣ']], val: 'carre' },
      { id: 'a', lib: 'Borne gauche de A', min: -2.5, max: 2.5, pas: 0.1, val: -1, fmt: v => nb(v, 1) },
      { id: 'b', lib: 'Borne droite de A', min: -2.5, max: 2.5, pas: 0.1, val: 2, fmt: v => nb(v, 1) },
      { id: 'c', lib: 'Borne basse de B', min: -3, max: 5, pas: 0.1, val: 1, fmt: v => nb(v, 1) },
      { id: 'd', lib: 'Borne haute de B', min: -3, max: 5, pas: 0.1, val: 4, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, F = FONCS[P.fn] || FONCS.carre, g = F.g;
      const a = Math.min(P.a, P.b), b = Math.max(P.a, P.b), c = Math.min(P.c, P.d), d = Math.max(P.c, P.d);
      const g1 = Nn ? { x: 30, y: 34, l: 306, h: 190 } : { x: 26, y: 34, l: 232, h: 196 };
      const g2 = Nn ? { x: 30, y: 384, l: 306, h: 190 } : { x: 306, y: 34, l: 232, h: 196 };
      const lt = Nn ? 330 : 250;

      /* image directe */
      const R1 = M.repere(f, g1, Object.assign({}, FEN));
      texte(f.svg, g1.x + g1.l / 2, g1.y - 16, 'Image directe f(A)', { class: 'lab-b', 'text-anchor': 'middle' });
      M.trace(f, R1, g, FEN.xmin, FEN.xmax, { cls: 'sk-ink', w: 1.6 });
      // extremums de g sur [a, b] : bornes et points critiques intérieurs (g est monotone entre eux)
      const cand = [a, b].concat(F.crit.filter(x => x > a && x < b));
      let xm = a, xM = a;
      cand.forEach(x => { if(g(x) < g(xm)) xm = x; if(g(x) > g(xM)) xM = x; });
      const m = g(xm), Mx = g(xM);
      [a, b].forEach(x => el('line', M.coupe(R1, { x1: R1.X(x), y1: R1.Y(0), x2: R1.X(x), y2: R1.Y(g(x)), class: 'sk-dash' })));
      [[xm, m], [xM, Mx]].forEach(([x, y]) => el('line', M.coupe(R1, { x1: R1.X(x), y1: R1.Y(y), x2: R1.X(0), y2: R1.Y(y), class: 'sk-dash' })));
      M.trace(f, R1, g, a, b, { cls: 'sk-accent', w: 3.2 });
      el('line', M.coupe(R1, { x1: R1.X(a), y1: R1.Y(0), x2: R1.X(b), y2: R1.Y(0), class: 'sk-accent', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      el('line', M.coupe(R1, { x1: R1.X(0), y1: R1.Y(m), x2: R1.X(0), y2: R1.Y(Mx), class: 'sk-green', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      [[xm, m], [xM, Mx]].forEach(([x, y]) => { if(y >= FEN.ymin && y <= FEN.ymax) M.point(f, R1, x, y, 'fl-green', 3.6); });
      let y1 = g1.y + g1.h + 28;
      y1 = lignes(f, g1.x - 10, y1, ['A = ' + itv(a, b)], lt, 'lab-b lab-accent');
      y1 = lignes(f, g1.x - 10, y1, ['f(A) = ' + itv(m, Mx)], lt, 'lab-b lab-green');
      const ga = g(a), gb = g(b), bornes = itv(Math.min(ga, gb), Math.max(ga, gb));
      const egal = Math.abs(m - Math.min(ga, gb)) < 1e-9 && Math.abs(Mx - Math.max(ga, gb)) < 1e-9;
      y1 = lignes(f, g1.x - 10, y1, ['images des bornes : ' + fm(ga) + ' et ' + fm(gb) + ' ; '].concat(egal
        ? ['ici f(A) = ' + bornes + ', ', 'intervalle qu\'elles délimitent']
        : ['f(A) ≠ ' + bornes + ' : un extremum ', 'est atteint à l\'intérieur de A']), lt, 'lab-muted');

      /* image réciproque */
      const R2 = M.repere(f, g2, Object.assign({}, FEN));
      texte(f.svg, g2.x + g2.l / 2, g2.y - 16, 'Image réciproque f⁻¹(B)', { class: 'lab-b', 'text-anchor': 'middle' });
      [c, d].forEach(v => el('line', M.coupe(R2, { x1: R2.X(FEN.xmin), y1: R2.Y(v), x2: R2.X(FEN.xmax), y2: R2.Y(v), class: 'sk-dash' })));
      M.trace(f, R2, g, FEN.xmin, FEN.xmax, { cls: 'sk-ink', w: 1.6 });
      const ant = F.ant(c, d);
      ant.forEach(iv => {
        const lo = Math.max(iv.lo, FEN.xmin), hi = Math.min(iv.hi, FEN.xmax);
        if(lo > hi) return;
        M.trace(f, R2, g, lo, hi, { cls: 'sk-accent2', w: 3.2 });
        [iv.lo, iv.hi].forEach(x => { if(isFinite(x) && x >= FEN.xmin && x <= FEN.xmax) el('line', M.coupe(R2, { x1: R2.X(x), y1: R2.Y(g(x)), x2: R2.X(x), y2: R2.Y(0), class: 'sk-dash' })); });
        el('line', M.coupe(R2, { x1: R2.X(lo), y1: R2.Y(0), x2: R2.X(hi), y2: R2.Y(0), class: 'sk-green', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      });
      el('line', M.coupe(R2, { x1: R2.X(0), y1: R2.Y(c), x2: R2.X(0), y2: R2.Y(d), class: 'sk-accent2', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      let y2 = g2.y + g2.h + 28;
      y2 = lignes(f, g2.x - 10, y2, ['B = ' + itv(c, d)], lt, 'lab-b lab-accent2');
      const mor = ant.length ? ant.map((iv, i) => (i ? ' ∪ ' : '') + itv(iv.lo, iv.hi)) : ['∅'];
      mor[0] = 'f⁻¹(B) = ' + mor[0];
      y2 = lignes(f, g2.x - 10, y2, mor, lt, 'lab-b lab-green');
      y2 = lignes(f, g2.x - 10, y2, ['f(ℝ) = ' + F.image + ' ; ', 'f(f⁻¹(B)) = B ∩ f(ℝ) = ' + F.inter(c, d)], lt, 'lab-muted');
      return {};
    }
  });

  /* ---------- §11 : injection, surjection, bijection sur un diagramme sagittal ---------- */
  const NOMS_E = ['a', 'b', 'c'], IMG = ['ia', 'ib', 'ic'];
  I.figure('log-sagittal', {
    titre: 'Diagramme sagittal d\'une application de E = {a, b, c} dans F : injective, surjective, bijective',
    vue: [560, 270], vueEtroite: [360, 480],
    reglages: [
      { id: 'nF', lib: 'Nombre d\'éléments de F', type: 'choix', options: [[2, '2'], [3, '3'], [4, '4']], val: 3 },
      { id: 'ia', lib: 'Image de a', type: 'choix', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], val: 1 },
      { id: 'ib', lib: 'Image de b', type: 'choix', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], val: 2 },
      { id: 'ic', lib: 'Image de c', type: 'choix', options: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], val: 2 }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = +P.nF;
      // une image hors de F est ramenée au dernier élément de F ; boutons des éléments absents masqués
      IMG.forEach(id => {
        if(+P[id] > n) P[id] = n;
        const r = f.reglage && f.reglage[id];
        if(r && r.el) r.el.querySelectorAll('button').forEach(bt => {
          const v = +bt.dataset.val;
          bt.style.display = v > n ? 'none' : '';
          bt.setAttribute('aria-pressed', v === +P[id] ? 'true' : 'false');
        });
      });
      const img = IMG.map(id => +P[id]), nbAnt = [];
      for(let k = 1; k <= n; k++) nbAnt[k] = img.filter(v => v === k).length;
      const cy = Nn ? 128 : 130, xE = Nn ? 90 : 70, xF = Nn ? 270 : 240, ry = 98;
      [xE, xF].forEach((cx, i) => {
        el('ellipse', { cx, cy, rx: 38, ry, class: 'fl-soft' });
        el('ellipse', { cx, cy, rx: 38, ry, class: 'sk-axis' });
        texte(f.svg, cx, cy + ry + 20, i ? 'F' : 'E', { class: 'lab-it lab-b', 'text-anchor': 'middle' });
      });
      texte(f.svg, (xE + xF) / 2, 16, 'f', { class: 'lab-it lab-b', 'text-anchor': 'middle' });
      const yE = k => cy - 60 + 60 * k, yF = k => n === 1 ? cy : cy - 72 + 144 * (k - 1) / (n - 1);
      img.forEach((v, k) => {
        const dbl = nbAnt[v] >= 2;
        M.fleche(f, xE + 6, yE(k), xF - 7, yF(v), dbl ? 'accent2' : 'ink', 1.6);
      });
      NOMS_E.forEach((s, k) => {
        el('circle', { cx: xE, cy: yE(k), r: 3.4, class: 'fl-ink' });
        texte(f.svg, xE - 10, yE(k) + 5, s, { class: 'lab-it', 'text-anchor': 'end' });
      });
      for(let k = 1; k <= n; k++){
        const z = nbAnt[k], cls = z === 0 ? 'accent' : z >= 2 ? 'accent2' : '';
        el('circle', { cx: xF, cy: yF(k), r: z === 0 ? 4.6 : 3.4, class: cls ? 'fl-' + cls : 'fl-ink' });
        texte(f.svg, xF + 10, yF(k) + 5, String(k), { class: cls ? 'lab-b lab-' + cls : '' });
      }
      // verdicts
      const tx = Nn ? 14 : 320, l = Nn ? 332 : 236;
      let y = Nn ? 278 : 30;
      const sans = [], doubles = [];
      for(let k = 1; k <= n; k++){ if(nbAnt[k] === 0) sans.push(k); if(nbAnt[k] >= 2) doubles.push(k); }
      const inj = !doubles.length, surj = !sans.length;
      y = lignes(f, tx, y, ['f(a) = ' + img[0] + ', ', 'f(b) = ' + img[1] + ', ', 'f(c) = ' + img[2]], l, 'lab-b');
      y = lignes(f, tx, y, ['f(E) = {' + [...new Set(img)].sort().join(', ') + '}'], l, '');
      y += 6;
      y = lignes(f, tx, y, inj ? ['Injective : oui, ', 'aucun point de F ', 'ne reçoit deux flèches.']
        : ['Injective : non, ', doubles.join(' et ') + (doubles.length > 1 ? ' ont' : ' a') + ' plusieurs ', 'antécédents.'], l, inj ? 'lab-green' : 'lab-accent2');
      y = lignes(f, tx, y, surj ? ['Surjective : oui, ', 'f(E) = F.']
        : ['Surjective : non, ', sans.join(' et ') + (sans.length > 1 ? ' n\'ont' : ' n\'a') + ' aucun ', 'antécédent.'], l, surj ? 'lab-green' : 'lab-accent');
      if(inj && surj){
        const rec = []; for(let k = 1; k <= n; k++) rec.push('f⁻¹(' + k + ') = ' + NOMS_E[img.indexOf(k)] + (k < n ? ', ' : ''));
        y = lignes(f, tx, y, ['Bijective : oui, '].concat(rec), l, 'lab-b lab-green');
      } else y = lignes(f, tx, y, ['Bijective : non.'], l, 'lab-b');
      y += 6;
      const rq = n < 3 ? ['|E| = 3 > |F| = ' + n + ' : ', 'aucune application de E ', 'dans F n\'est injective.']
        : n > 3 ? ['|E| = 3 < |F| = ' + n + ' : ', 'aucune application de E ', 'dans F n\'est surjective.']
        : ['|E| = |F| = 3 : injective ⟺ ', 'surjective ⟺ bijective.'];
      lignes(f, tx, y, rq, l, 'lab-muted');
      return {};
    }
  });
})();
