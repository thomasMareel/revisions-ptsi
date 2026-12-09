/* ===== Schéma-blocs et systèmes asservis, 1ʳᵉ année (schblocs, préfixe sb) =====
   Schéma interactif du cours (§3 : réduction pas à pas de deux boucles entrelacées : départ, prélèvement
   déplacé en aval de G₃, boucle intérieure réduite, boucle extérieure réduite). Pas de simulateur pour ce
   chapitre. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;

  const ETAPES = [
    { titre: '1. Deux boucles entrelacées',
      texte: 'La boucle de H₁ (de X₂ au premier comparateur) et celle de H₂ (de S au second) ont en commun le bloc G₂, sans que l\'une contienne l\'autre : la formule de la boucle ne s\'applique à aucune des deux.',
      bas: ['Rien à réduire tel quel : il faut d\'abord séparer les boucles.'] },
    { titre: '2. Déplacer le prélèvement de H₁ en aval de G₃',
      texte: 'La branche prélève S = G₃X₂ au lieu de X₂ : on la divise par G₃ pour qu\'elle transmette le même signal. La boucle de H₂ devient intérieure à celle de H₁/G₃ : les boucles sont imbriquées.',
      bas: ['On réduit maintenant de l\'intérieur vers l\'extérieur.'] },
    { titre: '3. Réduire la boucle intérieure',
      texte: 'Chaîne directe G₂G₃, retour H₂ : la formule de la boucle la remplace par un seul bloc.',
      bas: ['Boucle intérieure : G₂G₃ / (1 + G₂G₃H₂)'] },
    { titre: '4. Réduire la boucle extérieure',
      texte: 'Chaîne directe G₁G₂G₃ / (1 + G₂G₃H₂), retour H₁/G₃ : formule de la boucle, puis on multiplie le numérateur et le dénominateur par 1 + G₂G₃H₂.',
      bas: ['Exemple du cours : G₁ = 4, G₂ = 2/p, G₃ = 1/(1 + 0,5p), H₁ = 0,5, H₂ = 1', 'd\'où S/E = 16 / (p² + 6p + 12).'] }
  ];

  // coupe un texte en lignes d'au plus n signes (mots entiers)
  function couper(txt, n){
    const out = []; let l = '';
    txt.split(' ').forEach(m => {
      if(l && (l + ' ' + m).length > n){ out.push(l); l = m; }
      else l = l ? l + ' ' + m : m;
    });
    if(l) out.push(l);
    return out;
  }

  I.figure('sb-reduction', {
    titre: 'Réduction pas à pas d\'un schéma-blocs à deux boucles entrelacées',
    vue: [540, 300], vueEtroite: [340, 384],
    reglages: [{ id: 'e', lib: 'Étape', type: 'choix', val: 0,
      options: [[0, '1 · Départ'], [1, '2 · Déplacer'], [2, '3 · Intérieure'], [3, '4 · Résultat']] }],
    dessiner(f){
      const { el, texte } = f, N = f.etroit, e = +f.P.e || 0, E = ETAPES[e];
      const svg = f.svg;
      const T = (x, y, t, cls, ancre) => texte(svg, x, y, t, { class: cls || null, 'text-anchor': ancre || null });
      const fl = (pts, cls, mk) => el('polyline', { points: I.pts(pts), class: cls || 'sk-ink', 'marker-end': 'url(#sk-arrow-' + (mk || 'ink') + ')' });
      const pt = (x, y) => el('circle', { cx: x, cy: y, r: 2.6, class: 'fl-ink' });
      const som = (cx, cy, haut, bas) => {
        el('circle', { cx, cy, r: 11, class: 'sk-ink fl-paper' });
        el('line', { x1: cx - 7.7, y1: cy - 7.7, x2: cx + 7.7, y2: cy + 7.7, class: 'sk-ink', style: 'opacity:.45' });
        el('line', { x1: cx - 7.7, y1: cy + 7.7, x2: cx + 7.7, y2: cy - 7.7, class: 'sk-ink', style: 'opacity:.45' });
        T(cx - 16, cy - 8, '+', 'lab-b', 'middle');
        if(haut) T(cx + 10, cy - 14, '−', 'lab-b', 'middle');
        if(bas) T(cx - 9, cy + 27, '−', 'lab-b', 'middle');
      };
      const bloc = (x, ym, w, lib, cls) => {
        el('rect', { x, y: ym - 14, width: w, height: 28, rx: 2, class: (cls || 'sk-ink') + ' fl-paper' });
        T(x + w / 2, ym + 4.5, lib, 'lab-it', 'middle');
      };
      const fraction = (x, ym, w, num, den, cls) => {
        el('rect', { x, y: ym - 24, width: w, height: 48, rx: 2, class: (cls || 'sk-ink') + ' fl-paper' });
        T(x + w / 2, ym - 6, num, 'lab-it', 'middle');
        el('line', { x1: x + 10, y1: ym, x2: x + w - 10, y2: ym, class: 'sk-ink' });
        T(x + w / 2, ym + 17, den, 'lab-it', 'middle');
      };

      // en-tête : titre de l'étape et explication
      let y = 20;
      couper(E.titre, N ? 42 : 72).forEach(l => { T(10, y, l, 'lab-b'); y += 18; });
      couper(E.texte, N ? 46 : 78).forEach(l => { T(10, y, l); y += 17; });

      // positions : ordinateur ou téléphone (gabarit étroit)
      const X = N ? { e: 4, s1: 34, g1: 56, s2: 110, g2: 134, x2: 184, g3: 202, s: 260, fin: 292, w: 32 }
                  : { e: 8, s1: 56, g1: 94, s2: 182, g2: 220, x2: 290, g3: 332, s: 430, fin: 470, w: 40 };
      const ym = N ? 228 : 158, yt = ym - 50, yb = ym + 50;
      const w = X.w;

      // entrée et sortie
      T(X.e, ym - 8, 'E', 'lab-it');
      T(X.fin + 5, ym + 4, 'S', 'lab-it');

      if(e <= 1){
        fl([[X.e + 8, ym], [X.s1 - 12, ym]]);
        som(X.s1, ym, true, false);
        fl([[X.s1 + 11, ym], [X.g1 - 2, ym]]);
        bloc(X.g1, ym, w, 'G₁');
        fl([[X.g1 + w, ym], [X.s2 - 12, ym]]);
        som(X.s2, ym, false, true);
        fl([[X.s2 + 11, ym], [X.g2 - 2, ym]]);
        bloc(X.g2, ym, w, 'G₂', e === 0 ? 'sk-amber' : null);
        fl([[X.g2 + w, ym], [X.g3 - 2, ym]]);
        T(X.x2 + 5, ym + 18, 'X₂', 'lab-it');
        bloc(X.g3, ym, w, 'G₃');
        fl([[X.g3 + w, ym], [X.fin, ym]]);
        // boucle de H₂ (en bas) : de S au second comparateur
        const c2 = (X.s2 + X.s) / 2;
        pt(X.s, ym);
        fl([[X.s, ym], [X.s, yb], [c2 + w / 2 + 2, yb]], 'sk-accent2', 'accent2');
        bloc(c2 - w / 2, yb, w, 'H₂');
        fl([[c2 - w / 2, yb], [X.s2, yb], [X.s2, ym + 13]], 'sk-accent2', 'accent2');
        // boucle de H₁ (en haut)
        const c1 = X.s2, w1 = e === 0 ? w : (N ? 50 : 60), dep = e === 0 ? X.x2 : X.s;
        if(e === 0) pt(X.x2, ym);
        fl([[dep, ym], [dep, yt], [c1 + w1 / 2 + 2, yt]], 'sk-accent', 'accent');
        bloc(c1 - w1 / 2, yt, w1, e === 0 ? 'H₁' : 'H₁/G₃', e === 1 ? 'sk-accent' : null);
        fl([[c1 - w1 / 2, yt], [X.s1, yt], [X.s1, ym - 13]], 'sk-accent', 'accent');
      } else if(e === 2){
        fl([[X.e + 8, ym], [X.s1 - 12, ym]]);
        som(X.s1, ym, true, false);
        fl([[X.s1 + 11, ym], [X.g1 - 2, ym]]);
        bloc(X.g1, ym, w, 'G₁');
        const x0 = X.g1 + w + 12, x1 = N ? 246 : 380;
        fl([[X.g1 + w, ym], [x0 - 2, ym]]);
        fraction(x0, ym, x1 - x0, 'G₂G₃', '1 + G₂G₃H₂', 'sk-accent2');
        fl([[x1, ym], [X.fin, ym]]);
        pt(X.s, ym);
        const w1 = N ? 50 : 60, c1 = (X.s1 + X.s) / 2;
        fl([[X.s, ym], [X.s, yt - 12], [c1 + w1 / 2 + 2, yt - 12]], 'sk-accent', 'accent');
        bloc(c1 - w1 / 2, yt - 12, w1, 'H₁/G₃');
        fl([[c1 - w1 / 2, yt - 12], [X.s1, yt - 12], [X.s1, ym - 13]], 'sk-accent', 'accent');
      } else {
        const x0 = N ? 26 : 70, x1 = N ? 254 : 400;
        fl([[X.e + 8, ym], [x0 - 2, ym]]);
        fraction(x0, ym, x1 - x0, 'G₁G₂G₃', '1 + G₂G₃H₂ + G₁G₂H₁', 'sk-green');
        fl([[x1, ym], [X.fin, ym]]);
      }

      // bas : résultat de l'étape
      y = N ? yb + 46 : yb + 36;
      E.bas.forEach((b, i) => {
        couper(b, N ? 44 : 76).forEach(l => { T(10, y, l, i === E.bas.length - 1 ? 'lab-b' : null); y += 18; });
      });
      return {};
    }
  });
})();
