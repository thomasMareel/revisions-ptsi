/* ===== Réseaux de communication, 1ʳᵉ année (reseaux, préfixe rsx) =====
   Schéma interactif du cours (§3 : un signal binaire à travers un canal passe-bas de bande passante B,
   avec du bruit, lu au milieu de chaque bit) et simulateur « Trames, liaison série, débit et
   multiplexage » : décodage champ par champ de six trames (capteur radio, requête et réponse Modbus,
   I²C, CAN, Ethernet) en binaire, hexadécimal ou décimal, avec un bit altéré et le contrôle d'erreur
   recalculé (somme modulo 256, CRC-16, CRC-15, CRC-32 exacts) ; chronogramme d'une liaison série
   asynchrone (format, écart d'horloge du récepteur, bit perturbé) ; durée des trames et taux
   d'occupation d'un support (UART, Modbus RTU, CAN, Ethernet) ; multiplexage temporel synchrone
   (trame MIC) et fréquentiel. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, NBSP = ' ';
  const hex2 = v => v.toString(16).toUpperCase().padStart(2, '0');
  const bitsDe = (v, n) => { const b = []; for(let k = n - 1; k >= 0; k--) b.push(Math.floor(v / Math.pow(2, k)) % 2); return b; };
  const valeur = b => b.reduce((a, x) => a * 2 + x, 0);
  const octetsDe = b => { const o = []; for(let i = 0; i + 8 <= b.length; i += 8) o.push(valeur(b.slice(i, i + 8))); return o; };
  const signe16 = v => v >= 32768 ? v - 65536 : v;
  // pseudo-aléa reproductible : le même bruit à chaque dessin, seule son amplitude change
  function alea(graine){ let s = graine >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ================= Schéma du cours ================= */

  /* §3 — signal NRZ à travers un passe-bas du premier ordre (fréquence de coupure B, τ = 1/(2πB)),
     bruit gaussien d'écart type réglable ; lecture au milieu de chaque bit, seuil à mi-hauteur */
  I.figure('rsx-bande', {
    titre: 'Signal binaire émis, puis reçu à travers un canal de bande passante B avec du bruit, et bits lus au milieu de chaque durée de bit',
    vue: [560, 300], vueEtroite: [350, 300],
    reglages: [
      { id: 'B', lib: 'Bande passante du canal', min: 0.05, max: 2, pas: 0.05, val: 0.3, fmt: v => 'B = ' + nb(v, 2) + ' R' },
      { id: 's', lib: 'Bruit (écart type)', min: 0, max: 40, pas: 1, val: 0, fmt: v => nb(v, 0) + ' % de l\'amplitude' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, seq = [0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0], nbit = seq.length, PAS = 24;
      const x0 = N ? 42 : 70, x1 = f.W - 10, lb = (x1 - x0) / nbit, X = t => x0 + t * lb;
      const tau = 1 / (2 * Math.PI * P.B), sig = P.s / 100, hasard = alea(11);
      const gauss = () => { const u = Math.max(1e-9, hasard()), v = hasard(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
      const yv = N ? 62 : 58, eH = yv + 10, eB = eH + 26, rH = eB + 34, rB = rH + 66, rS = (rH + rB) / 2, yLu = rB + 30;
      // signal reçu, exact par morceaux : v → b + (v₀ − b) e^(−t/τ) pendant chaque bit
      const pts = [], lu = [];
      let v = 0;
      for(let k = 0; k < nbit; k++){
        const b = seq[k];
        for(let j = (k ? 1 : 0); j <= PAS; j++){
          const t = j / PAS, vt = b + (v - b) * Math.exp(-t / tau) + sig * gauss();
          pts.push([X(k + t), Math.max(rH - 16, Math.min(rB + 16, rB - (rB - rH) * vt))]);
          if(j === PAS / 2) lu.push({ k, val: vt, bit: vt > 0.5 ? 1 : 0 });
        }
        v = b + (v - b) * Math.exp(-1 / tau);
      }
      const faux = lu.filter(l => l.bit !== seq[l.k]).length;
      // en-tête
      if(N){
        texte(f.svg, 8, 18, 'B = ' + nb(P.B, 2) + ' R : τ = 1/(2πB) = ' + nb(tau, 2) + ' durée de bit', { class: 'lab-b' });
        texte(f.svg, 8, 36, faux ? faux + ' bit' + (faux > 1 ? 's' : '') + ' faux sur 14' : 'aucun bit faux sur 14', { class: faux ? 'lab-b lab-accent' : 'lab-muted' });
      } else {
        texte(f.svg, 10, 20, 'B = ' + nb(P.B, 2) + ' R : constante de temps τ = 1/(2πB) = ' + nb(tau, 2) + ' durée de bit', { class: 'lab-b' });
        texte(f.svg, f.W - 10, 20, faux ? faux + ' bit' + (faux > 1 ? 's' : '') + ' faux sur 14' : 'aucun bit faux', { class: faux ? 'lab-b lab-accent' : 'lab-muted', 'text-anchor': 'end' });
        texte(f.svg, 10, 38, 'R : rapidité de modulation (un bit par symbole) ; bruit : ' + (sig ? nb(P.s, 0) + ' % de l\'amplitude' : 'aucun'), { class: 'lab-muted' });
      }
      // émis
      texte(f.svg, 4, (eH + eB) / 2 + 4, 'émis', { class: 'lab-muted' });
      el('line', { x1: x0, y1: eB, x2: x1, y2: eB, class: 'sk-axis' });
      const e = [[X(0), eB]];
      seq.forEach((b, k) => { const y = b ? eH : eB; e.push([X(k), y], [X(k + 1), y]); texte(f.svg, X(k + 0.5), yv, String(b), { class: 'lab-muted', 'text-anchor': 'middle' }); });
      el('polyline', { points: I.pts(e), class: 'sk-ink', fill: 'none', 'stroke-width': 1.8 });
      // reçu, seuil, lectures
      texte(f.svg, 4, rS - 4, 'reçu', { class: 'lab-muted' });
      el('line', { x1: x0, y1: rB, x2: x1, y2: rB, class: 'sk-axis' });
      el('line', { x1: x0, y1: rS, x2: x1, y2: rS, class: 'sk-dash' });
      el('polyline', { points: I.pts(pts), class: 'sk-accent2', fill: 'none', 'stroke-width': 2 });
      texte(f.svg, 4, yLu + 4, 'lu', { class: 'lab-muted' });
      lu.forEach(l => {
        const x = X(l.k + 0.5), y = Math.max(rH - 16, Math.min(rB + 16, rB - (rB - rH) * l.val)), ok = l.bit === seq[l.k];
        el('circle', { cx: x, cy: y, r: 3.6, class: ok ? 'fl-green' : 'fl-accent' });
        if(!ok){ el('line', { x1: x - 6, y1: y - 6, x2: x + 6, y2: y + 6, class: 'sk-accent', 'stroke-width': 1.6 }); el('line', { x1: x - 6, y1: y + 6, x2: x + 6, y2: y - 6, class: 'sk-accent', 'stroke-width': 1.6 }); }
        texte(f.svg, x, yLu + 4, String(l.bit), { class: ok ? 'lab-b' : 'lab-b lab-accent', 'text-anchor': 'middle' });
      });
      if(N){
        texte(f.svg, 8, yLu + 30, 'tirets : seuil de décision ; points : lecture', { class: 'lab-muted' });
        texte(f.svg, 8, yLu + 48, 'au milieu de chaque bit, barrés si le bit est faux', { class: 'lab-muted' });
      } else texte(f.svg, f.W - 10, yLu + 32, 'tirets : seuil de décision ; points : lecture au milieu de chaque bit, barrés si le bit lu est faux', { class: 'lab-muted', 'text-anchor': 'end' });
      return {};
    }
  });

  /* ================= Contrôles d'erreur ================= */
  function crc16(oct){ let c = 0xFFFF; oct.forEach(o => { c ^= o; for(let k = 0; k < 8; k++) c = (c & 1) ? (c >>> 1) ^ 0xA001 : c >>> 1; }); return c; }   // Modbus RTU
  function crc15(bits){ let c = 0; bits.forEach(b => { const x = b ^ ((c >> 14) & 1); c = (c << 1) & 0x7FFF; if(x) c ^= 0x4599; }); return c; }                   // CAN
  function crc32(oct){ let c = 0xFFFFFFFF; oct.forEach(o => { c ^= o; for(let k = 0; k < 8; k++) c = (c & 1) ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; }); return (c ^ 0xFFFFFFFF) >>> 0; }   // Ethernet
  const crc16oct = oct => { const c = crc16(oct); return [c & 255, c >> 8]; };                        // émis poids faible d'abord
  const crc32oct = oct => { const c = crc32(oct); return [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24]; };

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('rsx-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
    const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈'];
    const DEBITS = [9600, 19200, 38400, 57600, 115200, 125000, 250000, 500000, 1e6, 10e6, 100e6];
    let mode = 'trame', survol = -1, zones = [];
    const P = {};
    const CTRL = { trame: ['ex', 'base', 'champ', 'err'], serie: ['car', 'fmt', 'D', 'eps', 'err'], debit: ['proto', 'Di', 'nu', 'nm', 'Te'], temporel: ['Nv', 'ns', 'nbit', 'fe', 'Ds'], frequentiel: ['Nf', 'bw', 'g', 'B'] };
    const TOUS = ['ex', 'base', 'champ', 'err', 'car', 'fmt', 'D', 'eps', 'proto', 'Di', 'nu', 'nm', 'Te', 'Nv', 'ns', 'nbit', 'fe', 'Ds', 'Nf', 'bw', 'g', 'B'];
    const ton = (c, a) => (typeof __hexAlpha === 'function') ? __hexAlpha(c, a) : c;
    const pct = (x, d) => nb(100 * x, d === undefined ? 0 : d) + NBSP + '%';
    const guil = s => '«' + NBSP + s + NBSP + '»';
    const car = c => c === 32 ? 'espace' : (c > 32 && c < 127) ? guil(String.fromCharCode(c)) : 'non imprimable';
    function debitTxt(D){
      // trois chiffres significatifs au plus, sans zéro inutile : 2,05 Mbit/s, 115,2 kbit/s, 64 kbit/s, 9 600 bit/s
      const ch = v => { const r = +v.toPrecision(v >= 100 ? 4 : 3); return nb(r, Number.isInteger(r) ? 0 : r >= 100 ? 1 : r >= 10 ? 1 : 2).replace(/(,\d*?)0+$/, '$1').replace(/,$/, ''); };
      if(D >= 1e6) return ch(D / 1e6) + NBSP + 'Mbit/s';
      if(D >= 1e5 || (D >= 1e4 && D % 1000 === 0)) return ch(D / 1e3) + NBSP + 'kbit/s';
      return nb(D, 0) + NBSP + 'bit/s';
    }
    function duree(s){
      const u = s < 1e-6 ? [1e9, 'ns'] : s < 1e-3 ? [1e6, 'µs'] : s < 1 ? [1e3, 'ms'] : [1, 's'];
      const v = s * u[0];
      return nb(v, v >= 100 ? 0 : v >= 10 ? 1 : 2) + NBSP + u[1];
    }
    // texte sur la toile (13 px au moins, 12 px pour les légendes secondaires)
    const txt = (ctx, s, x, y, c, al, taille, gras, mono) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + (mono ? MONO : POL); ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    function couper(ctx, s, larg){
      const mots = String(s).split(' '), l = [];
      let cur = '';
      mots.forEach(m => { const t = cur ? cur + ' ' + m : m; if(cur && ctx.measureText(t).width > larg){ l.push(cur); cur = m; } else cur = t; });
      if(cur) l.push(cur);
      return l;
    }
    // paragraphe coupé à la largeur ; renvoie l'ordonnée de la ligne suivante
    function para(ctx, s, x, y, larg, c, taille, gras, lh, yMax){
      ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL;
      const l = couper(ctx, s, larg);
      for(const ligne of l){ if(yMax && y > yMax) break; txt(ctx, ligne, x, y, c, 'left', taille, gras); y += lh || 18; }
      return y;
    }
    function boite(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.tagName === 'SELECT' ? e.value : +e.value; });
      const v = (k, t) => { const e = $(k + '-val'); if(e && e.textContent !== t) e.textContent = t; };
      v('car', P.car + ' = 0x' + hex2(P.car) + ', ' + car(P.car));
      v('eps', (P.eps > 0 ? '+' : '') + nb(P.eps, 1) + NBSP + '%');
      v('Di', debitTxt(DEBITS[P.Di]));
      v('nu', P.nu + (P.nu > 1 ? ' octets' : ' octet'));
      v('nm', String(P.nm));
      v('Te', nb(P.Te, 0) + NBSP + 'ms');
      v('Nv', String(P.Nv)); v('ns', String(P.ns)); v('nbit', P.nbit + ' bit' + (P.nbit > 1 ? 's' : '')); v('fe', nb(P.fe, 0) + NBSP + 'kHz'); v('Ds', nb(P.Ds, 0) + NBSP + 'kbit/s');
      v('Nf', String(P.Nf)); v('bw', nb(P.bw, 0) + NBSP + 'kHz'); v('g', nb(P.g, 0) + NBSP + 'kHz'); v('B', nb(P.B, 0) + NBSP + 'kHz');
    }
    function visibles(){ TOUS.forEach(c => { const e = $(c + '-ctrl'); if(e) e.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(t, cls){ const b = $('badge'); b.textContent = t; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // curseur réglé par le programme : borne, valeur, remplissage (--p) et valeur affichée
    function poser(id, val, max){
      const e = $(id); if(!e) return;
      if(max !== undefined) e.max = max;
      e.value = val;
      const mn = +e.min, mx = +e.max;
      e.style.setProperty('--p', (mx > mn ? 100 * (+e.value - mn) / (mx - mn) : 0).toFixed(2) + '%');
    }

    /* ---------- Trames ---------- */
    const mac = o => o.map(hex2).join(':');
    const TCP = [0xC3, 0x50, 0x01, 0xF6, 0x3A, 0x1F, 0x0C, 0x44, 0, 0, 0, 0, 0x80, 0x02, 0xFA, 0xF0, 0xD2, 0xFA, 0, 0, 0x02, 0x04, 0x05, 0xB4, 0x01, 0x03, 0x03, 0x08, 0x01, 0x01, 0x04, 0x02];
    const ETH = { dst: [0x00, 0x0E, 0x8C, 0x15, 0x6B, 0x20], src: [0x3C, 0x52, 0x82, 0x4A, 0x10, 0x9E], ip: [0x45, 0x00, 0x00, 0x34, 0x1C, 0x46, 0x40, 0x00, 0x80, 0x06, 0x49, 0x03], ips: [0xC0, 0xA8, 0x0A, 0x05], ipd: [0xC0, 0xA8, 0x0A, 0x25] };
    const egal = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
    const adrModbus = v => v === 0 ? 'diffusion à tous les esclaves' : v <= 247 ? 'esclave n° ' + v : 'adresse ' + v + ' invalide (au-delà de 247)';
    const fonction = v => ({ 3: 'lecture de registres', 6: 'écriture d\'un registre', 16: 'écriture de plusieurs registres' })[v] || (v >= 0x80 ? 'réponse d\'exception (code + 0x80)' : 'code ' + v + ' inconnu de l\'esclave');
    const tempI2C = F => {
      const w = Math.floor((F[3].v * 256 + F[5].v) / 16), n = w >= 2048 ? w - 4096 : w;
      return 'mot 0x' + hex2(F[3].v) + hex2(F[5].v) + ' sans ses 4 bits de droite : 0x' + w.toString(16).toUpperCase().padStart(3, '0') + ' = ' + (w >= 2048 ? nb(w, 0) + ' − 4' + ' ' + '096 = ' : '') + nb(n, 0) + ', θ = ' + nb(n, 0) + ' × 0,0625 = ' + nb(n / 16, 4) + NBSP + '°C';
    };
    const EX = {
      radio: { titre: 'Trame d\'un capteur de pression sans fil', sous: 'octets émis de gauche à droite ; somme de contrôle modulo 256', defaut: 4,
        bilan: '6 octets, dont 2 de données : η = 2/6 ≈ 33 %',
        champs: [
          { nom: 'Début', cat: 'debut', o: [0x7E], role: 'Octet fixe 0x7E : il annonce une trame et permet au récepteur de s\'y caler. Il n\'entre pas dans la somme.', lire: F => F[0].v === 0x7E ? 'marqueur de début reconnu' : 'marqueur inconnu : trame ignorée' },
          { nom: 'Adresse', cat: 'adresse', o: [0x07], cv: 1, role: 'Numéro du capteur qui émet, réglé à l\'installation.', lire: F => 'capteur n° ' + F[1].v },
          { nom: 'Type de mesure', court: 'Type', cat: 'commande', o: [0x04], cv: 1, role: 'Nature de la mesure, d\'après la table de la documentation : 1 température, 2 humidité, 4 pression.', lire: F => ({ 1: 'température', 2: 'humidité', 4: 'pression' })[F[2].v] || 'code ' + F[2].v + ' absent de la table' },
          { nom: 'Données', cat: 'donnees', o: [0x01, 0x2C], cv: 1, role: 'Mesure sur 16 bits non signés, poids fort d\'abord, en centièmes de bar.', lire: F => nb(F[3].v, 0) + ' × 0,01' + NBSP + 'bar = ' + nb(F[3].v / 100, 2) + NBSP + 'bar' },
          { nom: 'Somme de contrôle', court: 'Somme', cat: 'controle', o: [(0x07 + 0x04 + 0x01 + 0x2C) % 256], cv: 1, ctl: 1, role: 'Somme des octets d\'adresse à données, modulo 256 : le récepteur la refait et compare.' }
        ],
        verif: F => { const s = [1, 2, 3].reduce((a, i) => a + F[i].o.reduce((x, y) => x + y, 0), 0) % 256; return { nom: 'somme modulo 256', calc: '0x' + hex2(s), recu: '0x' + hex2(F[4].v), ok: s === F[4].v }; } },
      mbq: { titre: 'Requête Modbus RTU : lecture d\'un registre de l\'esclave 5', sous: 'bus RS-485 ; octets émis de gauche à droite ; CRC émis poids faible d\'abord', defaut: 3,
        bilan: '8 octets : 88 bits sur la ligne en 8E1 (11 bits par octet), puis 3,5 caractères de silence',
        champs: [
          { nom: 'Adresse', cat: 'adresse', o: [0x05], cv: 1, role: 'Numéro de l\'esclave interrogé, de 1 à 247 (0 : diffusion à tous les esclaves).', lire: F => adrModbus(F[0].v) },
          { nom: 'Code de fonction', court: 'Fonction', cat: 'commande', o: [0x03], cv: 1, role: 'Nature de la demande : 0x03 lit des registres, 0x06 écrit un registre.', lire: F => fonction(F[1].v) },
          { nom: 'Premier registre', court: 'Registre', cat: 'commande', o: [0x00, 0x10], cv: 1, role: 'Numéro du premier registre lu, sur 16 bits, poids fort d\'abord ; d\'après la documentation de l\'esclave, le registre 16 contient sa température.', lire: F => 'registre n° ' + nb(F[2].v, 0) + (F[2].v === 16 ? ' : la température' : ' : pas celui de la température') },
          { nom: 'Nombre de registres', court: 'Nombre', cat: 'commande', o: [0x00, 0x01], cv: 1, role: 'Nombre de registres de 16 bits demandés.', lire: F => nb(F[3].v, 0) + ' registre' + (F[3].v > 1 ? 's' : '') + ', soit ' + nb(2 * F[3].v, 0) + ' octets de données attendus' },
          { nom: 'CRC', cat: 'controle', o: crc16oct([0x05, 0x03, 0x00, 0x10, 0x00, 0x01]), liste: 1, cv: 1, ctl: 1, role: 'CRC de 16 bits calculé sur tous les octets précédents, émis poids faible d\'abord.' }
        ],
        verif: F => verifCRC16(F) },
      mbr: { titre: 'Réponse Modbus RTU de l\'esclave 5 : la température', sous: 'bus RS-485 ; octets émis de gauche à droite ; CRC émis poids faible d\'abord', defaut: 4,
        bilan: '7 octets, dont 2 de données : η = 2/7 ≈ 29 %',
        champs: [
          { nom: 'Adresse', cat: 'adresse', o: [0x05], cv: 1, role: 'L\'esclave répond avec sa propre adresse : le maître vérifie que la réponse vient de l\'esclave interrogé.', lire: F => adrModbus(F[0].v) + (F[0].v === 5 ? ', celui qui a été interrogé' : ' : ce n\'est pas l\'esclave interrogé') },
          { nom: 'Code de fonction', court: 'Fonction', cat: 'commande', o: [0x03], cv: 1, role: 'Code de la requête recopié : la lecture s\'est bien passée (0x83 signalerait une exception).', lire: F => F[1].v === 3 ? 'lecture réussie (code de la requête recopié)' : fonction(F[1].v) },
          { nom: 'Nombre d\'octets', court: 'Octets', cat: 'commande', o: [0x02], cv: 1, role: 'Nombre d\'octets de données qui suivent : 2 par registre lu.', lire: F => F[2].v + ' octet' + (F[2].v > 1 ? 's' : '') + ' de données' + (F[2].v === 2 ? '' : ' annoncés : incohérent avec la trame') },
          { nom: 'Données', cat: 'donnees', o: [0x00, 0xFA], cv: 1, role: 'Contenu du registre 16 : température sur 16 bits signés (complément à deux), poids fort d\'abord, en dixièmes de degré.', lire: F => { const v = F[3].v, n = signe16(v); return (v >= 32768 ? nb(v, 0) + ' − 65' + ' ' + '536 = ' : '') + nb(n, 0) + ' × 0,1' + NBSP + '°C = ' + nb(n / 10, 1) + NBSP + '°C'; } },
          { nom: 'CRC', cat: 'controle', o: crc16oct([0x05, 0x03, 0x02, 0x00, 0xFA]), liste: 1, cv: 1, ctl: 1, role: 'CRC de 16 bits calculé sur tous les octets précédents, émis poids faible d\'abord.' }
        ],
        verif: F => verifCRC16(F) },
      i2c: { titre: 'Lecture d\'un capteur de température sur un bus I²C (§6)', sous: 'octets émis poids fort d\'abord, chacun suivi d\'un acquittement ; aucun contrôle d\'erreur', defaut: 4,
        bilan: '3 octets et 3 acquittements, plus S et P : environ 29 périodes d\'horloge (290 µs à 100 kHz) pour 12 bits utiles',
        champs: [
          { nom: 'Condition de départ', court: 'Départ', cat: 'debut', cond: 'S', role: 'SDA passe à 0 pendant que SCL est à 1 : le maître prend le bus.', lire: () => 'le maître ouvre l\'échange' },
          { nom: 'Adresse et sens', court: 'Adresse', cat: 'adresse', o: [0x95], role: '7 bits d\'adresse de l\'esclave, puis le bit de sens (1 : lecture, 0 : écriture).', lire: F => 'adresse 100' + NBSP + '1010 = 0x' + hex2(F[1].v >> 1) + ' (le capteur), bit de sens 1 : lecture' },
          { nom: 'Acquittement', court: 'Acq.', cat: 'fin', b: [0], role: 'Émis par le capteur : 0 (A), il a reconnu son adresse.', lire: () => 'A : le capteur répond' },
          { nom: 'Octet 1', cat: 'donnees', o: [0x1B], cv: 1, role: 'Poids fort de la mesure, émis par le capteur.', lire: tempI2C },
          { nom: 'Acquittement', court: 'Acq.', cat: 'fin', b: [0], role: 'Émis par le maître : 0 (A), il attend l\'octet suivant.', lire: () => 'A : le maître demande la suite' },
          { nom: 'Octet 2', cat: 'donnees', o: [0x70], cv: 1, role: 'Poids faible de la mesure ; ses 4 bits de droite sont inutilisés.', lire: tempI2C },
          { nom: 'Non-acquittement', court: 'Acq.', cat: 'fin', b: [1], role: 'Émis par le maître : 1 (N), il ne veut pas d\'autre octet.', lire: () => 'N : fin de la lecture' },
          { nom: 'Condition d\'arrêt', court: 'Arrêt', cat: 'fin', cond: 'P', role: 'SDA remonte à 1 pendant que SCL est à 1 : le bus est libéré.', lire: () => 'bus libéré' }
        ],
        verif: null },
      can: { titre: 'Trame CAN standard : vitesse mesurée d\'un axe', sous: 'bits émis de gauche à droite, poids fort d\'abord ; bits de bourrage retirés', defaut: 6,
        bilan: '60 bits, plus 3 de silence : 47 + 8 × 2 = 63 bits (sans bourrage) pour 16 bits utiles, η ≈ 25 %',
        champs: [
          { nom: 'Début de trame', court: 'Début', cat: 'debut', b: [0], cv: 1, role: 'Bit dominant (0) : il marque le début de la trame et resynchronise tous les nœuds.', lire: F => F[0].v === 0 ? 'début de trame' : 'pas de bit dominant : le début n\'est pas vu' },
          { nom: 'Identifiant', court: 'Identifiant', cat: 'adresse', b: bitsDe(0x1A4, 11), cv: 1, role: 'Nature du message et priorité : chaque nœud garde les identifiants qui l\'intéressent ; le plus petit gagne l\'arbitrage.', lire: F => '0x' + F[1].v.toString(16).toUpperCase().padStart(3, '0') + ' = ' + F[1].v + (F[1].v === 0x1A4 ? ' : vitesse mesurée de l\'axe 1' : ' : un autre message, lu par d\'autres nœuds') },
          { nom: 'RTR', cat: 'commande', b: [0], cv: 1, role: '0 : trame de données ; 1 : demande de données adressée à un autre nœud.', lire: F => F[2].v ? 'demande de données' : 'trame de données' },
          { nom: 'IDE et r0', court: 'IDE, r0', cat: 'commande', b: [0, 0], cv: 1, role: 'IDE à 0 : format standard (identifiant de 11 bits) ; r0 : bit réservé, à 0.', lire: F => F[3].b[0] ? 'format étendu annoncé (identifiant de 29 bits)' : 'format standard' },
          { nom: 'DLC', cat: 'commande', b: bitsDe(2, 4), cv: 1, role: 'Nombre d\'octets de données, de 0 à 8.', lire: F => F[4].v + ' octet' + (F[4].v > 1 ? 's' : '') + ' de données' + (F[4].v === 2 ? '' : ' annoncés : le récepteur découpe mal la suite') },
          { nom: 'Données', cat: 'donnees', o: [0xF8, 0x30], cv: 1, role: 'Vitesse sur 16 bits signés (complément à deux), poids fort d\'abord, 0,1 tr/min par unité.', lire: F => { const v = F[5].v, n = signe16(v); return '0x' + hex2(F[5].o[0]) + hex2(F[5].o[1]) + ' = ' + nb(v, 0) + (v >= 32768 ? ', soit ' + nb(v, 0) + ' − 65' + ' ' + '536 = ' + nb(n, 0) : '') + ' : ' + nb(n / 10, 1) + NBSP + 'tr/min'; } },
          { nom: 'CRC', cat: 'controle', b: [], cv: 1, ctl: 1, role: 'CRC de 15 bits calculé sur les champs précédents, du début aux données.' },
          { nom: 'Fin de trame', court: 'Fin', cat: 'fin', brut: 1, b: [1, 0, 1, 1, 1, 1, 1, 1, 1, 1], role: 'Délimiteur du CRC (1), case d\'acquittement mise à 0 par les nœuds qui ont reçu la trame sans erreur, son délimiteur (1), puis 7 bits de fin à 1.', lire: (F, r) => r && !r.ok ? 'les récepteurs n\'acquittent pas et signalent l\'erreur : l\'émetteur répète la trame' : 'trame acquittée par les récepteurs' }
        ],
        verif: F => { const b = [].concat(...F.slice(0, 6).map(f => f.b)), c = crc15(b); return { nom: 'CRC-15', calc: '0x' + c.toString(16).toUpperCase().padStart(4, '0'), recu: '0x' + F[6].v.toString(16).toUpperCase().padStart(4, '0'), ok: c === F[6].v }; } },
      eth: { titre: 'Trame Ethernet : le poste de supervision interroge l\'automate (§7)', sous: 'octets émis de gauche à droite ; le FCS couvre les octets d\'adresse à données', defaut: 2,
        bilan: '8 + 14 + 52 + 4 = 78 octets, puis 12 de silence : 90 octets = 720 bits, 7,2 µs à 100 Mbit/s',
        champs: [
          { nom: 'Préambule', cat: 'debut', o: [0x55, 0x55, 0x55, 0x55, 0x55, 0x55, 0x55, 0xD5], liste: 1, role: '7 octets 0x55 (alternance de 0 et de 1) qui calent l\'horloge du récepteur, puis 0xD5 qui annonce la trame. Il n\'est pas couvert par le FCS.', lire: () => 'synchronisation, puis début de trame' },
          { nom: 'Adresse MAC de destination', court: 'MAC dest.', cat: 'adresse', o: ETH.dst, liste: 1, cv: 1, role: 'Adresse physique de l\'interface destinataire sur ce réseau local : la carte réseau de l\'automate.', lire: F => mac(F[1].o) + (egal(F[1].o, ETH.dst) ? ' : l\'automate' : ' : une autre interface ; l\'automate ignore la trame') },
          { nom: 'Adresse MAC de source', court: 'MAC src.', cat: 'adresse', o: ETH.src, liste: 1, cv: 1, role: 'Adresse physique de l\'interface qui émet sur ce réseau : la carte du poste de supervision.', lire: F => mac(F[2].o) + (egal(F[2].o, ETH.src) ? ' : le poste de supervision' : ' : une adresse inconnue') },
          { nom: 'Type', cat: 'commande', o: [0x08, 0x00], cv: 1, role: 'Nature des données transportées : 0x0800 annonce un paquet IP version 4.', lire: F => F[3].v === 0x0800 ? 'paquet IP version 4' : 'type 0x' + hex2(F[3].o[0]) + hex2(F[3].o[1]) + ' : contenu non reconnu' },
          { nom: 'En-tête IP (12 premiers octets)', court: 'En-tête IP', cat: 'commande', o: ETH.ip, liste: 1, cv: 1, role: 'Version et longueur de l\'en-tête (0x45), longueur totale du paquet (0x0034), numéro du paquet, durée de vie, protocole transporté (0x06 : TCP) et somme de contrôle de l\'en-tête.', lire: F => { const o = F[4].o; return 'version ' + (o[0] >> 4) + ', en-tête de ' + 4 * (o[0] & 15) + ' octets, paquet de ' + (o[2] * 256 + o[3]) + ' octets, protocole ' + (o[9] === 6 ? 'TCP' : 'n° ' + o[9]); } },
          { nom: 'Adresse IP de source', court: 'IP src.', cat: 'adresse', o: ETH.ips, liste: 1, ip: 1, cv: 1, role: 'Adresse logique de la source finale : le poste de supervision.', lire: F => F[5].o.join('.') + (egal(F[5].o, ETH.ips) ? ' : le poste de supervision' : ' : une autre source') },
          { nom: 'Adresse IP de destination', court: 'IP dest.', cat: 'adresse', o: ETH.ipd, liste: 1, ip: 1, cv: 1, role: 'Adresse logique de la destination finale : l\'automate.', lire: F => F[6].o.join('.') + (egal(F[6].o, ETH.ipd) ? ' : l\'automate' : ' : une autre destination') },
          { nom: 'Segment TCP', court: 'Données TCP', cat: 'donnees', o: TCP, liste: 1, cv: 1, role: 'Segment TCP de 32 octets : ports 50' + ' ' + '000 vers 502 (service Modbus TCP), demande d\'ouverture de la connexion. Son détail est hors programme.', lire: () => '20 + 32 = 52 octets de données Ethernet (au moins 46 : pas de bourrage)' },
          { nom: 'FCS', cat: 'controle', o: [], liste: 1, cv: 1, ctl: 1, role: 'Séquence de contrôle : CRC de 32 bits calculé sur les octets d\'adresse à données, émis poids faible d\'abord.' }
        ],
        verif: F => { const o = [].concat(...F.slice(1, 8).map(f => f.o)), c = crc32oct(o); return { nom: 'CRC-32', calc: c.map(hex2).join(' '), recu: F[8].o.map(hex2).join(' '), ok: egal(c, F[8].o) }; } }
    };
    function verifCRC16(F){ const n = F.length - 1, o = [].concat(...F.slice(0, n).map(f => f.o)), c = crc16oct(o); return { nom: 'CRC-16', calc: c.map(hex2).join(' '), recu: F[n].o.map(hex2).join(' '), ok: egal(c, F[n].o) }; }
    // champs complétés : bits, contrôle des trames CAN et Ethernet, positions altérables
    Object.keys(EX).forEach(k => {
      const e = EX[k];
      e.champs.forEach(f => { if(f.o && !f.b) f.b = [].concat(...f.o.map(o => bitsDe(o, 8))); if(!f.b) f.b = []; });
      if(k === 'can'){ const c = crc15([].concat(...e.champs.slice(0, 6).map(f => f.b))); e.champs[6].b = bitsDe(c, 15); }
      if(k === 'eth'){ const f = e.champs[8]; f.o = crc32oct([].concat(...e.champs.slice(1, 8).map(x => x.o))); f.b = [].concat(...f.o.map(o => bitsDe(o, 8))); }
      e.pos = [];
      e.champs.forEach((f, i) => { if(f.cv) f.b.forEach((x, j) => e.pos.push([i, j])); });
    });
    // état courant d'une trame : un bit éventuellement altéré, valeurs recalculées
    function champsCourants(e, k){
      const alt = k > 0 && k <= e.pos.length ? e.pos[k - 1] : null;
      const F = e.champs.map((f, i) => {
        const b = f.b.slice();
        if(alt && alt[0] === i) b[alt[1]] = 1 - b[alt[1]];
        const g = Object.assign({}, f, { b, alt: alt && alt[0] === i ? alt[1] : -1 });
        if(f.o) g.o = octetsDe(b);
        g.v = b.length <= 48 ? valeur(b) : NaN;
        return g;
      });
      const res = e.verif ? e.verif(F) : null;
      return { F, res, alt };
    }
    const COUL = { debut: 'muted', adresse: 'accent2', commande: 'amber', donnees: null, controle: 'green', fin: 'muted' };
    const couleur = (T, cat) => COUL[cat] ? T.C[COUL[cat]] : T.chap;
    function groupes4(b){ const s = b.join(''), r = s.length % 4, g = []; if(r) g.push(s.slice(0, r)); for(let i = r; i < s.length; i += 4) g.push(s.slice(i, i + 4)); return g.join(NBSP); }
    function jetons(f, base){
      if(f.cond) return [f.cond];
      if(f.brut) return [groupes4(f.b)];
      const n = f.b.length;
      if(base === 'bin') return f.liste ? f.o.map(o => groupes4(bitsDe(o, 8))) : [groupes4(f.b)];
      if(base === 'hex'){ if(f.liste) return f.o.map(hex2); if(n < 4) return [f.b.join('')]; return ['0x' + f.v.toString(16).toUpperCase().padStart(Math.ceil(n / 4), '0')]; }
      if(f.ip) return [f.o.join('.')];
      if(f.liste) return f.o.map(String);
      return [nb(f.v, 0)];
    }
    function ajuster(ctx, l, larg){
      let s = l[0];
      for(let i = 1; i < l.length; i++){ const t = s + ' ' + l[i]; if(ctx.measureText(t + ' …').width > larg){ return s + ' …'; } s = t; }
      if(ctx.measureText(s).width <= larg) return s;
      while(s.length > 1 && ctx.measureText(s + '…').width > larg) s = s.slice(0, -1);
      return s + '…';
    }
    // bits d'un champ, par groupes de 4 (depuis la droite), le bit altéré surligné ; 64 bits au plus
    function dessinerBin(T, f, x, y, larg, lh){
      const { ctx, C } = T, b = f.b, n = Math.min(b.length, 64), r = b.length % 4;
      ctx.font = '13px ' + MONO;
      const cw = ctx.measureText('0').width, g = [];
      let i = 0;
      if(r){ g.push([0, r]); i = r; }
      for(; i < n; i += 4) g.push([i, Math.min(i + 4, n)]);
      let cx = x, cy = y;
      g.forEach(([a, z], gi) => {
        const w = (z - a) * cw;
        if(cx + w > x + larg && cx > x){ cx = x; cy += lh; }
        for(let k = a; k < z; k++){
          if(k === f.alt){ ctx.fillStyle = ton(C.accent, 0.22); ctx.fillRect(cx - 1, cy - lh / 2 + 2, cw + 2, lh - 4); }
          txt(ctx, String(b[k]), cx + cw / 2, cy, k === f.alt ? C.accent : C.ink, 'center', 13, k === f.alt, true);
          cx += cw;
        }
        cx += cw * (f.liste && gi % 2 === 1 ? 1.4 : 0.6);
      });
      if(b.length > n){ if(cx + 90 > x + larg){ cx = x; cy += lh; } txt(ctx, '… (' + b.length + ' bits)', cx, cy, C.muted, 'left', 13); }
      return cy + lh;
    }
    function ligneMono(T, l, x, y, larg, lh, c){
      const { ctx } = T;
      ctx.font = '13px ' + MONO;
      let s = '';
      l.forEach(m => { const t = s ? s + ' ' + m : m; if(s && ctx.measureText(t).width > larg){ txt(ctx, s, x, y, c, 'left', 13, false, true); y += lh; s = m; } else s = t; });
      if(s){ txt(ctx, s, x, y, c, 'left', 13, false, true); y += lh; }
      return y;
    }
    function representations(f){
      if(f.cond) return { bin: f.cond, hex: f.cond, dec: f.cond };
      const n = f.b.length, lim = l => l.length > 16 ? l.slice(0, 16).concat(['… (' + l.length + ' octets)']) : l;
      return {
        hex: f.liste ? lim(f.o.map(hex2)) : ['0x' + f.v.toString(16).toUpperCase().padStart(Math.max(1, Math.ceil(n / 4)), '0')],
        dec: f.ip ? [f.o.join('.')] : f.liste ? lim(f.o.map(String)) : [nb(f.v, 0)]
      };
    }

    const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    const puiss = k => '2' + String(k).split('').map(c => SUP[c]).join('');
    // bits d'un champ numérique court (16 bits au plus) : cases, poids 2^k, chiffre hexadécimal de chaque groupe de 4
    function cellules(T, f, x, y, larg, compact){
      const { ctx, C } = T, n = f.b.length, cw = Math.min(compact ? 21 : 32, larg / n), hc = compact ? 24 : 26;
      const yc = compact ? y : y + 18;
      if(!compact) f.b.forEach((b, i) => txt(ctx, puiss(n - 1 - i), x + (i + 0.5) * cw, y + 6, C.muted, 'center', 12));
      f.b.forEach((b, i) => {
        const cx = x + i * cw;
        ctx.fillStyle = ton(T.chap, b ? 0.45 : 0.07); ctx.fillRect(cx + 1, yc, cw - 2, hc);
        if(i === f.alt){ ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.strokeRect(cx + 1, yc, cw - 2, hc); }
        txt(ctx, String(b), cx + cw / 2, yc + hc / 2, i === f.alt ? C.accent : C.ink, 'center', 14, true, true);
      });
      const r = n % 4, g = [];
      let i = 0;
      if(r){ g.push([0, r]); i = r; }
      for(; i < n; i += 4) g.push([i, i + 4]);
      const yh = yc + hc + 16;
      g.forEach(([a, z]) => {
        const xa = x + a * cw + 3, xz = x + z * cw - 3;
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xa, yc + hc + 3); ctx.lineTo(xa, yc + hc + 6); ctx.lineTo(xz, yc + hc + 6); ctx.lineTo(xz, yc + hc + 3); ctx.stroke();
        txt(ctx, valeur(f.b.slice(a, z)).toString(16).toUpperCase(), (xa + xz) / 2, yh, T.chap, 'center', 13, true, true);
      });
      ctx.font = '12px ' + POL;
      if(!compact && x + n * cw + 12 + ctx.measureText('un chiffre hexadécimal par groupe de 4 bits').width <= x + larg) txt(ctx, 'un chiffre hexadécimal par groupe de 4 bits', x + n * cw + 12, yh, C.muted, 'left', 12);
      return yh + (compact ? 18 : 22);
    }
    function modeTrame(T){
      const { ctx, W, H, C } = T, compact = W < 520, m = compact ? 10 : 16, larg = W - 2 * m;
      const e = EX[P.ex] || EX.mbr, { F, res, alt } = champsCourants(e, P.err), n = F.length;
      const sel = Math.max(0, Math.min(n - 1, (survol >= 0 && survol < n ? survol : P.champ - 1)));
      zones = [];
      // en-tête
      ctx.font = '600 14px ' + POL;
      let y = compact ? 16 : 20;
      couper(ctx, e.titre, larg).slice(0, 2).forEach(l => { txt(ctx, l, m, y, C.ink, 'left', 14, true); y += 19; });
      if(!compact){ txt(ctx, e.sous, m, y - 1, C.muted, 'left', 12); y += 18; }
      // la trame à l'échelle : chaque champ occupe une longueur proportionnelle à son nombre de bits
      const poids = F.map(f => f.cond ? 2 : f.b.length), tot = poids.reduce((a, x) => a + x, 0), hb = compact ? 20 : 24;
      if(!compact){ txt(ctx, 'la trame à l\'échelle (' + F.reduce((a, f) => a + f.b.length, 0) + ' bits ; premier bit émis à gauche)', m, y + 2, C.muted, 'left', 12); y += 14; }
      let xb = m;
      F.forEach((f, i) => {
        const w = larg * poids[i] / tot, c = couleur(T, f.cat);
        ctx.fillStyle = ton(c, i === sel ? 0.62 : 0.28); ctx.fillRect(xb, y, w, hb);
        if(f.alt >= 0 || (f.ctl && res && !res.ok)){ ctx.fillStyle = C.accent; ctx.fillRect(xb, y + hb - 4, w, 4); }
        ctx.font = '600 12px ' + POL;
        const nom = f.court || f.nom;
        if(ctx.measureText(nom).width + 8 <= w) txt(ctx, nom, xb + w / 2, y + hb / 2, C.ink, 'center', 12, true);
        zones.push({ x: xb, y, w, h: hb, i });
        xb += w;
        if(i < n - 1){ ctx.fillStyle = C.paper; ctx.fillRect(xb - 0.75, y, 1.5, hb); }
      });
      if(sel >= 0){ const z = zones[sel]; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(z.x + 1, z.y + 1, z.w - 2, z.h - 2); }
      y += hb + (compact ? 10 : 12);
      // puces des champs : valeur dans la base choisie (survol ou clic : détail ; curseur « champ » au clavier)
      const pad = 8, h = compact ? 40 : 44, gap = 6, maxW = compact ? larg : Math.min(larg, 280);
      let x = m;
      const puces = [];
      F.forEach((f, i) => {
        ctx.font = '600 13px ' + POL; const nom = f.court || f.nom, wn = ctx.measureText(nom).width;
        ctx.font = '13px ' + MONO; const val = ajuster(ctx, jetons(f, P.base), maxW - 2 * pad), wv = ctx.measureText(val).width;
        const w = Math.max(28, wn, wv) + 2 * pad;
        if(x + w > m + larg && x > m){ x = m; y += h + gap; }
        puces.push({ x, y, w, h, i, nom, val });
        x += w + gap;
      });
      puces.forEach(z => {
        const f = F[z.i], c = couleur(T, f.cat), choisi = z.i === sel, faux = f.ctl && res && !res.ok;
        boite(ctx, z.x, z.y, z.w, z.h, 6);
        ctx.fillStyle = ton(c, choisi ? 0.26 : 0.13); ctx.fill();
        ctx.lineWidth = choisi ? 2.2 : 1; ctx.strokeStyle = choisi ? C.ink : ton(c, 0.7); ctx.stroke();
        txt(ctx, z.nom, z.x + pad, z.y + (compact ? 13 : 14), faux ? C.accent : C.ink, 'left', 13, true);
        txt(ctx, z.val, z.x + pad, z.y + (compact ? 29 : 32), f.alt >= 0 || faux ? C.accent : C.ink, 'left', 13, false, true);
        if(f.alt >= 0){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(z.x + z.w - 7, z.y + 7, 3.5, 0, 2 * Math.PI); ctx.fill(); }
        zones.push(z);
      });
      y += h + (compact ? 16 : 22);
      // détail du champ choisi
      const f = F[sel], yMax = H - (compact ? 10 : 44), lh = compact ? 18 : 19;
      const taille = f.cond ? 'condition' : f.liste ? f.o.length + ' octet' + (f.o.length > 1 ? 's' : '') + ' (' + f.b.length + ' bits)' : f.b.length + ' bit' + (f.b.length > 1 ? 's' : '');
      y = para(ctx, (sel + 1) + '/' + n + ' · ' + f.nom + ' · ' + taille, m, y, larg, C.ink, 14, true, 19);
      const court = !f.cond && !f.brut && !f.liste && f.b.length >= 4 && f.b.length <= 16;
      if(!compact || yMax - y > (court ? 7 : 4) * lh) y = para(ctx, f.role, m, y, larg, C.muted, 13, false, 17, yMax - 3 * lh) + 4;
      const lc = compact ? 36 : 96, R = representations(f);
      const ligne = (lib, base, fn) => {
        if(y > yMax) return;
        const actif = P.base === base;
        txt(ctx, lib, m, y, actif ? T.chap : C.muted, 'left', 12, actif);
        y = fn(m + lc, larg - lc);
      };
      if(court && y + (compact ? 46 : 70) <= yMax + lh) y = cellules(T, f, m + (compact ? 0 : lc), y + (compact ? 2 : 4), larg - (compact ? 0 : lc), compact);
      if(f.cond) ligne(compact ? 'code' : 'symbole', 'hex', (xx, ll) => para(ctx, f.cond + ' : une condition sur les deux fils, pas un bit de données (aucune valeur binaire)', xx, y, ll, C.ink, 13, false, lh, yMax));
      else if(f.brut){
        ligne(compact ? 'bin' : 'binaire', 'bin', (xx, ll) => dessinerBin(T, f, xx, y, ll, lh));
        y = para(ctx, 'bits aux rôles distincts : ce champ n\'a pas de valeur numérique', m + lc, y, larg - lc, C.muted, 13, false, lh, yMax);
      } else {
        if(!(court && compact)) ligne(compact ? 'bin' : 'binaire', 'bin', (xx, ll) => dessinerBin(T, f, xx, y, ll, lh));
        ligne(compact ? 'hex' : 'hexadécimal', 'hex', (xx, ll) => ligneMono(T, R.hex, xx, y, ll, lh, f.alt >= 0 ? C.accent : C.ink));
        const uns = [];
        f.b.forEach((b, i) => { if(b) uns.push(puiss(f.b.length - 1 - i)); });
        const somme = !compact && !f.liste && f.b.length <= 16 && uns.length >= 2 && uns.length <= 8 ? ' = ' + uns.join(' + ') : '';
        ligne(compact ? 'déc' : 'décimal', 'dec', (xx, ll) => { if(somme){ txt(ctx, R.dec[0] + somme, xx, y, f.alt >= 0 ? C.accent : C.ink, 'left', 13); return y + lh; } return ligneMono(T, R.dec, xx, y, ll, lh, f.alt >= 0 ? C.accent : C.ink); });
      }
      const lecture = f.ctl ? (res ? res.nom + ' reçu ' + res.recu + ', recalculé ' + res.calc + (res.ok ? ' : concordance' : ' : différents') : '') : f.lire ? f.lire(F, res) : '';
      if(!compact && lecture && y + 6 <= yMax){ txt(ctx, 'lecture', m, y + 6, C.muted, 'left', 12); y = para(ctx, lecture, m + lc, y + 6, larg - lc, f.alt >= 0 ? C.accent : C.ink, 13, true, 18, yMax); }
      // bandeau du contrôle d'erreur
      if(!compact){
        const yb = H - 34, ok = !res || res.ok;
        boite(ctx, m, yb, larg, 26, 6); ctx.fillStyle = ton(res ? (ok ? C.green : C.accent) : C.amber, 0.14); ctx.fill();
        const t = res ? 'Contrôle (' + res.nom + ') : reçu ' + res.recu + ', recalculé ' + res.calc + (ok ? ' → trame acceptée' : ' → trame rejetée') : 'Aucun champ de contrôle : ' + (alt ? 'l\'erreur passe inaperçue' : 'une erreur passerait inaperçue');
        ctx.font = '600 13px ' + POL;
        txt(ctx, ajuster(ctx, [t], larg - 16), m + 8, yb + 13, res ? (ok ? C.ink : C.accent) : C.ink, 'left', 13, true);
      }
      // badge et mesures
      const fa = alt ? F[alt[0]] : null;
      const inutile = P.ex === 'i2c' && alt && alt[0] === 5 && alt[1] >= 4;
      if(!alt) badge(res ? 'Trame valide : le contrôle d\'erreur recalculé concorde' : 'Échange acquitté ; aucun contrôle d\'erreur sur les données');
      else if(res && !res.ok) badge('Erreur détectée : le contrôle ne concorde plus, le récepteur rejette la trame', 'critique');
      else if(inutile) badge('Bit inutilisé altéré : la mesure n\'est pas touchée, mais rien ne l\'aurait signalé');
      else badge('Erreur non détectée : faute de contrôle, le maître lit une valeur fausse', 'critique');
      $('err-val').textContent = alt ? 'n° ' + P.err + ' (' + (fa.court || fa.nom) + ')' : 'aucun';
      $('champ-val').textContent = (sel + 1) + '/' + n + ' : ' + (F[sel].court || F[sel].nom);
      info([
        ['Champ détaillé', f.nom + ' (' + taille + ')'],
        ['Lecture', lecture || '—'],
        ['Contrôle d\'erreur', res ? res.nom + (res.ok ? ' : concordance, trame acceptée' : ' : écart, trame rejetée') : 'aucun : une erreur sur les données passe inaperçue'],
        ['Bit altéré', alt ? 'n° ' + P.err + ' sur ' + e.pos.length + ', dans ' + fa.nom + ' : ' + e.champs[alt[0]].b[alt[1]] + ' → ' + fa.b[alt[1]] : 'aucun (' + e.pos.length + ' bits altérables)'],
        ['Trame', e.bilan]
      ]);
      dessiner.etat = { mode, ex: P.ex, champ: sel, ok: res ? res.ok : null, alt: !!alt };
    }

    /* ---------- Liaison série asynchrone ---------- */
    function trameUART(){
      const nd = +P.fmt[0], par = P.fmt[1], ns = +P.fmt[2], c = P.car % (1 << nd);
      const d = []; for(let i = 0; i < nd; i++) d.push((c >> i) & 1);
      const uns = d.reduce((a, x) => a + x, 0), bits = [0].concat(d), noms = ['start'].concat(d.map((x, i) => 'b' + SUB[i]));
      if(par !== 'N'){ bits.push(par === 'E' ? uns % 2 : 1 - uns % 2); noms.push('P'); }
      for(let i = 0; i < ns; i++){ bits.push(1); noms.push('stop'); }
      return { nd, par, ns, c, bits, noms, ks: nd + (par !== 'N' ? 1 : 0) + 1 };
    }
    function modeSerie(T){
      const { ctx, W, H, C } = T, compact = W < 520, m = compact ? 10 : 16;
      const u = trameUART(), L = u.bits.length, D = +P.D, Tb = 1 / D, eps = P.eps / 100;
      if(+$('err').max !== L - 1) poser('err', Math.min(P.err, L - 1), L - 1);
      P.err = +$('err').value;
      const fil = u.bits.slice(); if(P.err > 0) fil[P.err] = 1 - fil[P.err];
      // lectures : bit k lu à (k + ½)(1 + ε) T_b, du start au premier stop
      const lect = [];
      for(let k = 0; k <= u.ks; k++){ const t = (k + 0.5) * (1 + eps), j = Math.floor(t); lect.push({ k, t, j, v: j < L ? fil[j] : 1 }); }
      const dl = lect.slice(1, 1 + u.nd).map(l => l.v), recu = dl.reduce((a, x, i) => a + x * (1 << i), 0);
      const pl = u.par !== 'N' ? lect[1 + u.nd].v : null, uns = dl.reduce((a, x) => a + x, 0) + (pl || 0);
      const parOK = u.par === 'N' || uns % 2 === (u.par === 'E' ? 0 : 1), stopOK = lect[u.ks].v === 1, decale = lect.some(l => l.j !== l.k);
      // en-tête
      const bin = d => d.slice().reverse().join('');
      const cb = bin(u.bits.slice(1, 1 + u.nd)), cbg = cb.length === 8 ? cb.slice(0, 4) + ' ' + cb.slice(4) : cb.slice(0, 3) + ' ' + cb.slice(3);
      let y = compact ? 16 : 20;
      txt(ctx, car(u.c) + ' = 0x' + hex2(u.c) + ' = ' + cbg + (compact ? '' : ' (poids fort à gauche)'), m, y, C.ink, 'left', 14, true); y += 19;
      y = para(ctx, 'Format ' + P.fmt + ' : start, ' + u.nd + ' bits de données (poids faible d\'abord)' + (u.par === 'N' ? '' : ', parité ' + (u.par === 'E' ? 'paire' : 'impaire')) + ', ' + u.ns + ' stop' + (u.ns > 1 ? 's' : '') + ' : ' + L + ' bits à ' + debitTxt(D), m, y, W - 2 * m, C.muted, compact ? 12 : 13, false, 16);
      // chronogramme
      const xa = m + (compact ? 14 : 22), xb = W - m, t0 = -0.6, t1 = L + 1.2, bw = (xb - xa) / (t1 - t0), X = t => xa + (t - t0) * bw;
      const yv = y + (compact ? 10 : 22), yH = yv + (compact ? 16 : 20), yB = yH + (compact ? 34 : 64), yN = yB + (compact ? 14 : 18);
      txt(ctx, '1', xa - 6, yH, C.muted, 'right', 12, false, true); txt(ctx, '0', xa - 6, yB, C.muted, 'right', 12, false, true);
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      for(let k = 0; k <= L; k++){ ctx.beginPath(); ctx.moveTo(X(k), yH - 6); ctx.lineTo(X(k), yB + 4); ctx.stroke(); }
      const niv = b => b ? yH : yB;
      ctx.lineWidth = 2.4; ctx.strokeStyle = T.chap; ctx.beginPath(); ctx.moveTo(X(t0), yH); ctx.lineTo(X(0), yH);
      fil.forEach((b, k) => { ctx.lineTo(X(k), niv(b)); ctx.lineTo(X(k + 1), niv(b)); });
      ctx.lineTo(X(L), yH); ctx.lineTo(X(t1), yH); ctx.stroke();
      if(P.err > 0){ ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(P.err), niv(fil[P.err])); ctx.lineTo(X(P.err + 1), niv(fil[P.err])); ctx.stroke(); }
      txt(ctx, 'repos', X(t0 / 2), yH - 12, C.muted, 'center', 12);
      fil.forEach((b, k) => {
        const altere = k === P.err && P.err > 0;
        txt(ctx, String(b), X(k + 0.5), yv, altere ? C.accent : C.ink, 'center', compact ? 13 : 15, altere, true);
        txt(ctx, u.noms[k], X(k + 0.5), yN, altere ? C.accent : C.muted, 'center', 12, altere);
      });
      // horloge du récepteur : ses durées de bit, recalées sur le front du start
      const yR = yN + (compact ? 16 : 20), hR = compact ? 14 : 22;
      for(let k = 0; k <= u.ks; k++){
        const a = X(k * (1 + eps)), z = X((k + 1) * (1 + eps));
        ctx.fillStyle = k % 2 ? ton(C.accent2, 0.10) : ton(C.accent2, 0.22); ctx.fillRect(a, yR, z - a, hR);
      }
      lect.forEach(l => {
        const x = X(l.t), ok = l.j === l.k, c = ok ? C.green : C.accent;
        ctx.strokeStyle = ton(c, 0.8); ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x, yR + hR / 2); ctx.lineTo(x, niv(l.v)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, niv(l.v), 4, 0, 2 * Math.PI); ctx.fill();
        ctx.beginPath(); ctx.arc(x, yR + hR / 2, 2.5, 0, 2 * Math.PI); ctx.fill();
      });
      // T_b
      let yt = yR + hR + (compact ? 14 : 22);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(1), yt); ctx.lineTo(X(2), yt); ctx.moveTo(X(1), yt - 4); ctx.lineTo(X(1), yt + 4); ctx.moveTo(X(2), yt - 4); ctx.lineTo(X(2), yt + 4); ctx.stroke();
      txt(ctx, 'un bit : 1/D = ' + duree(Tb) + (compact ? '' : ' ; caractère : ' + duree(L * Tb)), X(2) + 6, yt, C.ink, 'left', 12);
      // lecture
      y = yt + (compact ? 22 : 40);
      const lh = compact ? 19 : 24;
      txt(ctx, 'lu, de b₀ à b' + SUB[u.nd - 1] + ' :', m, y, C.muted, 'left', 13);
      ctx.font = '13px ' + POL; let xx = m + ctx.measureText('lu, de b₀ à b' + SUB[u.nd - 1] + ' :').width + 10;
      dl.forEach((b, i) => { const faux = b !== u.bits[1 + i]; txt(ctx, String(b), xx, y, faux ? C.accent : C.ink, 'left', compact ? 13 : 15, true, true); xx += compact ? 13 : 18; });
      y += lh;
      const rb = dl.slice().reverse().join(''), rbg = rb.length === 8 ? rb.slice(0, 4) + ' ' + rb.slice(4) : rb.slice(0, 3) + ' ' + rb.slice(3);
      txt(ctx, 'poids fort à gauche : ' + rbg + ' = 0x' + hex2(recu) + ' = ' + recu + ', ' + car(recu), m, y, recu === u.c ? C.ink : C.accent, 'left', 13, true); y += lh;
      const ctrl = (u.par === 'N' ? 'pas de parité' : 'parité lue ' + pl + (parOK ? ' : cohérente' : ' : incohérente, erreur détectée')) + ' ; stop lu ' + lect[u.ks].v + (stopOK ? ' : correct' : ' : erreur de format');
      y = para(ctx, ctrl, m, y, W - 2 * m, parOK && stopOK ? C.ink : C.accent, 13, false, lh);
      const ks = u.ks + 0.5, lim = 1 / (2 * ks);
      if(y < H - 10) y = para(ctx, 'Bandes : durées de bit de l\'horloge du récepteur, recalée sur le front du start ; points : instants de lecture, verts dans le bon bit, rouges dans le voisin.', m, y, W - 2 * m, C.muted, 12, false, 16, H - 8) + 4;
      if(y < H - 10) para(ctx, 'Le stop est lu ' + nb(ks, 1) + ' durées de bit après le front du start : avec l\'écart ε, la lecture se décale de ' + nb(ks, 1) + ' |ε| = ' + nb(ks * Math.abs(eps), 2) + ' durée de bit ; elle doit rester sous ½, d\'où |ε| < ' + pct(lim, 1) + '.', m, y, W - 2 * m, C.muted, compact ? 12 : 13, false, compact ? 16 : 18, H - 8);
      // badge et mesures
      if(!stopOK) badge('Erreur de format : le stop est lu à 0, le caractère est rejeté', 'critique');
      else if(!parOK) badge('Erreur de parité détectée : le caractère est rejeté', 'critique');
      else if(recu !== u.c) badge('Erreur non détectée : le récepteur accepte ' + car(recu) + ' au lieu de ' + car(u.c), 'critique');
      else if(decale) badge('Caractère juste par chance : une lecture est tombée dans le bit voisin', 'critique');
      else badge('Caractère reçu correctement : chaque bit est lu dans sa propre durée');
      const ne = P.err > 0 ? u.noms[P.err] : '';
      $('err-val').textContent = P.err > 0 ? (ne === 'P' ? 'parité' : ne) : 'aucun';
      info([
        ['Durée d\'un bit T_b = 1/D', duree(Tb)],
        ['Bits par caractère', L + ', dont ' + u.nd + ' de données : η = ' + pct(u.nd / L)],
        ['Durée d\'un caractère', duree(L * Tb) + ', soit ' + nb(D / L, 0) + ' caractères/s au plus'],
        ['Tolérance sur les horloges', '|ε| < 1/' + (2 * ks) + ' ≈ ' + pct(lim, 1) + ' (écart réglé : ' + nb(P.eps, 1) + NBSP + '%)'],
        ['Caractère reçu', '0x' + hex2(recu) + ' ' + car(recu) + (!stopOK || !parOK ? ' : rejeté' : recu === u.c ? ' : correct' : ' : faux, accepté')]
      ]);
      dessiner.etat = { mode, recu, parOK, stopOK, decale };
    }

    /* ---------- Débit utile et taux d'occupation ---------- */
    const PROTOS = { uart: 'UART 8N1', modbus: 'Modbus RTU', can: 'CAN', eth: 'Ethernet' };
    const DEBIT_TYPE = { uart: 4, modbus: 1, can: 8, eth: 10 };
    function message(p, nu){
      if(p === 'uart') return { nt: 10 * nu, utile: 8 * nu, silence: 0, txt: nu + ' caractère' + (nu > 1 ? 's' : '') + ' de 10 bits (start, 8 données, stop)', trames: nu };
      if(p === 'modbus') return { nt: 11 * (13 + nu) + 77, utile: 8 * nu, silence: 77, txt: 'requête de 8 octets et réponse de ' + (5 + nu) + ' octets, à 11 bits par octet, suivies chacune de 3,5 caractères de silence', trames: 2 };
      if(p === 'can'){ const k = Math.max(1, Math.ceil(nu / 8)); return { nt: 47 * k + 8 * nu, utile: 8 * nu, silence: 3 * k, txt: k + ' trame' + (k > 1 ? 's' : '') + ' de 47 + 8k bits (k octets de données, 8 au plus par trame)', trames: k }; }
      const k = Math.max(1, Math.ceil(nu / 1500)), dat = Math.max(46 * k, nu);
      return { nt: 8 * (38 * k + dat), utile: 8 * nu, silence: 96 * k, txt: k + ' trame' + (k > 1 ? 's' : '') + ' : préambule 8, en-tête 14, données ' + (nu < 46 ? nu + ' + ' + (46 - nu) + ' de bourrage' : nu) + ', FCS 4 et silence 12 octets', trames: k };
    }
    function modeDebit(T){
      const { ctx, W, H, C } = T, compact = W < 520, m = compact ? 10 : 16, larg = W - 2 * m;
      const D = DEBITS[P.Di], M = message(P.proto, P.nu), tt = M.nt / D, Te = P.Te / 1000, teTxt = nb(P.Te, 0) + NBSP + 'ms', tot = P.nm * tt, U = P.nm * M.nt / (D * Te), eta = M.utile / M.nt;
      let y = compact ? 16 : 20;
      y = para(ctx, PROTOS[P.proto] + ' à ' + debitTxt(D) + ' : ' + P.nm + ' message' + (P.nm > 1 ? 's' : '') + ' de ' + P.nu + ' octet' + (P.nu > 1 ? 's' : '') + ' utile' + (P.nu > 1 ? 's' : '') + ' par période de ' + nb(P.Te, 0) + NBSP + 'ms', m, y, larg, C.ink, 14, true, 19);
      y = para(ctx, M.txt, m, y - 1, larg, C.muted, 12, false, 16) + (compact ? 6 : 16);
      // composition d'un message
      txt(ctx, 'un message : ' + nb(M.nt, M.nt % 1 ? 1 : 0) + ' bits', m, y, C.ink, 'left', 13, true); y += 14;
      const parts = [['données utiles', M.utile, T.chap, 0.8], ['service (en-tête, contrôle, start, stop…)', M.nt - M.utile - M.silence, C.accent2, 0.45], ['silence imposé', M.silence, C.muted, 0.3]];
      let x = m; const hb = compact ? 18 : 30;
      parts.forEach(([, n, c, a]) => { const w = larg * n / M.nt; if(w > 0){ ctx.fillStyle = ton(c, a); ctx.fillRect(x, y, w, hb); x += w; } });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(m + 0.5, y + 0.5, larg - 1, hb - 1);
      y += hb + (compact ? 14 : 18);
      x = m;
      parts.forEach(([lib, n, c, a]) => {
        if(!n) return;
        const t = (compact ? lib.split(' (')[0] : lib) + ' : ' + nb(n, n % 1 ? 1 : 0);
        ctx.font = '12px ' + POL; const w = ctx.measureText(t).width + 22;
        if(x + w > m + larg){ x = m; y += 18; }
        ctx.fillStyle = ton(c, a); ctx.fillRect(x, y - 6, 12, 12); txt(ctx, t, x + 16, y, C.ink, 'left', 12);
        x += w + 8;
      });
      y += compact ? 24 : 44;
      // une période
      txt(ctx, 'une période : ' + P.nm + ' × ' + duree(tt) + ' = ' + duree(tot) + ' sur ' + teTxt, m, y, C.ink, 'left', 13, true); y += 14;
      const tmax = Math.max(Te, tot), Xt = t => m + larg * t / tmax, ht = compact ? 22 : 44;
      ctx.fillStyle = ton(C.green, 0.08); ctx.fillRect(m, y, Xt(Te) - m, ht);
      for(let i = 0; i < P.nm; i++){
        const a = Xt(i * tt), z = Xt((i + 1) * tt), dehors = (i + 1) * tt > Te * (1 + 1e-9);
        ctx.fillStyle = dehors ? ton(C.accent, 0.6) : ton(T.chap, i % 2 ? 0.55 : 0.85); ctx.fillRect(a, y, Math.max(1, z - a), ht);
      }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Xt(Te), y - 6); ctx.lineTo(Xt(Te), y + ht + 6); ctx.stroke();
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(m + 0.5, y + 0.5, larg - 1, ht - 1);
      txt(ctx, '0', m, y + ht + 12, C.muted, 'left', 12, false, true);
      txt(ctx, 'fin de période : ' + teTxt, Xt(Te), y + ht + 12, C.ink, Xt(Te) > m + larg - 110 ? 'right' : 'center', 12, true);
      if(tot > Te) txt(ctx, 'déborde de ' + duree(tot - Te), m + larg, y - 10, C.accent, 'right', 12, true);
      y += ht + (compact ? 32 : 50);
      // jauge du taux d'occupation
      txt(ctx, 'taux d\'occupation U = ' + pct(U, U < 0.1 ? 1 : 0), m, y, U > 0.7 ? C.accent : C.ink, 'left', 13, true); y += 14;
      const umax = Math.max(1, U * 1.05), Xu = v => m + larg * v / umax, hu = compact ? 16 : 28;
      [[0, 0.5, C.green, 0.2], [0.5, 0.7, C.amber, 0.25], [0.7, 1, C.accent, 0.2], [1, umax, C.accent, 0.4]].forEach(([a, b, c, al]) => { if(b > a){ ctx.fillStyle = ton(c, al); ctx.fillRect(Xu(a), y, Xu(b) - Xu(a), hu); } });
      ctx.fillStyle = U > 1 ? C.accent : T.chap; ctx.fillRect(m, y + hu / 2 - hu / 4, Math.max(2, Xu(Math.min(U, umax)) - m), hu / 2);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(m + 0.5, y + 0.5, larg - 1, hu - 1);
      [0.5, 0.7, 1].forEach(v => { if(Xu(v) <= m + larg - 10 || v === 1) txt(ctx, pct(v), Xu(v), y + hu + 11, C.muted, v === 1 && Xu(v) > m + larg - 20 ? 'right' : 'center', 12, false, true); });
      y += hu + (compact ? 30 : 44);
      if(y < H - 10) para(ctx, 'Le support doit écouler les ' + nb(P.nm * M.nt, 0) + ' bits de la période : U = ' + nb(P.nm * M.nt, 0) + ' / (' + debitTxt(D) + ' × ' + teTxt + '). On vise U sous 50 à 70 % pour absorber les répétitions et les attentes d\'accès.', m, y, larg, C.muted, compact ? 12 : 13, false, compact ? 16 : 18, H - 8);
      if(U > 1) badge('Impossible : les messages d\'une période ne tiennent pas dans T_e', 'critique');
      else if(U > 0.7) badge('Support trop chargé : aucune marge pour les répétitions', 'critique');
      else if(U > 0.5) badge('À la limite : marge réduite pour les répétitions et les attentes');
      else badge('Occupation raisonnable : marge confortable');
      info([
        ['Bits transmis par message n_t', nb(M.nt, M.nt % 1 ? 1 : 0) + (P.proto === 'modbus' ? ' (requête et réponse)' : '')],
        ['Efficacité η = n_u/n_t', pct(eta)],
        ['Durée d\'un message n_t/D', duree(tt)],
        ['Taux d\'occupation U', pct(U, U < 0.1 ? 1 : 0)],
        ['Débit utile des messages', debitTxt(P.nm * M.utile / Te) + ' (η D = ' + debitTxt(eta * D) + ' en continu)']
      ]);
      dessiner.etat = { mode, nt: M.nt, U };
    }

    /* ---------- Multiplexage temporel synchrone ---------- */
    function modeTemporel(T){
      const { ctx, W, H, C } = T, compact = W < 520, m = compact ? 10 : 16, larg = W - 2 * m;
      const Nv = P.Nv, ns = P.ns, N = Nv + ns, n = P.nbit, Tc = 1 / (P.fe * 1000), Tit = Tc / N, D = N * n / Tc, Di = n / Tc, ok = D <= P.Ds * 1000 + 1e-6;
      // place des intervalles de service : le premier en tête, les autres répartis (MIC : IT 0 et IT 16)
      const serv = new Set(); for(let s = 0; s < ns; s++) serv.add(Math.round(s * N / ns));
      const voieIT = []; let v = 0; for(let i = 0; i < N; i++) voieIT.push(serv.has(i) ? -1 : ++v);
      const itVoie = k => voieIT.indexOf(k);
      const COUL = [T.chap, C.accent, C.accent2];
      let y = compact ? 16 : 20;
      y = para(ctx, Nv + ' voie' + (Nv > 1 ? 's' : '') + (ns ? ' + ' + ns + ' intervalle' + (ns > 1 ? 's' : '') + ' de service' : '') + ', ' + n + ' bit' + (n > 1 ? 's' : '') + ' par intervalle, ' + nb(P.fe * 1000, 0) + ' trames par seconde', m, y, larg, C.ink, 14, true, 19);
      // signaux des voies 1 à 3 et leurs échantillons, sur 4 trames
      const nT = 4, sig = (k, t) => 0.82 * Math.sin(2 * Math.PI * t / ((2.7 + 1.3 * k) * Tc) + 1.1 * k);
      const g = { x: m + (compact ? 6 : 10), y: y + 18, l: larg - (compact ? 10 : 18), h: compact ? 96 : 150 };
      const G = I.graphe(T, g, { xmin: 0, xmax: nT * Tc, ymin: -1, ymax: 1, nx: nT, ny: 2, fmtX: t => t ? duree(t) : '0', fmtY: null, titreY: 'voies 1 à 3 et leurs échantillons (un par trame)' });
      for(let k = 0; k < Math.min(3, Nv); k++){
        ctx.strokeStyle = COUL[k]; ctx.lineWidth = 2; ctx.beginPath();
        for(let i = 0; i <= 240; i++){ const t = nT * Tc * i / 240, py = G.Y(sig(k, t)); i ? ctx.lineTo(G.X(t), py) : ctx.moveTo(G.X(t), py); }
        ctx.stroke();
      }
      // trame multiplexée sous le graphe, même axe des temps
      const yM = g.y + g.h + (compact ? 40 : 46), hM = compact ? 16 : 20;
      for(let q = 0; q < nT; q++) for(let i = 0; i < N; i++){
        const a = G.X(q * Tc + i * Tit), z = G.X(q * Tc + (i + 1) * Tit), vo = voieIT[i];
        ctx.fillStyle = vo < 0 ? ton(C.muted, 0.55) : vo <= 3 ? COUL[vo - 1] : ton(C.ink, 0.1);
        ctx.fillRect(a, yM, Math.max(0.6, z - a - (z - a > 3 ? 0.6 : 0)), hM);
      }
      for(let q = 0; q <= nT; q++){ ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(G.X(q * Tc), yM - 3); ctx.lineTo(G.X(q * Tc), yM + hM + 3); ctx.stroke(); }
      for(let k = 0; k < Math.min(3, Nv); k++){
        const it = itVoie(k + 1);
        for(let q = 0; q < nT; q++){
          const t = q * Tc + it * Tit, x = G.X(t), yy = G.Y(sig(k, t));
          ctx.strokeStyle = ton(COUL[k], 0.6); ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yM); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = COUL[k]; ctx.beginPath(); ctx.arc(x, yy, 4, 0, 2 * Math.PI); ctx.fill();
        }
      }
      // légende sur fond de page : les pointillés des échantillons passent derrière
      const lgM = 'support : trames successives de ' + duree(Tc); ctx.font = '12px ' + POL;
      ctx.fillStyle = C.paper; ctx.fillRect(m - 2, yM - 18, ctx.measureText(lgM).width + 6, 16);
      txt(ctx, lgM, m, yM - 10, C.muted, 'left', 12);
      // une trame détaillée
      let yZ = yM + hM + (compact ? 26 : 34);
      txt(ctx, 'une trame : ' + N + ' intervalles de ' + duree(Tit), m, yZ, C.ink, 'left', 13, true);
      yZ += 12;
      const lz = larg / N, hz = compact ? 20 : 24;
      for(let i = 0; i < N; i++){
        const vo = voieIT[i], x = m + i * lz;
        ctx.fillStyle = vo < 0 ? ton(C.muted, 0.45) : vo <= 3 ? ton(COUL[vo - 1], 0.85) : ton(C.ink, 0.08); ctx.fillRect(x, yZ, lz - (lz > 4 ? 1 : 0), hz);
        const lab = vo < 0 ? 'S' : String(vo);
        if(lz >= (lab.length > 1 ? 17 : 11)) txt(ctx, lab, x + lz / 2, yZ + hz / 2, vo > 0 && vo <= 3 ? C.paper : C.ink, 'center', 12, true);
      }
      const yL = para(ctx, 'S : intervalle de service (synchronisation, signalisation)' + (lz < 11 ? ' ; voies 1, 2, 3 en couleur' : ''), m, yZ + hz + 12, larg, C.muted, 12, false, 16);
      // l'intervalle de la voie 1 : son échantillon codé sur n bits
      let yI = yL + (compact ? 6 : 14);
      if(Nv >= 1 && yI + 30 < H){
        const s1 = sig(0, itVoie(1) * Tit), code = Math.round((s1 + 1) / 2 * (Math.pow(2, n) - 1)), bits = bitsDe(code, n);
        txt(ctx, 'intervalle de la voie 1, trame 1 : échantillon codé sur ' + n + ' bit' + (n > 1 ? 's' : '') + (compact ? '' : ', émis en ' + duree(Tit)), m, yI, C.ink, 'left', 13, true);
        yI += 12;
        const lb = Math.min(28, (larg - (compact ? 70 : 110)) / n);
        bits.forEach((b, i) => { ctx.fillStyle = ton(T.chap, b ? 0.75 : 0.15); ctx.fillRect(m + i * lb, yI, lb - 2, 22); txt(ctx, String(b), m + i * lb + (lb - 2) / 2, yI + 11, b ? C.paper : C.ink, 'center', 13, true, true); });
        txt(ctx, '= ' + nb(code, 0) + ' sur ' + nb(Math.pow(2, n) - 1, 0), m + n * lb + 8, yI + 11, C.ink, 'left', 13);
      }
      if(ok) badge('Le support écoule la trame : D = ' + nb(D / 1000, 0) + ' kbit/s, au plus ' + nb(P.Ds, 0) + ' kbit/s permis');
      else badge('Débit insuffisant : le support ne permet que ' + Math.max(0, Math.floor(P.Ds * 1000 * Tc / n) - ns) + ' voies avec ' + ns + ' intervalle' + (ns > 1 ? 's' : '') + ' de service', 'critique');
      info([
        ['Durée d\'une trame T_c', duree(Tc)],
        ['Débit d\'une voie D_i = n/T_c', debitTxt(Di)],
        ['Débit du multiplex D = N n/T_c', nb(D / 1000, D % 1000 ? 1 : 0) + NBSP + 'kbit/s (N = ' + N + ')'],
        ['Durée d\'un intervalle ; d\'un bit', duree(Tit) + ' ; ' + duree(Tit / n)],
        ['Part du débit pour les voies', Nv + '/' + N + ' = ' + pct(Nv / N)]
      ]);
      dessiner.etat = { mode, D, ok };
    }

    /* ---------- Multiplexage fréquentiel ---------- */
    function modeFrequentiel(T){
      const { ctx, W, H, C } = T, compact = W < 520, m = compact ? 10 : 16, larg = W - 2 * m;
      const N = P.Nf, b = P.bw, g = P.g, B = P.B, f0 = 1000, besoin = N * b + (N - 1) * g, nmax = Math.max(0, Math.floor((B + g) / (b + g))), ok = besoin <= B;
      let y = compact ? 16 : 20;
      y = para(ctx, N + ' voie' + (N > 1 ? 's' : '') + ' de ' + nb(b, 0) + NBSP + 'kHz, gardes de ' + nb(g, 0) + NBSP + 'kHz, dans la bande de ' + nb(f0, 0) + ' à ' + nb(f0 + B, 0) + NBSP + 'kHz', m, y, larg, C.ink, 14, true, 19);
      const span = Math.max(B, besoin), fa = f0 - 0.06 * span, fz = f0 + 1.06 * span;
      const gr = { x: m + (compact ? 6 : 10), y: y + 22, l: larg - (compact ? 10 : 18), h: compact ? 150 : 220 };
      const G = I.graphe(T, gr, { xmin: fa, xmax: fz, ymin: 0, ymax: 1.35, nx: 1, ny: 1, fmtX: null, fmtY: null, titreY: 'spectre sur le support (allure)', titreX: 'f (kHz)' });
      // graduations rondes : pas de 50, 100, 200, 250 ou 500 kHz selon la largeur affichée
      const pas = [50, 100, 200, 250, 500, 1000].find(p => (fz - fa) / p <= (compact ? 4 : 7)) || 1000;
      ctx.font = '12px ' + MONO; ctx.textBaseline = 'top';
      for(let v = Math.ceil(fa / pas) * pas; v <= fz; v += pas){ const px = G.X(v); ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, gr.y); ctx.lineTo(px, gr.y + gr.h); ctx.stroke(); ctx.fillStyle = C.muted; ctx.textAlign = px < gr.x + 20 ? 'left' : px > gr.x + gr.l - 20 ? 'right' : 'center'; ctx.fillText(nb(v, 0), px, gr.y + gr.h + 4); }
      ctx.fillStyle = ton(C.green, 0.12); ctx.fillRect(G.X(f0), gr.y, G.X(f0 + B) - G.X(f0), gr.h);
      ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
      [f0, f0 + B].forEach(fq => { ctx.beginPath(); ctx.moveTo(G.X(fq), gr.y); ctx.lineTo(G.X(fq), gr.y + gr.h); ctx.stroke(); });
      ctx.setLineDash([]);
      txt(ctx, 'bande du support', (G.X(f0) + G.X(f0 + B)) / 2, gr.y + 12, C.green, 'center', 12, true);
      for(let i = 0; i < N; i++){
        const fp = f0 + b / 2 + i * (b + g), a = fp - b / 2, z = fp + b / 2, dehors = z > f0 + B + 1e-9, c = dehors ? C.accent : (i % 2 ? C.accent2 : T.chap), fl = 0.08 * b;
        ctx.fillStyle = ton(c, dehors ? 0.3 : 0.35); ctx.strokeStyle = c; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(G.X(a), G.Y(0)); ctx.lineTo(G.X(a + fl), G.Y(0.85)); ctx.lineTo(G.X(z - fl), G.Y(0.85)); ctx.lineTo(G.X(z), G.Y(0)); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(G.X(fp), G.Y(0)); ctx.lineTo(G.X(fp), G.Y(1.08)); ctx.stroke();
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(fp), G.Y(1.08), 3, 0, 2 * Math.PI); ctx.fill();
        if(G.X(z) - G.X(a) >= 14) txt(ctx, String(i + 1), G.X(fp), G.Y(0.42), C.ink, 'center', 13, true);
      }
      const premier = Math.floor((B - b) / (b + g)) + 1;
      if(premier < N){ const xa = G.X(f0 + premier * (b + g)), xz = G.X(f0 + N * b + (N - 1) * g); ctx.font = '600 12px ' + POL; txt(ctx, 'hors bande', Math.min((xa + xz) / 2, gr.x + gr.l - ctx.measureText('hors bande').width / 2 - 4), G.Y(1.24), C.accent, 'center', 12, true); }
      // cotes b et g sur les premières voies
      const cote = (a, z, yy, t) => { const xa = G.X(a), xz = G.X(z); if(xz - xa < 10) return; ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xa, yy); ctx.lineTo(xz, yy); ctx.moveTo(xa, yy - 4); ctx.lineTo(xa, yy + 4); ctx.moveTo(xz, yy - 4); ctx.lineTo(xz, yy + 4); ctx.stroke(); txt(ctx, t, (xa + xz) / 2, yy - 9, C.ink, 'center', 12, true); };
      cote(f0, f0 + b, G.Y(1.2), 'b');
      if(N > 1 && g > 0) cote(f0 + b, f0 + b + g, G.Y(0.62), 'g');
      txt(ctx, 'points : une porteuse par voie, tous les b + g = ' + nb(b + g, 0) + NBSP + 'kHz', m, gr.y + gr.h + (compact ? 34 : 38), C.muted, 'left', 12);
      // comparaison des bandes
      let yc = gr.y + gr.h + (compact ? 58 : 66);
      const mx = Math.max(B, besoin), Xc = v => m + (larg - (compact ? 0 : 0)) * v / mx, hc = compact ? 16 : 18;
      [['bande nécessaire N b + (N − 1) g = ' + nb(besoin, 0) + NBSP + 'kHz', besoin, ok ? T.chap : C.accent], ['bande du support B = ' + nb(B, 0) + NBSP + 'kHz', B, C.green]].forEach(([t, v, c]) => {
        if(yc + hc > H - 4) return;
        txt(ctx, t, m, yc, C.ink, 'left', 13, true); yc += 12;
        ctx.fillStyle = ton(c, 0.55); ctx.fillRect(m, yc, Xc(v) - m, hc); yc += hc + (compact ? 18 : 22);
      });
      if(ok) badge('Les ' + N + ' voies tiennent dans la bande : il reste ' + nb(B - besoin, 0) + ' kHz');
      else badge('Bande insuffisante : ' + nmax + ' voie' + (nmax > 1 ? 's' : '') + ' au plus avec ces largeurs et ces gardes', 'critique');
      info([
        ['Bande nécessaire N b + (N − 1) g', nb(besoin, 0) + NBSP + 'kHz'],
        ['Bande du support B', nb(B, 0) + NBSP + 'kHz'],
        ['Nombre maximal de voies', nmax + ' (plus grand N tel que N b + (N − 1) g ≤ B)'],
        ['Porteuses f_p', nb(f0 + b / 2, 0) + NBSP + 'kHz, puis tous les ' + nb(b + g, 0) + NBSP + 'kHz'],
        ['Part de la bande occupée par les voies', pct(Math.min(N * b, B) / B)]
      ]);
      dessiner.etat = { mode, besoin, ok, nmax };
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      if(mode !== 'trame') zones = [];
      if(mode === 'trame') modeTrame(T);
      else if(mode === 'serie') modeSerie(T);
      else if(mode === 'debit') modeDebit(T);
      else if(mode === 'temporel') modeTemporel(T);
      else modeFrequentiel(T);
    }
    window.drawRes = dessiner;

    // exemple de trame : bornes des curseurs « champ » et « bit altéré », champ par défaut
    function exemple(){ const e = EX[$('ex').value] || EX.mbr; poser('champ', e.defaut, e.champs.length); poser('err', 0, e.pos.length); }
    document.querySelectorAll('#rsx-simu [data-rsx-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.rsxMode; survol = -1; canvas.style.cursor = '';
      document.querySelectorAll('#rsx-simu [data-rsx-mode]').forEach(x => x.classList.toggle('active', x === b));
      if(mode === 'trame') exemple(); else if(mode === 'serie') poser('err', 0, trameUARTlongueur() - 1);
      dessiner();
    }));
    function trameUARTlongueur(){ const f = $('fmt').value; return 1 + (+f[0]) + (f[1] !== 'N' ? 1 : 0) + (+f[2]); }
    $('ex').addEventListener('change', exemple);
    $('fmt').addEventListener('change', () => poser('err', 0, trameUARTlongueur() - 1));
    $('proto').addEventListener('change', () => poser('Di', DEBIT_TYPE[$('proto').value]));
    document.querySelectorAll('#rsx-simu .sim-controls input, #rsx-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    // survol et clic sur les champs de la trame
    const pointeur = ev => { const r = canvas.getBoundingClientRect(); const x = ev.clientX - r.left, y = ev.clientY - r.top, z = zones.find(z => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h); return z ? z.i : -1; };
    canvas.addEventListener('pointermove', ev => {
      if(mode !== 'trame') return;
      const i = pointeur(ev);
      canvas.style.cursor = i >= 0 ? 'pointer' : '';
      if(ev.pointerType === 'mouse' && i !== survol){ survol = i; dessiner(); }
    });
    canvas.addEventListener('pointerleave', () => { if(survol !== -1){ survol = -1; canvas.style.cursor = ''; dessiner(); } });
    canvas.addEventListener('click', ev => {
      if(mode !== 'trame') return;
      const i = pointeur(ev);
      if(i >= 0){ poser('champ', i + 1); survol = -1; dessiner(); }
    });
    lire();
  })();
})();
