document.documentElement.classList.add('js');

/* Mobile navigation toggle */
const navToggle = document.querySelector('[data-nav-toggle]');
const siteNav = document.querySelector('[data-site-nav]');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.textContent = open ? 'Sluit' : 'Menu';
  });
}

/* Progressive reveal */
const revealEls = document.querySelectorAll('[data-reveal]');
if (revealEls.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px' }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

/* Service tabs (diensten.html) */
document.querySelectorAll('[data-tabs]').forEach((wrap) => {
  const tabs = Array.from(wrap.querySelectorAll('[role="tab"]'));
  const panels = Array.from(wrap.querySelectorAll('[role="tabpanel"]'));

  const activate = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((p) => {
      p.hidden = p.id !== tab.getAttribute('aria-controls');
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabs[(idx + 1) % tabs.length];
        activate(next);
        next.focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        activate(prev);
        prev.focus();
      }
    });
  });

  if (window.location.hash) {
    const hashId = window.location.hash.slice(1);
    const matchingTab = tabs.find((t) => t.getAttribute('aria-controls') === hashId);
    if (matchingTab) activate(matchingTab);
  }
});

/* Project filter (realisaties.html) */
const filterWrap = document.querySelector('[data-filter-group]');
if (filterWrap) {
  const buttons = Array.from(filterWrap.querySelectorAll('[data-filter]'));
  const items = Array.from(document.querySelectorAll('[data-category]'));

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      items.forEach((item) => {
        const match = cat === 'alle' || item.dataset.category === cat;
        item.hidden = !match;
      });
    });
  });
}

/* Accessible lightbox dialog (realisaties.html) */
const lightbox = document.querySelector('[data-lightbox]');
if (lightbox) {
  const lbImg = lightbox.querySelector('[data-lightbox-img]');
  const lbTitle = lightbox.querySelector('[data-lightbox-title]');
  const lbCaption = lightbox.querySelector('[data-lightbox-caption]');
  const lbClose = lightbox.querySelector('[data-lightbox-close]');

  document.querySelectorAll('[data-open-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      lbImg.src = trigger.dataset.src;
      lbImg.alt = trigger.dataset.alt;
      lbTitle.textContent = trigger.dataset.title;
      lbCaption.textContent = trigger.dataset.caption;
      lightbox.showModal();
    });
  });

  lbClose.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });
}

/* Copy contact value buttons (contact.html) */
document.querySelectorAll('[data-copy]').forEach((btn) => {
  const original = btn.textContent;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Gekopieerd';
      setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    } catch {
      btn.textContent = btn.dataset.copy;
    }
  });
});
