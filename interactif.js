/* INTERACTIF.JS : transforme les cartes « Compétences » en atelier interactif
   et anime les chiffres du hero. Les cartes d'origine restent dans index.html
   (masquées) : modifiez-les là, l'atelier se met à jour tout seul. */
/* ── RÉGLAGES CONTACT (à modifier) ─────────────────────── */
const CONTACT = {
  email: 'dorian.savy01@gmail.com',   // ← votre adresse
  tel:   '+33 6 41 53 93 33',        // ← votre numéro (format international)
  texte: 'Un message suffit, je réponds rapidement.',
  formulaire: 'https://api.web3forms.com/submit',   // Web3Forms : gratuit (250 envois/mois)
  cle: 'c29cf158-3b6b-4d66-a7d4-ce7fda2798c1'       // Access key (publique par conception)
};

(function () {
  /* ── 1. ATELIER DE COMPÉTENCES ─────────────────────────── */
  const cards = [...document.querySelectorAll('#skills .card-premium')];
  if (cards.length) {
    const host = cards[0].parentElement;
    host.classList.add('frise-source');
    host.setAttribute('aria-hidden', 'true');
    let uid = 0;
    const cloneHTML = el => {                      // clone un SVG sans identifiants en double
      let h = el.cloneNode(true).outerHTML; uid++;
      el.querySelectorAll('[id]').forEach(n => {
        const id = n.id, nid = id + '-a' + uid;
        h = h.split('#' + id + ')').join('#' + nid + ')').split('id="' + id + '"').join('id="' + nid + '"');
      });
      return h;
    };
    const data = cards.map(c => ({
      title: c.querySelector('.card-premium__title').textContent.trim(),
      sub: c.querySelector('.card-premium__sub').textContent.trim(),
      icon: c.querySelector('.card-premium__badge svg'),
      tags: [...c.querySelectorAll('.tag')].map(t => t.textContent),
      tools: [...c.querySelectorAll('.skill-logo-item')].map(t => ({ name: t.title, html: cloneHTML(t.firstElementChild), subs: (t.dataset.subs || '').split(',').map(x => x.trim()).filter(Boolean) }))
    }));
    const wrap = document.createElement('div');
    wrap.className = 'atelier';
    wrap.innerHTML =
      '<div class="atelier__nav" role="tablist">' + data.map((d, i) =>
        `<button class="atelier__tab" role="tab" data-i="${i}"><i>${cloneHTML(d.icon)}</i>` +
        `<span><b>${d.title}</b><small>${d.tools.length + ' outil' + (d.tools.length > 1 ? 's' : '')}</small></span></button>`).join('') +
      '</div><div class="atelier__panel" role="tabpanel"></div>';
    host.after(wrap);
    const panel = wrap.querySelector('.atelier__panel'), tabs = [...wrap.querySelectorAll('.atelier__tab')];
    const cache = [];   // HTML de chaque panneau généré une seule fois
    function show(i) {
      const d = data[i];
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); });
      panel.classList.remove('is-in'); void panel.offsetWidth;
      panel.innerHTML = cache[i] ??=
        `<span class="atelier__num">${String(i + 1).padStart(2, '0')} / ${String(data.length).padStart(2, '0')}</span>` +
        `<h3>${d.title}</h3><p>${d.sub}</p>` +
        (d.tools.length ? '<div class="atelier__tools">' + d.tools.map(t => `<div class="atelier__tool${t.subs.length ? ' has-subs' : ''}" tabindex="0"><span>${t.html}</span><em>${t.name}</em>` + (t.subs.length ? '<ul class="subs">' + t.subs.map(x => { const l = logoOutil(x); return '<li>' + (l.el ? '<i>' + l.el.outerHTML + '</i>' : '') + l.nom + '</li>'; }).join('') + '</ul>' : '') + '</div>').join('') + '</div>' : '') +
        (d.tags.length ? '<div class="atelier__tags">' + d.tags.map(t => `<span class="tag">${t}</span>`).join('') + '</div>' : '');
      panel.classList.add('is-in');
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && show(i));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); tabs[(i + 1) % tabs.length].focus(); show((i + 1) % tabs.length); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const k = (i + tabs.length - 1) % tabs.length; tabs[k].focus(); show(k); }
      });
    });
    show(0);
  }

  /* ── 2. CHIFFRES DU HERO QUI DÉFILENT ──────────────────── */
  document.querySelectorAll('.hero-stats b').forEach(b => {
    const n = parseInt(b.textContent, 10);
    if (isNaN(n)) return;
    let t0 = null;
    b.textContent = '0';
    const step = t => { t0 = t0 || t; const p = Math.min((t - t0) / 1200, 1); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });

  /* ── 3. ESPACE CONTACT : e-mail, téléphone, LinkedIn + formulaire ── */
  const form = document.querySelector('#contact .formulaire');
  if (form) {
    const lk = document.querySelector('.btn-linkedin');
    const linkedin = lk && lk.getAttribute('href');
    const ic = {
      mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.2L4.6 7 4 8l8 5.6L20 8l-.6-1L12 12.2Z"/></svg>',
      tel: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.600a1 1 0 0 1-.25 1l-2.200 2.200Z"/></svg>',
      in: '<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm7 0h3.8v1.6h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.4 2.6 4.4 6V21h-4v-5c0-1.2 0-2.8-1.7-2.8S14 14.5 14 15.9V21h-4V9.5Z"/></svg>'
    };
    const row = (i, t, h) => `<a class="contact__link" href="${h}" target="_blank" rel="noopener"><i>${ic[i]}</i><span>${t}</span><em>→</em></a>`;
    const grid = document.createElement('div');
    grid.className = 'contact-grid';
    grid.innerHTML = `<div class="contact__pitch"><p>${CONTACT.texte}</p><div class="contact__links">` +
      row('mail', CONTACT.email, 'mailto:' + CONTACT.email) +
      row('tel', CONTACT.tel, 'tel:' + CONTACT.tel.replace(/[^+\d]/g, '')) +
      (linkedin ? row('in', 'LinkedIn', linkedin) : '') + '</div></div>';
    form.before(grid); grid.appendChild(form);

    const f = [...form.querySelectorAll('input,textarea')], names = ['nom', 'email', 'message'];
    f.forEach((el, i) => { el.name = names[i]; el.required = true; el.setAttribute('aria-label', el.placeholder); });
    const trap = document.createElement('input');      // piège anti-spam (invisible)
    trap.name = 'botcheck'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.className = 'contact__trap';
    form.appendChild(trap);
    const btn = form.querySelector('button');
    btn.type = 'submit'; btn.innerHTML = 'Envoyer le message <i>→</i>';
    const msg = document.createElement('p'); msg.className = 'contact__ok'; msg.setAttribute('role', 'status'); form.appendChild(msg);

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!CONTACT.formulaire) {                        // service d'envoi pas encore renseigné
        msg.className = 'contact__ok is-error';
        msg.textContent = 'Formulaire non configuré : écrivez-moi à ' + CONTACT.email + '.';
        return;
      }
      btn.disabled = true; msg.className = 'contact__ok'; msg.textContent = 'Envoi en cours…';
      try {
        const fd = new FormData(form); fd.append('access_key', CONTACT.cle); if (fd.get('botcheck')) return; fd.set('subject', 'Portfolio : message de ' + fd.get('nom')); fd.set('from_name', fd.get('nom')); fd.set('replyto', fd.get('email'));
        const r = await fetch(CONTACT.formulaire, { method: 'POST', headers: { Accept: 'application/json' }, body: fd });
        const j = await r.json();
        if (!r.ok || !j.success) throw 0;
        form.reset(); msg.textContent = 'Merci ! Votre message a bien été envoyé.';
      } catch (_) {
        msg.className = 'contact__ok is-error';
        msg.textContent = 'L’envoi a échoué. Écrivez-moi directement à ' + CONTACT.email + '.';
      }
      btn.disabled = false;
    });
  }
})();