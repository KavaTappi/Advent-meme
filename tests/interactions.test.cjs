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
    this.hidden = false;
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
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, handler) { (this.handlers[name] ||= []).push(handler); }
  emit(name, event = {}) { (this.handlers[name] || []).forEach((handler) => handler(event)); }
  click() { this.emit("click"); }
  focus() { this.focused = true; }
  showModal() { this.open = true; }
  close() { this.open = false; this.emit("close"); }
  querySelector(selector) {
    if (selector === "img") return this.children.find((item) => item.className === "card-image");
    if (selector.startsWith(".")) return this.children.find((item) => item.className === selector.slice(1));
    const day = selector.match(/data-day="(\d+)"/)[1];
    return this.children.find((item) => String(item.dataset.day) === day);
  }
}

function setup({ date = "2026-11-30T12:00:00Z", hostname = "127.0.0.1", search = "", customize } = {}) {
  const elements = {};
  const get = (id) => elements[id] ||= new Element();
  let clock = new Date(date);
  let tick;
  class Clock extends Date { constructor(...args) { super(...(args.length ? args : [clock])); } }
  const context = {
    window: { addEventListener() {} },
    document: { getElementById: get, createElement: () => new Element(), body: new Element(), addEventListener() {} },
    location: { hostname, search },
    Date: Clock, Intl, URLSearchParams,
    setInterval: (callback) => { tick = callback; },
    setTimeout: () => 1, clearTimeout() {},
  };
  vm.createContext(context);
  const run = (file) => vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", file), "utf8"), context);
  run("content.js");
  run("calendar.js");
  if (customize) customize(context.window.ACATONI_DAYS);
  run("app.js");
  return { get, context, card: (day) => get("calendar-grid").children[day - 1], advance: (date) => { clock = new Date(date); tick(); } };
}

test("un click anticipato mostra snackbar e vibrazione senza aprire la finestra", () => {
  const app = setup();
  assert.equal(app.get("calendar-grid").children.length, 24);
  assert.match(app.card(1).querySelector("img").src, /day-01/);
  assert.match(app.card(2).querySelector("img").src, /box-notOpen/);
  app.card(2).click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.card(2).classList.contains("is-shaking"), true);
  assert.match(app.get("snackbar").textContent, /2 dicembre/);
});

test("la prima card in sviluppo apre dettagli e gallery anche prima di dicembre", () => {
  const app = setup({ date: "2026-11-30T12:00:00Z", hostname: "kavatappi.github.io" });
  app.card(1).click();
  assert.equal(app.get("day-dialog").open, true);
  assert.equal(app.get("dialog-title").textContent, "Si comincia!");
  app.get("open-gallery").click();
  assert.equal(app.get("gallery-view").hidden, false);
  assert.equal(app.get("day-detail").hidden, true);
  assert.match(app.get("gallery-image").src, /day-01/);
  assert.equal(app.get("gallery-counter").textContent, "1 / 1");
  assert.equal(app.get("previous-image").disabled, true);
  assert.equal(app.get("next-image").disabled, true);
  app.get("back-to-day").click();
  assert.equal(app.get("day-detail").hidden, false);
  app.get("close-dialog").click();
  assert.equal(app.get("day-dialog").open, false);
  assert.equal(app.context.document.body.classList.contains("modal-open"), false);
  app.card(2).click();
  assert.equal(app.get("day-dialog").open, false);
});

test("le gallery mantengono contenuti indipendenti e gestiscono lo stato vuoto", () => {
  const app = setup({ date: "2026-12-24T12:00:00Z", customize: (days) => {
    days[1].gallery = [{ src: "secondo-a.jpg" }, { src: "secondo-b.jpg" }];
  } });
  app.card(2).click();
  app.get("open-gallery").click();
  assert.equal(app.get("gallery-image").src, "secondo-a.jpg");
  app.get("next-image").click();
  assert.equal(app.get("gallery-image").src, "secondo-b.jpg");
  assert.equal(app.get("gallery-counter").textContent, "2 / 2");
  app.get("previous-image").click();
  assert.equal(app.get("gallery-image").src, "secondo-a.jpg");
  app.get("close-dialog").click();
  app.card(3).click();
  app.get("open-gallery").click();
  assert.equal(app.get("gallery-empty").hidden, false);
  assert.equal(app.get("gallery-content").hidden, true);
});

test("una pagina aperta si aggiorna passando la mezzanotte italiana", () => {
  const app = setup({ date: "2026-12-01T22:59:59Z" });
  assert.equal(app.card(2).classList.contains("is-unlocked"), false);
  app.advance("2026-12-01T23:00:00Z");
  assert.equal(app.card(2).classList.contains("is-unlocked"), true);
  assert.match(app.card(2).querySelector("img").src, /day-02/);
  app.card(2).click();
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
