/* ===== Diffusion thermique, 2ᵉ année (diffth, préfixe dth) =====
   Schémas interactifs du cours (§5 profils dans un milieu semi-infini après un échelon de température ;
   §8 paroi composite et ses résistances) et simulateur « Diffusion thermique » : échelon de température
   (fonction erreur), onde thermique (cave, sol), paroi composite, schéma numérique explicite et sa
   condition de stabilité. Solutions exactes du cours et différences finies. Socle :
   chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  // erfc (Abramowitz et Stegun 7.1.26, erreur < 1,5 × 10⁻⁷)
  function erfc(x){
    const s = x < 0 ? -1 : 1, z = Math.abs(x), t = 1 / (1 + 0.3275911 * z);
    const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
    return s > 0 ? y : 2 - y;
  }
  function duree(s){
    if(s < 120) return nb(s, s < 10 ? 1 : 0) + ' s';
    if(s < 7200) return nb(s / 60, s < 600 ? 1 : 0) + ' min';
    if(s < 172800) return nb(s / 3600, s < 36000 ? 1 : 0) + ' h';
    if(s < 6e7) return nb(s / 86400, s < 864000 ? 1 : 0) + ' jours';
    return nb(s / 3.156e7, 1) + ' ans';
  }
  const lg = m => m >= 1 ? nb(m, 2) + ' m' : m >= 0.01 ? nb(m * 100, m >= 0.1 ? 0 : 1) + ' cm' : nb(m * 1000, 1) + ' mm';
  const MATS = [['cuivre', 1.1e-4], ['acier', 1.2e-5], ['granite', 1.3e-6], ['béton', 7e-7], ['sol humide', 5e-7], ['bois', 1.5e-7], ['laine minérale', 6e-7]];
  const nomMat = la => { const m = MATS.reduce((b, x) => Math.abs(Math.log10(x[1]) - la) < Math.abs(Math.log10(b[1]) - la) ? x : b); return Math.abs(Math.log10(m[1]) - la) < 0.12 ? ' (' + m[0] + ')' : ''; };

  /* ================= Schémas du cours ================= */

  /* §5 — milieu semi-infini, surface portée brusquement à T₁ : θ = erfc(x/(2√(at))) */
  I.figure('dth-echelon', {
    titre: 'Profils de température dans un milieu semi-infini après un échelon de température de surface',
    vue: [560, 260], vueEtroite: [360, 280],
    reglages: [{ id: 'lt', lib: 'Durée t depuis l\'échelon', min: 2, max: 6, pas: 0.05, val: 4, fmt: v => duree(Math.pow(10, v)) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, a = 1e-6, t = Math.pow(10, P.lt), xm = 0.6;
      const x0 = N ? 40 : 50, x1 = f.W - 16, y0 = 230, y1 = 80, X = x => x0 + (x1 - x0) * x / xm, Y = v => y0 - (y0 - y1) * v;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 10, class: 'sk-axis' });
      [0, 0.2, 0.4, 0.6].forEach(x => texte(f.svg, X(x), y0 + 16, nb(x * 100, 0) + ' cm', { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x0 - 6, Y(1) + 4, '1', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 6, Y(0) + 4, '0', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, x0 + 6, y1 - 10, 'θ = (T − T₀)/(T₁ − T₀)', { class: 'lab-it' });
      const prof = (tt, cls, w, tiret) => { const p = []; for(let i = 0; i <= 200; i++){ const x = xm * i / 200; p.push([X(x), Y(erfc(x / (2 * Math.sqrt(a * tt))))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, 'stroke-dasharray': tiret ? '4 4' : null }); };
      [300, 1800, 10800, 54000].forEach(tt => prof(tt, 'sk-dash', 1, true));
      prof(t, 'sk-chap', 2.6);
      const d = Math.sqrt(a * t);
      if(d < xm){ el('line', { x1: X(d), y1: y0, x2: X(d), y2: Y(erfc(0.5)), class: 'sk-accent', 'stroke-dasharray': '3 3' }); texte(f.svg, X(d) + 4, Y(erfc(0.5)) - 6, '√(at)', { class: 'lab-accent' }); }
      texte(f.svg, 12, 22, 't = ' + duree(t) + ' : profondeur atteinte √(at) ≈ ' + lg(d), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'béton, a = 10⁻⁶ m²/s' : 'béton, a = 10⁻⁶ m²/s ; tirets : 5 min, 30 min, 3 h et 15 h', { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — paroi composite béton + isolant entre deux couches limites : profil affine par morceaux */
  I.figure('dth-composite', {
    titre: 'Paroi composite : profil de température et résistances thermiques en série',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [
      { id: 'e2', lib: 'Épaisseur d\'isolant', min: 0, max: 20, pas: 0.5, val: 8, fmt: v => nb(v, 1) + ' cm' },
      { id: 'he', lib: 'Coefficient h extérieur (vent)', min: 5, max: 50, pas: 1, val: 20, fmt: v => nb(v, 0) + ' W·m⁻²·K⁻¹' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ti = 20, Te = 0, hi = 8, e1 = 0.2, l1 = 1.75, e2 = P.e2 / 100, l2 = 0.04;
      const Ri = 1 / hi, R1 = e1 / l1, R2 = e2 / l2, Re = 1 / P.he, Rt = Ri + R1 + R2 + Re, phi = (Ti - Te) / Rt;
      const T1 = Ti - phi * Ri, T2 = T1 - phi * R1, T3 = T2 - phi * R2;
      const x0 = N ? 30 : 60, x1 = f.W - (N ? 30 : 60), lb = N ? 30 : 50, wtot = x1 - x0 - 2 * lb, k = wtot / (e1 + Math.max(e2, 0.001) + 0.0001);
      const xa = x0 + lb, xb = xa + e1 * k, xc = xb + e2 * k, yT = T => 230 - T * 8;
      el('rect', { x: xa, y: 60, width: xb - xa, height: 180, class: 'fl-axis', opacity: 0.35 });
      if(e2 > 0) el('rect', { x: xb, y: 60, width: xc - xb, height: 180, class: 'fl-amber', opacity: 0.25 });
      texte(f.svg, (xa + xb) / 2, 256, 'béton', { class: 'lab-muted', 'text-anchor': 'middle' });
      if(e2 > 0.02) texte(f.svg, (xb + xc) / 2, 256, 'isolant', { class: 'lab-muted', 'text-anchor': 'middle' });
      el('polyline', { points: I.pts([[x0, yT(Ti)], [xa, yT(T1)], [xb, yT(T2)], [xc, yT(T3)], [x1, yT(Te)]]), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      const pts5 = [[x0, Ti], [xa, T1], [xb, T2], [xc, T3], [x1, Te]];
      pts5.forEach(([x, T], j) => { el('circle', { cx: x, cy: yT(T), r: 3.5, class: 'fl-chap' });
        // étiquettes : extrémités et interface béton-isolant toujours ; les autres si elles ne gênent pas leurs voisines
        const libre = j % 2 === 0 || (!N && x - pts5[j - 1][0] > 70 && pts5[j + 1][0] - x > 70);
        if(libre) texte(f.svg, x + (j === 4 ? -4 : 4), yT(T) - 8, nb(T, 1) + ' °C', { class: 'lab-muted', 'text-anchor': j === 4 ? 'end' : 'start' }); });
      texte(f.svg, x0, 270, 'intérieur 20 °C', { class: 'lab-muted' }); texte(f.svg, x1, 270, 'extérieur 0 °C', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, 12, 22, 'flux surfacique φ = (Tᵢ − Tₑ)/R = ' + nb(phi, 1) + ' W/m²', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'R totale ' + nb(Rt, 2) + ' m²·K/W' : 'résistances (m²·K/W) : intérieur ' + nb(Ri, 2) + ', béton ' + nb(R1, 2) + ', isolant ' + nb(R2, 2) + ', extérieur ' + nb(Re, 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('dth-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'echelon', t = 0, num = null;
    const P = {};
    const CTRL = { echelon: ['la', 'lt', 'x0', 'anim'], onde: ['la', 'per', 'x0', 'anim'], mur: ['e1', 'e2', 'hi', 'he'], numerique: ['r', 'anim'] };
    const TOUS = ['la', 'lt', 'x0', 'per', 'e1', 'e2', 'hi', 'he', 'r', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('la-val').textContent = I.sci(Math.pow(10, P.la), 1) + ' m²/s' + nomMat(P.la); $('lt-val').textContent = duree(Math.pow(10, P.lt)); $('x0-val').textContent = nb(P.x0, 0) + ' cm';
      $('per-val').textContent = P.per < 0.5 ? 'un jour' : 'un an'; $('e1-val').textContent = nb(P.e1, 0) + ' cm'; $('e2-val').textContent = nb(P.e2, 1) + ' cm';
      $('hi-val').textContent = nb(P.hi, 0) + ' W·m⁻²·K⁻¹'; $('he-val').textContent = nb(P.he, 0) + ' W·m⁻²·K⁻¹'; $('r-val').textContent = nb(P.r, 2); $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 400; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    function pt(ctx, x, y, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 46 : 60, gl = W - gx - 16, h1 = Math.round((H - 100) * 0.55), g1 = { x: gx, y: 30, l: gl, h: h1 }, g2 = { x: gx, y: 30 + h1 + 50, l: gl, h: H - 30 - h1 - 80 };
      const a = Math.pow(10, P.la);

      if(mode === 'echelon'){
        // T(x, t) = T₀ + (T₁ − T₀) erfc(x/(2√(at))) ; animation : t parcourt la décade précédant la durée choisie
        const tf = Math.pow(10, P.lt), tc = P.anim ? tf * Math.pow(10, -1 + ((t / 6) % 1)) : tf, xm = Math.max(4 * Math.sqrt(a * tf), 0.01), x0 = P.x0 / 100;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: xm, ymin: 0, ymax: 1.05, nx: 4, ny: 2, fmtX: lg, fmtY: v => nb(v, 1), titreY: 'θ = (T − T₀)/(T₁ − T₀)', titreX: 'x' });
        [0.01, 0.1, 1].forEach(k => courbe(ctx, G1, x => erfc(x / (2 * Math.sqrt(a * tf * k))), 0, xm, C.muted, 1, true));
        courbe(ctx, G1, x => erfc(x / (2 * Math.sqrt(a * tc))), 0, xm, T.chap, 2.6);
        if(x0 <= xm){ ctx.strokeStyle = C.accent; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G1.X(x0), G1.Y(0)); ctx.lineTo(G1.X(x0), G1.Y(1.05)); ctx.stroke(); ctx.setLineDash([]); }
        legende(ctx, C, gx + gl - (compact ? 160 : 200), g1.y + 14, [['profil à l\'instant affiché', T.chap], ['tf/100, tf/10, tf', C.muted, true]]);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: 0, ymax: 1.05, nx: 4, ny: 2, fmtX: duree, fmtY: v => nb(v, 1), titreY: 'θ à la profondeur x₀ au cours du temps', titreX: 't' });
        courbe(ctx, G2, s => s <= 0 ? 0 : erfc(x0 / (2 * Math.sqrt(a * s))), 0, tf, C.accent, 2.2);
        pt(ctx, G2.X(tc), G2.Y(erfc(x0 / (2 * Math.sqrt(a * tc)))), C.accent);
        const t50 = x0 * x0 / (4 * a * 0.4769 * 0.4769);                                  // erfc(u) = ½ pour u ≈ 0,4769
        badge('Diffusion : la profondeur atteinte croît comme √(a t)');
        info([['Diffusivité a = λ/(ρc)', I.sci(a, 2) + ' m²/s' + nomMat(P.la)], ['Profondeur √(a t) à t = ' + duree(tf), lg(Math.sqrt(a * tf))], ['Temps pour atteindre θ = ½ en x₀', duree(t50)],
          ['Temps de diffusion sur x₀ : x₀²/a', duree(x0 * x0 / a)], ['θ en x₀ maintenant', nb(erfc(x0 / (2 * Math.sqrt(a * tc))), 3)]]);
        dessiner.etat = { mode, d: Math.sqrt(a * tf) };
      }

      if(mode === 'onde'){
        // T(x, t) = T_m + θ₀ e^(−x/δ) cos(ωt − x/δ), δ = √(2a/ω) ; période d'un jour ou d'un an
        const Tp = P.per < 0.5 ? 86400 : 3.156e7, w = TAU / Tp, d = Math.sqrt(2 * a / w), xm = 5 * d, x0 = Math.min(P.x0 / 100, xm), ph = TAU * t / 6;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: xm, ymin: -1.1, ymax: 1.1, nx: 5, ny: 2, fmtX: lg, fmtY: v => moins(nb(v, 0)), titreY: 'écart à la moyenne, rapporté à θ₀, dans le sol', titreX: 'x' });
        courbe(ctx, G1, x => Math.exp(-x / d), 0, xm, C.muted, 1, true); courbe(ctx, G1, x => -Math.exp(-x / d), 0, xm, C.muted, 1, true);
        courbe(ctx, G1, x => Math.exp(-x / d) * Math.cos(ph - x / d), 0, xm, T.chap, 2.6);
        ctx.strokeStyle = C.accent; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G1.X(x0), G1.Y(-1.1)); ctx.lineTo(G1.X(x0), G1.Y(1.1)); ctx.stroke(); ctx.setLineDash([]);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 2, ymin: -1.1, ymax: 1.1, nx: 4, ny: 2, fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 0)), titreY: 'en surface et à la profondeur x₀', titreX: 't' });
        courbe(ctx, G2, u => Math.cos(TAU * u), 0, 2, C.green, 2); courbe(ctx, G2, u => Math.exp(-x0 / d) * Math.cos(TAU * u - x0 / d), 0, 2, C.accent, 2.2);
        const u0 = (ph / TAU) % 2; ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G2.X(u0), G2.Y(-1.1)); ctx.lineTo(G2.X(u0), G2.Y(1.1)); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, gx + gl - (compact ? 140 : 160), g2.y + 14, [['surface', C.green], ['profondeur x₀', C.accent]]);
        const retard = (x0 / d) / w;
        badge('Onde thermique : amplitude divisée par e tous les δ, retard x/(δω)');
        info([['Profondeur de pénétration δ = √(2a/ω)', lg(d)], ['Amplitude relative en x₀ : exp(−x₀/δ)', nb(Math.exp(-x0 / d), 3)], ['Retard en x₀', duree(retard)],
          ['Profondeur où l\'amplitude est divisée par 100', lg(d * Math.log(100))], ['Vitesse de phase ωδ', I.sci(w * d, 2) + ' m/s']]);
        dessiner.etat = { mode, d };
      }

      if(mode === 'mur'){
        // béton e₁ (λ = 1,75), isolant e₂ (λ = 0,04), plâtre 1,3 cm (λ = 0,35) ; Tᵢ = 20 °C, Tₑ = 0 °C
        const couches = [['béton', P.e1 / 100, 1.75], ['isolant', P.e2 / 100, 0.04], ['plâtre', 0.013, 0.35]];
        const Ri = 1 / P.hi, Re = 1 / P.he, Rk = couches.map(c => c[1] / c[2]), Rt = Ri + Re + Rk.reduce((s, r) => s + r, 0), phi = 20 / Rt;
        // ordre réel : extérieur | béton | isolant | plâtre | intérieur
        const ordre = [0, 1, 2], etot = couches.reduce((s, c) => s + c[1], 0), lb = 0.25 * etot + 0.02;
        const G1 = I.graphe(T, g1, { xmin: -lb, xmax: etot + lb, ymin: -2, ymax: 22, nx: 4, ny: 4, fmtX: v => nb(v * 100, 0) + ' cm', fmtY: v => nb(v, 0) + ' °C', titreY: 'température dans la paroi', titreX: 'x' });
        let x = 0, Tc = 0 + phi * Re; const pts = [[-lb, 0], [0, Tc]];
        ordre.forEach((j, k) => { const c = couches[j]; ctx.fillStyle = [C.muted, C.amber, C.muted][k]; ctx.globalAlpha = [0.25, 0.2, 0.12][k]; ctx.fillRect(G1.X(x), g1.y, G1.X(x + c[1]) - G1.X(x), g1.h); ctx.globalAlpha = 1;
          ctx.fillStyle = C.ink; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; if(G1.X(x + c[1]) - G1.X(x) > 40) ctx.fillText(c[0], (G1.X(x) + G1.X(x + c[1])) / 2, g1.y + 4);
          x += c[1]; Tc += phi * Rk[j]; pts.push([x, Tc]); });
        pts.push([etot + lb, 20]);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G1.X(p[0]), G1.Y(p[1])) : ctx.moveTo(G1.X(p[0]), G1.Y(p[1]))); ctx.stroke();
        pts.forEach(p => pt(ctx, G1.X(p[0]), G1.Y(p[1]), T.chap));
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('extérieur 0 °C', g1.x + 4, g1.y + g1.h - 4); ctx.textAlign = 'right'; ctx.fillText('intérieur 20 °C', g1.x + gl - 4, g1.y + g1.h - 4);
        // résistances en série (barres)
        const noms = ['convection ext.', 'béton', 'isolant', 'plâtre', 'convection int.'], R = [Re].concat(Rk).concat([Ri]);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 5, ymin: 0, ymax: Math.max(...R) * 1.15, nx: 5, ny: 2, fmtX: () => '', fmtY: v => nb(v, 2), titreY: 'résistances surfaciques (m²·K/W)', titreX: '' });
        R.forEach((r, j) => { ctx.fillStyle = j === 2 ? C.amber : T.chap; ctx.fillRect(G2.X(j + 0.2), G2.Y(r), G2.X(j + 0.8) - G2.X(j + 0.2), G2.Y(0) - G2.Y(r)); ctx.fillStyle = C.ink; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(compact ? noms[j].split(' ')[0] : noms[j], G2.X(j + 0.5), G2.Y(0) + 4); });
        badge(P.e2 > 0 ? 'L\'isolant porte l\'essentiel de la chute de température' : 'Sans isolant : le béton seul isole mal');
        info([['Flux surfacique φ = ΔT/R', nb(phi, 1) + ' W/m²'], ['Résistance totale R', nb(Rt, 2) + ' m²·K/W'], ['Coefficient de transmission U = 1/R', nb(1 / Rt, 2) + ' W·m⁻²·K⁻¹'],
          ['Température de la face intérieure', nb(20 - phi * Ri, 1) + ' °C'], ['Part de l\'isolant dans R', nb(100 * Rk[1] / Rt, 0) + ' %']]);
        dessiner.etat = { mode, phi };
      }

      if(mode === 'numerique'){
        // schéma explicite : Tᵢⁿ⁺¹ = Tᵢⁿ + r (Tᵢ₊₁ⁿ − 2Tᵢⁿ + Tᵢ₋₁ⁿ) ; barreau de 20 mailles, T = 1 en x = 0, T = 0 en x = L, initialement 0
        const n = 20, r = P.r;
        if(!num || num.r !== r) num = { r, T: Array.from({ length: n + 1 }, (_, i) => i === 0 ? 1 : 0), k: 0, ecart: 0 };
        if(P.anim){ const pas = Math.min(400, Math.floor(t * 20)); while(num.k < pas){ const A = num.T, B = A.slice(); for(let i = 1; i < n; i++) B[i] = A[i] + r * (A[i + 1] - 2 * A[i] + A[i - 1]); num.T = B.map(v => Math.max(-50, Math.min(50, v))); num.k++; } }
        // solution exacte (série de Fourier) au même instant : Fo = a t/L² = r k/n²
        const Fo = r * num.k / (n * n);
        const exact = u => { let s = 1 - u; for(let m = 1; m <= 60; m++) s -= 2 / (Math.PI * m) * Math.sin(m * Math.PI * u) * Math.exp(-m * m * Math.PI * Math.PI * Fo); return s; };
        num.ecart = Math.max(...num.T.map((v, i) => Math.abs(v - exact(i / n))));
        const G1 = I.graphe(T, { x: gx, y: 30, l: gl, h: H - 80 }, { xmin: 0, xmax: 1, ymin: -0.6, ymax: 1.6, nx: 5, ny: 4, fmtX: v => nb(v, 1) + ' L', fmtY: v => moins(nb(v, 1)), titreY: 'T réduite : schéma explicite (points) et solution exacte', titreX: 'x' });
        courbe(ctx, G1, exact, 0, 1, C.muted, 1.6, true);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6; ctx.beginPath(); num.T.forEach((v, i) => { const X = G1.X(i / n), Y = G1.Y(Math.max(-0.6, Math.min(1.6, v))); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
        num.T.forEach((v, i) => pt(ctx, G1.X(i / n), G1.Y(Math.max(-0.6, Math.min(1.6, v))), T.chap));
        const instable = r > 0.5;
        badge(instable ? 'r > 1/2 : le schéma explicite est instable, les erreurs explosent' : 'r ≤ 1/2 : schéma stable, il suit la solution exacte', instable ? 'critique' : '');
        info([['Paramètre r = a Δt/Δx²', nb(r, 2)], ['Condition de stabilité', 'r ≤ 1/2'], ['Pas de temps effectués', String(num.k)], ['Temps réduit a t/L²', nb(Fo, 3)], ['Écart maximal à la solution exacte', I.sci(num.ecart, 1)]]);
        dessiner.etat = { mode, instable, ecart: num.ecart, k: num.k };
      }
    }
    window.drawDth = dessiner;

    document.querySelectorAll('#dth-simu [data-dth-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.dthMode; t = 0; num = null;
      document.querySelectorAll('#dth-simu [data-dth-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#dth-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { if(inp.id === 'dth-r'){ t = 0; num = null; } dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; if(mode === 'numerique' && t > 22){ t = 0; num = null; } dessiner(); } });
    lire();
  })();
})();
