/* ===== Diagrammes potentiel-pH, 1ʳᵉ année (eph, préfixe eph) =====
   Schémas interactifs du cours (§7 : diagramme du fer, concentration de tracé réglable, espèce stable en
   un point (pH, E) ; §5 : diagramme de l'eau, oxydation et réduction du solvant) et simulateur
   « Diagrammes potentiel-pH » : diagramme du fer superposé à celui de l'eau, zones d'immunité, de
   corrosion et de passivation, et lecture de l'espèce stable en un point. Données : E°(Fe³⁺/Fe²⁺) = 0,77 V,
   E°(Fe²⁺/Fe) = −0,44 V, pKs Fe(OH)₃ = 38, Fe(OH)₂ = 15,1 ; pente 0,06 V par unité de pH. Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');
  // frontières du fer pour la concentration de tracé c (mol/L)
  function fer(lc){
    const pH1 = 14 - (38 + lc) / 3, pH2 = 14 - (15.1 + lc) / 2;
    const E32 = p => p < pH1 ? 0.77 : p < pH2 ? 0.77 + 0.06 * (4 - lc) - 0.18 * p : 0.77 + 0.06 * (-38 + 15.1 + 14) - 0.06 * p;
    const E20 = p => p < pH2 ? -0.44 + 0.03 * lc : -0.44 + 0.03 * (-15.1 + 28) - 0.06 * p;
    const espece = (p, E) => E > E32(p) ? (p < pH1 ? 'Fe³⁺' : 'Fe(OH)₃') : E > E20(p) ? (p < pH2 ? 'Fe²⁺' : 'Fe(OH)₂') : 'Fe';
    return { pH1, pH2, E32, E20, espece };
  }
  const eau = { O2: p => 1.23 - 0.06 * p, H2: p => -0.06 * p };
  const ZONE = { 'Fe': 'immunité', 'Fe²⁺': 'corrosion', 'Fe³⁺': 'corrosion', 'Fe(OH)₂': 'passivation', 'Fe(OH)₃': 'passivation' };

  /* tracé SVG commun d'un diagramme (axes pH 0-14, E −1,0 à 1,6 V) */
  function axes(f, cadre){
    const { el, texte } = f, { x0, x1, y0, y1 } = cadre, X = p => x0 + (x1 - x0) * p / 14, Y = E => y0 - (y0 - y1) * (E + 1) / 2.6;
    el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
    [0, 2, 4, 6, 8, 10, 12, 14].forEach(p => texte(f.svg, X(p), y0 + 16, String(p), { class: 'lab-muted', 'text-anchor': 'middle' }));
    [-1, 0, 1].forEach(E => texte(f.svg, x0 - 4, Y(E) + 4, moins(nb(E, 0)) + ' V', { class: 'lab-muted', 'text-anchor': 'end' }));
    texte(f.svg, x1, y0 - 6, 'pH', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'E (V)', { class: 'lab-muted' });
    return { X, Y };
  }
  const courbe = (f, X, Y, fn, cls, w, tiret) => { const q = []; for(let i = 0; i <= 280; i++){ const p = 14 * i / 280, E = fn(p); if(E >= -1 && E <= 1.6) q.push([X(p), Y(E)]); } f.el('polyline', { points: I.pts(q), class: cls, 'stroke-width': w || 2.2, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };

  /* ================= Schémas du cours ================= */

  /* §7 — diagramme du fer ; concentration de tracé et point (pH, E) réglables */
  I.figure('eph-fer', {
    titre: 'Diagramme potentiel-pH du fer : quelle espèce est stable en un point ?',
    vue: [560, 340], vueEtroite: [360, 380],
    reglages: [
      { id: 'lc', lib: 'Concentration de tracé (échelle logarithmique)', min: -6, max: 0, pas: 0.5, val: -2, fmt: v => I.sci(Math.pow(10, v), 1) + ' mol/L' },
      { id: 'ph', lib: 'pH du point', min: 0, max: 14, pas: 0.1, val: 5, fmt: v => nb(v, 1) },
      { id: 'E', lib: 'Potentiel du point', min: -1, max: 1.6, pas: 0.02, val: 0.2, fmt: v => moins(nb(v, 2)) + ' V' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, F = fer(P.lc), { X, Y } = axes(f, { x0: N ? 44 : 56, x1: f.W - 14, y0: f.H - 30, y1: 70 });
      courbe(f, X, Y, eau.O2, 'sk-muted', 1.2, true); courbe(f, X, Y, eau.H2, 'sk-muted', 1.2, true);
      courbe(f, X, Y, F.E32, 'sk-chap'); courbe(f, X, Y, F.E20, 'sk-chap');
      el('line', { x1: X(F.pH1), y1: Y(0.77), x2: X(F.pH1), y2: Y(1.6), class: 'sk-chap', 'stroke-width': 2.2 });
      el('line', { x1: X(F.pH2), y1: Y(F.E20(F.pH2 - 1e-6)), x2: X(F.pH2), y2: Y(F.E32(F.pH2 - 1e-6)), class: 'sk-chap', 'stroke-width': 2.2 });
      if(!N){ texte(f.svg, X(0.6), Y(1.35), 'Fe³⁺', { class: 'lab-b' }); texte(f.svg, X(Math.min(11, F.pH1 + 4)), Y(1.1), 'Fe(OH)₃', { class: 'lab-b' }); texte(f.svg, X(1), Y(0.2), 'Fe²⁺', { class: 'lab-b' }); texte(f.svg, X(Math.min(12.2, F.pH2 + 1)), Y(-0.5), 'Fe(OH)₂', { class: 'lab-b' }); texte(f.svg, X(5), Y(-0.85), 'Fe', { class: 'lab-b' }); }
      const sp = F.espece(P.ph, P.E); el('circle', { cx: X(P.ph), cy: Y(P.E), r: 6.5, class: 'fl-accent' });
      texte(f.svg, 12, 22, (N ? '' : 'en (pH ' + nb(P.ph, 1) + ' ; ' + moins(nb(P.E, 2)) + ' V) : ') + sp + ' (' + ZONE[sp] + ')', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'précipitations à pH ' + nb(F.pH1, 1) + ' et ' + nb(F.pH2, 1) : 'Fe³⁺/Fe(OH)₃ à pH ' + nb(F.pH1, 2) + ' ; Fe²⁺/Fe(OH)₂ à pH ' + nb(F.pH2, 2) + ' ; Fe²⁺/Fe à ' + moins(nb(F.E20(0), 2)) + ' V', { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — diagramme de l'eau : stabilité entre H⁺/H₂ et O₂/H₂O */
  I.figure('eph-eau', {
    titre: 'Diagramme potentiel-pH de l\'eau : domaine de stabilité du solvant',
    vue: [560, 320], vueEtroite: [360, 340],
    reglages: [
      { id: 'ph', lib: 'pH', min: 0, max: 14, pas: 0.1, val: 7, fmt: v => nb(v, 1) },
      { id: 'E', lib: 'Potentiel imposé', min: -1, max: 1.6, pas: 0.02, val: 1.2, fmt: v => moins(nb(v, 2)) + ' V' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, { X, Y } = axes(f, { x0: N ? 44 : 56, x1: f.W - 14, y0: f.H - 30, y1: 70 });
      el('polygon', { points: I.pts([[X(0), Y(1.23)], [X(14), Y(1.23 - 0.84)], [X(14), Y(-0.84)], [X(0), Y(0)]]), class: 'fl-green', opacity: 0.14 });
      courbe(f, X, Y, eau.O2, 'sk-accent', 2.4); courbe(f, X, Y, eau.H2, 'sk-chap', 2.4);
      if(!N){ texte(f.svg, X(1), Y(1.45), 'O₂ (l\'eau est oxydée)', { class: 'lab-accent' }); texte(f.svg, X(7), Y(0.35), 'H₂O stable', { class: 'lab-green' }); texte(f.svg, X(9), Y(-0.85), 'H₂ (l\'eau est réduite)', { class: 'lab-chap' }); }
      const Eo = eau.O2(P.ph), Eh = eau.H2(P.ph), etat = P.E > Eo ? (N ? 'l\'eau est oxydée en O₂' : 'au-dessus de O₂/H₂O : l\'eau est oxydée en dioxygène') : P.E < Eh ? (N ? 'l\'eau est réduite en H₂' : 'au-dessous de H⁺/H₂ : l\'eau est réduite en dihydrogène') : (N ? 'l\'eau est stable' : 'entre les deux frontières : l\'eau est stable');
      el('circle', { cx: X(P.ph), cy: Y(P.E), r: 6.5, class: 'fl-ink' });
      texte(f.svg, 12, 22, etat, { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? '' : 'à pH ' + nb(P.ph, 1) + ' : ') + 'O₂/H₂O à ' + nb(Eo, 2) + ' V, H⁺/H₂ à ' + moins(nb(Eh, 2)) + ' V' + (N ? '' : ' (écart constant 1,23 V)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('eph-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'corrosion';
    const P = {};
    const CTRL = { corrosion: ['lc', 'ph', 'E'], oxygene: ['ph', 'lc'], eau: ['ph', 'E'] };
    const TOUS = ['lc', 'ph', 'E'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('lc-val').textContent = I.sci(Math.pow(10, P.lc), 1) + ' mol/L'; $('ph-val').textContent = nb(P.ph, 1); $('E-val').textContent = moins(nb(P.E, 2)) + ' V';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, gx = W < 600 ? 50 : 64, g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 }, F = fer(P.lc);
      const G = I.graphe(T, g, { xmin: 0, xmax: 14, ymin: -1, ymax: 1.6, nx: 7, ny: 4, fmtX: v => nb(v, 0), fmtY: v => moins(nb(v, 1)) + ' V', titreY: 'E (V)', titreX: 'pH' });
      if(mode === 'eau'){
        // domaine de stabilité de l'eau ; au-dessus de O₂/H₂O : oxydation en dioxygène, au-dessous de H⁺/H₂ : réduction en dihydrogène
        const tr = (fn, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(fn(0))); ctx.lineTo(G.X(14), G.Y(fn(14))); ctx.stroke(); };
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(1.23)); ctx.lineTo(G.X(14), G.Y(1.23 - 0.84)); ctx.lineTo(G.X(14), G.Y(-0.84)); ctx.lineTo(G.X(0), G.Y(0)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        tr(eau.O2, C.accent); tr(eau.H2, T.chap);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G.X(P.ph), G.Y(P.E), 7, 0, 2 * Math.PI); ctx.fill();
        const Eo = eau.O2(P.ph), Eh = eau.H2(P.ph), z = P.E > Eo ? 'oxydée' : P.E < Eh ? 'réduite' : 'stable';
        badge(z === 'stable' ? 'Entre les deux frontières : l\'eau est stable' : z === 'oxydée' ? 'Au-dessus de O₂/H₂O : l\'eau est oxydée, dégagement de dioxygène' : 'Au-dessous de H⁺/H₂ : l\'eau est réduite, dégagement de dihydrogène', z === 'stable' ? '' : 'critique');
        info([['Frontière O₂/H₂O à ce pH', nb(Eo, 2) + ' V'], ['Frontière H⁺/H₂ à ce pH', moins(nb(Eh, 2)) + ' V'], ['Écart entre les frontières', '1,23 V (à tout pH)'], ['État de l\'eau au point choisi', z], ['Pressions de tracé', '1 bar']]);
        dessiner.etat = { mode, z };
        return;
      }
      // zones : immunité, corrosion, passivation (coloriées par cellules)
      const coul = { immunité: C.green, corrosion: C.accent, passivation: C.accent2 };
      const n = 140, m = 104; for(let i = 0; i < n; i++) for(let j = 0; j < m; j++){ const p = 14 * (i + 0.5) / n, E = -1 + 2.6 * (j + 0.5) / m, z = ZONE[F.espece(p, E)]; ctx.fillStyle = coul[z]; ctx.globalAlpha = 0.13; ctx.fillRect(G.X(14 * i / n), G.Y(-1 + 2.6 * (j + 1) / m), g.l / n + 0.6, g.h / m + 0.6); }
      ctx.globalAlpha = 1;
      const trace = (fn, c, w, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 280; i++){ const p = 14 * i / 280; i ? ctx.lineTo(G.X(p), G.Y(fn(p))) : ctx.moveTo(G.X(p), G.Y(fn(p))); } ctx.stroke(); ctx.setLineDash([]); };
      trace(F.E32, T.chap, 2.2); trace(F.E20, T.chap, 2.2); trace(eau.O2, C.muted, 1.4, true); trace(eau.H2, C.muted, 1.4, true);
      ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(G.X(F.pH1), G.Y(0.77)); ctx.lineTo(G.X(F.pH1), G.Y(1.6)); ctx.moveTo(G.X(F.pH2), G.Y(F.E20(F.pH2 - 1e-6))); ctx.lineTo(G.X(F.pH2), G.Y(F.E32(F.pH2 - 1e-6))); ctx.stroke();
      ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [['immunité', 7, -0.85, C.green], ['corrosion', 1.2, 0.2, C.accent], ['passivation', 10.5, 0.6, C.accent2]].forEach(([l, p, E, c]) => { ctx.fillStyle = c; ctx.fillText(l, G.X(p), G.Y(E)); });
      if(mode === 'corrosion'){
        const sp = F.espece(P.ph, P.E); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G.X(P.ph), G.Y(P.E), 7, 0, 2 * Math.PI); ctx.fill();
        const z = ZONE[sp];
        badge(z === 'immunité' ? 'Immunité : le fer métallique est stable, il ne s\'oxyde pas' : z === 'corrosion' ? 'Corrosion : le fer passe en solution (ions fer)' : 'Passivation : une couche d\'hydroxyde peut protéger le métal', z === 'corrosion' ? 'critique' : '');
        info([['Espèce stable au point', sp], ['Domaine', z], ['Frontière Fe²⁺/Fe', moins(nb(F.E20(0), 3)) + ' V'], ['Précipitation de Fe(OH)₃ ; de Fe(OH)₂', 'pH ' + nb(F.pH1, 2) + ' ; pH ' + nb(F.pH2, 2)], ['Convention de corrosion', 'concentration de tracé 10⁻⁶ mol/L']]);
        dessiner.etat = { mode, sp };
      } else {
        // fer plongé dans une eau aérée de pH donné : écart entre O₂/H₂O et Fe²⁺/Fe (ou Fe(OH)₂/Fe)
        const p = P.ph, Eo = eau.O2(p), Ef = F.E20(p), Eh = eau.H2(p);
        ctx.strokeStyle = C.ink; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(p), g.y); ctx.lineTo(G.X(p), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        [[Eo, C.accent, 'O₂/H₂O'], [Ef, T.chap, 'fer'], [Eh, C.muted, 'H⁺/H₂']].forEach(([E, c, l]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(p), G.Y(E), 6, 0, 2 * Math.PI); ctx.fill(); ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(l, G.X(p) + 10, G.Y(E)); });
        badge('Fe et O₂ ont des domaines disjoints : le dioxygène dissous oxyde le fer' + (Ef < Eh ? ' ; l\'eau elle-même (H⁺) peut aussi l\'oxyder' : ''), 'critique');
        info([['Potentiel O₂/H₂O à ce pH', nb(Eo, 2) + ' V'], ['Potentiel du couple du fer', moins(nb(Ef, 2)) + ' V'], ['Écart (force de la réaction)', nb(Eo - Ef, 2) + ' V'], ['Potentiel H⁺/H₂', moins(nb(Eh, 2)) + ' V'], ['Espèce du fer formée', p < F.pH2 ? 'Fe²⁺ (puis Fe³⁺ ou Fe(OH)₃ avec O₂)' : 'Fe(OH)₂ puis Fe(OH)₃ (rouille)']]);
        dessiner.etat = { mode };
      }
    }
    window.drawEph = dessiner;

    document.querySelectorAll('#eph-simu [data-eph-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ephMode;
      document.querySelectorAll('#eph-simu [data-eph-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#eph-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
