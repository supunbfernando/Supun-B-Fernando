/* ==========================================================================
   Supun B Fernando — Lyric Journal Controller (lyrics.js)
   Handles: Entry Switching, Parchment / Midnight Ink Reader Mode,
            Interactive Poetic Metaphor Annotations, Copy Favorite Line
   ========================================================================== */

(function () {
  "use strict";

  let activeCategory = "all";
  let activeEntryId = null;
  let readerMode = "ink";

  function lang() {
    return window.sbfGetLang ? window.sbfGetLang() : "en";
  }

  function getFiltered() {
    const entries = window.SBF_DATA ? window.SBF_DATA.journalEntries : [];
    if (activeCategory === "all") return entries;
    return entries.filter((e) => e.category === activeCategory);
  }

  function renderSidebar() {
    const list = document.getElementById("journal-list");
    if (!list) return;
    const l = lang();
    const entries = getFiltered();

    if (!entries.length) {
      list.innerHTML = `<p class="text-sm text-[#a69a8a] py-6 text-center">${l === "si" ? "සටහන් නැත" : "No entries in this mood."}</p>`;
      return;
    }

    if (!entries.some((e) => e.id === activeEntryId)) {
      activeEntryId = entries[0].id;
    }

    list.innerHTML = entries
      .map((entry) => {
        const isActive = entry.id === activeEntryId;
        return `
        <button data-entry-id="${entry.id}" class="w-full text-left p-4 rounded-xl border transition-all duration-300 ${
          isActive
            ? "bg-[#c9a25b]/14 border-[#c9a25b]/55 shadow-lg"
            : "bg-[#14110e]/60 border-[#f4ede1]/10 hover:border-[#c9a25b]/30"
        }">
          <div class="flex items-center gap-3">
            <img src="${entry.cover}" alt="${entry.titleEn}" class="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#f4ede1]/10" />
            <div class="min-w-0">
              <p class="text-[10px] uppercase tracking-[0.18em] text-[#e6c88a]/85 truncate">${l === "si" ? entry.moodSi : entry.moodEn}</p>
              <h4 class="font-sinhala text-sm text-[#f4ede1] truncate mt-0.5">${entry.titleSi}</h4>
              <p class="text-xs text-[#a69a8a] truncate">${entry.titleEn}</p>
            </div>
          </div>
        </button>`;
      })
      .join("");

    list.querySelectorAll("[data-entry-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEntryId = btn.getAttribute("data-entry-id");
        renderSidebar();
        renderActiveEntry();
      });
    });
  }

  function renderActiveEntry() {
    const entry = (window.SBF_DATA.journalEntries || []).find((e) => e.id === activeEntryId);
    if (!entry) return;
    const l = lang();

    document.getElementById("j-date").textContent = l === "si" ? entry.dateSi : entry.dateEn;
    document.getElementById("j-mood").textContent = l === "si" ? entry.moodSi : entry.moodEn;
    document.getElementById("j-title-si").textContent = entry.titleSi;
    document.getElementById("j-title-en").textContent = entry.titleEn;
    document.getElementById("j-cover").src = entry.cover;
    document.getElementById("j-reflection").textContent = l === "si" ? entry.reflectionSi : entry.reflectionEn;

    const noteBox = document.getElementById("j-annotation-box");
    const noteText = document.getElementById("j-annotation-text");
    const noteLine = document.getElementById("j-annotation-line");

    const linesWrap = document.getElementById("j-lines");
    linesWrap.innerHTML = entry.lines
      .map(
        (ln, i) => `
      <div class="pb-5 border-b journal-line last:border-b-0">
        <button type="button" data-line-idx="${i}" class="text-left group w-full">
          <p class="font-sinhala text-xl sm:text-2xl leading-relaxed">
            <span class="lyric-annotated ${i === 0 ? "active-note" : ""}">${ln.si}</span>
          </p>
          <p class="font-display italic text-base sm:text-lg journal-muted mt-1">${ln.en}</p>
        </button>
      </div>`
      )
      .join("");

    function showAnnotation(idx) {
      const ln = entry.lines[idx];
      if (!ln) return;
      noteLine.textContent = `"${ln.si}"`;
      noteText.textContent = l === "si" ? ln.noteSi : ln.noteEn;
      noteBox.classList.remove("opacity-0");

      linesWrap.querySelectorAll(".lyric-annotated").forEach((el, i) => {
        el.classList.toggle("active-note", i === idx);
      });
    }

    linesWrap.querySelectorAll("[data-line-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showAnnotation(Number(btn.getAttribute("data-line-idx")));
      });
    });

    showAnnotation(0);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sheet = document.getElementById("journal-sheet");
    const modeInk = document.getElementById("mode-ink-btn");
    const modeParchment = document.getElementById("mode-parchment-btn");
    const copyEntryBtn = document.getElementById("j-copy-btn");

    function setReaderMode(mode) {
      readerMode = mode;
      if (!sheet) return;
      sheet.classList.toggle("mode-ink", mode === "ink");
      sheet.classList.toggle("mode-parchment", mode === "parchment");
      if (modeInk) modeInk.classList.toggle("active", mode === "ink");
      if (modeParchment) modeParchment.classList.toggle("active", mode === "parchment");
    }

    if (modeInk) modeInk.addEventListener("click", () => setReaderMode("ink"));
    if (modeParchment) modeParchment.addEventListener("click", () => setReaderMode("parchment"));

    document.querySelectorAll("[data-jfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-jfilter");
        document.querySelectorAll("[data-jfilter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderSidebar();
        renderActiveEntry();
      });
    });

    if (copyEntryBtn) {
      copyEntryBtn.addEventListener("click", () => {
        const entry = window.SBF_DATA.journalEntries.find((e) => e.id === activeEntryId);
        if (!entry) return;
        const text = `${entry.titleSi}\n\n${entry.lines.map((ln) => ln.si).join("\n")}\n\n— Supun B Fernando`;
        navigator.clipboard.writeText(text).then(() => {
          window.sbfToast(
            lang() === "si" ? "කාව්‍යමය සටහන පිටපත් විය" : "Verse excerpt copied",
            "✎"
          );
        });
      });
    }

    setReaderMode(readerMode);
    renderSidebar();
    renderActiveEntry();

    window.addEventListener("sbf:langchange", () => {
      renderSidebar();
      renderActiveEntry();
    });
  });
})();
