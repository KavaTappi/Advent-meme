const test = require("node:test");
const assert = require("node:assert/strict");
const { isUnlocked, isPreOpening, cardImage } = require("../js/calendar.js");
const config = { year: 2026, timeZone: "Europe/Rome", lockedImage: "locked.png" };

test("lo sblocco avviene a mezzanotte italiana, non a mezzanotte UTC", () => {
  assert.equal(isUnlocked(1, new Date("2026-11-30T22:59:59Z"), config), false);
  assert.equal(isUnlocked(1, new Date("2026-11-30T23:00:00Z"), config), true);
  assert.equal(isUnlocked(2, new Date("2026-12-01T22:59:59Z"), config), false);
  assert.equal(isUnlocked(2, new Date("2026-12-01T23:00:00Z"), config), true);
});

test("la preapertura inizia alle 21 italiane della sera precedente", () => {
  assert.equal(isPreOpening(3, new Date("2026-12-02T19:59:59Z"), config), false);
  assert.equal(isPreOpening(3, new Date("2026-12-02T20:00:00Z"), config), true);
  assert.equal(isPreOpening(3, new Date("2026-12-02T22:59:59Z"), config), true);
  assert.equal(isPreOpening(3, new Date("2026-12-02T23:00:00Z"), config), false);
  assert.equal(isUnlocked(3, new Date("2026-12-02T22:59:59Z"), config), false);
  assert.equal(isPreOpening(1, new Date("2026-11-30T20:00:00Z"), config), true);
  assert.equal(isPreOpening(4, new Date("2026-12-02T20:00:00Z"), config), false);
});

test("orario personalizzato: il 4 si prepara alle 22 e apre alle 01 italiane", () => {
  const custom = { ...config, days: [{ day: 4, openAt: "01:00" }] };
  assert.equal(isPreOpening(4, new Date("2026-12-03T20:59:59Z"), custom), false);
  assert.equal(isPreOpening(4, new Date("2026-12-03T21:00:00Z"), custom), true);
  assert.equal(isUnlocked(4, new Date("2026-12-03T23:59:59Z"), custom), false);
  assert.equal(isPreOpening(4, new Date("2026-12-03T23:59:59Z"), custom), true);
  assert.equal(isUnlocked(4, new Date("2026-12-04T00:00:00Z"), custom), true);
  assert.equal(isPreOpening(4, new Date("2026-12-04T00:00:00Z"), custom), false);
});

test("i giorni passati rimangono aperti, quelli futuri rimangono chiusi", () => {
  for (let day = 1; day <= 24; day++) {
    assert.equal(isUnlocked(day, new Date("2026-12-12T12:00:00Z"), config), day <= 12);
    assert.equal(isUnlocked(day, new Date("2026-01-01T12:00:00Z"), config), false);
    assert.equal(isUnlocked(day, new Date("2027-01-01T12:00:00Z"), config), true);
  }
});

test("il 24 dicembre si sblocca solo alla propria data", () => {
  assert.equal(isUnlocked(24, new Date("2026-12-23T22:59:59Z"), config), false);
  assert.equal(isUnlocked(24, new Date("2026-12-23T23:00:00Z"), config), true);
});

test("il recupero di Natale sposta solo i giorni indicati ed esclusivamente nell'anno previsto", () => {
  const catchUpOpening = { year: 2026, day: 25, days: [19, 20, 14] };
  const settings = { ...config, catchUpOpening, days: [{ day: 20, openAt: "09:00" }] };
  for (const day of catchUpOpening.days) {
    assert.equal(isUnlocked(day, new Date("2026-12-24T22:59:59Z"), settings), false);
    assert.equal(isPreOpening(day, new Date("2026-12-24T20:00:00Z"), settings), true);
    assert.equal(isUnlocked(day, new Date("2026-12-24T23:00:00Z"), settings), true);
    assert.equal(isUnlocked(day, new Date("2026-12-26T12:00:00Z"), settings), true);
  }
  assert.equal(isUnlocked(15, new Date("2026-12-24T12:00:00Z"), settings), true);
  assert.equal(isUnlocked(25, new Date("2026-12-24T23:00:00Z"), settings), true);
  assert.equal(isUnlocked(20, new Date("2027-12-20T07:59:59Z"), { ...settings, year: 2027 }), false);
  assert.equal(isUnlocked(20, new Date("2027-12-20T08:00:00Z"), { ...settings, year: 2027 }), true);
  assert.equal(isUnlocked(19, new Date("2026-12-25T12:00:00Z"), {
    ...settings, days: [{ day: 19, title: "UNDEFINED" }],
  }), false);
});

test("il primo giorno mostra la sua icona anche quando è bloccato", () => {
  const before = new Date("2026-11-20T12:00:00Z");
  assert.equal(cardImage({ day: 1, cardImage: "day-01.png" }, before, config), "day-01.png");
  assert.equal(isUnlocked(1, before, config), false);
  assert.equal(cardImage({ day: 2, cardImage: "day-02.png" }, before, config), "locked.png");
  assert.equal(cardImage({ day: 2, cardImage: "day-02.png" }, new Date("2026-12-02T12:00:00Z"), config), "day-02.png");
});

test("l'anno è configurabile", () => {
  assert.equal(isUnlocked(1, new Date("2026-12-25T12:00:00Z"), { ...config, year: 2027 }), false);
});

test("casella 12–13 apre il 13 alle 09:00 italiane", () => {
  const merged = { ...config, days: [{ day: 12, unlockDay: 13, openAt: "09:00" }] };
  assert.equal(isUnlocked(12, new Date("2026-12-13T07:59:59Z"), merged), false);
  assert.equal(isUnlocked(12, new Date("2026-12-13T08:00:00Z"), merged), true);
  assert.equal(isUnlocked(12, new Date("2026-12-12T12:00:00Z"), merged), false);
});


test("UNDEFINED resta bloccato prima e dopo la data, anche per il primo giorno in sviluppo", () => {
  for (const title of ["UNDEFINED", " **UNDEFINED** "]) {
    const pending = { day: 1, title, cardImage: "normale.png" };
    const settings = { ...config, days: [pending], unlockFirstDayForDevelopment: true, pendingImage: "locker.png" };
    for (const value of ["2026-11-30T21:00:00Z", "2026-12-01T12:00:00Z", "2027-01-01T12:00:00Z"]) {
      const date = new Date(value);
      assert.equal(isUnlocked(1, date, settings), false);
      assert.equal(isPreOpening(1, date, settings), false);
      assert.equal(cardImage(pending, date, settings), "locker.png");
    }
    pending.title = "Finalmente pronto";
    assert.equal(isUnlocked(1, new Date("2026-12-01T12:00:00Z"), settings), true);
  }
});
