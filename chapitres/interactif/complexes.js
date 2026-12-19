/* ===== Nombres complexes, 1ʳᵉ année (complexes, préfixe cpx) =====
   dépend : trace-maths
   Simulateur « Plan complexe » (drawCplx), cinq cas :
   - opérations : somme (parallélogramme), produit et quotient (modules multipliés ou divisés, arguments
     ajoutés ou retranchés), conjugué, carré, inverse ; z₁ et z₂ se déplacent à la main (§1 à §4) ;
   - racines n-ièmes de Z = R e^(iΘ) : polygone régulier sur le cercle de rayon R^(1/n) ; Z se déplace (§8) ;
   - transformations z ↦ z + b, kz, e^(iα)z, az, ω + e^(iα)(z − ω), z̄ appliquées à une figure (§10) ;
   - quotient (c − a)/(b − a) : alignement, angle droit, triangle équilatéral ; A, B, C se déplacent (§10) ;
   - sommes Σ e^(ikt) : ligne brisée dont les sommets sont sur un cercle, résultante par l'angle moitié (§6).
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI, TAU = M.TAU, POL = M.POL;
  const MOINS = '−';

  /* ---------- arithmétique des complexes { re, im } ---------- */
  const Z = (re, im) => ({ re, im: im || 0 });
  const add = (u, v) => Z(u.re + v.re, u.im + v.im), sub = (u, v) => Z(u.re - v.re, u.im - v.im);
  const mul = (u, v) => Z(u.re * v.re - u.im * v.im, u.re * v.im + u.im * v.re);
  const div = (u, v) => { const d = v.re * v.re + v.im * v.im; return Z((u.re * v.re + u.im * v.im) / d, (u.im * v.re - u.re * v.im) / d); };
  const conj = u => Z(u.re, -u.im), mod = u => Math.hypot(u.re, u.im), arg = u => Math.atan2(u.im, u.re);
  const ex = (r, t) => Z(r * Math.cos(t), r * Math.sin(t));

  /* ---------- écritures ---------- */
  // nombre sans zéros inutiles : 2 ; 1,5 ; −0,25
  const net = (v, d) => { let s = nb(Math.abs(v) < Math.pow(10, -d) / 2 ? 0 : v, d); if(s.indexOf(',') >= 0) s = s.replace(/0+$/, '').replace(/,$/, ''); return s; };
  // forme algébrique : 2 + i ; −1,5i ; 3 − 0,25i
  function alg(z, d){
    d = d === undefined ? 2 : d;
    const e = Math.pow(10, -d) / 2, a = Math.abs(z.re) < e ? 0 : z.re, b = Math.abs(z.im) < e ? 0 : z.im;
    if(b === 0) return net(a, d);
    const bb = net(Math.abs(b), d), ib = (bb === '1' ? '' : bb) + 'i';
    if(a === 0) return (b < 0 ? MOINS : '') + ib;
    return net(a, d) + (b < 0 ? ' ' + MOINS + ' ' : ' + ') + ib;
  }
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const r = a % b; a = b; b = r; } return a || 1; };
  // p π / q réduit : π/3 ; −5π/6 ; 2π/3 ; π ; 0
  function fracPi(p, q){
    if(p === 0) return '0';
    const g = pgcd(p, q); p /= g; q /= g;
    return (p < 0 ? MOINS : '') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'π' + (q === 1 ? '' : '/' + q);
  }
  // exposant de e^(…) : iπ/3 ; −iπ/3 ; 2iπ/3 ; 0
  function expI(p, q){
    if(p === 0) return 'i·0';
    const g = pgcd(p, q); p /= g; q /= g;
    return (p < 0 ? MOINS : '') + (Math.abs(p) === 1 ? '' : Math.abs(p)) + 'iπ' + (q === 1 ? '' : '/' + q);
  }
  const norm = t => { t = t % TAU; if(t <= -PI) t += TAU; if(t > PI) t -= TAU; return t; };
  // un angle, ramené dans ]−π, π] : fraction de π s'il en est une simple, sinon valeur approchée
  function exact(t){
    t = norm(t);
    for(const q of [1, 2, 3, 4, 6, 12]){ const p = t * q / PI; if(Math.abs(p - Math.round(p)) < 1e-9) return [Math.round(p), q]; }
    return null;
  }
  const angle = t => { const e = exact(t); return e ? fracPi(e[0], e[1]) : '≈ ' + net(norm(t), 2) + ' rad'; };
  // forme trigonométrique : 2 e^(iπ/3) ; 2,24 e^(i·0,46)
  function trig(z, d){
    const r = mod(z);
    if(r < 1e-9) return '0 : pas d\'argument';
    const e = exact(arg(z)), rr = Math.abs(r - 1) < 1e-9 ? '' : net(r, d || 2) + ' ';
    const t = norm(arg(z));
    return rr + 'e^(' + (e ? expI(e[0], e[1]) : (t < 0 ? MOINS : '') + 'i·' + net(Math.abs(t), 2)) + ')';
  }

  /* ---------- dessin ---------- */
  const PAS = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 50];
  let gel = null;          // repère figé pendant un glissement (le point reste sous le doigt)
  let poignees = [];       // points saisissables du cas affiché : { x, y } en pixels, bouge(z)
  let Rc = null;           // repère du dernier dessin
  // repère orthonormé contenant la boîte b (coordonnées) ; titre au-dessus
  function vue(T, b, titre){
    const { ctx, W, H, C } = T, haut = 54;
    const g = { x: 30, y: haut, l: W - 48, h: H - haut - 28 };
    let u, cx, cy;
    if(gel){ u = gel.u; cx = gel.cx; cy = gel.cy; }
    else {
      u = Math.min(g.l / Math.max(b.xmax - b.xmin, 1e-6), g.h / Math.max(b.ymax - b.ymin, 1e-6));
      cx = (b.xmin + b.xmax) / 2; cy = (b.ymin + b.ymax) / 2;
    }
    const o = { xmin: cx - g.l / 2 / u, xmax: cx + g.l / 2 / u, ymin: cy - g.h / 2 / u, ymax: cy + g.h / 2 / u };
    const pas = PAS.find(p => p * u >= 44) || 100;
    const grad = (a, z) => { const t = []; for(let v = Math.ceil(a / pas) * pas; v <= z + 1e-9; v += pas) if(Math.abs(v) > 1e-9 && v > a + 8 / u && v < z - 16 / u) t.push(+v.toFixed(6)); return t; };
    o.gx = grad(o.xmin, o.xmax); o.gy = grad(o.ymin, o.ymax);
    o.fx = v => net(v, 2); o.fy = v => net(v, 2);
    const R = M.repereToile(T, g, o);
    M.txt(ctx, 'Re', g.x + g.l + 4, R.Y(R.ay) - 13, C.muted, 'right', 13);
    M.txt(ctx, 'Im', R.X(R.ax) + 9, g.y + 4, C.muted, 'left', 13);
    if(titre) M.titre(T, titre, 12, 34);
    R.u = u; R.cx = cx; R.cy = cy;
    R.inv = (px, py) => Z(o.xmin + (px - g.x) / u, o.ymin + (g.y + g.h - py) / u);
    R.P = z => [R.X(z.re), R.Y(z.im)];
    R.clip = () => { ctx.save(); ctx.beginPath(); ctx.rect(g.x - 2, g.y - 10, g.l + 12, g.h + 12); ctx.clip(); };
    Rc = R;
    return R;
  }
  // texte détouré sur le papier (lisible sur le quadrillage et les traits)
  function etiq(T, s, x, y, c, al, gras, taille){
    const ctx = T.ctx;
    ctx.save();
    ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = T.C.paper; ctx.strokeText(s, x, y);
    ctx.fillStyle = c; ctx.fillText(s, x, y);
    ctx.restore();
  }
  // étiquette d'un point, poussée à l'opposé du point de référence o (par défaut l'origine)
  function etiqPt(T, R, z, s, c, o){
    const [x, y] = R.P(z), [ox, oy] = R.P(o || Z(0, 0));
    let dx = x - ox, dy = y - oy; const l = Math.hypot(dx, dy);
    if(l < 1){ dx = 0.7; dy = -0.7; } else { dx /= l; dy /= l; }
    let px = x + 13 * dx, al = dx >= -0.2 ? 'left' : 'right';
    T.ctx.font = '600 13px ' + POL;
    const w = T.ctx.measureText(s).width;
    if(al === 'left' && px + w > T.W - 4){ al = 'right'; px = x - 10; }
    if(al === 'right' && px - w < 4){ al = 'left'; px = x + 10; }
    etiq(T, s, px, Math.max(10, Math.min(T.H - 10, y + 13 * dy)), c, al, true);
  }
  function fleche(T, R, a, b, c, lw){
    const [x1, y1] = R.P(a), [x2, y2] = R.P(b);
    if(Math.hypot(x2 - x1, y2 - y1) < 4) return;
    M.pointe(T.ctx, x1, y1, x2, y2, c, lw || 2.4);
  }
  function seg(T, R, a, b, c, lw, tiret){ M.trait(T.ctx, [R.P(a), R.P(b)], c, lw || 1.4, tiret); }
  function point(T, R, z, c, r){ const [x, y] = R.P(z); M.disque(T.ctx, x, y, r || 4.5, c); }
  // poignée : disque plein cerclé de papier, saisissable
  function poignee(T, R, z, c, bouge){
    const [x, y] = R.P(z);
    M.disque(T.ctx, x, y, 7.5, T.C.paper); M.disque(T.ctx, x, y, 6, c);
    poignees.push({ x, y, bouge });
  }
  function cercle(T, R, z, r, c, lw, tiret, fond){
    const ctx = T.ctx, [x, y] = R.P(z);
    ctx.beginPath(); ctx.arc(x, y, r * R.u, 0, TAU);
    if(fond){ ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = fond; ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = c; ctx.lineWidth = lw || 1.2; ctx.setLineDash(tiret || []); ctx.stroke(); ctx.setLineDash([]);
  }
  // arc d'angle orienté de t0 à t1 (radians, sens direct si t1 > t0), rayon en pixels, flèche au bout
  function arc(T, R, z, rp, t0, t1, c, lw){
    if(Math.abs(t1 - t0) < 0.02) return;
    const ctx = T.ctx, [x, y] = R.P(z);
    ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x, y, rp, -t0, -t1, t1 > t0); ctx.stroke();
    const s = t1 > t0 ? 1 : -1, ta = t1 - s * Math.min(0.25, Math.abs(t1 - t0) / 2);
    M.pointe(ctx, x + rp * Math.cos(ta), y - rp * Math.sin(ta), x + rp * Math.cos(t1), y - rp * Math.sin(t1), c, lw || 1.6);
  }
  // boîte contenant des points, élargie d'une marge, et d'au moins m de côté
  function boite(pts, marge, m){
    let b = { xmin: Infinity, xmax: -Infinity, ymin: Infinity, ymax: -Infinity };
    pts.forEach(p => { if(!p || !isFinite(p.re) || !isFinite(p.im)) return; b.xmin = Math.min(b.xmin, p.re); b.xmax = Math.max(b.xmax, p.re); b.ymin = Math.min(b.ymin, p.im); b.ymax = Math.max(b.ymax, p.im); });
    const cx = (b.xmin + b.xmax) / 2, cy = (b.ymin + b.ymax) / 2, lx = Math.max(m, b.xmax - b.xmin + 2 * marge), ly = Math.max(m, b.ymax - b.ymin + 2 * marge);
    return { xmin: cx - lx / 2, xmax: cx + lx / 2, ymin: cy - ly / 2, ymax: cy + ly / 2 };
  }
  // règle un curseur (arrondi au pas, borné) et prévient le simulateur
  function regler(id, v){
    const e = document.getElementById('cpx-' + id); if(!e) return;
    const s = +e.step || 1, mn = +e.min, mx = +e.max;
    v = Math.max(mn, Math.min(mx, Math.round((v - mn) / s) * s + mn)); v = +v.toFixed(6);
    if(+e.value !== v){ e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  const coul = (T, nom) => nom === 'chap' ? T.chap : T.C[nom];

  /* ---------- quotient : points A, B, C ---------- */
  const PRESETS = {
    libre: [Z(-1.5, -1), Z(2, -0.5), Z(0, 2)],
    alignes: [Z(-2, -1), Z(0, 0), Z(2, 1)],
    rectangle: [Z(-1, -1), Z(2, 0), Z(-1.6, 0.8)],
    isocele: [Z(-1, -1), Z(2, 0), Z(-2, 2)],
    equilateral: [Z(-1.5, -1), Z(1.5, -1), Z(0, -1 + 1.5 * Math.sqrt(3))]
  };
  let abc = PRESETS.libre.slice();
  const FIG0 = Z(1, 0.4);
  let fig = FIG0;
  // lettre F (non symétrique) : on voit si l'orientation est conservée
  const LETTRE = [[0, 0], [0, 1.6], [1, 1.6], [1, 1.35], [0.3, 1.35], [0.3, 0.95], [0.8, 0.95], [0.8, 0.7], [0.3, 0.7], [0.3, 0], [0, 0]].map(p => Z(0.8 * p[0], 0.8 * p[1]));
  const cfg = document.getElementById('cpx-cfg');
  if(cfg) cfg.addEventListener('change', () => { abc = (PRESETS[cfg.value] || PRESETS.libre).slice(); });

  /* ---------- cas 1 : opérations ---------- */
  const OPS = {
    z1: { lab: 'z₁', f: (a) => a, z2: false },
    sum: { lab: 'z₁ + z₂', f: (a, b) => add(a, b), z2: true },
    prod: { lab: 'z₁ z₂', f: (a, b) => mul(a, b), z2: true },
    quot: { lab: 'z₁ / z₂', f: (a, b) => mod(b) < 1e-12 ? null : div(a, b), z2: true },
    conj: { lab: 'z̄₁', f: (a) => conj(a), z2: false },
    sq: { lab: 'z₁²', f: (a) => mul(a, a), z2: false },
    inv: { lab: '1 / z₁', f: (a) => mod(a) < 1e-12 ? null : div(Z(1, 0), a), z2: false }
  };
  function operations(T, P, S){
    const { ctx, C } = T, op = OPS[P.op] ? P.op : 'sum', O = OPS[op];
    const z1 = Z(P.a1, P.b1), z2 = Z(P.a2, P.b2), res = O.f(z1, z2), Oz = Z(0, 0);
    const ext = Math.min(12, Math.max(3, mod(z1), O.z2 ? mod(z2) : 0, res ? mod(res) : 0) * 1.15);
    const R = vue(T, { xmin: -ext, xmax: ext, ymin: -ext, ymax: ext }, op === 'z1' ? 'z₁ = r e^(iθ) : module r = |z₁|, argument θ' : 'Opération ' + O.lab + ' : z₁ en bleu' + (O.z2 ? ', z₂ en vert' : '') + ', résultat en couleur');
    R.clip();
    cercle(T, R, Oz, 1, C.muted, 1, [4, 4]);
    const t1 = arg(z1), t2 = arg(z2), cR = T.chap;
    if(op === 'sum' && res){ seg(T, R, z1, res, C.green, 1.3, [5, 4]); seg(T, R, z2, res, C.accent2, 1.3, [5, 4]); }
    if(op === 'conj'){ seg(T, R, z1, res, C.muted, 1.3, [5, 4]); }
    if(op === 'inv' && res){ const zb = conj(z1); seg(T, R, Oz, zb, C.muted, 1.3, [5, 4]); point(T, R, zb, C.muted, 3.5); etiqPt(T, R, zb, 'z̄₁', C.muted); }
    if(op === 'z1'){ seg(T, R, z1, Z(z1.re, 0), C.muted, 1.2, [4, 4]); seg(T, R, z1, Z(0, z1.im), C.muted, 1.2, [4, 4]); }
    // arcs d'argument
    if(mod(z1) > 1e-9){
      if(op === 'prod' && res && mod(z2) > 1e-9){ arc(T, R, Oz, 32, 0, t1, C.accent2); arc(T, R, Oz, 46, t1, t1 + t2, C.green); }
      else if(op === 'quot' && res){ arc(T, R, Oz, 32, 0, t2, C.green); arc(T, R, Oz, 46, t2, t1, cR); }
      else if(op === 'sq'){ arc(T, R, Oz, 32, 0, t1, C.accent2); arc(T, R, Oz, 46, t1, 2 * t1, C.accent2); }
      else if(op === 'inv' || op === 'conj'){ arc(T, R, Oz, 32, 0, t1, C.accent2); arc(T, R, Oz, 46, 0, -t1, cR); }
      else arc(T, R, Oz, 36, 0, t1, C.accent2);
    }
    if(res && op !== 'z1') fleche(T, R, Oz, res, cR, 3);
    fleche(T, R, Oz, z1, C.accent2, 2.4);
    if(O.z2) fleche(T, R, Oz, z2, C.green, 2.4);
    ctx.restore();
    poignees = [];
    poignee(T, R, z1, C.accent2, z => { regler('a1', z.re); regler('b1', z.im); return true; });
    if(O.z2) poignee(T, R, z2, C.green, z => { regler('a2', z.re); regler('b2', z.im); return true; });
    etiqPt(T, R, z1, 'z₁', C.accent2);
    if(O.z2) etiqPt(T, R, z2, 'z₂', C.green);
    if(res && op !== 'z1') etiqPt(T, R, res, O.lab, cR);
    if(op === 'z1' && mod(z1) > 1e-9){
      const [xm, ym] = R.P(Z(z1.re / 2, z1.im / 2)), nx = -Math.sin(t1), ny = -Math.cos(t1);
      etiq(T, 'r', xm + 12 * nx, ym + 12 * ny, C.accent2, 'center', true);
      etiq(T, 'θ', R.X(0) + 50 * Math.cos(t1 / 2), R.Y(0) - 50 * Math.sin(t1 / 2), C.accent2, 'center', true);
      if(Math.abs(z1.re) > 0.2) etiq(T, 'r cos θ', R.X(z1.re), R.Y(0) + (z1.im >= 0 ? 16 : -16), C.muted, 'center');
      if(Math.abs(z1.im) > 0.2) etiq(T, 'r sin θ', R.X(0) + (z1.re >= 0 ? -8 : 8), R.Y(z1.im), C.muted, z1.re >= 0 ? 'right' : 'left');
    }

    const r1 = mod(z1), r2 = mod(z2), info = [];
    if(op === 'z1'){
      S.info([
        ['z₁ = a + ib', alg(z1)],
        ['Module r = |z₁| = √(a² + b²)', net(r1, 3)],
        ['Un argument θ (cos θ = a/r, sin θ = b/r)', r1 > 1e-9 ? angle(t1) + (exact(t1) ? '' : ' (≈ ' + net(t1 * 180 / PI, 1) + '°)') : 'aucun (z₁ = 0)'],
        ['Forme trigonométrique r e^(iθ)', trig(z1)],
        ['Contrôle : r cos θ ; r sin θ', net(r1 * Math.cos(t1), 2) + ' ; ' + net(r1 * Math.sin(t1), 2)]
      ]);
      S.badge(r1 > 1e-9 ? 'Forme trigonométrique : z = r e^(iθ), r = |z| distance à O, θ angle avec l\'axe réel' : 'z₁ = 0 n\'a pas d\'argument', r1 > 1e-9 ? '' : 'critique');
      return { op, res };
    }
    info.push(['z₁ (algébrique ; trigonométrique)', alg(z1) + ' ; ' + trig(z1)]);
    if(O.z2) info.push(['z₂', alg(z2) + ' ; ' + trig(z2)]);
    else info.push(['|z₁| et un argument de z₁', net(r1, 3) + ' ; ' + (r1 > 1e-9 ? angle(t1) : 'aucun (z₁ = 0)')]);
    if(!res){
      info.push([O.lab, 'non défini : division par 0']);
      S.badge(op === 'quot' ? 'z₂ = 0 : le quotient n\'est pas défini' : 'z₁ = 0 n\'a pas d\'inverse', 'critique');
      S.info(info); return { op, res: null };
    }
    info.push([O.lab + ' (forme algébrique)', alg(res)]);
    info.push(['Forme trigonométrique', trig(res)]);
    let ctrl, badge, cls = '';
    if(op === 'sum'){ ctrl = ['|z₁ + z₂| ≤ |z₁| + |z₂|', net(mod(res), 3) + ' ≤ ' + net(r1 + r2, 3)]; badge = 'Somme : règle du parallélogramme, comme pour des vecteurs'; if(r1 > 1e-9 && r2 > 1e-9 && Math.abs(mod(res) - r1 - r2) < 1e-9){ badge = 'Égalité |z₁ + z₂| = |z₁| + |z₂| : z₁ et z₂ ont même direction et même sens'; cls = 'pseudo'; } }
    if(op === 'prod'){ ctrl = ['|z₁| |z₂| ; arg z₁ + arg z₂', net(r1 * r2, 3) + ' ; ' + (r1 > 1e-9 && r2 > 1e-9 ? angle(t1 + t2) : 'aucun')]; badge = 'Produit : les modules se multiplient, les arguments s\'ajoutent (rotation et dilatation)'; }
    if(op === 'quot'){ ctrl = ['|z₁| / |z₂| ; arg z₁ − arg z₂', net(r1 / r2, 3) + ' ; ' + (r1 > 1e-9 ? angle(t1 - t2) : 'aucun')]; badge = 'Quotient : les modules se divisent, les arguments se retranchent'; }
    if(op === 'conj'){ ctrl = ['z₁ + z̄₁ = 2 Re z₁ ; z₁ z̄₁ = |z₁|²', net(2 * z1.re, 2) + ' ; ' + net(r1 * r1, 3)]; badge = 'Conjugué : symétrie d\'axe réel, même module, argument opposé'; }
    if(op === 'sq'){ ctrl = ['|z₁|² ; 2 arg z₁', net(r1 * r1, 3) + ' ; ' + angle(2 * t1)]; badge = 'Carré : module au carré, argument doublé (Moivre)'; }
    if(op === 'inv'){ ctrl = ['1 / z₁ = z̄₁ / |z₁|² : module 1/|z₁|', net(1 / r1, 3)]; badge = 'Inverse : module inversé, argument opposé ; 1/z = z̄/|z|²'; if(Math.abs(r1 - 1) < 1e-9){ badge = '|z₁| = 1 : l\'inverse est le conjugué'; cls = 'pseudo'; } }
    info.push(ctrl);
    S.badge(badge, cls); S.info(info);
    return { op, res };
  }

  /* ---------- cas 2 : racines n-ièmes ---------- */
  function racines(T, P, S){
    const { ctx, C } = T, n = P.n, Rm = P.R, th = P.th * PI / 12, cR = T.chap, Oz = Z(0, 0);
    const Zc = ex(Rm, th), r = Math.pow(Rm, 1 / n), zk = [];
    for(let k = 0; k < n; k++) zk.push(ex(r, (th + 2 * k * PI) / n));
    const e = Math.max(Rm, r, 1) * 1.22;
    const R = vue(T, { xmin: -e, xmax: e, ymin: -e, ymax: e }, 'zⁿ = Z : ' + n + ' racines sur le cercle de rayon ⁿ√R ; Z en ocre');
    R.clip();
    cercle(T, R, Oz, 1, C.muted, 1, [3, 4]);
    cercle(T, R, Oz, r, cR, 1.2, [6, 4]);
    // polygone régulier
    ctx.save(); ctx.beginPath(); zk.forEach((z, i) => { const [x, y] = R.P(z); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.globalAlpha = 0.1; ctx.fillStyle = cR; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = cR; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    seg(T, R, Oz, Zc, C.amber, 1.4, [5, 4]);
    seg(T, R, Oz, zk[0], cR, 1.4);
    if(Math.abs(th) > 1e-9){ arc(T, R, Oz, 34, 0, th, C.amber); arc(T, R, Oz, 22, 0, th / n, cR); }
    zk.forEach(z => point(T, R, z, cR, 4.5));
    ctx.restore();
    poignees = [];
    poignee(T, R, Zc, C.amber, z => { const m = mod(z); if(m > 1e-6){ regler('R', m); regler('th', arg(z) * 12 / PI); } return true; });
    etiqPt(T, R, Zc, 'Z', C.amber);
    zk.forEach((z, k) => { if(n <= 8 || k === 0) etiqPt(T, R, z, 'z' + M.ind(String(k)), cR); });
    let somme = Z(0, 0), prod = Z(1, 0);
    zk.forEach(z => { somme = add(somme, z); prod = mul(prod, z); });
    const unite = Math.abs(Rm - 1) < 1e-9 && P.th === 0;
    const pas = fracPi(2, n), deb = fracPi(P.th, 12 * n);
    S.info([
      ['Z (algébrique ; trigonométrique)', alg(Zc) + ' ; ' + (Math.abs(Rm - 1) < 1e-9 ? '' : net(Rm, 1) + ' ') + 'e^(' + expI(P.th, 12) + ')'],
      ['Module des racines R^(1/n)', net(r, 3)],
      ['Arguments (Θ + 2kπ)/n', (P.th === 0 ? '' : deb + ' + ') + 'k · ' + pas + ', k = 0, …, ' + (n - 1)],
      ['z₀ (algébrique)', alg(zk[0], 3)],
      ['Somme ; produit des racines', alg(somme, 3) + ' ; ' + alg(prod, 3) + ' = (' + MOINS + '1)^(n' + MOINS + '1) Z']
    ]);
    if(unite) S.badge('𝕌' + M.ind(String(n)) + ' : les ' + n + ' racines ' + n + '-ièmes de l\'unité, sommets d\'un polygone régulier inscrit dans le cercle unité', 'pseudo');
    else S.badge('zⁿ = Z : ' + n + ' solutions, sommets d\'un polygone régulier de centre O ; on passe de l\'une à la suivante par la rotation d\'angle ' + pas);
    return { n, r, somme: mod(somme) };
  }

  /* ---------- cas 3 : transformations ---------- */
  const CTRL_TR = { tr: ['bx', 'by'], ho: ['k'], ro: ['al'], az: ['rho', 'al'], rc: ['al', 'ox', 'oy'], cj: [] };
  function transformations(T, P, S){
    const { ctx, C } = T, cR = T.chap, Oz = Z(0, 0), tr = CTRL_TR[P.tr] ? P.tr : 'ro';
    ['bx', 'by', 'k', 'al', 'rho', 'ox', 'oy'].forEach(id => { const e = S.$(id + '-ctrl'); if(e) e.style.display = CTRL_TR[tr].includes(id) ? '' : 'none'; });
    const b = Z(P.bx, P.by), k = P.k, al = P.al * PI / 12, a = ex(P.rho, al), w = Z(P.ox, P.oy);
    const f = {
      tr: z => add(z, b), ho: z => Z(k * z.re, k * z.im), ro: z => mul(ex(1, al), z),
      az: z => mul(a, z), rc: z => add(w, mul(ex(1, al), sub(z, w))), cj: z => conj(z)
    }[tr];
    const F = LETTRE.map(p => add(fig, p)), G = F.map(f), Mp = f(fig);
    const NOMS = { tr: 'z ↦ z + b', ho: 'z ↦ kz', ro: 'z ↦ e^(iα) z', az: 'z ↦ az', rc: 'z ↦ ω + e^(iα)(z − ω)', cj: 'z ↦ z̄' };
    const R = vue(T, boite(F.concat(G, [Oz], tr === 'rc' ? [w] : []), 0.8, 4.5), 'Figure (encre) et son image (couleur) par ' + NOMS[tr]);
    R.clip();
    const forme = (pts, c, lw, fond) => {
      ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = R.P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      if(fond){ ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = c; ctx.fill(); ctx.restore(); }
      ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.setLineDash([]); ctx.stroke();
    };
    if(tr === 'tr'){ fleche(T, R, fig, Mp, C.amber, 2); fleche(T, R, Oz, b, C.amber, 1.4); }
    if(tr === 'ho'){ const u = mod(fig) > 1e-9 ? Z(fig.re / mod(fig), fig.im / mod(fig)) : Z(1, 0), L = 40; seg(T, R, Z(-L * u.re, -L * u.im), Z(L * u.re, L * u.im), C.muted, 1.2, [5, 4]); }
    if(tr === 'ro' || tr === 'az' || tr === 'rc'){
      const c0 = tr === 'rc' ? w : Oz, v1 = sub(fig, c0), v2 = sub(Mp, c0);
      seg(T, R, c0, fig, C.muted, 1.3, [5, 4]); seg(T, R, c0, Mp, C.muted, 1.3, [5, 4]);
      if(mod(v1) > 1e-9){ const t0 = arg(v1), rp = Math.min(64, Math.max(28, mod(v1) * R.u * 0.6)); arc(T, R, c0, rp, t0, t0 + norm(al), C.amber, 1.8); }
    }
    if(tr === 'cj'){ seg(T, R, fig, Mp, C.muted, 1.3, [5, 4]); seg(T, R, Z(-60, 0), Z(60, 0), C.amber, 2.2); }
    forme(F, C.ink, 2, false); forme(G, cR, 2.6, true);
    point(T, R, Mp, cR, 4.5);
    if(tr === 'rc'){ point(T, R, w, C.amber, 5); }
    ctx.restore();
    poignees = [];
    poignee(T, R, fig, C.ink, z => { fig = Z(Math.max(-4, Math.min(4, Math.round(z.re * 10) / 10)), Math.max(-4, Math.min(4, Math.round(z.im * 10) / 10))); return false; });
    etiqPt(T, R, fig, 'M', C.ink, add(fig, Z(0.4, 0.6)));
    etiqPt(T, R, Mp, 'M′', cR, f(add(fig, Z(0.4, 0.6))));
    if(tr === 'rc') etiqPt(T, R, w, 'Ω', C.amber, add(w, Z(0.3, 0.3)));
    if(tr === 'ho' || tr === 'ro' || tr === 'az') etiq(T, 'O', R.X(0) - 8, R.Y(0) + 12, C.ink, 'right', true);

    const fx = (z) => alg(z, 2), pts = 'M(' + fx(fig) + ') ↦ M′(' + fx(Mp) + ')';
    const sAl = fracPi(P.al, 12), eAl = 'e^(' + expI(P.al, 12) + ')', nul = P.al % 24 === 0;
    let ecr, nat, fixe, cons, badge, cls = '';
    if(tr === 'tr'){
      ecr = 'z ↦ z + ' + (b.im !== 0 && b.re !== 0 ? '(' + alg(b) + ')' : alg(b)); nat = 'translation de vecteur d\'affixe b = ' + alg(b);
      fixe = mod(b) < 1e-9 ? 'tous (b = 0 : identité)' : 'aucun'; cons = 'longueurs et angles orientés';
      badge = 'Translation : chaque point avance du même vecteur, d\'affixe b';
    }
    if(tr === 'ho'){
      ecr = 'z ↦ ' + net(k, 2) + ' z'; fixe = Math.abs(k - 1) < 1e-9 ? 'tous (k = 1 : identité)' : 'O seul';
      nat = Math.abs(k) < 1e-9 ? 'application constante : tout point va en O' : Math.abs(k + 1) < 1e-9 ? 'symétrie de centre O (rotation d\'angle π)' : 'homothétie de centre O, de rapport ' + net(k, 2);
      cons = 'angles orientés ; longueurs multipliées par |k| = ' + net(Math.abs(k), 2);
      badge = k < 0 ? 'Rapport négatif : M′ est de l\'autre côté de O, sur la droite (OM)' : 'Homothétie : M′ est sur la demi-droite [OM), avec OM′ = k OM';
      if(Math.abs(k) < 1e-9){ badge = 'k = 0 : tous les points vont en O, ce n\'est pas une homothétie'; cls = 'critique'; fixe = 'O seul'; cons = 'rien (longueurs annulées)'; }
    }
    if(tr === 'ro'){
      ecr = 'z ↦ ' + eAl + ' z'; nat = nul ? 'identité (α ≡ 0)' : 'rotation de centre O, d\'angle ' + sAl;
      fixe = nul ? 'tous' : 'O seul'; cons = 'longueurs et angles orientés';
      badge = 'Multiplier par e^(iα), c\'est tourner de α autour de O';
    }
    if(tr === 'az'){
      ecr = 'z ↦ (' + alg(a) + ') z, a = ' + (Math.abs(P.rho - 1) < 1e-9 ? '' : net(P.rho, 2) + ' ') + eAl;
      nat = 'rotation de centre O d\'angle ' + sAl + ', et homothétie de centre O de rapport ' + net(P.rho, 2);
      fixe = Math.abs(P.rho - 1) < 1e-9 && nul ? 'tous (a = 1)' : 'O seul'; cons = 'angles orientés ; longueurs multipliées par |a| = ' + net(P.rho, 2);
      badge = 'z ↦ az : rotation d\'angle arg a et homothétie de rapport |a|, de centre O, dans un ordre indifférent';
    }
    if(tr === 'rc'){
      ecr = 'z ↦ ω + ' + eAl + ' (z ' + MOINS + ' ω), ω = ' + alg(w); nat = nul ? 'identité (α ≡ 0)' : 'rotation de centre Ω, d\'angle ' + sAl;
      fixe = nul ? 'tous' : 'Ω seul'; cons = 'longueurs et angles orientés';
      badge = 'Rotation de centre Ω : on se ramène à O (z − ω), on tourne, on revient (+ ω)';
    }
    if(tr === 'cj'){
      ecr = 'z ↦ z̄'; nat = 'symétrie d\'axe réel (réflexion)'; fixe = 'les réels (l\'axe réel)';
      cons = 'longueurs ; les angles orientés changent de signe (la lettre est retournée)';
      badge = 'Conjugaison : symétrie par rapport à l\'axe réel ; elle renverse l\'orientation';
    }
    S.info([['Écriture complexe', ecr], ['Nature', nat], ['Image du point M', pts], ['Points fixes', fixe], ['Conserve', cons]]);
    S.badge(badge, cls);
    return { tr, image: Mp };
  }

  /* ---------- cas 4 : quotient (c − a)/(b − a) ---------- */
  function quotient(T, P, S){
    const { ctx, C } = T, cR = T.chap, [A, B, Cc] = abc;
    const R = vue(T, boite(abc, 1, 5), 'Z = (c − a)/(b − a) : module AC/AB, argument (AB, AC)');
    R.clip();
    ctx.save(); ctx.beginPath(); abc.forEach((p, i) => { const [x, y] = R.P(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.globalAlpha = 0.1; ctx.fillStyle = cR; ctx.fill(); ctx.restore();
    seg(T, R, B, Cc, C.muted, 1.4, [5, 4]);
    fleche(T, R, A, Cc, C.green, 2.6); fleche(T, R, A, B, C.accent2, 2.6);
    const u = sub(B, A), v = sub(Cc, A), Zq = mod(u) > 1e-12 ? div(v, u) : null;
    if(Zq && mod(v) > 1e-12){ const t0 = arg(u); arc(T, R, A, 30, t0, t0 + arg(Zq), cR, 2); }
    ctx.restore();
    if(Zq && mod(v) > 1e-12 && Math.abs(arg(Zq)) > 0.05){
      const tm = arg(u) + arg(Zq) / 2, [xa, ya] = R.P(A), e = exact(arg(Zq));
      etiq(T, e ? fracPi(e[0], e[1]) : net(arg(Zq) * 180 / PI, 0) + '°', xa + 50 * Math.cos(tm), ya - 50 * Math.sin(tm), cR, 'center', true);
    }
    poignees = [];
    const bouge = i => z => {
      const p = Z(Math.max(-5, Math.min(5, Math.round(z.re * 10) / 10)), Math.max(-5, Math.min(5, Math.round(z.im * 10) / 10)));
      if(abc.some((q, j) => j !== i && Math.hypot(q.re - p.re, q.im - p.im) < 1e-9)) return false;
      abc[i] = p; if(cfg && cfg.value !== 'libre') cfg.value = 'libre'; return false;
    };
    abc.forEach((p, i) => poignee(T, R, p, [C.ink, C.accent2, C.green][i], bouge(i)));
    const G = Z((A.re + B.re + Cc.re) / 3, (A.im + B.im + Cc.im) / 3);
    ['A', 'B', 'C'].forEach((s, i) => etiqPt(T, R, abc[i], s, [C.ink, C.accent2, C.green][i], G));
    const AB = mod(u), AC = mod(v);
    const info = [['a ; b ; c', alg(A) + ' ; ' + alg(B) + ' ; ' + alg(Cc)]];
    if(!Zq || AC < 1e-12){ info.push(['Z', 'non défini (A confondu avec B ou C)']); S.info(info); S.badge('Il faut A ≠ B et A ≠ C', 'critique'); return {}; }
    const r = mod(Zq), t = arg(Zq), tol = 1e-7 * Math.max(1, r);
    info.push(['Z = (c − a)/(b − a)', alg(Zq, 3)]);
    info.push(['|Z| et AC/AB', net(r, 4) + ' et ' + net(AC, 3) + ' / ' + net(AB, 3)]);
    info.push(['arg Z ≡ (AB, AC) [2π]', angle(t) + (exact(t) ? '' : ' (≈ ' + net(t * 180 / PI, 1) + '°)')]);
    let badge = 'Z = (c − a)/(b − a) : module AC/AB, argument (AB, AC)', cls = '', concl = 'triangle quelconque';
    const reel = Math.abs(Zq.im) < tol, imag = Math.abs(Zq.re) < tol, un = Math.abs(r - 1) < 1e-7;
    if(reel){ badge = 'Z réel : A, B, C sont alignés'; cls = 'pseudo'; concl = 'points alignés' + (Zq.re > 0 ? ', B et C du même côté de A' : ', A entre B et C'); }
    else if(imag && un){ badge = 'Z = ' + (Zq.im > 0 ? 'i' : MOINS + 'i') + ' : triangle rectangle isocèle en A'; cls = 'pseudo'; concl = 'rectangle isocèle en A'; }
    else if(imag){ badge = 'Z imaginaire pur : (AB) ⊥ (AC), angle droit en A'; cls = 'pseudo'; concl = 'rectangle en A'; }
    else if(un && Math.abs(Math.abs(t) - PI / 3) < 1e-7){ badge = 'Z = e^(' + (t > 0 ? '' : MOINS) + 'iπ/3) : triangle équilatéral ' + (t > 0 ? 'direct' : 'indirect'); cls = 'pseudo'; concl = 'équilatéral'; }
    else if(un){ concl = 'isocèle en A (AB = AC)'; }
    info.push(['Conclusion', concl]);
    S.info(info); S.badge(badge, cls);
    return { Z: Zq, reel, imag };
  }

  /* ---------- cas 5 : sommes Σ e^(ikt) ---------- */
  function sommes(T, P, S){
    const { ctx, C } = T, cR = T.chap, n = P.ns, kt = P.kt, t = kt * PI / 60, Oz = Z(0, 0);
    const pts = [Oz]; let s = Z(0, 0);
    for(let k = 0; k <= n; k++){ s = add(s, ex(1, k * t)); pts.push(s); }
    const centre = div(Z(1, 0), sub(Z(1, 0), ex(1, t))), rayon = mod(centre);
    const R = vue(T, boite(pts, 0.7, 3), 'S = 1 + e^(it) + … + e^(int) : ' + (n + 1) + ' vecteurs unitaires tournés de t');
    R.clip();
    cercle(T, R, centre, rayon, C.muted, 1.2, [5, 4]);
    point(T, R, centre, C.muted, 3);
    for(let k = 0; k <= n; k++) fleche(T, R, pts[k], pts[k + 1], C.accent2, 2);
    pts.forEach(p => point(T, R, p, C.accent2, 3));
    fleche(T, R, Oz, s, cR, 3);
    if(n >= 1) arc(T, R, pts[1], 30, 0, norm(t), C.amber, 1.6);
    ctx.restore();
    poignees = [];
    if(mod(s) > 1e-9) etiqPt(T, R, s, 'S', cR, pts[Math.max(0, Math.floor(pts.length / 2))]);
    if(n >= 1){ const [x, y] = R.P(pts[1]); etiq(T, 't', x + 42 * Math.cos(norm(t) / 2), y - 42 * Math.sin(norm(t) / 2), C.amber, 'center', true); }
    etiq(T, 'O', R.X(0) - 8, R.Y(0) + 12, C.ink, 'right', true);
    const fac = Math.sin((n + 1) * t / 2) / Math.sin(t / 2), nul = ((n + 1) * kt) % 120 === 0;
    const tTxt = fracPi(kt, 60) + ' (' + net(kt * 3, 0) + '°)';
    const argTxt = mod(s) < 1e-9 ? 'S = 0 : pas d\'argument' : angle(arg(s)) + ' ; nt/2 ≡ ' + angle(n * t / 2) + (fac < 0 ? ' (facteur négatif : + π)' : '');
    S.info([
      ['S = Σ e^(ikt), k = 0…n (t = ' + tTxt + ')', alg(s, 3)],
      ['|S| et |sin((n + 1)t/2) / sin(t/2)|', net(mod(s), 4) + ' et ' + net(Math.abs(fac), 4)],
      ['arg S ; nt/2 (modulo π)', argTxt],
      ['Σ cos(kt) = Re S', net(s.re, 4)],
      ['Σ sin(kt) = Im S', net(s.im, 4)]
    ]);
    if(nul) S.badge('(n + 1)t multiple de 2π : S = 0, la ligne brisée se referme en polygone régulier', 'pseudo');
    else S.badge('Sommets sur le cercle de centre 1/(1 − e^(it)) passant par O ; S = [sin((n + 1)t/2) / sin(t/2)] e^(int/2)');
    return { S: s, fac };
  }

  /* ---------- le simulateur ---------- */
  const dessiner = M.simulateur('cpx', {
    mode: 'operations',
    modes: {
      operations: ['op', 'a1', 'b1', 'a2', 'b2'],
      racines: ['n', 'R', 'th'],
      transformations: ['tr', 'bx', 'by', 'k', 'al', 'rho', 'ox', 'oy'],
      quotient: ['cfg'],
      sommes: ['ns', 'kt']
    },
    fmt: {
      a1: v => net(v, 1), b1: v => net(v, 1), a2: v => net(v, 1), b2: v => net(v, 1),
      n: v => net(v, 0), R: v => net(v, 1), th: v => fracPi(v, 12),
      bx: v => net(v, 1), by: v => net(v, 1), k: v => net(v, 2), al: v => fracPi(v, 12), rho: v => net(v, 2), ox: v => net(v, 1), oy: v => net(v, 1),
      ns: v => net(v, 0), kt: v => fracPi(v, 60) + ' (' + net(v * 3, 0) + '°)'
    },
    dessiner(T, mode, P, S){
      if(mode === 'racines') return racines(T, P, S);
      if(mode === 'transformations') return transformations(T, P, S);
      if(mode === 'quotient') return quotient(T, P, S);
      if(mode === 'sommes') return sommes(T, P, S);
      return operations(T, P, S);
    }
  });
  if(!dessiner) return;
  window.drawCplx = dessiner;

  /* ---------- glisser les points (souris, doigt) ---------- */
  const canvas = document.getElementById('cpx-canvas');
  let prise = null;
  const pos = ev => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  const proche = (x, y) => { let best = null, d = 24; poignees.forEach(p => { const e = Math.hypot(p.x - x, p.y - y); if(e < d){ d = e; best = p; } }); return best; };
  canvas.addEventListener('pointerdown', ev => {
    if(!Rc) return;
    const [x, y] = pos(ev), p = proche(x, y);
    if(!p) return;
    prise = p; gel = { u: Rc.u, cx: Rc.cx, cy: Rc.cy };
    try { canvas.setPointerCapture(ev.pointerId); } catch(e){}
    canvas.style.cursor = 'grabbing'; ev.preventDefault();
  });
  canvas.addEventListener('pointermove', ev => {
    const [x, y] = pos(ev);
    if(!prise){ canvas.style.cursor = proche(x, y) ? 'grab' : 'default'; return; }
    ev.preventDefault();
    // la fonction bouge de la poignée saisie reste valable après un redessin (elle agit sur l'état du cas)
    if(!prise.bouge(Rc.inv(x, y))) dessiner();
  });
  const lacher = () => { if(!prise) return; prise = null; gel = null; canvas.style.cursor = ''; dessiner(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => canvas.addEventListener(t, lacher));
  // « Valeurs par défaut » : remet aussi les points déplacés à la main
  document.addEventListener('click', ev => {
    if(!ev.target.closest || !ev.target.closest('#cpx-simu .sim-reset')) return;
    abc = PRESETS.libre.slice(); fig = FIG0; dessiner();
  });
})();
