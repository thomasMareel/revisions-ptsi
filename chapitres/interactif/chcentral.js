/* ===== Mouvement dans un champ central, 1ʳᵉ année (chcentral, préfixe cc) =====
   Schémas interactifs du cours (§2 : loi des aires sur une ellipse, positions à intervalles de temps
   égaux ; §4-5 : énergie potentielle effective, bornes du mouvement et orbite associée) et simulateur
   « Orbites dans un champ newtonien » : lancement (vitesse et direction réglables, nature de la conique),
   énergie potentielle effective synchronisée avec l'orbite, transfert entre deux orbites circulaires
   (pour aller plus loin), autres lois de force (précession). Unités : GM = 1, r₀ = 1, vitesse circulaire
   en r₀ égale à 1. Remplace l'ancien simulateur d'index.html (un mode). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');
  // anomalie excentrique E à partir de l'anomalie moyenne M (équation de Kepler M = E − e sin E)
  function kepler(M, e){ let E = e < 0.8 ? M : Math.PI; for(let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }

  /* ================= Schémas du cours ================= */

  /* §2 — loi des aires : positions à intervalles de temps égaux ; deux secteurs de même aire */
  I.figure('cc-aires', {
    titre: 'Loi des aires : en des durées égales, le rayon vecteur balaie des aires égales',
    vue: [560, 320], vueEtroite: [360, 340],
    reglages: [
      { id: 'e', lib: 'Excentricité e', min: 0, max: 0.85, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) },
      { id: 'n', lib: 'Nombre d\'intervalles par période', min: 8, max: 24, pas: 1, val: 12, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, e = P.e, n = Math.round(P.n), b = Math.sqrt(1 - e * e);
      const A = Math.min((f.W - 40) / 2, (f.H - 90) / (2 * b)), cx = f.W / 2 + (N ? 0 : 0), cy = (f.H + 50) / 2;
      // foyer O à l'origine : x = a(cos E − e), y = b sin E ; centre de l'ellipse décalé de −ae
      const ox = cx + A * e, X = E => ox + A * (Math.cos(E) - e), Y = E => cy - A * b * Math.sin(E);
      const c = []; for(let i = 0; i <= 200; i++){ const E = TAU * i / 200; c.push([X(E), Y(E)]); }
      el('polyline', { points: I.pts(c), class: 'sk-ink', 'stroke-width': 1.6, fill: 'none' });
      const Ek = k => kepler(TAU * k / n, e);
      // deux secteurs : au périastre (k = 0 → 1) et à l'apoastre (k = n/2 → n/2 + 1)
      [[0, 'fl-accent'], [Math.floor(n / 2), 'fl-accent2']].forEach(([k, cl]) => {
        const p = [[ox, cy]], e1 = Ek(k), e2 = Ek(k + 1); for(let i = 0; i <= 30; i++){ const E = e1 + (e2 - e1) * i / 30; p.push([X(E), Y(E)]); }
        el('polygon', { points: I.pts(p), class: cl, opacity: 0.35 });
      });
      for(let k = 0; k < n; k++){ const E = Ek(k); el('line', { x1: ox, y1: cy, x2: X(E), y2: Y(E), class: 'sk-grid', 'stroke-width': 1 }); el('circle', { cx: X(E), cy: Y(E), r: 4, class: 'fl-chap' }); }
      el('circle', { cx: ox, cy, r: 7, class: 'fl-amber' }); texte(f.svg, ox + 4, cy + 20, 'O', { class: 'lab-it' });
      texte(f.svg, X(0) - 4, cy - 10, 'périastre', { class: 'lab-muted', 'text-anchor': 'end' });
      if(!N) texte(f.svg, X(Math.PI) + 4, cy - 10, 'apoastre', { class: 'lab-muted' });
      const vr = Math.sqrt((1 + e) / (1 - e));
      texte(f.svg, 12, 22, 'Les deux secteurs colorés ont la même aire (même durée T/' + n + ')', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'vitesse au périastre / vitesse à l\'apoastre = (1 + e)/(1 − e) = ' + nb(vr * vr, 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* §4-5 — énergie potentielle effective (unités GMm/r₀, r₀ = C²/GM) et orbite correspondante */
  I.figure('cc-epeff', {
    titre: 'Énergie potentielle effective : bornes du mouvement radial et nature de la trajectoire',
    vue: [600, 300], vueEtroite: [360, 520],
    reglages: [{ id: 'em', lib: 'Énergie mécanique Em (unités GMm/r₀)', min: -0.5, max: 0.6, pas: 0.01, val: -0.25, fmt: v => moins(nb(v, 2)) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, em = Math.max(-0.5, P.em), ex = Math.sqrt(Math.max(0, 1 + 2 * em));
      const Epe = r => 1 / (2 * r * r) - 1 / r, rmin = 1 / (1 + ex), rmax = ex < 1 ? 1 / (1 - ex) : Infinity;
      const g = N ? { x0: 40, x1: f.W - 14, y0: 260, y1: 76 } : { x0: 46, x1: 330, y0: f.H - 28, y1: 76 }, ra = 0.3, rb = 5, ya = -0.65, yb = 0.75;
      const X = r => g.x0 + (g.x1 - g.x0) * (r - ra) / (rb - ra), Y = v => g.y0 - (g.y0 - g.y1) * (v - ya) / (yb - ya);
      el('line', { x1: g.x0, y1: Y(0), x2: g.x1, y2: Y(0), class: 'sk-axis' }); el('line', { x1: g.x0, y1: g.y0, x2: g.x0, y2: g.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g.x1, Y(0) - 6, 'r/r₀', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, g.x0 + 6, g.y1 - 6, 'énergie', { class: 'lab-muted' });
      const c = (fn, cls, w, tiret) => { const p = []; for(let i = 0; i <= 300; i++){ const r = ra + (rb - ra) * i / 300, v = fn(r); if(v <= yb + 0.05 && v >= ya - 0.05) p.push([X(r), Y(v)]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(r => 1 / (2 * r * r), 'sk-muted', 1.2, true); c(r => -1 / r, 'sk-muted', 1.2, true); c(Epe, 'sk-chap', 2.6);
      el('line', { x1: g.x0, y1: Y(em), x2: g.x1, y2: Y(em), class: 'sk-accent', 'stroke-width': 1.6 });
      const xs = Math.min(rb, rmax);
      el('line', { x1: X(rmin), y1: Y(em), x2: X(xs), y2: Y(em), class: 'sk-green', 'stroke-width': 4 });
      el('circle', { cx: X(rmin), cy: Y(em), r: 4, class: 'fl-green' }); if(rmax < rb) el('circle', { cx: X(rmax), cy: Y(em), r: 4, class: 'fl-green' });
      // orbite : r = p/(1 + e cos θ), p = r₀ = 1
      const o = N ? { cx: f.W / 2, cy: 400, R: 100 } : { cx: 470, cy: (f.H + 50) / 2, R: 105 }, s = o.R / Math.max(1.6, Math.min(rmax, 4)), pts = [];
      for(let i = 0; i <= 400; i++){ const th = -Math.PI + TAU * i / 400, d = 1 + ex * Math.cos(th); if(d <= 0.02) continue; const r = 1 / d; if(r > 6) continue; pts.push([o.cx + s * r * Math.cos(th), o.cy - s * r * Math.sin(th)]); }
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2.2, fill: 'none' });
      el('circle', { cx: o.cx, cy: o.cy, r: s * rmin, class: 'sk-dash', fill: 'none' }); if(rmax < 6) el('circle', { cx: o.cx, cy: o.cy, r: s * rmax, class: 'sk-dash', fill: 'none' });
      el('circle', { cx: o.cx, cy: o.cy, r: 6, class: 'fl-amber' });
      const nat = Math.abs(em + 0.5) < 0.006 ? 'cercle' : em < -0.003 ? 'ellipse' : Math.abs(em) <= 0.003 ? 'parabole' : 'hyperbole';
      texte(f.svg, 12, 22, (em < -0.003 ? 'Em < 0 : état lié, ' : em > 0.003 ? 'Em > 0 : état de diffusion, ' : 'Em = 0 : limite, ') + nat, { class: 'lab-b' });
      texte(f.svg, 12, 40, 'r entre ' + nb(rmin, 2) + ' r₀ et ' + (isFinite(rmax) ? nb(rmax, 2) + ' r₀' : 'l\'infini') + ' ; excentricité ' + nb(ex, 2), { class: 'lab-muted' });
      if(!N) texte(f.svg, 12, 58, 'tirets : terme centrifuge et énergie potentielle −GMm/r', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cc-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'lancement', st = null, cle = '';
    const P = {}, RP = 0.32;                                         // rayon de l'astre (unités r₀)
    const CTRL = { lancement: ['al', 'ang', 'vec', 'anim'], epeff: ['al', 'ang', 'anim'], transfert: ['r2', 'anim'], loi: ['al', 'n', 'anim'] };
    const TOUS = ['al', 'ang', 'r2', 'n', 'vec', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('al-val').textContent = nb(P.al, 2); $('ang-val').textContent = moins(nb(P.ang, 0)) + '°'; $('r2-val').textContent = nb(P.r2, 1) + ' r₁'; $('n-val').textContent = nb(P.n, 2);
      $('vec-val').textContent = P.vec ? 'affichés' : 'masqués'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // conique du lancement en r = 1 : vitesse α (en vitesse circulaire), inclinée de β sur l'orthoradiale
    function conique(){
      const v = P.al, be = P.ang * RAD, C = v * Math.cos(be), E = v * v / 2 - 1, e = Math.sqrt(Math.max(0, 1 + 2 * E * C * C)), p = C * C;
      // position du périastre : r = p/(1 + e cos(θ − θp)) avec, en θ = 0, r = 1 et vr = v sin β
      const vr = v * Math.sin(be), cth = e > 1e-6 ? (p - 1) / e : 1, sth = e > 1e-6 ? vr * C / e : 0, thp = -Math.atan2(sth, cth);
      const rmin = p / (1 + e), rmax = e < 1 ? p / (1 - e) : Infinity, a = e < 1 ? p / (1 - e * e) : Infinity;
      return { v, be, C, E, e, p, thp, rmin, rmax, a, T: e < 1 ? TAU * Math.sqrt(a ** 3) : Infinity };
    }
    function etatInitial(){
      if(mode === 'transfert'){ st = { phase: 0, th: 0, t: 0, trace: [] }; return; }
      const v = P.al, be = mode === 'loi' ? 0 : P.ang * RAD;
      st = { x: 1, y: 0, vx: v * Math.sin(be), vy: v * Math.cos(be), t: 0, trace: [[1, 0]], crash: false };
      // autres lois de force : plusieurs tours calculés d'emblée (la rosette est visible tout de suite)
      if(mode === 'loi') for(let i = 0; i < 1200 && !st.crash; i++) avancer(0.05);
    }
    // intégration (Runge-Kutta 4, pas adapté à r^1,5) pour une force attractive en 1/rⁿ
    function avancer(dt){
      if(mode === 'transfert'){ avancerTransfert(dt); return; }
      if(st.crash) return;
      const n = mode === 'loi' ? P.n : 2;
      const acc = (x, y) => { const r = Math.hypot(x, y), k = 1 / Math.pow(r, n + 1); return [-k * x, -k * y]; };
      let rest = dt;
      while(rest > 0){
        const r = Math.hypot(st.x, st.y), h = Math.min(rest, 0.01 * Math.pow(r, 1.5));
        const f = (x, y, vx, vy) => { const g = acc(x, y); return [vx, vy, g[0], g[1]]; }, q = [st.x, st.y, st.vx, st.vy];
        const k1 = f(...q), k2 = f(...q.map((v, i) => v + h / 2 * k1[i])), k3 = f(...q.map((v, i) => v + h / 2 * k2[i])), k4 = f(...q.map((v, i) => v + h * k3[i]));
        [st.x, st.y, st.vx, st.vy] = q.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
        st.t += h; rest -= h;
        if(Math.hypot(st.x, st.y) < RP){ st.crash = true; break; }
        if(Math.hypot(st.x, st.y) > 40) break;
      }
      st.trace.push([st.x, st.y]); if(st.trace.length > (mode === 'loi' ? 4000 : 1500)) st.trace.shift();
    }
    // transfert : orbite basse r₁ = 1 (un demi-tour), demi-ellipse de transfert, orbite haute r₂
    function avancerTransfert(dt){
      const r2 = P.r2, a = (1 + r2) / 2, e = (r2 - 1) / (r2 + 1);
      st.t += dt;
      if(st.phase === 0){ st.th += dt; if(st.th >= TAU){ st.phase = 1; st.M = 0; } }
      else if(st.phase === 1){ st.M += dt / Math.sqrt(a ** 3); if(st.M >= Math.PI){ st.phase = 2; st.th2 = Math.PI; } }
      else { st.th2 += dt / Math.sqrt(r2 ** 3); if(st.th2 >= 3 * Math.PI){ st.phase = 0; st.th = 0; st.trace = []; } }
      let x, y;
      if(st.phase === 0){ x = Math.cos(st.th); y = Math.sin(st.th); }
      else if(st.phase === 1){ const E = kepler(st.M, e); x = a * (Math.cos(E) - e); y = a * Math.sqrt(1 - e * e) * Math.sin(E); }
      else { x = r2 * Math.cos(st.th2); y = r2 * Math.sin(st.th2); }
      st.x = x; st.y = y; st.trace.push([x, y]); if(st.trace.length > 2500) st.trace.shift();
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const k = mode + '|' + (mode === 'transfert' ? P.r2 : P.al + '|' + P.ang + '|' + P.n);
      if(!st || k !== cle){ cle = k; etatInitial(); }
      const { ctx, W, H, C } = T, compact = W < 640;
      const planete = (cx, cy, s) => { ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(cx, cy, Math.max(6, RP * s), 0, TAU); ctx.fill(); };
      const traceDe = (cx, cy, s, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath(); st.trace.forEach((q, i) => i ? ctx.lineTo(cx + s * q[0], cy - s * q[1]) : ctx.moveTo(cx + s * q[0], cy - s * q[1])); ctx.stroke(); };

      if(mode === 'lancement' || mode === 'epeff'){
        const K = conique(), vue = mode === 'epeff' && !compact ? { x: 0, y: 0, l: W * 0.5, h: H } : mode === 'epeff' ? { x: 0, y: 0, l: W, h: H * 0.55 } : { x: 0, y: 0, l: W, h: H };
        const cx = vue.x + vue.l / 2, cy = vue.y + vue.h / 2 + 10, ferme = K.e < 1 && K.a < 3.5;
        // cadrage : l'ellipse entière centrée (foyer décalé vers le périastre), sinon un disque de rayon 4 autour de l'astre
        const s = Math.min(vue.l - 40, vue.h - 60) / (ferme ? 2 * K.a : 8);
        const dc = ferme ? K.a * K.e : 0, ox = cx + s * dc * Math.cos(K.thp), oy = cy - s * dc * Math.sin(K.thp);
        ctx.save(); ctx.beginPath(); ctx.rect(vue.x, vue.y, vue.l, vue.h); ctx.clip();
        // orbite circulaire de référence (r = 1), conique théorique en tirets
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, s, 0, TAU); ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); let on = false;
        for(let i = 0; i <= 720; i++){ const th = TAU * i / 720, d = 1 + K.e * Math.cos(th - K.thp); if(d <= 0.01){ on = false; continue; } const r = K.p / d; if(r > 12){ on = false; continue; } const X = ox + s * r * Math.cos(th), Y = oy - s * r * Math.sin(th); on ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); on = true; }
        ctx.stroke(); ctx.setLineDash([]);
        planete(ox, oy, s); traceDe(ox, oy, s, T.chap);
        const px = ox + s * st.x, py = oy - s * st.y;
        ctx.fillStyle = st.crash ? C.accent : C.ink; ctx.beginPath(); ctx.arc(px, py, 6, 0, TAU); ctx.fill();
        if(P.vec && mode === 'lancement' && !st.crash){ I.fleche(ctx, px, py, px + 45 * st.vx, py - 45 * st.vy, C.accent2, 2.4, 9); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke(); }
        ctx.restore();
        const nat = K.e < 0.005 ? 'cercle' : K.e < 0.995 ? 'ellipse' : K.e <= 1.005 ? 'parabole' : 'hyperbole';
        if(mode === 'epeff'){
          const g = compact ? { x: 50, y: H * 0.55 + 20, l: W - 66, h: H * 0.45 - 60 } : { x: W * 0.5 + 50, y: 30, l: W * 0.5 - 66, h: H - 74 };
          const C2 = K.C * K.C, ra = 0.2, rb = Math.max(3, Math.min(8, (K.e < 1 ? K.rmax : 4) * 1.2)), Epe = r => C2 / (2 * r * r) - 1 / r;
          const ymin = Math.min(-1 / (2 * C2), K.E) - 0.15, ymax = Math.max(0.6, K.E + 0.3);
          const G = I.graphe(T, g, { xmin: ra, xmax: rb, ymin, ymax, nx: 4, ny: 3, fmtX: v => nb(v, 1), fmtY: v => moins(nb(v, 2)), titreY: 'énergie (GMm/r₀)', titreX: 'r/r₀' });
          ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
          [[r => C2 / (2 * r * r), C.muted, true], [r => -1 / r, C.muted, true], [Epe, T.chap, false]].forEach(([fn, c, tiret]) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.2 : 2.6; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 300; i++){ const r = ra + (rb - ra) * i / 300; i ? ctx.lineTo(G.X(r), G.Y(fn(r))) : ctx.moveTo(G.X(r), G.Y(fn(r))); } ctx.stroke(); ctx.setLineDash([]); });
          ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(g.x, G.Y(K.E)); ctx.lineTo(g.x + g.l, G.Y(K.E)); ctx.stroke();
          const r = Math.hypot(st.x, st.y); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(r), G.Y(K.E), 6, 0, TAU); ctx.fill();
          ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(G.X(r), G.Y(Epe(r))); ctx.lineTo(G.X(r), G.Y(K.E)); ctx.stroke();
          ctx.restore();
          ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('trait orange : énergie cinétique radiale', g.x + g.l - 6, g.y + 6);
        }
        badge(st.crash ? 'Trajectoire interceptée par l\'astre : le périastre est sous sa surface' : (K.E < -1e-3 ? 'Em < 0 : état lié, trajectoire ' + nat : K.E > 1e-3 ? 'Em > 0 : état de diffusion, hyperbole' : 'Em = 0 : parabole (vitesse de libération)'), st.crash ? 'critique' : '');
        info([['Nature de la trajectoire', nat], ['Excentricité e', nb(K.e, 3)], ['Énergie mécanique (unités GMm/r₀)', moins(nb(K.E, 3))], ['Distances extrêmes rmin ; rmax', nb(K.rmin, 2) + ' ; ' + (isFinite(K.rmax) ? nb(K.rmax, 2) : 'infini')],
          ['Demi-grand axe ; période (T₀ = 2π au cercle)', isFinite(K.a) ? nb(K.a, 2) + ' ; ' + nb(K.T / TAU, 2) + ' T₀' : 'orbite ouverte']]);
        dessiner.etat = { mode, e: K.e, E: K.E, crash: st.crash };
      }

      if(mode === 'transfert'){
        const r2 = P.r2, a = (1 + r2) / 2, e = (r2 - 1) / (r2 + 1), s = Math.min((W - 40) / (2 * r2), (H - 70) / (2 * r2)), ox = W / 2, oy = H / 2 + 14;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1.4; [1, r2].forEach(r => { ctx.beginPath(); ctx.arc(ox, oy, s * r, 0, TAU); ctx.stroke(); });
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.beginPath(); for(let i = 0; i <= 200; i++){ const E = Math.PI * i / 200, x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E); i ? ctx.lineTo(ox + s * x, oy - s * y) : ctx.moveTo(ox + s * x, oy - s * y); } ctx.stroke(); ctx.setLineDash([]);
        planete(ox, oy, s); traceDe(ox, oy, s, T.chap);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ox + s * st.x, oy - s * st.y, 6, 0, TAU); ctx.fill();
        // impulsions : en r₁ (θ = 0) et en r₂ (θ = π)
        [[s, 0], [-s * r2, 0]].forEach(([dx]) => { ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox + dx, oy, 9, 0, TAU); ctx.stroke(); });
        const v1 = 1, vp = Math.sqrt(2 * r2 / (1 + r2)), va = vp / r2, v2 = 1 / Math.sqrt(r2), dv1 = vp - v1, dv2 = v2 - va, Tt = Math.PI * Math.sqrt(a ** 3);
        ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(['orbite basse', 'transfert (demi-ellipse)', 'orbite haute'][st.phase], 14, 14);
        badge('Pour aller plus loin : transfert entre deux orbites circulaires par deux impulsions tangentielles', '');
        info([['Rapport des rayons r₂/r₁', nb(r2, 2)], ['Impulsion au départ Δv₁ (en vitesse circulaire basse)', '+' + nb(dv1, 3)], ['Impulsion à l\'arrivée Δv₂', '+' + nb(dv2, 3)], ['Durée du transfert π√(a³/GM)', nb(Tt / TAU, 3) + ' période basse'], ['Troisième loi : T² / a³', nb((TAU * Math.sqrt(a ** 3)) ** 2 / a ** 3, 2) + ' = 4π²/GM']]);
        dessiner.etat = { mode, dv1, dv2 };
      }

      if(mode === 'loi'){
        const s = Math.min((W - 40), (H - 70)) / 2 / Math.max(1.2, ...st.trace.map(q => Math.min(5, Math.hypot(q[0], q[1])))) * 0.95, ox = W / 2, oy = H / 2 + 14;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, s, 0, TAU); ctx.stroke();
        planete(ox, oy, s); traceDe(ox, oy, s, T.chap);
        ctx.fillStyle = st.crash ? C.accent : C.ink; ctx.beginPath(); ctx.arc(ox + s * st.x, oy - s * st.y, 6, 0, TAU); ctx.fill();
        // angle entre deux périastres successifs (minimums de r sur la trace)
        const rs = st.trace.map(q => Math.hypot(q[0], q[1])), mins = [];
        for(let i = 1; i < rs.length - 1; i++) if(rs[i] < rs[i - 1] && rs[i] <= rs[i + 1]) mins.push(Math.atan2(st.trace[i][1], st.trace[i][0]));
        let prec = NaN; if(mins.length > 1){ let d = mins[1] - mins[0]; while(d < 0) d += TAU; prec = d; }
        const newton = Math.abs(P.n - 2) < 0.01;
        badge(newton ? 'Force en 1/r² : la trajectoire liée est une ellipse fermée' : 'Force en 1/rⁿ avec n ≠ 2 : l\'orbite ne se referme pas, elle précesse (rosette)', newton ? '' : 'critique');
        info([['Exposant n de la force (1/rⁿ)', nb(P.n, 2)], ['Vitesse de lancement (orthoradiale)', nb(P.al, 2) + ' vitesse circulaire'], ['Angle entre deux périastres', isFinite(prec) ? nb(prec / RAD, 1) + '°' : '—'], ['Avance du périastre par tour', isFinite(prec) ? moins(nb(prec / RAD - 360, 1)) + '°' : '—'], ['Remarque', 'hors programme : seules 1/r² et r donnent des orbites fermées']]);
        dessiner.etat = { mode, prec };
      }
    }
    window.drawOrbit = dessiner;

    document.querySelectorAll('#cc-simu [data-cc-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ccMode; cle = '';
      // valeurs de départ propres au cas (une orbite liée qui précesse nettement)
      const D = { loi: { al: 0.8, n: 2.3 }, lancement: { al: 1.2 }, epeff: { al: 1.2 } }[mode] || {};
      Object.keys(D).forEach(c => { const e = $(c); if(e && +e.value !== D[c]){ e.value = D[c]; } });
      document.querySelectorAll('#cc-simu [data-cc-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#cc-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { if(st) avancer(dt * 1.3); dessiner(); } });
    lire();
  })();
})();
