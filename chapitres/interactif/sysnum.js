/* ===== Systèmes numériques, 2ᵉ année (sysnum, préfixe snumx) =====
   Schémas interactifs du cours (§2 : repliement de spectre, fréquence apparente ; §3 : quantification sur N bits,
   erreur ; §4 : bloqueur d'ordre 0 et retard d'une demi-période ; §5 : moyenne glissante et passe-bas récursif
   sur une mesure bruitée) et simulateur « Chaîne numérique » (drawSnx) : échantillonnage et quantification d'un
   signal (fréquence apparente, codes, erreur), filtrage numérique (moyenne glissante, passe-bas du 1ᵉʳ et du
   2ᵉ ordre discrétisés, réponses à un échelon bruité et à un parasite), discrétisation d'un 1ᵉʳ ordre
   (différences avant et arrière, intégration exacte, stabilité), boucle de commande échantillonnée (correcteur
   P ou PI discrétisé, bloqueur, retard de calcul, perte de marge de phase). Bruit pseudo-aléatoire à graine fixe
   (tracés reproductibles). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  // bruit gaussien reproductible (générateur congruentiel + Box-Muller)
  function bruit(n, sigma, graine){
    let s = graine || 12345; const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return (s + 0.5) / 2147483648; };
    const b = []; for(let i = 0; i < n; i++) b.push(sigma * Math.sqrt(-2 * Math.log(r())) * Math.cos(TAU * r())); return b;
  }
  // fréquence apparente d'une sinusoïde de fréquence f échantillonnée à fe
  const fApp = (f, fe) => Math.abs(f - Math.round(f / fe) * fe);
  // filtres : moyenne glissante sur N, passe-bas 1ᵉʳ ordre (différence arrière), 2ᵉ ordre (différences arrière)
  function moyGlis(u, N){ const v = []; let s = 0; for(let k = 0; k < u.length; k++){ s += u[k]; if(k >= N) s -= u[k - N]; v.push(s / Math.min(k + 1, N)); } return v; }
  function pb1(u, Te, tau){ const a = tau / (tau + Te), v = [u[0]]; for(let k = 1; k < u.length; k++) v.push(a * v[k - 1] + (1 - a) * u[k]); return v; }
  function pb2(u, Te, w0, xi){ const x = w0 * Te, D = 1 + 2 * xi * x + x * x, v = [u[0], u[0]];   /* départ à l'équilibre, comme le programme du cours */ for(let k = 2; k < u.length; k++) v.push(((2 + 2 * xi * x) * v[k - 1] - v[k - 2] + x * x * u[k]) / D); return v; }
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); texte(f.svg, g.x - 5, Y(v) + 4, o.fy ? o.fy(v) : moins(nb(v, 1)), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }

  /* §2 — repliement : échantillons d'une sinusoïde à f, et la sinusoïde lente qui passe par les mêmes points */
  I.figure('snx-repliement', {
    titre: 'Repliement de spectre : au-delà de fe/2, les échantillons dessinent une sinusoïde fausse',
    vue: [560, 290], vueEtroite: [360, 360],
    reglages: [
      { id: 'f', lib: 'Fréquence du signal f', min: 5, max: 190, pas: 1, val: 70, fmt: v => nb(v, 0) + ' Hz' },
      { id: 'fe', lib: 'Fréquence d\'échantillonnage fe', min: 40, max: 400, pas: 5, val: 100, fmt: v => nb(v, 0) + ' Hz' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, T = 0.1, fa = fApp(P.f, P.fe), s = Math.sign(P.f - Math.round(P.f / P.fe) * P.fe) || 1;
      const g = N ? { x: 36, y: 86, l: 310, h: 230 } : { x: 40, y: 64, l: 506, h: 196 };
      const G = cadre(f, g, { xmin: 0, xmax: T, ymin: -1.25, ymax: 1.25, gx: [0, 0.025, 0.05, 0.075, 0.1], fx: v => nb(1000 * v, 0) + ' ms', gy: [-1, 0, 1], fy: v => moins(nb(v, 0)) });
      const q = []; for(let i = 0; i <= 800; i++){ const t = T * i / 800; q.push([G.X(t), G.Y(Math.cos(TAU * P.f * t))]); } courbe(f, q, 'sk-muted', 1.1);
      const repl = P.f > P.fe / 2;
      const qa = []; for(let i = 0; i <= 300; i++){ const t = T * i / 300; qa.push([G.X(t), G.Y(Math.cos(TAU * s * fa * t))]); } courbe(f, qa, repl ? 'sk-accent2' : 'sk-green', 2.2, repl ? null : '6 4');
      for(let k = 0; k * (1 / P.fe) <= T + 1e-9; k++){ const t = k / P.fe; el('circle', { cx: G.X(t), cy: G.Y(Math.cos(TAU * P.f * t)), r: 4, class: 'fl-chap' }); }
      texte(f.svg, 12, 22, repl ? 'fe/2 = ' + nb(P.fe / 2, 0) + ' Hz < f : repliement, le calculateur voit ' + nb(fa, 0) + ' Hz' : 'f < fe/2 = ' + nb(P.fe / 2, 0) + ' Hz : les échantillons suffisent (Shannon)', { class: 'lab-b ' + (repl ? 'lab-accent2' : 'lab-green') });
      texte(f.svg, 12, 40, N ? 'fapp = |f − n fe| = ' + nb(fa, 0) + ' Hz' : 'fréquence apparente fapp = |f − n fe| = ' + nb(fa, 0) + ' Hz ; signal réel en gris, points = échantillons', { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, 'gris : signal réel ; points : échantillons', { class: 'lab-muted' });
      return { fa };
    }
  });

  /* §3 — quantification : CAN N bits sur 0-5 V, valeur reconstituée et erreur */
  I.figure('snx-quantif', {
    titre: 'Quantification : un CAN de N bits ne connaît que 2ᴺ paliers de hauteur q',
    vue: [560, 300], vueEtroite: [360, 380],
    reglages: [
      { id: 'n', lib: 'Nombre de bits N', min: 2, max: 8, pas: 1, val: 3, fmt: v => nb(v, 0) + ' bits' },
      { id: 'mode', type: 'choix', lib: 'Conversion', options: [['tronc', 'troncature'], ['arr', 'arrondi']], val: 'tronc' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ds = 5, q = Ds / Math.pow(2, P.n), nmax = Math.pow(2, P.n) - 1;
      const sig = t => 2.5 + 2.2 * Math.sin(TAU * t) + 0.25 * Math.sin(TAU * 3 * t);
      const code = s => Math.max(0, Math.min(nmax, P.mode === 'arr' ? Math.round(s / q) : Math.floor(s / q)));
      const g = N ? { x: 40, y: 80, l: 306, h: 190 } : { x: 44, y: 62, l: 502, h: 170 };
      const G = cadre(f, g, { xmin: 0, xmax: 1, ymin: 0, ymax: 5, gx: [], gy: [0, 1, 2, 3, 4, 5], fy: v => nb(v, 0) + ' V' });
      if(P.n <= 5) for(let n2 = 1; n2 <= nmax; n2++) el('line', { x1: g.x, y1: G.Y(n2 * q), x2: g.x + g.l, y2: G.Y(n2 * q), class: 'sk-grid', 'stroke-dasharray': '2 3' });
      const q1 = [], q2 = [], er = []; let emax = 0;
      for(let i = 0; i <= 600; i++){ const t = i / 600, s = sig(t), r = code(s) * q; q1.push([G.X(t), G.Y(s)]); q2.push([G.X(t), G.Y(r)]); er.push([t, s - r]); emax = Math.max(emax, Math.abs(s - r)); }
      courbe(f, q1, 'sk-muted', 1.4); courbe(f, q2, 'sk-chap', 2.4);
      const ge = N ? { x: 40, y: 300, l: 306, h: 60 } : { x: 44, y: 250, l: 502, h: 40 }, Ye = v => ge.y + ge.h / 2 - v / q * ge.h / 2 * 0.9;
      el('rect', { x: ge.x, y: ge.y, width: ge.l, height: ge.h, class: 'sk-axis', fill: 'none' }); el('line', { x1: ge.x, y1: Ye(0), x2: ge.x + ge.l, y2: Ye(0), class: 'sk-axis' });
      courbe(f, er.map(([t, e]) => [ge.x + ge.l * t, Ye(e)]), 'sk-accent', 1.4);
      texte(f.svg, ge.x + ge.l, ge.y - 4, 'erreur (échelle : ± q)', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, 12, 22, 'q = Δs/2ᴺ = 5 V/' + Math.pow(2, P.n) + ' = ' + (q >= 0.1 ? nb(q, 3) + ' V' : nb(1000 * q, 1) + ' mV') + ' ; codes de 0 à ' + nmax, { class: 'lab-b' });
      texte(f.svg, 12, 40, (P.mode === 'arr' ? 'arrondi : |erreur| ≤ q/2' : 'troncature : 0 ≤ erreur < q') + ' ; erreur maximale observée ' + nb(emax / q, 2) + ' q', { class: 'lab-muted' });
      return {};
    }
  });

  /* §4 — échantillonneur-bloqueur : escalier et retard moyen Te/2 */
  I.figure('snx-bloqueur', {
    titre: 'Bloqueur d\'ordre 0 : un escalier qui suit le signal avec un retard moyen d\'une demi-période',
    vue: [560, 280], vueEtroite: [360, 340],
    reglages: [{ id: 'n', lib: 'Échantillons par période du signal (fe/f)', min: 4, max: 40, pas: 1, val: 10, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Te = 1 / P.n, sig = t => Math.sin(TAU * t);
      const g = N ? { x: 36, y: 74, l: 310, h: 230 } : { x: 40, y: 62, l: 506, h: 190 };
      const G = cadre(f, g, { xmin: 0, xmax: 1.5, ymin: -1.2, ymax: 1.2, gx: [0, 0.5, 1, 1.5], fx: v => nb(v, 1) + ' T', gy: [-1, 0, 1], fy: v => moins(nb(v, 0)) });
      const q = [], qd = [], qb = []; for(let i = 0; i <= 600; i++){ const t = 1.5 * i / 600; q.push([G.X(t), G.Y(sig(t))]); qd.push([G.X(t), G.Y(sig(t - Te / 2))]); }
      for(let k = 0; k * Te < 1.5; k++){ const t0 = k * Te, t1 = Math.min(1.5, t0 + Te), v = sig(t0); qb.push([G.X(t0), G.Y(v)], [G.X(t1), G.Y(v)]); el('circle', { cx: G.X(t0), cy: G.Y(v), r: 3.5, class: 'fl-ink' }); }
      courbe(f, q, 'sk-muted', 1.4); courbe(f, qd, 'sk-green', 1.6, '6 4'); courbe(f, qb, 'sk-accent', 2.4);
      const dphi = 180 / P.n;       // ω Te/2 en degrés, à la fréquence du signal
      texte(f.svg, 12, 22, 'Te = T/' + nb(P.n, 0) + ' : retard moyen Te/2' + (N ? ', soit ' + nb(dphi, 1) + '°' : ', déphasage ω Te/2 = ' + nb(dphi, 1) + '° à cette fréquence'), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'escalier rouge ; tirets : signal retardé de Te/2' : 'escalier (rouge) : sortie du bloqueur ; tirets : signal retardé de Te/2 ; dans une boucle, Mφ perd ωc0 Te/2', { class: 'lab-muted' });
      return { dphi };
    }
  });

  /* §5 — mesure bruitée d'un échelon : moyenne glissante et passe-bas du 2ᵉ ordre (fe = 1 kHz) */
  I.figure('snx-filtres', {
    titre: 'Lisser une mesure bruitée : moyenne glissante ou passe-bas récursif du second ordre',
    vue: [560, 300], vueEtroite: [360, 380],
    reglages: [
      { id: 'N', lib: 'Moyenne glissante : N échantillons', min: 2, max: 100, pas: 1, val: 40, fmt: v => nb(v, 0) + ' (' + nb(v, 0) + ' ms)' },
      { id: 'f0', lib: 'Passe-bas du 2ᵉ ordre : f₀ (ξ = 0,7)', min: 2, max: 50, pas: 1, val: 10, fmt: v => nb(v, 0) + ' Hz' },
      { id: 'sec', type: 'case', lib: 'Parasite secteur à 50 Hz', val: false }
    ],
    dessiner(f){
      const { P, texte } = f, N = f.etroit, Te = 1e-3, n = 300, b = bruit(n, 0.1, 777);
      const u = []; for(let k = 0; k < n; k++){ const t = k * Te; u.push((t >= 0.05 ? 1 : 0) + b[k] + (P.sec ? 0.3 * Math.sin(TAU * 50 * t) : 0)); }
      const vm = moyGlis(u, P.N), v2 = pb2(u, Te, TAU * P.f0, 0.7);
      const g = N ? { x: 40, y: 92, l: 306, h: 250 } : { x: 44, y: 64, l: 502, h: 200 };
      const G = cadre(f, g, { xmin: 0, xmax: n * Te, ymin: -0.5, ymax: 1.6, gx: [0, 0.1, 0.2, 0.3], fx: v => nb(1000 * v, 0) + ' ms', gy: [0, 0.5, 1, 1.5], fy: v => nb(v, 1) });
      courbe(f, u.map((v, k) => [G.X(k * Te), G.Yc(v)]), 'sk-muted', 0.8);
      courbe(f, vm.map((v, k) => [G.X(k * Te), G.Yc(v)]), 'sk-accent', 2.2, '6 4');
      courbe(f, v2.map((v, k) => [G.X(k * Te), G.Yc(v)]), 'sk-chap', 2.4);
      // écart type résiduel en régime établi et dépassement
      const ec = a => { const z = a.slice(200); const m = z.reduce((s, x) => s + x, 0) / z.length; return Math.sqrt(z.reduce((s, x) => s + (x - m) ** 2, 0) / (z.length - 1)); };
      const t95 = a => { const k = a.findIndex((x, i) => i > 50 && x >= 0.95); return k < 0 ? null : (k - 50); };
      const tm = t95(vm), t2 = t95(v2);
      texte(f.svg, 12, 22, N ? 'tirets : moyenne (N = ' + nb(P.N, 0) + ') ; plein : 2ᵉ ordre' : 'tirets : moyenne glissante (N = ' + nb(P.N, 0) + ') ; trait plein : 2ᵉ ordre (f₀ = ' + nb(P.f0, 0) + ' Hz)', { class: 'lab-b' });
      const l2 = 'bruit résiduel ' + nb(ec(vm), 3) + ' et ' + nb(ec(v2), 3) + ' (entrée 0,1)' + (N ? '' : ' ; 95 % atteints en ' + (tm === null ? '—' : tm + ' ms') + ' et ' + (t2 === null ? '—' : t2 + ' ms'));
      texte(f.svg, 12, 40, l2, { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, '95 % en ' + (tm === null ? '—' : tm + ' ms') + ' et ' + (t2 === null ? '—' : t2 + ' ms'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('snumx-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'echant';
    const P = {};
    const CTRL = { echant: ['fs', 'fe', 'nb'], filtre: ['flt', 'Nm', 'fc', 'sig', 'par'], discr: ['tau', 'Te'], boucle: ['cor', 'Kp', 'Te2', 'ret'] };
    const TOUS = ['fs', 'fe', 'nb', 'flt', 'Nm', 'fc', 'sig', 'par', 'tau', 'Te', 'cor', 'Kp', 'Te2', 'ret'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('fs-val').textContent = nb(P.fs, 0) + ' Hz'; $('fe-val').textContent = nb(P.fe, 0) + ' Hz'; $('nb-val').textContent = nb(P.nb, 0) + ' bits';
      $('Nm-val').textContent = nb(P.Nm, 0) + ' (' + nb(P.Nm, 0) + ' ms)'; $('fc-val').textContent = nb(P.fc, 0) + ' Hz'; $('sig-val').textContent = nb(P.sig, 2); $('par-val').textContent = P.par ? 'oui' : 'non';
      $('tau-val').textContent = nb(P.tau, 0) + ' ms'; $('Te-val').textContent = nb(P.Te, 1) + ' ms (Te/τ = ' + nb(P.Te / P.tau, 2) + ')';
      $('Kp-val').textContent = nb(P.Kp, 2); $('Te2-val').textContent = nb(P.Te2, 1) + ' ms'; $('ret-val').textContent = P.ret ? 'oui' : 'non';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(mode === 'filtre' && ((c === 'Nm' && P.flt !== 'moy') || (c === 'fc' && P.flt === 'moy'))) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 4, 0, TAU); ctx.fill(); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;

      if(mode === 'echant'){
        // signal 0-5 V : 2,5 + 2 cos(2π fs t), CAN sur 0-5 V, bloqueur ; 50 ms affichées
        const Tf = 0.05, q = 5 / Math.pow(2, P.nb), nmax = Math.pow(2, P.nb) - 1, s = t => 2.5 + 2 * Math.cos(TAU * P.fs * t), fa = fApp(P.fs, P.fe), repl = P.fs > P.fe / 2;
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.62 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.38 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: Tf * 1000, ymin: 0, ymax: 5, nx: 5, ny: 5, fmtX: v => nb(v, 0) + ' ms', fmtY: v => nb(v, 0) + ' V', titreY: 'signal, échantillons, sortie du bloqueur', titreX: 't' });
        const q1 = []; for(let i = 0; i <= 1000; i++){ const t = Tf * i / 1000; q1.push([G.X(1000 * t), G.Y(s(t))]); } ligne(ctx, q1, C.muted, 1.2);
        const ech = []; for(let k = 0; k / P.fe <= Tf + 1e-12; k++){ const t = k / P.fe, n = Math.max(0, Math.min(nmax, Math.floor(s(t) / q))); ech.push([t, n * q, n]); }
        const qb = []; ech.forEach(([t, v], i) => { const t1 = Math.min(Tf, (i + 1) / P.fe); qb.push([G.X(1000 * t), G.Y(v)], [G.X(1000 * t1), G.Y(v)]); }); ligne(ctx, qb, T.chap, 2.2);
        ech.forEach(([t, v]) => point(ctx, G.X(1000 * t), G.Y(v), T.chap, 3.5));
        if(repl){ const qa = []; for(let i = 0; i <= 400; i++){ const t = Tf * i / 400; qa.push([G.X(1000 * t), G.Y(2.5 + 2 * Math.cos(TAU * fa * t * Math.sign(P.fs - Math.round(P.fs / P.fe) * P.fe || 1)))]); } ligne(ctx, qa, C.accent2, 1.8, [6, 4]); }
        legende(ctx, C, g1.x + 12, g1.y + 14, [['signal analogique', C.muted], ['échantillons quantifiés, bloqueur', T.chap]].concat(repl ? [['sinusoïde apparente', C.accent2, true]] : []));
        // spectre : raie réelle et raie apparente, bande [0, fe/2]
        const fmax = Math.max(P.fe, P.fs) * 1.1, G2 = I.graphe(T, g2, { xmin: 0, xmax: fmax, ymin: 0, ymax: 1.2, nx: 4, ny: 1, fmtX: v => nb(v, 0) + ' Hz', fmtY: null, titreY: 'spectre : raie du signal et raie vue par le calculateur', titreX: 'f' });
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(g2.x, g2.y, G2.X(P.fe / 2) - g2.x, g2.h); ctx.globalAlpha = 1;
        txt(ctx, 'fe/2', G2.X(P.fe / 2) + 4, g2.y + 12, C.green, 'left', 12, true);
        ligne(ctx, [[G2.X(P.fs), G2.Y(0)], [G2.X(P.fs), G2.Y(1)]], C.muted, 3); if(repl) ligne(ctx, [[G2.X(fa), G2.Y(0)], [G2.X(fa), G2.Y(1)]], C.accent2, 3);
        badge(repl ? 'Repliement : fs > fe/2, le calculateur voit une sinusoïde à ' + nb(fa, 0) + ' Hz ; il faut un filtre anti-repliement' : 'Shannon respecté : fe > 2 fs', repl ? 'critique' : '');
        info([['Fréquence de Nyquist fe/2', nb(P.fe / 2, 0) + ' Hz'], ['Fréquence apparente', nb(repl ? fa : P.fs, 0) + ' Hz'], ['Quantum q = 5 V/2ᴺ', q >= 0.1 ? nb(q, 3) + ' V' : nb(1000 * q, 2) + ' mV'], ['Échantillons par période du signal', nb(P.fe / P.fs, 2)], ['Codes du CAN', '0 à ' + nmax]]);
        dessiner.etat = { mode, fa: repl ? fa : P.fs };
      }

      if(mode === 'filtre'){
        const Te = 1e-3, n = 400, b = bruit(n, P.sig, 4242);
        const u = []; for(let k = 0; k < n; k++){ const t = k * Te; u.push((k >= 50 ? 1 : 0) + b[k] + (P.par ? 0.3 * Math.sin(TAU * 50 * t) : 0)); }
        const v = P.flt === 'moy' ? moyGlis(u, P.Nm) : P.flt === 'pb1' ? pb1(u, Te, 1 / (TAU * P.fc)) : pb2(u, Te, TAU * P.fc, 0.7);
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.6 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.4 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: n, ymin: -0.5, ymax: 1.75, nx: 4, ny: 3, fmtX: v2 => nb(v2, 0) + ' ms', fmtY: v2 => moins(nb(v2, 2)), titreY: 'mesure bruitée (fe = 1 kHz) et sortie du filtre', titreX: 't' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        ligne(ctx, u.map((x, k) => [G.X(k), G.Y(x)]), C.muted, 0.8); ligne(ctx, v.map((x, k) => [G.X(k), G.Y(x)]), T.chap, 2.4);
        ctx.restore();
        // gain fréquentiel du filtre (calcul exact de la récurrence en régime sinusoïdal), 1 à 500 Hz
        const gainF = fr => { const z = [Math.cos(TAU * fr * Te), Math.sin(TAU * fr * Te)];
          if(P.flt === 'moy'){ let re = 0, im = 0; for(let i = 0; i < P.Nm; i++){ re += Math.cos(-TAU * fr * Te * i); im += Math.sin(-TAU * fr * Te * i); } return Math.hypot(re, im) / P.Nm; }
          if(P.flt === 'pb1'){ const tau = 1 / (TAU * P.fc), a = tau / (tau + Te); return (1 - a) / Math.hypot(1 - a * z[0], a * z[1]); }
          const x = TAU * P.fc * Te, D = 1 + 1.4 * x + x * x, a1 = (2 + 1.4 * x) / D, a2 = -1 / D, bb = x * x / D;
          const c1 = Math.cos(TAU * fr * Te), s1 = Math.sin(TAU * fr * Te), c2 = Math.cos(2 * TAU * fr * Te), s2 = Math.sin(2 * TAU * fr * Te);
          return bb / Math.hypot(1 - a1 * c1 - a2 * c2, a1 * s1 + a2 * s2); };
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: Math.log10(500), ymin: -60, ymax: 5, nx: 3, ny: 3, fmtX: v2 => nb(Math.pow(10, v2), 0) + ' Hz', fmtY: v2 => moins(nb(v2, 0)), titreY: 'gain du filtre (dB)', titreX: 'f' });
        const qg = []; for(let i = 0; i <= 300; i++){ const l = Math.log10(500) * i / 300, gg = gainF(Math.pow(10, l)); qg.push([G2.X(l), G2.Y(Math.max(-60, 20 * Math.log10(Math.max(gg, 1e-6))))]); }
        ligne(ctx, qg, C.accent, 2.2); ligne(ctx, [[G2.X(Math.log10(50)), g2.y], [G2.X(Math.log10(50)), g2.y + g2.h]], C.amber, 1, [3, 3]); txt(ctx, '50 Hz', G2.X(Math.log10(50)) + 4, g2.y + 12, C.amber, 'left', 12, true);
        const z = v.slice(250), m = z.reduce((a, x) => a + x, 0) / z.length, sd = Math.sqrt(z.reduce((a, x) => a + (x - m) ** 2, 0) / (z.length - 1));
        const k95 = v.findIndex((x, i) => i > 50 && x >= 0.95), mx = Math.max(...v.slice(50, 250));
        badge(P.flt === 'moy' ? 'Moyenne glissante : RIF, toujours stable, ne dépasse jamais ; annule exactement les sinusoïdes de période N Te' : 'Filtre récursif : la sortie précédente est réinjectée ; quelques valeurs mémorisées seulement');
        info([['Bruit résiduel (écart type)', nb(sd, 3) + ' (entrée ' + nb(P.sig, 2) + ')'], ['Temps pour atteindre 95 %', k95 < 0 ? '—' : nb(k95 - 50, 0) + ' ms'], ['Dépassement', nb(Math.max(0, 100 * (mx - 1)), 1) + ' %'], ['Atténuation à 50 Hz', nb(100 * gainF(50), 1) + ' % de l\'amplitude'], ['Valeurs mémorisées', P.flt === 'moy' ? nb(P.Nm, 0) + ' entrées' : P.flt === 'pb1' ? '1 sortie' : '2 sorties']]);
        dessiner.etat = { mode, sd };
      }

      if(mode === 'discr'){
        // τ dv/dt + v = u (échelon) : exacte, différence arrière (stable), différence avant (stable si Te < 2τ)
        const tau = P.tau / 1000, Te = P.Te / 1000, tf = 6 * tau, n = Math.ceil(tf / Te);
        const ar = [0], av = [0], ex = [0]; const a = tau / (tau + Te), e = Math.exp(-Te / tau);
        for(let k = 1; k <= n; k++){ ar.push(a * ar[k - 1] + (1 - a)); av.push((1 - Te / tau) * av[k - 1] + Te / tau); ex.push(e * ex[k - 1] + (1 - e)); }
        const g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 };
        const ymax = Math.min(4, Math.max(1.3, ...av.map(Math.abs)) * 1.05), ymin = Math.max(-3, Math.min(0, ...av) * 1.05);
        const G = I.graphe(T, g, { xmin: 0, xmax: tf * 1000, ymin, ymax, nx: 6, ny: 4, fmtX: v => nb(v, 0) + ' ms', fmtY: v => moins(nb(v, 1)), titreY: 'réponse à un échelon unité', titreX: 't' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        const qc = []; for(let i = 0; i <= 300; i++){ const t = tf * i / 300; qc.push([G.X(1000 * t), G.Y(1 - Math.exp(-t / tau))]); } ligne(ctx, qc, C.muted, 1.4);
        const marche = (arr, c, tiret) => { const q = []; arr.forEach((v, k) => { q.push([G.X(1000 * k * Te), G.Y(v)]); }); ligne(ctx, q, c, 2, tiret); arr.forEach((v, k) => point(ctx, G.X(1000 * k * Te), G.Y(v), c, 3)); };
        marche(ex, C.green); marche(ar, T.chap); marche(av, C.accent2, [5, 4]);
        ctx.restore();
        legende(ctx, C, g.x + g.l - (compact ? 190 : 230), g.y + g.h - 80, [['solution continue', C.muted], ['intégration exacte', C.green], ['différence arrière', T.chap], ['différence avant', C.accent2, true]]);
        const r = Te / tau, stab = r < 2;
        badge(stab ? (r <= 1 ? 'Te ≤ τ : les trois schémas convergent sans osciller' : 'τ < Te < 2τ : la différence avant converge en oscillant') : 'Te ≥ 2τ : la différence avant diverge, alors que le filtre continu est stable', stab && r <= 1 ? '' : 'critique');
        info([['Coefficient arrière a = τ/(τ + Te)', nb(a, 3) + ' (toujours entre 0 et 1)'], ['Coefficient avant 1 − Te/τ', moins(nb(1 - r, 3))], ['Coefficient exact exp(−Te/τ)', nb(e, 3)], ['Règle pratique', 'Te ≤ τ/10 pour suivre le continu']]);
        dessiner.etat = { mode, stab };
      }

      if(mode === 'boucle'){
        // processus 1/(p(1 + 0,1p)) commandé par un calculateur : u_k = C(ε_k), bloqueur, retard de calcul éventuel
        const Te = P.Te2 / 1000, Kp = P.Kp, Ti = 0.5, tf = 2, h = 2e-4, sous = Math.max(1, Math.round(Te / h));
        let x1 = 0, x2 = 0, uk = 0, upend = 0, Iacc = 0, ePrec = 0; const S = [], U = [];
        const nSteps = Math.round(tf / h);
        for(let i = 0; i <= nSteps; i++){
          const t = i * h;
          if(i % sous === 0){
            const eps = 1 - x2;
            let u = Kp * eps;
            if(P.cor === 'pi'){ Iacc += Te * (eps + ePrec) / 2; u = Kp * (eps + Iacc / Ti); }
            ePrec = eps;
            if(P.ret){ uk = upend; upend = u; } else uk = u;
            U.push([t, uk]);
          }
          S.push([t, x2]);
          // processus : x1 = vitesse (1ᵉʳ ordre τ = 0,1 s, gain 1), x2 = position ; Euler fin
          const d1 = (uk - x1) / 0.1; x1 += h * d1; x2 += h * x1;
          if(!isFinite(x2) || Math.abs(x2) > 1e3) break;
        }
        // continu équivalent : marges du P sur 1/(p(1 + 0,1p)) ; perte ωc0 Te/2 (+ ωc0 Te avec retard de calcul)
        const wc = Math.sqrt((-1 + Math.sqrt(1 + 4 * 0.01 * Kp * Kp)) / (2 * 0.01)), Mphi = 180 - 90 - Math.atan(0.1 * wc) * 180 / Math.PI;
        const perte = wc * Te / 2 * 180 / Math.PI + (P.ret ? wc * Te * 180 / Math.PI : 0);
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.6 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.4 };
        const smax = Math.min(3, Math.max(1.3, ...S.map(q => q[1])) * 1.05);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: 0, ymax: smax, nx: 4, ny: 3, fmtX: null, fmtY: v => nb(v, 1), titreY: 'position (consigne unité)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        ligne(ctx, [[g1.x, G1.Y(1)], [g1.x + g1.l, G1.Y(1)]], C.ink, 1, [4, 4]);
        ligne(ctx, S.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.4); ctx.restore();
        const umax = Math.max(...U.map(q => Math.abs(q[1])), 0.5);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: -umax * 1.1, ymax: umax * 1.1, nx: 4, ny: 2, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 1)), titreY: 'commande u (bloqueur : escalier)', titreX: 't' });
        const qu = []; U.forEach(([t, u], i) => { const t1 = i + 1 < U.length ? U[i + 1][0] : tf; qu.push([G2.X(t), G2.Y(u)], [G2.X(t1), G2.Y(u)]); }); ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip(); ligne(ctx, qu, C.accent, 1.8); ctx.restore();
        const fin = S[S.length - 1][1], mx = Math.max(...S.map(q => q[1])), diverge = S.length < nSteps || Math.abs(fin - 1) > 0.5;
        badge(diverge ? 'Boucle instable : la période d\'échantillonnage (et le retard de calcul) mangent toute la marge de phase' : 'Marge de phase réduite d\'environ ωc0 Te/2' + (P.ret ? ' + ωc0 Te (retard de calcul)' : '') + ' par l\'échantillonnage', diverge || Mphi - perte < 30 ? 'critique' : '');
        info([['Marge de phase en continu', nb(Mphi, 1) + '° (ωc0 = ' + nb(wc, 1) + ' rad/s)'], ['Perte due au numérique', nb(perte, 1) + '°'], ['Marge restante (estimation)', moins(nb(Mphi - perte, 1)) + '°'], ['Dépassement mesuré', diverge ? '—' : nb(Math.max(0, 100 * (mx - 1)), 1) + ' %'], ['Fréquence d\'échantillonnage', nb(1 / Te, 0) + ' Hz (' + nb(TAU / (wc * Te), 0) + ' fois ωc0/2π)']]);
        dessiner.etat = { mode, perte, diverge };
      }
    }
    window.drawSnx = dessiner;

    document.querySelectorAll('#snumx-simu [data-snumx-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.snumxMode;
      document.querySelectorAll('#snumx-simu [data-snumx-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#snumx-simu .sim-controls input, #snumx-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
