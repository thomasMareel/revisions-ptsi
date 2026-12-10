/* ===== Moulage : fonderie, injection plastique et composites, 1ʳᵉ année (moulage, préfixe moul) =====
   Schéma interactif du cours (§8 : remplissage d'une plaque injectée ; emplacement du seuil, parcours
   d'écoulement le plus long et rapport L/e, lignes de soudure, derniers points remplis). Pas de simulateur.
   Modèle : le front de matière est à la même distance du seuil le plus proche en tout point, distance
   mesurée dans la plaque (chemin le plus court, qui contourne le trou en le longeant) ; calcul exact sur
   une grille de 1 mm. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  // plaque de 240 × 120 mm (couvercle de l'exemple du §8) ; trou de fixation de 20 mm de diamètre centré en (165, 30)
  const LX = 240, LY = 120, H = 1, NI = LX / H, NJ = LY / H, HX = 165, HY = 30, HR = 10;
  const SEUILS = { bout: [[0, 60]], centre: [[120, 60]], deux: [[60, 60], [180, 60]] };
  const NOMS = { bout: 'seuil au bout', centre: 'seuil au centre', deux: 'deux seuils' };
  const cx = i => (i + 0.5) * H, cy = j => (j + 0.5) * H;
  // le segment seuil → point passe-t-il par le trou ? (le point est alors « à l'ombre » du trou)
  function ombre(g, x, y){
    const dx = x - g[0], dy = y - g[1], l2 = dx * dx + dy * dy;
    if(!l2) return false;
    const u = Math.max(0, Math.min(1, ((HX - g[0]) * dx + (HY - g[1]) * dy) / l2));
    return Math.hypot(g[0] + u * dx - HX, g[1] + u * dy - HY) < HR;
  }
  // plus court chemin dans la plaque : segment droit, ou tangente + arc du trou + tangente
  function dist(g, x, y, trou){
    const d = Math.hypot(x - g[0], y - g[1]);
    if(!trou || !ombre(g, x, y)) return d;
    const so = Math.hypot(HX - g[0], HY - g[1]), po = Math.hypot(HX - x, HY - y);
    const c = ((g[0] - HX) * (x - HX) + (g[1] - HY) * (y - HY)) / (so * po);
    const arc = Math.acos(Math.max(-1, Math.min(1, c))) - Math.acos(HR / so) - Math.acos(HR / po);
    return arc > 0 ? Math.sqrt(so * so - HR * HR) + Math.sqrt(po * po - HR * HR) + HR * arc : d;
  }
  const dedans = (x, y, trou) => !(trou && Math.hypot(x - HX, y - HY) < HR);
  const cache = {};
  function champ(mode, trou){
    const cle = mode + (trou ? '1' : '0');
    if(cache[cle]) return cache[cle];
    const gs = SEUILS[mode], N = NI * NJ, dom = new Uint8Array(N), d = new Float64Array(N);
    // cases (remplissage) : distance au centre de la case
    for(let j = 0; j < NJ; j++) for(let i = 0; i < NI; i++){
      const n = j * NI + i, x = cx(i), y = cy(j);
      if(!dedans(x, y, trou)){ d[n] = NaN; continue; }
      dom[n] = 1;
      d[n] = Math.min(...gs.map(g => dist(g, x, y, trou)));
    }
    // nœuds de la grille (fronts, soudures, parcours le plus long : coins de la plaque compris)
    const M = (NI + 1) * (NJ + 1), domN = new Uint8Array(M), dN = new Float64Array(M);
    const dk = gs.map(() => new Float64Array(M));
    let L = 0;
    for(let j = 0; j <= NJ; j++) for(let i = 0; i <= NI; i++){
      const n = j * (NI + 1) + i, x = i * H, y = j * H;
      if(!dedans(x, y, trou)){ dN[n] = NaN; continue; }
      domN[n] = 1;
      let m = Infinity;
      gs.forEach((g, k) => { const v = dist(g, x, y, trou); dk[k][n] = v; if(v < m) m = v; });
      dN[n] = m;
      if(m > L) L = m;
    }
    // derniers points remplis : maxima à moins de 1 % du plus long parcours, regroupés (un par coin…)
    const evts = [];
    for(let n = 0; n < M; n++){
      if(!domN[n] || dN[n] < 0.99 * L) continue;
      const i = n % (NI + 1), x = i * H, y = (n - i) / (NI + 1) * H;
      const v = evts.find(e => Math.hypot(e[0] - x, e[1] - y) < 25);
      if(!v) evts.push([x, y, dN[n]]);
      else if(dN[n] > v[2]){ v[0] = x; v[1] = y; v[2] = dN[n]; }
    }
    // soudures derrière le trou : demi-droite seuil → centre du trou, au-delà du trou, là où ce seuil est le plus proche
    const ombres = [];
    if(trou) gs.forEach((g, k) => {
      const l = Math.hypot(HX - g[0], HY - g[1]), ux = (HX - g[0]) / l, uy = (HY - g[1]) / l, pts = [];
      for(let s = HR; ; s += 0.5){
        const x = HX + s * ux, y = HY + s * uy;
        if(x < 0 || y < 0 || x > LX || y > LY) break;
        const v = dist(g, x, y, true);
        const proche = gs.every((h, q) => q === k || dist(h, x, y, true) >= v);
        pts.push([x, y, proche ? v : Infinity]);
      }
      ombres.push(pts);
    });
    return (cache[cle] = { gs, dom, d, domN, dN, dk, L, evts, ombres, isos: {} });
  }
  // grille g[j][i] d'un champ aux nœuds (NaN hors de la plaque, ou là où masque(n) est vrai)
  function grille(v, masque){
    const g = [];
    for(let j = 0; j <= NJ; j++){ const r = new Array(NI + 1); for(let i = 0; i <= NI; i++){ const n = j * (NI + 1) + i; r[i] = masque && masque(n) ? NaN : v(n); } g.push(r); }
    return g;
  }
  function isoligne(g, niveaux, X, Y){
    const c = I.cheminSVG();
    I.isolignes(c, g, niveaux, i => X(i * H), j => Y(j * H));
    return c.d;
  }

  /* §8 — remplissage d'une plaque : front de matière, parcours L, rapport L/e, lignes de soudure, évents */
  I.figure('moul-remplissage', {
    titre: 'Remplissage d\'une plaque injectée de 240 × 120 mm : front de matière, parcours le plus long et lignes de soudure selon le point d\'injection',
    vue: [560, 340], vueEtroite: [360, 272],
    reglages: [
      { id: 'seuil', lib: 'Point d\'injection', type: 'choix', options: [['bout', 'au bout'], ['centre', 'au centre'], ['deux', 'deux seuils']], val: 'bout' },
      { id: 'trou', lib: 'Trou de fixation', type: 'case', val: true },
      { id: 'e', lib: 'Épaisseur de paroi e', min: 1, max: 3, pas: 0.1, val: 1.5, fmt: v => nb(v, 1) + ' mm' }
    ],
    anim: { auto: true },
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, trou = !!P.trou, C = champ(P.seuil, trou), e = P.e, Le = C.L / e;
      const x0 = N ? 16 : 40, k = (f.W - 2 * x0) / LX, y0 = N ? 50 : 56;
      const X = x => x0 + k * x, Y = y => y0 + k * y;
      // avancement : cycle de 5 s (remplissage en 3,8 s, puis pièce pleine) ; à l'arrêt (t = 0) : pièce pleine
      const p = f.t > 0 ? Math.min(1, (f.t % 5) / 3.8) : 1, niv = p * C.L;
      el('rect', { x: X(0), y: Y(0), width: k * LX, height: k * LY, class: 'fl-paper' });
      // matière déjà entrée : bandes horizontales de cases remplies (un seul chemin, sans couture)
      let dz = '';
      for(let j = 0; j < NJ; j++){
        let i = 0;
        while(i < NI){
          const n = j * NI + i;
          if(C.dom[n] && C.d[n] <= niv){
            let i2 = i;
            while(i2 + 1 < NI && C.dom[j * NI + i2 + 1] && C.d[j * NI + i2 + 1] <= niv) i2++;
            const l = k * H * (i2 - i + 1);
            dz += 'M' + X(i * H).toFixed(1) + ',' + Y(j * H).toFixed(1) + 'h' + l.toFixed(1) + 'v' + (k * H).toFixed(1) + 'h' + (-l).toFixed(1) + 'z';
            i = i2 + 1;
          } else i++;
        }
      }
      if(dz) el('path', { d: dz, class: 'fl-chap', opacity: 0.28 });
      // positions successives du front (huitièmes du parcours le plus long), déjà franchies, puis front actuel
      const gAll = C.gAll || (C.gAll = grille(n => C.dN[n]));
      const cleIso = N ? 'e' : 'l';
      if(!C.isos[cleIso]) C.isos[cleIso] = [1, 2, 3, 4, 5, 6, 7].map(m => isoligne(gAll, [C.L * m / 8], X, Y));
      C.isos[cleIso].forEach((dd, m) => { if(C.L * (m + 1) / 8 <= niv) el('path', { d: dd, class: 'sk-chap', 'stroke-width': 1, opacity: 0.6, fill: 'none' }); });
      if(p < 1) el('path', { d: isoligne(gAll, [niv], X, Y), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      // contour, trou
      el('rect', { x: X(0), y: Y(0), width: k * LX, height: k * LY, class: 'sk-ink', fill: 'none' });
      if(trou) el('circle', { cx: X(HX), cy: Y(HY), r: k * HR, class: 'fl-paper sk-ink' });
      // lignes de soudure, là où le front est déjà passé : entre deux seuils, et derrière le trou
      let soudures = 0;
      if(C.gs.length === 2){
        const dd = isoligne(grille(n => C.dk[0][n] - C.dk[1][n], n => !C.domN[n] || C.dN[n] > niv), [0], X, Y);
        if(dd){ el('path', { d: dd, class: 'sk-accent', 'stroke-width': 3.2, 'stroke-linecap': 'round', fill: 'none' }); soudures++; }
      }
      C.ombres.forEach(pts => {
        let ds = '', ouvert = false;
        pts.forEach(q => {
          if(q[2] <= niv){ ds += (ouvert ? 'L' : 'M') + X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); ouvert = true; }
          else ouvert = false;
        });
        if(ds){ el('path', { d: ds, class: 'sk-accent', 'stroke-width': 3.2, 'stroke-linecap': 'round', fill: 'none' }); soudures++; }
      });
      // seuils : flèche au bord (seuil latéral), pastille (seuil sur la face cachée)
      C.gs.forEach(g => {
        if(g[0] === 0){
          el('polygon', { points: I.pts([[X(0) - 14, Y(g[1]) - 9], [X(0), Y(g[1])], [X(0) - 14, Y(g[1]) + 9]]), class: 'fl-accent2' });
          texte(f.svg, X(0) + 6, Y(g[1]) + 24, 'seuil', { class: 'lab-accent2' });
        } else {
          el('circle', { cx: X(g[0]), cy: Y(g[1]), r: 7, class: 'fl-accent2' });
          el('circle', { cx: X(g[0]), cy: Y(g[1]), r: 2.5, class: 'fl-paper' });
          texte(f.svg, X(g[0]), Y(g[1]) + 26, 'seuil', { class: 'lab-accent2', 'text-anchor': 'middle' });
        }
      });
      // derniers points remplis (évents), une fois la pièce pleine
      if(p >= 1) C.evts.forEach(v => el('circle', { cx: X(v[0]), cy: Y(v[1]), r: 6, class: 'fl-amber' }));
      // lecture
      const verdict = Le > 250 ? ['Trop long, même pour un polymère très fluide (PP, ≈ 250) : pièce incomplète', 'trop long, même en PP : pièce incomplète', 'lab-accent']
        : Le > 100 ? ['Passe avec un PP (limite ≈ 250), pas avec un PC (limite ≈ 100)', 'passe en PP (≈ 250), pas en PC (≈ 100)', 'lab-amber']
        : ['Remplissage facile, même avec un PC (limite ≈ 100)', 'passe, même en PC (limite ≈ 100)', 'lab-green'];
      const bas = Y(LY) + (N ? 22 : 26);
      if(N){
        texte(f.svg, x0, 20, 'L ≈ ' + nb(C.L, 0) + ' mm ; L/e ≈ ' + nb(Le, 0) + ' (e = ' + nb(e, 1) + ' mm)', { class: 'lab-b' });
        texte(f.svg, x0, 38, verdict[1], { class: verdict[2] });
        texte(f.svg, x0, bas, soudures ? '━ ligne de soudure' : 'pas de ligne de soudure', { class: soudures ? 'lab-accent' : 'lab-muted' });
        texte(f.svg, f.W - x0, bas, '● évent', { class: 'lab-amber', 'text-anchor': 'end' });
        texte(f.svg, x0, bas + 20, NOMS[P.seuil] + ' ; rempli à ' + nb(100 * p, 0) + ' %', { class: 'lab-muted' });
      } else {
        texte(f.svg, x0, 22, 'Parcours le plus long L ≈ ' + nb(C.L, 0) + ' mm, soit L/e ≈ ' + nb(Le, 0) + ' (e = ' + nb(e, 1) + ' mm)', { class: 'lab-b' });
        texte(f.svg, x0, 42, verdict[0], { class: verdict[2] });
        texte(f.svg, x0, bas, soudures ? '━ ligne de soudure' : 'un seul front : pas de soudure', { class: soudures ? 'lab-accent' : 'lab-muted' });
        texte(f.svg, x0 + (soudures ? 150 : 215), bas, '● évent : dernier point rempli', { class: 'lab-amber' });
        texte(f.svg, f.W - x0, bas, 'rempli à ' + nb(100 * p, 0) + ' %', { class: 'lab-muted', 'text-anchor': 'end' });
      }
      return {};
    }
  });
})();
