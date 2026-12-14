/* ===== Cristaux, 1ʳᵉ année (cristallin, préfixe cri) =====
   Schémas interactifs du cours, en trois dimensions (§4 : maille cubique à faces centrées, sphères dures
   de rayon réglable, contact le long de la diagonale d'une face ; §6 : sites interstitiels octaédriques et
   tétraédriques de la maille CFC, rayon maximal de l'atome inséré) et simulateur « Structures
   cristallines » (six cas) : cuivre CFC, fer α cubique centré, diamant, chlorure de sodium, chlorure de
   césium, sites interstitiels de la CFC (fer γ) ; contact, population, coordinence, compacité, masse
   volumique calculée et confrontée à la mesure, vue orientable. Socle : commun.js (moteur 3D). */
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
  /* structures : sites (positions, couleur, rayon relatif au rayon r de l'entité principale) ; a (pm), M (g/mol) ;
     r : rayon de contact de l'entité principale, en unités de a ; rhoMes : masse volumique mesurée (g/cm³).
     Ions : rayon de Cl⁻ = 181 pm, rayon du cation déduit du contact (§10 : 101 pm pour Na⁺, 176 pm pour Cs⁺). */
  const rNa = 564.0 / 2 - 181, rCs = 412.3 * S3 / 2 - 181;
  const STRUCT = {
    cfc: { nom: 'cuivre', a: 361.5, M: 63.55, Z: 4, coord: '12', sites: [[coins, 'chap', 1], [faces, 'accent', 1]], r: S2 / 4, compacite: Math.PI / (3 * S2), rhoMes: 8.96,
      contact: 'diagonale d\'une face, a√2 = 4R', rayon: 'R', pop: '8 × 1/8 + 6 × 1/2 = 4 atomes',
      badge: 'Cristal métallique : cuivre, cubique à faces centrées (structure à connaître)', legende: 'un seul élément ; couleur = position : sommet (×1/8), centre de face (×1/2)' },
    cc: { nom: 'fer α', a: 286.65, M: 55.85, Z: 2, coord: '8', sites: [[coins, 'chap', 1], [centre, 'accent', 1]], r: S3 / 4, compacite: Math.PI * S3 / 8, rhoMes: 7.874,
      contact: 'grande diagonale, a√3 = 4R', rayon: 'R', pop: '8 × 1/8 + 1 = 2 atomes',
      badge: 'Cristal métallique : fer α, cubique centré (structure fournie)', legende: 'un seul élément ; couleur = position : sommet (×1/8), centre du cube (×1)' },
    diamant: { nom: 'diamant', a: 356.7, M: 12.01, Z: 8, coord: '4 (tétraèdre)', sites: [[coins, 'chap', 1], [faces, 'chap', 1], [tetraDiamant, 'accent', 1]], r: S3 / 8, compacite: Math.PI * S3 / 16, liaisons: true, rhoMes: 3.515,
      contact: 'quart de grande diagonale, a√3/4 = 2r', rayon: 'r', pop: '4 (réseau CFC) + 4 (sites T) = 8 atomes',
      badge: 'Cristal covalent : diamant, chaque atome forme 4 liaisons (structure fournie)', legende: 'carbone : réseau CFC (bleu) et moitié des sites tétraédriques (rouge)' },
    nacl: { nom: 'chlorure de sodium', a: 564.0, M: 58.44, Z: 4, coord: '6/6', sites: [[coins, 'green', 1], [faces, 'green', 1], [aretes, 'amber', rNa / 181], [centre, 'amber', rNa / 181]], r: 181 / 564.0, ions: [181, rNa, 'Na⁺', S2 - 1], rhoMes: 2.165,
      contact: 'arête, a = 2(r₊ + r₋)', pop: '4 Cl⁻ + 4 Na⁺ : 4 motifs NaCl',
      badge: 'Cristal ionique : chlorure de sodium, coordinence 6/6 (structure fournie)', legende: 'vert : Cl⁻ (réseau CFC) ; orange : Na⁺ (tous les sites octaédriques)' },
    cscl: { nom: 'chlorure de césium', a: 412.3, M: 168.36, Z: 1, coord: '8/8', sites: [[coins, 'green', 1], [centre, 'amber', rCs / 181]], r: 181 / 412.3, ions: [181, rCs, 'Cs⁺', S3 - 1], rhoMes: 3.988,
      contact: 'grande diagonale, a√3 = 2(r₊ + r₋)', pop: '8 × 1/8 Cl⁻ + 1 Cs⁺ : 1 motif CsCl',
      badge: 'Cristal ionique : chlorure de césium, coordinence 8/8 (structure fournie)', legende: 'vert : Cl⁻ aux sommets ; orange : Cs⁺ au centre (ce n\'est pas une cubique centrée)' },
    sites: { nom: 'fer γ à 912 °C', a: 364.7, M: 55.85, Z: 4, sites: [[coins, 'chap', 1], [faces, 'accent', 1], [centre.concat(aretes), 'green', S2 - 1], [tetra, 'amber', Math.sqrt(1.5) - 1]], r: S2 / 4, compacite: Math.PI / (3 * S2),
      badge: 'Sites interstitiels de la CFC : chaque petite sphère est le plus gros atome insérable sans déformation', legende: 'vert : sites octaédriques (4) ; orange : sites tétraédriques (8) ; bleu et rouge : fer' }
  };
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
    const v = I.vue3D({ az: -30, el: 20 });
    const P = {};
    const pc = x => nb(Math.abs(x), 1);
    // nombre affiché avec les décimales de sa donnée (286,65 pm ; 2,165 g/cm³)
    const tel = x => nb(x, Math.max(1, (String(x).split('.')[1] || '').length));
    // découpe un texte en lignes de largeur au plus L (mesurée sur la toile)
    function couper(ctx, txt, L){ const out = []; let l = ''; txt.split(' ').forEach(m => { const t = l ? l + ' ' + m : m; if(l && ctx.measureText(t).width > L){ out.push(l); l = m; } else l = t; }); if(l) out.push(l); return out; }
    function lire(){ P.fr = +$('fr').value; $('fr-val').textContent = nb(P.fr, 2); }
    function info(l){ for(let i = 1; i <= 6; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    /* cadrage d'un mode, calculé dans l'orientation initiale avec les sphères au contact (curseur à 1) :
       la maille ne change pas de taille quand on tourne la vue ou qu'on règle le rayon */
    function cadrer(S, W, H, haut, bas){
      const az = v.az, el = v.el; let mx = 0, my = 0;
      v.az = v.az0; v.el = v.el0; v.f = 1; v.cx = 0; v.cy = 0;
      S.sites.forEach(([liste, c, rr]) => liste.forEach(p => {
        const q = v.proj([2 * p[0] - 1, 2 * p[2] - 1, 2 * p[1] - 1]), r = 2 * S.r * rr * q[3];
        mx = Math.max(mx, Math.abs(q[0]) + r); my = Math.max(my, Math.abs(q[1]) + r);
      }));
      v.az = az; v.el = el;
      const h = H - haut - bas;
      v.f = Math.min((W - 12) / 2 / mx, h / 2 / my) / 1.08;   // marge pour les rotations
      v.cx = W / 2; v.cy = haut + h / 2;
    }
    // écart relatif au réel, en pour cent
    function ecart(calc, mes){ const e = 100 * Math.abs(calc - mes) / mes; return e < 0.05 ? 'écart inférieur à 0,1 %' : 'écart ' + pc(e) + ' %'; }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, S = STRUCT[mode];
      ctx.font = '13px "Source Sans 3", system-ui, sans-serif';
      const leg = couper(ctx, S.legende, W - 20);
      cadrer(S, W, H, 14 + 17 * leg.length, 28);
      const pr = maille(S, P.fr, v);
      if(mode === 'sites'){
        const Q = p => [2 * p[0] - 1, 2 * p[2] - 1, 2 * p[1] - 1], F = faces.map(Q);
        [[0, 2, 4], [0, 2, 5], [0, 3, 4], [0, 3, 5], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5]].forEach(t => pr.push({ k: 'poly', pts: t.map(i => F[i]), c: 'green', a: 0.08 }));
        const st = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]].map(Q);
        [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].forEach(t => pr.push({ k: 'poly', pts: t.map(i => st[i]), c: 'amber', a: 0.14 }));
      }
      I.scene3D(v, pr, T);
      // légende des couleurs et mode d'emploi, en haut de la toile
      ctx.fillStyle = C.muted; ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'top';
      ctx.textAlign = 'left'; leg.forEach((t, i) => ctx.fillText(t, 10, 8 + 17 * i));
      ctx.textAlign = 'right'; ctx.fillText('glisser pour tourner', W - 10, H - 22);
      const a = S.a * 1e-12, rho = S.Z * S.M * 1e-3 / (NA * a ** 3) / 1000, Cp = compacite(S);
      const occ = 'au rayon affiché : ' + nb(100 * Cp * P.fr ** 3, 1) + ' % du volume';
      badge(S.badge);
      if(mode === 'sites'){
        const R = S.a * S2 / 4;
        info([
          ['Sites octaédriques', 'centre + 12 × 1/4 (milieux des arêtes) = 4 par maille ; 6 atomes voisins'],
          ['Sites tétraédriques', 'centres des 8 petits cubes d\'arête a/2 = 8 par maille ; 4 voisins'],
          ['Habitabilité octaédrique', 'r = (√2 − 1) R = 0,414 R = ' + nb((S2 - 1) * R, 1) + ' pm'],
          ['Habitabilité tétraédrique', 'r = (√(3/2) − 1) R = 0,225 R = ' + nb((Math.sqrt(1.5) - 1) * R, 1) + ' pm'],
          ['Fer γ à 912 °C', 'a = ' + tel(S.a) + ' pm ; contact a√2 = 4R : R = ' + nb(R, 1) + ' pm'],
          ['Confrontation au réel', 'carbone (≈ 77 pm) plus gros que le site octaédrique : inséré en site octaédrique en écartant le fer, au plus 2,1 % en masse']
        ]);
        dessiner.etat = { mode, rO: (S2 - 1) * R, rT: (Math.sqrt(1.5) - 1) * R };
        return;
      }
      let contact, coord = S.coord;
      if(S.ions){
        const [rm, rp, nomp, seuil] = S.ions, d = rm + rp;
        contact = S.contact + ' : r(' + nomp + ') = ' + nb(d, 0) + ' − ' + rm + ' = ' + nb(rp, 0) + ' pm';
        coord += ' (r₊/r₋ = ' + nb(rp / rm, 2) + ' ≥ ' + nb(seuil, 3) + ')';
      } else contact = S.contact + ' : ' + S.rayon + ' = ' + nb(S.r * S.a, 1) + ' pm';
      info([
        ['Contact (sphères dures)', contact],
        ['Population Z', S.pop],
        ['Coordinence', coord],
        ['Compacité', nb(Cp, 3) + ' (' + occ + ')'],
        ['Masse volumique Z M/(N_A a³)', nb(rho, 2) + ' g/cm³ (a = ' + tel(S.a) + ' pm ; M = ' + nb(S.M, 2) + ' g/mol)'],
        ['Confrontation au réel', 'mesurée : ' + tel(S.rhoMes) + ' g/cm³ ; ' + ecart(rho, S.rhoMes)]
      ]);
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
