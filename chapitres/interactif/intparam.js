/* ===== Intégrales à paramètre, 2ᵉ année (intparam, préfixe ipa) =====
   dépend : trace-maths
   Schémas interactifs du cours (§2 : x e^(−xt), d'aire 1 pour tout x > 0, sans majorant intégrable ;
   §3 : domination globale de e^(−xt)/(1 + t²) et locale de e^(−xt²) ; §6 : la fonction Γ, sa tangente et la
   relation Γ(x + 1) = x Γ(x)) et simulateur « Intégrales à paramètre » (drawIpa) : F(x) = ∫ e^(−xt)/(1 + t²) dt,
   ses dérivées sous l'intégrale et F'' + F = 1/x (§4) ; preuve de l'intégrale de Gauss par u + v = π/4 (§7) ;
   transformée de Laplace (§8). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, G = M.gamma, simp = M.simpson;
  const dec = v => v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2;
  const fm = v => nb(v, dec(v));
  // ∫₀^∞ par la variable u = t/(1 + t) ∈ [0, 1[ (Simpson), pour des intégrandes à décroissance lente
  const int0inf = (f, n) => simp(u => { if(u >= 1) u = 1 - 1e-7; const t = u / (1 - u); return f(t) / ((1 - u) * (1 - u)); }, 0, 1, n || 600);

  /* ---------- §2 : continuité sans domination ---------- */
  I.figure('ipa-continuite', {
    titre: 'Sans domination : x e⁻ˣᵗ a une aire égale à 1 pour tout x > 0, mais l\'intégrale vaut 0 pour x = 0',
    vue: [560, 270], vueEtroite: [360, 450],
    reglages: [{ id: 'x', lib: 'Paramètre x', min: 0.05, max: 3, pas: 0.01, val: 1, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, x = P.x;
      const g = Nn ? { x: 40, y: 46, l: 296, h: 230 } : { x: 40, y: 40, l: 320, h: 196 };
      const R = M.repere(f, g, { xmin: 0, xmax: 10, ymin: 0, ymax: 3.2, gx: [1, 2, 4, 6, 8, 10], gy: [1, 2, 3], nomX: 't' });
      const h = t => x * Math.exp(-x * t);
      M.aire(f, R, h, 0, 10, 'fl-accent-soft', 200);
      M.trace(f, R, t => 1 / (Math.E * t), 0.08, 10, { cls: 'sk-ink', w: 1.8, tiret: '7 4' });
      M.trace(f, R, h, 0, 10, { cls: 'sk-chap', w: 2.4 });
      if(1 / x <= 10) M.point(f, R, 1 / x, x / Math.E, 'fl-ink', 4);
      const tx = Nn ? 14 : 382, ty = Nn ? 318 : 66, dy = 21, a10 = 1 - Math.exp(-10 * x);
      texte(f.svg, tx, ty, 'aire sur [0, +∞[ : 1', { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'dont ' + nb(a10, 3) + ' sur [0, 10]', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'g(x) = 1 pour x > 0, g(0) = 0', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'meilleur majorant : 1/(e t)', { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, 'non intégrable en +∞ (tirets)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §3 : domination globale, domination locale ---------- */
  I.figure('ipa-domination', {
    titre: 'Domination : une même fonction intégrable φ majore |f(x, t)| pour tous les x considérés',
    vue: [560, 270], vueEtroite: [360, 450],
    reglages: [
      { id: 'x', lib: 'Paramètre x', min: 0.02, max: 3, pas: 0.01, val: 1, fmt: v => nb(v, 2) },
      { id: 'a', lib: 'Borne a de la domination locale (x ≥ a)', min: 0.1, max: 2, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) },
      { id: 'd', type: 'choix', lib: 'Domination', options: [['glob', 'globale : e⁻ˣᵗ/(1 + t²)'], ['loc', 'locale : exp(−xt²)']], val: 'glob' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, x = P.x, glob = P.d === 'glob';
      if(f.reglage.a) f.reglage.a.el.style.display = glob ? 'none' : '';
      const g = Nn ? { x: 40, y: 46, l: 296, h: 230 } : { x: 40, y: 40, l: 320, h: 196 };
      const R = M.repere(f, g, { xmin: 0, xmax: 6, ymin: 0, ymax: 1.15, gx: [1, 2, 3, 4, 5, 6], gy: [0.5, 1], fx: fm, fy: fm, nomX: 't' });
      const phi = glob ? (t => 1 / (1 + t * t)) : (t => Math.exp(-P.a * t * t)), h = glob ? (t => Math.exp(-x * t) / (1 + t * t)) : (t => Math.exp(-x * t * t));
      const domine = glob || x >= P.a - 1e-9;
      M.aire(f, R, phi, 0, 6, 'fl-green-soft');
      M.trace(f, R, phi, 0, 6, { cls: 'sk-green', w: 2 });
      M.trace(f, R, h, 0, 6, { cls: domine ? 'sk-chap' : 'sk-accent', w: 2.4 });
      const val = glob ? int0inf(h) : 0.5 * Math.sqrt(Math.PI / x);
      const tx = Nn ? 14 : 382, ty = Nn ? 318 : 66, dy = 21;
      texte(f.svg, tx, ty, glob ? 'φ(t) = 1/(1 + t²) (vert)' : 'φₐ(t) = exp(−at²), a = ' + nb(P.a, 2), { class: 'lab-b lab-green' });
      texte(f.svg, tx, ty + dy, glob ? 'majore f(x, t) pour tout x ≥ 0' : 'majore f(x, t) pour x ≥ a seulement', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, domine ? 'x = ' + nb(x, 2) + ' : courbe sous φ' : 'x = ' + nb(x, 2) + ' < a : au-dessus de φₐ', { class: domine ? 'lab-chap' : 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, (glob ? 'F(x) ≈ ' : 'F(x) = ½√(π/x) ≈ ') + nb(val, 4), { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, glob ? 'F continue sur [0, +∞[' : 'F continue sur [a, +∞[ pour tout a > 0', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : la fonction Γ ---------- */
  const dG = x => (G(x + 1e-5) - G(x - 1e-5)) / 2e-5;
  I.figure('ipa-gamma', {
    titre: 'La fonction Γ : convexe, tend vers +∞ en 0⁺, Γ(n + 1) = n!, et Γ(x + 1) = x Γ(x)',
    vue: [560, 280], vueEtroite: [360, 460],
    reglages: [{ id: 'x', lib: 'Point x', min: 0.3, max: 4, pas: 0.01, val: 2.4, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, x = P.x;
      const g = Nn ? { x: 36, y: 40, l: 300, h: 250 } : { x: 40, y: 34, l: 320, h: 214 };
      const R = M.repere(f, g, { xmin: 0, xmax: 5, ymin: 0, ymax: 8, gx: [1, 2, 3, 4, 5], gy: [1, 2, 4, 6, 8], nomX: 'x', nomY: 'y' });
      M.trace(f, R, G, 0.1, 5, { cls: 'sk-accent', w: 2.4, n: 400 });
      [[1, 1], [2, 1], [3, 2], [4, 6]].forEach(([a, b]) => M.point(f, R, a, b, 'fl-ink', 3.6));
      M.point(f, R, 1.4616, 0.8856, 'fl-green', 4);
      const y = G(x), p = dG(x);
      M.ligne(f, R, [[x - 0.9, y - 0.9 * p], [x + 0.9, y + 0.9 * p]].map(([a, b]) => [a, Math.max(-1, Math.min(9, b))]), 'sk-chap', 1.8);
      M.point(f, R, x, y, 'fl-chap', 5);
      if(x + 1 <= 5 && x * y <= 8){ M.point(f, R, x + 1, x * y, 'fl-accent2', 5); el('line', { x1: R.X(x), y1: R.Y(y), x2: R.X(x + 1), y2: R.Y(x * y), class: 'sk-dash' }); }
      const tx = Nn ? 14 : 382, ty = Nn ? 344 : 60, dy = 21;
      texte(f.svg, tx, ty, 'Γ(' + nb(x, 2) + ') ≈ ' + nb(y, 4), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'Γ\'(x) ≈ ' + nb(p, 4) + ' (tangente)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'Γ(x + 1) = x Γ(x) ≈ ' + nb(x * y, 3), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'minimum ≈ 0,8856 en 1,4616', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'Γ\'\'(x) = ∫ (ln t)² tˣ⁻¹ e⁻ᵗ dt > 0', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const F0 = x => int0inf(t => Math.exp(-x * t) / (1 + t * t));
  const F1 = x => -int0inf(t => t * Math.exp(-x * t) / (1 + t * t));
  const F2 = x => int0inf(t => t * t * Math.exp(-x * t) / (1 + t * t));
  const erfInt = x => simp(t => Math.exp(-t * t), 0, x, 200);
  const LAP = {
    un: { f: t => 1, L: p => 1 / p, a: () => 0, nom: 'f(t) = 1', Ls: '1/p' },
    t: { f: t => t, L: p => 1 / (p * p), a: () => 0, nom: 'f(t) = t', Ls: '1/p²' },
    exp: { f: (t, k) => Math.exp(k * t), L: (p, k) => 1 / (p - k), a: k => k, nom: 'f(t) = eᵃᵗ', Ls: '1/(p − a)' },
    sin: { f: (t, k) => Math.sin(k * t), L: (p, k) => k / (p * p + k * k), a: () => 0, nom: 'f(t) = sin(ωt)', Ls: 'ω/(p² + ω²)' },
    cos: { f: (t, k) => Math.cos(k * t), L: (p, k) => p / (p * p + k * k), a: () => 0, nom: 'f(t) = cos(ωt)', Ls: 'p/(p² + ω²)' }
  };
  const dessiner = M.simulateur('ipa', {
    mode: 'fonction',
    modes: { fonction: ['x'], gauss: ['xg'], laplace: ['lf', 'k', 'p'] },
    fmt: { x: v => nb(v, 2), xg: v => nb(v, 2), k: v => nb(v, 1), p: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      const gA = { x: 54, y: 44, l: W - 86, h: (H - 120) * 0.5 }, gB = { x: 54, y: gA.y + gA.h + 58, l: W - 86, h: (H - 120) * 0.5 };
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 2, g.l, g.h + 4); ctx.clip(); };

      if(mode === 'fonction'){
        const x = P.x, a = Math.max(0.05, x / 2);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 8, ymin: -0.6, ymax: 1.1, gx: [0, 2, 4, 6, 8], gy: [-0.5, 0, 0.5, 1], fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 't', titre: 'f(x, t) = e⁻ˣᵗ/(1 + t²) (couleur), ∂f/∂x (rouge) et leurs dominations sur [a, +∞[, a = x/2 (tirets)' });
        clip(gA);
        M.aireToile(T, RA, t => Math.exp(-x * t) / (1 + t * t), 0, 8, T.chap, 0.15);
        M.courbe(T, RA, t => 1 / (1 + t * t), 0, 8, C.green, 1.6, [6, 4]);
        M.courbe(T, RA, t => -t * Math.exp(-a * t), 0, 8, C.amber, 1.6, [6, 4]);
        M.courbe(T, RA, t => Math.exp(-x * t) / (1 + t * t), 0, 8, T.chap, 2.4);
        M.courbe(T, RA, t => -t * Math.exp(-x * t) / (1 + t * t), 0, 8, C.accent, 2.2);
        ctx.restore();
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 4, ymin: -1, ymax: 1.6, gx: [0, 1, 2, 3, 4], gy: [-1, -0.5, 0, 0.5, 1, 1.5], fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 'x', titre: 'F(x) (couleur), F\'(x) (rouge), F\'\'(x) (vert), et 1/x − F(x) (tirets)' });
        clip(gB);
        const xs = []; for(let i = 1; i <= 90; i++) xs.push(0.04 + 3.96 * i / 90);
        const tr = (fn, c, lw, ti) => M.trait(ctx, xs.map(v => [RB.X(v), RB.Y(Math.max(-1.2, Math.min(1.8, fn(v))))]), c, lw, ti);
        tr(F0, T.chap, 2.4); tr(F1, C.accent, 2); tr(F2, C.green, 2); tr(v => 1 / v - F0(v), C.ink, 1.4, [5, 4]);
        M.trait(ctx, [[RB.X(x), gB.y], [RB.X(x), gB.y + gB.h]], C.muted, 1, [3, 3]);
        M.disque(ctx, RB.X(x), RB.Y(F0(x)), 5, T.chap);
        ctx.restore();
        const v0 = F0(x), v1 = F1(x), v2 = F2(x), dn = (F0(x + 1e-3) - F0(x - 1e-3)) / 2e-3;
        S.badge('Domination de ∂f/∂x par t e⁻ᵃᵗ sur [a, +∞[ : F est de classe C² sur ]0, +∞[ et F\'\' + F = 1/x');
        S.info([['F(x)', nb(v0, 5)], ['F\'(x) sous l\'intégrale', nb(v1, 5)], ['F\'(x) par taux d\'accroissement', nb(dn, 5)], ['F\'\'(x) + F(x)', nb(v2 + v0, 5)], ['1/x', nb(1 / x, 5)]]);
        return { F: v0 };
      }

      if(mode === 'gauss'){
        const x = P.xg;
        const u = v => Math.pow(erfInt(v), 2), w = v => simp(t => Math.exp(-v * v * (1 + t * t)) / (1 + t * t), 0, 1, 80);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 1, ymin: 0, ymax: 1.05, gx: [0, 0.25, 0.5, 0.75, 1], gy: [0, 0.5, 1], fx: fm, fy: fm, nomX: 't', titre: 'intégrande de v(x) : t ↦ exp(−x²(1 + t²))/(1 + t²) sur [0, 1] (aire v(x))' });
        clip(gA);
        M.aireToile(T, RA, t => Math.exp(-x * x * (1 + t * t)) / (1 + t * t), 0, 1, C.accent2, 0.18);
        M.courbe(T, RA, t => 1 / (1 + t * t), 0, 1, C.muted, 1.4, [5, 4]);
        M.courbe(T, RA, t => Math.exp(-x * x * (1 + t * t)) / (1 + t * t), 0, 1, C.accent2, 2.4);
        ctx.restore();
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 3, ymin: 0, ymax: 0.9, gx: [0, 0.5, 1, 1.5, 2, 2.5, 3], gy: [0, 0.2, 0.4, 0.6, 0.8], fx: fm, fy: fm, nomX: 'x', titre: 'u(x) = (∫ de 0 à x de exp(−t²) dt)² (couleur), v(x) (bleu) et u + v (vert)' });
        const xs = []; for(let i = 0; i <= 90; i++) xs.push(3 * i / 90);
        const us = xs.map(u), vs = xs.map(w);
        M.trait(ctx, [[gB.x, RB.Y(Math.PI / 4)], [gB.x + gB.l, RB.Y(Math.PI / 4)]], C.muted, 1, [3, 3]);
        M.trait(ctx, xs.map((v, i) => [RB.X(v), RB.Y(us[i])]), T.chap, 2.4);
        M.trait(ctx, xs.map((v, i) => [RB.X(v), RB.Y(vs[i])]), C.accent2, 2.2);
        M.trait(ctx, xs.map((v, i) => [RB.X(v), RB.Y(us[i] + vs[i])]), C.green, 2.2);
        M.txt(ctx, 'π/4', gB.x + gB.l - 4, RB.Y(Math.PI / 4) - 11, C.green, 'right', 13, true);
        const ux = u(x), vx = w(x);
        M.disque(ctx, RB.X(x), RB.Y(ux), 5, T.chap); M.disque(ctx, RB.X(x), RB.Y(vx), 5, C.accent2);
        S.badge('u\' + v\' = 0 : u + v reste égale à π/4, et v(x) → 0 donne ∫ exp(−t²) = √π/2');
        S.info([['u(x)', nb(ux, 5)], ['v(x)', nb(vx, 5)], ['u(x) + v(x)', nb(ux + vx, 6)], ['π/4', nb(Math.PI / 4, 6)], ['√u(x) → √π/2 ≈ 0,886227', nb(Math.sqrt(ux), 6)]]);
        return { s: ux + vx };
      }

      if(mode === 'laplace'){
        const L = LAP[P.lf], k = P.k, al = L.a(k), p = Math.max(P.p, al + 0.05);
        const kv = S.$('k-ctrl'); if(kv) kv.style.display = (P.lf === 'exp' || P.lf === 'sin' || P.lf === 'cos') ? '' : 'none';
        S.lib('k', P.lf === 'exp' ? 'Coefficient a' : 'Pulsation ω');
        const h = t => L.f(t, k) * Math.exp(-p * t);
        const vals = []; for(let i = 0; i <= 200; i++) vals.push(h(10 * i / 200));
        const ya = Math.min(-0.2, Math.min(...vals) * 1.15), yb = Math.max(0.5, Math.max(...vals) * 1.15);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 10, ymin: ya, ymax: yb, gx: [0, 2, 4, 6, 8, 10], gy: [ya, 0, yb].map(v => +v.toFixed(2)), fx: v => nb(v, 0), fy: v => nb(v, 2), nomX: 't', titre: 'f(t) e⁻ᵖᵗ : son aire est la transformée de Laplace en p' });
        clip(gA);
        M.aireToile(T, RA, h, 0, 10, T.chap, 0.18, 300); M.courbe(T, RA, t => L.f(t, k), 0, 10, C.muted, 1.4, [5, 4]); M.courbe(T, RA, h, 0, 10, T.chap, 2.4, null, 600);
        ctx.restore();
        const pa = al + 0.05, pb = al + 6, Lv = q => L.L(q, k), lv = []; for(let i = 0; i <= 120; i++){ const q = pa + (pb - pa) * i / 120; lv.push(Lv(q)); }
        const ly = Math.min(-0.2, Math.min(...lv)), lyb = Math.min(5, Math.max(1, Math.max(...lv) * 1.1));
        const RB = M.repereToile(T, gB, { xmin: al, xmax: pb, ymin: ly, ymax: lyb, gx: [0, 1, 2, 3, 4, 5, 6].map(v => +(al + v).toFixed(2)), gy: [0, 1, 2, 3, 4, 5].filter(v => v <= lyb), fx: v => nb(v, dec(v)), fy: v => nb(v, 0), axeY: al, nomX: 'p', titre: 'transformée de Laplace ℒf(p) = ' + L.Ls + ', définie pour p > ' + nb(al, 1) });
        clip(gB);
        M.courbe(T, RB, Lv, pa, pb, C.accent, 2.4); M.disque(ctx, RB.X(p), RB.Y(Math.min(lyb, Lv(p))), 5.5, T.chap);
        ctx.restore();
        const num = simp(h, 0, 60, 6000);
        S.badge('|f(t) e⁻ᵖᵗ| ≤ M exp(−(p − α)t) : intégrale absolument convergente pour p > α = ' + nb(al, 1));
        S.info([['Fonction', L.nom], ['Transformée exacte', L.Ls], ['ℒf(p) exacte', nb(Lv(p), 5)], ['Intégrale calculée (Simpson sur [0, 60])', nb(num, 5)], ['Quand p → +∞', 'ℒf(p) → 0']]);
        return { L: Lv(p) };
      }
    }
  });
  if(dessiner) window.drawIpa = dessiner;
})();
