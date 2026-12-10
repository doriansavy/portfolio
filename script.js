/* ============================================================
   DS PORTFOLIO — SCRIPT
   - Burger menu mobile
   - Header scroll effect
   - Scroll reveal animations
   - Carousel
   - Modal projet (carousel images)
   - Modal cartes formations / expériences → carte MapLibre + logo
   ============================================================ */

// ── Burger menu mobile ────────────────────────────────────────
const burger      = document.querySelector('.burger');
const mobileMenu  = document.getElementById('mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-menu__link');

function toggleMenu(force) {
    const isOpen = force !== undefined ? force : !burger.classList.contains('open');
    burger.classList.toggle('open', isOpen);
    mobileMenu.classList.toggle('open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
}

burger.addEventListener('click', () => toggleMenu());

mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
});

document.addEventListener('click', (e) => {
    if (
        mobileMenu.classList.contains('open') &&
        !mobileMenu.contains(e.target) &&
        !burger.contains(e.target)
    ) {
        toggleMenu(false);
    }
});

window.addEventListener('resize', () => {
    if (window.innerWidth >= 750) toggleMenu(false);
});


// ── Header scroll effect ──────────────────────────────────────
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });


// ── Scroll Reveal ─────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll(
    '.card, .hero .grid--item, .titre, .section-title, .title, .formulaire, .carousel-wrapper'
).forEach((el) => {
    el.classList.add('reveal');
    if (el.classList.contains('card')) {
        const siblings = Array.from(el.parentElement.children);
        const idx = siblings.indexOf(el);
        if (idx === 1) el.classList.add('reveal-delay-1');
        if (idx === 2) el.classList.add('reveal-delay-2');
        if (idx === 3) el.classList.add('reveal-delay-3');
    }
    revealObserver.observe(el);
});


// ── Carousel ──────────────────────────────────────────────────
const trackEl = document.getElementById('carousel-track');

