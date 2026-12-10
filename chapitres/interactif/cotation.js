/* ===== Cotation et spécification GPS (cotation, préfixe cota) =====
   Schémas interactifs du cours (§3 : opérations, extraction et association au critère minimax ; §6 : position
   des intervalles de tolérance d'un ajustement, valeurs de l'ISO 286 ; §7 : exigence de l'enveloppe, flèche
   admise selon la taille locale ; §9 : zones de forme, d'orientation et de position du même profil ;
   §10 : battement radial lu au comparateur) et simulateur « Lire et contrôler une spécification » (drawCota) :
   tableau d'analyse d'une spécification par zone de tolérance (présentation des épreuves : éléments non idéaux,
   éléments idéaux, type, conformité) rempli pour douze spécifications, contrôle d'une pièce à la machine à
   mesurer (association des références, défauts de forme, d'orientation et de position), groupe de trous et
   zone composée, ajustement et exigence de l'enveloppe (nature de l'ajustement d'après les cotes, puis une paire
   de pièces réalisées : tailles locales conformes, arbre cintré, assemblage possible ou non, avec ou sans Ⓔ).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');

  /* ---------- symboles des caractéristiques (tracés dans un carré de 20 × 20) ---------- */
  const SYM = {
    rectitude: 'M3 10 H17',
    planeite: 'M4 15 L8 5 H17 L13 15 Z',
    circularite: 'M16 10 A6 6 0 1 1 4 10 A6 6 0 1 1 16 10',
    cylindricite: 'M14.5 10 A4.5 4.5 0 1 1 5.5 10 A4.5 4.5 0 1 1 14.5 10 M3 17 L10 3 M10 17 L17 3',
    parallelisme: 'M3 16 L9 4 M10 16 L16 4',
    perpendicularite: 'M10 4 V16 M3 16 H17',
    localisation: 'M15 10 A5 5 0 1 1 5 10 A5 5 0 1 1 15 10 M1.5 10 H18.5 M10 1.5 V18.5',
    coaxialite: 'M13 10 A3 3 0 1 1 7 10 A3 3 0 1 1 13 10 M17 10 A7 7 0 1 1 3 10 A7 7 0 1 1 17 10',
    symetrie: 'M5 5.5 H15 M2 10 H18 M5 14.5 H15',
    battement: 'M4 17 L15 4 M15 4 L9.6 6 M15 4 L13.7 9.6',
    battementTotal: 'M2 17 H13 M2 17 L10 5 M10 5 L5.3 7 M10 5 L9.1 9.7 M8 17 L16 5 M16 5 L11.3 7 M16 5 L15.1 9.7'
  };
  I.symGPS = SYM;
  // triangle de référence (sommet sur la surface, vers l'intérieur selon dx, dy) et sa lettre
  function triangleSVG(f, x, y, dx, dy, lettre){
    const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, px = -uy, py = ux, L = 9;
    f.el('polygon', { points: I.pts([[x - px * 6, y - py * 6], [x + px * 6, y + py * 6], [x - ux * L, y - uy * L]]), class: 'fl-ink' });
    f.el('line', { x1: x - ux * L, y1: y - uy * L, x2: x - ux * (L + 6), y2: y - uy * (L + 6), class: 'sk-ink', 'stroke-width': 1.1 });
    const bx = x - ux * (L + 15) - 9, by = y - uy * (L + 15) - 9;
    f.el('rect', { x: bx, y: by, width: 18, height: 18, class: 'sk-ink fl-paper', 'stroke-width': 1.1 });
    I.texte(f.svg, bx + 9, by + 13.6, lettre, { class: 'lab-b', 'text-anchor': 'middle' });
  }

  /* ---------- outils de calcul : zone minimale (minimax), droite des moindres carrés ---------- */
  // largeur minimale d'une bande « verticale » contenant les points (x, z) : la pente optimale est celle d'un couple de points
  function zoneMini(p){
    let best = { w: Infinity, b: 0, c: 0 };
    const essai = b => { let mx = -Infinity, mn = Infinity; p.forEach(([x, z]) => { const r = z - b * x; if(r > mx) mx = r; if(r < mn) mn = r; }); if(mx - mn < best.w) best = { w: mx - mn, b, c: mn }; };
    essai(0);
    for(let i = 0; i < p.length; i++) for(let j = i + 1; j < p.length; j++) if(p[j][0] !== p[i][0]) essai((p[j][1] - p[i][1]) / (p[j][0] - p[i][0]));
    return best;   // bande entre z = c + b x et z = c + w + b x
  }
  function moindresCarres(p){
    const n = p.length, sx = p.reduce((a, q) => a + q[0], 0), sz = p.reduce((a, q) => a + q[1], 0), sxx = p.reduce((a, q) => a + q[0] * q[0], 0), sxz = p.reduce((a, q) => a + q[0] * q[1], 0);
    const b = (n * sxz - sx * sz) / (n * sxx - sx * sx || 1), a = (sz - b * sx) / n;
    const r = p.map(([x, z]) => z - a - b * x);
    return { a, b, w: Math.max(...r) - Math.min(...r) };
  }
  // droite tangente du côté extérieur à la matière (sous les points), minimisant l'écart maximal
  function tangenteDessous(p){
    let best = null;
    for(let i = 0; i < p.length; i++) for(let j = i + 1; j < p.length; j++){
      const b = (p[j][1] - p[i][1]) / (p[j][0] - p[i][0]), c = p[i][1] - b * p[i][0];
      if(p.some(([x, z]) => z < c + b * x - 1e-9)) continue;
      const e = Math.max(...p.map(([x, z]) => z - c - b * x));
      if(!best || e < best.e) best = { b, c, e };
    }
    return best || { b: 0, c: Math.min(...p.map(q => q[1])), e: 0 };
  }
  I.gps = { zoneMini, moindresCarres, tangenteDessous };

  /* ================= Schémas du cours ================= */

  /* §3 — extraction (n points) et association (minimax ou moindres carrés) sur une génératrice */
  const profil = x => 4 * Math.sin(2 * Math.PI * 1.3 * x / 100) + 2.5 * Math.sin(2 * Math.PI * 3.7 * x / 100 + 1) + 1.2 * Math.sin(2 * Math.PI * 9 * x / 100 + 2) + 0.03 * x;
  const vrai = zoneMini(Array.from({ length: 401 }, (_, k) => [k / 4, profil(k / 4)])).w;
  I.figure('cota-operations', {
    titre: 'Extraire puis associer : le défaut mesuré dépend des points palpés et du critère',
    vue: [560, 300], vueEtroite: [360, 330],
    reglages: [
      { id: 'n', lib: 'Nombre de points extraits', min: 3, max: 40, pas: 1, val: 6, fmt: v => nb(v, 0) },
      { id: 'crit', lib: 'Critère d\'association', type: 'choix', options: [['minimax', 'minimax (zone minimale)'], ['mc', 'moindres carrés']], val: 'minimax' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, x0 = N ? 30 : 40, x1 = f.W - (N ? 20 : 30), ym = (f.H + 60) / 2, s = (f.H - 120) / 20;
      const X = x => x0 + (x1 - x0) * x / 100, Z = z => ym - s * (z - 1.5);
      const q = []; for(let i = 0; i <= 200; i++){ const x = i / 2; q.push([X(x), Z(profil(x))]); }
      el('polyline', { points: I.pts(q), class: 'sk-ink', fill: 'none', 'stroke-width': 2 });
      const pts = Array.from({ length: P.n }, (_, k) => { const x = 100 * (k + 0.5) / P.n; return [x, profil(x)]; });
      const mm = zoneMini(pts), mc = moindresCarres(pts);
      if(P.crit === 'minimax'){
        const l = (c) => el('line', { x1: X(0), y1: Z(c), x2: X(100), y2: Z(c + mm.b * 100), class: 'sk-accent2', 'stroke-width': 1.6 });
        el('polygon', { points: I.pts([[X(0), Z(mm.c)], [X(100), Z(mm.c + mm.b * 100)], [X(100), Z(mm.c + mm.w + mm.b * 100)], [X(0), Z(mm.c + mm.w)]]), class: 'fl-accent2-soft' });
        l(mm.c); l(mm.c + mm.w);
      } else {
        const r = pts.map(([x, z]) => z - mc.a - mc.b * x), lo = Math.min(...r), hi = Math.max(...r);
        el('polygon', { points: I.pts([[X(0), Z(mc.a + lo)], [X(100), Z(mc.a + lo + mc.b * 100)], [X(100), Z(mc.a + hi + mc.b * 100)], [X(0), Z(mc.a + hi)]]), class: 'fl-amber-soft' });
        el('line', { x1: X(0), y1: Z(mc.a), x2: X(100), y2: Z(mc.a + mc.b * 100), class: 'sk-amber', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      }
      pts.forEach(([x, z]) => el('circle', { cx: X(x), cy: Z(z), r: 4.5, class: 'fl-accent' }));
      const w = P.crit === 'minimax' ? mm.w : mc.w;
      texte(f.svg, 12, 22, (N ? 'défaut évalué ' : 'défaut évalué sur les points extraits : ') + nb(w, 1) + ' µm' + (N ? '' : ' (minimax : ' + nb(mm.w, 1) + ' ; moindres carrés : ' + nb(mc.w, 1) + ')'), { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'défaut vrai ' : 'défaut vrai de la ligne (extraction très dense, minimax) : ') + nb(vrai, 1) + ' µm' + (w < vrai - 0.3 ? (N ? ' : sous-estimé' : ' : trop peu de points, le défaut est sous-estimé') : ''), { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — ajustements : intervalles de l'alésage H7 et de l'arbre (ISO 286), jeu ou serrage */
  const ISO = {   // IT6, IT7 ; écarts fondamentaux des arbres (es pour f, g, h ; ei pour k, n, p), en µm
    8: { it6: 9, it7: 15, f: -13, g: -5, h: 0, k: 1, n: 10, p: 15 },
    25: { it6: 13, it7: 21, f: -20, g: -7, h: 0, k: 2, n: 15, p: 22 },
    40: { it6: 16, it7: 25, f: -25, g: -9, h: 0, k: 2, n: 17, p: 26 },
    100: { it6: 22, it7: 35, f: -36, g: -12, h: 0, k: 3, n: 23, p: 37 }
  };
  function arbre(d, ajust){
    const t = ISO[d], l = ajust[0], q = ajust.slice(1), it = q === '7' ? t.it7 : t.it6;
    if('fgh'.includes(l)){ const es = t[l]; return { es, ei: es - it }; }
    const ei = t[l]; return { es: ei + it, ei };
  }
  I.figure('cota-ajustement', {
    titre: 'Ajustements : positions des intervalles de tolérance de l\'alésage et de l\'arbre',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [
      { id: 'd', lib: 'Diamètre nominal', type: 'choix', options: [['8', '8 mm'], ['25', '25 mm'], ['40', '40 mm'], ['100', '100 mm']], val: '25' },
      { id: 'a', lib: 'Ajustement', type: 'choix', options: [['f7', 'H7/f7'], ['g6', 'H7/g6'], ['h6', 'H7/h6'], ['k6', 'H7/k6'], ['n6', 'H7/n6'], ['p6', 'H7/p6']], val: 'g6' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, d = +P.d, t = ISO[d], H = { ES: t.it7, EI: 0 }, a = arbre(d, P.a);
      const m = Math.max(30, Math.ceil((Math.max(Math.abs(a.ei), Math.abs(a.es), H.ES) + 8) / 10) * 10), vmin = -m, vmax = m, y0 = 70, y1 = f.H - 26, Y = v => y1 - (v - vmin) / (vmax - vmin) * (y1 - y0);
      const x0 = N ? 44 : 60, xz = f.W - 20;
      el('line', { x1: x0, y1: Y(0), x2: xz, y2: Y(0), class: 'sk-ink', 'stroke-width': 2 });
      texte(f.svg, xz, Y(0) - 6, 'ligne zéro : Ø ' + d, { class: 'lab-b', 'text-anchor': 'end' });
      for(let v = Math.ceil(vmin / (m > 50 ? 20 : 10)) * (m > 50 ? 20 : 10); v <= vmax; v += (m > 50 ? 20 : 10)){ el('line', { x1: x0 - 4, y1: Y(v), x2: x0, y2: Y(v), class: 'sk-axis' }); texte(f.svg, x0 - 6, Y(v) + 4, moins(String(v)), { class: 'lab-muted', 'text-anchor': 'end' }); }
      texte(f.svg, x0 - 6, y0 - 10, 'µm', { class: 'lab-muted', 'text-anchor': 'end' });
      const bw = N ? 70 : 90, xa = x0 + (N ? 30 : 60), xb = xa + bw + (N ? 40 : 70);
      el('rect', { x: xa, y: Y(H.ES), width: bw, height: Y(H.EI) - Y(H.ES), class: 'fl-accent2-soft sk-accent2', 'stroke-width': 1.6 });
      texte(f.svg, xa + bw / 2, Y(H.ES) - 8, 'alésage H7', { class: 'lab-accent2', 'text-anchor': 'middle' });
      el('rect', { x: xb, y: Y(a.es), width: bw, height: Y(a.ei) - Y(a.es), class: 'fl-chap sk-chap', 'stroke-width': 1.6, opacity: 0.35 });
      el('rect', { x: xb, y: Y(a.es), width: bw, height: Y(a.ei) - Y(a.es), class: 'sk-chap', fill: 'none', 'stroke-width': 1.6 });
      texte(f.svg, xb + bw / 2, Y(Math.max(a.es, 0)) - 8, 'arbre ' + P.a, { class: 'lab-chap', 'text-anchor': 'middle' });
      [[H.ES, xa + bw + 4], [H.EI, xa + bw + 4]].forEach(([v, x]) => texte(f.svg, x, Y(v) + 4, (v > 0 ? '+' : '') + moins(String(v)), { class: 'lab-muted' }));
      [[a.es, xb + bw + 4], [a.ei, xb + bw + 4]].forEach(([v, x]) => texte(f.svg, x, Y(v) + 4, (v > 0 ? '+' : '') + moins(String(v)), { class: 'lab-muted' }));
      const Jmax = H.ES - a.ei, Jmin = H.EI - a.es;
      // jeu maximal (alésage maxi − arbre mini, noir) et jeu minimal (alésage mini − arbre maxi, rouge ; négatif : serrage)
      const xm = (xa + bw + xb) / 2, fl2 = (x, v1, v2, cl, m2) => { el('line', { x1: x, y1: Y(v1), x2: x, y2: Y(v2), class: cl, 'stroke-width': 1.4, 'marker-start': m2, 'marker-end': m2 }); };
      const court = (v1, v2) => Math.abs(Y(v1) - Y(v2)) < 18;
      fl2(xm - 8, H.ES, a.ei, 'sk-ink', court(H.ES, a.ei) ? null : 'url(#sk-arrow-ink)'); fl2(xm + 8, H.EI, a.es, 'sk-accent', court(H.EI, a.es) ? null : 'url(#sk-arrow-accent)');
      if(!N){ texte(f.svg, xm - 14, Y((H.ES + a.ei) / 2) + 4, 'J max', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, xm + 14, Y((H.EI + a.es) / 2) + 4, Jmin >= 0 ? 'J min' : 'serrage', { class: 'lab-accent' }); }
      const nature = Jmin >= 0 ? 'avec jeu' : Jmax <= 0 ? 'avec serrage' : 'incertain';
      texte(f.svg, 12, 22, 'H7/' + P.a + ' sur Ø ' + d + ' : ajustement ' + nature, { class: 'lab-b' });
      texte(f.svg, 12, 40, Jmin >= 0 ? 'jeu de ' + Jmin + ' à ' + Jmax + ' µm' : Jmax <= 0 ? 'serrage de ' + (-Jmax) + ' à ' + (-Jmin) + ' µm' : 'jeu maximal ' + Jmax + ' µm, serrage maximal ' + (-Jmin) + ' µm', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — exigence de l'enveloppe : arbre Ø 20 (−0,007 ; −0,020), flèche admise = 19,993 − taille locale */
  I.figure('cota-enveloppe', {
    titre: 'Exigence de l\'enveloppe : la forme parfaite est exigée au maximum de matière',
    vue: [560, 300], vueEtroite: [360, 420],
    reglages: [
      { id: 'd', lib: 'Taille locale de l\'arbre', min: 19.975, max: 19.995, pas: 0.001, val: 19.985, fmt: v => nb(v, 3) + ' mm' },
      { id: 'fl', lib: 'Flèche (cintrage) de l\'arbre', min: 0, max: 20, pas: 0.5, val: 6, fmt: v => nb(v, 1) + ' µm' },
      { id: 'e', lib: 'Spécification', type: 'choix', options: [['avec', 'avec Ⓔ'], ['sans', 'sans Ⓔ']], val: 'avec' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, MMC = 19.993, LMC = 19.980, d = P.d, fl = P.fl / 1000;
      const tailleOk = d <= MMC + 1e-9 && d >= LMC - 1e-9, envOk = d + fl <= MMC + 1e-9, ok = tailleOk && (P.e === 'sans' || envOk);
      // arbre exagéré dans l'enveloppe (cylindre parfait Ø 19,993, placé au mieux) : rayons et flèche à la même échelle
      const g = N ? { x: 20, y: 70, l: f.W - 40, h: 150 } : { x: 20, y: 80, l: 270, h: 170 }, cy = g.y + g.h / 2, K = 1800, E = v => (v - 19.95) * K / 2, cf = fl * K;
      const ce = cy - cf / 2;
      el('line', { x1: g.x, y1: ce - E(MMC), x2: g.x + g.l, y2: ce - E(MMC), class: 'sk-accent2', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      el('line', { x1: g.x, y1: ce + E(MMC), x2: g.x + g.l, y2: ce + E(MMC), class: 'sk-accent2', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      if(!N) texte(f.svg, g.x + g.l, ce - E(MMC) - 6, 'enveloppe Ø 19,993', { class: 'lab-accent2', 'text-anchor': 'end' });
      const haut = [], bas = [];
      for(let i = 0; i <= 60; i++){ const u = i / 60, x = g.x + g.l * u, c = cf * Math.sin(Math.PI * u); haut.push([x, cy - c - E(d)]); bas.push([x, cy - c + E(d)]); }
      el('polygon', { points: I.pts(haut.concat(bas.slice().reverse())), class: ok ? 'fl-green-soft' : 'fl-accent-soft' });
      el('polyline', { points: I.pts(haut), class: ok ? 'sk-green' : 'sk-accent', fill: 'none', 'stroke-width': 2 });
      el('polyline', { points: I.pts(bas), class: ok ? 'sk-green' : 'sk-accent', fill: 'none', 'stroke-width': 2 });
      // graphe : flèche admise en fonction de la taille locale
      const h = N ? { x: 50, y: 250, l: f.W - 70, h: 130 } : { x: 340, y: 80, l: f.W - 360, h: 170 };
      const X = v => h.x + h.l * (v - 19.975) / 0.020, Y = v => h.y + h.h - h.h * v / 20;
      el('line', { x1: h.x, y1: h.y + h.h, x2: h.x + h.l, y2: h.y + h.h, class: 'sk-axis' }); el('line', { x1: h.x, y1: h.y + h.h, x2: h.x, y2: h.y - 4, class: 'sk-axis' });
      el('polygon', { points: I.pts([[X(LMC), Y(0)], [X(MMC), Y(0)], [X(LMC), Y(13)]]), class: 'fl-green-soft' });
      el('line', { x1: X(LMC), y1: Y(13), x2: X(MMC), y2: Y(0), class: 'sk-green', 'stroke-width': 1.6 });
      [19.975, 19.98, 19.985, 19.99, 19.995].forEach(v => texte(f.svg, X(v), h.y + h.h + 16, nb(v, 3), { class: 'lab-muted', 'text-anchor': 'middle' }));
      [0, 10, 20].forEach(v => texte(f.svg, h.x - 4, Y(v) + 4, String(v), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, h.x + 4, h.y - 8, 'flèche admise (µm)', { class: 'lab-muted' });
      el('circle', { cx: X(Math.min(19.995, Math.max(19.975, d))), cy: Y(Math.min(20, P.fl)), r: 6, class: ok ? 'fl-green' : 'fl-accent' });
      texte(f.svg, 12, 22, ok ? 'arbre conforme' + (P.e === 'avec' ? ' : il entre dans l\'enveloppe parfaite' : '') : !tailleOk ? 'non conforme : taille locale hors tolérance' : 'non conforme à Ⓔ : taille + flèche dépasse 19,993', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.e === 'avec' ? (N ? 'flèche admise ' : 'flèche admise à cette taille : ') + nb(Math.max(0, 1000 * (MMC - d)), 1) + ' µm' : (N ? 'sans Ⓔ : forme non limitée' : 'sans Ⓔ : seules les tailles locales comptent, l\'assemblage n\'est pas garanti'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — même profil, trois zones : forme (libre), orientation (parallèle à A), position (centrée à 50 de A) */
  const ondulation = x => 3 * Math.sin(2 * Math.PI * 1.2 * x / 100 + 0.4) + 1.5 * Math.sin(2 * Math.PI * 3.1 * x / 100);
  I.figure('cota-zones', {
    titre: 'Forme, orientation, position : de plus en plus de contraintes sur la zone',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [
      { id: 'z', lib: 'Zone', type: 'choix', options: [['forme', 'planéité (forme)'], ['orient', 'parallélisme à A'], ['pos', 'localisation à 50 de A']], val: 'orient' },
      { id: 'i', lib: 'Inclinaison de la face (sur 100 mm)', min: -20, max: 20, pas: 0.5, val: 6, fmt: v => moins(nb(v, 1)) + ' µm' },
      { id: 'o', lib: 'Décalage de hauteur par rapport à 50', min: -30, max: 30, pas: 0.5, val: 8, fmt: v => moins(nb(v, 1)) + ' µm' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, x0 = N ? 30 : 50, x1 = f.W - (N ? 90 : 80), ya = f.H - 40, yn = 140, s = 2.6;
      const X = x => x0 + (x1 - x0) * x / 100, Z = z => yn - s * z;     // z : écart à la cote 50 (µm)
      const z = x => P.o + P.i * (x - 50) / 100 + ondulation(x);
      const pts = Array.from({ length: 101 }, (_, k) => [k, z(k)]);
      // pièce (coupe) et référence A
      const prof = pts.map(([x, v]) => [X(x), Z(v)]);
      el('polygon', { points: I.pts([[X(0), ya]].concat(prof, [[X(100), ya]])), class: 'fl-soft' });
      el('polyline', { points: I.pts(prof), class: 'sk-ink', fill: 'none', 'stroke-width': 2 });
      el('line', { x1: X(0), y1: ya, x2: X(100), y2: ya, class: 'sk-ink', 'stroke-width': 2 });
      triangleSVG(f, X(20), ya, 0, -1, 'A');
      el('line', { x1: X(0), y1: Z(0), x2: X(100), y2: Z(0), class: 'sk-dash' });
      texte(f.svg, X(100) + 6, Z(0) + 4, '50', { class: 'lab-muted' });
      const mm = zoneMini(pts), zmax = Math.max(...pts.map(q => q[1])), zmin = Math.min(...pts.map(q => q[1])), dF = mm.w, dO = zmax - zmin, dP = 2 * Math.max(Math.abs(zmax), Math.abs(zmin));
      let c1, c2, b = 0;
      if(P.z === 'forme'){ c1 = mm.c; c2 = mm.c + mm.w; b = mm.b; }
      else if(P.z === 'orient'){ c1 = zmin; c2 = zmax; }
      else { c1 = -dP / 2; c2 = dP / 2; }
      const ZB = (c, x) => Z(c + b * x);
      el('polygon', { points: I.pts([[X(0), ZB(c1, 0)], [X(100), ZB(c1, 100)], [X(100), ZB(c2, 100)], [X(0), ZB(c2, 0)]]), class: P.z === 'forme' ? 'fl-green-soft' : P.z === 'orient' ? 'fl-amber-soft' : 'fl-accent2-soft' });
      [c1, c2].forEach(c => el('line', { x1: X(0), y1: ZB(c, 0), x2: X(100), y2: ZB(c, 100), class: P.z === 'forme' ? 'sk-green' : P.z === 'orient' ? 'sk-amber' : 'sk-accent2', 'stroke-width': 1.6 }));
      const w = P.z === 'forme' ? dF : P.z === 'orient' ? dO : dP;
      el('line', { x1: X(100) + 14, y1: ZB(c1, 100), x2: X(100) + 14, y2: ZB(c2, 100), class: 'sk-axis', 'marker-start': 'url(#sk-arrow-ink)', 'marker-end': 'url(#sk-arrow-ink)' });
      texte(f.svg, X(100) + 20, (ZB(c1, 100) + ZB(c2, 100)) / 2 + 4, nb(w, 1) + ' µm', { class: 'lab-b' });
      texte(f.svg, 12, 22, (N ? '' : 'défauts du même profil : ') + 'forme ' + nb(dF, 1) + ' ≤ orientation ' + nb(dO, 1) + ' ≤ position ' + nb(dP, 1) + ' µm', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.z === 'forme' ? (N ? 'zone libre' : 'zone libre en orientation et en position : l\'inclinaison n\'y change rien') : P.z === 'orient' ? (N ? 'zone parallèle à A, libre en hauteur' : 'zone parallèle à A, libre en hauteur : le décalage n\'y change rien') : (N ? 'zone centrée à 50 de A' : 'zone parallèle à A et centrée à 50 de A (cote encadrée) : tout compte'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §10 — battement radial : lecture du comparateur pendant un tour, e cos θ + o cos 2θ */
  I.figure('cota-battement', {
    titre: 'Battement radial : la lecture du comparateur pendant un tour autour de l\'axe A-B',
    vue: [560, 300], vueEtroite: [360, 420],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'e', lib: 'Excentration de la portée', min: 0, max: 20, pas: 0.5, val: 12, fmt: v => nb(v, 1) + ' µm' },
      { id: 'o', lib: 'Ovalisation (en rayon)', min: 0, max: 10, pas: 0.5, val: 4, fmt: v => nb(v, 1) + ' µm' },
      { id: 't', lib: 'Tolérance de battement t', min: 10, max: 50, pas: 1, val: 30, fmt: v => nb(v, 0) + ' µm' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = (f.t * 1.2) % (2 * Math.PI), lec = a => P.e * Math.cos(a) + P.o * Math.cos(2 * a);
      let mx = -Infinity, mn = Infinity; for(let i = 0; i < 720; i++){ const v = lec(i * Math.PI / 360); if(v > mx) mx = v; if(v < mn) mn = v; }
      const bt = mx - mn, ok = bt <= P.t;
      // section exagérée tournant autour de A-B (croix)
      const cx = N ? f.W / 2 - 50 : 150, cy = N ? 160 : 165, R0 = 70, k = 2.2;
      const q = []; for(let i = 0; i <= 120; i++){ const a = 2 * Math.PI * i / 120, r = R0 + k * lec(a - th) ; q.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); }
      el('polygon', { points: I.pts(q), class: 'fl-soft sk-ink', 'stroke-width': 2 });
      el('line', { x1: cx - 10, y1: cy, x2: cx + 10, y2: cy, class: 'sk-ink' }); el('line', { x1: cx, y1: cy - 10, x2: cx, y2: cy + 10, class: 'sk-ink' });
      texte(f.svg, cx + 12, cy + 18, 'A-B', { class: 'lab-muted' });
      const rc = R0 + k * lec(-th);
      el('line', { x1: cx + rc, y1: cy, x2: cx + rc + 50, y2: cy, class: 'sk-accent', 'stroke-width': 3 });
      el('rect', { x: cx + rc + 50, y: cy - 16, width: 26, height: 32, class: 'fl-paper sk-accent', 'stroke-width': 1.6 });
      texte(f.svg, cx + rc + 63, cy - 22, 'comparateur', { class: 'lab-accent', 'text-anchor': 'middle' });
      // lecture en fonction de l'angle
      const g = N ? { x: 40, y: 280, l: f.W - 60, h: 110 } : { x: 330, y: 80, l: f.W - 350, h: 170 };
      const X = a => g.x + g.l * a / (2 * Math.PI), Y = v => g.y + g.h / 2 - v * (g.h / 2 - 6) / 25;
      el('line', { x1: g.x, y1: Y(0), x2: g.x + g.l, y2: Y(0), class: 'sk-axis' }); el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-muted', fill: 'none', 'stroke-width': 1 });
      const c = []; for(let i = 0; i <= 180; i++){ const a = 2 * Math.PI * i / 180; c.push([X(a), Y(lec(a))]); }
      el('polyline', { points: I.pts(c), class: 'sk-chap', fill: 'none', 'stroke-width': 2.2 });
      el('line', { x1: g.x, y1: Y(mx), x2: g.x + g.l, y2: Y(mx), class: 'sk-dash' }); el('line', { x1: g.x, y1: Y(mn), x2: g.x + g.l, y2: Y(mn), class: 'sk-dash' });
      el('circle', { cx: X(th), cy: Y(lec(th)), r: 5, class: 'fl-accent' });
      texte(f.svg, g.x, g.y - 8, 'lecture (µm) sur un tour', { class: 'lab-muted' });
      texte(f.svg, 12, 22, 'battement lu ' + nb(bt, 1) + ' µm ' + (ok ? '≤ ' : '> ') + nb(P.t, 0) + ' µm : ' + (ok ? 'conforme' : 'non conforme'), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'excentration seule : 2e = ' + nb(2 * P.e, 0) + ' µm' : 'avec la seule excentration, on lirait 2e = ' + nb(2 * P.e, 0) + ' µm ; le battement cumule défaut de position et défaut de forme', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cota-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'lire';
    const P = {};
    const CTRL = { lire: ['spec', 'def'], controle: ['forme', 'incl', 'dec', 'defA', 'npts', 'tir'], groupe: ['dx', 'dy', 'rot', 'disp', 'T', 'libre', 'tir'], ajust: ['es', 'arb', 'fle', 'ale', 'env'] };
    const TOUS = ['spec', 'def', 'forme', 'incl', 'dec', 'defA', 'npts', 'tir', 'dx', 'dy', 'rot', 'disp', 'T', 'libre', 'es', 'arb', 'fle', 'ale', 'env'];
    const PLANA = 'Plan A : plan tangent à la face inférieure, du côté extérieur à la matière, qui minimise l\'écart maximal.';
    const AB = 'Droite commune A-B : axe de deux cylindres coaxiaux associés en même temps aux portées A et B (cylindres circonscrits de diamètre minimal).';
    // spécifications : pièce, symbole, cases du cadre, type, éléments non idéaux et idéaux, vue d'interprétation
    const SPECS = [
      { piece: 'support', nom: 'Planéité de la face inférieure', sym: 'planeite', c: ['0,02'], t: 0.02, type: 'forme', carac: 'planéité', vue: 'forme', cible: 'A',
        tol: ['unique', 'Surface réelle de la face inférieure : élément intégral, plan nominal.'], ref: null, rs: null,
        zone: ['simple', 'Volume compris entre deux plans parallèles distants de 0,02 mm.', 'Aucune : zone libre en orientation et en position.'] },
      { piece: 'support', nom: 'Parallélisme de la face supérieure par rapport à A', sym: 'parallelisme', c: ['0,05', 'A'], t: 0.05, type: 'orientation', carac: 'parallélisme', vue: 'orient', cible: 'haut',
        tol: ['unique', 'Surface réelle de la face supérieure : élément intégral.'], ref: ['unique', 'Surface réelle de la face inférieure, désignée par le triangle A.'], rs: ['simple', PLANA],
        zone: ['simple', 'Volume compris entre deux plans parallèles distants de 0,05 mm.', 'Orientation : plans parallèles au plan A. Position libre.'] },
      { piece: 'support', nom: 'Perpendicularité de la face latérale par rapport à A', sym: 'perpendicularite', c: ['0,04', 'A'], t: 0.04, type: 'orientation', carac: 'perpendicularité', vue: 'perp', cible: 'B',
        tol: ['unique', 'Surface réelle de la face latérale gauche : élément intégral.'], ref: ['unique', 'Surface réelle de la face inférieure (A).'], rs: ['simple', PLANA],
        zone: ['simple', 'Volume compris entre deux plans parallèles distants de 0,04 mm.', 'Orientation : plans perpendiculaires au plan A. Position libre.'] },
      { piece: 'support', nom: 'Localisation de la face supérieure par rapport à A', sym: 'localisation', c: ['0,1', 'A'], t: 0.1, type: 'position', carac: 'localisation', vue: 'pos', cible: 'haut',
        tol: ['unique', 'Surface réelle de la face supérieure : élément intégral.'], ref: ['unique', 'Surface réelle de la face inférieure (A).'], rs: ['simple', PLANA],
        zone: ['simple', 'Volume compris entre deux plans parallèles distants de 0,1 mm.', 'Orientation : parallèles à A. Position : plan médian à 70 mm de A (cote encadrée, théoriquement exacte).'] },
      { piece: 'support', nom: 'Localisation de l\'axe de l\'alésage par rapport à A | B', sym: 'localisation', c: ['Ø 0,05', 'A', 'B'], t: 0.05, type: 'position', carac: 'localisation', vue: 'axe', cible: 'alesage', dia: true,
        tol: ['unique', 'Ligne médiane (axe réel) de l\'alésage Ø 30 : élément dérivé, car le cadre est attaché à la cote du diamètre.'], ref: ['multiples', 'Surfaces réelles de la face inférieure (A) et de la face latérale (B).'],
        rs: ['système', 'Système A | B : plan A tangent à la face inférieure (primaire), puis plan B tangent à la face latérale et perpendiculaire à A (secondaire).'],
        zone: ['simple', 'Volume intérieur à un cylindre de diamètre 0,05 mm.', 'Orientation : axe perpendiculaire au plan de la vue (parallèle à A et à B). Position : à 40 mm de A et à 60 mm de B (cotes encadrées).'] },
      { piece: 'support', nom: 'Cylindricité de l\'alésage', sym: 'cylindricite', c: ['0,01'], t: 0.01, type: 'forme', carac: 'cylindricité', vue: 'cyl', cible: 'alesage',
        tol: ['unique', 'Surface réelle de l\'alésage : élément intégral, cylindre nominal.'], ref: null, rs: null,
        zone: ['simple', 'Volume compris entre deux cylindres coaxiaux dont les rayons diffèrent de 0,01 mm.', 'Aucune : zone libre en orientation et en position.'] },
      { piece: 'arbre', nom: 'Circularité de la portée A', sym: 'circularite', c: ['0,008'], t: 0.008, type: 'forme', carac: 'circularité', vue: 'circ', cible: 'portA',
        tol: ['unique', 'Surface réelle de la portée A ; dans chaque section droite, la ligne réelle.'], ref: null, rs: null,
        zone: ['simple', 'Dans chaque section droite, surface comprise entre deux cercles concentriques dont les rayons diffèrent de 0,008 mm.', 'Aucune : centre libre dans chaque section.'] },
      { piece: 'arbre', nom: 'Coaxialité de la portée Ø 30 par rapport à A-B', sym: 'coaxialite', c: ['Ø 0,02', 'A-B'], t: 0.02, type: 'position', carac: 'coaxialité', vue: 'coax', cible: 'centre', dia: true,
        tol: ['unique', 'Ligne médiane (axe réel) de la portée Ø 30 : élément dérivé.'], ref: ['multiples', 'Surfaces réelles des deux portées de roulement A et B.'], rs: ['commune', AB],
        zone: ['simple', 'Volume intérieur à un cylindre de diamètre 0,02 mm.', 'Position : axe du cylindre confondu avec la droite A-B.'] },
      { piece: 'arbre', nom: 'Battement simple radial de la portée Ø 30', sym: 'battement', c: ['0,03', 'A-B'], t: 0.03, type: 'battement', carac: 'battement simple radial', vue: 'batt', cible: 'centre',
        tol: ['unique', 'Surface réelle de la portée Ø 30 ; dans chaque section droite, la ligne réelle.'], ref: ['multiples', 'Surfaces réelles des portées A et B.'], rs: ['commune', AB],
        zone: ['simple', 'Dans chaque section droite, surface comprise entre deux cercles concentriques dont les rayons diffèrent de 0,03 mm.', 'Position : cercles centrés sur la droite A-B, dans un plan perpendiculaire à A-B.'] },
      { piece: 'arbre', nom: 'Battement total radial de la portée Ø 30', sym: 'battementTotal', c: ['0,04', 'A-B'], t: 0.04, type: 'battement', carac: 'battement total radial', vue: 'battT', cible: 'centre',
        tol: ['unique', 'Surface réelle de toute la portée Ø 30 : élément intégral.'], ref: ['multiples', 'Surfaces réelles des portées A et B.'], rs: ['commune', AB],
        zone: ['simple', 'Volume compris entre deux cylindres coaxiaux dont les rayons diffèrent de 0,04 mm.', 'Position : cylindres d\'axe confondu avec la droite A-B.'] },
      { piece: 'arbre', nom: 'Symétrie de la rainure de clavette par rapport à C', sym: 'symetrie', c: ['0,04', 'C'], t: 0.04, type: 'position', carac: 'symétrie', vue: 'sym', cible: 'rainure',
        tol: ['unique', 'Surface médiane de la rainure : élément dérivé de ses deux flancs.'], ref: ['unique', 'Surface réelle de la portée Ø 30, désignée par le triangle C.'], rs: ['simple', 'Droite C : axe du plus petit cylindre circonscrit à la portée.'],
        zone: ['simple', 'Volume compris entre deux plans parallèles distants de 0,04 mm.', 'Position : plans symétriques par rapport à un plan contenant l\'axe C ; libres en rotation autour de C.'] },
      { piece: 'plaque', nom: 'Localisation du groupe de quatre trous par rapport à A | B | C', sym: 'localisation', c: ['Ø 0,5', 'A', 'B', 'C'], t: 0.5, type: 'position', carac: 'localisation', vue: 'groupe', cible: 'trous', dia: true,
        tol: ['groupe', 'Les quatre lignes médianes (axes réels) des trous 4 × Ø 9 : éléments dérivés.'], ref: ['multiples', 'Surfaces réelles de la face d\'appui (A), du bord gauche (B) et du bord inférieur (C).'],
        rs: ['système', 'Système A | B | C : plan A (primaire), plan B perpendiculaire à A (secondaire), plan C perpendiculaire à A et à B (tertiaire).'],
        zone: ['composée', 'Quatre cylindres de diamètre 0,5 mm, en position théoriquement exacte les uns par rapport aux autres.', 'Orientation : axes perpendiculaires à A. Position : par rapport à B et à C, aux cotes encadrées 15 et 50, 12 et 26.'] }
    ];
    const TYPES = ['forme', 'orientation', 'position', 'battement'];

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const sp = SPECS[P.spec];
      $('def-val').textContent = nb(P.def * sp.t, 3) + ' mm (' + nb(100 * P.def, 0) + ' % de t)';
      $('forme-val').textContent = nb(P.forme, 1) + ' µm'; $('incl-val').textContent = moins(nb(P.incl, 1)) + ' µm'; $('dec-val').textContent = moins(nb(P.dec, 1)) + ' µm'; $('defA-val').textContent = nb(P.defA, 1) + ' µm';
      $('npts-val').textContent = nb(P.npts, 0); $('tir-val').textContent = nb(P.tir, 0);
      $('dx-val').textContent = moins(nb(P.dx, 0)) + ' µm'; $('dy-val').textContent = moins(nb(P.dy, 0)) + ' µm'; $('rot-val').textContent = moins(nb(P.rot, 1)) + ' mrad'; $('disp-val').textContent = nb(P.disp, 0) + ' µm';
      $('T-val').textContent = 'Ø ' + nb(P.T, 2) + ' mm'; $('libre-val').textContent = P.libre ? 'A seulement' : 'A | B | C';
      if($('es-val')){
        $('es-val').textContent = (P.es > 0 ? '+' : '') + moins(nb(P.es, 0)) + ' µm'; $('arb-val').textContent = nb(20 + P.arb / 1000, 3) + ' mm';
        $('fle-val').textContent = nb(P.fle, 0) + ' µm'; $('ale-val').textContent = nb(20 + P.ale / 1000, 3) + ' mm'; $('env-val').textContent = P.env ? 'avec Ⓔ' : 'sans Ⓔ';
      }
    }
    function visibles(){
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      const tab = $('tableau'); if(tab) tab.style.display = mode === 'lire' ? '' : 'none';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras, base) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'middle'; ctx.fillText(s, x, y); };
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, 2 * Math.PI); ctx.fill(); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    const axeTrait = [10, 3, 2, 3];
    // pseudo-aléa reproductible (tirage)
    const alea = graine => { let s = (graine * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

    /* ---------- cadre, triangle de référence, cote encadrée (toile) ---------- */
    function cadre(ctx, C, x, y, sp, coul){
      const h = 22; let cx = x;
      ctx.lineWidth = 1.2; ctx.strokeStyle = coul || C.ink; ctx.fillStyle = C.paper;
      ctx.fillRect(cx, y, 24, h); ctx.strokeRect(cx + 0.5, y + 0.5, 24, h);
      ctx.save(); ctx.translate(cx + 2, y + 1); ctx.strokeStyle = coul || C.ink; ctx.lineWidth = 1.4; ctx.stroke(new Path2D(I.symGPS[sp.sym])); ctx.restore(); cx += 24;
      ctx.font = '600 13px ' + POL;
      sp.c.forEach(s => { const w = Math.max(22, ctx.measureText(s).width + 12); ctx.fillStyle = C.paper; ctx.fillRect(cx, y, w, h); ctx.strokeStyle = coul || C.ink; ctx.strokeRect(cx + 0.5, y + 0.5, w, h); txt(ctx, s, cx + w / 2, y + h / 2 + 1, coul || C.ink, 'center', 13, true); cx += w; });
      return cx;
    }
    function triangle(ctx, C, x, y, dx, dy, lettre){
      const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, px = -uy, py = ux;
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(x - px * 6, y - py * 6); ctx.lineTo(x + px * 6, y + py * 6); ctx.lineTo(x - ux * 9, y - uy * 9); ctx.closePath(); ctx.fill();
      ligne(ctx, [[x - ux * 9, y - uy * 9], [x - ux * 15, y - uy * 15]], C.ink, 1.1);
      const bx = x - ux * 24 - 9, by = y - uy * 24 - 9; ctx.fillStyle = C.paper; ctx.fillRect(bx, by, 18, 18); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.1; ctx.strokeRect(bx + 0.5, by + 0.5, 18, 18);
      txt(ctx, lettre, bx + 9, by + 10, C.ink, 'center', 13, true);
    }
    function coteEncadree(ctx, C, x1, y1, x2, y2, val, dec){
      const mx = (x1 + x2) / 2 + (dec ? dec[0] : 0), my = (y1 + y2) / 2 + (dec ? dec[1] : 0);
      ligne(ctx, [[x1, y1], [x2, y2]], C.ink, 1);
      I.fleche(ctx, mx, my, x1, y1, C.ink, 1, 6); I.fleche(ctx, mx, my, x2, y2, C.ink, 1, 6);
      ctx.font = '600 13px ' + POL; const w = ctx.measureText(val).width + 8; ctx.fillStyle = C.paper; ctx.fillRect(mx - w / 2, my - 9, w, 18); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(mx - w / 2 + 0.5, my - 8.5, w, 18);
      txt(ctx, val, mx, my + 1, C.ink, 'center', 13, true);
    }
    // ligne ondulée « réelle » entre deux points (amplitude a en pixels, du côté u)
    const onde = (k, graine) => { const r = alea(graine); const ph = [r() * 6, r() * 6, r() * 6]; return u => 0.55 * Math.sin(2 * Math.PI * 1.1 * u + ph[0]) + 0.3 * Math.sin(2 * Math.PI * 2.7 * u + ph[1]) + 0.15 * Math.sin(2 * Math.PI * 6.3 * u + ph[2]); };

    /* ---------- dessins de définition des trois pièces ---------- */
    function dessinPiece(T, b, sp){
      const { ctx, C } = T, chap = T.chap, hl = C.accent, rf = C.accent2;
      if(sp.piece === 'support'){
        const s = Math.max(0.35, Math.min((b.l - 100) / 120, (b.h - 140) / 70)), ox = b.x + 66, ytop = b.y + Math.min(104, Math.max(64, b.h - 70 * s - 60)), oy = ytop + 70 * s, X = x => ox + s * x, Y = y => oy - s * y;
        ctx.fillStyle = C.paper; ctx.fillRect(X(0), Y(70), 120 * s, 70 * s);
        ligne(ctx, [[X(0), Y(0)], [X(120), Y(0)], [X(120), Y(70)], [X(0), Y(70)], [X(0), Y(0)]], C.ink, 2);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(60), Y(40), 15 * s, 0, 2 * Math.PI); ctx.stroke();
        ligne(ctx, [[X(60) - 20 * s, Y(40)], [X(60) + 20 * s, Y(40)]], C.muted, 1, axeTrait); ligne(ctx, [[X(60), Y(40) - 20 * s], [X(60), Y(40) + 20 * s]], C.muted, 1, axeTrait);
        if(sp.cible === 'A') ligne(ctx, [[X(0), Y(0)], [X(120), Y(0)]], hl, 4);
        if(sp.cible === 'haut') ligne(ctx, [[X(0), Y(70)], [X(120), Y(70)]], hl, 4);
        if(sp.cible === 'B') ligne(ctx, [[X(0), Y(0)], [X(0), Y(70)]], hl, 4);
        if(sp.cible === 'alesage'){ ctx.strokeStyle = hl; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X(60), Y(40), 15 * s, 0, 2 * Math.PI); ctx.stroke(); }
        triangle(ctx, C, X(100), Y(0), 0, -1, 'A');
        if(sp.c.includes('B')) triangle(ctx, C, X(0), Y(58), 1, 0, 'B');
        // cadre au-dessus de la pièce (au-dessous pour la face A) et ligne de repère jusqu'à l'élément
        let cx0 = X(18), cy = ytop - 58, ax, ay;
        if(sp.cible === 'A'){ cx0 = b.x + 4; ax = X(32); ay = Y(0); }
        else if(sp.cible === 'haut'){ ax = X(32); ay = Y(70); }
        else if(sp.cible === 'B'){ cx0 = b.x + 4; ax = X(0); ay = Y(40); }
        else { ax = X(60) + 15 * s * Math.cos(2.3); ay = Y(40) - 15 * s * Math.sin(2.3); }
        const fin = cadre(ctx, C, cx0, cy, sp, hl);
        if(sp.vue === 'axe') txt(ctx, 'Ø 30', fin + 8, cy + 11, C.ink, 'left', 13, true);
        const lx = cx0 + 12, ly = cy + 22;
        if(sp.cible === 'A'){ ligne(ctx, [[lx, ly], [lx, Y(0) + 16]], hl, 1.2); I.fleche(ctx, lx, Y(0) + 16, ax, ay, hl, 1.2, 8); }
        else { const coude = Math.min(ay - 14, ly + 18); ligne(ctx, [[lx, ly], [lx, coude]], hl, 1.2); I.fleche(ctx, lx, coude, ax, ay, hl, 1.2, 8); }
        if(sp.vue === 'pos') coteEncadree(ctx, C, X(134), Y(0), X(134), Y(70), '70');
        if(sp.vue === 'axe'){ coteEncadree(ctx, C, X(-14), Y(0), X(-14), Y(40), '40'); coteEncadree(ctx, C, X(0), Y(-16), X(60), Y(-16), '60'); }
      }
      if(sp.piece === 'arbre'){
        const s = Math.max(0.35, Math.min((b.l - 40) / 150, (b.h - 150) / 36)), ox = b.x + 20, cy = b.y + 8 + 22 + 48 + 15 * s, X = x => ox + s * x, R = r => s * r;
        const seg = [[0, 35, 10], [35, 115, 15], [115, 150, 10]];
        ctx.fillStyle = C.paper; seg.forEach(([a, z, r]) => ctx.fillRect(X(a), cy - R(r), X(z) - X(a), 2 * R(r)));
        const contour = [[X(0), cy - R(10)], [X(35), cy - R(10)], [X(35), cy - R(15)], [X(115), cy - R(15)], [X(115), cy - R(10)], [X(150), cy - R(10)], [X(150), cy + R(10)], [X(115), cy + R(10)], [X(115), cy + R(15)], [X(35), cy + R(15)], [X(35), cy + R(10)], [X(0), cy + R(10)], [X(0), cy - R(10)]];
        ligne(ctx, contour, C.ink, 2);
        // rainure de clavette (vue de dessus du méplat : rectangle à bouts ronds)
        ctx.strokeStyle = sp.cible === 'rainure' ? hl : C.ink; ctx.lineWidth = sp.cible === 'rainure' ? 3 : 1.6; ctx.beginPath(); const ry = cy - R(4), rh = R(8);
        ctx.moveTo(X(60), ry); ctx.lineTo(X(90), ry); ctx.arc(X(90), cy, rh / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(X(60), cy + R(4)); ctx.arc(X(60), cy, rh / 2, Math.PI / 2, 3 * Math.PI / 2); ctx.stroke();
        ligne(ctx, [[X(-6), cy], [X(156), cy]], C.muted, 1, axeTrait);
        if(sp.cible === 'portA') ligne(ctx, [[X(0), cy - R(10)], [X(35), cy - R(10)]], hl, 4), ligne(ctx, [[X(0), cy + R(10)], [X(35), cy + R(10)]], hl, 4);
        if(sp.cible === 'centre') ligne(ctx, [[X(35), cy - R(15)], [X(115), cy - R(15)]], hl, 4), ligne(ctx, [[X(35), cy + R(15)], [X(115), cy + R(15)]], hl, 4);
        // cotes de diamètre des portées et triangles dans leur prolongement (références : axes)
        const coteD = (x, r, nom, lettre) => { ligne(ctx, [[x, cy - R(r)], [x, cy + R(r)]], C.ink, 1); I.fleche(ctx, x, cy, x, cy - R(r), C.ink, 1, 6); I.fleche(ctx, x, cy, x, cy + R(r), C.ink, 1, 6);
          txt(ctx, nom, x + 4, cy + R(r) + 30, C.ink, 'center', 12, true); if(lettre) triangle(ctx, C, x, cy + R(r) + 3, 0, -1, lettre); };
        if(sp.c.includes('A-B')){ coteD(X(17), 10, '', 'A'); coteD(X(133), 10, '', 'B'); }
        if(sp.c.includes('C')) coteD(X(105), 15, '', 'C');
        const cy0 = b.y + 8, fin = cadre(ctx, C, X(40), cy0, sp, hl);
        let ax = X(75), ay = cy - R(15);
        // circularité : la flèche touche le contour de la portée, à l'écart de toute ligne de cote (élément intégral)
        if(sp.cible === 'portA'){ ax = X(10); ay = cy - R(10); }
        // élément dérivé (axe, plan médian) : la ligne de repère prolonge la ligne de cote de la taille
        if(sp.vue === 'coax' || sp.vue === 'sym'){
          const xd = sp.vue === 'coax' ? X(95) : X(75), rd = sp.vue === 'coax' ? 15 : 4;
          ligne(ctx, [[xd, cy - R(rd)], [xd, cy + R(rd)]], C.ink, 1); I.fleche(ctx, xd, cy, xd, cy - R(rd), C.ink, 1, 6); I.fleche(ctx, xd, cy, xd, cy + R(rd), C.ink, 1, 6);
          txt(ctx, sp.vue === 'coax' ? 'Ø 30' : '8', xd + 6, cy + R(rd) + 14, C.ink, 'left', 13, true);
          ligne(ctx, [[X(40) + 12, cy0 + 22], [X(40) + 12, cy0 + 36], [xd, cy0 + 36]], hl, 1.2); I.fleche(ctx, xd, cy0 + 36, xd, cy - R(rd) - 1, hl, 1.2, 8);
        } else { ligne(ctx, [[X(40) + 12, cy0 + 22], [X(40) + 12, cy0 + 40]], hl, 1.2); I.fleche(ctx, X(40) + 12, cy0 + 40, ax, ay, hl, 1.2, 8); }
      }
      if(sp.piece === 'plaque'){
        const serre = b.h < 300, s = Math.max(0.3, Math.min((b.l - 110) / 80, (b.h - (serre ? 110 : 160)) / 50)), ox = b.x + 60, ytop = b.y + (serre ? 64 : 112), oy = ytop + 50 * s, X = x => ox + s * x, Y = y => oy - s * y;
        ctx.fillStyle = C.paper; ctx.fillRect(X(0), Y(50), 80 * s, 50 * s); ligne(ctx, [[X(0), Y(0)], [X(80), Y(0)], [X(80), Y(50)], [X(0), Y(50)], [X(0), Y(0)]], C.ink, 2);
        [[15, 12], [65, 12], [15, 38], [65, 38]].forEach(([x, y]) => { ctx.strokeStyle = hl; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(x), Y(y), 4.5 * s, 0, 2 * Math.PI); ctx.stroke(); ligne(ctx, [[X(x) - 8 * s, Y(y)], [X(x) + 8 * s, Y(y)]], C.muted, 1, axeTrait); ligne(ctx, [[X(x), Y(y) - 8 * s], [X(x), Y(y) + 8 * s]], C.muted, 1, axeTrait); });
        triangle(ctx, C, X(0), Y(25), 1, 0, 'B'); triangle(ctx, C, X(40), Y(0), 0, -1, 'C');
        const yc = Y(50) - 18;
        if(!serre){
          coteEncadree(ctx, C, X(0), yc, X(15), yc, '15', [0, 0]); coteEncadree(ctx, C, X(15), yc, X(65), yc, '50');
          ligne(ctx, [[X(0), Y(50) - 2], [X(0), yc - 4]], C.ink, 0.8); ligne(ctx, [[X(15), Y(38)], [X(15), yc - 4]], C.ink, 0.8); ligne(ctx, [[X(65), Y(38)], [X(65), yc - 4]], C.ink, 0.8);
          coteEncadree(ctx, C, X(92), Y(0), X(92), Y(12), '12'); coteEncadree(ctx, C, X(92), Y(12), X(92), Y(38), '26');
        }
        const cy0 = b.y + 24, fin = cadre(ctx, C, X(28), cy0, sp, hl); txt(ctx, '4 × Ø 9', X(28), cy0 - 12, C.ink, 'left', 13, true);
        I.fleche(ctx, X(28) + 12, cy0 + 22, X(65) - 3.2 * s, Y(38) - 3.2 * s, hl, 1.2, 8);
        txt(ctx, serre ? 'A : face d\'appui ; cotes : voir le tableau' : 'A : face d\'appui (sous la plaque)', b.x + 4, Y(0) + 40, C.muted, 'left', 12);
      }
    }

    /* ---------- schéma d'interprétation (écarts très exagérés) ---------- */
    function interpretation(T, g, sp, k){
      const { ctx, C } = T, ok = k <= 1 + 1e-9, cz = ok ? C.green : C.accent, zf = (c) => { ctx.fillStyle = c; ctx.globalAlpha = 0.16; }, zr = () => { ctx.globalAlpha = 1; };
      const Wz = 34, a = k * Wz, f = onde(0, 7 + P.spec), L = g.l - 60, x0 = g.x + 30;
      txt(ctx, 'interprétation (écarts exagérés)', g.x, g.y + 4, C.muted, 'left', 12);
      const zone2 = (pts1, pts2, c) => { zf(c); ctx.beginPath(); pts1.concat(pts2.slice().reverse()).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); zr(); ligne(ctx, pts1, c, 1.6); ligne(ctx, pts2, c, 1.6); };
      const largeurZ = (x, y1, y2, lab) => { I.fleche(ctx, x, (y1 + y2) / 2, x, y1, C.ink, 1, 6); I.fleche(ctx, x, (y1 + y2) / 2, x, y2, C.ink, 1, 6); if(lab) txt(ctx, lab, x + 6, (y1 + y2) / 2, C.ink, 'left', 12, true); };
      const N = 80, U = Array.from({ length: N + 1 }, (_, i) => i / N);
      if(['forme', 'orient', 'pos'].includes(sp.vue)){
        const ya = g.y + g.h - 40, yn = g.y + g.h * 0.42;
        // face A réelle et plan A tangent (référence spécifiée)
        const fa = onde(0, 3), A = U.map(u => [x0 + L * u, ya + 4 * fa(u)]), base = Math.max(...A.map(p => p[1]));
        if(sp.vue !== 'forme'){ ligne(ctx, A, C.ink, 2); ligne(ctx, [[x0 - 10, base], [x0 + L + 10, base]], C.accent2, 1.6, [6, 4]); txt(ctx, 'plan A (tangent)', x0 + L + 10, base + 14, C.accent2, 'right', 12, true); }
        let prof, c1, c2;
        if(sp.vue === 'forme'){
          // profil incliné (la zone de forme est libre en orientation) ; ondulation mise à l'échelle : zone minimale = a
          const pente = -0.12, w0 = I.gps.zoneMini(U.map(u => [x0 + L * u, f(u)])).w || 1;
          const q = U.map(u => [x0 + L * u, yn + pente * L * u + a * f(u) / w0]);
          const mm = I.gps.zoneMini(q); prof = q;
          const mil = mm.c + mm.w / 2, b = mm.b;
          c1 = U.map(u => { const x = x0 + L * u; return [x, mil - Wz / 2 + b * x]; }); c2 = U.map(u => { const x = x0 + L * u; return [x, mil + Wz / 2 + b * x]; });
          zone2(c1, c2, cz); ligne(ctx, prof, C.ink, 2.2); largeurZ(x0 + L + 18, c1[N][1], c2[N][1], 't');
          txt(ctx, 'zone libre : elle suit l\'inclinaison du plan', g.x, g.y + g.h - 8, C.muted, 'left', 12);
        } else {
          const tilt = sp.vue === 'pos' ? 0.35 : 0.6, off = sp.vue === 'pos' ? 0.25 : 0;
          // écart par rapport à la direction de A (et à la position nominale pour la localisation), normalisé
          const brut = U.map(u => tilt * (u - 0.5) + 0.5 * f(u) + off), mx = Math.max(...brut), mn = Math.min(...brut);
          const norm = sp.vue === 'pos' ? 2 * Math.max(Math.abs(mx), Math.abs(mn)) : (mx - mn);
          prof = U.map((u, i) => [x0 + L * u, yn - brut[i] * a / norm]);
          const centre = sp.vue === 'pos' ? yn : yn - (mx + mn) / 2 * a / norm;
          c1 = [[x0 - 10, centre - Wz / 2], [x0 + L + 10, centre - Wz / 2]]; c2 = [[x0 - 10, centre + Wz / 2], [x0 + L + 10, centre + Wz / 2]];
          zone2(c1, c2, cz); ligne(ctx, prof, C.ink, 2.2); largeurZ(x0 + L + 22, centre - Wz / 2, centre + Wz / 2, 't');
          if(sp.vue === 'pos'){ ligne(ctx, [[x0 - 10, yn], [x0 + L + 10, yn]], C.muted, 1, axeTrait); coteEncadree(ctx, C, x0 + 20, base, x0 + 20, yn, '70'); txt(ctx, 'zone parallèle à A, centrée à 70 de A', g.x, g.y + g.h - 8, C.muted, 'left', 12); }
          else txt(ctx, 'zone parallèle à A, libre en hauteur', g.x, g.y + g.h - 8, C.muted, 'left', 12);
        }
      }
      if(sp.vue === 'perp'){
        const ya = g.y + g.h - 40, xb = g.x + g.l * 0.45, H = g.h - 90, fa = onde(0, 3);
        const A = U.map(u => [g.x + 20 + (g.l - 40) * u, ya + 4 * fa(u)]), base = Math.max(...A.map(p => p[1]));
        ligne(ctx, A, C.ink, 2); ligne(ctx, [[g.x + 10, base], [g.x + g.l - 10, base]], C.accent2, 1.6, [6, 4]); txt(ctx, 'plan A (tangent)', g.x + g.l - 10, base + 14, C.accent2, 'right', 12, true);
        const brut = U.map(u => 0.6 * (u - 0.5) + 0.5 * f(u)), mx = Math.max(...brut), mn = Math.min(...brut);
        const prof = U.map((u, i) => [xb + (brut[i] - (mx + mn) / 2) * a / (mx - mn), base - 10 - H * u]);
        const c1 = [[xb - Wz / 2, base - 4], [xb - Wz / 2, base - H - 16]], c2 = [[xb + Wz / 2, base - 4], [xb + Wz / 2, base - H - 16]];
        zone2(c1, c2, cz); ligne(ctx, prof, C.ink, 2.2);
        I.fleche(ctx, xb, base - H - 24, xb - Wz / 2, base - H - 24, C.ink, 1, 6); I.fleche(ctx, xb, base - H - 24, xb + Wz / 2, base - H - 24, C.ink, 1, 6); txt(ctx, 't', xb + Wz / 2 + 6, base - H - 24, C.ink, 'left', 12, true);
        txt(ctx, 'zone perpendiculaire à A, libre en position', g.x, g.y + g.h - 8, C.muted, 'left', 12);
      }
      if(sp.vue === 'axe' || sp.vue === 'coax'){
        if(sp.vue === 'axe'){
          const xb = g.x + 40, ya = g.y + g.h - 34, tx = g.x + g.l * 0.62, ty = g.y + g.h * 0.42, dc = Math.min(70, (ya - ty) * 0.6);
          ligne(ctx, [[xb, ya + 10], [xb, g.y + 30]], C.accent2, 1.6, [6, 4]); ligne(ctx, [[xb - 10, ya], [g.x + g.l - 10, ya]], C.accent2, 1.6, [6, 4]);
          txt(ctx, 'A', g.x + g.l - 14, ya + 14, C.accent2, 'right', 13, true); txt(ctx, 'B', xb + 8, g.y + 34, C.accent2, 'left', 13, true);
          coteEncadree(ctx, C, tx + dc, ya, tx + dc, ty, '40'); coteEncadree(ctx, C, xb, ty + dc, tx, ty + dc, '60');
          ligne(ctx, [[tx, ty], [tx + dc, ty]], C.muted, 1, [3, 3]); ligne(ctx, [[tx, ty], [tx, ty + dc]], C.muted, 1, [3, 3]);
          const Rz = Math.min(2.2 * Wz, g.h * 0.2); zf(cz); ctx.beginPath(); ctx.arc(tx, ty, Rz, 0, 2 * Math.PI); ctx.fill(); zr(); ctx.strokeStyle = cz; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(tx, ty, Rz, 0, 2 * Math.PI); ctx.stroke();
          // axe réel vu de bout : points des sections successives
          const r = alea(5), dirs = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0.6 * Math.cos(0.7 + 1.6 * t) + 0.15 * r(), 0.6 * Math.sin(0.7 + 1.6 * t) + 0.15 * r()]; });
          const m = Math.max(...dirs.map(d => Math.hypot(d[0], d[1])));
          const ax = dirs.map(([u, v]) => [tx + u / m * k * Rz, ty + v / m * k * Rz]);
          ligne(ctx, ax, C.ink, 2); ax.forEach(p => point(ctx, p[0], p[1], C.ink, 2.6));
          txt(ctx, 'zone : cylindre Ø t vu de bout, à la position théorique', g.x, g.y + g.h - 8, C.muted, 'left', 12);
        } else {
          const cy = g.y + g.h * 0.5, xa = g.x + 30, xb2 = g.x + g.l - 30;
          ligne(ctx, [[xa - 10, cy], [xb2 + 10, cy]], C.accent2, 1.6, axeTrait); txt(ctx, 'droite A-B', xa - 10, cy - 14, C.accent2, 'left', 12, true);
          const z1 = U.map(u => [xa + (xb2 - xa) * (0.2 + 0.6 * u), cy - Wz / 2]), z2 = U.map(u => [xa + (xb2 - xa) * (0.2 + 0.6 * u), cy + Wz / 2]);
          zone2(z1, z2, cz);
          const brut = U.map(u => 0.7 * Math.sin(Math.PI * u) + 0.3 * f(u)), m = Math.max(...brut.map(Math.abs));
          ligne(ctx, U.map((u, i) => [xa + (xb2 - xa) * (0.2 + 0.6 * u), cy - brut[i] / m * a / 2]), C.ink, 2.2);
          largeurZ(xa + (xb2 - xa) * 0.8 + 16, cy - Wz / 2, cy + Wz / 2, 'Ø t');
          txt(ctx, 'axe réel de la portée dans le cylindre Ø t d\'axe A-B', g.x, g.y + g.h - 8, C.muted, 'left', 12);
        }
      }
      if(['cyl', 'circ', 'batt'].includes(sp.vue)){
        const cx = g.x + g.l / 2, cy = g.y + g.h / 2 + 4, R0 = Math.min(g.l, g.h) * 0.3;
        // profil réel : excentré (battement) ou de centre libre (forme), écart radial total a
        const e = sp.vue === 'batt' ? 0.6 : 0, prof = th => e * Math.cos(th) + (1 - e) * 0.5 * (Math.cos(3 * th + 0.5) * 0.7 + Math.cos(2 * th) * 0.3);
        let mx = -Infinity, mn = Infinity; for(let i = 0; i < 360; i++){ const v = prof(i * Math.PI / 180); mx = Math.max(mx, v); mn = Math.min(mn, v); }
        const sc = a / (mx - mn), rmil = R0 - (mx + mn) / 2 * sc;
        const zc = sp.vue === 'batt' ? [cx, cy] : [cx, cy];
        const r1 = sp.vue === 'batt' ? R0 + (mx + mn) / 2 * sc - Wz / 2 : R0 - Wz / 2, r2 = r1 + Wz;
        zf(cz); ctx.beginPath(); ctx.arc(zc[0], zc[1], r2, 0, 2 * Math.PI); ctx.arc(zc[0], zc[1], r1, 0, 2 * Math.PI, true); ctx.fill(); zr();
        ctx.strokeStyle = cz; ctx.lineWidth = 1.6; [r1, r2].forEach(r => { ctx.beginPath(); ctx.arc(zc[0], zc[1], r, 0, 2 * Math.PI); ctx.stroke(); });
        const q = []; for(let i = 0; i <= 180; i++){ const th = 2 * Math.PI * i / 180, r = (sp.vue === 'batt' ? R0 : rmil) + prof(th) * sc; q.push([cx + r * Math.cos(th), cy - r * Math.sin(th)]); }
        ligne(ctx, q, C.ink, 2.2);
        ligne(ctx, [[cx - 10, cy], [cx + 10, cy]], sp.vue === 'batt' ? C.accent2 : C.muted, 1.4); ligne(ctx, [[cx, cy - 10], [cx, cy + 10]], sp.vue === 'batt' ? C.accent2 : C.muted, 1.4);
        if(sp.vue === 'batt') txt(ctx, 'A-B', cx + 12, cy + 14, C.accent2, 'left', 12, true);
        const c45 = Math.SQRT1_2, xm = cx + (r1 + r2) / 2 * c45, ymq = cy - (r1 + r2) / 2 * c45; I.fleche(ctx, xm, ymq, cx + r1 * c45, cy - r1 * c45, C.ink, 1, 6); I.fleche(ctx, xm, ymq, cx + r2 * c45, cy - r2 * c45, C.ink, 1, 6); txt(ctx, 't', cx + r2 * c45 + 6, cy - r2 * c45 - 6, C.ink, 'left', 12, true);
        txt(ctx, sp.vue === 'batt' ? 'dans chaque section : couronne centrée sur A-B' : sp.vue === 'circ' ? 'dans chaque section : couronne de centre libre' : 'deux cylindres coaxiaux libres (section)', g.x, g.y + g.h - 8, C.muted, 'left', 12);
      }
      if(sp.vue === 'battT'){
        const cy = g.y + g.h * 0.5, xa = g.x + 40, xz = g.x + g.l - 30, R0 = g.h * 0.26;
        ligne(ctx, [[xa - 20, cy], [xz + 10, cy]], C.accent2, 1.6, axeTrait); txt(ctx, 'A-B', xz + 10, cy - 14, C.accent2, 'right', 12, true);
        const prof = (u, cote) => (0.5 * (u - 0.5) + 0.35 * f(u) * cote + 0.25 * cote);
        let mx = -Infinity, mn = Infinity; [1, -1].forEach(cote => U.forEach(u => { const v = prof(u, cote); mx = Math.max(mx, v); mn = Math.min(mn, v); }));
        const sc = a / (mx - mn), rm = R0 - (mx + mn) / 2 * sc;
        [1, -1].forEach(cote => { const z1 = [[xa, cy - cote * (R0 - Wz / 2)], [xz, cy - cote * (R0 - Wz / 2)]], z2 = [[xa, cy - cote * (R0 + Wz / 2)], [xz, cy - cote * (R0 + Wz / 2)]]; zone2(z1, z2, cz);
          ligne(ctx, U.map(u => [xa + (xz - xa) * u, cy - cote * (rm + prof(u, cote) * sc)]), C.ink, 2.2); });
        largeurZ(xz + 14, cy - R0 + Wz / 2, cy - R0 - Wz / 2, 't');
        txt(ctx, 'deux cylindres coaxiaux à A-B, sur toute la portée', g.x, g.y + g.h - 8, C.muted, 'left', 12);
      }
      if(sp.vue === 'sym'){
        const cx = g.x + g.l / 2, cy = g.y + g.h / 2 + 30, R0 = Math.min(g.l, g.h) * 0.3, lr = R0 * 0.5, pr = R0 * 0.45;
        // rainure décalée de dec et inclinée : plan médian réel
        const dec = k * Wz / 2 * 0.7, inc = k * Wz / 2 * 0.3, xh = cx + dec + inc, xb = cx + dec - inc, yh = cy - R0 - 6, yb = cy - R0 + pr;
        ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(cx, cy, R0, 0, 2 * Math.PI); ctx.fill();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath();
        const a0 = Math.asin(Math.min(0.99, (lr / 2 + Math.abs(dec)) / R0));
        ctx.arc(cx, cy, R0, -Math.PI / 2 + a0, 3 * Math.PI / 2 - a0); ctx.stroke();
        ligne(ctx, [[xh - lr / 2, cy - Math.sqrt(R0 * R0 - Math.pow(xh - lr / 2 - cx, 2))], [xb - lr / 2, yb], [xb + lr / 2, yb], [xh + lr / 2, cy - Math.sqrt(R0 * R0 - Math.pow(xh + lr / 2 - cx, 2))]], C.ink, 2);
        ligne(ctx, [[cx, cy + R0 + 10], [cx, yh - 24]], C.accent2, 1.6, axeTrait); txt(ctx, 'plan contenant l\'axe C', cx + 6, cy + R0 + 18, C.accent2, 'left', 12, true);
        point(ctx, cx, cy, C.accent2, 3);
        zf(cz); ctx.fillRect(cx - Wz / 2, yh - 14, Wz, yb - yh + 20); zr(); ligne(ctx, [[cx - Wz / 2, yh - 14], [cx - Wz / 2, yb + 6]], cz, 1.6); ligne(ctx, [[cx + Wz / 2, yh - 14], [cx + Wz / 2, yb + 6]], cz, 1.6);
        ligne(ctx, [[xh, yh - 10], [xb, yb + 4]], C.ink, 2.4, [5, 3]); txt(ctx, 'plan médian réel', cx + Wz / 2 + 8, yh - 18, C.ink, 'left', 12);
        I.fleche(ctx, cx, yh - 24, cx - Wz / 2, yh - 24, C.ink, 1, 6); I.fleche(ctx, cx, yh - 24, cx + Wz / 2, yh - 24, C.ink, 1, 6); txt(ctx, 't', cx - Wz / 2 - 6, yh - 24, C.ink, 'right', 12, true);
        txt(ctx, 'zone : deux plans à t/2 de part et d\'autre du plan de l\'axe', g.x, g.y + g.h - 8, C.muted, 'left', 12);
      }
      if(sp.vue === 'groupe'){
        const s = Math.min((g.l - 40) / 80, (g.h - 70) / 50), ox = g.x + 20, oy = g.y + g.h - 30, X = x => ox + s * x, Y = y => oy - s * y;
        ligne(ctx, [[X(0), Y(0)], [X(80), Y(0)], [X(80), Y(50)], [X(0), Y(50)], [X(0), Y(0)]], C.muted, 1.4);
        const Rz = Math.min(26, 10 * s * 0.5 * 2), r = alea(11);
        const devs = [[0.7, 0.3], [-0.4, 0.6], [0.2, -0.75], [-0.6, -0.45]].map(([u, v]) => [u + 0.05 * r(), v + 0.05 * r()]), m = Math.max(...devs.map(d => Math.hypot(d[0], d[1])));
        [[15, 12], [65, 12], [15, 38], [65, 38]].forEach(([x, y], i) => {
          zf(cz); ctx.beginPath(); ctx.arc(X(x), Y(y), Rz, 0, 2 * Math.PI); ctx.fill(); zr(); ctx.strokeStyle = cz; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(x), Y(y), Rz, 0, 2 * Math.PI); ctx.stroke();
          ligne(ctx, [[X(x) - 6, Y(y)], [X(x) + 6, Y(y)]], C.muted, 1); ligne(ctx, [[X(x), Y(y) - 6], [X(x), Y(y) + 6]], C.muted, 1);
          point(ctx, X(x) + devs[i][0] / m * k * Rz, Y(y) - devs[i][1] / m * k * Rz, C.ink, 3.5); });
        txt(ctx, 'zone composée : quatre cylindres Ø t liés entre eux', g.x, g.y + g.h - 8, C.muted, 'left', 12);
      }
    }

    /* ---------- tableau d'analyse (présentation des épreuves) ---------- */
    const echap = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const caseH = (on, t) => '<span class="gps-choix"><span class="gps-case' + (on ? ' on' : '') + '" role="img" aria-label="' + (on ? 'coché' : 'non coché') + '"></span>' + t + '</span>';
    function cadreHTML(sp){
      const w = sp.c.map(c => Math.max(22, 12 + 7.4 * c.length)), W = 24 + w.reduce((a, b) => a + b, 0);
      let x = 24, h = '<svg class="gps-cadre" viewBox="0 0 ' + (W + 1) + ' 23" width="' + (W + 1) + '" height="23" role="img" aria-label="cadre : ' + echap(sp.carac + ', ' + sp.c.join(', ')) + '">';
      h += '<rect x="0.5" y="0.5" width="24" height="22"/><path d="' + I.symGPS[sp.sym] + '" transform="translate(2 1)"/>';
      sp.c.forEach((c, i) => { h += '<rect x="' + (x + 0.5) + '" y="0.5" width="' + w[i] + '" height="22"/><text x="' + (x + w[i] / 2) + '" y="16" text-anchor="middle">' + echap(c) + '</text>'; x += w[i]; });
      return h + '</svg>';
    }
    function tableau(sp){
      const el = $('tableau'); if(!el) return;
      const t = sp.tol, r = sp.ref, s = sp.rs, z = sp.zone;
      el.innerHTML = '<table class="gps-tableau">'
        + '<tr><th colspan="2">Symbole de la spécification</th><th colspan="2">Type de spécification</th></tr>'
        + '<tr><td colspan="2">' + cadreHTML(sp) + ' <span class="gps-carac">' + echap(sp.carac) + '</span></td><td colspan="2">' + TYPES.map(x => caseH(sp.type === x, x)).join(' ') + '</td></tr>'
        + '<tr><th colspan="2">Éléments non idéaux</th><th colspan="2">Éléments idéaux</th></tr>'
        + '<tr><th>Élément(s) tolérancé(s)</th><th>Élément(s) de référence</th><th>Référence(s) spécifiée(s)</th><th>Zone de tolérance</th></tr>'
        + '<tr><td>' + caseH(t[0] === 'unique', 'unique') + ' ' + caseH(t[0] === 'groupe', 'groupe') + '</td>'
        + '<td>' + (r ? caseH(r[0] === 'unique', 'unique') + ' ' + caseH(r[0] === 'multiples', 'multiples') : 'sans objet') + '</td>'
        + '<td>' + (s ? ['simple', 'commune', 'système'].map(x => caseH(s[0] === x, x)).join(' ') : 'sans objet') + '</td>'
        + '<td>' + caseH(z[0] === 'simple', 'simple') + ' ' + caseH(z[0] === 'composée', 'composée') + '</td></tr>'
        + '<tr><td>' + echap(t[1]) + '</td><td>' + (r ? echap(r[1]) : 'Aucun : une tolérance de forme ne porte pas de référence.') + '</td><td>' + (s ? echap(s[1]) : 'Aucune.') + '</td>'
        + '<td>' + echap(z[1]) + '<br><strong>Contraintes</strong> : ' + echap(z[2]) + '</td></tr>'
        + '<tr><td colspan="4"><strong>Condition de conformité</strong> : l\'élément tolérancé doit se situer tout entier dans la zone de tolérance.</td></tr>'
        + '</table>';
    }

    /* ---------- dessin ---------- */
    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 640;

      if(mode === 'lire'){
        const sp = SPECS[P.spec], k = P.def, ok = k <= 1 + 1e-9;
        const b1 = compact ? { x: 8, y: 8, l: W - 16, h: H * 0.5 - 8 } : { x: 8, y: 8, l: W * 0.52, h: H - 16 };
        const b2 = compact ? { x: 8, y: H * 0.5 + 8, l: W - 16, h: H * 0.5 - 16 } : { x: W * 0.56, y: 8, l: W * 0.44 - 12, h: H - 16 };
        dessinPiece(T, b1, sp);
        ctx.globalAlpha = 0.4; ctx.beginPath(); if(compact){ ctx.moveTo(8, H * 0.5); ctx.lineTo(W - 8, H * 0.5); } else { ctx.moveTo(W * 0.54, 12); ctx.lineTo(W * 0.54, H - 12); } ctx.strokeStyle = C.muted; ctx.stroke(); ctx.globalAlpha = 1;
        interpretation(T, b2, sp, k);
        tableau(sp);
        const tv = sp.t;
        badge(ok ? 'Conforme : l\'élément tolérancé est tout entier dans la zone de tolérance' : 'Non conforme : une partie de l\'élément tolérancé sort de la zone', ok ? '' : 'critique');
        info([['Type', sp.type + ' : ' + sp.carac], ['Tolérance t', (sp.dia ? 'Ø ' : '') + nb(tv, 3) + ' mm'], ['Référence(s)', sp.c.length > 1 ? sp.c.slice(1).join(' | ') : 'aucune'], ['Défaut de la pièce dessinée', nb(k * tv, 3) + ' mm'], ['Verdict', ok ? 'conforme' : 'non conforme']]);
        dessiner.etat = { mode, spec: P.spec, ok };
      }

      if(mode === 'controle'){
        // pièce de 100 mm : face d'appui A (référence) et face supérieure S nominalement à 50 mm ; écarts en µm
        const r = alea(P.tir), n = P.npts, ph = [r() * 6, r() * 6, r() * 6, r() * 6];
        const wS = x => Math.sin(2 * Math.PI * 1.3 * x / 100 + ph[0]) * 0.7 + Math.sin(2 * Math.PI * 3.1 * x / 100 + ph[1]) * 0.3;
        const wA = x => Math.sin(2 * Math.PI * 1.1 * x / 100 + ph[2]) * 0.7 + Math.sin(2 * Math.PI * 2.9 * x / 100 + ph[3]) * 0.3;
        const xs = Array.from({ length: n }, (_, i) => 100 * (i + 0.5) / n);
        const ptsA = xs.map(x => [x, P.defA * wA(x) + 0.6 * (r() - 0.5)]);
        const ptsS = xs.map(x => [x, P.dec + P.incl * (x - 50) / 100 + P.forme * wS(x) + 0.6 * (r() - 0.5)]);
        const ref = I.gps.tangenteDessous(ptsA);
        const d = ptsS.map(([x, z]) => [x, z - ref.c - ref.b * x]);    // écart à 50 mm compté depuis le plan A
        const mm = I.gps.zoneMini(ptsS), dF = mm.w, dmax = Math.max(...d.map(q => q[1])), dmin = Math.min(...d.map(q => q[1])), dO = dmax - dmin, dP = 2 * Math.max(Math.abs(dmax), Math.abs(dmin));
        const tF = 20, tO = 40, tP = 100;
        const gx = compact ? 50 : 66, gl = W - gx - (compact ? 16 : 200);
        const g1 = { x: gx, y: 34, l: gl, h: (H - 130) * 0.66 }, g2 = { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 130) * 0.34 };
        const ym = Math.max(60, Math.ceil((Math.max(Math.abs(dmax), Math.abs(dmin), 50) + 10) / 10) * 10);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 100, ymin: -ym, ymax: ym, nx: 5, ny: 4, fmtX: v => nb(v, 0) + ' mm', fmtY: v => moins(nb(v, 0)), titreY: 'face S : écart à 50 mm depuis le plan A (µm)', titreX: 'x' });
        // zone de localisation (fixe) en tirets, zone d'orientation et zone de forme évaluées
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.08; ctx.fillRect(g1.x, G1.Y(tP / 2), g1.l, G1.Y(-tP / 2) - G1.Y(tP / 2)); ctx.globalAlpha = 1;
        ligne(ctx, [[g1.x, G1.Y(tP / 2)], [g1.x + g1.l, G1.Y(tP / 2)]], C.accent2, 1.4, [6, 4]); ligne(ctx, [[g1.x, G1.Y(-tP / 2)], [g1.x + g1.l, G1.Y(-tP / 2)]], C.accent2, 1.4, [6, 4]);
        ligne(ctx, [[g1.x, G1.Y(dmin)], [g1.x + g1.l, G1.Y(dmin)]], C.amber, 1.4); ligne(ctx, [[g1.x, G1.Y(dmax)], [g1.x + g1.l, G1.Y(dmax)]], C.amber, 1.4);
        // zone minimale de forme, exprimée dans le repère lié à A
        const fz = (c, x) => c + mm.b * x - ref.c - ref.b * x;
        ligne(ctx, [[G1.X(0), G1.Y(fz(mm.c, 0))], [G1.X(100), G1.Y(fz(mm.c, 100))]], C.green, 1.6); ligne(ctx, [[G1.X(0), G1.Y(fz(mm.c + mm.w, 0))], [G1.X(100), G1.Y(fz(mm.c + mm.w, 100))]], C.green, 1.6);
        ligne(ctx, d.map(([x, v]) => [G1.X(x), G1.Y(v)]), C.ink, 1, [2, 3]);
        d.forEach(([x, v]) => point(ctx, G1.X(x), G1.Y(v), C.ink, 3.5));
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 100, ymin: -(P.defA + 5), ymax: P.defA + 5, nx: 5, ny: 2, fmtX: v => nb(v, 0) + ' mm', fmtY: v => moins(nb(v, 0)), titreY: 'face d\'appui A : points palpés (µm)', titreX: 'x' });
        ligne(ctx, [[G2.X(0), G2.Y(ref.c)], [G2.X(100), G2.Y(ref.c + 100 * ref.b)]], C.accent2, 1.8);
        ptsA.forEach(([x, v]) => point(ctx, G2.X(x), G2.Y(v), C.ink, 3.5));
        if(!compact){
          const lx = W - 186; let ly = 46;
          [['planéité ' + nb(dF, 1) + ' µm', 'tolérance 20 µm', dF <= tF, C.green], ['parallélisme ' + nb(dO, 1) + ' µm', 'tolérance 40 µm', dO <= tO, C.amber], ['localisation ' + nb(dP, 1) + ' µm', 'tolérance 100 µm', dP <= tP, C.accent2]].forEach(([a, b2, ok2, c]) => {
            ligne(ctx, [[lx, ly], [lx + 20, ly]], c, 2); txt(ctx, a, lx + 26, ly, C.ink, 'left', 13, true); txt(ctx, b2 + (ok2 ? ' : conforme' : ' : non conforme'), lx + 26, ly + 17, ok2 ? C.green : C.accent, 'left', 12); ly += 44; });
          txt(ctx, 'référence A : droite tangente', lx, ly + 6, C.accent2, 'left', 12); txt(ctx, 'sous les points (minimax)', lx, ly + 22, C.accent2, 'left', 12);
        }
        const tous = dF <= tF && dO <= tO && dP <= tP;
        badge(tous ? 'Pièce conforme aux trois spécifications ; défaut de forme ≤ d\'orientation ≤ de position' : 'Pièce refusée : ' + [dF > tF ? 'planéité' : '', dO > tO ? 'parallélisme' : '', dP > tP ? 'localisation' : ''].filter(Boolean).join(', '), tous ? '' : 'critique');
        info([['Planéité (zone libre)', nb(dF, 1) + ' µm (t = 20 µm)'], ['Parallélisme à A', nb(dO, 1) + ' µm (t = 40 µm)'], ['Localisation à 50 de A', nb(dP, 1) + ' µm (t = 100 µm)'], ['Plan A associé : défaut de la face d\'appui', nb(ref.e, 1) + ' µm'], ['Points palpés par face', String(n)]]);
        dessiner.etat = { mode, dF, dO, dP };
      }

      if(mode === 'groupe'){
        // plaque 80 × 50, quatre trous ; écarts mesurés des axes = translation + rotation + dispersion propre
        const r = alea(P.tir), TH = [[15, 12], [65, 12], [15, 38], [65, 38]], cxp = 40, cyp = 25, th = P.rot * 1e-3;
        const dev = TH.map(([x, y]) => { const a = 2 * Math.PI * r(), m = P.disp * Math.sqrt(r()); return [(P.dx - th * (y - cyp) * 1000 + m * Math.cos(a)) / 1000, (P.dy + th * (x - cxp) * 1000 + m * Math.sin(a)) / 1000]; });   // mm
        const dist = d => d.map(([u, v]) => Math.hypot(u, v));
        const d0 = dist(dev), e0 = 2 * Math.max(...d0);
        // groupe positionné par rapport à A seulement : la zone composée se déplace et tourne (minimax)
        const ecart = p => { const [tx, ty, a] = p; return 2 * Math.max(...TH.map(([x, y], i) => Math.hypot(dev[i][0] - tx + a * (y - cyp), dev[i][1] - ty - a * (x - cxp)))); };
        let best = [0, 0, 0];
        if(P.libre){
          // Nelder-Mead sur (tx, ty, angle)
          let S = [[0, 0, 0], [0.05, 0, 0], [0, 0.05, 0], [0, 0, 0.001]].map(p => [p, ecart(p)]);
          for(let it = 0; it < 300; it++){
            S.sort((u, v) => u[1] - v[1]);
            const c = [0, 1, 2].map(j => (S[0][0][j] + S[1][0][j] + S[2][0][j]) / 3), w = S[3][0];
            const pt = f => c.map((cj, j) => cj + f * (w[j] - cj)), xr = pt(-1), fr = ecart(xr);
            if(fr < S[0][1]){ const xe = pt(-2), fe = ecart(xe); S[3] = fe < fr ? [xe, fe] : [xr, fr]; }
            else if(fr < S[2][1]) S[3] = [xr, fr];
            else { const xc = pt(0.5), fc = ecart(xc); if(fc < S[3][1]) S[3] = [xc, fc]; else S = S.map((s2, i) => i ? [S[0][0].map((v, j) => v + 0.5 * (s2[0][j] - v)), 0] : s2).map(s2 => [s2[0], ecart(s2[0])]); }
          }
          S.sort((u, v) => u[1] - v[1]); best = S[0][0];
        }
        const e1 = P.libre ? ecart(best) : e0, T0 = P.T, ok = e1 <= T0 + 1e-9;
        // dessin : plaque, zones (agrandies), axes mesurés
        const s = Math.min((W - (compact ? 40 : 300)) / 80, (H - 90) / 50), ox = 30, oy = H - 40, X = x => ox + s * x, Y = y => oy - s * y, ag = Math.min(40, s * 9) / T0 * 0.5;
        ctx.fillStyle = C.paper; ctx.fillRect(X(0), Y(50), 80 * s, 50 * s); ligne(ctx, [[X(0), Y(0)], [X(80), Y(0)], [X(80), Y(50)], [X(0), Y(50)], [X(0), Y(0)]], C.ink, 2);
        triangle(ctx, C, X(0), Y(30), 1, 0, 'B'); triangle(ctx, C, X(40), Y(0), 0, -1, 'C');
        TH.forEach(([x, y], i) => {
          const zx = X(x) + (P.libre ? (best[0] - best[2] * (y - cyp)) * ag * 2 : 0), zy = Y(y) - (P.libre ? (best[1] + best[2] * (x - cxp)) * ag * 2 : 0);
          ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(X(x), Y(y), T0 / 2 * ag * 2, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
          const di = Math.hypot(dev[i][0] - (P.libre ? best[0] - best[2] * (y - cyp) : 0), dev[i][1] - (P.libre ? best[1] + best[2] * (x - cxp) : 0)), oki = 2 * di <= T0 + 1e-9;
          ctx.fillStyle = oki ? C.green : C.accent; ctx.globalAlpha = 0.15; ctx.beginPath(); ctx.arc(zx, zy, T0 / 2 * ag * 2, 0, 2 * Math.PI); ctx.fill(); ctx.globalAlpha = 1;
          ctx.strokeStyle = oki ? C.green : C.accent; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(zx, zy, T0 / 2 * ag * 2, 0, 2 * Math.PI); ctx.stroke();
          ligne(ctx, [[X(x) - 5, Y(y)], [X(x) + 5, Y(y)]], C.muted, 1); ligne(ctx, [[X(x), Y(y) - 5], [X(x), Y(y) + 5]], C.muted, 1);
          point(ctx, X(x) + dev[i][0] * ag * 2, Y(y) - dev[i][1] * ag * 2, C.ink, 4);
        });
        txt(ctx, 'zones et écarts agrandis ' + nb(ag * 2 / s, 0) + ' fois', X(0), Y(50) - 12, C.muted, 'left', 12);
        if(!compact){ const lx = X(80) + 30; txt(ctx, P.libre ? 'Référence A seule :' : 'Système A | B | C :', lx, 70, C.ink, 'left', 14, true);
          txt(ctx, P.libre ? 'la zone composée peut' : 'les quatre zones sont fixes,', lx, 94, C.ink, 'left', 13); txt(ctx, P.libre ? 'glisser et tourner en bloc' : 'aux cotes encadrées de B et C', lx, 112, C.ink, 'left', 13);
          txt(ctx, 'écart évalué : Ø ' + nb(e1, 3) + ' mm', lx, 146, ok ? C.green : C.accent, 'left', 14, true); txt(ctx, 'tolérance : Ø ' + nb(T0, 2) + ' mm', lx, 168, C.ink, 'left', 13);
          if(P.libre) txt(ctx, 'tirets : zones avant recalage', lx, 196, C.muted, 'left', 12); }
        badge(ok ? 'Groupe conforme : chaque axe est dans sa zone' : 'Non conforme : au moins un axe sort de sa zone', ok ? '' : 'critique');
        info([['Écart avec les références A | B | C', 'Ø ' + nb(e0, 3) + ' mm'], ['Écart, groupe libre (référence A seule)', 'Ø ' + nb(P.libre ? e1 : ecart(best), 3) + ' mm' + (P.libre ? '' : ' (non recalé)')], ['Tolérance', 'Ø ' + nb(T0, 2) + ' mm'], ['Recalage du groupe', P.libre ? nb(1000 * best[0], 0) + ' ; ' + nb(1000 * best[1], 0) + ' µm, ' + nb(1000 * best[2], 2) + ' mrad' : 'aucun (zones fixes)'], ['Verdict', ok ? 'conforme' : 'non conforme']]);
        dessiner.etat = { mode, e0, e1 };
      }

      if(mode === 'ajust'){
        // Ø 20 : alésage du dessin 20,000 à 20,021, arbre d'IT 13 µm placé par son écart supérieur es (écarts en µm).
        // Pièces réalisées : alésage de forme parfaite (taille D) ; arbre de taille locale d constante, cintré (flèche f) :
        // son enveloppe (plus petit cylindre qui le contient) vaut d + f (§2, §7).
        const es = P.es, ei = es - 13, ES = 21, EI = 0, Jmax = ES - ei, Jmin = EI - es;
        const nature = Jmin >= 0 ? 'glissant' : Jmax <= 0 ? 'serré' : 'incertain';
        const d = P.arb, f = P.fle, D = P.ale, env = d + f, jr = D - env;
        const tailleA = d >= ei - 1e-9 && d <= es + 1e-9, gabA = env <= es + 1e-9, okA = tailleA && (!P.env || gabA);
        const okB = D >= EI - 1e-9 && D <= ES + 1e-9, mm = v => nb(20 + v / 1000, 3), um = v => moins(nb(v, 0)) + ' µm';
        const b1 = compact ? { x: 8, y: 8, l: W - 16, h: H * 0.52 } : { x: 8, y: 8, l: W * 0.56, h: H - 16 };
        const b2 = compact ? { x: 8, y: H * 0.52 + 16, l: W - 16, h: H * 0.48 - 24 } : { x: W * 0.6, y: 8, l: W * 0.4 - 12, h: H - 16 };
        ctx.globalAlpha = 0.4; ctx.beginPath(); if(compact){ ctx.moveTo(8, H * 0.52 + 6); ctx.lineTo(W - 8, H * 0.52 + 6); } else { ctx.moveTo(W * 0.58, 12); ctx.lineTo(W * 0.58, H - 12); } ctx.strokeStyle = C.muted; ctx.stroke(); ctx.globalAlpha = 1;

        /* coupe longitudinale, écarts exagérés : rayon dessiné = Rb + (v − vmin) k / 2 (v en µm sur le diamètre) */
        txt(ctx, 'coupe longitudinale (écarts exagérés)', b1.x, b1.y + 8, C.muted, 'left', 12);
        // échelle adaptée aux tailles en jeu (intervalles du dessin et pièces réalisées) : rayon dessiné Rb pour vmin
        const vmin = Math.min(EI, ei, d) - 4, vmax = Math.max(ES, es, env, D) + 4, Rb = 12, cy = b1.y + b1.h / 2 + 6, demi = b1.h / 2 - 62;
        const k = Math.min(7, 2 * (demi - Rb) / (vmax - vmin)), rad = v => Rb + (v - vmin) * k / 2;
        const xg = b1.x + 16, L = b1.l - 32, rD = rad(D), ep = Math.max(22, rad(env) - rD + 12);   // paroi assez épaisse pour contenir la matière en trop
        // arbre cintré : axe y(u) = cy + f k / 2 − f k sin(π u) ; enveloppe centrée sur l'axe de l'alésage
        const fk = f * k, rd = rad(d), haut = [], bas = [];
        for(let i = 0; i <= 60; i++){ const u = i / 60, x = xg + L * u, yc = cy + fk / 2 - fk * Math.sin(Math.PI * u); haut.push([x, yc - rd]); bas.push([x, yc + rd]); }
        const arbre = () => { ctx.beginPath(); haut.concat(bas.slice().reverse()).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.18; arbre(); ctx.fill(); ctx.globalAlpha = 1;
        ligne(ctx, haut, T.chap, 2); ligne(ctx, bas, T.chap, 2);
        ligne(ctx, [[xg - 16, cy], [xg + L + 16, cy]], C.muted, 1, axeTrait);
        // alésage (pièce extérieure, matière hachurée) par-dessus ; la matière de l'arbre qui y pénètre : serrage
        const bandes = () => { ctx.beginPath(); ctx.rect(xg, cy - rD - ep, L, ep); ctx.rect(xg, cy + rD, L, ep); };
        ctx.fillStyle = C.paper; bandes(); ctx.fill();
        ctx.save(); bandes(); ctx.clip(); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.globalAlpha = 0.5;
        for(let x = xg - 2 * ep; x < xg + L + ep; x += 8){ ctx.beginPath(); ctx.moveTo(x, cy - rD); ctx.lineTo(x + ep, cy - rD - ep); ctx.moveTo(x, cy + rD + ep); ctx.lineTo(x + ep, cy + rD); ctx.stroke(); }
        ctx.globalAlpha = 0.55; ctx.fillStyle = C.accent; arbre(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.strokeRect(xg + 0.5, cy - rD - ep + 0.5, L, ep); ctx.strokeRect(xg + 0.5, cy + rD + 0.5, L, ep);
        ligne(ctx, [[xg, cy - rD], [xg + L, cy - rD]], C.accent2, 2.4); ligne(ctx, [[xg, cy + rD], [xg + L, cy + rD]], C.accent2, 2.4);
        if(P.env){ const rg = rad(es); ligne(ctx, [[xg - 8, cy - rg], [xg + L + 8, cy - rg]], C.amber, 1.6, [6, 4]); ligne(ctx, [[xg - 8, cy + rg], [xg + L + 8, cy + rg]], C.amber, 1.6, [6, 4]);
          txt(ctx, 'tirets : enveloppe exigée, cylindre parfait Ø ' + mm(es), b1.x, b1.y + 28, C.amber, 'left', 12, true); }
        // au sommet du cintrage (milieu), l'écart entre l'arbre et la paroi : jeu ou matière en trop
        if(Math.abs(jr) >= 0.5){ const xc = xg + L / 2, ya = cy - rad(env), yp = cy - rD, c2 = jr >= 0 ? C.green : C.accent;
          ligne(ctx, [[xc, ya], [xc, yp]], c2, 2); ligne(ctx, [[xc - 6, ya], [xc + 6, ya]], c2, 1.6); ligne(ctx, [[xc - 6, yp], [xc + 6, yp]], c2, 1.6);
          txt(ctx, (jr >= 0 ? 'jeu ' : 'serrage ') + um(Math.abs(jr)), xc + 10, Math.max(ya, yp) + 13, c2, 'left', 12, true); }
        txt(ctx, 'alésage réalisé Ø ' + mm(D), xg, cy - rD - ep - 10, C.accent2, 'left', 12, true);
        txt(ctx, 'arbre : taille locale ' + mm(d) + ', flèche ' + um(f), xg, cy + rD + ep + 14, T.chap, 'left', 12, true);
        txt(ctx, jr >= 0 ? 'l\'arbre entre : jeu de ' + um(jr) : nature === 'glissant' ? 'l\'arbre n\'entre pas librement : il manque ' + um(-jr) : 'serrage de ' + um(-jr) + ' : montage à la presse', xg, cy + rD + ep + 34, jr >= 0 ? C.green : nature === 'glissant' ? C.accent : C.amber, 'left', 13, true);

        /* intervalles de tolérance autour de Ø 20 (µm) et tailles réalisées */
        const hautV = Math.max(ES, es, env, D) + 6, basV = Math.min(EI, ei, d) - 6, pasV = hautV - basV > 80 || compact ? 20 : 10;
        const v0 = Math.floor(basV / pasV) * pasV, v1 = Math.ceil(hautV / pasV) * pasV;
        // légende sous le diagramme : sur une toile étroite, deux lignes au lieu de trois si elles tiennent (plus de hauteur au diagramme)
        const leg2 = 'traits : réalisé ; tirets : d + f ; flèches : J max, J min';
        ctx.font = '12px ' + POL; const serre = compact && ctx.measureText(leg2).width <= b2.l;
        const x0 = b2.x + 40, yh = b2.y + (compact ? 30 : 34), yb = b2.y + b2.h - (serre ? 44 : 62), Y = v => yb - (v - v0) / (v1 - v0) * (yb - yh);
        txt(ctx, 'intervalles de tolérance (µm)', b2.x, b2.y + 8, C.muted, 'left', 12);
        for(let v = v0; v <= v1; v += pasV){ ligne(ctx, [[x0 - 4, Y(v)], [x0, Y(v)]], C.muted, 1); txt(ctx, (v > 0 ? '+' : '') + moins(String(v)), x0 - 7, Y(v), C.muted, 'right', 12); }
        ligne(ctx, [[x0, yh], [x0, yb]], C.muted, 1);
        const xz = b2.x + b2.l - 4; ligne(ctx, [[x0, Y(0)], [xz, Y(0)]], C.ink, 2); txt(ctx, 'Ø 20', xz, Y(0) - 9, C.ink, 'right', 12, true);
        const bw = Math.min(56, (b2.l - 60) / 4), xa = x0 + 14, xb = xa + bw + Math.min(70, (b2.l - 60) / 3);
        const boite = (x, v1b, v2b, c) => { ctx.fillStyle = c; ctx.globalAlpha = 0.16; ctx.fillRect(x, Y(v1b), bw, Y(v2b) - Y(v1b)); ctx.globalAlpha = 1; ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.strokeRect(x, Y(v1b), bw, Y(v2b) - Y(v1b)); };
        boite(xa, ES, EI, C.accent2); boite(xb, es, ei, T.chap);
        txt(ctx, 'alésage', xa + bw / 2, Y(ES) - 10, C.accent2, 'center', 12, true); txt(ctx, 'arbre', xb + bw / 2, Y(Math.max(es, env, 0)) - 12, T.chap, 'center', 12, true);
        // tailles réalisées : alésage D, arbre d (trait plein), enveloppe d + f (tirets)
        ligne(ctx, [[xa - 4, Y(D)], [xa + bw + 4, Y(D)]], C.accent2, 3);
        ligne(ctx, [[xb - 4, Y(d)], [xb + bw + 4, Y(d)]], T.chap, 3);
        if(f > 0) ligne(ctx, [[xb - 4, Y(env)], [xb + bw + 4, Y(env)]], T.chap, 2, [5, 3]);
        // jeux extrêmes du dessin : J max (alésage maxi − arbre mini), J min (alésage mini − arbre maxi)
        const xm = (xa + bw + xb) / 2, court = (u, v) => Math.abs(Y(u) - Y(v)) < 14;
        const fl2 = (x, u, v, c) => { if(court(u, v)) ligne(ctx, [[x, Y(u)], [x, Y(v)]], c, 1.6); else { I.fleche(ctx, x, (Y(u) + Y(v)) / 2, x, Y(u), c, 1.4, 7); I.fleche(ctx, x, (Y(u) + Y(v)) / 2, x, Y(v), c, 1.4, 7); } };
        fl2(xm - 6, ES, ei, C.ink); fl2(xm + 6, EI, es, C.accent);
        txt(ctx, 'ajustement ' + nature + ' (cotes du dessin)', b2.x, yb + 16, C.ink, 'left', 13, true);
        if(serre) txt(ctx, leg2, b2.x, yb + 34, C.muted, 'left', 12);
        else { txt(ctx, 'traits : tailles réalisées ; tirets : d + f', b2.x, yb + 36, C.muted, 'left', 12);
          txt(ctx, 'flèches : J max (à gauche), J min (à droite)', b2.x, yb + 52, C.muted, 'left', 12); }

        let msg, cls = '';
        if(!okA) { msg = !tailleA ? 'Arbre refusé : taille locale hors tolérance' : 'Arbre refusé par Ⓔ : son enveloppe ' + mm(env) + ' dépasse ' + mm(es); cls = 'critique'; }
        else if(!okB){ msg = 'Alésage refusé : taille hors tolérance'; cls = 'critique'; }
        else if(nature === 'glissant' && jr < 0){ msg = 'Pièces conformes, et pourtant l\'arbre n\'entre pas : sans Ⓔ, la taille ne limite pas la forme'; cls = 'critique'; }
        else msg = 'Pièces conformes : ' + (jr >= 0 ? 'jeu réel de ' + um(jr) : 'serrage réel de ' + um(-jr)) + ' (ajustement ' + nature + ')';
        badge(msg, cls);
        // mesures courtes (18 caractères au plus : une case chacune)
        info([
          ['Ajustement du dessin', nature],
          ['Jeu mini ; jeu maxi (dessin)', moins(nb(Jmin, 0)) + ' ; ' + moins(nb(Jmax, 0)) + ' µm'],
          ['Enveloppe de l\'arbre réalisé', mm(env) + ' mm'],
          ['Pièces réalisées', !tailleA ? 'arbre hors taille' : P.env && !gabA ? 'arbre refusé (Ⓔ)' : !okB ? 'alésage hors taille' : 'conformes'],
          ['Assemblage réel', jr >= 0 ? 'jeu de ' + um(jr) : 'serrage de ' + um(-jr)]
        ]);
        dessiner.etat = { mode, nature, jr, okA, okB };
      }
    }
    window.drawCota = dessiner;

    document.querySelectorAll('#cota-simu [data-cota-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.cotaMode;
      document.querySelectorAll('#cota-simu [data-cota-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#cota-simu .sim-controls input, #cota-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire(); visibles();
  })();
})();
