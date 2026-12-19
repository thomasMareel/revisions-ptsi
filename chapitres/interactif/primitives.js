/* ===== Primitives (primitives, préfixe prim) =====
   dépend : trace-maths
   Schéma interactif du cours : §2, une primitive se lit comme une aire. En haut, la courbe de f et
   l'aire algébrique entre a = 0 et x (comptée positivement en vert, négativement en rouge) ; en bas,
   la primitive F = F₀ + c choisie (c = F(0)), d'autres primitives F + k, la tangente en x de pente
   f(x) et le segment vertical F(x) − F(0), égal à l'aire quel que soit c. Quatre fonctions, dont
   exp(−t²), qui n'a pas de primitive usuelle (calcul numérique par la méthode de Simpson).
   Pas de simulateur.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI;

  const fm = v => nb(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1);
  const fpi = v => ({ 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π' })[Math.round(v / (PI / 2))] || '';
  const PHI = x => M.simpson(t => Math.exp(-t * t), 0, x, 120);

  /* fonctions proposées : f, primitive F₀ nulle en 0, fenêtre, graduations, abscisse de départ */
  const FONCS = {
    poly: {
      f: x => 3 * x * x - 4 * x + 1, F: x => x * x * x - 2 * x * x + x,
      nf: 'f(x) = 3x² − 4x + 1', nF: ['F(x) = x³ − 2x² + x + c'],
      x: [-0.6, 2.1], yf: [-1, 4.2], yF: [-2.2, 3.4], gx: [-0.5, 0.5, 1, 1.5, 2], gf: [1, 2, 3, 4], gF: [-2, -1, 1, 2, 3], fx: fm, x0: 1.8
    },
    cos: {
      f: Math.cos, F: Math.sin,
      nf: 'f(x) = cos x', nF: ['F(x) = sin x + c'],
      x: [-1, 7], yf: [-1.35, 1.35], yF: [-2.8, 2.8], gx: [PI / 2, PI, 3 * PI / 2, 2 * PI], gf: [-1, 1], gF: [-2, -1, 1, 2], fx: fpi, x0: 4
    },
    cloche: {
      f: x => 1 / (1 + x * x), F: Math.atan,
      nf: 'f(x) = 1/(1 + x²)', nF: ['F(x) = arctan x + c'],
      x: [-4, 4], yf: [-0.18, 1.18], yF: [-3.1, 3.1], gx: [-3, -2, -1, 1, 2, 3], gf: [0.5, 1], gF: [-2, -1, 1, 2], fx: fm, x0: 2
    },
    gauss: {
      f: x => Math.exp(-x * x), F: PHI,
      nf: 'f(x) = exp(−x²)', nF: ['F(x) = ∫₀ˣ exp(−t²) dt + c', '(calculée numériquement)'],
      x: [-3, 3], yf: [-0.18, 1.18], yF: [-2.6, 2.6], gx: [-2, -1, 1, 2], gf: [0.5, 1], gF: [-2, -1, 1, 2], fx: fm, x0: 1
    }
  };
  const versU = (E, x) => (x - E.x[0]) / (E.x[1] - E.x[0]);

  I.figure('prim-aire', {
    titre: 'Une primitive se lit comme une aire : F(x) = F(0) + aire algébrique sous f entre 0 et x',
    vue: [560, 330], vueEtroite: [360, 590],
    reglages: [
      { id: 'fn', lib: 'Fonction f', type: 'choix', options: [['poly', '3x² − 4x + 1'], ['cos', 'cos x'], ['cloche', '1/(1 + x²)'], ['gauss', 'exp(−x²)']], val: 'poly' },
      { id: 'u', lib: 'Abscisse x', min: 0, max: 1, pas: 0.0025, val: versU(FONCS.poly, FONCS.poly.x0), fmt: v => nb(-0.6 + 2.7 * v, 2) },
      { id: 'c', lib: 'Constante c = F(0)', min: -1.5, max: 1.5, pas: 0.05, val: 0, fmt: v => nb(v, 2) },
      { id: 'famille', lib: 'Afficher d\'autres primitives F + k', type: 'case', val: true }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, E = FONCS[P.fn] || FONCS.poly;
      // changer de fonction remet l'abscisse de départ propre à cette fonction
      if(f.primPrec !== P.fn){
        if(f.primPrec !== undefined && f.reglage && f.reglage.u) f.reglage.u.poser(versU(E, E.x0));
        f.primPrec = P.fn;
      }
      const a = 0, x = E.x[0] + (E.x[1] - E.x[0]) * P.u, c = P.c;
      const Fc = t => E.F(t) + c;
      const g1 = Nn ? { x: 34, y: 30, l: 300, h: 150 } : { x: 36, y: 26, l: 330, h: 120 };
      const g2 = Nn ? { x: 34, y: 222, l: 300, h: 160 } : { x: 36, y: 186, l: 330, h: 124 };
      const R1 = M.repere(f, g1, { xmin: E.x[0], xmax: E.x[1], ymin: E.yf[0], ymax: E.yf[1], gx: E.gx, gy: E.gf, fx: E.fx, fy: fm, nomX: 'x', nomY: 'y = f(x)' });
      const R2 = M.repere(f, g2, { xmin: E.x[0], xmax: E.x[1], ymin: E.yF[0], ymax: E.yF[1], gx: E.gx, gy: E.gF, fx: E.fx, fy: fm, nomX: 'x', nomY: 'y = F(x)' });

      /* aire algébrique entre a et x : contribution positive en vert, négative en rouge */
      if(Math.abs(x - a) > 1e-9){
        const lo = Math.min(a, x), hi = Math.max(a, x), sens = x > a ? 1 : -1;
        M.aire(f, R1, t => Math.max(E.f(t), 0), lo, hi, sens > 0 ? 'fl-green-soft' : 'fl-accent-soft');
        M.aire(f, R1, t => Math.min(E.f(t), 0), lo, hi, sens > 0 ? 'fl-accent-soft' : 'fl-green-soft');
      }
      M.trace(f, R1, E.f, E.x[0], E.x[1], { cls: 'sk-ink', w: 2.2 });
      // trait vertical commun aux deux graphes, à l'abscisse x
      el('line', { x1: R1.X(x), y1: g1.y, x2: R1.X(x), y2: g2.y + g2.h, class: 'sk-dash' });
      M.point(f, R1, x, E.f(x), 'fl-ink', 4);

      /* autres primitives F₀ + k, avec leurs tangentes en x, toutes parallèles */
      const d = (E.x[1] - E.x[0]) * 0.07, pente = E.f(x);
      if(P.famille) [-2, -1, 0, 1, 2].forEach(k => {
        if(Math.abs(k - c) < 0.08) return;
        const G = t => E.F(t) + k;
        M.trace(f, R2, G, E.x[0], E.x[1], { cls: 'sk-muted', w: 1.1, n: 180, tiret: '5 4' });
        M.ligne(f, R2, [[x - d, G(x) - pente * d], [x + d, G(x) + pente * d]], 'sk-muted', 1.6);
      });
      M.trace(f, R2, Fc, E.x[0], E.x[1], { cls: 'sk-chap', w: 2.6, n: 220 });
      // F(x) − F(0) : segment vertical de la hauteur de l'aire, même couleur que son signe
      const Fa = Fc(a), Fx = Fc(x), aire = Fx - Fa;
      M.ligne(f, R2, [[a, Fa], [x, Fa]], 'sk-dash', 1.2);
      if(Math.abs(aire) > 1e-6) M.ligne(f, R2, [[x, Fa], [x, Fx]], aire > 0 ? 'sk-green' : 'sk-accent', 3);
      // tangente en x : pente f(x)
      const dt = d * 1.6;
      M.ligne(f, R2, [[x - dt, Fx - pente * dt], [x + dt, Fx + pente * dt]], 'sk-accent2', 2);
      M.point(f, R2, a, Fa, 'fl-ink', 4);
      M.point(f, R2, x, Fx, 'fl-chap', 5);

      /* textes */
      const tx = Nn ? 14 : 388, dy = 20;
      let ty = Nn ? 428 : 34;
      const ligne = (t, cls) => { texte(f.svg, tx, ty, t, { class: cls || '' }); ty += dy; };
      ligne(E.nf, 'lab-b');
      E.nF.forEach((t, i) => ligne(t, i ? 'lab-muted' : 'lab-b lab-chap'));
      if(Nn) ligne('a = 0 ; x = ' + nb(x, 2) + ' ; c = F(0) = ' + nb(c, 2));
      else { ligne('a = 0 ; x = ' + nb(x, 2)); ligne('c = F(0) = ' + nb(c, 2)); }
      if(Nn){
        ligne('Aire algébrique de 0 à x = F(x) − F(0) ≈ ' + nb(aire, 3), 'lab-b ' + (aire >= 0 ? 'lab-green' : 'lab-accent'));
        ligne('(segment vertical, indépendant de la constante c)', 'lab-muted');
        ligne('pente de F en x (bleu) : F′(x) = f(x) ≈ ' + nb(pente, 3), 'lab-accent2');
        ligne('aire comptée + en vert, − en rouge', 'lab-muted');
      } else {
        ty += 4;
        ligne('aire algébrique de 0 à x :', 'lab-muted');
        ligne('F(x) − F(0) ≈ ' + nb(aire, 3), 'lab-b ' + (aire >= 0 ? 'lab-green' : 'lab-accent'));
        ligne('(segment vertical,', 'lab-muted');
        ligne('indépendant de c)', 'lab-muted');
        ty += 4;
        ligne('pente de F en x (bleu) :', 'lab-muted');
        ligne('F′(x) = f(x) ≈ ' + nb(pente, 3), 'lab-accent2');
        ty += 4;
        ligne('vert : aire comptée +', 'lab-muted');
        ligne('rouge : aire comptée −', 'lab-muted');
      }
      return { valeurs: { u: nb(x, 2) } };
    }
  });
})();
