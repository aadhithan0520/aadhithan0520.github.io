(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* stagger hero reveals */
  document.querySelectorAll('.hero .reveal').forEach(function (el, i) { el.style.setProperty('--i', i); });

  /* mobile nav */
  var menuButton = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  function closeNav() {
    if (!menuButton || !nav) return;
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
  if (menuButton && nav) {
    menuButton.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !menuButton.contains(e.target)) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); menuButton.focus(); }
    });
  }

  /* typing roles */
  var typed = document.getElementById('typed');
  var roles = ['PHP Laravel Web Developer', 'Junior Laravel Developer', 'PHP Developer', 'Graphic Designer'];
  if (typed && !reduced) {
    var ri = 0, ci = roles[0].length, deleting = true;
    setTimeout(function tick() {
      var word = roles[ri];
      typed.textContent = word.slice(0, ci);
      var delay = deleting ? 42 : 78;
      if (deleting) {
        ci--;
        if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 350; }
      } else {
        ci++;
        if (ci === roles[ri].length) { typed.textContent = roles[ri]; deleting = true; delay = 2100; }
      }
      setTimeout(tick, delay);
    }, 2000);
  }

  /* skill bars widths */
  document.querySelectorAll('.bar i').forEach(function (bar) {
    bar.style.setProperty('--w', (bar.getAttribute('data-w') || 0) + '%');
  });

  /* counters */
  function animateCounter(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    if (reduced) { el.textContent = target; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* scroll reveal + counters */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
    document.querySelectorAll('.counter').forEach(animateCounter);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          entry.target.querySelectorAll('.counter').forEach(animateCounter);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    /* counters: observe directly too, with a safety fallback */
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCounter(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.counter').forEach(function (el) { cio.observe(el); });
  }

  /* active nav link */
  var navLinks = {};
  document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) { navLinks[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && navLinks[entry.target.id]) {
          Object.values(navLinks).forEach(function (a) { a.classList.remove('active'); });
          navLinks[entry.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    ['about', 'skills', 'experience', 'projects', 'contact'].forEach(function (id) {
      var s = document.getElementById(id); if (s) spy.observe(s);
    });
  }

  /* header, progress, to-top */
  var header = document.getElementById('site-header');
  var progress = document.getElementById('progress-bar');
  var toTop = document.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (toTop) toTop.classList.toggle('show', y > 700);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* marquee: duplicate for seamless loop */
  var track = document.getElementById('marquee-track');
  if (track) track.innerHTML += track.innerHTML;

  /* cursor glow + card spotlight + tilt + magnetic (desktop only) */
  if (finePointer && !reduced) {
    var glow = document.querySelector('.cursor-glow');
    var gx = -600, gy = -600, tx = gx, ty = gy;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function glowLoop() {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      if (glow) { glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; }
      requestAnimationFrame(glowLoop);
    })();

    document.querySelectorAll('.tilt, .skill-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        if (card.classList.contains('tilt')) {
          card.style.transition = 'transform .15s ease-out,border-color .35s,box-shadow .35s';
          card.style.transitionDelay = '0s';
          card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 7) + 'deg) rotateY(' + ((px - 0.5) * 9) + 'deg) translateY(-4px)';
        }
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; card.style.transition = ''; card.style.transitionDelay = ''; });
    });

    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  /* particle canvas (lightweight, pauses when hidden) */
  var canvas = document.getElementById('particles');
  if (canvas && !reduced) {
    var ctx = canvas.getContext('2d');
    var W, H, parts = [], running = true;
    var colors = ['212,175,55', '245,215,110', '184,134,11', '255,233,168'];
    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      var count = Math.min(70, Math.floor(W * H / 26000));
      parts = Array.from({ length: count }, function () {
        return {
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 1.8 + 0.4,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          c: colors[Math.floor(Math.random() * colors.length)],
          a: Math.random() * 0.55 + 0.15
        };
      });
    }
    resize();
    var lastW = window.innerWidth, resizeTimer;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return; /* ignore mobile URL-bar height changes */
      lastW = window.innerWidth;
      clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 200);
    });
    document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) loop(); });
    function loop() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
        ctx.fill();
      });
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* contact form -> mailto */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var name = document.getElementById('visitor-name').value.trim();
      var email = document.getElementById('visitor-email').value.trim();
      var subject = document.getElementById('message-subject').value.trim();
      var message = document.getElementById('visitor-message').value.trim();
      if (!name || !email || !subject || !message) { form.reportValidity(); return; }
      var body = 'Name: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message;
      window.location.href = 'mailto:aadhithan0520@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();
