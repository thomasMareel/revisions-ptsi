/* ===== Chaînes fonctionnelles : choisir et dimensionner les composants, 2ᵉ année (chfonc, préfixe chf) =====
   Schémas interactifs du cours (§2 : matrice de décision de l'éjecteur, sensibilité aux poids ; §6 : rendements
   direct et inverse d'une vis-écrou en fonction de l'angle d'hélice, irréversibilité ; §8 : justesse et
   fidélité d'un capteur) et simulateur « Choisir un composant » (drawChf) : matrice de décision pondérée
   (six critères, poids réglables, classement et score en %), vis-écrou (angle d'hélice, rendements, couple à
   la montée, retenue à la descente, réversibilité), dimensionnement d'une chaîne de mesure (codeur
   incrémental d'un axe à vis à billes, cellule de charge et convertisseur). Exemples du cours (éjecteur d'un
   poste de tri, presse d'emmanchement, axe à vis à billes). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci, DEG = 180 / Math.PI;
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
  function alea(graine){ let s = graine >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(TAU * r());

  /* ---------- matrice de décision de l'éjecteur (§2) ---------- */
  const CRIT = [['Coût d\'achat et d\'intégration', 4, 5, 2], ['Rapidité (cadence)', 4, 5, 3], ['Consommation d\'énergie', 3, 1, 5], ['Positions intermédiaires', 1, 1, 5], ['Maintenance, durée de vie', 3, 4, 4], ['Encombrement', 2, 4, 3]];
  const scores = poids => { let a = 0, b = 0, s = 0; CRIT.forEach((c, j) => { a += poids[j] * c[2]; b += poids[j] * c[3]; s += poids[j]; }); return { pn: a, el: b, max: 5 * s }; };
  I.figure('chf-matrice', {
    titre: 'Matrice de décision : le classement dépend des poids, qu\'il faut justifier',
    vue: [560, 300], vueEtroite: [360, 420],
    reglages: [
      { id: 'pc', lib: 'Poids de la consommation d\'énergie', min: 1, max: 5, pas: 1, val: 3, fmt: v => nb(v, 0) },
      { id: 'pp', lib: 'Poids des positions intermédiaires', min: 1, max: 5, pas: 1, val: 1, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, poids = CRIT.map(c => c[1]); poids[2] = P.pc; poids[3] = P.pp;
      const s = scores(poids), x0 = 12, y0 = 64, lh = N ? 30 : 26, c1 = N ? 190 : 300, c2 = N ? 236 : 370, c3 = N ? 296 : 450;
      texte(f.svg, c1, y0, 'poids', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, c2, y0, N ? 'pneu.' : 'pneumatique', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, c3, y0, N ? 'élec.' : 'électrique', { class: 'lab-muted', 'text-anchor': 'middle' });
      CRIT.forEach((c, j) => { const y = y0 + lh * (j + 1); if(j % 2 === 0) el('rect', { x: 6, y: y - lh * 0.7, width: f.W - 12, height: lh, class: 'fl-muted-soft' });
        texte(f.svg, x0, y, N ? c[0].split(',')[0].replace('d\'achat et d\'intégration', '').replace('Positions intermédiaires', 'Positions interm.').replace('Consommation d\'énergie', 'Consommation') : c[0], { class: 'lab-b' });
        texte(f.svg, c1, y, String(poids[j]), { class: (j === 2 || j === 3) ? 'lab-b lab-accent' : 'lab-b', 'text-anchor': 'middle' });
        texte(f.svg, c2, y, String(c[2]), { 'text-anchor': 'middle' }); texte(f.svg, c3, y, String(c[3]), { 'text-anchor': 'middle' }); });
      const yS = y0 + lh * 7 + 6;
      el('line', { x1: 6, y1: yS - lh * 0.7, x2: f.W - 6, y2: yS - lh * 0.7, class: 'sk-ink', 'stroke-width': 1 });
      texte(f.svg, x0, yS + 4, 'Score sur ' + s.max, { class: 'lab-b' });
      const gagne = s.pn > s.el ? 'pn' : s.pn < s.el ? 'el' : '=';
      texte(f.svg, c2, yS + 4, s.pn + ' (' + nb(100 * s.pn / s.max, 0) + ' %)', { class: 'lab-b' + (gagne === 'pn' ? ' lab-green' : ''), 'text-anchor': 'middle' });
      texte(f.svg, c3, yS + 4, s.el + ' (' + nb(100 * s.el / s.max, 0) + ' %)', { class: 'lab-b' + (gagne === 'el' ? ' lab-green' : ''), 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, gagne === '=' ? 'Égalité : la matrice ne départage pas les deux solutions' : (gagne === 'pn' ? 'Le vérin pneumatique' : 'Le vérin électrique') + ' l\'emporte', { class: 'lab-b' });
      texte(f.svg, 12, 40, Math.abs(s.pn - s.el) <= 3 ? (N ? 'écart trop faible pour départager' : 'écart de quelques points : il ne départage rien, justifier les poids') : (N ? 'hydraulique écarté (huile interdite)' : 'critère éliminatoire (huile interdite) : le vérin hydraulique est écarté avant notation'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- vis-écrou (§6) ---------- */
  const etaD = (a, p) => Math.tan(a) / Math.tan(a + p), etaI = (a, p) => a > p ? Math.tan(a - p) / Math.tan(a) : 0;
  I.figure('chf-visecrou', {
    titre: 'Rendements d\'une vis-écrou : irréversible si l\'angle d\'hélice ne dépasse pas l\'angle de frottement',
    vue: [560, 300], vueEtroite: [360, 400],
    reglages: [
      { id: 'phi', lib: 'Angle de frottement φ (f = tan φ)', min: 1, max: 15, pas: 0.5, val: 6, fmt: v => nb(v, 1) + '° (f ≈ ' + nb(Math.tan(v / DEG), 2) + ')' },
      { id: 'al', lib: 'Angle d\'hélice α', min: 1, max: 40, pas: 0.5, val: 4, fmt: v => nb(v, 1) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, ph = P.phi / DEG, al = P.al / DEG;
      const g = N ? { x: 44, y: 80, l: 302, h: 270 } : { x: 48, y: 60, l: 498, h: 196 };
      const G = cadre(f, g, { xmin: 0, xmax: 40, ymin: 0, ymax: 1, gx: [0, 10, 20, 30, 40], fx: v => nb(v, 0) + '°', gy: [0, 0.5, 1], fy: v => nb(v, 1), ty: 'rendement', tx: 'α' });
      f.el('rect', { x: g.x, y: g.y, width: G.X(P.phi) - g.x, height: g.h, class: 'fl-accent2-soft' });
      texte(f.svg, G.X(P.phi / 2), g.y + 16, 'irréversible', { class: 'lab-accent2', 'text-anchor': 'middle' });
      const qd = [], qi = []; for(let i = 1; i <= 200; i++){ const a = 40 * i / 200 / DEG; qd.push([G.X(a * DEG), G.Y(etaD(a, ph))]); if(a > ph) qi.push([G.X(a * DEG), G.Y(etaI(a, ph))]); }
      courbe(f, qd, 'sk-chap', 2.4); courbe(f, qi, 'sk-accent', 2.2, '6 4');
      el('line', { x1: G.X(P.al), y1: g.y, x2: G.X(P.al), y2: g.y + g.h, class: 'sk-ink', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      el('circle', { cx: G.X(P.al), cy: G.Y(etaD(al, ph)), r: 5, class: 'fl-chap' }); if(al > ph) el('circle', { cx: G.X(P.al), cy: G.Y(etaI(al, ph)), r: 5, class: 'fl-accent' });
      const irr = al <= ph;
      texte(f.svg, 12, 22, 'ηd = tan α / tan(α + φ) = ' + nb(etaD(al, ph), 3) + ' ; ηi = ' + (irr ? '0 (irréversible)' : nb(etaI(al, ph), 3)), { class: 'lab-b' });
      texte(f.svg, 12, 40, irr ? (N ? 'α ≤ φ : irréversible, ηd ≤ ' + nb((1 - Math.tan(ph) ** 2) / 2, 3) : 'α ≤ φ : la vis tient seule la charge, mais ηd ≤ ' + nb((1 - Math.tan(ph) ** 2) / 2, 3) + ' (moins de 50 %)') : (N ? 'α > φ : réversible (frein nécessaire)' : 'α > φ : réversible, la charge peut faire tourner la vis (frein nécessaire)'), { class: irr ? 'lab-accent2' : 'lab-muted' });
      return {};
    }
  });

  /* ---------- justesse et fidélité (§8) ---------- */
  I.figure('chf-justesse', {
    titre: 'Justesse et fidélité : position moyenne et dispersion des mesures répétées',
    vue: [560, 260], vueEtroite: [360, 380],
    reglages: [
      { id: 'b', lib: 'Biais (erreur systématique)', min: 0, max: 1, pas: 0.05, val: 0.4, fmt: v => nb(v, 2) },
      { id: 's', lib: 'Dispersion (erreur aléatoire)', min: 0.02, max: 0.6, pas: 0.02, val: 0.1, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, cx = N ? 180 : 140, cy = N ? 220 : 150, R = 90;
      [1, 0.66, 0.33].forEach((k, i) => el('circle', { cx, cy, r: R * k, class: i ? 'sk-axis' : 'sk-ink', fill: 'none' }));
      el('circle', { cx, cy, r: 4, class: 'fl-green' });
      const r = alea(321), pts = []; for(let i = 0; i < 30; i++) pts.push([P.b + P.s * gauss(r), P.b * 0.6 + P.s * gauss(r)]);
      pts.forEach(([x, y]) => el('circle', { cx: cx + R * x * 0.8, cy: cy - R * y * 0.8, r: 3.5, class: 'fl-chap' }));
      const mx = pts.reduce((a, p) => a + p[0], 0) / 30, my = pts.reduce((a, p) => a + p[1], 0) / 30;
      el('path', { d: `M ${cx + R * mx * 0.8 - 7} ${cy - R * my * 0.8} L ${cx + R * mx * 0.8 + 7} ${cy - R * my * 0.8} M ${cx + R * mx * 0.8} ${cy - R * my * 0.8 - 7} L ${cx + R * mx * 0.8} ${cy - R * my * 0.8 + 7}`, class: 'sk-accent2', 'stroke-width': 2.4 });
      const juste = P.b < 0.15, fidele = P.s < 0.15;
      const l = (juste ? 'juste' : 'pas juste (biais : corriger par étalonnage)') + ' ; ' + (fidele ? 'fidèle' : 'peu fidèle (dispersion : moyenner)');
      texte(f.svg, 12, 22, juste && fidele ? 'Capteur précis : juste et fidèle' : 'Capteur imprécis', { class: 'lab-b' + (juste && fidele ? ' lab-green' : ' lab-accent2') });
      if(N){ texte(f.svg, 12, 40, juste ? 'juste' : 'pas juste : corriger par étalonnage', { class: 'lab-muted' }); texte(f.svg, 12, 58, fidele ? 'fidèle' : 'peu fidèle : moyenner', { class: 'lab-muted' }); }
      else { texte(f.svg, 12, 40, l, { class: 'lab-muted' }); texte(f.svg, 300, 120, 'centre : valeur vraie', { class: 'lab-green' }); texte(f.svg, 300, 140, 'points : mesures répétées', { class: 'lab-chap' }); texte(f.svg, 300, 160, 'croix : moyenne des mesures', { class: 'lab-accent2' }); }
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('chf-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'matrice';
    const P = {};
    const CTRL = { matrice: ['w0', 'w1', 'w2', 'w3', 'w4', 'w5'], vis: ['pas', 'dm', 'fv', 'Fc'], capteur: ['cap', 'tol', 'npt', 'vit', 'bits', 'em'] };
    const TOUS = ['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'pas', 'dm', 'fv', 'Fc', 'cap', 'tol', 'npt', 'vit', 'bits', 'em'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      for(let j = 0; j < 6; j++) $('w' + j + '-val').textContent = nb(P['w' + j], 0);
      $('pas-val').textContent = nb(P.pas, 1) + ' mm'; $('dm-val').textContent = nb(P.dm, 0) + ' mm'; $('fv-val').textContent = nb(P.fv, 3); $('Fc-val').textContent = nb(P.Fc, 0) + ' N';
      $('tol-val').textContent = P.cap === 'codeur' ? '± ' + nb(P.tol, 3) + ' mm' : '± ' + nb(P.tol * 100, 1) + ' N';
      $('npt-val').textContent = nb(P.npt, 0) + ' points/tour'; $('vit-val').textContent = nb(P.vit, 0) + ' tr/min'; $('bits-val').textContent = nb(P.bits, 0) + ' bits'; $('em-val').textContent = nb(P.em, 0) + ' N';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(mode === 'capteur' && ((P.cap === 'codeur' && (c === 'bits' || c === 'em')) || (P.cap === 'cellule' && (c === 'npt' || c === 'vit')))) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 4, 0, TAU); ctx.fill(); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;

      if(mode === 'matrice'){
        const poids = [0, 1, 2, 3, 4, 5].map(j => P['w' + j]), s = scores(poids);
        // barres de score, puis sensibilité au poids de chaque critère
        const bx = gx, bw = W - gx - 30, y0 = 50;
        [['pneumatique', s.pn, T.chap], ['électrique', s.el, C.accent]].forEach(([n, v, c], i) => { const y = y0 + i * 50; ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fillRect(bx, y, bw * v / s.max, 30); ctx.globalAlpha = 1; txt(ctx, n + ' : ' + v + ' / ' + s.max + ' (' + nb(100 * v / s.max, 0) + ' %)', bx + 8, y + 15, C.ink, 'left', 13, true); });
        const g = { x: gx, y: y0 + 140, l: W - gx - 18, h: H - y0 - 180 };
        const G = I.graphe(T, g, { xmin: 0.5, xmax: 6.5, ymin: -20, ymax: 20, nx: 1, ny: 4, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'écart de score pneumatique − électrique si le poids du critère passe de 1 à 5' });
        ligne(ctx, [[g.x, G.Y(0)], [g.x + g.l, G.Y(0)]], C.ink, 1);
        CRIT.forEach((c, j) => { const pts = []; for(let w = 1; w <= 5; w++){ const p2 = poids.slice(); p2[j] = w; const t = scores(p2); pts.push([G.X(j + 1 - 0.3 + 0.15 * (w - 1)), G.Y(t.pn - t.el)]); } ligne(ctx, pts, j % 2 ? C.accent : T.chap, 2); pts.forEach(p => point(ctx, p[0], p[1], j % 2 ? C.accent : T.chap, 3));
          txt(ctx, compact ? String(j + 1) : c[0].split(' ')[0], G.X(j + 1), g.y + g.h + 14, C.muted, 'center', 12); });
        const d = s.pn - s.el;
        badge(Math.abs(d) <= 3 ? 'Scores presque égaux : un écart de quelques points ne départage rien' : (d > 0 ? 'Vérin pneumatique retenu' : 'Vérin électrique retenu') + ' : vérifier que le classement résiste à une variation raisonnable des poids', Math.abs(d) <= 3 ? 'critique' : '');
        info([['Score pneumatique', s.pn + ' (' + nb(100 * s.pn / s.max, 0) + ' %)'], ['Score électrique', s.el + ' (' + nb(100 * s.el / s.max, 0) + ' %)'], ['Écart', moins(nb(d, 0)) + ' points'], ['Critère éliminatoire', 'huile interdite : vérin hydraulique écarté']]);
        dessiner.etat = { mode, d };
      }

      if(mode === 'vis'){
        const al = Math.atan(P.pas / (Math.PI * P.dm)), ph = Math.atan(P.fv), ed = etaD(al, ph), ei = etaI(al, ph), irr = al <= ph;
        const Cm = P.Fc * P.pas / 1000 / (TAU * ed), Cdesc = P.Fc * P.dm / 2000 * Math.tan(al - ph);
        // plan incliné (filet déroulé) avec les forces à la montée
        const ox = gx, oy = compact ? 200 : 260, Lr = compact ? W - 2 * gx : W * 0.45, hh = Lr * Math.tan(Math.max(al, 0.02)) * 3;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Lr, oy - hh); ctx.lineTo(ox + Lr, oy); ctx.closePath(); ctx.stroke();
        txt(ctx, 'filet déroulé (pente exagérée × 3)', ox, oy + 18, C.muted, 'left', 12);
        const px = ox + Lr * 0.55, py = oy - hh * 0.55; ctx.save(); ctx.translate(px, py); ctx.rotate(-Math.atan2(hh, Lr)); ctx.fillStyle = T.chap; ctx.globalAlpha = 0.8; ctx.fillRect(-22, -26, 44, 26); ctx.globalAlpha = 1; ctx.restore();
        I.fleche(ctx, px, py - 14, px, py + 50, C.amber, 2.4, 9); txt(ctx, 'F (charge)', px + 6, py + 44, C.amber, 'left', 12, true);
        I.fleche(ctx, px - 70, py - 13, px - 24, py - 13, C.accent, 2.4, 9); txt(ctx, 'T = 2C/dm', px - 74, py - 26, C.accent, 'right', 12, true);
        if(!compact){
          const g = { x: W * 0.55 + 40, y: 40, l: W * 0.45 - 60, h: H - 90 };
          const G = I.graphe(T, g, { xmin: 0, xmax: 40, ymin: 0, ymax: 1, nx: 4, ny: 4, fmtX: v => nb(v, 0) + '°', fmtY: v => nb(v, 2), titreY: 'rendements selon l\'angle d\'hélice', titreX: 'α' });
          ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.1; ctx.fillRect(g.x, g.y, G.X(ph * DEG) - g.x, g.h); ctx.globalAlpha = 1;
          const qd = [], qi = []; for(let i = 1; i <= 200; i++){ const a = 40 * i / 200 / DEG; qd.push([G.X(a * DEG), G.Y(etaD(a, ph))]); if(a > ph) qi.push([G.X(a * DEG), G.Y(etaI(a, ph))]); }
          ligne(ctx, qd, T.chap, 2.4); ligne(ctx, qi, C.accent, 2, [6, 4]); point(ctx, G.X(al * DEG), G.Y(ed), T.chap, 6); if(!irr) point(ctx, G.X(al * DEG), G.Y(ei), C.accent, 6);
        }
        badge(irr ? 'Vis irréversible (α ≤ φ) : elle maintient seule la charge, au prix d\'un rendement inférieur à 50 %' : 'Vis réversible (α > φ) : la charge peut entraîner la vis, prévoir un frein pour tenir la position', irr ? '' : 'critique');
        info([['Angle d\'hélice α = arctan(p/(π dm))', nb(al * DEG, 2) + '°'], ['Angle de frottement φ = arctan f', nb(ph * DEG, 2) + '°'], ['Rendements direct et inverse', nb(ed, 3) + ' ; ' + (irr ? '0 (irréversible)' : nb(ei, 3))], ['Couple moteur à la montée', nb(Cm, 2) + ' N·m'], ['À la descente', irr ? 'il faut pousser : ' + nb(-Cdesc, 2) + ' N·m' : 'il faut retenir : ' + nb(Cdesc, 2) + ' N·m']]);
        dessiner.etat = { mode, irr };
      }

      if(mode === 'capteur'){
        if(P.cap === 'codeur'){
          // axe à vis à billes de pas 10 mm : résolution p/(4N), fréquence de comptage 4N × n/60
          const p = 10, res = p / (4 * P.npt), fc = 4 * P.npt * P.vit / 60, vise = P.tol / 4, ok = res <= vise, Nmin = Math.ceil(p / (4 * vise));
          const g = { x: gx, y: 40, l: W - gx - 18, h: H - 100 };
          const G = I.graphe(T, g, { xmin: 0, xmax: 2500, ymin: 0, ymax: 0.02, nx: 5, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(1000 * v, 0) + ' µm', titreY: 'résolution de position p/(4N)', titreX: 'N (points par tour)' });
          const q = []; for(let i = 25; i <= 2500; i += 25) q.push([G.X(i), G.Y(Math.min(0.02, p / (4 * i)))]); ligne(ctx, q, T.chap, 2.4);
          ligne(ctx, [[g.x, G.Y(vise)], [g.x + g.l, G.Y(vise)]], C.green, 1.6, [6, 4]); txt(ctx, 'visé : tolérance/4', g.x + g.l - 6, G.Y(vise) - 10, C.green, 'right', 12, true);
          point(ctx, G.X(P.npt), G.Y(Math.min(0.02, res)), ok ? C.green : C.accent2, 6);
          badge(ok ? 'Codeur suffisant : résolution au moins 4 fois plus fine que la tolérance' : 'Résolution insuffisante : prendre au moins ' + Nmin + ' points par tour', ok ? '' : 'critique');
          info([['Incréments par tour (quadrature)', nb(4 * P.npt, 0)], ['Résolution de position', nb(1000 * res, 2) + ' µm'], ['Nombre minimal de points', nb(Nmin, 0)], ['Fréquence de comptage nécessaire', nb(fc / 1000, 1) + ' kHz']]);
        } else {
          // cellule 2 mV/V sous 10 V, amplifiée sur 0-3,3 V ; linéarité 0,03 % EM, hystérésis 0,02 % EM
          const q = 3.3 / Math.pow(2, P.bits), resN = P.em / Math.pow(2, P.bits), lin = 3e-4 * P.em, hys = 2e-4 * P.em, err = lin + hys + resN, tolN = P.tol * 100, ok = err <= tolN && resN <= tolN / 4;
          const g = { x: gx, y: 40, l: W - gx - 18, h: H - 100 }, items = [['linéarité', lin, T.chap], ['hystérésis', hys, C.accent], ['quantification', resN, C.amber]];
          const G = I.graphe(T, g, { xmin: 0, xmax: Math.max(tolN * 1.3, err * 1.2), ymin: 0, ymax: 4, nx: 4, ny: 1, fmtX: v => nb(v, 2) + ' N', fmtY: null, titreY: 'erreurs majorées (somme des contributions)', titreX: 'erreur' });
          let x = 0; items.forEach(([n, v, c], i) => { ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fillRect(G.X(x), G.Y(2.6), G.X(x + v) - G.X(x), G.Y(1.4) - G.Y(2.6)); ctx.globalAlpha = 1; txt(ctx, n + ' : ' + nb(v, 2) + ' N', g.x + 8, G.Y(1.4) + 18 + 18 * i, c, 'left', 12, true); x += v; });
          ligne(ctx, [[G.X(tolN), g.y], [G.X(tolN), g.y + g.h]], C.green, 2, [6, 4]); txt(ctx, 'tolérance ± ' + nb(tolN, 1) + ' N', G.X(tolN) + 6, g.y + 14, C.green, 'left', 12, true);
          badge(ok ? 'Chaîne de mesure correcte : erreur totale sous la tolérance, résolution assez fine' : 'Chaîne insuffisante : erreur trop grande ou résolution trop grossière', ok ? '' : 'critique');
          info([['Gain de l\'amplificateur (20 mV pleine échelle)', nb(3.3 / 0.020, 0)], ['Quantum du CAN', nb(1000 * q, 2) + ' mV, soit ' + nb(resN, 3) + ' N'], ['Erreur majorée', nb(err, 2) + ' N'], ['Rapport tolérance / résolution', nb(tolN / resN, 1)]]);
        }
        dessiner.etat = { mode };
      }
    }
    window.drawChf = dessiner;

    document.querySelectorAll('#chf-simu [data-chf-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.chfMode;
      document.querySelectorAll('#chf-simu [data-chf-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#chf-simu .sim-controls input, #chf-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
