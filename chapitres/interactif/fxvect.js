/* ===== Fonctions vectorielles, 2ᵉ année (fxvect, préfixe fv) =====
   dépend : trace-maths
   Schémas interactifs du cours (§3 : cycloïde, vitesse tangente et nulle aux points de rebroussement,
   accélération de norme 1 dirigée vers le centre de la roue ; §7 : hélice circulaire, vitesse de norme
   constante ; mouvement circulaire accéléré, accélération centripète et tangentielle) et simulateur
   « Fonctions vectorielles » (drawFv) : cinématique d'une courbe (vitesse, accélération et ses composantes
   tangentielle et normale), développement de Taylor-Young à l'ordre 1 et 2, fonctions de norme constante
   (f ⊥ f'), en trois dimensions (glisser pour tourner la vue). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : 2);
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };

  /* ---------- §3 : cycloïde ---------- */
  I.figure('fv-cycloide', {
    titre: 'Cycloïde : vitesse tangente, nulle aux points de contact ; accélération de norme 1 dirigée vers le centre de la roue',
    vue: [560, 250], vueEtroite: [360, 330],
    anim: { vitesse: 0.8 },
    reglages: [{ id: 't', lib: 'Instant t', min: 0, max: 12.56, pas: 0.02, val: 2.2, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      let t = P.t; if(f.t){ t = (P.t + f.t) % (4 * PI); }
      const s = Nn ? 25 : 36, ox = Nn ? 22 : 40, oy = Nn ? 150 : 170;
      const X = x => ox + x * s, Y = y => oy - y * s;
      el('line', { x1: X(-0.4), y1: Y(0), x2: X(4 * PI + 0.4), y2: Y(0), class: 'sk-ink', 'stroke-width': 1.6 });
      const q = [], d = []; for(let i = 0; i <= 300; i++){ const u = 4 * PI * i / 300, p = [X(u - Math.sin(u)), Y(1 - Math.cos(u))]; q.push(p); if(u <= t) d.push(p); }
      el('polyline', { points: I.pts(q), class: 'sk-muted', fill: 'none', 'stroke-dasharray': '4 4' });
      if(d.length > 1) el('polyline', { points: I.pts(d), class: 'sk-chap', fill: 'none', 'stroke-width': 2.4 });
      [0, 2 * PI, 4 * PI].forEach(u => el('circle', { cx: X(u), cy: Y(0), r: 3, class: 'fl-ink' }));
      const cxw = X(t), cyw = Y(1), mx = X(t - Math.sin(t)), my = Y(1 - Math.cos(t));
      el('circle', { cx: cxw, cy: cyw, r: s, class: 'sk-ink', 'stroke-width': 1.2 });
      el('circle', { cx: cxw, cy: cyw, r: 3, class: 'fl-ink' });
      texte(f.svg, cxw + 6, cyw - 6, 'C', { class: 'lab-muted' });
      el('line', { x1: cxw, y1: cyw, x2: mx, y2: my, class: 'sk-dash' });
      const k = 0.9 * s;
      vec(f, mx, my, mx + k * (1 - Math.cos(t)), my - k * Math.sin(t), 'accent2', 2.2);
      vec(f, mx, my, mx + k * Math.sin(t), my - k * Math.cos(t), 'accent', 2.2);
      el('circle', { cx: mx, cy: my, r: 4.5, class: 'fl-chap' });
      texte(f.svg, mx + 7, my + 16, 'M', { class: 'lab-it lab-b' });
      const v = 2 * Math.abs(Math.sin(t / 2)), ty = Nn ? 196 : 26;
      texte(f.svg, Nn ? 14 : 40, ty, 'M(t) = (t − sin t, 1 − cos t), t = ' + nb(t, 2), { class: 'lab-b' });
      texte(f.svg, Nn ? 14 : 40, ty + 20, 'vitesse (bleu) : ‖v‖ = 2|sin(t/2)| = ' + nb(v, 3), { class: 'lab-accent2' });
      texte(f.svg, Nn ? 14 : 40, ty + 40, 'accélération (rouge) : ‖a‖ = 1, vers C', { class: 'lab-accent' });
      if(v < 0.06) texte(f.svg, Nn ? 14 : 40, ty + 60, 'point stationnaire : rebroussement', { class: 'lab-b' });
      return {};
    }
  });

  /* ---------- §7 : hélice et mouvement circulaire ---------- */
  const V = I.vue3D({ az: 28, el: 16, f: 62, D: 14, cx: 0, cy: 0 });
  const W3 = p => [p[0], p[2], -p[1]];                       // (x, y, z) mathématique → repère de la vue (y vertical)
  I.figure('fv-helice', {
    titre: 'Hélice circulaire et mouvement circulaire accéléré : vecteurs vitesse et accélération',
    vue: [560, 300], vueEtroite: [360, 430],
    reglages: [
      { id: 't', lib: 'Instant t', min: 0, max: 12.5, pas: 0.02, val: 2, fmt: v => nb(v, 2) },
      { id: 'h', lib: 'Pas réduit h₀ de l\'hélice', min: 0.05, max: 0.5, pas: 0.01, val: 0.25, fmt: v => nb(v, 2) },
      { id: 'c', type: 'choix', lib: 'Mouvement', options: [['helice', 'hélice circulaire'], ['cercle', 'cercle, θ(t) = t²/4']], val: 'helice' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, t = P.t;
      if(f.reglage.h) f.reglage.h.el.style.display = P.c === 'helice' ? '' : 'none';
      if(P.c === 'helice'){
        const h = P.h, R = 1;
        V.cx = Nn ? 180 : 170; V.cy = Nn ? 290 : 250; V.f = Nn ? 52 : 62;
        const pr = p => V.proj(W3(p));
        const ax0 = pr([0, 0, -0.2]), ax1 = pr([0, 0, 4 * PI * h + 0.6]);
        el('line', { x1: ax0[0], y1: ax0[1], x2: ax1[0], y2: ax1[1], class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
        const q = [], d = []; for(let i = 0; i <= 400; i++){ const u = 4 * PI * i / 400, p = pr([R * Math.cos(u), R * Math.sin(u), h * u]); q.push([p[0], p[1]]); if(u <= t) d.push([p[0], p[1]]); }
        el('polyline', { points: I.pts(q), class: 'sk-muted', fill: 'none' });
        if(d.length > 1) el('polyline', { points: I.pts(d), class: 'sk-chap', fill: 'none', 'stroke-width': 2.4 });
        const m = [R * Math.cos(t), R * Math.sin(t), h * t], v = [-R * Math.sin(t), R * Math.cos(t), h], a = [-R * Math.cos(t), -R * Math.sin(t), 0];
        const pm = pr(m), pv = pr(m.map((x, i) => x + v[i])), pa = pr(m.map((x, i) => x + 0.9 * a[i])), pc = pr([0, 0, h * t]);
        el('line', { x1: pc[0], y1: pc[1], x2: pm[0], y2: pm[1], class: 'sk-dash' });
        vec(f, pm[0], pm[1], pv[0], pv[1], 'accent2', 2.2); vec(f, pm[0], pm[1], pa[0], pa[1], 'accent', 2.2);
        el('circle', { cx: pm[0], cy: pm[1], r: 4.5, class: 'fl-chap' });
        const nv = Math.hypot(R, h), ang = Math.acos(h / nv) * 180 / PI;
        const tx = Nn ? 14 : 330, ty = Nn ? 24 : 60, dy = 21;
        texte(f.svg, tx, ty, 'M(t) = (cos t, sin t, h₀ t)', { class: 'lab-b' });
        texte(f.svg, tx, ty + dy, 'vitesse (bleu) : ‖v‖ = √(1 + h₀²) = ' + nb(nv, 3), { class: 'lab-accent2' });
        texte(f.svg, tx, ty + 2 * dy, 'angle constant avec l\'axe : ' + nb(ang, 1) + '°', { class: 'lab-muted' });
        texte(f.svg, tx, ty + 3 * dy, 'accélération (rouge) : horizontale,', { class: 'lab-accent' });
        texte(f.svg, tx, ty + 4 * dy, 'dirigée vers l\'axe, de norme 1', { class: 'lab-accent' });
      } else {
        const th = t * t / 4, w = t / 2, wp = 0.5, s = Nn ? 95 : 100, cx = Nn ? 180 : 165, cy = Nn ? 260 : 155;
        el('circle', { cx, cy, r: s, class: 'sk-muted' });
        el('line', { x1: cx - s - 14, y1: cy, x2: cx + s + 16, y2: cy, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
        el('line', { x1: cx, y1: cy + s + 14, x2: cx, y2: cy - s - 16, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
        const mx = cx + s * Math.cos(th), my = cy - s * Math.sin(th), ur = [Math.cos(th), Math.sin(th)], ut = [-Math.sin(th), Math.cos(th)];
        el('line', { x1: cx, y1: cy, x2: mx, y2: my, class: 'sk-dash' });
        const k = 0.42 * s, vn = w, aN = w * w, aT = wp, cap = x => Math.min(x, 2.2);
        vec(f, mx, my, mx + k * cap(vn) * ut[0], my - k * cap(vn) * ut[1], 'accent2', 2.2);
        const ax = -aN * ur[0] + aT * ut[0], ay = -aN * ur[1] + aT * ut[1], an = Math.hypot(ax, ay), ka = k * cap(an) / (an || 1);
        vec(f, mx, my, mx + ka * ax, my - ka * ay, 'accent', 2.2);
        vec(f, mx, my, mx - k * 0.5 * ur[0], my + k * 0.5 * ur[1], 'green', 1.4);
        el('circle', { cx: mx, cy: my, r: 4.5, class: 'fl-chap' });
        const tx = Nn ? 14 : 330, ty = Nn ? 24 : 60, dy = 21;
        texte(f.svg, tx, ty, 'θ(t) = t²/4, θ\' = t/2 = ' + nb(w, 2), { class: 'lab-b' });
        texte(f.svg, tx, ty + dy, 'vitesse r θ\', orthoradiale (bleu) : ' + nb(vn, 2), { class: 'lab-accent2' });
        texte(f.svg, tx, ty + 2 * dy, 'accélération (rouge) = centripète', { class: 'lab-accent' });
        texte(f.svg, tx, ty + 3 * dy, 'r θ\'² = ' + nb(aN, 2) + ' + tangentielle r θ\'\' = ' + nb(aT, 2), { class: 'lab-muted' });
        texte(f.svg, tx, ty + 4 * dy, 'vert : direction du centre', { class: 'lab-green' });
      }
      return {};
    }
  });

  /* ================= Simulateur ================= */
  // courbes : position, vitesse, accélération (dérivées exactes)
  const COURBES = {
    cycloide: { p: t => [t - Math.sin(t), 1 - Math.cos(t)], v: t => [1 - Math.cos(t), Math.sin(t)], a: t => [Math.sin(t), Math.cos(t)], T: [0, 4 * PI], nom: 'cycloïde (t − sin t, 1 − cos t)' },
    cercle: { p: t => [Math.cos(t), Math.sin(t)], v: t => [-Math.sin(t), Math.cos(t)], a: t => [-Math.cos(t), -Math.sin(t)], T: [0, TAU], nom: 'cercle uniforme (cos t, sin t)' },
    acc: { p: t => [Math.cos(t * t / 4), Math.sin(t * t / 4)], v: t => [-t / 2 * Math.sin(t * t / 4), t / 2 * Math.cos(t * t / 4)], a: t => { const w = t / 2, th = t * t / 4; return [-w * w * Math.cos(th) - 0.5 * Math.sin(th), -w * w * Math.sin(th) + 0.5 * Math.cos(th)]; }, T: [0, 5], nom: 'cercle accéléré, θ = t²/4' },
    ellipse: { p: t => [2 * Math.cos(t), Math.sin(t)], v: t => [-2 * Math.sin(t), Math.cos(t)], a: t => [-2 * Math.cos(t), -Math.sin(t)], T: [0, TAU], nom: 'ellipse (2 cos t, sin t)' },
    liss: { p: t => [Math.sin(2 * t), Math.sin(3 * t)], v: t => [2 * Math.cos(2 * t), 3 * Math.cos(3 * t)], a: t => [-4 * Math.sin(2 * t), -9 * Math.sin(3 * t)], T: [0, TAU], nom: 'Lissajous (sin 2t, sin 3t)' },
    astro: { p: t => [Math.pow(Math.cos(t), 3), Math.pow(Math.sin(t), 3)], v: t => [-3 * Math.cos(t) ** 2 * Math.sin(t), 3 * Math.sin(t) ** 2 * Math.cos(t)], a: t => [3 * Math.cos(t) * (2 * Math.sin(t) ** 2 - Math.cos(t) ** 2), 3 * Math.sin(t) * (2 * Math.cos(t) ** 2 - Math.sin(t) ** 2)], T: [0, TAU], nom: 'astroïde (cos³ t, sin³ t)' }
  };
  // courbes de norme constante, en trois dimensions
  const NORME = {
    sphere: { f: t => { const ph = PI / 2 + 0.55 * Math.sin(3 * t); return [Math.sin(ph) * Math.cos(t), Math.sin(ph) * Math.sin(t), Math.cos(ph)]; }, T: [0, TAU], nom: 'courbe tracée sur la sphère unité', vit: false },
    helice: { f: t => { const n = Math.hypot(1, 0.35); return [-Math.sin(t) / n, Math.cos(t) / n, 0.35 / n]; }, T: [0, TAU], nom: 'vecteur tangent unitaire de l\'hélice', vit: true },
    loxo: { f: t => { const ph = Math.atan(Math.exp(-0.3 * t)) * 2; return [Math.sin(ph) * Math.cos(2 * t), Math.sin(ph) * Math.sin(2 * t), Math.cos(ph)]; }, T: [-8, 8], nom: 'loxodromie de la sphère', vit: false }
  };
  const der = (f, t, h) => { h = h || 1e-4; const a = f(t + h), b = f(t - h); return a.map((x, i) => (x - b[i]) / (2 * h)); };
  const vue = I.vue3D({ az: 30, el: 20, f: 130, D: 9 });
  let attache = false;

  const dessiner = M.simulateur('fv', {
    mode: 'cine',
    modes: { cine: ['crb', 't'], taylor: ['crb', 't', 'h'], norme: ['nc', 't'] },
    fmt: { t: v => nb(v, 2), h: v => nb(v, 3) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawFv) window.drawFv(); }, { horizontalSeul: true }); }
      const ajuster = (pts, g) => {                      // repère orthonormé contenant les points
        let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity; pts.forEach(p => { ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); ay = Math.min(ay, p[1]); by = Math.max(by, p[1]); });
        const sp = Math.max(bx - ax, by - ay) * 1.15 || 1, k = Math.min(g.l / (bx - ax + sp * 0.15), g.h / (by - ay + sp * 0.15)), mx = (ax + bx) / 2, my = (ay + by) / 2;
        return { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k };
      };
      const grad = (a, b) => { const p = I.pasRond((b - a) / 5), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };

      if(mode === 'cine' || mode === 'taylor'){
        const Cb = COURBES[P.crb], [t0, t1] = Cb.T, t = t0 + (t1 - t0) * Math.min(1, P.t / 12.56);
        S.$('t-val').textContent = nb(t, 2);
        const g = { x: 46, y: 44, l: W - 70, h: (H - 120) * 0.58 };
        const pts = []; for(let i = 0; i <= 400; i++) pts.push(Cb.p(t0 + (t1 - t0) * i / 400));
        const o = ajuster(pts, g), R = M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre: Cb.nom }));
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), C.muted, 1.4, [4, 4]);
        const m = Cb.p(t), v = Cb.v(t), a = Cb.a(t), k = (R.X(1) - R.X(0));
        if(mode === 'cine'){
          const done = pts.filter((p, i) => t0 + (t1 - t0) * i / 400 <= t);
          if(done.length > 1) M.trait(ctx, done.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.4);
          const nv = Math.hypot(v[0], v[1]), sc = 0.5;
          const aT = nv > 1e-9 ? (a[0] * v[0] + a[1] * v[1]) / nv : 0, uT = nv > 1e-9 ? [v[0] / nv, v[1] / nv] : [0, 0], aNv = [a[0] - aT * uT[0], a[1] - aT * uT[1]];
          const fl = (d, c, lw) => { if(Math.hypot(d[0], d[1]) * k * sc > 3) M.pointe(ctx, R.X(m[0]), R.Y(m[1]), R.X(m[0]) + d[0] * k * sc, R.Y(m[1]) - d[1] * k * sc, c, lw); };
          fl([aT * uT[0], aT * uT[1]], C.green, 1.6); fl(aNv, C.amber, 1.6); fl(v, C.accent2, 2.4); fl(a, C.accent, 2.4);
          M.disque(ctx, R.X(m[0]), R.Y(m[1]), 5.5, T.chap);
          ctx.restore();
          // ‖v‖ et ‖a‖ en fonction de t
          const g2 = { x: 52, y: g.y + g.h + 54, l: W - 76, h: H - (g.y + g.h + 54) - 28 };
          const nvs = [], nas = []; for(let i = 0; i <= 200; i++){ const u = t0 + (t1 - t0) * i / 200, vv = Cb.v(u), aa = Cb.a(u); nvs.push(Math.hypot(vv[0], vv[1])); nas.push(Math.hypot(aa[0], aa[1])); }
          const ym = Math.max(...nvs, ...nas) * 1.12;
          const R2 = M.repereToile(T, g2, { xmin: t0, xmax: t1, ymin: 0, ymax: ym, gx: grad(t0, t1), gy: grad(0, ym), fx: fm, fy: fm, nomX: 't', titre: '‖v‖ (bleu) et ‖a‖ (rouge)' });
          M.trait(ctx, nvs.map((y, i) => [R2.X(t0 + (t1 - t0) * i / 200), R2.Y(y)]), C.accent2, 2.2);
          M.trait(ctx, nas.map((y, i) => [R2.X(t0 + (t1 - t0) * i / 200), R2.Y(y)]), C.accent, 2.2);
          M.trait(ctx, [[R2.X(t), g2.y], [R2.X(t), g2.y + g2.h]], C.muted, 1, [3, 3]);
          const aN = Math.hypot(aNv[0], aNv[1]), courb = nv > 1e-6 ? aN / (nv * nv) : NaN;
          S.badge(nv < 1e-3 ? 'Point stationnaire : vitesse nulle, la courbe peut y présenter un rebroussement' : 'Vitesse tangente à la trajectoire ; accélération = tangentielle (vert) + normale (orange)');
          S.info([['M(t)', '(' + nb(m[0], 3) + ' ; ' + nb(m[1], 3) + ')'], ['Vitesse v(t)', '(' + nb(v[0], 3) + ' ; ' + nb(v[1], 3) + '), ‖v‖ = ' + nb(nv, 3)], ['Accélération a(t)', '(' + nb(a[0], 3) + ' ; ' + nb(a[1], 3) + ')'],
            ['Composantes tangentielle et normale', nb(aT, 3) + ' et ' + nb(aN, 3)], ['Rayon de courbure ‖v‖²/a normale', isFinite(courb) && courb > 1e-6 ? nb(1 / courb, 3) : 'infini ou indéfini']]);
          return { nv };
        }
        // Taylor-Young à l'ordre 1 et 2 en t, pour un pas h
        const h = P.h, mh = Cb.p(t + h), T1 = [m[0] + h * v[0], m[1] + h * v[1]], T2 = [T1[0] + h * h / 2 * a[0], T1[1] + h * h / 2 * a[1]];
        M.trait(ctx, [[R.X(m[0] - 3 * v[0]), R.Y(m[1] - 3 * v[1])], [R.X(m[0] + 3 * v[0]), R.Y(m[1] + 3 * v[1])]], C.accent2, 1.4, [6, 4]);
        const par = []; for(let i = -40; i <= 40; i++){ const s = 2 * h * i / 40; par.push([m[0] + s * v[0] + s * s / 2 * a[0], m[1] + s * v[1] + s * s / 2 * a[1]]); }
        M.trait(ctx, par.map(p => [R.X(p[0]), R.Y(p[1])]), C.green, 1.8);
        M.disque(ctx, R.X(m[0]), R.Y(m[1]), 5, T.chap); M.disque(ctx, R.X(mh[0]), R.Y(mh[1]), 5, C.ink);
        M.disque(ctx, R.X(T1[0]), R.Y(T1[1]), 4.5, C.accent2); M.disque(ctx, R.X(T2[0]), R.Y(T2[1]), 4.5, C.green);
        ctx.restore();
        const g2 = { x: 60, y: g.y + g.h + 54, l: W - 84, h: H - (g.y + g.h + 54) - 28 };
        const R2 = M.repereToile(T, g2, { xmin: -3, xmax: 0, ymin: -10, ymax: 0, gx: [-3, -2, -1, 0], gy: [-10, -8, -6, -4, -2, 0], fx: v => '10' + M.exp(v), fy: v => '10' + M.exp(v), axeY: -3, axeX: -10, nomX: 'h', titre: 'erreurs : ordre 1 (bleu) ~ h², ordre 2 (vert) ~ h³' });
        const e1 = [], e2 = []; for(let i = 0; i <= 60; i++){ const lh = -3 + 3 * i / 60, hh = Math.pow(10, lh), q = Cb.p(t + hh); e1.push([R2.X(lh), R2.Y(Math.max(-10.5, Math.log10(Math.hypot(q[0] - m[0] - hh * v[0], q[1] - m[1] - hh * v[1]) || 1e-12)))]); e2.push([R2.X(lh), R2.Y(Math.max(-10.5, Math.log10(Math.hypot(q[0] - m[0] - hh * v[0] - hh * hh / 2 * a[0], q[1] - m[1] - hh * v[1] - hh * hh / 2 * a[1]) || 1e-12)))]); }
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        M.trait(ctx, e1, C.accent2, 2.2); M.trait(ctx, e2, C.green, 2.2);
        if(h > 0) M.trait(ctx, [[R2.X(Math.log10(h)), g2.y], [R2.X(Math.log10(h)), g2.y + g2.h]], C.muted, 1, [3, 3]);
        ctx.restore();
        const d1 = Math.hypot(mh[0] - T1[0], mh[1] - T1[1]), d2 = Math.hypot(mh[0] - T2[0], mh[1] - T2[1]);
        S.badge('M(t + h) = M(t) + h M\'(t) + (h²/2) M\'\'(t) + o(h²) : tangente (bleu) puis parabole osculatrice (vert)');
        S.info([['Point M(t + h) (noir)', '(' + nb(mh[0], 4) + ' ; ' + nb(mh[1], 4) + ')'], ['Ordre 1 : M + h M\' (bleu)', '(' + nb(T1[0], 4) + ' ; ' + nb(T1[1], 4) + ')'], ['Ordre 2 : + (h²/2) M\'\' (vert)', '(' + nb(T2[0], 4) + ' ; ' + nb(T2[1], 4) + ')'], ['Erreur à l\'ordre 1', sci(d1, 2)], ['Erreur à l\'ordre 2', sci(d2, 2)]]);
        return { d1, d2 };
      }

      if(mode === 'norme'){
        const Nc = NORME[P.nc], [t0, t1] = Nc.T, t = t0 + (t1 - t0) * Math.min(1, P.t / 12.56);
        S.$('t-val').textContent = nb(t, 2);
        vue.cx = W / 2; vue.cy = H / 2 + 10; vue.f = Math.min(W, H) * 0.33;
        const W3v = p => [p[0], p[2], -p[1]], prims = [];
        // sphère unité : méridiens et parallèles
        for(let k = 0; k < 12; k++){ const ph = k * PI / 6, pts = []; for(let i = 0; i <= 48; i++){ const th = PI * i / 48; pts.push(W3v([Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)])); } prims.push({ k: 'ligne', pts, c: 'axis', l: 0.8 }); }
        [-60, -30, 0, 30, 60].forEach(la => { const th = la * PI / 180, pts = []; for(let i = 0; i <= 64; i++){ const ph = TAU * i / 64; pts.push(W3v([Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), Math.sin(th)])); } prims.push({ k: 'ligne', pts, c: 'axis', l: 0.8 }); });
        const q = []; for(let i = 0; i <= 400; i++) q.push(W3v(Nc.f(t0 + (t1 - t0) * i / 400)));
        prims.push({ k: 'ligne', pts: q, c: 'chap', l: 2.4 });
        const p = Nc.f(t), d = der(Nc.f, t), nd = Math.hypot(...d), sc = 0.6 / Math.max(nd, 0.5);
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3v(p), c: 'ink', l: 1.6, fleche: true, opac: true });
        prims.push({ k: 'seg', a: W3v(p), b: W3v(p.map((x, i) => x + sc * d[i])), c: 'accent', l: 2.4, fleche: true, opac: true });
        prims.push({ k: 'pt', p: W3v(p), r: 5, c: 'chap', opac: true });
        prims.push({ k: 'txt', p: W3v(p.map(x => x * 1.12)), t: 'f(t)', c: 'ink', gras: true, it: true });
        I.scene3D(vue, prims, T);
        M.txt(ctx, Nc.nom + ' : ‖f(t)‖ = ' + nb(Math.hypot(...p), 3), 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'glisser pour tourner la vue ; f(t) en noir, f\'(t) en rouge', 16, 42, C.muted, 'left', 13);
        const ps = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        S.badge('‖f‖ constante ⟹ ⟨f, f\'⟩ = ½ (‖f‖²)\' = 0 : f\'(t) est orthogonal à f(t)');
        S.info([['f(t)', '(' + p.map(x => nb(x, 3)).join(' ; ') + ')'], ['‖f(t)‖', nb(Math.hypot(...p), 4)], ['f\'(t)', '(' + d.map(x => nb(x, 3)).join(' ; ') + ')'], ['⟨f(t), f\'(t)⟩', sci(Math.abs(ps) < 1e-9 ? 0 : ps, 1)], ['Angle entre f et f\'', nb(Math.acos(Math.max(-1, Math.min(1, ps / (nd || 1)))) * 180 / PI, 1) + '°']]);
        return { ps };
      }
    }
  });
  if(dessiner) window.drawFv = dessiner;
})();
