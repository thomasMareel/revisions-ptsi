/* ===== Atome et classification périodique, 1ʳᵉ année (atome, préfixe atm) =====
   Schéma interactif du cours (pour aller plus loin : énergie de première ionisation de Z = 1 à 38, élément
   choisi, sa place dans le tableau, ses électrons de valence). Données : énergies de première ionisation
   (NIST, en eV). Pas de simulateur. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr'];
  const NOM = ['hydrogène', 'hélium', 'lithium', 'béryllium', 'bore', 'carbone', 'azote', 'oxygène', 'fluor', 'néon', 'sodium', 'magnésium', 'aluminium', 'silicium', 'phosphore', 'soufre', 'chlore', 'argon', 'potassium', 'calcium', 'scandium', 'titane', 'vanadium', 'chrome', 'manganèse', 'fer', 'cobalt', 'nickel', 'cuivre', 'zinc', 'gallium', 'germanium', 'arsenic', 'sélénium', 'brome', 'krypton', 'rubidium', 'strontium'];
  const EI = [13.598, 24.587, 5.392, 9.323, 8.298, 11.260, 14.534, 13.618, 17.423, 21.565, 5.139, 7.646, 5.986, 8.152, 10.487, 10.360, 12.968, 15.760, 4.341, 6.113, 6.561, 6.828, 6.746, 6.767, 7.434, 7.902, 7.881, 7.640, 7.726, 9.394, 5.999, 7.900, 9.789, 9.752, 11.814, 14.000, 4.177, 5.695];
  // période, colonne (1-18), bloc ; électrons de valence pour les blocs s et p
  function place(Z){
    const debuts = [1, 3, 11, 19, 37], per = debuts.filter(d => Z >= d).length, r = Z - debuts[per - 1];
    let col; if(per === 1) col = Z === 1 ? 1 : 18; else if(per <= 3) col = r < 2 ? r + 1 : r + 11; else col = r + 1;
    const bloc = col <= 2 || Z === 2 ? 's' : col >= 13 ? 'p' : 'd', val = bloc === 's' ? (Z === 2 ? 2 : col) : bloc === 'p' ? col - 10 : null;
    return { per, col, bloc, val };
  }

  I.figure('atm-ionisation', {
    titre: 'Énergie de première ionisation des 38 premiers éléments',
    vue: [600, 320], vueEtroite: [360, 340],
    reglages: [{ id: 'Z', lib: 'Numéro atomique Z', min: 1, max: 38, pas: 1, val: 11, fmt: v => nb(v, 0) + ' (' + SYM[v - 1] + ')' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Z = Math.round(P.Z), x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = z => x0 + (x1 - x0) * (z - 0.5) / 38, Y = e => y0 - (y0 - y1) * e / 26;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 10, 20, 30, 38].forEach(z => texte(f.svg, X(z), y0 + 16, String(z), { class: 'lab-muted', 'text-anchor': 'middle' })); [10, 20].forEach(e => texte(f.svg, x0 - 4, Y(e) + 4, e + ' eV', { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'Z', { class: 'lab-it', 'text-anchor': 'end' });
      el('polyline', { points: I.pts(EI.map((e, i) => [X(i + 1), Y(e)])), class: 'sk-muted', 'stroke-width': 1.2, fill: 'none' });
      EI.forEach((e, i) => { const p = place(i + 1), gaz = p.col === 18, alc = p.col === 1 && i > 0; el('circle', { cx: X(i + 1), cy: Y(e), r: i + 1 === Z ? 7 : 4, class: i + 1 === Z ? 'fl-green' : gaz ? 'fl-accent2' : alc ? 'fl-accent' : 'fl-chap' }); });
      const p = place(Z), nom = NOM[Z - 1];
      texte(f.svg, 12, 22, N ? SYM[Z - 1] + ' : ' + nb(EI[Z - 1], 2) + ' eV, période ' + p.per + ', colonne ' + p.col : SYM[Z - 1] + ' (' + nom + ') : ' + nb(EI[Z - 1], 2) + ' eV ; période ' + p.per + ', colonne ' + p.col + ', bloc ' + p.bloc, { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? (p.val !== null ? p.val + ' électron' + (p.val > 1 ? 's' : '') + ' de valence (bloc ' + p.bloc + ')' : 'métal de transition (bloc d)') : p.val !== null ? p.val + ' électron' + (p.val > 1 ? 's' : '') + ' de valence' + (p.col === 18 ? ' : couche de valence saturée, très stable' : p.col === 1 && Z > 1 ? ' : il le perd facilement (ion ' + SYM[Z - 1] + '⁺)' : '') : 'métal de transition (bloc d) : énergie d\'ionisation presque constante', { class: 'lab-muted' });
      return {};
    }
  });
})();
