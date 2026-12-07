// Motion: blur-to-sharp text reveals.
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
})();
