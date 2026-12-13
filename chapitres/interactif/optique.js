/* ===== Lentilles minces et instruments, 1ʳᵉ année (optique, préfixe opt) =====
   Schémas interactifs du cours (§3 : construction de l'image d'un objet réel ou virtuel par une lentille
   convergente ou divergente ; §5 : distance objet-écran minimale 4f′ et méthode de Bessel) et simulateur
   « Lentilles minces et instruments » : une lentille (rayons particuliers, nature de l'image), association
   de deux lentilles, œil (accommodation, myopie, hypermétropie, correction), appareil photographique
   (profondeur de champ, diaphragme, focale, durée d'exposition), lunette astronomique afocale.
   Optique paraxiale : chaque rayon (hauteur y, pente u) devient u′ = u − y/f′ à la traversée d'une lentille.
   Remplace l'ancien simulateur d'index.html (une lentille). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const conj = (oa, f) => { const v = 1 / f + 1 / oa; return Math.abs(v) < 1e-9 ? Infinity : 1 / v; };   // 1/OA′ − 1/OA = 1/f′

  /* ================= Schémas du cours ================= */

  /* §3 — construction : rayon parallèle (→ F′), rayon par O, rayon par F (→ parallèle) */
  I.figure('opt-construction', {
    titre: 'Construction de l\'image d\'un objet par une lentille mince',
    vue: [600, 300], vueEtroite: [360, 300],
    reglages: [
      { id: 'type', lib: 'Lentille', type: 'choix', options: [['c', 'convergente'], ['d', 'divergente']], val: 'c' },
      { id: 'oa', lib: 'Position de l\'objet OA (f′ = ±3)', min: -12, max: 6, pas: 0.1, val: -5, fmt: v => moins(nb(v, 1)) + (v > 0.25 ? ' (objet virtuel)' : '') }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, fp = P.type === 'c' ? 3 : -3, ab = 1.4;
      const oa = Math.abs(P.oa) < 0.25 ? (P.oa < 0 ? -0.25 : 0.25) : P.oa, virt = oa > 0, oap = conj(oa, fp), g = isFinite(oap) ? oap / oa : Infinity;
      const xa = -13, xb = 14, ox = 20 + (f.W - 40) * (-xa) / (xb - xa), sx = (f.W - 40) / (xb - xa), oy = (f.H + 50) / 2 + 6, sy = Math.min(sx * (N ? 2.2 : 1.3), (f.H - 70) / 2 / 4.4);
      const X = x => ox + sx * x, Y = y => oy - sy * y;
      // segments découpés au cadre du dessin (sous les deux lignes de texte), pour qu'aucun rayon ne déborde de la figure
      const yh = (oy - 50) / sy, yl = (oy - f.H + 4) / sy;
      const ligne = (x1, y1, x2, y2, att) => { let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
        const ok = [[-dx, x1 - xa], [dx, xb - x1], [-dy, y1 - yl], [dy, yh - y1]].every(([p, q]) => { if(Math.abs(p) < 1e-12) return q >= 0; const r = q / p; if(p < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } return true; });
        if(ok && t1 > t0) el('line', Object.assign({ x1: X(x1 + t0 * dx), y1: Y(y1 + t0 * dy), x2: X(x1 + t1 * dx), y2: Y(y1 + t1 * dy) }, att)); };
      // étiquettes sous l'axe : une rangée plus bas si la place est prise
      const pris = [];
      const etiq = (x, l, dx) => { const px = X(x) + (dx || 0), w = 7 * l.length + 6; let r = 0; while(r < 3 && pris.some(q => q.r === r && Math.abs(q.x - px) < (q.w + w) / 2)) r++; pris.push({ r, x: px, w }); texte(f.svg, px, oy + 18 + 16 * r, l, { class: 'lab-it', 'text-anchor': 'middle' }); };
      el('line', { x1: X(xa), y1: oy, x2: X(xb), y2: oy, class: 'sk-axis' });
      el('line', { x1: X(0), y1: Y(-4), x2: X(0), y2: Y(4), class: 'sk-ink', 'stroke-width': 2.2 });
      const tete = (y, s) => el('polyline', { points: I.pts(P.type === 'c' ? [[X(0) - 7, Y(y) + 8 * s], [X(0), Y(y)], [X(0) + 7, Y(y) + 8 * s]] : [[X(0) - 7, Y(y) - 8 * s], [X(0), Y(y)], [X(0) + 7, Y(y) - 8 * s]]), class: 'sk-ink', fill: 'none', 'stroke-width': 2 });
      tete(4, 1); tete(-4, -1);
      // image renversée : sa flèche descend sous l'axe et occupe la place des étiquettes à son pied
      const ybI = isFinite(oap) ? Math.max(-4.3, Math.min(4.3, g * ab)) : 0, visI = isFinite(oap) && Math.abs(oap) < 40 && oap > xa && oap < xb;
      if(visI && ybI < 0) for(let r = 0; r < 3; r++) if(oy + 10 + 16 * r < Y(ybI)) pris.push({ r, x: X(oap), w: 14 });
      etiq(0, 'O', 10);
      [[-fp, 'F'], [fp, 'F′']].forEach(([x, l]) => { el('circle', { cx: X(x), cy: oy, r: 3.5, class: 'fl-ink' }); etiq(x, l); });
      // objet AB ; objet virtuel (après la lentille) : flèche en tirets, les rayons incidents visent B
      el('line', { x1: X(oa), y1: oy, x2: X(oa), y2: Y(ab), class: 'sk-accent', 'stroke-width': 3, 'stroke-dasharray': virt ? '5 4' : null, 'marker-end': 'url(#sk-arrow-accent)' }); etiq(oa, 'A', -6); texte(f.svg, X(oa) - 8, Y(ab), 'B', { class: 'lab-it', 'text-anchor': 'end' });
      // rayon (hauteur y, pente u) depuis B, réfracté en O : u′ = u − y/f′ ; tracé réel (plein) et prolongements (tirets)
      const rayon = (u, cls) => { const yL = ab + u * (0 - oa), u2 = u - yL / fp;
        if(virt){ ligne(xa, ab + u * (xa - oa), 0, yL, { class: cls, 'stroke-width': 1.8 });
          ligne(0, yL, oa, ab, { class: cls, 'stroke-width': 1, 'stroke-dasharray': '4 4' }); }
        else ligne(oa, ab, 0, yL, { class: cls, 'stroke-width': 1.8 });
        ligne(0, yL, xb, yL + u2 * xb, { class: cls, 'stroke-width': 1.8 });
        if(isFinite(oap) && oap < 0) ligne(0, yL, Math.max(xa, oap - 1), yL + u2 * Math.max(xa, oap - 1), { class: cls, 'stroke-width': 1, 'stroke-dasharray': '4 4' }); };
      rayon(0, 'sk-chap'); rayon(-ab / (0 - oa) * 1, 'sk-green'); if(Math.abs(oa + fp) > 0.15){ rayon((0 - ab) / (-fp - oa), 'sk-amber'); }
      if(isFinite(oap) && Math.abs(oap) < 40){ const yb = g * ab, vis = oap > xa && oap < xb;
        if(vis) el('line', { x1: X(oap), y1: oy, x2: X(oap), y2: Y(Math.max(-4.3, Math.min(4.3, yb))), class: 'sk-accent', 'stroke-width': 3, 'stroke-dasharray': oap < 0 ? '5 4' : null, 'marker-end': 'url(#sk-arrow-accent)' });
        if(vis){ if(ybI < 0) texte(f.svg, X(oap) + 6, oy - 8, 'A′', { class: 'lab-it' }); else etiq(oap, 'A′', 6); } }
      const nat = (virt ? (N ? 'objet virtuel : ' : 'objet virtuel ; ') : '') + (!isFinite(oap) ? 'image à l\'infini' + (virt || N ? '' : ' (objet dans le plan focal objet)') : (oap > 0 ? 'image réelle' : 'image virtuelle') + ', ' + (g > 0 ? 'droite' : 'renversée') + ', ' + (Math.abs(g) > 1 ? 'agrandie' : 'réduite'));
      texte(f.svg, 12, 22, nat, { class: 'lab-b' });
      texte(f.svg, 12, 40, isFinite(oap) ? 'OA′ = ' + moins(nb(oap, 2)) + ' ; γ = OA′/OA = ' + moins(nb(g, 2)) + (Math.abs(oap) > 13 ? ' (image hors du cadre)' : '') : 'les rayons émergent parallèles entre eux', { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — image réelle sur un écran à la distance D de l'objet : D = p²/(p − f′) ≥ 4f′, deux positions si D > 4f′ */
  I.figure('opt-bessel', {
    titre: 'Distance objet-écran : au moins 4f′, et deux positions de la lentille au-delà',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'D', lib: 'Distance objet-écran D (en unités de f′)', min: 3, max: 8, pas: 0.05, val: 5, fmt: v => nb(v, 2) + ' f′' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, D = P.D, xa = 1, xb = 7, ya = 0, yb = 9;
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = x => x0 + (x1 - x0) * (x - xa) / (xb - xa), Y = v => y0 - (y0 - y1) * (v - ya) / (yb - ya);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [2, 3, 4, 5, 6].forEach(x => texte(f.svg, X(x), y0 + 16, x + 'f′', { class: 'lab-muted', 'text-anchor': 'middle' }));
      [4, 8].forEach(v => texte(f.svg, x0 - 4, Y(v) + 4, v + 'f′', { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'p = OA', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'D', { class: 'lab-it' });
      const c = []; for(let i = 0; i <= 300; i++){ const x = 1.12 + (xb - 1.12) * i / 300, v = x * x / (x - 1); if(v <= yb) c.push([X(x), Y(v)]); }
      el('polyline', { points: I.pts(c), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      el('line', { x1: x0, y1: Y(4), x2: x1, y2: Y(4), class: 'sk-dash' });
      el('line', { x1: x0, y1: Y(D), x2: x1, y2: Y(D), class: 'sk-accent', 'stroke-width': 1.6 });
      const disc = D * D - 4 * D;
      if(disc >= 0){ const p1 = (D - Math.sqrt(disc)) / 2, p2 = (D + Math.sqrt(disc)) / 2;
        [p1, p2].forEach(p => { el('circle', { cx: X(p), cy: Y(D), r: 5, class: 'fl-accent' }); el('line', { x1: X(p), y1: Y(D), x2: X(p), y2: y0, class: 'sk-accent', 'stroke-width': 1, 'stroke-dasharray': '3 3' }); });
        texte(f.svg, 12, 22, D > 4.001 ? (N ? 'deux positions, d = ' + nb(Math.sqrt(disc), 2) + ' f′' : 'D > 4f′ : deux positions nettes, distantes de d = √(D² − 4Df′) = ' + nb(Math.sqrt(disc), 2) + ' f′') : (N ? 'une seule position, p = 2f′' : 'D = 4f′ : une seule position, p = 2f′ (grandissement −1)'), { class: 'lab-b' });
        texte(f.svg, 12, 40, N ? 'p₁ = ' + nb(p1, 2) + ' f′ ; p₂ = ' + nb(p2, 2) + ' f′' : 'p₁ = ' + nb(p1, 2) + ' f′ (γ = ' + moins(nb(-(D - p1) / p1, 2)) + ') ; p₂ = ' + nb(p2, 2) + ' f′ (γ = ' + moins(nb(-(D - p2) / p2, 2)) + ') ; Bessel : f′ = (D² − d²)/(4D)', { class: 'lab-muted' });
      } else { texte(f.svg, 12, 22, N ? 'D < 4f′ : aucune image nette' : 'D < 4f′ : aucune position de la lentille ne donne d\'image nette sur l\'écran', { class: 'lab-b' }); texte(f.svg, 12, 40, N ? 'écran à au moins 4f′ de l\'objet' : 'il faut éloigner l\'écran à au moins 4f′ de l\'objet', { class: 'lab-muted' }); }
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('opt-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'lentille';
    const P = {};
    const OEIL = ['œil normal', 'œil myope', 'œil hypermétrope'];
    const NS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];          // nombres d'ouverture (facteur √2)
    const CTRL = { lentille: ['f1', 'oa', 'ab'], deux: ['f1', 'f2', 'e', 'oa'], oeil: ['oeil', 'D', 'corr'], photo: ['fp', 'N', 'x0', 'eps'], lunette: ['f1', 'f2', 'al'] };
    const TOUS = ['f1', 'f2', 'e', 'oa', 'ab', 'oeil', 'D', 'al', 'corr', 'fp', 'N', 'x0', 'eps'];
    const IND = ['₁', '₂'];
    const ecrire = (k, t) => { const e = $(k); if(e) e.textContent = t; };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const fv = v => (Math.abs(v) < 1 ? (v < 0 ? -1 : 1) : v);
      P.f1 = fv(P.f1); P.f2 = fv(P.f2);
      ecrire('f1-val', moins(nb(P.f1, 1)) + ' cm'); ecrire('f2-val', moins(nb(P.f2, 1)) + ' cm'); ecrire('e-val', nb(P.e, 1) + ' cm'); ecrire('oa-val', moins(nb(P.oa, 1)) + ' cm');
      ecrire('ab-val', moins(nb(P.ab, 1)) + ' cm'); ecrire('oeil-val', OEIL[Math.round(P.oeil)]); ecrire('D-val', P.D >= 499 ? 'à l\'infini' : nb(P.D, 0) + ' cm'); ecrire('al-val', nb(P.al, 1) + '°'); ecrire('corr-val', P.corr ? 'oui' : 'non');
      P.Nv = NS[Math.max(0, Math.min(NS.length - 1, Math.round(P.N || 0)))];
      ecrire('fp-val', nb(P.fp, 0) + ' mm'); ecrire('N-val', nb(P.Nv, P.Nv < 10 && P.Nv % 1 ? 1 : 0)); ecrire('x0-val', nb(P.x0, 1) + ' m'); ecrire('eps-val', nb(P.eps, 0) + ' µm');
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, C, s, x, y, c, al) => { ctx.font = 'italic 14px "Source Serif 4", Georgia, serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const lib = (ctx, C, s, x, y, c, al) => { ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.muted; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const seg = (ctx, x1, y1, x2, y2, c, w, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = w || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const point = (ctx, c, x, y, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 3, 0, TAU); ctx.fill(); };
    function lentille(ctx, C, X, Y, x, f, h){
      seg(ctx, X(x), Y(-h), X(x), Y(h), C.ink, 2.4);
      const s = f > 0 ? 1 : -1;
      [[h, 1], [-h, -1]].forEach(([y, d]) => { ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(X(x) - 7, Y(y) + 8 * d * s); ctx.lineTo(X(x), Y(y)); ctx.lineTo(X(x) + 7, Y(y) + 8 * d * s); ctx.stroke(); });
    }
    // tracé d'un rayon (x₀, y₀, pente u) à travers une suite de lentilles [{x, f}], jusqu'à xfin
    function tracer(x0, y0, u, lentilles, xfin){
      const pts = [[x0, y0]]; let x = x0, y = y0, uu = u;
      lentilles.forEach(L => { y = y + uu * (L.x - x); x = L.x; pts.push([x, y]); uu = uu - y / L.f; });
      pts.push([xfin, y + uu * (xfin - x)]);
      return { pts, u: uu, y, x };
    }
    const fracT = t => t >= 0.95 ? nb(t, t < 10 ? 1 : 0) + ' s' : '1/' + nb(Math.round(1 / t), 0) + ' s';
    const metres = x => !isFinite(x) ? 'l\'infini' : (x < 1 ? nb(100 * x, 0) + ' cm' : nb(x, x < 10 ? 2 : 1) + ' m');

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, etroit = W < 480;

      if(mode === 'lentille' || mode === 'deux'){
        const deux = mode === 'deux', f1 = P.f1, f2 = P.f2, e = deux ? P.e : 0, oa = P.oa, ab = deux ? 2 : P.ab;
        const Ls = deux ? [{ x: 0, f: f1 }, { x: e, f: f2 }] : [{ x: 0, f: f1 }];
        // images successives
        const oa1 = conj(oa, f1), g1 = isFinite(oa1) ? oa1 / oa : Infinity;
        let xi = oa1, gi = g1;
        if(deux && isFinite(oa1)){ const o2a = oa1 - e, o2ap = conj(o2a, f2); xi = e + o2ap; gi = g1 * (isFinite(o2ap) ? o2ap / o2a : Infinity); }
        // cadrage : l'objet, les lentilles et l'image finale (si elle n'est pas trop loin), en hauteur comme en largeur
        const xL = Ls[Ls.length - 1].x, voirI = isFinite(xi) && Math.abs(xi) < 90 && Math.abs(isFinite(gi) ? gi * ab : 99) < 12;
        const xa = Math.min(oa - 3, -25, voirI && xi < 0 ? xi - 4 : 0), xb = Math.max(deux ? e + 25 : 25, 25, voirI && xi > xL ? xi + 6 : 0);
        const y1v = deux && isFinite(oa1) ? g1 * ab : 0, ybv = isFinite(gi) ? gi * ab : 0;
        const ymax = Math.min(13, Math.max(6, voirI ? Math.abs(ybv) + 1 : 0, Math.abs(y1v) + 1));
        const sx = (W - 40) / (xb - xa), ox = 20 - sx * xa, oy = H / 2 + 10, sy = Math.min(sx * (etroit ? 3 : 2), (H - 80) / 2 / ymax);
        const X = x => ox + sx * x, Y = y => oy - sy * y, hL = Math.max(5.5, 0.9 * ymax);
        // étiquettes sous l'axe : une rangée plus bas quand la place est prise ; écrites après les rayons, sur un liseré du fond
        const rangs = [];
        const etiq = (s, x, c, dx) => { const px = X(x) + (dx || 0); ctx.font = 'italic 14px "Source Serif 4", Georgia, serif'; const w = ctx.measureText(s).width / 2 + 4;
          let r = 0; while(r < 5 && rangs.some(q => q.r === r && Math.abs(q.x - px) < q.w + w)) r++; rangs.push({ r, x: px, w, s, c: c || C.muted }); };
        const ecrireEtiq = () => rangs.forEach(q => { const y = oy + 16 + 17 * q.r; ctx.font = 'italic 14px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.strokeStyle = C.paper; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeText(q.s, q.x, y); txt(ctx, C, q.s, q.x, y, q.c); });
        seg(ctx, X(xa), oy, X(xb), oy, C.muted, 1);
        Ls.forEach((L, k) => { lentille(ctx, C, X, Y, L.x, L.f, hL); etiq('O' + (deux ? IND[k] : ''), L.x, C.ink, 11); });
        Ls.forEach((L, k) => [[L.x - L.f, 'F' + (deux ? IND[k] : '')], [L.x + L.f, 'F′' + (deux ? IND[k] : '')]].forEach(([x, l]) => { if(x > xa && x < xb){ point(ctx, C.ink, X(x), oy, 3); etiq(l, x); } }));
        // objet AB
        I.fleche(ctx, X(oa), oy, X(oa), Y(ab), C.accent, 3, 9); txt(ctx, C, 'B', X(oa) - 10, Y(ab)); etiq('A', oa, C.ink, -8);
        // trois rayons issus de B : parallèle à l'axe, par O₁, par F₁ (ou vers F₁ pour une divergente)
        const rayons = [0, -ab / (0 - oa)]; if(Math.abs(oa + f1) > 0.2) rayons.push((0 - ab) / (-f1 - oa));
        const cols = [T.chap, C.green, C.amber];
        rayons.forEach((u, k) => { const r = tracer(oa, ab, u, Ls, xb);
          ctx.strokeStyle = cols[k]; ctx.lineWidth = 1.8; ctx.beginPath(); r.pts.forEach((p, j) => j ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
          // prolongement vers l'arrière si l'image finale est virtuelle
          if(isFinite(xi) && xi < Ls[Ls.length - 1].x) seg(ctx, X(r.x), Y(r.y), X(Math.max(xa, xi - 2)), Y(r.y + r.u * (Math.max(xa, xi - 2) - r.x)), cols[k], 1, true); });
        if(deux && isFinite(oa1) && oa1 > xa && oa1 < xb){ const y1 = Math.max(-ymax, Math.min(ymax, y1v)); seg(ctx, X(oa1), oy, X(oa1), Y(y1), C.muted, 2, oa1 < 0 || oa1 > e); if(Math.abs(Y(y1) - oy) > 24) txt(ctx, C, 'A₁B₁', X(oa1), Y(y1) + (y1 > 0 ? -12 : 12), C.muted); else etiq('A₁B₁', oa1); }
        if(isFinite(xi) && xi > xa && xi < xb){ const yb = Math.max(-ymax, Math.min(ymax, ybv)), reel = xi > xL;
          ctx.setLineDash(reel ? [] : [5, 4]); I.fleche(ctx, X(xi), oy, X(xi), Y(yb), C.accent, 2.6, 9); ctx.setLineDash([]);
          txt(ctx, C, 'B′', X(xi) + 13, Y(yb) + (yb > 0 ? -6 : 6)); if(yb > 0) etiq('A′', xi, C.ink, 4); else txt(ctx, C, 'A′', X(xi) + 10, oy - 12, C.ink, 'left'); }
        ecrireEtiq();
        const reelle = isFinite(xi) && xi > Ls[Ls.length - 1].x;
        const nat = !isFinite(xi) ? 'Image à l\'infini' : (reelle ? 'Image réelle' : 'Image virtuelle') + ', ' + (gi > 0 ? 'droite' : 'renversée') + ', ' + (Math.abs(gi) > 1 ? 'agrandie' : 'réduite');
        lib(ctx, C, etroit ? 'parallèle → F′ ; par O ; par F' : 'rayons : parallèle à l\'axe (→ F′), par le centre O, par le foyer F (→ parallèle)', 12, 18);
        badge(nat);
        info(deux ? [['Image intermédiaire A₁ (par L₁)', isFinite(oa1) ? 'O₁A₁ = ' + moins(nb(oa1, 2)) + ' cm' : 'à l\'infini'], ['Image finale (par rapport à O₂)', isFinite(xi) ? 'O₂A′ = ' + moins(nb(xi - e, 2)) + ' cm' : 'à l\'infini'], ['Grandissement total γ₁ γ₂', isFinite(gi) ? moins(nb(gi, 3)) : '—'], ['Nature', nat + (isFinite(oa1) && oa1 > e ? ' (A₁ : objet virtuel pour L₂)' : '')], ['Distance entre les lentilles e', nb(e, 1) + ' cm']]
          : [['Position de l\'image OA′', isFinite(xi) ? moins(nb(xi, 2)) + ' cm' : 'à l\'infini'], ['Grandissement γ = OA′/OA', isFinite(gi) ? moins(nb(gi, 3)) : '—'], ['Taille de l\'image A′B′', isFinite(gi) ? moins(nb(gi * ab, 2)) + ' cm' : '—'], ['Vergence V = 1/f′', moins(nb(100 / f1, 1)) + ' δ'], ['Nature', nat]]);
        dessiner.etat = { mode, xi, gi };
      }

      if(mode === 'oeil'){
        // œil réduit : lentille de vergence V, rétine à 17 mm ; PR, PP selon le type ; lentille correctrice accolée (± 2 δ)
        const r = 0.017, type = Math.round(P.oeil), Vr = 1 / r, decal = [0, 2, -2][type], Vmin = Vr + decal, Vmax = Vr + decal + 4;
        const Vc = P.corr ? -decal : 0, D = P.D >= 499 ? Infinity : P.D / 100, Vbesoin = Vr + (isFinite(D) ? 1 / D : 0) - Vc;
        const V = Math.max(Vmin, Math.min(Vmax, Vbesoin)), net = Math.abs(V - Vbesoin) < 1e-6;
        // position de l'image : 1/OA′ = (V + Vc) − 1/D (OA en m, objet à gauche)
        const Vt = V + Vc, oap = 1 / (Vt - (isFinite(D) ? 1 / D : 0));
        const sc = Math.min((W - 50) / 0.07, (H - 90) / 0.03), ox = W - 26 - sc * 0.024, oy = H / 2 + 14, X = x => ox + sc * x, Y = y => oy - sc * y;
        // globe oculaire et rétine
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(X(0.0085), oy, sc * 0.0115, sc * 0.0115, 0, 0, TAU); ctx.stroke();
        seg(ctx, X(r), Y(-0.008), X(r), Y(0.008), C.accent, 3); txt(ctx, C, 'rétine', X(r) + 4, Y(0.0105), C.accent, 'left');
        lentille(ctx, C, X, Y, 0, 1, 0.006);
        if(P.corr && decal){ lentille(ctx, C, X, Y, -0.004, decal > 0 ? -1 : 1, 0.008); lib(ctx, C, 'verre correcteur', X(-0.004), Y(0.0105), C.muted, 'right'); }
        // faisceau issu d'un point de l'axe à la distance D (ou parallèle) : 3 rayons
        const hs = 0.004;
        [-1, 0, 1].forEach(k => { const yL = k * hs, xE = isFinite(D) && D < 0.045 ? -D : -0.045;
          seg(ctx, X(xE), Y(isFinite(D) ? yL * (1 + xE / D) : yL), X(0), Y(yL), T.chap, 1.6);
          const u2 = (isFinite(D) ? yL / D : 0) - yL * Vt, xf = isFinite(oap) && oap > 0 && oap < 0.05 ? Math.max(oap, r) : r + 0.004;
          seg(ctx, X(0), Y(yL), X(xf), Y(yL + u2 * xf), T.chap, 1.6); });
        if(isFinite(oap) && oap > 0 && oap < 0.05){ point(ctx, net ? C.green : C.accent, X(oap), oy, 4); if(!net) txt(ctx, C, 'A′', X(oap) - 4, oy + 16, C.accent, 'right'); }
        lib(ctx, C, isFinite(D) ? 'objet à ' + nb(D * 100, 0) + ' cm de l\'œil' : 'objet à l\'infini (rayons parallèles)', 12, 20, C.ink);
        lib(ctx, C, 'distances et angles dilatés', 12, H - 14);
        const PR = Vmin - Vr + Vc <= 0 ? Infinity : 1 / (Vmin + Vc - Vr), PP = 1 / (Vmax + Vc - Vr);
        badge(net ? 'Image nette sur la rétine : l\'œil accommode (vergence ' + nb(V, 1) + ' δ)' : (Vbesoin > Vmax ? 'Objet trop proche (avant le punctum proximum) : image floue' : 'Objet au-delà du punctum remotum : image floue, en avant de la rétine'), net ? '' : 'critique');
        info([['Œil', OEIL[type] + (P.corr && decal ? ', corrigé (' + (decal > 0 ? '−' : '+') + '2 δ)' : '')], ['Punctum remotum (vision nette la plus lointaine)', isFinite(PR) && PR > 0 ? nb(100 * PR, 0) + ' cm' : 'à l\'infini'], ['Punctum proximum', PP > 0 ? nb(100 * PP, 0) + ' cm' : '—'], ['Vergence nécessaire', nb(Vbesoin, 1) + ' δ (accommodation de ' + nb(Vmin, 1) + ' à ' + nb(Vmax, 1) + ' δ)'], ['Image', net ? 'sur la rétine' : (isFinite(oap) && oap > 0 ? 'à ' + nb(1000 * oap, 1) + ' mm du cristallin (rétine à 17 mm)' : 'derrière la rétine')]]);
        dessiner.etat = { mode, net };
      }

      if(mode === 'photo'){
        // appareil photographique : objectif f′, diaphragme D = f′/N, capteur au tirage de la mise au point x₀.
        // Tache d'un point de l'axe à la distance x : ε(x) = D |p′₀ − p′(x)| / p′(x), p′ = x f′/(x − f′) (§8).
        const f = P.fp / 1000, N = P.Nv, Dd = f / N, x0 = P.x0, eps = P.eps * 1e-6;
        const pim = x => isFinite(x) ? x * f / (x - f) : f, p0 = pim(x0), tache = x => Dd * Math.abs(p0 - pim(x)) / pim(x);
        const k = eps / Dd, pn = k < 1 ? p0 / (1 - k) : Infinity, pf = p0 / (1 + k);
        const xn = isFinite(pn) ? pn * f / (pn - f) : f, xf = pf <= f ? Infinity : pf * f / (pf - f);
        const Hf = f + f * f / (N * eps), tInf = tache(Infinity);
        // graphe : tache (µm) en fonction de la distance (m, échelle logarithmique)
        const lmin = Math.log10(0.25), lmax = Math.log10(100), ymax = 4 * P.eps;
        const g = { x: etroit ? 46 : 64, y: 56, l: W - (etroit ? 58 : 84), h: H - 56 - 52 };
        const X = x => g.x + (Math.log10(x) - lmin) / (lmax - lmin) * g.l, Y = v => g.y + g.h - Math.min(v, ymax * 1.04) / ymax * g.h;
        // zone nette
        const xa = Math.max(0.25, xn), xb = Math.min(100, xf);
        if(xb > xa){ ctx.fillStyle = typeof __CVA === 'function' ? __CVA('green', 0.13) : C.grid; ctx.fillRect(X(xa), g.y, X(xb) - X(xa), g.h); }
        // quadrillage et graduations
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted;
        const gradX = etroit ? [0.5, 1, 2, 5, 10, 20, 50, 100] : [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100];
        gradX.forEach(v => { const px = X(v); ctx.beginPath(); ctx.moveTo(px, g.y); ctx.lineTo(px, g.y + g.h); ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(nb(v, v < 1 ? (v === 0.25 ? 2 : 1) : 0), px, g.y + g.h + 4); });
        for(let j = 0; j <= 4; j++){ const v = ymax * j / 4, py = Y(v); ctx.beginPath(); ctx.moveTo(g.x, py); ctx.lineTo(g.x + g.l, py); ctx.stroke(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(nb(v, 0), g.x - 5, py); }
        ctx.strokeStyle = C.muted; ctx.strokeRect(g.x + 0.5, g.y + 0.5, g.l, g.h);
        lib(ctx, C, 'diamètre de la tache (µm)', g.x, g.y - 10, C.ink);
        lib(ctx, C, etroit ? 'distance de l\'objet (m, échelle log.)' : 'distance de l\'objet à l\'objectif (m, échelle logarithmique)', g.x + g.l, g.y + g.h + 30, C.ink, 'right');
        // seuil ε
        seg(ctx, g.x, Y(P.eps), g.x + g.l, Y(P.eps), C.accent, 1.6, true);
        lib(ctx, C, 'tache tolérée ε', g.x + g.l - 6, Y(P.eps) - 10, C.accent, 'right');
        // courbe ε(x)
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath();
        for(let i = 0; i <= 400; i++){ const x = Math.pow(10, lmin + (lmax - lmin) * i / 400), v = x > f * 1.01 ? tache(x) * 1e6 : ymax * 2, px = X(x), py = Y(v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke(); ctx.restore();
        // mise au point et limites
        seg(ctx, X(x0), g.y, X(x0), g.y + g.h, C.ink, 1.2, true); point(ctx, C.ink, X(x0), Y(0), 4);
        { const mx = Math.min(X(x0) + 6, g.x + g.l - 90); ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeText('mise au point', mx, g.y + 14); lib(ctx, C, 'mise au point', mx, g.y + 14, C.ink); }
        [[xn, 'A₁'], [xf, 'A₂']].forEach(([x, l]) => { if(isFinite(x) && x > 0.25 && x < 100){ point(ctx, C.green, X(x), Y(P.eps), 4); txt(ctx, C, l, X(x) + (l === 'A₁' ? -10 : 10), Y(P.eps) + 14, C.green); } });
        lib(ctx, C, '∞ : ' + nb(tInf * 1e6, tInf * 1e6 < 10 ? 1 : 0) + ' µm', g.x + g.l - 6, Math.max(g.y + 30, Math.min(Y(tInf * 1e6) - 10, g.y + g.h - 10)), T.chap, 'right');
        const pdc = isFinite(xf) ? 'de ' + metres(xn) + ' à ' + metres(xf) : 'de ' + metres(xn) + ' à l\'infini';
        badge('Profondeur de champ : ' + pdc + (isFinite(xf) ? ' (' + metres(xf - xn) + ')' : ''));
        const t = (N / 2.8) * (N / 2.8) / 1000;
        info([['Tirage pour la mise au point F′A′₀', nb((p0 - f) * 1000, 2) + ' mm'], ['Zone nette (profondeur de champ)', pdc], ['Diamètre du diaphragme D = f′/N', nb(Dd * 1000, 1) + ' mm'], ['Distance hyperfocale H = f′ + f′²/(Nε)', metres(Hf)], ['Durée d\'exposition (même photo qu\'à N = 2,8 et 1/1 000 s)', fracT(t)]]);
        dessiner.etat = { mode, xn, xf };
      }

      if(mode === 'lunette'){
        // lunette afocale : F′₁ = F₂, e = f′₁ + f′₂ ; faisceau incliné de α, émerge incliné de α′ = −(f′₁/f′₂) α
        const f1 = Math.abs(P.f1), f2 = P.f2, e = f1 + f2, al = P.al * Math.PI / 180, G = -f1 / f2;
        const xa = -8, xb = e + Math.max(12, Math.abs(f2) * 3), sx = (W - 40) / (xb - xa), ox = 20 - sx * xa, oy = H / 2 + 10, sy = Math.min(sx * 3, (H - 80) / 2 / 4);
        const X = x => ox + sx * x, Y = y => oy - sy * y, Ls = [{ x: 0, f: f1 }, { x: e, f: f2 }];
        seg(ctx, X(xa), oy, X(xb), oy, C.muted, 1);
        lentille(ctx, C, X, Y, 0, f1, 3.5); lentille(ctx, C, X, Y, e, f2, 3.5);
        point(ctx, C.ink, X(f1), oy, 3); txt(ctx, C, 'F′₁ = F₂', X(f1), oy + 16, C.muted);
        [-2, 0, 2].forEach(k => { const r = tracer(xa, k - Math.tan(al) * (0 - xa) * 1, Math.tan(al), Ls, xb); ctx.strokeStyle = T.chap; ctx.lineWidth = 1.8; ctx.beginPath(); r.pts.forEach((p, j) => j ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); });
        // image intermédiaire de l'étoile : foyer secondaire du plan focal commun
        const yi = f1 * Math.tan(al); point(ctx, C.accent, X(f1), Y(yi), 4.5); txt(ctx, C, 'B₁', X(f1) + 4, Y(yi) - 14, C.accent, 'left');
        lib(ctx, C, 'objectif', X(0), Y(3.5) - 14, C.muted, 'center'); lib(ctx, C, 'oculaire', X(e), Y(3.5) - 14, C.muted, 'center');
        const alp = Math.atan(G * Math.tan(al)) * 180 / Math.PI;
        const r0 = tracer(xa, Math.tan(al) * xa, Math.tan(al), Ls, xb), yEnd = r0.pts[r0.pts.length - 1][1];
        txt(ctx, C, 'α', X(xa) + 22, Y(Math.tan(al) * (xa + 1.2)) - 12); txt(ctx, C, 'α′', X(xb) - 18, Y(yEnd) + (yEnd < 0 ? -14 : 14));
        lib(ctx, C, 'échelle verticale dilatée', 12, H - 14);
        badge(f2 > 0 ? 'Lunette astronomique : image renversée, grossissement −f′₁/f′₂' : 'Lunette de Galilée (oculaire divergent) : image droite');
        info([['Grossissement G = −f′₁/f′₂', moins(nb(G, 2))], ['Angle d\'entrée α', nb(P.al, 1) + '°'], ['Angle de sortie α′', moins(nb(alp, 1)) + '°'], ['Longueur de la lunette e = f′₁ + f′₂', nb(e, 1) + ' cm'], ['Système afocal', 'un faisceau parallèle ressort parallèle']]);
        dessiner.etat = { mode, G };
      }
    }
    window.drawOpt = dessiner;

    document.querySelectorAll('#opt-simu [data-opt-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.optMode;
      const D = { lentille: { f1: 6, oa: -10 }, deux: { f1: 6, f2: 5, e: 20, oa: -15 }, photo: { fp: 50, N: 2, x0: 3, eps: 30 }, lunette: { f1: 20, f2: 4 } }[mode] || {};
      Object.keys(D).forEach(c => { const e = $(c); if(e) e.value = D[c]; });
      document.querySelectorAll('#opt-simu [data-opt-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#opt-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
