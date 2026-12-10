/* ===== Statique, 1ʳᵉ année (statique, préfixe stat) =====
   Simulateur « Équilibre avec frottement », trois cas du cours. Échelle contre un mur lisse (§9, §10,
   exercice 04) : poids de l'échelle et de l'opérateur réunis en un glisseur, point de concours des trois
   forces, triangle des forces et cône de frottement au pied. Bloc sur un plan incliné tiré par une corde
   (§10) : réaction nécessaire à l'équilibre, adhérence, glissement vers le haut ou vers le bas,
   décollement, efforts de seuil et direction de traction optimale (β = φ). Coulisseau sur une colonne
   (§11) : effort de montée F = Q/(1 − 2fd/L), cônes en A et B, point K, zone commune des cônes et
   arc-boutement. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const $ = id => document.getElementById('stat-' + id);
  const canvas = $('canvas');
  if(!canvas) return;

  let mode = 'echelle';
  const P = {};
  const CTRL = { echelle: ['theta', 's', 'q', 'f', 'cone'], plan: ['alpha', 'F', 'beta', 'f', 'cone'], arc: ['L', 'd', 'f', 'cone'] };
  const TOUS = ['theta', 's', 'q', 'alpha', 'F', 'beta', 'L', 'd', 'f', 'cone'];

  function lire(){
    P.f = +$('f').value; P.phi = Math.atan(P.f);
    P.theta = +$('theta').value; P.s = +$('s').value; P.q = +$('q').value;
    P.alpha = +$('alpha').value; P.F = +$('F').value; P.beta = +$('beta').value;
    P.L = +$('L').value; P.d = +$('d').value; P.cone = $('cone').checked;
    $('f-val').textContent = nb(P.f, 2) + ' (φ = ' + nb(P.phi * DEG, 1) + '°)';
    $('theta-val').textContent = nb(P.theta, 0) + '°';
    $('s-val').textContent = nb(P.s, 2);
    $('q-val').textContent = nb(P.q, 1);
    $('alpha-val').textContent = nb(P.alpha, 0) + '°';
    $('F-val').textContent = nb(P.F, 2) + ' mg';
    $('beta-val').textContent = moins(nb(P.beta, 0)) + '°';
    $('L-val').textContent = nb(P.L * 1000, 0) + ' mm';
    $('d-val').textContent = nb(P.d * 1000, 0) + ' mm';
    $('cone-val').textContent = P.cone ? 'affichés' : 'masqués';
  }
  function info(l){
    for(let i = 1; i <= 5; i++){
      const x = l[i - 1] || ['', ''];
      $('l' + i).innerHTML = x[0]; $('i' + i).textContent = x[1];
      $('l' + i).parentNode.style.display = x[0] ? '' : 'none';
    }
  }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
  function montrer(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }

  /* ---------- aides de dessin ---------- */
  const POL = '"Source Sans 3", system-ui, sans-serif';
  function texte(ctx, s, x, y, c, al, bl, taille){
    ctx.font = (taille || 13) + 'px ' + POL; ctx.fillStyle = c;
    ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'middle'; ctx.fillText(s, x, y);
  }
  // grandeur en italique avec indice (« N_B ») ; repli en texte simple
  function nom(ctx, spec, x, y, c, al){
    ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
    if(typeof __grandeur === 'function') __grandeur(ctx, spec, x, y, 15);
    else { ctx.font = 'italic 15px "Source Serif 4", Georgia, serif'; ctx.fillText(spec.replace(/_/g, ''), x, y); }
  }
  function trait(ctx, pts, c, lw, tirets){
    ctx.strokeStyle = c; ctx.lineWidth = lw || 1.5; ctx.setLineDash(tirets || []);
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
  }
  function remplir(ctx, pts, c, a){
    ctx.globalAlpha = a; ctx.fillStyle = c;
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function point(ctx, x, y, c, r){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 3.5, 0, 2 * Math.PI); ctx.fill(); }
  // sol ou paroi hachurés : segment (x1, y1)-(x2, y2), hachures du côté (nx, ny)
  function hachures(ctx, x1, y1, x2, y2, nx, ny, C){
    trait(ctx, [[x1, y1], [x2, y2]], C.ink, 1.6);
    const l = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(l / 10);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath();
    for(let i = 1; i <= n; i++){
      const x = x1 + (x2 - x1) * i / (n + 1), y = y1 + (y2 - y1) * i / (n + 1);
      ctx.moveTo(x, y); ctx.lineTo(x + 7 * nx - 4 * (x2 - x1) / l, y + 7 * ny - 4 * (y2 - y1) / l);
    }
    ctx.stroke();
  }
  // cône de frottement (secteur plan) : sommet (x, y), axe d'angle a (repère de l'écran), demi-angle phi
  function cone(ctx, x, y, a, phi, long, C){
    const p1 = [x + long * Math.cos(a - phi), y + long * Math.sin(a - phi)], p2 = [x + long * Math.cos(a + phi), y + long * Math.sin(a + phi)];
    remplir(ctx, [[x, y], p1, p2], C.amber, 0.16);
    trait(ctx, [p1, [x, y], p2], C.amber, 1.4);
  }
  // flèche dont la longueur est bornée ; renvoie l'extrémité
  function force(ctx, x, y, vx, vy, c, lw){
    I.fleche(ctx, x, y, x + vx, y + vy, c, lw || 2.4, 11);
    return [x + vx, y + vy];
  }
  // libellé décalé perpendiculairement à un segment, du côté opposé au point « loin »
  function etiquette(ctx, spec, a, b, loin, c, ecart, cadre){
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if(loin && (nx * (loin[0] - mx) + ny * (loin[1] - my)) > 0){ nx = -nx; ny = -ny; }
    const e = ecart || 16, al = nx > 0.3 ? 'left' : nx < -0.3 ? 'right' : 'center';
    let x = mx + nx * e;
    if(cadre){
      // largeur approchée du libellé (15 px, italique) : rester dans le cadre
      const w = 8.5 * spec.replace(/[_ ]/g, '').length + 4 * (spec.split(' ').length - 1);
      const g = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
      if(g < cadre.x + 4) x += cadre.x + 4 - g;
      if(g + w > cadre.x + cadre.w - 4) x -= g + w - (cadre.x + cadre.w - 4);
    }
    nom(ctx, spec, x, my + ny * e, c, al);
  }

  /* Triangle (polygone) des forces, tracé bout à bout dans le cadre « boite ».
     vec : [{ v:[x, y] (repère mathématique, y vers le haut), c, nom }] ; le dernier ferme le polygone
     s'il y a équilibre. coneAxe : angle de l'axe du cône (repère mathématique) au départ du dernier
     vecteur, ou null. Renvoie l'échelle (px par unité d'effort). */
  function polygone(T, boite, vec, coneAxe, titre){
    const { ctx, C } = T;
    texte(ctx, titre, boite.x + 4, boite.y + 10, C.ink, 'left', 'middle', 13);
    const pts = [[0, 0]];
    vec.forEach(o => { const p = pts[pts.length - 1]; pts.push([p[0] + o.v[0], p[1] + o.v[1]]); });
    const R = vec[vec.length - 1].v, depart = pts[pts.length - 2], lR = Math.hypot(R[0], R[1]);
    const ext = pts.slice();
    let lc = 0;
    if(coneAxe !== null && P.cone){
      lc = Math.max(lR * 1.12, 0.2);
      [coneAxe - P.phi, coneAxe + P.phi].forEach(a => ext.push([depart[0] + lc * Math.cos(a), depart[1] + lc * Math.sin(a)]));
    }
    const xs = ext.map(p => p[0]), ys = ext.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const m = 40, haut = 30;
    const k = Math.min((boite.w - 2 * m) / Math.max(x1 - x0, 1e-6), (boite.h - haut - m) / Math.max(y1 - y0, 1e-6));
    const ox = boite.x + m + ((boite.w - 2 * m) - (x1 - x0) * k) / 2 - x0 * k;
    const oy = boite.y + haut + ((boite.h - haut - m) - (y1 - y0) * k) / 2 + y1 * k;
    const S = p => [ox + p[0] * k, oy - p[1] * k];
    if(lc){
      const d = S(depart);
      cone(ctx, d[0], d[1], -coneAxe, P.phi, lc * k, C);
    }
    const centre = pts.slice(0, -1).reduce((s, p) => [s[0] + p[0] / (pts.length - 1), s[1] + p[1] / (pts.length - 1)], [0, 0]);
    vec.forEach((o, i) => {
      const a = S(pts[i]), b = S(pts[i + 1]);
      if(Math.hypot(b[0] - a[0], b[1] - a[1]) < 2) return;
      I.fleche(ctx, a[0], a[1], b[0], b[1], o.c, 2.4, 11);
      etiquette(ctx, o.nom, a, b, S(centre), o.c, 15, boite);
    });
    return k;
  }

  /* ================= Échelle : trois forces ================= */
  function echelle(T, S, B2){
    const { ctx, C } = T;
    const th = P.theta * RAD, q = P.q, s = P.s, W = 1 + q;
    const NB = (0.5 + q * s) / Math.tan(th), N = W, Tt = NB;
    const incl = Math.atan2(Tt, N), ratio = Tt / (P.f * N), tient = ratio <= 1 + 1e-9;
    const thMin = Math.atan((0.5 + q * s) / (P.f * W));
    const xc = Math.cos(th) * (0.5 + q * s) / W;          // abscisse du glisseur des poids (longueur de l'échelle = 1)

    // scène : mur à droite, sol en bas
    const k = Math.min(S.w - 90, S.h - 64);
    const sol = S.y + S.h - 30, mur = Math.min(S.x + S.w - 34, S.x + S.w / 2 + k * Math.cos(th) / 2 + 10);
    const A = [mur - k * Math.cos(th), sol], B = [mur, sol - k * Math.sin(th)];
    hachures(ctx, S.x + 8, sol, mur + 6, sol, -0.35, 1, C);
    hachures(ctx, mur, sol, mur, S.y + 14, 1, -0.35, C);
    const Iy = B[1], Ix = A[0] + k * xc;
    // cône au pied, droites d'action
    if(P.cone) cone(ctx, A[0], A[1], -Math.PI / 2, P.phi, (sol - Iy) / Math.cos(P.phi) + 10, C);
    trait(ctx, [[Ix, sol], [Ix, Iy - 16]], C.muted, 1.2, [5, 4]);
    trait(ctx, [[mur, Iy], [Math.min(Ix, A[0]) - 18, Iy]], C.muted, 1.2, [5, 4]);
    trait(ctx, [A, [Ix, Iy]], T.chap, 1.4, [6, 4]);
    // échelle
    trait(ctx, [A, B], C.ink, 5);
    const G = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], O = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s];
    point(ctx, Ix, Iy, T.chap, 4);
    nom(ctx, 'I', Ix - 7, Iy + 13, T.chap, 'right');
    // forces (échelle : 0,32 k pour le poids total, bornée)
    const kf = Math.min(0.32 * k / W, 0.45 * k);
    const fP = force(ctx, G[0], G[1], 0, kf, C.accent2);
    nom(ctx, 'P', G[0] + 7, fP[1] - 6, C.accent2);
    if(q > 0.001){
      point(ctx, O[0], O[1], C.accent2, 6);
      const fQ = force(ctx, O[0], O[1], 0, q * kf, C.accent2);
      nom(ctx, 'Q', O[0] + 8, fQ[1] - 6, C.accent2);
    }
    const lNB = Math.min(NB * kf, 0.55 * k);
    const fN = force(ctx, B[0], B[1], -lNB, 0, C.green);
    nom(ctx, 'N_B', Math.min(B[0] - lNB / 2, B[0] - 18), B[1] - 14, C.green, 'center');
    const lR = Math.min(Math.hypot(Tt, N) * kf, 0.7 * k), u = [Ix - A[0], Iy - A[1]], lu = Math.hypot(u[0], u[1]);
    const cR = tient ? C.green : C.accent;
    const fR = force(ctx, A[0], A[1], u[0] / lu * lR, u[1] / lu * lR, cR, 2.8);
    nom(ctx, 'R_A', fR[0] - 8, fR[1] + 2, cR, 'right');
    nom(ctx, 'A', A[0] - 8, A[1] - 10, C.ink, 'right');
    nom(ctx, 'B', mur + 11, B[1], C.ink, 'left');
    nom(ctx, 'G', G[0] - 8, G[1] + 2, C.ink, 'right');
    // angle θ au pied
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(A[0], A[1], 30, -th, 0); ctx.stroke();
    nom(ctx, 'θ', A[0] + 36, A[1] - 12, C.muted);

    // triangle des forces : W (bas), N_B (gauche), R_A (ferme)
    polygone(T, B2, [
      { v: [0, -W], c: C.accent2, nom: 'P + Q' },
      { v: [-NB, 0], c: C.green, nom: 'N_B' },
      { v: [NB, W], c: cR, nom: 'R_A' }
    ], Math.PI / 2, 'Triangle des forces' + (tient ? '' : ' (réaction hors du cône)'));

    if(!tient) badge('L\'échelle glisse : la réaction du sol nécessaire à l\'équilibre sortirait du cône de frottement (inclinaison ' + nb(incl * DEG, 1) + '° > φ = ' + nb(P.phi * DEG, 1) + '°) ; il faudrait θ ≥ ' + nb(thMin * DEG, 1) + '°', 'critique');
    else if(ratio > 0.85) badge('Équilibre limite : la réaction du sol est presque sur le bord du cône (T/(fN) = ' + nb(ratio, 2) + ') ; monter encore l\'opérateur la ferait sortir', 'pseudo');
    else badge('L\'échelle tient : les trois forces concourent en I et la réaction du sol reste dans le cône (T/(fN) = ' + nb(ratio, 2) + ')');
    info([
      ['Réaction du mur <i>N</i><sub>B</sub> = (<i>P</i>/2 + <i>Q</i> <i>s</i>)/tan θ', nb(NB, 2) + ' P'],
      ['Réaction du sol : normale <i>N</i> = <i>P</i> + <i>Q</i> ; tangentielle <i>T</i> = <i>N</i><sub>B</sub>', nb(N, 2) + ' P ; ' + nb(Tt, 2) + ' P'],
      ['Inclinaison de <i>R</i><sub>A</sub> sur la verticale ; angle de frottement φ', nb(incl * DEG, 1) + '° ; ' + nb(P.phi * DEG, 1) + '°'],
      ['Critère de Coulomb <i>T</i>/(<i>f</i> <i>N</i>)', nb(ratio, 2) + (tient ? ' ≤ 1 : adhérence' : ' > 1 : glissement')],
      ['Angle minimal θ<sub>min</sub> (au-dessous, l\'échelle glisse)', nb(thMin * DEG, 1) + '°']
    ]);
    dessiner.etat = { mode, NB, N, T: Tt, incl: incl * DEG, ratio, tient, thMin: thMin * DEG };
  }

  /* ================= Plan incliné : cône de frottement ================= */
  function plan(T, S, B2){
    const { ctx, C } = T;
    const a = P.alpha * RAD, b = P.beta * RAD, k = P.F, phi = P.phi, f = P.f;
    const N = Math.cos(a) - k * Math.sin(b), Tt = Math.sin(a) - k * Math.cos(b);   // en mg ; T > 0 : vers le haut de la pente
    const incl = Math.atan2(Tt, N);
    let etat = 'adh';
    if(N <= 1e-9) etat = 'decolle';
    else if(Tt > f * N + 1e-12) etat = 'bas';
    else if(-Tt > f * N + 1e-12) etat = 'haut';
    const Fmont = Math.sin(a + phi) / Math.cos(b - phi), Fopt = Math.sin(a + phi);
    const cbp = Math.cos(b + phi), Fret = a > phi ? (cbp > 1e-9 ? Math.sin(a - phi) / cbp : Infinity) : 0;

    // scène : plan montant vers la droite
    const O = [S.x + 16, S.y + S.h - 24];
    const kf0 = Math.min(100, 0.3 * S.h), sa = Math.max(Math.sin(a), 1e-3);
    const lp = Math.max(120, Math.min((S.w - 36) / Math.cos(a), (S.h - 36) / sa, (S.h - 40 - 1.5 * kf0) / (0.6 * sa)));
    const us = [Math.cos(a), -Math.sin(a)], ns = [-Math.sin(a), -Math.cos(a)];
    const H2 = [O[0] + lp * Math.cos(a), O[1]], Hs = [O[0] + lp * us[0], O[1] + lp * us[1]];
    remplir(ctx, [O, H2, Hs], C.muted, 0.10);
    trait(ctx, [O, Hs, H2], C.ink, 1.6);
    hachures(ctx, S.x + 6, O[1], H2[0] + 10, O[1], -0.35, 1, C);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(O[0], O[1], 34, -a, 0); ctx.stroke();
    nom(ctx, 'α', O[0] + 40, O[1] - 10, C.muted);
    // bloc
    const bw = Math.min(92, 0.28 * lp), bh = 0.58 * bw;
    const Cc = [O[0] + 0.6 * lp * us[0], O[1] + 0.6 * lp * us[1]];
    const coin = (t, h) => [Cc[0] + t * us[0] + h * ns[0], Cc[1] + t * us[1] + h * ns[1]];
    const bloc = [coin(-bw / 2, 0), coin(bw / 2, 0), coin(bw / 2, bh), coin(-bw / 2, bh)];
    remplir(ctx, bloc, C.paper, 1);
    remplir(ctx, bloc, T.chap, 0.12);
    trait(ctx, bloc.concat([bloc[0]]), C.ink, 1.6);
    const G = coin(0, bh / 2);
    const kf = Math.max(0.55 * kf0, Math.min(kf0, O[1] - G[1] - 8));   // le poids reste, si possible, au-dessus du sol
    // cône et réaction au contact (repère de l'écran : axe = normale sortante)
    const axe = Math.atan2(ns[1], ns[0]);
    const lR = Math.min(Math.hypot(N, Tt), 2.2) * kf;
    if(P.cone) cone(ctx, Cc[0], Cc[1], axe, phi, Math.max(lR + 14, bh + 30), C);
    const Rs = [Tt * us[0] + N * ns[0], Tt * us[1] + N * ns[1]], lRs = Math.hypot(Rs[0], Rs[1]) || 1;
    const cR = etat === 'adh' ? C.green : C.accent;
    const fR = force(ctx, Cc[0], Cc[1], Rs[0] / lRs * lR, Rs[1] / lRs * lR, cR, 2.8);
    nom(ctx, 'R', fR[0] + (Rs[0] >= 0 ? 8 : -8), fR[1] - 4, cR, Rs[0] >= 0 ? 'left' : 'right');
    // poids et traction
    const fP = force(ctx, G[0], G[1], 0, kf, C.accent2);
    nom(ctx, 'P', G[0] + 7, fP[1] - 4, C.accent2);
    if(k > 0.005){
      const lF = Math.min(k, 2) * kf, dir = [Math.cos(a + b), -Math.sin(a + b)];
      const fF = force(ctx, G[0], G[1], dir[0] * lF, dir[1] * lF, T.chap, 2.6);
      nom(ctx, 'F', fF[0] + 11 * dir[0], fF[1] + 11 * dir[1] - 2, T.chap, dir[0] >= 0 ? 'left' : 'right');
      if(Math.abs(b) > 0.5 * RAD){
        const lt = bw / 2 + 18, sg = b >= 0 ? -1 : 1;
        trait(ctx, [G, [G[0] + us[0] * lt, G[1] + us[1] * lt]], C.muted, 1, [4, 3]);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.1; ctx.beginPath();
        ctx.arc(G[0], G[1], 28, Math.min(-a, -a - b), Math.max(-a, -a - b)); ctx.stroke();
        nom(ctx, 'β', G[0] + us[0] * (lt - 6) + sg * ns[0] * 12, G[1] + us[1] * (lt - 6) + sg * ns[1] * 12, C.muted);
      }
    }

    // polygone : P (bas), F, puis R nécessaire (ferme)
    const Fv = [k * Math.cos(a + b), k * Math.sin(a + b)];
    const Rm = [-Fv[0], 1 - Fv[1]];
    const vec = [{ v: [0, -1], c: C.accent2, nom: 'P' }];
    if(k > 0.005) vec.push({ v: Fv, c: T.chap, nom: 'F' });
    vec.push({ v: Rm, c: cR, nom: 'R' });
    polygone(T, B2, vec, Math.PI / 2 + a, 'Polygone des forces' + (etat === 'adh' ? '' : ' (réaction hors du cône)'));

    const fmt = v => isFinite(v) ? nb(v, 2) + ' mg' : 'impossible (β + φ ≥ 90°)';
    if(etat === 'decolle') badge('Le bloc décolle : la traction soulève plus que le poids n\'appuie (N < 0), plus aucun contact', 'critique');
    else if(etat === 'bas') badge('Le bloc glisse vers le bas : la réaction nécessaire sortirait du cône, côté haut de la pente' + (isFinite(Fret) ? ' (il faudrait F ≥ ' + fmt(Fret) + ')' : ''), 'critique');
    else if(etat === 'haut') badge('Le bloc monte : F dépasse l\'effort de seuil ' + fmt(Fmont) + ', la réaction nécessaire sortirait du cône côté bas', 'pseudo');
    else badge('Équilibre : la réaction reste dans le cône (inclinaison ' + moins(nb(incl * DEG, 1)) + '° sur la normale, φ = ' + nb(phi * DEG, 1) + '°)');
    info([
      ['Réaction nécessaire : <i>N</i> = <i>mg</i> cos α − <i>F</i> sin β ; <i>T</i> = <i>mg</i> sin α − <i>F</i> cos β', moins(nb(N, 2)) + ' mg ; ' + moins(nb(Tt, 2)) + ' mg'],
      ['Inclinaison de <i>R</i> sur la normale (positive vers le haut de la pente) ; φ', moins(nb(incl * DEG, 1)) + '° ; ' + nb(phi * DEG, 1) + '°'],
      ['Effort de seuil pour monter <i>mg</i> sin(α + φ)/cos(β − φ)', fmt(Fmont)],
      ['Effort minimal pour monter, corde inclinée de β = φ', nb(Fopt, 2) + ' mg (β = ' + nb(phi * DEG, 1) + '°)'],
      ['Retenue minimale <i>mg</i> sin(α − φ)/cos(β + φ)', a > phi ? fmt(Fret) : 'aucune : α ≤ φ, le bloc tient seul']
    ]);
    dessiner.etat = { mode, N, T: Tt, incl: incl * DEG, etat, Fmont, Fopt, Fret };
  }

  /* ================= Coulisseau : arc-boutement ================= */
  function arc(T, S, B2){
    const { ctx, C } = T;
    const L = P.L, d = P.d, f = P.f, dl = L / (2 * f);
    const ratio = 2 * f * d / L, bloque = ratio >= 1 - 1e-12;
    const FQ = bloque ? Infinity : 1 / (1 - ratio), NQ = bloque ? Infinity : FQ * d / L;

    // scène : colonne verticale à gauche, bras vers la droite
    const x0 = S.x + Math.max(44, 0.15 * S.w), xMax = S.x + S.w - 16;
    const ks = Math.min((xMax - x0 - 10) / 0.42, (S.h - 90) / 0.30);
    const cy = S.y + S.h / 2 + 6, h = L * ks / 2, r = 8, ep = 8;
    // colonne
    remplir(ctx, [[x0 - r, S.y + 14], [x0 + r, S.y + 14], [x0 + r, S.y + S.h - 18], [x0 - r, S.y + S.h - 18]], C.muted, 0.22);
    trait(ctx, [[x0 - r, S.y + 14], [x0 - r, S.y + S.h - 18]], C.ink, 1.4);
    trait(ctx, [[x0 + r, S.y + 14], [x0 + r, S.y + S.h - 18]], C.ink, 1.4);
    trait(ctx, [[x0, S.y + 8], [x0, S.y + S.h - 12]], C.muted, 1, [8, 3, 2, 3]);
    hachures(ctx, x0 - 34, S.y + S.h - 18, x0 + 34, S.y + S.h - 18, -0.35, 1, C);
    // coulisseau et bras
    const xF = x0 + d * ks;
    const manchon = [[x0 - r - ep, cy - h], [x0 + r + ep, cy - h], [x0 + r + ep, cy + h], [x0 - r - ep, cy + h]];
    remplir(ctx, manchon, T.chap, 0.14);
    trait(ctx, manchon.concat([manchon[0]]), C.ink, 1.6);
    if(xF > x0 + r + ep + 2){
      const bras = [[x0 + r + ep, cy - 5], [xF + 6, cy - 5], [xF + 6, cy + 5], [x0 + r + ep, cy + 5]];
      remplir(ctx, bras, T.chap, 0.14);
      trait(ctx, bras.concat([bras[0]]), C.ink, 1.4);
    }
    const A = [x0 + r, cy - h], B = [x0 - r, cy + h];
    // cônes en A (axe vers la droite) et en B (axe vers la gauche, prolongé au-delà du sommet)
    const xK = x0 + dl * ks, yK = cy - f * r;
    if(P.cone){
      const lA = (xMax - A[0]) / Math.cos(P.phi);
      cone(ctx, A[0], A[1], 0, P.phi, lA, C);
      cone(ctx, B[0], B[1], Math.PI, P.phi, 46, C);
      trait(ctx, [B, [xMax, B[1] - f * (xMax - B[0])]], C.amber, 1.2, [5, 4]);
      trait(ctx, [B, [xMax, B[1] + f * (xMax - B[0])]], C.amber, 0.8, [2, 4]);
      if(xK < xMax - 2){
        // zone commune des deux cônes, au-delà de K
        remplir(ctx, [[xK, yK], [xMax, A[1] + f * (xMax - A[0])], [xMax, B[1] - f * (xMax - B[0])]], C.accent, 0.22);
      }
    }
    if(xK < xMax - 2){
      point(ctx, xK, yK, C.accent, 4);
      nom(ctx, 'K', xK + 7, yK + 14, C.accent);
      trait(ctx, [[xK, S.y + 16], [xK, S.y + S.h - 24]], C.muted, 1, [5, 4]);
      texte(ctx, 'L/(2f)', xK + 5, S.y + 24, C.muted, 'left', 'middle', 13);
    } else {
      I.fleche(ctx, xMax - 60, S.y + 24, xMax - 4, S.y + 24, C.muted, 1.4, 8);
      texte(ctx, 'K hors champ : L/(2f) = ' + nb(dl, 2) + ' m', xMax - 64, S.y + 24, C.muted, 'right', 'middle', 13);
    }
    point(ctx, A[0], A[1], C.ink, 3.5); point(ctx, B[0], B[1], C.ink, 3.5);
    nom(ctx, 'A', A[0] + 6, A[1] - 12, C.ink);
    nom(ctx, 'B', B[0] - 6, B[1] + 14, C.ink, 'right');
    // efforts : F (vers le haut, à la distance d), Q (sur l'axe, vers le bas)
    const cF = bloque ? C.accent : T.chap;
    const yd = S.y + S.h - 34, yF = Math.min(cy + Math.max(56, h + 24), yd - 10);
    I.fleche(ctx, xF, yF, xF, cy + 7, cF, 2.8, 11);
    nom(ctx, 'F', xF + 8, yF - 8, cF);
    const yQ = Math.max(cy + h + 17, Math.min(cy + h + 36, yd - 8));
    I.fleche(ctx, x0, cy + h + 3, x0, yQ, C.accent2, 2.4, 10);
    nom(ctx, 'Q', x0 + r + 5, yQ - 8, C.accent2);
    // cotes : d et L
    I.fleche(ctx, x0, yd, xF, yd, C.muted, 1, 7); I.fleche(ctx, xF, yd, x0, yd, C.muted, 1, 7);
    if(xF - x0 > 70) nom(ctx, 'd', (x0 + xF) / 2, yd - 10, C.muted, 'center');
    else nom(ctx, 'd', xF + 8, yd, C.muted, 'left');
    const xL = x0 - r - ep - 18;
    I.fleche(ctx, xL, cy - h, xL, cy + h, C.muted, 1, 7); I.fleche(ctx, xL, cy + h, xL, cy - h, C.muted, 1, 7);
    nom(ctx, 'L', xL - 6, cy, C.muted, 'right');

    // graphe F/Q en fonction de d
    const dmax = 0.4, ymax = 10;
    const g = { x: B2.x + 44, y: B2.y + 34, l: B2.w - 60, h: B2.h - 70 };
    const G = I.graphe(T, g, { xmin: 0, xmax: dmax, ymin: 0, ymax: ymax, nx: 4, ny: 5,
      fmtX: v => nb(v, 1), fmtY: v => nb(v, 0), titreY: 'F/Q', titreX: 'd (m)' });
    if(dl < dmax){
      remplir(ctx, [[G.X(dl), g.y], [g.x + g.l, g.y], [g.x + g.l, g.y + g.h], [G.X(dl), g.y + g.h]], C.accent, 0.13);
      trait(ctx, [[G.X(dl), g.y], [G.X(dl), g.y + g.h]], C.accent, 1.2, [5, 4]);
      texte(ctx, 'arc-bouté', Math.min(G.X(dl) + 6, g.x + g.l - 70), g.y + 14, C.accent, 'left', 'middle', 13);
    }
    const pts = [];
    for(let i = 0; i <= 240; i++){
      const x = dmax * i / 240;
      if(x >= dl) break;
      const y = 1 / (1 - 2 * f * x / L);
      if(y > ymax){ pts.push([G.X(x), G.Y(ymax)]); break; }
      pts.push([G.X(x), G.Y(y)]);
    }
    if(pts.length > 1) trait(ctx, pts, T.chap, 2.4);
    if(!bloque && FQ <= ymax) point(ctx, G.X(Math.min(d, dmax)), G.Y(FQ), T.chap, 5);
    else point(ctx, G.X(Math.min(d, dmax)), g.y + 6, C.accent, 5);
    texte(ctx, 'Effort de montée F/Q selon le porte-à-faux d', g.x + g.l / 2, g.y + g.h + 30, C.ink, 'center', 'middle', 13);

    if(bloque) badge('Arc-bouté : d ≥ L/(2f), la droite d\'action de F traverse la zone commune aux deux cônes ; aucune force, aussi grande soit-elle, ne fait monter le coulisseau', 'critique');
    else if(ratio > 0.6) badge('Le coulisseau monte, mais l\'effort explose à l\'approche de d = L/(2f) : F = ' + nb(FQ, 1) + ' Q', 'pseudo');
    else badge('Le coulisseau monte : F = ' + nb(FQ, 2) + ' Q suffit, le guidage est long devant le porte-à-faux');
    info([
      ['Porte-à-faux limite <i>L</i>/(2<i>f</i>) (arc-boutement au-delà)', nb(dl * 1000, 0) + ' mm'],
      ['Effort de montée <i>F</i> = <i>Q</i>/(1 − 2<i>f d</i>/<i>L</i>)', bloque ? 'aucune valeur ne suffit' : nb(FQ, 2) + ' Q'],
      ['Effort normal en A et en B, <i>N</i> = <i>F d</i>/<i>L</i>', bloque ? 'croît avec F, sans limite' : nb(NQ, 2) + ' Q'],
      ['Part de <i>F</i> perdue en frottement, 2<i>f N</i>/<i>F</i> = 2<i>f d</i>/<i>L</i>', bloque ? '100 % (ou plus)' : nb(100 * ratio, 0) + ' %'],
      ['Longueur de guidage minimale pour monter, 2<i>f d</i>', nb(2 * f * d * 1000, 0) + ' mm (ici L = ' + nb(L * 1000, 0) + ' mm)']
    ]);
    dessiner.etat = { mode, dl, FQ, NQ, ratio, bloque };
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const { ctx, W, H, C } = T, compact = W < 560;
    let S, B2;
    if(compact){
      const hs = Math.round(H * 0.55);
      S = { x: 6, y: 6, w: W - 12, h: hs - 6 }; B2 = { x: 6, y: hs + 6, w: W - 12, h: H - hs - 10 };
      trait(ctx, [[14, hs + 2], [W - 14, hs + 2]], C.grid, 1);
    } else {
      const ws = Math.round(W * 0.56);
      S = { x: 8, y: 8, w: ws - 8, h: H - 16 }; B2 = { x: ws + 12, y: 10, w: W - ws - 22, h: H - 20 };
      trait(ctx, [[ws + 2, 18], [ws + 2, H - 18]], C.grid, 1);
    }
    if(mode === 'plan') plan(T, S, B2);
    else if(mode === 'arc') arc(T, S, B2);
    else echelle(T, S, B2);
  }
  window.drawStat = dessiner;

  document.querySelectorAll('#stat-simu [data-stat-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.statMode;
    document.querySelectorAll('#stat-simu [data-stat-mode]').forEach(x => x.classList.toggle('active', x === b));
    montrer(); dessiner();
  }));
  document.querySelectorAll('#stat-simu .sim-controls input')
    .forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
  lire(); montrer();
})();
