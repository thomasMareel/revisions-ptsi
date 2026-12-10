/* ===== SLCI : modélisation et transformée de Laplace, 1ʳᵉ année (slci, préfixe slci) =====
   Simulateur « Pôles, réponses et entrées d'un SLCI » :
   – t2 : deuxième ordre K ω₀² / (p² + 2ξω₀p + ω₀²), ξ de −0,3 à 2 (de l'instable à l'apériodique) :
     pôles dans le plan complexe et réponse indicielle, t₅% exact, premier dépassement (§4, §5) ;
   – lect : H(p) = K (1 + τ₀p) / ((1 + τ₁p)(1 + τ₂p)) sous un échelon unité : valeur initiale, pente
     à l'origine et valeur finale lues par les théorèmes, comparées à la réponse exacte (§7) ;
   – ent : entrées composées d'échelons et de rampes décalés (créneau, rampe saturée) et créneau
     périodique, appliquées à un premier ordre K / (1 + τp) (§2, §7) ;
   – euler : méthode d'Euler sur le deuxième ordre (K = 1), facteur |1 + hλ| et pas limite (§8).
   Le test regressions › B3 lit le mode t2 : courbe à l'encre du chapitre (seul tracé de cette couleur),
   axe des temps à l'encre au niveau s = 0, tuile « t₅% » (dernier instant hors de la bande de ±5 %).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const $ = id => document.getElementById('slci-' + id);
  const canvas = $('canvas');
  if(!canvas) return;

  let mode = 't2';
  const P = {};
  const CTRL = { t2: ['K', 'w0', 'z'], lect: ['K', 'tz', 't1', 't2'], ent: ['ent', 'K', 'tau', 'T'], euler: ['w0', 'z', 'h'] };
  const TOUS = ['K', 'w0', 'z', 'tz', 't1', 't2', 'ent', 'tau', 'T', 'h'];
  const ENTREES = ['', 'créneau unique', 'rampe saturée', 'créneau périodique'];
  // nombre de chiffres adapté à la grandeur (au moins trois chiffres significatifs)
  const sig = x => nb(x, Math.abs(x) < 1 ? 3 : Math.abs(x) < 10 ? 2 : Math.abs(x) < 100 ? 1 : 0);

  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
    $('K-val').textContent = nb(P.K, 1);
    $('w0-val').textContent = nb(P.w0, 1) + ' rad/s';
    let fz = nb(P.z, 3); if(/,\d\d0$/.test(fz)) fz = fz.slice(0, -1);
    $('z-val').textContent = moins(fz);
    $('tz-val').textContent = moins(nb(P.tz, 1)) + ' s';
    $('t1-val').textContent = nb(P.t1, 1) + ' s';
    $('t2-val').textContent = P.t2 ? nb(P.t2, 1) + ' s' : '0 (premier ordre)';
    $('ent-val').textContent = ENTREES[P.ent];
    $('tau-val').textContent = nb(P.tau, 2) + ' s';
    $('T-val').textContent = nb(P.T, 1) + ' s';
    $('h-val').textContent = nb(P.h, 3) + ' s';
  }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

  /* ---------- outils de tracé ---------- */
  const POLICE = '12px "Source Sans 3", system-ui, sans-serif', MONO = '12px "JetBrains Mono", ui-monospace, monospace';
  function texte(ctx, txt, x, y, c, al, base){
    ctx.font = POLICE; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic';
    if(typeof __texteDetoure === 'function') __texteDetoure(ctx, txt, x, y); else ctx.fillText(txt, x, y);
  }
  function courbe(ctx, G, fn, a, b, c, lw, tiret, n){
    ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath(); n = n || 600;
    for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
    ctx.stroke(); ctx.setLineDash([]);
  }
  function ligne(ctx, x1, y1, x2, y2, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw || 1; ctx.setLineDash(tiret || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
  function decoupe(ctx, b){ ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.l, b.h); ctx.clip(); }
  // axe des temps à l'encre, au niveau s = 0 (lu par le test B3)
  function axeTemps(ctx, C, G, b){ const y = Math.round(G.Y(0)); if(y < b.y - 1 || y > b.y + b.h + 1) return; ligne(ctx, b.x, y, b.x + b.l, y, C.ink, 2); }
  // échelle « ronde » couvrant [lo, hi] en n intervalles environ
  function echelle(lo, hi, n){
    if(!(hi - lo > 1e-12)){ hi = lo + 1; }
    const pas = I.pasRond((hi - lo) / n), a = Math.floor(lo / pas + 1e-9) * pas, b = Math.ceil(hi / pas - 1e-9) * pas;
    return { min: a, max: b, n: Math.max(1, Math.round((b - a) / pas)), pas, d: pas >= 1 ? 0 : pas >= 0.1 ? 1 : pas >= 0.01 ? 2 : 3 };
  }
  function graphe(T, b, ex, ey, compact, titreY){
    return I.graphe(T, b, { xmin: ex.min, xmax: ex.max, ymin: ey.min, ymax: ey.max, nx: ex.n, ny: ey.n,
      fmtX: v => (compact && ex.n > 5 && Math.round(v / ex.pas) % 2) ? '' : moins(nb(v, ex.d)), fmtY: v => moins(nb(v, ey.d)), titreY, titreX: 't (s)' });
  }
  function bornes(fn, a, b, n){ let lo = Infinity, hi = -Infinity; for(let i = 0; i <= n; i++){ const v = fn(a + (b - a) * i / n); if(isFinite(v)){ lo = Math.min(lo, v); hi = Math.max(hi, v); } } return [lo, hi]; }
  // dernier instant de [0, tFin] où |s − sf| > 5 % de |sf| (balayage à rebours, puis dichotomie)
  function t5(s, sf, tFin){
    const N = 20000, hors = t => Math.abs(s(t) - sf) > 0.05 * Math.abs(sf);
    for(let i = N; i >= 0; i--){
      const t = tFin * i / N;
      if(hors(t)){ let a = t, b = Math.min(tFin, t + tFin / N); for(let k = 0; k < 40; k++){ const m = (a + b) / 2; if(hors(m)) a = m; else b = m; } return (a + b) / 2; }
    }
    return 0;
  }

  /* ---------- deuxième ordre canonique ---------- */
  function reponse2(K, w0, z){
    if(Math.abs(z) < 1){ const a = z * w0, wp = w0 * Math.sqrt(1 - z * z); return t => K * (1 - Math.exp(-a * t) * (Math.cos(wp * t) + a / wp * Math.sin(wp * t))); }
    if(Math.abs(z - 1) < 1e-9) return t => K * (1 - (1 + w0 * t) * Math.exp(-w0 * t));
    const rac = Math.sqrt(z * z - 1), r1 = -w0 * (z - rac), r2 = -w0 * (z + rac);
    return t => K * (1 + (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r1 - r2));
  }
  function poles2(w0, z){
    if(Math.abs(z) < 1){ const wp = w0 * Math.sqrt(1 - z * z); return [{ re: -z * w0, im: wp }, { re: -z * w0, im: -wp }]; }
    const rac = Math.sqrt(Math.max(0, z * z - 1)); return [{ re: -w0 * (z - rac), im: 0 }, { re: -w0 * (z + rac), im: 0 }];
  }
  const fmtPoles = pl => pl[0].im ? moins(nb(pl[0].re, 2)) + ' ± ' + nb(Math.abs(pl[0].im), 2) + ' j' : (Math.abs(pl[0].re - pl[1].re) < 1e-9 ? moins(nb(pl[0].re, 2)) + ' (double)' : moins(nb(pl[0].re, 2)) + ' et ' + moins(nb(pl[1].re, 2)));

  /* plan complexe : demi-plan de stabilité, cercle |p| = ω₀, pôles (×) */
  function plan(T, b, pl, w0, compact, titre){
    const { ctx, C } = T;
    const R = 1.12 * Math.max(w0, ...pl.map(p => Math.hypot(p.re, p.im)));
    const fx = compact ? 0.62 : 0.68, ox = b.x + b.l * fx, oy = b.y + b.h / 2, k = Math.min((b.l * fx - 10) / R, (b.h / 2 - (compact ? 12 : 24)) / R);
    const X = re => ox + re * k, Y = im => oy - im * k;
    ctx.globalAlpha = 0.09; ctx.fillStyle = C.green; ctx.fillRect(b.x, b.y, ox - b.x, b.h); ctx.globalAlpha = 1;
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.l, b.h);
    decoupe(ctx, b);
    ligne(ctx, b.x, oy, b.x + b.l, oy, C.muted, 1.2); ligne(ctx, ox, b.y, ox, b.y + b.h, C.muted, 1.2);
    // graduations de l'axe réel
    const pas = I.pasRond(Math.max(R / 2.2, 48 / k)), d = pas >= 1 ? 0 : pas >= 0.1 ? 1 : 2;
    ctx.font = MONO; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for(let i = -20; i <= 20; i++){ const v = i * pas, x = X(v); if(!i || x < b.x + 14 || x > b.x + b.l - 14) continue; ligne(ctx, x, oy - 4, x, oy + 4, C.muted, 1); ctx.fillStyle = C.muted; ctx.font = MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(moins(nb(v, d)), x, oy + 6); }
    // cercle de rayon ω₀
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(ox, oy, w0 * k, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    // pôles
    pl.forEach(p => { const x = X(p.re), y = Y(p.im), r = 7; ligne(ctx, x - r, y - r, x + r, y + r, C.accent, 2.6); ligne(ctx, x - r, y + r, x + r, y - r, C.accent, 2.6); });
    ctx.restore();
    texte(ctx, 'Re (s⁻¹)', b.x + b.l - 6, oy - 8, C.muted, 'right');
    texte(ctx, 'Im', ox + 6, b.y + (compact ? 13 : 16), C.muted, 'left');
    if(!compact){ texte(ctx, 'stable', b.x + 8, b.y + 16, C.green, 'left'); texte(ctx, 'instable', b.x + b.l - 6, b.y + 16, C.accent, 'right'); }
    const yc = oy - w0 * k * 0.72, xc = ox - w0 * k * 0.69;
    if(!compact && yc > b.y + 24) texte(ctx, '|p| = ω₀', xc - 4, yc, C.muted, 'right');
    ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText(titre, b.x, b.y - 6);
  }

  /* ---------- disposition : plan à gauche (ordinateur) ou en haut (téléphone) ---------- */
  function disposition(W, H, avecPlan){
    const compact = W < 620;
    if(!avecPlan){ const gx = compact ? 52 : 64; return { compact, rep: { x: gx, y: 34, l: W - gx - 18, h: H - 34 - 36 } }; }
    if(!compact){ const S = Math.round(Math.min(H - 80, W * 0.36)); const y = 34 + Math.max(0, Math.round((H - 70 - S) / 2)); return { compact, plan: { x: 14, y, l: S, h: S }, rep: { x: S + 78, y: 34, l: W - S - 96, h: H - 34 - 36 } }; }
    const hp = Math.round((H - 72) * 0.44), yr = 24 + hp + 26;
    return { compact, plan: { x: 12, y: 24, l: W - 24, h: hp }, rep: { x: 48, y: yr, l: W - 60, h: H - yr - 22 } };
  }

  /* ================= modes ================= */
  function modeT2(T, L){
    const { ctx, C } = T, K = P.K, w0 = P.w0, z = P.z, s = reponse2(K, w0, z), pl = poles2(w0, z);
    const nul = Math.abs(z) < 1e-9, wp = Math.abs(z) < 1 ? w0 * Math.sqrt(1 - z * z) : 0;
    let tMax0;
    if(z > 1e-9){ const dec = z > 1 ? w0 * (z - Math.sqrt(z * z - 1)) : z * w0; tMax0 = 8 / dec; }
    else if(nul) tMax0 = 5 * TAU / w0;
    else tMax0 = Math.max(Math.min(Math.log(30) / (-z * w0), 6 * TAU / wp), 2 * TAU / wp);
    const ex = echelle(0, tMax0, L.compact ? 5 : 6);
    const [lo, hi] = bornes(s, 0, ex.max, 1500);
    const ey = echelle(lo < -1e-6 * K ? 1.05 * lo : 0, 1.06 * Math.max(hi, K), L.compact ? 3 : 4);
    plan(T, L.plan, pl, w0, L.compact, L.compact ? 'Pôles (en vert : demi-plan stable)' : 'Pôles dans le plan complexe');
    const b = L.rep, G = graphe(T, b, ex, ey, L.compact, 'réponse s(t) à un échelon unité');
    decoupe(ctx, b);
    let tr = NaN;
    if(z > 1e-9){
      ctx.globalAlpha = 0.12; ctx.fillStyle = C.accent2; ctx.fillRect(b.x, G.Y(1.05 * K), b.l, G.Y(0.95 * K) - G.Y(1.05 * K)); ctx.globalAlpha = 1;
      ligne(ctx, b.x, G.Y(K), b.x + b.l, G.Y(K), C.muted, 1, [6, 4]);
      const tFin = z < 1 ? Math.max(ex.max, 1.01 * Math.log(20 / Math.sqrt(1 - z * z)) / (z * w0)) : ex.max;
      tr = t5(s, K, tFin);
    } else ligne(ctx, b.x, G.Y(K), b.x + b.l, G.Y(K), C.muted, 1, [6, 4]);
    axeTemps(ctx, C, G, b);
    courbe(ctx, G, s, 0, ex.max, T.chap, 2.6, false, 1600);
    const D1 = z > 1e-9 && z < 1 ? Math.exp(-Math.PI * z / Math.sqrt(1 - z * z)) : NaN;
    if(isFinite(D1)){ const tp = Math.PI / wp, yp = G.Y(s(tp)); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tp), yp, 4.5, 0, TAU); ctx.fill(); if(D1 > 0.002) texte(ctx, 'D₁ = ' + nb(100 * D1, 1) + ' %', G.X(tp) + 8, yp - 8 < b.y + 16 ? yp + 18 : yp - 8, C.accent, 'left'); }
    if(isFinite(tr) && tr > 0 && tr <= ex.max){ const x = G.X(tr); ligne(ctx, x, G.Y(ey.min), x, G.Y(s(tr)), C.accent2, 1.4, [4, 3]); texte(ctx, 't₅%', x + 5, G.Y(ey.min) - 8, C.accent2, 'left'); }
    ctx.restore();
    texte(ctx, z > 1e-9 ? 'valeur finale K, bande ±5 %' : 'niveau K', b.x + b.l - 6, G.Y(K) - 6, C.muted, 'right');
    // mesures et badge
    const lent = pl.reduce((m, p) => Math.max(m, p.re), -Infinity);
    info([
      ['Pôles p₁, p₂ (s⁻¹)', fmtPoles(pl)],
      ['t₅% : temps de réponse à 5 %', z > 1e-9 ? (tr > 0 ? sig(tr) + ' s' : '0 s') : 'aucun : pas de régime permanent'],
      ['Premier dépassement D₁', isFinite(D1) ? nb(100 * D1, 1) + ' %' : z >= 1 ? 'aucun (ξ ≥ 1)' : 'sans objet (pas de régime permanent)'],
      ['Valeur finale (échelon unité)', z > 1e-9 ? nb(K, 2) + ' = K' : nul ? 'aucune : oscillation entretenue' : 'aucune : la sortie diverge'],
      Math.abs(z) < 1 ? ['Pseudo-période 2π/(ω₀√(1 − ξ²))', sig(TAU / wp) + ' s'] : ['Pôle lent : constante de temps −1/p', sig(-1 / lent) + ' s']
    ]);
    if(z < -1e-9) badge('Instable : pôles à partie réelle positive, la réponse diverge en oscillant', 'critique');
    else if(nul) badge('Limite de stabilité : pôles imaginaires purs ± jω₀, l\'oscillation ne s\'amortit pas', 'critique');
    else if(z < 1) badge('Pseudo-périodique : deux pôles complexes conjugués sur le cercle |p| = ω₀, dépassement de ' + nb(100 * D1, 1) + ' %', 'pseudo');
    else if(Math.abs(z - 1) < 1e-9) badge('Amortissement critique : pôle double −ω₀, la réponse la plus rapide sans dépassement', 'aperiodique');
    else badge('Apériodique : deux pôles réels négatifs ; le pôle lent, proche de l\'axe imaginaire, fixe la durée', 'aperiodique');
    dessiner.etat = { mode, t5: tr, D1, tMax: ex.max };
  }

  function modeLect(T, L){
    const { ctx, C } = T, K = P.K, Tz = P.tz, t1 = P.t1, t2 = P.t2;
    let s;
    if(t2 === 0) s = t => K * (1 - (1 - Tz / t1) * Math.exp(-t / t1));
    else if(Math.abs(t1 - t2) < 1e-9) s = t => K * (1 - Math.exp(-t / t1) * (1 + t / t1 - Tz * t / (t1 * t1)));
    else s = t => K * (1 - (t1 - Tz) / (t1 - t2) * Math.exp(-t / t1) - (t2 - Tz) / (t2 - t1) * Math.exp(-t / t2));
    const s0 = t2 === 0 ? K * Tz / t1 : 0, d0 = t2 === 0 ? K * (1 - Tz / t1) / t1 : K * Tz / (t1 * t2);
    const tm = Math.max(t1, t2), tr = t5(s, K, 40 * tm);
    const ex = echelle(0, Math.max(6 * tm, 1.15 * tr), L.compact ? 5 : 6);
    const [lo, hi] = bornes(s, 0, ex.max, 1500);
    const ey = echelle(Math.min(0, lo < -1e-6 * K ? 1.08 * lo : 0), 1.08 * Math.max(hi, K), 4);
    const b = L.rep, G = graphe(T, b, ex, ey, L.compact, 'réponse s(t) à un échelon unité');
    decoupe(ctx, b);
    ctx.globalAlpha = 0.12; ctx.fillStyle = C.accent2; ctx.fillRect(b.x, G.Y(1.05 * K), b.l, G.Y(0.95 * K) - G.Y(1.05 * K)); ctx.globalAlpha = 1;
    ligne(ctx, b.x, G.Y(K), b.x + b.l, G.Y(K), C.muted, 1, [6, 4]);
    axeTemps(ctx, C, G, b);
    // tangente à l'origine (pente s'(0⁺)), tracée jusqu'au niveau K ou sur 35 % de la fenêtre
    if(Math.abs(d0) > 1e-9){ let tf = 0.35 * ex.max; if(d0 > 0 && K > s0) tf = Math.min(tf, (K - s0) / d0); courbe(ctx, G, t => s0 + d0 * t, 0, tf, C.accent, 1.6, true, 2); }
    else ligne(ctx, G.X(0), G.Y(s0), G.X(0.3 * ex.max), G.Y(s0), C.accent, 1.6, [6, 4]);
    courbe(ctx, G, s, 0, ex.max, T.chap, 2.6, false, 1600);
    if(t2 === 0 && Math.abs(s0) > 1e-9){ ligne(ctx, G.X(0), G.Y(0), G.X(0), G.Y(s0), T.chap, 1.4, [3, 3]); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(0), G.Y(s0), 4.5, 0, TAU); ctx.fill(); }
    if(tr > 0 && tr <= ex.max){ const x = G.X(tr); ligne(ctx, x, G.Y(ey.min), x, G.Y(s(tr)), C.accent2, 1.4, [4, 3]); texte(ctx, 't₅%', x + 5, G.Y(ey.min) - 8, C.accent2, 'left'); }
    ctx.restore();
    texte(ctx, 'valeur finale : lim p S(p) en 0 = K', b.x + b.l - 6, G.Y(K) - 6, C.muted, 'right');
    texte(ctx, 'tangente à l\'origine : pente lim p² S(p) en +∞', b.x + 8, b.y + 18, C.accent, 'left');
    const zero = Tz ? moins(nb(-1 / Tz, 2)) : 'aucun';
    info([
      ['Pôles de H ; zéro (s⁻¹)', moins(nb(-1 / t1, 2)) + (t2 ? (Math.abs(t1 - t2) < 1e-9 ? ' (double)' : ' et ' + moins(nb(-1 / t2, 2))) : '') + ' ; zéro : ' + zero],
      ['Valeur initiale s(0⁺) = lim p S(p), p → +∞', moins(nb(s0, 2))],
      ['Pente à l\'origine s\'(0⁺) = lim p² S(p), p → +∞', moins(nb(d0, 2)) + ' par seconde'],
      ['Valeur finale s(+∞) = lim p S(p), p → 0', nb(K, 2) + ' = H(0)'],
      ['t₅% (réponse exacte)', sig(tr) + ' s']
    ]);
    const depasse = hi > 1.005 * K;
    if(Tz < 0) badge('Zéro positif : la sortie part d\'abord dans le mauvais sens (réponse inverse), puis rejoint K', 'critique');
    else if(t2 === 0 && Tz > 0) badge('Numérateur et dénominateur de même degré : la sortie saute à K τ₀/τ₁ dès t = 0⁺', 'pseudo');
    else if(t2 === 0) badge('Premier ordre : départ sans saut, avec la pente K/τ₁', 'aperiodique');
    else if(Tz === 0) badge('Le degré du dénominateur dépasse de 2 celui du numérateur : départ à tangente horizontale', 'aperiodique');
    else badge('Le zéro accélère le départ : pente K τ₀/(τ₁τ₂) à l\'origine' + (depasse ? ', et la sortie dépasse K' : ''), 'pseudo');
    dessiner.etat = { mode, s0, d0, t5: tr };
  }

  function modeEnt(T, L){
    const { ctx, C } = T, K = P.K, tau = P.tau, D = P.T, typ = P.ent;
    const ech = t => t > 0 ? K * (1 - Math.exp(-t / tau)) : 0;                               // réponse à u(t)
    const ram = t => t > 0 ? K * (t - tau + tau * Math.exp(-t / tau)) / D : 0;               // réponse à t u(t)/T
    let e, s, comp = [], tMax0;
    if(typ === 1){ e = t => (t >= 0 && t < D) ? 1 : 0; s = t => ech(t) - ech(t - D); comp = [[ech, C.accent2, 'réponse à u(t)'], [t => -ech(t - D), C.accent, 'réponse à −u(t − T)']]; tMax0 = D + 6 * tau; }
    else if(typ === 2){ e = t => t <= 0 ? 0 : t < D ? t / D : 1; s = t => ram(t) - ram(t - D); comp = [[ram, C.accent2, 'réponse à la rampe t/T'], [t => -ram(t - D), C.accent, 'réponse à la rampe retardée, retranchée']]; tMax0 = D + 6 * tau; }
    else { e = t => (Math.floor(t / D) % 2 === 0) ? 1 : 0; s = t => { let v = 0; for(let k = 0; k * D < t; k++) v += (k % 2 ? -1 : 1) * ech(t - k * D); return v; }; tMax0 = Math.min(Math.max(5 * tau + 4 * D, 8 * D), 60 * D); }
    const ex = echelle(0, tMax0, L.compact ? 5 : 6);
    const vals = []; for(let i = 0; i <= 1200; i++) vals.push(s(ex.max * i / 1200));
    let lo = Math.min(0, ...vals), hi = Math.max(1, K, ...vals);
    if(typ !== 3) comp.forEach(([f]) => { const [a, c] = bornes(f, 0, ex.max, 400); lo = Math.min(lo, a); hi = Math.max(hi, c); });
    const ey = echelle(lo < -1e-6 ? 1.06 * lo : 0, 1.08 * hi + (typ === 3 ? 0.3 : 0), 4);
    const b = L.rep, G = graphe(T, b, ex, ey, L.compact, 'entrée e(t) et sortie s(t)');
    decoupe(ctx, b);
    axeTemps(ctx, C, G, b);
    if(typ === 3) ligne(ctx, b.x, G.Y(K / 2), b.x + b.l, G.Y(K / 2), C.muted, 1, [6, 4]);
    else ligne(ctx, G.X(D), b.y, G.X(D), b.y + b.h, C.muted, 1, [3, 3]);
    courbe(ctx, G, e, 0, ex.max, C.amber, 1.4, false, 2400);
    comp.forEach(([f, c]) => courbe(ctx, G, f, 0, ex.max, c, 1.6, true, 800));
    const pts = vals.map((v, i) => [ex.max * i / 1200, v]);
    ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); pts.forEach(([t, v], i) => i ? ctx.lineTo(G.X(t), G.Y(v)) : ctx.moveTo(G.X(t), G.Y(v))); ctx.stroke();
    ctx.restore();
    // légende
    const items = [['entrée e(t)', C.amber, false], ['sortie s(t) : superposition', T.chap, false]].concat(comp.map(([, c, lib]) => [lib, c, true]));
    if(typ === 3) items.push(['valeur moyenne K/2', C.muted, true]);
    let ly = typ === 1 ? G.Y(-0.05) + 12 : typ === 2 ? b.y + 0.62 * b.h : b.y + 16;
    const lx = typ === 1 ? b.x + 0.42 * b.l : L.compact || typ === 2 ? b.x + 10 : b.x + b.l - 250;
    items.forEach(([lib, c, tiret]) => { ligne(ctx, lx, ly, lx + 20, ly, c, 2, tiret ? [5, 4] : []); texte(ctx, lib, lx + 26, ly + 4, C.ink, 'left'); ly += 17; });
    if(typ !== 3) texte(ctx, 'T', G.X(D) + 4, G.Y(ey.min) - 8, C.muted, 'left');
    // mesures et badge
    const a = Math.exp(-D / tau);
    if(typ === 1){
      info([['Entrée', 'u(t) − u(t − T)'], ['Transformée E(p)', '(1 − exp(−Tp))/p'], ['Sortie à la fin du créneau, s(T)', nb(K * (1 - a), 3)], ['Valeur finale (théorème : lim p S(p) en 0)', '0'], ['Rapport T/τ', nb(D / tau, 2)]]);
      badge('Créneau = échelon − échelon retardé de T : la sortie est la différence des deux réponses indicielles', D / tau < 3 ? 'pseudo' : 'aperiodique');
    } else if(typ === 2){
      info([['Entrée', '(t u(t) − (t − T) u(t − T))/T'], ['Transformée E(p)', '(1 − exp(−Tp))/(T p²)'], ['Valeur finale (théorème)', nb(K, 2) + ' = K × palier'], ['Pendant la montée, retard sur K e(t)', nb(tau, 2) + ' s (= τ)'], ['Sortie en fin de montée, s(T)', nb(ram(D), 3)]]);
      badge('Rampe saturée = rampe − rampe retardée de T : pendant la montée, la sortie suit K e(t) avec un retard τ', 'aperiodique');
    } else {
      const w = Math.PI / D, ond = K * Math.tanh(D / (2 * tau)), fond = (2 * K / Math.PI) / Math.sqrt(1 + (tau * w) ** 2);
      info([['Valeur moyenne de la sortie (H(0) × 1/2)', nb(K / 2, 2)], ['Ondulation crête à crête (régime permanent)', sig(ond)], ['Fondamental en sortie : amplitude', sig(fond)], ['Période 2T ; pulsation ω = π/T', nb(2 * D, 1) + ' s ; ' + sig(w) + ' rad/s'], ['Produit τω', sig(tau * w)]]);
      badge(tau * w > 5 ? 'τω ≫ 1 : le système filtre le créneau, la sortie reste près de la moyenne K/2' : tau * w < 0.3 ? 'τω ≪ 1 : la sortie suit le créneau, à chaque palier son régime transitoire' : 'Régime permanent périodique : valeur moyenne K/2 plus une ondulation (fondamental atténué)', tau * w > 5 ? 'aperiodique' : 'pseudo');
    }
    dessiner.etat = { mode, typ };
  }

  function modeEuler(T, L){
    const { ctx, C } = T, w0 = P.w0, z = P.z, h = P.h, s = reponse2(1, w0, z), pl = poles2(w0, z);
    const nul = Math.abs(z) < 1e-9, wp = Math.abs(z) < 1 ? w0 * Math.sqrt(1 - z * z) : 0;
    let tMax0;
    if(z > 1e-9){ const dec = z > 1 ? w0 * (z - Math.sqrt(z * z - 1)) : z * w0; tMax0 = Math.min(6 / dec, 12 * TAU / w0); }
    else tMax0 = nul ? 4 * TAU / w0 : Math.max(Math.min(Math.log(20) / (-z * w0), 5 * TAU / wp), 2 * TAU / wp);
    tMax0 = Math.max(tMax0, 30 * h);
    const ex = echelle(0, tMax0, L.compact ? 5 : 6);
    // Euler sur l'état (s, v) : s' = v, v' = ω₀²(1 − s) − 2ξω₀ v
    const n = Math.min(200000, Math.ceil(ex.max / h)), m = Math.ceil(n / 3000), eu = [[0, 0]];
    let x = 0, v = 0, ecart = 0, diverge = false;
    for(let k = 1; k <= n; k++){
      const ax = w0 * w0 * (1 - x) - 2 * z * w0 * v; x += h * v; v += h * ax; const t = k * h;
      if(!isFinite(x) || Math.abs(x) > 1e6){ diverge = true; eu.push([t, x]); break; }
      if(k % m === 0 || k === n) eu.push([t, x]);
      ecart = Math.max(ecart, Math.abs(x - s(t)));
    }
    const [lo, hi] = bornes(s, 0, ex.max, 1200), amp = Math.max(hi - lo, 1);
    let elo = lo, ehi = hi; eu.forEach(([, y]) => { if(isFinite(y)){ elo = Math.min(elo, y); ehi = Math.max(ehi, y); } });
    elo = Math.max(elo, lo - 1.5 * amp); ehi = Math.min(ehi, hi + 1.5 * amp);
    const ey = echelle(elo < -1e-6 ? 1.06 * elo : 0, 1.06 * Math.max(ehi, 1), 4);
    const b = L.rep, G = graphe(T, b, ex, ey, L.compact, 'réponse à un échelon unité (K = 1)');
    decoupe(ctx, b);
    ligne(ctx, b.x, G.Y(1), b.x + b.l, G.Y(1), C.muted, 1, [6, 4]);
    axeTemps(ctx, C, G, b);
    courbe(ctx, G, s, 0, ex.max, T.chap, 2.6, false, 1600);
    ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.8; ctx.beginPath(); eu.forEach(([t, y], i) => { const Y = G.Y(Math.max(ey.min - amp, Math.min(ey.max + amp, y))); i ? ctx.lineTo(G.X(t), Y) : ctx.moveTo(G.X(t), Y); }); ctx.stroke();
    if(m === 1 && eu.length < 70){ ctx.fillStyle = C.accent2; eu.forEach(([t, y]) => { if(y >= ey.min && y <= ey.max){ ctx.beginPath(); ctx.arc(G.X(t), G.Y(y), 3, 0, TAU); ctx.fill(); } }); }
    ctx.restore();
    let ly = b.y + b.h - 44; const lx = L.compact ? b.x + b.l - 190 : b.x + b.l - 230;
    [['solution exacte', T.chap], ['Euler, pas h = ' + nb(h, 3) + ' s', C.accent2]].forEach(([lib, c]) => { ligne(ctx, lx, ly, lx + 20, ly, c, 2.2); texte(ctx, lib, lx + 26, ly + 4, C.ink, 'left'); ly += 17; });
    // facteur par pas : |1 + hλ| (Euler) contre e^(h Re λ) (exact) ; pas limite |1 + hλ| = 1
    const fac = pl.map(p => Math.hypot(1 + h * p.re, h * p.im)), fmax = Math.max(...fac), iMax = fac.indexOf(fmax);
    const fex = Math.exp(h * pl[iMax].re);
    const hlim = z <= 1e-9 ? NaN : Math.min(...pl.map(p => -2 * p.re / (p.re * p.re + p.im * p.im)));
    info([
      ['Pôles λ (s⁻¹)', fmtPoles(pl)],
      ['Facteur par pas d\'Euler |1 + hλ|', nb(fmax, 4)],
      ['Facteur exact e^(h Re λ)', nb(fex, 4)],
      ['Pas limite (|1 + hλ| = 1)', isFinite(hlim) ? sig(hlim) + ' s' : 'aucun : le système lui-même est instable'],
      ['Écart maximal Euler − exact', diverge ? 'la simulation diverge' : sig(ecart)]
    ]);
    if(z <= 1e-9) badge('Système instable ou à la limite : Euler ne peut que reproduire (et amplifier) la divergence', 'critique');
    else if(fmax > 1) badge('Pas trop grand : |1 + hλ| > 1, la simulation diverge alors que le système est stable', 'critique');
    else if(h < hlim / 20) badge('h petit devant la plus petite constante de temps : Euler colle à la solution exacte', 'aperiodique');
    else badge('Euler amortit trop peu : écart visible ; diviser h par deux pour contrôler la convergence', 'pseudo');
    dessiner.etat = { mode, hlim, fmax };
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const L = disposition(T.W, T.H, mode === 't2');
    if(mode === 't2') modeT2(T, L);
    else if(mode === 'lect') modeLect(T, L);
    else if(mode === 'ent') modeEnt(T, L);
    else modeEuler(T, L);
  }
  window.drawSlci = dessiner;

  document.querySelectorAll('#slci-simu [data-slci-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.slciMode;
    document.querySelectorAll('#slci-simu [data-slci-mode]').forEach(x => x.classList.toggle('active', x === b));
    TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
    dessiner();
  }));
  document.querySelectorAll('#slci-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
  lire();
})();
