/* ===== Polynômes (polynomes, préfixe pol) =====
   dépend : trace-maths
   Schémas interactifs du cours : §3, la division euclidienne posée en potence, étape par étape, sur
   quatre exemples (dont un diviseur non unitaire, une division exacte et un quotient auquel il manque
   une puissance) ; §6, l'allure de P = (X + 1)ᵏ(X − 1)ᵐ près de ses racines selon leur multiplicité,
   avec la dérivée P′ et sa racine de Rolle (§8, §12). Pas de simulateur.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, exp = M.exp;

  /* ---------- écriture des polynômes (coefficients par degrés décroissants) ---------- */
  const MOINS = '−';
  const puiss = d => d === 0 ? '' : d === 1 ? 'X' : 'X' + exp(d);
  // un terme isolé (colonne de la potence) : « −3X³ », « +X », « 0X² » ; premier : sans « + »
  const terme = (c, d, premier) => {
    const a = Math.abs(c), mod = (a === 1 && d > 0) ? '' : nb(a, 0);
    const s = c < 0 ? MOINS : (premier || c === 0 ? '' : '+');
    return s + mod + puiss(d);
  };
  // un polynôme en ligne : « 2X² − X − 3 »
  const ecrire = coefs => {
    const n = coefs.length - 1, morceaux = [];
    coefs.forEach((c, i) => {
      if(c === 0) return;
      const d = n - i, a = Math.abs(c), mod = (a === 1 && d > 0) ? '' : nb(a, 0);
      if(!morceaux.length) morceaux.push((c < 0 ? MOINS : '') + mod + puiss(d));
      else morceaux.push((c < 0 ? MOINS + ' ' : '+ ') + mod + puiss(d));
    });
    return morceaux.length ? morceaux.join(' ') : '0';
  };
  const degre = coefs => { const i = coefs.findIndex(c => c !== 0); return i < 0 ? -Infinity : coefs.length - 1 - i; };

  /* ---------- §3 : division euclidienne en potence ---------- */
  const EXEMPLES = {
    cours:   { A: [2, -3, 0, 1, -5], B: [1, -1, 1] },            // exemple du cours
    nonunit: { A: [4, 0, -1, 5, 1], B: [2, -1, 1] },             // diviseur non unitaire
    exacte:  { A: [1, 2, 3, 2, 1], B: [1, 1, 1] },               // reste nul : B divise A
    trou:    { A: [1, 0, -2, 1, 0, 1], B: [1, 0, -1] }           // quotient X³ − X + 1 (pas de X²)
  };
  // étapes : pour chacune, le terme du quotient (coefficient, degré), la ligne retranchée et le reste
  function diviser(A, B){
    const dA = A.length - 1, dB = B.length - 1, etapes = [], Q = new Array(Math.max(dA - dB + 1, 1)).fill(0);
    let R = A.slice();                         // reste courant, aligné sur les degrés de A
    while(degre(R) >= dB){
      const dR = degre(R), c = R[dA - dR] / B[0], dq = dR - dB;
      Q[Q.length - 1 - dq] = c;
      const ligne = [];                         // opposé de c·X^dq·B : [coefficient, degré]
      B.forEach((b, j) => { if(b !== 0) ligne.push([-c * b, dR - j]); });
      const N = R.slice();
      ligne.forEach(([v, d]) => { N[dA - d] += v; });
      N[dA - dR] = 0;                           // le terme dominant est compensé
      etapes.push({ c, dq, dR, ligne, avant: R, reste: N });
      R = N;
    }
    return { Q, R, etapes, dA, dB };
  }
  I.figure('pol-division', {
    titre: 'Division euclidienne posée en potence : à chaque étape, un terme du quotient et un nouveau reste',
    vue: [560, 228], vueEtroite: [360, 392],
    reglages: [
      { id: 'ex', type: 'choix', lib: 'Exemple', options: [['cours', 'du cours'], ['nonunit', 'B non unitaire'], ['exacte', 'reste nul'], ['trou', 'Q incomplet']], val: 'cours' },
      { id: 'e', lib: 'Étape', min: 0, max: 3, pas: 1, val: 3, fmt: v => nb(v, 0) + ' sur 3' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, ex = EXEMPLES[P.ex] || EXEMPLES.cours;
      const D = diviser(ex.A, ex.B), nE = D.etapes.length, e = Math.min(P.e, nE);
      const cw = Nn ? 54 : 50, x0 = Nn ? 6 : 14, y0 = Nn ? 30 : 32, h = 27;
      const colX = d => x0 + (D.dA - d + 0.5) * cw;          // centre de la colonne du degré d
      const xBarre = x0 + (D.dA + 1) * cw + 4;
      // dividende : tous ses coefficients, zéros compris (grisés)
      ex.A.forEach((c, i) => {
        const d = D.dA - i;
        texte(f.svg, colX(d), y0, terme(c, d, i === 0), { 'text-anchor': 'middle', class: c === 0 ? 'lab-muted' : 'lab-b' });
      });
      // étapes affichées
      for(let s = 1; s <= e; s++){
        const E = D.etapes[s - 1], cour = s === e, yL = y0 + (2 * s - 1) * h, yR = y0 + 2 * s * h;
        E.ligne.forEach(([v, d], j) => texte(f.svg, colX(d), yL, terme(v, d, j === 0), { 'text-anchor': 'middle', class: cour ? 'lab-accent lab-b' : 'lab-muted' }));
        el('line', { x1: colX(E.dR) - cw / 2 + 4, y1: yL + 8, x2: colX(0) + cw / 2 - 4, y2: yL + 8, class: cour ? 'sk-accent' : 'sk-muted', 'stroke-width': 1.2 });
        const dN = degre(E.reste), fin = s === nE;
        if(dN === -Infinity) texte(f.svg, colX(0), yR, '0', { 'text-anchor': 'middle', class: fin ? 'lab-green lab-b' : '' });
        else {
          let premier = true;
          for(let d = dN; d >= 0; d--){
            const v = E.reste[D.dA - d];
            if(v === 0) continue;
            texte(f.svg, colX(d), yR, terme(v, d, premier), { 'text-anchor': 'middle', class: fin ? 'lab-green lab-b' : (cour ? 'lab-b' : '') });
            premier = false;
          }
        }
      }
      // potence : barre verticale, diviseur, trait, quotient
      const yBas = y0 + 2 * nE * h + 6;
      if(!Nn){
        el('line', { x1: xBarre, y1: y0 - 18, x2: xBarre, y2: yBas, class: 'sk-ink', 'stroke-width': 1.4 });
        texte(f.svg, xBarre + 12, y0, ecrire(ex.B), { class: 'lab-b' });
        el('line', { x1: xBarre, y1: y0 + 9, x2: 552, y2: y0 + 9, class: 'sk-ink', 'stroke-width': 1.4 });
      }
      const Qpart = D.Q.map((c, i) => (D.etapes.slice(0, e).some(E => E.dq === D.Q.length - 1 - i)) ? c : 0);
      const qTxt = e === 0 ? '…' : ecrire(Qpart);
      // textes : à droite (large) ou en dessous (étroit)
      const tx = Nn ? 14 : xBarre + 12, dy = 21;
      let ty;
      if(Nn){
        ty = yBas + 26;
        texte(f.svg, tx, ty, 'Diviseur B = ' + ecrire(ex.B), { class: 'lab-b' });
        texte(f.svg, tx, ty + dy, 'Quotient Q = ' + qTxt, { class: 'lab-b lab-chap' });
        ty += 2 * dy + 6;
      } else {
        texte(f.svg, tx, y0 + 30, qTxt, { class: 'lab-b lab-chap' });
        ty = y0 + 70;
      }
      const lignes = [];
      if(e === 0){
        lignes.push(['Étape 0 : A et B rangés', '']);
        lignes.push(['par degrés décroissants,', '']);
        lignes.push(['zéros compris (en gris).', 'lab-muted']);
        lignes.push(['deg Q = ' + D.dA + ' − ' + D.dB + ' = ' + (D.dA - D.dB), 'lab-b']);
      } else {
        const E = D.etapes[e - 1], dom = E.avant[D.dA - E.dR];
        lignes.push(['Étape ' + e + ' : ' + terme(dom, E.dR, true) + ' ÷ ' + terme(ex.B[0], D.dB, true) + ' = ' + terme(E.c, E.dq, true), 'lab-b']);
        const q = terme(E.c, E.dq, true);
        lignes.push(['on retranche ' + (E.c === 1 && E.dq === 0 ? 'B' : (E.c < 0 ? '(' + q + ')' : q) + '·B'), 'lab-accent']);
        lignes.push(['(en couleur, signes changés)', 'lab-muted']);
        const dN = degre(E.reste);
        if(e < nE) lignes.push(['reste de degré ' + dN + ' : on continue', '']);
        else if(dN === -Infinity) lignes.push(['reste nul : B divise A', 'lab-green lab-b']);
        else lignes.push(['deg R = ' + dN + ' < ' + D.dB + ' : c\'est fini', 'lab-green lab-b']);
      }
      if(e === nE){
        const Rf = D.R.slice(D.dA - D.dB + 1);
        lignes.push(['Q = ' + ecrire(D.Q), 'lab-chap']);
        lignes.push(['R = ' + ecrire(Rf), 'lab-green']);
      }
      lignes.forEach(([t, cls], i) => texte(f.svg, tx, ty + i * dy, t, cls ? { class: cls } : {}));
      return {};
    }
  });

  /* ---------- §6 : multiplicité et allure de la courbe ---------- */
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
  const fraction = (p, q) => { if(p === 0) return '0'; const g = pgcd(p, q), a = p / g, b = q / g; return (a < 0 ? MOINS : '') + Math.abs(a) + (b === 1 ? '' : '/' + b); };
  I.figure('pol-multiplicite', {
    titre: 'Allure de la courbe de P = (X + 1)ᵏ(X − 1)ᵐ près de ses racines −1 et 1, et de sa dérivée',
    vue: [560, 300], vueEtroite: [360, 446],
    reglages: [
      { id: 'k', lib: 'Multiplicité k de −1', min: 1, max: 4, pas: 1, val: 1, fmt: v => nb(v, 0) },
      { id: 'm', lib: 'Multiplicité m de 1', min: 1, max: 4, pas: 1, val: 2, fmt: v => nb(v, 0) },
      { id: 'd', type: 'case', lib: 'Afficher P′ (en tirets)', val: false }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, k = P.k, m = P.m, avecD = !!P.d;
      const g = Nn ? { x: 24, y: 26, l: 318, h: 200 } : { x: 24, y: 26, l: 330, h: 244 };
      const R = M.repere(f, g, { xmin: -1.8, xmax: 1.8, ymin: -1.45, ymax: 1.45, gx: [-1, 1], gy: [], fx: null, fy: null, nomX: 'x', origine: false });
      // abscisses des racines sous le cadre (la courbe passe sur l'axe à cet endroit)
      [-1, 1].forEach(v => texte(f.svg, R.X(v), g.y + g.h + 17, v < 0 ? MOINS + '1' : '1', { class: 'lab-accent lab-b', 'text-anchor': 'middle' }));
      const p = x => Math.pow(x + 1, k) * Math.pow(x - 1, m);
      const dp = x => Math.pow(x + 1, k - 1) * Math.pow(x - 1, m - 1) * ((k + m) * x + (m - k));
      let S = 0, Sd = 0;
      for(let i = 0; i <= 400; i++){ const x = -1 + 2 * i / 400; S = Math.max(S, Math.abs(p(x))); Sd = Math.max(Sd, Math.abs(dp(x))); }
      if(avecD) M.trace(f, R, x => dp(x) / Sd, -1.8, 1.8, { cls: 'sk-accent2', w: 2, tiret: '7 5' });
      M.trace(f, R, x => p(x) / S, -1.8, 1.8, { cls: 'sk-chap', w: 2.6 });
      M.point(f, R, -1, 0, 'fl-accent', 5); M.point(f, R, 1, 0, 'fl-accent', 5);
      const c = (k - m) / (k + m);
      if(avecD) M.point(f, R, c, 0, 'fl-accent2', 4.5);
      const tx = Nn ? 14 : 374, dy = 21;
      let ty = Nn ? g.y + g.h + 34 : 44;
      const fac = (s, e) => '(X ' + s + ' 1)' + (e > 1 ? exp(e) : '');
      const comp = e => '→ ' + (e % 2 ? 'traverse l\'axe' : 'touche l\'axe');
      const L = [
        ['P = ' + fac('+', k) + fac(MOINS, m), 'lab-b lab-chap'],
        ['degré ' + (k + m), 'lab-muted'],
        ['en ' + MOINS + '1 : multiplicité ' + k, 'lab-accent lab-b'],
        [comp(k), 'lab-accent'],
        ['en 1 : multiplicité ' + m, 'lab-accent lab-b'],
        [comp(m), 'lab-accent']
      ];
      if(avecD){
        const r = [];
        if(k > 1) r.push(MOINS + '1 (mult. ' + (k - 1) + ')');
        if(m > 1) r.push('1 (mult. ' + (m - 1) + ')');
        L.push(['racines de P′ :', 'lab-accent2 lab-b']);
        if(r.length) L.push([r.join(', ') + ',', 'lab-accent2']);
        L.push([(r.length ? 'et ' : '') + 'c = ' + fraction(k - m, k + m) + (Number.isInteger(c) ? '' : ' ≈ ' + nb(c, 2)) + ' (Rolle)', 'lab-accent2']);
      } else {
        const mult = [k > 1 ? MOINS + '1' : '', m > 1 ? '1' : ''].filter(Boolean);
        L.push([mult.length ? 'tangente horizontale' : 'racines simples :', 'lab-muted']);
        L.push([mult.length ? 'en ' + mult.join(' et ') + ' (P′ = 0)' : 'tangentes non horizontales', 'lab-muted']);
      }
      L.forEach(([t, cls], i) => texte(f.svg, tx, ty + i * dy, t, { class: cls }));
      return {};
    }
  });
})();
