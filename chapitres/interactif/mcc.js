/* ===== Machine à courant continu, 1ʳᵉ année (mcc, préfixe mcc) =====
   Simulateur « Machine à courant continu » (drawMcc), sur le moteur de référence du cours (R = 1,2 Ω,
   L = 1,5 mH, K = 0,060 V·s/rad, rotor de 4 × 10⁻⁵ kg·m²), en quatre cas :
   - Quadrants : caractéristique Ω = U/K − (R/K²) C_em dans le plan (C_em, Ω), couple en abscisse (§4) ; point de
     fonctionnement avec une charge à couple constant, positif ou négatif ; quadrant, signes de U et I, puissances,
     réversibilité exigée de l'alimentation ;
   - Puissances et rendement (§5) : pertes Joule et pertes collectives P_c (supposées constantes), point de
     fonctionnement, courbe η(I) et son maximum pour R I² = P_c ;
   - Démarrage (§6, §8) : échelon ou rampe de tension, Ω(t) et i(t) par le modèle complet (ordre 2, Runge-Kutta 4),
     comparés au modèle du premier ordre (L négligée) ; couple résistant constant (le rotor reste à l'arrêt tant que
     K i ne le dépasse pas) ;
   - Boucle de vitesse (§11) : dynamo K_t = 0,025 V·s/rad, correcteur proportionnel K_p, hacheur réversible en
     courant sous 24 V commandé de 0 à 10 V (K_h = 2,4), saturation 0 ≤ α ≤ 1 activable, échelon de couple
     résistant à mi-parcours ; comparaison au modèle linéaire du premier ordre.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const sg = (x, d) => moins(nb(Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x, d));
  const $ = id => document.getElementById('mcc-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const REF = { R: 1.2, L: 1.5e-3, K: 0.060 };
  const BOUCLE = { U0: 24, Kh: 2.4, Kt: 0.025, vmax: 10 };
  let mode = 'quad';
  const P = {};
  const CTRL = { quad: ['U', 'Cr', 'K', 'R'], rend: ['Ud', 'Cu', 'Pc', 'K', 'R'], dem: ['Ud', 'Tr', 'J', 'L', 'Cd'], boucle: ['Oc', 'Kp', 'Jb', 'Cb', 'sat'] };
  const TOUS = ['U', 'Ud', 'Cr', 'Cu', 'Cd', 'Cb', 'K', 'R', 'Pc', 'Tr', 'J', 'Jb', 'L', 'Oc', 'Kp', 'sat'];
  const W_ = (v, d) => nb(v, d === undefined ? (Math.abs(v) >= 100 ? 0 : 1) : d) + ' W';
  const ms = (t, d) => nb(1000 * t, d === undefined ? (t >= 0.1 ? 0 : t >= 0.01 ? 1 : 2) : d) + ' ms';
  const trmin = Om => Om * 30 / Math.PI;

  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
    $('U-val').textContent = sg(P.U, 1) + ' V';
    $('Ud-val').textContent = nb(P.Ud, 1) + ' V';
    $('Cr-val').textContent = sg(P.Cr, 2) + ' N·m';
    $('Cu-val').textContent = nb(P.Cu, 2) + ' N·m';
    $('Cd-val').textContent = nb(P.Cd, 2) + ' N·m';
    $('Cb-val').textContent = nb(P.Cb, 2) + ' N·m';
    $('K-val').textContent = nb(P.K, 3) + ' V·s/rad';
    $('R-val').textContent = nb(P.R, 2) + ' Ω';
    $('Pc-val').textContent = nb(P.Pc, 1) + ' W';
    $('Tr-val').textContent = P.Tr ? nb(P.Tr, 0) + ' ms' : 'échelon';
    $('J-val').textContent = nb(P.J, 0) + ' × 10⁻⁵ kg·m²';
    $('Jb-val').textContent = nb(P.Jb, 0) + ' × 10⁻⁵ kg·m²';
    $('L-val').textContent = nb(P.L, 1) + ' mH';
    $('Oc-val').textContent = nb(P.Oc, 0) + ' rad/s';
    $('Kp-val').textContent = nb(P.Kp, 0);
    $('sat-val').textContent = P.sat ? '0 ≤ α ≤ 1' : 'ignorée (hacheur idéal)';
  }
  function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
  const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
  const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, TAU); ctx.fill(); };
  function legende(ctx, C, x, y, items){
    items.forEach(([lib, c, tiret], i) => {
      ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, yy - 8, tw + 36, 16); ctx.globalAlpha = 1;
      ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12);
    });
  }
  // légende en ligne, alignée à droite sur xd
  function legendeLigne(ctx, C, xd, y, items){
    ctx.font = '12px ' + POL;
    let x = xd;
    for(let k = items.length - 1; k >= 0; k--){
      const [lib, c, tiret] = items[k], tw = ctx.measureText(lib).width;
      x -= tw; txt(ctx, lib, x, y, C.ink, 'left', 12);
      x -= 26; ligne(ctx, [[x, y], [x + 20, y]], c, 2, tiret ? [5, 3] : null);
      x -= 14;
    }
  }
  // découpe dans le cadre g
  function dansCadre(ctx, g, f){ ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); f(); ctx.restore(); }
  // axe « rond » couvrant [a, b] en n graduations environ : pas de 1, 2 ou 5 × 10^k
  function echelle(a, b, n){
    const p = I.pasRond(Math.max(b - a, 1e-9) / n), lo = Math.floor(a / p + 1e-9) * p, hi = Math.ceil(b / p - 1e-9) * p;
    return { min: lo, max: hi, n: Math.max(1, Math.round((hi - lo) / p)), p, d: Math.max(0, -Math.floor(Math.log10(p) + 1e-9)) };
  }
  // graduations de temps en ms
  const echT = (t, n) => { const e = echelle(0, t, n), d = Math.max(0, -Math.floor(Math.log10(1000 * e.p) + 1e-9)); e.fmt = v => nb(1000 * v, d); return e; };

  /* ---------- 1) Quadrants : plan (C_em, Ω), couple en abscisse ---------- */
  function quadrants(T){
    const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 66;
    const K = P.K, R = P.R, U = P.U, Cr = P.Cr, Cm = 1.5, Om = 800;
    const g = { x: gx, y: 30, l: W - gx - 16, h: H - 30 - 34 };
    const G = I.graphe(T, g, { xmin: -Cm, xmax: Cm, ymin: -Om, ymax: Om, nx: compact ? 4 : 6, ny: 8, fmtX: v => sg(v, compact ? 2 : 1), fmtY: v => sg(v, 0), titreY: 'vitesse Ω (rad/s)', titreX: compact ? 'couple (N·m)' : 'couple électromagnétique (N·m)' });
    ctx.save(); ctx.fillStyle = T.chap; ctx.globalAlpha = 0.07;
    ctx.fillRect(G.X(0), G.Y(Om), G.X(Cm) - G.X(0), G.Y(0) - G.Y(Om));
    ctx.fillRect(G.X(-Cm), G.Y(0), G.X(0) - G.X(-Cm), G.Y(-Om) - G.Y(0));
    ctx.restore();
    ligne(ctx, [[g.x, G.Y(0)], [g.x + g.l, G.Y(0)]], C.muted, 1.2); ligne(ctx, [[G.X(0), g.y], [G.X(0), g.y + g.h]], C.muted, 1.2);
    const fs = compact ? 12 : 13;
    txt(ctx, 'Q1 · moteur', g.x + g.l - 8, g.y + 14, T.chap, 'right', fs, true);
    txt(ctx, 'Q2 · frein', g.x + 8, g.y + 14, C.muted, 'left', fs, true);
    txt(ctx, 'Q3 · moteur', g.x + 8, g.y + g.h - 14, T.chap, 'left', fs, true);
    txt(ctx, 'Q4 · frein', g.x + g.l - 8, g.y + g.h - 14, C.muted, 'right', fs, true);
    const droite = u => [[G.X(-Cm), G.Y(u / K + R * Cm / (K * K))], [G.X(Cm), G.Y(u / K - R * Cm / (K * K))]];
    dansCadre(ctx, g, () => {
      [-24, -12, 12, 24].forEach(u => { if(Math.abs(u - U) > 0.25) ligne(ctx, droite(u), C.muted, 1, [4, 4]); });
      ligne(ctx, droite(U), T.chap, 2.6);
      ligne(ctx, [[G.X(Cr), g.y], [G.X(Cr), g.y + g.h]], C.amber, 1.8, [6, 4]);
    });
    const Ii = Cr / K, Omp = (U - R * Ii) / K, E = K * Omp, Pel = U * Ii, Pem = E * Ii, Pj = R * Ii * Ii;
    const dedans = Math.abs(Omp) <= Om;
    if(dedans){ point(ctx, G.X(Cr), G.Y(Omp), C.ink, 6); txt(ctx, 'A', G.X(Cr) + 9, G.Y(Omp) - 11, C.ink, 'left', 14, true); }
    legende(ctx, C, g.x + 12, compact ? g.y + 44 : g.y + 46, [['U = ' + sg(U, 1) + ' V', T.chap], ['U = ±12 V, ±24 V', C.muted, true], ['charge : C = ' + sg(Cr, 2) + ' N·m', C.amber, true]]);
    // quadrant et régime
    let q = 0;
    if(Math.abs(Ii) > 1e-9 && Math.abs(Omp) > 1e-6) q = Ii > 0 ? (Omp > 0 ? 1 : 4) : (Omp > 0 ? 2 : 3);
    const noms = { 1: 'Quadrant 1 : moteur en marche avant', 2: 'Quadrant 2 : frein en marche avant', 3: 'Quadrant 3 : moteur en marche arrière', 4: 'Quadrant 4 : frein en marche arrière' };
    let b, cls = '';
    if(Math.abs(Ii) <= 1e-9) b = 'À vide : I = 0, la machine ne convertit aucune puissance (Ω = U/K)';
    else if(!q) b = 'Ω = 0 : rotor bloqué par la charge, toute la puissance part en pertes Joule';
    else if(q === 1 || q === 3) b = noms[q] + ' : la source fournit ' + W_(Pel) + ', la charge en reçoit ' + W_(Math.abs(Pem));
    else if(Pel < 0) b = noms[q] + ' : génératrice, ' + W_(-Pel) + ' renvoyés à la source';
    else { b = noms[q] + ' avec UI > 0 : contre-courant, source et charge fournissent de l\'énergie, toute dissipée par effet Joule'; cls = 'critique'; }
    badge(b, cls);
    const signes = (U >= 0 ? 'U ≥ 0' : 'U < 0') + ', ' + (Ii >= 0 ? 'I ≥ 0' : 'I < 0') + ' : ' + (U >= 0 && Ii >= 0 ? 'hacheur série' : U >= 0 ? 'réversible en courant' : Ii >= 0 ? 'réversible en tension' : 'réversible en tension et en courant');
    info([
      ['Vitesse Ω', sg(Omp, 0) + ' rad/s (' + sg(trmin(Omp), 0) + ' tr/min)' + (dedans ? '' : ', hors du graphe')],
      ['Courant et f.é.m.', 'I = C/K = ' + sg(Ii, 2) + ' A ; E = KΩ = ' + sg(E, 1) + ' V'],
      ['Puissance électrique UI', sg(Pel, 1) + ' W (' + (Pel >= 0 ? 'fournie par la source' : 'renvoyée à la source') + ')'],
      ['Puissance convertie et pertes Joule', 'EI = CΩ = ' + sg(Pem, 1) + ' W ; RI² = ' + nb(Pj, 1) + ' W'],
      ['Signes à la sortie du convertisseur', signes]
    ]);
    dessiner.etat = { mode, q, Om: Omp, I: Ii };
  }

  /* ---------- 2) Puissances et rendement ---------- */
  function rendement(T){
    const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;
    const K = P.K, R = P.R, U = P.Ud, Pc = P.Pc, Cu = P.Cu, a = Cu / K;
    // point de fonctionnement : K I = Cu + Pc/Ω et U = KΩ + RI  ⇒  R I² − (U + aR) I + (aU + Pc) = 0, petite racine
    const bq = U + a * R, cq = a * U + Pc, D = bq * bq - 4 * R * cq;
    let I0 = null, Om0 = null;
    if(U > 0 && D >= 0){ const r = (bq - Math.sqrt(D)) / (2 * R), o = (U - R * r) / K; if(r > 0 && o > 0){ I0 = r; Om0 = o; } }
    const Idem = U / R, Im = Pc > 0 ? Math.sqrt(Pc / R) : 0;
    const eta = i => i > 0 ? ((U - R * i) * i - Pc) / (U * i) : 0;
    const EX = echelle(0, Math.min(Idem, Math.max(2, 2.2 * (I0 || 0), 3 * Im)), 4), xmax = EX.max;
    // graphe en haut, bilan des puissances dessous (la toile n'a que ~ 640 px de large sur ordinateur)
    const g = { x: gx, y: 30, l: W - gx - 16, h: Math.max(110, H - 30 - 36 - (compact ? 160 : 120)) };
    const G = I.graphe(T, g, { xmin: 0, xmax, ymin: 0, ymax: 100, nx: EX.n, ny: 5, fmtX: v => nb(v, EX.d), fmtY: v => nb(v, 0), titreY: 'rendement η (%)', titreX: 'courant I (A)' });
    const q = []; for(let k = 1; k <= 300; k++){ const i = xmax * k / 300, e = eta(i); if(e > 0) q.push([G.X(i), G.Y(100 * e)]); }
    if(q.length) ligne(ctx, q, T.chap, 2.6);
    if(Im > 0 && Im < xmax){ ligne(ctx, [[G.X(Im), g.y], [G.X(Im), g.y + g.h]], C.green, 1.4, [5, 4]); point(ctx, G.X(Im), G.Y(100 * eta(Im)), C.green, 5); txt(ctx, 'RI² = Pc', G.X(Im) + 6, g.y + g.h - 12, C.green, 'left', 12, true); }
    if(I0 !== null && I0 <= xmax){ point(ctx, G.X(I0), G.Y(Math.max(0, 100 * eta(I0))), C.ink, 6); txt(ctx, 'A', G.X(I0) + 8, G.Y(Math.max(0, 100 * eta(I0))) - 12, C.ink, 'left', 14, true); }
    // bilan des puissances au point A
    let Pa = 0, Pj = 0, Pu = 0;
    if(I0 !== null){ Pa = U * I0; Pj = R * I0 * I0; Pu = Cu * Om0; }
    const bx = gx, by = g.y + g.h + 54, bw = Math.min(W - gx - 16, 560), hb = compact ? 18 : 22;
    txt(ctx, compact ? 'bilan au point A' : 'bilan des puissances au point A', bx, by - 16, C.ink, 'left', 13, true);
    if(I0 !== null){
      txt(ctx, 'η = Pu/Pa = ' + nb(100 * Pu / Pa, 1) + ' %', bx + bw, by - 16, T.chap, 'right', 13, true);
      const mx = Math.max(Pa, 1e-9);
      let x = bx; [[Pu, C.green], [Pj, C.accent], [Pc, C.amber]].forEach(([v, c]) => { const w = bw * v / mx; ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fillRect(x, by, Math.max(0, w), hb); ctx.globalAlpha = 1; x += w; });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, bw, hb);
      const lignes = [['absorbée Pa = UI', W_(Pa), C.ink], ['utile Pu = CuΩ', W_(Pu), C.green], ['pertes Joule Pj = RI²', W_(Pj), C.accent], ['pertes collectives Pc', W_(Pc), C.amber]];
      lignes.forEach(([l, v, c], k) => {
        const col = compact ? 0 : k % 2, rang = compact ? k : Math.floor(k / 2), lc = compact ? bw : bw / 2 - 12;
        const x0 = bx + col * (bw / 2 + 12), y = by + hb + 18 + rang * 21;
        txt(ctx, l, x0, y, c, 'left', compact ? 12 : 13, true); txt(ctx, v, x0 + lc, y, C.ink, 'right', compact ? 12 : 13);
      });
    } else {
      txt(ctx, 'aucun point de fonctionnement :', bx, by + 10, C.accent2, 'left', 13, true);
      txt(ctx, 'il faudrait U ≥ ' + nb(R * a + 2 * Math.sqrt(R * Pc), 1) + ' V pour ce couple', bx, by + 32, C.accent2, 'left', 13, true);
    }
    if(I0 === null){
      badge('Couple utile trop élevé pour cette tension : aucun point de fonctionnement, le moteur cale', 'critique');
      info([
        ['Point de fonctionnement', 'aucun : K I = C_u + P_c/Ω n\'a pas de solution'],
        ['Couple au démarrage KU/R', nb(K * U / R, 2) + ' N·m'],
        ['Tension minimale pour ce couple', 'U = RC_u/K + 2√(RP_c) = ' + nb(R * a + 2 * Math.sqrt(R * Pc), 1) + ' V']
      ]);
      dessiner.etat = { mode, I: null };
      return;
    }
    const e0 = Pu / Pa, em = Im > 0 ? eta(Im) : null;
    badge('η = ' + nb(100 * e0, 1) + ' % ; rendement maximal ' + (em !== null ? nb(100 * em, 1) + ' % pour RI² = Pc, soit I = ' + nb(Im, 2) + ' A' : 'quand I tend vers 0 (pas de pertes collectives)'), e0 < 0.5 ? 'critique' : '');
    info([
      ['Point de fonctionnement A', 'I = ' + nb(I0, 2) + ' A ; Ω = ' + nb(Om0, 0) + ' rad/s (' + nb(trmin(Om0), 0) + ' tr/min)'],
      ['Puissances absorbée et utile', 'UI = ' + W_(Pa) + ' ; C_uΩ = ' + W_(Pu)],
      ['Pertes Joule et collectives', 'RI² = ' + W_(Pj) + ' ; P_c = ' + W_(Pc)],
      ['Couple KI = C_u + P_c/Ω', nb(K * I0, 3) + ' N·m'],
      ['Rendement η = P_u/P_a', nb(100 * e0, 1) + ' %' + (em !== null ? ' (maximum ' + nb(100 * em, 1) + ' %)' : '')]
    ]);
    dessiner.etat = { mode, I: I0, Om: Om0, eta: e0 };
  }

  /* ---------- 3) Démarrage : échelon ou rampe, ordre 2 (RK4) et premier ordre ---------- */
  function demarrage(T){
    const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;
    const { R, K } = REF, L = P.L * 1e-3, J = P.J * 1e-5, U = P.Ud, Tr = P.Tr * 1e-3, Cr = P.Cd;
    const te = L / R, tm = R * J / (K * K), xi = 0.5 * Math.sqrt(tm / te);
    const Et = echT(Tr + 5 * tm + 12 * te, compact ? 4 : 5), tf = Et.max, h = Math.min(te / 6, tf / 3000), n = Math.min(120000, Math.ceil(tf / h));
    const u = t => Tr > 0 ? U * Math.min(1, t / Tr) : U;
    const acc = (cm, Om) => (Om > 1e-9 || cm > Cr) ? (cm - Cr) / J : 0;
    // modèle complet : y = [i, Ω]
    const f2 = (t, i, Om) => [(u(t) - K * Om - R * i) / L, acc(K * i, Om)];
    // premier ordre : i = (u − KΩ)/R
    const f1 = (t, Om) => acc(K * (u(t) - K * Om) / R, Om);
    let i = 0, Om = 0, O1 = 0, t = 0;
    const pas = Math.max(1, Math.floor(n / 600)), S = [[0, 0, 0, 0, u(0) / R]];
    let imax = 0, timax = 0;
    for(let k = 1; k <= n; k++){
      const a1 = f2(t, i, Om), a2 = f2(t + h / 2, i + h / 2 * a1[0], Om + h / 2 * a1[1]), a3 = f2(t + h / 2, i + h / 2 * a2[0], Om + h / 2 * a2[1]), a4 = f2(t + h, i + h * a3[0], Om + h * a3[1]);
      i += h / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]); Om = Math.max(0, Om + h / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]));
      const b1 = f1(t, O1), b2 = f1(t + h / 2, O1 + h / 2 * b1), b3 = f1(t + h / 2, O1 + h / 2 * b2), b4 = f1(t + h, O1 + h * b3);
      O1 = Math.max(0, O1 + h / 6 * (b1 + 2 * b2 + 2 * b3 + b4));
      t += h;
      if(i > imax){ imax = i; timax = t; }
      if(k % pas === 0 || k === n) S.push([t, Om, i, O1, (u(t) - K * O1) / R]);
    }
    const fin = S[S.length - 1], Of = fin[1], cale = Cr >= K * U / R;
    const t5 = (arr, col) => { const v = arr[arr.length - 1][col]; if(v <= 0) return null; for(let k = arr.length - 1; k >= 0; k--) if(Math.abs(arr[k][col] - v) > 0.05 * v) return arr[Math.min(arr.length - 1, k + 1)][0]; return 0; };
    const tr2 = t5(S, 1), tr1 = t5(S, 3);
    const Omax = Math.max(...S.map(q => Math.max(q[1], q[3]))), EO = echelle(0, Math.max(U / K, Omax) * 1.02, 4), ymO = EO.max;
    const EI = echelle(Math.min(0, ...S.map(q => q[2])), Math.max(U / R, imax) * 1.02, 4), ihi = EI.max, ilo2 = EI.min;
    const hh = H - 30 - 34 - 40, g1 = { x: gx, y: 30, l: W - gx - 16, h: hh * 0.55 }, g2 = { x: gx, y: g1.y + g1.h + 40, l: W - gx - 16, h: hh * 0.45 };
    const G1 = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: 0, ymax: ymO, nx: Et.n, ny: EO.n, fmtX: null, fmtY: v => nb(v, EO.d), titreY: 'vitesse Ω (rad/s)' });
    ligne(ctx, S.map(q => [G1.X(q[0]), G1.Y(q[3])]), C.accent2, 1.8, [6, 4]);
    ligne(ctx, S.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.6);
    if(Of > 0) ligne(ctx, [[g1.x, G1.Y(Of)], [g1.x + g1.l, G1.Y(Of)]], C.muted, 1, [3, 4]);
    legende(ctx, C, g1.x + g1.l - (compact ? 178 : 220), g1.y + g1.h - 40, [['modèle complet (ordre 2)', T.chap], ['L négligée (ordre 1)', C.accent2, true]]);
    const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: ilo2, ymax: ihi, nx: Et.n, ny: EI.n, fmtX: Et.fmt, fmtY: v => sg(v, EI.d), titreY: 'courant i (A)', titreX: 'temps t (ms)' });
    if(ilo2 < 0) ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.muted, 1);
    ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(Math.max(ilo2, Math.min(ihi, q[4])))]), C.accent2, 1.8, [6, 4]);
    ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(q[2])]), C.accent, 2.4);
    point(ctx, G2.X(timax), G2.Y(imax), C.accent, 5);
    txt(ctx, 'U/R = ' + nb(U / R, 1) + ' A', g2.x + g2.l - 6, G2.Y(U / R) - 10, C.muted, 'right', 12);
    ligne(ctx, [[g2.x, G2.Y(U / R)], [g2.x + g2.l, G2.Y(U / R)]], C.muted, 1, [3, 4]);
    if(cale){
      badge('Couple résistant supérieur au couple de démarrage KU/R = ' + nb(K * U / R, 2) + ' N·m : le moteur ne démarre pas', 'critique');
    } else if(Tr > 0){
      badge('Rampe de ' + nb(P.Tr, 0) + ' ms : courant maximal ' + nb(imax, 1) + ' A au lieu de ' + nb(U / R, 1) + ' A (U/R) pour un échelon', imax > 0.5 * U / R ? 'critique' : '');
    } else {
      badge('Échelon de ' + nb(U, 0) + ' V : pic de courant de ' + nb(imax, 1) + ' A à ' + ms(timax) + (xi < 1 ? ' ; ξ < 1, la vitesse dépasse sa valeur finale' : ''), 'critique');
    }
    info([
      ['Constantes de temps', 'τ_e = L/R = ' + ms(te) + ' ; τ_m = RJ/K² = ' + ms(tm)],
      ['Amortissement ξ = ½√(τ_m/τ_e)', nb(xi, 2) + (xi >= 1 ? ' : pas de dépassement' : ' : la vitesse dépasse sa valeur finale') + (tm > 10 * te ? ', premier ordre justifié' : '')],
      ['Courant maximal (modèle complet)', cale ? 'U/R = ' + nb(U / R, 1) + ' A, rotor bloqué' : nb(imax, 1) + ' A, atteint à t = ' + ms(timax)],
      ['Vitesse finale', cale ? '0 (rotor bloqué)' : nb(Of, 0) + ' rad/s (' + nb(trmin(Of), 0) + ' tr/min)'],
      ['Temps de réponse à 5 %', cale ? 'sans objet (rotor bloqué)' : 'ordre 2 : ' + (tr2 !== null ? ms(tr2) : '—') + ' ; ordre 1 : ' + (tr1 !== null ? ms(tr1) : '—')]
    ]);
    dessiner.etat = { mode, imax, timax, Of, tr2, tr1 };
  }

  /* ---------- 4) Boucle de vitesse, correcteur proportionnel (§11) ---------- */
  function boucle(T){
    const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;
    const { R, K, L } = REF, { U0, Kh, Kt, vmax } = BOUCLE, J = P.Jb * 1e-5, Kp = P.Kp, Oc = P.Oc, Cr = P.Cb, sat = P.sat;
    const KBO = Kt * Kp * Kh / K, te = L / R, tm = R * J / (K * K), tbf = tm / (1 + KBO), Ofl = KBO / (1 + KBO) * Oc, chute = R * Cr / (K * K) / (1 + KBO);
    const O0 = U0 / K, tsat = sat && 0.95 * Ofl < O0 ? tm * Math.log(O0 / (O0 - 0.95 * Ofl)) : 0;
    // constante de temps la plus lente de la boucle fermée avec L : L J p² + R J p + K²(1 + KBO) = 0
    const dl = (R / L) * (R / L) - 4 * K * K * (1 + KBO) / (L * J), ts = dl >= 0 ? 2 / (R / L - Math.sqrt(dl)) : 2 * L / R;
    const tc = Math.max(9 * ts, tsat + 9 * ts, 12 * te), Et = echT(tc + Math.max(9 * ts, 12 * te), compact ? 3 : 4), tf = Et.max, h = Math.min(te / 6, tf / 3000), n = Math.min(120000, Math.ceil(tf / h));
    const cmd = Om => { const v = Kp * Kt * (Oc - Om); return Kh * (sat ? Math.max(0, Math.min(vmax, v)) : v); };
    const f = (t, i, Om) => [(cmd(Om) - K * Om - R * i) / L, (K * i - (t >= tc ? Cr : 0)) / J];
    let i = 0, Om = 0, t = 0, imax = 0, imin = 0, tSat = 0, tBas = 0, Umax = 0, Umin = 0;
    const pas = Math.max(1, Math.floor(n / 700)), S = [[0, 0, 0, cmd(0)]], zones = []; let z = null;
    for(let k = 1; k <= n; k++){
      const a1 = f(t, i, Om), a2 = f(t + h / 2, i + h / 2 * a1[0], Om + h / 2 * a1[1]), a3 = f(t + h / 2, i + h / 2 * a2[0], Om + h / 2 * a2[1]), a4 = f(t + h, i + h * a3[0], Om + h * a3[1]);
      i += h / 6 * (a1[0] + 2 * a2[0] + 2 * a3[0] + a4[0]); Om += h / 6 * (a1[1] + 2 * a2[1] + 2 * a3[1] + a4[1]); t += h;
      imax = Math.max(imax, i); imin = Math.min(imin, i);
      const v = Kp * Kt * (Oc - Om), sature = sat && (v > vmax || v < 0);
      Umax = Math.max(Umax, Kh * v); Umin = Math.min(Umin, Kh * v); if(sature && v < 0) tBas += h;
      if(sature){ tSat += h; if(!z) z = [t, t]; else z[1] = t; } else if(z){ zones.push(z); z = null; }
      if(k % pas === 0 || k === n) S.push([t, Om, i, cmd(Om)]);
    }
    if(z) zones.push(z);
    const avant = S.filter(q => q[0] < tc), Ofs = avant.length ? avant[avant.length - 1][1] : 0, Ofin = S[S.length - 1][1];
    let tr = null; for(let k = avant.length - 1; k >= 0; k--) if(Math.abs(avant[k][1] - Ofs) > 0.05 * Ofs){ tr = avant[Math.min(avant.length - 1, k + 1)][0]; break; }
    const Omx = Math.max(...avant.map(q => q[1])), dep = Ofs > 0 ? (Omx - Ofs) / Ofs : 0;
    const lin = tt => Ofl * (1 - Math.exp(-tt / tbf)) - (tt >= tc ? chute * (1 - Math.exp(-(tt - tc) / tbf)) : 0);
    const hh = H - 30 - 34 - 40, g1 = { x: gx, y: 30, l: W - gx - 16, h: hh * 0.6 }, g2 = { x: gx, y: g1.y + g1.h + 40, l: W - gx - 16, h: hh * 0.4 };
    const EO = echelle(0, Math.max(Oc, Omx) * 1.08, 4), ymO = EO.max;
    const G1 = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: 0, ymax: ymO, nx: Et.n, ny: EO.n, fmtX: null, fmtY: v => nb(v, EO.d), titreY: compact ? 'Ω (rad/s)' : 'vitesse Ω (rad/s)' });
    ctx.save(); ctx.fillStyle = C.amber; ctx.globalAlpha = 0.13; zones.forEach(([a, b]) => ctx.fillRect(G1.X(a), g1.y, Math.max(1, G1.X(b) - G1.X(a)), g1.h)); ctx.restore();
    ligne(ctx, [[g1.x, G1.Y(Oc)], [g1.x + g1.l, G1.Y(Oc)]], C.muted, 1.2, [3, 4]);
    txt(ctx, 'consigne ' + nb(Oc, 0) + ' rad/s', g1.x + g1.l - 6, G1.Y(Oc) - 10, C.muted, 'right', 12);
    ligne(ctx, [[G1.X(tc), g1.y], [G1.X(tc), g1.y + g1.h]], C.amber, 1.2, [5, 4]);
    txt(ctx, 'charge ' + nb(Cr, 2) + ' N·m', G1.X(tc) + 6, g1.y + g1.h - 12, C.amber, 'left', 12, true);
    const ql = []; for(let k = 0; k <= 400; k++){ const tt = tf * k / 400; ql.push([G1.X(tt), G1.Y(Math.max(0, Math.min(ymO, lin(tt))))]); }
    ligne(ctx, ql, C.accent2, 1.8, [6, 4]);
    ligne(ctx, S.map(q => [G1.X(q[0]), G1.Y(Math.max(0, Math.min(ymO, q[1])))]), T.chap, 2.6);
    // légende sur une ligne, au-dessus du graphe à droite ; zones de saturation nommées sur place
    legendeLigne(ctx, C, g1.x + g1.l, g1.y - 12, compact ? [['simulation', T.chap], ['modèle linéaire', C.accent2, true]] : [['simulation (modèle complet)', T.chap], ['modèle linéaire du 1er ordre', C.accent2, true]]);
    zones.forEach(([a, b]) => { const l = G1.X(b) - G1.X(a); if(l > 52) txt(ctx, l > 110 ? 'hacheur saturé' : 'saturé', G1.X(a) + 5, g1.y + 12, C.amber, 'left', 12, true); });
    const EI = echelle(imin < -0.05 ? imin * 1.05 : 0, Math.max(imax, 1) * 1.05, 2), ihi = EI.max, ilo = EI.min;
    const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: ilo, ymax: ihi, nx: Et.n, ny: EI.n, fmtX: Et.fmt, fmtY: v => sg(v, EI.d), titreY: 'courant i (A)', titreX: 'temps t (ms)' });
    if(ilo < 0) ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.muted, 1);
    ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(Math.max(ilo, Math.min(ihi, q[2])))]), C.accent, 2.2);
    const chuteSim = Ofs - Ofin;
    const horsPlage = Umax > U0 * 1.001 || Umin < -0.001, valide = tbf > 5 * te;
    if(sat && tSat > 0.2 * tbf) badge('Le hacheur sature (α bloqué à ' + (tBas > 0.5 * tSat ? '0' : tBas > 0 ? '0 ou 1' : '1') + ') pendant ' + ms(tSat) + ' : réponse plus lente que le modèle linéaire, courant jusqu\'à ' + nb(imax, 1) + ' A', 'critique');
    else if(dep > 0.02) badge('Dépassement de ' + nb(100 * dep, 0) + ' % : τe = ' + ms(te) + ' n\'est plus négligeable devant τm/(1 + KBO) = ' + ms(tbf), 'critique');
    else if(!sat && horsPlage) badge('Hacheur idéal, sans limite : il faudrait jusqu\'à ' + nb(Umax, 0) + ' V (le hacheur n\'en a que 24) et ' + nb(imax, 0) + ' A', 'critique');
    else badge('Pas de saturation (0 ≤ α ≤ 1) : la réponse suit le modèle linéaire du premier ordre');
    info([
      ['Gain de boucle K_{BO} = K_t·K_p·K_h/K', nb(KBO, KBO < 10 ? 1 : 0)],
      ['Constante de temps en boucle fermée', 'τ_m/(1 + K_{BO}) = ' + ms(tbf) + ' (τ_m = ' + ms(tm) + ')' + (valide ? '' : ', pas ≫ τ_e = ' + ms(te))],
      ['Écart statique Ω_{c0} − Ω', 'prévu ' + nb(Oc - Ofl, 1) + ' rad/s ; simulé ' + nb(Oc - Ofs, 1) + ' rad/s'],
      ['Temps de réponse à 5 %', 'modèle linéaire ' + ms(3 * tbf) + ' ; simulation ' + (tr !== null ? ms(tr) : '—')],
      ['Chute de vitesse due à la charge', 'prévue ' + nb(chute, chute < 10 ? 2 : 1) + ' rad/s ; simulée ' + nb(chuteSim, chute < 10 ? 2 : 1) + ' rad/s']
    ]);
    dessiner.etat = { mode, KBO, tr, imax, Ofs, chuteSim, tSat, dep };
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire(); visibles();
    if(mode === 'quad') quadrants(T);
    else if(mode === 'rend') rendement(T);
    else if(mode === 'dem') demarrage(T);
    else boucle(T);
  }
  window.drawMcc = dessiner;

  document.querySelectorAll('#mcc-simu [data-mcc-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mccMode;
    document.querySelectorAll('#mcc-simu [data-mcc-mode]').forEach(x => x.classList.toggle('active', x === b));
    dessiner();
  }));
  document.querySelectorAll('#mcc-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
  lire(); visibles();
})();
