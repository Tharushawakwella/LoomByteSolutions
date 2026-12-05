// Dynamic flowing wave background echoing the LoomByte Solutions banner
(function initWaveCanvas() {
  const canvas = document.getElementById('waveCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width, height, time = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const lines = 12;

    for (let i = 0; i < lines; i++) {
      ctx.beginPath();
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, 'rgba(253, 253, 255, 0.14)');
      grad.addColorStop(0.5, 'rgba(138, 142, 160, 0.12)');
      grad.addColorStop(1, 'rgba(51, 53, 67, 0.25)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.2;

      for (let x = 0; x <= width; x += 24) {
        const y =
          height * 0.5 +
          Math.sin(x * 0.0025 + time + i * 0.22) * (90 + i * 8) +
          Math.cos(x * 0.0012 - time * 0.6) * 40;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    time += 0.008;
    requestAnimationFrame(draw);
  }

  draw();
})();

// Mobile navigation toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

// Portfolio category filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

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

// Special-offer post carousel
const servicePostCarousel = document.querySelector('[data-service-post-carousel]');

if (servicePostCarousel) {
  const track = servicePostCarousel.querySelector('.service-posts-track');
  const viewport = servicePostCarousel.querySelector('.service-posts-viewport');
  const previousButton = servicePostCarousel.querySelector('[data-carousel-previous]');
  const nextButton = servicePostCarousel.querySelector('[data-carousel-next]');
  const toggleButton = servicePostCarousel.querySelector('[data-carousel-toggle]');
  const indicators = Array.from(servicePostCarousel.querySelectorAll('[data-carousel-indicator]'));
  const slides = track ? Array.from(track.querySelectorAll('.service-post-slide')) : [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (track && viewport && previousButton && nextButton && toggleButton && slides.length > 1) {
    const lastClone = slides[slides.length - 1].cloneNode(true);
    const firstClone = slides[0].cloneNode(true);
    [lastClone, firstClone].forEach((clone) => {
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
    });
    track.insertBefore(lastClone, slides[0]);
    track.appendChild(firstClone);

    let activeIndex = 1;
    let autoplayTimer;
    let userPaused = reducedMotion;

    function updateCarousel() {
      Array.from(track.children).forEach((slide, index) => {
        const isActive = index === activeIndex;
        slide.setAttribute('aria-hidden', String(!isActive));
        slide.inert = !isActive;
      });

      const indicatorIndex = (activeIndex - 1 + slides.length) % slides.length;
      indicators.forEach((indicator, index) => {
        const isActive = index === indicatorIndex;
        indicator.classList.toggle('active', isActive);
        indicator.setAttribute('aria-pressed', String(isActive));
      });
    }

    function moveTo(index) {
      if (index < 0) index = slides.length;
      else if (index > slides.length + 1) index = 1;
      activeIndex = index;
      track.style.transform = `translateX(-${activeIndex * viewport.clientWidth}px)`;
      updateCarousel();
    }

    function repositionWithoutAnimation() {
      track.style.transition = 'none';
      track.style.transform = `translateX(-${activeIndex * viewport.clientWidth}px)`;
      track.getBoundingClientRect();
      track.style.transition = '';
    }

    function stopAutoplay() {
      window.clearInterval(autoplayTimer);
      autoplayTimer = undefined;
    }

    function startAutoplay() {
      if (reducedMotion || userPaused || autoplayTimer || document.hidden) return;
      autoplayTimer = window.setInterval(() => moveTo(activeIndex + 1), 5000);
    }

    function updateAutoplay() {
      const shouldPause = userPaused || document.hidden ||
        servicePostCarousel.matches(':hover') ||
        servicePostCarousel.contains(document.activeElement);
      if (shouldPause) stopAutoplay();
      else startAutoplay();
    }

    moveTo(activeIndex);
    toggleButton.hidden = reducedMotion;
    updateAutoplay();

    previousButton.addEventListener('click', () => moveTo(activeIndex - 1));
    nextButton.addEventListener('click', () => moveTo(activeIndex + 1));
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => moveTo(index + 1));
    });

    toggleButton.textContent = userPaused ? 'Play' : 'Pause';
    toggleButton.setAttribute('aria-label', userPaused ? 'Resume automatic slide rotation' : 'Pause automatic slide rotation');
    toggleButton.addEventListener('click', () => {
      userPaused = !userPaused;
      toggleButton.textContent = userPaused ? 'Play' : 'Pause';
      toggleButton.setAttribute('aria-label', userPaused ? 'Resume automatic slide rotation' : 'Pause automatic slide rotation');
      updateAutoplay();
    });

    track.addEventListener('transitionend', (event) => {
      if (event.target !== track || event.propertyName !== 'transform') return;

      if (activeIndex <= 0 || activeIndex >= slides.length + 1) {
        activeIndex = activeIndex <= 0 ? slides.length : 1;
        track.style.transition = 'none';
        track.style.transform = `translateX(-${activeIndex * viewport.clientWidth}px)`;
        updateCarousel();
        track.getBoundingClientRect();
        track.style.transition = '';
      }
    });

    window.addEventListener('resize', repositionWithoutAnimation);
    servicePostCarousel.addEventListener('pointerenter', stopAutoplay);
    servicePostCarousel.addEventListener('pointerleave', updateAutoplay);
    servicePostCarousel.addEventListener('focusin', stopAutoplay);
    servicePostCarousel.addEventListener('focusout', (event) => {
      if (!event.relatedTarget || !servicePostCarousel.contains(event.relatedTarget)) {
        window.setTimeout(updateAutoplay, 0);
      }
    });
    document.addEventListener('visibilitychange', updateAutoplay);
  }
}

// Contact form submission to tharushawakwella@loombytesolutions.com via FormSubmit
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const service = contactForm.service.value;
    const message = contactForm.message.value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = 'Please fill in all required fields.';
      formStatus.className = 'form-status error';
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    formStatus.textContent = 'Sending message...';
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
          _replyto: email,
          _url: 'https://loombytesolutions.com/',
          service,
          message,
          _subject: `New LoomByte Inquiry: ${service} from ${name}`,
        }),
      });

      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) {
        throw new Error(result.message || `Form service returned HTTP ${response.status}.`);
      }

      formStatus.textContent = `Thanks ${name}! Your message has been sent.`;
      formStatus.className = 'form-status success';
      contactForm.reset();
    } catch (error) {
      console.error('Contact form submission failed:', error);
      const reason = error instanceof Error ? ` ${error.message}` : '';
      formStatus.textContent = `Could not send message.${reason} Please try again or message us on WhatsApp.`;
      formStatus.className = 'form-status error';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
