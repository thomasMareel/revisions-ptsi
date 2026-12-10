/* ===== Usinage, 1ʳᵉ année (usinage, préfixe usi) =====
   Simulateur « Conditions de coupe » (drawUsi), en quatre cas :
   - Tournage (chariotage) : N = 1000 Vc/(πD), Vf = f N, temps de passe L/Vf, débit Q = ap f Vc,
     effort Fc = kc ap f, puissance Pc = kc Q/60, couple Fc D/2, rugosité théorique ; vue de dessus
     (mandrin, brut, passe, sillons de pas f agrandis) et vue de bout (Vc = π D N) ;
   - Fraisage (surfaçage) : Vf = fz Z N, engagement ae, Q = ap ae Vf, Pc, couple Pc/ω ; vue de dessus
     (plaque, fraise et ses dents, traces laissées) ;
   - Perçage : Vf = f N, temps (h + 0,3 D)/Vf, Q = (π D²/4) Vf, Pc, couple ; coupe du trou et du foret,
     vitesse de coupe nulle au centre du foret, débourrage au-delà de 3 D ;
   - État de surface : profil d'arcs de rayon rε décalés de f (agrandi), Rt exact et approché, Ra calculé
     sur le profil et Rt/4, Ra en fonction de f pour plusieurs rayons de bec, seuils du tableau du §7.
   Jauges : vitesse de coupe (échelle logarithmique) et avance dans leurs plages usuelles (§3), fréquence de
   rotation et puissance au moteur face aux limites de la machine (tour : 4 000 tr/min, 7,5 kW ; centre
   d'usinage : 10 000 tr/min, 11 kW ; rendement 0,8). Pressions spécifiques de coupe kc : celles du cours.
   Réglages de départ : l'exemple de chariotage de la fin du cours (N ≈ 1 273 tr/min, Pc ≈ 2,53 kW).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const $ = id => document.getElementById('usi-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const ETA = 0.8;
  let mode = 'tournage';
  const P = {};
  const CTRL = {
    tournage: ['mat', 'outil', 'vc', 'dp', 'f', 'ap', 'r', 'L'],
    fraisage: ['mat', 'outil', 'vc', 'df', 'z', 'fz', 'ap', 'ae', 'L'],
    percage: ['mat', 'outil', 'vc', 'dr', 'fp', 'h'],
    surface: ['mat', 'outil', 'vc', 'dp', 'f', 'r', 'L']
  };
  const TOUS = ['mat', 'outil', 'vc', 'dp', 'df', 'dr', 'f', 'fz', 'fp', 'z', 'ap', 'ae', 'r', 'L', 'h'];
  // matière usinée : kc (N/mm²) ; plages de Vc (m/min) [min, typique, max] en tournage-fraisage (tf, tableau
  // du §3) et en perçage (pe : acier d'après le §3, autres matières : ordres de grandeur un peu plus faibles)
  const MAT = {
    acier: { kc: 1900, nom: 'acier non allié', tf: { ars: [20, 30, 40], carbure: [150, 200, 300] }, pe: { ars: [20, 25, 35], carbure: [70, 90, 120] } },
    inox: { kc: 2500, nom: 'acier inoxydable', tf: { ars: [10, 15, 25], carbure: [100, 150, 200] }, pe: { ars: [8, 10, 15], carbure: [40, 60, 80] } },
    fonte: { kc: 1200, nom: 'fonte', tf: { ars: [15, 20, 30], carbure: [100, 150, 250] }, pe: { ars: [15, 20, 30], carbure: [60, 80, 110] } },
    alu: { kc: 700, nom: 'alliage d\'aluminium', tf: { ars: [60, 100, 200], carbure: [300, 500, 1000] }, pe: { ars: [40, 60, 100], carbure: [150, 200, 300] } }
  };
  const MACH = { tour: { nom: 'tour', Nmax: 4000, P: 7500 }, centre: { nom: 'centre d\'usinage', Nmax: 10000, P: 11000 } };
  const plage = () => MAT[P.mat][mode === 'percage' ? 'pe' : 'tf'][P.outil];

  /* ---------- formats ---------- */
  const sec = t => !isFinite(t) ? '—' : t < 100 ? nb(t, 1) + ' s' : Math.floor(t / 60) + ' min ' + nb(t - 60 * Math.floor(t / 60), 0) + ' s';
  const watts = w => w < 1000 ? nb(w, 0) + ' W' : nb(w / 1000, 2) + ' kW';
  const kW = w => nb(w / 1000, 1) + ' kW';
  const mm = x => nb(x, x < 10 && Math.abs(x - Math.round(x)) > 1e-9 ? 1 : 0) + ' mm';

  /* ---------- réglages ---------- */
  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.tagName === 'SELECT' ? e.value : +e.value; });
    const v = (k, s) => { const e = $(k + '-val'); if(e) e.textContent = s; };
    const pl = plage();
    v('vc', nb(P.vc, 0) + ' m/min');
    const lab = $('vc-lab'); if(lab) lab.textContent = 'Vitesse de coupe Vc (usuel : ' + nb(pl[0], 0) + ' à ' + nb(pl[2], 0) + ' m/min)';
    v('dp', nb(P.dp, 0) + ' mm'); v('df', nb(P.df, 0) + ' mm'); v('dr', mm(P.dr));
    v('f', nb(P.f, 2) + ' mm/tr'); v('fz', nb(P.fz, 2) + ' mm/dent'); v('fp', nb(P.fp, 2) + ' mm/tr');
    v('z', nb(P.z, 0) + (P.z > 1 ? ' dents' : ' dent')); v('ap', nb(P.ap, 1) + ' mm');
    v('ae', nb(P.ae * P.df / 100, 1) + ' mm (' + nb(P.ae, 0) + ' % de D)'); v('r', nb(P.r, 1) + ' mm');
    v('L', nb(P.L, 0) + ' mm'); v('h', nb(P.h, 0) + ' mm (' + nb(P.h / P.dr, 1) + ' D)');
  }
  function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
  // curseur de Vc : bornes adaptées au couple matière/outil ; valeur typique au changement de matière ou
  // d'outil, ou si la valeur courante sort de la plage du nouveau cas
  function regleVc(remise){
    lire();
    const pl = plage(), e = $('vc');
    const mn = Math.max(1, Math.round(pl[0] * 0.4)), mx = Math.round(pl[2] * 1.6);
    const st = mx <= 80 ? 1 : mx <= 500 ? 5 : 10;
    const v = +e.value;
    e.min = Math.max(st, Math.floor(mn / st) * st); e.max = Math.ceil(mx / st) * st; e.step = st;
    e.defaultValue = String(pl[1]);         // « Valeurs par défaut » : la valeur typique du cas affiché
    e.value = (remise || v < pl[0] || v > pl[2]) ? pl[1] : v;
    e.dispatchEvent(new Event('input', { bubbles: true }));   // piste du curseur, valeur lue par le lecteur d'écran
  }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(t, cls){ const b = $('badge'); b.textContent = t; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

  /* ---------- dessin : outils ---------- */
  const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  const detoure = (ctx, s, x, y, c, al, taille, gras) => {
    ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
    if(typeof __texteDetoure === 'function') __texteDetoure(ctx, s, x, y); else ctx.fillText(s, x, y);
  };
  function largeurG(ctx, spec, t){
    if(typeof __grandeur !== 'function'){ ctx.font = 'italic ' + t + 'px ' + POL; return ctx.measureText(spec.replace(/_/g, '')).width; }
    ctx.save(); ctx.globalAlpha = 0; ctx.textAlign = 'left'; const w = __grandeur(ctx, spec, 0, 0, t); ctx.restore(); return w;
  }
  // grandeur (lettres en italique, indice) suivie d'un texte droit : « D » + « = 50 mm »
  function gt(ctx, spec, reste, x, y, c, al, taille){
    const t = taille || 13, tg = t + 1;
    const wg = largeurG(ctx, spec, tg);
    ctx.font = t + 'px ' + POL; const wr = reste ? ctx.measureText(reste).width : 0;
    const x0 = al === 'center' ? x - (wg + wr) / 2 : al === 'right' ? x - wg - wr : x;
    ctx.save(); ctx.fillStyle = c; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    if(typeof __grandeur === 'function') __grandeur(ctx, spec, x0, y, tg); else { ctx.font = 'italic ' + tg + 'px ' + POL; ctx.fillText(spec.replace(/_/g, ''), x0, y); }
    if(reste){ ctx.font = t + 'px ' + POL; ctx.fillText(reste, x0 + wg, y); }
    ctx.restore();
    return wg + wr;
  }
  function ligne(ctx, pts, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); }
  function poly(ctx, pts, fond, alpha, trait, lw){
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if(fond){ ctx.fillStyle = fond; ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fill(); ctx.globalAlpha = 1; }
    if(trait){ ctx.strokeStyle = trait; ctx.lineWidth = lw || 1.4; ctx.stroke(); }
  }
  function rect(ctx, x, y, l, h, fond, alpha, trait, lw){ poly(ctx, [[x, y], [x + l, y], [x + l, y + h], [x, y + h]], fond, alpha, trait, lw); }
  // cote : double flèche entre deux points
  function cote(ctx, x1, y1, x2, y2, c){ I.fleche(ctx, (x1 + x2) / 2, (y1 + y2) / 2, x1, y1, c, 1.2, 7); I.fleche(ctx, (x1 + x2) / 2, (y1 + y2) / 2, x2, y2, c, 1.2, 7); }
  // flèche de rotation : arc d'ellipse de a0 à a1 (sens croissant), pointe au bout
  function rotation(ctx, cx, cy, rx, ry, a0, a1, c){
    ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, a0, a1); ctx.stroke();
    const p = a => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], q1 = p(a1 - 0.12), q2 = p(a1);
    I.fleche(ctx, q1[0], q1[1], q2[0], q2[1], c, 2, 9);
  }
  // hachures de coupe à 45°, dans le chemin de découpe déjà posé (clip)
  function hachures(ctx, x, y, l, h, c){
    ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.globalAlpha = 0.45; ctx.beginPath();
    for(let s = -h; s < l; s += 9){ ctx.moveTo(x + s, y + h); ctx.lineTo(x + s + h, y); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }

  /* ---------- calcul des conditions de coupe ---------- */
  function calcul(){
    const M = MAT[P.mat], kc = M.kc, R = { kc, pl: plage() };
    R.mach = mode === 'tournage' || mode === 'surface' ? MACH.tour : MACH.centre;
    R.D = mode === 'fraisage' ? P.df : mode === 'percage' ? P.dr : P.dp;
    // fréquence demandée ; si la broche plafonne, on usine à Nmax, donc à une vitesse de coupe plus faible
    R.Nth = 1000 * P.vc / (Math.PI * R.D); R.plafond = R.Nth > R.mach.Nmax;
    R.N = Math.min(R.Nth, R.mach.Nmax); R.Vc = Math.PI * R.D * R.N / 1000;
    if(mode === 'tournage' || mode === 'surface'){
      R.Vf = P.f * R.N; R.tc = 60 * P.L / R.Vf;
      R.Q = P.ap * P.f * R.Vc; R.Fc = kc * P.ap * P.f; R.Pc = kc * R.Q / 60; R.C = R.Fc * R.D / 2000;
    } else if(mode === 'fraisage'){
      R.fr = P.fz * P.z; R.Vf = R.fr * R.N; R.tc = 60 * P.L / R.Vf;
      R.ae = P.ae * R.D / 100; R.Q = P.ap * R.ae * R.Vf / 1000; R.Pc = kc * R.Q / 60; R.C = R.Pc / (Math.PI * R.N / 30);
    } else {
      R.Vf = P.fp * R.N; R.tc = 60 * (P.h + 0.3 * R.D) / R.Vf;
      R.Q = Math.PI * R.D * R.D / 4 * R.Vf / 1000; R.Pc = kc * R.Q / 60; R.C = R.Pc / (Math.PI * R.N / 30);
    }
    R.Pm = R.Pc / ETA;
    return R;
  }
  // rugosité d'un profil d'arcs de rayon r décalés de f : Rt exact, Ra calculé sur une période (mm)
  function rugosite(f, r){
    if(f >= 2 * r) return { Rt: NaN, Ra: NaN };
    const Rt = r - Math.sqrt(r * r - f * f / 4), n = 240, z = [];
    let s = 0;
    for(let i = 0; i < n; i++){ const u = -f / 2 + f * (i + 0.5) / n, zz = r - Math.sqrt(r * r - u * u); z.push(zz); s += zz; }
    const m = s / n;
    let a = 0; z.forEach(zz => { a += Math.abs(zz - m); });
    return { Rt, Ra: a / n, moy: m };
  }

  /* ---------- jauges : plages usuelles et limites de la machine ---------- */
  function jauges(T, R, B, compact){
    const { ctx, C } = T, chap = T.chap, pl = R.pl;
    const J = [{ nom: 'Vitesse de coupe', val: P.vc, txt: nb(P.vc, 0) + ' m/min', log: true,
      a: Math.min(pl[0] / 2.5, P.vc / 1.3), b: Math.max(pl[2] * 2.5, P.vc * 1.3), zones: [[pl[0], pl[2], 'usuel', C.green]],
      note: 'usuel pour ' + (P.outil === 'ars' ? 'l\'acier rapide' : 'le carbure') + ' : ' + nb(pl[0], 0) + ' à ' + nb(pl[2], 0) + ' m/min (échelle logarithmique)', hors: P.vc < pl[0] || P.vc > pl[2] },
    { nom: 'Fréquence de rotation', val: R.Nth, txt: nb(R.Nth, 0) + ' tr/min', a: 0, b: Math.max(R.mach.Nmax * 1.2, R.Nth * 1.08), limite: R.mach.Nmax,
      note: R.mach.nom + ' : ' + nb(R.mach.Nmax, 0) + ' tr/min au plus', hors: R.plafond }];
    if(mode === 'tournage') J.push({ nom: 'Avance', val: P.f, txt: nb(P.f, 2) + ' mm/tr', a: 0, b: Math.max(0.65, P.f * 1.08), zones: [[0.05, 0.15, 'finition', C.accent2], [0.2, 0.5, 'ébauche', C.green]],
      note: 'finition : 0,05 à 0,15 mm/tr ; ébauche : 0,2 à 0,5 mm/tr', hors: P.f < 0.05 || P.f > 0.5 });
    if(mode === 'fraisage') J.push({ nom: 'Avance par dent', val: P.fz, txt: nb(P.fz, 2) + ' mm/dent', a: 0, b: Math.max(0.45, P.fz * 1.08), zones: [[0.05, 0.2, 'usuel', C.green]],
      note: 'usuel : 0,05 à 0,2 mm/dent', hors: P.fz < 0.05 || P.fz > 0.2 });
    if(mode === 'percage') J.push({ nom: 'Avance', val: P.fp, txt: nb(P.fp, 2) + ' mm/tr', a: 0, b: Math.max(0.04 * R.D, P.fp * 1.15), zones: [[0.01 * R.D, 0.02 * R.D, 'usuel', C.green]],
      note: 'usuel : 0,01 D à 0,02 D, soit ' + nb(0.01 * R.D, 2) + ' à ' + nb(0.02 * R.D, 2) + ' mm/tr', hors: P.fp < 0.01 * R.D || P.fp > 0.02 * R.D });
    J.push({ nom: 'Puissance au moteur', val: R.Pm, txt: watts(R.Pm), a: 0, b: Math.max(R.mach.P * 1.2, R.Pm * 1.08), limite: R.mach.P,
      note: 'moteur de broche : ' + kW(R.mach.P) + ' ; Pc/η, rendement 0,8', hors: R.Pm > R.mach.P });
    const hr = compact ? 38 : 46, lc = compact ? 0 : 168, wv = compact ? 0 : 112;
    const x0 = B.x + lc, bl = B.l - lc - wv;
    J.forEach((j, k) => {
      const y = B.y + k * hr, yb = compact ? y + 22 : y + 6, hb = compact ? 10 : 16;
      const X = v => j.log ? x0 + bl * Math.log(Math.max(v, j.a) / j.a) / Math.log(j.b / j.a) : x0 + bl * (Math.min(Math.max(v, j.a), j.b) - j.a) / (j.b - j.a);
      const cm = j.hors ? C.amber : chap;
      if(compact){
        txt(ctx, j.nom, B.x, y + 8, C.ink, 'left', 13, true);
        txt(ctx, j.txt, B.x + B.l, y + 8, cm, 'right', 13, true);
      } else {
        txt(ctx, j.nom, B.x, yb + hb / 2, C.ink, 'left', 13, true);
        txt(ctx, j.txt, x0 + bl + 12, yb + hb / 2, cm, 'left', 13, true);
        txt(ctx, j.note, x0, yb + hb + 11, C.muted, 'left', 12);
      }
      rect(ctx, x0, yb, bl, hb, C.muted, 0.1);
      (j.zones || []).forEach(([u, w, nom, c]) => {
        const xa = X(u), xb = X(w);
        rect(ctx, xa, yb, xb - xa, hb, c, 0.28);
        if(!compact){ ctx.font = '12px ' + POL; if(ctx.measureText(nom).width + 8 < xb - xa) txt(ctx, nom, (xa + xb) / 2, yb + hb / 2, C.ink, 'center', 12); }
      });
      if(j.limite){
        const xl = X(j.limite);
        rect(ctx, xl, yb, x0 + bl - xl, hb, C.amber, 0.2);
        ligne(ctx, [[xl, yb - 3], [xl, yb + hb + 3]], C.amber, 2);
        if(!compact && x0 + bl - xl > 70) txt(ctx, 'au-delà', (xl + x0 + bl) / 2, yb + hb / 2, C.amber, 'center', 12, true);
      }
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(x0 + 0.5, yb + 0.5, bl - 1, hb - 1);
      const xv = X(j.val);
      ligne(ctx, [[xv, yb - 4], [xv, yb + hb + 4]], cm, 3);
      poly(ctx, compact ? [[xv - 5, yb - 7], [xv + 5, yb - 7], [xv, yb - 1]] : [[xv - 6, yb - 9], [xv + 6, yb - 9], [xv, yb - 2]], cm, 1);
    });
    return J;
  }

  /* ---------- scène : tournage ---------- */
  function sceneTour(T, R, S, compact){
    const { ctx, C } = T, chap = T.chap, OUT = C.accent2;
    const lv = compact ? S.l : S.l * 0.64;
    txt(ctx, compact ? 'Chariotage (vue de dessus, agrandie)' : 'Chariotage, vue de dessus (profondeur de passe et sillons agrandis)', S.x + 4, S.y + 10, C.muted, 'left', 12);
    const ya = S.y + S.h * 0.5;
    const Dpx = 28 + (S.h * 0.5 - 28) * Math.sqrt(Math.min(1, P.dp / 200));
    const r1 = Dpx / 2, apx = Math.max(4, Math.min(Dpx * 0.28, 2 * Dpx * P.ap / P.dp)), r2 = r1 - apx;
    const xm = S.x + 6, wm = 26, x0 = xm + wm, xe = S.x + lv - (compact ? 30 : 44);
    const Lpx = (xe - x0 - 40) * (0.35 + 0.65 * Math.min(1, P.L / 400)), xd = xe - Lpx, xt = xe - 0.55 * Lpx;
    // mandrin et mors
    rect(ctx, xm, ya - r1 - 20, wm, Dpx + 40, C.muted, 0.28, C.ink, 1.2);
    rect(ctx, x0, ya - r1 - 9, 12, 9, C.muted, 0.5, C.ink, 1); rect(ctx, x0, ya + r1, 12, 9, C.muted, 0.5, C.ink, 1);
    // brut (mandrin → outil) et partie usinée (outil → bout), sillons de pas f
    rect(ctx, x0, ya - r1, xt - x0, Dpx, C.muted, 0.18);
    rect(ctx, xt, ya - r2, xe - xt, 2 * r2, chap, 0.14);
    const pas = Math.max(5, Math.min(24, 5 + 34 * P.f));
    ctx.save(); ctx.beginPath(); ctx.rect(xt, ya - r2, xe - xt, 2 * r2); ctx.clip();
    ctx.strokeStyle = chap; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.1; ctx.beginPath();
    for(let x = xt + pas * 0.5; x < xe + pas; x += pas){ ctx.moveTo(x - pas * 0.35, ya - r2); ctx.lineTo(x + pas * 0.35, ya + r2); }
    ctx.stroke(); ctx.restore();
    poly(ctx, [[x0, ya - r1], [xt, ya - r1], [xt, ya - r2], [xe, ya - r2], [xe, ya + r2], [xt, ya + r2], [xt, ya + r1], [x0, ya + r1]], null, 0, C.ink, 1.6);
    ligne(ctx, [[xm - 2, ya], [xe + 16, ya]], C.muted, 1, [10, 3, 2, 3]);
    // fin de passe, longueur L
    ligne(ctx, [[xd, ya - r1 - 4], [xd, ya - r1 - 22]], C.muted, 1);
    ligne(ctx, [[xe, ya - r2 - 4], [xe, ya - r1 - 22]], C.muted, 1);
    cote(ctx, xd, ya - r1 - 16, xe, ya - r1 - 16, C.ink);
    const sL = ' = ' + nb(P.L, 0) + ' mm';
    ctx.font = '13px ' + POL;
    const wL = largeurG(ctx, 'L', 14) + ctx.measureText(sL).width;
    gt(ctx, 'L', wL + 8 < xe - xd ? sL : '', (xd + xe) / 2, ya - r1 - 29, C.ink, 'center');
    // diamètre du brut
    cote(ctx, x0 + 26, ya - r1, x0 + 26, ya + r1, C.ink);
    gt(ctx, 'D', ' = ' + nb(P.dp, 0) + ' mm', x0 + 34, ya - Math.min(r1 * 0.5, 14), C.ink);
    // outil (bec sur le diamètre usiné, côté avant), avance vers le mandrin
    const yb = ya + r2, bas = Math.min(S.y + S.h - 4, ya + r1 + 70);
    poly(ctx, [[xt, yb], [xt - 8, ya + r1 + 8], [xt - 8, bas], [xt + 20, bas], [xt + 20, yb + 10]], OUT, 0.3, OUT, 1.6);
    if(!compact) txt(ctx, 'outil', xt + 26, bas - 10, OUT, 'left', 12, true);
    const yf = Math.min(S.y + S.h - 12, ya + r1 + 24);
    I.fleche(ctx, xt - 16, yf, xt - 62, yf, C.green, 2, 9);
    gt(ctx, 'V_f', '', xt - 66, yf, C.green, 'right');
    ctx.save(); ctx.font = '12px ' + POL; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = C.ink;
    if(typeof __texteDetoure === 'function') __texteDetoure(ctx, '    ', xt + 6, ya - r1 + apx / 2); ctx.restore();
    gt(ctx, 'a_p', '', xt + 7, ya - r1 + apx / 2, C.ink, 'left', 12);
    // rotation de la pièce
    rotation(ctx, xe + 4, ya, 10, r2 + 9, -Math.PI / 2, Math.PI / 2, chap);
    gt(ctx, 'N', '', xe + 18, ya, chap, 'left');

    if(compact) return;
    // vue de bout : Vc = π D N
    const E = { x: S.x + lv, y: S.y, l: S.l - lv, h: S.h };
    const cx = E.x + E.l / 2, cy = E.y + E.h * 0.46, Rv = Math.min(E.l * 0.3, E.h * 0.3), Rin = Rv * r2 / r1;
    txt(ctx, 'Vue de bout', cx, E.y + 10, C.muted, 'center', 12);
    ctx.beginPath(); ctx.arc(cx, cy, Rv, 0, 2 * Math.PI); ctx.fillStyle = C.muted; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1;
    ctx.setLineDash([5, 4]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(cx, cy, Rin, 0, 2 * Math.PI); ctx.fillStyle = chap; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.stroke();
    ligne(ctx, [[cx - 8, cy], [cx + 8, cy]], C.muted, 1); ligne(ctx, [[cx, cy - 8], [cx, cy + 8]], C.muted, 1);
    rect(ctx, cx - 2, cy + Rin, 18, Rv - Rin + 34, OUT, 0.3, OUT, 1.6);
    rotation(ctx, cx, cy, Rv + 12, Rv + 12, -Math.PI * 0.85, -Math.PI * 0.2, chap);
    gt(ctx, 'N', ' = ' + nb(R.N, 0) + ' tr/min', cx, cy - Rv - 26, chap, 'center');
    I.fleche(ctx, cx - 4, cy + Rin + 2, cx - 4 - Math.max(34, Rv * 0.7), cy + Rin + 2, C.accent, 2.4, 9);
    gt(ctx, 'V_c', '', cx - 8 - Math.max(34, Rv * 0.7), cy + Rin - 12, C.accent, 'right');
    gt(ctx, 'V_c', ' = π D N', cx, E.y + E.h - 30, C.ink, 'center', 13);
    txt(ctx, 'π × ' + nb(P.dp / 1000, 3) + ' m × ' + nb(R.N, 0) + ' tr/min = ' + nb(R.Vc, 0) + ' m/min', cx, E.y + E.h - 10, C.muted, 'center', 12);
  }

  /* ---------- scène : fraisage (surfaçage) ---------- */
  function sceneFraise(T, R, S, compact){
    const { ctx, C } = T, chap = T.chap, OUT = C.accent2;
    txt(ctx, compact ? 'Surfaçage (vue de dessus)' : 'Surfaçage, vue de dessus (traces des dents agrandies)', S.x + 4, S.y + 10, C.muted, 'left', 12);
    gt(ctx, 'a_p', ' = ' + nb(P.ap, 1) + ' mm (selon l\'axe de la fraise)', S.x + 4, S.y + 30, C.ink, 'left', 12);
    const Dfpx = Math.min(S.l * 0.4, 40 + (S.h * 0.56 - 40) * Math.sqrt(Math.min(1, P.df / 125)));
    const rf = Dfpx / 2, aepx = Dfpx * P.ae / 100, yc = S.y + S.h * 0.56;
    const xa = S.x + (compact ? 42 : 64), xb = S.x + S.l - (compact ? 8 : 16);
    const xf = xa + (xb - xa) * 0.5, top = yc - aepx / 2;
    // plaque brute, partie surfacée (derrière la fraise), traces des dents
    rect(ctx, xa, top, xb - xa, aepx, C.muted, 0.18);
    ctx.save(); ctx.beginPath(); ctx.rect(xa, top, xb - xa, aepx); ctx.clip();
    ctx.beginPath(); ctx.rect(xa, top, xf - xa, aepx); ctx.arc(xf, yc, rf, -Math.PI / 2, Math.PI / 2); ctx.fillStyle = chap; ctx.globalAlpha = 0.14; ctx.fill(); ctx.globalAlpha = 1;
    const pas = Math.max(5, Math.min(26, 5 + 6 * R.fr));
    ctx.strokeStyle = chap; ctx.globalAlpha = 0.5; ctx.lineWidth = 1;
    for(let x = xf - pas; x + rf > xa; x -= pas){ ctx.beginPath(); ctx.arc(x, yc, rf, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(xa, top, xb - xa, aepx);
    // fraise : corps, dents, rotation
    ctx.beginPath(); ctx.arc(xf, yc, rf, 0, 2 * Math.PI); ctx.fillStyle = OUT; ctx.globalAlpha = 0.2; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
    for(let k = 0; k < P.z; k++){ const a = 2 * Math.PI * k / P.z + 0.3, c = Math.cos(a), s = Math.sin(a); ligne(ctx, [[xf + (rf - 9) * c, yc + (rf - 9) * s], [xf + (rf + 1) * c, yc + (rf + 1) * s]], OUT, 3.2); }
    ligne(ctx, [[xf - 6, yc], [xf + 6, yc]], OUT, 1.2); ligne(ctx, [[xf, yc - 6], [xf, yc + 6]], OUT, 1.2);
    rotation(ctx, xf, yc, rf + 11, rf + 11, -Math.PI * 0.85, -Math.PI * 0.3, chap);
    gt(ctx, 'N', '', xf - (rf + 11) * 0.6, yc - (rf + 11) * 0.95 - 6, chap, 'right');
    gt(ctx, 'Z', ' = ' + nb(P.z, 0) + (P.z > 1 ? ' dents' : ' dent'), xf + (rf + 14) * 0.72, yc - (rf + 14) * 0.72, OUT, 'left', 12);
    gt(ctx, 'D', ' = ' + nb(P.df, 0) + ' mm', xf, Math.min(S.y + S.h - 8, yc + Math.max(rf, aepx / 2) + 14), OUT, 'center', 12);
    // avance de la fraise
    const xv = Math.min(xb - 8, xf + rf + 58);
    I.fleche(ctx, xf + rf + 10, yc, xv, yc, C.green, 2.2, 9);
    gt(ctx, 'V_f', '', (xf + rf + 10 + xv) / 2, yc - 14, C.green, 'center');
    // engagement radial
    cote(ctx, xa - 14, top, xa - 14, top + aepx, C.ink);
    gt(ctx, 'a_e', '', xa - 20, yc, C.ink, 'right', 12);
  }

  /* ---------- scène : perçage ---------- */
  function scenePerce(T, R, S, compact){
    const { ctx, C } = T, chap = T.chap, OUT = C.accent2;
    txt(ctx, compact ? 'Perçage (coupe)' : 'Perçage, coupe de la pièce et du trou', S.x + 4, S.y + 10, C.muted, 'left', 12);
    const D = P.dr, h = P.h, hc = 0.3 * D;
    const top = S.y + (compact ? 62 : 74), basMax = S.y + S.h - 8;
    const k = Math.min((basMax - top - 40) / (h + hc), (S.l * (compact ? 0.26 : 0.16)) / D);
    const Dpx = D * k, hpx = h * k, cpx = hc * k, bot = Math.min(basMax, top + hpx + cpx + Math.max(60, 0.35 * (hpx + cpx)));
    const xc = S.x + S.l * (compact ? 0.36 : 0.3), demi = Math.max(Dpx * 1.5, compact ? 56 : 80);
    const xg = xc - demi, xd = xc + demi;
    const trou = [[xc - Dpx / 2, top - 1], [xc - Dpx / 2, top + hpx], [xc, top + hpx + cpx], [xc + Dpx / 2, top + hpx], [xc + Dpx / 2, top - 1]];
    // pièce en coupe : fond, hachures hors du trou
    ctx.save(); ctx.beginPath(); ctx.rect(xg, top, xd - xg, bot - top);
    trou.slice().reverse().forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.clip('evenodd');
    rect(ctx, xg, top, xd - xg, bot - top, C.muted, 0.16); hachures(ctx, xg, top, xd - xg, bot - top, C.muted);
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(xg, top, xd - xg, bot - top);
    ligne(ctx, trou, C.ink, 1.6);
    // foret : corps et goujures, pointe à 118°
    const yh = S.y + 22;
    const foret = [[xc - Dpx / 2 + 1, yh], [xc - Dpx / 2 + 1, top + hpx], [xc, top + hpx + cpx - 1], [xc + Dpx / 2 - 1, top + hpx], [xc + Dpx / 2 - 1, yh]];
    poly(ctx, foret, OUT, 0.26, OUT, 1.6);
    ctx.save(); poly(ctx, foret); ctx.clip();
    ctx.strokeStyle = OUT; ctx.globalAlpha = 0.6; ctx.lineWidth = 1.2; ctx.beginPath();
    const pg = Math.max(10, Dpx * 0.9);
    for(let y = yh - Dpx; y < top + hpx + cpx; y += pg){ ctx.moveTo(xc - Dpx / 2, y + Dpx * 0.55); ctx.lineTo(xc + Dpx / 2, y); }
    ctx.stroke(); ctx.restore();
    // rotation et avance
    const yr = top - 26;
    rotation(ctx, xc, yr, Dpx / 2 + 12, 6, 0.15 * Math.PI, 0.85 * Math.PI, chap);
    gt(ctx, 'N', '', xc - Dpx / 2 - 18, yr + 4, chap, 'right');
    I.fleche(ctx, xc + Dpx / 2 + 22, yr - 22, xc + Dpx / 2 + 22, yr + 10, C.green, 2.2, 9);
    gt(ctx, 'f', ' (mm/tr)', xc + Dpx / 2 + 30, yr - 8, C.green, 'left', 12);
    // cotes : profondeur, pointe, diamètre
    const xq = xd + 14;
    ligne(ctx, [[xc + Dpx / 2 + 2, top + hpx], [xq + 4, top + hpx]], C.muted, 1, [3, 3]);
    ligne(ctx, [[xc + 2, top + hpx + cpx], [xq + 4, top + hpx + cpx]], C.muted, 1, [3, 3]);
    cote(ctx, xq, top, xq, top + hpx, C.ink);
    gt(ctx, 'h', ' = ' + nb(h, 0) + ' mm', xq + 8, top + hpx / 2, C.ink, 'left', 12);
    if(cpx > 10) cote(ctx, xq, top + hpx, xq, top + hpx + cpx, C.ink);
    const yP = top + hpx + Math.max(cpx / 2, 8) + (cpx > 10 ? 0 : 6);
    txt(ctx, compact ? 'pointe ≈ 0,3 D' : 'pointe à 118° : ≈ 0,3 D', xq + 8, yP, C.ink, 'left', 12);
    const yD = top + hpx + cpx + 16;
    ligne(ctx, [[xc - Dpx / 2, top + hpx + 2], [xc - Dpx / 2, yD + 5]], C.muted, 1, [3, 3]); ligne(ctx, [[xc + Dpx / 2, top + hpx + 2], [xc + Dpx / 2, yD + 5]], C.muted, 1, [3, 3]);
    cote(ctx, xc - Dpx / 2, yD, xc + Dpx / 2, yD, C.ink);
    ctx.font = '12px ' + POL; const sD = ' = ' + mm(D), wDt = largeurG(ctx, 'D', 13) + ctx.measureText(sD).width;
    ctx.save(); ctx.fillStyle = C.paper; ctx.fillRect(xc + Dpx / 2 + 6, yD - 9, wDt + 6, 18); ctx.restore();
    gt(ctx, 'D', sD, xc + Dpx / 2 + 9, yD, C.ink, 'left', 12);
    if(h > 3 * D){ ctx.font = '600 12px ' + POL; detoure(ctx, compact ? 'trou profond : débourrer' : 'trou profond (h > 3 D) : débourrer', xq + 8, Math.min(S.y + S.h - 8, yP + 20), C.amber, 'left', 12, true); }
    // vitesse de coupe le long d'une arête : nulle au centre, maximale à la périphérie
    const xl = xq + 124, lr = S.x + S.l - xl - 4;
    if(!compact && lr >= 120){
      const ro = Math.min(lr * 0.36, (bot - top) * 0.28, 56), cxv = xl + lr / 2, cyv = top + ro + 26;
      txt(ctx, 'foret vu de dessous', cxv, top + 4, C.muted, 'center', 12);
      ctx.beginPath(); ctx.arc(cxv, cyv, ro, 0, 2 * Math.PI); ctx.fillStyle = OUT; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
      ligne(ctx, [[cxv - ro, cyv], [cxv + ro, cyv]], OUT, 2.2);
      for(let i = 1; i <= 4; i++){ const rr = ro * i / 4, lg = rr * 0.75; I.fleche(ctx, cxv + rr, cyv, cxv + rr, cyv - lg, C.accent, 1.8, 7); I.fleche(ctx, cxv - rr, cyv, cxv - rr, cyv + lg, C.accent, 1.8, 7); }
      gt(ctx, 'V_c', ' nulle au centre,', cxv, cyv + ro + 18, C.ink, 'center', 12);
      txt(ctx, 'maximale au bord', cxv, cyv + ro + 34, C.ink, 'center', 12);
    }
  }

  /* ---------- cas « état de surface » ---------- */
  function surface(T, R, compact){
    const { ctx, W, H, C } = T, chap = T.chap, OUT = C.accent2;
    const f = P.f, r = P.r, Rg = rugosite(f, r);
    const Sh = Math.round(H * 0.44), x0 = compact ? 12 : 24, x1 = W - (compact ? 74 : 150);
    txt(ctx, 'Profil laissé par le bec de l\'outil, une passe de tournage (agrandi)', x0, 10, C.muted, 'left', 12);
    if(isFinite(Rg.Rt)){
      const per = 4, kx = (x1 - x0) / (per * f), yCr = 54, amp = Math.max(40, Sh - yCr - 34), yVa = yCr + amp;
      const Y = zz => yVa - zz / Rg.Rt * amp, X = xm => x0 + xm * kx;
      const prof = []; for(let i = 0; i <= 480; i++){ const xm = per * f * i / 480, u = ((xm % f) + f) % f - f / 2; prof.push([X(xm), Y(r - Math.sqrt(r * r - u * u))]); }
      // matière sous le profil, profil, ligne moyenne
      poly(ctx, prof.concat([[x1, Sh - 6], [x0, Sh - 6]]), C.muted, 0.18);
      ligne(ctx, prof, C.ink, 2);
      const ym = Y(Rg.moy);
      ligne(ctx, [[x0, ym], [x1, ym]], C.accent, 1.2, [6, 4]);
      if(!compact) txt(ctx, 'ligne moyenne', x1 + 6, ym, C.accent, 'left', 12);
      // bec de l'outil dans le 3ᵉ creux : l'arc se prolonge au-dessus des crêtes
      const xv = X(2.5 * f), arc = [];
      const um = Math.min(r * 0.999, 0.95 * f);
      for(let i = 0; i <= 120; i++){ const u = -um + 2 * um * i / 120, yy = Y(r - Math.sqrt(r * r - u * u)); if(yy >= yCr - 34) arc.push([xv + u * kx, yy]); }
      ligne(ctx, arc, OUT, 2.2, [5, 3]);
      ctx.font = '12px ' + POL;
      const sB = ' : bec de l\'outil', xB = Math.min(xv + 0.55 * f * kx, x1 - 120);
      ctx.font = '12px ' + POL; const wB = largeurG(ctx, 'r_ε', 13) + ctx.measureText(sB).width;
      ctx.save(); ctx.fillStyle = C.paper; ctx.fillRect(xB - 3, yCr - 31, wB + 6, 18); ctx.restore();
      gt(ctx, 'r_ε', sB, xB, yCr - 22, OUT, 'left', 12);
      // pas f entre deux crêtes, hauteur Rt
      const xa = X(0.5 * f), xb2 = X(1.5 * f);
      cote(ctx, xa, yCr - 10, xb2, yCr - 10, C.ink);
      gt(ctx, 'f', '', (xa + xb2) / 2, yCr - 22, C.ink, 'center');
      ligne(ctx, [[x1 - 4, yCr], [x1 + 18, yCr]], C.muted, 1, [3, 3]);
      ligne(ctx, [[x1 - 4, yVa], [x1 + 18, yVa]], C.muted, 1, [3, 3]);
      cote(ctx, x1 + 12, yCr, x1 + 12, yVa, C.ink);
      gt(ctx, 'R_t', '', x1 + 18, (yCr + yVa) / 2 - (compact ? 0 : 9), C.ink, 'left');
      if(!compact) txt(ctx, nb(1000 * Rg.Rt, 2) + ' µm', x1 + 18, (yCr + yVa) / 2 + 9, C.ink, 'left', 12);
      const gr = amp / (1000 * Rg.Rt) / (kx / 1000);
      txt(ctx, 'hauteurs agrandies ' + nb(gr, 0) + ' fois plus que les longueurs', x0, Sh - 14, C.muted, 'left', 12);
    } else {
      txt(ctx, 'Avance supérieure au diamètre du bec : ce sont les flancs de l\'outil qui forment le profil.', x0, Sh / 2, C.amber, 'left', 13, true);
    }
    // Ra en fonction de f, pour plusieurs rayons de bec ; seuils du tableau du §7
    const gx = compact ? 42 : 56, g = { x: gx, y: Sh + 28, l: W - gx - (compact ? 10 : 118), h: H - Sh - 28 - 32 };
    const ymax = 6.4;
    const G = I.graphe(T, g, { xmin: 0, xmax: 0.6, ymin: 0, ymax, nx: 6, ny: 4, fmtX: v => nb(v, 1), fmtY: v => nb(v, 1), titreY: compact ? 'Ra (µm) ; rε en mm' : 'Ra (µm) calculée sur le profil, pour quatre rayons de bec rε (mm)', titreX: 'f (mm/tr)' });
    ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
    [[0, 0.8, OUT, 'rectification'], [0.8, 3.2, C.green, 'finition à l\'outil'], [3.2, ymax, C.amber, 'ébauche']].forEach(([a, b, c]) => rect(ctx, g.x, G.Y(b), g.l, G.Y(a) - G.Y(b), c, 0.1));
    [0.8, 1.6, 3.2].forEach(v => ligne(ctx, [[g.x, G.Y(v)], [g.x + g.l, G.Y(v)]], C.muted, 1, [4, 4]));
    const courbe = (rr, c, lw) => { const pts = []; for(let i = 1; i <= 150; i++){ const ff = 0.6 * i / 150, q = rugosite(ff, rr); if(isFinite(q.Ra) && 1000 * q.Ra < ymax * 1.4) pts.push([G.X(ff), G.Y(1000 * q.Ra)]); } ligne(ctx, pts, c, lw); return pts; };
    [0.4, 0.8, 1.2, 1.6].filter(rr => Math.abs(rr - r) > 1e-6).forEach(rr => {
      const pts = courbe(rr, C.muted, 1.2);
      const fin = pts.filter(p => p[1] > g.y + 10).pop();
      if(fin && !compact) detoure(ctx, nb(rr, 1), fin[0] + 3, Math.max(g.y + 9, fin[1] - 8), C.muted, 'left', 12);
    });
    const pc = courbe(r, chap, 2.6), fc = pc.filter(q => q[1] > g.y + 18).pop();
    [0.8, 1.6, 3.2].forEach(v => detoure(ctx, nb(v, 1) + ' µm', g.x + 6, G.Y(v) - 9, C.muted, 'left', 12));
    if(isFinite(Rg.Ra)){
      const ra = 1000 * Rg.Ra, yp = G.Y(Math.min(ra, ymax));
      ligne(ctx, [[G.X(f), g.y + g.h], [G.X(f), yp]], chap, 1, [3, 3]);
      ctx.beginPath(); ctx.arc(G.X(f), yp, 6, 0, 2 * Math.PI); ctx.fillStyle = chap; ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
    if(fc) detoure(ctx, (compact ? '' : 'rε = ') + nb(r, 1), Math.min(fc[0] + 4, g.x + g.l - 34), Math.max(g.y + 9, fc[1] - 8), chap, 'left', 12, true);
    // libellés des zones et des seuils
    const zl = [[0.4, 'rectification', OUT], [2, 'finition', C.green], [4.8, 'ébauche', C.amber]];
    if(compact) zl.forEach(([v, n, c]) => detoure(ctx, n, g.x + g.l - 4, G.Y(v), c, 'right', 12, true));
    else {
      zl.forEach(([v, n, c]) => txt(ctx, n, g.x + g.l + 8, G.Y(v), c, 'left', 12, true));
    }
    return Rg;
  }

  /* ---------- dessin principal ---------- */
  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const { W, H } = T, compact = W < 560;
    const R = calcul(), M = MAT[P.mat], pl = R.pl;
    const Rg = rugosite(P.f, P.r);
    if(mode === 'surface'){
      surface(T, R, compact);
      const ra = 1000 * Rg.Ra, f8 = ra0 => Math.sqrt(32 * P.r * ra0 / 1000);
      if(!isFinite(ra)) badge('Avance trop forte pour ce rayon de bec : surface arrachée, modèle hors de son domaine', 'critique');
      else if(ra > 3.2) badge('Ra ≈ ' + nb(ra, 1) + ' µm : état de surface d\'ébauche ; réduire l\'avance (effet au carré)', 'aperiodique');
      else if(ra >= 0.8) badge('Ra ≈ ' + nb(ra, 2) + ' µm : à la portée du tournage de finition');
      else badge('Ra ≈ ' + nb(ra, 2) + ' µm en théorie : vibrations et usure l\'empêchent en pratique ; on rectifie', 'critique');
      info([['Rugosité totale Rt = rε − √(rε² − f²/4)', isFinite(Rg.Rt) ? nb(1000 * Rg.Rt, 2) + ' µm (f²/(8 rε) : ' + nb(1000 * P.f * P.f / (8 * P.r), 2) + ' µm)' : 'hors modèle'],
            ['Rugosité moyenne Ra calculée sur le profil', isFinite(ra) ? nb(ra, 2) + ' µm (Rt/4 : ' + nb(250 * Rg.Rt, 2) + ' µm)' : 'hors modèle'],
            ['Procédé correspondant (tableau du §7)', !isFinite(ra) ? '—' : ra > 3.2 ? 'ébauche (Ra de 6,3 à 25 µm)' : ra >= 0.8 ? 'tournage de finition (Ra de 0,8 à 3,2 µm)' : 'rectification (Ra de 0,1 à 0,8 µm)'],
            ['Avance maximale pour Ra = 0,8 ; 1,6 ; 3,2 µm', nb(f8(0.8), 2) + ' ; ' + nb(f8(1.6), 2) + ' ; ' + nb(f8(3.2), 2) + ' mm/tr'],
            ['Durée de la passe (L à Vc et f donnés)', sec(R.tc) + ' (N = ' + nb(R.N, 0) + ' tr/min, Vf = ' + nb(R.Vf, 0) + ' mm/min)']]);
      dessiner.etat = { mode, Rt: 1000 * Rg.Rt, Ra: ra, N: R.N, tc: R.tc };
      return;
    }
    const hj = compact ? 4 * 38 + 4 : 4 * 46 + 4;
    const S = { x: compact ? 8 : 16, y: 6, l: W - (compact ? 16 : 32), h: H - hj - 16 };
    if(mode === 'tournage') sceneTour(T, R, S, compact);
    else if(mode === 'fraisage') sceneFraise(T, R, S, compact);
    else scenePerce(T, R, S, compact);
    jauges(T, R, { x: S.x, y: H - hj, l: S.l }, compact);

    // badge : limites de la machine, plages, puis lecture
    const nomOutil = P.outil === 'ars' ? 'acier rapide' : 'carbure';
    if(R.plafond) badge('La broche plafonne à ' + nb(R.mach.Nmax, 0) + ' tr/min : la vitesse de coupe réelle tombe à ' + nb(R.Vc, 0) + ' m/min', 'critique');
    else if(R.Pm > R.mach.P) badge('Puissance insuffisante : ' + kW(R.Pm) + ' au moteur pour ' + kW(R.mach.P) + ' ; réduire la profondeur de passe ou l\'avance', 'critique');
    else if(P.vc > pl[2]) badge('Vitesse de coupe trop élevée pour un outil ' + nomOutil + ' dans ce matériau : il chauffe et s\'use très vite', 'critique');
    else if(P.vc < pl[0]) badge('Vitesse de coupe sous la plage : l\'outil tient, mais l\'usinage est plus long (et l\'arête rapportée guette)', 'aperiodique');
    else if(mode === 'tournage' && (P.f < 0.05 || P.f > 0.5)) badge(P.f > 0.5 ? 'Avance au-delà de l\'ébauche usuelle : effort élevé, sillons très marqués' : 'Avance très faible : l\'arête frotte plus qu\'elle ne coupe', 'aperiodique');
    else if(mode === 'fraisage' && (P.fz < 0.05 || P.fz > 0.2)) badge(P.fz > 0.2 ? 'Avance par dent forte : chaque dent prend un copeau épais, risque de casse' : 'Avance par dent trop faible : la dent frotte au lieu de couper', 'aperiodique');
    else if(mode === 'percage' && (P.fp < 0.01 * R.D || P.fp > 0.02 * R.D)) badge(P.fp > 0.02 * R.D ? 'Avance forte pour ce diamètre : le foret risque de casser' : 'Avance faible pour ce diamètre : le foret frotte et s\'échauffe', 'aperiodique');
    else if(mode === 'percage' && P.h > 3 * R.D) badge('Trou profond (h > 3 D) : on débourre, en ressortant le foret pour dégager les copeaux', 'aperiodique');
    else if(mode === 'fraisage' && P.ae >= 100) badge('Pleine fraise (ae = D) : rainurage, copeaux mal évacués ; réduire l\'avance par dent', 'aperiodique');
    else if(mode === 'tournage'){
      const fin = P.ap <= 1 && P.f <= 0.15;
      badge(fin ? 'Finition dans les plages usuelles : Ra théorique ≈ ' + nb(1000 * Rg.Ra, 2) + ' µm' : 'Réglages dans les plages usuelles : ' + kW(R.Pm) + ' au moteur sur ' + kW(R.mach.P) + ' disponibles');
    }
    else if(mode === 'fraisage') badge('Surfaçage dans les plages usuelles : ' + nb(R.Q, 1) + ' cm³ de copeaux par minute');
    else badge('Perçage dans les plages usuelles : ' + sec(R.tc) + ' par trou, pointe comprise');

    if(mode === 'tournage'){
      const nTxt = R.plafond ? nb(R.Nth, 0) + ' demandés ; ' + nb(R.N, 0) + ' tr/min obtenus' : nb(R.N, 0) + ' tr/min';
      info([['Fréquence de rotation N = 1000 Vc/(π D)', nTxt],
            ['Vitesse d\'avance Vf = f N ; durée de la passe', nb(R.Vf, 0) + ' mm/min ; ' + sec(R.tc)],
            ['Débit Q = ap f Vc ; puissance Pc = kc Q', nb(R.Q, 1) + ' cm³/min ; ' + watts(R.Pc) + ' (moteur : ' + watts(R.Pm) + ')'],
            ['Effort Fc = kc ap f ; couple à la broche', nb(R.Fc, 0) + ' N ; ' + nb(R.C, R.C < 10 ? 2 : 1) + ' N·m (kc = ' + nb(R.kc, 0) + ' N/mm²)'],
            ['Rugosité théorique Rt ; Ra', isFinite(Rg.Rt) ? nb(1000 * Rg.Rt, 2) + ' µm ; ' + nb(1000 * Rg.Ra, 2) + ' µm' : 'hors modèle (f > 2 rε)']]);
    } else if(mode === 'fraisage'){
      info([['Fréquence de rotation de la fraise', R.plafond ? nb(R.Nth, 0) + ' demandés ; ' + nb(R.N, 0) + ' tr/min obtenus' : nb(R.N, 0) + ' tr/min'],
            ['Vitesse d\'avance Vf = fz Z N ; durée de la passe', nb(R.Vf, 0) + ' mm/min ; ' + sec(R.tc)],
            ['Engagement ae ; débit Q = ap ae Vf', nb(R.ae, 1) + ' mm ; ' + nb(R.Q, 1) + ' cm³/min'],
            ['Puissance de coupe Pc = kc Q', watts(R.Pc) + ' (moteur : ' + watts(R.Pm) + ')'],
            ['Couple à la broche C = Pc/ω', nb(R.C, R.C < 10 ? 2 : 1) + ' N·m']]);
    } else {
      info([['Fréquence de rotation du foret', R.plafond ? nb(R.Nth, 0) + ' demandés ; ' + nb(R.N, 0) + ' tr/min obtenus' : nb(R.N, 0) + ' tr/min'],
            ['Vitesse d\'avance Vf = f N', nb(R.Vf, 0) + ' mm/min'],
            ['Durée (h + 0,3 D)/Vf, pointe comprise', sec(R.tc)],
            ['Débit Q = (π D²/4) Vf ; puissance Pc', nb(R.Q, 1) + ' cm³/min ; ' + watts(R.Pc) + ' (moteur : ' + watts(R.Pm) + ')'],
            ['Couple à la broche C = Pc/ω', nb(R.C, R.C < 10 ? 2 : 1) + ' N·m (kc = ' + nb(R.kc, 0) + ' N/mm², ' + M.nom + ')']]);
    }
    dessiner.etat = { mode, N: R.N, Vf: R.Vf, tc: R.tc, Q: R.Q, Pc: R.Pc, Pm: R.Pm };
  }
  window.drawUsi = dessiner;

  document.querySelectorAll('#usi-simu [data-usi-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.usiMode;
    document.querySelectorAll('#usi-simu [data-usi-mode]').forEach(x => x.classList.toggle('active', x === b));
    regleVc(false); visibles(); dessiner();
  }));
  ['mat', 'outil'].forEach(k => { const e = $(k); if(e) e.addEventListener('change', () => { regleVc(true); dessiner(); }); });
  document.querySelectorAll('#usi-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
  regleVc(false); visibles();
})();
