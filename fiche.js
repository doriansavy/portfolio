/* ═══════════════════════════════════════════════════════════════
   RÉGLAGES DES FENÊTRES D'EXPÉRIENCE (ex-frise.js : phases, carte plein écran + échelle, galerie photos, mémoire, identité stage, cartes classiques)
   ✎ Seule la partie « FRISE » ci-dessous est à modifier. Les données (dates, titres, photos…) se changent dans index.html.
   ═══════════════════════════════════════════════════════════════ */
const FRISE = {
  texteBouton:     'Voir le détail',              // texte du bouton des cartes
  titrePhases:     'Phases du projet',            // titre de la rubrique des phases (dans la fenêtre)
  titreGalerie:    'Galerie',                     // titre de la galerie photos (dans la fenêtre)
  consigneGalerie: '',
  groupeParDefaut: 'Photos',                      // titre d'un groupe de photos sans titre
  boutonAgrandir:  '⤢ Agrandir',
  titreMemoire:    'Mémoire',                     // titre de la rubrique mémoire (sous la galerie)
  texteLire:       'Lire',
  pdfjs:           'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  pdfjsWorker:     'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  nomTelechargement: 'D.SAVY mémoire M2 stage Toulouse Métropole.pdf',   // nom du fichier à l'enregistrement
  texteTelecharger:'Télécharger le PDF',
  memoireOnglet:   'Mémoire',                    // bouton ajouté à la barre de navigation de la fenêtre                  // étiquette au survol d'une miniature
  echelle:         { actif: true, unite: 'metric', largeur: 120 }, // échelle de la carte : 'metric' (m/km) ou 'imperial'
  positionEchelle: 'bottom-left'                  // bottom-left | bottom-right | top-left | top-right
};

/* ── Frise des phases dans la fenêtre « expérience » ──────────────────────
   Lue dans l'attribut data-phases de la carte (voir index.html). Format :
   « Titre :: Période :: Description || Titre :: Période :: Description ».
   Insérée après les chiffres clés, sans changer l'ordre existant. */
(function () {
  if (typeof openExperience !== 'function') return;
  const baseOpen = openExperience, baseDestroy = destroyMap;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  destroyMap = function () { document.getElementById('exp-phases')?.remove(); baseDestroy(); };

  openExperience = function (card) {
    baseOpen(card);
    const phases = (card.dataset.phases || '').split('||').map(p => p.split('::').map(s => s.trim())).filter(p => p[0]);
    const stats = document.getElementById('exp-stats');
    if (!phases.length || !stats) return;
    const fr = document.createElement('div');
    fr.id = 'exp-phases'; fr.className = 'modal__section';
    fr.innerHTML = '<h3 class="modal__section-label">' + FRISE.titrePhases + '</h3><ol class="phases">' +
      phases.map((p, i) => `<li class="phases__item"><span class="phases__dot">${i + 1}</span>` +
        `<div class="phases__body"><em>${esc(p[1])}</em><h4>${esc(p[0])}</h4><p>${esc(p[2])}</p></div></li>`).join('') + '</ol>';
    stats.after(fr);

    // Apparition au défilement
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { root: modal.querySelector('.modal__panel'), threshold: .25 });
    fr.querySelectorAll('.phases__item').forEach(it => io.observe(it));
  };
})();

/* ── Carte des fenêtres « expérience » : bouton plein écran ─────────────── */
(function () {
  const ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const resize = () => setTimeout(() => { try { mapInstance && mapInstance.resize(); } catch (e) {} }, 120);

  // Un observateur ajoute le bouton dès que la carte existe (même si MapLibre la construit plus tard)
  function ensure() {
    const box = document.getElementById('modal-map');
    try {                                              // échelle métrique, une seule fois par carte
      if (FRISE.echelle.actif && box && mapInstance && !mapInstance._scale) {
        mapInstance._scale = new maplibregl.ScaleControl({ maxWidth: FRISE.echelle.largeur, unit: FRISE.echelle.unite });
        mapInstance.addControl(mapInstance._scale, FRISE.positionEchelle);
      }
    } catch (e) {}
    if (!box || box.querySelector('.map-fs')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'map-fs'; btn.setAttribute('aria-label', 'Afficher la carte en plein écran');
    btn.innerHTML = ICON;
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (document.fullscreenElement || box.classList.contains('map-full')) {
        if (document.fullscreenElement) document.exitFullscreen();
        box.classList.remove('map-full');
      } else if (box.requestFullscreen) box.requestFullscreen().catch(() => box.classList.add('map-full'));
      else box.classList.add('map-full');                // repli (ex. iPhone)
      resize();
    });
    box.appendChild(btn);
    box.addEventListener('fullscreenchange', resize);
  }
  new MutationObserver(ensure).observe(document.body, { childList: true, subtree: true });
  ensure();
  // Échap ferme d'abord la carte agrandie (repli), pas toute la fenêtre
  document.addEventListener('keydown', e => {
    const big = document.querySelector('#modal-map.map-full');
    if (e.key === 'Escape' && big) { e.stopImmediatePropagation(); big.classList.remove('map-full'); resize(); }
  }, true);
})();

