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
    2: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-02/Frah Quintale - Hai visto mai.mp3",
    title: "Parmata Ghe Mel",
    description: "Il primo pacco abbiamo scartato\n\
ed il nostro viaggio per il Natale ufficialmente abbiam iniziato!\n\
È il secondo giorno di questo Avvento speciale,\n\
dove ogni ricordo diventa un regalo eccezionale.\n\
Dalla grande Milano a quella che è la patria del prosciutto e del formaggio,\n\
abbiamo fatto tutti insieme un indimenticabile viaggio:\n\
tra risate, chiacchiere e un po' di sana baldoria fino a Parma,\n\
che il nostro iconico gruppo, unite e inarrestabili,\n\
è nato!\n",
    image: "./Images/day-02/carousel/01.png",
    imageAlt: "Biscotti e decorazioni di Natale",
    gallery: [
      {
        src: "./Images/day-02/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Di prosciutto abbiam fatto scorpacciata,\n\
        tanto che la nostra pancia non ci è bastata!\n\
        Eppure, oltre al cibo, c'era un altro dettaglio da ricordare:\n\
        faceva un caldo così assurdo che sembrava di stare al mare!\n\
        Sotto un sole cocente che non ci dava tregua né riparo,\n\
        abbiamo sudato l'anima, questo è poco ma sicuro, e ben chiaro!",
      },
      {
        src: "./Images/day-02/carousel/04.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Dato che il nostro forte è esagerare,\n\
        anche un panino abbiamo deciso di portare.\n\
        Di cipolla l'odore in treno abbiam sofferto,\n\
        ma la bontà del caval pist abbiamo scoperto!\n\
        E come se non bastasse per la nostra gola infinita,\n\
        la giornata di certo non era ancora finita:\n\
        con il pollo fritto abbiamo fatto una sgravata memorabile,\n\
        sfidando lo stomaco in modo davvero inarrestabile!\n\
        Forza Përma, forza Përma,\n\
        che nador gh'è chi se feërma!",
      },

    ],
  },


  3: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-03/Cooking Mama Cookstar OST - Title Theme_128k.mp3",
    title: "Ridi Ridi che Kava (NON) ti ha fatto gli gnocchi",
    description: "Di cene tante ne abbiam fatte\n\
ma ce ne fu una che vi fece andar proprio matte\n\
il  tempismo di kava mai fu pregio\n\
ma del sugo aveste il privilegio.\n\n\
Tante ore in cucina \n\
per poi ripiegare su una semplice pastina\n\ ",
    image: "./Images/day-03/carousel/01.png",
    imageAlt: "Biscotti e decorazioni di Natale",
    gallery: [
      {
        src: "./Images/day-03/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Senza Gnocchi non si cena!!\n\
        o almeno fu di agne la cantilena\n\
        Ma non di certo quelli di patate\n\
        perhè certe bellezze sicur non passano inosservate\n\
        La creatività di certo non è mancata\n\
        e difatti ecco che bella sta mazzata!!",
      },
      {
        src: "./Images/day-03/carousel/03.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Che cena è senza dolce? di kava questo è il suo forte\n",
      },

    ],
  },


  4: {
    // Orario italiano di sblocco. Per altri giorni aggiungi openAt: "HH:MM".
    openAt: "01:00",
    // Inserisci qui il percorso del file MP4 (o un URL diretto al video).
    // Il pulsante video resta visibile anche finché il percorso è vuoto.
    videoSrc: "./Videos/biscuit.mp4",
    // Opzionale: videoIcon: "./Images/day-04/video-icon.png",
    videoMode: true,
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-04/Cooking Mama Cookstar OST - Title Theme_128k.mp3",
    title: "Cooking Mama",
    description: "Della cucina è la regina!\n\
Oggi ricordiamo i piatti di Agnese, la nostra cuochina \n\
\n\
Con le sue porzioni Kava resterebbe a stecchetto,\n\
finchè dal forno non tira fuori il suo vero pezzo perfetto\n\
\n\
una teglia di biscotti così spettacolari,\n\
da salvare nei calendari !\n\ ",
    image: "./Images/day-04/carousel/01.png",
    imageAlt: "Biscotti e decorazioni di Natale",
    gallery: [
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
window.ACATONI_CONFIG.days = window.ACATONI_DAYS;
