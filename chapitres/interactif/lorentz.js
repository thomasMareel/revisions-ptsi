/* ===== Particules chargées : force de Lorentz, 1ʳᵉ année (lorentz, préfixe lor) =====
   Schéma interactif du cours (§1 : F = q v ∧ B en 3D) et simulateur « Trajectoires de particules chargées »
   (animé) : champ magnétique seul (cercle, trois vitesses), déviation entre deux plaques (écran),
   miroir électrostatique (tir oblique contre un champ retardateur, énergies cinétique, potentielle et
   mécanique en direct), spectromètre de masse (isotopes du carbone), cyclotron, et hors programme :
   champs croisés (dérive E/B, filtre de Wien) et hélice (vitesse quelconque, vue 3D). Trajectoires exactes (solutions du cours) ;
   remplace l'ancien simulateur SVG d'index.html. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const QE = 1.602176634e-19, MP = 1.67262192e-27, ME = 9.1093837e-31, U = 1.66053907e-27;
  const PART = [['proton', QE, MP], ['électron', -QE, ME], ['particule α (He²⁺)', 2 * QE, 6.6446573e-27]];
  const moins = t => String(t).replace(/-/g, '−');
  function lg(m){
    const a = Math.abs(m);
    if(a >= 1) return nb(m, a >= 10 ? 1 : 2) + ' m';
    if(a >= 1e-2) return nb(m * 100, a >= 0.1 ? 1 : 2) + ' cm';
    if(a >= 1e-3) return nb(m * 1e3, 2) + ' mm';
    if(a >= 1e-6) return nb(m * 1e6, a >= 1e-4 ? 0 : 1) + ' µm';
    return I.sci(m, 2) + ' m';
  }
  const eV = j => { const e = j / QE; return e >= 1e6 ? nb(e / 1e6, 2) + ' MeV' : e >= 1e3 ? nb(e / 1e3, 2) + ' keV' : nb(e, 1) + ' eV'; };
  const duree = s => s >= 1e-3 ? nb(s * 1e3, 2) + ' ms' : s >= 1e-6 ? nb(s * 1e6, 2) + ' µs' : s >= 1e-9 ? nb(s * 1e9, 2) + ' ns' : nb(s * 1e12, 1) + ' ps';

  /* ================= Schéma du cours ================= */

  /* §1 — force magnétique F = q v ∧ B : orthogonale à v et à B, nulle si v est parallèle à B */
  I.figure('lor-force', {
    titre: 'Force magnétique F = q v ∧ B sur une particule chargée : trièdre direct (v, B, F) pour q > 0',
    vue: [560, 330], vueEtroite: [360, 330],
    troisD: { az: -30, el: 22, f: 110, fEtroit: 74 },
    reglages: [
      { id: 'th', lib: 'Angle entre v et B', min: 0, max: 180, pas: 1, val: 90, fmt: v => nb(v, 0) + '°' },
      { id: 'q', lib: 'Charge', type: 'choix', options: [['1', 'q > 0 (proton)'], ['-1', 'q < 0 (électron)']], val: '1' }
    ],
    dessiner(f){
      const { P } = f, th = P.th * RAD, s = +P.q, prims = [];
      // B selon +y (vertical), v dans le plan (x, y) faisant l'angle θ avec B
      const B = [0, 1.1, 0], v = [1.1 * Math.sin(th), 1.1 * Math.cos(th), 0];
      // v ∧ B = (v_y B_z − v_z B_y, v_z B_x − v_x B_z, v_x B_y − v_y B_x) = (0, 0, v_x B_y)
      const F = [0, 0, s * v[0] * B[1] / 1.1];
      prims.push({ k: 'seg', a: [-1.4, 0, 0], b: [1.5, 0, 0], c: 'axis', l: 1, fleche: true }, { k: 'txt', p: [1.6, 0, 0], t: 'x', c: 'muted', it: true });
      prims.push({ k: 'seg', a: [0, 0, -1.3], b: [0, 0, 1.4], c: 'axis', l: 1, fleche: true }, { k: 'txt', p: [0, 0, 1.52], t: 'z', c: 'muted', it: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: B, c: 'green', l: 3, fleche: true, tete: 12, dz: 0.2 }, { k: 'txt', p: [0.08, 1.22, 0], t: 'B', c: 'green', gras: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: v, c: 'accent2', l: 3, fleche: true, tete: 12, dz: 0.2 }, { k: 'txt', p: [v[0] * 1.12 + 0.05, v[1] * 1.12, 0], t: 'v', c: 'accent2', gras: true });
      if(Math.abs(F[2]) > 0.02) prims.push({ k: 'seg', a: [0, 0, 0], b: F, c: 'accent', l: 3.4, fleche: true, tete: 12, dz: 0.3 }, { k: 'txt', p: [0.08, 0.1, F[2] * 1.12], t: 'F', c: 'accent', gras: true });
      // angle θ entre v et B
      const arc = []; for(let i = 0; i <= 24; i++){ const a = th * i / 24; arc.push([0.4 * Math.sin(a), 0.4 * Math.cos(a), 0]); }
      if(th > 0.05) prims.push({ k: 'ligne', pts: arc, c: 'muted', l: 1 }, { k: 'txt', p: [0.5 * Math.sin(th / 2), 0.5 * Math.cos(th / 2), 0], t: 'θ', c: 'muted', it: true });
      prims.push({ k: 'pt', p: [0, 0, 0], r: 5, c: s > 0 ? 'accent' : 'accent2' });
      f.scene(prims);
      const sn = Math.sin(th);
      I.texte(f.svg, 12, 22, 'F = |q| v B sin θ = ' + nb(Math.abs(sn) < 1e-9 ? 0 : sn, 2) + ' × |q| v B', { class: 'lab-b' });
      I.texte(f.svg, 12, 40, sn < 0.02 ? 'v parallèle à B : aucune force magnétique' : (s > 0 ? 'q > 0 : F dans le sens de v ∧ B' : 'q < 0 : F opposée à v ∧ B'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('lor-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'B', t = 0;
    const P = {};
    const v3 = I.vue3D({ az: -38, el: 20, f: 120, D: 9 });
    const CTRL = {
      B: ['part', 'v0', 'B', 'trois', 'anim'],
      E: ['part', 'v0', 'Ud', 'anim'],
      miroir: ['part', 'Ec', 'be', 'Ur', 'anim'],
      spectro: ['Ua', 'B', 'anim'],
      cyclo: ['B', 'Uc', 'Rm', 'anim'],
      EB: ['part', 'v0', 'B', 'E', 'anim'],
      helice: ['part', 'v0', 'B', 'al', 'anim']
    };
    const TOUS = ['part', 'v0', 'B', 'trois', 'Ud', 'Ec', 'be', 'Ur', 'Ua', 'Uc', 'Rm', 'E', 'al', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('v0-val').textContent = nb(P.v0, 2) + ' × 10⁶ m/s';
      $('B-val').textContent = nb(P.B, 2) + ' T';
      $('Ud-val').textContent = nb(P.Ud, 0) + ' V';
      $('Ec-val').textContent = nb(P.Ec, 0) + ' eV';
      $('be-val').textContent = nb(P.be, 0) + '°';
      $('Ur-val').textContent = nb(P.Ur, 0) + ' V';
      $('Ua-val').textContent = nb(P.Ua, 1) + ' kV';
      $('Uc-val').textContent = nb(P.Uc, 0) + ' kV';
      $('Rm-val').textContent = nb(P.Rm, 0) + ' cm';
      $('E-val').textContent = nb(P.E, 0) + ' kV/m';
      $('al-val').textContent = nb(P.al, 0) + '°';
      ['trois', 'anim'].forEach(k => { $(k + '-val').textContent = P[k] ? 'oui' : 'non'; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // repère du monde (m) → écran : centre (ox, oy), échelle k (px/m), y vers le haut
    function cadre(W, H, xmin, xmax, ymin, ymax, marge){
      marge = marge || 40;
      const k = Math.min((W - 2 * marge) / (xmax - xmin), (H - 2 * marge) / (ymax - ymin));
      const ox = W / 2 - k * (xmin + xmax) / 2, oy = H / 2 + k * (ymin + ymax) / 2;
      return { k, X: x => ox + k * x, Y: y => oy - k * y };
    }
    // champ B sortant (⊙) en fond, et barre d'échelle
    function fondB(ctx, C, W, H, pas){
      ctx.strokeStyle = C.muted; ctx.fillStyle = C.muted; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
      for(let x = pas / 2; x < W; x += pas) for(let y = pas / 2; y < H; y += pas){ ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    function echelle(ctx, C, W, H, k){
      const brut = 90 / k, p = Math.pow(10, Math.floor(Math.log10(brut))), L = [1, 2, 5, 10].map(m => m * p).filter(x => x <= brut).pop() || p, l = L * k;
      const x1 = W - 16, x0 = x1 - l, y = H - 14;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - 4); ctx.lineTo(x0, y + 4); ctx.moveTo(x1, y - 4); ctx.lineTo(x1, y + 4); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(lg(L), (x0 + x1) / 2, y - 5);
    }
    function trace(ctx, pts, c, l, tiret){
      ctx.strokeStyle = c; ctx.lineWidth = l || 2.4; ctx.setLineDash(tiret ? [6, 5] : []); ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
    }
    function point(ctx, x, y, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); }
    function lib(ctx, C, x, y, txt, c, al){
      ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y);
    }
    function note(ctx, C, x, y, txt){ ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(txt, x, y); }
    // vecteurs vitesse et force sur la particule (longueurs en pixels, directions données)
    function vecteurs(ctx, C, x, y, vx, vy, fx, fy){
      const nv = Math.hypot(vx, vy), nf = Math.hypot(fx, fy);
      if(nv > 0) { I.fleche(ctx, x, y, x + 40 * vx / nv, y - 40 * vy / nv, C.accent2, 2.2, 9); lib(ctx, C, x + 48 * vx / nv, y - 48 * vy / nv, 'v', C.accent2, 'center'); }
      if(nf > 0) { I.fleche(ctx, x, y, x + 32 * fx / nf, y - 32 * fy / nf, C.accent, 2.2, 9); lib(ctx, C, x + 40 * fx / nf, y - 40 * fy / nf, 'F', C.accent, 'center'); }
    }
    // temps d'affichage : un tour de cyclotron en ≈ 3 s (le mouvement réel est bien plus rapide)
    const PHASE = () => TAU * t / 3;

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      canvas.style.touchAction = mode === 'helice' ? 'none' : 'pan-y';
      canvas.style.cursor = mode === 'helice' ? 'grab' : 'default';
      const [nom, q, m] = PART[P.part] || PART[0], aq = Math.abs(q), v0 = P.v0 * 1e6, B = P.B;
      const w = q * B / m;                                                               // pulsation cyclotron signée

      if(mode === 'B'){
        const R = m * v0 / (aq * B), n = P.trois ? 3 : 1, Rm = n * R;
        // départ en O vers +x ; centre en (0, −v₀/ω) : q > 0 tourne dans le sens horaire (B sortant)
        const F = cadre(W, H, -Rm * 1.15, Rm * 1.15, -2.2 * Rm - Rm * 0.1, Rm * 0.25 + Rm * 0.1, 46);
        fondB(ctx, C, W, H, 64);
        for(let j = n; j >= 1; j--){
          const r = j * R * Math.sign(w), pts = [];
          for(let i = 0; i <= 160; i++){ const a = TAU * i / 160; pts.push([F.X(r * Math.sin(a)), F.Y(r * (Math.cos(a) - 1))]); }
          trace(ctx, pts, j === 1 ? T.chap : C.muted, j === 1 ? 2.6 : 1.6, j !== 1);
          if(j > 1) lib(ctx, C, F.X(0) + 8, F.Y(-2 * r) + (w > 0 ? 10 : -10), j + 'v₀', C.muted);
        }
        // x = (v₀/ω) sin ωt, y = (v₀/ω)(cos ωt − 1) avec ωt = sg·φ (φ : phase affichée, croissante)
        const ph = PHASE(), sg = Math.sign(w), px = R * Math.sin(ph), py = sg * R * (Math.cos(ph) - 1);
        const vx = Math.cos(ph), vy = -sg * Math.sin(ph);
        // F = q v ∧ B, B = B e_z : (q B v_y, −q B v_x)
        const fx = Math.sign(q) * vy, fy = -Math.sign(q) * vx;
        point(ctx, F.X(px), F.Y(py), T.chap);
        vecteurs(ctx, C, F.X(px), F.Y(py), vx, vy, fx, fy);
        dessiner.etat = { mode, R, centreY: -sg * R, sens: sg > 0 ? 'horaire' : 'trigonométrique', Rpx: R * F.k };
        note(ctx, C, 10, 8, 'B uniforme sortant (⊙) · ' + nom + ' · sens ' + (w > 0 ? 'horaire' : 'trigonométrique'));
        if(P.trois) note(ctx, C, 10, 26, 'tirets : 2v₀ et 3v₀, même période');
        echelle(ctx, C, W, H, F.k);
        const Tp = TAU / Math.abs(w);
        badge('Cercle parcouru à vitesse constante : R = mv₀/(|q|B)');
        info([['Rayon R = mv₀/(|q|B)', lg(R)], ['Pulsation cyclotron ω_c = |q|B/m', I.sci(Math.abs(w), 3) + ' rad/s'], ['Période T = 2πm/(|q|B) (indépendante de v₀)', duree(Tp)],
          ['Énergie cinétique (constante)', eV(0.5 * m * v0 * v0)], ['Force magnétique |q|v₀B', I.sci(aq * v0 * B, 2) + ' N']]);
      }

      if(mode === 'E'){
        // plaques de longueur L, écartées de d, tension U_d ; écran à D de la sortie (oscilloscope)
        const L = 0.08, d = 0.02, D = 0.20, E = P.Ud / d, a = q * E / m;             // accélération signée selon +y (E vers +y)
        // échelles différentes : x de −2 cm à l'écran, y de ±1,6 cm (plaques à ±1 cm), d'où une dilatation verticale
        const mx = 30, kx = (W - 2 * mx) / (L + D + 0.03), ky = (H - 2 * mx) / 0.032;
        const F = { k: kx, X: x => mx + (x + 0.02) * kx, Y: y => H / 2 - y * ky };
        const dil = Math.round(ky / kx);
        const ax = F.X(0), bx = F.X(L);
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.5;
        ctx.fillRect(ax, F.Y(d / 2) - 6, bx - ax, 6); ctx.fillRect(ax, F.Y(-d / 2), bx - ax, 6); ctx.globalAlpha = 1;
        lib(ctx, C, ax, F.Y(d / 2) - 14, '−', C.ink); lib(ctx, C, ax, F.Y(-d / 2) + 16, '+', C.ink);
        I.fleche(ctx, (ax + bx) / 2 + 40, F.Y(-d / 2) - 4, (ax + bx) / 2 + 40, F.Y(d / 2) + 6, C.green, 2, 9); lib(ctx, C, (ax + bx) / 2 + 48, F.Y(0) - 14, 'E', C.green);
        ctx.fillStyle = C.ink; ctx.fillRect(F.X(L + D) - 2, F.Y(0.015), 4, F.Y(-0.015) - F.Y(0.015)); note(ctx, C, F.X(L + D) - 44, F.Y(0.015) - 18, 'écran');
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(F.X(-0.02), F.Y(0)); ctx.lineTo(F.X(L + D), F.Y(0)); ctx.stroke(); ctx.setLineDash([]);
        // trajectoire : parabole y = a x²/(2 v₀²) entre les plaques, droite ensuite (ou impact sur une plaque)
        const pts = []; let touche = null;
        for(let i = 0; i <= 200; i++){
          const x = L * i / 200, y = 0.5 * a * (x / v0) ** 2;
          if(Math.abs(y) >= d / 2){ touche = x; pts.push([F.X(x), F.Y(Math.sign(y) * d / 2)]); break; }
          pts.push([F.X(x), F.Y(y)]);
        }
        const yL = 0.5 * a * (L / v0) ** 2, pente = a * L / (v0 * v0), yE = yL + pente * D, ybord = 0.015;
        // après les plaques : droite jusqu'à l'écran, ou jusqu'au bord du dessin si elle en sort avant
        const xfin = touche !== null ? touche : (Math.abs(yE) <= ybord ? L + D : L + (Math.sign(pente) * ybord - yL) / pente);
        if(touche === null) pts.push([F.X(xfin), F.Y(yL + pente * (xfin - L))]);
        trace(ctx, [[F.X(-0.02), F.Y(0)], [F.X(0), F.Y(0)]], T.chap, 2.6);
        trace(ctx, pts, T.chap, 2.6);
        // particule animée (vitesse horizontale constante v₀ : même allure à l'écran)
        const xa = ((t / 3) % 1) * xfin, ya = xa <= L ? 0.5 * a * (xa / v0) ** 2 : yL + pente * (xa - L);
        point(ctx, F.X(xa), F.Y(ya), T.chap);
        dessiner.etat = { mode, yL: touche === null ? yL : Math.sign(a) * d / 2, touche, pente };
        note(ctx, C, 10, 8, nom + ' · plaques de 8 cm écartées de 2 cm · écran à 20 cm · échelle verticale × ' + dil);
        echelle(ctx, C, W, H, F.k);
        badge(touche === null ? 'Parabole entre les plaques, puis droite : y(L) = qEL²/(2mv₀²)' : 'La particule heurte une plaque : v₀ trop faible', touche === null ? '' : 'critique');
        info([['Champ E = U/d', I.sci(E, 2) + ' V/m'], ['Déviation à la sortie y(L)', touche === null ? moins(lg(yL)) : '— (impact à x = ' + lg(touche) + ')'],
          ['Angle de sortie', touche === null ? moins(nb(Math.atan(pente) / RAD, 2)) + '°' : '—'], ['Déviation sur l\'écran', touche === null ? moins(lg(yE)) : '—'],
          ['Durée de traversée L/v₀', duree(L / v0)]]);
      }

      if(mode === 'miroir'){
        // grille au potentiel 0 en y = 0, plaque en y = d portée au potentiel qui repousse la particule
        // (−U pour une charge négative, +U pour une positive) : champ uniforme E = U/d, force |q|E vers la grille
        const d = 0.02, Ec0 = P.Ec * QE, be = P.be * RAD, Ur = P.Ur, E = Ur / d, a = aq * E / m;
        const v0m = Math.sqrt(2 * Ec0 / m), vx = v0m * Math.cos(be), vy0 = v0m * Math.sin(be);
        const EcN = Ec0 * Math.sin(be) ** 2, EpPl = aq * Ur, renvoie = EcN < EpPl;    // énergie « normale » et énergie potentielle sur la plaque
        const ymax = EcN / (aq * E);
        const tfin = renvoie ? 2 * vy0 / a : (vy0 - Math.sqrt(Math.max(0, vy0 * vy0 - 2 * a * d))) / a, xfin = vx * tfin;
        const pos = s => [vx * s, vy0 * s - 0.5 * a * s * s];
        // partie haute : trajectoire ; partie basse : barres d'énergie
        const Ht = Math.round(H * (compact ? 0.56 : 0.6)), mg = compact ? 18 : 34;
        const X = Math.max(0.06, 1.12 * xfin), xmin = -0.1 * X, xmax = 1.04 * X, ymin = -0.32 * d, ymaxC = 1.2 * d;
        const k = Math.min((W - 2 * mg) / (xmax - xmin), (Ht - 40) / (ymaxC - ymin)), kx = k, ky = Math.max(k, 80 / d), dil = ky / kx;
        const ox = W / 2 - kx * (xmin + xmax) / 2, oy = 22 + (Ht - 22) / 2 + ky * (ymin + ymaxC) / 2;
        const Xp = x => ox + kx * x, Yp = y => oy - ky * y;
        // plaque (en haut) et grille (en bas, tirets)
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.16; ctx.fillRect(Xp(xmin), Yp(d) - 10, Xp(xmax) - Xp(xmin), 10); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Xp(xmin), Yp(d)); ctx.lineTo(Xp(xmax), Yp(d)); ctx.stroke();
        ctx.lineWidth = 1.6; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(Xp(xmin), Yp(0)); ctx.lineTo(Xp(xmax), Yp(0)); ctx.stroke(); ctx.setLineDash([]);
        note(ctx, C, Xp(xmax) - (compact ? 150 : 210), Yp(d) - 28, 'plaque au potentiel ' + (q < 0 ? '−' : '+') + nb(Ur, 0) + ' V');
        note(ctx, C, Xp(xfin / 2) + 8, Yp(0) + 6, 'grille, 0 V');
        // champ E (de la plus haute vers la plus basse tension) et force (vers la grille)
        const xe = Xp(xmin) + 18, haut = q < 0;
        I.fleche(ctx, xe, haut ? Yp(0) - 6 : Yp(d) + 6, xe, haut ? Yp(d) + 8 : Yp(0) - 8, C.green, 2, 9);
        lib(ctx, C, xe + 9, Yp(d / 2), 'E', C.green);
        // trajectoire : arrivée rectiligne, parabole, puis départ rectiligne (champ nul sous la grille) ou impact
        const ent = 0.07 * X, pts = [[Xp(-ent * Math.cos(be)), Yp(-ent * Math.sin(be))]];
        for(let i = 0; i <= 200; i++){ const p = pos(tfin * i / 200); pts.push([Xp(p[0]), Yp(p[1])]); }
        if(renvoie) pts.push([Xp(xfin + ent * Math.cos(be)), Yp(-ent * Math.sin(be))]);
        trace(ctx, pts, T.chap, 2.6);
        if(renvoie){
          const xa = vx * tfin / 2;
          ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(Xp(xa), Yp(0)); ctx.lineTo(Xp(xa), Yp(ymax)); ctx.stroke(); ctx.setLineDash([]);
          // « y_max » à gauche du pointillé (la force est dessinée à droite, au sommet)
          ctx.font = '500 11px "Source Serif 4", Georgia, serif'; const wm = ctx.measureText('max').width, yl = Yp(ymax * 0.3);
          ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          __grandeur(ctx, 'y', Xp(xa) - 9 - wm, yl, 15);
          ctx.textAlign = 'left'; ctx.font = '500 11px "Source Serif 4", Georgia, serif'; ctx.fillText('max', Xp(xa) - 8 - wm, yl + 4);
        } else {
          ctx.strokeStyle = C.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(Xp(xfin) - 7, Yp(d) - 7); ctx.lineTo(Xp(xfin) + 7, Yp(d) + 7); ctx.moveTo(Xp(xfin) - 7, Yp(d) + 7); ctx.lineTo(Xp(xfin) + 7, Yp(d) - 7); ctx.stroke();
        }
        point(ctx, Xp(0), Yp(0), C.ink);
        lib(ctx, C, Xp(0) + 8, Yp(0) + 14, 'O', C.ink);
        // particule à l'instant affiché (immobile au sommet si l'animation est coupée)
        const sA = P.anim ? ((t / 3) % 1) * tfin : (renvoie ? tfin / 2 : tfin), pA = pos(sA), vyA = vy0 - a * sA;
        point(ctx, Xp(pA[0]), Yp(pA[1]), T.chap);
        vecteurs(ctx, C, Xp(pA[0]), Yp(pA[1]), vx, vyA * dil, 0, -1);
        note(ctx, C, 10, 6, nom + ' · d = 2 cm' + (dil > 1.05 ? ' · échelle verticale × ' + nb(dil, dil < 10 ? 1 : 0) : ''));
        // barres d'énergie à l'instant affiché (en eV) : Ec + qV = Ec0
        const EpA = Math.min(EpPl, Math.max(0, aq * E * pA[1])), EcA = Ec0 - EpA, Emx = Math.max(Ec0, EpPl) * 1.04;
        const bx0 = compact ? 56 : 128, bx1 = W - (compact ? 74 : 110), lb = bx1 - bx0, y0b = Ht + (compact ? 34 : 40), pasb = Math.max(36, Math.min(64, (H - Ht - 60) / 2.6));
        ctx.strokeStyle = C.muted; ctx.globalAlpha = 0.4; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, Ht); ctx.lineTo(W, Ht); ctx.stroke(); ctx.globalAlpha = 1;
        note(ctx, C, 10, Ht + 6, compact ? 'énergies (eV) à l\'instant affiché' : 'énergies à l\'instant affiché : cinétique + potentielle = constante');
        [['E_c', EcA, T.chap], ['E_p = qV', EpA, C.accent], ['E_m', EcA + EpA, C.green]].forEach(([nm, val, c], i) => {
          const yb = y0b + i * pasb;
          ctx.fillStyle = C.muted; ctx.globalAlpha = 0.14; ctx.fillRect(bx0, yb - 9, lb, 18); ctx.globalAlpha = 1;
          ctx.fillStyle = c; ctx.fillRect(bx0, yb - 9, lb * Math.max(0, val) / Emx, 18);
          ctx.fillStyle = c; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; __grandeur(ctx, compact && i === 1 ? 'E_p' : nm, bx0 - 8, yb, 15);
          lib(ctx, C, bx1 + 8, yb, nb(val / QE, 0) + ' eV', C.ink);
        });
        // repères : énergie potentielle sur la plaque |q|U, énergie « normale » E_c0 sin²β
        const xr1 = bx0 + lb * EpPl / Emx, yb1 = y0b + pasb;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xr1, yb1 - 14); ctx.lineTo(xr1, yb1 + 14); ctx.stroke();
        note(ctx, C, Math.min(xr1 - 30, bx1 - 70), yb1 + 13, '|q|U (plaque)');
        dessiner.etat = { mode, renvoie, ymax, xr: renvoie ? xfin : null, impact: renvoie ? null : xfin, tfin };
        badge(renvoie ? 'Renvoyée vers la grille : |q|U dépasse l\'énergie cinétique « normale », parabole' : 'La particule atteint la plaque : |q|U trop faible', renvoie ? '' : 'critique');
        info([['Champ E = U/d', I.sci(E, 2) + ' V/m'], ['E_c0 sin²β ; |q|U', nb(EcN / QE, 0) + ' eV ; ' + nb(EpPl / QE, 0) + ' eV'],
          renvoie ? ['Hauteur maximale y_max = E_c0 sin²β/(|q|E)', lg(ymax)] : ['Hauteur maximale', 'plaque atteinte (d = 2 cm)'],
          renvoie ? ['Point de retour x_r = 2E_c0 d sin 2β/(|q|U)', lg(xfin)] : ['Impact sur la plaque à x =', lg(xfin)],
          ['Durée dans le champ (dépend de m)', duree(tfin)]]);
      }

      if(mode === 'spectro'){
        // ions ¹²C⁺, ¹³C⁺, ¹⁴C⁺ accélérés sous U, puis demi-cercles dans B (sortant) ; impacts à 2R de la fente
        const Ua = P.Ua * 1e3, ions = [[12, T.chap], [13, C.accent2], [14, C.green]];
        const R = ions.map(([A]) => Math.sqrt(2 * A * U * Ua / QE) / B);
        const Rmx = Math.max(...R);
        const F = cadre(W, H, -0.25 * Rmx, 2.15 * Rmx, -0.35 * Rmx, 1.15 * Rmx, 40);
        // région de champ : y > 0 (au-dessus de la fente)
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.08; ctx.fillRect(0, 0, W, F.Y(0)); ctx.globalAlpha = 1;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, F.Y(0)); ctx.clip(); fondB(ctx, C, W, F.Y(0), 64); ctx.restore();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(F.X(-0.25 * Rmx), F.Y(0)); ctx.lineTo(F.X(2.15 * Rmx), F.Y(0)); ctx.stroke();
        // trajet rectiligne d'arrivée, puis demi-cercle (q > 0, B sortant : sens horaire vu de +z ; entrée vers +y, centre à droite)
        trace(ctx, [[F.X(0), F.Y(-0.33 * Rmx)], [F.X(0), F.Y(0)]], C.ink, 2);
        const ph = (PHASE() / 2) % Math.PI;
        ions.forEach(([A, c], i) => {
          const r = R[i], pts = [];
          for(let j = 0; j <= 90; j++){ const a = Math.PI * j / 90; pts.push([F.X(r - r * Math.cos(a)), F.Y(r * Math.sin(a))]); }
          trace(ctx, pts, c, 2.4);
          ctx.fillStyle = c; ctx.fillRect(F.X(2 * r) - 3, F.Y(0), 6, 10);
          lib(ctx, C, F.X(2 * r), F.Y(0) + 22 + 15 * i, ({ 12: '¹²', 13: '¹³', 14: '¹⁴' })[A] + 'C⁺', c, 'center');
          point(ctx, F.X(r - r * Math.cos(ph)), F.Y(r * Math.sin(ph)), c);
        });
        note(ctx, C, 10, 8, 'ions carbone accélérés sous U, puis B sortant (⊙) au-dessus de la fente');
        echelle(ctx, C, W, H, F.k);
        dessiner.etat = { mode, R: R.slice() };
        badge('R = √(2mU/q)/B : les isotopes lourds tournent plus large');
        const v12 = Math.sqrt(2 * QE * Ua / (12 * U));
        info([['Vitesse des ions ¹²C⁺ √(2qU/m)', I.sci(v12, 3) + ' m/s'], ['Rayon pour ¹²C⁺', lg(R[0])], ['Rayon pour ¹⁴C⁺', lg(R[2])],
          ['Écart des impacts ¹²C⁺ – ¹³C⁺ (2R₁₃ − 2R₁₂)', lg(2 * (R[1] - R[0]))], ['Écart des impacts ¹²C⁺ – ¹⁴C⁺', lg(2 * (R[2] - R[0]))]]);
      }

      if(mode === 'cyclo'){
        // proton ; rayon d'extraction R_max ; gain qU à chaque traversée de l'intervalle (supposé étroit)
        const Rm = P.Rm / 100, Uc = P.Uc * 1e3, Emax = (QE * B * Rm) ** 2 / (2 * MP), N = Math.max(1, Math.floor(Emax / (QE * Uc)));
        const fc = QE * B / (TAU * MP), gap = Rm * 0.04;
        const F = cadre(W, H, -Rm * 1.12, Rm * 1.12, -Rm * 1.12, Rm * 1.12, 26);
        fondB(ctx, C, W, H, 64);
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.14;
        ctx.beginPath(); ctx.arc(F.X(gap / 2), F.Y(0), Rm * F.k, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(F.X(-gap / 2), F.Y(0), Rm * F.k, Math.PI / 2, 3 * Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        // demi-cercles successifs, de rayon r_k = √(2k m U/q)/B après k traversées ; sens horaire (q > 0, B sortant) :
        // dans D₁ (droite), de haut en bas ; dans D₂ (gauche), de bas en haut ; diamètres sur la fente (axe vertical)
        const rk = k => Math.sqrt(2 * k * MP * Uc / QE) / B;
        const tracer = Math.min(N, 400), semi = [];
        let ys = 0;
        for(let k = 1; k <= tracer; k++){ const r = rk(k), imp = k % 2 === 1; semi.push({ r, imp, yc: imp ? ys - r : ys + r }); ys += imp ? -2 * r : 2 * r; }
        const ptSemi = (sm, fr) => { const a = sm.imp ? Math.PI / 2 - Math.PI * fr : -Math.PI / 2 - Math.PI * fr; return [F.X(sm.r * Math.cos(a) + (sm.imp ? gap / 2 : -gap / 2)), F.Y(sm.yc + sm.r * Math.sin(a))]; };
        ctx.strokeStyle = T.chap; ctx.lineWidth = tracer > 60 ? 0.8 : 1.6; ctx.beginPath();
        semi.forEach((sm, i) => { for(let j = 0; j <= 30; j++){ const p = ptSemi(sm, j / 30); (i === 0 && j === 0) ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } });
        ctx.stroke();
        // particule : chaque demi-tour dure le même temps à l'écran (isochronisme)
        const dem = t / 0.4, sm = semi[Math.floor(dem) % semi.length], pp = ptSemi(sm, dem % 1);
        point(ctx, pp[0], pp[1], C.accent);
        dessiner.etat = { mode, N, fc, Emax };
        lib(ctx, C, F.X(Rm * 0.55), F.Y(Rm * 0.9), 'D₁', C.ink, 'center'); lib(ctx, C, F.X(-Rm * 0.55), F.Y(Rm * 0.9), 'D₂', C.ink, 'center');
        note(ctx, C, 10, 8, 'proton · B sortant (⊙) · tension alternative à la fréquence cyclotron entre les D');
        if(N > tracer) note(ctx, C, 10, 26, 'trajectoire réduite aux ' + tracer + ' premiers demi-tours sur ' + N);
        echelle(ctx, C, W, H, F.k);
        badge('Isochronisme : chaque demi-tour dure πm/(qB), quelle que soit la vitesse');
        info([['Fréquence cyclotron f_c = qB/(2πm)', nb(fc / 1e6, 2) + ' MHz'], ['Énergie de sortie q²B²R²/(2m)', eV(Emax)], ['Nombre de traversées ≈ E/(qU)', String(N) + ' (≈ ' + Math.round(N / 2) + ' tours)'],
          ['Vitesse de sortie', I.sci(Math.sqrt(2 * Emax / MP), 3) + ' m/s (' + nb(100 * Math.sqrt(2 * Emax / MP) / 299792458, 1) + ' % de c)'], ['Durée d\'un demi-tour πm/(qB)', duree(Math.PI * MP / (QE * B))]]);
      }

      if(mode === 'EB'){
        // E = E e_y, B = B e_z : dérive v_d = E/B selon e_x + cercle (solution exacte)
        const E = P.E * 1e3, vd = E / B, w0 = v0 - vd, Tp = TAU / Math.abs(w);
        const tmax = 3 * Tp, pos = s => [vd * s + (w0 / w) * Math.sin(w * s), (w0 / w) * (Math.cos(w * s) - 1)];
        const pts = []; let xmax = 0, ymin = 0, ymax = 0;
        for(let i = 0; i <= 600; i++){ const p = pos(tmax * i / 600); pts.push(p); xmax = Math.max(xmax, p[0]); ymin = Math.min(ymin, p[1]); ymax = Math.max(ymax, p[1]); }
        const ext = Math.max(xmax, 1e-9), hy = Math.max(ymax - ymin, ext * 0.25);
        const F = cadre(W, H, -ext * 0.04, ext * 1.04, Math.min(ymin, -hy * 0.6), Math.max(ymax, hy * 0.6), 40);
        fondB(ctx, C, W, H, 64);
        I.fleche(ctx, W - 36, H / 2 + 50, W - 36, H / 2 - 50, C.green, 2, 9); lib(ctx, C, W - 28, H / 2 - 40, 'E', C.green);
        trace(ctx, [[F.X(0), F.Y(0)], [F.X(ext), F.Y(0)]], C.muted, 1.4, true);
        trace(ctx, pts.map(p => [F.X(p[0]), F.Y(p[1])]), T.chap, 2.6);
        const s = (t / 9) % 1 * tmax, p = pos(s), vx = vd + w0 * Math.cos(w * s), vy = -w0 * Math.sin(w * s);
        const fx = q * (vy * B), fy = q * (E - vx * B);
        point(ctx, F.X(p[0]), F.Y(p[1]), T.chap);
        vecteurs(ctx, C, F.X(p[0]), F.Y(p[1]), vx, vy, fx, fy);
        const rel = Math.abs(w0) / vd < 0.02 ? 'egal' : (v0 < vd ? 'moins' : 'plus');
        dessiner.etat = { mode, rel, vd, ecart: Math.max(...pts.map(p => Math.abs(p[1]))), sens: Math.sign(w) };
        note(ctx, C, 10, 8, nom + ' · E ⟂ B · tirets : trajectoire d\'une particule de vitesse E/B (non déviée)');
        echelle(ctx, C, W, H, F.k);
        badge(rel === 'egal' ? 'v₀ = E/B : forces opposées, trajet rectiligne (filtre de Wien) · hors programme' : 'Dérive à la vitesse E/B et rotation : cycloïde · hors programme', 'critique');
        info([['Vitesse sélectionnée E/B', I.sci(vd, 3) + ' m/s'], ['Vitesse initiale v₀', I.sci(v0, 3) + ' m/s'], ['Force à l\'entrée q(E − v₀B)', moins(I.sci(q * (E - v0 * B), 2)) + ' N (selon y)'],
          ['Période de la rotation 2πm/(|q|B)', duree(Tp)], ['Écart maximal à l\'axe 2|v₀ − E/B|/ω_c', lg(2 * Math.abs(w0 / w))]]);
      }

      if(mode === 'helice'){
        // B = B e_x ; v₀ à l'angle α de B : v∥ = v₀ cos α, v⊥ = v₀ sin α ; hélice d'axe parallèle à B
        const al = P.al * RAD, vp = v0 * Math.cos(al), vt = v0 * Math.sin(al), R = m * vt / (aq * B), Tp = TAU / Math.abs(w), pas = vp * Tp;
        const tours = 3, ext = Math.max(Math.abs(pas) * tours, 4 * R, 1e-12), k = 2.6 / ext;           // monde du moteur : longueur ≈ 2,6
        v3.cx = W / 2; v3.cy = H / 2; v3.f = Math.min(W, H) / 2.6;
        const prims = [];
        const pos = s => [vp * s, (vt / w) * Math.sin(w * s), (vt / w) * (Math.cos(w * s) - 1)];
        const M = p => [(p[0] * k) - 1.3, p[1] * k, (p[2] - (-vt / w)) * k];
        prims.push({ k: 'seg', a: [-1.6, 0, 0], b: [1.7, 0, 0], c: 'green', l: 2, fleche: true, tete: 10 }, { k: 'txt', p: [1.8, 0.05, 0], t: 'B', c: 'green', gras: true });
        const pts = []; for(let i = 0; i <= 480; i++) pts.push(M(pos(tours * Tp * i / 480)));
        prims.push({ k: 'ligne', pts, c: 'chap', l: 2.4 });
        const s = (t / 3 % tours) * Tp, p = M(pos(s));
        prims.push({ k: 'pt', p, r: 6, c: 'accent' });
        I.scene3D(v3, prims, T);
        dessiner.etat = { mode, R, pas, sens: Math.sign(w) };
        note(ctx, C, 10, 8, nom + ' · glisser pour tourner la vue · hors programme en PTSI');
        badge('Hélice d\'axe parallèle à B · hors programme', 'critique');
        info([['Rayon R = mv⊥/(|q|B)', lg(R)], ['Pas p = 2πmv∥/(|q|B)', lg(Math.abs(pas))], ['Composantes v∥ ; v⊥', I.sci(vp, 2) + ' ; ' + I.sci(vt, 2) + ' m/s'],
          ['Période (indépendante de α)', duree(Tp)], ['Énergie cinétique (constante)', eV(0.5 * m * v0 * v0)]]);
      }
    }
    window.lorDraw = dessiner;

    document.querySelectorAll('#lor-simu [data-lor-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.lorMode; t = 0;
      document.querySelectorAll('#lor-simu [data-lor-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#lor-simu .sim-controls input, #lor-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    v3.attacher(canvas, () => { if(mode === 'helice') dessiner(); }, { horizontalSeul: true });
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
