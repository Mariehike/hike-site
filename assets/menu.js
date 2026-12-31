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
    if (e.button || !e.target.closest) return;
    appuye = e.target.closest('a, button, summary');
    if (!appuye) return;
    appuye.classList.add('appuye');
    if (appuye.matches(BOUTONS)) echelle(appuye, .96, 80);
    else if (appuye.matches(CARTES)) echelle(appuye, .985, 80);
  }, { passive: true });
  ['pointerup', 'pointercancel', 'dragstart'].forEach(function (t) { document.addEventListener(t, relever, { passive: true }); });
  window.addEventListener('pageshow', relever); // retour en arrière : l'iPhone rend la page telle qu'on l'a quittée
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
  function ouvrir(oui) {
    tiroir.classList.toggle('ouvert', oui);
    tiroir.setAttribute('aria-hidden', oui ? 'false' : 'true');
    bouton.setAttribute('aria-expanded', oui ? 'true' : 'false');
    if (voile) voile.hidden = !oui;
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
  function defile() { document.body.classList.toggle('defile', window.scrollY > 8); }
  window.addEventListener('scroll', defile, { passive: true });
  defile();
})();
