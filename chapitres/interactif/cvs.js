/* ===== Convertisseurs statiques, 1ʳᵉ année (cvs, préfixe cvs) =====
   Simulateur « Convertisseurs statiques » : cellule de commutation en hacheur (série, ou réversible
   en courant) sur charge R, R-L ou moteur (R, L, E_m) ; onduleur monophasé en pont, commande pleine
   onde ou MLI, sur charge R ou R-L ; redresseur à une diode ou en pont PD2 sur le réseau 230 V.
   Régime permanent calculé exactement (arcs d'exponentielles, conduction discontinue comprise) ;
   schéma où les interrupteurs passants et le chemin du courant sont colorés à l'instant observé,
   chronogrammes de la tension et des courants, bande des interrupteurs passants, valeurs moyennes
   et efficaces. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAC2 = Math.SQRT2;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const moins = t => String(t).replace(/-/g, '−');
  // nombre arrondi sans « −0 »
  const fx = (v, d) => { const r = +(+v).toFixed(d); return moins(nb(r === 0 ? 0 : r, d)); };
  const fU = v => fx(v, Math.abs(v) < 99.95 ? 1 : 0) + ' V';
  const fI = v => fx(v, Math.abs(v) < 9.995 ? 2 : 1) + ' A';
  const fP = v => Math.abs(v) >= 9995 ? fx(v / 1000, 2) + ' kW' : fx(v, 0) + ' W';
  const grandeur = (ctx, s, x, y, t) => typeof __grandeur === 'function' ? __grandeur(ctx, s, x, y, t) : (ctx.font = 'italic ' + t + 'px serif', ctx.fillText(s.replace(/_/g, ''), x, y), ctx.measureText(s).width);

  /* ================= Calcul du régime permanent ================= */
  // Charge R-L soumise à des tensions constantes par morceaux : segs = [{ d (durée), V (tension aux
  // bornes de R et L, E_m déduite) }]. Sur chaque morceau, i = V/R + (i0 − V/R) e^(−t/τ) ; la
  // périodicité i(T) = i(0) donne le courant initial. Ajoute t0 et i0 (courant au début) à chaque morceau.
  function regime(segs, R, L){
    let t = 0;
    if(!(L > 0)){ segs.forEach(q => { q.t0 = t; q.i0 = q.V / R; t += q.d; }); return segs; }
    const tau = L / R, suite = i0 => segs.reduce((i, q) => q.V / R + (i - q.V / R) * Math.exp(-q.d / tau), i0);
    const Tt = segs.reduce((s, q) => s + q.d, 0);
    let i = suite(0) / (1 - Math.exp(-Tt / tau));
    segs.forEach(q => { q.t0 = t; q.i0 = i; i = q.V / R + (i - q.V / R) * Math.exp(-q.d / tau); t += q.d; });
    return segs;
  }
  const courant = (q, t, R, L) => q.nul ? 0 : !(L > 0) ? q.V / R : q.V / R + (q.i0 - q.V / R) * Math.exp(-(t - q.t0) * R / L);
  function chercher(segs, t){ let a = 0, b = segs.length - 1; while(a < b){ const m = (a + b + 1) >> 1; if(segs[m].t0 <= t) a = m; else b = m - 1; } return segs[a]; }
  const modulo = (t, T) => ((t % T) + T) % T;

  /* Hacheur : cellule (K en haut, K′ en bas), K fermé pendant αT. Série : K = T, K′ = D ;
     réversible en courant : K = T₁ ∥ D₁, K′ = T₂ ∥ D₂ (diodes en antiparallèle). */
  function hacheur(P){
    const E = P.E, al = P.al, Td = 1e-3 / P.fd, R = P.Rh, L = P.ch === 'r' ? 0 : P.Lh * 1e-3, Em = P.ch === 'rle' ? P.Em : 0, rev = P.cel === 'rev', ton = al * Td;
    let segs = regime([{ d: ton, V: E - Em, u: E, haut: true }, { d: Td - ton, V: -Em, u: 0, haut: false }], R, L), disc = false, nul = false;
    // hacheur série : le courant ne peut pas s'inverser ; si le régime continu le demandait, il s'annule
    if(!rev && L > 0 && Math.min(segs[0].i0, segs[1].i0) < 0){
      disc = true;
      if(E <= Em){ nul = true; segs = [{ d: Td, nul: true, u: Em, haut: false, t0: 0, i0: 0 }]; }
      else {
        const tau = L / R, ia = (E - Em) / R * (1 - Math.exp(-ton / tau)), tx = Math.min(Td - ton, Em > 0 ? tau * Math.log(1 + R * ia / Em) : Td);
        segs = [{ d: ton, V: E - Em, u: E, haut: true, t0: 0, i0: 0 }, { d: tx, V: -Em, u: 0, haut: false, t0: ton, i0: ia }];
        if(ton + tx < Td * (1 - 1e-9)) segs.push({ d: Td - ton - tx, nul: true, u: Em, haut: false, t0: ton + tx, i0: 0 });
      }
    }
    const noms = rev ? { th: 'T₁', dh: 'D₁', tb: 'T₂', db: 'D₂' } : { th: 'T', dh: '0', tb: '0', db: 'D' }, eps = 1e-9;
    const ev = t => {
      t = modulo(t, Td);
      const q = chercher(segs, t), i = courant(q, t, R, L);
      let st = '0';
      if(!q.nul) st = q.haut ? (i > eps ? noms.th : i < -eps ? noms.dh : '0') : (i > eps ? noms.db : i < -eps ? noms.tb : '0');
      return { u: q.u, i, ie: q.haut && !q.nul ? i : 0, st, cmd: t < ton };
    };
    return { per: Td, win: 2 * Td, ev, segs, E, R, L, Em, rev, disc, nul, ton, Td };
  }

  /* Onduleur en pont : u = v_A − v_B = +E (K₁, K₂′ fermés) ou −E (K₁′, K₂ fermés).
     Pleine onde : demi-périodes ; MLI : sur la k-ième période de découpage, impulsion centrée de
     durée α_k T_déc avec α_k = (1 + m sin ωt_k)/2. */
  function onduleur(P){
    const E = P.E, Tp = 1 / P.fo, R = P.Ro, L = P.ch === 'r' ? 0 : P.Lo * 1e-3, mli = P.cmd === 'mli', segs = [];
    const ajoute = (d, u) => { if(d <= 1e-12) return; const der = segs[segs.length - 1]; if(der && der.u === u) der.d += d; else segs.push({ d, V: u, u }); };
    if(!mli){ ajoute(Tp / 2, E); ajoute(Tp / 2, -E); }
    else { const N = P.N, Td = Tp / N; for(let k = 0; k < N; k++){ const a = 0.5 * (1 + P.m * Math.sin(TAU * (k + 0.5) / N)), d0 = (1 - a) * Td / 2; ajoute(d0, -E); ajoute(a * Td, E); ajoute(d0, -E); } }
    regime(segs, R, L);
    const ev = t => {
      t = modulo(t, Tp);
      const q = chercher(segs, t), i = courant(q, t, R, L), pos = q.u > 0;
      const st = Math.abs(i) < 1e-9 ? '0' : pos ? (i > 0 ? 'T₁ T₂′' : 'D₁ D₂′') : (i < 0 ? 'T₁′ T₂' : 'D₁′ D₂');
      return { u: q.u, i, ie: pos ? i : -i, st, pos };
    };
    return { per: Tp, win: Tp, ev, segs, E, R, L, mli, Tp };
  }

  /* Redresseur sur le réseau v = V√2 sin ωt (230 V, 50 Hz). PD2 sur R-L : conduction continue,
     u_s = |v| ; une diode sur R-L : i = (V√2/Z)[sin(ωt − φ) + sin φ e^(−t/τ)] jusqu'à son annulation (β > π). */
  function redresseur(P){
    const V = 230, Vm = V * RAC2, w = TAU * 50, Tp = 0.02, R = P.Rr, L = P.ch === 'r' ? 0 : P.Lr * 1e-3, pd2 = P.mont === 'pd2';
    const Z = Math.hypot(R, L * w), phi = Math.atan2(L * w, R), tau = L / R;
    let iF, tb = Tp / 2;
    if(pd2){
      if(L > 0){ const a = Math.exp(-Tp / 2 / tau), K = 2 * Vm / Z * Math.sin(phi) / (1 - a); iF = s => { s = s % (Tp / 2); return Vm / Z * Math.sin(w * s - phi) + K * Math.exp(-s / tau); }; }
      else iF = s => Math.abs(Vm * Math.sin(w * s)) / R;
    } else if(L > 0){
      const g = s => Vm / Z * (Math.sin(w * s - phi) + Math.sin(phi) * Math.exp(-s / tau));
      let a = Tp / 2, b = Tp;
      if(g(b) > 0) tb = Tp; else { for(let k = 0; k < 60; k++){ const m = (a + b) / 2; if(g(m) > 0) a = m; else b = m; } tb = (a + b) / 2; }
      iF = s => s < tb ? Math.max(0, g(s)) : 0;
    } else iF = s => Math.max(0, Vm * Math.sin(w * s)) / R;
    const ev = t => {
      t = modulo(t, Tp);
      const v = Vm * Math.sin(w * t), i = iF(t);
      if(pd2){ const pos = v >= 0; return { v, u: Math.abs(v), i, ie: pos ? i : -i, st: i > 1e-9 ? (pos ? 'D₁ D₂′' : 'D₂ D₁′') : '0', pos }; }
      const c = i > 1e-9;
      return { v, u: c ? v : 0, i, ie: i, st: c ? 'D' : '0', pos: v >= 0 };
    };
    return { per: Tp, win: 2 * Tp, ev, V, Vm, R, L, pd2, tb, Tp, w };
  }

  // valeurs moyennes et efficaces sur une période (exactes pour les tensions en marches)
  function mesures(M){
    const n = 6000, h = M.per / n;
    let su = 0, su2 = 0, si = 0, si2 = 0, sie = 0, sui = 0, imax = -Infinity, imin = Infinity, iemax = -Infinity, iemin = Infinity;
    for(let k = 0; k < n; k++){
      const e = M.ev((k + 0.5) * h);
      su += e.u; su2 += e.u * e.u; si += e.i; si2 += e.i * e.i; sie += e.ie; sui += e.u * e.i;
      imax = Math.max(imax, e.i); imin = Math.min(imin, e.i); iemax = Math.max(iemax, e.ie); iemin = Math.min(iemin, e.ie);
    }
    const r = { mu: su / n, U: Math.sqrt(su2 / n), mi: si / n, Ie: Math.sqrt(si2 / n), mie: sie / n, mui: sui / n, imax, imin, iemax, iemin };
    if(M.segs){
      r.mu = M.segs.reduce((s, q) => s + q.u * q.d, 0) / M.per; r.U = Math.sqrt(M.segs.reduce((s, q) => s + q.u * q.u * q.d, 0) / M.per);
      M.segs.forEach(q => { const a = q.nul ? 0 : q.i0; r.imax = Math.max(r.imax, a); r.imin = Math.min(r.imin, a); });
    }
    return r;
  }

  /* ================= Schémas ================= */
  // Repère virtuel 320 × 190, étiré au cadre ; textes à taille fixe. Éléments : fils (polylignes) et
  // composants (de a vers b : anode → cathode pour une diode) ; chemins(st) = noms parcourus par le courant.
  function constructeur(){
    const items = [], labels = [], noeuds = [], fleches = [];
    return {
      items, labels, noeuds, fleches,
      fil: (n, ...pts) => items.push({ t: 'fil', n, pts }),
      cmp: (t, n, a, b, o) => items.push(Object.assign({ t, n, a, b }, o || {})),
      lab: (s, x, y, al, c) => labels.push({ s, x, y, al, c }),
      noeud: (x, y) => noeuds.push([x, y]),
      fleche: (a, b, c) => fleches.push({ a, b, c })
    };
  }
  // charge en ligne entre x0 et x1 (horizontale) ou y0 et y1 (verticale)
  function charge(S, P, avecE, x0, y0, x1, y1){
    const comps = ['R'].concat(P.ch !== 'r' ? ['L'] : []).concat(avecE && P.ch === 'rle' ? ['fem'] : []);
    const n = comps.length, hz = y0 === y1, lg = hz ? x1 - x0 : y1 - y0, pas = Math.min(lg / n, 44), deb = (lg - pas * n) / 2;
    const pt = s => hz ? [x0 + s, y0] : [x0, y0 + s];
    if(deb > 0.5) S.fil('ch', pt(0), pt(deb));
    comps.forEach((c, j) => {
      S.cmp(c, 'ch', pt(deb + j * pas), pt(deb + (j + 1) * pas));
      const m = pt(deb + (j + 0.5) * pas), s = c === 'R' ? 'R' : c === 'L' ? 'L' : 'E_m';
      if(hz) S.lab(s, m[0], m[1] - 17); else S.lab(s, m[0] - 16, m[1], 'right');
    });
    if(lg - deb - pas * n > 0.5) S.fil('ch', pt(deb + pas * n), pt(lg));
  }
  // interrupteur (et diode en antiparallèle) vertical entre ya et yb à l'abscisse x ; diode à gauche
  function bras(S, x, ya, yb, nk, nT, nD, ferme, diode, montante){
    if(!diode){ S.cmp('inter', nT, [x, ya], [x, yb], { ferme }); return; }
    const y1 = ya + 12, y2 = yb - 12, xd = x - 26;
    S.fil(nk, [x, ya], [x, y1]); S.fil(nk, [x, y2], [x, yb]);
    S.cmp('inter', nT, [x, y1], [x, y2], { ferme });
    S.fil(nD, [x, y1], [xd, y1]); S.fil(nD, [x, y2], [xd, y2]);
    S.cmp('diode', nD, montante ? [xd, y2] : [xd, y1], montante ? [xd, y1] : [xd, y2]);
    S.noeud(x, y1); S.noeud(x, y2);
  }

  function planHacheur(P){
    const S = constructeur(), rev = P.cel === 'rev', yt = 36, yb = 172, ym = 104, xs = 34, xk = 152;
    S.cmp('srcE', 'src', [xs, yb], [xs, yt]);
    S.fil('ft', [xs, yt], [xk, yt]);
    bras(S, xk, yt, ym, 'kh', 'Th', 'Dh', e => e.cmd, rev, true);
    if(rev) bras(S, xk, ym, yb, 'kb', 'Tb', 'Db', e => !e.cmd, true, true);
    else S.cmp('diode', 'Db', [xk, yb], [xk, ym]);
    S.fil('ch', [xk, ym], [180, ym]);
    charge(S, P, true, 180, ym, 292, ym);
    S.fil('ch', [292, ym], [306, ym], [306, yb], [xk, yb]);
    S.fil('fb', [xk, yb], [xs, yb]);
    S.noeud(xk, ym); S.noeud(xk, yb);
    S.lab(rev ? 'T_1' : 'T', xk + 10, (yt + ym) / 2, 'left');
    S.lab(rev ? 'T_2' : 'D', xk + 10, (ym + yb) / 2, 'left');
    if(rev){ S.lab('D_1', xk - 34, (yt + ym) / 2, 'right'); S.lab('D_2', xk - 34, (ym + yb) / 2, 'right'); }
    S.fleche([12, yb - 24], [12, yt + 26], 'u'); S.lab('E', 12, yt + 12, 'center', 'u');
    S.fleche([56, yt - 11], [100, yt - 11], 'i'); S.lab('i_e', 78, yt - 24, 'center', 'i');
    S.fleche([236, yb - 12], [236, ym + 16], 'u'); S.lab('u', 244, (ym + yb) / 2 + 2, 'left', 'u');
    S.fleche([306, ym + 14], [306, ym + 44], 'i'); S.lab('i', 297, ym + 30, 'right', 'i');
    S.chemins = st => {
      const s = new Set(st === '0' ? [] : ['ch']);
      if(st === 'T' || st === 'T₁') ['src', 'ft', 'kh', 'Th', 'fb'].forEach(x => s.add(x));
      if(st === 'D₁') ['src', 'ft', 'kh', 'Dh', 'fb'].forEach(x => s.add(x));
      if(st === 'D' || st === 'D₂') ['kb', 'Db'].forEach(x => s.add(x));
      if(st === 'T₂') ['kb', 'Tb'].forEach(x => s.add(x));
      return s;
    };
    return S;
  }

  function planOnduleur(P){
    const S = constructeur(), yt = 36, yb = 172, ym = 104, xs = 30, xa = 120, xb = 252;
    S.cmp('srcE', 'src', [xs, yb], [xs, yt]);
    S.fil('tA', [xs, yt], [xa, yt]); S.fil('tB', [xa, yt], [xb, yt]);
    S.fil('bA', [xs, yb], [xa, yb]); S.fil('bB', [xa, yb], [xb, yb]);
    bras(S, xa, yt, ym, 'kAh', 'TAh', 'DAh', e => e.pos, true, true);
    bras(S, xa, ym, yb, 'kAb', 'TAb', 'DAb', e => !e.pos, true, true);
    bras(S, xb, yt, ym, 'kBh', 'TBh', 'DBh', e => !e.pos, true, true);
    bras(S, xb, ym, yb, 'kBb', 'TBb', 'DBb', e => e.pos, true, true);
    charge(S, P, false, xa, ym, xb, ym);
    [[xa, yt], [xa, yb], [xa, ym], [xb, ym]].forEach(p => S.noeud(p[0], p[1]));
    S.lab('A', xa - 8, ym - 10, 'right'); S.lab('B', xb + 8, ym - 10, 'left');
    S.lab('T_1', xa + 10, (yt + ym) / 2, 'left'); S.lab('T_1′', xa + 10, (ym + yb) / 2, 'left');
    S.lab('T_2', xb + 10, (yt + ym) / 2, 'left'); S.lab('T_2′', xb + 10, (ym + yb) / 2, 'left');
    S.lab('D_1', xa - 34, (yt + ym) / 2, 'right'); S.lab('D_1′', xa - 34, (ym + yb) / 2, 'right');
    S.lab('D_2', xb - 34, (yt + ym) / 2, 'right'); S.lab('D_2′', xb - 34, (ym + yb) / 2, 'right');
    S.fleche([12, yb - 24], [12, yt + 26], 'u'); S.lab('E', 12, yt + 12, 'center', 'u');
    S.fleche([50, yt - 11], [92, yt - 11], 'i'); S.lab('i_e', 71, yt - 24, 'center', 'i');
    S.fleche([178, ym + 20], [150, ym + 20], 'u'); S.lab('u', 186, ym + 21, 'left', 'u');
    S.fleche([122, ym], [141, ym], 'i'); S.lab('i', 131, ym - 13, 'center', 'i');
    S.chemins = st => {
      const m = {
        'T₁ T₂′': ['src', 'tA', 'kAh', 'TAh', 'ch', 'kBb', 'TBb', 'bB', 'bA'],
        'D₁ D₂′': ['src', 'tA', 'kAh', 'DAh', 'ch', 'kBb', 'DBb', 'bB', 'bA'],
        'T₁′ T₂': ['src', 'tA', 'tB', 'kBh', 'TBh', 'ch', 'kAb', 'TAb', 'bA'],
        'D₁′ D₂': ['src', 'tA', 'tB', 'kBh', 'DBh', 'ch', 'kAb', 'DAb', 'bA']
      };
      return new Set(m[st] || []);
    };
    return S;
  }

  function planRedresseur(P){
    const S = constructeur(), yt = 36, yb = 172, ym = 104, xl = 272;
    if(P.mont === 'pd2'){
      const xa = 96, xb = 208;
      S.cmp('diode', 'D1', [xa, ym], [xa, yt]); S.cmp('diode', 'D1p', [xa, yb], [xa, ym]);
      S.cmp('diode', 'D2', [xb, ym], [xb, yt]); S.cmp('diode', 'D2p', [xb, yb], [xb, ym]);
      S.fil('tA', [xa, yt], [xb, yt]); S.fil('tB', [xb, yt], [xl, yt]);
      S.fil('bA', [xa, yb], [xb, yb]); S.fil('bB', [xb, yb], [xl, yb]);
      S.fil('fA', [xa, ym], [132, ym]); S.cmp('srcV', 'src', [132, ym], [172, ym]); S.fil('fB', [172, ym], [xb, ym]);
      [[xa, ym], [xb, ym], [xb, yt], [xb, yb]].forEach(p => S.noeud(p[0], p[1]));
      S.lab('D_1', xa - 10, (yt + ym) / 2, 'right'); S.lab('D_1′', xa - 10, (ym + yb) / 2, 'right');
      S.lab('D_2', xb + 10, (yt + ym) / 2, 'left'); S.lab('D_2′', xb + 10, (ym + yb) / 2, 'left');
      S.lab('A', xa - 9, ym, 'right'); S.lab('B', xb + 9, ym, 'left');
      S.fleche([168, ym + 18], [136, ym + 18], 'u'); S.lab('v', 152, ym + 31, 'center', 'u');
      S.fleche([126, ym - 10], [104, ym - 10], 'i'); S.lab('i_e', 115, ym - 23, 'center', 'i');
      S.chemins = st => new Set(st === 'D₁ D₂′' ? ['src', 'fA', 'D1', 'tA', 'tB', 'ch', 'bB', 'D2p', 'fB'] : st === 'D₂ D₁′' ? ['src', 'fB', 'D2', 'tB', 'ch', 'bB', 'bA', 'D1p', 'fA'] : []);
    } else {
      const xs = 40;
      S.cmp('srcV', 'src', [xs, yb], [xs, yt]);
      S.fil('ch', [xs, yt], [120, yt]); S.cmp('diode', 'D', [120, yt], [176, yt]); S.fil('ch', [176, yt], [xl, yt]);
      S.fil('ch', [xl, yb], [xs, yb]);
      S.lab('D', 148, yt - 17);
      S.fleche([16, yb - 24], [16, yt + 26], 'u'); S.lab('v', 16, yt + 12, 'center', 'u');
      S.chemins = st => new Set(st === 'D' ? ['src', 'ch', 'D'] : []);
    }
    S.fil('ch', [xl, yt], [xl, 50]); charge(S, P, false, xl, 50, xl, 158); S.fil('ch', [xl, 158], [xl, yb]);
    S.fleche([294, yb - 14], [294, yt + 14], 'u'); S.lab('u_s', 301, ym, 'left', 'u');
    S.fleche([226, yt - 10], [254, yt - 10], 'i'); S.lab('i', 240, yt - 23, 'center', 'i');
    return S;
  }

  // dessin d'un composant de a vers b (repère local : axe x le long du composant)
  function composant(ctx, C, chap, it, actif, ferme, X, Y, k){
    const x1 = X(it.a[0]), y1 = Y(it.a[1]), x2 = X(it.b[0]), y2 = Y(it.b[1]);
    const len = Math.hypot(x2 - x1, y2 - y1), c = len / 2, semi = it.t === 'diode' || it.t === 'inter';
    // diode passante en ambre (comme dans la bande des interrupteurs passants), le reste du chemin à l'encre du chapitre
    const col = actif ? (it.t === 'diode' ? C.amber : chap) : semi ? C.muted : C.ink, lw = actif ? 2.6 : 1.5;
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
    ctx.strokeStyle = col; ctx.lineWidth = lw;
    const lead = (a, b) => { if(b > a){ ctx.beginPath(); ctx.moveTo(a, 0); ctx.lineTo(b, 0); ctx.stroke(); } };
    if(it.t === 'diode'){
      const s = 7 * k; lead(0, c - s); lead(c + s, len);
      ctx.beginPath(); ctx.moveTo(c - s, -s); ctx.lineTo(c - s, s); ctx.lineTo(c + s, 0); ctx.closePath();
      ctx.fillStyle = actif ? col : C.paper; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c + s, -s * 1.1); ctx.lineTo(c + s, s * 1.1); ctx.stroke();
    } else if(it.t === 'inter'){
      const s = 9 * k, r = 2.6 * k; lead(0, c - s); lead(c + s, len);
      ctx.beginPath(); ctx.moveTo(c - s, 0); if(ferme) ctx.lineTo(c + s, 0); else ctx.lineTo(c + s * 0.75, -s * 1.05); ctx.stroke();
      ctx.fillStyle = C.paper; [c - s, c + s].forEach(x => { ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); ctx.fill(); ctx.stroke(); });
    } else if(it.t === 'R'){
      const s = 11 * k; lead(0, c - s); lead(c + s, len);
      ctx.fillStyle = C.paper; ctx.fillRect(c - s, -5 * k, 2 * s, 10 * k); ctx.strokeRect(c - s, -5 * k, 2 * s, 10 * k);
    } else if(it.t === 'L'){
      const r = 4.5 * k, s = 3 * r; lead(0, c - s); lead(c + s, len);
      ctx.beginPath(); for(let j = 0; j < 3; j++) ctx.arc(c - s + r + 2 * r * j, 0, r, Math.PI, 0); ctx.stroke();
    } else {
      // source de tension (E, f.é.m.) : cercle traversé par le fil ; source alternative : « ~ »
      const r = (it.t === 'fem' ? 9 : 11) * k; lead(0, c - r); lead(c + r, len);
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(c, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
      if(it.t !== 'srcV'){ ctx.beginPath(); ctx.moveTo(c - r, 0); ctx.lineTo(c + r, 0); ctx.stroke(); }
    }
    ctx.restore();
    if(it.t === 'srcV'){
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, s = 6 * k;
      ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
      for(let j = 0; j <= 24; j++){ const u = j / 24; const x = cx - s + 2 * s * u, y = cy - 0.6 * s * Math.sin(TAU * u); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
  }

  function schema(T, b, S, e){
    const { ctx, C } = T, chap = T.chap, sx = b.l / 320, sy = b.h / 190, k = Math.max(0.72, Math.min(1.15, Math.min(sx, sy)));
    const X = x => b.x + x * sx, Y = y => b.y + y * sy, act = S.chemins(e.st);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [false, true].forEach(passe => S.items.forEach(it => {
      if(it.t !== 'fil' || act.has(it.n) !== passe) return;
      ctx.strokeStyle = passe ? chap : C.ink; ctx.lineWidth = passe ? 2.8 : 1.4;
      ctx.beginPath(); it.pts.forEach((p, j) => j ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke();
    }));
    S.items.forEach(it => { if(it.t !== 'fil') composant(ctx, C, chap, it, act.has(it.n), it.ferme ? it.ferme(e) : false, X, Y, k); });
    S.noeuds.forEach(p => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 2.6, 0, TAU); ctx.fill(); });
    S.fleches.forEach(f => I.fleche(ctx, X(f.a[0]), Y(f.a[1]), X(f.b[0]), Y(f.b[1]), f.c === 'i' ? C.accent : C.accent2, 1.6, 8));
    ctx.textBaseline = 'middle';
    S.labels.forEach(l => { ctx.fillStyle = l.c === 'i' ? C.accent : l.c === 'u' ? C.accent2 : C.ink; ctx.textAlign = l.al || 'center'; grandeur(ctx, l.s, X(l.x), Y(l.y), 16); });
    ctx.restore();
  }

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cvs-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'hacheur', horloge = 0.3;
    const P = {}, chMode = { hacheur: 'rle', onduleur: 'rl', redresseur: 'rl' };
    const CTRL = {
      hacheur: ['cel', 'E', 'al', 'fd', 'ch', 'Rh', 'Lh', 'Em', 'anim', 'inst'],
      onduleur: ['cmd', 'E', 'fo', 'm', 'N', 'ch', 'Ro', 'Lo', 'anim', 'inst'],
      redresseur: ['mont', 'ch', 'Rr', 'Lr', 'anim', 'inst']
    };
    const TOUS = ['cel', 'cmd', 'mont', 'E', 'al', 'fd', 'fo', 'm', 'N', 'ch', 'Rh', 'Lh', 'Ro', 'Lo', 'Rr', 'Lr', 'Em', 'anim', 'inst'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      const v = (k, s) => { const e = $(k + '-val'); if(e) e.textContent = s; };
      v('E', nb(P.E, 0) + ' V'); v('al', nb(P.al, 2)); v('fd', nb(P.fd, 1) + ' kHz'); v('fo', nb(P.fo, 0) + ' Hz'); v('m', nb(P.m, 2));
      v('N', nb(P.N, 0) + ' f, soit ' + nb(P.N * P.fo / 1000, 2) + ' kHz'); v('Rh', nb(P.Rh, 1) + ' Ω'); v('Lh', nb(P.Lh, 1) + ' mH');
      v('Ro', nb(P.Ro, 1) + ' Ω'); v('Lo', nb(P.Lo, 0) + ' mH'); v('Rr', nb(P.Rr, 0) + ' Ω'); v('Lr', nb(P.Lr, 0) + ' mH'); v('Em', nb(P.Em, 0) + ' V');
      v('anim', P.anim ? 'oui' : 'non'); v('inst', nb(P.inst, 0) + ' % de la fenêtre');
    }
    function visibles(){
      const vis = c => CTRL[mode].includes(c) && !(/^L[hor]$/.test(c) && P.ch === 'r') && !(c === 'Em' && P.ch !== 'rle') && !((c === 'm' || c === 'N') && P.cmd !== 'mli') && !(c === 'inst' && P.anim);
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = vis(c) ? '' : 'none'; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    // légende sur la ligne du titre, calée à droite
    function legende(ctx, C, xd, y, items){
      ctx.font = '12px ' + POL;
      const ls = items.map(([lib]) => ctx.measureText(lib).width), w = ls.reduce((s, l) => s + l + 36, -12);
      let x = xd - w;
      items.forEach(([lib, c, tiret], j) => {
        if(c === 'bloc'){ ctx.fillStyle = tiret; ctx.globalAlpha = 0.25; ctx.fillRect(x, y - 6, 20, 12); ctx.globalAlpha = 1; }
        else if(tiret === 'halo'){ ctx.globalAlpha = 0.4; ligne(ctx, [[x, y], [x + 20, y]], c, 7); ctx.globalAlpha = 1; }
        else ligne(ctx, [[x, y], [x + 20, y]], c, 2.2, tiret ? [5, 3] : null);
        ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '12px ' + POL; ctx.fillText(lib, x + 24, y); x += ls[j] + 36;
      });
    }
    // axe vertical serré sur [lo, hi] (pas d'arrondi des bornes : la courbe occupe tout le cadre),
    // graduations aux multiples d'un pas « rond » (1, 2 ou 5 × 10^k), espacées d'au moins 18 px
    function axeY(T, g, G, lo, hi, cible){
      const { ctx, C } = T;
      const brut = (hi - lo) / cible, p = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / p, ROND = [1, 2, 5, 10, 20, 50];
      let j = r < 1.5 ? 0 : r < 3 ? 1 : r < 7 ? 2 : 3;
      while(j < 5 && g.h * ROND[j] * p / (hi - lo) < 18) j++;
      const pas = ROND[j] * p, d = pas >= 1 ? 0 : Math.ceil(-Math.log10(pas) - 1e-9);
      ctx.save(); ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for(let k = Math.ceil(lo / pas - 1e-9); k * pas <= hi + 1e-9; k++){
        const py = G.Y(k * pas);
        ctx.strokeStyle = k === 0 ? C.muted : C.grid; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(g.x, py); ctx.lineTo(g.x + g.l, py); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.fillText(k ? fx(k * pas, d) : '0', g.x - 5, py);
      }
      ctx.restore();
    }
    const uniteT = win => win < 1.5e-3 ? { k: 1e6, u: 'µs' } : { k: 1e3, u: 'ms' };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 560;
      const M = mode === 'hacheur' ? hacheur(P) : mode === 'onduleur' ? onduleur(P) : redresseur(P);
      const S = mode === 'hacheur' ? planHacheur(P) : mode === 'onduleur' ? planOnduleur(P) : planRedresseur(P);
      const st = mesures(M), U = uniteT(M.win), tc = (P.anim ? horloge : P.inst / 100) * M.win, e = M.ev(tc);
      const fT = t => { const v = t * U.k; return fx(v, v < 9.95 ? 1 : 0) + ' ' + U.u; };

      // --- schéma (en haut) et, sur grand écran, état à l'instant observé ---
      const sh = compact ? Math.max(112, Math.min(150, H * 0.3)) : 204;
      const bs = compact ? { x: 4, y: 2, l: W - 8, h: sh - 4 } : { x: 6, y: 4, l: Math.min(W * 0.58, 420), h: sh - 8 };
      schema(T, bs, S, e);
      const px = bs.x + bs.l + 18, pl = W - px - 10;
      if(!compact && pl >= 150) panneau(T, px, 22, pl, M, e, fT(tc));

      // --- chronogrammes ---
      const gx = compact ? 44 : 56, gl = W - gx - 12, hB = compact ? 22 : 26, y1 = sh + 22, esp = 26, espB = 22;
      const dispo = H - y1 - esp - espB - hB - 22, h1 = dispo * 0.5, h2 = dispo - h1;
      const g1 = { x: gx, y: y1, l: gl, h: h1 }, g2 = { x: gx, y: y1 + h1 + esp, l: gl, h: h2 }, gb = { x: gx, y: g2.y + h2 + espB, l: gl, h: hB };
      const n = Math.min(2400, Math.round(gl * 2)), ech = (fn, G) => { const p = []; for(let k = 0; k <= n; k++){ const t = M.win * k / n; p.push([G.X(t), G.Y(fn(t))]); } return p; };

      // tensions
      const uLo = mode === 'hacheur' ? -0.08 * M.E : mode === 'onduleur' ? -1.12 * M.E : -1.1 * M.Vm, uHi = mode === 'hacheur' ? 1.1 * M.E : mode === 'onduleur' ? 1.12 * M.E : 1.1 * M.Vm;

      const titreU = mode === 'redresseur' ? (compact ? 'tensions (V)' : 'tension redressée et tension du réseau (V)') : compact ? 'tension u (V)' : mode === 'onduleur' ? 'tension u = vA − vB (V)' : 'tension de sortie u (V)';
      const G1 = I.graphe(T, g1, { xmin: 0, xmax: M.win, ymin: uLo, ymax: uHi, nx: 4, ny: 1, fmtX: null, fmtY: null, titreY: titreU });
      axeY(T, g1, G1, uLo, uHi, compact ? 4 : 5);
      ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y - 2, g1.l, g1.h + 4); ctx.clip();
      if(mode === 'redresseur') ligne(ctx, ech(t => M.ev(t).v, G1), C.muted, 1.2, [5, 4]);
      const glis = mode === 'onduleur' && M.mli;
      if(glis) ligne(ctx, ech(t => P.m * M.E * Math.sin(TAU * t / M.Tp), G1), C.green, 1.8, [6, 4]);
      if(M.segs){ const pts = [], nP = Math.round(M.win / M.per); for(let p = 0; p < nP; p++) M.segs.forEach(q => { const a = p * M.per + q.t0; pts.push([G1.X(a), G1.Y(q.u)], [G1.X(a + q.d), G1.Y(q.u)]); }); ligne(ctx, pts, T.chap, mode === 'onduleur' && M.mli ? 1.4 : 2.4); }
      else ligne(ctx, ech(t => M.ev(t).u, G1), T.chap, 2.4);
      if(!glis) ligne(ctx, [[g1.x, G1.Y(st.mu)], [g1.x + g1.l, G1.Y(st.mu)]], C.green, 1.6, [6, 4]);
      ctx.restore();
      legende(ctx, C, g1.x + g1.l, g1.y - 12, mode === 'redresseur' ? [[compact ? 'us' : 'redressée us', T.chap], ['v', C.muted, true], ['moyenne', C.green, true]]
        : glis ? [['u', T.chap], [compact ? 'glissante' : 'moyenne glissante', C.green, true]] : [['u', T.chap], ['moyenne', C.green, true]]);

      // courants
      let lo = Math.min(0, st.imin, st.iemin), hi = Math.max(0, st.imax, st.iemax);
      if(mode === 'onduleur'){ const a = Math.max(-lo, hi); lo = -a; hi = a; }
      const mg = 0.1 * (hi - lo || 1), iLo = lo < -1e-9 ? lo - mg : -0.06 * (hi + mg), iHi = hi + mg;
      const G2 = I.graphe(T, g2, { xmin: 0, xmax: M.win, ymin: iLo, ymax: iHi, nx: 4, ny: 1, fmtX: null, fmtY: null, titreY: 'courants (A)' });
      axeY(T, g2, G2, iLo, iHi, compact ? 3 : 4);
      ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y - 2, g2.l, g2.h + 4); ctx.clip();
      ctx.globalAlpha = 0.4; ligne(ctx, ech(t => M.ev(t).ie, G2), C.accent2, glis ? 4 : 7); ctx.globalAlpha = 1;
      ligne(ctx, ech(t => M.ev(t).i, G2), C.accent, 2.2);
      if(mode !== 'onduleur') ligne(ctx, [[g2.x, G2.Y(st.mi)], [g2.x + g2.l, G2.Y(st.mi)]], C.green, 1.4, [6, 4]);
      ctx.restore();
      const nomS = mode === 'redresseur' ? 'réseau' : 'source';
      legende(ctx, C, g2.x + g2.l, g2.y - 12, mode === 'onduleur' ? [['charge i', C.accent], [nomS, C.accent2, 'halo']] : [['charge i', C.accent], [nomS, C.accent2, 'halo'], ['moyenne', C.green, true]]);

      // bande des interrupteurs passants
      ctx.font = '13px ' + POL; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText(compact ? 'passants' : 'interrupteurs passants', gb.x, gb.y - 5);
      legende(ctx, C, gb.x + gb.l, gb.y - 11, mode === 'redresseur' ? [['diode', 'bloc', C.amber]] : [['transistor', 'bloc', T.chap], ['diode', 'bloc', C.amber]]);
      const nB = Math.max(60, Math.round(gl)), runs = [];
      for(let k = 0; k < nB; k++){ const s = M.ev((k + 0.5) / nB * M.win).st, r = runs[runs.length - 1]; if(r && r.st === s) r.k1 = k + 1; else runs.push({ st: s, k0: k, k1: k + 1 }); }
      ctx.save();
      runs.forEach(r => {
        const x0 = gb.x + gb.l * r.k0 / nB, x1 = gb.x + gb.l * r.k1 / nB, tr = r.st[0] === 'T', di = r.st[0] === 'D';
        if(tr || di){ ctx.fillStyle = tr ? T.chap : C.amber; ctx.globalAlpha = 0.25; ctx.fillRect(x0, gb.y, x1 - x0, gb.h); ctx.globalAlpha = 1; }
        const lab = r.st === '0' ? 'aucun' : r.st; ctx.font = '12px ' + POL;
        if(x1 - x0 > ctx.measureText(lab).width + 8){ ctx.fillStyle = r.st === '0' ? C.muted : C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, (x0 + x1) / 2, gb.y + gb.h / 2 + 1); }
      });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(gb.x + 0.5, gb.y + 0.5, gb.l, gb.h);
      ctx.restore();
      // axe des temps, sous la bande
      ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted; ctx.textBaseline = 'top';
      const dT = M.win * U.k / 4 < 5 ? 1 : 0;
      for(let k = 0; k <= 4; k++){ const t = M.win * k / 4; ctx.textAlign = k === 0 ? 'left' : k === 4 ? 'right' : 'center'; ctx.fillText(fx(t * U.k, dT) + (k === 4 ? ' ' + U.u : ''), gb.x + gb.l * k / 4, gb.y + gb.h + 4); }

      // instant observé : trait sur les trois cadres, points sur les courbes
      const xc = G1.X(tc);
      [[g1.y, g1.y + g1.h], [g2.y, g2.y + g2.h], [gb.y, gb.y + gb.h]].forEach(([a, b]) => ligne(ctx, [[xc, a], [xc, b]], C.ink, 1.2, [3, 3]));
      [[G1.Y(e.u), T.chap], [G2.Y(e.i), C.accent]].forEach(([y, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(xc, y, 4.5, 0, TAU); ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 1.5; ctx.stroke(); });

      textes(M, st);
      dessiner.etat = { mode, mu: st.mu, mi: st.mi, U: st.U, Ie: st.Ie, disc: !!M.disc };
    }

    // état du circuit à l'instant observé (grand écran)
    function panneau(T, x, y, l, M, e, tTxt){
      const { ctx, C } = T; let yy = y;
      const para = (s, col, gras) => {
        ctx.font = (gras ? '600 ' : '') + '13px ' + POL; ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        let lgn = ''; s.split(' ').forEach(m => { const essai = lgn ? lgn + ' ' + m : m; if(ctx.measureText(essai).width > l && lgn){ ctx.fillText(lgn, x, yy); yy += 18; lgn = m; } else lgn = essai; });
        if(lgn){ ctx.fillText(lgn, x, yy); yy += 18; }
      };
      const val = (spec, txt) => { ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const w = grandeur(ctx, spec, x, yy, 16); ctx.font = '14px ' + POL; ctx.fillText(' = ' + txt, x + w, yy); yy += 22; };
      para('Instant observé : t = ' + tTxt, C.muted); yy += 4;
      if(mode === 'redresseur'){ val('v', fU(e.v)); val('u_s', fU(e.u)); val('i', fI(e.i)); if(M.pd2) val('i_e', fI(e.ie)); }
      else { val('u', fU(e.u)); val('i', fI(e.i)); val('i_e', fI(e.ie)); }
      yy += 2;
      para(e.st === '0' ? 'Aucun interrupteur ne conduit.' : 'Conduisent : ' + e.st.replace(' ', ' et ') + '.', e.st === '0' ? C.muted : T.chap, true);
      let s;
      if(mode === 'redresseur'){
        const p = e.v * e.ie;
        s = e.st === '0' ? 'Courant nul : la charge est isolée du réseau.' : p >= 0 ? 'Le réseau fournit ' + fP(p) + '.' : 'v < 0 : la bobine rend ' + fP(-p) + ' au réseau.';
      } else {
        const p = M.E * e.ie;
        if(e.st === '0') s = mode === 'hacheur' && M.Em > 0 ? 'Courant nul : les deux interrupteurs sont ouverts, u = Em.' : 'Courant nul.';
        else if(Math.abs(e.ie) < 1e-9) s = 'Roue libre : la source ne débite pas, le courant de la charge passe par ' + e.st + '.';
        else s = p > 0 ? 'La source fournit ' + fP(p) + '.' : 'L\'énergie remonte vers la source : ' + fP(-p) + '.';
      }
      para(s, C.ink);
    }

    function textes(M, st){
      if(mode === 'hacheur'){
        const aE = P.al * M.E, rev = M.rev, L = M.L;
        if(M.nul) badge('Em ≥ E : aucun courant ne peut circuler dans un hacheur série, la diode et le transistor restent bloqués', 'critique');
        else if(M.disc) badge('Conduction discontinue : le courant s\'annule avant la fin de la période, les deux interrupteurs sont ouverts et u = Em ; ⟨u⟩ dépasse αE', 'critique');
        else if(rev && st.imax < 0) badge('Courant négatif : T₂ et D₁ travaillent, l\'énergie remonte vers la source (freinage, quadrant Q4)');
        else if(rev && st.imin < 0) badge('Le courant change de signe dans la période : T₁, D₁, T₂ et D₂ conduisent tour à tour');
        else if(P.ch === 'r') badge('Charge résistive : le courant suit la tension en créneaux ; ⟨u⟩ = αE');
        else badge('Conduction continue : ⟨u⟩ = αE ; la fréquence de découpage ne règle que l\'ondulation du courant');
        const th = L > 0 ? P.al * (1 - P.al) * M.E / (L * P.fd * 1e3) : 0;
        info([
          ['Tension moyenne ⟨u⟩ (αE = ' + fU(aE) + ')', fU(st.mu)],
          ['Courant moyen ⟨i⟩ ; efficace I', fI(st.mi) + ' ; ' + fI(st.Ie)],
          ['Ondulation du courant Δi', L > 0 ? fI(st.imax - st.imin) + (M.disc ? ' (conduction discontinue)' : ' (formule : ' + fI(th) + ')') : 'créneaux de 0 à E/R'],
          ['Courant moyen fourni par la source', fI(st.mie)],
          ['Puissance fournie par la source ; reçue par la charge', fP(M.E * st.mie) + ' ; ' + fP(st.mui)]
        ]);
      } else if(mode === 'onduleur'){
        if(!M.mli) badge(M.L > 0 ? 'Pleine onde : u = ±E, valeur efficace E ; après chaque basculement, les diodes conduisent tant que le courant n\'a pas changé de signe' : 'Pleine onde sur charge résistive : le courant suit u, les diodes ne conduisent jamais');
        else badge(M.L > 0 ? 'MLI : la moyenne glissante de u suit mE sin ωt ; l\'inductance filtre le découpage, le courant est presque sinusoïdal' : 'MLI sur charge résistive : le courant reste découpé ; il faut une inductance pour le lisser', M.L > 0 ? '' : 'critique');
        const I0 = M.segs.length === 2 ? M.segs[1].i0 : 0, tD = M.L > 0 && I0 > 0 ? (M.L / M.R) * Math.log(1 + M.R * I0 / M.E) : 0;
        info(!M.mli ? [
          ['Tension efficace U (= E)', fU(st.U)],
          ['Courant au basculement I₀', fI(I0)],
          ['Courant efficace I', fI(st.Ie)],
          ['Conduction des diodes, par demi-période', M.L > 0 ? fx(tD * 1e3, 2) + ' ms' : 'aucune (charge R)'],
          ['Puissance reçue par R ; fournie par E', fP(M.R * st.Ie * st.Ie) + ' ; ' + fP(M.E * st.mie)]
        ] : [
          ['Moyenne glissante de u : amplitude mE', fU(P.m * M.E)],
          ['Fréquence de découpage', fx(P.N * P.fo / 1000, 2) + ' kHz'],
          ['Courant efficace I', fI(st.Ie)],
          ['Courant crête', fI(Math.max(st.imax, -st.imin))],
          ['Puissance reçue par R ; fournie par E', fP(M.R * st.Ie * st.Ie) + ' ; ' + fP(M.E * st.mie)]
        ]);
      } else {
        const theo = M.pd2 ? 2 * M.Vm / Math.PI : M.L > 0 ? M.Vm / TAU * (1 - Math.cos(M.w * M.tb)) : M.Vm / Math.PI;
        if(M.pd2) badge('Pont PD2 : la tension redressée vaut |v| tant que le courant circule ; valeur moyenne 2V√2/π, ni réglable ni réversible');
        else if(M.L > 0) badge('Une diode sur charge R-L : la bobine prolonge la conduction au-delà de π, la tension redressée devient négative et sa moyenne baisse', 'critique');
        else badge('Une diode sur charge résistive : seules les alternances positives passent, valeur moyenne V√2/π');
        const beta = M.w * M.tb * 180 / Math.PI;
        info([
          ['Valeur moyenne ⟨us⟩ (théorie : ' + fU(theo) + ')', fU(st.mu)],
          ['Valeur efficace de us', fU(st.U)],
          ['Courant moyen ⟨i⟩ = ⟨us⟩/R', fI(st.mi)],
          M.pd2 ? ['Ondulation du courant Δi', fI(st.imax - st.imin)] : ['Fin de conduction de la diode β', fx(beta, 0) + '°' + (M.L > 0 ? ' (> 180°)' : '')],
          ['Diodes : courant moyen ; tension inverse maximale', fI(M.pd2 ? st.mi / 2 : st.mi) + ' ; ' + fU(M.Vm)]
        ]);
      }
    }
    window.drawCvs = dessiner;

    function choisirMode(m){
      mode = m;
      const sel = $('ch'), o = sel.querySelector('option[value="rle"]');
      o.disabled = o.hidden = m !== 'hacheur';
      sel.value = chMode[m];
    }
    document.querySelectorAll('#cvs-simu [data-cvs-mode]').forEach(b => b.addEventListener('click', () => {
      choisirMode(b.dataset.cvsMode);
      document.querySelectorAll('#cvs-simu [data-cvs-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#cvs-simu .sim-controls input, #cvs-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', () => {
      if(inp.id === 'cvs-ch') chMode[mode] = inp.value;
      dessiner(); if(P.anim) I.relancer();
    }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    // temps ralenti : la fenêtre est parcourue en 6 s, quelle que soit la fréquence
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { horloge = (horloge + dt / 6) % 1; dessiner(); } });
    choisirMode('hacheur');
    lire();
  })();
})();
