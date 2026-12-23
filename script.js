/* ==========================================================================
   Modinagar Dental Clinic — Progressive Enhancement Scripts
   1. Mobile Navigation Drawer
   2. Before / After Interactive Range Sliders
   3. Quick Inquiry Form -> Pre-filled WhatsApp Handler
   4. Subtle Editorial Scroll Reveal (IntersectionObserver)
   5. Floating WhatsApp FAB Obstruction Guard (Inquiry Form)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    var desktopQuery = window.matchMedia('(min-width: 64rem)');

    function setMenuState(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
      );
      drawer.hidden = !open;
      document.body.classList.toggle('menu-open', open);
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuState(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        toggle.focus();
      }
    });

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', function (event) {
        if (event.matches) setMenuState(false);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Before / After Interactive Range Sliders
     ------------------------------------------------------------------------ */
  function initBeforeAfterSliders() {
    document.querySelectorAll('[data-ba-slider]').forEach(function (slider) {
      var range = slider.querySelector('.ba-slider__range');
      if (!range) return;

      function update() {
        slider.style.setProperty('--pos', range.value + '%');
      }

      range.addEventListener('input', update);
      range.addEventListener('change', update);
      update();
    });
  }

  /* ------------------------------------------------------------------------
     3. Quick Inquiry Form -> Pre-filled WhatsApp Handler
     ------------------------------------------------------------------------ */
  function initInquiryForm() {
    var form = document.getElementById('inquiry-form');
    if (!form) return;

    var WHATSAPP_NUMBER = '91XXXXXXXXXX';
    var nameInput = document.getElementById('inquiry-name');
    var phoneInput = document.getElementById('inquiry-phone');
    var treatmentSelect = document.getElementById('inquiry-treatment');
    var nameError = document.getElementById('inquiry-name-error');
    var phoneError = document.getElementById('inquiry-phone-error');
    var treatmentError = document.getElementById('inquiry-treatment-error');
    var statusBox = document.getElementById('inquiry-status');
    var statusText = document.getElementById('inquiry-status-text');
    var statusLink = document.getElementById('inquiry-whatsapp-link');

    function setFieldError(input, errorEl, hasError) {
      input.setAttribute('aria-invalid', String(hasError));
      errorEl.hidden = !hasError;
    }

    function normalizePhone(raw) {
      var digits = raw.replace(/\D/g, '');
      if (digits.length === 12 && digits.indexOf('91') === 0) {
        digits = digits.slice(2);
      } else if (digits.length === 11 && digits.indexOf('0') === 0) {
        digits = digits.slice(1);
      }
      return digits.slice(0, 10);
    }

    phoneInput.addEventListener('input', function () {
      var digits = normalizePhone(phoneInput.value);
      if (phoneInput.value !== digits) phoneInput.value = digits;
      if (!phoneError.hidden && digits.length === 10) {
        setFieldError(phoneInput, phoneError, false);
      }
    });

    nameInput.addEventListener('input', function () {
      if (!nameError.hidden && nameInput.value.trim()) {
        setFieldError(nameInput, nameError, false);
      }
    });

    treatmentSelect.addEventListener('change', function () {
      if (!treatmentError.hidden && treatmentSelect.value) {
        setFieldError(treatmentSelect, treatmentError, false);
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = nameInput.value.trim();
      var phone = normalizePhone(phoneInput.value);
      phoneInput.value = phone;
      var treatment = treatmentSelect.value;
      var selectedTime = form.querySelector('input[name="preferredTime"]:checked');
      var preferredTime = selectedTime
        ? selectedTime.value
        : 'Morning (10:00 AM – 2:00 PM)';

      var invalidName = !name;
      var invalidPhone = !/^\d{10}$/.test(phone);
      var invalidTreatment = !treatment;

      setFieldError(nameInput, nameError, invalidName);
      setFieldError(phoneInput, phoneError, invalidPhone);
      setFieldError(treatmentSelect, treatmentError, invalidTreatment);

      if (invalidName) {
        nameInput.focus();
        return;
      }
      if (invalidPhone) {
        phoneInput.focus();
        return;
      }
      if (invalidTreatment) {
        treatmentSelect.focus();
        return;
      }

      var message =
        'Hello Doctor, I would like to request a dental appointment.\n' +
        'Name: ' + name + '\n' +
        'Phone: +91 ' + phone + '\n' +
        'Treatment: ' + treatment + '\n' +
        'Preferred Time: ' + preferredTime;

      var whatsappUrl =
        'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

      statusText.textContent =
        'Opening WhatsApp for ' +
        name +
        ' (' +
        treatment +
        ' \u2014 ' +
        preferredTime +
        '). If it didn\u2019t open automatically, use the link below.';
      statusLink.href = whatsappUrl;
      statusBox.hidden = false;

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* ------------------------------------------------------------------------
     4. Subtle Editorial Scroll Reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    document.documentElement.classList.add('js-reveal');

    var remaining = Array.prototype.slice.call(items);
    var ticking = false;

    function revealVisible() {
      ticking = false;
      var cutoff = window.innerHeight * 0.98;
      remaining = remaining.filter(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          el.classList.add('is-visible');
          observer.unobserve(el);
          return false;
        }
        return true;
      });
      if (!remaining.length) {
        window.removeEventListener('scroll', scheduleSweep);
        window.removeEventListener('hashchange', scheduleSweep);
      }
    }

    function scheduleSweep() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(revealVisible);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
        remaining = remaining.filter(function (el) {
          return !el.classList.contains('is-visible');
        });
        if (!remaining.length) {
          window.removeEventListener('scroll', scheduleSweep);
          window.removeEventListener('hashchange', scheduleSweep);
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    remaining.forEach(function (el) {
      observer.observe(el);
    });

    revealVisible();
    if (remaining.length) {
      window.addEventListener('scroll', scheduleSweep, { passive: true });
      window.addEventListener('hashchange', scheduleSweep);
    }
  }

  /* ------------------------------------------------------------------------
     5. Floating WhatsApp FAB Guard — Never Overlap Form Submit Button
     ------------------------------------------------------------------------ */
  function initFabGuard() {
    var fab = document.querySelector('.whatsapp-fab');
    var form = document.getElementById('inquiry-form');
    var submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    if (!fab || !form || !submitBtn) return;

    var formFocused = false;
    var submitVisible = false;

    function syncFabVisibility() {
      var hide = formFocused || submitVisible;
      fab.classList.toggle('whatsapp-fab--hidden', hide);
      fab.setAttribute('aria-hidden', String(hide));
      if (hide) {
        fab.setAttribute('tabindex', '-1');
      } else {
        fab.removeAttribute('tabindex');
      }
    }

    form.addEventListener('focusin', function () {
      formFocused = true;
      syncFabVisibility();
    });

    form.addEventListener('focusout', function (event) {
      if (!form.contains(event.relatedTarget)) {
        formFocused = false;
        syncFabVisibility();
      }
    });

    if ('IntersectionObserver' in window) {
      var submitObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            submitVisible = entry.isIntersecting;
            syncFabVisibility();
          });
        },
        { threshold: 0.05 }
      );
      submitObserver.observe(submitBtn);
    }
  }

  /* Boot */
  initMobileMenu();
  initBeforeAfterSliders();
  initInquiryForm();
  initScrollReveal();
  initFabGuard();
})();