/* ── Galerie des fenêtres « expérience » : photos entières, regroupées par travail réalisé ──
   Dans index.html, attribut data-photos de la carte. Deux écritures possibles :
   • simple :   data-photos="img/a.png|img/b.png"
   • groupée :  data-photos="Titre du travail :: img/a.png | img/b.png || Autre travail :: img/c.png"
   • avec noms : chaque image peut recevoir un nom après « ~ » :
                 data-photos="Titre :: img/a.png ~ Nom de l'image | img/b.png ~ Autre nom"
   Chaque groupe reçoit son titre et son compteur ; un clic sur une image l'agrandit. */
(function () {
  if (typeof openExperience !== 'function') return;
  const baseOpen = openExperience;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Visionneuse plein écran (flèches, Échap, clic hors de l'image)
  const lb = document.createElement('div');
  lb.className = 'xlb';
  lb.innerHTML = '<button class="xlb__x" aria-label="Fermer">✕</button><button class="xlb__p" aria-label="Précédente">‹</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure><button class="xlb__n" aria-label="Suivante">›</button>';
  document.body.appendChild(lb);
  const im = lb.querySelector('img'), cap = lb.querySelector('figcaption');
  let list = [], cur = 0;
  const show = i => {
    cur = (i + list.length) % list.length;
    im.src = list[cur].src;
    cap.innerHTML = (list[cur].name ? '<b>' + esc(list[cur].name) + '</b>' : '') +
      '<small>' + esc(list[cur].title ? list[cur].title + ' · ' : '') + (cur + 1) + ' / ' + list.length + '</small>';
  };
  const close = () => lb.classList.remove('is-open');
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.xlb__x')) close(); });
  lb.querySelector('.xlb__p').onclick = e => { e.stopPropagation(); show(cur - 1); };
  lb.querySelector('.xlb__n').onclick = e => { e.stopPropagation(); show(cur + 1); };
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
  }, true);

  openExperience = function (card) {
    baseOpen(card);
    const g = document.getElementById('exp-gallery');
    if (!g) return;
    const groups = (card.dataset.photos || '').split(/\|{2,}/).map(s => {
      const k = s.indexOf('::'), title = k < 0 ? '' : s.slice(0, k).trim(), srcs = (k < 0 ? s : s.slice(k + 2)).split('|').map(x => { const j = x.indexOf('~'); return { src: (j < 0 ? x : x.slice(0, j)).trim(), name: j < 0 ? '' : x.slice(j + 1).trim() }; }).filter(x => x.src);
      return { title, srcs };
    }).filter(x => x.srcs.length);
    if (!groups.length) return;
    const all = [];
    groups.forEach(gr => gr.srcs.forEach(p => all.push({ src: p.src, name: p.name, title: gr.title })));
    g.innerHTML = '<h3 class="modal__section-label">' + FRISE.titreGalerie + '</h3><p class="xg__hint">' + FRISE.consigneGalerie + '</p>' +
      groups.map((gr, gi) => `<div class="xg__group"><div class="xg__head"><h4>${esc(gr.title || FRISE.groupeParDefaut)}</h4>` +
        `<span>${gr.srcs.length} image${gr.srcs.length > 1 ? 's' : ''}</span></div>` + (card.dataset.protoNote && /prototype/i.test(gr.title) ? `<p class="xg__note" style="display:block;margin:0 0 1.4rem;padding:1rem 1.4rem;font-size:1.35rem;line-height:1.5;font-style:italic;color:var(--blue);background:var(--blue-subtle,rgba(27,107,87,.09));border-left:4px solid var(--blue);border-radius:8px">${esc(card.dataset.protoNote)}</p>` : '') + `<div class="xg__grid">` +
        gr.srcs.map(p => `<figure class="xg__item"><button type="button" class="xg__tile" data-src="${esc(p.src)}"><img src="${esc(p.src)}" alt="${esc(p.name || gr.title || card.dataset.title)}" loading="lazy">` +
          '<i>' + FRISE.boutonAgrandir + '</i></button>' + (p.name ? `<figcaption>${esc(p.name)}</figcaption>` : '') + '</figure>').join('') + '</div></div>').join('');
    g.querySelectorAll('.xg__tile').forEach(t => {
      t.querySelector('img').onerror = () => t.closest('.xg__item').remove();
      t.onclick = () => {
        list = all; show(all.findIndex(a => a.src === t.dataset.src));
        lb.classList.add('is-open');
      };
    });
  };
})();

