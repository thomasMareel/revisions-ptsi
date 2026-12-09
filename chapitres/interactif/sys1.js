/* ===== Systèmes du premier ordre, 1ʳᵉ année (sys1, préfixe s1) =====
   Simulateur « Le premier ordre » : réponse à un échelon (départ d'un équilibre, retard pur, constructions :
   tangente à l'origine, 63 %, 10 et 90 %, bande de ± 5 %, piège des « 63 % de la valeur finale »), à une
   rampe (retard et écart de traînage), à une impulsion (impulsion réelle de durée t₁ comparée à A·h(t)), à
   une sinusoïde (régime transitoire puis permanent, point courant sur le diagramme de Bode), en boucle
   fermée par un correcteur proportionnel (saturation de la commande), et identification d'un modèle
   K, τ, T sur quatre relevés bruités (graine fixe : le même relevé à chaque visite).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const $ = id => document.getElementById('s1-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const nb = I.nb, LN9 = Math.log(9);
  const UI = '12px "Source Sans 3", system-ui, sans-serif';
  const moins = t => String(t).replace(/-/g, '−');
  // nombre à trois chiffres significatifs environ, avec son unité
  const fx = (x, u) => { const a = Math.abs(x), d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3; return moins(nb(x, d)) + (u ? ' ' + u : ''); };
  const decT = tm => tm < 2 ? 2 : tm < 20 ? 1 : 0;
  // graduation du temps (instants négatifs tus sur un écran étroit : la première étiquette chevaucherait « 0 »)
  const fT = (dec, etroit) => v => etroit && v < -1e-9 ? '' : moins(nb(v, dec));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // graduations d'un axe dont la plus grande valeur est mx
  const fa = mx => v => moins(nb(v, mx < 3 ? 2 : mx < 30 ? 1 : 0));
  // bornes rondes d'un axe couvrant [lo, hi], environ « cible » intervalles de graduation : { min, max, n }
  function axe(lo, hi, cible){
    const p = I.pasRond(Math.max(hi - lo, 1e-9) / cible), a = Math.floor(lo / p + 1e-9) * p, b = Math.ceil(hi / p - 1e-9) * p;
    return { min: a, max: b, n: Math.max(1, Math.round((b - a) / p)) };
  }

  let mode = 'echelon', phase = 0;
  const P = {};
  const CTRL = {
    echelon: ['K', 'tau', 'E', 's0', 'T', 'tan', 'anim'],
    rampe: ['K', 'tau', 'a', 'tan', 'anim'],
    impulsion: ['K', 'tau', 'A', 'd', 'tan', 'anim'],
    sinus: ['K', 'tau', 'E', 'w', 'tan', 'anim'],
    boucle: ['K', 'tau', 'Kc', 'sat', 'umax', 'anim'],
    ident: ['rel', 'mK', 'mtau', 'mT', 'guide']
  };
  const TOUS = ['K', 'tau', 'E', 's0', 'T', 'a', 'A', 'd', 'w', 'Kc', 'sat', 'umax', 'rel', 'mK', 'mtau', 'mT', 'guide', 'tan', 'anim'];

  /* ---------- relevés à identifier : vrai système, bruit de mesure (écart type sigma), période d'échantillonnage h ----------
     réglages du modèle : [min, max, pas, valeur de départ, décimales affichées] */
  const RELEVES = {
    etuve: { essai: 'puissance de chauffe 0 → 800 W, départ à 22 °C', s0: 22, de: 800, us: '°C', uK: 'K/W', h: 10, tm: 900, nx: 6, sigma: 0.25, graine: 11,
      // l'étuve (τ = 150 s) vue à travers une sonde de petite constante de temps (8 s) : départ un peu arrondi
      vrai: t => 22 + 48 * (1 - (150 * Math.exp(-t / 150) - 8 * Math.exp(-t / 8)) / 142),
      K: [0.02, 0.1, 0.001, 0.04, 3], tau: [20, 300, 2, 90, 0], T: [0, 30, 1, 0, 0], titre: 'température de l\'étuve (°C)' },
    moteur: { essai: 'tension 0 → 12 V, moteur à l\'arrêt', s0: 0, de: 12, us: 'tr/min', uK: 'tr/min/V', h: 0.02, tm: 1, nx: 5, sigma: 12, graine: 23,
      vrai: t => 2400 * (1 - Math.exp(-t / 0.15)),
      K: [100, 300, 1, 150, 0], tau: [0.02, 0.5, 0.005, 0.3, 3], T: [0, 0.1, 0.005, 0, 3], titre: 'vitesse du moteur (tr/min)' },
    sonde: { essai: 'sonde passée d\'un bain à 20 °C à un bain à 40 °C', s0: 20, de: 20, us: '°C', uK: '', h: 1, tm: 50, nx: 5, sigma: 0.12, graine: 37,
      vrai: t => 20 + 20 * (1 - Math.exp(-t / 8)),
      K: [0.5, 1.5, 0.01, 0.8, 2], tau: [1, 20, 0.2, 14, 1], T: [0, 5, 0.1, 0, 1], titre: 'température indiquée (°C)' },
    echangeur: { essai: 'vanne de vapeur ouverte de 25 % de plus, eau à 50 °C', s0: 50, de: 25, us: '°C', uK: 'K/%', h: 0.5, tm: 40, nx: 8, sigma: 0.06, graine: 53,
      vrai: t => t <= 1.5 ? 50 : 50 + 10 * (1 - Math.exp(-(t - 1.5) / 6)),
      K: [0.1, 1, 0.01, 0.6, 2], tau: [1, 15, 0.1, 3, 1], T: [0, 5, 0.1, 0, 1], titre: 'température de l\'eau (°C)' }
  };
  // générateur pseudo-aléatoire à graine fixe (mulberry32) et bruit gaussien (Box-Muller)
  function alea(graine){ let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const cache = {};
  function points(r){
    if(cache[r]) return cache[r];
    const R = RELEVES[r], u = alea(R.graine), n = Math.round(R.tm / R.h), p = [];
    for(let k = 0; k <= n; k++){ const t = k * R.h, g = Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u()); p.push([t, R.vrai(t) + R.sigma * g]); }
    return (cache[r] = p);
  }
  // au changement de relevé : bornes, pas et valeur de départ des curseurs du modèle (attribut value : « Valeurs par défaut »)
  let relCourant = null;
  function configurer(r){
    if(!RELEVES[r] || r === relCourant) return;
    relCourant = r;
    const R = RELEVES[r];
    [['mK', R.K], ['mtau', R.tau], ['mT', R.T]].forEach(([id, c]) => {
      const e = $(id); if(!e) return;
      e.min = c[0]; e.max = c[1]; e.step = c[2]; e.setAttribute('value', c[3]); e.value = c[3];
      e.dispatchEvent(new Event('input', { bubbles: true }));   // remplissage du curseur et valeur lue
    });
  }

  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
    const R = RELEVES[P.rel] || RELEVES.etuve, ecr = (k, t) => { const e = $(k + '-val'); if(e) e.textContent = t; };
    ecr('K', nb(P.K, 1)); ecr('tau', nb(P.tau, 1) + ' s'); ecr('E', nb(P.E, 1)); ecr('s0', nb(P.s0, 1)); ecr('T', nb(P.T, 2) + ' s');
    ecr('a', nb(P.a, 1) + ' par s'); ecr('A', nb(P.A, 1)); ecr('d', nb(P.d, 2) + ' s'); ecr('w', fx(Math.pow(10, P.w), 'rad/s'));
    ecr('Kc', nb(P.Kc, 1)); ecr('sat', P.sat ? 'oui' : 'non'); ecr('umax', nb(P.umax, 1));
    ecr('mK', nb(P.mK, R.K[4]) + (R.uK ? ' ' + R.uK : '')); ecr('mtau', nb(P.mtau, R.tau[4]) + ' s'); ecr('mT', nb(P.mT, R.T[4]) + ' s');
    ecr('guide', P.guide ? 'oui' : 'non'); ecr('tan', P.tan ? 'affichées' : 'masquées'); ecr('anim', P.anim ? 'oui' : 'non');
  }
  // mesures : libellé (HTML : indices) et valeur ; une tuile sans libellé est masquée
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).innerHTML = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

  /* ---------- tracés ---------- */
  function dans(ctx, G, f){ const c = G.cadre; ctx.save(); ctx.beginPath(); ctx.rect(c.x, c.y, c.l, c.h); ctx.clip(); f(); ctx.restore(); }
  function courbe(ctx, G, fn, a, b, c, lw, tiret, n){
    if(!(b > a)) return;
    dans(ctx, G, () => {
      ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret || []); ctx.beginPath(); n = n || 500;
      for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
      ctx.stroke(); ctx.setLineDash([]);
    });
  }
  function ligne(ctx, G, pts, c, lw, tiret){
    dans(ctx, G, () => { ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((q, k) => k ? ctx.lineTo(G.X(q[0]), G.Y(q[1])) : ctx.moveTo(G.X(q[0]), G.Y(q[1]))); ctx.stroke(); ctx.setLineDash([]); });
  }
  const seg = (ctx, G, x1, y1, x2, y2, c, lw, tiret) => ligne(ctx, G, [[x1, y1], [x2, y2]], c, lw || 1.2, tiret);
  function pt(ctx, G, x, y, c, r){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(x), G.Y(y), r || 4, 0, 2 * Math.PI); ctx.fill(); }
  function etiq(ctx, t, x, y, c, al, bl){
    ctx.font = UI; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'alphabetic';
    if(typeof __texteDetoure === 'function') __texteDetoure(ctx, t, x, y); else ctx.fillText(t, x, y);
  }
  function deuxFleches(ctx, x1, y1, x2, y2, c){ const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; I.fleche(ctx, mx, my, x1, y1, c, 1.4, 7); I.fleche(ctx, mx, my, x2, y2, c, 1.4, 7); }
  function curseur(ctx, C, G, x){ const c = G.cadre; ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(x), c.y); ctx.lineTo(G.X(x), c.y + c.h); ctx.stroke(); ctx.setLineDash([]); }
  // légende dans un coin du graphe (haut ou bas, à droite) ; élément : [libellé, couleur, tirets, point]
  function legende(ctx, C, G, items, bas){
    ctx.font = UI;
    const c = G.cadre, w = Math.max.apply(null, items.map(i => ctx.measureText(i[0]).width)) + 28;
    const x = bas === 'hg' ? c.x + 12 : c.x + c.l - w - 8; let y = bas && bas !== 'hg' ? c.y + c.h - 12 - 16 * (items.length - 1) : c.y + 14;
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.9; ctx.fillRect(x - 6, y - 10, w + 10, 16 * items.length + 4); ctx.globalAlpha = 1;
    items.forEach(([lib, col, tiret, point]) => {
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
      if(point){ ctx.beginPath(); ctx.arc(x + 10, y, 3, 0, 2 * Math.PI); ctx.fill(); }
      else { ctx.setLineDash(tiret || []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lib, x + 26, y); y += 16;
    });
  }
  const TIRET = [6, 4], POINTILLE = [2, 4], FIN = [3, 3];

  /* ---------- 1. Échelon ---------- */
  function echelon(T, cadres){
    const { ctx, C } = T, g = cadres.seul, compact = cadres.compact;
    const K = P.K, tau = P.tau, E = P.E, s0 = P.s0, Tr = P.T, ds = K * E, sf = s0 + ds, e0 = s0 / K;
    const tm = Tr + 6 * tau, xmin = -tm / 6, tc = P.anim ? Math.min(phase, 1) * tm : tm, dec = decT(tm);
    const s = t => t <= Tr ? s0 : s0 + ds * (1 - Math.exp(-(t - Tr) / tau));
    const A = axe(0, 1.08 * Math.max(sf, e0 + E), 4), ymax = A.max;
    const G = I.graphe(T, g, { xmin, xmax: tm, ymin: 0, ymax, nx: 7, ny: A.n, fmtX: fT(dec, cadres.compact), fmtY: fa(ymax), titreY: 'entrée e(t) et sortie s(t)', titreX: 't (s)' });
    if(P.tan){
      // bande de ± 5 % de la variation autour de la valeur finale, asymptote
      dans(ctx, G, () => { ctx.fillStyle = C.green; ctx.globalAlpha = 0.12; ctx.fillRect(G.X(0), G.Y(sf + 0.05 * ds), G.X(tm) - G.X(0), G.Y(sf - 0.05 * ds) - G.Y(sf + 0.05 * ds)); ctx.globalAlpha = 1; });
      seg(ctx, G, xmin, sf, tm, sf, C.muted, 1, TIRET);
    }
    ligne(ctx, G, [[xmin, e0], [0, e0], [0, e0 + E], [tm, e0 + E]], C.ink, 1.4);
    courbe(ctx, G, s, xmin, tc, T.chap, 2.6, null, 700);
    const t63 = Tr + tau, t95 = Tr + 3 * tau, t10 = Tr + tau * Math.log(10 / 9), t90 = Tr + tau * Math.log(10);
    if(P.tan){
      seg(ctx, G, Tr, s0, Tr + tau, sf, C.accent, 1.4, TIRET);
      seg(ctx, G, t63, 0, t63, s(t63), C.accent, 1, FIN); pt(ctx, G, t63, s(t63), C.accent);
      etiq(ctx, '63 %', G.X(t63) + 7, G.Y(s(t63)) + 15, C.accent);
      seg(ctx, G, t95, 0, t95, s(t95), C.green, 1, FIN); pt(ctx, G, t95, s(t95), C.green);
      etiq(ctx, compact ? '95 %' : '95 % : temps de réponse', G.X(t95) + 6, G.Y(s(t95)) + 16, C.green);
      if(!compact){ pt(ctx, G, t10, s(t10), C.muted, 3); pt(ctx, G, t90, s(t90), C.muted, 3); etiq(ctx, '10 %', G.X(t10) + 6, G.Y(s(t10)) - 4, C.muted); etiq(ctx, '90 %', G.X(t90) - 6, G.Y(s(t90)) - 8, C.muted, 'right'); }
      etiq(ctx, 's∞ = s₀ + KE₀', G.X(xmin) + 6, G.Y(sf) - 7, C.ink);
      if(Tr > 0){ const y = G.Y(s0) - 14; deuxFleches(ctx, G.X(0), y, G.X(Tr), y, C.accent2); etiq(ctx, 'retard T', (G.X(0) + G.X(Tr)) / 2, y - 6, C.accent2, 'center'); }
      if(s0 > 0.05 * ds){
        // le piège : 63 % de la valeur finale (et non de la variation)
        const faux = 0.632 * sf;
        if(faux > s0){
          const tf = Tr - tau * Math.log(1 - (faux - s0) / ds);
          seg(ctx, G, xmin, faux, tf, faux, C.amber, 1.4, POINTILLE);
          const X = G.X(tf), Y = G.Y(faux); ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - 5, Y - 5); ctx.lineTo(X + 5, Y + 5); ctx.moveTo(X - 5, Y + 5); ctx.lineTo(X + 5, Y - 5); ctx.stroke();
          etiq(ctx, compact ? '63 % de s∞ : faux' : '63 % de s∞ : lecture fausse', X + 8, Y + 15, C.amber);
        } else {
          seg(ctx, G, xmin, faux, tm, faux, C.amber, 1.4, POINTILLE);
          etiq(ctx, '63 % de s∞ : sous le départ, lecture fausse', G.X(xmin) + 6, G.Y(faux) + 15, C.amber);
        }
      }
    }
    if(P.anim){ curseur(ctx, C, G, tc); pt(ctx, G, tc, s(tc), T.chap, 4.5); }
    legende(ctx, C, G, [['entrée e(t)', C.ink], ['sortie s(t)', T.chap]].concat(P.tan ? [['tangente à l\'origine', C.accent, TIRET]] : []), true);
    badge(Tr > 0 ? 'Premier ordre retardé : rien ne bouge pendant T, puis la même exponentielle'
      : s0 > 0.05 * ds ? 'Départ d\'un équilibre : les 63 % portent sur la variation, pas sur la valeur finale'
      : 'Premier ordre : pas de dépassement, pente à l\'origine non nulle (KE₀/τ)', Tr > 0 || s0 > 0.05 * ds ? 'aperiodique' : '');
    info([['Valeur finale s<sub>∞</sub> = s<sub>0</sub> + KE<sub>0</sub>', fx(sf)],
      ['63 % de la variation, atteints à t = T + τ', 's = ' + fx(s0 + 0.632 * ds) + ' à t = ' + fx(t63, 's')],
      ['Temps de réponse à 5 % : T + 3τ', fx(t95, 's')],
      ['Temps de montée de 10 à 90 % : τ ln 9', fx(tau * LN9, 's')],
      ['Pente à l\'origine KE<sub>0</sub>/τ', fx(ds / tau) + ' par s']]);
    return { tau, sf, t63, t95 };
  }

  /* ---------- 2. Rampe ---------- */
  function rampe(T, cadres){
    const { ctx, C } = T, { g1, g2 } = cadres;
    const K = P.K, tau = P.tau, a = P.a, un = Math.abs(K - 1) < 1e-6, tm = 6 * tau, xmin = -tm / 6, tc = P.anim ? Math.min(phase, 1) * tm : tm, dec = decT(tm);
    const e = t => t < 0 ? 0 : a * t, s = t => t < 0 ? 0 : K * a * (t - tau + tau * Math.exp(-t / tau)), eps = t => e(t) - s(t);
    const A = axe(0, 1.04 * Math.max(a, K * a) * tm, 4), ymax = A.max;
    const G = I.graphe(T, g1, { xmin, xmax: tm, ymin: 0, ymax, nx: 7, ny: A.n, fmtX: fT(dec, cadres.compact), fmtY: fa(ymax), titreY: 'entrée e(t) = at et sortie s(t)', titreX: 't (s)' });
    courbe(ctx, G, e, xmin, tm, C.ink, 1.4, null, 50);
    if(P.tan){ courbe(ctx, G, t => K * a * (t - tau), tau * 0.4, tm, C.accent, 1.4, TIRET, 20); pt(ctx, G, tau, 0, C.accent, 3.5); }
    courbe(ctx, G, s, xmin, tc, T.chap, 2.6, null, 600);
    if(P.tan) etiq(ctx, 'τ', G.X(tau) + 7, G.Y(0) - 6, C.accent);
    if(P.tan && tc >= 4.5 * tau){
      const t1 = 4.5 * tau, yE = G.Y(e(t1)), yS = G.Y(s(t1)), X1 = G.X(t1);
      deuxFleches(ctx, X1, yE, X1, yS, C.accent2); etiq(ctx, un ? 'écart aτ' : 'écart e − s', X1 + 6, (yE + yS) / 2 + 4, C.accent2);
      if(un){ const X0 = G.X(t1 - tau); deuxFleches(ctx, X0, yS, X1, yS, C.accent2); etiq(ctx, 'retard τ', (X0 + X1) / 2, yS + 16, C.accent2, 'center'); }
    }
    if(P.anim){ curseur(ctx, C, G, tc); pt(ctx, G, tc, s(tc), T.chap, 4.5); }
    legende(ctx, C, G, [['entrée e(t) = at', C.ink], ['sortie s(t)', T.chap]].concat(P.tan ? [['asymptote Ka(t − τ)', C.accent, TIRET]] : []), 'hg');
    // écart e − s
    let emin = 0, emx = 0; for(let i = 0; i <= 200; i++){ const v = eps(tm * i / 200); emin = Math.min(emin, v); emx = Math.max(emx, v); }
    const Ae = axe(1.1 * emin, 1.15 * emx, 2);
    const G2 = I.graphe(T, g2, { xmin, xmax: tm, ymin: Ae.min, ymax: Ae.max, nx: 7, ny: Ae.n, fmtX: fT(dec, cadres.compact), fmtY: fa(Ae.max - Ae.min), titreY: 'écart ε(t) = e(t) − s(t)', titreX: 't (s)' });
    seg(ctx, G2, xmin, 0, tm, 0, C.muted, 1);
    if(un){ seg(ctx, G2, xmin, a * tau, tm, a * tau, C.accent2, 1, TIRET); etiq(ctx, 'aτ = ' + fx(a * tau), G2.X(xmin) + 6, G2.Y(a * tau) - 6, C.accent2); }
    courbe(ctx, G2, eps, xmin, tc, C.accent2, 2.2, null, 400);
    if(P.anim) curseur(ctx, C, G2, tc);
    badge(un ? 'Gain 1 : la sortie suit la rampe avec un retard τ, l\'écart tend vers aτ'
      : 'K ≠ 1 : la sortie n\'a pas la pente de l\'entrée, l\'écart ne se stabilise pas', un ? '' : 'critique');
    info([['Pente de l\'entrée a, de la sortie Ka', fx(a) + ' ; ' + fx(K * a)],
      ['L\'asymptote coupe l\'axe des temps en t = τ', fx(tau, 's')],
      ['Écart e − s à la fin du tracé', fx(eps(tm))],
      ['Écart de traînage aτ (gain 1)', un ? fx(a * tau) : 'aucune limite (K ≠ 1)'],
      ['Retard de traînage (gain 1)', un ? fx(tau, 's') : 'non défini (K ≠ 1)']]);
    return { tau, ecart: eps(tm), un };
  }

  /* ---------- 3. Impulsion ---------- */
  function impulsion(T, cadres){
    const { ctx, C } = T, { g1, g2 } = cadres;
    const K = P.K, tau = P.tau, A = P.A, t1 = P.d, h = A / t1, tm = Math.max(6 * tau, t1 + 4 * tau), xmin = -tm / 6, tc = P.anim ? Math.min(phase, 1) * tm : tm, dec = decT(tm);
    const smax = K * h * (1 - Math.exp(-t1 / tau)), hid = K * A / tau;
    const s = t => t < 0 ? 0 : t <= t1 ? K * h * (1 - Math.exp(-t / tau)) : smax * Math.exp(-(t - t1) / tau);
    const sid = t => t < 0 ? 0 : hid * Math.exp(-t / tau);
    const Ay = axe(0, 1.12 * Math.max(hid, smax), 4), ymax = Ay.max;
    const G = I.graphe(T, g1, { xmin, xmax: tm, ymin: 0, ymax, nx: 7, ny: Ay.n, fmtX: fT(dec, cadres.compact), fmtY: fa(ymax), titreY: 'sortie s(t)', titreX: 't (s)' });
    courbe(ctx, G, sid, 0, tm, C.accent, 1.8, TIRET, 400); seg(ctx, G, 0, 0, 0, hid, C.accent, 1.8, TIRET);
    if(P.tan){
      seg(ctx, G, 0, hid, tau, 0, C.accent2, 1.2, FIN); seg(ctx, G, tau, 0, tau, sid(tau), C.accent2, 1, FIN); pt(ctx, G, tau, sid(tau), C.accent2, 3.5);
      etiq(ctx, cadres.compact ? '37 %' : '37 % à t = τ', G.X(tau) + 6, G.Y(0) - 6, C.accent2); etiq(ctx, 'KA/τ', G.X(0) + 7, G.Y(hid) - 6, C.accent);
    }
    courbe(ctx, G, s, xmin, tc, T.chap, 2.6, null, 800);
    if(P.anim){ curseur(ctx, C, G, tc); pt(ctx, G, tc, s(tc), T.chap, 4.5); }
    legende(ctx, C, G, [['réponse à l\'impulsion réelle', T.chap], ['modèle A·h(t), impulsion de Dirac', C.accent, TIRET]]);
    const G2 = I.graphe(T, g2, { xmin, xmax: tm, ymin: 0, ymax: 1.25 * h, nx: 7, ny: 0, fmtX: fT(dec, cadres.compact), fmtY: null, titreY: 'entrée e(t) : aire A', titreX: 't (s)' });
    dans(ctx, G2, () => { ctx.fillStyle = C.muted; ctx.globalAlpha = 0.16; ctx.fillRect(G2.X(0), G2.Y(h), G2.X(t1) - G2.X(0), G2.Y(0) - G2.Y(h)); ctx.globalAlpha = 1; });
    ligne(ctx, G2, [[xmin, 0], [0, 0], [0, h], [t1, h], [t1, 0], [tm, 0]], C.ink, 1.6);
    etiq(ctx, 'hauteur A/t₁ = ' + fx(h) + ', durée t₁ = ' + fx(t1, 's'), G2.X(t1) + 8, G2.Y(h) + 14, C.ink);
    // écart au modèle après l'impulsion (t ≥ t₁)
    let err = 0; for(let i = 0; i <= 300; i++){ const t = t1 + (tm - t1) * i / 300; err = Math.max(err, Math.abs(s(t) - sid(t))); }
    const r = t1 / tau, bref = r <= 0.1;
    badge(bref ? 'Impulsion brève (t₁ ≪ τ) : la réponse se confond avec A·h(t), saut à KA/τ puis décroissance'
      : 'Impulsion longue devant τ : la réponse s\'écarte de A·h(t), le modèle de Dirac ne vaut plus', bref ? '' : 'critique');
    info([['Rapport t<sub>1</sub>/τ (durée de l\'impulsion)', nb(r, 2)],
      ['Maximum de la sortie : réel ; modèle KA/τ', fx(smax) + ' ; ' + fx(hid)],
      ['Écart au modèle après l\'impulsion (t ≥ t<sub>1</sub>)', nb(100 * err / hid, 1) + ' % de KA/τ'],
      ['Il reste 37 % du saut à t = τ, 5 % à 3τ', fx(tau, 's') + ' ; ' + fx(3 * tau, 's')],
      ['Aire sous la sortie : KA', fx(K * A)]]);
    return { tau, r, err: err / hid };
  }

  /* ---------- 4. Sinusoïde ---------- */
  function sinus(T, cadres){
    const { ctx, C } = T, { g1, g2, compact } = cadres;
    const K = P.K, tau = P.tau, E = P.E, w = Math.pow(10, P.w), x = tau * w, Pw = 2 * Math.PI / w;
    const tm = clamp(6 * tau, 3 * Pw, 12 * Pw), tc = P.anim ? Math.min(phase, 1) * tm : tm, dec = decT(tm);
    const Sm = K * E / Math.sqrt(1 + x * x), phi = Math.atan(x), dt = phi / w;
    const e = t => E * Math.sin(w * t), s = t => K * E / (1 + x * x) * (Math.sin(w * t) - x * Math.cos(w * t) + x * Math.exp(-t / tau));
    const As = axe(0, 1.5 * Math.max(E, K * E), 2), ym = As.max;
    const G = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: -ym, ymax: ym, nx: 6, ny: 2 * As.n, fmtX: v => nb(v, dec), fmtY: fa(ym), titreY: 'entrée e(t) et sortie s(t), depuis le repos', titreX: 't (s)' });
    if(P.tan){ seg(ctx, G, 0, Sm, tm, Sm, T.chap, 1, FIN); seg(ctx, G, 0, -Sm, tm, -Sm, T.chap, 1, FIN); }
    courbe(ctx, G, e, 0, tm, C.ink, 1.4, null, 1200);
    courbe(ctx, G, s, 0, tc, T.chap, 2.6, null, 1500);
    if(P.tan){
      etiq(ctx, 'Sₘ', G.X(0) + 6, G.Y(Sm) - 6, T.chap);
      // dernier sommet de l'entrée suivi de celui de la sortie dans la fenêtre : retard Δt = φ/ω
      const k = Math.floor((0.97 * tm - dt - Pw / 4) / Pw);
      if(k >= 0 && (Pw / 4 + k * Pw) > 0.3 * tm){
        const tpe = Pw / 4 + k * Pw, y = G.Y(ym * 0.93);
        seg(ctx, G, tpe, E, tpe, ym * 0.93, C.ink, 1, FIN); seg(ctx, G, tpe + dt, Sm, tpe + dt, ym * 0.93, T.chap, 1, FIN);
        if(G.X(tpe + dt) - G.X(tpe) > 14){ deuxFleches(ctx, G.X(tpe), y, G.X(tpe + dt), y, C.accent2); }
        etiq(ctx, 'Δt', G.X(tpe + dt) + 6, y + 4, C.accent2);
      }
    }
    if(P.anim){ curseur(ctx, C, G, tc); pt(ctx, G, tc, s(tc), T.chap, 4.5); }
    legende(ctx, C, G, [['entrée e(t)', C.ink], ['sortie s(t)', T.chap]], true);
    // diagramme de Bode (gain, et phase sur un écran large), point courant
    const lc = Math.log10(1 / tau), G0 = 20 * Math.log10(K), lw = P.w;
    const gdb = l => G0 - 10 * Math.log10(1 + Math.pow(tau * Math.pow(10, l), 2)), ph = l => -Math.atan(tau * Math.pow(10, l)) * 180 / Math.PI;
    const fmtW = v => nb(Math.pow(10, v), Math.max(0, -Math.round(v)));
    const gB = compact ? g2 : { x: g2.x, y: g2.y, l: g2.l / 2 - 34, h: g2.h }, gP = { x: g2.x + g2.l / 2 + 34, y: g2.y, l: g2.l / 2 - 34, h: g2.h };
    const GB = I.graphe(T, gB, { xmin: -2, xmax: 2, ymin: -60, ymax: 20, nx: 4, ny: 4, fmtX: fmtW, fmtY: v => moins(nb(v, 0)), titreY: 'gain (dB)', titreX: 'ω (rad/s)' });
    ligne(ctx, GB, [[-2, G0], [lc, G0], [2, G0 - 20 * (2 - lc)]], C.muted, 1.2, TIRET);
    seg(ctx, GB, lc, -60, lc, 20, C.muted, 1, FIN);
    courbe(ctx, GB, gdb, -2, 2, T.chap, 2.2, null, 200);
    pt(ctx, GB, lw, gdb(lw), C.accent, 5);
    etiq(ctx, 'ωc = 1/τ', GB.X(lc) + 5, GB.cadre.y + GB.cadre.h - 6, C.muted);
    if(!compact){
      const GP = I.graphe(T, gP, { xmin: -2, xmax: 2, ymin: -90, ymax: 0, nx: 4, ny: 3, fmtX: fmtW, fmtY: v => moins(nb(v, 0)) + '°', titreY: 'phase (°)', titreX: 'ω (rad/s)' });
      seg(ctx, GP, lc, -90, lc, 0, C.muted, 1, FIN); seg(ctx, GP, -2, -45, 2, -45, C.muted, 1, FIN);
      courbe(ctx, GP, ph, -2, 2, T.chap, 2.2, null, 200);
      pt(ctx, GP, lw, ph(lw), C.accent, 5);
      etiq(ctx, '−45°', GP.X(-2) + 6, GP.Y(-45) - 6, C.muted);
    }
    const reg = x < 0.3 ? 0 : x > 3 ? 2 : 1;
    badge(['ω ≪ 1/τ : la sortie suit l\'entrée, gain proche de K, retard proche de τ',
      'ω proche de 1/τ : à la cassure, gain K/√2 (3 dB sous 20 log K) et déphasage de −45°',
      'ω ≫ 1/τ : le système filtre, le gain perd 20 dB par décade, déphasage proche de −90°'][reg], reg === 2 ? 'aperiodique' : '');
    info([['Produit τω (1 à la cassure)', fx(x)],
      ['Amplitude de sortie S<sub>m</sub> = KE<sub>0</sub>/√(1 + τ²ω²)', fx(Sm)],
      ['Gain 20 log(S<sub>m</sub>/E<sub>0</sub>)', moins(nb(20 * Math.log10(Sm / E), 1)) + ' dB'],
      ['Déphasage −arctan(τω)', moins(nb(-phi * 180 / Math.PI, 1)) + '°'],
      ['Retard de la sortie Δt = arctan(τω)/ω', fx(dt, 's')]]);
    return { tau, x, Sm, dt };
  }

  /* ---------- 5. Boucle fermée ---------- */
  function boucle(T, cadres){
    const { ctx, C } = T, { g1, g2 } = cadres;
    const K = P.K, tau = P.tau, Kc = P.Kc, sat = P.sat, um = P.umax, KcK = Kc * K, tauBF = tau / (1 + KcK), sF = KcK / (1 + KcK);
    const tm = 6 * tau, xmin = -tm / 6, tc = P.anim ? Math.min(phase, 1) * tm : tm, dec = decT(tm);
    // simulation pas à pas (commande constante sur chaque pas : solution exacte du premier ordre)
    const n = 3000, h = tm / n, ea = Math.exp(-h / tau), lim = u => sat ? clamp(u, -um, um) : u, ub = lim(1 / K);
    let sr = 0, sl = 0, sb = 0; const R = [[0, 0, 0, 0, lim(Kc), Kc]];
    for(let k = 1; k <= n; k++){
      const ur = lim(Kc * (1 - sr)), ul = Kc * (1 - sl);
      sr = K * ur + (sr - K * ur) * ea; sl = K * ul + (sl - K * ul) * ea; sb = K * ub + (sb - K * ub) * ea;
      R.push([k * h, sr, sl, sb, lim(Kc * (1 - sr)), Kc * (1 - sl)]);
    }
    const avant = q => q[0] <= tc, sat0 = sat && Kc > um;
    const G = I.graphe(T, g1, { xmin, xmax: tm, ymin: 0, ymax: 1.2, nx: 7, ny: 4, fmtX: fT(dec, cadres.compact), fmtY: v => nb(v, 1), titreY: 'consigne (échelon unité) et sortie s(t)', titreX: 't (s)' });
    ligne(ctx, G, [[xmin, 0], [0, 0], [0, 1], [tm, 1]], C.ink, 1.2);
    ligne(ctx, G, [[xmin, 0]].concat(R.filter(avant).map(q => [q[0], q[3]])), C.green, 1.8, POINTILLE);
    if(sat) ligne(ctx, G, [[xmin, 0]].concat(R.filter(avant).map(q => [q[0], q[2]])), C.accent2, 1.8, TIRET);
    ligne(ctx, G, [[xmin, 0]].concat(R.filter(avant).map(q => [q[0], q[1]])), T.chap, 2.6);
    seg(ctx, G, 0, sF, tm, sF, C.muted, 1, FIN);
    const xe = tm * 0.9; deuxFleches(ctx, G.X(xe), G.Y(1), G.X(xe), G.Y(sF), C.accent);
    if(G.Y(sF) - G.Y(1) > 18) etiq(ctx, 'écart statique', G.X(xe) - 6, (G.Y(1) + G.Y(sF)) / 2 + 4, C.accent, 'right');
    if(P.anim) curseur(ctx, C, G, tc);
    legende(ctx, C, G, [['sortie en boucle fermée', T.chap]].concat(sat ? [['modèle linéaire (sans saturation)', C.accent2, TIRET]] : []).concat([['sans retour : u = 1/K constant', C.green, POINTILLE]]), true);
    const Au = axe(0, 1.1 * (sat ? um : Math.max(Kc, ub)), 2), umx = Au.max;
    const G2 = I.graphe(T, g2, { xmin, xmax: tm, ymin: 0, ymax: umx, nx: 7, ny: Au.n, fmtX: fT(dec, cadres.compact), fmtY: fa(umx), titreY: 'commande u(t)', titreX: 't (s)' });
    if(sat){ seg(ctx, G2, xmin, um, tm, um, C.amber, 1.2, TIRET); etiq(ctx, 'uₘₐₓ', G2.X(tm) - 6, G2.Y(um) - 5, C.amber, 'right'); }
    if(sat) ligne(ctx, G2, [[xmin, 0], [0, 0]].concat(R.filter(avant).map(q => [q[0], q[5]])), C.accent2, 1.6, TIRET);
    ligne(ctx, G2, [[xmin, 0], [0, 0]].concat(R.filter(avant).map(q => [q[0], q[4]])), T.chap, 2.2);
    if(P.anim) curseur(ctx, C, G2, tc);
    // temps de réponse à 5 % mesuré sur la simulation
    const fin = R[n][1]; let t5 = 0;
    for(let k = n; k >= 0; k--){ if(Math.abs(R[k][1] - fin) > 0.05 * Math.abs(fin)){ t5 = R[Math.min(n, k + 1)][0]; break; } }
    badge(sat0 ? 'La commande sature (u = uₘₐₓ) : la réponse réelle est plus lente que le modèle linéaire'
      : 'Boucler accélère (τ divisé par 1 + Kc·K) mais laisse un écart statique 1/(1 + Kc·K)', sat0 ? 'critique' : '');
    info([['Gain de boucle K<sub>c</sub>K', fx(KcK)],
      ['Constante de temps en boucle fermée τ/(1 + K<sub>c</sub>K)', fx(tauBF, 's')],
      ['Valeur finale K<sub>c</sub>K/(1 + K<sub>c</sub>K) ; écart statique', fx(fin) + ' ; ' + nb(100 * (1 - fin), 1) + ' %'],
      ['Temps de réponse à 5 % : modèle linéaire 3τ/(1 + K<sub>c</sub>K) ; simulé', fx(3 * tauBF, 's') + ' ; ' + (t5 >= 0.98 * tm ? 'plus de ' + fx(tm, 's') : fx(t5, 's'))],
      ['Commande à l\'instant de l\'échelon : K<sub>c</sub> × 1', fx(Kc) + (sat0 ? ' → limitée à ' + fx(um) : '')]]);
    return { tauBF, sF, fin, t5, sat0 };
  }

  /* ---------- 6. Identifier un relevé ---------- */
  function ident(T, cadres){
    const { ctx, C } = T, { g1, g2, compact } = cadres;
    const R = RELEVES[P.rel] || RELEVES.etuve, pts = points(P.rel in RELEVES ? P.rel : 'etuve'), dsv = R.vrai(1e7) - R.s0;
    const mK = P.mK, mt = P.mtau, mT = P.mT, dm = mK * R.de;
    const mod = t => t <= mT ? R.s0 : R.s0 + dm * (1 - Math.exp(-(t - mT) / mt));
    const Ai = axe(R.s0 - 0.06 * dsv, R.s0 + clamp(Math.max(1.12 * dsv, 1.04 * dm), 1.12 * dsv, 1.6 * dsv), 4), ymin = Ai.min, ymax = Ai.max, dec = decT(R.tm);
    const fy = v => nb(v, Math.abs(dsv) < 30 ? 1 : 0);
    const G = I.graphe(T, g1, { xmin: 0, xmax: R.tm, ymin, ymax, nx: R.nx, ny: Ai.n, fmtX: v => nb(v, dec), fmtY: v => nb(v, Ai.max - Ai.min < 20 ? 1 : 0), titreY: R.titre, titreX: 't (s)' });
    // lecture guidée : palier (moyenne de la fin du relevé), niveau des 63 %, instant où le relevé le franchit, début de la montée
    let lu = null;
    if(P.guide){
      const fin = pts.slice(Math.floor(pts.length * 0.85)), pal = fin.reduce((a, q) => a + q[1], 0) / fin.length, n63 = R.s0 + 0.632 * (pal - R.s0);
      let t63 = null, tdeb = 0;
      for(let k = 1; k < pts.length; k++){ if(pts[k][1] >= n63){ const [ta, ya] = pts[k - 1], [tb, yb] = pts[k]; t63 = ta + (tb - ta) * (n63 - ya) / (yb - ya); break; } }
      for(let k = 1; k < pts.length; k++){ if(pts[k][1] > R.s0 + 4 * R.sigma){ tdeb = pts[k - 1][0]; break; } }
      lu = { pal, n63, t63, tdeb, K: (pal - R.s0) / R.de, tau: t63 - tdeb };
      if(t63 === null) lu = null;
    }
    if(lu){
      const { pal, n63, t63, tdeb } = lu;
      seg(ctx, G, 0, pal, R.tm, pal, C.accent2, 1.2, TIRET); seg(ctx, G, 0, n63, t63, n63, C.accent2, 1.2, FIN); seg(ctx, G, t63, ymin, t63, n63, C.accent2, 1.2, FIN);
      pt(ctx, G, t63, n63, C.accent2, 4.5);
      if(tdeb > 0){ seg(ctx, G, tdeb, ymin, tdeb, R.s0 + 0.3 * dsv, C.accent2, 1.2, FIN); etiq(ctx, 'T', G.X(tdeb) + 5, G.Y(ymin) - 5, C.accent2); }
      etiq(ctx, 'palier ≈ ' + fy(pal) + ' ' + R.us, G.X(R.tm) - 6, G.Y(pal) - 6, C.accent2, 'right');
      etiq(ctx, compact ? '63 %' : '63 % : ' + fy(n63) + ' ' + R.us + ' à t ≈ ' + fx(t63, 's'), G.X(t63) + 8, G.Y(n63) + 16, C.accent2);
      const l1 = 'K ≈ ' + fy(pal - R.s0) + ' / ' + nb(R.de, 0) + ' = ' + nb(lu.K, R.K[4]) + (R.uK ? ' ' + R.uK : ''), l2 = 'τ ≈ ' + fx(t63, 's') + (tdeb > 0 ? ' − ' + fx(tdeb, 's') + ' = ' + fx(lu.tau, 's') : '') + (tdeb > 0 ? ', T ≈ ' + fx(tdeb, 's') : '');
      // au-dessus de la légende, en bas à droite (zone vide pour une réponse qui monte)
      const xd = G.cadre.x + G.cadre.l - 8, yb = G.cadre.y + G.cadre.h - 52;
      etiq(ctx, (compact ? '' : 'Lecture guidée : ') + l1, xd, yb - 18, C.accent2, 'right'); etiq(ctx, l2, xd, yb, C.accent2, 'right');
    }
    // relevé (points) et modèle
    ctx.fillStyle = C.ink; ctx.globalAlpha = 0.75;
    pts.forEach(q => { ctx.beginPath(); ctx.arc(G.X(q[0]), G.Y(q[1]), compact ? 2.2 : 2.6, 0, 2 * Math.PI); ctx.fill(); });
    ctx.globalAlpha = 1;
    courbe(ctx, G, mod, 0, R.tm, T.chap, 2.4, null, 600);
    legende(ctx, C, G, [['relevé (mesures bruitées)', C.ink, null, true], ['modèle K e^(−Tp)/(1 + τp)', T.chap]], true);
    // écart modèle − relevé, en % de la variation
    const res = pts.map(q => [q[0], 100 * (mod(q[0]) - q[1]) / dsv]);
    const rms = Math.sqrt(res.reduce((a, q) => a + q[1] * q[1], 0) / res.length), emax = Math.max.apply(null, res.map(q => Math.abs(q[1])));
    const yr = clamp(Math.ceil(1.2 * emax / 2) * 2, 4, 40);
    const G2 = I.graphe(T, g2, { xmin: 0, xmax: R.tm, ymin: -yr, ymax: yr, nx: R.nx, ny: 2, fmtX: v => nb(v, dec), fmtY: v => moins(nb(v, 0)) + ' %', titreY: 'écart modèle − relevé (% de la variation)', titreX: 't (s)' });
    dans(ctx, G2, () => { ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; ctx.fillRect(G2.X(0), G2.Y(2), G2.X(R.tm) - G2.X(0), G2.Y(-2) - G2.Y(2)); ctx.globalAlpha = 1; });
    seg(ctx, G2, 0, 0, R.tm, 0, C.muted, 1);
    ligne(ctx, G2, res, C.accent2, 1.4);
    dans(ctx, G2, () => { ctx.fillStyle = C.accent2; res.forEach(q => { ctx.beginPath(); ctx.arc(G2.X(q[0]), G2.Y(q[1]), 2.2, 0, 2 * Math.PI); ctx.fill(); }); });
    if(!compact) etiq(ctx, 'bande de ± 2 %', G2.X(R.tm) - 6, G2.Y(2) - 4, C.green, 'right');
    badge(rms <= 2 ? 'Modèle validé : l\'écart reste de l\'ordre du bruit de mesure'
      : rms <= 5 ? 'Modèle à affiner : l\'écart dépasse nettement le bruit de mesure'
      : 'Modèle à revoir : le modèle et le relevé s\'écartent nettement', rms <= 2 ? '' : rms <= 5 ? 'aperiodique' : 'critique');
    info([['Essai (échelon d\'entrée)', R.essai],
      ['Palier du modèle s<sub>0</sub> + KΔe', fx(R.s0 + dm, R.us)],
      ['Le modèle atteint 63 % de sa variation à t = T + τ', fx(mT + mt, 's')],
      ['Écart quadratique moyen modèle − relevé', nb(rms, 1) + ' % de la variation'],
      ['Écart maximal', nb(emax, 1) + ' % de la variation']]);
    return { rel: P.rel, rms, emax, lu };
  }

  /* ---------- dessin ---------- */
  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const { W, H } = T, compact = W < 560, gx = compact ? 46 : 62, gl = W - gx - 16, top = 28, bas = 24;
    const haut = (H - top - bas - 46) * (compact ? 0.62 : 0.6);
    const cadres = { compact, seul: { x: gx, y: top, l: gl, h: H - top - bas },
      g1: { x: gx, y: top, l: gl, h: haut }, g2: { x: gx, y: top + haut + 46, l: gl, h: H - top - bas - 46 - haut } };
    const f = { echelon, rampe, impulsion, sinus, boucle, ident }[mode] || echelon;
    dessiner.etat = Object.assign({ mode }, f(T, cadres));
  }
  window.drawSys1 = dessiner;

  function montrer(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
  document.querySelectorAll('#s1-simu [data-s1-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.s1Mode; phase = 0;
    document.querySelectorAll('#s1-simu [data-s1-mode]').forEach(x => x.classList.toggle('active', x === b));
    montrer(); dessiner();
    if($('anim').checked) I.relancer();
  }));
  document.querySelectorAll('#s1-simu .sim-controls input, #s1-simu .sim-controls select').forEach(inp => {
    const ev = (inp.type === 'checkbox' || inp.tagName === 'SELECT') ? 'change' : 'input';
    inp.addEventListener(ev, () => {
      if(inp.id === 's1-rel') configurer(inp.value);
      phase = 0; dessiner();
      if($('anim').checked) I.relancer();
    });
  });
  if(I.moinsDAnimations()) $('anim').checked = false;
  // animation : le tracé se déroule en cinq secondes, quelle que soit la constante de temps
  I.animer({ joue: () => $('anim').checked && mode !== 'ident' && I.affiche(canvas), avance: dt => { phase += dt / 5; if(phase > 1.2) phase = 0; dessiner(); } });
  configurer($('rel').value);
  montrer();
  lire();
})();
