/* ==========================================================================
   Astha Shesh — Interactive Behaviors
   Header scroll state, mobile menu, individual spotlight showcase,
   lightbox modal & direct cake inquiry composer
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

  // 2a. Portrait Photo 3D Flip Easter Egg
  const portraitFlip = document.getElementById('portraitFlip');
  if (portraitFlip) {
    const backFace = portraitFlip.querySelector('.portrait-face--back');
    portraitFlip.addEventListener('click', () => {
      const isFlipped = portraitFlip.classList.toggle('is-flipped');
      portraitFlip.setAttribute('aria-pressed', String(isFlipped));
      if (backFace) {
        backFace.setAttribute('aria-hidden', String(!isFlipped));
      }
    });
  }

  // 2b. Portrait Badge Poof-Dismiss Interaction
  const portraitBadge = document.getElementById('portraitBadge');
  if (portraitBadge) {
    portraitBadge.addEventListener('click', () => {
      if (portraitBadge.classList.contains('is-poofing')) return;

      const stage = portraitBadge.closest('.portrait-stage');
      if (stage) {
        const badgeRect = portraitBadge.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();
        const originX = badgeRect.left - stageRect.left + badgeRect.width / 2;
        const originY = badgeRect.top - stageRect.top + badgeRect.height / 2;

        const burst = document.createElement('div');
        burst.className = 'poof-burst';
        burst.style.left = `${originX}px`;
        burst.style.top = `${originY}px`;

        const puffs = [
          { tx: -46, ty: -24, size: 22, color: '#ffffff', dur: '0.52s' },
          { tx: -18, ty: -38, size: 16, color: '#fdf7de', dur: '0.48s' },
          { tx: 16, ty: -34, size: 20, color: '#dcf0e4', dur: '0.54s' },
          { tx: 48, ty: -18, size: 18, color: '#ffffff', dur: '0.5s' },
          { tx: 54, ty: 12, size: 14, color: '#f8e8ab', dur: '0.46s' },
          { tx: 22, ty: 32, size: 22, color: '#ffffff', dur: '0.55s' },
          { tx: -16, ty: 34, size: 17, color: '#dcf0e4', dur: '0.5s' },
          { tx: -50, ty: 14, size: 19, color: '#fdf7de', dur: '0.52s' },
          { tx: 0, ty: -4, size: 28, color: 'rgba(255, 255, 255, 0.92)', dur: '0.42s' },
        ];

        puffs.forEach((p) => {
          const puff = document.createElement('span');
          puff.className = 'poof-puff';
          puff.style.setProperty('--tx', `${p.tx}px`);
          puff.style.setProperty('--ty', `${p.ty}px`);
          puff.style.setProperty('--size', `${p.size}px`);
          puff.style.setProperty('--color', p.color);
          puff.style.setProperty('--dur', p.dur);
          burst.appendChild(puff);
        });

        stage.appendChild(burst);
        window.setTimeout(() => burst.remove(), 600);
      }

      portraitBadge.classList.add('is-poofing');
      window.setTimeout(() => {
        portraitBadge.hidden = true;
      }, 370);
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

  // 4. Individual Creations Spotlight Showcase + Lightbox
  const filterButtons = document.querySelectorAll('.filter-btn');
  const thumbButtons = Array.from(document.querySelectorAll('.thumb-btn'));
  const showcaseMediaBtn = document.getElementById('showcaseMediaBtn');
  const showcaseImage = document.getElementById('showcaseImage');
  const showcaseCounter = document.getElementById('showcaseCounter');
  const showcaseCategory = document.getElementById('showcaseCategory');
  const showcaseTitle = document.getElementById('showcaseTitle');
  const showcaseDesc = document.getElementById('showcaseDesc');
  const showcaseChips = document.getElementById('showcaseChips');
  const showcaseInquireLink = document.getElementById('showcaseInquireLink');
  const showcasePrev = document.getElementById('showcasePrev');
  const showcaseNext = document.getElementById('showcaseNext');

  const lightbox = document.getElementById('creationLightbox');
  const lbImg = document.getElementById('lightboxImage');
  const lbCategory = document.getElementById('lightboxCategory');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbDesc = document.getElementById('lightboxDesc');
  const lbOrderLink = document.getElementById('lightboxOrderLink');
  const lbClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');

  if (thumbButtons.length > 0 && showcaseImage) {
    let visibleThumbs = thumbButtons.slice();
    let currentIndex = 0;

    const padTwo = (n) => String(n).padStart(2, '0');

    const buildWhatsAppLink = (title) => {
      const text = encodeURIComponent(
        `Hi Chef Astha! I loved your "${title}" creation on your website and would like to inquire about ordering a custom cake.`
      );
      return `https://wa.me/918827811220?text=${text}`;
    };

    const syncLightbox = (thumb) => {
      if (!lightbox) return;
      lbImg.src = thumb.dataset.src || '';
      lbImg.alt = thumb.dataset.alt || '';
      lbCategory.textContent = thumb.dataset.categoryLabel || '';
      lbTitle.textContent = thumb.dataset.title || '';
      lbDesc.textContent = thumb.dataset.description || '';
      if (lbOrderLink) {
        lbOrderLink.href = buildWhatsAppLink(thumb.dataset.title || 'custom cake');
      }
    };

    const selectCreation = (index, animate = true) => {
      if (visibleThumbs.length === 0) return;
      currentIndex = (index + visibleThumbs.length) % visibleThumbs.length;
      const thumb = visibleThumbs[currentIndex];

      thumbButtons.forEach((btn) => {
        const isActive = btn === thumb;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      const applyContent = () => {
        showcaseImage.src = thumb.dataset.src || '';
        showcaseImage.alt = thumb.dataset.alt || '';
        showcaseImage.style.objectPosition = thumb.dataset.pos || 'center center';
        showcaseCounter.textContent = `${padTwo(currentIndex + 1)} / ${padTwo(visibleThumbs.length)}`;
        showcaseCategory.textContent = thumb.dataset.categoryLabel || '';
        showcaseTitle.textContent = thumb.dataset.title || '';
        showcaseDesc.textContent = thumb.dataset.description || '';

        if (showcaseChips) {
          const chips = (thumb.dataset.chips || '').split('|').filter(Boolean);
          showcaseChips.innerHTML = '';
          chips.forEach((chipText) => {
            const span = document.createElement('span');
            span.className = 'showcase-chip';
            span.textContent = chipText;
            showcaseChips.appendChild(span);
          });
        }

        if (showcaseInquireLink) {
          showcaseInquireLink.href = buildWhatsAppLink(thumb.dataset.title || 'custom cake');
        }

        if (lightbox && lightbox.classList.contains('is-open')) {
          syncLightbox(thumb);
        }
      };

      if (animate && showcaseMediaBtn) {
        showcaseMediaBtn.classList.add('is-switching');
        window.setTimeout(() => {
          applyContent();
          showcaseMediaBtn.classList.remove('is-switching');
        }, 120);
      } else {
        applyContent();
      }
    };

    // Thumbnail clicks
    thumbButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = visibleThumbs.indexOf(btn);
        if (idx >= 0) selectCreation(idx);
      });
    });

    // Prev / Next arrows
    if (showcasePrev) {
      showcasePrev.addEventListener('click', () => selectCreation(currentIndex - 1));
    }
    if (showcaseNext) {
      showcaseNext.addEventListener('click', () => selectCreation(currentIndex + 1));
    }

    // Touch swipe on showcase image
    if (showcaseMediaBtn) {
      let touchStartX = 0;
      showcaseMediaBtn.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.changedTouches[0].clientX;
        },
        { passive: true }
      );
      showcaseMediaBtn.addEventListener(
        'touchend',
        (e) => {
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            selectCreation(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
          }
        },
        { passive: true }
      );
    }

    // Category Filters
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.filter;
        filterButtons.forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-pressed', String(b === btn));
        });

        thumbButtons.forEach((thumb) => {
          const match = category === 'all' || thumb.dataset.category === category;
          thumb.classList.toggle('is-hidden', !match);
        });

        visibleThumbs = thumbButtons.filter((t) => !t.classList.contains('is-hidden'));
        selectCreation(0, true);
      });
    });

    // Lightbox open / close / keyboard
    if (lightbox && showcaseMediaBtn && lbClose) {
      const openLightbox = () => {
        const currentThumb = visibleThumbs[currentIndex];
        if (!currentThumb) return;
        syncLightbox(currentThumb);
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

      showcaseMediaBtn.addEventListener('click', openLightbox);
      lbClose.addEventListener('click', closeLightbox);
      if (lbPrev) lbPrev.addEventListener('click', () => selectCreation(currentIndex - 1, false));
      if (lbNext) lbNext.addEventListener('click', () => selectCreation(currentIndex + 1, false));

      lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
      });

      document.addEventListener('keydown', (event) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') selectCreation(currentIndex - 1, false);
        if (event.key === 'ArrowRight') selectCreation(currentIndex + 1, false);
      });
    }
  }

  // 5. Order Page Direct Email Submission (FormSubmit) + WhatsApp Option
  const inquiryForm = document.getElementById('directInquiryForm');
  if (inquiryForm) {
    const submitBtn = document.getElementById('submitOrderBtn');
    const whatsappBtn = document.getElementById('sendWhatsAppBtn');
    const statusBox = document.getElementById('orderFormStatus');

    const getFormValues = () => ({
      name: document.getElementById('custName').value.trim(),
      email: document.getElementById('custEmail').value.trim(),
      phone: document.getElementById('custPhone').value.trim(),
      date: document.getElementById('custDate').value,
      occasion: document.getElementById('custOccasion').value || 'Celebration Cake',
      servings: document.getElementById('custServings').value || 'Not decided yet',
      notes: document.getElementById('custNotes').value.trim(),
    });

    const buildWhatsAppMessage = () => {
      const v = getFormValues();
      const lines = [
        `Hi Chef Astha!`,
        `I'd love to inquire about a custom cake order.`,
        ``,
        `• Name: ${v.name || 'A future customer'}`,
        v.email ? `• Email: ${v.email}` : null,
        v.phone ? `• Phone: ${v.phone}` : null,
        `• Occasion / Style: ${v.occasion}`,
        `• Celebration Date: ${v.date || 'Flexible / To be discussed'}`,
        `• Approximate Servings: ${v.servings}`,
        v.notes ? `• Flavor / Design Notes: ${v.notes}` : null,
        ``,
        `Looking forward to hearing from you!`,
      ].filter((line) => line !== null);

      return lines.join('\n');
    };

    const showStatus = (type, message) => {
      if (!statusBox) return;
      statusBox.className = `form-status is-visible form-status--${type}`;
      statusBox.textContent = message;
    };

    inquiryForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!inquiryForm.reportValidity()) return;

      const v = getFormValues();
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Order Inquiry…';
      }

      if (statusBox) {
        statusBox.className = 'form-status';
        statusBox.textContent = '';
      }

      try {
        const payload = {
          'Customer Name': v.name,
          email: v.email,
          _replyto: v.email,
          'Phone / WhatsApp': v.phone,
          'Celebration Date': v.date,
          'Occasion / Cake Style': v.occasion,
          'Approximate Servings': v.servings,
          'Flavor & Design Notes': v.notes || 'None specified',
          _subject: `New Custom Cake Order Inquiry from ${v.name}`,
          _template: 'table',
        };

        const response = await fetch('https://formsubmit.co/ajax/asthashesh03@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && (data.success === 'true' || data.success === true)) {
          showStatus(
            'success',
            `Thank you, ${v.name}! Your cake order inquiry has been emailed to Chef Astha. She will get back to you soon at ${v.email}.`
          );
          inquiryForm.reset();
        } else {
          throw new Error(data.message || 'Unable to send right now.');
        }
      } catch (_err) {
        showStatus(
          'error',
          'Could not submit automatically right now (this requires opening the site over http/https with an internet connection). You can use the "Send via WhatsApp" button or email asthashesh03@gmail.com directly.'
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', () => {
        const url = `https://wa.me/918827811220?text=${encodeURIComponent(buildWhatsAppMessage())}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }
})();
