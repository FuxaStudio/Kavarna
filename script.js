/* ============================================================
   NAV.JS — Kavárna Karolína
   ============================================================ */
(function () {
  'use strict';

  const header    = document.getElementById('site-header');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const linkEls   = navLinks ? Array.from(navLinks.querySelectorAll('.nav-link')) : [];

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });
  }

  function setMenuOpen(open) {
    if (!hamburger || !navLinks) return;
    hamburger.setAttribute('aria-expanded', String(open));
    navLinks.classList.toggle('nav-open', open);
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      const firstLink = navLinks.querySelector('.nav-link');
      if (firstLink) firstLink.focus();
      document.addEventListener('keydown', handleKeydown);
      document.addEventListener('click', handleOutsideClick, true);
    } else {
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('click', handleOutsideClick, true);
      hamburger.focus();
    }
  }

  linkEls.forEach(function (link) {
    link.addEventListener('click', function () { setMenuOpen(false); });
  });

  function handleKeydown(e) {
    if (e.key === 'Escape') { setMenuOpen(false); return; }
    if (e.key !== 'Tab') return;

    const focusable = Array.from(navLinks.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function handleOutsideClick(e) {
    if (navLinks && hamburger) {
      if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) setMenuOpen(false);
    }
  }

  var sections = Array.from(document.querySelectorAll('main section[id]'));

  if ('IntersectionObserver' in window && sections.length && linkEls.length) {
    var rootMarginV = Math.floor(window.innerHeight * 0.38);
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = '#' + entry.target.id;
          linkEls.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        }
      });
    }, { rootMargin: '-' + rootMarginV + 'px 0px -' + rootMarginV + 'px 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }
})();

/* ============================================================
   GALLERY.JS — Kavárna Karolína
   ============================================================ */
(function () {
  'use strict';

  var items = Array.from(document.querySelectorAll('.gallery-item'));
  if (!items.length) return;

  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Galerie fotografií');
  lb.hidden = true;
  lb.innerHTML = [
    '<div class="lightbox__backdrop" aria-hidden="true"></div>',
    '<div class="lightbox__content" aria-hidden="true">',
    '  <button class="lightbox__close" aria-label="Zavřít galerii">',
    '    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
    '      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    '    </svg>',
    '  </button>',
    '  <button class="lightbox__prev" aria-label="Předchozí fotografie">',
    '    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
    '      <polyline points="15 18 9 12 15 6"/>',
    '    </svg>',
    '  </button>',
    '  <button class="lightbox__next" aria-label="Další fotografie">',
    '    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
    '      <polyline points="9 18 15 12 9 6"/>',
    '    </svg>',
    '  </button>',
    '  <figure class="lightbox__figure">',
    '    <img class="lightbox__img" src="" alt="" />',
    '    <figcaption class="lightbox__caption"></figcaption>',
    '  </figure>',
    '  <div class="lightbox__counter" aria-live="polite" aria-atomic="true"></div>',
    '</div>'
  ].join('\n');
  document.body.appendChild(lb);

  var lbBackdrop = lb.querySelector('.lightbox__backdrop');
  var lbClose    = lb.querySelector('.lightbox__close');
  var lbPrev     = lb.querySelector('.lightbox__prev');
  var lbNext     = lb.querySelector('.lightbox__next');
  var lbImg      = lb.querySelector('.lightbox__img');
  var lbCaption  = lb.querySelector('.lightbox__caption');
  var lbCounter  = lb.querySelector('.lightbox__counter');

  var currentIndex  = 0;
  var previousFocus = null;
  var touchStartX   = 0;

  function open(index) {
    currentIndex  = index;
    previousFocus = document.activeElement;
    lb.hidden     = false;
    document.body.style.overflow = 'hidden';
    update();
    lbClose.focus();
  }

  function close() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
  }

  function prev() { if (currentIndex > 0) { currentIndex--; update(); } }
  function next() { if (currentIndex < items.length - 1) { currentIndex++; update(); } }

  function update() {
    var item    = items[currentIndex];
    var imgEl   = item.querySelector('.gallery-item__img');
    var fullSrc = item.getAttribute('data-full') || (imgEl ? imgEl.src : '');
    var altText = item.getAttribute('data-caption') || (imgEl ? imgEl.alt : '');

    lbImg.src = fullSrc;
    lbImg.alt = altText;
    lbCaption.textContent = item.getAttribute('data-caption') || '';
    lbCounter.textContent = (currentIndex + 1) + ' / ' + items.length;
    lbPrev.disabled = currentIndex === 0;
    lbNext.disabled = currentIndex === items.length - 1;
  }

  items.forEach(function (item, index) {
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', 'Zobrazit fotografii ' + (index + 1));
    item.addEventListener('click', function () { open(index); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(index); }
    });
  });

  lbClose.addEventListener('click', close);
  lbBackdrop.addEventListener('click', close);
  lbPrev.addEventListener('click', prev);
  lbNext.addEventListener('click', next);

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    switch (e.key) {
      case 'Escape':     close(); break;
      case 'ArrowLeft':  prev();  break;
      case 'ArrowRight': next();  break;
      case 'Tab':        trapFocus(e); break;
    }
  });

  function trapFocus(e) {
    var focusable = Array.from(lb.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    var first = focusable[0];
    var last  = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  lb.addEventListener('touchstart', function (e) { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) { if (dx < 0) next(); else prev(); }
  }, { passive: true });

})();

