/* ===== Principes de la dynamique, 1ʳᵉ année (mecpt, préfixe mp) =====
   Schémas interactifs du cours (§6 : plan incliné ; §9 : chute avec frottement, approche de la vitesse
   limite pour les deux modèles) et simulateur « Dynamique du point » : chute verticale avec frottement
   linéaire ou quadratique, depuis une vitesse initiale quelconque (vitesse limite = équilibre stable, §12),
   tir dans l'air comparé au tir dans le vide (angle optimal calculé), méthode d'Euler et influence du pas,
   pendule simple de grande amplitude (période, tension du fil, tige rigide au-delà de 90°), vitesse limite
   de filtres à café empilés (test du modèle, §13). Notations du cours : α (frottement linéaire), β
   (quadratique), τ = v_lim/g. Socle : chapitres/interactif/commun.js. */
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
    const P = {}, cache = {};
    const CTRL = { chute: ['u0', 'vl', 'anim'], tir: ['v0', 'ang', 'vl', 'anim'], euler: ['h', 'vl'], pendule: ['th0', 'L', 'anim'], filtres: ['n', 'anim'] };
    const TOUS = ['u0', 'vl', 'v0', 'ang', 'h', 'th0', 'L', 'n', 'anim'];
    const POLICE = '12px "Source Sans 3", system-ui, sans-serif', MONO = '12px "JetBrains Mono", ui-monospace, monospace';
    // nombre signé à la française, sans « −0 »
    const sg = (x, d) => moins(nb(Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x, d));
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('u0-val').textContent = sg(P.u0, 1) + ' (' + sg(Math.round(P.u0 * P.vl), 0) + ' m/s)';
      $('vl-val').textContent = nb(P.vl, 0) + ' m/s'; $('v0-val').textContent = nb(P.v0, 0) + ' m/s'; $('ang-val').textContent = nb(P.ang, 0) + '°';
      $('h-val').textContent = nb(P.h, 2) + ' τ'; $('th0-val').textContent = nb(P.th0, 0) + '°'; $('L-val').textContent = nb(P.L, 2) + ' m';
      $('n-val').textContent = String(P.n); $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 300; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function trace(ctx, G, xs, ys, c, l){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.beginPath(); xs.forEach((x, i) => i ? ctx.lineTo(G.X(x), G.Y(ys[i])) : ctx.moveTo(G.X(x), G.Y(ys[i]))); ctx.stroke(); }
    function legende(ctx, C, x, y, items){
      ctx.font = POLICE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // graduations rondes : pas de 1, 2 ou 5 × 10^k, environ nMax intervalles
    function bornes(a, b, nMax){
      const brut = (b - a) / nMax, e = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / e;
      const pas = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * e;
      const min = Math.floor(a / pas + 1e-9) * pas, max = Math.ceil(b / pas - 1e-9) * pas;
      return { min, max, n: Math.max(1, Math.round((max - min) / pas)), dec: Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)) };
    }
    // v' = f(v) et z' = v (axe descendant), Runge-Kutta 4 sur [0, tm] : instants, vitesses, positions
    function integrer(f, v0, tm, n){
      const h = tm / n, ts = [0], vs = [v0], zs = [0]; let v = v0, z = 0;
      for(let i = 0; i < n; i++){
        const k1 = f(v), k2 = f(v + h / 2 * k1), k3 = f(v + h / 2 * k2), k4 = f(v + h * k3);
        z += h / 6 * (v + 2 * (v + h / 2 * k1) + 2 * (v + h / 2 * k2) + (v + h * k3)); v += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
        ts.push((i + 1) * h); vs.push(v); zs.push(z);
      }
      return { ts, vs, zs, h };
    }
    const interp = (R, s, tab) => { const x = Math.min(s / R.h, tab.length - 1), i = Math.floor(x), u = x - i; return i >= tab.length - 1 ? tab[tab.length - 1] : tab[i] * (1 - u) + tab[i + 1] * u; };
    // instant à partir duquel la vitesse reste à moins de 5 % de la vitesse limite
    const t5 = (R, vl) => { for(let i = R.vs.length - 1; i >= 0; i--) if(Math.abs(R.vs[i] - vl) > 0.05 * vl) return R.ts[Math.min(i + 1, R.ts.length - 1)]; return 0; };
    // tir avec frottement quadratique (Runge-Kutta 4) : dv/dt = g − (g/v_lim²) |v| v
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
    // angle de portée maximale dans l'air : balayage degré par degré, puis sommet de la parabole par trois points
    function angleOpt(v0, vl){
      const D = {}; let best = 1;
      for(let a = 1; a <= 89; a++){ const p = tirAir(v0, a * RAD, vl, 0.004); D[a] = p[p.length - 1][0]; if(D[a] > D[best]) best = a; }
      if(best <= 1 || best >= 89) return best;
      const den = D[best - 1] - 2 * D[best] + D[best + 1];
      return den < 0 ? best + 0.5 * (D[best - 1] - D[best + 1]) / den : best;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 50 : 64, gl = W - gx - 16;

      if(mode === 'chute'){
        // même vitesse limite pour les deux modèles (axe descendant) : v' = g(1 − v/v_lim) ou g(1 − v|v|/v_lim²)
        const vl = P.vl, tau = vl / G0, tm = 5 * tau, v0 = P.u0 * vl, cle = P.u0 + '|' + vl;
        if(cache.chute !== cle){ cache.chute = cle; cache.L = integrer(v => G0 * (1 - v / vl), v0, tm, 600); cache.Q = integrer(v => G0 * (1 - v * Math.abs(v) / (vl * vl)), v0, tm, 600); }
        const RL = cache.L, RQ = cache.Q, tc = Math.min(t * tm / 6, tm);
        const vLc = interp(RL, tc, RL.vs), vQc = interp(RQ, tc, RQ.vs), zLc = interp(RL, tc, RL.zs), zQc = interp(RQ, tc, RQ.zs);
        // à gauche : les deux objets qui tombent (position de départ en tirets s'ils montent d'abord)
        const zs = RL.zs.concat(RQ.zs), zmin = Math.min(0, ...zs), zmax = Math.max(...zs), lc = compact ? W * 0.3 : W * 0.25, haut = compact ? 48 : 40;
        const ky = (H - 30 - haut) / Math.max(zmax - zmin, 1e-6);
        if(zmin < 0){ ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(6, haut - zmin * ky); ctx.lineTo(lc - 4, haut - zmin * ky); ctx.stroke(); ctx.setLineDash([]); }
        [[lc * 0.3, zLc, T.chap, 'linéaire', 0], [lc * 0.72, zQc, C.accent, 'quadratique', 1]].forEach(([x, z, c, lib, k]) => {
          ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, haut); ctx.lineTo(x, H - 30); ctx.stroke();
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, haut + (z - zmin) * ky, 8, 0, TAU); ctx.fill();
          ctx.font = POLICE; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(lib, x, compact ? 4 + 16 * k : 14);
        });
        const vs = RL.vs.concat(RQ.vs), B = bornes(Math.min(0, ...vs), Math.max(1.15 * vl, ...vs), compact ? 4 : 5);
        const g = { x: lc + (compact ? 40 : 60), y: 30, l: W - lc - (compact ? 52 : 76), h: H - 70 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: B.min, ymax: B.max, nx: 5, ny: B.n, fmtX: v => v < 1e-9 ? '0' : nb(v / tau, 0) + ' τ', fmtY: v => sg(v, B.dec), titreY: 'vitesse (m/s)', titreX: 't' });
        courbe(ctx, G, s => v0 + G0 * s, 0, Math.min(tm, (B.max - v0) / G0), C.muted, 1.2, true);
        courbe(ctx, G, () => vl, 0, tm, C.green, 1.2, true, 2);
        trace(ctx, G, RL.ts, RL.vs, T.chap, 2.4); trace(ctx, G, RQ.ts, RQ.vs, C.accent, 2.4);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(tc), g.y); ctx.lineTo(G.X(tc), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, g.x + g.l - (compact ? 150 : 180), g.y + g.h - 64, [['frottement linéaire', T.chap], ['frottement quadratique', C.accent], ['chute libre', C.muted, true], ['vitesse limite', C.green, true]]);
        if(Math.abs(P.u0 - 1) < 1e-9) badge('Lancé à la vitesse limite : équilibre, la vitesse reste constante');
        else if(P.u0 > 1) badge('Plus rapide que la vitesse limite : le frottement l\'emporte, la vitesse décroît');
        else if(P.u0 < 0) badge('Lancé vers le haut : il monte, s\'arrête, puis retombe vers la vitesse limite');
        else badge('Vitesse limite : équilibre stable, approché sans être dépassé');
        info([['Temps caractéristique τ (vitesse limite / g)', nb(tau, 2) + ' s'], ['Vitesse maintenant (linéaire ; quadratique)', sg(vLc, 1) + ' ; ' + sg(vQc, 1) + ' m/s'],
          ['Déplacement vers le bas (linéaire ; quadratique)', sg(zLc, 1) + ' ; ' + sg(zQc, 1) + ' m'], ['À 5 % de la vitesse limite après (lin. ; quadr.)', nb(t5(RL, vl), 2) + ' s ; ' + nb(t5(RQ, vl), 2) + ' s'],
          ['Traînée / poids maintenant (quadratique)', sg(vQc * Math.abs(vQc) / (vl * vl), 2)]]);
        if(t > 7.5) t = 0;
        dessiner.etat = { mode, tau, t5L: t5(RL, vl), t5Q: t5(RQ, vl) };
      }

      if(mode === 'tir'){
        const v0 = P.v0, al = P.ang * RAD, vl = P.vl, cle = v0 + '|' + P.ang + '|' + vl, cleO = v0 + '|' + vl;
        if(cache.tir !== cle){ cache.tir = cle; cache.air = tirAir(v0, al, vl, 0.002); }
        if(cache.optCle !== cleO){ cache.optCle = cleO; cache.opt = angleOpt(v0, vl); }
        const air = cache.air, Dv = v0 * v0 * Math.sin(2 * al) / G0, Hv = (v0 * Math.sin(al)) ** 2 / (2 * G0);
        const xm = Math.max(Dv, air[air.length - 1][0]) * 1.08, ym = Math.max(Hv, 1) * 1.15, k = Math.min((W - 50) / xm, (H - 80) / ym), ox = 30, oy = H - 40, X = x => ox + k * x, Y = y => oy - k * y;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, oy); ctx.lineTo(W - 10, oy); ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); const tv = 2 * v0 * Math.sin(al) / G0; for(let i = 0; i <= 200; i++){ const s = tv * i / 200, x = v0 * Math.cos(al) * s, y = v0 * Math.sin(al) * s - G0 * s * s / 2; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); air.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
        const n = air.length, j = Math.min(n - 1, Math.floor((t * 500) % (n + 300))); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X(air[j][0]), Y(air[j][1]), 5, 0, TAU); ctx.fill();
        // échelle des longueurs (mêmes unités sur les deux axes : la forme de la trajectoire est vraie)
        const B = bornes(0, xm / 4, 1), le = B.max * k;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W - 16 - le, oy + 20); ctx.lineTo(W - 16, oy + 20); ctx.moveTo(W - 16 - le, oy + 15); ctx.lineTo(W - 16 - le, oy + 25); ctx.moveTo(W - 16, oy + 15); ctx.lineTo(W - 16, oy + 25); ctx.stroke();
        ctx.font = MONO; ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(nb(B.max, B.dec) + ' m', W - 22 - le, oy + 20);
        const Da = air[n - 1][0], Ha = Math.max(...air.map(p => p[1]));
        legende(ctx, C, 16, 20, [['dans l\'air (frottement quadratique)', T.chap], ['dans le vide (parabole)', C.muted, true]]);
        badge(v0 / vl < 0.3 ? 'v₀ petit devant la vitesse limite : le tir dans le vide reste un bon modèle' : 'Le frottement raccourcit le tir et rend la trajectoire dissymétrique');
        info([['Portée dans le vide v₀² sin 2α / g', nb(Dv, 1) + ' m'], ['Portée dans l\'air', nb(Da, 1) + ' m (' + nb(100 * Da / Dv, 0) + ' %)'], ['Hauteur maximale (vide ; air)', nb(Hv, 1) + ' ; ' + nb(Ha, 1) + ' m'],
          ['Rapport v₀ / vitesse limite', nb(v0 / vl, 2)], ['Angle de portée maximale dans l\'air', nb(cache.opt, 0) + '° (45° dans le vide)']]);
        dessiner.etat = { mode, Da, Dv, opt: cache.opt };
      }

      if(mode === 'euler'){
        // chute avec frottement linéaire : v_{k+1} = v_k + h (g − v_k/τ), comparée à la solution exacte
        const vl = P.vl, tau = vl / G0, h = P.h * tau, tm = 5 * tau, n = Math.ceil(tm / h - 1e-9), ts = [0], vs = [0];
        for(let k = 0; k < n; k++){ vs.push(vs[k] + h * (G0 - vs[k] / tau)); ts.push((k + 1) * h); }
        const ex = s => vl * (1 - Math.exp(-s / tau)), err = Math.max(...vs.map((v, k) => Math.abs(v - ex(ts[k]))));
        const g = { x: gx, y: 30, l: gl, h: H - 70 }, B = bornes(Math.min(0, ...vs), Math.max(vl * 1.15, ...vs), 5);
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: B.min, ymax: B.max, nx: 5, ny: B.n, fmtX: v => v < 1e-9 ? '0' : nb(v / tau, 0) + ' τ', fmtY: v => sg(v, B.dec), titreY: 'vitesse (m/s)', titreX: 't' });
        courbe(ctx, G, ex, 0, tm, T.chap, 2.4);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.beginPath(); vs.forEach((v, k) => { const x = G.X(Math.min(tm, ts[k])), y = G.Y(v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        vs.forEach((v, k) => { if(ts[k] <= tm + 1e-9){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(ts[k]), G.Y(v), 3.5, 0, TAU); ctx.fill(); } });
        legende(ctx, C, gx + gl - (compact ? 150 : 180), g.y + g.h - 44, [['solution exacte', T.chap], ['méthode d\'Euler', C.accent]]);
        const instable = P.h > 2, osc = P.h > 1;
        badge(instable ? 'h > 2τ : la méthode d\'Euler diverge' : (osc ? 'τ < h < 2τ : oscillations numériques' : 'Petit pas : Euler suit la solution exacte'), osc ? 'critique' : '');
        info([['Pas h', nb(h, 3) + ' s (' + nb(P.h, 2) + ' τ)'], ['Nombre de pas', String(n)], ['Écart maximal à la solution exacte', nb(err, 2) + ' m/s'], ['Erreur relative', nb(100 * err / vl, 1) + ' %'],
          ['Facteur d\'amplification 1 − h/τ (stable si |·| < 1)', sg(1 - P.h, 2)]]);
        dessiner.etat = { mode, err };
      }

      if(mode === 'pendule'){
        // θ̈ + (g/ℓ) sin θ = 0 (Runge-Kutta 4) ; tension T = m g cos θ + m ℓ θ̇² (pour m = 1 kg)
        const L = P.L, th0 = P.th0 * RAD, w0 = Math.sqrt(G0 / L), T0 = TAU / w0, h = T0 / 400, tige = P.th0 > 90, cle = P.th0 + '|' + L;
        if(cache.pend !== cle){
          cache.pend = cle;
          let th = th0, om = 0, s = 0, tq = NaN; const a = x => -w0 * w0 * Math.sin(x), out = [[0, th, om]];
          const pas = () => { const k1 = [om, a(th)], k2 = [om + h / 2 * k1[1], a(th + h / 2 * k1[0])], k3 = [om + h / 2 * k2[1], a(th + h / 2 * k2[0])], k4 = [om + h * k3[1], a(th + h * k3[0])];
            const nth = th + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
            if(isNaN(tq) && th > 0 && nth <= 0) tq = s + h * th / (th - nth);
            th = nth; s += h; out.push([s, th, om]); };
          // période mesurée = 4 × durée du premier quart (lâcher → passage par θ = 0) ; deux périodes au moins à l'écran
          while(isNaN(tq) && s < 40 * T0) pas();
          const Tm = 4 * tq, Bt = bornes(0, Math.max(3 * T0, 2 * Tm), 4);
          while(s < Bt.max) pas();
          Object.assign(cache, { tr: out, Tm, Bt });
        }
        const { tr, Tm, Bt } = cache, i0 = Math.min(tr.length - 1, Math.floor((t % Bt.max) / h)), th = tr[i0][1], om = tr[i0][2], Ten = G0 * Math.cos(th) + L * om * om;
        const lc = compact ? W : W * 0.42, cx = lc / 2, haut = compact ? H * 0.5 : H;
        const k = tige ? Math.min(lc * 0.36, (haut - 110) / 2) : Math.min(lc * 0.42, haut - 90), cy = tige ? (compact ? 70 : 55) + k : 50;
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.arc(cx, cy, k, Math.PI / 2 - th0, Math.PI / 2 + th0); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 30, cy); ctx.lineTo(cx + 30, cy); ctx.stroke();
        const bx = cx + k * Math.sin(th), by = cy + k * Math.cos(th);
        ctx.strokeStyle = tige ? C.ink : C.muted; ctx.lineWidth = tige ? 4 : 1.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(bx, by, 10, 0, TAU); ctx.fill();
        // force du fil ou de la tige sur la masse : vers O si T > 0 (traction), vers l'extérieur si T < 0 (compression)
        const fr = Math.min(0.9, 0.04 * Math.abs(Ten)), sgn = Ten >= 0 ? 1 : -1;
        if(fr > 0.02) I.fleche(ctx, bx, by, bx + sgn * (cx - bx) * fr, by + sgn * (cy - by) * fr, Ten >= 0 ? C.accent : C.amber, 2.4, 9);
        const g = compact ? { x: gx, y: H * 0.5 + 20, l: gl, h: H * 0.5 - 60 } : { x: lc + 50, y: 30, l: W - lc - 66, h: H - 70 };
        const By = bornes(-P.th0 * 1.1, P.th0 * 1.1, 4);
        const G = I.graphe(T, g, { xmin: 0, xmax: Bt.max, ymin: By.min, ymax: By.max, nx: Bt.n, ny: By.n, fmtX: v => v < 1e-9 ? '0' : nb(v, Bt.dec) + ' s', fmtY: v => sg(v, 0) + '°', titreY: 'angle θ(t)', titreX: 't' });
        trace(ctx, G, tr.map(p => p[0]), tr.map(p => p[1] / RAD), T.chap, 2.2);
        courbe(ctx, G, s => P.th0 * Math.cos(w0 * s), 0, Bt.max, C.muted, 1.2, true, 400);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(tr[i0][0]), g.y); ctx.lineTo(G.X(tr[i0][0]), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        // légende hors du graphe (la courbe en occupe toute la hauteur) : en haut sur téléphone, sous le pendule sinon
        legende(ctx, C, 10, compact ? 14 : H - 40, [['pendule simple', T.chap], ['approximation linéaire (petits angles)', C.muted, true]]);
        if(tige) badge('θ₀ > 90° : un fil se détendrait (T < 0 en haut) ; il faut une tige rigide', 'critique');
        else badge(P.th0 <= 15 ? 'Petites oscillations : période presque indépendante de l\'amplitude' : 'Grande amplitude : la période augmente (non-linéarité)');
        info([['Période des petites oscillations 2π√(ℓ/g)', nb(T0, 3) + ' s'], ['Période mesurée', nb(Tm, 3) + ' s (+' + nb(100 * (Tm / T0 - 1), 1) + ' %)'],
          [(tige ? 'Effort de la tige' : 'Tension du fil') + ' maintenant (m = 1 kg)', sg(Ten, 2) + ' N' + (Ten < 0 ? ' (compression)' : '')],
          ['Tension au point bas ; aux positions extrêmes', nb(G0 * (3 - 2 * Math.cos(th0)), 2) + ' N ; ' + sg(G0 * Math.cos(th0), 2) + ' N'],
          ['Vitesse au point bas √(2gℓ(1 − cos θ₀))', nb(Math.sqrt(2 * G0 * L * (1 - Math.cos(th0))), 2) + ' m/s']]);
        dessiner.etat = { mode, Tm, T0 };
      }

      if(mode === 'filtres'){
        // n filtres à café emboîtés (§13) : masse n m₁, même forme ; modèle quadratique v_lim = A √n, A ajusté sur les mesures
        const MES = [1.05, 1.46, 1.83, 2.07, 2.36, 2.54], A = 1.04, n = P.n, vl = A * Math.sqrt(n), Hc = 2.0, tauF = vl / G0, Lc = vl * vl / G0;
        const tz = z => tauF * Math.acosh(Math.exp(z / Lc)), tf = tz(Hc), z95 = Lc * Math.log(Math.cosh(Math.atanh(0.95))), vmes = 0.8 / (tz(1.8) - tz(1.0));
        const tc = t % (tf + 1.2), zc = Lc * Math.log(Math.cosh(Math.min(tc, tf) / tauF));
        // à gauche : la chute de 2 m, avec deux repères de chronométrage
        const lc = compact ? W * 0.3 : W * 0.27, haut = 44, bas = H - 34, ky = (bas - haut) / Hc, rx = compact ? 34 : 44;
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx, haut); ctx.lineTo(rx, bas); ctx.stroke();
        ctx.font = MONO; ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        for(let z = 0; z <= Hc + 1e-9; z += 0.5){ ctx.beginPath(); ctx.moveTo(rx - 4, haut + z * ky); ctx.lineTo(rx, haut + z * ky); ctx.stroke(); ctx.fillText(nb(z, 1), rx - 6, haut + z * ky); }
        ctx.font = POLICE; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('chute (m)', 6, haut - 14);
        [1.0, 1.8].forEach(z => { ctx.strokeStyle = C.accent2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(rx + 2, haut + z * ky); ctx.lineTo(lc - 4, haut + z * ky); ctx.stroke(); ctx.setLineDash([]); });
        ctx.fillStyle = C.accent2; ctx.textBaseline = 'bottom'; ctx.fillText('repères', rx + 6, haut + ky - 3);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx, bas); ctx.lineTo(lc - 4, bas); ctx.stroke();
        const fx = (rx + lc) / 2 + 4, fy = haut + zc * ky, e = Math.min(1.6, 10 / n);
        ctx.fillStyle = C.paper; ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6;
        for(let i = n - 1; i >= 0; i--){ const y = fy - 8 - i * e; ctx.beginPath(); ctx.moveTo(fx - 16, y - 8); ctx.lineTo(fx + 16, y - 8); ctx.lineTo(fx + 8, y + 8); ctx.lineTo(fx - 8, y + 8); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        // à droite : vitesse limite en fonction de n, échelles logarithmiques
        const g = { x: lc + (compact ? 34 : 56), y: 30, l: W - lc - (compact ? 46 : 72), h: H - 70 }, n1 = 0.8, n2 = 12, v1 = 0.8, v2 = 4.5;
        I.graphe(T, g, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, nx: 1, ny: 1, fmtX: null, fmtY: null, titreY: 'vitesse limite (m/s)', titreX: 'n' });
        const X = x => g.x + Math.log(x / n1) / Math.log(n2 / n1) * g.l, Y = v => g.y + g.h - Math.log(v / v1) / Math.log(v2 / v1) * g.h;
        ctx.font = MONO; ctx.lineWidth = 1;
        for(let i = 1; i <= 10; i++){ ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(X(i), g.y); ctx.lineTo(X(i), g.y + g.h); ctx.stroke();
          if([1, 2, 3, 5, 10].includes(i) || (!compact && [4, 6, 8].includes(i))){ ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(String(i), X(i), g.y + g.h + 4); } }
        [1, 1.5, 2, 3, 4].forEach(v => { ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(g.x, Y(v)); ctx.lineTo(g.x + g.l, Y(v)); ctx.stroke(); ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(nb(v, v % 1 ? 1 : 0), g.x - 5, Y(v)); });
        const G = { X, Y };
        courbe(ctx, G, x => A * Math.sqrt(x), 0.85, 11.5, C.accent, 2.4);
        courbe(ctx, G, x => MES[0] * x, 0.85, v2 / MES[0], T.chap, 1.6, true);
        MES.forEach((v, i) => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(i + 1), Y(v), 3.6, 0, TAU); ctx.fill(); });
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(n), g.y); ctx.lineTo(X(n), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(n), Y(vl), 7, 0, TAU); ctx.stroke();
        legende(ctx, C, g.x + g.l - (compact ? 150 : 170), g.y + g.h - 40, [['quadratique : pente 1/2', C.accent], ['linéaire : pente 1', T.chap, true]]);
        const tard = z95 > 1.0;
        badge(tard ? 'Vitesse limite atteinte après le premier repère : la mesure la sous-estime' : 'Pente 1/2 en échelles log : le frottement est quadratique', tard ? 'critique' : '');
        info([['Vitesse limite, modèle quadratique A√n', nb(vl, 2) + ' m/s'], ['Si le frottement était linéaire (∝ n)', nb(MES[0] * n, 2) + ' m/s'],
          ['Chute pour atteindre 95 % de la vitesse limite', nb(z95, 2) + ' m'], ['Vitesse mesurée entre les repères (1,0 et 1,8 m)', nb(vmes, 2) + ' m/s (' + nb(100 * vmes / vl, 0) + ' %)'],
          ['Nombre de Reynolds ρvD/η (D = 12 cm)', I.sci(1.2 * vl * 0.12 / 1.8e-5, 1)]]);
        dessiner.etat = { mode, vl, z95, vmes };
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