/* ── Mémoire (PDF) dans les fenêtres « expérience » : aperçu page par page, « Lire » (nouvel onglet), téléchargement ──
   Dans index.html, sur la carte du stage : data-memoire="documents/memoire.pdf"
   (optionnels : data-memoire-titre, data-memoire-info, data-memoire-nom = nom du fichier téléchargé).
   Sans data-memoire, la rubrique n'apparaît pas. Affichée après la galerie. */
(function () {
  if (typeof openExperience !== 'function') return;
  const baseOpen = openExperience, baseDestroy = destroyMap;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = () => document.getElementById('exp-memoire')?.remove();
  destroyMap = function () { clean(); return baseDestroy.apply(this, arguments); };

  let lib;   // PDF.js chargé une seule fois, à la demande
  const loadLib = () => lib || (lib = new Promise((ok, ko) => {
    if (window.pdfjsLib) return ok(window.pdfjsLib);
    const sc = document.createElement('script'); sc.src = FRISE.pdfjs;
    sc.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = FRISE.pdfjsWorker; ok(pdfjsLib); };
    sc.onerror = ko; document.head.appendChild(sc);
  }));
  function initViewer(box, file, nativeUrl) {
    const $ = q => box.querySelector(q), pages = $('.mem__pages'), count = $('.mem__count');
    let pdf, n = 0, cur = 1, tok = 0;
    const fallback = () => { $('.mem__view').innerHTML = `<iframe src="${nativeUrl}" title="Aperçu du mémoire"></iframe>`; };
    async function draw(num, canvas, maxW, maxH) {
      const pg = await pdf.getPage(num), v1 = pg.getViewport({ scale: 1 });
      const k = Math.min(maxW / v1.width, maxH / v1.height), dpr = Math.min(devicePixelRatio || 1, 2), vp = pg.getViewport({ scale: k * dpr });
      canvas.width = vp.width; canvas.height = vp.height;
      canvas.style.width = (vp.width / dpr) + 'px'; canvas.style.height = (vp.height / dpr) + 'px';
      await pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    }
    async function render() {
      if (!pdf) return;
      const my = ++tok, cs = getComputedStyle(pages);
      const W = Math.max(60, pages.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)),
            H = Math.max(60, pages.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom));
      pages.innerHTML = '';
      const c0 = document.createElement('canvas'); c0.className = 'mem__pg'; pages.appendChild(c0);
      const jobs = [draw(cur, c0, W, H)];
      count.textContent = cur + ' / ' + n;
      $('.mem__prev').disabled = cur <= 1; $('.mem__next').disabled = cur >= n;
      try { await Promise.all(jobs); } catch (e) { if (my === tok) fallback(); }
    }
    const go = d => { cur = Math.max(1, Math.min(n, cur + d)); render(); };
    $('.mem__prev').onclick = () => go(-1); $('.mem__next').onclick = () => go(1);
    box.tabIndex = 0;
    box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    let t0; new ResizeObserver(() => { clearTimeout(t0); t0 = setTimeout(render, 150); }).observe(pages);
    loadLib().then(l => l.getDocument(file).promise).then(d => { pdf = d; n = d.numPages; render(); }).catch(fallback);
  }

  openExperience = function (card) {
    clean();
    baseOpen(card);
    const f = card.dataset.memoire;
    const gal = document.getElementById('exp-gallery');
    if (!f || !gal) return;
    const sec = document.createElement('div');
    sec.id = 'exp-memoire'; sec.className = 'modal__section';
    const url = esc(f);
    sec.innerHTML =
      `<div class="mem__head"><h3 class="modal__section-label">${FRISE.titreMemoire}</h3><div class="mem__bar">` +
      `<a class="mem__btn" href="${url}" download="${esc(card.dataset.memoireNom || FRISE.nomTelechargement)}">⬇ ${FRISE.texteTelecharger}</a>` +
      `<a class="mem__btn mem__btn--main" href="${url}" target="_blank" rel="noopener">${FRISE.texteLire} ↗</a></div></div>` +
      `<div class="mem__view"><div class="mem__stage"><button type="button" class="mem__nav mem__prev" aria-label="Page précédente">‹</button>` +
      `<div class="mem__pages"><p class="mem__msg">Chargement du mémoire…</p></div><button type="button" class="mem__nav mem__next" aria-label="Page suivante">›</button></div>` +
      `<div class="mem__count"></div></div>`;
    gal.after(sec);
    initViewer(sec, f, url + '#toolbar=1&navpanes=1&view=FitH');
    const nav = document.getElementById('exp-nav');   // bouton « Mémoire » dans la barre de navigation rapide
    if (nav) {
      const b = document.createElement('button');
      b.textContent = FRISE.memoireOnglet;
      b.onclick = () => sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nav.appendChild(b);
    }
  };
})();