/* ============================================================
   SCROLL.JS — Kavárna Karolína
   ============================================================ */
(function () {
  'use strict';

  var scrollTopBtn   = document.getElementById('scroll-top');
  var stickyCta      = document.getElementById('sticky-cta');
  var reserveSection = document.getElementById('rezervace');
  var track          = document.getElementById('testimonials-track');
  var dots           = Array.from(document.querySelectorAll('.testimonials-dot'));

  function onScroll() {
    var scrollY = window.scrollY || window.pageYOffset;

    if (scrollTopBtn) scrollTopBtn.classList.toggle('scroll-top--visible', scrollY > 400);

    if (stickyCta) {
      var atTop = scrollY < 300;
      var nearReserve = false;
      if (reserveSection) {
        var r = reserveSection.getBoundingClientRect();
        nearReserve = r.top < window.innerHeight * 0.7 && r.bottom > 0;
      }
      var pastEnd = (window.innerHeight + scrollY) >= document.body.offsetHeight - 60;
      stickyCta.classList.toggle('sticky-cta--hidden', atTop || nearReserve || pastEnd);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (track && dots.length) {
    track.addEventListener('scroll', function () {
      if (window.innerWidth >= 768) return;
      var index = Math.round(track.scrollLeft / track.offsetWidth);
      dots.forEach(function (dot, i) { dot.classList.toggle('active', i === index); });
    }, { passive: true });
  }

  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    if (anchor.closest('#nav-links') || anchor.closest('.site-footer')) {
      var href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var header = document.getElementById('site-header');
      var offset = header ? header.offsetHeight : 0;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
    }
  });

})();

/* ============================================================
   MAIN.JS — Kavárna Karolína
   ============================================================ */
(function () {
  'use strict';

  /* Scroll-reveal */
  var revealEls = Array.from(document.querySelectorAll('.reveal'));

  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { observer.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('visible'); });
    }
  }

  /* Drag to scroll (Testimonials) */
  var slider = document.querySelector('.testimonials-track');
  if (slider) {
    var isDown = false, startX, scrollLeft;

    slider.addEventListener('mousedown', function (e) {
      isDown = true;
      slider.style.cursor = 'grabbing';
      slider.style.scrollSnapType = 'none';
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('mouseleave', function () { isDown = false; slider.style.cursor = 'grab'; slider.style.scrollSnapType = ''; });
    slider.addEventListener('mouseup',    function () { isDown = false; slider.style.cursor = 'grab'; slider.style.scrollSnapType = ''; });
    slider.addEventListener('mousemove',  function (e) {
      if (!isDown) return;
      e.preventDefault();
      slider.scrollLeft = scrollLeft - (e.pageX - slider.offsetLeft - startX) * 2;
    });

    slider.style.cursor = 'grab';
  }

  /* Dynamic copyright year */
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
