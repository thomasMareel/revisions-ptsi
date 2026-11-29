/* ===== SOCLE DES SCHÉMAS INTERACTIFS ET DES SIMULATEURS CHARGÉS À LA DEMANDE =====
   (docs/schemas-simulateurs.md ; chargé par window.__chargerInteractif(id), avant le fichier du chapitre)

   window.__interactif :
   - figure(nom, def) : déclare un schéma du cours ; monter(figure) le construit dans un
     <figure class="schema interactif" data-interactif="nom"> du chapitre (scène SVG + réglages) ;
   - vue3D(opts) : caméra en perspective (azimut, élévation), rotation au glisser et au clavier ;
     scene3D(v, prims, svg | ctx) dessine des primitives triées en profondeur, en SVG (schémas du cours,
     classes .sk-* / .fl-* / .lab-* du thème) ou sur une toile (simulateurs, couleurs __CV()) ;
   - toile(canvas) : taille affichée × devicePixelRatio, contexte, palette du thème ;
   - graphe(ctx, cadre, opts) : axes gradués d'un graphe, renvoie les conversions X(v), Y(v) ;
   - rgbLambda(nm), teinteBlanche(δ) : couleur d'une lumière monochromatique, teinte d'interférence en
     lumière blanche (fonctions colorimétriques CIE 1931, approximation de Wyman, Sloan et Shirley
     2013) : données physiques, pas un style ;
   - nb(x, déc) : nombre à la française (window.__nb).

   Définition d'un schéma : { titre, vue:[L, H], reglages:[…], anim:{ auto }, troisD:{ az, el, f, cx, cy,
   D }, dessiner(f) }. Réglage : { id, lib, min, max, pas, val, fmt(v) } (curseur), { id, lib, type:'choix',
   options:[[valeur, libellé]…], val } (segmenté) ou { id, lib, type:'case', val } (case à cocher).
   dessiner(f) reçoit f = { svg, P (valeurs), t (temps d'animation, s), W, H, el, v3, scene, id, nb }
   et peut renvoyer { valeurs: { idRéglage: texte } } (valeur affichée calculée par le schéma). */
