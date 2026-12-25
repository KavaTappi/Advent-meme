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
  const videoDialog = byId("video-dialog");
  const video = byId("day-video");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealedThisSession = new Set();
  let audioRequest = 0;
  let audioWanted = false;
  let activeDay = null;
  let galleryIndex = 0;
  let photoPanels = [];
  let cancelPhotoPreparation = () => {};
  let videoIndex = 0;
  let videoItems = [];
  let snackbarTimer;
  let snackbarSequence = 0;
  let pendingSnackbarActive = false;
  let snackbarItems = [];
  let audioPausedForVideo = false;
  let lastTimeKey;

  const snow = byId("snowfall");
  if (!reducedMotion.matches) {
    for (let index = 0; index < 38; index += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.style.setProperty("--x", `${Math.random() * 100}%`);
      flake.style.setProperty("--size", `${3 + Math.random() * 6}px`);
      flake.style.setProperty("--duration", `${10 + Math.random() * 14}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 24}s`);
      flake.style.setProperty("--drift", `${(Math.random() - .5) * 120}px`);
      snow.append(flake);
    }
  }

  const snackbarReady = fetch("./snackbar/snackbars.json")
    .then((response) => { if (!response.ok) throw Error("Snackbars unavailable"); return response.json(); })
    .then((data) => {
      snackbarItems = Array.isArray(data.immagini) ? data.immagini.filter((item) => item.filename && item.caption) : [];
    })
    .catch(() => { /* Il messaggio predefinito resta disponibile anche offline. */ });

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
    const catchUp = rules.isCatchUpDay(day, config) ? `:catch-up:${rules.openingDay(day, config)}` : "";
    return `acatoni:reveal:${location.pathname}:${parsedPreview ? "preview:" : ""}${config.year}:${day}${catchUp}`;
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

  function startDayAudio(day) {
    stopAudio();
    audioButton.hidden = !day.audioSrc;
    dialog.classList.toggle("has-audio", Boolean(day.audioSrc));
    byId("audio-status").hidden = true;
    if (!day.audioSrc) return;
    audio.src = day.audioSrc;
    audioWanted = true;
    updateAudioButton();
    const request = ++audioRequest;
    // Chiamato direttamente dal click sulla casella, anche prima dell'animazione.
    try {
      Promise.resolve(audio.play()).catch((error) => {
        if (request === audioRequest && activeDay === day && error.name !== "AbortError") audioError();
      });
    } catch (error) {
      if (request === audioRequest && activeDay === day && error.name !== "AbortError") audioError();
    }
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
    if (pendingSnackbarActive) return;
    clearTimeout(snackbarTimer);
    const sequence = ++snackbarSequence;
    const show = () => {
      renderSnackbar(message);
      snackbar.classList.add("is-visible");
      snackbarTimer = setTimeout(() => {
        snackbar.classList.remove("is-visible");
        snackbar.replaceChildren();
      }, config.snackbarDuration);
    };
    show();
    // Se il JSON è ancora in caricamento, sostituisci il testo appena arriva.
    if (!snackbarItems.length) snackbarReady.then(() => {
      if (sequence === snackbarSequence && snackbar.classList.contains("is-visible") && snackbarItems.length) renderSnackbar(message);
    });
  }

  function showPendingSnackbar() {
    if (pendingSnackbarActive) return;
    pendingSnackbarActive = true;
    clearTimeout(snackbarTimer);
    const sequence = ++snackbarSequence; // Invalida anche un caricamento del JSON delle snackbar casuali.
    const configuredDuration = Number(config.pendingGifDuration);
    const duration = Number.isFinite(configuredDuration) && configuredDuration > 0 ? configuredDuration : 5000;
    snackbar.replaceChildren();
    const caption = document.createElement("span");
    caption.className = "snackbar-caption";
    caption.textContent = config.pendingMessage;
    snackbar.classList.add("is-visible");
    let started = false;
    const startDuration = () => {
      if (started || sequence !== snackbarSequence) return;
      started = true;
      clearTimeout(snackbarTimer);
      snackbarTimer = setTimeout(() => {
        if (sequence !== snackbarSequence) return;
        snackbar.classList.remove("is-visible");
        snackbar.replaceChildren();
        pendingSnackbarActive = false;
      }, duration);
    };
    if (!config.pendingGif) {
      snackbar.append(caption);
      startDuration();
      return;
    }
    const picture = document.createElement("img");
    picture.className = "snackbar-image";
    picture.alt = "";
    picture.hidden = true;
    picture.onload = () => {
      if (started || sequence !== snackbarSequence) return;
      picture.hidden = false;
      startDuration();
    };
    picture.onerror = startDuration; // La GIF non caricata non impedisce di leggere il messaggio.
    snackbar.append(picture, caption);
    // URL distinto per riavviare la GIF solo su un nuovo click accettato.
    picture.src = `${config.pendingGif}${config.pendingGif.includes("?") ? "&" : "?"}play=${sequence}`;
    // Una connessione ferma non deve bloccare indefinitamente i click.
    snackbarTimer = setTimeout(startDuration, 10000);
    if (picture.complete && picture.naturalWidth) picture.onload();
  }

  function renderSnackbar(message) {
    snackbar.replaceChildren();
    const item = snackbarItems[Math.floor(Math.random() * snackbarItems.length)];
    if (item) {
      const picture = document.createElement("img");
      picture.className = "snackbar-image";
      picture.src = `./snackbar/${encodeURIComponent(item.filename)}`;
      picture.alt = "";
      const caption = document.createElement("span");
      caption.className = "snackbar-caption";
      caption.textContent = item.caption;
      snackbar.append(picture, caption);
    } else {
      const caption = document.createElement("span");
      caption.className = "snackbar-caption";
      caption.textContent = message;
      snackbar.append(caption);
    }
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
    const timeKey = key * 1440 + rules.localMinutes(date, config.timeZone);
    if (timeKey === lastTimeKey) return;
    lastTimeKey = timeKey;
    const today = days.filter((day) => key === config.year * 10000 + 1200 + rules.openingDay(day.day, config)
      && rules.isUnlocked(day.day, date, config));
    // Il replay continua a indicare la casella ordinaria del giorno, anche durante un recupero.
    const replayDay = today.find((day) => !rules.isCatchUpDay(day.day, config)) || today[0];
    byId("replay-reveal").hidden = !replayDay;
    byId("replay-reveal").dataset.day = replayDay ? String(replayDay.day) : "";
    let unlockedCount = 0;
    days.forEach((day) => {
      const card = grid.querySelector(`[data-day="${day.day}"]`);
      const pending = rules.isPending(day);
      const unlocked = rules.isUnlocked(day.day, date, config);
      const preOpening = !unlocked && rules.isPreOpening(day.day, date, config);
      if (unlocked) unlockedCount += 1;
      card.classList.toggle("is-unlocked", unlocked);
      card.classList.toggle("is-preopening", preOpening);
      card.classList.toggle("is-today", !pending && key === config.year * 10000 + 1200 + rules.openingDay(day.day, config));
      if (pending || key !== config.year * 10000 + 1200 + rules.openingDay(day.day, config)) {
        card.classList.remove("is-ready", "is-revealing");
        card.opening = false;
      }
      card.setAttribute("aria-label", `${day.label || day.day} dicembre: ${pending ? "contenuto in arrivo" : unlocked ? "apri la sorpresa" : "ancora da scoprire"}`);
      if (pending) card.removeAttribute("aria-haspopup");
      else card.setAttribute("aria-haspopup", "dialog");
      card.querySelector(".card-state").textContent = pending ? "Prossimamente" : unlocked ? "Scopri" : `${day.label || day.day} dicembre`;
      setImage(card.querySelector("img"), rules.cardImage(day, date, config), "");
      if (unlocked && key === config.year * 10000 + 1200 + rules.openingDay(day.day, config)) prepareToday(card, day.day);
    });
    const status = unlockedCount === 0 ? `Si comincia il 1° dicembre ${config.year}`
      : unlockedCount === days.length ? "Tutte le sorprese sono aperte. Buon Natale!"
      : `${unlockedCount} ${unlockedCount === 1 ? "sorpresa da scoprire" : "sorprese da scoprire"}`;
    byId("calendar-status").textContent = status + (parsedPreview ? " · Anteprima locale" : "");
  }

  function updateDetailLayout() {
    if (!dialog.open) return;
    photoPanels.forEach(({ panel, image, description }) => {
      panel.classList.remove("is-stacked");
      if (image.hidden || !image.naturalWidth || !image.naturalHeight) return;
      const imageHeight = image.getBoundingClientRect().height;
      if (!imageHeight) return;
      const textHeight = description.getBoundingClientRect().height;
      panel.classList.toggle("is-stacked", textHeight > imageHeight * 1.2);
    });
  }

  function openDay(day, card, fromReveal = false) {
    if (pendingSnackbarActive || (fromReveal && activeDay !== day)) return;
    updateCalendar();
    if (rules.isPending(day)) {
      cancelPhotoPreparation();
      activeDay = null;
      stopAudio();
      showPendingSnackbar();
      return;
    }
    if (!rules.isUnlocked(day.day, now(), config)) {
      shake(card);
      showSnackbar(config.lockedMessage.replaceAll("{day}", String(rules.openingDay(day.day, config))));
      return;
    }
    if (card.opening) return;
    if (!fromReveal) {
      cancelPhotoPreparation();
      activeDay = day;
      startDayAudio(day);
    }
    if (card.classList.contains("is-ready")) {
      card.classList.remove("is-ready");
      rememberReveal(day.day);
      if (!reducedMotion.matches) {
        card.opening = true;
        animateReveal(card);
        return;
      }
    }
    byId("detail-date").textContent = `${day.label || day.day} dicembre`;
    byId("dialog-title").textContent = day.title;
    byId("detail-description").textContent = day.description;
    byId("open-video").hidden = !canOpenVideo(day);
    byId("open-video").classList.toggle("has-icon", Boolean(day.videoIcon));
    byId("open-video").style.backgroundImage = day.videoIcon ? `url("${encodeURI(day.videoIcon)}")` : "";
    setImage(byId("detail-image"), day.image, day.imageAlt);
    buildPhotoPanels(day);
    openPreparedPhotos(day, card);
  }

  function buildPhotoPanels(day) {
    const pages = byId("day-pages");
    const pagination = byId("gallery-pagination");
    photoPanels = [{ panel: byId("day-detail"), image: byId("detail-image"), description: byId("detail-description") }];
    pages.replaceChildren(photoPanels[0].panel);
    pagination.replaceChildren();
    const items = Array.isArray(day.gallery) ? day.gallery : [];
    items.map((item) => typeof item === "string" ? { src: item } : item)
      .filter((item) => typeof item?.src === "string" && item.src.trim())
      .forEach((item, index) => {
        const panel = document.createElement("div");
        panel.className = "day-detail";
        panel.id = `photo-card-${index + 2}`;
        const preview = document.createElement("button");
        preview.type = "button";
        preview.className = "image-preview-button";
        preview.setAttribute("aria-label", `Ingrandisci la foto della card ${index + 2}`);
        preview.setAttribute("aria-haspopup", "dialog");
        const image = document.createElement("img");
        image.className = "detail-image";
        image.addEventListener("load", updateDetailLayout);
        setImage(image, item.src, item.alt || `Foto ${index + 2} del ${day.day} dicembre`);
        const hint = document.createElement("span");
        hint.className = "image-hint";
        hint.textContent = "Ingrandisci la foto";
        preview.append(image, hint);
        preview.addEventListener("click", () => openImage(image));
        const copy = document.createElement("div");
        copy.className = "detail-copy";
        const description = document.createElement("p");
        description.className = "detail-description";
        description.textContent = item.caption || "";
        copy.append(description);
        panel.append(preview, copy);
        pages.append(panel);
        photoPanels.push({ panel, image, description });
      });
    photoPanels.forEach(({ panel }, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-dot";
      button.textContent = String(index + 1);
      button.setAttribute("aria-label", `Card ${index + 1} di ${photoPanels.length}`);
      button.setAttribute("aria-controls", panel.id);
      button.addEventListener("click", () => selectPhoto(index));
      pagination.append(button);
    });
    pagination.hidden = photoPanels.length < 2;
    byId("day-footer").hidden = pagination.hidden && byId("open-video").hidden;
    selectPhoto(0);
  }

  function selectPhoto(index) {
    galleryIndex = Math.max(0, Math.min(photoPanels.length - 1, index));
    photoPanels.forEach(({ panel }, position) => {
      const selected = position === galleryIndex;
      panel.classList.toggle("is-active", selected);
      panel.setAttribute("aria-hidden", String(!selected));
      if (selected) panel.removeAttribute("inert");
      else panel.setAttribute("inert", "");
      const button = byId("gallery-pagination").children[position];
      if (selected) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    byId("gallery-counter").textContent = photoPanels.length > 1 ? `Card ${galleryIndex + 1} di ${photoPanels.length}` : "";
    byId("day-content").scrollTop = 0;
  }

  function openPreparedPhotos(day, card) {
    // Tutte le card occupano la stessa cella CSS: la più alta determina lo spazio.
    // Attendi le foto prima di mostrare la finestra, evitando salti al primo cambio.
    const images = photoPanels.map(({ image }) => image);
    let cancelled = false;
    const cleanup = () => {
      cancelled = true;
      images.forEach((image) => {
        image.removeEventListener("load", ready);
        image.removeEventListener("error", ready);
      });
      card.removeAttribute("aria-busy");
      card.classList.remove("is-loading");
    };
    const ready = () => {
      if (cancelled || activeDay !== day) return;
      if (photoPanels.length > 1 && images.some((image) => !image.complete && !image.hidden)) return;
      cleanup();
      dialog.showModal();
      document.body.classList.add("modal-open");
      updateDetailLayout();
    };
    cancelPhotoPreparation = cleanup;
    card.setAttribute("aria-busy", "true");
    card.classList.add("is-loading");
    images.forEach((image) => {
      image.addEventListener("load", ready);
      image.addEventListener("error", ready);
    });
    ready();
  }

  function getVideoItems(day) {
    // La nuova lista, anche vuota, ha precedenza sul vecchio video singolo.
    const items = day.videoGallery ?? (day.videoSrc ? [{ src: day.videoSrc }] : []);
    if (!Array.isArray(items)) return [];
    return items.map((item) => typeof item === "string" ? { src: item } : item)
      .filter((item) => typeof item?.src === "string" && item.src.trim());
  }

  function canOpenVideo(day) {
    return Boolean(day && (day.videoMode || getVideoItems(day).length > 0));
  }

  function renderVideo() {
    // Ferma e scarica il filmato precedente prima di cambiare sorgente.
    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    const item = videoItems[videoIndex];
    video.hidden = !item;
    byId("video-empty").hidden = Boolean(item);
    byId("video-error").hidden = true;
    byId("video-caption").textContent = item?.caption || "";
    byId("video-caption").hidden = !item?.caption;
    byId("video-controls").hidden = videoItems.length <= 1;
    byId("video-counter").textContent = item ? `${videoIndex + 1} / ${videoItems.length}` : "";
    byId("previous-video").disabled = videoIndex === 0;
    byId("next-video").disabled = videoIndex >= videoItems.length - 1;
    if (item) {
      video.src = item.src;
      if (item.poster) video.poster = item.poster;
      video.setAttribute("aria-label", `Video ${videoIndex + 1} del ${activeDay.day} dicembre`);
    }
    video.load();
  }

  function moveVideo(offset) {
    if (!videoDialog.open || !videoItems.length) return;
    const next = Math.max(0, Math.min(videoItems.length - 1, videoIndex + offset));
    if (next === videoIndex) return;
    videoIndex = next;
    renderVideo();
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
    number.textContent = day.label || day.day;
    if (day.span === 2) card.classList.add("day-card-wide");
    const image = document.createElement("img");
    image.className = "card-image";
    image.loading = day.day <= 6 ? "eager" : "lazy";
    image.decoding = "async";
    const state = document.createElement("span");
    state.className = "card-state";
    const cover = document.createElement("img");
    cover.className = "card-cover";
    cover.src = day.lockedImage || config.lockedImage;
    cover.alt = "";
    cover.setAttribute("aria-hidden", "true");
    card.append(number, image, state, cover);
    card.addEventListener("click", () => openDay(day, card));
    card.addEventListener("animationend", (event) => {
      if (event.animationName === "uncover") {
        card.classList.remove("is-revealing");
        if (card.opening) {
          card.opening = false;
          openDay(day, card, true);
        }
      }
      if (event.animationName === "shake") card.classList.remove("is-shaking");
    });
    grid.append(card);
  });

  byId("close-dialog").addEventListener("click", () => dialog.close());
  byId("open-video").addEventListener("click", () => {
    if (!canOpenVideo(activeDay) || !dialog.open || videoDialog.open) return;
    videoItems = getVideoItems(activeDay);
    videoIndex = 0;
    renderVideo();
    videoDialog.showModal();
  });
  byId("previous-video").addEventListener("click", () => moveVideo(-1));
  byId("next-video").addEventListener("click", () => moveVideo(1));
  video.addEventListener("error", () => {
    if (videoDialog.open && video.error) byId("video-error").hidden = false;
  });
  video.addEventListener("play", () => {
    if (!videoDialog.open || audio.paused) return;
    audioRequest += 1;
    audio.pause();
    audioPausedForVideo = true;
  });
  byId("close-video").addEventListener("click", () => videoDialog.close());
  videoDialog.addEventListener("click", (event) => { if (event.target === videoDialog) videoDialog.close(); });
  videoDialog.addEventListener("close", async () => {
    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.load();
    videoItems = [];
    videoIndex = 0;
    const resumeAudio = audioPausedForVideo && audioWanted && dialog.open;
    audioPausedForVideo = false;
    if (resumeAudio) {
      const request = ++audioRequest;
      try { await audio.play(); }
      catch (error) { if (request === audioRequest && dialog.open && error.name !== "AbortError") audioError(); }
    }
  });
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
  // Il loop HTML gestisce il caso normale; questo copre anche i browser che emettono "ended".
  audio.addEventListener("ended", async () => {
    if (!audioWanted || !dialog.open || videoDialog.open) return;
    const request = ++audioRequest;
    audio.currentTime = 0;
    try { await audio.play(); }
    catch (error) { if (request === audioRequest && dialog.open && error.name !== "AbortError") audioError(); }
  });
  byId("detail-preview").addEventListener("click", () => openImage(byId("detail-image")));
  byId("detail-image").addEventListener("load", updateDetailLayout);
  window.addEventListener("resize", updateDetailLayout);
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
    cancelPhotoPreparation();
    if (videoDialog.open) videoDialog.close();
    audioPausedForVideo = false;
    stopAudio();
    if (imageDialog.open) imageDialog.close();
    document.body.classList.remove("modal-open");
    activeDay = null;
  });
  dialog.addEventListener("keydown", (event) => {
    if (photoPanels.length < 2 || imageDialog.open || videoDialog.open) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      selectPhoto(galleryIndex + (event.key === "ArrowLeft" ? -1 : 1));
      byId("gallery-pagination").children[galleryIndex].focus();
    }
  });

  updateCalendar();
  setInterval(updateCalendar, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateCalendar(); });
  window.addEventListener("focus", updateCalendar);
})();
