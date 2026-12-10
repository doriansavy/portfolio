/* GALERIE.JS : remplace le carrousel « Cartographie visuelle » par une galerie interactive.
   Les images et leurs textes sont lus dans index.html (le carrousel d'origine y reste, masqué).
   « Voir en grand » ouvre la même fenêtre qu'avant. */
function creerGalerie(wrapper, imgs, activate, opener) {   // opener (facultatif) : fonction appelée avec l'<img> courante à la place de la visionneuse d'images
  if (!imgs.length) return;
  wrapper.classList.add('frise-source');
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.querySelectorAll('img').forEach(i => { i.loading = 'lazy'; i.decoding = 'async'; });

  // Aperçu = image fixe uniquement (data-poster, ou src s'il s'agit d'une vraie image). Jamais une vidéo ni une page HTML.
  const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10"><rect width="16" height="10" fill="#0b2530"/><path d="M6.5 3.2v3.600L10 5z" fill="#fff"/></svg>');
  const pic = im => { const p = im.dataset.poster || im.getAttribute('src') || ''; return /^data:|\.(png|jpe?g|webp|avif|gif|svg)(\?|#|$)/i.test(p) ? p : PH; };
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const g = document.createElement('div');
  g.className = 'galerie';
  g.innerHTML =
    '<div class="galerie__main"><div class="galerie__stage"><img alt=""><span class="galerie__count"></span></div>' +
    '<div class="galerie__info"><span class="galerie__cat"></span><h4></h4><p class="galerie__desc"></p>' +
    '<p class="galerie__src"></p><div class="galerie__tools"></div><button class="galerie__btn" type="button">Voir en grand <i>→</i></button></div></div>' +
    '<div class="galerie__thumbs" role="tablist">' + imgs.map((im, i) =>
      `<button class="galerie__thumb" role="tab" data-i="${i}" aria-label="${esc(im.dataset.title)}"><img src="${im.dataset.thumb || pic(im)}" loading="lazy" decoding="async" alt=""></button>`).join('') + '</div>';
  wrapper.after(g);

  const stage = g.querySelector('.galerie__stage'), main = stage.querySelector('img'),
        thumbs = [...g.querySelectorAll('.galerie__thumb')], info = g.querySelector('.galerie__info');
  let cur = -1;

  // Couleur des bords de l'image → fond du cadre : plus aucune bande claire autour d'une carte sombre
  const cache = new Map();
  const edge = im => {
    const key = im.src; if (cache.has(key)) return cache.get(key);
    try {
      if (!im.complete || !im.naturalWidth) return '';
      const c = document.createElement('canvas'); c.width = c.height = 16;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 16, 16);
      const d = x.getImageData(0, 0, 16, 16).data; let r = 0, gr = 0, b = 0, n = 0;
      for (let i = 0; i < 16; i++) for (const p of [i, 240 + i, i * 16, i * 16 + 15]) { r += d[p * 4]; gr += d[p * 4 + 1]; b += d[p * 4 + 2]; n++; }
      const v = `rgb(${Math.round(r / n)},${Math.round(gr / n)},${Math.round(b / n)})`;
      cache.set(key, v); return v;
    } catch (e) { return ''; }
  };

  function show(i) {
    if (i === cur) return;
    cur = i;
    const im = imgs[i], d = im.dataset;
    thumbs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
    g.classList.remove('is-in'); void g.offsetWidth;
    main.decoding = 'async'; main.onload = () => { stage.style.background = edge(main) || ''; }; main.src = pic(im); main.alt = im.alt;
    stage.style.background = '';
    stage.querySelector('.galerie__count').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(imgs.length).padStart(2, '0');
    info.querySelector('.galerie__cat').textContent = d.category || '';
    info.querySelector('h4').textContent = d.title || '';
    const desc = d.desc || '';
    info.querySelector('.galerie__desc').textContent = desc.length > 220 ? desc.slice(0, 220).replace(/\s+\S*$/, '') + '…' : desc;
    info.querySelector('.galerie__src').innerHTML = d.sources ? '<b>Sources</b> ' + esc(d.sources) : '';
    const tl = info.querySelector('.galerie__tools'); tl.textContent = '';          // outils = logos + noms (logos.js)
    (d.tools || '').split('·').map(t => t.trim()).filter(Boolean).forEach(t => tl.appendChild(chipOutil(t)));
    g.classList.add('is-in');
  }
  thumbs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && show(i));
  });
  g.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { show((cur + 1) % imgs.length); thumbs[cur].focus(); }
    if (e.key === 'ArrowLeft') { show((cur + imgs.length - 1) % imgs.length); thumbs[cur].focus(); }
  });
  const open = () => { if (opener) opener(imgs[cur]); else { activate(); openCarouselModal(cur); } };
  info.querySelector('.galerie__btn').addEventListener('click', open);
  stage.addEventListener('click', open);

  // Zoom qui suit la souris
  let raf0 = 0;
  stage.addEventListener('mousemove', e => {
    if (raf0) return;
    const cx = e.clientX, cy = e.clientY;
    raf0 = requestAnimationFrame(() => {
      raf0 = 0; const r = stage.getBoundingClientRect();
      main.style.transformOrigin = ((cx - r.left) / r.width * 100) + '% ' + ((cy - r.top) / r.height * 100) + '%';
    });
  });
  show(0);
}

