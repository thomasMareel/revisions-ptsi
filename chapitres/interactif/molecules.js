/* ===== Molécules et solvants, 1ʳᵉ année (molecules, préfixe mol) =====
   Schémas interactifs du cours (§5 : géométries usuelles en trois dimensions, doublets liants et non
   liants répartis pour s'éloigner au maximum, angles refermés par les doublets non liants ; §6 et §7 :
   polarité, somme des moments dipolaires de liaison d'une molécule coudée). Pas de simulateur.
   La notation VSEPR AXₙEₘ, hors programme en PTSI, n'est pas affichée. Socle :
   chapitres/interactif/commun.js (moteur 3D). */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, S3 = Math.sqrt(3), RAD = Math.PI / 180;
  const add = (a, b) => a.map((x, k) => x + b[k]), mul = (a, s) => a.map(x => x * s);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return mul(a, 1 / n); };
  /* directions des doublets autour de l'atome central (vecteurs unitaires) */
  const t = 1 / S3;
  const DIR = {
    lin: [[1, 0, 0], [-1, 0, 0]],
    tri: [[1, 0, 0], [-0.5, 0, S3 / 2], [-0.5, 0, -S3 / 2]],
    tet: [[t, t, t], [t, -t, -t], [-t, t, -t], [-t, -t, t]].map(([x, y, z]) => [x, z, y])
  };
  /* molécules : atome central, directions, ligands (null : doublet non liant), géométrie, angle,
     angle réel entre liaisons (theta, pour refermer le tétraèdre) et entre doublets non liants (thetaNL),
     moments de liaison (en D ; sens +1 : centre plus électronégatif, moment du centre vers le ligand ;
     −1 : du ligand vers le centre), moment mesuré de la molécule (reel) */
  const MOL = {
    CO2: { nom: 'CO₂', c: 'C', d: 'lin', lig: ['O', 'O'], geo: 'linéaire', angle: '180°', mu: 2.3, sens: -1, reel: 0, multiple: true },
    BF3: { nom: 'BF₃', c: 'B', d: 'tri', lig: ['F', 'F', 'F'], geo: 'triangle plan', angle: '120°', mu: 1.9, sens: -1, reel: 0, lacune: true },
    CH4: { nom: 'CH₄', c: 'C', d: 'tet', lig: ['H', 'H', 'H', 'H'], geo: 'tétraèdre', angle: '109,5°', mu: 0.3, sens: 1, reel: 0 },
    NH3: { nom: 'NH₃', c: 'N', d: 'tet', lig: ['H', 'H', 'H', null], geo: 'pyramide', angle: '107°', theta: 107, mu: 1.32, sens: 1, reel: 1.47 },
    H2O: { nom: 'H₂O', c: 'O', d: 'tet', lig: ['H', 'H', null, null], geo: 'coudée', angle: '104,5°', theta: 104.5, thetaNL: 115, mu: 1.51, sens: 1, reel: 1.85 },
    CH3Cl: { nom: 'CH₃Cl', c: 'C', d: 'tet', lig: ['Cl', 'H', 'H', 'H'], geo: 'tétraèdre déformé', angle: '109,5° environ', mu: 1.9, sens: -1, reel: 1.87, mus: [1.9, 0.3, 0.3, 0.3], sensL: [-1, 1, 1, 1] }
  };
  /* referme (ou ouvre) le faisceau de directions d'indices idx à l'angle theta (deux ou trois directions
     symétriques autour de leur axe) */
  function angleReel(d, idx, theta){
    if(!theta || idx.length < 2) return;
    const a = unit(idx.reduce((s, i) => add(s, d[i]), [0, 0, 0]));
    const th = theta * RAD;
    const cb = idx.length === 2 ? Math.cos(th / 2) : Math.sqrt((2 * Math.cos(th) + 1) / 3), sb = Math.sqrt(1 - cb * cb);
    idx.forEach(i => { const u = d[i], p = dot(u, a), perp = unit(add(u, mul(a, -p))); d[i] = add(mul(a, cb), mul(perp, sb)); });
  }
  function directions(M){
    const d = DIR[M.d].map(u => u.slice());
    const lig = [], nl = [];
    M.lig.forEach((l, i) => (l ? lig : nl).push(i));
    angleReel(d, lig, M.theta);
    angleReel(d, nl, M.thetaNL);
    return d;
  }
  const pluriel = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');

  /* §5 et §7 — molécule en 3D, doublets non liants, moments de liaison et moment résultant */
  I.figure('mol-geometrie', {
    titre: 'Géométrie d\'une molécule et moment dipolaire résultant',
    vue: [560, 360], vueEtroite: [360, 380],
    troisD: { az: -30, el: 18, f: 128, fEtroit: 104, dy: 30 },
    reglages: [
      { id: 'm', lib: 'Molécule', type: 'choix', options: [['CO2', 'CO₂'], ['BF3', 'BF₃'], ['CH4', 'CH₄'], ['NH3', 'NH₃'], ['H2O', 'H₂O'], ['CH3Cl', 'CH₃Cl']], val: 'H2O' },
      { id: 'mu', lib: 'Moments dipolaires', type: 'choix', options: [['non', 'masqués'], ['oui', 'affichés']], val: 'oui' }
    ],
    dessiner(f){
      const M = MOL[f.P.m], dirs = directions(M), pr = [], L = 1.1;
      // doublets non liants : lobes (losanges translucides) ; ligands : sphères et liaisons
      let res = [0, 0, 0];
      dirs.forEach((u, i) => {
        const lig = M.lig[i];
        if(lig){
          const p = mul(u, L);
          pr.push({ k: 'seg', a: [0, 0, 0], b: p, c: 'ink', l: 3 });
          pr.push({ k: 'pt', p, r: lig === 'H' ? 9 : 14, c: lig === 'H' ? 'muted' : lig === 'Cl' ? 'green' : lig === 'F' ? 'amber' : 'accent' });
          pr.push({ k: 'txt', p: mul(p, 1.24), t: lig, c: 'ink', gras: true, ancre: 'middle', dy: 5 });
          const mu = (M.mus ? M.mus[i] : M.mu) * (M.sensL ? M.sensL[i] : M.sens);
          // moment de liaison, du pôle − vers le pôle + (mu > 0 : du centre vers le ligand)
          res = add(res, mul(u, mu));
          if(f.P.mu === 'oui') pr.push({ k: 'seg', a: mul(u, mu > 0 ? 0.25 : 0.95), b: mul(u, mu > 0 ? 0.95 : 0.25), c: 'accent', l: 2, fleche: true, tete: 7, dz: 0.4 });
        } else {
          // doublet non liant : deux losanges croisés autour de la direction u
          const p = mul(u, 0.75), w = unit([u[1], -u[0], 0]).map(x => x * 0.22), w2 = unit([u[2], 0, -u[0]]).map(x => x * 0.2);
          pr.push({ k: 'poly', pts: [[0, 0, 0], add(p, w), u, add(p, mul(w, -1))], c: 'chap', a: 0.22 });
          pr.push({ k: 'poly', pts: [[0, 0, 0], add(p, w2), u, add(p, mul(w2, -1))], c: 'chap', a: 0.22 });
        }
      });
      pr.push({ k: 'pt', p: [0, 0, 0], r: 15, c: 'chap' });
      pr.push({ k: 'txt', p: [0, 0, 0], t: M.c, c: 'ink', gras: true, ancre: 'middle', dy: 5, dz: 60 });
      const nr = Math.hypot(...res), polaire = nr > 0.05;
      if(f.P.mu === 'oui' && polaire){ const ur = mul(res, 1 / nr); pr.push({ k: 'seg', a: mul(ur, 0.2), b: mul(ur, 1.3), c: 'accent2', l: 3.4, fleche: true, tete: 11, dz: 0.6 }); }
      f.scene(pr);
      const N = f.etroit, nL = M.lig.filter(Boolean).length, nNL = M.lig.length - nL;
      const liaisons = pluriel(nL, 'liaison') + (M.multiple ? ' doubles' : '');
      const doublets = nNL ? pluriel(nNL, 'doublet') + ' non liant' + (nNL > 1 ? 's' : '') : 'aucun doublet non liant';
      I.texte(f.svg, 12, 22, M.nom + ' : ' + M.geo + ', ' + M.angle + (f.P.mu === 'oui' ? (polaire ? ', polaire' : ', apolaire') : ''), { class: 'lab-b' });
      I.texte(f.svg, 12, 40, (N ? '' : pluriel(M.lig.length, 'direction') + ' autour de ' + M.c + ' : ') + liaisons + ', ' + doublets + (M.lacune ? (N ? ' (lacune)' : ' (lacune sur B)') : ''), { class: 'lab-muted' });
      if(f.P.mu === 'oui') I.texte(f.svg, 12, 58, polaire
        ? (N ? 'moment mesuré : ' : 'moment de la molécule (bleu), mesuré : ') + nb(M.reel, 2) + ' D' + (N ? '' : ' ; moments de liaison en rouge')
        : (N ? 'moments de liaison compensés' : 'les moments de liaison (rouge) se compensent exactement : μ = 0'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 et §7 — molécule coudée X–A–X : moment résultant 2 μ₁ cos(θ/2) ; molécules réelles et angle libre */
  const COUDE = {
    H2O: { nom: 'H₂O', c: 'O', l: 'H', th: 104.5, mu: 1.51, centreNeg: true, lib: 'μ(O–H) = 1,51 D' },
    H2S: { nom: 'H₂S', c: 'S', l: 'H', th: 92.1, mu: 0.70, centreNeg: true, lib: 'μ(S–H) = 0,70 D' },
    SO2: { nom: 'SO₂', c: 'S', l: 'O', th: 119.5, mu: 1.62, centreNeg: false, lib: 'μ(S–O) = 1,62 D' },
    CO2: { nom: 'CO₂', c: 'C', l: 'O', th: 180, mu: 1.5, centreNeg: false, lib: 'moments C=O opposés', lineaire: true }
  };
  I.figure('mol-dipole', {
    titre: 'Moment dipolaire d\'une molécule coudée : la géométrie décide de la polarité',
    vue: [560, 310], vueEtroite: [360, 330],
    reglages: [
      { id: 'm', lib: 'Molécule', type: 'choix', options: [['H2O', 'H₂O'], ['H2S', 'H₂S'], ['SO2', 'SO₂'], ['CO2', 'CO₂']], val: 'H2O' },
      { id: 'th', lib: 'Angle entre les deux liaisons', min: 90, max: 180, pas: 0.5, val: 104.5, fmt: v => nb(v, 1) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, M = COUDE[P.m];
      // une nouvelle molécule choisie : l'angle prend sa valeur réelle
      if(f.molPrec !== P.m){ f.molPrec = P.m; if(f.reglage && f.reglage.th && P.th !== M.th) f.reglage.th.poser(M.th); }
      const th = P.th * RAD, cx = f.W / 2, cy = N ? 175 : 165, L = N ? 96 : 112, k = 40;   // k : pixels par debye
      const sg = M.centreNeg ? 1 : -1;   // +1 : moments du centre vers les ligands
      const lig = [-1, 1].map(s => [cx + s * L * Math.sin(th / 2), cy + L * Math.cos(th / 2)]);
      lig.forEach(h => {
        el('line', { x1: cx, y1: cy, x2: h[0], y2: h[1], class: 'sk-ink', 'stroke-width': 4 });
        el('circle', { cx: h[0], cy: h[1], r: M.l === 'H' ? 13 : 16, class: (M.l === 'H' ? 'fl-muted-soft' : 'fl-accent2-soft') + ' sk-ink' });
        texte(f.svg, h[0], h[1] + 5, M.l, { class: 'lab-b', 'text-anchor': 'middle' });
        texte(f.svg, h[0] + (h[0] < cx ? -22 : 22), h[1] + 24, M.centreNeg ? 'δ+' : 'δ−', { class: 'lab-muted', 'text-anchor': 'middle' });
        // moment de liaison (rouge), de longueur proportionnelle à μ₁, du pôle − vers le pôle +
        const ux = (h[0] - cx) / L, uy = (h[1] - cy) / L, lm = Math.min(M.mu * k, L - 34);
        const a = sg > 0 ? 22 : 22 + lm, b = sg > 0 ? 22 + lm : 22;
        el('line', { x1: cx + ux * a, y1: cy + uy * a, x2: cx + ux * b, y2: cy + uy * b, class: 'sk-accent', 'stroke-width': 2.6, 'marker-end': 'url(#sk-arrow-accent)' });
      });
      el('circle', { cx, cy, r: 19, class: 'fl-accent-soft sk-ink' });
      texte(f.svg, cx, cy + 5, M.c, { class: 'lab-b', 'text-anchor': 'middle' });
      texte(f.svg, cx + 26, cy - 18, M.centreNeg ? '2δ−' : '2δ+', { class: 'lab-muted' });
      const R = 2 * M.mu * Math.cos(th / 2), lr = k * R, lineaire = P.th >= 179.5;
      // moment de la molécule (bleu), porté par la bissectrice : vers les ligands si le centre est négatif
      if(lr > 2 && !lineaire){
        if(sg > 0) el('line', { x1: cx, y1: cy + 24, x2: cx, y2: cy + 24 + lr, class: 'sk-accent2', 'stroke-width': 3.4, 'marker-end': 'url(#sk-arrow-accent2)' });
        else el('line', { x1: cx, y1: cy - 24, x2: cx, y2: cy - 24 - lr, class: 'sk-accent2', 'stroke-width': 3.4, 'marker-end': 'url(#sk-arrow-accent2)' });
        texte(f.svg, cx + 12, sg > 0 ? cy + 24 + lr * 0.6 : cy - 24 - lr * 0.6, 'μ', { class: 'lab-accent2 lab-b' });
      }
      const ligne1 = M.nom + (Math.abs(P.th - M.th) < 0.3 ? '' : ' (angle modifié)') + ' : θ = ' + nb(P.th, 1) + '°';
      texte(f.svg, 12, 22, ligne1 + (N ? '' : ', ' + M.lib), { class: 'lab-b' });
      const calc = M.lineaire ? '' : '2 × ' + nb(M.mu, 2) + ' × cos(' + nb(P.th / 2, 2) + '°) = ' + nb(Math.max(0, R), 2) + ' D';
      texte(f.svg, 12, 40, lineaire
        ? (N ? 'linéaire : μ = 0, apolaire' : 'molécule linéaire : les deux moments de liaison se compensent, μ = 0 (apolaire)')
        : (M.lineaire ? (N ? 'coudée : polaire' : 'coudée, la molécule deviendrait polaire (CO₂ réelle : linéaire)') : 'μ = ' + calc), { class: 'lab-muted' });
      if(N && !lineaire && !M.lineaire) texte(f.svg, 12, 58, M.lib, { class: 'lab-muted' });
      else if(!N) texte(f.svg, 12, 58, 'rouge : moments de liaison ; bleu : moment de la molécule, du pôle − vers le pôle +', { class: 'lab-muted' });
      return {};
    }
  });
})();
