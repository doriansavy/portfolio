/* LOGOS.JS : logos des outils (syntaxe inchangée : « QGIS », « ArcGIS=ArcGIS Pro », « GTFS=img/gtfs.svg », « GPS=- », « Python(GeoPandas, Pandas) »).
   À charger AVANT galerie.js. Optimisé : index des logos et clones mis en cache. */
const ALIAS = { 'arcgis': 'ArcGIS Pro', 'adobe illustrator': 'Illustrator', 'r': 'RStudio', 'postgis': 'PostgreSQL' };
/* ✎ VOS LOGOS PERSONNALISÉS : « nom » (en minuscules) → chemin du fichier SVG/PNG/WebP.
   Ensuite, écrivez simplement le nom dans data-tools (expériences, galeries) : data-tools="FME · Python · MonLogiciel".
   Un logo ici est prioritaire sur celui de la section Compétences. Ajoutez une ligne par logiciel. */
const LOGOS = {
  'Excel': 'svg/excel.svg',
  'Powerpoint': 'svg/powerpoint.svg',
  'Onenote': 'svg/onenote.svg',
  'Word': 'svg/word.svg',
  'DBeaver': 'svg/dbeaver.svg',
  'ArcGISPro': 'svg/arcgispro.svg',
  'ArcGISOnline': 'svg/arcgisonline.svg',
  'pgAdmin': 'svg/postgresql.svg',
  'VSCode': 'svg/vscode.svg',
  // 'fme':       'svg/fme.svg',
  // 'maplibre':  'svg/maplibre.svg',
  // 'monlogiciel': 'svg/monlogiciel.svg',
};
const _n = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');   // « Arc GIS-Pro » = « arcgispro »
let _LN = null;
let _logos = null, _uid = 0;
const _memo = {};                     // clé de logo → nœud modèle (ids renommés une seule fois)

function logoOutil(raw) {
  const k = s => s.trim().toLowerCase();
  if (!_logos) { _logos = {}; document.querySelectorAll('#skills .skill-logo-item').forEach(t => { _logos[k(t.title)] = t.firstElementChild; }); }
  const m = raw.match(/^(.*?)\s*\((.*)\)\s*$/), subs = m ? m[2].split(',').map(x => x.trim()).filter(Boolean) : [];
  if (m) raw = m[1];
  const [nom, ref] = raw.split('=').map(s => s.trim());
  if (ref === '-') return { nom, el: null, subs };
  if (ref && /[\/.]/.test(ref)) { const im = document.createElement('img'); im.src = ref; im.alt = nom; im.loading = 'lazy'; im.decoding = 'async'; return { nom, el: im, subs }; }
  const key = k(ref || ALIAS[k(nom)] || nom);
  if (!_LN) { _LN = {}; for (const a in LOGOS) _LN[_n(a)] = LOGOS[a]; }
  const path = _LN[_n(ref || nom)] || _LN[_n(key)];     // le nom écrit, puis son alias éventuel
  if (path) {
    const im = document.createElement('img'); im.src = path; im.alt = nom; im.loading = 'lazy'; im.decoding = 'async';
    im.onerror = () => { console.warn('Logo introuvable : ' + path + ' (pour « ' + nom + ' »)'); im.style.display = 'none'; };
    return { nom, el: im, subs };
  }
  const s = _logos[key];
  if (!s) return { nom, el: null, subs };
  if (!_memo[key]) {
    let h = s.outerHTML; _uid++;
    s.querySelectorAll('[id]').forEach(n => { const id = n.id, nid = id + '-o' + _uid; h = h.split('#' + id + ')').join('#' + nid + ')').split('id="' + id + '"').join('id="' + nid + '"'); });
    const t = document.createElement('template'); t.innerHTML = h;
    _memo[key] = t.content.firstElementChild;
  }
  return { nom, el: _memo[key].cloneNode(true), subs };
}

function listeSubs(subs) {
  if (!subs || !subs.length) return null;
  const u = document.createElement('ul'); u.className = 'subs';
  subs.forEach(x => {
    const { nom, el } = logoOutil(x), l = document.createElement('li');
    if (el) { const i = document.createElement('i'); i.appendChild(el); l.appendChild(i); }
    l.appendChild(document.createTextNode(nom)); u.appendChild(l);
  });
  return u;
}

function chipOutil(raw) {
  const { nom, el, subs } = logoOutil(raw), c = document.createElement('span'), u = listeSubs(subs);
  c.title = nom;
  if (!el) { c.className = 'outil outil--txt'; c.textContent = nom; if (u) { c.className += ' has-subs'; c.appendChild(u); } return c; }
  c.className = 'outil' + (u ? ' has-subs' : ''); c.innerHTML = '<i></i><small></small>';
  c.firstChild.appendChild(el); c.lastChild.textContent = nom;
  if (u) c.appendChild(u);
  return c;
}

/* Fenêtres d'expérience : logos dans .modal__tool-tag (passes groupées par frame) */
(function () {
  const run = () => document.querySelectorAll('.modal__tool-tag:not([data-l])').forEach(tag => {
    tag.dataset.l = 1;
    const { nom, el, subs } = logoOutil(tag.textContent), u = listeSubs(subs);
    tag.textContent = nom; tag.title = nom;
    if (u) tag.classList.add('has-subs');
    if (el) {
      const box = document.createElement('i'), lab = document.createElement('small');
      box.appendChild(el); lab.textContent = nom;
      tag.textContent = ''; tag.classList.add('has-logo'); tag.append(box, lab);
    }
    if (u) tag.appendChild(u);
  });
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; run(); }); }).observe(document.body, { childList: true, subtree: true });
})();
