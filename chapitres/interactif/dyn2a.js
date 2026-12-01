/* ===== Cinétique et dynamique du solide en 3D, 2ᵉ année (dyn2a, préfixe dy2) =====
   Schémas interactifs du cours (§4 : théorème de Huygens, moment d'inertie autour d'un axe parallèle à un axe
   central, minimal en G ; §9 : disque calé de travers, moment dynamique tournant et efforts dans les paliers) et
   simulateur « Dynamique du solide » (drawDy2) : matrices d'inertie des solides usuels en G et en un point O
   (Huygens généralisé), équilibrage statique et dynamique d'un rotor (balourds, efforts tournants dans les
   paliers, masses de correction dans deux plans), couple gyroscopique (disque en rotation propre porté par un
   bras en précession, toupie). Socle : chapitres/interactif/commun.js (moteur 3D). */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci;
  const moins = t => String(t).replace(/-/g, '−');
  const add = (a, b) => a.map((x, i) => x + b[i]), mul = (a, k) => a.map(x => x * k);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norme = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => mul(a, 1 / (norme(a) || 1));

  /* ================= Schémas du cours ================= */

  /* §4 — Huygens : J(Δ) = J(G) + m d² pour un pavé, axe Δ parallèle à l'axe vertical passant par G */
  I.figure('dy2-huygens', {
    titre: 'Théorème de Huygens : le moment d\'inertie croît comme m d² quand l\'axe s\'éloigne de G',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: -32, el: 20, f: 66, fEtroit: 54, dy: 34 },
    reglages: [{ id: 'd', lib: 'Distance d entre Δ et l\'axe passant par G', min: 0, max: 0.3, pas: 0.005, val: 0.12, fmt: v => nb(1000 * v, 0) + ' mm' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, m = 3, a = 0.3, b = 0.12, c = 0.18, k = 6;   // pavé 300 × 120 × 180 mm (axes x, y vertical, z)
      const JG = m * (a * a + c * c) / 12, J = JG + m * P.d * P.d, sh = N ? 0 : -1.4;
      const S = p => [p[0] * k + sh, p[1] * k, p[2] * k], pr = [];
      const coins = []; [-1, 1].forEach(sx => [-1, 1].forEach(sy => [-1, 1].forEach(sz => coins.push([sx * a / 2, sy * b / 2, sz * c / 2]))));
      for(let i = 0; i < 8; i++) for(let j = i + 1; j < 8; j++){ const d = coins[i].map((x, q) => Math.abs(x - coins[j][q]) > 1e-9 ? 1 : 0); if(d[0] + d[1] + d[2] === 1) pr.push({ k: 'seg', a: S(coins[i]), b: S(coins[j]), c: 'ink', l: 1.6 }); }
      pr.push({ k: 'poly', pts: [[-a / 2, b / 2, -c / 2], [a / 2, b / 2, -c / 2], [a / 2, b / 2, c / 2], [-a / 2, b / 2, c / 2]].map(S), c: 'chap', a: 0.15 });
      pr.push({ k: 'seg', a: S([0, -0.25, 0]), b: S([0, 0.27, 0]), c: 'accent2', l: 1.6, tiret: true });
      pr.push({ k: 'pt', p: S([0, 0, 0]), r: 5, c: 'accent2' }); pr.push({ k: 'txt', p: S([0, 0, 0]), t: 'G', c: 'accent2', gras: true, dx: -14, dy: 4 });
      pr.push({ k: 'seg', a: S([P.d, -0.25, 0]), b: S([P.d, 0.29, 0]), c: 'accent', l: 2.6, fleche: true, tete: 10 });
      pr.push({ k: 'txt', p: S([P.d, 0.3, 0]), t: 'Δ', c: 'accent', gras: true, dx: 6, dy: -2 });
      pr.push({ k: 'seg', a: S([0, -0.2, 0]), b: S([P.d, -0.2, 0]), c: 'ink', l: 1.2 });
      pr.push({ k: 'txt', p: S([P.d / 2, -0.2, 0]), t: 'd', c: 'ink', it: true, dy: 16, ancre: 'middle' });
      f.scene(pr);
      // J(d) : parabole, minimum en d = 0
      const g = N ? { x: 50, y: 290, l: f.W - 70, h: 100 } : { x: 360, y: 90, l: f.W - 380, h: 170 }, X = d => g.x + g.l * d / 0.3, Yj = j => g.y + g.h - g.h * j / (JG + m * 0.09);
      el('line', { x1: g.x, y1: g.y + g.h, x2: g.x + g.l, y2: g.y + g.h, class: 'sk-axis' }); el('line', { x1: g.x, y1: g.y + g.h, x2: g.x, y2: g.y - 4, class: 'sk-axis' });
      const q = []; for(let i = 0; i <= 60; i++){ const d = 0.3 * i / 60; q.push([X(d), Yj(JG + m * d * d)]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', fill: 'none', 'stroke-width': 2.2 });
      el('circle', { cx: X(P.d), cy: Yj(J), r: 5.5, class: 'fl-accent' });
      texte(f.svg, g.x + 4, g.y - 8, 'J(Δ) (kg·m²)', { class: 'lab-muted' }); texte(f.svg, g.x + g.l, g.y + g.h + 16, 'd', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, 12, 22, 'J(Δ) = J(G) + m d² = ' + nb(JG, 4) + ' + ' + nb(m * P.d * P.d, 4) + ' = ' + nb(J, 4) + ' kg·m²', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'pavé de 3 kg, 300 × 120 × 180 mm' : 'pavé de 3 kg (300 × 120 × 180 mm) ; axe vertical : minimal quand Δ passe par G', { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — disque calé de travers : moment dynamique (C − A) ω² sin α cos α perpendiculaire à l'axe, tournant */
  I.figure('dy2-equilibrage', {
    titre: 'Disque calé de travers : un moment dynamique tourne avec l\'arbre et charge les paliers',
    vue: [560, 320], vueEtroite: [360, 380],
    troisD: { az: -28, el: 18, f: 95, fEtroit: 70, dy: 16 },
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'al', lib: 'Inclinaison α du disque', min: 0, max: 10, pas: 0.5, val: 4, fmt: v => nb(v, 1) + '°' },
      { id: 'N', lib: 'Vitesse de rotation', min: 300, max: 3000, pas: 50, val: 1500, fmt: v => nb(v, 0) + ' tr/min' }
    ],
    dessiner(f){
      const { P, texte } = f, N = f.etroit, th = f.t * 1.5, al = P.al * Math.PI / 180, m = 5, R = 0.15, L = 0.3, w = P.N * TAU / 60;
      const A = m * R * R / 4, Cc = m * R * R / 2, d = (Cc - A) * w * w * Math.sin(al) * Math.cos(al);
      // repère du monde : arbre selon x ; normale du disque inclinée de α, tournant avec l'arbre (exagérée ×3 pour la vue)
      const ae = Math.min(30, 3 * P.al) * Math.PI / 180, n = [Math.cos(ae), Math.sin(ae) * Math.cos(th), Math.sin(ae) * Math.sin(th)];
      const u = unit(cross(n, [0, 0, 1])), v2 = cross(n, u), Rd = 1.0, pr = [];
      pr.push({ k: 'seg', a: [-2, 0, 0], b: [2, 0, 0], c: 'ink', l: 3 });
      const disque = []; for(let i = 0; i <= 48; i++){ const p = TAU * i / 48; disque.push(add(mul(u, Rd * Math.cos(p)), mul(v2, Rd * Math.sin(p)))); }
      pr.push({ k: 'poly', pts: disque, c: 'chap', a: 0.22 }); pr.push({ k: 'ligne', pts: disque, c: 'chap', l: 2 });
      pr.push({ k: 'seg', a: [0, 0, 0], b: mul(n, 1.4), c: 'chap', l: 2, fleche: true, tete: 8 }); pr.push({ k: 'txt', p: mul(n, 1.5), t: 'z₂', c: 'chap', gras: true });
      [[-1.6, 'P'], [1.6, 'Q']].forEach(([x, l]) => { pr.push({ k: 'seg', a: [x, -0.25, 0], b: [x, 0.25, 0], c: 'ink', l: 6 }); pr.push({ k: 'txt', p: [x, -0.45, 0], t: l, c: 'ink', gras: true, ancre: 'middle' }); });
      // moment dynamique (perpendiculaire à x, tourne avec θ) et efforts des paliers ±F
      const dir = [0, -Math.sin(th), Math.cos(th)], Fq = unit(cross(dir, [1, 0, 0])), sF = 0.3 + 0.9 * Math.min(1, d / 60);
      if(P.al > 0){ pr.push({ k: 'seg', a: [0, 0, 0], b: mul(dir, 0.4 + sF), c: 'accent2', l: 3, fleche: true, tete: 10 }); pr.push({ k: 'txt', p: mul(dir, 0.55 + sF), t: 'δ', c: 'accent2', gras: true });
        pr.push({ k: 'seg', a: [1.6, 0, 0], b: add([1.6, 0, 0], mul(Fq, sF)), c: 'accent', l: 3, fleche: true, tete: 10 });
        pr.push({ k: 'seg', a: [-1.6, 0, 0], b: add([-1.6, 0, 0], mul(Fq, -sF)), c: 'accent', l: 3, fleche: true, tete: 10 }); }
      f.scene(pr);
      texte(f.svg, 12, 22, 'moment dynamique (C − A) ω² sin α cos α = ' + nb(d, 1) + ' N·m', { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'paliers : ±' : 'efforts tournants dans les paliers (à 300 mm) : ±') + nb(d / L, 0) + ' N' + (N ? '' : ' ; disque 5 kg, R = 150 mm'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('dy2-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'inertie', t = 0;
    const P = {}, v = I.vue3D({ az: -32, el: 20 });
    const CTRL = { inertie: ['forme', 'd1', 'd2', 'd3', 'm', 'ga', 'gb', 'gc'], equilibrage: ['m1', 'f1', 'z1', 'm2', 'f2', 'z2', 'Nr', 'corr', 'anim'], gyro: ['md', 'Rd', 'Np', 'Om', 'bras', 'toupie', 'anim'] };
    const TOUS = ['forme', 'd1', 'd2', 'd3', 'm', 'ga', 'gb', 'gc', 'm1', 'f1', 'z1', 'm2', 'f2', 'z2', 'Nr', 'corr', 'Np', 'Om', 'md', 'Rd', 'bras', 'toupie', 'anim'];
    const FORMES = { pave: ['pavé', ['longueur a (selon x)', 'largeur b (selon y)', 'hauteur c (selon z)']], cyl: ['cylindre plein d\'axe z', ['rayon R', 'hauteur h', '']], tube: ['tube d\'axe z', ['rayon extérieur R', 'hauteur h', 'épaisseur e']], sphere: ['sphère', ['rayon R', '', '']], tige: ['tige selon x', ['longueur L', '', '']] };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      const mm = k => { $(k + '-val').textContent = nb(P[k], 0) + ' mm'; };
      ['d1', 'd2', 'd3', 'ga', 'gb', 'gc', 'z1', 'z2'].forEach(mm);
      const F = FORMES[P.forme][1]; ['d1', 'd2', 'd3'].forEach((k, i) => { $(k + '-lab').textContent = F[i] || '—'; });
      $('m-val').textContent = nb(P.m, 1) + ' kg'; $('m1-val').textContent = nb(P.m1, 0) + ' g (à 50 mm)'; $('m2-val').textContent = nb(P.m2, 0) + ' g (à 50 mm)';
      $('f1-val').textContent = nb(P.f1, 0) + '°'; $('f2-val').textContent = nb(P.f2, 0) + '°'; $('Nr-val').textContent = nb(P.Nr, 0) + ' tr/min'; $('corr-val').textContent = P.corr ? 'oui' : 'non';
      $('md-val').textContent = nb(P.md, 1) + ' kg'; $('Rd-val').textContent = nb(P.Rd, 0) + ' mm'; $('Np-val').textContent = nb(P.Np, 0) + ' tr/min'; $('Om-val').textContent = nb(P.Om, 1) + ' tr/min'; $('bras-val').textContent = nb(P.bras, 0) + ' mm';
      $('toupie-val').textContent = P.toupie ? 'précession libre' : 'imposée'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(!el) return; let vis = CTRL[mode].includes(c); if(mode === 'inertie' && /^d[123]$/.test(c)) vis = !!FORMES[P.forme][1][+c[1] - 1]; if(mode === 'gyro' && c === 'Om') vis = !P.toupie; el.style.display = vis ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    // matrice affichée : [[A, −F, −E], [−F, B, −D], [−E, −D, C]]
    const EXP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const puiss = e => '10' + (e < 0 ? '⁻' : '') + String(Math.abs(e)).split('').map(ch => EXP[+ch]).join('');
    function matrice(ctx, C, x, y, titre, M, col, W){
      if(titre) txt(ctx, titre, x, y, C.ink, 'left', 13, true);
      const mx = Math.max(...M.flat().map(Math.abs), 1e-12), e = Math.floor(Math.log10(mx)), f = Math.pow(10, e);
      const cw = Math.min(80, (W - x - 40) / 3), rh = 24, x0 = x + 14, y0 = y + 26;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0 - 4, y0 - 14); ctx.lineTo(x0 - 10, y0 - 14); ctx.lineTo(x0 - 10, y0 + 2 * rh + 14); ctx.lineTo(x0 - 4, y0 + 2 * rh + 14);
      ctx.moveTo(x0 + 3 * cw - 6, y0 - 14); ctx.lineTo(x0 + 3 * cw, y0 - 14); ctx.lineTo(x0 + 3 * cw, y0 + 2 * rh + 14); ctx.lineTo(x0 + 3 * cw - 6, y0 + 2 * rh + 14); ctx.stroke();
      for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++){ const val = M[i][j] / f; txt(ctx, Math.abs(val) < 1e-9 ? '0' : moins(nb(val, 3)), x0 + cw * j + cw / 2 - 6, y0 + rh * i, Math.abs(val) < 1e-9 ? C.muted : (col || C.ink), 'center', 13); }
      txt(ctx, '× ' + puiss(e) + ' kg·m² (base x, y, z)', x, y0 + 3 * rh, C.muted, 'left', 12);
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 640;
      v.cx = compact ? W / 2 : W * 0.3; v.cy = compact ? H * 0.3 : H / 2 + 10; v.f = Math.min(compact ? W : W * 0.6, compact ? H * 0.55 : H) * 0.3;

      if(mode === 'inertie'){
        const m = P.m, a1 = P.d1 / 1000, a2 = P.d2 / 1000, a3 = P.d3 / 1000; let A, B, Cc, pr = [], ech;
        // matrices principales en G et dessin (axes : x, y horizontaux, z vertical du monde)
        const S = p => [p[0], p[2], -p[1]];
        if(P.forme === 'pave'){ A = m * (a2 * a2 + a3 * a3) / 12; B = m * (a1 * a1 + a3 * a3) / 12; Cc = m * (a1 * a1 + a2 * a2) / 12; ech = 1.6 / Math.max(a1, a2, a3);
          const cs = []; [-1, 1].forEach(sx => [-1, 1].forEach(sy => [-1, 1].forEach(sz => cs.push([sx * a1 / 2, sy * a2 / 2, sz * a3 / 2]))));
          for(let i = 0; i < 8; i++) for(let j = i + 1; j < 8; j++){ const d = cs[i].map((x, q) => Math.abs(x - cs[j][q]) > 1e-12 ? 1 : 0); if(d[0] + d[1] + d[2] === 1) pr.push({ k: 'seg', a: S(cs[i].map(x => x * ech)), b: S(cs[j].map(x => x * ech)), c: 'ink', l: 1.6 }); } }
        else if(P.forme === 'cyl' || P.forme === 'tube'){ const Rr = a1, h = a2, ri = P.forme === 'tube' ? Math.max(0, a1 - a3) : 0;
          A = B = m * ((Rr * Rr + ri * ri) / 4 + h * h / 12); Cc = m * (Rr * Rr + ri * ri) / 2; ech = 1.6 / Math.max(2 * Rr, h);
          [-1, 1].forEach(sz => [Rr, ri].forEach((r, k) => { if(r <= 0) return; const c2 = []; for(let i = 0; i <= 40; i++){ const p = TAU * i / 40; c2.push(S([r * Math.cos(p) * ech, r * Math.sin(p) * ech, sz * h / 2 * ech])); } pr.push({ k: 'ligne', pts: c2, c: k ? 'muted' : 'ink', l: k ? 1.2 : 1.6 }); }));
          [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].forEach(p => pr.push({ k: 'seg', a: S([Rr * Math.cos(p) * ech, Rr * Math.sin(p) * ech, -h / 2 * ech]), b: S([Rr * Math.cos(p) * ech, Rr * Math.sin(p) * ech, h / 2 * ech]), c: 'ink', l: 1.2 })); }
        else if(P.forme === 'sphere'){ A = B = Cc = 2 * m * a1 * a1 / 5; ech = 1.6 / (2 * a1);
          [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(nr => { const u = Math.abs(nr[0]) < 0.9 ? cross(nr, [1, 0, 0]) : cross(nr, [0, 1, 0]), w2 = cross(nr, u), c2 = []; for(let i = 0; i <= 48; i++){ const p = TAU * i / 48; c2.push(S(add(mul(unit(u), a1 * ech * Math.cos(p)), mul(unit(w2), a1 * ech * Math.sin(p))))); } pr.push({ k: 'ligne', pts: c2, c: 'ink', l: 1.4 }); }); }
        else { A = 0; B = Cc = m * a1 * a1 / 12; ech = 1.6 / a1; pr.push({ k: 'seg', a: S([-a1 / 2 * ech, 0, 0]), b: S([a1 / 2 * ech, 0, 0]), c: 'ink', l: 4 }); }
        // axes en G et point O : OG = a x + b y + c z, donc O = G − OG
        const og = [P.ga / 1000, P.gb / 1000, P.gc / 1000], O = mul(og, -ech);
        [[1, 0, 0, 'x'], [0, 1, 0, 'y'], [0, 0, 1, 'z']].forEach(([x, y, z, l]) => { pr.push({ k: 'seg', a: [0, 0, 0], b: S([x * 1.15, y * 1.15, z * 1.15]), c: 'accent2', l: 1.6, fleche: true, tete: 8 }); pr.push({ k: 'txt', p: S([x * 1.25, y * 1.25, z * 1.25]), t: l, c: 'accent2', gras: true });
          pr.push({ k: 'seg', a: S(O), b: S(add(O, [x * 0.6, y * 0.6, z * 0.6])), c: 'accent', l: 1.6, fleche: true, tete: 7 }); });
        pr.push({ k: 'pt', p: [0, 0, 0], r: 5, c: 'accent2' }); pr.push({ k: 'txt', p: [0, 0, 0], t: 'G', c: 'accent2', gras: true, dx: -14, dy: -6 });
        pr.push({ k: 'pt', p: S(O), r: 5, c: 'accent' }); pr.push({ k: 'txt', p: S(O), t: 'O', c: 'accent', gras: true, dx: -14, dy: 14 });
        pr.push({ k: 'seg', a: S(O), b: [0, 0, 0], c: 'accent', l: 1.2, tiret: true });
        I.scene3D(v, pr, T);
        const [a, b, c] = og, MG = [[A, 0, 0], [0, B, 0], [0, 0, Cc]];
        const MO = [[A + m * (b * b + c * c), -m * a * b, -m * a * c], [-m * a * b, B + m * (c * c + a * a), -m * b * c], [-m * a * c, -m * b * c, Cc + m * (a * a + b * b)]];
        const mx = compact ? 14 : W * 0.58, my = compact ? H * 0.6 : 50;
        matrice(ctx, C, mx, my, 'Matrice en G (base principale)', MG, C.accent2, W);
        if(!compact) matrice(ctx, C, mx, my + 140, 'Matrice en O (Huygens généralisé)', MO, C.accent, W);
        else txt(ctx, 'Matrice en O : voir les mesures', mx, my + 120, C.muted, 'left', 12);
        txt(ctx, 'glisser pour tourner la vue', W - 10, H - 12, C.muted, 'right', 12);
        const D = m * b * c, E = m * c * a, F = m * a * b;
        badge(Math.abs(D) + Math.abs(E) + Math.abs(F) < 1e-12 ? 'O sur un axe principal de symétrie : la matrice reste diagonale' : 'O hors des axes de G : des produits d\'inertie apparaissent (D = m b c, E = m c a, F = m a b)');
        info([['Moments en G : A ; B ; C', sci(A, 2) + ' ; ' + sci(B, 2) + ' ; ' + sci(Cc, 2) + ' kg·m²'], ['Moments en O : A₀ ; B₀ ; C₀', sci(MO[0][0], 2) + ' ; ' + sci(MO[1][1], 2) + ' ; ' + sci(MO[2][2], 2) + ' kg·m²'], ['Produits en O : D₀ ; E₀ ; F₀', moins(sci(D, 2)) + ' ; ' + moins(sci(E, 2)) + ' ; ' + moins(sci(F, 2)) + ' kg·m²'], ['Solide', FORMES[P.forme][0] + ', ' + nb(m, 1) + ' kg'], ['Vecteur OG', '(' + [a, b, c].map(x => moins(nb(1000 * x, 0))).join(' ; ') + ') mm']]);
        dessiner.etat = { mode, A, B, C: Cc };
      }

      if(mode === 'equilibrage'){
        // arbre de longueur L entre les paliers P (z = 0) et Q (z = L) ; balourds U = m r (r = 50 mm) dans les plans z₁, z₂
        const L = 0.5, r = 0.05, w = P.Nr * TAU / 60, ph = P.anim ? t * 2 : 0.4;
        const U = [[P.m1 / 1000 * r, P.f1, P.z1 / 1000], [P.m2 / 1000 * r, P.f2, P.z2 / 1000]].map(([u, f, z]) => ({ v: [u * Math.cos(f * Math.PI / 180), u * Math.sin(f * Math.PI / 180)], z }));
        const S0 = U.reduce((s, q) => add(s, q.v), [0, 0]), M0 = U.reduce((s, q) => add(s, mul(q.v, q.z)), [0, 0]);
        // corrections dans deux plans (z = 0,1 L et z = 0,9 L) : somme des balourds et de leurs moments nulle
        const za = 0.1 * L, zb = 0.9 * L, Cb = mul(add(mul(S0, -za), M0), -1 / (zb - za)), Ca = add(mul(S0, -1), mul(Cb, -1));
        const tous = P.corr ? U.concat([{ v: Ca, z: za, corr: true }, { v: Cb, z: zb, corr: true }]) : U;
        const S = tous.reduce((s, q) => add(s, q.v), [0, 0]), M = tous.reduce((s, q) => add(s, mul(q.v, q.z)), [0, 0]);
        const FQ = mul(M, w * w / L), FP = add(mul(S, w * w), mul(FQ, -1));   // efforts des paliers sur l'arbre (opposés) : amplitudes
        const rot = (q, a) => [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)];
        const k = 3.2 / L, Z = z => (z - L / 2) * k, pr = [];
        pr.push({ k: 'seg', a: [Z(-0.05), 0, 0], b: [Z(L + 0.05), 0, 0], c: 'ink', l: 4 });
        [[0, 'P'], [L, 'Q']].forEach(([z, l]) => { pr.push({ k: 'seg', a: [Z(z), -0.3, 0], b: [Z(z), 0.3, 0], c: 'ink', l: 7 }); pr.push({ k: 'txt', p: [Z(z), -0.55, 0], t: l, c: 'ink', gras: true, ancre: 'middle' }); });
        tous.forEach((q, i) => { const d = rot(q.v, ph), n = Math.hypot(...d) || 1, rr = 0.7;
          const disc = []; for(let j = 0; j <= 40; j++){ const p = TAU * j / 40; disc.push([Z(q.z), rr * Math.cos(p), rr * Math.sin(p)]); }
          pr.push({ k: 'ligne', pts: disc, c: q.corr ? 'green' : 'muted', l: 1.4 });
          if(Math.hypot(...q.v) > 1e-9){ pr.push({ k: 'pt', p: [Z(q.z), rr * d[0] / n, rr * d[1] / n], r: 4 + 4 * Math.min(1, Math.hypot(...q.v) / 0.005), c: q.corr ? 'green' : 'accent' }); } });
        const sF = f => 0.45 + 1.0 * Math.min(1, f / 200);
        [[0, FP], [L, FQ]].forEach(([z, F]) => { const d = rot(F, ph), n = Math.hypot(...d); if(n > 1e-6) pr.push({ k: 'seg', a: [Z(z), 0, 0], b: [Z(z), d[0] / n * sF(n), d[1] / n * sF(n)], c: 'accent2', l: 3, fleche: true, tete: 10 }); });
        v.f = Math.min(compact ? W : W * 0.62, compact ? H * 0.55 : H) * 0.26; v.cx = compact ? W / 2 : W * 0.34;
        I.scene3D(v, pr, T);
        // vue en bout : balourds et balourd résultant
        const ex = compact ? W - 80 : W * 0.82, ey = compact ? H * 0.75 : H * 0.36, er = compact ? 60 : 90, um = Math.max(1e-6, ...tous.map(q => Math.hypot(...q.v)), Math.hypot(...S));
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.stroke();
        tous.forEach(q => { const d = rot(q.v, ph); I.fleche(ctx, ex, ey, ex + d[0] / um * er, ey - d[1] / um * er, q.corr ? C.green : C.accent, 2, 8); });
        const ds = rot(S, ph); if(Math.hypot(...S) > 1e-9) I.fleche(ctx, ex, ey, ex + ds[0] / um * er, ey - ds[1] / um * er, C.ink, 2.6, 10);
        txt(ctx, 'vue en bout : balourds (rouge), résultant (noir)', ex, ey + er + 18, C.muted, 'center', 12);
        const nS = Math.hypot(...S0), nM = Math.hypot(...M0);
        const stat = Math.hypot(...S) < 1e-7, dyn = stat && Math.hypot(...M) < 1e-8;
        badge(dyn ? 'Rotor équilibré statiquement et dynamiquement : aucun effort tournant dans les paliers' : stat ? 'Équilibré statiquement seulement : G est sur l\'axe, mais un couple tournant charge encore les paliers' : 'Balourd : G hors de l\'axe, efforts tournants dans les paliers', dyn ? '' : 'critique');
        const deg = q => (Math.atan2(q[1], q[0]) * 180 / Math.PI + 360) % 360;
        info([['Balourd statique |Σ m r|', nb(1e6 * nS, 0) + ' g·mm'], ['Balourd de couple |Σ m r z|', nb(1e9 * nM, 0) + ' g·mm²'], ['Efforts tournants en P ; Q', nb(Math.hypot(...FP), 0) + ' N ; ' + nb(Math.hypot(...FQ), 0) + ' N'], ['Correction plan 1 (0,1 L, à 50 mm)', nb(1e6 * Math.hypot(...Ca) / 50, 1) + ' g à ' + nb(deg(Ca), 0) + '°'], ['Correction plan 2 (0,9 L, à 50 mm)', nb(1e6 * Math.hypot(...Cb) / 50, 1) + ' g à ' + nb(deg(Cb), 0) + '°']]);
        dessiner.etat = { mode, stat, dyn };
      }

      if(mode === 'gyro'){
        // disque (rotation propre ωp autour du bras) porté par un bras de longueur l tournant à Ω autour de la verticale
        const m = P.md, R = P.Rd / 1000, l = P.bras / 1000, wp = P.Np * TAU / 60, Cd = m * R * R / 2, g = 9.81;
        const Om = P.toupie ? m * g * l / (Cd * wp) : P.Om * TAU / 60, ps = P.anim ? t * Math.min(2, Math.max(0.3, Om)) : 0.6;
        const br = [Math.cos(ps), 0, -Math.sin(ps)], Lb = 1.5, pr = [];
        pr.push({ k: 'seg', a: [0, -1.2, 0], b: [0, 1.5, 0], c: 'ink', l: 2.4 }); pr.push({ k: 'txt', p: [0, 1.6, 0], t: 'axe de précession', c: 'muted', ancre: 'middle' });
        pr.push({ k: 'seg', a: [0, 0, 0], b: mul(br, Lb), c: 'ink', l: 4 });
        const u = [0, 1, 0], w2 = cross(br, u), Rr = 0.8, cdisc = mul(br, Lb), disc = [];
        for(let i = 0; i <= 48; i++){ const p = TAU * i / 48; disc.push(add(cdisc, add(mul(u, Rr * Math.cos(p)), mul(w2, Rr * Math.sin(p))))); }
        pr.push({ k: 'poly', pts: disc, c: 'chap', a: 0.2 }); pr.push({ k: 'ligne', pts: disc, c: 'chap', l: 2 });
        const tp = t * 6; pr.push({ k: 'seg', a: cdisc, b: add(cdisc, add(mul(u, Rr * Math.cos(tp)), mul(w2, Rr * Math.sin(tp)))), c: 'chap', l: 2 });
        // vecteurs : σ (rotation propre, le long du bras), Ω (vertical), moment Ω ∧ σ (horizontal, perpendiculaire au bras)
        pr.push({ k: 'seg', a: cdisc, b: add(cdisc, mul(br, 1.0)), c: 'accent2', l: 3, fleche: true, tete: 10 }); pr.push({ k: 'txt', p: add(cdisc, mul(br, 1.15)), t: 'σ = C ωp', c: 'accent2', gras: true });
        pr.push({ k: 'seg', a: [0, 0, 0], b: [0, 1.1, 0], c: 'green', l: 3, fleche: true, tete: 10 }); pr.push({ k: 'txt', p: [0.12, 1.1, 0], t: 'Ω', c: 'green', gras: true });
        const mom = unit(cross([0, 1, 0], br)); pr.push({ k: 'seg', a: [0, 0, 0], b: mul(mom, 1.0), c: 'accent', l: 3, fleche: true, tete: 10 }); pr.push({ k: 'txt', p: mul(mom, 1.15), t: 'Ω ∧ σ', c: 'accent', gras: true });
        if(P.toupie) pr.push({ k: 'seg', a: cdisc, b: add(cdisc, [0, -0.9, 0]), c: 'ink', l: 2, fleche: true, tete: 9 });
        v.cx = compact ? W / 2 : W * 0.42; v.f = Math.min(W, H) * (compact ? 0.24 : 0.22);
        I.scene3D(v, pr, T);
        const Mg = Cd * wp * Om;
        txt(ctx, 'glisser pour tourner la vue', W - 10, H - 12, C.muted, 'right', 12);
        badge(P.toupie ? 'Précession libre : le poids fournit le couple Ω ∧ σ ; plus la rotation propre est rapide, plus la précession est lente' : 'Pour faire tourner l\'axe du disque, il faut un couple Ω ∧ σ, perpendiculaire au bras : c\'est le couple gyroscopique');
        info([['Moment cinétique propre C ωp', nb(Cd * wp, 3) + ' kg·m²/s'], [P.toupie ? 'Précession libre Ω = m g l /(C ωp)' : 'Vitesse de précession Ω', nb(Om, 3) + ' rad/s (' + nb(Om * 60 / TAU, 1) + ' tr/min)'], ['Couple nécessaire C ωp Ω', nb(Mg, 2) + ' N·m'], ['Couple du poids m g l', nb(m * g * l, 2) + ' N·m'], ['Inertie du disque C = m R²/2', sci(Cd, 2) + ' kg·m²']]);
        dessiner.etat = { mode, Mg, Om };
      }
    }
    window.drawDy2 = dessiner;
    v.attacher(canvas, () => dessiner());
    document.querySelectorAll('#dy2-simu [data-dy2-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.dy2Mode; t = 0;
      document.querySelectorAll('#dy2-simu [data-dy2-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#dy2-simu .sim-controls input, #dy2-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode !== 'inertie' && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
