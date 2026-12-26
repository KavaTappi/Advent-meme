/* CONTENUTI: modifica questo file per personalizzare testi, anno e gallerie. */
window.ACATONI_CONFIG = {
  year: 2026,
  timeZone: "Europe/Rome",
  // Recupero straordinario: queste caselle si aprono insieme a quella di Natale, solo nel 2026.
  catchUpOpening: { year: 2026, day: 26, days: [17, 18 ] },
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
  // Giorni con titolo UNDEFINED: restano chiusi anche dopo la data di apertura.
  pendingImage: "./Images/locker.png",
  pendingMessage: "Kava si è dimenticato, arriverà prossimamente",
  pendingGif: "./snackbar/gif-cava.gif", // Carica qui la GIF, oppure cambia il percorso.
  pendingGifDuration: 5000, // Millisecondi di visibilità e blocco click, dal caricamento della GIF.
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
\n\
Dalla grande Milano a quella che è la patria del prosciutto e del formaggio,\n\
abbiamo fatto tutti insieme un indimenticabile viaggio:\n",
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
    audioSrc: "./Music/day-03/Aglio e olio.mp3",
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
  5: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-05/Frah Quintale, Giorgio Poi - Missili.mp3",
    title: "In stazione dovrai stare, finchè il treno non compare",
    description: "Una compagnia inaspettata per una gita veramente movimentata,\n\n\
    mille corse per i binari, a causa di imprevisti assultamente rari \n\n\
    Non poca fu l'agitazione e salire a bordo divenne una vera missione!\n\
    una fatica decisamente ripagata dalla focaccia di cui facemmo scorpacciata!!",
    image: "./Images/day-05/carousel/01.png",
    imageAlt: "Genova, la città della focaccia",
    gallery: [
      {
        src: "./Images/day-05/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Una passeggiata decisamente sovradimensionata per una giornata così accaldata,\n\
Col fiatone ancora da smaltire,abbiamo catturato ricordi che non potranno mai svanire!",
      },
      {
        src: "./Images/day-05/carousel/03.png",
        alt: "Genova",
        caption: "Spostandoci (poche) miglia sotto al mare, il dugongo abbiamo potuto ammirare.\n\
        Dopo Pesci, polpi, Delfini alcuni di noi tornano bambini\n\
        Acquario dalle meraviglie rare, dove ilaria in posa si è potuta ammirare!",
      },
      {
        src: "./Images/day-05/carousel/04.png",
        alt: "Genova",
        caption: "Una gita che non si può dimenticare, non poteva finire se non al mare,\n\
        tra una chiacchierata ed una farinata concludiano così la nostra giornata",
      }

    ],
  },
    6: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-06/Vallanzaska - Cheope - Cheope [RxmemhH20NI].mp3",
    title: "Il broncio non puoi tenere se Da Akim Sei a sedere",
    openAt: "00:25",
    description: "Un posto ad oggi dimenticato, che resta molto sottovalutatio\n\
    d'estate è stato spesso il nosto covo, la pizzeria Akim il luogo di ristoro\n\n\
    Erano i primi giorni del nostro gruppo \n ed agnese l'abbiamo fatta arrabbiar di brutto\n\
    Mentre tutti con un dolce a chiudere in bellezza,\n\
    Arriva Kava a sfoggiar un'altra pizza con fierezza ",
    image: "./Images/day-06/carousel/01.png",
    imageAlt: "Genova, la città della focaccia",
    gallery: [

    ],
  },
      7: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-07/sorso-IP.mp3",
    title: "Come un sorso di IPA ma a Milano",
    openAt: "00:15",
    description: "Tra i monnezzari i talenti sicuro non son rari\n\
    e le risate con i romani non hanno pari\n\n\
    In una Milano illuminata che sembrava quasi incantata,\n\
    proprio sotto la torre Unicredit s'è accesa la serata\n\
    Tra brindisi, risate e tanta allegria,\n\
    nessuno aveva voglia di andare via.\n\
    E così, nel cuore della nottata,\n\
    è partita una memorabile serenata!\n\n\
    Tutti a squarciagola sulle note di Venditti,\n\
stonati e felici, ma guai a stare zitti!\n",
    image: "./Images/day-07/carousel/01.png",
    imageAlt: "Venditti",
    videoMode: true,
    videoGallery: [
      { src: "./Videos/venditti1.mp4" },
      { src: "./Videos/venditti2.mp4" },
    ],

    gallery: [

    ],
  },

    8: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-08/viito-bella-come-roma_8vxFe3Tn.mp3",
    title: "La Magikka",
    openAt: "00:05",
    description: "Milano sarà pur bella\n\
    ma la capitale d'Italia è la vera stella\n\
    Con la scusa di una improbabile laurea di matteo\n\
    siamo riusciti a fare un giro sotto ar Colosseo\n\n\
    Pure bea si aggiunse al trio e chiaramente andò tutto da dio\n\
    Bella bella roma Tre ma il telescopio la prossima volta lo porti te!!",
    image: "./Images/day-08/carousel/01.png",
    imageAlt: "Roma",
    videoMode: false,
    videoGallery: [
      { src: "./Videos/venditti1.mp4" },
      { src: "./Videos/venditti2.mp4" },
    ],

    gallery: [
      {
        src: "./Images/day-08/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Una cosa il nostro gruppo non può smettere di fare,\ne la parola d’ordine è una sola, categorica,\n MANGIARE!\n\n\
                  Si sa, Roma non è per chi si accontenta,\n ed ogni tavolata un gran banchetto diventa!\n\
                  kava dopo il primo supplì che ha assaggiato,\n\
                  si chiese **FIN ORA DOVE CAZZO SON STATO?**",
      },
      {
        src: "./Images/day-08/carousel/03.png",
        alt: "Genova",
        caption: "Roma è immensa ed è impossibile da girare\n\
        e in ogni angolo c'è qualcosa da ammirare\n\n\
        tra il pincio e di spagna piazza\n\
        ci sono chiesti come fanno a volare i gabbiani di quella stazza!!\n\n\
        Troppe foto da ci sono fare e sicuramente in un solo carosello non possono stare\n\
        quindi per ora vi dovete ACCONTENTARE!!",
      },]
    },
    9: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-09/Umbrella.mp3",
    title: "-3",
    openAt: "00:05",
    description: "Una festa che doveva essere tranquilla e normale,\n\
si è conclusa invece con un gran temporale.\n\n\
Tra gli invitati, una nuova arrivata,\n\
la fan numero uno di Lara finalmente sbloccata!\n\n\
E tra gli eventi più unici che rari,\n\
pure la ragazza di Michele si è unita ai commensali!\n\n\
A concludere la festa in modo originale,\n\
ci ha pensato Daniel con un tacco speciale!!..",
    image: "./Images/day-09/carousel/01.png",
    imageAlt: "Pioggia",
    videoMode: false,
    videoGallery: [
      { src: "./Videos/video-compleanno.mp4" },
    ],

    gallery: [

    ],
  },
      10: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-10/Mozart - Lacrimosa.mp3",
    title: "Se in vacanza vuoi andare, meccanica dovrai passare",
    openAt: "00:00",
    description: "Milano d’estate è sicuramente micidiale,\n\
ma studiar meccanica direi infernale!\n\n\
Tra notti insonni in patio a studiare,\n\
e chiamate interminabili per ripassare,\n\
due appelli ci servirono per farcelo verbalizzare :'( \n\n\
Nella lavagna cercammo speranza,\n\
segnando voti altissimi con estrema baldanza;\n\
Ma quando arrivò l'email della verità,\n\
i nostri sogni si infransero contro la realtà!\n",
    image: "./Images/day-10/carousel/01.png",
    imageAlt: "Meccanica",

    gallery: [

    ],
  },
        11: {
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-11/Green Day - Holiday (Official Audio).mp3",
    title: "Preferireste...",
    openAt: "00:00",
    description: "Di pietro tante se ne sono dette\n\
ma le sue costine rimangono perfette\n\n\
Un pulled pork impossibile da dimenticare\n\
che primo ai nostri preferiresti lo fa andare\n\n\
Una clamorosa giornata, che pur eleonora si è palesata",
    image: "./Images/day-11/carousel/01.png",
    imageAlt: "Grigliatone",

    gallery: [

    ],
  },
    12: {
    // Unica casella larga due colonne per il 12–13; apre il 13 alle 09:00 italiane.
    unlockDay: 13,
    label: "12–13",
    span: 2,
    // Sostituisci questo percorso con la PNG orizzontale del pacco chiuso.
    lockedImage: "./Images/box-notOpen-wide.png",
    cardImage: "./Images/day-13/box-12-13-background.png",
    // Carica qui l'MP3 oppure sostituisci questo percorso con quello della tua traccia.
    audioSrc: "./Music/day-12-13/HOW I MET YOUR MOTHER - ALL 6 INTROS (HD).mp3",
    title: "Prego sedetevi comodi",
    openAt: "10:30",
    description: "Tra i protagonisti di questa stagione,\n\
il divano è il vero campione!\n\n\
Di mille cene e serate è stato testimone,\n\
accogliendo chiunque senza distinzione.\n\
In tanti su quei cuscini han riposato,\n\
e altrettanti beatamente russato!\n\n\
Ma c’è un mistero davvero singolare:\n\
Kava sul suo divano non si vuole mai stare?...\n\n\
Eppure gli è sempre rimasto vicino,\n\
meritandosi il titolo di vero coinquilino!",
    image: "./Images/day-13/carousel/01.png",
    imageAlt: "Anteprima della sorpresa del divano",

    gallery: [

    ],
    videoGallery: [
      { src: "./Videos/day-12/01-web.mp4" },
      { src: "./Videos/day-12/02-web.mp4" },
      { src: "./Videos/day-12/03-web.mp4" }
    ],
  },

  // Schede pronte da riempire: sostituisci testi, immagini e audio di ciascun giorno.
  14: { title: "Dobbiamo studiare che miky sta per arrivare", 
    description: "Un luogo assai singolare,\n\
dove fecimo tutto tranne che studiare!\n\n\
Tra meccanica e Lucia,\n\
la voglia di studiare non può che andare via!\n\
E con Michele, mai in orario,\n\
il ritardo è ormai parte del calendario!\n\n\
Ma tra una pausa e un momento di distrazione,\n\
Kava diede sfogo alla sua vena di ispirazione.\n\
E fu così che, tra risate e grande ingegno,\n\
prese vita il suo celebre disegno!\n\n\
Tra mille risate e poco da studiare,\n\
anche questo luogo sarà da ricordare! :')", 
    image: "./Images/day-14/carousel/01.png", 
    imageAlt: "Sorpresa del 14 dicembre", 
    audioSrc: "./Music/day-14/Brutte compagnie.mp3", 
    gallery: [],
     videoGallery: ["./Videos/day-14/PXL_20250607_123504904.TS-web.mp4"] 
    },
  15: { title: "Forza roma", 
    openAt: "09:00",
     description: "Fu la carbonara la prima abbuffata,\n\
ad inaugurare la Lambrate 10 appena sbloccata!\n\n\
E mentre tutti pensavano a mangiare,\n\
Cava aveva ben altro da contemplare:\n\
con la cara Lara sempre al suo fianco,\n\
perché di prendere pali non era mai stanco!\n\n\
Tra i bergamaschi e il mitico Arturo,\n\
una compagnia che non ti aspetti di sicuro!\n\
Comunque assortimento davvero originale,\n\
che rese quella tavolata assai speciale!\n\n\
Una gruppo che non si vede più,\n\
ma lo ricordiamo senza taboo.\n\
Anche se il tempo ha cambiato la formazione,\n\
ripensiamo a quei momenti con grande emozione!\n", 
     image: "./Images/day-15/carousel/01.png", 
     imageAlt: "./Music/day-15/Sorpresa del 15 dicembre", 
     audioSrc: "./Music/day-15/Roma roma roma - Antonello Venditti - Con testo.mp3",
      gallery: [], 
    videoGallery: ["./Videos/day-15/01.mp4",
      "./Videos/day-15/02.mp4",
      "./Videos/day-15/03.mp4"
    ] },
  16: 
  { title: "Se una cena vuoi fare sul gruppone il messaggio NON devi mandare", 
    description: "La più classica kavata, una tortellata improvvisata\n\
      Di kava la cucina è la passione, ma forse dovrebbe rivedere l'organizzazione!!\n\n\
      Quello che per scherzo era partito,\n\
      si trasformò ben presto in un affollato invito!\n\
      Con tredici persone in casa da sfamare,\n\
      che persino gli ospiti si ritrovarono a cucinare!! (e meno male)\n\n\
      Convinti di trovare la cena già preparata,\n\
      si ritrovarono con le mani in pasta e la serata movimentata!\n\
      Per fortuna Miky, con la sua pizza bianca provvidenziale,\n\
riuscì a placare quella fame bestiale!\n\n\
Tra tortelli, risate e tanta confusione,\n\
anche questa kavata entrò nella nostra tradizione!\n",
     image: "./Images/day-16/carousel/01.png", 
     imageAlt: "Sorpresa del 16 dicembre", 
     audioSrc: "./Music/day-16/Dean Martin - That Amore (Lyric Video).mp3",
      gallery: [], 
         videoGallery: ["./Videos/day-16/01.mp4",
    ] }, 

  17: { title: "Comparse", 
    description: "I protagonisti di una storia sicurmante son importanti\n\
    ma le nostre avventure hanno avuto anche tante aggiunte brillanti\n\n\
    Dalla mitica Lara ad agnese tanto cara\n\
    al grande lollo che elettronica lo portò al tracollo\n\
    Ci ricordiamo di giangui il gran coinquilino\n\
    che ci permise di rendere la casa un gran casino.\n\n\
    La quota oreste, sempre presente per rallegrar le feste\n\
    e le foto a Maratea,\n mentre noi a milano stavamo a vivere la nostra Odissea\n\n\
    Troppe storie da raccontare e quindi di questo carosello vi dovete accontentare", 
    image: "./Images/day-17/carousel/01.png", 
    imageAlt: "Sorpresa del 17 dicembre", 
    audioSrc: "./Music/day-17/OneDay.mp3",
    gallery: [], 
    videoGallery: ["./Videos/day-17/01-web.mp4" , "./Videos/day-17/02-web.mp4" , "./Videos/day-17/03.mp4"] 
  },

  18: { title: "Se qualcosa ti fa male, la risposta è Babbo natale",
     description: "Il posto che kava ha amato frequentare\n Finchè la qualità non ha deciso di abbassare.\n\n\
     A fine giornata, sempre posto c'era per una pizza appena sfornata\n\
     anche se difficile da digerire\n troppo vicina era per non favorire\n\n\
     Nella stanza rimangono ancora le carcasse della sua gosinanza\n\n (gosino in parmigiano vuol dire maiale)",
      image: "./Images/day-18/carousel/01.png", 
      imageAlt: "Sorpresa del 18 dicembre", 
      audioSrc: "./Music/day-18/pizza.mp3", 
      gallery: [],
       videoGallery: ["./Videos/day-18/01-web.mp4"] 
    },
  19: { title: "Se a colpo sicuro vuoi andare un beauty non devi regalare",
     description: "Un’altra acatona si è laureata,\n e come da tradizione, grande festeggiata!\n\n\
Il locale era davvero carino,\n\
anche se il buffet era più che altro uno spuntino!\n\n\
Alessia il nostro regalo ha disdegnato,\n\
e il nostro buon gusto non ha apprezzato!\n\n\
Vittoria, invece, assai passionale,\n\
ha dato alla serata un tocco particolare!\n\n\
Tra brindisi, risate e puro divertimento,\n\
ci siamo goduti ogni singolo momento!", 
     image: "./Images/day-19/carousel/01.png", 
     imageAlt: "Sorpresa del 19 dicembre", 
     audioSrc: "./Music/day-19/mio-paese.mp3", gallery: [],
      videoGallery: [] 
    },
  20: { title: "Di paura e di Sghei mai avuti", openAt: "09:00", 
    description: "Viaggio difficile da organizzare,\n\
    perchè di mattina ci dovettimo svegliare.\n\n\
    Tutti in ritardo, pure prendere il caffè poteva essere un azzardo.\n\
    tra bancarelle sovrapprezzate, ed acrobazie spericolate\n\
    abbiamo deciso di fare una delle nostre camminate.\n\n\
    Tanti scalini abbiamo percorso\n\
    ma il tramonto ha tolto ogni rimorso\n\n\
    Dopo un ultima passeggiata cena sgravata da agne\n per chiudere la giornata.", 
    image: "./Images/day-20/01.png", imageAlt: "Sorpresa del 24 dicembre", 
    audioSrc: "./Music/day-20/wham.mp3", 
    gallery: [
        {
        src: "./Images/day-20/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Sara premium sbloccata\n\
        dai capelli che merita una sfilata\n\n\
        Dalla spilla elegante, tira fuori un fascino strabiliante",
      }
    ], 
    videoGallery: [] },
  
  21: { 
    title: "Il kava ed agne dovrai chiamare se Casa devi cambiare", 
    description: "Quest'anno tanti hanno visto casa cambiare\n ed un sacco di scatole abbiamo dovuto spostare\n\n Michele che finalmente lascia la stanza,\n\
    per trovare una casa che di spazio ne ha in abbondanza.\n\n\
    Quella che si prospettava una lunga giornata,\n\
    tra amici, in poche ore, completata!\n\n\
    In quel periodo fece la sua apparizione,\n\
    un'altra fiamma che per kava divenne La missione\n\
    E come sempre per concludere in bellezza la giornata\n\n Sul divano una bella riposata!!", 
    image: "./Images/day-21/carousel/01.png", 
    imageAlt: "Sorpresa del 21 dicembre",
    audioSrc: "./Music/day-21/Zero Assoluto.mp3", 
    gallery: [
            {
        src: "./Images/day-21/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Un trasloco veloce ma non indolore\n Casa Vallazze passa il testimone in tutto il suo splendore\n\n\
        Tante borse che sembravano pesanti\n Ma non quanto i giorni che si prospettano da qui in avanti.\n\n\
        Tante lascrime sono state spese, \n ma ora per sempre, buona fortuna, agnese",
      },
      ], 
    videoGallery: ["./Videos/day-21/VID-20261024-WA0021.mp4"] 
  },
  22: { title: "Estate", 
    description: "Il 2025 è stato un anno speciale\n e sul calendario uno spazio deve trovare\n\n\
    Nè il caldo infernale nè la pioggia torrenziale ci hanno potuto fermare\n\
    ed ogni giorno una nuova avventura a pianificare\n\n\
    Tanti impegni e tante cose da fare ma una non riuscivamo mai a fare, STUDIARE\n\
    Spiox, Agraria, Patio Gipsy, tutte le abbiamo provate\n ma sempre ci siamo persi in bighellonate\n\n\
    Di tutte le nostre serate una non si può dimenticare\n\
    talmente infinita che solo l'alba ci riuscì a fermare\n\
    Giornate oramai andate ma sicuramente mai dimenticate :')", openAt: "00:00",image: "./Images/day-22/carousel/01.jpg", imageAlt: "Sorpresa del 22 dicembre", audioSrc: "./Music/day-22/estate.mp3", 
    gallery: [
            {
        src: "./Images/day-22/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Un'altra sidequest agne decise di sbloccare\n E fu un ballo sensuale\n\n\
        Le serate in piazza leo a ballare la bachata\n perfette per chiudere di lunedì la giornata",
      }],
    videoGallery: ["./Videos/day-22/01-web.mp4", "./Videos/day-22/02-web.mp4"]
   },
  23: { title: "Se vuoi sgrassare Da aloha devi andare", 
    openAt: "15:00", 
    description: "Ci sono due piatti che non possiamo dimenticare:\n\
il Guzzo per godere, il gelatino d’Aloha per sgrassare!\n\n\
Dopo una giornata infinita,\n\
quanto era buona quella granita!\n\
Sopravvalutata? Forse, ma va ammesso:\n\
un posto nei ricordi se l’è preso lo stesso.\n\n\
Il Guzzo, per il trio, è sempre stato tradizione,\n\
ma Agnese l’ha preso da sola, rompendo la convenzione!\n\n\
Però è così buono, con quel gusto sopraffino,\n\
che caderci in tentazione è quasi un destino!\n",
 image: "./Images/day-23/carousel/01.png", imageAlt: "Sorpresa del 23 dicembre",
 audioSrc: "./Music/day-23/cono-gelato.mp3", 
    gallery: [], 
videoGallery: [


] 
},
  24: { title: "Last Christmas", openAt: "09:00", 
    description: "Che gruppo è senza cenone?\n è arrivato il momento scherzone.\n\n\
        Volevamo cucinare ma come sempre siamo finiti ad ordinare\n\
        Regali improbabili sono stati fatti,\n ma per uno ridettimo come dei matti\n\n\
        Sara dalle risate si è contorta\n\
        finchè il kava non rischiò di uscire dalla porta!\n\
        Dopo un piccolo broncio iniziale, con un abbraccio si fece perdonare (forse)", 
        image: "./Images/day-24/carousel/01.png", 
        imageAlt: "Sorpresa del 24 dicembre",
     audioSrc: "./Music/day-24/Strappati.mp3", 
    gallery: [
        {
        src: "./Images/day-24/carousel/02.png",
        alt: "Una ciotola di gnocchi con il cappello di Babbo Natale",
        caption: "Un opera da ammirare, nata da una collaborazione magistrale\n\
        Michele la mente che rese questo lavoro veramente divertente!",
      }
    ], 
    videoGallery: ["./Videos/day-24/01.mp4" , "./Videos/day-24/02.mp4","./Videos/day-24/03.mp4","./Videos/day-24/04.mp4","./Videos/day-24/05-web.mp4"] },
  25: { title: "The End (for now)",
     description: "Se ti tocca questa casella scartare\n vuol dire che il natale ha fatto in fretta ad arrivare\n\n\
     Tutti voi siete da ringraziare,\n per aver creato un anno veramente speciale\n\
     anche se qualche tonta ha scelto Roma per svernare\n anche se sà milano avrà sempre dove stare\n\n\
     Grazie mille ragazzi, pronti per un 2027 da pazzi!!", 
     image: "./Images/day-25/carousel/01.jpg", imageAlt: "Sorpresa del 25 dicembre", audioSrc: "", gallery: [], videoGallery: ['./Videos/end.mp4' ,'./Videos/end2-web.mp4' ] },
};




window.ACATONI_DAYS = Array.from({ length: 25 }, (_, index) => index + 1).filter((day) => day !== 13).map((day) => {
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
