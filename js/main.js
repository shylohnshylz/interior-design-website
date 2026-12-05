/* ============================================================
   STUDIO AAROHI — main site script
   (nav, animations, portfolio, booking form → Google Apps Script)
   ============================================================ */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Toast ---------- */
  var toastEl = $("#toast"), toastMsg = $("#toast-msg"), toastTimer = null;
  function toast(message, type) {
    if (!toastEl) return;
    toastMsg.textContent = message;
    toastEl.className = "toast show" + (type ? " " + type : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 4200);
  }

  /* ---------- Footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav ---------- */
  var nav = $("#nav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var navToggle = $("#nav-toggle"), mobileMenu = $("#mobile-menu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Animated counters ---------- */
  var counters = $$("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "+";
    var start = null, duration = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Portfolio filter ---------- */
  var filterBtns = $$(".filter-btn"), workCards = $$(".work-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      workCards.forEach(function (card) {
        var show = f === "all" || card.getAttribute("data-category") === f;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var lightbox = $("#lightbox"), lbImg = $("#lightbox-img"),
      lbTitle = $("#lightbox-title"), lbMeta = $("#lightbox-meta"), lbClose = $("#lightbox-close");
  function openLightbox(card) {
    if (!lightbox) return;
    var img = $("img", card);
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbTitle.textContent = $("h3", card).textContent;
    lbMeta.textContent = $(".meta", card).textContent;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  workCards.forEach(function (card) {
    card.addEventListener("click", function () { openLightbox(card); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(card); }
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });

  /* ---------- Booking form ---------- */
  var form = $("#booking-form");
  var dateInput = $("#bf-date");
  if (dateInput) {
    // Don't allow past dates
    var today = new Date();
    var iso = today.getFullYear() + "-" +
              String(today.getMonth() + 1).padStart(2, "0") + "-" +
              String(today.getDate()).padStart(2, "0");
    dateInput.min = iso;
  }

  function backendConfigured() {
    return SITE_CONFIG.GAS_WEB_APP_URL &&
           SITE_CONFIG.GAS_WEB_APP_URL.indexOf("PASTE") === -1 &&
           SITE_CONFIG.GAS_WEB_APP_URL.indexOf("http") === 0;
  }

  function setFormStatus(message, kind) {
    var box = $("#form-status");
    if (!box) return;
    box.textContent = message;
    box.className = "form-status show " + kind;
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Basic client-side validation
      var name = $("#bf-name").value.trim();
      var email = $("#bf-email").value.trim();
      var phone = $("#bf-phone").value.trim();
      var project = $("#bf-project").value;
      var date = $("#bf-date").value;

      if (!name || !email || !phone || !project || !date) {
        setFormStatus("Please fill in all required fields (name, phone, email, project type and date).", "err");
        return;
      }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        setFormStatus("That email address doesn't look right — please check it.", "err");
        return;
      }

      // Honeypot: bots fill hidden fields, humans never see them
      if ($("#bf-website") && $("#bf-website").value.trim() !== "") return;

      if (!backendConfigured()) {
        setFormStatus("The booking backend isn't connected yet. Follow the README (Part 3–4) to connect Google Apps Script, then try again.", "err");
        return;
      }

      var btn = $("#booking-submit");
      var original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Sending…';
      setFormStatus("", "ok");
      $("#form-status").classList.remove("show");

      var payload = {
        secret: SITE_CONFIG.API_SECRET,
        name: name,
        email: email,
        phone: phone,
        projectType: project,
        budget: $("#bf-budget").value,
        preferredDate: date,
        message: $("#bf-message").value.trim()
      };

      // NOTE: "text/plain" content-type avoids a browser CORS preflight
      // (Google Apps Script doesn't answer preflight requests).
      fetch(SITE_CONFIG.GAS_WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data && data.ok) {
            setFormStatus("✓ Thank you, " + name.split(" ")[0] + "! Your consultation request has been received. We'll call you within one working day. (Ref: " + data.id + ")", "ok");
            form.reset();
            toast("Booking request sent!", "success");
          } else {
            setFormStatus((data && data.error) ? data.error : "Something went wrong. Please try again.", "err");
          }
        })
        .catch(function () {
          setFormStatus("Could not reach the booking service. Please check your internet connection or call us directly.", "err");
        })
        .finally(function () {
          btn.disabled = false;
          btn.innerHTML = original;
        });
    });
  }
})();