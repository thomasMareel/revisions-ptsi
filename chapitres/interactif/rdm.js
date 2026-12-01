/* ===== Résistance des matériaux, 2ᵉ année (rdm, préfixe rdm) =====
   Schémas interactifs du cours (§4 : diagrammes de l'effort tranchant et du moment fléchissant et déformée pour
   les cas de référence, position de la charge réglable ; §8 : contrainte normale de flexion dans une section
   rectangulaire, en I ou tubulaire, à aire égale). Le simulateur du chapitre (drawRdm) reste dans index.html :
   ce fichier ne définit que des schémas. Conventions du cours : T_y = −dM_fz/dx, σ = −M_fz y / I_Gz.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, sci = I.sci;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function fl(f, x1, y1, x2, y2, c, w, t){
    const L = Math.hypot(x2 - x1, y2 - y1); if(L < 1) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, tt = Math.min(t || 9, L * 0.6), bx = x2 - ux * tt, by = y2 - uy * tt;
    f.el('line', { x1, y1, x2: bx, y2: by, class: 'sk-' + c, 'stroke-width': w || 2.2 });
    f.el('polygon', { points: I.pts([[x2, y2], [bx - uy * tt * 0.42, by + ux * tt * 0.42], [bx + uy * tt * 0.42, by - ux * tt * 0.42]]), class: 'fl-' + c });
  }

  /* §4 — T(x), Mf(x) et déformée v(x) des cas de référence (L = 1, charge totale 1 : grandeurs réduites) */
  function cas(type, a){
    // renvoie { T(x), M(x), v(x) (en unités F L³/(E I)), appuis }
    if(type === 'unif') return { T: x => x - 0.5, M: x => x * (1 - x) / 2, v: x => -x * (1 - 2 * x * x + x * x * x) / 24, ap: 'deux', Mmax: 1 / 8, fl: 5 / 384 };
    if(type === 'force'){ const b = 1 - a; return { T: x => x < a ? -b : a, M: x => x < a ? b * x : a * (1 - x), v: x => x < a ? -b * x * (1 - b * b - x * x) / 6 : -a * (1 - x) * (1 - a * a - (1 - x) * (1 - x)) / 6, ap: 'deux', Mmax: a * b, charge: a }; }
    if(type === 'console') return { T: () => -1, M: x => -(1 - x), v: x => -x * x * (3 - x) / 6, ap: 'enc', Mmax: 1, fl: 1 / 3 };
    return { T: x => -(1 - x), M: x => -(1 - x) * (1 - x) / 2, v: x => -x * x * (6 - 4 * x + x * x) / 24, ap: 'enc', Mmax: 1 / 2, fl: 1 / 8 };   // console, charge uniforme
  }
  I.figure('rdm-diagrammes', {
    titre: 'Effort tranchant, moment fléchissant et déformée des cas de référence',
    vue: [560, 360], vueEtroite: [360, 480],
    reglages: [
      { id: 'ty', type: 'choix', lib: 'Cas de charge', options: [['unif', 'deux appuis, charge uniforme'], ['force', 'deux appuis, force F'], ['console', 'console, force en bout'], ['cunif', 'console, charge uniforme']], val: 'unif' },
      { id: 'x', lib: 'Abscisse de la coupure x/L', min: 0, max: 1, pas: 0.01, val: 0.3, fmt: v => nb(v, 2) },
      { id: 'a', lib: 'Position de la force a/L (deux appuis)', min: 0.1, max: 0.9, pas: 0.01, val: 0.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, c = cas(P.ty, P.a);
      if(f.reglage && f.reglage.a) f.reglage.a.el.style.display = P.ty === 'force' ? '' : 'none';
      const x0 = N ? 40 : 50, l = f.W - x0 - 30, X = x => x0 + l * x;
      // poutre et chargement
      const yb = N ? 92 : 80;
      el('line', { x1: X(0), y1: yb, x2: X(1), y2: yb, class: 'sk-ink', 'stroke-width': 4 });
      if(c.ap === 'deux'){ [0, 1].forEach(x => el('polygon', { points: I.pts([[X(x), yb + 3], [X(x) - 9, yb + 17], [X(x) + 9, yb + 17]]), class: 'fl-paper sk-ink' })); }
      else { el('line', { x1: X(0), y1: yb - 16, x2: X(0), y2: yb + 16, class: 'sk-ink', 'stroke-width': 3 }); for(let k = 0; k < 4; k++) el('line', { x1: X(0), y1: yb - 14 + 9 * k, x2: X(0) - 8, y2: yb - 8 + 9 * k, class: 'sk-ink', 'stroke-width': 1 }); }
      if(P.ty === 'unif' || P.ty === 'cunif'){ for(let k = 0; k <= 10; k++) fl(f, X(k / 10), yb - 26, X(k / 10), yb - 3, 'accent', 1.4, 6); el('line', { x1: X(0), y1: yb - 26, x2: X(1), y2: yb - 26, class: 'sk-accent', 'stroke-width': 1.4 }); texte(f.svg, X(0.5), yb - 32, 'p', { class: 'lab-b lab-accent lab-it', 'text-anchor': 'middle' }); }
      else { const xa = P.ty === 'force' ? P.a : 1; fl(f, X(xa), yb - 40, X(xa), yb - 3, 'accent', 2.4, 9); texte(f.svg, X(xa) + 6, yb - 30, 'F', { class: 'lab-b lab-accent' }); }
      // diagrammes : T, M, déformée
      const h = N ? 92 : 64, gT = yb + 50, gM = gT + h + 30, gV = gM + h + 30;
      const tr = (y0, fn, mx, cls, lib) => { el('line', { x1: X(0), y1: y0, x2: X(1), y2: y0, class: 'sk-axis' }); const q = []; for(let i = 0; i <= 200; i++){ const x = i / 200; q.push([X(x), y0 - fn(x) / mx * h / 2]); } courbe(f, q, cls, 2.4); texte(f.svg, x0 - 6, y0 + 4, lib, { class: 'lab-b', 'text-anchor': 'end' }); };
      const mT = Math.max(...Array.from({ length: 201 }, (_, i) => Math.abs(c.T(i / 200)))), mM = Math.max(...Array.from({ length: 201 }, (_, i) => Math.abs(c.M(i / 200)))), mV = Math.max(...Array.from({ length: 201 }, (_, i) => Math.abs(c.v(i / 200))));
      tr(gT, c.T, mT, 'sk-chap', 'Ty'); tr(gM, c.M, mM, 'sk-accent2', 'Mfz'); tr(gV, c.v, mV, 'sk-green', 'v');
      // maximum du moment
      let xm = 0, vm = 0; for(let i = 0; i <= 400; i++){ const x = i / 400; if(Math.abs(c.M(x)) > Math.abs(vm)){ vm = c.M(x); xm = x; } }
      el('circle', { cx: X(xm), cy: gM - vm / mM * h / 2, r: 4.5, class: 'fl-accent2' });
      // coupure en x : torseur de cohésion lu sur les diagrammes
      el('line', { x1: X(P.x), y1: yb - 8, x2: X(P.x), y2: gV + h / 2, class: 'sk-ink', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      [[gT, c.T(P.x), mT, 'chap'], [gM, c.M(P.x), mM, 'accent2'], [gV, c.v(P.x), mV, 'green']].forEach(([y0, v, m, cl]) => el('circle', { cx: X(P.x), cy: y0 - v / m * h / 2, r: 4, class: 'fl-' + cl }));
      const Mtxt = P.ty === 'unif' ? 'pL²/8' : P.ty === 'force' ? 'F a (L − a)/L = ' + nb(P.a * (1 - P.a), 3) + ' FL' : P.ty === 'console' ? 'FL (encastrement)' : 'pL²/2 (encastrement)';
      const ftxt = P.ty === 'unif' ? '5pL⁴/(384EI)' : P.ty === 'force' ? nb(mV, 4) + ' FL³/(EI)' + (Math.abs(P.a - 0.5) < 0.005 ? ' = FL³/(48EI)' : '') : P.ty === 'console' ? 'FL³/(3EI)' : 'pL⁴/(8EI)';
      texte(f.svg, 12, 22, '|Mfz|max = ' + Mtxt + ' ; flèche ' + ftxt, { class: 'lab-b' });
      const uT = P.ty === 'unif' || P.ty === 'cunif' ? ['pL', 'pL²'] : ['F', 'FL'];
      texte(f.svg, 12, 40, 'coupure en x = ' + nb(P.x, 2) + ' L : Ty = ' + moins(nb(c.T(P.x), 3)) + ' ' + uT[0] + ', Mfz = ' + moins(nb(c.M(P.x), 3)) + ' ' + uT[1] + (N ? '' : ' (Ty = −dMfz/dx)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — contrainte de flexion dans trois sections de même aire */
  I.figure('rdm-flexion', {
    titre: 'Flexion : σ = −Mfz y / IGz, et une section en I bien plus efficace qu\'un rectangle de même aire',
    vue: [560, 300], vueEtroite: [360, 440],
    reglages: [
      { id: 'sec', type: 'choix', lib: 'Section (aire 2 400 mm²)', options: [['rect', 'rectangle 40 × 60'], ['rect2', 'rectangle 60 × 40'], ['ipn', 'profil en I'], ['tube', 'tube']], val: 'rect' },
      { id: 'M', lib: 'Moment fléchissant Mfz', min: -6, max: 6, pas: 0.1, val: 2, fmt: v => moins(nb(v, 1)) + ' kN·m' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit;
      // géométries (mm) : rectangle 40 × 60, 60 × 40 ; I : semelles 100 × 8, âme 6 × 133 (≈ 2 400 mm²) ; tube Ø 100 × e ≈ 8,2
      let Iz, v, dessin;
      if(P.sec === 'rect' || P.sec === 'rect2'){ const b = P.sec === 'rect' ? 40 : 60, h = P.sec === 'rect' ? 60 : 40; Iz = b * h ** 3 / 12; v = h / 2; dessin = (cx, cy, k) => el('rect', { x: cx - b / 2 * k, y: cy - h / 2 * k, width: b * k, height: h * k, class: 'fl-chap', opacity: 0.6 }); }
      else if(P.sec === 'ipn'){ const B = 100, tf = 8, tw = 6, hw = 133.3, H = hw + 2 * tf; Iz = B * H ** 3 / 12 - (B - tw) * hw ** 3 / 12; v = H / 2; dessin = (cx, cy, k) => { el('rect', { x: cx - B / 2 * k, y: cy - H / 2 * k, width: B * k, height: tf * k, class: 'fl-chap', opacity: 0.6 }); el('rect', { x: cx - B / 2 * k, y: cy + (H / 2 - tf) * k, width: B * k, height: tf * k, class: 'fl-chap', opacity: 0.6 }); el('rect', { x: cx - tw / 2 * k, y: cy - hw / 2 * k, width: tw * k, height: hw * k, class: 'fl-chap', opacity: 0.6 }); }; }
      else { const D = 100, e = 8.2, d = D - 2 * e; Iz = Math.PI * (D ** 4 - d ** 4) / 64; v = D / 2; dessin = (cx, cy, k) => { el('circle', { cx, cy, r: D / 2 * k, class: 'fl-chap', opacity: 0.6 }); el('circle', { cx, cy, r: d / 2 * k, class: 'fl-paper' }); }; }
      const M = P.M * 1e6, smax = Math.abs(M) * v / Iz, k = N ? 1.3 : 1.25, cx = N ? 110 : 120, cy = N ? 220 : 165;
      dessin(cx, cy, k);
      el('line', { x1: cx - 80, y1: cy, x2: cx + 80, y2: cy, class: 'sk-dash', 'stroke-width': 1 }); texte(f.svg, cx - 82, cy + 4, 'z', { class: 'lab-it', 'text-anchor': 'end' });
      fl(f, cx, cy + 95, cx, cy - 100, 'ink', 1.2, 7); texte(f.svg, cx + 6, cy - 96, 'y', { class: 'lab-it' });
      // profil de σ(y) à droite
      const px = N ? 230 : 300, sc = 120 / 250;     // 250 MPa ↔ 120 px (même échelle pour toutes les sections)
      el('line', { x1: px, y1: cy - 90, x2: px, y2: cy + 90, class: 'sk-axis' });
      const s = y => -M * y / Iz, q2 = [];
      for(let i = 0; i <= 40; i++){ const y = v - 2 * v * i / 40; q2.push([px + Math.max(-130, Math.min(130, s(y) * sc)), cy - y * k]); }
      courbe(f, q2, 'sk-accent2', 2.6);
      el('polygon', { points: I.pts([[px, cy - v * k]].concat(q2).concat([[px, cy + v * k]])), class: 'fl-accent2-soft' });
      texte(f.svg, px + 6, cy - v * k - 8, (s(v) < 0 ? 'compression ' : 'traction ') + nb(Math.abs(s(v)), 0) + ' MPa', { class: 'lab-accent2' });
      texte(f.svg, px + 6, cy + v * k + 18, (s(-v) < 0 ? 'compression ' : 'traction ') + nb(Math.abs(s(-v)), 0) + ' MPa', { class: 'lab-accent2' });
      texte(f.svg, px + 6, cy - 4, 'fibre neutre : σ = 0', { class: 'lab-muted' });
      texte(f.svg, 12, 22, 'IGz = ' + sci(Iz, 2) + ' mm⁴ ; |σ|max = |Mfz| v/IGz = ' + nb(smax, 0) + ' MPa', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.sec === 'ipn' ? 'la matière est loin de la fibre neutre : même aire, IGz bien plus grand' : P.sec === 'rect2' ? 'même rectangle posé à plat : IGz divisé par (60/40)² = 2,25' : 'Mfz > 0 comprime le côté y > 0 (convention du cours)', { class: 'lab-muted' });
      return {};
    }
  });
})();
