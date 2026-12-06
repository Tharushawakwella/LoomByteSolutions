document.documentElement.classList.add('js');

(function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;
  const hideLoader = () => loader.classList.add('loaded');
  window.addEventListener('load', () => setTimeout(hideLoader, 250), { once: true });
  setTimeout(hideLoader, 2000);
})();

(function initMobilePackageModal() {
  const modal = document.getElementById('packageDetailModal');
  const body = document.getElementById('pkgModalBody');
  const closeBtn = document.getElementById('pkgModalClose');
  if (!modal || !body || !closeBtn) return;

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.package-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (window.innerWidth > 680) return;
      if (e.target.closest('a, button')) return;
      body.innerHTML = card.innerHTML;
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();

// Animate the ambient wave while the hero is visible and pause when the tab is hidden.
(function initWaveCanvas() {
  const canvas = document.getElementById('waveCanvas');
  const hero = document.getElementById('home');
  if (!canvas || !hero) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Background wave canvas could not be initialized.');
    return;
  }

  let width = 0;
  let height = 0;
  let time = 0;
  let animationFrame = 0;
  let heroVisible = false;

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function draw() {
    animationFrame = 0;
    if (document.hidden || !heroVisible) return;

    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, 'rgba(253, 253, 255, 0.14)');
      gradient.addColorStop(0.5, 'rgba(138, 142, 160, 0.12)');
      gradient.addColorStop(1, 'rgba(51, 53, 67, 0.25)');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.2;

      for (let x = 0; x <= width; x += 24) {
        const y = height * 0.5 +
          Math.sin(x * 0.0025 + time + i * 0.22) * (90 + i * 8) +
          Math.cos(x * 0.0012 - time * 0.6) * 40;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    time += 0.008;
    animationFrame = window.requestAnimationFrame(draw);
  }

  function updateAnimation() {
    if (document.hidden || !heroVisible) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(draw);
    }
  }

  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    updateAnimation();
  });

  heroObserver.observe(hero);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', updateAnimation);
  resize();
})();

// Keep a subtle snowfall effect visible across every page.
(function initSnowfallCanvas() {
  const canvas = document.getElementById('snowfallCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('Snowfall canvas could not be initialized.');
    return;
  }

  const flakes = [];
  let width = 0;
  let height = 0;
  let time = 0;
  let animationFrame = 0;

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const flakeCount = Math.min(90, Math.max(28, Math.round(width / 8)));
    flakes.length = 0;
    for (let index = 0; index < flakeCount; index += 1) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.8,
        speed: Math.random() * 0.9 + 0.45,
        drift: Math.random() * 0.6 - 0.3,
        phase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.45 + 0.35,
      });
    }
  }

  function draw() {
    animationFrame = 0;

    ctx.clearRect(0, 0, width, height);
    flakes.forEach((flake) => {
      flake.x += flake.drift + Math.sin(time + flake.phase) * 0.25;
      flake.y += flake.speed;

      if (flake.y > height + flake.radius) {
        flake.y = -flake.radius;
        flake.x = Math.random() * width;
      }
      if (flake.x < -flake.radius) flake.x = width + flake.radius;
      if (flake.x > width + flake.radius) flake.x = -flake.radius;

      ctx.globalAlpha = flake.opacity;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    time += 0.012;
    animationFrame = window.requestAnimationFrame(draw);
  }

  function updateAnimation() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  updateAnimation();
})();

// Mobile navigation toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

if (hamburger && navLinks) {
  hamburger.setAttribute('aria-controls', navLinks.id);

  function closeNavigation() {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open navigation menu');
    document.body.classList.remove('nav-open');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    document.body.classList.toggle('nav-open', isOpen);
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNavigation);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('open')) {
      closeNavigation();
      hamburger.focus();
    }
  });
}

// Portfolio category filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');

    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !matches);
    });
  });
});

// Scroll reveal animation
const revealElements = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealElements.forEach((el) => observer.observe(el));

// Promotional banner carousel
const commercialCarousel = document.querySelector('[data-commercial-carousel]');

