### Inventaire du programme : « Optique géométrique — Lentilles minces, œil et appareil photographique » (optique)

Programme officiel de physique-chimie PTSI (2021), partie 1.1 « Formation des images » (contenus
« Lentilles minces dans l'approximation de Gauss » et « Modèles de quelques dispositifs optiques »)
et capacités expérimentales « 1. Mesures de longueurs et d'angles » et « 4. Optique ». État relevé
sur le chapitre au commit de base `25d3560`, avant la régénération (lot PC-2).

Répartition avec `optgeo` (« Optique géométrique — Les bases ») : sources, modèle de l'optique
géométrique, Snell-Descartes, réflexion totale, stigmatisme (§5), miroir plan (§6), conditions de
Gauss et détecteur (§7), fibre à saut d'indice (§8) y sont traités ; ce chapitre y renvoie sans les
refaire.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Stigmatisme ; construire l'image d'un objet par un miroir plan | `optgeo` §5, §6 | ✅ (ailleurs) | Renvoi explicite dans le bloc « AU PROGRAMME » ; la rotation d'un miroir (`optgeo` §6) est réutilisée au §11. |
| Énoncer les conditions de l'approximation de Gauss et leurs conséquences ; relier le stigmatisme approché aux caractéristiques d'un détecteur | `optgeo` §7, rappel §1, application §8 | 🔶 (supposées connues, sans renvoi) | Encadré « Rappel : les conditions de l'approximation de Gauss » au §1 (renvoi `optgeo` §7, tache plus petite qu'un grain du détecteur) ; carte 1 complétée (conséquences). |
| Définir les propriétés du centre optique, des foyers principaux et secondaires, de la distance focale, de la vergence | §1, §2 | ✅ | Symétrie de \(F\) et \(F'\) énoncée comme propriété admise des lentilles minces dans l'air ; exemple « loupe de 50 cm » renommé (lentille convergente). Cartes 7, 8, 15 réécrites en LaTeX. |
| Construire l'image d'un objet situé à distance finie ou infinie à l'aide de rayons lumineux, identifier sa nature réelle ou virtuelle | §3 | 🔶 (objet virtuel seulement cité) | Sous-partie « Objets virtuels » (construction, cas convergent et divergent) ; schéma interactif `opt-construction` étendu aux objets virtuels (objet en tirets, rayons visant \(B\), découpe au cadre, étiquettes sans chevauchement) ; cartes 40, 42. |
| Exploiter les formules de conjugaison et de grandissement transversal de Descartes et de Newton | §4, §6 | ✅ | Vérifié (exemples et démonstrations justes) ; association, objet virtuel pour \(L_2\) : simulateur « Deux lentilles » annoté. |
| Établir et utiliser la condition de formation de l'image réelle d'un objet réel par une lentille convergente | §5 | ✅ | Vérifié ; carte 17 réécrite (\(D\geq4f'\), \(d=\sqrt{D^2-4Df'}\)), carte 23 (question) remise en forme ; carte Silbermann ajoutée. |
| Modéliser l'œil (lentille de vergence variable et capteur plan fixe) ; citer les ordres de grandeur de la limite de résolution angulaire et de la plage d'accommodation | §7 | ✅ | Vérifié ; carte 28 (notations \(d_{\text{PP}}\), \(d_{\text{PR}}\)), carte hypermétrope / presbyte ajoutée ; simulateur « L'œil » rendu lisible au téléphone, image \(A'\) marquée. |
| Modéliser l'appareil photographique (lentille et capteur) ; construire géométriquement la profondeur de champ ; influence de la focale, de la durée d'exposition, du diaphragme | §8 | ✅ | Vérifié (2,73 m à 3,33 m ; 2,16 m à 4,91 m, recalculés) ; carte 32 corrigée ; **nouveau cas « Appareil photo » du simulateur** (tache en fonction de la distance, zone nette, diaphragme, hyperfocale, durée d'exposition). |
| Fibre optique à saut d'indice | `optgeo` §8 | ✅ (ailleurs) | Renvoi dans le bloc « AU PROGRAMME ». |
| Applications laissées au choix (lunette, microscope, optique d'un smartphone) | §10 | ✅ (signalées non exigibles) | Méthode 6 complétée par les instruments (exemples, non exigibles) ; l'ancienne méthode 10 « instruments » cède la place aux réglages du TP. |
| TP « Former une image » : éclairer l'objet, choisir les lentilles et leur focale, optimiser la qualité de l'image, estimer une distance focale | §5, §9 | ✅ | Vérifié ; Méthodes 5 et 9 ; cartes focométrie par autocollimation et position pour une image agrandie ajoutées. |
| TP « Créer ou repérer une direction de référence » : régler et mettre en œuvre une lunette autocollimatrice et un collimateur | §11 (nouveau) | 🔶 (une phrase au §9) | **§11 « Lunette autocollimatrice, collimateur, viseur »** : définitions, figure exacte de l'autocollimation sur un miroir incliné, réglage en trois étapes, formule \(d=f'_1\tan2\theta\approx2f'_1\theta\), collimateur ; Méthode 10 ; exercice 10 Q4-Q5 ; cartes 34, 35, 37. |
| Mesurer une longueur par déplacement d'un viseur entre deux positions ; utiliser un viseur à frontale fixe, des vis micrométriques et un réticule | §9, §11 | 🔶 (viseur décrit en deux lignes) | Encadré « Viseur à frontale fixe » et exemple chiffré (focale d'une divergente par pointés, précision) au §11 ; exercice 7 Q5 ; carte 36. |
| Évaluer, par comparaison à un étalon, une longueur sur une image numérique et en estimer la précision ; analyser une image numérique | §9 | ❌ | Sous-partie « Mesurer une longueur sur une image numérique » (étalon dans le même plan de front, exemple chiffré, incertitude, piège de la perspective) ; carte 43. L'étude d'un phénomène filmé relève de la démarche générale des TP (« Mesures et incertitudes »). |
| Hors programme : formule des opticiens, aberrations chromatiques, lentilles épaisses | « Pour aller plus loin » | ✅ (signalé) | Inchangé ; aucune carte ne le présente comme exigible. |
