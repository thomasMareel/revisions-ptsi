/* ===== Induction électromagnétique, 1ʳᵉ année (induction, préfixe ind) =====
   Schémas interactifs du cours (§3 loi de Lenz : aimant et anneau ; §9 spire tournante en 3D) et simulateur
   « Induction » : rails de Laplace (freinage, générateur, moteur), alternateur (3D), loi de Lenz (aimant
   qui va et vient devant un anneau), auto-induction (établissement du courant dans une bobine, puis
   décharge dans R par un inverseur), circuits couplés en régime sinusoïdal forcé (recharge sans fil,
   avec ou sans condensateurs d'accord, §6), transformateur parfait. Solutions exactes du cours.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180, MU0 = 4e-7 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const sgn = (x, d) => moins((x > 0 ? '+' : '') + nb(x, d));
  // flux du champ d'un dipôle magnétique (moment M, sur l'axe, à la distance z) à travers un anneau de rayon a
  const phiDip = (M, a, z) => MU0 * M * a * a / (2 * Math.pow(a * a + z * z, 1.5));
  const dphiDip = (M, a, z) => -3 * MU0 * M * a * a * z / (2 * Math.pow(a * a + z * z, 2.5));

  /* ================= Schémas du cours ================= */

  /* §3 — loi de Lenz : aimant (pôle nord vers l'anneau) qu'on approche ou qu'on éloigne */
  I.figure('ind-lenz', {
    titre: 'Loi de Lenz : courant induit dans un anneau quand on approche ou qu\'on éloigne un aimant',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [
      { id: 'mv', lib: 'Mouvement de l\'aimant', type: 'choix', options: [['-1', 'on l\'approche'], ['0', 'immobile'], ['1', 'on l\'éloigne']], val: '-1' },
      { id: 'p', lib: 'Pôle tourné vers l\'anneau', type: 'choix', options: [['1', 'nord'], ['-1', 'sud']], val: '1' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, mv = +P.mv, pole = +P.p;
      const yc = N ? 170 : 150, xr = N ? 90 : 150, ra = N ? 52 : 62, xa = N ? 220 : 340, la = N ? 110 : 150, ha = 34;
      // anneau vu de côté (ellipse) et son axe
      el('line', { x1: 14, y1: yc, x2: f.W - 14, y2: yc, class: 'sk-dash' });
      el('ellipse', { cx: xr, cy: yc, rx: ra * 0.28, ry: ra, class: 'sk-amber', fill: 'none', 'stroke-width': 3 });
      texte(f.svg, xr, yc + ra + 22, 'anneau', { class: 'lab-muted', 'text-anchor': 'middle' });
      // aimant : la face tournée vers l'anneau porte le pôle choisi
      const xg = xa, xd = xa + la;
      el('rect', { x: xg, y: yc - ha / 2, width: la / 2, height: ha, class: pole > 0 ? 'fl-accent' : 'fl-accent2', opacity: 0.85 });
      el('rect', { x: xg + la / 2, y: yc - ha / 2, width: la / 2, height: ha, class: pole > 0 ? 'fl-accent2' : 'fl-accent', opacity: 0.85 });
      texte(f.svg, xg + la / 4, yc + 5, pole > 0 ? 'N' : 'S', { class: 'lab-b', 'text-anchor': 'middle', fill: 'var(--sheet)' });
      texte(f.svg, xg + 3 * la / 4, yc + 5, pole > 0 ? 'S' : 'N', { class: 'lab-b', 'text-anchor': 'middle', fill: 'var(--sheet)' });
      if(mv){
        const y = yc - ha / 2 - 14, x1 = (xg + xd) / 2 - mv * 28, x2 = (xg + xd) / 2 + mv * 28;
        el('line', { x1, y1: y, x2, y2: y, class: 'sk-ink', 'stroke-width': 2 });
        el('polygon', { points: I.pts([[x2, y], [x2 - mv * 9, y - 4.5], [x2 - mv * 9, y + 4.5]]), class: 'fl-ink' });
        texte(f.svg, (xg + xd) / 2, y - 8, mv < 0 ? 'approche' : 'éloignement', { class: 'lab-muted', 'text-anchor': 'middle' });
      }
      // champ de l'aimant à travers l'anneau : du nord vers l'extérieur ; ici, vers l'anneau si le nord lui fait face
      const bdir = -pole;                                                          // +1 : vers la droite
      const xb0 = xr + 26, xb1 = xr + 80;
      if(!N){
        const yb = yc - ra - 12, xt = bdir > 0 ? xb1 : xb0;                     // pointe de la flèche
        el('line', { x1: bdir > 0 ? xb0 : xb1, y1: yb, x2: xt, y2: yb, class: 'sk-green', 'stroke-width': 2 });
        el('polygon', { points: I.pts([[xt, yb], [xt - bdir * 9, yb - 4.5], [xt - bdir * 9, yb + 4.5]]), class: 'fl-green' });
        texte(f.svg, bdir > 0 ? xb1 + 8 : xb1 + 6, yb + 4, 'B de l\'aimant', { class: 'lab-green lab-b' });
      }
      // cause : variation du flux ; effet : champ induit opposé à la variation
      const dphi = -mv;                                                            // approche : |Φ| augmente
      const bind = dphi === 0 ? 0 : -dphi * bdir;                                  // sens du champ induit au centre (selon x)
      if(bind){
        const y = yc, a0 = xr - bind * 22, a1 = xr + bind * 46;
        el('line', { x1: a0, y1: y, x2: a1, y2: y, class: 'sk-accent', 'stroke-width': 2.6 });
        el('polygon', { points: I.pts([[a1, y], [a1 - bind * 10, y - 5], [a1 - bind * 10, y + 5]]), class: 'fl-accent' });
        texte(f.svg, a1 + bind * 6, y - 8, 'B induit', { class: 'lab-accent lab-b', 'text-anchor': bind > 0 ? 'start' : 'end' });
        // sens du courant sur le bord avant de l'anneau (règle de la main droite autour de +x : vers le bas devant si bind > 0)
        const yv = yc + (bind > 0 ? -1 : 1) * ra * 0.35, sens = bind > 0 ? 1 : -1;
        el('polygon', { points: I.pts([[xr + ra * 0.28, yv + sens * 10], [xr + ra * 0.28 - 5, yv - sens * 2], [xr + ra * 0.28 + 5, yv - sens * 2]]), class: 'fl-amber' });
        texte(f.svg, xr + ra * 0.28 + 10, yv + 4, 'i', { class: 'lab-amber lab-it lab-b' });
      }
      // face de l'anneau tournée vers l'aimant, et force
      const faceN = bind ? (bind > 0) : null;                                     // B induit vers l'aimant (droite) : face nord à droite
      const rep = bind ? ((faceN ? 1 : -1) === pole) : null;                       // deux faces de même nom : répulsion
      texte(f.svg, 12, 22, !mv ? 'aimant immobile : flux constant, aucun courant induit' : (N ? 'face ' + (faceN ? 'nord' : 'sud') + ' vers l\'aimant' : 'l\'anneau présente une face ' + (faceN ? 'nord' : 'sud') + ' à l\'aimant'), { class: 'lab-b' });
      if(mv) texte(f.svg, 12, 40, N ? (rep ? 'même nom en regard : répulsion' : 'noms contraires : attraction')
        : (rep ? 'deux faces de même nom : répulsion, le rapprochement est freiné' : 'faces de noms contraires : attraction, l\'anneau suit l\'aimant'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — spire en rotation dans un champ uniforme : Φ = NBS cos ωt, e = NBSω sin ωt */
  I.figure('ind-alternateur', {
    titre: 'Spire en rotation dans un champ uniforme : flux et force électromotrice induite',
    vue: [560, 340], vueEtroite: [360, 340],
    troisD: { az: -32, el: 18, f: 100, fEtroit: 66 },
    anim: { auto: true, vitesse: 1 },
    reglages: [{ id: 'v', lib: 'Vitesse de rotation (ralentie)', type: 'choix', options: [['0', 'arrêt'], ['1', 'lente'], ['2', 'rapide']], val: '1' }],
    dessiner(f){
      const { P } = f, w = [0, 0.35, 0.9][+P.v] * TAU, th = (f.t * w) % TAU, prims = [], a = 0.75, b = 0.6;
      // axe Δ vertical (y), B horizontal (x), normale n = (cos θ, 0, −sin θ)
      const n = [Math.cos(th), 0, -Math.sin(th)], u = [Math.sin(th), 0, Math.cos(th)];
      const pt = (su, y) => [su * b * u[0], y, su * b * u[2]];
      const coins = [pt(-1, -a), pt(1, -a), pt(1, a), pt(-1, a)];
      prims.push({ k: 'poly', pts: coins, c: 'amber', a: 0.1, opac: true }, { k: 'ligne', pts: coins.concat([coins[0]]), c: 'amber', l: 3 });
      prims.push({ k: 'seg', a: [0, -a - 0.4, 0], b: [0, a + 0.5, 0], c: 'muted', l: 1, tiret: true }, { k: 'txt', p: [0.06, a + 0.58, 0], t: 'Δ', c: 'muted', it: true });
      for(const y of [-a - 0.15, a + 0.15]) for(const z of [-0.55, 0.55]) prims.push({ k: 'seg', a: [-1.5, y, z], b: [1.5, y, z], c: 'green', l: 1.1, fleche: true, tete: 7, opac: true });
      prims.push({ k: 'txt', p: [1.58, a + 0.15, 0.55], t: 'B', c: 'green', gras: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: [n[0] * 0.85, 0, n[2] * 0.85], c: 'ink', l: 2.6, fleche: true, tete: 10, dz: 0.3 }, { k: 'txt', p: [n[0] * 0.98, 0.1, n[2] * 0.98], t: 'n', c: 'ink', gras: true });
      f.scene(prims);
      // mini graphe : Φ/Φ₀ = cos θ et e/e₀ = sin θ sur un tour, curseur à l'instant
      const N = f.etroit, gx = N ? 20 : f.W - 190, gy = N ? f.H - 70 : f.H - 92, gl = N ? f.W - 40 : 170, gh = N ? 50 : 70;
      f.el('rect', { x: gx, y: gy, width: gl, height: gh, class: 'sk-axis', fill: 'none' });
      f.el('line', { x1: gx, y1: gy + gh / 2, x2: gx + gl, y2: gy + gh / 2, class: 'sk-axis', opacity: 0.5 });
      const cb = (fn, cls) => { const p = []; for(let i = 0; i <= 90; i++){ const x = TAU * i / 90; p.push([gx + gl * i / 90, gy + gh / 2 - fn(x) * gh * 0.42]); } f.el('polyline', { points: I.pts(p), class: cls, 'stroke-width': 2 }); };
      cb(Math.cos, 'sk-green'); cb(Math.sin, 'sk-accent');
      const xc = gx + gl * th / TAU;
      f.el('line', { x1: xc, y1: gy, x2: xc, y2: gy + gh, class: 'sk-ink', 'stroke-dasharray': '3 3' });
      f.texte(f.svg, gx, gy - 6, 'Φ (vert) et e (rouge) sur un tour', { class: 'lab-muted' });
      I.texte(f.svg, 12, 22, 'θ = ' + nb(th / RAD, 0) + '° : Φ = ' + moins(nb(Math.cos(th), 2)) + ' Φ₀, e = ' + moins(nb(Math.sin(th), 2)) + ' e₀', { class: 'lab-b' });
      I.texte(f.svg, 12, 40, Math.abs(Math.sin(th)) < 0.1 ? 'flux extrême : f.é.m. presque nulle' : (Math.abs(Math.cos(th)) < 0.1 ? 'flux nul : f.é.m. maximale' : 'e = −dΦ/dt'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ind-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'rails', t = 0;
    const P = {};
    const v3 = I.vue3D({ az: -32, el: 18, f: 120, D: 8 });
    const CTRL = {
      rails: ['cas', 'B', 'l', 'm', 'R', 'v0', 'Fop', 'E', 'anim'],
      alt: ['N', 'B', 'S', 'tr', 'R', 'anim'],
      lenz: ['a', 'M', 'Rr', 'Tm', 'anim'],
      rl: ['E', 'R', 'L', 'anim'],
      couples: ['acc', 'Mu', 'R', 'fq', 'anim'],
      transfo: ['N1', 'N2', 'U1', 'R', 'anim']
    };
    const TOUS = ['cas', 'B', 'l', 'm', 'R', 'v0', 'Fop', 'E', 'N', 'S', 'tr', 'a', 'M', 'Rr', 'Tm', 'L', 'acc', 'Mu', 'fq', 'N1', 'N2', 'U1', 'anim'];
    const UNITE = { B: [2, ' T'], l: [0, ' cm'], m: [0, ' g'], R: [2, ' Ω'], v0: [2, ' m/s'], Fop: [2, ' N'], E: [2, ' V'], N: [0, ''], S: [0, ' cm²'], tr: [0, ' tr/min'],
      a: [1, ' cm'], M: [1, ' A·m²'], Rr: [1, ' mΩ'], Tm: [1, ' s'], L: [0, ' mH'], Mu: [1, ' µH'], fq: [0, ' kHz'], N1: [0, ''], N2: [0, ''], U1: [0, ' V'] };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(!e) return; P[k] = e.type === 'checkbox' ? e.checked : (e.tagName === 'SELECT' ? e.value : +e.value); });
      Object.keys(UNITE).forEach(k => { const e = $(k + '-val'); if(e) e.textContent = nb(P[k], UNITE[k][0]) + UNITE[k][1]; });
      $('anim-val').textContent = P.anim ? 'oui' : 'non';
      // le cas des rails choisit les réglages utiles
      if(mode === 'rails') ['v0', 'Fop', 'E'].forEach(k => { $(k + '-ctrl').style.display = ({ frein: 'v0', generateur: 'Fop', moteur: 'E' })[P.cas] === k ? '' : 'none'; });
      $('R-lab').textContent = mode === 'transfo' ? 'Charge R au secondaire' : mode === 'couples' ? 'Résistance R₂ du circuit 2 (charge comprise)' : 'Résistance R du circuit';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){
      ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 300;
      for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    function curseur(ctx, C, G, x){ ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(x), G.cadre.y); ctx.lineTo(G.X(x), G.cadre.y + G.cadre.h); ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => {
        const tw = ctx.measureText(lib).width;
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16;
      });
    }
    // graduations ±1 exactes : le cadre va de −1,1 à 1,1 (marge), seul 0 est gradué par I.graphe
    const fmt0 = y => Math.abs(y) < 1e-9 ? '0' : '';
    function graduer(ctx, C, G){
      const { x, l } = G.cadre; ctx.save(); ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      [1, -1].forEach(v => { const py = G.Y(v); ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + l, py); ctx.stroke(); ctx.fillText(moins(nb(v, 0)), x - 5, py); }); ctx.restore();
    }
    // bornes « rondes » d'un graphe symétrique
    const borne = v => { const a = Math.abs(v) || 1, p = Math.pow(10, Math.floor(Math.log10(a))); return [1, 1.5, 2, 3, 5, 10].map(k => k * p).find(k => k >= a * 1.05) || 10 * p; };
    const txt = (ctx, C, x, y, s, c, al, gras) => { ctx.font = (gras ? '600 ' : '') + '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const fmtT = v => nb(v, v < 10 ? 2 : 1) + ' s';
    // valeurs de départ propres à chaque cas (exemples du cours), posées au changement de cas
    const DEFAUTS = { rails: { B: 1, R: 0.5 }, alt: { B: 0.1, R: 20 }, lenz: {}, rl: { R: 10 }, couples: { R: 5 }, transfo: { R: 10 } };
    // grandeur en italique avec indice (__grandeur du site), alignée à gauche, au centre ou à droite
    const gr = (ctx, C, s, x, y, c, al, taille) => { ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; if(typeof __grandeur === 'function') __grandeur(ctx, s, x, y, taille || 15); else { ctx.font = 'italic 15px "Source Serif 4", serif'; ctx.fillText(s.replace(/_/g, ''), x, y); } ctx.textAlign = 'left'; };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      canvas.style.touchAction = mode === 'alt' ? 'none' : 'pan-y';
      const gx = compact ? 50 : 64, gl = W - gx - 16, hs = Math.round(H * 0.45), g = { x: gx, y: hs + 26, l: gl, h: H - hs - 60 };

      if(mode === 'rails'){
        // m dv/dt = i ℓ B + F_op, i = (E − Bℓv)/R (E = 0 hors moteur) : τ = mR/(Bℓ)²
        const B = P.B, l = P.l / 100, m = P.m / 1000, R = P.R, tau = m * R / (B * B * l * l);
        const cas = P.cas, vlim = cas === 'generateur' ? P.Fop * R / (B * B * l * l) : cas === 'moteur' ? P.E / (B * l) : 0;
        const v = s => cas === 'frein' ? P.v0 * Math.exp(-s / tau) : vlim * (1 - Math.exp(-s / tau));
        const x = s => cas === 'frein' ? P.v0 * tau * (1 - Math.exp(-s / tau)) : vlim * (s - tau * (1 - Math.exp(-s / tau)));
        const i = s => cas === 'moteur' ? (P.E - B * l * v(s)) / R : -B * l * v(s) / R;
        const tmax = 5 * tau, tc = Math.min(t, tmax);
        // vue de dessus : rails le long de x, B sortant, résistance (ou générateur) à gauche
        const Lr = Math.max(x(tmax) * 1.08, 0.3), x0 = 70, x1 = W - 20, d0 = compact ? 60 : 84, k = (x1 - x0 - d0 - 20) / Lr, ya = 46, yb = hs - 26;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, ya); ctx.lineTo(x1, ya); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.moveTo(x0, ya); ctx.lineTo(x0, yb); ctx.stroke();
        ctx.fillStyle = C.paper; ctx.fillRect(x0 - 9, (ya + yb) / 2 - 22, 18, 44); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x0 - 9, (ya + yb) / 2 - 22, 18, 44);
        txt(ctx, C, x0 - 16, (ya + yb) / 2, cas === 'moteur' ? 'E, R' : 'R', C.ink, 'right', true);
        ctx.strokeStyle = C.muted; ctx.fillStyle = C.muted; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
        for(let xx = x0 + 40; xx < x1; xx += 56) for(let yy = ya + 22; yy < yb - 8; yy += 44){ ctx.beginPath(); ctx.arc(xx, yy, 5, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(xx, yy, 1.4, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
        const xb = x0 + d0 + k * x(tc);
        ctx.strokeStyle = C.amber; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xb, ya - 8); ctx.lineTo(xb, yb + 8); ctx.stroke();
        const vv = v(tc), ii = i(tc), F = ii * l * B;
        if(Math.abs(vv) > 1e-6){ I.fleche(ctx, xb + 8, ya + 18, xb + 8 + 44 * Math.sign(vv), ya + 18, C.accent2, 2.2, 9); txt(ctx, C, xb + 12 + 44 * Math.sign(vv), ya + 18, 'v', C.accent2, 'left', true); }
        if(Math.abs(F) > 1e-9){ const sF = Math.sign(F), xf = xb + 8 * sF; I.fleche(ctx, xf, yb - 18, xf + 44 * sF, yb - 18, C.accent, 2.2, 9); txt(ctx, C, xf + 50 * sF, yb - 18, 'F', C.accent, F > 0 ? 'left' : 'right', true); }
        // générateur : force de traction de l'opérateur (vers les x croissants)
        if(cas === 'generateur'){ I.fleche(ctx, xb + 8, yb - 18, xb + 52, yb - 18, C.green, 2.2, 9); txt(ctx, C, xb + 52, yb - 34, 'traction', C.green, 'right'); }
        // sens du courant dans la tige : orientation trigonométrique (vers +y, c.-à-d. vers le haut de l'écran) si i > 0
        if(Math.abs(ii) > 1e-9){ const yi = (ya + yb) / 2, s = ii > 0 ? -1 : 1; ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(xb + 12, yi + s * 10); ctx.lineTo(xb + 6, yi - s * 4); ctx.lineTo(xb + 18, yi - s * 4); ctx.closePath(); ctx.fill(); txt(ctx, C, xb + 22, yi, 'i', C.amber, 'left', true); }
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(compact ? 'vue de dessus · B sortant (⊙) · sens + trigonométrique' : 'vue de dessus · B sortant (⊙) · circuit orienté dans le sens trigonométrique', 10, 8);
        // graphes : v(t) et i(t)
        const vm = borne(cas === 'frein' ? P.v0 : vlim), im = borne(Math.max(Math.abs(i(0)), Math.abs(i(tmax)), 1e-12));
        const G = I.graphe(T, g, { xmin: 0, xmax: tmax, ymin: -1.1, ymax: 1.1, nx: compact ? 4 : 5, ny: 2, fmtX: fmtT, fmtY: fmt0, titreY: 'v / ' + nb(vm, 2) + ' m/s et i / ' + nb(im, 2) + ' A', titreX: 't' });
        graduer(ctx, C, G);
        courbe(ctx, G, s => v(s) / vm, 0, tmax, C.accent2, 2.4); courbe(ctx, G, s => i(s) / im, 0, tmax, C.amber, 2.4);
        if(vlim) courbe(ctx, G, () => vlim / vm, 0, tmax, C.accent2, 1, true);
        curseur(ctx, C, G, tc);
        legende(ctx, C, gx + gl - (compact ? 140 : 160), g.y + 14, [['vitesse v', C.accent2], ['intensité i', C.amber]]);
        const ec0 = 0.5 * m * (cas === 'frein' ? P.v0 * P.v0 : vlim * vlim);
        // (badge en ligne flexible : ni exposant ni indice écrits avec ^ ou _, qui y deviendraient des blocs séparés)
        badge(cas === 'frein' ? 'Freinage exponentiel, de constante de temps τ : la force de Laplace s\'oppose au mouvement' : cas === 'generateur' ? 'Générateur : la tige tirée atteint la vitesse limite F R/(Bℓ)²' : 'Moteur : la tige accélère jusqu\'à la vitesse limite E/(Bℓ), où i s\'annule');
        info([['Constante de temps τ = mR/(Bℓ)²', fmtT(tau)], [cas === 'frein' ? 'Distance d\'arrêt v₀τ' : 'Vitesse limite', cas === 'frein' ? nb(P.v0 * tau, 3) + ' m' : nb(vlim, 3) + ' m/s'],
          ['Intensité i(0)', moins(nb(i(0), 3)) + ' A'], ['F.é.m. induite e = −Bℓv (maintenant)', moins(nb(-B * l * vv, 3)) + ' V'],
          cas === 'frein' ? ['Énergie dissipée par effet Joule ½mv₀²', nb(ec0 * 1000, 1) + ' mJ'] : cas === 'generateur' ? ['Puissance convertie en régime établi F·v_lim', nb(P.Fop * vlim, 3) + ' W'] : ['Puissance Joule au démarrage E²/R', nb(P.E * P.E / R, 3) + ' W']]);
        dessiner.etat = { mode, tau, vlim, i0: i(0) };
        if(t > tmax + 1.5) t = 0;                                                  // relance après une pause
      }

      if(mode === 'alt'){
        const N = P.N, B = P.B, S = P.S * 1e-4, w = P.tr * TAU / 60, R = P.R, e0 = N * B * S * w;
        const thv = (TAU * t / 4) % TAU;                                           // rotation affichée : un tour en 4 s
        v3.cx = W / 2; v3.cy = hs / 2 + 4; v3.f = Math.min(W / 4.4, hs / 2.5);
        const prims = [], a = 0.75, b = 0.6, n = [Math.cos(thv), 0, -Math.sin(thv)], u = [Math.sin(thv), 0, Math.cos(thv)];
        const pt = (su, y) => [su * b * u[0], y, su * b * u[2]];
        const coins = [pt(-1, -a), pt(1, -a), pt(1, a), pt(-1, a)];
        prims.push({ k: 'poly', pts: coins, c: 'amber', a: 0.12, opac: true }, { k: 'ligne', pts: coins.concat([coins[0]]), c: 'amber', l: 3 });
        prims.push({ k: 'seg', a: [0, -a - 0.35, 0], b: [0, a + 0.45, 0], c: 'muted', l: 1, tiret: true });
        for(const y of [-a - 0.15, a + 0.15]) for(const z of [-0.55, 0.55]) prims.push({ k: 'seg', a: [-1.6, y, z], b: [1.6, y, z], c: 'green', l: 1.1, fleche: true, tete: 7, opac: true });
        prims.push({ k: 'txt', p: [1.68, a + 0.15, 0.55], t: 'B', c: 'green', gras: true });
        prims.push({ k: 'seg', a: [0, 0, 0], b: [n[0] * 0.85, 0, n[2] * 0.85], c: 'ink', l: 2.6, fleche: true, tete: 10, dz: 0.3 }, { k: 'txt', p: [n[0], 0.1, n[2]], t: 'n', c: 'ink', gras: true });
        I.scene3D(v3, prims, T);
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('glisser pour tourner la vue', W - 10, 8);
        // graphes sur deux périodes réelles : e(t), i(t) et couple Γ(t) (normés)
        const Tp = TAU / w, tmax = 2 * Tp, tc = (thv / TAU) * Tp;
        const G = I.graphe(T, g, { xmin: 0, xmax: tmax, ymin: -1.15, ymax: 1.15, nx: 4, ny: 2, fmtX: v => nb(v * 1000, 1) + ' ms', fmtY: fmt0, titreY: 'Φ/Φ₀, e/e₀ et Γ/Γ₀ (Γ₀ = (NBS)²ω/R)', titreX: 't' });
        graduer(ctx, C, G);
        courbe(ctx, G, s => Math.cos(w * s), 0, tmax, C.green, 2); courbe(ctx, G, s => Math.sin(w * s), 0, tmax, C.accent, 2.4); courbe(ctx, G, s => -(Math.sin(w * s) ** 2), 0, tmax, C.amber, 2);
        courbe(ctx, G, () => -0.5, 0, tmax, C.amber, 1, true);
        curseur(ctx, C, G, tc);
        legende(ctx, C, gx + 8, g.y + 14, [['flux Φ', C.green], ['f.é.m. e', C.accent], ['couple Γ (moyenne en tirets)', C.amber]]);
        badge('Alternateur : e = NBSω sin ωt, couple toujours résistant');
        info([['Amplitude e₀ = NBSω', nb(e0, 2) + ' V'], ['Valeur efficace e₀/√2', nb(e0 / Math.SQRT2, 2) + ' V'], ['Fréquence', nb(w / TAU, 1) + ' Hz'],
          ['Puissance électrique moyenne e₀²/(2R)', nb(e0 * e0 / (2 * R), 3) + ' W'], ['Couple moyen à fournir', I.sci(e0 * e0 / (2 * R * w), 2) + ' N·m']]);
        dessiner.etat = { mode, e0 };
      }

      if(mode === 'lenz'){
        // aimant sur l'axe, nord vers l'anneau : z(t) = z₀ + A sin(2πt/Tₘ) (déjà en mouvement à t = 0 ; pics de flux à 3Tₘ/4,
        // loin de la légende) ; anneau orienté pour Φ > 0
        const a = P.a / 100, M = P.M, R = P.Rr / 1000, Tm = P.Tm, z0 = 3 * a, A = 1.8 * a;
        const z = s => z0 + A * Math.sin(TAU * s / Tm), zp = s => A * TAU / Tm * Math.cos(TAU * s / Tm);
        const phi = s => phiDip(M, a, z(s)), e = s => -dphiDip(M, a, z(s)) * zp(s), ii = s => e(s) / R;
        const F = s => -ii(s) * dphiDip(M, a, z(s));                                // force sur l'anneau selon +z (vers l'aimant)
        const tc = t % (2 * Tm);
        // vue de côté : axe horizontal, anneau à gauche, aimant à droite
        const xr = compact ? 70 : 110, k = (W - xr - 40) / (z0 + A + 2.2 * a), yc = hs / 2 + 10, ra = Math.min(a * k, hs * 0.36);
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, yc); ctx.lineTo(W - 10, yc); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(xr, yc, ra * 0.28, ra, 0, 0, TAU); ctx.stroke();
        const xm = xr + z(tc) * k, lm = 1.6 * a * k, hm = Math.max(18, ra * 0.5);
        ctx.fillStyle = C.accent; ctx.fillRect(xm, yc - hm / 2, lm / 2, hm); ctx.fillStyle = C.accent2; ctx.fillRect(xm + lm / 2, yc - hm / 2, lm / 2, hm);
        txt(ctx, C, xm + lm / 4, yc, 'N', C.paper, 'center', true); txt(ctx, C, xm + 3 * lm / 4, yc, 'S', C.paper, 'center', true);
        const iv = ii(tc), Fv = F(tc);
        // courant : flèche sur le bord avant de l'anneau ; i > 0 dans le sens de l'orientation (n = −eₓ à l'écran : vers l'anneau)
        // bord avant (moitié droite de l'ellipse) : i > 0 (sens de n = −eₓ, main droite) y monte
        if(Math.abs(iv) > 1e-9){ const s = iv > 0 ? -1 : 1, yv = yc + s * ra * 0.3; ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(xr + ra * 0.28, yv + s * 11); ctx.lineTo(xr + ra * 0.28 - 6, yv - s * 2); ctx.lineTo(xr + ra * 0.28 + 6, yv - s * 2); ctx.closePath(); ctx.fill(); txt(ctx, C, xr + ra * 0.28 + 10, yv, 'i', C.amber, 'left', true); }
        if(Math.abs(Fv) > 1e-12){ const s = Fv > 0 ? 1 : -1; I.fleche(ctx, xr, yc + ra + 16, xr + s * 46, yc + ra + 16, C.accent, 2.2, 9); txt(ctx, C, s > 0 ? xr + 52 : xr + 10, yc + ra + 16, s > 0 ? 'attirée' : 'repoussée', C.accent, 'left'); }
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(compact ? 'aimant (nord vers l\'anneau) · i : bord avant' : 'aimant (nord vers l\'anneau) qui va et vient sur l\'axe · flèche i : bord avant de l\'anneau', 10, 8);
        // graphes sur deux allers-retours
        const pm = phiDip(M, a, z0 - A), em = borne(Math.max(...Array.from({ length: 200 }, (_, j) => Math.abs(e(2 * Tm * j / 200)))));
        const G = I.graphe(T, g, { xmin: 0, xmax: 2 * Tm, ymin: -1.1, ymax: 1.1, nx: 4, ny: 2, fmtX: fmtT, fmtY: fmt0, titreY: 'Φ / ' + I.sci(pm, 2) + ' Wb et e / ' + I.sci(em, 2) + ' V', titreX: 't' });
        graduer(ctx, C, G);
        courbe(ctx, G, s => phi(s) / pm, 0, 2 * Tm, C.green, 2.2); courbe(ctx, G, s => e(s) / em, 0, 2 * Tm, C.accent, 2.4);
        curseur(ctx, C, G, tc);
        legende(ctx, C, gx + 8, g.y + 14, [['flux Φ', C.green], ['f.é.m. e = −dΦ/dt', C.accent]]);
        const appr = zp(tc) < 0;
        badge(Math.abs(zp(tc)) < 1e-6 ? 'Aimant à l\'arrêt : aucun courant induit' : (appr ? 'Approche : face nord en regard, l\'anneau est repoussé' : 'Éloignement : face sud en regard, l\'anneau est attiré'));
        info([['Flux Φ(t)', I.sci(phi(tc), 3) + ' Wb'], ['F.é.m. e = −dΦ/dt', moins(I.sci(e(tc), 2)) + ' V'], ['Intensité i = e/R', moins(I.sci(iv, 2)) + ' A'],
          ['Force sur l\'anneau (vers l\'aimant)', moins(I.sci(Fv, 2)) + ' N'], ['Distance aimant – anneau', nb(z(tc) * 100, 1) + ' cm']]);
        dessiner.etat = { mode, appr, i: iv, F: Fv };
      }

      if(mode === 'rl'){
        // établissement (0 ≤ t < 6τ), puis K en 2 : la bobine se décharge dans R (même τ) : i(t), u_L(t)
        const E = P.E, R = P.R, L = P.L / 1000, tau = L / R, I0 = E / R, t1 = 6 * tau, tmax = 12 * tau;
        const i = s => s < t1 ? I0 * (1 - Math.exp(-s / tau)) : I0 * (1 - Math.exp(-t1 / tau)) * Math.exp(-(s - t1) / tau);
        const uL = s => s < t1 ? E * Math.exp(-s / tau) : -R * i(s);
        const tc = (t / 6 * tmax) % tmax;                                          // 12 τ en 6 s
        // schéma : générateur E, inverseur K (position 1 : générateur ; position 2 : dérivation), R, L
        const x0 = compact ? 40 : 90, x1 = W - (compact ? 40 : 90), y0 = 54, y1 = hs - 30, ym = (y0 + y1) / 2;
        const xp = x0 + (x1 - x0) * 0.2, xs = x0 + (x1 - x0) * 0.36, pos1 = tc < t1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(x0, ym - 18); ctx.lineTo(x0, y0); ctx.lineTo(xp - 4, y0);                      // générateur → contact 1
        ctx.moveTo(xs, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, ym - 30);                          // pivot → bobine
        ctx.moveTo(x1, ym + 30); ctx.lineTo(x1, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, ym + 18);  // retour
        ctx.moveTo(xp + 4, y0 + 26); ctx.lineTo(xp + 4, y1);                                       // dérivation (contact 2)
        ctx.stroke();
        ctx.fillStyle = C.ink; [[xp - 4, y0], [xp + 4, y0 + 26], [xs, y0], [xp + 4, y1]].forEach(([u, v]) => { ctx.beginPath(); ctx.arc(u, v, 3.2, 0, TAU); ctx.fill(); });
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(xs, y0); ctx.lineTo(pos1 ? xp - 4 : xp + 4, pos1 ? y0 : y0 + 26); ctx.stroke();
        txt(ctx, C, xp - 4, y0 - 14, '1', C.muted, 'center'); txt(ctx, C, xp - 6, y0 + 26, '2', C.muted, 'right');
        txt(ctx, C, xs + 6, y0 - 16, 'K en ' + (pos1 ? '1' : '2'), C.accent, 'left', true);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        ctx.fillStyle = C.paper; ctx.fillRect(x0 - 14, ym - 18, 28, 36); ctx.strokeRect(x0 - 14, ym - 18, 28, 36);
        txt(ctx, C, x0, ym, 'E', C.ink, 'center', true);
        const xr = x0 + (x1 - x0) * 0.6; ctx.fillStyle = C.paper; ctx.fillRect(xr - 24, y0 - 9, 48, 18); ctx.strokeRect(xr - 24, y0 - 9, 48, 18); txt(ctx, C, xr, y0 + 24, 'R', C.ink, 'center', true);
        ctx.fillStyle = C.paper; ctx.fillRect(x1 - 6, ym - 30, 12, 60);
        ctx.beginPath(); for(let j = 0; j < 4; j++) ctx.arc(x1, ym - 22.5 + 15 * j, 7.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        txt(ctx, C, x1 + 14, ym, 'L', C.ink, 'left', true);
        const ic = i(tc);
        if(ic > I0 * 0.01){ I.fleche(ctx, xr + 34, y0, xr + 34 + Math.min(40, (x1 - xr) * 0.5), y0, C.amber, 2.4, 9); txt(ctx, C, xr + 34 + Math.min(20, (x1 - xr) * 0.25), y0 - 14, 'i', C.amber, 'center', true); }
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(compact ? 'K en 1 à t = 0, en 2 à t = 6τ' : 'K en position 1 à t = 0 (générateur) ; en position 2 à t = 6τ : la bobine se décharge dans R', 10, 8);
        const G = I.graphe(T, g, { xmin: 0, xmax: tmax, ymin: -1.1, ymax: 1.1, nx: compact ? 4 : 6, ny: 2, fmtX: v => nb(v / tau, 0) + ' τ', fmtY: fmt0, titreY: 'i / (E/R) et tension de la bobine / E', titreX: 't' });
        graduer(ctx, C, G);
        courbe(ctx, G, s => i(s) / I0, 0, tmax, C.amber, 2.4, false, 400); courbe(ctx, G, s => uL(s) / E, 0, tmax, C.accent, 2.2, false, 400);
        curseur(ctx, C, G, tc);
        legende(ctx, C, gx + gl - (compact ? 150 : 170), g.y + 14, [['intensité i', C.amber], ['tension de la bobine', C.accent]]);
        badge(tc < t1 ? 'Établissement : la bobine s\'oppose à la croissance de i' : 'K en 2 : la bobine entretient le courant, qui décroît exponentiellement dans R');
        info([['Constante de temps τ = L/R', tau >= 1e-3 ? nb(tau * 1e3, 2) + ' ms' : nb(tau * 1e6, 1) + ' µs'], ['Intensité finale E/R', nb(I0, 3) + ' A'], ['Énergie stockée ½LI²', I.sci(0.5 * L * I0 * I0, 3) + ' J'],
          ['Intensité maintenant', nb(ic, 3) + ' A'], ['Tension de la bobine maintenant', moins(nb(uL(tc), 2)) + ' V']]);
        dessiner.etat = { mode, tau, I0 };
      }

      if(mode === 'couples'){
        // §6 : deux circuits à une maille couplés par M, en régime sinusoïdal forcé (recharge sans fil).
        // U_g = Z₁ I₁ + jMω I₂ ; 0 = jMω I₁ + Z₂ I₂, avec Z_k = R_k + j(L ω − 1/(Cω)) (C d'accord, ou rien)
        const L = 20e-6, R1 = 0.2, Ug = 10, f0 = 1e5, Cc = 1 / (L * Math.pow(TAU * f0, 2));
        const acc = P.acc === 'avec', M = P.Mu * 1e-6, R2 = P.R, f = P.fq * 1e3, w = TAU * f, Mw = M * w;
        const X = L * w - (acc ? 1 / (Cc * w) : 0);
        const cdiv = (u, v) => { const d = v[0] * v[0] + v[1] * v[1]; return [(u[0] * v[0] + u[1] * v[1]) / d, (u[1] * v[0] - u[0] * v[1]) / d]; };
        const cmul = (u, v) => [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0]];
        const Z2 = [R2, X], Zr = cdiv([Mw * Mw, 0], Z2), Ze = [R1 + Zr[0], X + Zr[1]];
        const I1c = cdiv([Ug, 0], Ze), I2c = cmul(cdiv([0, -Mw], Z2), I1c);
        const I1 = Math.hypot(I1c[0], I1c[1]), I2 = Math.hypot(I2c[0], I2c[1]), ph1 = Math.atan2(I1c[1], I1c[0]), ph2 = Math.atan2(I2c[1], I2c[0]);
        const P2 = 0.5 * R2 * I2 * I2, Pg = 0.5 * Ze[0] * I1 * I1, eta = P2 / Pg;
        const ug = s => Ug * Math.cos(w * s), i1 = s => I1 * Math.cos(w * s + ph1), i2 = s => I2 * Math.cos(w * s + ph2);
        const Tp = 1 / f, tmax = 2 * Tp, tc = ((t / 4) % 2) * Tp;                 // deux périodes en 8 s
        // schéma des deux mailles (orientations et bornes homologues du cours : M > 0)
        const yT = 50, yB = hs - 34, ym = (yT + yB) / 2, cx = W / 2;
        const xa = compact ? 24 : cx - 240, xb = cx - 30, xc = cx + 30, xd = compact ? W - 24 : cx + 240;
        const bob = (x, dir) => { ctx.beginPath(); for(let j = 0; j < 4; j++) ctx.arc(x, ym - 24 + 16 * j, 8, -Math.PI / 2, Math.PI / 2, dir < 0); ctx.stroke(); };
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(xa, ym - 16); ctx.lineTo(xa, yT); ctx.lineTo(xb, yT); ctx.lineTo(xb, ym - 32);
        ctx.moveTo(xb, ym + 32); ctx.lineTo(xb, yB); ctx.lineTo(xa, yB); ctx.lineTo(xa, ym + 16);
        ctx.moveTo(xc, ym - 32); ctx.lineTo(xc, yT); ctx.lineTo(xd, yT); ctx.lineTo(xd, ym - 18);
        ctx.moveTo(xd, ym + 18); ctx.lineTo(xd, yB); ctx.lineTo(xc, yB); ctx.lineTo(xc, ym + 32);
        ctx.stroke();
        bob(xb, 1); bob(xc, -1);
        // générateur, résistances, condensateurs d'accord
        ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(xa, ym, 16, 0, TAU); ctx.fill(); ctx.strokeStyle = C.accent2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(xa, ym - 16); ctx.lineTo(xa, ym + 16); ctx.stroke();
        const xr1 = (xa + xb) / 2; ctx.strokeStyle = C.ink; ctx.fillStyle = C.paper; ctx.fillRect(xr1 - 16, yT - 7, 32, 14); ctx.strokeRect(xr1 - 16, yT - 7, 32, 14);
        ctx.fillRect(xd - 7, ym - 18, 14, 36); ctx.strokeRect(xd - 7, ym - 18, 14, 36);
        if(acc) [(xa + xb) / 2, (xc + xd) / 2].forEach(xq => { ctx.fillStyle = C.paper; ctx.fillRect(xq - 5, yB - 3, 10, 6); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(xq - 4, yB - 11); ctx.lineTo(xq - 4, yB + 11); ctx.moveTo(xq + 4, yB - 11); ctx.lineTo(xq + 4, yB + 11); ctx.stroke(); gr(ctx, C, 'C', xq, yB + 22, C.ink, 'center', 14); });
        ctx.lineWidth = 2;
        ctx.fillStyle = C.ink; [[xb - 12, ym - 36], [xc + 12, ym - 36]].forEach(([u, v]) => { ctx.beginPath(); ctx.arc(u, v, 3, 0, TAU); ctx.fill(); });
        gr(ctx, C, 'u_g', xa + 22, ym, C.accent2, 'left', 14); gr(ctx, C, 'R_1', xr1, yT - 18, C.ink, 'center', 14); gr(ctx, C, 'R_2', xd - 12, ym, C.ink, 'right', 14);
        gr(ctx, C, 'L_1', xb - 14, ym + 46, C.ink, 'right', 14); gr(ctx, C, 'L_2', xc + 14, ym + 46, C.ink, 'left', 14);
        I.fleche(ctx, cx - 14, ym, cx + 14, ym, C.green, 1.6, 7); I.fleche(ctx, cx + 14, ym, cx - 14, ym, C.green, 1.6, 7); gr(ctx, C, 'M', cx, ym - 14, C.green, 'center', 14);
        // courants instantanés : flèches proportionnelles à i₁(t) et i₂(t) (sens du cours)
        const Im = borne(Math.max(I1, I2)), lmax = compact ? 34 : 50;
        const fi = (x, y, v, sens, c, nom) => { const l = lmax * v / Im * sens; if(Math.abs(l) > 3) I.fleche(ctx, x - l / 2, y, x + l / 2, y, c, 2.6, 8); gr(ctx, C, nom, x, y - 14, c, 'center', 14); };
        fi(xr1 + (xb - xr1) / 2 + 4, yT, i1(tc), 1, C.accent, 'i_1'); fi((xc + xd) / 2 + (compact ? 4 : 20), yT, i2(tc), -1, C.amber, 'i_2');
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(compact ? 'L₁ = L₂ = 20 µH · R₁ = 0,2 Ω · 10 V' : 'L₁ = L₂ = 20 µH · R₁ = 0,20 Ω · générateur d\'amplitude 10 V' + (acc ? ' · C = 127 nF (accord à 100 kHz)' : ''), 10, 8);
        // graphes sur deux périodes : u_g, i₁, i₂
        const G = I.graphe(T, g, { xmin: 0, xmax: tmax, ymin: -1.1, ymax: 1.1, nx: 4, ny: 2, fmtX: v => nb(v * 1e6, 0) + ' µs', fmtY: fmt0, titreY: 'tension / 10 V et intensités / ' + nb(Im, Im < 1 ? 2 : 1) + ' A', titreX: 't' });
        graduer(ctx, C, G);
        courbe(ctx, G, s => ug(s) / Ug, 0, tmax, C.accent2, 1.8, true); courbe(ctx, G, s => i1(s) / Im, 0, tmax, C.accent, 2.4); courbe(ctx, G, s => i2(s) / Im, 0, tmax, C.amber, 2.4);
        curseur(ctx, C, G, tc);
        legende(ctx, C, gx + 8, g.y + 14, [['tension du générateur', C.accent2, true], ['intensité i₁', C.accent], ['intensité i₂', C.amber]]);
        const dephi = -ph1 / RAD;                                                   // retard de i₁ sur la tension (°)
        badge(acc && Math.abs(f - f0) < 2.5e3 ? 'Accord : Ze = R₁ + M²ω²/R₂ est réelle, i₁ est en phase avec la tension, le transfert est efficace'
          : acc ? 'Condensateurs accordés sur 100 kHz : à cette fréquence, la réactance réapparaît' : 'Sans condensateur : Ze est presque purement inductive, i₁ est très en retard sur la tension, peu de puissance moyenne');
        info([['Impédance vue du générateur (module ; retard de i₁)', nb(Math.hypot(Ze[0], Ze[1]), 2) + ' Ω ; ' + moins(nb(dephi, 0)) + '°'], ['Amplitudes I₁ ; I₂', nb(I1, 2) + ' A ; ' + nb(I2, 2) + ' A'],
          ['Puissance moyenne reçue par R₂', nb(P2, 2) + ' W'], ['Puissance moyenne fournie par le générateur', nb(Pg, 2) + ' W'], ['Rendement du transfert η', nb(100 * eta, 0) + ' %']]);
        dessiner.etat = { mode, I1, I2, P2, eta, dephi };
      }

      if(mode === 'transfo'){
        // transformateur parfait : u₂ = m u₁, i₁ = m i₂ (m = N₂/N₁), charge résistive R au secondaire, 50 Hz
        const m = P.N2 / P.N1, U1 = P.U1, U2 = m * U1, R = P.R, I2 = U2 / R, I1 = m * I2, w = TAU * 50, Tp = 0.02, tmax = 2 * Tp;
        const tc = ((t / 4) % 2) * Tp;                                             // deux périodes en 8 s
        // schéma : noyau, deux enroulements
        const cx = W / 2, cy = hs / 2 + 6, lx = compact ? 70 : 110, ly = Math.min(hs * 0.32, 70);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 12; ctx.globalAlpha = 0.5; ctx.strokeRect(cx - lx, cy - ly, 2 * lx, 2 * ly); ctx.globalAlpha = 1;
        const spires = (x, n, c) => { const nn = Math.max(2, Math.min(14, Math.round(n / 40))); ctx.strokeStyle = c; ctx.lineWidth = 2.4; for(let j = 0; j < nn; j++){ const y = cy - ly * 0.75 + 1.5 * ly * (j + 0.5) / nn; ctx.beginPath(); ctx.ellipse(x, y, 16, 4, 0, 0, TAU); ctx.stroke(); } };
        spires(cx - lx, P.N1, C.accent); spires(cx + lx, P.N2, C.accent2);
        txt(ctx, C, cx - lx - 26, cy, 'N₁ = ' + P.N1, C.accent, 'right', true); txt(ctx, C, cx + lx + 26, cy, 'N₂ = ' + P.N2, C.accent2, 'left', true);
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(compact ? 'transformateur parfait · 50 Hz · charge R' : 'transformateur parfait · primaire sur le secteur 50 Hz · charge R au secondaire', 10, 8);
        const um = borne(Math.max(U1, U2) * Math.SQRT2), im = borne(Math.max(I1, I2) * Math.SQRT2);
        const G = I.graphe(T, g, { xmin: 0, xmax: tmax, ymin: -1.1, ymax: 1.1, nx: 4, ny: 2, fmtX: v => nb(v * 1000, 0) + ' ms', fmtY: fmt0, titreY: 'u / ' + nb(um, 0) + ' V (pleins) et i / ' + nb(im, 2) + ' A (tirets)', titreX: 't' });
        graduer(ctx, C, G);
        courbe(ctx, G, s => U1 * Math.SQRT2 * Math.sin(w * s) / um, 0, tmax, C.accent, 2.4); courbe(ctx, G, s => U2 * Math.SQRT2 * Math.sin(w * s) / um, 0, tmax, C.accent2, 2.4);
        courbe(ctx, G, s => I1 * Math.SQRT2 * Math.sin(w * s) / im, 0, tmax, C.accent, 1.6, true); courbe(ctx, G, s => I2 * Math.SQRT2 * Math.sin(w * s) / im, 0, tmax, C.accent2, 1.6, true);
        curseur(ctx, C, G, tc);
        legende(ctx, C, gx + 8, g.y + 14, [['primaire', C.accent], ['secondaire', C.accent2]]);
        badge(m > 1.001 ? 'Élévateur : u₂ > u₁, i₂ < i₁' : (m < 0.999 ? 'Abaisseur : u₂ < u₁, i₂ > i₁' : 'Rapport 1 : isolement'));
        info([['Rapport de transformation m = N₂/N₁', nb(m, 3)], ['Tension efficace au secondaire U₂ = mU₁', nb(U2, 1) + ' V'], ['Intensité efficace I₂ = U₂/R', nb(I2, 3) + ' A'],
          ['Intensité efficace au primaire I₁ = mI₂', nb(I1, 3) + ' A'], ['Puissance transmise U₁I₁ = U₂I₂', nb(U2 * I2, 1) + ' W']]);
        dessiner.etat = { mode, m, U2, I1 };
      }
    }
    window.drawInd = dessiner;

    document.querySelectorAll('#ind-simu [data-ind-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.indMode; t = 0;
      document.querySelectorAll('#ind-simu [data-ind-mode]').forEach(x => x.classList.toggle('active', x === b));
      Object.keys(DEFAUTS[mode]).forEach(k => { const e = $(k); e.value = String(DEFAUTS[mode][k]); e.dispatchEvent(new Event('input', { bubbles: true })); });
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ind-simu .sim-controls input, #ind-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      if(mode === 'rails' && inp.id !== 'ind-anim') t = 0;                        // nouveau lancer de la tige
      dessiner(); if(P.anim) I.relancer();
    }));
    v3.attacher(canvas, () => { if(mode === 'alt') dessiner(); }, { horizontalSeul: true });
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
