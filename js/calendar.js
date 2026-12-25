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

  function localMinutes(date, timeZone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(date);
    const part = (type) => Number(parts.find((item) => item.type === type).value);
    return part("hour") * 60 + part("minute");
  }

  function localHour(date, timeZone) { return Math.floor(localMinutes(date, timeZone) / 60); }

  function isCatchUpDay(day, config) {
    const catchUp = config.catchUpOpening;
    return catchUp?.year === config.year && Array.isArray(catchUp?.days) && catchUp.days.includes(day);
  }

  function openingMinutes(day, config) {
    if (isCatchUpDay(day, config)) return 0;
    const value = config.days?.find((item) => item.day === day)?.openAt || "00:00";
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return 0;
    const [hour, minute] = value.split(":").map(Number);
    return hour * 60 + minute;
  }

  function openingDay(day, config) {
    if (isCatchUpDay(day, config)) return config.catchUpOpening.day;
    return config.days?.find((item) => item.day === day)?.unlockDay || day;
  }

  function openingKey(day, config) { return config.year * 10000 + 1200 + openingDay(day, config); }

  function isPending(day) {
    return typeof day?.title === "string"
      && day.title.trim().replace(/^\*+|\*+$/g, "").trim().toUpperCase() === "UNDEFINED";
  }

  function isPreOpening(day, date, config) {
    if (isPending(config.days?.find((item) => item.day === day))) return false;
    if (isUnlocked(day, date, config)) return false;
    const opening = openingMinutes(day, config);
    const key = dateKey(date, config.timeZone);
    const previous = new Date(Date.UTC(config.year, 11, openingDay(day, config) - 1));
    const previousKey = previous.getUTCFullYear() * 10000
      + (previous.getUTCMonth() + 1) * 100 + previous.getUTCDate();
    const minutes = localMinutes(date, config.timeZone);
    return (key === previousKey && minutes >= 1440 + opening - 180)
      || (key === openingKey(day, config) && minutes >= Math.max(0, opening - 180) && minutes < opening);
  }

  function isUnlocked(day, date, config) {
    if (isPending(config.days?.find((item) => item.day === day))) return false;
    if (day === 1 && config.unlockFirstDayForDevelopment === true) return true;
    const key = dateKey(date, config.timeZone);
    const opening = openingKey(day, config);
    return key > opening || (key === opening && localMinutes(date, config.timeZone) >= openingMinutes(day, config));
  }

  function cardImage(day, date, config) {
    if (isPending(day)) return config.pendingImage || "./Images/locker.png";
    return day.day === 1 || isUnlocked(day.day, date, config)
      ? day.cardImage
      : day.lockedImage || config.lockedImage;
  }

  const rules = { dateKey, localHour, localMinutes, openingDay, isCatchUpDay, isPending, isPreOpening, isUnlocked, cardImage };
  if (typeof module !== "undefined" && module.exports) module.exports = rules;
  else root.AcatoniCalendar = rules;
})(typeof window !== "undefined" ? window : globalThis);
