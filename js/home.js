/* ============================================
   THE KHANS' — HOME PAGE LOGIC
   Greeting, family tree, photo strip
   ============================================ */

(function () {

  /* ── Redirect if no name saved ── */
  const name = getName();
  if (!name) {
    window.location.replace('index.html');
    return;
  }

  /* ── Personalised greeting ── */
  const greetingEl = document.getElementById('greeting-text');
  if (greetingEl) {
    const greeting  = getGreeting();
    const firstName = name.split(' ')[0];
    greetingEl.innerHTML =
      `${greeting},<br><em class="greeting-name">${firstName}.</em>`;
  }

  /* ── Load and render family tree ── */
  fetch('data/family.json')
    .then(r => r.json())
    .then(data => {
      FamilyTree.init('tree-container', data);
    })
    .catch(err => {
      console.error('Family tree data failed to load:', err);
    });

  /* ── Load recent photos strip ── */
  fetch('data/photos.json')
    .then(r => r.json())
    .then(data => {
      const featured = data
        .filter(p => p.featured)
        .slice(0, 6);
      _renderStrip(featured);
    })
    .catch(() => {
      /* photos.json not ready yet — hide strip quietly */
      const stripSection = document.querySelector('.photos-strip-section');
      if (stripSection) stripSection.style.display = 'none';
    });

  function _renderStrip(photos) {
    const strip = document.getElementById('photos-strip');
    if (!strip || !photos.length) return;

    strip.innerHTML = photos.map(p => `
      <div class="strip-photo" onclick="window.location.href='gallery.html'">
        <img
          src="photos/thumbnails/${p.filename}.jpg"
          alt="${p.caption}"
          loading="lazy"
        />
        <div class="strip-photo-overlay">
          <div class="strip-photo-caption">${p.caption}</div>
          <div class="strip-photo-date">${formatDate(p.date)}</div>
        </div>
      </div>
    `).join('');
  }

  /* ── Mobile nav toggle ── */
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.setAttribute(
        'aria-expanded',
        links.classList.contains('open')
      );
    });
  }

  /* ── Close nav on link click ── */
  document.querySelectorAll('.navbar-links a').forEach(a => {
    a.addEventListener('click', () => {
      links && links.classList.remove('open');
    });
  });

})();