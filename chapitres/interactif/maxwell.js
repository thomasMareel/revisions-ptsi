/* ===== Équations de Maxwell et ARQS, 2ᵉ année (maxwell, préfixe mxw) =====
   Schéma interactif du cours (§10) : condensateur en charge, contour d'Ampère et surface qui s'appuie sur
   lui (disque traversé par le fil, « sac » qui passe entre les armatures, disque entre les armatures) :
   courant de conduction et flux du courant de déplacement, toujours de somme égale à la circulation de B
   divisée par μ₀. Socle : chapitres/interactif/commun.js. docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;

  I.figure('mxw-condo', {
    titre: 'Condensateur en charge : courant de conduction, courant de déplacement et contour d\'Ampère',
    vue: [560, 360], vueEtroite: [360, 360],
    troisD: { az: -28, el: 20, f: 105, fEtroit: 70 },
    reglages: [
      { id: 'cas', lib: 'Contour et surface', type: 'choix', options: [['fd', 'autour du fil, disque'], ['fs', 'autour du fil, « sac »'], ['ad', 'entre les armatures']], val: 'fs' },
      { id: 'r', lib: 'Rayon r du contour', min: 0.3, max: 1.3, pas: 0.05, val: 1, fmt: v => nb(v, 2) + ' R' }
    ],
    dessiner(f){
      const { P } = f, R = 0.8, e = 0.15, r = P.r * R, prims = [];
      const autourFil = P.cas !== 'ad', yc = autourFil ? -0.95 : 0;
      const cercle = (y, rr, n) => { const p = []; for(let i = 0; i <= (n || 72); i++){ const a = TAU * i / (n || 72); p.push([rr * Math.cos(a), y, -rr * Math.sin(a)]); } return p; };
      // armatures (disques de rayon R en y = ±e) : charges +q en bas (le courant y arrive), −q en haut
      [[-e, 'accent', '+q'], [e, 'accent2', '−q']].forEach(([y, c, t]) => {
        prims.push({ k: 'poly', pts: cercle(y, R, 48), c: 'ink', a: 0.14 });
        prims.push({ k: 'ligne', pts: cercle(y, R, 48), c: 'ink', l: 1.4 });
        prims.push({ k: 'txt', p: [R + 0.08, y + (y < 0 ? -0.08 : 0.1), 0], t: t, c, gras: true });
      });
      // fils : courant i vers le haut
      prims.push({ k: 'seg', a: [0, -1.7, 0], b: [0, -e, 0], c: 'amber', l: 3 }, { k: 'seg', a: [0, e, 0], b: [0, 1.7, 0], c: 'amber', l: 3 });
      prims.push({ k: 'seg', a: [0, -1.55, 0], b: [0, -1.2, 0], c: 'amber', l: 3, fleche: true, tete: 10, dz: 0.2 }, { k: 'seg', a: [0, 1.2, 0], b: [0, 1.55, 0], c: 'amber', l: 3, fleche: true, tete: 10, dz: 0.2 });
      prims.push({ k: 'txt', p: [0.08, -1.4, 0], t: 'i', c: 'amber', it: true, gras: true });
      // champ E (croissant) entre les armatures, porteur du courant de déplacement j_D = ε₀ ∂E/∂t
      for(const x of [-0.55, -0.2, 0.2, 0.55]) for(const z of [-0.35, 0.35]) prims.push({ k: 'seg', a: [x, -e + 0.02, z], b: [x, e - 0.02, z], c: 'accent', l: 1.6, fleche: true, tete: 6 });
      // surface qui s'appuie sur le contour
      if(P.cas === 'fd' || P.cas === 'ad') prims.push({ k: 'poly', pts: cercle(yc, r, 72), c: 'green', a: 0.16 });
      else {
        // « sac » : du contour, il s'évase sous l'armature, remonte autour d'elle et se ferme entre les armatures
        const rm = Math.max(r, R + 0.15), ya = -e - 0.25;
        const pro = [[r, yc], [rm, ya], [rm, 0], [0, 0]];
        for(let s = 0; s < 3; s++){
          const [r1, y1] = pro[s], [r2, y2] = pro[s + 1];
          for(let i = 0; i < 24; i++){
            const a1 = TAU * i / 24, a2 = TAU * (i + 1) / 24, c1 = Math.cos(a1), s1 = -Math.sin(a1), c2 = Math.cos(a2), s2 = -Math.sin(a2);
            prims.push({ k: 'poly', pts: [[r1 * c1, y1, r1 * s1], [r1 * c2, y1, r1 * s2], [r2 * c2, y2, r2 * s2], [r2 * c1, y2, r2 * s1]], c: 'green', a: 0.07 });
          }
        }
        prims.push({ k: 'ligne', pts: cercle(0, rm, 72), c: 'green', l: 1, tiret: '3 3' }, { k: 'ligne', pts: cercle(ya, rm, 72), c: 'green', l: 1, tiret: '3 3' });
      }
      // contour orienté (sens direct autour de +y) et champ B orthoradial
      prims.push({ k: 'ligne', pts: cercle(yc, r, 96), c: 'ink', l: 1.8, tiret: '5 3' });
      prims.push({ k: 'seg', a: [r, yc, 0], b: [r, yc, -0.3], c: 'ink', l: 1.8, fleche: true, tete: 8 });
      // flux traversant la surface : conduction et déplacement (en unités de i)
      const Ic = P.cas === 'fd' ? 1 : 0, Id = P.cas === 'fs' ? 1 : P.cas === 'ad' ? Math.min(1, (r * r) / (R * R)) : 0;
      const Bv = (Ic + Id) / (r / R);                                     // B en unités de μ₀ i/(2πR)
      for(let i = 0; i < 12; i++){
        const a = TAU * (i + 0.5) / 12, x = r * Math.cos(a), z = -r * Math.sin(a), L = Math.min(0.5, 0.3 * Bv);
        if(L > 0.02) prims.push({ k: 'seg', a: [x, yc, z], b: [x - Math.sin(a) * L, yc, z - Math.cos(a) * L], c: 'chap', l: 1.8, fleche: true, tete: 7 });
      }
      prims.push({ k: 'txt', p: [r + 0.12, yc + 0.12, 0], t: 'B', c: 'chap', gras: true }, { k: 'txt', p: [-r - 0.1, yc - 0.1, 0], t: 'C', c: 'ink', it: true });
      f.scene(prims);
      const N = f.etroit, x0 = 12;
      I.texte(f.svg, x0, 22, 'conduction ' + nb(Ic, 2) + ' i + déplacement ' + nb(Id, 2) + ' i', { class: 'lab-b' });
      I.texte(f.svg, x0, 40, '∮ B·dl = μ₀ × ' + nb(Ic + Id, 2) + ' i' + (N ? '' : ' : B = ' + nb(Bv, 2) + ' × μ₀i/(2πR) sur le contour'), { class: 'lab-muted' });
      if(P.cas === 'fs') I.texte(f.svg, x0, 58, N ? 'sans courant de déplacement : 0' : 'sans le courant de déplacement, on trouverait 0 : contradiction', { class: 'lab-muted' });
      return {};
    }
  });
})();
