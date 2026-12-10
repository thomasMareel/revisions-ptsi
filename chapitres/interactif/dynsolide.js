/* ===== Dynamique du solide, 1ʳᵉ année (dynsolide, préfixe dyn) =====
   Simulateur « Dynamique d'un solide en rotation », trois cas :
   - mouvement imposé : la barrière levante de l'exercice « Concours PT » s'ouvre de 90° selon une loi
     en trapèze ; couple moteur C = J_O ω̇ + K cos θ et action du pivot m Γ(G) + m g (§8, §9) ;
   - mouvement libre : barre homogène suspendue à la distance a de son centre (pendule pesant composé) ;
     période des petites oscillations, période exacte (intégrale elliptique), non-isochronisme, frottement
     visqueux, action du pivot (§8, §12) ;
   - rouler ou glisser : cylindre plein, anneau ou sphère sur un plan incliné (§10, vu en 2ᵉ année).
   Ordinateur : la scène à gauche, deux graphes à droite ; téléphone : la scène et le graphe principal.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, g = 9.81, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const $ = id => document.getElementById('dyn-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  // aucune action au glisser sur cette toile : le doigt fait défiler la page
  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'default';

  let mode = 'impose', t = 0;
  const P = {};
  const CTRL = { impose: ['mc', 'T', 'ta', 'anim'], libre: ['a', 'th0', 'fv', 'anim'], rouler: ['forme', 'alpha', 'f', 'anim'] };
  const TOUS = ['mc', 'T', 'ta', 'a', 'th0', 'fv', 'forme', 'alpha', 'f', 'anim'];
  const FORMES = { '0.5': 'cylindre plein', '1': 'anneau (tube mince)', '0.4': 'sphère pleine' };

  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
    P.formeNom = FORMES[$('forme').value] || 'cylindre plein';
    const ta = Math.min(P.ta, P.T / 2);
    $('mc-val').textContent = nb(P.mc, 1) + ' kg'; $('T-val').textContent = nb(P.T, 1) + ' s';
    $('ta-val').textContent = nb(ta, 2) + ' s' + (P.ta > P.T / 2 + 1e-9 ? ' (limitée à T/2)' : '');
    $('a-val').textContent = nb(P.a, 2) + ' m'; $('th0-val').textContent = nb(P.th0, 0) + '°';
    $('fv-val').textContent = P.fv ? nb(1000 * P.fv, 0) + ' × 10⁻³ N·m·s/rad' : '0 (pivot parfait)';
    $('forme-val').textContent = 'J(G) = ' + nb(P.forme, 1) + ' mR²';
    $('alpha-val').textContent = nb(P.alpha, 0) + '°'; $('f-val').textContent = nb(P.f, 2); $('anim-val').textContent = P.anim ? 'oui' : 'non';
  }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

  /* ---------- aides de dessin ---------- */
  function txt(ctx, s, x, y, c, al, taille, gras){ ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }
  // grandeur en italique (indice d'un caractère après « _ ») ; l'étiquette reste dans la scène (BORD) ;
  // halo : fond de feuille sous le texte, pour une étiquette posée sur un trait
  let BORD = [0, 1e9], FOND = null;
  function largeur(ctx, s){
    const L = /[A-Za-zα-ωΑ-Ω]/; let l = 0;
    for(let i = 0; i < s.length; i++){
      let ch = s[i], ind = false;
      if(ch === '_' && i + 1 < s.length){ ch = s[++i]; ind = true; }
      ctx.font = (L.test(ch) ? 'italic ' : '') + '500 ' + (ind ? 11 : 15) + 'px "Source Serif 4", Georgia, serif';
      l += ctx.measureText(ch).width + (L.test(ch) && !ind ? 0.5 : 0);
    }
    return l;
  }
  function grand(ctx, s, x, y, c, al, halo){
    const l = largeur(ctx, s);
    let x0 = al === 'right' ? x - l : (al === 'center' ? x - l / 2 : x);
    x0 = Math.max(BORD[0] + 3, Math.min(BORD[1] - 3 - l, x0));
    if(halo && FOND){ ctx.fillStyle = FOND; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 2, y - 9, l + 4, 18); ctx.globalAlpha = 1; }
    ctx.fillStyle = c; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    if(typeof __grandeur === 'function') __grandeur(ctx, s, x0, y, 15); else { ctx.font = 'italic 15px serif'; ctx.fillText(s, x0, y); }
  }
  // étiquette au-delà de la pointe d'une flèche (x1, y1) → (x2, y2), dans son prolongement
  function auBout(ctx, s, x1, y1, x2, y2, c, ecart){
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, e = ecart || 16;
    grand(ctx, s, x2 + e * (x2 - x1) / d, y2 + e * (y2 - y1) / d, c, 'center', true);
  }
  function courbe(ctx, G, pts, c, lw, tiret){
    ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret ? [5, 4] : []);
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke(); ctx.setLineDash([]);
  }
  function curseur(ctx, C, G, cadre, x){ ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(x), cadre.y); ctx.lineTo(G.X(x), cadre.y + cadre.h); ctx.stroke(); ctx.setLineDash([]); }
  function point(ctx, C, G, x, y, c){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(x), G.Y(y), 4, 0, 2 * Math.PI); ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 1.5; ctx.stroke(); }
  function legende(ctx, C, x, y, items){
    ctx.font = '12px ' + POL; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
  }
  // couple : arc fléché autour de (x, y) ; sens = +1 trigonométrique (vu à l'écran), −1 horaire
  function couple(ctx, x, y, r, sens, c){
    const a0 = 0.35 * Math.PI, a1 = a0 - sens * 1.15 * Math.PI;
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, r, a0, a1, sens > 0); ctx.stroke();
    const ex = x + r * Math.cos(a1), ey = y + r * Math.sin(a1), dx = sens * Math.sin(a1), dy = -sens * Math.cos(a1);
    I.fleche(ctx, ex - 6 * dx, ey - 6 * dy, ex + 4 * dx, ey + 4 * dy, c, 2.2, 10);
  }
  function hachures(ctx, C, x1, x2, y){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); for(let x = x1 + 4; x <= x2; x += 8){ ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 7); } ctx.stroke(); }
  // zones : la scène, le graphe principal g1 et (sur ordinateur) un second graphe g2
  function zones(W, H){
    if(W < 560){
      const sh = Math.round(H * 0.56), gx = 50;
      return { compact: true, scene: { x: 0, y: 0, l: W, h: sh }, g1: { x: gx, y: sh + 26, l: W - gx - 14, h: H - sh - 26 - 24 }, g2: null };
    }
    const sl = Math.round(W * 0.46), gx = sl + 58, gl = W - gx - 16, gh = (H - 30 - 46 - 26) / 2;
    return { compact: false, scene: { x: 0, y: 0, l: sl, h: H }, g1: { x: gx, y: 30, l: gl, h: gh }, g2: { x: gx, y: 30 + gh + 46, l: gl, h: gh } };
  }
  const nbX = cadre => cadre.l < 380 ? 3 : 5;

  /* ---------- cas 1 : mouvement imposé (barrière levante) ---------- */
  const ML = 5, LL = 4, DC = 0.35;          // lisse 5 kg, 4 m ; contrepoids à 0,35 m de l'axe
  function barriere(mc){
    const m = ML + mc, xG = (ML * LL / 2 - mc * DC) / m;
    const J = ML * LL * LL / 3 + mc * DC * DC + mc * (0.2 * 0.2 + 0.12 * 0.12) / 12;
    return { m, xG, J, K: m * g * xG };
  }
  function trapeze(Tt, ta){
    const th = Math.PI / 2, wmax = th / (Tt - ta), wa = wmax / ta;
    const loi = s => {
      if(s < 0) return [0, 0, 0];
      if(s < ta) return [0.5 * wa * s * s, wa * s, wa];
      if(s < Tt - ta) return [0.5 * wa * ta * ta + wmax * (s - ta), wmax, 0];
      if(s < Tt){ const r = Tt - s; return [th - 0.5 * wa * r * r, wa * r, -wa]; }
      return [th, 0, 0];
    };
    return { wmax, wa, loi };
  }
  function impose(T){
    const { ctx, C, chap } = T, Z = zones(T.W, T.H), sc = Z.scene;
    const B = barriere(P.mc), Tt = P.T, ta = Math.min(P.ta, Tt / 2), L = trapeze(Tt, ta);
    const cyc = Tt + 1.2, tc = P.anim ? (t % cyc) - 0.4 : 0;
    const [th, w, wd] = L.loi(tc);
    const Cm = s => { const q = L.loi(s); return B.J * q[2] + B.K * Math.cos(q[0]); };
    const Cnow = B.J * wd + B.K * Math.cos(th);
    // action du pivot : R = m Γ(G) + m g y0 (le couple moteur n'a pas de résultante)
    const x1 = [Math.cos(th), Math.sin(th)], y1 = [-Math.sin(th), Math.cos(th)];
    const Gam = [B.xG * (wd * y1[0] - w * w * x1[0]), B.xG * (wd * y1[1] - w * w * x1[1])];
    const R = [B.m * Gam[0], B.m * Gam[1] + B.m * g], Rn = Math.hypot(R[0], R[1]);

    // scène : O en bas à gauche ; la lisse balaie le quart de plan au-dessus et à droite
    const s = Math.min((sc.l - 30) / 4.6, (sc.h - 24) / 4.95), Ox = sc.x + (sc.l - 4.45 * s) / 2 + 0.45 * s, Oy = sc.y + sc.h - 14 - 0.6 * s;
    const X = x => Ox + s * x, Y = y => Oy - s * y;
    ctx.fillStyle = C.grid; ctx.fillRect(X(-0.13), Y(0), 0.26 * s, 0.6 * s);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.strokeRect(X(-0.13), Y(0), 0.26 * s, 0.6 * s);
    hachures(ctx, C, X(-0.45), X(4.3), Y(-0.6));
    ctx.strokeStyle = chap; ctx.lineWidth = Math.max(4, 0.07 * s); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(LL * x1[0]), Y(LL * x1[1])); ctx.stroke(); ctx.lineCap = 'butt';
    if(P.mc > 0){   // contrepoids : pavé 0,20 × 0,12 m (dessiné un peu plus épais s'il est lourd)
      const c0 = [-DC * x1[0], -DC * x1[1]], hx = 0.1, hy = 0.06 + 0.04 * P.mc / 20;
      const k = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [c0[0] + a * hx * x1[0] + b * hy * y1[0], c0[1] + a * hx * x1[1] + b * hy * y1[1]]);
      ctx.fillStyle = typeof __CVA === 'function' ? __CVA('accent2', 0.35) : C.accent2; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); k.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if(Math.abs(Cnow) > 0.5) couple(ctx, X(0), Y(0), 24, Cnow > 0 ? 1 : -1, C.green);
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(0), Y(0), 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    grand(ctx, 'O', X(0) - 30, Y(0) - 4, C.ink, 'right');
    const gx = X(B.xG * x1[0]), gy = Y(B.xG * x1[1]);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, 2 * Math.PI); ctx.fill();
    // vecteurs : poids en G, action du pivot en O
    const fs = 0.2 * Math.min(sc.h, 1.4 * sc.l) / Math.max(B.m * g, Rn);
    I.fleche(ctx, gx, gy, gx, gy + B.m * g * fs, C.accent2, 2.4, 10);
    grand(ctx, 'mg', gx + 8, gy + B.m * g * fs - 6, C.accent2, 'left', true);
    grand(ctx, 'G', gx + 8, gy - 12, C.ink, 'left');
    if(Rn > 1e-6){ I.fleche(ctx, X(0), Y(0), X(0) + R[0] * fs, Y(0) - R[1] * fs, C.accent, 2.6, 10); auBout(ctx, 'R(0→1)', X(0), Y(0), X(0) + R[0] * fs, Y(0) - R[1] * fs, C.accent, 14); }
    const xd = sc.x + sc.l - 10;
    txt(ctx, 'θ = ' + nb(th / RAD, 1) + '°   ω = ' + nb(w, 2) + ' rad/s', xd, sc.y + 16, C.ink, 'right', 13);
    txt(ctx, 'couple moteur C = ' + moins(nb(Cnow, 1)) + ' N·m', xd, sc.y + 34, C.green, 'right', 13, true);
    txt(ctx, 'action du pivot : ' + nb(Rn, 0) + ' N', xd, sc.y + 52, C.accent, 'right', 13);

    // graphe principal : C(t) et sa part statique K cos θ ; second (ordinateur) : ω(t)
    const n = 400, ws = [], cs = [], st = [];
    for(let i = 0; i <= n; i++){ const s1 = Math.min(Tt * i / n, Tt - 1e-9), q = L.loi(s1); ws.push([Tt * i / n, q[1]]); cs.push([Tt * i / n, Cm(s1)]); st.push([Tt * i / n, B.K * Math.cos(q[0])]); }
    const tcg = Math.max(0, Math.min(Tt, tc));
    let cmin = 0, cmax = 0; cs.concat(st).forEach(p => { cmin = Math.min(cmin, p[1]); cmax = Math.max(cmax, p[1]); });
    const G1 = I.graphe(T, Z.g1, { xmin: 0, xmax: Tt, ymin: 1.15 * cmin, ymax: 1.15 * cmax, nx: nbX(Z.g1), ny: 4, fmtX: v => nb(v, 2) + ' s', fmtY: v => moins(nb(v, 0)), titreY: 'couple moteur C (N·m)', titreX: 't' });
    if(cmin < 0){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Z.g1.x, G1.Y(0)); ctx.lineTo(Z.g1.x + Z.g1.l, G1.Y(0)); ctx.stroke(); }
    courbe(ctx, G1, st, C.muted, 1.6, true); courbe(ctx, G1, cs, C.green, 2.4);
    curseur(ctx, C, G1, Z.g1, tcg); point(ctx, C, G1, tcg, Cnow, C.green);
    legende(ctx, C, Z.g1.x + 8, Z.g1.y + Z.g1.h - 28, [['couple moteur C', C.green], ['part statique K cos θ', C.muted, true]]);
    if(Z.g2){
      const G2 = I.graphe(T, Z.g2, { xmin: 0, xmax: Tt, ymin: 0, ymax: 1.2 * L.wmax, nx: nbX(Z.g2), ny: 3, fmtX: v => nb(v, 2) + ' s', fmtY: v => nb(v, 2), titreY: 'vitesse angulaire ω (rad/s)', titreX: 't' });
      courbe(ctx, G2, ws, chap); curseur(ctx, C, G2, Z.g2, tcg); point(ctx, C, G2, tcg, w, chap);
    }

    const B0 = barriere(0), Cmax = Math.max(...cs.map(p => p[1])), C0 = B0.J * L.wa + B0.K;
    if(B.xG < 0) badge('Contrepoids trop lourd : G est passé de l\'autre côté de l\'axe, la barrière tend à s\'ouvrir seule', 'critique');
    else if(tc < 0 || tc >= Tt) badge('Barrière immobile : le moteur (ou le frein) équilibre seulement le poids, C = K cos θ', 'aperiodique');
    else if(tc < ta) badge('Accélération : l\'inertie réclame la plus grande part du couple moteur');
    else if(tc < Tt - ta) badge('Palier : ω̇ = 0, le moteur ne compense plus que le poids (K cos θ)', 'aperiodique');
    else badge('Décélération : ω̇ < 0, le couple devient négatif, le moteur freine la barrière', 'critique');
    info([
      ['Moment d\'inertie J_O ; position de G (x_G)', nb(B.J, 1) + ' kg·m² ; ' + moins(nb(B.xG, 3)) + ' m'],
      ['Couple statique maximal K = m g x_G', moins(nb(B.K, 1)) + ' N·m'],
      ['Vitesse de palier ; accélération angulaire', nb(L.wmax, 2) + ' rad/s ; ' + nb(L.wa, 2) + ' rad/s²'],
      ['Couple crête ; sans contrepoids', nb(Cmax, 1) + ' N·m ; ' + nb(C0, 1) + ' N·m'],
      ['Action du pivot maintenant (poids : ' + nb(B.m * g, 0) + ' N)', nb(Rn, 0) + ' N']
    ]);
    dessiner.etat = { mode, J: B.J, xG: B.xG, K: B.K, Cmax, R: Rn, theta: th };
  }

  /* ---------- cas 2 : mouvement libre (pendule pesant composé) ---------- */
  const MB = 0.5, LB = 1;                    // barre homogène : 0,5 kg, 1 m
  function ellK(k){ let a = 1, b = Math.sqrt(1 - k * k); for(let i = 0; i < 30; i++){ const c = (a + b) / 2; b = Math.sqrt(a * b); a = c; } return Math.PI / (2 * a); }
  let traj = null;
  function trajectoire(a, th0, fv){
    const cle = a + '|' + th0 + '|' + fv;
    if(traj && traj.cle === cle) return traj;
    const J = MB * LB * LB / 12 + MB * a * a, w0 = Math.sqrt(MB * g * a / J), T0 = 2 * Math.PI / w0;
    const Tex = T0 * 2 / Math.PI * ellK(Math.sin(th0 / 2)), tm = 3 * Tex, n = 900, h = tm / n, sub = 10, hh = h / sub;
    const acc = (q, w) => (-MB * g * a * Math.sin(q) - fv * w) / J;
    const pts = []; let q = th0, w = 0, Rmax = 0;
    for(let i = 0; i <= n; i++){
      // action du pivot : R = m Γ(G) + m g, Γ(G) = a θ̈ e_θ − a θ̇² e_r (e_r de O vers G)
      const dd = acc(q, w), er = [Math.sin(q), -Math.cos(q)], et = [Math.cos(q), Math.sin(q)];
      const R = [MB * a * (dd * et[0] - w * w * er[0]), MB * a * (dd * et[1] - w * w * er[1]) + MB * g], Rn = Math.hypot(R[0], R[1]);
      Rmax = Math.max(Rmax, Rn); pts.push({ t: i * h, q, w, R, Rn });
      for(let j = 0; j < sub; j++){   // Runge-Kutta d'ordre 4
        const k1q = w, k1w = acc(q, w), k2q = w + hh / 2 * k1w, k2w = acc(q + hh / 2 * k1q, w + hh / 2 * k1w);
        const k3q = w + hh / 2 * k2w, k3w = acc(q + hh / 2 * k2q, w + hh / 2 * k2w), k4q = w + hh * k3w, k4w = acc(q + hh * k3q, w + hh * k3w);
        q += hh / 6 * (k1q + 2 * k2q + 2 * k3q + k4q); w += hh / 6 * (k1w + 2 * k2w + 2 * k3w + k4w);
      }
    }
    traj = { cle, J, w0, T0, Tex, tm, h, pts, Rmax };
    return traj;
  }
  function libre(T){
    const { ctx, C, chap } = T, Z = zones(T.W, T.H), sc = Z.scene;
    const a = P.a, th0 = P.th0 * RAD, D = trajectoire(a, th0, P.fv);
    const tc = P.anim ? t % D.tm : 0, p = D.pts[Math.min(D.pts.length - 1, Math.round(tc / D.h))];
    // scène : O au centre, la barre peut passer au-dessus de l'axe
    const ext = a + LB / 2, s = (Math.min(sc.l, sc.h) / 2 - 14) / ext, Ox = sc.x + sc.l / 2, Oy = sc.y + sc.h / 2 + 6;
    const er = [Math.sin(p.q), -Math.cos(p.q)], X = x => Ox + s * x, Y = y => Oy - s * y;
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(Ox, Oy); ctx.lineTo(Ox, Oy + 0.85 * ext * s); ctx.stroke(); ctx.setLineDash([]);
    const b1 = [(a - LB / 2) * er[0], (a - LB / 2) * er[1]], b2 = [(a + LB / 2) * er[0], (a + LB / 2) * er[1]];
    ctx.strokeStyle = chap; ctx.lineWidth = Math.max(8, 0.05 * s); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(b1[0]), Y(b1[1])); ctx.lineTo(X(b2[0]), Y(b2[1])); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(Ox, Oy, 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    grand(ctx, 'O', Ox - 10, Oy - 14, C.ink, 'right');
    const gx = X(a * er[0]), gy = Y(a * er[1]);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(gx, gy, 4, 0, 2 * Math.PI); ctx.fill();
    const fs = Math.min(0.16 * Math.min(sc.l, sc.h) / (MB * g), 0.36 * Math.min(sc.l, sc.h) / D.Rmax);
    I.fleche(ctx, gx, gy, gx, gy + MB * g * fs, C.accent2, 2.4, 10); grand(ctx, 'mg', gx + 8, gy + MB * g * fs - 6, C.accent2, 'left', true);
    grand(ctx, 'G', gx + (er[0] >= 0 ? 10 : -10), gy - 10, C.ink, er[0] >= 0 ? 'left' : 'right');
    I.fleche(ctx, Ox, Oy, Ox + p.R[0] * fs, Oy - p.R[1] * fs, C.accent, 2.6, 10);
    auBout(ctx, 'R(0→1)', Ox, Oy, Ox + p.R[0] * fs, Oy - p.R[1] * fs, C.accent, 14);
    txt(ctx, 'θ = ' + moins(nb(p.q / RAD, 1)) + '°   ω = ' + moins(nb(p.w, 2)) + ' rad/s', sc.x + 12, sc.y + 16, C.ink, 'left', 13);
    txt(ctx, 'axe à ' + nb(a, 2) + ' m de G', sc.x + 12, sc.y + 34, C.muted, 'left', 13);

    // graphe principal : θ(t) et modèle des petites oscillations ; second (ordinateur) : action du pivot
    const deg = Math.max(5, P.th0) * 1.15;
    const G1 = I.graphe(T, Z.g1, { xmin: 0, xmax: D.tm, ymin: -deg, ymax: deg, nx: nbX(Z.g1), ny: 4, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 0)), titreY: 'angle θ (°)', titreX: 't' });
    const harm = []; for(let i = 0; i <= 400; i++){ const s1 = D.tm * i / 400; harm.push([s1, P.th0 * Math.cos(D.w0 * s1)]); }
    courbe(ctx, G1, harm, C.muted, 1.6, true); courbe(ctx, G1, D.pts.map(q => [q.t, q.q / RAD]), chap);
    curseur(ctx, C, G1, Z.g1, p.t); point(ctx, C, G1, p.t, p.q / RAD, chap);
    legende(ctx, C, Z.g1.x + 8, Z.g1.y + 14, [['mouvement calculé', chap], ['petites oscillations θ₀ cos ω₀t', C.muted, true]]);
    if(Z.g2){
      const G2 = I.graphe(T, Z.g2, { xmin: 0, xmax: D.tm, ymin: 0, ymax: 1.15 * D.Rmax, nx: nbX(Z.g2), ny: 3, fmtX: v => nb(v, 1) + ' s', fmtY: v => nb(v, 1), titreY: 'action du pivot (N)', titreX: 't' });
      ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(Z.g2.x, G2.Y(MB * g)); ctx.lineTo(Z.g2.x + Z.g2.l, G2.Y(MB * g)); ctx.stroke(); ctx.setLineDash([]);
      courbe(ctx, G2, D.pts.map(q => [q.t, q.Rn]), C.accent); curseur(ctx, C, G2, Z.g2, p.t); point(ctx, C, G2, p.t, p.Rn, C.accent);
      legende(ctx, C, Z.g2.x + 8, Z.g2.y + 14, [['norme de R(0→1)', C.accent], ['poids m g', C.accent2, true]]);
    }

    const ecart = 100 * (D.Tex / D.T0 - 1);
    if(P.fv > 0) badge('Frottement visqueux : l\'amplitude décroît, en e^(−t/τ) avec τ = 2J/f ≈ ' + nb(2 * D.J / P.fv, 1) + ' s', 'pseudo');
    else if(P.th0 <= 10) badge('Petites oscillations : la période ne dépend pas de l\'amplitude (écart ' + nb(ecart, 2) + ' %)', 'aperiodique');
    else badge('Grande amplitude : la période s\'allonge de ' + nb(ecart, 1) + ' % (non-isochronisme)', 'pseudo');
    info([
      ['J_O = J_G + m a² (barre de 1 m et 0,5 kg : J_G = mL²/12)', nb(D.J, 4) + ' kg·m²'],
      ['Période des petites oscillations T₀ = 2π√(J_O/(m g a))', nb(D.T0, 3) + ' s'],
      ['Période à l\'amplitude θ₀ (sans frottement)', nb(D.Tex, 3) + ' s (+' + nb(ecart, 1) + ' %)'],
      ['Action du pivot : maximale (poids : ' + nb(MB * g, 2) + ' N)', nb(D.Rmax, 2) + ' N'],
      ['Action du pivot maintenant', nb(p.Rn, 2) + ' N']
    ]);
    dessiner.etat = { mode, J: D.J, T0: D.T0, Tex: D.Tex, Rmax: D.Rmax };
  }

  /* ---------- cas 3 : rouler ou glisser sur un plan incliné ---------- */
  const RR = 0.12, ELL = 1.5;                // rayon 12 cm, 1,5 m de pente
  function rouler(T){
    const { ctx, C, chap } = T, Z = zones(T.W, T.H), sc = Z.scene;
    const k = P.forme, al = P.alpha * RAD, f = P.f, lim = f * (1 + k) / k, roule = Math.tan(al) <= lim + 1e-12;
    const aG = roule ? g * Math.sin(al) / (1 + k) : g * (Math.sin(al) - f * Math.cos(al));
    const rwd = roule ? aG : f * g * Math.cos(al) / k;      // R ω̇
    const tf = Math.sqrt(2 * ELL / aG), cyc = tf + 1, tc = P.anim ? Math.max(0, Math.min(tf, (t % cyc) - 0.3)) : 0.6 * tf;
    const x = 0.5 * aG * tc * tc, v = aG * tc, rw = rwd * tc, phi = 0.5 * rwd * tc * tc / RR;
    const besoin = k * Math.tan(al) / (1 + k);
    // scène : pente descendant vers la droite (u : le long de la pente ; nrm : normale sortante ; repère y vers le haut)
    const s = Math.min((sc.l - 50) / (ELL * Math.cos(al) + 0.35), (sc.h - 70) / (ELL * Math.sin(al) + 0.3));
    const hs = (ELL * Math.sin(al) + 0.3) * s + 20;
    const x0 = sc.x + (sc.l - (ELL * Math.cos(al) + 0.2) * s) / 2, y0 = sc.y + Math.max(46, (sc.h - hs) / 2 + 10) + 0.2 * s;
    const u = [Math.cos(al), -Math.sin(al)], nrm = [Math.sin(al), Math.cos(al)];
    const X = q => x0 + s * q[0], Y = q => y0 - s * q[1];
    const bas = [ELL * u[0] + 0.15 * u[0], ELL * u[1] + 0.15 * u[1]];
    ctx.fillStyle = C.grid; ctx.beginPath(); ctx.moveTo(X([0, 0]), Y([0, 0])); ctx.lineTo(X(bas), Y(bas)); ctx.lineTo(X([0, bas[1]]), Y(bas)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X([0, 0]), Y([0, 0])); ctx.lineTo(X(bas), Y(bas)); ctx.stroke();
    hachures(ctx, C, X([0, 0]), X(bas) + 10, Y(bas));
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(bas), Y(bas), 34, Math.PI, Math.PI + al); ctx.stroke();
    grand(ctx, 'α', X(bas) - 44, Y(bas) - 10, C.muted, 'right');
    // solide : trois rayons repères pour voir la rotation
    const c = [(0.1 + x) * u[0] + RR * nrm[0], (0.1 + x) * u[1] + RR * nrm[1]], cx = X(c), cy = Y(c), r = RR * s;
    ctx.fillStyle = typeof __CVA === 'function' ? __CVA('accent2', 0.22) : C.grid; ctx.strokeStyle = chap; ctx.lineWidth = k === 1 ? 5 : 2.4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); if(k !== 1) ctx.fill(); ctx.stroke();
    ctx.strokeStyle = chap; ctx.lineWidth = 2;
    for(let i = 0; i < 3; i++){ const b = phi + i * 2 * Math.PI / 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * Math.cos(b), cy + r * Math.sin(b)); ctx.stroke(); }
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 2 * Math.PI); ctx.fill();
    // actions (par unité de masse) : poids en G, composantes N et T de l'action du plan au contact
    // même échelle pour les trois forces ; T garde une longueur visible (au moins 18 px)
    const ip = [(0.1 + x) * u[0], (0.1 + x) * u[1]], ix = X(ip), iy = Y(ip), fs = Math.max(0.2 * Math.min(sc.l, sc.h), r + 36) / g;
    const Tt = roule ? besoin * g * Math.cos(al) : f * g * Math.cos(al), Nn = g * Math.cos(al);
    I.fleche(ctx, cx, cy, cx, cy + g * fs, C.accent2, 2.2, 9); grand(ctx, 'mg', cx + 8, cy + g * fs - 6, C.accent2, 'left');
    const nx = ix + nrm[0] * Nn * fs, ny = iy - nrm[1] * Nn * fs;
    I.fleche(ctx, ix, iy, nx, ny, C.accent, 2.2, 9); auBout(ctx, 'N', ix, iy, nx, ny, C.accent, 12);
    if(Tt > 1e-6){
      const lt = Math.max(18, Tt * fs), tx = ix - u[0] * lt, ty = iy + u[1] * lt;
      I.fleche(ctx, ix, iy, tx, ty, C.green, 2.4, 9);
      grand(ctx, 'T', tx - 12 * u[0] - 10 * nrm[0], ty + 12 * u[1] + 10 * nrm[1], C.green, 'center');
    }
    const xd = sc.x + sc.l - 10;
    txt(ctx, P.formeNom + ' : J(G) = ' + nb(k, 1) + ' mR²', xd, sc.y + 16, C.ink, 'right', 13);
    txt(ctx, roule ? 'roule sans glisser : v(G) = Rω' : 'glisse : v(G) > Rω', xd, sc.y + 34, roule ? C.muted : C.accent, 'right', 13, !roule);

    // graphe principal : v(G) et Rω ; second (ordinateur) : accélérations comparées
    const vmax = aG * tf;
    const G1 = I.graphe(T, Z.g1, { xmin: 0, xmax: tf, ymin: 0, ymax: 1.15 * vmax, nx: nbX(Z.g1), ny: 3, fmtX: v1 => nb(v1, 2) + ' s', fmtY: v1 => nb(v1, 1), titreY: 'vitesses (m/s)', titreX: 't' });
    courbe(ctx, G1, [[0, 0], [tf, rwd * tf]], C.green, 2.4, !roule); courbe(ctx, G1, [[0, 0], [tf, vmax]], chap, roule ? 1.6 : 2.4);
    curseur(ctx, C, G1, Z.g1, tc); point(ctx, C, G1, tc, v, chap);
    legende(ctx, C, Z.g1.x + 8, Z.g1.y + 14, [['v(G), vitesse du centre', chap], ['Rω (égale à v(G) sans glissement)', C.green, !roule]]);
    const amax = g * Math.sin(al);
    if(Z.g2){
      const cad = Z.g2, G2 = I.graphe(T, cad, { xmin: 0, xmax: amax * 1.1 <= 5 ? 5 : 10, ymin: 0, ymax: 3, nx: 5, ny: 3, fmtX: v1 => nb(v1, 0), fmtY: null, titreY: 'accélération de G (m/s²)', titreX: '' });
      const barres = [['glissement sans frottement : g sin α', amax, C.muted], ['roulement sans glissement : g sin α/(1 + k)', g * Math.sin(al) / (1 + k), C.green], [roule ? 'mouvement réel (il roule)' : 'mouvement réel : g (sin α − f cos α)', aG, chap]];
      barres.forEach(([lib, val, col], i) => {
        const yb = cad.y + cad.h * (i + 0.5) / 3, hb = Math.min(14, cad.h / 3 * 0.32);
        ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(G2.X(0), yb + 2, G2.X(val) - G2.X(0), hb); ctx.globalAlpha = 1;
        txt(ctx, lib + ' = ' + nb(val, 2), cad.x + 6, yb - 8, C.ink, 'left', 12);
      });
    }

    if(roule) badge('Roulement sans glissement : v(G) = Rω, le contact ne travaille pas (adhérence nécessaire T/N = ' + nb(besoin, 2) + ' ≤ f)');
    else badge('Glissement : T = f N, la vitesse de glissement v(G) − Rω croît (adhérence nécessaire ' + nb(besoin, 2) + ' > f)', 'critique');
    info([
      ['Condition de roulement : tan α ≤ f (1 + k)/k', nb(Math.tan(al), 2) + (roule ? ' ≤ ' : ' > ') + nb(lim, 2)],
      ['Accélération de G (sans frottement : ' + nb(amax, 2) + ')', nb(aG, 2) + ' m/s²'],
      ['R ω̇ (accélération angulaire × rayon)', nb(rwd, 2) + ' m/s²'],
      ['Durée de la descente (1,5 m de pente)', nb(tf, 2) + ' s'],
      ['Maintenant : v(G) ; vitesse de glissement v(G) − Rω', nb(v, 2) + ' m/s ; ' + nb(v - rw, 2) + ' m/s']
    ]);
    dessiner.etat = { mode, roule, aG, rwd, lim };
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const Z = zones(T.W, T.H); BORD = [Z.scene.x, Z.scene.x + Z.scene.l]; FOND = T.C.paper;
    if(mode === 'impose') impose(T);
    else if(mode === 'libre') libre(T);
    else rouler(T);
  }
  window.drawPend = dessiner;

  document.querySelectorAll('#dyn-simu [data-dyn-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.dynMode; t = 0;
    document.querySelectorAll('#dyn-simu [data-dyn-mode]').forEach(x => x.classList.toggle('active', x === b));
    TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
    dessiner(); if(P.anim) I.relancer();
  }));
  document.querySelectorAll('#dyn-simu .sim-controls input, #dyn-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
  if(I.moinsDAnimations()) $('anim').checked = false;
  I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
  lire();
})();
