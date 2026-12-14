/* ===== Précipitation, 1ʳᵉ année (precipitation, préfixe pre) =====
   Schémas interactifs du cours (§6 : effet d'ion commun, solubilité de AgCl dans une solution de chlorure ;
   §7 : solubilité d'un hydroxyde ou d'un sel d'acide faible en fonction du pH) et simulateur
   « Précipitation » : critère de précipitation (quotient initial et final, Ks, quantité de solide formée),
   titrage des chlorures par les ions argent avec l'indicateur de Mohr, titrage successif des iodures et
   des chlorures (précipitations compétitives de AgI et AgCl), séparation d'hydroxydes par le pH.
   Équilibres résolus exactement (bilan de matière, dichotomie sur pAg). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');
  const KS = { AgCl: Math.pow(10, -9.75), AgI: Math.pow(10, -16.1), Ag2CrO4: Math.pow(10, -11.95) };
  /* état final d'un mélange d'ions argent (Ag_tot) avec des anions X⁻ (totaux, Ks) : [Ag⁺] tel que
     [Ag⁺] + Σ max(0, X_tot − Ks/[Ag⁺]) = Ag_tot (fonction croissante de [Ag⁺]) ; renvoie [Ag⁺] et les solides */
  function etat(Agt, anions){
    const g = a => a + anions.reduce((s, [Xt, Ks]) => s + Math.max(0, Xt - Ks / a), 0) - Agt;
    let lo = -30, hi = Math.log10(Math.max(Agt, 1e-30)) + 0.01;
    if(Agt <= 0) return { ag: 0, solides: anions.map(() => 0) };
    for(let i = 0; i < 100; i++){ const m = (lo + hi) / 2; if(g(Math.pow(10, m)) > 0) hi = m; else lo = m; }
    const ag = Math.pow(10, (lo + hi) / 2); return { ag, solides: anions.map(([Xt, Ks]) => Math.max(0, Xt - Ks / ag)) };
  }

  /* ================= Schémas du cours ================= */

  /* §6 — s(s + c) = Ks pour AgCl dans NaCl à c ; coordonnées logarithmiques */
  I.figure('pre-solubilite', {
    titre: 'Effet d\'ion commun : la solubilité de AgCl chute dans une solution de chlorure',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'lc', lib: 'Concentration en chlorure de sodium (échelle logarithmique)', min: -8, max: 0, pas: 0.05, val: -3, fmt: v => I.sci(Math.pow(10, v), 2) + ' mol/L' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ks = KS.AgCl, s0 = Math.sqrt(Ks), s = c => (-c + Math.sqrt(c * c + 4 * Ks)) / 2, la = -8, lb = 0, sa = -10, sb = -4;
      const x0 = N ? 44 : 54, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = l => x0 + (x1 - x0) * (l - la) / (lb - la), Y = l => y0 - (y0 - y1) * (l - sa) / (sb - sa);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [-8, -6, -4, -2, 0].forEach(l => texte(f.svg, X(l), y0 + 16, '10' + (l ? String(l).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : '⁰'), { class: 'lab-muted', 'text-anchor': 'middle' }));
      [-10, -8, -6, -4].forEach(l => texte(f.svg, x0 - 4, Y(l) + 4, '10' + String(l).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'c (mol/L)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'solubilité s (mol/L)', { class: 'lab-muted' });
      const q = []; for(let i = 0; i <= 300; i++){ const l = la + (lb - la) * i / 300; q.push([X(l), Y(Math.log10(s(Math.pow(10, l))))]); }
      el('polyline', { points: I.pts(q), class: 'sk-accent', 'stroke-width': 2.6, fill: 'none' });
      el('line', { x1: X(la), y1: Y(Math.log10(s0)), x2: X(lb), y2: Y(Math.log10(s0)), class: 'sk-dash' });
      el('line', { x1: X(Math.log10(s0) - 1), y1: Y(Math.log10(Ks) - Math.log10(s0) + 1), x2: X(lb), y2: Y(Math.log10(Ks)), class: 'sk-muted', 'stroke-dasharray': '4 4' });
      el('circle', { cx: X(Math.log10(s0)), cy: Y(Math.log10(s0)), r: 4, class: 'fl-ink' });
      const c = Math.pow(10, P.lc), sc = s(c); el('circle', { cx: X(P.lc), cy: Y(Math.log10(sc)), r: 6, class: 'fl-green' });
      texte(f.svg, 12, 22, 's = ' + I.sci(sc, 2) + ' mol/L' + (N ? ' (÷ ' + nb(s0 / sc, s0 / sc < 10 ? 2 : 0) + ')' : ', soit ' + nb(s0 / sc, s0 / sc < 10 ? 2 : 0) + ' fois moins que dans l\'eau pure'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'eau pure : s₀ = ' + I.sci(s0, 2) + ' mol/L' + (N ? '' : ' ; si c ≫ s₀, s ≈ Ks/c (pente −1)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — pS = −log s en fonction du pH (là où le solide est présent) */
  I.figure('pre-ph', {
    titre: 'Influence du pH sur la solubilité : hydroxydes et sels d\'acides faibles',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'sol', lib: 'Solide', type: 'choix', options: [['cu', 'Cu(OH)₂'], ['al', 'Al(OH)₃ (amphotère)'], ['caf', 'CaF₂']], val: 'al' },
      { id: 'ph', lib: 'pH', min: 0, max: 14, pas: 0.1, val: 6, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit;
      const s = ph => { const oh = Math.pow(10, ph - 14), h = Math.pow(10, -ph);
        if(P.sol === 'cu') return Math.pow(10, -19.7) / (oh * oh);
        if(P.sol === 'al') return Math.pow(10, -32) / (oh * oh * oh) + 10 * oh;
        const a = 1 / (1 + h / Math.pow(10, -3.2)); return Math.cbrt(Math.pow(10, -10.4) / (4 * a * a)); };
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = p => x0 + (x1 - x0) * p / 14, Y = pS => y0 - (y0 - y1) * (pS + 2) / 14;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [0, 2, 4, 6, 8, 10, 12, 14].forEach(p => texte(f.svg, X(p), y0 + 16, String(p), { class: 'lab-muted', 'text-anchor': 'middle' })); [0, 4, 8].forEach(p => texte(f.svg, x0 - 4, Y(p) + 4, String(p), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'pH', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'pS = −log s (plus grand : moins soluble)', { class: 'lab-muted' });
      const q = []; for(let i = 0; i <= 280; i++){ const p = 14 * i / 280, v = -Math.log10(s(p)); if(v >= -2 && v <= 12) q.push([X(p), Y(v)]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      const v = -Math.log10(s(P.ph)); el('circle', { cx: X(P.ph), cy: Y(Math.max(-2, Math.min(12, v))), r: 6, class: 'fl-accent' });
      const nom = { cu: 'Cu(OH)₂ : pS = 2 pH − 8,3, solubilité divisée par 100 par unité de pH', al: 'Al(OH)₃ : soluble en milieu acide (Al³⁺) et basique (Al(OH)₄⁻), minimum vers pH 6', caf: 'CaF₂ : plus soluble en milieu acide (F⁻ capté par H⁺, pKa = 3,2)' }[P.sol];
      texte(f.svg, 12, 22, N ? 'pS = ' + nb(v, 2) + ' à pH ' + nb(P.ph, 1) : nom, { class: 'lab-b' });
      texte(f.svg, 12, 40, 'à pH ' + nb(P.ph, 1) + ' : s = ' + I.sci(s(P.ph), 2) + ' mol/L', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('pre-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'critere';
    const P = {};
    const CTRL = { critere: ['lag', 'lcl'], titrage: ['V', 'lcr'], competitif: ['V'], hydroxydes: ['ph', 'lcm'] };
    const TOUS = ['lag', 'lcl', 'V', 'lcr', 'ph', 'lcm'];
    const FMT = { lag: v => I.sci(Math.pow(10, v), 2) + ' mol/L', lcl: v => I.sci(Math.pow(10, v), 2) + ' mol/L', V: v => nb(v, 1) + ' mL', lcr: v => I.sci(Math.pow(10, v), 2) + ' mol/L', ph: v => nb(v, 1), lcm: v => I.sci(Math.pow(10, v), 2) + ' mol/L' };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(!e) return; P[k] = +e.value; const v = $(k + '-val'); if(v) v.textContent = FMT[k](P[k]); });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    const pAg = a => -Math.log10(a);
    const POL = '"Source Sans 3", system-ui, sans-serif';
    /* hydroxydes du mode « Séparation par le pH » : pKs, exposant n, aluminate (Al(OH)₃ + HO⁻ = Al(OH)₄⁻, K = 10) */
    const HYD = [
      { nom: 'Fe³⁺', sol: 'Fe(OH)₃', pKs: 38, n: 3, coul: 'amber' },
      { nom: 'Al³⁺', sol: 'Al(OH)₃', pKs: 32, n: 3, K: 10, coul: 'green' },
      { nom: 'Cu²⁺', sol: 'Cu(OH)₂', pKs: 19.7, n: 2, coul: 'accent2' },
      { nom: 'Mg²⁺', sol: 'Mg(OH)₂', pKs: 11.2, n: 2, coul: 'accent' }
    ];
    // pourcentage de l'élément précipité à pH donné, pour une concentration totale c (solide présent si s < c)
    const precipite = (h, ph, c) => { const w = Math.pow(10, ph - 14), s = Math.pow(10, -h.pKs) / Math.pow(w, h.n) + (h.K ? h.K * w : 0); return s >= c ? 0 : 100 * (1 - s / c); };
    const pct = x => x >= 99.995 ? '> 99,99 %' : x > 0 && x < 0.01 ? '< 0,01 %' : nb(x, x > 99 ? 2 : 1) + ' %';

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 46 : 60, gl = W - gx - 18;

      if(mode === 'critere'){
        // mélange : Ag⁺ à a et Cl⁻ à c (concentrations juste après le mélange) ; Q = a c comparé à Ks
        const a = Math.pow(10, P.lag), c = Math.pow(10, P.lcl), Q = a * c, Ks = KS.AgCl, E = etat(a, [[c, Ks]]), x = E.solides[0], Qf = E.ag * (c - x);
        const la = -16, lb = -2, b = { x: gx, y: 56, l: gl, h: 50 }, X = l => b.x + b.l * (Math.max(la, Math.min(lb, l)) - la) / (lb - la), lK = Math.log10(Ks), ya = b.y + 34;
        // bande : précipité à droite de log Ks
        ctx.fillStyle = C.accent; ctx.globalAlpha = 0.12; ctx.fillRect(X(lK), b.y, b.x + b.l - X(lK), b.h); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.l, b.h);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(b.x, ya); ctx.lineTo(b.x + b.l, ya); ctx.stroke();
        ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted; ctx.textBaseline = 'top';
        for(let l = la; l <= lb; l += 2){ const px = X(l); ctx.beginPath(); ctx.moveTo(px, ya - 4); ctx.lineTo(px, ya + 4); ctx.stroke(); if(!compact || (l - la) % 4 === 0){ ctx.textAlign = l === la ? 'left' : l === lb ? 'right' : 'center'; ctx.fillText(moins(l), px, b.y + b.h + 4); } }
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(lK), b.y); ctx.lineTo(X(lK), b.y + b.h); ctx.stroke();
        ctx.font = '13px ' + POL; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(compact ? 'log Q (quotient de réaction)' : 'log Q, quotient de réaction de AgCl(s) = Ag⁺ + Cl⁻', b.x, 20);
        ctx.fillStyle = C.accent; ctx.textAlign = 'center'; ctx.fillText('log Ks = −9,75', X(lK), b.y - 6);
        ctx.font = '12px ' + POL; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.fillText(compact ? 'limpide' : 'pas de précipité', b.x + 6, b.y + 15); ctx.textAlign = 'right'; ctx.fillText('précipité', b.x + b.l - 6, b.y + 15);
        // Q initial (plein) → Q final (creux)
        const xi = X(Math.log10(Q)), xf = X(Math.log10(Qf));
        if(Math.abs(xi - xf) > 12) I.fleche(ctx, xi - 9, ya, xf + 9, ya, T.chap, 2, 8);
        ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(xi, ya, 7, 0, 2 * Math.PI); ctx.fill();
        if(Math.abs(xi - xf) > 1){ ctx.fillStyle = C.paper; ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(xf, ya, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); }
        ctx.font = '12px ' + POL; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const yl = b.y + b.h + 30; ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(b.x + 6, yl, 5, 0, 2 * Math.PI); ctx.fill(); ctx.fillStyle = C.ink; ctx.fillText('Q initial', b.x + 16, yl);
        const xl2 = b.x + (compact ? 96 : 120); ctx.fillStyle = C.paper; ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xl2, yl, 5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText('Q final (= Ks si précipité)', xl2 + 10, yl);
        // barres : devenir de l'argent et du chlorure (en % de la quantité apportée)
        const top = b.y + b.h + 62, by = H - 64, bh = by - top, bw = compact ? 56 : 70, pas = compact ? Math.min(110, (W - 60) / 3) : 170, bx = (W - 2 * pas - bw) / 2;
        ctx.font = '12px ' + POL; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('En % de la quantité apportée :', Math.max(8, bx - (compact ? 20 : 0)), top - 8);
        [['Ag⁺ dissous', E.ag / a, E.ag, T.chap], ['AgCl solide', x / a, x, C.accent], ['Cl⁻ dissous', (c - x) / c, c - x, C.green]].forEach(([lib, fr, conc, col], k) => {
          const xb = bx + k * pas, hb = bh * Math.min(1, fr);
          ctx.fillStyle = col; ctx.globalAlpha = 0.6; ctx.fillRect(xb, by - hb, bw, hb); ctx.globalAlpha = 1; ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(xb + 0.5, by - bh + 0.5, bw, bh);
          ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = '12px ' + POL;
          ctx.fillText(lib, xb + bw / 2, by + 4); ctx.font = 'bold 12px ' + POL; ctx.fillText(nb(100 * fr, 1) + ' %', xb + bw / 2, by + 20); ctx.font = '12px ' + POL; ctx.fillStyle = C.muted; ctx.fillText(I.sci(conc, 1) + ' mol/L', xb + bw / 2, by + 36);
        });
        badge(Q > Ks ? 'Q > Ks : AgCl précipite jusqu\'à Q = Ks' : 'Q ≤ Ks : pas de précipité, la solution reste limpide', Q > Ks ? 'critique' : '');
        info([['Quotient initial Q = [Ag⁺][Cl⁻]', I.sci(Q, 2)], ['Produit de solubilité Ks', I.sci(Ks, 2)], ['AgCl précipité', I.sci(x, 3) + ' mol/L'], ['[Ag⁺] final', I.sci(E.ag, 3) + ' mol/L'], ['Proportion de l\'argent précipitée', nb(100 * x / a, 1) + ' %']]);
        dessiner.etat = { mode, x, Q, Qf };
      }

      if(mode === 'titrage' || mode === 'competitif'){
        // 10,0 mL de chlorure (et d'iodure) à 0,0154 mol/L titrés par Ag⁺ à 0,0100 mol/L ; chromate (Mohr) en titrage
        const V0 = 10, c0 = 0.0154, cA = 0.01, Vm = mode === 'titrage' ? 30 : 45, comp = mode === 'competitif', cr = Math.pow(10, P.lcr);
        const calc = V => { const Vt = V0 + V, Agt = cA * V / Vt, an = [[c0 * V0 / Vt, KS.AgCl]]; if(comp) an.unshift([c0 * V0 / Vt, KS.AgI]); return etat(Agt, an); };
        const Ve = c0 * V0 / cA;
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: Vm, ymin: 0, ymax: 16, nx: compact ? 3 : (comp ? 9 : 6), ny: 4, fmtX: v => nb(v, 0) + ' mL', fmtY: v => nb(v, 0), titreY: 'pAg = −log [Ag⁺]', titreX: compact ? 'V versé' : 'volume de nitrate d\'argent versé' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 1; i <= 500; i++){ const V = Vm * i / 500, p = pAg(calc(V).ag); i > 1 ? ctx.lineTo(G.X(V), G.Y(Math.min(16, p))) : ctx.moveTo(G.X(V), G.Y(Math.min(16, p))); } ctx.stroke();
        const Vc = Math.max(0.01, P.V), Ec = calc(Vc), pc = pAg(Ec.ag);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(Math.min(Vm, Vc)), G.Y(Math.min(16, pc)), 6, 0, 2 * Math.PI); ctx.fill();
        if(!comp){
          // indicateur de Mohr : Ag₂CrO₄ rouge quand [Ag⁺]² [CrO₄²⁻] > Ks
          const agRouge = Math.sqrt(KS.Ag2CrO4 / cr); let Vr = null; for(let i = 1; i <= 3000; i++){ const V = Vm * i / 3000; if(calc(V).ag >= agRouge){ Vr = V; break; } }
          ctx.strokeStyle = C.accent; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(pAg(agRouge))); ctx.lineTo(g.x + g.l, G.Y(pAg(agRouge))); ctx.stroke(); ctx.setLineDash([]);
          legende(ctx, C, g.x + 12, g.y + g.h - 20, [[compact ? 'apparition du rouge (Ag₂CrO₄)' : 'pAg d\'apparition du chromate d\'argent rouge', C.accent, true]]);
          const rouge = Ec.ag >= agRouge;
          badge(rouge ? 'Précipité rouge de chromate d\'argent : fin du titrage' : 'Précipité blanc de AgCl : les ions chlorure sont encore en excès', rouge ? 'critique' : '');
          info([['Volume équivalent', nb(Ve, 2) + ' mL'], ['Apparition du rouge', Vr ? nb(Vr, 2) + ' mL (écart ' + moins(nb(Vr - Ve, 2)) + ' mL)' : 'au-delà de ' + Vm + ' mL'], ['pAg au volume choisi', nb(pc, 2)], ['Concentration en chromate', I.sci(cr, 2) + ' mol/L'], ['AgCl formé', I.sci(Ec.solides[0] * (V0 + Vc) / 1000, 2) + ' mol']]);
          dessiner.etat = { mode, Vr, Ve };
        } else {
          ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); [Ve, 2 * Ve].forEach(v => { ctx.beginPath(); ctx.moveTo(G.X(v), g.y); ctx.lineTo(G.X(v), g.y + g.h); ctx.stroke(); }); ctx.setLineDash([]);
          ctx.font = 'bold 13px ' + POL; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('E₁', G.X(Ve) + 4, g.y + 6); ctx.fillText('E₂', G.X(2 * Ve) + 4, g.y + 6);
          const [xI, xCl] = Ec.solides;
          badge(Vc < Ve ? 'AgI, le moins soluble, précipite d\'abord' : Vc < 2 * Ve ? 'Iodure épuisé : AgCl précipite à son tour' : 'Ions argent en excès : les deux précipités sont formés', '');
          info([['Premier saut (iodure)', nb(Ve, 2) + ' mL'], ['Second saut (chlorure)', nb(2 * Ve, 2) + ' mL'], ['pAg au volume choisi', nb(pc, 2)], ['AgI ; AgCl formés (en mol/L)', I.sci(xI, 2) + ' ; ' + I.sci(xCl, 2)], ['pKs', 'AgI 16,1 ; AgCl 9,75']]);
          dessiner.etat = { mode, Ve };
        }
      }

      if(mode === 'hydroxydes'){
        // pourcentage de chaque métal précipité en fonction du pH, à la concentration totale c (volume constant)
        const c = Math.pow(10, P.lcm), ph = P.ph;
        const g = { x: gx, y: 30, l: gl, h: H - (compact ? 118 : 96) };
        const G = I.graphe(T, g, { xmin: 0, xmax: 14, ymin: 0, ymax: 100, nx: compact ? 7 : 14, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: 'part précipitée (%)', titreX: 'pH' });
        HYD.forEach((h, k) => {
          ctx.strokeStyle = C[h.coul]; ctx.lineWidth = 2.6; ctx.setLineDash(k % 2 ? [7, 4] : []); ctx.beginPath();
          for(let i = 0; i <= 560; i++){ const p = 14 * i / 560, y = G.Y(precipite(h, p, c)); i ? ctx.lineTo(G.X(p), y) : ctx.moveTo(G.X(p), y); }
          ctx.stroke(); ctx.setLineDash([]);
        });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(G.X(ph), g.y); ctx.lineTo(G.X(ph), g.y + g.h); ctx.stroke();
        HYD.forEach(h => { const v = precipite(h, ph, c); ctx.fillStyle = C[h.coul]; ctx.beginPath(); ctx.arc(G.X(ph), G.Y(v), 5, 0, 2 * Math.PI); ctx.fill(); });
        // légende sous le graphe (deux lignes au téléphone)
        ctx.font = '12px ' + POL; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        const yL = g.y + g.h + 34, larg = compact ? (W - 2 * gx + 40) / 2 : gl / 4;
        HYD.forEach((h, k) => { const lx = (compact ? gx - 20 : gx) + (compact ? (k % 2) * larg : k * larg), ly = yL + (compact ? Math.floor(k / 2) * 18 : 0);
          ctx.strokeStyle = C[h.coul]; ctx.lineWidth = 2.6; ctx.setLineDash(k % 2 ? [7, 4] : []); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 22, ly); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = C.ink; ctx.fillText(h.sol + ' (pKs ' + nb(h.pKs, h.pKs % 1 ? 1 : 0) + ')', lx + 28, ly); });
        const v = HYD.map(h => precipite(h, ph, c)), solides = HYD.filter((h, k) => v[k] >= 99).map(h => h.sol), dissous = HYD.filter((h, k) => v[k] <= 1).map(h => h.nom);
        const et = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0];
        badge('pH ' + nb(ph, 1) + ' : ' + (solides.length ? et(solides) + ' précipité' + (solides.length > 1 ? 's' : '') + ' (> 99 %)' : 'aucun hydroxyde précipité à 99 %') + (dissous.length ? ' ; ' + et(dissous) + ' en solution' : ''), solides.length && dissous.length ? 'critique' : '');
        info(HYD.map((h, k) => [h.sol + ' précipité', pct(v[k])]).concat([['Concentration de chaque ion', I.sci(c, 2) + ' mol/L']]));
        dessiner.etat = { mode, v };
      }
    }
    window.drawPre = dessiner;

    document.querySelectorAll('#pre-simu [data-pre-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.preMode;
      const D = { titrage: { V: 12 }, competitif: { V: 10 } }[mode] || {}; Object.keys(D).forEach(c => { const e = $(c); if(e) e.value = D[c]; });
      document.querySelectorAll('#pre-simu [data-pre-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#pre-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
