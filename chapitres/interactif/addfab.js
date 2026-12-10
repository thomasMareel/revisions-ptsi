/* ===== Fabrication additive, 1ʳᵉ année (addfab, préfixe fad) =====
   Simulateur « Couches, marches et orientation » :
   - face inclinée : marches de hauteur c = h cos α sur une face tournée vers le haut (contour à
     mi-couche, écart ± c/2), débord d = h / tan α d'une face en surplomb, angle limite tan α ≥ 2h/w (§8, §10) ;
   - profil courbe : dôme de rayon R découpé en couches, écart calculé aux marches comparé à la formule
     du cours c = h z/R, trois conventions de contour, couches variables (§10) ;
   - orientation : tirant de 8 × 8 × 80 mm incliné de θ, hauteur H = L sin θ + e cos θ, couches,
     supports, durée en dépôt de fil (volume déposé, durée minimale par couche) ou en lit de poudre
     (N t_c), coefficient de sécurité (§7, §13).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const $ = id => document.getElementById('fad-' + id);
  const canvas = $('canvas');
  if(!canvas) return;

  let mode = 'face', procPrec;
  const P = {};
  const CTRL = { face: ['h', 'a', 'w'], dome: ['h', 'R', 'cont'], orient: ['t', 'h', 'w', 'proc'] };
  const TOUS = ['h', 'a', 'w', 'R', 'cont', 't', 'proc'];
  const POLICE = '13px "Source Sans 3", system-ui, sans-serif', GRAS = '600 13px "Source Sans 3", system-ui, sans-serif';
  const moins = t => String(t).replace(/-/g, '−');
  const mm = (v, d) => moins(nb(v, d === undefined ? 2 : d)) + ' mm';
  const signe = (v, d) => (v > 5e-7 ? '+' : v < -5e-7 ? '−' : '') + nb(Math.abs(v), d) + ' mm';

  /* ---------- lecture des réglages, sorties ---------- */
  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.tagName === 'SELECT' ? e.value : +e.value; });
    $('h-val').textContent = mm(P.h); $('a-val').textContent = nb(P.a, 0) + '°'; $('w-val').textContent = mm(P.w);
    $('R-val').textContent = mm(P.R, 0); $('t-val').textContent = nb(P.t, 0) + '°';
  }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

  /* ---------- petits outils de dessin ---------- */
  function rgba(c, a){
    let h = String(c).trim();
    if(h.startsWith('rgba(')) return h;
    if(h.startsWith('rgb(')) return h.replace('rgb(', 'rgba(').replace(')', ',' + a + ')');
    h = h.replace('#', ''); if(h.length === 3) h = h.split('').map(x => x + x).join('');
    return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
  }
  function texte(ctx, C, txt, x, y, al, coul, police){
    ctx.font = police || POLICE; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = coul || C.ink;
    if(typeof __texteDetoure === 'function') __texteDetoure(ctx, txt, x, y); else ctx.fillText(txt, x, y);
  }
  function grandeur(ctx, C, spec, x, y, al, coul, taille){
    ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = coul || C.ink;
    if(typeof __grandeur === 'function') __grandeur(ctx, spec, x, y, taille || 15);
    else { ctx.font = POLICE; ctx.fillText(spec.replace(/_/g, ''), x, y); }
  }
  function legende(ctx, C, x, y, items){
    ctx.font = POLICE; ctx.textBaseline = 'middle';
    items.forEach(([lib, c, style]) => {
      const tw = ctx.measureText(lib).width;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.9; ctx.fillRect(x - 4, y - 9, tw + 34, 18); ctx.globalAlpha = 1;
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(style === 'tiret' ? [5, 4] : style === 'point' ? [2, 3] : []);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(lib, x + 26, y); y += 19;
    });
  }
  function courbe(ctx, G, fn, a, b, c, lw, tiret, n){
    ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret ? [6, 4] : []);
    ctx.beginPath(); n = n || 300; let lev = true;
    for(let i = 0; i <= n; i++){
      const x = a + (b - a) * i / n, y = fn(x);
      if(!isFinite(y)){ lev = true; continue; }
      if(lev){ ctx.moveTo(G.X(x), G.Y(y)); lev = false; } else ctx.lineTo(G.X(x), G.Y(y));
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
  function polyligne(ctx, G, pts, c, lw, tiret){
    ctx.strokeStyle = c; ctx.lineWidth = lw || 2; ctx.setLineDash(tiret ? [6, 4] : []); ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke(); ctx.setLineDash([]); ctx.lineJoin = 'miter';
  }
  function zone(ctx, C, G, g, xa, xb){ const a = Math.max(G.X(xa), g.x), b = Math.min(G.X(xb), g.x + g.l); if(b <= a) return 0; ctx.fillStyle = C.grid; ctx.fillRect(a, g.y, b - a, g.h); return b - a; }
  function verticale(ctx, C, G, g, x){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]); }
  function point(ctx, x, y, c, r){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, TAU); ctx.fill(); }
  function cadre(ctx, C, b){ ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.l - 1, b.h - 1); }
  function decouper(ctx, b){ ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.l, b.h); ctx.clip(); }
  function trait(ctx, x1, y1, x2, y2, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw || 1; ctx.setLineDash(tiret || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
  function cordon(ctx, x, y, l, h, fond, bord, papier){
    const r = Math.min(h / 2, l / 2);
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x, y, l, h, r); else ctx.rect(x, y, l, h);
    ctx.fillStyle = papier; ctx.fill(); ctx.fillStyle = fond; ctx.fill(); ctx.strokeStyle = bord; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // graduations « rondes » : pas et maximum d'un axe qui part de 0
  function axe(max, n){ const p = I.pasRond(max / (n || 5)); const k = Math.max(1, Math.ceil(max / p - 1e-9)); return { max: p * k, n: k, pas: p }; }
  // la toile fait 600 px à l'ordinateur, moins au téléphone (72 % et au plus 48 % de l'écran) : scène en haut, graphe en bas
  const hautScene = H => Math.round(H * 0.485);
  const zoneGraphe = (W, H, compact) => { const gx = compact ? 50 : 62, y = hautScene(H) + 38; return { x: gx, y, l: W - gx - 16, h: H - y - 26 }; };

  /* ================= Mode 1 : face inclinée ================= */
  function modeFace(T){
    const { ctx, W, H, C } = T, compact = W < 560, chap = T.chap;
    const h = P.h, a = P.a, w = P.w, ar = a * RAD, verticale90 = a >= 89.95;
    const c = h * Math.cos(ar), d = verticale90 ? 0 : h / Math.tan(ar), alim = Math.atan(2 * h / w) / RAD, ok = d <= w / 2 + 1e-12;
    const marge = 12, gap = compact ? 12 : 24, vy = 36, vh = hautScene(H) - vy - 34;
    const vl = (W - 2 * marge - gap) / 2, s = Math.min(vl / 2.0, vh / 1.4);
    const v1 = { x: marge, y: vy, l: vl, h: vh }, v2 = { x: marge + vl + gap, y: vy, l: vl, h: vh };
    const Wm = vl / s, Hm = vh / s;

    // --- vue 1 : face tournée vers le haut, matière sous la surface (à droite de la ligne)
    (function(){
      const b = v1, X = x => b.x + x * s, Y = z => b.y + b.h - z * s;
      const xs = z => verticale90 ? Wm / 2 : Wm / 2 + (z - Hm / 2) / Math.tan(ar);
      decouper(ctx, b);
      for(let k = 0; k * h < Hm; k++){
        const z0 = k * h, z1 = z0 + h, xk = Math.max(0, xs(z0 + h / 2));
        if(xk >= Wm) continue;
        ctx.fillStyle = rgba(chap, 0.2); ctx.fillRect(X(xk), Y(z1), X(Wm) - X(xk), Y(z0) - Y(z1));
        ctx.strokeStyle = chap; ctx.lineWidth = 1; ctx.strokeRect(X(xk), Y(z1), X(Wm) - X(xk) + 2, Y(z0) - Y(z1));
      }
      // surface voulue et enveloppes ± c/2
      const nx = -Math.sin(ar), nz = Math.cos(ar);
      const ligne = (off, c0, lw, tiret) => {
        const x0 = xs(0) + off * nx, z0 = off * nz, x1 = xs(Hm) + off * nx, z1 = Hm + off * nz;
        trait(ctx, X(x0 - (x1 - x0)), Y(z0 - (z1 - z0)), X(x1 + (x1 - x0)), Y(z1 + (z1 - z0)), c0, lw, tiret);
      };
      if(!verticale90){ ligne(c / 2, C.muted, 1.2, [2, 3]); ligne(-c / 2, C.muted, 1.2, [2, 3]); }
      ligne(0, C.ink, 1.8, [7, 4]);
      // cote c, perpendiculaire à la surface, au milieu de la vue
      if(c * s >= 8){
        const mx = Wm / 2 + 0.25 * Wm * Math.cos(ar), mz = Hm / 2 + 0.25 * Wm * Math.sin(ar);
        const ax = X(mx - nx * c / 2), ay = Y(mz - nz * c / 2), bx = X(mx + nx * c / 2), by = Y(mz + nz * c / 2);
        trait(ctx, ax, ay, bx, by, C.accent2, 2.6);
        const tx = Math.cos(ar) * 6, ty = -Math.sin(ar) * 6;
        trait(ctx, ax - tx, ay - ty, ax + tx, ay + ty, C.accent2, 2); trait(ctx, bx - tx, by - ty, bx + tx, by + ty, C.accent2, 2);
        grandeur(ctx, C, 'c', bx - Math.sin(ar) * 13, by - Math.cos(ar) * 13, 'center', C.accent2, 16);
      }
      ctx.restore();
      cadre(ctx, C, b);
      texte(ctx, C, compact ? 'face vers le haut' : 'face tournée vers le haut : des marches', b.x, 20, 'left', C.ink, GRAS);
      texte(ctx, C, verticale90 ? 'paroi verticale : pas de marches' : (compact ? 'c = ' : 'marches : c = h cos α = ') + mm(c, 3), b.x, b.y + b.h + 17, 'left', C.accent2);
    })();

    // --- vue 2 : face en surplomb, matière au-dessus de la surface ; cordon d'extrémité de chaque couche
    (function(){
      const b = v2, X = x => b.x + x * s, Y = z => b.y + b.h - z * s;
      const xs = z => verticale90 ? Wm * 0.35 : Wm * 0.35 - (z - Hm / 2) / Math.tan(ar);
      decouper(ctx, b);
      let prec = null, coteFaite = false;
      for(let k = 0; k * h < Hm; k++){
        const z0 = k * h, z1 = z0 + h, xk = xs(z0 + h / 2);
        if(xk >= Wm) { prec = xk; continue; }
        const xi = Math.max(0, xk + w / 2);
        if(xi < Wm){ ctx.fillStyle = rgba(chap, 0.2); ctx.fillRect(X(xi), Y(z1), X(Wm) - X(xi) + 2, Y(z0) - Y(z1)); }
        const appui = ok;
        cordon(ctx, X(xk) + 0.5, Y(z1) + 0.5, w * s - 1, h * s - 1, rgba(appui ? C.green : C.accent, 0.3), appui ? C.green : C.accent, C.paper);
        // cote du débord d entre deux cordons voisins, vers le milieu de la vue
        if(!coteFaite && prec !== null && z0 >= Hm * 0.35 && d * s >= 10 && xk > 0 && prec < Wm){
          const yb = Y(z0) + 9;
          trait(ctx, X(xk), yb, X(prec), yb, C.accent2, 2.4);
          trait(ctx, X(xk), yb - 5, X(xk), yb + 5, C.accent2, 2); trait(ctx, X(prec), yb - 5, X(prec), yb + 5, C.accent2, 2);
          grandeur(ctx, C, 'd', (X(xk) + X(prec)) / 2, yb + 13, 'center', C.accent2, 16);
          coteFaite = true;
        }
        prec = xk;
      }
      // surface voulue (tirets) ; dessous : le vide
      if(verticale90) trait(ctx, X(Wm * 0.35), b.y, X(Wm * 0.35), b.y + b.h, C.ink, 1.8, [7, 4]);
      else { const x0 = xs(-Hm), x1 = xs(2 * Hm); trait(ctx, X(x0), Y(-Hm), X(x1), Y(2 * Hm), C.ink, 1.8, [7, 4]); }
      ctx.restore();
      cadre(ctx, C, b);
      texte(ctx, C, compact ? 'face en surplomb' : 'face en surplomb : chaque couche déborde', b.x, 20, 'left', C.ink, GRAS);
      const msg = verticale90 ? 'paroi verticale : aucun débord' : (compact ? 'd = ' : 'débord d = h / tan α = ') + mm(d, 2) + (ok ? ' ≤ w/2' : ' > w/2');
      texte(ctx, C, msg, b.x, b.y + b.h + 17, 'left', ok ? C.green : C.accent);
      if(!ok && !compact) texte(ctx, C, 'cordon sans appui : il s\'affaisse', b.x + b.l - 8, b.y + 16, 'right', C.accent);
    })();

    // --- graphe : c(α) et d(α), seuil w/2, angle limite
    const g = zoneGraphe(W, H, compact);
    const A = axe(Math.max(h, w / 2) * 1.6, compact ? 3 : 5);
    const G = I.graphe(T, g, { xmin: 0, xmax: 90, ymin: 0, ymax: A.max, nx: compact ? 3 : 6, ny: A.n, fmtX: v => nb(v, 0) + '°', fmtY: v => nb(v, A.pas < 0.1 ? 2 : 1), titreY: 'longueur (mm)', titreX: compact ? 'α' : 'inclinaison α de la face (°)' });
    const lz = zone(ctx, C, G, g, 0, alim);
    decouper(ctx, g);
    trait(ctx, g.x, G.Y(w / 2), g.x + g.l, G.Y(w / 2), C.muted, 1.4, [5, 4]);
    courbe(ctx, G, x => h / Math.tan(x * RAD), 0.5, 90, C.accent2, 2.2, true);
    courbe(ctx, G, x => h * Math.cos(x * RAD), 0, 90, chap, 2.6, false);
    ctx.restore();
    verticale(ctx, C, G, g, alim);
    if(lz > 70) texte(ctx, C, 'supports', g.x + Math.min(lz / 2, 60), g.y + g.h - 14, 'center', C.muted);
    texte(ctx, C, 'w/2', g.x + g.l - 6, G.Y(w / 2) - 11, 'right', C.muted);
    texte(ctx, C, (compact ? 'limite ' : 'angle limite ') + nb(alim, 1) + '°', G.X(alim) + 6, g.y + 14, 'left', C.ink);
    if(G.Y(c) >= g.y) point(ctx, G.X(a), G.Y(c), chap);
    if(!verticale90 && d <= A.max) point(ctx, G.X(a), G.Y(d), C.accent2);
    if(compact){
      grandeur(ctx, C, 'c', G.X(72), G.Y(h * Math.cos(72 * RAD)) - 14, 'center', chap, 16);
      const yd = 0.62 * A.max, ad = Math.atan(h / yd) / RAD;
      grandeur(ctx, C, 'd', G.X(ad) + 12, G.Y(yd), 'left', C.accent2, 16);
    }
    else legende(ctx, C, g.x + g.l - 230, g.y + 40, [['c = h cos α (marches)', chap], ['d = h / tan α (débord)', C.accent2, 'tiret']]);

    if(verticale90) badge('Paroi verticale : ni marches ni débord, aucun support');
    else if(ok) badge('Pas de support : chaque cordon repose au moins à moitié sur le précédent ; sur la face du dessus, marches de ' + mm(c, 2));
    else badge('Surplomb à ' + nb(a, 0) + '°, sous l\'angle limite de ' + nb(alim, 1) + '° : le cordon déborde de plus de w/2, il faut des supports', 'critique');
    info([
      ['Hauteur des marches c = h cos α', mm(c, 3)],
      ['Rugosité estimée Ra ≈ c/4', nb(1000 * c / 4, 0) + ' µm'],
      ['Écart de forme, contour à mi-couche', '± ' + mm(c / 2, 3)],
      ['Débord d\'une couche en surplomb d = h / tan α', verticale90 ? '0 (paroi verticale)' : mm(d, 3) + (ok ? ' ≤ ' : ' > ') + 'w/2 = ' + mm(w / 2, 3)],
      ['Angle limite sans support (tan α ≥ 2h/w)', nb(alim, 1) + '°']
    ]);
    dessiner.etat = { mode, c, d, alim, ok };
  }

  /* ================= Mode 2 : profil courbe (dôme) ================= */
  function couchesDome(R, h, cont){
    const N = Math.ceil(R / h - 1e-9), L = [];
    for(let k = 0; k < N; k++){
      const z0 = k * h, zr = cont === 'mi' ? z0 + h / 2 : cont === 'int' ? z0 + h : z0;
      const r = Math.sqrt(Math.max(0, R * R - zr * zr));
      if(r > 1e-9) L.push({ z0, z1: z0 + h, r });
    }
    return L;
  }
  function contourDome(L){
    const p = [];
    L.forEach(c => { p.push([-c.r, c.z0], [-c.r, c.z1]); });
    for(let k = L.length - 1; k >= 0; k--){ p.push([L[k].r, L[k].z1], [L[k].r, L[k].z0]); }
    return p;
  }
  function modeDome(T){
    const { ctx, W, H, C } = T, compact = W < 560, chap = T.chap;
    const h = P.h, R = P.R, cont = P.cont;
    const L = couchesDome(R, h, cont), N = L.length, poly = contourDome(L), haut = L[N - 1];
    // écart signé (normal au cercle) le long des contremarches, et au plateau du sommet
    const ecart = (r, z) => Math.hypot(r, z) - R;
    const dents = [];
    let emin = Infinity, emax = -Infinity;
    L.forEach(c => { for(let i = 0; i <= 4; i++){ const z = c.z0 + (c.z1 - c.z0) * i / 4, e = ecart(c.r, z); dents.push([z, e]); emin = Math.min(emin, e); emax = Math.max(emax, e); } });
    const eSommet = haut.z1 - R; emin = Math.min(emin, eSommet); emax = Math.max(emax, eSommet);

    // --- vue d'ensemble et loupe sur le sommet
    const ecartB = compact ? 12 : 24, lb = (W - 24 - ecartB) / 2, hb = hautScene(H) - 44;
    const b1 = { x: 12, y: 36, l: lb, h: hb }, b2 = { x: 12 + lb + ecartB, y: 36, l: lb, h: hb };
    const s = Math.min(b1.l / (2.2 * R), (b1.h - 14) / (1.08 * R)), cx = b1.x + b1.l / 2, by = b1.y + b1.h - 8;
    const aw = Math.min(R, 2 * Math.sqrt(R * h)), hw = 2 * aw * b2.h / b2.l, zb = R - 0.82 * hw, sl = b2.l / (2 * aw);
    const dessinerVue = (b, X, Y, ep, couchesVisibles) => {
      decouper(ctx, b);
      ctx.beginPath(); poly.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath();
      ctx.fillStyle = rgba(chap, 0.2); ctx.fill(); ctx.strokeStyle = chap; ctx.lineWidth = 1.4; ctx.stroke();
      if(couchesVisibles){ ctx.strokeStyle = rgba(chap, 0.45); ctx.lineWidth = 1; L.forEach(c => { ctx.beginPath(); ctx.moveTo(X(-c.r), Y(c.z1)); ctx.lineTo(X(c.r), Y(c.z1)); ctx.stroke(); }); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = ep; ctx.setLineDash([7, 4]); ctx.beginPath();
      for(let i = 0; i <= 240; i++){ const f = Math.PI * i / 240, x = X(R * Math.cos(f)), y = Y(R * Math.sin(f)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    };
    const X1 = r => cx + r * s, Y1 = z => by - z * s;
    trait(ctx, b1.x + 4, by, b1.x + b1.l - 4, by, C.ink, 1.4);
    dessinerVue(b1, X1, Y1, 1.4, h * s >= 4);
    ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.4; ctx.strokeRect(X1(-aw), Y1(zb + hw), 2 * aw * s, hw * s);
    texte(ctx, C, compact ? N + ' couches' : 'dôme de rayon R = ' + nb(R, 0) + ' mm : ' + N + ' couches', b1.x, b1.y - 14, 'left', C.ink, GRAS);
    const X2 = r => b2.x + (r + aw) * sl, Y2 = z => b2.y + b2.h - (z - zb) * sl;
    dessinerVue(b2, X2, Y2, 1.8, true);
    // plateau du sommet : rayon
    const yp = Y2(haut.z1) - 12;
    if(yp > b2.y + 8 && haut.r * sl > 14){
      trait(ctx, X2(0), yp, X2(haut.r), yp, C.accent2, 2); trait(ctx, X2(0), yp - 5, X2(0), yp + 5, C.accent2, 2); trait(ctx, X2(haut.r), yp - 5, X2(haut.r), yp + 5, C.accent2, 2);
      texte(ctx, C, nb(haut.r, 1) + ' mm', X2(0) - 6, yp, 'right', C.accent2);
    }
    ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.4; ctx.strokeRect(b2.x + 0.5, b2.y + 0.5, b2.l - 1, b2.h - 1);
    texte(ctx, C, (compact ? 'sommet (×' : 'loupe sur le sommet, même échelle en x et z (×') + nb(sl / s, 0) + ')', b2.x, b2.y - 14, 'left', C.ink, GRAS);

    // --- graphe : écart calculé le long du profil et enveloppe du cours
    const g = zoneGraphe(W, H, compact);
    const ym = 1.5 * h, fy = v => Math.abs(v) < 1e-9 ? '0' : moins(nb(v, ym / 6 < 0.02 ? 3 : 2));
    const ax = axe(R, compact ? 4 : 8);
    const G = I.graphe(T, g, { xmin: 0, xmax: ax.max, ymin: -ym, ymax: ym, nx: ax.n, ny: 6, fmtX: v => nb(v, ax.pas < 1 ? 1 : 0), fmtY: fy, titreY: compact ? 'écart (mm)' : 'écart à la surface voulue (mm)', titreX: compact ? 'z (mm)' : 'hauteur z sur le plateau (mm)' });
    decouper(ctx, g);
    trait(ctx, g.x, G.Y(0), g.x + g.l, G.Y(0), C.muted, 1);
    polyligne(ctx, G, dents, chap, 1.3);
    const env = cont === 'mi' ? [z => h * z / (2 * R), z => -h * z / (2 * R)] : cont === 'int' ? [z => -h * z / R, () => 0] : [z => h * z / R, () => 0];
    env.forEach(f => courbe(ctx, G, f, 0, R, C.accent2, 2.2, true, 2));
    ctx.restore();
    legende(ctx, C, g.x + 12, cont === 'ext' ? g.y + g.h - 32 : g.y + 14, [[compact ? 'écart calculé' : 'écart calculé aux marches', chap], [cont === 'mi' ? (compact ? '± c/2, c = h z/R' : 'cours : ± c/2 avec c = h z/R') : (compact ? '0 et c = h z/R' : 'cours : de 0 à c = h z/R'), C.accent2, 'tiret']]);

    const nVar = (() => { const hm = 0.3; if(h >= hm - 1e-9) return N; const zs = h * R / hm; return zs / hm + (R * R - zs * zs) / (2 * h * R); })();
    if(cont === 'mi') badge('Marches nulles au pied, maximales au sommet (c = h z/R) : contour à mi-couche, écart entre −c/2 et +c/2');
    else if(cont === 'int') badge('Contour intérieur : la pièce est partout en manque, jusqu\'à c = h z/R près du sommet', 'critique');
    else badge('Contour extérieur : surépaisseur partout, jusqu\'à c = h z/R ; utile si la surface est usinée ensuite');
    info([
      ['Nombre de couches (épaisseur constante h)', nb(N, 0)],
      ['Écart calculé, du plus creux au plus saillant', signe(emin, 3) + ' à ' + signe(emax, 3)],
      ['Marche à mi-hauteur (z = R/2, α = 60°) : c = h/2', mm(h / 2, 3)],
      ['Plateau du sommet : rayon' + (cont === 'mi' ? ' (√(Rh) = ' + nb(Math.sqrt(R * h), 1) + ' mm)' : ''), mm(haut.r, 1)],
      ['Couches variables (0,3 mm au plus, même marche au sommet)', h >= 0.3 - 1e-9 ? 'aucun gain : h vaut déjà 0,3 mm' : nb(Math.round(nVar), 0) + ' couches au lieu de ' + nb(N, 0) + ' (−' + nb(100 * (1 - nVar / N), 0) + ' %)']
    ]);
    dessiner.etat = { mode, N, emin, emax, nVar };
  }

  /* ================= Mode 3 : orientation d'un tirant ================= */
  const LT = 80, ET = 8, BT = 8, VIT = 60, TMIN = 5, DENS = 0.2, MAJ = 1.25, TC = 10, F = 1500, SIGMA = F / (ET * BT);
  function coins(th){ const c = Math.cos(th), s = Math.sin(th); return [[0, 0], [LT * c, LT * s], [LT * c - ET * s, LT * s + ET * c], [-ET * s, ET * c]]; }
  function corde(pts, z){
    let mn = Infinity, mx = -Infinity, n = 0;
    for(let i = 0; i < 4; i++){
      const p = pts[i], q = pts[(i + 1) % 4];
      if((p[1] - z) * (q[1] - z) < 0){ const t = (z - p[1]) / (q[1] - p[1]), x = p[0] + t * (q[0] - p[0]); mn = Math.min(mn, x); mx = Math.max(mx, x); n++; }
    }
    return n >= 2 ? mx - mn : 0;
  }
  function bilan(tdeg, h, w, proc){
    const th = tdeg * RAD, Q = w * h * VIT, alim = Math.atan(2 * h / w) / RAD, fil = proc === 'fil';
    const Hc = LT * Math.sin(th) + ET * Math.cos(th), N = Math.ceil(Hc / h - 1e-9);
    const sup1 = fil && tdeg > 1e-6 && tdeg < alim, sup2 = fil && tdeg < 90 - 1e-6 && 90 - tdeg < alim;
    let t = 0, tdep = 0, Vs = 0, nmin = 0;
    if(fil){
      const pts = coins(th);
      for(let k = 0; k < N; k++){
        const z = (k + 0.5) * h, lp = corde(pts, z);
        let ls = 0;
        if(sup1) ls += Math.max(0, LT * Math.cos(th) - z / Math.tan(th));
        if(sup2) ls += Math.max(0, ET * Math.sin(th) - z * Math.tan(th));
        const tk = MAJ * (lp + DENS * ls) * BT * h / Q;
        Vs += ls * BT * h; tdep += tk; if(tk < TMIN) nmin++;
        t += Math.max(tk, TMIN);
      }
    } else { t = N * TC; tdep = t; }
    const Rr = fil ? (tdeg < 1e-6 ? 50 : 25) : (tdeg < 1e-6 ? 45 : 40);
    return { Hc, N, alim, sup1, sup2, Vs, t, tdep, nmin, Q, Rr, s: Rr / SIGMA };
  }
  function modeOrient(T){
    const { ctx, W, H, C } = T, compact = W < 560, chap = T.chap;
    const h = P.h, w = P.w, td = P.t, th = td * RAD, proc = P.proc, fil = proc === 'fil';
    const B = bilan(td, h, w, proc);
    const box = { x: 12, y: 30, l: W - 24, h: hautScene(H) - 28 };
    const s = Math.min((box.l - 70) / (LT + ET + 8), (box.h - 34) / (LT + 6));
    const x0 = compact ? box.x + ET * s + 16 : box.x + Math.max(ET * s + 30, (box.l - (LT + ET) * s) / 2 - 40), y0 = box.y + box.h - 16;
    const X = x => x0 + x * s, Y = z => y0 - z * s;
    const pts = coins(th);
    // lit de poudre : la poudre remplit le bac jusqu'au sommet de la pièce
    if(!fil){
      const xa = X(-ET) - 14, xb = X(LT) + 14, yh = Y(B.Hc) - 8;
      ctx.fillStyle = rgba(C.muted, 0.12); ctx.fillRect(xa, yh, xb - xa, y0 - yh);
      ctx.fillStyle = rgba(C.muted, 0.45);
      for(let yy = y0 - 4; yy > yh + 2; yy -= 7) for(let xx = xa + ((yy / 7) % 2 ? 3 : 6); xx < xb - 2; xx += 7){ ctx.fillRect(xx, yy, 1.6, 1.6); }
    }
    // supports (dépôt de fil) : sous la face qui regarde vers le bas
    const hachures = poly => {
      ctx.save(); ctx.beginPath(); poly.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath();
      ctx.fillStyle = rgba(C.amber, 0.18); ctx.fill(); ctx.clip();
      ctx.strokeStyle = rgba(C.amber, 0.8); ctx.lineWidth = 1;
      const xa = Math.min(...poly.map(p => X(p[0]))), xb = Math.max(...poly.map(p => X(p[0]))), ya = Math.min(...poly.map(p => Y(p[1]))), yb = Math.max(...poly.map(p => Y(p[1])));
      for(let u = xa - (yb - ya); u < xb; u += 7){ ctx.beginPath(); ctx.moveTo(u, yb); ctx.lineTo(u + (yb - ya), ya); ctx.stroke(); }
      ctx.restore();
    };
    if(B.sup1) hachures([[0, 0], pts[1], [pts[1][0], 0]]);
    if(B.sup2) hachures([[0, 0], pts[3], [pts[3][0], 0]]);
    // la pièce et ses couches (un trait pour m couches si elles sont trop serrées)
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath();
    ctx.fillStyle = rgba(chap, 0.16); ctx.fill();
    const m = Math.max(1, Math.ceil(6 / (h * s)));
    ctx.save(); ctx.clip();
    ctx.strokeStyle = rgba(chap, 0.55); ctx.lineWidth = 1;
    for(let k = m; k * h < B.Hc; k += m){ const y = Y(k * h); ctx.beginPath(); ctx.moveTo(X(-ET) - 2, y); ctx.lineTo(X(LT) + 2, y); ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath();
    ctx.strokeStyle = chap; ctx.lineWidth = 2; ctx.stroke();
    // plateau
    trait(ctx, box.x + 2, y0, box.x + box.l - 2, y0, C.ink, 1.6);
    texte(ctx, C, 'plateau', box.x + box.l - 6, y0 + 10, 'right', C.muted);
    // angle θ au pivot
    if(td > 3){
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(0), Y(0), 30, -th, 0); ctx.stroke();
      grandeur(ctx, C, 'θ', X(0) + 36 * Math.cos(th / 2), Y(0) - 36 * Math.sin(th / 2) - 2, 'left', C.ink, 15);
    }
    // cote H
    const xmax = Math.max(...pts.map(p => X(p[0]))), xc = Math.max(xmax + 18, X(0) + 50);
    trait(ctx, xc - 6, Y(B.Hc), xmax + 2, Y(B.Hc), C.muted, 1, [3, 3]);
    I.fleche(ctx, xc, (y0 + Y(B.Hc)) / 2, xc, Y(B.Hc) + 1, C.ink, 1.3, 7);
    I.fleche(ctx, xc, (y0 + Y(B.Hc)) / 2, xc, y0 - 1, C.ink, 1.3, 7);
    grandeur(ctx, C, 'H', xc + 6, (y0 + Y(B.Hc)) / 2, 'left', C.ink, 15);
    // repère : effort suivant l'axe du tirant, plan des couches horizontal
    const ox = box.x + box.l - (compact ? 74 : 150), oy = box.y + 50;
    trait(ctx, ox - 8, oy, ox + 62, oy, C.muted, 1.4, [5, 4]);
    texte(ctx, C, compact ? 'couches' : 'plan des couches', ox + 27, oy + 15, 'center', C.muted);
    I.fleche(ctx, ox, oy, ox + 52 * Math.cos(th), oy - 52 * Math.sin(th), C.accent, 2.2, 9);
    grandeur(ctx, C, 'F', ox + 58 * Math.cos(th) + 4, oy - 58 * Math.sin(th) - 6, 'left', C.accent, 15);
    // en-tête : couches
    texte(ctx, C, 'N = ' + nb(B.N, 0) + ' couches de ' + mm(h, 2), box.x, box.y - 12, 'left', C.ink, GRAS);
    const sous = (m > 1 ? 'un trait pour ' + m + ' couches' : '') + (fil ? '' : (m > 1 ? ' ; ' : '') + (compact ? 'en gris : la poudre' : 'en gris : la poudre non fondue, qui porte la pièce'));
    if(sous) texte(ctx, C, sous, box.x, box.y + 8, 'left', C.muted);

    // --- graphe : durée en fonction de θ
    const g = zoneGraphe(W, H, compact);
    const serie = [], serieDep = [];
    for(let a = 0; a <= 90; a += 1){ const b = bilan(a, h, w, proc); serie.push([a, b.t / 60]); serieDep.push([a, b.tdep / 60]); }
    const A = axe(Math.max(...serie.map(p => p[1])) * 1.12, compact ? 3 : 5);
    const G = I.graphe(T, g, { xmin: 0, xmax: 90, ymin: 0, ymax: A.max, nx: compact ? 3 : 6, ny: A.n, fmtX: v => nb(v, 0) + '°', fmtY: v => nb(v, 0), titreY: compact ? 'durée (min)' : 'durée de fabrication (min)', titreX: compact ? 'θ' : 'inclinaison θ du tirant (°)' });
    if(fil){
      const l1 = zone(ctx, C, G, g, 0.5, B.alim), l2 = zone(ctx, C, G, g, 90 - B.alim, 89.5);
      if(l1 > 70) texte(ctx, C, l1 > 170 ? 'supports (face longue)' : 'supports', G.X(B.alim / 2), g.y + g.h - 14, 'center', C.muted);
      if(l2 > 70) texte(ctx, C, l2 > 170 ? 'supports (face courte)' : 'supports', G.X(90 - B.alim / 2), g.y + g.h - 14, 'center', C.muted);
    }
    decouper(ctx, g);
    if(fil) polyligne(ctx, G, serieDep, C.accent2, 2, true);
    polyligne(ctx, G, serie, chap, 2.6);
    ctx.restore();
    point(ctx, G.X(td), G.Y(B.t / 60), chap, 5.5);
    if(!compact) legende(ctx, C, g.x + 12, g.y + 18, fil ? [['durée estimée (durée minimale de 5 s par couche)', chap], ['volume déposé seul, sans durée minimale', C.accent2, 'tiret']] : [['durée = N × 10 s par couche', chap]]);
    else if(fil){
      texte(ctx, C, 'estimée', G.X(75), G.Y(serie[75][1]) - 13, 'center', chap);
      texte(ctx, C, 'sans durée min.', G.X(70), G.Y(serieDep[70][1]) + 14, 'center', C.accent2);
    }
    else texte(ctx, C, 'N × 10 s', G.X(25), G.Y(serie[25][1]) - 14, 'right', chap);

    // badge et mesures
    const sup = B.sup1 || B.sup2, couche = B.sup1 ? 'longue' : 'courte', faible = B.s < 2;
    if(!fil) badge('Lit de poudre : aucun support, durée proportionnelle à la hauteur (' + nb(B.N, 0) + ' couches) : ' + (td < 1e-6 ? 'couché, la plus courte' : nb(B.t / bilan(0, h, w, proc).t, 1) + ' fois la durée couché'));
    else if(sup && faible) badge('θ = ' + nb(td, 0) + '° : supports sous la face ' + couche + ' et effort hors du plan des couches (s = ' + nb(B.s, 1) + ') : à rejeter', 'critique');
    else if(sup) badge('Supports nécessaires sous la face ' + couche + ' : matière, temps et traces en plus', 'critique');
    else if(faible) badge('Aucun support, mais l\'effort traverse les couches : s = ' + nb(B.s, 1) + ', moins que les 2 visés' + (Math.abs(td - 45) < 4 ? ' ; pièce posée sur une arête' : td > 80 ? ' ; couches courtes, durée minimale' : ''), 'critique');
    else badge('Couché : effort dans le plan des couches (s = ' + nb(B.s, 1) + '), aucun support, ' + nb(B.N, 0) + ' couches : la meilleure orientation');
    info([
      ['Hauteur H = L sin θ + e cos θ', mm(B.Hc, 1) + ', soit ' + nb(B.N, 0) + ' couches'],
      ['Supports' + (fil ? ' (angle limite ' + nb(B.alim, 1) + '°)' : ''), fil ? (sup ? 'sous la face ' + couche + ' : ' + nb(DENS * B.Vs / 1000, 1) + ' cm³ déposés' : 'aucun') : 'aucun : la poudre porte la pièce'],
      ['Durée estimée' + (fil ? ' (débit ' + nb(B.Q, 1) + ' mm³/s)' : ' (10 s par couche)'), '≈ ' + nb(B.t / 60, 0) + ' min' + (fil && B.nmin ? ' (' + nb(B.nmin, 0) + ' couches à 5 s)' : '')],
      ['Effort et plan des couches', td < 1e-6 ? 'effort dans le plan des couches' : td > 90 - 1e-6 ? 'effort perpendiculaire aux couches' : 'effort incliné de ' + nb(td, 0) + '° sur les couches'],
      ['Coefficient de sécurité (σ = ' + nb(SIGMA, 1) + ' MPa, 2 visé)', nb(B.s, 1) + ' (' + B.Rr + ' MPa' + (td < 1e-6 ? ', dans le plan' : ', à travers les couches') + ')']
    ]);
    dessiner.etat = { mode, N: B.N, H: B.Hc, t: B.t, sup, s: B.s };
  }

  /* ================= Aiguillage ================= */
  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    // lit de poudre : couches de 0,1 mm ; dépôt de fil : 0,2 mm (valeurs usuelles, modifiables ensuite)
    if(procPrec !== undefined && P.proc !== procPrec){ $('h').value = P.proc === 'poudre' ? 0.1 : 0.2; lire(); }
    procPrec = P.proc;
    if(mode === 'dome') modeDome(T);
    else if(mode === 'orient') modeOrient(T);
    else modeFace(T);
  }
  window.drawFad = dessiner;

  document.querySelectorAll('#fad-simu [data-fad-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.fadMode;
    document.querySelectorAll('#fad-simu [data-fad-mode]').forEach(x => x.classList.toggle('active', x === b));
    TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
    dessiner();
  }));
  document.querySelectorAll('#fad-simu .sim-controls input, #fad-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', dessiner));
  lire();
  procPrec = P.proc;
})();
