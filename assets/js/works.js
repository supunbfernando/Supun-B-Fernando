/* ==========================================================================
   Supun B Fernando — Discography Page Controller (works.js)
   Handles: Category Filters, Live Search, Sorting, Song Detail Modal,
            Simulated Lyric Rhythm Playback Visualizer & Copy Lyrics
   ========================================================================== */

(function () {
  "use strict";

  let activeCategory = "all";
  let searchQuery = "";
  let sortMode = "newest";
  let currentSong = null;
  let playbackTimer = null;
  let isPlaying = false;
  let playProgress = 0;

  function lang() {
    return window.sbfGetLang ? window.sbfGetLang() : "en";
  }

  function renderSongs() {
    const grid = document.getElementById("songs-grid");
    const countEl = document.getElementById("songs-count");
    if (!grid || !window.SBF_DATA) return;

    const l = lang();
    let list = [...window.SBF_DATA.songs];

    if (activeCategory !== "all") {
      list = list.filter((s) => s.category === activeCategory);
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.titleEn.toLowerCase().includes(q) ||
          s.titleSi.toLowerCase().includes(q) ||
          s.excerptEn.toLowerCase().includes(q) ||
          s.excerptSi.toLowerCase().includes(q) ||
          s.moodTags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sortMode === "newest") {
      list.sort((a, b) => Number(b.year) - Number(a.year));
    } else if (sortMode === "alpha") {
      list.sort((a, b) => a.titleEn.localeCompare(b.titleEn));
    }

    if (countEl) {
      countEl.textContent =
        l === "si"
          ? `නිර්මාණ ${list.length} ක් පෙන්වයි`
          : `Showing ${list.length} ${list.length === 1 ? "work" : "works"}`;
    }

    if (!list.length) {
      grid.innerHTML = `
        <div class="col-span-full py-20 text-center border border-dashed border-[#c9a25b]/25 rounded-2xl bg-[#14110e]/40">
          <p class="font-display text-2xl text-[#e6c88a] mb-2">${l === "si" ? "ගීත හමු නොවීය" : "No matching songs found"}</p>
          <p class="text-sm text-[#a69a8a]">${l === "si" ? "වෙනත් වචනයක් හෝ වර්ගයක් තෝරා බලන්න." : "Try clearing your search or selecting another mood category."}</p>
        </div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (song) => `
      <article class="editorial-card rounded-2xl overflow-hidden flex flex-col cursor-pointer group" data-song-id="${song.id}">
        <div class="img-zoom-wrap aspect-square relative">
          <img src="${song.cover}" alt="${song.titleEn}" class="w-full h-full object-cover" loading="lazy" />
          <div class="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/25 to-transparent"></div>
          <div class="absolute top-4 left-4 flex flex-wrap gap-2">
            <span class="text-[10px] tracking-[0.18em] uppercase px-3 py-1 rounded-full bg-[#0b0a09]/75 border border-[#c9a25b]/35 text-[#e6c88a] backdrop-blur-md">
              ${l === "si" ? song.categoryLabelSi : song.categoryLabelEn}
            </span>
          </div>
          <div class="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <span class="text-xs text-[#f4ede1]/80 bg-[#0b0a09]/65 px-2.5 py-1 rounded-full backdrop-blur-sm">${song.year} · ${song.duration}</span>
            <span class="w-11 h-11 rounded-full bg-[#c9a25b] text-[#0b0a09] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
              <svg class="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </span>
          </div>
        </div>
        <div class="p-6 flex flex-col flex-1">
          <h3 class="font-sinhala text-xl text-[#f4ede1] group-hover:text-[#e6c88a] transition-colors">${song.titleSi}</h3>
          <p class="font-display text-lg italic text-[#a69a8a] -mt-0.5">${song.titleEn}</p>
          <p class="mt-3 text-xs leading-relaxed text-[#f4ede1]/70 whitespace-pre-line flex-1 ${l === "si" ? "font-sinhala-sans" : ""}">
            ${l === "si" ? song.excerptSi : song.excerptEn}
          </p>
          <div class="mt-5 pt-4 border-t border-[#f4ede1]/10 flex items-center justify-between gap-2">
            <div class="flex flex-wrap gap-1.5">
              ${song.moodTags
                .map(
                  (tag) =>
                    `<span class="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#f4ede1]/5 text-[#a69a8a]">${tag}</span>`
                )
                .join("")}
            </div>
            <span class="text-xs text-[#e6c88a] font-medium shrink-0">${l === "si" ? "කියවන්න →" : "Read →"}</span>
          </div>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll("[data-song-id]").forEach((card) => {
      card.addEventListener("click", () => openModal(card.getAttribute("data-song-id")));
    });
  }

  function stopPlayback() {
    isPlaying = false;
    clearInterval(playbackTimer);
    const eq = document.getElementById("modal-eq");
    const ip = document.getElementById("modal-icon-play");
    const ipa = document.getElementById("modal-icon-pause");
    if (eq) eq.classList.remove("eq-playing");
    if (ip) ip.classList.remove("hidden");
    if (ipa) ipa.classList.add("hidden");
  }

  function togglePlayback() {
    isPlaying = !isPlaying;
    const eq = document.getElementById("modal-eq");
    const bar = document.getElementById("modal-progress");
    const ip = document.getElementById("modal-icon-play");
    const ipa = document.getElementById("modal-icon-pause");
    const activeLineIdx = document.querySelectorAll("#modal-lyrics-si p");

    if (eq) eq.classList.toggle("eq-playing", isPlaying);
    if (ip && ipa) {
      ip.classList.toggle("hidden", isPlaying);
      ipa.classList.toggle("hidden", !isPlaying);
    }

    if (isPlaying) {
      playbackTimer = setInterval(() => {
        playProgress += 1.4;
        if (playProgress >= 100) playProgress = 0;
        if (bar) bar.style.width = `${playProgress}%`;

        // Gently highlight active lyric line synced to progress
        if (activeLineIdx.length) {
          const highlightIndex = Math.floor((playProgress / 100) * activeLineIdx.length);
          activeLineIdx.forEach((p, i) => {
            if (i === highlightIndex && p.textContent.trim() !== "") {
              p.classList.add("text-[#e6c88a]", "translate-x-1");
            } else {
              p.classList.remove("text-[#e6c88a]", "translate-x-1");
            }
          });
        }
      }, 280);
    } else {
      clearInterval(playbackTimer);
    }
  }

  function openModal(songId) {
    const song = window.SBF_DATA.songs.find((s) => s.id === songId);
    if (!song) return;
    currentSong = song;
    stopPlayback();
    playProgress = 0;

    const modal = document.getElementById("song-modal");
    const l = lang();

    document.getElementById("modal-cover").src = song.cover;
    document.getElementById("modal-cover").alt = song.titleEn;
    document.getElementById("modal-category").textContent = l === "si" ? song.categoryLabelSi : song.categoryLabelEn;
    document.getElementById("modal-title-si").textContent = song.titleSi;
    document.getElementById("modal-title-en").textContent = song.titleEn;
    document.getElementById("modal-meta").textContent = `${song.year} · ${song.duration} · ${song.tempo}`;
    document.getElementById("modal-artist").textContent = song.artist;
    document.getElementById("modal-composer").textContent = song.composer;
    document.getElementById("modal-story").textContent = l === "si" ? song.storySi : song.storyEn;
    document.getElementById("modal-progress").style.width = "0%";

    const siBox = document.getElementById("modal-lyrics-si");
    const enBox = document.getElementById("modal-lyrics-en");

    siBox.innerHTML = song.lyricsSi
      .map((line) =>
        line === ""
          ? `<div class="h-4"></div>`
          : `<p class="font-sinhala text-base sm:text-lg leading-loose transition-all duration-300">${line}</p>`
      )
      .join("");

    enBox.innerHTML = song.lyricsEn
      .map((line) =>
        line === ""
          ? `<div class="h-4"></div>`
          : `<p class="font-display italic text-base sm:text-lg leading-relaxed text-[#a69a8a]">${line}</p>`
      )
      .join("");

    modal.classList.add("open");
    document.body.classList.add("overflow-hidden");
  }

  function closeModal() {
    stopPlayback();
    const modal = document.getElementById("song-modal");
    if (modal) modal.classList.remove("open");
    document.body.classList.remove("overflow-hidden");
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Filter chips
    document.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-filter");
        document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderSongs();
      });
    });

    // Search
    const searchInput = document.getElementById("song-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderSongs();
      });
    }

    // Sort
    const sortSelect = document.getElementById("song-sort");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        sortMode = e.target.value;
        renderSongs();
      });
    }

    // Modal controls
    const closeBtn = document.getElementById("modal-close");
    const backdrop = document.getElementById("song-modal");
    const playBtn = document.getElementById("modal-play-btn");
    const copyBtn = document.getElementById("modal-copy-btn");

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    if (playBtn) playBtn.addEventListener("click", togglePlayback);
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (!currentSong) return;
        const text = `${currentSong.titleSi} (${currentSong.titleEn})\nWritten by Supun B Fernando\n\n${currentSong.lyricsSi.join("\n")}`;
        navigator.clipboard.writeText(text).then(() => {
          window.sbfToast(
            lang() === "si" ? "පද පෙළ පිටපත් කරගත්තා" : "Lyrics copied to clipboard",
            "✦"
          );
        });
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    window.addEventListener("sbf:langchange", () => {
      renderSongs();
      if (currentSong && backdrop && backdrop.classList.contains("open")) {
        openModal(currentSong.id);
      }
    });

    renderSongs();

    // Open direct song link if ?song=id
    const params = new URLSearchParams(window.location.search);
    const directSong = params.get("song");
    if (directSong) {
      setTimeout(() => openModal(directSong), 220);
    }
  });
})();
