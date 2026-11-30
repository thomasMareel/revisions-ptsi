/* ===== Cinétique chimique, 1ʳᵉ année (cinetique, préfixe cin) =====
   Schémas interactifs du cours (§7 : lois intégrées des ordres 0, 1, 2 depuis la même vitesse initiale,
   temps de demi-réaction ; §11 : loi d'Arrhenius, facteur multiplicatif de k entre deux températures) et
   simulateur « Cinétique » : concentration en fonction du temps pour un ordre choisi, méthode intégrale sur
   des mesures bruitées (laquelle des trois représentations est une droite ?), dégénérescence de l'ordre,
   influence de la température. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, R = 8.314, LN2 = Math.LN2;
  const moins = t => String(t).replace(/-/g, '−');
  // [A](t) pour l'ordre n (0, 1, 2), concentration initiale a, constante k
  const conc = (n, a, k, t) => n === 0 ? Math.max(0, a - k * t) : n === 1 ? a * Math.exp(-k * t) : a / (1 + a * k * t);
  const demi = (n, a, k) => n === 0 ? a / (2 * k) : n === 1 ? LN2 / k : 1 / (a * k);

  /* ================= Schémas du cours ================= */

  /* §7 — trois ordres, même vitesse initiale v₀ ; temps en unités de τ = [A]₀/v₀ ; dates de division par 2, 4, 8 */
  I.figure('cin-ordres', {
    titre: 'Ordres 0, 1 et 2 : même vitesse initiale, demi-réactions de durées différentes',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'n', lib: 'Ordre mis en évidence', type: 'choix', options: [['0', 'ordre 0'], ['1', 'ordre 1'], ['2', 'ordre 2']], val: '1' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, sel = +P.n, tm = 4.5;
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = t => x0 + (x1 - x0) * t / tm, Y = c => y0 - (y0 - y1) * c;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4].forEach(t => texte(f.svg, X(t), y0 + 16, t + 'τ', { class: 'lab-muted', 'text-anchor': 'middle' })); [0.5, 1].forEach(c => texte(f.svg, x0 - 4, Y(c) + 4, nb(c, 1), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x0 + 6, y1 - 8, '[A]/[A]₀', { class: 'lab-muted' });
      const cls = ['sk-accent', 'sk-chap', 'sk-green'], fl = ['fl-accent', 'fl-chap', 'fl-green'];
      [0, 1, 2].forEach(n => { const q = []; for(let i = 0; i <= 300; i++){ const t = tm * i / 300; q.push([X(t), Y(conc(n, 1, 1, t))]); } el('polyline', { points: I.pts(q), class: cls[n], 'stroke-width': n === sel ? 3 : 1.4, fill: 'none', opacity: n === sel ? 1 : 0.5 }); });
      // dates de division par 2, 4, 8 pour l'ordre choisi (v₀ = k[A]₀ⁿ = 1 en unités réduites, d'où k = 1)
      const dates = [0.5, 0.25, 0.125].map(c => sel === 0 ? 1 - c : sel === 1 ? Math.log(1 / c) : 1 / c - 1);
      dates.forEach((t, i) => { if(t <= tm){ const c = [0.5, 0.25, 0.125][i]; el('circle', { cx: X(t), cy: Y(c), r: 5, class: fl[sel] }); el('line', { x1: X(t), y1: Y(c), x2: X(t), y2: y0, class: cls[sel], 'stroke-width': 1, 'stroke-dasharray': '3 3' }); } });
      const durees = dates.map((t, i) => t - (i ? dates[i - 1] : 0));
      texte(f.svg, 12, 22, (N ? ['ordre 0 : demi-réactions de plus en plus courtes', 'ordre 1 : demi-réactions de durée constante', 'ordre 2 : demi-réactions de plus en plus longues'] : ['ordre 0 : chaque demi-réaction dure deux fois moins que la précédente', 'ordre 1 : demi-réactions de durée constante ln 2 τ', 'ordre 2 : chaque demi-réaction dure deux fois plus'])[sel], { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'durées : ' : 'durées des trois demi-réactions successives : ') + durees.map(d => nb(d, 3) + ' τ').join(' ; '), { class: 'lab-muted' });
      return {};
    }
  });

  /* §11 — k(T)/k(25 °C) = exp(−Ea/R (1/T − 1/T₀)), échelle logarithmique */
  I.figure('cin-arrhenius', {
    titre: 'Loi d\'Arrhenius : la constante de vitesse croît très vite avec la température',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'ea', lib: 'Énergie d\'activation Ea', min: 10, max: 150, pas: 5, val: 50, fmt: v => nb(v, 0) + ' kJ/mol' },
      { id: 't', lib: 'Température', min: -20, max: 100, pas: 1, val: 35, fmt: v => moins(nb(v, 0)) + ' °C' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ea = P.ea * 1000, T0 = 298.15, rap = t => Math.exp(-Ea / R * (1 / (t + 273.15) - 1 / T0));
      const la = -3, lb = 4, x0 = N ? 46 : 56, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = t => x0 + (x1 - x0) * (t + 20) / 120, Y = r => y0 - (y0 - y1) * (Math.log10(Math.max(1e-3, Math.min(1e4, r))) - la) / (lb - la);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [0, 25, 50, 75, 100].forEach(t => texte(f.svg, X(t), y0 + 16, t + ' °C', { class: 'lab-muted', 'text-anchor': 'middle' }));
      [0.01, 1, 100].forEach(r => texte(f.svg, x0 - 4, Y(r) + 4, nb(r, r < 1 ? 2 : 0), { class: 'lab-muted', 'text-anchor': 'end' }));
      el('line', { x1: x0, y1: Y(1), x2: x1, y2: Y(1), class: 'sk-dash' }); texte(f.svg, x0 + 6, y1 - 8, 'k / k(25 °C), échelle log', { class: 'lab-muted' });
      [50, 100].forEach(e => { if(e !== P.ea){ const q = []; for(let i = 0; i <= 200; i++){ const t = -20 + 120 * i / 200; q.push([X(t), Y(Math.exp(-e * 1000 / R * (1 / (t + 273.15) - 1 / T0)))]); } el('polyline', { points: I.pts(q), class: 'sk-grid', 'stroke-width': 1.4, fill: 'none' }); } });
      const q = []; for(let i = 0; i <= 200; i++){ const t = -20 + 120 * i / 200; q.push([X(t), Y(rap(t))]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      el('circle', { cx: X(P.t), cy: Y(rap(P.t)), r: 5.5, class: 'fl-accent' });
      const r10 = rap(35);
      texte(f.svg, 12, 22, (N ? moins(nb(P.t, 0)) + ' °C : k × ' : 'à ' + moins(nb(P.t, 0)) + ' °C, k est multiplié par ') + (rap(P.t) >= 1 ? nb(rap(P.t), rap(P.t) < 10 ? 2 : 0) : '1/' + nb(1 / rap(P.t), 1 / rap(P.t) < 10 ? 2 : 0)) + (N ? ' (réf. 25 °C)' : ' par rapport à 25 °C'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'de 25 à 35 °C : × ' + nb(r10, 2) + (N ? '' : ' ; courbes grises : Ea = 50 et 100 kJ/mol'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cin-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'ordre', bruit = null, cleB = '';
    const P = {};
    const CTRL = { ordre: ['n', 'a0', 'lk'], integrale: ['n', 'br'], degen: ['rB'], temp: ['ea', 'T'] };
    const TOUS = ['n', 'a0', 'lk', 'br', 'rB', 'ea', 'T'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      P.ordre = Math.round(P.n);
      $('n-val').textContent = 'ordre ' + P.ordre; $('a0-val').textContent = nb(P.a0, 2) + ' mol/L'; $('lk-val').textContent = I.sci(Math.pow(10, P.lk), 2) + (P.ordre === 0 ? ' mol/(L·s)' : P.ordre === 1 ? ' s⁻¹' : ' L/(mol·s)');
      $('br-val').textContent = nb(P.br, 0) + ' %'; $('rB-val').textContent = nb(P.rB, 1); $('ea-val').textContent = nb(P.ea, 0) + ' kJ/mol'; $('T-val').textContent = nb(P.T, 0) + ' °C';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // régression linéaire : pente, ordonnée, coefficient de corrélation
    function regression(xs, ys){ const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; }); const a = sxy / sxx; return { a, b: my - a * mx, r: sxy / Math.sqrt(sxx * syy) }; }
    // générateur pseudo-aléatoire reproductible (mesures bruitées stables)
    function hasard(graine){ let s = graine >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 64, gl = W - gx - 18;

      if(mode === 'ordre'){
        const n = P.ordre, a = P.a0, k = Math.pow(10, P.lk), t12 = demi(n, a, k), tm = n === 0 ? 1.3 * a / k : 5 * t12;
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: a * 1.1, nx: 5, ny: 4, fmtX: v => nb(v, v < 10 ? 1 : 0) + ' s', fmtY: v => nb(v, 2), titreY: '[A] (mol/L)', titreX: 't' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const t = tm * i / 400; i ? ctx.lineTo(G.X(t), G.Y(conc(n, a, k, t))) : ctx.moveTo(G.X(t), G.Y(conc(n, a, k, t))); } ctx.stroke();
        let t = 0; for(let j = 1; j <= 4; j++){ const tj = n === 0 ? a * (1 - Math.pow(0.5, j)) / k : n === 1 ? j * LN2 / k : (Math.pow(2, j) - 1) / (a * k); if(tj > tm) break; ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tj), G.Y(a * Math.pow(0.5, j)), 5, 0, 2 * Math.PI); ctx.fill(); t = tj; }
        // tangente à l'origine (vitesse initiale)
        const v0 = k * Math.pow(a, n); ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(a)); ctx.lineTo(G.X(Math.min(tm, a / v0)), G.Y(a - v0 * Math.min(tm, a / v0))); ctx.stroke(); ctx.setLineDash([]);
        badge(['Ordre 0 : vitesse constante, [A] décroît linéairement', 'Ordre 1 : décroissance exponentielle, t½ indépendant de [A]₀', 'Ordre 2 : t½ inversement proportionnel à [A]₀'][n]);
        info([['Temps de demi-réaction t½', nb(t12, t12 < 10 ? 2 : 0) + ' s'], ['Expression de t½', ['[A]₀/(2k)', 'ln 2 / k', '1/(k [A]₀)'][n]], [['Vitesse initiale v₀ = k', 'Vitesse initiale v₀ = k [A]₀', 'Vitesse initiale v₀ = k [A]₀²'][n], I.sci(v0, 2) + ' mol/(L·s)'], ['Points rouges', 'concentration divisée par 2, 4, 8, 16'], ['Représentation linéaire', ['[A] = f(t)', 'ln [A] = f(t)', '1/[A] = f(t)'][n]]]);
        dessiner.etat = { mode, t12 };
      }

      if(mode === 'integrale'){
        // mesures simulées (ordre réel n, bruit relatif br %) ; trois représentations et leurs régressions
        const n = P.ordre, a = 0.01, k = n === 0 ? 1e-5 : n === 1 ? 2e-3 : 0.2, tm = n === 0 ? 800 : n === 1 ? 1000 : 1500, cle = n + '|' + P.br;
        if(cle !== cleB){ cleB = cle; const rnd = hasard(12345 + n * 7 + Math.round(P.br)); bruit = []; for(let i = 0; i < 12; i++){ const t = tm * (i + 0.5) / 12, u = (rnd() + rnd() + rnd() - 1.5) / 1.5; bruit.push([t, conc(n, a, k, t) * (1 + P.br / 100 * u) + a * 0.002 * u]); } }
        const reps = [['[A]', c => c], ['ln [A]', c => Math.log(Math.max(1e-9, c))], ['1/[A]', c => 1 / Math.max(1e-9, c)]];
        const w = compact ? gl : (gl - 40) / 3, hh = compact ? (H - 140) / 3 : H - 120;
        reps.forEach(([lib, fn], j) => {
          const g = compact ? { x: gx, y: 30 + j * (hh + 40), l: gl, h: hh } : { x: gx + j * (w + 20), y: 50, l: w, h: hh };
          const xs = bruit.map(p => p[0]), ys = bruit.map(p => fn(p[1])), r = regression(xs, ys), lo = Math.min(...ys), hi = Math.max(...ys), mg = 0.1 * (hi - lo || 1);
          const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: lo - mg, ymax: hi + mg, nx: 2, ny: 2, fmtX: v => nb(v, 0), fmtY: null, titreY: lib + ' : r = ' + nb(r.r, 4) });
          ctx.strokeStyle = Math.abs(r.r) > 0.995 ? C.green : C.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(r.b)); ctx.lineTo(G.X(tm), G.Y(r.b + r.a * tm)); ctx.stroke();
          ctx.fillStyle = T.chap; xs.forEach((x, i) => { ctx.beginPath(); ctx.arc(G.X(x), G.Y(ys[i]), 4, 0, 2 * Math.PI); ctx.fill(); });
        });
        const rs = reps.map(([, fn]) => Math.abs(regression(bruit.map(p => p[0]), bruit.map(p => fn(p[1]))).r)), meilleur = rs.indexOf(Math.max(...rs));
        badge('Méthode intégrale : la représentation la plus proche d\'une droite désigne l\'ordre ' + meilleur + (meilleur === n ? '' : ' (bruit trop fort : conclusion erronée)'), meilleur === n ? '' : 'critique');
        info([['Ordre réel des données simulées', String(n)], ['Coefficients de corrélation |r|', rs.map(x => nb(x, 4)).join(' ; ')], ['Ordre retenu', String(meilleur)], ['Bruit relatif des mesures', nb(P.br, 0) + ' %'], ['Conseil', 'regarder aussi les résidus, pas seulement r']]);
        dessiner.etat = { mode, meilleur };
      }

      if(mode === 'degen'){
        // A + B → produits, v = k [A][B], [A]₀ = 0,010 mol/L, [B]₀ = rB [A]₀ ; exact vs pseudo-ordre 1
        const a = 0.01, rB = P.rB, b = rB * a, k = 1, tm = 5 / (k * Math.max(b, a));
        const exact = t => Math.abs(b - a) < 1e-12 ? a / (1 + a * k * t) : a * (b - a) / (b * Math.exp((b - a) * k * t) - a);
        const pseudo = t => a * Math.exp(-k * b * t);
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: a * 1.1, nx: 5, ny: 4, fmtX: v => nb(v, 0) + ' s', fmtY: v => nb(1000 * v, 1), titreY: '[A] (mmol/L)', titreX: 't' });
        [[exact, T.chap, false], [pseudo, C.ink, true]].forEach(([fn, c, tiret]) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.6 : 2.6; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 300; i++){ const t = tm * i / 300; i ? ctx.lineTo(G.X(t), G.Y(fn(t))) : ctx.moveTo(G.X(t), G.Y(fn(t))); } ctx.stroke(); ctx.setLineDash([]); });
        legende(ctx, C, g.x + g.l - 250, g.y + 14, [['loi exacte v = k[A][B]', T.chap], ['pseudo-ordre 1 : k\' = k[B]₀', C.ink, true]]);
        const th = LN2 / (k * b); let ecart = Math.abs(exact(th) - pseudo(th)) / a;
        badge(rB >= 10 ? 'B en large excès : [B] reste quasi constante, la loi apparente est d\'ordre 1 (dégénérescence)' : 'Proportions comparables : l\'approximation de pseudo-ordre 1 n\'est pas valable', rB >= 10 ? '' : 'critique');
        info([['Rapport [B]₀/[A]₀', nb(rB, 1)], ['Constante apparente k\' = k [B]₀', nb(k * b, 3) + ' s⁻¹'], ['Écart à t½ (en % de [A]₀)', nb(100 * ecart, 1) + ' %'], ['[B] en fin de réaction', nb(100 * (b - a) / b, 0) + ' % de [B]₀'], ['Constante k', '1 L/(mol·s)']]);
        dessiner.etat = { mode, ecart };
      }

      if(mode === 'temp'){
        // ordre 1, k(25 °C) = 1,0 × 10⁻³ s⁻¹ ; [A](t) à 25 °C et à T
        const Ea = P.ea * 1000, k25 = 1e-3, kT = k25 * Math.exp(-Ea / R * (1 / (P.T + 273.15) - 1 / 298.15)), tm = 3000;
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm / 60, ymin: 0, ymax: 1.05, nx: 5, ny: 4, fmtX: v => nb(v, 0) + ' min', fmtY: v => nb(v, 2), titreY: '[A]/[A]₀', titreX: 't' });
        [[k25, C.muted, true], [kT, T.chap, false]].forEach(([kk, c, tiret]) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.6 : 2.6; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 300; i++){ const t = tm * i / 300; i ? ctx.lineTo(G.X(t / 60), G.Y(Math.exp(-kk * t))) : ctx.moveTo(G.X(t / 60), G.Y(Math.exp(-kk * t))); } ctx.stroke(); ctx.setLineDash([]); });
        legende(ctx, C, g.x + g.l - 200, g.y + 14, [['à ' + nb(P.T, 0) + ' °C', T.chap], ['à 25 °C', C.muted, true]]);
        badge(P.T > 25 ? 'Plus chaud : réaction plus rapide (loi d\'Arrhenius)' : P.T < 25 ? 'Plus froid : réaction ralentie (trempe, réfrigérateur)' : 'Température de référence');
        info([['k à ' + nb(P.T, 0) + ' °C', I.sci(kT, 3) + ' s⁻¹'], ['Rapport k(T)/k(25 °C)', nb(kT / k25, kT / k25 < 10 ? 3 : 1)], ['t½ à ' + nb(P.T, 0) + ' °C', nb(LN2 / kT / 60, 2) + ' min'], ['t½ à 25 °C', nb(LN2 / k25 / 60, 2) + ' min'], ['Énergie d\'activation', nb(P.ea, 0) + ' kJ/mol']]);
        dessiner.etat = { mode, kT };
      }
    }
    window.drawCin = dessiner;

    document.querySelectorAll('#cin-simu [data-cin-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.cinMode;
      document.querySelectorAll('#cin-simu [data-cin-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#cin-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