if (trackEl) {
    const prevBtn   = document.getElementById('carousel-prev');
    const nextBtn   = document.getElementById('carousel-next');
    const dotsEl    = document.getElementById('carousel-dots');
    const counterEl = document.getElementById('carousel-counter');

    const originals = Array.from(trackEl.querySelectorAll('img'));
    const total = originals.length;

    originals.forEach(img => {
        const clone = img.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        trackEl.appendChild(clone);
    });
    originals.slice().reverse().forEach(img => {
        const clone = img.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        trackEl.prepend(clone);
    });

    const allImgs = Array.from(trackEl.querySelectorAll('img'));
    let cur = total;

    originals.forEach((_, i) => {
        const d = document.createElement('div');
        d.className = 'dot';
        d.addEventListener('click', () => goTo(i + total));
        dotsEl.appendChild(d);
    });

    function getDotIndex() {
        return ((cur - total) % total + total) % total;
    }

    function updateDots() {
        document.querySelectorAll('.dot').forEach((d, i) => {
            d.classList.toggle('active', i === getDotIndex());
        });
    }

    function updateCounter() {
        if (!counterEl) return;
        counterEl.innerHTML = `<span class="current">${getDotIndex() + 1}</span> / ${total}`;
    }

    function updateSideClasses() {
        allImgs.forEach((img, i) => {
            img.classList.remove('active', 'side-prev', 'side-next', 'side-far');
            const dist = i - cur;
            if (dist === 0)       img.classList.add('active');
            else if (dist === -1) img.classList.add('side-prev');
            else if (dist === 1)  img.classList.add('side-next');
            else                  img.classList.add('side-far');
        });
    }

    function getImgRatio() { return window.innerWidth < 750 ? 0.80 : 0.62; }

    function getImgWidth() {
        return Math.round(trackEl.parentElement.offsetWidth * getImgRatio());
    }

    function calcOffset(index) {
        const imgWidth     = getImgWidth();
        const wrapWidth    = trackEl.parentElement.offsetWidth;
        const GAP_PX       = 20;
        const centerOffset = (wrapWidth - imgWidth) / 2;
        return index * (imgWidth + GAP_PX) - centerOffset;
    }

    function getCurrentTranslateX() {
        const matrix = window.getComputedStyle(trackEl).transform;
        if (!matrix || matrix === 'none') return 0;
        return new DOMMatrix(matrix).m41;
    }

    function applyImgWidths() {
        const imgWidth = getImgWidth();
        allImgs.forEach(img => {
            img.style.flex  = `0 0 ${imgWidth}px`;
            img.style.width = `${imgWidth}px`;
        });
    }

    function jumpTo(i) {
        cur = i;
        applyImgWidths();
        trackEl.style.transition = 'none';
        trackEl.style.transform  = `translateX(${-calcOffset(cur)}px)`;
        void trackEl.offsetWidth;
        updateSideClasses();
        updateDots();
        updateCounter();
    }

    function goTo(i) {
        const currentX = getCurrentTranslateX();
        trackEl.style.transition = 'none';
        trackEl.style.transform  = `translateX(${currentX}px)`;
        void trackEl.offsetWidth;

        cur = i;
        applyImgWidths();

        trackEl.style.transition = '';
        trackEl.style.transform  = `translateX(${-calcOffset(cur)}px)`;

        updateSideClasses();
        updateDots();
        updateCounter();
        prevBtn.disabled = false;
        nextBtn.disabled = false;
    }

    trackEl.addEventListener('transitionend', (e) => {
        if (e.target !== trackEl) return;
        if (cur >= total * 2) jumpTo(cur - total);
        else if (cur < total) jumpTo(cur + total);
    });

    prevBtn.addEventListener('click', () => goTo(cur - 1));
    nextBtn.addEventListener('click', () => goTo(cur + 1));

    let startX = 0;
    trackEl.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    trackEl.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) goTo(dx < 0 ? cur + 1 : cur - 1);
    });

    window.addEventListener('resize', () => jumpTo(cur), { passive: true });

    trackEl.addEventListener('click', (e) => {
        const img = e.target.closest('img');
        if (!img || !img.classList.contains('active')) return;
        openCarouselModal(getRealIndex(img));
    });

    trackEl.addEventListener('mousemove', (e) => {
        const img = e.target.closest('img');
        trackEl.style.cursor = (img && img.classList.contains('active')) ? 'pointer' : 'default';
    });

    jumpTo(cur);
}


// ── Références modal ───────────────────────────────────────────
const modal        = document.getElementById('modal');
const modalLogoSlot= document.getElementById('modal-logo');
const modalTitle   = document.getElementById('modal-title');
const modalCat     = document.getElementById('modal-category');
const modalDesc    = document.getElementById('modal-desc');
const modalMethod  = document.getElementById('modal-method');
const modalTools   = document.getElementById('modal-tools');
const modalClose   = document.querySelector('.modal__close');
const modalBack    = document.querySelector('.modal__backdrop');
const modalRight   = modal ? modal.querySelector('.modal__right') : null;
const modalCardNav      = document.getElementById('modal-card-nav');
const modalCardPrev     = document.getElementById('modal-card-prev');
const modalCardNext     = document.getElementById('modal-card-next');
const modalCardNavLabel = document.getElementById('modal-card-nav-label');


// ── Helpers texte modal ────────────────────────────────────────
function fillModalText(data) {
    modalTitle.textContent  = data.title    || '';
    modalCat.textContent    = data.category || '';
    modalDesc.textContent   = data.desc     || '';
    modalMethod.textContent = data.method   || '';

    modalTools.innerHTML = '';
    (data.tools || '').split('·').map(t => t.trim()).filter(Boolean).forEach(tool => {
        const span = document.createElement('span');
        span.className = 'modal__tool-tag';
        span.textContent = tool;
        modalTools.appendChild(span);
    });
}

