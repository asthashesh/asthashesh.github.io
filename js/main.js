/* ==========================================================================
   Astha Shesh — Interactive Behaviors
   Header scroll state, mobile menu, gallery filters, lightbox & order helper
   ========================================================================== */

(function () {
  'use strict';

  // 1. Sticky Header Scroll Shadow
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 2. Mobile Navigation Drawer
  const navToggle = document.querySelector('.nav-toggle');
  const navMobile = document.querySelector('.nav-mobile');

  if (navToggle && navMobile) {
    const setMenuOpen = (isOpen) => {
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navMobile.classList.toggle('is-open', isOpen);
    };

    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    navMobile.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMobile.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  // 3. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Creations Gallery Category Filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryCards = Array.from(document.querySelectorAll('.creation-card'));

  if (filterButtons.length > 0 && galleryCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.filter;
        filterButtons.forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });

        galleryCards.forEach((card) => {
          const match = category === 'all' || card.dataset.category === category;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  // 5. Creations Lightbox Viewer
  const lightbox = document.getElementById('creationLightbox');
  if (lightbox && galleryCards.length > 0) {
    const lbImg = document.getElementById('lightboxImage');
    const lbCategory = document.getElementById('lightboxCategory');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbDesc = document.getElementById('lightboxDesc');
    const lbOrderLink = document.getElementById('lightboxOrderLink');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');

    let visibleCards = galleryCards;
    let currentIndex = 0;

    const renderLightbox = (index) => {
      visibleCards = galleryCards.filter((c) => !c.classList.contains('is-hidden'));
      if (visibleCards.length === 0) return;
      currentIndex = (index + visibleCards.length) % visibleCards.length;

      const card = visibleCards[currentIndex];
      const img = card.querySelector('img');
      const title = card.dataset.title || '';
      const category = card.dataset.categoryLabel || '';
      const desc = card.dataset.description || '';

      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCategory.textContent = category;
      lbTitle.textContent = title;
      lbDesc.textContent = desc;

      if (lbOrderLink) {
        const waText = encodeURIComponent(
          `Hi Chef Astha! I loved your "${title}" creation on your website and would like to inquire about ordering a custom cake.`
        );
        lbOrderLink.href = `https://wa.me/918827811220?text=${waText}`;
      }
    };

    const openLightbox = (card) => {
      visibleCards = galleryCards.filter((c) => !c.classList.contains('is-hidden'));
      const idx = visibleCards.indexOf(card);
      renderLightbox(idx >= 0 ? idx : 0);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    galleryCards.forEach((card) => {
      const trigger = card.querySelector('.creation-media');
      if (trigger) {
        trigger.addEventListener('click', () => openLightbox(card));
      }
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
    lbNext.addEventListener('click', () => renderLightbox(currentIndex + 1));

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (event.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    });
  }

  // 6. Order Page Direct Inquiry Composer (WhatsApp & Email)
  const inquiryForm = document.getElementById('directInquiryForm');
  if (inquiryForm) {
    const whatsappBtn = document.getElementById('sendWhatsAppBtn');
    const emailBtn = document.getElementById('sendEmailBtn');

    const buildMessage = () => {
      const name = document.getElementById('custName').value.trim() || 'A future customer';
      const occasion = document.getElementById('custOccasion').value || 'Celebration Cake';
      const date = document.getElementById('custDate').value || 'Flexible / To be discussed';
      const servings = document.getElementById('custServings').value || 'Not decided yet';
      const notes = document.getElementById('custNotes').value.trim();

      let lines = [
        `Hi Chef Astha!`,
        `I'd love to inquire about a custom cake order.`,
        ``,
        `• Name: ${name}`,
        `• Occasion / Style: ${occasion}`,
        `• Celebration Date: ${date}`,
        `• Approximate Servings: ${servings}`,
      ];

      if (notes) {
        lines.push(`• Flavor / Design Notes: ${notes}`);
      }

      lines.push(``, `Looking forward to hearing from you!`);
      return lines.join('\n');
    };

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', () => {
        const url = `https://wa.me/918827811220?text=${encodeURIComponent(buildMessage())}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        const subject = encodeURIComponent('Custom Cake Inquiry — Astha Shesh');
        const body = encodeURIComponent(buildMessage());
        window.location.href = `mailto:asthashesh03@gmail.com?subject=${subject}&body=${body}`;
      });
    }
  }
})();
