/* ===== Mise en forme par déformation et découpage (deform, préfixe def) =====
   Schéma interactif du cours (§8 : retour élastique et rayon minimal d'un pli). Le chapitre n'a pas de
   simulateur : ce fichier ne définit qu'un schéma. Modèle élastique parfaitement plastique en flexion pure
   (« Pour aller plus loin » du cours) : x = (R_i/e) R_e/E, R_i/R_f = 4x³ − 3x + 1,
   K_s = θ_f/θ_i = (R_i + e/2)/(R_f + e/2) ; fibre extérieure ε ≈ e/(2R_i + e), comparée à l'allongement à la
   rupture A (estimation prudente du cours). Angle de pliage θ = angle dont tourne l'aile (90° : équerre).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, RAD = Math.PI / 180;
  const MAT = {
    acier: { nom: 'acier doux', E: 210000, Re: 240, A: 0.30 },
    inox: { nom: 'inox', E: 200000, Re: 300, A: 0.45 },
    alu: { nom: 'alliage d\'aluminium', E: 70000, Re: 200, A: 0.10 }
  };
  // rayon intérieur après relâchement (en épaisseurs) et facteur de retour, pour r = R_i/e
  function retour(m, r){
    const x = r * m.Re / m.E, q = 4 * x * x * x - 3 * x + 1, rf = r / q;
    return { rf, ks: (r + 0.5) / (rf + 0.5) };
  }
  const deg = v => nb(v, 1) + '°', pc = v => nb(100 * v, 1) + ' %', pcA = v => nb(100 * v, 0) + ' %';
  // libellé avec indices : « R_i » → R suivi d'un indice abaissé, à 12 px comme dans les figures
  // fixes du cours (au-dessous, le module CONTENU élargirait le schéma, qui défilerait au téléphone)
  function lab(f, x, y, s, attrs){
    const t = f.el('text', Object.assign({ x: x.toFixed(1), y: y.toFixed(1) }, attrs || {}));
    s.split(/(_[A-Za-z0-9θ])/).forEach(p => {
      if(!p) return;
      if(p.length === 2 && p[0] === '_'){ const sp = I.el('tspan', { 'baseline-shift': '-3', 'font-size': '12' }, t); sp.textContent = p[1]; }
      else t.appendChild(document.createTextNode(p));
    });
    return t;
  }
  // tôle pliée (épaisseur 1, repère mathématique) : aile fixe vers la gauche, pli de rayon intérieur R
  // et d'angle th (degrés), aile mobile de longueur Lf ; renvoie les contours intérieur et extérieur
  function pli(R, th, Lf){
    const t = th * RAD, n = 28, int = [[-Lf, 0]], ext = [[-Lf, -1]];
    for(let i = 0; i <= n; i++){
      const p = t * i / n, s = Math.sin(p), c = Math.cos(p);
      int.push([R * s, R - R * c]); ext.push([(R + 1) * s, R - (R + 1) * c]);
    }
    const u = [Math.cos(t), Math.sin(t)], a = int[int.length - 1], b = ext[ext.length - 1];
    int.push([a[0] + Lf * u[0], a[1] + Lf * u[1]]); ext.push([b[0] + Lf * u[0], b[1] + Lf * u[1]]);
    return { int, ext, arc: ext.slice(1, n + 2) };
  }

  I.figure('def-pli', {
    titre: 'Pliage : retour élastique et rayon minimal selon le matériau et le rapport R_i/e',
    vue: [560, 340], vueEtroite: [360, 596],
    reglages: [
      { id: 'mat', type: 'choix', lib: 'Matériau', options: [['acier', 'acier doux'], ['inox', 'inox'], ['alu', 'alliage d\'aluminium']], val: 'alu' },
      { id: 'r', lib: 'Rayon intérieur relatif Ri / e', min: 0.5, max: 20, pas: 0.5, val: 10, fmt: v => nb(v, 1) },
      { id: 'th', lib: 'Angle de pliage voulu', min: 30, max: 120, pas: 5, val: 90, fmt: v => nb(v, 0) + '°' },
      { id: 'comp', type: 'case', lib: 'Compenser en surpliant', val: false }
    ],
    dessiner(f){
      const { P, el } = f, N = f.etroit, m = MAT[P.mat], r = +P.r;
      const { rf, ks } = retour(m, r);
      const thI = P.comp ? P.th / ks : +P.th, thF = P.comp ? +P.th : P.th * ks;
      const eps = 1 / (2 * r + 1), risque = eps > m.A;

      // valeurs
      if(N){
        lab(f, 12, 20, 'Sous charge ' + deg(thI) + ' → relâché ' + deg(thF), { class: 'lab-b' });
        lab(f, 12, 40, 'K_s = ' + nb(ks, 3) + ' · ' + (P.comp ? 'surpliage de ' : 'retour de ') + deg(thI - thF));
        lab(f, 12, 60, 'Fibre ext. ' + pc(eps) + (risque ? ' > ' : ' ≤ ') + 'A = ' + pcA(m.A) + (risque ? ' : fissure ?' : ' : sans fissure'), { class: risque ? 'lab-amber lab-b' : 'lab-green lab-b' });
      } else {
        lab(f, 12, 20, 'Sous charge ' + deg(thI) + ' → après relâchement ' + deg(thF) + ' : ' + (P.comp ? 'surpliage de ' : 'retour de ') + deg(thI - thF), { class: 'lab-b' });
        lab(f, 12, 40, 'K_s = θ_f / θ_i = ' + nb(ks, 3) + ' ; rayon intérieur ' + nb(r, 1) + ' e sous charge, ' + nb(rf, 1) + ' e après');
        lab(f, 12, 60, 'Fibre extérieure e/(2R_i + e) = ' + pc(eps) + (risque ? ' > ' : ' ≤ ') + 'A = ' + pcA(m.A) + (risque ? ' : risque de fissure' : ' : pas de fissure'), { class: risque ? 'lab-amber lab-b' : 'lab-green lab-b' });
      }

      // la tôle pliée, sous charge (pointillés) et après relâchement (pleine), à la même échelle
      const Lf = 5 + 0.6 * r, sI = pli(r, thI, Lf), sF = pli(rf, thF, Lf);
      const tous = sI.int.concat(sI.ext, sF.int, sF.ext);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      tous.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      const zone = N ? [16, 82, 328, 214] : [16, 80, 284, 214];          // x, y, largeur, hauteur
      const k = Math.min(zone[2] / (x1 - x0), zone[3] / (y1 - y0), 13);
      const ox = zone[0] + (zone[2] - k * (x1 - x0)) / 2 - k * x0, oy = zone[1] + (zone[3] + k * (y1 - y0)) / 2 + k * y0;
      const V = p => [ox + k * p[0], oy - k * p[1]];
      const contour = s => I.pts(s.ext.concat(s.int.slice().reverse()).map(V));
      el('polygon', { points: contour(sF), class: 'fl-accent-soft' });
      el('polygon', { points: contour(sF), class: 'sk-accent' });
      el('polygon', { points: contour(sI), class: 'sk-accent2', 'stroke-dasharray': '6 4', 'stroke-width': 1.8 });
      if(risque) el('polyline', { points: I.pts(sI.arc.map(V)), class: 'sk-amber', 'stroke-width': 4 });
      // légende
      const yl = N ? 318 : 318;
      el('line', { x1: 18, y1: yl - 4, x2: 42, y2: yl - 4, class: 'sk-accent2', 'stroke-dasharray': '6 4', 'stroke-width': 1.8 });
      lab(f, 48, yl, 'sous charge');
      el('line', { x1: 140, y1: yl - 4, x2: 164, y2: yl - 4, class: 'sk-accent', 'stroke-width': 2.2 });
      lab(f, 170, yl, 'après relâchement');
      if(N && risque){
        el('line', { x1: 18, y1: yl + 16, x2: 42, y2: yl + 16, class: 'sk-amber', 'stroke-width': 4 });
        lab(f, 48, yl + 20, 'fibre extérieure trop allongée');
      }

      // facteur de retour K_s en fonction de R_i/e : matériau choisi en couleur, les deux autres en gris
      const g = N ? { x: 54, y: 388, w: 280, h: 150 } : { x: 362, y: 100, w: 180, h: 178 };
      const X = v => g.x + g.w * v / 20, Y = v => g.y + g.h * (1 - (Math.max(0.8, v) - 0.8) / 0.2);
      lab(f, g.x - 40, g.y - 14, N ? 'facteur de retour K_s selon R_i / e' : 'facteur de retour K_s', { class: 'lab-b' });
      [0.8, 0.85, 0.9, 0.95, 1].forEach(v => {
        el('line', { x1: g.x, y1: Y(v), x2: g.x + g.w, y2: Y(v), class: 'sk-grid' });
        lab(f, g.x - 5, Y(v) + 4, nb(v, 2), { class: 'lab-muted', 'text-anchor': 'end' });
      });
      [0, 5, 10, 15, 20].forEach(v => {
        el('line', { x1: X(v), y1: g.y + g.h, x2: X(v), y2: g.y + g.h + 4, class: 'sk-axis' });
        lab(f, X(v), g.y + g.h + 17, nb(v, 0), { class: 'lab-muted', 'text-anchor': 'middle' });
      });
      el('line', { x1: g.x, y1: g.y + g.h, x2: g.x + g.w, y2: g.y + g.h, class: 'sk-axis' });
      el('line', { x1: g.x, y1: g.y, x2: g.x, y2: g.y + g.h, class: 'sk-axis' });
      lab(f, g.x + g.w, g.y + g.h + 35, 'R_i / e', { class: 'lab-it', 'text-anchor': 'end' });
      Object.keys(MAT).forEach(c => {
        const q = [];
        for(let v = 0.5; v <= 20.001; v += 0.25) q.push([X(v), Y(retour(MAT[c], v).ks)]);
        el('polyline', { points: I.pts(q), class: c === P.mat ? 'sk-chap' : 'sk-muted', 'stroke-width': c === P.mat ? 2.6 : 1.2, fill: 'none' });
      });
      const k20 = retour(m, 20).ks;
      lab(f, X(20), Y(k20) + (P.mat === 'acier' ? -9 : 18), m.nom, { class: 'lab-chap lab-b', 'text-anchor': 'end' });
      el('line', { x1: X(r), y1: Y(ks), x2: X(r), y2: g.y + g.h, class: 'sk-dash' });
      el('line', { x1: g.x, y1: Y(ks), x2: X(r), y2: Y(ks), class: 'sk-dash' });
      el('circle', { cx: X(r), cy: Y(ks), r: 4.5, class: 'fl-chap' });
      return {};
    }
  });
})();
