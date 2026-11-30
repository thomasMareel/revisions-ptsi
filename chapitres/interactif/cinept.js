/* ===== Cinématique du point, 1ʳᵉ année (cinept, préfixe cpt) =====
   Schémas interactifs du cours (§3 base polaire mobile et composantes de la vitesse ; §8 repère de Frenet
   et cercle osculateur) et simulateur « Cinématique du point » (animé) : mouvement en coordonnées
   polaires (spirale, cercle accéléré), accélération constante (tir), repère de Frenet sur une ellipse,
   point d'une roue qui roule (cycloïde). Vecteurs calculés exactement. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');
  // texte SVG « base + indice » (indice en tspan abaissé, 12 px)
  function indice(f, x, y, base, ind, cls){
    const t = f.el('text', { x, y, class: cls, 'text-anchor': 'middle' }); t.textContent = base;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); s.setAttribute('dy', '4'); s.setAttribute('font-size', '12px'); s.textContent = ind; t.appendChild(s);
  }
  function vec(f, x1, y1, x2, y2, cls, w){
    f.el('line', { x1, y1, x2, y2, class: 'sk-' + cls, 'stroke-width': w || 2.4 });
    const a = Math.atan2(y2 - y1, x2 - x1), L = 9;
    if(Math.hypot(x2 - x1, y2 - y1) > 4) f.el('polygon', { points: I.pts([[x2, y2], [x2 - L * Math.cos(a - 0.4), y2 - L * Math.sin(a - 0.4)], [x2 - L * Math.cos(a + 0.4), y2 - L * Math.sin(a + 0.4)]]), class: 'fl-' + cls });
  }

  /* ================= Schémas du cours ================= */

  /* §3 — point M de coordonnées polaires (r, θ) : base (e_r, e_θ) attachée à M, v = ṙ e_r + r θ̇ e_θ */
  I.figure('cpt-polaire', {
    titre: 'Base polaire mobile : les vecteurs de base tournent avec le point, et la vitesse s\'y décompose',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'th', lib: 'Angle θ', min: 0, max: 360, pas: 1, val: 50, fmt: v => nb(v, 0) + '°' },
      { id: 'rp', lib: 'Vitesse radiale ṙ (rapportée à rθ̇)', min: -1.5, max: 1.5, pas: 0.05, val: 0.6, fmt: v => moins(nb(v, 2)) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = P.th * RAD, ox = N ? 150 : 200, oy = N ? 190 : 170, r = N ? 95 : 110;
      el('line', { x1: ox - r - 30, y1: oy, x2: ox + r + 40, y2: oy, class: 'sk-axis' }); el('line', { x1: ox, y1: oy + r + 20, x2: ox, y2: oy - r - 30, class: 'sk-axis' });
      texte(f.svg, ox + r + 40, oy + 16, 'x', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, ox + 8, oy - r - 24, 'y', { class: 'lab-it' });
      const mx = ox + r * Math.cos(th), my = oy - r * Math.sin(th);
      el('line', { x1: ox, y1: oy, x2: mx, y2: my, class: 'sk-ink', 'stroke-width': 1.4 });
      const arc = []; for(let i = 0; i <= 30; i++){ const a = th * i / 30; arc.push([ox + 28 * Math.cos(a), oy - 28 * Math.sin(a)]); }
      el('polyline', { points: I.pts(arc), class: 'sk-axis', fill: 'none' }); texte(f.svg, ox + 34 * Math.cos(th / 2) + 4, oy - 34 * Math.sin(th / 2), 'θ', { class: 'lab-it' });
      el('circle', { cx: mx, cy: my, r: 5, class: 'fl-ink' }); texte(f.svg, mx + 8, my + 16, 'M', { class: 'lab-it lab-b' });
      const L = 48, er = [Math.cos(th), -Math.sin(th)], et = [-Math.sin(th), -Math.cos(th)];
      vec(f, mx, my, mx + L * er[0], my + L * er[1], 'accent', 2.2); indice(f, mx + (L + 12) * er[0], my + (L + 12) * er[1] + 4, 'e', 'r', 'lab-accent lab-b');
      vec(f, mx, my, mx + L * et[0], my + L * et[1], 'green', 2.2); indice(f, mx + (L + 14) * et[0], my + (L + 14) * et[1] + 4, 'e', 'θ', 'lab-green lab-b');
      // vitesse : composantes ṙ e_r et r θ̇ e_θ (rθ̇ = 1 en unité de dessin)
      const V = 62, vx = P.rp * er[0] + et[0], vy = P.rp * er[1] + et[1];
      vec(f, mx, my, mx + V * vx, my + V * vy, 'chap', 3); texte(f.svg, mx + V * vx + 8, my + V * vy, 'v', { class: 'lab-chap lab-b' });
      el('line', { x1: mx + V * P.rp * er[0], y1: my + V * P.rp * er[1], x2: mx + V * vx, y2: my + V * vy, class: 'sk-dash' });
      el('line', { x1: mx + V * et[0], y1: my + V * et[1], x2: mx + V * vx, y2: my + V * vy, class: 'sk-dash' });
      texte(f.svg, 12, 22, 'v = ṙ (radial) + r θ̇ (orthoradial)', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.rp > 0.02 ? 'ṙ > 0 : M s\'éloigne de O en tournant' : (P.rp < -0.02 ? 'ṙ < 0 : M se rapproche de O' : 'ṙ = 0 : mouvement circulaire'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — repère de Frenet sur une ellipse : T, N, cercle osculateur de rayon ρ, a = (dv/dt) T + (v²/ρ) N */
  I.figure('cpt-frenet', {
    titre: 'Repère de Frenet et cercle osculateur le long d\'une trajectoire elliptique',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 's', lib: 'Position du point sur la trajectoire', min: 0, max: 360, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, A = N ? 130 : 200, B = N ? 75 : 95, ox = f.W / 2, oy = N ? 190 : 170, u = P.s * RAD;
      const pts = []; for(let i = 0; i <= 120; i++){ const a = TAU * i / 120; pts.push([ox + A * Math.cos(a), oy - B * Math.sin(a)]); }
      el('polyline', { points: I.pts(pts), class: 'sk-axis', fill: 'none', 'stroke-width': 1.6 });
      const mx = ox + A * Math.cos(u), my = oy - B * Math.sin(u);
      const dx = -A * Math.sin(u), dy = B * Math.cos(u), sp = Math.hypot(dx, dy), T = [dx / sp, -dy / sp];
      const Nn = [-T[1], T[0]], cx = ox - mx, cy = oy - my, Nv = (Nn[0] * cx + Nn[1] * cy) > 0 ? Nn : [-Nn[0], -Nn[1]];      // N vers la concavité
      const rho = Math.pow(A * A * Math.sin(u) ** 2 + B * B * Math.cos(u) ** 2, 1.5) / (A * B);
      el('circle', { cx: mx + rho * Nv[0], cy: my + rho * Nv[1], r: rho, class: 'sk-green', fill: 'none', 'stroke-dasharray': '5 4', 'stroke-width': 1.4 });
      el('circle', { cx: mx, cy: my, r: 5, class: 'fl-ink' });
      vec(f, mx, my, mx + 55 * T[0], my + 55 * T[1], 'accent', 2.4); texte(f.svg, mx + 66 * T[0], my + 66 * T[1] + 4, 'T', { class: 'lab-accent lab-b', 'text-anchor': 'middle' });
      vec(f, mx, my, mx + 55 * Nv[0], my + 55 * Nv[1], 'chap', 2.4); texte(f.svg, mx + 66 * Nv[0], my + 66 * Nv[1] + 4, 'N', { class: 'lab-chap lab-b', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, 'rayon de courbure ρ = ' + nb(rho / B, 2) + ' b (petit demi-axe b)', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'cercle osculateur en tirets' : 'cercle osculateur en tirets ; à vitesse constante, a = (v²/ρ) N', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cpt-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'polaire', t = 0;
    const P = {};
    const CTRL = { polaire: ['vr', 'om', 'al', 'anim'], tir: ['v0', 'ang', 'anim'], frenet: ['ecc', 'anim'], roue: ['anim'] };
    const TOUS = ['vr', 'om', 'al', 'v0', 'ang', 'ecc', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('vr-val').textContent = moins(nb(P.vr, 2)) + ' m/s'; $('om-val').textContent = nb(P.om, 2) + ' rad/s'; $('al-val').textContent = moins(nb(P.al, 2)) + ' rad/s²';
      $('v0-val').textContent = nb(P.v0, 1) + ' m/s'; $('ang-val').textContent = nb(P.ang, 0) + '°'; $('ecc-val').textContent = nb(P.ecc, 2); $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // libellé d'un vecteur ; « e_r » : grandeur avec indice (__grandeur)
    const lib = (ctx, C, x, y, s, c) => { ctx.fillStyle = c || C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if(s.indexOf('_') >= 0 && typeof __grandeur === 'function') __grandeur(ctx, s, x, y, 17); else { ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.fillText(s, x, y); } };
    const note = (ctx, C, s) => { ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(s, 10, 8); };
    function fl(ctx, x, y, dx, dy, c, s, C, w){ if(Math.hypot(dx, dy) < 2) return; I.fleche(ctx, x, y, x + dx, y + dy, c, w || 2.4, 9); if(s){ const n = Math.hypot(dx, dy); lib(ctx, C, x + dx + 12 * dx / n, y + dy + 12 * dy / n, s, c); } }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;

      if(mode === 'polaire'){
        // r = r₀ + ṙ t (ṙ constant), θ = ω t + α t²/2 ; sur 8 s, puis on recommence
        const r0 = 1, tm = 8, tc = t % tm, vr = P.vr, om = P.om, al = P.al;
        const r = s => Math.max(0.05, r0 + vr * s), th = s => om * s + al * s * s / 2, thp = s => om + al * s;
        let rmax = 0; for(let i = 0; i <= 200; i++) rmax = Math.max(rmax, r(tm * i / 200));
        const k = Math.min(W, H - 30) / (2.3 * rmax), ox = W / 2, oy = 20 + (H - 20) / 2, X = (rr, a) => ox + k * rr * Math.cos(a), Y = (rr, a) => oy - k * rr * Math.sin(a);
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox - k * rmax * 1.1, oy); ctx.lineTo(ox + k * rmax * 1.1, oy); ctx.moveTo(ox, oy - k * rmax * 1.1); ctx.lineTo(ox, oy + k * rmax * 1.1); ctx.stroke();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const s = tm * i / 400; i ? ctx.lineTo(X(r(s), th(s)), Y(r(s), th(s))) : ctx.moveTo(X(r(s), th(s)), Y(r(s), th(s))); } ctx.stroke();
        const R = r(tc), A = th(tc), w = thp(tc), mx = X(R, A), my = Y(R, A), er = [Math.cos(A), -Math.sin(A)], et = [-Math.sin(A), -Math.cos(A)];
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(mx, my, 5, 0, TAU); ctx.fill();
        // vitesse et accélération (échelles fixes en pixels par m/s et par m/s²)
        const sv = 28, sa = 14, vR = vr, vT = R * w, aR = -R * w * w, aT = R * al + 2 * vr * w;
        fl(ctx, mx, my, sv * (vR * er[0] + vT * et[0]), sv * (vR * er[1] + vT * et[1]), C.accent2, 'v', C);
        fl(ctx, mx, my, sa * (aR * er[0] + aT * et[0]), sa * (aR * er[1] + aT * et[1]), C.accent, 'a', C);
        fl(ctx, mx, my, 30 * er[0], 30 * er[1], C.muted, 'e_r', C, 1.4); fl(ctx, mx, my, 30 * et[0], 30 * et[1], C.muted, 'e_θ', C, 1.4);
        note(ctx, C, 'v (bleu), a (rouge), base polaire (gris) ; r = r₀ + ṙ t, θ = ω t + α t²/2');
        badge(Math.abs(vr) < 1e-3 && Math.abs(al) < 1e-3 ? 'Mouvement circulaire uniforme : a centripète' : 'Accélération : radiale r̈ − r θ̇², orthoradiale r θ̈ + 2 ṙ θ̇');
        info([['Position r et θ', nb(R, 2) + ' m ; ' + nb((A / RAD) % 360, 0) + '°'], ['Vitesse radiale ṙ et orthoradiale r θ̇', moins(nb(vR, 2)) + ' ; ' + moins(nb(vT, 2)) + ' m/s'],
          ['Accélération radiale r̈ − r θ̇²', moins(nb(aR, 2)) + ' m/s²'], ['Accélération orthoradiale r θ̈ + 2 ṙ θ̇', moins(nb(aT, 2)) + ' m/s²'], ['Norme de la vitesse', nb(Math.hypot(vR, vT), 2) + ' m/s']]);
        dessiner.etat = { mode, aR, aT };
      }

      if(mode === 'tir'){
        const g = 9.81, v0 = P.v0, al = P.ang * RAD, D = v0 * v0 * Math.sin(2 * al) / g, hmax = (v0 * Math.sin(al)) ** 2 / (2 * g), tv = 2 * v0 * Math.sin(al) / g;
        const Dm = v0 * v0 / g * 1.05, k = Math.min((W - 60) / Dm, (H - 80) / (Dm / 2 + 0.1)), ox = 30, oy = H - 40, X = x => ox + k * x, Y = y => oy - k * y;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, oy); ctx.lineTo(W - 10, oy); ctx.stroke();
        // tirs de même v₀ à 15°, 30°, 45°, 60°, 75° en tirets
        [15, 30, 45, 60, 75].forEach(d => { const a = d * RAD, tf = 2 * v0 * Math.sin(a) / g; ctx.strokeStyle = C.muted; ctx.globalAlpha = 0.5; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); for(let i = 0; i <= 60; i++){ const s = tf * i / 60, x = v0 * Math.cos(a) * s, y = v0 * Math.sin(a) * s - g * s * s / 2; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const s = tv * i / 200, x = v0 * Math.cos(al) * s, y = v0 * Math.sin(al) * s - g * s * s / 2; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke();
        const s = (t % (tv + 1)) > tv ? tv : t % (tv + 1), x = v0 * Math.cos(al) * s, y = v0 * Math.sin(al) * s - g * s * s / 2, vx = v0 * Math.cos(al), vy = v0 * Math.sin(al) - g * s;
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, TAU); ctx.fill();
        fl(ctx, X(x), Y(y), 4 * vx, -4 * vy, C.accent2, 'v', C); fl(ctx, X(x), Y(y), 0, 4 * g, C.accent, 'g', C);
        note(ctx, C, 'tirets : même vitesse initiale, angles 15° à 75° (45° donne la portée maximale)');
        badge(Math.abs(P.ang - 45) < 0.5 ? 'α = 45° : portée maximale v₀²/g' : 'Trajectoire parabolique : a = g constant');
        info([['Portée D = v₀² sin 2α / g', nb(D, 2) + ' m'], ['Flèche (hauteur maximale)', nb(hmax, 2) + ' m'], ['Durée du vol', nb(tv, 2) + ' s'], ['Vitesse maintenant', nb(Math.hypot(vx, vy), 2) + ' m/s'], ['Angle donnant la même portée', nb(90 - P.ang, 0) + '°']]);
        dessiner.etat = { mode, D };
      }

      if(mode === 'frenet'){
        // ellipse parcourue à vitesse angulaire constante (point d'une planète fictive) : T, N, ρ, a_T, a_N
        const e = P.ecc, A = 1, B = A * Math.sqrt(1 - e * e), w = 0.8, u = w * t;
        const k = Math.min((W - 60) / (2.4 * A), (H - 60) / (2.4 * B)), ox = W / 2, oy = 20 + (H - 20) / 2, X = x => ox + k * x, Y = y => oy - k * y;
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const a = TAU * i / 200; i ? ctx.lineTo(X(A * Math.cos(a)), Y(B * Math.sin(a))) : ctx.moveTo(X(A * Math.cos(a)), Y(B * Math.sin(a))); } ctx.stroke();
        const x = A * Math.cos(u), y = B * Math.sin(u), vx = -A * w * Math.sin(u), vy = B * w * Math.cos(u), ax = -A * w * w * Math.cos(u), ay = -B * w * w * Math.sin(u);
        const v = Math.hypot(vx, vy), Tx = vx / v, Ty = vy / v, at = ax * Tx + ay * Ty, an = Math.hypot(ax - at * Tx, ay - at * Ty), rho = v * v / an;
        const Nx = (ax - at * Tx) / an, Ny = (ay - at * Ty) / an;
        ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(X(x + rho * Nx), Y(y + rho * Ny), rho * k, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(x), Y(y), 5, 0, TAU); ctx.fill();
        fl(ctx, X(x), Y(y), 50 * Tx, -50 * Ty, C.accent2, 'T', C); fl(ctx, X(x), Y(y), 50 * Nx, -50 * Ny, C.green, 'N', C);
        fl(ctx, X(x), Y(y), 60 * ax, -60 * ay, C.accent, 'a', C);
        note(ctx, C, 'T et N (repère de Frenet), a (rouge), cercle osculateur (tirets) ; x = a cos ωt, y = b sin ωt');
        badge('a = (dv/dt) T + (v²/ρ) N : la composante normale courbe la trajectoire');
        info([['Rayon de courbure ρ', nb(rho, 3) + ' m'], ['Vitesse v', nb(v, 3) + ' m/s'], ['Accélération tangentielle dv/dt', moins(nb(at, 3)) + ' m/s²'], ['Accélération normale v²/ρ', nb(an, 3) + ' m/s²'], ['Excentricité de l\'ellipse', nb(e, 2)]]);
        dessiner.etat = { mode, rho };
      }

      if(mode === 'roue'){
        // roue de rayon R roulant sans glisser à la vitesse V : point P de la jante, v_P = 2V|sin(ωt/2)|
        const R = 1, V = 1, w = V / R, s = t % (2.5 * TAU), xc = V * s, k = Math.min((W - 40) / (2.6 * TAU), (H - 80) / 2.6), ox = 20, oy = H - 50, X = x => ox + k * (x % (2.5 * TAU)), Y = y => oy - k * y;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, oy); ctx.lineTo(W - 10, oy); ctx.stroke();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const ss = 2.5 * TAU * i / 400, px = V * ss - R * Math.sin(w * ss), py = R - R * Math.cos(w * ss); i ? ctx.lineTo(ox + k * px, Y(py)) : ctx.moveTo(ox + k * px, Y(py)); } ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(ox + k * xc, Y(R), k * R, 0, TAU); ctx.stroke();
        const px = xc - R * Math.sin(w * s), py = R - R * Math.cos(w * s), vx = V - R * w * Math.cos(w * s), vy = R * w * Math.sin(w * s);
        ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(ox + k * xc, Y(R)); ctx.lineTo(ox + k * px, Y(py)); ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(ox + k * px, Y(py), 5, 0, TAU); ctx.fill();
        fl(ctx, ox + k * px, Y(py), 30 * vx, -30 * vy, C.accent2, 'v', C);
        note(ctx, C, 'roue qui roule sans glisser : le point de la jante décrit une cycloïde');
        const vp = Math.hypot(vx, vy);
        badge(vp < 0.05 ? 'Point de contact : vitesse nulle (roulement sans glissement)' : 'Vitesse du point : 2V |sin(ωt/2)|, nulle au contact, 2V au sommet');
        info([['Vitesse du point de la jante', nb(vp, 2) + ' × V'], ['Vitesse du centre', '1 × V'], ['Hauteur du point', nb(py, 2) + ' × R'], ['Vitesse maximale (sommet de la roue)', '2 × V'], ['Longueur d\'une arche de cycloïde', '8 R']]);
        dessiner.etat = { mode, vp };
      }
    }
    window.drawCpt = dessiner;

    document.querySelectorAll('#cpt-simu [data-cpt-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.cptMode; t = 0;
      document.querySelectorAll('#cpt-simu [data-cpt-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#cpt-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
