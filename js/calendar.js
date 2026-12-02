/* Regole di calendario, condivise dall'interfaccia e dai test. */
(function (root) {
  "use strict";

  function dateKey(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(date);
    const part = (type) => Number(parts.find((item) => item.type === type).value);
    return part("year") * 10000 + part("month") * 100 + part("day");
  }

  function localHour(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone, hour: "2-digit", hourCycle: "h23",
    }).formatToParts(date);
    return Number(parts.find((item) => item.type === "hour").value);
  }

  function isPreOpening(day, date, config) {
    const previous = new Date(Date.UTC(config.year, 11, day - 1));
    const previousKey = previous.getUTCFullYear() * 10000
      + (previous.getUTCMonth() + 1) * 100 + previous.getUTCDate();
    return dateKey(date, config.timeZone) === previousKey && localHour(date, config.timeZone) >= 21;
  }

  function isUnlocked(day, date, config) {
    if (day === 1 && config.unlockFirstDayForDevelopment === true) return true;
    return dateKey(date, config.timeZone) >= config.year * 10000 + 1200 + day;
  }

  function cardImage(day, date, config) {
    return day.day === 1 || isUnlocked(day.day, date, config)
      ? day.cardImage
      : config.lockedImage;
  }

  const rules = { dateKey, localHour, isPreOpening, isUnlocked, cardImage };
  if (typeof module !== "undefined" && module.exports) module.exports = rules;
  else root.AcatoniCalendar = rules;
})(typeof window !== "undefined" ? window : globalThis);
