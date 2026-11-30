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

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('mcin-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'rectiligne', t = 0;
    const P = {}, m = 0.2;
    const CTRL = { rectiligne: ['b', 'v', 'anim'], palet: ['v', 'u', 'anim'], enroulement: ['v', 'R', 'anim'] };
    const TOUS = ['b', 'v', 'u', 'R', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('b-val').textContent = nb(P.b, 2) + ' m'; $('v-val').textContent = nb(P.v, 2) + ' m/s'; $('u-val').textContent = nb(100 * P.u, 1) + ' cm/s'; $('R-val').textContent = nb(100 * P.R, 0) + ' cm'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const texteG = (ctx, C, s, x, y, c, al) => { ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T;

      if(mode === 'rectiligne'){
        // droite y = b, parcourue à la vitesse v ; positions à Δt égaux : triangles de même aire b v Δt / 2
        const b = P.b, v = P.v, xm = 1.6, tm = 2 * xm / v, tc = P.anim ? t % (tm * 1.05) : 0.65 * tm, x = -xm + v * Math.min(tc, tm);
        const s = Math.min((W - 40) / (2 * xm), (H - 80) / 1.3), ox = W / 2, oy = H - 50, X = u => ox + s * u, Y = u => oy - s * u;
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(-xm), Y(b)); ctx.lineTo(X(xm), Y(b)); ctx.stroke(); ctx.setLineDash([]);
        const dt = 0.4 / v * 1, n = Math.floor(2 * xm / (v * dt));
        for(let k = 0; k < n; k++){ const x1 = -xm + v * dt * k, x2 = x1 + v * dt; if(x2 > x) break;
          ctx.fillStyle = k % 2 ? C.accent2 : T.chap; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(x1), Y(b)); ctx.lineTo(X(x2), Y(b)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(0), Y(b)); ctx.stroke(); texteG(ctx, C, 'b', X(0) + 6, Y(b / 2), C.green);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(0), Y(0), 5, 0, TAU); ctx.fill(); texteG(ctx, C, 'O', X(0) + 8, Y(0) + 12);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(x), Y(b)); ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X(x), Y(b), 7, 0, TAU); ctx.fill();
        I.fleche(ctx, X(x), Y(b), X(x) + 40 * Math.min(2, v), Y(b), C.accent2, 2.4, 9);
        const r = Math.hypot(x, b), thp = v * b / (r * r);
        texteG(ctx, C, 'Triangles colorés : aires balayées en des durées égales (toutes égales)', 14, 18, C.muted);
        badge('Mouvement rectiligne uniforme : L = m v b reste constant, la loi des aires s\'applique');
        info([['Moment cinétique L = m v b (m = 0,2 kg)', nb(m * v * b, 3) + ' kg·m²/s'], ['Distance r = OM', nb(r, 2) + ' m'], ['Vitesse angulaire θ̇ = v b / r²', nb(thp, 2) + ' rad/s'], ['Aire balayée par seconde (vitesse aréolaire)', nb(v * b / 2, 3) + ' m²/s'], ['Remarque', 'θ̇ varie, mais r² θ̇ reste constant']]);
        if(t > tm * 1.05) t = 0;
        dessiner.etat = { mode, L: m * v * b };
      }

      if(mode === 'palet'){
        // r(t) = r₀ − u t jusqu'à r_min ; v_θ = C/r (C = r₀ v₀), ṙ = −u ; trajectoire en spirale
        const r0 = 0.5, rmin = 0.08, v0 = P.v, u = P.u, Cst = r0 * v0, tf = (r0 - rmin) / u, tc = P.anim ? Math.min(t, tf) : 0.7 * tf;
        const rr = s => r0 - u * Math.min(s, tf), thAt = s => { // θ(s) = ∫ C/r² = C/u (1/r − 1/r₀)
          const ss = Math.min(s, tf); let th = Cst / u * (1 / rr(ss) - 1 / r0); if(s > tf) th += Cst / (rmin * rmin) * (s - tf); return th; };
        const lc = W < 600 ? W : W * 0.55, s = Math.min(lc - 40, H - 60) / (2 * r0 * 1.1), ox = lc / 2, oy = H / 2 + 10;
        ctx.fillStyle = C.grid; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(ox, oy, s * r0 * 1.08, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1.8; ctx.beginPath(); for(let i = 0; i <= 600; i++){ const q = tc * i / 600, r = rr(q), a = thAt(q); i ? ctx.lineTo(ox + s * r * Math.cos(a), oy - s * r * Math.sin(a)) : ctx.moveTo(ox + s * r * Math.cos(a), oy - s * r * Math.sin(a)); } ctx.stroke();
        const r = rr(tc), a = thAt(tc), px = ox + s * r * Math.cos(a), py = oy - s * r * Math.sin(a), vt = Cst / r, vr = tc < tf ? -u : 0;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ox, oy, 4, 0, TAU); ctx.fill();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(px, py, 8, 0, TAU); ctx.fill();
        const vx = vr * Math.cos(a) - vt * Math.sin(a), vy = vr * Math.sin(a) + vt * Math.cos(a), kv = 22;
        I.fleche(ctx, px, py, px + kv * vx, py - kv * vy, C.accent2, 2.4, 9);
        if(W >= 600){
          // à droite : v(r) et Ec(r) ; point courant
          const g = { x: lc + 50, y: 40, l: W - lc - 66, h: H - 90 }, vmax = Cst / rmin * 1.05;
          const G = I.graphe(T, g, { xmin: 0, xmax: r0, ymin: 0, ymax: vmax, nx: 5, ny: 4, fmtX: v => nb(v, 1), fmtY: v => nb(v, 1), titreY: 'vitesse (m/s)', titreX: 'r (m)' });
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const q = rmin + (r0 - rmin) * i / 200; i ? ctx.lineTo(G.X(q), G.Y(Cst / q)) : ctx.moveTo(G.X(q), G.Y(Cst / q)); } ctx.stroke();
          ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(r), G.Y(vt), 5, 0, TAU); ctx.fill();
          texteG(ctx, C, 'v = C / r (C = r₀ v₀)', g.x + g.l - 8, g.y + 14, C.muted, 'right');
        }
        const Ec0 = m * v0 * v0 / 2, Ec = m * (vt * vt + vr * vr) / 2;
        badge('Force centrale (tension vers O) : le moment cinétique se conserve, le palet accélère');
        info([['Moment cinétique m r v (conservé)', nb(m * Cst, 3) + ' kg·m²/s'], ['Rayon r', nb(r, 3) + ' m'], ['Vitesse orthoradiale C/r', nb(vt, 2) + ' m/s'], ['Énergie cinétique', nb(Ec, 3) + ' J (départ ' + nb(Ec0, 3) + ' J)'], ['Travail fourni par la main (via le fil)', nb(Ec - Ec0, 3) + ' J']]);
        if(t > tf + 4) t = 0;
        dessiner.etat = { mode, Lz: m * Cst, Ec };
      }

      if(mode === 'enroulement'){
        // fil enroulé sur un poteau de rayon R : ℓ² = ℓ₀² − 2 R v t, φ̇ = v/ℓ ; M = R e(φ) + ℓ (−sin φ, cos φ)
        const R = P.R, v = P.v, l0 = 1, tf = (l0 * l0 - 0.02 * 0.02) / (2 * R * v), tc = P.anim ? Math.min(t, tf) : 0.7 * tf;
        const ell = s => Math.sqrt(Math.max(4e-4, l0 * l0 - 2 * R * v * s)), phi = s => (l0 - ell(s)) / R;   // dℓ = −R dφ
        const pos = s => { const p = phi(s), l = ell(s); return [R * Math.cos(p) - l * Math.sin(p), R * Math.sin(p) + l * Math.cos(p)]; };
        const lc = W < 600 ? W : W * 0.55, sc = Math.min(lc - 40, H - 60) / (2 * (l0 + R) * 1.05), ox = lc / 2, oy = H / 2 + 10;
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(ox, oy, Math.max(3, sc * R), 0, TAU); ctx.fill();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1.8; ctx.beginPath(); for(let i = 0; i <= 800; i++){ const q = tc * i / 800, p = pos(q); i ? ctx.lineTo(ox + sc * p[0], oy - sc * p[1]) : ctx.moveTo(ox + sc * p[0], oy - sc * p[1]); } ctx.stroke();
        const p = pos(tc), ph = phi(tc), Tx = R * Math.cos(ph), Ty = R * Math.sin(ph), l = ell(tc);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ox + sc * Tx, oy - sc * Ty); ctx.lineTo(ox + sc * p[0], oy - sc * p[1]); ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(ox + sc * p[0], oy - sc * p[1], 8, 0, TAU); ctx.fill();
        // vitesse : perpendiculaire au fil, −(cos φ, sin φ) × v
        I.fleche(ctx, ox + sc * p[0], oy - sc * p[1], ox + sc * p[0] - 40 * Math.cos(ph), oy - sc * p[1] + 40 * Math.sin(ph), C.accent2, 2.4, 9);
        if(W >= 600){
          const g = { x: lc + 50, y: 40, l: W - lc - 66, h: H - 90 };
          const G = I.graphe(T, g, { xmin: 0, xmax: tf, ymin: 0, ymax: 1.15, nx: 4, ny: 2, fmtX: q => nb(q, 1) + ' s', fmtY: q => nb(q, 1), titreY: 'rapport à la valeur initiale', titreX: 't' });
          ctx.strokeStyle = C.accent; ctx.lineWidth = 2.2; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const q = tf * i / 200; i ? ctx.lineTo(G.X(q), G.Y(ell(q) / l0)) : ctx.moveTo(G.X(q), G.Y(ell(q) / l0)); } ctx.stroke();
          ctx.strokeStyle = C.green; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(1)); ctx.lineTo(G.X(tf), G.Y(1)); ctx.stroke();
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G.X(tc), G.Y(l / l0), 4, 0, TAU); ctx.fill();
          texteG(ctx, C, 'énergie cinétique (constante)', g.x + 8, G.Y(1) - 12, C.green); texteG(ctx, C, 'moment cinétique L = m v ℓ', g.x + 8, G.Y(0.35), C.accent);
        }
        badge('La tension n\'est pas dirigée vers O : L diminue ; elle est perpendiculaire à v : Ec se conserve', 'critique');
        info([['Vitesse (constante)', nb(v, 2) + ' m/s'], ['Longueur libre ℓ du fil', nb(l, 3) + ' m'], ['Moment cinétique par rapport à l\'axe m v ℓ', nb(m * v * l, 3) + ' kg·m²/s'], ['Énergie cinétique (conservée)', nb(m * v * v / 2, 3) + ' J'], ['Durée totale ℓ₀²/(2 R v)', nb(tf, 2) + ' s']]);
        if(t > tf + 3) t = 0;
        dessiner.etat = { mode, l, tf };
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
