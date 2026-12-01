/* ===== Chaînes de solides, 2ᵉ année (chaines, préfixe chs) =====
   Schémas interactifs du cours (§2 : fermeture géométrique de la bielle-manivelle, boucle de vecteurs ;
   §5 : mobilité et hyperstatisme calculés par le rang des équations de fermeture cinématique) et simulateur
   « Chaînes de solides » (drawChs) : bielle-manivelle (position, vitesse, accélération du piston, exactes et
   approchées), quadrilatère articulé (loi entrée-sortie, condition de Grashof), hyperstatisme d'un mécanisme
   dont on choisit les liaisons (rang calculé, modèle spatial et modèle plan).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* ---------- torseurs cinématiques des liaisons usuelles, rang des équations de fermeture ---------- */
  const LIAISONS = {
    enc: ['encastrement', 0], pivot: ['pivot', 1], gliss: ['glissière', 1], pg: ['pivot glissant', 2], sph: ['sphérique', 3],
    plan: ['appui plan', 3], la: ['sphère-cylindre (linéaire annulaire)', 4], lr: ['cylindre-plan (linéaire rectiligne)', 4], ponc: ['sphère-plan (ponctuelle)', 5]
  };
  const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const perp = n => { const a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], t = vx(n, a), l = Math.hypot(...t); return t.map(x => x / l); };
  // torseur d'une rotation d'axe (P, w) ou d'une translation t, réduit à l'origine : [ω ; v(O)]
  const R = (P, w) => w.concat(vx(P, w)), T = t => [0, 0, 0].concat(t);
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  // base des mouvements permis : u = axe ou direction principale, n = normale de contact
  function base(type, P, u, n){
    n = n || Z; const t1 = perp(n), t2 = vx(n, t1);
    switch(type){
      case 'enc': return [];
      case 'pivot': return [R(P, u)];
      case 'gliss': return [T(u)];
      case 'pg': return [R(P, u), T(u)];
      case 'sph': return [R(P, X), R(P, Y), R(P, Z)];
      case 'plan': return [T(t1), T(t2), R(P, n)];
      case 'la': return [T(u), R(P, X), R(P, Y), R(P, Z)];
      case 'lr': return [T(u), T(vx(n, u)), R(P, n), R(P, u)];
      case 'ponc': return [T(t1), T(t2), R(P, X), R(P, Y), R(P, Z)];
    }
    return [];
  }
  function rang(M){
    if(!M.length || !M[0].length) return 0;
    const A = M.map(r => r.slice()), nc = A[0].length; let r = 0;
    for(let c = 0; c < nc && r < A.length; c++){
      let p = r; for(let i = r + 1; i < A.length; i++) if(Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if(Math.abs(A[p][c]) < 1e-9) continue;
      const tmp = A[r]; A[r] = A[p]; A[p] = tmp;
      for(let i = 0; i < A.length; i++) if(i !== r){ const f = A[i][c] / A[r][c]; if(f) for(let k = c; k < nc; k++) A[i][k] -= f * A[r][k]; }
      r++;
    }
    return r;
  }
  // mécanisme : liaisons [{ i, j, type, P, u, n }], cycles [[indice, signe]…] ; modèle plan : ωz, vx, vy seulement
  function analyse(meca, types, plan){
    const cols = [];   // pour chaque mouvement permis : liaison, torseur
    meca.L.forEach((l, k) => base(types[k], l.P, l.u, l.n).forEach(tw => {
      if(plan && (Math.abs(tw[0]) + Math.abs(tw[1]) + Math.abs(tw[5]) > 1e-9)) return;
      cols.push({ k, tw });
    }));
    const lignes = plan ? [2, 3, 4] : [0, 1, 2, 3, 4, 5], M = [];
    meca.cycles.forEach(cy => lignes.forEach(q => M.push(cols.map(c => { const s = cy.find(e => e[0] === c.k); return s ? s[1] * c.tw[q] : 0; }))));
    const Ic = cols.length, rc = rang(M), Ec = lignes.length * meca.cycles.length;
    return { Ic, rc, Ec, m: Ic - rc, h: Ec - rc };
  }
  // catalogue (longueurs en dm pour garder des nombres voisins de 1)
  const th0 = Math.PI / 3, Ab = [0.3 * Math.cos(th0), 0.3 * Math.sin(th0), 0], xB = Ab[0] + Math.sqrt(1 - Ab[1] * Ab[1]);
  const MECAS = {
    arbre: { nom: 'Arbre sur deux paliers', classes: ['0 bâti', '1 arbre'],
      L: [{ i: 0, j: 1, P: [0, 0, 0], u: X, lib: 'palier gauche (axe x)' }, { i: 0, j: 1, P: [1, 0, 0], u: X, lib: 'palier droit (axe x, 100 mm plus loin)' }],
      cycles: [[[0, 1], [1, -1]]], defaut: ['pivot', 'pivot'] },
    bielle: { nom: 'Bielle-manivelle', classes: ['0 bâti', '1 manivelle', '2 bielle', '3 piston'],
      L: [{ i: 0, j: 1, P: [0, 0, 0], u: Z, lib: 'liaison 0-1 en O (axe z)' }, { i: 1, j: 2, P: Ab, u: Z, lib: 'liaison 1-2 en A (axe z)' }, { i: 2, j: 3, P: [xB, 0, 0], u: Z, lib: 'liaison 2-3 en B (axe z)' }, { i: 3, j: 0, P: [xB, 0, 0], u: X, lib: 'liaison 3-0, guidage du piston (axe x)' }],
      cycles: [[[0, 1], [1, 1], [2, 1], [3, 1]]], defaut: ['pivot', 'pivot', 'pivot', 'pg'], plan: true },
    quadri: { nom: 'Quadrilatère articulé', classes: ['0 bâti', '1 manivelle', '2 bielle', '3 balancier'],
      L: [{ i: 0, j: 1, P: [0, 0, 0], u: Z, lib: 'liaison 0-1 en O (axe z)' }, { i: 1, j: 2, P: [0.3, 0.4, 0], u: Z, lib: 'liaison 1-2 en A (axe z)' }, { i: 2, j: 3, P: [1.1, 0.6, 0], u: Z, lib: 'liaison 2-3 en B (axe z)' }, { i: 3, j: 0, P: [1, 0, 0], u: Z, lib: 'liaison 3-0 en C (axe z)' }],
      cycles: [[[0, 1], [1, 1], [2, 1], [3, 1]]], defaut: ['pivot', 'pivot', 'pivot', 'pivot'], plan: true },
    table: { nom: 'Table sur deux rails', classes: ['0 bâti', '1 table'],
      L: [{ i: 0, j: 1, P: [0, 0, 0], u: X, n: Z, lib: 'rail avant (direction x, contact de normale z)' }, { i: 0, j: 1, P: [0, 1, 0], u: X, n: Z, lib: 'rail arrière (direction x, contact de normale z)' }],
      cycles: [[[0, 1], [1, -1]]], defaut: ['gliss', 'gliss'] }
  };
  I.chaines = { analyse, MECAS, LIAISONS };

  /* ================= Schémas du cours ================= */

  /* §2 — bielle-manivelle centrée : fermeture OA + AB + BO = 0, x(θ), β(θ) */
  I.figure('chs-bielle', {
    titre: 'Fermeture géométrique de la bielle-manivelle : la boucle de vecteurs se referme à chaque instant',
    vue: [560, 300], vueEtroite: [360, 320],
    anim: { auto: true, vitesse: 0.6 },
    reglages: [{ id: 'lam', lib: 'Rapport λ = L/R', min: 1.5, max: 5, pas: 0.1, val: 2.5, fmt: v => nb(v, 1) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = f.t % TAU, Rr = N ? 46 : 60, L = P.lam * Rr, ox = N ? 50 : 90, oy = 190;
      const A = [ox + Rr * Math.cos(th), oy - Rr * Math.sin(th)], sb = -Rr * Math.sin(th) / L, beta = Math.asin(sb), x = Rr * Math.cos(th) + Math.sqrt(L * L - Rr * Rr * Math.sin(th) ** 2), B = [ox + x, oy];
      el('line', { x1: ox - 20, y1: oy, x2: f.W - 14, y2: oy, class: 'sk-axis' });
      el('rect', { x: B[0] - 22, y: oy - 14, width: 44, height: 28, class: 'fl-soft sk-ink', 'stroke-width': 2 });
      el('line', { x1: ox + L - Rr - 30, y1: oy - 18, x2: ox + L + Rr + 30, y2: oy - 18, class: 'sk-ink', 'stroke-width': 1.4 }); el('line', { x1: ox + L - Rr - 30, y1: oy + 18, x2: ox + L + Rr + 30, y2: oy + 18, class: 'sk-ink', 'stroke-width': 1.4 });
      el('circle', { cx: ox, cy: oy, r: Rr, class: 'sk-dash', fill: 'none' });
      el('line', { x1: ox, y1: oy, x2: A[0], y2: A[1], class: 'sk-accent', 'stroke-width': 3.2, 'marker-end': 'url(#sk-arrow-accent)' });
      el('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], class: 'sk-accent2', 'stroke-width': 3.2, 'marker-end': 'url(#sk-arrow-accent2)' });
      el('line', { x1: B[0], y1: oy + 34, x2: ox, y2: oy + 34, class: 'sk-green', 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-green)' });
      [[ox, oy, 'O'], [A[0], A[1], 'A'], [B[0], B[1], 'B']].forEach(([px, py, l]) => { el('circle', { cx: px, cy: py, r: 4.5, class: 'fl-paper sk-ink', 'stroke-width': 1.8 }); texte(f.svg, px + 6, py - 8, l, { class: 'lab-it' }); });
      texte(f.svg, (ox + A[0]) / 2 - 18, (oy + A[1]) / 2 - 6, 'R x₁', { class: 'lab-accent' }); texte(f.svg, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 10, 'L x₂', { class: 'lab-accent2' });
      texte(f.svg, (ox + B[0]) / 2, oy + 50, '−x x₀', { class: 'lab-green', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, 'θ = ' + nb((th * 180 / Math.PI) % 360, 0) + '° ; β = ' + moins(nb(beta * 180 / Math.PI, 1)) + '° ; x = ' + nb(x / Rr, 3) + ' R', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'sin β = −(R/L) sin θ' : 'projections : R cos θ + L cos β = x ; R sin θ + L sin β = 0 (sin β = −(R/L) sin θ)', { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — mobilité et hyperstatisme : rang des équations de fermeture cinématique, modèle spatial ou plan */
  const VARIANTES = { arbre2p: ['arbre', ['pivot', 'pivot']], arbreRL: ['arbre', ['sph', 'la']], bmP: ['bielle', ['pivot', 'pivot', 'pivot', 'pg']], bmS: ['bielle', ['pivot', 'sph', 'sph', 'pg']], quadri: ['quadri', ['pivot', 'pivot', 'pivot', 'pivot']] };
  I.figure('chs-hyper', {
    titre: 'Mobilité et hyperstatisme : on compte les inconnues et le rang des équations de fermeture',
    vue: [560, 320], vueEtroite: [360, 420],
    reglages: [
      { id: 'v', lib: 'Mécanisme', type: 'choix', options: [['arbre2p', 'arbre : 2 pivots'], ['arbreRL', 'arbre : rotule + linéaire annulaire'], ['bmP', 'bielle-manivelle : pivots'], ['bmS', 'bielle-manivelle : 2 rotules'], ['quadri', 'quadrilatère : 4 pivots']], val: 'arbre2p' },
      { id: 'pl', lib: 'Modèle', type: 'choix', options: [['3d', 'spatial (6 équations par cycle)'], ['plan', 'plan (3 équations par cycle)']], val: '3d' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, [mk, types] = VARIANTES[P.v], me = MECAS[mk], a = analyse(me, types, P.pl === 'plan');
      // graphe des liaisons : classes sur un cercle
      const nC = me.classes.length, cx = N ? f.W / 2 : 150, cy = N ? 150 : 175, rr = nC === 2 ? 70 : 78;
      const pos = me.classes.map((_, k) => nC === 2 ? [cx + (k ? 1 : -1) * rr, cy] : [cx + rr * Math.cos(Math.PI / 2 + TAU * k / nC), cy - rr * Math.sin(Math.PI / 2 + TAU * k / nC)]);
      me.L.forEach((l, k) => {
        const p1 = pos[l.i], p2 = pos[l.j], dbl = me.L.filter(m2 => (m2.i === l.i && m2.j === l.j) || (m2.i === l.j && m2.j === l.i)).length > 1, cur = dbl ? (k ? 34 : -34) : 0;
        const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 + cur;
        el('path', { d: `M ${p1[0]} ${p1[1]} Q ${mx} ${my + cur} ${p2[0]} ${p2[1]}`, class: 'sk-chap', fill: 'none', 'stroke-width': 2 });
        texte(f.svg, mx, my + (cur > 0 ? 16 : cur < 0 ? -6 : -8), LIAISONS[types[k]][0].split(' (')[0] + ' (' + LIAISONS[types[k]][1] + ')', { class: 'lab-b', 'text-anchor': 'middle' });
      });
      pos.forEach((p, k) => { el('circle', { cx: p[0], cy: p[1], r: 17, class: 'fl-paper sk-ink', 'stroke-width': 1.8 }); texte(f.svg, p[0], p[1] + 5, me.classes[k].split(' ')[0], { class: 'lab-b', 'text-anchor': 'middle' }); });
      const x0 = N ? 14 : 320, y0 = N ? 270 : 100, pl = P.pl === 'plan', g = me.cycles.length;
      if(pl && !me.plan){ texte(f.svg, 12, 22, me.nom + ' : modèle plan sans objet', { class: 'lab-b' }); texte(f.svg, 12, 40, N ? 'axe de rotation dans le plan de la figure' : 'les mouvements utiles ne sont pas dans un plan perpendiculaire à z : garder le modèle spatial', { class: 'lab-muted' }); return {}; }
      const lig = [['inconnues cinématiques Ic = ' + a.Ic], ['cycles γ = ' + g + ' ; équations Ec = ' + (pl ? 3 : 6) + 'γ = ' + a.Ec], ['rang calculé rc = ' + a.rc], ['mobilité m = Ic − rc = ' + a.m], ['hyperstatisme h = Ec − rc = ' + a.h]];
      lig.forEach(([t], k) => texte(f.svg, x0, y0 + 24 * k, t, { class: k >= 3 ? 'lab-b' : 'lab-muted' }));
      texte(f.svg, 12, 22, me.nom + (pl ? ' (modèle plan)' : '') + ' : ' + (a.h === 0 ? 'isostatique' : 'hyperstatique d\'ordre ' + a.h), { class: 'lab-b' });
      texte(f.svg, 12, 40, a.h === 0 ? (N ? 'montage sans contrainte' : 'aucune condition géométrique : le montage se fait sans forcer') : (N ? h2txt(a.h) : h2txt(a.h) + ' (alignements, parallélismes, distances)'), { class: 'lab-muted' });
      return {};
    }
  });
  function h2txt(h){ return h + ' condition' + (h > 1 ? 's' : '') + ' géométrique' + (h > 1 ? 's' : '') + ' à respecter au montage'; }

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('chs-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'bielle', t = 0;
    const P = {};
    const CTRL = { bielle: ['Rm', 'lam', 'N', 'anim'], quadri: ['qa', 'qb', 'qc', 'qd', 'anim'], hyper: ['meca', 'li1', 'li2', 'li3', 'li4', 'plan'] };
    const TOUS = ['Rm', 'lam', 'N', 'qa', 'qb', 'qc', 'qd', 'meca', 'li1', 'li2', 'li3', 'li4', 'plan', 'anim'];
    let mecaPrec = null;
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('Rm-val').textContent = nb(P.Rm, 0) + ' mm'; $('lam-val').textContent = nb(P.lam, 1); $('N-val').textContent = nb(P.N, 0) + ' tr/min';
      ['qa', 'qb', 'qc', 'qd'].forEach(k => { $(k + '-val').textContent = nb(P[k], 0) + ' mm'; });
      $('plan-val').textContent = P.plan ? 'plan' : 'spatial'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
      // liaisons du mécanisme choisi : libellés, valeurs par défaut au changement de mécanisme
      const me = MECAS[P.meca];
      if(mecaPrec !== P.meca){ me.defaut.forEach((d, k) => { const s = $('li' + (k + 1)); if(s) s.value = d; }); mecaPrec = P.meca; ['li1', 'li2', 'li3', 'li4'].forEach(k => { P[k] = $(k).value; }); }
      me.L.forEach((l, k) => { $('li' + (k + 1) + '-lab').textContent = 'Liaison ' + l.i + '-' + l.j + ' : ' + l.lib; });
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(!el) return; let v = CTRL[mode].includes(c); if(/^li[1-4]$/.test(c)) v = v && +c[2] <= MECAS[P.meca].L.length; el.style.display = v ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    const rond = (ctx, C, x, y) => { ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.stroke(); };
    function courbe(ctx, G, fn, a, b, c, lw, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = lw || 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 400; let d = false; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); if(!isFinite(y)){ d = false; continue; } d ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); d = true; } ctx.stroke(); ctx.setLineDash([]); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 64;

      if(mode === 'bielle'){
        const Rm = P.Rm / 1000, L = P.lam * Rm, w = P.N * TAU / 60, th = P.anim ? (t * 1.2) % TAU : Math.PI / 3, lam = L / Rm;
        const x = q => Rm * Math.cos(q) + Math.sqrt(L * L - Rm * Rm * Math.sin(q) ** 2), xa = q => L + Rm * Math.cos(q) - Rm * Rm / (4 * L) * (1 - Math.cos(2 * q));
        const v = q => -Rm * w * Math.sin(q) * (1 + Rm * Math.cos(q) / Math.sqrt(L * L - Rm * Rm * Math.sin(q) ** 2)), h = 1e-4, a = q => (v(q + h) - v(q - h)) / (2 * h) * w;
        // mécanisme
        const sc = Math.min((compact ? W - 60 : W * 0.46 - 40) / (L + 2 * Rm), (compact ? 70 : H * 0.3) / Rm), ox = 30 + Rm * sc, oy = compact ? 40 + Rm * sc : H / 2;
        const A = [ox + Rm * sc * Math.cos(th), oy - Rm * sc * Math.sin(th)], B = [ox + x(th) * sc, oy];
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(ox, oy, Rm * sc, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ligne(ctx, [[ox + (L - Rm) * sc - 30, oy - 14], [ox + (L + Rm) * sc + 30, oy - 14]], C.ink, 1.4); ligne(ctx, [[ox + (L - Rm) * sc - 30, oy + 14], [ox + (L + Rm) * sc + 30, oy + 14]], C.ink, 1.4);
        ctx.fillStyle = C.paper; ctx.fillRect(B[0] - 18, oy - 11, 36, 22); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(B[0] - 18, oy - 11, 36, 22);
        ligne(ctx, [[ox, oy], A], C.accent, 4); ligne(ctx, [A, B], C.accent2, 4); rond(ctx, C, ox, oy); rond(ctx, C, A[0], A[1]); rond(ctx, C, B[0], B[1]);
        // courbes sur un tour
        const g0 = compact ? 2 * oy + 20 : 30, gl = compact ? W - gx - 16 : W * 0.5 - gx - 10, gxx = compact ? gx : W * 0.5, hh = ((compact ? H - g0 : H - 30) - 3 * 46) / 3;
        const graphes = [['x (mm)', q => 1000 * x(q), q => 1000 * xa(q), 1000 * (L - Rm) - 2, 1000 * (L + Rm) + 2], ['v (m/s)', v, null, -1.25 * Rm * w * (1 + 1 / lam), 1.25 * Rm * w * (1 + 1 / lam)], ['a (m/s²)', a, q => -Rm * w * w * (Math.cos(q) + Math.cos(2 * q) / lam), -1.15 * Rm * w * w * (1 + 1 / lam), 1.15 * Rm * w * w * (1 + 1 / lam)]];
        graphes.forEach(([tit, fn, fa, y1, y2], k) => {
          const g = { x: gxx, y: g0 + k * (hh + 46) + 16, l: gl, h: hh };
          const G = I.graphe(T, g, { xmin: 0, xmax: 360, ymin: y1, ymax: y2, nx: 4, ny: 2, fmtX: q => nb(q, 0) + '°', fmtY: q => moins(nb(q, Math.abs(y2) < 10 ? 2 : 0)), titreY: tit, titreX: 'θ' });
          courbe(ctx, G, q => fn(q * Math.PI / 180), 0, 360, T.chap, 2.2);
          if(fa) courbe(ctx, G, q => fa(q * Math.PI / 180), 0, 360, C.amber, 1.4, true);
          const qd = th * 180 / Math.PI; ligne(ctx, [[G.X(qd), g.y], [G.X(qd), g.y + g.h]], C.accent, 1.2, [3, 3]);
        });
        const amax = Rm * w * w * (1 + 1 / lam), vmoy = 4 * Rm * P.N / 60;
        badge('Fermeture géométrique : x = R cos θ + √(L² − R² sin² θ) ; tirets : approximation au premier ordre en R/L');
        info([['Course 2R', nb(2000 * Rm, 0) + ' mm'], ['Vitesse moyenne du piston 4RN', nb(vmoy, 2) + ' m/s'], ['Accélération au point mort haut Rω²(1 + R/L)', nb(amax, 0) + ' m/s²'], ['Effort d\'inertie pour 0,5 kg de piston', nb(0.5 * amax, 0) + ' N'], ['Rapport λ = L/R', nb(lam, 1)]]);
        dessiner.etat = { mode, amax };
      }

      if(mode === 'quadri'){
        const a = P.qa, b = P.qb, c = P.qc, d = P.qd, L4 = [a, b, c, d].sort((p, q) => p - q), grash = L4[0] + L4[3] <= L4[1] + L4[2] + 1e-9, manivelle = grash && Math.min(a, b, c, d) === a;
        const sol = q => { const A = [a * Math.cos(q), a * Math.sin(q)], D = [d, 0], dx = D[0] - A[0], dy = D[1] - A[1], r = Math.hypot(dx, dy);
          if(r > b + c || r < Math.abs(b - c)) return null;
          const l = (b * b - c * c + r * r) / (2 * r), hh = Math.sqrt(Math.max(0, b * b - l * l)), mx = A[0] + l * dx / r, my = A[1] + l * dy / r;
          const B = [mx - hh * dy / r, my + hh * dx / r]; return { A, B, phi: Math.atan2(B[1], B[0] - d) }; };
        let th = P.anim ? (t * 0.9) % TAU : 1;
        if(!sol(th)){ for(let k = 0; k < 360 && !sol(th); k++) th = (th + Math.PI / 180) % TAU; }
        const s = sol(th);
        const sc = Math.min((compact ? W - 80 : W * 0.45 - 60) / (d + a + c), (compact ? H * 0.42 : H - 100) / (2 * Math.max(a, c, b * 0.6))), ox = 40 + a * sc, oy = compact ? H * 0.24 : H * 0.55;
        const Pz = p => [ox + p[0] * sc, oy - p[1] * sc];
        ligne(ctx, [Pz([0, 0]), Pz([d, 0])], C.muted, 2, [6, 4]);
        if(s){ ligne(ctx, [Pz([0, 0]), Pz(s.A)], C.accent, 4); ligne(ctx, [Pz(s.A), Pz(s.B)], C.accent2, 4); ligne(ctx, [Pz([d, 0]), Pz(s.B)], T.chap, 4);
          [[0, 0], s.A, s.B, [d, 0]].forEach(p => { const q = Pz(p); rond(ctx, C, q[0], q[1]); }); }
        txt(ctx, 'O', Pz([0, 0])[0] - 12, Pz([0, 0])[1] + 14, C.ink, 'left', 13, true); txt(ctx, 'C', Pz([d, 0])[0] + 6, Pz([d, 0])[1] + 14, C.ink, 'left', 13, true);
        // loi entrée-sortie φ(θ)
        const g = compact ? { x: gx, y: H * 0.5, l: W - gx - 16, h: H * 0.42 } : { x: W * 0.52, y: 40, l: W * 0.48 - 20, h: H - 90 };
        const phis = []; for(let i = 0; i <= 360; i++){ const r = sol(i * Math.PI / 180); phis.push(r ? r.phi * 180 / Math.PI : NaN); }
        const ok = phis.filter(isFinite), pmin = Math.min(...ok), pmax = Math.max(...ok);
        const G = I.graphe(T, g, { xmin: 0, xmax: 360, ymin: Math.floor((pmin - 10) / 10) * 10, ymax: Math.ceil((pmax + 10) / 10) * 10, nx: 4, ny: 4, fmtX: q => nb(q, 0) + '°', fmtY: q => moins(nb(q, 0)) + '°', titreY: 'angle de sortie φ', titreX: 'θ' });
        courbe(ctx, G, q => phis[Math.round(q)], 0, 360, T.chap, 2.4, false, 360);
        if(s){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(th * 180 / Math.PI), G.Y(s.phi * 180 / Math.PI), 6, 0, TAU); ctx.fill(); }
        const trous = phis.some(v => !isFinite(v));
        badge(manivelle ? 'Grashof vérifiée et manivelle la plus courte : la manivelle fait des tours complets, le balancier oscille' : grash ? 'Grashof vérifiée, mais la plus courte n\'est pas la manivelle : pas de tour complet de l\'entrée' : 'Grashof non vérifiée : aucune barre ne fait de tour complet', manivelle ? '' : 'critique');
        info([['Condition de Grashof s + l ≤ p + q', nb(L4[0] + L4[3], 0) + (grash ? ' ≤ ' : ' > ') + nb(L4[1] + L4[2], 0) + ' mm'], ['Débattement du balancier', nb(pmax - pmin, 1) + '°'], ['Angle de sortie actuel φ', s ? moins(nb(s.phi * 180 / Math.PI, 1)) + '°' : '—'], ['Tour complet de la manivelle', trous ? 'non (positions impossibles)' : 'oui'], ['Loi entrée-sortie', 'fermeture OA + AB + BC + CO = 0']]);
        dessiner.etat = { mode, grash, manivelle };
      }

      if(mode === 'hyper'){
        const me = MECAS[P.meca], types = me.L.map((_, k) => P['li' + (k + 1)]);
        const a3 = analyse(me, types, false), ap = analyse(me, types, true);
        // graphe des liaisons
        const nC = me.classes.length, cx = compact ? W / 2 : W * 0.27, cy = compact ? 104 : H / 2, rr = compact ? (nC === 2 ? 90 : 62) : (nC === 2 ? 90 : 100);
        const pos = me.classes.map((_, k) => nC === 2 ? [cx + (k ? 1 : -1) * rr, cy] : [cx + rr * Math.cos(Math.PI / 2 + TAU * k / nC), cy - rr * Math.sin(Math.PI / 2 + TAU * k / nC)]);
        me.L.forEach((l, k) => {
          const p1 = pos[l.i], p2 = pos[l.j], dbl = nC === 2, cur = dbl ? (k ? 50 : -50) : 0, mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 + cur;
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.quadraticCurveTo(mx, my + cur, p2[0], p2[1]); ctx.stroke();
          const lib = LIAISONS[types[k]][0].split(' (')[0] + ' (' + LIAISONS[types[k]][1] + ')';
          txt(ctx, lib, mx, my + (cur > 0 ? 18 : cur < 0 ? -10 : -12), C.ink, 'center', 13, true);
        });
        pos.forEach((p, k) => { ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 20, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, me.classes[k].split(' ')[0], p[0], p[1] + 1, C.ink, 'center', 15, true); txt(ctx, me.classes[k].split(' ').slice(1).join(' '), p[0], p[1] + 32, C.muted, 'center', 12); });
        // calcul
        const x0 = compact ? 14 : W * 0.56, y0 = compact ? 212 : 70, lh = compact ? 19 : 24;
        const L1 = [['Modèle spatial', null], ['Ic = Σ nc = ' + a3.Ic, null], ['γ = ' + me.cycles.length + ' cycle, Ec = 6γ = ' + a3.Ec, null], ['rang rc = ' + a3.rc, null], ['m = Ic − rc = ' + a3.m + '   h = Ec − rc = ' + a3.h, a3.h === 0 ? C.green : C.accent]];
        const L2 = [['Modèle plan', null], ['Ic = ' + ap.Ic + ', Ec = 3γ = ' + ap.Ec + ', rc = ' + ap.rc, null], ['m = ' + ap.m + '   h = ' + ap.h, ap.h === 0 ? C.green : C.accent]];
        L1.forEach(([s2, c2], k) => txt(ctx, s2, x0, y0 + k * lh, c2 || (k ? C.ink : C.muted), 'left', k ? 14 : 13, k === 4 || !k));
        if(P.plan) (me.plan ? L2 : [['Modèle plan : sans objet pour ce mécanisme', null]]).forEach(([s2, c2], k) => txt(ctx, s2, x0, y0 + (L1.length + 1 + k) * lh, c2 || (k ? C.ink : C.muted), 'left', k ? 14 : 13, k === 2 || !k));
        badge(a3.h === 0 ? 'Isostatique : le mécanisme se monte sans forcer, les actions de liaison se calculent par le PFS' : 'Hyperstatique d\'ordre ' + a3.h + ' : ' + a3.h + ' condition' + (a3.h > 1 ? 's' : '') + ' géométrique' + (a3.h > 1 ? 's' : '') + ' de montage, actions de liaison en partie indéterminées', a3.h === 0 ? '' : 'critique');
        info([['Inconnues cinématiques Ic', String(a3.Ic)], ['Rang des équations rc', String(a3.rc)], ['Mobilité m (utiles + internes)', String(a3.m)], ['Hyperstatisme h (spatial)', String(a3.h)], ['Hyperstatisme h (plan)', me.plan ? String(ap.h) : 'sans objet']]);
        dessiner.etat = { mode, m: a3.m, h: a3.h, hp: ap.h };
      }
    }
    window.drawChs = dessiner;

    document.querySelectorAll('#chs-simu [data-chs-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.chsMode; t = 0;
      document.querySelectorAll('#chs-simu [data-chs-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#chs-simu .sim-controls input, #chs-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode !== 'hyper' && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
