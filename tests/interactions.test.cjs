/* Test della logica dell'interfaccia senza dipendenze o browser.
   Non sostituiscono la verifica visiva e dell'accessibilità nel browser. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Element {
  constructor() {
    this.children = [];
    this.handlers = {};
    this.attributes = {};
    this.dataset = {};
    this.style = { setProperty(name, value) { this[name] = value; } };
    this.hidden = false;
    this.complete = true;
    this.open = false;
    this.textContent = "";
    const classes = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      toggle: (name, force) => force ? classes.add(name) : classes.delete(name),
      contains: (name) => classes.has(name),
    };
  }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; this.textContent = ""; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; delete this[name]; }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  load() { this.currentTime = 0; }
  addEventListener(name, handler) { (this.handlers[name] ||= []).push(handler); }
  removeEventListener(name, handler) { this.handlers[name] = (this.handlers[name] || []).filter((item) => item !== handler); }
  emit(name, event = {}) { (this.handlers[name] || []).forEach((handler) => handler(event)); }
  click() { this.emit("click"); }
  focus() { this.focused = true; }
  getBoundingClientRect() { return { width: this.testWidth ?? 260, height: this.testHeight ?? 0 }; }
  scrollIntoView() { this.scrolledIntoView = true; }
  showModal() { this.open = true; }
  close() { this.open = false; this.emit("close"); }
  querySelector(selector) {
    if (selector === "img") return this.children.find((item) => item.className === "card-image");
    if (selector.startsWith(".")) return this.children.find((item) => item.className === selector.slice(1));
    const day = selector.match(/data-day="(\d+)"/)[1];
    return this.children.find((item) => String(item.dataset.day) === day);
  }
}

function setup({ date = "2026-11-30T12:00:00Z", hostname = "127.0.0.1", search = "", customize,
  storage = new Map(), mobile = false, reducedMotion = false, storageBlocked = false } = {}) {
  const elements = {};
  const get = (id) => { const element = elements[id] ||= new Element(); element.id = id; return element; };
  let clock = new Date(date);
  let tick;
  let timerNow = 0;
  let timerId = 0;
  const timers = new Map();
  const elapse = (milliseconds) => {
    const target = timerNow + milliseconds;
    while (true) {
      const next = [...timers.entries()].filter(([, timer]) => timer.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timerNow = next[1].at;
      timers.delete(next[0]);
      next[1].callback();
    }
    timerNow = target;
  };
  class Clock extends Date { constructor(...args) { super(...(args.length ? args : [clock])); } }
  const context = {
    window: {
      addEventListener() {},
      matchMedia: (query) => ({ matches: query.includes("reduced-motion") ? reducedMotion : mobile, addEventListener() {} }),
      localStorage: {
        getItem: (key) => { if (storageBlocked) throw Error("blocked"); return storage.get(key); },
        setItem: (key, value) => { if (storageBlocked) throw Error("blocked"); storage.set(key, value); },
      },
    },
    document: { getElementById: get, createElement: () => new Element(), body: new Element(), addEventListener() {} },
    location: { hostname, search, pathname: "/" },
    Date: Clock, Intl, URLSearchParams,
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(
      fs.readFileSync(path.join(__dirname, "..", "snackbar", "snackbars.json"), "utf8")
    )) }),
    setInterval: (callback) => { tick = callback; },
    setTimeout: (callback, delay) => { timers.set(++timerId, { callback, at: timerNow + delay }); return timerId; },
    clearTimeout: (id) => timers.delete(id),
  };
  vm.createContext(context);
  const run = (file) => vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", file), "utf8"), context);
  run("content.js");
  run("calendar.js");
  if (customize) customize(context.window.ACATONI_DAYS);
  run("app.js");
  return { get, context, elapse,
    select: (number) => get("gallery-pagination").children[number - 1].click(),
    photo: () => {
      const panel = get("day-pages").children.find((item) => item.classList.contains("is-active"));
      return panel === get("day-detail")
        ? { panel, image: get("detail-image"), preview: get("detail-preview") }
        : { panel, image: panel.children[0].children[0], preview: panel.children[0] };
    }, card: (day) => get("calendar-grid").children.find((card) => card.dataset.day === day), advance: (date) => { clock = new Date(date); tick(); } };
}

test("un click anticipato mostra snackbar e vibrazione senza aprire la finestra", async () => {
  const app = setup();
  await new Promise(setImmediate);
  assert.equal(app.get("calendar-grid").children.length, 24);
  assert.match(app.card(1).querySelector("img").src, /day-01/);
  assert.match(app.card(2).querySelector("img").src, /box-notOpen/);
  app.card(2).click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.card(2).classList.contains("is-shaking"), true);
  const entries = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "snackbar", "snackbars.json"), "utf8")).immagini;
  const picture = app.get("snackbar").children[0];
  const caption = app.get("snackbar").children[1];
  const entry = entries.find((item) => picture.src.endsWith(`/snackbar/${item.filename}`));
  assert.ok(entry);
  assert.equal(caption.textContent, entry.caption);
  assert.equal(fs.existsSync(path.join(__dirname, "..", "snackbar", entry.filename)), true);
});

test("la prima card in sviluppo apre dettagli e gallery anche prima di dicembre", () => {
  const app = setup({ date: "2026-11-30T12:00:00Z", hostname: "kavatappi.github.io" });
  app.card(1).click();
  assert.equal(app.get("day-dialog").open, true);
  const firstDay = app.context.window.ACATONI_DAYS[0];
  assert.equal(app.get("dialog-title").textContent, firstDay.title);
  app.select(2);
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "true");
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "true");
  assert.match(app.photo().image.src, /day-01/);
  assert.equal(app.get("gallery-counter").textContent, `Card 2 di ${firstDay.gallery.length + 1}`);
  assert.equal(app.get("gallery-pagination").children.length, firstDay.gallery.length + 1);
  app.select(1);
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "false");
  app.get("close-dialog").click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.context.document.body.classList.contains("modal-open"), false);
  app.card(2).click();
  assert.equal(app.get("day-dialog").open, false);
});

test("le gallery mantengono contenuti indipendenti e gestiscono lo stato vuoto", () => {
  const app = setup({ date: "2026-12-24T12:00:00Z", customize: (days) => {
    days[1].gallery = [{ src: "secondo-a.jpg" }, { src: "secondo-b.jpg" }];
    days[5].gallery = [];
  } });
  app.card(2).click();
  app.select(2);
  assert.equal(app.photo().image.src, "secondo-a.jpg");
  app.select(3);
  assert.equal(app.photo().image.src, "secondo-b.jpg");
  assert.equal(app.get("gallery-counter").textContent, "Card 3 di 3");
  app.select(2);
  assert.equal(app.photo().image.src, "secondo-a.jpg");
  app.get("close-dialog").click();
  app.card(6).click();
  assert.equal(app.get("gallery-pagination").hidden, true);
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "false");
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "false");
  app.get("close-dialog").click();
  app.card(2).click();
  assert.equal(app.get("gallery-pagination").hidden, false);
});

test("una pagina aperta si aggiorna passando la mezzanotte italiana", () => {
  const app = setup({ date: "2026-12-01T22:59:59Z" });
  assert.equal(app.card(2).classList.contains("is-unlocked"), false);
  app.advance("2026-12-01T23:00:00Z");
  assert.equal(app.card(2).classList.contains("is-unlocked"), true);
  assert.match(app.card(2).querySelector("img").src, /day-02/);
  app.card(2).click();
  assert.equal(app.get("day-dialog").open, false);
  app.card(2).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("day-dialog").open, true);
});

test("alle 21 il pacco di domani si illumina ma non si apre prima di mezzanotte", () => {
  const storage = new Map();
  const app = setup({ date: "2026-12-02T19:59:59Z", storage });
  assert.equal(app.card(3).classList.contains("is-preopening"), false);
  app.advance("2026-12-02T20:00:00Z");
  assert.equal(app.card(3).classList.contains("is-preopening"), true);
  assert.equal(app.card(3).classList.contains("is-unlocked"), false);
  assert.match(app.card(3).querySelector(".card-cover").src, /box-notOpen/);
  app.card(3).click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.get("snackbar").children.length > 0, true);
  assert.equal(storage.size, 0);
  app.advance("2026-12-02T23:00:00Z");
  assert.equal(app.card(3).classList.contains("is-preopening"), false);
  assert.equal(app.card(3).classList.contains("is-ready"), true);
  app.card(3).click();
  assert.equal(app.card(3).classList.contains("is-revealing"), true);
  app.card(3).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("day-dialog").open, true);
});

test("la simulazione delle date funziona solo in locale", () => {
  const local = setup({ search: "?date=2026-12-24" });
  assert.equal(local.card(24).classList.contains("is-unlocked"), true);
  const production = setup({ hostname: "kavatappi.github.io", search: "?date=2026-12-24" });
  assert.equal(production.card(24).classList.contains("is-unlocked"), false);
});

test("un'immagine mancante usa il placeholder e non causa cicli di errore", () => {
  const app = setup({ date: "2026-12-02T12:00:00Z" });
  const image = app.card(2).querySelector("img");
  image.onerror();
  assert.equal(image.src, "./Images/placeholder.png");
  image.onerror();
  assert.equal(image.hidden, true);
});

test("il pacco resta chiuso fino al click, poi si apre una volta per browser", () => {
  const storage = new Map();
  const options = { date: "2026-12-02T12:00:00Z", storage };
  const first = setup(options);
  assert.equal(first.card(1).classList.contains("is-revealing"), false);
  assert.equal(first.card(2).classList.contains("is-ready"), true);
  assert.match(first.card(2).querySelector(".card-cover").src, /box-notOpen/);
  assert.equal(storage.size, 0);
  assert.equal(setup(options).card(2).classList.contains("is-ready"), true);
  first.card(2).click();
  assert.equal(first.card(2).classList.contains("is-revealing"), true);
  assert.equal(first.get("day-dialog").open, false);
  first.card(2).click();
  assert.equal(first.get("day-dialog").open, false);
  first.card(2).emit("animationend", { animationName: "uncover" });
  assert.equal(first.card(2).classList.contains("is-revealing"), false);
  assert.equal(first.get("day-dialog").open, true);
  assert.equal(setup(options).card(2).classList.contains("is-revealing"), false);
  assert.equal(setup(options).card(2).classList.contains("is-ready"), false);
  assert.equal(setup({ ...options, search: "?date=2026-12-02" }).card(2).classList.contains("is-ready"), true);
  assert.equal(setup({ date: "2026-11-30T12:00:00Z" }).card(1).classList.contains("is-ready"), false);
});

test("lo sblocco a mezzanotte prepara il pacco e rispetta movimento ridotto/storage bloccato", () => {
  const app = setup({ date: "2026-12-01T22:59:59Z", storageBlocked: true });
  app.advance("2026-12-01T23:00:00Z");
  assert.equal(app.card(2).classList.contains("is-ready"), true);
  app.card(2).click();
  assert.equal(app.card(2).classList.contains("is-revealing"), true);
  app.advance("2026-12-02T23:00:00Z");
  assert.equal(app.card(2).classList.contains("is-ready"), false);
  const reduced = setup({ date: "2026-12-02T12:00:00Z", reducedMotion: true });
  assert.equal(reduced.card(2).classList.contains("is-ready"), true);
  reduced.card(2).click();
  assert.equal(reduced.card(2).classList.contains("is-revealing"), false);
  assert.equal(reduced.get("day-dialog").open, true);
});

test("audio continuo tra card, gallery e foto mobile; pausa e reset alla chiusura", async () => {
  const app = setup({ mobile: true, customize: (days) => { days[0].audioSrc = "test.mp3"; } });
  app.card(1).click();
  const audio = app.get("day-audio");
  assert.equal(app.get("toggle-audio").hidden, false);
  assert.equal(audio.paused, false);
  assert.equal(app.get("toggle-audio").attributes["aria-pressed"], "true");
  await Promise.resolve();
  assert.equal(audio.paused, false);
  audio.currentTime = 15;
  app.select(2);
  app.select(3);
  const src = app.photo().image.src;
  app.photo().preview.click();
  assert.equal(app.get("image-dialog").open, true);
  assert.equal(app.get("full-image").src, src);
  app.get("close-image").click();
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(audio.currentTime, 15);
  assert.equal(audio.paused, false);
  assert.equal(app.photo().image.src, src);
  app.get("toggle-audio").click();
  assert.equal(audio.paused, true);
  app.get("toggle-audio").click();
  app.get("day-dialog").close(); // Percorso condiviso anche da Escape e click sul backdrop.
  assert.equal(audio.paused, true);
  assert.equal(audio.currentTime, 0);
  app.card(1).click();
  assert.equal(audio.paused, false);
  assert.equal(app.get("toggle-audio").attributes["aria-pressed"], "true");
});

test("la musica parte già dal click anche durante l'apertura animata", () => {
  const app = setup({ date: "2026-12-02T12:00:00Z", customize: (days) => { days[1].audioSrc = "test.mp3"; } });
  const audio = app.get("day-audio");
  app.card(2).click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(audio.paused, false);
  app.card(2).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(audio.paused, false);
});

test("la neve decora il calendario senza movimento ridotto", () => {
  assert.equal(setup().get("snowfall").children.length, 38);
  assert.equal(setup({ reducedMotion: true }).get("snowfall").children.length, 0);
});

test("l'audio riparte dall'inizio alla fine, ma non dopo una pausa o la chiusura", async () => {
  const app = setup({ customize: (days) => { days[0].audioSrc = "test.mp3"; } });
  app.card(1).click();
  const audio = app.get("day-audio");
  await Promise.resolve();
  audio.currentTime = 42;
  audio.pause();
  audio.emit("ended");
  await Promise.resolve();
  assert.equal(audio.currentTime, 0);
  assert.equal(audio.paused, false);
  app.get("toggle-audio").click();
  audio.currentTime = 23;
  audio.emit("ended");
  assert.equal(audio.currentTime, 23);
  app.get("close-dialog").click();
  audio.emit("ended");
  assert.equal(audio.paused, true);
});

test("il giorno 4 apre il video, sospende la musica in play e la riprende alla chiusura", async () => {
  const app = setup({ date: "2026-12-04T00:00:00Z", customize: (days) => {
    days[3].videoSrc = "./video/giorno-04.mp4";
    days[3].audioSrc = "./audio/giorno-04.mp3";
  } });
  app.card(4).click();
  app.card(4).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("gallery-pagination").hidden, true);
  assert.equal(app.get("open-video").hidden, false);
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "false");
  await Promise.resolve();
  const audio = app.get("day-audio");
  assert.equal(audio.paused, false);
  app.get("open-video").click();
  assert.equal(app.get("video-dialog").open, true);
  assert.equal(app.get("day-video").src, "./video/giorno-04.mp4");
  app.get("day-video").emit("play");
  assert.equal(audio.paused, true);
  app.get("video-dialog").close();
  await Promise.resolve();
  assert.equal(audio.paused, false);
  assert.equal(app.get("day-video").src, undefined);
  app.get("close-dialog").click();
  assert.equal(audio.paused, true);
});

test("il giorno 4 resta bloccato fino alle 01 e il video senza URL mostra un avviso", () => {
  const app = setup({ date: "2026-12-03T22:00:00Z", customize: (days) => { days[3].videoSrc = ""; } });
  assert.equal(app.card(4).classList.contains("is-preopening"), true);
  app.card(4).click();
  assert.equal(app.get("day-dialog").open, false);
  app.advance("2026-12-04T00:00:00Z");
  app.card(4).click();
  app.card(4).emit("animationend", { animationName: "uncover" });
  app.get("open-video").click();
  assert.equal(app.get("video-empty").hidden, false);
  assert.equal(app.get("day-video").hidden, true);
});

test("gallery video: navigazione, limiti, reset e musica sospesa fino alla chiusura", async () => {
  const app = setup({ date: "2026-12-24T12:00:00Z", customize: (days) => {
    days[3].videoGallery = [
      { src: "uno.mp4", caption: "Prima riga\nSeconda riga", poster: "poster.jpg" },
      "due.mp4",
    ];
    days[3].videoSrc = "legacy.mp4";
    days[3].audioSrc = "musica.mp3";
  } });
  app.card(4).click();
  app.get("open-video").click();
  const video = app.get("day-video");
  const audio = app.get("day-audio");
  assert.equal(video.src, "uno.mp4");
  assert.equal(video.poster, "poster.jpg");
  assert.equal(app.get("video-caption").textContent, "Prima riga\nSeconda riga");
  assert.equal(app.get("video-counter").textContent, "1 / 2");
  assert.equal(app.get("video-controls").hidden, false);
  assert.equal(app.get("previous-video").disabled, true);
  assert.equal(app.get("next-video").disabled, false);
  video.play();
  video.emit("play");
  assert.equal(audio.paused, true);
  video.currentTime = 12;
  app.get("next-video").click();
  assert.equal(video.src, "due.mp4");
  assert.equal(video.currentTime, 0);
  assert.equal(video.paused, true);
  assert.equal(video.poster, undefined);
  assert.equal(app.get("video-caption").hidden, true);
  assert.equal(app.get("video-counter").textContent, "2 / 2");
  assert.equal(app.get("next-video").disabled, true);
  assert.equal(audio.paused, true);
  app.get("next-video").click();
  assert.equal(video.src, "due.mp4");
  video.error = { code: 4 };
  video.emit("error");
  assert.equal(app.get("video-error").hidden, false);
  app.get("previous-video").click();
  assert.equal(video.src, "uno.mp4");
  assert.equal(app.get("video-error").hidden, true);
  app.get("next-video").click();
  app.get("close-video").click();
  await Promise.resolve();
  assert.equal(audio.paused, false);
  assert.equal(video.src, undefined);
  app.get("open-video").click();
  assert.equal(video.src, "uno.mp4");
  assert.equal(app.get("video-counter").textContent, "1 / 2");
  video.emit("play");
  app.get("close-dialog").click();
  assert.equal(app.get("video-dialog").open, false);
  assert.equal(audio.paused, true);
  assert.equal(video.src, undefined);
});

test("foto e video restano accessibili insieme con qualsiasi videoMode", () => {
  for (const mode of [true, false, undefined]) {
    const app = setup({ date: "2026-12-24T12:00:00Z", customize: (days) => {
      days[8].videoMode = mode;
      days[8].gallery = [{ src: "foto.jpg" }];
      days[8].videoGallery = [{ src: "primo.mp4" }, { src: "secondo.mp4" }];
      days[9].videoMode = false;
      days[9].videoGallery = [];
    } });
    app.card(9).click();
    assert.equal(app.get("gallery-pagination").hidden, false);
    assert.equal(app.get("open-video").hidden, false);
    app.select(2);
    assert.equal(app.get("day-detail").attributes["aria-hidden"], "true");
    assert.equal(app.photo().image.src, "foto.jpg");
    app.select(1);
    app.get("open-video").click();
    assert.equal(app.get("video-dialog").open, true);
    assert.equal(app.get("day-video").src, "primo.mp4");
    app.get("next-video").click();
    assert.equal(app.get("day-video").src, "secondo.mp4");
    app.get("previous-video").click();
    assert.equal(app.get("day-video").src, "primo.mp4");
    app.get("close-video").click();
    assert.equal(app.get("day-dialog").open, true);
    app.select(2);
    assert.equal(app.get("day-detail").attributes["aria-hidden"], "true");
    app.get("close-dialog").click();
    app.card(10).click();
    assert.equal(app.get("open-video").hidden, true);
    app.get("open-video").click();
    assert.equal(app.get("video-dialog").open, false);
  }
});

test("videoGallery vuota prevale sul vecchio videoSrc; un solo video non mostra navigazione", () => {
  const app = setup({ date: "2026-12-24T12:00:00Z", customize: (days) => {
    days[3].videoGallery = [];
    days[3].videoSrc = "legacy.mp4";
    days[6].videoGallery = [{ src: "singolo.mp4" }];
    days[5].gallery = undefined;
  } });
  app.card(4).click();
  app.get("open-video").click();
  assert.equal(app.get("video-empty").hidden, false);
  assert.equal(app.get("video-controls").hidden, true);
  assert.equal(app.get("day-video").src, undefined);
  app.get("close-dialog").click();
  app.card(7).click();
  app.get("open-video").click();
  assert.equal(app.get("day-video").src, "singolo.mp4");
  assert.equal(app.get("video-controls").hidden, true);
  app.get("close-dialog").click();
  app.card(6).click();
  assert.equal(app.get("gallery-pagination").hidden, true);
  assert.equal(app.get("day-detail").attributes["aria-hidden"], "false");
});

test("audio mancante o non riproducibile e chiusura durante il caricamento", async () => {
  const app = setup({ customize: (days) => { days[0].audioSrc = "test.mp3"; days[1].audioSrc = ""; } });
  app.get("day-audio").play = () => Promise.reject(new Error("unsupported"));
  app.card(1).click();
  await new Promise(setImmediate);
  assert.equal(app.get("audio-status").hidden, false);
  assert.equal(app.get("toggle-audio").attributes["aria-pressed"], "false");
  let rejectPlay;
  app.get("day-audio").play = () => new Promise((resolve, reject) => { rejectPlay = reject; });
  app.get("toggle-audio").click();
  const rejectOldRequest = rejectPlay;
  app.get("close-dialog").click();
  app.card(1).click();
  rejectOldRequest(new Error("old request"));
  await new Promise(setImmediate);
  assert.equal(app.get("audio-status").hidden, true);
  app.get("close-dialog").click();
  app.advance("2026-12-02T12:00:00Z");
  app.card(2).click();
  app.card(2).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("toggle-audio").hidden, true);
});

test("foto iniziale e gallery ingrandibili su mobile e PC senza cambiare la sorpresa", () => {
  for (const mobile of [true, false]) {
    const app = setup({ mobile });
    app.card(1).click();
    app.get("detail-preview").click();
    assert.equal(app.get("full-image").src, app.get("detail-image").src);
    assert.equal(app.get("image-dialog").open, true);
    app.get("image-dialog").close();
    assert.equal(app.get("day-dialog").open, true);
    app.select(2);
    app.photo().preview.click();
    assert.equal(app.get("full-image").src, app.photo().image.src);
    assert.equal(app.get("image-dialog").open, true);
    app.get("close-image").click();
    assert.equal(app.get("day-detail").attributes["aria-hidden"], "true");
  }
});

test("il replay ripristina il pacco illuminato fino al click senza azzerare la memoria", () => {
  const storage = new Map();
  const options = { date: "2026-12-01T12:00:00Z", storage };
  const first = setup(options);
  first.card(1).click();
  first.card(1).emit("animationend", { animationName: "uncover" });
  const app = setup(options);
  assert.equal(app.get("replay-reveal").hidden, false);
  assert.equal(app.card(1).classList.contains("is-revealing"), false);
  assert.equal(app.card(1).classList.contains("is-ready"), false);
  app.get("replay-reveal").click();
  assert.equal(app.card(1).classList.contains("is-ready"), true);
  assert.equal(app.card(1).classList.contains("is-revealing"), false);
  assert.equal(app.card(1).scrolledIntoView, true);
  assert.equal(app.get("day-dialog").open, false);
  app.card(1).click();
  assert.equal(app.card(1).classList.contains("is-revealing"), true);
  app.card(1).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("day-dialog").open, true);
  app.get("day-dialog").close();
  app.get("replay-reveal").click();
  assert.equal(app.card(1).classList.contains("is-ready"), true);
  assert.equal(setup(options).card(1).classList.contains("is-ready"), false);
  app.advance("2026-12-01T23:00:00Z");
  assert.equal(app.get("replay-reveal").dataset.day, "2");
  app.advance("2026-12-25T12:00:00Z");
  assert.equal(app.get("replay-reveal").hidden, false);
  const reduced = setup({ ...options, reducedMotion: true });
  reduced.get("replay-reveal").click();
  assert.equal(reduced.card(1).classList.contains("is-ready"), true);
  reduced.card(1).click();
  assert.equal(reduced.card(1).classList.contains("is-revealing"), false);
  assert.equal(reduced.get("day-dialog").open, true);
});

test("a Natale anche le caselle recuperate hanno l'animazione, il replay resta sul 25", () => {
  const storage = new Map([["acatoni:reveal:/:2026:14", "1"]]);
  const options = { date: "2026-12-25T12:00:00Z", storage };
  const app = setup(options);
  for (const day of [14, 19, 20, 25]) {
    const card = app.card(day);
    assert.equal(card.classList.contains("is-unlocked"), true);
    assert.equal(card.classList.contains("is-today"), true);
    assert.equal(card.classList.contains("is-ready"), true);
  }
  assert.equal(app.card(24).classList.contains("is-ready"), false);
  assert.equal(app.get("replay-reveal").dataset.day, "25");
  app.card(14).click();
  assert.equal(app.card(14).classList.contains("is-revealing"), true);
  app.card(14).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(app.get("detail-date").textContent, "14 dicembre");
  assert.equal(setup(options).card(14).classList.contains("is-ready"), false);
  app.advance("2026-12-26T12:00:00Z");
  assert.equal(app.card(19).classList.contains("is-ready"), false);
  assert.equal(app.card(19).classList.contains("is-unlocked"), true);
});

test("12–13 è un'unica casella larga, apre alle 09 del 13 e il 25 rimane presente", () => {
  const app = setup({ date: "2026-12-13T07:59:59Z" });
  assert.equal(app.get("calendar-grid").children.length, 24);
  assert.equal(app.card(13), undefined);
  assert.equal(app.card(12).classList.contains("day-card-wide"), true);
  assert.equal(app.card(12).children[0].textContent, "12–13");
  assert.equal(app.card(25).dataset.day, 25);
  app.card(12).click();
  assert.equal(app.get("day-dialog").open, false);
  const [hour, minute] = app.context.window.ACATONI_DAYS.find((day) => day.day === 12).openAt.split(":").map(Number);
  app.advance(new Date(Date.UTC(2026, 11, 13, hour - 1, minute)).toISOString());
  assert.equal(app.card(12).classList.contains("is-ready"), true);
  assert.equal(app.get("replay-reveal").dataset.day, "12");
  app.card(12).click();
  app.card(12).emit("animationend", { animationName: "uncover" });
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(app.get("detail-date").textContent, "12–13 dicembre");
  app.get("close-dialog").click();
  app.advance("2026-12-25T12:00:00Z");
  assert.equal(app.card(25).classList.contains("is-unlocked"), true);
});

test("il dettaglio impila immagine e descrizione quando il testo supera l'altezza della foto", () => {
  const app = setup();
  app.card(1).click();
  const detail = app.get("day-detail");
  const image = app.get("detail-image");
  const description = app.get("detail-description");
  image.naturalWidth = 1200;
  image.naturalHeight = 600;
  image.testHeight = 130;
  description.testHeight = 250;
  image.emit("load");
  assert.equal(detail.classList.contains("is-stacked"), true);
  description.testHeight = 120;
  image.emit("load");
  assert.equal(detail.classList.contains("is-stacked"), false);
});


test("i numeri includono la card iniziale e mantengono caption, selezione e accessibilità", () => {
  const app = setup({ customize: (days) => {
    days[0].gallery = [{ src: "seconda.png", caption: "Prima riga\nSeconda riga" }, null, { src: "" }];
  } });
  app.card(1).click();
  const dots = app.get("gallery-pagination").children;
  assert.equal(dots.length, 2);
  assert.equal(dots[0].textContent, "1");
  assert.equal(dots[0].attributes["aria-current"], "true");
  assert.equal(app.get("day-pages").children[1].attributes.inert, "");
  app.select(2);
  assert.equal(app.photo().image.src, "seconda.png");
  assert.equal(app.photo().panel.children[1].children[0].textContent, "Prima riga\nSeconda riga");
  assert.equal(dots[1].attributes["aria-current"], "true");
  assert.equal(dots[0].attributes["aria-current"], undefined);
  assert.equal(app.get("day-detail").attributes.inert, "");
  app.get("day-dialog").emit("keydown", { key: "ArrowLeft", preventDefault() {} });
  assert.equal(app.photo().image.src, app.context.window.ACATONI_DAYS[0].image);
  assert.equal(dots[0].focused, true);
  app.select(2);
  app.get("close-dialog").click();
  app.card(1).click();
  assert.equal(app.get("gallery-pagination").children[0].attributes["aria-current"], "true");
});

test("la gallery attende tutte le immagini prima di aprirsi, anche con fallback fallito", () => {
  const app = setup({ customize: (days) => { days[0].gallery = [{ src: "seconda.png" }]; } });
  const first = app.get("detail-image");
  first.complete = false;
  app.card(1).click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.card(1).attributes["aria-busy"], "true");
  const second = app.get("day-pages").children[1].children[0].children[0];
  second.complete = false;
  first.complete = true;
  first.emit("load");
  assert.equal(app.get("day-dialog").open, false);
  second.onerror();
  second.emit("error");
  assert.equal(app.get("day-dialog").open, false);
  second.onerror();
  second.emit("error");
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(second.hidden, true);
  assert.equal(app.card(1).attributes["aria-busy"], undefined);
});

test("cambiare giornata annulla l'apertura ancora in caricamento", () => {
  const app = setup({ date: "2026-12-24T12:00:00Z" });
  const first = app.get("detail-image");
  first.complete = false;
  app.card(1).click();
  assert.equal(app.get("day-dialog").open, false);
  app.card(4).click();
  const title = app.get("dialog-title").textContent;
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(app.card(1).attributes["aria-busy"], undefined);
  first.complete = true;
  first.emit("load");
  assert.equal(app.get("dialog-title").textContent, title);
  assert.equal(app.get("day-pages").children.length, 1);
});


test("UNDEFINED mostra sempre locker e snackbar dedicata, senza aprire audio o finestre", async () => {
  const app = setup({ date: "2026-12-17T12:00:00Z" });
  const card = app.card(17);
  assert.equal(card.querySelector("img").src, "./Images/locker.png");
  assert.equal(card.querySelector(".card-state").textContent, "Prossimamente");
  assert.equal(card.classList.contains("is-ready"), false);
  assert.equal(card.classList.contains("is-unlocked"), false);
  assert.equal(app.get("replay-reveal").hidden, true);
  card.click();
  const snackbar = app.get("snackbar");
  const picture = snackbar.children[0];
  assert.equal(picture.src.startsWith(`${app.context.window.ACATONI_CONFIG.pendingGif}?play=`), true);
  assert.equal(snackbar.children[1].textContent, "Kava si è dimenticato, arriverà prossimamente");
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.get("day-audio").paused, true);
  assert.equal(card.classList.contains("is-revealing"), false);
  await new Promise(setImmediate); // Il JSON casuale non deve sostituire la snackbar dedicata.
  assert.equal(snackbar.children[0], picture);
  picture.onerror(); // La GIF non è ancora stata caricata nel progetto.
  assert.equal(picture.hidden, true);
  app.elapse(5000);
  assert.equal(snackbar.classList.contains("is-visible"), false);
});

test("i click durante la GIF sono scartati e non ne prolungano la durata", () => {
  const app = setup({ date: "2026-12-22T12:00:00Z" });
  app.context.window.ACATONI_CONFIG.pendingGifDuration = 2400;
  app.card(17).click();
  const snackbar = app.get("snackbar");
  const picture = snackbar.children[0];
  app.elapse(1000); // Attesa del caricamento: non consuma la durata dell'animazione.
  picture.onload();
  assert.equal(picture.hidden, false);
  app.elapse(2399);
  app.card(18).click();
  app.card(25).click();
  app.card(1).click();
  assert.equal(snackbar.children[0], picture);
  assert.equal(app.get("day-dialog").open, false);
  app.elapse(1);
  assert.equal(snackbar.classList.contains("is-visible"), false);
  app.card(18).click();
  const next = snackbar.children[0];
  assert.notEqual(next, picture);
  assert.notEqual(next.src, picture.src);
  picture.onload(); // Eventi vecchi non riavviano il timer.
  next.onerror();
  app.elapse(2400);
  app.card(1).click();
  assert.equal(app.get("day-dialog").open, true);
});

test("la GIF non rispondente non blocca il calendario e la snackbar casuale non sovrascrive quella dedicata", async () => {
  const app = setup({ date: "2026-12-22T12:00:00Z" });
  app.card(25).click(); // JSON ancora in caricamento.
  app.card(17).click();
  const picture = app.get("snackbar").children[0];
  await new Promise(setImmediate);
  assert.equal(app.get("snackbar").children[0], picture);
  app.elapse(15000); // Timeout caricamento (10 s) + durata provvisoria (5 s).
  assert.equal(app.get("snackbar").classList.contains("is-visible"), false);
  picture.onload();
  assert.equal(picture.hidden, true);
  app.card(1).click();
  assert.equal(app.get("day-dialog").open, true);
});
