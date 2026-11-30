/* ===== Filtres linéaires, 1ʳᵉ année (filtres, préfixe flt) =====
   Schémas interactifs du cours (§2 : représentation de Fresnel des tensions d'un RLC série ; §8 : signal
   carré traversant un passe-bas du premier ordre, calcul harmonique par harmonique). Le simulateur du
   chapitre (drawFlt, diagrammes de Bode des filtres usuels) reste dans index.html.
   Socle : chapitres/interactif/commun.js. */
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
})();
