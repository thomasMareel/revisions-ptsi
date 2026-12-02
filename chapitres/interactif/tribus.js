/* ===== Ensembles dénombrables et tribus, 2ᵉ année (tribus, préfixe trb) =====
   dépend : trace-maths
   Schémas interactifs du cours (§2 : énumération de ℕ² par diagonales, numéro n ↔ couple (p, q) ;
   §6 : arbre des quatre premiers lancers du pile ou face infini, événements lus comme réunions de
   « cylindres ») et simulateur « Dénombrables et tribus » (drawTrb) : énumérations de ℕ², ℤ et ℚ₊* ;
   tribu engendrée par une partition finie de Ω ; événements du pile ou face infini lus sur une suite
   de lancers, comme limites d'événements qui ne dépendent que des n premiers lancers.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb;
  const indice = k => String(k).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');
  const couple = n => { let d = 0; while((d + 1) * (d + 2) / 2 <= n) d++; const q = n - d * (d + 1) / 2; return [d - q, q]; };
  const pgcd = (a, b) => b ? pgcd(b, a % b) : a;

  /* ---------- §2 : énumération de ℕ² par diagonales ---------- */
  I.figure('trb-diagonales', {
    titre: 'Numéroter ℕ² diagonale par diagonale : le couple (p, q) reçoit le numéro d(d + 1)/2 + q, avec d = p + q',
    vue: [560, 320], vueEtroite: [360, 500],
    reglages: [
      { id: 'n', lib: 'Numéro n', min: 0, max: 35, pas: 1, val: 14, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = Math.round(P.n), [p, q] = couple(n), d = p + q;
      const g = Nn ? { x: 34, y: 20, l: 310, h: 300 } : { x: 34, y: 20, l: 300, h: 280 };
      const R = M.repere(f, g, { xmin: -0.6, xmax: 7.6, ymin: -0.6, ymax: 7.6, gx: [0, 1, 2, 3, 4, 5, 6, 7], gy: [1, 2, 3, 4, 5, 6, 7], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'p', nomY: 'q' });
      el('line', M.coupe(R, { x1: R.X(d + 0.4), y1: R.Y(-0.4), x2: R.X(-0.4), y2: R.Y(d + 0.4), class: 'sk-green', 'stroke-width': 10, opacity: 0.25 }));
      const pts = []; for(let k = 0; k <= n; k++) pts.push(couple(k));
      M.ligne(f, R, pts, 'sk-accent', 1.6);
      for(let k = 0; k < 36; k++){ const [a, b] = couple(k); M.point(f, R, a, b, k <= n ? 'fl-accent' : 'fl-axis', k <= n ? 3.5 : 2.5); if(k <= n && k !== n) texte(f.svg, R.X(a) + 5, R.Y(b) - 5, String(k), { class: 'lab-muted' }); }
      M.point(f, R, p, q, 'fl-chap', 7);
      texte(f.svg, R.X(p) + 8, R.Y(q) - 8, String(n), { class: 'lab-b lab-chap' });
      const tx = Nn ? 20 : 360, ty = Nn ? 370 : 60, dy = 22;
      texte(f.svg, tx, ty, 'n = ' + n + ' ↔ (p, q) = (' + p + ', ' + q + ')', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'diagonale d = p + q = ' + d + ' (en vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'n = d(d + 1)/2 + q = ' + (d * (d + 1) / 2) + ' + ' + q, { class: 'lab-b' });
      texte(f.svg, tx, ty + 3 * dy, 'avant la diagonale d : ' + (d * (d + 1) / 2) + ' couples', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'chaque diagonale : de bas en haut', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : arbre du pile ou face ---------- */
  const PROF = 4;
  I.figure('trb-arbre', {
    titre: 'Les quatre premiers lancers : un événement qui ne dépend que de ces lancers est une réunion de « cylindres »',
    vue: [560, 360], vueEtroite: [360, 470],
    reglages: [
      { id: 'ev', type: 'choix', lib: 'Événement', options: [['premier', 'premier pile au rang k'], ['pk', 'pile au rang k'], ['faces', 'face aux k premiers']], val: 'premier' },
      { id: 'k', lib: 'Rang k', min: 1, max: 4, pas: 1, val: 3, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, k = Math.round(P.k);
      const dans = s => P.ev === 'premier' ? (s.slice(0, k - 1).every(c => c === 'F') && s[k - 1] === 'P') : P.ev === 'pk' ? s[k - 1] === 'P' : s.slice(0, k).every(c => c === 'F');
      const x0 = 18, dx = Nn ? 62 : 68, y0 = 22, hh = Nn ? 340 : 316, pas = hh / 16;
      const feuilles = []; for(let i = 0; i < 16; i++){ const s = []; for(let j = 0; j < PROF; j++) s.push((i >> (PROF - 1 - j)) & 1 ? 'F' : 'P'); feuilles.push(s); }
      // nœud : préfixe s de longueur L ; ordonnée = milieu de ses feuilles
      const yNoeud = (L, idx) => y0 + (idx + 0.5) * (16 >> L) * pas;
      const marque = (L, idx) => feuilles.slice(idx * (16 >> L), (idx + 1) * (16 >> L)).some(dans);
      for(let L = 1; L <= PROF; L++) for(let i = 0; i < (1 << L); i++){
        const xa = x0 + (L - 1) * dx, ya = yNoeud(L - 1, i >> 1), xb = x0 + L * dx, yb = yNoeud(L, i), m = marque(L, i);
        el('line', { x1: xa + 6, y1: ya, x2: xb - 10, y2: yb, class: m ? 'sk-accent' : 'sk-axis', 'stroke-width': m ? 2.2 : 1 });
        texte(f.svg, xb - 2, yb + 5, i & 1 ? 'F' : 'P', { 'text-anchor': 'middle', class: m ? 'lab-b lab-accent' : 'lab-muted' });
      }
      el('circle', { cx: x0, cy: yNoeud(0, 0), r: 4, class: 'fl-ink' });
      const xf = x0 + PROF * dx + 14;
      let m = 0;
      feuilles.forEach((s, i) => { const ok = dans(s); if(ok) m++; texte(f.svg, xf, yNoeud(PROF, i) + 5, s.join('') + '…', { class: ok ? 'lab-b lab-accent' : 'lab-muted' }); });
      const nom = P.ev === 'premier' ? (k === 1 ? 'P₁' : Array.from({ length: k - 1 }, (_, j) => 'F' + indice(j + 1)).join(' ∩ ') + ' ∩ P' + indice(k)) : P.ev === 'pk' ? 'P' + indice(k) : Array.from({ length: k }, (_, j) => 'F' + indice(j + 1)).join(' ∩ ');
      const tx = Nn ? 14 : 370, ty = Nn ? y0 + hh + 30 : 60, dy = 22;
      texte(f.svg, tx, ty, nom, { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'réunion de ' + m + ' cylindres sur 16', { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 'chacun contient une infinité de suites', { class: 'lab-muted' });
      if(!Nn){ texte(f.svg, tx, ty + 4 * dy, 'cylindre : toutes les suites infinies', { class: 'lab-muted' }); texte(f.svg, tx, ty + 5 * dy, 'qui commencent par les quatre', { class: 'lab-muted' }); texte(f.svg, tx, ty + 6 * dy, 'lettres lues sur le chemin', { class: 'lab-muted' }); }
      return {};
    }
  });

  /* ================= Simulateur ================= */
  // générateur pseudo-aléatoire reproductible (graine)
  const alea = g => { let s = (g * 2654435761 + 12345) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const PARTITIONS = {
    un: { blocs: [[1, 2], [3, 4, 5, 6]], nom: '{A, Ā} avec A = {1, 2}' },
    parite: { blocs: [[2, 4, 6], [1, 3, 5]], nom: 'pairs / impairs' },
    trois: { blocs: [[1, 2], [3, 4], [5, 6]], nom: '{1, 2}, {3, 4}, {5, 6}' },
    quatre: { blocs: [[1], [2, 3], [4, 5], [6]], nom: '{1}, {2, 3}, {4, 5}, {6}' }
  };
  const ENS = s => s.length ? '{' + s.join(', ') + '}' : '∅';
  const SUP = k => String(k).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');

  const dessiner = M.simulateur('trb', {
    mode: 'enumeration',
    modes: { enumeration: ['ens', 'n'], tribu: ['pa', 'ev'], pileface: ['evt', 'pp', 'gr'] },
    fmt: { n: v => nb(v, 0), ev: v => nb(v, 0), pp: v => nb(v, 2), gr: v => nb(v, 0) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;

      if(mode === 'enumeration'){
        const n = Math.round(P.n);
        if(P.ens === 'z'){
          const z = k => k % 2 ? (k + 1) / 2 : -k / 2, g = { x: 30, y: 60, l: W - 60, h: H - 110 }, L = 16;
          const X = v => g.x + (v + L) / (2 * L) * g.l, y = g.y + g.h * 0.55;
          M.titre(T, 'ℤ énuméré : 0, 1, −1, 2, −2, … ; le numéro n donne ' + (n % 2 ? '(n + 1)/2' : '−n/2'), 16, 24, W - 32);
          M.trait(ctx, [[g.x, y], [g.x + g.l, y]], C.axis, 1.2);
          for(let v = -L; v <= L; v++){ M.trait(ctx, [[X(v), y - 4], [X(v), y + 4]], C.axis, 1); if(v % 5 === 0) M.txt(ctx, nb(v, 0), X(v), y + 22, C.muted, 'center', 13); }
          for(let k = 1; k <= n; k++){ const a = z(k - 1), b = z(k), h = 14 + 4 * k; ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(a), y); ctx.quadraticCurveTo((X(a) + X(b)) / 2, y - Math.min(h, g.h * 0.5), X(b), y); ctx.stroke(); }
          for(let k = 0; k <= n; k++) M.disque(ctx, X(z(k)), y, k === n ? 6 : 3.5, k === n ? C.accent2 : C.accent);
          M.txt(ctx, 'n = ' + n + ' ↦ ' + nb(z(n), 0), X(z(n)), y + 44, C.accent2, 'center', 15, true);
          S.badge('ℤ est dénombrable : l\'énumération atteint chaque entier relatif une seule fois');
          S.info([['Numéro n', String(n)], ['Élément', nb(z(n), 0)], ['Règle', 'n impair ↦ (n + 1)/2, n pair ↦ −n/2'], ['Déjà atteints', String(n + 1)], ['Ensemble', 'ℤ']]);
          return {};
        }
        // grille ℕ² ou ℚ₊* (p/q, p, q ≥ 1)
        const rat = P.ens === 'q', K = 9, cell = Math.min((W - 80) / (K + 1), (H - 90) / (K + 1));
        const X = a => 46 + (a - (rat ? 1 : 0)) * cell, Y = b => H - 40 - (b - (rat ? 1 : 0)) * cell;
        // énumération des cases (par diagonales, de bas en haut) en sautant les fractions non irréductibles dans ℚ₊*
        const liste = [];
        for(let d = 0; liste.length <= n && d < 60; d++) for(let q = 0; q <= d && liste.length <= n; q++){ let a = d - q, b = q; if(rat){ a += 1; b += 1; if(pgcd(a, b) !== 1) continue; } liste.push([a, b]); }
        M.titre(T, rat ? 'ℚ₊* énuméré : p/q en abscisse p, ordonnée q ; on saute les fractions non irréductibles (croix)' : 'ℕ² énuméré par diagonales p + q = 0, 1, 2, … de bas en haut', 16, 24, W - 32);
        for(let a = 0; a < K; a++) for(let b = 0; b < K; b++){ const pa = a + (rat ? 1 : 0), pb = b + (rat ? 1 : 0), xx = X(pa), yy = Y(pb); if(yy < 50) continue; if(rat && pgcd(pa, pb) !== 1){ M.trait(ctx, [[xx - 4, yy - 4], [xx + 4, yy + 4]], C.muted, 1.2); M.trait(ctx, [[xx - 4, yy + 4], [xx + 4, yy - 4]], C.muted, 1.2); } else M.disque(ctx, xx, yy, 2.5, C.axis); }
        M.trait(ctx, liste.map(([a, b]) => [X(a), Y(b)]).filter(p => p[1] > 46), C.accent, 1.6);
        liste.forEach(([a, b], k) => { if(Y(b) > 46) M.disque(ctx, X(a), Y(b), k === n ? 7 : 3.5, k === n ? C.accent2 : C.accent); });
        for(let a = 0; a < K; a++) M.txt(ctx, String(a + (rat ? 1 : 0)), X(a + (rat ? 1 : 0)), H - 16, C.muted, 'center', 13);
        for(let b = 0; b < K; b++) if(Y(b + (rat ? 1 : 0)) > 50) M.txt(ctx, String(b + (rat ? 1 : 0)), 26, Y(b + (rat ? 1 : 0)) + 5, C.muted, 'right', 13);
        const [a, b] = liste[n] || [0, 0];
        S.badge(rat ? 'ℚ₊* est dénombrable : chaque rationnel positif reçoit un numéro, une seule fois' : 'ℕ² est dénombrable : bijection n ↔ (p, q)');
        S.info([['Numéro n', String(n)], [rat ? 'Rationnel atteint' : 'Couple atteint', rat ? a + '/' + b : '(' + a + ', ' + b + ')'], ['Diagonale', rat ? 'p + q = ' + (a + b) : 'p + q = ' + (a + b)], ['Formule', rat ? 'pas de formule simple' : 'n = d(d + 1)/2 + q'], ['Ensemble', rat ? 'ℚ₊*' : 'ℕ²']]);
        return {};
      }

      if(mode === 'tribu'){
        const Pa = PARTITIONS[P.pa], k = Pa.blocs.length, N = 1 << k, e = Math.min(Math.round(P.ev), N - 1);
        const ec = S.$('ev'); if(ec && +ec.max !== N - 1) ec.max = N - 1;
        const ev = []; Pa.blocs.forEach((b, i) => { if(e >> i & 1) ev.push(...b); }); ev.sort();
        const comp = [1, 2, 3, 4, 5, 6].filter(x => !ev.includes(x));
        M.titre(T, 'Ω = {1, …, 6} découpé en ' + k + ' blocs : la tribu engendrée est formée des ' + N + ' réunions de blocs', 16, 24);
        const cw = Math.min(70, (W - 40) / 6), x0 = W / 2 - 3 * cw, y0 = 70;
        const coul = [C.accent, C.accent2, C.green, C.amber];
        for(let x = 1; x <= 6; x++){ const bi = Pa.blocs.findIndex(b => b.includes(x)), xx = x0 + (x - 1) * cw; ctx.fillStyle = coul[bi]; ctx.globalAlpha = ev.includes(x) ? 0.55 : 0.12; ctx.fillRect(xx + 2, y0, cw - 4, 50); ctx.globalAlpha = 1; M.txt(ctx, String(x), xx + cw / 2, y0 + 32, C.ink, 'center', 18, ev.includes(x)); }
        M.txt(ctx, 'événement n° ' + e + ' : ' + ENS(ev), 20, y0 + 84, C.ink, 'left', 15, true);
        M.txt(ctx, 'son contraire ' + ENS(comp) + ' est aussi dans la tribu', 20, y0 + 108, C.muted, 'left', 13);
        if(N <= 16){
          const col = W >= 560 ? 2 : 1, lh = 21, cwl = (W - 40) / col;
          for(let i = 0; i < N; i++){ const s = []; Pa.blocs.forEach((b, j) => { if(i >> j & 1) s.push(...b); }); s.sort(); M.txt(ctx, ENS(s), 20 + (i % col) * cwl, y0 + 140 + Math.floor(i / col) * lh, i === e ? C.chap : C.muted, 'left', 13, i === e); }
        }
        S.badge('Une tribu contient Ω, est stable par contraire et par réunion dénombrable : ici, ' + N + ' événements');
        S.info([['Partition', Pa.nom], ['Nombre de blocs', String(k)], ['Nombre d\'événements', '2' + SUP(k) + ' = ' + N], ['Événement choisi', ENS(ev)], ['Contraire', ENS(comp)]]);
        return {};
      }

      if(mode === 'pileface'){
        const r = alea(Math.round(P.gr)), N = 40, w = []; for(let i = 0; i < N; i++) w.push(r() < P.pp ? 'P' : 'F');
        // indicatrice de l'approximation A_n (événement ne dépendant que des n premiers lancers)
        let ok = [], nom = '', lim = '';
        if(P.evt === 'un'){ let s = false; for(let i = 0; i < N; i++){ s = s || w[i] === 'P'; ok.push(s); } nom = 'au moins un pile : ⋃ Pₙ'; lim = 'suite croissante : une fois vraie, elle le reste'; }
        else if(P.evt === 'jamais'){ let s = true; for(let i = 0; i < N; i++){ s = s && w[i] === 'F'; ok.push(s); } nom = 'jamais pile : ⋂ Fₙ'; lim = 'suite décroissante : une fois fausse, elle le reste'; }
        else if(P.evt === 'pair'){ const r1 = w.indexOf('P'); for(let i = 0; i < N; i++) ok.push(r1 >= 0 && r1 <= i && (r1 + 1) % 2 === 0); nom = 'premier pile à un rang pair'; lim = 'réunion d\'événements incompatibles'; }
        else { let s = 0; for(let i = 0; i < N; i++){ s += w[i] === 'P'; ok.push(s >= 11); } nom = 'au moins 11 piles : ⋃ (Sₙ ≥ 11)'; lim = 'suite croissante d\'événements'; }
        const cw = Math.min(22, (W - 40) / 20), x0 = 20, y0 = 60;
        M.titre(T, 'Une suite ω de lancers (40 premiers) et l\'événement « ' + nom + ' » lu sur les n premiers lancers', 16, 24);
        for(let i = 0; i < N; i++){ const li = Math.floor(i / 20), xx = x0 + (i % 20) * cw, yy = y0 + li * 96;
          ctx.fillStyle = w[i] === 'P' ? C.accent2 : C.muted; ctx.globalAlpha = w[i] === 'P' ? 0.5 : 0.18; ctx.fillRect(xx + 1, yy, cw - 2, cw); ctx.globalAlpha = 1;
          M.txt(ctx, w[i], xx + cw / 2, yy + cw - 6, C.ink, 'center', 13, w[i] === 'P');
          ctx.fillStyle = ok[i] ? C.green : C.accent; ctx.globalAlpha = 0.6; ctx.fillRect(xx + 3, yy + cw + 8, cw - 6, 10); ctx.globalAlpha = 1;
          if(i % 5 === 4) M.txt(ctx, String(i + 1), xx + cw / 2, yy + cw + 36, C.muted, 'center', 13);
        }
        if(W >= 600) M.txt(ctx, 'carrés : lancers (P en bleu) ; barres : vrai (vert) ou faux (rouge) au vu des n premiers', 16, y0 + 2 * 96 + 14, C.muted, 'left', 13); else { M.txt(ctx, 'carrés : lancers (P en bleu) ; barres : vrai (vert)', 16, y0 + 2 * 96 + 14, C.muted, 'left', 13); M.txt(ctx, 'ou faux (rouge) au vu des n premiers lancers', 16, y0 + 2 * 96 + 34, C.muted, 'left', 13); }
        const fin = ok[N - 1], stable = P.evt === 'jamais' ? !fin : P.evt === 'pair' ? w.includes('P') : fin;
        S.badge(stable ? 'Décidé au vu d\'un nombre fini de lancers : ω ' + (fin ? '∈' : '∉') + ' A' : 'Pas encore décidé après 40 lancers : il faut toute la suite', stable ? '' : 'critique');
        S.info([['Événement A', nom], ['Construction', lim], ['Premier pile au rang', w.includes('P') ? String(w.indexOf('P') + 1) : 'après 40'], ['Nombre de piles (40 lancers)', String(w.filter(c => c === 'P').length)], ['ω ∈ A ?', stable ? (fin ? 'oui' : 'non') : 'indécis']]);
        return {};
      }
    }
  });
  if(dessiner) window.drawTrb = dessiner;
})();
