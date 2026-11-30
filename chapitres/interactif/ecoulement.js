/* ===== Cinématique des fluides, 2ᵉ année (ecoulement, préfixe ecl) =====
   Schéma interactif du cours (§3 : en écoulement instationnaire, lignes de courant et trajectoires
   diffèrent) et simulateur « Écoulements types » : uniforme, point d'arrêt, source, tourbillon libre,
   rotation en bloc, cisaillement simple, et hors programme l'écoulement potentiel autour d'un cylindre ;
   lignes de courant exactes, particules entraînées (Runge-Kutta 4), divergence et rotationnel mesurés en un
   point que l'on déplace. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const sgnNb = (x, d) => Math.abs(x) < 5 * Math.pow(10, -d - 1) ? '0' : moins(nb(x, d));

  /* ================= Schéma du cours ================= */

  /* §3 — v = U (eₓ + sin(ωt) e_y) : lignes de courant droites qui pivotent, trajectoire ondulée */
  I.figure('ecl-lignes', {
    titre: 'Écoulement instationnaire : lignes de courant à un instant et trajectoire d\'une particule',
    vue: [560, 260], vueEtroite: [360, 280],
    anim: { auto: true, vitesse: 1 },
    reglages: [{ id: 'a', lib: 'Amplitude de l\'oscillation de direction', min: 0, max: 1, pas: 0.05, val: 0.6, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, A = P.a, w = TAU / 4, tt = f.t % 12;
      const x0 = 16, x1 = f.W - 16, y0 = 60, y1 = f.H - 16, ym = (y0 + y1) / 2, U = (x1 - x0) / 12;
      // lignes de courant à l'instant t : droites de pente A sin(ωt)
      const pente = A * Math.sin(w * tt);
      for(let k = -6; k <= 6; k++){ const yc = ym + k * 26; el('line', { x1: x0, y1: yc + pente * (x1 - x0) / 2, x2: x1, y2: yc - pente * (x1 - x0) / 2, class: 'sk-chap', opacity: 0.45, 'stroke-width': 1.2 }); }
      // trajectoire d'une particule partie de x0 à t = 0 : x = x0 + U t, y = ym − (A U/ω)(1 − cos ωt)·(−1)
      // trajectoire complète en pointillés (indépendante de l'instant), partie déjà parcourue en trait plein
      const traj = s => [x0 + U * s, ym - A * U / w * (1 - Math.cos(w * s))], tout = [], fait = [];
      for(let i = 0; i <= 240; i++){ const s = 12 * i / 240; tout.push(traj(s)); if(s <= tt) fait.push(traj(s)); }
      el('polyline', { points: I.pts(tout), class: 'sk-accent', 'stroke-width': 1.2, 'stroke-dasharray': '4 4', fill: 'none' });
      if(fait.length > 1) el('polyline', { points: I.pts(fait), class: 'sk-accent', 'stroke-width': 2.4, fill: 'none' });
      const xp = x0 + U * tt, yp = ym - A * U / w * (1 - Math.cos(w * tt));
      el('circle', { cx: xp, cy: yp, r: 6, class: 'fl-accent' });
      el('line', { x1: xp, y1: yp, x2: xp + 34, y2: yp - 34 * pente, class: 'sk-ink', 'stroke-width': 2 });
      const N = f.etroit;
      texte(f.svg, 12, 22, N ? 'lignes de courant (bleu) à l\'instant t' : 'lignes de courant (bleu) : direction de v à l\'instant t', { class: 'lab-b' });
      texte(f.svg, 12, 40, A > 0 ? (N ? 'trajectoire (rouge) : autre courbe' : 'trajectoire (rouge) : elle n\'est tangente qu\'à la ligne de courant de l\'instant') : (N ? 'permanent : courbes confondues' : 'écoulement permanent : trajectoires et lignes de courant confondues'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ecl-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'uniforme', parts = [], sonde = [0.5, 0.35], prise = false, vue = null;
    const P = {};
    // champs de vitesse (domaine [−1, 1]², unités arbitraires) et fonction courant ψ quand elle existe
    const CH = {
      uniforme:   { nom: 'uniforme', v: (x, y, k) => [k, 0], psi: (x, y, k) => k * y },
      arret:      { nom: 'point d\'arrêt', v: (x, y, k) => [k * x, -k * y], psi: (x, y, k) => k * x * y },
      source:     { nom: 'source', v: (x, y, k) => { const r2 = Math.max(1e-4, x * x + y * y); return [k * x / r2 * 0.25, k * y / r2 * 0.25]; }, rayons: true },
      tourbillon: { nom: 'tourbillon libre', v: (x, y, k) => { const r2 = Math.max(4e-3, x * x + y * y); return [-k * y / r2 * 0.25, k * x / r2 * 0.25]; }, psi: (x, y, k) => -0.125 * k * Math.log(Math.max(4e-3, x * x + y * y)) },
      rotation:   { nom: 'rotation en bloc', v: (x, y, k) => [-k * y, k * x], psi: (x, y, k) => -0.5 * k * (x * x + y * y) },
      couette:    { nom: 'cisaillement simple', v: (x, y, k) => [k * (y + 1) / 2, 0], psi: (x, y, k) => k * (y + 1) * (y + 1) / 4 },
      cylindre:   { nom: 'autour d\'un cylindre', v: (x, y, k) => { const R2 = 0.09, r2 = Math.max(R2, x * x + y * y), c = R2 / (r2 * r2); return [k * (1 - c * (x * x - y * y)), -k * c * 2 * x * y]; }, psi: (x, y, k) => { const r2 = x * x + y * y; return r2 < 0.09 ? 0 : k * y * (1 - 0.09 / r2); }, obstacle: 0.3 }
    };
    function lire(){ P.k = +$('k').value; P.anim = $('anim').checked; $('k-val').textContent = nb(P.k, 2); $('anim-val').textContent = P.anim ? 'oui' : 'non'; }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function semer(){ parts = []; for(let i = 0; i < 70; i++) parts.push([-1 + 2 * Math.random(), -1 + 2 * Math.random(), Math.random() * 3]); }
    function rk4(F, p, h){
      const k1 = F(p[0], p[1]), k2 = F(p[0] + h / 2 * k1[0], p[1] + h / 2 * k1[1]), k3 = F(p[0] + h / 2 * k2[0], p[1] + h / 2 * k2[1]), k4 = F(p[0] + h * k3[0], p[1] + h * k3[1]);
      return [p[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, ch = CH[mode], k = P.k, F = (x, y) => ch.v(x, y, k);
      const cote = Math.min(W - 20, H - 40), ox = (W - cote) / 2, oy = 30, X = x => ox + (x + 1) / 2 * cote, Y = y => oy + (1 - y) / 2 * cote;
      vue = { ox, oy, cote };
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, cote, cote);
      // lignes de courant : isolignes de ψ, ou rayons pour la source
      ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, cote, cote); ctx.clip();
      ctx.strokeStyle = T.chap; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.6;
      if(ch.rayons){ ctx.beginPath(); for(let j = 0; j < 16; j++){ const a = TAU * j / 16; ctx.moveTo(X(0.04 * Math.cos(a)), Y(0.04 * Math.sin(a))); ctx.lineTo(X(1.5 * Math.cos(a)), Y(1.5 * Math.sin(a))); } ctx.stroke(); }
      else {
        const n = 90, g = [];
        let mn = Infinity, mx = -Infinity;
        for(let j = 0; j <= n; j++){ const l = []; for(let i = 0; i <= n; i++){ const v = ch.psi(-1 + 2 * i / n, 1 - 2 * j / n, Math.abs(k) || 1); l.push(v); mn = Math.min(mn, v); mx = Math.max(mx, v); } g.push(l); }
        const niv = []; for(let q = 1; q < 18; q++) niv.push(mn + (mx - mn) * q / 18);
        if(mode === 'cylindre') niv.push(1e-6);
        I.isolignes(ctx, g, niv, i => X(-1 + 2 * i / n), j => Y(1 - 2 * j / n));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if(ch.obstacle){ ctx.fillStyle = C.muted; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(X(0), Y(0), ch.obstacle / 2 * cote, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      // particules
      parts.forEach(p => { ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 3, 0, TAU); ctx.fill(); });
      ctx.restore();
      // sonde : vitesse, divergence et rotationnel (différences finies centrées)
      const [sx, sy] = sonde, v = F(sx, sy), e = 1e-3;
      const dvx = (F(sx + e, sy)[0] - F(sx - e, sy)[0]) / (2 * e), dvy = (F(sx, sy + e)[1] - F(sx, sy - e)[1]) / (2 * e);
      const dvyx = (F(sx + e, sy)[1] - F(sx - e, sy)[1]) / (2 * e), dvxy = (F(sx, sy + e)[0] - F(sx, sy - e)[0]) / (2 * e);
      const div = dvx + dvy, rot = dvyx - dvxy, nv = Math.hypot(v[0], v[1]);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(sx), Y(sy), 7, 0, TAU); ctx.stroke();
      if(nv > 1e-9) I.fleche(ctx, X(sx), Y(sy), X(sx) + 50 * v[0] / Math.max(nv, 0.6), Y(sy) - 50 * v[1] / Math.max(nv, 0.6), C.ink, 2.2, 9);
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText('lignes de courant (bleu), particules entraînées (rouge) ; déplace la sonde (cercle)', 10, 8);
      // tolérance relative : erreur des différences finies centrées, en e², devant les dérivées elles-mêmes
      const ech = Math.max(1e-9, Math.abs(dvx), Math.abs(dvy), Math.abs(dvyx), Math.abs(dvxy)), incomp = Math.abs(div) < 1e-4 * ech, irrot = Math.abs(rot) < 1e-4 * ech;
      badge((incomp ? 'incompressible (div v = 0)' : 'div v ≠ 0 : source ou puits') + ' · ' + (irrot ? 'irrotationnel' : 'tourbillonnaire (rot v ≠ 0)') + (mode === 'cylindre' ? ' · hors programme' : ''), mode === 'cylindre' ? 'critique' : '');
      info([['Écoulement', ch.nom + (mode === 'source' ? ' (div v = 0 hors de l\'origine)' : mode === 'tourbillon' ? ' (rot v = 0 hors de l\'axe)' : '')], ['Vitesse en la sonde', nb(nv, 3)], ['Divergence ∂vₓ/∂x + ∂v_y/∂y', incomp ? '0' : sgnNb(div, 3)], ['Rotationnel ∂v_y/∂x − ∂vₓ/∂y', irrot ? '0' : sgnNb(rot, 3)],
        ['Position de la sonde (x ; y)', moins(nb(sx, 2)) + ' ; ' + moins(nb(sy, 2))]]);
      dessiner.etat = { mode, div, rot };
    }
    window.drawEcl = dessiner;

    function avancer(dt){
      const F = (x, y) => CH[mode].v(x, y, P.k), h = dt * 0.5;
      parts.forEach((p, i) => {
        let q = rk4(F, p, h); p[2] -= dt;
        const r2 = q[0] * q[0] + q[1] * q[1];
        if(Math.abs(q[0]) > 1.05 || Math.abs(q[1]) > 1.05 || p[2] < 0 || (CH[mode].obstacle && r2 < 0.09) || (mode === 'source' && P.k < 0 && r2 < 0.003)){
          // réensemencement : en amont pour les écoulements qui traversent le domaine, au hasard sinon
          if(mode === 'uniforme' || mode === 'cylindre' || mode === 'couette') q = [P.k >= 0 ? -1 : 1, -1 + 2 * Math.random()];
          else if(mode === 'source' && P.k >= 0){ const a = TAU * Math.random(); q = [0.05 * Math.cos(a), 0.05 * Math.sin(a)]; }
          else q = [-1 + 2 * Math.random(), -1 + 2 * Math.random()];
          p[2] = 2 + 2 * Math.random();
        }
        p[0] = q[0]; p[1] = q[1];
        void i;
      });
    }

    document.querySelectorAll('#ecl-simu [data-ecl-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.eclMode; semer();
      document.querySelectorAll('#ecl-simu [data-ecl-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#ecl-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    const pos = ev => { const r = canvas.getBoundingClientRect(); return [(ev.clientX - r.left - vue.ox) / vue.cote * 2 - 1, 1 - (ev.clientY - r.top - vue.oy) / vue.cote * 2]; };
    canvas.addEventListener('pointerdown', ev => { if(!vue) return; const p = pos(ev); if(Math.abs(p[0]) <= 1 && Math.abs(p[1]) <= 1){ prise = true; sonde = p; try { canvas.setPointerCapture(ev.pointerId); } catch(e){} dessiner(); } });
    canvas.addEventListener('pointermove', ev => { if(!prise) return; const p = pos(ev); sonde = [Math.max(-1, Math.min(1, p[0])), Math.max(-1, Math.min(1, p[1]))]; dessiner(); });
    ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { prise = false; }));
    semer();
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { avancer(dt); dessiner(); } });
    lire();
  })();
})();