/* ── Branchement : une galerie par groupe d'images ──────────────────────────
   1. « Cartographie visuelle » : images du carrousel d'origine.
   2. « Automatisation & scripts » : images listées dans <div id="auto-source"> (index.html).
   La fenêtre « Voir en grand » (lightbox) affiche le groupe de la galerie cliquée. */
(function () {
  const wrap1 = document.querySelector('#projects .carousel-wrapper');
  if (typeof getOriginalImgs !== 'function') return;
  const base = getOriginalImgs;
  let active = null;
  getOriginalImgs = function () { return active || base(); };
  if (typeof closeLightbox === 'function') {
    const bc = closeLightbox;
    closeLightbox = function () { active = null; return bc.apply(this, arguments); };
  }
  if (wrap1) creerGalerie(wrap1, base(), () => { active = null; });
  const src = document.getElementById('auto-source');
  // 3. « Cartographie en ligne » : images listées dans <div id="web-source"> ; « Voir en grand » ouvre le webmapping (webmapping.js)
  const web = document.getElementById('web-source');
  if (web) creerGalerie(web, [...web.querySelectorAll('img')], () => {}, el => window.ouvrirWebmapping && window.ouvrirWebmapping(el));
  if (src) { const list = [...src.querySelectorAll('img')]; creerGalerie(src, list, () => { active = list; }); }
})();


/* Zoom au survol dans la fenêtre « Voir en grand » : le zoom suit la souris, la molette règle le niveau.
   (la fenêtre #lightbox est créée par script.js à la première ouverture, d'où la délégation) */
(function () {
  let z = 2;
  const st = document.createElement('style'); st.textContent = '#lightbox>img{transition:transform .15s ease-out}'; document.head.appendChild(st);
  const img = e => e.target.closest && e.target.closest('#lightbox > img');
  const set = (el, e) => {
    const r = el.getBoundingClientRect();
    el.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  };
  document.addEventListener('mouseover', e => { const el = img(e); if (el) { el.style.willChange = 'transform'; el.style.transform = 'scale(' + z + ')'; el.style.cursor = 'zoom-in'; } });
  let raf = 0;
  document.addEventListener('mousemove', e => {
    const el = img(e); if (!el || raf) return;
    const ev = { clientX: e.clientX, clientY: e.clientY };
    raf = requestAnimationFrame(() => { raf = 0; set(el, ev); });
  }, { passive: true });
  document.addEventListener('mouseout', e => { const el = img(e); if (el && !el.contains(e.relatedTarget)) { el.style.transform = ''; el.style.willChange = ''; } });
  document.addEventListener('wheel', e => {
    const el = img(e); if (!el) return;
    e.preventDefault(); z = Math.min(6, Math.max(1, z - e.deltaY * .003));
    el.style.transform = 'scale(' + z + ')'; set(el, e);
  }, { passive: false });
})();

