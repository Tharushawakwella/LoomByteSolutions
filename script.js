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

// Gentle snowfall overlay, disabled for reduced-motion preferences.
(function initSnowfall() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'snowfallCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    console.error('Snowfall canvas could not be initialized.');
    return;
  }

  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let snowflakes = [];

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const isDesktop = width > 680;
    const count = isDesktop
      ? Math.min(220, Math.max(150, Math.round(width / 7)))
      : Math.min(150, Math.max(60, Math.round(width / 9)));
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.3 + Math.random() * 2.2,
      speed: (isDesktop ? 1.1 : 0.8) + Math.random() * (isDesktop ? 1.8 : 1.5),
      drift: (Math.random() - 0.5) * 0.7,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.45 + Math.random() * 0.45,
    }));
  }

  function draw() {
    animationFrame = 0;
    if (document.hidden) return;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fdfdff';

    snowflakes.forEach((flake) => {
      flake.y += flake.speed;
      flake.x += flake.drift + Math.sin(flake.y * 0.012 + flake.phase) * 0.35;

      if (flake.y > height + flake.radius) {
        flake.y = -flake.radius;
        flake.x = Math.random() * width;
      }
      if (flake.x < -flake.radius) flake.x = width + flake.radius;
      else if (flake.x > width + flake.radius) flake.x = -flake.radius;

      ctx.globalAlpha = flake.opacity;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    animationFrame = window.requestAnimationFrame(draw);
  }

  function updateAnimation() {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(draw);
    }
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', updateAnimation);
  resize();
  updateAnimation();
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

// Promotional banner carousel
const commercialCarousel = document.querySelector('[data-commercial-carousel]');

if (commercialCarousel) {
  const slides = Array.from(commercialCarousel.querySelectorAll('.commercial-ad-slide'));

  if (slides.length > 1) {
    let activeIndex = slides.findIndex((slide) => slide.classList.contains('active'));
    let autoplayTimer;

    if (activeIndex < 0) activeIndex = 0;

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === activeIndex;
        slide.classList.toggle('active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
        slide.inert = !isActive;
      });
    }

    function stopAutoplay() {
      window.clearInterval(autoplayTimer);
      autoplayTimer = undefined;
    }

    function updateAutoplay() {
      const shouldPause = document.hidden ||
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

    commercialCarousel.addEventListener('pointerenter', stopAutoplay);
    commercialCarousel.addEventListener('pointerleave', updateAutoplay);
    commercialCarousel.addEventListener('focusin', stopAutoplay);
    commercialCarousel.addEventListener('focusout', (event) => {
      if (!event.relatedTarget || !commercialCarousel.contains(event.relatedTarget)) {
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
