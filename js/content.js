/* CONTENUTI: modifica questo file per personalizzare testi, anno e gallerie. */
window.ACATONI_CONFIG = {
  year: 2026,
  timeZone: "Europe/Rome",
  // Sblocco temporaneo della prima card, anche su GitHub Pages. Imposta false a sviluppo finito.
  unlockFirstDayForDevelopment: true,
  title: "Er monnezzari",
  intro: "Il natal è alle porte e di feste farem scorte,\n guardando indietro a questi giorni passati, ci accorgiam che siamo scatenati!\n\
  Tra risate improvvise, battute e follie,abbiamo riempito di vita le nostre giornate e le nostre vie.\n\
  Quindi brindiamo pure al Natale che sta per arrivare, ma soprattutto a tutto ciò che non potremo mai scordare!n",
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
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-01/Happy Birthday_128k.mp3",
    title: "11000",
    description: "Dicembre arriva, il freddo si fa sentire,\n\
la prima casella siamo pronti ad aprire!\n\
Inizia oggi il nostro Avvento speciale,\n\
il conto alla rovescia verso il Natale.\n\
\n\
Oggi brindiamo a un evento sensazionale,\n\
è il compleanno della nostra Agnese nazionale!\n\
\n\
24 sono gli anni ed, ancor di più i malanni,\n\
andiamo avanti con qualche acciacco\n\
pronti ormai per il prossimo pacco!",
    image: "./Images/day-01/carousel/01.jpeg",
    imageAlt: "Biscotti e decorazioni di Natale",
    gallery: [
      {
        src: "./Images/day-01/carousel/02.jpeg",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Ecco il nostro Babbo Natale, con un gran pacco da scartare.",
      },
      {
        src: "./Images/day-01/carousel/04.jpeg",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Gli occhi dobbiam aguzzare per capir dove il custode dovrà sostare",
      },
            {
        src: "./Images/day-01/carousel/03.jpeg",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Del forno è il custode, ma di bellezza sicur non gode",
      },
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
    audioSrc: "",
    gallery: [],
    ...DAY_CONTENT[day],
  };
});
