/* ===== Cinématique du solide, 1ʳᵉ année SI (cine, préfixe cine) =====
   Schéma interactif du cours (§9 : vitesses de A et de B et centre instantané de rotation de la bielle
   d'un système bielle-manivelle) et simulateur « Mécanismes plans » : bielle-manivelle centrée ou
   désaxée, excentrique à poussoir plat ou à galet, système à coulisse (retour rapide). Pour chaque
   mécanisme : schéma animé, vitesses au point clé et leur composition, lois entrée-sortie géométrique
   et cinématique tracées en fonction de l'angle de la manivelle. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');
  const nbs = (x, d) => moins(nb(Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x, d));

  /* ---------- modèles (longueurs en mm, angles en rad, dérivées par rapport à θ) ---------- */
  // bielle-manivelle désaxée : OA = r x1, AB = L x2, OB = λ x0 + e y0, θ = (x0, x1), β = (x0, x2)
  function bielle(th, r, L, e){
    const s = r * Math.sin(th) - e, S = Math.sqrt(Math.max(1e-9, L * L - s * s));
    const lam = r * Math.cos(th) + S;
    return {
      A: [r * Math.cos(th), r * Math.sin(th)], B: [lam, e], lam,
      k: -r * Math.sin(th) - r * Math.cos(th) * s / S,      // dλ/dθ (mm/rad)
      beta: Math.atan2(-s, S), kb: -r * Math.cos(th) / S       // β et dβ/dθ
    };
  }
  // excentrique : OC = e x1 ; poussoir plat (face à la hauteur y) ou galet de rayon ρ (centre G à la hauteur y)
  function came(th, e, R, rho, galet){
    const C = [e * Math.cos(th), e * Math.sin(th)];
    if(!galet){
      const y = R + e * Math.sin(th);
      return { C, y, k: e * Math.cos(th), I: [C[0], y], n: [0, 1] };
    }
    const Q = Math.sqrt(Math.max(1e-9, (R + rho) * (R + rho) - Math.pow(e * Math.cos(th), 2)));
    const y = e * Math.sin(th) + Q, G = [0, y], n = [-C[0] / (R + rho), (y - C[1]) / (R + rho)];
    return { C, y, G, n, k: e * Math.cos(th) * (1 + e * Math.sin(th) / Q), I: [C[0] + R * n[0], C[1] + R * n[1]] };
  }
  // système à coulisse : OA = r x1, O'A = μ x2, O'O = d y0, φ = (x0, x2)
  function coulisse(th, r, d){
    const A = [r * Math.cos(th), r * Math.sin(th)], mu = Math.hypot(A[0], A[1] + d), phi = Math.atan2(A[1] + d, A[0]);
    return { A, mu, phi, kphi: r * Math.cos(th - phi) / mu, kmu: r * Math.sin(phi - th) };
  }

  /* Texte SVG à morceaux : chaînes en romain, { t, i } en italique, { t, s } en indice, { t, g } en gras */
  function texteRiche(f, x, y, morceaux, attrs){
    const t = f.el('text', Object.assign({ x: x.toFixed(1), y: y.toFixed(1) }, attrs || {}));
    let bas = false;
    morceaux.forEach(m => {
      const o = typeof m === 'string' ? { t: m } : m;
      const a = {};
      if(o.i) a['font-style'] = 'italic';
      if(o.g) a['font-weight'] = 700;
      if(o.s && !bas){ a.dy = 4; a['font-size'] = 12; bas = true; }
      else if(!o.s && bas){ a.dy = -4; bas = false; }
      else if(o.s) a['font-size'] = 12;
      const ts = f.el('tspan', a, t);
      ts.textContent = o.t;
    });
    return t;
  }

  /* ================= Schéma du cours (§9) ================= */
  I.figure('cine-bielle', {
    titre: 'Système bielle-manivelle : vitesses de A et de B, centre instantané de rotation de la bielle',
    vue: [560, 330], vueEtroite: [360, 420],
    reglages: [
      { id: 'th', lib: 'Angle de la manivelle θ', min: 0, max: 360, pas: 1, val: 25, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, el } = f, N = f.etroit, r = 40, L = 140, th = P.th * RAD, m = bielle(th, r, L, 0);
      const k = N ? 1.35 : 2.1, ox = N ? 78 : 118, oy = N ? 262 : 232, va = N ? 56 : 70;
      const X = x => ox + x * k, Y = y => oy - y * k;
      const A = [X(m.A[0]), Y(m.A[1])], B = [X(m.lam), oy];
      const ligne = (p, q, cls, a) => el('line', Object.assign({ x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1), class: cls }, a || {}));
      const fleche = (p, q, nom) => { if(Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) ligne(p, q, 'sk-' + nom, { 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-' + nom + ')' }); };
      // bâti, guidage, trajectoire de A
      el('circle', { cx: ox, cy: oy, r: (r * k).toFixed(1), class: 'sk-dash', fill: 'none' });
      ligne([ox - r * k - 10, oy], [f.W - 8, oy], 'sk-dash');
      const g1 = X(L - r) - 26, g2 = Math.min(f.W - 6, X(L + r) + 26);
      [-15, 15].forEach(dy => ligne([g1, oy + dy], [g2, oy + dy], 'sk-ink'));
      for(let x = g1 + 4; x + 6 <= g2; x += 9){ ligne([x, oy - 15], [x + 6, oy - 22], 'sk-axis'); ligne([x, oy + 15], [x + 6, oy + 22], 'sk-axis'); }
      el('path', { d: 'M' + ox + ',' + oy + ' l-9,15 l18,0 z', class: 'sk-ink fl-paper' });
      ligne([ox - 14, oy + 15], [ox + 14, oy + 15], 'sk-ink');
      // CIR de la bielle : intersection de (OA) et de la verticale de B
      const cosT = Math.cos(th);
      let cirTxt = null;
      if(Math.abs(cosT) > 0.02){
        const Ix = m.lam, Iy = m.lam * Math.tan(th), Is = [X(Ix), Y(Iy)];
        const coupe = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), l = Math.min(d, 1400); return [p[0] + (q[0] - p[0]) * l / d, p[1] + (q[1] - p[1]) * l / d]; };
        ligne(A, coupe(A, Is), 'sk-dash'); ligne(B, coupe(B, Is), 'sk-dash');
        const dedans = Is[0] > 6 && Is[0] < f.W - 6 && Is[1] > 6 && Is[1] < f.H - 6;
        if(dedans){
          el('circle', { cx: Is[0].toFixed(1), cy: Is[1].toFixed(1), r: 4, class: 'fl-accent2' });
          texteRiche(f, Is[0] - 8, Is[1] + (Is[1] < oy ? 4 : 16), ['I (CIR de 2/0)'], { class: 'lab-accent2', 'text-anchor': 'end' });
        }
        const IA = Math.hypot(Ix - m.A[0], Iy - m.A[1]), IB = Math.abs(Iy);
        cirTxt = [{ t: 'V', i: true }, { t: 'B', s: true }, ' / ', { t: 'V', i: true }, { t: 'A', s: true }, ' = ', { t: 'IB', i: true }, ' / ', { t: 'IA', i: true }, ' = ' + nb(IB / IA, 2) + (dedans ? '' : ' (I hors du cadre)')];
      } else cirTxt = ['bielle en translation instantanée : CIR à l\'infini, ', { t: 'V', g: true }, '(B) = ', { t: 'V', g: true }, '(A)'];
      // pièces
      ligne([ox, oy], A, 'sk-accent', { 'stroke-width': 4 });
      ligne(A, B, 'sk-accent2', { 'stroke-width': 4 });
      el('rect', { x: (B[0] - 22).toFixed(1), y: (oy - 13).toFixed(1), width: 44, height: 26, rx: 2, class: 'sk-green fl-paper', 'stroke-width': 1.8 });
      [[ox, oy], A, B].forEach(p => el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, class: 'sk-ink fl-paper' }));
      // vitesses (V(A) dessinée à longueur fixe, V(B) à la même échelle)
      const vA = [A[0] - va * Math.sin(th), A[1] - va * Math.cos(th)], vB = [B[0] + va * m.k / r, oy];
      fleche(A, vA, 'accent'); fleche(B, vB, 'green');
      const dA = Math.sin(th) > 0.3 ? -1 : 1;
      texteRiche(f, vA[0] + (Math.cos(th) > 0 ? 6 : -6), vA[1] + (dA < 0 ? -6 : 14), [{ t: 'V', g: true }, '(A, 1/0)'], { class: 'lab-accent', 'text-anchor': Math.cos(th) > 0 ? 'start' : 'end' });
      if(Math.abs(m.k) > 2) texteRiche(f, vB[0], oy + 40, [{ t: 'V', g: true }, '(B, 3/0)'], { class: 'lab-green', 'text-anchor': m.k > 0 ? 'start' : 'end' });
      texteRiche(f, ox - 12, oy - 8, [{ t: 'O', i: true }], { 'text-anchor': 'end' });
      texteRiche(f, A[0] + 9, A[1] + (Math.sin(th) >= 0 ? -8 : 18), [{ t: 'A', i: true }]);
      texteRiche(f, B[0] + 4, oy - 22, [{ t: 'B', i: true }]);
      // bilan
      texteRiche(f, 14, 22, ['θ = ' + nb(P.th, 0) + '°   ', { t: 'λ', i: true }, ' = ' + nb(m.lam, 1) + ' mm   ', { t: 'dλ/dθ', i: true }, ' = ' + nbs(m.k, 1) + ' mm/rad'], { class: 'lab-muted' });
      texteRiche(f, 14, 44, cirTxt, { class: 'lab-accent2' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cine-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'bielle';
    const P = {};
    const CTRL = { bielle: ['th', 'N1', 'r', 'L', 'e', 'anim'], came: ['th', 'N2', 'ex', 'R', 'type', 'rho', 'anim'], coulisse: ['th', 'N3', 'rk', 'd', 'anim'] };
    const TOUS = ['th', 'N1', 'N2', 'N3', 'r', 'L', 'e', 'ex', 'R', 'type', 'rho', 'rk', 'd', 'anim'];
    const POLICE = '13px "Source Sans 3", system-ui, sans-serif', GRAS = '600 13px "Source Sans 3", system-ui, sans-serif', PETITE = '12px "Source Sans 3", system-ui, sans-serif';
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : (e.tagName === 'SELECT' ? e.value : +e.value); });
      $('th-val').textContent = nb(P.th, 0) + '°';
      $('N1-val').textContent = nb(P.N1, 0) + ' tr/min'; $('N2-val').textContent = nb(P.N2, 0) + ' tr/min'; $('N3-val').textContent = nb(P.N3, 0) + ' tr/min';
      $('r-val').textContent = nb(P.r, 0) + ' mm'; $('L-val').textContent = nb(P.L, 0) + ' mm'; $('e-val').textContent = nbs(P.e, 0) + ' mm';
      $('ex-val').textContent = nb(P.ex, 0) + ' mm'; $('R-val').textContent = nb(P.R, 0) + ' mm'; $('rho-val').textContent = nb(P.rho, 0) + ' mm';
      $('rk-val').textContent = nb(P.rk, 0) + ' mm'; $('d-val').textContent = nb(P.d, 0) + ' mm';
      $('anim-val').textContent = P.anim ? 'en marche (ralentie)' : 'arrêtée';
      const rho = $('rho-ctrl'); if(rho) rho.style.display = mode === 'came' && P.type === 'galet' ? '' : 'none';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function texte(ctx, C, txt, x, y, al, coul, police){
      ctx.font = police || POLICE; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = coul || C.ink;
      if(typeof __texteDetoure === 'function') __texteDetoure(ctx, txt, x, y); else ctx.fillText(txt, x, y);
    }
    // nom d'un vecteur : « V » en gras, la suite en romain
    function nomVecteur(ctx, C, pt, txt, x, y, al, coul){
      const tete = txt.charAt(0), reste = txt.slice(1);
      ctx.font = GRAS; const l1 = ctx.measureText(tete).width; ctx.font = POLICE; const l2 = ctx.measureText(reste).width;
      const Wc = canvas.clientWidth || 1e4;   // jamais coupé par le bord de la toile
      const x0 = Math.max(4, Math.min(Wc - l1 - l2 - 4, al === 'right' ? x - l1 - l2 : al === 'center' ? x - (l1 + l2) / 2 : x));
      texte(ctx, C, tete, x0, y, 'left', coul, GRAS); texte(ctx, C, reste, x0 + l1, y, 'left', coul, POLICE);
    }
    function trait(ctx, p, q, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw || 1.5; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.setLineDash([]); }
    function fleche(ctx, p, q, c){ if(Math.hypot(q[0] - p[0], q[1] - p[1]) > 3) I.fleche(ctx, p[0], p[1], q[0], q[1], c, 2.4, 10); }
    function pivot(ctx, C, p, r){ ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p[0], p[1], r || 5, 0, TAU); ctx.fill(); ctx.stroke(); }
    function bati(ctx, C, p){
      ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - 9, p[1] + 15); ctx.lineTo(p[0] + 9, p[1] + 15); ctx.closePath(); ctx.fill(); ctx.stroke();
      hachures(ctx, C, p[0] - 14, p[0] + 14, p[1] + 15, 1);
      pivot(ctx, C, p);
    }
    function hachures(ctx, C, x1, x2, y, sens){
      trait(ctx, [x1, y], [x2, y], C.ink, 1.4);
      for(let x = x1 + 3; x + 5 <= x2; x += 8) trait(ctx, [x, y], [x + 5, y + sens * 7], C.muted, 1);
    }
    function hachuresV(ctx, C, x, y1, y2, sens){
      trait(ctx, [x, y1], [x, y2], C.ink, 1.4);
      for(let y = y1 + 3; y + 5 <= y2; y += 8) trait(ctx, [x, y], [x + sens * 7, y + 5], C.muted, 1);
    }
    function arcAngle(ctx, C, p, rr, a1, a2, nom){
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0], p[1], rr, -Math.max(a1, a2), -Math.min(a1, a2)); ctx.stroke();
      const am = (a1 + a2) / 2;
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if(typeof __grandeur === 'function') __grandeur(ctx, nom, p[0] + (rr + 11) * Math.cos(am), p[1] - (rr + 11) * Math.sin(am) + 5, 15);
    }
    function courbe(ctx, G, fn, a, b, c, lw, tiret, n){
      ctx.strokeStyle = c; ctx.lineWidth = lw || 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 360;
      for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    function decouper(ctx, g){ ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); }
    function zone(ctx, C, G, g, xa, xb){ const a = Math.max(G.X(xa), g.x), b = Math.min(G.X(xb), g.x + g.l); if(b > a){ ctx.fillStyle = C.grid; ctx.fillRect(a, g.y, b - a, g.h); } }
    function repere(ctx, C, G, g, x, y, c){
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(x), G.Y(y), 5, 0, TAU); ctx.fill();
    }
    function legende(ctx, C, x, y, items){
      ctx.font = PETITE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => {
        const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 17;
      });
    }
    // bornes « rondes » d'un graphe
    function bornes(a, b, n){
      const p = I.pasRond(Math.max(1e-9, (b - a) / (n || 4)));
      const A = Math.floor(a / p - 1e-9) * p, B = Math.ceil(b / p + 1e-9) * p;
      let k = Math.round((B - A) / p); while(k > 8 && k % 2 === 0) k /= 2;
      return [A, B, Math.max(2, k)];   // bornes et nombre de graduations (pas rond)
    }
    const fmtAxe = d => v => moins(nb(v, d));
    // graphe peu haut (téléphone) : un nombre sur deux, zéro toujours écrit, pour garder 18 px entre deux nombres
    const fmtAxeG = (d, a, b, n, h) => {
      const p = (b - a) / n, ref = a <= 0 && b >= 0 ? 0 : a, saut = h / n < 18;
      return v => saut && Math.abs(Math.round((v - ref) / p)) % 2 ? '' : moins(nb(v, d));
    };
    const extremes = (fn, n) => { let a = Infinity, b = -Infinity; for(let i = 0; i <= (n || 720); i++){ const v = fn(360 * i / (n || 720)); a = Math.min(a, v); b = Math.max(b, v); } return [a, b]; };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, chap = T.chap;
      const hm = Math.round(H * (compact ? 0.47 : 0.52));
      const M = { x: 10, y: 8, l: W - 20, h: hm - 8 };
      let g1, g2;
      if(compact){ const gx = 52, gl = W - gx - 14, gh = Math.max(60, (H - hm - 96) / 2); g1 = { x: gx, y: hm + 28, l: gl, h: gh }; g2 = { x: gx, y: g1.y + gh + 48, l: gl, h: gh }; }
      else { const gx = 60, gl = (W - gx - 22 - 70) / 2, gh = H - hm - 58; g1 = { x: gx, y: hm + 30, l: gl, h: gh }; g2 = { x: gx + gl + 70, y: hm + 30, l: gl, h: gh }; }
      // séparation entre le mécanisme et les graphes
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(14, hm - 2); ctx.lineTo(W - 14, hm - 2); ctx.stroke();
      const th = P.th * RAD, axeTh = { xmin: 0, xmax: 360, nx: 4, fmtX: v => nb(v, 0) + '°' };

      if(mode === 'bielle'){
        const { r, L, e } = P, w = P.N1 * TAU / 60, m = bielle(th, r, L, e), ext = Math.max(r, Math.abs(e) + 14);
        const s = Math.min((M.l - (compact ? 70 : 150)) / (2 * r + L + 30), (M.h - 76) / (2 * ext + 20));
        const ox = M.x + (compact ? 30 : 56) + r * s, oy = M.y + M.h * 0.54;
        const X = x => ox + x * s, Y = y => oy - y * s;
        const A = [X(m.A[0]), Y(m.A[1])], B = [X(m.lam), Y(e)], va = compact ? 46 : 60;
        // guidage, trajectoire de A, bâti
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, r * s, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        trait(ctx, [ox - r * s - 12, Y(e)], [M.x + M.l, Y(e)], C.muted, 1, true);
        const lmin = Math.sqrt(Math.max(0, (L - r) * (L - r) - e * e)), lmax = Math.sqrt((L + r) * (L + r) - e * e);
        const x1 = X(lmin) - 30, x2 = Math.min(M.x + M.l - 4, X(lmax) + 30);
        hachures(ctx, C, x1, x2, Y(e) - 16, -1); hachures(ctx, C, x1, x2, Y(e) + 16, 1);
        bati(ctx, C, [ox, oy]);
        // CIR de la bielle
        let rapport = Math.abs(m.k) / r, cir = null;
        if(Math.abs(Math.cos(th)) > 0.02){
          const Is = [X(m.lam), Y(m.lam * Math.tan(th))];
          ctx.save(); ctx.beginPath(); ctx.rect(M.x, M.y, M.l, M.h); ctx.clip();
          const coupe = q => p => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), l = Math.min(d, 3000); return [p[0] + (q[0] - p[0]) * l / d, p[1] + (q[1] - p[1]) * l / d]; };
          trait(ctx, A, coupe(Is)(A), C.accent2, 1, true); trait(ctx, B, coupe(Is)(B), C.accent2, 1, true);
          ctx.restore();
          const dedans = Is[0] > M.x + 4 && Is[0] < M.x + M.l - 4 && Is[1] > M.y + 4 && Is[1] < M.y + M.h - 4;
          if(dedans){ ctx.fillStyle = C.accent2; ctx.beginPath(); ctx.arc(Is[0], Is[1], 5, 0, TAU); ctx.fill(); texte(ctx, C, 'I (CIR de 2/0)', Is[0] - 9, Is[1], 'right', C.accent2); }
          cir = { dedans, IB: Math.abs(m.lam * Math.tan(th) - e) };
        }
        // pièces
        trait(ctx, [ox, oy], A, chap, 4.5);
        trait(ctx, A, B, C.accent2, 4.5);
        ctx.fillStyle = C.paper; ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.fillRect(B[0] - 22, B[1] - 13, 44, 26); ctx.strokeRect(B[0] - 22, B[1] - 13, 44, 26);
        pivot(ctx, C, A); pivot(ctx, C, B); pivot(ctx, C, [ox, oy]);
        arcAngle(ctx, C, [ox, oy], 22, 0, ((th % TAU) + TAU) % TAU, 'θ');
        // vitesses : V(A, 1/0), V(B, 3/0) et la composition V(B) = V(A) + BA ∧ Ω(2/0)
        const vA = [A[0] - va * Math.sin(th), A[1] - va * Math.cos(th)], vB = [B[0] + va * m.k / r, B[1]];
        const lb = va * L * m.kb / r, cA = [B[0] - va * Math.sin(th), B[1] - va * Math.cos(th)];
        const cB = [cA[0] - lb * Math.sin(m.beta), cA[1] - lb * Math.cos(m.beta)];
        ctx.globalAlpha = 0.55; fleche(ctx, B, cA, chap); ctx.globalAlpha = 1;
        fleche(ctx, cA, cB, C.accent2);
        fleche(ctx, A, vA, chap); fleche(ctx, B, vB, C.green);
        nomVecteur(ctx, C, vA, 'V(A, 1/0)', vA[0] + (Math.cos(th) > 0 ? 6 : -6), vA[1] + (Math.sin(th) > 0.3 ? -8 : 10), Math.cos(th) > 0 ? 'left' : 'right', chap);
        // nom de V(B, 3/0) du côté de la glissière opposé à la construction V(A) + BA ∧ Ω
        if(Math.abs(m.k) > 0.03 * r) nomVecteur(ctx, C, vB, 'V(B, 3/0)', vB[0] + (m.k > 0 ? 6 : -6), B[1] + (cA[1] > B[1] + 1 ? -30 : 30), m.k > 0 ? 'left' : 'right', C.green);
        // « BA ∧ Ω » du côté où part la flèche, le nom de B de l'autre côté du piston
        const gauche = cA[0] < B[0];
        if(!compact && Math.abs(lb) > 14) texte(ctx, C, 'BA ∧ Ω(2/0)', gauche ? Math.min(cA[0], cB[0]) - 8 : Math.max(cA[0], cB[0]) + 8, (cA[1] + cB[1]) / 2, gauche ? 'right' : 'left', C.accent2, PETITE);
        texte(ctx, C, 'O', ox - 12, oy - 10, 'right'); texte(ctx, C, 'A', A[0] + 10, A[1] + (Math.sin(th) >= 0 ? -10 : 12)); texte(ctx, C, 'B', gauche ? B[0] + 28 : B[0] - 28, B[1] - 22, gauche ? 'left' : 'right');
        const xl = M.x + M.l - 4; texte(ctx, C, 'manivelle 1', xl, M.y + 12, 'right', chap); texte(ctx, C, 'bielle 2', xl, M.y + 30, 'right', C.accent2); texte(ctx, C, 'piston 3', xl, M.y + 48, 'right', C.green);
        // graphes : λ(θ) et dλ/dt(θ)
        const lam = d => bielle(d * RAD, r, L, e).lam, vit = d => bielle(d * RAD, r, L, e).k * w / 1000;
        const [la, lbb, n1] = bornes(lmin - 5, lmax + 5), [va2, vb2] = extremes(vit), vm = Math.max(Math.abs(va2), Math.abs(vb2)), [v1, v2, n2] = bornes(-vm, vm);
        const G1 = I.graphe(T, g1, Object.assign({ ymin: la, ymax: lbb, ny: n1, fmtY: fmtAxeG(0, la, lbb, n1, g1.h), titreY: compact ? 'λ (mm)' : 'position du piston λ (mm)', titreX: 'θ' }, axeTh));
        decouper(ctx, g1); courbe(ctx, G1, lam, 0, 360, chap, 2.2); ctx.restore();
        repere(ctx, C, G1, g1, P.th, m.lam, chap);
        const G2 = I.graphe(T, g2, Object.assign({ ymin: v1, ymax: v2, ny: n2, fmtY: fmtAxeG(v2 - v1 < 4 ? 1 : 0, v1, v2, n2, g2.h), titreY: compact ? 'vitesse du piston (m/s)' : 'vitesse du piston dλ/dt (m/s)', titreX: 'θ' }, axeTh));
        decouper(ctx, g2); courbe(ctx, G2, x => 0, 0, 360, C.muted, 1, true, 2); courbe(ctx, G2, vit, 0, 360, C.green, 2.2); ctx.restore();
        repere(ctx, C, G2, g2, P.th, m.k * w / 1000, C.green);
        // bilan
        const vp = m.k * w / 1000, course = lmax - lmin;
        if(Math.abs(m.k) < 0.04 * r) badge('Point mort : manivelle et bielle alignées, le piston s\'arrête (dλ/dθ ≈ 0)');
        else if(!cir) badge('Bielle en translation instantanée : CIR à l\'infini, la vitesse de B est celle de A');
        else badge('Le piston ' + (vp < 0 ? 'recule' : 'avance') + ' à ' + nb(Math.abs(vp), 2) + ' m/s ; CIR de la bielle ' + (cir.dedans ? 'tracé en I' : 'hors du cadre') + ', rapport des vitesses de B et de A : IB / IA = ' + nb(rapport, 2));
        info([['Position du piston λ', nb(m.lam, 1) + ' mm'], ['Vitesse du piston dλ/dt', nbs(vp, 2) + ' m/s'], ['Inclinaison de la bielle β', nbs(m.beta / RAD, 1) + '°'], ['Rapport V_B / V_A (= IB / IA)', nb(rapport, 3)], ['Course (entre les points morts)', nb(course, 1) + ' mm' + (Math.abs(e) > 0.5 ? ' (2r = ' + nb(2 * r, 0) + ' mm)' : '')]]);
        dessiner.etat = { mode, lam: m.lam, vp, beta: m.beta, rapport, course };
      }

      if(mode === 'came'){
        const e = P.ex, R = P.R, rho = P.rho, gal = P.type === 'galet', w = P.N2 * TAU / 60, m = came(th, e, R, rho, gal);
        const yHaut = e + R + (gal ? 2 * rho : 0) + 44, s = Math.min((M.l - (compact ? 150 : 300)) / (2 * (e + R)), (M.h - 26) / (yHaut + e + R + 4));
        const ox = M.x + Math.max((compact ? 24 : 70) + (e + R) * s, M.l * (compact ? 0.45 : 0.38)), oy = M.y + 6 + yHaut * s;
        const X = x => ox + x * s, Y = y => oy - y * s, Cs = [X(m.C[0]), Y(m.C[1])], Is = [X(m.I[0]), Y(m.I[1])];
        // came 1
        ctx.fillStyle = chap; ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.arc(Cs[0], Cs[1], R * s, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = chap; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Cs[0], Cs[1], R * s, 0, TAU); ctx.stroke();
        trait(ctx, [ox, oy], Cs, chap, 2.5);
        ctx.fillStyle = chap; ctx.beginPath(); ctx.arc(Cs[0], Cs[1], 3, 0, TAU); ctx.fill();
        bati(ctx, C, [ox, oy]);
        trait(ctx, [ox, oy], [ox + 50, oy], C.muted, 1, true);
        arcAngle(ctx, C, [ox, oy], 22, 0, ((th % TAU) + TAU) % TAU, 'θ');
        // poussoir 2 (et galet 3)
        const yg = Y(e + R + (gal ? 2 * rho : 0) + 8), yt = M.y + 4;
        hachuresV(ctx, C, ox - 10, yt + 4, yg, -1); hachuresV(ctx, C, ox + 10, yt + 4, yg, 1);
        if(gal){
          const G = [X(0), Y(m.G[1])];
          trait(ctx, G, [ox, yt], C.green, 4);
          ctx.fillStyle = C.paper; ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(G[0], G[1], rho * s, 0, TAU); ctx.fill(); ctx.stroke();
          pivot(ctx, C, G, 4);
          trait(ctx, Cs, G, C.muted, 1, true);
        } else {
          const yf = Y(m.y), lf = (e + 18) * s;
          trait(ctx, [ox - lf, yf], [ox + lf, yf], C.green, 4); trait(ctx, [ox, yf], [ox, yt], C.green, 4);
        }
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(Is[0], Is[1], 3.2, 0, TAU); ctx.fill();
        // vitesses au contact
        const kv = (compact ? 52 : 66) / (e + R), v10 = [-m.I[1], m.I[0]];     // V(I, 1/0) / θ̇, en mm/rad
        const t10 = [Is[0] + v10[0] * kv, Is[1] - v10[1] * kv];
        let vg = 0, w32 = 0;
        if(!gal){
          const t20 = [Is[0], Is[1] - m.k * kv];
          fleche(ctx, Is, t10, chap); fleche(ctx, t10, t20, C.accent2); fleche(ctx, Is, t20, C.green);
          nomVecteur(ctx, C, t10, 'V(I, 1/0)', t10[0] - 6, t10[1] + (v10[1] > 0 ? -10 : 12), 'right', chap);
          nomVecteur(ctx, C, t20, 'V(I, 2/0)', t20[0] + 8, t20[1] + (m.k > 0 ? -4 : 8), 'left', C.green);
          if(!compact) nomVecteur(ctx, C, t20, 'V(I, 2/1)', (t10[0] + t20[0]) / 2, Math.min(t10[1], t20[1]) - 12, 'center', C.accent2);
          vg = m.I[1] * w / 1000;
        } else {
          const G = [X(0), Y(m.G[1])], tg = [G[0], G[1] - m.k * kv];
          fleche(ctx, Is, t10, chap); fleche(ctx, G, tg, C.green);
          nomVecteur(ctx, C, t10, compact ? 'V(I, 1/0)' : 'V(I, 1/0) = V(I, 3/0)', t10[0] + (v10[0] < 0 ? -6 : 6), t10[1] + 12, v10[0] < 0 ? 'right' : 'left', chap);
          if(Math.abs(m.k) > 0.05 * e) nomVecteur(ctx, C, tg, 'V(G, 2/0)', tg[0] + 10 + rho * s, tg[1], 'left', C.green);
          const t = [-m.n[1], m.n[0]];
          w32 = (m.k * t[1] - (v10[0] * t[0] + v10[1] * t[1])) / rho * w;   // rotation du galet par rapport au poussoir (rad/s)
        }
        texte(ctx, C, 'O', ox - 12, oy + 4, 'right'); texte(ctx, C, 'C', Cs[0] + 8, Cs[1] + 10); texte(ctx, C, 'I', Is[0] + (gal ? 8 : 6), Is[1] + (gal ? 10 : 12));
        const xl = M.x + M.l - 4; texte(ctx, C, 'came 1', xl, M.y + 12, 'right', chap); texte(ctx, C, gal ? 'poussoir 2 et galet 3' : 'poussoir 2 (plat)', xl, M.y + 30, 'right', C.green);
        // graphes : y(θ) et dy/dt(θ), le poussoir de l'autre type en pointillés
        const pos = (d, g) => came(d * RAD, e, R, rho, g).y, vit = (d, g) => came(d * RAD, e, R, rho, g).k * w / 1000;
        const [ya, yb, n1] = bornes(Math.min(R - e, R + rho - e) - 2, Math.max(R + e, R + rho + e) + 2), [v1, v2] = extremes(d => Math.max(Math.abs(vit(d, true)), Math.abs(vit(d, false))));
        const [vy1, vy2, n2] = bornes(-v2, v2);
        const G1 = I.graphe(T, g1, Object.assign({ ymin: ya, ymax: yb, ny: n1, fmtY: fmtAxeG(0, ya, yb, n1, g1.h), titreY: compact ? 'y (mm)' : 'position du poussoir y (mm)', titreX: 'θ' }, axeTh));
        decouper(ctx, g1); courbe(ctx, G1, d => pos(d, !gal), 0, 360, C.muted, 1.4, true); courbe(ctx, G1, d => pos(d, gal), 0, 360, chap, 2.2); ctx.restore();
        repere(ctx, C, G1, g1, P.th, m.y, chap);
        legende(ctx, C, g1.x + 8, g1.y + 12, [[gal ? 'galet' : 'poussoir plat', chap], [gal ? 'poussoir plat' : 'galet', C.muted, true]]);
        const G2 = I.graphe(T, g2, Object.assign({ ymin: vy1, ymax: vy2, ny: n2, fmtY: fmtAxeG(vy2 - vy1 < 4 ? 1 : 0, vy1, vy2, n2, g2.h), titreY: compact ? 'vitesse (m/s)' : 'vitesse du poussoir dy/dt (m/s)', titreX: 'θ' }, axeTh));
        decouper(ctx, g2); courbe(ctx, G2, x => 0, 0, 360, C.muted, 1, true, 2); courbe(ctx, G2, d => vit(d, !gal), 0, 360, C.muted, 1.4, true); courbe(ctx, G2, d => vit(d, gal), 0, 360, C.green, 2.2); ctx.restore();
        repere(ctx, C, G2, g2, P.th, m.k * w / 1000, C.green);
        // bilan
        const vp = m.k * w / 1000, [vmin, vmax] = extremes(d => vit(d, gal));
        if(Math.abs(m.k) < 0.04 * e) badge('Poussoir en position ' + (m.y > (gal ? R + rho : R) ? 'haute' : 'basse') + ' : sa vitesse s\'annule, il change de sens');
        else if(!gal) badge('Poussoir plat : la face glisse en permanence sur la came, ici à ' + nb(Math.abs(vg), 2) + ' m/s');
        else badge('Galet : il roule sans glisser sur la came et tourne à ' + nb(Math.abs(w32) * 60 / TAU, 0) + ' tr/min par rapport au poussoir');
        info([['Position du poussoir y', nb(m.y, 1) + ' mm'], ['Vitesse du poussoir dy/dt', nbs(vp, 2) + ' m/s'], ['Course', nb(2 * e, 0) + ' mm (2e)'], gal ? ['Rotation du galet par rapport au poussoir', nbs(w32 * 60 / TAU, 0) + ' tr/min'] : ['Vitesse de glissement face / came', nb(Math.abs(vg), 2) + ' m/s'], ['Vitesse maximale du poussoir', nb(Math.max(Math.abs(vmin), Math.abs(vmax)), 2) + ' m/s']]);
        dessiner.etat = { mode, y: m.y, vp, vg, w32, galet: gal };
      }

      if(mode === 'coulisse'){
        const r = P.rk, d = P.d, w = P.N3 * TAU / 60, m = coulisse(th, r, d), Lc = d + r + 30;
        const xext = Math.max(r, Lc * r / d) + 12, s = Math.min((M.l - (compact ? 110 : 280)) / (2 * xext), (M.h - 40) / (d + r + 64));
        const ox = M.x + (compact ? 20 : 70) + xext * s, oy = M.y + 14 + (r + 36) * s;
        const X = x => ox + x * s, Y = y => oy - y * s, Op = [X(0), Y(-d)], A = [X(m.A[0]), Y(m.A[1])];
        const u2 = [Math.cos(m.phi), -Math.sin(m.phi)], fin = [Op[0] + Lc * s * u2[0], Op[1] + Lc * s * u2[1]];
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, r * s, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        trait(ctx, [ox, oy], [ox + 46, oy], C.muted, 1, true); trait(ctx, Op, [Op[0] + 52, Op[1]], C.muted, 1, true);
        // positions extrêmes de la coulisse (OA ⟂ O'A)
        const a = Math.asin(r / d);
        [Math.PI / 2 - a, Math.PI / 2 + a].forEach(p => trait(ctx, Op, [Op[0] + Lc * s * Math.cos(p), Op[1] - Lc * s * Math.sin(p)], C.grid, 1.4, true));
        trait(ctx, Op, fin, C.accent2, 5);
        // coulisseau 3 en A, le long de x2
        const n2 = [-u2[1], u2[0]], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a1, a2]) => [A[0] + 15 * a1 * u2[0] + 8 * a2 * n2[0], A[1] + 15 * a1 * u2[1] + 8 * a2 * n2[1]]);
        ctx.fillStyle = C.paper; ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
        trait(ctx, [ox, oy], A, chap, 4);
        bati(ctx, C, Op); pivot(ctx, C, [ox, oy]); pivot(ctx, C, A, 4.5);
        arcAngle(ctx, C, [ox, oy], 20, 0, ((th % TAU) + TAU) % TAU, 'θ');
        arcAngle(ctx, C, Op, 30, 0, m.phi, 'φ');
        // vitesses en A : V(A, 1/0) = V(A, 3/2) + V(A, 2/0)
        const va = compact ? 50 : 62, y1 = [-Math.sin(th), -Math.cos(th)], y2 = [-Math.sin(m.phi), -Math.cos(m.phi)];
        const t10 = [A[0] + va * y1[0], A[1] + va * y1[1]], l20 = va * m.mu * m.kphi / r, t20 = [A[0] + l20 * y2[0], A[1] + l20 * y2[1]];
        fleche(ctx, A, t20, C.accent2); fleche(ctx, t20, t10, C.green); fleche(ctx, A, t10, chap);
        nomVecteur(ctx, C, t10, 'V(A, 1/0)', t10[0] + (y1[0] >= 0 ? 6 : -6), t10[1] - 8, y1[0] >= 0 ? 'left' : 'right', chap);
        if(Math.abs(l20) > 12) nomVecteur(ctx, C, t20, 'V(A, 2/0)', t20[0] + (y2[0] * l20 >= 0 ? 6 : -6), t20[1] + 12, y2[0] * l20 >= 0 ? 'left' : 'right', C.accent2);
        if(!compact && Math.abs(m.kmu) > 0.12 * r) nomVecteur(ctx, C, t10, 'V(A, 3/2)', (t20[0] + t10[0]) / 2 + 8, (t20[1] + t10[1]) / 2 + 14, 'left', C.green);
        texte(ctx, C, 'O', ox - 12, oy - 8, 'right'); texte(ctx, C, 'O′', Op[0] - 14, Op[1] - 4, 'right'); texte(ctx, C, 'A', A[0] + 12, A[1] + 14);
        const xl = M.x + M.l - 4; texte(ctx, C, 'manivelle 1', xl, M.y + 12, 'right', chap); texte(ctx, C, 'coulisse 2', xl, M.y + 30, 'right', C.accent2); texte(ctx, C, 'coulisseau 3', xl, M.y + 48, 'right', C.green);
        // graphes : φ(θ) et dφ/dt(θ), retour (dφ/dt < 0) grisé
        const ph = dd => coulisse(dd * RAD, r, d).phi / RAD, vit = dd => coulisse(dd * RAD, r, d).kphi * w;
        const [f1, f2, n1] = bornes(90 - a / RAD - 2, 90 + a / RAD + 2), [w1, w2] = extremes(vit), [vy1, vy2, nv] = bornes(Math.min(w1, -0.1), Math.max(w2, 0.1));
        const ra = 180 + a / RAD, rb = 360 - a / RAD;
        const G1 = I.graphe(T, g1, Object.assign({ ymin: f1, ymax: f2, ny: n1, fmtY: fmtAxeG(0, f1, f2, n1, g1.h), titreY: compact ? 'φ (°)' : 'angle de la coulisse φ (°)', titreX: 'θ' }, axeTh));
        zone(ctx, C, G1, g1, ra, rb); decouper(ctx, g1); courbe(ctx, G1, ph, 0, 360, C.accent2, 2.2); ctx.restore();
        repere(ctx, C, G1, g1, P.th, m.phi / RAD, C.accent2);
        const G2 = I.graphe(T, g2, Object.assign({ ymin: vy1, ymax: vy2, ny: nv, fmtY: fmtAxeG(vy2 - vy1 < 4 ? 1 : 0, vy1, vy2, nv, g2.h), titreY: compact ? 'dφ/dt (rad/s)' : 'vitesse angulaire de la coulisse (rad/s)', titreX: 'θ' }, axeTh));
        zone(ctx, C, G2, g2, ra, rb); decouper(ctx, g2); courbe(ctx, G2, x => 0, 0, 360, C.muted, 1, true, 2); courbe(ctx, G2, vit, 0, 360, C.accent2, 2.2); ctx.restore();
        repere(ctx, C, G2, g2, P.th, m.kphi * w, C.accent2);
        texte(ctx, C, 'retour', G2.X((ra + rb) / 2), g2.y + 12, 'center', C.muted, PETITE);
        // bilan
        const Tt = 60 / P.N3, tA = Tt * (Math.PI + 2 * a) / TAU, tR = Tt * (Math.PI - 2 * a) / TAU;
        if(Math.abs(m.kphi) < 0.03 * r / d) badge('Position extrême : OA ⟂ O′A, la coulisse s\'arrête et change de sens');
        else if(m.kphi > 0) badge('Aller (lent) : la coulisse tourne à ' + nb(m.kphi * w, 2) + ' rad/s');
        else badge('Retour rapide : la coulisse tourne à ' + nb(Math.abs(m.kphi * w), 2) + ' rad/s en sens inverse');
        info([['Angle de la coulisse φ', nb(m.phi / RAD, 1) + '° (entre ' + nb(90 - a / RAD, 1) + ' et ' + nb(90 + a / RAD, 1) + '°)'], ['Vitesse angulaire de la coulisse', nbs(m.kphi * w, 2) + ' rad/s'], ['Position du coulisseau μ = O′A', nb(m.mu, 1) + ' mm'], ['Glissement du coulisseau dμ/dt', nbs(m.kmu * w / 1000, 3) + ' m/s'], ['Durées aller / retour', nb(tA, 2) + ' s / ' + nb(tR, 2) + ' s (rapport ' + nb(tA / tR, 2) + ')']]);
        dessiner.etat = { mode, phi: m.phi, wphi: m.kphi * w, mu: m.mu, rapport: tA / tR };
      }
    }
    window.drawCine = dessiner;

    function changerMode(b){
      mode = b.dataset.cineMode;
      document.querySelectorAll('#cine-simu [data-cine-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }
    document.querySelectorAll('#cine-simu [data-cine-mode]').forEach(b => b.addEventListener('click', () => changerMode(b)));
    document.querySelectorAll('#cine-simu .sim-controls input, #cine-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    // animation ralentie : un quart de tour par seconde, quelle que soit la fréquence de rotation affichée
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => !!P.anim && I.affiche(canvas), avance: dt => { const t = $('th'); t.value = ((+t.value + 90 * dt) % 360).toFixed(1); dessiner(); } });
    lire();
  })();
})();
