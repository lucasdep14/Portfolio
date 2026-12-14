(() => {
  /* Mobile navigation disclosure */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navList = document.querySelector('[data-nav-list]');

  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const open = navList.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navList.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navList.classList.contains('is-open')) {
        navList.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* Accessible services tab switcher */
  document.querySelectorAll('[data-switcher]').forEach((switcher) => {
    const tabs = Array.from(switcher.querySelectorAll('[role="tab"]'));
    const panels = Array.from(switcher.querySelectorAll('[role="tabpanel"]'));

    const activate = (nextTab, focusTab = false) => {
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });

      const targetId = nextTab.getAttribute('aria-controls');
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });

      if (focusTab) {
        nextTab.focus({ preventScroll: true });
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          activate(tabs[(index + 1) % tabs.length], true);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          activate(tabs[(index - 1 + tabs.length) % tabs.length], true);
        } else if (event.key === 'Home') {
          event.preventDefault();
          activate(tabs[0], true);
        } else if (event.key === 'End') {
          event.preventDefault();
          activate(tabs[tabs.length - 1], true);
        }
      });
    });
  });

  /* Direct copy-to-clipboard for phone, email and VAT */
  const statusEl = document.querySelector('[data-copy-status]');

  document.querySelectorAll('[data-copy]').forEach((button) => {
    const originalLabel = button.textContent;
    let resetTimer = null;

    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        button.textContent = 'Gekopieerd';
        if (statusEl) {
          statusEl.textContent = `${value} gekopieerd naar het klembord.`;
        }
        clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          button.textContent = originalLabel;
        }, 2000);
      } catch {
        if (statusEl) {
          statusEl.textContent = `Kopiëren niet gelukt. Selecteer ${value} handmatig.`;
        }
      }
    });
  });

  /* Single subtle reveal on scroll */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length > 0) {
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px' }
      );
      revealItems.forEach((el) => observer.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add('is-in'));
    }
  }
})();
