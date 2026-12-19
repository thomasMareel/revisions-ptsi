/* ===== Fonctions réelles — généralités (fonctions, préfixe fn) =====
   dépend : trace-maths
   Simulateur « Lire un graphe » (drawFonc), quatre cas :
   - transformations : g(x) = λ f(a(x + c)) + b à partir d'une fonction de référence (§1, méthode 7) ;
   - fonction réciproque : symétrie par rapport à y = x, pentes inverses, tangente verticale (§5) ;
   - croissances comparées : logarithmes des deux fonctions, dernier croisement, rapport qui tend
     vers 0 (§7) ;
   - fonctions circulaires réciproques : l'angle lu sur le cercle trigonométrique et le graphe (§10).
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, PI = Math.PI, MOINS = '−';

  /* ---------- écriture des nombres ---------- */
  // nombre sans zéros inutiles après la virgule
  const nf = (v, d) => { let s = nb(v, d === undefined ? 3 : d); if(s.indexOf(',') >= 0) s = s.replace(/0+$/, '').replace(/,$/, ''); return s; };
  // décimal exact (au plus 4 décimales) ?
  const estDecimal = v => Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-6;
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const r = a % b; a = b; b = r; } return a; };
  // multiple rationnel simple de π (dénominateur au plus 12) : « π/6 », « −3π/4 » ; sinon null
  function fracPi(x){
    for(const d of [1, 2, 3, 4, 6, 8, 12]){
      const k = Math.round(x * d / PI);
      if(Math.abs(x - k * PI / d) < 1e-7){
        if(k === 0) return '0';
        const g = pgcd(k, d), n = k / g, q = d / g;
        return (n < 0 ? MOINS : '') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π' + (q === 1 ? '' : '/' + q);
      }
    }
    return null;
  }
  const angle = x => { const f = fracPi(x); return f ? (f === '0' ? '0' : f + ' ≈ ' + nf(x, 3)) : '≈ ' + nf(x, 3); };
  const angleCourt = x => fracPi(x) || nf(x, 3);
  // valeurs exactes des lignes trigonométriques usuelles
  const EXACTS = [[0, '0'], [0.5, '1/2'], [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(3), '√3'], [2, '2']];
  function exact(v){ for(const [c, s] of EXACTS) if(Math.abs(Math.abs(v) - c) < 1e-9) return (v < 0 && c ? MOINS : '') + s; return null; }
  // valeur : exacte si possible, sinon approchée
  const valeur = v => { const e = exact(v); if(e) return /√/.test(e) ? e + ' ≈ ' + nf(v, 3) : /\//.test(e) ? e + ' = ' + nf(v, 4) : e; return estDecimal(v) ? nf(v, 4) : '≈ ' + nf(v, 3); };
  const valCourte = v => exact(v) || (estDecimal(v) ? nf(v, 4) : nf(v, 3));
  const signe = v => v < 0 ? ' ' + MOINS + ' ' : ' + ';
  // légende en ligne (retour à la ligne si la largeur manque), sous un graphe
  function legendeLigne(T, x, y, largeur, items){
    const { ctx, C } = T; let cx = x, cy = y;
    ctx.font = '13px "Source Sans 3", system-ui, sans-serif';
    items.forEach(([lib, c, tiret]) => {
      const w = ctx.measureText(lib).width + 40;
      if(cx > x && cx + w > x + largeur){ cx = x; cy += 20; }
      M.trait(ctx, [[cx, cy], [cx + 24, cy]], c, 2.4, tiret ? [6, 4] : null);
      M.txt(ctx, lib, cx + 30, cy, C.ink, 'left', 13);
      cx += w + 8;
    });
  }

  /* ---------- cas 1 : transformations ---------- */
  const BASES = {
    carre: { nom: 'x ↦ x²', f: x => x * x, app: s => s === 'x' ? 'x²' : '(' + s + ')²', pt: [0, 0], ptNom: 'sommet' },
    sin:   { nom: 'sin', f: Math.sin, app: s => 'sin(' + s + ')', pt: [PI / 2, 1], ptNom: 'sommet (π/2 ; 1)' },
    exp:   { nom: 'exp', f: Math.exp, app: s => 'exp(' + s + ')', pt: [0, 1], ptNom: 'point (0 ; 1)' },
    racine:{ nom: '√', f: x => x >= 0 ? Math.sqrt(x) : NaN, app: s => '√(' + s + ')', pt: [0, 0], ptNom: 'origine du graphe' },
    ln:    { nom: 'ln', f: x => x > 0 ? Math.log(x) : NaN, app: s => 'ln(' + s + ')', pt: [1, 0], ptNom: 'point (1 ; 0)' },
    inv:   { nom: 'x ↦ 1/x', f: x => x !== 0 ? 1 / x : NaN, app: s => '1/' + (s === 'x' ? 'x' : '(' + s + ')'), pt: [1, 1], ptNom: 'point (1 ; 1)' }
  };
  function expression(B, a, s, c, l, b){
    const inner = c === 0 ? 'x' : 'x' + signe(c) + nf(Math.abs(c), 2);
    const ka = s * a;
    const arg = ka === 1 ? inner : ka === -1 ? MOINS + (c === 0 ? 'x' : '(' + inner + ')') : nf(ka, 2) + (c === 0 ? 'x' : '(' + inner + ')');
    const fs = B.app(arg);
    const avecL = l === 1 ? fs : l === -1 ? MOINS + fs : l === 0 ? '0' : nf(l, 2) + ' ' + fs;
    if(l === 0) return nf(b, 2);
    return avecL + (b === 0 ? '' : signe(b) + nf(Math.abs(b), 2));
  }
  function dessinerTransfo(T, P, S){
    const { ctx, W, H, C } = T, compact = W < 600;
    const B = BASES[P.base], a = P.a, s = P.sym ? -1 : 1, c = P.c, l = P.l, b = P.b;
    const g = x => l * B.f(s * a * (x + c)) + b;
    const G = { x: 50, y: compact ? 62 : 46, l: W - 80, h: H - (compact ? 112 : 84) };
    const R = M.repereToile(T, G, { xmin: -6, xmax: 6, ymin: -5, ymax: 8, gx: [-6, -4, -2, 2, 4, 6], gy: [-4, -2, 2, 4, 6, 8], nomX: 'x', nomY: 'y',
      titre: 'f = ' + B.nom + ' (tirets) et g(x) = λ f(a(x + c)) + b (couleur)' });
    ctx.save(); ctx.beginPath(); ctx.rect(G.x, G.y - 2, G.l, G.h + 4); ctx.clip();
    // asymptotes de g
    const asy = [];
    if(P.base === 'exp' || P.base === 'inv') asy.push(['h', b]);
    if(P.base === 'ln' || P.base === 'inv') asy.push(['v', -c]);
    asy.forEach(([k, v]) => {
      if(k === 'h') M.trait(ctx, [[G.x, R.Y(v)], [G.x + G.l, R.Y(v)]], C.accent2, 1.4, [6, 4]);
      else M.trait(ctx, [[R.X(v), G.y], [R.X(v), G.y + G.h]], C.accent2, 1.4, [6, 4]);
    });
    M.courbe(T, R, B.f, -6, 6, C.muted, 1.6, [6, 5], 600);
    if(l === 0) M.trait(ctx, [[G.x, R.Y(b)], [G.x + G.l, R.Y(b)]], T.chap, 2.8);
    else M.courbe(T, R, g, -6, 6, T.chap, 2.8, null, 900);
    // point suivi : (u0, f(u0)) ↦ (u0/(s a) − c, λ f(u0) + b)
    const u0 = B.pt[0], y0 = B.pt[1], x1 = u0 / (s * a) - c, y1 = l * y0 + b;
    const dedans = (x, y) => x >= -6 && x <= 6 && y >= -5 && y <= 8;
    if(dedans(u0, y0) && dedans(x1, y1) && Math.hypot(R.X(x1) - R.X(u0), R.Y(y1) - R.Y(y0)) > 14){
      M.trait(ctx, [[R.X(u0), R.Y(y0)], [R.X(x1), R.Y(y1)]], C.ink, 1.2, [3, 4]);
      const d = Math.hypot(R.X(x1) - R.X(u0), R.Y(y1) - R.Y(y0)), k = (d - 8) / d;
      M.pointe(ctx, R.X(u0) + (R.X(x1) - R.X(u0)) * (k - 0.25), R.Y(y0) + (R.Y(y1) - R.Y(y0)) * (k - 0.25), R.X(u0) + (R.X(x1) - R.X(u0)) * k, R.Y(y0) + (R.Y(y1) - R.Y(y0)) * k, C.ink, 1.4);
    }
    if(dedans(u0, y0)) M.disque(ctx, R.X(u0), R.Y(y0), 4.5, C.muted);
    if(dedans(x1, y1)) M.disque(ctx, R.X(x1), R.Y(y1), 5.5, T.chap);
    ctx.restore();
    M.legendeToile(T, G.x + 12, G.y + 14, [['f = ' + B.nom, C.muted, true], ['g', T.chap]].concat(asy.length ? [['asymptote' + (asy.length > 1 ? 's' : '') + ' de g', C.accent2, true]] : []));
    // textes
    const horiz = [];
    if(a !== 1) horiz.push('compression de rapport ' + nf(a, 2) + (a < 1 ? ' (étirement)' : ''));
    if(s < 0) horiz.push('symétrie d\'axe (Oy)');
    if(c !== 0) horiz.push('translation de ' + nf(Math.abs(c), 2) + (c > 0 ? ' vers la gauche' : ' vers la droite'));
    const vert = [];
    if(l !== 1) vert.push(l === 0 ? 'écrasement sur l\'axe (Ox)' : 'dilatation de rapport ' + nf(l, 2) + (l < 0 ? ' (avec symétrie d\'axe (Ox))' : ''));
    if(b !== 0) vert.push('translation de ' + nf(Math.abs(b), 2) + (b > 0 ? ' vers le haut' : ' vers le bas'));
    let fin;
    if(P.base === 'sin') { const per = 2 * PI / a; fin = ['Période de g', '2π/a = ' + angle(per)]; }
    else if(P.base === 'exp') fin = ['Asymptote de g', 'y = ' + nf(b, 2) + ' (en ' + (s > 0 ? MOINS : '+') + '∞)'];
    else if(P.base === 'ln') fin = ['Asymptote verticale de g', 'x = ' + nf(-c, 2)];
    else if(P.base === 'inv') fin = ['Asymptotes de g', 'x = ' + nf(-c, 2) + ' et y = ' + nf(b, 2)];
    else if(P.base === 'racine') fin = ['Ensemble de définition de g', s > 0 ? '[' + nf(-c, 2) + ' ; +∞[' : ']' + MOINS + '∞ ; ' + nf(-c, 2) + ']'];
    else fin = ['Axe de symétrie de g', 'x = ' + nf(-c, 2)];
    const ptTxt = '(' + angleCourt(u0) + ' ; ' + nf(y0, 2) + ') ↦ (' + (P.base === 'sin' ? angleCourt(x1) : nf(x1, 3)) + ' ; ' + nf(y1, 3) + ')';
    const cours = P.base === 'carre' && a === 1 && s === 1 && c === -1 && l === 2 && b === 3;
    S.badge(cours ? 'Exemple du cours (§1) : g(x) = 2(x − 1)² + 3, sommet (1 ; 3) et g(2) = 5'
      : l === 0 ? 'λ = 0 : g est constante, égale à b'
      : 'Ordre des opérations (méthode 7) : compression, translation horizontale, dilatation, translation verticale');
    S.info([['Expression de g', 'g(x) = ' + expression(B, a, s, c, l, b)], ['Point suivi (' + B.ptNom + ')', ptTxt],
      ['Effet horizontal', horiz.length ? horiz.join(', puis ') : 'aucun'], ['Effet vertical', vert.length ? vert.join(', puis ') : 'aucun'], fin]);
    return { g: g(2) };
  }

  /* ---------- cas 2 : fonction réciproque ---------- */
  const bisection = (f, y, a, b) => { for(let i = 0; i < 80; i++){ const m = (a + b) / 2; if(f(m) < y) a = m; else b = m; } return (a + b) / 2; };
  const xex = x => x + Math.exp(x);
  const RECIP = {
    carre: { nom: 'x ↦ x² sur [0, +∞[ ; réciproque √', f: x => x * x, fp: x => 2 * x, inv: y => y >= 0 ? Math.sqrt(y) : NaN, dom: [0, 2.13], vue: [-0.5, 4.5], gr: [1, 2, 3, 4],
      cur: { min: 0, max: 2, pas: 0.05, val: 1.5 }, nf: 'x²', ni: '√x' },
    exp:   { nom: 'exp sur ℝ ; réciproque ln sur ]0, +∞[', f: Math.exp, fp: Math.exp, inv: y => y > 0 ? Math.log(y) : NaN, dom: [-2.5, 1.51], vue: [-2.5, 4.5], gr: [-2, 2, 4],
      cur: { min: -2, max: 1.4, pas: 0.05, val: 0 }, nf: 'eˣ', ni: 'ln x' },
    tan:   { nom: 'tan sur ]−π/2, π/2[ ; réciproque arctan', f: Math.tan, fp: x => 1 + Math.tan(x) * Math.tan(x), inv: Math.atan, dom: [-PI / 2 + 1e-4, PI / 2 - 1e-4], vue: [-3, 3], gr: [-2, -1, 1, 2],
      cur: { min: -33 * PI / 80, max: 33 * PI / 80, pas: PI / 80, val: PI / 4 }, trig: true, nf: 'tan x', ni: 'arctan x' },
    sin:   { nom: 'sin sur [−π/2, π/2] ; réciproque arcsin', f: Math.sin, fp: Math.cos, inv: y => Math.abs(y) <= 1 ? Math.asin(y) : NaN, dom: [-PI / 2, PI / 2], vue: [-2, 2], gr: [-1, 1],
      cur: { min: -PI / 2, max: PI / 2, pas: PI / 48, val: PI / 6 }, trig: true, nf: 'sin x', ni: 'arcsin x' },
    xex:   { nom: 'x ↦ x + eˣ sur ℝ ; réciproque sans formule', f: xex, fp: x => 1 + Math.exp(x), inv: y => bisection(xex, y, -60, 10), dom: [-3.2, 1.53], vue: [-3, 4.6], gr: [-2, 2, 4],
      cur: { min: -2.5, max: 1.3, pas: 0.05, val: 0 }, nf: 'x + eˣ', ni: 'sans formule explicite' }
  };
  function regler(S, F){
    const e = S.$('x0'); if(!e || e.dataset.f === F) return;
    const B = RECIP[F], c = B.cur;
    e.step = c.pas; e.min = c.min; e.max = c.max; e.value = c.val; e.dataset.f = F;
  }
  function dessinerRecip(T, P, S){
    const { ctx, W, H, C } = T, compact = W < 600;
    regler(S, P.rf);
    const x0e = S.$('x0'); P.x0 = +x0e.value;
    const v = S.$('x0-val'); if(v) v.textContent = RECIP[P.rf].trig ? angle(P.x0) : nf(P.x0, 2);
    const B = RECIP[P.rf], x0 = P.x0, y0 = B.f(x0), p = B.fp(x0);
    const cote = Math.min(W - 80, H - (compact ? 150 : 112));
    const G = { x: (W - cote) / 2 + 12, y: compact ? 60 : 44, l: cote, h: cote };
    const [m0, m1] = B.vue;
    const R = M.repereToile(T, G, { xmin: m0, xmax: m1, ymin: m0, ymax: m1, gx: B.gr, gy: B.gr, nomX: 'x', nomY: 'y', titre: 'Graphes de f et de f⁻¹, symétriques par rapport à y = x' });
    ctx.save(); ctx.beginPath(); ctx.rect(G.x, G.y - 2, G.l, G.h + 4); ctx.clip();
    M.trait(ctx, [[R.X(m0), R.Y(m0)], [R.X(m1), R.Y(m1)]], C.muted, 1.2, [5, 5]);
    M.courbe(T, R, B.f, B.dom[0], B.dom[1], T.chap, 2.6, null, 600);
    const yA = B.f(B.dom[0]), yB = B.f(B.dom[1]);
    M.courbe(T, R, B.inv, Math.max(m0, Math.min(yA, yB)), Math.min(m1, Math.max(yA, yB)), C.accent2, 2.6, null, 600);
    // segment entre les deux points symétriques
    M.trait(ctx, [[R.X(x0), R.Y(y0)], [R.X(y0), R.Y(x0)]], C.ink, 1, [3, 3]);
    // tangentes
    const L = (m1 - m0) * 0.22;
    const tang = (px, py, pente, coul) => {
      if(!isFinite(pente)) { M.trait(ctx, [[R.X(px), R.Y(py - L)], [R.X(px), R.Y(py + L)]], coul, 1.6); return; }
      const dx = L / Math.sqrt(1 + pente * pente);
      M.trait(ctx, [[R.X(px - dx), R.Y(py - pente * dx)], [R.X(px + dx), R.Y(py + pente * dx)]], coul, 1.6);
    };
    const plat = Math.abs(p) < 1e-9;
    tang(x0, y0, p, T.chap);
    tang(y0, x0, plat ? Infinity : 1 / p, C.accent2);
    M.disque(ctx, R.X(x0), R.Y(y0), 5.5, T.chap);
    M.disque(ctx, R.X(y0), R.Y(x0), 5.5, C.accent2);
    ctx.restore();
    legendeLigne(T, G.x, G.y + G.h + 34, G.l, [['f(x) = ' + B.nf, T.chap], ['f⁻¹ : ' + B.ni, C.accent2], ['droite y = x', C.muted, true]]);
    // textes
    const X0 = B.trig ? angleCourt(x0) : nf(x0, 2);
    const Y0 = B.trig ? valCourte(y0) : (estDecimal(y0) ? nf(y0, 4) : nf(y0, 3));
    const approx = !B.trig && !estDecimal(y0) || B.trig && !exact(y0) ? '≈ ' : '';
    const pTxt = B.trig ? valeur(p) : (estDecimal(p) ? nf(p, 4) : '≈ ' + nf(p, 3));
    const iTxt = plat ? 'non dérivable : tangente verticale' : (estDecimal(1 / p) ? nf(1 / p, 4) : (/≈/.test(pTxt) ? '≈ ' + nf(1 / p, 3) : '1/' + pTxt + ' ≈ ' + nf(1 / p, 3)));
    S.badge(plat ? 'f′(x₀) = 0 : tangente horizontale pour f, donc verticale pour f⁻¹, qui n\'est pas dérivable en f(x₀)'
      : 'Symétrie par rapport à y = x : la pente f′(x₀) devient 1/f′(x₀) au point symétrique', plat ? 'critique' : '');
    S.info([['Bijection', B.nom], ['Point de la courbe de f', approx + '(' + X0 + ' ; ' + Y0 + ')'], ['Point symétrique, sur la courbe de f⁻¹', approx + '(' + Y0 + ' ; ' + X0 + ')'],
      ['Pente f′(x₀)', pTxt], ['Pente (f⁻¹)′(f(x₀)) = 1/f′(x₀)', iTxt]]);
    return { x0, y0, pente: p };
  }

  /* ---------- cas 3 : croissances comparées ---------- */
  // compare u^p et e^(q u) (u > 0) par leurs logarithmes p ln u et q u ; renvoie les croisements
  function croisements(p, q){
    const h = u => p * Math.log(u) - q * u, um = p / q;
    if(h(um) <= 0) return [];
    // h croît sur ]0, p/q], décroît ensuite : une racine de chaque côté
    return [bisection(h, 0, 1e-12, um), bisection(v => -h(v), 0, um, um * 60 + 60)];
  }
  function dessinerCroiss(T, P, S){
    const { ctx, W, H, C } = T, compact = W < 600;
    const lnp = P.cc === 'lnp';
    // pexp : x^α face à e^(βx) ; lnp : (ln x)^β face à x^α, c'est-à-dire u^β face à e^(αu) avec u = ln x
    const p = lnp ? P.be : P.al, q = lnp ? P.al : P.be, u = lnp ? 'u' : 'x';
    const um = p / q, cr = croisements(p, q);
    const X = Math.max(4, cr.length ? cr[1] * 1.35 : 0, um * 2.2);
    const gA = { x: 64, y: compact ? 62 : 46, l: W - 96, h: (H - (compact ? 170 : 140)) * 0.52 };
    const gB = { x: 64, y: gA.y + gA.h + (compact ? 76 : 62), l: W - 96, h: (H - (compact ? 170 : 140)) * 0.48 };
    const F = v => p * Math.log(v), Gq = v => q * v;
    const ymax = Math.max(Gq(X), F(X), 1) * 1.08, ymin = -0.18 * ymax;
    const pas = v => { const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m < 2 ? 0.5 : m < 5 ? 1 : 2) * e; };
    const sx = pas(X / 2), sy = pas(ymax / 2);
    const ticks = (a, b, s0) => { const t = []; for(let v = Math.ceil(a / s0) * s0; v <= b + 1e-9; v += s0) if(Math.abs(v) > 1e-9) t.push(+v.toPrecision(6)); return t; };
    const nomP = lnp ? '(ln x)' + (p === 1 ? '' : '^' + nf(p, 2)) : (p === 1 ? 'x' : 'x^' + nf(p, 2));
    const nomE = lnp ? (q === 1 ? 'x' : 'x^' + nf(q, 2)) : (q === 1 ? 'e^x' : 'e^(' + nf(q, 2) + 'x)');
    const RA = M.repereToile(T, gA, { xmin: 0, xmax: X, ymin, ymax, gx: ticks(0, X, sx), gy: ticks(0, ymax, sy), fx: v => nf(v, 2), fy: v => nf(v, 2), nomX: lnp ? 'u = ln x' : 'x',
      titre: 'Logarithmes : ln(' + nomP + ') (couleur) et ln(' + nomE + ') (bleu)' + (lnp ? ', en fonction de u = ln x' : '') });
    ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y - 2, gA.l, gA.h + 4); ctx.clip();
    M.courbe(T, RA, F, 1e-6, X, T.chap, 2.6, null, 600);
    M.courbe(T, RA, Gq, 0, X, C.accent2, 2.6, null, 50);
    cr.forEach(r => { M.trait(ctx, [[RA.X(r), gA.y], [RA.X(r), gA.y + gA.h]], C.muted, 1, [4, 4]); M.disque(ctx, RA.X(r), RA.Y(Gq(r)), 4.5, C.ink); });
    ctx.restore();
    if(cr.length) M.txt(ctx, u + ' ≈ ' + nf(cr[1], cr[1] < 100 ? 2 : 0), RA.X(cr[1]) - 6, gA.y + 10, C.ink, 'right', 13, true);
    // rapport u^p e^(−q u), divisé par son maximum (p/(q e))^p atteint en u = p/q
    const lnMax = p * Math.log(um) - p, rap = v => Math.exp(p * Math.log(v) - q * v - lnMax);
    const RB = M.repereToile(T, gB, { xmin: 0, xmax: X, ymin: 0, ymax: 1.12, gx: ticks(0, X, sx), gy: [0.5, 1], fx: v => nf(v, 2), fy: v => nf(v, 1), nomX: lnp ? 'u = ln x' : 'x',
      titre: 'Rapport ' + nomP + ' / ' + nomE + ', divisé par son maximum : il tend vers 0' });
    ctx.save(); ctx.beginPath(); ctx.rect(gB.x, gB.y - 2, gB.l, gB.h + 4); ctx.clip();
    M.aireToile(T, RB, rap, 1e-6, X, T.chap, 0.14, 300);
    M.courbe(T, RB, rap, 1e-6, X, T.chap, 2.6, null, 600);
    M.trait(ctx, [[RB.X(um), RB.Y(0)], [RB.X(um), RB.Y(1)]], C.muted, 1, [4, 4]);
    M.disque(ctx, RB.X(um), RB.Y(1), 4.5, T.chap);
    ctx.restore();
    const maxi = Math.exp(lnMax), vFin = Math.exp(p * Math.log(X) - q * X);
    const enX = v => lnp ? 'u = ' + nf(v, 3) + ', soit x = e^u ≈ ' + sci(Math.exp(v), 3) : 'x = ' + nf(v, 3);
    S.badge(cr.length ? (lnp ? 'La puissance finit toujours par l\'emporter sur le logarithme' : 'L\'exponentielle finit toujours par l\'emporter sur la puissance') + ' : dernier croisement en ' + u + ' ≈ ' + nf(cr[1], 3)
      : (lnp ? 'x^α est au-dessus de (ln x)^β pour tout x > 1' : 'e^(βx) est au-dessus de x^α pour tout x > 0'));
    S.info([['Comparaison', nomP + ' et ' + nomE + (lnp ? ' (x > 1)' : ' (x > 0)')],
      ['Croisements', cr.length ? enX(cr[0]) + ' et ' + enX(cr[1]) : 'aucun'],
      ['Maximum du rapport', 'en ' + (lnp ? 'u = β/α = ' + nf(um, 3) : 'x = α/β = ' + nf(um, 3))],
      ['Valeur du maximum', (lnp ? '(β/(α e))^β' : '(α/(β e))^α') + ' ≈ ' + sci(maxi, 4)],
      ['Rapport en ' + u + ' = ' + nf(X, 2), '≈ ' + sci(vFin, 3) + ' (vers 0)']]);
    return { croisements: cr, max: maxi };
  }

  /* ---------- cas 4 : fonctions circulaires réciproques ---------- */
  const CIRC = {
    arcsin: { f: Math.asin, dom: [-1, 1], vue: [-PI / 2, PI / 2], inter: '[−π/2, π/2]', ligne: 'sin', der: x => 1 / Math.sqrt(1 - x * x), derNom: '1/√(1 − x²)', cur: { min: -1, max: 1, pas: 0.01, val: 0.5 } },
    arccos: { f: Math.acos, dom: [-1, 1], vue: [0, PI], inter: '[0, π]', ligne: 'cos', der: x => -1 / Math.sqrt(1 - x * x), derNom: '−1/√(1 − x²)', cur: { min: -1, max: 1, pas: 0.01, val: 0.5 } },
    arctan: { f: Math.atan, dom: [-4, 4], vue: [-PI / 2, PI / 2], inter: ']−π/2, π/2[', ligne: 'tan', der: x => 1 / (1 + x * x), derNom: '1/(1 + x²)', cur: { min: -4, max: 4, pas: 0.05, val: 1 } }
  };
  function reglerCirc(S, F){
    const e = S.$('xa'); if(!e || e.dataset.f === F) return;
    const c = CIRC[F].cur; e.step = c.pas; e.min = c.min; e.max = c.max; e.value = c.val; e.dataset.f = F;
  }
  function dessinerCirc(T, P, S){
    const { ctx, W, H, C } = T, compact = W < 600;
    reglerCirc(S, P.ac);
    P.xa = +S.$('xa').value;
    const vv = S.$('xa-val'); if(vv) vv.textContent = nf(P.xa, 2);
    const F = CIRC[P.ac], x = P.xa, th = F.f(x);
    // cercle
    const s = compact ? Math.min(W - 40, (H - 110) * 0.5) : Math.min(H - 80, W * 0.42);
    const gc = compact ? { x: (W - s) / 2, y: 50, l: s, h: s } : { x: 24, y: 44, l: s, h: s };
    const r = P.ac === 'arctan' ? s * 0.27 : s * 0.38, cx = gc.x + s / 2, cy = gc.y + s / 2;
    const Px = v => cx + r * v, Py = v => cy - r * v;
    M.titre(T, 'Sur le cercle trigonométrique', gc.x, gc.y - 14);
    ctx.save(); ctx.beginPath(); if(compact) ctx.rect(0, gc.y, W, s); else ctx.rect(gc.x - 4, gc.y, s + 8, s); ctx.clip();
    M.pointe(ctx, gc.x, cy, gc.x + s - 4, cy, C.muted, 1.2);
    M.pointe(ctx, cx, gc.y + s, cx, gc.y + 4, C.muted, 1.2);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * PI); ctx.stroke();
    // demi-cercle où vit θ
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = T.chap; ctx.lineWidth = 8;
    ctx.beginPath(); if(P.ac === 'arccos') ctx.arc(cx, cy, r, -PI, 0); else ctx.arc(cx, cy, r, -PI / 2, PI / 2); ctx.stroke(); ctx.restore();
    const mx = Px(Math.cos(th)), my = Py(Math.sin(th));
    if(P.ac === 'arcsin'){
      M.trait(ctx, [[gc.x, Py(x)], [gc.x + s, Py(x)]], C.accent2, 1.4, [6, 4]);
      M.trait(ctx, [[cx, Py(x)], [mx, my]], C.accent2, 2.2);
      M.txt(ctx, 'y = ' + nf(x, 2), gc.x + 4, Py(x) - 11, C.accent2, 'left', 13);
    } else if(P.ac === 'arccos'){
      M.trait(ctx, [[Px(x), gc.y], [Px(x), gc.y + s]], C.accent2, 1.4, [6, 4]);
      M.trait(ctx, [[Px(x), cy], [mx, my]], C.accent2, 2.2);
      M.txt(ctx, 'x = ' + nf(x, 2), Px(x) + 5, gc.y + s - 12, C.accent2, 'left', 13);
    } else {
      M.trait(ctx, [[Px(1), gc.y], [Px(1), gc.y + s]], C.muted, 1.2);
      const ty = Py(x);
      M.trait(ctx, [[cx, cy], [Px(1), ty]], C.accent2, 1.4, [6, 4]);
      M.disque(ctx, Px(1), ty, 4.5, C.accent2);
      M.txt(ctx, 'T (1 ; ' + nf(x, 2) + ')', Px(1) + 7, Math.max(gc.y + 12, Math.min(gc.y + s - 12, ty)), C.accent2, 'left', 13);
    }
    // arc de A à M, et l'angle
    ctx.strokeStyle = T.chap; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.max(th, 0), -Math.min(th, 0)); ctx.stroke();
    ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, r * 0.25, -Math.max(th, 0), -Math.min(th, 0)); ctx.stroke();
    M.trait(ctx, [[cx, cy], [mx, my]], C.ink, 1.4);
    M.disque(ctx, mx, my, 5.5, T.chap);
    if(P.ac === 'arctan'){
      // T est sur le même rayon, plus loin : M est nommé un peu à côté, vers A
      const am = th - 0.32 * (th > 0 ? 1 : -1);
      M.txt(ctx, 'M', cx + (r + 13) * Math.cos(am), cy - (r + 13) * Math.sin(am), C.ink, 'center', 14, true);
    } else M.txt(ctx, 'M', mx + (Math.cos(th) >= 0 ? 8 : -8), my - 10, C.ink, Math.cos(th) >= 0 ? 'left' : 'right', 14, true);
    M.txt(ctx, 'θ', cx + r * 0.34 * Math.cos(th / 2), cy - r * 0.34 * Math.sin(th / 2), T.chap, 'center', 14, true, true);
    M.txt(ctx, 'A', Px(1) + 6, cy + 12, C.ink, 'left', 14, true);
    ctx.restore();
    if(!compact && H - (gc.y + s) > 80){
      const ty = gc.y + s + 26;
      M.txt(ctx, 'θ = ' + P.ac + '(' + nf(x, 2) + ') ' + (fracPi(th) ? '= ' + fracPi(th) : '≈ ' + nf(th, 3)), gc.x, ty, T.chap, 'left', 14, true);
      M.txt(ctx, 'θ ∈ ' + F.inter + ' : demi-cercle surligné', gc.x, ty + 22, C.ink, 'left', 13);
      M.txt(ctx, F.ligne + ' θ = ' + nf(x, 2), gc.x, ty + 42, C.ink, 'left', 13);
    }
    // graphe
    const gG = compact ? { x: 58, y: gc.y + s + 50, l: W - 88, h: H - (gc.y + s + 50) - 40 } : { x: gc.x + s + 70, y: 44, l: W - (gc.x + s + 100), h: H - 100 };
    const ticksY = P.ac === 'arccos' ? [PI / 4, PI / 2, 3 * PI / 4, PI] : [-PI / 2, -PI / 4, PI / 4, PI / 2];
    const gx = P.ac === 'arctan' ? [-4, -2, 2, 4] : [-1, -0.5, 0.5, 1];
    const R = M.repereToile(T, gG, { xmin: F.dom[0], xmax: F.dom[1], ymin: F.vue[0] - 0.15, ymax: F.vue[1] + 0.15, gx, gy: ticksY, fx: v => nf(v, 1), fy: v => fracPi(v), nomX: 'x', nomY: 'θ',
      titre: 'Graphe de θ = ' + P.ac + ' x' });
    ctx.save(); ctx.beginPath(); ctx.rect(gG.x, gG.y - 2, gG.l, gG.h + 4); ctx.clip();
    if(P.ac === 'arctan') [-PI / 2, PI / 2].forEach(v => M.trait(ctx, [[gG.x, R.Y(v)], [gG.x + gG.l, R.Y(v)]], C.accent2, 1.2, [6, 4]));
    M.courbe(T, R, F.f, F.dom[0], F.dom[1], T.chap, 2.6, null, 600);
    const d = F.der(x), vert = !isFinite(d);
    // tangente, segment de 80 px centré sur le point (pente convertie en pixels)
    const X0 = R.X(x), Y0 = R.Y(th);
    if(!vert){ const sp = d * (R.Y(0) - R.Y(1)) / (R.X(1) - R.X(0)), dxp = 40 / Math.sqrt(1 + sp * sp); M.trait(ctx, [[X0 - dxp, Y0 + sp * dxp], [X0 + dxp, Y0 - sp * dxp]], C.ink, 1.4); }
    else M.trait(ctx, [[X0, Y0 - 40], [X0, Y0 + 40]], C.ink, 1.4);
    M.disque(ctx, R.X(x), R.Y(th), 5.5, T.chap);
    ctx.restore();
    // textes
    const verif = F.ligne + ' θ = ' + nf(P.ac === 'arcsin' ? Math.sin(th) : P.ac === 'arccos' ? Math.cos(th) : Math.tan(th), 3);
    const autre = P.ac === 'arctan' ? (x !== 0 ? ['arctan x + arctan(1/x)', angle(th + Math.atan(1 / x)) + (x > 0 ? ' (x > 0 : π/2)' : ' (x < 0 : −π/2)')] : ['arctan 0', '0'])
      : ['arcsin x + arccos x', angle(Math.asin(x) + Math.acos(x)) + ' (toujours π/2)'];
    S.badge('θ = ' + P.ac + ' x est l\'unique angle de ' + F.inter + ' tel que ' + F.ligne + ' θ = x' + (vert ? ' ; en x = ±1, tangente verticale : non dérivable' : ''), vert ? 'critique' : '');
    S.info([['Angle θ = ' + P.ac + ' ' + nf(x, 2), angle(th) + ' rad, soit ' + nf(th * 180 / PI, 1) + '°'], ['Intervalle de θ', F.inter], ['Vérification', verif],
      ['Dérivée en x : ' + F.derNom, vert ? 'non dérivable (tangente verticale)' : valeur(d)], autre]);
    return { theta: th };
  }

  /* ---------- le simulateur ---------- */
  const dessiner = M.simulateur('fn', {
    mode: 'transfo',
    modes: { transfo: ['base', 'a', 'sym', 'c', 'l', 'b'], reciproque: ['rf', 'x0'], croiss: ['cc', 'al', 'be'], circ: ['ac', 'xa'] },
    fmt: { a: v => nf(v, 2), c: v => nf(v, 2), l: v => nf(v, 2), b: v => nf(v, 2), al: v => nf(v, 2), be: v => nf(v, 2),
      x0: (v, P) => RECIP[P.rf] && RECIP[P.rf].trig ? angle(v) : nf(v, 2), xa: v => nf(v, 2) },
    dessiner(T, mode, P, S){
      if(mode === 'reciproque') return dessinerRecip(T, P, S);
      if(mode === 'croiss') return dessinerCroiss(T, P, S);
      if(mode === 'circ') return dessinerCirc(T, P, S);
      return dessinerTransfo(T, P, S);
    }
  });
  if(dessiner) window.drawFonc = dessiner;
})();
