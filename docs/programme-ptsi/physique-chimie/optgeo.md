### Inventaire du programme : « Optique géométrique — Les bases » (optgeo)

Programme officiel PTSI 2021, physique-chimie, partie 1.1 « Formation des images » (début de la
partie, jusqu'aux conditions de Gauss, et la fibre optique à saut d'indice), son texte introductif
(concept de modèle et limites de validité, approche expérimentale), et les capacités expérimentales
qui s'y rattachent (mesures d'angles et de longueurs d'onde, risque optique).
Base : commit 25d3560 (8 § + « Pour aller plus loin », 10 méthodes, 12 exercices, 26 cartes,
simulateur `drawOg` à 4 cas).

Répartition avec `optique` (« Optique géométrique — Lentilles minces, œil et appareil
photographique ») : lentilles minces, œil, appareil photographique, banc d'optique, focométrie,
réglage d'une lunette à l'infini et d'un collimateur y sont traités (renvoi, pas de doublon). Le
stigmatisme, le miroir plan et les conditions de Gauss restent ici (§5 à §7) : `optique` s'appuie
dessus. Interférences et trous d'Young : « Optique ondulatoire » (`optiqued`).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Modèle de la source ponctuelle monochromatique ; **caractériser une source lumineuse par son spectre** | §1 | 🔶 (spectres décrits, mais ni largeur spectrale ni spectre d'absorption) | Spectre d'absorption (raies de Fraunhofer) ; caractériser une source : nature du spectre, maximum, largeur Δλ₀, quasi-monochromatique si Δλ₀ ≪ λ₀, largeur relative LED / laser ; c = 2,998 × 10⁸ m·s⁻¹ ; simulateur « Spectres » (8 sources). |
| **Relier la longueur d'onde dans le vide et la couleur** | §1, §2 | ✅ | Domaines de couleurs gardés ; simulateur : couleur, fréquence et longueur d'onde dans le verre d'une λ₀ choisie ; cartes. |
| Modèle de l'optique géométrique, rayon lumineux, indice ; **définir le modèle** | §2 | ✅ | Loi de Cauchy n(λ₀) = A + B/λ₀² (fournie) ; carte sur la dispersion. |
| **Indiquer les limites du modèle** ; concept de modèle et domaine de validité (texte introductif) | §2 | 🔶 (diffraction traitée, concept de modèle absent ; une approximation de l'élargissement fausse d'un facteur 2) | Nouvelle sous-partie « Ce qu'est un modèle, et son domaine de validité » (tableau rayons / onde / onde électromagnétique / photons, encadré du domaine de validité) ; exemple corrigé (élargissement 2θD) ; carte. |
| Réflexion, réfraction, **lois de Snell-Descartes** | §3 | ✅ | Décalage d'une lame à faces parallèles mis en formule ; simulateur « Dioptre plan » refait (rayon fléché, angles i₁, i₁′, i₂, graphe i₂(i₁) avec angle limite et zone de réflexion totale) ; carte. |
| **Établir la condition de réflexion totale** | §4 | ✅ | Application « réfractomètre » (n = N sin iℓ) ; exercice 3 enrichi (réfractomètre, incertitude) ; cartes (disque R = h tan iℓ, réfractomètre). |
| Stigmatisme | §5 | ✅ | Calculs vérifiés ; formules coupées pour le téléphone. |
| Miroir plan : **construire l'image d'un objet** | §6 | ✅ | Simulateur « Miroir plan » : objet étendu AB, image A′B′, partie vue, hauteur de miroir utile ; carte (hauteur minimale h/2). |
| **Énoncer les conditions de l'approximation de Gauss et ses conséquences** | §7 | ✅ | Carte d'énoncé ; carte aberration sphérique / chromatique. |
| **Relier le stigmatisme approché aux caractéristiques d'un détecteur** | §7 | ✅ | Carte « diaphragmer puis diffraction » (2λ₀f′/D). |
| Fibre optique à saut d'indice : **établir les expressions du cône d'acceptance et de la dispersion intermodale** | §8 | ✅ | ON ≈ n₁√(2Δ) pour un faible écart d'indice ; formule de δt sur deux lignes ; exemple chiffré revu ; méthodes 9 et 10 fusionnées ; simulateur « Fibre optique » refait (rayons axial et limite, cône, impulsions émises et reçues, débit D comparé à 1/δt) ; cartes. |
| Capacité expérimentale : **étudier un spectre à l'aide d'un spectromètre à fibre optique** | §9 (nouveau) | 🔶 (cité au §1 seulement) | Principe, résolution, réglages (temps d'intégration, noir, étalonnage Hg), spectre de transmission ; exemple chiffré ; carte. |
| Capacité expérimentale : **angles avec un goniomètre** (lunette autocollimatrice, réticule) | §9 (nouveau) | ❌ | Goniomètre (collimateur, lunette, vernier, minute d'arc), pointé, angle d'un prisme par autocollimation (180° − A) ; exercice 11 partie C ; carte. Viseur à frontale fixe, vis micrométriques : `optique` §9 (banc d'optique). |
| Capacité expérimentale : **mesurer une longueur d'onde optique à l'aide d'un goniomètre à réseau** | §9 (nouveau) | ❌ | Relation du réseau fournie (établie en 2ᵉ année), protocole ordres ±1, exemple raie verte du mercure avec incertitude ; méthode 10 ; carte. |
| Mesure et incertitudes appliquées à l'optique (vérification d'une loi par régression) | §9 (nouveau) | ❌ | Vérification de la loi de la réfraction au demi-cylindre, régression linéaire et contrôle par l'angle limite. |
| Risque optique : **utiliser les sources laser et les DEL de manière adaptée** | §1, §9 | ✅ (encadré au §1) | Classes des lasers, ordre de grandeur de l'éclairement rétinien, gestes, LED et lampes (§9) ; carte. |
| Hors programme (prisme et déviation minimale, milieux d'indice variable, principe de Fermat) | « Pour aller plus loin » | ✅ (signalé) | Mesure de A et Dm au goniomètre, loi n(λ₀) ; exercice 11 garde son titre « hors programme ». |
| Lentilles minces, œil, appareil photographique ; banc d'optique, focométrie ; lunette et collimateur | renvoi `optique` | — | Renvoyés depuis le bloc « AU PROGRAMME » et le §9. |
