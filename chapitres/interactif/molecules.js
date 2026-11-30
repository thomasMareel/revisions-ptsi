/* ===== Molécules et solvants, 1ʳᵉ année (molecules, préfixe mol) =====
   Schémas interactifs du cours, en trois dimensions (§5 : géométries usuelles, doublets liants et non
   liants répartis pour s'éloigner au maximum, angles ; §7 : polarité, somme des moments dipolaires de
   liaison). Pas de simulateur. Socle : chapitres/interactif/commun.js (moteur 3D). */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, S3 = Math.sqrt(3);
  /* directions des doublets autour de l'atome central (vecteurs unitaires) */
  const t = 1 / S3;
  const DIR = {
    lin: [[1, 0, 0], [-1, 0, 0]],
    tri: [[1, 0, 0], [-0.5, 0, S3 / 2], [-0.5, 0, -S3 / 2]],
    tet: [[t, t, t], [t, -t, -t], [-t, t, -t], [-t, -t, t]].map(([x, y, z]) => [x, z, y])
  };
  /* molécules : atome central, directions, ligands (indices des directions occupées ; les autres : doublets
     non liants), symboles, angle, moments de liaison (en D, du ligand vers le centre si le centre est
     plus électronégatif : signe +1 ; sinon −1) */
  const MOL = {
    CO2: { nom: 'CO₂', c: 'C', d: 'lin', lig: ['O', 'O'], angle: '180°', mu: 2.3, sens: -1, formule: 'AX₂', reel: 0 },
    BF3: { nom: 'BF₃', c: 'B', d: 'tri', lig: ['F', 'F', 'F'], angle: '120°', mu: 1.9, sens: -1, formule: 'AX₃', reel: 0 },
    CH4: { nom: 'CH₄', c: 'C', d: 'tet', lig: ['H', 'H', 'H', 'H'], angle: '109,5°', mu: 0.3, sens: 1, formule: 'AX₄', reel: 0 },
    NH3: { nom: 'NH₃', c: 'N', d: 'tet', lig: ['H', 'H', 'H', null], angle: '107°', mu: 1.3, sens: 1, formule: 'AX₃E', reel: 1.47 },
    H2O: { nom: 'H₂O', c: 'O', d: 'tet', lig: ['H', 'H', null, null], angle: '104,5°', mu: 1.5, sens: 1, formule: 'AX₂E₂', reel: 1.85 },
    CH3Cl: { nom: 'CH₃Cl', c: 'C', d: 'tet', lig: ['Cl', 'H', 'H', 'H'], angle: '109,5° environ', mu: 1.9, sens: -1, formule: 'AX₄', reel: 1.87, mus: [1.9, 0.3, 0.3, 0.3], sensL: [-1, 1, 1, 1] }
  };

  /* §5 et §7 — molécule en 3D, doublets non liants, moments de liaison et moment résultant */
  I.figure('mol-geometrie', {
    titre: 'Géométrie d\'une molécule et moment dipolaire résultant',
    vue: [560, 340], vueEtroite: [360, 380],
    troisD: { az: -30, el: 18, f: 105, fEtroit: 80, dy: 20 },
    reglages: [
      { id: 'm', lib: 'Molécule', type: 'choix', options: [['CO2', 'CO₂'], ['BF3', 'BF₃'], ['CH4', 'CH₄'], ['NH3', 'NH₃'], ['H2O', 'H₂O'], ['CH3Cl', 'CH₃Cl']], val: 'H2O' },
      { id: 'mu', lib: 'Moments dipolaires', type: 'choix', options: [['non', 'masqués'], ['oui', 'affichés']], val: 'oui' }
    ],
    dessiner(f){
      const M = MOL[f.P.m], dirs = DIR[M.d], pr = [], L = 1.1;
      // doublets non liants : lobes (petits losanges translucides) ; ligands : sphères et liaisons
      let res = [0, 0, 0];
      dirs.forEach((u, i) => {
        const lig = M.lig[i];
        if(lig){
          const p = u.map(x => x * L);
          pr.push({ k: 'seg', a: [0, 0, 0], b: p, c: 'ink', l: 3 });
          pr.push({ k: 'pt', p, r: lig === 'H' ? 9 : 14, c: lig === 'H' ? 'muted' : lig === 'Cl' ? 'green' : lig === 'F' ? 'amber' : 'accent' });
          pr.push({ k: 'txt', p: p.map(x => x * 1.22), t: lig, c: 'ink', gras: true, ancre: 'middle', dy: 5 });
          const mu = (M.mus ? M.mus[i] : M.mu) * (M.sensL ? M.sensL[i] : M.sens);
          // moment de liaison : du pôle − vers le pôle + ; sens > 0 : centre plus électronégatif, moment du centre vers le ligand
          res = res.map((r, k) => r + mu * u[k]);
          if(f.P.mu === 'oui') pr.push({ k: 'seg', a: u.map(x => x * (mu > 0 ? 0.25 : 0.95)), b: u.map(x => x * (mu > 0 ? 0.95 : 0.25)), c: 'accent', l: 2, fleche: true, tete: 7, dz: 0.4 });
        } else {
          // doublet non liant : lobe en losange autour de la direction u
          const p = u.map(x => x * 0.75), w = [u[1], -u[0], 0].map(x => x * 0.22), w2 = [u[2] * 0.2, 0, -u[0] * 0.2];
          pr.push({ k: 'poly', pts: [[0, 0, 0], p.map((x, k) => x + w[k]), u.map(x => x), p.map((x, k) => x - w[k])], c: 'chap', a: 0.22 });
          pr.push({ k: 'poly', pts: [[0, 0, 0], p.map((x, k) => x + w2[k]), u.map(x => x), p.map((x, k) => x - w2[k])], c: 'chap', a: 0.22 });
        }
      });
      pr.push({ k: 'pt', p: [0, 0, 0], r: 15, c: 'chap' }); pr.push({ k: 'txt', p: [0, 0, 0], t: M.c, c: 'ink', gras: true, ancre: 'middle', dy: 5, dz: 60 });
      const nr = Math.hypot(...res);
      if(f.P.mu === 'oui' && nr > 0.05){ const ur = res.map(x => x / nr); pr.push({ k: 'seg', a: ur.map(x => x * 0.2), b: ur.map(x => x * 1.3), c: 'accent2', l: 3.4, fleche: true, tete: 11, dz: 0.6 }); }
      f.scene(pr);
      const N = f.etroit;
      I.texte(f.svg, 12, 22, M.nom + ' : ' + M.formule + ', ' + (N ? '' : 'angle ') + M.angle + (nr > 0.05 ? (N ? ', polaire' : ', molécule polaire') : (N ? ', apolaire' : ', molécule apolaire')), { class: 'lab-b' });
      I.texte(f.svg, 12, 40, nr > 0.05 ? (N ? 'moment mesuré : ' : 'moment résultant (bleu), mesuré : ') + nb(M.reel, 2) + ' D' + (N ? '' : ' ; moments de liaison en rouge') : (N ? 'moments de liaison compensés' : 'les moments de liaison (rouge) se compensent exactement'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — molécule coudée X–A–X : moment résultant 2 μ cos(θ/2) */
  I.figure('mol-dipole', {
    titre: 'Moment dipolaire d\'une molécule coudée : la géométrie décide de la polarité',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'th', lib: 'Angle entre les deux liaisons', min: 90, max: 180, pas: 0.5, val: 104.5, fmt: v => nb(v, 1) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = P.th * Math.PI / 180, mu = 1.5, cx = f.W / 2, cy = 120, L = N ? 90 : 110;
      const h1 = [cx - L * Math.sin(th / 2), cy + L * Math.cos(th / 2)], h2 = [cx + L * Math.sin(th / 2), cy + L * Math.cos(th / 2)];
      [h1, h2].forEach(h => { el('line', { x1: cx, y1: cy, x2: h[0], y2: h[1], class: 'sk-ink', 'stroke-width': 4 }); el('circle', { cx: h[0], cy: h[1], r: 13, class: 'fl-muted-soft sk-ink' }); texte(f.svg, h[0], h[1] + 5, 'H', { class: 'lab-b', 'text-anchor': 'middle' });
        el('line', { x1: cx + (h[0] - cx) * 0.3, y1: cy + (h[1] - cy) * 0.3, x2: cx + (h[0] - cx) * 0.85, y2: cy + (h[1] - cy) * 0.85, class: 'sk-accent', 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-accent)' }); });
      el('circle', { cx, cy, r: 18, class: 'fl-accent', opacity: 0.85 }); texte(f.svg, cx, cy + 5, 'O', { class: 'lab-b', 'text-anchor': 'middle' });
      const R = 2 * mu * Math.cos(th / 2), lr = 40 * R;
      if(lr > 2) el('line', { x1: cx, y1: cy + 24, x2: cx, y2: cy + 24 + lr, class: 'sk-accent2', 'stroke-width': 3.4, 'marker-end': 'url(#sk-arrow-accent2)' });   // de O (−) vers le milieu des H (+)
      texte(f.svg, 12, 22, '2 μ cos(θ/2) = ' + nb(R, 2) + ' D' + (N ? '' : ' (μ(O–H) = 1,5 D)'), { class: 'lab-b' });
      texte(f.svg, 12, 40, P.th >= 179.5 ? (N ? 'linéaire : apolaire' : 'molécule linéaire : les deux moments se compensent, molécule apolaire') : (N ? 'de O (−) vers les H (+)' : 'le moment pointe du pôle négatif (O) vers le milieu des H ; eau : θ = 104,5°'), { class: 'lab-muted' });
      return {};
    }
  });
})();
