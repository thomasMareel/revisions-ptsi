/* ===== Filtres linéaires, 1ʳᵉ année (filtres, préfixe flt) =====
   Schémas interactifs du cours (§2 : représentation de Fresnel des tensions d'un RLC série ; §8 : signal
   carré traversant un passe-bas du premier ordre, calcul harmonique par harmonique), puis le simulateur
   du chapitre (drawFlt : quatre filtres du programme, diagramme de Bode avec asymptotes, filtrage d'un
   signal périodique de spectre fourni, spectres d'entrée et de sortie, signaux ; balisage #flt-simu
   dans index.html). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* §2 — i = Im cos ωt origine des phases : U_R (réel), U_L (+π/2), U_C (−π/2), somme = U */
  I.figure('flt-fresnel', {
    titre: 'Représentation de Fresnel d\'un RLC série : la loi des mailles est une somme de vecteurs',
    vue: [560, 320], vueEtroite: [360, 360],
    reglages: [
      { id: 'u', lib: 'Pulsation réduite ω/ω₀', min: 0.3, max: 2.5, pas: 0.01, val: 1.5, fmt: v => nb(v, 2) },
      { id: 'q', lib: 'Facteur de qualité Q', min: 0.5, max: 4, pas: 0.1, val: 1.5, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, u = P.u, Q = P.q;
      // en unités de R Im : U_R = 1, U_L = Q u, U_C = Q/u
      const UR = 1, UL = Q * u, UC = Q / u, Ux = UR, Uy = UL - UC, U = Math.hypot(Ux, Uy), phi = Math.atan2(Uy, Ux);
      const ymin = Math.min(0, UL - UC), ymax = Math.max(UL, 0.5), k = Math.min((f.H - 96) / (ymax - ymin + 0.25), (f.W - 150) / 1.3), ox = N ? 60 : 110, oy = 66 + k * (ymax + 0.12);
      el('line', { x1: ox - 20, y1: oy, x2: f.W - 14, y2: oy, class: 'sk-axis' }); el('line', { x1: ox, y1: oy + k * (0.12 - ymin), x2: ox, y2: 60, class: 'sk-axis' });
      texte(f.svg, f.W - 16, oy + 16, 'axe de i', { class: 'lab-muted', 'text-anchor': 'end' });
      const fl = (xa, ya, xb, yb, cls, mk, w) => el('line', { x1: ox + k * xa, y1: oy - k * ya, x2: ox + k * xb, y2: oy - k * yb, class: cls, 'stroke-width': w || 2.6, 'marker-end': 'url(#sk-arrow-' + mk + ')' });
      fl(0, 0, UR, 0, 'sk-ink', 'ink'); fl(UR, 0, UR, UL, 'sk-accent', 'accent'); fl(UR, UL, UR, UL - UC, 'sk-accent2', 'accent2'); fl(0, 0, Ux, Uy, 'sk-green', 'green', 3);
      texte(f.svg, ox + k * UR / 2, oy + 18, 'UR', { class: 'lab-b', 'text-anchor': 'middle' });
      texte(f.svg, ox + k * UR + 8, oy - k * UL / 2, 'UL', { class: 'lab-b lab-accent' }); texte(f.svg, ox + k * UR - 8, oy - k * (UL - UC / 2), 'UC', { class: 'lab-b lab-accent2', 'text-anchor': 'end' });
      texte(f.svg, ox + k * Ux / 2 - 26, oy - k * Uy / 2 + (Uy > 0 ? -6 : 16), 'U', { class: 'lab-b lab-green' });
      if(Math.abs(phi) > 0.05){ const r = 40, a1 = phi; el('path', { d: `M ${ox + r} ${oy} A ${r} ${r} 0 0 ${phi > 0 ? 0 : 1} ${ox + r * Math.cos(a1)} ${oy - r * Math.sin(a1)}`, class: 'sk-green', fill: 'none' }); texte(f.svg, ox + r + 6, oy - (phi > 0 ? 10 : -20), 'φ', { class: 'lab-it lab-green' }); }
      const etat = Math.abs(u - 1) < 0.01 ? 'résonance : UL et UC se compensent, U = UR' : u > 1 ? 'au-dessus de ω₀ : circuit inductif, u en avance sur i' : 'au-dessous de ω₀ : circuit capacitif, u en retard sur i';
      texte(f.svg, 12, 22, etat, { class: 'lab-b' });
      texte(f.svg, 12, 40, 'UR = 1, UL = ' + nb(UL, 2) + ', UC = ' + nb(UC, 2) + ' (unités R Im) : U = ' + nb(U, 2) + ', φ = ' + moins(nb(phi * 180 / Math.PI, 0)) + '°', { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — carré ±E de fréquence f dans un passe-bas H = 1/(1 + j f/fc), régime établi, somme d'harmoniques */
  I.figure('flt-carre', {
    titre: 'Un signal carré traverse un passe-bas du premier ordre : chaque harmonique est atténué et déphasé',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'lr', lib: 'Fréquence de coupure fc / f (échelle logarithmique)', min: -1.3, max: 1.3, pas: 0.01, val: 0, fmt: v => nb(Math.pow(10, v), 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, r = Math.pow(10, P.lr), Nh = 199;
      // s(t) = Σ (4/(nπ)) |H(n)| sin(2π n t + arg H(n)), n impair, H(n) = 1/(1 + j n/r)
      const s = x => { let v = 0; for(let n = 1; n <= Nh; n += 2){ const g = 1 / Math.sqrt(1 + (n / r) ** 2), p = -Math.atan(n / r); v += 4 / (n * Math.PI) * g * Math.sin(TAU * n * x + p); } return v; };
      const x0 = 20, x1 = f.W - 14, ym = (f.H + 52) / 2 + 4, h = (f.H - 96) / 2 / 1.2, X = x => x0 + (x1 - x0) * x / 2, Y = v => ym - h * v;
      el('line', { x1: x0, y1: ym, x2: x1, y2: ym, class: 'sk-axis' });
      [1, -1].forEach(v => el('line', { x1: x0, y1: Y(v), x2: x1, y2: Y(v), class: 'sk-grid', 'stroke-dasharray': '3 4' }));
      [0.5, 1.5, 2].forEach(t => { el('line', { x1: X(t), y1: ym - 4, x2: X(t), y2: ym + 4, class: 'sk-axis' }); texte(f.svg, X(t), ym + 16, ['T/2', '', '3T/2', '2T'][Math.round(2 * t) - 1], { class: 'lab-muted', 'text-anchor': 'middle' }); });
      const car = []; for(let i = 0; i <= 400; i++){ const x = 2 * i / 400, u = x % 1; car.push([X(x), Y(u < 0.5 ? 1 : -1)]); }
      el('polyline', { points: I.pts(car), class: 'sk-muted', 'stroke-width': 1.4, fill: 'none' });
      const sor = []; let mx = 0; for(let i = 0; i <= 300; i++){ const x = 2 * i / 300, v = s(x); mx = Math.max(mx, Math.abs(v)); sor.push([X(x), Y(v)]); }
      el('polyline', { points: I.pts(sor), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      texte(f.svg, x0 + 4, Y(1) - 6, 'E', { class: 'lab-it lab-muted' }); texte(f.svg, X(1), ym + 16, 'T', { class: 'lab-it', 'text-anchor': 'middle' });
      const etat = r > 5 ? 'fc ≫ f : les premiers harmoniques passent, seuls les fronts s\'arrondissent' : r < 0.2 ? 'fc ≪ f : comportement intégrateur, la sortie est un triangle de faible amplitude' : 'fc voisine de f : harmoniques atténués et déphasés, forme très modifiée';
      texte(f.svg, 12, 22, N ? (r > 5 ? 'fronts arrondis' : r < 0.2 ? 'intégrateur : triangle' : 'forme très modifiée') : etat, { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'sortie : ' + nb(mx, 2) + ' E ; gain à f : ' + nb(1 / Math.sqrt(1 + 1 / (r * r)), 2) : 'amplitude de la sortie : ' + nb(mx, 2) + ' E ; fondamental atténué à ' + nb(1 / Math.sqrt(1 + 1 / (r * r)), 2) + ' (gain du filtre à f)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur =================
     Quatre filtres du programme (gain statique 1), en fréquence réduite x = fréquence / fc (ou f₀) :
     passe-bas 1/(1 + jx), passe-haut jx/(1 + jx), passe-bas 1/(1 − x² + jx/Q), passe-bande 1/(1 + jQ(x − 1/x)).
     Signal périodique de fréquence f = r fc, de spectre fourni (unités de E) : a₀ + Σ aₙ cos(2π n f t + ψₙ) ;
     sortie = H(0) a₀ + Σ |H(n r)| aₙ cos(2π n f t + ψₙ + arg H(n r)) (§8, §12). */
  (function(){
    const $ = id => document.getElementById('flt-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'pb1';
    const P = { sig: 'carre', r: 1, Q: Math.SQRT1_2 };
    const QMEM = { pb2: Math.log10(Math.SQRT1_2), pbd: Math.log10(5) };
    const ORDRE2 = { pb2: true, pbd: true };
    const PI = Math.PI;
    const ecrire = (id, txt) => { const e = $(id); if(e) e.textContent = txt; };

    // fonction de transfert complexe [Re, Im] à la fréquence réduite x
    const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
    function Hx(x){
      if(mode === 'pb1') return div([1, 0], [1, x]);
      if(mode === 'ph1') return div([0, x], [1, x]);
      if(mode === 'pb2') return div([1, 0], [1 - x * x, x / P.Q]);
      return x > 0 ? div([1, 0], [1, P.Q * (x - 1 / x)]) : [0, 0];
    }
    const gain = x => { const h = Hx(x); return Math.hypot(h[0], h[1]); };
    const phase = x => { const h = Hx(x); return Math.atan2(h[1], h[0]); };
    const H0 = () => (mode === 'pb1' || mode === 'pb2') ? 1 : 0;

    // spectres fournis (amplitude aₙ, phase ψₙ de la forme cosinus), signal idéal, valeur efficace
    const SPECTRES = {};
    function spectre(sig){
      if(SPECTRES[sig]) return SPECTRES[sig];
      const c = [];
      let s;
      if(sig === 'carre'){ for(let n = 1; n <= 1999; n += 2) c.push([n, 4 / (n * PI), -PI / 2]); s = { a0: 0, eff: 1, e: u => u < 0.5 ? 1 : -1 }; }
      else if(sig === 'triangle'){ for(let n = 1; n <= 199; n += 2) c.push([n, 8 / (PI * PI * n * n), 0]); s = { a0: 0, eff: 1 / Math.sqrt(3), e: u => u < 0.5 ? 1 - 4 * u : 4 * u - 3 }; }
      else if(sig === 'creneau'){ for(let n = 1; n <= 1999; n += 2) c.push([n, 2 / (n * PI), -PI / 2]); s = { a0: 0.5, eff: Math.SQRT1_2, e: u => u < 0.5 ? 1 : 0 }; }
      else { c.push([1, 1, 0], [20, 0.3, 0]); s = { a0: 0, eff: Math.sqrt(0.5 + 0.045), e: u => Math.cos(TAU * u) + 0.3 * Math.cos(TAU * 20 * u) }; }
      s.c = c; s.N = c[c.length - 1][0];
      return (SPECTRES[sig] = s);
    }

    function lire(){
      P.sig = $('sig').value; P.r = Math.pow(10, +$('r').value); P.Q = Math.pow(10, +$('Q').value);
      const ref = ORDRE2[mode] ? 'f₀' : 'fc';
      ecrire('r-val', 'f = ' + nb(P.r, P.r < 0.1 ? 3 : P.r < 10 ? 2 : 1) + ' ' + ref);
      ecrire('Q-val', 'Q = ' + nb(P.Q, P.Q < 10 ? 2 : 1));
      ecrire('r-lab', 'Fréquence f du signal, rapportée à ' + (ORDRE2[mode] ? 'f₀' : 'fc') + ' (échelle logarithmique)');
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // graduations « rondes » (1, 2, 2,5 ou 5 × 10ⁿ)
    function pas(v, n){
      const brut = Math.max(v, 1e-12) / n, e = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / e;
      const k0 = m <= 1 + 1e-9 ? 1 : m <= 2 + 1e-9 ? 2 : m <= 2.5 + 1e-9 ? 2.5 : m <= 5 + 1e-9 ? 5 : 10, p = k0 * e;
      return { p, dec: Math.max(0, -Math.floor(Math.log10(p) + 1e-9)) + (k0 === 2.5 && p < 10 ? 1 : 0) };
    }
    const pct = x => x >= 0.995 ? nb(100 * x, 0) + ' %' : x >= 0.1 ? nb(100 * x, 0) + ' %' : x >= 0.01 ? nb(100 * x, 1) + ' %' : x >= 1e-4 ? nb(100 * x, 2) + ' %' : '< 0,01 %';
    const sig3 = x => nb(x, Math.abs(x) >= 10 ? 1 : Math.abs(x) >= 1 ? 2 : 3);
    function legende(ctx, C, x, y, items, droite){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const lmax = Math.max.apply(null, items.map(it => ctx.measureText(it[0]).width)) + 30;
      if(droite) x -= lmax;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - 9, lmax + 6, 16 * items.length + 2); ctx.globalAlpha = 1;
      items.forEach(([lib, c, genre]) => {
        if(genre === 'barre' || genre === 'barre-pale'){ ctx.fillStyle = c; ctx.globalAlpha = genre === 'barre' ? 1 : 0.55; ctx.fillRect(x + 4, y - 5, 12, 10); ctx.globalAlpha = 1; }
        else if(genre === 'point'){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 10, y, 4, 0, TAU); ctx.fill(); }
        else { ctx.strokeStyle = c; ctx.lineWidth = genre === 'fin' ? 1.4 : 2.2; ctx.setLineDash(genre === 'tirets' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16;
      });
    }
    const LOGX = ['0,01', '0,1', '1', '10', '100', '1 000'];

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, ch = T.chap, compact = W < 560, gx = compact ? 46 : 58;
      const S = spectre(P.sig), r = P.r, Q = P.Q, o2 = !!ORDRE2[mode], ref = o2 ? 'f_0' : 'f_c', refT = o2 ? 'f₀' : 'fc';

      // composantes de sortie : [n, aₙ, ψₙ, Gₙ, φₙ]
      const comp = S.c.map(([n, a, psi]) => [n, a, psi, gain(n * r), phase(n * r)]);
      const s0 = H0() * S.a0;
      const ampl = n => { const k = comp.find(q => q[0] === n); return k ? [k[1], k[1] * k[3]] : [0, 0]; };

      // ---- mise en page ----
      let gG, gP = null, gS = null, gT;
      if(compact){
        const h1 = Math.round((H - 124) * 0.5);
        gG = { x: gx, y: 30, l: W - gx - 14, h: h1 };
        gT = { x: gx, y: 30 + h1 + 56, l: W - gx - 14, h: H - h1 - 124 };
      } else {
        const lg = Math.round((W - gx - 70) * 0.55), xd = gx + lg + 64, hb = H - 118;
        gG = { x: gx, y: 30, l: lg, h: Math.round(hb * 0.6) };
        gP = { x: gx, y: 30 + gG.h + 50, l: lg, h: hb - gG.h };
        gS = { x: xd, y: 30, l: W - xd - 14, h: Math.round(hb * 0.44) };
        gT = { x: xd, y: 30 + gS.h + 50, l: W - xd - 14, h: hb - gS.h };
      }

      // ---- diagramme de Bode : gain ----
      const NP = 400, lx0 = -2, lx1 = 3;
      let gmax = -1e9;
      for(let i = 0; i <= NP; i++){ const g = 20 * Math.log10(gain(Math.pow(10, lx0 + (lx1 - lx0) * i / NP)) || 1e-12); if(g > gmax) gmax = g; }
      const ymaxG = gmax > 17 ? 40 : 20, yminG = -60;
      const GG = I.graphe(T, gG, { xmin: lx0, xmax: lx1, ymin: yminG, ymax: ymaxG, nx: 5, ny: (ymaxG - yminG) / 20, fmtX: v => LOGX[Math.round(v) + 2], fmtY: v => moins(nb(v, 0)), titreY: 'gain (dB)', titreX: o2 ? 'f/f_0' : 'f/f_c' });
      const dB = x => 20 * Math.log10(Math.max(gain(x), 1e-12));
      ctx.save(); ctx.beginPath(); ctx.rect(gG.x, gG.y, gG.l, gG.h); ctx.clip();
      // asymptotes
      const seg = (G, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(G.X(a), G.Y(b)); ctx.lineTo(G.X(c), G.Y(d)); ctx.stroke(); };
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]);
      if(mode === 'pb1'){ seg(GG, lx0, 0, 0, 0); seg(GG, 0, 0, lx1, -20 * lx1); }
      else if(mode === 'ph1'){ seg(GG, lx0, 20 * lx0, 0, 0); seg(GG, 0, 0, lx1, 0); }
      else if(mode === 'pb2'){ seg(GG, lx0, 0, 0, 0); seg(GG, 0, 0, lx1, -40 * lx1); }
      else { const q = -20 * Math.log10(Q); seg(GG, lx0, q + 20 * lx0, 0, q); seg(GG, 0, q, lx1, q - 20 * lx1); }
      ctx.setLineDash([3, 3]); ctx.lineWidth = 1; seg(GG, 0, yminG, 0, ymaxG); ctx.setLineDash([]);
      // courbe réelle
      ctx.strokeStyle = ch; ctx.lineWidth = 2.4; ctx.beginPath();
      for(let i = 0; i <= NP; i++){ const l = lx0 + (lx1 - lx0) * i / NP, y = Math.max(dB(Math.pow(10, l)), yminG - 10); i ? ctx.lineTo(GG.X(l), GG.Y(y)) : ctx.moveTo(GG.X(l), GG.Y(y)); }
      ctx.stroke();
      // raies du signal placées sur la courbe (rangs ≤ 25)
      const raies = comp.filter(q => q[0] <= 25 && Math.log10(q[0] * r) >= lx0 && Math.log10(q[0] * r) <= lx1);
      raies.slice().reverse().forEach(q => {
        const l = Math.log10(q[0] * r), y = Math.max(20 * Math.log10(Math.max(q[3], 1e-12)), yminG + 1), f1 = q[0] === 1;
        ctx.fillStyle = f1 ? C.accent : C.ink; ctx.beginPath(); ctx.arc(GG.X(l), GG.Y(y), f1 ? 5 : 3.5, 0, TAU); ctx.fill();
      });
      ctx.restore();
      ctx.fillStyle = C.ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      if(typeof __grandeur === 'function') __grandeur(ctx, ref, GG.X(0) + 5, gG.y + gG.h - 8, 14);   // bas du graphe : zone libre pour les quatre filtres
      // légende des raies sur la ligne des titres, entre « gain (dB) » et le titre de l'axe des fréquences
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      let xl = gG.x + 68;
      [['fondamental', C.accent], [P.sig === 'bruit' ? 'parasite (20 f)' : 'harmoniques', C.ink]].forEach(([lib, c]) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(xl + 4, gG.y - 13, 4, 0, TAU); ctx.fill();
        ctx.fillStyle = C.ink; ctx.fillText(lib, xl + 12, gG.y - 13); xl += ctx.measureText(lib).width + 26;
      });

      // ---- diagramme de Bode : phase (grand écran) ----
      if(gP){
        const PH = { pb1: [-90, 0], ph1: [0, 90], pb2: [-180, 0], pbd: [-90, 90] }[mode];
        const GP = I.graphe(T, gP, { xmin: lx0, xmax: lx1, ymin: PH[0], ymax: PH[1], nx: 5, ny: (PH[1] - PH[0]) / 45, fmtX: v => LOGX[Math.round(v) + 2], fmtY: v => moins(nb(v, 0)) + '°', titreY: 'déphasage φ (°)', titreX: o2 ? 'f/f_0' : 'f/f_c' });
        ctx.save(); ctx.beginPath(); ctx.rect(gP.x, gP.y, gP.l, gP.h); ctx.clip();
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); seg(GP, 0, PH[0], 0, PH[1]); ctx.setLineDash([]);
        ctx.strokeStyle = ch; ctx.lineWidth = 2.4; ctx.beginPath();
        for(let i = 0; i <= NP; i++){ const l = lx0 + (lx1 - lx0) * i / NP, y = phase(Math.pow(10, l)) * 180 / PI; i ? ctx.lineTo(GP.X(l), GP.Y(y)) : ctx.moveTo(GP.X(l), GP.Y(y)); }
        ctx.stroke();
        raies.slice().reverse().forEach(q => { const f1 = q[0] === 1; ctx.fillStyle = f1 ? C.accent : C.ink; ctx.beginPath(); ctx.arc(GP.X(Math.log10(q[0] * r)), GP.Y(q[4] * 180 / PI), f1 ? 5 : 3.5, 0, TAU); ctx.fill(); });
        ctx.restore();
      }

      // ---- spectres d'entrée et de sortie (grand écran) ----
      const nR = P.sig === 'bruit' ? 22 : 12;
      if(gS){
        const barres = [];
        for(let n = 0; n < nR; n++){ if(n === 0){ barres.push([0, Math.abs(S.a0), Math.abs(s0)]); continue; } const a = ampl(n); barres.push([n, a[0], a[1]]); }
        const vmax = Math.max.apply(null, barres.map(b => Math.max(b[1], b[2]))) * 1.06, ps = pas(vmax, 4), k = Math.max(1, Math.ceil(vmax / ps.p - 1e-9));
        const GS = I.graphe(T, gS, { xmin: -0.7, xmax: nR - 0.3, ymin: 0, ymax: k * ps.p, nx: 1, ny: k, fmtX: null, fmtY: v => nb(v, ps.dec), titreY: 'amplitudes (unités de E)', titreX: 'rang n' });
        const slot = gS.l / nR, bw = Math.max(2, Math.min(11, slot * 0.34));
        barres.forEach(([n, a, b]) => {
          if(a > 0){ ctx.fillStyle = C.muted; ctx.globalAlpha = 0.55; ctx.fillRect(GS.X(n) - bw - 1, GS.Y(a), bw, GS.Y(0) - GS.Y(a)); ctx.globalAlpha = 1; }
          if(b > 1e-9){ ctx.fillStyle = ch; ctx.fillRect(GS.X(n) + 1, GS.Y(b), bw, Math.max(1, GS.Y(0) - GS.Y(b))); }
        });
        ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        for(let n = 0; n < nR; n++) if(nR <= 12 || n % 5 === 0) ctx.fillText(String(n), GS.X(n), gS.y + gS.h + 4);
        legende(ctx, C, gS.x + gS.l - 6, gS.y + 14, [['entrée', C.muted, 'barre-pale'], ['sortie', ch, 'barre']], true);
      }

      // ---- signaux d'entrée et de sortie sur deux périodes ----
      const NT = compact ? 360 : 560, N = S.N, ent = [], sor = [];
      const utiles = comp.filter(q => q[1] * q[3] > 1e-7);
      // instants de calcul (en périodes) : grille régulière, resserrée de part et d'autre des sauts du carré et du créneau
      const U = [];
      for(let i = 0; i <= NT; i++) U.push(2 * i / NT);
      if(P.sig === 'carre' || P.sig === 'creneau') [0, 0.5, 1, 1.5, 2].forEach(uf => [0.0008, 0.002, 0.005, 0.01, 0.02].forEach(d => { if(uf - d > 0) U.push(uf - d); if(uf + d < 2) U.push(uf + d); }));
      U.sort((x, y) => x - y);
      for(const u of U){
        let v = s0;
        for(let j = 0; j < utiles.length; j++){
          const q = utiles[j], z = q[0] / (N + 1), sg = N > 25 ? Math.sin(PI * z) / (PI * z) : 1;     // facteurs de Lanczos (pas de Gibbs)
          v += sg * q[1] * q[3] * Math.cos(TAU * q[0] * u + q[2] + q[4]);
        }
        sor.push([u, v]); ent.push([u, S.e(u % 1)]);
      }
      let vmin = 0, vmax = 0;
      ent.concat(sor).forEach(p => { vmin = Math.min(vmin, p[1]); vmax = Math.max(vmax, p[1]); });
      const pt = pas((vmax - vmin) * 1.08, compact ? 4 : 5), kh = Math.max(1, Math.ceil(vmax * 1.04 / pt.p - 1e-9)), kb = Math.max(0, Math.ceil(-vmin * 1.04 / pt.p - 1e-9));
      const TX = ['0', 'T/2', 'T', '3T/2', '2T'];
      const GT = I.graphe(T, gT, { xmin: 0, xmax: 2, ymin: -kb * pt.p, ymax: kh * pt.p, nx: 4, ny: kh + kb, fmtX: v => TX[Math.round(2 * v)], fmtY: v => moins(nb(v, pt.dec)), titreY: 'tensions (unités de E)', titreX: 't' });
      ctx.save(); ctx.beginPath(); ctx.rect(gT.x, gT.y, gT.l, gT.h); ctx.clip();
      const trace = (pts, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(GT.X(p[0]), GT.Y(p[1])) : ctx.moveTo(GT.X(p[0]), GT.Y(p[1]))); ctx.stroke(); };
      if(kb > 0){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1; seg(GT, 0, 0, 2, 0); }
      trace(ent, C.muted, 1.4); trace(sor, ch, 2.4);
      ctx.restore();
      legende(ctx, C, gT.x + gT.l - 6, gT.y + 14, [['entrée', C.muted, 'fin'], ['sortie', ch]], true);

      // ---- mesures ----
      const G1 = comp[0][3], phi1 = comp[0][4] * 180 / PI;
      const effS = Math.sqrt(s0 * s0 + comp.reduce((t, q) => t + (q[1] * q[3]) ** 2 / 2, 0));
      const rangH = P.sig === 'bruit' ? 20 : 3, a1 = ampl(1), aH = ampl(rangH), rin = aH[0] / a1[0], rout = aH[1] / a1[1];
      const fmtE = v => moins(nb(Math.abs(v) < 5e-4 ? 0 : v, Math.abs(v) >= 10 ? 1 : 2));
      info([
        [o2 ? 'Fréquence du signal f / f₀ ; facteur de qualité Q' : 'Fréquence du signal f / fc', o2 ? nb(r, r < 0.1 ? 3 : r < 10 ? 2 : 1) + ' ; ' + nb(Q, Q < 10 ? 2 : 1) : nb(r, r < 0.1 ? 3 : r < 10 ? 2 : 1)],
        ['Fondamental : gain G(f) ; déphasage φ(f)', sig3(G1) + ' (' + moins(nb(20 * Math.log10(G1), 1)) + ' dB) ; ' + moins(nb(phi1, 0)) + '°'],
        ['Valeur moyenne, en unités de E : entrée → sortie', fmtE(S.a0) + ' → ' + fmtE(s0)],
        ['Valeur efficace, en unités de E : entrée → sortie', fmtE(S.eff) + ' → ' + fmtE(effS)],
        [P.sig === 'bruit' ? 'Parasite (rang 20) / fondamental : entrée → sortie' : 'Harmonique 3 / fondamental : entrée → sortie', pct(rin) + ' → ' + pct(rout)]
      ]);

      // ---- interprétation ----
      let txt, cls = '';
      const sg = P.sig;
      if(sg === 'bruit'){
        if(rout <= 0.03 && G1 >= 0.5){ txt = 'Parasite éliminé : la sortie est une sinusoïde de fréquence f, transmise avec le gain ' + sig3(G1); }
        else if(rout <= 0.03){ txt = 'Parasite éliminé, mais le fondamental est lui aussi très atténué (gain ' + sig3(G1) + ') : la coupure est mal placée'; cls = 'pseudo'; }
        else if(rout > 1.2 * rin){ txt = 'Le filtre favorise le parasite : la sortie est plus bruitée que l\'entrée'; cls = 'critique'; }
        else { txt = 'Parasite atténué mais encore visible : la coupure doit séparer plus nettement f et 20 f'; cls = 'pseudo'; }
      } else if(mode === 'pb1'){
        if(r >= 5) txt = sg === 'creneau' ? 'Moyenneur : f ≫ fc, la sortie garde la valeur moyenne E/2, avec une faible ondulation en triangle' : sg === 'carre' ? 'Intégrateur : f ≫ fc, tous les harmoniques sont dans la zone à −20 dB/décade ; la sortie est un petit triangle, primitive du carré' : 'Intégrateur : f ≫ fc, la sortie, primitive du triangle, est faite d\'arcs de parabole de faible amplitude';
        else if(r <= 0.2) txt = sg === 'triangle' ? 'fc ≫ f : les harmoniques utiles passent, la sortie reproduit l\'entrée' : 'fc ≫ f : les premiers harmoniques passent ; seuls les fronts, faits des harmoniques de rang élevé, s\'arrondissent';
        else { txt = 'fc voisine de f : les harmoniques sont atténués et déphasés inégalement, la forme est très modifiée'; cls = 'pseudo'; }
      } else if(mode === 'ph1'){
        if(r >= 5) txt = sg === 'creneau' ? 'f ≫ fc : seule la composante continue est supprimée ; la sortie est le créneau recentré, entre −E/2 et E/2' : 'f ≫ fc : tout passe sauf la composante continue, la sortie reproduit l\'entrée';
        else if(r <= 0.2) txt = sg === 'triangle' ? 'Dérivateur : f ≪ fc, la sortie est presque un carré de faible amplitude, dérivée du triangle' : 'f ≪ fc : la sortie se réduit à des pics aux fronts ; les harmoniques de rang élevé, au-delà de fc, ne sont pas dérivés';
        else { txt = 'Composante continue supprimée, harmoniques de bas rang atténués et avancés : la forme est modifiée'; cls = 'pseudo'; }
      } else if(mode === 'pb2'){
        let best = comp[0];
        comp.forEach(q => { if(q[0] <= 99 && q[3] > best[3]) best = q; });
        if(Q >= 1 && best[3] >= 1.4){ txt = best[0] === 1 ? 'Résonance : le fondamental, proche de f₀, est amplifié (gain ' + sig3(best[3]) + ')' : 'Résonance sur l\'harmonique de rang ' + best[0] + ', proche de f₀ : il est amplifié (gain ' + sig3(best[3]) + ') et la sortie oscille à la fréquence ' + best[0] + ' f'; cls = 'critique'; }
        else if(r >= 5) txt = 'f ≫ f₀ : pente de −40 dB/décade, la sortie est très atténuée et lissée';
        else if(r <= 0.2) txt = 'f ≪ f₀ : les premiers harmoniques passent, la sortie suit l\'entrée';
        else { txt = 'Les harmoniques au-delà de f₀ sont coupés : la sortie s\'arrondit et se rapproche d\'une sinusoïde'; cls = 'pseudo'; }
      } else {
        // raie dominante de la sortie et rapport de la suivante à celle-ci
        const tri = comp.map(q => [q[0], q[1] * q[3], q[3]]).sort((a, b) => b[1] - a[1]), dom = tri[0][0], rho = tri[1][1] / tri[0][1];
        const gm = Math.max.apply(null, comp.map(q => q[3]));
        if(rho <= 0.05) txt = dom === 1 ? 'Filtre sélectif centré sur f : seul le fondamental passe, la sortie est une sinusoïde de fréquence f' : 'Filtre sélectif centré sur ' + dom + ' f : il isole l\'harmonique de rang ' + dom + ', la sortie est une sinusoïde de fréquence ' + dom + ' f';
        else if(gm < 0.2){ txt = 'Aucun harmonique dans la bande passante : la sortie est très faible'; cls = 'aperiodique'; }
        else { txt = 'Composante continue supprimée ; le rang ' + dom + ' domine la sortie, mais la raie suivante en vaut encore ' + pct(rho) + (Q < 3 ? ' (bande passante f₀/Q large)' : '') + ' : la sortie reste déformée'; cls = 'pseudo'; }
      }
      badge(txt, cls);
      dessiner.etat = { mode, sig: P.sig, r, Q, G1, moyS: s0, effS, rout };
    }
    window.drawFlt = dessiner;

    document.querySelectorAll('#flt-simu [data-flt-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.fltMode;
      document.querySelectorAll('#flt-simu [data-flt-mode]').forEach(x => x.classList.toggle('active', x === b));
      const q = $('Q-ctrl'); if(q) q.style.display = ORDRE2[mode] ? '' : 'none';
      if(ORDRE2[mode]) $('Q').value = QMEM[mode];
      dessiner();
    }));
    $('Q').addEventListener('input', () => { if(ORDRE2[mode]) QMEM[mode] = +$('Q').value; });
    document.querySelectorAll('#flt-simu .sim-controls input, #flt-simu .sim-controls select').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
