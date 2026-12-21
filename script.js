/* ==========================================================================
   PROJECT: FOREVER WITH TRAPTI — BY KANAK
   Interactive Experience, Animations & Optional Web Audio Melody
   Zero External Dependencies • Respects Reduced Motion
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     OPTIONAL CUSTOM AUDIO
     To use your own licensed audio file, place it in assets/ (e.g.
     "assets/our-song.mp3") and set CUSTOM_AUDIO_SRC below. Leave empty to
     use the built-in original soft piano & music-box melody synthesized
     locally with the Web Audio API (no downloads, works completely offline).
     ------------------------------------------------------------------------ */
  const CUSTOM_AUDIO_SRC = '';

  /* ------------------------------------------------------------------------
     ORIGINAL ROMANTIC MESSAGES (10 messages — never repeats back-to-back)
     ------------------------------------------------------------------------ */
  const ROMANTIC_MESSAGES = [
    'You have a way of making my heart feel completely at home without even saying a word.',
    'If happiness had a sound, I am pretty sure it would sound just like your laughter.',
    'Out of all the places in the world, my favorite place will always be wherever you are smiling.',
    'Thank you for turning simple days into memories I never want to forget.',
    'Every time I think of something good in my life, your name is somehow right at the center of it.',
    'You are the calm in my noisy moments and the sparkle in my brightest ones.',
    'I still smile at little things simply because they remind me of you.',
    'No matter how many chapters come next, I am endlessly grateful that you are part of my story.',
    'The best kind of magic is real — and to me, it looks a lot like having you in my life.',
    'Here is to every smile we have shared and every quiet, unforgettable moment still waiting ahead.',
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallScreen = () => window.innerWidth < 640;

  /* ------------------------------------------------------------------------
     DOM REFERENCES
     ------------------------------------------------------------------------ */
  const body = document.body;
  const openingScreen = document.getElementById('openingScreen');
  const openingHeart = document.getElementById('openingHeart');
  const openSurpriseBtn = document.getElementById('openSurpriseBtn');
  const heroHeading = document.getElementById('heroHeading');
  const heroRose = document.querySelector('.css-rose--hero');
  const finalRose = document.querySelector('.css-rose--final');
  const finalCard = document.getElementById('finalCard');

  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const particleCanvas = document.getElementById('particleCanvas');
  const petalLayer = document.getElementById('petalLayer');
  const finalPetals = document.getElementById('finalPetals');
  const burstLayer = document.getElementById('burstLayer');

  const envelopeStage = document.getElementById('envelopeStage');
  const envelopeBtn = document.getElementById('envelopeBtn');
  const envelopeHint = document.getElementById('envelopeHint');
  const envelopePrompt = document.getElementById('envelopePrompt');
  const letterPaper = document.getElementById('letterPaper');
  const foldLetterBtn = document.getElementById('foldLetterBtn');
  const waxSeal = document.getElementById('waxSeal');

  const specialCards = Array.from(document.querySelectorAll('.special-card'));
  const toggleAllCardsBtn = document.getElementById('toggleAllCardsBtn');

  const loveTimeline = document.getElementById('loveTimeline');
  const timelineFill = document.getElementById('timelineFill');

  const interactiveHeart = document.getElementById('interactiveHeart');
  const tapHeartBtn = document.getElementById('tapHeartBtn');
  const heartAura = document.getElementById('heartAura');
  const surpriseMessageText = document.getElementById('surpriseMessageText');
  const surpriseCounter = document.getElementById('surpriseCounter');

  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const replayBtn = document.getElementById('replayBtn');

  /* ------------------------------------------------------------------------
     INITIAL ACCESSIBILITY STATE
     ------------------------------------------------------------------------ */
  if (foldLetterBtn) {
    foldLetterBtn.setAttribute('tabindex', '-1');
  }

  /* ------------------------------------------------------------------------
     1. AMBIENT PARTICLE & MICRO-HEART CANVAS
     ------------------------------------------------------------------------ */
  const particleEngine = (() => {
    if (!particleCanvas || prefersReducedMotion) {
      return { intensify: () => {}, reset: () => {} };
    }

    const ctx = particleCanvas.getContext('2d');
    if (!ctx) return { intensify: () => {}, reset: () => {} };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];
    let rafId = null;
    let isRunning = false;
    let intensified = false;

    const palette = [
      'rgba(255, 240, 243,',
      'rgba(255, 179, 198,',
      'rgba(241, 212, 180,',
      'rgba(255, 92, 138,',
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      particleCanvas.width = Math.round(width * dpr);
      particleCanvas.height = Math.round(height * dpr);
      particleCanvas.style.width = `${width}px`;
      particleCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(randomY = true) {
      const isHeart = Math.random() < 0.2;
      const baseColor = palette[Math.floor(Math.random() * palette.length)];
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 16,
        vx: (Math.random() - 0.5) * 0.24,
        vy: -(0.14 + Math.random() * (intensified ? 0.42 : 0.26)),
        size: isHeart ? 3.4 + Math.random() * 4.2 : 1.0 + Math.random() * 2.2,
        alpha: 0.16 + Math.random() * (intensified ? 0.48 : 0.34),
        twinkleSpeed: 0.012 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        color: baseColor,
        isHeart,
      };
    }

    function targetCount() {
      if (isSmallScreen()) return intensified ? 38 : 22;
      return intensified ? 68 : 40;
    }

    function syncCount() {
      const desired = targetCount();
      while (particles.length < desired) {
        particles.push(createParticle(true));
      }
      if (particles.length > desired) {
        particles.length = desired;
      }
    }

    function drawMiniHeart(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y - s * 0.1, x - s, y - s * 0.1, x - s, y + s * 0.45);
      ctx.bezierCurveTo(x - s, y + s * 0.95, x, y + s * 1.25, x, y + s * 1.5);
      ctx.bezierCurveTo(x, y + s * 1.25, x + s, y + s * 0.95, x + s, y + s * 0.45);
      ctx.bezierCurveTo(x + s, y - s * 0.1, x, y - s * 0.1, x, y + s * 0.3);
      ctx.closePath();
      ctx.fill();
    }

    function tick() {
      if (!isRunning) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += p.twinkleSpeed;
        p.x += p.vx + Math.sin(p.phase * 0.7) * 0.12;
        p.y += p.vy;

        if (p.y < -20) {
          particles[i] = createParticle(false);
          continue;
        }
        if (p.x < -20) p.x = width + 15;
        if (p.x > width + 20) p.x = -15;

        const pulse = 0.65 + 0.35 * Math.sin(p.phase);
        const alpha = Math.min(0.85, p.alpha * pulse);
        ctx.fillStyle = `${p.color} ${alpha.toFixed(3)})`;

        if (p.isHeart) {
          drawMiniHeart(p.x, p.y, p.size * 0.68);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (isRunning) return;
      isRunning = true;
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      isRunning = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        syncCount();
      }, 180);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    resize();
    syncCount();
    start();

    return {
      intensify() {
        intensified = true;
        syncCount();
      },
      reset() {
        intensified = false;
        syncCount();
      },
    };
  })();

  /* ------------------------------------------------------------------------
     2. ANIMATED ROSE PETALS & FINAL RISING HEARTS
     ------------------------------------------------------------------------ */
  function initPetals() {
    if (prefersReducedMotion) return;

    if (petalLayer) {
      const count = isSmallScreen() ? 9 : 14;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i += 1) {
        const petal = document.createElement('span');
        petal.className = i % 3 === 0 ? 'floating-petal floating-petal--soft' : 'floating-petal';
        const left = (i / count) * 96 + Math.random() * 6;
        const size = 12 + Math.random() * 12;
        const dur = 12 + Math.random() * 10;
        const delay = -Math.random() * dur;
        const drift = (Math.random() - 0.5) * 140;
        const opacity = 0.25 + Math.random() * 0.34;
        petal.style.left = `${left.toFixed(2)}%`;
        petal.style.setProperty('--size', `${size.toFixed(1)}px`);
        petal.style.setProperty('--dur', `${dur.toFixed(2)}s`);
        petal.style.setProperty('--delay', `${delay.toFixed(2)}s`);
        petal.style.setProperty('--drift', `${drift.toFixed(1)}px`);
        petal.style.setProperty('--opacity', opacity.toFixed(2));
        frag.appendChild(petal);
      }
      petalLayer.appendChild(frag);
    }

    if (finalPetals) {
      const count = isSmallScreen() ? 10 : 16;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i += 1) {
        const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        heart.setAttribute('viewBox', '0 0 64 64');
        heart.classList.add('final-floating-heart');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#icon-heart');
        const fills = ['#FFB3C6', '#FF5C8A', '#D4A373', '#FFF0F3'];
        use.setAttribute('fill', fills[i % fills.length]);
        heart.appendChild(use);

        const size = 12 + Math.random() * 18;
        const dur = 9 + Math.random() * 9;
        const delay = -Math.random() * dur;
        const drift = (Math.random() - 0.5) * 90;
        heart.style.width = `${size.toFixed(0)}px`;
        heart.style.height = `${size.toFixed(0)}px`;
        heart.style.left = `${(Math.random() * 94 + 3).toFixed(2)}%`;
        heart.style.setProperty('--dur', `${dur.toFixed(2)}s`);
        heart.style.setProperty('--delay', `${delay.toFixed(2)}s`);
        heart.style.setProperty('--drift', `${drift.toFixed(1)}px`);
        heart.style.setProperty('--opacity', (0.2 + Math.random() * 0.35).toFixed(2));
        frag.appendChild(heart);
      }
      finalPetals.appendChild(frag);
    }
  }

  /* ------------------------------------------------------------------------
     3. PARTICLE & MINI-HEART BURST HELPER
     ------------------------------------------------------------------------ */
  function spawnBurst(originX, originY, options = {}) {
    if (!burstLayer || prefersReducedMotion) return;

    const count = options.count ?? 18;
    const minDist = options.minDist ?? 68;
    const maxDist = options.maxDist ?? 175;
    const withRing = options.ring !== false;
    const colors = options.colors ?? ['#FF5C8A', '#FFB3C6', '#C9184A', '#F1D4B4', '#FFF0F3'];

    if (withRing) {
      const ring = document.createElement('span');
      ring.className = 'burst-ring';
      ring.style.left = `${originX}px`;
      ring.style.top = `${originY}px`;
      burstLayer.appendChild(ring);

      if (typeof ring.animate === 'function') {
        const anim = ring.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.8)', opacity: 0.9 },
            { transform: `translate(-50%, -50%) scale(${options.ringScale ?? 10})`, opacity: 0 },
          ],
          { duration: options.ringDuration ?? 760, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => ring.remove();
      } else {
        window.setTimeout(() => ring.remove(), 800);
      }
    }

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.38;
      const dist = minDist + Math.random() * (maxDist - minDist);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - (18 + Math.random() * 28);
      const size = 12 + Math.random() * 14;
      const isSparkle = i % 4 === 0;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const rotation = (Math.random() - 0.5) * 70;
      const duration = 780 + Math.random() * 520;

      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', isSparkle ? '0 0 24 24' : '0 0 64 64');
      el.classList.add('burst-particle');
      el.style.width = `${size.toFixed(0)}px`;
      el.style.height = `${size.toFixed(0)}px`;
      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      el.style.filter = `drop-shadow(0 0 6px ${color})`;

      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', isSparkle ? '#icon-sparkle' : '#icon-heart');
      use.setAttribute('fill', color);
      el.appendChild(use);
      burstLayer.appendChild(el);

      if (typeof el.animate === 'function') {
        const anim = el.animate(
          [
            {
              transform: 'translate(-50%, -50%) scale(0.35) rotate(0deg)',
              opacity: 1,
            },
            {
              transform: `translate(calc(-50% + ${(dx * 0.65).toFixed(1)}px), calc(-50% + ${(dy * 0.65).toFixed(1)}px)) scale(1.1) rotate(${(rotation * 0.6).toFixed(1)}deg)`,
              opacity: 0.95,
              offset: 0.52,
            },
            {
              transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${(dy + 26).toFixed(1)}px)) scale(0.45) rotate(${rotation.toFixed(1)}deg)`,
              opacity: 0,
            },
          ],
          {
            duration,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          }
        );
        anim.onfinish = () => el.remove();
      } else {
        window.setTimeout(() => el.remove(), duration);
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. OPENING EXPERIENCE
     ------------------------------------------------------------------------ */
  let isTransitioning = false;
  let heroBloomTimer = null;
  let finalBloomTimer = null;
  let finalObserver = null;

  function openSurprise() {
    if (isTransitioning || !openingScreen) return;
    isTransitioning = true;

    const target = openingHeart || openSurpriseBtn;
    const rect = target ? target.getBoundingClientRect() : null;
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    spawnBurst(cx, cy, {
      count: isSmallScreen() ? 22 : 30,
      minDist: 90,
      maxDist: Math.min(window.innerWidth * 0.45, 290),
      ringScale: 16,
      ringDuration: 920,
    });

    particleEngine.intensify();
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (prefersReducedMotion) {
      openingScreen.classList.add('is-hidden');
      body.classList.remove('is-locked');
      body.classList.add('is-entered');
      if (heroRose) heroRose.classList.add('is-bloomed');
      if (heroHeading) heroHeading.focus({ preventScroll: true });
      isTransitioning = false;
      return;
    }

    openingScreen.classList.add('is-opening');

    window.setTimeout(() => {
      openingScreen.classList.add('is-hidden');
      body.classList.remove('is-locked');
      body.classList.add('is-entered');
      if (heroRose) {
        window.clearTimeout(heroBloomTimer);
        heroBloomTimer = window.setTimeout(() => heroRose.classList.add('is-bloomed'), 240);
      }
      if (heroHeading) {
        heroHeading.focus({ preventScroll: true });
      }
      isTransitioning = false;
    }, 640);
  }

  if (openSurpriseBtn) {
    openSurpriseBtn.addEventListener('click', openSurprise);
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE LOVE LETTER ENVELOPE
     ------------------------------------------------------------------------ */
  let envelopeOpen = false;

  function setEnvelopeState(open, shouldFocusFold = false) {
    envelopeOpen = open;
    if (!envelopeStage || !envelopeBtn || !letterPaper) return;

    envelopeStage.classList.toggle('is-open', open);
    envelopeBtn.setAttribute('aria-expanded', String(open));
    letterPaper.setAttribute('aria-hidden', String(!open));

    if (foldLetterBtn) {
      foldLetterBtn.setAttribute('tabindex', open ? '0' : '-1');
    }

    if (envelopeHint) {
      envelopeHint.textContent = open
        ? 'Read slowly — every word was written with you in mind.'
        : 'Tap the envelope to break the seal and read what’s inside.';
    }

    if (envelopePrompt) {
      envelopePrompt.textContent = open ? 'Tap to fold' : 'Tap to open';
    }

    if (open) {
      if (waxSeal) {
        const r = waxSeal.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, {
          count: 14,
          minDist: 42,
          maxDist: 118,
          ringScale: 6,
          ringDuration: 620,
          colors: ['#FFB3C6', '#F1D4B4', '#C9184A', '#FFF0F3'],
        });
      }
      window.setTimeout(() => {
        letterPaper.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
        if (shouldFocusFold && foldLetterBtn) {
          foldLetterBtn.focus({ preventScroll: true });
        }
      }, 420);
    }
  }

  if (envelopeBtn) {
    envelopeBtn.addEventListener('click', () => {
      setEnvelopeState(!envelopeOpen);
    });
  }

  if (foldLetterBtn) {
    foldLetterBtn.addEventListener('click', () => {
      setEnvelopeState(false);
      if (envelopeBtn) {
        window.setTimeout(() => {
          envelopeBtn.focus({ preventScroll: true });
          envelopeStage.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        }, 200);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. WHY YOU ARE SPECIAL — 6 INTERACTIVE GLASSMORPHISM CARDS
     ------------------------------------------------------------------------ */
  function syncToggleAllLabel() {
    if (!toggleAllCardsBtn) return;
    const allOpen = specialCards.every((card) => card.classList.contains('is-open'));
    toggleAllCardsBtn.textContent = allOpen ? 'Fold All Notes ↑' : 'Reveal All Notes ✨';
  }

  function setCardState(card, open) {
    card.classList.toggle('is-open', open);
    card.setAttribute('aria-expanded', String(open));
    const cue = card.querySelector('.special-card__cue');
    if (cue) {
      cue.textContent = open ? 'Tap to close' : 'Tap to reveal';
    }
  }

  specialCards.forEach((card) => {
    card.addEventListener('click', () => {
      const next = !card.classList.contains('is-open');
      setCardState(card, next);
      syncToggleAllLabel();
    });

    card.addEventListener('pointermove', (event) => {
      if (prefersReducedMotion || event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x.toFixed(1)}%`);
      card.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  });

  if (toggleAllCardsBtn) {
    toggleAllCardsBtn.addEventListener('click', () => {
      const allOpen = specialCards.every((card) => card.classList.contains('is-open'));
      specialCards.forEach((card) => setCardState(card, !allOpen));
      syncToggleAllLabel();
    });
  }

  /* ------------------------------------------------------------------------
     7. INTERSECTION OBSERVER & SCROLL PROGRESS / TIMELINE RAIL
     ------------------------------------------------------------------------ */
  const revealTargets = Array.from(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    if (finalCard) {
      finalObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              finalCard.classList.add('is-revealed');
              if (finalRose) {
                window.clearTimeout(finalBloomTimer);
                finalBloomTimer = window.setTimeout(() => finalRose.classList.add('is-bloomed'), 520);
              }
              finalObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2 }
      );
      finalObserver.observe(finalCard);
    }
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
    if (finalCard) finalCard.classList.add('is-revealed');
    if (finalRose) finalRose.classList.add('is-bloomed');
  }

  let scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollTop = window.scrollY || window.pageYOffset || 0;

    if (scrollProgressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (loveTimeline && timelineFill) {
      const rect = loveTimeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.72;
      const progress = (triggerY - rect.top) / rect.height;
      const clamped = Math.min(1, Math.max(0, progress));
      timelineFill.style.transform = `scaleY(${clamped.toFixed(3)})`;
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );

  updateScrollEffects();

  /* ------------------------------------------------------------------------
     8. INTERACTIVE HEART SURPRISE (SHUFFLED NON-REPEATING MESSAGES)
     ------------------------------------------------------------------------ */
  let messageDeck = [];
  let deckCursor = 0;
  let lastShownIndex = -1;
  let totalTaps = 0;
  let swapTimer = null;

  function refillDeck() {
    messageDeck = ROMANTIC_MESSAGES.map((_, idx) => idx);
    for (let i = messageDeck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [messageDeck[i], messageDeck[j]] = [messageDeck[j], messageDeck[i]];
    }
    // Guarantee the first note of a new cycle never matches the previous note
    if (messageDeck.length > 1 && messageDeck[0] === lastShownIndex) {
      const swapWith = 1 + Math.floor(Math.random() * (messageDeck.length - 1));
      [messageDeck[0], messageDeck[swapWith]] = [messageDeck[swapWith], messageDeck[0]];
    }
    deckCursor = 0;
  }

  function nextUniqueMessage() {
    if (deckCursor >= messageDeck.length) {
      refillDeck();
    }
    const idx = messageDeck[deckCursor];
    deckCursor += 1;
    lastShownIndex = idx;
    return { text: ROMANTIC_MESSAGES[idx], cyclePosition: deckCursor };
  }

  function triggerHeartSurprise() {
    if (interactiveHeart) {
      interactiveHeart.classList.remove('is-beating');
      void interactiveHeart.offsetWidth; // restart keyframe cleanly
      interactiveHeart.classList.add('is-beating');

      const rect = interactiveHeart.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
        count: isSmallScreen() ? 16 : 22,
        minDist: 75,
        maxDist: 195,
        ringScale: 9.5,
      });
    }

    if (heartAura) {
      heartAura.classList.add('is-pulsing');
      window.setTimeout(() => heartAura.classList.remove('is-pulsing'), 460);
    }

    const { text, cyclePosition } = nextUniqueMessage();
    totalTaps += 1;

    if (surpriseMessageText) {
      window.clearTimeout(swapTimer);
      surpriseMessageText.classList.add('is-swapping');
      swapTimer = window.setTimeout(() => {
        surpriseMessageText.textContent = text;
        surpriseMessageText.classList.remove('is-swapping');
      }, prefersReducedMotion ? 10 : 180);
    }

    if (surpriseCounter) {
      surpriseCounter.hidden = false;
      surpriseCounter.textContent =
        totalTaps <= ROMANTIC_MESSAGES.length
          ? `Note ${cyclePosition} of ${ROMANTIC_MESSAGES.length}`
          : `Note ${cyclePosition} of ${ROMANTIC_MESSAGES.length} • Keep exploring`;
    }
  }

  if (interactiveHeart) {
    interactiveHeart.addEventListener('click', triggerHeartSurprise);
  }
  if (tapHeartBtn) {
    tapHeartBtn.addEventListener('click', triggerHeartSurprise);
  }

  /* ------------------------------------------------------------------------
     9. OPTIONAL MUSIC TOGGLE (OFF BY DEFAULT • NEVER AUTOPLAYS)
        Uses an original warm Web Audio melody (or CUSTOM_AUDIO_SRC if set)
     ------------------------------------------------------------------------ */
  const musicEngine = (() => {
    let isPlaying = false;
    let customAudio = null;
    let audioCtx = null;
    let masterGain = null;
    let stepTimer = null;
    let stepIndex = 0;

    // Gentle romantic F-major arpeggio + delicate upper melody (in Hz)
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 349.23], // Dm7
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [130.81, 196.0, 261.63, 329.63], // Cadd9
    ];

    const melody = [
      523.25, 0, 659.25, 587.33, 523.25, 0, 440.0, 0,
      587.33, 0, 698.46, 659.25, 523.25, 0, 440.0, 0,
      466.16, 0, 587.33, 523.25, 440.0, 0, 349.23, 0,
      523.25, 0, 587.33, 523.25, 392.0, 0, 0, 0,
    ];

    function playTone(freq, startTime, duration, volume, type = 'sine') {
      if (!audioCtx || !masterGain || freq <= 0) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(type === 'triangle' ? 1150 : 1900, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    }

    function ensureAudioGraph() {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return false;
      if (!audioCtx) {
        audioCtx = new AudioContextCtor();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);

        // Soft dreamy slap-delay feedback loop for music-box warmth
        const delay = audioCtx.createDelay(1.0);
        delay.delayTime.setValueAtTime(0.42, audioCtx.currentTime);
        const delayFeedback = audioCtx.createGain();
        delayFeedback.gain.setValueAtTime(0.28, audioCtx.currentTime);
        const delayFilter = audioCtx.createBiquadFilter();
        delayFilter.type = 'lowpass';
        delayFilter.frequency.setValueAtTime(1250, audioCtx.currentTime);

        masterGain.connect(audioCtx.destination);
        masterGain.connect(delay);
        delay.connect(delayFilter);
        delayFilter.connect(delayFeedback);
        delayFeedback.connect(delay);
        delayFilter.connect(audioCtx.destination);
      }
      return true;
    }

    function scheduleStep() {
      if (!isPlaying || !audioCtx) return;
      const now = audioCtx.currentTime + 0.04;
      const chordIdx = Math.floor(stepIndex / 8) % chords.length;
      const localBeat = stepIndex % 8;
      const chord = chords[chordIdx];

      // Soft warm felt-pad bass note on beat 1
      if (localBeat === 0) {
        playTone(chord[0], now, 3.6, 0.055, 'triangle');
      }
      // Gentle harp-like broken chord arpeggio
      const arpNote = chord[localBeat % chord.length];
      playTone(arpNote, now, 1.9, 0.028, 'sine');

      // Delicate music-box upper melody
      const melNote = melody[stepIndex % melody.length];
      if (melNote > 0) {
        playTone(melNote, now + 0.02, 2.2, 0.032, 'sine');
      }

      stepIndex = (stepIndex + 1) % melody.length;
    }

    function updateUI() {
      if (!musicToggle) return;
      musicToggle.classList.toggle('is-playing', isPlaying);
      musicToggle.setAttribute('aria-pressed', String(isPlaying));
      musicToggle.setAttribute('aria-label', isPlaying ? 'Pause background melody' : 'Play gentle background melody');
      if (musicLabel) {
        musicLabel.textContent = isPlaying ? 'Music On' : 'Music Off';
      }
    }

    async function toggle() {
      if (CUSTOM_AUDIO_SRC) {
        if (!customAudio) {
          customAudio = new Audio(CUSTOM_AUDIO_SRC);
          customAudio.loop = true;
          customAudio.volume = 0.5;
        }
        if (isPlaying) {
          customAudio.pause();
          isPlaying = false;
        } else {
          try {
            await customAudio.play();
            isPlaying = true;
          } catch {
            isPlaying = false;
          }
        }
        updateUI();
        return;
      }

      if (!ensureAudioGraph()) {
        if (musicLabel) musicLabel.textContent = 'Unavailable';
        return;
      }

      if (isPlaying) {
        isPlaying = false;
        window.clearInterval(stepTimer);
        stepTimer = null;
        if (masterGain && audioCtx) {
          const now = audioCtx.currentTime;
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        }
        updateUI();
      } else {
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }
        isPlaying = true;
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(0.0001, now);
        masterGain.gain.exponentialRampToValueAtTime(0.95, now + 0.7);
        scheduleStep();
        stepTimer = window.setInterval(scheduleStep, 480);
        updateUI();
      }
    }

    return { toggle };
  })();

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      musicEngine.toggle();
    });
  }

  /* ------------------------------------------------------------------------
     10. REPLAY FROM THE BEGINNING
     ------------------------------------------------------------------------ */
  function replayExperience() {
    window.scrollTo({ top: 0, behavior: 'auto' });

    // Reset envelope & cards cleanly
    setEnvelopeState(false);
    specialCards.forEach((card) => setCardState(card, false));
    syncToggleAllLabel();

    // Reset heart surprise deck & prompt
    totalTaps = 0;
    lastShownIndex = -1;
    messageDeck = [];
    deckCursor = 0;
    if (surpriseCounter) surpriseCounter.hidden = true;
    if (surpriseMessageText) {
      surpriseMessageText.classList.remove('is-swapping');
      surpriseMessageText.textContent = 'Tap the glowing heart above to reveal a sweet note written just for you.';
    }

    // Reset hero rose & final surprise reveal cleanly
    window.clearTimeout(heroBloomTimer);
    window.clearTimeout(finalBloomTimer);
    if (heroRose) heroRose.classList.remove('is-bloomed');
    if (finalRose) finalRose.classList.remove('is-bloomed');
    if (finalCard) {
      finalCard.classList.remove('is-revealed');
      if (finalObserver) {
        finalObserver.observe(finalCard);
      }
    }
    particleEngine.reset();

    if (openingScreen) {
      openingScreen.classList.remove('is-opening', 'is-hidden');
    }
    body.classList.remove('is-entered');
    body.classList.add('is-locked');

    if (openSurpriseBtn) {
      window.setTimeout(() => openSurpriseBtn.focus({ preventScroll: true }), 400);
    }
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', replayExperience);
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  initPetals();
})();
