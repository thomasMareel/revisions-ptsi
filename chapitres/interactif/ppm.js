/* ===== Triptyque produit–procédé–matériau, 2ᵉ année (ppm, préfixe ppm) =====
   Schémas interactifs du cours (§2 : courbes de Wöhler, acier avec limite d'endurance et alliage d'aluminium
   sans palier ; §3-§4 : diagramme d'Ashby E–ρ et droite d'indice de pente 1, 2 ou 3 ; §6 : force de
   fermeture d'une presse à injecter et temps de refroidissement) et simulateur « Choisir un matériau et un
   procédé » (drawPpm) : masse et coût d'une pièce selon l'indice de performance (tirant, poutre, plaque,
   résistance) pour une douzaine de matériaux, puissance de coupe et état de surface en tournage, coût unitaire
   de trois procédés selon la taille de la série. Propriétés des matériaux : ordres de grandeur arrondis
   (positions approximatives, comme dans le cours) ; coûts inventés. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); if(o.fy) texte(f.svg, g.x - 5, Y(v) + 4, o.fy(v), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }
  // ordres de grandeur : ρ (kg/m³), E (GPa), σf (MPa), prix (€/kg)
  const MAT = [
    ['acier', 7800, 210, 400, 1], ['fonte', 7200, 120, 250, 0.8], ['alliage d\'aluminium', 2700, 70, 250, 3], ['alliage de titane', 4500, 110, 800, 25],
    ['alliage de magnésium', 1800, 45, 180, 4], ['composite carbone-époxy', 1600, 100, 600, 40], ['composite verre-époxy', 1900, 25, 300, 8], ['bois (fil)', 600, 12, 60, 1],
    ['polyamide', 1100, 2.5, 70, 3], ['béton', 2400, 30, 5, 0.1], ['alumine (céramique)', 3900, 380, 300, 20], ['verre', 2500, 70, 50, 1.5]
  ];
  const lg = Math.log10;

  /* §3-§4 — diagramme d'Ashby E–ρ et droite d'indice */
  I.figure('ppm-ashby', {
    titre: 'Diagramme d\'Ashby E–ρ : une droite d\'indice constant sépare les meilleurs matériaux des autres',
    vue: [560, 340], vueEtroite: [360, 470],
    reglages: [
      { id: 'ind', type: 'choix', lib: 'Indice à maximiser', options: [['1', 'E/ρ (tirant)'], ['2', '√E/ρ (poutre)'], ['3', '∛E/ρ (plaque)']], val: '2' },
      { id: 'c', lib: 'Position de la droite (valeur de l\'indice)', min: 0, max: 1, pas: 0.01, val: 0.55, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = +P.ind;
      const g = N ? { x: 50, y: 70, l: 296, h: 330 } : { x: 56, y: 56, l: 300, h: 250 };
      const G = cadre(f, g, { xmin: 2.5, xmax: 4, ymin: 0, ymax: 3, gx: [2.5, 3, 3.5, 4], fx: v => nb(Math.pow(10, v), 0), gy: [0, 1, 2, 3], fy: v => nb(Math.pow(10, v), 0), ty: 'E (GPa)', tx: 'ρ (kg/m³)' });
      // droite : log E = n (log ρ + c') ; c réglé de façon à balayer le diagramme
      const lo = n === 1 ? -3.8 : n === 2 ? -3.9 : -4.1, hi = n === 1 ? -2.1 : n === 2 ? -2.6 : -2.9, k = lo + (hi - lo) * P.c;
      const M = m => lg(m[2]) / n - lg(m[1]);          // log de E^(1/n)/ρ
      const yl = x => n * (x + k);
      el('line', { x1: G.X(2.5), y1: G.Yc(yl(2.5)), x2: G.X(4), y2: G.Yc(yl(4)), class: 'sk-accent2', 'stroke-width': 2, 'stroke-dasharray': '7 4' });
      // étiquettes : nom court et côté (d : droite, g : gauche) avec décalage vertical, pour éviter les chevauchements
      const ETIQ = { 'acier': ['acier', 'd', 0], 'fonte': ['fonte', 'd', 12], 'alliage d\'aluminium': ['aluminium', 'd', 6], 'alliage de titane': ['titane', 'g', -8], 'alliage de magnésium': ['magnésium', 'd', 0],
        'composite carbone-époxy': ['carbone-époxy', 'g', -4], 'composite verre-époxy': ['verre-époxy', 'd', 12], 'bois (fil)': ['bois', 'd', 0], 'polyamide': ['polyamide', 'd', 0], 'béton': ['béton', 'd', -8], 'alumine (céramique)': ['alumine', 'd', 0], 'verre': ['verre', 'g', 10] };
      MAT.forEach(m => { const x = lg(m[1]), y = lg(m[2]), bon = M(m) > k, e = ETIQ[m[0]]; el('circle', { cx: G.X(x), cy: G.Yc(y), r: 6, class: bon ? 'fl-green' : 'fl-muted-soft sk-muted' });
        if(!N || bon) texte(f.svg, G.X(x) + (e[1] === 'd' ? 9 : -9), G.Yc(y) + 4 + e[2], e[0], { class: bon ? 'lab-green' : 'lab-muted', 'text-anchor': e[1] === 'd' ? 'start' : 'end' }); });
      const best = MAT.slice().sort((a, b) => M(b) - M(a)).slice(0, 3).map(m => m[0]);
      texte(f.svg, 12, 22, N ? 'Pente ' + n + ' : au-dessus, indice plus grand' : 'Pente ' + n + ' en échelles logarithmiques : au-dessus de la droite, indice plus grand', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'meilleurs : ' + best.slice(0, 2).join(', ') : 'meilleurs pour cet indice : ' + best.join(', '), { class: 'lab-muted' });
      if(!N){ const x = 380; texte(f.svg, x, 90, n === 1 ? 'tirant : m ∝ ρ/E' : n === 2 ? 'poutre : m ∝ ρ/√E' : 'plaque : m ∝ ρ/∛E', { class: 'lab-b' }); texte(f.svg, x, 112, 'plus la puissance est élevée,', { class: 'lab-muted' }); texte(f.svg, x, 128, 'plus les matériaux légers', { class: 'lab-muted' }); texte(f.svg, x, 144, 'sont favorisés', { class: 'lab-muted' }); texte(f.svg, x, 176, 'valeurs : ordres de grandeur', { class: 'lab-muted' }); }
      return {};
    }
  });

  /* §2 — courbes de Wöhler (allure) */
  const wohler = (mat, Nc) => { const l = lg(Nc); if(mat === 'acier') return l >= 6.3 ? 250 : 600 * Math.pow(10, -(l - 3) * lg(600 / 250) / 3.3); return 400 * Math.pow(10, -(l - 3) * lg(400 / 100) / 5); };
  I.figure('ppm-wohler', {
    titre: 'Courbes de Wöhler : amplitude de contrainte et nombre de cycles à rupture',
    vue: [560, 290], vueEtroite: [360, 400],
    reglages: [{ id: 's', lib: 'Amplitude de contrainte σa', min: 120, max: 550, pas: 5, val: 280, fmt: v => nb(v, 0) + ' MPa' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, g = N ? { x: 50, y: 80, l: 296, h: 260 } : { x: 56, y: 60, l: 490, h: 196 };
      const G = cadre(f, g, { xmin: 3, xmax: 9, ymin: 0, ymax: 650, gx: [3, 4, 5, 6, 7, 8, 9], fx: v => '10' + ['³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'][v - 3], gy: [0, 200, 400, 600], fy: v => nb(v, 0), ty: 'σa (MPa)', tx: 'cycles N' });
      const qa = [], qb = []; for(let i = 0; i <= 200; i++){ const l = 3 + 6 * i / 200; qa.push([G.X(l), G.Y(wohler('acier', Math.pow(10, l)))]); qb.push([G.X(l), G.Y(wohler('alu', Math.pow(10, l)))]); }
      courbe(f, qa, 'sk-chap', 2.4); courbe(f, qb, 'sk-accent', 2.2, '6 4');
      el('line', { x1: g.x, y1: G.Y(P.s), x2: g.x + g.l, y2: G.Y(P.s), class: 'sk-amber', 'stroke-width': 1.4 });
      const inv = mat => { if(mat === 'acier' && P.s <= 250) return Infinity; let a = 3, b = 12; for(let k = 0; k < 50; k++){ const m = (a + b) / 2; if(wohler(mat, Math.pow(10, m)) > P.s) a = m; else b = m; } return Math.pow(10, (a + b) / 2); };
      const na = inv('acier'), nal = inv('alu');
      [[na, 'chap'], [nal, 'accent']].forEach(([n2, c]) => { if(isFinite(n2) && n2 < 1e9) el('circle', { cx: G.X(lg(n2)), cy: G.Y(P.s), r: 5, class: 'fl-' + c }); });
      texte(f.svg, 12, 22, 'acier : ' + (isFinite(na) ? sci(na, 1) + ' cycles' : N ? 'durée illimitée (σa < σD)' : 'durée illimitée (σa sous la limite d\'endurance ≈ 250 MPa)'), { class: 'lab-b lab-chap' });
      texte(f.svg, 12, 40, (N ? 'aluminium (tirets) : ' : 'alliage d\'aluminium (tirets) : ') + sci(nal, 1) + ' cycles' + (N ? '' : ', pas de palier : durée toujours limitée'), { class: 'lab-accent' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ppm-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'indice';
    const P = {};
    const CTRL = { indice: ['obj', 'cout'], coupe: ['matc', 'ap', 'fa', 'vc', 'dia', 'rb', 'pm'], serie: ['ser'] };
    const TOUS = ['obj', 'cout', 'matc', 'ap', 'fa', 'vc', 'dia', 'rb', 'pm', 'ser'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('cout-val').textContent = P.cout ? 'coût' : 'masse'; $('ap-val').textContent = nb(P.ap, 1) + ' mm'; $('fa-val').textContent = nb(P.fa, 2) + ' mm/tr'; $('vc-val').textContent = nb(P.vc, 0) + ' m/min';
      $('dia-val').textContent = nb(P.dia, 0) + ' mm'; $('rb-val').textContent = nb(P.rb, 1) + ' mm'; $('pm-val').textContent = nb(P.pm, 1) + ' kW'; $('ser-val').textContent = nb(Math.round(Math.pow(10, P.ser)), 0) + ' pièces';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const KC = { alu: [700, 'alliage d\'aluminium'], fonte: [1200, 'fonte'], acier: [1900, 'acier non allié'], inox: [2500, 'acier inoxydable'] };
    // procédés : coût d'outillage (€) et coût variable par pièce (€), pièce de 0,5 kg (valeurs inventées)
    const PROC = [['usinage dans la masse', 300, 38], ['moulage en sable', 2500, 9], ['fonderie sous pression', 45000, 2.5]];

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;

      if(mode === 'indice'){
        // pièce de référence : L = 1 m, raideur ou effort imposés ; masse relative ∝ 1/M ; coût = masse × prix
        const ix = P.obj === 'tirant' ? m => m[2] / m[1] : P.obj === 'poutre' ? m => Math.sqrt(m[2]) / m[1] : P.obj === 'plaque' ? m => Math.cbrt(m[2]) / m[1] : m => m[3] / m[1];
        const ref = ix(MAT[0]), liste = MAT.map(m => { const masse = ref / ix(m); return [m[0], masse, masse * m[4] / MAT[0][4]]; }).sort((a, b) => (P.cout ? a[2] - b[2] : a[1] - b[1]));
        const vmax = Math.max(...liste.map(l => P.cout ? l[2] : l[1])), bh = (H - 90) / liste.length, lab = compact ? 150 : 210, bx = gx + lab - 40, bl = W - bx - 90;
        txt(ctx, (P.cout ? 'coût de la pièce' : 'masse de la pièce') + ' rapporté(e) à la solution en acier (échelle logarithmique)', gx - 40, 22, C.ink, 'left', 13, true);
        const X = v => bx + bl * (lg(v) - lg(0.05)) / (lg(Math.max(vmax, 2)) - lg(0.05));
        liste.forEach((l, i) => { const y = 44 + i * bh, v = P.cout ? l[2] : l[1]; ctx.fillStyle = i === 0 ? C.green : l[0] === 'acier' ? C.amber : T.chap; ctx.globalAlpha = 0.75; ctx.fillRect(bx, y, Math.max(2, X(v) - bx), bh * 0.7); ctx.globalAlpha = 1;
          txt(ctx, compact ? l[0].replace('alliage d\'', '').replace('alliage de ', '').replace('composite ', '') : l[0], bx - 8, y + bh * 0.35, C.ink, 'right', 12); txt(ctx, '× ' + nb(v, v < 1 ? 2 : 1), X(v) + 6, y + bh * 0.35, C.muted, 'left', 12); });
        ligne(ctx, [[X(1), 40], [X(1), 44 + liste.length * bh]], C.amber, 1.2, [4, 3]);
        const nom = { tirant: 'E/ρ', poutre: '√E/ρ', plaque: '∛E/ρ', resist: 'σf/ρ' }[P.obj];
        badge('Indice ' + nom + ' : ' + (P.cout ? 'le moins cher est ' : 'le plus léger est ') + liste[0][0] + (P.cout ? ' (le prix au kilogramme change tout)' : ''));
        info([['Indice de performance', nom], ['Meilleur matériau', liste[0][0]], ['Deuxième', liste[1][0]], ['Rapport au meilleur pour l\'acier', '× ' + nb((P.cout ? liste.find(l => l[0] === 'acier')[2] : liste.find(l => l[0] === 'acier')[1]) / (P.cout ? liste[0][2] : liste[0][1]), 1)]]);
        dessiner.etat = { mode, best: liste[0][0] };
      }

      if(mode === 'coupe'){
        const kc = KC[P.matc][0], Fc = kc * P.ap * P.fa, Vc = P.vc / 60, Pc = Fc * Vc, Pmot = Pc / 0.8, N = 1000 * P.vc / (Math.PI * P.dia), Cb = Fc * P.dia / 2000;
        const Rt = 1000 * P.fa * P.fa / (8 * P.rb), Ra = Rt / 4;
        const g = { x: gx, y: 40, l: W - gx - 18, h: (H - 120) * 0.55 }, g2 = { x: gx, y: g.y + g.h + 50, l: W - gx - 18, h: (H - 120) * 0.45 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 6, ymin: 0, ymax: Math.max(P.pm * 1.3, Pmot / 1000 * 1.2), nx: 6, ny: 4, fmtX: v => nb(v, 0) + ' mm', fmtY: v => nb(v, 1), titreY: 'puissance moteur nécessaire Pc/η (kW) selon la profondeur de passe', titreX: 'ap' });
        const q = []; for(let i = 0; i <= 60; i++){ const ap = 6 * i / 60; q.push([G.X(ap), G.Y(kc * ap * P.fa * Vc / 0.8 / 1000)]); } ligne(ctx, q, T.chap, 2.4);
        ligne(ctx, [[g.x, G.Y(P.pm)], [g.x + g.l, G.Y(P.pm)]], C.accent2, 1.6, [6, 4]); txt(ctx, 'puissance de la machine', g.x + 8, G.Y(P.pm) - 10, C.accent2, 'left', 12, true);
        ctx.fillStyle = Pmot / 1000 <= P.pm ? C.green : C.accent2; ctx.beginPath(); ctx.arc(G.X(P.ap), G.Y(Pmot / 1000), 6, 0, TAU); ctx.fill();
        // profil de rugosité théorique (outil de rayon rε, avance f)
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 4 * P.fa, ymin: 0, ymax: Math.max(Rt * 1.5, 1), nx: 4, ny: 2, fmtX: v => nb(v, 2) + ' mm', fmtY: v => nb(v, 1) + ' µm', titreY: 'profil laissé par l\'outil (Rt = f²/(8 rε))', titreX: 'x' });
        const qp = []; for(let i = 0; i <= 400; i++){ const x = 4 * P.fa * i / 400, u = ((x % P.fa) + P.fa) % P.fa - P.fa / 2; qp.push([G2.X(x), G2.Y(Rt - 1000 * (P.rb - Math.sqrt(Math.max(0, P.rb * P.rb - u * u))))]); } ligne(ctx, qp, C.accent, 2);
        const ok = Pmot / 1000 <= P.pm;
        badge(ok ? 'La broche fournit la puissance ; en finition, c\'est l\'état de surface qui limite (réduire f : effet au carré)' : 'Puissance insuffisante : réduire la profondeur de passe ou l\'avance (plusieurs passes d\'ébauche)', ok ? '' : 'critique');
        info([['Effort de coupe Fc = kc ap f', nb(Fc, 0) + ' N (kc = ' + nb(kc, 0) + ' N/mm²)'], ['Puissance de coupe Pc = Fc Vc', nb(Pc / 1000, 2) + ' kW (moteur : ' + nb(Pmot / 1000, 2) + ' kW, η = 0,8)'], ['Fréquence de rotation N', nb(N, 0) + ' tr/min'], ['Couple à la broche Fc D/2', nb(Cb, 1) + ' N·m'], ['Rugosité théorique Rt, Ra ≈ Rt/4', nb(Rt, 2) + ' µm ; ' + nb(Ra, 2) + ' µm']]);
        dessiner.etat = { mode, ok };
      }

      if(mode === 'serie'){
        const n = Math.pow(10, P.ser), cu = (p, nn) => p[1] / nn + p[2];
        const g = { x: gx, y: 40, l: W - gx - 18, h: H - 100 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 6, ymin: 0, ymax: 3, nx: 6, ny: 3, fmtX: v => '10' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'][v], fmtY: v => nb(Math.pow(10, v), 0) + ' €', titreY: 'coût par pièce (échelle logarithmique)', titreX: 'taille de la série' });
        const cols = [T.chap, C.accent, C.green];
        PROC.forEach((p, k) => { const q = []; for(let i = 0; i <= 200; i++){ const l = 6 * i / 200; q.push([G.X(l), G.Y(Math.max(0, Math.min(3, lg(cu(p, Math.pow(10, l))))))]); } ligne(ctx, q, cols[k], 2.4); });
        ligne(ctx, [[G.X(P.ser), g.y], [G.X(P.ser), g.y + g.h]], C.ink, 1, [3, 3]);
        const couts = PROC.map(p => cu(p, n)), kmin = couts.indexOf(Math.min(...couts));
        PROC.forEach((p, k) => { ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(G.X(P.ser), G.Y(Math.max(0, Math.min(3, lg(couts[k])))), k === kmin ? 7 : 4, 0, TAU); ctx.fill(); });
        legende(ctx, C, g.x + g.l - (compact ? 190 : 240), g.y + 16, PROC.map((p, k) => [p[0], cols[k]]));
        // séries de basculement
        const bascule = (a, b) => (b[1] - a[1]) / (a[2] - b[2]);
        badge('Pour ' + nb(Math.round(n), 0) + ' pièces : ' + PROC[kmin][0] + ' ; l\'outillage s\'amortit sur la série');
        info([['Coût unitaire : outillage/n + coût variable', PROC.map((p, k) => nb(couts[k], 2) + ' €').join(' ; ')], ['Usinage → moulage en sable au-delà de', nb(bascule(PROC[0], PROC[1]), 0) + ' pièces'], ['Moulage en sable → sous pression au-delà de', nb(bascule(PROC[1], PROC[2]), 0) + ' pièces'], ['Autres critères', 'matériau, géométrie, précision (IT), délai']]);
        dessiner.etat = { mode, k: kmin };
      }
    }
    window.drawPpm = dessiner;

    document.querySelectorAll('#ppm-simu [data-ppm-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ppmMode;
      document.querySelectorAll('#ppm-simu [data-ppm-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#ppm-simu .sim-controls input, #ppm-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
