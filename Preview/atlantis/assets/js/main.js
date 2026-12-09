/* Atlantis Bowling — Navigation, Language Switcher (NL / FR / EN) & Gallery Lightbox */

(function () {
  const STORAGE_KEY = 'atlantis_lang';
  const SUPPORTED = ['nl', 'fr', 'en'];

  function getLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q && SUPPORTED.includes(q)) {
      localStorage.setItem(STORAGE_KEY, q);
      return q;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && SUPPORTED.includes(saved) ? saved : 'nl';
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    localStorage.setItem(STORAGE_KEY, lang);

    // Toggle [data-lang] elements
    document.querySelectorAll('[data-i18n-nl]').forEach((el) => {
      const val = el.getAttribute(`data-i18n-${lang}`) || el.getAttribute('data-i18n-nl');
      if (val !== null) {
        if (el.hasAttribute('data-i18n-html')) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });

    // Update language buttons
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const initialLang = getLang();
    applyLang(initialLang);

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLang(btn.dataset.lang);
      });
    });

    // Mobile drawer toggle
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        const open = drawer.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    // Highlight today's row in opening hours table
    const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    const dayRow = document.querySelector(`[data-weekday="${jsDay}"]`);
    if (dayRow) {
      dayRow.classList.add('row-highlight');
    }

    // Gallery lightbox
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
      const items = Array.from(document.querySelectorAll('.gallery-item'));
      const imgEl = document.getElementById('lightbox-img');
      const countEl = document.getElementById('lightbox-count');
      let currentIdx = 0;

      function show(idx) {
        currentIdx = (idx + items.length) % items.length;
        const src = items[currentIdx].getAttribute('data-src');
        imgEl.src = src;
        countEl.textContent = `${currentIdx + 1} / ${items.length}`;
        lightbox.classList.add('is-open');
      }

      items.forEach((item, idx) => {
        item.addEventListener('click', () => show(idx));
      });

      document.getElementById('lightbox-close')?.addEventListener('click', () => {
        lightbox.classList.remove('is-open');
      });
      document.getElementById('lightbox-prev')?.addEventListener('click', () => show(currentIdx - 1));
      document.getElementById('lightbox-next')?.addEventListener('click', () => show(currentIdx + 1));
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.classList.remove('is-open');
      });
      document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') lightbox.classList.remove('is-open');
        if (e.key === 'ArrowLeft') show(currentIdx - 1);
        if (e.key === 'ArrowRight') show(currentIdx + 1);
      });
    }
  });
})();
