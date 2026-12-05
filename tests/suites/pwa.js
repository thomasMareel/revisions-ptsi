'use strict';
/* ============================================================
   Suite « pwa » — service worker et fonctionnement hors-ligne
   ============================================================
   Contexte AVEC service workers (contrairement aux autres suites) :
   - sw.js : toutes les entrées de PRECACHE existent sur le disque ;
   - manifest.webmanifest valide (nom, icônes présentes, display standalone) ;
   - enregistrement du SW, activation, cache CACHE_VERSION rempli ;
   - rechargement HORS-LIGNE : le site démarre, MathJax rend un cours. */
const fs = require('fs');
const path = require('path');
const { pause, attendreApp, fermerOverlays, naviguer, etatMathJax, lireServiceWorker, listerFichiers } = require('../lib/outils');

module.exports = {
  nom: 'pwa',
  description: 'service worker, précache, hors-ligne',
  delaiMax: () => 5 * 60000,

  async executer(ctx, res) {
    const racine = ctx.options.racine;

    /* ---------- 1) Contrôles statiques de sw.js et du manifeste ---------- */
    const sw = lireServiceWorker(racine);
    res.verifier('sw.js : CACHE_VERSION et PRECACHE lisibles', !!(sw.version && Array.isArray(sw.precache)),
      'impossible de lire ' + (!sw.version ? 'CACHE_VERSION' : 'la liste PRECACHE') + ' dans sw.js');
    if (!Array.isArray(sw.precache)) return;
    res.info('cacheVersion', sw.version);
    const absents = sw.precache.filter(p => p !== './' && !fs.existsSync(path.join(racine, p)));
    res.verifier('PRECACHE : les ' + sw.precache.length + ' fichiers listés existent', !absents.length,
      absents.map(p => 'fichier absent (l\'installation du SW échouerait) : ' + p));
    const horsCache = listerFichiers(racine, 'vendor').concat(listerFichiers(racine, 'icons'))
      .filter(f => !sw.precache.includes(f) && !/\.(md|txt|map)$/i.test(f));
    // caches gardés d'une version à l'autre : l'activation d'un nouveau service worker ne doit pas
    // les purger (sinon chapitres et fiches déjà consultés disparaîtraient à chaque mise à jour)
    const texteSw = fs.readFileSync(path.join(racine, 'sw.js'), 'utf8');
    const activation = (texteSw.match(/addEventListener\(\s*['"]activate['"][\s\S]*?\n\}\);/) || [''])[0];
    const purges = ['CACHE_CHAPITRES', 'CACHE_FICHES'].filter(k => texteSw.includes('const ' + k) && !new RegExp('!==\\s*' + k + '\\b').test(activation));
    res.verifier('activation du service worker : caches des chapitres et des fiches gardés', !!activation && !purges.length,
      activation ? purges.map(k => k + ' purgé à chaque mise à jour (absent du filtre de l\'activation)') : 'gestionnaire « activate » introuvable dans sw.js');
    if (horsCache.length) res.avertir('fichier(s) de vendor/ ou icons/ absents de PRECACHE (non disponibles hors-ligne) : ' + horsCache.slice(0, 6).join(', ') + (horsCache.length > 6 ? '…' : ''));

    let manifeste = null, pbMan = [];
    try { manifeste = JSON.parse(fs.readFileSync(path.join(racine, 'manifest.webmanifest'), 'utf8')); }
    catch (e) { pbMan.push('manifest.webmanifest illisible : ' + e.message); }
    if (manifeste) {
      if (!manifeste.name) pbMan.push('champ « name » absent');
      if (manifeste.display !== 'standalone') pbMan.push('display = ' + manifeste.display + ' (attendu standalone)');
      const icones = (manifeste.icons || []).map(i => i.src);
      if (!icones.length) pbMan.push('aucune icône déclarée');
      icones.filter(s => !fs.existsSync(path.join(racine, s))).forEach(s => pbMan.push('icône absente : ' + s));
    }
    res.verifier('manifest.webmanifest valide (nom, icônes, standalone)', !pbMan.length, pbMan);

    /* ---------- 2) Enregistrement et activation du service worker ---------- */
    const { contexte, page, journal } = await ctx.nouvellePage({ sw: true });
    journal.lieu = '1re visite (SW)';
    let rechargements = 0;
    page.on('load', () => { rechargements++; });
    await page.goto(ctx.url(), { waitUntil: 'load', timeout: 60000 });
    // Attendre que la page soit contrôlée par le SW (1re visite : clients.claim())
    let controle = false;
    const t0 = Date.now();
    while (Date.now() - t0 < 30000) {
      controle = await page.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)).catch(() => false);
      if (controle) break;
      await pause(250);
    }
    await pause(1500);   // un éventuel rechargement automatique a le temps de partir
    await page.waitForLoadState('load').catch(() => {});
    await attendreApp(page);
    const auto = rechargements > 1;
    res.info('rechargementAutomatique1reVisite', auto);
    // Corrigé le 2026-11-14 : la page ne recharge plus au 1er controllerchange si elle n'était pas contrôlée
    res.verifier('pas de rechargement automatique de la page à la 1re visite (prise de contrôle par le service worker)', !auto,
      'la page s\'est rechargée ' + (rechargements - 1) + ' fois après la prise de contrôle du SW');

    const reg = await page.evaluate(async () => {
      const r = await Promise.race([navigator.serviceWorker.ready, new Promise(x => setTimeout(() => x(null), 20000))]);
      return r ? { portee: r.scope, etat: r.active && r.active.state, controle: !!navigator.serviceWorker.controller } : null;
    });
    res.verifier('service worker enregistré, activé et contrôlant la page', !!(reg && reg.etat === 'activated' && reg.controle),
      reg ? 'état = ' + reg.etat + ', contrôle = ' + reg.controle : 'navigator.serviceWorker.ready jamais résolu (enregistrement échoué ?)');

    // Précache rempli (cache nommé CACHE_VERSION)
    let cache = null;
    const t1 = Date.now();
    while (Date.now() - t1 < 30000) {
      cache = await page.evaluate(async v => {
        const noms = await caches.keys();
        const c = noms.includes(v) ? await caches.open(v) : null;
        return { noms, entrees: c ? (await c.keys()).length : 0 };
      }, sw.version);
      if (cache.entrees >= sw.precache.length) break;
      await pause(300);
    }
    res.verifier('cache « ' + sw.version + ' » rempli (' + sw.precache.length + ' entrées attendues)',
      cache && cache.noms.includes(sw.version) && cache.entrees >= sw.precache.length,
      cache ? 'caches : ' + cache.noms.join(', ') + ' — ' + cache.entrees + ' entrée(s)' : 'aucun cache');

    /* Contenu des chapitres (docs/chargement-chapitres.md) : mis en cache en arrière-plan, un fichier
       par chapitre + l'index de recherche, dans le cache « ptsi-chapitres » ; une version périmée
       (empreinte absente du manifeste) est retirée au passage suivant */
    let chap = null;
    const t2 = Date.now();
    while (Date.now() - t2 < 120000) {
      chap = await page.evaluate(async () => {
        // chapitres, index de recherche, schémas et simulateurs à la demande (chapitres/interactif/)
        const M = window.__CHAPITRES || {}, attendus = Object.keys(M.v || {}).length + (M.recherche ? 1 : 0) + Object.keys(M.i || {}).length;
        const c = (await caches.keys()).includes('ptsi-chapitres') ? await caches.open('ptsi-chapitres') : null;
        return { attendus, entrees: c ? (await c.keys()).length : 0 };
      });
      if (chap.attendus && chap.entrees >= chap.attendus) break;
      await pause(1000);
    }
    res.verifier('chapitres mis en cache en arrière-plan (« ptsi-chapitres » : ' + (chap ? chap.attendus : '?') + ' fichiers)',
      !!(chap && chap.attendus && chap.entrees >= chap.attendus), chap ? chap.entrees + ' entrée(s) sur ' + chap.attendus : 'cache absent');
    const perime = await page.evaluate(async () => {
      const c = await caches.open('ptsi-chapitres');
      const vieux = new URL('chapitres/rlc.html?v=00000000', location.href).href;
      await c.put(vieux, new Response('<template class="pan-tpl" data-panneau="rlc-cours"></template>'));
      if (window.__prechargerChapitres) window.__prechargerChapitres();
      await new Promise(r => setTimeout(r, 1500));
      return !!(await c.match(vieux));
    });
    res.verifier('version périmée d\'un chapitre retirée du cache', !perime, 'chapitres/rlc.html?v=00000000 toujours en cache');

    /* Fiches (onglet « Fiche ») : un PDF demandé comme une page (téléchargement, nouvel onglet) reçoit
       le PDF et non index.html ; il est rangé dans « ptsi-fiches » (pas de préchargement : rempli à la
       consultation) ; une version périmée est retirée au démarrage suivant */
    const fiche = await page.evaluate(async () => {
      const id = Object.keys(window.__FICHES || {})[0];
      if (!id || !window.__urlFiche) return { absent: true };
      const url = new URL(window.__urlFiche(id), location.href).href;
      const r = await fetch(url, { headers: { accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' } });
      const debut = String.fromCharCode.apply(null, new Uint8Array(await r.arrayBuffer()).slice(0, 5));
      const c = await caches.open('ptsi-fiches');
      const range = !!(await c.match(url));
      const vieux = new URL('fiches/pdf/' + id + '.pdf?v=0000000000', location.href).href;
      await c.put(vieux, new Response('%PDF-'));
      if (window.__nettoyerFiches) window.__nettoyerFiches();
      await new Promise(ok => setTimeout(ok, 1000));
      return { id, url, type: r.headers.get('content-type') || '', pdf: debut === '%PDF-', range, perime: !!(await c.match(vieux)) };
    });
    res.verifier('fiche PDF servie telle quelle par le service worker (pas index.html), mise en cache « ptsi-fiches », version périmée retirée',
      !fiche.absent && fiche.pdf && fiche.range && !fiche.perime, JSON.stringify(fiche));

    /* ---------- 3) Rechargement hors-ligne ---------- */
    journal.lieu = 'hors-ligne';
    const pbHL = [];
    const nbEchecs = journal.echecs.length;
    try {
      await contexte.setOffline(true);
      await page.reload({ waitUntil: 'load', timeout: 30000 });
      await attendreApp(page, 30000);
      await fermerOverlays(page);
      const s = await page.evaluate(() => ({ chapitres: CHAPTERS.length, titre: document.title,
        police: document.fonts ? ['Source Sans 3', 'Source Serif 4'].filter(f => !document.fonts.check('16px "' + f + '"')) : [] }));
      if (!s.chapitres) pbHL.push('CHAPTERS vide hors-ligne');
      if (s.police.length) pbHL.push('police(s) non disponible(s) hors-ligne : ' + s.police.join(', '));
      const og = await page.evaluate(() => { const c = CHAPTERS.find(x => x.id !== 'rlc' && x.matiere === 'physique'); return c && c.id; });
      await naviguer(page, og, 'cours');
      const pid = await page.evaluate(id => CHAPTERS_BY_ID[id].prefix + '-cours', og);
      const m = await etatMathJax(page, pid, 4000);
      if (!m || !m.mjx) pbHL.push('MathJax n\'a rendu aucune formule hors-ligne dans ' + pid);
      // chapitre jamais ouvert en ligne : son contenu vient du cache « ptsi-chapitres »
      const vide = await page.evaluate(id => { const p = document.getElementById(id); return !p || !p.querySelector('.course-section'); }, pid);
      if (vide) pbHL.push('contenu du chapitre ' + og + ' absent hors-ligne (cache « ptsi-chapitres »)');
      // simulateur chargé à la demande (chapitres/interactif/) : lu dans le même cache, et dessiné
      const ia = await page.evaluate(() => { const c = CHAPTERS.find(x => x.drawFn && window.__aInteractif && window.__aInteractif(x.id)); return c ? { id: c.id, fn: c.drawFn, p: c.prefix } : null; });
      if (ia) {
        await naviguer(page, ia.id, 'simu');
        const sim = await page.evaluate(async ia => {
          try { await window.__chargerInteractif(ia.id); } catch (e) { return 'chargement impossible : ' + e.message; }
          if (window[ia.fn].differe) return 'amorce toujours en place';
          window[ia.fn]();
          const cv = document.querySelector('#' + ia.p + '-simu canvas'), g = cv && cv.getContext('2d');
          if (!g || !cv.width) return 'toile absente';
          const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0;
          for (let k = 3; k < d.length; k += 4 * 97) if (d[k]) n++;
          return n ? '' : 'toile vide';
        }, ia);
        if (sim) pbHL.push('simulateur ' + ia.id + ' hors-ligne : ' + sim);
      }
      // fiche déjà consultée en ligne : toujours disponible hors ligne
      if (fiche && fiche.url) {
        const ok = await page.evaluate(async u => { try { const r = await fetch(u); return r.ok && /pdf/.test(r.headers.get('content-type') || ''); } catch (e) { return false; } }, fiche.url);
        if (!ok) pbHL.push('fiche ' + fiche.id + ' (déjà consultée) indisponible hors-ligne');
      }
      journal.echecs.slice(nbEchecs).forEach(e => pbHL.push('requête échouée hors-ligne : ' + e.url + ' (' + e.erreur + ')'));
    } catch (e) {
      pbHL.push('le site ne démarre pas hors-ligne : ' + String(e.message).split('\n')[0]);
    } finally {
      await contexte.setOffline(false).catch(() => {});
    }
    await ctx.capture(page, 'hors-ligne');
    res.verifier('rechargement hors-ligne : site et MathJax fonctionnels', !pbHL.length, pbHL);

    const js = journal.erreurs.map(e => '[' + e.lieu + '] ' + e.type + ' : ' + e.texte);
    res.verifier('aucune erreur JavaScript (avec service worker)', !js.length, js);
    res.verifier('aucune requête externe (avec service worker)', !journal.externes.length, journal.externes.map(e => e.url));
  },
};