/* Identité « stage » : la fenêtre prend la couleur rose quand la carte ouverte est un stage (voir perso.css : --rose-stage) */
(function () {
  if (typeof openExperience !== 'function') return;
  const baseOpen = openExperience, baseDestroy = destroyMap;
  destroyMap = function () { modal.classList.remove('is-stage'); baseDestroy(); };
  openExperience = function (card) {
    modal.classList.toggle('is-stage', /stage/i.test(card.dataset.category || ''));
    baseOpen(card);
    // Logo = data-logo de la carte
    const slot = document.getElementById('modal-logo');
    if (slot && card.dataset.logo) {
      const im = new Image(); im.src = card.dataset.logo; im.alt = '';
      im.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain';
      im.onerror = () => im.remove();
      slot.innerHTML = ''; slot.appendChild(im);
    }
    // Projet de Master = partenariat : pastille entre la carte et l'en-tête
    const hd = modal.querySelector('.modal__header');
    if (hd) {
      modal.querySelectorAll('.modal__partner').forEach(x => x.remove());
      const cat0 = card.dataset.category || '', ent = card.dataset.entreprise || '', stg = /^stage/i.test(cat0);
      if (/projet\s*master/i.test(cat0) || (stg && ent)) {
        const p = document.createElement('div');
        p.className = 'modal__partner';
        p.setAttribute('role', 'note');
        p.style.cssText = 'flex:none;width:100%;box-sizing:border-box;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:10px;padding:12px 20px;background:var(--blue-subtle,rgba(27,107,87,.09));border:1px solid var(--blue);border-radius:var(--radius-md,14px);font-family:"Sora",sans-serif';
        p.innerHTML = '<span style="font-size:1.05rem;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:var(--blue)">' + (stg ? 'Stage réalisé ' + (/^département/i.test(ent) ? 'au ' : 'à ') + ent : 'Partenariat universitaire' + (ent ? ' avec ' + ent : '')).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
        hd.before(p);   // entre la carte et le titre
      }
    }
  };
})();

/* ── Cartes classiques logo, domaines avec pictogramme, bouton « Voir le détail » ──
   ✎ DOMAINES : le texte des pastilles se change dans index.html (<span class="tag">). Le pictogramme est choisi
   d'après un mot-clé du texte (liste ICONES_DOMAINES ci-dessous : « mot-clé » → tracé SVG 24×24). Ajoutez une ligne pour un nouveau domaine. */
const ICONES_DOMAINES = {
  'gestion':      'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 14l2 2 4-4',
  'donn':         'M4 20V4M4 20h16M8 15l4-5 3 3 5-7',
  'web':          'M3 4h18v16H3zM3 9h18M6 6.5h.01M9 6.5h.01',
  'python':       'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12',
  'automat':      'M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.5-2.5A5 5 0 0 0 7 12M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2.5 2.5A5 5 0 0 0 17 12',
  'base':         'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  'carto':        'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  'spatial':      'M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  'document':     'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  'prospect':     'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  'tude':         'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4',
  'defaut':       'M5 12l5 5 9-10'
};
(function () {
  const ico = t => { t = t.toLowerCase(); const k = Object.keys(ICONES_DOMAINES).find(k => k !== 'defaut' && t.includes(k)) || 'defaut';
    return '<svg class="tag__ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICONES_DOMAINES[k] + '"/></svg>'; };
  document.querySelectorAll('#experience .card-premium[data-title]').forEach(c => {
    const badge = c.querySelector('.card-premium__badge--logo');
    if (badge && !badge.children.length && c.dataset.logo) { const im = new Image(); im.src = c.dataset.logo; im.alt = ''; im.onerror = () => im.remove(); badge.appendChild(im); }
    c.querySelectorAll('.tag').forEach(t => { if (!t.querySelector('svg')) t.insertAdjacentHTML('afterbegin', ico(t.textContent)); });
    const b = c.querySelector('.card-premium__body');
    if (b && !b.querySelector('.card-cta')) b.insertAdjacentHTML('beforeend', '<span class="card-cta">' + FRISE.texteBouton + ' <i>→</i></span>');
    c.classList.add(/stage/i.test(c.dataset.category || '') ? 'is-stage' : 'is-projet');
    c.tabIndex = 0; c.setAttribute('role', 'button');
    c.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); c.click(); } });
  });
})();


