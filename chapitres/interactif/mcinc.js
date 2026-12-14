/* ===== Moment cinétique, 1ʳᵉ année (mcinc, préfixe mcin) =====
   Schémas interactifs du cours (§1 : L = OM ∧ mv en trois dimensions, bras de levier de la vitesse ;
   §5 : moment d'une force par rapport à l'axe d'une porte, bras de levier ; §7 : palet retenu par un fil
   qui passe par un trou, conservation du moment cinétique) et simulateur « Moment cinétique » : point en
   mouvement rectiligne uniforme (loi des aires), palet dont on raccourcit le fil, masse dont le fil
   s'enroule autour d'un poteau (énergie conservée, moment cinétique non). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schémas du cours ================= */

  /* §1 — L_O = OM ∧ m v pour une vitesse quelconque dans le plan horizontal (m = 1 kg, v = 1 m/s) */
  I.figure('mcin-moment', {
    titre: 'Moment cinétique d\'un point : vecteur perpendiculaire au plan de OM et de v, de norme m r v sin α',
    vue: [560, 330], vueEtroite: [360, 360],
    troisD: { az: -32, el: 24, f: 125, fEtroit: 88, dy: 48 },
    reglages: [
      { id: 'al', lib: 'Angle α entre OM et v', min: 0, max: 360, pas: 1, val: 70, fmt: v => nb(v, 0) + '°' },
      { id: 'r', lib: 'Distance r = OM', min: 0.4, max: 1.3, pas: 0.05, val: 1, fmt: v => nb(v, 2) + ' m' }
    ],
    dessiner(f){
      const { P } = f, al = P.al * RAD, r = P.r, prims = [];
      // plan horizontal (x, z), axe vertical y ; v = (cos α, 0, −sin α), L = OM ∧ v = (0, r sin α, 0)
      const D = 1.6; prims.push({ k: 'poly', pts: [[-D, 0, -D], [D, 0, -D], [D, 0, D], [-D, 0, D]], c: 'muted', a: 0.07 });
      prims.push({ k: 'seg', a: [0, -0.2, 0], b: [0, 1.15, 0], c: 'muted', l: 1, tiret: '4 3' });
      const M = [r, 0, 0], v = [Math.cos(al), 0, -Math.sin(al)], L = r * Math.sin(al);
      prims.push({ k: 'seg', a: [0, 0, 0], b: M, c: 'ink', l: 2, fleche: true, tete: 8 });
      prims.push({ k: 'seg', a: M, b: [M[0] + 0.8 * v[0], 0, M[2] + 0.8 * v[2]], c: 'accent2', l: 2.6, fleche: true, tete: 10 });
      // droite d'action de v et projeté H de O : bras de levier d = r |sin α|
      prims.push({ k: 'seg', a: [M[0] - 1.6 * v[0], 0, M[2] - 1.6 * v[2]], b: [M[0] + 1.6 * v[0], 0, M[2] + 1.6 * v[2]], c: 'muted', l: 1, tiret: '5 4' });
      const t = -(M[0] * v[0] + M[2] * v[2]), H = [M[0] + t * v[0], 0, M[2] + t * v[2]];
      if(Math.abs(L) > 0.02) prims.push({ k: 'seg', a: [0, 0, 0], b: H, c: 'green', l: 2 }, { k: 'txt', p: [H[0] / 2 - 0.08, 0.06, H[2] / 2], t: 'd', c: 'green', it: true, gras: true });
      if(Math.abs(L) > 0.02) prims.push({ k: 'seg', a: [0, 0, 0], b: [0, 0.9 * L, 0], c: 'accent', l: 3, fleche: true, tete: 11, dz: 0.3 });
      prims.push({ k: 'txt', p: [0.1, 0.9 * L + (L >= 0 ? 0.08 : -0.16), 0], t: 'L', c: 'accent', gras: true });
      prims.push({ k: 'txt', p: [-0.12, -0.08, 0.1], t: 'O', c: 'ink', it: true }, { k: 'txt', p: [M[0] + 0.06, 0.08, M[2] + 0.1], t: 'M', c: 'ink', it: true });
      prims.push({ k: 'txt', p: [M[0] + 0.85 * v[0] + 0.05, 0.08, M[2] + 0.85 * v[2]], t: 'v', c: 'accent2', gras: true });
      f.scene(prims);
      const N = f.etroit;
      I.texte(f.svg, 12, 22, Math.abs(L) < 0.01 ? 'v porté par OM : moment cinétique nul' : (L > 0 ? 'L vers le haut : rotation dans le sens direct autour de O' : 'L vers le bas : rotation dans le sens indirect'), { class: 'lab-b' });
      I.texte(f.svg, 12, 40, '‖L‖ = m r v |sin α| = m v d = ' + nb(Math.abs(L), 2) + ' kg·m²/s' + (N ? '' : ' (m = 1 kg, v = 1 m/s)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — porte vue de dessus : moment de F par rapport à l'axe des gonds, M = ± F d */
  I.figure('mcin-levier', {
    titre: 'Moment d\'une force par rapport à un axe : bras de levier et signe',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 's', lib: 'Distance OP du point d\'application', min: 0.1, max: 1, pas: 0.05, val: 0.8, fmt: v => nb(v, 2) + ' m' },
      { id: 'be', lib: 'Angle β entre la porte et la force', min: 0, max: 360, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, be = P.be * RAD, F = 20;
      const ox = N ? 50 : 90, oy = N ? 180 : 165, L = N ? 230 : 260, X = x => ox + L * x, Y = y => oy - L * y;
      el('rect', { x: ox - 14, y: oy - 14, width: 10, height: 28, class: 'fl-muted-soft' });
      el('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(0), class: 'sk-ink', 'stroke-width': 7 });
      el('circle', { cx: X(0), cy: Y(0), r: 6, class: 'fl-amber' }); texte(f.svg, X(0) - 10, Y(0) + 26, 'O (axe Δ)', { class: 'lab-it' });
      const px = P.s, ux = Math.cos(be), uy = Math.sin(be), k = 0.45;
      el('circle', { cx: X(px), cy: Y(0), r: 4, class: 'fl-ink' }); texte(f.svg, X(px) + 4, Y(0) + 22, 'P', { class: 'lab-it' });
      // droite d'action et bras de levier (projeté H de O sur la droite d'action)
      // droite d'action, coupée au cadre du schéma (sous les deux lignes de texte)
      const bord = s0 => { const x = X(px + s0 * ux), y = Y(s0 * uy); return x > 4 && x < f.W - 4 && y > 52 && y < f.H - 4; };
      let sa = 0, sb = 0; while(sa > -3 && bord(sa - 0.01)) sa -= 0.01; while(sb < 3 && bord(sb + 0.01)) sb += 0.01;
      el('line', { x1: X(px + sa * ux), y1: Y(sa * uy), x2: X(px + sb * ux), y2: Y(sb * uy), class: 'sk-dash' });
      const t = -px * ux, hx = px + t * ux, hy = t * uy, d = Math.abs(px * uy);
      if(d > 0.01){ el('line', { x1: X(0), y1: Y(0), x2: X(hx), y2: Y(hy), class: 'sk-green', 'stroke-width': 2.4 }); texte(f.svg, X(hx / 2) - 14, Y(hy / 2) - 4, 'd', { class: 'lab-it lab-green' }); }
      el('line', { x1: X(px), y1: Y(0), x2: X(px + k * ux), y2: Y(k * uy), class: 'sk-accent', 'stroke-width': 3, 'marker-end': 'url(#sk-arrow-accent)' });
      texte(f.svg, X(px + k * ux * 1.12) + 4, Y(k * uy * 1.12) - 4, 'F', { class: 'lab-b lab-accent' });
      const M = px * F * uy;
      // sens de rotation produit (arc autour de O)
      if(Math.abs(M) > 0.1){ const r = 34, a0 = 0, a1 = (M > 0 ? 1 : -1) * 1.2; el('path', { d: `M ${X(0) + r} ${Y(0)} A ${r} ${r} 0 0 ${M > 0 ? 0 : 1} ${X(0) + r * Math.cos(a1)} ${Y(0) - r * Math.sin(a1)}`, class: 'sk-green', fill: 'none', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-green)' }); }
      texte(f.svg, 12, 22, Math.abs(M) < 0.1 ? 'Force dirigée vers l\'axe : moment nul, la porte ne tourne pas' : (M > 0 ? 'Moment positif : la porte tourne dans le sens direct' : 'Moment négatif : la porte tourne dans le sens indirect'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'F = ' + F + ' N ; d = OP |sin β| = ' + nb(d, 2) + ' m ; moment ' + moins(nb(M, 1)) + ' N·m', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — palet sur une table, fil passant par un trou O : r v constant, l'énergie cinétique augmente */
  I.figure('mcin-palet', {
    titre: 'Palet retenu par un fil qui passe par un trou : le moment cinétique se conserve',
    vue: [560, 300], vueEtroite: [360, 380],
    reglages: [{ id: 'r', lib: 'Rayon r de la trajectoire', min: 0.1, max: 0.5, pas: 0.01, val: 0.5, fmt: v => nb(v, 2) + ' m' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, m = 0.2, r0 = 0.5, v0 = 1, r = P.r, v = r0 * v0 / r, Ec0 = m * v0 * v0 / 2, Ec = m * v * v / 2;
      const cx = N ? f.W / 2 : 170, cy = N ? 200 : 170, k = N ? 260 : 220;
      el('ellipse', { cx, cy, rx: k * r0 * 1.12, ry: k * r0 * 1.12, class: 'fl-muted-soft' });
      el('circle', { cx, cy, r: k * r0, class: 'sk-dash', fill: 'none' });
      el('circle', { cx, cy, r: k * r, class: 'sk-chap', fill: 'none', 'stroke-width': 2 });
      el('circle', { cx, cy, r: 5, class: 'fl-ink' }); texte(f.svg, cx - 10, cy + 18, 'O', { class: 'lab-it' });
      const px = cx + k * r, py = cy;
      el('line', { x1: cx, y1: cy, x2: px, y2: py, class: 'sk-ink', 'stroke-width': 1.4 });
      el('circle', { cx: px, cy: py, r: 9, class: 'fl-chap' });
      const lv = Math.min(110, 22 * v); el('line', { x1: px, y1: py, x2: px, y2: py - lv, class: 'sk-accent2', 'stroke-width': 3, 'marker-end': 'url(#sk-arrow-accent2)' });
      texte(f.svg, px + 8, py - lv + 10, 'v', { class: 'lab-b lab-accent2' });
      // barres : énergie cinétique (de départ et actuelle)
      const bx = N ? 30 : 380, by = N ? f.H - 30 : 250, hmax = N ? 0 : 170, kE = Math.min(170, 170) / (m * 25 / 2);
      if(!N){ [[Ec0, 'fl-muted-soft', 'au départ'], [Ec, 'fl-accent', 'maintenant']].forEach(([e, cl, lib], i) => { const h = Math.min(hmax, e * kE); el('rect', { x: bx + 70 * i, y: by - h, width: 44, height: h, class: cl }); texte(f.svg, bx + 70 * i + 22, by + 16, lib, { class: 'lab-muted', 'text-anchor': 'middle' }); }); texte(f.svg, bx, by - hmax - 10, 'énergie cinétique', { class: 'lab-muted' }); }
      texte(f.svg, 12, 22, 'r v = ' + nb(r0 * v0, 2) + ' m²/s constant : v = ' + nb(v, 2) + ' m/s', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'Ec = ' + nb(Ec, 3) + ' J ; travail de la traction du fil : ' + nb(Ec - Ec0, 3) + ' J', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur =================
     Conventions (toutes les vues sont dans un plan, vu par le lecteur) : axe Oz vers le lecteur, angles
     comptés dans le sens direct (sens inverse des aiguilles d'une montre), L_z = m (x ẏ − y ẋ),
     moment d'une force M_z = x F_y − y F_x. Quatre cas : point libre (L_z constant, loi des aires),
     palet tiré par un fil (force centrale : L_z conservé), fil qui s'enroule (moment −R T : L_z décroît),
     pendule simple (moment du poids −m g ℓ sin θ, bras de levier ℓ |sin θ| : pente de L_z(t) = M_z). */
  (function(){
    const $ = id => document.getElementById('mcin-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'rectiligne', t = 0;
    const P = {}, m = 0.2, g = 9.81;
    const CTRL = { rectiligne: ['b', 'v', 'anim'], palet: ['v', 'u', 'anim'], enroulement: ['v', 'R', 'anim'], pendule: ['th', 'l', 'anim'] };
    const TOUS = ['b', 'v', 'u', 'R', 'th', 'l', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('b-val').textContent = nb(P.b, 2) + ' m'; $('v-val').textContent = nb(P.v, 2) + ' m/s'; $('u-val').textContent = nb(100 * P.u, 1) + ' cm/s'; $('R-val').textContent = nb(100 * P.R, 0) + ' cm';
      $('th-val').textContent = nb(P.th, 0) + '°'; $('l-val').textContent = nb(P.l, 2) + ' m'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    // texte du badge dans un seul <span> : sur deux lignes, les indices (<sub>) ne deviennent pas des
    // éléments séparés du badge (inline-flex) ; réécrit seulement s'il change (animation)
    function badge(txt, cls){
      const b = $('badge'), c = 'regime-badge' + (cls ? ' ' + cls : '');
      if(b.className !== c) b.className = c;
      if(b.__brut === txt) return;
      b.__brut = txt; const s = document.createElement('span'); s.textContent = txt; b.replaceChildren(s);
    }
    const texteG = (ctx, C, s, x, y, c, al) => { ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    // grandeur en italique (indice d'un caractère : « L_z ») ; repli en texte droit
    const gr = (ctx, C, s, x, y, c, al) => {
      ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
      if(typeof __grandeur === 'function') return __grandeur(ctx, s, x, y, 15);
      ctx.font = 'italic 15px "Source Serif 4", serif'; ctx.fillText(s.replace(/_/g, ''), x, y); return ctx.measureText(s).width;
    };
    // titre d'un graphe : grandeur en italique, puis l'unité en texte droit
    const titre = (ctx, C, G, s, unite) => {
      const x = G.cadre.x, y = G.cadre.y - 12, l = gr(ctx, C, s, x, y, C.ink, 'left');
      texteG(ctx, C, unite, x + l + 6, y, C.muted);
    };
    // arc fléché de centre (cx, cy), du angle a0 à a1 (radians, sens direct à l'écran)
    const arcFleche = (ctx, cx, cy, r, a0, a1, c) => {
      const n = 28, pts = []; for(let k = 0; k <= n; k++){ const a = a0 + (a1 - a0) * k / n; pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); }
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); pts.forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
      // tête : tangente à l'arc à son extrémité, dans le sens du parcours
      const sg = a1 > a0 ? 1 : -1, tx = -Math.sin(a1) * sg, ty = -Math.cos(a1) * sg, e = pts[n];
      I.fleche(ctx, e[0] - 10 * tx, e[1] - 10 * ty, e[0] + 2 * tx, e[1] + 2 * ty, c, 2, 10);
    };
    // symbole d'un vecteur perpendiculaire à l'écran : ⊙ (vers le lecteur, s > 0) ou ⊗ (s < 0)
    const symbole = (ctx, C, x, y, s, c) => {
      ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.fillStyle = C.paper;
      ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill(); ctx.stroke();
      if(s > 0){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x - 5, y - 5); ctx.lineTo(x + 5, y + 5); ctx.moveTo(x + 5, y - 5); ctx.lineTo(x - 5, y + 5); ctx.stroke(); }
    };
    const legende = (ctx, C) => texteG(ctx, C, 'Oz vers le lecteur ; sens + : antihoraire', 14, 16, C.muted);
    const point = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };

    /* pendule simple : une période calculée (Runge-Kutta 4), relue pendant l'animation */
    let penduleCache = null;
    function pendule(th0, l){
      const cle = th0 + '|' + l;
      if(penduleCache && penduleCache.cle === cle) return penduleCache;
      const w2 = g / l, T0 = TAU / Math.sqrt(w2), f = (a, w) => [w, -w2 * Math.sin(a)];
      const pas = (s, h) => { const k1 = f(s[0], s[1]), k2 = f(s[0] + h / 2 * k1[0], s[1] + h / 2 * k1[1]), k3 = f(s[0] + h / 2 * k2[0], s[1] + h / 2 * k2[1]), k4 = f(s[0] + h * k3[0], s[1] + h * k3[1]);
        return [s[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), s[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])]; };
      // demi-période : de θ₀ (au repos) au retour de θ̇ à zéro
      let s0 = [th0, 0], tt = 0, h = T0 / 4000, demi = 0;
      for(let k = 0; k < 200000; k++){ const s1 = pas(s0, h); if(s1[1] >= 0 && tt > h){ demi = tt + h * (-s0[1]) / (s1[1] - s0[1]); break; } s0 = s1; tt += h; }
      const T = 2 * demi, N = 720, th = [], w = [];
      let s = [th0, 0]; const hh = T / N / 4;
      for(let k = 0; k <= N; k++){ th.push(s[0]); w.push(s[1]); for(let q = 0; q < 4; q++) s = pas(s, hh); }
      penduleCache = { cle, T, T0, th, w, N };
      return penduleCache;
    }
    const lirePendule = (pc, tau) => { const x = ((tau % pc.T) + pc.T) % pc.T / pc.T * pc.N, k = Math.min(pc.N - 1, Math.floor(x)), a = x - k;
      return [pc.th[k] + a * (pc.th[k + 1] - pc.th[k]), pc.w[k] + a * (pc.w[k + 1] - pc.w[k])]; };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, N = W < 600, lc = N ? W : W * 0.55;

      if(mode === 'rectiligne'){
        // droite y = b parcourue vers la droite à la vitesse v : L_z = m (x ẏ − y ẋ) = −m v b, constant
        const b = P.b, v = P.v, xm = 1.6, tm = 2 * xm / v, tc = P.anim ? t % (tm * 1.08) : 0.62 * tm, x = -xm + v * Math.min(tc, tm);
        const s = Math.min((lc - 30) / (2 * xm), (H - 80) / 2.3), ox = lc / 2, oy = 46 + (H - 56) / 2, X = u => ox + s * u, Y = u => oy - s * u;
        const L = -m * v * b, r = Math.hypot(x, b), thp = r > 1e-9 ? -v * b / (r * r) : 0;
        legende(ctx, C);
        texteG(ctx, C, 'Aires balayées en des durées égales : égales', 14, 36, C.muted);
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(-xm), Y(b)); ctx.lineTo(X(xm), Y(b)); ctx.stroke(); ctx.setLineDash([]);
        const dt = 0.4 / v, n = Math.round(2 * xm / (v * dt));
        if(Math.abs(b) > 1e-6) for(let k = 0; k < n; k++){ const x1 = -xm + v * dt * k, x2 = x1 + v * dt; if(x2 > x + 1e-9) break;
          ctx.fillStyle = k % 2 ? C.accent2 : T.chap; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(x1), Y(b)); ctx.lineTo(X(x2), Y(b)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
        if(Math.abs(b) > 1e-6){ ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0), Y(b)); ctx.stroke(); gr(ctx, C, 'd', X(0) - 8, Y(b / 2), C.green, 'right'); }
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(x), Y(b)); ctx.stroke();
        point(ctx, X(0), Y(0), 4.5, C.ink); gr(ctx, C, 'O', X(0) - 28, Y(0), C.ink, 'right');
        point(ctx, X(x), Y(b), 7, C.accent);
        I.fleche(ctx, X(x), Y(b), X(x) + 26 + 14 * v, Y(b), C.accent2, 2.4, 9); gr(ctx, C, 'v', X(x) + 30 + 14 * v, Y(b) - 12, C.accent2);
        // sens de rotation autour de O et vecteur L_O (perpendiculaire à l'écran)
        // arc et symbole du côté de O opposé à la droite
        const cote = b >= 0 ? -1 : 1, sx = X(0) + 56, sy = Y(0) - cote * 26, a0 = cote * 0.9, a1 = cote * 2.2;
        if(Math.abs(L) > 1e-9){
          arcFleche(ctx, X(0), Y(0), 28, L > 0 ? Math.min(a0, a1) : Math.max(a0, a1), L > 0 ? Math.max(a0, a1) : Math.min(a0, a1), C.accent);
          symbole(ctx, C, sx, sy, L, C.accent); gr(ctx, C, 'L_O', sx + 14, sy, C.accent);
          if(!N) texteG(ctx, C, L > 0 ? 'vers le lecteur' : 'vers l\'arrière', sx + 46, sy, C.muted);
        } else texteG(ctx, C, 'L = 0', sx - 20, sy, C.muted);
        if(!N){
          const gx = lc + 58, gl = W - gx - 16, h2 = (H - 130) / 2;
          const wmax = 1.15 * v / Math.max(Math.abs(b), 0.05);
          const G1 = I.graphe(T, { x: gx, y: 52, l: gl, h: h2 }, { xmin: 0, xmax: tm, ymin: -wmax, ymax: wmax, nx: 4, ny: 2, fmtX: q => nb(q, 1), fmtY: q => nb(q, 1) });
          titre(ctx, C, G1, 'dθ/dt', '(rad/s)');
          const G2 = I.graphe(T, { x: gx, y: 52 + h2 + 58, l: gl, h: h2 }, { xmin: 0, xmax: tm, ymin: -0.6, ymax: 0.6, nx: 4, ny: 2, fmtX: q => nb(q, 1), fmtY: q => nb(q, 1), titreX: 't (s)' });
          titre(ctx, C, G2, 'L_z', '(kg·m²/s)');
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); for(let i = 0; i <= 240; i++){ const q = tm * i / 240, xx = -xm + v * q, rr = xx * xx + b * b, w = rr > 1e-9 ? -v * b / rr : 0; i ? ctx.lineTo(G1.X(q), G1.Y(Math.max(-wmax, Math.min(wmax, w)))) : ctx.moveTo(G1.X(q), G1.Y(w)); } ctx.stroke();
          ctx.strokeStyle = C.accent; ctx.beginPath(); ctx.moveTo(G2.X(0), G2.Y(L)); ctx.lineTo(G2.X(tm), G2.Y(L)); ctx.stroke();
          const tq = Math.min(tc, tm); point(ctx, G1.X(tq), G1.Y(Math.max(-wmax, Math.min(wmax, thp))), 4.5, C.ink); point(ctx, G2.X(tq), G2.Y(L), 4.5, C.ink);
          texteG(ctx, C, 'dθ/dt varie, r² dθ/dt ne varie pas', gx + gl - 6, 52 + h2 + 58 + h2 - 14, C.muted, 'right');
        }
        badge(Math.abs(b) < 1e-6 ? 'Droite passant par O : le point ne tourne pas autour de O, L_z = 0' : 'Aucune force : L_z = −m v b reste constant (' + (L > 0 ? 'sens direct, L_z > 0' : 'sens horaire, L_z < 0') + ') et la loi des aires s\'applique');
        info([['Moment cinétique L_z = −m v b (m = 0,20 kg)', nb(L, 3) + ' kg·m²/s'], ['Bras de levier d = |b| de la quantité de mouvement', nb(Math.abs(b), 2) + ' m'], ['Distance r = OM', nb(r, 2) + ' m'], ['Vitesse angulaire dθ/dt = L_z / (m r²)', nb(thp, 2) + ' rad/s'], ['Vitesse aréolaire |L_z| / (2m)', nb(Math.abs(L) / (2 * m), 3) + ' m²/s']]);
        if(t > tm * 1.08) t = 0;
        dessiner.etat = { mode, L, b, v, thp };
      }

      if(mode === 'palet'){
        // r(t) = r₀ − u t jusqu'à r_min ; v_θ = C/r (C = r₀ v₀) ; tension centrale T = m C²/r³ (ṙ constant)
        const r0 = 0.5, rmin = 0.08, v0 = P.v, u = P.u, Cst = r0 * v0, tf = (r0 - rmin) / u, tc = P.anim ? Math.min(t, tf) : 0.7 * tf;
        const rr = q => r0 - u * Math.min(q, tf), thAt = q => { // θ(q) = ∫ C/r² = C/u (1/r − 1/r₀)
          const ss = Math.min(q, tf); let th = Cst / u * (1 / rr(ss) - 1 / r0); if(q > tf) th += Cst / (rmin * rmin) * (q - tf); return th; };
        const s = Math.min(lc - 40, H - 76) / (2 * r0 * 1.1), ox = lc / 2, oy = 46 + (H - 46) / 2;
        legende(ctx, C);
        ctx.fillStyle = C.grid; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(ox, oy, s * r0 * 1.08, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1.8; ctx.beginPath(); for(let i = 0; i <= 600; i++){ const q = tc * i / 600, r = rr(q), a = thAt(q); i ? ctx.lineTo(ox + s * r * Math.cos(a), oy - s * r * Math.sin(a)) : ctx.moveTo(ox + s * r * Math.cos(a), oy - s * r * Math.sin(a)); } ctx.stroke();
        const r = rr(tc), a = thAt(tc), px = ox + s * r * Math.cos(a), py = oy - s * r * Math.sin(a), vt = Cst / r, vr = tc < tf ? -u : 0, Tn = m * Cst * Cst / (r * r * r);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke();
        point(ctx, ox, oy, 4, C.ink); gr(ctx, C, 'O', ox - 16, oy + 14, C.ink);
        point(ctx, px, py, 8, C.accent);
        // tension (vers O), longueur ∝ T ; vitesse
        const lT = Math.min(0.8 * s * r, 14 + 10 * Tn); I.fleche(ctx, px, py, px - lT * Math.cos(a), py + lT * Math.sin(a), C.ink, 2, 8);
        const vx = vr * Math.cos(a) - vt * Math.sin(a), vy = vr * Math.sin(a) + vt * Math.cos(a), kv = 22;
        I.fleche(ctx, px, py, px + kv * vx, py - kv * vy, C.accent2, 2.4, 9); gr(ctx, C, 'v', px + kv * vx + 6, py - kv * vy - 8, C.accent2);
        symbole(ctx, C, 26, 44, 1, C.accent); gr(ctx, C, 'L_O', 40, 44, C.accent); texteG(ctx, C, 'constant, vers le lecteur', 68, 44, C.muted);
        if(!N){
          // à droite : v_θ(r) = C/r ; point courant
          const g1 = { x: lc + 50, y: 52, l: W - lc - 66, h: H - 100 }, vmax = Cst / rmin * 1.05;
          const G = I.graphe(T, g1, { xmin: 0, xmax: r0, ymin: 0, ymax: vmax, nx: 5, ny: 4, fmtX: q => nb(q, 1), fmtY: q => nb(q, 1), titreX: 'r (m)' });
          titre(ctx, C, G, 'v_θ', '(m/s)');
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const q = rmin + (r0 - rmin) * i / 200; i ? ctx.lineTo(G.X(q), G.Y(Cst / q)) : ctx.moveTo(G.X(q), G.Y(Cst / q)); } ctx.stroke();
          point(ctx, G.X(r), G.Y(vt), 5, C.accent);
          gr(ctx, C, 'r v_θ = C', g1.x + g1.l - 10, g1.y + 18, C.muted, 'right');
        }
        const Ec = q => { const vT = Cst / rr(q), vR = q < tf ? u : 0; return m * (vT * vT + vR * vR) / 2; }, E0 = Ec(0), E = Ec(tc);
        badge('Tension dirigée vers O (force centrale) : L_z = m r v_θ se conserve, le palet accélère');
        info([['Moment cinétique L_z = m r v_θ (conservé)', nb(m * Cst, 3) + ' kg·m²/s'], ['Rayon r ; tension T = m C² / r³', nb(r, 3) + ' m ; ' + nb(Tn, 2) + ' N'], ['Vitesse orthoradiale v_θ = C / r', nb(vt, 2) + ' m/s'], ['Énergie cinétique E_c', nb(E, 3) + ' J (départ ' + nb(E0, 3) + ' J)'], ['Travail fourni par la main (via le fil)', nb(E - E0, 3) + ' J']]);
        if(t > tf + 4) t = 0;
        dessiner.etat = { mode, Lz: m * Cst, Ec: E, r, T: Tn };
      }

      if(mode === 'enroulement'){
        // fil enroulé sur un poteau de rayon R : ℓ² = ℓ₀² − 2 R v t, φ̇ = v/ℓ ; M = R e(φ) + ℓ (−sin φ, cos φ)
        const R = P.R, v = P.v, l0 = 1, tf = (l0 * l0 - 0.02 * 0.02) / (2 * R * v), tc = P.anim ? Math.min(t, tf) : 0.7 * tf;
        const ell = q => Math.sqrt(Math.max(4e-4, l0 * l0 - 2 * R * v * q)), phi = q => (l0 - ell(q)) / R;   // dℓ = −R dφ
        const pos = q => { const p = phi(q), l = ell(q); return [R * Math.cos(p) - l * Math.sin(p), R * Math.sin(p) + l * Math.cos(p)]; };
        const sc = Math.min(lc - 40, H - 76) / (2 * (l0 + R) * 1.05), ox = lc / 2, oy = 46 + (H - 46) / 2;
        legende(ctx, C);
        ctx.fillStyle = C.amber; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(ox, oy, Math.max(3, sc * R), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1.8; ctx.beginPath(); for(let i = 0; i <= 800; i++){ const q = tc * i / 800, p = pos(q); i ? ctx.lineTo(ox + sc * p[0], oy - sc * p[1]) : ctx.moveTo(ox + sc * p[0], oy - sc * p[1]); } ctx.stroke();
        const p = pos(tc), ph = phi(tc), Ax = R * Math.cos(ph), Ay = R * Math.sin(ph), l = ell(tc), Tn = m * v * v / l;
        const mx = ox + sc * p[0], my = oy - sc * p[1], ax = ox + sc * Ax, ay = oy - sc * Ay;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mx, my); ctx.stroke();
        // bras de levier de la tension : OA = R (perpendiculaire au fil)
        ctx.strokeStyle = C.green; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ax, ay); ctx.stroke();
        point(ctx, ox, oy, 3, C.ink); gr(ctx, C, 'O', ox - 16 * Math.cos(ph), oy + 16 * Math.sin(ph), C.ink, 'center'); gr(ctx, C, 'A', ax + 14 * Math.cos(ph), ay - 14 * Math.sin(ph), C.ink, 'center');
        point(ctx, mx, my, 8, C.accent);
        // tension : de M vers A ; vitesse : −(cos φ, sin φ) v
        const ux = (Ax - p[0]) / l, uy = (Ay - p[1]) / l, lT = Math.min(0.7 * sc * l, 34 + 8 * Tn);
        I.fleche(ctx, mx, my, mx + lT * ux, my - lT * uy, C.ink, 2, 8); gr(ctx, C, 'T', mx + lT * ux - 14 * uy, my - lT * uy - 14 * ux, C.ink, 'center');
        I.fleche(ctx, mx, my, mx - 44 * Math.cos(ph), my + 44 * Math.sin(ph), C.accent2, 2.4, 9); gr(ctx, C, 'v', mx - 58 * Math.cos(ph), my + 58 * Math.sin(ph), C.accent2, 'center');
        texteG(ctx, C, 'OA = R : bras de levier de la tension', 14, 36, C.green);
        symbole(ctx, C, 24, 60, 1, C.accent); gr(ctx, C, 'L_O', 38, 60, C.accent); texteG(ctx, C, 'vers le lecteur, décroît', 66, 60, C.muted);
        if(!N){
          const g1 = { x: lc + 50, y: 52, l: W - lc - 66, h: H - 100 };
          const G = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: 0, ymax: 1.15, nx: 4, ny: 2, fmtX: q => nb(q, 1), fmtY: q => nb(q, 1), titreY: 'rapport à la valeur initiale', titreX: 't (s)' });
          ctx.strokeStyle = C.accent; ctx.lineWidth = 2.2; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const q = tf * i / 200; i ? ctx.lineTo(G.X(q), G.Y(ell(q) / l0)) : ctx.moveTo(G.X(q), G.Y(ell(q) / l0)); } ctx.stroke();
          ctx.strokeStyle = C.green; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(1)); ctx.lineTo(G.X(tf), G.Y(1)); ctx.stroke();
          point(ctx, G.X(tc), G.Y(l / l0), 4, C.ink);
          texteG(ctx, C, 'énergie cinétique (constante)', g1.x + 8, G.Y(1) - 12, C.green); texteG(ctx, C, 'moment cinétique', g1.x + 8, G.Y(0.35), C.accent); ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; gr(ctx, C, 'L_z = m v ℓ', g1.x + 14 + ctx.measureText('moment cinétique').width, G.Y(0.35), C.accent);
        }
        badge('La tension ne passe pas par l\'axe du poteau : moment −R T, L_z diminue ; perpendiculaire à v, elle ne travaille pas : E_c se conserve', 'critique');
        info([['Longueur libre ℓ du fil (durée totale ' + nb(tf, 1) + ' s)', nb(l, 3) + ' m'], ['Moment cinétique L_z = m v ℓ', nb(m * v * l, 3) + ' kg·m²/s'], ['Tension T = m v² / ℓ', nb(Tn, 2) + ' N'], ['Moment de la tension −R T = dL_z/dt', nb(-R * Tn, 3) + ' N·m'], ['Énergie cinétique (conservée)', nb(m * v * v / 2, 3) + ' J']]);
        if(t > tf + 3) t = 0;
        dessiner.etat = { mode, l, tf, Lz: m * v * l, M: -R * Tn };
      }

      if(mode === 'pendule'){
        // pendule simple : θ̈ = −(g/ℓ) sin θ ; L_z = m ℓ² θ̇ ; moment du poids M_z = −m g ℓ sin θ (bras de levier ℓ |sin θ|)
        const th0 = P.th * RAD, l = P.l, pc = pendule(th0, l), tc = P.anim ? t : 0.15 * pc.T, [th, w] = lirePendule(pc, tc);
        const L = m * l * l * w, M = -m * g * l * Math.sin(th), d = l * Math.abs(Math.sin(th)), Tn = m * g * Math.cos(th) + m * l * w * w;
        const haut = P.th > 80, ox = lc / 2, oy = haut ? 46 + (H - 46) / 2 : 70, Rp = haut ? Math.min(lc / 2 - 34, (H - 46) / 2 - 22) : Math.min((lc / 2 - 40) / Math.max(Math.sin(th0), 0.35), H - oy - 60);
        const mx = ox + Rp * Math.sin(th), my = oy + Rp * Math.cos(th);
        legende(ctx, C);
        texteG(ctx, C, 'θ : angle avec la verticale, sens direct', 14, 36, C.muted);
        // support, verticale de référence, trajectoire
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, oy + Rp + 14); ctx.stroke();
        ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(ox, oy, Rp, Math.PI / 2 - th0, Math.PI / 2 + th0); ctx.stroke(); ctx.globalAlpha = 1;
        // droite d'action du poids (verticale de M) et bras de levier (horizontale depuis O)
        ctx.beginPath(); ctx.moveTo(mx, Math.min(oy, my) - 26); ctx.lineTo(mx, Math.max(oy, my) + 50); ctx.stroke(); ctx.setLineDash([]);
        if(d * Rp / l > 3){ ctx.strokeStyle = C.green; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(mx, oy); ctx.stroke(); gr(ctx, C, 'd', (ox + mx) / 2, oy - 12, C.green, 'center'); }
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox - 22, oy - 4); ctx.lineTo(ox + 22, oy - 4); ctx.stroke();
        ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(mx, my); ctx.stroke();
        point(ctx, ox, oy, 4, C.ink); gr(ctx, C, 'O', ox - 14, oy + 12, C.ink, 'right');
        if(Math.abs(th) > 0.08){ ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ox, oy, 34, Math.PI / 2, Math.PI / 2 - th, th > 0); ctx.stroke(); gr(ctx, C, 'θ', ox + 46 * Math.sin(th / 2), oy + 46 * Math.cos(th / 2), C.ink, 'center'); }
        point(ctx, mx, my, 9, T.chap);
        // poids, tension, vitesse
        I.fleche(ctx, mx, my, mx, my + 46, C.accent, 2.4, 9); gr(ctx, C, 'P', mx + 8, my + 40, C.accent);
        const lT = Math.max(10, Math.min(0.8 * Rp, 46 * Tn / (m * g)));
        if(Tn > 1e-3){ I.fleche(ctx, mx, my, mx - lT * Math.sin(th), my - lT * Math.cos(th), C.ink, 2, 8); gr(ctx, C, 'T', mx - lT * Math.sin(th) + 8, my - lT * Math.cos(th) + 10, C.ink); }
        const vv = l * w, kv = 50 / Math.sqrt(g * l);
        if(Math.abs(vv) > 0.02) I.fleche(ctx, mx, my, mx + kv * vv * Math.cos(th), my - kv * vv * Math.sin(th), C.accent2, 2.4, 9);
        // sens de rotation produit par le poids, au-dessus de O
        if(Math.abs(M) > 1e-3) arcFleche(ctx, ox, oy, 28, M > 0 ? Math.PI / 2 - 0.9 : Math.PI / 2 + 0.9, M > 0 ? Math.PI / 2 + 0.9 : Math.PI / 2 - 0.9, C.accent);
        if(!N){
          const gx = lc + 64, gl = W - gx - 16, h2 = (H - 130) / 2;
          const Lmax = 1.15 * m * l * l * Math.sqrt(2 * g * (1 - Math.cos(th0)) / l), Mmax = 1.15 * m * g * l * (th0 > Math.PI / 2 ? 1 : Math.sin(th0));
          const G1 = I.graphe(T, { x: gx, y: 52, l: gl, h: h2 }, { xmin: 0, xmax: pc.T, ymin: -Lmax, ymax: Lmax, nx: 4, ny: 2, fmtX: q => nb(q, 2), fmtY: q => nb(q, 2) });
          titre(ctx, C, G1, 'L_z', '(kg·m²/s)');
          const G2 = I.graphe(T, { x: gx, y: 52 + h2 + 58, l: gl, h: h2 }, { xmin: 0, xmax: pc.T, ymin: -Mmax, ymax: Mmax, nx: 4, ny: 2, fmtX: q => nb(q, 2), fmtY: q => nb(q, 2), titreX: 't (s)' });
          titre(ctx, C, G2, 'M_z', '(N·m)');
          texteG(ctx, C, 'moment du poids', gx + 8, G2.cadre.y + 14, C.accent);
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = T.chap; ctx.beginPath(); for(let k = 0; k <= pc.N; k++){ const q = pc.T * k / pc.N, y = m * l * l * pc.w[k]; k ? ctx.lineTo(G1.X(q), G1.Y(y)) : ctx.moveTo(G1.X(q), G1.Y(y)); } ctx.stroke();
          ctx.strokeStyle = C.accent; ctx.beginPath(); for(let k = 0; k <= pc.N; k++){ const q = pc.T * k / pc.N, y = -m * g * l * Math.sin(pc.th[k]); k ? ctx.lineTo(G2.X(q), G2.Y(y)) : ctx.moveTo(G2.X(q), G2.Y(y)); } ctx.stroke();
          const ph = ((tc % pc.T) + pc.T) % pc.T, dl = 0.09 * pc.T;
          // tangente à L_z(t) : sa pente est M_z (théorème du moment cinétique)
          ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G1.X(ph - dl), G1.Y(L - M * dl)); ctx.lineTo(G1.X(ph + dl), G1.Y(L + M * dl)); ctx.stroke();
          ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G1.X(ph), G1.cadre.y); ctx.lineTo(G2.X(ph), G2.cadre.y + G2.cadre.h); ctx.stroke(); ctx.setLineDash([]);
          point(ctx, G1.X(ph), G1.Y(L), 4.5, C.ink); point(ctx, G2.X(ph), G2.Y(M), 4.5, C.ink);
          { const yt = 52 + h2 - 12, lm = gr(ctx, C, 'M_z', gx + gl - 6, yt, C.green, 'right'); texteG(ctx, C, 'tangente : pente = ', gx + gl - 8 - lm, yt, C.green, 'right'); }
        }
        badge('Théorème du moment cinétique : dL_z/dt = M_z(P) = −m g ℓ sin θ ; la tension passe par O, son moment est nul');
        info([['Angle θ', nb(th / RAD, 1) + '°'], ['Moment cinétique L_z = m ℓ² dθ/dt', nb(L, 3) + ' kg·m²/s'], ['Bras de levier du poids d = ℓ |sin θ|', nb(d, 2) + ' m'], ['Moment du poids M_z = −m g ℓ sin θ', nb(M, 3) + ' N·m'], ['Période T (petites oscillations : T₀ = 2π √(ℓ/g))', nb(pc.T, 2) + ' s (T₀ = ' + nb(pc.T0, 2) + ' s)']]);
        if(t > 1e4) t = 0;
        dessiner.etat = { mode, th, L, M, d, T: pc.T, T0: pc.T0 };
      }
    }
    window.drawMcin = dessiner;

    document.querySelectorAll('#mcin-simu [data-mcin-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mcinMode; t = 0;
      document.querySelectorAll('#mcin-simu [data-mcin-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#mcin-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