// Logo par défaut (grille de carrés bleus)
const DEFAULT_LOGO_HTML = `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="5.5" y="5.5" width="12" height="12" rx="3.5" stroke="var(--blue)" stroke-width="1.4" fill="rgba(0,123,255,0.12)"/>
    <rect x="22.5" y="5.5" width="12" height="12" rx="3.5" stroke="var(--blue)" stroke-width="1.4" fill="rgba(0,123,255,0.06)" opacity="0.7"/>
    <rect x="5.5" y="22.5" width="12" height="12" rx="3.5" stroke="var(--blue)" stroke-width="1.4" fill="rgba(0,123,255,0.06)" opacity="0.7"/>
    <rect x="22.5" y="22.5" width="12" height="12" rx="3.5" stroke="var(--blue)" stroke-width="1.4" fill="rgba(0,123,255,0.12)"/>
</svg>`;

function setModalLogo(sourceEl) {
    if (!modalLogoSlot) return;
    if (!sourceEl) {
        modalLogoSlot.innerHTML = DEFAULT_LOGO_HTML;
        return;
    }
    // Cloner le badge entier (SVG ou img) dans le slot
    const badge = sourceEl.querySelector('.card-premium__badge');
    if (!badge) { modalLogoSlot.innerHTML = DEFAULT_LOGO_HTML; return; }

    // On clone uniquement le premier enfant SVG ou img du badge
    const logoNode = badge.querySelector('svg, img');
    if (!logoNode) { modalLogoSlot.innerHTML = DEFAULT_LOGO_HTML; return; }

    const clone = logoNode.cloneNode(true);
    // Forcer des dimensions contenues dans le slot existant
    clone.style.cssText = 'width:100%; height:100%; max-width:100%; max-height:100%; display:block; object-fit:contain;';
    modalLogoSlot.innerHTML = '';
    modalLogoSlot.appendChild(clone);
}


// ── Modal carousel (images) ────────────────────────────────────
function getOriginalImgs() {
    const t = document.getElementById('carousel-track');
    if (!t) return [];
    return Array.from(t.querySelectorAll('img')).filter(
        img => img.getAttribute('aria-hidden') !== 'true'
    );
}

function getRealIndex(img) {
    return getOriginalImgs().findIndex(o => o.src === img.src);
}

let modalCurrentIdx = 0;
let lightbox = null;

function openCarouselModal(idx) {
    const origs = getOriginalImgs();
    if (!origs.length) return;
    if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.id = 'lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.innerHTML = '<img alt="">' +
            '<button class="lb-btn lb-close" aria-label="Fermer"><svg viewBox="0 0 24 24"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>' +
            '<div class="lb-nav"><button class="lb-btn lb-prev" aria-label="Précédent"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></button>' +
            '<span class="lb-count"></span>' +
            '<button class="lb-btn lb-next" aria-label="Suivant"><svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg></button></div>';
        document.body.appendChild(lightbox);
        lightbox.addEventListener('click', e => {
            const b = e.target.closest('.lb-btn');
            if (b && b.classList.contains('lb-prev')) lbGo(-1);
            else if (b && b.classList.contains('lb-next')) lbGo(1);
            else if (e.target.tagName !== 'IMG') closeLightbox();
        });
    }
    modalCurrentIdx = ((idx % origs.length) + origs.length) % origs.length;
    lbShow();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function lbShow() {
    const im = getOriginalImgs()[modalCurrentIdx], el = lightbox.querySelector('img');
    el.src = im.src;
    el.alt = im.alt || '';
    const n = getOriginalImgs().length;
    lightbox.querySelector('.lb-count').textContent = (modalCurrentIdx + 1) + ' / ' + n;
}

function lbGo(d) {
    const n = getOriginalImgs().length;
    modalCurrentIdx = (modalCurrentIdx + d + n) % n;
    lbShow();
}

