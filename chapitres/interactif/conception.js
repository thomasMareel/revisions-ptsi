/* ===== Conception des liaisons — assemblages et guidages, 2ᵉ année (conception, préfixe cpl) =====
   Schémas interactifs du cours (§7 : montages en X et en O, lignes de charge, centres de poussée et base
   effective ; §8 : durée de vie L10 en fonction de la charge, billes et rouleaux ; §9 : arc-boutement d'un
   coulisseau, effort nécessaire selon L, f et d) et simulateur « Guidages et assemblages » (drawCpl) :
   arc-boutement (coulisseau animé, effort moteur), palier à deux roulements rigides à billes (réactions,
   charge équivalente, durées de vie, choix du roulement fixe), transmission d'un couple par clavette ou par
   frettage (matage, cisaillement, capacité). Exemples et ordres de grandeur du cours ; sections de clavettes
   parallèles usuelles. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci, DEG = 180 / Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function fl(f, x1, y1, x2, y2, c, w, t){
    const L = Math.hypot(x2 - x1, y2 - y1); if(L < 1) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, tt = Math.min(t || 9, L * 0.6), bx = x2 - ux * tt, by = y2 - uy * tt;
    f.el('line', { x1, y1, x2: bx, y2: by, class: 'sk-' + c, 'stroke-width': w || 2.2 });
    f.el('polygon', { points: I.pts([[x2, y2], [bx - uy * tt * 0.42, by + ux * tt * 0.42], [bx + uy * tt * 0.42, by - ux * tt * 0.42]]), class: 'fl-' + c });
  }
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); if(o.fy) texte(f.svg, g.x - 5, Y(v) + 4, o.fy(v), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }

  /* §9 — arc-boutement : F = Q/(1 − 2 f d / L) */
  function coulisseau(f, P, x0, y0, s, anime){
    const { el, texte } = f, L = P.L, d = P.d, Lp = L * s, ep = 34, bas = y0 + 40, jeu = 5, inc = Math.atan2(jeu, Lp);
    // guide (deux rails) et coulisseau incliné dans son jeu
    el('rect', { x: x0 - 20, y: y0 - ep / 2 - jeu - 10, width: Lp + 160, height: 10, class: 'fl-muted-soft sk-axis' });
    el('rect', { x: x0 - 20, y: y0 + ep / 2 + jeu, width: Lp + 160, height: 10, class: 'fl-muted-soft sk-axis' });
    const dx = anime || 0, cx = x0 + dx;
    el('rect', { x: cx, y: y0 - ep / 2, width: Lp, height: ep, class: 'fl-chap', opacity: 0.75, transform: `rotate(${-inc * DEG} ${cx + Lp / 2} ${y0})` });
    el('line', { x1: x0 - 30, y1: y0, x2: x0 + Lp + 150, y2: y0, class: 'sk-dash', 'stroke-width': 1 });
    // contacts A (dessous, arrière) et B (dessus, avant)
    const A = [cx + 2, y0 + ep / 2 + jeu - 1], B = [cx + Lp - 2, y0 - ep / 2 - jeu + 1];
    el('circle', { cx: A[0], cy: A[1], r: 3.5, class: 'fl-ink' }); el('circle', { cx: B[0], cy: B[1], r: 3.5, class: 'fl-ink' });
    texte(f.svg, A[0] - 6, A[1] + 18, 'A', { class: 'lab-b', 'text-anchor': 'end' }); texte(f.svg, B[0] + 6, B[1] - 8, 'B', { class: 'lab-b' });
    fl(f, A[0], A[1] + 2, A[0], A[1] - 26, 'green', 2, 8); fl(f, B[0], B[1] - 2, B[0], B[1] + 26, 'green', 2, 8);
    // effort moteur décalé de d, charge Q dans l'axe
    const yF = y0 - d * s * 0.35;
    el('line', { x1: cx - 50, y1: yF, x2: cx - 50, y2: y0, class: 'sk-dash', 'stroke-width': 1 });
    el('line', { x1: cx + 3, y1: y0 - ep / 2, x2: cx + 3, y2: yF, class: 'sk-chap', 'stroke-width': 5 });   // bras rigide lié au coulisseau
    el('line', { x1: cx - 50, y1: yF, x2: cx + Lp / 2, y2: yF, class: 'sk-accent', 'stroke-width': 1, 'stroke-dasharray': '2 3' });
    fl(f, cx - 50, yF, cx - 8, yF, 'accent', 2.6, 10); texte(f.svg, cx - 54, yF - 6, 'F', { class: 'lab-b lab-accent', 'text-anchor': 'end' });
    fl(f, cx + Lp + 60, y0, cx + Lp + 8, y0, 'amber', 2.4, 9); texte(f.svg, cx + Lp + 64, y0 + 4, 'Q', { class: 'lab-b lab-amber' });
    texte(f.svg, cx - 46, (yF + y0) / 2 + 4, 'd', { class: 'lab-it' });
    texte(f.svg, cx + Lp / 2, bas + 22, 'L', { class: 'lab-it', 'text-anchor': 'middle' });
    el('line', { x1: cx, y1: bas + 8, x2: cx + Lp, y2: bas + 8, class: 'sk-axis' });
  }
  I.figure('cpl-arcboutement', {
    titre: 'Arc-boutement d\'un coulisseau : l\'effort nécessaire explose quand L s\'approche de 2fd',
    vue: [560, 300], vueEtroite: [360, 420],
    reglages: [
      { id: 'L', lib: 'Longueur de guidage L', min: 20, max: 200, pas: 1, val: 80, fmt: v => nb(v, 0) + ' mm' },
      { id: 'd', lib: 'Décalage de l\'effort d', min: 0, max: 200, pas: 1, val: 120, fmt: v => nb(v, 0) + ' mm' },
      { id: 'f', lib: 'Coefficient de frottement f', min: 0.05, max: 0.4, pas: 0.01, val: 0.15, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, r = 2 * P.f * P.d / P.L, arc = r >= 1;
      coulisseau(f, P, N ? 60 : 70, N ? 150 : 150, N ? 1.1 : 1.3, 0);
      // F/Q en fonction de d
      const g = N ? { x: 50, y: 260, l: 296, h: 120 } : { x: 380, y: 64, l: 166, h: 200 };
      const dl = P.L / (2 * P.f), G = cadre(f, g, { xmin: 0, xmax: 200, ymin: 1, ymax: 6, gx: [0, 100, 200], fx: v => nb(v, 0), gy: [1, 3, 5], fy: v => nb(v, 0), ty: 'F/Q', tx: 'd (mm)' });
      const q = []; for(let i = 0; i <= 200; i++){ const dd = i, rr = 2 * P.f * dd / P.L; if(rr < 0.99) q.push([G.X(dd), G.Yc(1 / (1 - rr))]); } courbe(f, q, 'sk-chap', 2.2);
      if(dl <= 200) el('line', { x1: G.X(dl), y1: g.y, x2: G.X(dl), y2: g.y + g.h, class: 'sk-accent2', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
      if(!arc) el('circle', { cx: G.X(P.d), cy: G.Yc(1 / (1 - r)), r: 5, class: 'fl-accent' });
      texte(f.svg, 12, 22, arc ? 'L ≤ 2 f d = ' + nb(2 * P.f * P.d, 0) + ' mm : arc-boutement, aucun effort ne fait avancer le coulisseau' : 'F = Q/(1 − 2fd/L) = ' + nb(1 / (1 - r), 2) + ' Q', { class: 'lab-b' + (arc ? ' lab-accent2' : '') });
      texte(f.svg, 12, 40, arc ? 'remèdes : allonger L, rapprocher F de l\'axe, réduire f' : '2fd/L = ' + nb(r, 2) + (r > 0.6 ? ' : effort déjà très grand, viser L ≫ 2fd' : ' : guidage sûr') + (N ? '' : ' ; limite d = L/(2f) = ' + nb(dl, 0) + ' mm (tirets)'), { class: arc || r > 0.6 ? 'lab-accent2' : 'lab-muted' });
      return {};
    }
  });

  /* §7 — montages en X et en O : lignes de charge, centres de poussée, base effective */
  I.figure('cpl-oblique', {
    titre: 'Roulements à contact oblique : en O la base effective s\'allonge, en X elle se raccourcit',
    vue: [560, 280], vueEtroite: [360, 360],
    reglages: [
      { id: 'mt', type: 'choix', lib: 'Montage', options: [['O', 'en O'], ['X', 'en X']], val: 'O' },
      { id: 'a', lib: 'Angle de contact α', min: 10, max: 40, pas: 1, val: 25, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, k = N ? 3.2 : 4, cx = f.W / 2, ya = N ? 250 : 220, e = 60, rm = 22, al = P.a / DEG;
      const off = rm * Math.tan(al), b = P.mt === 'O' ? e + 2 * off : e - 2 * off;
      el('line', { x1: cx - 90 * k / 2, y1: ya, x2: cx + 90 * k / 2, y2: ya, class: 'sk-dash', 'stroke-width': 1 });
      texte(f.svg, cx + 90 * k / 2 - 4, ya + 16, 'axe de l\'arbre', { class: 'lab-muted', 'text-anchor': 'end' });
      [-1, 1].forEach(s => {
        const xb = cx + s * e / 2 * k, w = 16 * k * 0.5, yb = ya - rm * k;
        el('rect', { x: xb - w, y: yb - 9 * k * 0.5, width: 2 * w, height: 9 * k, class: 'fl-muted-soft sk-axis' });
        el('circle', { cx: xb, cy: yb, r: 3.2 * k * 0.6, class: 'fl-paper sk-ink' });
        // ligne de charge : inclinée de α sur le plan radial ; en O elle s'écarte vers l'extérieur en allant vers l'axe
        const sens = P.mt === 'O' ? s : -s, xc = xb + sens * off * k;
        el('line', { x1: xb - sens * 9 * k * 0.5 * Math.tan(al) - 0, y1: yb - 9 * k * 0.5, x2: xb + sens * 9 * k * 0.5 * Math.tan(al), y2: yb + 9 * k * 0.5, class: 'sk-chap', 'stroke-width': 2.4 });
        el('line', { x1: xb + sens * 9 * k * 0.5 * Math.tan(al), y1: yb + 9 * k * 0.5, x2: xc, y2: ya, class: 'sk-chap', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
        el('circle', { cx: xc, cy: ya, r: 5, class: 'fl-chap' });
        el('line', { x1: xb, y1: yb + 9 * k * 0.5 + 4, x2: xb, y2: ya - 6, class: 'sk-axis', 'stroke-width': 1, 'stroke-dasharray': '2 3' });
      });
      // cotes : entraxe et base effective
      const yc1 = N ? 120 : 90, yc2 = ya + 30;
      fl(f, cx - e / 2 * k, yc1, cx + e / 2 * k, yc1, 'ink', 1.2, 7); fl(f, cx + e / 2 * k, yc1, cx - e / 2 * k, yc1, 'ink', 1.2, 7);
      texte(f.svg, cx, yc1 - 6, 'entraxe 60 mm', { class: 'lab-muted', 'text-anchor': 'middle' });
      fl(f, cx - b / 2 * k, yc2, cx + b / 2 * k, yc2, 'chap', 1.6, 7); fl(f, cx + b / 2 * k, yc2, cx - b / 2 * k, yc2, 'chap', 1.6, 7);
      texte(f.svg, cx, yc2 + 18, 'base effective b = ' + nb(b, 1) + ' mm', { class: 'lab-b lab-chap', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, N ? 'Montage en ' + P.mt + ' : décalage ' + nb(off, 1) + ' mm' : 'Montage en ' + P.mt + ' : centres de poussée ' + (P.mt === 'O' ? 'à l\'extérieur' : 'entre les roulements') + ', décalés de ' + nb(off, 1) + ' mm', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? (P.mt === 'O' ? 'rigide au basculement (porte-à-faux)' : 'tolère les défauts d\'alignement') : P.mt === 'O' ? 'base allongée : rigide au basculement (porte-à-faux), réglage sur les bagues intérieures' : 'base raccourcie : réglage sur les bagues extérieures, tolère les défauts d\'alignement', { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — durée de vie : L10 = (C/P)ⁿ, billes et rouleaux */
  I.figure('cpl-duree', {
    titre: 'Durée de vie d\'un roulement : doubler la charge divise la durée par 8 (billes) ou par 10 (rouleaux)',
    vue: [560, 290], vueEtroite: [360, 400],
    reglages: [
      { id: 'r', lib: 'Rapport C/P (charge de base sur charge équivalente)', min: 1, max: 20, pas: 0.1, val: 10, fmt: v => nb(v, 1) },
      { id: 'N', lib: 'Vitesse de rotation', min: 100, max: 6000, pas: 50, val: 1000, fmt: v => nb(v, 0) + ' tr/min' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, g = N ? { x: 56, y: 80, l: 290, h: 260 } : { x: 60, y: 60, l: 486, h: 196 };
      const G = cadre(f, g, { xmin: 0, xmax: Math.log10(20), ymin: 0, ymax: 5, gx: [0, Math.log10(2), Math.log10(5), 1, Math.log10(20)], fx: v => nb(Math.pow(10, v), 0), gy: [0, 1, 2, 3, 4, 5], fy: v => '10' + ['⁰', '¹', '²', '³', '⁴', '⁵'][v], ty: 'L10 (millions de tours)', tx: 'C/P' });
      const qb = [], qr = []; for(let i = 0; i <= 200; i++){ const l = Math.log10(20) * i / 200; qb.push([G.X(l), G.Yc(3 * l)]); qr.push([G.X(l), G.Yc(10 / 3 * l)]); }
      courbe(f, qb, 'sk-chap', 2.4); courbe(f, qr, 'sk-accent', 2, '6 4');
      const lb = Math.pow(P.r, 3), lr = Math.pow(P.r, 10 / 3), h = L => 1e6 * L / (60 * P.N);
      el('circle', { cx: G.X(Math.log10(P.r)), cy: G.Yc(Math.log10(lb)), r: 5, class: 'fl-chap' }); el('circle', { cx: G.X(Math.log10(P.r)), cy: G.Yc(Math.log10(lr)), r: 5, class: 'fl-accent' });
      texte(f.svg, 12, 22, N ? 'billes : ' + nb(lb, lb < 10 ? 1 : 0) + ' Mtr, ' + nb(h(lb), 0) + ' h' : 'billes : L10 = (C/P)³ = ' + nb(lb, lb < 10 ? 1 : 0) + ' millions de tours, soit ' + nb(h(lb), 0) + ' h à ' + nb(P.N, 0) + ' tr/min', { class: 'lab-b lab-chap' });
      texte(f.svg, 12, 40, N ? 'rouleaux (tirets) : ' + nb(lr, lr < 10 ? 1 : 0) + ' Mtr, ' + nb(h(lr), 0) + ' h' : 'rouleaux (tirets) : L10 = (C/P) à la puissance 10/3 = ' + nb(lr, lr < 10 ? 1 : 0) + ' millions de tours (' + nb(h(lr), 0) + ' h)', { class: 'lab-accent' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cpl-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'arc';
    const P = {};
    const CTRL = { arc: ['Lg', 'dd', 'ff', 'Q'], palier: ['xF', 'Fr', 'Fa', 'Nr', 'Cc', 'fixe'], couple: ['tech', 'Cn', 'dar', 'lc', 'padm', 'pf'] };
    const TOUS = ['Lg', 'dd', 'ff', 'Q', 'xF', 'Fr', 'Fa', 'Nr', 'Cc', 'fixe', 'tech', 'Cn', 'dar', 'lc', 'padm', 'pf'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('Lg-val').textContent = nb(P.Lg, 0) + ' mm'; $('dd-val').textContent = nb(P.dd, 0) + ' mm'; $('ff-val').textContent = nb(P.ff, 2); $('Q-val').textContent = nb(P.Q, 0) + ' N';
      $('xF-val').textContent = nb(P.xF, 0) + ' mm'; $('Fr-val').textContent = nb(P.Fr, 0) + ' N'; $('Fa-val').textContent = nb(P.Fa, 0) + ' N'; $('Nr-val').textContent = nb(P.Nr, 0) + ' tr/min'; $('Cc-val').textContent = nb(P.Cc, 1) + ' kN';
      $('Cn-val').textContent = nb(P.Cn, 0) + ' N·m'; $('dar-val').textContent = nb(P.dar, 0) + ' mm'; $('lc-val').textContent = nb(P.lc, 0) + ' mm'; $('padm-val').textContent = nb(P.padm, 0) + ' MPa'; $('pf-val').textContent = nb(P.pf, 0) + ' MPa';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(mode === 'couple' && ((c === 'lc' || c === 'padm') && P.tech !== 'clav' || c === 'pf' && P.tech !== 'fret')) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 4, 0, TAU); ctx.fill(); };
    // clavettes parallèles usuelles (b × h) selon le diamètre de l'arbre
    const CLAV = [[17, 22, 6, 6], [22, 30, 8, 7], [30, 38, 10, 8], [38, 44, 12, 8], [44, 50, 14, 9], [50, 58, 16, 10], [58, 65, 18, 11], [65, 75, 20, 12], [75, 85, 22, 14]];
    let t0 = performance.now(), boucle = null;

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;
      if(mode !== 'arc' && boucle){ cancelAnimationFrame(boucle); boucle = null; }

      if(mode === 'arc'){
        const r = 2 * P.ff * P.dd / P.Lg, arc = r >= 1, F = arc ? Infinity : P.Q / (1 - r), N2 = arc ? Infinity : F * P.dd / P.Lg;
        // coulisseau animé (avance s'il n'est pas arc-bouté)
        const s = Math.min(2.2, (W - 260) / (P.Lg + 160)), x0 = 80, y0 = compact ? 110 : 140, Lp = P.Lg * s, ep = 40, jeu = 5;
        const dep = arc ? 0 : ((performance.now() - t0) / 1000 * 40) % 120;
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.15; ctx.fillRect(x0 - 30, y0 - ep / 2 - jeu - 12, Lp + 230, 12); ctx.fillRect(x0 - 30, y0 + ep / 2 + jeu, Lp + 230, 12); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(x0 + dep + Lp / 2, y0); ctx.rotate(-Math.atan2(jeu, Lp)); ctx.fillStyle = T.chap; ctx.globalAlpha = 0.75; ctx.fillRect(-Lp / 2, -ep / 2, Lp, ep); ctx.globalAlpha = 1; ctx.restore();
        const yF = y0 - Math.min(90, P.dd * s * 0.5);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + dep + 3, y0 - ep / 2); ctx.lineTo(x0 + dep + 3, yF); ctx.stroke();
        I.fleche(ctx, x0 + dep - 60, yF, x0 + dep - 6, yF, C.accent, 2.6, 10); txt(ctx, 'F', x0 + dep - 66, yF, C.accent, 'right', 14, true);
        ligne(ctx, [[x0 + dep - 30, yF], [x0 + dep - 30, y0]], C.muted, 1, [3, 3]); txt(ctx, 'd', x0 + dep - 26, (yF + y0) / 2, C.ink, 'left', 13);
        I.fleche(ctx, x0 + dep + Lp + 70, y0, x0 + dep + Lp + 6, y0, C.amber, 2.4, 9); txt(ctx, 'Q', x0 + dep + Lp + 76, y0, C.amber, 'left', 14, true);
        if(arc) txt(ctx, 'arc-bouté : le coulisseau ne bouge plus', x0, y0 + ep / 2 + 50, C.accent2, 'left', 14, true);
        // F/Q en fonction de d
        const g = { x: gx, y: y0 + ep / 2 + 80, l: W - gx - 18, h: H - y0 - ep / 2 - 120 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 250, ymin: 1, ymax: 8, nx: 5, ny: 7, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: 'effort nécessaire F/Q', titreX: 'd (mm)' });
        const q = []; for(let i = 0; i <= 250; i++){ const rr = 2 * P.ff * i / P.Lg; if(rr < 0.875) q.push([G.X(i), G.Y(1 / (1 - rr))]); } ligne(ctx, q, T.chap, 2.4);
        const dl = P.Lg / (2 * P.ff); if(dl < 250) ligne(ctx, [[G.X(dl), g.y], [G.X(dl), g.y + g.h]], C.accent2, 1.4, [5, 4]);
        if(!arc && 1 / (1 - r) <= 8) point(ctx, G.X(P.dd), G.Y(1 / (1 - r)), C.accent, 6);
        badge(arc ? 'Arc-boutement : L ≤ 2 f d, aucun effort moteur ne fait avancer le coulisseau' : r > 0.6 ? 'Guidage à la limite : l\'effort nécessaire est déjà ' + nb(1 / (1 - r), 1) + ' fois la charge' : 'Pas d\'arc-boutement : L > 2 f d avec de la marge', arc || r > 0.6 ? 'critique' : '');
        info([['Rapport 2 f d / L', nb(r, 3)], ['Effort moteur F = Q/(1 − 2fd/L)', arc ? 'infini' : nb(F, 0) + ' N'], ['Actions normales N = F d / L', arc ? '—' : nb(N2, 0) + ' N'], ['Longueur minimale 2 f d', nb(2 * P.ff * P.dd, 0) + ' mm']]);
        dessiner.etat = { mode, arc };
        if(!arc && !boucle && !I.moinsDAnimations()){ const tic = () => { boucle = null; if(mode === 'arc' && I.affiche(canvas)){ dessiner(); } }; boucle = requestAnimationFrame(tic); }
      }

      if(mode === 'palier'){
        // arbre sur deux rigides à billes A (x = 0) et B (x = 200 mm), effort radial Fr en x, axial Fa ; e = 0,3, X = 0,56, Y = 1,5
        const Lab = 200, x = P.xF, RB = P.Fr * x / Lab, RA = P.Fr - RB, fixeA = P.fixe === 'A';
        const Peq = (Fr, Fa) => Fa > 0 && Fa / Math.max(Fr, 1e-9) > 0.3 ? 0.56 * Fr + 1.5 * Fa : Fr;
        const PA = Peq(Math.abs(RA), fixeA ? P.Fa : 0), PB = Peq(Math.abs(RB), fixeA ? 0 : P.Fa);
        const L10 = Pp => Math.pow(1000 * P.Cc / Math.max(Pp, 1), 3), Lh = Pp => 1e6 * L10(Pp) / (60 * P.Nr);
        // schéma
        const y0 = 100, x0 = gx + 20, l = W - x0 - 60, X = v => x0 + l * v / Lab;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 - 20, y0); ctx.lineTo(x0 + l + 20, y0); ctx.stroke();
        [['A', 0, fixeA], ['B', Lab, !fixeA]].forEach(([n, xp, fx]) => { ctx.fillStyle = fx ? T.chap : C.muted; ctx.fillRect(X(xp) - 12, y0 + 6, 24, 18); ctx.fillRect(X(xp) - 12, y0 - 24, 24, 18); txt(ctx, n + (fx ? ' (fixe)' : ' (libre)'), X(xp), y0 + 40, fx ? T.chap : C.muted, 'center', 13, true); });
        I.fleche(ctx, X(x), y0 - 70, X(x), y0 - 8, C.accent, 2.6, 10); txt(ctx, 'Fr = ' + nb(P.Fr, 0) + ' N', X(x) + 8, y0 - 60, C.accent, 'left', 13, true);
        if(P.Fa > 0){ I.fleche(ctx, x0 + l + 70, y0, x0 + l + 24, y0, C.amber, 2.4, 9); txt(ctx, 'Fa', x0 + l + 50, y0 - 14, C.amber, 'center', 13, true); }
        I.fleche(ctx, X(0), y0 + 80, X(0), y0 + 80 - Math.min(60, 60 * Math.abs(RA) / Math.max(P.Fr, 1)), C.green, 2.2, 8); I.fleche(ctx, X(Lab), y0 + 80, X(Lab), y0 + 80 - Math.min(60, 60 * Math.abs(RB) / Math.max(P.Fr, 1)), C.green, 2.2, 8);
        // durées de vie : barres (échelle logarithmique d'heures)
        const g = { x: gx, y: y0 + 120, l: W - gx - 18, h: H - y0 - 160 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 6, ymin: 0, ymax: 3, nx: 6, ny: 3, fmtX: v => '10' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'][v], fmtY: null, titreY: 'durée de vie L10h en heures (échelle logarithmique)' });
        [['A', PA, 2.1], ['B', PB, 0.9]].forEach(([n, Pp, yb]) => { const v = Math.max(0, Math.min(6, Math.log10(Lh(Pp)))); ctx.fillStyle = Lh(Pp) < 20000 ? C.accent2 : C.green; ctx.globalAlpha = 0.7; ctx.fillRect(g.x, G.Y(yb + 0.35), G.X(v) - g.x, G.Y(yb - 0.35) - G.Y(yb + 0.35)); ctx.globalAlpha = 1; txt(ctx, n + ' : ' + nb(Lh(Pp), 0) + ' h', g.x + 8, G.Y(yb), C.ink, 'left', 13, true); });
        ligne(ctx, [[G.X(Math.log10(20000)), g.y], [G.X(Math.log10(20000)), g.y + g.h]], C.muted, 1.2, [4, 3]); txt(ctx, '20 000 h', G.X(Math.log10(20000)) + 4, g.y + 12, C.muted, 'left', 12);
        const fixeMoins = (fixeA && Math.abs(RA) <= Math.abs(RB)) || (!fixeA && Math.abs(RB) <= Math.abs(RA));
        const ens = Math.pow(0.9, 2);
        badge(P.Fa > 0 && !fixeMoins ? 'Le roulement fixe (qui reprend tout l\'effort axial) devrait être le moins chargé radialement' : 'Montage fixe + libre : l\'arbre peut se dilater sans charger axialement les roulements', P.Fa > 0 && !fixeMoins ? 'critique' : '');
        info([['Réactions radiales A et B', nb(Math.abs(RA), 0) + ' N ; ' + nb(Math.abs(RB), 0) + ' N'], ['Charges équivalentes P = X Fr + Y Fa', nb(PA, 0) + ' N ; ' + nb(PB, 0) + ' N'], ['Durées L10 (millions de tours)', nb(L10(PA), 0) + ' ; ' + nb(L10(PB), 0)], ['Durées L10h', nb(Lh(PA), 0) + ' h ; ' + nb(Lh(PB), 0) + ' h'], ['Probabilité que les deux atteignent L10', nb(100 * ens, 0) + ' %']]);
        dessiner.etat = { mode, PA, PB };
      }

      if(mode === 'couple'){
        const d = P.dar, Cn = P.Cn;
        if(P.tech === 'clav'){
          const cl = CLAV.find(c => d > c[0] && d <= c[1]) || CLAV[CLAV.length - 1], b = cl[2], h = cl[3], l = P.lc;
          const p = 4 * Cn * 1000 / (d * h * l), tau = 2 * Cn * 1000 / (d * b * l), lmin = 4 * Cn * 1000 / (d * h * P.padm);
          // coupe : arbre, moyeu, clavette ; jauges
          const R = compact ? 48 : 80, cx = compact ? W / 2 : W * 0.28, cy = compact ? 30 + 1.9 * R : 170, k = R / (d / 2);
          ctx.fillStyle = C.muted; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
          ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R * 1.9, 0, TAU); ctx.stroke();
          ctx.fillStyle = T.chap; ctx.fillRect(cx - b / 2 * k, cy - R - h / 2 * k, b * k, h * k);
          txt(ctx, 'arbre Ø ' + nb(d, 0), cx, cy + 10, C.ink, 'center', 13, true); txt(ctx, 'moyeu', cx, cy + R * 1.5, C.muted, 'center', 13);
          txt(ctx, 'clavette ' + b + ' × ' + h, cx + b * k + 10, cy - R - h * k, T.chap, 'left', 13, true);
          const gx2 = compact ? gx : W * 0.55, gy2 = compact ? cy + R * 2 + 40 : 60, gl = compact ? W - gx - 20 : W * 0.42;
          [['matage p', p, P.padm, 'MPa'], ['cisaillement τ', tau, 0.5 * P.padm * 1.2, 'MPa']].forEach(([n, v, adm, u], i) => {
            const y = gy2 + i * 70, frac = Math.min(1.4, v / adm); ctx.fillStyle = C.muted; ctx.globalAlpha = 0.15; ctx.fillRect(gx2, y, gl, 24); ctx.globalAlpha = 1;
            ctx.fillStyle = frac > 1 ? C.accent2 : C.green; ctx.fillRect(gx2, y, gl * frac / 1.4, 24); ligne(ctx, [[gx2 + gl / 1.4, y - 4], [gx2 + gl / 1.4, y + 28]], C.ink, 1.6);
            txt(ctx, n + ' = ' + nb(v, 1) + ' ' + u + ' (admissible ' + nb(adm, 0) + ')', gx2, y + 40, C.ink, 'left', 13, true); });
          badge(p > P.padm ? 'Matage excessif : allonger la clavette (ou deux clavettes, ou des cannelures)' : 'Clavette acceptable : le matage est presque toujours dimensionnant', p > P.padm ? 'critique' : '');
          info([['Section normalisée b × h', b + ' × ' + h + ' mm (arbre de ' + nb(d, 0) + ' mm)'], ['Effort tangentiel F = 2C/d', nb(2 * Cn * 1000 / d, 0) + ' N'], ['Pression de matage p = 4C/(d h ℓ)', nb(p, 1) + ' MPa'], ['Contrainte de cisaillement τ = 2C/(d b ℓ)', nb(tau, 1) + ' MPa'], ['Longueur utile minimale', nb(lmin, 1) + ' mm' + (lmin > 1.5 * d ? ' (> 1,5 d : changer de solution)' : '')]]);
        } else {
          // frettage : f = 0,15, portée D = d, longueur L = 1,2 d
          const f2 = 0.15, D = d / 1000, L = 1.2 * D, pp = P.pf * 1e6, Cmax = Math.PI / 2 * f2 * pp * D * D * L, Fax = f2 * pp * Math.PI * D * L;
          const g = { x: gx, y: 40, l: W - gx - 18, h: H - 90 };
          const G = I.graphe(T, g, { xmin: 0, xmax: 120, ymin: 0, ymax: Math.max(Cn * 1.5, Math.PI / 2 * f2 * 120e6 * D * D * L) , nx: 4, ny: 4, fmtX: v => nb(v, 0) + ' MPa', fmtY: v => nb(v, 0), titreY: 'couple transmissible (N·m), portée Ø d × 1,2 d, f = 0,15', titreX: 'p' });
          ligne(ctx, [[G.X(0), G.Y(0)], [G.X(120), G.Y(Math.PI / 2 * f2 * 120e6 * D * D * L)]], T.chap, 2.4);
          ligne(ctx, [[g.x, G.Y(Cn)], [g.x + g.l, G.Y(Cn)]], C.amber, 1.6, [6, 4]); txt(ctx, 'couple à transmettre', g.x + 8, G.Y(Cn) - 10, C.amber, 'left', 12, true);
          point(ctx, G.X(P.pf), G.Y(Cmax), Cmax >= Cn ? C.green : C.accent2, 6);
          badge(Cmax >= Cn ? 'Frettage suffisant : pas de rainure, pas de jeu, glissement possible en cas de surcharge' : 'Capacité insuffisante : augmenter le serrage, la portée ou le diamètre', Cmax >= Cn ? '' : 'critique');
          info([['Couple maximal C = (π/2) f p D² L', nb(Cmax, 0) + ' N·m'], ['Effort axial maximal f p π D L', nb(Fax / 1000, 1) + ' kN'], ['Coefficient de sécurité', nb(Cmax / Cn, 2)], ['Pression nécessaire', nb(Cn / (Math.PI / 2 * f2 * D * D * L) / 1e6, 1) + ' MPa']]);
        }
        dessiner.etat = { mode };
      }
    }
    window.drawCpl = dessiner;

    document.querySelectorAll('#cpl-simu [data-cpl-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.cplMode;
      document.querySelectorAll('#cpl-simu [data-cpl-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#cpl-simu .sim-controls input, #cpl-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
