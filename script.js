// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();

// ---------- Navigation mobile et section active ----------
const header = document.querySelector('.site-header');
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('main-nav');
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];

function setMenuState(isOpen) {
  header.classList.toggle('is-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
}

navToggle.addEventListener('click', () => {
  setMenuState(!header.classList.contains('is-open'));
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => setMenuState(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('is-open')) {
    setMenuState(false);
    navToggle.focus();
  }
});

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

const observer = new IntersectionObserver((entries) => {
  const visibleSection = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (!visibleSection) return;

  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute('href') === `#${visibleSection.target.id}`;
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}, { rootMargin: '-25% 0px -65% 0px', threshold: [0, 0.1, 0.5] });

sections.forEach((section) => observer.observe(section));

// ---------- Chiffres clés ----------
const statObserver = new IntersectionObserver((entries, observerInstance) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const stat = entry.target;
    const target = Number(stat.dataset.count);
    const prefix = stat.dataset.prefix || '';
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / 900, 1);
      stat.textContent = `${prefix}${Math.round(target * progress)}`;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
    observerInstance.unobserve(stat);
  });
}, { threshold: 0.65 });

document.querySelectorAll('[data-count]').forEach((stat) => statObserver.observe(stat));

// ---------- Sélecteur taille Maillot -> WhatsApp ----------
const sizeButtons = document.querySelectorAll('.size-btn');
const shopWaBtn = document.getElementById('shopWhatsappBtn');
if (sizeButtons.length && shopWaBtn) {
  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const size = btn.dataset.size || 'M';
      sizeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      const msg = `Bonjour, je souhaite commander le maillot Yakaar de Rufisque (Taille ${size}). Pouvez-vous m'indiquer le tarif et les modalités ?`;
      shopWaBtn.href = `https://wa.me/221710889999?text=${encodeURIComponent(msg)}`;
      const span = shopWaBtn.querySelector('span');
      if (span) span.textContent = `Commander taille ${size} sur WhatsApp`;
    });
  });
}

// ---------- Galerie + Déplier / Replier + Lightbox ----------
const galleryFilters = document.querySelectorAll('.gallery-filter');
const galleryTiles = [...document.querySelectorAll('.gallery-tile')];
const extraTiles = [...document.querySelectorAll('.gallery-tile.is-extra')];
const btnToggleGallery = document.getElementById('btnToggleGallery');
const lightbox = document.getElementById('galleryLightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = document.getElementById('lightboxCaption');

let currentCategory = 'all';
let galleryExpanded = false;
let currentTilesArray = [];
let currentImageIndex = 0;

function syncGalleryVisibility() {
  currentTilesArray = [];
  galleryTiles.forEach((tile) => {
    const matchesCat = currentCategory === 'all' || tile.dataset.category === currentCategory;
    const isCollapsedExtra = currentCategory === 'all' && !galleryExpanded && tile.classList.contains('is-extra');
    tile.classList.toggle('is-hidden', !matchesCat);
    tile.classList.toggle('is-collapsed', isCollapsedExtra);
    if (matchesCat && !isCollapsedExtra) {
      currentTilesArray.push(tile);
    }
  });
  if (btnToggleGallery) {
    btnToggleGallery.style.display = currentCategory === 'all' ? '' : 'none';
    btnToggleGallery.textContent = galleryExpanded
      ? 'Afficher moins de photos'
      : `Voir toutes les photos (${galleryTiles.length})`;
  }
}

syncGalleryVisibility();

if (btnToggleGallery) {
  btnToggleGallery.addEventListener('click', () => {
    galleryExpanded = !galleryExpanded;
    syncGalleryVisibility();
  });
}

galleryFilters.forEach((filter) => {
  filter.addEventListener('click', () => {
    currentCategory = filter.dataset.filter;
    galleryFilters.forEach((button) => {
      const isActive = button === filter;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    syncGalleryVisibility();
  });
});

function updateLightboxImage() {
  if (currentTilesArray.length === 0) return;
  const tile = currentTilesArray[currentImageIndex];
  lightboxImage.src = tile.dataset.image;
  lightboxImage.alt = tile.dataset.alt;
  const cap = tile.querySelector('.gallery-caption');
  if (lightboxCaption) {
    lightboxCaption.textContent = `${cap ? cap.textContent : tile.dataset.alt} — ${currentImageIndex + 1} / ${currentTilesArray.length}`;
  }
}

galleryTiles.forEach((tile) => tile.addEventListener('click', () => {
  currentImageIndex = currentTilesArray.indexOf(tile);
  if (currentImageIndex < 0) currentImageIndex = 0;
  updateLightboxImage();
  lightbox.showModal();
}));

lightbox.querySelector('.lightbox-prev').addEventListener('click', (e) => {
  e.stopPropagation();
  currentImageIndex = (currentImageIndex - 1 + currentTilesArray.length) % currentTilesArray.length;
  updateLightboxImage();
});

lightbox.querySelector('.lightbox-next').addEventListener('click', (e) => {
  e.stopPropagation();
  currentImageIndex = (currentImageIndex + 1) % currentTilesArray.length;
  updateLightboxImage();
});

lightbox.addEventListener('keydown', (e) => {
  if (!lightbox.open) return;
  if (e.key === 'ArrowLeft') {
    currentImageIndex = (currentImageIndex - 1 + currentTilesArray.length) % currentTilesArray.length;
    updateLightboxImage();
  } else if (e.key === 'ArrowRight') {
    currentImageIndex = (currentImageIndex + 1) % currentTilesArray.length;
    updateLightboxImage();
  }
});

lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

// ---------- Scroll Reveal ----------
const revealObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    }
  });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ---------- Contact form ----------
