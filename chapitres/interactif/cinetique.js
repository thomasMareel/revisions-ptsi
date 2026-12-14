/* ===== Cinétique chimique, 1ʳᵉ année (cinetique, préfixe cin) =====
   Schémas interactifs du cours (§7 : lois intégrées des ordres 0, 1, 2 depuis la même vitesse initiale,
   temps de demi-réaction ; §11 : loi d'Arrhenius, facteur multiplicatif de k entre deux températures) et
   simulateur « Cinétique » : concentration en fonction du temps pour un ordre choisi (et pour [A]₀ doublée),
   méthode intégrale sur des mesures bruitées (régressions pondérées, écarts normalisés : quels ordres restent
   compatibles selon le bruit et la durée du suivi ?), dégénérescence de l'ordre, influence de la température.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, R = 8.314, LN2 = Math.LN2;
  const moins = t => String(t).replace(/-/g, '−');
  // [A](t) pour l'ordre n (0, 1, 2), concentration initiale a, constante k
  const conc = (n, a, k, t) => n === 0 ? Math.max(0, a - k * t) : n === 1 ? a * Math.exp(-k * t) : a / (1 + a * k * t);
  const demi = (n, a, k) => n === 0 ? a / (2 * k) : n === 1 ? LN2 / k : 1 / (a * k);

  /* ================= Schémas du cours ================= */

  /* §7 — trois ordres, même vitesse initiale v₀ ; temps en unités de τ = [A]₀/v₀ ; dates de division par 2, 4, 8 */
  I.figure('cin-ordres', {
    titre: 'Ordres 0, 1 et 2 : même vitesse initiale, demi-réactions de durées différentes',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'n', lib: 'Ordre mis en évidence', type: 'choix', options: [['0', 'ordre 0'], ['1', 'ordre 1'], ['2', 'ordre 2']], val: '1' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, sel = +P.n, tm = 4.5;
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = t => x0 + (x1 - x0) * t / tm, Y = c => y0 - (y0 - y1) * c;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4].forEach(t => texte(f.svg, X(t), y0 + 16, t + 'τ', { class: 'lab-muted', 'text-anchor': 'middle' })); [0.5, 1].forEach(c => texte(f.svg, x0 - 4, Y(c) + 4, nb(c, 1), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x0 + 6, y1 - 8, '[A]/[A]₀', { class: 'lab-muted' });
      const cls = ['sk-accent', 'sk-accent2', 'sk-green'], fl = ['fl-accent', 'fl-accent2', 'fl-green'];   // couleurs de la figure fixe : rouge, bleu, vert
      [0, 1, 2].forEach(n => { const q = []; for(let i = 0; i <= 300; i++){ const t = tm * i / 300; q.push([X(t), Y(conc(n, 1, 1, t))]); } el('polyline', { points: I.pts(q), class: cls[n], 'stroke-width': n === sel ? 3 : 1.4, fill: 'none', opacity: n === sel ? 1 : 0.5 }); });
      // dates de division par 2, 4, 8 pour l'ordre choisi (v₀ = k[A]₀ⁿ = 1 en unités réduites, d'où k = 1)
      const dates = [0.5, 0.25, 0.125].map(c => sel === 0 ? 1 - c : sel === 1 ? Math.log(1 / c) : 1 / c - 1);
      dates.forEach((t, i) => { if(t <= tm){ const c = [0.5, 0.25, 0.125][i]; el('circle', { cx: X(t), cy: Y(c), r: 5, class: fl[sel] }); el('line', { x1: X(t), y1: Y(c), x2: X(t), y2: y0, class: cls[sel], 'stroke-width': 1, 'stroke-dasharray': '3 3' }); } });
      const durees = dates.map((t, i) => t - (i ? dates[i - 1] : 0));
      texte(f.svg, 12, 22, (N ? ['ordre 0 : demi-réactions de plus en plus courtes', 'ordre 1 : demi-réactions de durée constante', 'ordre 2 : demi-réactions de plus en plus longues'] : ['ordre 0 : chaque demi-réaction dure deux fois moins que la précédente', 'ordre 1 : demi-réactions de durée constante ln 2 τ', 'ordre 2 : chaque demi-réaction dure deux fois plus'])[sel], { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'durées : ' : 'durées des trois demi-réactions successives : ') + durees.map(d => nb(d, 3) + ' τ').join(' ; '), { class: 'lab-muted' });
      return {};
    }
  });

  /* §11 — k(T)/k(25 °C) = exp(−Ea/R (1/T − 1/T₀)), échelle logarithmique */
  I.figure('cin-arrhenius', {
    titre: 'Loi d\'Arrhenius : la constante de vitesse croît très vite avec la température',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'ea', lib: 'Énergie d\'activation Ea', min: 10, max: 150, pas: 5, val: 50, fmt: v => nb(v, 0) + ' kJ/mol' },
      { id: 't', lib: 'Température', min: -20, max: 100, pas: 1, val: 35, fmt: v => moins(nb(v, 0)) + ' °C' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ea = P.ea * 1000, T0 = 298.15, rap = t => Math.exp(-Ea / R * (1 / (t + 273.15) - 1 / T0));
      const la = -3, lb = 4, x0 = N ? 46 : 56, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = t => x0 + (x1 - x0) * (t + 20) / 120, Y = r => y0 - (y0 - y1) * (Math.log10(Math.max(1e-3, Math.min(1e4, r))) - la) / (lb - la);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [0, 25, 50, 75, 100].forEach(t => texte(f.svg, X(t), y0 + 16, t + ' °C', { class: 'lab-muted', 'text-anchor': 'middle' }));
      [0.01, 1, 100].forEach(r => texte(f.svg, x0 - 4, Y(r) + 4, nb(r, r < 1 ? 2 : 0), { class: 'lab-muted', 'text-anchor': 'end' }));
      el('line', { x1: x0, y1: Y(1), x2: x1, y2: Y(1), class: 'sk-dash' }); texte(f.svg, x0 + 6, y1 - 8, 'k / k(25 °C), échelle log', { class: 'lab-muted' });
      [50, 100].forEach(e => { if(e !== P.ea){ const q = []; for(let i = 0; i <= 200; i++){ const t = -20 + 120 * i / 200; q.push([X(t), Y(Math.exp(-e * 1000 / R * (1 / (t + 273.15) - 1 / T0)))]); } el('polyline', { points: I.pts(q), class: 'sk-grid', 'stroke-width': 1.4, fill: 'none' }); } });
      const q = []; for(let i = 0; i <= 200; i++){ const t = -20 + 120 * i / 200; q.push([X(t), Y(rap(t))]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      el('circle', { cx: X(P.t), cy: Y(rap(P.t)), r: 5.5, class: 'fl-accent' });
      const r10 = rap(35);
      texte(f.svg, 12, 22, (N ? moins(nb(P.t, 0)) + ' °C : k × ' : 'à ' + moins(nb(P.t, 0)) + ' °C, k est multiplié par ') + (rap(P.t) >= 1 ? nb(rap(P.t), rap(P.t) < 10 ? 2 : 0) : '1/' + nb(1 / rap(P.t), 1 / rap(P.t) < 10 ? 2 : 0)) + (N ? ' (réf. 25 °C)' : ' par rapport à 25 °C'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'de 25 à 35 °C : × ' + nb(r10, 2) + (N ? '' : ' ; courbes grises : Ea = 50 et 100 kJ/mol'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cin-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'ordre';
    const P = {};
    const CTRL = { ordre: ['n', 'a0', 'lk'], integrale: ['n', 'br', 'du'], degen: ['rB'], temp: ['ea', 'T'] };
    const TOUS = ['n', 'a0', 'lk', 'br', 'du', 'rB', 'ea', 'T'];
    const deg = v => moins(nb(v, 0)) + ' °C';
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      P.ordre = Math.round(P.n);
      $('n-val').textContent = 'ordre ' + P.ordre; $('a0-val').textContent = nb(P.a0, 2) + ' mol/L'; $('lk-val').textContent = I.sci(Math.pow(10, P.lk), 2) + (P.ordre === 0 ? ' mol/(L·s)' : P.ordre === 1 ? ' s⁻¹' : ' L/(mol·s)');
      $('br-val').textContent = nb(P.br, P.br % 1 ? 1 : 0) + ' %'; $('du-val').textContent = nb(P.du, P.du % 1 ? 1 : 0) + ' t½';
      $('rB-val').textContent = nb(P.rB, 1); $('ea-val').textContent = nb(P.ea, 0) + ' kJ/mol'; $('T-val').textContent = deg(P.T);
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // légende : [libellé, couleur, style] avec style '' (trait), 'tiret' ou 'point'
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, st]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        if(st === 'point'){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 10, y, 4.5, 0, 2 * Math.PI); ctx.fill(); }
        else { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(st === 'tiret' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 17; });
    }
    function courbe(ctx, G, fn, tm, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.setLineDash(tiret ? [6, 5] : []); ctx.beginPath(); for(let i = 0; i <= 400; i++){ const t = tm * i / 400, y = G.Y(fn(t)); i ? ctx.lineTo(G.X(t), y) : ctx.moveTo(G.X(t), y); } ctx.stroke(); ctx.setLineDash([]); }
    // unité de temps adaptée à la durée tracée (secondes)
    const UNITES = [[1, 's'], [60, 'min'], [3600, 'h'], [86400, 'jours']];
    const unite = tm => tm < 600 ? UNITES[0] : tm < 36000 ? UNITES[1] : tm < 3 * 86400 ? UNITES[2] : UNITES[3];
    const duree = t => { const [f, u] = t < 120 ? UNITES[0] : t < 7200 ? UNITES[1] : t < 2 * 86400 ? UNITES[2] : UNITES[3], v = t / f; return nb(v, v < 10 ? 2 : v < 100 ? 1 : 0) + ' ' + u; };

    /* ----- méthode intégrale : mesures simulées, régressions pondérées, écarts normalisés ----- */
    function hasard(graine){ let s = graine >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
    function gauss(rnd){ const u1 = rnd() || 1e-12, u2 = rnd(); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
    // graines choisies pour que l'ordre réel reste compatible (|z| ≤ 2 presque partout) pour tous les réglages
    const GRAINES = [1706, 894, 865], NPTS = 13, A0 = 0.010, T12 = 10;   // [A]₀ en mol/L, t½ en min
    const kVrai = n => n === 0 ? A0 / (2 * T12) : n === 1 ? LN2 / T12 : 1 / (A0 * T12);
    function mesures(n, br, du){
      const rnd = hasard(GRAINES[n]), g = []; for(let i = 0; i < NPTS; i++) g.push(gauss(rnd));
      const d = (n === 0 ? Math.min(du, 1.8) : du) * T12, u = br / 100 * A0, k = kVrai(n);
      return { duree: d, u, k, pts: g.map((gi, i) => { const t = d * i / (NPTS - 1); return [t, conc(n, A0, k, t) + u * gi]; }) };
    }
    function ajuste(xs, ys, us){
      let S = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0;
      xs.forEach((x, i) => { const w = 1 / (us[i] * us[i]); S += w; Sx += w * x; Sy += w * ys[i]; Sxx += w * x * x; Sxy += w * x * ys[i]; });
      const D = S * Sxx - Sx * Sx, a = (S * Sxy - Sx * Sy) / D, b = (Sxx * Sy - Sx * Sxy) / D;
      const z = xs.map((x, i) => (ys[i] - a * x - b) / us[i]);
      return { a, b, z, zmax: Math.max(...z.map(Math.abs)), hors: z.filter(v => Math.abs(v) > 2).length };
    }
    const REPS = [
      { lib: '[A]', f: c => c, u: (c, u) => u },
      { lib: 'ln [A]', f: c => Math.log(c), u: (c, u) => u / c },
      { lib: '1/[A]', f: c => 1 / c, u: (c, u) => u / (c * c) }
    ];
    function analyse(M){
      return REPS.map((R, j) => {
        const ok = M.pts.filter(p => j === 0 || p[1] > 3 * M.u);   // ln et 1/[A] : points où [A] > 3u seulement
        if(ok.length < 5) return { ok, peu: true, compatible: false };
        const xs = ok.map(p => p[0]), ys = ok.map(p => R.f(p[1])), us = ok.map(p => R.u(p[1], M.u));
        const r = ajuste(xs, ys, us);
        r.ok = ok; r.xs = xs; r.ys = ys; r.us = us; r.compatible = r.hors <= 1 && r.zmax <= 3; return r;
      });
    }
    // un graphe de la méthode intégrale : représentation (barres ±2u, droite pondérée) et bande des écarts normalisés
    // axe des temps : pas rond (2,5, 5 ou 10 min), dernière graduation suivie de l'unité
    // (graduation avant-dernière effacée si la place manque pour « 30 min »)
    function axeT(tm, largeur){ const pas = tm <= 10 ? 2.5 : tm <= 20 ? 5 : 10, xmax = Math.ceil(tm / pas - 1e-9) * pas, nx = Math.round(xmax / pas);
      return { xmax, nx, fmt: v => { const i = Math.round(v / pas); return i === nx ? nb(v, v % 1 ? 1 : 0) + ' min' : i === nx - 1 && largeur / nx < 60 ? '' : nb(v, v % 1 ? 1 : 0); } }; }
    function titre(ctx, C, txt, x, y, gras){ ctx.font = (gras ? '600 ' : '') + '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y); }
    function panneau(T, R, r, gp, gz, tm, etroit){
      const { ctx, C } = T, ax = axeT(tm, gz.l);
      const verdict = r.peu ? 'trop peu de points' : 'max |z| = ' + nb(r.zmax, r.zmax < 10 ? 1 : 0) + (r.compatible ? ' : compatible' : ' : rejeté');
      titre(ctx, C, etroit ? R.lib + ' — ' + verdict : R.lib, gp.x, gp.y - 7, true);
      if(r.peu){
        I.graphe(T, gp, { xmin: 0, xmax: ax.xmax, ymin: 0, ymax: 1, nx: ax.nx, ny: 2, fmtX: null, fmtY: null });
        ctx.fillStyle = C.muted; ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('[A] < 3u : ' + R.lib + ' inexploitable', gp.x + gp.l / 2, gp.y + gp.h / 2);
        return verdict;
      }
      const lo0 = Math.min(...r.ys.map((y, i) => y - r.us[i])), hi0 = Math.max(...r.ys.map((y, i) => y + r.us[i]));
      const lo = Math.min(lo0, r.b, r.b + r.a * tm), hi = Math.max(hi0, r.b, r.b + r.a * tm), mg = 0.08 * (hi - lo || 1);
      const G = I.graphe(T, gp, { xmin: 0, xmax: ax.xmax, ymin: lo - mg, ymax: hi + mg, nx: ax.nx, ny: 2, fmtX: null, fmtY: null });
      ctx.save(); ctx.beginPath(); ctx.rect(gp.x - 5, gp.y, gp.l + 10, gp.h); ctx.clip();
      ctx.strokeStyle = r.compatible ? T.chap : C.muted; ctx.lineWidth = r.compatible ? 2.2 : 1.6; ctx.setLineDash(r.compatible ? [] : [6, 5]);
      ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(r.b)); ctx.lineTo(G.X(tm), G.Y(r.b + r.a * tm)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
      r.xs.forEach((x, i) => { ctx.beginPath(); ctx.moveTo(G.X(x), G.Y(r.ys[i] - 2 * r.us[i])); ctx.lineTo(G.X(x), G.Y(r.ys[i] + 2 * r.us[i])); ctx.stroke(); });
      ctx.fillStyle = C.ink; r.xs.forEach((x, i) => { ctx.beginPath(); ctx.arc(G.X(x), G.Y(r.ys[i]), 3.5, 0, 2 * Math.PI); ctx.fill(); });
      ctx.restore();
      // bande des écarts normalisés, de −4 à 4 ; au-delà, triangle au bord
      const Z = I.graphe(T, gz, { xmin: 0, xmax: ax.xmax, ymin: -4, ymax: 4, nx: ax.nx, ny: 4, fmtX: ax.fmt, fmtY: v => moins(nb(v, 0)) });
      if(!etroit) titre(ctx, C, 'écarts normalisés z', gz.x, gz.y - 7, false);
      ctx.fillStyle = T.chap; ctx.globalAlpha = 0.12; ctx.fillRect(gz.x, Z.Y(2), gz.l, Z.Y(-2) - Z.Y(2)); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gz.x, Z.Y(0)); ctx.lineTo(gz.x + gz.l, Z.Y(0)); ctx.stroke();
      r.z.forEach((z, i) => {
        const x = Z.X(r.xs[i]); ctx.fillStyle = Math.abs(z) <= 2 ? T.chap : C.amber;
        if(Math.abs(z) <= 4){ ctx.beginPath(); ctx.arc(x, Z.Y(z), 3.5, 0, 2 * Math.PI); ctx.fill(); }
        else { const s = Math.sign(z), y = Z.Y(4 * s); ctx.beginPath(); ctx.moveTo(x, y - s * 7); ctx.lineTo(x - 5, y + s * 1); ctx.lineTo(x + 5, y + s * 1); ctx.closePath(); ctx.fill(); }
      });
      return verdict;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 64, gl = W - gx - 18;

      if(mode === 'ordre'){
        // [A]/[A]₀ pour [A]₀ choisie (trait plein) et pour [A]₀ doublée (tirets) : t½ dépend-il de [A]₀ ?
        const n = P.ordre, a = P.a0, k = Math.pow(10, P.lk), t12 = demi(n, a, k), t12b = demi(n, 2 * a, k), tm = n === 0 ? 1.3 * a / k : 5 * t12;
        const [f, u] = unite(tm), g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm / f, ymin: 0, ymax: 1.25, nx: 5, ny: 5, fmtX: v => nb(v, v && v < 10 ? 1 : 0), fmtY: v => nb(v, 2), titreY: '[A]/[A]₀', titreX: 't (' + u + ')' });
        const Gs = { X: t => G.X(t / f), Y: G.Y };
        // tangente à l'origine : pente −v₀/[A]₀
        const v0 = k * Math.pow(a, n), tt = Math.min(tm, a / v0); ctx.strokeStyle = C.muted; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Gs.X(0), Gs.Y(1)); ctx.lineTo(Gs.X(tt), Gs.Y(1 - v0 * tt / a)); ctx.stroke(); ctx.setLineDash([]);
        courbe(ctx, Gs, t => conc(n, 2 * a, k, t) / (2 * a), tm, C.ink, 1.6, true);
        courbe(ctx, Gs, t => conc(n, a, k, t) / a, tm, T.chap, 2.6, false);
        for(let j = 1; j <= 4; j++){ const tj = n === 0 ? a * (1 - Math.pow(0.5, j)) / k : n === 1 ? j * LN2 / k : (Math.pow(2, j) - 1) / (a * k); if(tj > tm) break; ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(Gs.X(tj), Gs.Y(Math.pow(0.5, j)), 5, 0, 2 * Math.PI); ctx.fill(); }
        legende(ctx, C, g.x + g.l - (compact ? 196 : 236), g.y + 16, [['[A]₀ = ' + nb(a, 2) + ' mol/L', T.chap], [compact ? '[A]₀ doublée' : '[A]₀ doublée (' + nb(2 * a, 2) + ' mol/L)', C.ink, 'tiret'], [compact ? '[A]₀ divisée par 2, 4, 8…' : 'concentration divisée par 2, 4, 8, 16', C.accent, 'point']]);
        badge(['Ordre 0 : vitesse constante, t½ proportionnel à [A]₀', 'Ordre 1 : décroissance exponentielle, t½ indépendant de [A]₀', 'Ordre 2 : t½ inversement proportionnel à [A]₀'][n]);
        info([['Temps de demi-réaction t½', duree(t12)], ['t½ si [A]₀ est doublée', duree(t12b) + ' (× ' + nb(t12b / t12, 1) + ')'], ['Expression de t½', ['[A]₀/(2k)', 'ln 2 / k', '1/(k [A]₀)'][n]], [['Vitesse initiale v₀ = k', 'Vitesse initiale v₀ = k [A]₀', 'Vitesse initiale v₀ = k [A]₀²'][n], I.sci(v0, 2) + ' mol/(L·s)'], ['Grandeur affine en t', ['[A]', 'ln [A]', '1/[A]'][n]]]);
        dessiner.etat = { mode, t12, t12b };
      }

      if(mode === 'integrale'){
        const n = P.ordre, M = mesures(n, P.br, P.du), A = analyse(M), tm = M.duree;
        const verdicts = A.map((r, j) => {
          // téléphone : une ligne par représentation, graphe à gauche, écarts normalisés à droite
          if(compact){ const hr = (H - 6) / 3, y0 = 6 + j * hr, lg = (W - 12 - 30 - 12) * 0.5, xz = 12 + lg + 30;
            return panneau(T, REPS[j], r, { x: 12, y: y0 + 22, l: lg, h: hr - 46 }, { x: xz, y: y0 + 22, l: W - 12 - xz, h: hr - 46 }, tm, true); }
          const w = (gl - 2 * 34) / 3, x = gx + j * (w + 34);
          return panneau(T, REPS[j], r, { x, y: 46, l: w, h: H - 290 }, { x, y: H - 210, l: w, h: 110 }, tm, false);
        });
        if(!compact){ ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const w = (gl - 2 * 34) / 3;
          A.forEach((r, j) => { const x = gx + j * (w + 34); ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = r.compatible ? C.ink : C.muted; ctx.fillText(verdicts[j], x, H - 52);
            ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; const ex = NPTS - r.ok.length; ctx.fillText(r.ok.length + ' points' + (ex ? ' (' + ex + ' exclus : [A] < 3u)' : ''), x, H - 32); }); }
        const ok = [0, 1, 2].filter(j => A[j].compatible), r = A[n];
        const kmes = r.peu ? NaN : n === 0 ? -r.a : n === 1 ? -r.a : r.a, unK = [' mol/(L·min)', ' min⁻¹', ' L/(mol·min)'][n];
        if(ok.length === 1) badge('Seul l\'ordre ' + ok[0] + ' est compatible (|z| ≤ 2) : ' + (ok[0] === n ? 'ordre confirmé' : 'conclusion fausse, fluctuation des mesures'), ok[0] === n ? '' : 'critique');
        else if(ok.length > 1) badge('Ordres ' + ok.slice(0, -1).join(', ') + ' et ' + ok[ok.length - 1] + ' compatibles : bruit trop fort ou suivi trop court, on ne peut pas conclure', 'critique');
        else badge('Aucun ordre compatible avec les mesures', 'critique');
        const dEff = M.duree / T12;
        info([['Ordre réel des mesures simulées', 'ordre ' + n], ['max |z| pour les ordres 0 ; 1 ; 2', A.map(q => q.peu ? '—' : nb(q.zmax, q.zmax < 10 ? 1 : 0)).join(' ; ')], ['k ajustée pour l\'ordre ' + n, (isFinite(kmes) ? I.sci(kmes, 3) : '—') + ' (vraie : ' + I.sci(M.k, 3) + ')' + unK], ['Bruit des mesures u', nb(P.br, P.br % 1 ? 1 : 0) + ' % de [A]₀ = ' + I.sci(M.u, 1) + ' mol/L'], ['Durée du suivi', nb(dEff, dEff % 1 ? 1 : 0) + ' t½ = ' + nb(M.duree, 0) + ' min' + (n === 0 && P.du > 1.8 ? ' (A épuisé en 2 t½)' : '')]]);
        dessiner.etat = { mode, compatibles: ok, conclusion: ok.length === 1 ? ok[0] : null };
      }

      if(mode === 'degen'){
        // A + B → produits, v = k [A][B], [A]₀ = 0,010 mol/L, [B]₀ = rB [A]₀ ; loi exacte et pseudo-ordre 1
        const a = 0.01, rB = P.rB, b = rB * a, k = 1, tm = 5 / (k * Math.max(b, a));
        const exact = t => Math.abs(b - a) < 1e-12 ? a / (1 + a * k * t) : a * (b - a) / (b * Math.exp((b - a) * k * t) - a);
        const pseudo = t => a * Math.exp(-k * b * t);
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: a * 1.25, nx: 5, ny: 5, fmtX: v => nb(v, v && v < 10 ? 1 : 0), fmtY: v => nb(1000 * v, 1), titreY: '[A] (mmol/L)', titreX: 't (s)' });
        courbe(ctx, G, exact, tm, T.chap, 2.6, false); courbe(ctx, G, pseudo, tm, C.ink, 1.6, true);
        legende(ctx, C, g.x + g.l - (compact ? 196 : 250), g.y + 16, [['loi exacte v = k[A][B]', T.chap], [compact ? 'pseudo-ordre 1' : 'pseudo-ordre 1, constante k[B]₀', C.ink, 'tiret']]);
        const th = LN2 / (k * b), ecart = Math.abs(exact(th) - pseudo(th)) / exact(th);
        badge(rB >= 10 ? 'B en large excès : [B] reste quasi constante, la loi apparente est d\'ordre 1 (dégénérescence)' : 'Proportions comparables : l\'approximation de pseudo-ordre 1 n\'est pas valable', rB >= 10 ? '' : 'critique');
        info([['Rapport [B]₀/[A]₀', nb(rB, 1)], ['Constante apparente k[B]₀', nb(k * b, 3) + ' s⁻¹'], ['Écart relatif à t½, pseudo-ordre / loi exacte', nb(100 * ecart, 1) + ' %'], ['[B] en fin de réaction', nb(100 * (b - a) / b, 0) + ' % de [B]₀'], ['Constante k', '1 L/(mol·s)']]);
        dessiner.etat = { mode, ecart };
      }

      if(mode === 'temp'){
        // ordre 1, k(25 °C) = 1,0 × 10⁻³ s⁻¹ ; [A](t) à 25 °C et à T
        const Ea = P.ea * 1000, k25 = 1e-3, kT = k25 * Math.exp(-Ea / R * (1 / (P.T + 273.15) - 1 / 298.15)), tm = 3000;
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm / 60, ymin: 0, ymax: 1.25, nx: 5, ny: 5, fmtX: v => nb(v, 0), fmtY: v => nb(v, 2), titreY: '[A]/[A]₀', titreX: 't (min)' });
        const Gs = { X: t => G.X(t / 60), Y: G.Y };
        courbe(ctx, Gs, t => Math.exp(-k25 * t), tm, C.muted, 1.6, true); courbe(ctx, Gs, t => Math.exp(-kT * t), tm, T.chap, 2.6, false);
        legende(ctx, C, g.x + g.l - 130, g.y + 16, [['à ' + deg(P.T), T.chap], ['à 25 °C', C.muted, 'tiret']]);
        badge(P.T > 25 ? 'Plus chaud : réaction plus rapide (loi d\'Arrhenius)' : P.T < 25 ? 'Plus froid : réaction ralentie (trempe, réfrigérateur)' : 'Température de référence');
        info([['k à ' + deg(P.T), I.sci(kT, 3) + ' s⁻¹'], ['Rapport k(T)/k(25 °C)', nb(kT / k25, kT / k25 < 10 ? 3 : 1)], ['t½ à ' + deg(P.T), duree(LN2 / kT)], ['t½ à 25 °C', duree(LN2 / k25)], ['Énergie d\'activation', nb(P.ea, 0) + ' kJ/mol']]);
        dessiner.etat = { mode, kT };
      }
    }
    window.drawCin = dessiner;

    document.querySelectorAll('#cin-simu [data-cin-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.cinMode;
      document.querySelectorAll('#cin-simu [data-cin-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#cin-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
