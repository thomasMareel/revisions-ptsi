/* ===== Traitements thermiques, 1ʳᵉ année (trtherm, préfixe tth) =====
   Schémas interactifs du cours, sans simulateur :
   - §2 « tth-revenu » : courbe de revenu de deux aciers trempés (dureté selon la température de revenu),
     résistance estimée (Rm ≈ 3,2 HV), usinabilité, zones de revenu bas, évitée et haut ;
   - « Pour aller plus loin » « tth-trc » : courbe TRC (transformations en refroidissement continu) d'un acier
     non allié et d'un acier faiblement allié ; une courbe de refroidissement réglée par sa durée t₈/₅,
     constituants obtenus et dureté finale.
   Valeurs : allures et ordres de grandeur arrondis d'aciers à 0,45 % et 0,42 % de carbone (diagrammes
   schématiques, pas les courbes mesurées d'une coulée). Modèle TRC : chaque domaine (ferrite, perlite,
   bainite) a une courbe de début de transformation en « C » dans le plan (log t, T) ; la fraction formée est
   l'avancée maximale de la courbe de refroidissement entre le début et la fin du domaine ; le reste
   d'austénite devient martensite sous Ms. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, clamp = I.clamp, lg = Math.log10;
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  // interpolation linéaire dans une table [[x, y], …] (x croissants)
  function interp(tab, x){
    if(x <= tab[0][0]) return tab[0][1];
    for(let i = 1; i < tab.length; i++) if(x <= tab[i][0]){ const a = tab[i - 1], b = tab[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    return tab[tab.length - 1][1];
  }
  // dureté Vickers → Rockwell C (aciers ; table de correspondance usuelle, arrondie)
  const HRC = [[238, 20], [248, 22], [260, 24], [272, 26], [286, 28], [302, 30], [318, 32], [336, 34], [354, 36], [372, 38], [392, 40], [412, 42], [434, 44], [458, 46], [484, 48], [513, 50], [544, 52], [577, 54], [613, 56], [653, 58], [697, 60], [746, 62], [800, 64], [865, 66]];
  const enHRC = hv => hv < 238 ? '' : ' (≈ ' + nb(Math.round(interp(HRC, hv)), 0) + ' HRC)';
  const arrondi = (x, p) => Math.round(x / p) * p;
  // cadre d'un graphe : quadrillage, graduations, titres ; renvoie les conversions
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach(v => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); texte(f.svg, X(v), g.y + g.h + 16, o.fx(v), { class: 'lab-muted', 'text-anchor': 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); texte(f.svg, g.x - 6, Y(v) + 4, o.fy(v), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    texte(f.svg, g.x, g.y - 8, o.ty, { class: 'lab-muted' });
    texte(f.svg, g.x + g.l, g.y + g.h + 34, o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Xc: v => X(clamp(v, o.xmin, o.xmax)), Yc: v => Y(clamp(v, o.ymin, o.ymax)) };
  }
  const T = (f, x, y, s, cls, ancre) => f.texte(f.svg, x, y, s, { class: cls || null, 'text-anchor': ancre || null });

  /* ================= §2 — courbe de revenu ================= */
  const REVENU = {
    nonallie: { nom: 'non allié 0,45 % C', trempe: 'trempé à l\'eau', milieu: 'eau',
      hv: [[100, 670], [150, 650], [200, 610], [250, 570], [300, 525], [350, 480], [400, 440], [450, 400], [500, 355], [550, 310], [600, 265], [650, 235], [700, 215]],
      kv: [[100, 0.12], [150, 0.18], [200, 0.25], [250, 0.24], [300, 0.18], [350, 0.17], [400, 0.27], [450, 0.38], [500, 0.5], [550, 0.63], [600, 0.76], [650, 0.88], [700, 0.95]] },
    allie: { nom: 'faiblement allié Cr-Mo', trempe: 'trempé à l\'huile', milieu: 'huile',
      hv: [[100, 640], [150, 620], [200, 590], [250, 560], [300, 530], [350, 505], [400, 480], [450, 450], [500, 415], [550, 375], [600, 330], [650, 290], [700, 250]],
      kv: [[100, 0.14], [150, 0.2], [200, 0.28], [250, 0.27], [300, 0.21], [350, 0.2], [400, 0.3], [450, 0.4], [500, 0.52], [550, 0.66], [600, 0.8], [650, 0.92], [700, 0.98]] }
  };
  function zoneRevenu(t){
    if(t < 260) return ['revenu bas', 'dureté presque conservée, contraintes de trempe relâchées'];
    if(t < 410) return ['zone en général évitée', 'creux de résilience de nombreux aciers'];
    if(t < 500) return ['revenu intermédiaire', 'pièces dures et assez tenaces (ressorts)'];
    return ['revenu haut (amélioration)', 'ténacité élevée'];
  }
  const usinabilite = hv => hv <= 330 ? 's\'usine encore à l\'outil coupant' : hv <= 450 ? 'usinage difficile' : 'rectification seulement';

  I.figure('tth-revenu', {
    titre: 'Courbe de revenu : dureté d\'un acier trempé selon la température de revenu',
    vue: [560, 400], vueEtroite: [360, 520],
    reglages: [
      { id: 'acier', type: 'choix', lib: 'Acier trempé', options: [['nonallie', 'non allié, 0,45 % C (eau)'], ['allie', 'faiblement allié Cr-Mo (huile)']], val: 'nonallie' },
      { id: 't', lib: 'Température de revenu', min: 150, max: 700, pas: 10, val: 550, fmt: v => nb(v, 0) + ' °C' }
    ],
    dessiner(f){
      const { P, el } = f, N = f.etroit, A = REVENU[P.acier], B = REVENU[P.acier === 'allie' ? 'nonallie' : 'allie'];
      // graphe des duretés, puis bandeau de la résilience (même axe des températures)
      const g = N ? { x: 46, y: 116, l: 300, h: 250 } : { x: 56, y: 66, l: 440, h: 200 };
      const gk = { x: g.x, y: g.y + g.h + 14, l: g.l, h: N ? 70 : 64 };
      const X = v => g.x + (v - 100) / 600 * g.l, Y = v => g.y + g.h - (v - 150) / 600 * g.h, Yk = k => gk.y + gk.h - k * gk.h;
      // zones : revenu bas, zone évitée, revenu haut (sur les deux cadres)
      [[150, 250, 'fl-green-soft', N ? 'bas' : 'revenu bas'], [250, 400, 'fl-amber-soft', 'évitée'], [500, 650, 'fl-green-soft', N ? 'haut' : 'revenu haut']].forEach(([a, b, c, lib]) => {
        el('rect', { x: X(a), y: g.y, width: X(b) - X(a), height: g.h, class: c });
        el('rect', { x: X(a), y: gk.y, width: X(b) - X(a), height: gk.h, class: c });
        T(f, (X(a) + X(b)) / 2, g.y + 16, lib, 'lab-muted', 'middle');
      });
      [200, 300, 400, 500, 600, 700].forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); T(f, g.x - 6, Y(v) + 4, nb(v, 0), 'lab-muted', 'end'); });
      [100, 200, 300, 400, 500, 600, 700].forEach(v => { [g, gk].forEach(c => el('line', { x1: X(v), y1: c.y, x2: X(v), y2: c.y + c.h, class: 'sk-grid' })); T(f, X(v), gk.y + gk.h + 16, nb(v, 0), 'lab-muted', 'middle'); });
      el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
      el('rect', { x: gk.x, y: gk.y, width: gk.l, height: gk.h, class: 'sk-axis', fill: 'none' });
      T(f, g.x, g.y - 8, 'dureté (HV)', 'lab-muted');
      T(f, gk.x + gk.l, gk.y + gk.h + 34, 'température de revenu (°C)', 'lab-muted', 'end');
      // correspondance Rockwell C, à droite (ordinateur)
      if(!N) [[238, 20], [302, 30], [392, 40], [513, 50], [697, 60]].forEach(([hv, c]) => { el('line', { x1: g.x + g.l, y1: Y(hv), x2: g.x + g.l + 5, y2: Y(hv), class: 'sk-axis' }); T(f, g.x + g.l + 8, Y(hv) + 4, c + ' HRC', 'lab-muted'); });
      // résilience (allure, échelle arbitraire) de l'acier choisi
      const qk = [];
      for(let t = 100; t <= 700; t += 5) qk.push([X(t), Yk(interp(A.kv, t))]);
      courbe(f, qk, 'sk-accent', 2, '6 4');
      T(f, gk.x + 6, gk.y + 16, N ? 'résilience (allure)' : 'résilience (allure, échelle arbitraire)', 'lab-accent');
      // duretés : l'autre acier en gris, l'acier choisi à l'encre du chapitre ; légende en haut à droite
      const q = tab => { const r = []; for(let t = 100; t <= 700; t += 5) r.push([X(t), Y(interp(tab, t))]); return r; };
      courbe(f, q(B.hv), 'sk-muted', 1.6);
      courbe(f, q(A.hv), 'sk-chap', 2.6);
      const lx = X(N ? 300 : 410);
      [[A, 'sk-chap', 'lab-chap lab-b', 2.6], [B, 'sk-muted', 'lab-muted', 1.6]].forEach(([S, c, cl, w], i) => {
        const y = g.y + 36 + 18 * i;
        el('line', { x1: lx, y1: y - 4, x2: lx + 18, y2: y - 4, class: c, 'stroke-width': w });
        T(f, lx + 24, y, N ? S.nom : S.nom + ' (' + S.milieu + ')', cl);
      });
      // point de fonctionnement
      const t = P.t, hv = interp(A.hv, t), x = X(t), y = Y(hv);
      el('line', { x1: x, y1: gk.y + gk.h, x2: x, y2: y, class: 'sk-dash' });
      el('line', { x1: g.x, y1: y, x2: x, y2: y, class: 'sk-dash' });
      el('circle', { cx: x, cy: y, r: 6, class: 'fl-chap' });
      // lecture
      const hvR = arrondi(hv, 5), rm = arrondi(3.2 * hv, 10), z = zoneRevenu(t);
      const l1 = 'Revenu à ' + nb(t, 0) + ' °C : ≈ ' + nb(hvR, 0) + ' HV' + enHRC(hv), l2 = 'Rm ≈ ' + nb(rm, 0) + ' MPa (estimation 3,2 × HV)';
      if(N){
        T(f, 12, 20, l1, 'lab-b lab-chap'); T(f, 12, 38, l2, 'lab-muted');
        T(f, 12, 56, z[0] + ' : ' + z[1], 'lab-muted'); T(f, 12, 74, usinabilite(hv), 'lab-muted');
      } else {
        T(f, 12, 20, l1 + ', ' + l2, 'lab-b lab-chap');
        T(f, 12, 40, z[0] + ' : ' + z[1] + ' ; ' + usinabilite(hv), 'lab-muted');
      }
      f.etat = { acier: P.acier, t, hv, rm };
      return {};
    }
  });

  /* ================= Pour aller plus loin — courbe TRC ================= */
  const TRC = {
    nonallie: { nom: 'acier non allié à 0,45 % C', ac3: 780, ac1: 725, ms: 340, feq: 0.43,
      F: { tn: 680, un: -0.05, tt: 770, tb: 620, d: 0.5 },
      P: { tn: 600, un: 0.15, tt: 710, tb: 500, d: 0.6 },
      B: { tn: 460, un: 0.35, tt: 530, tb: 345, d: 0.7 },
      hv: { M: 680, B: 400, F: 160, P: t => clamp(300 - 25 * lg(t), 210, 300) } },
    allie: { nom: 'acier faiblement allié Cr-Mo à 0,42 % C', ac3: 790, ac1: 740, ms: 320, feq: 0.45,
      F: { tn: 700, un: 1.9, tt: 780, tb: 640, d: 0.5 },
      P: { tn: 650, un: 2.3, tt: 720, tb: 580, d: 0.6 },
      B: { tn: 450, un: 1.0, tt: 560, tb: 325, d: 0.9 },
      hv: { M: 650, B: 430, F: 180, P: t => clamp(330 - 25 * lg(t), 260, 330) } }
  };
  const T0 = 850, TA = 20, LN85 = Math.log(780 / 480);       // austénitisation à 850 °C, milieu à 20 °C
  const tau = t85 => t85 / LN85;                               // refroidissement newtonien T(t) = 20 + 830 e^(−t/τ)
  const uRefr = (tt, Tc) => lg(tt * Math.log((T0 - TA) / (Tc - TA)));   // log10 de l'instant où l'on passe à Tc
  const uDebut = (D, Tc) => D.un + 1.2 * Math.pow((Tc - D.tn) / (Tc >= D.tn ? D.tt - D.tn : D.tn - D.tb), 2);
  function avance(D, tt){
    let m = 0;
    for(let Tc = D.tb; Tc <= D.tt; Tc += 2) m = Math.max(m, clamp((uRefr(tt, Tc) - uDebut(D, Tc)) / D.d, 0, 1));
    return m;
  }
  function constituants(S, t85){
    const tt = tau(t85), F = S.feq * avance(S.F, tt), Pe = (1 - F) * avance(S.P, tt), B = (1 - F - Pe) * avance(S.B, tt), M = Math.max(0, 1 - F - Pe - B);
    return { F, P: Pe, B, M, hv: F * S.hv.F + Pe * S.hv.P(t85) + B * S.hv.B + M * S.hv.M };
  }
  const milieu = t => t < 1.5 ? 'eau, peau ou petite pièce' : t < 10 ? 'huile, petite pièce' : t < 50 ? 'huile, cœur d\'une pièce épaisse' : t < 400 ? 'air' : 'four';
  const pc = x => Math.round(100 * x);
  const listeConst = c => [['ferrite', c.F], ['perlite', c.P], ['bainite', c.B], ['martensite', c.M]].filter(e => pc(e[1]) >= 1).map(e => e[0] + ' ' + pc(e[1]) + ' %');
  const REF = [[0.6, 'eau'], [5, 'huile'], [100, 'air'], [2000, 'four']];

  I.figure('tth-trc', {
    titre: 'Courbe TRC : constituants et dureté selon la vitesse de refroidissement',
    vue: [560, 410], vueEtroite: [360, 520],
    reglages: [
      { id: 'acier', type: 'choix', lib: 'Acier', options: [['nonallie', 'non allié, 0,45 % C'], ['allie', 'faiblement allié Cr-Mo, 0,42 % C']], val: 'nonallie' },
      { id: 'r', lib: 'Durée du refroidissement de 800 à 500 °C (t₈/₅)', min: -0.4, max: 3.3, pas: 0.01, val: 0.7, fmt: v => { const t = Math.pow(10, v); return nb(t, t < 10 ? 1 : 0) + ' s · ' + milieu(t); } }
    ],
    dessiner(f){
      const { P, el } = f, N = f.etroit, S = TRC[P.acier];
      const g = N ? { x: 44, y: 120, l: 272, h: 320 } : { x: 56, y: 66, l: 436, h: 270 };
      const G = cadre(f, g, { xmin: -0.5, xmax: 4.3, ymin: 0, ymax: 900, gx: [0, 1, 2, 3, 4], fx: v => ['1', '10', '100', '1 000', '10 000'][v], gy: [0, 200, 400, 600, 800], fy: v => nb(v, 0), ty: 'T (°C)', tx: N ? 'durée (s, échelle log)' : 'durée (s, échelle logarithmique)' });
      const pt = (u, Tc) => [G.Xc(u), G.Yc(Tc)];
      // domaine ferrite + perlite : à droite de l'enveloppe de début (ferrite puis perlite)
      const env = [];
      for(let Tc = S.P.tb; Tc <= S.F.tt; Tc += 2){ const a = Tc >= S.F.tb ? uDebut(S.F, Tc) : Infinity, b = Tc <= S.P.tt ? uDebut(S.P, Tc) : Infinity; env.push(pt(Math.min(a, b), Tc)); }
      el('polygon', { points: I.pts(env.concat([[g.x + g.l, G.Y(S.F.tt)], [g.x + g.l, G.Y(S.P.tb)]])), class: 'fl-amber-soft' });
      // domaine bainite : entre début et fin
      const bd = [], bf = [];
      for(let Tc = S.B.tb; Tc <= S.B.tt; Tc += 2){ bd.push(pt(uDebut(S.B, Tc), Tc)); bf.push(pt(uDebut(S.B, Tc) + S.B.d, Tc)); }
      el('polygon', { points: I.pts(bd.concat(bf.slice().reverse())), class: 'fl-accent2-soft' });
      courbe(f, env, 'sk-ink', 1.6);
      courbe(f, bd, 'sk-ink', 1.6);
      courbe(f, bf, 'sk-dash');
      // début de la perlite dans le domaine de la ferrite (pointillé) et fin de la perlite
      const pd = [], pf = [];
      for(let Tc = S.P.tb; Tc <= S.P.tt; Tc += 2){ pd.push(pt(uDebut(S.P, Tc), Tc)); pf.push(pt(uDebut(S.P, Tc) + S.P.d, Tc)); }
      courbe(f, pd, 'sk-dash');
      courbe(f, pf, 'sk-dash');
      // Ac3, Ac1, Ms
      [[S.ac3, 'Ac₃', 'sk-dash', -2], [S.ac1, 'Ac₁', 'sk-dash', 12], [S.ms, 'Ms', 'sk-accent', 4]].forEach(([v, lib, c, dy]) => {
        el('line', { x1: g.x, y1: G.Y(v), x2: g.x + g.l, y2: G.Y(v), class: c, 'stroke-width': c === 'sk-accent' ? 1.6 : null });
        T(f, g.x + g.l + 6, G.Y(v) + dy, lib, c === 'sk-accent' ? 'lab-accent' : 'lab-muted');
      });
      // lettres des domaines
      T(f, G.X(-0.35), G.Y(N ? 690 : 700), 'A', 'lab-b');
      T(f, G.X(S.F.un + 0.75), G.Y(S.F.tn + 22), 'F', 'lab-b');
      T(f, G.X(S.P.un + 0.45), G.Y(S.P.tn - 12), 'P', 'lab-b');
      T(f, G.X(S.B.un + 0.32), G.Y(S.B.tn - 18), 'B', 'lab-b');
      T(f, G.X(-0.35), G.Y(S.ms - 55), 'M', 'lab-b');
      // courbes de référence (grises) et courbe réglée
      const trace = (t85, Tbas) => { const tt = tau(t85), r = []; for(let Tc = T0 - 1; Tc >= Tbas; Tc -= 4){ const u = uRefr(tt, Tc); if(u >= -0.5 && u <= 4.3) r.push([G.X(u), G.Y(Tc)]); } return r; };
      REF.forEach(([t85, lib], i) => {
        const r = trace(t85, 100), c = constituants(S, t85);
        courbe(f, r, 'sk-muted', 1.3, '2 3');
        // étiquette masquée quand la courbe réglée passe dessus (sa lecture est en tête)
        if(!r.length || Math.abs(Math.log10(t85) - P.r) < 0.4) return;
        const fin = r[r.length - 1];
        T(f, fin[0] + 4, fin[1] + 16, N ? lib : lib + ' ' + nb(arrondi(c.hv, 10), 0), 'lab-muted', i === 3 ? 'end' : 'middle');
      });
      const t85 = Math.pow(10, P.r), c = constituants(S, t85);
      courbe(f, trace(t85, 40), 'sk-chap', 2.8);
      // lecture
      const l1 = 't₈/₅ ≈ ' + nb(t85, t85 < 10 ? 1 : 0) + ' s (' + milieu(t85) + ')', l2 = 'dureté ≈ ' + nb(arrondi(c.hv, 10), 0) + ' HV' + enHRC(c.hv), lc = listeConst(c);
      if(N){
        T(f, 12, 20, l1, 'lab-b lab-chap'); T(f, 12, 38, l2, 'lab-b lab-chap');
        T(f, 12, 56, lc.slice(0, 2).join(' · '), 'lab-muted'); if(lc.length > 2) T(f, 12, 74, lc.slice(2).join(' · '), 'lab-muted');
      } else {
        T(f, 12, 20, l1 + ' : ' + l2, 'lab-b lab-chap');
        T(f, 12, 40, lc.join(' · '), 'lab-muted');
        T(f, g.x, g.y + g.h + 54, 'pointillés : eau, huile, air, four, avec la dureté finale en HV', 'lab-muted');
      }
      f.etat = { acier: P.acier, t85, c };
      return {};
    }
  });
})();
