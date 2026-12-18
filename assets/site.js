(() => {
  const projects = Array.isArray(window.projects) ? window.projects : [];
  const byId = new Map(projects.map(p => [p.id, p]));
  const urlFor = src => /^https?:\/\//i.test(src) || src.startsWith('/') ? src : '/' + src;
  const quote = text => 'https://wa.me/233245014975?text=' + encodeURIComponent(text);
  const caption = (p, src, i) => /^https?:\/\//i.test(src) ? 'Design inspiration' :
    (src.includes('/gallery-20261218/') ? src.split('/').pop().replace(/^\d+-/,'').replace(/\.[^.]+$/,'').replace(/-/g,' ').replace(/^./,m=>m.toUpperCase()) : p.title + ' · Photo ' + (i + 1));
  // Use canonical gallery data to keep future photo and cover edits in sync.
  document.querySelectorAll('[data-cover-id]').forEach(img => {
    const p = byId.get(img.dataset.coverId);
    if (p && p.photos.length) {
      const next = urlFor(p.cover || p.photos[0]);
      if(img.getAttribute('src') !== next) img.src = next;
    }
  });
  document.querySelectorAll('[data-gallery-id]').forEach(gallery => {
    const p = byId.get(gallery.dataset.galleryId);
    if (!p) return;
    const wanted = p.photos.map(urlFor);
    const current = Array.from(gallery.querySelectorAll('[data-photo-src]'), a => a.dataset.photoSrc);
    if (wanted.length === current.length && wanted.every((src, i) => src === current[i])) return;
    const nodes = p.photos.map((src,i) => {
      const href = urlFor(src);
      const a = document.createElement('a');
      a.className = 'photo-tile';
      a.href = href;
      a.dataset.photoSrc = href;
      const img = document.createElement('img');
      img.src = href;
      img.alt = caption(p,src,i) + ' — ' + p.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      const span = document.createElement('span');
      span.textContent = caption(p,src,i);
      a.append(img,span);
      return a;
    });
    gallery.replaceChildren(...nodes);
  });
  const dialog = document.getElementById('viewer');
  if (dialog && typeof dialog.showModal === 'function') {
    const big = dialog.querySelector('#large');
    const title = dialog.querySelector('#photo-title');
    const close = dialog.querySelector('#close');
    const prev = dialog.querySelector('#prev-photo');
    const next = dialog.querySelector('#next-photo');
    const link = dialog.querySelector('#photo-quote');
    let cards = [], position = 0, previousFocus = null;
    const show = i => {
      position = (i + cards.length) % cards.length;
      const a = cards[position], img = a.querySelector('img');
      big.src = a.href;
      big.alt = img.alt;
      title.textContent = a.querySelector('span').textContent + ' · ' + (position + 1) + ' of ' + cards.length;
      prev.disabled = next.disabled = cards.length < 2;
      const p = byId.get(a.closest('[data-gallery-id]').dataset.galleryId);
      link.href = quote('Hello Good Wood GH, I would like a quotation for ' + (p ? p.title.toLowerCase() : 'this furniture') + '. I saw a design in your gallery: ' + a.href);
    };
    document.querySelectorAll('[data-gallery-id]').forEach(gallery => {
      gallery.addEventListener('click', e => {
        const a = e.target.closest('a[data-photo-src]');
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        cards = [...gallery.querySelectorAll('a[data-photo-src]')];
        previousFocus = a;
        show(cards.indexOf(a));
        dialog.showModal();
        close.focus();
      });
    });
    close.addEventListener('click',()=>dialog.close());
    prev.addEventListener('click',()=>show(position-1));
    next.addEventListener('click',()=>show(position+1));
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(position-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(position+1)}});
    dialog.addEventListener('close',()=>{big.removeAttribute('src');previousFocus?.focus()});
  }
  const form = document.getElementById('quote-form');
  if(form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = new FormData(form);
      const service = String(data.get('service') || '').trim();
      const location = String(data.get('location') || '').trim();
      const details = String(data.get('details') || '').trim();
      const message = ['Hello Good Wood GH, I would like a quotation.', service && 'Service: '+service, location && 'Project location: '+location, details && 'Project details: '+details].filter(Boolean).join('\n');
      window.location.assign(quote(message));
    });
  }
})();
