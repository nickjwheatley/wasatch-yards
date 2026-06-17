/* =========================================================================
   Wasatch Yards — front-end interactions
   No build step, no dependencies. Reviews persist in localStorage.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------- Year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky header shadow ---------- */
  var header = document.getElementById("header");
  function onScroll() {
    if (window.scrollY > 12) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* =======================================================================
     REVIEWS
     ===================================================================== */
  var STORE_KEY = "wy_reviews_v1";

  var SEED = [
    { name: "Suzanne K.", city: "Layton", rating: 5, text: "Thanks for the good work this week — the yard looks super! Always on time and the crew is friendly.", date: "2025-09-12" },
    { name: "Marcus T.", city: "North Ogden", rating: 5, text: "Did our spring clean-up after a rough winter. Hauled off all the brush and you'd never know it was a mess. Fair price, no surprises.", date: "2025-04-28" },
    { name: "Dana R.", city: "Kaysville", rating: 5, text: "Signed up for weekly care and it's been worth every penny. The eco-friendly approach actually greened up our lawn better than the chemical service we had before.", date: "2025-06-03" },
    { name: "Greg P.", city: "Clearfield", rating: 4, text: "Solid, dependable lawn care. One rainy week they rescheduled and let me know ahead of time — appreciated the communication.", date: "2025-07-19" }
  ];

  function loadReviews() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return SEED.slice();
  }
  function saveReviews(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function starSvg(filled) {
    return '<svg viewBox="0 0 24 24" fill="currentColor" class="' + (filled ? "" : "empty") +
      '"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-4-6 4 1.5-7L2 9.5 9 9z"/></svg>';
  }
  function starsHtml(n) {
    var out = "";
    for (var i = 1; i <= 5; i++) out += starSvg(i <= n);
    return out;
  }
  function initials(name) {
    var p = name.trim().split(/\s+/);
    return ((p[0] ? p[0][0] : "?") + (p[1] ? p[1][0] : "")).toUpperCase();
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var reviews = loadReviews();
  var listEl = document.getElementById("reviewList");
  var avgEl = document.getElementById("ratingAvg");
  var avgStarsEl = document.getElementById("ratingStars");
  var countEl = document.getElementById("ratingCount");
  var barsEl = document.getElementById("ratingBars");

  function renderReviews(newestId) {
    if (!listEl) return;
    // newest first
    var sorted = reviews.slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    listEl.innerHTML = sorted.map(function (r) {
      var isNew = newestId && r._id === newestId;
      return '<article class="review-card' + (isNew ? " is-new" : "") + '">' +
        '<header>' +
          '<div class="avatar">' + escapeHtml(initials(r.name)) + '</div>' +
          '<div><div class="who">' + escapeHtml(r.name) + '</div>' +
          '<div class="meta">' + (r.city ? escapeHtml(r.city) + " · " : "") + fmtDate(r.date) + '</div></div>' +
          '<div class="stars" style="margin-left:auto;">' + starsHtml(r.rating) + '</div>' +
        '</header>' +
        '<p>' + escapeHtml(r.text) + '</p>' +
      '</article>';
    }).join("");

    // Summary
    var n = reviews.length;
    var sum = reviews.reduce(function (a, r) { return a + Number(r.rating); }, 0);
    var avg = n ? sum / n : 0;
    if (avgEl) avgEl.textContent = avg.toFixed(1);
    if (avgStarsEl) avgStarsEl.innerHTML = starsHtml(Math.round(avg));
    if (countEl) countEl.textContent = "Based on " + n + " review" + (n === 1 ? "" : "s");

    // Distribution bars
    if (barsEl) {
      var dist = [0, 0, 0, 0, 0];
      reviews.forEach(function (r) { dist[r.rating - 1]++; });
      var html = "";
      for (var star = 5; star >= 1; star--) {
        var c = dist[star - 1];
        var pct = n ? Math.round((c / n) * 100) : 0;
        html += '<div class="bar-row"><span>' + star + '★</span>' +
          '<span class="track"><span class="fill" style="width:' + pct + '%"></span></span>' +
          '<span>' + c + '</span></div>';
      }
      barsEl.innerHTML = html;
    }
  }
  renderReviews();

  /* ---------- Review form ---------- */
  var reviewForm = document.getElementById("reviewForm");
  var reviewAlert = document.getElementById("reviewAlert");
  if (reviewForm) {
    reviewForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(reviewForm);
      var rating = fd.get("rating");
      var name = (fd.get("name") || "").toString().trim();
      var text = (fd.get("text") || "").toString().trim();

      if (!rating) { flashInvalid(document.getElementById("starInput")); return; }
      if (!name) { return reviewForm.reportValidity(); }
      if (!text) { return reviewForm.reportValidity(); }

      var id = "r" + Date.now();
      reviews.push({
        _id: id,
        name: name,
        city: (fd.get("city") || "").toString().trim(),
        rating: Number(rating),
        text: text,
        date: new Date().toISOString()
      });
      saveReviews(reviews);
      renderReviews(id);

      reviewForm.reset();
      reviewAlert.classList.add("show");
      setTimeout(function () { reviewAlert.classList.remove("show"); }, 4500);

      // scroll the new review into view
      var firstCard = listEl.querySelector(".review-card.is-new");
      if (firstCard) firstCard.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function flashInvalid(el) {
    if (!el) return;
    el.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
      { duration: 280 }
    );
  }

  /* =======================================================================
     CONTACT FORM (mock submit)
     ===================================================================== */
  var contactForm = document.getElementById("contactForm");
  var contactAlert = document.getElementById("contactAlert");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }

      // No live backend yet — store the lead locally so nothing is lost.
      try {
        var leads = JSON.parse(localStorage.getItem("wy_leads_v1") || "[]");
        leads.push({
          name: contactForm.cName.value,
          phone: contactForm.cPhone.value,
          email: contactForm.cEmail.value,
          service: contactForm.cService.value,
          message: contactForm.cMsg.value,
          date: new Date().toISOString()
        });
        localStorage.setItem("wy_leads_v1", JSON.stringify(leads));
      } catch (e2) { /* ignore */ }

      contactForm.reset();
      contactAlert.classList.add("show");
      contactAlert.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(function () { contactAlert.classList.remove("show"); }, 6000);
    });
  }
})();
