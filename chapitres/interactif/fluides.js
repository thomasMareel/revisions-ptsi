/* ===== Statique des fluides, 1ʳᵉ année (fluides, préfixe flu) =====
   Schéma interactif du cours (§3 : corps flottant, fraction immergée égale au rapport des masses
   volumiques). Pas de simulateur (aperçu de la 2ᵉ année). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  I.figure('flu-flottaison', {
    titre: 'Corps flottant : la partie immergée équilibre le poids',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'rho', lib: 'Masse volumique du corps', min: 100, max: 1200, pas: 10, val: 600, fmt: v => nb(v, 0) + ' kg/m³' },
      { id: 'liq', lib: 'Liquide', type: 'choix', options: [['eau', 'eau douce'], ['mer', 'eau de mer'], ['huile', 'huile']], val: 'eau' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, rl = { eau: 1000, mer: 1025, huile: 900 }[P.liq], x = P.rho / rl, flotte = x < 1, imm = Math.min(1, x);
      const cx = f.W / 2, ys = 170, c = N ? 110 : 120;
      el('rect', { x: 10, y: ys, width: f.W - 20, height: f.H - ys - 10, class: 'fl-accent2', opacity: 0.18 }); el('line', { x1: 10, y1: ys, x2: f.W - 10, y2: ys, class: 'sk-accent2', 'stroke-width': 1.6 });
      const top = flotte ? ys - c * (1 - imm) : f.H - 10 - c;
      el('rect', { x: cx - c / 2, y: top, width: c, height: c, class: 'sk-ink fl-amber', opacity: 0.85 });
      if(flotte) el('rect', { x: cx - c / 2, y: ys, width: c, height: c * imm, class: 'fl-accent2', opacity: 0.25 });
      const gy = top + c / 2, Lp = 70 * Math.min(1.4, x);
      el('line', { x1: cx - 20, y1: gy, x2: cx - 20, y2: gy + Lp, class: 'sk-ink', 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-ink)' }); texte(f.svg, cx - 28, gy + Lp, 'P', { class: 'lab-b', 'text-anchor': 'end' });
      const La = 70 * imm; el('line', { x1: cx + 20, y1: gy, x2: cx + 20, y2: gy - La, class: 'sk-accent', 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-accent)' }); texte(f.svg, cx + 28, gy - La + 4, 'Π', { class: 'lab-b lab-accent' });
      texte(f.svg, 12, 22, flotte ? (N ? 'flotte : ' : 'le corps flotte : fraction immergée ρ/ρ liquide = ') + nb(100 * x, 0) + ' %' + (N ? ' immergé' : '') : (N ? 'le corps coule' : 'ρ > ρ liquide : la poussée maximale ne compense pas le poids, le corps coule'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'poussée d\'Archimède = poids du liquide déplacé' + (N ? '' : ' (glace dans l\'eau de mer : 89 % immergée)'), { class: 'lab-muted' });
      return {};
    }
  });
})();
