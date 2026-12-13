/* ===== Régime continu, 1ʳᵉ année (regimecontinu, préfixe rco) =====
   Schéma interactif du cours (§7 : source réelle de Thévenin, point de fonctionnement avec une
   résistance de charge réglable, puissance reçue maximale pour R = r) et simulateur « Circuits en
   régime continu » : deux sources et trois résistances résolues par les lois de Kirchhoff (porteurs
   animés, bilan de puissance), pont diviseur chargé (générateur de Thévenin vu de la charge, tension
   en charge selon la résistance de charge), mesure d'une résistance en montage amont ou aval
   (erreurs dues aux appareils). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  I.figure('rco-thevenin', {
    titre: 'Source réelle : point de fonctionnement et puissance reçue par la charge',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [{ id: 'R', lib: 'Résistance de charge R', min: 1, max: 100, pas: 1, val: 20, fmt: v => nb(v, 0) + ' Ω' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, E = 6, r = 10, R = P.R, i = E / (R + r), u = R * i, Pw = u * i;
      // caractéristiques u(i) : source u = E − r i ; charge u = R i ; à droite, puissance P(R)
      const g1 = N ? { x0: 40, x1: f.W - 14, y0: 200, y1: 70 } : { x0: 46, x1: 300, y0: f.H - 30, y1: 70 }, g2 = N ? { x0: 40, x1: f.W - 14, y0: f.H - 26, y1: 240 } : { x0: 350, x1: f.W - 14, y0: f.H - 30, y1: 70 };
      const X1 = a => g1.x0 + (g1.x1 - g1.x0) * a / 0.65, Y1 = v => g1.y0 - (g1.y0 - g1.y1) * v / 6.6;
      el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x1, y2: g1.y0, class: 'sk-axis' }); el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x0, y2: g1.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g1.x1, g1.y0 - 6, 'i (A)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g1.x0 + 6, g1.y1 - 8, 'u (V)', { class: 'lab-muted' });
      el('line', { x1: X1(0), y1: Y1(E), x2: X1(0.6), y2: Y1(0), class: 'sk-accent', 'stroke-width': 2.4 });
      const im = Math.min(0.65, 6.6 / R); el('line', { x1: X1(0), y1: Y1(0), x2: X1(im), y2: Y1(R * im), class: 'sk-green', 'stroke-width': 2.4 });
      el('circle', { cx: X1(i), cy: Y1(u), r: 5.5, class: 'fl-ink' });
      const X2 = v => g2.x0 + (g2.x1 - g2.x0) * v / 100, Y2 = p => g2.y0 - (g2.y0 - g2.y1) * p / 1;
      el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x1, y2: g2.y0, class: 'sk-axis' }); el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x0, y2: g2.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g2.x1, g2.y0 - 6, 'R (Ω)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g2.x0 + 6, g2.y1 - 8, 'puissance reçue (W)', { class: 'lab-muted' });
      const q = []; for(let k = 1; k <= 200; k++){ const RR = 100 * k / 200; q.push([X2(RR), Y2(RR * (E / (RR + r)) ** 2)]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('line', { x1: X2(r), y1: g2.y0, x2: X2(r), y2: Y2(E * E / (4 * r)), class: 'sk-dash' });
      el('circle', { cx: X2(R), cy: Y2(Pw), r: 5.5, class: 'fl-accent' });
      texte(f.svg, 12, 22, (N ? '' : 'point de fonctionnement : ') + 'i = ' + nb(i, 3) + ' A, u = ' + nb(u, 2) + ' V ; P = ' + nb(Pw, 3) + ' W', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'maximum 0,9 W pour R = r = 10 Ω' : 'E = 6 V, r = 10 Ω : puissance maximale E²/(4r) = 0,9 W pour R = r', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('rco-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'mailles', K = null;
    const P = {}, phase = [0, 0, 0], PAS = 22;
    const CTRL = { mailles: ['E1', 'E2', 'R1', 'R2', 'R3', 'anim'], diviseur: ['dE', 'dR1', 'dR2', 'dRL'], mesure: ['mR', 'mRA', 'mRV', 'aval'] };
    const TOUS = [].concat(CTRL.mailles, CTRL.diviseur, CTRL.mesure);
    // valeurs normalisées 1-2-5 : charges de 10 Ω à 10 MΩ, résistances mesurées de 1 Ω à 10 MΩ
    const serie = (d0, n) => { const l = []; for(let k = 0; k < n; k++) l.push([1, 2, 5][k % 3] * Math.pow(10, d0 + Math.floor(k / 3))); return l; };
    const CHARGES = serie(1, 19), MESUREES = serie(0, 22);
    const SANS = '"Source Sans 3", system-ui, sans-serif', SERIF = '"Source Serif 4", Georgia, serif', LETTRE = /[A-Za-zα-ωΑ-Ω]/;
    const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const puiss = e => e === 0 ? '1' : e === 1 ? '10' : '10' + String(e).split('').map(c => EXP[c]).join('');
    const OHMS = ['1 Ω', '10 Ω', '100 Ω', '1 kΩ', '10 kΩ', '100 kΩ', '1 MΩ', '10 MΩ'];

    /* ---------- nombres ---------- */
    // valeur avec préfixe (M, k, m, µ, n) et cs chiffres significatifs : fmt(0.0016667, 'A') → « 1,67 mA »
    const PREF = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n']];
    function fmt(x, u, cs){
      cs = cs || 3;
      if(!isFinite(x)) return '∞';
      if(Math.abs(x) < 1e-12) return '0 ' + u;
      const dec = v => { const e = Math.floor(Math.log10(Math.abs(v))); let d = Math.max(0, cs - 1 - e); if(Math.abs(+v.toFixed(d)) >= Math.pow(10, e + 1)) d = Math.max(0, d - 1); return d; };
      let k = PREF.findIndex(p => Math.abs(x) >= p[0] * 0.99995);
      if(k < 0) k = PREF.length - 1;
      let v = x / PREF[k][0], d = dec(v);
      if(Math.abs(+v.toFixed(d)) >= 1000 && k > 0){ k--; v = x / PREF[k][0]; d = dec(v); }
      return nb(v, d) + ' ' + PREF[k][1] + u;
    }
    // écart relatif en %, signé, deux chiffres significatifs (puissance de 10 sous 0,01 %)
    function pct(x){
      const a = Math.abs(x) * 100, s = x < 0 ? '−' : '+';
      if(a < 1e-12) return '0 %';
      if(a < 0.01) return s + I.sci(a, 1) + ' %';
      return s + nb(a, Math.max(0, 1 - Math.floor(Math.log10(a)))) + ' %';
    }

    /* ---------- écriture sur la toile ---------- */
    function txt(ctx, s, x, y, o){
      o = o || {};
      ctx.font = (o.gras ? '600 ' : '') + (o.t || 13) + 'px ' + SANS; ctx.fillStyle = o.c || K.ink;
      ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
      return ctx.measureText(s).width;
    }
    // grandeur : lettres en serif italique, indice après « _ » (un caractère, ou un groupe {…} en romain)
    function morceaux(spec){
      const m = [];
      for(let i = 0; i < spec.length; i++){
        const ch = spec[i];
        if(ch === '_' && spec[i + 1] === '{'){ const j = spec.indexOf('}', i); m.push([spec.slice(i + 2, j), true, false]); i = j; continue; }
        if(ch === '_' && i + 1 < spec.length){ i++; m.push([spec[i], true, LETTRE.test(spec[i])]); continue; }
        m.push([ch, false, LETTRE.test(ch)]);
      }
      return m;
    }
    const police = (q, fs) => (q[2] ? 'italic ' : '') + '500 ' + (q[1] ? Math.round(fs * 0.72) : fs) + 'px ' + SERIF;
    function largeur(ctx, spec, fs){ let l = 0; morceaux(spec).forEach(q => { ctx.font = police(q, fs || 14); l += ctx.measureText(q[0]).width; }); return l; }
    function gr(ctx, spec, x, y, al){
      const fs = 14, l = largeur(ctx, spec, fs);
      let px = al === 'right' ? x - l : al === 'center' ? x - l / 2 : x;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      morceaux(spec).forEach(q => { ctx.font = police(q, fs); ctx.fillText(q[0], px, q[1] ? y + 4 : y); px += ctx.measureText(q[0]).width; });
      return l;
    }
    // étiquette de graphe sur un pavé couleur de toile (lisible par-dessus quadrillage et tirets)
    function grFond(ctx, spec, x, y, al, c){
      const l = largeur(ctx, spec), x0 = al === 'right' ? x - l : al === 'center' ? x - l / 2 : x;
      ctx.fillStyle = K.paper; ctx.globalAlpha = 0.9; ctx.fillRect(x0 - 3, y - 10, l + 6, 20); ctx.globalAlpha = 1;
      ctx.fillStyle = c; return gr(ctx, spec, x0, y, 'left');
    }
    // « grandeur = valeur » (valeur en texte droit), alignée à gauche, au centre ou à droite de x
    function etiq(ctx, spec, val, x, y, al, c){
      const suite = val ? ' = ' + val : '';
      ctx.font = '13px ' + SANS; const w2 = ctx.measureText(suite).width, w1 = largeur(ctx, spec);
      const x0 = al === 'right' ? x - w1 - w2 : al === 'center' ? x - (w1 + w2) / 2 : x;
      ctx.fillStyle = c || K.ink; gr(ctx, spec, x0, y, 'left');
      if(suite) txt(ctx, suite, x0 + w1, y, { c: c || K.ink });
      return w1 + w2;
    }

    /* ---------- composants (conventions des schémas du cours) ---------- */
    function fil(ctx, pts){ ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    function resistance(ctx, x, y, vert){ const a = vert ? 7 : 19, b = vert ? 19 : 7; ctx.fillStyle = K.paper; ctx.fillRect(x - a, y - b, 2 * a, 2 * b); ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; ctx.strokeRect(x - a, y - b, 2 * a, 2 * b); }
    // source idéale de tension : trait dans le sens du fil, flèche de la f.é.m. vers le haut, du côté « cote » (−1 : à gauche)
    function source(ctx, x, y, cote){
      const r = 13; ctx.fillStyle = K.paper; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
      const xf = x + cote * (r + 9); I.fleche(ctx, xf, y + r + 4, xf, y - r - 4, K.accent2, 1.6, 8);
    }
    function appareil(ctx, x, y, lettre){
      ctx.fillStyle = K.paper; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      txt(ctx, lettre, x, y + 1, { gras: true, t: 14, al: 'center' });
    }
    function noeud(ctx, x, y){ ctx.fillStyle = K.ink; ctx.beginPath(); ctx.arc(x, y, 3, 0, 2 * Math.PI); ctx.fill(); }
    function masse(ctx, x, y){
      ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 8);
      [[11, 8], [7, 12], [3, 16]].forEach(q => { ctx.moveTo(x - q[0], y + q[1]); ctx.lineTo(x + q[0], y + q[1]); }); ctx.stroke();
    }
    const courant = (ctx, x1, y1, x2, y2) => I.fleche(ctx, x1, y1, x2, y2, K.accent, 2, 9);
    function tirets(ctx, x1, y1, x2, y2, c){ ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
    // porteurs (sens réel du courant) : points espacés de PAS le long d'un chemin, décalés de la phase
    function porteurs(ctx, pts, ph){
      ctx.fillStyle = typeof __CVA === 'function' ? __CVA('accent', 0.8) : K.accent;
      const seg = []; let L = 0;
      for(let k = 1; k < pts.length; k++){ const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push([pts[k - 1], pts[k], L, l]); L += l; }
      for(let s = ((ph % PAS) + PAS) % PAS; s < L; s += PAS){
        const q = seg.find(z => s <= z[2] + z[3]) || seg[seg.length - 1], a = (s - q[2]) / q[3];
        ctx.beginPath(); ctx.arc(q[0][0] + (q[1][0] - q[0][0]) * a, q[0][1] + (q[1][1] - q[0][1]) * a, 2.6, 0, 2 * Math.PI); ctx.fill();
      }
    }
    // cadre du schéma : en-tête à y = 18, fils horizontaux en yt et yb
    function cadre(W, H){
      const N = W < 560, hc = Math.round(H * (N ? 0.48 : 0.47)), cw = Math.min(W - 24, 600), x0 = (W - cw) / 2;
      const yt = 58, yb = hc - 24;
      return { N, hc, cw, x0, yt, yb, ym: (yt + yb) / 2, X: f => x0 + f * cw };
    }
    function graphe(T, Z, y0, o){
      const gx = Z.N ? 46 : 60, g = { x: gx, y: y0, l: T.W - gx - 18, h: T.H - y0 - 30 };
      return { g, G: I.graphe(T, g, o) };
    }
    function clip(ctx, g, f){ ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); f(); ctx.restore(); }
    function trace(ctx, G, f, a, b, c, lw){ ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.beginPath(); for(let k = 0; k <= 300; k++){ const x = a + (b - a) * k / 300, y = f(x); k ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(t, cls){ const b = $('badge'); b.textContent = t; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const v = (k, s) => { const e = $(k + '-val'); if(e) e.textContent = s; };
      v('E1', nb(P.E1, 1) + ' V'); v('E2', nb(P.E2, 1) + ' V'); v('R1', nb(P.R1, 1) + ' Ω'); v('R2', nb(P.R2, 1) + ' Ω'); v('R3', nb(P.R3, 1) + ' Ω'); v('anim', P.anim ? 'oui' : 'non');
      v('dE', nb(P.dE, 1) + ' V'); v('dR1', nb(P.dR1, 1) + ' kΩ'); v('dR2', nb(P.dR2, 1) + ' kΩ'); v('dRL', fmt(CHARGES[P.dRL], 'Ω', 1));
      v('mR', fmt(MESUREES[P.mR], 'Ω', 1)); v('mRA', nb(P.mRA, 1) + ' Ω'); v('mRV', nb(P.mRV, 0) + ' MΩ'); v('aval', P.aval ? 'aval' : 'amont');
    }

    /* ---------- 1. Deux sources, trois résistances : lois de Kirchhoff (cours §5) ----------
       M à la masse, V potentiel de N : loi des nœuds en potentiels (une seule inconnue). */
    function kirchhoff(){
      const { E1, E2, R1, R2, R3 } = P, V = (E1 / R1 + E2 / R2) / (1 / R1 + 1 / R2 + 1 / R3);
      return { V, i1: (E1 - V) / R1, i2: (E2 - V) / R2, i3: V / R3 };
    }
    function mailles(T){
      const { ctx, W, H } = T, Z = cadre(W, H), N = Z.N, { yt, yb, ym } = Z, k = kirchhoff();
      const { E1, E2, R1, R2, R3 } = P, xa = Z.X(0.1), xm = Z.X(0.5), xb = Z.X(0.9);
      const w = etiq(ctx, 'V_N', fmt(k.V, 'V'), 12, 18, 'left');
      txt(ctx, N ? '  (M à la masse)' : '  : potentiel du nœud N, le nœud M étant pris comme masse', 12 + w, 18, { c: K.muted });
      fil(ctx, [[xa, yb], [xa, yt], [xb, yt], [xb, yb], [xa, yb]]); fil(ctx, [[xm, yt], [xm, yb]]);
      if(P.anim){
        porteurs(ctx, [[xm, yb], [xa, yb], [xa, yt], [xm, yt]], phase[0]);
        porteurs(ctx, [[xm, yb], [xb, yb], [xb, yt], [xm, yt]], phase[1]);
        porteurs(ctx, [[xm, yt], [xm, yb]], phase[2]);
      }
      source(ctx, xa, ym, -1); source(ctx, xb, ym, 1);
      resistance(ctx, (xa + xm) / 2, yt, false); resistance(ctx, (xm + xb) / 2, yt, false); resistance(ctx, xm, ym, true);
      noeud(ctx, xm, yt); noeud(ctx, xm, yb); masse(ctx, xm, yb);
      txt(ctx, 'N', xm, yt - 13, { gras: true, al: 'center' }); txt(ctx, 'M', xm + 16, yb + 11, { gras: true });
      etiq(ctx, 'R_1', N ? '' : fmt(R1, 'Ω', 2), (xa + xm) / 2, yt - 17, 'center');
      etiq(ctx, 'R_2', N ? '' : fmt(R2, 'Ω', 2), (xm + xb) / 2, yt - 17, 'center');
      etiq(ctx, 'R_3', N ? '' : fmt(R3, 'Ω', 2), xm - 12, ym, 'right');
      etiq(ctx, 'E_1', N ? '' : fmt(E1, 'V'), xa + 20, ym, 'left', K.accent2);
      etiq(ctx, 'E_2', N ? '' : fmt(E2, 'V'), xb - 20, ym, 'right', K.accent2);
      // flèches de référence des courants (vers N dans les branches latérales, de N vers M au milieu)
      courant(ctx, xa + 10, yt, xa + 36, yt); courant(ctx, xb - 10, yt, xb - 36, yt); courant(ctx, xm, ym + 24, xm, ym + 46);
      etiq(ctx, 'i_1', fmt(k.i1, 'A'), xa + 10, yt + 18, 'left', K.accent);
      etiq(ctx, 'i_2', fmt(k.i2, 'A'), xb - 10, yt + 18, 'right', K.accent);
      etiq(ctx, 'i_3', fmt(k.i3, 'A'), xm + 10, ym + 35, 'left', K.accent);

      // puissances : fournie par chaque source (convention générateur), reçue par chaque résistance
      const L = [['E_1i_1', E1 * k.i1, 1], ['E_2i_2', E2 * k.i2, 1], ['R_1i_1²', R1 * k.i1 * k.i1, 0], ['R_2i_2²', R2 * k.i2 * k.i2, 0], ['R_3i_3²', R3 * k.i3 * k.i3, 0]];
      const Pf = L[0][1] + L[1][1], Pr = L[2][1] + L[3][1] + L[4][1];
      const yz = Z.hc + 14, ya = yz + 14, hl = Math.min(40, (H - 34 - ya) / 5), bx0 = N ? 70 : 92, bx1 = W - (N ? 66 : 150);
      txt(ctx, N ? 'Puissances' : 'Puissances : fournie par chaque source (convention générateur), reçue par chaque résistance', 12, yz, { c: K.muted });
      const pos = Math.max(1e-9, ...L.map(l => l[1])), neg = Math.max(0, ...L.map(l => -l[1])), ech = (bx1 - bx0) / (pos + neg), z = bx0 + ech * neg;
      L.forEach((l, j) => {
        const y = ya + hl * (j + 0.5), v = l[1], c = l[2] ? K.accent2 : K.amber, e = Math.min(18, hl - 10);
        etiq(ctx, l[0], '', bx0 - 10, y, 'right');
        ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fillRect(Math.min(z, z + ech * v), y - e / 2, Math.abs(ech * v), e); ctx.globalAlpha = 1;
        ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = K.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(fmt(v, 'W') + (l[2] && v < -1e-9 && !N ? '  (la source reçoit)' : ''), v >= 0 ? z + ech * v + 6 : z + 6, y);
      });
      ctx.strokeStyle = K.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(z, ya); ctx.lineTo(z, ya + 5 * hl); ctx.stroke();
      txt(ctx, (N ? 'fournie ' : 'Bilan : les sources fournissent ') + fmt(Pf, 'W') + (N ? ' = reçue ' : ', les résistances reçoivent ') + fmt(Pr, 'W'), 12, Math.min(H - 14, ya + 5 * hl + 22), { gras: true });

      const r1 = E1 * k.i1 < -1e-9, r2 = E2 * k.i2 < -1e-9;
      badge(E1 === 0 && E2 === 0 ? 'Aucune source : tous les courants sont nuls'
        : r1 || r2 ? 'La source ' + (r1 ? 1 : 2) + ' reçoit de la puissance : elle fonctionne en récepteur, comme une batterie en charge'
        : 'Les sources fournissent de la puissance, les résistances la reçoivent', r1 || r2 ? 'pseudo' : '');
      info([['Potentiel de N (M à la masse)', fmt(k.V, 'V')], ['Courants i₁ ; i₂ ; i₃', fmt(k.i1, 'A') + ' ; ' + fmt(k.i2, 'A') + ' ; ' + fmt(k.i3, 'A')],
        ['Puissances fournies E₁i₁ ; E₂i₂', fmt(L[0][1], 'W') + ' ; ' + fmt(L[1][1], 'W')], ['Puissances reçues R₁i₁² ; R₂i₂² ; R₃i₃²', fmt(L[2][1], 'W') + ' ; ' + fmt(L[3][1], 'W') + ' ; ' + fmt(L[4][1], 'W')],
        ['Bilan : fournie = reçue', fmt(Pf, 'W') + ' = ' + fmt(Pr, 'W')]]);
      dessiner.etat = { mode, V: k.V, i1: k.i1, i2: k.i2, i3: k.i3, Pf, Pr };
    }

    /* ---------- 2. Pont diviseur chargé : générateur de Thévenin vu de la charge (cours §9, §10, méthode 8) ---------- */
    function diviseur(T){
      const { ctx, W, H } = T, Z = cadre(W, H), N = Z.N, { yt, yb, ym } = Z;
      const E = P.dE, R1 = P.dR1 * 1e3, R2 = P.dR2 * 1e3, RL = CHARGES[P.dRL];
      const Eth = E * R2 / (R1 + R2), Rth = R1 * R2 / (R1 + R2), us = Eth * RL / (Rth + RL), iL = us / RL;
      const xa = Z.X(0.1), xs = Z.X(0.48), xl = Z.X(0.8);
      let w = etiq(ctx, 'E_{th}', fmt(Eth, 'V'), 12, 18, 'left');
      w += txt(ctx, ' ; ', 12 + w, 18); w += etiq(ctx, 'R_{th}', fmt(Rth, 'Ω'), 12 + w, 18, 'left');
      if(!N) txt(ctx, '  : générateur de Thévenin équivalent, vu de la charge', 12 + w, 18, { c: K.muted });
      fil(ctx, [[xa, yb], [xa, yt], [xl, yt], [xl, yb], [xa, yb]]); fil(ctx, [[xs, yt], [xs, yb]]);
      source(ctx, xa, ym, -1); resistance(ctx, (xa + xs) / 2, yt, false); resistance(ctx, xs, ym, true); resistance(ctx, xl, ym, true);
      noeud(ctx, xs, yt); noeud(ctx, xs, yb); masse(ctx, xs, yb); txt(ctx, 'S', xs, yt - 13, { gras: true, al: 'center' });
      etiq(ctx, 'E', N ? '' : fmt(E, 'V'), xa + 20, ym, 'left', K.accent2);
      etiq(ctx, 'R_1', N ? '' : fmt(R1, 'Ω'), (xa + xs) / 2, yt - 17, 'center');
      etiq(ctx, 'R_2', N ? '' : fmt(R2, 'Ω'), xs - 12, ym, 'right');
      etiq(ctx, 'R_L', N ? '' : fmt(RL, 'Ω'), xl - 12, ym, 'right');
      courant(ctx, xs + 12, yt, xs + 38, yt); etiq(ctx, 'i_L', fmt(iL, 'A'), xs + 12, yt + 18, 'left', K.accent);
      I.fleche(ctx, xl + 22, ym + 22, xl + 22, ym - 22, K.accent2, 1.6, 8); etiq(ctx, 'u_s', N ? '' : fmt(us, 'V'), xl + 30, ym, 'left', K.accent2);

      // u_s en fonction de R_L (échelle logarithmique) : tension à vide, R_th (moitié), 100 R_th (écart de 1 %)
      const pas = I.pasRond(1.2 * Eth / 4), ymax = pas * Math.ceil(1.2 * Eth / pas - 1e-9), ny = Math.max(2, Math.round(ymax / pas));
      const { g, G } = graphe(T, Z, Z.hc + 34, { xmin: 1, xmax: 7, ymin: 0, ymax, nx: 6, ny, fmtX: v => N ? puiss(Math.round(v)) : OHMS[Math.round(v)], fmtY: v => nb(v, Math.max(0, -Math.floor(Math.log10(pas) + 1e-9))), titreY: 'tension aux bornes de la charge (V)', titreX: N ? 'charge (Ω)' : 'résistance de charge (Ω, échelle log.)' });
      const lr = Math.log10(Rth), l100 = lr + 2, bas = g.y + g.h;
      clip(ctx, g, () => {
        if(l100 < 7){ ctx.fillStyle = typeof __CVA === 'function' ? __CVA('green', 0.1) : 'transparent'; ctx.fillRect(G.X(Math.max(1, l100)), g.y, g.x + g.l - G.X(Math.max(1, l100)), g.h); }
        tirets(ctx, g.x, G.Y(Eth), g.x + g.l, G.Y(Eth), K.muted);
        if(lr > 1 && lr < 7){ tirets(ctx, G.X(lr), bas, G.X(lr), G.Y(Eth / 2), K.muted); ctx.strokeStyle = K.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(G.X(lr), G.Y(Eth / 2), 4.5, 0, 2 * Math.PI); ctx.stroke(); }
        if(l100 > 1 && l100 < 7) tirets(ctx, G.X(l100), bas, G.X(l100), g.y, K.green);
        trace(ctx, G, x => Eth * Math.pow(10, x) / (Rth + Math.pow(10, x)), 1, 7, T.chap);
      });
      grFond(ctx, 'E_{th}', g.x + g.l - 6, G.Y(Eth) - 11, 'right', K.muted);
      if(lr > 1 && lr < 6.6) grFond(ctx, 'R_{th}', G.X(lr) + 5, bas - 12, 'left', K.muted);
      if(l100 > 1 && l100 < 7){
        const dr = G.X(l100) + 80 < g.x + g.l, xt = G.X(l100) + (dr ? 5 : -5);
        grFond(ctx, '100 R_{th}', xt, bas - 12, dr ? 'left' : 'right', K.green);
        if(!N) txt(ctx, 'écart ≤ 1 %', xt, bas - 32, { c: K.green, al: dr ? 'left' : 'right' });
      }
      clip(ctx, g, () => {
        tirets(ctx, G.X(Math.log10(RL)), bas, G.X(Math.log10(RL)), g.y, K.ink);
        ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(G.X(Math.log10(RL)), G.Y(us), 5.5, 0, 2 * Math.PI); ctx.fill();
      });

      const q = RL / Rth;
      badge(q >= 100 ? 'Charge au moins 100 fois plus grande que la résistance de sortie : le pont fonctionne pratiquement à vide (écart ≤ 1 %)'
        : q >= 10 ? 'Charge de 10 à 100 fois la résistance de sortie : la tension baisse de quelques % (de 1 à 9 %)'
        : q >= 1 ? 'Charge comparable à la résistance de sortie : la tension chute nettement, la formule à vide ne s\'applique plus'
        : 'Charge plus petite que la résistance de sortie : elle écroule la tension de sortie', q >= 100 ? '' : q >= 10 ? 'pseudo' : 'critique');
      info([['Tension à vide E R₂/(R₁ + R₂)', fmt(Eth, 'V')], ['Résistance de sortie R₁R₂/(R₁ + R₂)', fmt(Rth, 'Ω')], ['Tension aux bornes de la charge', fmt(us, 'V')],
        ['Écart à la tension à vide', pct(us / Eth - 1)], ['Charge pour un écart inférieur à 1 %', '≥ ' + fmt(100 * Rth, 'Ω')]]);
      dessiner.etat = { mode, Eth, Rth, us };
    }

    /* ---------- 3. Mesure d'une résistance : montage amont ou aval (cours §11, exercice 7) ----------
       Source idéale E = 5 V. Amont : U = E, I = E/(R + R_A). Aval : I = E/(R_A + R ∥ R_V), U = (R ∥ R_V) I. */
    function mesure(T){
      const { ctx, W, H } = T, Z = cadre(W, H), N = Z.N, { yt, yb, ym } = Z;
      const E = 5, R = MESUREES[P.mR], RA = P.mRA, RV = P.mRV * 1e6, av = P.aval;
      const Rp = R * RV / (R + RV), I0 = av ? E / (RA + Rp) : E / (R + RA), U = av ? Rp * I0 : E;
      const ea = RA / R, ev = -R / (R + RV), Rc = Math.sqrt(RA * RV), best = R > Rc ? 'amont' : 'aval', choix = av ? 'aval' : 'amont';
      const xa = Z.X(0.1), xA = Z.X(0.47), xV = Z.X(av ? 0.64 : 0.3), xr = Z.X(0.9);
      const w = etiq(ctx, 'U/I', fmt(U / I0, 'Ω', 4), 12, 18, 'left');
      txt(ctx, '  (montage ' + choix + (N ? ')' : av ? ' : voltmètre aux bornes de R seule)' : ' : voltmètre aux bornes de A et de R)'), 12 + w, 18, { c: K.muted });
      fil(ctx, [[xa, yb], [xa, yt], [xr, yt], [xr, yb], [xa, yb]]); fil(ctx, [[xV, yt], [xV, yb]]);
      source(ctx, xa, ym, -1); appareil(ctx, xA, yt, 'A'); appareil(ctx, xV, ym, 'V'); resistance(ctx, xr, ym, true);
      noeud(ctx, xV, yt); noeud(ctx, xV, yb);
      etiq(ctx, 'E', N ? '' : '5 V', xa + 20, ym, 'left', K.accent2);
      etiq(ctx, 'R', N ? '' : fmt(R, 'Ω'), xr - 12, ym, 'right');
      etiq(ctx, 'I', fmt(I0, 'A', 4), xA, yt - 24, 'center', K.accent);
      // lecture du voltmètre à côté de lui, du côté libre (à droite en amont, à gauche en aval)
      const xu = av ? xV - 22 : xV + 22, au = av ? 'right' : 'left';
      etiq(ctx, 'U', fmt(U, 'V', 4), xu, N ? ym : ym - 9, au, K.accent2);
      if(!N){ etiq(ctx, 'R_A', fmt(RA, 'Ω', 2), xA, yt + 28, 'center', K.muted); etiq(ctx, 'R_V', fmt(RV, 'Ω', 2), xu, ym + 13, au, K.muted); }

      // légende, puis erreurs relatives (échelles logarithmiques)
      let lx = N ? 46 : 60; const ly = Z.hc + 14;
      [['amont : ', 'R_A/R', K.accent], ['aval : ', 'R/(R + R_V)', K.accent2]].forEach(q => {
        ctx.strokeStyle = q[2]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 20, ly); ctx.stroke(); lx += 26;
        lx += txt(ctx, q[0], lx, ly); ctx.fillStyle = K.ink; lx += gr(ctx, q[1], lx, ly, 'left') + 20;
      });
      const { g, G } = graphe(T, Z, Z.hc + 44, { xmin: 0, xmax: 7, ymin: -6, ymax: 1, nx: 7, ny: 7, fmtX: v => N ? puiss(Math.round(v)) : OHMS[Math.round(v)], fmtY: v => puiss(Math.round(v)), titreY: 'erreur relative (échelle log.)', titreX: 'R (Ω)' });
      const lR = Math.log10(R), lc = Math.log10(Rc), bas = g.y + g.h;
      const pa = Math.log10(ea), pv = Math.log10(-ev);
      clip(ctx, g, () => {
        tirets(ctx, G.X(lc), bas, G.X(lc), g.y, K.muted);
        trace(ctx, G, x => Math.log10(RA) - x, 0, 7, K.accent);
        trace(ctx, G, x => Math.log10(Math.pow(10, x) / (Math.pow(10, x) + RV)), 0, 7, K.accent2);
      });
      const dc = G.X(lc) + 90 < g.x + g.l; grFond(ctx, '√(R_A R_V)', G.X(lc) + (dc ? 5 : -5), bas - 12, dc ? 'left' : 'right', K.muted);
      clip(ctx, g, () => {
        tirets(ctx, G.X(lR), bas, G.X(lR), g.y, K.ink);
        [[pa, K.accent, !av], [pv, K.accent2, av]].forEach(q => {
          ctx.beginPath(); ctx.arc(G.X(lR), G.Y(q[0]), q[2] ? 6 : 4.5, 0, 2 * Math.PI);
          if(q[2]){ ctx.fillStyle = q[1]; ctx.fill(); } else { ctx.strokeStyle = q[1]; ctx.lineWidth = 1.6; ctx.fillStyle = K.paper; ctx.fill(); ctx.stroke(); }
        });
      });

      const ok = best === choix, eb = best === 'amont' ? ea : ev, ec = av ? ev : ea;
      badge(ok ? (av ? 'Montage aval bien choisi : pour une petite résistance, l\'erreur due au voltmètre est la plus faible'
                     : 'Montage amont bien choisi : pour une grande résistance, l\'erreur due à l\'ampèremètre est la plus faible')
        : 'Montage ' + choix + ' mal choisi ici : le montage ' + best + ' serait plus juste (erreur ' + pct(eb) + ' au lieu de ' + pct(ec) + ')', ok ? '' : 'critique');
      info([['Lectures (montage ' + choix + ') : U ; I', fmt(U, 'V', 4) + ' ; ' + fmt(I0, 'A', 4)], ['Amont : U/I ; erreur relative', fmt(R + RA, 'Ω', 4) + ' ; ' + pct(ea)],
        ['Aval : U/I ; erreur relative', fmt(Rp, 'Ω', 4) + ' ; ' + pct(ev)], ['Résistance pour laquelle les deux erreurs sont égales', fmt(Rc, 'Ω', 2)],
        ['Montage le plus juste pour cette résistance', best === 'amont' ? 'amont (R grande)' : 'aval (R petite)']]);
      dessiner.etat = { mode, Ram: R + RA, Rav: Rp, Rc, best };
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); K = T.C;
      if(mode === 'mailles') mailles(T); else if(mode === 'diviseur') diviseur(T); else mesure(T);
    }
    window.drawRco = dessiner;

    document.querySelectorAll('#rco-simu [data-rco-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.rcoMode;
      document.querySelectorAll('#rco-simu [data-rco-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner(); if(mode === 'mailles' && P.anim) I.relancer();
    }));
    document.querySelectorAll('#rco-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(mode === 'mailles' && P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    lire();
    // porteurs : la branche la plus parcourue avance de 46 px/s, les autres en proportion (même espacement : loi des nœuds visible)
    I.animer({ joue: () => mode === 'mailles' && P.anim && I.affiche(canvas), avance: dt => {
      const k = kirchhoff(), m = Math.max(Math.abs(k.i1), Math.abs(k.i2), Math.abs(k.i3));
      if(m > 1e-9) [k.i1, k.i2, k.i3].forEach((i, j) => { phase[j] = (phase[j] + 46 * dt * i / m) % PAS; });
      dessiner();
    } });
  })();
})();