if (commercialCarousel) {
  const slides = Array.from(commercialCarousel.querySelectorAll('.commercial-ad-slide'));
  const indicators = Array.from(commercialCarousel.querySelectorAll('[data-carousel-go]'));
  const previousButton = commercialCarousel.querySelector('[data-carousel-prev]');
  const nextButton = commercialCarousel.querySelector('[data-carousel-next]');
  const toggleButton = commercialCarousel.querySelector('[data-carousel-toggle]');
  const viewport = commercialCarousel.querySelector('.commercial-ad-viewport');

  if (slides.length > 1) {
    let activeIndex = slides.findIndex((slide) => slide.classList.contains('active'));
    let autoplayTimer;
    let userPaused = false;
    let pointerStartX = null;
    let ignoreNextSlideClick = false;

    if (activeIndex < 0) activeIndex = 0;

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === activeIndex;
        slide.classList.toggle('active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
        slide.inert = !isActive;
      });
      indicators.forEach((indicator, indicatorIndex) => {
        const isActive = indicatorIndex === activeIndex;
        indicator.classList.toggle('active', isActive);
        indicator.setAttribute('aria-current', String(isActive));
      });
    }

    function stopAutoplay() {
      window.clearInterval(autoplayTimer);
      autoplayTimer = undefined;
    }

    function updateAutoplay() {
      const shouldPause = userPaused ||
        document.hidden ||
        commercialCarousel.matches(':hover') ||
        commercialCarousel.contains(document.activeElement);
      if (shouldPause) {
        stopAutoplay();
      } else if (!autoplayTimer) {
        autoplayTimer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
      }
    }

    showSlide(activeIndex);
    updateAutoplay();

    previousButton?.addEventListener('click', () => {
      showSlide(activeIndex - 1);
      updateAutoplay();
    });
    nextButton?.addEventListener('click', () => {
      showSlide(activeIndex + 1);
      updateAutoplay();
    });
    indicators.forEach((indicator) => {
      indicator.addEventListener('click', () => {
        showSlide(Number(indicator.dataset.carouselGo));
        updateAutoplay();
      });
    });
    toggleButton?.addEventListener('click', () => {
      userPaused = !userPaused;
      toggleButton.textContent = userPaused ? 'Play' : 'Pause';
      toggleButton.setAttribute('aria-label', userPaused ? 'Play offer rotation' : 'Pause offer rotation');
      toggleButton.setAttribute('aria-pressed', String(userPaused));
      updateAutoplay();
    });

    commercialCarousel.addEventListener('pointerenter', updateAutoplay);
    commercialCarousel.addEventListener('pointerleave', updateAutoplay);
    commercialCarousel.addEventListener('focusin', updateAutoplay);
    commercialCarousel.addEventListener('focusout', (event) => {
      if (!event.relatedTarget || !commercialCarousel.contains(event.relatedTarget)) {
        window.setTimeout(updateAutoplay, 0);
      }
    });
    document.addEventListener('visibilitychange', updateAutoplay);

    viewport?.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') pointerStartX = event.clientX;
    });
    viewport?.addEventListener('pointerup', (event) => {
      if (pointerStartX === null) return;
      const distance = event.clientX - pointerStartX;
      pointerStartX = null;
      if (Math.abs(distance) < 48) return;
      ignoreNextSlideClick = true;
      showSlide(activeIndex + (distance < 0 ? 1 : -1));
      updateAutoplay();
      window.setTimeout(() => {
        ignoreNextSlideClick = false;
      }, 0);
    });
    viewport?.addEventListener('pointercancel', () => {
      pointerStartX = null;
    });
    viewport?.addEventListener('click', (event) => {
      if (ignoreNextSlideClick) {
        event.preventDefault();
        event.stopPropagation();
        ignoreNextSlideClick = false;
      }
    }, true);
  }
}

const whatsappFloat = document.querySelector('.whatsapp-float');
const contactSection = document.getElementById('contact');
if (whatsappFloat && contactSection) {
  const contactObserver = new IntersectionObserver(([entry]) => {
    whatsappFloat.classList.toggle('is-hidden', entry.isIntersecting);
  }, { threshold: 0.1 });
  contactObserver.observe(contactSection);
}

// Contact form submission to tharushawakwella@loombytesolutions.com via FormSubmit
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && formStatus) {
  const formFields = ['name', 'email', 'service', 'message']
    .map((fieldName) => contactForm.querySelector(`[name="${fieldName}"]`))
    .filter(Boolean);

  function clearFieldError(field) {
    field.removeAttribute('aria-invalid');
    const error = document.getElementById(`${field.id}Error`);
    if (error) error.textContent = '';
  }

  function validateField(field) {
    clearFieldError(field);
    let message = '';
    if (field.validity.valueMissing || !field.value.trim()) {
      message = 'Please complete this field.';
    } else if (field.type === 'email' && (field.validity.typeMismatch || !field.checkValidity())) {
      message = 'Enter a valid email address.';
    }

    if (message) {
      field.setAttribute('aria-invalid', 'true');
      const error = document.getElementById(`${field.id}Error`);
      if (error) error.textContent = message;
    }
    return !message;
  }

  formFields.forEach((field) => {
    field.addEventListener('input', () => clearFieldError(field));
    field.addEventListener('change', () => clearFieldError(field));
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const invalidFields = formFields.filter((field) => !validateField(field));
    if (!contactForm.checkValidity() || invalidFields.length) {
      formStatus.textContent = 'Please correct the highlighted fields before sending your request.';
      formStatus.className = 'form-status error';
      (invalidFields[0] || formFields.find((field) => !field.checkValidity()))?.focus();
      return;
    }

    const name = contactForm.querySelector('[name="name"]').value.trim();
    const email = contactForm.querySelector('[name="email"]').value.trim();
    const phone = contactForm.querySelector('[name="phone"]').value.trim();
    const service = contactForm.querySelector('[name="service"]').value;
    const message = contactForm.querySelector('[name="message"]').value.trim();
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton ? submitButton.textContent : '';

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending request...';
    }
    formStatus.textContent = 'Sending your request...';
    formStatus.className = 'form-status';

    try {
      const response = await fetch('https://formsubmit.co/ajax/tharushawakwella@loombytesolutions.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          _replyto: email,
          _url: 'https://loombytesolutions.com/',
          service,
          message,
          _subject: `New LoomByte Inquiry: ${service} from ${name}`,
        }),
      });

      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        throw new Error('Form service rejected the request.');
      }

      formStatus.textContent = `Thank you, ${name}. Your request has been submitted.`;
      formStatus.className = 'form-status success';
      contactForm.reset();
      formFields.forEach(clearFieldError);
    } catch (error) {
      console.error('Contact form submission failed:', error);
      formStatus.className = 'form-status error';
      formStatus.innerHTML = 'We could not submit your request. Your entries are still here. Please try again or contact us on <a href="https://wa.me/94712065240" target="_blank" rel="noopener noreferrer">WhatsApp</a>.';
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    }
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
