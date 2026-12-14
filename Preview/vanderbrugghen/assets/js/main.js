/* Dakwerken Claude Vanderbrugghen — Interactive Controller (Vanilla JS) */
(function () {
  'use strict';

  // Enable progressive enhancement reveals only when JS runs
  document.documentElement.classList.add('js-enabled');

  /* ========================================================================
     1. Mobile Navigation Drawer
     ======================================================================== */
  const mobileToggle = document.querySelector('[data-mobile-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setMobileMenu(open) {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute('aria-label', open ? 'Sluit navigatiemenu' : 'Open navigatiemenu');
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && mobileToggle.getAttribute('aria-expanded') === 'true') {
        setMobileMenu(false);
      }
    });
  }

  /* ========================================================================
     2. Editorial Services Tabs (Keyboard + Click Accessible)
     ======================================================================== */
  const serviceTabs = Array.from(document.querySelectorAll('[role="tab"][data-service-tab]'));
  const servicePanels = Array.from(document.querySelectorAll('[role="tabpanel"][data-service-panel]'));

  function activateServiceTab(tab) {
    const targetId = tab.getAttribute('aria-controls');
    serviceTabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    servicePanels.forEach((panel) => {
      panel.hidden = panel.id !== targetId;
    });
  }

  serviceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateServiceTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = serviceTabs[(index + 1) % serviceTabs.length];
        activateServiceTab(next);
        next.focus();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = serviceTabs[(index - 1 + serviceTabs.length) % serviceTabs.length];
        activateServiceTab(prev);
        prev.focus();
      }
    });
  });

  /* ========================================================================
     3. Realisaties Portfolio Filter
     ======================================================================== */
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('[data-project-card]'));
  const countEl = document.querySelector('[data-portfolio-count]');

  function applyFilter(category) {
    let visibleCount = 0;
    projectCards.forEach((card) => {
      const cardCat = card.getAttribute('data-category');
      const show = category === 'alles' || cardCat === category;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    filterBtns.forEach((btn) => {
      const active = btn.getAttribute('data-filter') === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (countEl) {
      countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'project' : 'projecten'}`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-filter') || 'alles');
    });
  });

  /* ========================================================================
     4. Project Detail Drawer (Accessible Modal)
     ======================================================================== */
  const projectsData = {
    'gouden-rivierlaan': {
      category: 'Platte daken',
      title: 'Plat dak — Gouden Rivierlaan',
      location: 'Kortrijk',
      image: 'assets/images/epdm-flat-roof.jpg',
      alt: 'Strak plat dak afgewerkt in Firestone EPDM aan de Gouden Rivierlaan in Kortrijk',
      summary: 'Volledige waterdichting van een residentieel plat dak aan de Gouden Rivierlaan in Kortrijk. Uitgevoerd in duurzaam Firestone EPDM-rubber met strakke dakrandafwerking en doordachte hemelwaterafvoer.',
      technique: 'Firestone EPDM volledige verkleving',
      scope: 'Waterdichting, thermische isolatie en dakrandafwerking',
      partners: 'Firestone EPDM · Recticel',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Plat%20dak%20in%20EPDM'
    },
    'leiestraat': {
      category: 'Hellende daken',
      title: 'Renovatie pannendak — Leiestraat',
      location: 'Kortrijk',
      image: 'assets/images/pitched-clay-slate.jpg',
      alt: 'Gerenoveerd pannendak met keramische kleidakpannen in de Leiestraat te Kortrijk',
      summary: 'Grondige dakrenovatie met minimaal breekwerk in de Leiestraat. Vervanging van aangetaste dakonderdelen, plaatsing van nieuwe thermische dakisolatie en vakkundige afwerking met keramische kleidakpannen volgens de regels van de kunst.',
      technique: 'Keramische kleidakpannen & onderdak',
      scope: 'Dakrenovatie, houtstructuurnazicht en isolatie',
      partners: 'Koramic · Recticel',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Renovatie%20pannendak'
    },
    'kerk-sint-denijs': {
      category: 'Hellende daken',
      title: 'Restauratie kerk Sint-Denijs',
      location: 'Sint-Denijs (Zwevegem)',
      image: 'assets/images/heritage-church.jpg',
      alt: 'Gerestaureerd natuurleien dak van de kerk in Sint-Denijs met koperen nokafwerking',
      summary: 'Monumentale dakrestauratie uitgevoerd met respect voor het historisch karakter van het kerkgebouw. Gekloven natuurleien bevestigd met koperen haken en nagels, gecombineerd met maatwerk in koper en lood voor waterdichte aansluitingen.',
      technique: 'Natuurleien met koperen haken & loodwerk',
      scope: 'Monumentenrestauratie en erfgoedbehoud',
      partners: 'Eternit · Natuurleien & koper',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Leien%20dak%20of%20restauratie'
    },
    'lichtstraat': {
      category: 'Gevel & Lichtstraten',
      title: 'Plaatsing lichtstraat in dak',
      location: 'Regio Kortrijk',
      image: 'assets/images/epdm-flat-roof.jpg',
      alt: 'Architecturale lichtstraat waterdicht geïntegreerd in een plat dak',
      summary: 'Integratie van een architecturale lichtstraat voor maximale natuurlijke daglichtinval in de onderliggende leefruimte, volledig en naadloos ingewerkt in de omliggende EPDM-dakafdichting.',
      technique: 'Waterdichte inwerking op plat dak',
      scope: 'Daglichtintegratie en naadloze EPDM-aansluiting',
      partners: 'Firestone EPDM · Velux',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Plaatsing%20lichtstraat'
    },
    'bedrijfsgebouw-steeldek': {
      category: 'Platte daken',
      title: 'Renovatie bedrijfsgebouw in steeldek',
      location: 'Regio Kortrijk',
      image: 'assets/images/facade-cladding.jpg',
      alt: 'Gerenoveerd bedrijfsgebouw met steeldek en strakke thermische dakopbouw',
      summary: 'Industriële dakrenovatie op steeldek voor een bedrijfsgebouw. Focus op hoge windvastheid, mechanische bevestiging en een duurzame, onderhoudsvriendelijke afdichting die voldoet aan de strengste veiligheidsnormen.',
      technique: 'Mechanisch bevestigde dakafdichting op steeldek',
      scope: 'Bedrijfsgebouw renovatie en thermische isolatie',
      partners: 'Firestone EPDM · Derbigum · Recticel',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Renovatie%20bedrijfsgebouw'
    },
    'zadeldak-hertsberge': {
      category: 'Hellende daken',
      title: 'Zadeldak — Hertsberge',
      location: 'Hertsberge',
      image: 'assets/images/pitched-clay-slate.jpg',
      alt: 'Strak afgewerkt zadeldak met donkere kleidakpannen in Hertsberge',
      summary: 'Volledige dakbedekking van een ruime eengezinswoning met zadeldak in Hertsberge. Afgewerkt met duurzame kleidakpannen, nauwkeurig gezette zinken goten en geïntegreerde dakramen.',
      technique: 'Kleidakpannen, zinkwerk en dakramen',
      scope: 'Totaalproject hellend dak',
      partners: 'Koramic · Terreal · Velux',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Hellend%20dak%20in%20pannen'
    },
    'gevelbekleding-staalplaten': {
      category: 'Gevel & Lichtstraten',
      title: 'Gevelbekleding in staalplaten',
      location: 'Regio Kortrijk',
      image: 'assets/images/facade-cladding.jpg',
      alt: 'Strakke gevelbekleding in duurzame staalplaten met zinken hoekafwerking',
      summary: 'Vernieuwing en bescherming van een zijgevel met strakke, weersbestendige staalplaten. Combineerbaar met doorlopende gevelisolatie voor een onmiddellijke winst in energieprestatie en gevelbescherming.',
      technique: 'Staalplaten op geventileerde draagstructuur',
      scope: 'Gevelbekleding en gevelisolatie',
      partners: 'Recticel · Maatwerk zink',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Gevelbekleding'
    },
    'gootbekleding': {
      category: 'Platte daken',
      title: 'Vernieuwen gootbekleding',
      location: 'Regio Kortrijk',
      image: 'assets/images/zinc-copper-craft.jpg',
      alt: 'Ambachtelijk vernieuwde zinken en koperen gootbekleding tot in het kleinste detail',
      summary: 'Vakkundige vernieuwing van verouderde bakgoten en afvoeren in maatwerk zink en lood. Zink laat zich nauwkeurig plooien tot in de kleinste hoekjes, is 100% recycleerbaar en gaat decennialang mee.',
      technique: 'Maatwerk zink-, koper- en loodwerk',
      scope: 'Gootbekleding, soldeerwerk en hemelwaterafvoer',
      partners: '100% recycleerbaar zink & lood',
      mailSubject: 'Aanvraag%20plaatsbezoek%20-%20Zinkwerk%20en%20gootbekleding'
    }
  };

  const drawer = document.querySelector('[data-project-drawer]');
  const backdrop = document.querySelector('[data-drawer-backdrop]');
  const drawerClose = document.querySelector('[data-drawer-close]');
  const drawerCat = document.querySelector('[data-drawer-cat]');
  const drawerTitle = document.querySelector('[data-drawer-title]');
  const drawerImg = document.querySelector('[data-drawer-img]');
  const drawerSummary = document.querySelector('[data-drawer-summary]');
  const drawerLoc = document.querySelector('[data-drawer-location]');
  const drawerTech = document.querySelector('[data-drawer-technique]');
  const drawerScope = document.querySelector('[data-drawer-scope]');
  const drawerPartners = document.querySelector('[data-drawer-partners]');
  const drawerMail = document.querySelector('[data-drawer-mail]');

  let lastFocusedTrigger = null;

  function openProjectDrawer(projectId, triggerEl) {
    const data = projectsData[projectId];
    if (!data || !drawer || !backdrop) return;

    lastFocusedTrigger = triggerEl || document.activeElement;

    if (drawerCat) drawerCat.textContent = data.category;
    if (drawerTitle) drawerTitle.textContent = data.title;
    if (drawerImg) {
      drawerImg.src = data.image;
      drawerImg.alt = data.alt;
    }
    if (drawerSummary) drawerSummary.textContent = data.summary;
    if (drawerLoc) drawerLoc.textContent = data.location;
    if (drawerTech) drawerTech.textContent = data.technique;
    if (drawerScope) drawerScope.textContent = data.scope;
    if (drawerPartners) drawerPartners.textContent = data.partners;
    if (drawerMail) {
      drawerMail.href = `mailto:info@vanderbrugghen.be?subject=${data.mailSubject}`;
    }

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (drawerClose) drawerClose.focus();
  }

  function closeProjectDrawer() {
    if (!drawer || !backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', () => {
      openProjectDrawer(card.getAttribute('data-project-card'), card);
    });
  });

  if (drawerClose) drawerClose.addEventListener('click', closeProjectDrawer);
  if (backdrop) backdrop.addEventListener('click', closeProjectDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer && drawer.classList.contains('is-open')) {
        closeProjectDrawer();
      }
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setMobileMenu(false);
      }
    }
  });

  /* ========================================================================
     5. FAQ Accordion
     ======================================================================== */
  const faqTriggers = Array.from(document.querySelectorAll('[data-faq-trigger]'));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      // Close others for clean editorial focus
      faqTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherPanelId = other.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ========================================================================
     6. One-Click Copy Email + Toast Notification
     ======================================================================== */
  const copyButtons = Array.from(document.querySelectorAll('[data-copy-email]'));
  const toastEl = document.querySelector('[data-toast]');
  const toastMsg = document.querySelector('[data-toast-msg]');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3200);
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email') || 'info@vanderbrugghen.be';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        showToast('E-mailadres gekopieerd: info@vanderbrugghen.be');
      } catch (_err) {
        showToast('E-mailadres: info@vanderbrugghen.be');
      }
    });
  });

  /* ========================================================================
     7. Scroll-Triggered Reveals (Astryx-inspired smooth architectural motion)
     ======================================================================== */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  /* ========================================================================
     8. Active Navigation State on Scroll
     ======================================================================== */
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop__link'));

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const matches = link.getAttribute('href') === `#${id}`;
              link.setAttribute('aria-current', matches ? 'true' : 'false');
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }
})();
