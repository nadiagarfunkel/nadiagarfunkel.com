// Motion: blur-to-sharp text reveals and the Speaking slide's hover preview.
// Everything here is progressive: without JS (or with reduced motion) the page
// shows exactly as written in the HTML.
(function () {
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Blur reveal ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    root.classList.add('js-motion');

    // Hero name: each letter sharpens in turn
    var name = document.querySelector('.hero-name');
    if (name) {
      name.setAttribute('aria-label', name.textContent.replace(/\s+/g, ' ').trim());
      var i = 0;
      name.querySelectorAll('span').forEach(function (word) {
        var text = word.textContent;
        word.textContent = '';
        word.setAttribute('aria-hidden', 'true');
        for (var c = 0; c < text.length; c++) {
          var ch = document.createElement('span');
          ch.className = 'char';
          ch.style.setProperty('--i', i++);
          ch.textContent = text[c];
          word.appendChild(ch);
        }
      });
    }
    document.querySelectorAll('.hero-role').forEach(function (role, n) {
      role.style.setProperty('--i', n);
    });

    // Slides: blocks sharpen in order as each slide comes into view
    var groups = [
      '#about .about-text p',
      '#teaching .speaking-card, #teaching .feedback',
      '#contact .contact-text, #contact .contact-form'
    ];
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    groups.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el, n) {
        el.classList.add('reveal');
        el.style.setProperty('--i', n);
        observer.observe(el);
      });
    });
  }

  /* ---------- 2. Speaking list with a floating photo preview ---------- */
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 851px)');
  var cards = document.querySelectorAll('.speaking-card');
  if (!cards.length) return;

  var preview = document.createElement('div');
  preview.className = 'float-preview';
  preview.setAttribute('aria-hidden', 'true');
  var previewImg = document.createElement('img');
  previewImg.alt = '';
  preview.appendChild(previewImg);
  // Lives inside the list so it sits behind the titles, above the box
  document.querySelector('.speaking-grid').appendChild(preview);

  var x = 0, y = 0, tx = 0, ty = 0, raf = null;

  function place() {
    // Ease toward the cursor; snap when motion is reduced
    var k = reduced ? 1 : 0.16;
    x += (tx - x) * k;
    y += (ty - y) * k;
    preview.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(place);
    else raf = null;
  }

  function target(e) {
    // Sit just right of and above the cursor, kept on screen
    var w = preview.offsetWidth, h = preview.offsetHeight;
    tx = Math.min(e.clientX + 28, window.innerWidth - w - 16);
    ty = Math.max(16, Math.min(e.clientY - h / 2, window.innerHeight - h - 16));
    if (!raf) raf = requestAnimationFrame(place);
  }

  cards.forEach(function (card) {
    var img = card.querySelector('.speaking-img img');
    card.addEventListener('mouseenter', function (e) {
      if (!root.classList.contains('hover-list') || !img) return;
      previewImg.src = img.currentSrc || img.src;
      target(e);
      x = tx; y = ty;
      place();
      preview.classList.add('show');
    });
    card.addEventListener('mousemove', function (e) {
      if (root.classList.contains('hover-list')) target(e);
    });
    card.addEventListener('mouseleave', function () {
      preview.classList.remove('show');
    });
  });

  function applyMode() {
    root.classList.toggle('hover-list', canHover.matches);
    if (!canHover.matches) preview.classList.remove('show');
  }
  applyMode();
  if (canHover.addEventListener) canHover.addEventListener('change', applyMode);
})();