function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lbGo(-1);
    if (e.key === 'ArrowRight') lbGo(1);
});


// ── Modal cartes formations / expériences ─────────────────────

const CARD_LOCATIONS = {
    'Géomaticien - Chargé de projet SIG': { lat: 43.61065229050081,  lng: 1.4566808056109748,  label: 'Toulouse Métropole' },
    'Technicien SIG':       { lat: 44.29492810775858,  lng: 2.602295856961059,   label: "Département de l'Aveyron" },
    'Géomètre-Topographe':   { lat: 44.35581213385674,  lng: 2.5757474577032946,  label: "Bureau d'études topographiques" },
    'Étude du potentiel de la donnée Waze pour une agence d’urbanisme': { lat: 48.11936605994795,  lng: -1.7016041659383174, label: 'Université Rennes 2' },
    'Outil de facilitation des procédures d’échange de terres agricoles': { lat: 48.11936605994795,  lng: -1.7016041659383174, label: 'Université Rennes 2' },
    'Étude prospective pour un projet SNCF Réseau': { lat: 48.11936605994795,  lng: -1.7016041659383174, label: 'Université Rennes 2' },
    'Étude sur l’impact du tourisme social et solidaire en Auvergne-Rhône-Alpes': { lat: 48.11936605994795,  lng: -1.7016041659383174, label: 'Université Rennes 2' },
    'Master Géomatique':     { lat: 48.11936605994795,  lng: -1.7016041659383174, label: 'Université Rennes 2' },
    'Licence Géographie':    { lat: 45.64168694822648,  lng: 5.872819789668173,   label: 'Université Savoie Mont Blanc' },
    'Baccalauréat Général':  { lat: 44.35711109473392,  lng: 2.5720816499993333,  label: 'Lycée Alexis Monteil' },
};

const MAP_STYLE = {
    version: 8,
    sources: {
        osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
            maxzoom: 19
        }
    },
    layers: [{
        id: 'osm',
        type: 'raster',
        source: 'osm',
        paint: {
            'raster-brightness-min': 0,
            'raster-brightness-max': 1,
            'raster-saturation': -0.3,
            'raster-contrast': 0.05
        }
    }]
};

let mapInstance  = null;
let mapContainer = null;

function destroyMap() {
    const g = document.getElementById('exp-gallery'); if (g) g.remove();
    if (modal && modal.classList.contains('is-exp')) {
        modal.classList.remove('is-exp');
        const s = modal.querySelectorAll('.modal__section');
        s[0].querySelector('.modal__section-label').lastChild.textContent = '\n                        Description\n                    ';
        s[2].querySelector('.modal__section-label').lastChild.textContent = '\n                        Outils utilisés\n                    ';
        s[1].classList.remove('exp-hide');
        ['exp-stats','exp-nav'].forEach(id => document.getElementById(id)?.remove());
    }
    if (mapInstance) { mapInstance.remove(); mapInstance = null; }
    if (mapContainer && mapContainer.parentNode) {
        mapContainer.parentNode.removeChild(mapContainer);
        mapContainer = null;
    }
}

function openCardModal(card) {
    const d = card.dataset;
    if (!d.title) return;

    currentCard = card;
    updateCardNav(card);
    modal.querySelectorAll('.modal__panel,.modal__left').forEach(e => e.scrollTo({ top: 0, behavior: 'instant' }));

    // Logo : cloner le badge de la carte cliquée
    setModalLogo(card);

    fillModalText(d);

    destroyMap();
    if (card.closest('#experience, #formation')) { openExperience(card); return; }

    if (modalRight) {
        modalRight.style.display       = 'flex';
        modalRight.style.flexDirection = 'column';
        modalRight.style.padding       = '0';
        mapContainer = document.createElement('div');
        mapContainer.id = 'modal-map';
        mapContainer.style.cssText = 'flex:1 1 auto; width:100%; min-height:0;';
        modalRight.appendChild(mapContainer);
    }

    openModalEl();

    // Charger MapLibre puis initialiser — resize après que la modal soit visible
    loadMapLibre(() => {
        // requestAnimationFrame garantit que le DOM est peint et que la taille est connue
        requestAnimationFrame(() => {
            initMap(d.title);
        });
    });
}

