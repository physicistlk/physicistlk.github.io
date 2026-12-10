/**
 * Neuromorphic Bioelectronics Laboratory (NBL)
 * Main Interactive Script
 */

(function () {
  'use strict';

  // --- Theme Management ---
  const THEME_KEY = 'nbl_theme';
  const root = document.documentElement;

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('light', !dark);
    syncThemeButtons();
  }
  function syncThemeButtons() {
    const isLight = root.classList.contains('light');
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      btn.setAttribute('aria-pressed', isLight ? 'false' : 'true');
    });
  }
  initTheme();

  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const isLight = root.classList.toggle('light');
      try { localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark'); } catch (e) {}
      syncThemeButtons();
    });
  });

  // --- Mobile Navigation ---
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');

  if (menuToggle && mobileMenu) {
    function setMenu(open, returnFocus) {
      mobileMenu.classList.toggle('open', open);
      mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) mobileMenu.removeAttribute('inert'); else mobileMenu.setAttribute('inert', '');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Close mobile menu' : 'Open mobile menu');
      if (open) {
        const first = mobileMenu.querySelector('a');
        if (first) first.focus();
      } else if (returnFocus) {
        menuToggle.focus();
      }
    }
    setMenu(false, false);

    menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open'), true));

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMenu(false, false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) setMenu(false, true);
    });

    // Close if the viewport grows past the mobile breakpoint
    window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false, false);
    });
  }

  // --- Scroll Progress Bar & Back-to-Top ---
  const progressBar = document.querySelector('[data-scroll-progress]');
  const backToTopBtn = document.querySelector('[data-back-to-top]');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    
    if (progressBar && docHeight > 0) {
      const scrollPercent = (scrollTop / docHeight) * 100;
      progressBar.style.width = scrollPercent + '%';
    }

    if (backToTopBtn) {
      if (scrollTop > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Toast Notification System ---
  function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = document.createElement('span');
    icon.className = 'material-symbols-outlined';
    icon.setAttribute('aria-hidden', 'true');
    icon.style.cssText = 'font-size:1.1rem;color:var(--accent-cyan)';
    icon.textContent = 'check_circle';
    const text = document.createElement('span');
    text.textContent = message;
    toast.append(icon, ' ', text);
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }
  window.showToast = showToast;

  // --- Modal / Lightbox for Research Figures ---
  const modal = document.querySelector('[data-modal]');
  const modalImg = document.querySelector('[data-modal-img]');
  const modalCaption = document.querySelector('[data-modal-caption]');
  const modalClose = document.querySelector('[data-modal-close]');

  let lastFocus = null;

  function openModal(src, caption) {
    if (!modal) return;
    lastFocus = document.activeElement;
    if (modalImg) modalImg.src = src;
    if (modalCaption) modalCaption.textContent = caption;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', caption || 'Figure viewer');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('active')) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        // Only one focusable control (close button): keep focus on it
        e.preventDefault();
        if (modalClose) modalClose.focus();
      }
    });
  }

  document.querySelectorAll('[data-zoomable]').forEach(item => {
    const activate = () => {
      const img = item.querySelector('img');
      const caption = item.getAttribute('data-caption') || (img ? img.alt : '');
      if (img) openModal(img.src, caption);
    };
    if (!item.matches('button, a')) {
      item.setAttribute('role', 'button');
      item.setAttribute('tabindex', '0');
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
      });
    }
    item.addEventListener('click', activate);
  });

  // --- Publication & Patent Filter & Search ---
  const filterChips = document.querySelectorAll('[data-filter]');
  const searchInput = document.querySelector('[data-search-input]');
  const pubCards = document.querySelectorAll('[data-pub-item]');
  const patentsSection = document.getElementById('patents');
  const pubContainer = document.getElementById('publications-container');

  let activeCategory = 'all';
  let searchQuery = '';

  function ensureEmptyState() {
    let el = document.getElementById('pub-empty-state');
    if (!el && pubContainer) {
      el = document.createElement('div');
      el.id = 'pub-empty-state';
      el.className = 'card pub-empty-state';
      el.style.display = 'none';
      el.innerHTML =
        '<p style="margin:0 0 1rem;color:var(--text-secondary)">No matching publications or patents found.</p>' +
        '<button type="button" class="btn btn-outline btn-sm" id="pub-reset-btn">Reset filters</button>';
      pubContainer.parentNode.insertBefore(el, pubContainer.nextSibling);
      el.querySelector('#pub-reset-btn')?.addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        filterChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-filter') === 'all'));
        filterPublications();
      });
    }
    return el;
  }

  function filterPublications() {
    let visibleTotal = 0;
    let visiblePatents = 0;

    pubCards.forEach(card => {
      const categories = (card.getAttribute('data-categories') || '').toLowerCase();
      const text = card.textContent.toLowerCase();

      const matchesCat = activeCategory === 'all' || categories.includes(activeCategory);
      const matchesSearch = !searchQuery || text.includes(searchQuery);
      const show = matchesCat && matchesSearch;

      card.style.display = show ? '' : 'none';
      if (show) {
        visibleTotal++;
        if (patentsSection && patentsSection.contains(card)) visiblePatents++;
      }
    });

    if (patentsSection) {
      patentsSection.style.display = visiblePatents > 0 ? '' : 'none';
    }

    document.querySelectorAll('[data-year-group]').forEach(group => {
      const anyVisible = Array.from(group.querySelectorAll('[data-pub-item]')).some(
        c => c.style.display !== 'none'
      );
      group.style.display = anyVisible ? '' : 'none';
    });

    const emptyEl = ensureEmptyState();
    if (emptyEl) {
      emptyEl.style.display = visibleTotal === 0 ? 'block' : 'none';
    }
  }

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.getAttribute('data-filter').toLowerCase();
      filterPublications();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      filterPublications();
    });
  }

  // --- BibTeX & APA Citation Copy ---
  document.querySelectorAll('[data-copy-bibtex]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bibtex = btn.getAttribute('data-copy-bibtex') || btn.getAttribute('data-bibtex');
      if (bibtex) {
        navigator.clipboard.writeText(bibtex).then(() => {
          showToast('BibTeX citation copied to clipboard!');
        }).catch(() => {
          showToast('Failed to copy BibTeX');
        });
      }
    });
  });

  document.querySelectorAll('[data-copy-apa]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const apa = btn.getAttribute('data-copy-apa') || btn.getAttribute('data-apa');
      if (apa) {
        navigator.clipboard.writeText(apa).then(() => {
          showToast('APA citation copied to clipboard!');
        }).catch(() => {
          showToast('Failed to copy APA citation');
        });
      }
    });
  });

  // --- Copy email ---
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', () => {
      const addr = btn.getAttribute('data-copy-email');
      const done = () => showToast('Email address copied: ' + addr);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(done).catch(() => showToast('Could not copy. Address: ' + addr));
      } else {
        showToast('Address: ' + addr);
      }
    });
  });

  // --- Contact Form Helper ---
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const name = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const category = String(data.get('category') || 'Research Inquiry').trim();
      const message = String(data.get('message') || '').trim();

      if (!name || !email || !message) {
        showToast('Please fill in Name, Email, and Message.');
        return;
      }

      const subject = encodeURIComponent(`[NBL Inquiry] ${category} - ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nCategory: ${category}\n\nMessage:\n${message}`);
      const mailtoUrl = `mailto:lokesh@nitc.ac.in?subject=${subject}&body=${body}`;

      showToast('Opening your email client to send message…');
      window.location.href = mailtoUrl;
      contactForm.reset();
    });
  }

})();