const form = document.getElementById('contactForm');
const note = document.getElementById('formNote');

function setFieldError(name, message) {
  const errorEl = form.querySelector(`.field-error[data-for="${name}"]`);
  const field = form.elements[name];
  if (errorEl) errorEl.textContent = message || '';
  if (field) field.setAttribute('aria-invalid', String(Boolean(message)));
}

function validate(data) {
  let isValid = true;

  if (!data.fullname.trim()) {
    setFieldError('fullname', 'Merci d\u2019indiquer votre nom complet.');
    isValid = false;
  } else {
    setFieldError('fullname', '');
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.email.trim())) {
    setFieldError('email', 'Merci d\u2019indiquer une adresse email valide.');
    isValid = false;
  } else {
    setFieldError('email', '');
  }

  if (!data.subject) {
    setFieldError('subject', 'Merci de choisir un sujet.');
    isValid = false;
  } else {
    setFieldError('subject', '');
  }

  if (!data.message.trim() || data.message.trim().length < 10) {
    setFieldError('message', 'Votre message doit contenir au moins 10 caract\u00e8res.');
    isValid = false;
  } else {
    setFieldError('message', '');
  }

  return isValid;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const ageInfo = form.playerAge && form.playerAge.value.trim()
    ? ` [Année/Catégorie : ${form.playerAge.value.trim()}]`
    : '';

  const data = {
    fullname: form.fullname.value,
    email: form.email.value,
    phone: form.phone.value,
    subject: form.subject.value,
    message: `${form.message.value}${ageInfo}`,
  };

  if (!validate(data)) {
    note.textContent = 'Merci de corriger les champs indiqu\u00e9s avant d\u2019envoyer.';
    note.dataset.state = 'error';
    return;
  }

  const endpoint = form.dataset.formEndpoint;
  const submitButton = form.querySelector('button[type="submit"]');

  if (!endpoint) {
    note.textContent = 'Contactez-nous sur WhatsApp pour une réponse immédiate.';
    note.dataset.state = 'success';
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Envoi en cours…';

  try {
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data),
      mode: 'no-cors',
    });

    note.textContent = 'Merci, votre message a bien été envoyé au secrétariat de Yakaar.';
    note.dataset.state = 'success';
    form.reset();
  } catch {
    note.textContent = 'L\u2019envoi a échoué. Réessayez dans quelques instants ou écrivez-nous sur WhatsApp.';
    note.dataset.state = 'error';
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Envoyer le message';
  }
});