// ── Navigation entre cartes de la même rubrique (sans fermer la modal) ──
let currentCard = null;

function getCardSiblings(card) {
    const container = card.closest('.cards--premium');
    if (!container) return [card];
    return Array.from(container.querySelectorAll('.card-premium[data-title]'));
}

function updateCardNav(card) {
    if (!modalCardNav) return;
    const siblings = getCardSiblings(card);
    if (siblings.length <= 1) {
        modalCardNav.classList.remove('visible');
        return;
    }
    const idx = siblings.indexOf(card);
    modalCardNav.classList.add('visible');
    if (modalCardNavLabel) {
        modalCardNavLabel.textContent = `${idx + 1} / ${siblings.length}`;
    }
}

function navigateCard(delta) {
    if (!currentCard) return;
    const siblings = getCardSiblings(currentCard);
    if (siblings.length <= 1) return;
    const idx = siblings.indexOf(currentCard);
    const target = siblings[(idx + delta + siblings.length) % siblings.length];
    openCardModal(target);
}

modalCardPrev && modalCardPrev.addEventListener('click', () => navigateCard(-1));
modalCardNext && modalCardNext.addEventListener('click', () => navigateCard(1));

function loadMapLibre(cb) {
    if (window.maplibregl) { cb(); return; }
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
    s.onload = cb;
    document.head.appendChild(s);
}

function initMap(title) {
    const loc = CARD_LOCATIONS[title];
    if (!loc || !mapContainer) return;
    if (!modal.classList.contains('is-exp')) mapContainer.style.height = (mapContainer.parentElement ? mapContainer.parentElement.offsetHeight : 300) + 'px';


    mapInstance = new maplibregl.Map({
        container: mapContainer,
        style: MAP_STYLE,
        center: [loc.lng, loc.lat],
        zoom: 13,
        attributionControl: false
    });

    mapInstance.addControl(
        new maplibregl.NavigationControl({ showCompass: false }), 'top-right'
    );
    mapInstance.addControl(
        new maplibregl.AttributionControl({ compact: true }), 'bottom-right'
    );

    mapInstance.on('load', () => {
        // Forcer un resize pour que MapLibre occupe bien tout l'espace disponible
        mapInstance.resize();

        // Marqueur SVG custom
        const markerEl = document.createElement('div');
        markerEl.innerHTML = `
            <svg width="36" height="48" viewBox="0 0 36 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <filter id="pin-shadow">
                        <feDropShadow dx="0" dy="3" stdDeviation="4"
                            flood-color="var(--epingle)" flood-opacity="0.55"/>
                    </filter>
                </defs>
                <path d="M18 0C8.06 0 0 8.06 0 18c0 13.5 18 30 18 30S36 31.5 36 18C36 8.06 27.94 0 18 0z"
                      fill="var(--epingle)" filter="url(#pin-shadow)"/>
                <path d="M18 1.5C8.89 1.5 1.5 8.89 1.5 18c0 12.6 16.5 28.5 16.5 28.5S34.5 30.6 34.5 18
                         C34.5 8.89 27.11 1.5 18 1.5z"
                      fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
                <circle cx="18" cy="18" r="7.5" fill="white" opacity="0.95"/>
                <circle cx="18" cy="18" r="3.5" fill="var(--epingle)"/>
            </svg>`;
        markerEl.style.cssText = 'width:36px; height:48px; cursor:default;';

        new maplibregl.Marker({ element: markerEl, anchor: 'bottom' })
            .setLngLat([loc.lng, loc.lat])
            .addTo(mapInstance);

        new maplibregl.Popup({
            offset: [0, -54],
            closeButton: false,
            closeOnClick: false,
            className: 'map-popup-premium'
        })
        .setLngLat([loc.lng, loc.lat])
        .setHTML(`<div class="map-popup__inner">
                    <span class="map-popup__dot"></span>
                    <span class="map-popup__label">${loc.label}</span>
                  </div>`)
        .addTo(mapInstance);
    });
}


