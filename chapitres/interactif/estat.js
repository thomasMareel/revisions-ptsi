/* ===== Électrostatique, 1ʳᵉ année (estat, préfixe es) =====
   Schéma interactif du cours (§2 : superposition des champs en un point) et simulateur « Champ et
   potentiel électrostatiques » (charges ponctuelles déplaçables, sonde, condensateur plan par l'équation
   de Laplace). Socle : chapitres/interactif/commun.js. docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, K = I.K, TAU = 2 * Math.PI;
  const nbS = (x, d) => nb(x, d).replace(/^(?=\d)/, '+');      // signe + explicite

  /* ================= Schéma du cours ================= */

  /* §2 — superposition : champs E₁ (de q₁ en A) et E₂ (de q₂ en B) au point M, et leur somme */
  I.figure('es-superpo', {
    titre: 'Superposition des champs de deux charges ponctuelles au point M',
    vue: [390, 300], vueEtroite: [350, 300],
    reglages: [
      { id: 'x', lib: 'Abscisse de M', min: -5, max: 5, pas: 0.1, val: 0, fmt: v => nb(v, 1) + ' cm' },
      { id: 'y', lib: 'Ordonnée de M', min: 0.5, max: 6, pas: 0.1, val: 4, fmt: v => nb(v, 1) + ' cm' },
      { id: 's', lib: 'Charge en B', type: 'choix', options: [['-1', 'q₂ = −q'], ['1', 'q₂ = +q']], val: '-1' }
    ],
    dessiner(f){
      const { P, el, texte } = f, s = +P.s;
      const ox = f.W / 2, oy = 250, k = f.etroit ? 27 : 30;  // 1 cm = 30 unités (27 au téléphone), O au milieu de AB
      const X = x => ox + x * k, Y = y => oy - y * k;
      const A = [-3, 0], B = [3, 0], M = [P.x, P.y];
      const champ = (C, q) => { const dx = M[0] - C[0], dy = M[1] - C[1], r = Math.hypot(dx, dy); return [q * dx / (r * r * r), q * dy / (r * r * r), r]; };
      const e1 = champ(A, 1), e2 = champ(B, s), e = [e1[0] + e2[0], e1[1] + e2[1]];
      // échelle commune : le plus grand des trois vecteurs mesure au plus 110 unités
      const n1 = Math.hypot(e1[0], e1[1]), n2 = Math.hypot(e2[0], e2[1]), n = Math.hypot(e[0], e[1]);
      const ech = 110 / Math.max(n1, n2, n, 1e-9);
      el('line', { x1: 24, y1: oy, x2: f.W - 26, y2: oy, class: 'sk-axis' });
      el('polygon', { points: I.pts([[f.W - 22, oy], [f.W - 32, oy - 4], [f.W - 32, oy + 4]]), class: 'fl-axis' });
      texte(f.svg, f.W - 22, oy + 16, 'x', { class: 'lab-it lab-muted' });
      el('line', { x1: X(A[0]), y1: oy, x2: X(M[0]), y2: Y(M[1]), class: 'sk-dash' });
      el('line', { x1: X(B[0]), y1: oy, x2: X(M[0]), y2: Y(M[1]), class: 'sk-dash' });
      const fleche = (v, cls, l) => {
        const x1 = X(M[0]), y1 = Y(M[1]), x2 = x1 + v[0] * ech, y2 = y1 - v[1] * ech;
        el('line', { x1, y1, x2, y2, class: 'sk-' + cls, 'stroke-width': l || 2.2 });
        const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        el('polygon', { points: I.pts([[x2, y2], [x2 - ux * 9 - uy * 4, y2 - uy * 9 + ux * 4], [x2 - ux * 9 + uy * 4, y2 - uy * 9 - ux * 4]]), class: 'fl-' + cls });
        return [x2, y2];
      };
      const p1 = fleche(e1, 'accent'), p2 = fleche(e2, 'accent2');
      // parallélogramme de construction
      el('polyline', { points: I.pts([p1, [p1[0] + p2[0] - X(M[0]), p1[1] + p2[1] - Y(M[1])], p2]), class: 'sk-axis', 'stroke-dasharray': '3 3' });
      const pe = fleche(e, 'ink', 2.8);
      texte(f.svg, p1[0] + 4, p1[1] - 4, 'E₁', { class: 'lab-accent lab-b' });
      texte(f.svg, p2[0] + 4, p2[1] + 14, 'E₂', { class: 'lab-accent2 lab-b' });
      texte(f.svg, pe[0] + 5, pe[1] + 4, 'E', { class: 'lab-b' });
      [[A, '+q', 'accent', 'A'], [B, s > 0 ? '+q' : '−q', s > 0 ? 'accent' : 'accent2', 'B']].forEach(([C, q, cls, nom]) => {
        el('circle', { cx: X(C[0]), cy: oy, r: 9, class: 'fl-' + cls });
        texte(f.svg, X(C[0]), oy + 4.5, q.charAt(0), { 'text-anchor': 'middle', class: 'lab-b', fill: 'var(--sheet)' });
        texte(f.svg, X(C[0]), oy + 26, nom + ' (' + q + ')', { 'text-anchor': 'middle', class: 'lab-it' });
      });
      el('circle', { cx: X(M[0]), cy: Y(M[1]), r: 3.5, class: 'fl-ink' });
      texte(f.svg, X(M[0]) - 8, Y(M[1]) - 6, 'M', { 'text-anchor': 'end', class: 'lab-it' });
      texte(f.svg, 12, 20, 'AM = ' + nb(e1[2], 1) + ' cm ; BM = ' + nb(e2[2], 1) + ' cm', { class: 'lab-muted' });
      texte(f.svg, 12, 38, 'E / E₁ = ' + nb(n / n1, 2) + '   (E₁ ∝ q/AM²)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('es-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'single';
    const POS = {
      single: [[0, 0]], dipole: [[-2.5, 0], [2.5, 0]], two: [[-2.5, 0], [2.5, 0]], trois: [[-3, -1.6], [3, -1.6], [0, 3.4]]
    };
    let pos = POS.single.map(p => p.slice()), sonde = [3, 3];
    const P = {};
    const CTRL = { single: ['q1'], dipole: ['q1', 'q2'], two: ['q1', 'q2'], trois: ['q1', 'q2', 'q3'], condo: ['U', 'e', 'L'] };
    let grilleCondo = null, cleCondo = '';
    let vue = null;                 // dernière transformation monde (cm) → écran

    function lire(){
      ['q1', 'q2', 'q3', 'U', 'e', 'L'].forEach(k => { P[k] = +$(k).value; });
      ['pot', 'lines', 'equi'].forEach(k => { P[k] = $(k).checked; $(k + '-val').textContent = P[k] ? 'oui' : 'non'; });
      ['q1', 'q2', 'q3'].forEach(k => { $(k + '-val').textContent = nbS(P[k], 1) + ' nC'; });
      $('U-val').textContent = nb(P.U, 0) + ' V'; $('e-val').textContent = nb(P.e, 1) + ' cm'; $('L-val').textContent = nb(P.L, 0) + ' cm';
    }
    const charges = () => mode === 'condo' ? [] : pos.map((p, i) => ({ x: p[0], y: p[1], q: [P.q1, P.q2, P.q3][i] })).filter(c => c.q !== 0);
    // champ (V/m) et potentiel (V) en (x, y) en cm, charges en nC
    function EV(ch, x, y){
      let ex = 0, ey = 0, v = 0;
      for(const c of ch){
        const dx = (x - c.x) * 0.01, dy = (y - c.y) * 0.01, r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
        if(r < 1e-5) continue;
        const kq = K * c.q * 1e-9;
        ex += kq * dx / (r2 * r); ey += kq * dy / (r2 * r); v += kq / r;
      }
      return [ex, ey, v];
    }
    // condensateur : potentiel sur une grille (cm), plaques ±U/2 en x = ∓e/2… (gauche +, droite −)
    function condo(Xm, Ym){
      const cle = [P.U, P.e, P.L, Xm.toFixed(2), Ym.toFixed(2)].join('|');
      if(grilleCondo && cleCondo === cle) return grilleCondo;
      const h = 0.2, ni = Math.round(2 * Xm / h) + 1, nj = Math.round(2 * Ym / h) + 1;
      const xi = i => -Xm + i * h, yj = j => Ym - j * h;
      const ip = Math.round((-P.e / 2 + Xm) / h), im = Math.round((P.e / 2 + Xm) / h);
      const fixe = (i, j) => {
        if(i === 0 || j === 0 || i === ni - 1 || j === nj - 1) return 0;
        if(Math.abs(yj(j)) <= P.L / 2 + 1e-9){ if(i === ip) return P.U / 2; if(i === im) return -P.U / 2; }
        return null;
      };
      const g = I.laplace(ni, nj, fixe, 700, (i) => { const x = xi(i); return Math.abs(x) < P.e / 2 ? -P.U * x / P.e : 0; });
      grilleCondo = { g, h, ni, nj, xi, yj, ip, im, Xm, Ym };
      cleCondo = cle;
      return grilleCondo;
    }
    // valeur et gradient interpolés sur la grille du condensateur
    function condoEV(G, x, y){
      const fi = (x + G.Xm) / G.h, fj = (G.Ym - y) / G.h;
      const i = Math.max(0, Math.min(G.ni - 2, Math.floor(fi))), j = Math.max(0, Math.min(G.nj - 2, Math.floor(fj)));
      const u = fi - i, w = fj - j, g = G.g;
      const v = (1 - u) * (1 - w) * g[j][i] + u * (1 - w) * g[j][i + 1] + (1 - u) * w * g[j + 1][i] + u * w * g[j + 1][i + 1];
      const dvdx = ((1 - w) * (g[j][i + 1] - g[j][i]) + w * (g[j + 1][i + 1] - g[j + 1][i])) / (G.h * 0.01);
      const dvdy = -((1 - u) * (g[j + 1][i] - g[j][i]) + u * (g[j + 1][i + 1] - g[j][i + 1])) / (G.h * 0.01);
      return [-dvdx, -dvdy, v];
    }

    // texte entouré d'un liseré couleur papier : reste lisible par-dessus les lignes
    function etiquette(ctx, C, txt, x, y){
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = C.paper;
      ctx.strokeText(txt, x, y); ctx.fillText(txt, x, y); ctx.restore();
    }
    // point neutre (E = 0) de deux charges a et b, sur la droite qui les joint ; null s'il n'existe pas
    function pointNeutre(a, b){
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if(!(d > 0)) return null;
      const qa = Math.abs(a.q), qb = Math.abs(b.q);
      if(a.q * b.q > 0){ const t = Math.sqrt(qa) / (Math.sqrt(qa) + Math.sqrt(qb)); return [a.x + t * dx, a.y + t * dy]; }
      if(qa === qb) return null;                                   // charges opposées égales : aucun
      const [s, g] = qa < qb ? [a, b] : [b, a], x = d / (Math.sqrt(Math.max(qa, qb) / Math.min(qa, qb)) - 1);
      const ux = (s.x - g.x) / d, uy = (s.y - g.y) / d;            // au-delà de la plus petite charge
      return [s.x + ux * x, s.y + uy * x];
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T;
      const Xm = 10, ech = W / (2 * Xm), Ym = H / 2 / ech;           // x de −10 à +10 cm
      const X = x => W / 2 + x * ech, Y = y => H / 2 - y * ech;
      vue = { ech, W, H, X, Y };
      const ch = charges();
      const cond = mode === 'condo' ? condo(Xm, Ym) : null;
      const valeur = (x, y) => cond ? condoEV(cond, x, y) : EV(ch, x, y);
      // grille de potentiel pour la carte et les équipotentielles
      const ni = Math.min(150, Math.round(W / 4)), nj = Math.round(ni * H / W);
      const gx = i => -Xm + 2 * Xm * i / (ni - 1), gy = j => Ym - 2 * Ym * j / (nj - 1);
      const g = [];
      let vref = 0;
      if(cond) vref = P.U / 2;
      else for(const c of ch) vref = Math.max(vref, K * Math.abs(c.q) * 1e-9 / 0.012);   // potentiel à 1,2 cm de la plus grosse charge
      for(let j = 0; j < nj; j++){ const l = []; for(let i = 0; i < ni; i++){ let v = valeur(gx(i), gy(j))[2]; if(!cond) v = Math.max(-vref, Math.min(vref, v)); l.push(v); } g.push(l); }
      const GX = i => X(gx(0)) + i * (X(gx(1)) - X(gx(0))), GY = j => Y(gy(0)) + j * (Y(gy(1)) - Y(gy(0)));
      if(P.pot && vref > 0) I.carte(ctx, g, vref, GX, GY, 0.3);
      // équipotentielles à pas constant
      let dV = 0;
      if(P.equi && vref > 0){
        dV = I.pasRond(vref / (cond ? 5 : 6));
        const niv = []; for(let v = -vref + 1e-9; v <= vref; v += dV) niv.push(Math.round(v / dV) * dV);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
        I.isolignes(ctx, g, Array.from(new Set(niv)).filter(v => Math.abs(v) < vref * 0.999), GX, GY);
        ctx.setLineDash([]);
      }
      // lignes de champ
      if(P.lines){
        ctx.strokeStyle = T.chap; ctx.fillStyle = T.chap; ctx.lineWidth = 1.5;
        const F = (x, y) => { const e = valeur(x, y); return [e[0], e[1]]; };
        const dehors = (x, y) => Math.abs(x) > Xm + 0.5 || Math.abs(y) > Ym + 0.5;
        const tracer = pts => {
          if(pts.length < 2) return;
          ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
          const m = Math.floor(pts.length / 2);
          if(m > 0 && m < pts.length - 1){ const a = pts[m], b = pts[m + 1], ux = X(b[0]) - X(a[0]), uy = Y(b[1]) - Y(a[1]), n = Math.hypot(ux, uy); if(n > 0) I.fleche(ctx, X(a[0]), Y(a[1]), X(a[0]) + 12 * ux / n, Y(a[1]) + 12 * uy / n, T.chap, 1.5, 10); }   // tête de 10 px, quel que soit le pas
        };
        if(cond){
          // depuis l'armature +, sur ses deux faces ; les lignes partent vers les bas potentiels
          const xp = cond.xi(cond.ip), n = Math.max(6, Math.round(P.L / 0.8));
          for(let k = 0; k <= n; k++){
            const y0 = -P.L / 2 + P.L * k / n;
            [0.15, -0.15].forEach(dx => {
              const pts = I.ligneChamp(F, xp + dx, y0, 1, 0.1, 900, (x, y) => dehors(x, y) || (Math.abs(x - cond.xi(cond.im)) < 0.12 && Math.abs(y) <= P.L / 2 + 0.1));
              tracer(pts);
            });
          }
        } else {
          const pres = (x, y, signe) => ch.some(c => Math.sign(c.q) === signe && Math.hypot(x - c.x, y - c.y) < 0.25);
          for(const c of ch.filter(c => c.q > 0)){
            const n = Math.max(4, Math.round(4 * Math.abs(c.q)));
            for(let k = 0; k < n; k++){ const a = TAU * (k + 0.5) / n; tracer(I.ligneChamp(F, c.x + 0.22 * Math.cos(a), c.y + 0.22 * Math.sin(a), 1, 0.07, 1400, (x, y) => dehors(x, y) || pres(x, y, -1))); }
          }
          for(const c of ch.filter(c => c.q < 0)){
            const n = Math.max(4, Math.round(4 * Math.abs(c.q)));
            for(let k = 0; k < n; k++){
              const a = TAU * (k + 0.5) / n;
              const pts = I.ligneChamp(F, c.x + 0.22 * Math.cos(a), c.y + 0.22 * Math.sin(a), -1, 0.07, 1400, (x, y) => dehors(x, y) || pres(x, y, 1));
              const fin = pts[pts.length - 1];
              if(pres(fin[0], fin[1], 1)) continue;                       // déjà tracée depuis la charge +
              tracer(pts.reverse());
            }
          }
        }
      }
      // charges, armatures
      if(cond){
        [[cond.xi(cond.ip), C.accent, '+'], [cond.xi(cond.im), C.accent2, '−']].forEach(([x, c, sg]) => {
          ctx.fillStyle = c; ctx.fillRect(X(x) - 3, Y(P.L / 2), 6, Y(-P.L / 2) - Y(P.L / 2));
          ctx.font = '600 14px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
          etiquette(ctx, C, sg + 'U/2', X(x), Y(P.L / 2) - 4);
        });
      } else ch.forEach((c, i) => {
        ctx.fillStyle = c.q > 0 ? C.accent : C.accent2;
        ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), 11, 0, TAU); ctx.fill();
        ctx.fillStyle = C.paper; ctx.font = '700 15px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(c.q > 0 ? '+' : '−', X(c.x), Y(c.y) + 1);
        ctx.fillStyle = C.ink; ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'top';
        etiquette(ctx, C, 'q' + '₁₂₃'[pos.findIndex(p => p[0] === c.x && p[1] === c.y)], X(c.x), Y(c.y) + 14);
      });
      // point neutre N des deux charges (modes « Dipôle » et « Deux charges »)
      const N = (mode === 'two' || mode === 'dipole') && ch.length === 2 ? pointNeutre(ch[0], ch[1]) : null;
      if(N && Math.abs(N[0]) < Xm && Math.abs(N[1]) < Ym){
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(N[0]), Y(N[1]), 6, 0, TAU); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        etiquette(ctx, C, 'N (E = 0)', X(N[0]) + 8, Y(N[1]) - 6);
      }
      // sonde M : champ total (et contributions de chaque charge)
      const [ex, ey, vM] = valeur(sonde[0], sonde[1]), eM = Math.hypot(ex, ey);
      const lg = e => Math.min(90, 18 + 16 * Math.log10(1 + e / 300));
      const vec = (vx, vy, c, w, tiret) => {
        const n = Math.hypot(vx, vy); if(!(n > 0)) return;
        const L = lg(n); ctx.setLineDash(tiret ? [4, 3] : []);
        I.fleche(ctx, X(sonde[0]), Y(sonde[1]), X(sonde[0]) + vx / n * L, Y(sonde[1]) - vy / n * L, c, w, 9);
        ctx.setLineDash([]);
      };
      if(!cond && ch.length > 1) ch.forEach(c => { const e = EV([c], sonde[0], sonde[1]); vec(e[0], e[1], C.muted, 1.4, true); });
      vec(ex, ey, C.ink, 2.6);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(sonde[0]), Y(sonde[1]), 4, 0, TAU); ctx.fill();
      ctx.font = 'italic 14px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      etiquette(ctx, C, 'M', X(sonde[0]) + 6, Y(sonde[1]) - 6);
      // échelle
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(12, H - 14); ctx.lineTo(12 + 2 * ech, H - 14); ctx.stroke();
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      etiquette(ctx, C, '2 cm', 12, H - 18);
      ctx.textAlign = 'right'; etiquette(ctx, C, cond ? 'glisse la sonde M' : 'glisse les charges et la sonde M', W - 10, H - 8);
      // mesures
      const lignes = [['Champ en M : ‖E(M)‖', I.sci(eM, 2) + ' V/m'], ['Potentiel en M : V(M)', I.sci(vM, 2) + ' V'], ['Pas des équipotentielles', P.equi && dV ? I.sci(dV, 1) + ' V' : '—']];
      let badge = '';
      const nTxt = ch.length < 2 ? '— (une charge est nulle)' : N ? nb(Math.hypot(N[0] - ch[0].x, N[1] - ch[0].y), 2) + ' cm' : '— (aucun : charges opposées égales)';
      if(mode === 'single'){ const r = Math.hypot(sonde[0] - pos[0][0], sonde[1] - pos[0][1]); lignes.push(['Distance r de q₁ à M', nb(r, 2) + ' cm'], ['|q₁|/(4πε₀r²) (formule du §1)', I.sci(K * Math.abs(P.q1) * 1e-9 / Math.pow(r * 0.01, 2), 2) + ' V/m']); badge = 'Lignes radiales, équipotentielles circulaires'; }
      if(mode === 'dipole'){ const d = Math.hypot(pos[1][0] - pos[0][0], pos[1][1] - pos[0][1]); lignes.push(['Distance entre les charges', nb(d, 2) + ' cm'], P.q2 === -P.q1 ? ['Moment dipolaire p = |q|·d', I.sci(Math.abs(P.q1) * 1e-9 * d * 0.01, 2) + ' C·m'] : ['Point neutre N (E = 0) : distance à q₁', nTxt]); badge = P.q2 === -P.q1 ? 'Dipôle : plan médiateur à V = 0' : (P.q1 * P.q2 < 0 ? 'Charges opposées inégales : N du côté de la plus petite' : 'Charges de même signe : N entre les deux'); }
      if(mode === 'two'){ const d = Math.hypot(pos[1][0] - pos[0][0], pos[1][1] - pos[0][1]); lignes.push(['Point neutre N (E = 0) : distance à q₁', nTxt], ['Distance entre les charges', nb(d, 2) + ' cm']); badge = ch.length < 2 ? 'Une seule charge non nulle' : P.q1 * P.q2 > 0 ? 'Même signe : point neutre N entre les charges' : P.q1 === -P.q2 ? 'Charges opposées égales : pas de point neutre' : 'Signes opposés : N au-delà de la plus petite charge'; }
      if(mode === 'trois'){ lignes.push(['Charge totale', nbS(P.q1 + P.q2 + P.q3, 1) + ' nC'], ['Loin des charges', P.q1 + P.q2 + P.q3 ? 'comme une charge seule' : 'champ plus faible (somme nulle)']); badge = 'Superposition de trois charges'; }
      if(cond){ const ec = condoEV(cond, 0, 0), eU = P.U / (P.e * 0.01); lignes.splice(2, 1, ['Champ au centre (calcul)', I.sci(Math.hypot(ec[0], ec[1]), 3) + ' V/m'], ['U/e (champ uniforme idéal)', I.sci(eU, 3) + ' V/m'], ['Capacité par mètre de profondeur ε₀L/e', I.sci(I.EPS0 * P.L / P.e, 2) + ' F/m']); lignes.push(['Électron parti de l\'armature − : vitesse à l\'armature +', I.sci(Math.sqrt(2 * 1.602e-19 * P.U / 9.109e-31), 2) + ' m/s']); badge = P.L / P.e >= 3 ? 'Champ quasi uniforme entre les armatures ; effets de bord' : 'Armatures courtes : effets de bord importants'; }
      for(let i = 1; i <= 6; i++){ const l = lignes[i - 1] || ['', '']; $('l' + i).textContent = l[0]; $('i' + i).textContent = l[1]; $('l' + i).parentNode.style.display = l[0] ? '' : 'none'; }
      $('badge').textContent = badge;
    }
    window.drawEstat = dessiner;

    // modes
    document.querySelectorAll('#es-simu [data-es-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.esMode;
      document.querySelectorAll('#es-simu [data-es-mode]').forEach(x => x.classList.toggle('active', x === b));
      if(POS[mode]) pos = POS[mode].map(p => p.slice());
      const defaut = { single: [2], dipole: [2, -2], two: [2, 2], trois: [2, -2, 1] }[mode];
      if(defaut) defaut.forEach((v, i) => { const el = $('q' + (i + 1)); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); });
      sonde = mode === 'condo' ? [0, 1] : [3, 3];
      ['q1', 'q2', 'q3', 'U', 'e', 'L'].forEach(k => { $(k + '-ctrl').style.display = CTRL[mode].includes(k) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#es-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    // glisser une charge, ou placer / glisser la sonde
    let prise = null;
    const monde = ev => { const r = canvas.getBoundingClientRect(); return vue ? [(ev.clientX - r.left - vue.W / 2) / vue.ech, -(ev.clientY - r.top - vue.H / 2) / vue.ech, ev.clientX - r.left, ev.clientY - r.top] : null; };
    canvas.addEventListener('pointerdown', ev => {
      const m = monde(ev); if(!m) return;
      prise = 'sonde';
      if(mode !== 'condo') pos.forEach((p, i) => { if([P.q1, P.q2, P.q3][i] !== 0 && Math.hypot(vue.X(p[0]) - m[2], vue.Y(p[1]) - m[3]) < 18) prise = i; });
      if(prise === 'sonde') sonde = [m[0], m[1]];
      try { canvas.setPointerCapture(ev.pointerId); } catch(e){}
      dessiner();
    });
    canvas.addEventListener('pointermove', ev => {
      if(prise === null) return;
      const m = monde(ev); if(!m) return;
      const x = Math.max(-9.6, Math.min(9.6, m[0])), y = Math.max(-vue.H / 2 / vue.ech + 0.4, Math.min(vue.H / 2 / vue.ech - 0.4, m[1]));
      if(prise === 'sonde') sonde = [x, y]; else pos[prise] = [x, y];
      dessiner();
    });
    ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { prise = null; }));
    lire();
  })();
})();
