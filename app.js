(() => {
  'use strict';

  // Progressive reveal flag: content stays visible if JS is disabled
  document.documentElement.classList.add('js');

  // Service tabs with arrow-key support and no scroll jump
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function activateTab(nextTab, moveFocus) {
    const targetId = nextTab.getAttribute('aria-controls');

    tabs.forEach((tab) => {
      const active = tab === nextTab;
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });

    panels.forEach((panel) => {
      const show = panel.id === targetId;
      panel.hidden = !show;
      panel.classList.remove('is-switching');
      if (show) {
        void panel.offsetWidth;
        panel.classList.add('is-switching');
      }
    });

    if (moveFocus) {
      nextTab.focus({ preventScroll: true });
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab, false));
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        activateTab(tabs[(index + 1) % tabs.length], true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        activateTab(tabs[(index - 1 + tabs.length) % tabs.length], true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        activateTab(tabs[0], true);
      } else if (event.key === 'End') {
        event.preventDefault();
        activateTab(tabs[tabs.length - 1], true);
      }
    });
  });

  // Scroll reveal animations (one reveal system across the page)
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  // Highlight active section in mobile quick-jump bar (deterministic scrollspy)
  const sectionLinks = Array.from(document.querySelectorAll('[data-section-link]'));
  const observedSections = sectionLinks
    .map((link) => document.getElementById(link.dataset.sectionLink))
    .filter(Boolean);

  if (observedSections.length) {
    const setActiveLink = (id) => {
      sectionLinks.forEach((link) => {
        if (link.dataset.sectionLink === id) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    sectionLinks.forEach((link) => {
      link.addEventListener('click', () => setActiveLink(link.dataset.sectionLink));
    });

    const syncActiveSection = () => {
      const offset = 170;
      let activeId = null;
      for (const sec of observedSections) {
        if (sec.getBoundingClientRect().top <= offset) {
          activeId = sec.id;
        }
      }
      setActiveLink(activeId);
    };

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            syncActiveSection();
            ticking = false;
          });
        }
      },
      { passive: true }
    );
    window.addEventListener('hashchange', () => {
      const hashId = window.location.hash.replace('#', '');
      if (hashId) setActiveLink(hashId);
    });
    syncActiveSection();
  }

  // Copy coordinates helper
  const copyBtn = document.getElementById('copy-coords');
  const coordsText = document.getElementById('coords-text');

  if (copyBtn && coordsText && navigator.clipboard) {
    let resetTimer = null;
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(coordsText.textContent.trim()).then(() => {
        copyBtn.textContent = 'Скопировано';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyBtn.textContent = 'Скопировать';
        }, 2000);
      }).catch(() => {});
    });
  } else if (copyBtn && !navigator.clipboard) {
    copyBtn.hidden = true;
  }

  // Privacy Policy modal (152-FZ)
  const modal = document.getElementById('privacy-modal');
  const openBtn = document.getElementById('open-privacy');
  const closeBtn = document.getElementById('close-privacy');

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    closeBtn?.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    openBtn?.focus({ preventScroll: true });
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });
})();
