(() => {
  "use strict";
  const config = window.ACATONI_CONFIG;
  const days = window.ACATONI_DAYS;
  const rules = window.AcatoniCalendar;
  const byId = (id) => document.getElementById(id);
  const grid = byId("calendar-grid");
  const dialog = byId("day-dialog");
  const snackbar = byId("snackbar");
  let activeDay = null;
  let galleryIndex = 0;
  let snackbarTimer;
  let lastDateKey;

  // Anteprima date SOLO su localhost: ?date=2026-12-01. Ignorata su GitHub Pages.
  const localPreview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const previewDate = localPreview ? new URLSearchParams(location.search).get("date") : null;
  const parsedPreview = /^\d{4}-\d{2}-\d{2}$/.test(previewDate || "")
    ? new Date(`${previewDate}T12:00:00Z`) : null;
  const now = () => parsedPreview && !Number.isNaN(parsedPreview.getTime()) ? parsedPreview : new Date();

  function setImage(image, src, alt) {
    image.alt = alt;
    image.hidden = false;
    image.onerror = () => {
      image.onerror = () => { image.hidden = true; };
      image.src = config.fallbackImage;
    };
    image.src = src;
  }

  function showSnackbar(message) {
    clearTimeout(snackbarTimer);
    snackbar.textContent = message;
    snackbar.classList.add("is-visible");
    snackbarTimer = setTimeout(() => {
      snackbar.classList.remove("is-visible");
      snackbar.textContent = "";
    }, config.snackbarDuration);
  }

  function shake(card) {
    card.classList.remove("is-shaking");
    void card.offsetWidth; // Riavvia l'animazione anche con click ravvicinati.
    card.classList.add("is-shaking");
  }

  function updateCalendar() {
    const date = now();
    const key = rules.dateKey(date, config.timeZone);
    if (key === lastDateKey) return;
    lastDateKey = key;
    let unlockedCount = 0;
    days.forEach((day) => {
      const card = grid.querySelector(`[data-day="${day.day}"]`);
      const unlocked = rules.isUnlocked(day.day, date, config);
      if (unlocked) unlockedCount += 1;
      card.classList.toggle("is-unlocked", unlocked);
      card.classList.toggle("is-today", key === config.year * 10000 + 1200 + day.day);
      card.setAttribute("aria-label", `${day.day} dicembre: ${unlocked ? "apri la sorpresa" : "ancora da scoprire"}`);
      card.querySelector(".card-state").textContent = unlocked ? "Scopri" : `${day.day} dicembre`;
      setImage(card.querySelector("img"), rules.cardImage(day, date, config), "");
    });
    const status = unlockedCount === 0 ? `Si comincia il 1° dicembre ${config.year}`
      : unlockedCount === days.length ? "Tutte le sorprese sono aperte. Buon Natale!"
      : `${unlockedCount} ${unlockedCount === 1 ? "sorpresa da scoprire" : "sorprese da scoprire"}`;
    byId("calendar-status").textContent = status + (parsedPreview ? " · Anteprima locale" : "");
  }

  function showDetail() {
    byId("gallery-view").hidden = true;
    byId("day-detail").hidden = false;
    dialog.setAttribute("aria-labelledby", "dialog-title");
    dialog.classList.remove("is-gallery");
  }

  function openDay(day, card) {
    updateCalendar();
    if (!rules.isUnlocked(day.day, now(), config)) {
      shake(card);
      showSnackbar(config.lockedMessage.replaceAll("{day}", String(day.day)));
      return;
    }
    activeDay = day;
    showDetail();
    byId("detail-date").textContent = `${day.day} dicembre`;
    byId("dialog-title").textContent = day.title;
    byId("detail-description").textContent = day.description;
    byId("open-gallery").textContent = day.galleryButton || config.galleryButton;
    setImage(byId("detail-image"), day.image, day.imageAlt);
    dialog.showModal();
    document.body.classList.add("modal-open");
  }

  function renderGallery() {
    const items = activeDay.gallery;
    byId("gallery-empty").hidden = items.length !== 0;
    byId("gallery-content").hidden = items.length === 0;
    byId("gallery-empty").textContent = config.emptyGalleryMessage;
    if (!items.length) return;
    const item = items[galleryIndex];
    setImage(byId("gallery-image"), item.src, item.alt || `Foto ${galleryIndex + 1} del ${activeDay.day} dicembre`);
    byId("gallery-caption").textContent = item.caption || "";
    byId("gallery-counter").textContent = `${galleryIndex + 1} / ${items.length}`;
    byId("previous-image").disabled = galleryIndex === 0;
    byId("next-image").disabled = galleryIndex === items.length - 1;
  }

  function moveGallery(offset) {
    if (!activeDay?.gallery.length) return;
    galleryIndex = Math.max(0, Math.min(activeDay.gallery.length - 1, galleryIndex + offset));
    renderGallery();
  }

  byId("site-title").textContent = config.title;
  document.title = `${config.title} — Calendario dell'Avvento`;
  byId("site-intro").textContent = config.intro;

  days.forEach((day) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "day-card";
    card.dataset.day = day.day;
    card.setAttribute("aria-haspopup", "dialog");
    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = day.day;
    const image = document.createElement("img");
    image.className = "card-image";
    image.loading = day.day <= 6 ? "eager" : "lazy";
    image.decoding = "async";
    const state = document.createElement("span");
    state.className = "card-state";
    card.append(number, image, state);
    card.addEventListener("click", () => openDay(day, card));
    card.addEventListener("animationend", () => card.classList.remove("is-shaking"));
    grid.append(card);
  });

  byId("open-gallery").addEventListener("click", () => {
    galleryIndex = 0;
    byId("day-detail").hidden = true;
    byId("gallery-view").hidden = false;
    byId("gallery-title").textContent = `Gallery · ${activeDay.day} dicembre`;
    dialog.setAttribute("aria-labelledby", "gallery-title");
    dialog.classList.add("is-gallery");
    renderGallery();
    byId("back-to-day").focus();
  });
  byId("back-to-day").addEventListener("click", () => {
    showDetail();
    byId("open-gallery").focus();
  });
  byId("previous-image").addEventListener("click", () => moveGallery(-1));
  byId("next-image").addEventListener("click", () => moveGallery(1));
  byId("close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    activeDay = null;
  });
  dialog.addEventListener("keydown", (event) => {
    if (byId("gallery-view").hidden) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveGallery(event.key === "ArrowLeft" ? -1 : 1);
    }
  });

  updateCalendar();
  setInterval(updateCalendar, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateCalendar(); });
  window.addEventListener("focus", updateCalendar);
})();
