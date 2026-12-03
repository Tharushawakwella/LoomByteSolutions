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
    const lines = width < 680 ? 9 : 14;

    function drawSide(side) {
      for (let i = 0; i < lines; i++) {
        const spread = i * (width < 680 ? 4 : 7);
        const drift = Math.sin(time * 0.9 + i * 0.16) * (width < 680 ? 3 : 6);
        const nodeX = width * 0.16;
        const nodeY = height * (0.34 + i * 0.012);

        ctx.beginPath();
        if (side === 'left') {
          ctx.moveTo(-20 - spread * 0.2, -20 + spread);
          ctx.bezierCurveTo(
            width * 0.05 + drift,
            height * 0.08 + spread * 0.22,
            nodeX - 8 - spread * 0.08,
            height * 0.25 + spread * 0.32,
            nodeX + drift,
            nodeY
          );
          ctx.bezierCurveTo(
            nodeX - 14 - drift,
            height * 0.48 + spread * 0.08,
            width * 0.02,
            height * 0.78 + spread * 0.26,
            -20 - spread * 0.25,
            height + 30 + spread * 0.35
          );
        } else {
          ctx.moveTo(width + 20 + spread * 0.2, -20 + spread);
          ctx.bezierCurveTo(
            width * 0.95 - drift,
            height * 0.08 + spread * 0.22,
            width - nodeX + 8 + spread * 0.08,
            height * 0.25 + spread * 0.32,
            width - nodeX - drift,
            nodeY
          );
          ctx.bezierCurveTo(
            width - nodeX + 14 + drift,
            height * 0.48 + spread * 0.08,
            width * 0.98,
            height * 0.78 + spread * 0.26,
            width + 20 + spread * 0.25,
            height + 30 + spread * 0.35
          );
        }

        const opacity = 0.16 + i * 0.012;
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(255, 255, 255, ${opacity})`
          : `rgba(138, 142, 160, ${opacity * 0.78})`;
        ctx.lineWidth = i === 0 ? 0.8 : 0.55;
        ctx.stroke();
      }
    }

    drawSide('left');
    drawSide('right');

    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      const phase = time * 0.8 + i * 0.42;
      const yBase = height * (0.38 + i * 0.018);
      const amplitude = 18 + i * 2;

      for (let x = -20; x <= width + 20; x += 20) {
        const envelope = Math.sin((x / width) * Math.PI);
        const y =
          yBase +
          Math.sin(x * 0.008 + phase) * amplitude * envelope +
          Math.cos(x * 0.003 - phase * 0.7) * 8;

        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `rgba(190, 198, 220, ${0.025 + i * 0.004})`;
      ctx.lineWidth = 0.7;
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

// Contact form submission to tharushawakwella@gmail.com via FormSubmit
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
      const response = await fetch('https://formsubmit.co/ajax/tharushawakwella@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          service,
          message,
          _subject: `New LoomByte Inquiry: ${service} from ${name}`,
        }),
      });

      if (response.ok) {
        formStatus.textContent = `Thanks ${name}! Your message has been sent.`;
        formStatus.className = 'form-status success';
        contactForm.reset();
      } else {
        throw new Error('Failed to send');
      }
    } catch {
      formStatus.textContent = 'Could not send message. Please try again or message us on WhatsApp.';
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
