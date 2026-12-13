# Rapport — régénération 1A : ondes (Propagation d'un signal et interférences), lot PC-2

Base : commit 25d3560. Inventaire programme ↔ chapitre : `docs/programme-ptsi/physique-chimie/ondes.md`
(partie 1.6 du programme de physique-chimie PTSI 2021).

**Cours (§1 à §8 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : les huit capacités de la partie 1.6, dans l'ordre du programme,
  avec leurs § ; les battements rejoignent la liste du hors-programme.
- §1 : signal électrique dans un câble coaxial (tableau et paragraphe : retard dans un circuit, lien avec
  l'ARQS, \(\lambda=200\ \text{km}\) à 1 kHz) ; onde électromagnétique : champs \(E\) et \(B\). Unités du
  tableau des célérités passées dans l'en-tête (le tableau ne défile plus au téléphone).
- §7 : nouveau schéma (GBF, deux sources, trajets \(r_1\), \(r_2\), \(\delta\), \(\Delta\varphi\)).
- §8 : « Visualiser et caractériser des interférences en TP » (cuve à ondes, ultrasons : protocole,
  preuves, exemple chiffré d'un relevé, lien vers le simulateur).
- **§9 nouveau** « Des ondes mécaniques à la lumière » : chemin optique, \(\Delta\varphi=2\pi\delta/\lambda_0\),
  formule de Fresnel reliée à \(A^2\) du §6, cohérence (diviser l'onde d'une source unique), trous d'Young
  en bref avec renvoi à « Optique ondulatoire » (pas de doublon du calcul de \(\delta\)), tableau
  ultrasons ↔ lumière, exemple chiffré (intensités inégales, montage plongé dans l'eau).
- Hors programme : l'ancienne méthode 10 (modes propres) est passée dans « Pour aller plus loin » du cours,
  avec le piège sur les décibels.
- Formules coupées (`aligned`, formules en ligne scindées) : plus aucune formule qui défile, ni sur
  ordinateur ni au téléphone.

**Erreurs corrigées**

- Exercice « Concours PT », C1 : `<div class=\"formula\">` (guillemets échappés), la formule perdait son cadre.
- Cartes 5, 6, 15, 20, 21 : rendu fautif (« 20°C » en italique, unités en fractions, « (+fréquence) »
  en formule, « 2nπ(n entier) ») ; réécrites en `\( … \)`, progression conservée.
- Simulateur : la note annonçait les battements « au §6 » et l'effet Doppler « en 2ᵉ année » (aucun des deux
  n'y est) ; mode « Onde stationnaire » : à l'instant affiché (\(T/4\)), ondes incidente et réfléchie
  confondues (une courbe de la légende invisible), et la légende masquait un ventre.
- §7, exemple : \(\delta/\lambda=0{,}578\) n'est pas « très proche » de ½ (« assez proche »).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Méthodes | 10 (dont 1 hors programme) | 10 | méthode 10 nouvelle (interférences en TP) ; méthode 8 étendue à la lumière ; « Pièges classiques » en fin |
| Exercices | 12 (dont 5 hors programme) | 12 (dont 3 hors programme) | nouveaux : 02 « câble coaxial », 07 « relevé de TP d'ultrasons » ; hors programme regroupés en 09 (décibels, Doppler) et 10 (modes propres) ; Concours PT en dernier |
| Cartes | 38 | 45 | 7 ajoutées en fin ; 5 retouchées sur place ; `migration.js` : 38/38 états conservés |

**Simulateur `drawWave`** (`chapitres/interactif/ondes.js`, panneau `ond-simu`, `#ond-canvas{ --h:520px; }`
au lieu de 460 px)

- Mode nouveau « Interférences » (en 2ᵉ position) : deux émetteurs à 40 kHz, récepteur déplacé sur une règle
  à la distance \(D\) (réglages \(a\), \(D\), \(x\), \(A_2/A_1\), sources en opposition) ; amplitude reçue le
  long de la règle (différence de marche exacte, repère de l'interfrange), construction de Fresnel en \(M\),
  signaux \(s_1\), \(s_2\) et leur somme ; badge (constructives, destructives, intermédiaires) et 5 mesures.
- Six cas en tout : onde progressive, interférences, milieu dispersif ; hors programme annoncé : battements,
  onde stationnaire, Doppler. Graduations rondes (temps, \(\lambda_0\)), étiquettes sur fond papier,
  libellés courts au téléphone, légende horizontale sous la corde.
- Vérifié sur ordinateur et téléphone, en clair et en sombre, chaque cas avec plusieurs réglages.

**Fiche** : `fiches/src/ondes.html`, `data-annee="1"`, 2 pages (essentiel : 4 cadres de formules ; §1 à §9,
trois méthodes, pièges). Composition `--apercu` : ✓, pages regardées.

**Contrôles**

- `chapitres.js` : OK ; `validate.py` : seuls restent les messages sur les fiches (registre non régénéré).
- `check_js` : 0 bloc en erreur ; `node --check chapitres/interactif/ondes.js` : OK.
- Suites `site --chapitres=ondes` (15 contrôles) et `mobile --chapitres=ondes` (16) : TOUT EST OK.
- Suite `interactions --chapitres=ondes`, lancée seule avant la consigne de ne plus la lancer : TOUT EST OK
  (48 contrôles, simulateurs à la demande compris). Un premier essai, coupé par mon délai de 10 min, avait
  signalé un décalage de 13 px sur le chapitre `ev` (non modifié) : effet de la charge, absent au second passage.
- Aperçus ordinateur et téléphone : ✓ aucun problème, aucun avertissement ; captures regardées.

**Points d'attention**

- Au téléphone, les figures fixes du cours (dont le nouveau schéma du §7) défilent en largeur pour garder
  des libellés de 12 px, comme partout dans le site.
- La différence de chemin optique des trous d'Young est « établie » dans `optiqued` : le §9 y renvoie.
