/* ==========================================================================
   Supun B Fernando — Shared Interactive Core (No Node.js / Pure Vanilla JS)
   Handles: Navbar, Mobile Drawer, EN/SI Language Switch, Scroll Reveals,
            Ambient Hero Canvas, Cursor Glow, Marquee, Toast Notifications
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_LANG_KEY = "sbf_lang";

  /* ---------- Toast Notification Helper ---------- */
  window.sbfToast = function (message, icon = "✦") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast-item";
    toast.innerHTML = `<span class="text-[#e6c88a] text-sm">${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  };

  /* ---------- Language Switcher (EN / සිංහල) ---------- */
  function getCurrentLang() {
    return localStorage.getItem(STORAGE_LANG_KEY) || "en";
  }

  function applyLanguage(lang) {
    const dict = window.SBF_DATA && window.SBF_DATA.i18n ? window.SBF_DATA.i18n[lang] : null;
    if (!dict) return;

    document.documentElement.setAttribute("lang", lang);

    // Update [data-i18n] elements
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    // Update [data-en] / [data-si] inline bilingual elements
    document.querySelectorAll("[data-en][data-si]").forEach((el) => {
      el.textContent = lang === "si" ? el.getAttribute("data-si") : el.getAttribute("data-en");
    });

    // Update placeholder attributes
    document.querySelectorAll("[data-placeholder-en][data-placeholder-si]").forEach((el) => {
      el.setAttribute(
        "placeholder",
        lang === "si" ? el.getAttribute("data-placeholder-si") : el.getAttribute("data-placeholder-en")
      );
    });

    // Update toggle button active state
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    // Fire custom event so page modules re-render dynamic content
    window.dispatchEvent(new CustomEvent("sbf:langchange", { detail: { lang } }));
  }

  window.sbfGetLang = getCurrentLang;
  window.sbfSetLang = function (lang) {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
    applyLanguage(lang);
    window.sbfToast(
      lang === "si" ? "භාෂාව සිංහල ලෙස වෙනස් විය" : "Language switched to English",
      "◈"
    );
  };

  /* ---------- Sticky Navbar Scroll State ---------- */
  function initNavbar() {
    const nav = document.getElementById("site-nav");
    if (!nav) return;

    const handleScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 36);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // Active nav highlight based on current filename
    const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav-link, .mobile-nav-link").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (href === path || (path === "" && href === "index.html")) {
        link.classList.add("active");
      }
    });

    // Mobile drawer toggle
    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileClose = document.getElementById("mobile-menu-close");

    function openMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.remove("translate-x-full", "pointer-events-none");
      mobileMenu.classList.add("translate-x-0");
      document.body.classList.add("overflow-hidden");
    }
    function closeMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.add("translate-x-full", "pointer-events-none");
      mobileMenu.classList.remove("translate-x-0");
      document.body.classList.remove("overflow-hidden");
    }

    if (menuBtn) menuBtn.addEventListener("click", openMenu);
    if (mobileClose) mobileClose.addEventListener("click", closeMenu);
    if (mobileMenu) {
      mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    }

    // Bind language buttons
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => window.sbfSetLang(btn.getAttribute("data-lang")));
    });
  }

  /* ---------- Scroll Reveal Observer ---------- */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-scale");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-delay") || "0";
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ---------- Animated Stats Counter ---------- */
  function initCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = parseInt(el.getAttribute("data-counter"), 10);
      const suffix = el.getAttribute("data-suffix") || "";
      const duration = 1600;
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(eased * target);
        el.textContent = `${value.toLocaleString()}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((c) => obs.observe(c));
  }

  /* ---------- Ambient Golden Dust Canvas (Hero) ---------- */
  function initAmbientCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width, height, particles;
    const PARTICLE_COUNT = 38;

    function resize() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
      particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.5,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -Math.random() * 0.25 - 0.08,
        alpha: Math.random() * 0.5 + 0.15,
        pulse: Math.random() * Math.PI * 2
      }));
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.015;
        const a = p.alpha * (0.65 + 0.35 * Math.sin(p.pulse));

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
        grad.addColorStop(0, `rgba(230, 200, 138, ${a})`);
        grad.addColorStop(1, "rgba(230, 200, 138, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(render);
    }

    resize();
    createParticles();
    render();
    window.addEventListener("resize", () => {
      resize();
      createParticles();
    });
  }

  /* ---------- Soft Cursor Glow ---------- */
  function initCursorGlow() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);

    let mx = -500, my = -500, cx = -500, cy = -500;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    function loop() {
      cx += (mx - cx) * 0.1;
      cy += (my - cy) * 0.1;
      glow.style.left = `${cx}px`;
      glow.style.top = `${cy}px`;
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- Home Page Dynamic Preview Cards ---------- */
  function renderHomeFeatured() {
    const grid = document.getElementById("home-featured-grid");
    if (!grid || !window.SBF_DATA) return;

    const lang = getCurrentLang();
    const featured = window.SBF_DATA.songs.filter((s) => s.featured).slice(0, 4);

    grid.innerHTML = featured
      .map(
        (song, idx) => `
      <a href="works.html?song=${song.id}" class="editorial-card rounded-2xl overflow-hidden group block reveal is-visible" style="transition-delay:${idx * 80}ms">
        <div class="img-zoom-wrap aspect-square relative">
          <img src="${song.cover}" alt="${song.titleEn}" class="w-full h-full object-cover" loading="lazy" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/25 to-transparent"></div>
          <span class="absolute top-4 left-4 text-[10px] tracking-[0.2em] uppercase px-3 py-1 rounded-full bg-[#0b0a09]/70 border border-[#c9a25b]/35 text-[#e6c88a] backdrop-blur-md">
            ${lang === "si" ? song.categoryLabelSi : song.categoryLabelEn}
          </span>
          <span class="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-[#c9a25b]/90 text-[#0b0a09] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
            <svg class="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </span>
        </div>
        <div class="p-5 sm:p-6">
          <div class="flex items-center justify-between gap-2 text-xs text-[#a69a8a] mb-2">
            <span>${song.year}</span>
            <span>${song.duration}</span>
          </div>
          <h3 class="font-sinhala text-lg text-[#f4ede1] group-hover:text-[#e6c88a] transition-colors">${song.titleSi}</h3>
          <p class="font-display text-lg text-[#a69a8a] italic -mt-0.5">${song.titleEn}</p>
          <p class="mt-3 text-xs leading-relaxed text-[#f4ede1]/70 ${lang === "si" ? "font-sinhala-sans" : ""} whitespace-pre-line">
            ${lang === "si" ? song.excerptSi : song.excerptEn}
          </p>
        </div>
      </a>`
      )
      .join("");
  }

  /* ---------- Interactive Home Poetic Player Widget ---------- */
  function initHomePlayer() {
    const widget = document.getElementById("hero-player");
    if (!widget || !window.SBF_DATA) return;

    const tracks = window.SBF_DATA.songs.slice(0, 4);
    let idx = 0;
    let playing = false;
    let timer = null;
    let progress = 18;

    const titleSi = document.getElementById("hp-title-si");
    const titleEn = document.getElementById("hp-title-en");
    const cover = document.getElementById("hp-cover");
    const line = document.getElementById("hp-line");
    const bar = document.getElementById("hp-progress");
    const playBtn = document.getElementById("hp-play");
    const nextBtn = document.getElementById("hp-next");
    const eq = document.getElementById("hp-eq");
    const disc = document.getElementById("hp-cover");
    const iconPlay = document.getElementById("hp-icon-play");
    const iconPause = document.getElementById("hp-icon-pause");

    function updateUI() {
      const t = tracks[idx];
      const lang = getCurrentLang();
      if (titleSi) titleSi.textContent = t.titleSi;
      if (titleEn) titleEn.textContent = t.titleEn;
      if (cover) cover.src = t.cover;
      if (line) {
        line.textContent = lang === "si" ? t.excerptSi.split("\n")[0] : t.excerptEn.split("\n")[0];
      }
      if (bar) bar.style.width = `${progress}%`;
      if (eq) eq.classList.toggle("eq-playing", playing);
      if (disc) disc.classList.toggle("paused", !playing);
      if (iconPlay && iconPause) {
        iconPlay.classList.toggle("hidden", playing);
        iconPause.classList.toggle("hidden", !playing);
      }
    }

    function togglePlay() {
      playing = !playing;
      if (playing) {
        timer = setInterval(() => {
          progress += 1.2;
          if (progress >= 100) {
            progress = 0;
            idx = (idx + 1) % tracks.length;
          }
          updateUI();
        }, 300);
        window.sbfToast(
          getCurrentLang() === "si" ? "පද පෙළ රිද්මය ධාවනය වේ" : "Playing lyric rhythm preview",
          "♪"
        );
      } else {
        clearInterval(timer);
      }
      updateUI();
    }

    if (playBtn) playBtn.addEventListener("click", togglePlay);
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        idx = (idx + 1) % tracks.length;
        progress = 0;
        updateUI();
      });
    }

    window.addEventListener("sbf:langchange", updateUI);
    updateUI();
  }

  /* ---------- Footer Year ---------- */
  function initFooterYear() {
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- Initialize Everything ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNavbar();
    applyLanguage(getCurrentLang());
    initScrollReveal();
    initCounters();
    initAmbientCanvas();
    initCursorGlow();
    renderHomeFeatured();
    initHomePlayer();
    initFooterYear();

    window.addEventListener("sbf:langchange", renderHomeFeatured);
  });
})();
