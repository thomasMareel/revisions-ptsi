/* ===== Électrostatique, 2ᵉ année (estat2a, préfixe es2) =====
   Schémas interactifs du cours (§4 lignes de champ et équipotentielles, §5 sphère de Gauss en 3D,
   §6 cylindre de Gauss en 3D) et simulateur « Théorème de Gauss et distributions symétriques ».
   Socle : chapitres/interactif/commun.js. docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, K = I.K, EPS0 = I.EPS0, TAU = 2 * Math.PI;
  const nbS = (x, d) => nb(x, d).replace(/^(?=\d)/, '+');

  /* ================= Schémas du cours ================= */

  /* §4 — lignes de champ et équipotentielles de deux charges q₁ = +q et q₂ = k·q */
  I.figure('es2-lignes', {
    titre: 'Lignes de champ et équipotentielles de deux charges ponctuelles',
    vue: [560, 340], vueEtroite: [360, 380],
    reglages: [{ id: 'k', lib: 'Charge q₂ (en unités de q₁ = +q)', min: -2, max: 2, pas: 0.5, val: 1, fmt: v => nbS(v, 1) + ' q' }],
    dessiner(f){
      const { P, el } = f, q = [[-1, 0, 1], [1, 0, P.k]].filter(c => c[2] !== 0);
      const Xm = f.etroit ? 3 : 4.2, ech = f.W / (2 * Xm), Ym = f.H / 2 / ech;
      const X = x => f.W / 2 + x * ech, Y = y => f.H / 2 - y * ech;
      const EV = (x, y) => { let ex = 0, ey = 0, v = 0; for(const c of q){ const dx = x - c[0], dy = y - c[1], r2 = dx * dx + dy * dy, r = Math.sqrt(r2); if(r < 1e-6) continue; ex += c[2] * dx / (r2 * r); ey += c[2] * dy / (r2 * r); v += c[2] / r; } return [ex, ey, v]; };
      // équipotentielles (pas constant), en tirets
      const ni = 110, nj = Math.round(ni * f.H / f.W), g = [];
      for(let j = 0; j < nj; j++){ const l = []; for(let i = 0; i < ni; i++) l.push(EV(-Xm + 2 * Xm * i / (ni - 1), Ym - 2 * Ym * j / (nj - 1))[2]); g.push(l); }
      const niv = []; for(let v = -3; v <= 3.001; v += 0.5) if(Math.abs(v) > 1e-9 || P.k < 0) niv.push(v);
      const ch = I.cheminSVG();
      I.isolignes(ch, g, niv, i => X(-Xm + 2 * Xm * i / (ni - 1)), j => Y(Ym - 2 * Ym * j / (nj - 1)));
      el('path', { d: ch.d, class: 'sk-axis', 'stroke-width': 1 });
      // lignes de champ, en nombre proportionnel à |q|
      const F = (x, y) => { const e = EV(x, y); return [e[0], e[1]]; };
      const dehors = (x, y) => Math.abs(x) > Xm || Math.abs(y) > Ym;      // arrêt au bord du dessin
      const sur = (x, y, s) => q.some(c => Math.sign(c[2]) === s && Math.hypot(x - c[0], y - c[1]) < 0.08);
      const ligne = pts => {
        if(pts.length < 2) return;
        el('polyline', { points: I.pts(pts.map(p => [X(p[0]), Y(p[1])])), class: 'sk-chap', 'stroke-width': 1.4 });
        const m = Math.floor(pts.length * 0.45), a = pts[m], b = pts[Math.min(pts.length - 1, m + 2)];
        const ax = X(a[0]), ay = Y(a[1]), L = Math.hypot(X(b[0]) - ax, Y(b[1]) - ay) || 1, ux = (X(b[0]) - ax) / L, uy = (Y(b[1]) - ay) / L;
        el('polygon', { points: I.pts([[ax + ux * 5, ay + uy * 5], [ax - ux * 4 - uy * 4, ay - uy * 4 + ux * 4], [ax - ux * 4 + uy * 4, ay - uy * 4 - ux * 4]]), class: 'fl-chap' });
      };
      for(const c of q.filter(c => c[2] > 0)){ const n = Math.round(10 * c[2]); for(let k = 0; k < n; k++){ const a = TAU * (k + 0.5) / n; ligne(I.ligneChamp(F, c[0] + 0.05 * Math.cos(a), c[1] + 0.05 * Math.sin(a), 1, 0.025, 900, (x, y) => dehors(x, y) || sur(x, y, -1))); } }
      for(const c of q.filter(c => c[2] < 0)){ const n = Math.round(10 * -c[2]); for(let k = 0; k < n; k++){ const a = TAU * (k + 0.5) / n; const pts = I.ligneChamp(F, c[0] + 0.05 * Math.cos(a), c[1] + 0.05 * Math.sin(a), -1, 0.025, 900, (x, y) => dehors(x, y) || sur(x, y, 1)); const fin = pts[pts.length - 1]; if(!sur(fin[0], fin[1], 1)) ligne(pts.reverse()); } }
      q.forEach(c => {
        el('circle', { cx: X(c[0]), cy: Y(c[1]), r: 8, class: c[2] > 0 ? 'fl-accent' : 'fl-accent2' });
        I.texte(f.svg, X(c[0]), Y(c[1]) + 4.5, c[2] > 0 ? '+' : '−', { 'text-anchor': 'middle', class: 'lab-b', fill: 'var(--sheet)' });
      });
      const lg = f.etroit ? ['lignes de champ (orientées)', 'traits fins : équipotentielles'] : ['lignes de champ (orientées) · traits fins : équipotentielles'];
      el('rect', { x: 4, y: f.H - 8 - 18 * lg.length, width: f.etroit ? 214 : 400, height: 18 * lg.length + 4, rx: 4, class: 'fl-paper', opacity: 0.9 });
      lg.forEach((t, i) => I.texte(f.svg, 10, f.H - 10 - 18 * (lg.length - 1 - i), t, { class: 'lab-muted' }));
      return {};
    }
  });

  /* §5 — sphère de Gauss et charge ponctuelle : flux q/ε₀ si la charge est intérieure, nul sinon */
  I.figure('es2-gauss', {
    titre: 'Sphère de Gauss et charge ponctuelle intérieure ou extérieure',
    vue: [560, 340], vueEtroite: [360, 330],
    troisD: { az: -28, el: 16, f: 105, fEtroit: 66 },
    reglages: [{ id: 'd', lib: 'Distance de la charge au centre (en rayons R)', min: 0, max: 2.2, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) + ' R' }],
    dessiner(f){
      const { P } = f, prims = [], qp = [P.d, 0, 0];
      // sphère : parallèles et méridiens
      for(let k = -2; k <= 2; k++){ const lat = k * Math.PI / 6, pts = []; for(let a = 0; a <= TAU + 1e-9; a += TAU / 48) pts.push([Math.cos(lat) * Math.cos(a), Math.sin(lat), Math.cos(lat) * Math.sin(a)]); prims.push({ k: 'ligne', pts, c: 'axis', l: 1, pas: 4 }); }
      for(let m = 0; m < 6; m++){ const lo = m * Math.PI / 6, pts = []; for(let t = 0; t <= TAU + 1e-9; t += TAU / 48) pts.push([Math.cos(t) * Math.cos(lo), Math.sin(t), Math.cos(t) * Math.sin(lo)]); prims.push({ k: 'ligne', pts, c: 'axis', l: 1, pas: 4 }); }
      // champ de la charge en des points de la sphère, flèche le long de E (longueur bornée)
      let flux = 0;
      const nu = 40, np = 80;
      for(let i = 0; i < nu; i++) for(let j = 0; j < np; j++){
        const u = -1 + (2 * i + 1) / nu, s = Math.sqrt(1 - u * u), p = TAU * (j + 0.5) / np, n = [s * Math.cos(p), u, s * Math.sin(p)];
        const d = [n[0] - qp[0], n[1] - qp[1], n[2] - qp[2]], r = Math.hypot(d[0], d[1], d[2]);
        flux += (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / (r * r * r) * (2 / nu) * (TAU / np);
      }
      flux /= 4 * Math.PI;                                   // en unités de q/ε₀
      for(const u of [-0.75, -0.25, 0.25, 0.75]) for(let j = 0; j < 8; j++){
        const s = Math.sqrt(1 - u * u), p = TAU * (j + 0.25 * (u + 1)) / 8, n = [s * Math.cos(p), u, s * Math.sin(p)];
        const d = [n[0] - qp[0], n[1] - qp[1], n[2] - qp[2]], r = Math.hypot(d[0], d[1], d[2]), L = Math.min(0.5, 0.12 / (r * r));
        const sortant = d[0] * n[0] + d[1] * n[1] + d[2] * n[2] > 0;
        prims.push({ k: 'seg', a: n, b: [n[0] + d[0] / r * L, n[1] + d[1] / r * L, n[2] + d[2] / r * L], c: sortant ? 'accent' : 'accent2', l: 1.6, fleche: true, tete: 6 });
      }
      prims.push({ k: 'pt', p: qp, r: 7, c: 'accent', dz: 0.05 }, { k: 'txt', p: [qp[0], qp[1] + 0.16, qp[2]], t: 'q', c: 'accent', it: true, gras: true, ancre: 'middle' });
      prims.push({ k: 'seg', a: [0, 0, 0], b: [0, 0, 1], c: 'muted', l: 1, tiret: true }, { k: 'txt', p: [0, -0.12, 0.6], t: 'R', c: 'muted', it: true, ancre: 'middle' });
      f.scene(prims);
      const dedans = P.d < 1 - 1e-6, bord = Math.abs(P.d - 1) < 1e-6;
      I.texte(f.svg, 12, 22, 'flux calculé : Φ = ' + nb(Math.abs(flux) < 5e-4 ? 0 : flux, 3) + ' × q/ε₀', { class: 'lab-b' });
      I.texte(f.svg, 12, 42, bord ? 'charge sur la surface : cas limite (moitié du flux)' : dedans ? 'charge intérieure : Φ = q/ε₀' : 'charge extérieure : ce qui entre ressort, Φ = 0', { class: 'lab-muted' });
      I.texte(f.svg, f.W - 12, f.H - 12, 'rouge : E sortant · bleu : E entrant', { class: 'lab-muted', 'text-anchor': 'end' });
      return {};
    }
  });

  /* §6 — cylindre infini chargé et cylindre de Gauss : E radial, flux nul à travers les bases */
  I.figure('es2-cyl', {
    titre: 'Cylindre infini uniformément chargé et cylindre de Gauss coaxial',
    vue: [560, 340], vueEtroite: [360, 340],
    troisD: { az: -25, el: 20, f: 82, fEtroit: 56 },
    reglages: [
      { id: 'r', lib: 'Rayon r du cylindre de Gauss (en rayons R)', min: 0.2, max: 2.4, pas: 0.05, val: 1.6, fmt: v => nb(v, 2) + ' R' },
      { id: 'surf', lib: 'Charge en surface (cylindre creux)', type: 'case', val: false }
    ],
    dessiner(f){
      const { P } = f, prims = [], R = 0.7, r = P.r * R, H = 1.7, h = 0.75;
      const Er = rr => rr < R ? (P.surf ? 0 : rr / R) : R / rr;       // en unités de E(R)
      const cercle = (rr, y, c, tiret, l) => { const pts = []; for(let a = 0; a <= TAU + 1e-9; a += TAU / 48) pts.push([rr * Math.cos(a), y, rr * Math.sin(a)]); prims.push({ k: 'ligne', pts, c, l: l || 1.2, tiret, pas: 4 }); };
      // cylindre chargé (axe vertical), coupé en haut et en bas (infini en réalité)
      cercle(R, H, 'chap', false, 1.6); cercle(R, -H, 'chap', false, 1.6);
      for(let m = 0; m < 8; m++){ const a = TAU * m / 8; prims.push({ k: 'seg', a: [R * Math.cos(a), -H, R * Math.sin(a)], b: [R * Math.cos(a), H, R * Math.sin(a)], c: 'chap', l: 1 }); }
      prims.push({ k: 'seg', a: [0, -H - 0.4, 0], b: [0, H + 0.4, 0], c: 'muted', l: 1, tiret: true });
      // cylindre de Gauss
      cercle(r, h, 'ink', true); cercle(r, -h, 'ink', true);
      for(let m = 0; m < 4; m++){ const a = TAU * m / 4 + 0.4; prims.push({ k: 'seg', a: [r * Math.cos(a), -h, r * Math.sin(a)], b: [r * Math.cos(a), h, r * Math.sin(a)], c: 'ink', l: 1, tiret: true }); }
      const e = Er(r), L = 0.55 * e;
      if(L > 0.01) for(const y of [-h * 0.6, 0, h * 0.6]) for(let m = 0; m < 10; m++){ const a = TAU * (m + (y > 0 ? 0.5 : 0)) / 10, c = Math.cos(a), s = Math.sin(a); prims.push({ k: 'seg', a: [r * c, y, r * s], b: [(r + L) * c, y, (r + L) * s], c: 'accent', l: 1.8, fleche: true, tete: 7 }); }
      // sur une base : E est parallèle à la base (flux nul)
      if(L > 0.01) prims.push({ k: 'seg', a: [r * 0.5, h, 0], b: [r * 0.5 + L, h, 0], c: 'accent', l: 1.4, fleche: true, tete: 6 });
      prims.push({ k: 'txt', p: [r + L + 0.12, 0, 0], t: 'E', c: 'accent', gras: true }, { k: 'txt', p: [R * 0.7, H + 0.22, 0], t: 'R', c: 'chap', it: true });
      f.scene(prims);
      I.texte(f.svg, 12, 22, 'E(r) / E(R) = ' + nb(e, 2) + (r < R ? (P.surf ? ' (creux : aucune charge intérieure)' : ' (∝ r à l\'intérieur)') : ' (∝ 1/r à l\'extérieur)'), { class: 'lab-b' });
      I.texte(f.svg, 12, 42, 'flux à travers les bases : nul (E parallèle aux bases)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('es2-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'gauss', pos = [[-1.5, 1], [2, -1.5], [6, 2.2]], prise = null, vueG = null;
    const v = I.vue3D({ az: -30, el: 18 });
    const P = {};
    const CTRL = { gauss: ['q1', 'q2', 'q3', 'R'], boule: ['Q', 'a', 'r', 'surf', 'az', 'el'], cyl: ['lam', 'a', 'r', 'surf', 'az', 'el'], plan: ['sig', 'r', 'cond', 'e', 'az', 'el'] };
    function lire(){
      ['q1', 'q2', 'q3', 'R', 'Q', 'lam', 'sig', 'a', 'r', 'e', 'az', 'el'].forEach(k => { P[k] = +$(k).value; });
      ['surf', 'cond'].forEach(k => { P[k] = $(k).checked; $(k + '-val').textContent = P[k] ? 'oui' : 'non'; });
      ['q1', 'q2', 'q3'].forEach(k => { $(k + '-val').textContent = nbS(P[k], 1) + ' nC'; });
      $('R-val').textContent = nb(P.R, 1) + ' cm'; $('Q-val').textContent = nb(P.Q, 0) + ' nC'; $('lam-val').textContent = nb(P.lam, 0) + ' nC/m';
      $('sig-val').textContent = nb(P.sig, 0) + ' nC/m²'; $('a-val').textContent = nb(P.a, 1) + ' cm'; $('r-val').textContent = nb(P.r, 1) + ' cm'; $('e-val').textContent = nb(P.e, 1) + ' cm';
      $('az-val').textContent = nb(P.az, 0) + '°'; $('el-val').textContent = nb(P.el, 0) + '°';
      $('r-lab').textContent = mode === 'plan' ? 'Demi-hauteur z de la surface de Gauss' : 'Rayon r de la surface de Gauss';
      v.az = P.az; v.el = P.el;
    }
    const info = l => { for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } };
    const badge = t => { $('badge').textContent = t; };

    // ---------- théorème de Gauss : charges dans le plan, sphère centrée en O ----------
    function gauss(T){
      const { ctx, W, H, C } = T;
      const Xm = 9, ech = W / (2 * Xm), Ym = H / 2 / ech, X = x => W / 2 + x * ech, Y = y => H / 2 - y * ech;
      vueG = { ech, W, H, X, Y };
      const ch = pos.map((p, i) => ({ x: p[0], y: p[1], q: [P.q1, P.q2, P.q3][i] })).filter(c => c.q !== 0);
      const E = (x, y, z) => { let e = [0, 0, 0]; for(const c of ch){ const d = [(x - c.x) * 0.01, (y - c.y) * 0.01, z * 0.01], r = Math.hypot(d[0], d[1], d[2]); if(r < 1e-6) continue; const k = K * c.q * 1e-9 / (r * r * r); e[0] += k * d[0]; e[1] += k * d[1]; e[2] += k * d[2]; } return e; };
      const Vp = (x, y) => { let s = 0; for(const c of ch){ const r = Math.hypot(x - c.x, y - c.y) * 0.01; if(r > 1e-6) s += K * c.q * 1e-9 / r; } return s; };
      // carte et lignes (dans le plan)
      const ni = Math.min(140, Math.round(W / 4)), nj = Math.round(ni * H / W), g = [];
      let vref = 1; ch.forEach(c => { vref = Math.max(vref, K * Math.abs(c.q) * 1e-9 / 0.012); });
      for(let j = 0; j < nj; j++){ const l = []; for(let i = 0; i < ni; i++){ const vv = Vp(-Xm + 2 * Xm * i / (ni - 1), Ym - 2 * Ym * j / (nj - 1)); l.push(Math.max(-vref, Math.min(vref, vv))); } g.push(l); }
      I.carte(ctx, g, vref, i => X(-Xm + 2 * Xm * i / (ni - 1)), j => Y(Ym - 2 * Ym * j / (nj - 1)), 0.22);
      ctx.strokeStyle = T.chap; ctx.lineWidth = 1.3;
      const F = (x, y) => { const e = E(x, y, 0); return [e[0], e[1]]; };
      const dehors = (x, y) => Math.abs(x) > Xm + 0.5 || Math.abs(y) > Ym + 0.5;
      const pres = (x, y, s) => ch.some(c => Math.sign(c.q) === s && Math.hypot(x - c.x, y - c.y) < 0.25);
      const trace = pts => { if(pts.length < 2) return; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); };
      ch.filter(c => c.q > 0).forEach(c => { const n = Math.max(4, Math.round(4 * c.q)); for(let k = 0; k < n; k++){ const a = TAU * (k + 0.5) / n; trace(I.ligneChamp(F, c.x + 0.22 * Math.cos(a), c.y + 0.22 * Math.sin(a), 1, 0.08, 1200, (x, y) => dehors(x, y) || pres(x, y, -1))); } });
      ch.filter(c => c.q < 0).forEach(c => { const n = Math.max(4, Math.round(-4 * c.q)); for(let k = 0; k < n; k++){ const a = TAU * (k + 0.5) / n; const pts = I.ligneChamp(F, c.x + 0.22 * Math.cos(a), c.y + 0.22 * Math.sin(a), -1, 0.08, 1200, (x, y) => dehors(x, y) || pres(x, y, 1)); const fn = pts[pts.length - 1]; if(!pres(fn[0], fn[1], 1)) trace(pts); } });
      // sphère de Gauss (cercle équatorial)
      ctx.fillStyle = __CVA('ink', 0.04); ctx.beginPath(); ctx.arc(X(0), Y(0), P.R * ech, 0, TAU); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.ink; ctx.font = 'italic 14px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('Σ', X(0) + P.R * ech * 0.72 + 4, Y(0) - P.R * ech * 0.72);
      // flux numérique sur la sphère (64 × 128 éléments d'aire égale)
      let flux = 0, Qint = 0;
      const R = P.R, nu = 64, np = 128, dS = (2 / nu) * (TAU / np) * Math.pow(R * 0.01, 2);
      for(let i = 0; i < nu; i++){ const u = -1 + (2 * i + 1) / nu, s = Math.sqrt(1 - u * u); for(let j = 0; j < np; j++){ const p = TAU * (j + 0.5) / np, n = [s * Math.cos(p), s * Math.sin(p), u], e = E(R * n[0], R * n[1], R * n[2]); flux += (e[0] * n[0] + e[1] * n[1] + e[2] * n[2]) * dS; } }
      ch.forEach(c => { if(Math.hypot(c.x, c.y) < R) Qint += c.q; });
      // charges
      ch.forEach(c => {
        const dedans = Math.hypot(c.x, c.y) < R;
        ctx.fillStyle = c.q > 0 ? C.accent : C.accent2; ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), 11, 0, TAU); ctx.fill();
        if(dedans){ ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), 14, 0, TAU); ctx.stroke(); }
        ctx.fillStyle = C.paper; ctx.font = '700 15px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.q > 0 ? '+' : '−', X(c.x), Y(c.y) + 1);
      });
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      ctx.fillText('glisse les charges ; cercle cerné : charge intérieure', W - 10, H - 8);
      const theo = Qint * 1e-9 / EPS0;
      badge(Math.abs(flux - theo) <= 0.02 * Math.max(Math.abs(theo), 50) ? 'Flux = charge intérieure / ε₀ : les charges extérieures ne comptent pas' : 'Charge sur la surface : cas limite');
      info([['Charge intérieure Q_int', nbS(Qint, 1) + ' nC'], ['Q_int / ε₀', I.sci(theo, 3) + ' V·m'], ['Flux calculé sur la sphère', I.sci(flux, 3) + ' V·m'],
        ['Charges extérieures', ch.filter(c => Math.hypot(c.x, c.y) >= R).length + ' (flux total nul)'], ['Rayon de la sphère', nb(R, 1) + ' cm']]);
    }

    // ---------- distributions symétriques en 3D + graphes E et V ----------
    function distrib(T){
      const { ctx, W, H, C } = T;
      const compact = W < 560, h3 = Math.round(H * 0.58);
      v.cx = W / 2; v.cy = h3 / 2 + 8; v.f = Math.min(W / 5.2, h3 / 2.8); v.D = 9;
      const prims = [], a = P.a, rG = P.r;
      let E, V, rmax, xlab, Etxt, Vtxt, Eth, badgeTxt;
      const cercle = (rr, y, c, tiret, l) => { const pts = []; for(let t = 0; t <= TAU + 1e-9; t += TAU / 56) pts.push([rr * Math.cos(t), y, rr * Math.sin(t)]); prims.push({ k: 'ligne', pts, c, l: l || 1.2, tiret, pas: 4 }); };
      const S = 1 / 4.6;                         // 4,6 cm → 1 unité de la scène
      if(mode === 'boule'){
        const Q = P.Q * 1e-9, R = a * 0.01;
        E = r => { r *= 0.01; return r < R ? (P.surf ? 0 : K * Q * r / (R * R * R)) : K * Q / (r * r); };
        V = r => { r *= 0.01; return r < R ? (P.surf ? K * Q / R : K * Q * (3 * R * R - r * r) / (2 * R * R * R)) : K * Q / r; };
        rmax = 12; xlab = 'r (cm)';
        for(let k = -2; k <= 2; k++){ const lat = k * Math.PI / 6, pts = []; for(let t = 0; t <= TAU + 1e-9; t += TAU / 48) pts.push([a * S * Math.cos(lat) * Math.cos(t), a * S * Math.sin(lat), a * S * Math.cos(lat) * Math.sin(t)]); prims.push({ k: 'ligne', pts, c: 'chap', l: 1.3, pas: 4 }); }
        for(let m = 0; m < 6; m++){ const lo = m * Math.PI / 6, pts = []; for(let t = 0; t <= TAU + 1e-9; t += TAU / 48) pts.push([a * S * Math.cos(t) * Math.cos(lo), a * S * Math.sin(t), a * S * Math.cos(t) * Math.sin(lo)]); prims.push({ k: 'ligne', pts, c: 'chap', l: 1, pas: 4 }); }
        cercle(rG * S, 0, 'ink', true, 1.6);
        const pts = []; for(let t = 0; t <= TAU + 1e-9; t += TAU / 56) pts.push([rG * S * Math.cos(t), rG * S * Math.sin(t), 0]); prims.push({ k: 'ligne', pts, c: 'ink', l: 1.2, tiret: true, pas: 4 });
        const L = 0.6 * E(rG) / E(a);
        if(L > 0.01) for(const u of [-0.6, 0, 0.6]) for(let j = 0; j < 10; j++){ const s = Math.sqrt(1 - u * u), p = TAU * (j + (u > 0 ? 0.5 : 0)) / 10, n = [s * Math.cos(p), u, s * Math.sin(p)]; prims.push({ k: 'seg', a: n.map(x => x * rG * S), b: n.map(x => x * (rG * S + L)), c: 'accent', l: 1.7, fleche: true, tete: 7 }); }
        Eth = 'Q/(4πε₀r²) ; Qr/(4πε₀R³) dedans';
        badgeTxt = rG < a ? (P.surf ? 'Sphère creuse : E = 0 à l\'intérieur' : 'À l\'intérieur : E ∝ r (charge intérieure ∝ r³)') : 'À l\'extérieur : comme une charge ponctuelle Q en O';
        Etxt = ['Charge intérieure Q_int', nb((rG < a ? (P.surf ? 0 : P.Q * Math.pow(rG / a, 3)) : P.Q), 2) + ' nC'];
      } else if(mode === 'cyl'){
        const lam = P.lam * 1e-9, R = a * 0.01;
        E = r => { r *= 0.01; return r < R ? (P.surf ? 0 : lam * r / (TAU * EPS0 * R * R)) : lam / (TAU * EPS0 * r); };
        V = r => { r *= 0.01; return r < R ? (P.surf ? 0 : lam / (2 * TAU * EPS0) * (1 - r * r / (R * R))) : -lam / (TAU * EPS0) * Math.log(r / R); };
        rmax = 12; xlab = 'r (cm)';
        const Hc = 1.6;
        cercle(a * S, Hc, 'chap', false, 1.6); cercle(a * S, -Hc, 'chap', false, 1.6);
        for(let m = 0; m < 10; m++){ const t = TAU * m / 10; prims.push({ k: 'seg', a: [a * S * Math.cos(t), -Hc, a * S * Math.sin(t)], b: [a * S * Math.cos(t), Hc, a * S * Math.sin(t)], c: 'chap', l: 1 }); }
        const h = 0.7; cercle(rG * S, h, 'ink', true); cercle(rG * S, -h, 'ink', true);
        for(let m = 0; m < 4; m++){ const t = TAU * m / 4 + 0.4; prims.push({ k: 'seg', a: [rG * S * Math.cos(t), -h, rG * S * Math.sin(t)], b: [rG * S * Math.cos(t), h, rG * S * Math.sin(t)], c: 'ink', l: 1, tiret: true }); }
        const L = 0.6 * E(rG) / E(a);
        if(L > 0.01) for(const y of [-0.45, 0, 0.45]) for(let m = 0; m < 10; m++){ const t = TAU * (m + (y > 0 ? 0.5 : 0)) / 10; prims.push({ k: 'seg', a: [rG * S * Math.cos(t), y, rG * S * Math.sin(t)], b: [(rG * S + L) * Math.cos(t), y, (rG * S + L) * Math.sin(t)], c: 'accent', l: 1.7, fleche: true, tete: 7 }); }
        prims.push({ k: 'seg', a: [0, -Hc - 0.4, 0], b: [0, Hc + 0.4, 0], c: 'muted', l: 1, tiret: true });
        Eth = 'λ/(2πε₀r) ; λr/(2πε₀R²) dedans';
        badgeTxt = rG < a ? (P.surf ? 'Cylindre creux : E = 0 à l\'intérieur' : 'À l\'intérieur : E ∝ r') : 'À l\'extérieur : E ∝ 1/r, comme un fil de charge λ';
        Etxt = ['Charge intérieure par mètre', nb(rG < a ? (P.surf ? 0 : P.lam * Math.pow(rG / a, 2)) : P.lam, 2) + ' nC/m'];
      } else {
        const sig = P.sig * 1e-9, e = P.e;
        E = z => P.cond ? ((z < 0 && z > -e) ? -sig / EPS0 : 0) : Math.sign(z) * sig / (2 * EPS0);
        V = z => P.cond ? (z >= 0 ? 0 : z <= -e ? -sig * e * 0.01 / EPS0 : sig * z * 0.01 / EPS0) : -sig * Math.abs(z) * 0.01 / (2 * EPS0);
        rmax = 10; xlab = 'z (cm)';
        const q = 1.3, plaque = (y, c) => { prims.push({ k: 'poly', pts: [[-q, y, -q], [q, y, -q], [q, y, q], [-q, y, q]], c, a: 0.16, opac: true }); prims.push({ k: 'ligne', pts: [[-q, y, -q], [q, y, -q], [q, y, q], [-q, y, q], [-q, y, -q]], c, l: 1.4, pas: 1 }); };
        plaque(0, 'accent'); if(P.cond) plaque(-e * S, 'accent2');
        // champ : flèches au-dessus et au-dessous (et entre les plans)
        const zs = P.cond ? [0.35, -e * S / 2, -e * S - 0.35] : [0.45, -0.45];
        zs.forEach(z => { const ez = E(z / S); if(!ez) return; const L = 0.45 * Math.sign(ez); for(const x of [-0.8, 0, 0.8]) for(const zz of [-0.8, 0.8]) prims.push({ k: 'seg', a: [x, z, zz], b: [x, z + L, zz], c: 'accent', l: 1.7, fleche: true, tete: 7 }); });
        // surface de Gauss : cylindre traversant le plan supérieur, demi-hauteur z
        const zg = rG * S, rc = 0.35;
        cercle(rc, zg, 'ink', true); cercle(rc, -zg, 'ink', true);
        for(let m = 0; m < 4; m++){ const t = TAU * m / 4 + 0.4; prims.push({ k: 'seg', a: [rc * Math.cos(t), -zg, rc * Math.sin(t)], b: [rc * Math.cos(t), zg, rc * Math.sin(t)], c: 'ink', l: 1, tiret: true }); }
        Eth = P.cond ? 'σ/ε₀ entre les plans, 0 dehors' : 'σ/(2ε₀) de part et d\'autre';
        badgeTxt = P.cond ? 'Condensateur : champ uniforme σ/ε₀ entre les plans, nul à l\'extérieur' : 'Plan infini : champ uniforme σ/(2ε₀), de sens opposés de part et d\'autre';
        Etxt = ['Tension U = σe/ε₀', P.cond ? nb(sig * e * 0.01 / EPS0, 0) + ' V' : '—'];
      }
      I.scene3D(v, prims, T);
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText('glisser pour tourner la vue', W - 10, 8);
      // graphes E et V
      const gy = h3 + 30, gh = H - gy - 34, gap = compact ? 34 : 54, gx1 = compact ? 40 : 56, gl = (W - gx1 - 16 - gap - (compact ? 30 : 46)) / 2, gx2 = gx1 + gl + gap + (compact ? 30 : 46);
      const xmin = mode === 'plan' ? -rmax : 0;
      const pas = 300, Es = [], Vs = [];
      for(let i = 0; i <= pas; i++){ const x = xmin + (rmax - xmin) * i / pas; Es.push([x, E(x || 1e-6)]); Vs.push([x, V(x || 1e-6)]); }
      // bornes « rondes » (graduations lisibles), zéro inclus ; pas de marge sous zéro pour une grandeur positive
      const bornes = l => {
        let a = Infinity, b = -Infinity; l.forEach(p => { if(isFinite(p[1])){ a = Math.min(a, p[1]); b = Math.max(b, p[1]); } });
        a = Math.min(0, a); b = Math.max(0, b); if(b - a < 1e-9) b = a + 1;
        const pas = I.pasRond((b - a) / 2);
        return [a < 0 ? -Math.ceil(-a / pas - 1e-9) * pas : 0, b > 0 ? Math.ceil(b / pas - 1e-9) * pas : 0];
      };
      const tr = (G, l, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); l.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke(); };
      const [e0, e1] = bornes(Es), [v0, v1] = bornes(Vs);
      const ue = Math.max(Math.abs(e0), Math.abs(e1)) >= 1e4 ? [1e3, 'kV/m'] : [1, 'V/m'], uv = Math.max(Math.abs(v0), Math.abs(v1)) >= 1e4 ? [1e3, 'kV'] : [1, 'V'];
      const G1 = I.graphe(T, { x: gx1, y: gy, l: gl, h: gh }, { xmin, xmax: rmax, ymin: e0, ymax: e1, nx: compact ? 2 : 4, ny: 2, fmtX: x => nb(x, 0), fmtY: y => nb(y / ue[0], Math.abs(e1 - e0) / ue[0] < 5 ? 1 : 0), titreY: (mode === 'plan' ? 'E_z' : 'E') + ' (' + ue[1] + ')', titreX: xlab });
      tr(G1, Es, T.chap);
      const G2 = I.graphe(T, { x: gx2, y: gy, l: gl, h: gh }, { xmin, xmax: rmax, ymin: v0, ymax: v1, nx: compact ? 2 : 4, ny: 2, fmtX: x => nb(x, 0), fmtY: y => nb(y / uv[0], Math.abs(v1 - v0) / uv[0] < 5 ? 1 : 0), titreY: 'V (' + uv[1] + ')', titreX: xlab });
      tr(G2, Vs, C.accent2);
      [[G1, E(rG)], [G2, V(rG)]].forEach(([G, y], k) => { ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(rG), G.cadre.y); ctx.lineTo(G.X(rG), G.cadre.y + G.cadre.h); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = k ? C.accent2 : T.chap; ctx.beginPath(); ctx.arc(G.X(rG), G.Y(y), 5, 0, TAU); ctx.fill(); });
      badge(badgeTxt);
      info([[(mode === 'plan' ? 'E_z en z = ' : 'E en r = ') + nb(rG, 1) + ' cm', I.sci(Math.abs(E(rG)), 3) + ' V/m'], ['V en ce point', I.sci(V(rG), 3) + ' V'], Etxt, ['Formule (théorème de Gauss)', Eth],
        mode === 'plan' ? ['Flux sortant de la surface de Gauss', P.cond ? 'Q_int/ε₀ (plan du haut seul)' : 'σS/ε₀ = 2ES'] : ['Flux à travers la surface de Gauss', I.sci(mode === 'boule' ? E(rG) * 4 * Math.PI * Math.pow(rG * 0.01, 2) : E(rG) * TAU * rG * 0.01, 3) + (mode === 'boule' ? ' V·m' : ' V (par mètre)')]]);
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      if(mode === 'gauss') gauss(T); else distrib(T);
    }
    window.drawEs2 = dessiner;

    document.querySelectorAll('#es2-simu [data-es2-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.es2Mode;
      document.querySelectorAll('#es2-simu [data-es2-mode]').forEach(x => x.classList.toggle('active', x === b));
      ['q1', 'q2', 'q3', 'R', 'Q', 'lam', 'sig', 'a', 'r', 'surf', 'cond', 'e', 'az', 'el'].forEach(k => { $(k + '-ctrl').style.display = CTRL[mode].includes(k) ? '' : 'none'; });
      const r = $('r'); if(mode === 'plan' && +r.value > 9){ r.value = 3; r.dispatchEvent(new Event('input', { bubbles: true })); }
      dessiner();
    }));
    document.querySelectorAll('#es2-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => {
      if(inp.id === 'es2-cond') $('e-ctrl').style.display = inp.checked ? '' : 'none';
      dessiner();
    }));
    $('e-ctrl').style.display = 'none';
    // Gauss : glisser une charge ; 3D : tourner la vue
    const monde = ev => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    canvas.addEventListener('pointerdown', ev => {
      if(mode !== 'gauss' || !vueG) return;
      const m = monde(ev);
      prise = null;
      pos.forEach((p, i) => { if([P.q1, P.q2, P.q3][i] !== 0 && Math.hypot(vueG.X(p[0]) - m[0], vueG.Y(p[1]) - m[1]) < 18) prise = i; });
      if(prise !== null){ try { canvas.setPointerCapture(ev.pointerId); } catch(e){} ev.stopImmediatePropagation(); }
    }, true);
    canvas.addEventListener('pointermove', ev => {
      if(mode !== 'gauss' || prise === null) return;
      const m = monde(ev);
      pos[prise] = [Math.max(-8.6, Math.min(8.6, (m[0] - vueG.W / 2) / vueG.ech)), Math.max(-vueG.H / 2 / vueG.ech + 0.4, Math.min(vueG.H / 2 / vueG.ech - 0.4, -(m[1] - vueG.H / 2) / vueG.ech))];
      ev.stopImmediatePropagation();
      dessiner();
    }, true);
    ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { prise = null; }, true));
    v.attacher(canvas, () => {
      if(mode === 'gauss') return;
      $('az').value = Math.round(v.az); $('el').value = Math.round(v.el);
      ['az', 'el'].forEach(c => $(c).dispatchEvent(new Event('input', { bubbles: true })));
    });
    lire();
  })();
})();
