(() => {
  "use strict";
  const config = window.ACATONI_CONFIG;
  const days = window.ACATONI_DAYS;
  const rules = window.AcatoniCalendar;
  const byId = (id) => document.getElementById(id);
  const grid = byId("calendar-grid");
  const dialog = byId("day-dialog");
  const snackbar = byId("snackbar");
  const audio = byId("day-audio");
  const audioButton = byId("toggle-audio");
  const imageDialog = byId("image-dialog");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealedThisSession = new Set();
  let audioRequest = 0;
  let audioWanted = false;
  let activeDay = null;
  let galleryIndex = 0;
  let snackbarTimer;
  let lastTimeKey;

  // Anteprima date SOLO su localhost: ?date=2026-12-01. Ignorata su GitHub Pages.
  const localPreview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const previewDate = localPreview ? new URLSearchParams(location.search).get("date") : null;
  const parsedPreview = /^\d{4}-\d{2}-\d{2}$/.test(previewDate || "")
    ? new Date(`${previewDate}T12:00:00Z`) : null;
  const now = () => parsedPreview && !Number.isNaN(parsedPreview.getTime()) ? parsedPreview : new Date();

  function animateReveal(card) {
    card.classList.remove("is-revealing");
    void card.offsetWidth; // Riavvia anche se il pulsante viene premuto durante l'animazione.
    card.classList.add("is-revealing");
  }

  function revealKey(day) {
    return `acatoni:reveal:${location.pathname}:${parsedPreview ? "preview:" : ""}${config.year}:${day}`;
  }

  function prepareToday(card, day) {
    const storageKey = revealKey(day);
    if (revealedThisSession.has(storageKey)) return;
    try { if (window.localStorage.getItem(storageKey)) return; } catch { /* Storage privato/non disponibile. */ }
    card.classList.add("is-ready");
  }

  function rememberReveal(day) {
    const storageKey = revealKey(day);
    revealedThisSession.add(storageKey);
    try { window.localStorage.setItem(storageKey, "1"); } catch { /* Resta valido per questa visita. */ }
  }

  function updateAudioButton() {
    audioButton.textContent = audioWanted ? "Ⅱ Pausa" : "▶ Audio";
    audioButton.setAttribute("aria-pressed", String(audioWanted));
    audioButton.setAttribute("aria-label", audioWanted ? "Metti in pausa l'audio" : "Riproduci l'audio in loop");
  }

  function stopAudio() {
    audioRequest += 1;
    audioWanted = false;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    updateAudioButton();
  }

  function audioError() {
    audioWanted = false;
    audio.pause();
    updateAudioButton();
    byId("audio-status").textContent = "Impossibile riprodurre l'audio. Riprova tra poco.";
    byId("audio-status").hidden = false;
  }

  function openImage(image) {
    if (image.hidden || !dialog.open || imageDialog.open) return;
    setImage(byId("full-image"), image.currentSrc || image.src, image.alt);
    imageDialog.showModal();
  }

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
    if (document.hidden) return;
    const date = now();
    const key = rules.dateKey(date, config.timeZone);
    const timeKey = key * 100 + rules.localHour(date, config.timeZone);
    if (timeKey === lastTimeKey) return;
    lastTimeKey = timeKey;
    const today = days.find((day) => key === config.year * 10000 + 1200 + day.day);
    byId("replay-reveal").hidden = !today;
    byId("replay-reveal").dataset.day = today ? String(today.day) : "";
    let unlockedCount = 0;
    days.forEach((day) => {
      const card = grid.querySelector(`[data-day="${day.day}"]`);
      const unlocked = rules.isUnlocked(day.day, date, config);
      const preOpening = !unlocked && rules.isPreOpening(day.day, date, config);
      if (unlocked) unlockedCount += 1;
      card.classList.toggle("is-unlocked", unlocked);
      card.classList.toggle("is-preopening", preOpening);
      card.classList.toggle("is-today", key === config.year * 10000 + 1200 + day.day);
      if (key !== config.year * 10000 + 1200 + day.day) {
        card.classList.remove("is-ready", "is-revealing");
        card.opening = false;
      }
      card.setAttribute("aria-label", `${day.day} dicembre: ${unlocked ? "apri la sorpresa" : "ancora da scoprire"}`);
      card.querySelector(".card-state").textContent = unlocked ? "Scopri" : `${day.day} dicembre`;
      setImage(card.querySelector("img"), rules.cardImage(day, date, config), "");
      if (unlocked && key === config.year * 10000 + 1200 + day.day) prepareToday(card, day.day);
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
    if (card.opening) return;
    if (card.classList.contains("is-ready")) {
      card.classList.remove("is-ready");
      rememberReveal(day.day);
      if (!reducedMotion.matches) {
        card.opening = true;
        animateReveal(card);
        return;
      }
    }
    activeDay = day;
    stopAudio();
    audioButton.hidden = !day.audioSrc;
    dialog.classList.toggle("has-audio", Boolean(day.audioSrc));
    byId("audio-status").hidden = true;
    if (day.audioSrc) audio.src = day.audioSrc;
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
    const cover = document.createElement("img");
    cover.className = "card-cover";
    cover.src = config.lockedImage;
    cover.alt = "";
    cover.setAttribute("aria-hidden", "true");
    card.append(number, image, state, cover);
    card.addEventListener("click", () => openDay(day, card));
    card.addEventListener("animationend", (event) => {
      if (event.animationName === "uncover") {
        card.classList.remove("is-revealing");
        if (card.opening) {
          card.opening = false;
          openDay(day, card);
        }
      }
      if (event.animationName === "shake") card.classList.remove("is-shaking");
    });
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
  audioButton.addEventListener("click", async () => {
    if (!activeDay?.audioSrc) return;
    const request = ++audioRequest;
    audioWanted = !audioWanted;
    byId("audio-status").hidden = true;
    updateAudioButton();
    if (!audioWanted) { audio.pause(); return; }
    try {
      await audio.play();
    } catch (error) {
      if (request === audioRequest && dialog.open && error.name !== "AbortError") audioError();
    }
  });
  audio.addEventListener("error", () => { if (audioWanted && dialog.open) audioError(); });
  byId("detail-preview").addEventListener("click", () => openImage(byId("detail-image")));
  byId("gallery-preview").addEventListener("click", () => openImage(byId("gallery-image")));
  byId("close-image").addEventListener("click", () => imageDialog.close());
  imageDialog.addEventListener("click", (event) => { if (event.target === imageDialog) imageDialog.close(); });
  imageDialog.addEventListener("close", () => byId("full-image").removeAttribute("src"));
  byId("replay-reveal").addEventListener("click", () => {
    updateCalendar();
    const day = byId("replay-reveal").dataset.day;
    if (!day) return;
    const card = grid.querySelector(`[data-day="${day}"]`);
    card.scrollIntoView({ behavior: "instant", block: "center" });
    card.opening = false;
    card.classList.remove("is-revealing");
    card.classList.add("is-ready");
  });
  dialog.addEventListener("click", (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener("close", () => {
    stopAudio();
    if (imageDialog.open) imageDialog.close();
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
