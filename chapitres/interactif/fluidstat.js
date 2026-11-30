/* ===== Statique des fluides, 2ᵉ année (fluidstat, préfixe fst) =====
   Schéma interactif du cours (§6 : flottaison d'un bloc, équilibre poids – poussée d'Archimède) et
   simulateur « Statique des fluides » : flottaison et immersion (bloc dans un ou deux liquides, oscillations
   autour de l'équilibre), atmosphère isotherme comparée au modèle incompressible, résultante des forces de
   pression sur une paroi (barrage) et son point d'application. Notations du cours : μ masse volumique,
   p pression. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, G0 = 9.81;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schéma du cours ================= */

  /* §6 — bloc posé sur l'eau : il s'enfonce jusqu'à ce que la poussée μ_f V_imm g égale son poids */
  I.figure('fst-flottaison', {
    titre: 'Flottaison d\'un bloc : fraction immergée et équilibre entre le poids et la poussée d\'Archimède',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [
      { id: 'mu', lib: 'Masse volumique du bloc', min: 100, max: 1500, pas: 10, val: 600, fmt: v => nb(v, 0) + ' kg/m³' },
      { id: 'f', lib: 'Liquide', type: 'choix', options: [['1000', 'eau'], ['1025', 'eau de mer'], ['800', 'huile']], val: '1000' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, muf = +P.f, r = P.mu / muf, flotte = r < 1;
      const xc = N ? 180 : 200, yl = 150, cote = N ? 90 : 100, imm = flotte ? r : 1;
      // liquide
      el('rect', { x: 10, y: yl, width: f.W - 20, height: 120, class: 'fl-accent2-soft' });
      el('line', { x1: 10, y1: yl, x2: f.W - 10, y2: yl, class: 'sk-accent2', 'stroke-width': 1.6 });
      // bloc : enfoncé de r × côté s'il flotte, au fond sinon
      const yb = flotte ? yl - cote * (1 - imm) : yl + 120 - cote;
      el('rect', { x: xc - cote / 2, y: yb, width: cote, height: cote, class: 'fl-amber', opacity: 0.55 });
      el('rect', { x: xc - cote / 2, y: yb, width: cote, height: cote, class: 'sk-amber', fill: 'none', 'stroke-width': 2 });
      // forces : poids (au centre du bloc), poussée (au centre de la partie immergée)
      const gx = xc, gy = yb + cote / 2, cy = flotte ? yl + cote * imm / 2 : gy, Lp = 70, La = 70 * (flotte ? 1 : 1 / r);
      el('line', { x1: gx - 14, y1: gy, x2: gx - 14, y2: gy + Lp, class: 'sk-ink', 'stroke-width': 2.4 }); el('polygon', { points: I.pts([[gx - 14, gy + Lp + 8], [gx - 19, gy + Lp - 2], [gx - 9, gy + Lp - 2]]), class: 'fl-ink' });
      el('line', { x1: gx + 14, y1: cy, x2: gx + 14, y2: cy - La, class: 'sk-chap', 'stroke-width': 2.4 }); el('polygon', { points: I.pts([[gx + 14, cy - La - 8], [gx + 9, cy - La + 2], [gx + 19, cy - La + 2]]), class: 'fl-chap' });
      texte(f.svg, gx - 20, gy + Lp, 'poids', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, gx + 20, cy - La, 'poussée', { class: 'lab-chap' });
      texte(f.svg, 12, 22, flotte ? 'il flotte : fraction immergée = μ(bloc)/μ(liquide) = ' + nb(r, 2) : 'plus dense que le liquide : il coule', { class: 'lab-b' });
      texte(f.svg, 12, 40, flotte ? 'à l\'équilibre, poussée et poids se compensent' : 'au fond, la réaction du sol complète la poussée', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('fst-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'flottaison', t = 0;
    const P = {};
    const CTRL = { flottaison: ['mu', 'muf', 'z0', 'anim'], atmosphere: ['T'], barrage: ['h', 'Lb'] };
    const TOUS = ['mu', 'muf', 'z0', 'T', 'h', 'Lb', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('mu-val').textContent = nb(P.mu, 0) + ' kg/m³'; $('muf-val').textContent = nb(P.muf, 0) + ' kg/m³'; $('z0-val').textContent = moins(nb(P.z0, 0)) + ' cm';
      $('T-val').textContent = nb(P.T, 0) + ' K'; $('h-val').textContent = nb(P.h, 0) + ' m'; $('Lb-val').textContent = nb(P.Lb, 0) + ' m'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 300; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 50 : 64, gl = W - gx - 16;

      if(mode === 'flottaison'){
        // cube de côté a = 20 cm ; z = enfoncement (bas du cube sous la surface) ; m z̈ = μ_f a² min(max(z, 0), a) g − m g (sans frottement, puis amorti par le fluide)
        const a = 0.2, m = P.mu * a * a * a, zeq = P.mu / P.muf * a, flotte = P.mu < P.muf, w0 = Math.sqrt(P.muf * a * a * G0 / m);
        const z0 = zeq + P.z0 / 100, amort = 0.15 * w0;
        const z = flotte ? zeq + (z0 - zeq) * Math.exp(-amort * t / 2) * Math.cos(w0 * t) : Math.min(a + 0.3, z0 + 0.5 * G0 * (1 - P.muf / P.mu) * t * t);
        const sc = Math.min((H * 0.52) / 0.6, (W * 0.5) / 0.6), xc = compact ? W / 2 : W * 0.3, yl = 40 + 0.25 * sc;
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; ctx.fillRect(10, yl, compact ? W - 20 : W * 0.55, 0.4 * sc); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(10, yl); ctx.lineTo(compact ? W - 10 : W * 0.55, yl); ctx.stroke();
        const zc = Math.max(-0.05, Math.min(0.4, z)), yb = yl + zc * sc;
        ctx.fillStyle = C.amber; ctx.globalAlpha = 0.5; ctx.fillRect(xc - a * sc / 2, yb - a * sc, a * sc, a * sc); ctx.globalAlpha = 1; ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.strokeRect(xc - a * sc / 2, yb - a * sc, a * sc, a * sc);
        const imm = Math.max(0, Math.min(a, zc)), Pa = P.muf * a * a * imm * G0, Pp = m * G0;
        I.fleche(ctx, xc - 12, yb - a * sc / 2, xc - 12, yb - a * sc / 2 + 60, C.ink, 2.2, 9);
        if(Pa > 0) I.fleche(ctx, xc + 12, yb - imm * sc / 2, xc + 12, yb - imm * sc / 2 - 60 * Pa / Pp, T.chap, 2.2, 9);
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText('cube de 20 cm lâché hors de son équilibre (frottements du fluide modélisés)', 10, 8);
        // graphe : enfoncement z(t)
        const g = compact ? { x: gx, y: H * 0.62, l: gl, h: H * 0.38 - 40 } : { x: W * 0.6 + 40, y: 40, l: W * 0.4 - 56, h: H - 80 };
        const Gz = I.graphe(T, g, { xmin: 0, xmax: 6, ymin: 0, ymax: 0.25, nx: 3, ny: 5, fmtX: v => nb(v, 0) + ' s', fmtY: v => nb(v * 100, 0) + ' cm', titreY: 'enfoncement z(t)', titreX: 't' });
        if(flotte){ courbe(ctx, Gz, s => Math.max(0, Math.min(0.25, zeq + (z0 - zeq) * Math.exp(-amort * s / 2) * Math.cos(w0 * s))), 0, 6, T.chap, 2.2); courbe(ctx, Gz, () => zeq, 0, 6, C.accent, 1.2, true); }
        badge(flotte ? 'Équilibre : la poussée d\'Archimède compense le poids' : 'Plus dense que le liquide : le cube coule', flotte ? '' : 'critique');
        info([['Enfoncement à l\'équilibre z_éq = (μ/μ_f) a', flotte ? nb(zeq * 100, 1) + ' cm' : '— (coule)'], ['Poids mg', nb(Pp, 1) + ' N'], ['Poussée maximale (cube immergé)', nb(P.muf * a * a * a * G0, 1) + ' N'],
          ['Période des petites oscillations 2π√(m/(μ_f a² g))', flotte ? nb(TAU / w0, 2) + ' s' : '—'], ['Poussée maintenant', nb(Pa, 1) + ' N']]);
        dessiner.etat = { mode, zeq, flotte };
      }

      if(mode === 'atmosphere'){
        // p(z) = p₀ exp(−z/H), H = RT/(Mg) ; modèle incompressible : p = p₀ − μ₀ g z
        const R = 8.314, M = 0.029, p0 = 1.013e5, Hc = R * P.T / (M * G0), mu0 = p0 * M / (R * P.T), zm = 30000;
        const g1 = { x: gx, y: 30, l: gl, h: H - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 1.05, ymin: 0, ymax: zm / 1000, nx: 5, ny: 6, fmtX: v => nb(v, 1), fmtY: v => nb(v, 0) + ' km', titreY: 'altitude z en fonction de p/p₀', titreX: 'p/p₀' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const z = zm * i / 300, pr = Math.exp(-z / Hc); i ? ctx.lineTo(G1.X(pr), G1.Y(z / 1000)) : ctx.moveTo(G1.X(pr), G1.Y(z / 1000)); } ctx.stroke();
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.beginPath(); for(let i = 0; i <= 300; i++){ const z = zm * i / 300, pr = 1 - mu0 * G0 * z / p0; if(pr < 0) break; i ? ctx.lineTo(G1.X(pr), G1.Y(z / 1000)) : ctx.moveTo(G1.X(pr), G1.Y(z / 1000)); } ctx.stroke(); ctx.setLineDash([]);
        [[8849, 'Everest'], [4808, 'mont Blanc'], [11000, 'avion de ligne']].forEach(([z, lib]) => { const pr = Math.exp(-z / Hc); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(G1.X(pr), G1.Y(z / 1000), 4.5, 0, TAU); ctx.fill(); ctx.fillStyle = C.ink; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lib + ' : ' + nb(pr, 2) + ' p₀', G1.X(pr) + 8, G1.Y(z / 1000)); });
        legende(ctx, C, gx + gl - (compact ? 160 : 200), g1.y + 14, [['atmosphère isotherme', T.chap], ['modèle incompressible', C.accent, true]]);
        badge('Atmosphère isotherme : p divisée par e tous les H = RT/(Mg)');
        info([['Hauteur caractéristique H = RT/(Mg)', nb(Hc / 1000, 2) + ' km'], ['Pression au sommet de l\'Everest', nb(Math.exp(-8849 / Hc) * p0 / 100, 0) + ' hPa'], ['Altitude où p = p₀/2 : H ln 2', nb(Hc * Math.LN2 / 1000, 2) + ' km'],
          ['Hauteur d\'une atmosphère incompressible p₀/(μ₀g)', nb(p0 / (mu0 * G0) / 1000, 2) + ' km'], ['Écart des deux modèles à 1 km', nb(100 * Math.abs(Math.exp(-1000 / Hc) - (1 - 1000 / Hc)) / Math.exp(-1000 / Hc), 2) + ' %']]);
        dessiner.etat = { mode, Hc };
      }

      if(mode === 'barrage'){
        // paroi verticale de largeur L, eau de hauteur h : F = μ g L h²/2, appliquée à h/3 du fond
        const h = P.h, L = P.Lb, mu = 1000, F = mu * G0 * L * h * h / 2;
        const sc = Math.min((H - 80) / (h * 1.2), (W * 0.45) / (h * 1.1)), xb = compact ? W * 0.55 : W * 0.45, yf = H - 40;
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.16; ctx.fillRect(16, yf - h * sc, xb - 16, h * sc); ctx.globalAlpha = 1;
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.5; ctx.fillRect(xb, yf - h * 1.15 * sc, 16, h * 1.15 * sc); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, yf); ctx.lineTo(W - 10, yf); ctx.stroke();
        // forces élémentaires de pression (relative), triangle de pression
        for(let k = 1; k <= 8; k++){ const z = h * k / 8, pr = mu * G0 * z, len = pr / (mu * G0 * h) * Math.min(160, xb - 40); I.fleche(ctx, xb - len, yf - (h - z) * sc, xb - 2, yf - (h - z) * sc, T.chap, 1.6, 7); }
        ctx.strokeStyle = T.chap; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xb, yf - h * sc); ctx.lineTo(xb - Math.min(160, xb - 40), yf); ctx.stroke(); ctx.setLineDash([]);
        I.fleche(ctx, xb - 110, yf - h * sc / 3, xb + 70, yf - h * sc / 3, C.accent, 3, 12);
        ctx.fillStyle = C.accent; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('résultante F', xb + 24, yf - h * sc / 3 - 6);
        ctx.fillStyle = C.ink; ctx.textBaseline = 'middle'; ctx.fillText('h/3', xb + 24, yf - h * sc / 6);
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('pression relative μ g (h − z) : nulle en surface, maximale au fond', 10, 8);
        badge('Résultante μ g L h²/2, appliquée au tiers de la hauteur');
        info([['Résultante des forces de pression μgLh²/2', I.sci(F, 3) + ' N'], ['Point d\'application (depuis le fond)', nb(h / 3, 2) + ' m'], ['Pression relative au fond μgh', nb(mu * G0 * h / 1e5, 2) + ' bar'],
          ['Moment par rapport au pied μgLh³/6', I.sci(mu * G0 * L * h ** 3 / 6, 3) + ' N·m'], ['Si h double, F est multipliée par', '4']]);
        dessiner.etat = { mode, F };
      }
    }
    window.drawFst = dessiner;

    document.querySelectorAll('#fst-simu [data-fst-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.fstMode; t = 0;
      document.querySelectorAll('#fst-simu [data-fst-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#fst-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode === 'flottaison' && I.affiche(canvas), avance: dt => { t += dt; if(t > 8) t = 0; dessiner(); } });
    lire();
  })();
})();
