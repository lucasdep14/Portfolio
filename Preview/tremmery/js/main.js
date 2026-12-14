/* Advocatenkantoor Tremmery — Shared UI interactions (Vanilla JS, zero forms) */

(function () {
  'use strict';

  const DATA = window.TREMMERY_DATA || {};

  /* ---------------------------------------------------------
     1. Mobile Navigation Drawer
  --------------------------------------------------------- */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (menuToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeDrawer();
        menuToggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------
     2. Copy-to-clipboard with toast & button feedback
  --------------------------------------------------------- */
  let toastEl = document.getElementById('copy-toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'copy-toast';
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement('span');
    helper.textContent = text;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    const range = document.createRange();
    range.selectNodeContents(helper);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand('copy');
    sel.removeAllRanges();
    document.body.removeChild(helper);
  }

  document.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-copy]');
    if (!btn) return;
    const value = btn.getAttribute('data-copy');
    const label = btn.getAttribute('data-copy-label') || 'Gegevens';
    if (!value) return;

    try {
      await copyText(value);
      const originalHtml = btn.dataset.originalHtml || btn.innerHTML;
      btn.dataset.originalHtml = originalHtml;
      btn.classList.add('is-copied');
      btn.textContent = 'Gekopieerd';
      showToast(label + ' gekopieerd: ' + value);

      window.setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.innerHTML = originalHtml;
      }, 2000);
    } catch (_) {
      showToast('Kopiëren niet beschikbaar in deze browser');
    }
  });

  /* ---------------------------------------------------------
     3. Accessible Modal Controller (Practice Area & Team)
  --------------------------------------------------------- */
  const modalBackdrop = document.getElementById('detail-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalBody = document.getElementById('modal-body');
  const modalFooter = document.getElementById('modal-footer');
  const modalCloseBtn = document.querySelector('[data-modal-close]');
  let lastTrigger = null;

  function openModal({ title, subtitle, bodyHtml, footerHtml }, triggerEl) {
    if (!modalBackdrop || !modalTitle || !modalBody) return;
    lastTrigger = triggerEl || document.activeElement;
    modalTitle.textContent = title;
    if (modalSubtitle) {
      modalSubtitle.textContent = subtitle || '';
      modalSubtitle.hidden = !subtitle;
    }
    modalBody.innerHTML = bodyHtml;
    if (modalFooter) {
      modalFooter.innerHTML = footerHtml || '';
    }
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains('is-open')) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  if (modalBackdrop) {
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* Open Practice Area Modal */
  function openPracticeModal(id, triggerEl) {
    const item = (DATA.practiceAreas || []).find((p) => p.id === id);
    if (!item) return;

    const mailSubject = encodeURIComponent('Vraag over ' + item.title + ' — Advocatenkantoor Tremmery');
    const mailHref = 'mailto:' + DATA.contact.email + '?subject=' + mailSubject;

    const topicsHtml = item.topics
      .map((t) => '<li>' + escapeHtml(t) + '</li>')
      .join('');

    const specialistsHtml = item.specialists
      .map((s) => '<span class="modal-tag">' + escapeHtml(s) + '</span>')
      .join('');

    const bodyHtml =
      '<p class="body-copy">' + escapeHtml(item.summary) + '</p>' +
      '<div>' +
        '<p class="contact-label">Kernpunten in dit domein</p>' +
        '<ul class="modal-list">' + topicsHtml + '</ul>' +
      '</div>' +
      '<div>' +
        '<p class="contact-label">Aanspreekpunten binnen het kantoor</p>' +
        '<div class="modal-tags">' + specialistsHtml + '</div>' +
      '</div>' +
      '<p class="meta-text">Deze toelichting is louter informatief en vormt geen juridisch advies. Neem contact op voor een bespreking van uw concreet dossier.</p>';

    const footerHtml =
      '<a class="btn btn-primary" href="' + DATA.contact.phonePrimaryHref + '">Bel ' + DATA.contact.phonePrimary + '</a>' +
      '<a class="btn btn-secondary" href="' + mailHref + '">Mail over ' + escapeHtml(item.title) + '</a>' +
      '<button type="button" class="btn-copy" data-copy="' + DATA.contact.email + '" data-copy-label="E-mailadres">Kopieer e-mail</button>';

    openModal({
      title: item.title,
      subtitle: item.categoryLabel,
      bodyHtml,
      footerHtml
    }, triggerEl);
  }

  /* Open Team Member Modal */
  function openTeamModal(id, triggerEl) {
    const member = (DATA.team || []).find((m) => m.id === id);
    if (!member) return;

    const mailSubject = encodeURIComponent('Contactvraag voor ' + member.name + ' — Advocatenkantoor Tremmery');
    const mailHref = 'mailto:' + DATA.contact.email + '?subject=' + mailSubject;

    const buildSection = (heading, items) => {
      if (!items || !items.length) return '';
      return (
        '<div>' +
          '<p class="contact-label">' + heading + '</p>' +
          '<ul class="modal-list">' +
            items.map((i) => '<li>' + escapeHtml(i) + '</li>').join('') +
          '</ul>' +
        '</div>'
      );
    };

    const langTags = (member.languages || [])
      .map((l) => '<span class="modal-tag">' + escapeHtml(l) + '</span>')
      .join('');

    const bodyHtml =
      '<div class="modal-profile-head">' +
        '<img class="modal-profile-img" src="' + escapeHtml(member.photo) + '" alt="Portret van ' + escapeHtml(member.name) + '">' +
        '<div>' +
          '<p class="body-copy">' + escapeHtml(member.summary) + '</p>' +
          '<p class="meta-text" style="margin-top:8px;">' + escapeHtml(member.since) + '</p>' +
        '</div>' +
      '</div>' +
      buildSection('Bijzondere specialisatie en taken', member.specialties) +
      buildSection('Opleiding', member.studies) +
      buildSection('Bijkomende functies', member.roles) +
      buildSection('Publicaties', member.publications) +
      (langTags
        ? '<div><p class="contact-label">Talen</p><div class="modal-tags">' + langTags + '</div></div>'
        : '');

    const footerHtml =
      '<a class="btn btn-primary" href="' + DATA.contact.phonePrimaryHref + '">Bel kantoor (' + DATA.contact.phonePrimary + ')</a>' +
      '<a class="btn btn-secondary" href="' + mailHref + '">Mail via ' + DATA.contact.email + '</a>';

    openModal({
      title: member.name,
      subtitle: member.role,
      bodyHtml,
      footerHtml
    }, triggerEl);
  }

  document.addEventListener('click', (event) => {
    const practiceTrigger = event.target.closest('[data-practice-id]');
    if (practiceTrigger) {
      event.preventDefault();
      openPracticeModal(practiceTrigger.getAttribute('data-practice-id'), practiceTrigger);
      return;
    }

    const teamTrigger = event.target.closest('[data-team-id]');
    if (teamTrigger) {
      event.preventDefault();
      openTeamModal(teamTrigger.getAttribute('data-team-id'), teamTrigger);
    }
  });

  /* ---------------------------------------------------------
     4. Filter Tabs (Rechtstakken & Team)
  --------------------------------------------------------- */
  const filterGroups = document.querySelectorAll('[data-filter-group]');
  filterGroups.forEach((group) => {
    const groupName = group.getAttribute('data-filter-group');
    const buttons = group.querySelectorAll('[data-filter]');
    const statusEl = document.querySelector('[data-filter-status="' + groupName + '"]');

    const applyFilter = (value) => {
      const currentItems = document.querySelectorAll('[data-filter-item="' + groupName + '"]');
      let visibleCount = 0;
      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === value));
      });
      currentItems.forEach((item) => {
        const cat = item.getAttribute('data-category');
        const show = value === 'all' || cat === value;
        item.hidden = !show;
        if (show) visibleCount += 1;
      });
      if (statusEl) {
        statusEl.textContent = visibleCount + ' resultaten weergegeven';
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-filter'));
      });
    });

    /* Support URL hash filter e.g. rechtstakken.html#familie */
    const hash = window.location.hash.replace('#', '');
    if (hash && Array.from(buttons).some((b) => b.getAttribute('data-filter') === hash)) {
      applyFilter(hash);
    }
  });

  /* ---------------------------------------------------------
     5. Render dynamic grids where data-render targets exist
  --------------------------------------------------------- */
  const practiceDirectory = document.getElementById('practice-directory');
  if (practiceDirectory && DATA.practiceAreas) {
    practiceDirectory.innerHTML = DATA.practiceAreas
      .map(
        (area) =>
          '<button type="button" class="practice-card" data-filter-item="rechtstakken" data-category="' +
          escapeHtml(area.category) +
          '" data-practice-id="' +
          escapeHtml(area.id) +
          '">' +
          '<div>' +
          '<span class="practice-card-cat">' +
          escapeHtml(area.categoryLabel) +
          '</span>' +
          '<h3 class="practice-card-title">' +
          escapeHtml(area.title) +
          '</h3>' +
          '<p class="practice-card-excerpt">' +
          escapeHtml(area.excerpt) +
          '</p>' +
          '</div>' +
          '<span class="practice-card-foot"><span>Bekijk toelichting</span><svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></span>' +
          '</button>'
      )
      .join('');

    /* Re-bind filter if hash was present */
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const matchBtn = document.querySelector('[data-filter-group="rechtstakken"] [data-filter="' + hash + '"]');
      if (matchBtn) matchBtn.click();
    }
  }

  const teamDirectory = document.getElementById('team-directory');
  if (teamDirectory && DATA.team) {
    teamDirectory.innerHTML = DATA.team
      .map(
        (m) =>
          '<button type="button" class="team-card" data-filter-item="team" data-category="' +
          escapeHtml(m.group) +
          '" data-team-id="' +
          escapeHtml(m.id) +
          '">' +
          '<div class="team-photo-wrap">' +
          '<img src="' +
          escapeHtml(m.photo) +
          '" alt="Portret van ' +
          escapeHtml(m.name) +
          '" loading="lazy">' +
          '</div>' +
          '<div class="team-card-body">' +
          '<span class="team-role">' +
          escapeHtml(m.role) +
          '</span>' +
          '<h3 class="team-name">' +
          escapeHtml(m.name) +
          '</h3>' +
          '<p class="team-summary">' +
          escapeHtml(m.summary) +
          '</p>' +
          '<span class="team-card-foot"><span>Volledig profiel bekijken</span><svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></span>' +
          '</div>' +
          '</button>'
      )
      .join('');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
})();
