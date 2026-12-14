/* ===== Atome et classification périodique, 1ʳᵉ année (atome, préfixe atm) =====
   Schémas interactifs du cours :
   - atm-case (§11, synthèse) : tableau des blocs s et p des périodes 1 à 5 ; l'élément choisi (curseur ou clic
     sur une case) reçoit sa fiche : position, électrons de valence et représentation de Lewis, ion usuel,
     liaisons covalentes, électronégativité de Pauling, nature, caractère du corps simple, n.o. extrêmes ;
   - atm-ionisation (pour aller plus loin) : énergie de première ionisation de Z = 1 à 38, élément choisi,
     sa place dans le tableau, ses électrons de valence. Données : énergies de première ionisation (NIST,
     en eV, converties en kJ·mol⁻¹).
   Pas de simulateur. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const EV = 96.485;      // 1 eV par entité = 96,485 kJ·mol⁻¹

  /* ---------- atm-case : tout ce que dit la position (blocs s et p, périodes 1 à 5) ---------- */
  // nat : M métal, S semi-métal, N non-métal, G gaz noble ; chi : électronégativité de Pauling (null : gaz noble)
  const EL = [
    { s: 'H', z: 1, nom: 'hydrogène', chi: 2.20, nat: 'N', ion: 'H⁺ (H₃O⁺ dans l\'eau) ; H⁻ dans les hydrures (NaH)', lia: '1 liaison (duet) : H₂, HCl', cs: 'H₂ : réducteur (face à O₂ ou à un oxyde métallique)', no: 'de −I (NaH) à +I (H₂O, HCl)' },
    { s: 'He', z: 2, nom: 'hélium', chi: null, nat: 'G', ion: 'aucun', lia: 'aucune (duet complet)', cs: 'He : inerte', no: '0 seulement' },
    { s: 'Li', z: 3, nom: 'lithium', chi: 0.98, nat: 'M', ion: 'Li⁺ (cortège de l\'hélium)', lia: 'métal : liaison métallique', cs: 'Li : réducteur très fort (réduit l\'eau)', no: '0 (Li) et +I (Li⁺)' },
    { s: 'Be', z: 4, nom: 'béryllium', chi: 1.57, nat: 'M', ion: 'Be²⁺ (cortège de l\'hélium)', lia: 'métal : liaison métallique', cs: 'Be : réducteur', no: '0 (Be) et +II (BeO)' },
    { s: 'B', z: 5, nom: 'bore', chi: 2.04, nat: 'S', ion: 'aucun : liaisons covalentes', lia: '3 liaisons : BF₃ (6 électrons, octet incomplet)', cs: 'B : réducteur face à O₂', no: '0 (B) et +III (B₂O₃, BF₃)' },
    { s: 'C', z: 6, nom: 'carbone', chi: 2.55, nat: 'N', ion: 'aucun : liaisons covalentes', lia: '4 liaisons : CH₄, CO₂', cs: 'C (graphite, diamant) : réducteur face à O₂', no: 'de −IV (CH₄) à +IV (CO₂)' },
    { s: 'N', z: 7, nom: 'azote', chi: 3.04, nat: 'N', ion: 'N³⁻ (nitrures, à l\'état solide)', lia: '3 liaisons et 1 doublet : NH₃', cs: 'N₂ : très peu réactif (triple liaison)', no: 'de −III (NH₃) à +V (NO₃⁻)' },
    { s: 'O', z: 8, nom: 'oxygène', chi: 3.44, nat: 'N', ion: 'O²⁻ (oxydes)', lia: '2 liaisons et 2 doublets : H₂O', cs: 'O₂ : oxydant fort', no: '−II (H₂O), −I (H₂O₂), 0 (O₂) ; positif face au fluor seulement' },
    { s: 'F', z: 9, nom: 'fluor', chi: 3.98, nat: 'N', ion: 'F⁻ (cortège du néon)', lia: '1 liaison et 3 doublets : HF', cs: 'F₂ : l\'oxydant le plus fort', no: '−I (F⁻, HF) et 0 (F₂) seulement' },
    { s: 'Ne', z: 10, nom: 'néon', chi: null, nat: 'G', ion: 'aucun', lia: 'aucune (octet complet)', cs: 'Ne : inerte', no: '0 seulement' },
    { s: 'Na', z: 11, nom: 'sodium', chi: 0.93, nat: 'M', ion: 'Na⁺ (cortège du néon)', lia: 'métal : liaison métallique', cs: 'Na : réducteur très fort (réduit l\'eau)', no: '0 (Na) et +I (Na⁺)' },
    { s: 'Mg', z: 12, nom: 'magnésium', chi: 1.31, nat: 'M', ion: 'Mg²⁺ (cortège du néon)', lia: 'métal : liaison métallique', cs: 'Mg : réducteur fort', no: '0 (Mg) et +II (MgO)' },
    { s: 'Al', z: 13, nom: 'aluminium', chi: 1.61, nat: 'M', ion: 'Al³⁺ (cortège du néon)', lia: 'métal : liaison métallique', cs: 'Al : réducteur fort (protégé par son oxyde)', no: '0 (Al) et +III (Al₂O₃)' },
    { s: 'Si', z: 14, nom: 'silicium', chi: 1.90, nat: 'S', ion: 'aucun : liaisons covalentes', lia: '4 liaisons : SiCl₄, SiO₂', cs: 'Si : réducteur face à O₂', no: 'de −IV (Mg₂Si) à +IV (SiO₂)' },
    { s: 'P', z: 15, nom: 'phosphore', chi: 2.19, nat: 'N', ion: 'aucun usuel : liaisons covalentes', lia: '3 liaisons et 1 doublet : PH₃, PCl₃', cs: 'P : réducteur (brûle dans l\'air)', no: 'de −III (Ca₃P₂) à +V (PO₄³⁻)' },
    { s: 'S', z: 16, nom: 'soufre', chi: 2.58, nat: 'N', ion: 'S²⁻ (sulfures)', lia: '2 liaisons et 2 doublets : H₂S', cs: 'S : réducteur face à O₂, oxydant face aux métaux', no: 'de −II (H₂S) à +VI (SO₄²⁻)' },
    { s: 'Cl', z: 17, nom: 'chlore', chi: 3.16, nat: 'N', ion: 'Cl⁻ (cortège de l\'argon)', lia: '1 liaison et 3 doublets : HCl', cs: 'Cl₂ : oxydant fort', no: 'de −I (Cl⁻) à +VII (ClO₄⁻)' },
    { s: 'Ar', z: 18, nom: 'argon', chi: null, nat: 'G', ion: 'aucun', lia: 'aucune (octet complet)', cs: 'Ar : inerte', no: '0 seulement' },
    { s: 'K', z: 19, nom: 'potassium', chi: 0.82, nat: 'M', ion: 'K⁺ (cortège de l\'argon)', lia: 'métal : liaison métallique', cs: 'K : réducteur très fort (réduit l\'eau)', no: '0 (K) et +I (K⁺)' },
    { s: 'Ca', z: 20, nom: 'calcium', chi: 1.00, nat: 'M', ion: 'Ca²⁺ (cortège de l\'argon)', lia: 'métal : liaison métallique', cs: 'Ca : réducteur fort (réduit l\'eau)', no: '0 (Ca) et +II (CaO)' },
    { s: 'Ga', z: 31, nom: 'gallium', chi: 1.81, nat: 'M', ion: 'Ga³⁺', lia: 'métal : liaison métallique', cs: 'Ga : réducteur', no: '0 (Ga) et +III (Ga₂O₃)' },
    { s: 'Ge', z: 32, nom: 'germanium', chi: 2.01, nat: 'S', ion: 'aucun : liaisons covalentes', lia: '4 liaisons : GeH₄, GeCl₄', cs: 'Ge : réducteur face à O₂', no: 'de −IV (Mg₂Ge) à +IV (GeO₂)' },
    { s: 'As', z: 33, nom: 'arsenic', chi: 2.18, nat: 'S', ion: 'aucun usuel', lia: '3 liaisons et 1 doublet : AsH₃', cs: 'As : réducteur face à O₂', no: 'de −III (GaAs) à +V (AsO₄³⁻)' },
    { s: 'Se', z: 34, nom: 'sélénium', chi: 2.55, nat: 'N', ion: 'Se²⁻ (séléniures)', lia: '2 liaisons et 2 doublets : H₂Se', cs: 'Se : comme le soufre', no: 'de −II (H₂Se) à +VI (SeO₄²⁻)' },
    { s: 'Br', z: 35, nom: 'brome', chi: 2.96, nat: 'N', ion: 'Br⁻ (cortège du krypton)', lia: '1 liaison et 3 doublets : HBr', cs: 'Br₂ (liquide) : oxydant', no: 'de −I (Br⁻) à +VII (BrO₄⁻)' },
    { s: 'Kr', z: 36, nom: 'krypton', chi: null, nat: 'G', ion: 'aucun', lia: 'aucune (octet complet)', cs: 'Kr : inerte', no: '0 (rarement +II : KrF₂)' },
    { s: 'Rb', z: 37, nom: 'rubidium', chi: 0.82, nat: 'M', ion: 'Rb⁺ (cortège du krypton)', lia: 'métal : liaison métallique', cs: 'Rb : réducteur très fort (réduit l\'eau)', no: '0 (Rb) et +I (Rb⁺)' },
    { s: 'Sr', z: 38, nom: 'strontium', chi: 0.95, nat: 'M', ion: 'Sr²⁺ (cortège du krypton)', lia: 'métal : liaison métallique', cs: 'Sr : réducteur fort (réduit l\'eau)', no: '0 (Sr) et +II (SrO)' },
    { s: 'In', z: 49, nom: 'indium', chi: 1.78, nat: 'M', ion: 'In³⁺', lia: 'métal : liaison métallique', cs: 'In : réducteur', no: '0 (In) et +III (In₂O₃)' },
    { s: 'Sn', z: 50, nom: 'étain', chi: 1.96, nat: 'M', ion: 'Sn²⁺, Sn⁴⁺ (lus dans les données)', lia: 'métal ; 4 liaisons covalentes dans SnCl₄', cs: 'Sn : réducteur modéré', no: '0 (Sn) et +IV (SnO₂)' },
    { s: 'Sb', z: 51, nom: 'antimoine', chi: 2.05, nat: 'S', ion: 'aucun usuel', lia: '3 liaisons et 1 doublet : SbCl₃', cs: 'Sb : réducteur face à O₂', no: 'de −III (InSb) à +V (Sb₂O₅)' },
    { s: 'Te', z: 52, nom: 'tellure', chi: 2.10, nat: 'S', ion: 'Te²⁻ (tellurures)', lia: '2 liaisons et 2 doublets : H₂Te', cs: 'Te : réducteur face à O₂', no: 'de −II (ZnTe) à +VI (TeO₃)' },
    { s: 'I', z: 53, nom: 'iode', chi: 2.66, nat: 'N', ion: 'I⁻ (cortège du xénon)', lia: '1 liaison et 3 doublets : HI', cs: 'I₂ (solide) : oxydant modéré', no: 'de −I (I⁻) à +VII (IO₄⁻)' },
    { s: 'Xe', z: 54, nom: 'xénon', chi: null, nat: 'G', ion: 'aucun', lia: 'aucune (octet complet)', cs: 'Xe : inerte (rares composés avec F et O)', no: '0 (jusqu\'à +VIII dans XeO₄, rare)' }
  ];
  const COLS = [1, 2, 13, 14, 15, 16, 17, 18];
  const DEBUTS = [1, 3, 11, 19, 37];
  function position(e){
    const per = DEBUTS.filter(d => e.z >= d).length;
    let col;
    if(e.z === 1) col = 1; else if(e.z === 2) col = 18;
    else { const r = e.z - DEBUTS[per - 1] + 1; col = per <= 3 ? (r <= 2 ? r : r + 10) : r; }
    const v = e.z === 2 ? 2 : col <= 2 ? col : col - 10;
    const bloc = (col <= 2 || e.z === 2) ? 's' : 'p';
    const fam = col === 1 && e.z > 1 ? 'alcalins' : col === 2 ? 'alcalino-terreux' : col === 17 ? 'halogènes' : col === 18 ? 'gaz nobles' : '';
    return { per, col, v, bloc, fam };
  }
  const NATURE = { M: 'métal', S: 'semi-métal', N: 'non-métal', G: 'gaz noble' };
  const REMPL = { M: 'fl-muted-soft', S: 'fl-amber-soft', N: 'fl-accent2-soft', G: 'fl-green-soft' };
  const maj1 = t => t.charAt(0).toUpperCase() + t.slice(1);
  // coupe un texte en lignes d'au plus n signes, aux espaces
  function couper(t, n){
    const mots = t.split(' '), l = [];
    let c = '';
    mots.forEach(m => { if(c && (c + ' ' + m).length > n){ l.push(c); c = m; } else c = c ? c + ' ' + m : m; });
    if(c) l.push(c);
    return l;
  }
  // représentation de Lewis de l'atome : un point par électron célibataire, un trait par doublet
  function lewis(f, cx, cy, e, v){
    const large = e.s.length > 1;
    f.texte(f.svg, cx, cy + 8, e.s, { class: 'lab-b', 'text-anchor': 'middle', style: 'font-size:22px' });
    const dx = large ? 22 : 16, haut = cy - 13, bas = cy + 15;
    // côtés : haut, droite, bas, gauche
    const cotes = [
      { pt: [cx, haut], tr: [cx - 7, haut, cx + 7, haut] },
      { pt: [cx + dx, cy], tr: [cx + dx, cy - 7, cx + dx, cy + 7] },
      { pt: [cx, bas], tr: [cx - 7, bas, cx + 7, bas] },
      { pt: [cx - dx, cy], tr: [cx - dx, cy - 7, cx - dx, cy + 7] }
    ];
    const trait = c => f.el('line', { x1: c.tr[0], y1: c.tr[1], x2: c.tr[2], y2: c.tr[3], class: 'sk-ink', style: 'stroke-width:2.2' });
    const point = c => f.el('circle', { cx: c.pt[0], cy: c.pt[1], r: 2.4, class: 'fl-ink' });
    if(e.z === 2){ trait(cotes[1]); return; }
    const doublets = Math.max(0, v - 4);
    cotes.forEach((c, i) => { if(i < doublets) trait(c); else if(i < v) point(c); });
  }

  I.figure('atm-case', {
    titre: 'Tableau des blocs s et p : ce que dit la position d\'un élément',
    vue: [600, 330], vueEtroite: [360, 560],
    reglages: [{ id: 'el', lib: 'Élément (blocs s et p)', min: 1, max: EL.length, pas: 1, val: 16, fmt: v => { const e = EL[Math.round(v) - 1]; return e.s + ' (Z = ' + e.z + ')'; } }],
    dessiner(f){
      const N = f.etroit, k = Math.min(EL.length, Math.max(1, Math.round(f.P.el))), e = EL[k - 1], p = position(e);
      // tableau
      const cw = N ? 36 : 32, ch = N ? 30 : 32, x0 = N ? 40 : 34, y0 = N ? 36 : 40;
      COLS.forEach((c, j) => f.texte(f.svg, x0 + j * cw + cw / 2, y0 - 8, String(c), { class: 'lab-muted', 'text-anchor': 'middle' }));
      for(let r = 1; r <= 5; r++) f.texte(f.svg, x0 - 8, y0 + (r - 1) * ch + ch / 2 + 4, String(r), { class: 'lab-muted', 'text-anchor': 'end' });
      EL.forEach((x, i) => {
        const q = position(x), j = COLS.indexOf(q.col), X = x0 + j * cw, Y = y0 + (q.per - 1) * ch;
        const r = f.el('rect', { x: X + 0.5, y: Y + 0.5, width: cw - 1, height: ch - 1, class: REMPL[x.nat], style: 'cursor:pointer' });
        const t = f.texte(f.svg, X + cw / 2, Y + ch / 2 + 5, x.s, { class: i === k - 1 ? 'lab-b lab-chap' : 'lab-b', 'text-anchor': 'middle', style: 'cursor:pointer' });
        const choisir = () => { if(f.reglage.el && f.reglage.el.poser) f.reglage.el.poser(i + 1); f.redessiner(); };
        r.addEventListener('click', choisir); t.addEventListener('click', choisir);
      });
      { const j = COLS.indexOf(p.col); f.el('rect', { x: x0 + j * cw + 1.5, y: y0 + (p.per - 1) * ch + 1.5, width: cw - 3, height: ch - 3, class: 'sk-chap', style: 'stroke-width:2.6' }); }
      // tendances de l'électronégativité
      const x1 = x0 + 8 * cw, y1 = y0 + 5 * ch;
      f.el('line', { x1: x0 + 4, y1: y1 + 14, x2: x1 - 4, y2: y1 + 14, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      f.el('line', { x1: x1 + 10, y1: y1 - 4, x2: x1 + 10, y2: y0 + 4, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      f.texte(f.svg, (x0 + x1) / 2, y1 + 30, 'χ croît vers la droite et vers le haut', { class: 'lab-muted', 'text-anchor': 'middle' });
      // légende
      const ly = y1 + 50, lx = [x0, x0 + (N ? 150 : 132)];
      [['M', 'métaux'], ['S', 'semi-métaux'], ['N', 'non-métaux'], ['G', 'gaz nobles']].forEach(([n, lib], i) => {
        const X = lx[i % 2], Y = ly + Math.floor(i / 2) * 22;
        f.el('rect', { x: X, y: Y - 11, width: 16, height: 14, class: REMPL[n] });
        f.texte(f.svg, X + 22, Y, lib);
      });
      if(!N) f.texte(f.svg, x0, ly + 58, 'Choisir un élément : clic sur une case ou curseur.', { class: 'lab-muted' });
      // fiche de l'élément
      const ix = N ? 14 : 322, n = N ? 50 : 42, pas = 19;
      let y = N ? ly + 70 : 26;
      f.texte(f.svg, ix, y, maj1(e.nom) + ' ' + e.s + ', Z = ' + e.z, { class: 'lab-b lab-chap', style: 'font-size:16px' });
      y += 22;
      f.texte(f.svg, ix, y, 'Période ' + p.per + ', colonne ' + p.col + (p.fam ? ' (' + p.fam + ')' : '') + ', bloc ' + p.bloc, { class: 'lab-muted' });
      y += 32;
      lewis(f, ix + 22, y, e, p.v);
      f.texte(f.svg, ix + 52, y - 4, p.v + ' électron' + (p.v > 1 ? 's' : '') + ' de valence', { class: 'lab-b' });
      f.texte(f.svg, ix + 52, y + 15, (e.z - p.v) + ' électron' + (e.z - p.v > 1 ? 's' : '') + ' de cœur', { class: 'lab-muted' });
      y += 42;
      const ligne = (lab, t, cls) => {
        couper(lab + t, n).forEach((l, i) => { f.texte(f.svg, ix + (i ? 12 : 0), y, l, cls ? { class: cls } : undefined); y += pas; });
      };
      ligne('Ion : ', e.ion);
      ligne('Liaisons : ', e.lia);
      if(e.chi !== null){
        f.texte(f.svg, ix, y, 'χ = ' + nb(e.chi, 2) + ' (Pauling)');
        const a = ix + 150, b = a + (N ? 150 : 100), X = a + (b - a) * e.chi / 4;
        f.el('line', { x1: a, y1: y - 4, x2: b, y2: y - 4, class: 'sk-axis' });
        [a, b].forEach(u => f.el('line', { x1: u, y1: y - 8, x2: u, y2: y, class: 'sk-axis' }));
        f.texte(f.svg, a - 4, y, '0', { class: 'lab-muted', 'text-anchor': 'end' });
        f.texte(f.svg, b + 4, y, '4', { class: 'lab-muted' });
        f.el('circle', { cx: X, cy: y - 4, r: 5, class: 'fl-chap' });
      } else f.texte(f.svg, ix, y, 'χ : non utilisée (gaz noble)');
      y += pas + 4;
      ligne(maj1(NATURE[e.nat]) + '. Corps simple ', e.cs, 'lab-b');
      ligne('n.o. : ', e.no);
      return {};
    }
  });

  /* ---------- atm-ionisation : énergie de première ionisation (pour aller plus loin) ---------- */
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
      const { P, el, texte } = f, N = f.etroit, Z = Math.round(P.Z), x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = z => x0 + (x1 - x0) * (z - 0.5) / 38, Y = e => y0 - (y0 - y1) * e / 2600;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 10, 20, 30, 38].forEach(z => texte(f.svg, X(z), y0 + 16, String(z), { class: 'lab-muted', 'text-anchor': 'middle' }));
      (N ? [1000, 2000] : [500, 1000, 1500, 2000, 2500]).forEach(e => {
        el('line', { x1: x0, y1: Y(e), x2: x1, y2: Y(e), class: 'sk-grid' });
        texte(f.svg, x0 - 4, Y(e) + 4, nb(e, 0), { class: 'lab-muted', 'text-anchor': 'end' });
      });
      texte(f.svg, x1, y0 - 6, 'Z', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, x0 + 6, y1 - 2, 'kJ·mol⁻¹', { class: 'lab-muted' });
      el('polyline', { points: I.pts(EI.map((e, i) => [X(i + 1), Y(e * EV)])), class: 'sk-muted', 'stroke-width': 1.2, fill: 'none' });
      EI.forEach((e, i) => { const p = place(i + 1), gaz = p.col === 18, alc = p.col === 1 && i > 0; el('circle', { cx: X(i + 1), cy: Y(e * EV), r: i + 1 === Z ? 7 : 4, class: i + 1 === Z ? 'fl-green' : gaz ? 'fl-accent2' : alc ? 'fl-accent' : 'fl-chap' }); });
      const p = place(Z), nom = NOM[Z - 1], kj = nb(EI[Z - 1] * EV, 0) + ' kJ·mol⁻¹';
      texte(f.svg, 12, 22, N ? SYM[Z - 1] + ' : ' + kj + ', période ' + p.per + ', colonne ' + p.col : SYM[Z - 1] + ' (' + nom + ') : ' + kj + ' (' + nb(EI[Z - 1], 2) + ' eV) ; période ' + p.per + ', colonne ' + p.col + ', bloc ' + p.bloc, { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? (p.val !== null ? p.val + ' électron' + (p.val > 1 ? 's' : '') + ' de valence (bloc ' + p.bloc + ')' : 'métal de transition (bloc d)') : p.val !== null ? p.val + ' électron' + (p.val > 1 ? 's' : '') + ' de valence' + (p.col === 18 ? ' : couche de valence saturée, très stable' : p.col === 1 && Z > 1 ? ' : il le perd facilement (ion ' + SYM[Z - 1] + '⁺)' : '') : 'métal de transition (bloc d) : énergie d\'ionisation presque constante', { class: 'lab-muted' });
      return {};
    }
  });
})();
