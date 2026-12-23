/* ==========================================================================
   Supun B Fernando — Contact & Commission Controller (contact.js)
   Handles: Mood Chips, Form Validation, Submission Confirmation Modal, FAQ
   ========================================================================== */

(function () {
  "use strict";

  const selectedMoods = new Set();

  function lang() {
    return window.sbfGetLang ? window.sbfGetLang() : "en";
  }

  function renderFaqs() {
    const wrap = document.getElementById("faq-list");
    if (!wrap || !window.SBF_DATA) return;
    const l = lang();

    wrap.innerHTML = window.SBF_DATA.faqs
      .map(
        (item, idx) => `
      <div class="accordion-item rounded-2xl border border-[#f4ede1]/10 bg-[#14110e]/70 overflow-hidden transition-colors hover:border-[#c9a25b]/35" data-faq="${idx}">
        <button type="button" class="w-full px-6 py-5 flex items-center justify-between gap-4 text-left">
          <span class="text-sm sm:text-base font-medium text-[#f4ede1] ${l === "si" ? "font-sinhala-sans" : ""}">
            ${l === "si" ? item.qSi : item.qEn}
          </span>
          <span class="accordion-icon w-7 h-7 rounded-full border border-[#c9a25b]/40 text-[#e6c88a] flex items-center justify-center shrink-0 text-lg leading-none">+</span>
        </button>
        <div class="accordion-content">
          <p class="px-6 pb-5 text-sm leading-relaxed text-[#a69a8a] ${l === "si" ? "font-sinhala-sans" : ""}">
            ${l === "si" ? item.aSi : item.aEn}
          </p>
        </div>
      </div>`
      )
      .join("");

    wrap.querySelectorAll(".accordion-item").forEach((item) => {
      const btn = item.querySelector("button");
      const content = item.querySelector(".accordion-content");
      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        wrap.querySelectorAll(".accordion-item").forEach((other) => {
          other.classList.remove("open");
          other.querySelector(".accordion-content").style.maxHeight = null;
        });
        if (!isOpen) {
          item.classList.add("open");
          content.style.maxHeight = `${content.scrollHeight}px`;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Mood chips selection
    document.querySelectorAll(".mood-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const mood = chip.getAttribute("data-mood");
        if (selectedMoods.has(mood)) {
          selectedMoods.delete(mood);
          chip.classList.remove("active");
        } else {
          selectedMoods.add(mood);
          chip.classList.add("active");
        }
      });
    });

    // Contact Form Submission
    const form = document.getElementById("commission-form");
    const successModal = document.getElementById("success-modal");
    const successClose = document.getElementById("success-close");
    const summaryText = document.getElementById("success-summary");

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = form.querySelector("#f-name").value.trim();
        const email = form.querySelector("#f-email").value.trim();
        const type = form.querySelector("#f-type").value;
        const message = form.querySelector("#f-message").value.trim();
        const l = lang();

        if (!name || !email || !message) {
          window.sbfToast(
            l === "si"
              ? "කරුණාකර නම, ඊමේල් සහ පණිවිඩය පුරවන්න"
              : "Please fill in your name, email, and project message",
            "!"
          );
          return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
          window.sbfToast(
            l === "si" ? "කරුණාකර නිවැරදි ඊමේල් ලිපිනයක් ඇතුළත් කරන්න" : "Please enter a valid email address",
            "!"
          );
          return;
        }

        const moodsList = selectedMoods.size ? Array.from(selectedMoods).join(", ") : "Custom Mood";
        if (summaryText) {
          summaryText.textContent =
            l === "si"
              ? `ස්තුතියි ${name}! ඔබේ "${type}" (${moodsList}) යෝජනාව සටහන් කරගත්තා. ඉක්මනින්ම ${email} වෙත පිළිතුරු ලැබෙනු ඇත.`
              : `Thank you, ${name}! Your "${type}" brief (${moodsList}) has been received as a demo submission. Connect Formspree/EmailJS later to deliver live emails to ${email}.`;
        }

        if (successModal) {
          successModal.classList.add("open");
          document.body.classList.add("overflow-hidden");
        }
        form.reset();
        selectedMoods.clear();
        document.querySelectorAll(".mood-chip").forEach((c) => c.classList.remove("active"));
      });
    }

    function closeSuccess() {
      successModal?.classList.remove("open");
      document.body.classList.remove("overflow-hidden");
    }
    successClose?.addEventListener("click", closeSuccess);
    successModal?.addEventListener("click", (e) => {
      if (e.target === successModal) closeSuccess();
    });

    // Copy email shortcut
    document.getElementById("copy-email-btn")?.addEventListener("click", () => {
      navigator.clipboard.writeText(window.SBF_DATA.brand.email).then(() => {
        window.sbfToast(
          lang() === "si" ? "ඊමේල් ලිපිනය පිටපත් විය" : "Email address copied",
          "✉"
        );
      });
    });

    renderFaqs();
    window.addEventListener("sbf:langchange", renderFaqs);
  });
})();