// ── Ouverture / fermeture modal ────────────────────────────────
function openModalEl() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeModalFull() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    destroyMap();
    currentCard = null;
    if (modalCardNav) modalCardNav.classList.remove('visible');
    // Restaurer logo par défaut
    if (modalLogoSlot) modalLogoSlot.innerHTML = DEFAULT_LOGO_HTML;
}

modalClose && modalClose.addEventListener('click', closeModalFull);
modalBack  && modalBack.addEventListener('click',  closeModalFull);

document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') { closeModalFull(); return; }
    if (currentCard) {
        if (e.key === 'ArrowLeft')  navigateCard(-1);
        if (e.key === 'ArrowRight') navigateCard(1);
    }
});


// ── Rendre les cartes formations / expériences cliquables ──────
document.querySelectorAll('.card-premium[data-title]').forEach(card => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => openCardModal(card));
});

// ── Modal expérience : résumé · chiffres · compétences · galerie ──
function openExperience(card) {
    const d = card.dataset, left = modal.querySelector('.modal__left'),
          secs = modal.querySelectorAll('.modal__section'),
          panel = modal.querySelector('.modal__panel');
    modal.classList.add('is-exp');
    modalRight.style.display = 'none';
    secs[1].classList.add('exp-hide');
    secs[0].querySelector('.modal__section-label').lastChild.textContent = ' Résumé';
    secs[2].querySelector('.modal__section-label').lastChild.textContent = ' Logiciels mobilisés';
    fillModalText({ ...d, tools: d.skills || d.tools });

    // Chiffres clés
    const st = document.createElement('div');
    st.id = 'exp-stats'; st.className = 'modal__section exp-stats';
    (d.stats || '').split('|').filter(Boolean).forEach(s => {
        const [v, l] = s.split(':');
        st.insertAdjacentHTML('beforeend', `<div><b>${v}</b><span>${l || ''}</span></div>`);
    });
    secs[0].after(st);

    // Galerie (défilement horizontal)
    const g = document.createElement('div');
    g.id = 'exp-gallery'; g.className = 'modal__section';
    g.innerHTML = '<h3 class="modal__section-label">Galerie</h3><div class="exp-track"></div>';
    const tr = g.querySelector('.exp-track');
    const ph = (d.photos || '').split('|').filter(Boolean);
    if (!ph.length) tr.innerHTML = '<p>Photos à venir</p>';
    ph.forEach(src => { const i = new Image(); i.src = src; i.loading = 'lazy'; i.alt = d.title;
        i.onerror = () => i.remove(); tr.appendChild(i); });
    left.appendChild(g);

    // Carte de localisation en premier
    mapContainer = document.createElement('div');
    mapContainer.id = 'modal-map';
    left.prepend(mapContainer);

    // Navigation rapide collante
    const nav = document.createElement('nav');
    nav.id = 'exp-nav';
    [['Lieu', mapContainer], ['Résumé', secs[0]], ['Chiffres', st], ['Compétences', secs[2]], ['Photos', g]]
        .forEach(([t, el]) => {
            const b = document.createElement('button');
            b.textContent = t;
            b.onclick = () => el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            nav.appendChild(b);
        });
    left.prepend(nav);
    const top0 = () => panel.scrollTo({ top: 0, behavior: 'instant' });   // instantané : le smooth-scroll du CSS était interrompu par le changement de contenu
    top0(); requestAnimationFrame(top0);

    openModalEl();
    loadMapLibre(() => requestAnimationFrame(() => initMap(d.title)));
}
