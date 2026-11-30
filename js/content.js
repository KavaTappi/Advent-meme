/* CONTENUTI: modifica questo file per personalizzare testi, anno e gallerie. */
window.ACATONI_CONFIG = {
  year: 2026,
  timeZone: "Europe/Rome",
  // Sblocco temporaneo della prima card, anche su GitHub Pages. Imposta false a sviluppo finito.
  unlockFirstDayForDevelopment: true,
  title: "ACATONI",
  intro: "Dietro ogni casella, una sorpresa.\nAprine una al giorno e aspetta il Natale con noi.",
  lockedImage: "./Images/box-notOpen.png",
  fallbackImage: "./Images/placeholder.png",
  galleryButton: "Apri la gallery",
  emptyGalleryMessage: "La gallery di questo giorno è in arrivo. Torna presto!",
  // {day} viene sostituito dal numero del giorno.
  lockedMessage: "Non sbirciare! Questa sorpresa si apre il {day} dicembre. 🎁",
  snackbarDuration: 3800,
};

/* Le immagini delle caselle seguono automaticamente questa convenzione:
   ./Images/day-02/box-02-background.png (sempre due cifre).
   Aggiungi qui solo i contenuti che vuoi cambiare, usando il numero del giorno.
   Le gallery sono indipendenti: puoi inserire quante immagini vuoi in ogni array.
*/
const DAY_CONTENT = {
  1: {
    title: "Si comincia!",
    description: "Il conto alla rovescia più buono dell'anno comincia qui. Scopri la prima sorpresa di ACATONI.",
    image: "./Images/placeholder.png",
    imageAlt: "Biscotti e decorazioni di Natale",
    gallery: [
      {
        src: "./Images/day-01/box-01-background.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Il primo assaggio di Natale.",
      },
      // Esempio: { src: "./Images/day-01/foto-02.jpg", alt: "Descrizione della foto", caption: "La tua didascalia" },
    ],
  },
  // 2: {
  //   title: "Il titolo del secondo giorno",
  //   description: "Il testo della finestra in primo piano.",
  //   image: "./Images/day-02/box-02-background.png",
  //   imageAlt: "Descrizione della copertina",
  //   gallery: [
  //     { src: "./Images/day-02/foto-01.jpg", alt: "Descrizione della foto", caption: "Una didascalia" },
  //     { src: "./Images/day-02/foto-02.jpg", alt: "Descrizione della seconda foto", caption: "" },
  //   ],
  // },
};

window.ACATONI_DAYS = Array.from({ length: 24 }, (_, index) => {
  const day = index + 1;
  const number = String(day).padStart(2, "0");
  const cardImage = `./Images/day-${number}/box-${number}-background.png`;
  return {
    day,
    cardImage,
    title: `La sorpresa del ${day} dicembre`,
    description: "Un altro giorno, una nuova sorpresa da scoprire insieme.",
    image: cardImage,
    imageAlt: `La sorpresa del ${day} dicembre`,
    gallery: [],
    ...DAY_CONTENT[day],
  };
});
