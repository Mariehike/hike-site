// Actualités d'un lieu chargées en direct (fiches des lieux, 19/12/2026).
// Copié vers /lieux/actualites.js par outils/generer_lieux.py, qui remplace https://cnoywnzhuztapmzgzaep.supabase.co et sb_publishable_jDIHtJalatEQeQfcbctVDA_RkfOOva_
// par l'adresse de la base et sa clé publique (la même que Mon espace). Rien ne s'affiche en cas d'erreur.
(function () {
  var bloc = document.getElementById('actualites');
  var url = 'https://cnoywnzhuztapmzgzaep.supabase.co', cle = 'sb_publishable_jDIHtJalatEQeQfcbctVDA_RkfOOva_';
  if (!bloc || !bloc.dataset.lieu || url.indexOf('http') !== 0) return;
  fetch(url + '/rest/v1/rpc/actualites_lieu', {
    method: 'POST',
    headers: { 'apikey': cle, 'Authorization': 'Bearer ' + cle, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_place: bloc.dataset.lieu })
  }).then(function (r) { return r.ok ? r.json() : []; }).then(function (liste) {
    var mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre',
      'octobre', 'novembre', 'décembre'];
    (liste || []).forEach(function (a) {
      var p = document.createElement('p');
      p.textContent = a.texte;
      var d = new Date(a.jusqu_au + 'T12:00:00');
      var s = document.createElement('small');
      s.textContent = ' jusqu\u2019au ' + d.getDate() + '\u00a0' + mois[d.getMonth()];
      p.appendChild(s);
      bloc.appendChild(p);
    });
    if (!bloc.children.length) bloc.closest('section').hidden = true;
  }).catch(function () { bloc.closest('section').hidden = true; });
})();
