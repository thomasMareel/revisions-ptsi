/* ===== Liaisons, graphe et schéma cinématique (liaisons, préfixe lia) =====
   Simulateur « Liaisons, équivalences et mobilité » (drawLia), trois cas :
   - les onze liaisons normalisées en perspective : mouvements permis animés l'un après l'autre, torseurs
     cinématique et transmissible écrits en A ou transportés en un point Q (forme symbolique), domaine de
     validité de leur forme (§3, §4, §6) ;
   - liaisons en série ou en parallèle : rangs calculés sur les torseurs, liaison équivalente, mobilités
     internes, degré d'hyperstatisme (§9) ;
   - pompe à levier du cours : fermeture cinématique écrite en B dans la base 0, rang, mobilité,
     hyperstatisme et lignes « 0 = 0 » selon les liaisons choisies (§10, §11).
   Socle : chapitres/interactif/commun.js (moteur 3D). */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = s => String(s).replace(/-/g, '−');

  /* MOTEUR-DEBUT : calculs sur les torseurs (sans dessin) */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norme = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => mul(a, 1 / (norme(a) || 1));
  const AX = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

  // Les onze liaisons dans leur base locale (§3) : x porté par l'axe, la direction ou la ligne de contact,
  // z par la normale. Mouvements permis : R rotation, T translation, H rotation et translation liées.
  const LIA = {
    encastrement: { titre: 'Encastrement', mv: [], valide: 'en tout point', ex: 'pièces vissées, soudées, emmanchées serrées' },
    pivot: { titre: 'Pivot d\'axe (A, x)', mv: ['Rx'], valide: 'sur l\'axe (A, x)', ex: 'roue sur son axe, charnière' },
    glissiere: { titre: 'Glissière de direction x', mv: ['Tx'], valide: 'en tout point', ex: 'tiroir, chariot de machine-outil' },
    helicoidale: { titre: 'Hélicoïdale d\'axe (A, x)', mv: ['Hx'], valide: 'sur l\'axe (A, x)', ex: 'vis et écrou, vis à billes' },
    pivotGlissant: { titre: 'Pivot glissant d\'axe (A, x)', mv: ['Rx', 'Tx'], valide: 'sur l\'axe (A, x)', ex: 'tige de vérin dans son corps' },
    doigt: { titre: 'Sphérique à doigt de centre A', mv: ['Rx', 'Ry'], valide: 'au centre A seulement', ex: 'levier de vitesses, manette de jeu' },
    appuiPlan: { titre: 'Appui plan de normale z', mv: ['Rz', 'Tx', 'Ty'], valide: 'en tout point', ex: 'patin sur une table' },
    spherique: { titre: 'Sphérique de centre A', mv: ['Rx', 'Ry', 'Rz'], valide: 'au centre A seulement', ex: 'rotule de direction, boule d\'attelage' },
    sphereCylindre: { titre: 'Sphère-cylindre (A, x)', mv: ['Rx', 'Ry', 'Rz', 'Tx'], valide: 'au centre A seulement', ex: 'bague courte, roulement libre axialement' },
    cylindrePlan: { titre: 'Cylindre-plan (A, x), normale z', mv: ['Rx', 'Rz', 'Tx', 'Ty'], valide: 'dans le plan (A, x, z)', ex: 'rouleau sur un plan, galet cylindrique' },
    spherePlan: { titre: 'Sphère-plan de normale (A, z)', mv: ['Rx', 'Ry', 'Rz', 'Tx', 'Ty'], valide: 'sur la normale (A, z)', ex: 'bille sur un plan, palpeur' }
  };

  // base des mouvements permis, en A, base locale : torseurs [Ω ; V(A)] (k : pas réduit de l'hélicoïdale)
  function torseursLocaux(type, k){
    return LIA[type].mv.map(m => {
      const e = AX[m[1]];
      return m[0] === 'R' ? e.concat([0, 0, 0]) : m[0] === 'T' ? [0, 0, 0].concat(e) : e.concat(mul(e, k));
    });
  }
  // B = [X, Y, Z] : vecteurs de la base locale dans le repère de la scène
  const versBase = (B, a) => add(add(mul(B[0], a[0]), mul(B[1], a[1])), mul(B[2], a[2]));
  // liaison L = { type, P, B } → base de ses torseurs cinématiques, écrits en O (origine de la scène) :
  // V(O) = V(P) + OP ∧ Ω
  function cinematiques(L){
    return torseursLocaux(L.type, L.k || 0.05).map(tw => {
      const W = versBase(L.B, tw.slice(0, 3)), V = versBase(L.B, tw.slice(3));
      return W.concat(add(V, cross(L.P, W)));
    });
  }
  // pivot de Gauss : rang des lignes et base du noyau (vecteurs x de longueur n tels que ligne · x = 0)
  function echelonner(lignes, n){
    const A = lignes.map(l => l.slice()), piv = [];
    let r = 0;
    for(let c = 0; c < n && r < A.length; c++){
      let m = r;
      for(let i = r + 1; i < A.length; i++) if(Math.abs(A[i][c]) > Math.abs(A[m][c])) m = i;
      if(Math.abs(A[m][c]) < 1e-9) continue;
      const tmp = A[r]; A[r] = A[m]; A[m] = tmp;
      const p = A[r][c];
      for(let j = 0; j < n; j++) A[r][j] /= p;
      for(let i = 0; i < A.length; i++) if(i !== r && A[i][c] !== 0){ const f = A[i][c]; for(let j = 0; j < n; j++) A[i][j] -= f * A[r][j]; }
      piv.push(c); r++;
    }
    const noyau = [];
    for(let f = 0; f < n; f++){
      if(piv.includes(f)) continue;
      const x = new Array(n).fill(0); x[f] = 1;
      piv.forEach((c, i) => { x[c] = -A[i][f]; });
      noyau.push(x);
    }
    return { rang: r, noyau };
  }
  // torseurs transmissibles d'une liaison parfaite : ceux de puissance nulle dans tout mouvement permis,
  // R · V(O) + M(O) · Ω = 0 ; renvoyés sous la forme [R ; M(O)]
  const statiques = cin => echelonner(cin.map(tw => tw.slice(3).concat(tw.slice(0, 3))), 6).noyau;
  // associations : série (les torseurs cinématiques s'ajoutent) ou parallèle (les actions s'ajoutent)
  function association(liste, serie){
    const cin = liste.map(cinematiques), Ic = cin.reduce((s, c) => s + c.length, 0);
    if(serie){
      const r = echelonner([].concat(...cin), 6).rang;
      return { Ic, Is: 6 * liste.length - Ic, rang: r, nc: r, mi: Ic - r };
    }
    const sta = [].concat(...cin.map(statiques)), r = echelonner(sta, 6).rang;
    // mouvements communs (approche cinématique) : torseurs de puissance nulle avec toutes les actions
    const communs = echelonner(sta.map(w => w.slice(3).concat(w.slice(0, 3))), 6).noyau;
    return { Ic, Is: sta.length, rang: r, nc: 6 - r, h: sta.length - r, communs };
  }
  // fermeture cinématique d'une chaîne fermée (un cycle) : colonnes = torseurs des liaisons, transportés en Pt
  // (V(Pt) = V(O) + PtO ∧ Ω) ; renvoie rang, mobilité, hyperstatisme, lignes « 0 = 0 », mobilité utile
  function fermeture(liste, Pt, entree, sortie){
    const cols = [];
    liste.forEach((L, i) => cinematiques(L).forEach((tw, j) => {
      const W = tw.slice(0, 3);
      cols.push({ v: W.concat(sub(tw.slice(3), cross(Pt, W))), i, j });
    }));
    const Ic = cols.length, K = [0, 1, 2, 3, 4, 5].map(l => cols.map(c => c.v[l]));
    const { rang, noyau } = echelonner(K, Ic);
    const nuls = K.map((l, i) => l.every(x => Math.abs(x) < 1e-9) ? i : -1).filter(i => i >= 0);
    const ie = cols.findIndex(c => c.i === entree[0] && c.j === entree[1]), is = cols.findIndex(c => c.i === sortie[0] && c.j === sortie[1]);
    const mu = echelonner(noyau.map(x => [x[ie], x[is]]), 2).rang;
    return { Ic, rc: rang, m: Ic - rang, h: 6 - rang, nuls, mu };
  }
  /* MOTEUR-FIN */

  /* ---------- formes symboliques des torseurs (mode « Les onze liaisons ») ----------
     Composante = liste de termes { s : ±1, g : lettre géométrique (α, β, γ, k), f : inconnue (p, X…) } */
  function formes(type){
    const mv = LIA[type].mv, a = m => mv.includes(m), T = (f, g, s) => [{ s: s || 1, g: g || '', f }];
    return {
      cin: [a('Rx') || a('Hx') ? T('p') : [], a('Ry') ? T('q') : [], a('Rz') ? T('r') : [],
            a('Tx') ? T('u') : a('Hx') ? T('p', 'k') : [], a('Ty') ? T('v') : [], a('Tz') ? T('w') : []],
      sta: [a('Tx') ? [] : T('X'), a('Ty') ? [] : T('Y'), a('Tz') ? [] : T('Z'),
            a('Rx') ? [] : a('Hx') ? T('X', 'k', -1) : T('L'), a('Ry') ? [] : T('M'), a('Rz') ? [] : T('N')]
    };
  }
  // changement de point, QA = α x + β y + γ z : moment(Q) = moment(A) + QA ∧ résultante
  function transporter(F, geo){
    const pr = (L, g, s) => geo[g] ? L.map(q => ({ s: s * q.s, g: g + q.g, f: q.f })) : [];
    const [X, Y, Z] = F;
    return [X, Y, Z,
      F[3].concat(pr(Z, 'β', 1), pr(Y, 'γ', -1)),
      F[4].concat(pr(X, 'γ', 1), pr(Z, 'α', -1)),
      F[5].concat(pr(Y, 'α', 1), pr(X, 'β', -1))];
  }
  const ecrire = comp => comp.length ? comp.map((q, i) => (i ? (q.s < 0 ? ' − ' : ' + ') : (q.s < 0 ? '−' : '')) + q.g + q.f).join('') : '0';
  const GEO = { A: {}, axe: { 'α': 1 }, normale: { 'γ': 1 }, plan: { 'α': 1, 'γ': 1 }, quelconque: { 'α': 1, 'β': 1, 'γ': 1 } };
  const QA = { A: 'Q = A', axe: 'vecteur QA = α x', normale: 'vecteur QA = γ z', plan: 'vecteur QA = α x + γ z', quelconque: 'vecteur QA = α x + β y + γ z' };
  const QPOS = { axe: [-0.95, 0, 0], normale: [0, 0, 0.8], plan: [0.75, 0, 0.62], quelconque: [0.62, -0.8, 0.55] };
  const MVT = { Rx: 'rotation autour de x (Rx)', Ry: 'rotation autour de y (Ry)', Rz: 'rotation autour de z (Rz)', Tx: 'translation selon x (Tx)', Ty: 'translation selon y (Ty)', Tz: 'translation selon z (Tz)', Hx: 'rotation et translation liées (Rx, Tx)' };

  /* ---------- déplacements rigides p → R p + t ---------- */
  const ID = { R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [0, 0, 0] };
  const appl = (M, p) => add([dot(M.R[0], p), dot(M.R[1], p), dot(M.R[2], p)], M.t);
  function rotation(e, phi, c){
    e = unit(e);
    const C = Math.cos(phi), S = Math.sin(phi), K = 1 - C, x = e[0], y = e[1], z = e[2];
    const R = [[C + x * x * K, x * y * K - z * S, x * z * K + y * S], [y * x * K + z * S, C + y * y * K, y * z * K - x * S], [z * x * K - y * S, z * y * K + x * S, C + z * z * K]];
    return { R, t: sub(c, [dot(R[0], c), dot(R[1], c), dot(R[2], c)]) };
  }
  const translation = d => ({ R: ID.R, t: d });
  function compose(M2, M1){   // M2 ∘ M1
    const R = [0, 1, 2].map(i => [0, 1, 2].map(j => M2.R[i][0] * M1.R[0][j] + M2.R[i][1] * M1.R[1][j] + M2.R[i][2] * M1.R[2][j]));
    return { R, t: appl(M2, M1.t) };
  }
  const PAS_VIS = 0.5;   // pas de l'hélicoïdale dessinée (unités de la scène par tour)
  const CENTRE = { spherePlan: [0, 0, 0.3], cylindrePlan: [0, 0, 0.22] };
  // déplacement de la pièce 2 dans la base locale : s = amplitude de chaque mouvement permis (rotations d'abord)
  function mouvementLocal(type, s){
    let M = ID;
    LIA[type].mv.forEach((m, i) => {
      const x = s[i] || 0, e = AX[m[1]];
      if(!x) return;
      if(m[0] === 'T'){ M = compose(translation(mul(e, 0.42 * x)), M); return; }
      const phi = x * (type === 'helicoidale' ? 3 : /^(pivot|pivotGlissant)$/.test(type) ? 1.5 : 0.5);
      const c = type === 'cylindrePlan' && m === 'Rz' ? [0, 0, 0] : (CENTRE[type] || [0, 0, 0]);
      M = compose(rotation(e, phi, c), M);
      if(m[0] === 'H') M = compose(translation(mul(e, phi * PAS_VIS / TAU)), M);
    });
    return M;
  }
  // déplacement fini associé à un torseur cinématique [Ω ; V(O)] : vissage autour de son axe central
  function vissage(tw, x){
    const W = tw.slice(0, 3), V = tw.slice(3), w = norme(W);
    if(w > 1e-6){
      const e = mul(W, 1 / w), c = mul(cross(W, V), 1 / (w * w)), pas = dot(W, V) / (w * w), phi = 0.5 * x;
      return compose(translation(mul(e, pas * phi)), rotation(e, phi, c));
    }
    const n = norme(V);
    return n > 1e-9 ? translation(mul(V, 0.4 * x / n)) : ID;
  }

  /* ---------- géométrie des symboles ---------- */
  function cercle(c, n, r, N, a0, a1){
    n = unit(n);
    const u = unit(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0])), w = cross(n, u), pts = [];
    N = N || 36; a0 = a0 || 0; a1 = a1 === undefined ? TAU : a1;
    for(let i = 0; i <= N; i++){ const a = a0 + (a1 - a0) * i / N; pts.push(add(c, add(mul(u, r * Math.cos(a)), mul(w, r * Math.sin(a))))); }
    return pts;
  }
  const S = (L, a, b, c, l, x) => L.push(Object.assign({ k: 'seg', a, b, c, l: l || 2 }, x || {}));
  const Lg = (L, pts, c, l, x) => L.push(Object.assign({ k: 'ligne', pts, c, l: l || 1.6 }, x || {}));
  const Pl = (L, pts, c, a) => L.push({ k: 'poly', pts, c, a: a === undefined ? 0.12 : a });
  function cylindre(L, a, b, r, c, al){
    const n = sub(b, a), ca = cercle(a, n, r, 16), cb = cercle(b, n, r, 16);
    Lg(L, cercle(a, n, r, 32), c); Lg(L, cercle(b, n, r, 32), c);
    for(let i = 0; i < 16; i++) Pl(L, [ca[i], cb[i], cb[i + 1], ca[i + 1]], c, al === undefined ? 0.05 : al);
    [2, 6, 10, 14].forEach(i => S(L, ca[i], cb[i], c, 1.1));
  }
  function boite(L, a, b, c, al){
    const Q = (i, j, k) => [i ? b[0] : a[0], j ? b[1] : a[1], k ? b[2] : a[2]];
    for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ S(L, Q(0, i, j), Q(1, i, j), c, 1.5); S(L, Q(i, 0, j), Q(i, 1, j), c, 1.5); S(L, Q(i, j, 0), Q(i, j, 1), c, 1.5); }
    [[Q(0, 0, 0), Q(1, 0, 0), Q(1, 1, 0), Q(0, 1, 0)], [Q(0, 0, 1), Q(1, 0, 1), Q(1, 1, 1), Q(0, 1, 1)], [Q(0, 0, 0), Q(1, 0, 0), Q(1, 0, 1), Q(0, 0, 1)],
     [Q(0, 1, 0), Q(1, 1, 0), Q(1, 1, 1), Q(0, 1, 1)], [Q(0, 0, 0), Q(0, 1, 0), Q(0, 1, 1), Q(0, 0, 1)], [Q(1, 0, 0), Q(1, 1, 0), Q(1, 1, 1), Q(1, 0, 1)]]
      .forEach(f => Pl(L, f, c, al === undefined ? 0.07 : al));
  }
  function sphere(L, cz, r, c){
    L.push({ k: 'sph', p: [0, 0, cz], r, c });
    Lg(L, cercle([0, 0, cz], [0, 0, 1], r, 36), c, 1.1);
    Lg(L, cercle([0, 0, cz], [1, 0, 0], r, 36), c, 1.1);
  }
  function coupelle(L, r, c){   // demi-sphère ouverte vers z
    Lg(L, cercle([0, 0, 0], [0, 0, 1], r, 40), c, 1.6);
    const a = [], b = [];
    for(let i = 0; i <= 24; i++){ const u = Math.PI * i / 24; a.push([r * Math.cos(u), 0, -r * Math.sin(u)]); b.push([0, r * Math.cos(u), -r * Math.sin(u)]); }
    Lg(L, a, c, 1.3); Lg(L, b, c, 1.3);
  }
  function plan(L, c, d){ d = d || 1; const q = [[-d, -d, 0], [d, -d, 0], [d, d, 0], [-d, d, 0]]; Pl(L, q, c, 0.1); Lg(L, q.concat([q[0]]), c, 1.6); }
  function sol(L, a, b, c){   // trait de sol hachuré (dans le plan vertical de a et b)
    S(L, a, b, c, 2);
    const n = Math.max(3, Math.round(norme(sub(b, a)) / 0.14));
    for(let i = 0; i <= n; i++){ const p = add(a, mul(sub(b, a), i / n)); S(L, p, add(p, [-0.09, 0, -0.11]), c, 1.1); }
  }
  // symbole en perspective dans sa base locale, A à l'origine ; p1, p2 : parties des pièces 1 et 2
  // o.nu : symbole seul (sans pied ni repère de rotation) ; o.sansPlan : plan omis (dessiné à part)
  function symbole(type, c1, c2, o){
    o = o || {};
    const p1 = [], p2 = [], pied = !o.nu;
    const jambe = (z0, x0) => { x0 = x0 || 0; S(p1, [x0, 0, z0], [x0, 0, -0.95], c1, 2.2); sol(p1, [x0 - 0.32, 0, -0.95], [x0 + 0.32, 0, -0.95], c1); };
    const manivelle = (p, q) => { S(p2, p, q, c2, 2.6); p2.push({ k: 'pt', p: q, r: 4.5, c: c2 }); };
    switch(type){
      case 'encastrement':
        boite(p1, [-1, -0.25, -0.25], [0, 0.25, 0.25], c1); boite(p2, [0, -0.2, -0.2], [0.9, 0.2, 0.2], c2, 0.12);
        Pl(p1, [[0, 0, 0.25], [-0.32, 0, 0.25], [0, 0, -0.06]], c1, 0.85);
        if(pied) jambe(-0.25, -0.5);
        break;
      case 'pivot': case 'pivotGlissant': case 'helicoidale':
        cylindre(p1, [-0.42, 0, 0], [0.42, 0, 0], 0.3, c1);
        S(p2, [-1.2, 0, 0], [1.2, 0, 0], c2, 3.2);
        if(type === 'pivot') [-0.52, 0.52].forEach(x => Lg(p2, cercle([x, 0, 0], [1, 0, 0], 0.17, 24), c2, 2.4));
        if(type === 'helicoidale'){ const h = []; for(let i = 0; i <= 240; i++){ const x = -1.15 + 2.3 * i / 240, a = TAU * x / PAS_VIS; h.push([x, 0.14 * Math.cos(a), 0.14 * Math.sin(a)]); } Lg(p2, h, c2, 1.3); }
        if(pied){ jambe(-0.3); manivelle([1.2, 0, 0], [1.2, 0, 0.5]); }
        break;
      case 'glissiere':
        boite(p1, [-0.42, -0.28, -0.28], [0.42, 0.28, 0.28], c1); boite(p2, [-1.2, -0.12, -0.12], [1.2, 0.12, 0.12], c2, 0.14);
        if(pied) jambe(-0.28);
        break;
      case 'doigt': case 'spherique':
        coupelle(p1, 0.44, c1); sphere(p2, 0, 0.3, c2);
        if(type === 'doigt'){
          [-0.08, 0.08].forEach(x => S(p1, [x, 0.66, -0.42], [x, 0.66, 0.42], c1, 1.8));
          S(p1, [-0.08, 0.66, -0.42], [0.08, 0.66, -0.42], c1, 1.8); S(p1, [0, 0.66, -0.42], [0, 0.22, -0.38], c1, 1.6);
          S(p2, [0, 0.3, 0], [0, 0.74, 0], c2, 3);
        }
        if(pied){ jambe(-0.44); manivelle([0, 0, 0.3], [0, 0, 1.0]); }
        break;
      case 'sphereCylindre':
        cylindre(p1, [-1.0, 0, 0], [1.0, 0, 0], 0.31, c1); sphere(p2, 0, 0.3, c2);
        if(pied){ jambe(-0.31); manivelle([0, 0, 0.3], [0, 0, 0.95]); }
        break;
      case 'appuiPlan':
        if(!o.sansPlan) plan(p1, c1); boite(p2, [-0.42, -0.42, 0], [0.42, 0.42, 0.2], c2, 0.14);
        break;
      case 'cylindrePlan':
        if(!o.sansPlan) plan(p1, c1); cylindre(p2, [-0.62, 0, 0.22], [0.62, 0, 0.22], 0.22, c2, 0.1); S(p2, [-0.62, 0, 0.44], [0.62, 0, 0.44], c2, 2.4);
        break;
      case 'spherePlan':
        if(!o.sansPlan) plan(p1, c1); sphere(p2, 0.3, 0.3, c2);
        break;
    }
    return { p1, p2 };
  }
  // copie des primitives, points passés par f (et rayon des sphères multiplié par e)
  function placer(prims, f, out, e){
    prims.forEach(q => {
      const r = Object.assign({}, q);
      if(Array.isArray(q.a)) r.a = f(q.a);   // (pour un polygone, a est son opacité)
      if(Array.isArray(q.b)) r.b = f(q.b);
      if(q.pts) r.pts = q.pts.map(f);
      if(q.p) r.p = f(q.p);
      if(q.k === 'sph') r.r = q.r * (e || 1);
      out.push(r);
    });
  }
  const S3 = p => [p[0], p[2], -p[1]];   // scène « z vers le haut » → monde du moteur (y vers le haut)

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('lia-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif', SERIF = '"Source Serif 4", Georgia, serif';
    let mode = 'liaison', t = 0;
    const P = {}, v = I.vue3D({ az: -35, el: 20 });
    const VUES = { liaison: [-35, 20], equiv: [-30, 22], pompe: [-26, 12] };
    const CTRL = { liaison: ['type', 'mvt', 'pt', 'anim'], equiv: ['assoc', 'anim'], pompe: ['la', 'lb', 'lp', 'th', 'anim'] };
    const TOUS = ['type', 'mvt', 'pt', 'assoc', 'la', 'lb', 'lp', 'th', 'anim'];

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('th-val').textContent = moins(nb(P.th, 0)) + '°'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(s, cls){ const b = $('badge'); b.textContent = s; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function remplirMvt(){
      const sel = $('mvt'), mv = LIA[$('type').value].mv;
      sel.innerHTML = '';
      const opt = (val, lib) => { const o = document.createElement('option'); o.value = val; o.textContent = lib; sel.appendChild(o); };
      opt('tous', mv.length ? (mv.length > 1 ? 'tous, l\'un après l\'autre' : MVT[mv[0]]) : 'aucun mouvement permis');
      if(mv.length > 1) mv.forEach(m => opt(m, MVT[m]));
    }

    /* ---------- texte sur la toile ---------- */
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
    // morceaux : ['t', texte] ou ['g', grandeur « n_c »] ; renvoie l'abscisse de fin
    function ligne(ctx, morceaux, x, y, c, taille){
      taille = taille || 15;
      morceaux.forEach(m => {
        ctx.fillStyle = c; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        if(m[0] === 'g' && typeof __grandeur === 'function') x += __grandeur(ctx, m[1], x, y + 1, Math.max(17, taille + 2));
        else { ctx.font = taille + 'px ' + POL; ctx.fillText(m[1], x, y); x += ctx.measureText(m[1]).width; }
      });
      return x;
    }
    function paragraphe(ctx, s, x, y, lmax, c, taille, gras){
      taille = taille || 13;
      ctx.font = (gras ? '600 ' : '') + taille + 'px ' + POL;
      const lh = taille + 5; let l = '';
      s.split(' ').forEach(m => { const e = l ? l + ' ' + m : m; if(l && ctx.measureText(e).width > lmax){ txt(ctx, l, x, y, c, 'left', taille, gras); y += lh; l = m; } else l = e; });
      if(l){ txt(ctx, l, x, y, c, 'left', taille, gras); y += lh; }
      return y;
    }
    function accolade(ctx, x, y1, y2, ouvrante, c){
      const ym = (y1 + y2) / 2, d = 5, s = ouvrante ? 1 : -1;
      ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.beginPath();
      ctx.moveTo(x + s * d, y1); ctx.quadraticCurveTo(x, y1, x, y1 + d); ctx.lineTo(x, ym - d); ctx.quadraticCurveTo(x, ym, x - s * d, ym);
      ctx.quadraticCurveTo(x, ym, x, ym + d); ctx.lineTo(x, y2 - d); ctx.quadraticCurveTo(x, y2, x + s * d, y2); ctx.stroke();
    }
    // torseur 3 × 2 entre accolades ; rouge : composantes qui devraient être nulles ; renvoie la largeur
    function matrice(ctx, C, x, y, cols, pt, rouges, taille){
      taille = taille || 15;
      const rh = taille + 9, fI = 'italic 500 ' + taille + 'px ' + SERIF, fR = taille + 'px ' + SERIF;
      ctx.font = fI;
      const wc = cols.map(col => Math.max(12, ...col.map(s => ctx.measureText(s).width))), gap = 16, x0 = x + 13, h = 3 * rh, xf = x0 + wc[0] + gap + wc[1] + 7;
      accolade(ctx, x + 6, y, y + h, true, C.ink); accolade(ctx, xf, y, y + h, false, C.ink);
      cols.forEach((col, j) => col.forEach((s, i) => {
        const nul = s === '0';
        ctx.font = nul ? fR : fI; ctx.fillStyle = nul ? C.muted : (rouges && rouges[j * 3 + i] ? C.accent : C.ink);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(s, x0 + (j ? wc[0] + gap : 0) + wc[j] / 2, y + rh * (i + 0.5));
      }));
      ctx.font = 'italic 500 13px ' + SERIF; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(pt, xf + 5, y + h + 2);
      return xf + 5 + ctx.measureText(pt).width - x;
    }
    // sphères : contour vu de face (normale = direction de visée)
    function spheres(pr){
      const ca = Math.cos(v.az * RAD), sa = Math.sin(v.az * RAD), ce = Math.cos(v.el * RAD), se = Math.sin(v.el * RAD), d = [-ce * sa, se, ce * ca], out = [];
      pr.forEach(q => { if(q.k !== 'sph'){ out.push(q); return; } const pts = cercle(q.p, d, q.r, 40); out.push({ k: 'poly', pts, c: q.c, a: 0.16 }); out.push({ k: 'ligne', pts, c: q.c, l: 1.8 }); });
      return out;
    }
    // un mouvement après l'autre : indice du mouvement en cours et amplitude (une période de sinus par mouvement)
    function sequence(n){
      if(!P.anim || !n) return { cur: -1, x: 0 };
      const D = 2.6, k = Math.floor(t / D);
      return { cur: k % n, x: Math.sin(TAU * (t - k * D) / D) };
    }
    function aide(ctx, C, x, y){ txt(ctx, 'glisser pour tourner la vue', x, y, C.muted, 'right', 12); }

    /* ---------- mode 1 : les onze liaisons ---------- */
    function modeLiaison(T, compact){
      const { ctx, W, H, C } = T, type = P.type, L = LIA[type], mv = L.mv;
      const zone = compact ? [0, 28, W, H * 0.56 - 28] : [0, 0, W * 0.56, H];
      v.cx = zone[0] + zone[2] / 2; v.cy = zone[1] + zone[3] / 2 + 8; v.f = Math.min(zone[2] / 3.1, zone[3] / 2.75);
      let s = mv.map(() => 0), cur = -1;
      if(P.anim && mv.length){
        if(P.mvt === 'tous'){ const q = sequence(mv.length); cur = q.cur; s[cur] = q.x; }
        else { cur = mv.indexOf(P.mvt); if(cur >= 0) s[cur] = Math.sin(TAU * t / 2.6); }
      }
      const M = mouvementLocal(type, s), f0 = p => S3(add(p, [0, 0, -0.12])), f2 = p => f0(appl(M, p));
      const sym = symbole(type, 'ink', 'accent'), pr = [];
      placer(sym.p1, f0, pr); placer(sym.p2, f2, pr);
      // base locale en A et mouvements permis (vert ; en cours : plus épais)
      const LON = { x: 1.6, y: 1.15, z: 1.3 };
      ['x', 'y', 'z'].forEach(a => { const e = AX[a], b = mul(e, LON[a]); pr.push({ k: 'seg', a: f0([0, 0, 0]), b: f0(b), c: 'accent2', l: 1.3, fleche: true, tete: 8 }); pr.push({ k: 'txt', p: f0(mul(e, LON[a] + 0.12)), t: a, c: 'accent2', gras: true, ancre: 'middle', dy: 4 }); });
      mv.forEach((m, i) => {
        const a = m[1], e = AX[a], d = LON[a] * 0.8, actif = i === cur, l = actif ? 2.8 : 1.7;
        if(m[0] !== 'T'){ const arc = cercle(mul(e, d), e, 0.14, 24, 0, 1.55 * Math.PI).map(f0); pr.push({ k: 'ligne', pts: arc, c: 'green', l }); pr.push({ k: 'seg', a: arc[arc.length - 2], b: arc[arc.length - 1], c: 'green', l, fleche: true, tete: 8 }); }
        if(m[0] !== 'R'){ const o = a === 'z' ? [0.16, 0, 0] : [0, 0, 0.16], c0 = add(mul(e, d - 0.25), o), c1 = add(mul(e, d + 0.05), o), mi = add(mul(e, d - 0.1), o);
          pr.push({ k: 'seg', a: f0(mi), b: f0(c1), c: 'green', l, fleche: true, tete: 8 }); pr.push({ k: 'seg', a: f0(mi), b: f0(c0), c: 'green', l, fleche: true, tete: 8 }); }
      });
      pr.push({ k: 'pt', p: f0([0, 0, 0]), r: 4, c: 'ink' }); pr.push({ k: 'txt', p: f0([0, 0, 0]), t: 'A', c: 'ink', gras: true, dx: -16, dy: 16 });
      if(P.pt !== 'A'){ const q = QPOS[P.pt]; pr.push({ k: 'seg', a: f0([0, 0, 0]), b: f0(q), c: 'amber', l: 1.6, tiret: true }); pr.push({ k: 'pt', p: f0(q), r: 4.5, c: 'amber' }); pr.push({ k: 'txt', p: f0(q), t: 'Q', c: 'amber', gras: true, dx: 8, dy: -8 }); }
      I.scene3D(v, spheres(pr), T);

      // torseurs en Q (forme symbolique)
      const F = formes(type), geo = GEO[P.pt], Fc = transporter(F.cin, geo), Fs = transporter(F.sta, geo);
      const rc = Fc.map((c, i) => !F.cin[i].length && c.length > 0), rs = Fs.map((c, i) => !F.sta[i].length && c.length > 0);
      const nouv = Fc.filter((c, i) => rc[i]).concat(Fs.filter((c, i) => rs[i])).map(ecrire), ok = !nouv.length;
      const pt = P.pt === 'A' ? 'A' : 'Q', mc = [Fc.slice(0, 3).map(ecrire), Fc.slice(3).map(ecrire)], ms = [Fs.slice(0, 3).map(ecrire), Fs.slice(3).map(ecrire)];
      const ns = 6 - mv.length;
      if(!compact){
        const x0 = W * 0.58; let y = 30;
        txt(ctx, L.titre, x0, y, C.ink, 'left', 15, true); y += 26;
        ligne(ctx, [['g', 'n_c'], ['t', ' = ' + mv.length + '   '], ['g', 'n_s'], ['t', ' = ' + ns]], x0, y, C.ink, 14); y += 30;
        txt(ctx, 'Torseur cinématique {V(2/1)} en ' + pt, x0, y, C.ink, 'left', 13, true); y += 14;
        matrice(ctx, C, x0, y, mc, pt, rc); y += 98;
        txt(ctx, 'Torseur transmissible {T(1→2)} en ' + pt, x0, y, C.ink, 'left', 13, true); y += 14;
        matrice(ctx, C, x0, y, ms, pt, rs); y += 102;
        y = paragraphe(ctx, 'Base locale (x, y, z). Forme du tableau valable ' + L.valide + '.', x0, y, W - x0 - 12, C.muted, 13);
        if(!ok) paragraphe(ctx, 'En rouge : des composantes que la liaison interdit apparaissent en Q.', x0, y + 4, W - x0 - 12, C.accent, 13);
        aide(ctx, C, W * 0.56 - 10, H - 14);
      } else {
        txt(ctx, L.titre, 10, 16, C.ink, 'left', 14, true);
        const y0 = H * 0.56 + 10, lw = (W - 16) / 2;
        txt(ctx, 'Cinématique en ' + pt, 8, y0, C.ink, 'left', 13, true); txt(ctx, 'Transmissible en ' + pt, 8 + lw, y0, C.ink, 'left', 13, true);
        ctx.font = 'italic 500 14px ' + SERIF;
        const larg = cols => cols.reduce((s, col) => s + Math.max(12, ...col.map(x => ctx.measureText(x).width)), 0) + 52;
        const tl = Math.max(larg(mc), larg(ms)) > lw ? 12 : 14;
        matrice(ctx, C, 4, y0 + 14, mc, pt, rc, tl); matrice(ctx, C, 4 + lw, y0 + 14, ms, pt, rs, tl);
        if(H - (y0 + 14 + 3 * (tl + 9)) > 34) txt(ctx, 'base locale (x, y, z) ; forme valable ' + L.valide, 8, H - 14, C.muted, 'left', 12);
      }
      const nom = cur >= 0 ? mv[cur] : '';
      if(nom && P.mvt === 'tous') txt(ctx, 'en cours : ' + MVT[nom], 10, compact ? H * 0.56 - 12 : 20, C.green, 'left', 13);
      badge(ok ? (pt === 'A' ? 'Au point A, la forme du tableau est valable' : 'En Q, la forme du tableau reste valable (valable ' + L.valide + ')')
        : 'En Q, la forme du tableau n\'est plus valable : ' + nouv.slice(0, 3).join(' ; ') + (nouv.length > 3 ? '…' : '') + ' apparaissent', ok ? '' : 'critique');
      info([['n_c ; n_s', mv.length + ' ; ' + ns], ['Mouvements permis', mv.length ? mv.map(m => m === 'Hx' ? 'Rx et Tx liées' : m).join(', ') : 'aucun'],
        ['Forme simple valable', L.valide], ['Point d\'écriture', QA[P.pt]], ['Exemples', L.ex]]);
      dessiner.etat = { mode, type, ok, nc: mv.length, cin: mc, sta: ms };
    }

    /* ---------- mode 2 : liaisons équivalentes ---------- */
    const yv = (X, Z) => cross(Z, X);
    function L_(type, Pp, X, Z, e, parts, nom, o){ return Object.assign({ type, P: Pp, X, Z, Y: yv(X, Z), B: [X, yv(X, Z), Z], e, parts, nom }, o || {}); }
    const x_ = [1, 0, 0], y_ = [0, 1, 0], z_ = [0, 0, 1];
    const ASSOC = {
      roulements: { titre: 'Deux roulements sur un arbre', serie: false, coul: ['ink', 'accent'], centre: [0, 0, -0.25],
        L: [L_('spherique', [-0.9, 0, 0], x_, z_, 0.62, [0, 1], 'sphérique de centre A'), L_('sphereCylindre', [0.9, 0, 0], x_, z_, 0.62, [0, 1], 'sphère-cylindre (B, x)')],
        pts: [['A', [-0.9, 0, 0]], ['B', [0.9, 0, 0]]],
        traits: [{ s: 1, k: 'seg', a: [-1.7, 0, 0], b: [1.75, 0, 0], l: 3.4 }, { s: 1, k: 'seg', a: [1.75, 0, 0], b: [1.75, 0, 0.42], l: 2.6 }, { s: 0, k: 'seg', a: [-0.9, 0, -0.27], b: [-0.9, 0, -0.95], l: 2.2 }, { s: 0, k: 'seg', a: [0.9, 0, -0.19], b: [0.9, 0, -0.95], l: 2.2 }, { s: 0, k: 'sol', a: [-1.5, 0, -0.95], b: [1.5, 0, -0.95] }],
        eq: { nom: 'pivot d\'axe (AB)', pt: 'A', cin: [['p', '0', '0'], ['0', '0', '0']] } },
      paliers: { titre: 'Deux paliers longs coaxiaux', serie: false, coul: ['ink', 'accent'], centre: [0, 0, -0.25], cond: 'coaxialité des deux alésages et distance entre les épaulements',
        L: [L_('pivot', [-0.9, 0, 0], x_, z_, 0.62, [0, 1], 'pivot d\'axe (A, x)'), L_('pivot', [0.9, 0, 0], x_, z_, 0.62, [0, 1], 'pivot d\'axe (B, x)')],
        pts: [['A', [-0.9, 0, 0]], ['B', [0.9, 0, 0]]],
        traits: [{ s: 1, k: 'seg', a: [-1.7, 0, 0], b: [1.75, 0, 0], l: 3.4 }, { s: 1, k: 'seg', a: [1.75, 0, 0], b: [1.75, 0, 0.42], l: 2.6 }, { s: 0, k: 'seg', a: [-0.9, 0, -0.19], b: [-0.9, 0, -0.95], l: 2.2 }, { s: 0, k: 'seg', a: [0.9, 0, -0.19], b: [0.9, 0, -0.95], l: 2.2 }, { s: 0, k: 'sol', a: [-1.5, 0, -0.95], b: [1.5, 0, -0.95] }],
        eq: { nom: 'pivot d\'axe (AB)', pt: 'A', cin: [['p', '0', '0'], ['0', '0', '0']] } },
      deuxPoints: { titre: 'Une barre posée sur deux billes', serie: false, coul: ['ink', 'accent'],
        L: [L_('spherePlan', [-0.7, 0, 0], x_, z_, 0.62, [0, 1], 'sphère-plan de normale (A, z)', { sansPlan: true }), L_('spherePlan', [0.7, 0, 0], x_, z_, 0.62, [0, 1], 'sphère-plan de normale (B, z)', { sansPlan: true })],
        pts: [['A', [-0.7, 0, 0]], ['B', [0.7, 0, 0]]],
        traits: [{ s: 0, k: 'poly', pts: [[-1.5, -0.9, 0], [1.5, -0.9, 0], [1.5, 0.9, 0], [-1.5, 0.9, 0]], a: 0.1 }, { s: 0, k: 'ligne', pts: [[-1.5, -0.9, 0], [1.5, -0.9, 0], [1.5, 0.9, 0], [-1.5, 0.9, 0], [-1.5, -0.9, 0]], l: 1.6 },
          { s: 1, k: 'seg', a: [-1.25, 0, 0.19], b: [1.25, 0, 0.19], l: 3.6 }, { s: 1, k: 'seg', a: [1.25, 0, 0.19], b: [1.25, 0, 0.6], l: 2.6 }],
        eq: { nom: 'cylindre-plan de ligne (AB), de normale z', pt: 'A', cin: [['p', '0', 'r'], ['u', 'v', '0']] } },
      colonnes: { titre: 'Bague longue et fourchette (exercice 07, S3)', serie: false, coul: ['ink', 'accent'],
        L: [L_('pivotGlissant', [-0.7, 0, 0], z_, x_, 0.62, [1, 0], 'pivot glissant d\'axe (A, z)'), L_('spherePlan', [0.7, 0, 0], z_, y_, 0.62, [0, 1], 'sphère-plan de normale (B, y)')],
        pts: [['A', [-0.7, 0, 0]], ['B', [0.7, 0, 0]]],
        traits: [{ s: 0, k: 'seg', a: [-0.7, 0, -1.0], b: [-0.7, 0, 1.15], l: 3 }, { s: 0, k: 'seg', a: [0.7, 0, -1.0], b: [0.7, 0, 1.15], l: 3 }, { s: 0, k: 'sol', a: [-1.3, 0, -1.0], b: [1.3, 0, -1.0] },
          { s: 1, k: 'poly', pts: [[-0.51, -0.5, 0], [0.45, -0.5, 0], [0.45, 0.5, 0], [-0.51, 0.5, 0]], a: 0.16 }, { s: 1, k: 'ligne', pts: [[-0.51, -0.5, 0], [0.45, -0.5, 0], [0.45, 0.5, 0], [-0.51, 0.5, 0], [-0.51, -0.5, 0]], l: 1.8 },
          { s: 1, k: 'seg', a: [0.45, 0.19, 0], b: [0.7, 0.19, 0], l: 2.6 }],
        eq: { nom: 'glissière de direction z', pt: 'A', cin: [['0', '0', '0'], ['0', '0', 'w']] } },
      deuxBagues: { titre: 'Deux bagues longues (exercice 07, S1)', serie: false, coul: ['ink', 'accent'], cond: 'parallélisme des colonnes et entraxe des bagues',
        L: [L_('pivotGlissant', [-0.7, 0, 0], z_, x_, 0.62, [1, 0], 'pivot glissant d\'axe (A, z)'), L_('pivotGlissant', [0.7, 0, 0], z_, x_, 0.62, [1, 0], 'pivot glissant d\'axe (B, z)')],
        pts: [['A', [-0.7, 0, 0]], ['B', [0.7, 0, 0]]],
        traits: [{ s: 0, k: 'seg', a: [-0.7, 0, -1.0], b: [-0.7, 0, 1.15], l: 3 }, { s: 0, k: 'seg', a: [0.7, 0, -1.0], b: [0.7, 0, 1.15], l: 3 }, { s: 0, k: 'sol', a: [-1.3, 0, -1.0], b: [1.3, 0, -1.0] },
          { s: 1, k: 'poly', pts: [[-0.51, -0.5, 0], [0.51, -0.5, 0], [0.51, 0.5, 0], [-0.51, 0.5, 0]], a: 0.16 }, { s: 1, k: 'ligne', pts: [[-0.51, -0.5, 0], [0.51, -0.5, 0], [0.51, 0.5, 0], [-0.51, 0.5, 0], [-0.51, -0.5, 0]], l: 1.8 }],
        eq: { nom: 'glissière de direction z', pt: 'A', cin: [['0', '0', '0'], ['0', '0', 'w']] } },
      patin: { titre: 'Patin à rotule', serie: true, coul: ['ink', 'green', 'accent'], centre: [0, 0, 0.5], mi: 'rotation propre du patin autour de (C, z)',
        L: [L_('appuiPlan', [0, 0, 0], x_, z_, 0.8, [0, 1], 'appui plan de normale z (bâti 0, patin 1)'), L_('spherique', [0, 0, 0.42], x_, z_, 0.7, [1, 2], 'sphérique de centre C (patin 1, pièce 2)')],
        pts: [['C', [0, 0, 0.42], -44, 6]],
        traits: [{ s: 2, k: 'seg', a: [0, 0, 0.63], b: [0, 0, 1.25], l: 3 }, { s: 2, k: 'seg', a: [-0.45, 0, 1.25], b: [0.45, 0, 1.25], l: 3 }, { s: 1, k: 'seg', a: [0, 0, 0.16], b: [0, 0, 0.11], l: 2 }],
        eq: { nom: 'sphère-plan de normale (C, z)', pt: 'C', cin: [['p', 'q', 'r'], ['u', 'v', '0']] } },
      tourelle: { titre: 'Tourelle : deux pivots concourants', serie: true, coul: ['ink', 'green', 'accent'], centre: [0.2, 0, -0.45],
        L: [L_('pivot', [0, 0, -0.55], z_, x_, 0.5, [0, 1], 'pivot d\'axe (O, z) (mât 0, support 1)'), L_('pivot', [0.55, 0, 0], x_, z_, 0.5, [1, 2], 'pivot d\'axe (O, x₁) (support 1, caméra 2)')],
        pts: [['O', [0, 0, 0]]],
        traits: [{ s: 0, k: 'seg', a: [-0.15, 0, -0.55], b: [-0.7, 0, -0.55], l: 2.6 }, { s: 0, k: 'seg', a: [-0.7, 0, -0.55], b: [-0.7, 0, -1.4], l: 2.6 }, { s: 0, k: 'sol', a: [-1.1, 0, -1.4], b: [-0.3, 0, -1.4] },
          { s: 1, k: 'ligne', pts: [[0, 0, 0.05], [0, 0, 0.38], [0.55, 0, 0.38], [0.55, 0, 0.15]], l: 2.8 },
          { s: 2, k: 'boite', a: [0.98, -0.45, -0.16], b: [1.3, 0.35, 0.16] }, { s: 2, k: 'seg', a: [1.14, -0.45, 0], b: [1.14, -0.68, 0], l: 3 }],
        eq: { nom: 'sphérique à doigt de centre O, rotation autour de y₁ interdite', pt: 'O', cin: [['p', '0', 'r'], ['0', '0', '0']] } }
    };
    // placement d'une liaison : local → scène
    const placement = L => p => add(L.P, mul(versBase(L.B, p), L.e));
    function conj(L, Mloc){   // déplacement local de la liaison, exprimé dans la scène
      const B = L.B, R = [0, 1, 2].map(i => [0, 1, 2].map(j => B[0][i] * (Mloc.R[0][0] * B[0][j] + Mloc.R[0][1] * B[1][j] + Mloc.R[0][2] * B[2][j]) + B[1][i] * (Mloc.R[1][0] * B[0][j] + Mloc.R[1][1] * B[1][j] + Mloc.R[1][2] * B[2][j]) + B[2][i] * (Mloc.R[2][0] * B[0][j] + Mloc.R[2][1] * B[1][j] + Mloc.R[2][2] * B[2][j])));
      const Mr = { R, t: [0, 0, 0] };
      return { R, t: add(sub(L.P, appl(Mr, L.P)), mul(versBase(B, Mloc.t), L.e)) };
    }
    const calculs = {};
    function modeEquiv(T, compact){
      const { ctx, W, H, C } = T, A = ASSOC[P.assoc];
      const res = calculs[P.assoc] || (calculs[P.assoc] = association(A.L, A.serie));
      const zone = compact ? [0, 28, W, H * 0.6 - 28] : [0, 0, W * 0.56, H];
      v.cx = zone[0] + zone[2] / 2; v.cy = zone[1] + zone[3] / 2 + 6; v.f = Math.min(zone[2] / 3.5, zone[3] / 2.8);
      // déplacements des pièces : parallèle, mouvements communs l'un après l'autre ; série, chaque paramètre l'un après l'autre
      const Ms = A.coul.map(() => ID);
      let enCours = '';
      if(!A.serie){
        const q = sequence(res.communs.length);
        if(q.cur >= 0){ Ms[1] = vissage(res.communs[q.cur], q.x); enCours = 'mouvement commun ' + (q.cur + 1) + ' sur ' + res.communs.length; }
      } else {
        const n1 = LIA[A.L[0].type].mv.length, n2 = LIA[A.L[1].type].mv.length, q = sequence(n1 + n2);
        const s1 = new Array(n1).fill(0), s2 = new Array(n2).fill(0);
        if(q.cur >= 0){ if(q.cur < n1) s1[q.cur] = q.x; else s2[q.cur - n1] = q.x; enCours = 'L' + (q.cur < n1 ? 1 : 2) + ' : ' + MVT[q.cur < n1 ? LIA[A.L[0].type].mv[q.cur] : LIA[A.L[1].type].mv[q.cur - n1]]; }
        Ms[1] = conj(A.L[0], mouvementLocal(A.L[0].type, s1));
        Ms[2] = compose(Ms[1], conj(A.L[1], mouvementLocal(A.L[1].type, s2)));
      }
      const centre = A.centre || [0, 0, 0.05], W3 = (s, p) => S3(sub(appl(Ms[s], p), centre)), pr = [];
      A.L.forEach(L => {
        const sym = symbole(L.type, A.coul[L.parts[0]], A.coul[L.parts[1]], { nu: true, sansPlan: L.sansPlan }), pl = placement(L);
        placer(sym.p1, p => W3(L.parts[0], pl(p)), pr, L.e); placer(sym.p2, p => W3(L.parts[1], pl(p)), pr, L.e);
      });
      A.traits.forEach(q => {
        const c = A.coul[q.s], f = p => W3(q.s, p);
        if(q.k === 'sol'){ const tmp = []; sol(tmp, q.a, q.b, c); placer(tmp, f, pr); }
        else if(q.k === 'boite'){ const tmp = []; boite(tmp, q.a, q.b, c, 0.14); placer(tmp, f, pr); }
        else placer([Object.assign({ c }, q)], f, pr);
      });
      A.pts.forEach(([n, p, dx, dy]) => { pr.push({ k: 'pt', p: W3(0, p), r: 4, c: 'ink' }); pr.push({ k: 'txt', p: W3(0, p), t: n, c: 'ink', gras: true, dx: dx || -16, dy: dy || 18 }); });
      I.scene3D(v, spheres(pr), T);
      if(enCours) txt(ctx, enCours, 10, compact ? H * 0.6 - 12 : 20, C.green, 'left', 13);

      const nL = A.L.map(L => LIA[L.type].mv.length), hyper = !A.serie && res.h > 0;
      if(!compact){
        const x0 = W * 0.58, lm = W - x0 - 12; let y = 30;
        y = paragraphe(ctx, A.titre, x0, y, lm, C.ink, 15, true) + 4;
        A.L.forEach((L, i) => { y = paragraphe(ctx, 'L' + (i + 1) + ' : ' + L.nom, x0, y, lm, C.ink, 13); ligne(ctx, [['g', 'n_c'], ['t', ' = ' + nL[i] + '   '], ['g', 'n_s'], ['t', ' = ' + (6 - nL[i])]], x0 + 12, y, C.muted, 13); y += 24; });
        y += 4;
        if(!A.serie){
          y = paragraphe(ctx, 'En parallèle. Approche statique : les torseurs transmissibles s\'ajoutent.', x0, y, lm, C.ink, 13, true);
          ligne(ctx, [['g', 'I_s'], ['t', ' = ' + res.Is + ' ;  rang '], ['g', 'r_s'], ['t', ' = ' + res.rang]], x0, y + 2, C.ink, 14); y += 26;
          ligne(ctx, [['g', 'h'], ['t', ' = '], ['g', 'I_s'], ['t', ' − '], ['g', 'r_s'], ['t', ' = ' + res.h + ' ;  '], ['g', 'n_c'], ['t', ' = 6 − '], ['g', 'r_s'], ['t', ' = ' + res.nc]], x0, y + 2, C.ink, 14); y += 28;
          y = paragraphe(ctx, 'Approche cinématique : mouvements permis par toutes à la fois : ' + res.communs.length + '.', x0, y, lm, C.ink, 13);
        } else {
          y = paragraphe(ctx, 'En série. Approche cinématique : les torseurs cinématiques s\'ajoutent.', x0, y, lm, C.ink, 13, true);
          ligne(ctx, [['g', 'I_c'], ['t', ' = ' + res.Ic + ' ;  rang ' + res.rang]], x0, y + 2, C.ink, 14); y += 26;
          ligne(ctx, [['g', 'm_i'], ['t', ' = '], ['g', 'I_c'], ['t', ' − rang = ' + res.mi]], x0, y + 2, C.ink, 14); y += 28;
          y = paragraphe(ctx, 'Approche statique : torseur transmis par les deux : ' + (6 - res.rang) + ' inconnue' + (6 - res.rang > 1 ? 's' : '') + '.', x0, y, lm, C.ink, 13);
        }
        y = paragraphe(ctx, 'Liaison équivalente : ' + A.eq.nom, x0, y + 6, lm, C.accent, 13, true) + 2;
        if(H - y > 90) matrice(ctx, C, x0, y, A.eq.cin, A.eq.pt, null, 15);
        aide(ctx, C, W * 0.56 - 10, H - 14);
      } else {
        txt(ctx, A.titre, 10, 16, C.ink, 'left', 14, true);
        let y = H * 0.6 + 14;
        if(!A.serie) ligne(ctx, [['t', 'Parallèle : '], ['g', 'I_s'], ['t', ' = ' + res.Is + ', '], ['g', 'r_s'], ['t', ' = ' + res.rang + ', '], ['g', 'h'], ['t', ' = ' + res.h]], 10, y, C.ink, 14);
        else ligne(ctx, [['t', 'Série : '], ['g', 'I_c'], ['t', ' = ' + res.Ic + ', rang ' + res.rang + ', '], ['g', 'm_i'], ['t', ' = ' + res.mi]], 10, y, C.ink, 14);
        y += 28;
        paragraphe(ctx, '→ ' + A.eq.nom, 10, y, W - 20, C.accent, 14, true);
      }
      badge('Liaison équivalente : ' + A.eq.nom + (A.serie ? (res.mi ? ' ; mobilité interne : ' + A.mi : ' ; aucune mobilité interne') : (hyper ? ' ; hyperstatique, h = ' + res.h + ' : ' + A.cond : ' ; isostatique (h = 0)')),
        hyper ? 'critique' : (A.serie && res.mi ? 'pseudo' : ''));
      info(A.serie
        ? [['Association', 'série : ' + A.L.length + ' liaisons, de 0 à 2'], ['Inconnues cinématiques I_c', String(res.Ic)], ['Rang de la somme', String(res.rang)], ['Mobilités internes m_i', String(res.mi)], ['Liaison équivalente', A.eq.nom]]
        : [['Association', 'parallèle : ' + A.L.length + ' liaisons entre 0 et 1'], ['Inconnues statiques I_s', String(res.Is)], ['Rang r_s', String(res.rang)], ['Hyperstatisme h = I_s − r_s', String(res.h)], ['Liaison équivalente', A.eq.nom]]);
      dessiner.etat = { mode, assoc: P.assoc, res: Object.assign({}, res, { communs: undefined }) };
    }

    /* ---------- mode 3 : la pompe à levier ---------- */
    const POMPE = { a: 1.2, l: 1.0, c: 1.4 };   // OA = 120 mm, AB = 100 mm, OB = 140 mm x₀ + λ y₀ (1 unité = 100 mm)
    const LIGNES = ['Rx', 'Ry', 'Rz', 'Tx', 'Ty', 'Tz'];
    function liaisonPompe(type, Pp, axe, e, parts){
      // pivot, pivot glissant (axe local x = axe) ; sphérique ; glissière (direction axe)
      const X = axe, Z = Math.abs(axe[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0], Y = cross(Z, X);
      return { type, P: Pp, X, Y, Z, B: [X, Y, Z], e, parts };
    }
    function modePompe(T, compact){
      const { ctx, W, H, C } = T, { a, l, c } = POMPE;
      const th = (P.anim ? 20 * Math.sin(0.9 * t) : P.th) * RAD;
      if(P.anim){ const e = $('th'); if(e) e.value = Math.round(th / RAD); $('th-val').textContent = moins(nb(th / RAD, 0)) + '°'; }
      const Ax = [a * Math.cos(th), a * Math.sin(th), 0], lam = a * Math.sin(th) - Math.sqrt(l * l - Math.pow(c - a * Math.cos(th), 2)), Bp = [c, lam, 0];
      const z0 = [0, 0, 1], y0 = [0, 1, 0];
      // sphérique : base locale x = x₀, z = y₀ (coupelle ouverte vers le haut)
      const LL = [liaisonPompe('pivot', [0, 0, 0], z0, 0.45, [1, 0]),
        liaisonPompe(P.la, Ax, P.la === 'spherique' ? [1, 0, 0] : z0, 0.45, [1, 2]),
        liaisonPompe(P.lb, Bp, P.lb === 'spherique' ? [1, 0, 0] : z0, 0.45, [3, 2]),
        liaisonPompe(P.lp, Bp, y0, 0.45, [0, 3])];
      const sortie = [3, P.lp === 'glissiere' ? 0 : 1], r = fermeture(LL, Bp, [0, 0], sortie);
      const mi = r.m - r.mu;

      // scène (base 0 : x₀ à droite, y₀ vers le haut, z₀ vers l'observateur)
      const zone = compact ? [0, 0, W, H * 0.62] : [0, 0, W * 0.56, H];
      v.cx = zone[0] + zone[2] / 2; v.cy = zone[1] + zone[3] / 2; v.f = Math.min(zone[2] / 4.3, zone[3] / 3.55);
      const centre = [0.55, -1.0, 0], f = p => sub(p, centre), pr = [], COUL = ['ink', 'accent', 'green', 'accent2'];
      // symboles des liaisons O, A, B (la liaison du piston est le corps de pompe lui-même)
      LL.slice(0, 3).forEach(L => { const sym = symbole(L.type, COUL[L.parts[0]], COUL[L.parts[1]], { nu: true }), pl = placement(L); placer(sym.p1, p => f(pl(p)), pr, L.e); placer(sym.p2, p => f(pl(p)), pr, L.e); });
      const seg = (p, q, k, lw) => pr.push({ k: 'seg', a: f(p), b: f(q), c: COUL[k], l: lw || 3 });
      const yh = lam - 0.85, ys = -2.5;
      seg([0, ys, -0.54], [0, 0, -0.54], 0, 2.6);                                   // potence (bâti)
      const tmp = []; sol(tmp, [-0.7, ys, 0], [2.15, ys, 0], 'ink'); placer(tmp, f, pr);
      const H1 = [-1.5 * Math.cos(th), -1.5 * Math.sin(th), 0];
      seg(H1, Ax, 1, 3.6); pr.push({ k: 'pt', p: f(H1), r: 5, c: 'accent' });   // levier
      seg(Ax, Bp, 2, 3.2);                                                          // biellette
      seg(Bp, [c, yh, 0], 3, 3);                                                    // tige du piston
      const corps = [], tete = [];
      if(P.lp === 'glissiere'){ boite(corps, [c - 0.37, -2.4, -0.37], [c + 0.37, -1.25, 0.37], 'ink', 0.05); boite(tete, [c - 0.33, yh - 0.09, -0.33], [c + 0.33, yh + 0.09, 0.33], 'accent2', 0.2); }
      else { cylindre(corps, [c, -2.4, 0], [c, -1.25, 0], 0.37, 'ink', 0.04); cylindre(tete, [c, yh - 0.09, 0], [c, yh + 0.09, 0], 0.33, 'accent2', 0.2); }
      placer(corps, f, pr); placer(tete, f, pr); seg([c, -2.4, 0], [c, ys, 0], 0, 2.6);
      [['O', [0, 0, 0], -16, 18], ['A', Ax, 10, -10], ['B', Bp, 12, 6]].forEach(([n, p, dx, dy]) => { pr.push({ k: 'pt', p: f(p), r: 4, c: 'ink' }); pr.push({ k: 'txt', p: f(p), t: n, c: 'ink', gras: true, dx, dy }); });
      [['0', [-0.05, -1.7, -0.54], 0], ['1', mul(H1, 0.55), 1], ['2', mul(add(Ax, Bp), 0.5), 2], ['3', [c, yh - 0.35, 0], 3]].forEach(([n, p, k]) => pr.push({ k: 'txt', p: f(p), t: n, c: COUL[k], gras: true, dx: k === 3 ? 26 : 10, dy: k === 1 ? -10 : 4, taille: 14 }));
      // repère de la base 0
      const o0 = [-1.3, -2.1, 0];
      [[[1, 0, 0], 'x₀'], [[0, 1, 0], 'y₀'], [[0, 0, 1], 'z₀']].forEach(([e, n]) => { pr.push({ k: 'seg', a: f(o0), b: f(add(o0, mul(e, 0.45))), c: 'accent2', l: 1.3, fleche: true, tete: 7 }); pr.push({ k: 'txt', p: f(add(o0, mul(e, 0.58))), t: n, c: 'accent2', gras: true, ancre: 'middle', dy: 4 }); });
      I.scene3D(v, spheres(pr), T);

      const nuls = r.nuls.map(i => LIGNES[i]), autres = r.h - nuls.length;
      if(!compact){
        const x0 = W * 0.58, lm = W - x0 - 12; let y = 30;
        txt(ctx, 'Fermeture cinématique en B, base 0', x0, y, C.ink, 'left', 15, true); y += 26;
        LIGNES.forEach((n, i) => {
          const nul = r.nuls.includes(i);
          txt(ctx, n, x0, y, nul ? C.amber : C.ink, 'left', 14, true);
          txt(ctx, nul ? '0 = 0 : condition ' + (i < 3 ? 'angulaire' : 'de position') : 'équation', x0 + 34, y, nul ? C.amber : C.muted, 'left', 13);
          y += 22;
        });
        y += 8;
        ligne(ctx, [['g', 'I_c'], ['t', ' = ' + r.Ic + ' ;  rang '], ['g', 'r_c'], ['t', ' = ' + r.rc]], x0, y, C.ink, 14); y += 28;
        ligne(ctx, [['g', 'm'], ['t', ' = '], ['g', 'I_c'], ['t', ' − '], ['g', 'r_c'], ['t', ' = ' + r.m + '  ('], ['g', 'm_u'], ['t', ' = ' + r.mu + ', '], ['g', 'm_i'], ['t', ' = ' + mi + ')']], x0, y, C.ink, 14); y += 28;
        ligne(ctx, [['g', 'h'], ['t', ' = 6 − '], ['g', 'r_c'], ['t', ' = ' + r.h]], x0, y, r.h ? C.amber : C.ink, 14); y += 28;
        if(autres > 0) y = paragraphe(ctx, 'Autres conditions : ' + autres + ', mêlant plusieurs lignes.', x0, y, lm, C.amber, 13);
        y = paragraphe(ctx, 'Classes : 0 bâti, 1 levier, 2 biellette, 3 piston.', x0, y + 4, lm, C.muted, 13);
        aide(ctx, C, W * 0.56 - 10, H - 14);
      } else {
        let y = H * 0.62 + 16;
        ligne(ctx, [['g', 'I_c'], ['t', ' = ' + r.Ic + ', '], ['g', 'r_c'], ['t', ' = ' + r.rc + ' : '], ['g', 'm'], ['t', ' = ' + r.m + ', '], ['g', 'h'], ['t', ' = ' + r.h]], 10, y, C.ink, 14); y += 28;
        paragraphe(ctx, nuls.length ? 'Lignes « 0 = 0 » : ' + nuls.join(', ') : 'Aucune ligne « 0 = 0 »', 10, y, W - 20, nuls.length ? C.amber : C.muted, 13, true);
      }
      const nomL = { pivot: 'pivot', spherique: 'sphérique', pivotGlissant: 'pivot glissant', glissiere: 'glissière' };
      if(r.mu > 1) badge('Mobilité parasite : la sortie bouge levier bloqué', 'critique');
      else if(r.h > 0) badge('Modèle hyperstatique, h = ' + r.h + (nuls.length ? ' : lignes « 0 = 0 » en ' + nuls.join(' et ') : '') + (autres > 0 ? ' et ' + autres + ' autre(s) condition(s)' : ''), 'critique');
      else badge('Modèle isostatique (h = 0) : aucune condition géométrique' + (mi ? ' ; ' + mi + ' mobilité' + (mi > 1 ? 's' : '') + ' interne' + (mi > 1 ? 's' : '') : ''), '');
      info([['Liaisons O, A, B, piston', 'pivot, ' + nomL[P.la] + ', ' + nomL[P.lb] + ', ' + nomL[P.lp]], ['Inconnues I_c ; rang r_c', r.Ic + ' ; ' + r.rc], ['Mobilité m (utile ; interne)', r.m + ' (' + r.mu + ' ; ' + mi + ')'], ['Hyperstatisme h = 6 − r_c', String(r.h) + (nuls.length ? ' (' + nuls.join(', ') + ')' : '')], ['Position du piston λ', moins(nb(100 * lam, 1)) + ' mm']]);
      dessiner.etat = { mode, Ic: r.Ic, rc: r.rc, m: r.m, h: r.h, mu: r.mu, nuls };
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      canvas.style.touchAction = 'pan-y';
      const compact = T.W < 560;
      if(mode === 'liaison') modeLiaison(T, compact);
      else if(mode === 'equiv') modeEquiv(T, compact);
      else modePompe(T, compact);
    }
    window.drawLia = dessiner;
    v.attacher(canvas, () => dessiner(), { horizontalSeul: true });
    document.querySelectorAll('#lia-simu [data-lia-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.liaMode; t = 0;
      v.az = v.az0 = VUES[mode][0]; v.el = v.el0 = VUES[mode][1];
      document.querySelectorAll('#lia-simu [data-lia-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner(); if(P.anim) I.relancer();
    }));
    $('type').addEventListener('change', () => { remplirMvt(); t = 0; });
    $('assoc').addEventListener('change', () => { t = 0; });
    $('th').addEventListener('input', () => { $('anim').checked = false; });
    document.querySelectorAll('#lia-simu .sim-controls input, #lia-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    remplirMvt();
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
