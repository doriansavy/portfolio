/* SCHEMA.JS : schémas techniques des projets (Adeupa, DDTM, SNCF, UNAT, Toulouse) + vue repliée / dépliée des schémas Adeupa, DDTM et UNAT.
   ✎ LOGOS : chemins dans CH. Absent = logo de la section Compétences, sinon cadre pointillé avec le chemin attendu.
   ✎ Nouveau schéma : ajoutez une fonction build, un reg(...) en bas, et (si vue repliée générique) son identifiant dans IDS. */
(function () {
  const CH = { waze: 'svg/waze.svg', python: 'svg/python.svg', postgresql: 'svg/postgresql.svg', qgis: 'svg/qgis.svg', arcgispro: 'svg/arcgispro.svg', html: 'svg/html.svg', css: 'svg/css.svg', js: 'svg/js.svg', ddtm: 'images/ddtm.png', ign: 'images/ign.png', inpn: 'images/inpn.png', forms: 'svg/forms.svg', sncf: 'svg/sncf.svg', insee: 'svg/insee.svg', unat: 'images/unat.png', dbeaver: 'svg/dbeaver.svg', fme: 'svg/fme.svg', smart: 'images/smart.png', geosi: 'images/geosiroutier.png' };
  const PB = 'm11 0h-8a3 3 0 0 0 -3 3v21h14v-21a3 3 0 0 0 -3-3zm-5 19h-3v-2h3zm0-4h-3v-2h3zm0-4h-3v-2h3zm0-4h-3v-2h3zm5 12h-3v-2h3zm0-4h-3v-2h3zm0-4h-3v-2h3zm0-4h-3v-2h3zm10-2h-5v19h8v-16a3 3 0 0 0 -3-3zm0 14h-2v-2h2zm0-4h-2v-2h2zm0-4h-2v-2h2z', PO = 'm24.008,4.891c-.306-2.788-2.674-4.891-5.508-4.891-3.033,0-5.5,2.468-5.5,5.5v2.5H5c-2.757,0-5,2.243-5,5v6c0,2.757,2.243,5,5,5h8c2.757,0,5-2.243,5-5v-6c0-2.046-1.236-3.809-3-4.582v-2.918c0-1.93,1.57-3.5,3.5-3.5,1.782,0,3.328,1.365,3.52,3.109.06.549.564.944,1.103.885.549-.061.945-.555.885-1.104Zm-14.008,12.109c0,.553-.448,1-1,1s-1-.447-1-1v-2c0-.553.448-1,1-1s1,.447,1,1v2Z';   // tracés : bâtiment (entreprises) · cadenas ouvert (open data)
  const OPN = { ign: 1, insee: 1, inpn: 1 };   // données externes : logo opendata, couleur de la carte
  const BAT = { geosi: 1, ddtm: 1, sncf: 1, unat: 1, smart: 1 };   // entreprises du projet : logo = bâtiment générique
  const NOM = { waze: 'Waze', python: 'Python', postgresql: 'PostgreSQL', qgis: 'QGIS', arcgispro: 'ArcGIS Pro', html: 'HTML', css: 'CSS', js: 'JavaScript', ddtm: 'DDTM', ign: 'IGN', inpn: 'INPN', forms: 'Google Forms', rstudio: 'RStudio', sncf: 'SNCF', insee: 'INSEE', canva: 'Canva', unat: 'UNAT', excel: 'Excel', dbeaver: 'DBeaver', geosi: 'GéoSIRoutier', fme: 'FME', smart: 'SMART' };
  const P = {
    src: 'M4 12c0-4 3-7 8-7s8 3 8 7-3 7-8 7H8l-4 2z',
    py: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.500 6l-3 12',
    db: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
    map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
    web: 'M3 4h18v16H3zM3 9h18M6 6.500h.01M9 6.500h.01',
    host: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h.01M7 17h.01',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
    cal: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4',
    pin: 'M12 21s-6-5.500-6-11a6 6 0 0 1 12 0c0 5.500-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    table: 'M3 5h18v14H3zM3 10h18M9 10v9',
    spark: 'M12 3l1.800 4.200L18 9l-4.200 1.800L12 15l-1.800-4.200L6 9l4.200-1.800zM18 15l.8 1.700 1.700.8-1.700.8L18 20l-.8-1.700-1.700-.8 1.700-.8z',
    filter: 'M4 5h16l-6 7v6l-4 2v-8z',
    cloud: 'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.500-1A4.500 4.500 0 0 1 17 18z',
    git: 'M6 8v8M18 11c0 3-3 4-7 5M6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM18 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4',
    bld: 'M5 21V5l7-2v18M12 9h7v12M8 8h1M8 12h1M8 16h1M15 13h1M15 17h1',
    car: 'M5 16l1.500-5h11L19 16M4 16h16v3H4zM7 19v1M17 19v1',
    ring: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    cmp: 'M7 4v16M17 4v16M3 8l4-4 4 4M13 16l4 4 4-4',
    trend: 'M4 20V4M4 20h16M8 15l4-5 3 3 5-7',
    target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 12h.01',
    users: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20c0-3.300 2.700-6 6-6s6 2.700 6 6M17 9a2.400 2.400 0 1 0 0-4.800M17 14c2.500 0 4 2 4 5',
    tag: 'M3 12l9-9h9v9l-9 9zM16 8h.01',
    bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
    tractor: 'M13 16a4 4 0 1 0 8 0 4 4 0 0 0-8 0zM3.500 18a2.500 2.500 0 1 0 5 0 2.500 2.500 0 0 0-5 0zM8.500 17.500H13M6 15.500V10h5l1 3h3.500M10 10V5h4v5',
    barn: 'M3 10l9-6 9 6v10H3zM9 20v-6h6v6',
    house: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-5h4v5',
    zone: 'M4 8l5-4 8 2 3 7-6 6-8-2z',
    layers: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
    file: 'M6 3h9l4 4v14H6zM14 3v5h5',
    drop: 'M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z',
    pie: 'M12 3a9 9 0 1 0 9 9h-9zM15 3.500A9 9 0 0 1 20.500 9H15z',
    spark2: 'M12 3l1.800 4.200L18 9l-4.200 1.800L12 15l-1.800-4.200L6 9l4.200-1.800z',
    code: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.500 6l-3 12',
    road: 'M7 3L4 21M17 3l3 18M12 4v3M12 11v3M12 18v3',
    buf: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
    cut: 'M4 12h4M10 12h4M16 12h4M6 8v8M12 8v8M18 8v8',
    link: 'M10 14a4 4 0 0 0 5.500 0l3-3a4 4 0 0 0-5.500-5.500l-1 1M14 10a4 4 0 0 0-5.500 0l-3 3a4 4 0 0 0 5.500 5.500l1-1',
    chart: 'M4 20V4M4 20h16M7 12h3v5H7zM12 8h3v9h-3zM17 14h3v3h-3z',
    trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
    sql: 'M4 6h16M4 12h16M4 18h10M17 17l3 3M20 17l-3 3',
    sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4'
  };
  const ic = k => `<svg viewBox="0 0 24 24"><path d="${P[k]}"/></svg>`;
  const it = (k, t) => `<div class="sch-it">${ic(k)}<span>${t}</span></div>`;
  const obj = t => '<div class="sch-obj">' + ic('target') + t + '</div>';
  const th = (t, h) => '<div class="sch-step"><strong>' + t + '</strong>' + h + '</div>';
  const tool = k => {
    const nom = NOM[k], p = CH[k];
    if (BAT[k] || OPN[k]) {   // logo d'entreprise générique : couleur = --c de la carte (posée sur le conteneur par blk)
      const c = document.createElement('span'); c.className = 'outil'; const nm = OPN[k] ? 'Données ouvertes' : nom; c.title = nm;
      c.innerHTML = '<i><svg viewBox="0 0 24 24" style="fill:var(--c,currentColor);stroke:none"><path d="' + (OPN[k] ? PO : PB) + '"/></svg></i><small></small>';
      c.lastChild.textContent = nm; return c;
    }
    if (p) return chipOutil(nom + '=' + p);
    if (logoOutil(nom).el) return chipOutil(nom);
    const c = document.createElement('span'); c.className = 'outil outil--ph'; c.title = nom;
    c.innerHTML = '<i>Chemin SVG :<br>svg/' + k + '.svg</i><small>' + nom + '</small>'; return c;
  };
  const el = (cls, html, r) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html || ''; if (r !== false) d.dataset.r = ''; return d; };
  const card = (cls, k, titre, html, ks, tk) => { const c = el('sch-card ' + cls, `<h4>${ic(k)}<span>${titre}</span></h4>${html}`); c._l = [tk, ...(ks || [])].filter(Boolean); return c; };
  const arrow = t => el('sch-arrow', `<span>${t}</span><i></i><b></b>`);
  const arrowC = (t, a, b, d) => { const x = arrow(t); x.style.setProperty('--c1', a); x.style.setProperty('--c2', b); x.querySelector('span').style.color = d; return x; };
  const A = (t, a, b, d) => { const x = arrow(t); x.style.setProperty('--tc', d); x.style.setProperty('--c1', a); x.style.setProperty('--c2', b); return x; };
  const lg = l => { const d = el('sch-lg', '', false); l.forEach(k => d.appendChild(tool(k))); return d; };   // logos au-dessus de la carte
  const lgc = x => { const d = lg(x._l.filter((k, i, a) => OPN[k] ? a.findIndex(j => OPN[j]) === i : !(BAT[k] && a.some(j => OPN[j])))), m = x.className.match(/th-\S+/); if (m) d.classList.add(m[0]); return d; };   // logos au-dessus de la carte, avec sa couleur
  const blk = (...c) => { const b = el('sch-blk', '', false); b.append(...c.flatMap(x => x._l && x._l.length ? [lgc(x), x] : [x])); return b; };
  const mkFork = () => el('sch-fork', '<span class="s"></span><span class="h"></span><span class="d"></span><span class="d"></span>', false);
  const tag = (c, x) => el('sch-tag ' + c, x, false);
  const zone = (cls, label, ...k) => { const z = el('sch-zone ' + cls, '', false); z.append(...(label ? [tag('', label)] : []), ...k); return z; };
  const css = t => { const s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); };
  const sch = id => { const s = el('sch', '', false); s.id = id; return s; };
  // Révélation au scroll + flèches liées au scroll
  const reveal = s => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
    requestAnimationFrame(() => { s.querySelectorAll('[data-r],.sch-fork').forEach((n, i) => { if (n.dataset.r !== undefined) n.style.setProperty('--d', (i % 3) * .08 + 's'); io.observe(n); }); });
    const fl = [...s.querySelectorAll('.sch-arrow,.sch-fork')]; let tk = 0;
    const upd = () => { tk = 0; if (!s.isConnected) return removeEventListener('scroll', on, true);
      fl.forEach(a => { const r = a.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / (Math.max(r.height, 80) * 1.2)));
        a.style.setProperty('--p', p); a.classList.toggle('full', p > .98); }); };
    const on = () => { if (!tk) tk = requestAnimationFrame(upd); };
    addEventListener('scroll', on, true); requestAnimationFrame(upd);
    return s;
  };

  /* CSS commun aux schémas repliables Toulouse / SNCF (§ = identifiant du schéma) */
  const FOLD_CSS = `§ .sch-blk .sch-arrow{margin:1.2rem 0}
§ .sch-grid.cols{align-items:stretch}
§ .sch-arrow span,§ .sch-arrow:hover span{color:var(--tc)}
§ .sch-zone{display:flex;flex-direction:column;padding:2rem;min-width:0;background:color-mix(in srgb,var(--c) 8%,#fff)}
§ .zb-top,§ .zb-bot,§ .zb-bot::before{--zb:#ecf4f5}
§ .zb-top,§ .zb-bot{background:var(--zb)}
§ .sch-zone .sch-card{box-shadow:0 1px 3px rgba(11,37,48,.07)}
§ .sch-zone .sch-card:hover{box-shadow:0 4px 12px color-mix(in srgb,var(--c) 22%,transparent)}
/* ── Mode replié / déplié ── */
§ .sch-bar{display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;margin-bottom:2.8rem}
§ .sch-toggle{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:12px;padding:.7rem 2rem .7rem .7rem;border:0;border-radius:99px;cursor:pointer;font:inherit;font-size:1.35rem;font-weight:600;letter-spacing:.03em;color:#fff;background:var(--blue,#1b6b57);box-shadow:none;transition:background .3s,transform .3s}
§ .sch-toggle:hover{background:color-mix(in srgb,var(--blue,#1b6b57) 82%,#000);transform:translateX(3px)}
§ .sch-tg-ico{position:relative;width:28px;height:28px;flex:none;border-radius:50%;background:rgba(255,255,255,.2);transition:background .3s}
§ .sch-tg-ico::before{content:"";position:absolute;left:50%;top:50%;width:7px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:translate(-50%,-68%) rotate(45deg);transition:transform .5s cubic-bezier(.3,1.6,.5,1),border-color .3s}
§ .sch-toggle:hover .sch-tg-ico{background:#fff}
§ .sch-toggle:hover .sch-tg-ico::before{border-color:var(--blue,#1b6b57)}
§.is-open .sch-tg-ico::before{transform:translate(-50%,-32%) rotate(225deg)}
§.is-open .sch-toggle{animation:none}
§ .sch-rip{position:absolute;width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,.55);transform:scale(0);animation:schRip .6s ease-out forwards;pointer-events:none}
@keyframes schRip{to{transform:scale(5);opacity:0}}
§ .sch-hint{font-size:1.25rem;color:#667;transition:opacity .4s}
§.is-open .sch-hint{opacity:0}
§ .sch-card{cursor:pointer;padding:1.4rem 2.2rem;transition:opacity .7s,transform .3s,box-shadow .3s,padding .5s}
§.is-open .sch-card,§ .sch-card.open{padding:2rem 2.2rem}
§.is-open .sch-card{cursor:default}
§ .sch-card h4{margin:0;transition:margin .5s}
§.is-open .sch-card h4,§ .sch-card.open h4{margin:0 0 1.4rem}
§ .sch-chev{margin-left:auto;width:9px;height:9px;flex:none;border:solid var(--d);border-width:0 3px 3px 0;transform:rotate(45deg) translateY(-2px);transition:transform .5s cubic-bezier(.3,1.6,.5,1),opacity .3s}
§.is-open .sch-chev{opacity:.3}
§.is-open .sch-chev,§ .sch-card.open .sch-chev{transform:rotate(225deg) translate(-2px,0)}
§ .sch-card:focus-visible{outline:3px solid var(--c);outline-offset:3px}
§ .sch-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.2,.8,.2,1)}
§ .sch-body>div{min-height:0;overflow:hidden;opacity:0;transform:translateY(-10px);transition:opacity .3s,transform .5s}
§ .sch-card.open .sch-body,§.is-open .sch-body{grid-template-rows:1fr}
§ .sch-card.open .sch-body>div,§.is-open .sch-body>div{opacity:1;transform:none;transition-delay:.12s}
§.is-open .sch-body{transition-delay:calc(var(--i)*70ms)}
§.is-open .sch-body>div{transition-delay:calc(var(--i)*70ms + 120ms)}
@media(prefers-reduced-motion:reduce){§ *{transition:none!important;animation:none!important}}
/* Vue repliée compacte */
§ .sch-zone{transition:padding .5s}
§ .sch-arrow,§ .sch-fork,§ .sch-blk,§ .sch-lg,§ .sch-tag,§ .za{transition:min-height .5s,height .5s,margin .5s,gap .5s}
§:not(.is-open){--gap:5px}
§:not(.is-open) .sch-arrow{min-height:34px;margin:.3rem 0}
§:not(.is-open) .sch-arrow span{font-size:1.1rem}
§:not(.is-open) .sch-fork{height:44px;margin:.2rem 0}
§:not(.is-open) .sch-blk{gap:.6rem}
§:not(.is-open) .sch-lg{gap:14px}
§:not(.is-open) .sch-lg .outil i,§:not(.is-open) .sch-lg .outil svg,§:not(.is-open) .sch-lg .outil img{height:26px!important}
§:not(.is-open) .sch-lg .outil--ph i{width:50px!important}
§:not(.is-open) .sch-zone{padding:1.1rem 1.4rem}
§:not(.is-open) .sch-tag{margin-bottom:.7rem;font-size:1.05rem;padding:.25rem .9rem}
§:not(.is-open) .za{margin-top:1.4rem}
§:not(.is-open) .sch-card:not(.open){padding:.8rem 1.6rem}
§:not(.is-open) .sch-card:not(.open) h4{font-size:1.5rem}
§:not(.is-open) .sch-bar{margin-bottom:2.2rem}
§:not(.is-open) .sch-blk.on .sch-lg{gap:26px}
§:not(.is-open) .sch-blk.on .sch-lg .outil i,§:not(.is-open) .sch-blk.on .sch-lg .outil svg,§:not(.is-open) .sch-blk.on .sch-lg .outil img{height:44px!important}
§:not(.is-open) .sch-blk.on .sch-lg .outil--ph i{width:76px!important}
§ .sch-card h4{transition:margin .5s,font-size .4s}
§ .zb-top{border-radius:22px 22px 0 22px}
§ .zb-bot{border-radius:0 0 22px 22px;position:relative;margin-top:-1px}
§ .zb-bot::before{content:"";position:absolute;top:0;left:-18px;width:18px;height:18px;background:radial-gradient(circle at 0 100%,transparent 18px,var(--zb) 18.5px)}
§ .sch-tag{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;margin-bottom:1.4rem;font-size:1.2rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--d);background:color-mix(in srgb,var(--c) 16%,#fff);border:1px solid var(--c);border-radius:99px;padding:.4rem 1.2rem}
§ .sch-tag::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--c)}
@media(max-width:560px){§ .zb-top,§ .zb-bot{border-radius:22px}§ .zb-bot{margin-top:1rem}§ .zb-bot::before{display:none}}`;
  const foldCss = (id, spec) => css((FOLD_CSS + '\n' + spec).split('§').join('#' + id));
  // Vue repliée / dépliée propre à un schéma (Toulouse, SNCF)
  const fold = s => {
  const settle = () => { const t0 = performance.now(); const f = n => { dispatchEvent(new Event('scroll')); if (n - t0 < 1000) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    s.querySelectorAll('.sch-card').forEach((c, i) => {
      const h = c.querySelector('h4'), body = el('sch-body', '<div></div>', false), inner = body.firstChild;
      [...c.children].forEach(n => { if (n !== h) inner.appendChild(n); });
      c.appendChild(body); h.insertAdjacentHTML('beforeend', '<i class="sch-chev"></i>');
      c.style.setProperty('--i', i); c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-expanded', 'false');
      const set = v => { c.classList.toggle('open', v); c.parentElement.classList.toggle('on', v); c.setAttribute('aria-expanded', v); settle(); };
      const hv = matchMedia('(hover:hover)');
      const tg = () => { if (s.classList.contains('is-open')) return; c._p = !c._p; set(c._p || (hv.matches && c.matches(':hover'))); };
      c.addEventListener('click', tg);
      c.addEventListener('mouseenter', () => { if (hv.matches && !s.classList.contains('is-open')) set(true); });
      c.addEventListener('mouseleave', () => { if (!c._p && !s.classList.contains('is-open')) set(false); });
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } });
    });
    const bar = el('sch-bar', '<button type="button" class="sch-toggle" aria-expanded="false"><span class="sch-tg-ico"></span><span class="sch-tg-txt">Déplier tout</span></button><span class="sch-hint">ou survolez une carte pour voir son détail (clic : la garder ouverte)</span>', false);
    const btn = bar.querySelector('button'), txt = bar.querySelector('.sch-tg-txt');
    btn.addEventListener('click', e => {
      const r = document.createElement('span'), b = btn.getBoundingClientRect(); r.className = 'sch-rip';
      r.style.left = (e.clientX - b.left - 30) + 'px'; r.style.top = (e.clientY - b.top - 30) + 'px'; btn.appendChild(r); setTimeout(() => r.remove(), 700);
      const open = s.classList.toggle('is-open'); btn.setAttribute('aria-expanded', open); txt.textContent = open ? 'Replier tout' : 'Déplier tout';
      s.querySelectorAll('.sch-card').forEach(c => { c._p = false; c.classList.remove('open'); c.parentElement.classList.remove('on'); c.setAttribute('aria-expanded', open); });
      settle();
    });
    s.prepend(bar);
  };

  /* ═══ ADEUPA ═══ */
  function buildAdeupa() {
    const s = sch('sch-adeupa'), fork = mkFork();
    const hist = card('th-py', 'py', 'Script d’historisation',
      '<div class="sch-grid"><div class="sch-step">' + it('db', 'Insertion en base de données') + it('clock', 'Toutes les 2 minutes') + it('cal', '1 semaine de collecte') + '</div>' +
      '<div class="sch-step sch-hosting"><strong>Hébergement des scripts</strong>' +
      `<div class="sch-meth"><span>${ic('cloud')}Cloud</span><span>${ic('git')}Git</span><span class="ok">${ic('host')}Serveur interne ✔</span></div>` +
      it('bld', 'L\'agence possède les capacités en interne') + it('shield', 'Souveraineté et sécurité maximisées') +
      '<div class="sch-obj">' + ic('target') + 'Méthode choisie : local via serveur interne</div></div></div>', null, 'python');
    const brut = card('th-pg', 'db', 'Base de données brutes',
      '<div class="sch-step sch-star">' + it('pin', '3 tables géographiques : alertes, embouteillages, irrégularités') + it('users', '2 tables non géographiques : utilisateurs, longueur') + it('shield', 'Conservées intactes : agilité future de la donnée') + '<div class="sch-obj">' + ic('target') + 'Base fournie au commanditaire</div></div>', null, 'postgresql');
    const clean = card('th-py', 'filter', 'Script de nettoyage',
      '<div class="sch-step">' + it('clock', 'Exécuté sur la base brute, une fois l’historisation terminée') + it('filter', 'Sélection des champs intéressants') + it('tag', 'Renommage des champs') + it('spark', 'Moyen technique : script Python') + '</div>', null, 'python');
    const propre = card('th-pg', 'db', 'Base de données propres',
      '<div class="sch-step">' + it('pin', '3 tables géographiques : alertes, embouteillages, irrégularités') + it('users', '2 tables non géographiques : utilisateurs, longueur') + it('spark', 'Servent à la maquette web et aux indicateurs cartographiques') + '<div class="sch-obj">' + ic('target') + 'Exemple de valorisation</div></div>', null, 'postgresql');
    s.append(
      blk(card('th-waze', 'src', 'Donnée initiale · flux Waze',
        '<div class="sch-grid">' + ['Alertes::22', 'Embouteillages::19', 'Irrégularités::24'].map(x => { const [a, b] = x.split('::'); return `<div class="sch-step"><strong>Table ${a}</strong>${it('table', '<b>' + b + '</b> variables')}${it('bolt', 'Flux temps réel')}</div>`; }).join('') + '</div>', null, 'waze')),
      arrow('API'), blk(hist), arrow('Identifiants PostgreSQL'), blk(brut),
      arrow('Exécuté après l’historisation'), blk(clean), arrow('Insertion des données propres'), blk(propre),
      fork);
    const outs = el('sch-grid', '', false); outs.style.gap = '2.4rem';
    outs.append(
      blk(card('th-map', 'map', 'Indicateurs cartographiques',
        it('car', 'Analyse du trafic') + it('ring', 'Influence des ronds-points sur le trafic routier') + it('alert', 'Accidentologie sur le secteur') + it('cmp', 'Comparaison Waze / sources externes (BAAC)') +
        '<div class="sch-obj">' + ic('target') + 'Objectif : faire ressortir des tendances</div>', null, 'arcgispro')),
      blk(card('th-web', 'web', 'Prototype web',
        it('trend', 'Suivi de l’évolution du trafic sur une période choisie') + it('time', 'Visualisation graphique et cartographique') + '<div class="sch-obj">' + ic('target') + 'Outil interactif de visualisation</div>', ['html', 'css', 'js'])));
    s.append(outs);
    return reveal(s);
  }

  /* ═══ DDTM ═══ */
  function buildDdtm() {
    const s = sch('sch-ddtm'), fork = mkFork();
    const src = el('sch-grid', '', false); src.style.gap = '2.4rem';
    src.append(
      blk(card('th-agri', 'tractor', 'Données agricoles · DDTM',
        it('barn', '<b>1</b> couche sur les exploitations') + it('house', '<b>1</b> couche sur les propriétés') + it('zone', '<b>1</b> couche modélisant le périmètre de la zone d’étude') + it('file', 'Format : gpkg, shapefile'), null, 'ddtm')),
      blk(card('th-ext', 'layers', 'Données externes · IGN, INPN',
        it('layers', '<b>14</b> couches de données externes') + it('file', 'Format : gpkg, shapefile'), ['inpn'], 'ign')));
    const qgis = card('th-qgis', 'map', 'Construction des indicateurs',
      '<div class="sch-grid"><div class="sch-step"><strong>Traitements</strong>' + it('filter', 'Filtrage spatial des entités au sein du périmètre d’étude') + it('trend', 'Simulation d’un indicateur de valeur agricole (types de culture)') + it('spark', 'Création des variables pour l’interactivité du prototype') + '</div>' +
      '<div class="sch-step"><strong>Problématique</strong>' + it('alert', 'Impossibilité de créer une API : les variables sont préparées en amont, sans calcul dans le JavaScript (mauvaise pratique)') + it('cmp', 'Difficulté : faire correspondre 2 référentiels très différents (parcelles cadastrales et parcelles agricoles)') + '</div></div>' +
      '<div class="sch-obj">' + ic('target') + 'Sortie : 18 couches GeoJSON</div>', null, 'qgis');
    const web = card('th-web', 'web', 'Prototype web',
      it('users', '3 types d’utilisateurs cibles : propriétaires, exploitants, instances publiques (DDTM ...)') + it('drop', 'Intégration de la dimension environnementale (proximité aux cours d’eau…)') + it('cmp', 'Comparaison entre propriétés et exploitations') + it('pie', 'Proportion des types de culture au sein des parcelles cadastrales') +
      '<div class="sch-obj">' + ic('target') + 'Objectif : simuler un outil de facilitation des échanges de terres agricoles</div>', ['html', 'css', 'js']);
    s.append(src, fork, blk(qgis), arrow('Couches GeoJSON'), blk(web));
    return reveal(s);
  }

  /* ═══ SNCF ═══ */
  foldCss('sch-sncf', `.th-forms{--c:#5746e3;--d:#5746e3}.th-sncfd{--c:#a0185a;--d:#6b0f3c}.th-rst{--c:#74a9db;--d:#74a9db}.th-canva{--c:#00a5b5;--d:#006f7a}
§.sch>.sch-fork{--c1:#2b6cb0;--c2:#00a5b5;--c3:#00a5b5}
§ .sch-fork .d:nth-child(3)::before{background:linear-gradient(to bottom,#2b6cb0,#00a5b5)}
§ .sch-fork .d:nth-child(4)::before{background:linear-gradient(to bottom,#589632,#00a5b5)}
§ .zs{border-radius:22px}§ .zs .sch-blk+.sch-blk{margin-top:1.6rem}§ .colb{display:flex;flex-direction:column;min-width:0}§ .za{background:#f2eefa;border-radius:22px;margin-top:3rem;align-self:end}
§ .lw{display:grid;--nh:calc(var(--ah,0px) + 2.4rem)}§ .lw>*{grid-area:1/1;min-width:0}
§ .lw>.za{align-self:end;justify-self:start;width:calc(50% - 1.2rem);margin:0}
§ .zbz{padding:2rem!important;clip-path:polygon(var(--lp))}
§ .zbz>.sch-blk:last-child{flex:1;filter:drop-shadow(0 1px 3px rgba(11,37,48,.12))}
§ .zbz>.sch-blk:last-child>.sch-card{min-height:calc(var(--nh) + 7rem);box-shadow:none;clip-path:polygon(var(--lq))}
§ .zbz .sch-step{padding:1.8rem 2rem}§ .zbz .sch-grid{gap:2rem}§ .ib .sch-grid{grid-template-columns:1fr}
§ .g9{grid-template-columns:repeat(2,minmax(0,1fr))}§ .g9>.sch-step:last-child{grid-column:1/-1}
§ .g5{grid-template-columns:repeat(2,minmax(0,1fr))}
§ .ib{margin-top:2rem;margin-left:calc(50% + 5.4rem);min-height:var(--nh)}
@media(max-width:800px){§ .g9{grid-template-columns:1fr}§ .g9>.sch-step{grid-column:auto!important}§ .g5{grid-template-columns:1fr}§ .g5>.sch-step{grid-column:auto!important}§ .lw{display:flex;flex-direction:column;gap:1.6rem}§ .zbz,§ .zbz>.sch-blk:last-child>.sch-card{clip-path:none;min-height:0}§ .lw>.za{width:auto}§ .ib{margin-left:0;min-height:0}}`);
  function buildSncf() {
    const s = sch('sch-sncf'), fork = mkFork();
    const ind = [
      ['Mobilité', ['Nombre de passages par gare / ligne SNCF', 'Accessibilité par rapport aux voies de communication (autoroute, départementale…)']],
      ['Logement', ['Part des maisons', 'Part des appartements', 'Part des logements vacants', 'Part des résidences secondaires', 'Part des résidences principales']],
      ['Nature', ['Part de sol naturel vs part de sol artificialisé']],
      ['Culture / Sport', ['Nombre d’équipements culturels pour 100 hab.', 'Nombre d’équipements sportifs pour 100 hab.', 'Nombre d’équipements sportifs pour 1000 hab.', 'Nombre d’équipements culturels pour 1000 hab.']],
      ['Tourisme', ['Nombre d’hôtels', 'Nombre de campings', 'Croisement : équipements touristiques et part des logements secondaires']],
      ['Éducation', ['Nombre d’écoles, de collèges, de lycées', 'Part de population scolarisée (2-5 ; 6-10 ; 6-14 ; 11-14 ; 15-17 ; 18-24 ; 25-29 ; +30 ans)']],
      ['Services', ['Part des hyper et supermarchés']],
      ['Santé', ['Nombre de médecins généralistes pour 1000 hab.', 'Nombre de pharmacies pour 1000 hab.', 'Nombre de médecins spécialistes pour 1000 hab.', 'Analyse de proximité aux hôpitaux']]
    ];
    const src = [
      ['Mobilité', 'SNCF · GTFS (nationale, 2023, txt) | IGN · BD CARTO, tronçon de route (région, 2025, shp)'],
      ['Logement', 'INSEE · Géoclip : part des résidences principales, des résidences secondaires, des logements vacants, des maisons, des appartements (nationale, 2021, csv) | DVF · prix du logement au m² (nationale, 2024, csv)'],
      ['Nature', 'IGN · BD TOPO, zones de végétation Bretagne et Pays de la Loire (régionale, 2025, gpkg)'],
      ['Culture / Sport', 'Observatoire des territoires · nombre d’équipements sportifs et socio-culturels (nationale, 2024, csv)'],
      ['Tourisme', 'INSEE · Géoclip : équipements du tourisme, hôtels et campings (nationale, 2024, csv)'],
      ['Éducation', 'INSEE · Géoclip : équipements de l’enseignement (nationale, 2024, csv) ; population scolarisée (nationale, 2021, csv)'],
      ['Services', 'INSEE – BPE · Géoclip : hypermarchés et grands magasins (nationale, 2024, csv)'],
      ['Santé', 'INSEE · Géoclip : offre de santé, médecins généralistes (nationale, 2023, csv) | INSEE – BPE · France Découverte : pharmacies (nationale, 2023, csv) | Magellium · données OSM, hôpitaux (nationale, 2025, csv) | INSEE · Géoclip : médecins spécialistes hors MG (nationale, 2025, csv)'],
      ['Couverture réseaux', 'ARCEP · observatoire de la couverture et de la qualité des services mobiles ; déploiement de la fibre (nationale, 2025, shp)']
    ];
    src.splice(7, 0, src.pop());   // Santé en dernier (seule sur sa ligne)
    const forms = card('th-forms', 'table', 'Enquête et résultats',
      it('file', '<b>15</b> questions') + it('table', '<b>43</b> variables') + it('users', '<b>217</b> réponses obtenues') + it('clock', '<b>1 mois</b> de diffusion') + obj('Format d’export : csv'), null, 'forms');
    const rst = card('th-rst', 'chart', 'Analyses statistiques',
      it('spark2', 'Clustering via CAH (classification ascendante hiérarchique)') + it('chart', 'Calcul de corrélation des variables : ACP (analyse en composantes principales) et AFCM (analyse factorielle des correspondances multiples)') + obj('Résultat : on identifie 4 profils de jeunes'), null, 'rstudio');
    const sncf = card('th-sncfd', 'db', 'Données SNCF',
      it('map', 'Périmètre du projet') + it('road', 'Lignes de chemin de fer du projet') + it('table', 'GTFS (horaires et passages des trains)') + obj('Format d’export : gpkg'), null, 'sncf');
    const spat = card('th-ext', 'layers', 'Données externes',
      it('layers', '<b>23</b> couches de données en entrée, <b>9</b> thématiques (échelles nationale et régionale)') +
      '<div class="sch-grid g9">' + src.map(r => th(r[0], r[1].split(' | ').map(x => it('file', x)).join(''))).join('') + '</div>' + obj('Formats : csv, shp, gpkg, txt'), ['insee'], 'ign');
    const grd = (l, c) => '<div class="sch-grid' + (c ? ' ' + c : '') + '">' + l.map(r => th(r[0], r[1].map(x => it('trend', x)).join(''))).join('') + '</div>';
    const qgis = card('th-qgis', 'map', 'Création des indicateurs', it('spark2', '<b>22</b> indicateurs produits, répartis en 8 thématiques') + grd([0, 1, 3, 4].map(i => ind[i]), 'g5') +
      '<div class="ib">' + grd([2, 5, 6, 7].map(i => ind[i])) + obj('Sortie : couches d’indicateurs (gpkg)') + '</div>', null, 'qgis');
    const canva = card('th-canva', 'chart', 'Mise en page des planches cartographiques',
      it('map', '<b>19</b> planches cartographiques') + it('users', '<b>3</b> pour chaque profil (soit 12)') + it('file', '<b>7</b> plus générales, sur l’enquête et sur le train') +
      obj('Objectifs : rendre les productions visuelles · uniformiser le travail de tout le groupe · présenter les résultats au commanditaire'), null, 'canva');

    const zA = zone('th-forms za', 'Branche A · Enquête', blk(forms), A('Export csv', '#673ab7', '#2b6cb0', '#4527a0'), blk(rst));
    const zTop = zone('th-ext zs zbz', 'Branche B · Données sources', blk(sncf), blk(spat), A('Couches géographiques', '#589632', '#589632', '#3a3b3d'), blk(qgis));
    const lw = el('lw', '', false); lw.append(zTop, zA);   // zone grise en L (toute la branche B) ; la carte indicateurs, en L aussi, repose dessus ; la branche A occupe l'encoche
    const poly = (x2, r) => { // contour en L aux coins arrondis (polygone généré), --nh = hauteur de l'encoche
      const N = 6, X = ['0%', '100%', x2], Y = ['0%', '100%', '100% - var(--nh)'], pts = [];
      [[X[0], Y[0], 0, -1, 1, 0], [X[1], Y[0], 1, 0, 0, 1], [X[1], Y[1], 0, 1, -1, 0], [X[2], Y[1], -1, 0, 0, -1], [X[2], Y[2], 0, -1, -1, 0], [X[0], Y[2], -1, 0, 0, -1]].forEach(([x, y, ix, iy, ox, oy]) => {
        for (let k = 0; k <= N; k++) { const t = k / N * Math.PI / 2, c = Math.cos(t), n = Math.sin(t),
          dx = r * (-ix + ox - ox * c + ix * n), dy = r * (-iy + oy - oy * c + iy * n);
          pts.push('calc(' + x + ' + ' + dx.toFixed(1) + 'px) calc(' + y + ' + ' + dy.toFixed(1) + 'px)'); }
      });
      return pts.join(',');
    };
    lw.style.setProperty('--lp', poly('50% + 1.2rem', 22)); lw.style.setProperty('--lq', poly('50% + 3.2rem', 18));
    if (window.ResizeObserver) new ResizeObserver(() => lw.style.setProperty('--ah', zA.offsetHeight + 'px')).observe(zA);
    s.append(lw, fork, blk(canva));
    fold(s);
    return reveal(s);
  }

  /* ═══ UNAT ═══ */
  css(`.th-unat{--c:#e8710a;--d:#8f4604}.th-xl{--c:#1d6f42;--d:#12472b}
#sch-unat.sch>.sch-fork{--c1:#589632}
#sch-unat .sch-fork .d:nth-child(3)::before{background:linear-gradient(to bottom,#1d6f42,#589632)}
#sch-unat .sch-fork .d:nth-child(4)::before{background:linear-gradient(to bottom,#6d6e71,#589632)}
#sch-unat .sch-grid.cols{align-items:stretch}`);
  function buildUnat() {
    const s = sch('sch-unat'), fork = mkFork();
    const unat = card('th-unat', 'table', 'Données UNAT',
      it('users', 'Donnée individuelle issue de l’enquête') + it('file', '<b>1</b> enquête auprès des établissements acteurs du tourisme social et solidaire (plus de <b>200</b> variables)') + obj('Format d’export : csv'), null, 'unat');
    const xl = card('th-xl', 'filter', 'Nettoyage de la donnée',
      '<div class="sch-grid"><div class="sch-step"><strong>Méthodologie</strong>' + it('users', 'Division en groupes de travail (par thématique)') + it('clock', 'Très chronophage') + '</div>' +
      '<div class="sch-step"><strong>Actions</strong>' + it('filter', 'Sélection des champs utiles') + it('trash', 'Suppression des champs mal remplis') + '</div></div>' + obj('Format d’export : csv'), null, 'excel');
    const ext = card('th-ext', 'layers', 'Données externes',
      it('layers', 'Sources : SNCF, IGN, INSEE, INPN') + it('file', 'Gares (SNCF)') + it('map', 'MNT (IGN)') + it('map', 'Parcs naturels régionaux et parcs nationaux (INPN)') + it('map', 'EPCI (BD TOPO IGN)') + obj('Formats d’export : shp, gpkg, flux (wms, wfs)'), ['ign', 'insee', 'inpn'], 'sncf');
    const ORS = 'Utilisation d’ORS tools dans QGIS (calcul de distance)';
    const qgis = card('th-qgis', 'map', 'Création des indicateurs',
      it('layers', 'Indicateurs multi-échelles : région AURA et massif alpin') + it('map', 'Plusieurs niveaux d’agrégation (département, bassins de vie, EPCI…)') +
      '<div class="sch-grid">' +
      th('Administratif', it('trend', 'Types d’établissements TSS') + it('trend', 'Place des parcs (PN, PNR)') + it('trend', 'Adhérents UNAT') + it('trend', 'Agréments (ESUS, EN, JS…)') + it('trend', 'Statut des exploitants (association, société…)')) +
      th('Patrimoine', it('trend', 'Coûts de rénovation et investissements') + it('trend', 'Diagnostic énergétique des établissements')) +
      th('Services', it('trend', 'Statut d’ouverture selon les saisons') + it('trend', 'Taux d’occupation') + it('trend', 'Nombre de nuitées')) +
      th('Économie', it('trend', 'Nombre de lits') + it('trend', 'Chiffre d’affaires')) +
      th('Autres analyses', it('trend', 'Croisement répartition spatiale et altitude') + it('road', 'Accessibilité ferroviaire<br><small>' + ORS + '</small>') + it('road', 'Accessibilité au TGV<br><small>' + ORS + '</small>')) +
      '</div>' + obj('Format d’export : gpkg, shp'), null, 'qgis');
    const canva = card('th-canva', 'chart', 'Planches cartographiques et statistiques',
      it('file', '<b>71</b> planches, réparties en 5 thématiques') +
      '<div class="sch-grid">' + [['Administratif', 30], ['Patrimoine', 7], ['Services', 18], ['Économie', 10], ['Autres analyses', 6]].map(r => th(r[0], it('chart', '<b>' + r[1] + '</b> planches'))).join('') + '</div>', null, 'canva');
    const src = el('sch-grid cols', '', false); src.style.gap = '2.4rem';
    const colA = el('sch-blk', '', false); colA.append(blk(unat), arrowC('Export csv', '#e8710a', '#1d6f42', '#8f4604'), blk(xl));
    src.append(colA, blk(ext));
    s.append(src, fork, blk(qgis), arrowC('Indicateurs', '#589632', '#00a5b5', '#3f7424'), blk(canva));
    return reveal(s);
  }

  /* ═══ TOULOUSE ═══ */
  foldCss('sch-tlse', `.th-smart{--c:#8e44ad;--d:#5e2b73}.th-dbv{--c:#7a5230;--d:#4f3420}.th-fme{--c:#00d7ff;--d:#007a91}.th-geo{--c:#0b7285;--d:#074c59}
§.sch>.sch-fork{--c1:#7a5230;--c2:#00d7ff;--c3:#00d7ff}
§ .sch-fork .d:nth-child(3)::before{background:linear-gradient(to bottom,#7a5230,#00d7ff)}
§ .sch-fork .d:nth-child(4)::before{background:linear-gradient(to bottom,#00d7ff,#00d7ff)}
§ .za{background:#f6f0f8;border-radius:22px;margin-top:3rem;align-self:end}`);
  function buildTlse() {
    const s = sch('sch-tlse'), fork = mkFork();
    const smart = card('th-smart', 'db', 'Base de données SMART',
      it('file', 'Données sur les interventions terrain : comptes rendus, demandes d’intervention…') + it('layers', 'Base très complexe : une centaine de schémas et des milliers de tables'), null, 'smart');
    const extr = card('th-dbv', 'sql', 'Extraction de données',
      it('sql', 'Requêtage SQL : jointures multiples entre les relations') + obj('Format d’export : csv'), null, 'dbeaver');

    const geo = card('th-geo', 'road', 'Rubriques GéoSIRoutier',
      it('road', '1 couche linéaire avec largeurs de voirie') + it('road', '1 couche de linéaire des routes métropolitaines') + it('road', '1 couche de linéaire des voies rapides') + obj('Format : mapinfo'), null, 'geosi');
    const prep = card('th-fme', 'road', 'Préparation du linéaire de voirie',
      '<div class="sch-step"><strong>1 chaîne de traitements reproductible</strong></div>' +
      '<div class="sch-grid" style="margin-top:1rem"><div class="sch-step"><strong>Problématiques à gérer</strong>' +
      it('alert', 'Couche des largeurs imparfaite') + it('link', 'Impossibilité actuelle de croisement de données dans GéoSIRoutier') + '</div>' +
      '<div class="sch-step"><strong>Méthodologie de création</strong>' +
      it('sliders', 'Régularisation des largeurs via seuil minimal') +
      it('link', 'Jointure du type et nom de voie à la couche des largeurs via plus grand chevauchement des tampons associés (voies rapides et routes métropolitaines)') +
      it('cut', 'Découpage en tronçons réguliers de 500 mètres pour affichage des indicateurs') + '</div></div>' +
      obj('Objectif : préparer le filaire pour la création de la couche d’emprise · Format export : mapinfo'), null, 'fme');
    const emp = card('th-fme', 'buf', 'Création d’une couche d’emprise des routes',
      '<div class="sch-step"><strong>1 chaîne de traitements reproductible</strong>' +
      it('buf', 'Tampons variables en fonction de la largeur de chaussée') + it('alert', 'Problème : superpositions de tampons') + it('spark2', 'Solution : hiérarchisation en fonction de la largeur') + '</div>' +
      obj('Objectif : sélectionner spatialement les interventions terrain sur les routes métropolitaines et/ou voies rapides, et produire des indicateurs') +
      obj('Format export : mapinfo'), null, 'fme');

    const zTop = zone('th-geo zb-top', 'Branche B · Voirie (GéoSIRoutier)', blk(geo), A('Téléchargement', '#0b7285', '#00d7ff', '#074c59'), blk(prep));
    const zA = zone('th-smart za', 'Branche A · Interventions terrain (SMART)', blk(smart), A('', '#8e44ad', '#7a5230', '#5e2b73'), blk(extr));
    const zBot = zone('th-geo zb-bot', '', A('Linéaire préparé', '#00d7ff', '#00d7ff', '#007a91'), blk(emp));
    const cols = el('sch-grid cols', '', false); cols.style.gap = '0 2.4rem';
    cols.append(zA, zBot);

    const ind = card('th-fme', 'chart', 'Création des indicateurs cartographiques et statistiques',
      '<div class="sch-step"><strong>1 chaîne de traitements reproductible</strong>' +
      it('trash', 'Bouchages de nids de poule') + it('filter', 'Nombre et types de panneaux installés ou remplacés') +
      it('trash', 'Nombre et types de ramassages de déchets (pneus, bois, carton, fer, plastique…)') + it('alert', 'Nombre et types de mises en sécurité (accidents…)') +
      it('chart', 'Statistiques par type de route, territoire…') + '</div>' + obj('Format export : geojson'), null, 'fme');
    const web = card('th-web', 'web', 'Prototype web',
      '<div class="sch-grid"><div class="sch-step"><strong>Fonctionnalités</strong>' +
      it('chart', '1 volet statistiques et 1 volet cartographique') + it('filter', 'Filtres comme dans SMART (territoire, année, type de route, type de bilan)') +
      it('users', 'Utilisateurs cibles : responsables de supervision des actions terrain ou demandeur de l’étude') + '</div>' +
      '<div class="sch-step"><strong>Objectifs</strong>' + it('trend', 'Représenter visuellement les indicateurs et offrir de l’interactivité à la donnée') +
      it('code', 'Simuler l’implémentation dans le logiciel de GMAO interne') + '</div></div>', ['html', 'css', 'js']);

    s.append(zTop, cols, fork, blk(ind), A('Indicateurs produits', '#00d7ff', '#e34f26', '#007a91'), blk(web));
    fold(s);
    return reveal(s);
  }

  /* ═══ VUE REPLIÉE / DÉPLIÉE (Adeupa, DDTM, UNAT) ═══ */
  const IDS = ['sch-adeupa', 'sch-ddtm', 'sch-unat'];
  css(`
.sch-bar{display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;margin:2rem 0 .4rem}
.sch-toggle{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:12px;padding:.7rem 2rem .7rem .7rem;border:0;border-radius:99px;cursor:pointer;font:inherit;font-size:1.35rem;font-weight:600;letter-spacing:.03em;color:#fff;background:var(--blue,#1b6b57);box-shadow:none;transition:background .3s,transform .3s}
.sch-toggle:hover{background:color-mix(in srgb,var(--blue,#1b6b57) 82%,#000);transform:translateX(3px)}
.sch-tg-ico{position:relative;width:28px;height:28px;flex:none;border-radius:50%;background:rgba(255,255,255,.2);transition:background .3s}
.sch-tg-ico::before{content:"";position:absolute;left:50%;top:50%;width:7px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:translate(-50%,-68%) rotate(45deg);transition:transform .5s cubic-bezier(.3,1.6,.5,1),border-color .3s}
.sch-toggle:hover .sch-tg-ico{background:#fff}
.sch-toggle:hover .sch-tg-ico::before{border-color:var(--blue,#1b6b57)}
.sch-bar.is-open .sch-tg-ico::before{transform:translate(-50%,-32%) rotate(225deg)}
.sch-rip{position:absolute;width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,.55);transform:scale(0);animation:schRip .6s ease-out forwards;pointer-events:none}
@keyframes schRip{to{transform:scale(5);opacity:0}}
.sch-hint{font-size:1.25rem;color:#667;transition:opacity .4s}
.sch-bar.is-open .sch-hint{opacity:0}
.sch.pl .sch-card{cursor:pointer;padding:.8rem 1.6rem;transition:opacity .7s,transform .3s,box-shadow .3s,padding .5s}
.sch.pl.is-open .sch-card,.sch.pl .sch-card.open{padding:2rem 2.2rem}
.sch.pl.is-open .sch-card{cursor:default}
.sch.pl .sch-card h4{margin:0;font-size:1.5rem;transition:margin .5s,font-size .4s}
.sch.pl.is-open .sch-card h4,.sch.pl .sch-card.open h4{margin:0 0 1.4rem;font-size:1.9rem}
.sch.pl .sch-chev{margin-left:auto;width:9px;height:9px;flex:none;border:solid var(--d);border-width:0 3px 3px 0;transform:rotate(45deg) translateY(-2px);transition:transform .5s cubic-bezier(.3,1.6,.5,1),opacity .3s}
.sch.pl.is-open .sch-chev{opacity:.3}
.sch.pl.is-open .sch-chev,.sch.pl .sch-card.open .sch-chev{transform:rotate(225deg) translate(-2px,0)}
.sch.pl .sch-card:focus-visible{outline:3px solid var(--c);outline-offset:3px}
.sch.pl .sch-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.2,.8,.2,1)}
.sch.pl .sch-body>div{min-height:0;overflow:hidden;opacity:0;transform:translateY(-10px);transition:opacity .3s,transform .5s}
.sch.pl .sch-card.open .sch-body,.sch.pl.is-open .sch-body{grid-template-rows:1fr}
.sch.pl .sch-card.open .sch-body>div,.sch.pl.is-open .sch-body>div{opacity:1;transform:none;transition-delay:.12s}
.sch.pl.is-open .sch-body{transition-delay:calc(var(--i)*70ms)}
.sch.pl.is-open .sch-body>div{transition-delay:calc(var(--i)*70ms + 120ms)}
.sch.pl .sch-arrow,.sch.pl .sch-fork,.sch.pl .sch-blk,.sch.pl .sch-lg{transition:min-height .5s,height .5s,margin .5s,gap .5s}
.sch.pl:not(.is-open){--gap:5px}
.sch.pl:not(.is-open) .sch-arrow{min-height:34px;margin:.3rem 0}
.sch.pl:not(.is-open) .sch-arrow span{font-size:1.1rem}
.sch.pl:not(.is-open) .sch-fork{height:44px;margin:.2rem 0}
.sch.pl:not(.is-open) .sch-blk{gap:.6rem}
.sch.pl:not(.is-open) .sch-lg{gap:14px}
.sch.pl:not(.is-open) .sch-lg .outil i,.sch.pl:not(.is-open) .sch-lg .outil svg,.sch.pl:not(.is-open) .sch-lg .outil img{height:26px!important}
.sch.pl:not(.is-open) .sch-lg .outil--ph i{width:50px!important}
.sch.pl:not(.is-open) .sch-blk.on .sch-lg{gap:26px}
.sch.pl:not(.is-open) .sch-blk.on .sch-lg .outil i,.sch.pl:not(.is-open) .sch-blk.on .sch-lg .outil svg,.sch.pl:not(.is-open) .sch-blk.on .sch-lg .outil img{height:44px!important}
.sch.pl:not(.is-open) .sch-blk.on .sch-lg .outil--ph i{width:76px!important}
/* Centrage des liaisons : les barres du fork suivent le centre réel des 2 colonnes (écart entre colonnes = 2.4rem) */
.sch>.sch-fork .d:nth-child(3){left:calc(25% - .6rem - var(--bar)/2)}
.sch>.sch-fork .d:nth-child(4){left:calc(75% + .6rem - var(--bar)/2)}
@media(max-width:800px){.sch>.sch-fork .d:nth-child(4){left:calc(50% - var(--bar)/2)}}
@media(prefers-reduced-motion:reduce){.sch.pl *,.sch-bar *{transition:none!important;animation:none!important}}`);

  function plier(s) {
    if (!s || s.dataset.pl) return;
    s.dataset.pl = 1; s.classList.add('pl');
    const settle = () => { const t0 = performance.now(); const f = n => { dispatchEvent(new Event('scroll')); if (n - t0 < 1000) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    const hv = matchMedia('(hover:hover)');
    s.querySelectorAll('.sch-card').forEach((c, i) => {
      const h = c.querySelector('h4'), body = document.createElement('div'); body.className = 'sch-body'; body.innerHTML = '<div></div>';
      [...c.children].forEach(n => { if (n !== h) body.firstChild.appendChild(n); });
      c.appendChild(body); h.insertAdjacentHTML('beforeend', '<i class="sch-chev"></i>');
      c.style.setProperty('--i', i); c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-expanded', 'false');
      const set = v => { c.classList.toggle('open', v); c.parentElement.classList.toggle('on', v); c.setAttribute('aria-expanded', v); settle(); };
      const tg = () => { if (s.classList.contains('is-open')) return; c._p = !c._p; set(c._p || (hv.matches && c.matches(':hover'))); };
      c.addEventListener('click', tg);
      c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } });
      c.addEventListener('mouseenter', () => { if (hv.matches && !s.classList.contains('is-open')) set(true); });
      c.addEventListener('mouseleave', () => { if (!c._p && !s.classList.contains('is-open')) set(false); });
    });
    const bar = document.createElement('div'); bar.className = 'sch-bar';
    bar.innerHTML = '<button type="button" class="sch-toggle" aria-expanded="false"><span class="sch-tg-ico"></span><span class="sch-tg-txt">Déplier tout</span></button><span class="sch-hint">ou survolez une carte pour voir son détail (clic : la garder ouverte)</span>';
    const btn = bar.querySelector('button'), txt = bar.querySelector('.sch-tg-txt');
    btn.addEventListener('click', e => {
      const r = document.createElement('span'), b = btn.getBoundingClientRect(); r.className = 'sch-rip';
      r.style.left = (e.clientX - b.left - 30) + 'px'; r.style.top = (e.clientY - b.top - 30) + 'px'; btn.appendChild(r); setTimeout(() => r.remove(), 700);
      const open = s.classList.toggle('is-open'); bar.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open); txt.textContent = open ? 'Replier tout' : 'Déplier tout';
      s.querySelectorAll('.sch-card').forEach(c => { c._p = false; c.classList.remove('open'); c.parentElement.classList.remove('on'); c.setAttribute('aria-expanded', open); });
      settle();
    });
    s.before(bar);   // hors du schéma : les règles :nth-child des flèches restent valides
  }


  // Déclencheurs : un seul enrobage d'openExperience, dans l'ordre d'origine
  const REG = [
    ['sch-adeupa', t => /waze/i.test(t) && /urbanisme/i.test(t), buildAdeupa],
    ['sch-ddtm', t => /terres agricoles/i.test(t), buildDdtm],
    ['sch-sncf', t => /sncf/i.test(t), buildSncf],
    ['sch-unat', t => /tourisme social/i.test(t), buildUnat],
    ['sch-tlse', (t, d) => /toulouse|ing.nieur d.{1,2}.tudes/i.test(t + ' ' + d), buildTlse]
  ];
  if (typeof openExperience !== 'function') return;
  const base = openExperience;
  openExperience = function (card) {
    const r = base.apply(this, arguments), t = card.dataset.title || '';
    REG.forEach(([id, ok, build]) => {
      if (!ok(t, card.dataset.desc || '')) return;
      document.getElementById(id)?.remove();
      document.getElementById('exp-livrables')?.appendChild(build());
    });
    IDS.forEach(id => plier(document.getElementById(id)));
    return r;
  };
})();
