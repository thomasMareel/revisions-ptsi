/* ===== Systèmes séquentiels, 1ʳᵉ année (sequentiel, préfixe seq) =====
   Simulateur « Diagrammes d'états en action » : l'élève déclenche les événements et voit l'état actif,
   la transition franchie (ou l'événement perdu), les actions, les variables et le chronogramme qui se
   construit. Quatre cas : portail motorisé (§5 à §7 : tel, fins de course, cellule, after(Δt), priorité
   de l'obstacle) ; distributeur de boissons (§5 : crédit c, gardes complémentaires, transitions internes,
   transition d'achèvement) ; lave-linge (§4 : état composite, deux régions concurrentes, configuration
   active à l'instant choisi, exercice 5) ; mémoire et fronts (§1, §2 : marche-arrêt à arrêt ou marche
   prioritaire, télérupteur sur le niveau ou sur le front, table de vérité, cycles du calculateur).
   Le programme simulé suit la structure du §6 : une variable d'état, un cycle de 20 ms de temps simulé,
   un test par transition dans l'ordre des priorités. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, clamp = I.clamp;
  const SANS = '"Source Sans 3", system-ui, sans-serif', SERIF = '"Source Serif 4", Georgia, serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
  const maintenant = () => (window.performance && performance.now) ? performance.now() : Date.now();

  /* ================= Aides de dessin ================= */
  function rr(ctx, x, y, w, h, r){
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // texte simple
  function ecrire(ctx, s, x, y, font, couleur, al, bl){
    ctx.font = font; ctx.fillStyle = couleur; ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'alphabetic';
    ctx.fillText(s, x, y); return ctx.measureText(s).width;
  }
  // étiquette détourée (pavé de la couleur du fond sous le texte), lisible sur un trait
  function etiquette(T, s, x, y, o){
    const ctx = T.ctx; o = o || {};
    ctx.font = o.font || ('italic 12px ' + SANS);
    const w = ctx.measureText(s).width, al = o.al || 'center', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
    ctx.fillStyle = T.C.paper; ctx.globalAlpha = 0.92; ctx.fillRect(x0 - 2, y - 11, w + 4, 15); ctx.globalAlpha = 1;
    ctx.fillStyle = o.c || T.C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x0, y);
    return w;
  }
  // boîte d'état : b = { cx, cy, titre, lignes[] } ; dimensions tirées du texte
  function mesurer(ctx, b, petit){
    ctx.font = '600 ' + (petit ? 12.5 : 13.5) + 'px ' + SANS;
    let w = ctx.measureText(b.titre).width;
    ctx.font = 'italic 12px ' + SANS;
    (b.lignes || []).forEach(l => { w = Math.max(w, ctx.measureText(l).width); });
    b.w = Math.max(b.wmin || 0, w + (petit ? 14 : 18));
    b.h = (b.lignes && b.lignes.length) ? 23 + 15 * b.lignes.length + 3 : (petit ? 24 : 28);
    b.x = b.cx - b.w / 2; b.y = b.cy - b.h / 2;
    return b;
  }
  function boite(T, b, actif, o){
    const { ctx, C } = T; o = o || {};
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = C.paper; ctx.fill();
    if(actif){ ctx.fillStyle = o.defaut ? C.amber : T.chap; ctx.globalAlpha = 0.2; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.lineWidth = actif ? 2.6 : 1.3; ctx.strokeStyle = actif ? (o.defaut ? C.amber : T.chap) : C.ink; ctx.stroke();
    const n = (b.lignes || []).length, petit = !!o.petit;
    ecrire(ctx, b.titre, b.cx, n ? b.y + 17 : b.cy + 4.5, '600 ' + (petit ? 12.5 : 13.5) + 'px ' + SANS, C.ink, 'center');
    if(n){
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b.x, b.y + 23); ctx.lineTo(b.x + b.w, b.y + 23); ctx.stroke();
      b.lignes.forEach((l, i) => {
        const y = b.y + 23 + 14 * (i + 1) - 1, hl = o.hl === i;
        if(hl && o.pulse > 0){ ctx.fillStyle = C.accent; ctx.globalAlpha = 0.18 * o.pulse; ctx.fillRect(b.x + 3, y - 11, b.w - 6, 15); ctx.globalAlpha = 1; }
        ecrire(ctx, l, b.x + (petit ? 6 : 8), y, (hl ? '600 ' : '') + 'italic 12px ' + SANS, hl ? C.accent : C.ink);
      });
    }
  }
  // ancre sur un côté d'une boîte : 'g', 'd', 'h', 'b', f ∈ [0, 1] le long du côté
  function A(b, cote, f){
    f = f === undefined ? 0.5 : f;
    if(cote === 'g') return [b.x, b.y + f * b.h];
    if(cote === 'd') return [b.x + b.w, b.y + f * b.h];
    if(cote === 'h') return [b.x + f * b.w, b.y];
    return [b.x + f * b.w, b.y + b.h];
  }
  // transition : ligne brisée + tête ; dernière franchie en couleur d'accent, halo à l'instant du franchissement
  function fleche(T, pts, o){
    const { ctx, C } = T; o = o || {};
    const chemin = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
    if(o.pulse > 0){ ctx.save(); ctx.globalAlpha = 0.3 * o.pulse; ctx.strokeStyle = C.accent; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; chemin(); ctx.stroke(); ctx.restore(); }
    const c = o.actif ? C.accent : C.ink;
    ctx.strokeStyle = c; ctx.lineWidth = o.actif ? 2.4 : 1.3; ctx.setLineDash(o.tirets ? [4, 3] : []); chemin(); ctx.stroke(); ctx.setLineDash([]);
    const a = pts[pts.length - 2], b = pts[pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, t = o.actif ? 11 : 9;
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - t * ux + 0.45 * t * uy, b[1] - t * uy - 0.45 * t * ux); ctx.lineTo(b[0] - t * ux - 0.45 * t * uy, b[1] - t * uy + 0.45 * t * ux); ctx.closePath(); ctx.fill();
  }
  // pseudo-état initial en (x, y), flèche vers (tx, ty) (horizontale si ty est omis)
  function initial(T, x, y, tx, ty){
    const { ctx, C } = T; if(ty === undefined) ty = y;
    const L = Math.hypot(tx - x, ty - y) || 1;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI); ctx.fill();
    fleche(T, [[x + 5 * (tx - x) / L, y + 5 * (ty - y) / L], [tx, ty]]);
  }
  function final(T, x, y){ const { ctx, C } = T; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(x, y, 8, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 2 * Math.PI); ctx.fill(); }
  // formule : morceaux [texte, style] ; 'v' variable italique, 'b' variable surlignée (complément), 'r' romain, 'i' indice
  function formule(T, morceaux, x, y, fs, al, couleur){
    const ctx = T.ctx, fi = Math.max(12, Math.round(fs * 0.72));
    const police = st => st === 'i' ? (fi + 'px ' + SERIF) : st === 'r' ? (fs + 'px ' + SERIF) : ('italic 500 ' + fs + 'px ' + SERIF);
    let w = 0;
    morceaux.forEach(([s, st]) => { ctx.font = police(st); w += ctx.measureText(s).width + (st === 'v' || st === 'b' ? 1 : 0); });
    let px = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = couleur || T.C.ink; ctx.strokeStyle = couleur || T.C.ink;
    morceaux.forEach(([s, st]) => {
      ctx.font = police(st); const l = ctx.measureText(s).width;
      ctx.fillText(s, px, st === 'i' ? y + Math.round(fs * 0.3) : y);
      if(st === 'b'){ ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px + 1.5, y - fs * 0.8); ctx.lineTo(px + l + 0.5, y - fs * 0.8); ctx.stroke(); }
      px += l + (st === 'v' || st === 'b' ? 1 : 0);
    });
    return w;
  }

  /* ================= Chronogramme ================= */
  // historique : changements [[t, v], …] par signal ; impulsions [[t, libellé], …]
  function noter(S, nom, t, v){
    const a = S.sig[nom] || (S.sig[nom] = []);
    if(!a.length || a[a.length - 1][1] !== v) a.push([t, v]);
    if(a.length > 3000){ const lim = t - 400; while(a.length > 2 && a[1][0] < lim) a.shift(); }
  }
  function impulsion(S, nom, t, lib){ const a = S.imp[nom] || (S.imp[nom] = []); a.push([t, lib || '']); if(a.length > 400) a.shift(); }
  function segments(ch, t0, t1){
    const out = []; if(!ch || !ch.length) return out;
    let i = 0; while(i + 1 < ch.length && ch[i + 1][0] <= t0) i++;
    for(; i < ch.length; i++){ const a = Math.max(t0, ch[i][0]), b = Math.min(t1, i + 1 < ch.length ? ch[i + 1][0] : t1); if(b > a) out.push([a, b, ch[i][1]]); }
    return out;
  }
  // lignes : { lib, type: 'bit' | 'imp' | 'band' | 'num', h, data, couleur, max, seuil, nomEtat, remplir }
  function chronogramme(T, cadre, lignes, t0, t1, tFin, axe){
    const { ctx, C } = T, X = t => cadre.x + (t - t0) / (t1 - t0) * cadre.w;
    let y = cadre.y;
    lignes.forEach(L => {
      const h = L.h, yb = y + h - 4, yh = y + 6;
      // libellé de la ligne
      if(L.grandeur && typeof __grandeur === 'function'){ ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; __grandeur(ctx, L.lib, cadre.x - 8, yb - 1, 15); }
      else ecrire(ctx, L.lib, cadre.x - 8, yb - 1, (L.italique ? 'italic ' : '') + '13px ' + (L.italique ? SERIF : SANS), C.ink, 'right');
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cadre.x, yb + 0.5); ctx.lineTo(cadre.x + cadre.w, yb + 0.5); ctx.stroke();
      const fin = Math.min(t1, tFin);
      if(L.type === 'bit'){
        const sg = segments(L.data, t0, fin);
        ctx.strokeStyle = L.couleur || C.ink; ctx.lineWidth = 1.8; ctx.beginPath();
        sg.forEach((s, k) => { const yy = s[2] ? yh : yb; if(!k) ctx.moveTo(X(s[0]), yy); else ctx.lineTo(X(s[0]), yy); ctx.lineTo(X(s[1]), yy); });
        ctx.stroke();
        if(L.remplir){ ctx.fillStyle = L.couleur || C.ink; ctx.globalAlpha = 0.12; sg.forEach(s => { if(s[2]) ctx.fillRect(X(s[0]), yh, X(s[1]) - X(s[0]), yb - yh); }); ctx.globalAlpha = 1; }
      }
      if(L.type === 'imp'){
        let dernierX = -1e9;
        (L.data || []).forEach(([t, lib]) => {
          if(t < t0 || t > t1) return;
          const x = X(t); ctx.fillStyle = L.couleur || C.ink; ctx.fillRect(x - 1.5, yh, 3, yb - yh);
          if(lib && x - dernierX > 26){ ecrire(ctx, lib, x + 4, yh + 9, '12px ' + SANS, C.muted); dernierX = x; }
        });
      }
      if(L.type === 'band'){
        segments(L.data, t0, fin).forEach(s => {
          const xa = X(s[0]), xb = X(s[1]), f = L.remplir ? L.remplir(s[2]) : null;
          ctx.fillStyle = C.paper; ctx.fillRect(xa, yh - 2, xb - xa, yb - yh + 2);
          if(f){ ctx.fillStyle = f[0]; ctx.globalAlpha = f[1]; ctx.fillRect(xa, yh - 2, xb - xa, yb - yh + 2); ctx.globalAlpha = 1; }
          if(!L.sansContour){ ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(xa + 0.5, yh - 1.5, Math.max(0, xb - xa - 1), yb - yh + 1); }
          // nom de l'état : le premier candidat (nom complet, puis abréviation) qui tient dans la bande
          const noms = [].concat(L.nomEtat ? L.nomEtat(s[2]) : String(s[2]));
          ctx.font = '12px ' + SANS;
          const nom = noms.find(x => x && ctx.measureText(x).width + 6 < xb - xa);
          if(nom) ecrire(ctx, nom, (xa + xb) / 2, yb - 4, '12px ' + SANS, C.ink, 'center');
        });
      }
      if(L.type === 'num'){
        const Y = v => yb - clamp(v / L.max, 0, 1) * (yb - yh);
        if(L.seuil !== undefined){ ctx.strokeStyle = C.muted; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(cadre.x, Y(L.seuil)); ctx.lineTo(cadre.x + cadre.w, Y(L.seuil)); ctx.stroke(); ctx.setLineDash([]);
          ecrire(ctx, L.seuilLib || '', cadre.x + cadre.w - 2, Y(L.seuil) - 3, '12px ' + SANS, C.muted, 'right'); }
        const sg = segments(L.data, t0, fin);
        ctx.strokeStyle = L.couleur || C.accent; ctx.lineWidth = 2; ctx.beginPath();
        sg.forEach((s, k) => { const yy = Y(s[2]); if(!k) ctx.moveTo(X(s[0]), yy); else ctx.lineTo(X(s[0]), yy); ctx.lineTo(X(s[1]), yy); });
        ctx.stroke();
        let dernierX = -1e9;
        sg.forEach(s => { const x = X(s[0]); if(x - dernierX > 24 && X(s[1]) - x > 10){ ecrire(ctx, L.fmt ? L.fmt(s[2]) : nb(s[2], 0), x + 3, Y(s[2]) - 3, '12px ' + SANS, L.couleur || C.accent); dernierX = x; } });
      }
      y += h;
    });
    // axe des temps
    if(axe){
      ctx.font = '12px ' + MONO; ctx.fillStyle = C.muted; ctx.strokeStyle = C.muted; ctx.textBaseline = 'top';
      axe.forEach(([t, lib]) => {
        if(t < t0 - 1e-9 || t > t1 + 1e-9) return;
        const x = X(t); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 4); ctx.stroke();
        if(lib){ const w = ctx.measureText(lib).width; ctx.textAlign = 'left'; ctx.fillText(lib, Math.min(x - w / 2, T.W - 4 - w), y + 5); }
      });
    }
    return { X, yFin: y };
  }
  function graduations(t0, t1, pas, unite, compact){
    const out = [], n0 = Math.ceil(t0 / pas - 1e-9);
    for(let k = n0; k * pas <= t1 + 1e-9; k++) out.push([k * pas, nb(k * pas, 0)]);
    if(out.length && unite){ const d = out[out.length - 1]; if(d[0] > t1 - (t1 - t0) * (compact ? 0.12 : 0.07)) d[1] = d[1] + ' ' + unite; else out.push([t1, unite]); }
    return out;
  }

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('seq-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const DT = 0.02;                          // cycle du programme simulé (s)
    let mode = 'portail';
    const P = {};
    const CTRL = { portail: ['ev', 'tempo', 'course', 'obs', 'vit', 'anim'], distributeur: ['ev', 'prix', 'prep', 'vit', 'anim'], lavage: ['t', 'tf', 'fuite', 'anim'], memoire: ['montage', 'ev', 'tc', 'anim'] };
    const TOUS = ['ev', 'tempo', 'course', 'obs', 'vit', 'prix', 'prep', 't', 'tf', 'fuite', 'montage', 'tc', 'anim'];
    const BOUTONS = { portail: ['tel', 'raz'], distributeur: ['p10', 'p20', 'p50', 'p100', 'choix', 'annul', 'raz'], memoire_ma: ['m', 'a', 'raz'], memoire_tl: ['b', 'raz'] };
    const file = [];                          // événements en attente du prochain cycle
    const appui = {};                         // boutons maintenus (mode mémoire)
    const fmtMin = m => { const s = Math.round(m * 60), mn = Math.floor(s / 60), r = s % 60; return mn + ' min' + (r ? ' ' + (r < 10 ? '0' : '') + r + ' s' : ''); };

    // texte écrit seulement s'il change : le dessin est refait à chaque image pendant l'animation
    const ecrit = (id, txt) => { const e = $(id); if(e && e.textContent !== txt) e.textContent = txt; };
    function lire(){
      ['tempo', 'course', 'prix', 'prep', 'tf', 'fuite', 'tc'].forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      P.vit = +$('vit').value; P.montage = $('montage').value; P.obs = $('obs').checked; P.anim = $('anim').checked;
      ecrit('tempo-val', nb(P.tempo, 0) + ' s'); ecrit('course-val', nb(P.course, 0) + ' s');
      ecrit('obs-val', P.obs ? 'faisceau coupé' : 'libre');
      ecrit('prix-val', nb(P.prix, 0) + ' c'); ecrit('prep-val', nb(P.prep, 0) + ' s');
      ecrit('t-val', fmtMin(etats.lavage.t)); ecrit('tf-val', nb(P.tf, 0) + ' °C');
      ecrit('fuite-val', P.fuite > 0 ? 'à ' + fmtMin(P.fuite) : 'aucune');
      ecrit('tc-val', nb(P.tc, 0) + ' ms'); ecrit('anim-val', P.anim ? 'oui' : 'non');
    }
    function info(l){
      for(let i = 1; i <= 5; i++){
        const x = l[i - 1] || ['', ''], d = x[0] ? '' : 'none', tuile = $('l' + i).parentNode;
        ecrit('l' + i, x[0]); ecrit('i' + i, x[1]); if(tuile.style.display !== d) tuile.style.display = d;
      }
    }
    function badge(txt, cls){ const b = $('badge'); if(b.textContent !== txt) b.textContent = txt; const c = 'regime-badge' + (cls ? ' ' + cls : ''); if(b.className !== c) b.className = c; }
    const pulse = t0 => Math.max(0, 1 - (maintenant() - t0) / 1400);

    /* ---------- états des cas ---------- */
    function nouveauPortail(){
      const S = { t: 0, acc: 0, etat: 'ferme', te: 0, x: 0, sig: {}, imp: {}, der: '', derT: -1e9, derTxt: '', perdus: 0, perduT: -1e9, perduTxt: '', msg: '', cls: '' };
      noter(S, 'etat', 0, 'ferme'); ['obs', 'fo', 'MO', 'MF'].forEach(k => noter(S, k, 0, 0)); noter(S, 'ff', 0, 1);
      return S;
    }
    function nouveauDistributeur(){
      const S = { t: 0, acc: 0, etat: 'attente', te: 0, c: 0, rendu: 0, servies: 0, sig: {}, imp: {}, der: '', derT: -1e9, derTxt: '', hl: -1, hlT: -1e9, garde: '', perdus: 0, perduT: -1e9, perduTxt: '', msg: '', cls: '' };
      noter(S, 'etat', 0, 'attente'); noter(S, 'c', 0, 0); noter(S, 'prep', 0, 0);
      return S;
    }
    function nouveauMemoire(){ return { k: 0, acc: 0, M: 0, L: 0, bprec: 0, hist: [], ligne: null, bascules: 0, enAppui: false, dernierAppui: 0, msg: '' }; }
    const etats = { portail: nouveauPortail(), distributeur: nouveauDistributeur(), memoire: nouveauMemoire(), lavage: { t: 20 + 10 / 60 } };

    /* ---------- portail (§5 à §7) ---------- */
    const NP = { ferme: 'Fermé', ouverture: 'Ouverture', ouvert: 'Ouvert', fermeture: 'Fermeture' };
    function cyclePortail(S){
      const ev = file.length ? file.shift() : '', tel = ev === 'tel';
      const fo = S.x >= 1 - 1e-9, ff = S.x <= 1e-9, obs = P.obs;
      let suiv = S.etat, tr = '', lib = '';
      // une branche par état, un test par transition, sécurité d'abord (programme du §6)
      if(S.etat === 'ferme'){ if(tel){ suiv = 'ouverture'; tr = 'T1'; lib = 'tel'; } }
      else if(S.etat === 'ouverture'){ if(fo){ suiv = 'ouvert'; tr = 'T2'; lib = 'when(fo)'; } }
      else if(S.etat === 'ouvert'){ if(tel || S.t - S.te >= P.tempo - 1e-9){ suiv = 'fermeture'; tr = 'T3'; lib = tel ? 'tel' : 'after(' + nb(P.tempo, 0) + ' s)'; } }
      else if(S.etat === 'fermeture'){ if(obs){ suiv = 'ouverture'; tr = 'T5'; lib = 'when(obs)'; } else if(ff){ suiv = 'ferme'; tr = 'T4'; lib = 'when(ff)'; } }
      if(tel) impulsion(S, 'tel', S.t);
      if(tel && !tr){ S.perdus++; S.perduT = maintenant(); S.perduTxt = 'tel dans ' + NP[S.etat];
        S.msg = 'Événement perdu : aucune transition de ' + NP[S.etat] + ' n\'est déclenchée par tel'; S.cls = 'critique'; }
      if(tr){
        const avant = S.etat; S.etat = suiv; S.te = S.t; S.der = tr; S.derT = maintenant(); S.derTxt = NP[avant] + ' → ' + NP[suiv] + ' : ' + lib; S.cls = '';
        S.msg = tr === 'T1' ? 'Fermé → Ouverture : tel déclenche la transition ; l\'activité do / ouvrir commande MO'
          : tr === 'T2' ? 'Ouverture → Ouvert : fin de course fo atteinte, MO retombe ; la temporisation démarre'
          : tr === 'T3' ? (tel ? 'Ouvert → Fermeture : appui sur la télécommande avant l\'échéance' : 'Ouvert → Fermeture : ' + nb(P.tempo, 0) + ' s écoulées depuis l\'entrée dans Ouvert')
          : tr === 'T4' ? 'Fermeture → Fermé : fin de course ff atteinte, MF retombe'
          : 'Fermeture → Ouverture : obstacle détecté, transition de sécurité testée en premier';
        if(tr === 'T5') S.cls = 'critique';
      }
      // activités do : sorties calculées à partir de l'état ; partie opérative (course de P.course secondes)
      const MO = S.etat === 'ouverture', MF = S.etat === 'fermeture';
      S.x = clamp(S.x + (MO ? DT / P.course : MF ? -DT / P.course : 0), 0, 1);
      S.t += DT;
      noter(S, 'etat', S.t, S.etat); noter(S, 'MO', S.t, MO ? 1 : 0); noter(S, 'MF', S.t, MF ? 1 : 0); noter(S, 'obs', S.t, obs ? 1 : 0);
      noter(S, 'fo', S.t, S.x >= 1 - 1e-9 ? 1 : 0); noter(S, 'ff', S.t, S.x <= 1e-9 ? 1 : 0);
    }
    function dessinerPortail(T, compact){
      const { ctx, C, W, H } = T, S = etats.portail;
      const Z = { x: 12, y: 8, w: W - 24, h: compact ? H * 0.4 : H * 0.44 };
      const pt = compact, gx = f => Z.x + f * Z.w, gy = f => Z.y + f * Z.h;
      const B = {
        ferme: mesurer(ctx, { cx: gx(pt ? 0.2 : 0.14), cy: gy(0.2), titre: 'Fermé' }, pt),
        ouverture: mesurer(ctx, { cx: gx(pt ? 0.76 : 0.8), cy: gy(0.2), titre: 'Ouverture', lignes: ['do / ouvrir (MO)'] }, pt),
        ouvert: mesurer(ctx, { cx: gx(pt ? 0.76 : 0.8), cy: gy(0.8), titre: 'Ouvert' }, pt),
        fermeture: mesurer(ctx, { cx: gx(pt ? 0.2 : 0.17), cy: gy(0.8), titre: 'Fermeture', lignes: ['do / fermer (MF)'] }, pt)
      };
      const p = pulse(S.derT), tf = (id, pts) => fleche(T, pts, { actif: S.der === id, pulse: S.der === id ? p : 0 });
      const lc = id => S.der === id ? C.accent : C.ink, lf = id => (S.der === id ? '600 ' : '') + 'italic 12px ' + SANS;
      initial(T, B.ferme.x - 20, B.ferme.cy, B.ferme.x);
      // T1 tel
      tf('T1', [A(B.ferme, 'd'), [B.ouverture.x, B.ferme.cy]]);
      etiquette(T, 'tel', (B.ferme.x + B.ferme.w + B.ouverture.x) / 2, B.ferme.cy - 6, { c: lc('T1'), font: lf('T1') });
      // T2 when(fo)
      const x2 = B.ouvert.cx;
      tf('T2', [[x2, B.ouverture.y + B.ouverture.h], [x2, B.ouvert.y]]);
      etiquette(T, 'when(fo)', x2 + 7, (B.ouverture.y + B.ouverture.h + B.ouvert.y) / 2 + 4, { al: 'left', c: lc('T2'), font: lf('T2') });
      // T3 tel, after(Δt)
      const y3 = B.ouvert.cy + 5;
      tf('T3', [[B.ouvert.x, y3], [B.fermeture.x + B.fermeture.w, y3]]);
      etiquette(T, 'tel, after(' + nb(P.tempo, 0) + ' s)', (B.ouvert.x + B.fermeture.x + B.fermeture.w) / 2, y3 + 16, { c: lc('T3'), font: lf('T3') });
      // T4 when(ff)
      const x4 = B.ferme.cx - 6;
      tf('T4', [[x4, B.fermeture.y], [x4, B.ferme.y + B.ferme.h]]);
      etiquette(T, 'when(ff)', x4 + 7, (B.fermeture.y + B.ferme.y + B.ferme.h) / 2 + 4, { al: 'left', c: lc('T4'), font: lf('T4') });
      // T5 when(obs) : diagonale
      const a5 = A(B.fermeture, 'h', 0.86), b5 = A(B.ouverture, 'b', 0.14);
      tf('T5', [a5, b5]);
      etiquette(T, 'when(obs)', (a5[0] + b5[0]) / 2 + 8, (a5[1] + b5[1]) / 2 + 16, { al: 'left', c: lc('T5'), font: lf('T5') });
      Object.keys(B).forEach(k => boite(T, B[k], S.etat === k, { petit: pt }));
      // événement perdu : repère près de l'état actif
      const pp = pulse(S.perduT);
      if(pp > 0){ const b = B[S.etat]; ctx.globalAlpha = Math.min(1, 0.3 + pp); etiquette(T, '✕ tel perdu', b.cx, b.y - 5, { c: C.amber, font: '600 12px ' + SANS }); ctx.globalAlpha = 1; }

      // partie opérative vue de dessus : rail, vantail, fins de course, cellule
      const yG = Z.y + Z.h + 6, hG = 34, x1 = Z.x + 26, x2b = Z.x + Z.w - 26, Lv = (x2b - x1) / 2, yr = yG + hG - 8;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x1, yr + 4); ctx.lineTo(x2b, yr + 4); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.fillRect(x1 - 4, yr - 10, 4, 16); ctx.fillRect(x1 + Lv, yr - 10, 4, 16);
      const xc = x1 + Lv / 2, obsC = P.obs ? C.amber : C.muted;
      ctx.strokeStyle = obsC; ctx.lineWidth = P.obs ? 2.4 : 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(xc, yG); ctx.lineTo(xc, yr + 8); ctx.stroke(); ctx.setLineDash([]);
      ecrire(ctx, P.obs ? 'cellule : obstacle' : 'cellule', xc + 5, yG + 10, '12px ' + SANS, obsC);
      const xv = x1 + S.x * Lv, mvt = S.etat === 'ouverture' || S.etat === 'fermeture';
      rr(ctx, xv, yr - 7, Lv, 10, 3); ctx.fillStyle = C.paper; ctx.fill(); if(mvt){ ctx.fillStyle = T.chap; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = mvt ? T.chap : C.ink; ctx.lineWidth = 1.6; ctx.stroke();
      if(mvt){ const d = S.etat === 'ouverture' ? 1 : -1, xm = xv + Lv / 2; I.fleche(ctx, xm - 14 * d, yr - 14, xm + 14 * d, yr - 14, T.chap, 2, 8); }
      const fo = S.x >= 1 - 1e-9, ff = S.x <= 1e-9;
      ecrire(ctx, 'ff', x1 - 8, yr + 3, (ff ? '600 ' : '') + 'italic 13px ' + SERIF, ff ? T.chap : C.muted, 'right');
      ecrire(ctx, 'fo', x2b + 8, yr + 3, (fo ? '600 ' : '') + 'italic 13px ' + SERIF, fo ? T.chap : C.muted, 'left');

      // chronogramme
      const lab = compact ? 40 : 52, win = compact ? 40 : 60, t1 = Math.max(win, S.t), t0 = t1 - win;
      const yC = yG + hG + 10, hDisp = H - yC - 22, rows = 7, h = Math.max(18, Math.min(32, hDisp / rows));
      const lignes = [
        { lib: 'tel', type: 'imp', h, data: S.imp.tel, couleur: C.ink, italique: true },
        { lib: 'obs', type: 'bit', h, data: S.sig.obs, couleur: C.ink, italique: true },
        { lib: 'fo', type: 'bit', h, data: S.sig.fo, couleur: C.ink, italique: true },
        { lib: 'ff', type: 'bit', h, data: S.sig.ff, couleur: C.ink, italique: true },
        { lib: 'MO', type: 'bit', h, data: S.sig.MO, couleur: C.accent2, remplir: true, italique: true },
        { lib: 'MF', type: 'bit', h, data: S.sig.MF, couleur: C.accent2, remplir: true, italique: true },
        { lib: 'état', type: 'band', h, data: S.sig.etat, remplir: e => (e === 'ouverture' || e === 'fermeture') ? [T.chap, 0.25] : null,
          nomEtat: e => [NP[e], { ouverture: 'Ouv.', fermeture: 'Ferm.' }[e]] }
      ];
      chronogramme(T, { x: 12 + lab, y: yC, w: W - 24 - lab }, lignes, t0, t1, S.t, graduations(t0, t1, 10, 's', compact));

      const resteTempo = P.tempo - (S.t - S.te);
      info([['État actif', NP[S.etat] + ' (depuis ' + nb(S.t - S.te, 1) + ' s)'],
        ['Temporisation after(' + nb(P.tempo, 0) + ' s)', S.etat === 'ouvert' ? 'échéance dans ' + nb(Math.max(0, resteTempo), 1) + ' s' : 'inactive hors de Ouvert'],
        ['Position du portail', nb(100 * S.x, 0) + ' % ouvert'],
        ['Événements tel perdus', S.perdus ? nb(S.perdus, 0) + ' (dernier : ' + S.perduTxt + ')' : 'aucun'],
        ['Dernière transition franchie', S.derTxt || 'aucune : état initial Fermé']]);
      if(!P.anim) badge('Temps arrêté : coche « Le temps s\'écoule » pour que le portail bouge et que les temporisations avancent', 'aperiodique');
      else badge(S.msg || 'Appuie sur « Télécommande » : dans l\'état Fermé, l\'événement tel déclenche l\'ouverture', S.cls);
      dessiner.etat = { mode, etat: S.etat, x: S.x, perdus: S.perdus, t: S.t };
    }

    /* ---------- distributeur (§5) ---------- */
    const ND = { attente: 'Attente', paiement: 'Paiement', preparation: 'Préparation' };
    const VAL = { p10: 10, p20: 20, p50: 50, p100: 100 };
    const euros = c => c % 100 === 0 ? nb(c / 100, 0) + ' €' : nb(c / 100, 2) + ' €';
    function cycleDistributeur(S){
      const ev = file.length ? file.shift() : '', v = VAL[ev] || 0, prix = P.prix;
      let tr = '', lib = '', perdu = false;
      const fr = (id, de, vers, txt, msg, cls) => { S.hl = -1; S.etat = vers; S.te = S.t; S.der = id; S.derT = maintenant(); S.derTxt = ND[de] + ' → ' + ND[vers] + ' : ' + txt; S.msg = msg; S.cls = cls || ''; tr = id; };
      const interne = (i, txt, msg, cls) => { S.hl = i; S.hlT = maintenant(); S.derTxt = ND[S.etat] + ' (transition interne) : ' + txt; S.der = ''; S.msg = msg; S.cls = cls || ''; };
      if(v) impulsion(S, 'piece', S.t, v === 100 ? '1 €' : nb(v, 0));
      if(ev === 'annul') impulsion(S, 'annul', S.t);
      if(S.etat === 'attente'){
        if(v){ S.c = v; fr('T1', 'attente', 'paiement', 'pièce(v) / c ← v', 'Attente → Paiement : la première pièce initialise le crédit, c = ' + nb(S.c, 0) + ' c'); }
        else if(ev === 'choix' || ev === 'annul') perdu = true;
      } else if(S.etat === 'paiement'){
        if(v){ S.c += v; interne(0, 'pièce(v) / c ← c + v', 'Transition interne : c = ' + nb(S.c, 0) + ' c, on reste dans Paiement (ni exit ni entry)'); }
        else if(ev === 'choix'){
          const ok = S.c >= prix;
          S.garde = 'c = ' + nb(S.c, 0) + ' : [c ≥ ' + nb(prix, 0) + '] ' + (ok ? 'vraie' : 'fausse') + ', [c < ' + nb(prix, 0) + '] ' + (ok ? 'fausse' : 'vraie');
          impulsion(S, 'choix', S.t, ok ? '' : 'refus');
          if(ok){ S.c -= prix; fr('T2', 'paiement', 'preparation', 'choix [c ≥ ' + nb(prix, 0) + '] / c ← c − ' + nb(prix, 0), 'Garde [c ≥ ' + nb(prix, 0) + '] vraie : Paiement → Préparation, l\'effet laisse c = ' + nb(S.c, 0) + ' c'); }
          else interne(1, 'choix [c < ' + nb(prix, 0) + '] / message', 'Garde [c < ' + nb(prix, 0) + '] vraie : « crédit insuffisant », on reste dans Paiement', 'critique');
        } else if(ev === 'annul'){ S.rendu += S.c; const r = S.c; S.c = 0; fr('T3', 'paiement', 'attente', 'annulation / rendre(c) ; c ← 0', 'Annulation : ' + euros(r) + ' rendus, retour en Attente'); }
      } else if(S.etat === 'preparation'){
        if(ev && ev !== 'raz') perdu = true;
        if(S.t - S.te >= P.prep - 1e-9){ S.rendu += S.c; const r = S.c; S.c = 0; S.servies++;
          fr('T4', 'preparation', 'attente', 'achèvement / rendre(c) ; c ← 0', 'Préparation terminée : transition d\'achèvement, ' + euros(r) + ' rendus, retour en Attente'); }
      }
      if(ev === 'choix' && perdu) impulsion(S, 'choix', S.t);
      if(perdu){ const nom = ev === 'choix' ? 'choix' : ev === 'annul' ? 'annulation' : 'pièce'; S.perdus++; S.perduT = maintenant(); S.perduTxt = nom + ' dans ' + ND[S.etat];
        S.msg = 'Événement perdu : l\'état ' + ND[S.etat] + ' n\'a aucune transition déclenchée par « ' + nom + ' »'; S.cls = 'critique'; }
      S.t += DT;
      noter(S, 'etat', S.t, S.etat); noter(S, 'c', S.t, S.c); noter(S, 'prep', S.t, S.etat === 'preparation' ? 1 : 0);
    }
    function dessinerDistributeur(T, compact){
      const { ctx, C, W, H } = T, S = etats.distributeur, pt = compact, prix = nb(P.prix, 0);
      const Z = { x: 12, y: 8, w: W - 24, h: compact ? H * 0.46 : H * 0.47 }, gx = f => Z.x + f * Z.w, gy = f => Z.y + f * Z.h;
      const B = {
        attente: mesurer(ctx, { cx: gx(pt ? 0.14 : 0.11), cy: gy(0.55), titre: 'Attente' }, pt),
        paiement: mesurer(ctx, { cx: gx(pt ? 0.62 : 0.58), cy: gy(0.2), titre: 'Paiement', lignes: ['pièce(v) / c ← c + v', 'choix [c < ' + prix + '] / message'] }, pt),
        preparation: mesurer(ctx, { cx: gx(pt ? 0.68 : 0.58), cy: gy(0.86), titre: 'Préparation', lignes: ['do / préparer (' + nb(P.prep, 0) + ' s)'] }, pt)
      };
      const p = pulse(S.derT), tf = (id, pts) => fleche(T, pts, { actif: S.der === id, pulse: S.der === id ? p : 0 });
      const lc = id => S.der === id ? C.accent : C.ink, lf = id => (S.der === id ? '600 ' : '') + 'italic 12px ' + SANS;
      if(B.attente.x - 20 < Z.x) initial(T, B.attente.cx + 14, B.attente.y - 18, B.attente.cx + 14, B.attente.y);
      else initial(T, B.attente.x - 20, B.attente.cy, B.attente.x);
      // T1 : pièce(v) / c ← v (coude par le haut)
      const xa = B.attente.cx - 10;
      tf('T1', [[xa, B.attente.y], [xa, B.paiement.cy - 8], [B.paiement.x, B.paiement.cy - 8]]);
      etiquette(T, 'pièce(v) / c ← v', (xa + B.paiement.x) / 2 + 4, B.paiement.cy - 13, { c: lc('T1'), font: lf('T1') });
      // T3 : annulation (diagonale)
      const a3 = A(B.paiement, 'g', 0.85), b3 = A(B.attente, 'd', 0.3);
      tf('T3', [a3, b3]);
      const m3 = [(a3[0] + b3[0]) / 2, (a3[1] + b3[1]) / 2];
      etiquette(T, 'annulation', m3[0] + 6, m3[1] + 14, { al: 'left', c: lc('T3'), font: lf('T3') });
      etiquette(T, '/ rendre(c) ; c ← 0', m3[0] + 6, m3[1] + 28, { al: 'left', c: lc('T3'), font: lf('T3') });
      // T2 : choix [c ≥ prix] / c ← c − prix
      const x2 = B.paiement.cx + (pt ? 26 : 0);
      tf('T2', [[x2, B.paiement.y + B.paiement.h], [x2, B.preparation.y]]);
      const y2 = (B.paiement.y + B.paiement.h + B.preparation.y) / 2;
      etiquette(T, 'choix [c ≥ ' + prix + ']', x2 + 7, y2 - 2, { al: 'left', c: lc('T2'), font: lf('T2') });
      etiquette(T, '/ c ← c − ' + prix, x2 + 7, y2 + 13, { al: 'left', c: lc('T2'), font: lf('T2') });
      // T4 : achèvement / rendre(c) ; c ← 0
      const y4 = B.preparation.cy + 6;
      tf('T4', [[B.preparation.x, y4], [B.attente.cx + 10, y4], [B.attente.cx + 10, B.attente.y + B.attente.h]]);
      etiquette(T, '/ rendre(c) ; c ← 0', (B.attente.cx + 10 + B.preparation.x) / 2 + 6, y4 - 6, { c: lc('T4'), font: lf('T4') });
      boite(T, B.attente, S.etat === 'attente', { petit: pt });
      boite(T, B.paiement, S.etat === 'paiement', { petit: pt, hl: S.hl, pulse: pulse(S.hlT) });
      boite(T, B.preparation, S.etat === 'preparation', { petit: pt });
      const pp = pulse(S.perduT);
      if(pp > 0){ const b = B[S.etat]; ctx.globalAlpha = Math.min(1, 0.3 + pp); etiquette(T, '✕ événement perdu', b.cx, b.y - 5, { c: C.amber, font: '600 12px ' + SANS }); ctx.globalAlpha = 1; }
      // variable c
      ecrire(ctx, 'c = ' + nb(S.c, 0), Z.x + Z.w, pt ? Z.y + 14 : Z.y + Z.h - 4, 'italic 600 15px ' + SERIF, C.accent, 'right');

      // chronogramme
      const lab = compact ? 62 : 70, win = compact ? 40 : 60, t1 = Math.max(win, S.t), t0 = t1 - win;
      const yC = Z.y + Z.h + 14, hDisp = H - yC - 22;
      const hb = Math.max(18, Math.min(24, (hDisp - 50) / 5)), hn = Math.max(40, hDisp - 5 * hb);
      const cmax = Math.max(200, P.prix + 60);
      const lignes = [
        { lib: 'pièce', type: 'imp', h: hb, data: S.imp.piece, couleur: C.ink },
        { lib: 'choix', type: 'imp', h: hb, data: S.imp.choix, couleur: C.ink },
        { lib: 'annulation', type: 'imp', h: hb, data: S.imp.annul, couleur: C.ink },
        { lib: 'préparer', type: 'bit', h: hb, data: S.sig.prep, couleur: C.accent2, remplir: true },
        { lib: 'c', type: 'num', h: hn, data: S.sig.c, couleur: C.accent, max: cmax, seuil: P.prix, seuilLib: 'prix', italique: true },
        { lib: 'état', type: 'band', h: hb, data: S.sig.etat, remplir: e => e === 'paiement' ? [T.chap, 0.15] : e === 'preparation' ? [T.chap, 0.3] : null,
          nomEtat: e => [ND[e], ND[e].slice(0, 4) + '.'] }
      ];
      chronogramme(T, { x: 12 + lab, y: yC, w: W - 24 - lab }, lignes, t0, t1, S.t, graduations(t0, t1, 10, 's', compact));
      info([['État actif', ND[S.etat] + (S.etat === 'preparation' ? ' (reste ' + nb(Math.max(0, P.prep - (S.t - S.te)), 1) + ' s)' : '')],
        ['Crédit c (centimes)', nb(S.c, 0) + ' ; ' + (S.servies > 1 ? nb(S.servies, 0) + ' boissons servies' : S.servies + ' boisson servie') + ', ' + euros(S.rendu) + ' rendus'],
        ['Dernière garde évaluée', S.garde || 'aucune : appuyer sur « Choix » dans Paiement'],
        ['Événements perdus', S.perdus ? nb(S.perdus, 0) + ' (dernier : ' + S.perduTxt + ')' : 'aucun'],
        ['Dernière transition', S.derTxt || 'aucune : état initial Attente']]);
      if(!P.anim) badge('Temps arrêté : coche « Le temps s\'écoule » pour que la préparation se termine', 'aperiodique');
      else badge(S.msg || 'Glisse des pièces puis choisis : le prix est de ' + euros(P.prix) + ', le crédit c est une variable du diagramme', S.cls);
      dessiner.etat = { mode, etat: S.etat, c: S.c, perdus: S.perdus };
    }

    /* ---------- lave-linge (§4, exercice 5) : chronologie calculée, configuration à l'instant t ---------- */
    let calcul = null, cle = '';
    function chronologie(){
      const k = P.tf + '|' + P.fuite;
      if(k === cle && calcul) return calcul;
      cle = k;
      const tR = 15 / 12, tL = tR + 40, tV = tL + 15 / 20, tE = tV + 8, tF = P.fuite > 0 && P.fuite < tE ? P.fuite : Infinity, fin = Math.min(tE, tF);
      const cycle = [[0, 'rempl'], [tR, 'lavage'], [tL, 'vidange'], [tV, 'essorage']].filter(s => s[0] < fin);
      cycle.push([fin, tF < Infinity ? 'defaut' : 'attente']);
      // chauffage : seuils T1 = 37 °C, T2 = 40 °C ; +1,7 °C/min en chauffe, −0,25 °C/min en veille
      const chauffe = [], temp = [[0, P.tf]], fL = Math.min(tL, fin);
      let t = tR, T0 = P.tf, e = 'chauffe', en = 0;
      chauffe.push([t, e]);
      while(t < fL - 1e-9){
        const d = e === 'chauffe' ? (40 - T0) / 1.7 : (T0 - 37) / 0.25, tb = Math.min(fL, t + Math.max(0, d));
        T0 = e === 'chauffe' ? T0 + 1.7 * (tb - t) : T0 - 0.25 * (tb - t);
        if(e === 'chauffe') en += tb - t;
        temp.push([tb, T0]); t = tb;
        if(t < fL - 1e-9){ e = e === 'chauffe' ? 'veille' : 'chauffe'; chauffe.push([t, e]); }
      }
      if(fL > tR) chauffe.push([fL, '']);
      calcul = { tR, tL, tV, tE, tF, fin, cycle, chauffe, temp, energie: en };
      return calcul;
    }
    function configuration(c, t){
      if(t >= c.fin) return { niv: c.tF < Infinity ? 'defaut' : 'attente' };
      const s = t < c.tR ? 'rempl' : t < c.tL ? 'lavage' : t < c.tV ? 'vidange' : 'essorage';
      const r = { niv: 'cycle', s };
      if(s === 'lavage'){
        const u = (t - c.tR) * 60, n = Math.floor(u / 15 + 1e-9), dans = u - 15 * n;
        r.br = dans < 12 - 1e-9 ? 'tourne' : 'repos'; r.alt = n + 1; r.dans = dans;
        let ch = 'chauffe'; c.chauffe.forEach(x => { if(x[0] <= t + 1e-9 && x[1]) ch = x[1]; }); r.ch = ch;
      }
      return r;
    }
    function temperature(c, t){
      if(t > c.tL || t > c.fin) return null;
      if(t <= c.tR) return P.tf;
      for(let i = 1; i < c.temp.length; i++){ const a = c.temp[i - 1], b = c.temp[i]; if(t <= b[0] + 1e-9){ const a0 = Math.max(a[0], c.tR); return b[0] > a0 ? a[1] + (b[1] - a[1]) * (t - a0) / (b[0] - a0) : b[1]; } }
      return c.temp[c.temp.length - 1][1];
    }
    function energieA(c, t){
      let en = 0; for(let i = 0; i + 1 < c.chauffe.length; i++){ const [a, e] = c.chauffe[i], b = c.chauffe[i + 1][0]; if(e === 'chauffe') en += Math.max(0, Math.min(b, t) - a); }
      return 2 * en / 60;   // kWh (2 kW)
    }
    const NC = { rempl: 'Remplissage', lavage: 'Lavage', vidange: 'Vidange', essorage: 'Essorage', attente: 'Attente', defaut: 'Défaut' };
    function dessinerLavage(T, compact){
      const { ctx, C, W, H } = T, c = chronologie(), t = etats.lavage.t, K = configuration(c, t), pt = compact;
      const Z = { x: 12, y: 6, w: W - 24, h: compact ? H * 0.6 : H * 0.52 }, gx = f => Z.x + f * Z.w, gy = f => Z.y + f * Z.h;
      // états extérieurs
      const BA = mesurer(ctx, { cx: gx(pt ? 0.3 : 0.28), cy: gy(pt ? 0.065 : 0.08), titre: 'Attente' }, true);
      const BD = mesurer(ctx, { cx: gx(pt ? 0.8 : 0.82), cy: gy(pt ? 0.065 : 0.08), titre: 'Défaut', lignes: pt ? [] : ['entry / alarme'] }, true);
      if(!pt){ BD.cy = gy(0.09); BD.y = BD.cy - BD.h / 2; }
      const cy0 = gy(pt ? 0.2 : 0.26), CY = { x: Z.x, y: cy0, w: Z.w, h: Z.y + Z.h - cy0 };
      const actifCycle = K.niv === 'cycle';
      // contour de Cycle
      rr(ctx, CY.x, CY.y, CY.w, CY.h, 12); ctx.fillStyle = C.paper; ctx.fill();
      if(actifCycle){ ctx.fillStyle = T.chap; ctx.globalAlpha = 0.06; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = actifCycle ? T.chap : C.ink; ctx.lineWidth = actifCycle ? 2.4 : 1.3; ctx.stroke();
      ecrire(ctx, 'Cycle', CY.x + 10, CY.y + 17, '600 13.5px ' + SANS, C.ink);
      if(!pt) ecrire(ctx, 'entry / verrouiller la porte', CY.x + 56, CY.y + 17, 'italic 12px ' + SANS, C.ink);
      // transitions extérieures
      initial(T, BA.x - 18, BA.cy, BA.x);
      const xa1 = BA.cx - 16, xa2 = BA.cx + 16;
      fleche(T, [[xa1, BA.y + BA.h], [xa1, CY.y]], { actif: K.niv === 'cycle' && t < 0.3 });
      if(!pt) etiquette(T, 'départ [porte fermée]', xa1 - 6, (BA.y + BA.h + CY.y) / 2 + 4, { al: 'right' });
      else etiquette(T, 'départ', xa1 - 5, (BA.y + BA.h + CY.y) / 2 + 4, { al: 'right' });
      fleche(T, [[xa2, CY.y], [xa2, BA.y + BA.h]], { actif: K.niv === 'attente' });
      etiquette(T, '/ déverrouiller', xa2 + 6, (BA.y + BA.h + CY.y) / 2 + 4, { al: 'left', c: K.niv === 'attente' ? C.accent : C.ink });
      fleche(T, [[BD.cx, CY.y], [BD.cx, BD.y + BD.h]], { actif: K.niv === 'defaut' });
      etiquette(T, 'fuite', BD.cx + 6, (BD.y + BD.h + CY.y) / 2 + 4, { al: 'left', c: K.niv === 'defaut' ? C.accent : C.ink });
      boite(T, BA, K.niv === 'attente', { petit: true });
      boite(T, BD, K.niv === 'defaut', { petit: true, defaut: true });
      // sous-états de Cycle
      const iy = CY.y + 24, ih = CY.y + CY.h - iy;
      const L = { x: gx(pt ? 0.42 : 0.36), y: iy + 2, w: gx(0.985) - gx(pt ? 0.42 : 0.36), h: ih * (pt ? 0.6 : 0.62) };
      const rowB = L.y + L.h + (CY.y + CY.h - L.y - L.h) / 2;
      const BR = mesurer(ctx, { cx: (Z.x + L.x) / 2 + 2, cy: L.y + L.h * 0.3, titre: 'Remplissage' }, true);
      const BV = mesurer(ctx, { cx: gx(pt ? 0.8 : 0.84), cy: rowB, titre: 'Vidange' }, true);
      const BE = mesurer(ctx, { cx: gx(pt ? 0.48 : 0.5), cy: rowB, titre: 'Essorage' }, true);
      const xfin = gx(pt ? 0.16 : 0.2);
      if(BR.x - 16 < Z.x + 4) initial(T, BR.cx, BR.y - 14, BR.cx, BR.y); else initial(T, BR.x - 16, BR.cy, BR.x);
      const act = s => K.niv === 'cycle' && K.s === s;
      if(pt){   // téléphone : coude par le bas, l'étiquette a la place de tenir entre Remplissage et Lavage
        const yp = L.y + L.h * 0.72;
        fleche(T, [[BR.cx, BR.y + BR.h], [BR.cx, yp], [L.x, yp]], { actif: act('lavage') });
        etiquette(T, 'plein', BR.cx + 5, (BR.y + BR.h + yp) / 2 + 4, { al: 'left', c: act('lavage') ? C.accent : C.ink });
      } else {
        fleche(T, [[BR.x + BR.w, BR.cy], [L.x, BR.cy]], { actif: act('lavage') });
        etiquette(T, 'when(plein)', (BR.x + BR.w + L.x) / 2, BR.cy - 6, { c: act('lavage') ? C.accent : C.ink });
      }
      const xLV = BV.cx;
      fleche(T, [[xLV, L.y + L.h], [xLV, BV.y]], { actif: act('vidange') });
      etiquette(T, pt ? '40 min' : 'after(40 min)', xLV + 6, (L.y + L.h + BV.y) / 2 + 4, { al: 'left', c: act('vidange') ? C.accent : C.ink });
      fleche(T, [[BV.x, BV.cy], [BE.x + BE.w, BE.cy]], { actif: act('essorage') });
      etiquette(T, pt ? 'vide' : 'when(vide)', (BV.x + BE.x + BE.w) / 2, BV.cy - 6, { c: act('essorage') ? C.accent : C.ink });
      fleche(T, [[BE.x, BE.cy], [xfin + 9, BE.cy]], { actif: K.niv === 'attente' });
      etiquette(T, pt ? '8 min' : 'after(8 min)', (BE.x + xfin) / 2 + 4, BE.cy - 6, { c: K.niv === 'attente' ? C.accent : C.ink });
      final(T, xfin, BE.cy);
      boite(T, BR, act('rempl'), { petit: true }); boite(T, BV, act('vidange'), { petit: true }); boite(T, BE, act('essorage'), { petit: true });
      // Lavage : deux régions concurrentes
      const lav = act('lavage');
      rr(ctx, L.x, L.y, L.w, L.h, 9); ctx.fillStyle = C.paper; ctx.fill(); if(lav){ ctx.fillStyle = T.chap; ctx.globalAlpha = 0.08; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = lav ? T.chap : C.ink; ctx.lineWidth = lav ? 2.4 : 1.3; ctx.stroke();
      ecrire(ctx, 'Lavage', L.x + 8, L.y + 15, '600 13px ' + SANS, C.ink);
      const xm = L.x + L.w / 2;
      ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(xm, L.y + 20); ctx.lineTo(xm, L.y + L.h - 4); ctx.stroke(); ctx.setLineDash([]);
      if(!pt){ ecrire(ctx, 'brassage', L.x + L.w * 0.25, L.y + 15, '12px ' + SANS, C.muted, 'center'); ecrire(ctx, 'chauffage', L.x + L.w * 0.75, L.y + 15, '12px ' + SANS, C.muted, 'center'); }
      const yA = L.y + 22 + (L.h - 22) * 0.24, yB = L.y + 22 + (L.h - 22) * 0.76;
      const reg = (x0, n1, n2, l12, l21, a1, a2) => {
        const b1 = mesurer(ctx, { cx: x0, cy: yA, titre: n1, wmin: pt ? 0 : 66 }, true), b2 = mesurer(ctx, { cx: x0, cy: yB, titre: n2, wmin: pt ? 0 : 66 }, true);
        const dx = pt ? 9 : 12;
        fleche(T, [[x0 - dx, b1.y + b1.h], [x0 - dx, b2.y]], { actif: lav && a2 });
        fleche(T, [[x0 + dx, b2.y], [x0 + dx, b1.y + b1.h]], { actif: lav && a1 });
        const ym = (b1.y + b1.h + b2.y) / 2 + 4;
        etiquette(T, l12, x0 - dx - 5, ym, { al: 'right', c: lav && a2 ? C.accent : C.ink });
        etiquette(T, l21, x0 + dx + 5, ym, { al: 'left', c: lav && a1 ? C.accent : C.ink });
        boite(T, b1, lav && a1, { petit: true }); boite(T, b2, lav && a2, { petit: true });
      };
      reg(L.x + L.w * 0.25 + (pt ? 0 : 4), 'Tourne', 'Repos', pt ? '12 s' : 'after(12 s)', pt ? '3 s' : 'after(3 s)', K.br === 'tourne', K.br === 'repos');
      reg(L.x + L.w * 0.75 + (pt ? -4 : 4), 'Chauffe', 'Veille', pt ? '≥ T₂' : 'when(T ≥ T₂)', pt ? '≤ T₁' : 'when(T ≤ T₁)', K.ch === 'chauffe', K.ch === 'veille');
      // la transition franchie le plus récemment n'est pas mémorisée ici : la configuration est celle de l'instant t

      // chronogramme sur tout le cycle
      const lab = compact ? 62 : 76, t0 = 0, t1 = 55;
      const nb_ = pt ? 3 : 4, yC = Z.y + Z.h + 20, hDisp = H - yC - 22, hb = Math.max(18, Math.min(24, (hDisp - 56) / nb_)), hn = Math.max(48, hDisp - nb_ * hb);
      const vd = c.fin;
      const brassage = [], chauffage = [];
      if(c.tR < vd){ for(let a = c.tR; a < Math.min(c.tL, vd) - 1e-9; a += 0.25){ brassage.push([a, 'tourne']); brassage.push([Math.min(a + 0.2, Math.min(c.tL, vd)), 'repos']); } brassage.push([Math.min(c.tL, vd), '']); }
      c.chauffe.forEach(x => chauffage.push(x));
      const cyc = [[0, 'rempl']].concat(c.cycle.slice(1)), tempe = c.temp.map(x => [x[0], x[1]]);
      const resist = []; c.chauffe.forEach(x => resist.push([x[0], x[1] === 'chauffe' ? 1 : 0])); resist.unshift([0, 0]);
      const lignes = [
        { lib: 'Cycle', type: 'band', h: hb, data: cyc, remplir: e => e === 'defaut' ? [C.amber, 0.35] : e === 'attente' ? null : [T.chap, e === 'lavage' ? 0.28 : 0.14],
          nomEtat: e => [NC[e], NC[e].slice(0, 4) + '.'] },
        { lib: 'brassage', type: 'band', h: hb, data: brassage, remplir: e => e === 'tourne' ? [T.chap, 0.4] : null, nomEtat: () => '', sansContour: true },
        { lib: 'chauffage', type: 'band', h: hb, data: chauffage, remplir: e => e === 'chauffe' ? [C.accent, 0.3] : null, nomEtat: e => !e ? '' : e === 'chauffe' ? 'Chauffe' : 'Veille' },
        { lib: 'T (°C)', type: 'num', h: hn, data: [], max: 1 },
        { lib: 'résistance', type: 'bit', h: hb, data: resist, couleur: C.accent, remplir: true }
      ];
      if(pt) lignes.splice(1, 1);
      const ch = chronogramme(T, { x: 12 + lab, y: yC, w: W - 24 - lab }, lignes, t0, t1, t1, graduations(t0, t1, compact ? 10 : 5, 'min', compact));
      if(!pt && c.tR < c.fin) etiquette(T, 'Tourne 12 s, Repos 3 s', ch.X((c.tR + Math.min(c.tL, c.fin)) / 2), yC + 2 * hb - 6, { font: '12px ' + SANS });
      // courbe de température, seuils T₁ et T₂
      const yT = yC + (pt ? 2 : 3) * hb, Ty = v => yT + hn - 4 - (v - 10) / 35 * (hn - 12), X = ch.X;
      [[37, 'T₁ = 37 °C'], [40, 'T₂ = 40 °C']].forEach(([v, lib], i) => { ctx.strokeStyle = C.muted; ctx.setLineDash([4, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), Ty(v)); ctx.lineTo(X(55), Ty(v)); ctx.stroke(); ctx.setLineDash([]);
        if(!pt || i) ecrire(ctx, lib, X(55) - 2, Ty(v) + (i ? -3 : 12), '12px ' + SANS, C.muted, 'right'); });
      ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath();
      const fT = Math.min(c.tL, c.fin);
      for(let i = 0; i <= 300; i++){ const u = fT * i / 300, v = temperature(c, u); if(v === null) break; i ? ctx.lineTo(X(u), Ty(v)) : ctx.moveTo(X(u), Ty(v)); }
      ctx.stroke();
      // instant observé
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(X(t), yC - 4); ctx.lineTo(X(t), ch.yFin); ctx.stroke();
      etiquette(T, 't = ' + fmtMin(t), clamp(X(t), 12 + lab + 34, W - 50), yC - 4, { font: '600 12px ' + SANS });

      const Tt = temperature(c, t);
      const conf = K.niv === 'cycle' ? '(Cycle, ' + NC[K.s] + (K.s === 'lavage' ? ', ' + (K.br === 'tourne' ? 'Tourne' : 'Repos') + ', ' + (K.ch === 'chauffe' ? 'Chauffe' : 'Veille') : '') + ')' : '(' + NC[K.niv] + ')';
      info([['Configuration active à t = ' + fmtMin(t), conf],
        ['Température de l\'eau', Tt !== null ? nb(Tt, 1) + ' °C' : K.niv === 'defaut' && c.tF < c.tV ? 'eau restée dans le tambour' : 'cuve vidangée'],
        ['Énergie de la résistance (2 kW)', nb(energieA(c, Math.min(t, c.fin)), 2) + ' kWh'],
        [K.s === 'lavage' && K.niv === 'cycle' ? 'Brassage' : 'Durée du cycle', K.s === 'lavage' && K.niv === 'cycle' ? 'alternance n° ' + K.alt + ', ' + nb(K.dans, 0) + ' s après son début' : (c.tF < Infinity ? 'interrompu par la fuite à ' + fmtMin(c.tF) : fmtMin(c.tE) + ' (fin de l\'essorage)')],
        ['Résistance alimentée en tout', fmtMin(c.energie)]]);
      const msg = K.niv === 'defaut' ? 'Fuite : la transition part du contour de Cycle et quitte tous les sous-états à la fois ; la porte reste verrouillée'
        : K.niv === 'attente' ? 'Cycle achevé : l\'état final intérieur déclenche la transition sans événement, effet / déverrouiller'
        : K.s === 'lavage' ? 'Deux régions concurrentes : un sous-état actif dans chacune, la configuration est un couple'
        : K.s === 'rempl' ? 'Entrer dans Cycle active son sous-état initial, Remplissage (15 L à 12 L/min)' : 'Un seul sous-état actif dans Cycle : ' + NC[K.s];
      badge(msg, K.niv === 'defaut' ? 'critique' : '');
      dessiner.etat = { mode, conf, T: Tt };
    }

    /* ---------- mémoire et fronts (§1, §2) ---------- */
    function cycleMemoire(S){
      const ma = P.montage === 'arret' || P.montage === 'marche';
      const lit = n => { const a = appui[n]; if(!a) return 0; const v = a.tenu || a.attente ? 1 : 0; a.attente = false; return v; };
      const e = { k: S.k };
      if(ma){
        const m = lit('m'), a = lit('a'), M = S.M;
        const Mn = P.montage === 'arret' ? ((!a && (m || M)) ? 1 : 0) : ((m || (!a && M)) ? 1 : 0);
        Object.assign(e, { m, a, M, Mn }); S.M = Mn; S.ligne = [m, a, M, Mn];
        S.msg = (m && a) ? (P.montage === 'arret' ? 'Marche et arrêt ensemble : l\'arrêt l\'emporte, M passe à 0 (sécurité)' : 'Marche et arrêt ensemble : la marche l\'emporte, le tapis tourne malgré l\'arrêt !')
          : (!m && !a && M) ? 'Aucun bouton appuyé et M = 1 : la sortie se maintient par le terme en M (auto-maintien)'
          : (!m && !a) ? 'Aucun bouton appuyé et M = 0 : mêmes entrées, autre sortie selon l\'histoire' : '';
      } else {
        const b = lit('b'), f = (b && !S.bprec) ? 1 : 0, L = S.L;
        const Ln = P.montage === 'niveau' ? (L ^ b) : (L ^ f);
        Object.assign(e, { b, f, L, Ln }); S.L = Ln; S.ligne = P.montage === 'niveau' ? [b, L, Ln] : [b, S.bprec, L, Ln];
        if(b && !S.bprec){ S.enAppui = true; S.bascules = 0; }
        if(S.enAppui && Ln !== L) S.bascules++;
        if(!b && S.bprec){ S.enAppui = false; S.dernierAppui = S.bascules; }
        S.bprec = b;
      }
      S.hist.push(e); if(S.hist.length > 200) S.hist.shift();
      S.k++;
    }
    function dessinerMemoire(T, compact){
      const { ctx, C, W, H } = T, S = etats.memoire, ma = P.montage === 'arret' || P.montage === 'marche', fr = P.montage === 'front';
      const Z = { x: 12, y: 8, w: W - 24, h: compact ? H * 0.5 : H * 0.44 };
      // équation et traduction Python
      const fs = compact ? 16 : 18;
      let eq, py, cols, table;
      if(ma){
        eq = P.montage === 'arret'
          ? [['M', 'v'], ['k+1', 'i'], [' = ', 'r'], ['a', 'b'], ['k', 'i'], ['·(', 'r'], ['m', 'v'], ['k', 'i'], [' + ', 'r'], ['M', 'v'], ['k', 'i'], [')', 'r']]
          : [['M', 'v'], ['k+1', 'i'], [' = ', 'r'], ['m', 'v'], ['k', 'i'], [' + ', 'r'], ['a', 'b'], ['k', 'i'], ['·', 'r'], ['M', 'v'], ['k', 'i']];
        py = P.montage === 'arret' ? 'M = (not a) and (m or M)' : 'M = m or ((not a) and M)';
        cols = [['m', 'k'], ['a', 'k'], ['M', 'k'], ['M', 'k+1']];
        table = []; for(let i = 0; i < 8; i++){ const m = i >> 2 & 1, a = i >> 1 & 1, M = i & 1; table.push([m, a, M, P.montage === 'arret' ? (!a && (m || M) ? 1 : 0) : (m || (!a && M) ? 1 : 0)]); }
      } else if(!fr){
        eq = [['L', 'v'], ['k+1', 'i'], [' = ', 'r'], ['L', 'v'], ['k', 'i'], [' ⊕ ', 'r'], ['b', 'v'], ['k', 'i']];
        py = 'L = L != b';
        cols = [['b', 'k'], ['L', 'k'], ['L', 'k+1']];
        table = []; for(let i = 0; i < 4; i++){ const b = i >> 1 & 1, L = i & 1; table.push([b, L, L ^ b]); }
      } else {
        eq = [['L', 'v'], ['k+1', 'i'], [' = ', 'r'], ['L', 'v'], ['k', 'i'], [' ⊕ ↑', 'r'], ['b', 'v'], ['k', 'i']];
        py = 'L = L != (b and not prec)';
        cols = [['b', 'k'], ['b', 'k−1'], ['L', 'k'], ['L', 'k+1']];
        table = []; for(let i = 0; i < 8; i++){ const b = i >> 2 & 1, bp = i >> 1 & 1, L = i & 1; table.push([b, bp, L, L ^ (b && !bp ? 1 : 0)]); }
      }
      formule(T, eq, Z.x + 4, Z.y + 20, fs, 'left');
      // code Python lettre à lettre : la police à chasse fixe n'assemble pas « != » en « ≠ »
      ctx.font = '12.5px ' + MONO; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      { const pas = ctx.measureText('M').width; Array.from(py).forEach((ch, i) => ctx.fillText(ch, Z.x + 4 + i * pas, Z.y + 42)); }
      // table de vérité, ligne du dernier cycle surlignée
      const rh = compact ? 16 : 17, cw = compact ? 34 : 40, tx = Z.x + 4, ty = Z.y + 58;
      ctx.fillStyle = C.paper; ctx.fillRect(tx, ty, cw * cols.length + 6, rh * (table.length + 1) + 6);
      cols.forEach((c, j) => { formule(T, [[c[0], 'v'], [c[1], 'i']], tx + cw * j + cw / 2 + (j === cols.length - 1 ? 6 : 0), ty + rh - 3, 15, 'center'); });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx, ty + rh + 2); ctx.lineTo(tx + cw * cols.length + 6, ty + rh + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx + cw * (cols.length - 1) + 3, ty + 2); ctx.lineTo(tx + cw * (cols.length - 1) + 3, ty + rh * (table.length + 1) + 4); ctx.stroke();
      table.forEach((r, i) => {
        const y = ty + rh * (i + 1) + 4, cour = S.ligne && S.ligne.join('') === r.join('');
        if(cour){ ctx.fillStyle = T.chap; ctx.globalAlpha = 0.22; ctx.fillRect(tx, y, cw * cols.length + 6, rh); ctx.globalAlpha = 1; }
        r.forEach((v, j) => ecrire(ctx, String(v), tx + cw * j + cw / 2 + (j === cols.length - 1 ? 6 : 0), y + rh - 4, (j === cols.length - 1 || cour ? '600 ' : '') + '13px ' + MONO, j === cols.length - 1 ? T.chap : C.ink, 'center'));
      });
      // organe commandé : moteur (marche-arrêt) ou lampe (télérupteur)
      const ox = compact ? tx + cw * cols.length + 6 + (Z.x + Z.w - (tx + cw * cols.length + 6)) / 2 : Z.x + Z.w * 0.72, oy = ty + rh * (table.length + 1) / 2 + 2;
      const on = ma ? S.M : S.L, R = compact ? 26 : 32;
      ctx.beginPath(); ctx.arc(ox, oy, R, 0, 2 * Math.PI); ctx.fillStyle = C.paper; ctx.fill();
      if(on){ ctx.fillStyle = ma ? T.chap : C.amber; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.strokeStyle = on ? (ma ? T.chap : C.amber) : C.ink; ctx.lineWidth = on ? 2.6 : 1.4; ctx.stroke();
      if(ma) ecrire(ctx, 'M', ox, oy + 6, 'italic 600 18px ' + SERIF, C.ink, 'center');
      else { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ox - R * 0.7, oy - R * 0.7); ctx.lineTo(ox + R * 0.7, oy + R * 0.7); ctx.moveTo(ox + R * 0.7, oy - R * 0.7); ctx.lineTo(ox - R * 0.7, oy + R * 0.7); ctx.stroke(); }
      ecrire(ctx, ma ? (on ? 'moteur en marche' : 'moteur arrêté') : (on ? 'lampe allumée' : 'lampe éteinte'), ox, oy + R + 17, '600 13px ' + SANS, on ? (ma ? T.chap : C.amber) : C.muted, 'center');
      // boutons appuyés (repères)
      const bts = ma ? [['m', 'marche'], ['a', 'arrêt']] : [['b', 'bouton']];
      const by = oy + R + 42;
      bts.forEach(([n, lib], i) => { const ap = appui[n] && appui[n].tenu, bx = ox + (i - (bts.length - 1) / 2) * 64;
        rr(ctx, bx - 28, by - 12, 56, 20, 6); ctx.fillStyle = ap ? T.chap : C.paper; ctx.globalAlpha = ap ? 0.35 : 1; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = ap ? T.chap : C.muted; ctx.lineWidth = 1.2; ctx.stroke();
        ecrire(ctx, lib, bx, by + 3, '12px ' + SANS, C.ink, 'center'); });

      // chronogramme par cycles
      const lab = compact ? 30 : 40, n = compact ? 24 : 40, h0 = S.hist.slice(-n), k1 = Math.max(n, S.k), k0 = k1 - n;
      const rows = ma ? [['m', 'm'], ['a', 'a'], ['M', 'Mn']] : fr ? [['b', 'b'], ['↑b', 'f'], ['L', 'Ln']] : [['b', 'b'], ['L', 'Ln']];
      const haut = Math.max(ty + rh * (table.length + 1) + 6, by + 8) + 16, hDisp = H - haut - 22;
      const h = Math.max(20, Math.min(60, hDisp / rows.length)), yC = haut + Math.max(0, (hDisp - h * rows.length) / 2);
      const lignes = rows.map(([lib, cl]) => {
        const data = []; h0.forEach(e => data.push([e.k, e[cl] ? 1 : 0]));
        return { lib, type: 'bit', h, data: data.length ? data : [[0, 0]], couleur: (cl === 'Mn' || cl === 'Ln') ? C.accent2 : C.ink, remplir: cl === 'Mn' || cl === 'Ln', italique: true };
      });
      const cad = { x: 12 + lab, y: yC, w: W - 24 - lab };
      const res = chronogramme(T, cad, lignes, k0, k1, S.k, graduations(k0, k1, compact ? 8 : 10, 'cycles', compact));
      // traits de cycle
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; for(let k = k0; k <= k1; k++){ const x = res.X(k); ctx.beginPath(); ctx.moveTo(x, yC + 2); ctx.lineTo(x, res.yFin); ctx.stroke(); }

      const der = S.hist[S.hist.length - 1];
      info([['Cycle du calculateur', 'k = ' + nb(S.k, 0) + ' ; durée ' + nb(P.tc, 0) + ' ms'],
        ['Entrées lues au dernier cycle', !der ? 'aucun cycle encore' : ma ? 'm = ' + der.m + ', a = ' + der.a : 'b = ' + der.b + (fr ? ', front ↑b = ' + der.f : '')],
        ['Sortie calculée', ma ? 'M = ' + S.M : 'L = ' + S.L],
        ['Ligne de la table', S.ligne ? S.ligne.slice(0, -1).join(' ') + ' → ' + S.ligne[S.ligne.length - 1] : 'aucun cycle encore'],
        [ma ? 'Priorité' : 'Basculements au dernier appui', ma ? (P.montage === 'arret' ? 'à l\'arrêt (sécurité)' : 'à la marche') : nb(S.enAppui ? S.bascules : S.dernierAppui, 0) + (fr ? ' (un seul attendu)' : ' (un par cycle de l\'appui)')]]);
      let msg = S.msg;
      if(!ma) msg = fr ? 'Sur le front : la lampe bascule une seule fois par appui, quelle que soit sa durée' : 'Sur le niveau : la lampe bascule à chaque cycle tant que le bouton est enfoncé ; l\'état final dépend de la durée de l\'appui';
      if(!P.anim) badge('Temps arrêté : chaque appui ou relâchement exécute un seul cycle ; coche « Le temps s\'écoule » pour voir les cycles défiler', 'aperiodique');
      else badge(msg || (ma ? 'Maintiens « Marche » ou « Arrêt » enfoncé : la sortie est recalculée à chaque cycle' : 'Maintiens le bouton enfoncé et observe la lampe'), (ma && P.montage === 'marche' && der && der.m && der.a) || (!ma && !fr && S.bascules > 1) ? 'critique' : '');
      dessiner.etat = { mode, k: S.k, M: S.M, L: S.L };
    }

    /* ---------- dessin, commandes ---------- */
    let dansTic = false;
    function dessiner(){
      // retour sur l'onglet : la boucle d'animation, arrêtée onglet caché, repart (jamais depuis la boucle elle-même)
      if(!dansTic && $('anim').checked) I.relancer();
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const compact = T.W < 560;
      if(mode === 'portail') dessinerPortail(T, compact);
      else if(mode === 'distributeur') dessinerDistributeur(T, compact);
      else if(mode === 'lavage') dessinerLavage(T, compact);
      else dessinerMemoire(T, compact);
    }
    window.drawSeq = dessiner;

    function avancer(dt){
      if(mode === 'portail' || mode === 'distributeur'){
        const S = etats[mode]; S.acc += dt * P.vit; let n = 0;
        while(S.acc >= DT && n < 3000){ (mode === 'portail' ? cyclePortail : cycleDistributeur)(S); S.acc -= DT; n++; }
      } else if(mode === 'memoire'){
        const S = etats.memoire, Tc = P.tc / 1000; S.acc += dt; let n = 0;
        while(S.acc >= Tc && n < 200){ cycleMemoire(S); S.acc -= Tc; n++; }
      } else {
        const L = etats.lavage, e = $('t'); L.t += dt; if(L.t > 55) L.t = 0;
        e.value = L.t; e.style.setProperty('--p', (100 * L.t / 55).toFixed(2) + '%');
      }
    }
    // un événement : traité au prochain cycle ; temps arrêté, ce cycle est exécuté aussitôt
    function evenement(nom){
      if(nom === 'raz'){ file.length = 0; if(mode === 'portail') etats.portail = nouveauPortail(); else if(mode === 'distributeur') etats.distributeur = nouveauDistributeur(); else etats.memoire = nouveauMemoire(); dessiner(); return; }
      if(mode === 'memoire') return;
      file.push(nom);
      if(!P.anim){ const S = etats[mode]; let n = 0; while(file.length && n < 20){ (mode === 'portail' ? cyclePortail : cycleDistributeur)(S); n++; } }
      dessiner();
    }
    const bouton = nom => document.querySelector('#seq-simu [data-seq-ev="' + nom + '"]');
    function presser(nom){ if(nom === 'raz') return; appui[nom] = { tenu: true, attente: true }; bouton(nom).classList.add('btn-chap'); if(!P.anim) cycleMemoire(etats.memoire); dessiner(); }
    function relacher(nom){ const a = appui[nom]; if(!a || !a.tenu) return; a.tenu = false; bouton(nom).classList.remove('btn-chap'); if(!P.anim) cycleMemoire(etats.memoire); dessiner(); }

    function majCommandes(){
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      const liste = mode === 'memoire' ? BOUTONS[(P.montage === 'arret' || P.montage === 'marche') ? 'memoire_ma' : 'memoire_tl'] : (BOUTONS[mode] || []);
      document.querySelectorAll('#seq-simu [data-seq-ev]').forEach(b => { b.style.display = liste.includes(b.dataset.seqEv) ? '' : 'none'; });
      const g = $('evs'); if(g) g.style.gridTemplateColumns = 'repeat(' + (liste.length <= 3 ? Math.max(2, liste.length) : 2) + ', minmax(0, 1fr))';
      const rz = bouton('raz'); if(rz) rz.style.gridColumn = liste.length > 3 && liste.length % 2 ? '1 / -1' : '';
      $('ev-lab').textContent = mode === 'memoire' ? 'Boutons (maintenir enfoncé)' : 'Événements';
    }
    document.querySelectorAll('#seq-simu [data-seq-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.seqMode; file.length = 0;
      Object.keys(appui).forEach(k => delete appui[k]); document.querySelectorAll('#seq-simu [data-seq-ev].btn-chap').forEach(x => x.classList.remove('btn-chap'));
      document.querySelectorAll('#seq-simu [data-seq-mode]').forEach(x => x.classList.toggle('active', x === b));
      lire(); majCommandes(); dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#seq-simu [data-seq-ev]').forEach(b => {
      const nom = b.dataset.seqEv;
      b.addEventListener('contextmenu', e => e.preventDefault());
      b.addEventListener('pointerdown', e => { if(mode !== 'memoire') return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch(_){} presser(nom); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, () => { if(mode === 'memoire') relacher(nom); }));
      b.addEventListener('keydown', e => { if(mode !== 'memoire' || e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return; e.preventDefault(); presser(nom); });
      b.addEventListener('keyup', e => { if(mode !== 'memoire' || (e.key !== ' ' && e.key !== 'Enter')) return; e.preventDefault(); relacher(nom); });
      b.addEventListener('click', e => { if(mode === 'memoire'){ if(nom === 'raz') evenement('raz'); return; } evenement(nom); });
    });
    document.querySelectorAll('#seq-simu .sim-controls input, #seq-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      if(inp.id === 'seq-t') etats.lavage.t = +inp.value;
      if(inp.id === 'seq-montage'){ etats.memoire = nouveauMemoire(); Object.keys(appui).forEach(k => delete appui[k]); document.querySelectorAll('#seq-simu [data-seq-ev].btn-chap').forEach(x => x.classList.remove('btn-chap')); }
      lire(); majCommandes(); dessiner(); if(P.anim) I.relancer();
    }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { dansTic = true; try { avancer(dt); dessiner(); } finally { dansTic = false; } } });
    lire(); majCommandes();
  })();
})();