/* --- Hero synapse network (decorative; honours reduced motion) --- */
(function () {
  'use strict';
  var canvases = document.querySelectorAll('[data-synapse-canvas]');
  if (!canvases.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  canvases.forEach(function (cv) {
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, nodes = [], pulses = [], running = true;
    var dense = cv.getAttribute('data-density') || 'hero';

    function resize() {
      var r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(70, Math.max(14, (w * h) / (dense === 'hero' ? 16000 : 7000))));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18, r: 1.2 + Math.random() * 1.8, fire: 0 });
      }
    }

    function colors() {
      var light = document.documentElement.classList.contains('light');
      return light ? ['2,132,199', '5,150,105'] : ['56,189,248', '52,211,153'];
    }

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      var c = colors(), maxD = dense === 'hero' ? 150 : 110, i, j, a, b, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!reduce) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > w) a.vx *= -1; if (a.y < 0 || a.y > h) a.vy *= -1; }
        a.fire *= 0.94;
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxD) {
            ctx.strokeStyle = 'rgba(' + c[0] + ',' + (0.16 * (1 - d / maxD)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      if (!reduce && Math.random() < 0.06 && nodes.length > 2) {
        var s = nodes[(Math.random() * nodes.length) | 0], t = nodes[(Math.random() * nodes.length) | 0];
        if (s !== t && Math.hypot(s.x - t.x, s.y - t.y) < maxD * 1.6) pulses.push({ s: s, t: t, p: 0 });
      }
      for (i = pulses.length - 1; i >= 0; i--) {
        var q = pulses[i]; q.p += 0.025;
        if (q.p >= 1) { q.t.fire = 1; pulses.splice(i, 1); continue; }
        var px = q.s.x + (q.t.x - q.s.x) * q.p, py = q.s.y + (q.t.y - q.s.y) * q.p;
        ctx.fillStyle = 'rgba(' + c[1] + ',0.95)';
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 6.283); ctx.fill();
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = 'rgba(' + (a.fire > 0.1 ? c[1] : c[0]) + ',' + (0.55 + a.fire * 0.45).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r + a.fire * 2.5, 0, 6.283); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(frame);
    }

    var onScreen = true;
    function sync() {
      var should = onScreen && !document.hidden;
      if (should && !running) { running = true; if (!reduce) requestAnimationFrame(frame); }
      else if (!should) running = false;
    }
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; sync(); }).observe(cv);
    }
    frame();
  });
})();

/* Embedded mode: this page is the last chapter of the film home page. */
(function () {
  if (!document.documentElement.classList.contains('embed')) return;
  document.querySelectorAll('a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (h.charAt(0) === '#') {
      a.addEventListener('click', function (e) {
        var t = document.querySelector(h);
        if (!t || !window.parent) return;
        e.preventDefault();
        var top = window.frameElement.getBoundingClientRect().top + window.parent.scrollY +
          t.getBoundingClientRect().top;
        window.parent.scrollTo({ top: top, behavior: 'smooth' });
      });
    } else if (!a.target) {
      a.target = '_top';
    }
  });
})();
