/* ===== Magnétostatique, 2ᵉ année (magnetostat, préfixe mgs) =====
   dépend : champ-b
   Schémas interactifs du cours (§4 contour d'Ampère autour d'un fil, en 3D ; §6 contour rectangulaire et
   solénoïde) et simulateur « Champs magnétostatiques en 3D » (module partagé champ-b.js) avec un cas de
   plus, « Théorème d'Ampère » : fils déplaçables, contour réglable, circulation calculée et comparée à
   μ₀ I_enlacé. Socle : chapitres/interactif/commun.js. docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, MU0 = I.MU0;
  const nbS = (x, d) => nb(x, d).replace(/^(?=\d)/, '+');

  /* ================= Schémas du cours ================= */

  /* §4 — contour d'Ampère circulaire autour d'un fil rectiligne : circulation μ₀I, ou nulle si le fil est dehors */
  I.figure('mgs-ampere', {
    titre: 'Contour d\'Ampère circulaire et fil rectiligne parcouru par un courant',
    vue: [560, 340], vueEtroite: [360, 340],
    troisD: { az: -30, el: 24, f: 100, fEtroit: 66 },
    reglages: [
      { id: 'r', lib: 'Rayon r du contour', min: 0.4, max: 1.4, pas: 0.05, val: 1, fmt: v => nb(v, 2) + ' (unités)' },
      { id: 'd', lib: 'Décalage du fil par rapport au centre', min: 0, max: 2, pas: 0.05, val: 0, fmt: v => nb(v, 2) + ' (unités)' }
    ],
    dessiner(f){
      const { P } = f, prims = [], w = [P.d, 0], H = 1.5, r = P.r;
      // fil vertical (axe y du monde), courant vers le haut
      prims.push({ k: 'seg', a: [w[0], -H, w[1]], b: [w[0], H, w[1]], c: 'amber', l: 3 });
      prims.push({ k: 'seg', a: [w[0], 0.6, w[1]], b: [w[0], 1.05, w[1]], c: 'amber', l: 3, fleche: true, tete: 10, dz: 0.1 });
      prims.push({ k: 'txt', p: [w[0] + 0.1, 1.15, w[1]], t: 'I', c: 'amber', it: true, gras: true });
      // contour horizontal (plan y = 0), orienté (sens direct vu d'en haut)
      const pts = []; for(let a = 0; a <= TAU + 1e-9; a += TAU / 72) pts.push([r * Math.cos(a), 0, -r * Math.sin(a)]);
      prims.push({ k: 'ligne', pts, c: 'ink', l: 1.6, tiret: '5 3', pas: 3 });
      prims.push({ k: 'seg', a: [r, 0, 0], b: [r, 0, -0.35], c: 'ink', l: 1.6, fleche: true, tete: 8 });
      prims.push({ k: 'txt', p: [r * 0.7, 0, -r * 0.85], t: 'C', c: 'ink', it: true });
      // B le long du contour : orthoradial autour du fil, ∝ 1/distance ; circulation calculée
      let circ = 0;
      const N = 720;
      for(let i = 0; i < N; i++){
        const a = TAU * (i + 0.5) / N, x = r * Math.cos(a), z = -r * Math.sin(a), dx = x - w[0], dz = z - w[1], q2 = dx * dx + dz * dz;
        const bx = dz / q2, bz = -dx / q2;                       // B ∝ e_y ∧ (dx, 0, dz) / ρ² (unités μ₀I/2π)
        const tx = -Math.sin(a), tz = -Math.cos(a);             // tangente (sens du contour)
        circ += (bx * tx + bz * tz) * r * TAU / N;
      }
      circ /= TAU;                                               // en unités de μ₀ I
      for(let i = 0; i < 16; i++){
        const a = TAU * i / 16, x = r * Math.cos(a), z = -r * Math.sin(a), dx = x - w[0], dz = z - w[1], q = Math.hypot(dx, dz);
        const L = Math.min(0.55, 0.22 / q), bx = dz / q, bz = -dx / q;
        prims.push({ k: 'seg', a: [x, 0, z], b: [x + bx * L, 0, z + bz * L], c: 'chap', l: 1.8, fleche: true, tete: 7 });
      }
      prims.push({ k: 'txt', p: [r + 0.15, 0.12, 0], t: 'B', c: 'chap', gras: true });
      f.scene(prims);
      const dedans = P.d < r;
      I.texte(f.svg, 12, 22, 'circulation calculée : ∮ B·dl = ' + nb(Math.abs(circ) < 5e-4 ? 0 : circ, 3) + ' × μ₀I', { class: 'lab-b' });
      I.texte(f.svg, 12, 42, dedans ? 'fil enlacé : μ₀I, quel que soit le rayon' : 'fil non enlacé : circulation nulle', { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — solénoïde infini et contour rectangulaire ABCD : μ₀nℓI s'il est à cheval sur le bobinage, sinon 0 */
  I.figure('mgs-solenoide', {
    titre: 'Coupe d\'un solénoïde infini et contour rectangulaire d\'Ampère',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'y', lib: 'Position du bas du contour', min: -1.6, max: 1.2, pas: 0.05, val: -0.6, fmt: v => nb(v, 2) + ' R' },
      { id: 'h', lib: 'Hauteur du contour', min: 0.3, max: 2.2, pas: 0.05, val: 1.4, fmt: v => nb(v, 2) + ' R' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit;
      const x0 = N ? 20 : 40, x1 = f.W - (N ? 20 : 40), yc = N ? 180 : 160, R = N ? 70 : 80;   // rayon du solénoïde (unités du dessin)
      const Y = u => yc - u * R;                                  // u en rayons
      // rangées de spires : en haut le courant sort (⊙), en bas il entre (⊗)
      const n = N ? 13 : 20;
      for(let k = 0; k < n; k++){
        const x = x0 + (x1 - x0) * (k + 0.5) / n;
        [[1, true], [-1, false]].forEach(([u, sort]) => {
          el('circle', { cx: x, cy: Y(u), r: 6.5, class: 'sk-amber', 'stroke-width': 1.5, fill: 'none' });
          if(sort) el('circle', { cx: x, cy: Y(u), r: 1.8, class: 'fl-amber' });
          else { el('line', { x1: x - 3.6, y1: Y(u) - 3.6, x2: x + 3.6, y2: Y(u) + 3.6, class: 'sk-amber', 'stroke-width': 1.4 }); el('line', { x1: x - 3.6, y1: Y(u) + 3.6, x2: x + 3.6, y2: Y(u) - 3.6, class: 'sk-amber', 'stroke-width': 1.4 }); }
        });
      }
      // champ uniforme à l'intérieur, nul dehors
      for(let k = 0; k < 5; k++){ const y = Y(-0.6 + 0.3 * k), xa = x0 + 30, xb = x1 - 30; el('line', { x1: xa, y1: y, x2: xb, y2: y, class: 'sk-chap', 'stroke-width': 1.2, opacity: 0.55 }); el('polygon', { points: I.pts([[xb, y], [xb - 8, y - 3.5], [xb - 8, y + 3.5]]), class: 'fl-chap', opacity: 0.55 }); }
      texte(f.svg, x1 - 24, Y(0.25), 'B', { class: 'lab-chap lab-b' });
      // contour ABCD (côtés AB et CD parallèles à l'axe, longueur ℓ)
      const ya = P.y, yb = Math.min(1.9, P.y + P.h), xa = x0 + (x1 - x0) * 0.32, xb = x0 + (x1 - x0) * 0.68;
      el('polygon', { points: I.pts([[xa, Y(ya)], [xb, Y(ya)], [xb, Y(yb)], [xa, Y(yb)]]), class: 'sk-green', fill: 'none', 'stroke-width': 2 });
      el('polygon', { points: I.pts([[(xa + xb) / 2 + 6, Y(ya)], [(xa + xb) / 2 - 4, Y(ya) - 4], [(xa + xb) / 2 - 4, Y(ya) + 4]]), class: 'fl-green' });
      [['A', xa, ya, 'end', 16], ['B', xb, ya, 'start', 16], ['C', xb, yb, 'start', -6], ['D', xa, yb, 'end', -6]].forEach(([t, x, u, an, dy]) => texte(f.svg, x + (an === 'end' ? -5 : 5), Y(u) + dy, t, { class: 'lab-it lab-green', 'text-anchor': an }));
      texte(f.svg, (xa + xb) / 2, Y(ya) + 18, 'ℓ', { class: 'lab-it', 'text-anchor': 'middle' });
      // spires enlacées : celles de la rangée du haut (u = 1) si le contour la traverse, ou du bas (u = −1)
      const coupeHaut = ya < 1 && yb > 1, coupeBas = ya < -1 && yb > -1;
      const enl = (coupeHaut ? 1 : 0) - (coupeBas ? 1 : 0);
      const dedansAB = Math.abs(ya) < 1, dedansCD = Math.abs(yb) < 1;
      const res = enl === 0 ? 'aucune spire enlacée : ∮ B·dl = 0' : (coupeHaut ? 'nappe du haut enlacée : ∮ B·dl = μ₀nℓI' : 'nappe du bas enlacée : ∮ B·dl = −μ₀nℓI');
      texte(f.svg, x0, 22, res, { class: 'lab-b' });
      texte(f.svg, x0, 40, N ? 'AB ' + (dedansAB ? 'dedans' : 'dehors') + ', CD ' + (dedansCD ? 'dedans' : 'dehors') + ' ; BC, DA ⟂ B'
        : 'AB ' + (dedansAB ? 'dans le solénoïde (B·ℓ)' : 'dehors (B = 0)') + ' ; CD ' + (dedansCD ? 'dans le solénoïde (B·ℓ)' : 'dehors (B = 0)') + ' ; BC, DA ⟂ B', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    if(!I.champB) return;
    const $ = id => document.getElementById('mgs-' + id);
    let fils = [[-2, 1.2], [2.5, -1], [5.5, 2.5]], centre = [0, 0], prise = null, vueA = null;
    const ampere = {
      ctrl: ['ia', 'ib', 'ic', 'rc', 'forme'],
      dessiner(T){
        const { ctx, W, H, C } = T;
        const P = { ia: +$('ia').value, ib: +$('ib').value, ic: +$('ic').value, rc: +$('rc').value, forme: $('forme').checked };
        ['ia', 'ib', 'ic'].forEach(k => { $(k + '-val').textContent = nbS(P[k], 1) + ' A'; });
        $('rc-val').textContent = nb(P.rc, 1) + ' cm'; $('forme-val').textContent = P.forme ? 'oui' : 'non';
        const Xm = 8, ech = W / (2 * Xm), Ym = H / 2 / ech, X = x => W / 2 + x * ech, Y = y => H / 2 - y * ech;
        vueA = { ech, W, H, X, Y };
        const tous = fils.map((p, i) => ({ x: p[0], y: p[1], I: [P.ia, P.ib, P.ic][i] })), fs = tous.filter(w => w.I !== 0);
        // potentiel vecteur A_z (lignes de champ = lignes A_z constant) ; B = μ₀I/(2πρ) orthoradial (I > 0 : sortant)
        const Az = (x, y) => { let s = 0; fs.forEach(w => { s -= w.I * Math.log(Math.max(0.05, Math.hypot(x - w.x, y - w.y))); }); return s; };
        const B = (x, y) => { let bx = 0, by = 0; fs.forEach(w => { const dx = (x - w.x) * 0.01, dy = (y - w.y) * 0.01, q2 = dx * dx + dy * dy; if(q2 < 1e-10) return; const k = MU0 * w.I / (TAU * q2); bx -= k * dy; by += k * dx; }); return [bx, by]; };
        const ni = Math.min(140, Math.round(W / 4)), nj = Math.round(ni * H / W), g = [];
        let amax = 0;
        for(let j = 0; j < nj; j++){ const l = []; for(let i = 0; i < ni; i++){ const v = Az(-Xm + 2 * Xm * i / (ni - 1), Ym - 2 * Ym * j / (nj - 1)); l.push(v); amax = Math.max(amax, Math.abs(v)); } g.push(l); }
        if(fs.length){
          const pas = Math.max(...fs.map(w => Math.abs(w.I))) / 6, niv = [];
          for(let v = -40; v <= 40; v++) niv.push(v * pas + 0.013 * pas);
          ctx.strokeStyle = T.chap; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.75;
          I.isolignes(ctx, g, niv, i => X(-Xm + 2 * Xm * i / (ni - 1)), j => Y(Ym - 2 * Ym * j / (nj - 1)));
          ctx.globalAlpha = 1;
        }
        // contour : cercle, ou courbe déformée r(θ) = R(1 + 0,25 sin 3θ) ; sens trigonométrique
        const rC = a => P.rc * (P.forme ? 1 + 0.25 * Math.sin(3 * a) : 1);
        const pt = a => [centre[0] + rC(a) * Math.cos(a), centre[1] + rC(a) * Math.sin(a)];
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath();
        for(let i = 0; i <= 240; i++){ const p = pt(TAU * i / 240); i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])); }
        ctx.stroke(); ctx.setLineDash([]);
        const pa = pt(0.3), pb = pt(0.36); I.fleche(ctx, X(pa[0]), Y(pa[1]), X(pb[0]), Y(pb[1]), C.ink, 2, 10);
        // circulation numérique (2 000 éléments) et vecteurs B le long du contour
        let circ = 0, Ienl = 0;
        const n = 2000;
        for(let i = 0; i < n; i++){ const a0 = TAU * i / n, a1 = TAU * (i + 1) / n, p0 = pt(a0), p1 = pt(a1), m = pt((a0 + a1) / 2), b = B(m[0], m[1]); circ += b[0] * (p1[0] - p0[0]) * 0.01 + b[1] * (p1[1] - p0[1]) * 0.01; }
        // fil enlacé : nombre de tours du contour autour du fil (angle balayé / 2π)
        fs.forEach(w => { let ang = 0; for(let i = 0; i < 360; i++){ const p0 = pt(TAU * i / 360), p1 = pt(TAU * (i + 1) / 360); let d = Math.atan2(p1[1] - w.y, p1[0] - w.x) - Math.atan2(p0[1] - w.y, p0[0] - w.x); if(d > Math.PI) d -= TAU; if(d < -Math.PI) d += TAU; ang += d; } w.tours = Math.round(ang / TAU); Ienl += w.I * w.tours; });
        const bm = Math.max(1e-12, ...Array.from({ length: 24 }, (_, i) => { const p = pt(TAU * i / 24), b = B(p[0], p[1]); return Math.hypot(b[0], b[1]); }));
        for(let i = 0; i < 24; i++){ const p = pt(TAU * (i + 0.5) / 24), b = B(p[0], p[1]), L = 34 * Math.hypot(b[0], b[1]) / bm; if(L < 3) continue; const u = [b[0] / Math.hypot(b[0], b[1]), b[1] / Math.hypot(b[0], b[1])]; I.fleche(ctx, X(p[0]), Y(p[1]), X(p[0]) + u[0] * L, Y(p[1]) - u[1] * L, C.accent, 1.6, 7); }
        // fils (I > 0 : sortant ⊙, I < 0 : entrant ⊗)
        tous.forEach(w => {
          ctx.fillStyle = C.paper; ctx.strokeStyle = w.I ? C.amber : C.muted; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(X(w.x), Y(w.y), 10, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.amber;
          if(w.I > 0){ ctx.beginPath(); ctx.arc(X(w.x), Y(w.y), 3, 0, TAU); ctx.fill(); }
          else if(w.I < 0){ ctx.beginPath(); ctx.moveTo(X(w.x) - 5, Y(w.y) - 5); ctx.lineTo(X(w.x) + 5, Y(w.y) + 5); ctx.moveTo(X(w.x) - 5, Y(w.y) + 5); ctx.lineTo(X(w.x) + 5, Y(w.y) - 5); ctx.stroke(); }
          if(w.tours){ ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(w.x), Y(w.y), 14, 0, TAU); ctx.stroke(); }
        });
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'bottom';
        const etroit = W < 560;
        ctx.textAlign = etroit ? 'left' : 'right'; ctx.fillText('glisse les fils, ou le contour ; fil cerné : enlacé', etroit ? 10 : W - 10, etroit ? H - 24 : H - 8);
        ctx.textAlign = 'left'; ctx.fillText('⊙ courant sortant · ⊗ entrant · rouge : B sur le contour', 10, H - 8);
        const theo = MU0 * Ienl;
        $('badge').textContent = 'Circulation = μ₀ × courant enlacé : les fils extérieurs ne comptent pas';
        T.info([['Courant enlacé (algébrique)', nbS(Ienl, 1) + ' A'], ['μ₀ I_enlacé', I.sci(theo, 3) + ' T·m'], ['Circulation calculée ∮ B·dl', I.sci(Math.abs(circ) < 1e-12 ? 0 : circ, 3) + ' T·m'],
          ['Fils non enlacés', String(fs.filter(w => !w.tours).length)], ['Contour', P.forme ? 'déformé (même résultat)' : 'cercle de rayon ' + nb(P.rc, 1) + ' cm']]);
      }
    };
    const d = I.champB.creer('mgs', ['filepais', 'coax', 'spire', 'helmholtz', 'solenoide', 'tore', 'ampere'], { ampere });
    window.drawMgsB = d;
    // gestes du mode Ampère : glisser un fil, ou le contour (ailleurs)
    const canvas = $('canvas');
    const pos = ev => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    canvas.addEventListener('pointerdown', ev => {
      if(d.mode() !== 'ampere' || !vueA) return;
      const m = pos(ev); prise = 'contour';
      fils.forEach((p, i) => { if(Math.hypot(vueA.X(p[0]) - m[0], vueA.Y(p[1]) - m[1]) < 18) prise = i; });
      prise = prise === 'contour' ? { contour: true, x: m[0], y: m[1], c: centre.slice() } : prise;
      try { canvas.setPointerCapture(ev.pointerId); } catch(e){}
    });
    canvas.addEventListener('pointermove', ev => {
      if(d.mode() !== 'ampere' || prise === null || !vueA) return;
      const m = pos(ev);
      if(prise.contour) centre = [prise.c[0] + (m[0] - prise.x) / vueA.ech, prise.c[1] - (m[1] - prise.y) / vueA.ech];
      else fils[prise] = [Math.max(-7.6, Math.min(7.6, (m[0] - vueA.W / 2) / vueA.ech)), Math.max(-vueA.H / 2 / vueA.ech + 0.4, Math.min(vueA.H / 2 / vueA.ech - 0.4, -(m[1] - vueA.H / 2) / vueA.ech))];
      d.redessiner();
    });
    ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { prise = null; }));
    ['ia', 'ib', 'ic', 'rc'].forEach(k => { const el = $(k); if(el) el.addEventListener('input', () => { if(d.mode() === 'ampere') d.redessiner(); }); });
    const fo = $('forme'); if(fo) fo.addEventListener('change', () => { if(d.mode() === 'ampere') d.redessiner(); });
  })();
})();
