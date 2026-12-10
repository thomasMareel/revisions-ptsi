/* ===== Performances : précision et rapidité, 1ʳᵉ année (préfixe prec) =====
   Simulateur « Précision, rapidité et perturbation » (drawPrec). Boucle à retour unitaire dont la FTBO est
   l'un des exemples du cours : classe 0 K/((1 + 0,5p)(1 + 0,05p)) (convoyeur du §8), classe 1 K/(p(1 + 0,1p))
   (§4, §7), classe 2 K(1 + 0,5p)/(p²(1 + 0,05p)), classe 2 sans zéro K/(p²(1 + 0,5p)) (piège du §2, instable).
   Consigne en échelon, rampe ou parabole ; perturbation en échelon D₀ soustraite entre la chaîne amont (gain K,
   et les intégrateurs s'ils sont « en amont ») et la chaîne aval (processus, gain statique 1), à mi-essai ;
   constante de temps négligée de 0,02 s en option (en amont).
   - Mode « Réponse temporelle » : e(t) et s(t), puis ε(t) ; écart permanent prévu par le théorème de la valeur
     finale (tableau du §2, tableau du §3 pour la perturbation) comparé à la courbe ; D₁ et t5 % de la réponse
     à un échelon ; marge de phase.
   - Mode « Compromis selon K » : écart permanent, D₁ et t5 % pour tous les gains, zone instable (critère de
     Routh), gains admissibles pour un écart et un dépassement tolérés.
   - Mode « Tableau des écarts » : ε(t) pour les classes 0, 1, 2 (lignes) et les trois consignes (colonnes), au
     même gain K, et l'écart permanent prévu par le TVF dans chaque case (tableau du §2 en courbes).
   Réponses exactes du modèle linéaire : exponentielle de matrice, entrées constantes par morceaux, générateur de
   la rampe ou de la parabole dans l'état. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const $ = id => document.getElementById('prec-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const nb = I.nb, lg = Math.log10, dix = v => Math.pow(10, v), DEG = 180 / Math.PI, TAU = 2 * Math.PI;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const D0 = 0.5, TAU_N = 0.02, LMIN = -1, LMAX = 3;            // perturbation, constante négligée, K de 0,1 à 1 000
  // n chiffres significatifs, sans zéros inutiles (19 ; 7,65 ; 0,316)
  const sig = (x, n) => {
    if(!isFinite(x)) return '∞';
    if(x === 0) return '0';
    const d = Math.max(0, (n || 3) - 1 - Math.floor(lg(Math.abs(x)) + 1e-9));
    let s = nb(x, d);
    if(d > 0) s = s.replace(/0+$/, '').replace(/,$/, '');
    return s;
  };
  const f3 = v => nb(v, 3);

  /* ---------- FTBO factorisée { K, al (classe), z, p (constantes de temps des zéros et des pôles) } ---------- */
  const CL = {
    '0':  { al: 0, z: [], p: [0.5, 0.05] },
    '1':  { al: 1, z: [], p: [0.1] },
    '2':  { al: 2, z: [0.5], p: [0.05] },
    '2s': { al: 2, z: [], p: [0.5] }
  };
  const ftbo = (cl, K, neg) => ({ K, al: CL[cl].al, z: CL[cl].z, p: neg ? CL[cl].p.concat([TAU_N]) : CL[cl].p });
  function bode(F, w){
    let g = F.K / Math.pow(w, F.al), ph = -90 * F.al;
    F.z.forEach(t => { g *= Math.hypot(1, t * w); ph += DEG * Math.atan(t * w); });
    F.p.forEach(t => { g /= Math.hypot(1, t * w); ph -= DEG * Math.atan(t * w); });
    return [g, ph];
  }
  function dicho(fn, a, b){ let fa = fn(a); for(let i = 0; i < 50; i++){ const m = (a + b) / 2, fm = fn(m); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  // dernière coupure à 0 dB et marge de phase
  function coupure(F){
    const n = 900, l0 = -4, l1 = 5; let lc = null, prev = null;
    for(let i = 0; i <= n; i++){
      const l = l0 + (l1 - l0) * i / n, g = bode(F, dix(l))[0];
      if(prev && prev[1] >= 1 && g < 1) lc = dicho(x => lg(bode(F, dix(x))[0]), prev[0], l);
      prev = [l, g];
    }
    const wc = lc === null ? null : dix(lc);
    return { wc, Mphi: wc === null ? Infinity : 180 + bode(F, wc)[1] };
  }

  /* ---------- stabilité : critère de Routh sur 1 + FTBO (coefficients croissants) ---------- */
  const pmul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
  function routh(c){
    let a = c.slice().reverse(); while(a.length > 1 && Math.abs(a[0]) < 1e-300) a.shift();
    const n = a.length - 1; if(n < 1) return true;
    const w0 = Math.abs(a[n] / a[0]) > 0 ? Math.pow(Math.abs(a[n] / a[0]), 1 / n) : 1;
    a = a.map((v, i) => v * Math.pow(w0, n - i)); const mx = Math.max(...a.map(Math.abs)); a = a.map(v => v / mx);
    let r1 = a.filter((_, i) => i % 2 === 0), r2 = a.filter((_, i) => i % 2 === 1);
    const col = [r1[0]];
    for(let k = 0; k < n; k++){
      const piv = r2.length ? r2[0] : 0;
      if(Math.abs(piv) < 1e-11) return false;                      // pivot nul : limite de stabilité, ou terme manquant
      col.push(piv);
      const r3 = []; for(let i = 0; i < r1.length - 1; i++) r3.push((piv * r1[i + 1] - r1[0] * (r2[i + 1] || 0)) / piv);
      r1 = r2; r2 = r3;
    }
    return col.every(v => (v > 0) === (col[0] > 0));
  }
  function stable(F){
    let N = [F.K], D = [1];
    for(let i = 0; i < F.al; i++) D = pmul(D, [0, 1]);
    F.z.forEach(t => { N = pmul(N, [1, t]); }); F.p.forEach(t => { D = pmul(D, [1, t]); });
    const c = []; for(let i = 0; i < Math.max(N.length, D.length); i++) c.push((N[i] || 0) + (D[i] || 0));
    return routh(c);
  }

  /* ---------- écart permanent prévu par le théorème de la valeur finale (E₀ = 1, a = 1, b = 1) ----------
     consigne : tableau du §2 ; perturbation D₀ (§3) : K₂D₀/(1 + K) sans intégrateur (K₂ = 1 ici), D₀/K₁ avec
     les intégrateurs en aval seulement (K₁ = K), 0 avec un intégrateur en amont. */
  function ecartPrevu(cl, K, cons, pos){
    const al = CL[cl].al;
    const c = cons === 'echelon' ? (al === 0 ? 1 / (1 + K) : 0) : cons === 'rampe' ? (al === 0 ? Infinity : al === 1 ? 1 / K : 0) : (al < 2 ? Infinity : 1 / K);
    const p = !pos ? 0 : al === 0 ? D0 / (1 + K) : pos === 'aval' ? D0 / K : 0;
    return { c, p, tot: c + p };
  }

  /* ---------- modèle d'état de la boucle ----------
     blocs en série : ['k', K] gain, ['i'] intégrateur, ['p', τ] 1/(1 + τp), ['a', τz, τp] (1 + τz p)/(1 + τp p),
     ['d'] soustraction de la perturbation ; chaîne amont, puis ['d'], puis chaîne aval. */
  function chaine(cl, K, pos, neg){
    const am = pos !== 'aval'; let A, B;
    if(cl === '0'){ A = [['k', K], ['p', 0.05]]; B = [['p', 0.5]]; }
    else if(cl === '1'){ A = am ? [['k', K], ['i']] : [['k', K]]; B = am ? [['p', 0.1]] : [['i'], ['p', 0.1]]; }
    else if(cl === '2'){ A = [['k', K], ['a', 0.5, 0.05]].concat(am ? [['i'], ['i']] : []); B = am ? [] : [['i'], ['i']]; }
    else { A = [['k', K]].concat(am ? [['i'], ['i']] : []); B = (am ? [] : [['i'], ['i']]).concat([['p', 0.5]]); }
    if(neg) A = [['p', TAU_N]].concat(A);
    return A.concat([['d']], B);
  }
  function modele(cl, K, pos, neg, cons){
    const blocs = chaine(cl, K, pos, neg), ng = cons === 'echelon' ? 0 : cons === 'rampe' ? 1 : 2;
    const n = ng + blocs.filter(b => b[0] === 'i' || b[0] === 'p' || b[0] === 'a').length;
    // parcours de la chaîne pour un écart eps : dérivées des états, sortie s
    const parcours = (x, eps, d, dx) => {
      let v = eps, j = ng;
      blocs.forEach(b => {
        const t = b[0];
        if(t === 'k') v *= b[1];
        else if(t === 'd') v -= d;
        else if(t === 'i'){ dx[j] = v; v = x[j]; j++; }
        else if(t === 'p'){ dx[j] = (v - x[j]) / b[1]; v = x[j]; j++; }
        else { const r = b[1] / b[2]; dx[j] = (v - x[j]) / b[2]; v = r * v + (1 - r) * x[j]; j++; }
      });
      return v;
    };
    // la sortie ne dépend pas de l'écart à l'instant considéré (dernier bloc dynamique sans transmission directe)
    const f = (x, w, d) => {
      const dx = new Array(n).fill(0);
      let e = w;
      if(ng >= 1){ dx[0] = w; e = x[0]; }                              // rampe : e = t ; parabole : e = t²/2
      if(ng === 2){ dx[1] = x[0]; e = x[1]; }
      const s = parcours(x, 0, d, new Array(n).fill(0));
      parcours(x, e - s, d, dx);
      return { dx, s, e };
    };
    const z = new Array(n).fill(0), col = [], Cs = [], Ce = [];
    for(let j = 0; j < n; j++){ const x = z.slice(); x[j] = 1; const r = f(x, 0, 0); col.push(r.dx); Cs.push(r.s); Ce.push(r.e); }
    const rw = f(z, 1, 0), rd = f(z, 0, 1);
    return { n, A: z.map((_, i) => col.map(c => c[i])), B: z.map((_, i) => [rw.dx[i], rd.dx[i]]), Cs, Ce, Ds: [rw.s, rd.s], De: [rw.e, rd.e] };
  }
  const ident = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  const mmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  function expm(M){
    const n = M.length; let nrm = 0; M.forEach(r => { nrm = Math.max(nrm, r.reduce((s, v) => s + Math.abs(v), 0)); });
    const s = Math.max(0, Math.ceil(Math.log2(nrm || 1)) + 1), f = Math.pow(2, -s), A = M.map(r => r.map(v => v * f));
    let E = ident(n), T = ident(n);
    for(let k = 1; k <= 14; k++){ T = mmul(T, A).map(r => r.map(v => v / k)); E = E.map((r, i) => r.map((v, j) => v + T[i][j])); }
    for(let i = 0; i < s; i++) E = mmul(E, E);
    return E;
  }
  // consigne appliquée en 0, perturbation D₀ à partir de tp (ou jamais) ; lignes [t, e, s] ; arrêt si divergence
  function simuler(M, tf, nPas, tp){
    const n = M.n, h = tf / nPas;
    const aug = Array.from({ length: n + 2 }, (_, i) => Array.from({ length: n + 2 }, (_, j) => i < n ? (j < n ? M.A[i][j] * h : M.B[i][j - n] * h) : 0));
    const E = expm(aug), Phi = E.slice(0, n).map(r => r.slice(0, n)), Gam = E.slice(0, n).map(r => r.slice(n));
    let x = new Array(n).fill(0);
    const out = [], dA = t => tp !== null && t >= tp - 1e-9 * tf ? D0 : 0;
    const sortie = (t, d) => {
      const s = M.Cs.reduce((a, c, i) => a + c * x[i], 0) + M.Ds[0] + M.Ds[1] * d, e = M.Ce.reduce((a, c, i) => a + c * x[i], 0) + M.De[0] + M.De[1] * d;
      out.push([t, e, s]);
    };
    sortie(0, dA(0));
    for(let k = 1; k <= nPas; k++){
      const d = dA((k - 1) * h);
      x = Phi.map((r, i) => r.reduce((a, v, j) => a + v * x[j], 0) + Gam[i][0] + Gam[i][1] * d);
      if(x.some(v => !isFinite(v) || Math.abs(v) > 1e9)) break;
      sortie(k * h, dA(k * h));
    }
    return out;
  }
  // dépassement D₁ (%, rapporté à la valeur finale), instant du maximum, temps de réponse à 5 % (interpolé)
  function mesures(R, sInf){
    let mx = -Infinity, imx = 0, k5 = -1;
    const bande = 0.05 * Math.abs(sInf);
    R.forEach((r, k) => { if(r[2] > mx){ mx = r[2]; imx = k; } if(Math.abs(r[2] - sInf) > bande) k5 = k; });
    const fin = R[R.length - 1];
    let t5 = null;
    // réglée seulement si elle reste dans la bande sur le dernier tiers de l'essai (sinon : essai plus long)
    if(k5 < R.length - 1 && Math.abs(fin[2] - sInf) <= bande && (k5 < 0 || R[k5][0] < 0.67 * fin[0])){
      if(k5 < 0) t5 = 0;
      else { const a = R[k5], b = R[k5 + 1], ea = Math.abs(a[2] - sInf) - bande, eb = Math.abs(b[2] - sInf) - bande; t5 = a[0] + (b[0] - a[0]) * ea / (ea - eb); }
    }
    return { D: Math.max(0, (mx - sInf) / Math.abs(sInf) * 100), tD: R[imx][0], smax: mx, t5 };
  }
  // réponse à un échelon unité de consigne, sans perturbation : stabilité, coupure, D₁, t5 % (mémorisée)
  const memo = new Map();
  function indicielle(cl, K, neg, nPas){
    const cle = cl + '|' + (neg ? 1 : 0) + '|' + K.toPrecision(12) + '|' + nPas;
    if(memo.has(cle)) return memo.get(cle);
    const F = ftbo(cl, K, neg), r = { st: stable(F), m: coupure(F), sInf: F.al ? 1 : K / (1 + K), D: null, t5: null, tD: null, tf: null };
    if(r.st){
      const M = modele(cl, K, 'amont', neg, 'echelon');
      let tf = r.m.wc ? 30 / r.m.wc : 10;
      for(let i = 0; i < 4; i++){
        const me = mesures(simuler(M, tf, nPas, null), r.sInf);
        Object.assign(r, { D: me.D, tD: me.tD, smax: me.smax, t5: me.t5, tf });
        if(me.t5 !== null) break;
        tf *= 4;
      }
    }
    if(memo.size > 4000) memo.clear();
    memo.set(cle, r);
    return r;
  }
  // balayage des gains (échelle logarithmique) : stabilité, D₁ et t5 % ; limites de stabilité par dichotomie
  const memoB = new Map();
  function balayage(cl, neg){
    const cle = cl + '|' + (neg ? 1 : 0);
    if(memoB.has(cle)) return memoB.get(cle);
    const N = 200, pts = [];
    for(let i = 0; i <= N; i++){ const l = LMIN + (LMAX - LMIN) * i / N, r = indicielle(cl, dix(l), neg, 1200); pts.push({ l, st: r.st, D: r.D, t5: r.t5 }); }
    const instables = intervalles(pts, p => p.st ? -1 : 1, (a, b) => dicho(l => stable(ftbo(cl, dix(l), neg)) ? -1 : 1, a.l, b.l));
    const B = { pts, instables };
    memoB.set(cle, B);
    return B;
  }
  // intervalles de log K où val > 0 ; frontière entre deux points : bord(a, b) ou interpolation linéaire
  function intervalles(pts, val, bord){
    const res = []; let deb = null;
    pts.forEach((p, i) => {
      const v = val(p);
      if(i === 0){ if(v > 0) deb = p.l; return; }
      const q = pts[i - 1], u = val(q);
      if((u > 0) !== (v > 0)){
        const l = bord ? bord(q, p) : q.l + (p.l - q.l) * u / (u - v);
        if(v > 0) deb = l; else { res.push([deb, l]); deb = null; }
      }
    });
    if(deb !== null) res.push([deb, LMAX]);
    return res;
  }

  /* ================= dessin ================= */
  let mode = 'temps';
  const P = {};
  const fK = l => sig(dix(l), 2);
  const unite = cl => CL[cl].al === 1 ? ' s⁻¹' : CL[cl].al === 2 ? ' s⁻²' : '';
  // libellés des positions de la perturbation selon la classe
  function etiquettes(cl){
    const sel = $('pert'), o = sel.options;
    if(cl === '0'){
      o[1].textContent = 'présente (aucun intégrateur)';
      o[2].hidden = true; o[2].disabled = true; if(sel.value === 'avant') sel.value = 'apres';
    } else {
      const l = cl === '1' ? 'l\'intégrateur' : 'les intégrateurs';
      o[1].textContent = 'entre après ' + l;
      o[2].textContent = 'entre avant ' + l;
      o[2].hidden = false; o[2].disabled = false;
    }
  }
  function lire(){
    // gain arrondi à deux chiffres significatifs (19 ; 7,7 ; 0,32) : valeurs lisibles, celles du cours
    P.cl = $('classe').value; P.K = +dix(+$('k').value).toPrecision(2); P.lk = lg(P.K); P.cons = $('cons').value;
    etiquettes(P.cl);
    P.pert = $('pert').value; P.neg = $('pole').checked; P.etol = +$('etol').value; P.dtol = +$('dtol').value;
    P.pos = P.pert === 'aucune' ? null : P.pert === 'avant' ? 'aval' : 'amont';
    $('k-val').textContent = sig(P.K, 3) + unite(P.cl);
    $('pole-val').textContent = P.neg ? 'oui' : 'non';
    $('etol-val').textContent = sig(P.etol, 2);
    $('dtol-val').textContent = nb(P.dtol, 0) + ' %';
    ['etol', 'dtol'].forEach(c => { $(c + '-ctrl').style.display = mode === 'compromis' ? '' : 'none'; });
    ['classe', 'cons', 'pert'].forEach(c => { $(c + '-ctrl').style.display = mode === 'tableau' ? 'none' : ''; });
  }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
  const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
  // texte sur un fond de papier (lisible au-dessus des courbes)
  const etiquette = (ctx, C, s, x, y, c, al, taille, gras) => {
    ctx.font = (gras ? '600 ' : '') + (taille || 12) + 'px ' + POL;
    const w = ctx.measureText(s).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 3, y - 9, w + 6, 18); ctx.globalAlpha = 1;
    txt(ctx, s, x, y, c, al, taille, gras);
  };
  const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  // courbe coupée là où la valeur manque (null, infinie) ; ordonnées bornées autour du cadre
  function courbe(ctx, g, G, pts, c, lw, tiret){
    ctx.strokeStyle = c; ctx.lineWidth = lw || 2; ctx.setLineDash(tiret || []); ctx.beginPath();
    let lev = true;
    pts.forEach(([x, y]) => {
      if(y === null || !isFinite(y)){ lev = true; return; }
      const py = Math.max(g.y - 400, Math.min(g.y + g.h + 400, G.Y(y)));
      if(lev){ ctx.moveTo(G.X(x), py); lev = false; } else ctx.lineTo(G.X(x), py);
    });
    ctx.stroke(); ctx.setLineDash([]);
  }
  function legende(ctx, C, x, y, items){
    items.forEach(([lib, c, tiret], i) => {
      ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1;
      ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12);
    });
  }
  const decoupe = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };
  // graduations « rondes » (1, 2, 2,5 ou 5 × 10ᵏ) couvrant [lo, hi] en au plus nMax intervalles
  function graduer(lo, hi, nMax){
    const brut = (hi - lo) / nMax, e = Math.pow(10, Math.floor(lg(brut))), m = brut / e;
    const pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
    const a = Math.floor(lo / pas + 1e-9) * pas, b = Math.ceil(hi / pas - 1e-9) * pas;
    return { a, b, n: Math.max(1, Math.round((b - a) / pas)), pas };
  }
  const decPas = pas => { const e = Math.floor(lg(pas) + 1e-9); return Math.max(0, -e) + (Math.abs(pas / Math.pow(10, e) - 2.5) < 1e-6 ? 1 : 0); };

  // textes du TVF pour la consigne (tableau du §2) et pour la perturbation (§3)
  function formuleConsigne(cl, K, cons){
    const al = CL[cl].al, v = ecartPrevu(cl, K, cons, null).c;
    if(cons === 'echelon') return al === 0 ? 'E₀/(1 + K) = ' + f3(v) + ' (' + nb(100 * v, 1) + ' % de E₀)' : '0 (classe ' + al + ' : au moins un intégrateur)';
    if(cons === 'rampe') return al === 0 ? 'infini (classe 0)' : al === 1 ? 'a/K = ' + f3(v) + ' (retard de traînage ' + sig(1 / K, 2) + ' s)' : '0 (classe 2)';
    return al < 2 ? 'infini (classe ' + al + ')' : 'b/K = ' + f3(v);
  }
  function formulePert(cl, K, pos){
    const al = CL[cl].al, v = ecartPrevu(cl, K, 'echelon', pos).p;
    if(al === 0) return 'K₂D₀/(1 + K) = ' + f3(v);
    return pos === 'aval' ? 'D₀/K₁ = ' + f3(v) + ' (intégrateur en aval)' : '0 (intégrateur en amont : rejetée)';
  }

  /* ---------- mode « Réponse temporelle » ---------- */
  function dessinerTemps(T, g1, g2){
    const { ctx, C } = T, S = indicielle(P.cl, P.K, P.neg, 2400), avecPert = !!P.pos;
    // durée : régime permanent atteint (écart lu comparable au TVF) ; perturbation à mi-essai
    const tv = S.st ? Math.max(3 * (S.t5 || S.tf / 4), S.m.wc ? 12 / S.m.wc : 0) : (S.m.wc ? 15 / S.m.wc : 5);
    const gt = graduer(0, avecPert ? 2 * tv : tv, 4), tmax = gt.b, tp = avecPert ? tmax / 2 : null;
    const R = simuler(modele(P.cl, P.K, P.pos || 'amont', P.neg, P.cons), tmax, 2400, tp);
    const pr = ecartPrevu(P.cl, P.K, P.cons, P.pos);
    const nx = g1.l < 360 && gt.n === 4 ? 2 : gt.n, ft = v => nb(v, decPas(gt.pas));
    // repères lus sur la courbe : juste avant la perturbation, et en fin d'essai
    const avant = tp === null ? R[R.length - 1] : R.filter(r => r[0] < tp - 1e-9 * tmax).pop(), fin = R[R.length - 1];
    const complet = fin[0] >= tmax * (1 - 1e-9);

    // haut : consigne et sortie
    const ev = R.map(r => r[1]), sv = R.map(r => r[2]), emax = Math.max(1, ...ev.map(Math.abs));
    let lo, hi;
    if(S.st){ lo = Math.min(0, ...sv, ...ev); hi = Math.max(...sv, ...ev) * (P.cons === 'echelon' ? 1.12 : 1.05); }
    else { lo = -0.6 * emax; hi = 1.6 * emax; }
    lo = Math.max(lo, -emax); hi = Math.min(hi, 2.5 * emax);
    const gs = graduer(lo, hi, g1.h < 170 ? 3 : 5);
    const G1 = I.graphe(T, g1, { xmin: 0, xmax: tmax, ymin: gs.a, ymax: gs.b, nx, ny: gs.n, fmtX: null, fmtY: v => nb(v, decPas(gs.pas)), titreY: 'consigne e(t) et sortie s(t)' });
    const ech = P.cons === 'echelon';
    decoupe(ctx, g1);
    if(ech && S.st){
      const xb = tp === null ? g1.x + g1.l : G1.X(tp);
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.13; ctx.fillRect(g1.x, G1.Y(S.sInf * 1.05), xb - g1.x, G1.Y(S.sInf * 0.95) - G1.Y(S.sInf * 1.05)); ctx.globalAlpha = 1;
    }
    if(gs.a < 0) ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.muted, 1);
    courbe(ctx, g1, G1, R.map(r => [r[0], r[1]]), C.ink, 1.6, [6, 4]);
    courbe(ctx, g1, G1, R.map(r => [r[0], r[2]]), T.chap, 2.6);
    if(tp !== null) ligne(ctx, [[G1.X(tp), g1.y], [G1.X(tp), g1.y + g1.h]], C.amber, 1.3, [5, 4]);
    if(ech && S.st && S.t5 !== null && S.t5 < (tp === null ? tmax : tp)) ligne(ctx, [[G1.X(S.t5), g1.y + g1.h], [G1.X(S.t5), G1.Y(S.sInf)]], T.chap, 1.2, [3, 3]);
    if(ech && S.st && S.D > 0.5){ const X = G1.X(S.tD); ligne(ctx, [[X, G1.Y(S.sInf)], [X, G1.Y(S.smax)]], C.accent, 1.6); ligne(ctx, [[X - 5, G1.Y(S.smax)], [X + 5, G1.Y(S.smax)]], C.accent, 1.6); ligne(ctx, [[X - 5, G1.Y(S.sInf)], [X + 5, G1.Y(S.sInf)]], C.accent, 1.6); }
    ctx.restore();
    if(tp !== null) etiquette(ctx, C, 'perturbation D₀ = ' + nb(D0, 1), G1.X(tp) + 6, g1.y + 13, C.amber, 'left', 12, true);
    if(ech && S.st && S.t5 !== null && S.t5 < (tp === null ? tmax : tp) * 0.92) etiquette(ctx, C, 't5%', G1.X(S.t5) + 5, g1.y + g1.h - 12, T.chap, 'left', 12, true);
    if(ech && S.st && S.D > 0.5){
      // au-dessus du pic, décalée à droite (la courbe redescend)
      const X = G1.X(S.tD), ym = Math.max(g1.y + 10, G1.Y(S.smax) - 11);
      etiquette(ctx, C, 'D₁ = ' + nb(S.D, 1) + ' %', X + 6, ym, C.accent, 'left', 12, true);
    }
    const bas = ech && S.st, lx = bas ? g1.x + g1.l - 118 : g1.x + 12, ly = bas ? g1.y + g1.h - 30 : g1.y + 14;
    legende(ctx, C, lx, ly, [['consigne e(t)', C.ink, true], ['sortie s(t)', T.chap]]);

    // bas : écart ε(t) = e(t) − s(t) et sa valeur finale prévue
    const eps = R.map(r => [r[0], r[1] - r[2]]), niv = [];
    if(S.st){ if(isFinite(pr.c)) niv.push(pr.c); if(tp !== null && isFinite(pr.tot)) niv.push(pr.tot); }
    let lo2 = Math.min(0, ...eps.map(q => q[1]), ...niv), hi2 = Math.max(0, ...eps.map(q => q[1]), ...niv);
    if(!S.st){ lo2 = Math.max(lo2, -1.5 * emax); hi2 = Math.min(hi2, 1.5 * emax); }
    // échelon : loupe sur le régime permanent (après t5 %) quand l'écart final est petit devant ε(0)
    let loupe = false;
    if(S.st && ech && S.t5 !== null){
      const ap = eps.filter(q => q[0] >= S.t5).map(q => q[1]);
      let a = Math.min(0, ...ap, ...niv), b = Math.max(0, ...ap, ...niv);
      const m = Math.max(0.25 * (b - a), 0.01); a -= m; b += m;
      if(b - a < 0.5 * (hi2 - lo2)){ lo2 = a; hi2 = b; loupe = true; }
    }
    if(hi2 - lo2 < 0.02) hi2 = lo2 + 0.02;
    const ge = graduer(lo2, hi2 + 0.04 * (hi2 - lo2), g2.h < 140 ? 3 : 4);
    const G2 = I.graphe(T, g2, { xmin: 0, xmax: tmax, ymin: ge.a, ymax: ge.b, nx, ny: ge.n, fmtX: ft, fmtY: v => nb(v, decPas(ge.pas)), titreY: 'écart ε(t) = e(t) − s(t)', titreX: 't (s)' });
    decoupe(ctx, g2);
    ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.muted, 1);
    if(tp !== null) ligne(ctx, [[G2.X(tp), g2.y], [G2.X(tp), g2.y + g2.h]], C.amber, 1.3, [5, 4]);
    // valeur finale prévue (TVF) : avant puis après la perturbation
    const xt = tp === null ? tmax : tp;
    if(S.st && isFinite(pr.c)) ligne(ctx, [[G2.X(0), G2.Y(pr.c)], [G2.X(xt), G2.Y(pr.c)]], C.green, 2, [7, 4]);
    if(S.st && tp !== null && isFinite(pr.tot)) ligne(ctx, [[G2.X(tp), G2.Y(pr.tot)], [G2.X(tmax), G2.Y(pr.tot)]], C.green, 2, [7, 4]);
    courbe(ctx, g2, G2, eps, C.accent, 2.2);
    const point = (q, c) => { if(!q || !isFinite(q[1] - q[2])) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G2.X(q[0]), G2.Y(q[1] - q[2]), 4, 0, TAU); ctx.fill(); };
    if(S.st){ point(avant, C.accent); if(tp !== null) point(fin, C.accent); }
    ctx.restore();
    // étiquettes du TVF (au-dessus de la ligne, ou au-dessous si elle longe le haut du cadre)
    const etTVF = (v, x, al) => { const y = G2.Y(v), dy = y - g2.y < 26 ? 13 : -13; etiquette(ctx, C, 'TVF : ' + f3(v), x, y + dy, C.green, al, 12, true); };
    if(loupe) etiquette(ctx, C, 'loupe : ε(0) = ' + nb(eps[0][1], 0) + ' hors du cadre', g2.x + g2.l - 6, g2.y + g2.h - 12, C.muted, 'right', 12);
    if(!S.st) etiquette(ctx, C, 'boucle instable : le TVF ne s\'applique pas', g2.x + g2.l / 2, g2.y + 14, C.accent2, 'center', 12, true);
    else {
      if(isFinite(pr.c)) etTVF(pr.c, G2.X(xt) - 6, 'right');
      else etiquette(ctx, C, 'TVF : écart infini', G2.X(xt) - 6, g2.y + 14, C.accent2, 'right', 12, true);
      if(tp !== null && isFinite(pr.tot) && isFinite(pr.c)) etTVF(pr.tot, g2.x + g2.l - 6, 'right');
    }

    // tuiles et bandeau
    const lu = q => q && complet ? f3(q[1] - q[2]) : '—';
    const fD = S.st ? (S.D < 0.05 ? 'aucun' : nb(S.D, 1) + ' %') : '—';
    const ft5 = S.st ? (S.t5 === null ? '—' : sig(S.t5, 3) + ' s') : '—';
    const fM = S.m.Mphi === Infinity ? 'pas de coupure (gain de la FTBO < 1)' : nb(S.m.Mphi, 1) + '°';
    const croit = !isFinite(pr.c) ? ' (croît sans limite)' : '';
    info([
      ['Écart permanent dû à la consigne (TVF)', S.st ? formuleConsigne(P.cl, P.K, P.cons) : '— (boucle instable)'],
      [tp === null ? 'Écart lu en fin d\'essai' : 'Écart lu avant / après la perturbation', !S.st ? 'diverge' : tp === null ? lu(avant) + croit : lu(avant) + ' / ' + lu(fin) + croit],
      ['Dépassement D₁ (réponse à un échelon)', fD],
      ['Temps de réponse t5% (réponse à un échelon)', ft5],
      tp !== null ? ['Écart dû à la perturbation (TVF)', S.st ? formulePert(P.cl, P.K, P.pos) : '—'] : ['Marge de phase Mφ', fM]
    ]);
    const al = CL[P.cl].al;
    let msg, crit = false;
    if(!S.st){ msg = P.cl === '2s' ? 'FTBO K/(p²(1 + 0,5p)) : boucle instable pour tout K (terme en p absent), le TVF ne s\'applique pas' : 'Boucle fermée instable (critère de Routh) : la sortie diverge, le TVF ne s\'applique pas'; crit = true; }
    else if(tp !== null) msg = al === 0 ? 'Aucun intégrateur : la perturbation laisse un écart permanent, réduit seulement par un gain plus fort' : P.pos === 'aval' ? 'Intégrateur en aval seulement : la perturbation laisse un écart D₀/K₁ (un intégrateur du processus ne suffit pas)' : 'Intégrateur en amont de la perturbation : son effet permanent est annulé';
    else if(!isFinite(pr.c)){ msg = 'Classe ' + al + ' : la sortie ne suit pas cette consigne, l\'écart croît sans limite'; crit = true; }
    else if(P.cons === 'echelon') msg = al === 0 ? 'Classe 0 : écart statique E₀/(1 + K) ; augmenter K le réduit, mais le dépassement croît' : 'Classe ' + al + ' : écart statique nul quel que soit K (boucle stable)';
    else if(P.cons === 'rampe') msg = al === 1 ? 'Classe 1 : écart de traînage a/K, réduit par un gain plus fort' : 'Classe 2 : la sortie rattrape la rampe, écart de traînage nul';
    else msg = 'Classe 2 : écart en accélération b/K pour une parabole';
    badge(msg, crit ? 'critique' : '');
    return { stable: S.st, prevu: pr, lu: avant ? avant[1] - avant[2] : null, luFin: fin[1] - fin[2], D: S.D, t5: S.t5, Mphi: S.m.Mphi, tmax, tp };
  }

  /* ---------- mode « Compromis selon K » ---------- */
  function dessinerCompromis(T, g1, g2, g3){
    const { ctx, C } = T, B = balayage(P.cl, P.neg), al = CL[P.cl].al;
    const ec = l => ecartPrevu(P.cl, dix(l), P.cons, P.pos);
    const crit = p => { if(!p.st || p.D === null) return -1; const e = ec(p.l).tot; return Math.max(-10, Math.min(P.etol - e, (P.dtol - p.D) / 100)); };
    const adm = intervalles(B.pts, crit);
    const zE = intervalles(B.pts, p => p.st ? Math.max(-10, P.etol - ec(p.l).tot) : -1);           // précision respectée
    const zD = intervalles(B.pts, p => p.st && p.D !== null ? (P.dtol - p.D) / 100 : -1);          // dépassement respecté
    const S = indicielle(P.cl, P.K, P.neg, 2400), ek = ecartPrevu(P.cl, P.K, P.cons, P.pos);
    const nx = 4, fX = v => sig(dix(v), 1);
    const bandes = (g, zone) => {
      ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
      const X = v => g.x + (v - LMIN) / (LMAX - LMIN) * g.l;
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = C.accent2; B.instables.forEach(([a, b]) => ctx.fillRect(X(a), g.y, X(b) - X(a), g.h));
      ctx.fillStyle = C.green; (zone || []).concat(adm).forEach(([a, b]) => ctx.fillRect(X(a), g.y, X(b) - X(a), g.h));
      ctx.globalAlpha = 1; ctx.restore();
    };
    const marqueK = (g, G) => ligne(ctx, [[G.X(P.lk), g.y], [G.X(P.lk), g.y + g.h]], T.chap, 1.6);
    const seuil = (g, G, v) => ligne(ctx, [[g.x, G.Y(v)], [g.x + g.l, G.Y(v)]], C.green, 1.6, [7, 4]);
    const etSeuil = (g, G, v, s) => etiquette(ctx, C, s, g.x + 6, Math.max(g.y + 10, G.Y(v) - 11), C.green, 'left', 12, true);

    // 1. précision : écart permanent prévu (TVF) pour la consigne choisie (et la perturbation)
    const ge = graduer(0, Math.max(0.2, 2.5 * P.etol), 4);
    const G1 = I.graphe(T, g1, { xmin: LMIN, xmax: LMAX, ymin: ge.a, ymax: ge.b, nx, ny: ge.n, fmtX: null, fmtY: v => nb(v, decPas(ge.pas)), titreY: 'précision : écart permanent ε∞' });
    bandes(g1, zE); decoupe(ctx, g1);
    if(P.pos) courbe(ctx, g1, G1, B.pts.map(p => [p.l, p.st ? ec(p.l).c : null]), C.muted, 1.6, [5, 4]);
    courbe(ctx, g1, G1, B.pts.map(p => [p.l, p.st ? ec(p.l).tot : null]), C.accent, 2.4);
    seuil(g1, G1, P.etol); marqueK(g1, G1);
    ctx.restore();
    etSeuil(g1, G1, P.etol, 'écart toléré');
    const infini = !isFinite(ec(LMAX).tot);
    if(infini) etiquette(ctx, C, 'écart infini pour tout K : classe trop faible pour cette consigne', g1.x + g1.l / 2, g1.y + g1.h / 2, C.accent2, 'center', 12, true);
    if(P.pos && !infini) legende(ctx, C, g1.x + g1.l - 150, g1.y + 14, [['avec la perturbation', C.accent], ['consigne seule', C.muted, true]]);

    // 2. amortissement et stabilité : dépassement D₁
    const Dmax = Math.max(10, P.dtol * 1.3, ...B.pts.filter(p => p.st && p.D !== null).map(p => Math.min(100, p.D * 1.05)));
    const gd = graduer(0, Math.min(100, Dmax), 4);
    const G2 = I.graphe(T, g2, { xmin: LMIN, xmax: LMAX, ymin: gd.a, ymax: gd.b, nx, ny: gd.n, fmtX: null, fmtY: v => nb(v, 0), titreY: 'amortissement : dépassement D₁ (%)' });
    bandes(g2, zD); decoupe(ctx, g2);
    courbe(ctx, g2, G2, B.pts.map(p => [p.l, p.st ? p.D : null]), T.chap, 2.4);
    seuil(g2, G2, P.dtol); marqueK(g2, G2);
    ctx.restore();
    etSeuil(g2, G2, P.dtol, 'dépassement toléré');
    B.instables.forEach(([a, b]) => { const xa = G2.X(a), xb = G2.X(b); if(xb - xa > 70) etiquette(ctx, C, 'instable', (xa + xb) / 2, g2.y + g2.h / 2, C.accent2, 'center', 12, true); });

    // 3. rapidité : t5 % (échelle logarithmique)
    const t5s = B.pts.filter(p => p.st && p.t5 !== null && p.t5 > 0);
    let l5a = -1, l5b = 1;
    if(t5s.length){ l5a = Math.floor(lg(Math.min(...t5s.map(p => p.t5)))); l5b = Math.ceil(lg(Math.max(...t5s.map(p => p.t5)))); if(l5b <= l5a) l5b = l5a + 1; }
    const G3 = I.graphe(T, g3, { xmin: LMIN, xmax: LMAX, ymin: l5a, ymax: l5b, nx, ny: l5b - l5a, fmtX: fX, fmtY: v => sig(dix(v), 1), titreY: 'rapidité : t5% (s), échelle log', titreX: 'K' });
    bandes(g3); decoupe(ctx, g3);
    courbe(ctx, g3, G3, B.pts.map(p => [p.l, p.st && p.t5 ? lg(p.t5) : null]), C.accent, 2.4);
    marqueK(g3, G3);
    let pmin = null; t5s.forEach(p => { if(!pmin || p.t5 < pmin.t5) pmin = p; });
    if(pmin){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G3.X(pmin.l), G3.Y(lg(pmin.t5)), 4.5, 0, TAU); ctx.fill(); }
    ctx.restore();
    etiquette(ctx, C, 'K = ' + sig(P.K, 3), Math.min(g1.x + g1.l - 4, Math.max(g1.x + 4, G1.X(P.lk) + (P.lk > 2.2 ? -6 : 6))), g1.y + g1.h - 12, T.chap, P.lk > 2.2 ? 'right' : 'left', 12, true);

    // tuiles et bandeau
    const fIv = iv => iv.map(([a, b]) => a <= LMIN + 1e-9 ? (b >= LMAX - 1e-9 ? 'tout K' : 'K ≤ ' + fK(b)) : b >= LMAX - 1e-9 ? 'K ≥ ' + fK(a) : fK(a) + ' ≤ K ≤ ' + fK(b)).slice(0, 2).join(' ou ');
    const tous = B.instables.length === 1 && B.instables[0][0] <= LMIN + 1e-9 && B.instables[0][1] >= LMAX - 1e-9;
    const lim = tous ? 'instable pour tout K' : !B.instables.length ? 'aucune : stable pour tout K > 0' : B.instables.map(([a, b]) => b >= LMAX - 1e-9 ? 'instable pour K > ' + fK(a) : fK(a) + ' < K < ' + fK(b)).join(', ');
    const kk = 'Pour K = ' + sig(P.K, 3) + unite(P.cl) + ' : ';
    info([
      ['Gains admissibles (ε∞ ≤ ' + sig(P.etol, 2) + ', D₁ ≤ ' + nb(P.dtol, 0) + ' %, stable)', adm.length ? fIv(adm) : 'aucun'],
      ['Limite de stabilité (critère de Routh)', lim],
      [kk + 'écart permanent ε∞', S.st ? (isFinite(ek.tot) ? f3(ek.tot) : 'infini') : '— (instable)'],
      [kk + 'dépassement D₁', S.st ? nb(S.D, 1) + ' %' : '— (instable)'],
      [kk + 't5%' + (pmin ? ' (le plus court : ' + sig(pmin.t5, 2) + ' s pour K ≈ ' + fK(pmin.l) + ')' : ''), S.st && S.t5 !== null ? sig(S.t5, 3) + ' s' : '—']
    ]);
    let msg, cr = true;
    if(tous) msg = 'Boucle instable pour tout gain : aucun réglage de K ne convient, il faut changer la structure';
    else if(infini) msg = 'Écart infini pour tout K : il faut une classe plus élevée (un intégrateur de plus)';
    else if(!adm.length) msg = 'Aucun gain ne satisfait à la fois la précision et l\'amortissement : il faut un correcteur (2ᵉ année)';
    else {
      cr = false;
      const nul = ec(LMAX).tot === 0;
      msg = nul ? 'Écart nul pour tout K : seul l\'amortissement limite le gain (' + fIv(adm) + ')' : 'Compromis possible pour ' + fIv(adm) + ' : un gain plus fort gagne en précision, perd en amortissement';
    }
    badge(msg, cr ? 'critique' : '');
    return { stable: S.st, admissibles: adm.map(([a, b]) => [dix(a), dix(b)]), instables: B.instables.map(([a, b]) => [dix(a), dix(b)]), ecart: ek.tot, D: S.D, t5: S.t5, t5min: pmin ? pmin.t5 : null };
  }

  /* ---------- mode « Tableau des écarts » ---------- */
  const CONS = [['echelon', 'échelon E₀ = 1', 'échelon'], ['rampe', 'rampe a = 1 s⁻¹', 'rampe'], ['parabole', 'parabole b = 1 s⁻²', 'parabole']];
  function dessinerTableau(T){
    const { ctx, C, W, H } = T, compact = W < 600;
    const gauche = compact ? 58 : 118, haut = 30, bas = 46, gx = compact ? 6 : 12, gy = compact ? 12 : 16;
    const cw = (W - gauche - 10 - 2 * gx) / 3, ch = (H - haut - bas - 2 * gy) / 3;
    const cases = [];
    CONS.forEach(([, lib, court], j) => txt(ctx, compact ? court : lib, gauche + j * (cw + gx) + cw / 2, haut - 14, C.ink, 'center', 13, true));
    ['0', '1', '2'].forEach((cl, i) => {
      const y0 = haut + i * (ch + gy), S = indicielle(cl, P.K, P.neg, 1200);
      txt(ctx, 'classe ' + cl, 4, y0 + ch / 2 - (compact ? 0 : 9), C.ink, 'left', 13, true);
      if(!compact) txt(ctx, cl === '0' ? 'aucun intégrateur' : cl === '1' ? '1 intégrateur' : '2 intégrateurs', 4, y0 + ch / 2 + 9, C.muted, 'left', 12);
      // même durée pour les trois consignes d'une classe : régime permanent atteint
      const tv = S.st ? Math.max(3 * (S.t5 || S.tf / 4), S.m.wc ? 12 / S.m.wc : 0) : (S.m.wc ? 15 / S.m.wc : 5);
      CONS.forEach(([cons], j) => {
        const g = { x: gauche + j * (cw + gx), y: y0, l: cw, h: ch };
        const R = simuler(modele(cl, P.K, 'amont', P.neg, cons), tv, 600, null), eps = R.map(r => [r[0], r[1] - r[2]]);
        const v = ecartPrevu(cl, P.K, cons, null).c, ys = eps.map(q => q[1]).filter(isFinite);
        let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys);
        if(S.st && isFinite(v)){ lo = Math.min(lo, v); hi = Math.max(hi, v); }
        if(!S.st){ lo = Math.max(lo, -3); hi = Math.min(hi, 3); }
        if(hi - lo < 1e-6) hi = lo + 1;
        const m = 0.12 * (hi - lo);
        const G = I.graphe(T, g, { xmin: 0, xmax: tv, ymin: lo - m, ymax: hi + m, nx: 4, ny: 2, fmtX: null, fmtY: null });
        decoupe(ctx, g);
        ligne(ctx, [[g.x, G.Y(0)], [g.x + g.l, G.Y(0)]], C.muted, 1);
        if(S.st && isFinite(v)) ligne(ctx, [[g.x, G.Y(v)], [g.x + g.l, G.Y(v)]], C.green, 1.8, [6, 4]);
        courbe(ctx, g, G, eps, C.accent, 2.2);
        ctx.restore();
        let s, c;
        if(!S.st){ s = 'instable'; c = C.accent2; }
        else if(!isFinite(v)){ s = compact ? 'ε∞ infini' : 'ε∞ infini (croît)'; c = C.accent2; }
        else { s = 'ε∞ = ' + (v === 0 ? '0' : f3(v)); c = C.green; }
        etiquette(ctx, C, s, g.x + g.l - 4, g.y + 12, c, 'right', 12, true);
        const fin = eps[eps.length - 1];
        cases.push({ classe: cl, consigne: cons, stable: S.st, prevu: v, lu: fin ? fin[1] : null, duree: tv });
      });
    });
    legende(ctx, C, gauche + 4, H - bas + 14, [['écart ε(t) = e(t) − s(t)', C.accent], ['écart permanent prévu (TVF)', C.green, true]]);
    const ligneCl = cl => CONS.map(([cons, , court]) => {
      const v = ecartPrevu(cl, P.K, cons, null).c;
      return court + ' ' + (!isFinite(v) ? 'infini' : v === 0 ? '0' : f3(v));
    }).join(' ; ');
    const inst = cases.filter(x => !x.stable).map(x => x.classe).filter((x, k, a) => a.indexOf(x) === k);
    const st = cl => inst.indexOf(cl) < 0 ? ligneCl(cl) : 'boucle instable pour ce gain';
    info([
      ['Classe 0 : E₀/(1 + K), puis infini', st('0')],
      ['Classe 1 : 0, a/K, puis infini', st('1')],
      ['Classe 2 : 0, 0, b/K', st('2')],
      ['Gain K (même valeur pour les trois classes)', sig(P.K, 3) + ' (unité selon la classe : s⁻¹ pour la classe 1, s⁻² pour la classe 2)'],
      ['Règle (tableau du §2)', 'un intégrateur de plus dans la FTBO annule l\'écart pour la consigne de degré suivant']
    ]);
    const qui = inst.length === 1 ? 'la classe ' + inst[0] : 'les classes ' + inst.slice(0, -1).join(', ') + ' et ' + inst[inst.length - 1];
    if(inst.length) badge('Boucle instable pour ' + qui + ' avec ce gain (constante de temps négligée) : le TVF ne s\'applique pas', 'critique');
    else badge('Tableau des écarts : chaque intégrateur de plus dans la FTBO annule l\'écart pour une consigne de degré plus élevé', '');
    return { cases };
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const { W, H } = T, compact = W < 600, gx = compact ? 46 : 58, l = W - gx - 16;
    let r;
    if(mode === 'temps'){
      const h = H - 112, g1 = { x: gx, y: 28, l, h: h * 0.58 }, g2 = { x: gx, y: 28 + h * 0.58 + 44, l, h: h * 0.42 };
      r = dessinerTemps(T, g1, g2);
    } else if(mode === 'tableau'){
      r = dessinerTableau(T);
    } else {
      const h3 = (H - 150) / 3, g1 = { x: gx, y: 28, l, h: h3 }, g2 = { x: gx, y: 28 + h3 + 40, l, h: h3 }, g3 = { x: gx, y: 28 + 2 * h3 + 80, l, h: h3 };
      r = dessinerCompromis(T, g1, g2, g3);
    }
    dessiner.etat = Object.assign({ mode, classe: P.cl, K: P.K, consigne: P.cons, perturbation: P.pert, neglige: P.neg }, r);
  }
  window.drawPrec = dessiner;

  document.querySelectorAll('#prec-simu [data-prec-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.precMode;
    document.querySelectorAll('#prec-simu [data-prec-mode]').forEach(x => x.classList.toggle('active', x === b));
    dessiner();
  }));
  document.querySelectorAll('#prec-simu .sim-controls input, #prec-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
  lire();
})();
