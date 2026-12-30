/* LUJ Download Manager Website — Progressive Enhancement (~3 KB)
 * Core reading, OS dark/light theme, FAQ accordions, GitHub rating link, and downloads
 * work cleanly even when JavaScript is disabled.
 */
(function () {
  "use strict";

  const root = document.documentElement;
  const STORAGE_KEY = "luj-site-look";
  const GITHUB_ISSUES_NEW = "https://github.com/ahmedxelemam-netizen/luj-download-manager-releases/issues/new";
  const themeBtn = document.getElementById("themeBtn");

  function systemLook() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function savedLook() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === "dark" || v === "light" ? v : null;
    } catch {
      return null;
    }
  }

  function persistLook(look) {
    try {
      localStorage.setItem(STORAGE_KEY, look);
    } catch {
      // Storage unavailable.
    }
  }

  function syncPictures(look) {
    document.querySelectorAll("picture[data-dark]").forEach((pic) => {
      const srcBase = look === "light" ? pic.dataset.light : pic.dataset.dark;
      const srcSmall = look === "light" ? pic.dataset.lightSmall : pic.dataset.darkSmall;
      const source = pic.querySelector("source");
      const img = pic.querySelector("img");
      if (source && srcBase && srcSmall) {
        source.media = "all";
        source.srcset = `${srcSmall} 680w, ${srcBase} 960w`;
      }
      if (img && srcBase) {
        img.src = srcBase;
      }
    });
  }

  function applyLook(look, store) {
    root.setAttribute("data-look", look);
    if (store) persistLook(look);
    if (themeBtn) {
      const nextIsLight = look === "dark";
      themeBtn.textContent = nextIsLight ? "Light" : "Dark";
      themeBtn.setAttribute("aria-label", nextIsLight ? "Switch to light mode" : "Switch to dark mode");
      themeBtn.setAttribute("aria-pressed", String(look === "light"));
    }
    syncPictures(look);
  }

  const queryTheme = new URLSearchParams(window.location.search).get("theme");
  const initialLook =
    queryTheme === "dark" || queryTheme === "light"
      ? queryTheme
      : savedLook() || systemLook();
  applyLook(initialLook, false);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-look") === "light" ? "light" : "dark";
      applyLook(current === "dark" ? "light" : "dark", true);
    });
  }

  // WAI-ARIA Accessible Capability Tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-tab]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"][data-panel]'));

  function activateTab(id, moveFocus) {
    tabs.forEach((tab) => {
      const selected = tab.dataset.tab === id;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== id;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab, false));
    tab.addEventListener("keydown", (e) => {
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (index + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateTab(tabs[nextIdx].dataset.tab, true);
      }
    });
  });

  // Honest GitHub-Backed Rating & Feedback Composer (Zero Tracking, Zero Fake Counts)
  const RATING_LABELS = {
    1: "1 / 5 — Needs work",
    2: "2 / 5 — Fair",
    3: "3 / 5 — Good",
    4: "4 / 5 — Very good",
    5: "5 / 5 — Excellent",
  };
  const starBtns = Array.from(document.querySelectorAll("[data-star]"));
  const topicBtns = Array.from(document.querySelectorAll("[data-topic]"));
  const statusEl = document.getElementById("rateStatus");
  const noteEl = document.getElementById("rateNote");
  const submitLink = document.getElementById("rateSubmit");

  let selectedStars = 5;
  let selectedTopic = "Rating";

  function syncFeedbackLink() {
    if (!submitLink) return;
    const starsBar = "\u2605".repeat(selectedStars) + "\u2606".repeat(5 - selectedStars);
    const note = noteEl ? noteEl.value.trim() : "";
    const title = `[${selectedTopic}] ${selectedStars}/5 — LUJ Download Manager v0.1.5`;
    const bodyLines = [
      `**Rating:** ${starsBar} (${selectedStars}/5)`,
      `**Topic:** ${selectedTopic}`,
      `**App Version:** v0.1.5`,
      "",
      note ? `**Comment:**\n${note}` : "**Comment:**\n(Add your thoughts here before submitting.)",
    ];
    const params = new URLSearchParams({
      labels: "feedback",
      title,
      body: bodyLines.join("\n"),
    });
    submitLink.href = `${GITHUB_ISSUES_NEW}?${params.toString()}`;
  }

  function setStars(val, moveFocus) {
    selectedStars = Math.max(1, Math.min(5, val));
    starBtns.forEach((btn) => {
      const n = Number(btn.dataset.star);
      const checked = n === selectedStars;
      btn.classList.toggle("lit", n <= selectedStars);
      btn.setAttribute("aria-checked", String(checked));
      btn.tabIndex = checked ? 0 : -1;
      if (checked && moveFocus) btn.focus();
    });
    if (statusEl) statusEl.textContent = RATING_LABELS[selectedStars];
    syncFeedbackLink();
  }

  starBtns.forEach((btn) => {
    btn.addEventListener("click", () => setStars(Number(btn.dataset.star), false));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        setStars(selectedStars < 5 ? selectedStars + 1 : 5, true);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        setStars(selectedStars > 1 ? selectedStars - 1 : 1, true);
      } else if (e.key === "Home") {
        e.preventDefault();
        setStars(1, true);
      } else if (e.key === "End") {
        e.preventDefault();
        setStars(5, true);
      }
    });
  });

  topicBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedTopic = btn.dataset.topic || "Rating";
      topicBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      syncFeedbackLink();
    });
  });

  if (noteEl) {
    noteEl.addEventListener("input", syncFeedbackLink);
  }

  if (starBtns.length > 0) {
    setStars(5, false);
  }
})();
