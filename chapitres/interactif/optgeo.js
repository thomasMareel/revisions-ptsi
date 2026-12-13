/* ===== Optique géométrique, 1ʳᵉ année (optgeo, préfixe og) =====
   Schémas interactifs du cours (§3 : réflexion et réfraction à un dioptre plan, lois de Snell-Descartes ;
   §8 : fibre optique à saut d'indice, angle d'acceptance) et simulateur « Rayons lumineux » : spectres
   des sources (§1 : corps chaud, LED, lampes spectrales, laser ; couleur et indice d'une longueur d'onde),
   dioptre plan (incidence, indices, réflexion totale), image d'un point sous l'eau et stigmatisme approché,
   miroir plan et champ de vision, fibre optique (cône d'acceptance, dispersion intermodale et débit).
   Couleurs des lumières calculées à partir de λ₀ (I.rgbLambda) : donnée physique. Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schémas du cours ================= */

  /* §3 — rayon incident, réfléchi, réfracté ; réflexion totale si n₁ sin i₁ > n₂ */
  I.figure('og-snell', {
    titre: 'Lois de Snell-Descartes : réflexion et réfraction à un dioptre plan',
    vue: [560, 320], vueEtroite: [360, 360],
    reglages: [
      { id: 'i1', lib: 'Angle d\'incidence i₁', min: 0, max: 89, pas: 1, val: 50, fmt: v => nb(v, 0) + '°' },
      { id: 'n1', lib: 'Indice n₁ (milieu d\'incidence, en haut)', min: 1, max: 2, pas: 0.01, val: 1, fmt: v => nb(v, 2) },
      { id: 'n2', lib: 'Indice n₂ (en bas)', min: 1, max: 2, pas: 0.01, val: 1.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, i1 = P.i1 * RAD, n1 = P.n1, n2 = P.n2, cx = f.W / 2, cy = (f.H + 50) / 2 + 6, L = Math.min(f.W / 2 - 20, (f.H - 70) / 2);
      el('rect', { x: 0, y: cy, width: f.W, height: f.H - cy, class: 'fl-accent2', opacity: 0.05 + 0.12 * (n2 - 1) });
      el('rect', { x: 0, y: 52, width: f.W, height: cy - 52, class: 'fl-accent2', opacity: 0.12 * (n1 - 1) });
      el('line', { x1: 0, y1: cy, x2: f.W, y2: cy, class: 'sk-ink' }); el('line', { x1: cx, y1: cy - L, x2: cx, y2: cy + L, class: 'sk-dash' });
      texte(f.svg, 10, cy - 8, 'n₁ = ' + nb(n1, 2), { class: 'lab-muted' }); texte(f.svg, 10, cy + 20, 'n₂ = ' + nb(n2, 2), { class: 'lab-muted' });
      const s2 = n1 * Math.sin(i1) / n2, total = s2 > 1;
      // incident (venant d'en haut à gauche), réfléchi, réfracté
      el('line', { x1: cx - L * Math.sin(i1), y1: cy - L * Math.cos(i1), x2: cx, y2: cy, class: 'sk-accent', 'stroke-width': 2.6, 'marker-end': 'url(#sk-arrow-accent)' });
      // intensité réfléchie (Fresnel, moyenne des deux polarisations : hors programme, pour l'épaisseur du trait)
      let R = 1; if(!total){ const ct = Math.cos(i1), c2 = Math.sqrt(1 - s2 * s2), rs = (n1 * ct - n2 * c2) / (n1 * ct + n2 * c2), rp = (n2 * ct - n1 * c2) / (n2 * ct + n1 * c2); R = (rs * rs + rp * rp) / 2; }
      el('line', { x1: cx, y1: cy, x2: cx + L * Math.sin(i1), y2: cy - L * Math.cos(i1), class: 'sk-accent', 'stroke-width': Math.max(0.8, 3 * R), opacity: 0.4 + 0.6 * R, 'marker-end': 'url(#sk-arrow-accent)' });
      if(!total){ const i2 = Math.asin(s2); el('line', { x1: cx, y1: cy, x2: cx + L * Math.sin(i2), y2: cy + L * Math.cos(i2), class: 'sk-chap', 'stroke-width': 2.6, 'marker-end': 'url(#sk-arrow-accent2)' });
        el('path', { d: `M ${cx} ${cy + 46} A 46 46 0 0 0 ${cx + 46 * Math.sin(i2)} ${cy + 46 * Math.cos(i2)}`, class: 'sk-chap', fill: 'none' }); texte(f.svg, cx + 14, cy + 70, 'i₂', { class: 'lab-it lab-chap' }); }
      el('path', { d: `M ${cx} ${cy - 50} A 50 50 0 0 0 ${cx - 50 * Math.sin(i1)} ${cy - 50 * Math.cos(i1)}`, class: 'sk-accent', fill: 'none' }); texte(f.svg, cx - 26, cy - 58, 'i₁', { class: 'lab-it lab-accent' });
      const il = n2 < n1 ? Math.asin(n2 / n1) / RAD : null;
      texte(f.svg, 12, 22, total ? 'Réflexion totale : n₁ sin i₁ > n₂, pas de rayon réfracté' : 'n₁ sin i₁ = n₂ sin i₂ : i₂ = ' + nb(Math.asin(s2) / RAD, 1) + '°', { class: 'lab-b' });
      texte(f.svg, 12, 40, (il !== null ? 'angle limite ' + nb(il, 1) + '° ; ' : (n2 > n1 ? 'le rayon se rapproche de la normale ; ' : '')) + 'réfléchi : ' + nb(100 * R, 0) + ' % de la puissance' + (N ? '' : ' (épaisseur du trait)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — fibre à saut d'indice : rayon entrant sous θ, guidé si sin θ ≤ √(n₁² − n₂²) (ouverture numérique) */
  I.figure('og-fibre', {
    titre: 'Fibre optique à saut d\'indice : seuls les rayons entrés dans le cône d\'acceptance sont guidés',
    vue: [600, 260], vueEtroite: [360, 300],
    reglages: [
      { id: 'th', lib: 'Angle d\'entrée θ (dans l\'air)', min: 0, max: 80, pas: 1, val: 28, fmt: v => nb(v, 0) + '°' },
      { id: 'n2', lib: 'Indice de la gaine n₂ (cœur : 1,50)', min: 1.3, max: 1.49, pas: 0.01, val: 1.4, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n1 = 1.5, n2 = P.n2, th = P.th * RAD, x0 = 40, x1 = f.W - 10, cy = (f.H + 50) / 2 + 6, h = N ? 46 : 54;
      el('rect', { x: x0, y: cy - h - 22, width: x1 - x0, height: 2 * h + 44, class: 'fl-muted-soft' });
      el('rect', { x: x0, y: cy - h, width: x1 - x0, height: 2 * h, class: 'fl-accent2', opacity: 0.14 });
      el('line', { x1: x0, y1: cy - h, x2: x1, y2: cy - h, class: 'sk-ink' }); el('line', { x1: x0, y1: cy + h, x2: x1, y2: cy + h, class: 'sk-ink' });
      el('line', { x1: 0, y1: cy, x2: f.W, y2: cy, class: 'sk-dash' });
      const ON = Math.sqrt(n1 * n1 - n2 * n2), ta = Math.asin(Math.min(1, ON)), r = Math.asin(Math.sin(th) / n1), inc = Math.PI / 2 - r, il = Math.asin(n2 / n1), guide = inc >= il;
      // cône d'acceptance
      el('path', { d: `M ${x0} ${cy} L ${x0 - 36} ${cy - 36 * Math.tan(ta)} L ${x0 - 36} ${cy + 36 * Math.tan(ta)} Z`, class: 'fl-green', opacity: 0.18 });
      // rayon : entrée en (x0, cy) depuis l'air, puis zigzag dans le cœur
      el('line', { x1: x0 - 36, y1: cy + 36 * Math.tan(th), x2: x0, y2: cy, class: 'sk-accent', 'stroke-width': 2.2 });
      let x = x0, y = cy, dir = -1, n = 0; const tr = Math.tan(r), pts = [[x, y]];
      while(x < x1 && n < 60 && tr > 1e-6){ const yc = dir < 0 ? cy - h : cy + h, dx = Math.abs(yc - y) / tr; let xn = x + dx, yn = yc; if(xn > x1){ yn = y + dir * (x1 - x) * tr; xn = x1; }
        pts.push([xn, yn]); if(xn >= x1) break;
        if(!guide){ el('line', { x1: xn, y1: yn, x2: xn + 30 * Math.tan(Math.asin(Math.min(1, n1 * Math.sin(inc) / n2))), y2: yn + dir * 30, class: 'sk-accent', 'stroke-width': 1.6, opacity: 0.7 }); break; }
        x = xn; y = yn; dir = -dir; n++; }
      if(tr <= 1e-6) pts.push([x1, cy]);
      el('polyline', { points: I.pts(pts), class: 'sk-accent', 'stroke-width': 2.2, fill: 'none' });
      texte(f.svg, x0 + 6, cy - h - 6, 'gaine n₂', { class: 'lab-muted' }); texte(f.svg, x0 + 6, cy + h - 6, 'cœur n₁ = 1,50', { class: 'lab-muted' });
      texte(f.svg, 12, 22, N ? (guide ? 'Rayon guidé (réflexions totales)' : 'Rayon perdu dans la gaine') : guide ? 'Rayon guidé : réflexions totales sur la gaine (incidence ' + nb(inc / RAD, 1) + '° > ' + nb(il / RAD, 1) + '°)' : 'Rayon perdu : il passe dans la gaine (incidence ' + nb(inc / RAD, 1) + '° < angle limite)', { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'ouverture ' : 'ouverture numérique √(n₁² − n₂²) = ') + nb(ON, 3) + (N ? ', acceptance ' : ', demi-angle d\'acceptance ') + nb(ta / RAD, 1) + '°', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('og-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'spectres';
    const P = {};
    const CTRL = { spectres: ['src', 'T', 'lam'], dioptre: ['inc', 'n1', 'n2'], profondeur: ['h', 'n2', 'ouv'], miroir: ['xo', 'yo'], fibre: ['ng', 'L', 'D'] };
    const TOUS = ['src', 'T', 'lam', 'inc', 'n1', 'n2', 'h', 'ouv', 'xo', 'yo', 'ng', 'L', 'D'];
    const C0 = 2.998e8, HCK = 1.4388e7;       // c (m/s) ; hc/k (nm·K)
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = k === 'src' ? e.value : +e.value; });
      const v = (k, t) => { const e = $(k + '-val'); if(e) e.textContent = t; };
      v('T', nb(P.T, 0) + ' K'); v('lam', nb(P.lam, 0) + ' nm');
      v('inc', nb(P.inc, 0) + '°'); v('n1', nb(P.n1, 2)); v('n2', nb(P.n2, 2)); v('h', nb(P.h, 2) + ' m'); v('ouv', nb(P.ouv, 0) + '°');
      v('xo', nb(P.xo, 1) + ' m'); v('yo', nb(P.yo, 1) + ' m'); v('ng', nb(P.ng, 3)); v('L', nb(P.L, 1) + ' km'); v('D', nb(P.D, 1) + ' Mbit/s');
    }
    // réglages du cas choisi (la température ne sert qu'au corps chaud)
    function visibilite(){
      const src = $('src') ? $('src').value : 'chaud';
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(c === 'T' && src !== 'chaud') ? '' : 'none'; });
      const lab = $('n2-lab'); if(lab) lab.textContent = mode === 'profondeur' ? 'Indice n du liquide' : 'Indice n₂ (milieu de réfraction)';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // texte de 13 px, sur un fond de papier si demandé (lisible par-dessus les rayons)
    function txt(ctx, C, s, x, y, c, al, bl, fond){
      ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'middle';
      if(fond){
        const w = ctx.measureText(s).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x, y0 = bl === 'top' ? y - 2 : bl === 'bottom' ? y - 16 : y - 9;
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x0 - 3, y0, w + 6, 18); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = c || C.ink; ctx.fillText(s, x, y);
    }
    const seg = (ctx, x1, y1, x2, y2, c, w, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = w || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    // rayon lumineux : segment et flèche de sens au milieu
    function rayon(ctx, x1, y1, x2, y2, c, w){
      seg(ctx, x1, y1, x2, y2, c, w);
      const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, s = 6 + w;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(xm + ux * s, ym + uy * s); ctx.lineTo(xm - uy * s * 0.6, ym + ux * s * 0.6); ctx.lineTo(xm + uy * s * 0.6, ym - ux * s * 0.6); ctx.closePath(); ctx.fill();
    }
    // arc d'angle entre deux directions (angles du canevas) et son nom
    function angle(ctx, C, cx, cy, r, a0, a1, c, nom){
      if(Math.abs(a1 - a0) < 0.01) return;
      ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
      const am = (a0 + a1) / 2, ecart = Math.abs(a1 - a0) < 0.25 ? 0.25 * Math.sign(a1 - a0 || 1) : 0;
      txt(ctx, C, nom, cx + (r + 14) * Math.cos(am + ecart), cy + (r + 14) * Math.sin(am + ecart), c, 'center', 'middle', true);
    }
    // proportion réfléchie en lumière naturelle (formules de Fresnel, hors programme) : épaisseur des traits
    function fresnel(n1, n2, i1){
      const s = n1 * Math.sin(i1) / n2; if(s >= 1) return 1;
      const c1 = Math.cos(i1), c2 = Math.cos(Math.asin(s));
      const rs = (n1 * c1 - n2 * c2) / (n1 * c1 + n2 * c2), rp = (n2 * c1 - n1 * c2) / (n2 * c1 + n1 * c2);
      return (rs * rs + rp * rp) / 2;
    }
    // couleur perçue (ordres de grandeur du §1)
    function couleur(l){
      return l < 400 ? 'ultraviolet (invisible)' : l < 450 ? 'violet' : l < 490 ? 'bleu' : l < 570 ? 'vert' : l < 590 ? 'jaune' : l < 620 ? 'orange' : l <= 750 ? 'rouge' : 'infrarouge (invisible)';
    }
    // fonction d'erreur (Abramowitz et Stegun 7.1.26, à 1,5 × 10⁻⁷ près) et loi normale cumulée
    function erf(x){ const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
      return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); }
    const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
    const duree = s => s < 1e-6 ? nb(s * 1e9, s < 1e-8 ? 1 : 0) + ' ns' : s < 1e-3 ? nb(s * 1e6, 2) + ' µs' : nb(s * 1e3, 2) + ' ms';
    const debit = d => d >= 1e9 ? nb(d / 1e9, 1) + ' Gbit/s' : d >= 1e6 ? nb(d / 1e6, d < 1e7 ? 1 : 0) + ' Mbit/s' : nb(d / 1e3, 0) + ' kbit/s';

    // sources du §1 : bandes [λ₀ (nm), largeur à mi-hauteur (nm), hauteur] ou raies [λ₀, intensité relative]
    const SOURCES = {
      ledr: { type: 'bande étroite (LED)', bandes: [[630, 20, 1]], l2: ['Maximum et largeur', '630 nm · Δλ₀ ≈ 20 nm'], l3: ['Largeur relative Δλ₀/λ₀', '3 × 10⁻² (quasi monochromatique)'], badge: 'Bande étroite : source quasi monochromatique (Δλ₀ ≪ λ₀)' },
      ledb: { type: 'bande étroite (LED)', bandes: [[455, 20, 1]], l2: ['Maximum et largeur', '455 nm · Δλ₀ ≈ 20 nm'], l3: ['Largeur relative Δλ₀/λ₀', '4 × 10⁻² (quasi monochromatique)'], badge: 'Bande étroite : source quasi monochromatique (Δλ₀ ≪ λ₀)' },
      ledw: { type: 'large (LED « blanche »)', bandes: [[450, 20, 1], [560, 120, 0.45]], l2: ['Maxima', '450 nm (LED bleue), 560 nm (luminophore)'], l3: ['Part émise dans le visible', 'quasi totale'], badge: 'Spectre large : LED bleue et luminophore jaune, perçus ensemble comme du blanc' },
      na: { type: 'de raies (gaz excité)', raies: [[568.8, 0.06], [589.0, 1], [589.6, 0.5], [818.3, 0.12], [819.5, 0.2]], etiq: [[589.3, '589,0 · 589,6'], [819, '819']], l2: ['Raies visibles principales', '589,0 et 589,6 nm (doublet jaune)'], badge: 'Spectre de raies : le doublet jaune du sodium, si serré qu\'il paraît unique' },
      hg: { type: 'de raies (gaz excité)', raies: [[365.0, 0.55], [404.7, 0.35], [435.8, 0.8], [546.1, 1], [577.0, 0.45], [579.1, 0.5]], etiq: [[365, '365'], [404.7, '405'], [435.8, '436'], [546.1, '546'], [578, '577 · 579']], l2: ['Raies visibles principales', '436 (bleu), 546 (vert), 577 et 579 nm (jaune)'], badge: 'Spectre de raies : la signature du mercure (raies bleue, verte, doublet jaune)' },
      h: { type: 'de raies (gaz excité)', raies: [[410.2, 0.1], [434.0, 0.2], [486.1, 0.4], [656.3, 1]], etiq: [[410.2, '410'], [434.0, '434'], [486.1, '486'], [656.3, '656']], l2: ['Raies visibles principales', '656 (rouge), 486 (bleu), 434 et 410 nm (violet)'], badge: 'Spectre de raies : celui de l\'hydrogène, dominé par la raie rouge à 656 nm' },
      laser: { type: 'une seule raie très fine (laser)', raies: [[632.8, 1]], etiq: [[632.8, '632,8']], l2: ['Longueur d\'onde', '632,8 nm (rouge), laser hélium-néon'], l3: ['Largeur relative Δλ₀/λ₀', '≈ 1,6 × 10⁻⁶'], badge: 'Laser : de loin la source la plus monochromatique' }
    };
    const planck = (l, T) => Math.pow(l, -5) / Math.expm1(HCK / (l * T));
    // part de la puissance émise par un corps chaud entre l1 et l2 (nm) : (15/π⁴) ∫ x³/(eˣ − 1) dx
    function partPlanck(l1, l2, T){
      const a = HCK / (l2 * T), b = HCK / (l1 * T), n = 400, h = (b - a) / n, f = x => x * x * x / Math.expm1(x);
      let s = f(a) + f(b); for(let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
      return 15 / Math.pow(Math.PI, 4) * s * h / 3;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T;

      if(mode === 'spectres'){
        // spectre d'émission de la source choisie, partie visible telle qu'on l'observe sur un écran noir
        const S = SOURCES[P.src], chaud = !S, Tk = P.T, lam = P.lam, court = W < 520;
        const g = { x: court ? 44 : 56, y: 40, l: W - (court ? 44 : 56) - 16, h: H - 150 };
        let fmax = 0; if(chaud) for(let l = 300; l <= 1000; l += 2) fmax = Math.max(fmax, planck(l, Tk));
        const bande = l => S.bandes.reduce((s, b) => { const z = (l - b[0]) / (b[1] / 2.355); return s + b[2] * Math.exp(-0.5 * z * z); }, 0);
        const f = chaud ? (l => planck(l, Tk) / fmax) : S.bandes ? bande : null;
        // domaines UV, visible, IR
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.07;
        ctx.fillRect(g.x, g.y, (g.l * 100) / 700, g.h); ctx.fillRect(g.x + g.l * 450 / 700, g.y, g.l * 250 / 700, g.h); ctx.globalAlpha = 1;
        const G = I.graphe(T, g, { xmin: 300, xmax: 1000, ymin: 0, ymax: 1.2, nx: 7, ny: 2, fmtX: v => court && Math.round(v / 100) % 2 ? '' : nb(v, 0), fmtY: v => nb(v, 1), titreY: 'intensité relative', titreX: 'λ₀ (nm)' });
        txt(ctx, C, 'UV', G.X(350), g.y + 13, C.muted, 'center', 'middle', true);
        txt(ctx, C, 'visible', G.X(575), g.y + 13, C.muted, 'center', 'middle', true);
        txt(ctx, C, 'IR', G.X(875), g.y + 13, C.muted, 'center', 'middle', true);
        const coul = (l, a) => l >= 380 && l <= 780 ? I.css(I.rgbLambda(l), a) : C.muted;
        if(f){
          // aire colorée sous la courbe (couleur de chaque longueur d'onde), contour à l'encre
          for(let px = 0; px < g.l; px++){ const l = 300 + 700 * (px + 0.5) / g.l, y = f(l); ctx.fillStyle = coul(l, 1); ctx.globalAlpha = l >= 380 && l <= 780 ? 0.85 : 0.3; ctx.fillRect(g.x + px, G.Y(y), 1.2, G.Y(0) - G.Y(y)); }
          ctx.globalAlpha = 1; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath();
          for(let px = 0; px <= g.l; px++){ const l = 300 + 700 * px / g.l, y = f(l); px ? ctx.lineTo(g.x + px, G.Y(y)) : ctx.moveTo(g.x + px, G.Y(y)); } ctx.stroke();
        } else {
          // raies : traits verticaux, hauteur = intensité relative (ordre de grandeur)
          S.raies.forEach(r => { const x = G.X(r[0]); ctx.fillStyle = coul(r[0], 1); ctx.globalAlpha = r[0] >= 380 && r[0] <= 780 ? 1 : 0.5; ctx.fillRect(x - 1.5, G.Y(r[1]), 3, G.Y(0) - G.Y(r[1])); });
          ctx.globalAlpha = 1;
          const lignes = [];
          S.etiq.forEach(e => {
            const r = S.raies.reduce((m, q) => Math.abs(q[0] - e[0]) < 4 ? Math.max(m, q[1]) : m, 0), x = G.X(e[0]);
            ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; const w = ctx.measureText(e[1]).width + 8;
            let k = 0; while(lignes[k] !== undefined && lignes[k] > x - w / 2) k++;
            lignes[k] = x + w / 2;
            txt(ctx, C, e[1], x, Math.max(g.y + 34, G.Y(r) - 10) - 17 * k, C.ink, 'center', 'middle', true);
          });
        }
        // curseur : longueur d'onde choisie
        seg(ctx, G.X(lam), g.y, G.X(lam), g.y + g.h, C.ink, 1.2, true);
        // bande du spectre observé (partie visible, sur un écran noir)
        const x1 = G.X(380), x2 = G.X(780), sy = g.y + g.h + 34, sh = 24;
        let emax = 0; if(f) for(let l = 380; l <= 780; l += 2) emax = Math.max(emax, f(l));
        for(let px = Math.floor(x1); px < x2; px++){
          const l = 300 + 700 * (px + 0.5 - g.x) / g.l;
          let e = 0;
          if(f) e = Math.pow(f(l) / emax, 0.6);
          else S.raies.forEach(r => { const d = Math.abs(G.X(r[0]) - (px + 0.5)); if(d < 2) e = Math.max(e, Math.pow(r[1], 0.6) * (1 - d / 2.5)); });
          ctx.fillStyle = I.css(I.rgbLambda(l), e); ctx.fillRect(px, sy, 1.2, sh);
        }
        txt(ctx, C, court ? 'spectre observé (visible)' : 'spectre observé (partie visible, de 380 à 780 nm)', x1, sy + sh + 13, C.muted, 'left');
        seg(ctx, G.X(lam), sy - 6, G.X(lam), sy + sh + 3, C.ink, 1.4);
        // indications
        const crown = 1.5048 + 4097 / (lam * lam), cur = ['Curseur λ₀ = ' + nb(lam, 0) + ' nm', couleur(lam) + ' · ν = ' + I.sci(C0 / (lam * 1e-9), 2) + ' Hz'], verre = ['Dans un verre crown (loi de Cauchy)', 'n = ' + nb(crown, 3) + ' · λ = λ₀/n = ' + nb(lam / crown, 0) + ' nm'];
        if(chaud){
          const lm = 2.898e6 / Tk, part = partPlanck(400, 750, Tk);
          const ou = lm < 400 ? 'ultraviolet' : lm > 750 ? 'infrarouge' : 'visible';
          badge(ou === 'visible' ? 'Spectre continu : maximum dans le visible, la lumière paraît blanche' : ou === 'infrarouge' ? 'Spectre continu : maximum dans l\'infrarouge, l\'essentiel du rayonnement est invisible' : 'Spectre continu : maximum dans l\'ultraviolet, lumière blanc bleuté', ou === 'infrarouge' ? 'pseudo' : '');
          info([['Spectre', 'continu (corps chaud à ' + nb(Tk, 0) + ' K)'], ['Maximum d\'émission', nb(lm, 0) + ' nm (' + (ou === 'visible' ? couleur(lm) : ou) + ')'], ['Part émise dans le visible', nb(100 * part, 0) + ' %'], cur, verre]);
        } else {
          let l3 = S.l3;
          if(!l3){ const r = S.raies.reduce((m, q) => Math.abs(q[0] - lam) < Math.abs(m[0] - lam) ? q : m); l3 = ['Raie la plus proche du curseur', nb(r[0], 1) + ' nm (' + couleur(r[0]) + ')']; }
          badge(S.badge);
          info([['Spectre', S.type], S.l2, l3, cur, verre]);
        }
        dessiner.etat = { mode, src: P.src };
      }

      if(mode === 'dioptre'){
        // un rayon (incident, réfléchi, réfracté) avec ses angles ; à droite, la courbe i₂(i₁)
        const n1 = P.n1, n2 = P.n2, i1 = P.inc * RAD, large = W >= 640;
        const zw = large ? W * 0.56 : W, cx = zw / 2, cy = H * 0.5, L = Math.min(zw / 2 - 20, H * 0.44);
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.03 + 0.16 * (n1 - 1); ctx.fillRect(0, 0, zw, cy); ctx.globalAlpha = 0.03 + 0.16 * (n2 - 1); ctx.fillRect(0, cy, zw, H - cy); ctx.globalAlpha = 1;
        seg(ctx, 0, cy, zw, cy, C.ink, 1.6); seg(ctx, cx, cy - L, cx, cy + L, C.muted, 1, true);
        txt(ctx, C, 'normale', cx + 6, cy - L + 8, C.muted, 'left', 'middle', true);
        const s2 = n1 * Math.sin(i1) / n2, total = s2 > 1, i2 = total ? 0 : Math.asin(s2), R = fresnel(n1, n2, i1);
        rayon(ctx, cx - L * Math.sin(i1), cy - L * Math.cos(i1), cx, cy, C.accent, 2.6);
        rayon(ctx, cx, cy, cx + L * Math.sin(i1), cy - L * Math.cos(i1), C.accent, 0.8 + 1.8 * Math.sqrt(R));
        if(!total) rayon(ctx, cx, cy, cx + L * Math.sin(i2), cy + L * Math.cos(i2), T.chap, 0.8 + 1.8 * Math.sqrt(1 - R));
        const r = Math.min(46, L * 0.3);
        angle(ctx, C, cx, cy, r, -Math.PI / 2 - i1, -Math.PI / 2, C.accent, 'i₁');
        angle(ctx, C, cx, cy, r + 6, -Math.PI / 2, -Math.PI / 2 + i1, C.accent, 'i₁′');
        if(!total) angle(ctx, C, cx, cy, r, Math.PI / 2 - i2, Math.PI / 2, T.chap, 'i₂');
        txt(ctx, C, 'n₁ = ' + nb(n1, 2), 10, cy - 16, C.ink, 'left', 'middle', true); txt(ctx, C, 'n₂ = ' + nb(n2, 2), 10, cy + 16, C.ink, 'left', 'middle', true);
        if(total) txt(ctx, C, 'réflexion totale', cx + 10, cy + 26, C.accent, 'left', 'middle', true);
        const il = n2 < n1 ? Math.asin(n2 / n1) / RAD : null, i2max = n2 >= n1 ? Math.asin(n1 / n2) / RAD : null;
        if(large){
          const g = { x: zw + 52, y: 40, l: W - zw - 68, h: H - 92 };
          if(il !== null){ ctx.fillStyle = C.accent; ctx.globalAlpha = 0.08; ctx.fillRect(g.x + g.l * il / 90, g.y, g.l * (90 - il) / 90, g.h); ctx.globalAlpha = 1; }
          const G = I.graphe(T, g, { xmin: 0, xmax: 90, ymin: 0, ymax: 90, nx: 3, ny: 3, fmtX: v => nb(v, 0) + '°', fmtY: v => nb(v, 0) + '°', titreY: 'réfraction i₂', titreX: 'incidence i₁' });
          seg(ctx, G.X(0), G.Y(0), G.X(90), G.Y(90), C.muted, 1, true);
          txt(ctx, C, 'i₂ = i₁', G.X(86), G.Y(86) + 4, C.muted, 'right', 'top');
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); let on = false;
          for(let k = 0; k <= 360; k++){ const a = 90 * k / 360, s = n1 * Math.sin(a * RAD) / n2; if(s > 1){ on = false; continue; } const b = Math.asin(s) / RAD; on ? ctx.lineTo(G.X(a), G.Y(b)) : ctx.moveTo(G.X(a), G.Y(b)); on = true; }
          ctx.stroke();
          if(il !== null){
            seg(ctx, G.X(il), g.y, G.X(il), g.y + g.h, C.accent, 1.2, true);
            txt(ctx, C, 'angle limite ' + nb(il, 1) + '°', il < 50 ? G.X(il) + 4 : G.X(il) - 4, g.y + 13, C.accent, il < 50 ? 'left' : 'right', 'middle', true);
            const zl = g.l * (90 - il) / 90;
            if(zl > 18){ ctx.save(); ctx.translate(G.X((il + 90) / 2), g.y + g.h / 2); ctx.rotate(-Math.PI / 2); txt(ctx, C, 'réflexion totale', 0, 0, C.accent, 'center'); ctx.restore(); }
          } else {
            seg(ctx, g.x, G.Y(i2max), g.x + g.l, G.Y(i2max), C.accent, 1.2, true);
            txt(ctx, C, 'réfraction limite ' + nb(i2max, 1) + '°', g.x + 6, G.Y(i2max) - 11, C.accent, 'left', 'middle', true);
          }
          ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(P.inc), total ? G.Y(90) : G.Y(i2 / RAD), 5, 0, TAU); ctx.fill();
        }
        badge(total ? 'Réflexion totale : i₁ dépasse l\'angle limite, toute la lumière est réfléchie' : n2 > n1 ? 'Vers un milieu plus réfringent : le rayon se rapproche de la normale' : n2 < n1 ? 'Vers un milieu moins réfringent : le rayon s\'écarte de la normale' : 'Mêmes indices : le rayon n\'est pas dévié', total ? 'critique' : '');
        info([['Incidence i₁ (= réflexion i₁′)', nb(P.inc, 0) + '°'], ['Réfraction i₂', total ? 'aucune : réflexion totale' : nb(i2 / RAD, 1) + '°'], ['n₁ sin i₁ (= n₂ sin i₂ s\'il y a réfraction)', nb(n1 * Math.sin(i1), 3)],
          il !== null ? ['Angle limite (réflexion totale au-delà)', nb(il, 1) + '°'] : ['Réfraction limite (i₁ = 90°)', nb(i2max, 1) + '°'],
          total ? ['Déviation du rayon réfléchi', nb(180 - 2 * P.inc, 0) + '°'] : ['Déviation du rayon réfracté', nb(Math.abs(P.inc - i2 / RAD), 1) + '°']]);
        dessiner.etat = { mode, total };
      }

      if(mode === 'profondeur'){
        // point A au fond (profondeur h) d'un liquide d'indice n, vu d'en haut : rayons d'inclinaisons croissantes et images A′
        const n = P.n2, h = P.h, amax = P.ouv * RAD, court = W < 520, sc = Math.min((W - 40) / 3.2, (H - 80) / (1.3 * h)), sy = 60 + 0.25 * h * sc, ax = W / 2, ay = sy + h * sc;
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.12; ctx.fillRect(0, sy, W, H - sy); ctx.globalAlpha = 1; seg(ctx, 0, sy, W, sy, C.ink, 1.6);
        txt(ctx, C, 'air', 10, sy - 14, C.muted); txt(ctx, C, 'liquide (n = ' + nb(n, 2) + ')', 10, sy + 16, C.muted, 'left', 'middle', true);
        let ymin = Infinity, ymax = -Infinity;
        for(let k = 1; k <= 6; k++){
          const a = amax * k / 6, s = n * Math.sin(a), xs = h * Math.tan(a);
          if(s >= 1){ seg(ctx, ax, ay, ax + xs * sc, sy, C.accent, 1.2, true); seg(ctx, ax, ay, ax - xs * sc, sy, C.accent, 1.2, true); continue; }
          const b = Math.asin(s), hp = xs / Math.tan(b);  // image : le prolongement du rayon émergent coupe la verticale de A
          ymin = Math.min(ymin, hp); ymax = Math.max(ymax, hp);
          [1, -1].forEach(sg => { const X = ax + sg * xs * sc; seg(ctx, ax, ay, X, sy, T.chap, 1.6); rayon(ctx, X, sy, X + sg * 80 * Math.sin(b), sy - 80 * Math.cos(b), T.chap, 1.6); seg(ctx, X, sy, ax, sy + hp * sc, C.muted, 1, true); });
        }
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, TAU); ctx.fill(); txt(ctx, C, 'A', ax + 9, ay, C.ink, 'left', 'middle', true);
        if(isFinite(ymin)){ ctx.strokeStyle = C.green; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, sy + ymin * sc - 2); ctx.lineTo(ax, sy + ymax * sc + 2); ctx.stroke(); txt(ctx, C, 'images A′', ax - 10, sy + (ymin + ymax) / 2 * sc, C.green, 'right', 'middle', true); }
        const hg = h / n;
        seg(ctx, ax - 40, sy + hg * sc, ax + 40, sy + hg * sc, C.accent, 1.4, true); txt(ctx, C, court ? 'h/n (Gauss)' : 'h/n (conditions de Gauss)', ax + 46, sy + hg * sc, C.accent, 'left', 'middle', true);
        const il = Math.asin(1 / n) / RAD;
        badge(P.ouv <= 15 ? 'Rayons peu inclinés : les images se superposent, stigmatisme approché' : 'Rayons inclinés : les images s\'étalent, pas de stigmatisme rigoureux', P.ouv <= 15 ? '' : 'critique');
        info([['Profondeur réelle h', nb(h, 2) + ' m'], ['Profondeur apparente h/n (conditions de Gauss)', nb(hg, 3) + ' m'], ['Étalement des images A′', isFinite(ymin) ? nb(100 * (ymax - ymin), 1) + ' cm' : 'aucun rayon ne sort'], ['Angle limite (aucun rayon ne sort au-delà)', nb(il, 1) + '°'], ['Indice du liquide', nb(n, 2)]]);
        dessiner.etat = { mode, etal: ymax - ymin };
      }

      if(mode === 'miroir'){
        // miroir plan vertical (x = 0, de 0,3 à 1,5 m) ; objet AB vertical à la distance xo ; œil en (2,2 ; 1,6)
        const xo = P.xo, yo = P.yo, ex = 2.2, ey = 1.6, ym0 = 0.3, ym1 = 1.5, sc = Math.min((W - 30) / 5.8, (H - 50) / 2.7), ox = W / 2, oy = Math.min(H - 30, (H + 2.6 * sc) / 2 + 8), X = x => ox + sc * x, Y = y => oy - sc * y;
        // champ de vision : ce que l'œil voit dans le miroir (rayons issus de l'image de l'œil par les bords du miroir)
        ctx.save(); ctx.beginPath(); ctx.rect(X(0), 0, W - X(0), oy); ctx.clip();
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.beginPath(); ctx.moveTo(X(0), Y(ym0)); ctx.lineTo(X(4), Y(ym0 + (ym0 - ey) * 4 / ex)); ctx.lineTo(X(4), Y(ym1 + (ym1 - ey) * 4 / ex)); ctx.lineTo(X(0), Y(ym1)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
        seg(ctx, X(-3.2), oy, X(3.2), oy, C.muted, 1); seg(ctx, X(0), Y(0), X(0), Y(2.8), C.grid, 1, true); seg(ctx, X(0), Y(ym0), X(0), Y(ym1), C.ink, 4);
        txt(ctx, C, 'miroir', X(0) + 6, Y(ym1) - 10, C.ink, 'left', 'middle', true);
        // partie de l'objet vue : son point de réflexion yi = y(1 − k) + ey k tombe sur le miroir
        const k = xo / (xo + ex), yr = y => y * (1 - k) + ey * k, v0 = Math.max(0, (ym0 - ey * k) / (1 - k)), v1 = Math.min(yo, (ym1 - ey * k) / (1 - k)), vu = v1 > v0 + 1e-6, entier = vu && v0 <= 1e-6 && v1 >= yo - 1e-6;
        // objet AB (flèche) et image A′B′ (symétrique, virtuelle, en tirets)
        I.fleche(ctx, X(xo), Y(0), X(xo), Y(yo), C.accent, 2.4, 10);
        seg(ctx, X(-xo), Y(0), X(-xo), Y(yo), C.accent, 2, true);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(X(-xo), Y(yo)); ctx.lineTo(X(-xo) - 5, Y(yo) + 9); ctx.lineTo(X(-xo) + 5, Y(yo) + 9); ctx.closePath(); ctx.fill();
        if(vu){ seg(ctx, X(xo) + 5, Y(v0), X(xo) + 5, Y(v1), C.green, 4); seg(ctx, X(-xo) - 5, Y(v0), X(-xo) - 5, Y(v1), C.green, 4); }
        txt(ctx, C, 'B', X(xo) + 10, Y(yo), C.accent, 'left', 'middle', true); txt(ctx, C, 'A', X(xo) + 10, Y(0) - 9, C.accent, 'left', 'middle', true);
        txt(ctx, C, 'B′', X(-xo) - 10, Y(yo), C.accent, 'right', 'middle', true); txt(ctx, C, 'A′', X(-xo) - 10, Y(0) - 9, C.accent, 'right', 'middle', true);
        // œil
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(ex), Y(ey), 6, 0, TAU); ctx.fill(); txt(ctx, C, 'œil', X(ex) + 9, Y(ey), C.ink, 'left', 'middle', true);
        // rayons utiles : des bords de la partie vue vers l'œil, par le miroir ; prolongements vers l'image
        if(vu) [v0, v1].forEach(y => { const yi = yr(y); rayon(ctx, X(xo), Y(y), X(0), Y(yi), C.accent, 1.6); rayon(ctx, X(0), Y(yi), X(ex), Y(ey), C.accent, 1.6); seg(ctx, X(-xo), Y(y), X(0), Y(yi), C.accent, 1, true); });
        const utile = yo * ex / (xo + ex);
        badge(entier ? 'Objet vu en entier : son image A′B′ est le symétrique de AB par rapport au miroir' : vu ? 'Objet vu en partie seulement : pour cette position, le miroir est trop court ou mal placé' : 'Objet hors du champ de vision : aucun rayon réfléchi n\'atteint l\'œil', entier ? '' : vu ? 'pseudo' : 'critique');
        info([['Distances au miroir', 'objet ' + nb(xo, 1) + ' m · image ' + nb(xo, 1) + ' m'], ['Image A′B′', 'virtuelle, droite, de même taille'], ['Hauteur de miroir utile pour tout voir', nb(utile, 2) + ' m (miroir : 1,20 m)'], ['Partie de l\'objet vue', vu ? (entier ? 'en entier' : 'de ' + nb(v0, 2) + ' à ' + nb(v1, 2) + ' m de hauteur') : 'aucune'], ['Zone verte', 'champ de vision du miroir pour cet œil']]);
        dessiner.etat = { mode, vu, entier };
      }

      if(mode === 'fibre'){
        // cœur n₁ = 1,50, gaine n₂ : rayon axial et rayon limite ; impulsions émises et reçues (dispersion intermodale)
        const n1 = 1.5, n2 = Math.min(P.ng, 1.499), L = P.L * 1000, D = P.D * 1e6, Tb = 1 / D, ON = Math.sqrt(n1 * n1 - n2 * n2), ta = Math.asin(Math.min(1, ON)), tmin = n1 * L / C0, dt = tmin * (n1 - n2) / n2, court = W < 520;
        const x0 = court ? 56 : 70, x1 = W - 16, cy = H * 0.23, h = Math.min(44, H * 0.1);
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.12; ctx.fillRect(x0, cy - h - 14, x1 - x0, 2 * h + 28); ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.14; ctx.fillRect(x0, cy - h, x1 - x0, 2 * h); ctx.globalAlpha = 1;
        seg(ctx, x0, cy - h, x1, cy - h, C.ink, 1.2); seg(ctx, x0, cy + h, x1, cy + h, C.ink, 1.2);
        // cône d'acceptance (dans l'air)
        const lc = x0 - 8, tc = Math.tan(ta);
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 - lc, cy - lc * tc); ctx.lineTo(x0 - lc, cy + lc * tc); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        seg(ctx, x0, cy, x1, cy, C.green, 2);
        // rayon limite : inclinaison r sur l'axe, cos r = n₂/n₁ (incidence égale à l'angle limite sur la gaine)
        const r = Math.acos(n2 / n1), tr = Math.tan(r); let x = x0, y = cy, dir = -1;
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - lc, cy + lc * tc); ctx.lineTo(x, y);
        while(x < x1){ const yc = dir < 0 ? cy - h : cy + h, dx = Math.abs(yc - y) / tr; let xn = x + dx, yn = yc; if(xn > x1){ yn = y + dir * (x1 - x) * tr; xn = x1; } ctx.lineTo(xn, yn); x = xn; y = yn; dir = -dir; }
        ctx.stroke();
        txt(ctx, C, 'θa = ' + nb(ta / RAD, 1) + '°', 4, cy - h - 22, C.green, 'left', 'middle', true);
        txt(ctx, C, 'cœur n₁ = 1,50', x1 - 6, cy - h + 12, C.ink, 'right', 'middle', true);
        txt(ctx, C, 'gaine n₂ = ' + nb(n2, 3), x1 - 6, cy + h + 7, C.ink, 'right', 'middle', true);
        txt(ctx, C, court ? 'rayon axial (vert), rayon limite (rouge)' : 'rayon axial (vert) : trajet le plus court ; rayon limite (rouge) : le plus long', x0, cy + h + 30, C.muted, 'left', 'middle');
        // impulsions : bits 1, 0, 1, 1 émis toutes les Tb ; reçus étalés uniformément sur δt (courbe normalisée)
        const bits = [1, 0, 1, 1], sg = 0.08 * Tb, ech = 4 * Tb + dt < 2e-6 ? 1e9 : 1e6, t0 = 0;
        const etendue = (4 * Tb + dt) * ech, brut = etendue / (court ? 4 : 5), p10 = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p10, pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p10, ng = Math.ceil(etendue / pas - 1e-9), tmax = ng * pas / ech;
        const tk = k => (k + 0.5) * Tb, emis = t => bits.reduce((s, b, k) => s + b * Math.exp(-0.5 * ((t - tk(k)) / sg) ** 2), 0);
        const recu = dt < 1e-3 * sg ? emis : t => bits.reduce((s, b, k) => s + b * (Phi((t - tk(k)) / sg) - Phi((t - tk(k) - dt) / sg)), 0);
        let rmax = 0; for(let i = 0; i <= 600; i++) rmax = Math.max(rmax, recu(t0 + (tmax - t0) * i / 600));
        const g = { x: court ? 44 : 56, y: H * 0.5 + 6, l: W - (court ? 44 : 56) - 16, h: H * 0.5 - 52 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tmax * ech, ymin: 0, ymax: 1.2, nx: ng, ny: 2, fmtX: v => nb(v, pas < 1 ? 1 : 0), fmtY: v => nb(v, 1), titreY: 'signal émis (tirets) et reçu', titreX: ech === 1e9 ? 't (ns)' : 't (µs)' });
        const trace = (fn, k, c, w, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 700; i++){ const t = t0 + (tmax - t0) * i / 700, yv = fn(t) / k; i ? ctx.lineTo(G.X(t * ech), G.Y(yv)) : ctx.moveTo(G.X(t * ech), G.Y(yv)); } ctx.stroke(); ctx.setLineDash([]); };
        trace(emis, 1, C.muted, 1.4, true); trace(recu, rmax, T.chap, 2.4);
        const q = D * dt;
        badge(q <= 0.5 ? 'Débit compatible : les impulsions reçues restent bien séparées (D ≤ 1/δt)' : q <= 1 ? 'À la limite : les impulsions élargies deviennent jointives (D ≈ 1/δt)' : 'Débit trop élevé : les impulsions reçues se chevauchent (D > 1/δt)', q <= 0.5 ? '' : q <= 1 ? 'pseudo' : 'critique');
        info([['Ouverture numérique, acceptance', 'ON = ' + nb(ON, 3) + ' · θa = ' + nb(ta / RAD, 1) + '°'], ['Dispersion intermodale δt sur ' + nb(P.L, 1) + ' km', duree(dt)], ['Débit maximal ≈ 1/δt', debit(1 / dt)], ['Durée d\'un bit 1/D', duree(Tb)], ['Trajet du rayon axial t_min = n₁L/c', duree(tmin)]]);
        dessiner.etat = { mode, dt, q };
      }
    }
    window.drawOg = dessiner;

    document.querySelectorAll('#og-simu [data-og-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ogMode;
      // indice de départ propre au cas : verre, eau
      const n2 = { dioptre: 1.5, profondeur: 1.33 }[mode], e = $('n2');
      if(n2 && e && +e.value !== n2){ e.value = n2; e.dispatchEvent(new Event('input', { bubbles: true })); }
      document.querySelectorAll('#og-simu [data-og-mode]').forEach(x => x.classList.toggle('active', x === b));
      visibilite();
      dessiner();
    }));
    document.querySelectorAll('#og-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    document.querySelectorAll('#og-simu .sim-controls select').forEach(s => s.addEventListener('change', () => { visibilite(); dessiner(); }));
    visibilite();
    lire();
  })();
})();
