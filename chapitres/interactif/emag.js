/* ===== Champ magnétique et actions de Laplace, 1ʳᵉ année (emag, préfixe emag) =====
   dépend : champ-b
   Schémas interactifs du cours (§8 force de Laplace en 3D ; §10 couple sur un cadre en 3D) et simulateur
   « Cartes de champ magnétique en 3D » (module partagé champ-b.js) avec un cas de plus, « Moment dans un
   champ uniforme » : aimant ou spire de moment M, couple, énergie potentielle, oscillations, équilibre
   stable ou instable. Socle : chapitres/interactif/commun.js. docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;

  /* ================= Schémas du cours ================= */

  /* §8 — force de Laplace sur un conducteur rectiligne : F = I L ∧ B, perpendiculaire à L et à B */
  I.figure('emag-laplace', {
    titre: 'Force de Laplace sur un conducteur rectiligne dans un champ uniforme',
    vue: [560, 330], vueEtroite: [360, 330],
    troisD: { az: -35, el: 20, f: 110, fEtroit: 72 },
    reglages: [
      { id: 'a', lib: 'Angle entre l\'axe du conducteur et B', min: 0, max: 180, pas: 1, val: 90, fmt: v => nb(v, 0) + '°' },
      { id: 's', lib: 'Sens du courant', type: 'choix', options: [['1', 'vers +x'], ['-1', 'vers −x']], val: '1' }
    ],
    dessiner(f){
      const { P } = f, a = P.a * RAD, s = +P.s, prims = [];
      const b = [Math.cos(a), 0, Math.sin(a)];                   // B dans le plan horizontal (x, z)
      // lignes de champ uniformes (plan horizontal)
      for(const u of [-1, -0.5, 0, 0.5, 1]) for(const v of [-0.5, 0.5]){
        const o = [-b[2] * u * 1.1, v * 0.9 - 0.2, b[0] * u * 1.1];
        prims.push({ k: 'seg', a: [o[0] - b[0] * 1.3, o[1], o[2] - b[2] * 1.3], b: [o[0] + b[0] * 1.3, o[1], o[2] + b[2] * 1.3], c: 'green', l: 1.2, fleche: true, tete: 7, opac: true });
      }
      prims.push({ k: 'txt', p: [b[0] * 1.45, 0.35, b[2] * 1.45], t: 'B', c: 'green', gras: true });
      // conducteur (axe x) et courant
      prims.push({ k: 'seg', a: [-1.2, 0, 0], b: [1.2, 0, 0], c: 'amber', l: 4 });
      prims.push({ k: 'seg', a: [-0.25 * s, 0, 0], b: [0.35 * s, 0, 0], c: 'amber', l: 3, fleche: true, tete: 11, dz: 0.2 });
      prims.push({ k: 'txt', p: [0.4 * s, 0.14, 0], t: 'I', c: 'amber', it: true, gras: true });
      // F = I L ∧ B : L = s·eₓ ; eₓ ∧ (cos a, 0, sin a) = (0, −sin a, 0)
      const F = -s * Math.sin(a), L = 1.1 * F;
      if(Math.abs(L) > 0.02) prims.push({ k: 'seg', a: [0, 0, 0], b: [0, L, 0], c: 'accent', l: 3.4, fleche: true, tete: 12, dz: 0.3 }, { k: 'txt', p: [0.1, L * 1.1, 0], t: 'F', c: 'accent', gras: true });
      // angle α entre I·L (sens du courant) et B, dans le plan horizontal
      const f0 = s > 0 ? 0 : Math.PI, al = Math.abs(a - f0), arc = [];
      for(let i = 0; i <= 24; i++){ const t = f0 + (a - f0) * i / 24; arc.push([0.45 * Math.cos(t), 0, 0.45 * Math.sin(t)]); }
      if(al > 0.05) prims.push({ k: 'ligne', pts: arc, c: 'muted', l: 1 }, { k: 'txt', p: [0.58 * Math.cos((a + f0) / 2), 0.05, 0.58 * Math.sin((a + f0) / 2)], t: 'α', c: 'muted', it: true });
      f.scene(prims);
      I.texte(f.svg, 12, 22, 'α = ' + nb(al / RAD, 0) + '° : F = I·L·B·sin α = ' + nb(Math.abs(Math.sin(a)), 2) + ' × I·L·B', { class: 'lab-b' });
      I.texte(f.svg, 12, 42, Math.abs(Math.sin(a)) < 0.02 ? 'conducteur parallèle à B : aucune force' : 'F ⟂ conducteur et ⟂ B ; (I·L, B, F) direct', { class: 'lab-muted' });
      return {};
    }
  });

  /* §10 — couple sur un cadre rectangulaire : forces sur les côtés parallèles à l'axe, Γ = M ∧ B */
  I.figure('emag-couple', {
    titre: 'Cadre rectangulaire parcouru par un courant dans un champ uniforme : forces et couple',
    vue: [560, 340], vueEtroite: [360, 340],
    troisD: { az: -28, el: 22, f: 105, fEtroit: 68 },
    reglages: [{ id: 't', lib: 'Angle θ entre la normale n et B', min: 0, max: 360, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' }],
    dessiner(f){
      const { P } = f, t = P.t * RAD, prims = [], a = 0.8, b = 0.55;
      // cadre : côtés de longueur 2a parallèles à l'axe Δ (y), largeur 2b ; normale n = (cos t, 0, −sin t)
      const n = [Math.cos(t), 0, -Math.sin(t)], u = [Math.sin(t), 0, Math.cos(t)];   // u : direction de la largeur (⟂ n, horizontale)
      const pt = (su, y) => [su * b * u[0], y, su * b * u[2]];
      const coins = [pt(-1, -a), pt(1, -a), pt(1, a), pt(-1, a)];
      prims.push({ k: 'poly', pts: coins, c: 'amber', a: 0.08, opac: true });
      prims.push({ k: 'ligne', pts: coins.concat([coins[0]]), c: 'amber', l: 3, pas: 1 });
      // courant : descend sur le côté (+u), monte sur le côté (−u) ; n = u ∧ (−e_y) par la main droite
      prims.push({ k: 'seg', a: pt(1, 0.2), b: pt(1, -0.25), c: 'amber', l: 3, fleche: true, tete: 10, dz: 0.1 }, { k: 'seg', a: pt(-1, -0.2), b: pt(-1, 0.25), c: 'amber', l: 3, fleche: true, tete: 10, dz: 0.1 });
      prims.push({ k: 'txt', p: pt(1.3, 0.45), t: 'I', c: 'amber', it: true, gras: true }, { k: 'txt', p: pt(1.3, -0.75), t: 'a', c: 'ink', it: true }, { k: 'txt', p: pt(0.5, -a - 0.18), t: 'b', c: 'ink', it: true });
      // axe Δ
      prims.push({ k: 'seg', a: [0, -a - 0.45, 0], b: [0, a + 0.55, 0], c: 'muted', l: 1, tiret: true }, { k: 'txt', p: [0.06, a + 0.62, 0], t: 'Δ', c: 'muted', it: true });
      // B uniforme selon x
      for(const y of [-a - 0.2, a + 0.2]) for(const z of [-0.6, 0.6]) prims.push({ k: 'seg', a: [-1.5, y, z], b: [1.5, y, z], c: 'green', l: 1.1, fleche: true, tete: 7, opac: true });
      prims.push({ k: 'txt', p: [1.6, a + 0.2, 0.6], t: 'B', c: 'green', gras: true });
      // forces sur les côtés parallèles à Δ : F = I·(∓a e_y) ∧ B e_x = ± a I B e_z (opposées : un couple)
      const Fz = 0.6;
      prims.push({ k: 'seg', a: pt(1, 0), b: [pt(1, 0)[0], 0, pt(1, 0)[2] + Fz], c: 'accent', l: 3, fleche: true, tete: 10, dz: 0.2 });
      prims.push({ k: 'seg', a: pt(-1, 0), b: [pt(-1, 0)[0], 0, pt(-1, 0)[2] - Fz], c: 'accent', l: 3, fleche: true, tete: 10, dz: 0.2 });
      prims.push({ k: 'txt', p: [pt(1, 0)[0] + 0.08, 0.12, pt(1, 0)[2] + Fz], t: 'F₁', c: 'accent', gras: true });
      prims.push({ k: 'txt', p: [pt(-1, 0)[0] + 0.08, 0.12, pt(-1, 0)[2] - Fz], t: 'F₂', c: 'accent', gras: true });
      // normale n et moment M = I S n
      prims.push({ k: 'seg', a: [0, 0, 0], b: [n[0] * 0.9, 0, n[2] * 0.9], c: 'ink', l: 2.6, fleche: true, tete: 10, dz: 0.3 }, { k: 'txt', p: [n[0] * 1.02, 0.1, n[2] * 1.02], t: 'n', c: 'ink', gras: true });
      f.scene(prims);
      const g = Math.sin(t);
      I.texte(f.svg, 12, 22, 'Γ = M·B·sin θ = ' + nb(g, 2).replace('-', '−') + ' × M·B   (M = I·S)', { class: 'lab-b' });
      I.texte(f.svg, 12, 42, Math.abs(g) < 0.02 ? (Math.cos(t) > 0 ? 'n parallèle à B : équilibre stable' : 'n antiparallèle à B : équilibre instable') : 'le couple fait tourner n vers B', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    if(!I.champB) return;
    const $ = id => document.getElementById('emag-' + id);
    // état de l'aiguille (moment M dans B uniforme horizontal) : θ angle de M avec B
    const S = { th: 0, om: 0, hist: [], t: 0, lache: false };
    const lireP = () => ({ B: +$('Bu').value * 1e-3, M: +$('M').value, J: +$('J').value * 1e-6, th0: +$('th0').value * RAD, am: +$('am').value });
    function textes(P){
      $('Bu-val').textContent = nb(P.B * 1e3, 1) + ' mT'; $('M-val').textContent = nb(P.M, 2) + ' A·m²';
      $('J-val').textContent = nb(P.J * 1e6, 0) + ' × 10⁻⁶ kg·m²'; $('th0-val').textContent = nb(P.th0 / RAD, 0).replace('-', '−') + '°';
      $('am-val').textContent = nb(P.am, 2); $('lache-val').textContent = $('lache').checked ? 'oui' : 'non';
    }
    const moment = {
      ctrl: ['Bu', 'M', 'J', 'th0', 'am', 'lache'],
      entrer(){ S.lache = false; $('lache').checked = false; S.th = +$('th0').value * RAD; S.om = 0; S.hist = []; S.t = 0; },
      dessiner(T){
        const { ctx, W, H, C } = T, P = lireP();
        textes(P);
        if(!S.lache) S.th = P.th0;
        const compact = W < 560;
        // zone de l'aiguille
        const zl = compact ? W : W * 0.5, zh = compact ? H * 0.5 : H, cx = zl / 2, cy = zh / 2, R = Math.min(zl, zh) * 0.32;
        ctx.globalAlpha = 0.4;
        for(let k = -3; k <= 3; k++){ const y = cy + k * zh * 0.13; I.fleche(ctx, 14, y, zl - 14, y, T.chap, 1.2, 8); }
        ctx.globalAlpha = 1;
        ctx.fillStyle = T.chap; ctx.font = '600 14px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
        ctx.fillText('B', zl - 16, cy - zh * 0.39 - 4);
        // aiguille : losange, pôle nord (côté M) à l'encre accent, pôle sud en accent2
        const c = Math.cos(S.th), s = Math.sin(S.th), w = R * 0.16;
        const pN = [cx + R * c, cy - R * s], pS = [cx - R * c, cy + R * s], pg = [cx - w * s, cy - w * c], pd = [cx + w * s, cy + w * c];
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(pN[0], pN[1]); ctx.lineTo(pg[0], pg[1]); ctx.lineTo(pd[0], pd[1]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.muted; ctx.beginPath(); ctx.moveTo(pS[0], pS[1]); ctx.lineTo(pg[0], pg[1]); ctx.lineTo(pd[0], pd[1]); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('M', cx + (R + 16) * c, cy - (R + 16) * s);
        // couple : arc fléché, longueur ∝ |sin θ|
        const G = -P.M * P.B * Math.sin(S.th), ga = Math.abs(Math.sin(S.th));
        if(ga > 0.03){
          const r2 = R * 0.55, sg = Math.sign(G), a0 = -S.th, a1 = a0 - sg * ga * 1.3;
          ctx.strokeStyle = C.green; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(cx, cy, r2, a0, a1, sg > 0); ctx.stroke();
          const ex = cx + r2 * Math.cos(a1), ey = cy + r2 * Math.sin(a1), tx = -Math.sin(a1) * -sg, ty = Math.cos(a1) * -sg;
          I.fleche(ctx, ex - tx * 6, ey - ty * 6, ex + tx * 4, ey + ty * 4, C.green, 2.4, 10);
          ctx.fillStyle = C.green; ctx.fillText('Γ', cx + (r2 + 14) * Math.cos((a0 + a1) / 2), cy + (r2 + 14) * Math.sin((a0 + a1) / 2));
        }
        // graphes : énergie potentielle Ep(θ) et θ(t)
        const gx = compact ? 44 : zl + 50, gl = (compact ? W : W - zl) - (compact ? 44 : 50) - 14;
        const gh = compact ? (H - zh - 70) / 2 : (H - 110) / 2;
        const gy1 = compact ? zh + 24 : 30, gy2 = gy1 + gh + 40;
        const MB = P.M * P.B;
        const G1 = I.graphe(T, { x: gx, y: gy1, l: gl, h: gh }, { xmin: -180, xmax: 180, ymin: -1.1, ymax: 1.1, nx: 4, ny: 2, fmtX: v => nb(v, 0) + '°', fmtY: v => nb(v, 0).replace('-', '−'), titreY: 'Eₚ / MB = −cos θ', titreX: 'θ' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath();
        for(let i = 0; i <= 180; i++){ const th = -180 + 2 * i; const y = -Math.cos(th * RAD); i ? ctx.lineTo(G1.X(th), G1.Y(y)) : ctx.moveTo(G1.X(th), G1.Y(y)); }
        ctx.stroke();
        const thd = ((S.th / RAD + 540) % 360) - 180;
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(thd), G1.Y(-Math.cos(S.th)), 5, 0, TAU); ctx.fill();
        // énergie mécanique (en unités de MB)
        const Em = (0.5 * P.J * S.om * S.om - MB * Math.cos(S.th)) / MB;
        if(S.lache && Em < 1.1){ ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(G1.X(-180), G1.Y(Em)); ctx.lineTo(G1.X(180), G1.Y(Em)); ctx.stroke(); ctx.setLineDash([]); }
        const tmax = 10;
        const G2 = I.graphe(T, { x: gx, y: gy2, l: gl, h: gh }, { xmin: 0, xmax: tmax, ymin: -180, ymax: 180, nx: 5, ny: 2, fmtX: v => nb(v, 0) + ' s', fmtY: v => nb(v, 0).replace('-', '−') + '°', titreY: 'θ(t)', titreX: 't' });
        if(S.hist.length > 1){ ctx.strokeStyle = C.accent; ctx.lineWidth = 1.8; ctx.beginPath(); const t0 = Math.max(0, S.t - tmax); S.hist.forEach((h, i) => { const x = G2.X(h[0] - t0), y = G2.Y(((h[1] / RAD + 540) % 360) - 180); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
        const T0 = TAU * Math.sqrt(P.J / MB);
        const etat = Math.abs(Math.sin(S.th)) < 0.03 ? (Math.cos(S.th) > 0 ? 'équilibre stable (M parallèle à B)' : 'équilibre instable (M antiparallèle à B)') : (S.lache ? 'oscille autour de θ = 0' : 'lâche l\'aiguille pour la voir tourner');
        $('badge').textContent = Math.cos(S.th) > 0.999 ? 'Équilibre stable : Eₚ minimale' : (Math.cos(S.th) < -0.999 ? 'Équilibre instable : Eₚ maximale' : 'Couple de rappel vers B');
        T.info([['Couple Γ = −MB sin θ', I.sci(G, 2) + ' N·m'], ['Énergie potentielle Eₚ = −MB cos θ', I.sci(-MB * Math.cos(S.th), 2) + ' J'],
          ['Période des petites oscillations 2π√(J/MB)', nb(T0, 2) + ' s'], ['État', etat], ['Angle θ', nb(thd, 0).replace('-', '−') + '°']]);
      }
    };
    const d = I.champB.creer('emag', ['aimant', 'fil', 'deuxfils', 'spire', 'bobine', 'tournant', 'moment'], { moment });
    window.drawEmagB = d;
    // dynamique : J θ'' = −MB sin θ − k θ' (k : amortissement relatif à √(J·MB)), Runge-Kutta 4
    I.animer({
      joue: () => d.mode() === 'moment' && S.lache && I.affiche($('canvas')),
      avance(dt){
        const P = lireP(), MB = P.M * P.B, k = P.am * 2 * Math.sqrt(P.J * MB);
        const acc = (th, om) => (-MB * Math.sin(th) - k * om) / P.J;
        const n = 8, h = dt / n;
        for(let i = 0; i < n; i++){
          const a1 = acc(S.th, S.om), v1 = S.om;
          const a2 = acc(S.th + h / 2 * v1, S.om + h / 2 * a1), v2 = S.om + h / 2 * a1;
          const a3 = acc(S.th + h / 2 * v2, S.om + h / 2 * a2), v3 = S.om + h / 2 * a2;
          const a4 = acc(S.th + h * v3, S.om + h * a3), v4 = S.om + h * a3;
          S.th += h / 6 * (v1 + 2 * v2 + 2 * v3 + v4); S.om += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
        }
        S.t += dt; S.hist.push([S.t, S.th]);
        while(S.hist.length && S.hist[0][0] < S.t - 10) S.hist.shift();
        d.redessiner();
      }
    });
    $('lache').addEventListener('change', () => {
      S.lache = $('lache').checked; S.th = +$('th0').value * RAD; S.om = 0; S.hist = [[0, S.th]]; S.t = 0;
      if(S.lache) I.relancer();
      d.redessiner();
    });
    ['Bu', 'M', 'J', 'th0', 'am'].forEach(k => $(k).addEventListener('input', () => { if(k === 'th0' && S.lache){ $('lache').checked = false; S.lache = false; } if(d.mode() === 'moment') d.redessiner(); }));
  })();
})();
