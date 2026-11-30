/* ===== Électrochimie : courbes courant-potentiel, 2ᵉ année (electrochimie, préfixe ech) =====
   Schéma interactif du cours (§2 : système rapide ou lent, surpotentiel) et simulateur « Courbes
   courant-potentiel » : un couple sur électrode de platine (rapide ou lent, courants limites de diffusion),
   vagues successives et domaine d'inertie de l'eau, électrolyse (point de fonctionnement, tension minimale),
   corrosion d'un métal (potentiel et courant de corrosion, milieu acide ou neutre aéré). Courbes modélisées
   par la relation de Butler-Volmer avec limitation par la diffusion (hors programme : le programme ne
   demande que l'allure). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, f = 96485 / (8.314 * 298.15);
  const moins = t => String(t).replace(/-/g, '−');
  // densité de courant (mA/cm²) d'un couple : i₀ (e^(αnfη) − e^(−(1−α)nfη)) / (1 + i₀e^(αnfη)/i_la + i₀e^(−(1−α)nfη)/i_lc)
  function couple(Eeq, i0, n, ila, ilc, al){
    al = al === undefined ? 0.5 : al;
    return E => { const eta = E - Eeq, a = Math.exp(Math.min(60, al * n * f * eta)), b = Math.exp(Math.min(60, -(1 - al) * n * f * eta)); return i0 * (a - b) / (1 + i0 * a / ila + i0 * b / ilc); };
  }
  // i₀ donnant le surpotentiel η à 1 mA/cm² (seuil apparent d'une vague lente)
  const i0Seuil = (eta, n) => Math.exp(-0.5 * n * f * Math.abs(eta));
  // racine d'une fonction croissante de E par dichotomie
  function racine(g, a, b){ let ga = g(a); for(let k = 0; k < 80; k++){ const m = (a + b) / 2, gm = g(m); if((gm > 0) === (ga > 0)){ a = m; ga = gm; } else b = m; } return (a + b) / 2; }

  /* ================= Schéma du cours ================= */

  /* §2 — couple Fe³⁺/Fe²⁺ sur platine (rapide) ou sur une électrode où le transfert est lent */
  I.figure('ech-rapide', {
    titre: 'Courbe courant-potentiel d\'un couple : système rapide ou lent, surpotentiel et paliers de diffusion',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'li0', lib: 'Vitesse du transfert d\'électrons (i₀, échelle log.)', min: -6, max: 1, pas: 0.1, val: 0, fmt: v => v >= -1 ? 'rapide' : (v > -3.5 ? 'intermédiaire' : 'lent') },
      { id: 'pal', lib: 'Paliers de diffusion', type: 'case', val: true }
    ],
    dessiner(f2){
      const { P, el, texte } = f2, N = f2.etroit, Eeq = 0.77, i0 = Math.pow(10, P.li0), il = P.pal ? 1 : 1e9;
      const g = couple(Eeq, i0, 1, il, il), Emin = 0.2, Emax = 1.35, x0 = N ? 30 : 50, x1 = f2.W - 16, yc = 180, A = 90;
      const X = E => x0 + (x1 - x0) * (E - Emin) / (Emax - Emin), Y = i => yc - A * Math.max(-1.5, Math.min(1.5, i)) / 1.5;
      el('line', { x1: x0, y1: yc, x2: x1, y2: yc, class: 'sk-axis' }); el('line', { x1: X(Eeq), y1: yc - A - 10, x2: X(Eeq), y2: yc + A + 10, class: 'sk-dash' });
      texte(f2.svg, x1, yc + 18, 'E (V)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f2.svg, X(Eeq) + 4, yc + A + 6, 'E(éq)', { class: 'lab-muted' });
      texte(f2.svg, x0, yc - A - 4, 'i (oxydation)', { class: 'lab-muted' }); texte(f2.svg, x0, yc + A + 14, 'réduction', { class: 'lab-muted' });
      const pts = []; for(let k = 0; k <= 300; k++){ const E = Emin + (Emax - Emin) * k / 300; pts.push([X(E), Y(g(E))]); }
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      // surpotentiel nécessaire pour 0,5 mA/cm² en oxydation
      const Ea = racine(E => g(E) - 0.5, Eeq, Emax + 2);
      if(Ea < Emax){ el('line', { x1: X(Eeq), y1: Y(0.5), x2: X(Ea), y2: Y(0.5), class: 'sk-accent', 'stroke-width': 2 }); texte(f2.svg, (X(Eeq) + X(Ea)) / 2, Y(0.5) - 6, 'η', { class: 'lab-accent lab-it', 'text-anchor': 'middle' }); }
      texte(f2.svg, 12, 22, P.li0 >= -1 ? (N ? 'système rapide' : 'système rapide : courant notable dès que E s\'écarte de l\'équilibre') : (N ? 'système lent : surpotentiel requis' : 'système lent : il faut un surpotentiel pour obtenir un courant'), { class: 'lab-b' });
      texte(f2.svg, 12, 40, 'surpotentiel pour 0,5 mA/cm² : ' + (Ea < Emax ? nb(1000 * (Ea - Eeq), 0) + ' mV' : 'plus de 0,6 V') + (P.pal ? ' ; paliers : diffusion' : ''), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ech-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'couple';
    const P = {};
    const CTRL = { couple: ['li0', 'cox', 'cred'], vagues: ['pH', 'eta', 'cox'], electrolyse: ['U', 'R', 'cox'], corrosion: ['met', 'pH', 'aere'] };
    const TOUS = ['li0', 'cox', 'cred', 'pH', 'eta', 'U', 'R', 'met', 'aere'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('li0-val').textContent = I.sci(Math.pow(10, P.li0), 1) + ' mA/cm²'; $('cox-val').textContent = nb(P.cox, 0) + ' mmol/L'; $('cred-val').textContent = nb(P.cred, 0) + ' mmol/L';
      $('pH-val').textContent = nb(P.pH, 1); $('eta-val').textContent = nb(P.eta, 2) + ' V'; $('U-val').textContent = nb(P.U, 2) + ' V'; $('R-val').textContent = nb(P.R, 1) + ' Ω·cm²';
      $('met-val').textContent = P.met < 0.5 ? 'zinc' : 'fer'; $('aere-val').textContent = P.aere ? 'oui (milieu neutre)' : 'non (milieu acide)';
      $('cox-lab').textContent = mode === 'electrolyse' ? 'Concentration en ions Cu²⁺' : (mode === 'vagues' ? 'Concentration en Fe³⁺ et Fe²⁺' : 'Concentration de l\'oxydant Fe³⁺');
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 500; for(let k = 0; k <= n; k++){ const x = a + (b - a) * k / n, y = fn(x); k ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    const clip = (v, m) => Math.max(-m, Math.min(m, v));
    function axeV(ctx, C, G, E, lib){ ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(E), G.cadre.y); ctx.lineTo(G.X(E), G.cadre.y + G.cadre.h); ctx.stroke(); ctx.setLineDash([]);
      if(lib){ ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(lib, G.X(E) + 3, G.cadre.y + 3); } }
    const pt = (ctx, x, y, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 52 : 66, gl = W - gx - 16;
      const g1 = { x: gx, y: 30, l: gl, h: H - 70 };

      if(mode === 'couple'){
        // Fe³⁺/Fe²⁺ sur Pt : E_éq par la loi de Nernst, paliers ∝ concentrations (0,1 mA/cm² par mmol/L)
        const Eeq = 0.77 + 0.059 * Math.log10(P.cox / P.cred), i0 = Math.pow(10, P.li0), ila = 0.1 * P.cred, ilc = 0.1 * P.cox, g = couple(Eeq, i0, 1, ila, ilc);
        const im = Math.max(ila, ilc) * 1.25;
        const G = I.graphe(T, g1, { xmin: 0, xmax: 1.6, ymin: -im, ymax: im, nx: 8, ny: 4, fmtX: v => nb(v, 1), fmtY: v => moins(nb(v, 1)), titreY: 'densité de courant (mA/cm²)', titreX: 'E (V)' });
        courbe(ctx, G, g, 0, 1.6, T.chap, 2.6);
        axeV(ctx, C, G, Eeq, 'E(éq) = ' + nb(Eeq, 3) + ' V');
        courbe(ctx, G, () => ila, 0, 1.6, C.muted, 1, true); courbe(ctx, G, () => -ilc, 0, 1.6, C.muted, 1, true);
        const Ea = racine(E => g(E) - ila / 2, Eeq, 3), Ec = racine(E => g(E) + ilc / 2, -2, Eeq);
        if(Ea < 1.6) pt(ctx, G.X(Ea), G.Y(ila / 2), C.accent); if(Ec > 0) pt(ctx, G.X(Ec), G.Y(-ilc / 2), C.accent);
        const rapide = P.li0 >= -1;
        badge(rapide ? 'Système rapide : la courbe coupe l\'axe avec une pente forte' : 'Système lent : courant presque nul sur une plage autour de l\'équilibre', rapide ? '' : 'critique');
        info([['Potentiel d\'équilibre (Nernst)', nb(Eeq, 3) + ' V'], ['Courant limite d\'oxydation (∝ [Fe²⁺])', nb(ila, 2) + ' mA/cm²'], ['Courant limite de réduction (∝ [Fe³⁺])', nb(ilc, 2) + ' mA/cm²'],
          ['Surpotentiel à mi-palier en oxydation', Ea < 3 ? nb(1000 * (Ea - Eeq), 0) + ' mV' : '—'], ['Surpotentiel à mi-palier en réduction', nb(1000 * (Ec - Eeq), 0).replace('-', '−') + ' mV']]);
        dessiner.etat = { mode, Eeq };
      }

      if(mode === 'vagues'){
        // solvant eau (vagues sans palier) et couple Fe³⁺/Fe²⁺ (paliers) sur une électrode donnée
        const eO2 = 1.23 - 0.059 * P.pH, eH2 = -0.059 * P.pH, i0s = i0Seuil(P.eta, 2);
        // pas de O₂ ni de H₂ dissous : la branche « retour » de chaque couple de l'eau est inexistante
        const ox = couple(eO2, i0s, 2, 1e9, 1e-9), red = couple(eH2, i0s, 2, 1e-9, 1e9), fe = couple(0.77, 1, 1, 0.1 * P.cox, 0.1 * P.cox);
        const tot = E => ox(E) + red(E) + fe(E), im = Math.max(2, 0.25 * P.cox);
        const G = I.graphe(T, g1, { xmin: -1.6, xmax: 2.6, ymin: -im, ymax: im, nx: 7, ny: 4, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 1)), titreY: 'densité de courant (mA/cm²)', titreX: 'E (V)' });
        // domaine d'inertie : là où le solvant ne réagit pas (|i_solvant| < 0,05 mA/cm²)
        const Eb = racine(E => red(E) + 0.05, -6, eH2), Eh = racine(E => ox(E) - 0.05, eO2, 6);
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(G.X(Eb), g1.y, G.X(Eh) - G.X(Eb), g1.h); ctx.globalAlpha = 1;
        ctx.fillStyle = C.green; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('domaine d\'inertie de l\'eau', (G.X(Eb) + G.X(Eh)) / 2, g1.y + 4);
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        courbe(ctx, G, E => clip(tot(E), im * 1.2), -1.6, 2.6, T.chap, 2.6, false, 800);
        ctx.restore();
        [[eO2, 'O₂/H₂O'], [eH2, 'H₂O/H₂'], [0.77, 'Fe³⁺/Fe²⁺']].forEach(([E, lib], j) => { axeV(ctx, C, G, E, ''); ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(lib, G.X(E) + 3, g1.y + g1.h - 4 - 16 * j); });
        badge('Vagues successives : la réaction du solvant borne le domaine utilisable');
        info([['Potentiel d\'équilibre O₂/H₂O (1,23 − 0,06 pH)', nb(eO2, 2) + ' V'], ['Potentiel d\'équilibre H₂O/H₂ (−0,06 pH)', moins(nb(eH2, 2)) + ' V'], ['Surpotentiel des couples de l\'eau sur l\'électrode', nb(P.eta, 2) + ' V'],
          ['Domaine d\'inertie', moins(nb(Eb, 2)) + ' V à ' + nb(Eh, 2) + ' V'], ['Paliers du couple Fe³⁺/Fe²⁺', '±' + nb(0.1 * P.cox, 2) + ' mA/cm²']]);
        dessiner.etat = { mode, largeur: Eh - Eb };
      }

      if(mode === 'electrolyse'){
        // anode : oxydation de l'eau sur Pt (lente) ; cathode : Cu²⁺ → Cu (rapide, palier ∝ [Cu²⁺]) puis H₂O → H₂ (lente)
        const eO2 = 1.23 - 0.059 * 1, eH2 = -0.059 * 1, eCu = 0.34 + 0.0295 * Math.log10(P.cox / 1000);
        const anode = couple(eO2, i0Seuil(0.4, 2), 2, 1e9, 1e-9), cuivre = couple(eCu, 1, 2, 1e9, 0.1 * P.cox), hydro = couple(eH2, i0Seuil(0.5, 2), 2, 1e-9, 1e9);
        const cath = E => cuivre(E) + hydro(E);
        // point de fonctionnement : U = E_a(J) − E_c(−J) + R J (J en mA/cm², R en Ω·cm² → chute R J en mV)
        const Ea = j => racine(E => anode(E) - j, eO2 - 0.2, 6), Ec = j => racine(E => cath(E) + j, -6, eCu + 0.2);
        const Ufn = j => Ea(j) - Ec(j) + P.R * j / 1000;
        const Umin = Ufn(1e-3);
        const J = P.U <= Umin ? 0 : racine(j => Ufn(j) - P.U, 0, 200);
        const im = Math.max(3, J * 1.3);
        const h1 = (H - 90) * 0.62, ga = { x: gx, y: 30, l: gl, h: h1 }, gb = { x: gx, y: 30 + h1 + 40, l: gl, h: H - 30 - h1 - 70 };
        const G = I.graphe(T, ga, { xmin: -1, xmax: 2.6, ymin: -im, ymax: im, nx: 6, ny: 4, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 1)), titreY: 'densités de courant à l\'anode et à la cathode (mA/cm²)', titreX: 'E (V)' });
        ctx.save(); ctx.beginPath(); ctx.rect(ga.x, ga.y, ga.l, ga.h); ctx.clip();
        courbe(ctx, G, E => clip(anode(E), im * 1.2), -1, 2.6, C.accent, 2.4); courbe(ctx, G, E => clip(cath(E), im * 1.2), -1, 2.6, C.green, 2.4);
        ctx.restore();
        if(J > 0){ const xa = Ea(J), xc = Ec(J); pt(ctx, G.X(xa), G.Y(J), C.accent); pt(ctx, G.X(xc), G.Y(-J), C.green); ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(xc), G.Y(-J)); ctx.lineTo(G.X(xc), G.Y(J)); ctx.lineTo(G.X(xa), G.Y(J)); ctx.stroke(); ctx.setLineDash([]); }
        legende(ctx, C, gx + 8, ga.y + 14, [['anode : oxydation de l\'eau (Pt)', C.accent], ['cathode : dépôt de cuivre, puis H₂', C.green]]);
        const Gb = I.graphe(T, gb, { xmin: 0, xmax: 4, ymin: 0, ymax: Math.max(3, J * 1.3), nx: 4, ny: 2, fmtX: v => nb(v, 0) + ' V', fmtY: v => nb(v, 0), titreY: 'densité de courant en fonction de U', titreX: 'U' });
        courbe(ctx, Gb, u => u <= Umin ? 0 : racine(j => Ufn(j) - u, 0, 200), 0, 4, T.chap, 2.2, false, 120);
        pt(ctx, Gb.X(Math.min(4, P.U)), Gb.Y(J), C.accent);
        const ilim = 0.1 * P.cox, h2 = J > ilim * 1.02;
        badge(J === 0 ? 'Tension trop faible : aucune électrolyse' : (h2 ? 'Au-delà du palier du cuivre : dégagement de H₂ à la cathode' : 'Dépôt de cuivre à la cathode, O₂ à l\'anode'), J === 0 || h2 ? 'critique' : '');
        info([['Tension minimale de décomposition', nb(Umin, 2) + ' V'], ['Densité de courant', nb(J, 2) + ' mA/cm²'], ['Palier de diffusion du cuivre', nb(ilim, 2) + ' mA/cm²'],
          ['Rendement faradique du dépôt de cuivre', J > 0 ? nb(100 * Math.min(1, cuivre(Ec(J)) / -J) * 1, 0) + ' %' : '—'], ['Masse de cuivre déposée par heure et par cm²', J > 0 ? nb(63.5 * Math.min(-cuivre(Ec(J)), J) * 1e-3 * 3600 / (2 * 96485) * 1000, 2) + ' mg' : '—']]);
        dessiner.etat = { mode, Umin, J };
      }

      if(mode === 'corrosion'){
        // métal M → M²⁺ (rapide) ; oxydant : H⁺ (milieu acide, lent sur le métal) ou O₂ dissous (neutre, palier de diffusion)
        const zinc = P.met < 0.5, eM = (zinc ? -0.76 : -0.44) + 0.0295 * Math.log10(1e-6), metal = couple(eM, zinc ? 1e-2 : 1e-3, 2, 1e9, 1e9);
        const pH = P.aere ? 7 : P.pH, eH = -0.059 * pH, hyd = couple(eH, i0Seuil(zinc ? 0.75 : 0.35, 2), 2, 1e-9, 1e9);
        const oxy = couple(1.23 - 0.059 * pH, i0Seuil(0.5, 2), 4, 1e9, 0.05), oxydant = E => hyd(E) + (P.aere ? oxy(E) : 0);
        const Ecorr = racine(E => metal(E) + oxydant(E), -2, 1.5), jcorr = metal(Ecorr);
        const im = Math.max(0.2, Math.min(50, jcorr * 3));
        const G = I.graphe(T, g1, { xmin: -1.2, xmax: 0.6, ymin: -im, ymax: im, nx: 6, ny: 4, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 2)), titreY: 'densités de courant sur le métal (mA/cm²)', titreX: 'E (V)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        courbe(ctx, G, E => clip(metal(E), im * 1.2), -1.2, 0.6, C.accent, 2.4); courbe(ctx, G, E => clip(oxydant(E), im * 1.2), -1.2, 0.6, C.green, 2.4);
        courbe(ctx, G, E => clip(-oxydant(E), im * 1.2), -1.2, 0.6, C.green, 1.2, true);
        ctx.restore();
        axeV(ctx, C, G, Ecorr, 'E(corr)');
        pt(ctx, G.X(Ecorr), G.Y(jcorr), T.chap);
        legende(ctx, C, gx + 8, g1.y + 14, [['oxydation du ' + (zinc ? 'zinc' : 'fer'), C.accent], ['réduction de ' + (P.aere ? 'O₂ et H⁺' : 'H⁺'), C.green], ['réduction changée de signe', C.green, true]]);
        const vit = jcorr * 1e-3 * (zinc ? 65.4 : 55.8) / (2 * 96485) / (zinc ? 7.14 : 7.87) * 3.156e7 * 10;     // mm/an
        badge(P.aere ? 'Milieu neutre aéré : la corrosion est limitée par l\'apport de dioxygène' : 'Milieu acide : potentiel mixte, courants anodique et cathodique opposés', '');
        info([['Potentiel de corrosion', moins(nb(Ecorr, 3)) + ' V'], ['Densité de courant de corrosion', I.sci(jcorr, 2) + ' mA/cm²'], ['Vitesse d\'amincissement', I.sci(vit, 2) + ' mm/an'],
          ['Surpotentiel de H₂ sur le métal (modèle)', zinc ? '≈ 0,75 V (zinc)' : '≈ 0,35 V (fer)'], ['pH du milieu', nb(pH, 1)]]);
        dessiner.etat = { mode, Ecorr, jcorr };
      }
    }
    window.drawEch = dessiner;

    document.querySelectorAll('#ech-simu [data-ech-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.echMode;
      document.querySelectorAll('#ech-simu [data-ech-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ech-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => dessiner()));
    lire();
  })();
})();
