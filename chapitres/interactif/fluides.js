/* ===== Statique des fluides, 1ʳᵉ année (fluides, préfixe flu) =====
   Schéma interactif du cours (§3 : corps dans un liquide ; il flotte, reste en équilibre à toute
   profondeur ou coule selon le rapport des masses volumiques). Poids appliqué au centre de masse G,
   poussée d'Archimède au centre de poussée C (centre de la partie immergée), réaction du fond quand le
   corps coule ; longueurs des flèches proportionnelles aux forces. Pas de simulateur (aperçu de la
   2ᵉ année). Notations du cours : ρ masse volumique, p pression. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  // flèche verticale de (x, y1) à (x, y2), pointe en y2 ; classes du trait et de la pointe
  function fleche(el, x, y1, y2, trait, pointe){
    const s = y2 < y1 ? -1 : 1;
    el('line', { x1: x, y1: y1, x2: x, y2: y2 - s * 8, class: trait, 'stroke-width': 2.4 });
    el('polygon', { points: I.pts([[x, y2], [x - 5, y2 - s * 10], [x + 5, y2 - s * 10]]), class: pointe });
  }
  I.figure('flu-flottaison', {
    titre: 'Corps dans un liquide : il flotte, reste en équilibre à toute profondeur ou coule selon sa masse volumique',
    vue: [560, 300], vueEtroite: [360, 330],
    reglages: [
      { id: 'rho', lib: 'Masse volumique du corps', min: 100, max: 1300, pas: 5, val: 600, fmt: v => nb(v, 0) + ' kg/m³' },
      { id: 'liq', lib: 'Liquide', type: 'choix', options: [['eau', 'eau douce'], ['mer', 'eau de mer'], ['huile', 'huile']], val: 'eau' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit;
      const rl = { eau: 1000, mer: 1025, huile: 900 }[P.liq], r = P.rho / rl;
      const etat = Math.abs(r - 1) <= 0.003 ? 'indiff' : (r < 1 ? 'flotte' : 'coule');
      const imm = etat === 'flotte' ? r : 1;
      // liquide : surface en ys, fond en yf
      const ys = N ? 172 : 135, yf = f.H - 12, c = N ? 84 : 92, cx = N ? f.W / 2 - 20 : f.W / 2 - 40;
      el('rect', { x: 10, y: ys, width: f.W - 20, height: yf - ys, class: 'fl-accent2-soft' });
      el('line', { x1: 10, y1: ys, x2: f.W - 10, y2: ys, class: 'sk-accent2', 'stroke-width': 1.6 });
      el('line', { x1: 10, y1: yf, x2: f.W - 10, y2: yf, class: 'sk-ink', 'stroke-width': 1.6 });
      // corps : enfoncé de imm × c s'il flotte, à mi-hauteur s'il est en équilibre indifférent, au fond s'il coule
      const top = etat === 'flotte' ? ys - c * (1 - imm) : (etat === 'indiff' ? (ys + yf - c) / 2 : yf - c);
      el('rect', { x: cx - c / 2, y: top, width: c, height: c, class: 'fl-amber', opacity: 0.5 });
      el('rect', { x: cx - c / 2, y: top, width: c, height: c, class: 'sk-ink', fill: 'none', 'stroke-width': 1.8 });
      if(etat === 'flotte') el('line', { x1: cx - c / 2, y1: ys, x2: cx + c / 2, y2: ys, class: 'sk-accent2', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
      // G : centre du corps ; C : centre de la partie immergée
      const gy = top + c / 2, cy = etat === 'flotte' ? ys + c * imm / 2 : gy;
      // forces à l'échelle : L0 pour le poids d'un corps de même masse volumique que le liquide
      // (au fond, échelle réduite pour que le poids tienne entre G et le fond)
      const L0 = N ? 62 : 70, Lmin = 14, k = etat === 'coule' ? Math.min(L0, (c / 2 - 4) / r) : L0;
      const LP = Math.max(Lmin, k * r), LPi = Math.max(Lmin, k * imm), LR = etat === 'coule' ? k * (r - 1) : 0;
      const dx = 11;
      fleche(el, cx - dx, gy, gy + LP, 'sk-accent2', 'fl-accent2');
      texte(f.svg, cx - dx - 7, gy + LP - 2, 'P', { class: 'lab-b lab-accent2', 'text-anchor': 'end' });
      fleche(el, cx + dx, cy, cy - LPi, 'sk-green', 'fl-green');
      texte(f.svg, cx + dx + 7, cy - LPi + 10, 'Π', { class: 'lab-b lab-green' });
      // G et C sur l'axe du corps, repérés à droite par un trait pointillé
      const xl = cx + c / 2 + 8, reperer = (y, yt, txt, cls) => {
        el('line', { x1: cx + 4, y1: y, x2: xl - 3, y2: yt - 4, class: 'sk-dash', 'stroke-width': 1 });
        texte(f.svg, xl, yt, txt, { class: cls });
      };
      el('circle', { cx: cx, cy: gy, r: 3.2, class: 'fl-ink' });
      if(etat === 'flotte'){
        el('circle', { cx: cx, cy: cy, r: 3.2, class: 'fl-green' });
        const yG = Math.min(gy + 4, cy - 14);
        reperer(gy, yG, 'G (centre de masse)', 'lab-b');
        reperer(cy, Math.max(cy + 4, yG + 18, ys + 17), 'C (centre de poussée)', 'lab-b lab-green');
      } else reperer(gy, gy + 4, 'G et C', 'lab-b');
      if(LR > 0.5){
        const xr = cx + c / 4 + 6;
        fleche(el, xr, yf, yf - Math.max(Lmin, LR), 'sk-ink', 'fl-ink');
        texte(f.svg, xr + 7, yf - Math.max(Lmin, LR) + 12, 'R', { class: 'lab-b' });
      }
      // bilan chiffré, à droite (ordinateur) ou en tête (téléphone)
      const pc = v => nb(100 * v, 0) + ' %';
      const l1 = etat === 'flotte' ? (N ? 'flotte : ' + pc(imm) + ' immergé' : 'ρ < ρ(liquide) : le corps flotte, ' + pc(imm) + ' de son volume immergé')
        : etat === 'indiff' ? (N ? 'ρ = ρ(liquide) : équilibre indifférent' : 'ρ = ρ(liquide) : en équilibre à toute profondeur (indifférent)')
        : (N ? 'ρ > ρ(liquide) : il coule' : 'ρ > ρ(liquide) : même entièrement immergé, le corps coule');
      const l2 = etat === 'coule' ? (N ? 'au fond : P = Π + R' : 'au fond, la réaction R du fond complète la poussée : P = Π + R')
        : (N ? 'Π = P : V(imm)/V = ρ/ρ(liquide)' : 'à l\'équilibre, Π = P : V(imm)/V = ρ/ρ(liquide) = ' + nb(Math.min(r, 1), 2));
      texte(f.svg, 12, 22, l1, { class: 'lab-b' });
      texte(f.svg, 12, 40, l2, { class: 'lab-muted' });
      if(!N){
        texte(f.svg, 12, 70, 'P = ' + nb(r, 2) + ' × P₁', { class: 'lab-accent2' });
        texte(f.svg, 12, 88, 'Π = ' + nb(imm, 2) + ' × P₁', { class: 'lab-green' });
        texte(f.svg, 12, 106, 'P₁ : poids du liquide', { class: 'lab-muted' });
        texte(f.svg, 12, 120, 'de même volume', { class: 'lab-muted' });
      } else {
        texte(f.svg, 12, 60, 'P = ' + nb(r, 2) + ' P₁ · Π = ' + nb(imm, 2) + ' P₁', { class: 'lab-muted' });
        texte(f.svg, 12, 78, 'P₁ : poids du liquide de même volume', { class: 'lab-muted' });
      }
      return {};
    }
  });
})();
