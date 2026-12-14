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
      { id: 'x', lib: 'Distance OG de l\'axe au centre de masse', min: 0.02, max: 0.5, pas: 0.01, val: 0.5, fmt: v => nb(100 * v, 0) + ' cm' }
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

  /* ================= Simulateur =================
     Mise en page : scène en haut et deux graphes pleine largeur dessous (toile de moins de 900 px :
     ordinateur, réglages à côté, et téléphone), ou scène à gauche et graphes empilés à droite.
     Graduations « rondes » (echelle) ; l'unité de temps est écrite sur la dernière graduation. */
  (function(){
    const $ = id => document.getElementById('msol-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'pendule', t = 0, st = null, cle = '';
    const P = {};
    const FORMES = ['tige', 'disque', 'point'];
    const CTRL = { pendule: ['forme', 'th0', 'h', 'anim'], treuil: ['m', 'J', 'anim'], moteur: ['G', 'J', 'f', 'anim'], tabouret: ['rh', 'anim'] };
    const TOUS = ['forme', 'th0', 'h', 'm', 'J', 'G', 'f', 'rh', 'anim'];
    // solides du pendule (m = 1 kg) : tige de 1 m tenue par une extrémité, disque de rayon 30 cm percé au bord, masse au bout d'un fil de 80 cm
    const PEND = { tige: { x: 0.5, ext: 1, nom: 'tige de 1 m' }, disque: { x: 0.3, ext: 0.6, nom: 'disque' }, point: { x: 0.8, ext: 0.8, nom: 'masse au bout d\'un fil' } };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      P.nomForme = FORMES[Math.round(P.forme)];
      $('forme-val').textContent = { tige: 'tige de 1 m', disque: 'disque percé au bord', point: 'masse au bout d\'un fil' }[P.nomForme]; $('th0-val').textContent = nb(P.th0, 0) + '°'; $('h-val').textContent = nb(P.h, 3) + ' N·m·s';
      $('m-val').textContent = nb(P.m, 2) + ' kg'; $('J-val').textContent = nb(P.J, 3) + ' kg·m²'; $('G-val').textContent = nb(P.G, 2) + ' N·m'; $('f-val').textContent = nb(P.f, 3) + ' N·m·s'; $('rh-val').textContent = nb(100 * P.rh, 0) + ' cm';
      $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // graduations « rondes » : pas de 1, 2, 2,5 ou 5 × 10ⁿ ; k intervalles (au plus n) couvrent vmax
    function echelle(vmax, n){
      const brut = Math.max(vmax, 1e-12) / n, e = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / e;
      const k0 = m <= 1 + 1e-9 ? 1 : m <= 2 + 1e-9 ? 2 : m <= 2.5 + 1e-9 ? 2.5 : m <= 5 + 1e-9 ? 5 : 10, p = k0 * e;
      const dec = Math.max(0, -Math.floor(Math.log10(p) + 1e-9)) + (k0 === 2.5 && p < 10 ? 1 : 0);
      return { p, k: Math.max(1, Math.ceil(vmax / p - 1e-9)), max: p * Math.max(1, Math.ceil(vmax / p - 1e-9)), f: v => moins(nb(Math.abs(v) < p * 1e-6 ? 0 : v, dec)) };
    }
    function axeT(tm, etroit){ const s = echelle(tm, etroit ? 4 : 6); return { xmax: s.max, nx: s.k, fmtX: v => s.f(v) + (Math.abs(v - s.max) < 1e-9 * s.max ? ' s' : '') }; }
    // légende sur une ligne, au-dessus du cadre et calée à droite ; items [libellé, couleur, tirets, grandeur ?]
    // (grandeur : « E_p » en italique avec indice, par __grandeur ; sinon texte droit)
    function legende(ctx, C, g, items){
      const y = g.y - 6, gr = lib => items.some(it => it[0] === lib && it[3]);
      const larg = items.map(([lib]) => { ctx.font = gr(lib) ? 'italic 500 14px "Source Serif 4", Georgia, serif' : '13px "Source Sans 3", system-ui, sans-serif'; return 24 + ctx.measureText(lib.replace(/_/g, '')).width; });
      let x = g.x + g.l - larg.reduce((a, b) => a + b + 12, -12);
      ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      items.forEach(([lib, c, tiret], j) => {
        ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 18, y - 6); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink;
        if(gr(lib) && typeof __grandeur === 'function') __grandeur(ctx, lib, x + 24, y, 14); else { ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillText(lib, x + 24, y); }
        x += larg[j] + 12;
      });
      ctx.restore();
    }
    function courbe(ctx, G, pts, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw || 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke(); ctx.setLineDash([]); }
    const fn = (f, a, b, n) => Array.from({ length: (n || 300) + 1 }, (_, j) => { const x = a + (b - a) * j / (n || 300); return [x, f(x)]; });
    function curseur(ctx, C, G, g, x){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]); }
    function point(ctx, G, x, y, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(x), G.Y(y), 4.5, 0, TAU); ctx.fill(); }
    function texte(ctx, C, x, y, s, al, coul){ ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = coul || C.muted; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
    function grandeur(ctx, C, x, y, s, al, coul){ ctx.fillStyle = coul || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; if(typeof __grandeur === 'function') __grandeur(ctx, s, x, y, 15); else { ctx.font = 'italic 15px serif'; ctx.fillText(s.replace(/_/g, ''), x, y); } }
    // compact : graphes sous la scène ; etroit : téléphone (moins de graduations, libellés courts)
    function cadres(W, H){
      const etroit = W < 560;
      if(W < 900){ const vh = Math.round(H * (etroit ? 0.36 : 0.38)), gap = etroit ? 46 : 52, gx = etroit ? 52 : 60, gl = W - gx - 16, y1 = vh + (etroit ? 26 : 30), hh = (H - y1 - 22 - gap) / 2;
        return { compact: true, etroit, vue: { x: 0, y: 0, l: W, h: vh }, g1: { x: gx, y: y1, l: gl, h: hh }, g2: { x: gx, y: y1 + hh + gap, l: gl, h: hh } }; }
      const vl = Math.round(W * 0.38), gx = vl + 58, gl = W - gx - 18, hh = (H - 30 - 26 - 52) / 2;
      return { compact: false, etroit, vue: { x: 0, y: 0, l: vl, h: H }, g1: { x: gx, y: 30, l: gl, h: hh }, g2: { x: gx, y: 30 + hh + 52, l: gl, h: hh } };
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, { compact, etroit, vue, g1, g2 } = cadres(W, H);
      dessiner.vit = 1;

      if(mode === 'pendule'){
        // J θ¨ = −m g d sin θ − λ θ̇ (m = 1 kg, axe horizontal en O, d = OG)
        const F = PEND[P.nomForme], S = solide(P.nomForme, F.x), w0 = Math.sqrt(G0 * S.d / S.J), T0 = TAU / w0, th0 = P.th0 * RAD, r = rapportT(th0);
        const ax = axeT(3 * r * T0, etroit), tm = ax.xmax, h = T0 / 300;
        const k = [mode, P.forme, P.th0, P.h, tm].join('|');
        if(k !== cle){ cle = k; const out = []; let th = th0, om = 0;
          const a = (x, w) => (-G0 * S.d * Math.sin(x) - P.h * w) / S.J;
          for(let s = 0; s <= tm + h; s += h){ out.push([s, th, om]); const k1 = [om, a(th, om)], k2 = [om + h / 2 * k1[1], a(th + h / 2 * k1[0], om + h / 2 * k1[1])], k3 = [om + h / 2 * k2[1], a(th + h / 2 * k2[0], om + h / 2 * k2[1])], k4 = [om + h * k3[1], a(th + h * k3[0], om + h * k3[1])];
            th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); }
          st = out; }
        const tc = P.anim ? t % tm : 0.3 * tm, q = st[Math.min(st.length - 1, Math.round(tc / h))], th = q[1], om = q[2];
        // scène : axe O en haut si θ₀ ≤ 90° (le solide reste dessous), au centre sinon ; solide rigide, poids et bras de levier
        const haut = P.th0 <= 90, ox = vue.x + vue.l / 2, oy = haut ? vue.y + (etroit ? 26 : 34) : vue.y + vue.h / 2 + 4;
        const sc = Math.min(vue.l / 2 - 20, haut ? vue.h - (etroit ? 60 : 80) : vue.h / 2 - (etroit ? 18 : 30)) / F.ext, lp = Math.min(40, 0.3 * sc * F.ext), ra = Math.min(30, 0.3 * sc * F.ext), u = [Math.sin(th), Math.cos(th)];
        const Gx = ox + sc * S.d * u[0], Gy = oy + sc * S.d * u[1];
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ox, haut ? oy : oy - sc * F.ext); ctx.lineTo(ox, oy + sc * F.ext); ctx.stroke(); ctx.setLineDash([]);
        if(P.nomForme === 'tige'){ ctx.strokeStyle = T.chap; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + sc * u[0], oy + sc * u[1]); ctx.stroke(); ctx.lineCap = 'butt'; }
        else if(P.nomForme === 'disque'){ const R = sc * 0.3; ctx.fillStyle = T.chap; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(Gx, Gy, R, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = T.chap; ctx.lineWidth = 1.5; ctx.stroke();
          // repère peint sur le disque : il tourne avec lui (solide), perpendiculaire à OG
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Gx, Gy); ctx.lineTo(Gx + R * Math.cos(th), Gy - R * Math.sin(th)); ctx.stroke(); }
        else { ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(Gx, Gy); ctx.stroke(); ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(Gx, Gy, 11, 0, TAU); ctx.fill(); }
        // angle θ
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ox, oy, ra, Math.PI / 2, Math.PI / 2 - th, th > 0); ctx.stroke();
        // étiquette θ : dans l'angle s'il est assez ouvert, sinon de l'autre côté de la verticale
        const am = Math.abs(th) > 0.45 ? Math.PI / 2 - th / 2 : Math.PI / 2 + (th >= 0 ? 0.3 : -0.3); grandeur(ctx, C, ox + (ra + 13) * Math.cos(am), oy + (ra + 13) * Math.sin(am), 'θ', 'center');
        // bras de levier du poids : distance horizontale entre la verticale de O et celle de G
        if(Math.abs(Gx - ox) > 40){ ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(ox, Gy); ctx.lineTo(Gx, Gy); ctx.stroke(); ctx.setLineDash([]);
          texte(ctx, C, (ox + Gx) / 2, Gy + (u[1] > 0 ? 14 : -14), 'd |sin θ|', 'center', C.accent); }
        I.fleche(ctx, Gx, Gy, Gx, Gy + lp, C.accent, 2.4, 9);
        ctx.font = 'bold 15px "Source Serif 4", Georgia, serif'; ctx.fillStyle = C.accent; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('P', Gx + 7, Gy + lp - 6);
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(ox, oy, 6, 0, TAU); ctx.fill(); grandeur(ctx, C, ox - 12, oy - 12, 'O', 'right');
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(Gx, Gy, 3.5, 0, TAU); ctx.fill(); grandeur(ctx, C, Gx + (u[0] >= 0 ? 12 : -12), Gy - 10, 'G', u[0] >= 0 ? 'left' : 'right');
        texte(ctx, C, vue.x + 12, vue.y + 16, F.nom + ', m = 1 kg', 'left');
        // graphe 1 : θ(t), comparé à l'oscillation harmonique de même amplitude et de période T₀
        const nA = etroit ? 2 : 3, pasA = [5, 10, 15, 20, 30, 45, 60, 90].find(v => Math.ceil(1.04 * P.th0 / v) <= nA), kA = Math.ceil(1.04 * P.th0 / pasA);
        const pas = Math.max(1, Math.floor(st.length / 700)), ech = st.filter((_, j) => j % pas === 0 && st[j][0] <= tm);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: -kA * pasA, ymax: kA * pasA, nx: ax.nx, ny: 2 * kA, fmtX: ax.fmtX, fmtY: v => moins(nb(v, 0)), titreY: 'angle θ (°)' });
        courbe(ctx, G1, fn(s => P.th0 * Math.cos(w0 * s), 0, tm, 400), C.muted, 1.3, true);
        courbe(ctx, G1, ech.map(e => [e[0], e[1] / RAD]), T.chap, 2.6);
        curseur(ctx, C, G1, g1, tc); point(ctx, G1, tc, th / RAD, T.chap);
        legende(ctx, C, g1, [['réel', T.chap], [etroit ? 'harmonique' : 'harmonique, période T₀', C.muted, true]]);
        // graphe 2 : énergies (origine de E_p à la position basse de G)
        const Em0 = G0 * S.d * (1 - Math.cos(th0)), sE = echelle(1.04 * Em0, etroit ? 3 : 4);
        const Ep = ech.map(e => [e[0], G0 * S.d * (1 - Math.cos(e[1]))]), Ec = ech.map(e => [e[0], S.J * e[2] * e[2] / 2]);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tm, ymin: 0, ymax: sE.max, nx: ax.nx, ny: sE.k, fmtX: ax.fmtX, fmtY: sE.f, titreY: 'énergies (J)' });
        courbe(ctx, G2, Ep, C.green, 1.8); courbe(ctx, G2, Ec, C.accent, 1.8); courbe(ctx, G2, Ep.map((p, j) => [p[0], p[1] + Ec[j][1]]), T.chap, 2.6);
        curseur(ctx, C, G2, g2, tc);
        legende(ctx, C, g2, [['E_m', T.chap, false, true], ['E_p', C.green, false, true], ['E_c', C.accent, false, true]]);
        const Em = G0 * S.d * (1 - Math.cos(th)) + S.J * om * om / 2;
        badge(P.h > 0 ? 'Frottement au pivot (Q ≈ ' + nb(S.J * w0 / P.h, 0) + ') : l\'énergie mécanique décroît, surtout au passage à la verticale' : (P.th0 < 20 ? 'Petites oscillations : période T₀ = 2π √(J/(m g d)), indépendante de l\'amplitude' : 'Non-isochronisme : période plus longue que T₀ de ' + nb(100 * (r - 1), 1) + ' %' + (P.th0 >= 60 ? ', mouvement non sinusoïdal' : '')));
        info([['Moment d\'inertie J et distance d = OG', 'J = ' + nb(S.J, 3) + ' kg·m², d = ' + nb(S.d, 2) + ' m'], ['Période des petites oscillations T₀', nb(T0, 3) + ' s'], ['Période à cette amplitude (sans frottement)', nb(r * T0, 3) + ' s (+' + nb(100 * (r - 1), 1) + ' %)'], ['Angle et vitesse angulaire maintenant', moins(nb(th / RAD, 1)) + '° ; ' + moins(nb(om, 2)) + ' rad/s'], ['Énergie mécanique restante', nb(100 * Em / Em0, 0) + ' % de l\'énergie initiale']]);
        dessiner.etat = { mode, T0, r };
      }

      if(mode === 'treuil'){
        // charge m suspendue à un fil enroulé sur un tambour (rayon R = 10 cm, J, pivot parfait) : a = g/(1 + J/(m R²))
        const R = 0.1, m = P.m, J = P.J, a = G0 / (1 + J / (m * R * R)), Tf = m * (G0 - a), hm = 2, tf = Math.sqrt(2 * hm / a);
        const ax = axeT(tf, etroit), tm = ax.xmax, tc = P.anim ? Math.min(t, tf) : 0.7 * tf, z = a * tc * tc / 2, v = a * tc;
        const Rpx = etroit ? 18 : compact ? 26 : 34, hb = etroit ? 18 : 24, cx = vue.x + vue.l / 2 - (compact ? 40 : 0), cy = vue.y + Rpx + (etroit ? 26 : 34), sc = (vue.h - cy - 18 - hb - 12) / hm;
        ctx.fillStyle = C.grid; ctx.fillRect(cx - 60, cy - Rpx - (etroit ? 22 : 26), 120, 8);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - Rpx - (etroit ? 14 : 18)); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        const ang = z / R; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Rpx * Math.cos(ang), cy + Rpx * Math.sin(ang)); ctx.stroke();
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill();
        const yb = cy + 18 + sc * z; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx + Rpx, cy); ctx.lineTo(cx + Rpx, yb); ctx.stroke();
        ctx.fillStyle = C.accent; ctx.fillRect(cx + Rpx - 15, yb, 30, hb);
        const ys = cy + 18 + sc * hm + hb + 1; ctx.strokeStyle = C.grid; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + Rpx - 40, ys); ctx.lineTo(cx + Rpx + 40, ys); ctx.stroke();
        texte(ctx, C, cx + Rpx + 24, yb + hb / 2, 'm', 'left', C.ink); texte(ctx, C, cx - Rpx - 10, cy, 'J, R', 'right', C.ink);
        texte(ctx, C, cx + Rpx - 48, ys, 'sol, 2 m plus bas', 'right');
        // graphe 1 : vitesse de la charge, comparée à la chute libre
        const sV = echelle(1.08 * a * tf, etroit ? 3 : 4);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: 0, ymax: sV.max, nx: ax.nx, ny: sV.k, fmtX: ax.fmtX, fmtY: sV.f, titreY: 'vitesse (m/s)' });
        courbe(ctx, G1, [[0, 0], [Math.min(tm, sV.max / G0), Math.min(tm, sV.max / G0) * G0]], C.muted, 1.3, true);
        courbe(ctx, G1, [[0, 0], [tf, a * tf]], T.chap, 2.6); curseur(ctx, C, G1, g1, tc); point(ctx, G1, tc, v, T.chap);
        legende(ctx, C, g1, [['charge', T.chap], ['chute libre', C.muted, true]]);
        // graphe 2 : énergies cinétiques de translation et de rotation, énergie potentielle perdue
        const Et = m * v * v / 2, Er = J * (v / R) ** 2 / 2, sE = echelle(1.04 * m * G0 * hm, etroit ? 3 : 4);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tm, ymin: 0, ymax: sE.max, nx: ax.nx, ny: sE.k, fmtX: ax.fmtX, fmtY: sE.f, titreY: etroit ? 'E (J)' : 'énergies (J)' });
        courbe(ctx, G2, fn(s => m * G0 * a * s * s / 2, 0, tf), C.green, 2.4, true); courbe(ctx, G2, fn(s => m * (a * s) ** 2 / 2, 0, tf), C.accent, 2.2); courbe(ctx, G2, fn(s => J * (a * s / R) ** 2 / 2, 0, tf), C.accent2, 2.2);
        curseur(ctx, C, G2, g2, tc);
        legende(ctx, C, g2, [[etroit ? 'charge' : 'translation (charge)', C.accent], [etroit ? 'tambour' : 'rotation (tambour)', C.accent2], ['−ΔE_p', C.green, true, true]]);
        badge('Une partie de l\'énergie potentielle perdue fait tourner le tambour : la charge descend moins vite qu\'en chute libre');
        info([['Accélération g/(1 + J/(m R²))', nb(a, 2) + ' m/s² (' + nb(100 * a / G0, 0) + ' % de g)'], ['Tension du fil m(g − a)', nb(Tf, 2) + ' N (poids : ' + nb(m * G0, 2) + ' N)'], ['Vitesse de la charge', nb(v, 2) + ' m/s'], ['Vitesse angulaire du tambour v/R', nb(v / R, 1) + ' rad/s'], ['Part de l\'énergie cinétique en rotation', nb(100 * Er / Math.max(1e-9, Er + Et), 0) + ' %']]);
        if(t > tf + 1.5) t = 0;
        dessiner.etat = { mode, a };
      }

      if(mode === 'moteur'){
        // J ω̇ = Γ − λ ω : ω(t) = (Γ/λ)(1 − e^(−t/τ)), τ = J/λ ; animation accélérée si τ est long
        const J = P.J, Gm = P.G, lam = P.f, tau = J / lam, wl = Gm / lam, ax = axeT(5 * tau, etroit), tm = ax.xmax, vit = Math.max(1, tm / 8);
        dessiner.vit = vit;
        const tc = P.anim ? Math.min(t, tm) : 0.4 * tm, w = wl * (1 - Math.exp(-tc / tau));
        const cx = vue.x + vue.l / 2, cy = vue.y + vue.h / 2, R = Math.min(vue.l, vue.h) * 0.3, ang = wl * (tc - tau * (1 - Math.exp(-tc / tau)));
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        for(let j = 0; j < 4; j++){ const b = -ang + j * Math.PI / 2; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R * Math.cos(b), cy + R * Math.sin(b)); ctx.stroke(); }
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, TAU); ctx.fill();
        // couple moteur (sens de rotation) et couple de frottement (sens opposé), proportionnel à ω
        const arcF = (r0, a0, a1, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, r0, a0, a1, a1 < a0); ctx.stroke(); const ex = cx + r0 * Math.cos(a1), ey = cy + r0 * Math.sin(a1), s = a1 > a0 ? 1 : -1; I.fleche(ctx, ex + s * 8 * Math.sin(a1), ey - s * 8 * Math.cos(a1), ex, ey, c, lw, 9); };
        arcF(R + 14, -0.3, -1.4, C.accent, 2.4); grandeur(ctx, C, cx + (R + 24) * Math.cos(-0.85), cy + (R + 30) * Math.sin(-0.85), 'Γ', 'left', C.accent);
        if(w > 0.03 * wl){ arcF(R + 14, Math.PI - 0.3 - 1.1 * w / wl, Math.PI - 0.3, C.accent2, 2.4); grandeur(ctx, C, cx - R - 24, cy + 8, '−λω', 'right', C.accent2); }
        // graphe 1 : ω(t) ; graphe 2 : puissances
        const sW = echelle(1.1 * wl, etroit ? 3 : 4);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: 0, ymax: sW.max, nx: ax.nx, ny: sW.k, fmtX: ax.fmtX, fmtY: sW.f, titreY: 'ω (rad/s)' });
        courbe(ctx, G1, [[0, wl], [tm, wl]], C.green, 1.4, true); courbe(ctx, G1, [[0, 0], [Math.min(tau, tm), Math.min(tau, tm) * wl / tau]], C.muted, 1.2, true);
        courbe(ctx, G1, fn(s => wl * (1 - Math.exp(-s / tau)), 0, tm), T.chap, 2.6); curseur(ctx, C, G1, g1, tc); point(ctx, G1, tc, w, T.chap);
        legende(ctx, C, g1, [['Γ/λ', C.green, true, true], [etroit ? 'tangente' : 'tangente en 0', C.muted, true]]);
        const sP = echelle(1.04 * Gm * wl, etroit ? 3 : 4);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tm, ymin: 0, ymax: sP.max, nx: ax.nx, ny: sP.k, fmtX: ax.fmtX, fmtY: sP.f, titreY: 'puissances (W)' });
        courbe(ctx, G2, fn(s => Gm * wl * (1 - Math.exp(-s / tau)), 0, tm), C.accent, 2.2); courbe(ctx, G2, fn(s => lam * (wl * (1 - Math.exp(-s / tau))) ** 2, 0, tm), C.accent2, 2.2);
        courbe(ctx, G2, fn(s => { const x = wl * (1 - Math.exp(-s / tau)); return Gm * x - lam * x * x; }, 0, tm), C.green, 2.4, true); curseur(ctx, C, G2, g2, tc);
        legende(ctx, C, g2, [['Γω', C.accent, false, true], ['λω²', C.accent2, false, true], ['dE_c/dt', C.green, true, true]]);
        badge('J dω/dt = Γ − λω : premier ordre ; en régime établi, toute la puissance motrice est dissipée');
        info([['Constante de temps τ = J/λ', nb(tau, 2) + ' s'], ['Vitesse limite Γ/λ', nb(wl, 1) + ' rad/s (' + nb(wl * 60 / TAU, 0) + ' tr/min)'], ['Vitesse angulaire à t = ' + nb(tc, tc < 10 ? 2 : 1) + ' s' + (vit > 1.5 ? ' (animation ×' + nb(vit, 0) + ')' : ''), nb(w, 1) + ' rad/s'], ['Puissance du moteur Γω', nb(Gm * w, 2) + ' W'], ['Puissance dissipée λω²', nb(lam * w * w, 2) + ' W']]);
        if(t > tm + 1.5 * vit) t = 0;
        dessiner.etat = { mode, tau, wl };
      }

      if(mode === 'tabouret'){
        // J(r) = J₀ + 2 m r² (J₀ = 2,0 kg·m², haltères de 2,0 kg : exercice 09) ; L = J ω conservé (forces intérieures) ; Ec = L²/(2J) varie
        const J0 = 2, mh = 2, r = P.rh, J = J0 + 2 * mh * r * r, Jref = J0 + 2 * mh * 0.8 * 0.8, wref = 2, L = Jref * wref, w = L / J, Ec = L * L / (2 * J), Ecref = L * L / (2 * Jref);
        if(!st || !st.tab) st = { tab: true, ang: 0 };
        const cx = vue.x + vue.l / 2, cy = vue.y + vue.h / 2 + 8, sc = (Math.min(vue.l, vue.h) / 2 - 22) / 0.9;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, sc * 0.8, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(cx, cy, sc * 0.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        const a = st.ang;
        [1, -1].forEach(s => { const hx = cx + s * sc * r * Math.cos(a), hy = cy + s * sc * r * Math.sin(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(hx, hy); ctx.stroke(); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, TAU); ctx.fill(); });
        texte(ctx, C, cx, vue.y + 14, 'vue de dessus ; cercle en tirets : r = 80 cm', 'center');
        // graphe 1 : ω(r) ; graphe 2 : Ec(r), comparée à sa valeur bras tendus (r = 80 cm)
        const wmax = L / (J0 + 2 * mh * 0.01), sW = echelle(1.03 * wmax, etroit ? 3 : 5), sE = echelle(1.03 * L * L / (2 * (J0 + 2 * mh * 0.01)), etroit ? 3 : 5);
        const oX = { xmin: 0, xmax: 1, nx: 5, fmtX: q => nb(100 * q, 0) + (q > 0.99 ? ' cm' : '') };
        const G1 = I.graphe(T, g1, Object.assign({ ymin: 0, ymax: sW.max, ny: sW.k, fmtY: sW.f, titreY: 'ω (rad/s)' }, oX));
        courbe(ctx, G1, fn(q => L / (J0 + 2 * mh * q * q), 0.1, 0.9), T.chap, 2.6); point(ctx, G1, r, w, T.chap); point(ctx, G1, 0.8, wref, C.muted);
        legende(ctx, C, g1, [['ω = L/J', T.chap, false, true]]);
        const G2 = I.graphe(T, g2, Object.assign({ ymin: 0, ymax: sE.max, ny: sE.k, fmtY: sE.f, titreY: 'énergie cinétique (J)' }, oX));
        courbe(ctx, G2, [[0, Ecref], [1, Ecref]], C.muted, 1.2, true);
        courbe(ctx, G2, fn(q => L * L / (2 * (J0 + 2 * mh * q * q)), 0.1, 0.9), C.accent, 2.6); point(ctx, G2, r, Ec, C.accent);
        ctx.strokeStyle = C.green; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(G2.X(r), G2.Y(Ecref)); ctx.lineTo(G2.X(r), G2.Y(Ec)); ctx.stroke();
        legende(ctx, C, g2, [['E_c', C.accent, false, true], ['travail intérieur', C.green]]);
        badge(r < 0.8 ? 'Bras repliés : J diminue, ω augmente ; les forces intérieures fournissent un travail positif' : 'Bras tendus : J maximal, rotation lente');
        info([['Moment d\'inertie J = J₀ + 2 m r²', nb(J, 2) + ' kg·m²'], ['Moment cinétique L = J ω (conservé)', nb(L, 2) + ' kg·m²/s'], ['Vitesse angulaire', nb(w, 2) + ' rad/s (' + nb(w * 60 / TAU, 0) + ' tr/min)'], ['Énergie cinétique', nb(Ec, 1) + ' J (bras tendus : ' + nb(Ecref, 1) + ' J)'], ['Travail des forces intérieures depuis r = 80 cm', moins(nb(Ec - Ecref, 1)) + ' J']]);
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
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt * (dessiner.vit || 1); if(mode === 'tabouret' && st && st.tab) st.ang += (dessiner.w || 1) * dt; dessiner(); } });
    lire();
  })();
})();
