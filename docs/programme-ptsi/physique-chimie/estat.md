### Inventaire du programme : « Électrostatique (aperçu) » (estat)

Programme de physique-chimie de PTSI (2021, `/home/user/pdf-pt/prog/ptsi.txt`) : **pas de partie
« Électrostatique »**. Elle ouvre la partie « Électromagnétisme » du programme de PT (4.1, chapitre
`estat2a`). Ce chapitre reste donc un **aperçu** : il relie les capacités de PTSI qui s'appuient sur
l'électrostatique, renvoie aux chapitres de 1ʳᵉ année qui les traitent en entier, et signale sur place
tout ce qui relève de la 2ᵉ année (« Hors programme en PTSI (vu en 2ᵉ année) »).

#### Capacités de PTSI qui s'appuient sur l'électrostatique

| capacité exigible (abrégé) | § du cours | état | ce que tu as fait |
|---|---|---|---|
| 1.2 Charge électrique : justifier que l'utilisation de grandeurs continues est compatible avec la quantification | §1 (« Quantification et grandeurs continues ») ; `regimecontinu` §1 | ✅ (était 🔶) | paragraphe chiffré (1 mA ↔ 6,2×10¹⁵ e/s, écart relatif 1,6×10⁻¹⁶), carte 31, encadré « Exigible dès la PTSI » |
| 1.2 Potentiel, référence de potentiel, tension | §3 (« Ce que la 1ʳᵉ année en retient ») ; `regimecontinu` §2 | ✅ (était 🔶) | potentiel des circuits = potentiel électrostatique défini à une constante près, masse ; carte 32 |
| 1.2 Condensateur : relation charge-tension, capacité, énergie stockée, ordres de grandeur | §5 (« Du condensateur plan au condensateur des circuits ») ; `premierordre` §1 | ✅ (était 🔶) | \(q = Cu_C\), \(i = C\,\mathrm du_C/\mathrm dt\), \(\mathcal E_C = W_e\), pourquoi « le courant traverse », ordres de grandeur pF → milliers de F ; cartes 37, 39 |
| 2.4 Force de Lorentz : ordres de grandeur des forces électriques, comparaison aux forces gravitationnelles | §1, §2 ; `lorentz` §1, §2 | ✅ | exemples chiffrés vérifiés (billes, F_e/F_g ≈ 2×10³⁹, électron dans le champ de beau temps) ; nouvel EXO 03 (pendule électrostatique) ; carte 35 |
| 2.4 Puissance de la force de Lorentz : un champ électrique peut modifier l'énergie cinétique | §3 (encadré « Force, puissance et énergie potentielle électriques ») ; `lorentz` §3 | ✅ (était 🔶) | \(\mathcal P = q\vec E\cdot\vec v = -\mathrm dE_p/\mathrm dt\) ; carte 33 |
| 2.4 Mouvement dans un champ électrostatique uniforme : accélération constante ; bilan énergétique d'une particule accélérée par une différence de potentiel | §2, §3, §5 ; `lorentz` §4, §5 | ✅ | exemple particule α, EXO 01, EXO 02 (Millikan), EXO 05 (spectromètre), Concours PT ; simulateur : vitesse d'un électron d'une armature à l'autre |
| 2.3 Énergie potentielle, gradient (fourni) ; force déduite de l'énergie potentielle ; positions d'équilibre, stabilité | §3 ; méthode 7 ; `energie` §3, §7 | ✅ (était ❌ ici) | nouvelle méthode 7 (équilibre par \(E_p = qV\), exemple \(+4q/-q\)), EXO 06 (Q5, Q6) ; Earnshaw signalé « pour aller plus loin » ; carte 34 |
| Chimie 4.2 : moment dipolaire ; permittivité relative, pouvoir dissociant d'un solvant | §1 (« Charges dans la matière : la permittivité relative »), dernière section ; `molecules` §6, §10 | ✅ (était ❌) | tableau ε_r (air, plastiques, eau), Na⁺Cl⁻ dans l'eau, orientation du moment dipolaire (− vers +) ; carte 36 |

#### Partie du chapitre qui relève de la 2ᵉ année (PT 4.1, chapitre `estat2a`)

| notion (programme de PT) | § du cours | état | ce que tu as fait |
|---|---|---|---|
| Loi de Coulomb, champ d'une charge ponctuelle, superposition | §1, §2 | ⚠️ → ✅ | encadrés « Hors programme en PTSI (vu en 2ᵉ année) » en tête de section ; préfixe sur les cartes 1, 3, 4 |
| Potentiel d'une charge ponctuelle, \(\vec E = -\overrightarrow{\operatorname{grad}}\,V\), circulation | §3 | ⚠️ → ✅ | encadré HP ; ce que la PTSI admet (\(E_p = qV\), \(E = U/d\)) dit explicitement ; cartes 5, 6 |
| Lignes de champ, équipotentielles, cartes | §4 | ⚠️ → ✅ | toute la section signalée HP ; lien avec les cartes de champ magnétique (`emag` §2) ; cartes 8, 25 |
| Condensateur plan : champ \(\sigma/\varepsilon_0\), capacité \(\varepsilon_0S/e\), densité d'énergie | §5 | ⚠️ → ✅ | encadré HP ; cartes 14, 38 |
| Symétries, théorème de Gauss, distributions continues, analogie gravitationnelle | dernière section (« Pour aller plus loin ») | ✅ | analogie avec la gravitation ajoutée ; cartes 9 à 13 préfixées |
| Champ et potentiel du dipôle, conducteurs en équilibre | dernière section | ✅ | signalés hors des deux programmes (« pour aller plus loin ») ; cartes 22, 23, 25 |

Pas de doublon d'`estat2a` : ni démonstration par Gauss nouvelle, ni calcul de distributions continues
au-delà de l'existant ; les § 1 à 5 sont gardés (numéros et titres).
