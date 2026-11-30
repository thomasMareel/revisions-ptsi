/* ===== Précipitation, 1ʳᵉ année (precipitation, préfixe pre) =====
   Schémas interactifs du cours (§6 : effet d'ion commun, solubilité de AgCl dans une solution de chlorure ;
   §7 : solubilité d'un hydroxyde ou d'un sel d'acide faible en fonction du pH) et simulateur
   « Précipitation » : critère de précipitation (quotient et Ks, quantité de solide formée), titrage des
   chlorures par les ions argent avec l'indicateur de Mohr, précipitations compétitives de AgI et AgCl.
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
    const CTRL = { critere: ['lag', 'lcl'], titrage: ['V', 'lcr'], competitif: ['V'] };
    const TOUS = ['lag', 'lcl', 'V', 'lcr'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('lag-val').textContent = I.sci(Math.pow(10, P.lag), 2) + ' mol/L'; $('lcl-val').textContent = I.sci(Math.pow(10, P.lcl), 2) + ' mol/L'; $('V-val').textContent = nb(P.V, 1) + ' mL'; $('lcr-val').textContent = I.sci(Math.pow(10, P.lcr), 2) + ' mol/L';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    const pAg = a => -Math.log10(a);

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 46 : 60, gl = W - gx - 18;

      if(mode === 'critere'){
        // mélange (volumes égaux, concentrations après mélange) : Ag⁺ à a, Cl⁻ à c ; Q = a c comparé à Ks
        const a = Math.pow(10, P.lag), c = Math.pow(10, P.lcl), Q = a * c, Ks = KS.AgCl, E = etat(a, [[c, Ks]]), x = E.solides[0];
        // axe pQ : le point (log Q) et la frontière log Ks
        const g = { x: gx, y: 40, l: gl, h: 70 }, la = -16, lb = -2, X = l => g.x + g.l * (l - la) / (lb - la);
        ctx.fillStyle = C.accent; ctx.globalAlpha = 0.15; ctx.fillRect(X(Math.log10(Ks)), g.y, g.x + g.l - X(Math.log10(Ks)), g.h); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(g.x, g.y + g.h / 2); ctx.lineTo(g.x + g.l, g.y + g.h / 2); ctx.stroke();
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(Math.log10(Ks)), g.y); ctx.lineTo(X(Math.log10(Ks)), g.y + g.h); ctx.stroke();
        ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(X(Math.max(la, Math.min(lb, Math.log10(Q)))), g.y + g.h / 2, 8, 0, 2 * Math.PI); ctx.fill();
        ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText('log Q (quotient de réaction de AgCl(s) = Ag⁺ + Cl⁻)', g.x, g.y - 6); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('log Ks = −9,75', X(Math.log10(Ks)), g.y + g.h + 4); ctx.fillStyle = C.muted; ctx.fillText('pas de précipité', X((la + Math.log10(Ks)) / 2), g.y + g.h + 4); ctx.fillText('précipité', X((lb + Math.log10(Ks)) / 2), g.y + g.h + 4);
        // barres : quantités dissoutes et précipitées (en fraction de la quantité initiale d'argent)
        const bx = gx + 40, by = H - 50, bh = H - 230;
        [['Ag⁺ dissous', E.ag / a, T.chap], ['AgCl solide', x / a, C.accent], ['Cl⁻ dissous', (c - x) / c, C.green]].forEach(([lib, fr, col], k) => { const xb = bx + k * (compact ? 100 : 150); ctx.fillStyle = col; ctx.globalAlpha = 0.6; ctx.fillRect(xb, by - bh * Math.min(1, fr), 60, bh * Math.min(1, fr)); ctx.globalAlpha = 1; ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(xb, by - bh, 60, bh); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillText(lib, xb + 30, by + 4); ctx.fillText(nb(100 * fr, 1) + ' %', xb + 30, by + 20); });
        badge(Q > Ks ? 'Q > Ks : précipitation de AgCl jusqu\'à Q = Ks' : 'Q < Ks : pas de précipité, la solution reste limpide', Q > Ks ? 'critique' : '');
        info([['Quotient initial Q = [Ag⁺][Cl⁻]', I.sci(Q, 2)], ['Produit de solubilité Ks', I.sci(Ks, 2)], ['AgCl précipité', I.sci(x, 3) + ' mol/L'], ['[Ag⁺] final', I.sci(E.ag, 3) + ' mol/L'], ['Proportion de l\'argent précipitée', nb(100 * x / a, 2) + ' %']]);
        dessiner.etat = { mode, x };
      }

      if(mode === 'titrage' || mode === 'competitif'){
        // 10,0 mL de chlorure (et d'iodure) à 0,0154 mol/L titrés par Ag⁺ à 0,0100 mol/L ; chromate (Mohr) en titrage
        const V0 = 10, c0 = 0.0154, cA = 0.01, Vm = mode === 'titrage' ? 30 : 45, comp = mode === 'competitif', cr = Math.pow(10, P.lcr);
        const calc = V => { const Vt = V0 + V, Agt = cA * V / Vt, an = [[c0 * V0 / Vt, KS.AgCl]]; if(comp) an.unshift([c0 * V0 / Vt, KS.AgI]); return etat(Agt, an); };
        const Ve = c0 * V0 / cA;
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: Vm, ymin: 0, ymax: 16, nx: 6, ny: 4, fmtX: v => nb(v, 0) + ' mL', fmtY: v => nb(v, 0), titreY: 'pAg = −log [Ag⁺]', titreX: 'volume de nitrate d\'argent versé' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 1; i <= 500; i++){ const V = Vm * i / 500, p = pAg(calc(V).ag); i > 1 ? ctx.lineTo(G.X(V), G.Y(Math.min(16, p))) : ctx.moveTo(G.X(V), G.Y(Math.min(16, p))); } ctx.stroke();
        const Vc = Math.max(0.01, P.V), Ec = calc(Vc), pc = pAg(Ec.ag);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(Math.min(Vm, Vc)), G.Y(Math.min(16, pc)), 6, 0, 2 * Math.PI); ctx.fill();
        if(!comp){
          // indicateur de Mohr : Ag₂CrO₄ rouge quand [Ag⁺]² [CrO₄²⁻] > Ks
          const agRouge = Math.sqrt(KS.Ag2CrO4 / cr); let Vr = null; for(let i = 1; i <= 3000; i++){ const V = Vm * i / 3000; if(calc(V).ag >= agRouge){ Vr = V; break; } }
          ctx.strokeStyle = C.accent; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(pAg(agRouge))); ctx.lineTo(g.x + g.l, G.Y(pAg(agRouge))); ctx.stroke(); ctx.setLineDash([]);
          legende(ctx, C, g.x + 12, g.y + g.h - 40, [['pAg d\'apparition du chromate d\'argent rouge', C.accent, true]]);
          const rouge = Ec.ag >= agRouge;
          badge(rouge ? 'Précipité rouge de chromate d\'argent : fin du titrage' : 'Précipité blanc de AgCl : les ions chlorure sont encore en excès', rouge ? 'critique' : '');
          info([['Volume équivalent', nb(Ve, 2) + ' mL'], ['Apparition du rouge', Vr ? nb(Vr, 2) + ' mL (écart ' + moins(nb(Vr - Ve, 2)) + ' mL)' : 'au-delà'], ['pAg au volume choisi', nb(pc, 2)], ['Concentration en chromate', I.sci(cr, 2) + ' mol/L'], ['AgCl formé', I.sci(Ec.solides[0] * (V0 + Vc) / 1000, 2) + ' mol']]);
          dessiner.etat = { mode, Vr, Ve };
        } else {
          ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); [Ve, 2 * Ve].forEach(v => { ctx.beginPath(); ctx.moveTo(G.X(v), g.y); ctx.lineTo(G.X(v), g.y + g.h); ctx.stroke(); }); ctx.setLineDash([]);
          const [xI, xCl] = Ec.solides;
          badge(Vc < Ve ? 'AgI, le moins soluble, précipite d\'abord' : Vc < 2 * Ve ? 'Iodure épuisé : AgCl précipite à son tour' : 'Ions argent en excès : les deux précipités sont formés', '');
          info([['Premier saut (iodure)', nb(Ve, 2) + ' mL'], ['Second saut (chlorure)', nb(2 * Ve, 2) + ' mL'], ['pAg au volume choisi', nb(pc, 2)], ['AgI ; AgCl formés (en mol/L)', I.sci(xI, 2) + ' ; ' + I.sci(xCl, 2)], ['pKs', 'AgI 16,1 ; AgCl 9,75']]);
          dessiner.etat = { mode };
        }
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
