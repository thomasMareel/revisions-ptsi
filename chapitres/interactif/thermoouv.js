/* ===== Systèmes ouverts en régime stationnaire, 2ᵉ année (thermoouv, préfixe tou) =====
   Schéma interactif du cours (§7 : compression adiabatique réelle et isentropique dans le diagramme (T, s))
   et simulateur « Machines à écoulement » (air, gaz parfait, c_p = 1 004 J·kg⁻¹·K⁻¹, γ = 1,4) : compresseur
   et rendement isentropique, compression étagée avec refroidissements intermédiaires, turbine à gaz
   (cycle de Joule-Brayton) avec rendements isentropiques. Formules du cours. Socle :
   chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const CP = 1004, R = 287, GAM = 1.4, BETA = (GAM - 1) / GAM;
  const moins = t => String(t).replace(/-/g, '−');
  // entropie massique (référence : 300 K, 1 bar)
  const s = (T, p) => CP * Math.log(T / 300) - R * Math.log(p);
  const Tisobare = (sv, p) => 300 * Math.exp((sv + R * Math.log(p)) / CP);

  /* ================= Schéma du cours ================= */

  /* §7 — compression adiabatique de p_e à p_s : isentropique (verticale) ou réelle (entropie créée) */
  I.figure('tou-compression', {
    titre: 'Compression adiabatique dans le diagramme (T, s) : isentropique et réelle',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'tau', lib: 'Rapport de compression pₛ/pₑ', min: 2, max: 20, pas: 0.5, val: 8, fmt: v => nb(v, 1) },
      { id: 'eta', lib: 'Rendement isentropique', min: 0.6, max: 1, pas: 0.01, val: 0.85, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Te = 293, tau = P.tau, Tis = Te * Math.pow(tau, BETA), Ts = Te + (Tis - Te) / P.eta;
      const s1 = s(Te, 1), s2 = s(Ts, tau), smin = s1 - 80, smax = s1 + Math.max(250, (s2 - s1) + 120), Tmin = 250, Tmax = Math.max(Ts, 650) * 1.08;
      const x0 = N ? 50 : 70, x1 = f.W - 20, y0 = f.H - 40, y1 = 80, X = v => x0 + (x1 - x0) * (v - smin) / (smax - smin), Y = T => y0 - (y0 - y1) * (T - Tmin) / (Tmax - Tmin);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 10, class: 'sk-axis' });
      texte(f.svg, x1, y0 + 18, 's', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'T', { class: 'lab-it' });
      [300, 400, 500, 600, 700, 800].filter(T => T < Tmax).forEach(T => texte(f.svg, x0 - 6, Y(T) + 4, nb(T, 0) + ' K', { class: 'lab-muted', 'text-anchor': 'end' }));
      [[1, 'p_e'], [tau, 'p_s']].forEach(([p, lib]) => { const pts = []; for(let i = 0; i <= 60; i++){ const sv = smin + (smax - smin) * i / 60, T = Tisobare(sv, p); if(T <= Tmax && T >= Tmin) pts.push([X(sv), Y(T)]); } el('polyline', { points: I.pts(pts), class: 'sk-dash' }); const T = Tisobare(smax - 20, p); if(T < Tmax) texte(f.svg, X(smax - 20), Y(T) - 6, lib === 'p_e' ? 'isobare pₑ' : 'isobare pₛ', { class: 'lab-muted', 'text-anchor': 'end' }); });
      el('line', { x1: X(s1), y1: Y(Te), x2: X(s1), y2: Y(Tis), class: 'sk-green', 'stroke-width': 2.2, 'stroke-dasharray': '6 4' });
      el('line', { x1: X(s1), y1: Y(Te), x2: X(s2), y2: Y(Ts), class: 'sk-chap', 'stroke-width': 2.6 });
      [[s1, Te, 'E'], [s1, Tis, 'S_is'], [s2, Ts, 'S']].forEach(([sv, T, lib]) => { el('circle', { cx: X(sv), cy: Y(T), r: 4.5, class: lib === 'S' ? 'fl-chap' : 'fl-ink' }); texte(f.svg, X(sv) + (lib === 'S_is' ? -8 : 8), Y(T) - 6, lib === 'S_is' ? 'S (isentropique)' : lib, { class: 'lab-it', 'text-anchor': lib === 'S_is' ? 'end' : 'start' }); });
      texte(f.svg, 12, 22, 'Tₛ = ' + nb(Ts, 0) + ' K (isentropique : ' + nb(Tis, 0) + ' K)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'travail utile : ' + nb(CP * (Ts - Te) / 1000, 0) + ' kJ/kg' + (N ? '' : ' ; entropie créée : ' + nb(s2 - s1, 0) + ' J·kg⁻¹·K⁻¹'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('tou-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'compresseur';
    const P = {};
    const CTRL = { compresseur: ['tau', 'etaC', 'Te'], etagee: ['tau', 'N', 'Te'], brayton: ['tau', 'T3', 'etaC', 'etaT'] };
    const TOUS = ['tau', 'etaC', 'etaT', 'Te', 'N', 'T3'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('tau-val').textContent = nb(P.tau, 1); $('etaC-val').textContent = nb(P.etaC, 2); $('etaT-val').textContent = nb(P.etaT, 2); $('Te-val').textContent = nb(P.Te, 0) + ' K';
      $('N-val').textContent = nb(P.N, 0); $('T3-val').textContent = nb(P.T3, 0) + ' K';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // diagramme (T, s) : cadre, isobares, chemins
    function diagramme(T, g, smin, smax, Tmin, Tmax, isobares){
      const { ctx, C } = T;
      const G = I.graphe(T, g, { xmin: smin, xmax: smax, ymin: Tmin, ymax: Tmax, nx: 4, ny: 4, fmtX: v => nb(v / 1000, 2), fmtY: v => nb(v, 0) + ' K', titreY: 'diagramme (T, s) de l\'air', titreX: 's (kJ·kg⁻¹·K⁻¹)' });
      ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
      isobares.forEach(p => { ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); for(let i = 0; i <= 80; i++){ const sv = smin + (smax - smin) * i / 80, Tv = Tisobare(sv, p); i ? ctx.lineTo(G.X(sv), G.Y(Tv)) : ctx.moveTo(G.X(sv), G.Y(Tv)); } ctx.stroke(); ctx.setLineDash([]); });
      ctx.restore();
      return G;
    }
    const seg = (ctx, G, a, b, c, l, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = l || 2.4; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath(); ctx.moveTo(G.X(a[0]), G.Y(a[1])); ctx.lineTo(G.X(b[0]), G.Y(b[1])); ctx.stroke(); ctx.setLineDash([]); };
    // chemin le long d'une isobare entre deux températures
    const isob = (ctx, G, p, Ta, Tb, c, l) => { ctx.strokeStyle = c; ctx.lineWidth = l || 2.4; ctx.beginPath(); for(let i = 0; i <= 40; i++){ const Tv = Ta + (Tb - Ta) * i / 40; i ? ctx.lineTo(G.X(s(Tv, p)), G.Y(Tv)) : ctx.moveTo(G.X(s(Tv, p)), G.Y(Tv)); } ctx.stroke(); };
    const point = (ctx, G, sv, Tv, c, lib, C) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(sv), G.Y(Tv), 4.5, 0, TAU); ctx.fill(); if(lib){ ctx.fillStyle = C.ink; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(lib, G.X(sv) + 6, G.Y(Tv) - 4); } };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 52 : 70, gl = W - gx - 16;

      if(mode === 'compresseur'){
        const Te = P.Te, tau = P.tau, Tis = Te * Math.pow(tau, BETA), Ts = Te + (Tis - Te) / P.etaC, s1 = s(Te, 1), s2 = s(Ts, tau);
        const g = { x: gx, y: 30, l: gl, h: H - 70 };
        const G = diagramme(T, g, s1 - 100, s1 + Math.max(300, s2 - s1 + 150), Te - 40, Math.max(Ts, Tis) * 1.12, [1, tau]);
        seg(ctx, G, [s1, Te], [s1, Tis], C.green, 2, true); seg(ctx, G, [s1, Te], [s2, Ts], T.chap, 2.8);
        point(ctx, G, s1, Te, C.ink, 'E', C); point(ctx, G, s1, Tis, C.green, 'S isentropique', C); point(ctx, G, s2, Ts, T.chap, 'S réel', C);
        legende(ctx, C, gx + 10, g.y + 14, [['compression réelle', T.chap], ['compression isentropique', C.green, true], ['isobares pₑ et pₛ', C.muted, true]]);
        const wis = CP * (Tis - Te), w = CP * (Ts - Te);
        badge(P.etaC > 0.995 ? 'Compression réversible : isentropique' : 'Compression réelle : entropie créée, travail plus grand');
        info([['Température de sortie isentropique Tₑ τᵝ', nb(Tis, 0) + ' K'], ['Température de sortie réelle', nb(Ts, 0) + ' K'], ['Travail utile isentropique c_p (T_s,is − Tₑ)', nb(wis / 1000, 1) + ' kJ/kg'],
          ['Travail utile réel w_is/η', nb(w / 1000, 1) + ' kJ/kg'], ['Entropie créée sₛ − sₑ', nb(s2 - s1, 1) + ' J·kg⁻¹·K⁻¹']]);
        dessiner.etat = { mode, Ts, w };
      }

      if(mode === 'etagee'){
        // N étages isentropiques de même rapport τ^(1/N), refroidissement isobare à Tₑ entre deux étages
        const Te = P.Te, tau = P.tau, n = P.N, r1 = Math.pow(tau, 1 / n), T2 = Te * Math.pow(r1, BETA);
        const h1 = compact ? H * 0.55 : H - 70, g = { x: gx, y: 30, l: compact ? gl : gl * 0.6, h: h1 - 30 };
        const s1 = s(Te, 1), sN = s(Te, tau), sm = Math.min(sN, s1) - 80, sM = s1 + 120;
        const Tmax1 = Te * Math.pow(tau, BETA) * 1.1;
        const G = diagramme(T, g, sm, sM, Te - 30, Tmax1, [1, tau]);
        // un seul étage (référence) en tirets, puis les N étages
        seg(ctx, G, [s1, Te], [s1, Te * Math.pow(tau, BETA)], C.green, 1.6, true);
        let p = 1;
        for(let k = 0; k < n; k++){ const sv = s(Te, p); seg(ctx, G, [sv, Te], [sv, T2], T.chap, 2.6); p *= r1; if(k < n - 1) isob(ctx, G, p, T2, Te, C.accent, 2.2); }
        legende(ctx, C, g.x + 8, g.y + 14, [['compressions isentropiques', T.chap], ['refroidissements isobares', C.accent], ['un seul étage', C.green, true]]);
        // travail en fonction de N
        const wN = k => k * CP * Te * (Math.pow(tau, BETA / k) - 1), wInf = R * Te * Math.log(tau);
        const g2 = compact ? { x: gx, y: h1 + 30, l: gl, h: H - h1 - 70 } : { x: gx + gl * 0.6 + 60, y: 30, l: gl * 0.4 - 60, h: H - 70 };
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 10, ymin: 0, ymax: wN(1) / 1000 * 1.1, nx: 5, ny: 3, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: 'travail (kJ/kg)', titreX: 'N' });
        for(let k = 1; k <= 10; k++){ ctx.fillStyle = k === n ? T.chap : C.muted; ctx.beginPath(); ctx.arc(G2.X(k), G2.Y(wN(k) / 1000), k === n ? 6 : 4, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(G2.X(0), G2.Y(wInf / 1000)); ctx.lineTo(G2.X(10), G2.Y(wInf / 1000)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.green; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('limite isotherme r Tₑ ln τ', G2.X(10) - 4, G2.Y(wInf / 1000) - 3);
        badge('Étager la compression et refroidir entre les étages réduit le travail');
        info([['Travail avec un seul étage', nb(wN(1) / 1000, 1) + ' kJ/kg'], ['Travail avec N = ' + n + ' étages', nb(wN(n) / 1000, 1) + ' kJ/kg'], ['Limite isotherme (N infini) r Tₑ ln τ', nb(wInf / 1000, 1) + ' kJ/kg'],
          ['Économie par rapport à un étage', nb(100 * (1 - wN(n) / wN(1)), 1) + ' %'], ['Température maximale atteinte', nb(T2, 0) + ' K']]);
        dessiner.etat = { mode, w: wN(n) };
      }

      if(mode === 'brayton'){
        // 1 → 2 compression (η_C), 2 → 3 chauffage isobare jusqu'à T₃, 3 → 4 détente (η_T), 4 → 1 refroidissement isobare
        const T1 = 293, tau = P.tau, T2is = T1 * Math.pow(tau, BETA), T2 = T1 + (T2is - T1) / P.etaC, T3 = Math.max(P.T3, T2 + 10), T4is = T3 / Math.pow(tau, BETA), T4 = T3 - P.etaT * (T3 - T4is);
        const wC = CP * (T2 - T1), wT = CP * (T3 - T4), q = CP * (T3 - T2), eta = (wT - wC) / q, etaId = 1 - Math.pow(tau, -BETA);
        const s1 = s(T1, 1), s2 = s(T2, tau), s3 = s(T3, tau), s4 = s(T4, 1);
        const g = { x: gx, y: 30, l: gl, h: H - 70 };
        const G = diagramme(T, g, s1 - 100, s3 + 120, T1 - 40, T3 * 1.08, [1, tau]);
        seg(ctx, G, [s1, T1], [s2, T2], C.accent, 2.6); isob(ctx, G, tau, T2, T3, T.chap, 2.6); seg(ctx, G, [s3, T3], [s4, T4], C.green, 2.6); isob(ctx, G, 1, T4, T1, C.muted, 2.2);
        [[s1, T1, '1'], [s2, T2, '2'], [s3, T3, '3'], [s4, T4, '4']].forEach(([sv, Tv, lib]) => point(ctx, G, sv, Tv, C.ink, lib, C));
        legende(ctx, C, gx + 10, g.y + 14, [['compresseur 1 → 2', C.accent], ['chambre de combustion 2 → 3', T.chap], ['turbine 3 → 4', C.green], ['échappement 4 → 1', C.muted]]);
        badge(eta <= 0 ? 'Rendements trop faibles : la turbine ne fournit même pas le travail du compresseur' : 'Cycle de Joule-Brayton : le rendement idéal ne dépend que de τ', eta <= 0 ? 'critique' : '');
        info([['Rendement du cycle (w_T − w_C)/q', nb(100 * eta, 1) + ' %'], ['Rendement idéal 1 − 1/τᵝ, β = (γ − 1)/γ', nb(100 * etaId, 1) + ' %'], ['Travail du compresseur', nb(wC / 1000, 0) + ' kJ/kg'],
          ['Travail de la turbine', nb(wT / 1000, 0) + ' kJ/kg'], ['Travail net / travail de la turbine', nb(Math.max(0, (wT - wC) / wT), 2)]]);
        dessiner.etat = { mode, eta, etaId };
      }
    }
    window.drawTou = dessiner;

    document.querySelectorAll('#tou-simu [data-tou-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.touMode;
      document.querySelectorAll('#tou-simu [data-tou-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#tou-simu .sim-controls input').forEach(inp => inp.addEventListener('input', () => dessiner()));
    lire();
  })();
})();
