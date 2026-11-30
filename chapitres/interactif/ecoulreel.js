/* ===== Écoulements visqueux et bilans, 2ᵉ année (ecoulreel, préfixe ecr) =====
   Schéma interactif du cours (§3 : profil de vitesse laminaire ou turbulent à débit donné, selon Re) et
   simulateur « Écoulements réels » : écoulement de Poiseuille (profil, débit, résistance hydraulique),
   régimes laminaire et turbulent, installation de pompage (ligne de charge, pertes régulières et
   singulières, coefficient λ), tube de Venturi. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, G0 = 9.81;
  const moins = t => String(t).replace(/-/g, '−');
  const FLUIDES = [['air', 1.2, 1.8e-5], ['eau', 1000, 1.0e-3], ['huile moteur', 880, 0.25], ['glycérine', 1260, 1.4]];
  // coefficient de perte de charge régulière : laminaire 64/Re ; turbulent : formule explicite de Haaland (approche Colebrook)
  function lambdaPdc(Re, rug){
    if(Re < 2000) return 64 / Re;
    const turb = Math.pow(-1.8 * Math.log10(Math.pow(rug / 3.7, 1.11) + 6.9 / Re), -2);
    if(Re > 4000) return turb;
    const u = (Re - 2000) / 2000; return (1 - u) * 64 / 2000 + u * Math.pow(-1.8 * Math.log10(Math.pow(rug / 3.7, 1.11) + 6.9 / 4000), -2);
  }
  const debit = q => q >= 1e-3 ? nb(q * 1000, q >= 1e-2 ? 0 : 2) + ' L/s' : nb(q * 6e4, 2) + ' L/min';

  /* ================= Schéma du cours ================= */

  /* §3 — profil de vitesse dans une conduite à débit donné : parabole laminaire (v_max = 2 v_d) ou profil turbulent aplati */
  I.figure('ecr-profil', {
    titre: 'Profil de vitesse dans une conduite, à débit égal, selon le nombre de Reynolds',
    vue: [560, 260], vueEtroite: [360, 300],
    anim: { auto: true, vitesse: 1 },
    reglages: [{ id: 'lr', lib: 'Nombre de Reynolds', min: 2, max: 5, pas: 0.02, val: 3, fmt: v => nb(Math.pow(10, v), 0) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Re = Math.pow(10, P.lr), lam = Re < 2000, turb = Re > 4000;
      const x0 = N ? 24 : 40, x1 = f.W - (N ? 24 : 40), yc = 155, R = N ? 80 : 75;
      el('line', { x1: x0, y1: yc - R, x2: x1, y2: yc - R, class: 'sk-ink', 'stroke-width': 3 }); el('line', { x1: x0, y1: yc + R, x2: x1, y2: yc + R, class: 'sk-ink', 'stroke-width': 3 });
      el('line', { x1: x0, y1: yc, x2: x1, y2: yc, class: 'sk-dash' });
      // vitesses rapportées à v_d : laminaire 2(1 − u²) ; turbulent (loi en puissance 1/7) (1 − |u|)^(1/7) / 0,817
      const vL = u => 2 * (1 - u * u), vT = u => Math.pow(Math.max(0, 1 - Math.abs(u)), 1 / 7) / 0.817;
      const k = (N ? 0.24 : 0.2) * (x1 - x0) / 2, xb = x0 + (N ? 24 : 40);
      const prof = (fn, cls, w, tiret) => { const p = []; for(let i = 0; i <= 80; i++){ const u = -1 + 2 * i / 80; p.push([xb + k * fn(u), yc - R * u]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      const fnAct = lam ? vL : (turb ? vT : (u => { const s = (Re - 2000) / 2000; return (1 - s) * vL(u) + s * vT(u); }));
      prof(vL, 'sk-dash', 1, true);
      prof(fnAct, 'sk-chap', 2.6);
      el('line', { x1: xb, y1: yc - R, x2: xb, y2: yc + R, class: 'sk-axis' });
      for(let j = -3; j <= 3; j++){ const u = j / 3.5, v = fnAct(u); if(v > 0.05) { el('line', { x1: xb, y1: yc - R * u, x2: xb + k * v, y2: yc - R * u, class: 'sk-chap', 'stroke-width': 1.4 }); } }
      // traceurs entraînés par l'écoulement (agitation transverse en turbulent)
      const xs = xb + 2.3 * k + 10, L = x1 - xs - 10;
      for(let j = 0; j < 11; j++){
        const u0 = -0.9 + 1.8 * j / 10, v = fnAct(u0), ag = turb ? 0.08 * Math.sin(7.3 * f.t + j * 2.1) + 0.05 * Math.sin(13.1 * f.t + j) : 0;
        const x = xs + ((f.t * v * 60 + j * 37) % L), u = Math.max(-0.95, Math.min(0.95, u0 + ag));
        el('circle', { cx: x, cy: yc - R * u, r: 3.5, class: 'fl-accent' });
      }
      texte(f.svg, 12, 22, 'Re = ' + nb(Re, 0) + (lam ? ' : laminaire, parabole de Poiseuille' : (turb ? ' : turbulent, profil moyen aplati' : ' : transition')), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'vitesse sur l\'axe / vitesse débitante = ' + nb(fnAct(0), 2) : 'à débit égal ; vitesse sur l\'axe / vitesse débitante = ' + nb(fnAct(0), 2) + ' (2 en laminaire)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ecr-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'poiseuille', t = 0;
    const P = {};
    const CTRL = { poiseuille: ['fl', 'D', 'lgp', 'anim'], reynolds: ['fl', 'D', 'lv', 'anim'], charge: ['D', 'q', 'Lc', 'rug', 'dz'], venturi: ['D', 'D2', 'q'] };
    const TOUS = ['fl', 'D', 'lgp', 'lv', 'q', 'Lc', 'rug', 'dz', 'D2', 'anim'];
    // valeurs de départ propres à chaque cas (diamètre de la conduite), posées au changement de cas
    const DEFAUTS = { poiseuille: { D: 2 }, reynolds: { D: 20 }, charge: { D: 50 }, venturi: { D: 50 } };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('fl-val').textContent = FLUIDES[P.fl][0]; $('D-val').textContent = nb(P.D, 1) + ' mm'; $('lgp-val').textContent = I.sci(Math.pow(10, P.lgp), 1) + ' Pa/m';
      $('lv-val').textContent = I.sci(Math.pow(10, P.lv), 2) + ' m/s'; $('q-val').textContent = nb(P.q, 2) + ' L/s'; $('Lc-val').textContent = nb(P.Lc, 0) + ' m';
      $('rug-val').textContent = nb(P.rug, 2) + ' mm'; $('dz-val').textContent = nb(P.dz, 0) + ' m'; $('D2-val').textContent = nb(P.D2, 1) + ' mm'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 300; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // conduite vue en coupe longitudinale : profil u ↦ v(u)/v_ref, traceurs animés
    function conduite(ctx, C, T, x0, x1, yc, R, fn, ag){
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, yc - R); ctx.lineTo(x1, yc - R); ctx.moveTo(x0, yc + R); ctx.lineTo(x1, yc + R); ctx.stroke();
      const xb = x0 + 30, k = Math.min(0.28 * (x1 - x0), 160) / 2;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xb, yc - R); ctx.lineTo(xb, yc + R); ctx.stroke();
      ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 80; i++){ const u = -1 + 2 * i / 80, x = xb + k * fn(u), y = yc - R * u; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      for(let j = -4; j <= 4; j++){ const u = j / 4.6, v = fn(u); if(v > 0.04) I.fleche(ctx, xb, yc - R * u, xb + k * v, yc - R * u, T.chap, 1.2, 6); }
      const xs = xb + 2.2 * k + 16, L = x1 - xs - 10;
      if(L > 40) for(let j = 0; j < 13; j++){ const u0 = -0.92 + 1.84 * j / 12, v = fn(u0), du = ag ? 0.07 * Math.sin(7.3 * t + j * 2.1) + 0.05 * Math.sin(12.7 * t + j) : 0;
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(xs + ((t * v * 70 + j * 41) % L), yc - R * Math.max(-0.95, Math.min(0.95, u0 + du)), 3.5, 0, TAU); ctx.fill(); }
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 50 : 64, gl = W - gx - 16, [fnom, rho, eta] = FLUIDES[P.fl], D = P.D / 1000, R = D / 2;

      if(mode === 'poiseuille'){
        // v(r) = ΔP/(4ηL)(R² − r²), D_v = πR⁴ΔP/(8ηL), v_d = v_max/2
        const gp = Math.pow(10, P.lgp), vmax = gp * R * R / (4 * eta), vd = vmax / 2, Dv = Math.PI * Math.pow(R, 4) * gp / (8 * eta), Re = rho * vd * D / eta;
        conduite(ctx, C, T, 16, W - 16, 26 + H * 0.22, H * 0.17, u => 1 - u * u, false);
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('coupe de la conduite : profil parabolique, traceurs entraînés (ralenti)', 16, 6);
        const g = { x: gx, y: H * 0.5, l: gl, h: H * 0.5 - 40 };
        const G = I.graphe(T, g, { xmin: -R * 1000, xmax: R * 1000, ymin: 0, ymax: vmax * 1.15, nx: 4, ny: 2, fmtX: v => moins(nb(v, 1)) + ' mm', fmtY: v => I.sci(v, 1), titreY: 'vitesse v(r) (m/s)', titreX: 'r' });
        courbe(ctx, G, rr => (gp / (4 * eta)) * (R * R - (rr / 1000) ** 2), -R * 1000, R * 1000, T.chap, 2.6);
        courbe(ctx, G, () => vd, -R * 1000, R * 1000, C.accent, 1.4, true);
        legende(ctx, C, gx + gl - (compact ? 150 : 180), g.y + 14, [['profil v(r)', T.chap], ['vitesse débitante', C.accent, true]]);
        const lam = Re < 2000;
        badge(lam ? 'Poiseuille : débit ∝ R⁴, Re = ' + nb(Re, 0) + ' (laminaire)' : 'Re = ' + nb(Re, 0) + ' : trop grand, l\'écoulement ne serait plus laminaire', lam ? '' : 'critique');
        info([['Débit volumique πR⁴ΔP/(8ηL)', debit(Dv)], ['Vitesse maximale (axe)', I.sci(vmax, 2) + ' m/s'], ['Vitesse débitante v_d = v_max/2', I.sci(vd, 2) + ' m/s'],
          ['Nombre de Reynolds ρ v_d D/η', nb(Re, Re < 10 ? 2 : 0)], ['Résistance hydraulique par mètre 8η/(πR⁴)', I.sci(8 * eta / (Math.PI * Math.pow(R, 4)), 2) + ' Pa·s/m⁴']]);
        dessiner.etat = { mode, Dv, Re };
      }

      if(mode === 'reynolds'){
        const vd = Math.pow(10, P.lv), Re = rho * vd * D / eta, lam = Re < 2000, turb = Re > 4000;
        const vL = u => 2 * (1 - u * u), vT = u => Math.pow(Math.max(0, 1 - Math.abs(u)), 1 / 7) / 0.817;
        const fn = lam ? vL : (turb ? vT : (u => { const s = (Re - 2000) / 2000; return (1 - s) * vL(u) + s * vT(u); }));
        conduite(ctx, C, T, 16, W - 16, 26 + H * 0.22, H * 0.17, u => fn(u) / 2, turb);
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(turb ? 'turbulent : traceurs agités, profil moyen aplati' : 'laminaire : filets parallèles', 16, 6);
        const g = { x: gx, y: H * 0.5, l: gl, h: H * 0.5 - 40 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 6, ymin: 0, ymax: 1, nx: 6, ny: 1, fmtX: v => '10' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'][Math.round(v)], fmtY: null, titreY: 'nombre de Reynolds (échelle logarithmique)', titreX: 'Re' });
        [[0, Math.log10(2000), C.green, 'laminaire'], [Math.log10(2000), Math.log10(4000), C.amber, 'transition'], [Math.log10(4000), 6, C.accent, 'turbulent']].forEach(([a, b, c, lib]) => {
          ctx.fillStyle = c; ctx.globalAlpha = 0.18; ctx.fillRect(G.X(a), g.y, G.X(b) - G.X(a), g.h); ctx.globalAlpha = 1;
          if(G.X(b) - G.X(a) > 60){ ctx.fillStyle = C.ink; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(lib, (G.X(a) + G.X(b)) / 2, g.y + 6); }
        });
        const xr = Math.max(0, Math.min(6, Math.log10(Re)));
        ctx.strokeStyle = T.chap; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(G.X(xr), g.y); ctx.lineTo(G.X(xr), g.y + g.h); ctx.stroke();
        ctx.fillStyle = T.chap; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = xr > 4.5 ? 'right' : 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('Re = ' + nb(Re, 0), G.X(xr) + (xr > 4.5 ? -6 : 6), g.y + g.h - 6);
        badge(lam ? 'Re < 2000 : écoulement laminaire' : (turb ? 'Re > 4000 : écoulement turbulent' : 'Transition entre 2000 et 4000'), lam ? '' : 'critique');
        info([['Nombre de Reynolds ρ v_d D/η', nb(Re, 0)], ['Fluide', fnom + ' (ν = ' + I.sci(eta / rho, 1) + ' m²/s)'], ['Vitesse maximale / vitesse débitante', nb(fn(0), 2)],
          ['Vitesse débitante pour Re = 2000', I.sci(2000 * eta / (rho * D), 2) + ' m/s'], ['Débit', debit(vd * Math.PI * R * R)]]);
        dessiner.etat = { mode, Re };
      }

      if(mode === 'charge'){
        // eau ; pompe à l'entrée, conduite de longueur L, un coude (K = 0,9) au milieu, entrée (0,5) et sortie (1) ; dénivelé Δz
        const rhoE = 1000, etaE = 1e-3, q = P.q / 1000, S = Math.PI * R * R, v = q / S, Re = rhoE * v * D / etaE, rug = P.rug / 1000 / D, lam = lambdaPdc(Re, rug);
        const L = P.Lc, cin = v * v / (2 * G0), dhReg = lam * (L / D) * cin, dhSing = (0.5 + 0.9 + 1) * cin, hp = P.dz + dhReg + dhSing;
        // ligne de charge H(x) (référence : surface libre amont, H = 0)
        const pts = [[0, 0], [0, hp], [0.001, hp - 0.5 * cin]];
        pts.push([L / 2, hp - 0.5 * cin - lam * (L / 2 / D) * cin], [L / 2 + 0.001, hp - 1.4 * cin - lam * (L / 2 / D) * cin], [L, hp - 1.4 * cin - dhReg], [L + 0.001, hp - 2.4 * cin - dhReg]);
        const g1 = { x: gx, y: 30, l: gl, h: H * 0.5 - 40 };
        const ymax = Math.max(hp, P.dz) * 1.15 + 0.5, ymin = Math.min(0, P.dz) - 0.5;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: L, ymin, ymax, nx: 4, ny: 3, fmtX: v => nb(v, 0) + ' m', fmtY: v => nb(v, 1) + ' m', titreY: 'charge H (hauteur, en m d\'eau)', titreX: 'x' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G1.X(p[0]), G1.Y(p[1])) : ctx.moveTo(G1.X(p[0]), G1.Y(p[1]))); ctx.stroke();
        courbe(ctx, G1, () => P.dz, 0, L, C.green, 1.6, true);
        legende(ctx, C, gx + gl - (compact ? 170 : 210), g1.y + 14, [['ligne de charge H(x)', T.chap], ['niveau du réservoir aval', C.green, true]]);
        // diagramme de Moody simplifié et point de fonctionnement
        const g2 = { x: gx, y: H * 0.5 + 34, l: gl, h: H * 0.5 - 74 };
        const G2 = I.graphe(T, g2, { xmin: 3, xmax: 7, ymin: Math.log10(0.008), ymax: Math.log10(0.1), nx: 4, ny: 2, fmtX: v => '10' + ['³', '⁴', '⁵', '⁶', '⁷'][Math.round(v) - 3], fmtY: v => nb(Math.pow(10, v), 3), titreY: 'coefficient λ (diagramme de Moody, échelles log.)', titreX: 'Re' });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        [0, 1e-4, 1e-3, 1e-2].forEach(e => courbe(ctx, G2, x => Math.log10(lambdaPdc(Math.pow(10, x), e)), 3, 7, e === 0 ? C.ink : C.muted, 1, false, 200));
        courbe(ctx, G2, x => Math.log10(64 / Math.pow(10, x)), 3, Math.log10(2000), C.green, 1.4, true);
        ctx.restore();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(Math.log10(Re)), G2.Y(Math.log10(lam)), 6, 0, TAU); ctx.fill();
        badge('Hauteur manométrique : dénivelé + pertes régulières + pertes singulières');
        info([['Vitesse débitante et Re', nb(v, 2) + ' m/s ; Re = ' + I.sci(Re, 2)], ['Coefficient λ', nb(lam, 4)], ['Pertes régulières λ(L/D)v²/(2g)', nb(dhReg, 2) + ' m'],
          ['Pertes singulières ΣK v²/(2g) (entrée, coude, sortie)', nb(dhSing, 2) + ' m'], ['Hauteur manométrique et puissance utile ρgD_v h_p', nb(hp, 2) + ' m ; ' + nb(rhoE * G0 * q * hp, 0) + ' W']]);
        dessiner.etat = { mode, hp, lam, Re };
      }

      if(mode === 'venturi'){
        // eau, fluide parfait : P₁ − P₂ = ρ(v₂² − v₁²)/2 ; dénivellation h = (P₁ − P₂)/(ρg)
        const D2 = Math.min(P.D2, P.D * 0.95) / 1000, S1 = Math.PI * D * D / 4, S2 = Math.PI * D2 * D2 / 4, q = P.q / 1000, v1 = q / S1, v2 = q / S2, dP = 500 * (v2 * v2 - v1 * v1), h = dP / (1000 * G0);
        const x0 = 20, x1 = W - 20, yc = H * 0.62, k = Math.min(H * 0.22 / (D / 2), 1e9), r1 = D / 2 * k, r2 = D2 / 2 * k;
        const prof = x => { const u = (x - x0) / (x1 - x0); if(u < 0.3 || u > 0.85) return r1; if(u < 0.45) return r1 + (r2 - r1) * (u - 0.3) / 0.15; if(u < 0.55) return r2; return r2 + (r1 - r2) * (u - 0.55) / 0.3; };
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); for(let x = x0; x <= x1; x += 4) x === x0 ? ctx.moveTo(x, yc - prof(x)) : ctx.lineTo(x, yc - prof(x)); ctx.stroke();
        ctx.beginPath(); for(let x = x0; x <= x1; x += 4) x === x0 ? ctx.moveTo(x, yc + prof(x)) : ctx.lineTo(x, yc + prof(x)); ctx.stroke();
        // traceurs : vitesse locale ∝ 1/section
        for(let j = 0; j < 7; j++){ const u0 = -0.7 + 1.4 * j / 6; let x = x0 + ((t * 60 + j * 53) % (x1 - x0));
          const vloc = (r1 / prof(x)) ** 2; x = x0 + ((t * 40 * Math.sqrt(vloc) + j * 53) % (x1 - x0)); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(x, yc - u0 * prof(x), 3.5, 0, TAU); ctx.fill(); }
        // tubes manométriques : niveaux séparés de h (échelle choisie pour que la dénivellation tienne dans le dessin)
        const xa = x0 + 0.15 * (x1 - x0), xc = x0 + 0.5 * (x1 - x0), hmax = yc - r1 - 30, sc = h > 0 ? Math.min(0.6 * hmax / h, 4000) : 4000;
        const niv1 = yc - r1 - 0.8 * hmax, niv2 = Math.min(yc - r2 - 4, niv1 + h * sc);
        [[xa, r1, niv1], [xc, r2, niv2]].forEach(([x, rr, niv]) => {
          ctx.fillStyle = C.green; ctx.globalAlpha = 0.45; ctx.fillRect(x - 5, niv, 10, yc - rr - niv); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 6, yc - rr); ctx.lineTo(x - 6, yc - r1 - hmax); ctx.moveTo(x + 6, yc - rr); ctx.lineTo(x + 6, yc - r1 - hmax); ctx.stroke();
        });
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xa + 8, niv1); ctx.lineTo(xc + 20, niv1); ctx.moveTo(xc + 8, niv2); ctx.lineTo(xc + 20, niv2); ctx.stroke(); ctx.setLineDash([]);
        if(niv2 - niv1 > 10){ I.fleche(ctx, xc + 16, niv1, xc + 16, niv2, C.ink, 1.4, 7); ctx.fillStyle = C.ink; ctx.font = 'italic 13px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('h', xc + 22, (niv1 + niv2) / 2); }
        ctx.fillStyle = C.ink; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('S₁', xa, yc + r1 + 8); ctx.fillText('S₂', xc, yc + r2 + 8);
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.fillText('niveaux d\'eau dans les tubes : la pression baisse au col', 16, 6);
        badge('Venturi : au col, la vitesse augmente et la pression diminue');
        info([['Vitesses v₁ et v₂ (S₁v₁ = S₂v₂)', nb(v1, 2) + ' et ' + nb(v2, 2) + ' m/s'], ['Différence de pression P₁ − P₂', nb(dP, 0) + ' Pa'], ['Dénivellation des tubes h', lg(h)],
          ['Rapport des sections S₁/S₂', nb(S1 / S2, 2)], ['Débit (formule du cours, à partir de h)', debit(S2 * Math.sqrt(2 * dP / (1000 * (1 - (S2 / S1) ** 2))))]]);
        dessiner.etat = { mode, dP };
      }
    }
    const lg = m => m >= 1 ? nb(m, 2) + ' m' : nb(m * 100, m >= 0.1 ? 1 : 2) + ' cm';
    window.drawEcr = dessiner;

    document.querySelectorAll('#ecr-simu [data-ecr-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ecrMode;
      document.querySelectorAll('#ecr-simu [data-ecr-mode]').forEach(x => x.classList.toggle('active', x === b));
      Object.keys(DEFAUTS[mode]).forEach(k => { const e = $(k); e.value = String(DEFAUTS[mode][k]); e.dispatchEvent(new Event('input', { bubbles: true })); });
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ecr-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => (P.anim || mode === 'venturi') && !I.moinsDAnimations() && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
