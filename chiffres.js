/* CHIFFRES.JS : « Chiffres clés » des fenêtres Projets & Stages : grands chiffres sans rectangle, compteur animé à l'apparition,
   interactions au survol / clic. Couleur = var(--blue) (rose pour les stages, vert pour les projets). À charger APRÈS fiche.js. */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.is-exp .modal__section#exp-stats{background:none!important;border:0!important;border-radius:0!important;padding:0 0 .4rem!important;box-shadow:none!important}
.is-exp #exp-stats .modal__section-label{display:none}
.is-exp .exp-stats{gap:0;justify-items:stretch}
.is-exp .exp-stats div{background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;justify-content:center;padding:1.2rem 1.8rem 1.4rem;cursor:pointer;outline:0;transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.is-exp .exp-stats div+div::before{content:"";position:absolute;left:0;top:16%;bottom:16%;width:1px;background:linear-gradient(transparent,color-mix(in srgb,var(--blue) 40%,transparent),transparent)}
.is-exp .exp-stats div i{display:grid;place-items:center;width:48px;height:48px;padding:12px;box-sizing:border-box;margin-bottom:1.1rem;border-radius:50%;color:var(--blue);opacity:1;background:color-mix(in srgb,var(--blue) 12%,transparent);transition:background .3s,color .3s,transform .4s cubic-bezier(.3,1.6,.5,1)}
.is-exp .exp-stats div b{display:block;font-size:clamp(4.4rem,6vw,6.6rem);font-weight:800;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--blue);-webkit-text-fill-color:var(--blue);transform-origin:center bottom;transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.is-exp .exp-stats div span{margin-top:.8rem;font-size:1.25rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#4a5a62}
.is-exp .exp-stats div::after{content:"";height:3px;width:28px;margin-top:1.1rem;border-radius:3px;background:var(--blue);transition:width .5s cubic-bezier(.2,.8,.2,1)}
.is-exp .exp-stats div:hover,.is-exp .exp-stats div:focus-visible{transform:translateY(-6px)}
.is-exp .exp-stats div:hover i,.is-exp .exp-stats div:focus-visible i{background:var(--blue);color:#fff;transform:rotate(-10deg) scale(1.1)}
.is-exp .exp-stats div:hover b{transform:scale(1.07)}
.is-exp .exp-stats div:hover::after,.is-exp .exp-stats div:focus-visible::after{width:calc(100% - 3.6rem)}
.is-exp .exp-stats.st-pl:not(.in) div{opacity:0}
.is-exp .exp-stats.st-pl.in div{animation:stIn .75s var(--sd,0s) cubic-bezier(.2,.8,.2,1) backwards}
@keyframes stIn{from{opacity:0;transform:translateY(22px)}}
@media(max-width:700px){.is-exp .exp-stats div+div::before{display:none}.is-exp .exp-stats div{padding:1rem 1rem 1.2rem}}
@media(prefers-reduced-motion:reduce){.is-exp .exp-stats div,.is-exp .exp-stats div *{transition:none!important;animation:none!important}}`;
  document.head.appendChild(st);

  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function count(b) {
    cancelAnimationFrame(b._r);
    const t = b.dataset.v, m = t.match(/^(\D*)(\d+(?:[ \u202f]\d{3})*(?:[.,]\d+)?)([\s\S]*)$/);
    if (!m || reduced) { b.textContent = t; return; }
    const sp = /[ \u202f]/.test(m[2]), dec = (m[2].split(/[.,]/)[1] || '').length, to = parseFloat(m[2].replace(/[ \u202f]/g, '').replace(',', '.'));
    const fmt = v => dec ? v.toFixed(dec).replace('.', ',') : sp ? Math.round(v).toLocaleString('fr-FR') : String(Math.round(v));
    let t0 = null;
    const step = n => { t0 = t0 || n; const p = Math.min((n - t0) / 1200, 1); b.textContent = m[1] + fmt(to * (1 - Math.pow(1 - p, 4))) + m[3]; if (p < 1) b._r = requestAnimationFrame(step); };
    b._r = requestAnimationFrame(step);
  }
  function setup() {
    const c = document.querySelector('#exp-stats .exp-stats');
    if (!c || c.dataset.st) return; c.dataset.st = 1; c.classList.add('st-pl');
    const items = [...c.children];
    items.forEach((d, i) => {
      const b = d.querySelector('b'); b.dataset.v = b.textContent; d.style.setProperty('--sd', i * .11 + 's'); d.tabIndex = 0;
      d.addEventListener('click', () => count(b));
      d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); count(b); } });
    });
    const run = () => { c.classList.add('in'); items.forEach((d, i) => setTimeout(() => count(d.querySelector('b')), i * 110)); };
    if (reduced || !('IntersectionObserver' in window)) { c.classList.add('in'); return; }
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .35 });
    io.observe(c);
  }
  if (typeof openExperience !== 'function') return;
  const base = openExperience;
  openExperience = function () { const r = base.apply(this, arguments); setup(); return r; };
})();
