// Barre latérale de hikeapp.fr (08/11/2026) : bouton Menu en haut à gauche, sur toutes les pages.
(function () {
  // Au clavier : passer le menu d'un coup (31/12/2026). Le haut de page photo est avant <main> et porte le titre.
  var contenu = document.querySelector('.haut, main');
  if (contenu) {
    if (!contenu.id) contenu.id = 'contenu';
    contenu.tabIndex = -1;
    var saut = document.createElement('a');
    saut.style.cssText = 'position:fixed;top:-90px'; // caché même si hike.css, gardé en mémoire, est encore l'ancien
    saut.className = 'aller-contenu'; saut.href = '#' + contenu.id; saut.textContent = 'Aller au contenu';
    document.body.insertBefore(saut, document.body.firstChild);
  }
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  // L'appui (31/12/2026) : le bouton s'enfonce dès que le doigt se pose, et se relâche si on se met à défiler.
  // `scale` est à part de `transform` : la montée au survol et les apparitions ne sont pas touchées.
  var BOUTONS = '.cta, .bouton-secondaire, .bouton-verre, .btn-bulle, .bouton-sombre, .tiroir-cta';
  var CARTES = '.voisins a, .rubriques-pastilles a, .sites-officiels a, a.tuile, .dep, .etapes-cartes a, .morceau, .g-carte, .r-suite a';
  var RONDS = '.tiroir-bouton, .tiroir-fermer'; // petits : à .96, on ne verrait rien
  var appuye = null;
  function echelle(el, vers, duree) {
    if (calme.matches || !el.animate) return;
    var de = getComputedStyle(el).scale; // là où il en est : un appui bref repart de sa position du moment
    if (el.appui) el.appui.cancel();
    el.appui = el.animate({ scale: [!de || de === 'none' ? '1' : de, String(vers)] }, { duration: duree, easing: 'ease-out', fill: vers === 1 ? 'none' : 'forwards' });
  }
  function relever() {
    if (!appuye) return;
    var el = appuye; appuye = null;
    el.classList.remove('appuye');
    if (el.appui) echelle(el, 1, 220);
  }
  document.addEventListener('pointerdown', function (e) {
    relever();
    if (e.button || e.pointerType === 'mouse' || !e.target.closest) return; // à la souris, le bouton qui rétrécit perdrait les clics du bord
    appuye = e.target.closest('a, button, summary');
    if (!appuye) return;
    appuye.classList.add('appuye');
    if (appuye.matches(BOUTONS)) echelle(appuye, .96, 80);
    else if (appuye.matches(CARTES)) echelle(appuye, .985, 80);
    else if (appuye.matches(RONDS)) echelle(appuye, .9, 80);
  }, { passive: true });
  ['pointerup', 'pointercancel', 'dragstart'].forEach(function (t) { document.addEventListener(t, relever, { passive: true }); });
  window.addEventListener('pageshow', relever); // retour en arrière : l'iPhone rend la page telle qu'on l'a quittée
  // Les questions s'ouvrent en douceur (31/12/2026) : 0,28 s, et l'ouverture s'inverse en route.
  // `open` ne tombe qu'à la fin de la fermeture ; `se-ferme` retourne le « + » dès le toucher.
  function immobile(d) {
    if (d.mouvement) { d.mouvement.onfinish = null; d.mouvement.cancel(); d.mouvement = null; }
    d.classList.remove('se-ferme'); d.style.overflow = '';
  }
  function basculer(d, resume) {
    var ouvre = !d.open || d.classList.contains('se-ferme'), de = d.getBoundingClientRect().height;
    immobile(d);
    d.open = true;
    var boite = d.getBoundingClientRect(), bas = getComputedStyle(d);
    var vers = ouvre ? boite.height : resume.getBoundingClientRect().bottom - boite.top + parseFloat(bas.paddingBottom) + parseFloat(bas.borderBottomWidth);
    d.classList.toggle('se-ferme', !ouvre);
    d.style.overflow = 'hidden';
    d.mouvement = d.animate({ height: [de + 'px', vers + 'px'] }, { duration: 280, easing: 'cubic-bezier(.32, .72, 0, 1)' });
    d.finit = ouvre;
    d.mouvement.onfinish = function () { finir(d); };
  }
  function finir(d) { d.open = d.finit; immobile(d); }
  document.addEventListener('click', function (e) {
    var resume = e.target.closest && e.target.closest('.faq-d details > summary');
    if (!resume || e.defaultPrevented || calme.matches || !resume.animate) return;
    e.preventDefault();
    basculer(resume.parentNode, resume);
  });
  // La recherche de l'aide ouvre et referme elle-même : le mouvement en cours se finit d'abord, sinon il refermait
  // la réponse trouvée. « true » : avant l'écouteur du champ.
  document.addEventListener('input', function () {
    document.querySelectorAll('.faq-d details').forEach(function (d) { if (d.mouvement) finir(d); });
  }, true);
  // Refermée par un autre script : on n'anime rien par-dessus.
  document.addEventListener('toggle', function (e) {
    if (e.target.mouvement && !e.target.open) immobile(e.target);
  }, true);
  var bouton = document.querySelector('.tiroir-bouton');
  var tiroir = document.getElementById('tiroir');
  if (!bouton || !tiroir) return;
  var voile = document.querySelector('.tiroir-voile');
  var fermer = tiroir.querySelector('.tiroir-fermer');
  // Menu ouvert : la page derrière sort du parcours du clavier et du lecteur d'écran (31/12/2026).
  tiroir.setAttribute('role', 'dialog');
  tiroir.setAttribute('aria-modal', 'true');
  var derriere = Array.prototype.filter.call(document.body.children, function (el) {
    return el !== tiroir && el !== voile && el.tagName !== 'SCRIPT';
  });
  // Le menu se pousse du doigt (31/12/2026). La position est posée ici, image par image ; les styles .ouvert de
  // menu.css ne servent plus qu'à l'ancien script, gardé 10 minutes chez le visiteur.
  var x = null, vitesse = 0, cible = 0, image = 0, course = 0, prise = null, finGlisse = -1e4;
  tiroir.style.transition = 'none';
  function estOuvert() { return tiroir.classList.contains('ouvert'); }
  function poser() {
    var part = Math.min(1, Math.max(0, 1 + x / course));
    tiroir.style.transform = 'translateX(' + x + 'px)';
    tiroir.style.visibility = 'visible';
    if (voile) { voile.hidden = part === 0; voile.style.opacity = part; voile.style.pointerEvents = estOuvert() ? '' : 'none'; }
  }
  function arreter(ou) {
    cancelAnimationFrame(image); image = 0; vitesse = 0; x = ou; poser();
    if (x === -course && !estOuvert()) { x = null; tiroir.style.transform = tiroir.style.visibility = ''; } // rangé : la feuille reprend la main
  }
  // Ressort sans rebond, 0,3 s : repart toujours de la position et de la vitesse du moment.
  function ressort(vers) {
    cible = vers; cancelAnimationFrame(image);
    if (calme.matches) { arreter(vers); return; }
    var w = 2 * Math.PI / .3, avant = performance.now();
    function pas(t) {
      var reste = Math.min(.064, Math.max(0, (t - avant) / 1000)); avant = t;
      while (reste > 0) {
        var dt = Math.min(.004, reste);
        vitesse += (-w * w * (x - cible) - 2 * w * vitesse) * dt; x += vitesse * dt; reste -= dt;
      }
      if (Math.abs(x - cible) < .4 && Math.abs(vitesse) < 8) { arreter(cible); return; }
      poser(); image = requestAnimationFrame(pas);
    }
    poser(); image = requestAnimationFrame(pas);
  }
  function ouvrir(oui) {
    tiroir.classList.toggle('ouvert', oui);
    tiroir.setAttribute('aria-hidden', oui ? 'false' : 'true');
    bouton.setAttribute('aria-expanded', oui ? 'true' : 'false');
    course = tiroir.offsetWidth * 1.04;
    if (x === null) x = -course;
    ressort(oui ? 0 : -course);
    document.body.classList.toggle('tiroir-ouvert', oui);
    derriere.forEach(function (el) { el.inert = oui; });
    if (oui) fermer.focus(); else bouton.focus({ preventScroll: true });
  }
  bouton.addEventListener('click', function () { ouvrir(true); });
  fermer.addEventListener('click', function () { ouvrir(false); });
  if (voile) voile.addEventListener('click', function () { ouvrir(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && tiroir.classList.contains('ouvert')) ouvrir(false);
  });
  // Le geste, au doigt ou au stylet : la souris garde la croix, le voile et Échap.
  tiroir.addEventListener('pointerdown', function (e) {
    finGlisse = -1e4;
    if (x === null || !e.isPrimary || e.pointerType === 'mouse') return;
    cancelAnimationFrame(image); // attrapé en route : il s'arrête sous le doigt
    prise = { px: e.clientX, py: e.clientY, x: x, pris: false, trace: [[e.timeStamp, e.clientX]] };
  });
  tiroir.addEventListener('pointermove', function (e) {
    if (!prise || !e.isPrimary) return;
    var dx = e.clientX - prise.px, dy = e.clientY - prise.py;
    if (!prise.pris) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { prise = null; ressort(cible); return; } // il défile, il ne pousse pas
      if (Math.abs(dx) < 8) return;
      prise.pris = true; prise.px = e.clientX; relever();
      try { tiroir.setPointerCapture(e.pointerId); } catch (err) { /* doigt déjà levé */ }
    }
    x = prise.x + e.clientX - prise.px;
    if (x > 0) x = x * 30 / (30 + x * .55) * .55; // au-delà du bord, il résiste
    poser();
    prise.trace.push([e.timeStamp, e.clientX]);
    while (prise.trace.length > 2 && e.timeStamp - prise.trace[0][0] >= 90) prise.trace.shift(); // toujours deux points, même si tout arrive d'un coup
  });
  // Un pouce pousse toujours un peu en biais, et Safari prend alors le geste pour défiler : on le lui refuse, s'il part
  // plutôt de côté. Pas avant 5 px : trop tôt, un pouce qui voulait défiler ne défilerait plus. Safari se décide à 10.
  tiroir.addEventListener('touchmove', function (e) {
    if (!prise || !e.cancelable || e.touches.length !== 1) return;
    var dx = Math.abs(e.touches[0].clientX - prise.px), dy = Math.abs(e.touches[0].clientY - prise.py);
    if (prise.pris || dx >= 5 && dx > dy) e.preventDefault();
  }, { passive: false });
  function lacher(e) {
    if (!prise || !e.isPrimary) return;
    var p = prise; prise = null;
    if (!p.pris || e.type === 'pointercancel') { ressort(cible); return; }
    finGlisse = e.timeStamp;
    var a = p.trace[0], b = p.trace[p.trace.length - 1], dt = b[0] - a[0];
    vitesse = dt > 0 && e.timeStamp - b[0] < 80 ? (b[1] - a[1]) / dt * 1000 : 0;
    var rester = x + vitesse / 1000 * .998 / .002 > -course / 2; // là où irait le geste sur sa lancée, comme un défilement d'iPhone
    if (rester !== estOuvert()) ouvrir(rester); else ressort(rester ? 0 : -course);
  }
  tiroir.addEventListener('pointerup', lacher);
  tiroir.addEventListener('pointercancel', lacher);
  // Un geste parti d'un lien pousse le menu, il n'ouvre pas le lien.
  tiroir.addEventListener('click', function (e) {
    if (e.timeStamp - finGlisse < 400) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && estOuvert()) { ouvrir(false); arreter(-course); }
  });
  function defile() { document.body.classList.toggle('defile', window.scrollY > 8); }
  window.addEventListener('scroll', defile, { passive: true });
  defile();
})();
