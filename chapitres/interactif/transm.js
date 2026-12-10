/* ===== Transmission de puissance (transm, préfixe tr) =====
   Simulateur « Transmetteurs de puissance » (drawTrain), quatre cas :
   - train simple : deux étages d'engrenages extérieurs (roue folle possible), rapport, sens, couples ;
   - épicycloïdal : six montages (élément fixe, entrée, sortie), formule de Willis, vue depuis le
     porte-satellites, satellites placés selon la condition de montage (réguliers si (Zp + Zc)/n entier) ;
   - poulies-courroie : courroie ouverte ou croisée, angle d'enroulement, tensions des brins
     (F1 + F2 = 2 T0), condition d'adhérence F1/F2 ≤ exp(f θ), patinage ;
   - vis-écrou : angle d'hélice, rendements direct et inverse, réversibilité, couple sur la vis.
   Dentures animées en prise exacte : pour deux roues en contact extérieur, Z_A θ_A + Z_B θ_B est
   constant (contact intérieur : Z_A θ_A − Z_B θ_B), la constante plaçant une dent de l'une en face
   d'un creux de l'autre sur la ligne des centres.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, PI = Math.PI;
  const $ = id => document.getElementById('tr-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const moins = s => String(s).replace(/-/g, '−');
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const r = a % b; a = b; b = r; } return a || 1; };
  // fraction réduite n/d avec signe : « +1/9 », « −3 », « 1/4 »
  function frac(n, d, signe){
    const g = pgcd(n, d), s = (n < 0) !== (d < 0) ? '−' : (signe ? '+' : '');
    n = Math.abs(n) / g; d = Math.abs(d) / g;
    return s + (d === 1 ? n : n + '/' + d);
  }
  const fond = (c, a) => typeof __hexAlpha === 'function' ? __hexAlpha(c, a) : c;

  let mode = 'simple', t = 0;
  const P = {};
  // état des angles (animation) : train simple, épicycloïdal, courroie, vis
  const A = { s: 0, ps: 0, p: 0, c1: 0, c2: 0, b: 0, v: 0 };
  const CTRL = {
    simple: ['Z1', 'Z2', 'Z3', 'Z4', 'folle', 'Ne', 'Ce', 'eta', 'anim'],
    epi: ['zp', 'zs', 'ns', 'montage', 'vue', 'Ne', 'Ce', 'eta', 'anim'],
    courroie: ['D1', 'D2', 'ent', 'croisee', 'N1', 'C1', 'fc', 'T0', 'anim'],
    vis: ['pas', 'nf', 'dm', 'fv', 'F', 'Nv', 'sens', 'anim']
  };
  const TOUS = ['Z1', 'Z2', 'Z3', 'Z4', 'folle', 'zp', 'zs', 'ns', 'montage', 'vue', 'Ne', 'Ce', 'eta', 'D1', 'D2', 'ent', 'croisee', 'N1', 'C1', 'fc', 'T0', 'pas', 'nf', 'dm', 'fv', 'F', 'Nv', 'sens', 'anim'];

  function lire(){
    // entraxe : au moins la somme des rayons + 20 mm (poulies non jointives)
    const d1 = $('D1'), d2 = $('D2'), en = $('ent');
    if(d1 && d2 && en){ const amin = Math.ceil(((+d1.value + +d2.value) / 2 + 20) / 10) * 10; en.min = amin; if(+en.value < amin) en.value = amin; }
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
    const val = (k, s) => { const e = $(k + '-val'); if(e) e.textContent = s; };
    ['Z1', 'Z2', 'Z3', 'Z4', 'zp', 'zs'].forEach(k => val(k, P[k] + ' dents'));
    val('folle', P.folle ? 'oui' : 'non'); val('ns', String(P.ns)); val('vue', P.vue ? 'oui' : 'non (vue du bâti)');
    val('Ne', nb(P.Ne, 0) + ' tr/min'); val('Ce', nb(P.Ce, 1) + ' N·m'); val('eta', nb(P.eta, 2));
    val('D1', nb(P.D1, 0) + ' mm'); val('D2', nb(P.D2, 0) + ' mm'); val('ent', nb(P.ent, 0) + ' mm'); val('croisee', P.croisee ? 'oui' : 'non (ouverte)');
    val('N1', nb(P.N1, 0) + ' tr/min'); val('C1', nb(P.C1, 0) + ' N·m'); val('fc', nb(P.fc, 2)); val('T0', nb(P.T0, 0) + ' N');
    val('pas', nb(P.pas, 1) + ' mm'); val('nf', String(P.nf)); val('dm', nb(P.dm, 1) + ' mm'); val('fv', nb(P.fv, 3));
    val('F', nb(P.F, 0) + ' N'); val('Nv', nb(P.Nv, 0) + ' tr/min'); val('anim', P.anim ? 'oui' : 'non');
    const lab = $('eta-lab'); if(lab) lab.textContent = mode === 'epi' ? 'Rendement du train' : 'Rendement par étage';
  }
  function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(s, cls){ const b = $('badge'); b.textContent = s; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

  /* ---------- outils de dessin ---------- */
  const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  // grandeur en italique avec indice d'un caractère (« F_1 »), puis texte droit (« = 448 N ») ; renvoie la largeur
  function grand(ctx, spec, suite, x, y, c, taille){
    taille = taille || 14; ctx.fillStyle = c; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let w;
    if(typeof __grandeur === 'function') w = __grandeur(ctx, spec, x, y, taille + 1);
    else { ctx.font = 'italic ' + taille + 'px ' + POL; ctx.fillText(spec.replace(/_/g, ''), x, y); w = ctx.measureText(spec.replace(/_/g, '')).width; }
    if(suite){ ctx.font = taille + 'px ' + POL; ctx.fillStyle = c; ctx.fillText(suite, x + w, y); w += ctx.measureText(suite).width; }
    return w;
  }
  function largeurGrand(ctx, spec, suite, taille){
    taille = taille || 14;
    ctx.font = 'italic 500 ' + (taille + 1) + 'px "Source Serif 4", Georgia, serif';
    let w = ctx.measureText(spec.replace(/_./g, '')).width + 0.72 * ctx.measureText((spec.match(/_(.)/g) || []).join('').replace(/_/g, '')).width;
    if(suite){ ctx.font = taille + 'px ' + POL; w += ctx.measureText(suite).width; }
    return w;
  }
  const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  // contour d'une roue dentée : centre écran (cx, cy), rayon primitif R et module m en px, Z dents,
  // angle th (sens trigonométrique, une dent centrée sur th) ; denture intérieure : dents vers le centre
  function contour(ctx, cx, cy, R, m, Z, th, interieur){
    const p = TAU / Z, ra = interieur ? R - m : R + m, rf = interieur ? R + 1.25 * m : R - 1.25 * m;
    const prof = [[-0.5, rf], [-0.29, rf], [-0.2, R], [-0.11, ra], [0.11, ra], [0.2, R], [0.29, rf]];
    for(let k = 0; k < Z; k++){
      const a0 = th + k * p;
      prof.forEach(([u, r], j) => { const a = a0 + u * p, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a); (k === 0 && j === 0) ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    }
    ctx.closePath();
  }
  // roue extérieure pleine, moyeu et repère de rotation
  function roue(ctx, C, cx, cy, R, m, Z, th, coul, opac){
    ctx.save(); ctx.globalAlpha = opac || 1;
    ctx.beginPath(); contour(ctx, cx, cy, R, m, Z, th, false);
    ctx.fillStyle = fond(coul, 0.2); ctx.fill(); ctx.strokeStyle = coul; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.strokeStyle = fond(coul, 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    const rr = Math.max(3, R * 0.62);
    ctx.strokeStyle = coul; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + rr * Math.cos(th), cy - rr * Math.sin(th)); ctx.stroke();
    ctx.fillStyle = C.paper; ctx.strokeStyle = coul; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, Math.min(7, R * 0.14)), 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // flèche courbe de sens de rotation (sens > 0 : trigonométrique), centrée en haut
  function sensRot(ctx, cx, cy, r, sens, coul, a0){
    if(!sens) return;
    a0 = a0 === undefined ? PI / 2 : a0;
    const a1 = a0 - 0.75, a2 = a0 + 0.75, n = 16, pts = [];
    for(let i = 0; i <= n; i++){ const a = a1 + (a2 - a1) * i / n; pts.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); }
    if(sens < 0) pts.reverse();
    ctx.lineCap = 'round'; ligne(ctx, pts.slice(0, n - 1), coul, 2); ctx.lineCap = 'butt';
    const q = pts[n - 3], e = pts[n];
    I.fleche(ctx, q[0], q[1], e[0], e[1], coul, 2, 9);
  }
  function pastille(ctx, C, x, y, s, coul){
    ctx.fillStyle = C.paper; ctx.strokeStyle = coul; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); ctx.stroke();
    txt(ctx, s, x, y + 0.5, coul, 'center', 13, true);
  }
  // ligne de légende : pavé de couleur puis texte
  function legende(ctx, C, x, y, coul, s, taille){
    ctx.fillStyle = fond(coul, 0.35); ctx.strokeStyle = coul; ctx.lineWidth = 1.4; ctx.fillRect(x, y - 6, 12, 12); ctx.strokeRect(x + 0.5, y - 5.5, 11, 11);
    return txt(ctx, s, x + 18, y, C.ink, 'left', taille || 13);
  }

  /* ================= Train simple ================= */
  function trainSimple(T, compact){
    const { ctx, W, H, C } = T;
    const m1 = 2, m2 = 3, Zf = 20, folle = P.folle;
    const roues = [];   // {nom, Z, m, x, y, coul, arbre}
    const a12 = m1 * (P.Z1 + P.Z2) / 2, d2 = -38 * PI / 180;
    roues.push({ nom: '1', Z: P.Z1, m: m1, x: 0, y: 0, coul: C.accent, arbre: 0 });
    roues.push({ nom: '2', Z: P.Z2, m: m1, x: a12, y: 0, coul: C.amber, arbre: 1, fond: true });
    roues.push({ nom: '3', Z: P.Z3, m: m2, x: a12, y: 0, coul: C.amber, arbre: 1 });
    if(folle){
      const a3f = m2 * (P.Z3 + Zf) / 2, df = -8 * PI / 180, xf = a12 + a3f * Math.cos(df), yf = a3f * Math.sin(df);
      const af4 = m2 * (Zf + P.Z4) / 2, d4 = -72 * PI / 180;
      roues.push({ nom: 'f', Z: Zf, m: m2, x: xf, y: yf, coul: C.muted, arbre: 2 });
      roues.push({ nom: '4', Z: P.Z4, m: m2, x: xf + af4 * Math.cos(d4), y: yf + af4 * Math.sin(d4), coul: C.accent2, arbre: 3 });
    } else {
      const a34 = m2 * (P.Z3 + P.Z4) / 2;
      roues.push({ nom: '4', Z: P.Z4, m: m2, x: a12 + a34 * Math.cos(d2), y: a34 * Math.sin(d2), coul: C.accent2, arbre: 2 });
    }
    // vitesses (normalisées par l'entrée) : contact extérieur → ω_B = −(Z_A/Z_B) ω_A
    roues[0].w = 1;
    for(let k = 1; k < roues.length; k++){ const r = roues[k], q = roues[k - 1]; r.w = r.arbre === q.arbre ? q.w : -q.Z / r.Z * q.w; }
    const sortie = roues[roues.length - 1], i = sortie.w;
    // angles en prise : roue 1 à l'angle A.s, puis propagation (Z_A θ_A + Z_B θ_B constant)
    roues[0].th = A.s;
    for(let k = 1; k < roues.length; k++){
      const r = roues[k], q = roues[k - 1];
      if(r.arbre === q.arbre){ r.th = q.th; continue; }
      const be = Math.atan2(r.y - q.y, r.x - q.x);
      r.th = ((q.Z + r.Z) * be + (r.Z - 1) * PI - q.Z * q.th) / r.Z;
    }
    // cadrage
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    roues.forEach(r => { const ra = r.m * r.Z / 2 + r.m; x0 = Math.min(x0, r.x - ra); x1 = Math.max(x1, r.x + ra); y0 = Math.min(y0, r.y - ra); y1 = Math.max(y1, r.y + ra); });
    const zone = compact ? { x: 10, y: 10, l: W - 20, h: H - 118 } : { x: 18, y: 18, l: W * 0.6 - 30, h: H - 36 };
    const s = Math.min(zone.l / (x1 - x0), zone.h / (y1 - y0));
    const ox = zone.x + (zone.l - (x1 - x0) * s) / 2 - x0 * s, oy = zone.y + (zone.h - (y1 - y0) * s) / 2 + y1 * s;
    const E = r => [ox + r.x * s, oy - r.y * s];
    // dessin : roue 2 en arrière-plan, puis les autres
    const ordre = roues.filter(r => r.fond).concat(roues.filter(r => !r.fond));
    ordre.forEach(r => { const [cx, cy] = E(r); roue(ctx, C, cx, cy, r.m * r.Z / 2 * s, r.m * s, r.Z, r.th, r.coul, r.fond ? 0.55 : 1); });
    // numéros et sens de rotation
    roues.forEach(r => {
      const [cx, cy] = E(r), R = r.m * r.Z / 2 * s;
      if(r.nom === '2'){ const a = PI * 0.62; pastille(ctx, C, cx + (R - 1.6 * r.m * s - 4) * Math.cos(a), cy - (R - 1.6 * r.m * s - 4) * Math.sin(a), '2', r.coul); return; }
      if(r.nom === '3'){ pastille(ctx, C, cx - R * 0.45, cy + R * 0.45, '3', r.coul); return; }
      pastille(ctx, C, cx - R * 0.5, cy + R * 0.5, r.nom === 'f' ? 'f' : r.nom, r.coul);
      sensRot(ctx, cx, cy, Math.max(12, R * 0.42), Math.sign(r.w), r.coul);
    });
    { const r = roues[1], [cx, cy] = E(r), R = roues[2].m * roues[2].Z / 2 * s; sensRot(ctx, cx, cy, Math.max(12, R * 0.42), Math.sign(r.w), r.coul); }
    // texte : vitesses et couples par arbre
    const eta = Math.pow(P.eta, 2), Ne = P.Ne, Ce = P.Ce, Pe = Ce * Ne * TAU / 60;
    const Ni = Ne * roues[1].w, Ns = Ne * i, Ci = P.eta * Ce / Math.abs(roues[1].w), Cs = eta * Ce / Math.abs(i);
    const L = [
      [C.accent, 'Entrée (roue 1) : ' + nb(Ne, 0) + ' tr/min · ' + nb(Ce, 1) + ' N·m'],
      [C.amber, 'Arbre 2-3 : ' + nb(Ni, 0) + ' tr/min · ' + nb(Ci, 1) + ' N·m'],
      [C.accent2, 'Sortie (roue 4) : ' + nb(Ns, Math.abs(Ns) < 100 ? 1 : 0) + ' tr/min · ' + nb(Cs, 1) + ' N·m']
    ];
    const iTxt = '(−' + P.Z1 + '/' + P.Z2 + ') × ' + (folle ? '(−' + P.Z3 + '/' + Zf + ') × (−' + Zf + '/' + P.Z4 + ')' : '(−' + P.Z3 + '/' + P.Z4 + ')');
    const fr = frac(i > 0 ? P.Z1 * P.Z3 : -P.Z1 * P.Z3, P.Z2 * P.Z4, true);
    if(compact){
      const y = H - 98;
      L.forEach((l, k) => legende(ctx, C, 12, y + k * 21, l[0], l[1]));
      txt(ctx, 'i = ' + iTxt + ' = ' + fr, 12, y + 3 * 21 + 2, C.ink, 'left', 13, true);
    } else {
      let y = 40; const x = W * 0.62;
      txt(ctx, 'Vitesses et couples par arbre', x, y, C.muted, 'left', 13, true); y += 28;
      L.forEach(l => { legende(ctx, C, x, y, l[0], l[1]); y += 26; });
      y += 14; txt(ctx, 'Rapport global', x, y, C.muted, 'left', 13, true); y += 24;
      txt(ctx, 'i = ' + iTxt, x, y, C.ink, 'left', 14); y += 24;
      txt(ctx, '   = ' + fr + ' ≈ ' + nb(i, 3), x, y, C.ink, 'left', 14, true); y += 34;
      txt(ctx, folle ? 'La roue folle inverse le sens' : 'Deux contacts extérieurs :', x, y, C.muted, 'left', 13); y += 20;
      txt(ctx, folle ? 'sans changer la valeur du rapport.' : 'la sortie tourne dans le sens de l\'entrée.', x, y, C.muted, 'left', 13); y += 34;
      txt(ctx, 'Rendement global η = ' + nb(P.eta, 2) + '² ≈ ' + nb(eta, 3), x, y, C.ink, 'left', 13);
    }
    badge('Train à ' + (folle ? 'deux étages et une roue folle' : 'deux étages') + ' : i = ' + fr + (i > 0 ? ', même sens que l\'entrée' : ', sens inversé') + (Math.abs(i) < 1 ? ' (réducteur)' : ' (multiplicateur)'));
    info([['Rapport global i = ω sortie / ω entrée', fr + ' ≈ ' + moins(nb(i, 3))], ['Sens de la sortie', i > 0 ? 'même sens que l\'entrée' : 'sens inverse de l\'entrée'], ['Fréquence de rotation de sortie', nb(Ns, 1) + ' tr/min'], ['Couple de sortie (η = ' + nb(eta, 3) + ')', nb(Cs, 2) + ' N·m'], ['Puissance d\'entrée / pertes', nb(Pe, 0) + ' W / ' + nb(Pe * (1 - eta), 1) + ' W']]);
    // vitesses d'animation (rad/s visuels) : la roue la plus rapide à 1,4 rad/s au plus
    trainSimple.k = 1.4 / Math.max(...roues.map(r => Math.abs(r.w)));
    dessiner.etat = { mode, i, Ns, Cs };
  }

  /* ================= Train épicycloïdal ================= */
  const NOMS = { p: 'planétaire', c: 'couronne', ps: 'porte-satellites' };
  function epi(T, compact){
    const { ctx, W, H, C } = T;
    const Zp = P.zp, Zs = P.zs, Zc = Zp + 2 * Zs, n = P.ns, lam = -Zc / Zp;
    const [fixe, ent, sor] = P.montage.split(':');
    // Willis linéaire : ω_p − λ ω_c + (λ − 1) ω_ps = 0 ; coefficients
    const a = { p: 1, c: -lam, ps: lam - 1 }, w = { p: 0, c: 0, ps: 0 };
    w[ent] = 1; w[sor] = -a[ent] / a[sor];
    const i = w[sor];
    // fraction exacte : coefficients entiers (×Zp) : a_p = Zp, a_c = Zc, a_ps = −(Zp + Zc)
    const ai = { p: Zp, c: Zc, ps: -(Zp + Zc) }, fr = frac(-ai[ent], ai[sor], false);
    // angles : porte-satellites A.ps, planétaire A.p ; couronne et satellites en prise
    const Np = Zp + Zc, gam = []; for(let k = 0; k < n; k++) gam.push(TAU * Math.round(k * Np / n) / Np);
    const regulier = Np % n === 0;
    const Phi = P.vue ? 0 : A.ps, pr = A.p - A.ps;
    const thP = pr + Phi, thC = ((Zs - 2) * PI - Zp * pr) / Zc + Phi;
    const thS = gam.map(g => ((Zp + Zs) * g + (Zs - 1) * PI - Zp * pr) / Zs + Phi);
    // cadrage : disque de rayon Rc + 3 modules
    const zone = compact ? { x: 10, y: 8, l: W - 20, h: H - 112 } : { x: 18, y: 18, l: Math.min(H - 36, W * 0.56), h: H - 36 };
    const side = Math.min(zone.l, zone.h), cx = zone.x + zone.l / 2, cy = zone.y + zone.h / 2;
    const s = side / 2 / (Zc / 2 + 3.6), m = s, Rp = Zp / 2 * s, Rs = Zs / 2 * s, Rc = Zc / 2 * s, e = Rp + Rs;
    const coul = { p: C.accent, c: C.accent2, ps: T.chap, sat: C.amber };
    // couronne : anneau extérieur, denture intérieure
    ctx.beginPath(); ctx.arc(cx, cy, Rc + 2.6 * m, 0, TAU); contour(ctx, cx, cy, Rc, m, Zc, thC, true);
    ctx.fillStyle = fond(coul.c, fixe === 'c' ? 0.12 : 0.2); ctx.fill('evenodd'); ctx.strokeStyle = coul.c; ctx.lineWidth = 1.4; ctx.stroke();
    // repère de la couronne : pastille sur la jante (montre sa rotation)
    { const r0 = Rc + 1.55 * m, aa = thC + PI / 2; ctx.fillStyle = coul.c; ctx.beginPath(); ctx.arc(cx + r0 * Math.cos(aa), cy - r0 * Math.sin(aa), Math.max(3, Math.min(5.5, 0.8 * m)), 0, TAU); ctx.fill(); }
    if(fixe === 'c'){ // hachures du bâti sur la jante
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; const r0 = Rc + 2.6 * m;
      for(let k = 0; k < 36; k++){ const aa = k * TAU / 36, x = cx + r0 * Math.cos(aa), y = cy - r0 * Math.sin(aa); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7 * Math.cos(aa + 0.5), y - 7 * Math.sin(aa + 0.5)); ctx.stroke(); }
    }
    // porte-satellites : bras
    gam.forEach(g => { const x = cx + e * Math.cos(g + Phi), y = cy - e * Math.sin(g + Phi); ctx.strokeStyle = fond(coul.ps, 0.75); ctx.lineWidth = Math.max(4, m * 1.4); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); ctx.lineCap = 'butt'; });
    // planétaire et satellites
    roue(ctx, C, cx, cy, Rp, m, Zp, thP, coul.p);
    gam.forEach((g, k) => { const x = cx + e * Math.cos(g + Phi), y = cy - e * Math.sin(g + Phi); roue(ctx, C, x, y, Rs, m, Zs, thS[k], coul.sat); ctx.fillStyle = coul.ps; ctx.beginPath(); ctx.arc(x, y, Math.max(3, Math.min(6, Rs * 0.12)), 0, TAU); ctx.fill(); });
    // sens de rotation (dans la vue choisie)
    const vrel = x => P.vue ? w[x] - w.ps : w[x];
    sensRot(ctx, cx, cy, Math.max(12, Rp * 0.45), Math.abs(vrel('p')) > 1e-9 ? Math.sign(vrel('p')) : 0, coul.p);
    sensRot(ctx, cx, cy, Rc + 2.6 * m + 8, Math.abs(vrel('c')) > 1e-9 ? Math.sign(vrel('c')) : 0, coul.c, PI * 0.25);
    // légende : rôle, dents, fréquences de rotation (tr/min)
    const N = x => P.Ne * w[x];
    const role = x => x === fixe ? 'fixe' : x === ent ? 'entrée' : 'sortie';
    const vit = x => x === fixe ? '' : ' · ' + nb(N(x), Math.abs(N(x)) < 100 ? 1 : 0) + ' tr/min';
    const wsat = -(Zp / Zs) * (w.p - w.ps) * P.Ne;
    const L = [[coul.p, 'planétaire (Z = ' + Zp + ') · ' + role('p') + vit('p')], [coul.c, 'couronne (Z = ' + Zc + ') · ' + role('c') + vit('c')], [coul.ps, 'porte-satellites · ' + role('ps') + vit('ps')], [coul.sat, n + ' satellite' + (n > 1 ? 's' : '') + ' (Z = ' + Zs + ')']];
    if(compact){
      const y = H - 96; L.forEach((l, k) => legende(ctx, C, 12, y + k * 20, l[0], l[1], 13));
    } else {
      const x = zone.x + zone.l + 26; let y = 40;
      txt(ctx, P.vue ? 'Vu depuis le porte-satellites' : 'Vu depuis le bâti', x, y, C.muted, 'left', 13, true); y += 28;
      L.forEach(l => { legende(ctx, C, x, y, l[0], l[1]); y += 26; });
      y += 14; txt(ctx, 'Formule de Willis', x, y, C.muted, 'left', 13, true); y += 24;
      txt(ctx, 'λ = −Zc/Zp = −' + Zc + '/' + Zp + ' ≈ ' + moins(nb(lam, 2)), x, y, C.ink, 'left', 14); y += 24;
      txt(ctx, 'i = ω ' + NOMS[sor] + ' / ω ' + NOMS[ent], x, y, C.ink, 'left', 14); y += 24;
      txt(ctx, '   = ' + fr + ' ≈ ' + moins(nb(i, 3)), x, y, C.ink, 'left', 14, true); y += 32;
      if(P.vue){ txt(ctx, 'Porte-satellites immobile : le train', x, y, C.muted, 'left', 13); y += 20; txt(ctx, 'redevient un train ordinaire de raison λ.', x, y, C.muted, 'left', 13); }
      else if(!regulier){ txt(ctx, '(Zp + Zc)/n = ' + Np + '/' + n + ' non entier :', x, y, C.amber, 'left', 13, true); y += 20; txt(ctx, 'satellites répartis irrégulièrement.', x, y, C.amber, 'left', 13); }
    }
    const nat = Math.abs(i) < 1 ? 'réducteur' : 'multiplicateur';
    badge('Willis, ' + NOMS[fixe] + ' fixe : i = ' + fr + ' — ' + nat + (i < 0 ? ', inverseur de sens' : ', même sens') + (regulier ? '' : ' ; montage irrégulier des satellites'), regulier ? '' : 'critique');
    const Cs = P.eta * P.Ce / Math.abs(i);
    info([['Raison basique λ = −Zc/Zp', moins(nb(lam, 3))], ['Rapport i = ω sortie / ω entrée', fr + ' ≈ ' + moins(nb(i, 3))], ['Sortie (' + NOMS[sor] + ')', nb(P.Ne * i, 1) + ' tr/min'], ['Couple de sortie (η = ' + nb(P.eta, 2) + ')', nb(Cs, 2) + ' N·m'], ['Montage de ' + n + ' satellite' + (n > 1 ? 's' : '') + ' : (Zp + Zc)/n', nb(Np / n, regulier ? 0 : 2) + (regulier ? ' (entier : régulier)' : ' (non entier : irrégulier)')]]);
    epi.w = w; epi.k = 1.1 / Math.max(Math.abs(w.p), Math.abs(w.c), Math.abs(w.ps), Math.abs(wsat / P.Ne) * 0.6);
    dessiner.etat = { mode, i, lam, regulier };
  }

  /* ================= Poulies-courroie ================= */
  function courroie(T, compact){
    const { ctx, W, H, C } = T;
    const r1 = P.D1 / 2, r2 = P.D2 / 2, a = P.ent, crois = P.croisee;
    // angles d'enroulement
    let th1, th2, psi;
    if(crois){ psi = Math.asin(Math.min(1, (r1 + r2) / a)); th1 = th2 = PI + 2 * psi; }
    else { psi = Math.asin((r2 - r1) / a); th1 = PI - 2 * psi; th2 = PI + 2 * psi; }
    const thm = Math.min(th1, th2), f = P.fc, E = Math.exp(f * thm);
    const R1 = r1 / 1000, w1 = P.N1 * TAU / 60, v = R1 * w1, Fu = P.C1 / R1;
    const F1 = P.T0 + Fu / 2, F2 = P.T0 - Fu / 2, patine = F2 <= 0 || F1 / F2 > E;
    const T0min = Fu / 2 * (E + 1) / (E - 1), Fumax = 2 * P.T0 * (E - 1) / (E + 1), N2 = P.N1 * P.D1 / P.D2, C2 = Fu * r2 / 1000;
    const rap = F2 > 0 ? nb(F1 / F2, 2) : '∞', f2txt = F2 > 0 ? nb(F2, 0) + ' N' : '≤ 0 (brin détendu)';
    // cadrage (mm → px) : dessin en haut sur toute la largeur, texte dessous
    const marge = compact ? 62 : 84, bw = a + r1 + r2, bh = 2 * Math.max(r1, r2);
    const hTexte = compact ? 5 * 22 : 170, hAutour = compact ? 74 : 92;
    const s = Math.min((W - (compact ? 12 : 32) - 2 * marge) / bw, (H - hTexte - hAutour - 12) / bh);
    const hDessin = bh * s + hAutour, y0 = Math.max(6, (H - hDessin - hTexte) / 2);
    const ox = W / 2 - bw * s / 2 + r1 * s, oy = y0 + (compact ? 34 : 42) + bh * s / 2, yT = y0 + hDessin + 6;
    const X = x => ox + x * s, Y = y => oy - y * s;
    // points de tangence (repère mathématique, y vers le haut)
    let n1, n2, T1, T2, T1b, T2b;
    if(crois){ n1 = [Math.sin(psi), Math.cos(psi)]; n2 = [Math.sin(psi), -Math.cos(psi)]; T1 = [r1 * n1[0], r1 * n1[1]]; T2 = [a - r2 * n1[0], -r2 * n1[1]]; T1b = [r1 * n2[0], r1 * n2[1]]; T2b = [a - r2 * n2[0], -r2 * n2[1]]; }
    else { n1 = [-Math.sin(psi), Math.cos(psi)]; n2 = [-Math.sin(psi), -Math.cos(psi)]; T1 = [r1 * n1[0], r1 * n1[1]]; T2 = [a + r2 * n1[0], r2 * n1[1]]; T1b = [r1 * n2[0], r1 * n2[1]]; T2b = [a + r2 * n2[0], r2 * n2[1]]; }
    const ang = (p, c) => Math.atan2(p[1], p[0] - c);
    // tracé de la courroie : brin 1 (T1 → T2), arc sur 2, brin 2 (T2b → T1b), arc sur 1
    function chemin(){
      ctx.beginPath(); ctx.moveTo(X(T1[0]), Y(T1[1])); ctx.lineTo(X(T2[0]), Y(T2[1]));
      const b0 = ang(T2, a), b1 = ang(T2b, a);
      ctx.arc(X(a), Y(0), r2 * s, -b0, -b1, crois ? true : false);
      ctx.lineTo(X(T1b[0]), Y(T1b[1]));
      const c0 = ang(T1b, 0), c1 = ang(T1, 0);
      ctx.arc(X(0), Y(0), r1 * s, -c0, -c1, false);
      ctx.closePath();
    }
    // poulies (rayons, moyeu, bras tournants)
    const coul1 = C.accent, coul2 = C.accent2;
    [[0, r1, coul1, A.c1], [a, r2, coul2, A.c2]].forEach(([x, r, c, th]) => {
      ctx.fillStyle = fond(c, 0.16); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(x), Y(0), r * s, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = fond(c, 0.8); ctx.lineWidth = 2.4;
      for(let k = 0; k < 3; k++){ const aa = th + k * TAU / 3; ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x + r * 0.8 * Math.cos(aa)), Y(r * 0.8 * Math.sin(aa))); ctx.stroke(); }
      ctx.fillStyle = C.paper; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(x), Y(0), 5, 0, TAU); ctx.fill(); ctx.stroke();
    });
    // courroie : trait épais ; brin tendu (arrivant sur la poulie motrice, qui tourne dans le sens
    // trigonométrique) en couleur, brin mou en gris ; motif qui défile
    const cT = patine ? C.amber : C.accent, cM = C.muted;
    chemin(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    ligne(ctx, [[X(T1[0]), Y(T1[1])], [X(T2[0]), Y(T2[1])]], cT, 5);
    ligne(ctx, [[X(T1b[0]), Y(T1b[1])], [X(T2b[0]), Y(T2b[1])]], cM, 5);
    chemin(); ctx.strokeStyle = C.paper; ctx.lineWidth = 1.6; ctx.setLineDash([7, 11]); ctx.lineDashOffset = A.b; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
    // repères F₁, F₂ à côté des brins (décalés perpendiculairement, côté libre)
    function repere(P0, P1, u, haut, spec, c){
      const x0 = X(P0[0] + u * (P1[0] - P0[0])), y0b = Y(P0[1] + u * (P1[1] - P0[1]));
      let dx = X(P1[0]) - X(P0[0]), dy = Y(P1[1]) - Y(P0[1]); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      let nx = -dy, ny = dx; if((ny < 0) !== haut){ nx = -nx; ny = -ny; }
      const wl = largeurGrand(ctx, spec, '', 15), d = 15;
      grand(ctx, spec, '', x0 + nx * d - wl / 2 + nx * wl * 0.3, y0b + ny * d, c, 15);
    }
    if(!crois){ repere(T1, T2, 0.5, true, 'F_1', cT); repere(T1b, T2b, 0.5, false, 'F_2', cM); }
    else { const c = r1 / (r1 + r2); // les brins se croisent au point qui les partage dans le rapport r₁/r₂
      if(c <= 0.5){ const u = c + 0.5 * (1 - c); repere(T1, T2, u, false, 'F_1', cT); repere(T1b, T2b, u, true, 'F_2', cM); }
      else { const u = 0.45 * c; repere(T1, T2, u, true, 'F_1', cT); repere(T1b, T2b, u, false, 'F_2', cM); } }
    // angle d'enroulement sur la petite poulie (arc en tirets, côté enroulé)
    const petite = r1 <= r2 ? 0 : 1, cxp = petite ? a : 0, rp = petite ? r2 : r1, thp = petite ? th2 : th1;
    { const pA = petite ? T2 : T1b, pB = petite ? T2b : T1, a0 = ang(pA, cxp), a1 = ang(pB, cxp), rr = rp * s + 9;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(X(cxp), Y(0), rr, -a0, -a1, petite ? crois : false); ctx.stroke(); ctx.setLineDash([]);
      const suite = ' = ' + nb(thp * 180 / PI, 0) + '°', wl = largeurGrand(ctx, 'θ', suite, 14);
      grand(ctx, 'θ', suite, petite ? X(cxp) + rr + 8 : X(cxp) - rr - 8 - wl, Y(0), C.ink, 14); }
    // sens de rotation
    const s2 = crois ? -1 : 1;
    sensRot(ctx, X(0), Y(0), r1 * s * 0.55, 1, coul1);
    sensRot(ctx, X(a), Y(0), r2 * s * 0.55, s2, coul2);
    txt(ctx, 'poulie motrice', X(0), Y(-r1) + 22, coul1, 'center', 13, true);
    txt(ctx, 'poulie réceptrice', X(a), Y(-r2) + 22, coul2, 'center', 13, true);
    // texte
    const etat = patine ? 'Patinage : F₁/F₂ = ' + rap + ' > e^(fθ) = ' + nb(E, 2) : 'Adhérence : F₁/F₂ = ' + rap + ' ≤ e^(fθ) = ' + nb(E, 2);
    const sensTxt = (crois ? 'Croisée : sens inversé' : 'Ouverte : même sens') + ' · N₂ = ' + nb(N2, 0) + ' tr/min';
    if(compact){
      let y = yT + 11;
      txt(ctx, etat, 12, y, patine ? C.amber : C.green, 'left', 13, true); y += 22;
      txt(ctx, 'F₁ = ' + nb(F1, 0) + ' N · F₂ ' + (F2 > 0 ? '= ' + f2txt : f2txt), 12, y, C.ink, 'left', 13); y += 22;
      txt(ctx, 'F₁ − F₂ = ' + nb(Fu, 0) + ' N · v = ' + nb(v, 2) + ' m/s', 12, y, C.ink, 'left', 13); y += 22;
      txt(ctx, 'T₀ minimale : ' + nb(T0min, 0) + ' N · arbre ≈ 2T₀ = ' + nb(2 * P.T0, 0) + ' N', 12, y, C.ink, 'left', 13); y += 22;
      txt(ctx, sensTxt, 12, y, C.muted, 'left', 13);
    } else {
      const xg = Math.max(16, W / 2 - 400), xd = W / 2 + 24, fg = W / 2 - 24, fd = Math.min(W - 16, W / 2 + 400);
      let y = yT + 12;
      txt(ctx, 'Tensions des brins', xg, y, C.muted, 'left', 13, true);
      txt(ctx, 'Adhérence', xd, y, C.muted, 'left', 13, true); y += 26;
      const G = [['Vitesse de la courroie v = R₁ω₁', nb(v, 2) + ' m/s'], ['Effort utile F₁ − F₂ = C₁/R₁', nb(Fu, 0) + ' N'], ['Brin tendu F₁ = T₀ + (F₁ − F₂)/2', nb(F1, 0) + ' N'], ['Brin mou F₂ = T₀ − (F₁ − F₂)/2', f2txt], ['Rapport F₁/F₂', rap], ['Limite d\'adhérence e^(fθ)', nb(E, 2)]];
      G.forEach((l, k) => { txt(ctx, l[0], xg, y + k * 23, k === 2 ? cT : C.ink, 'left', 13); txt(ctx, l[1], fg, y + k * 23, C.ink, 'right', 13, true); });
      txt(ctx, patine ? 'Patinage : F₁/F₂ > e^(fθ)' : 'Adhérence assurée : F₁/F₂ ≤ e^(fθ)', xd, y, patine ? C.amber : C.green, 'left', 14, true);
      const D = [['Tension de pose minimale', nb(T0min, 0) + ' N'], ['Effort utile maximal', nb(Fumax, 0) + ' N'], ['Effort sur chaque arbre ≈ 2T₀', nb(2 * P.T0, 0) + ' N']];
      D.forEach((l, k) => { txt(ctx, l[0], xd, y + (k + 1) * 23, C.ink, 'left', 13); txt(ctx, l[1], fd, y + (k + 1) * 23, C.ink, 'right', 13, true); });
      txt(ctx, crois ? 'Courroie croisée : sens inversé, enroulement' : 'Courroie ouverte : même sens, enroulement', xd, y + 4 * 23 + 4, C.muted, 'left', 13);
      txt(ctx, crois ? 'égal sur les deux poulies.' : 'plus faible sur la petite poulie.', xd, y + 5 * 23 + 4, C.muted, 'left', 13);
    }
    badge(patine ? 'Patinage : F₁/F₂ = ' + rap + ' > e^(fθ) = ' + nb(E, 2) + ' — augmenter la tension de pose (au moins ' + nb(T0min, 0) + ' N) ou l\'enroulement' : 'Adhérence assurée : F₁/F₂ = ' + rap + ' ≤ e^(fθ) = ' + nb(E, 2) + ' (θ = ' + nb(thm * 180 / PI, 0) + '°)', patine ? 'critique' : '');
    info([['Fréquence de rotation de la réceptrice (sans glissement)', nb(N2, 0) + ' tr/min' + (crois ? ', sens inverse' : ', même sens')], ['Couple reçu C₂ = (F₁ − F₂) R₂', patine ? 'non transmis (patinage)' : nb(C2, 1) + ' N·m'], ['Tensions F₁ / F₂ (F₁ + F₂ = 2T₀)', nb(F1, 0) + ' N / ' + f2txt], ['Plus petit angle d\'enroulement θ', nb(thm * 180 / PI, 0) + '° (' + nb(thm, 2) + ' rad)'], ['Tension de pose minimale / effort utile maximal', nb(T0min, 0) + ' N / ' + nb(Fumax, 0) + ' N']]);
    courroie.k = { w1: 1.2, w2: 1.2 * r1 / r2 * s2 * (patine ? 0.35 : 1), b: 1.2 * r1 * s };
    dessiner.etat = { mode, patine, E, F1, F2 };
  }

  /* ================= Vis-écrou ================= */
  function vis(T, compact){
    const { ctx, W, H, C } = T;
    const ph = P.pas * P.nf, al = Math.atan(ph / (PI * P.dm)), phi = Math.atan(P.fv);
    const eta = Math.tan(al) / Math.tan(al + phi), etai = al > phi ? Math.tan(al - phi) / Math.tan(al) : 0;
    const rev = al > phi, desc = P.sens === 'descente';
    const v = ph * P.Nv / 60 / 1000, Pu = P.F * v;           // m/s, W
    const Cm = P.F * P.dm / 2000 * Math.tan(al + phi);        // couple de montée (N·m)
    const Cd = P.F * P.dm / 2000 * Math.tan(al - phi);        // descente : > 0 à retenir, < 0 à fournir
    // schéma : vis verticale, écrou et charge, moteur en bas
    const zs = compact ? { x: 6, y: 8, l: W * 0.36, h: H - 16 } : { x: 20, y: 24, l: W * 0.36, h: H - 48 };
    const xv = compact ? zs.x + 40 : zs.x + zs.l * 0.36, yh = zs.y + 34, yb = zs.y + zs.h - 52, lv = compact ? 9 : 12;
    // moteur
    ctx.fillStyle = fond(C.accent, 0.18); ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6;
    ctx.fillRect(xv - 30, yb + 6, 60, 34); ctx.strokeRect(xv - 30, yb + 6, 60, 34);
    txt(ctx, 'moteur', xv, yb + 23, C.accent, 'center', 13, true);
    // vis : filets inclinés qui défilent
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(xv - lv, yh, 2 * lv, yb - yh);
    const pasPx = Math.max(6, Math.min(26, 6 + P.pas * P.nf * 1.2)), dec = ((A.v * pasPx) % pasPx + pasPx) % pasPx;
    ctx.save(); ctx.beginPath(); ctx.rect(xv - lv, yh, 2 * lv, yb - yh); ctx.clip();
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
    for(let y = yh - pasPx + dec; y < yb + pasPx; y += pasPx / P.nf){ ctx.beginPath(); ctx.moveTo(xv - lv, y + pasPx * 0.35); ctx.lineTo(xv + lv, y); ctx.stroke(); }
    ctx.restore();
    // écrou et charge : position animée (va-et-vient sur la course)
    const course = Math.max(20, yb - yh - 110), u = ((A.v * 0.02) % 1 + 1) % 1, yE = yb - 40 - u * course;
    const le = compact ? 54 : 68;
    ctx.fillStyle = fond(C.accent2, 0.25); ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.8;
    ctx.fillRect(xv - lv - 12, yE - 14, 2 * lv + 24, 28); ctx.strokeRect(xv - lv - 12, yE - 14, 2 * lv + 24, 28);
    if(!compact) txt(ctx, 'écrou', xv + lv + 18, yE, C.accent2, 'left', 13, true);
    ctx.fillStyle = fond(C.amber, 0.25); ctx.strokeStyle = C.amber; ctx.fillRect(xv - le / 2, yE - 52, le, 38); ctx.strokeRect(xv - le / 2, yE - 52, le, 38);
    txt(ctx, 'charge', xv, yE - 33, C.amber, 'center', 13, true);
    const xF = compact ? xv + le / 2 + 12 : xv - le / 2 - 12;
    I.fleche(ctx, xF, yE - 52, xF, yE - 12, C.amber, 2.2, 9);
    grand(ctx, 'F', '', compact ? xF + 6 : xF - 16, yE - 40, C.amber, 14);
    // flux de puissance (à droite du schéma)
    const xf = compact ? xv + le / 2 + 40 : zs.x + zs.l * 0.86, haut = yE - 33, bas = yb + 23, ym = (haut + bas) / 2;
    // légende du flux sous la flèche (centrée), pour ne déborder ni sur l'écrou ni sur le graphe
    const leg = (a, b, c) => { if(compact) return; txt(ctx, a, xf, bas + 20, c, 'center', 13, true); txt(ctx, b, xf, bas + 38, c, 'center', 13); };
    if(!desc){ I.fleche(ctx, xf, bas, xf, haut + 10, C.green, 3, 11); leg('puissance', 'moteur → charge', C.green); }
    else if(rev){ I.fleche(ctx, xf, haut + 10, xf, bas, C.amber, 3, 11); leg('puissance', 'charge → frein', C.amber); }
    else { I.fleche(ctx, xf, bas, xf, ym + 6, C.green, 3, 11); I.fleche(ctx, xf, haut + 10, xf, ym - 6, C.amber, 3, 11); leg('moteur et charge :', 'perdu en frottement', C.ink); }
    if(compact) txt(ctx, 'P', xf, haut - 4, desc ? C.amber : C.green, 'center', 13, true);
    // graphe η(α), η'(α)
    const amax = Math.max(45, Math.min(80, Math.ceil((al * 180 / PI + 6) / 5) * 5));
    const g = compact ? { x: zs.x + zs.l + 44, y: 30, l: W - (zs.x + zs.l + 44) - 12, h: H - 150 } : { x: W * 0.46, y: 46, l: W * 0.54 - 30, h: H - 100 };
    const G = I.graphe(T, g, { xmin: 0, xmax: amax, ymin: 0, ymax: 1, nx: amax / 15 === Math.round(amax / 15) ? amax / 15 : 5, ny: 4, fmtX: q => nb(q, 0) + '°', fmtY: q => nb(q, 2), titreY: 'η', titreX: 'α' });
    const fphi = phi * 180 / PI;
    ctx.fillStyle = fond(C.amber, 0.12); ctx.fillRect(G.X(0), g.y, G.X(Math.min(fphi, amax)) - G.X(0), g.h);
    ctx.strokeStyle = C.amber; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(G.X(fphi), g.y); ctx.lineTo(G.X(fphi), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
    const courbe = (fn, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath(); let d = false; for(let k = 1; k <= 400; k++){ const q = amax * k / 400, y = fn(q * PI / 180); if(!isFinite(y)){ d = false; continue; } const Y = G.Y(Math.max(0, Math.min(1, y))); d ? ctx.lineTo(G.X(q), Y) : ctx.moveTo(G.X(q), Y); d = true; } ctx.stroke(); ctx.setLineDash([]); };
    courbe(q => Math.tan(q) / Math.tan(q + phi), T.chap, false);
    courbe(q => q > phi ? Math.tan(q - phi) / Math.tan(q) : 0, C.accent2, true);
    const qa = al * 180 / PI;
    ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(G.X(qa), G.Y(eta), 5.5, 0, TAU); ctx.fill();
    ctx.fillStyle = C.accent2; ctx.beginPath(); ctx.arc(G.X(qa), G.Y(etai), 5.5, 0, TAU); ctx.fill();
    // étiquette de la zone irréversible : dans la zone si elle est large ; sinon à sa droite, en haut
    // quand les courbes restent basses (η max = tan²(45° − φ/2)), à mi-hauteur sinon (courbes passées)
    { const lab = 'irréversible si α ≤ φ', xs = G.X(fphi) + 8;
      if(G.X(fphi) - G.X(0) > 70) txt(ctx, 'irréversible', G.X(0) + 6, g.y + 14, C.amber, 'left', 13, true);
      else { const yl = fphi >= 3 ? g.y + 14 : G.Y(0.3), xl = fphi >= 3 ? xs : G.X(2.4 * fphi) + 8;
        ctx.font = '600 13px ' + POL; const wl = ctx.measureText(lab).width;
        if(xl + wl <= g.x + g.l - 4){ ctx.fillStyle = C.paper; ctx.fillRect(xl - 3, yl - 9, wl + 6, 18); txt(ctx, lab, xl, yl, C.amber, 'left', 13, true); }
        else { const w2 = Math.max(ctx.measureText('irréversible').width, ctx.measureText('si α ≤ φ').width); ctx.fillStyle = C.paper; ctx.fillRect(xl - 3, yl - 9, w2 + 6, 38); txt(ctx, 'irréversible', xl, yl, C.amber, 'left', 13, true); txt(ctx, 'si α ≤ φ', xl, yl + 20, C.amber, 'left', 13, true); } } }
    // légende du graphe
    if(compact){
      const lx = g.x - 30, ly = g.y + g.h + 40;
      ligne(ctx, [[lx, ly], [lx + 20, ly]], T.chap, 2.4); txt(ctx, 'η montée = ' + nb(eta, 2), lx + 26, ly, C.ink, 'left', 13);
      ligne(ctx, [[lx, ly + 22], [lx + 20, ly + 22]], C.accent2, 2.4, [6, 4]); txt(ctx, 'η′ descente = ' + nb(etai, 2), lx + 26, ly + 22, C.ink, 'left', 13);
      txt(ctx, 'α = ' + nb(qa, 1) + '°, φ = ' + nb(fphi, 1) + '° : ' + (rev ? 'réversible' : 'irréversible'), lx, ly + 46, rev ? C.accent2 : C.amber, 'left', 13, true);
    } else { const lx = g.x + g.l - 150, ly = g.y + g.h - 44; ctx.fillStyle = C.paper; ctx.fillRect(lx - 6, ly - 12, 152, 50);
      ligne(ctx, [[lx, ly], [lx + 22, ly]], T.chap, 2.4); txt(ctx, 'η montée', lx + 28, ly, C.ink, 'left', 13);
      ligne(ctx, [[lx, ly + 24], [lx + 22, ly + 24]], C.accent2, 2.4, [6, 4]); txt(ctx, 'η′ descente', lx + 28, ly + 24, C.ink, 'left', 13); }
    // badge et mesures
    if(!desc) badge((rev ? 'Réversible' : 'Irréversible') + ' (α = ' + nb(qa, 1) + '° ' + (rev ? '>' : '≤') + ' φ = ' + nb(fphi, 1) + '°) — montée : η = ' + nb(eta, 2) + ', couple sur la vis ' + nb(Cm, 2) + ' N·m', rev ? '' : 'pseudo');
    else badge(rev ? 'Réversible : la charge entraîne la vis (η′ = ' + nb(etai, 2) + ') — il faut un frein qui retienne ' + nb(Cd, 2) + ' N·m' : 'Irréversible : la charge ne descend pas seule — le moteur doit fournir ' + nb(-Cd, 2) + ' N·m pour la faire descendre', rev ? 'critique' : 'pseudo');
    info([['Pas de l\'hélice pₕ = n·p, vitesse de l\'écrou', nb(ph, 1) + ' mm · ' + nb(v * 1000, 1) + ' mm/s'], ['Angle d\'hélice α / angle de frottement φ', nb(qa, 2) + '° / ' + nb(fphi, 2) + '°'], ['Rendements η (direct) / η′ (inverse)', nb(eta, 3) + ' / ' + (rev ? nb(etai, 3) : '0 (irréversible)')], [desc ? (rev ? 'Couple de retenue en descente' : 'Couple à fournir pour descendre') : 'Couple moteur en montée', nb(desc ? Math.abs(Cd) : Cm, 2) + ' N·m'], [desc ? (rev ? 'Puissance rendue par la charge η′Fv' : 'Puissance de la charge Fv (perdue)') : 'Puissance utile Fv / moteur Fv/η', desc ? nb((rev ? etai : 1) * Pu, 1) + ' W' : nb(Pu, 1) + ' W / ' + nb(Pu / eta, 1) + ' W']]);
    vis.k = 1.6 * (desc ? -1 : 1);
    dessiner.etat = { mode, rev, eta, etai };
  }

  /* ================= Boucle ================= */
  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire(); visibles();
    const compact = T.W < 600;
    if(mode === 'simple') trainSimple(T, compact);
    else if(mode === 'epi') epi(T, compact);
    else if(mode === 'courroie') courroie(T, compact);
    else vis(T, compact);
  }
  function avance(dt){
    t += dt;
    if(mode === 'simple') A.s += (trainSimple.k || 1) * dt;
    else if(mode === 'epi' && epi.w){ A.ps += epi.k * epi.w.ps * dt; A.p += epi.k * epi.w.p * dt; }
    else if(mode === 'courroie' && courroie.k){ A.c1 += courroie.k.w1 * dt; A.c2 += courroie.k.w2 * dt; A.b += courroie.k.b * dt; }
    else if(mode === 'vis') A.v += (vis.k || 1) * dt * 10;
    dessiner();
  }
  window.drawTrain = dessiner;

  document.querySelectorAll('#tr-simu [data-tr-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.trMode;
    document.querySelectorAll('#tr-simu [data-tr-mode]').forEach(x => x.classList.toggle('active', x === b));
    dessiner(); if(P.anim) I.relancer();
  }));
  document.querySelectorAll('#tr-simu .sim-controls input, #tr-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
  if(I.moinsDAnimations()) $('anim').checked = false;
  I.animer({ joue: () => P.anim && I.affiche(canvas), avance });
  lire();
})();
