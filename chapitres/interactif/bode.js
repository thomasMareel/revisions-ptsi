/* ===== Réponse fréquentielle et diagrammes de Bode, 1ʳᵉ année (bode, préfixe bode) =====
   Simulateur « Diagrammes de Bode et réponse harmonique » (drawBode). Une fonction de transfert composée
   des briques du cours (gain, intégrateurs ou dérivateur, deux premiers ordres, un zéro, un deuxième ordre,
   un retard pur) ; trois modes :
   - Bode réel et asymptotique (§2, §3, §6, §7), lecture du gain et de la phase à une pulsation choisie ;
   - réponse temporelle exacte à une sinusoïde (système au repos à t = 0 : régime permanent plus régime
     transitoire, §1), amplitude et décalage lus sur la courbe et comparés au Bode ;
   - identification : relevés bruités (trois points par décade, resserrés près des cassures, §9) à
     reproduire par un modèle.
   Réponse temporelle : réalisation d'état en cascade (un bloc par brique, bien conditionnée),
   y(t) = Im(H(jω) e^{jωt}) − C e^{At} x_ss(0), où x_ss(0) = Im((jωI − A)⁻¹B) est l'état du régime
   permanent à t = 0 ; e^{Ah} par mise à l'échelle et élévations au carré. Retard : décalage de T.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const $ = id => document.getElementById('bode-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const nb = I.nb, TAU = 2 * Math.PI, DEG = 180 / Math.PI;
  const lg = Math.log10, dix = v => Math.pow(10, v);
  const moins = t => String(t).replace(/-/g, '−');
  const POL = '"Source Sans 3", system-ui, sans-serif';
  // nombre à 3 chiffres significatifs (pulsations, constantes de temps), sans zéros inutiles
  const sig = (x, n) => {
    if(!isFinite(x) || x === 0) return nb(x || 0, 0);
    const d = Math.max(0, Math.min(5, (n || 3) - 1 - Math.floor(lg(Math.abs(x)) + 1e-9)));
    let s = nb(x, d);
    if(d > 0 && s.indexOf(',') >= 0) s = s.replace(/0+$/, '').replace(/,$/, '');
    return s;
  };
  const fdec = v => nb(dix(v), v < 0 ? Math.round(-v) : 0);                 // graduation d'une décade

  /* ---------- fonctions de transfert ----------
     F = { K, al (intégrateurs ; −1 : dérivateur), z (constantes de temps des zéros), p (des pôles),
     so ([ω₀, ξ] des deuxièmes ordres), T (retard) } */
  const FT = (K, al, z, p, so, T) => ({ K, al: al || 0, z: z || [], p: p || [], so: so || [], T: T || 0 });
  function bode(F, w){
    let g = F.K * Math.pow(w, -F.al), ph = -90 * F.al;
    F.z.forEach(t => { g *= Math.hypot(1, t * w); ph += DEG * Math.atan(t * w); });
    F.p.forEach(t => { g /= Math.hypot(1, t * w); ph -= DEG * Math.atan(t * w); });
    F.so.forEach(([w0, xi]) => { const u = w / w0; g /= Math.hypot(1 - u * u, 2 * xi * u); ph -= DEG * Math.atan2(2 * xi * u, 1 - u * u); });
    return [g, ph - DEG * w * F.T];
  }
  const dB = g => 20 * lg(g);
  // cassures du tracé asymptotique : pente ajoutée (en multiples de 20 dB/décade) ; ξ ≥ 1 : deux premiers ordres
  function cassures(F){
    const c = [];
    F.z.forEach(t => c.push({ w: 1 / t, n: 1, nom: 'zéro' }));
    F.p.forEach(t => c.push({ w: 1 / t, n: -1, nom: 'pôle' }));
    F.so.forEach(([w0, xi]) => {
      if(xi >= 1){ const r = Math.sqrt(xi * xi - 1); c.push({ w: w0 * (xi - r), n: -1, nom: '2ᵉ ordre' }, { w: w0 * (xi + r), n: -1, nom: '2ᵉ ordre' }); }
      else c.push({ w: w0, n: -2, nom: '2ᵉ ordre, ξ = ' + nb(xi, 2) });
    });
    return c.sort((a, b) => a.w - b.w);
  }
  // asymptotes en ω : gain (dB) et phase (degrés, sans le retard, qui n'a pas d'asymptote)
  function asymptote(F, w, cs){
    let g = dB(F.K) - 20 * F.al * lg(w), ph = -90 * F.al;
    (cs || cassures(F)).forEach(c => { if(w > c.w){ g += 20 * c.n * lg(w / c.w); ph += 90 * c.n; } });
    return [g, ph];
  }
  // H(jω) complexe sans le retard
  function Hc(F, w){
    let re = F.K, im = 0;
    const mul = (a, b) => { const r = re * a - im * b; im = re * b + im * a; re = r; };
    const div = (a, b) => { const d = a * a + b * b; mul(a / d, -b / d); };
    for(let k = 0; k < Math.abs(F.al); k++) F.al > 0 ? div(0, w) : mul(0, w);
    F.z.forEach(t => mul(1, t * w)); F.p.forEach(t => div(1, t * w));
    F.so.forEach(([w0, xi]) => { const u = w / w0; div(1 - u * u, 2 * xi * u); });
    return [re, im];
  }
  // pulsation où log|H| franchit un niveau (dichotomie sur log ω, fonction supposée monotone sur [a, b])
  function dicho(fn, a, b){ let fa = fn(a); for(let i = 0; i < 60; i++){ const m = (a + b) / 2, fm = fn(m); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; } return dix((a + b) / 2); }
  // dernier franchissement de 0 dB (ωc0) et premier passage à −3 dB sous le palier (classe 0) sur [10⁻⁴, 10⁶]
  function coupures(F){
    const N = 600, l0 = -4, l1 = 6, gl = l => dB(bode(F, dix(l))[0]);
    let wc = null, wb = null;
    let prev = gl(l0);
    for(let i = 1; i <= N; i++){ const l = l0 + (l1 - l0) * i / N, v = gl(l); if((prev > 0) !== (v > 0)) wc = dicho(gl, l - (l1 - l0) / N, l); prev = v; }
    if(F.al === 0 && !F.z.length){
      const ref = dB(F.K) - 3.0103, f = l => gl(l) - ref;
      prev = f(l0);
      for(let i = 1; i <= N && wb === null; i++){ const l = l0 + (l1 - l0) * i / N, v = f(l); if(prev > 0 && v <= 0) wb = dicho(f, l - (l1 - l0) / N, l); prev = v; }
    }
    return { wc, wb };
  }
  // écriture de F : « 10/((1 + p)(1 + 0,1p)) »
  function chaine(F){
    const coef = t => t === 1 ? '' : sig(t, 3);
    const fo = t => '(1 + ' + coef(t) + 'p)';
    let num = (Math.abs(F.K - 1) < 1e-9 && (F.z.length || F.al < 0)) ? '' : sig(F.K, 3);
    if(F.al < 0) num += 'p';
    F.z.forEach(t => { num += fo(t); });
    if(F.T) num += ' e^(−' + sig(F.T, 3) + 'p)';
    let den = F.al > 0 ? (F.al > 1 ? 'p²' : 'p') : '';
    F.p.forEach(t => { den += fo(t); });
    F.so.forEach(([w0, xi]) => { den += '(1 + ' + sig(2 * xi / w0, 3) + 'p + ' + sig(1 / (w0 * w0), 3) + 'p²)'; });
    if(!den) return num || '1';
    const nf = F.al > 0 ? F.al : 0, facteurs = nf + F.p.length + F.so.length;
    return (num || '1') + '/' + (facteurs > 1 ? '(' + den + ')' : den);
  }

  /* ---------- réponse temporelle exacte à e(t) = sin(ωt), départ au repos ---------- */
  const zeros = (n, m) => Array.from({ length: n }, () => new Array(m).fill(0));
  const ident = n => { const M = zeros(n, n); for(let i = 0; i < n; i++) M[i][i] = 1; return M; };
  const matmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const matvec = (A, x) => A.map(r => r.reduce((s, v, k) => s + v * x[k], 0));
  function expm(M){
    const n = M.length;
    if(!n) return [];
    let nrm = 0; M.forEach(r => { nrm = Math.max(nrm, r.reduce((s, v) => s + Math.abs(v), 0)); });
    const s = nrm > 0.25 ? Math.ceil(Math.log2(nrm / 0.25)) : 0, f = Math.pow(2, -s);
    const Ms = M.map(r => r.map(v => v * f));
    let R = ident(n), T = ident(n);
    for(let k = 1; k <= 16; k++){ T = matmul(T, Ms).map(r => r.map(v => v / k)); R = R.map((r, i) => r.map((v, j) => v + T[i][j])); }
    for(let k = 0; k < s; k++) R = matmul(R, R);
    return R;
  }
  // bloc élémentaire { A, B, C, D } et mise en série u → b1 → b2
  function serie(b1, b2){
    const n1 = b1.B.length, n2 = b2.B.length, n = n1 + n2, A = zeros(n, n), B = new Array(n).fill(0), C = new Array(n).fill(0);
    for(let i = 0; i < n1; i++) for(let j = 0; j < n1; j++) A[i][j] = b1.A[i][j];
    for(let i = 0; i < n2; i++){ for(let j = 0; j < n1; j++) A[n1 + i][j] = b2.B[i] * b1.C[j]; for(let j = 0; j < n2; j++) A[n1 + i][n1 + j] = b2.A[i][j]; }
    for(let i = 0; i < n1; i++) B[i] = b1.B[i];
    for(let i = 0; i < n2; i++) B[n1 + i] = b2.B[i] * b1.D;
    for(let j = 0; j < n1; j++) C[j] = b2.D * b1.C[j];
    for(let j = 0; j < n2; j++) C[n1 + j] = b2.C[j];
    return { A, B, C, D: b2.D * b1.D };
  }
  // réalisation en cascade : chaque numérateur (zéro, dérivateur) est associé à un dénominateur ;
  // ce qui reste forme un polynôme N(p) appliqué en sortie (dérivées de la sortie propre)
  function realisation(F){
    const den = [];
    F.p.forEach(t => den.push({ p: t }));
    F.so.forEach(s => den.push({ s }));
    for(let k = 0; k < Math.max(0, F.al); k++) den.push({ i: true });
    const num = (F.al < 0 ? [{ d: true }] : []).concat(F.z.map(t => ({ t })));
    let reste = [1];                                                  // N(p), coefficients croissants
    num.forEach(nm => {
      const b = den.find(x => !x.n && !(nm.d && x.i));
      if(b) b.n = nm;
      else { const q = nm.d ? [0, 1] : [1, nm.t], r = new Array(reste.length + 1).fill(0); reste.forEach((c, i) => { r[i] += c * q[0]; r[i + 1] += c * q[1]; }); reste = r; }
    });
    let sys = { A: [], B: [], C: [], D: F.K };
    den.forEach(x => {
      const nm = x.n;
      let b;
      if(x.i) b = { A: [[0]], B: [1], C: [1], D: nm ? nm.t : 0 };
      else if(x.p){ const a = 1 / x.p; b = { A: [[-a]], B: [a], C: [!nm ? 1 : nm.d ? -a : 1 - nm.t * a], D: !nm ? 0 : nm.d ? a : nm.t * a }; }
      else { const [w0, xi] = x.s; b = { A: [[0, w0], [-w0, -2 * xi * w0]], B: [0, w0], C: !nm ? [1, 0] : nm.d ? [0, w0] : [1, nm.t * w0], D: 0 }; }
      sys = serie(sys, b);
    });
    return { sys, reste };
  }
  // résolution complexe (jωI − A) x = B, renvoie la partie imaginaire de x
  function xRegime(A, B, w){
    const n = B.length;
    if(!n) return [];
    const M = A.map((r, i) => r.map((v, j) => [-v, i === j ? w : 0]).concat([[B[i], 0]]));
    const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
    for(let c = 0; c < n; c++){
      let p = c; for(let r = c + 1; r < n; r++) if(Math.hypot(...M[r][c]) > Math.hypot(...M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for(let r = 0; r < n; r++){ if(r === c) continue; const f = cd(M[r][c], M[c][c]); for(let k = c; k <= n; k++){ const q = cm(f, M[c][k]); M[r][k] = [M[r][k][0] - q[0], M[r][k][1] - q[1]]; } }
    }
    return M.map((r, i) => cd(r[n], r[i])[1]);
  }
  // constante de temps la plus lente (hors intégrateurs)
  function tauLent(F){
    let t = 0;
    F.p.forEach(x => { t = Math.max(t, x); });
    F.so.forEach(([w0, xi]) => { t = Math.max(t, xi < 1 ? 1 / (xi * w0) : 1 / (w0 * (xi - Math.sqrt(xi * xi - 1)))); });
    return t;
  }
  // réponse y(τ) sans retard sur τ0 + k h (k = 0…n) : régime permanent + transitoire
  function reponse(F, w, tau0, h, n){
    const { sys, reste } = realisation(F), x0 = xRegime(sys.A, sys.B, w), H = Hc(F, w), mod = Math.hypot(H[0], H[1]), ph = Math.atan2(H[1], H[0]);
    let Cn = new Array(sys.B.length).fill(0), CA = sys.C.slice();
    reste.forEach(c => { Cn = Cn.map((v, i) => v + c * CA[i]); CA = CA.map((_, j) => CA.reduce((s, v, k) => s + v * sys.A[k][j], 0)); });       // C·N(A)
    let z = sys.B.length ? matvec(expm(sys.A.map(r => r.map(v => v * tau0))), x0) : [];
    const E = sys.B.length ? expm(sys.A.map(r => r.map(v => v * h))) : [], y = new Float64Array(n + 1);
    for(let k = 0; k <= n; k++){
      const t = tau0 + k * h;
      y[k] = mod * Math.sin(w * t + ph) - z.reduce((s, v, i) => s + v * Cn[i], 0);
      if(z.length) z = matvec(E, z);
    }
    return y;
  }

  /* ---------- exemples du cours et relevés à identifier ---------- */
  const EX = {
    s1: { K: 5, t1: 0.2, w: 10 },
    s3a: { K: 10, t1: 1, t2: 0.1, w: Math.sqrt(10) },
    s3b: { K: 100, al: 1, t1: 5, t2: 0.02, tz: 0.5, w: 10 },
    s6: { K: 2, al: 1, w0: 20, xi: 0.2, w: 20 },
    s7: { K: 2, t1: 5, T: 0.5, w: 1 },
    s8: { K: 10, al: 1, t1: 0.1, w: 7.86 },
    e3: { K: 1, t1: 0.1, tz: 1, w: Math.sqrt(10) },
    e5: { K: 100, al: 1, t1: 0.1, t2: 0.01, w: 30.1 },
    e6: { K: 4, w0: 10, xi: 0.2, w: 9.6 },
    der: { K: 0.1, al: -1, t1: 0.01, w: 100 }
  };
  const REL = {
    r1: { nom: 'A', F: FT(4, 0, [], [0.25]), l: [-1, 2], plus: [2, 3, 5.5, 8] },
    r2: { nom: 'B', F: FT(2, 1, [], [0.1]), l: [-1, 3], plus: [5, 7, 14, 20] },
    r3: { nom: 'C', F: FT(5, 0, [], [], [[20, 0.4]]), l: [0, 3], plus: [12, 15, 17, 19, 23, 27] },
    r4: { nom: 'D', F: FT(3, 0, [], [2], [], 0.2), l: [-2, 1], plus: [0.3, 0.7, 3] },
    r5: { nom: 'E', F: FT(20, 0, [0.5], [5, 0.05]), l: [-2, 3], plus: [0.3, 1.2, 3.5, 13, 30] }
  };
  // bruit de mesure reproductible, dans [−1, 1]
  const alea = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; };
  function releve(R){
    if(R.pts) return R.pts;
    const ws = [];
    for(let l = R.l[0]; l <= R.l[1] + 1e-9; l += 1 / 3) ws.push(dix(l));
    R.plus.forEach(w => ws.push(w));
    ws.sort((a, b) => a - b);
    R.pts = ws.map((w, i) => { const [g, ph] = bode(R.F, w); return { w, g: dB(g) + 0.3 * alea(i, 1), ph: ph + 2 * alea(i, 2) }; });
    return R.pts;
  }

  /* ---------- réglages ---------- */
  let mode = 'bode', geo = null;
  const exact = {};                     // valeurs exactes d'un exemple, tant que le curseur n'est pas bougé
  const PARAM = ['K', 'al', 't1', 't2', 'tz', 'w0', 'xi', 'T'];
  function lireModele(){
    const s = k => +$(k).value, a = k => k in exact;
    const tau = k => a(k) ? exact[k] : s(k) <= -2.995 ? null : dix(s(k));
    const t1 = tau('t1'), t2 = tau('t2'), tz = tau('tz');
    const w0 = a('w0') ? exact.w0 : s('w0') <= -0.995 ? null : dix(s('w0'));
    const T = a('T') ? exact.T : s('T');
    return FT(a('K') ? exact.K : dix(s('K')), +$('al').value, tz ? [tz] : [], [t1, t2].filter(x => x), w0 ? [[w0, a('xi') ? exact.xi : s('xi')]] : [], T > 0.004 ? T : 0);
  }
  const omega = () => 'w' in exact ? exact.w : dix(+$('w').value);
  function valeurs(F){
    const K = F.K, w = omega(), tx = (k, t) => t ? sig(t, 3) + ' s (cassure ' + sig(1 / t, 3) + ' rad/s)' : 'absent';
    $('K-val').textContent = sig(K, 3) + ' (' + nb(dB(K), 1) + ' dB)';
    const tv = k => { const e = $(k); if(e.value <= -2.995 && !(k in exact)) return null; return k in exact ? exact[k] : dix(+e.value); };
    $('t1-val').textContent = tx('t1', tv('t1')); $('t2-val').textContent = tx('t2', tv('t2')); $('tz-val').textContent = tx('tz', tv('tz'));
    const so = F.so[0];
    $('w0-val').textContent = so ? sig(so[0], 3) + ' rad/s' : 'absent'; $('xi-val').textContent = nb(so ? so[1] : +$('xi').value, 2);
    $('T-val').textContent = F.T ? nb(F.T, 2) + ' s' : 'aucun';
    $('w-val').textContent = sig(w, 3) + ' rad/s (f = ' + sig(w / TAU, 3) + ' Hz)';
    $('asy-val').textContent = $('asy').checked ? 'affiché' : 'masqué';
    $('xi-ctrl').style.display = so ? '' : 'none';
    $('ex-ctrl').style.display = mode === 'ident' ? 'none' : '';
    $('rel-ctrl').style.display = mode === 'ident' ? '' : 'none';
  }
  function appliquer(cle){
    const e = EX[cle];
    if(!e) return;
    Object.keys(exact).forEach(k => delete exact[k]);
    const pose = (k, v, absent) => { const el = $(k); if(v === undefined || v === null){ el.value = absent; return; } el.value = String(k === 'T' || k === 'xi' ? v : lg(v)); exact[k] = v; };
    pose('K', e.K); $('al').value = String(e.al || 0);
    pose('t1', e.t1, -3); pose('t2', e.t2, -3); pose('tz', e.tz, -3); pose('w0', e.w0, -1);
    if(e.xi !== undefined) pose('xi', e.xi);
    pose('T', e.T || 0); if(!e.T) delete exact.T;
    pose('w', e.w);
  }

  /* ---------- dessin ---------- */
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
  const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
  const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const point = (ctx, x, y, r, c, creux) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if(creux){ ctx.lineWidth = 1.6; ctx.strokeStyle = c; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } };
  // étiquette sur fond de papier
  function etiquette(ctx, C, s, x, y, c, al, gras){
    ctx.font = (gras ? '600 ' : '') + '13px ' + POL; const tw = ctx.measureText(s).width, x0 = al === 'right' ? x - tw : al === 'center' ? x - tw / 2 : x;
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x0 - 3, y - 9, tw + 6, 18); ctx.globalAlpha = 1;
    txt(ctx, s, x, y, c, al, 13, gras);
  }
  // légende placée dans le coin du cadre le plus éloigné des courbes
  function legende(ctx, C, g, items, courbes){
    ctx.font = '12px ' + POL;
    const lw = Math.max(...items.map(it => ctx.measureText(it[0]).width)) + 36, lh = 18 * items.length + 4;
    const coins = [[g.x + 8, g.y + 6], [g.x + g.l - lw - 4, g.y + 6], [g.x + 8, g.y + g.h - lh - 4], [g.x + g.l - lw - 4, g.y + g.h - lh - 4]];
    let best = coins[1], dmax = -1;
    coins.forEach(([x, y]) => {
      let d = Infinity;
      courbes.forEach(pts => pts.forEach(([px, py]) => { const dx = Math.max(x - px, 0, px - x - lw), dy = Math.max(y - py, 0, py - y - lh); d = Math.min(d, Math.hypot(dx, dy)); }));
      if(d > dmax + 0.5){ dmax = d; best = [x, y]; }
    });
    const [x, y] = best;
    ctx.fillStyle = C.paper; ctx.globalAlpha = 0.9; ctx.fillRect(x - 4, y - 2, lw, lh); ctx.globalAlpha = 1;
    items.forEach(([lib, c, tiret, pt], i) => {
      const yy = y + 9 + 18 * i;
      if(pt) point(ctx, x + 11, yy, 3.5, c); else ligne(ctx, [[x, yy], [x + 22, yy]], c, 2.2, tiret ? [5, 4] : null);
      txt(ctx, lib, x + 28, yy, C.ink, 'left', 12);
    });
  }
  // graduations « rondes » en dB et en degrés
  function gradue(lo, hi, nMax, pas){
    for(const p of pas){ const a = Math.floor(lo / p + 1e-9) * p, b = Math.ceil(hi / p - 1e-9) * p; if((b - a) / p <= nMax) return { a, b, n: Math.round((b - a) / p), p }; }
    const p = pas[pas.length - 1]; return { a: Math.floor(lo / p) * p, b: Math.ceil(hi / p) * p, n: Math.round((Math.ceil(hi / p) - Math.floor(lo / p))), p };
  }
  function graduer(lo, hi, nMax){
    const brut = (hi - lo) / nMax, e = Math.pow(10, Math.floor(lg(brut))), m = brut / e;
    const pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
    const a = Math.floor(lo / pas + 1e-9) * pas, b = Math.ceil(hi / pas - 1e-9) * pas;
    return { a, b, n: Math.max(1, Math.round((b - a) / pas)), pas };
  }
  const decPas = pas => { const e = Math.floor(lg(pas) + 1e-9); return Math.max(0, -e) + (Math.abs(pas / Math.pow(10, e) - 2.5) < 1e-6 ? 1 : 0); };
  // plage de pulsations : une décade de part et d'autre des cassures, et la pulsation lue
  function plage(F, w){
    const ws = cassures(F).map(c => c.w);
    if(F.T) ws.push(1 / F.T);
    if(!ws.length && F.al) ws.push(F.al > 0 ? Math.pow(F.K, 1 / F.al) : 1 / F.K);
    let a = -1, b = 2;
    if(ws.length){ a = Math.floor(lg(Math.min(...ws)) - 1 + 1e-9); b = Math.ceil(lg(Math.max(...ws)) + 1 - 1e-9); }
    const lw = lg(w);
    if(lw < a + 0.1) a = Math.floor(lw - 0.1);
    if(lw > b - 0.1) b = Math.ceil(lw + 0.1);
    while(b - a < 3){ b++; if(b - a < 3) a--; }
    return [Math.max(a, -3), Math.min(b, 5)];
  }
  // petites graduations logarithmiques (2 à 9) d'un cadre
  function mineures(ctx, C, G, g, lmin, lmax){
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for(let d = Math.floor(lmin); d < lmax; d++) for(let k = 2; k <= 9; k++){ const l = d + lg(k); if(l <= lmin || l >= lmax) continue; const x = G.X(l); ctx.moveTo(x, g.y); ctx.lineTo(x, g.y + g.h); }
    ctx.stroke();
  }

  // diagrammes de Bode : courbes réelles, asymptotes, points de relevé ; renvoie la lecture en ω
  function dessinerBode(T, F, w, g1, g2, rel){
    const { ctx, C } = T, [lmin, lmax] = rel ? rel.l : plage(F, w), n = 420, asy = $('asy').checked, cs = cassures(F);
    const reel = []; for(let i = 0; i <= n; i++){ const l = lmin + (lmax - lmin) * i / n, [g, ph] = bode(F, dix(l)); reel.push([l, dB(g), ph]); }
    // asymptotes : points anguleux aux cassures
    const la = [lmin].concat(cs.map(c => lg(c.w)).filter(l => l > lmin && l < lmax), [lmax]);
    const aG = la.map(l => [l, asymptote(F, dix(l), cs)[0]]);
    const aP = []; la.forEach((l, i) => { const w1 = dix(l); if(i > 0 && i < la.length - 1) aP.push([l, asymptote(F, w1 * (1 - 1e-9), cs)[1]]); aP.push([l, asymptote(F, w1 * (1 + 1e-9), cs)[1]]); });
    const pts = rel ? releve(rel) : [];
    const gv = reel.map(q => q[1]).concat(asy ? aG.map(q => q[1]) : [], pts.map(q => q.g));
    const compact = g1.h < 190;
    let lo = Math.max(-160, Math.min(...gv)), hi = Math.min(160, Math.max(...gv));
    if(hi - lo < 10){ const m = (hi + lo) / 2; lo = m - 5; hi = m + 5; }
    const gg = gradue(lo - 1, hi + 1, compact ? 6 : 8, [5, 10, 20, 40, 60]);
    const pv = reel.map(q => q[2]).concat(asy ? aP.map(q => q[1]) : [], pts.map(q => q.ph));
    const pb = Math.min(...pv), ph = Math.max(...pv);
    let plo = pb < -540 ? -540 : pb - 1, phi = ph > 270 ? 270 : ph + 1;
    if(phi - plo < 45){ plo = Math.floor(plo / 45) * 45; phi = plo + 90; }
    const gp = gradue(plo, phi, compact ? 5 : 7, [45, 90, 180]);
    const G1 = I.graphe(T, g1, { xmin: lmin, xmax: lmax, ymin: gg.a, ymax: gg.b, nx: lmax - lmin, ny: gg.n, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'gain G (dB)' });
    const G2 = I.graphe(T, g2, { xmin: lmin, xmax: lmax, ymin: gp.a, ymax: gp.b, nx: lmax - lmin, ny: gp.n, fmtX: fdec, fmtY: v => moins(nb(v, 0)), titreY: 'phase φ (°)', titreX: 'ω (rad/s)' });
    mineures(ctx, C, G1, g1, lmin, lmax); mineures(ctx, C, G2, g2, lmin, lmax);
    const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };
    const cG = reel.map(q => [G1.X(q[0]), G1.Y(q[1])]), cP = reel.map(q => [G2.X(q[0]), G2.Y(q[2])]);
    const sG = aG.map(q => [G1.X(q[0]), G1.Y(q[1])]), sP = aP.map(q => [G2.X(q[0]), G2.Y(q[1])]);
    clip(g1);
    if(gg.a < 0 && gg.b > 0) ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.ink, 1.1);
    cs.forEach(c => { const l = lg(c.w); if(l > lmin && l < lmax) ligne(ctx, [[G1.X(l), g1.y], [G1.X(l), g1.y + g1.h]], C.muted, 1, [2, 4]); });
    if(asy) ligne(ctx, sG, C.muted, 1.8, [6, 4]);
    ligne(ctx, cG, T.chap, 2.6);
    pts.forEach(q => { const l = lg(q.w); if(l >= lmin && l <= lmax) point(ctx, G1.X(l), G1.Y(q.g), 4, C.accent2); });
    ctx.restore(); clip(g2);
    if(gp.a < -180 && gp.b > -180) ligne(ctx, [[g2.x, G2.Y(-180)], [g2.x + g2.l, G2.Y(-180)]], C.ink, 1.1);
    cs.forEach(c => { const l = lg(c.w); if(l > lmin && l < lmax) ligne(ctx, [[G2.X(l), g2.y], [G2.X(l), g2.y + g2.h]], C.muted, 1, [2, 4]); });
    if(asy) ligne(ctx, sP, C.muted, 1.8, [6, 4]);
    ligne(ctx, cP, T.chap, 2.6);
    pts.forEach(q => { const l = lg(q.w); if(l >= lmin && l <= lmax && q.ph >= gp.a && q.ph <= gp.b) point(ctx, G2.X(l), G2.Y(q.ph), 4, C.accent2); });
    ctx.restore();
    // lecture à la pulsation ω
    const lw = lg(w), [gw, pw] = bode(F, w), [ga, pa] = asymptote(F, w, cs);
    if(lw >= lmin && lw <= lmax){
      const X = G1.X(lw), dr = lw > (lmin + lmax) / 2, al = dr ? 'right' : 'left', dx = dr ? -9 : 9;
      ligne(ctx, [[X, g1.y], [X, g1.y + g1.h]], C.ink, 1, [3, 3]); ligne(ctx, [[X, g2.y], [X, g2.y + g2.h]], C.ink, 1, [3, 3]);
      const yG = G1.Y(Math.max(gg.a, Math.min(gg.b, dB(gw)))), yP = G2.Y(Math.max(gp.a, Math.min(gp.b, pw)));
      if(asy && !rel){ point(ctx, X, G1.Y(Math.max(gg.a, Math.min(gg.b, ga))), 4, C.muted, true); if(!F.T) point(ctx, X, G2.Y(Math.max(gp.a, Math.min(gp.b, pa))), 4, C.muted, true); }
      point(ctx, X, yG, 5, T.chap); point(ctx, X, yP, 5, T.chap);
      etiquette(ctx, C, 'G = ' + moins(nb(dB(gw), 1)) + ' dB', X + dx, Math.max(g1.y + 12, Math.min(g1.y + g1.h - 12, yG - 16)), T.chap, al, true);
      etiquette(ctx, C, 'φ = ' + moins(nb(pw, 1)) + '°', X + dx, Math.max(g2.y + 12, Math.min(g2.y + g2.h - 12, yP - 16)), T.chap, al, true);
    }
    const items = rel ? [['relevé', C.accent2, false, true], ['ton modèle', T.chap]] : [['courbe réelle', T.chap]];
    if(asy) items.push([F.T && !rel ? 'asymptotes (sans le retard)' : 'asymptotes', C.muted, true]);
    legende(ctx, C, g1, items, [cG, asy ? sG : []].concat(rel ? [pts.map(q => [G1.X(lg(q.w)), G1.Y(q.g)])] : []));
    geo = { x: g1.x, l: g1.l, lmin, lmax, y0: g1.y, y1: g2.y + g2.h };
    return { gw, pw, ga, pa, cs };
  }

  // réponse à une sinusoïde : vue d'ensemble, puis deux périodes en régime permanent
  function dessinerTemps(T, F, w, g1, g2){
    const { ctx, C } = T, P = TAU / w, ts = tauLent(F), compact = g1.l < 420;
    const gt = graduer(0, F.T + Math.max(3 * P, Math.min(5 * ts + 1.5 * P, 30 * P)), compact ? 4 : 6), tf = gt.b;
    const n = Math.max(600, Math.min(3000, Math.ceil(tf / P * 48))), h = tf / n;
    const yv = reponse(F, w, 0, h, n), s = k => { const t = k * h - F.T; return t <= 0 ? 0 : yv[Math.round(t / h)] || 0; };
    // régime permanent : à partir d'un multiple de la période, après 8 constantes de temps
    const tz = Math.max(2, Math.ceil((F.T + 8 * ts) / P)) * P, nz = 800, hz = 2 * P / nz;
    const yz = reponse(F, w, tz - F.T, hz, nz), pente = (yz[nz] - yz[0]) / (2 * P), yd = Array.from(yz, (v, k) => v - pente * k * hz);
    let mx = -Infinity, mn = Infinity; yd.forEach(v => { mx = Math.max(mx, v); mn = Math.min(mn, v); });
    const Sm = (mx - mn) / 2, moy = (mx + mn) / 2;
    // maximum de la sortie suivant le maximum d'entrée (t = tz + P/4), affiné par une parabole
    const k0 = Math.round(nz / 8); let kb = k0;
    for(let k = k0; k < k0 + nz / 2; k++) if(yd[k] > yd[kb]) kb = k;
    let dk = 0; if(kb > 0 && kb < nz){ const a = yd[kb - 1], b = yd[kb], c = yd[kb + 1], d = a - 2 * b + c; if(d < 0) dk = 0.5 * (a - c) / d; }
    const dt = (kb + dk - nz / 8) * hz, phLu = -360 * dt / P;
    // échelle de l'entrée sur le graphe (rapport d'amplitudes très différent de 1)
    const [gw, pw] = bode(F, w), kE = gw > 5 || gw < 0.2 ? dix(Math.round(lg(gw))) : 1, fk = kE === 1 ? '' : ' (× ' + sig(kE, 1) + ')';
    // vue d'ensemble
    let lo = Math.min(-kE, ...yv), hi = Math.max(kE, ...yv);
    if(!isFinite(lo) || !isFinite(hi)){ lo = -1; hi = 1; }
    const gy = graduer(lo, hi, compact ? 4 : 5), ft = v => nb(v, decPas(gt.pas)), unite = ' (s)';
    const G1 = I.graphe(T, g1, { xmin: 0, xmax: gt.b, ymin: gy.a, ymax: gy.b, nx: gt.n, ny: gy.n, fmtX: ft, fmtY: v => moins(nb(v, decPas(gy.pas))), titreY: '', titreX: 't' + unite });
    ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
    ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.muted, 1);
    const ce = [], cs = []; for(let k = 0; k <= n; k++){ const t = k * h; ce.push([G1.X(t), G1.Y(kE * Math.sin(w * t))]); cs.push([G1.X(t), G1.Y(s(k))]); }
    ligne(ctx, ce, C.green, 1.4); ligne(ctx, cs, T.chap, 2.4);
    if(F.T) ligne(ctx, [[G1.X(F.T), g1.y], [G1.X(F.T), g1.y + g1.h]], C.muted, 1, [3, 3]);
    ctx.restore();
    // titre en couleurs, en guise de légende (les sinusoïdes occupent tout le cadre)
    ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
    let xt = g1.x;
    [['entrée e(t)' + fk, C.green, 1], [' et ', C.ink], ['sortie s(t)', T.chap, 1], [compact ? '' : ', système au repos à t = 0', C.ink]].forEach(([t, c, gras]) => { ctx.font = (gras ? '600 ' : '') + '13px ' + POL; ctx.fillStyle = c; ctx.fillText(t, xt, g1.y - 6); xt += ctx.measureText(t).width; });
    // zoom sur deux périodes (valeur moyenne retirée, comme en couplage alternatif)
    const ac = Math.abs(moy) > 0.02 * Sm || Math.abs(pente) * P > 0.02 * Sm, amp = Math.max(Sm, kE) * 1.15;
    const gz = graduer(-amp, amp, 4), FRAC = ['0', 'T/2', 'T', '3T/2', '2T'];
    const G2 = I.graphe(T, g2, { xmin: tz, xmax: tz + 2 * P, ymin: gz.a, ymax: gz.b, nx: 4, ny: gz.n, fmtX: v => FRAC[Math.round(2 * (v - tz) / P)] || '', fmtY: v => moins(nb(v, decPas(gz.pas))), titreY: compact ? (ac ? 'régime permanent (moyenne retirée)' : 'régime permanent') : 'régime permanent à partir de t₁ = ' + sig(tz, 3) + ' s' + (ac ? ', valeur moyenne retirée' : ''), titreX: 't − t₁' + unite });
    ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
    ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.muted, 1);
    const ze = [], zs = []; for(let k = 0; k <= nz; k++){ const t = tz + k * hz; ze.push([G2.X(t), G2.Y(kE * Math.sin(w * t))]); zs.push([G2.X(t), G2.Y(yd[k] - moy)]); }
    ligne(ctx, ze, C.green, 1.4); ligne(ctx, zs, T.chap, 2.4);
    ligne(ctx, [[g2.x, G2.Y(Sm)], [g2.x + g2.l, G2.Y(Sm)]], T.chap, 1, [2, 3]);
    ctx.restore();
    // décalage Δt entre le maximum d'entrée et le maximum de sortie suivant
    const xa = G2.X(tz + P / 4), xb = G2.X(tz + P / 4 + dt), yA = G2.Y(Math.max(Sm, kE)) - 10;
    ligne(ctx, [[xa, G2.Y(kE)], [xa, yA]], C.green, 1, [2, 3]); ligne(ctx, [[xb, G2.Y(Sm)], [xb, yA]], T.chap, 1, [2, 3]);
    if(xb - xa > 12){ I.fleche(ctx, xa, yA, xb, yA, C.ink, 1.4, 7); I.fleche(ctx, xb, yA, xa, yA, C.ink, 1.4, 7); }
    etiquette(ctx, C, 'Δt = ' + sig(dt, 3) + ' s', Math.min(Math.max(xa, (xa + xb) / 2), g2.x + g2.l - 60), Math.max(g2.y + 10, yA - 12), C.ink, 'center');
    point(ctx, xa, G2.Y(kE), 4, C.green); point(ctx, xb, G2.Y(Sm), 4.5, T.chap);
    return { dt, phLu, Sm, moy, pente, ts, P, gw, pw, kE };
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    const rel = mode === 'ident' ? REL[$('rel').value] : null;
    const F = lireModele(), w = omega();
    valeurs(F);
    const { W, H } = T, compact = W < 560, gx = compact ? 48 : 60, gl = W - gx - 16;
    const pente = -20 * (Math.max(0, F.al) + F.p.length + 2 * F.so.length - F.z.length - Math.max(0, -F.al));
    const classe = F.al > 0 ? 'Classe ' + F.al : F.al < 0 ? 'Dérivateur' : 'Classe 0';

    if(mode === 'bode' || mode === 'ident'){
      const hT = H - 30 - 30 - 34, g1 = { x: gx, y: 30, l: gl, h: hT * 0.55 }, g2 = { x: gx, y: 30 + hT * 0.55 + 34, l: gl, h: hT * 0.45 };
      const L = dessinerBode(T, F, w, g1, g2, rel), cp = coupures(F);
      if(mode === 'bode'){
        const res = F.so.find(([, xi]) => xi < Math.SQRT1_2);
        badge(classe + (F.al === 0 && !F.z.length ? ' : palier à ' + moins(nb(dB(F.K), 1)) + ' dB' : F.al > 0 ? ' : pente de départ ' + moins(-20 * F.al) + ' dB/décade' : F.al < 0 ? ' : pente de départ +20 dB/décade' : '') + ', pente finale ' + moins(nb(pente, 0)) + ' dB/décade' + (res ? ' ; résonance (ξ < 0,71)' : '') + (F.T ? ' ; retard : la phase plonge' : ''));
        const pav = asymptote(F, w * (1 - 1e-6))[1], pap = asymptote(F, w * (1 + 1e-6))[1];
        const lc = L.cs.length ? L.cs.map(c => sig(c.w, 3) + ' (' + c.nom + ')').join(' ; ') : 'aucune';
        const cpe = [cp.wc ? 'ω_c0 = ' + sig(cp.wc, 3) + ' rad/s' : 'pas de coupure à 0 dB', cp.wb ? '−3 dB en ' + sig(cp.wb, 3) + ' rad/s' : ''].filter(x => x).join(' ; ');
        info([['Fonction de transfert H(p)', chaine(F)], ['Cassures (rad/s)', lc],
          ['Gain en ω = ' + sig(w, 3) + ' rad/s', '|H| = ' + sig(L.gw, 3) + ', G = ' + moins(nb(dB(L.gw), 1)) + ' dB (asymptote : ' + moins(nb(L.ga, 1)) + ' dB)'],
          ['Phase en ω', 'φ = ' + moins(nb(L.pw, 1)) + '°' + (F.T ? ' (dont retard : ' + moins(nb(-DEG * w * F.T, 1)) + '°)' : pav !== pap ? ' (asymptote : saut de ' + moins(nb(pav, 0)) + '° à ' + moins(nb(pap, 0)) + '°)' : ' (asymptote : ' + moins(nb(L.pa, 0)) + '°)')],
          ['Coupure à 0 dB ; bande passante', cpe]]);
        dessiner.etat = { mode, gw: L.gw, pw: L.pw, wc: cp.wc, wb: cp.wb, cassures: L.cs.map(c => c.w) };
      } else {
        const pts = releve(rel);
        let eg = 0, ep = 0, egBF = 0;
        pts.forEach((q, i) => { const [g, ph] = bode(F, q.w), a = Math.abs(dB(g) - q.g), b = Math.abs(ph - q.ph); eg = Math.max(eg, a); ep = Math.max(ep, b); if(i < 2) egBF = Math.max(egBF, a, b / 5); });
        const ok = eg < 1 && ep < 5;
        // conseil : basses pulsations, pente finale, retard, cassures
        const m = pts.length, q1 = pts[m - 2], q2 = pts[m - 1], penteM = (q2.g - q1.g) / lg(q2.w / q1.w), penteF = (dB(bode(F, q2.w)[0]) - dB(bode(F, q1.w)[0])) / lg(q2.w / q1.w);
        const dP = pts.map(q => bode(F, q.w)[1] - q.ph), dG = pts.map(q => dB(bode(F, q.w)[0]) - q.g);
        const conseil = ok ? 'modèle validé : il reste dans la précision du relevé'
          : egBF > 1.5 ? 'basses pulsations d\'abord : la pente de départ donne la classe, la droite de départ (ou le palier) donne K'
          : Math.abs(penteM - penteF) > 8 ? 'pente finale : ' + moins(nb(penteM, 0)) + ' dB/décade mesurés, ' + moins(nb(penteF, 0)) + ' pour ton modèle ; ajoute ou retire un pôle, un zéro, un deuxième ordre'
          : Math.max(...dG.map(Math.abs)) < 1.5 && dP[m - 1] > 10 && dP[m - 1] > dP[Math.floor(m / 2)] + 5 ? 'le gain colle mais la phase mesurée chute plus vite, de plus en plus : un retard ?'
          : 'place les cassures : −3 dB et −45° à celle d\'un premier ordre ; pour une bosse, ω₀ où la phase vaut −90° et ξ par la hauteur';
        badge(ok ? 'Modèle validé : écarts dans la précision du relevé (±0,3 dB, ±2°)' : 'Règle les briques pour faire passer ton modèle par les points du relevé', ok ? '' : 'critique');
        info([['Relevé ' + rel.nom, pts.length + ' points, trois par décade, resserrés près des cassures'], ['Écart maximal en gain', nb(eg, 1) + ' dB (visé : moins de 1 dB)'], ['Écart maximal en phase', nb(ep, 1) + '° (visé : moins de 5°)'], ['Ton modèle', chaine(F)], ['Conseil', conseil]]);
        dessiner.etat = { mode, rel: $('rel').value, eg, ep, ok };
      }
    }

    if(mode === 'temps'){
      const hT = H - 30 - 30 - 30 - 40, g1 = { x: gx, y: 30, l: gl, h: hT * 0.5 }, g2 = { x: gx, y: 30 + hT * 0.5 + 30 + 40, l: gl, h: hT * 0.5 };
      geo = null;
      const R = dessinerTemps(T, F, w, g1, g2);
      // phase lue, à 360° près : on la raccorde à celle du Bode (§9 : suivre la phase de proche en proche)
      const k = Math.round((R.pw - R.phLu) / 360), phR = R.phLu + 360 * k;
      const transit = F.al > 1 ? 'la sortie dérive (classe 2) : seule l\'ondulation suit le Bode'
        : F.al === 1 ? 'valeur moyenne ' + moins(sig(R.moy, 3)) + ', fixée par le départ (classe 1)'
        : R.ts ? 'environ 5 × ' + sig(R.ts, 3) + ' s = ' + sig(5 * R.ts, 3) + ' s (mode le plus lent)' + (5 * R.ts > 30 * R.P ? ', plus long que la vue d\'ensemble' : '')
        : 'aucun (pas de pôle)';
      badge(F.al > 1 ? 'Classe 2 : la sortie dérive, mais son ondulation a l\'amplitude et la phase données par le Bode' : F.al === 1 ? 'Classe 1 : la sortie oscille autour d\'une valeur moyenne qui dépend du départ (§1)' : 'Après le régime transitoire : sinusoïde de même pulsation, amplitude × |H|, déphasage φ');
      info([['Entrée e(t) = sin(ωt)', 'ω = ' + sig(w, 3) + ' rad/s, période ' + sig(R.P, 3) + ' s'],
        ['Lu sur la courbe : amplitude de sortie', 'S_m = ' + sig(R.Sm, 3) + ' (rapport ' + sig(R.Sm, 3) + ', soit ' + moins(nb(dB(R.Sm), 1)) + ' dB)'],
        ['Lu sur la courbe : décalage', 'Δt = ' + sig(R.dt, 3) + ' s, φ = −360° × Δt/T = ' + moins(nb(R.phLu, 1)) + '°' + (k ? ' (soit ' + moins(nb(phR, 1)) + '° en suivant la phase)' : '')],
        ['Bode en ω', '|H| = ' + sig(R.gw, 3) + ', φ = ' + moins(nb(R.pw, 1)) + '°'],
        ['Régime transitoire', transit]]);
      dessiner.etat = { mode, Sm: R.Sm, phLu: phR, gw: R.gw, pw: R.pw, dt: R.dt };
    }
  }
  window.drawBode = dessiner;

  document.querySelectorAll('#bode-simu [data-bode-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.bodeMode;
    document.querySelectorAll('#bode-simu [data-bode-mode]').forEach(x => x.classList.toggle('active', x === b));
    dessiner();
  }));
  document.querySelectorAll('#bode-simu .sim-controls input, #bode-simu .sim-controls select').forEach(el => el.addEventListener(el.type === 'range' ? 'input' : 'change', ev => {
    const k = el.id.slice(5);
    if(k === 'ex') appliquer(el.value);
    else if(k !== 'rel' && k !== 'asy'){
      delete exact[k];
      if(ev.isTrusted && PARAM.includes(k)) $('ex').value = 'libre';
    }
    dessiner();
  }));
  // un clic sur les diagrammes choisit la pulsation lue
  canvas.addEventListener('click', ev => {
    if(!geo || mode === 'temps') return;
    const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    if(x < geo.x || x > geo.x + geo.l || y < geo.y0 || y > geo.y1) return;
    const l = geo.lmin + (geo.lmax - geo.lmin) * (x - geo.x) / geo.l, e = $('w');
    e.value = String(Math.max(+e.min, Math.min(+e.max, l))); delete exact.w;
    dessiner();
  });
  appliquer($('ex').value);
})();