/* FICHE.JS : structure unique des fenêtres Projets & Stages (sous la carte et l'en-tête) :
   1 Chiffres clés · 2 Contexte · 3 Méthodologie · 4 Livrables et impacts · 5 Environnement technique · 6 Galerie · 7 Mémoire.
   Contenu lu dans les attributs existants de index.html ; nouveau champ facultatif : data-livrables="texte".
   Difficultés / solutions : data-difficultes="a | b | c" et data-solutions="a | b | c" (même ordre). */
(function () {
  if (typeof openExperience !== 'function') return;
  const baseOpen = openExperience, baseDestroy = destroyMap;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICONS = {
    users: S('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14c2.5 0 4 2 4 5"/>'),
    clock: S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    data: S('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.300 8-3V6M4 12v6c0 1.700 3.600 3 8 3s8-1.300 8-3v-6"/>'),
    file: S('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>'),
    flow: S('<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="9" y="15" width="6" height="5" rx="1"/><path d="M6 9v3h12V9M12 12v3"/>'),
    map: S('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    plug: S('<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3"/>'),
    chart: S('<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="14" width="3" height="3"/>')
  };
  const icon = l => { l = l.toLowerCase();
    return /personne|équipe|groupe/.test(l) ? ICONS.users : /dur[ée]e|mois|semaine/.test(l) ? ICONS.clock :
      /donn[ée]e|jeu/.test(l) ? ICONS.data : /livrable|rapport|document/.test(l) ? ICONS.file :
      /cha[iî]ne|traitement|workflow/.test(l) ? ICONS.flow : /atlas|carte/.test(l) ? ICONS.map :
      /plugin|outil/.test(l) ? ICONS.plug : ICONS.chart; };
  const equipe = t => /waze|échange de terres/i.test(t) ? ['4', 'Personnes dans le groupe'] :
    /tourisme/i.test(t) ? ['10', 'Personnes dans le groupe'] : /sncf/i.test(t) ? ['20', 'Personnes'] : null;
  const TITRES = {
    stats: S('<path d="M4 20V4M4 20h16"/><path d="M8 16l4-5 3 3 5-7"/>'),
    ctx: S('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.500" r=".6"/>'),
    meth: S('<path d="M4 6h16M4 12h11M4 18h6"/><path d="M18 15l3 3-3 3"/>'),
    phases: S('<circle cx="6" cy="6" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="18" r="2"/><path d="M7.500 7.500l3 3M13.500 13.500l3 3"/>'),
    liv: S('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5M3 17.500l9 5 9-5"/>'),
    tools: S('<path d="M14.500 6.500a4 4 0 0 0-5 5L4 17l3 3 5.500-5.500a4 4 0 0 0 5-5l-2.500 2.500-2.500-.5-.5-2.500z"/>'),
    gal: S('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-9 9"/>'),
    dif: S('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'),
    imp: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>'),
    op: S('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>'),
    perso: S('<circle cx="12" cy="8" r="3.500"/><path d="M5 21c0-3.900 3.100-7 7-7s7 3.100 7 7"/><path d="M19 3l.7 1.500L21 5l-1.300.5L19 7l-.7-1.500L17 5l1.300-.5z"/>'),
    mem: S('<path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M9 8h6M9 12h6"/>')
  };
  const label = (el, key, txt) => { const h = el && el.querySelector('.modal__section-label'); if (h) h.innerHTML = TITRES[key] + '<span>' + esc(txt || h.textContent.trim()) + '</span>'; };


  const st = document.createElement('style');
  st.textContent = `
.exp-list{margin:0;padding:0;list-style:none;display:grid;gap:.7rem}
.exp-list li{position:relative;padding-left:1.8rem;font-size:1.5rem;line-height:1.55;color:var(--off-white,#4a5a62)}
.exp-list li::before{content:"";position:absolute;left:0;top:.7em;width:8px;height:8px;border-radius:50%;background:var(--blue)}
.exp-imp{display:grid;grid-template-columns:1fr;gap:2.8rem;margin-top:1.6rem}
.exp-imp>div{padding:.2rem 0 .2rem 2rem;border-left:3px solid color-mix(in srgb,var(--blue) 30%,transparent)}
.exp-imp h4{display:flex;align-items:center;gap:10px;margin:0 0 1.4rem;font-size:1.35rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.exp-imp h4 svg{width:22px;height:22px;flex:none}
.exp-ds{margin:1.2rem 0 0;padding:0;list-style:none;display:grid;gap:2rem}
.exp-ds>li{position:relative;padding-left:1.8rem;font-size:1.5rem;line-height:1.55;color:var(--off-white,#4a5a62)}
.exp-ds>li::before{content:"";position:absolute;left:0;top:.7em;width:8px;height:8px;border-radius:50%;background:var(--blue)}
.exp-ds .exp-sol{margin-top:.8rem;padding-left:1.4rem;border-left:3px solid color-mix(in srgb,var(--blue) 30%,transparent);font-size:1.4rem}
.exp-ds .exp-sol b{display:block;margin-bottom:.2rem;font-size:1.2rem;letter-spacing:.08em;text-transform:uppercase;color:var(--blue)}
.exp-off{display:none!important}
.modal__result{display:none;position:fixed;top:1.8rem;left:1.8rem;z-index:50;align-items:center;gap:8px;height:40px;padding:0 20px;border:0;border-radius:999px;background:var(--blue);color:#fff;font-size:1.35rem;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(11,37,48,.2);transition:transform .25s,box-shadow .25s}
.is-exp .modal__result{display:inline-flex}
.modal__result:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(11,37,48,.25)}
.is-exp:has(.modal__result) .modal__close{top:calc(1.8rem + 52px)}
.modal__result svg{width:16px;height:16px}
@media(max-width:900px){.is-exp:has(.modal__result) .modal__close{top:1.8rem}.modal__result{top:auto;bottom:1.8rem;left:50%;margin-left:-70px}.modal__result:hover{transform:none}}
/* Schéma technique : masqué seulement s'il n'a ni texte (data-livrables) ni schéma ajouté par schema.js */
#exp-livrables.exp-liv0:not(:has(>:not(h3):not(p))){display:none!important}
.exp-vide{font-size:1.4rem;color:#8a97a0;font-style:italic;margin:0}
`;
  document.head.appendChild(st);
  // « a | b | c » → liste à puces ; texte simple → liste d'un élément ; vide → message à compléter
  const bloc = (t, attr) => { const l = String(t || '').split('|').map(x => x.trim()).filter(Boolean);
    return l.length ? '<ul class="exp-list">' + l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="exp-vide">À compléter (attribut ' + attr + ').</p>'; };

  // difficultés (puces) + « Solution » juste dessous, associées par rang
  const paires = (a, b) => { const sp = t => String(t || '').split('|').map(x => x.trim()).filter(Boolean), D = sp(a), O = sp(b);
    return D.length ? '<ul class="exp-ds">' + D.map((x, i) => '<li>' + esc(x) + (O[i] ? '<div class="exp-sol"><b>Solution</b>' + esc(O[i]) + '</div>' : '') + '</li>').join('') + '</ul>' : '<p class="exp-vide">À compléter (attribut data-difficultes).</p>'; };
  // Une rubrique est « remplie » si l'attribut contient du texte réel (ni vide, ni « À compléter… »)
  const rempli = t => String(t || '').split('|').some(x => x.trim() && !/^\s*(à compléter|solution 2\s*$)/i.test(x));
  const nettoie = () => { ['exp-livrables', 'exp-difficultes', 'exp-impacts'].forEach(i => document.getElementById(i)?.remove()); document.querySelectorAll('.modal__result').forEach(b => b.remove()); };
  destroyMap = function () { nettoie(); return baseDestroy.apply(this, arguments); };

  openExperience = function (card) {
    nettoie();
    baseOpen(card);
    const left = modal.querySelector('.modal__left'), secs = [...modal.querySelectorAll('.modal__section')].filter(s => !s.id);
    const [ctx, meth, tools] = secs, stats = document.getElementById('exp-stats'), phases = document.getElementById('exp-phases'),
      gal = document.getElementById('exp-gallery'), mem = document.getElementById('exp-memoire'), div = left.querySelector('.modal__divider');
    if (!ctx || !meth || !tools || !stats || !div) return;

    // 1. Chiffres clés avec pictogrammes
    const items = [...stats.querySelectorAll('div')].map(d => [d.querySelector('b').textContent, d.querySelector('span').textContent]);
    const eq = equipe(card.dataset.title || ''); if (eq) items.push(eq);
    stats.classList.remove('exp-stats');   // le conteneur prend le style des autres rubriques ; la grille est à l'intérieur
    stats.innerHTML = '<h3 class="modal__section-label"></h3><div class="exp-stats" style="--n:' + items.length + '">' +
      items.map(([v, l]) => `<div><i>${icon(l)}</i><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('') + '</div>';
    label(stats, 'stats', 'Chiffres clés');

    // 4. Livrables et impacts opérationnels
    const liv = document.createElement('div');
    liv.id = 'exp-livrables'; liv.className = 'modal__section';
    liv.innerHTML = '<h3 class="modal__section-label">Schéma technique</h3><p class="modal__text">' +
      esc(card.dataset.livrables || '') + '</p>';

    // Difficultés (data-difficultes) · Solutions (data-solutions) · Impacts (data-impacts-operationnels, data-impacts-personnels)
    const d = card.dataset, dif = document.createElement('div');
    dif.id = 'exp-difficultes'; dif.className = 'modal__section';
    dif.innerHTML = '<h3 class="modal__section-label">Difficultés rencontrées</h3>' + paires(d.difficultes, d.solutions);
    const imp = document.createElement('div');
    imp.id = 'exp-impacts'; imp.className = 'modal__section';
    imp.innerHTML = '<h3 class="modal__section-label">Impacts</h3><div class="exp-imp">' +
      (rempli(d.impactsOperationnels) ? '<div><h4>' + TITRES.op + 'Opérationnels</h4>' + bloc(d.impactsOperationnels, 'data-impacts-operationnels') + '</div>' : '') +
      (rempli(d.impactsPersonnels) ? '<div><h4>' + TITRES.perso + 'Personnels</h4>' + bloc(d.impactsPersonnels, 'data-impacts-personnels') + '</div>' : '') + '</div>';
    label(dif, 'dif', 'Difficultés rencontrées'); label(imp, 'imp', 'Impacts');

    label(ctx, 'ctx', 'Contexte'); label(meth, 'meth', 'Méthodologie'); label(tools, 'tools', 'Environnement technique');
    label(liv, 'liv', 'Schéma technique'); label(phases, 'phases'); label(gal, 'gal'); label(mem, 'mem');
    meth.classList.remove('exp-hide');

    // Rubriques sans contenu personnel : masquées (elles reviennent dès que l'attribut data-… est renseigné dans index.html)
    const d2 = card.dataset, photosOk = (d2.photos || '').split(/[|~]|::/).some(x => x.trim());
    [[stats, !items.length, 'Chiffres'], [ctx, !rempli(d2.desc), 'Résumé'], [meth, !rempli(d2.method), null],
     [tools, !rempli((d2.tools || '').replace(/·/g, '|')), 'Compétences'], [dif, !rempli(d2.difficultes), null],
     [imp, !rempli(d2.impactsOperationnels) && !rempli(d2.impactsPersonnels), null], [gal, !photosOk, 'Photos']
    ].forEach(([el, hide, nom]) => {
      if (!el) return;
      el.classList.toggle('exp-off', hide);
      if (nom) modal.querySelectorAll('#exp-nav button').forEach(b => { if (b.textContent.trim() === nom) b.classList.toggle('exp-off', hide); });
    });

    // Bouton flottant « Voir le résultat » (hors flux : ne déplace aucune rubrique), seulement s'il y a une galerie
    if (gal && photosOk) {
      const rb = document.createElement('button');
      rb.type = 'button'; rb.className = 'modal__result';
      rb.innerHTML = 'Voir le résultat <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
      rb.onclick = () => gal.scrollIntoView({ behavior: 'smooth', block: 'start' });
      modal.appendChild(rb);
    }

    liv.classList.toggle('exp-liv0', !rempli(card.dataset.livrables));

    let cur = div;
    [stats, ctx, meth, phases, liv, tools, dif, imp, gal, mem].forEach(el => { if (el) { cur.after(el); cur = el; } });
  };
})();

/* ── MES PROJETS : image + titre sur chaque carte, filtres par tags, fiche des réalisations cartographiques ──
   ✎ FILTRES : attribut data-filtres de #projets-grid (index.html), séparés par « · » ; le 1er bouton affiche tout.
   ✎ TAGS : attribut data-tags de chaque carte (mêmes intitulés que les filtres, séparés par « · ») · IMAGE : data-image.
   Une carte avec data-nom (au lieu de data-title) ouvre la fiche ci-dessous ; les autres ouvrent la fenêtre contextuelle habituelle. */
(function () {
  const grid = document.getElementById('projets-grid'); if (!grid) return;
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const list = t => String(t || '').split('·').map(x => x.trim()).filter(Boolean);
  const cards = [...grid.querySelectorAll('.card-premium')];
  cards.forEach(c => {
    const d = document.createElement('div'); d.className = 'proj-img';
    if (c.dataset.image) { const im = new Image(); im.src = c.dataset.image; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.onerror = () => im.remove(); d.appendChild(im);
    }
    const cat = c.dataset.category || '';   // badge : « Stage » ou « Projet professionnel » (aucun pour les réalisations cartographiques)
    if (!c.dataset.nom && /^(stage|projet)/i.test(cat)) { const bd = document.createElement('span'), st = /^stage/i.test(cat); bd.className = 'proj-badge ' + (st ? 'is-stage' : 'is-pro'); bd.textContent = st ? 'Stage' : 'Projet professionnel'; d._bd = bd; }
    c.prepend(d); if (d._bd) { const bb = c.querySelector('.card-premium__body'); bb ? bb.prepend(d._bd) : d.after(d._bd); }   // badge sous la barre, au-dessus du titre
    if (c.dataset.nom) {
      c.tabIndex = 0; c.setAttribute('role', 'button'); c.classList.add('is-projet');
      c.addEventListener('click', () => voir(c));
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); voir(c); } });
    }
  });
  // Filtres
  const f = list(grid.dataset.filtres);
  if (f.length) {
    const bar = document.createElement('div'); bar.className = 'proj-filtres'; bar.setAttribute('role', 'tablist');
    f.forEach((nom, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'proj-filtre' + (i ? '' : ' is-on'); b.textContent = nom; b.setAttribute('role', 'tab');
      const n = i ? cards.filter(c => list(c.dataset.tags).some(t => t.toLowerCase() === nom.toLowerCase())).length : cards.length;
      const k = document.createElement('span'); k.className = 'proj-n'; k.textContent = n; b.appendChild(k);
      b.addEventListener('click', () => {
        bar.querySelectorAll('.proj-filtre').forEach(x => x.classList.toggle('is-on', x === b));
        cards.forEach(c => c.classList.toggle('is-hidden', !!i && !list(c.dataset.tags).some(t => t.toLowerCase() === nom.toLowerCase())));
      });
      bar.appendChild(b);
    });
    grid.before(bar);
  }
  // Navigation unifiée : même liste (projets + réalisations cartographiques) et même filtre, dans la fenêtre habituelle comme dans la fiche cartographique
  const vis = () => cards.filter(c => !c.classList.contains('is-hidden'));
  const baseSib = getCardSiblings, baseOpenCard = openCardModal;
  getCardSiblings = c => c.closest('#projets-grid') ? vis() : baseSib(c);
  openCardModal = function (c) {
    if (c.dataset.nom) { if (modal.classList.contains('open')) closeModalFull(); voir(c); }
    else { if (box) box.classList.remove('is-open'); baseOpenCard(c); }
  };
  // Fiche d'une réalisation cartographique
  let box, cur;
  const go = d => { const l = vis(), n = l.length; if (n > 1) openCardModal(l[(l.indexOf(cur) + d + n) % n]); };
  function voir(c) {
    const d = c.dataset; cur = c;
    if (!box) {
      box = document.createElement('div'); box.id = 'carte-view'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
      box.addEventListener('click', e => {
        if (e.target === box || e.target.closest('.cv__x')) { box.classList.remove('is-open'); document.body.style.overflow = ''; }
        else if (e.target.closest('.cv__p')) go(-1); else if (e.target.closest('.cv__n')) go(1);
      });
      document.addEventListener('keydown', e => {
        if (!box.classList.contains('is-open')) return;
        if (e.key === 'Escape') { e.stopImmediatePropagation(); box.classList.remove('is-open'); document.body.style.overflow = ''; }
        if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1);
      }, true);
      document.body.appendChild(box);
    }
    const l = vis(), nav = l.length > 1;
    const chev = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="' + p + '"/></svg>';
    box.innerHTML = '<button class="modal__close cv__x" type="button" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>' +
      (nav ? '<div class="modal__card-nav visible"><button class="modal__card-nav-btn cv__p" type="button" aria-label="Projet précédent">' + chev('15 18 9 12 15 6') + '</button><span class="modal__card-nav-label">' + (l.indexOf(c) + 1) + ' / ' + l.length + '</span><button class="modal__card-nav-btn cv__n" type="button" aria-label="Projet suivant">' + chev('9 18 15 12 9 6') + '</button></div>' : '') +
      '<div class="cv"><div class="cv__img"><img src="' + esc(d.image) + '" alt="' + esc(d.nom) + '"></div><div class="cv__info">' +
      (d.category ? '<span class="cv__cat">' + esc(d.category) + '</span>' : '') + '<h3>' + esc(d.nom) + '</h3>' +
      (d.desc ? '<p>' + esc(d.desc) + '</p>' : '') + (d.method ? '<p>' + esc(d.method) + '</p>' : '') +
      (d.sources ? '<p class="cv__src"><b>Sources</b> ' + esc(d.sources) + '</p>' : '') + '<div class="cv__tools"></div></div></div>';
    const tl = box.querySelector('.cv__tools');
    list(d.tools).forEach(t => tl.appendChild(chipOutil(t)));
    box.classList.add('is-open'); document.body.style.overflow = 'hidden';
  }
})();

/* Logo Toulouse Métropole : dégradé des « o » défini dans un SVG visible (un dégradé placé dans un SVG masqué ne s'applique pas aux copies du logo) */
(function () {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;pointer-events:none';
  s.innerHTML = '<defs><linearGradient id="tm-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ec6500"/><stop offset="1" stop-color="#e5006c"/></linearGradient></defs>';
  document.body.appendChild(s);
  const st = document.createElement('style');
  st.textContent = 'svg.logo.toulouse path[style*="linearGradient"]{fill:url(#tm-grad)!important}';
  document.head.appendChild(st);
})();
