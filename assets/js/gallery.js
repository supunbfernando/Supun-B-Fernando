/* ==========================================================================
   Supun B Fernando — Gallery & Lightbox Controller (gallery.js)
   Handles: Masonry Category Filtering, Keyboard-Accessible Lightbox Viewer
   ========================================================================== */

(function () {
  "use strict";

  let activeCat = "all";
  let currentIndex = 0;
  let visibleItems = [];

  function lang() {
    return window.sbfGetLang ? window.sbfGetLang() : "en";
  }

  function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    if (!grid || !window.SBF_DATA) return;
    const l = lang();

    visibleItems =
      activeCat === "all"
        ? [...window.SBF_DATA.gallery]
        : window.SBF_DATA.gallery.filter((g) => g.category === activeCat);

    grid.innerHTML = visibleItems
      .map(
        (item, idx) => `
      <figure class="masonry-item gallery-item group relative rounded-2xl overflow-hidden border border-[#f4ede1]/10 bg-[#14110e] cursor-pointer" data-idx="${idx}">
        <div class="overflow-hidden">
          <img src="${item.src}" alt="${item.titleEn}" class="w-full h-auto object-cover transition-transform duration-700" loading="lazy" />
        </div>
        <figcaption class="absolute inset-0 bg-gradient-to-t from-[#0b0a09]/95 via-[#0b0a09]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-350 flex flex-col justify-end p-5">
          <span class="text-[10px] uppercase tracking-[0.22em] text-[#e6c88a] mb-1">${item.category}</span>
          <h3 class="font-display text-xl text-[#f4ede1]">${l === "si" ? item.titleSi : item.titleEn}</h3>
          <p class="text-xs text-[#f4ede1]/75 mt-1 leading-relaxed">${l === "si" ? item.captionSi : item.captionEn}</p>
        </figcaption>
      </figure>`
      )
      .join("");

    grid.querySelectorAll("[data-idx]").forEach((el) => {
      el.addEventListener("click", () => openLightbox(Number(el.getAttribute("data-idx"))));
    });
  }

  function updateLightbox() {
    const item = visibleItems[currentIndex];
    if (!item) return;
    const l = lang();
    document.getElementById("lb-img").src = item.src;
    document.getElementById("lb-img").alt = item.titleEn;
    document.getElementById("lb-title").textContent = l === "si" ? item.titleSi : item.titleEn;
    document.getElementById("lb-caption").textContent = l === "si" ? item.captionSi : item.captionEn;
    document.getElementById("lb-counter").textContent = `${currentIndex + 1} / ${visibleItems.length}`;
  }

  function openLightbox(idx) {
    currentIndex = idx;
    updateLightbox();
    const lb = document.getElementById("lightbox");
    lb.classList.add("open");
    document.body.classList.add("overflow-hidden");
  }

  function closeLightbox() {
    const lb = document.getElementById("lightbox");
    if (lb) lb.classList.remove("open");
    document.body.classList.remove("overflow-hidden");
  }

  function stepLightbox(dir) {
    if (!visibleItems.length) return;
    currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
    updateLightbox();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-gfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-gfilter");
        document.querySelectorAll("[data-gfilter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGallery();
      });
    });

    const lb = document.getElementById("lightbox");
    document.getElementById("lb-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lb-prev")?.addEventListener("click", () => stepLightbox(-1));
    document.getElementById("lb-next")?.addEventListener("click", () => stepLightbox(1));

    lb?.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lb || !lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    renderGallery();
    window.addEventListener("sbf:langchange", () => {
      renderGallery();
      if (lb && lb.classList.contains("open")) updateLightbox();
    });
  });
})();
