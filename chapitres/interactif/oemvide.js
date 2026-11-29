/* ===== Ondes électromagnétiques dans le vide (oemvide, préfixe oev) =====
   Schémas interactifs du cours (§2, §3, §6) et simulateur « Ondes planes électromagnétiques en 3D ».
   Socle : chapitres/interactif/commun.js (window.__interactif). docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const C0 = 299792458, EPS0 = 8.854187817e-12;

  /* ================= Schémas du cours ================= */

  /* §2 — profil d'une onde plane progressive : ξ(x, t) = f(t − x/c) se translate sans se déformer */
  I.figure('oev-profil', {
    titre: 'Profil d\'une onde plane progressive qui se translate le long de l\'axe x',
    vue: [560, 230], vueEtroite: [360, 230],
    reglages: [
      { id: 't', lib: 'Instant t', min: 0, max: 4, pas: 0.05, val: 1.5, fmt: v => nb(v, 2) + ' µs' },
      { id: 's', lib: 'Sens de propagation', type: 'choix', options: [['1', 'vers les x croissants'], ['-1', 'vers les x décroissants']], val: '1' }
    ],
    dessiner(f){
      const { P, el, texte } = f, s = +P.s, c = 300;              // c = 300 m/µs
      const x0 = f.etroit ? 24 : 40, x1 = f.W - 30, ya = 170, Xm = 1500, ech = (x1 - x0) / Xm;   // axe de 0 à 1500 m
      const X = x => x0 + x * ech, Y = v => ya - v * 120;
      // profil : front raide à l'avant, traîne lente à l'arrière (dans le sens de propagation)
      const prof = u => { if(u < 0) return 0; return (1 - Math.exp(-u / 25)) * Math.exp(-u / 140); };   // u : distance derrière le front (m)
      const front0 = s > 0 ? 300 : 1200, front = front0 + s * c * P.t;
      const courbe = (fr, cls, tiret) => {
        const pts = [];
        for(let x = 0; x <= Xm; x += 6){ const u = s > 0 ? fr - x : x - fr; pts.push([X(x), Y(prof(u) / 0.62)]); }
        el('polyline', { points: I.pts(pts), class: cls, 'stroke-dasharray': tiret ? '5 4' : null });
      };
      el('line', { x1: x0 - 10, y1: ya, x2: x1 + 12, y2: ya, class: 'sk-axis' });
      el('polygon', { points: I.pts([[x1 + 16, ya], [x1 + 6, ya - 4], [x1 + 6, ya + 4]]), class: 'fl-axis' });
      texte(f.svg, x1 + 14, ya - 8, 'x', { class: 'lab-it', 'text-anchor': 'middle' });
      texte(f.svg, X(Xm) - 4, 60, 'en pointillés : t = 0', { class: 'lab-muted', 'text-anchor': 'end' });
      for(let x = 0; x <= Xm; x += f.etroit ? 500 : 300){ el('line', { x1: X(x), y1: ya, x2: X(x), y2: ya + 5, class: 'sk-axis' }); texte(f.svg, X(x), ya + 20, nb(x, 0) + ' m', { class: 'lab-muted', 'text-anchor': 'middle' }); }
      courbe(front0, 'sk-dash', true);
      courbe(front, 'sk-chap', false);
      // translation c·t
      if(P.t > 0.02){
        const a = X(front0), b = X(front), yf = 38;
        el('line', { x1: a, y1: yf, x2: b, y2: yf, class: 'sk-ink' });
        el('polygon', { points: I.pts([[b, yf], [b - s * 8, yf - 4], [b - s * 8, yf + 4]]), class: 'fl-ink' });
        texte(f.svg, (a + b) / 2, yf - 8, 'c·t = ' + nb(c * P.t, 0) + ' m', { 'text-anchor': 'middle' });
      }
      texte(f.svg, 12, 22, 'ξ(x, t)', { class: 'lab-it lab-chap' });
      return {};
    }
  });

  /* §3 — onde plane progressive monochromatique en 3D : E, B, u, plan d'onde */
  I.figure('oev-opp', {
    titre: 'Onde plane progressive monochromatique polarisée rectilignement : champs E et B le long de la direction de propagation u',
    vue: [580, 340], vueEtroite: [360, 300],
    troisD: { az: -32, el: 18, f: 118, fEtroit: 74 },
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'th', lib: 'Direction de E dans le plan d\'onde', min: 0, max: 180, pas: 5, val: 0, fmt: v => nb(v, 0) + '°' },
      { id: 's', lib: 'Propagation', type: 'choix', options: [['1', 'u = +eₓ'], ['-1', 'u = −eₓ']], val: '1' }
    ],
    dessiner(f){
      const { P } = f, s = +P.s, th = P.th * RAD, w = TAU / 3, lam = 1.5, k = TAU / lam, A = 0.78, L = 2.05;
      const ey = Math.cos(th), ez = Math.sin(th);
      const prims = [];
      // axes du monde : x (propagation), y, z
      prims.push({ k: 'seg', a: [-L - 0.15, 0, 0], b: [L + 0.35, 0, 0], c: 'axis', l: 1, fleche: true });
      // au téléphone, sous la pointe de l'axe (à droite, il sortirait du cadre)
      prims.push(f.etroit ? { k: 'txt', p: [L + 0.35, 0, 0], t: 'x', c: 'muted', it: true, ancre: 'end', dy: 18 } : { k: 'txt', p: [L + 0.45, 0, 0], t: 'x', c: 'muted', it: true, dy: 4 });
      prims.push({ k: 'seg', a: [-L, 0, 0], b: [-L, 1, 0], c: 'axis', l: 1, fleche: true }, { k: 'txt', p: [-L, 1.1, 0], t: 'y', c: 'muted', it: true, ancre: 'middle' });
      prims.push({ k: 'seg', a: [-L, 0, 0], b: [-L, 0, 1], c: 'axis', l: 1, fleche: true }, { k: 'txt', p: [-L, 0, 1.12], t: 'z', c: 'muted', it: true, ancre: 'middle' });
      const ph = x => w * f.t - s * k * x;
      const E = x => { const v = A * Math.cos(ph(x)); return [x, v * ey, v * ez]; };
      // c·B = u ∧ E : u = s·eₓ, eₓ ∧ e_y = e_z, eₓ ∧ e_z = −e_y
      const B = x => { const v = A * Math.cos(ph(x)) * s; return [x, -v * ez, v * ey]; };
      const lE = [], lB = [];
      for(let x = -L; x <= L + 1e-9; x += 0.05){ lE.push(E(x)); lB.push(B(x)); }
      prims.push({ k: 'ligne', pts: lE, c: 'accent', l: 2.2 }, { k: 'ligne', pts: lB, c: 'accent2', l: 2.2 });
      for(let x = -L; x <= L + 1e-9; x += lam / 10){
        prims.push({ k: 'seg', a: [x, 0, 0], b: E(x), c: 'accent', l: 1 }, { k: 'seg', a: [x, 0, 0], b: B(x), c: 'accent2', l: 1 });
      }
      // plan d'onde (phase nulle : maximum de E) qui avance avec l'onde
      const xmin = -0.95, xp = ((s * w * f.t / k - xmin) % lam + lam) % lam + xmin;   // ωt − s·k·x = 0 (mod 2π)
      const q = 0.95;
      prims.push({ k: 'poly', pts: [[xp, -q, -q], [xp, q, -q], [xp, q, q], [xp, -q, q]], c: 'chap', a: 0.1, opac: true });
      prims.push({ k: 'ligne', pts: [[xp, -q, -q], [xp, q, -q], [xp, q, q], [xp, -q, q], [xp, -q, -q]], c: 'chap', l: 1, tiret: '3 3', pas: 1 });
      // trièdre (u, E, B) sur ce plan d'onde
      const Ep = E(xp), Bp = B(xp);
      prims.push({ k: 'seg', a: [xp, 0, 0], b: Ep, c: 'accent', l: 2.6, fleche: true, dz: 0.05 });
      prims.push({ k: 'seg', a: [xp, 0, 0], b: Bp, c: 'accent2', l: 2.6, fleche: true, dz: 0.05 });
      prims.push({ k: 'seg', a: [xp, 0, 0], b: [xp + s * 0.7, 0, 0], c: 'ink', l: 2.6, fleche: true, dz: 0.05 });
      prims.push({ k: 'txt', p: [Ep[0], Ep[1] * 1.12, Ep[2] * 1.12], t: 'E', c: 'accent', gras: true, dx: 5 });
      prims.push({ k: 'txt', p: [Bp[0], Bp[1] * 1.12, Bp[2] * 1.12], t: 'B', c: 'accent2', gras: true, dx: 5 });
      prims.push({ k: 'txt', p: [xp + s * 0.78, 0.06, 0], t: 'u', gras: true, ancre: 'middle' });
      f.scene(prims);
      I.texte(f.svg, f.W - 12, f.etroit ? 18 : f.H - 12, 'glisser pour tourner la vue', { class: 'lab-muted', 'text-anchor': 'end' });
      I.texte(f.svg, 12, f.H - 12, 'plan d\'onde : E et B transverses, (u, E, B) direct', { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — loi de Malus : une onde polarisée rectilignement traverse un polariseur d'axe incliné de α */
  I.figure('oev-malus', {
    titre: 'Loi de Malus : l\'onde transmise par un polariseur est polarisée selon son axe, d\'amplitude E₀ cos α',
    vue: [580, 330], vueEtroite: [360, 320],
    troisD: { az: -40, el: 16, f: 112, fEtroit: 70 },
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'al', lib: 'Angle α entre l\'axe du polariseur et E incident', min: 0, max: 180, pas: 1, val: 50, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P } = f, al = P.al * RAD, w = TAU / 3, lam = 1.2, k = TAU / lam, A = 0.75, L = 2.1, xp = -0.15;
      const prims = [];
      prims.push({ k: 'seg', a: [-L - 0.1, 0, 0], b: [L + 0.35, 0, 0], c: 'axis', l: 1, fleche: true }, { k: 'txt', p: [L + 0.45, 0, 0], t: 'x', c: 'muted', it: true, dy: 4 });
      const ph = x => w * f.t - k * x;
      // onde incidente : E selon y ; transmise : selon l'axe (cos α, sin α) du plan (y, z), amplitude A cos α
      const lin = [], lout = [];
      for(let x = -L; x <= xp + 1e-9; x += 0.04) lin.push([x, A * Math.cos(ph(x)), 0]);
      const a2 = A * Math.cos(al);
      for(let x = xp; x <= L + 1e-9; x += 0.04){ const v = a2 * Math.cos(ph(x)); lout.push([x, v * Math.cos(al), v * Math.sin(al)]); }
      prims.push({ k: 'ligne', pts: lin, c: 'accent', l: 2.2 }, { k: 'ligne', pts: lout, c: 'accent', l: 2.2 });
      for(let x = -L; x <= xp; x += lam / 8) prims.push({ k: 'seg', a: [x, 0, 0], b: [x, A * Math.cos(ph(x)), 0], c: 'accent', l: 1 });
      for(let x = xp + lam / 16; x <= L; x += lam / 8){ const v = a2 * Math.cos(ph(x)); prims.push({ k: 'seg', a: [x, 0, 0], b: [x, v * Math.cos(al), v * Math.sin(al)], c: 'accent', l: 1 }); }
      // polariseur : carré du plan x = xp, axe de transmission en trait plein
      const q = 1.0;
      prims.push({ k: 'poly', pts: [[xp, -q, -q], [xp, q, -q], [xp, q, q], [xp, -q, q]], c: 'ink', a: 0.08, opac: true });
      prims.push({ k: 'ligne', pts: [[xp, -q, -q], [xp, q, -q], [xp, q, q], [xp, -q, q], [xp, -q, -q]], c: 'ink', l: 1.2, pas: 1 });
      const ax = 0.95;
      prims.push({ k: 'seg', a: [xp, -ax * Math.cos(al), -ax * Math.sin(al)], b: [xp, ax * Math.cos(al), ax * Math.sin(al)], c: 'chap', l: 2.6, dz: 0.2 });
      prims.push({ k: 'txt', p: [xp, ax * Math.cos(al) * 1.08, ax * Math.sin(al) * 1.08 + 0.05], t: 'axe', c: 'chap', dx: 4 });
      prims.push({ k: 'seg', a: [xp, -ax, 0], b: [xp, ax, 0], c: 'accent', l: 1, tiret: true, dz: 0.15 });
      prims.push({ k: 'txt', p: [-L + 0.15, A + 0.12, 0], t: 'E incident', c: 'accent', gras: true });
      prims.push({ k: 'txt', p: [L - 0.3, Math.abs(a2) + 0.15, 0], t: 'E transmis', c: 'accent', gras: true, ancre: 'middle' });
      f.scene(prims);
      // jauge I/I₀ = cos²α
      const r = Math.cos(al) ** 2, gx = f.W - 38, gy = 30, gh = 120;
      I.el('rect', { x: gx, y: gy, width: 16, height: gh, class: 'sk-axis', fill: 'none' }, f.svg);
      I.el('rect', { x: gx, y: (gy + gh * (1 - r)).toFixed(1), width: 16, height: (gh * r).toFixed(1), class: 'fl-chap', opacity: 0.75 }, f.svg);
      I.texte(f.svg, gx + 8, gy + gh + 18, 'I / I₀', { 'text-anchor': 'middle', class: 'lab-it' });
      I.texte(f.svg, gx + 8, gy - 8, nb(r, 2), { 'text-anchor': 'middle', class: 'lab-b' });
      I.texte(f.svg, 12, f.H - 12, 'I = I₀ cos²α : extinction pour α = 90°', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('oev-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'oppm', t = 0, aleat = 0, dirNat = 0;
    const v = I.vue3D({ az: +$('az').value, el: +$('el').value });
    const P = {};
    const CTRL = {
      oppm: ['E0', 'nu', 'th', 'sens', 'B', 'anim', 'az', 'el'],
      polar: ['E0', 'nu', 'ry', 'phi', 'B', 'anim', 'az', 'el'],
      malus: ['E0', 'th', 'nat', 'al', 'ana', 'be', 'anim', 'az', 'el'],
      opposees: ['E0', 'nu', 'r', 'psi', 'B', 'anim', 'az', 'el']
    };
    const DOMAINES = [[3e8, 'radio'], [3e11, 'micro-ondes'], [4e14, 'infrarouge'], [7.5e14, 'visible'], [3e16, 'ultraviolet'], [3e19, 'rayons X'], [Infinity, 'rayons γ']];
    const COULEURS = [[450, 'violet'], [485, 'bleu'], [500, 'cyan'], [565, 'vert'], [590, 'jaune'], [625, 'orange'], [Infinity, 'rouge']];
    const domaine = nu => DOMAINES.find(d => nu < d[0])[1];
    const deg = x => nb(x, 0).replace('-', '−') + '°';
    function lire(){
      ['E0', 'nu', 'th', 'ry', 'phi', 'al', 'be', 'r', 'psi', 'az', 'el'].forEach(k => { P[k] = +$(k).value; });
      ['nat', 'ana', 'sens', 'B', 'anim'].forEach(k => { P[k] = $(k).checked; });
      P.nuHz = Math.pow(10, P.nu);
      v.az = P.az; v.el = P.el;
      $('E0-val').textContent = nb(P.E0, 0) + ' V/m';
      $('nu-val').textContent = I.sci(P.nuHz, 1) + ' Hz';
      $('th-val').textContent = deg(P.th);
      $('ry-val').textContent = nb(P.ry, 2);
      $('phi-val').textContent = deg(P.phi);
      $('al-val').textContent = deg(P.al);
      $('be-val').textContent = deg(P.be);
      $('r-val').textContent = nb(P.r, 2);
      $('psi-val').textContent = deg(P.psi);
      $('az-val').textContent = deg(P.az);
      $('el-val').textContent = deg(P.el);
      $('nat-val').textContent = P.nat ? 'oui' : 'non';
      $('ana-val').textContent = P.ana ? 'oui' : 'non';
      $('sens-val').textContent = P.sens ? 'oui' : 'non';
      $('B-val').textContent = P.B ? 'oui' : 'non';
      $('anim-val').textContent = P.anim ? 'en cours' : 'pause';
      $('th-lab').textContent = mode === 'malus' ? 'Polarisation incidente : angle θ avec x' : 'Direction de E : angle θ avec x';
      $('be-ctrl').style.display = (mode === 'malus' && P.ana) ? '' : 'none';
      $('th-ctrl').style.display = (CTRL[mode].includes('th') && !(mode === 'malus' && P.nat)) ? '' : 'none';
    }
    function info(lignes){
      for(let i = 1; i <= 5; i++){ const l = lignes[i - 1] || ['', '']; $('l' + i).textContent = l[0]; $('i' + i).textContent = l[1]; $('l' + i).parentNode.style.display = l[0] ? '' : 'none'; }
    }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

    // repère physique (x, y, z), z = propagation → monde du moteur : (X, Y, Z) = (z, x, y), permutation directe
    const M = (x, y, z) => [z, x, y];

    function axes(prims, L){
      prims.push({ k: 'seg', a: M(0, 0, -L - 0.1), b: M(0, 0, L + 0.4), c: 'axis', l: 1, fleche: true }, { k: 'txt', p: M(0, 0, L + 0.52), t: 'z', c: 'muted', it: true, dy: 4 });
      prims.push({ k: 'seg', a: M(0, 0, -L), b: M(1.05, 0, -L), c: 'axis', l: 1, fleche: true }, { k: 'txt', p: M(1.16, 0, -L), t: 'x', c: 'muted', it: true, ancre: 'middle' });
      prims.push({ k: 'seg', a: M(0, 0, -L), b: M(0, 1.05, -L), c: 'axis', l: 1, fleche: true }, { k: 'txt', p: M(0, 1.18, -L), t: 'y', c: 'muted', it: true, ancre: 'middle' });
    }
    // champ (fonction de z → [Ex, Ey] normés) dessiné : courbe de l'extrémité + flèches
    function champ(prims, F, z0, z1, c, nfl, l){
      const pts = [];
      for(let z = z0; z <= z1 + 1e-9; z += (z1 - z0) / 160){ const e = F(z); pts.push(M(e[0], e[1], z)); }
      prims.push({ k: 'ligne', pts, c, l: l || 2.2 });
      for(let i = 0; i <= nfl; i++){ const z = z0 + (z1 - z0) * i / nfl, e = F(z); if(Math.hypot(e[0], e[1]) > 0.02) prims.push({ k: 'seg', a: M(0, 0, z), b: M(e[0], e[1], z), c, l: 1 }); }
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T;
      const compact = W < 560;
      const h3 = Math.round(H * (mode === 'polar' ? 0.6 : 0.64));
      v.cx = W / 2; v.cy = h3 / 2 + 6; v.f = Math.min(W / (compact ? 4.6 : 5.2), h3 / 2.7); v.D = 8;
      const L = 2.1, lam = mode === 'malus' ? 1.3 : 1.4, k = TAU / lam, w = TAU / 2.5;
      const prims = [];
      axes(prims, L);
      const lambda = C0 / P.nuHz;
      const s = (mode === 'oppm' && P.sens) ? -1 : 1;
      const E0 = P.E0, I0 = EPS0 * C0 * E0 * E0 / 2;
      let graphe = null;

      if(mode === 'oppm'){
        const th = P.th * RAD, ux = Math.cos(th), uy = Math.sin(th), A = 0.85;
        const ph = z => w * t - s * k * z;
        champ(prims, z => [A * Math.cos(ph(z)) * ux, A * Math.cos(ph(z)) * uy], -L, L, 'accent', 28);
        // c·B = u ∧ E, u = s·e_z : e_z ∧ e_x = e_y, e_z ∧ e_y = −e_x
        if(P.B) champ(prims, z => { const e = A * Math.cos(ph(z)) * s; return [-e * uy, e * ux]; }, -L, L, 'accent2', 28);
        // vecteur de Poynting moyen et u
        prims.push({ k: 'seg', a: M(0, 0, s > 0 ? L - 0.15 : -L + 0.15), b: M(0, 0, s > 0 ? L + 0.25 : -L - 0.25), c: 'green', l: 3, fleche: true, dz: 0.3 });
        prims.push({ k: 'txt', p: M(-0.22, 0, s > 0 ? L + 0.1 : -L - 0.1), t: '⟨Π⟩', c: 'green', gras: true, ancre: 'middle' });
        // étiquettes sur un maximum de E proche du centre : ωt − s·k·z = 2πn
        const nM = Math.round((w * t - s * k * 0.3) / TAU), zE = (w * t - TAU * nM) / (s * k);
        const eE = [A * Math.cos(ph(zE)) * ux, A * Math.cos(ph(zE)) * uy];
        prims.push({ k: 'txt', p: M(eE[0] * 1.15 + 0.05, eE[1] * 1.15, zE), t: 'E', c: 'accent', gras: true });
        if(P.B){ const e = A * Math.cos(ph(zE)) * s; prims.push({ k: 'txt', p: M(-e * uy * 1.15, e * ux * 1.15 + 0.05, zE), t: 'B', c: 'accent2', gras: true }); }
        const vis = P.nuHz >= 4e14 && P.nuHz < 7.5e14, lnm = lambda * 1e9;
        badge('Domaine : ' + domaine(P.nuHz) + (vis ? ' (' + COULEURS.find(c => lnm < c[0])[1] + ')' : ''));
        info([['Longueur d\'onde λ = c/ν', I.sci(lambda, 2) + ' m'], ['Période T = 1/ν', I.sci(1 / P.nuHz, 2) + ' s'], ['Vecteur d\'onde k = 2π/λ', I.sci(TAU / lambda, 2) + ' rad/m'],
          ['Amplitude B₀ = E₀/c', I.sci(E0 / C0, 2) + ' T'], ['Éclairement I = ε₀cE₀²/2', I.sci(I0, 2) + ' W/m²']]);
        graphe = { titre: 'champ et énergie le long de z', courbes: [
          { f: z => Math.cos(ph(z)), c: C.accent, lib: 'E / E₀ (selon sa direction)' },
          { f: z => Math.cos(ph(z)) ** 2, c: C.green, lib: 'densité d\'énergie u / uₘₐₓ' },
          { f: () => 0.5, c: C.green, tiret: true, lib: 'moyenne ⟨u⟩ / uₘₐₓ' }], ymin: -1.1, ymax: 1.1 };
      }

      if(mode === 'polar'){
        const ry = P.ry, phi = P.phi * RAD, n = Math.max(1, ry), Ax = 0.85 / n, Ay = 0.85 * ry / n;
        const Ex = z => Ax * Math.cos(w * t - k * z), Ey = z => Ay * Math.cos(w * t - k * z - phi);
        champ(prims, z => [Ex(z), Ey(z)], -L, L - 0.35, 'accent', 34);
        if(P.B) champ(prims, z => [-Ey(z), Ex(z)], -L, L - 0.35, 'accent2', 34, 1.4);
        // plan d'observation (observateur qui reçoit l'onde, en z = L) : ellipse complète
        const zo = L - 0.2, q = 0.95, ell = [];
        prims.push({ k: 'poly', pts: [M(-q, -q, zo), M(q, -q, zo), M(q, q, zo), M(-q, q, zo)], c: 'ink', a: 0.06, opac: true });
        for(let u = 0; u <= TAU + 1e-9; u += TAU / 96) ell.push(M(Ax * Math.cos(u), Ay * Math.cos(u - phi), zo));
        prims.push({ k: 'ligne', pts: ell, c: 'chap', l: 1.6, tiret: '4 3', pas: 4 });
        prims.push({ k: 'seg', a: M(0, 0, zo), b: M(Ex(zo), Ey(zo), zo), c: 'accent', l: 2.8, fleche: true, dz: 0.2 });
        prims.push({ k: 'txt', p: M(Ex(zo) * 1.15, Ey(zo) * 1.15 + 0.06, zo), t: 'E', c: 'accent', gras: true });
        // nature de la polarisation
        const p = ((P.phi % 360) + 540) % 360 - 180;
        const rect = ry < 1e-3 || Math.abs(p) < 1e-6 || Math.abs(Math.abs(p) - 180) < 1e-6;
        const circ = !rect && Math.abs(ry - 1) < 1e-6 && Math.abs(Math.abs(p) - 90) < 1e-6;
        const sens = p > 0 ? 'sens trigonométrique' : 'sens horaire';
        if(rect) badge('Polarisation rectiligne');
        else badge((circ ? 'Circulaire' : 'Elliptique') + ', ' + sens + ' · hors programme', 'critique');
        const E0x = E0, E0y = E0 * ry;
        info([['État de polarisation', rect ? 'rectiligne' : (circ ? 'circulaire' : 'elliptique')],
          ['Rotation de E, vue par l\'observateur', rect ? 'aucune (segment)' : sens],
          ['Amplitudes E₀x ; E₀y', nb(E0x, 0) + ' ; ' + nb(E0y, 0) + ' V/m'],
          ['Éclairement ε₀c(E₀x² + E₀y²)/2', I.sci(EPS0 * C0 * (E0x * E0x + E0y * E0y) / 2, 2) + ' W/m²'],
          [rect ? 'Direction de E (angle avec x)' : 'Inclinaison du grand axe', rect ? deg(Math.atan2(Math.abs(p) < 90 ? ry : -ry, 1) / RAD) : (circ ? '— (cercle)' : deg(0.5 * Math.atan2(2 * ry * Math.cos(phi), 1 - ry * ry) / RAD))]]);
        graphe = { polar: { Ax, Ay, phi, w } };
      }

      if(mode === 'malus'){
        const A = 0.85, zp = -0.45, za = 0.75, al = P.al * RAD, be = P.be * RAD;
        // lumière naturelle : direction de E tirée au hasard à chaque train d'ondes (≈ 0,4 s)
        if(P.nat && t - aleat > 0.4){ aleat = t; dirNat = Math.random() * Math.PI; }
        const th = P.nat ? dirNat : P.th * RAD;
        const ph = z => w * t - k * z;
        champ(prims, z => [A * Math.cos(ph(z)) * Math.cos(th), A * Math.cos(ph(z)) * Math.sin(th)], -L, zp, 'accent', 14);
        const a1 = Math.cos(al - th);
        const zfin = P.ana ? za : L;
        champ(prims, z => [A * a1 * Math.cos(ph(z)) * Math.cos(al), A * a1 * Math.cos(ph(z)) * Math.sin(al)], zp, zfin, 'accent', 14);
        const plaque = (z, ang, nom) => {
          const q = 1.0;
          prims.push({ k: 'poly', pts: [M(-q, -q, z), M(q, -q, z), M(q, q, z), M(-q, q, z)], c: 'ink', a: 0.08, opac: true });
          prims.push({ k: 'ligne', pts: [M(-q, -q, z), M(q, -q, z), M(q, q, z), M(-q, q, z), M(-q, -q, z)], c: 'ink', l: 1.2, pas: 1 });
          prims.push({ k: 'seg', a: M(-0.95 * Math.cos(ang), -0.95 * Math.sin(ang), z), b: M(0.95 * Math.cos(ang), 0.95 * Math.sin(ang), z), c: 'chap', l: 2.8, dz: 0.3 });
          prims.push({ k: 'txt', p: M(-q, q + 0.12, z), t: nom, c: 'ink', ancre: 'middle' });
        };
        plaque(zp, al, 'polariseur');
        let a2 = a1;
        if(P.ana){
          a2 = a1 * Math.cos(be - al);
          plaque(za, be, 'analyseur');
          champ(prims, z => [A * a2 * Math.cos(ph(z)) * Math.cos(be), A * a2 * Math.cos(ph(z)) * Math.sin(be)], za, L, 'accent', 6);
        }
        const r1 = P.nat ? 0.5 : a1 * a1, r2 = P.nat ? 0.5 * Math.cos(be - al) ** 2 : a2 * a2;
        badge(P.nat ? 'Lumière naturelle : I₁ = I₀/2 quel que soit α' : (Math.abs(a1) < 0.02 ? 'Extinction (α − θ = 90°)' : 'Loi de Malus : I₁ = I₀ cos²(α − θ)'));
        info([['Après le polariseur : I₁ / I₀', nb(r1, 3)], ['Écart angulaire α − θ', P.nat ? '(aléatoire)' : deg(P.al - P.th)],
          ['Après l\'analyseur : I₂ / I₀', P.ana ? nb(r2, 3) : '—'], ['Éclairement incident I₀', I.sci(I0, 2) + ' W/m²'],
          ['Polarisation de l\'onde sortante', 'rectiligne, selon l\'axe ' + (P.ana ? 'de l\'analyseur' : 'du polariseur')]]);
        graphe = { malus: { th: P.th, nat: P.nat, ana: P.ana, be: P.be, al: P.al } };
      }

      if(mode === 'opposees'){
        const r = P.r, psi = P.psi * RAD, A = 0.85 / (1 + r);
        const Ei = z => Math.cos(w * t - k * z), Er = z => r * Math.cos(w * t + k * z + psi);
        champ(prims, z => [A * (Ei(z) + Er(z)), 0], -L, L, 'accent', 36);
        // c·B : onde aller ẑ ∧ E, onde retour −ẑ ∧ E (relation de structure appliquée à CHAQUE onde)
        if(P.B) champ(prims, z => [0, A * (Ei(z) - Er(z))], -L, L, 'accent2', 36);
        // nœuds du champ électrique (r = 1) : 2kz + ψ = π (mod 2π)
        if(r > 0.999){
          for(let n = -4; n <= 4; n++){
            const zn = (Math.PI * (2 * n + 1) - psi) / (2 * k);
            if(zn >= -L && zn <= L) prims.push({ k: 'pt', p: M(0, 0, zn), r: 4, c: 'accent', dz: 0.2 });
          }
        }
        const tos = r < 0.999 ? nb((1 + r) / (1 - r), 2) : '∞';
        badge(r > 0.999 ? 'Onde stationnaire : nœuds et ventres fixes' : (r < 0.001 ? 'Onde progressive seule' : 'Onde partiellement stationnaire'), r > 0.999 ? '' : 'aperiodique');
        info([['Rapport Emax/Emin = (1 + r)/(1 − r)', tos], ['Distance entre deux nœuds de E', 'λ/2 = ' + I.sci(lambda / 2, 2) + ' m'],
          ['Nœuds de B par rapport à ceux de E', 'décalés de λ/4'], ['Flux moyen ⟨Π⟩ = ε₀cE₀²(1 − r²)/2', I.sci(I0 * (1 - r * r), 2) + ' W/m²'],
          ['B = u ∧ E / c pour la somme ?', r > 0.001 ? 'non : par onde' : 'oui']]);
        graphe = { titre: 'E/E₀ et cB/E₀ à cet instant', courbes: [
          { f: z => Ei(z) + Er(z), c: C.accent, lib: 'E / E₀' },
          { f: z => Ei(z) - Er(z), c: C.accent2, lib: 'cB / E₀', off: !P.B },
          { f: z => Math.hypot(1 + r * Math.cos(2 * k * z + psi), r * Math.sin(2 * k * z + psi)), c: C.accent, tiret: true, lib: 'enveloppe de E', env: true },
          { f: z => Math.hypot(1 - r * Math.cos(2 * k * z + psi), r * Math.sin(2 * k * z + psi)), c: C.accent2, tiret: true, lib: 'enveloppe de cB', env: true, off: !P.B }], ymin: -2.1, ymax: 2.1 };
      }

      I.scene3D(v, prims, T);
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText('glisser pour tourner la vue', W - 10, 8);

      // ---------- partie basse ----------
      const gy = h3 + 30, gh = H - gy - 34, gx = compact ? 44 : 60, gl = W - gx - 18;
      if(graphe && graphe.courbes){
        const G = I.graphe(T, { x: gx, y: gy, l: gl, h: gh }, { xmin: -L, xmax: L, ymin: graphe.ymin, ymax: graphe.ymax, nx: compact ? 3 : 6, ny: compact ? 2 : 4,
          fmtX: z => nb(z / lam, 1).replace('-', '−') + ' λ', fmtY: y => nb(y, 1).replace('-', '−'), titreY: graphe.titre, titreX: 'z' });
        graphe.courbes.forEach(cb => {
          if(cb.off) return;
          ctx.strokeStyle = cb.c; ctx.lineWidth = cb.tiret ? 1.4 : 2; ctx.setLineDash(cb.tiret ? [5, 4] : []);
          const tracer = sgn => { ctx.beginPath(); for(let i = 0; i <= 240; i++){ const z = -L + 2 * L * i / 240, y = sgn * cb.f(z); i ? ctx.lineTo(G.X(z), G.Y(y)) : ctx.moveTo(G.X(z), G.Y(y)); } ctx.stroke(); };
          tracer(1); if(cb.env) tracer(-1);
          ctx.setLineDash([]);
        });
        // légende (en haut à droite du graphe)
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        let ly = gy + 11;
        graphe.courbes.filter(cb => !cb.off && cb.lib).forEach(cb => {
          const tw = ctx.measureText(cb.lib).width, x2 = gx + gl - 8;
          ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x2 - tw - 30, ly - 8, tw + 34, 16); ctx.globalAlpha = 1;
          ctx.strokeStyle = cb.c; ctx.lineWidth = 2; ctx.setLineDash(cb.tiret ? [5, 4] : []);
          ctx.beginPath(); ctx.moveTo(x2 - tw - 26, ly); ctx.lineTo(x2 - tw - 6, ly); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = C.ink; ctx.fillText(cb.lib, x2, ly);
          ly += 16;
        });
      } else if(graphe && graphe.polar){
        // vue de l'observateur (z pointé vers lui) et composantes en z = 0 au cours du temps
        const g = graphe.polar, R = Math.min(gh / 2 - 4, 90), ox = gx + R + 10, oy = gy + gh / 2;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ox - R - 8, oy); ctx.lineTo(ox + R + 8, oy); ctx.moveTo(ox, oy - R - 8); ctx.lineTo(ox, oy + R + 8); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.font = 'italic 13px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('x', ox + R + 10, oy); ctx.textAlign = 'center'; ctx.fillText('y', ox, oy - R - 14);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.beginPath();
        for(let i = 0; i <= 120; i++){ const u = TAU * i / 120, x = ox + R * g.Ax / 0.85 * Math.cos(u), y = oy - R * g.Ay / 0.85 * Math.cos(u - g.phi); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]);
        const ex = g.Ax / 0.85 * Math.cos(g.w * t), ey = g.Ay / 0.85 * Math.cos(g.w * t - g.phi);
        I.fleche(ctx, ox, oy, ox + R * ex, oy - R * ey, C.accent, 2.4, 10);
        // sens de parcours : pointe sur l'ellipse, un peu en avant de l'extrémité de E
        const u1 = g.w * t + 0.55, u2 = u1 + 0.08;
        const pa = [ox + R * g.Ax / 0.85 * Math.cos(u1), oy - R * g.Ay / 0.85 * Math.cos(u1 - g.phi)], pb = [ox + R * g.Ax / 0.85 * Math.cos(u2), oy - R * g.Ay / 0.85 * Math.cos(u2 - g.phi)];
        if(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) > 0.5) I.fleche(ctx, pa[0], pa[1], pb[0], pb[1], T.chap, 1.6, 9);
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('vu par l\'observateur qui reçoit l\'onde', ox, gy + gh + 6);
        const hx = ox + R + 40, hl = W - hx - 16;
        if(hl > 120){
          const G = I.graphe(T, { x: hx, y: gy, l: hl, h: gh }, { xmin: 0, xmax: 2, ymin: -1.1, ymax: 1.1, nx: 4, ny: 2, fmtX: x => nb(x, 1) + ' T', fmtY: y => nb(y, 0).replace('-', '−'), titreY: 'Eₓ et Eᵧ en z = 0', titreX: 't' });
          [[u => g.Ax / 0.85 * Math.cos(u), C.accent], [u => g.Ay / 0.85 * Math.cos(u - g.phi), C.accent2]].forEach(([fn, c]) => {
            ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
            for(let i = 0; i <= 200; i++){ const x = 2 * i / 200, y = fn(TAU * x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
            ctx.stroke();
          });
          const tt = ((g.w * t) / TAU) % 2; ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(tt), gy); ctx.lineTo(G.X(tt), gy + gh); ctx.stroke(); ctx.setLineDash([]);
        }
      } else if(graphe && graphe.malus){
        const g = graphe.malus;
        const G = I.graphe(T, { x: gx, y: gy, l: gl, h: gh }, { xmin: 0, xmax: 180, ymin: 0, ymax: 1.05, nx: compact ? 4 : 6, ny: 2, fmtX: x => nb(x, 0) + '°', fmtY: y => nb(y, 1), titreY: 'I/I_0', titreX: 'α' });
        const c1 = a => g.nat ? 0.5 : Math.cos((a - g.th) * RAD) ** 2;
        const c2 = a => c1(a) * Math.cos((g.be - a) * RAD) ** 2;
        [[c1, C.accent, false], [c2, C.accent2, !g.ana]].forEach(([fn, c, off]) => {
          if(off) return;
          ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath();
          for(let i = 0; i <= 180; i++){ const y = fn(i); i ? ctx.lineTo(G.X(i), G.Y(y)) : ctx.moveTo(G.X(i), G.Y(y)); }
          ctx.stroke();
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(g.al), G.Y(fn(g.al)), 5, 0, TAU); ctx.fill();
        });
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
        ctx.fillStyle = C.accent; ctx.fillText('après le polariseur', gx + gl - 6, gy + 4);
        if(g.ana){ ctx.fillStyle = C.accent2; ctx.fillText('après l\'analyseur', gx + gl - 6, gy + 20); }
      }
    }
    window.drawOev = dessiner;

    // réglages, modes, rotation au glisser, animation
    document.querySelectorAll('#oev-simu [data-oev-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.oevMode;
      document.querySelectorAll('#oev-simu [data-oev-mode]').forEach(x => x.classList.toggle('active', x === b));
      Object.keys(P).length || lire();
      ['E0', 'nu', 'th', 'ry', 'phi', 'nat', 'al', 'ana', 'be', 'r', 'psi', 'sens', 'B', 'anim', 'az', 'el'].forEach(c => {
        const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none';
      });
      dessiner();
    }));
    document.querySelectorAll('#oev-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    v.attacher(canvas, () => {
      $('az').value = Math.round(v.az); $('el').value = Math.round(v.el);
      ['az', 'el'].forEach(c => $(c).dispatchEvent(new Event('input', { bubbles: true })));
    });
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    // état initial des réglages (mode « Onde plane »)
    lire();
    ['ry', 'phi', 'nat', 'al', 'ana', 'be', 'r', 'psi'].forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = 'none'; });
  })();
})();
