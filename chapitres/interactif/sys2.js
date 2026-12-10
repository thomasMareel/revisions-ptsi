/* ===== Systèmes du 2ᵉ ordre, 1ʳᵉ année (sys2, préfixe s2) =====
   Simulateur « Systèmes du deuxième ordre » (drawSys2), cinq cas :
   - réponses temporelles à un échelon, une impulsion, une rampe ou une sinusoïde (§2, §6), avec D₁, t₁, Tp,
     t_m et t_r5% sur la réponse indicielle, et les pôles dans le plan complexe (§1) ;
   - abaque du temps de réponse réduit t_r5%·ω₀ (calcul exact, échelles logarithmiques) et réponse réduite (§2) ;
   - résonance : Bode en gain et en phase, pic (ω_r, Q_r), K/(2ξ) en ω₀, bande passante à −3 dB (§3) ;
   - réglage d'un gain : boucle fermée d'une FTBO K/(p(1 + τp)), ξ = 1/(2√(Kτ)), ω₀ = √(K/τ), lieu des pôles (§5) ;
   - identification : relevés bruités (nacelle du §4, exercice 07, système apériodique) et modèle superposé (§4).
   Expressions exactes du cours ; sinusoïde intégrée par Runge-Kutta 4. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const $ = id => document.getElementById('s2-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const nb = I.nb, TAU = 2 * Math.PI, DEG = 180 / Math.PI, lg = Math.log10, dix = v => Math.pow(10, v);
  const POL = '"Source Sans 3", system-ui, sans-serif', MONO = '12px "JetBrains Mono", ui-monospace, monospace';
  const XI07 = 0.7;

  /* ---------- réponses réduites (K = 1, ω₀ = 1, x = ω₀t) ---------- */
  const CRIT = 1e-4;
  function indicielle(xi, x){
    if(x <= 0) return 0;
    if(Math.abs(xi - 1) < CRIT) return 1 - (1 + x) * Math.exp(-x);
    if(xi < 1){ const r = Math.sqrt(1 - xi * xi); return 1 - Math.exp(-xi * x) * (Math.cos(r * x) + xi / r * Math.sin(r * x)); }
    const r = Math.sqrt(xi * xi - 1), p1 = -xi + r, p2 = -xi - r;
    return 1 + (p2 * Math.exp(p1 * x) - p1 * Math.exp(p2 * x)) / (p1 - p2);
  }
  function impulsionnelle(xi, x){
    if(x <= 0) return 0;
    if(Math.abs(xi - 1) < CRIT) return x * Math.exp(-x);
    if(xi < 1){ const r = Math.sqrt(1 - xi * xi); return Math.exp(-xi * x) * Math.sin(r * x) / r; }
    const r = Math.sqrt(xi * xi - 1), p1 = -xi + r, p2 = -xi - r;
    return (Math.exp(p1 * x) - Math.exp(p2 * x)) / (p1 - p2);
  }
  const D1 = xi => xi < 1 ? Math.exp(-Math.PI * xi / Math.sqrt(1 - xi * xi)) : 0;
  function dicho(f, a, b){ let fa = f(a); for(let i = 0; i < 60; i++){ const m = (a + b) / 2, fm = f(m); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  // temps de réponse à 5 % réduit : dernière sortie de la bande ±5 % ; k = rang du dernier extremum hors de la bande
  function tr5(xi){
    if(xi < 1 && Math.abs(xi - 1) >= CRIT){
      const r = Math.sqrt(1 - xi * xi), d = D1(xi);
      let k = 0; while(Math.pow(d, k + 1) > 0.05) k++;
      if(k === 0) return { x: dicho(x => indicielle(xi, x) - 0.95, 0, Math.PI / r), k: 0 };
      return { x: dicho(x => Math.abs(indicielle(xi, x) - 1) - 0.05, k * Math.PI / r, (k + 1) * Math.PI / r), k };
    }
    let b = 1; while(indicielle(xi, b) < 0.95) b *= 2;
    return { x: dicho(x => indicielle(xi, x) - 0.95, 0, b), k: 0 };
  }
  function passage(xi, niv){ let b = 0.05; while(indicielle(xi, b) < niv) b += 0.05; return dicho(x => indicielle(xi, x) - niv, b - 0.05, b); }
  // réponse réduite à e = sin(u x) depuis le repos (Runge-Kutta 4)
  function sinus(xi, u, xmax){
    const n = Math.min(24000, Math.ceil(xmax / Math.min(0.04, 0.25 / u))), h = xmax / n, out = [[0, 0]];
    const f = (x, y, v) => Math.sin(u * x) - 2 * xi * v - y;
    let y = 0, v = 0;
    for(let i = 0; i < n; i++){
      const x = i * h;
      const a1 = v, b1 = f(x, y, v);
      const a2 = v + h / 2 * b1, b2 = f(x + h / 2, y + h / 2 * a1, v + h / 2 * b1);
      const a3 = v + h / 2 * b2, b3 = f(x + h / 2, y + h / 2 * a2, v + h / 2 * b2);
      const a4 = v + h * b3, b4 = f(x + h, y + h * a3, v + h * b3);
      y += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); v += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
      out.push([x + h, y]);
    }
    return out;
  }
  const modH = (xi, u) => 1 / Math.hypot(1 - u * u, 2 * xi * u);
  const phH = (xi, u) => -DEG * Math.atan2(2 * xi * u, 1 - u * u);
  const uR = xi => xi < Math.SQRT1_2 ? Math.sqrt(1 - 2 * xi * xi) : null;
  const QR = xi => xi < Math.SQRT1_2 ? 1 / (2 * xi * Math.sqrt(1 - xi * xi)) : 1;
  const uBP = xi => { const a = 1 - 2 * xi * xi; return Math.sqrt(a + Math.sqrt(a * a + 1)); };

  /* ---------- mise en forme ---------- */
  function graduer(lo, hi, nMax){
    const brut = (hi - lo) / nMax, e = Math.pow(10, Math.floor(lg(brut))), m = brut / e;
    const pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
    const a = Math.floor(lo / pas + 1e-9) * pas, b = Math.ceil(hi / pas - 1e-9) * pas;
    return { a, b, n: Math.max(1, Math.round((b - a) / pas)), pas };
  }
  const decPas = pas => { const e = Math.floor(lg(pas) + 1e-9); return Math.max(0, -e) + (Math.abs(pas / Math.pow(10, e) - 2.5) < 1e-6 ? 1 : 0); };
  const ft = t => t < 0.1 ? nb(1000 * t, 1) + ' ms' : nb(t, t < 10 ? 2 : 1) + ' s';
  const fw = w => nb(w, Math.abs(w) < 10 ? 2 : 1);
  const fdB = g => (g >= 0 ? '+' : '') + nb(g, 1) + ' dB';
  const txt = (ctx, s, x, y, c, al, taille, gras, fond) => {
    ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
    if(fond && typeof __texteDetoure === 'function') __texteDetoure(ctx, s, x, y); else ctx.fillText(s, x, y);
  };
  // grandeur en italique avec indices d'un caractère (« t_r_5_% » → t_{r5%}) ; pavé de fond facultatif
  const gr = (ctx, spec, x, y, c, al, taille, fond) => {
    ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
    if(typeof __grandeur !== 'function'){ txt(ctx, spec.replace(/_/g, ''), x, y, c, al, taille, false, fond); return; }
    if(fond){
      ctx.save(); ctx.globalAlpha = 0; const l = __grandeur(ctx, spec, x, y, taille || 14); ctx.restore();
      const x0 = al === 'right' ? x - l : al === 'center' ? x - l / 2 : x, t = taille || 14;
      ctx.fillStyle = typeof __CV === 'function' ? __CV().paper : '#fff'; ctx.fillRect(x0 - 3, y - t * 0.62, l + 6, t * 1.3);
    }
    ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
    __grandeur(ctx, spec, x, y, taille || 14);
  };
  const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const point = (ctx, x, y, c, r, creux) => { ctx.beginPath(); ctx.arc(x, y, r || 4, 0, TAU); if(creux){ ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } };
  const croix = (ctx, x, y, c, r) => { ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); };
  // cote à double flèche
  function cote(ctx, x1, y1, x2, y2, c){
    if(Math.hypot(x2 - x1, y2 - y1) < 16){ ligne(ctx, [[x1, y1], [x2, y2]], c, 1.6); return; }
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    I.fleche(ctx, mx, my, x1, y1, c, 1.5, 7); I.fleche(ctx, mx, my, x2, y2, c, 1.5, 7);
  }
  function legende(ctx, C, x, y, items, droite){
    ctx.font = '13px ' + POL;
    const lmax = Math.max(...items.map(it => ctx.measureText(it[0]).width)) + 32, x0 = droite ? x - lmax : x;
    items.forEach(([lib, c, style], i) => {
      const yy = y + 19 * i;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x0 - 4, yy - 9, lmax + 6, 18); ctx.globalAlpha = 1;
      if(style === 'points'){ [x0 + 4, x0 + 11, x0 + 18].forEach(px => point(ctx, px, yy, c, 2.4)); }
      else ligne(ctx, [[x0, yy], [x0 + 22, yy]], c, style === 'tirets' ? 1.6 : 2.4, style === 'tirets' ? [5, 4] : null);
      txt(ctx, lib, x0 + 28, yy, C.ink, 'left', 13);
    });
  }
  // repère vertical étiqueté en pied de graphe, l'étiquette passe à gauche près du bord droit
  const piedDe = (ctx, spec, X, y, c, g, place) => { const d = X + (place || 64) > g.x + g.l; gr(ctx, spec, X + (d ? -5 : 5), y, c, d ? 'right' : 'left', 14, true); };
  const zone = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };
  function bande(ctx, C, G, g, v){
    ctx.fillStyle = C.green; ctx.globalAlpha = 0.13; ctx.fillRect(g.x, G.Y(1.05 * v), g.l, G.Y(0.95 * v) - G.Y(1.05 * v)); ctx.globalAlpha = 1;
    ligne(ctx, [[g.x, G.Y(v)], [g.x + g.l, G.Y(v)]], C.ink, 1, [4, 4]);
  }

  // plan complexe isotrope (même échelle sur les deux axes) : réel de −xg à xd, imaginaire de −ym à ym (rad/s)
  function plan(T, g, xg, xd, ym, titre){
    const pas = I.pasRond(Math.max(xg + xd, 2 * ym) / 5);
    let nD = Math.max(1, Math.ceil(xd / pas - 1e-9));
    let nG = Math.max(1, Math.ceil(xg / pas - 1e-9)), nY = Math.max(1, Math.ceil(ym / pas - 1e-9));
    const s = Math.min(g.l / ((nG + nD) * pas), g.h / (2 * nY * pas));
    nY = Math.max(nY, Math.floor(g.h / (2 * pas * s) + 1e-6));
    // largeur en trop : un tiers à droite (place des étiquettes), le reste à gauche
    const libre = Math.max(0, Math.floor(g.l / (pas * s) + 1e-6) - nG - nD), aD = Math.min(Math.ceil(libre / 3), nD + 1);
    nD += aD; nG += libre - aD;
    const l = (nG + nD) * pas * s, h = 2 * nY * pas * s, cadre = { x: g.x + g.l - l, y: g.y + (g.h - h) / 2, l, h };
    const kx = Math.ceil(40 / (pas * s)), ky = Math.ceil(20 / (pas * s)), d = decPas(pas);
    const G = I.graphe(T, cadre, { xmin: -nG * pas, xmax: nD * pas, ymin: -nY * pas, ymax: nY * pas, nx: nG + nD, ny: 2 * nY,
      fmtX: v => Math.round(v / pas) % kx || Math.round(v / pas) === -nG ? '' : nb(v, d), fmtY: v => Math.round(v / pas) % ky ? '' : nb(v, d), titreY: titre || 'Im', titreX: 'Re (rad/s)' });
    const { ctx, C } = T;
    zone(ctx, cadre);
    ligne(ctx, [[cadre.x, G.Y(0)], [cadre.x + l, G.Y(0)]], C.ink, 1.2);
    ligne(ctx, [[G.X(0), cadre.y], [G.X(0), cadre.y + h]], C.ink, 1.2);
    ctx.restore();
    G.cadre = cadre; G.s = s;
    return G;
  }
  function polesDe(xi, w0){
    if(Math.abs(xi - 1) < CRIT) return { type: 'critique', p: [[-w0, 0], [-w0, 0]] };
    if(xi < 1){ const wp = w0 * Math.sqrt(1 - xi * xi); return { type: 'pseudo', p: [[-xi * w0, wp], [-xi * w0, -wp]], wp }; }
    const r = Math.sqrt(xi * xi - 1);
    return { type: 'aperiodique', p: [[-w0 * (xi - r), 0], [-w0 * (xi + r), 0]] };
  }
  const textePoles = (Po) => Po.type === 'pseudo' ? fw(Po.p[0][0]) + ' ± ' + fw(Po.wp) + ' j' : Po.type === 'critique' ? fw(Po.p[0][0]) + ' (pôle double)' : fw(Po.p[0][0]) + ' et ' + fw(Po.p[1][0]) + ' (réels)';

  /* ================= Simulateur ================= */
  let mode = 'temps';
  const P = {};
  const TOUS = ['entree', 'xi', 'w0', 'k', 'u', 'kb', 'tau', 'rel'];
  const RELEVES = {
    nacelle: { K: 1, w0: 15.8, xi: 0.25, E0: 20, dt: 0.01, tf: 1.2, unite: '°', titre: 'angle (°), échelon de 20°', bruit: 0.15, graine: 7 },
    exo07: { K: 2, w0: 4.21, xi: 0.358, E0: 1, dt: 0.1, tf: 4, unite: 'V', titre: 'sortie (V), échelon de 1 V', bruit: 0.015, graine: 11 },
    aper: { K: 1.5, w0: 4, xi: 1.25, E0: 2, dt: 0.05, tf: 4, unite: 'V', titre: 'sortie (V), échelon de 2 V', bruit: 0.02, graine: 5 }
  };
  // relevé bruité, reproductible (générateur congruentiel, bruit presque gaussien)
  const cacheReleves = {};
  function releve(nom){
    if(cacheReleves[nom]) return cacheReleves[nom];
    const R = RELEVES[nom]; let g = R.graine * 2654435761 % 4294967296;
    const alea = () => { g = (1664525 * g + 1013904223) % 4294967296; return g / 4294967296; };
    const pts = [];
    for(let t = 0; t <= R.tf + 1e-9; t += R.dt){
      const b = (alea() + alea() + alea() + alea() - 2) * Math.sqrt(3) * R.bruit;
      pts.push([t, R.K * R.E0 * indicielle(R.xi, R.w0 * t) + (t > 0 ? b : 0)]);
    }
    return (cacheReleves[nom] = pts);
  }

  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.tagName === 'SELECT' ? e.value : +e.value; });
    const u = dix(P.u), Kb = dix(P.kb);
    $('xi-val').textContent = nb(P.xi, 2); $('w0-val').textContent = nb(P.w0, 1) + ' rad/s'; $('k-val').textContent = nb(P.k, 2);
    $('u-val').textContent = nb(u, 2) + ' (ω = ' + fw(u * P.w0) + ' rad/s)';
    $('kb-val').textContent = nb(Kb, Kb < 10 ? 2 : 1) + ' s⁻¹'; $('tau-val').textContent = nb(P.tau, 2) + ' s';
  }
  function visibles(){
    const v = { entree: mode === 'temps', xi: mode !== 'boucle', w0: mode !== 'boucle', k: mode === 'temps' || mode === 'bode' || mode === 'identif',
      u: mode === 'bode' || (mode === 'temps' && P.entree === 'sinus'), kb: mode === 'boucle', tau: mode === 'boucle', rel: mode === 'identif' };
    TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = v[c] ? '' : 'none'; });
  }
  // Tuiles : texte échappé, puis indices des notations du cours (ωp, Tp, tm, tr, Qr, ωBP, εv) en <sub>
  function indices(s){
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/ωp\b/g, 'ω<sub>p</sub>').replace(/ωBP\b/g, 'ω<sub>BP</sub>').replace(/εv\b/g, 'ε<sub>v</sub>')
      .replace(/\bTp\b/g, 'T<sub>p</sub>').replace(/\btm\b/g, 't<sub>m</sub>').replace(/\bQr\b/g, 'Q<sub>r</sub>')
      .replace(/\btr5%/g, 't<sub>r5%</sub>').replace(/\btr\b/g, 't<sub>r</sub>');
  }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).innerHTML = indices(x[0]); $('i' + i).innerHTML = indices(x[1]); $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
  function badgeRegime(xi){
    if(Math.abs(xi - 1) < CRIT) badge('Régime critique : ξ = 1, pôle réel double', 'critique');
    else if(xi < 1) badge('Régime pseudo-périodique : ξ < 1, deux pôles complexes conjugués', 'pseudo');
    else badge('Régime apériodique : ξ > 1, deux pôles réels', 'aperiodique');
  }

  /* ---------- pôles dans le plan complexe (cas « réponses temporelles ») ---------- */
  function dessinerPoles(T, gp, xi, w0){
    const { ctx, C } = T, Po = polesDe(xi, w0), xg = 1.15 * Math.max(w0, ...Po.p.map(q => -q[0]));
    const G = plan(T, gp, xg, 0.28 * xg, 1.12 * w0), O = [G.X(0), G.Y(0)], R0 = w0 * G.s;
    zone(ctx, G.cadre);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(O[0], O[1], R0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    if(Po.type === 'pseudo'){
      const [a, b] = [G.X(Po.p[0][0]), G.Y(Po.p[0][1])], al = Math.acos(xi);
      ligne(ctx, [O, [a, b]], C.muted, 1.2);
      ligne(ctx, [[a, b], [a, G.Y(0)]], C.accent2, 1, [3, 3]); ligne(ctx, [[a, b], [O[0], b]], C.accent2, 1, [3, 3]);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(O[0], O[1], Math.min(26, 0.45 * R0), -Math.PI, -Math.PI + al); ctx.stroke();
      const ra = Math.min(26, 0.45 * R0) + 11;
      gr(ctx, 'α', O[0] + ra * Math.cos(-Math.PI + al / 2), O[1] + ra * Math.sin(-Math.PI + al / 2), C.amber, 'center', 14, true);
      gr(ctx, '−ξω_0', a, G.Y(0) + 13, C.accent2, 'center', 13, true);
      gr(ctx, 'ω_p', O[0] + 5, b, C.accent2, 'left', 13, true);
    }
    gr(ctx, 'ω_0', G.X(-w0) - 5, G.Y(0) - 12, C.muted, 'right', 13, true);
    Po.p.forEach(q => croix(ctx, G.X(q[0]), G.Y(q[1]), T.chap, 6));
    if(Po.type === 'critique') txt(ctx, '× 2', G.X(-w0) + 9, G.Y(0) - 12, T.chap, 'left', 12, true, true);
    ctx.restore();
    return Po;
  }

  /* ---------- 1. réponses temporelles ---------- */
  function dessinerTemps(T, g, gp){
    const { ctx, C } = T, xi = P.xi, w0 = P.w0, K = P.k, e = P.entree, u = dix(P.u);
    const R = tr5(xi), d1 = D1(xi), r = xi < 1 ? Math.sqrt(1 - xi * xi) : 0, wp = w0 * r;
    let xv = e === 'sinus' ? Math.max(Math.min(1.3 * R.x, 120), 4 * TAU / u) : e === 'rampe' ? Math.max(1.3 * R.x, 10) : Math.max(1.4 * R.x, 6);
    const gt = graduer(0, xv / w0, g.l < 360 ? 4 : 6), tmax = gt.b, xmax = tmax * w0, n = 700;
    let pts = [], ent = null;
    if(e === 'echelon' || e === 'impulsion'){
      for(let i = 0; i <= n; i++){ const x = xmax * i / n; pts.push([x / w0, e === 'echelon' ? K * indicielle(xi, x) : K * w0 * impulsionnelle(xi, x)]); }
    } else if(e === 'rampe'){
      let s = 0, prev = 0; ent = [];
      for(let i = 0; i <= n; i++){ const t = tmax * i / n, v = indicielle(xi, w0 * t); if(i) s += (prev + v) / 2 * tmax / n; prev = v; pts.push([t, K * s]); ent.push([t, t]); }
    } else {
      const S = sinus(xi, u, xmax), pas = Math.max(1, Math.floor(S.length / 1400));
      pts = S.filter((_, i) => i % pas === 0).map(q => [q[0] / w0, K * q[1]]);
      ent = []; for(let i = 0; i <= 1400; i++){ const x = xmax * i / 1400; ent.push([x / w0, Math.sin(u * x)]); }
    }
    const vals = pts.map(q => q[1]).concat(ent ? ent.map(q => q[1]) : []);
    let lo = Math.min(0, ...vals), hi = Math.max(...vals);
    if(e === 'echelon') hi = Math.max(hi, K) * (xi < 1 ? 1.32 : 1.12);
    else if(e === 'sinus'){ const A = Math.max(Math.abs(lo), Math.abs(hi)) * 1.1; lo = -A; hi = A; }
    else { hi *= 1.12; lo = lo < 0 ? lo * 1.15 : 0; }
    const gs = graduer(lo, hi, g.h < 220 && e !== 'sinus' ? 4 : 6);
    const titres = { echelon: 's(t), échelon unité', impulsion: 'h(t), impulsion unité (s⁻¹)', rampe: 'e(t) = t et s(t)', sinus: 'e(t) = sin ωt et s(t)' };
    const G = I.graphe(T, g, { xmin: 0, xmax: tmax, ymin: gs.a, ymax: gs.b, nx: gt.n, ny: gs.n, fmtX: v => nb(v, decPas(gt.pas)), fmtY: v => nb(v, decPas(gs.pas)), titreY: titres[e], titreX: 't (s)' });
    const yb = g.y + g.h - 12, Po = polesDe(xi, w0);
    zone(ctx, g);
    if(gs.a < 0) ligne(ctx, [[g.x, G.Y(0)], [g.x + g.l, G.Y(0)]], C.ink, 1);
    let lignes = [['Pôles (rad/s)', textePoles(Po)]];
    if(e === 'echelon'){
      bande(ctx, C, G, g, K);
      ligne(ctx, pts.map(q => [G.X(q[0]), G.Y(q[1])]), T.chap, 2.6);
      const t10 = passage(xi, 0.1) / w0, t90 = passage(xi, 0.9) / w0, tr = R.x / w0;
      point(ctx, G.X(t10), G.Y(0.1 * K), C.amber, 3.5); point(ctx, G.X(t90), G.Y(0.9 * K), C.amber, 3.5);
      ligne(ctx, [[G.X(t10), G.Y(0.1 * K)], [G.X(t10), yb]], C.amber, 1, [2, 3]); ligne(ctx, [[G.X(t90), G.Y(0.9 * K)], [G.X(t90), yb]], C.amber, 1, [2, 3]);
      cote(ctx, G.X(t10), yb, G.X(t90), yb, C.amber);
      if(G.X(t90) - G.X(t10) > 30) gr(ctx, 't_m', (G.X(t10) + G.X(t90)) / 2, yb - 12, C.amber, 'center', 14, true);
      else gr(ctx, 't_m', G.X(t10), yb - 13, C.amber, 'left', 14, true);
      ligne(ctx, [[G.X(tr), G.Y(K * indicielle(xi, R.x))], [G.X(tr), g.y + g.h]], C.green, 1.4, [4, 3]);
      piedDe(ctx, 't_r_5_%', G.X(tr), yb, C.green, g);
      if(xi < 1 && d1 > 0.002){
        const t1 = Math.PI / wp, ym = G.Y(K * (1 + d1));
        ligne(ctx, [[G.X(t1), ym], [G.X(t1), g.y + g.h]], C.muted, 1, [2, 3]);
        gr(ctx, 't_1', G.X(t1) + 5, yb, C.muted, 'left', 14, true);
        cote(ctx, G.X(t1), G.Y(K), G.X(t1), ym, C.accent);
        const eD = 'D₁ = ' + nb(100 * d1, d1 < 0.1 ? 1 : 0) + ' %'; ctx.font = '600 13px ' + POL; const lD = ctx.measureText(eD).width / 2 + 5;
        txt(ctx, eD, Math.max(g.x + lD, Math.min(g.x + g.l - lD, G.X(t1))), ym - 12, C.accent, 'center', 13, true, true);
        if(3 * t1 < tmax * 0.97){
          const yc = ym - 30, y2 = G.Y(K * (1 + d1 * d1));
          ligne(ctx, [[G.X(t1), ym - 20], [G.X(t1), yc - 4]], C.accent2, 1, [2, 3]); ligne(ctx, [[G.X(3 * t1), y2 - 4], [G.X(3 * t1), yc - 4]], C.accent2, 1, [2, 3]);
          cote(ctx, G.X(t1), yc, G.X(3 * t1), yc, C.accent2);
          gr(ctx, 'T_p', (G.X(t1) + G.X(3 * t1)) / 2, yc - 11, C.accent2, 'center', 14, true);
        }
      }
      lignes.push(['Dépassement D₁ à t₁ = π/ωp', xi < 1 ? nb(100 * d1, d1 < 0.1 ? 1 : 0) + ' % à ' + ft(Math.PI / wp) : 'aucun (ξ ≥ 1)'],
        ['Pseudo-période Tp = 2π/ωp', xi < 1 ? ft(TAU / wp) : 'aucune (pas d\'oscillation)'],
        ['Temps de montée tm (10 → 90 %)', ft(t90 - t10) + ' (tm·ω₀ = ' + nb((t90 - t10) * w0, 2) + ')'],
        ['Temps de réponse à 5 %', ft(tr) + ' (tr·ω₀ = ' + nb(R.x, 2) + ')']);
    }
    if(e === 'impulsion'){
      ligne(ctx, pts.map(q => [G.X(q[0]), G.Y(q[1])]), T.chap, 2.6);
      let xm;
      if(Math.abs(xi - 1) < CRIT) xm = 1; else if(xi < 1) xm = Math.acos(xi) / r; else { const q = Math.sqrt(xi * xi - 1), p1 = -xi + q, p2 = -xi - q; xm = Math.log(p2 / p1) / (p1 - p2); }
      const tm0 = xm / w0, hm = K * w0 * impulsionnelle(xi, xm), pente = K * w0 * w0;
      const ts = Math.min(0.75 * hm / pente, tmax * 0.5);
      ligne(ctx, [[G.X(0), G.Y(0)], [G.X(ts), G.Y(pente * ts)]], C.accent2, 1.6, [6, 4]);
      point(ctx, G.X(tm0), G.Y(hm), C.accent, 4.5);
      txt(ctx, 'maximum', G.X(tm0) + 9, G.Y(hm) - 2, C.accent, 'left', 13, true, true);
      if(xi < 1) for(let k = 1; k * Math.PI / wp < tmax; k++) point(ctx, G.X(k * Math.PI / wp), G.Y(0), C.muted, 3.5, true);
      legende(ctx, C, g.x + g.l - 10, g.y + 16, [['tangente à l\'origine (pente Kω₀²)', C.accent2, 'tirets']], true);
      lignes.push(['Pente à l\'origine Kω₀²', nb(pente, pente < 10 ? 2 : pente < 100 ? 1 : 0) + ' s⁻²'],
        ['Maximum ' + (xi < 1 ? 'à arccos(ξ)/ωp' : 'de h(t)'), nb(hm, hm < 10 ? 2 : 1) + ' s⁻¹ à ' + ft(tm0)],
        ['Annulations (kπ/ωp)', xi < 1 ? 'tous les ' + ft(Math.PI / wp) + ' (extremums de l\'indicielle)' : 'aucune (ξ ≥ 1)'],
        ['Aire sous la courbe', nb(K, 2) + ' = K (h est la dérivée de l\'indicielle)']);
    }
    if(e === 'rampe'){
      ligne(ctx, ent.map(q => [G.X(q[0]), G.Y(q[1])]), C.muted, 1.6, [6, 4]);
      ligne(ctx, pts.map(q => [G.X(q[0]), G.Y(q[1])]), T.chap, 2.6);
      const unite = Math.abs(K - 1) < 0.005, lag = 2 * xi / w0;
      if(unite){
        const t = 0.62 * tmax, s = pts[Math.round(0.62 * n)][1];
        if((G.X(t) - G.X(t - lag)) > 12){
          cote(ctx, G.X(t - lag), G.Y(s), G.X(t), G.Y(s), C.accent2);
          txt(ctx, 'retard 2ξ/ω₀', G.X(t - lag) - 6, G.Y(s), C.accent2, 'right', 13, true, true);
          cote(ctx, G.X(t), G.Y(s), G.X(t), G.Y(t), C.accent);
          gr(ctx, 'ε_v', G.X(t) + 6, (G.Y(s) + G.Y(t)) / 2 - 4, C.accent, 'left', 14, true);
        }
      } else txt(ctx, 'K ≠ 1 : pentes différentes, l\'écart croît sans limite', g.x + 10, g.y + 16, C.accent, 'left', 13, true, true);
      legende(ctx, C, g.x + 10, g.y + 16, [['consigne e(t) = t', C.muted, 'tirets'], ['sortie s(t)', T.chap]]);
      lignes.push(['Départ', 'à tangente horizontale'],
        ['Retard en régime établi 2ξ/ω₀', unite ? ft(lag) : 'sans objet (K ≠ 1)'],
        ['Écart de traînage εv (a = 1)', unite ? nb(lag, lag < 0.1 ? 3 : 2) : 'croît sans limite (K ≠ 1)'],
        ['Gain statique K', nb(K, 2) + (unite ? ' : la sortie suit la rampe' : ' : pente de la sortie K·a')]);
    }
    if(e === 'sinus'){
      const A = K * modH(xi, u), phi = phH(xi, u);
      ligne(ctx, ent.map(q => [G.X(q[0]), G.Y(q[1])]), C.muted, 1.4, [6, 4]);
      ligne(ctx, [[g.x + 0.55 * g.l, G.Y(A)], [g.x + g.l, G.Y(A)]], C.amber, 1.2, [3, 3]); ligne(ctx, [[g.x + 0.55 * g.l, G.Y(-A)], [g.x + g.l, G.Y(-A)]], C.amber, 1.2, [3, 3]);
      ligne(ctx, pts.map(q => [G.X(q[0]), G.Y(q[1])]), T.chap, 2.4);
      legende(ctx, C, g.x + g.l - 10, g.y + 14, [['entrée e(t)', C.muted, 'tirets'], ['sortie s(t)', T.chap]], true);
      const ur = uR(xi);
      lignes = [['Pulsation ω = u·ω₀', fw(u * w0) + ' rad/s (u = ' + nb(u, 2) + ')'],
        ['Gain |H(jω)|', nb(A, A < 10 ? 3 : 2) + ' (' + fdB(20 * lg(A)) + ')'],
        ['Déphasage φ', nb(phi, 0) + '° (retard de ' + ft(-phi / DEG / (u * w0)) + ')'],
        ['Amplitude en régime permanent', nb(A, A < 10 ? 3 : 2) + ' × amplitude de l\'entrée'],
        ['Résonance', ur ? 'en ωr = ' + fw(ur * w0) + ' rad/s' : 'aucune (ξ ≥ 0,71)']];
    }
    ctx.restore();
    if(gp) dessinerPoles(T, gp, xi, w0);
    return lignes;
  }

  /* ---------- 2. abaque du temps de réponse ---------- */
  function grilleLog(T, g, o){
    const { ctx, C } = T;
    const X = v => g.x + (lg(v) - o.x0) / (o.x1 - o.x0) * g.l, Y = v => g.y + g.h - (lg(v) - o.y0) / (o.y1 - o.y0) * g.h;
    ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = C.grid;
    const traits = (a0, a1, f) => { for(let d = Math.floor(a0); d <= Math.ceil(a1); d++) for(let m = 1; m <= 9; m++){ const v = m * dix(d), l = lg(v); if(l < a0 - 1e-9 || l > a1 + 1e-9) continue; ctx.globalAlpha = m === 1 ? 1 : 0.5; f(v); } };
    traits(o.x0, o.x1, v => { ctx.beginPath(); ctx.moveTo(X(v), g.y); ctx.lineTo(X(v), g.y + g.h); ctx.stroke(); });
    traits(o.y0, o.y1, v => { ctx.beginPath(); ctx.moveTo(g.x, Y(v)); ctx.lineTo(g.x + g.l, Y(v)); ctx.stroke(); });
    ctx.globalAlpha = 1; ctx.font = MONO; ctx.fillStyle = C.muted;
    ctx.textBaseline = 'top'; o.etX.forEach(v => { ctx.textAlign = 'center'; ctx.fillText(nb(v, v < 1 ? 1 : 0), X(v), g.y + g.h + 4); });
    ctx.textBaseline = 'middle'; o.etY.forEach(v => { ctx.textAlign = 'right'; ctx.fillText(nb(v, v < 1 ? 1 : 0), g.x - 5, Y(v)); });
    ctx.strokeStyle = C.muted; ctx.strokeRect(g.x + 0.5, g.y + 0.5, g.l, g.h);
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.textBaseline = 'bottom';
    if(o.titreY){ ctx.textAlign = 'left'; if(typeof __grandeur === 'function') __grandeur(ctx, o.titreY, g.x, g.y - 6, 14); }
    if(o.titreX){ ctx.textAlign = 'right'; if(typeof __grandeur === 'function') __grandeur(ctx, o.titreX, g.x + g.l, g.y - 6, 14); }
    return { X, Y };
  }
  const courbeAbaque = (() => { const a = []; for(let i = 0; i <= 600; i++){ const xi = dix(-1 + 2 * i / 600); a.push([xi, tr5(xi).x]); } return a; })();
  const minAbaque = (() => { let m = [0, Infinity]; for(let xi = 0.6; xi <= 0.8; xi += 0.0005){ const v = tr5(xi).x; if(v < m[1]) m = [xi, v]; } return m; })();
  function dessinerAbaque(T, g1, g2){
    const { ctx, C } = T, xi = Math.max(0.1, P.xi), w0 = P.w0, R = tr5(xi), d1 = D1(xi);
    const G = grilleLog(T, g1, { x0: -1, x1: 1, y0: 0, y1: 2, etX: [0.1, 0.2, 0.5, 1, 2, 5, 10], etY: [1, 2, 5, 10, 20, 50, 100], titreX: 'ξ', titreY: 't_r_5_%·ω_0' });
    zone(ctx, g1);
    ligne(ctx, [[G.X(0.1), G.Y(30)], [G.X(1), G.Y(3)]], C.muted, 1.4, [6, 4]);
    ligne(ctx, [[G.X(0.5), G.Y(3)], [G.X(10), G.Y(60)]], C.muted, 1.4, [6, 4]);
    ligne(ctx, courbeAbaque.map(q => [G.X(q[0]), G.Y(q[1])]), T.chap, 2.4);
    point(ctx, G.X(minAbaque[0]), G.Y(minAbaque[1]), C.green, 5, true);
    ligne(ctx, [[G.X(xi), g1.y + g1.h], [G.X(xi), G.Y(R.x)], [g1.x, G.Y(R.x)]], C.accent, 1.2, [4, 3]);
    point(ctx, G.X(xi), G.Y(R.x), C.accent, 5);
    const adroite = xi < 2;
    txt(ctx, nb(R.x, 2), G.X(xi) + (adroite ? 9 : -9), G.Y(R.x) - 13, C.accent, adroite ? 'left' : 'right', 13, true, true);
    txt(ctx, 'minimum ≈ ' + nb(minAbaque[1], 2) + ' (ξ ≈ ' + nb(minAbaque[0], 2) + ')', G.X(minAbaque[0]), G.Y(minAbaque[1]) + 17, C.green, 'center', 12, true, true);
    ctx.restore();
    legende(ctx, C, g1.x + 10, g1.y + 14, [['temps de réponse réduit (exact)', T.chap], ['approximations 3/ξ et 6ξ', C.muted, 'tirets']]);
    // réponse réduite correspondante
    const xm = graduer(0, Math.max(1.25 * R.x, 6), g2.l < 300 ? 4 : 5), sm = graduer(0, Math.max(1.12, (1 + d1) * 1.12), g2.h < 200 ? 3 : 5);
    const H2 = I.graphe(T, g2, { xmin: 0, xmax: xm.b, ymin: 0, ymax: sm.b, nx: xm.n, ny: sm.n, fmtX: v => nb(v, decPas(xm.pas)), fmtY: v => nb(v, decPas(sm.pas)), titreY: 's/K', titreX: 'ω_0t' });
    zone(ctx, g2);
    bande(ctx, C, H2, g2, 1);
    const pts = []; for(let i = 0; i <= 500; i++){ const x = xm.b * i / 500; pts.push([H2.X(x), H2.Y(indicielle(xi, x))]); }
    ligne(ctx, pts, T.chap, 2.4);
    ligne(ctx, [[H2.X(R.x), H2.Y(indicielle(xi, R.x))], [H2.X(R.x), g2.y + g2.h]], C.green, 1.4, [4, 3]);
    piedDe(ctx, 't_r_5_%·ω_0', H2.X(R.x), g2.y + g2.h - 12, C.green, g2, 84);
    if(R.k){ const r = Math.sqrt(1 - xi * xi), xk = R.k * Math.PI / r; point(ctx, H2.X(xk), H2.Y(indicielle(xi, xk)), C.accent, 4.5); }
    ctx.restore();
    let approx;
    if(xi < 0.5) approx = '3/ξ = ' + nb(3 / xi, 1) + ' (peu amorti)';
    else if(xi > 1.5) approx = '6ξ = ' + nb(6 * xi, 1) + ' (très amorti)';
    else approx = 'zone du minimum : abaque seul';
    return [['Amortissement ξ', nb(xi, 2) + (xi !== P.xi ? ' (abaque tracé dès 0,1)' : '')],
      ['Temps de réponse réduit tr·ω₀', nb(R.x, 2)],
      ['Avec ω₀ = ' + nb(w0, 1) + ' rad/s', 'tr5% = ' + ft(R.x / w0)],
      ['Dernier extremum hors de la bande', R.k ? 'n° ' + R.k + ' (écart D₁' + (R.k > 1 ? '^' + R.k : '') + ' = ' + nb(100 * Math.pow(d1, R.k), 1) + ' %)' : 'aucun : la réponse entre dans la bande en montant'],
      ['Approximation', approx]];
  }

  /* ---------- 3. résonance (Bode) ---------- */
  function dessinerBode(T, g1, g2){
    const { ctx, C } = T, xi = P.xi, K = P.k, w0 = P.w0, lu = P.u, u = dix(lu), n = 400, g0 = 20 * lg(K);
    const pts = []; for(let i = 0; i <= n; i++){ const l = -1 + 2 * i / n, v = dix(l); pts.push([l, g0 + 20 * lg(modH(xi, v)), phH(xi, v)]); }
    const gg = graduer(g0 - 46, Math.max(...pts.map(q => q[1])) + 5, g1.h < 170 ? 4 : 6);
    const fX = v => nb(dix(v), v < 0 ? 1 : 0);
    const G1 = I.graphe(T, g1, { xmin: -1, xmax: 1, ymin: gg.a, ymax: gg.b, nx: 2, ny: gg.n, fmtX: null, fmtY: v => nb(v, 0), titreY: 'gain (dB)' });
    const G2 = I.graphe(T, g2, { xmin: -1, xmax: 1, ymin: -180, ymax: 0, nx: 2, ny: 4, fmtX: fX, fmtY: v => nb(v, 0), titreY: 'phase (°)', titreX: 'ω/ω_0' });
    [[G1, g1], [G2, g2]].forEach(([G, g]) => { ctx.strokeStyle = C.grid; ctx.globalAlpha = 0.5; ctx.lineWidth = 1; for(let d = -1; d < 1; d++) for(let m = 2; m <= 9; m++){ const x = G.X(d + lg(m)); ctx.beginPath(); ctx.moveTo(x, g.y); ctx.lineTo(x, g.y + g.h); ctx.stroke(); } ctx.globalAlpha = 1; });
    zone(ctx, g1);
    ligne(ctx, [[G1.X(-1), G1.Y(g0)], [G1.X(0), G1.Y(g0)], [G1.X(1), G1.Y(g0 - 40)]], C.muted, 1.4, [6, 4]);
    const gB = g0 - 3, ub = uBP(xi);
    ligne(ctx, [[g1.x, G1.Y(gB)], [G1.X(lg(ub)), G1.Y(gB)]], C.green, 1.1, [3, 3]);
    ligne(ctx, pts.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.6);
    point(ctx, G1.X(lg(ub)), G1.Y(gB), C.green, 4);
    gr(ctx, 'ω_B_P', G1.X(lg(ub)) + 6, G1.Y(gB) + 13, C.green, 'left', 14, true);
    const g1w = g0 - 20 * lg(2 * xi);
    point(ctx, G1.X(0), G1.Y(g1w), C.accent2, 4.5);
    txt(ctx, 'K/(2ξ)', G1.X(0) + 8, G1.Y(g1w) - 12, C.accent2, 'left', 13, true, true);
    const ur = uR(xi);
    if(ur && ur > 0.1){
      const gr0 = g0 + 20 * lg(QR(xi));
      point(ctx, G1.X(lg(ur)), G1.Y(gr0), C.accent, 4.5);
      txt(ctx, 'Qr = ' + nb(QR(xi), 2), G1.X(lg(ur)) - 8, G1.Y(gr0) - 12, C.accent, 'right', 13, true, true);
    }
    ligne(ctx, [[G1.X(lu), g1.y], [G1.X(lu), g1.y + g1.h]], C.amber, 1.2, [4, 3]);
    point(ctx, G1.X(lu), G1.Y(g0 + 20 * lg(modH(xi, u))), C.amber, 4);
    ctx.restore();
    zone(ctx, g2);
    ligne(ctx, [[G2.X(-1), G2.Y(0)], [G2.X(0), G2.Y(0)], [G2.X(0), G2.Y(-180)], [G2.X(1), G2.Y(-180)]], C.muted, 1.4, [6, 4]);
    ligne(ctx, pts.map(q => [G2.X(q[0]), G2.Y(q[2])]), T.chap, 2.6);
    point(ctx, G2.X(0), G2.Y(-90), C.accent2, 4.5);
    txt(ctx, '−90° en ω₀', G2.X(0) + 8, G2.Y(-90) - 12, C.accent2, 'left', 13, true, true);
    ligne(ctx, [[G2.X(lu), g2.y], [G2.X(lu), g2.y + g2.h]], C.amber, 1.2, [4, 3]);
    point(ctx, G2.X(lu), G2.Y(phH(xi, u)), C.amber, 4);
    ctx.restore();
    if(ur) badge('Résonance : pic de ' + fdB(20 * lg(QR(xi))) + ' au-dessus de 20 log K, en ωr = ' + nb(ur, 2) + ' ω₀', 'pseudo');
    else badge('Pas de résonance : ξ ≥ 1/√2 ≈ 0,71, le gain décroît dès les basses pulsations', 'aperiodique');
    const Au = K * modH(xi, u);
    return [['Résonance (si ξ < 0,71)', ur ? 'en ωr = ' + fw(ur * w0) + ' rad/s (' + nb(ur, 2) + ' ω₀)' : 'aucune (ξ ≥ 1/√2)'],
      ['Facteur de résonance Qr', ur ? nb(QR(xi), 2) + ' (' + fdB(20 * lg(QR(xi))) + ')' : 'sans objet (pas de pic)'],
      ['Gain en ω₀ : K/(2ξ)', nb(K / (2 * xi), 2) + ' (' + fdB(g1w) + '), phase −90°'],
      ['Bande passante à −3 dB ωBP', fw(ub * w0) + ' rad/s (' + nb(ub, 2) + ' ω₀)'],
      ['Au curseur ω = ' + fw(u * w0) + ' rad/s', '|H| = ' + nb(Au, Au < 10 ? 3 : 2) + ' (' + fdB(20 * lg(Au)) + ') ; φ = ' + nb(phH(xi, u), 0) + '°']];
  }

  /* ---------- 4. réglage d'un gain : boucle fermée de K/(p(1 + τp)) ---------- */
  function dessinerBoucle(T, g, gp){
    const { ctx, C } = T, Kb = dix(P.kb), tau = P.tau, w0 = Math.sqrt(Kb / tau), xi = 1 / (2 * Math.sqrt(Kb * tau));
    const K07 = 1 / (4 * XI07 * XI07 * tau), K1 = 1 / (4 * tau), w07 = Math.sqrt(K07 / tau);
    const R = tr5(xi), R07 = tr5(XI07), d1 = D1(xi);
    const gt = graduer(0, Math.max(1.35 * R.x / w0, 1.35 * R07.x / w07, xi < 1 ? 1.15 * Math.PI / (w0 * Math.sqrt(1 - xi * xi)) : 0), g.l < 360 ? 4 : 6);
    const gs = graduer(0, Math.max(1.25, (1 + d1) * 1.12), g.h < 220 ? 4 : 6);
    const G = I.graphe(T, g, { xmin: 0, xmax: gt.b, ymin: 0, ymax: gs.b, nx: gt.n, ny: gs.n, fmtX: v => nb(v, decPas(gt.pas)), fmtY: v => nb(v, decPas(gs.pas)), titreY: 's(t), consigne unité', titreX: 't (s)' });
    zone(ctx, g);
    bande(ctx, C, G, g, 1);
    const c07 = [], c = [];
    for(let i = 0; i <= 600; i++){ const t = gt.b * i / 600; c07.push([G.X(t), G.Y(indicielle(XI07, w07 * t))]); c.push([G.X(t), G.Y(indicielle(xi, w0 * t))]); }
    ligne(ctx, c07, C.muted, 1.6, [6, 4]);
    ligne(ctx, c, T.chap, 2.6);
    ligne(ctx, [[G.X(R.x / w0), G.Y(indicielle(xi, R.x))], [G.X(R.x / w0), g.y + g.h]], C.green, 1.4, [4, 3]);
    piedDe(ctx, 't_r_5_%', G.X(R.x / w0), g.y + g.h - 12, C.green, g);
    ctx.restore();
    legende(ctx, C, g.x + g.l - 10, g.y + g.h - 52, [['K = ' + nb(Kb, Kb < 10 ? 2 : 1) + ' s⁻¹ (ξ = ' + nb(xi, 2) + ')', T.chap], ['K = ' + nb(K07, K07 < 10 ? 2 : 1) + ' s⁻¹ (ξ = 0,7)', C.muted, 'tirets']], true);
    // lieu des pôles quand K varie
    const Po = polesDe(xi, w0), ymax = Math.max(0.75 / tau, ...Po.p.map(q => 1.15 * Math.abs(q[1])));
    const Gp = plan(T, gp, 1.2 / tau, 0.3 / tau, ymax, 'lieu des pôles quand K croît');
    zone(ctx, Gp.cadre);
    const cad = Gp.cadre, a = -1 / (2 * tau);
    ligne(ctx, [[Gp.X(-1 / tau), Gp.Y(0)], [Gp.X(0), Gp.Y(0)]], C.accent2, 3.2);
    ligne(ctx, [[Gp.X(a), cad.y], [Gp.X(a), cad.y + cad.h]], C.accent2, 3.2);
    const al = Math.acos(XI07), Lr = 3 * Math.max(cad.l, cad.h);
    [-1, 1].forEach(sg => ligne(ctx, [[Gp.X(0), Gp.Y(0)], [Gp.X(0) - Lr * Math.cos(al), Gp.Y(0) - sg * Lr * Math.sin(al)]], C.muted, 1.2, [5, 4]));
    point(ctx, Gp.X(0), Gp.Y(0), C.accent2, 4.5, true); point(ctx, Gp.X(-1 / tau), Gp.Y(0), C.accent2, 4.5, true);
    const y07 = Gp.Y(-a * Math.tan(al));
    point(ctx, Gp.X(a), y07, C.muted, 4);
    const lisible = Gp.X(0) - Gp.X(-1 / tau) > 60;
    if(lisible) txt(ctx, 'ξ = 0,7', Gp.X(a) - 8, y07 + 3, C.muted, 'right', 12, true, true);
    if(lisible) gr(ctx, '−1/τ', Gp.X(-1 / tau), Gp.Y(0) + 14, C.accent2, 'center', 13, true);
    Po.p.forEach(q => croix(ctx, Gp.X(q[0]), Gp.Y(q[1]), T.chap, 6));
    if(Po.type === 'critique') txt(ctx, '× 2', Gp.X(Po.p[0][0]) + 9, Gp.Y(0) - 12, T.chap, 'left', 12, true, true);
    ctx.restore();
    if(Math.abs(xi - 1) < 0.005) badge('Régime critique : pôle double en −1/(2τ)', 'critique');
    else if(xi < 1) badge('Pseudo-périodique : pôles sur la droite Re = −1/(2τ), D₁ = ' + nb(100 * d1, d1 < 0.1 ? 1 : 0) + ' %', 'pseudo');
    else badge('Apériodique : deux pôles réels entre −1/τ et 0', 'aperiodique');
    return [['Boucle fermée : ξ = 1/(2√(Kτ))', nb(xi, 3) + ' ; ω₀ = √(K/τ) = ' + fw(w0) + ' rad/s'],
      ['Dépassement D₁', xi < 1 ? nb(100 * d1, d1 < 0.1 ? 1 : 0) + ' %' : 'aucun (ξ ≥ 1)'],
      ['Temps de réponse à 5 %', ft(R.x / w0) + ' (tr·ω₀ = ' + nb(R.x, 2) + ')'],
      ['Gain K pour ξ = 0,7 (ξ = 1)', nb(K07, K07 < 10 ? 2 : 1) + ' s⁻¹ (' + nb(K1, K1 < 10 ? 2 : 1) + ' s⁻¹)'],
      ['Erreur de traînage (rampe unité)', '1/K = ' + ft(1 / Kb) + ' ; écart statique nul (classe 1)']];
  }

  /* ---------- 5. identification sur un relevé ---------- */
  function dessinerIdentif(T, g){
    const { ctx, C } = T, Rv = RELEVES[P.rel], D = releve(P.rel), xi = P.xi, w0 = P.w0, K = P.k;
    const gt = graduer(0, Rv.tf, g.l < 360 ? 4 : 6), vmax = Math.max(...D.map(q => q[1]), K * Rv.E0 * (1 + D1(xi)));
    const gs = graduer(Math.min(0, ...D.map(q => q[1])), vmax * 1.1, g.h < 260 ? 5 : 6);
    const G = I.graphe(T, g, { xmin: 0, xmax: gt.b, ymin: gs.a, ymax: gs.b, nx: gt.n, ny: gs.n, fmtX: v => nb(v, decPas(gt.pas)), fmtY: v => nb(v, decPas(gs.pas)), titreY: Rv.titre, titreX: 't (s)' });
    // lecture du relevé : valeur finale, premier maximum, temps de réponse
    const fin = D.filter(q => q[0] >= 0.8 * Rv.tf), sInf = fin.reduce((s, q) => s + q[1], 0) / fin.length;
    let iM = 0; D.forEach((q, i) => { if(q[1] > D[iM][1]) iM = i; });
    // sommet affiné par une parabole des moindres carrés sur les points voisins (± demi), comme on lisse un relevé à la main
    function sommet(i, demi){
      const P = D.filter(q => Math.abs(q[0] - D[i][0]) <= demi + 1e-9).map(q => [q[0] - D[i][0], q[1]]);
      if(P.length < 3) return D[i];
      const S = k => P.reduce((x, q) => x + Math.pow(q[0], k), 0), Sy = k => P.reduce((x, q) => x + Math.pow(q[0], k) * q[1], 0);
      const M = [[P.length, S(1), S(2)], [S(1), S(2), S(3)], [S(2), S(3), S(4)]], Y = [Sy(0), Sy(1), Sy(2)];
      const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const d0 = det(M); if(!d0) return D[i];
      const [a, b, c] = [0, 1, 2].map(k => det(M.map((r, j) => r.map((v, l) => l === k ? Y[j] : v))) / d0);
      if(c >= 0) return D[i];
      const x = Math.max(-demi, Math.min(demi, -b / (2 * c)));
      return [D[i][0] + x, a + b * x + c * x * x];
    }
    const [t1, sM] = sommet(iM, 0.3 * D[iM][0]);
    // pseudo-période : écart entre les deux premiers maximums (à défaut, 2 t₁)
    let Tp = 2 * t1, i2 = -1, deux = false;
    D.forEach((q, i) => { if(q[0] > t1 + 0.6 * Tp && q[0] < t1 + 1.4 * Tp && (i2 < 0 || q[1] > D[i2][1])) i2 = i; });
    if(i2 > 0 && i2 < D.length - 1){ Tp = sommet(i2, 0.15 * Tp)[0] - t1; deux = true; }
    const dLu = (sM - sInf) / sInf, aDep = dLu > 0.02;
    let trLu = 0; D.forEach(q => { if(Math.abs(q[1] - sInf) > 0.05 * sInf) trLu = q[0]; });
    zone(ctx, g);
    bande(ctx, C, G, g, sInf);
    const M = []; for(let i = 0; i <= 600; i++){ const t = gt.b * i / 600; M.push([G.X(t), G.Y(K * Rv.E0 * indicielle(xi, w0 * t))]); }
    ligne(ctx, M, T.chap, 2.4);
    D.forEach(q => point(ctx, G.X(q[0]), G.Y(q[1]), C.ink, D.length > 80 ? 2.2 : 2.8));
    if(aDep){ ligne(ctx, [[G.X(t1), G.Y(sM)], [G.X(t1), g.y + g.h]], C.accent, 1, [2, 3]); gr(ctx, 't_1', G.X(t1) + 5, g.y + g.h - 12, C.accent, 'left', 14, true); }
    ctx.restore();
    legende(ctx, C, g.x + g.l - 10, g.y + g.h - 44, [['relevé (points mesurés)', C.ink, 'points'], ['modèle des curseurs', T.chap]], true);
    // écart quadratique moyen modèle / relevé
    const ecart = Math.sqrt(D.reduce((s, q) => s + Math.pow(K * Rv.E0 * indicielle(xi, w0 * q[0]) - q[1], 2), 0) / D.length) / Math.abs(sInf);
    const ok = ecart < 0.015;
    badge(ok ? 'Modèle validé : la courbe passe dans les points du relevé (écart ' + nb(100 * ecart, 1) + ' %)' : 'Règle K, ξ et ω₀ jusqu\'à superposer la courbe aux points (écart ' + nb(100 * ecart, 1) + ' %)', ok ? 'pseudo' : 'critique');
    let lu;
    if(aDep){
      const L = Math.log(dLu), xL = -L / Math.sqrt(Math.PI * Math.PI + L * L), wL = TAU / (Tp * Math.sqrt(1 - xL * xL));
      lu = ['ξ par D₁, ω₀ par Tp' + (deux ? ' (deux maximums)' : ' = 2t₁'), 'Tp = ' + ft(Tp) + ' ; ξ = ' + nb(xL, 2) + ' ; ω₀ = ' + fw(wL) + ' rad/s'];
    } else lu = ['Temps de réponse lu tr5%', ft(trLu) + ' : ξ ≥ 1, ajuster ξ et ω₀ sur la forme'];
    return [['Valeur finale lue s∞ ; K = s∞/E₀', nb(sInf, sInf < 10 ? 2 : 1) + ' ' + Rv.unite + ' ; K = ' + nb(sInf / Rv.E0, 2)],
      ['Premier maximum : t₁ et D₁', aDep ? ft(t1) + ' ; ' + nb(100 * dLu, 0) + ' %' : 'aucun (pas de dépassement)'],
      lu,
      ['Modèle des curseurs', 'K = ' + nb(K, 2) + ' ; ξ = ' + nb(xi, 2) + ' ; ω₀ = ' + nb(w0, 1) + ' rad/s'],
      ['Écart quadratique moyen', nb(100 * ecart, 1) + ' % de la valeur finale']];
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire(); visibles();
    const { W, H } = T, compact = W < 560, gx = compact ? 46 : 58;
    let lignes;
    if(mode === 'temps' || mode === 'boucle'){
      let g, gp;
      if(compact){ const h1 = (H - 96) * 0.6; g = { x: gx, y: 30, l: W - gx - 16, h: h1 }; gp = { x: gx, y: 30 + h1 + 44, l: W - gx - 16, h: H - h1 - 30 - 44 - 22 }; }
      else { const lp = Math.min(250, W * 0.36); g = { x: gx, y: 30, l: W - gx - lp - 62, h: H - 64 }; const hp = Math.min(H - 76, 1.3 * lp); gp = { x: W - lp - 14, y: 30 + (H - 76 - hp) / 2, l: lp, h: hp }; }
      if(mode === 'temps'){ lignes = dessinerTemps(T, g, gp); if(P.entree !== 'sinus') badgeRegime(P.xi); else badge('Sinusoïde : régime transitoire puis régime permanent à la pulsation de l\'entrée', 'pseudo'); }
      else lignes = dessinerBoucle(T, g, gp);
    } else if(mode === 'abaque'){
      let g1, g2;
      if(compact){ const h1 = (H - 110) * 0.56; g1 = { x: gx, y: 30, l: W - gx - 18, h: h1 }; g2 = { x: gx, y: 30 + h1 + 50, l: W - gx - 18, h: H - h1 - 30 - 50 - 30 }; }
      else { const l1 = (W - gx) * 0.56 - 20; g1 = { x: gx, y: 30, l: l1, h: H - 64 }; g2 = { x: gx + l1 + 56, y: 30, l: W - gx - l1 - 56 - 18, h: H - 64 }; }
      lignes = dessinerAbaque(T, g1, g2);
      const xi = Math.max(0.1, P.xi);
      if(Math.abs(xi - minAbaque[0]) < 0.06) badge('Près de ξ ≈ 0,69 : minimum de l\'abaque (≈ 2,9), juste au-dessus d\'une marche', 'critique');
      else if(xi < minAbaque[0]) badge('Peu amorti : la réponse est lente à cause des oscillations', 'pseudo');
      else badge('Trop amorti : la réponse est lente à cause du pôle lent', 'aperiodique');
    } else if(mode === 'bode'){
      const h = (H - 100) / 2, g1 = { x: gx, y: 30, l: W - gx - 18, h }, g2 = { x: gx, y: 30 + h + 34, l: W - gx - 18, h };
      lignes = dessinerBode(T, g1, g2);
    } else {
      lignes = dessinerIdentif(T, { x: gx, y: 30, l: W - gx - 18, h: H - 64 });
    }
    info(lignes);
  }
  window.drawSys2 = dessiner;

  document.querySelectorAll('#s2-simu [data-s2-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.s2Mode;
    document.querySelectorAll('#s2-simu [data-s2-mode]').forEach(x => x.classList.toggle('active', x === b));
    dessiner();
  }));
  document.querySelectorAll('#s2-simu .sim-controls input, #s2-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
  lire();
})();
