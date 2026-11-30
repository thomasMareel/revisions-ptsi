/* ===== Principes de la dynamique, 1ʳᵉ année (mecpt, préfixe mp) =====
   Schéma interactif du cours (§9 : chute avec frottement, approche de la vitesse limite pour les deux
   modèles) et simulateur « Dynamique du point » : chute verticale avec frottement linéaire ou quadratique,
   tir dans l'air comparé au tir dans le vide, méthode d'Euler et influence du pas, pendule simple de
   grande amplitude (période, tension du fil). Notations du cours : α (frottement linéaire), β
   (quadratique), τ = m/α. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180, G0 = 9.81;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schéma du cours ================= */

  /* §6 — bloc sur un plan incliné : décomposition du poids, réaction normale, frottement solide éventuel */
  I.figure('mp-plan', {
    titre: 'Plan incliné : composantes du poids, réaction du support, et frottement solide éventuel',
    vue: [520, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'al', lib: 'Inclinaison α', min: 5, max: 60, pas: 1, val: 25, fmt: v => nb(v, 0) + '°' },
      { id: 'f', lib: 'Coefficient de frottement f (0 : sans frottement)', min: 0, max: 1, pas: 0.05, val: 0, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, al = P.al * RAD, ca = Math.cos(al), sa = Math.sin(al);
      const x0 = 24, y0 = f.H - 24, L = f.W - 60, xa = x0 + L, ya = y0 - L * Math.tan(al) > 70 ? y0 - L * Math.tan(al) : 70;
      const Lr = (y0 - ya) / Math.tan(al) > L ? L : (y0 - ya) / Math.tan(al), xs = x0 + Lr;
      el('polygon', { points: I.pts([[x0, y0], [xs, ya], [xs, y0]]), class: 'fl-muted-soft' });
      el('line', { x1: x0, y1: y0, x2: xs, y2: ya, class: 'sk-ink' }); el('line', { x1: x0, y1: y0, x2: xs + 10, y2: y0, class: 'sk-ink' });
      const r = 46; el('path', { d: `M ${x0 + r} ${y0} A ${r} ${r} 0 0 0 ${x0 + r * ca} ${y0 - r * sa}`, class: 'sk-ink', fill: 'none' });
      texte(f.svg, x0 + r + 6, y0 - 8, 'α', { class: 'lab-it' });
      // bloc au milieu de la pente (repère : u le long de la pente vers le haut, n normal au plan)
      const s = 0.55 * Math.hypot(xs - x0, y0 - ya), u = [ca, -sa], n = [-sa, -ca], c = 26;
      const bx = x0 + s * u[0], by = y0 + s * u[1], gx = bx + c * n[0], gy = by + c * n[1];
      const coin = (a, b) => [bx + a * u[0] + b * n[0], by + a * u[1] + b * n[1]];
      el('polygon', { points: I.pts([coin(-c, 0), coin(c, 0), coin(c, 2 * c), coin(-c, 2 * c)]), class: 'sk-ink fl-paper' });
      el('circle', { cx: gx, cy: gy, r: 2.4, class: 'fl-ink' });
      const k = 105, fl = (dx, dy, cls, tiret) => el('line', { x1: gx, y1: gy, x2: gx + dx, y2: gy + dy, class: cls, 'marker-end': 'url(#sk-arrow-' + cls.replace('sk-', '') + ')', style: tiret ? 'stroke-dasharray:5 3' : null });
      // poids (vertical) et ses composantes
      fl(0, k, 'sk-ink');
      const pt = [-k * sa * u[0], -k * sa * u[1]], pn = [-k * ca * n[0], -k * ca * n[1]];
      el('line', { x1: gx, y1: gy, x2: gx + pt[0], y2: gy + pt[1], class: 'sk-dash' }); el('line', { x1: gx, y1: gy, x2: gx + pn[0], y2: gy + pn[1], class: 'sk-dash' });
      el('line', { x1: gx + pt[0], y1: gy + pt[1], x2: gx, y2: gy + k, class: 'sk-dash' }); el('line', { x1: gx + pn[0], y1: gy + pn[1], x2: gx, y2: gy + k, class: 'sk-dash' });
      texte(f.svg, gx + 8, gy + k + 4, 'P', { class: 'lab-b' });
      // réaction normale et frottement : si tan α ≤ f, équilibre (T = mg sin α) ; sinon glissement (T = f N)
      const glisse = Math.tan(al) > P.f, Tn = glisse ? P.f * ca : sa;
      fl(k * ca * n[0], k * ca * n[1], 'sk-green'); texte(f.svg, gx + k * ca * n[0] + 6, gy + k * ca * n[1] - 4, 'N', { class: 'lab-b lab-green' });
      if(Tn > 0.005){ fl(k * Tn * u[0], k * Tn * u[1], 'sk-accent', true); texte(f.svg, gx + k * Tn * u[0] + 6, gy + k * Tn * u[1] - 6, 'T', { class: 'lab-b lab-accent' }); }
      const acc = glisse ? G0 * (sa - P.f * ca) : 0;
      texte(f.svg, 12, 22, glisse ? (N ? 'le bloc glisse vers le bas' : 'le bloc glisse : accélération g(sin α − f cos α) le long de la pente') : (N ? 'équilibre : tan α ≤ f' : 'le bloc reste immobile : tan α ≤ f, le frottement compense mg sin α'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'mg sin α = ' + nb(sa, 2) + ' mg ; mg cos α = ' + nb(ca, 2) + ' mg' + (glisse ? ' ; a = ' + nb(acc, 2) + ' m/s²' : ''), { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — v(t) d'un corps lâché sans vitesse : linéaire v_lim(1 − e^(−t/τ)), quadratique v_lim th(g t/v_lim) ; axes fixes */
  I.figure('mp-vlim', {
    titre: 'Chute avec frottement : la vitesse tend vers la vitesse limite, après quelques τ (vitesse limite divisée par g)',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'vl', lib: 'Vitesse limite (grêlon 10 m/s, parachutiste 55 m/s)', min: 5, max: 55, pas: 1, val: 20, fmt: v => nb(v, 0) + ' m/s' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, vl = P.vl, tm = 12, vm = 60, tau = vl / G0;
      const x0 = N ? 40 : 52, x1 = f.W - 16, y0 = f.H - 36, y1 = 64, X = s => x0 + (x1 - x0) * s / tm, Y = v => y0 - (y0 - y1) * v / vm;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 8, class: 'sk-axis' });
      for(let s = 0; s <= tm; s += 2) texte(f.svg, X(s), y0 + 16, nb(s, 0), { class: 'lab-muted', 'text-anchor': 'middle' });
      for(let v = 20; v <= vm; v += 20) texte(f.svg, x0 - 5, Y(v) + 4, nb(v, 0), { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, x1, y0 - 6, 't (s)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 10, 'v (m/s)', { class: 'lab-muted' });
      const c = (fn, cls, tiret, s1) => { const p = []; for(let i = 0; i <= 240; i++){ const s = (s1 || tm) * i / 240; p.push([X(s), Y(Math.min(vm, fn(s)))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': tiret ? 1.4 : 2.6, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(s => G0 * s, 'sk-axis', true, vm / G0);
      c(s => vl * (1 - Math.exp(-s / tau)), 'sk-accent2');
      c(s => vl * Math.tanh(G0 * s / vl), 'sk-accent');
      el('line', { x1: x0, y1: Y(vl), x2: x1, y2: Y(vl), class: 'sk-dash' });
      // temps pour atteindre 95 % de la vitesse limite : 3τ (linéaire), atanh(0,95) τ ≈ 1,83 τ (quadratique)
      [[3 * tau, 'sk-accent2', 'lab-accent2'], [Math.atanh(0.95) * tau, 'sk-accent', 'lab-accent']].forEach(([s, cl, lc]) => { if(s < tm){ el('line', { x1: X(s), y1: y0, x2: X(s), y2: Y(0.95 * vl), class: cl, 'stroke-width': 1, 'stroke-dasharray': '3 3' }); } });
      texte(f.svg, 12, 22, N ? 'linéaire (bleu), quadratique (rouge)' : 'frottement linéaire (bleu), quadratique (rouge) ; tirets : chute libre v = g t', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'τ = ' + nb(tau, 2) + ' s ; 95 % atteints après ' + nb(3 * tau, 1) + ' s (linéaire), ' + nb(Math.atanh(0.95) * tau, 1) + ' s (quadratique)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('mp-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'chute', t = 0;
    const P = {};
    const CTRL = { chute: ['m', 'vl', 'anim'], tir: ['v0', 'ang', 'vl', 'anim'], euler: ['h', 'vl'], pendule: ['th0', 'L', 'anim'] };
    const TOUS = ['m', 'vl', 'v0', 'ang', 'h', 'th0', 'L', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('m-val').textContent = nb(P.m, 2) + ' kg'; $('vl-val').textContent = nb(P.vl, 0) + ' m/s'; $('v0-val').textContent = nb(P.v0, 0) + ' m/s'; $('ang-val').textContent = nb(P.ang, 0) + '°';
      $('h-val').textContent = nb(P.h, 2) + ' τ'; $('th0-val').textContent = nb(P.th0, 0) + '°'; $('L-val').textContent = nb(P.L, 2) + ' m'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 300; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // trajectoire avec frottement quadratique (Runge-Kutta 4) : dv/dt = g − (g/v_lim²) |v| v
    function tirAir(v0, al, vl, dt){
      let x = 0, y = 0, vx = v0 * Math.cos(al), vy = v0 * Math.sin(al); const k = G0 / (vl * vl), pts = [[0, 0]];
      const F = (vx, vy) => { const v = Math.hypot(vx, vy); return [-k * v * vx, -G0 - k * v * vy]; };
      for(let i = 0; i < 20000; i++){
        const a1 = F(vx, vy), a2 = F(vx + dt / 2 * a1[0], vy + dt / 2 * a1[1]), a3 = F(vx + dt / 2 * a2[0], vy + dt / 2 * a2[1]), a4 = F(vx + dt * a3[0], vy + dt * a3[1]);
        const nvx = vx + dt / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]), nvy = vy + dt / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]);
        x += dt * (vx + nvx) / 2; y += dt * (vy + nvy) / 2; vx = nvx; vy = nvy; pts.push([x, y]);
        if(y < 0){ const p0 = pts[pts.length - 2], u = p0[1] / (p0[1] - y); pts[pts.length - 1] = [p0[0] + u * (x - p0[0]), 0]; break; }
      }
      return pts;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 50 : 64, gl = W - gx - 16;

      if(mode === 'chute'){
        // même vitesse limite pour les deux modèles : α = mg/v_lim, β = mg/v_lim²
        const vl = P.vl, m = P.m, tau = vl / G0, tm = 5 * tau, tc = Math.min(t, tm), al = m * G0 / vl, be = m * G0 / (vl * vl);
        const vL = s => vl * (1 - Math.exp(-s / tau)), vQ = s => vl * Math.tanh(G0 * s / vl);
        const zL = s => vl * (s - tau * (1 - Math.exp(-s / tau))), zQ = s => vl * vl / G0 * Math.log(Math.cosh(G0 * s / vl));
        // à gauche : les deux objets qui tombent ; à droite : v(t)
        const lc = compact ? W * 0.3 : W * 0.25, zmax = zL(tm) * 1.05, ky = (H - 70) / zmax;
        [[lc * 0.33, zL(tc), T.chap, 'linéaire'], [lc * 0.72, zQ(tc), C.accent, 'quadratique']].forEach(([x, z, c, lib]) => {
          ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, H - 30); ctx.stroke();
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 40 + z * ky, 8, 0, TAU); ctx.fill();
          ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(lib, x, 20);
        });
        const g = { x: lc + (compact ? 40 : 60), y: 30, l: W - lc - (compact ? 56 : 76), h: H - 70 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: vl * 1.15, nx: 5, ny: 3, fmtX: v => nb(v, 1) + ' s', fmtY: v => nb(v, 0), titreY: 'vitesse (m/s)', titreX: 't' });
        courbe(ctx, G, s => Math.min(vl * 1.15, G0 * s), 0, tm, C.muted, 1.2, true); courbe(ctx, G, vL, 0, tm, T.chap, 2.4); courbe(ctx, G, vQ, 0, tm, C.accent, 2.4); courbe(ctx, G, () => vl, 0, tm, C.green, 1, true);
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(tc), g.y); ctx.lineTo(G.X(tc), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, g.x + g.l - (compact ? 150 : 180), g.y + g.h - 60, [['frottement linéaire', T.chap], ['frottement quadratique', C.accent], ['chute libre', C.muted, true]]);
        badge('Vitesse limite : le frottement compense le poids');
        info([['Constante de temps τ = m/α', nb(tau, 2) + ' s'], ['Coefficient α (linéaire)', I.sci(al, 2) + ' kg/s'], ['Coefficient β (quadratique)', I.sci(be, 2) + ' kg/m'],
          ['Distance parcourue (linéaire, quadratique)', nb(zL(tc), 1) + ' m ; ' + nb(zQ(tc), 1) + ' m'], ['Vitesse à 95 % de la limite après', nb(3 * tau, 2) + ' s (linéaire) ; ' + nb(vl / G0 * Math.atanh(0.95), 2) + ' s (quadratique)']]);
        if(t > tm + 1.5) t = 0;
        dessiner.etat = { mode, tau };
      }

      if(mode === 'tir'){
        const v0 = P.v0, al = P.ang * RAD, vl = P.vl, air = tirAir(v0, al, vl, 0.002), Dv = v0 * v0 * Math.sin(2 * al) / G0, Hv = (v0 * Math.sin(al)) ** 2 / (2 * G0);
        const xm = Math.max(Dv, air[air.length - 1][0]) * 1.08, ym = Math.max(Hv, 1) * 1.15, k = Math.min((W - 50) / xm, (H - 70) / ym), ox = 30, oy = H - 34, X = x => ox + k * x, Y = y => oy - k * y;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, oy); ctx.lineTo(W - 10, oy); ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); const tv = 2 * v0 * Math.sin(al) / G0; for(let i = 0; i <= 200; i++){ const s = tv * i / 200, x = v0 * Math.cos(al) * s, y = v0 * Math.sin(al) * s - G0 * s * s / 2; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); air.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
        const n = air.length, j = Math.min(n - 1, Math.floor((t * 500) % (n + 300))); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X(air[j][0]), Y(air[j][1]), 5, 0, TAU); ctx.fill();
        const Da = air[n - 1][0], Ha = Math.max(...air.map(p => p[1]));
        legende(ctx, C, 16, 20, [['dans l\'air (frottement quadratique)', T.chap], ['dans le vide (parabole)', C.muted, true]]);
        badge('Le frottement raccourcit le tir et rend la trajectoire dissymétrique');
        info([['Portée dans le vide v₀² sin 2α / g', nb(Dv, 1) + ' m'], ['Portée dans l\'air', nb(Da, 1) + ' m (' + nb(100 * Da / Dv, 0) + ' %)'], ['Hauteur maximale (vide ; air)', nb(Hv, 1) + ' ; ' + nb(Ha, 1) + ' m'],
          ['Rapport v₀ / vitesse limite', nb(v0 / vl, 2)], ['Angle de portée maximale dans l\'air', 'inférieur à 45°']]);
        dessiner.etat = { mode, Da, Dv };
      }

      if(mode === 'euler'){
        // chute avec frottement linéaire : v_{k+1} = v_k + h (g − v_k/τ), comparée à la solution exacte
        const vl = P.vl, tau = vl / G0, h = P.h * tau, tm = 5 * tau, n = Math.ceil(tm / h), ts = [0], vs = [0];
        for(let k = 0; k < n; k++){ vs.push(vs[k] + h * (G0 - vs[k] / tau)); ts.push((k + 1) * h); }
        const ex = s => vl * (1 - Math.exp(-s / tau)), err = Math.max(...vs.map((v, k) => Math.abs(v - ex(ts[k]))));
        const g = { x: gx, y: 30, l: gl, h: H - 70 }, vmax = Math.max(vl * 1.2, ...vs.map(Math.abs)) ;
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: Math.min(0, ...vs) * 1.1, ymax: vmax, nx: 5, ny: 3, fmtX: v => nb(v / tau, 0) + ' τ', fmtY: v => moins(nb(v, 0)), titreY: 'vitesse (m/s)', titreX: 't' });
        courbe(ctx, G, ex, 0, tm, T.chap, 2.4);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.beginPath(); vs.forEach((v, k) => { const x = G.X(Math.min(tm, ts[k])), y = G.Y(v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        vs.forEach((v, k) => { if(ts[k] <= tm){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(ts[k]), G.Y(v), 3.5, 0, TAU); ctx.fill(); } });
        legende(ctx, C, gx + gl - (compact ? 150 : 180), g.y + g.h - 44, [['solution exacte', T.chap], ['méthode d\'Euler', C.accent]]);
        const instable = P.h > 2, osc = P.h > 1;
        badge(instable ? 'h > 2τ : la méthode d\'Euler diverge' : (osc ? 'τ < h < 2τ : oscillations numériques' : 'Petit pas : Euler suit la solution exacte'), osc ? 'critique' : '');
        info([['Pas h', nb(h, 3) + ' s (' + nb(P.h, 2) + ' τ)'], ['Nombre de pas', String(n)], ['Écart maximal à la solution exacte', nb(err, 2) + ' m/s'], ['Erreur relative', nb(100 * err / vl, 1) + ' %'], ['Condition de stabilité', 'h < 2τ']]);
        dessiner.etat = { mode, err };
      }

      if(mode === 'pendule'){
        // θ̈ + (g/ℓ) sin θ = 0 (Runge-Kutta 4) ; tension T = m g cos θ + m ℓ θ̇² (pour m = 1 kg)
        const L = P.L, th0 = P.th0 * RAD, w0 = Math.sqrt(G0 / L), T0 = TAU / w0;
        const sim = tmax => { let th = th0, om = 0; const h = T0 / 400, out = [[0, th, om]]; const a = x => -w0 * w0 * Math.sin(x);
          for(let s = 0; s < tmax; s += h){ const k1 = [om, a(th)], k2 = [om + h / 2 * k1[1], a(th + h / 2 * k1[0])], k3 = [om + h / 2 * k2[1], a(th + h / 2 * k2[0])], k4 = [om + h * k3[1], a(th + h * k3[0])];
            th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); out.push([s + h, th, om]); } return out; };
        const tr = sim(3 * T0);
        // période mesurée (deux passages successifs par θ = 0 en montant)
        let pas = []; for(let i = 1; i < tr.length; i++) if(tr[i - 1][1] < 0 && tr[i][1] >= 0) pas.push(tr[i][0]);
        const Tm = pas.length > 1 ? pas[1] - pas[0] : NaN;
        const i0 = Math.floor((t % (3 * T0)) / (3 * T0) * (tr.length - 1)), [, th, om] = tr[i0], Ten = G0 * Math.cos(th) + L * om * om;
        const lc = compact ? W : W * 0.42, cx = lc / 2, cy = 50, k = Math.min(lc * 0.42, (H * (compact ? 0.42 : 0.75))) / 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 30, cy); ctx.lineTo(cx + 30, cy); ctx.stroke();
        const bx = cx + k * Math.sin(th), by = cy + k * Math.cos(th);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(bx, by, 10, 0, TAU); ctx.fill();
        I.fleche(ctx, bx, by, bx + (cx - bx) * Math.min(0.9, 0.04 * Ten), by + (cy - by) * Math.min(0.9, 0.04 * Ten), C.accent, 2.4, 9);
        const g = compact ? { x: gx, y: H * 0.5 + 20, l: gl, h: H * 0.5 - 60 } : { x: lc + 50, y: 30, l: W - lc - 66, h: H - 70 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 3 * T0, ymin: -Math.max(th0, 0.1) * 1.15 / RAD, ymax: Math.max(th0, 0.1) * 1.15 / RAD, nx: 3, ny: 2, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 0)) + '°', titreY: 'angle θ(t)', titreX: 't' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); tr.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1] / RAD)) : ctx.moveTo(G.X(p[0]), G.Y(p[1] / RAD))); ctx.stroke();
        courbe(ctx, G, s => th0 / RAD * Math.cos(w0 * s), 0, 3 * T0, C.muted, 1.2, true);
        legende(ctx, C, g.x + 8, g.y + g.h - 30, [['pendule simple', T.chap], ['approximation linéaire (petits angles)', C.muted, true]]);
        badge(P.th0 <= 15 ? 'Petites oscillations : période presque indépendante de l\'amplitude' : 'Grande amplitude : la période augmente (non-linéarité)');
        info([['Période des petites oscillations 2π√(ℓ/g)', nb(T0, 3) + ' s'], ['Période mesurée', nb(Tm, 3) + ' s (+' + nb(100 * (Tm / T0 - 1), 1) + ' %)'], ['Tension du fil maintenant (m = 1 kg)', nb(Ten, 2) + ' N'],
          ['Tension au point bas mg(3 − 2 cos θ₀)', nb(G0 * (3 - 2 * Math.cos(th0)), 2) + ' N'], ['Vitesse au point bas √(2gℓ(1 − cos θ₀))', nb(Math.sqrt(2 * G0 * L * (1 - Math.cos(th0))), 2) + ' m/s']]);
        dessiner.etat = { mode, Tm, T0 };
      }
    }
    window.drawMp = dessiner;

    document.querySelectorAll('#mp-simu [data-mp-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mpMode; t = 0;
      document.querySelectorAll('#mp-simu [data-mp-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#mp-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode !== 'euler' && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
