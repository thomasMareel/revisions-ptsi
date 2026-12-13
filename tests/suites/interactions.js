'use strict';
/* ============================================================
   Suite « interactions » — parcours d'un utilisateur sur ordinateur
   ============================================================
   Deep-link #hash, routage (précédent / suivant du navigateur), boutons
   ‹ › de chapitre, bascule vers la SI, recherche, flashcards + Leitner, quiz,
   « Réviser », Bilan, Aujourd'hui, formulaire, cartes signalées, calcul
   mental, impression, thème, sauvegarde (export PUIS import, qui recharge). */
const fs = require('fs');
const { pause, attendreApp, fermerOverlays, naviguer, choisirTheme, marqueJournal, problemesJournal } = require('../lib/outils');

/* Chapitre réellement affiché (deux .chapter.active coexistent au chargement :
   un dans chaque <main> ; on garde celui qui est visible) */
const CHAP_VISIBLE = () => {
  const v = Array.from(document.querySelectorAll('.chapter.active')).find(c => c.offsetParent !== null);
  return v ? v.id : null;
};

module.exports = {
  nom: 'interactions',
  description: "quiz, recherche, Bilan, Aujourd'hui, sauvegarde, navigation, #hash",
  // garde-fou contre un blocage (pas une vérification) : 7 min 30 s en v148 ; le test des schémas parcourt
  // toutes les figures interactives (148 en v149) et chaque cas de chaque simulateur à la demande : 13 min
  // en v155 sur une machine chargée, dépassé (14 min) par une seconde passe ; porté à 20 min
  delaiMax: () => 20 * 60000,

  async executer(ctx, res) {
    const { page, journal } = await ctx.nouvellePage();

    /* Chaque étape : exceptions et erreurs JS de l'étape → échec de l'étape */
    async function etape(nom, fn) {
      journal.lieu = nom;
      const m = marqueJournal(journal);
      let pb = [];
      try { pb = (await fn()) || []; }
      catch (e) { pb = ['exception du test : ' + String(e.message).split('\n')[0]]; }
      pb = pb.filter(Boolean).concat(problemesJournal(journal, m));
      res.verifier(nom, !pb.length, pb);
      await fermerOverlays(page).catch(() => {});
    }
    const visible = () => page.evaluate(CHAP_VISIBLE);
    const ouvert = id => page.evaluate(id => { const o = document.getElementById(id); return !!(o && o.classList.contains('open')); }, id);

    /* ---------- Deep-link ---------- */
    await etape('deep-link #rlc/simu (sans écran Aujourd\'hui)', async () => {
      await page.goto(ctx.url('#rlc/simu'), { waitUntil: 'load', timeout: 60000 });
      await attendreApp(page);
      await pause(400);
      const s = await page.evaluate(() => ({
        aujourdhui: document.getElementById('today-overlay').classList.contains('open'),
        panneau: (document.querySelector('#chap-rlc .panel.active') || {}).id,
        hash: location.hash,
      }));
      s.chap = await visible();
      return [
        s.aujourdhui && "l'écran Aujourd'hui s'ouvre alors qu'un #hash est fourni",
        s.chap !== 'chap-rlc' && 'chapitre affiché : ' + s.chap + ' au lieu de chap-rlc',
        s.panneau !== 'rlc-simu' && 'onglet actif : ' + s.panneau + ' au lieu de rlc-simu',
        s.hash !== '#rlc/simu' && 'hash : ' + s.hash,
      ];
    });

    // Chapitre dont l'id diffère du prefix (cas le plus fréquent, source de bugs)
    const autre = await page.evaluate(() => {
      const c = CHAPTERS.find(x => x.id !== 'rlc' && x.id !== x.prefix && x.matiere !== 'si' && x.panels.includes('flash'));
      return { id: c.id, prefix: c.prefix };
    });

    /* ---------- Routage : hash, pushState / replaceState, précédent ---------- */
    await etape('routage #hash + bouton précédent/suivant du navigateur (' + autre.id + ')', async () => {
      const pb = [];
      await naviguer(page, autre.id, 'cours');
      let h = await page.evaluate(() => location.hash);
      if (h !== '#' + autre.id + '/cours') pb.push('après navigation : hash ' + h + ' au lieu de #' + autre.id + '/cours');
      const lg = await page.evaluate(() => history.length);
      await page.evaluate(pid => document.querySelector('.tab[data-panel="' + pid + '"]').click(), autre.prefix + '-flash');
      await pause(150);
      h = await page.evaluate(() => location.hash);
      if (h !== '#' + autre.id + '/flash') pb.push('après clic sur l\'onglet Flashcards : hash ' + h);
      if (await page.evaluate(() => history.length) !== lg) pb.push("un changement d'onglet ne doit pas créer d'entrée d'historique (replaceState)");
      await page.goBack();
      await pause(500);
      if (await visible() !== 'chap-rlc') pb.push('« précédent » : chapitre affiché ' + (await visible()) + ' au lieu de chap-rlc');
      h = await page.evaluate(() => location.hash);
      if (!h.startsWith('#rlc/')) pb.push('« précédent » : hash ' + h);
      await page.goForward();
      await pause(500);
      if (await visible() !== 'chap-' + autre.id) pb.push('« suivant » : chapitre affiché ' + (await visible()));
      return pb;
    });

    /* ---------- Bascule vers un chapitre SI (<main id="si-content">) ---------- */
    await etape('navigation vers un chapitre SI (bascule de <main>)', async () => {
      const si = await page.evaluate(() => CHAPTERS.find(c => c.matiere === 'si').id);
      await naviguer(page, si, 'cours');
      const s = await page.evaluate(id => ({
        siAffiche: getComputedStyle(document.getElementById('si-content')).display !== 'none',
        principalMasque: getComputedStyle(document.querySelector('main:not(#si-content)')).display === 'none',
        visible: !!document.getElementById('chap-' + id).offsetParent,
      }), si);
      const pb = [!s.siAffiche && '#si-content reste masqué', !s.principalMasque && 'le <main> principal reste affiché',
        !s.visible && 'chap-' + si + ' invisible'];
      await naviguer(page, 'rlc', 'cours');
      if (await visible() !== 'chap-rlc') pb.push('retour vers rlc impossible (chapitre affiché : ' + (await visible()) + ')');
      return pb;
    });

    /* ---------- Boutons ‹ › (chapitre précédent / suivant) ---------- */
    await etape('boutons chapitre précédent / suivant', async () => {
      const pb = [];
      const ids = await page.evaluate(() => CHAPTERS.map(c => c.id));
      const k = Math.min(5, ids.length - 2);
      await naviguer(page, ids[k], 'cours');
      await page.evaluate(() => document.getElementById('next-chap-btn').click());
      await pause(400);
      if (await visible() !== 'chap-' + ids[k + 1]) pb.push('› : chapitre affiché ' + (await visible()) + ' au lieu de chap-' + ids[k + 1]);
      await page.evaluate(() => document.getElementById('prev-chap-btn').click());
      await pause(400);
      if (await visible() !== 'chap-' + ids[k]) pb.push('‹ : chapitre affiché ' + (await visible()) + ' au lieu de chap-' + ids[k]);
      await naviguer(page, ids[0], 'cours');
      await pause(100);
      if (!(await page.evaluate(() => document.getElementById('prev-chap-btn').disabled))) pb.push('‹ devrait être désactivé sur le premier chapitre');
      return pb;
    });

    /* ---------- Page chapitre : intercalaire, onglets, rail droit, pied (SPEC §4.4) ---------- */
    await etape('page chapitre : intercalaire, onglets (ARIA, compteurs, clavier), rail droit, pied dans la feuille', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      await pause(300);
      const s = await page.evaluate(() => {
        const ch = document.getElementById('chap-rlc'), c = CHAPTERS_BY_ID.rlc;
        const b = ch.querySelector(':scope > .chap-title-banner');
        const nav = ch.querySelector(':scope > nav.tabs');
        const flash = nav && nav.querySelector('.tab[data-panel="rlc-flash"]');
        const rail = document.getElementById('chap-rail');
        const secs = document.querySelectorAll('#rlc-cours .course-section').length;
        return {
          fil: b ? (b.querySelector('.ctb-crumb') || {}).textContent || '' : '',
          titre: b ? (b.querySelector('.ctb-title') || {}).textContent || '' : '', nom: c.name,
          actions: b ? b.querySelectorAll('.ctb-actions [data-ctb]').length : 0,
          meta: b ? (b.querySelector('.ctb-meta') || {}).textContent || '' : '',
          role: nav && nav.getAttribute('role'),
          selection: Array.from(nav.querySelectorAll('.tab')).map(t => t.getAttribute('aria-selected')).join(','),
          cartes: flash ? parseInt((flash.querySelector('.cnt') || {}).textContent, 10) : NaN, deck: FLASH_REGISTRY.rlc.length,
          railOn: document.documentElement.classList.contains('rail-on') && rail.getBoundingClientRect().width > 150,
          liens: rail.querySelectorAll('.toc-list a').length, secs,
          actif: (rail.querySelector('.toc-list a.on .t') || {}).textContent || '',
          mesCartes: !!rail.querySelector('.rail-cartes .big'),
          pied: document.getElementById('chap-pager').parentNode === ch,
          suivant: document.getElementById('next-chap-name').textContent,
        };
      });
      if (!/Physique/.test(s.fil) || !/Ondes/.test(s.fil)) pb.push('fil d\'Ariane : « ' + s.fil + ' »');
      if (s.titre !== s.nom) pb.push('titre de l\'intercalaire : « ' + s.titre + ' » au lieu de « ' + s.nom + ' »');
      if (s.actions !== 3) pb.push(s.actions + ' actions dans l\'intercalaire (Formulaire, Imprimer, Épingler attendus)');
      if (!/année/.test(s.meta) || !/cartes/.test(s.meta)) pb.push('méta de l\'intercalaire : « ' + s.meta + ' »');
      if (s.role !== 'tablist' || !/^true(,false)+$/.test(s.selection)) pb.push('onglets : role=' + s.role + ', aria-selected=' + s.selection);
      if (s.cartes !== s.deck) pb.push('effectif de l\'onglet Cartes : ' + s.cartes + ' au lieu de ' + s.deck);
      if (!s.railOn) pb.push('rail droit absent à 1 400 px');
      if (s.liens !== s.secs || s.secs < 2) pb.push('sommaire du rail : ' + s.liens + ' lignes pour ' + s.secs + ' sections');
      if (!s.actif) pb.push('aucune section active dans le sommaire du rail en haut de page');
      if (!s.mesCartes) pb.push('« Mes cartes » absent du rail');
      if (!s.pied) pb.push('#chap-pager n\'est pas en bas de la feuille du chapitre affiché');
      if (!s.suivant) pb.push('nom du chapitre suivant vide');
      // Sommaire du rail : clic sur la 3ᵉ section → défilement jusqu'à elle, ligne active
      await page.evaluate(() => document.querySelectorAll('#chap-rail .toc-list a')[2].click());
      await pause(1400);
      const d = await page.evaluate(() => {
        const a = document.querySelectorAll('#chap-rail .toc-list a')[2], sec = document.getElementById(a.dataset.targetId);
        return { haut: Math.round(sec.getBoundingClientRect().top), on: a.classList.contains('on') };
      });
      if (d.haut < 0 || d.haut > 300) pb.push('clic sur le sommaire du rail : la section est à ' + d.haut + ' px du haut');
      if (!d.on) pb.push('clic sur le sommaire du rail : la ligne n\'est pas marquée active');
      // Clavier : → sur l'onglet actif active l'onglet suivant
      // (onglet attendu : celui qui suit l'onglet actif dans la barre — l'onglet Fiche s'est intercalé après Cours)
      const attendu = await page.evaluate(() => {
        scrollPageTop();
        const onglets = [...document.querySelectorAll('#chap-rlc .tab')], actif = document.querySelector('#chap-rlc .tab.active');
        actif.focus();
        const suivant = onglets[onglets.indexOf(actif) + 1];
        return suivant ? suivant.getAttribute('data-panel') : null;
      });
      await page.keyboard.press('ArrowRight');
      await pause(300);
      const k = await page.evaluate(() => ({ p: (document.querySelector('#chap-rlc .panel.active') || {}).id,
        f: document.activeElement && document.activeElement.getAttribute('data-panel') }));
      if (!attendu || k.p !== attendu || k.f !== attendu) pb.push('→ sur les onglets : panneau ' + k.p + ', focus ' + k.f + ' (' + attendu + ' attendu)');
      // Onglet Exercices : liste des exercices dans le rail ; Simulateur : pas de rail
      await naviguer(page, 'rlc', 'exos');
      await pause(300);
      const e = await page.evaluate(() => ({ liens: document.querySelectorAll('#chap-rail .exo-list a').length,
        exos: document.querySelectorAll('#rlc-exos .exo').length, onglet: document.getElementById('chap-rlc').dataset.onglet }));
      if (!e.exos || e.liens !== e.exos) pb.push('rail de l\'onglet Exercices : ' + e.liens + ' lignes pour ' + e.exos + ' exercices');
      if (e.onglet !== 'exos') pb.push('data-onglet de la feuille : ' + e.onglet);
      await naviguer(page, 'rlc', 'simu');
      await pause(300);
      if (await page.evaluate(() => document.documentElement.classList.contains('rail-on'))) pb.push('rail affiché sur l\'onglet Simulateur');
      // Épingler depuis l'intercalaire (puis rétablir)
      await naviguer(page, 'rlc', 'cours');
      const avant = await page.evaluate(() => (Store.getJSON('pinned', []) || []).includes('chap-rlc'));
      await page.click('#chap-rlc .ctb-actions [data-ctb="epingler"]');
      const ep = await page.evaluate(() => ({ st: (Store.getJSON('pinned', []) || []).includes('chap-rlc'),
        aria: document.querySelector('#chap-rlc [data-ctb="epingler"]').getAttribute('aria-pressed') }));
      if (ep.st === avant || ep.aria !== String(!avant)) pb.push('Épingler (intercalaire) : épinglé=' + ep.st + ', aria-pressed=' + ep.aria);
      await page.click('#chap-rlc .ctb-actions [data-ctb="epingler"]');
      // Formulaire depuis l'intercalaire
      await page.click('#chap-rlc .ctb-actions [data-ctb="formulaire"]');
      await pause(400);
      if (!(await ouvert('formula-overlay'))) pb.push('le bouton Formulaire de l\'intercalaire n\'ouvre pas le formulaire');
      await page.keyboard.press('Escape');
      return pb;
    });

    /* ---------- Navigation des chapitres (coquille) ---------- */
    await etape('barre latérale des chapitres (≥ 1200 px) : affichée, repliable, mémorisée (navCollapsed)', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      const etat = () => page.evaluate(() => {
        const d = document.getElementById('mob-drawer'), r = d.getBoundingClientRect();
        return { vis: d.checkVisibility() && r.width > 200, replie: document.documentElement.classList.contains('nav-replie'),
          cle: Store.get('navCollapsed'), aria: document.getElementById('nav-toggle-btn').getAttribute('aria-expanded'),
          rangees: document.querySelectorAll('#mob-chap-list .mob-chap-row').length,
          cur: (document.querySelector('#mob-chap-list .mob-chap-row.cur .mob-chap-item[aria-current="page"]') || {}).textContent || '',
          marge: Math.round(document.getElementById('app-main').getBoundingClientRect().left) };
      });
      let s = await etat();
      if (!s.vis || s.replie) pb.push('au départ, la barre latérale n\'est pas affichée');
      if (!s.rangees) pb.push('aucune rangée de chapitre dans la barre latérale');
      if (!/RLC/.test(s.cur)) pb.push('rangée du chapitre affiché (aria-current) : « ' + s.cur + ' »');
      if (s.marge < 280) pb.push('la colonne de lecture n\'est pas décalée par la barre latérale (bord gauche ' + s.marge + ' px)');
      await page.click('#nav-toggle-btn');
      await pause(250);
      s = await etat();
      if (s.vis || !s.replie || s.cle !== '1' || s.aria !== 'false') pb.push('après repli : visible=' + s.vis + ', classe nav-replie=' + s.replie + ', navCollapsed=' + s.cle + ', aria-expanded=' + s.aria);
      if (s.marge > 10) pb.push('barre repliée : la colonne de lecture reste décalée (' + s.marge + ' px)');
      await page.reload({ waitUntil: 'load' });
      await attendreApp(page);
      await pause(300);
      s = await etat();
      if (!s.replie || s.vis) pb.push('après rechargement, le repli n\'est pas conservé');
      await page.click('#nav-toggle-btn');
      await pause(300);
      s = await etat();
      if (!s.vis || s.replie || s.cle !== '0' || !s.rangees) pb.push('après réaffichage : visible=' + s.vis + ', navCollapsed=' + s.cle + ', rangées=' + s.rangees);
      return pb;
    });

    /* ---------- Navigation fluide (demande de l'utilisateur du 2026-11-14) ----------
       Replier une partie, montrer les chapitres de 1ʳᵉ année, épingler une rangée ou choisir un chapitre
       dans la liste ne doivent ni la remonter en haut ni la faire sauter : la rangée touchée reste sous
       le pointeur. Et la navigation n'a plus de tuiles Aujourd'hui / Bilan (menu ⋯ seulement). */
    await etape('navigation fluide : replier, 1ʳᵉ année, épingler, choisir un chapitre sans saut de la liste ; ni tuiles ni boutons Aujourd\'hui / Bilan hors du menu ⋯', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      const pos = (sel, cle) => page.evaluate(([sel, cle]) => {
        const sc = document.getElementById('mob-drawer-scroll');
        const el = [...document.querySelectorAll('#mob-chap-list ' + sel)].find(x => (x.dataset.cle || x.dataset.id) === cle);
        return { st: Math.round(sc.scrollTop), y: el ? Math.round(el.getBoundingClientRect().top) : null };
      }, [sel, cle]);
      // une partie au milieu de la liste
      const cle = await page.evaluate(() => { const sc = document.getElementById('mob-drawer-scroll'); sc.scrollTop = 450;
        const s = sc.getBoundingClientRect();
        const h = [...document.querySelectorAll('#mob-chap-list .nav-part-h')].find(x => x.getBoundingClientRect().top > s.top + 120);
        return h ? h.dataset.cle : null; });
      if (!cle) return ['aucune partie repliable au milieu de la liste'];
      for (const etapeNom of ['replier', 'déplier']) {
        const a = await pos('.nav-part-h', cle);
        await page.evaluate(cle => [...document.querySelectorAll('#mob-chap-list .nav-part-h')].find(x => x.dataset.cle === cle).click(), cle);
        await pause(450);
        const b = await pos('.nav-part-h', cle);
        if (b.st !== a.st || b.y !== a.y) pb.push(etapeNom + ' une partie : la liste bouge (défilement ' + a.st + ' → ' + b.st + ', en-tête ' + a.y + ' → ' + b.y + ')');
        const masquee = await page.evaluate(cle => { const h = [...document.querySelectorAll('#mob-chap-list .nav-part-h')].find(x => x.dataset.cle === cle);
          const ul = document.getElementById(h.getAttribute('aria-controls')); return { exp: h.getAttribute('aria-expanded'), vis: !!(ul && ul.getClientRects().length) }; }, cle);
        if ((etapeNom === 'replier') === (masquee.exp !== 'false' || masquee.vis)) pb.push(etapeNom + ' : aria-expanded=' + masquee.exp + ', liste visible=' + masquee.vis);
      }
      // épingler une rangée visible : elle reste sous le pointeur (le bloc « Épinglés » grandit au-dessus)
      const id = await page.evaluate(() => { const sc = document.getElementById('mob-drawer-scroll').getBoundingClientRect();
        const r = [...document.querySelectorAll('#mob-chap-list .mob-chap-row')].find(x => x.getBoundingClientRect().top > sc.top + 150 && !x.classList.contains('cur'));
        return r ? r.dataset.id : null; });
      const a = await pos('.mob-chap-row', id);
      await page.click('#mob-chap-list .mob-chap-row[data-id="' + id + '"] .mob-pin'); await pause(300);
      const b = await pos('.mob-chap-row', id);
      if (Math.abs(b.y - a.y) > 1) pb.push('épingler : la rangée saute de ' + (b.y - a.y) + ' px');
      if (!(await page.evaluate(id => (Store.getJSON('pinned', []) || []).includes(id), id))) pb.push('épingler : la rangée n\'est pas épinglée');
      await page.click('#mob-chap-list .mob-chap-row[data-id="' + id + '"] .mob-pin'); await pause(300);
      // choisir un chapitre dans la liste : sa rangée reste en place et devient la rangée courante
      const c = await pos('.mob-chap-row', id);
      await page.click('#mob-chap-list .mob-chap-row[data-id="' + id + '"] .mob-chap-item'); await pause(900);
      const d = await pos('.mob-chap-row', id);
      if (Math.abs(d.y - c.y) > 1) pb.push('choisir un chapitre dans la liste : sa rangée saute de ' + (d.y - c.y) + ' px');
      if (!(await page.evaluate(id => !!document.querySelector('#mob-chap-list .mob-chap-row.cur[data-id="' + id + '"]'), id))) pb.push('choisir un chapitre : la rangée choisie n\'est pas la rangée courante');
      // 2ᵉ année : « + N chapitres de 1ʳᵉ année » sans remonter la liste, rangées montrées puis masquées
      await page.evaluate(() => document.querySelector('#mob-drawer .mob-year-btn[data-year="2"]').click()); await pause(300);
      const cm = await page.evaluate(() => { const sc = document.getElementById('mob-drawer-scroll'); sc.scrollTop = 300;
        const s = sc.getBoundingClientRect();
        const m = [...document.querySelectorAll('#mob-chap-list .nav-more')].find(x => x.getBoundingClientRect().top > s.top + 40 && x.getBoundingClientRect().bottom < s.bottom);
        return m ? m.dataset.cle : null; });
      if (!cm) pb.push('2ᵉ année : aucun « + N chapitres de 1ʳᵉ année » visible');
      else {
        const nb = () => page.evaluate(cle => { const m = [...document.querySelectorAll('#mob-chap-list .nav-more')].find(x => x.dataset.cle === cle);
          return [...m.closest('.nav-list').querySelectorAll('.mob-chap-row')].filter(r => r.getClientRects().length).length; }, cm);
        // (la partie peut être déjà dépliée : chapitre de 1ʳᵉ année affiché qu'elle contient)
        const deplie = () => page.evaluate(cle => [...document.querySelectorAll('#mob-chap-list .nav-more')].find(x => x.dataset.cle === cle).getAttribute('aria-expanded') === 'true', cm);
        const d0 = await deplie(), n0 = await nb(), s0 = await pos('.nav-more', cm);
        await page.evaluate(cle => [...document.querySelectorAll('#mob-chap-list .nav-more')].find(x => x.dataset.cle === cle).click(), cm); await pause(450);
        const d1 = await deplie(), n1 = await nb(), s1 = await pos('.nav-more', cm);
        if (s1.st !== s0.st) pb.push('chapitres de 1ʳᵉ année montrés / masqués : la liste défile (' + s0.st + ' → ' + s1.st + ')');
        if (d1 === d0) pb.push('chapitres de 1ʳᵉ année : aria-expanded ne change pas');
        if (d0 ? !(n1 < n0) : !(n1 > n0)) pb.push((d0 ? '« Masquer » ' : '« + chapitres » ') + 'de 1ʳᵉ année : rangées visibles ' + n0 + ' → ' + n1);
        await page.evaluate(cle => [...document.querySelectorAll('#mob-chap-list .nav-more')].find(x => x.dataset.cle === cle).click(), cm); await pause(450);
        if ((await nb()) !== n0 || (await deplie()) !== d0) pb.push('chapitres de 1ʳᵉ année : second clic, état de départ non retrouvé');
      }
      await page.evaluate(() => document.querySelector('#mob-drawer .mob-year-btn[data-year="1"]').click()); await pause(300);
      // épuré : plus de tuiles dans la navigation, Aujourd'hui et Bilan seulement dans le menu ⋯
      const ep = await page.evaluate(() => ({
        tuiles: document.querySelectorAll('#mob-drawer .dr-tuile, #dr-tuiles').length,
        horsMenu: ['today-btn', 'dash-btn'].filter(id => { const b = document.getElementById(id); return !b || !b.closest('#more-menu'); }),
      }));
      if (ep.tuiles) pb.push('la navigation contient encore des tuiles Aujourd\'hui / Bilan');
      if (ep.horsMenu.length) pb.push('hors du menu ⋯ : ' + ep.horsMenu.join(', '));
      return pb;
    });

    /* ---------- Simulateur de Lorentz (chapitres/interactif/lorentz.js depuis le 2026-11-29 ; corrigé le 2026-11-14) ---------- */
    await etape('simulateur de Lorentz : rayon ∝ v₀/B, sens selon la charge, déviation E selon q, filtre E/B, hélice, cyclotron isochrone', async () => {
      const pb = [];
      await naviguer(page, 'lorentz', 'simu');
      await page.evaluate(() => window.__chargerInteractif('lorentz'));
      await pause(300);
      // règle un cas et renvoie l'état calculé par le simulateur (lorDraw.etat) et le badge
      const regle = (mode, v, B, part, extra) => page.evaluate(async ([mode, v, B, part, extra]) => {
        const $ = id => document.getElementById('lor-' + id);
        document.querySelector('#lor-simu [data-lor-mode="' + mode + '"]').click();
        $('v0').value = v; $('B').value = B; $('part').value = String(part);
        Object.keys(extra || {}).forEach(k => { $(k).value = extra[k]; });
        window.lorDraw();
        return Object.assign({ badge: $('badge').textContent }, window.lorDraw.etat || {});
      }, [mode, v, B, part, extra]);
      const a = await regle('B', 5, 0.5, 0), b = await regle('B', 10, 0.5, 0), c = await regle('B', 5, 1, 0), e = await regle('B', 5, 0.5, 1);
      if (!a.R || Math.abs(b.R / a.R - 2) > 0.01 || Math.abs(c.R / a.R - 0.5) > 0.01) pb.push('champ B : rayon non proportionnel à v₀/B (' + [a.R, b.R, c.R].join(', ') + ')');
      if (!(a.centreY < 0) || !(e.centreY > 0) || a.sens !== 'horaire' || e.sens !== 'trigonométrique') pb.push('champ B : centre ou sens de rotation faux selon la charge (' + [a.centreY, a.sens, e.centreY, e.sens].join(', ') + ')');
      if (Math.abs(e.R / a.R - 9.1093837e-31 / 1.67262192e-27) > 1e-3 * e.R / a.R) pb.push('champ B : rayon de l\'électron non proportionnel à sa masse');
      if (Math.abs(e.Rpx - a.Rpx) > 0.5) pb.push('champ B : électron et proton n\'ont pas la même figure (échelle automatique)');
      const pe = await regle('E', 5, 0.5, 0, { Ud: 50 }), ee = await regle('E', 20, 0.5, 1, { Ud: 5 });
      if (!(pe.yL > 0) || !(ee.yL < 0)) pb.push('champ E : la déviation ne dépend pas du signe de la charge comme attendu (proton vers E, électron à l\'opposé : ' + pe.yL + ', ' + ee.yL + ')');
      // filtre : E = 500 kV/m, B = 0,25 T → E/B = 2×10⁶ m/s = v₀ : trajectoire rectiligne
      const f = await regle('EB', 2, 0.25, 0, { E: 500 }), g = await regle('EB', 2, 1, 0, { E: 500 }), h = await regle('EB', 2, 0.1, 0, { E: 500 });
      if (f.rel !== 'egal' || f.ecart > 1e-6 * f.vd || !/v₀ = E\/B/.test(f.badge)) pb.push('E⊥B : v₀ = E/B devrait passer sans déviation (écart ' + f.ecart + ' m, « ' + f.badge + ' »)');
      if (g.rel !== 'plus' || h.rel !== 'moins') pb.push('E⊥B : comparaison de v₀ et E/B fausse (' + g.rel + ', ' + h.rel + ')');
      const hp = await regle('helice', 5, 0.5, 0), he = await regle('helice', 5, 0.5, 1);
      if (hp.sens === he.sens) pb.push('hélice : le signe de la charge est sans effet');
      if (!(hp.pas > 0) || !(hp.R > 0)) pb.push('hélice : rayon ou pas nul');
      // cyclotron : B = 1,5 T, R = 41 cm → f_c ≈ 22,9 MHz, Eₘₐₓ ≈ 18 MeV (exemple du cours)
      const cy = await regle('cyclo', 5, 1.5, 0, { Rm: 41, Uc: 50 });
      if (Math.abs(cy.fc / 22.87e6 - 1) > 0.005 || Math.abs(cy.Emax / 1.602176634e-19 / 18.1e6 - 1) > 0.02) pb.push('cyclotron : f_c = ' + cy.fc + ' Hz, Eₘₐₓ = ' + cy.Emax + ' J (attendu ≈ 22,9 MHz et 18 MeV)');
      await regle('B', 2, 0.5, 0);
      return pb;
    });

    await etape('Sommaire de la matière : 2ᵉ clic sur l\'intercalaire actif, #sommaire/…, précédent', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      await page.click('#mob-mat-bar .mob-mat-btn[data-mat="physique"]');   // intercalaire actif → sommaire
      await pause(400);
      const lire = () => page.evaluate(() => {
        const s = document.getElementById('sommaire-matiere');
        return { ouvert: !!(s && !s.hidden), parties: s ? s.querySelectorAll('.pcard').length : 0,
          titre: s && s.querySelector('.ov-h') ? s.querySelector('.ov-h').textContent : '', hash: location.hash,
          mainMasque: getComputedStyle(document.querySelector('#app-main > main')).display === 'none' };
      });
      let s = await lire();
      if (!s.ouvert || !s.parties) pb.push('le sommaire ne s\'ouvre pas (' + s.parties + ' partie(s))');
      if (s.titre !== 'Physique') pb.push('titre du sommaire : « ' + s.titre + ' »');
      if (s.hash !== '#sommaire/physique') pb.push('hash du sommaire : ' + s.hash);
      if (!s.mainMasque) pb.push('le chapitre reste affiché sous le sommaire');
      const cible = await page.evaluate(() => { const b = document.querySelector('#sommaire-matiere .pcard-list button[data-chap]:not(.cur)'); const id = b.dataset.chap; b.click(); return id; });
      await pause(600);
      s = await lire();
      if (s.ouvert) pb.push('le sommaire reste ouvert après le choix d\'un chapitre');
      if (await visible() !== cible) pb.push('chapitre affiché : ' + (await visible()) + ' au lieu de ' + cible);
      await page.goBack();
      await pause(600);
      s = await lire();
      if (!s.ouvert || s.hash !== '#sommaire/physique') pb.push('« précédent » ne rouvre pas le sommaire (hash ' + s.hash + ')');
      await page.goBack();
      await pause(600);
      s = await lire();
      if (s.ouvert) pb.push('2ᵉ « précédent » : le sommaire reste ouvert');
      if (await visible() !== 'chap-rlc') pb.push('2ᵉ « précédent » : chapitre affiché ' + (await visible()) + ' au lieu de chap-rlc');
      return pb;
    });

    await etape('filtre de la navigation : résultats groupés par matière, <mark>, Entrée', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      await page.fill('#mob-filter', 'onde');
      await pause(300);
      const r = await page.evaluate(() => ({
        groupes: Array.from(document.querySelectorAll('#mob-chap-list .grp')).map(g => g.getAttribute('data-mat')),
        marques: document.querySelectorAll('#mob-chap-list mark').length,
        lignes: document.querySelectorAll('#mob-chap-list .mob-chap-item').length,
        mat: getComputedStyle(document.getElementById('mob-mat-bar')).display,
      }));
      if (r.groupes.length < 2 || !r.groupes.includes('physique')) pb.push('groupes par matière : ' + r.groupes.join(', '));
      if (!r.marques || r.marques < r.lignes) pb.push(r.marques + ' <mark> pour ' + r.lignes + ' résultat(s)');
      if (r.mat !== 'none') pb.push('les intercalaires restent affichés pendant le filtrage');
      await page.fill('#mob-filter', 'rlc');
      await pause(300);
      await page.press('#mob-filter', 'Enter');
      await pause(700);
      if (await visible() !== 'chap-rlc') pb.push('Entrée : chapitre affiché ' + (await visible()));
      const vide = await page.evaluate(() => document.getElementById('mob-filter').value);
      if (vide) pb.push('le filtre n\'est pas vidé après le choix d\'un chapitre (« ' + vide + ' »)');
      return pb;
    });

    /* ---------- Recherche ---------- */
    await etape('recherche (Ctrl K / bouton) : résultats puis Entrée', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      const avant = await page.evaluate(() => location.hash);
      await page.click('#search-btn');
      await pause(250);
      if (!(await ouvert('search-overlay'))) return ['la fenêtre de recherche ne s\'ouvre pas'];
      await page.fill('#search-input', 'fourier');
      await pause(500);
      const n = await page.evaluate(() => document.querySelectorAll('#search-results .search-result').length);
      if (!n) pb.push('aucun résultat pour « fourier »');
      await page.keyboard.press('Enter');
      await pause(500);
      if (await ouvert('search-overlay')) pb.push('la recherche reste ouverte après Entrée');
      const apres = await page.evaluate(() => location.hash);
      if (n && apres === avant) pb.push('Entrée n\'a pas navigué vers le 1er résultat (hash inchangé : ' + apres + ')');
      await page.keyboard.press('Control+k');
      await pause(200);
      if (!(await ouvert('search-overlay'))) pb.push('Ctrl+K n\'ouvre pas la recherche');
      await page.keyboard.press('Escape');
      await pause(150);
      if (await ouvert('search-overlay')) pb.push('Échap ne ferme pas la recherche');
      return pb;
    });

    /* ---------- Flashcards + répétition espacée ---------- */
    await etape('flashcards : retourner, noter, progression et Leitner', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'flash');
      const q = await page.evaluate(() => document.getElementById('rlc-flash-content').innerText);
      await page.click('#rlc-flash .flash-card');
      await pause(600);
      const a = await page.evaluate(() => document.getElementById('rlc-flash-content').innerText);
      if (a === q || !/R[ÉE]PONSE/i.test(a)) pb.push('la carte ne se retourne pas (face : ' + a.slice(0, 40) + ')');
      await page.click('#rlc-flash .flash-controls .easy');
      await pause(400);
      const s = await page.evaluate(() => {
        const st = Store.getJSON('flash:rlc', []) || [];
        const notees = st.filter(x => x && x.last !== null && x.last !== undefined);
        return { notees, n: FLASH_REGISTRY.rlc.length, prog: document.getElementById('rlc-flash-prog').textContent,
          stats: document.getElementById('rlc-stats').textContent };
      });
      if (s.notees.length !== 1) pb.push(s.notees.length + ' carte(s) notée(s) dans le Store au lieu de 1');
      else {
        const c = s.notees[0];
        if (c.last !== 2 || c.e !== 1) pb.push('état enregistré inattendu : ' + JSON.stringify(c));
        if (c.box !== 1 || !(c.due > Date.now() + 12 * 3600e3)) pb.push('Leitner : box=' + c.box + ', due=' + c.due + ' (attendu box 1, révision dans ~1 jour)');
      }
      if (!new RegExp('Carte 2 / ' + s.n).test(s.prog)) pb.push('progression : « ' + s.prog + ' »');
      if (!/Acquis\s*:\s*1\//.test(s.stats)) pb.push('statistiques : « ' + s.stats + ' »');
      // « Voir le cours » bascule sur l'onglet Cours
      await page.evaluate(() => document.querySelector('#rlc-flash .flash-course-link').click());
      await pause(500);
      const actif = await page.evaluate(() => (document.querySelector('#chap-rlc .panel.active') || {}).id);
      if (actif !== 'rlc-cours') pb.push('« Voir le cours » : onglet actif ' + actif);
      return pb;
    });

    /* ---------- Quiz global ---------- */
    await etape('quiz global : configuration, question, notation, fermeture', async () => {
      const pb = [];
      const compte = () => page.evaluate(() => Object.keys(FLASH_REGISTRY).reduce((n, p) =>
        n + ((Store.getJSON('flash:' + p, []) || []).filter(s => s && s.last !== null && s.last !== undefined).length), 0));
      const avant = await compte();
      await page.click('#study-btn');
      await pause(200);
      await page.click('#quiz-btn');
      await pause(500);
      if (!(await ouvert('quiz-overlay'))) return ['le quiz ne s\'ouvre pas'];
      const info = await page.evaluate(() => document.getElementById('quiz-config-info').textContent);
      if (!/carte/.test(info)) pb.push('configuration : « ' + info + ' »');
      await page.click('#quiz-start-btn');
      await pause(400);
      const q = await page.evaluate(() => ({
        ecran: getComputedStyle(document.getElementById('quiz-screen-question')).display !== 'none',
        texte: document.getElementById('quiz-question-text').textContent.trim(),
        prog: document.getElementById('quiz-progress-text').textContent,
      }));
      if (!q.ecran || !q.texte) return pb.concat(['l\'écran question ne s\'affiche pas']);
      await page.click('#quiz-reveal-btn');
      await pause(250);
      await page.click('#quiz-actions-rate .rate-acq');
      await pause(300);
      const prog2 = await page.evaluate(() => document.getElementById('quiz-progress-text').textContent);
      if (prog2.split('/')[0].trim() !== '2') pb.push('progression après notation : « ' + prog2 + ' » (avant : « ' + q.prog + ' »)');
      const apres = await compte();
      if (apres !== avant + 1) pb.push('cartes notées dans le Store : ' + avant + ' → ' + apres + ' (attendu +1)');
      await page.keyboard.press('Escape');
      await pause(200);
      if (await ouvert('quiz-overlay')) pb.push('Échap ne ferme pas le quiz');
      return pb;
    });

    /* ---------- « Révisions du jour » ---------- */
    await etape('« Réviser » (révisions du jour) sans carte due', async () => {
      await page.click('#study-btn');
      await pause(200);
      await page.click('#revise-btn');
      await pause(400);
      const s = await page.evaluate(() => ({
        ouvert: document.getElementById('quiz-overlay').classList.contains('open'),
        info: document.getElementById('quiz-config-info').textContent,
      }));
      await page.keyboard.press('Escape');
      return [!s.ouvert && 'la fenêtre du quiz ne s\'ouvre pas',
        s.ouvert && !/Aucune carte à réviser/.test(s.info) && 'message attendu « Aucune carte à réviser… », obtenu « ' + s.info + ' »'];
    });

    /* ---------- Bilan ---------- */
    await etape('Bilan : statistiques et clic vers un chapitre', async () => {
      const pb = [];
      // Bilan et Aujourd'hui sont dans le menu ⋯ (« Plus d'actions ») de l'en-tête depuis le 2026-11-14
      await page.click('#more-btn'); await pause(250);
      await page.click('#dash-btn');
      await pause(400);
      if (!(await ouvert('dash-overlay'))) return ['le Bilan ne s\'ouvre pas'];
      const s = await page.evaluate(() => ({
        texte: document.getElementById('dash-overlay').innerText,
        rlc: !!document.querySelector('#dash-overlay .dash-chap[data-chap="rlc"]'),
      }));
      if (!/%/.test(s.texte) || !/acquises/.test(s.texte)) pb.push('contenu inattendu : ' + s.texte.slice(0, 80).replace(/\s+/g, ' '));
      // liste défilée jusqu'en bas : le titre « Bilan » et le × restent à l'écran (seule la liste défile)
      const fin = await page.evaluate(async () => {
        const ov = document.getElementById('dash-overlay');
        [ov].concat(Array.from(ov.querySelectorAll('*'))).forEach(e => { if (e.scrollHeight > e.clientHeight) e.scrollTop = e.scrollHeight; });
        await new Promise(r => setTimeout(r, 250));
        const x = ov.querySelector('.dash-close').getBoundingClientRect(), t = ov.querySelector('.dash-head h2').getBoundingClientRect();
        const rl = document.querySelector('#dash-overlay .dash-chap[data-chap="rlc"]');
        const v = r => r.top >= 0 && r.bottom <= innerHeight;
        const res = { x: v(x), titre: v(t) };
        if (rl) rl.scrollIntoView({ block: 'center' });
        return res;
      });
      if (!fin.x || !fin.titre) pb.push('Bilan défilé jusqu\'en bas : ' + (!fin.titre ? 'titre ' : '') + (!fin.x ? '× ' : '') + 'hors de l\'écran');
      if (!s.rlc) pb.push('la ligne du chapitre rlc (noté plus haut) est absente');
      else {
        await page.click('#dash-overlay .dash-chap[data-chap="rlc"]');
        await pause(500);
        const actif = await page.evaluate(() => (document.querySelector('#chap-rlc .panel.active') || {}).id);
        if (await ouvert('dash-overlay')) pb.push('le Bilan reste ouvert après le clic');
        if (actif !== 'rlc-flash') pb.push('clic sur rlc : onglet actif ' + actif + ' au lieu de rlc-flash');
      }
      return pb;
    });

    /* ---------- Aujourd'hui ---------- */
    await etape("écran « Aujourd'hui » (menu ⋯ de l'en-tête)", async () => {
      await page.click('#more-btn'); await pause(250);
      await page.click('#today-btn');
      await pause(400);
      const s = await page.evaluate(() => ({
        ouvert: document.getElementById('today-overlay').classList.contains('open'),
        date: document.getElementById('today-date').textContent,
        reprendre: !document.getElementById('today-resume-wrap').hidden,
      }));
      const pb = [!s.ouvert && "l'écran ne s'ouvre pas", s.ouvert && (s.date === '—' || !s.date) && 'date non renseignée',
        s.ouvert && !s.reprendre && 'section « Reprendre » absente alors qu\'un chapitre a été consulté'];
      await page.click('#today-close').catch(() => {});
      await pause(200);
      if (await ouvert('today-overlay')) pb.push('« Continuer » ne ferme pas l\'écran');
      return pb;
    });

    /* ---------- Relance : dernier chapitre consulté, sans « Aujourd'hui » ---------- */
    await etape('relance sans #hash : dernier chapitre consulté, « Aujourd\'hui » fermé', async () => {
      await naviguer(page, autre.id, 'flash');
      await page.goto(ctx.url(), { waitUntil: 'load', timeout: 60000 });
      await attendreApp(page);
      await pause(400);
      const s = await page.evaluate(id => ({
        aujourdhui: document.getElementById('today-overlay').classList.contains('open'),
        panneau: (document.querySelector('#chap-' + id + ' .panel.active') || {}).id,
      }), autre.id);
      s.chap = await visible();
      return [
        s.aujourdhui && "l'écran Aujourd'hui s'ouvre au lancement",
        s.chap !== 'chap-' + autre.id && 'chapitre affiché : ' + s.chap + ' au lieu de chap-' + autre.id,
        s.panneau !== autre.prefix + '-flash' && 'onglet actif : ' + s.panneau + ' au lieu de ' + autre.prefix + '-flash',
      ];
    });

    /* ---------- Fenêtres secondaires ---------- */
    for (const [nom, menu, bouton, fenetre] of [
      ['formulaire du chapitre', '#more-btn', '#formula-btn', 'formula-overlay'],
      ['cartes signalées', '#more-btn', '#flag-btn', 'flag-overlay'],
      ['calcul mental', '#study-btn', '#drill-btn', 'drill-overlay'],
    ]) {
      await etape('fenêtre « ' + nom + ' » : ouverture, raccourcis de la page inactifs derrière, Échap', async () => {
        await naviguer(page, 'rlc', 'cours');
        await page.click(menu);
        await pause(200);
        await page.click(bouton);
        await pause(500);
        const s = await page.evaluate(id => { const o = document.getElementById(id); return o ? { ouvert: o.classList.contains('open'), n: o.innerText.trim().length } : null; }, fenetre);
        if (!s) return ['#' + fenetre + ' absent'];
        const avant = await visible();
        await page.keyboard.press('n');            // « chapitre suivant » : sans effet derrière une fenêtre
        await pause(400);
        const apres = await visible();
        await page.keyboard.press('Escape');
        await pause(200);
        return [!s.ouvert && 'la fenêtre ne s\'ouvre pas', s.ouvert && s.n < 20 && 'fenêtre vide',
          apres !== avant && 'la touche n change de chapitre derrière la fenêtre (' + apres + ')',
          (await ouvert(fenetre)) && 'Échap ne ferme pas la fenêtre'];
      });
    }

    /* ---------- Formulaire : jamais d'entrée vers une fenêtre vide ----------
       26 chapitres (anglais, constantes, trois de fabrication en SI, trois d'informatique) n'ont aucune formule à
       regrouper : l'action « Formulaire » de l'intercalaire, du menu Plus et d'Aujourd'hui y est
       masquée ; ailleurs (rlc), elle est affichée et la fenêtre contient des formules. */
    await etape('Formulaire : entrées masquées sans formule à regrouper (pytypes, anglais), affichées et fenêtre remplie sinon (rlc)', async () => {
      const pb = [];
      const ang = await page.evaluate(() => (CHAPTERS.find(x => x.matiere === 'anglais') || {}).id);
      for (const [id, attendu] of [['rlc', true], ['pytypes', false], [ang, false]]) {
        if (!id) continue;
        await naviguer(page, id, 'cours');
        const ctb = await page.evaluate(i => { const b = document.querySelector('#chap-' + i + ' .chap-title-banner [data-ctb="formulaire"]'); return !!(b && b.getClientRects().length); }, id);
        await page.click('#more-btn'); await pause(250);
        const menu = await page.evaluate(() => !!document.getElementById('formula-btn').getClientRects().length);
        await page.keyboard.press('Escape'); await pause(200);
        await page.evaluate(() => window.todayOpen()); await pause(300);
        const auj = await page.evaluate(() => !!document.getElementById('today-formula').getClientRects().length);
        await page.keyboard.press('Escape'); await pause(200);
        if (ctb !== attendu || menu !== attendu || auj !== attendu) pb.push(id + ' : « Formulaire » ' + (attendu ? 'masqué' : 'affiché') + ' (intercalaire ' + ctb + ', menu Plus ' + menu + ', Aujourd\'hui ' + auj + ')');
        if (attendu) {
          await page.click('#chap-' + id + ' .chap-title-banner [data-ctb="formulaire"]');
          await page.waitForFunction(() => !/Préparation/.test(document.getElementById('formula-body').textContent), null, { timeout: 15000 }).catch(() => {});
          const n = await page.evaluate(() => document.querySelectorAll('#formula-body .fsheet-f').length);
          if (!n) pb.push(id + ' : fenêtre Formulaire sans formule');
          await page.keyboard.press('Escape'); await pause(200);
        }
      }
      return pb;
    });

    /* ---------- Focus des fenêtres (relecture accessibilité, tour 1) ----------
       Tab depuis le dernier élément et Maj+Tab depuis le premier restent dans la fenêtre ;
       Échap rend le focus au bouton qui l'a ouverte (ou au bouton du menu d'origine). Les
       éléments atteignables sont calculés ici, indépendamment du site (sans les <use href>). */
    await etape('fenêtres : focus piégé (Tab, Maj+Tab) et rendu au bouton d\'origine (Échap)', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      const bord = (id, dernier) => page.evaluate(([id, dernier]) => {
        const ov = document.getElementById(id);
        const f = Array.from(ov.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'))
          .filter(e => e.tabIndex >= 0 && !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
        const e = dernier ? f[f.length - 1] : f[0];
        if (e) e.focus();
        return !!e && document.activeElement === e;
      }, [id, dernier]);
      const dedans = id => page.evaluate(id => document.getElementById(id).contains(document.activeElement), id);
      for (const [nom, menu, bouton, fenetre, retour] of [
        ['Aujourd\'hui', '#more-btn', '#today-btn', 'today-overlay', 'more-btn'],
        ['Bilan', '#more-btn', '#dash-btn', 'dash-overlay', 'more-btn'],
        ['quiz (configuration)', '#study-btn', '#quiz-btn', 'quiz-overlay', 'study-btn'],
        ['formulaire', '#more-btn', '#formula-btn', 'formula-overlay', 'more-btn'],
      ]) {
        if (menu) { await page.focus(menu); await page.keyboard.press('Enter'); await pause(300); }
        await page.focus(bouton); await page.keyboard.press('Enter'); await pause(600);
        if (!(await ouvert(fenetre))) { pb.push(nom + ' : la fenêtre ne s\'ouvre pas'); await fermerOverlays(page).catch(() => {}); continue; }
        // juste après l'ouverture, le focus est sur la boîte (tabindex=-1) : Maj+Tab natif sortait derrière
        await page.keyboard.press('Shift+Tab'); await pause(80);
        if (!(await dedans(fenetre))) pb.push(nom + ' : Maj+Tab juste après l\'ouverture (focus sur la boîte) sort de la fenêtre');
        if (!(await bord(fenetre, true))) pb.push(nom + ' : dernier élément non focalisable');
        await page.keyboard.press('Tab'); await pause(80);
        if (!(await dedans(fenetre))) pb.push(nom + ' : Tab depuis le dernier élément sort de la fenêtre');
        await bord(fenetre, false);
        await page.keyboard.press('Shift+Tab'); await pause(80);
        if (!(await dedans(fenetre))) pb.push(nom + ' : Maj+Tab depuis le premier élément sort de la fenêtre');
        await page.keyboard.press('Escape'); await pause(500);
        const a = await page.evaluate(() => document.activeElement && document.activeElement !== document.body ? document.activeElement.id || document.activeElement.className : 'BODY');
        if (a !== retour) pb.push(nom + ' : focus rendu à ' + a + ' au lieu de #' + retour);
      }
      return pb;
    });

    /* ---------- Année : passage automatique réversible (relecture fonctionnelle, tour 1) ---------- */
    await etape('année : un chapitre de 2ᵉ année ouvert en passant ne laisse pas la 2ᵉ année acquise ; un choix manuel reste', async () => {
      const annee = () => page.evaluate(() => ({ store: Store.get('year'), courante: window.__currentYear() }));
      const choisir = y => page.evaluate(y => { const b = document.querySelector('.mob-year-btn[data-year="' + y + '"]'); if (b) b.click(); return !!b; }, y);
      await naviguer(page, 'rlc', 'cours');
      await choisir(1); await pause(200);
      await naviguer(page, 'fpv', 'cours');                // chapitre de 2ᵉ année : passage automatique
      const a = await annee();
      await naviguer(page, 'rlc', 'cours');                // retour à la 1ʳᵉ année
      const b = await annee();
      await choisir(2); await pause(200);                   // 2ᵉ année choisie à la main
      const chap = await visible();
      await naviguer(page, 'signaux', 'cours');
      const c = await annee();
      await choisir(1); await pause(200);
      return [
        a.courante !== 2 && 'chapitre de 2ᵉ année : année courante ' + a.courante + ' au lieu de 2',
        b.courante !== 1 && 'retour à un chapitre de 1ʳᵉ année : année courante ' + b.courante + ' (Store ' + b.store + ') au lieu de 1',
        chap !== 'chap-rlc' && 'la bascule d\'année change le chapitre affiché (' + chap + ')',
        c.courante !== 2 && '2ᵉ année choisie à la main puis chapitre de 1ʳᵉ année : année ' + c.courante + ' au lieu de 2',
      ];
    });

    /* ---------- « Dans ce chapitre » sans rail (1100 px) ---------- */
    await etape('« Dans ce chapitre » dans le menu Plus à 1100 px (pas de rail)', async () => {
      const taille = page.viewportSize();
      await page.setViewportSize({ width: 1100, height: 850 });
      await pause(400);
      await naviguer(page, 'rlc', 'cours');
      await page.click('#more-btn'); await pause(300);
      const s = await page.evaluate(() => {
        const t = document.getElementById('more-toc');
        return { visible: !!(t && !t.hidden && t.getClientRects().length), n: t ? t.querySelectorAll('.more-toc-list > *').length : 0, rail: !!document.querySelector('#chap-rail .toc-item, #chap-rail .rail-bloc') && !!(document.getElementById('chap-rail') || {}).offsetParent };
      });
      await page.keyboard.press('Escape'); await pause(200);
      await page.setViewportSize(taille); await pause(400);
      return [!s.visible && !s.rail && 'ni rail ni « Dans ce chapitre » dans le menu Plus à 1100 px',
        s.visible && s.n < 3 && '« Dans ce chapitre » ne liste que ' + s.n + ' section(s)'];
    });

    /* ---------- Bilan : « Réviser mes points faibles » = cartes faibles seulement ---------- */
    await etape('Bilan : « Réviser mes points faibles » lance autant de cartes que son compteur (jamais vues exclues)', async () => {
      await naviguer(page, 'rlc', 'flash');
      await page.evaluate(() => { const f = window.FLASH_INSTANCES.rlc; f.rate(0); f.rate(1); f.rate(2); });
      await pause(200);
      await page.click('#more-btn'); await pause(250);
      await page.click('#dash-btn'); await pause(700);
      const n = await page.evaluate(() => { const b = document.getElementById('dash-revise-btn'); return b ? parseInt(b.querySelector('.count').textContent, 10) : null; });
      if (n === null) return ['bouton « Réviser mes points faibles » absent après deux cartes faibles'];
      await page.click('#dash-revise-btn'); await pause(700);
      const p = await page.evaluate(() => (document.getElementById('quiz-progress-text') || {}).textContent || '');
      const total = parseInt((p.split('/')[1] || '').trim(), 10);
      return [total !== n && 'le quiz lancé compte ' + total + ' carte(s) pour un compteur de ' + n + ' (« ' + p + ' »)'];
    });


    /* ---------- Onglet Cartes (ordinateur) : notation au-dessus du pli, quel que soit le titre ---------- */
    await etape('onglet Cartes à 1280 × 800 : « Afficher la réponse » et la notation au-dessus du pli (titres de 1, 2 et 3 lignes)', async () => {
      const pb = [];
      const taille = page.viewportSize();
      await page.setViewportSize({ width: 1280, height: 800 }); await pause(400);
      for (const id of ['rlc', 'thermoouv', 'signum']) {
        await naviguer(page, id, 'flash');
        await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); });
        await pause(500);
        const m = await page.evaluate(id => {
          const p = document.getElementById(CHAPTERS_BY_ID[id].prefix + '-flash');
          const r = p && Array.from(p.querySelectorAll('.fc-reveal')).find(b => b.getClientRects().length);
          const t = document.querySelector('#chap-' + id + ' > .chap-title-banner .ctb-title');
          return { bas: r ? Math.round(r.getBoundingClientRect().bottom) : null, vh: innerHeight,
            lignes: t ? Math.round(t.getBoundingClientRect().height / (parseFloat(getComputedStyle(t).lineHeight) || 1)) : 0 };
        }, id);
        if (m.bas === null) { pb.push(id + ' : « Afficher la réponse » introuvable'); continue; }
        if (m.bas > m.vh) pb.push(id + ' (titre sur ' + m.lignes + ' ligne(s)) : « Afficher la réponse » finit à ' + m.bas + ' px pour ' + m.vh);
        await page.evaluate(id => window.FLASH_INSTANCES[CHAPTERS_BY_ID[id].prefix].flip(), id); await pause(500);
        const n = await page.evaluate(id => {
          const c = document.querySelector('#' + CHAPTERS_BY_ID[id].prefix + '-flash .flash-controls');
          return c && c.getClientRects().length ? Math.round(c.getBoundingClientRect().bottom) : null;
        }, id);
        if (n === null || n > m.vh) pb.push(id + ' : notation ' + (n === null ? 'absente' : 'finit à ' + n + ' px') + ' pour ' + m.vh);
        await page.evaluate(id => window.FLASH_INSTANCES[CHAPTERS_BY_ID[id].prefix].flip(), id); await pause(400);
      }
      await page.setViewportSize(taille); await pause(400);
      return pb;
    });

    /* ---------- Clavier : focus après le choix d'un chapitre, parcours d'une fiche et du quiz ---------- */
    await etape('clavier : focus après le choix d\'un chapitre (barre latérale), parcours d\'une fiche et du quiz sans chute sur <body>', async () => {
      const pb = [];
      const actif = () => page.evaluate(() => { const a = document.activeElement; return !a || a === document.body ? 'BODY' : (a.id ? '#' + a.id : '') + '.' + String(a.className || '').split(' ').join('.'); });
      await naviguer(page, 'rlc', 'cours');
      const ok = await page.evaluate(() => { const b = document.querySelector('#mob-chap-list .mob-chap-row[data-id="chap-signaux"] .mob-chap-item'); if (b) b.focus(); return !!b && document.activeElement === b; });
      if (!ok) pb.push('rangée « Signaux » introuvable dans la barre latérale');
      else {
        await page.keyboard.press('Enter'); await pause(700);
        const a = await actif();
        const ch = await visible();
        if (ch !== 'chap-signaux') pb.push('Entrée sur la rangée n\'ouvre pas le chapitre (' + ch + ')');
        if (a === 'BODY') pb.push('après le choix d\'un chapitre au clavier, le focus tombe sur <body>');
        const titre = await page.evaluate(() => document.title);
        if (!/Signaux/.test(titre)) pb.push('titre du document non mis à jour : « ' + titre + ' »');
      }
      // fiche : Afficher la réponse → 1re note ; note → Afficher la réponse
      await naviguer(page, 'rlc', 'flash');
      const rev = await page.evaluate(() => { const b = Array.from(document.querySelectorAll('#rlc-flash .fc-reveal')).find(x => x.getClientRects().length); if (b) b.focus(); return !!b && document.activeElement === b; });
      if (!rev) pb.push('« Afficher la réponse » non focalisable');
      else {
        await page.keyboard.press('Enter'); await pause(600);
        const a1 = await actif();
        if (!/flash-controls|hard|ok|easy/.test(a1) && !(await page.evaluate(() => !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('.flash-controls'))))) pb.push('fiche : après « Afficher la réponse », focus sur ' + a1 + ' au lieu d\'une note');
        await page.keyboard.press('Enter'); await pause(600);
        const a2 = await page.evaluate(() => !!(document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('fc-reveal')));
        if (!a2) pb.push('fiche : après la note, focus sur ' + (await actif()) + ' au lieu de « Afficher la réponse »');
      }
      // quiz : Commencer → Afficher la réponse → note → Afficher la réponse
      await page.evaluate(() => window.quizOpen()); await pause(500);
      await page.focus('#quiz-start-btn'); await page.keyboard.press('Enter'); await pause(600);
      if ((await actif()).indexOf('#quiz-reveal-btn') !== 0) pb.push('quiz : après « Commencer », focus sur ' + (await actif()));
      await page.keyboard.press('Enter'); await pause(600);
      if (!/quiz-rate-btn/.test(await actif())) pb.push('quiz : après « Afficher la réponse », focus sur ' + (await actif()));
      await page.keyboard.press('Enter'); await pause(600);
      if (!/quiz-reveal-btn|quiz-results/.test(await actif()) && (await actif()) === 'BODY') pb.push('quiz : après la note, le focus tombe sur <body>');
      const nom = await page.evaluate(() => { const b = document.getElementById('quiz-reveal-btn'); return b ? [b.getAttribute('aria-keyshortcuts'), (b.querySelector('.kbd-hint') || {}).getAttribute && b.querySelector('.kbd-hint').getAttribute('aria-hidden')] : []; });
      if (nom[0] !== 'Space' || nom[1] !== 'true') pb.push('« Afficher la réponse » : aria-keyshortcuts=' + nom[0] + ', aide clavier aria-hidden=' + nom[1]);
      return pb;
    });

    /* ---------- Focus jamais caché sous l'en-tête et les onglets collants (WCAG 2.4.11) ----------
       Maj+Tab en remontant les Exercices : le navigateur alignait l'élément focalisé sur le bord
       haut de la fenêtre, sous 103 px de barres (dégagé par le module de navigation) — défilement
       instantané (mouvement réduit) ET animé. Et l'inverse : le focus d'une commande COLLANTE
       (onglet, bouton de l'en-tête, focus rendu à « Plus ») ne fait jamais sauter la page (un
       scroll-padding sur <html> la faisait remonter de ≈ 450 px). */
    await etape('Maj+Tab sur #rlc/exos : l\'élément focalisé n\'est jamais caché sous l\'en-tête et les onglets collants ; focus d\'un onglet ou de l\'en-tête sans saut', async () => {
      const pb = [];
      for (const reduit of [true, false]) {
        await page.emulateMedia({ reducedMotion: reduit ? 'reduce' : 'no-preference' });
        await naviguer(page, 'rlc', 'exos');
        await page.evaluate(() => document.getElementById('next-chap-btn').focus());
        await pause(reduit ? 200 : 700);
        let vus = 0;
        for (let i = 0; i < 18; i++) {
          await page.keyboard.press('Shift+Tab'); await pause(reduit ? 120 : 600);
          const r = await page.evaluate(() => {
            const a = document.activeElement, p = document.getElementById('rlc-exos');
            if (!a || !p || !p.contains(a)) return null;
            const t = document.querySelector('#chap-rlc > nav.tabs').getBoundingClientRect(), b = a.getBoundingClientRect();
            return { el: (a.className || a.tagName).toString().split(' ')[0] + ' «' + (a.textContent || '').trim().slice(0, 20) + '»', haut: Math.round(b.top), onglets: Math.round(t.bottom) };
          });
          if (!r) continue;
          vus++;
          if (r.haut < r.onglets - 1) pb.push((reduit ? '' : '(défilement animé) ') + r.el + ' : haut à ' + r.haut + ' px, sous les onglets collés (bas à ' + r.onglets + ' px)');
        }
        if (!vus) pb.push('aucun élément du panneau Exercices atteint par Maj+Tab');
      }
      await page.emulateMedia({ reducedMotion: 'reduce' });
      // commandes collantes focalisées en milieu de page : la page reste où elle est
      await naviguer(page, 'rlc', 'cours');
      for (const [nom, sel] of [['onglet actif', '#chap-rlc > nav.tabs .tab.active'], ['dernier onglet', '#chap-rlc > nav.tabs .tab:last-child'], ['« Plus » de l\'en-tête', '#more-btn'], ['recherche de l\'en-tête', '#search-btn']]) {
        const saut = await page.evaluate(async s => {
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          window.scrollTo(0, 3000); await new Promise(r => setTimeout(r, 250));
          const y0 = window.scrollY; document.querySelector(s).focus(); await new Promise(r => setTimeout(r, 250));
          return Math.round(window.scrollY - y0);
        }, sel);
        if (Math.abs(saut) > 4) pb.push('focus de ' + nom + ' à mi-page : la page saute de ' + saut + ' px');
      }
      await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); window.scrollTo(0, 0); });
      await page.emulateMedia({ reducedMotion: null });
      return pb.slice(0, 6);
    });

    /* ---------- Blocs dépliables : intitulé = vrai bouton, contenu HORS du bouton ; solutions ----------
       Un .reveal entier en role=button faisait de tout son contenu déplié (texte, formules) le nom
       d'un seul bouton ; « Voir la solution » n'avait aucun état avant le 1er clic, puis changeait de
       libellé EN PLUS d'aria-expanded (état annoncé deux fois). */
    await etape('blocs dépliables (.reveal, « Voir la solution ») : bouton d\'intitulé, aria-expanded dès l\'affichage, libellé fixe, Entrée / Espace', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      const src = await page.evaluate(() => {
        const rs = Array.from(document.querySelectorAll('.chapter .reveal'));
        return { n: rs.length,
          role: rs.filter(r => r.hasAttribute('role') || r.hasAttribute('tabindex')).length,
          sansBouton: rs.filter(r => { const b = r.querySelector(':scope > .reveal-btn'); return !b || !b.getAttribute('aria-controls') || !document.getElementById(b.getAttribute('aria-controls')); }).length,
          // (une formule EN LIGNE dans la question de l'intitulé est permise : « Calculer ω0 et Q pour R = 10 Ω »)
          contenuDansBouton: rs.filter(r => r.querySelector('.reveal-btn .content, .reveal-btn p, .reveal-btn mjx-container[display="true"]')).length };
      });
      if (!src.n) pb.push('aucun .reveal dans les chapitres');
      if (src.role) pb.push(src.role + ' .reveal encore en role=button / tabindex (tout le contenu devient le nom du bouton)');
      if (src.sansBouton) pb.push(src.sansBouton + ' .reveal sans bouton d\'intitulé relié à son contenu (aria-controls)');
      if (src.contenuDansBouton) pb.push(src.contenuDansBouton + ' .reveal dont le contenu est DANS le bouton');
      const sel = '#rlc-cours .reveal';
      await page.evaluate(s => { const b = document.querySelector(s + ' > .reveal-btn'); b.scrollIntoView({ block: 'center' }); b.focus(); }, sel);
      await page.keyboard.press('Enter'); await pause(300);
      const ouvert = await page.evaluate(s => { const r = document.querySelector(s), b = r.querySelector(':scope > .reveal-btn'); return [r.classList.contains('open'), b.getAttribute('aria-expanded'), b.textContent.length < 200]; }, sel);
      if (!ouvert[0] || ouvert[1] !== 'true') pb.push('Entrée sur l\'intitulé du 1er mémo : open=' + ouvert[0] + ', aria-expanded=' + ouvert[1]);
      if (!ouvert[2]) pb.push('nom du bouton du mémo déplié trop long (contenu inclus ?)');
      await page.keyboard.press(' '); await pause(300);
      const ferme = await page.evaluate(s => { const r = document.querySelector(s); return [r.classList.contains('open'), r.querySelector(':scope > .reveal-btn').getAttribute('aria-expanded')]; }, sel);
      if (ferme[0] || ferme[1] !== 'false') pb.push('Espace sur l\'intitulé du mémo déplié : open=' + ferme[0] + ', aria-expanded=' + ferme[1]);
      await naviguer(page, 'rlc', 'exos');
      const sols = await page.evaluate(() => Array.from(document.querySelectorAll('#rlc-exos .toggle-sol')).map(b => [b.getAttribute('aria-expanded'), !!document.getElementById(b.getAttribute('aria-controls') || '-')]));
      if (!sols.length) pb.push('aucun « Voir la solution » dans rlc-exos');
      const sansEtat = sols.filter(s => s[0] !== 'false' || !s[1]).length;
      if (sansEtat) pb.push(sansEtat + ' « Voir la solution » sans aria-expanded="false" ni aria-controls avant le 1er clic');
      const ts = '#rlc-exos .toggle-sol';
      const avant = await page.evaluate(s => { const b = document.querySelector(s); b.scrollIntoView({ block: 'center' }); b.focus(); return b.textContent.trim(); }, ts);
      await page.keyboard.press('Enter'); await pause(400);
      const apres = await page.evaluate(s => { const b = document.querySelector(s); return [b.textContent.trim(), b.getAttribute('aria-expanded'), b.nextElementSibling.classList.contains('shown')]; }, ts);
      if (apres[1] !== 'true' || !apres[2]) pb.push('Entrée sur « ' + avant + ' » : aria-expanded=' + apres[1] + ', solution affichée=' + apres[2]);
      if (apres[0] !== avant) pb.push('libellé changé au dépliage (« ' + avant + ' » → « ' + apres[0] + ' ») en plus d\'aria-expanded');
      await page.keyboard.press('Enter'); await pause(300);
      return pb;
    });

    /* ---------- Tiroir modal et menu ouvert à la souris : raccourcis muets derrière ---------- */
    await etape('tiroir modal (1024 px) et menu Plus ouvert à la souris : role=dialog, arrière-plan inerte, « n » sans effet', async () => {
      const pb = [];
      const taille = page.viewportSize();
      await page.setViewportSize({ width: 1024, height: 800 }); await pause(400);
      await naviguer(page, 'rlc', 'cours');
      const h0 = await page.evaluate(() => location.hash);
      await page.click('#nav-toggle-btn'); await pause(600);
      // arrière-plan : #app-main (le chapitre, très lourd) hors de l'arbre d'accessibilité par
      // aria-hidden (inert y recalculait le style de tout le chapitre : ≈ 0,8 s au téléphone),
      // le reste (en-têtes, « haut de page », lien d'évitement) inerte ; focus jamais dans le chapitre
      const arr = () => page.evaluate(() => { const am = document.getElementById('app-main'); return { cache: am.getAttribute('aria-hidden'), inertAm: !!am.inert,
        inert: ['site-header', 'mob-header', 'back-to-top', 'skip-link'].filter(id => { const e = document.getElementById(id); return e && e.inert; }).length }; });
      const t = await page.evaluate(() => { const d = document.getElementById('mob-drawer'); return { open: d.classList.contains('open'), role: d.getAttribute('role'), modal: d.getAttribute('aria-modal') }; });
      const ta = await arr();
      if (!t.open) pb.push('le tiroir ne s\'ouvre pas à 1024 px');
      if (t.role !== 'dialog' || t.modal !== 'true') pb.push('tiroir ouvert : role=' + t.role + ', aria-modal=' + t.modal);
      if (ta.cache !== 'true') pb.push('tiroir ouvert : #app-main sans aria-hidden="true" (arrière-plan lu par les lecteurs d\'écran)');
      if (ta.inertAm) pb.push('tiroir ouvert : #app-main rendu inerte (recalcul du style de tout le chapitre)');
      if (ta.inert < 2) pb.push('tiroir ouvert : en-têtes non inertes (' + ta.inert + ')');
      const fuite = await page.evaluate(() => { const b = document.querySelector('#app-main .tab'); if (b) b.focus(); const a = document.activeElement; return !!(a && document.getElementById('app-main').contains(a)); });
      if (fuite) pb.push('tiroir ouvert : le focus peut entrer dans le chapitre caché derrière');
      for (const k of ['n', '3', 'g']) { await page.keyboard.press(k); await pause(250); }
      const h1 = await page.evaluate(() => location.hash);
      if (h1 !== h0) pb.push('touches n / 3 / g derrière le tiroir : ' + h0 + ' → ' + h1);
      await page.keyboard.press('Escape'); await pause(500);
      const f = await page.evaluate(() => document.getElementById('mob-drawer').getAttribute('role'));
      const fa = await arr();
      if (f || fa.cache !== null || fa.inert) pb.push('tiroir refermé : role=' + f + ', aria-hidden sur #app-main=' + fa.cache + ', éléments inertes=' + fa.inert);
      await page.setViewportSize(taille); await pause(400);
      await naviguer(page, 'rlc', 'cours');
      await page.click('#more-btn'); await pause(300);
      await page.keyboard.press('n'); await pause(400);
      const h2 = await page.evaluate(() => location.hash);
      if (h2 !== h0) pb.push('« n » avec le menu Plus ouvert à la souris : ' + h0 + ' → ' + h2);
      await page.keyboard.press('Escape'); await pause(200);
      return pb;
    });

    /* ---------- Contraste élevé : appliqué dans les deux thèmes ---------- */
    await etape('contraste élevé (prefers-contrast: more) : encre 3 = encre 2 et filets = --field, en clair ET en sombre', async () => {
      const pb = [];
      await page.emulateMedia({ contrast: 'more' }); await pause(200);
      for (const th of ['light', 'dark']) {
        await page.evaluate(t => window.__setTheme(t), th); await pause(300);
        const v = await page.evaluate(() => { const c = getComputedStyle(document.documentElement); const g = n => c.getPropertyValue(n).trim(); return { t3: g('--text-3'), t2: g('--text-2'), line: g('--line'), field: g('--field') }; });
        if (v.t3 !== v.t2) pb.push(th + ' : --text-3 ' + v.t3 + ' ≠ --text-2 ' + v.t2);
        if (v.line !== v.field) pb.push(th + ' : --line ' + v.line + ' ≠ --field ' + v.field);
      }
      await page.emulateMedia({ contrast: null }); await page.evaluate(() => window.__setTheme('light')); await pause(300);
      return pb;
    });

    /* ---------- Couleurs forcées (contraste élevé de Windows) : repères d'état conservés ---------- */
    await etape('couleurs forcées (forced-colors: active) : soulignement de l\'onglet actif, intercalaire et rangée courante visibles', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'flash');
      await page.emulateMedia({ forcedColors: 'active' }); await pause(300);
      const r = await page.evaluate(() => {
        const sys = document.createElement('span'); sys.style.cssText = 'position:absolute;forced-color-adjust:none;color:Highlight'; document.body.appendChild(sys);
        const hl = getComputedStyle(sys).color; sys.remove();
        const t = document.querySelector('#chap-rlc > nav.tabs .tab.active'), m = document.querySelector('.mat-tab.active'), row = document.querySelector('#mob-chap-list .mob-chap-row.cur');
        return { hl, souligne: t ? getComputedStyle(t, '::after').backgroundColor : '', inter: m ? getComputedStyle(m).outlineStyle : 'absent', rail: row ? getComputedStyle(row, '::before').backgroundColor : null };
      });
      if (r.souligne !== r.hl) pb.push('onglet actif : soulignement ' + r.souligne + ' (Highlight = ' + r.hl + ')');
      if (r.inter !== 'solid') pb.push('intercalaire de matière actif sans contour (' + r.inter + ')');
      if (r.rail !== null && r.rail !== r.hl) pb.push('rangée courante de la navigation : rail ' + r.rail);
      await page.emulateMedia({ forcedColors: 'none' }); await pause(200);
      return pb;
    });

    /* ---------- Recherche : frappe légère (composition à la pause), liste MathJax stable ---------- */
    await etape('recherche : aucune composition MathJax pendant la frappe, composition à la pause, liste interne de MathJax stable', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      await page.click('#search-btn'); await pause(500);
      await page.keyboard.type('pulsation propre', { delay: 40 });
      await pause(120);
      const pendant = await page.evaluate(() => document.querySelectorAll('#search-results mjx-container').length);
      if (pendant) pb.push(pendant + ' formule(s) composée(s) 120 ms après la dernière touche (composition à chaque frappe)');
      await pause(2500);
      const apres = await page.evaluate(() => document.querySelectorAll('#search-results mjx-container').length);
      if (!apres) pb.push('aucune formule composée dans les résultats après la pause');
      const n = () => page.evaluate(() => { try { return Array.from(MathJax.startup.document.math).length; } catch (e) { return -1; } });
      const avant = await n();
      for (let i = 0; i < 10; i++) { await page.fill('#search-input', ['champ électrique', 'impédance', 'énergie cinétique'][i % 3] + ' '.repeat(i % 2)); await pause(700); }
      await page.fill('#search-input', 'pulsation propre'); await pause(2500);
      const fin = await n();
      if (avant >= 0 && fin - avant > 50) pb.push('liste interne de MathJax : ' + avant + ' → ' + fin + ' après 10 recherches (formules des anciens résultats jamais retirées)');
      await page.keyboard.press('Escape'); await pause(200);
      return pb;
    });

    /* ---------- Impression de l'onglet Exercices filtré ---------- */
    await etape('impression de l\'onglet Exercices filtré : exercices affichés seulement, sélection indiquée en page de garde', async () => {
      await naviguer(page, 'rlc', 'exos'); await pause(300);
      const ok = await page.evaluate(() => { const b = document.querySelector('#rlc-exos .exo-tools button[data-niveau="3"]'); if (b) b.click(); return !!b; });
      if (!ok) return ['filtre de difficulté absent de rlc-exos'];
      await pause(300);
      const vus = await page.evaluate(() => Array.from(document.querySelectorAll('#rlc-exos .exo')).filter(e => !e.classList.contains('filtre-masque')).length);
      await page.evaluate(() => { window.print = () => {}; printChapter(); });
      await pause(2500);
      const s = await page.evaluate(() => {
        const f = document.getElementById('print-iframe'); const d = f && f.contentDocument;
        return d ? { blocs: d.querySelectorAll('.sec-block').length, sel: (d.querySelector('.cover-selection') || {}).textContent || '' } : null;
      });
      await page.evaluate(() => { const b = document.querySelector('#rlc-exos .exo-tools button[data-niveau="tous"]'); if (b) b.click(); });
      if (!s) return ['aucune iframe d\'impression générée'];
      return [s.blocs !== vus && s.blocs + ' exercice(s) imprimé(s) pour ' + vus + ' affiché(s)', !/Difficile/.test(s.sel) && 'sélection absente de la page de garde (« ' + s.sel + ' »)'];
    });

    /* ---------- Recherche groupée et aide clavier ---------- */
    await etape('recherche groupée par nature (matière de chaque ligne, ↓) ; aide clavier (« ? » et menu Plus › Raccourcis) et Échap', async () => {
      const pb = [];
      await naviguer(page, 'rlc', 'cours');
      await page.keyboard.press('Control+k');
      await pause(250);
      await page.fill('#search-input', 'bobine');
      await pause(500);
      const r = await page.evaluate(() => {
        const lignes = Array.from(document.querySelectorAll('#search-results .search-result'));
        return { groupes: Array.from(document.querySelectorAll('#search-results .sr-groupe-titre > span:first-child'), e => e.textContent),
          n: lignes.length, sansMat: lignes.filter(e => !e.dataset.mat).length, sel: lignes.filter(e => e.classList.contains('sel')).length };
      });
      if (r.groupes.length < 2) pb.push('résultats de « bobine » non groupés par nature (' + r.groupes.join(', ') + ')');
      if (r.sansMat) pb.push(r.sansMat + ' résultat(s) sans matière (data-mat)');
      if (r.sel !== 1) pb.push(r.sel + ' ligne(s) active(s) au lieu de 1');
      await page.keyboard.press('ArrowDown');
      const i = await page.evaluate(() => { const s = document.querySelector('#search-results .search-result.sel'); return s ? +s.dataset.i : -1; });
      if (r.n > 1 && i !== 1) pb.push('↓ ne choisit pas la 2ᵉ ligne (ligne ' + i + ')');
      await page.keyboard.press('Escape');
      await pause(200);
      if (await ouvert('search-overlay')) pb.push('Échap ne ferme pas la recherche');
      await page.keyboard.press('?');
      await pause(300);
      if (!(await ouvert('key-help-modal'))) pb.push('« ? » n\'ouvre pas l\'aide clavier');
      else {
        await page.keyboard.press('Escape');
        await pause(200);
        if (await ouvert('key-help-modal')) pb.push('Échap ne ferme pas l\'aide clavier');
      }
      // Entrée « Raccourcis » du menu Plus (souris, puis clavier) : ouvre l'aide ; Échap rend le focus à ⋯
      for (const mode of ['souris', 'clavier']) {
        if (mode === 'souris') { await page.click('#more-btn'); await pause(300); await page.click('#keys-btn'); }
        else { await page.focus('#more-btn'); await page.keyboard.press('Enter'); await pause(300); await page.focus('#keys-btn'); await page.keyboard.press('Enter'); }
        await pause(400);
        if (!(await ouvert('key-help-modal'))) { pb.push('menu Plus › Raccourcis (' + mode + ') n\'ouvre pas l\'aide clavier'); continue; }
        if (await ouvert('more-menu')) pb.push('menu Plus › Raccourcis (' + mode + ') : le menu reste ouvert');
        await page.keyboard.press('Escape'); await pause(300);
        const f = await page.evaluate(() => (document.activeElement || {}).id || 'BODY');
        if (f !== 'more-btn') pb.push('menu Plus › Raccourcis (' + mode + ') puis Échap : focus sur ' + f + ' au lieu de #more-btn');
      }
      return pb;
    });

    /* Un résultat de chaque nature (index chapitres/recherche.json, docs/chargement-chapitres.md) :
       le chapitre s'ouvre sur le bon onglet et l'élément visé est mis en évidence (.cours-target-flash),
       retrouvé par son rang une fois le chapitre chargé */
    await etape('recherche : un résultat de chaque nature ouvre son chapitre et met en évidence le bon élément', async () => {
      const pb = [];
      const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
      for (const [groupe, requete, titreDansCible] of [['Sections du cours', 'énergie', true], ['Définitions et propriétés', 'énergie', false],
        ['Méthodes', 'énergie', true], ['Formules', 'énergie', false], ['Exercices', 'énergie', true]]) {
        await naviguer(page, 'pybases', 'cours');
        await page.keyboard.press('Control+k');
        await pause(250);
        await page.fill('#search-input', requete);
        // index chargé (chapitres/recherche.json) : la requête est rejouée à son arrivée
        await page.waitForFunction(g => !!document.querySelector('#search-results .sr-groupe[aria-label="' + g + '"] .search-result'), groupe, { timeout: 10000 }).catch(() => {});
        const r = await page.evaluate(g => {
          const l = document.querySelector('#search-results .sr-groupe[aria-label="' + g + '"] .search-result');
          if (!l) return null;
          const t = l.querySelector('.sr-title');
          return { i: +l.dataset.i, titre: t ? t.textContent : '', meta: (l.querySelector('.sr-meta') || {}).textContent || '' };
        }, groupe);
        if (!r) { pb.push('« ' + requete + ' » : aucun résultat dans « ' + groupe + ' »'); await page.keyboard.press('Escape'); continue; }
        // (mise en évidence d'un essai précédent dans le même chapitre : effacée)
        await page.evaluate(() => document.querySelectorAll('.cours-target-flash').forEach(e => e.classList.remove('cours-target-flash')));
        await page.click('#sr-' + r.i);
        await pause(300);
        await page.waitForFunction(() => !(window.__navigationEnCours && window.__navigationEnCours()), null, { timeout: 15000 }).catch(() => {});
        await pause(500);
        const s = await page.evaluate(() => {
          const ch = Array.from(document.querySelectorAll('.chapter.active')).find(c => c.offsetParent !== null);
          const el = ch && ch.querySelector('.panel.active .cours-target-flash');
          return { chap: ch ? ch.id : null, el: !!el, texte: el ? el.textContent : '' };
        });
        if (!s.el) pb.push(groupe + ' : « ' + norm(r.titre).slice(0, 40) + ' » (' + norm(r.meta) + ') — aucun élément mis en évidence dans ' + s.chap);
        else if (titreDansCible && !norm(s.texte).includes(norm(r.titre).replace(/ …$/, '').slice(0, 25)))
          pb.push(groupe + ' : l\'élément mis en évidence ne contient pas « ' + norm(r.titre).slice(0, 40) + ' »');
      }
      return pb;
    });

    /* ---------- Composition progressive des formules (point 6, lot 5 : docs/chargement-chapitres.md) ---------- */
    await etape('formules composées au fil du défilement : écran d\'abord, suite au repos ; sauts (sommaire du rail, menu « Dans ce chapitre »), onglet repris et défilement sans TeX en clair à l\'écran ni décalage ; libellés de section', async () => {
      const pb = [];
      // TeX en clair dans l'écran : texte visible du chapitre affiché, hors formule composée et hors code
      const brutEcran = () => page.evaluate(() => {
        const ch = Array.from(document.querySelectorAll('.chapter.active')).find(c => c.offsetParent !== null);
        const p = ch && ch.querySelector('.panel.active');
        if (!p) return ['aucun panneau affiché'];
        const out = [], h = innerHeight, w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const n = w.currentNode, v = n.nodeValue;
          if (v.indexOf('\\(') < 0 && v.indexOf('$$') < 0) continue;
          const e = n.parentElement;
          if (!e || e.closest('mjx-container, code, pre, textarea') || !e.getClientRects().length) continue;
          const r = e.getBoundingClientRect();
          if (r.bottom > 0 && r.top < h) out.push(v.trim().slice(0, 60));
        }
        return out;
      });
      const finNav = () => page.waitForFunction(() => !(window.__navigationEnCours && window.__navigationEnCours()), null, { timeout: 15000 }).catch(() => {});
      const haut = id => page.evaluate(id => { const e = document.getElementById(id); return e ? Math.round(e.getBoundingClientRect().top) : null; }, id);

      // 1) Ouverture d'un chapitre long (≈ 1 000 formules) : l'écran est composé tout de suite
      await naviguer(page, 'ev', 'cours');
      await finNav();
      let b = await brutEcran();
      if (b.length) pb.push('ouverture : TeX en clair à l\'écran : « ' + b.slice(0, 2).join(' » « ') + ' »');
      const enCours = await page.evaluate(() => window.__compositionEnCours ? window.__compositionEnCours() : null);
      if (enCours === null) pb.push('window.__compositionEnCours absent');
      await pause(400);
      // libellés de section (sommaire, barre du téléphone, lastPos) : jamais pris sur du TeX en clair
      const labs = await page.evaluate(() => Array.from(document.querySelectorAll('.chapter.active .panel.active .course-section[data-toc-label]'))
        .map(s => s.dataset.tocLabel).filter(l => /\\\(|\\\)|\$\$/.test(l)));
      if (labs.length) pb.push(labs.length + ' libellé(s) de section en TeX : « ' + labs[0] + ' »');

      // 2) Saut par le sommaire du rail (dernière section) : composé jusque-là AVANT de défiler
      const cible = await page.evaluate(() => {
        const l = Array.from(document.querySelectorAll('#chap-rail .toc-list a.toc-item'));
        const a = l[l.length - 1];
        if (!a) return null;
        a.click();
        return a.dataset.targetId;
      });
      if (!cible) pb.push('sommaire du rail introuvable (fenêtre de 1 400 px)');
      else {
        await pause(1600);                                  // défilement doux
        const h1 = await haut(cible);
        b = await brutEcran();
        if (h1 === null || h1 < -5 || h1 > 300) pb.push('sommaire du rail : la dernière section est à ' + h1 + ' px du haut de l\'écran');
        if (b.length) pb.push('après le saut : TeX en clair à l\'écran : « ' + b.slice(0, 2).join(' » « ') + ' »');
        await pause(1500);                                  // la suite se compose au repos (plus bas)
        const h2 = await haut(cible);
        if (h1 !== null && Math.abs(h2 - h1) > 2) pb.push('après le saut, la section visée a bougé de ' + (h2 - h1) + ' px pendant la composition');

        // 3) Onglet quitté puis repris : même lecture, même position
        const pre = await page.evaluate(() => CHAPTERS_BY_ID.ev.prefix);
        await page.click('.tab[data-panel="' + pre + '-exos"]');
        await pause(500);
        b = await brutEcran();
        if (b.length) pb.push('onglet Exercices : TeX en clair à l\'écran : « ' + b.slice(0, 2).join(' » « ') + ' »');
        await page.click('.tab[data-panel="' + pre + '-cours"]');
        await pause(500);
        const h3 = await haut(cible);
        // (le retour d'onglet tombait déjà 6 px plus haut avant la composition progressive : on vérifie
        // seulement que la lecture est retrouvée, sans saut dû aux formules)
        if (h2 !== null && Math.abs(h3 - h2) > 10) pb.push('Cours repris : la section lue est à ' + h3 + ' px au lieu de ' + h2);
      }

      // 4) Menu « Dans ce chapitre » (bouton Plus, de 768 à 1 359 px) d'un autre chapitre long : dernière section
      const vp = page.viewportSize();
      await page.setViewportSize({ width: 1280, height: vp.height });
      await pause(300);
      await naviguer(page, 'coniques', 'cours');
      await finNav();
      await page.click('#more-btn');
      await pause(350);
      const sec = await page.evaluate(() => {
        const l = Array.from(document.querySelectorAll('#more-menu .more-toc-list .menu-item'));
        if (!l.length) return null;
        l[l.length - 1].click();
        const s = Array.from(document.querySelectorAll('.chapter.active .panel.active .course-section')).filter(x => x.offsetParent !== null).pop();
        return s ? s.id : null;
      });
      if (!sec) pb.push('menu « Dans ce chapitre » : aucune section');
      else {
        await pause(1600);
        const h = await haut(sec);
        b = await brutEcran();
        if (h === null || h < -5 || h > 300) pb.push('menu « Dans ce chapitre » : la dernière section est à ' + h + ' px du haut de l\'écran');
        if (b.length) pb.push('menu « Dans ce chapitre » : TeX en clair à l\'écran : « ' + b.slice(0, 2).join(' » « ') + ' »');
      }
      await page.setViewportSize(vp);
      await pause(300);

      // 5) Défilement continu d'un chapitre neuf : l'écran toujours composé, rien ne bouge sous les yeux
      await naviguer(page, 'fpv', 'cours');
      await finNav();
      let bouge = 0, bruts = 0;
      for (let k = 0; k < 14; k++) {
        await page.evaluate(() => window.scrollBy({ top: Math.round(innerHeight * 0.9), behavior: 'instant' }));
        await pause(60);
        const repere = await page.evaluate(() => {
          const e = document.elementFromPoint(innerWidth / 2 - 120, Math.round(innerHeight * 0.6));
          if (!e || !e.closest('.panel')) return null;
          e.setAttribute('data-repere-test', '1');
          return Math.round(e.getBoundingClientRect().top);
        });
        await pause(250);
        const apres = await page.evaluate(() => { const e = document.querySelector('[data-repere-test]'); if (!e) return null; const t = Math.round(e.getBoundingClientRect().top); e.removeAttribute('data-repere-test'); return t; });
        if (repere !== null && apres !== null && Math.abs(apres - repere) > 2) bouge++;
        if ((await brutEcran()).length) bruts++;
      }
      if (bouge) pb.push('défilement : le texte lu a bougé ' + bouge + ' fois sur 14 pendant la composition');
      if (bruts) pb.push('défilement : TeX en clair à l\'écran ' + bruts + ' fois sur 14 (250 ms après le geste)');

      // 6) La suite se compose seule, au repos : plus rien en clair dans le panneau
      const fini = await page.waitForFunction(() => !window.__compositionEnCours(), null, { timeout: 30000, polling: 250 }).then(() => true, () => false);
      if (!fini) pb.push('composition au repos inachevée au bout de 30 s');
      const reste = await page.evaluate(() => {
        const p = document.getElementById(CHAPTERS_BY_ID.fpv.prefix + '-cours'), w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        let n = 0;
        while (w.nextNode()) { const x = w.currentNode; if (/\\\(|\$\$/.test(x.nodeValue) && !x.parentElement.closest('mjx-container, code, pre')) n++; }
        return n;
      });
      if (reste) pb.push('après la composition au repos : ' + reste + ' texte(s) encore en TeX dans le Cours');
      return pb;
    });

    /* ---------- Impression (génération de l'iframe seulement) ---------- */
    await etape('impression du chapitre (document généré)', async () => {
      await naviguer(page, 'rlc', 'cours');
      await page.evaluate(() => { window.print = () => {}; printChapter(); });
      await pause(2500);
      const s = await page.evaluate(() => {
        const f = document.getElementById('print-iframe') || Array.from(document.querySelectorAll('iframe')).pop();
        try { const d = f && f.contentDocument; return d ? { titre: d.title, texte: d.body ? d.body.innerText.length : 0, base: !!d.querySelector('base') } : null; }
        catch (e) { return { erreur: e.message }; }
      });
      if (!s) return ['aucune iframe d\'impression générée'];
      return [s.erreur && s.erreur, !s.erreur && s.texte < 200 && 'document d\'impression quasi vide (' + s.texte + ' caractères)',
        !s.erreur && !s.base && 'balise <base> absente (les chemins vendor/… ne résoudraient pas)'];
    });

    /* ---------- Schémas interactifs et simulateurs chargés à la demande (docs/schemas-simulateurs.md) ---------- */
    await etape('schémas interactifs du cours et simulateurs à la demande : rien lu au démarrage, montés à l\'approche, réglages, rotation 3D, animation, libellés ≥ 12 px au téléphone, impression, repli si le fichier manque', async () => {
      const pb = [];
      const lusInteractifs = p => p.evaluate(() => performance.getEntriesByType('resource').map(r => r.name).filter(n => /\/chapitres\/interactif\//.test(n)).map(n => n.split('/').pop()));
      // a) page neuve sur RLC (sans schéma interactif) : aucun fichier de chapitres/interactif/ lu
      const neuve = await ctx.nouvellePage();
      await neuve.page.goto(ctx.url('#rlc/cours'), { waitUntil: 'load', timeout: 60000 });
      await attendreApp(neuve.page);
      await pause(800);
      const lus = await lusInteractifs(neuve.page);
      if (lus.length) pb.push('fichiers interactifs lus au démarrage : ' + lus.join(', '));
      // b) fichiers introuvables (hors ligne, jamais visités) : message, figure fixe de repli visible, aucune exception
      await neuve.contexte.route(/\/chapitres\/interactif\//, r => r.abort('internetdisconnected'));
      await naviguer(neuve.page, 'oemvide', 'cours');
      await neuve.page.evaluate(() => { const f = document.querySelector('figure[data-interactif="oev-opp"]'); if (f) f.scrollIntoView({ block: 'center' }); });
      await pause(1500);
      const repli = await neuve.page.evaluate(() => {
        const f = document.querySelector('figure[data-interactif="oev-opp"]');
        if (!f) return 'figure oev-opp absente';
        const s = f.querySelector(':scope > svg');
        return f.classList.contains('monte') ? 'figure montée malgré le fichier manquant'
          : !f.querySelector('.interactif-indispo') ? 'aucun message « indisponible »'
          : !(s && s.getClientRects().length) ? 'figure fixe de repli invisible' : '';
      });
      if (repli) pb.push('repli d\'un schéma : ' + repli);
      await neuve.page.evaluate(() => document.querySelector('.tab[data-panel="oev-simu"]').click());
      await pause(1000);
      if (!(await neuve.page.evaluate(() => !!document.querySelector('#oev-simu .interactif-indispo')))) pb.push('simulateur sans fichier : aucun message « indisponible »');
      neuve.journal.erreurs.filter(e => e.type === 'exception').forEach(e => pb.push('exception (fichier manquant) : ' + e.texte));
      await neuve.contexte.close().catch(() => {});

      // chapitres qui ont un fichier interactif (manifeste) : tous testés, au fil des lots
      const interactifs = await page.evaluate(() => Object.keys((window.__CHAPITRES && window.__CHAPITRES.i) || {}).filter(n => n !== 'commun' && CHAPTERS_BY_ID[n])
        .map(n => ({ id: n, pre: CHAPTERS_BY_ID[n].prefix, simu: CHAPTERS_BY_ID[n].panels.includes('simu') && (window.__simulateursADemande || []).includes(n) })));
      if (interactifs.length < 2) pb.push('manifeste : ' + interactifs.length + ' chapitre(s) interactif(s) seulement');
      // c) schémas du cours : montés à l'approche, réglages, rotation, animation
      for (const { id } of interactifs) {
        await naviguer(page, id, 'cours');
        const noms = await page.evaluate(id => Array.from(document.querySelectorAll('#chap-' + id + ' figure[data-interactif]')).map(f => f.getAttribute('data-interactif')), id);
        for (const nom of noms) {
          const sel = 'figure[data-interactif="' + nom + '"]';
          await page.evaluate(sel => { const f = document.querySelector(sel); if (f) f.scrollIntoView({ block: 'center' }); }, sel);
          const monte = await page.waitForFunction(sel => { const f = document.querySelector(sel); return f && f.classList.contains('monte'); }, sel, { timeout: 8000 }).then(() => true, () => false);
          if (!monte) { pb.push(nom + ' : pas monté à l\'approche'); continue; }
          const r = await page.evaluate(sel => {
            const f = document.querySelector(sel), svg = f.querySelector('.fig-scene svg');
            const out = { n: svg.childElementCount, repli: !!f.querySelector(':scope > svg:not([hidden])'), change: null, troisD: !!f.querySelector('.fig-3d'), tourne: null };
            const lect = f.querySelector('.fig-lecture');
            if (lect && lect.getAttribute('aria-pressed') === 'true') lect.click();          // figé pour comparer
            const inp = f.querySelector('.fig-reglages input[type="range"]');
            if (inp) {
              const avant = svg.innerHTML;
              inp.value = +inp.value === +inp.max ? inp.min : inp.max;
              inp.dispatchEvent(new Event('input', { bubbles: true }));
              out.change = svg.innerHTML !== avant;
            }
            if (out.troisD) {
              const sc = f.querySelector('.fig-3d'), avant = svg.innerHTML;
              sc.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
              out.tourne = svg.innerHTML !== avant;
            }
            return out;
          }, sel);
          if (r.n < 8) pb.push(nom + ' : scène presque vide (' + r.n + ' éléments)');
          if (r.repli) pb.push(nom + ' : figure fixe de repli encore visible après le montage');
          if (r.change === false) pb.push(nom + ' : le dessin ne réagit pas à son curseur');
          if (r.tourne === false) pb.push(nom + ' : la vue 3D ne tourne pas au clavier');
        }
      }
      // animation : l'onde plane avance quand on lance la lecture, et s'arrête à la pause
      await naviguer(page, 'oemvide', 'cours');
      await page.evaluate(() => document.querySelector('figure[data-interactif="oev-opp"]').scrollIntoView({ block: 'center' }));
      await pause(400);
      const anim = await page.evaluate(async () => {
        const f = document.querySelector('figure[data-interactif="oev-opp"]'), svg = f.querySelector('.fig-scene svg'), b = f.querySelector('.fig-lecture');
        if (b.getAttribute('aria-pressed') !== 'true') b.click();
        const a = svg.innerHTML; await new Promise(r => setTimeout(r, 400)); const joue = svg.innerHTML !== a;
        b.click(); await new Promise(r => setTimeout(r, 100));
        const c = svg.innerHTML; await new Promise(r => setTimeout(r, 400));
        return { joue, arrete: svg.innerHTML === c, etat: b.getAttribute('aria-pressed') };
      });
      if (!anim.joue) pb.push('oev-opp : l\'animation ne fait pas avancer l\'onde');
      if (!anim.arrete || anim.etat !== 'false') pb.push('oev-opp : la pause n\'arrête pas l\'animation');

      // d) au téléphone (colonne étroite) : gabarit étroit, libellés ≥ 12 px, pas de défilement horizontal
      await page.setViewportSize({ width: 390, height: 844 });
      await pause(700);
      for (const { id } of interactifs) {
        await naviguer(page, id, 'cours');
        await page.evaluate(() => document.querySelectorAll('.chapter.active figure[data-interactif]').forEach(f => f.scrollIntoView()));
        await page.evaluate(id => window.__figuresPretes && window.__figuresPretes(document.getElementById('chap-' + id)), id);
        await pause(600);
        const petits = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll('.chapter.active figure.monte').forEach(f => {
            if (!f.getClientRects().length) return;
            let mini = Infinity;
            f.querySelectorAll('.fig-scene svg text').forEach(t => {
              if (!t.textContent.trim() || !t.getClientRects().length) return;
              const fs = parseFloat(getComputedStyle(t).fontSize), m = t.getScreenCTM();
              if (fs && m) mini = Math.min(mini, fs * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)));
            });
            if (mini < 11.9) out.push(f.getAttribute('data-interactif') + ' : libellé de ' + mini.toFixed(1) + ' px');
            const svg = f.querySelector('.fig-scene svg'), vb = svg && svg.viewBox.baseVal;
            if (vb && vb.width) f.querySelectorAll('.fig-scene svg text').forEach(t => {
              if (!t.textContent.trim()) return;
              const b = t.getBBox();
              if (b.x < vb.x - 2 || b.x + b.width > vb.x + vb.width + 2) out.push(f.getAttribute('data-interactif') + ' : libellé coupé au bord « ' + t.textContent.trim().slice(0, 40) + ' »');
            });
            if (f.scrollWidth > f.clientWidth + 1 || f.classList.contains('defile')) out.push(f.getAttribute('data-interactif') + ' : défile en largeur');
          });
          return out;
        });
        petits.forEach(x => pb.push('téléphone : ' + x));
      }
      await page.setViewportSize({ width: 1400, height: 900 });
      await pause(500);

      // e) impression : schémas montés d'abord, scène dans la copie, sans réglages
      await naviguer(page, 'dispinterf', 'cours');
      await page.evaluate(() => { window.print = () => {}; printChapter(); });
      await pause(3000);
      const imp = await page.evaluate(() => {
        const d = document.getElementById('print-iframe') && document.getElementById('print-iframe').contentDocument;
        return d ? { scenes: d.querySelectorAll('.fig-scene svg').length, reglages: d.querySelectorAll('.fig-reglages, input[type="range"]').length } : null;
      });
      if (!imp) pb.push('impression : aucune iframe');
      else {
        if (imp.scenes < 4) pb.push('impression : ' + imp.scenes + ' schéma(s) interactif(s) sur 4 dans la copie');
        if (imp.reglages) pb.push('impression : réglages des schémas recopiés');
      }

      // f) simulateurs : chaque cas se dessine, mesures et badge renseignés ; rotation au glisser
      for (const { id, pre, simu } of interactifs.filter(c => c.simu)) {
        await naviguer(page, id, 'simu');
        const att = (await page.evaluate(pre => !!document.querySelector('#' + pre + '-simu [data-b3-mode]'), pre)) ? 'data-b3-mode' : 'data-' + pre + '-mode';
        await page.evaluate(id => window.__chargerInteractif(id), id);
        await pause(300);
        const modes = await page.evaluate(([pre, att]) => Array.from(document.querySelectorAll('#' + pre + '-simu [' + att + ']')).map(b => b.getAttribute(att)), [pre, att]);
        if (modes.length < 3) pb.push(pre + '-simu : ' + modes.length + ' cas seulement');
        for (const m of modes) {
          const r = await page.evaluate(async ([pre, att, m]) => {
            document.querySelector('#' + pre + '-simu [' + att + '="' + m + '"]').click();
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const cv = document.getElementById(pre + '-canvas'), g = cv.getContext('2d');
            const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0;
            for (let k = 3; k < d.length; k += 4 * 97) if (d[k]) n++;
            const vides = Array.from(document.querySelectorAll('#' + pre + '-simu .sim-info > div')).filter(x => x.style.display !== 'none' && /^—?$/.test(x.lastElementChild.textContent.trim()));
            return { peints: n, vides: vides.length, badge: (document.getElementById(pre + '-badge').textContent || '').trim() };
          }, [pre, att, m]);
          if (!r.peints) pb.push(pre + '-simu / ' + m + ' : toile vide');
          if (!r.badge) pb.push(pre + '-simu / ' + m + ' : badge vide');
          if (r.vides > 1) pb.push(pre + '-simu / ' + m + ' : ' + r.vides + ' mesures vides');
        }
      }
      await naviguer(page, 'oemvide', 'simu');
      await page.evaluate(() => document.querySelector('[data-oev-mode="oppm"]').click());
      const box = await page.locator('#oev-canvas').boundingBox();
      const az0 = await page.evaluate(() => document.getElementById('oev-az').value);
      await page.mouse.move(box.x + box.width / 2, box.y + 150);
      await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 80, box.y + 160, { steps: 6 }); await page.mouse.up();
      const az1 = await page.evaluate(() => document.getElementById('oev-az').value);
      if (az0 === az1) pb.push('oev-simu : glisser sur la vue 3D ne la fait pas tourner (azimut inchangé)');
      return pb;
    });

    /* ---------- Onglet Vidéos (thermochimie) ---------- */
    await etape('onglet Vidéos : aperçus locaux sans requête externe, lecteur YouTube créé au clic seulement (partie → start), une vidéo à la fois, hors ligne, impression', async () => {
      const pb = [];
      const LECTEUR = /^https:\/\/www\.youtube-nocookie\.com\/embed\//;
      // Lecteur factice : la requête part bien vers YouTube (c'est voulu, au clic), sans réseau réel
      await page.route(LECTEUR, r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>lecteur</title>' }));
      const ext0 = journal.externes.length;
      await naviguer(page, 'thermochimie', 'video');
      await pause(600);
      const s = await page.evaluate(() => {
        const p = document.getElementById('thc-video'), ch = document.getElementById('chap-thermochimie');
        const tab = document.querySelector('.tab[data-panel="thc-video"]');
        const img = p && p.querySelector('.vid-lancer img');
        return { actif: !!(p && p.classList.contains('active')), n: p ? p.querySelectorAll('.vid').length : 0,
          attendu: (window.__VIDEOS && window.__VIDEOS.thermochimie || []).length,
          iframes: document.querySelectorAll('#thc-video iframe').length, onglet: ch && ch.getAttribute('data-onglet'),
          cnt: tab && tab.querySelector('.cnt') ? tab.querySelector('.cnt').textContent : '',
          img: img ? { src: img.getAttribute('src'), w: img.naturalWidth } : null, titre: document.title, hash: location.hash,
          ordre: Array.from(document.querySelectorAll('#chap-thermochimie > nav.tabs > .tab')).map(t => t.dataset.panel.split('-').pop()).join(',') };
      });
      if (!s.actif) pb.push('panneau #thc-video non affiché après navigation');
      if (s.attendu < 3 || s.n !== s.attendu) pb.push(s.n + ' vidéo(s) affichée(s) pour ' + s.attendu + ' dans la table window.__VIDEOS');
      if (s.iframes) pb.push(s.iframes + ' lecteur(s) créé(s) avant tout clic');
      if (s.ordre !== 'cours,fiche,video,meth,flash,exos') pb.push('ordre des onglets : ' + s.ordre + ' (Vidéos attendu entre Fiche et Méthodes)');
      if (s.onglet !== 'video') pb.push('data-onglet = ' + s.onglet + ' sur la feuille');
      if (parseInt(s.cnt, 10) !== s.attendu) pb.push('effectif de l\'onglet Vidéos : « ' + s.cnt + ' » pour ' + s.attendu + ' vidéos');
      if (!s.img || !/^media\/videos\//.test(s.img.src) || !s.img.w) pb.push('aperçu local non chargé : ' + JSON.stringify(s.img));
      if (!/Vidéos/.test(s.titre) || s.hash !== '#thermochimie/video') pb.push('titre / hash : ' + s.titre + ' · ' + s.hash);
      if (journal.externes.length > ext0) pb.push('requête externe à l\'affichage de l\'onglet : ' + journal.externes.slice(ext0).map(e => e.url).join(' '));

      // Partie de la vidéo 2 → lecteur à ce moment
      await page.click('#thc-video-2 .vid-parties > summary');
      await page.click('#thc-video-2 .vid-saut[data-t="124"]');
      await pause(400);
      const src2 = await page.evaluate(() => { const f = document.querySelector('#thc-video-2 iframe'); return f ? f.src : ''; });
      if (!/youtube-nocookie\.com\/embed\/l9C4IiB3gVA\?/.test(src2) || !/[?&]start=124\b/.test(src2)) pb.push('partie 2:04 de la vidéo 2 : lecteur ' + (src2 || 'absent'));
      // Vidéo 1 lancée : la 2 retrouve son aperçu ; le focus suit le lecteur
      await page.focus('#thc-video-1 .vid-lancer');
      await page.keyboard.press('Enter');
      await pause(400);
      const t = await page.evaluate(() => ({ un: !!document.querySelector('#thc-video-1 iframe'), deux: !!document.querySelector('#thc-video-2 iframe'),
        apercu2: !!document.querySelector('#thc-video-2 .vid-lancer'), focus: (document.activeElement || {}).tagName }));
      if (!t.un) pb.push('Entrée sur « Lire » (vidéo 1) ne crée pas le lecteur');
      if (t.deux || !t.apercu2) pb.push('la vidéo 2 reste lancée quand la vidéo 1 démarre');
      if (t.focus !== 'IFRAME') pb.push('focus après « Lire » : ' + t.focus + ' (le lecteur attendu)');
      // Hors ligne : message, pas de lecteur. Les aperçus sont chargés à la demande (loading="lazy") :
      // on les charge tous AVANT de couper le réseau, sinon un aperçu entrant dans la zone de
      // chargement pendant le passage hors ligne échoue (requête du test, pas défaut du site).
      await page.evaluate(() => Promise.all([...document.querySelectorAll('#thc-video .vid-lancer img')].map(i => {
        i.loading = 'eager';
        return i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
      })));
      await page.context().setOffline(true);
      await page.click('#thc-video-3 .vid-lancer');
      await pause(300);
      const h = await page.evaluate(() => ({ f: !!document.querySelector('#thc-video-3 iframe'), m: (document.querySelector('#thc-video-3 .vid-msg') || {}).textContent || '' }));
      await page.context().setOffline(false);
      if (h.f || !/Hors connexion/.test(h.m)) pb.push('hors ligne : ' + (h.f ? 'lecteur créé' : 'message absent'));
      // Impression de l'onglet : titres et liens, pas de lecteur
      await page.evaluate(() => { window.print = () => {}; printChapter(); });
      await pause(2500);
      const imp = await page.evaluate(() => {
        const d = (document.getElementById('print-iframe') || {}).contentDocument;
        return d && d.body ? { liens: (d.body.innerText.match(/youtu\.be\/[\w-]+/g) || []).length, iframes: d.querySelectorAll('iframe').length } : null;
      });
      if (!imp) pb.push('aucun document d\'impression pour l\'onglet Vidéos');
      else if (imp.liens !== s.attendu || imp.iframes) pb.push('impression de l\'onglet Vidéos : ' + imp.liens + ' lien(s), ' + imp.iframes + ' lecteur(s)');
      // Seules les requêtes vers le lecteur, déclenchées par les clics, sont admises
      journal.externes = journal.externes.filter((e, i) => i < ext0 || !LECTEUR.test(e.url));
      await page.unroute(LECTEUR);
      await naviguer(page, 'thermochimie', 'cours');
      return pb;
    });

    /* ---------- Onglet Fiche (maxwell) ---------- */
    await etape('onglet Fiche : pages en images, Télécharger le PDF (vrai PDF, nom lisible), Imprimer et Ctrl+P (repli sans visionneuse : PDF dans un onglet), rail', async () => {
      const pb = [];
      await naviguer(page, 'maxwell', 'fiche');
      await pause(500);
      const s = await page.evaluate(() => {
        const p = document.getElementById('mxw-fiche'), f = (window.__FICHES || {}).maxwell;
        const tab = document.querySelector('.tab[data-panel="mxw-fiche"]');
        const dl = p && p.querySelector('.fiche-act[data-action="telecharger"]');
        const ouv = p && p.querySelector('.fiche-act[data-action="ouvrir"]');
        return { actif: !!(p && p.classList.contains('active')), f, pages: p ? p.querySelectorAll('.fiche-page img').length : 0,
          dl: dl ? { href: dl.getAttribute('href'), nom: dl.getAttribute('download') } : null,
          ouvrir: ouv ? { href: ouv.getAttribute('href'), cible: ouv.getAttribute('target') } : null,
          cnt: tab && tab.querySelector('.cnt') ? tab.querySelector('.cnt').textContent : '',
          ordre: Array.from(document.querySelectorAll('#chap-maxwell > nav.tabs > .tab')).map(t => t.dataset.panel.split('-').pop()).join(','),
          titre: document.title, hash: location.hash };
      });
      if (!s.actif) pb.push('panneau #mxw-fiche non affiché après navigation');
      if (!s.f || !s.f.p) pb.push('registre window.__FICHES sans la fiche maxwell');
      else if (s.pages !== s.f.p) pb.push(s.pages + ' page(s) affichée(s) pour ' + s.f.p + ' dans le registre');
      if (s.ordre !== 'cours,fiche,video,meth,flash,exos') pb.push('ordre des onglets : ' + s.ordre + ' (Fiche attendu juste après Cours)');
      if (!/^PDF/.test(s.cnt)) pb.push('pastille de l\'onglet Fiche : « ' + s.cnt + ' » (PDF attendu)');
      if (!s.dl || !/^fiches\/pdf\/maxwell\.pdf\?v=\w+$/.test(s.dl.href) || s.dl.nom !== 'Fiche PT - Équations de Maxwell et ARQS.pdf') pb.push('lien Télécharger : ' + JSON.stringify(s.dl));
      if (!s.ouvrir || s.ouvrir.href !== (s.dl && s.dl.href) || s.ouvrir.cible !== '_blank') pb.push('lien Ouvrir : ' + JSON.stringify(s.ouvrir));
      if (!/Fiche/.test(s.titre) || s.hash !== '#maxwell/fiche') pb.push('titre / hash : ' + s.titre + ' · ' + s.hash);
      // les pages s'affichent (images chargées à l'approche de l'écran)
      await page.evaluate(() => { const d = document.querySelector('#mxw-fiche .fiche-page:last-child'); if (d) d.scrollIntoView(); });
      const imgs = await page.waitForFunction(() => Array.from(document.querySelectorAll('#mxw-fiche .fiche-page img')).every(i => i.complete && i.naturalWidth > 1000), null, { timeout: 10000 })
        .then(() => true, () => false);
      if (!imgs) pb.push('pages de la fiche non affichées (aperçus fiches/apercus/ non chargés)');
      // Télécharger : un vrai PDF, sous un nom lisible
      try {
        const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.click('#mxw-fiche .fiche-act[data-action="telecharger"]')]);
        const chemin = await dl.path();
        const debut = require('fs').readFileSync(chemin).subarray(0, 5).toString('latin1');
        if (dl.suggestedFilename() !== 'Fiche PT - Équations de Maxwell et ARQS.pdf') pb.push('nom du fichier téléchargé : ' + dl.suggestedFilename());
        if (debut !== '%PDF-') pb.push('le fichier téléchargé n\'est pas un PDF (« ' + debut + ' »)');
      } catch (e) { pb.push('Télécharger le PDF : aucun téléchargement (' + String(e.message).split('\n')[0] + ')'); }
      // Imprimer, sans visionneuse PDF intégrée (Chromium sans écran) : le PDF s'ouvre dans un onglet, un message le dit.
      // Sans visionneuse, l'onglet télécharge le PDF au lieu de l'afficher (son adresse reste vide) :
      // on vérifie donc qu'un onglet s'ouvre ET qu'il va chercher la fiche (requête de navigation).
      const ouvreFiche = async (geste, nom) => {
        try {
          const [pop] = await Promise.all([
            page.waitForEvent('popup', { timeout: 8000 }),
            page.context().waitForEvent('request', { predicate: r => /\/fiches\/pdf\/maxwell\.pdf\?v=\w+$/.test(r.url()) && r.isNavigationRequest(), timeout: 8000 }),
            geste()]);
          await pop.close().catch(() => {});
        } catch (e) { pb.push(nom + ' : la fiche ne s\'ouvre pas dans un nouvel onglet (' + String(e.message).split('\n')[0] + ')'); }
      };
      await ouvreFiche(() => page.click('#mxw-fiche .fiche-act[data-action="imprimer"]'), 'Imprimer');
      const toast = await page.evaluate(() => Array.from(document.querySelectorAll('.toast')).map(t => t.textContent).join(' | '));
      if (!/imprimez-la|imprimer/i.test(toast)) pb.push('Imprimer : aucun message pour guider l\'impression (« ' + toast + ' »)');
      // Ctrl+P sur l'onglet Fiche : la fiche elle-même, pas une copie de la page
      await page.click('#mxw-fiche .fiche-meta');
      await ouvreFiche(() => page.keyboard.press('Control+p'), 'Ctrl+P');
      const copie = await page.evaluate(() => { const d = (document.getElementById('print-iframe') || {}).contentDocument; return !!(d && d.body && /Fiche de révision/.test(d.body.innerText || '')); });
      if (copie) pb.push('Ctrl+P sur l\'onglet Fiche imprime une copie de la page au lieu de la fiche');
      // rail du chapitre (grand écran) : les actions restent sous la main
      const rail = await page.evaluate(() => { const r = document.querySelector('#chap-rail .rail-fiche'); return r ? { dl: !!r.querySelector('[data-action="telecharger"][download]'), imp: !!r.querySelector('[data-action="imprimer"]'), vu: r.offsetParent !== null } : null; });
      if ((page.viewportSize() || {}).width >= 1360 && (!rail || !rail.vu || !rail.dl || !rail.imp)) pb.push('rail du chapitre sans les actions de la fiche : ' + JSON.stringify(rail));
      // touche 2 : l'onglet Fiche ; touche 7 : jusqu'au septième onglet quand il existe
      await naviguer(page, 'maxwell', 'cours');
      await page.click('#mxw-cours', { position: { x: 5, y: 5 } }).catch(() => {});
      await page.keyboard.press('2');
      await pause(300);
      const k2 = await page.evaluate(() => (document.querySelector('#chap-maxwell .panel.active') || {}).id);
      if (k2 !== 'mxw-fiche') pb.push('touche 2 : onglet ' + k2 + ' (mxw-fiche attendu)');
      await naviguer(page, 'maxwell', 'cours');
      return pb;
    });

    /* ---------- Lecture audio des cartes d'anglais (présence du bouton) ---------- */
    await etape('bouton de lecture audio sur une flashcard d\'anglais', async () => {
      const ang = await page.evaluate(() => { const c = CHAPTERS.find(x => x.matiere === 'anglais' && x.panels.includes('flash')); return c && c.id; });
      if (!ang) return [];
      await naviguer(page, ang, 'flash');
      const s = await page.evaluate(id => ({ ok: !!(window.__TTS && window.__TTS.ok), btn: !!document.querySelector('#chap-' + id + ' .flash-tts-btn') }), ang);
      return [s.ok && !s.btn && 'bouton .flash-tts-btn absent alors que la synthèse vocale est disponible'];
    });

    /* ---------- Raccourcis des cartes : tous les decks, garde de saisie, rien derrière le quiz ---------- */
    await etape('raccourcis des cartes (Espace, 1/2/3, flèches) sur un deck quelconque, garde de saisie et quiz', async () => {
      const pb = [];
      await naviguer(page, autre.id, 'flash');
      await pause(300);
      const lire = () => page.evaluate(p => ({
        verso: !!(FLASH_INSTANCES[p] && FLASH_INSTANCES[p].isFlipped && FLASH_INSTANCES[p].isFlipped()),
        panneau: (Array.from(document.querySelectorAll('.chapter.active .panel.active')).find(x => x.offsetParent) || {}).id,
        chap: (Array.from(document.querySelectorAll('.chapter.active')).find(x => x.offsetParent) || {}).id,
        notees: (Store.getJSON('flash:' + p, []) || []).filter(s => s && s.last !== null && s.last !== undefined).length,
        prog: (document.getElementById(p + '-flash-prog') || {}).textContent || '',
      }), autre.prefix);
      await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
      const s0 = await lire();
      await page.keyboard.press('2'); await pause(250);
      const s1 = await lire();
      if (s1.panneau !== autre.prefix + '-flash') pb.push('« 2 » au recto a changé d\'onglet (' + s1.panneau + ')');
      if (s1.notees !== s0.notees) pb.push('« 2 » au recto a noté une carte');
      await page.keyboard.press(' '); await pause(500);
      const s2 = await lire();
      if (!s2.verso) pb.push('Espace ne retourne pas la carte (' + autre.prefix + ')');
      await page.keyboard.press('3'); await pause(400);
      const s3 = await lire();
      if (s3.notees !== s0.notees + 1) pb.push('« 3 » au verso : ' + (s3.notees - s0.notees) + ' carte(s) notée(s) au lieu de 1');
      if (s3.verso) pb.push('après « 3 », la carte suivante est restée au verso');
      await page.keyboard.press('ArrowRight'); await pause(250);
      const s4 = await lire();
      if (s4.prog === s3.prog) pb.push('→ ne passe pas à la carte suivante (« ' + s4.prog + ' »)');
      // Garde de saisie : Espace dans un champ ne retourne rien
      await page.evaluate(() => { const i = document.createElement('input'); i.id = 'zz-saisie'; document.body.appendChild(i); i.focus(); });
      await page.keyboard.press(' '); await pause(300);
      if ((await lire()).verso) pb.push('Espace dans un champ de saisie a retourné la carte');
      await page.evaluate(() => { const i = document.getElementById('zz-saisie'); if (i) i.remove(); });
      // Quiz ouvert : les touches ne vont pas à la page derrière
      await page.evaluate(() => window.quizOpen());
      await pause(400);
      await page.keyboard.press('n'); await pause(400);
      await page.keyboard.press('3'); await pause(250);
      const s5 = await lire();
      if (s5.chap !== 'chap-' + autre.id) pb.push('« n » derrière le quiz a changé de chapitre (' + s5.chap + ')');
      if (s5.notees !== s3.notees) pb.push('« 3 » derrière le quiz a noté une carte du chapitre');
      await page.keyboard.press('Escape'); await pause(250);
      if (await ouvert('quiz-overlay')) pb.push('Échap ne ferme pas le quiz');
      return pb;
    });

    /* ---------- Espace sur les commandes de la fiche : retourne / relit, ne note jamais ----------
       Le focus est posé sur la 1re note (« À revoir ») après un retournement, et Chrome le met sur
       le bouton cliqué : Espace y gardait l'activation native et notait « À revoir » en silence. */
    await etape('Espace sur « Afficher la réponse » ou une note focalisée (cartes, quiz) : retourne la carte, ne note pas', async () => {
      const pb = [];
      const etatFlash = () => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^flash:/.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify(o); });
      const fiche = () => page.evaluate(() => ({ verso: FLASH_INSTANCES.rlc.isFlipped(), prog: (document.getElementById('rlc-flash-prog') || {}).textContent || '' }));
      await naviguer(page, 'rlc', 'flash');
      const e0 = await etatFlash(), f0 = await fiche();
      if (f0.verso) { await page.keyboard.press('ArrowRight'); await pause(300); }
      await page.click('#rlc-flash .fc-reveal'); await pause(600);
      const f1 = await fiche();
      if (!f1.verso) pb.push('clic sur « Afficher la réponse » : la carte n\'est pas retournée');
      await page.keyboard.press(' '); await pause(600);
      const f2 = await fiche(), e2 = await etatFlash();
      if (f2.verso) pb.push('cartes : Espace après le clic sur « Afficher la réponse » ne retourne pas la carte (verso resté affiché)');
      if (f2.prog !== f1.prog) pb.push('cartes : Espace a changé de carte (« ' + f1.prog + ' » → « ' + f2.prog + ' »)');
      if (e2 !== e0) pb.push('cartes : Espace sur la note focalisée a écrit flash:rlc (carte notée « À revoir »)');
      // Entrée sur une note focalisée : activation native (note la carte)
      await page.keyboard.press(' '); await pause(600);
      await page.focus('#rlc-flash .flash-controls .ok'); await page.keyboard.press('Enter'); await pause(600);
      if ((await etatFlash()) === e0) pb.push('cartes : Entrée sur « Hésitant » focalisé ne note pas la carte');
      // Quiz : Espace (révéler), Espace (relire la question) → progression inchangée, rien d'écrit
      await page.evaluate(() => window.quizOpen()); await pause(500);
      await page.evaluate(() => {
        ['physique', 'maths', 'si', 'info', 'anglais'].forEach(m => { const c = document.getElementById('qc-' + m); if (c && c.checked !== (m === 'physique')) c.click(); });
        const a = document.querySelector('input[name="quiz-mode"][value="all"]'); if (a) a.click();
        const n = document.querySelector('input[name="quiz-nb"][value="10"]'); if (n) n.click();
      });
      await page.click('#quiz-start-btn'); await pause(600);
      const prog = () => page.evaluate(() => ((document.getElementById('quiz-progress-text') || {}).textContent || '').trim());
      const q0 = await prog(), s0 = await etatFlash();
      await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
      await page.keyboard.press(' '); await pause(500);
      const rev = await page.evaluate(() => getComputedStyle(document.getElementById('quiz-actions-rate')).display !== 'none');
      if (!rev) pb.push('quiz : Espace ne révèle pas la réponse');
      await page.keyboard.press(' '); await pause(500);
      const q1 = await prog(), s1 = await etatFlash();
      if (q1 !== q0) pb.push('quiz : Espace, Espace a fait avancer le quiz (« ' + q0 + ' » → « ' + q1 + ' »)');
      if (s1 !== s0) pb.push('quiz : Espace, Espace a écrit une clé flash: (carte notée « À revoir »)');
      await page.keyboard.press('Escape'); await pause(250);
      return pb;
    });

    /* ---------- Thème ---------- */
    await etape('thème Auto : suit le réglage de l\'appareil en continu, pas un choix explicite', async () => {
      const lire = () => page.evaluate(() => ({ t: document.documentElement.getAttribute('data-theme'), pref: document.documentElement.getAttribute('data-theme-pref') }));
      const attendre = async attendu => {   // l'événement « change » de matchMedia est asynchrone
        for (let i = 0; i < 30; i++) { const s = await lire(); if (s.t === attendu) return s; await pause(100); }
        return lire();
      };
      const pb = [];
      await page.evaluate(() => window.__setTheme('auto'));
      await page.emulateMedia({ colorScheme: 'dark' });
      let s = await attendre('dark');
      if (s.t !== 'dark' || s.pref !== 'auto') pb.push('Auto + appareil en sombre : data-theme=' + s.t + ', préférence=' + s.pref);
      await page.emulateMedia({ colorScheme: 'light' });
      s = await attendre(null);
      if (s.t === 'dark') pb.push('Auto + appareil repassé en clair : le site reste sombre');
      await page.evaluate(() => window.__setTheme('light'));
      await page.emulateMedia({ colorScheme: 'dark' });
      await pause(600);
      s = await lire();
      if (s.t === 'dark') pb.push('préférence Clair : le site suit quand même l\'appareil en sombre');
      await page.emulateMedia({ colorScheme: 'light' });
      await page.evaluate(() => window.__setTheme('auto'));
      return pb;
    });

    await etape('thème sombre puis clair (sélecteur de #theme-btn, mémorisé)', async () => {
      const a = await choisirTheme(page, 'dark');
      const b = await choisirTheme(page, 'light');
      return [(a.attr !== 'dark' || a.store !== 'dark') && 'choix « Sombre » : data-theme=' + a.attr + ', Store=' + a.store,
        a.pop && 'le sélecteur reste ouvert après le choix « Sombre »',
        (b.attr === 'dark' || b.store !== 'light') && 'choix « Clair » : data-theme=' + b.attr + ', Store=' + b.store];
    });

    /* ---------- Sauvegarde : export ---------- */
    let exporte = null;
    await etape('sauvegarde : export JSON (téléchargement)', async () => {
      await page.click('#more-btn');
      await pause(200);
      await page.click('#backup-btn');
      await pause(300);
      if (!(await ouvert('backup-overlay'))) return ['la fenêtre Sauvegarde ne s\'ouvre pas'];
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('#backup-export-btn')]);
      const f = ctx.fichierSortie('sauvegarde-exportee.json');
      await dl.saveAs(f);
      exporte = JSON.parse(fs.readFileSync(f, 'utf8'));
      const fb = await page.evaluate(() => document.getElementById('backup-feedback').textContent);
      return [exporte.app !== 'revisions-ptsi' && 'champ app = ' + exporte.app, exporte.version !== 1 && 'champ version = ' + exporte.version,
        !(exporte.data && exporte.data['flash:rlc']) && 'la progression flash:rlc est absente de l\'export',
        !/Export réussi/.test(fb) && 'message de confirmation absent (« ' + fb + ' »)'];
    });

    /* ---------- Sauvegarde : import (recharge la page) ---------- */
    await etape('sauvegarde : import JSON puis rechargement', async () => {
      const n = await page.evaluate(p => FLASH_REGISTRY[p].length, autre.prefix);
      const etat = Array.from({ length: n }, (_, i) => i < 3
        ? { h: 0, o: 0, e: 1, last: 2, box: 1, due: Date.now() + 86400000 } : { h: 0, o: 0, e: 0, last: null });
      const donnees = { app: 'revisions-ptsi', version: 1, exportedAt: new Date().toISOString(),
        data: Object.assign({}, exporte ? exporte.data : {}, { ['flash:' + autre.prefix]: JSON.stringify(etat) }) };
      const f = ctx.fichierSortie('sauvegarde-a-importer.json');
      fs.writeFileSync(f, JSON.stringify(donnees, null, 1));
      let confirme = null;
      journal.dialogue = d => { confirme = d.message(); d.accept(); };
      const recharge = page.waitForEvent('load', { timeout: 15000 });
      await page.setInputFiles('#backup-file-input', f);
      await recharge;
      await attendreApp(page);
      const lu = await page.evaluate(p => Store.getJSON('flash:' + p, null), autre.prefix);
      await naviguer(page, autre.id, 'flash');
      const stats = await page.evaluate(p => document.getElementById(p + '-stats').textContent, autre.prefix);
      return [!confirme && 'aucune demande de confirmation avant l\'import',
        JSON.stringify(lu) !== JSON.stringify(etat) && 'la progression importée n\'a pas été réécrite dans le Store',
        !/Acquis\s*:\s*3\//.test(stats) && 'statistiques du chapitre après import : « ' + stats + ' »'];
    });

    if (journal.dialogues.length) res.avertir('boîte(s) de dialogue inattendue(s) : ' + journal.dialogues.map(d => d.type + ' « ' + d.message + ' »').join(' ; '));
  },
};
