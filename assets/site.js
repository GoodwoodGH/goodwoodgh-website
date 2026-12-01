
const projects = window.projects;

const quote = (title) =>
  'https://wa.me/233245014975?text=' +
  encodeURIComponent(
    'Hello Good Wood GH, I would like more information and a quotation for ' +
    title.toLowerCase() + '.'
  );

const serviceGrid = document.getElementById('service-grid');
const gallery = document.getElementById('gallery');
const filters = document.getElementById('filters');
const dialog = document.getElementById('viewer');

projects.slice(0, 8).forEach((p) => {
  const el = document.createElement('article');
  el.className = 'service-card';

  el.innerHTML = `
    <img loading="lazy" src="${p.photos[0]}" alt="${p.title}">
    <div class="card-copy">
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <a href="${quote(p.title)}">Enquire on WhatsApp ↗</a>
      <button type="button">View gallery →</button>
    </div>
  `;

  el.querySelector('button').onclick = () => {
    render(p.id);
    document.getElementById('projects').scrollIntoView();
  };

  serviceGrid.append(el);
});

const categories = [
  { id: 'categories', title: 'Browse categories' },
  { id: 'all', title: 'All projects' },
  ...projects
];

categories.forEach((p) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.id = p.id;
  b.textContent = p.title;
  b.onclick = () => render(p.id);
  filters.append(b);
});

function render(id) {
  [...filters.children].forEach((b) => {
    const active = b.dataset.id === id;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', active);
  });

  gallery.replaceChildren();

  if (id === 'categories') {
    projects.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'category-tile';

      b.innerHTML = `
        <img loading="lazy" src="${p.photos[0]}" alt="${p.title}">
        <span>${p.title} · Browse photos</span>
      `;

      b.onclick = () => render(p.id);
      gallery.append(b);
    });

    return;
  }

  const selected = projects.filter(
    (p) => id === 'all' || p.id === id
  );

  const seen = new Set();

  selected.forEach((p) => {
    p.photos.forEach((src) => {
      if (seen.has(src)) return;
      seen.add(src);

      const b = document.createElement('button');
      b.type = 'button';

      b.innerHTML = `
        <img loading="lazy" src="${src}" alt="${p.title} project">
        <span>${p.title} · View photo</span>
      `;

      b.onclick = () => {
        document.getElementById('large').src = src;
        document.getElementById('large').alt = p.title;
        document.getElementById('photo-title').textContent = p.title;
        document.getElementById('photo-quote').href = quote(p.title);
        dialog.showModal();
      };

      gallery.append(b);
    });
  });
}

document.getElementById('close').onclick = () => dialog.close();

dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

render('categories');
