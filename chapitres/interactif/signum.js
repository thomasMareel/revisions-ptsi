/* ===== Échantillonnage et traitement numérique du signal, 2ᵉ année (signum, préfixe snum) =====
   Schéma interactif du cours (§5-§6 : repliement, fréquence apparente |f₀ − m f_e|) et simulateur
   « Signal numérique » : échantillonnage (échantillons, fréquence apparente), spectre du signal
   échantillonné (motifs répétés tous les f_e), quantification (n bits, erreur, rapport signal sur bruit),
   filtrage numérique par moyenne glissante (signal bruité, réponse en fréquence). Socle :
   chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const fq = f => Math.abs(f) >= 1e3 ? nb(f / 1e3, Math.abs(f) >= 1e4 ? 1 : 2) + ' kHz' : nb(f, Math.abs(f) >= 100 ? 0 : 1) + ' Hz';
  // fréquence apparente : |f₀ − m f_e|, ramenée dans [0, f_e/2]
  const fapp = (f0, fe) => { const r = ((f0 % fe) + fe) % fe; return Math.min(r, fe - r); };

  /* ================= Schéma du cours ================= */

  /* §5-§6 — un sinus de fréquence f₀ échantillonné à f_e ; la sinusoïde de fréquence apparente passe par les mêmes points */
  I.figure('snum-repliement', {
    titre: 'Repliement : la sinusoïde de fréquence apparente passe par les mêmes échantillons',
    vue: [560, 260], vueEtroite: [360, 280],
    reglages: [{ id: 'r', lib: 'Rapport f₀ / f_e', min: 0.05, max: 1.5, pas: 0.01, val: 0.85, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, r = P.r, ra = fapp(r, 1);
      const x0 = 20, x1 = f.W - 16, yc = 160, A = N ? 60 : 70, nE = N ? 8 : 12;
      const X = k => x0 + (x1 - x0) * k / nE, Y = v => yc - A * v;
      el('line', { x1: x0, y1: yc, x2: x1, y2: yc, class: 'sk-axis' });
      const c1 = [], c2 = [];
      // signe de la sinusoïde apparente : sin(2π f₀ t) et sin(±2π f_app t) coïncident aux instants kT_e
      const sgn = (((r % 1) + 1) % 1) <= 0.5 ? 1 : -1;
      for(let i = 0; i <= 600; i++){ const k = nE * i / 600; c1.push([X(k), Y(Math.sin(TAU * r * k))]); c2.push([X(k), Y(sgn * Math.sin(TAU * ra * k))]); }
      el('polyline', { points: I.pts(c1), class: 'sk-green', 'stroke-width': 1.6 });
      el('polyline', { points: I.pts(c2), class: 'sk-chap', 'stroke-width': 2.2, 'stroke-dasharray': '6 4' });
      for(let k = 0; k <= nE; k++){ el('line', { x1: X(k), y1: yc, x2: X(k), y2: Y(Math.sin(TAU * r * k)), class: 'sk-ink', opacity: 0.4 }); el('circle', { cx: X(k), cy: Y(Math.sin(TAU * r * k)), r: 4.5, class: 'fl-accent' }); }
      texte(f.svg, 12, 22, 'f₀ = ' + nb(r, 2) + ' fe → fréquence apparente ' + nb(ra, 2) + ' fe', { class: 'lab-b' });
      texte(f.svg, 12, 40, r <= 0.5 ? 'fe > 2f₀ : critère de Shannon respecté' : (N ? 'fe < 2f₀ : repliement' : 'fe < 2f₀ : repliement, les échantillons ne distinguent pas les deux sinusoïdes'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('snum-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'echant';
    const P = {};
    const CTRL = { echant: ['f0', 'fe'], spectre: ['f0', 'fe'], quantif: ['nbits', 'amp'], filtre: ['M', 'fe', 'bruit'] };
    const TOUS = ['f0', 'fe', 'nbits', 'amp', 'M', 'bruit'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('f0-val').textContent = fq(P.f0); $('fe-val').textContent = fq(P.fe); $('nbits-val').textContent = nb(P.nbits, 0) + ' bits';
      $('amp-val').textContent = nb(P.amp, 2) + ' × pleine échelle'; $('M-val').textContent = nb(P.M, 0) + ' points'; $('bruit-val').textContent = nb(P.bruit, 2);
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 600; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    function point(ctx, x, y, c, r){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 4, 0, TAU); ctx.fill(); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 46 : 60, gl = W - gx - 16;
      const f0 = P.f0, fe = P.fe, Te = 1 / fe, fa = fapp(f0, fe), ok = fe > 2 * f0;

      if(mode === 'echant'){
        // signal sin(2π f₀ t) sur 12 périodes d'échantillonnage ; reconstruction idéale (formule de Shannon) à partir des échantillons
        const nE = compact ? 14 : 24, tmax = nE * Te, ks = [];
        for(let k = 0; k <= nE; k++) ks.push(k);
        const s = t => Math.sin(TAU * f0 * t);
        const sgn = (((f0 / fe) % 1) + 1) % 1 <= 0.5 ? 1 : -1;
        const g1 = { x: gx, y: 30, l: gl, h: H - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tmax, ymin: -1.25, ymax: 1.25, nx: compact ? 4 : 6, ny: 2, fmtX: v => nb(v * 1000, 2) + ' ms', fmtY: v => moins(nb(v, 0)), titreY: 'signal et échantillons', titreX: 't' });
        courbe(ctx, G1, s, 0, tmax, C.green, 1.6, false, 1500);
        courbe(ctx, G1, t => sgn * Math.sin(TAU * fa * t), 0, tmax, T.chap, 2.4, true, 800);
        ks.forEach(k => { const t = k * Te; ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G1.X(t), G1.Y(0)); ctx.lineTo(G1.X(t), G1.Y(s(t))); ctx.stroke(); point(ctx, G1.X(t), G1.Y(s(t)), C.accent, 4.5); });
        legende(ctx, C, gx + 8, g1.y + 14, [['signal analogique (f₀)', C.green], ['sinusoïde reconstruite (' + fq(fa) + ')', T.chap, true], ['échantillons', C.accent]]);
        badge(ok ? 'fe > 2f₀ : le signal est reconstruit sans ambiguïté' : 'fe < 2f₀ : repliement, on observe ' + fq(fa) + ' au lieu de ' + fq(f0), ok ? '' : 'critique');
        info([['Fréquence d\'échantillonnage f_e', fq(fe)], ['Fréquence apparente |f₀ − m f_e|', fq(fa)], ['Critère de Shannon f_e > 2f₀', ok ? 'respecté' : 'non respecté'],
          ['Échantillons par période du signal f_e/f₀', nb(fe / f0, 2)], ['Fréquence maximale acceptable f_e/2', fq(fe / 2)]]);
        dessiner.etat = { mode, fa, ok };
      }

      if(mode === 'spectre'){
        // raies en ±f₀ + m f_e ; bande de Nyquist [0, f_e/2] ; on affiche [0, 3 f_e]
        const fmax = 3 * fe, g1 = { x: gx, y: 30, l: gl, h: H - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: fmax, ymin: 0, ymax: 1.25, nx: 6, ny: 1, fmtX: v => nb(v / fe, 1) + ' fe', fmtY: null, titreY: 'spectre du signal échantillonné', titreX: 'f' });
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.1; ctx.fillRect(G1.X(0), g1.y, G1.X(fe / 2) - G1.X(0), g1.h); ctx.globalAlpha = 1;
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('bande [0, fe/2]', G1.X(0) + 4, g1.y + 4);
        for(let m = 0; m <= 4; m++) [m * fe + f0, m * fe - f0].forEach((fr, j) => {
          if(fr < 0 || fr > fmax) return;
          const orig = m === 0 && j === 0, c = orig ? C.green : C.accent;
          ctx.strokeStyle = c; ctx.lineWidth = orig ? 4 : 3; ctx.beginPath(); ctx.moveTo(G1.X(fr), G1.Y(0)); ctx.lineTo(G1.X(fr), G1.Y(orig ? 1 : 0.85)); ctx.stroke();
          point(ctx, G1.X(fr), G1.Y(orig ? 1 : 0.85), c, 4);
        });
        ctx.strokeStyle = T.chap; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G1.X(fa), G1.Y(0)); ctx.lineTo(G1.X(fa), G1.Y(1.15)); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, gx + gl - (compact ? 170 : 220), g1.y + 14, [['raie du signal f₀', C.green], ['motifs répétés ±f₀ + m·fe', C.accent], ['raie vue dans [0, fe/2]', T.chap, true]]);
        badge(ok ? 'Motifs séparés : un filtre passe-bas restitue le signal' : 'Motifs recouverts : la raie repliée tombe dans la bande utile', ok ? '' : 'critique');
        info([['Raie du signal', fq(f0)], ['Raie observée dans [0, f_e/2]', fq(fa)], ['Motif le plus proche de la bande utile', fq(Math.abs(fe - f0))], ['Fréquence de Nyquist f_e/2', fq(fe / 2)], ['Critère f_e > 2f_max', ok ? 'respecté' : 'non respecté']]);
        dessiner.etat = { mode, fa, ok };
      }

      if(mode === 'quantif'){
        // CAN de n bits sur ±1 (ΔU = 2) : pas q = ΔU/2ⁿ ; signal A sin(2πt) sur une période
        const n = P.nbits, q = 2 / Math.pow(2, n), A = P.amp, nE = 160;
        const Q = v => Math.max(-1, Math.min(1 - q, Math.round(v / q) * q));
        const s = t => A * Math.sin(TAU * t);
        const h1 = (H - 90) * 0.62, g1 = { x: gx, y: 30, l: gl, h: h1 }, g2 = { x: gx, y: 30 + h1 + 40, l: gl, h: H - 30 - h1 - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 1, ymin: -1.1, ymax: 1.1, nx: 4, ny: 4, fmtX: v => nb(v, 2) + ' T', fmtY: v => moins(nb(v, 1)), titreY: 'signal et valeurs numérisées (pleine échelle ±1)', titreX: 't' });
        courbe(ctx, G1, s, 0, 1, C.green, 1.6);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath();
        for(let k = 0; k <= nE; k++){ const t = k / nE, v = Q(s(t)); k ? ctx.lineTo(G1.X(t), G1.Y(v)) : ctx.moveTo(G1.X(t), G1.Y(v)); if(k < nE) ctx.lineTo(G1.X((k + 1) / nE), G1.Y(v)); }
        ctx.stroke();
        const em = q / 2 * 1.4;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 1, ymin: -em, ymax: em, nx: 4, ny: 2, fmtX: v => nb(v, 2) + ' T', fmtY: v => moins(nb(v / q, 1)) + ' q', titreY: 'erreur de quantification ε', titreX: 't' });
        let e2 = 0; ctx.fillStyle = C.accent;
        for(let k = 0; k < nE; k++){ const t = (k + 0.5) / nE, e = Q(s(t)) - s(t); e2 += e * e; point(ctx, G2.X(t), G2.Y(Math.max(-em, Math.min(em, e))), C.accent, 2.5); }
        const eeff = Math.sqrt(e2 / nE), rsb = 6.02 * n + 1.76, rsbMes = 20 * Math.log10((A / Math.SQRT2) / Math.max(eeff, 1e-12));
        badge(A > 1 ? 'Amplitude supérieure à la pleine échelle : écrêtage' : 'Pas q = ΔU/2ⁿ ; erreur dans [−q/2, q/2]', A > 1 ? 'critique' : '');
        info([['Pas de quantification q = ΔU/2ⁿ', I.sci(q, 2) + ' × pleine échelle'], ['Erreur efficace q/√12 (théorie)', I.sci(q / Math.sqrt(12), 2)], ['Erreur efficace mesurée', I.sci(eeff, 2)],
          ['RSB pour un sinus pleine échelle ≈ 6,02 n + 1,76', nb(rsb, 1) + ' dB'], ['RSB mesuré pour cette amplitude', nb(rsbMes, 1) + ' dB']]);
        dessiner.etat = { mode, q, eeff };
      }

      if(mode === 'filtre'){
        // x_k = sin(2π f₁ t) + bruit ; y_k = (1/M) Σ x_{k−j} ; |H(f)| = |sin(πMf/f_e)| / (M |sin(πf/f_e)|)
        const M = P.M, f1 = 50, b = P.bruit, nE = Math.round(4 * fe / f1), xs = [], ys = [];
        const br = k => b * (Math.sin(1.7 * k + 0.3) * 0.6 + Math.sin(2.9 * k + 1.1) * 0.5 + Math.sin(4.3 * k + 2.2) * 0.4);
        for(let k = 0; k <= nE; k++){ xs.push(Math.sin(TAU * f1 * k / fe) + br(k)); let s = 0, c = 0; for(let j = 0; j < M; j++){ if(k - j >= 0){ s += xs[k - j]; c++; } } ys.push(s / Math.max(1, c)); }
        const h1 = (H - 90) * 0.58, g1 = { x: gx, y: 30, l: gl, h: h1 }, g2 = { x: gx, y: 30 + h1 + 40, l: gl, h: H - 30 - h1 - 70 };
        const vm = 1 + 1.5 * b + 0.2;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 4 / f1, ymin: -vm, ymax: vm, nx: 4, ny: 2, fmtX: v => nb(v * 1000, 0) + ' ms', fmtY: v => moins(nb(v, 1)), titreY: 'signal de 50 Hz bruité et signal filtré', titreX: 't' });
        ctx.strokeStyle = C.green; ctx.lineWidth = 1; ctx.beginPath(); xs.forEach((v, k) => { const x = G1.X(k / fe), y = G1.Y(v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); ys.forEach((v, k) => { const x = G1.X(k / fe), y = G1.Y(v); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        legende(ctx, C, gx + 8, g1.y + 14, [['entrée xk', C.green], ['sortie yk (moyenne sur M points)', T.chap]]);
        const Hf = f => { const s = Math.sin(Math.PI * f / fe); return Math.abs(s) < 1e-12 ? 1 : Math.abs(Math.sin(Math.PI * M * f / fe)) / (M * Math.abs(s)); };
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: fe / 2, ymin: 0, ymax: 1.1, nx: 4, ny: 2, fmtX: v => fq(v), fmtY: v => nb(v, 1), titreY: 'réponse en fréquence |H(f)|', titreX: 'f' });
        courbe(ctx, G2, Hf, 0, fe / 2, T.chap, 2.2, false, 800);
        point(ctx, G2.X(f1), G2.Y(Hf(f1)), C.green, 5);
        badge(M === 1 ? 'M = 1 : aucun filtrage' : 'Moyenne glissante : passe-bas, zéros aux multiples de fe/M');
        info([['Gain à 50 Hz', nb(Hf(f1), 3)], ['Premier zéro de |H| (f_e/M)', fq(fe / M)], ['Retard introduit (M − 1)T_e/2', nb((M - 1) / (2 * fe) * 1000, 2) + ' ms'],
          ['Fréquence d\'échantillonnage', fq(fe)], ['Atténuation du bruit (rapport des écarts quadratiques)', nb(Math.sqrt(ys.slice(M).reduce((a, v, i) => a + (v - Math.sin(TAU * f1 * (i + M - (M - 1) / 2) / fe) * Hf(f1)) ** 2, 0) / Math.max(1, ys.length - M)) / Math.max(1e-9, Math.sqrt(xs.reduce((a, v, k) => a + (v - Math.sin(TAU * f1 * k / fe)) ** 2, 0) / xs.length)), 2)]]);
        dessiner.etat = { mode, H50: Hf(f1) };
      }
    }
    window.drawSnum = dessiner;

    document.querySelectorAll('#snum-simu [data-snum-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.snumMode;
      document.querySelectorAll('#snum-simu [data-snum-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#snum-simu .sim-controls input').forEach(inp => inp.addEventListener('input', () => dessiner()));
    lire();
  })();
})();
