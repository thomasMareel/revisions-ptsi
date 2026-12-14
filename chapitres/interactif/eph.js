/* ===== Diagrammes potentiel-pH, 1ʳᵉ année (eph, préfixe eph) =====
   Schémas interactifs du cours (§1 : diagramme du fer, concentration de tracé réglable, espèce présente en
   un point (pH, E) ; §5 : diagramme de l'eau, oxydation et réduction du solvant) et simulateur
   « Diagrammes potentiel-pH » à quatre cas : lire le diagramme du fer (zones de corrosion de 2ᵉ année en
   option), stabilité de l'eau, fer face à l'eau et au dioxygène (superposition), dismutation du dichlore
   selon le pH. Données (25 °C, pente 0,06 V par unité de pH) : E°(Fe³⁺/Fe²⁺) = 0,77 V, E°(Fe²⁺/Fe) = −0,44 V,
   pKs Fe(OH)₃ = 38, Fe(OH)₂ = 15,1 ; E°(HClO/Cl₂) = 1,63 V, E°(Cl₂/Cl⁻) = 1,36 V, pKa(HClO/ClO⁻) = 7,5,
   Cl₂ sous 1 bar ; eau : O₂/H₂O E = 1,23 − 0,06 pH, H⁺/H₂ E = −0,06 pH (gaz sous 1 bar). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');
  const V = (E, d) => moins(nb(E, d == null ? 2 : d)) + ' V';

  /* ---------- fer : frontières pour la concentration de tracé c = 10^lc (mol/L) ---------- */
  function fer(lc){
    const pH1 = 14 - (38 + lc) / 3, pH2 = 14 - (15.1 + lc) / 2;          // apparition de Fe(OH)₃, de Fe(OH)₂
    const E32 = p => p < pH1 ? 0.77 : p < pH2 ? 0.77 + 0.06 * (4 - lc) - 0.18 * p : 0.77 + 0.06 * (-38 + 15.1 + 14) - 0.06 * p;
    const E20 = p => p < pH2 ? -0.44 + 0.03 * lc : -0.44 + 0.03 * (-15.1 + 28) - 0.06 * p;
    const espece = (p, E) => E > E32(p) ? (p < pH1 ? 'Fe³⁺' : 'Fe(OH)₃') : E > E20(p) ? (p < pH2 ? 'Fe²⁺' : 'Fe(OH)₂') : 'Fe';
    // domaines (polygones dans le plan pH-E), bornés en potentiel par [Emin, Emax]
    function domaines(Emin, Emax){
      const a = pH1, b = pH2, Eb3 = E32(b - 1e-9), Eb2 = E20(b - 1e-9);
      return {
        'Fe³⁺': [[0, Emax], [a, Emax], [a, 0.77], [0, 0.77]],
        'Fe(OH)₃': [[a, Emax], [14, Emax], [14, E32(14)], [b, Eb3], [a, 0.77]],
        'Fe²⁺': [[0, 0.77], [a, 0.77], [b, Eb3], [b, Eb2], [0, E20(0)]],
        'Fe(OH)₂': [[b, Eb3], [14, E32(14)], [14, E20(14)], [b, Eb2]],
        'Fe': [[0, E20(0)], [b, Eb2], [14, E20(14)], [14, Emin], [0, Emin]]
      };
    }
    // frontière au-dessus et au-dessous du point, au pH p
    function voisines(p, sp){
      const n32 = p < pH1 ? 'Fe³⁺/Fe²⁺' : p < pH2 ? 'Fe(OH)₃/Fe²⁺' : 'Fe(OH)₃/Fe(OH)₂', n20 = p < pH2 ? 'Fe²⁺/Fe' : 'Fe(OH)₂/Fe';
      const haut = (sp === 'Fe³⁺' || sp === 'Fe(OH)₃') ? null : sp === 'Fe' ? [n20, E20(p)] : [n32, E32(p)];
      const bas = sp === 'Fe' ? null : (sp === 'Fe²⁺' || sp === 'Fe(OH)₂') ? [n20, E20(p)] : [n32, E32(p)];
      return { haut, bas };
    }
    return { pH1, pH2, E32, E20, espece, domaines, voisines };
  }
  const NATURE = { 'Fe³⁺': ['+III', 1], 'Fe²⁺': ['+II', 1], 'Fe(OH)₃': ['+III', 0], 'Fe(OH)₂': ['+II', 0], 'Fe': ['0', 0] };
  const FOND = { 'Fe³⁺': 'accent', 'Fe²⁺': 'accent2', 'Fe(OH)₃': 'amber', 'Fe(OH)₂': 'green', 'Fe': 'muted' };
  const ZONE = { 'Fe': 'immunité', 'Fe²⁺': 'corrosion', 'Fe³⁺': 'corrosion', 'Fe(OH)₂': 'passivation', 'Fe(OH)₃': 'passivation' };
  const eau = { O2: p => 1.23 - 0.06 * p, H2: p => -0.06 * p };
  const decrire = sp => NATURE[sp][1] ? sp + ', espèce dissoute majoritaire (n.o. ' + NATURE[sp][0] + ')' : (sp === 'Fe' ? 'Fe, le métal existe (solide, n.o. 0)' : sp + ', solide présent (n.o. ' + NATURE[sp][0] + ')');

  /* ---------- chlore : Cl⁻, Cl₂ (1 bar), HClO, ClO⁻ ; espèces dissoutes à c = 10^lc ---------- */
  function chlore(lc){
    const Ea = 1.36 - 0.06 * lc;                         // Cl₂/Cl⁻ : horizontale
    const Eb = p => 1.63 + 0.06 * lc - 0.06 * p;         // HClO/Cl₂ : pente −0,06
    const Ec = p => 1.495 - 0.03 * p;                    // HClO/Cl⁻ : pente −0,03
    const Ed = p => 1.72 - 0.06 * p;                     // ClO⁻/Cl⁻ : pente −0,06
    const pd = 4.5 + 2 * lc, pKa = 7.5;                  // seuil de dismutation de Cl₂ (Ea = Eb)
    const bas = p => p < pd ? Eb(p) : p < pKa ? Ec(p) : Ed(p);   // bas du domaine du chlore(+I)
    function domaines(Emin, Emax){
      const d = {};
      if(pd > 0){
        d['Cl⁻'] = [[0, Emin], [14, Emin], [14, Ed(14)], [pKa, Ec(pKa)], [pd, Ea], [0, Ea]];
        d['Cl₂'] = [[0, Ea], [pd, Ea], [0, Eb(0)]];
        d['HClO'] = [[0, Emax], [pKa, Emax], [pKa, Ec(pKa)], [pd, Ea], [0, Eb(0)]];
      } else {
        d['Cl⁻'] = [[0, Emin], [14, Emin], [14, Ed(14)], [pKa, Ec(pKa)], [0, Ec(0)]];
        d['HClO'] = [[0, Emax], [pKa, Emax], [pKa, Ec(pKa)], [0, Ec(0)]];
      }
      d['ClO⁻'] = [[pKa, Emax], [14, Emax], [14, Ed(14)], [pKa, Ec(pKa)]];
      return d;
    }
    return { Ea, Eb, Ec, Ed, pd, pKa, bas, domaines };
  }
  const FOND_CL = { 'Cl⁻': 'accent2', 'Cl₂': 'green', 'HClO': 'accent', 'ClO⁻': 'amber' };

  /* ---------- tracé SVG commun : cadre pH 0-14, E de Emin à Emax ---------- */
  function cadreSVG(f, c, Emin, Emax, pasE){
    const { el, texte } = f, X = p => c.x0 + (c.x1 - c.x0) * p / 14, Y = E => c.y0 - (c.y0 - c.y1) * (E - Emin) / (Emax - Emin);
    for(let E = Math.ceil(Emin / pasE) * pasE; E <= Emax + 1e-9; E += pasE){
      el('line', { x1: c.x0, y1: Y(E), x2: c.x1, y2: Y(E), class: 'sk-grid', opacity: 0.6 });
      texte(f.svg, c.x0 - 5, Y(E) + 4, moins(nb(E, Math.abs(E - Math.round(E)) < 1e-9 ? 0 : 1)), { class: 'lab-muted', 'text-anchor': 'end' });
    }
    [0, 2, 4, 6, 8, 10, 12, 14].forEach(p => texte(f.svg, X(p), c.y0 + 15, String(p), { class: 'lab-muted', 'text-anchor': 'middle' }));
    texte(f.svg, c.x1, c.y0 + 30, 'pH', { class: 'lab-muted lab-it', 'text-anchor': 'end' });
    texte(f.svg, c.x0, c.y1 - 7, 'E (V)', { class: 'lab-muted lab-it', 'text-anchor': 'middle' });
    return { X, Y };
  }
  const poly = (f, X, Y, pts, cls) => f.el('polygon', { points: I.pts(pts.map(q => [X(q[0]), Y(q[1])])), class: cls });
  const droite = (f, X, Y, fn, cls, tiret) => f.el('line', { x1: X(0), y1: Y(fn(0)), x2: X(14), y2: Y(fn(14)), class: cls, 'stroke-dasharray': tiret ? '6 4' : null });

  /* ================= Schémas du cours ================= */

  /* §1 — diagramme du fer ; concentration de tracé et point (pH, E) réglables */
  I.figure('eph-fer', {
    titre: 'Diagramme potentiel-pH du fer : quelle espèce trouve-t-on en un point ?',
    vue: [560, 340], vueEtroite: [360, 420],
    reglages: [
      { id: 'lc', lib: 'Concentration de tracé (échelle logarithmique)', min: -6, max: 0, pas: 0.5, val: -2, fmt: v => I.sci(Math.pow(10, v), 1) + ' mol/L' },
      { id: 'ph', lib: 'pH du point', min: 0, max: 14, pas: 0.1, val: 5, fmt: v => nb(v, 1) },
      { id: 'E', lib: 'Potentiel du point', min: -1, max: 1.6, pas: 0.02, val: 0.2, fmt: v => V(v) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, F = fer(P.lc), Emin = -1, Emax = 1.6;
      const c = { x0: N ? 38 : 50, x1: f.W - 14, y0: f.H - 36, y1: N ? 74 : 62 };
      const { X, Y } = cadreSVG(f, c, Emin, Emax, 0.5);
      const D = F.domaines(Emin, Emax);
      Object.keys(D).forEach(k => poly(f, X, Y, D[k], 'fl-' + FOND[k] + '-soft'));
      droite(f, X, Y, eau.O2, 'sk-muted', true); droite(f, X, Y, eau.H2, 'sk-muted', true);
      Object.keys(D).forEach(k => poly(f, X, Y, D[k], 'sk-chap').setAttribute('stroke-width', '1.8'));
      el('rect', { x: c.x0, y: c.y1, width: c.x1 - c.x0, height: c.y0 - c.y1, class: 'sk-ink', fill: 'none' });
      // noms des espèces (Fe(OH)₂ dans le haut du coin entre ses deux frontières, au-dessus de la droite H⁺/H₂)
      const pOH2 = N ? 11.6 : 12;
      [['Fe³⁺', F.pH1 / 2, 1.25], ['Fe(OH)₃', 9.5, 1.2], ['Fe²⁺', 2.6, 0.22], ['Fe(OH)₂', pOH2, F.E32(pOH2) - (N ? 0.15 : 0.17)], ['Fe', 5, -0.8]]
        .forEach(([t, p, E]) => texte(f.svg, X(p), Y(E), t, { class: 'lab-b' + (NATURE[t][1] ? '' : ' lab-it'), 'text-anchor': 'middle' }));
      texte(f.svg, X(13.9), Y(eau.O2(13.9)) + 14, 'O₂/H₂O', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, X(0.15), Y(eau.H2(0.15)) - 6, 'H⁺/H₂', { class: 'lab-muted' });
      const sp = F.espece(P.ph, P.E);
      el('circle', { cx: X(P.ph), cy: Y(P.E), r: 6.5, class: 'fl-accent sk-ink' }).setAttribute('stroke-width', '1.5');
      texte(f.svg, 10, 18, N ? decrire(sp).replace(', espèce dissoute majoritaire', ' : dissous, majoritaire').replace(', solide présent', ' : solide, présent').replace(', le métal existe', ' : le métal existe') : 'En (pH ' + nb(P.ph, 1) + ' ; ' + V(P.E) + ') : ' + decrire(sp), { class: 'lab-b' });
      texte(f.svg, 10, 36, N ? 'Fe(OH)₃ dès pH ' + nb(F.pH1, 1) + ' ; Fe(OH)₂ dès pH ' + nb(F.pH2, 1) : 'Fe³⁺/Fe(OH)₃ à pH ' + nb(F.pH1, 2) + ' ; Fe²⁺/Fe(OH)₂ à pH ' + nb(F.pH2, 2) + ' ; Fe²⁺/Fe à ' + V(F.E20(0)), { class: 'lab-muted' });
      if(N) texte(f.svg, 10, 53, 'Fe²⁺/Fe à ' + V(F.E20(0)), { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — diagramme de l'eau : stabilité entre H⁺/H₂ et O₂/H₂O */
  I.figure('eph-eau', {
    titre: 'Diagramme potentiel-pH de l\'eau : domaine de stabilité du solvant',
    vue: [560, 320], vueEtroite: [360, 380],
    reglages: [
      { id: 'ph', lib: 'pH', min: 0, max: 14, pas: 0.1, val: 7, fmt: v => nb(v, 1) },
      { id: 'E', lib: 'Potentiel imposé', min: -1, max: 1.6, pas: 0.02, val: 1.2, fmt: v => V(v) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Emin = -1, Emax = 1.6;
      const c = { x0: N ? 38 : 50, x1: f.W - 14, y0: f.H - 36, y1: N ? 74 : 62 };
      const { X, Y } = cadreSVG(f, c, Emin, Emax, 0.5);
      poly(f, X, Y, [[0, 1.23], [14, 1.23 - 0.84], [14, -0.84], [0, 0]], 'fl-green-soft');
      droite(f, X, Y, eau.O2, 'sk-accent').setAttribute('stroke-width', '2.4');
      droite(f, X, Y, eau.H2, 'sk-accent2').setAttribute('stroke-width', '2.4');
      el('rect', { x: c.x0, y: c.y1, width: c.x1 - c.x0, height: c.y0 - c.y1, class: 'sk-ink', fill: 'none' });
      texte(f.svg, X(N ? 0.3 : 0.4), Y(1.45), N ? 'O₂ : eau oxydée' : 'O₂ : l\'eau est oxydée', { class: 'lab-accent lab-b' });
      texte(f.svg, X(7), Y(0.42), 'H₂O stable', { class: 'lab-green lab-b', 'text-anchor': 'middle' });
      texte(f.svg, X(N ? 13.8 : 13.6), Y(-0.88), N ? 'H₂ : eau réduite' : 'H₂ : l\'eau est réduite', { class: 'lab-accent2 lab-b', 'text-anchor': 'end' });
      if(!N){
        texte(f.svg, X(9.2), Y(eau.O2(9.2)) - 8, 'E = 1,23 − 0,06 pH', { class: 'lab-accent' });
        texte(f.svg, X(0.4), Y(eau.H2(0.4)) + 16, 'E = −0,06 pH', { class: 'lab-accent2' });
      }
      const Eo = eau.O2(P.ph), Eh = eau.H2(P.ph);
      const etat = P.E > Eo ? (N ? 'l\'eau est oxydée en O₂' : 'au-dessus de O₂/H₂O : l\'eau est oxydée en dioxygène') : P.E < Eh ? (N ? 'l\'eau est réduite en H₂' : 'au-dessous de H⁺/H₂ : l\'eau est réduite en dihydrogène') : (N ? 'l\'eau est stable' : 'entre les deux frontières : l\'eau est stable');
      el('circle', { cx: X(P.ph), cy: Y(P.E), r: 6.5, class: 'fl-ink' });
      texte(f.svg, 10, 18, etat, { class: 'lab-b' });
      texte(f.svg, 10, 36, (N ? '' : 'à pH ' + nb(P.ph, 1) + ' : ') + 'O₂/H₂O à ' + V(Eo) + ', H⁺/H₂ à ' + V(Eh) + (N ? '' : ' (écart constant : 1,23 V)'), { class: 'lab-muted' });
      if(N) texte(f.svg, 10, 53, 'écart constant : 1,23 V', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('eph-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'fer';
    const P = {};
    const CTRL = { fer: ['lc', 'ph', 'E', 'cor'], eau: ['ph', 'E'], oxygene: ['lc', 'ph', 'air'], chlore: ['lcl', 'ph'] };
    const TOUS = ['lc', 'lcl', 'ph', 'E', 'air', 'cor'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const ecr = (k, t) => { const e = $(k + '-val'); if(e) e.textContent = t; };
      ecr('lc', I.sci(Math.pow(10, P.lc), 1) + ' mol/L'); ecr('lcl', I.sci(Math.pow(10, P.lcl), 1) + ' mol/L');
      ecr('ph', nb(P.ph, 1)); ecr('E', V(P.E)); ecr('air', P.air ? 'aérée' : 'désaérée'); ecr('cor', P.cor ? 'affichées' : 'masquées');
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, etroit = W < 600, gx = etroit ? 44 : 60, g = { x: gx, y: 30, l: W - gx - 16, h: H - 78 };
      const police = (gras) => { ctx.font = (gras ? '600 ' : '') + '13px "Source Sans 3", system-ui, sans-serif'; };
      const repere = (ymin, ymax, ny) => I.graphe(T, g, { xmin: 0, xmax: 14, ymin, ymax, nx: 7, ny, fmtX: v => nb(v, 0), fmtY: v => moins(nb(v, 1)), titreY: 'E (V)', titreX: 'pH' });
      const remplir = (G, pts, coul, alpha) => { ctx.fillStyle = __CVA(coul, alpha); ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(G.X(q[0]), G.Y(q[1])) : ctx.moveTo(G.X(q[0]), G.Y(q[1]))); ctx.closePath(); ctx.fill(); };
      const contour = (G, pts, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w || 2; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(G.X(q[0]), G.Y(q[1])) : ctx.moveTo(G.X(q[0]), G.Y(q[1]))); ctx.closePath(); ctx.stroke(); };
      const ligne = (G, fn, c, w, tiret, p0, p1, Emin, Emax) => {
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(tiret ? [6, 4] : []);
        ctx.beginPath(); ctx.moveTo(G.X(p0 || 0), G.Y(fn(p0 || 0))); ctx.lineTo(G.X(p1 == null ? 14 : p1), G.Y(fn(p1 == null ? 14 : p1))); ctx.stroke(); ctx.restore();
      };
      const nom = (G, t, p, E, c, al) => { police(true); ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, G.X(p), G.Y(E)); };
      const point = (G, p, E, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(p), G.Y(E), r || 7, 0, 2 * Math.PI); ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 1.5; ctx.stroke(); };

      if(mode === 'eau'){
        const G = repere(-1.2, 1.6, 7);
        remplir(G, [[0, 1.23], [14, 1.23 - 0.84], [14, -0.84], [0, 0]], 'green', 0.14);
        ligne(G, eau.O2, C.accent, 2.4); ligne(G, eau.H2, C.accent2, 2.4);
        nom(G, etroit ? 'O₂ : eau oxydée' : 'O₂ : l\'eau est oxydée', 0.3, 1.45, C.accent, 'left');
        nom(G, 'H₂O stable', 7, 0.42, C.green);
        nom(G, etroit ? 'H₂ : eau réduite' : 'H₂ : l\'eau est réduite', 13.7, -1.0, C.accent2, 'right');
        point(G, P.ph, P.E, C.ink);
        const Eo = eau.O2(P.ph), Eh = eau.H2(P.ph), z = P.E > Eo ? 'oxydée en O₂' : P.E < Eh ? 'réduite en H₂' : 'stable';
        badge(z === 'stable' ? 'Entre les deux frontières : l\'eau est stable' : P.E > Eo ? 'Au-dessus de O₂/H₂O : l\'eau est oxydée, dégagement de dioxygène' : 'Au-dessous de H⁺/H₂ : l\'eau est réduite, dégagement de dihydrogène', z === 'stable' ? '' : 'critique');
        info([['Frontière O₂/H₂O à ce pH', V(Eo)], ['Frontière H⁺/H₂ à ce pH', V(Eh)], ['Écart entre les frontières', '1,23 V (à tout pH)'], ['État de l\'eau au point choisi', z], ['Conventions', 'gaz sous 1 bar, 25 °C']]);
        dessiner.etat = { mode, z };
        return;
      }

      if(mode === 'chlore'){
        const Cl = chlore(P.lcl), Emin = 0.6, Emax = 1.8, G = repere(Emin, Emax, 6), D = Cl.domaines(Emin, Emax), p = P.ph;
        Object.keys(D).forEach(k => remplir(G, D[k], FOND_CL[k], 0.15));
        ligne(G, eau.O2, C.muted, 1.4, true);
        // les deux frontières du dichlore, prolongées en tirets : elles se croisent au seuil de dismutation
        ligne(G, () => Cl.Ea, C.muted, 1.2, true, 0, Cl.pKa); ligne(G, Cl.Eb, C.muted, 1.2, true, 0, Cl.pKa);
        Object.keys(D).forEach(k => contour(G, D[k], T.chap, 2));
        nom(G, 'HClO', Math.min(3.6, Math.max(2.2, Cl.pd + 1.2)), 1.7, C.ink); nom(G, 'ClO⁻', 10.8, 1.6, C.ink); nom(G, 'Cl⁻', 6, 0.95, C.ink);
        if(Cl.pd > 1.4) nom(G, 'Cl₂', Cl.pd / 3.2, (2 * Cl.Ea + Cl.Eb(0)) / 3, C.ink);
        police(false); ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('O₂/H₂O', G.X(8.2), G.Y(eau.O2(8.2)) - 4);
        // repère du pH choisi et lecture des deux frontières du dichlore
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(p), g.y); ctx.lineTo(G.X(p), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        if(p <= Cl.pKa){ point(G, p, Cl.Ea, C.accent2, 6); point(G, p, Cl.Eb(p), C.accent, 6); }
        if(Cl.pd > 0 && Cl.pd < 14){ point(G, Cl.pd, Cl.Ea, C.green, 5); police(true); ctx.fillStyle = C.green; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; __texteDetoure(ctx, 'seuil : pH ' + nb(Cl.pd, 1), G.X(Cl.pd) + 4, G.Y(Cl.Ea) + 12); }
        const plusI = p < Cl.pKa ? 'HClO' : 'ClO⁻', a = Cl.pd > 0 && p < Cl.pd;
        badge(a ? 'pH < ' + nb(Cl.pd, 1) + ' : le dichlore a un domaine ; HClO et Cl⁻, séparés par lui, se médiamutent en Cl₂ (Javel + acide : danger)'
          : Cl.pd > 0 ? 'pH > ' + nb(Cl.pd, 1) + ' : le dichlore n\'a plus de domaine, il se dismute en ' + plusI + ' et Cl⁻'
          : 'Avec ces concentrations, le dichlore n\'a de domaine à aucun pH : il se dismute en ' + plusI + ' et Cl⁻', a ? 'critique' : '');
        info([['Frontière Cl₂/Cl⁻', V(Cl.Ea)], ['Frontière HClO/Cl₂ à ce pH' + (p > Cl.pKa ? ' (prolongée)' : ''), V(Cl.Eb(p))],
          ['Seuil de dismutation de Cl₂', Cl.pd > 0 ? 'pH ' + nb(Cl.pd, 1) + ' (= 4,5 + 2 log c)' : 'aucun domaine de Cl₂ (seuil calculé : pH ' + moins(nb(Cl.pd, 1)) + ')'],
          ['Chlore(+I) majoritaire', plusI + (p < Cl.pKa ? ' (pH < pKa = 7,5)' : ' (pH > pKa = 7,5)')],
          ['Réaction au pH choisi', a ? 'HClO + Cl⁻ + H⁺ = Cl₂ + H₂O (médiamutation)' : p < Cl.pKa ? 'Cl₂ + H₂O = HClO + Cl⁻ + H⁺ (dismutation)' : 'Cl₂ + 2 HO⁻ = ClO⁻ + Cl⁻ + H₂O (dismutation)']]);
        dessiner.etat = { mode, pd: Cl.pd, dismutation: !a };
        return;
      }

      // fer : domaines des espèces (ou zones de corrosion, 2ᵉ année), frontières, eau en tirets
      const F = fer(P.lc), Emin = -1.2, Emax = 1.6, G = repere(Emin, Emax, 7), D = F.domaines(Emin, Emax);
      const COUL_Z = { immunité: 'green', corrosion: 'accent', passivation: 'accent2' };
      const zones = mode === 'fer' && P.cor;
      Object.keys(D).forEach(k => remplir(G, D[k], zones ? COUL_Z[ZONE[k]] : FOND[k], zones ? 0.17 : 0.14));
      ligne(G, eau.O2, mode === 'oxygene' ? C.accent : C.muted, mode === 'oxygene' ? 2 : 1.4, mode !== 'oxygene' || !P.air);
      ligne(G, eau.H2, mode === 'oxygene' ? C.accent2 : C.muted, mode === 'oxygene' ? 2 : 1.4, true);
      Object.keys(D).forEach(k => contour(G, D[k], T.chap, 2));
      const pOH2 = etroit ? 11.4 : 12;
      [['Fe³⁺', F.pH1 / 2, 1.3], ['Fe(OH)₃', 9.5, 1.25], ['Fe²⁺', 2.6, 0.25], ['Fe(OH)₂', pOH2, F.E32(pOH2) - 0.1], ['Fe', 5, -0.95]].forEach(([t, p, E]) => nom(G, t, p, E));
      police(false); ctx.fillStyle = mode === 'oxygene' ? C.accent : C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('O₂/H₂O', G.X(13.9), G.Y(eau.O2(13.9)) - 9);
      ctx.fillStyle = mode === 'oxygene' ? C.accent2 : C.muted; ctx.textAlign = 'left'; ctx.fillText('H⁺/H₂', G.X(0.15), G.Y(eau.H2(0.15)) - 6);
      if(zones){ police(true); [['immunité', 9, -1.08, C.green], ['corrosion', 1.2, -0.25, C.accent], ['passivation', 11, 0.2, C.accent2]].forEach(([l, p, E, c]) => nom(G, l, p, E, c)); }

      if(mode === 'fer'){
        const sp = F.espece(P.ph, P.E), v = F.voisines(P.ph, sp), dissous = NATURE[sp][1];
        point(G, P.ph, P.E, C.ink);
        const horsEau = P.E > eau.O2(P.ph) ? ' ; le point est au-dessus de O₂/H₂O' : P.E < eau.H2(P.ph) ? ' ; le point est au-dessous de H⁺/H₂' : '';
        badge((dissous ? sp + ' majoritaire : espèce dissoute, domaine de prédominance' : sp === 'Fe' ? 'Fe : le métal existe, domaine d\'existence du solide' : sp + ' présent : solide, domaine d\'existence') + (zones ? ' — zone ' + (ZONE[sp][0] === 'i' ? 'd\'' : 'de ') + ZONE[sp] + ' (2ᵉ année)' : horsEau), '');
        info([['Espèce au point', sp + ' (n.o. ' + NATURE[sp][0] + ')'], ['Nature', dissous ? 'dissoute : majoritaire' : 'solide : présent'],
          ['Frontière au-dessus, à ce pH', v.haut ? v.haut[0] + ' à ' + V(v.haut[1]) : 'aucune (n.o. maximal +III)'],
          ['Frontière au-dessous, à ce pH', v.bas ? v.bas[0] + ' à ' + V(v.bas[1]) : 'aucune (n.o. minimal 0)'],
          zones ? ['Zone (2ᵉ année)', ZONE[sp] + (Math.abs(P.lc + 6) > 0.01 ? ' ; convention usuelle : 10⁻⁶ mol/L' : ' (convention 10⁻⁶ mol/L)')]
                : ['Frontières verticales', 'pH ' + nb(F.pH1, 2) + ' (fer III) ; pH ' + nb(F.pH2, 2) + ' (fer II)']]);
        dessiner.etat = { mode, sp };
        return;
      }

      // oxygene : un morceau de fer dans une eau de pH donné, aérée ou non (superposition des diagrammes)
      const p = P.ph, Eo = eau.O2(p), Eh = eau.H2(p), Ef = F.E20(p), Eox = P.air ? Eo : Eh, fin = F.espece(p, Eox);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(p), g.y); ctx.lineTo(G.X(p), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
      const marques = [[Ef, T.chap, 'fer métallique']].concat(P.air ? [[Eo, C.accent, 'O₂/H₂O']] : []).concat([[Eh, C.accent2, 'H⁺/H₂']]);
      const aGauche = p > 9;
      marques.forEach(([E, c, l]) => { point(G, p, E, c, 6); police(true); ctx.fillStyle = c; ctx.textAlign = aGauche ? 'right' : 'left'; ctx.textBaseline = 'middle'; __texteDetoure(ctx, l, G.X(p) + (aGauche ? -11 : 11), G.Y(E) + (l === 'H⁺/H₂' ? -10 : l === 'fer métallique' ? 10 : 0)); });
      const nf = p < F.pH2 ? 'Fe²⁺/Fe' : 'Fe(OH)₂/Fe';
      const eq = P.air ? (p < F.pH1 ? '4 Fe + 3 O₂ + 12 H⁺ = 4 Fe³⁺ + 6 H₂O' : '4 Fe + 3 O₂ + 6 H₂O = 4 Fe(OH)₃')
                       : (p < F.pH2 ? 'Fe + 2 H⁺ = Fe²⁺ + H₂' : 'Fe + 2 H₂O = Fe(OH)₂ + H₂');
      badge(P.air ? 'Eau aérée : les domaines de Fe et de O₂ sont disjoints, le fer est oxydé jusqu\'au fer(III) : ' + fin
                  : 'Eau désaérée : le domaine de Fe est sous la droite H⁺/H₂, le fer réduit l\'eau (lentement) : ' + fin + ' et H₂', 'critique');
      info([['Frontière du fer métallique (' + nf + ')', V(Ef)], [P.air ? 'Frontière O₂/H₂O à ce pH' : 'Frontière H⁺/H₂ à ce pH', V(Eox)],
        ['Écart entre les deux domaines', nb(Eox - Ef, 2) + ' V'], ['Espèce du fer formée', fin], ['Réaction', eq]]);
      dessiner.etat = { mode, fin, air: P.air };
    }
    window.drawEph = dessiner;

    document.querySelectorAll('#eph-simu [data-eph-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ephMode;
      document.querySelectorAll('#eph-simu [data-eph-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#eph-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
