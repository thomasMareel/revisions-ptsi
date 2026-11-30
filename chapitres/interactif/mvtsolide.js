/* ===== Mouvement d'un solide, 1ʳᵉ année (mvtsolide, préfixe msol) =====
   Schémas interactifs du cours (§6 : pendule pesant, moment d'inertie, distance OG et période selon la
   position de l'axe ; §7 : non-isochronisme des grandes oscillations) et simulateur « Solide en rotation
   autour d'un axe fixe » : pendule pesant (forme du solide, amplitude, frottement, énergies), treuil
   (masse suspendue et tambour), démarrage d'un moteur (couple moteur et frottement fluide), tabouret
   d'inertie (système déformable : moment cinétique conservé, énergie cinétique non). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180, G0 = 9.81;
  const moins = t => String(t).replace(/-/g, '−');
  // période exacte du pendule rapportée à T₀ : 1/AGM(1, cos(θ₀/2))
  function rapportT(th0){ let a = 1, b = Math.cos(th0 / 2); for(let i = 0; i < 30; i++){ const a2 = (a + b) / 2; b = Math.sqrt(a * b); a = a2; } return 1 / a; }
  /* solides : tige de longueur ℓ percée à la distance x du centre, disque de rayon R percé à la distance x
     du centre, masse ponctuelle au bout d'un fil ; m = 1 kg ; renvoie J (axe), d = OG */
  function solide(forme, x){
    if(forme === 'tige'){ const l = 1; return { J: l * l / 12 + x * x, d: x, nom: 'tige de 1 m' }; }
    if(forme === 'disque'){ const R = 0.3, d = Math.min(x, R); return { J: R * R / 2 + d * d, d, nom: 'disque de rayon 30 cm' }; }   // axe dans le disque
    return { J: x * x, d: x, nom: 'masse ponctuelle' };
  }

  /* ================= Schémas du cours ================= */

  /* §6 — pendule pesant : J = J_G + m d² (Huygens, admis ici pour le calcul), T₀ = 2π √(J/(m g d)) */
  I.figure('msol-pendule', {
    titre: 'Pendule pesant : la période dépend du moment d\'inertie et de la distance OG',
    vue: [560, 320], vueEtroite: [360, 420],
    reglages: [
      { id: 'forme', lib: 'Solide', type: 'choix', options: [['tige', 'tige'], ['disque', 'disque'], ['point', 'masse ponctuelle']], val: 'tige' },
      { id: 'x', lib: 'Distance OG de l\'axe au centre de gravité', min: 0.02, max: 0.5, pas: 0.01, val: 0.5, fmt: v => nb(100 * v, 0) + ' cm' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, S = solide(P.forme, P.x), T0 = TAU * Math.sqrt(S.J / (G0 * S.d)), leq = S.J / S.d, th = 22 * RAD;
      const ox = N ? f.W / 2 : 170, oy = N ? 80 : 84, k = N ? 180 : 225;
      const u = [Math.sin(th), Math.cos(th)], Gx = ox + k * S.d * u[0], Gy = oy + k * S.d * u[1];
      el('line', { x1: ox, y1: oy, x2: ox, y2: oy + k * 0.62, class: 'sk-dash' });
      if(P.forme === 'tige'){ const a = S.d - 0.5, b = S.d + 0.5; el('line', { x1: ox + k * a * u[0], y1: oy + k * a * u[1], x2: ox + k * b * u[0], y2: oy + k * b * u[1], class: 'sk-chap', 'stroke-width': 9, 'stroke-linecap': 'round' }); }
      else if(P.forme === 'disque') el('circle', { cx: Gx, cy: Gy, r: k * 0.3, class: 'fl-chap', opacity: 0.35 });
      else { el('line', { x1: ox, y1: oy, x2: Gx, y2: Gy, class: 'sk-muted', 'stroke-width': 1.4 }); el('circle', { cx: Gx, cy: Gy, r: 9, class: 'fl-chap' }); }
      el('circle', { cx: ox, cy: oy, r: 6, class: 'fl-amber' }); texte(f.svg, ox - 12, oy - 8, 'O', { class: 'lab-it', 'text-anchor': 'end' });
      el('circle', { cx: Gx, cy: Gy, r: 4, class: 'fl-ink' }); texte(f.svg, Gx + 10, Gy + 4, 'G', { class: 'lab-it' });
      el('path', { d: `M ${ox} ${oy + 50} A 50 50 0 0 0 ${ox + 50 * u[0]} ${oy + 50 * u[1]}`, class: 'sk-ink', fill: 'none' }); texte(f.svg, ox + 10, oy + 68, 'θ', { class: 'lab-it' });
      el('line', { x1: Gx, y1: Gy, x2: Gx, y2: Gy + 60, class: 'sk-accent', 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-accent)' }); texte(f.svg, Gx + 6, Gy + 56, 'mg', { class: 'lab-b lab-accent' });
      // courbe T₀(OG) pour le solide choisi (à droite, ou en bas au téléphone)
      const g = N ? { x0: 40, x1: f.W - 14, y0: f.H - 26, y1: 300 } : { x0: 340, x1: f.W - 14, y0: f.H - 30, y1: 100 };
      const xs = [], Tm = 4, xmax = P.forme === 'disque' ? 0.3 : 0.5; for(let i = 1; i <= 120; i++){ const x = xmax * i / 120, s = solide(P.forme, x); xs.push([x, TAU * Math.sqrt(s.J / (G0 * s.d))]); }
      const X = x => g.x0 + (g.x1 - g.x0) * x / 0.5, Y = v => g.y0 - (g.y0 - g.y1) * Math.min(v, Tm) / Tm;
      el('line', { x1: g.x0, y1: g.y0, x2: g.x1, y2: g.y0, class: 'sk-axis' }); el('line', { x1: g.x0, y1: g.y0, x2: g.x0, y2: g.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g.x0 + 6, g.y1 - 8, 'période T₀ (s)', { class: 'lab-muted' }); texte(f.svg, g.x1, g.y0 - 6, 'OG', { class: 'lab-it', 'text-anchor': 'end' });
      [1, 2, 3].forEach(v => texte(f.svg, g.x0 - 4, Y(v) + 4, String(v), { class: 'lab-muted', 'text-anchor': 'end' }));
      el('polyline', { points: I.pts(xs.map(([x, v]) => [X(x), Y(v)])), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('circle', { cx: X(S.d), cy: Y(T0), r: 5, class: 'fl-accent' });
      texte(f.svg, 12, 22, S.nom + ' : J = ' + nb(S.J, 4) + ' kg·m² (m = 1 kg), T₀ = ' + nb(T0, 3) + ' s', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'pendule simple de même période : longueur J/(m·OG) = ' + nb(leq, 3) + ' m', { class: 'lab-muted' });
      if(P.forme !== 'point' && !N) texte(f.svg, 340, 66, 'minimum : OG = rayon de giration', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — grandes oscillations : θ/θ₀ en fonction de t/T₀, comparées à l'oscillation harmonique */
  I.figure('msol-amplitude', {
    titre: 'Non-isochronisme : la période augmente avec l\'amplitude',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'th0', lib: 'Amplitude θ₀', min: 5, max: 175, pas: 1, val: 90, fmt: v => nb(v, 0) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th0 = P.th0 * RAD, sm = 3;
      // intégration (Runge-Kutta 4) de θ¨ = −(2π)² sin θ (temps en unités de T₀)
      const w2 = TAU * TAU, h = 0.002, pts = []; let th = th0, om = 0;
      for(let s = 0; s <= sm; s += h){ pts.push([s, th / th0]); const a = x => -w2 * Math.sin(x);
        const k1 = [om, a(th)], k2 = [om + h / 2 * k1[1], a(th + h / 2 * k1[0])], k3 = [om + h / 2 * k2[1], a(th + h / 2 * k2[0])], k4 = [om + h * k3[1], a(th + h * k3[0])];
        th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); }
      const x0 = N ? 36 : 46, x1 = f.W - 14, ym = (f.H + 52) / 2 + 6, hh = (f.H - 92) / 2, X = s => x0 + (x1 - x0) * s / sm, Y = v => ym - hh * v;
      el('line', { x1: x0, y1: ym, x2: x1, y2: ym, class: 'sk-axis' }); el('line', { x1: x0, y1: ym + hh, x2: x0, y2: ym - hh - 6, class: 'sk-axis' });
      [1, 2, 3].forEach(s => texte(f.svg, X(s), ym + 16, String(s), { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x1, ym - 6, 't/T₀', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, ym - hh + 4, '1', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, ym + hh + 4, '−1', { class: 'lab-muted', 'text-anchor': 'end' });
      const c = []; for(let i = 0; i <= 300; i++){ const s = sm * i / 300; c.push([X(s), Y(Math.cos(TAU * s))]); }
      el('polyline', { points: I.pts(c), class: 'sk-axis', 'stroke-width': 1.2, fill: 'none', 'stroke-dasharray': '5 4' });
      el('polyline', { points: I.pts(pts.filter((p, i) => i % 3 === 0).map(([s, v]) => [X(s), Y(v)])), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      const r = rapportT(th0);
      texte(f.svg, 12, 22, 'T/T₀ = ' + nb(r, 3) + (N ? '' : ' (formule de Borda 1 + θ₀²/16 : ' + nb(1 + th0 * th0 / 16, 3) + ')'), { class: 'lab-b' });
      texte(f.svg, 12, 40, P.th0 < 20 ? 'petites oscillations : période presque indépendante de l\'amplitude' : 'tirets : oscillation harmonique de période T₀, prise en défaut', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('msol-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'pendule', t = 0, st = null, cle = '';
    const P = {};
    const FORMES = ['tige', 'disque', 'point'];
    const CTRL = { pendule: ['forme', 'th0', 'h', 'anim'], treuil: ['m', 'J', 'anim'], moteur: ['G', 'J', 'f', 'anim'], tabouret: ['rh', 'anim'] };
    const TOUS = ['forme', 'th0', 'h', 'm', 'J', 'G', 'f', 'rh', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      P.nomForme = FORMES[Math.round(P.forme)];
      $('forme-val').textContent = { tige: 'tige de 1 m', disque: 'disque', point: 'masse au bout d\'un fil' }[P.nomForme]; $('th0-val').textContent = nb(P.th0, 0) + '°'; $('h-val').textContent = nb(P.h, 3) + ' N·m·s';
      $('m-val').textContent = nb(P.m, 2) + ' kg'; $('J-val').textContent = nb(P.J, 3) + ' kg·m²'; $('G-val').textContent = nb(P.G, 2) + ' N·m'; $('f-val').textContent = nb(P.f, 3) + ' N·m·s'; $('rh-val').textContent = nb(100 * P.rh, 0) + ' cm';
      $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    function courbes(T, g, G, series){ const ctx = T.ctx; series.forEach(([pts, c, w, tiret]) => { ctx.strokeStyle = c; ctx.lineWidth = w || 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke(); ctx.setLineDash([]); }); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 640;
      const vue = compact ? { x: 0, y: 0, l: W, h: H * 0.45 } : { x: 0, y: 0, l: W * 0.4, h: H };
      const g = compact ? { x: 56, y: H * 0.45 + 24, l: W - 72, h: H * 0.55 - 64 } : { x: W * 0.4 + 56, y: 30, l: W * 0.6 - 72, h: H - 74 };

      if(mode === 'pendule'){
        // J θ¨ = −m g d sin θ − h θ̇ (m = 1 kg, axe en O) ; OG d choisi au milieu de la plage
        const S = solide(P.nomForme, P.nomForme === 'tige' ? 0.5 : P.nomForme === 'disque' ? 0.3 : 0.8), w0 = Math.sqrt(G0 * S.d / S.J), T0 = TAU / w0, tm = 6 * T0;
        const k = mode + P.forme + P.th0 + P.h;
        if(k !== cle){ cle = k; const th0 = P.th0 * RAD, h = T0 / 300, out = []; let th = th0, om = 0;
          const a = (x, w) => (-G0 * S.d * Math.sin(x) - P.h * w) / S.J;
          for(let s = 0; s <= tm; s += h){ out.push([s, th, om]); const k1 = [om, a(th, om)], k2 = [om + h / 2 * k1[1], a(th + h / 2 * k1[0], om + h / 2 * k1[1])], k3 = [om + h / 2 * k2[1], a(th + h / 2 * k2[0], om + h / 2 * k2[1])], k4 = [om + h * k3[1], a(th + h * k3[0], om + h * k3[1])];
            th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); }
          st = out; }
        const tc = P.anim ? t % tm : 0.3 * tm, i = Math.min(st.length - 1, Math.floor(tc / tm * (st.length - 1))), [, th, om] = st[i];
        // dessin du solide
        const ox = vue.x + vue.l / 2, oy = vue.y + 40, sc = Math.min(vue.l * 0.46, vue.h * 0.72) / (P.nomForme === 'point' ? 0.8 : P.nomForme === 'tige' ? 1 : 0.6), u = [Math.sin(th), Math.cos(th)];
        ctx.strokeStyle = C.grid; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + sc * (P.nomForme === 'tige' ? 1 : 0.9)); ctx.stroke(); ctx.setLineDash([]);
        const Gx = ox + sc * S.d * u[0], Gy = oy + sc * S.d * u[1];
        if(P.nomForme === 'tige'){ ctx.strokeStyle = T.chap; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + sc * u[0], oy + sc * u[1]); ctx.stroke(); ctx.lineCap = 'butt'; }
        else if(P.nomForme === 'disque'){ ctx.fillStyle = T.chap; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(Gx, Gy, sc * 0.3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Gx, Gy); ctx.lineTo(Gx + sc * 0.3 * Math.cos(th * 3), Gy + sc * 0.3 * Math.sin(th * 3)); ctx.stroke(); }
        else { ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(Gx, Gy); ctx.stroke(); ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(Gx, Gy, 10, 0, TAU); ctx.fill(); }
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(ox, oy, 6, 0, TAU); ctx.fill(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(Gx, Gy, 3.5, 0, TAU); ctx.fill();
        // énergies en fonction du temps
        const Em0 = G0 * S.d * (1 - Math.cos(P.th0 * RAD)), pas = Math.max(1, Math.floor(st.length / 600));
        const Ep = st.filter((q, j) => j % pas === 0).map(q => [q[0], G0 * S.d * (1 - Math.cos(q[1]))]), Ec = st.filter((q, j) => j % pas === 0).map(q => [q[0], S.J * q[2] * q[2] / 2]);
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: Em0 * 1.12 || 1, nx: 6, ny: 4, fmtX: v => nb(v, 1) + ' s', fmtY: v => nb(v, 2), titreY: 'énergies (J)', titreX: 't' });
        courbes(T, g, G, [[Ep, C.accent2, 1.8], [Ec, C.accent, 1.8], [Ep.map((p, j) => [p[0], p[1] + Ec[j][1]]), T.chap, 2.6]]);
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(tc), g.y); ctx.lineTo(G.X(tc), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, g.x + g.l - 190, g.y + 14, [['énergie mécanique', T.chap], ['énergie potentielle', C.accent2], ['énergie cinétique', C.accent]]);
        const r = rapportT(P.th0 * RAD);
        badge(P.h > 0 ? 'Frottement : l\'énergie mécanique décroît, l\'amplitude diminue' : (P.th0 < 20 ? 'Petites oscillations : T ≈ T₀ = 2π √(J/(m g d))' : 'Grandes oscillations : période plus longue que T₀'), '');
        info([['Moment d\'inertie J (m = 1 kg)', nb(S.J, 4) + ' kg·m²'], ['Distance OG = d', nb(S.d, 2) + ' m'], ['Période des petites oscillations T₀', nb(T0, 3) + ' s'], ['Période à cette amplitude (sans frottement)', nb(r * T0, 3) + ' s (+' + nb(100 * (r - 1), 1) + ' %)'], ['Angle maintenant', moins(nb(th / RAD, 1)) + '°']]);
        dessiner.etat = { mode, T0, r };
      }

      if(mode === 'treuil'){
        // masse m suspendue à un fil enroulé sur un tambour (rayon R = 10 cm, moment d'inertie J) : a = g/(1 + J/(m R²))
        const R = 0.1, m = P.m, J = P.J, a = G0 / (1 + J / (m * R * R)), Tf = m * (G0 - a), hm = 2, tf = Math.sqrt(2 * hm / a), tc = P.anim ? Math.min(t, tf) : 0.7 * tf, z = a * tc * tc / 2, v = a * tc;
        const cx = vue.x + vue.l / 2, cy = vue.y + 70, sc = (vue.h - 140) / hm, Rpx = 34;
        ctx.fillStyle = C.grid; ctx.fillRect(cx - 60, cy - 60, 120, 8);
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        const ang = z / R; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Rpx * Math.cos(ang), cy + Rpx * Math.sin(ang)); ctx.stroke();
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill();
        const yb = cy + 20 + sc * z; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx + Rpx, cy); ctx.lineTo(cx + Rpx, yb); ctx.stroke();
        ctx.fillStyle = C.accent; ctx.fillRect(cx + Rpx - 16, yb, 32, 26);
        const Et = m * v * v / 2, Er = J * (v / R) ** 2 / 2;
        const G = I.graphe(T, g, { xmin: 0, xmax: tf, ymin: 0, ymax: m * G0 * hm * 1.1, nx: 4, ny: 4, fmtX: q => nb(q, 2) + ' s', fmtY: q => nb(q, 1), titreY: 'énergies (J)', titreX: 't' });
        const N = 200, ts = Array.from({ length: N + 1 }, (_, j) => tf * j / N);
        courbes(T, g, G, [[ts.map(s => [s, m * (a * s) ** 2 / 2]), C.accent, 2], [ts.map(s => [s, J * (a * s / R) ** 2 / 2]), C.accent2, 2], [ts.map(s => [s, m * G0 * a * s * s / 2]), T.chap, 2.6, true]]);
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(tc), g.y); ctx.lineTo(G.X(tc), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, g.x + 8, g.y + 14, [['translation de la masse', C.accent], ['rotation du tambour', C.accent2], ['énergie potentielle perdue', T.chap, true]]);
        badge('Une partie de l\'énergie potentielle perdue fait tourner le tambour : la masse descend moins vite qu\'en chute libre');
        info([['Accélération g/(1 + J/(m R²))', nb(a, 2) + ' m/s² (' + nb(100 * a / G0, 0) + ' % de g)'], ['Tension du fil m(g − a)', nb(Tf, 2) + ' N'], ['Vitesse de la masse', nb(v, 2) + ' m/s'], ['Vitesse angulaire du tambour v/R', nb(v / R, 1) + ' rad/s'], ['Part de l\'énergie en rotation', nb(100 * Er / Math.max(1e-9, Er + Et), 0) + ' %']]);
        if(t > tf + 1.5) t = 0;
        dessiner.etat = { mode, a };
      }

      if(mode === 'moteur'){
        // J ω̇ = Γ − f ω : ω(t) = (Γ/f)(1 − e^(−t/τ)), τ = J/f
        const J = P.J, Gm = P.G, fr = P.f, tau = J / fr, wl = Gm / fr, tm = 5 * tau, tc = P.anim ? Math.min(t, tm) : 0.4 * tm, w = wl * (1 - Math.exp(-tc / tau));
        const cx = vue.x + vue.l / 2, cy = vue.y + vue.h / 2, R = Math.min(vue.l, vue.h) * 0.3, ang = wl * (tc - tau * (1 - Math.exp(-tc / tau)));
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        for(let j = 0; j < 4; j++){ const a = -ang + j * Math.PI / 2; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); ctx.stroke(); }
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, TAU); ctx.fill();
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: wl * 1.15, nx: 5, ny: 4, fmtX: q => nb(q, 1) + ' s', fmtY: q => nb(q, 0), titreY: 'vitesse angulaire (rad/s)', titreX: 't' });
        const ts = Array.from({ length: 201 }, (_, j) => tm * j / 200);
        courbes(T, g, G, [[ts.map(s => [s, wl * (1 - Math.exp(-s / tau))]), T.chap, 2.6], [[[0, wl], [tm, wl]], C.green, 1.4, true], [[[0, 0], [tau, wl]], C.muted, 1.2, true]]);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tc), G.Y(w), 5, 0, TAU); ctx.fill();
        legende(ctx, C, g.x + g.l - 200, g.y + g.h - 40, [['vitesse limite Γ/f', C.green, true], ['tangente à l\'origine', C.muted, true]]);
        badge('Théorème du moment cinétique : J dω/dt = Γ − f ω, régime transitoire du premier ordre');
        info([['Constante de temps τ = J/f', nb(tau, 2) + ' s'], ['Vitesse limite Γ/f', nb(wl, 1) + ' rad/s (' + nb(wl * 60 / TAU, 0) + ' tr/min)'], ['Vitesse maintenant', nb(w, 1) + ' rad/s'], ['Puissance du moteur Γ ω', nb(Gm * w, 1) + ' W'], ['Puissance dissipée f ω²', nb(fr * w * w, 1) + ' W']]);
        if(t > tm + 1.5) t = 0;
        dessiner.etat = { mode, tau, wl };
      }

      if(mode === 'tabouret'){
        // J(r) = J₀ + 2 m_h r² ; L = J ω conservé (forces intérieures) ; Ec = L²/(2J) varie
        const J0 = 1.2, mh = 2, r = P.rh, J = J0 + 2 * mh * r * r, Jref = J0 + 2 * mh * 0.8 * 0.8, wref = 2, L = Jref * wref, w = L / J, Ec = L * L / (2 * J), Ecref = L * L / (2 * Jref);
        if(!st || !st.tab) st = { tab: true, ang: 0 };
        const cx = vue.x + vue.l / 2, cy = vue.y + vue.h / 2, sc = Math.min(vue.l, vue.h) * 0.45 / 0.9;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, sc * 0.9, 0, TAU); ctx.stroke();
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, sc * 0.22, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        const a = st.ang;
        [1, -1].forEach(s => { const hx = cx + s * sc * r * Math.cos(a), hy = cy + s * sc * r * Math.sin(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(hx, hy); ctx.stroke(); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, TAU); ctx.fill(); });
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('vue de dessus : bras et haltères', cx, vue.y + 8);
        // ω et Ec en fonction de r
        const G = I.graphe(T, g, { xmin: 0.1, xmax: 0.9, ymin: 0, ymax: L / J0 * 1.1, nx: 4, ny: 4, fmtX: q => nb(100 * q, 0) + ' cm', fmtY: q => nb(q, 1), titreY: 'ω (rad/s) et Ec (× 0,1 J)', titreX: 'r' });
        const rs = Array.from({ length: 101 }, (_, j) => 0.1 + 0.8 * j / 100);
        courbes(T, g, G, [[rs.map(q => [q, L / (J0 + 2 * mh * q * q)]), T.chap, 2.6], [rs.map(q => [q, L * L / (2 * (J0 + 2 * mh * q * q)) / 10]), C.accent, 2.2, true]]);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G.X(r), G.Y(w), 5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(G.X(r), G.Y(Ec / 10), 5, 0, TAU); ctx.fill();
        legende(ctx, C, g.x + g.l - 210, g.y + 14, [['vitesse angulaire ω = L/J', T.chap], ['énergie cinétique L²/(2J), en 0,1 J', C.accent, true]]);
        badge(r < 0.8 ? 'Bras repliés : J diminue, ω augmente ; les forces intérieures fournissent un travail positif' : 'Bras tendus : J maximal, rotation lente');
        info([['Moment d\'inertie J = J₀ + 2 m r²', nb(J, 3) + ' kg·m²'], ['Moment cinétique L = J ω (conservé)', nb(L, 2) + ' kg·m²/s'], ['Vitesse angulaire', nb(w, 2) + ' rad/s (' + nb(w * 60 / TAU, 0) + ' tr/min)'], ['Énergie cinétique', nb(Ec, 2) + ' J (bras tendus : ' + nb(Ecref, 2) + ' J)'], ['Travail des forces intérieures', moins(nb(Ec - Ecref, 2)) + ' J']]);
        dessiner.etat = { mode, w, Ec };
        dessiner.w = w;
      }
    }
    window.drawMsol = dessiner;

    document.querySelectorAll('#msol-simu [data-msol-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.msolMode; t = 0; cle = ''; st = null;
      document.querySelectorAll('#msol-simu [data-msol-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#msol-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { if(mode !== 'tabouret') t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; if(mode === 'tabouret' && st && st.tab) st.ang += (dessiner.w || 1) * dt; dessiner(); } });
    lire();
  })();
})();