(function(){
  'use strict';
  const I = window.__interactif = window.__interactif || {};
  if(I.socle) return;
  I.socle = 1;
  const SVGNS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;
  const nb = (x, d) => (typeof window.__nb === 'function') ? window.__nb(x, d) : (+x).toFixed(d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  I.nb = nb; I.clamp = clamp;
  // notation scientifique à la française : 5,6 × 10¹⁴
  const EXP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  I.sci = function(x, d){
    if(!isFinite(x) || x === 0) return nb(x || 0, d);
    let e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    if(Math.abs(+m.toFixed(d)) >= 10){ e++; m /= 10; }
    if(e >= -2 && e <= 3) return nb(x, Math.max(0, d - e));
    return nb(m, d) + ' × 10' + String(e).split('').map(c => EXP[c]).join('');
  };
  const moinsDAnimations = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } };

  /* ---------- SVG ---------- */
  function el(tag, attrs, parent){
    const e = document.createElementNS(SVGNS, tag);
    if(attrs) for(const k in attrs){ if(attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]); }
    if(parent) parent.appendChild(e);
    return e;
  }
  function texte(parent, x, y, txt, attrs){
    const t = el('text', Object.assign({ x: x.toFixed(1), y: y.toFixed(1) }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  I.el = el; I.texte = texte;
  const pts = l => l.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  I.pts = pts;

  /* ---------- couleur de la lumière ---------- */
  function lobe(x, m, s1, s2){ const t = (x - m) / (x < m ? s1 : s2); return Math.exp(-0.5 * t * t); }
  function xyz(l){
    return [1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
            0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1),
            1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8)];
  }
  const versRGB = c => [3.2406 * c[0] - 1.5372 * c[1] - 0.4986 * c[2], -0.9689 * c[0] + 1.8758 * c[1] + 0.0415 * c[2], 0.0557 * c[0] - 0.2040 * c[1] + 1.0570 * c[2]];
  const gamma = u => u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055;
  // couleur (r, g, b linéaires dans [0, 1]) d'une raie de longueur d'onde l (nm), à pleine luminosité.
  // Une raie pure sort de la gamme de l'écran : on prend la teinte usuelle des spectres (approximation
  // de Bruton : sodium jaune, mercure vert, hélium-néon rouge), bords du visible assombris (sensibilité
  // de l'œil). Le mélange de la lumière blanche, lui, passe par les fonctions CIE (teinteBlanche).
  const cacheRaie = {};
  const lineaire = u => u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);
  function rgbLambda(l){
    const k = Math.round(clamp(l, 380, 780));
    if(cacheRaie[k]) return cacheRaie[k];
    let r = 0, g = 0, b = 0;
    if(k < 440){ r = (440 - k) / 60; b = 1; }
    else if(k < 490){ g = (k - 440) / 50; b = 1; }
    else if(k < 510){ g = 1; b = (510 - k) / 20; }
    else if(k < 580){ r = (k - 510) / 70; g = 1; }
    else if(k < 645){ r = 1; g = (645 - k) / 65; }
    else r = 1;
    const vis = k < 420 ? 0.3 + 0.7 * (k - 380) / 40 : k > 700 ? 0.3 + 0.7 * (780 - k) / 80 : 1;
    return (cacheRaie[k] = [r, g, b].map(u => lineaire(Math.pow(u * vis, 0.8))));
  }
  // lumière blanche (spectre plat de 380 à 780 nm) : couleur de l'éclairement 1 + cos(2πδ/λ), δ en nm ;
  // normalisée pour que la frange centrale (δ = 0) soit blanche
  const SPECTRE = []; for(let l = 380; l <= 780; l += 5) SPECTRE.push([l, xyz(l)]);
  const BLANC = SPECTRE.reduce((s, x) => [s[0] + 2 * x[1][0], s[1] + 2 * x[1][1], s[2] + 2 * x[1][2]], [0, 0, 0]);
  function teinteBlanche(delta){
    const s = [0, 0, 0];
    for(const [l, c] of SPECTRE){ const f = 1 + Math.cos(2 * Math.PI * delta / l); s[0] += f * c[0]; s[1] += f * c[1]; s[2] += f * c[2]; }
    return versRGB([s[0] / BLANC[1], s[1] / BLANC[1], s[2] / BLANC[1]]).map(u => clamp(u, 0, 1));
  }
  // vers une couleur CSS (gamma sRGB), avec une luminosité 0 … 1
  function css(c, lum){
    const L = lum === undefined ? 1 : lum;
    return 'rgb(' + c.map(u => Math.round(255 * gamma(clamp(u * L, 0, 1)))).join(',') + ')';
  }
  I.rgbLambda = rgbLambda; I.teinteBlanche = teinteBlanche; I.css = css; I.gamma = gamma;

  /* ---------- caméra 3D ---------- */
  /* Repère du monde : x vers la droite, y vers le haut, z vers l'observateur (vue de face : az = el = 0).
     az tourne autour de y, el incline (> 0 : vu d'au-dessus). proj(p) → [X, Y, profondeur, échelle] :
     profondeur croissante vers l'observateur. */
  function vue3D(o){
    const v = { az: o.az || 0, el: o.el || 0, f: o.f || 100, cx: o.cx || 0, cy: o.cy || 0, D: o.D || 7 };
    v.az0 = v.az; v.el0 = v.el;
    v.proj = function(p){
      const ca = Math.cos(v.az * RAD), sa = Math.sin(v.az * RAD), ce = Math.cos(v.el * RAD), se = Math.sin(v.el * RAD);
      const x1 = ca * p[0] + sa * p[2], z1 = -sa * p[0] + ca * p[2];
      const y2 = ce * p[1] - se * z1, z2 = se * p[1] + ce * z1, k = v.D / (v.D - z2);
      return [v.cx + x1 * v.f * k, v.cy - y2 * v.f * k, z2, k];
    };
    v.initiale = function(){ v.az = v.az0; v.el = v.el0; };
    /* Rotation : glisser (souris, stylet ; au doigt, glissement horizontal si toucher = 'pan-y'),
       flèches du clavier (5° ; Origine : vue initiale). rappel() redessine. */
    v.attacher = function(cible, rappel, opts){
      opts = opts || {};
      let px = null, py = null, id = null;
      cible.addEventListener('pointerdown', ev => {
        if(ev.button !== undefined && ev.button !== 0) return;
        px = ev.clientX; py = ev.clientY; id = ev.pointerId;
        try { cible.setPointerCapture(id); } catch(e){}
        cible.classList.add('fig-tourne');
      });
      cible.addEventListener('pointermove', ev => {
        if(px === null || ev.pointerId !== id) return;
        const dx = ev.clientX - px, dy = ev.clientY - py;
        px = ev.clientX; py = ev.clientY;
        v.az = ((v.az + dx * 0.45 + 540) % 360) - 180;
        if(!(opts.horizontalSeul && ev.pointerType === 'touch')) v.el = clamp(v.el + dy * 0.45, -85, 85);
        rappel();
      });
      const fin = () => { px = null; id = null; cible.classList.remove('fig-tourne'); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cible.addEventListener(t, fin));
      cible.addEventListener('keydown', ev => {
        let ok = true;
        if(ev.key === 'ArrowLeft') v.az = ((v.az - 5 + 540) % 360) - 180;
        else if(ev.key === 'ArrowRight') v.az = ((v.az + 5 + 540) % 360) - 180;
        else if(ev.key === 'ArrowUp') v.el = clamp(v.el + 5, -85, 85);
        else if(ev.key === 'ArrowDown') v.el = clamp(v.el - 5, -85, 85);
        else if(ev.key === 'Home') v.initiale();
        else ok = false;
        if(ok){ ev.preventDefault(); rappel(); }
      });
    };
    return v;
  }
  I.vue3D = vue3D;

  /* ---------- primitives 3D triées en profondeur ----------
     { k:'seg', a, b, c, l, fleche, tiret } · { k:'ligne', pts, c, l, tiret } · { k:'poly', pts, c, a (opacité) }
     · { k:'txt', p, t, c, gras, it, ancre, dx, dy, taille } · { k:'pt', p, r, c }
     c : 'ink' | 'axis' | 'accent' | 'accent2' | 'green' | 'amber' | 'chap' | 'muted'.
     Une ligne est découpée en morceaux pour se trier avec le reste ; profondeur → opacité (de 0,55 au
     fond à 1 devant), sauf opac:true. */
  function morceaux(prims, v){
    const out = [];
    for(const q of prims){
      if(q.k === 'ligne'){
        const P = q.pts.map(v.proj);
        const n = q.pas || 6;
        for(let i = 0; i < P.length - 1; i += n){
          const s = P.slice(i, Math.min(i + n + 1, P.length));
          let z = 0; s.forEach(x => { z += x[2]; });
          out.push({ q, k: 'ligne', P: s, z: z / s.length });
        }
      } else if(q.k === 'seg'){
        const a = v.proj(q.a), b = v.proj(q.b);
        out.push({ q, k: 'seg', P: [a, b], z: (a[2] + b[2]) / 2 + (q.dz || 0) });
      } else if(q.k === 'poly'){
        const P = q.pts.map(v.proj); let z = 0; P.forEach(x => { z += x[2]; });
        out.push({ q, k: 'poly', P, z: z / P.length + (q.dz || 0) });
      } else if(q.k === 'txt' || q.k === 'pt'){
        const a = v.proj(q.p);
        out.push({ q, k: q.k, P: [a], z: a[2] + (q.dz !== undefined ? q.dz : (q.k === 'txt' ? 50 : 0)) });
      }
    }
    out.sort((a, b) => a.z - b.z);
    return out;
  }
  const opacite = (m, zmin, zmax) => m.q.opac ? 1 : (zmax - zmin < 1e-9 ? 1 : 0.55 + 0.45 * clamp((m.z - zmin) / (zmax - zmin), 0, 1));
  function tete(a, b, taille){
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = Math.min(taille, L * 0.6);
    return [[b[0], b[1]], [b[0] - ux * s - uy * s * 0.42, b[1] - uy * s + ux * s * 0.42], [b[0] - ux * s + uy * s * 0.42, b[1] - uy * s - ux * s * 0.42]];
  }
  function bornes(ms){ let a = Infinity, b = -Infinity; ms.forEach(m => { if(m.k !== 'txt'){ a = Math.min(a, m.z); b = Math.max(b, m.z); } }); return [a, b]; }
  function scene3D(v, prims, cible){
    const ms = morceaux(prims, v), [zmin, zmax] = bornes(ms);
    if(cible && cible.namespaceURI === SVGNS) return sceneSVG(ms, zmin, zmax, cible);
    return sceneToile(ms, zmin, zmax, cible);
  }
  const TRAIT = { ink: 'sk-ink', axis: 'sk-axis', accent: 'sk-accent', accent2: 'sk-accent2', green: 'sk-green', amber: 'sk-amber', chap: 'sk-chap', muted: 'sk-axis' };
  const PLEIN = { ink: 'fl-ink', axis: 'fl-axis', accent: 'fl-accent', accent2: 'fl-accent2', green: 'fl-green', amber: 'fl-amber', chap: 'fl-chap', muted: 'fl-axis' };
  const LAB = { ink: '', axis: 'lab-muted', accent: 'lab-accent', accent2: 'lab-accent2', green: 'lab-green', amber: 'lab-amber', chap: 'lab-chap', muted: 'lab-muted' };
  function sceneSVG(ms, zmin, zmax, svg){
    for(const m of ms){
      const q = m.q, c = q.c || 'ink', op = opacite(m, zmin, zmax).toFixed(2);
      if(m.k === 'ligne' || m.k === 'seg'){
        const a = { class: TRAIT[c], points: pts(m.P), opacity: op };
        if(q.l) a['stroke-width'] = q.l;
        if(q.tiret) a['stroke-dasharray'] = q.tiret === true ? '4 4' : q.tiret;
        el('polyline', a, svg);
        if(m.k === 'seg' && q.fleche) el('polygon', { class: PLEIN[c], points: pts(tete(m.P[0], m.P[1], q.tete || 9)), opacity: op }, svg);
      } else if(m.k === 'poly'){
        el('polygon', { class: PLEIN[q.c || 'ink'], points: pts(m.P), 'fill-opacity': q.a !== undefined ? q.a : 0.12, opacity: op }, svg);
      } else if(m.k === 'pt'){
        el('circle', { class: PLEIN[c], cx: m.P[0][0].toFixed(1), cy: m.P[0][1].toFixed(1), r: q.r || 3, opacity: op }, svg);
      } else if(m.k === 'txt'){
        const cl = [LAB[c], q.gras ? 'lab-b' : '', q.it ? 'lab-it' : ''].filter(Boolean).join(' ');
        const t = texte(svg, m.P[0][0] + (q.dx || 0), m.P[0][1] + (q.dy || 0), q.t, { class: cl || null, 'text-anchor': q.ancre || null });
        if(q.taille) t.setAttribute('font-size', q.taille);
      }
    }
  }
  function sceneToile(ms, zmin, zmax, T){
    const ctx = T.ctx, C = T.C;
    const coul = c => c === 'chap' ? T.chap : c === 'axis' || c === 'muted' ? C.muted : (C[c] || C.ink);
    for(const m of ms){
      const q = m.q, c = coul(q.c || 'ink');
      ctx.globalAlpha = opacite(m, zmin, zmax);
      if(m.k === 'ligne' || m.k === 'seg'){
        ctx.strokeStyle = c; ctx.lineWidth = q.l || (q.c === 'axis' ? 1 : 2); ctx.setLineDash(q.tiret ? [4, 4] : []);
        ctx.beginPath(); m.P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        ctx.setLineDash([]);
        if(m.k === 'seg' && q.fleche){ const h = tete(m.P[0], m.P[1], q.tete || 10); ctx.fillStyle = c; ctx.beginPath(); h.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); }
      } else if(m.k === 'poly'){
        ctx.globalAlpha *= (q.a !== undefined ? q.a : 0.12); ctx.fillStyle = c;
        ctx.beginPath(); m.P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
      } else if(m.k === 'pt'){
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(m.P[0][0], m.P[0][1], q.r || 3, 0, 2 * Math.PI); ctx.fill();
      } else if(m.k === 'txt'){
        ctx.fillStyle = c; ctx.textAlign = q.ancre === 'middle' ? 'center' : q.ancre === 'end' ? 'right' : 'left'; ctx.textBaseline = 'alphabetic';
        ctx.font = (q.it ? 'italic ' : '') + (q.gras ? '600 ' : '') + (q.taille || 13) + 'px "Source Sans 3", system-ui, sans-serif';
        ctx.fillText(q.t, m.P[0][0] + (q.dx || 0), m.P[0][1] + (q.dy || 0));
      }
    }
    ctx.globalAlpha = 1;
  }
  I.scene3D = scene3D;
  // trièdre de référence (x, y, z) dessiné en coin, sans perspective
  I.triedre = function(v, cx, cy, L, noms){
    const ca = Math.cos(v.az * RAD), sa = Math.sin(v.az * RAD), ce = Math.cos(v.el * RAD), se = Math.sin(v.el * RAD);
    const P = p => { const x1 = ca * p[0] + sa * p[2], z1 = -sa * p[0] + ca * p[2]; return [cx + x1 * L, cy - (ce * p[1] - se * z1) * L, se * p[1] + ce * z1]; };
    return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d, i) => ({ fin: P(d), nom: noms[i] }));
  };

  /* ---------- toile d'un simulateur ---------- */
  I.toile = function(canvas){
    if(!canvas) return null;
    const r = canvas.getBoundingClientRect();
    if(!r.width || !r.height) return null;
    const dpr = window.devicePixelRatio || 1;
    const L = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if(canvas.width !== L || canvas.height !== H){ canvas.width = L; canvas.height = H; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    const C = typeof __CV === 'function' ? __CV() : { ink: '#1c1d21', paper: '#fffdf9', accent: '#ab3a33', accent2: '#3d5db2', green: '#2e6d18', amber: '#8d5e07', muted: '#63656c', grid: 'rgba(0,0,0,.08)' };
    const chap = typeof __CVchap === 'function' ? __CVchap(canvas) : C.accent;
    return { ctx, W: r.width, H: r.height, C, chap, dpr };
  };
  // panneau visible ? (un simulateur ne dessine que dans son onglet affiché)
  I.affiche = function(canvas){ const p = canvas && canvas.closest('section.panel'); return !!(p && p.classList.contains('active') && canvas.getClientRects().length); };

  /* ---------- graphe : cadre, quadrillage, graduations ----------
     cadre = { x, y, l, h } ; opts = { xmin, xmax, ymin, ymax, nx, ny, titreX, titreY, fmtX, fmtY }.
     Renvoie { X(v), Y(v), cadre }. Graduations en JetBrains Mono 12 px, titres d'axe par __grandeur. */
  I.graphe = function(T, cadre, o){
    const ctx = T.ctx, C = T.C, { x, y, l, h } = cadre;
    const X = v => x + (v - o.xmin) / (o.xmax - o.xmin) * l, Y = v => y + h - (v - o.ymin) / (o.ymax - o.ymin) * h;
    ctx.save();
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
    const nx = o.nx || 4, ny = o.ny || 4;
    ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted;
    for(let i = 0; i <= nx; i++){
      const v = o.xmin + (o.xmax - o.xmin) * i / nx, px = X(v);
      ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
      if(o.fmtX !== null){ ctx.textAlign = i === 0 ? 'left' : i === nx ? 'right' : 'center'; ctx.textBaseline = 'top'; ctx.fillText(o.fmtX ? o.fmtX(v) : nb(v, 1), px, y + h + 4); }
    }
    for(let j = 0; j <= ny; j++){
      const v = o.ymin + (o.ymax - o.ymin) * j / ny, py = Y(v);
      ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + l, py); ctx.stroke();
      if(o.fmtY !== null){ ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(o.fmtY ? o.fmtY(v) : nb(v, 1), x - 5, py); }
    }
    ctx.strokeStyle = C.muted; ctx.strokeRect(x + 0.5, y + 0.5, l, h);
    ctx.fillStyle = C.ink;
    // titre d'axe : grandeur seule (« E/E_0 ») en italique avec indice (__grandeur), phrase en texte droit
    const titre = (txt, px, al) => {
      ctx.textAlign = al; ctx.textBaseline = 'bottom';
      if(/\s/.test(txt) || typeof __grandeur !== 'function'){ ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillText(txt, px, y - 6); }
      else __grandeur(ctx, txt, px, y - 6, 14);
    };
    if(o.titreY) titre(o.titreY, x, 'left');
    if(o.titreX) titre(o.titreX, x + l, 'right');
    ctx.restore();
    return { X, Y, cadre };
  };
  I.fleche = function(ctx, x1, y1, x2, y2, c, lw, taille){
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = lw || 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const h = tete([x1, y1], [x2, y2], taille || 10);
    ctx.beginPath(); h.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
  };

  /* ---------- champs du plan : isolignes, lignes de champ, carte, équation de Laplace ----------
     (électrostatique, et plus tard écoulements, diffusion, diagrammes thermodynamiques) */
  // Isolignes d'une grille g[j][i] (j : ligne, i : colonne) aux valeurs niveaux, par carrés marchants ;
  // X(i), Y(j) : coordonnées écran (fractionnaires). Traits dans le style courant du contexte.
  I.isolignes = function(ctx, g, niveaux, X, Y){
    const nj = g.length, ni = g[0].length;
    ctx.beginPath();
    for(const L of niveaux){
      for(let j = 0; j < nj - 1; j++) for(let i = 0; i < ni - 1; i++){
        const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], d = g[j + 1][i];
        if(!isFinite(a) || !isFinite(b) || !isFinite(c) || !isFinite(d)) continue;
        const k = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if(k === 0 || k === 15) continue;
        const t = (u, v) => (L - u) / (v - u);
        const pH = [X(i + t(a, b)), Y(j)], pD = [X(i + 1), Y(j + t(b, c))], pB = [X(i + t(d, c)), Y(j + 1)], pG = [X(i), Y(j + t(a, d))];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch(k){
          case 1: case 14: seg(pG, pB); break;
          case 2: case 13: seg(pB, pD); break;
          case 3: case 12: seg(pG, pD); break;
          case 4: case 11: seg(pH, pD); break;
          case 6: case 9: seg(pH, pB); break;
          case 7: case 8: seg(pG, pH); break;
          case 5: case 10: {                              // col : on tranche avec la valeur au centre
            const m = (a + b + c + d) / 4;
            if((m > L) === (k === 5)){ seg(pG, pH); seg(pB, pD); } else { seg(pG, pB); seg(pH, pD); }
            break;
          }
        }
      }
    }
    ctx.stroke();
  };
  // « Contexte » qui accumule un chemin SVG (attribut d) : pour tracer des isolignes dans un schéma SVG
  I.cheminSVG = function(){
    const c = { d: '', beginPath(){}, stroke(){}, moveTo(x, y){ c.d += 'M' + x.toFixed(1) + ',' + y.toFixed(1); }, lineTo(x, y){ c.d += 'L' + x.toFixed(1) + ',' + y.toFixed(1); } };
    return c;
  };
  // Ligne de champ : intégration (Runge-Kutta 4) de la DIRECTION de F(x, y) → [Fx, Fy] depuis (x0, y0),
  // sens +1 ou −1, pas h ; arret(x, y) → vrai pour s'arrêter. Renvoie la liste des points.
  I.ligneChamp = function(F, x0, y0, sens, h, nmax, arret){
    const pts = [[x0, y0]];
    let x = x0, y = y0;
    const dir = (x, y) => { const f = F(x, y), n = Math.hypot(f[0], f[1]); return n > 0 && isFinite(n) ? [sens * f[0] / n, sens * f[1] / n] : null; };
    for(let s = 0; s < nmax; s++){
      const k1 = dir(x, y); if(!k1) break;
      const k2 = dir(x + h / 2 * k1[0], y + h / 2 * k1[1]); if(!k2) break;
      const k3 = dir(x + h / 2 * k2[0], y + h / 2 * k2[1]); if(!k3) break;
      const k4 = dir(x + h * k3[0], y + h * k3[1]); if(!k4) break;
      x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      pts.push([x, y]);
      if(arret(x, y)) break;
    }
    return pts;
  };
  // Carte d'une grandeur signée (potentiel…) en teintes du thème : positif → accent, négatif → accent2,
  // opacité ∝ |v|/vmax (bornée). g[j][i] sur la cellule (X(i)…X(i+1), Y(j)…Y(j+1)).
  I.carte = function(ctx, g, vmax, X, Y, alphaMax){
    const am = alphaMax || 0.32, nj = g.length, ni = g[0].length;
    for(let j = 0; j < nj - 1; j++) for(let i = 0; i < ni - 1; i++){
      const v = (g[j][i] + g[j][i + 1] + g[j + 1][i] + g[j + 1][i + 1]) / 4;
      if(!isFinite(v) || !v) continue;
      const a = Math.min(1, Math.sqrt(Math.abs(v) / vmax)) * am;
      if(a < 0.01) continue;
      ctx.fillStyle = typeof __CVA === 'function' ? __CVA(v > 0 ? 'accent' : 'accent2', a.toFixed(3)) : 'transparent';
      const x0 = X(i), y0 = Y(j);
      ctx.fillRect(x0, y0, X(i + 1) - x0 + 0.6, Y(j + 1) - y0 + 0.6);
    }
  };
  // Équation de Laplace sur une grille ni × nj (surrelaxation) : fixe(i, j) → valeur imposée ou null ;
  // bords non fixés : dérivée normale nulle. Renvoie g[j][i].
  I.laplace = function(ni, nj, fixe, iterations, depart){
    const g = [], F = [];
    for(let j = 0; j < nj; j++){ g.push(new Float64Array(ni)); F.push(new Array(ni)); for(let i = 0; i < ni; i++){ const v = fixe(i, j); F[j][i] = v; g[j][i] = v === null || v === undefined ? (depart ? depart(i, j) : 0) : v; } }
    const w = 1.88;
    for(let it = 0; it < (iterations || 400); it++){
      for(let j = 0; j < nj; j++) for(let i = 0; i < ni; i++){
        if(F[j][i] !== null && F[j][i] !== undefined) continue;
        const gi = i > 0 ? g[j][i - 1] : g[j][i + 1], di = i < ni - 1 ? g[j][i + 1] : g[j][i - 1];
        const hj = j > 0 ? g[j - 1][i] : g[j + 1][i], bj = j < nj - 1 ? g[j + 1][i] : g[j - 1][i];
        g[j][i] += w * ((gi + di + hj + bj) / 4 - g[j][i]);
      }
    }
    return g;
  };
  // Pas « rond » pour des graduations ou des niveaux : 1, 2, 5 × 10ⁿ proche de x
  I.pasRond = function(x){ const e = Math.pow(10, Math.floor(Math.log10(x))), m = x / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
  I.K = 8.9875517923e9; I.EPS0 = 8.8541878128e-12; I.MU0 = 1.25663706212e-6; I.C0 = 299792458;

  /* ---------- animation : une seule boucle, pour les schémas et simulateurs visibles qui jouent ---------- */
  const animes = new Set();
  let boucle = 0, avant = 0;
  function tic(ts){
    boucle = 0;
    const dt = avant ? Math.min(0.1, (ts - avant) / 1000) : 0;
    avant = ts;
    let encore = false;
    animes.forEach(a => {
      if(!a.joue() ) return;
      encore = true;
      try { a.avance(dt); } catch(e){ animes.delete(a); }
    });
    if(encore && !document.hidden) boucle = requestAnimationFrame(tic); else avant = 0;
  }
  I.animer = function(a){ animes.add(a); I.relancer(); return () => animes.delete(a); };
  I.relancer = function(){ if(!boucle && !document.hidden){ avant = 0; boucle = requestAnimationFrame(tic); } };
  document.addEventListener('visibilitychange', () => { if(!document.hidden) I.relancer(); });
  I.moinsDAnimations = moinsDAnimations;

  /* ---------- schémas du cours ---------- */
  const DEFS = I.defs = I.defs || {};
  const attente = new Map();      // nom → figures à monter dès que leur définition arrive
  I.figure = function(nom, def){
    DEFS[nom] = def;
    const l = attente.get(nom);
    if(l){ attente.delete(nom); l.forEach(f => I.monter(f)); }
  };
  let nFig = 0;
  const icone = n => (typeof window.__icon === 'function') ? window.__icon(n) : '';
  function reglage(r, P, id, maj){
    const d = document.createElement('div');
    d.className = 'control fig-r';
    const lid = id + '-' + r.id;
    if(r.type === 'choix'){
      d.classList.add('fig-choix');
      const lab = document.createElement('span'); lab.className = 'fig-lib'; lab.id = lid + '-lab'; lab.textContent = r.lib;
      const g = document.createElement('div'); g.className = 'seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', lab.id);
      r.options.forEach(([val, txt]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.dataset.val = val;
        b.setAttribute('aria-pressed', String(val) === String(P[r.id]) ? 'true' : 'false');
        b.addEventListener('click', () => {
          P[r.id] = val;
          g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
          maj();
        });
        g.appendChild(b);
      });
      d.appendChild(lab); d.appendChild(g);
      return { el: d };
    }
    if(r.type === 'case'){
      const inp = document.createElement('input'); inp.type = 'checkbox'; inp.id = lid; inp.checked = !!P[r.id];
      const lab = document.createElement('label'); lab.htmlFor = lid; lab.textContent = r.lib;
      inp.addEventListener('change', () => { P[r.id] = inp.checked; maj(); });
      d.appendChild(inp); d.appendChild(lab);
      return { el: d };
    }
    const lab = document.createElement('label'); lab.htmlFor = lid; lab.textContent = r.lib;
    const inp = document.createElement('input');
    inp.type = 'range'; inp.id = lid; inp.min = r.min; inp.max = r.max; inp.step = r.pas || 'any'; inp.value = r.val;
    const val = document.createElement('span'); val.className = 'value'; val.id = lid + '-val';
    const ecrire = txt => { val.textContent = txt; inp.setAttribute('aria-valuetext', txt); };
    const afficher = () => ecrire(r.fmt ? r.fmt(+inp.value) : nb(+inp.value, r.dec || 0));
    const p = () => { const v = +inp.value; inp.style.setProperty('--p', (100 * (v - r.min) / (r.max - r.min)).toFixed(2) + '%'); };
    inp.addEventListener('input', () => { P[r.id] = +inp.value; afficher(); p(); maj(); });
    afficher(); p();
    d.appendChild(lab); d.appendChild(inp); d.appendChild(val);
    return { el: d, inp, ecrire, poser: v => { inp.value = v; P[r.id] = +inp.value; afficher(); p(); } };
  }
  I.monter = function(fig){
    if(!fig || fig.__monte) return !!(fig && fig.__monte);
    const nom = fig.getAttribute('data-interactif'), def = DEFS[nom];
    if(!def){ if(!attente.has(nom)) attente.set(nom, []); attente.get(nom).push(fig); return false; }
    fig.__monte = true;
    const id = 'fig-' + nom + '-' + (++nFig);
    const repli = fig.querySelector(':scope > svg');
    const scene = document.createElement('div');
    scene.className = 'fig-scene' + (def.troisD ? ' fig-3d' : '');
    const svg = el('svg', { role: 'img', 'aria-label': def.titre || '' });
    scene.appendChild(svg);
    const P = {};
    (def.reglages || []).forEach(r => { P[r.id] = r.val; });
    const f = { svg, P, t: 0, W: def.vue[0], H: def.vue[1], etroit: false, el: (tag, a, parent) => el(tag, a, parent || svg), texte, id, nb, scene: null, v3: null, fig };
    let v3 = null;
    /* Gabarit : vue (large) ou vueEtroite (colonne de moins de 480 px : téléphone), pour que les
       libellés restent à 13 px à l'écran au lieu d'être réduits avec le dessin */
    function gabarit(){
      const larg = fig.clientWidth || (fig.closest('section.panel') || document.body).clientWidth || 600;
      f.etroit = !!def.vueEtroite && larg < 480;
      const v = f.etroit ? def.vueEtroite : def.vue;
      f.W = v[0]; f.H = v[1];
      svg.setAttribute('viewBox', '0 0 ' + f.W + ' ' + f.H);
      if(v3){
        const k = Math.min(f.W / def.vue[0], f.H / def.vue[1]);
        v3.cx = f.W / 2; v3.cy = f.H / 2 + (def.troisD.dy || 0) * k; v3.f = (def.troisD.f || 100) * (f.etroit && def.troisD.fEtroit ? def.troisD.fEtroit / def.troisD.f : k);
      }
    }
    if(def.troisD){
      v3 = vue3D(Object.assign({ cx: def.vue[0] / 2, cy: def.vue[1] / 2 }, def.troisD));
      f.v3 = v3;
      f.scene = prims => scene3D(v3, prims, svg);
      scene.tabIndex = 0;
      scene.setAttribute('aria-label', (def.titre || 'Schéma') + ' en trois dimensions : glisser, ou flèches du clavier, pour tourner la vue');
    }
    const ctrl = {};
    let joue = false, anim = null;
    const valeurs = vals => { if(vals) for(const k in vals){ if(ctrl[k] && ctrl[k].ecrire) ctrl[k].ecrire(vals[k]); } };
    function dessiner(){
      while(svg.firstChild) svg.removeChild(svg.firstChild);
      let r = null;
      try { r = def.dessiner(f); } catch(e){ if(window.console) console.error('schéma ' + nom + ' : ' + e.message); }
      if(r && r.valeurs) valeurs(r.valeurs);
    }
    f.redessiner = dessiner;
    const boite = document.createElement('div');
    boite.className = 'fig-reglages';
    (def.reglages || []).forEach(r => { const c = reglage(r, P, id, () => { if(!joue) dessiner(); }); ctrl[r.id] = c; boite.appendChild(c.el); });
    f.reglage = ctrl;
    const actions = document.createElement('div');
    actions.className = 'fig-actions';
    let btnLecture = null;
    if(def.anim){
      btnLecture = document.createElement('button');
      btnLecture.type = 'button'; btnLecture.className = 'btn btn-ghost fig-lecture';
      const majBouton = () => {
        btnLecture.setAttribute('aria-pressed', joue ? 'true' : 'false');
        btnLecture.innerHTML = icone(joue ? 'pause' : 'play') + '<span>' + (joue ? 'Pause' : 'Lecture') + '</span>';
      };
      btnLecture.addEventListener('click', () => { joue = !joue; majBouton(); if(joue) I.relancer(); });
      f.majBouton = majBouton;
      majBouton();
      actions.appendChild(btnLecture);
    }
    if(v3){
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-ghost fig-vue';
      b.innerHTML = icone('refresh') + '<span>Vue initiale</span>';
      b.addEventListener('click', () => { v3.initiale(); dessiner(); });
      actions.appendChild(b);
      v3.attacher(scene, dessiner, { horizontalSeul: true });
    }
    if(actions.firstChild) boite.appendChild(actions);
    // version fixe de repli : cachée une fois le schéma interactif en place (gardée pour un repli)
    fig.insertBefore(scene, repli || fig.firstChild);
    fig.insertBefore(boite, scene.nextSibling);
    if(repli){ repli.classList.add('fig-repli'); repli.setAttribute('hidden', ''); }
    fig.classList.add('monte');
    // animation : seulement à l'écran, jamais d'office si l'appareil demande moins d'animations
    let aLEcran = false;
    if(def.anim){
      joue = !!def.anim.auto && !moinsDAnimations();
      if(f.majBouton) f.majBouton();
      anim = { joue: () => joue && aLEcran && fig.isConnected, avance: dt => { f.t += dt * (def.anim.vitesse || 1); dessiner(); } };
      I.animer(anim);
      if('IntersectionObserver' in window){
        new IntersectionObserver(es => { es.forEach(e => { aLEcran = e.isIntersecting; }); if(aLEcran) I.relancer(); }).observe(scene);
      } else aLEcran = true;
    }
    fig.__interactif = f;
    /* Mesures du module CONTENU (libellé sous 12 px : largeur minimale .lisible, défilement .defile),
       oubliées puis refaites sur la scène : la figure a pu être mesurée sur sa version de repli, ou
       sur l'autre gabarit (affichée dans une colonne d'une autre largeur que celle de son montage) */
    function remesurer(){
      fig.__cleSchema = null;
      fig.classList.remove('lisible', 'defile');
      fig.style.removeProperty('--svg-min');
      try { if(window.__apresRendu) window.__apresRendu([fig], { immediat: true }); } catch(e){}
    }
    gabarit();
    dessiner();
    // passage de l'étroit au large (rotation du téléphone, fenêtre redimensionnée, chapitre affiché dans
    // une autre largeur) : nouveau gabarit, nouvelles mesures
    if(def.vueEtroite && typeof ResizeObserver === 'function'){
      let avant = f.etroit;
      new ResizeObserver(() => {
        if(!fig.clientWidth) return;                     // masquée : au prochain affichage
        const e = fig.clientWidth < 480;
        if(e !== avant){ avant = e; gabarit(); dessiner(); remesurer(); }
      }).observe(fig);
    }
    remesurer();
    return true;
  };
})();
