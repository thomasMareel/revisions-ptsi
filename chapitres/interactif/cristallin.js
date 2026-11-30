/* ===== Cristaux, 1ʳᵉ année (cristallin, préfixe cri) =====
   Schémas interactifs du cours, en trois dimensions (§4 : maille cubique à faces centrées, sphères dures
   de rayon réglable, contact le long de la diagonale d'une face ; §6 : sites interstitiels octaédriques et
   tétraédriques de la maille CFC, rayon maximal de l'atome inséré) et simulateur « Structures
   cristallines » : CFC, cubique centrée, diamant, chlorure de sodium, chlorure de césium ; population,
   coordinence, compacité et masse volumique calculées, vue orientable. Socle : commun.js (moteur 3D). */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, NA = 6.02214e23, S2 = Math.SQRT2, S3 = Math.sqrt(3);
  // positions dans le cube unité [0, 1]³
  const coins = []; for(const x of [0, 1]) for(const y of [0, 1]) for(const z of [0, 1]) coins.push([x, y, z]);
  const faces = [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]];
  const aretes = []; [[0.5, 0, 0], [0.5, 1, 0], [0.5, 0, 1], [0.5, 1, 1]].forEach(p => { aretes.push(p, [p[1], p[0], p[2]], [p[2], p[1], p[0]]); });
  const tetra = []; for(const x of [0.25, 0.75]) for(const y of [0.25, 0.75]) for(const z of [0.25, 0.75]) tetra.push([x, y, z]);
  const tetraDiamant = [[0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]];
  const centre = [[0.5, 0.5, 0.5]];
  /* structures : sites (positions, couleur, rayon relatif) ; a (pm), M (g/mol) ; contact (rayon en unités de a) */
  const STRUCT = {
    cfc: { nom: 'cubique à faces centrées (cuivre)', a: 361, M: 63.55, Z: 4, coord: 12, sites: [[coins, 'chap', 1], [faces, 'accent', 1]], r: S2 / 4, compacite: Math.PI / (3 * S2) },
    cc: { nom: 'cubique centrée (fer α)', a: 287, M: 55.85, Z: 2, coord: 8, sites: [[coins, 'chap', 1], [centre, 'accent', 1]], r: S3 / 4, compacite: Math.PI * S3 / 8 },
    diamant: { nom: 'diamant (carbone)', a: 357, M: 12.01, Z: 8, coord: 4, sites: [[coins, 'chap', 1], [faces, 'chap', 1], [tetraDiamant, 'accent', 1]], r: S3 / 8, compacite: Math.PI * S3 / 16, liaisons: true },
    nacl: { nom: 'chlorure de sodium', a: 564, M: 58.44, Z: 4, coord: 6, sites: [[coins, 'green', 1], [faces, 'green', 1], [aretes, 'amber', 0.56], [centre, 'amber', 0.56]], r: 0.5 / 1.56, ions: [181, 102], compacite: null },
    cscl: { nom: 'chlorure de césium', a: 412, M: 168.36, Z: 1, coord: 8, sites: [[coins, 'green', 1], [centre, 'amber', 0.92]], r: S3 / 2 / 1.92, ions: [181, 167], compacite: null }
  };
  const ordre = ['cfc', 'cc', 'diamant', 'nacl', 'cscl'];
  function compacite(S){ if(S.compacite) return S.compacite; const [r1, r2] = S.ions; return S.Z * 4 / 3 * Math.PI * (r1 ** 3 + r2 ** 3) / S.a ** 3; }
  // primitives d'une maille (arêtes du cube, sphères, liaisons), centrée à l'origine, arête 2
  function maille(S, frac, v, f){
    const pr = [], P = p => [2 * p[0] - 1, 2 * p[2] - 1, 2 * p[1] - 1];
    [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]]
      .forEach(e => pr.push({ k: 'seg', a: P(e.slice(0, 3)), b: P(e.slice(3)), c: 'muted', l: 1.2 }));
    if(S.liaisons) tetraDiamant.forEach(t => [...coins, ...faces].forEach(q => { const d = Math.hypot(t[0] - q[0], t[1] - q[1], t[2] - q[2]); if(d < 0.45) pr.push({ k: 'seg', a: P(t), b: P(q), c: 'ink', l: 2 }); }));
    S.sites.forEach(([liste, c, rr]) => liste.forEach(p => { const q = P(p), k = v.proj(q)[3]; pr.push({ k: 'pt', p: q, r: Math.max(3, 2 * S.r * rr * frac * v.f * k), c }); }));
    return pr;
  }

  /* ================= Schémas du cours ================= */

  /* §4 — maille CFC en perspective, rayon des sphères réglable (contact : a√2 = 4R) */
  I.figure('cri-cfc', {
    titre: 'Maille cubique à faces centrées : sphères qui se touchent le long de la diagonale d\'une face',
    vue: [560, 340], vueEtroite: [360, 360],
    troisD: { az: -28, el: 22, f: 95, fEtroit: 72, dy: 18 },
    reglages: [{ id: 'fr', lib: 'Rayon des sphères (en fraction du rayon de contact)', min: 0.15, max: 1, pas: 0.05, val: 0.35, fmt: v => nb(v, 2) }],
    dessiner(f){
      const S = STRUCT.cfc, pr = maille(S, f.P.fr, f.v3, f);
      // diagonale d'une face (contact)
      pr.push({ k: 'seg', a: [-1, -1, 1], b: [1, 1, 1], c: 'green', l: 2, tiret: '5 4' });
      f.scene(pr);
      const N = f.etroit;
      I.texte(f.svg, 12, 22, N ? (f.P.fr >= 0.99 ? 'contact : a√2 = 4R, compacité 0,74' : '4 atomes par maille') : f.P.fr >= 0.99 ? 'contact : diagonale de face a√2 = 4R, compacité π/(3√2) = 0,74' : '8 sommets (×1/8) + 6 faces (×1/2) : 4 atomes par maille', { class: 'lab-b' });
      I.texte(f.svg, 12, 40, (N ? 'volume occupé : ' : 'occupation du volume par les sphères : ') + nb(100 * S.compacite * f.P.fr ** 3, 1) + ' %' + (N ? '' : ' ; coordinence 12 (glisser pour tourner)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — sites interstitiels de la maille CFC : octaédriques (4 par maille) et tétraédriques (8) */
  I.figure('cri-sites', {
    titre: 'Sites interstitiels de la maille CFC : octaédriques et tétraédriques',
    vue: [560, 340], vueEtroite: [360, 360],
    troisD: { az: -24, el: 20, f: 95, fEtroit: 72, dy: 18 },
    reglages: [{ id: 'type', lib: 'Sites', type: 'choix', options: [['o', 'octaédriques'], ['t', 'tétraédriques']], val: 'o' }],
    dessiner(f){
      const S = STRUCT.cfc, pr = maille(S, 0.3, f.v3, f), P = p => [2 * p[0] - 1, 2 * p[2] - 1, 2 * p[1] - 1];
      const sites = f.P.type === 'o' ? centre.concat(aretes) : tetra, rs = f.P.type === 'o' ? 0.414 : 0.225;
      sites.forEach(p => { const q = P(p), k = f.v3.proj(q)[3]; pr.push({ k: 'pt', p: q, r: Math.max(3, 2 * S.r * rs * 0.6 * f.v3.f * k), c: f.P.type === 'o' ? 'green' : 'amber' }); });
      // polyèdre de coordination du site central (octaèdre des faces) ou d'un site tétraédrique
      if(f.P.type === 'o'){ const F = faces.map(P); [[0, 2, 4], [0, 2, 5], [0, 3, 4], [0, 3, 5], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5]].forEach(t => pr.push({ k: 'poly', pts: t.map(i => F[i]), c: 'green', a: 0.1 })); }
      else { const sommets = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]].map(P); [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].forEach(t => pr.push({ k: 'poly', pts: t.map(i => sommets[i]), c: 'amber', a: 0.16 })); }
      f.scene(pr);
      const o = f.P.type === 'o';
      const N = f.etroit;
      I.texte(f.svg, 12, 22, N ? (o ? '4 sites octaédriques par maille' : '8 sites tétraédriques par maille') : o ? 'octaédriques : centre du cube + 12 milieux d\'arêtes (×1/4) = 4 par maille' : 'tétraédriques : centres des 8 petits cubes d\'arête a/2 = 8 par maille', { class: 'lab-b' });
      I.texte(f.svg, 12, 40, (N ? 'rayon maximal : ' : 'rayon maximal de l\'atome inséré (habitabilité) : ') + (o ? '(√2 − 1) R = 0,414 R' : '(√(3/2) − 1) R = 0,225 R'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cri-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'cfc';
    const v = I.vue3D({ az: -30, el: 22 });
    const P = {};
    function lire(){ P.fr = +$('fr').value; $('fr-val').textContent = nb(P.fr, 2); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, S = STRUCT[mode];
      v.cx = W / 2; v.cy = H / 2 + 10; v.f = Math.min(W, H) * 0.26;
      I.scene3D(v, maille(S, P.fr, v), T);
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('glisser pour tourner la vue', W - 10, 8);
      const a = S.a * 1e-12, rho = S.Z * S.M * 1e-3 / (NA * a ** 3), Cp = compacite(S);
      const rayon = S.ions ? 'r(Cl⁻) = ' + S.ions[0] + ' pm, r(cation) = ' + S.ions[1] + ' pm' : 'R = ' + nb(S.r * S.a, 0) + ' pm (contact)';
      badge(S.ions ? 'Cristal ionique : chaque ion est entouré d\'ions de signe opposé (coordinence ' + S.coord + ')' : 'Cristal ' + (mode === 'diamant' ? 'covalent : chaque atome forme 4 liaisons' : 'métallique : empilement de sphères identiques'));
      info([['Structure', S.nom], ['Population de la maille Z', S.Z + (S.ions ? ' motifs' : ' atomes')], ['Coordinence', String(S.coord) + (S.ions ? ' (cation-anion)' : '')], ['Compacité', nb(Cp, 3)], ['Masse volumique Z M/(NA a³)', nb(rho / 1000, 2) + ' g/cm³ (a = ' + S.a + ' pm ; ' + rayon + ')']]);
      dessiner.etat = { mode, rho, Cp };
    }
    window.drawCri = dessiner;

    document.querySelectorAll('#cri-simu [data-cri-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.criMode;
      document.querySelectorAll('#cri-simu [data-cri-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#cri-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    v.attacher(canvas, dessiner);
    lire();
  })();
})();
