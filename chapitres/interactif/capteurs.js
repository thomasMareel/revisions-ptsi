/* ===== Capteurs et chaîne de mesure, 1ʳᵉ année (capteurs, préfixe cap) =====
   Schéma interactif du cours (§8 : repliement d'une sinusoïde échantillonnée) et simulateur
   « Chaîne d'acquisition » : échantillonnage et fréquence apparente, quantification par un CAN
   (quantum, résolution ramenée au mesurande, saturation, arrondi ou troncature), filtre
   anti-repliement devant le CAN. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  // fréquence apparente d'une composante f échantillonnée à fe : |f − k fe|, k entier le plus proche de f/fe
  const apparente = (f, fe) => { const k = Math.round(f / fe); return { k, d: f - k * fe, fa: Math.abs(f - k * fe) }; };

  /* Texte SVG à morceaux : chaînes en romain, { t, i } en italique, { t, s } en indice */
  function texteRiche(f, x, y, morceaux, attrs){
    const t = f.el('text', Object.assign({ x: x.toFixed(1), y: y.toFixed(1) }, attrs || {}));
    let bas = false;
    morceaux.forEach(m => {
      const o = typeof m === 'string' ? { t: m } : m;
      const a = {};
      if(o.i) a['font-style'] = 'italic';
      if(o.s && !bas){ a.dy = 4; a['font-size'] = 12; bas = true; }
      else if(!o.s && bas){ a.dy = -4; bas = false; }
      else if(o.s) a['font-size'] = 12;
      const ts = f.el('tspan', a, t);
      ts.textContent = o.t;
    });
    return t;
  }

  /* ================= Schéma du cours ================= */

  /* §8 — une sinusoïde de fréquence f échantillonnée à fe : échantillons et sinusoïde apparente */
  I.figure('cap-repliement', {
    titre: 'Repliement : une sinusoïde échantillonnée trop lentement paraît plus lente qu\'elle n\'est',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [
      { id: 'f', lib: 'Fréquence du signal', min: 5, max: 150, pas: 1, val: 50, fmt: v => nb(v, 0) + ' Hz' },
      { id: 'fe', lib: 'Fréquence d\'échantillonnage', min: 20, max: 400, pas: 1, val: 60, fmt: v => nb(v, 0) + ' Hz' }
    ],
    dessiner(f){
      const { P, el } = f, N = f.etroit, fs = P.f, fe = P.fe, { d, fa, k } = apparente(fs, fe), phi = 0.9, replie = k !== 0;
      let D = Math.max(12 / fe, 2.5 / fs); D = Math.min(D, Math.max(30 / fs, 6 / fe));
      const x0 = N ? 20 : 26, x1 = f.W - 20, ym = N ? 200 : 168, A = N ? 86 : 78, X = t => x0 + (x1 - x0) * t / D, Y = v => ym - A * v;
      // légende
      const lg = (x, y, cls, tiret) => el('line', { x1: x, y1: y - 4, x2: x + 22, y2: y - 4, class: cls, 'stroke-width': 2.4, 'stroke-dasharray': tiret ? '6 4' : null });
      lg(x0, 24, 'sk-green'); texteRiche(f, x0 + 30, 24, ['signal réel : ' + nb(fs, 0) + ' Hz']);
      el('circle', { cx: x0 + 11, cy: N ? 44 : 44, r: 5, class: 'fl-accent' });
      texteRiche(f, x0 + 30, 48, ['échantillons, ', { t: 'f', i: true }, { t: 'e', s: true }, ' = ' + nb(fe, 0) + ' Hz']);
      if(replie){
        const lx = N ? x0 : 300, ly = N ? 72 : 24;
        lg(lx, ly, 'sk-accent2', true); texteRiche(f, lx + 30, ly, ['vu : ' + nb(fa, fa < 10 && fa % 1 ? 1 : 0) + ' Hz']);
      }
      // axe du temps
      el('line', { x1: x0, y1: ym, x2: x1 + 8, y2: ym, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      texteRiche(f, x1 + 4, ym + 20, [{ t: 't', i: true }], { class: 'lab-muted' });
      // signal réel
      const n = Math.max(400, Math.ceil(fs * D * 40)), c = [];
      for(let i = 0; i <= n; i++){ const t = D * i / n; c.push([X(t), Y(Math.sin(TAU * fs * t + phi))]); }
      el('polyline', { points: I.pts(c), class: 'sk-green', 'stroke-width': 1.8, fill: 'none' });
      // sinusoïde apparente (même échantillons)
      if(replie){
        const a = [];
        for(let i = 0; i <= 400; i++){ const t = D * i / 400; a.push([X(t), Y(Math.sin(TAU * d * t + phi))]); }
        el('polyline', { points: I.pts(a), class: 'sk-accent2', 'stroke-width': 2.4, 'stroke-dasharray': '6 4', fill: 'none' });
      }
      // échantillons
      for(let j = 0; j / fe <= D + 1e-9; j++){
        const t = j / fe, v = Math.sin(TAU * fs * t + phi);
        el('line', { x1: X(t), y1: ym, x2: X(t), y2: Y(v), class: 'sk-muted', 'stroke-width': 1 });
        el('circle', { cx: X(t), cy: Y(v), r: 5, class: 'fl-accent' });
      }
      // bilan
      const yb = f.H - 14;
      if(!replie) texteRiche(f, x0, yb, ['Shannon respecté (', { t: 'f', i: true }, { t: 'e', s: true }, ' > 2', { t: 'f', i: true }, ') : ' + nb(fe / fs, 1) + ' échantillons par période'], { class: 'lab-green' });
      else texteRiche(f, x0, yb, [N ? 'Repliement : ' : 'Repliement (', ...(N ? [] : [{ t: 'f', i: true }, { t: 'e', s: true }, ' < 2', { t: 'f', i: true }, ') : ']), 'la carte voit ' + nb(fa, fa < 10 && fa % 1 ? 1 : 0) + ' Hz au lieu de ' + nb(fs, 0) + ' Hz'], { class: 'lab-accent' });
      texteRiche(f, x1, yb - 20, ['durée représentée : ' + nb(1000 * D, D < 0.1 ? 1 : 0) + ' ms'], { class: 'lab-muted', 'text-anchor': 'end' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('cap-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'echant';
    const P = {};
    const CTRL = { echant: ['f', 'fe'], quantif: ['n', 'E', 'G', 'tronc'], chaine: ['fe2', 'fp', 'filtre', 'fc'] };
    const TOUS = ['f', 'fe', 'n', 'E', 'G', 'tronc', 'fe2', 'fp', 'filtre', 'fc'];
    const POLICE = '13px "Source Sans 3", system-ui, sans-serif', PETITE = '12px "Source Sans 3", system-ui, sans-serif';
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('f-val').textContent = nb(P.f, 0) + ' Hz'; $('fe-val').textContent = nb(P.fe, 0) + ' Hz';
      $('n-val').textContent = nb(P.n, 0) + ' bits'; $('G-val').textContent = nb(P.G, 1);
      $('tronc-val').textContent = P.tronc ? 'troncature' : 'arrondi';
      $('fe2-val').textContent = nb(P.fe2, 0) + ' Hz'; $('fp-val').textContent = nb(P.fp, 0) + ' Hz';
      $('filtre-val').textContent = P.filtre ? 'oui' : 'non'; $('fc-val').textContent = nb(P.fc, 0) + ' Hz';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = PETITE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, style]) => {
        const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        if(style === 'point'){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 10, y, 4, 0, TAU); ctx.fill(); }
        else if(style === 'barre'){ ctx.fillStyle = c; ctx.fillRect(x + 7, y - 6, 6, 12); }
        else { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(style === 'tiret' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 17;
      });
    }
    function courbe(ctx, G, fn, a, b, c, lw, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 400; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function verticale(ctx, C, G, g, x, lib){
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
      if(lib){ ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(G.X(x) + 2, g.y + 2, lib.length > 3 ? 34 : 18, 19); ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; if(typeof __grandeur === 'function') __grandeur(ctx, lib, G.X(x) + 4, g.y + 4, 14); else { ctx.font = POLICE; ctx.fillText(lib, G.X(x) + 4, g.y + 4); } }
    }
    function zone(ctx, C, G, g, xa, xb){ const a = Math.max(G.X(xa), g.x), b = Math.min(G.X(xb), g.x + g.l); if(b <= a) return; ctx.fillStyle = C.grid; ctx.fillRect(a, g.y, b - a, g.h); }
    function decouper(ctx, g){ ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); }
    function texte(ctx, C, txt, x, y, al, coul){ ctx.font = POLICE; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = coul || C.ink; if(typeof __texteDetoure === 'function') __texteDetoure(ctx, txt, x, y); else ctx.fillText(txt, x, y); }
    const entier = v => Math.abs(v - Math.round(v)) < 1e-9 ? moins(nb(Math.round(v), 0)) : '';
    const borne = (v, k) => { const s = pas(v / (k || 5)), n = Math.ceil(v / s - 1e-9); return [s * n, n]; };
    const pas = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); const r = v / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 46 : 60, gl = W - gx - 18;
      const g1 = { x: gx, y: 30, l: gl, h: (H - 120) * 0.56 }, g2 = { x: gx, y: g1.y + g1.h + 52, l: gl, h: (H - 120) * 0.44 };

      if(mode === 'echant'){
        const fs = P.f, fe = P.fe, { d, fa, k } = apparente(fs, fe), phi = 0.9, replie = k !== 0, ppp = fe / fs;
        let D = Math.max(16 / fe, 2.5 / fs); D = Math.min(D, Math.max(40 / fs, 6 / fe)); D = pas(D / 5) * 5;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: D, ymin: -1.5, ymax: 2, nx: 5, ny: 7, fmtX: v => nb(1000 * v, D < 0.02 ? 1 : 0) + (compact ? '' : ' ms'), fmtY: entier, titreY: compact ? 'signal (normé)' : 'signal à l\'entrée du CAN (normé)', titreX: compact ? 't (ms)' : 't' });
        decouper(ctx, g1);
        courbe(ctx, G1, t => Math.sin(TAU * fs * t + phi), 0, D, T.chap, 1.8, false, Math.max(600, Math.ceil(fs * D * 40)));
        if(replie) courbe(ctx, G1, t => Math.sin(TAU * d * t + phi), 0, D, C.accent2, 2.4, true, 500);
        for(let j = 0; j / fe <= D + 1e-9; j++){
          const t = j / fe, v = Math.sin(TAU * fs * t + phi);
          if(ppp <= 30){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G1.X(t), G1.Y(0)); ctx.lineTo(G1.X(t), G1.Y(v)); ctx.stroke(); }
          ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(t), G1.Y(v), ppp > 30 ? 2.5 : 4.5, 0, TAU); ctx.fill();
        }
        ctx.restore();
        legende(ctx, C, gx + 8, g1.y + 14, [['signal réel, ' + nb(fs, 0) + ' Hz', T.chap], ['échantillons', C.accent, 'point']].concat(replie ? [['sinusoïde vue, ' + nb(fa, 1) + ' Hz', C.accent2, 'tiret']] : []));
        // fréquence apparente en fonction de la fréquence du signal
        const [xm, nxm] = borne(Math.max(1.15 * fs, 1.6 * fe), compact ? 3 : 5), G2 = I.graphe(T, g2, { xmin: 0, xmax: xm, ymin: 0, ymax: 0.6 * fe, nx: nxm, ny: compact ? 2 : 6, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: compact ? 'fréquence vue (Hz)' : 'fréquence apparente (Hz)', titreX: compact ? 'vraie fréquence (Hz)' : 'fréquence du signal (Hz)' });
        zone(ctx, C, G2, g2, fe / 2, xm);
        decouper(ctx, g2);
        courbe(ctx, G2, x => x, 0, 0.6 * fe, C.muted, 1.2, true, 2);
        courbe(ctx, G2, x => apparente(x, fe).fa, 0, xm, T.chap, 2.2, false, 2000);
        ctx.restore();
        verticale(ctx, C, G2, g2, fe / 2, 'f_e/2'); if(fe < xm) verticale(ctx, C, G2, g2, fe, 'f_e');
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(fs), G2.Y(fa), 5.5, 0, TAU); ctx.fill();
        if(!compact) texte(ctx, C, 'zone de repliement', Math.min(G2.X(fe / 2) + 8, g2.x + g2.l - 140), g2.y + g2.h - 12, 'left', C.muted);
        const ok = fe > 2 * fs;
        if(ok && ppp >= 5) badge('Shannon respecté et ' + nb(ppp, 1) + ' échantillons par période : le signal est bien représenté');
        else if(ok) badge('Shannon respecté, mais ' + nb(ppp, 1) + ' échantillons par période seulement : la forme est mal suivie');
        else badge('Repliement : les échantillons dessinent une sinusoïde fictive de ' + nb(fa, 1) + ' Hz', 'critique');
        info([['Moitié de la fréquence d\'échantillonnage', nb(fe / 2, 1) + ' Hz'], ['Fréquence apparente', nb(fa, 1) + ' Hz' + (replie ? ' (repliée)' : ' (vraie)')], ['Échantillons par période du signal', nb(ppp, 2)], ['Critère de Shannon', ok ? 'respecté' : 'non respecté'], ['Fréquence d\'échantillonnage minimale', 'plus de ' + nb(2 * fs, 0) + ' Hz (conseillé : ' + nb(5 * fs, 0) + ' à ' + nb(10 * fs, 0) + ' Hz)']]);
        dessiner.etat = { mode, fa, replie, ok };
      }

      if(mode === 'quantif'){
        // capteur 10 mV/°C, conditionneur de gain G, CAN de n bits et de pleine échelle E ; mesurande 0–100 °C
        const S0 = 0.01, n = P.n, E = P.E, S = P.G * S0, q = E / Math.pow(2, n), dT = q / S, Nmax = Math.pow(2, n) - 1, tr = !!P.tronc;
        const code = th => Math.min(Nmax, Math.max(0, tr ? Math.floor(S * th / q + 1e-9) : Math.round(S * th / q)));
        const mes = th => code(th) * q / S, thSat = Math.min(E / S, (tr ? Nmax + 1 : Nmax + 0.5) * q / S), util = Math.min(1, 100 * S / E);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 100, ymin: 0, ymax: 120, nx: 5, ny: compact ? 3 : 6, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: compact ? 'mesurée (°C)' : 'température mesurée (°C)', titreX: compact ? 'réelle (°C)' : 'température réelle (°C)' });
        zone(ctx, C, G1, g1, thSat, 100);
        decouper(ctx, g1);
        courbe(ctx, G1, x => x, 0, 100, C.muted, 1.2, true, 2);
        // escalier exact : un palier par code (ou une courbe fine si les paliers sont plus petits qu'un pixel)
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.2; ctx.beginPath();
        const npx = Math.ceil(g1.l * 2);
        for(let i = 0; i <= npx; i++){ const th = 100 * i / npx, y = G1.Y(mes(th)); if(i === 0) ctx.moveTo(G1.X(th), y); else { const yp = G1.Y(mes(100 * (i - 1) / npx)); if(y !== yp) ctx.lineTo(G1.X(th), yp); ctx.lineTo(G1.X(th), y); } }
        ctx.stroke(); ctx.restore();
        if(thSat < 99.5) texte(ctx, C, compact ? 'saturation' : 'saturation du CAN', Math.min(G1.X(thSat) + 6, g1.x + g1.l - (compact ? 70 : 118)), g1.y + 14, 'left', C.accent);
        legende(ctx, C, gx + 8, g1.y + 14, [['mesure numérisée', T.chap], ['mesure idéale', C.muted, 'tiret']]);
        // erreur de mesure
        const ymin = tr ? -1.5 * dT : -dT, ymax = tr ? 0.5 * dT : dT, dec = dT < 0.05 ? 3 : dT < 0.5 ? 2 : 1;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 100, ymin, ymax, nx: 5, ny: 4, fmtX: v => nb(v, 0), fmtY: v => moins(nb(v, dec)), titreY: compact ? 'erreur (°C)' : 'erreur de quantification (°C)', titreX: compact ? 'réelle (°C)' : 'température réelle (°C)' });
        zone(ctx, C, G2, g2, thSat, 100);
        decouper(ctx, g2);
        [tr ? 0 : dT / 2, tr ? -dT : -dT / 2].forEach(v => { ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g2.x, G2.Y(v)); ctx.lineTo(g2.x + g2.l, G2.Y(v)); ctx.stroke(); ctx.setLineDash([]); });
        const ne = Math.ceil(g2.l * 3);
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.6; ctx.beginPath();
        for(let i = 0; i <= ne; i++){ const th = 100 * i / ne, y = G2.Y(mes(th) - th); i ? ctx.lineTo(G2.X(th), y) : ctx.moveTo(G2.X(th), y); }
        ctx.stroke(); ctx.restore();
        if(Math.pow(2, n) * util > 0.6 * g2.l) texte(ctx, C, 'paliers trop fins pour être distingués à cette échelle', g2.x + 8, g2.y + 14, 'left', C.muted);
        texte(ctx, C, tr ? '0 et −Δθ' : '±Δθ/2', g2.x + g2.l - 8, G2.Y(tr ? -dT : dT / 2) + (tr ? 12 : -12), 'right', C.accent2);
        const fmtT = v => nb(v, v < 0.01 ? 4 : v < 0.1 ? 3 : v < 1 ? 2 : 1);
        if(thSat < 99.5) badge('Saturation au-delà de ' + nb(thSat, 1) + ' °C : le gain est trop fort pour cette pleine échelle', 'critique');
        else if(util < 0.5) badge('Seuls ' + nb(100 * util, 0) + ' % des codes servent : augmenter le gain affinerait la résolution');
        else badge('Signal bien étalé sur la pleine échelle (' + nb(100 * util, 0) + ' % des codes) : résolution ' + fmtT(dT) + ' °C');
        info([['Quantum q du CAN', nb(1000 * q, q < 0.01 ? 2 : 1) + ' mV'], ['Sensibilité globale S (capteur de 10 mV/°C, gain ' + nb(P.G, 1) + ')', nb(1000 * S, 1) + ' mV/°C'], ['Résolution Δθ = q/S', fmtT(dT) + ' °C (erreur ' + (tr ? 'entre −Δθ et 0' : 'au plus ±Δθ/2') + ')'], ['Plus haute température mesurable', thSat >= 100 ? nb(thSat, 0) + ' °C' : nb(thSat, 1) + ' °C (saturation)'], ['Codes utilisés sur 0–100 °C', nb(100 * util, 0) + ' % (' + nb(Math.round(util * Math.pow(2, n)), 0) + ' codes sur ' + nb(Math.pow(2, n), 0) + ')']]);
        dessiner.etat = { mode, q, dT, thSat, util };
      }

      if(mode === 'chaine'){
        // signal utile de 2 Hz (amplitude 1) et parasite de fréquence fp (amplitude 0,3) ; filtre RC du premier ordre facultatif
        const fu = 2, Ap = 0.3, fe = P.fe2, fp = P.fp, fc = P.fc, fl = !!P.filtre, D = 1;
        const H = f => fl ? 1 / Math.sqrt(1 + (f / fc) * (f / fc)) : 1, ph = f => fl ? -Math.atan(f / fc) : 0;
        const Hu = H(fu), Hp = H(fp), { d, fa, k } = apparente(fp, fe), replie = k !== 0, resid = Ap * Hp / Hu;
        const s = t => Hu * Math.sin(TAU * fu * t + ph(fu)) + Ap * Hp * Math.sin(TAU * fp * t + 0.4 + ph(fp));
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: D, ymin: -1.5, ymax: 2.5, nx: compact ? 2 : 4, ny: 8, fmtX: v => nb(v, compact ? 1 : 2) + ' s', fmtY: entier, titreY: compact ? 'entrée du CAN' : 'tension à l\'entrée du CAN (normée)', titreX: 't' });
        decouper(ctx, g1);
        if(fp * D <= 70) courbe(ctx, G1, s, 0, D, T.chap, 1.4, false, 3000);
        else {   // parasite trop rapide pour être tracé : bande d'enveloppe
          ctx.fillStyle = T.chap; ctx.globalAlpha = 0.28; ctx.beginPath();
          for(let i = 0; i <= 400; i++){ const t = D * i / 400, y = G1.Y(Hu * Math.sin(TAU * fu * t + ph(fu)) + Ap * Hp); i ? ctx.lineTo(G1.X(t), y) : ctx.moveTo(G1.X(t), y); }
          for(let i = 400; i >= 0; i--){ const t = D * i / 400; ctx.lineTo(G1.X(t), G1.Y(Hu * Math.sin(TAU * fu * t + ph(fu)) - Ap * Hp)); }
          ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        }
        courbe(ctx, G1, t => Math.sin(TAU * fu * t), 0, D, C.green, 1.4, true, 300);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.8; ctx.beginPath();
        const ne = Math.floor(D * fe + 1e-9);
        for(let j = 0; j <= ne; j++){ const t = j / fe; j ? ctx.lineTo(G1.X(t), G1.Y(s(t))) : ctx.moveTo(G1.X(t), G1.Y(s(t))); }
        ctx.stroke();
        if(ne <= 120) for(let j = 0; j <= ne; j++){ const t = j / fe; ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(t), G1.Y(s(t)), 3.5, 0, TAU); ctx.fill(); }
        ctx.restore();
        legende(ctx, C, gx + 8, g1.y + 14, [[fl ? 'entrée du CAN (après filtre)' : 'entrée du CAN', T.chap], ['signal utile seul (2 Hz)', C.green, 'tiret'], ['échantillons reliés', C.accent]]);
        // spectre : signal utile, parasite à l'entrée du CAN, et sa trace après échantillonnage
        const [xm, nxm] = borne(Math.max(1.1 * fp, 1.1 * fe), compact ? 3 : 5), G2 = I.graphe(T, g2, { xmin: 0, xmax: xm, ymin: 0, ymax: 1.2, nx: nxm, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'amplitude (spectre)', titreX: 'fréquence (Hz)' });
        zone(ctx, C, G2, g2, fe / 2, xm);
        decouper(ctx, g2);
        if(fl) courbe(ctx, G2, H, 0, xm, C.accent2, 1.4, true, 600);
        const barre = (f, a, c) => { ctx.fillStyle = c; ctx.fillRect(G2.X(f) - 3, G2.Y(a), 6, G2.Y(0) - G2.Y(a)); };
        barre(fu, Hu, T.chap); barre(fp, Ap * Hp, C.muted);
        if(replie){
          barre(fa, Ap * Hp, C.accent);
          ctx.strokeStyle = C.accent; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(G2.X(fp), G2.Y(Ap * Hp) - 4); ctx.quadraticCurveTo((G2.X(fp) + G2.X(fa)) / 2, G2.Y(Ap * Hp) - 40, G2.X(fa), G2.Y(Ap * Hp) - 4); ctx.stroke(); ctx.setLineDash([]);
          const xa = G2.X(fa), ya = G2.Y(Ap * Hp) - 3; ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xa - 5, ya - 9); ctx.lineTo(xa + 5, ya - 9); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        verticale(ctx, C, G2, g2, fe / 2, 'f_e/2');
        const lg = [['signal utile', T.chap, 'barre'], [compact ? 'parasite' : 'parasite (entrée du CAN)', C.muted, 'barre']].concat(replie ? [['parasite replié', C.accent, 'barre']] : []).concat(fl && !compact ? [['filtre |H|', C.accent2, 'tiret']] : []);
        ctx.font = PETITE; const lw = Math.max(...lg.map(e => ctx.measureText(e[0]).width)) + 34;
        legende(ctx, C, compact ? Math.min(gx + gl - lw, Math.max(gx + gl - lw - 30, G2.X(fe / 2) + 44)) : gx + gl - 230, g2.y + 14, lg);
        if(fl && Hu < 0.9) badge('Coupure trop basse : le filtre atténue aussi le signal utile (|H| = ' + nb(Hu, 2) + ' à 2 Hz)', 'critique');
        else if(replie && resid > 0.05) badge('Le parasite de ' + nb(fp, 0) + ' Hz se replie à ' + nb(fa, 1) + ' Hz' + (fa <= 10 ? ', dans la bande du signal utile' : '') + ' : la mesure est faussée', 'critique');
        else if(replie) badge('Le filtre anti-repliement réduit le parasite avant l\'échantillonnage : repliement négligeable');
        else badge('Shannon respecté pour le parasite : il garde sa vraie fréquence et pourra être filtré numériquement');
        info([['Fréquence apparente du parasite', nb(fa, 1) + ' Hz' + (replie ? ' (repliée)' : ' (vraie)')], ['Filtre : atténuation |H| au parasite', fl ? nb(Hp, 3) : 'pas de filtre'], ['Filtre : atténuation |H| à 2 Hz (signal utile)', fl ? nb(Hu, 3) : 'pas de filtre'], ['Parasite résiduel / signal utile', nb(100 * resid, resid < 0.1 ? 1 : 0) + ' %'], ['Critère de Shannon pour le parasite', fe > 2 * fp ? 'respecté' : 'non respecté (il faudrait plus de ' + nb(2 * fp, 0) + ' Hz)']]);
        dessiner.etat = { mode, fa, replie, resid, Hu, Hp };
      }
    }
    window.drawCap = dessiner;

    document.querySelectorAll('#cap-simu [data-cap-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.capMode;
      document.querySelectorAll('#cap-simu [data-cap-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#cap-simu .sim-controls input, #cap-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
