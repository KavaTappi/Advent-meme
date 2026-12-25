# ACATONI — Calendario dell'Avvento

Sito statico HTML, CSS e JavaScript: nessun framework, pacchetto da installare o build. `index.html` è nella root per GitHub Pages.

## Pubblicazione su GitHub Pages

Carica questi file nella branch pubblicata dalla repository. In **Settings → Pages**, usa **Deploy from a branch**, seleziona la branch (attualmente `main`) e la cartella **/ (root)**. `.nojekyll` evita il passaggio Jekyll. Tutti i percorsi sono relativi, quindi funzionano anche sotto `/Advent-meme/`.

Le modifiche locali diventano pubbliche solo dopo commit e push sulla branch configurata. Non servono Actions personalizzate.

## Quali file modificare

| Modifica | File / posizione |
| --- | --- |
| Titolo, sottotitolo, anno, fuso orario | `js/content.js`, oggetto `ACATONI_CONFIG` |
| Testo e durata della snackbar | `js/content.js`, `lockedMessage` e `snackbarDuration` |
| Immagini e didascalie delle snackbar | `snackbar/snackbars.json` e immagini nella cartella `snackbar/` |
| Titoli, descrizioni, immagini della finestra | `js/content.js`, oggetto `DAY_CONTENT` |
| Foto e didascalie di ogni gallery | `js/content.js`, array `gallery` del giorno |
| Video di ogni giornata | `js/content.js`, `videoMode` e array `videoGallery` del giorno |
| Copertina di una casella sbloccata | `Images/day-NN/box-NN-background.png` |
| Immagine dei pacchi chiusi | `Images/box-notOpen.png` |
| Immagine sostitutiva per file mancanti | `Images/placeholder.png`, oppure `fallbackImage` in configurazione |
| Colori, font, griglia, responsive, animazioni, snackbar | `styles.css` (colori principali in `:root`) |
| Struttura HTML, footer, metadati | `index.html` |
| Regole di data e sblocco | `js/calendar.js` |
| Click, finestre, gallery, gestione immagini mancanti | `js/app.js` |

## Aggiungere un giorno e la sua gallery

1. Crea ad esempio `Images/day-02/`.
2. Inserisci la copertina `box-02-background.png` e le foto (es. `foto-01.jpg`). Usa sempre due cifre per giorno e copertina. Rispetta maiuscole/minuscole: GitHub Pages distingue `Images` da `images`.
3. In `DAY_CONTENT` dentro `js/content.js`, aggiungi:

```js
2: {
  title: "La seconda sorpresa",
  description: "Il testo della finestra in primo piano.",
  image: "./Images/day-02/box-02-background.png",
  imageAlt: "Descrizione della copertina",
  gallery: [
    { src: "./Images/day-02/foto-01.jpg", alt: "Descrizione della foto", caption: "La didascalia" },
    { src: "./Images/day-02/foto-02.jpg", alt: "Descrizione della seconda foto", caption: "" },
  ],
},
```

Le 24 caselle esistono già: non occorre modificare HTML o logica. I testi sono testo semplice (non HTML); `\n` inserisce un a capo nella descrizione. Puoi anche sovrascrivere `cardImage` per una copertina con un percorso diverso.

La navigazione fotografica usa cerchi numerati in basso: **1** mostra `image` e `description` del giorno, **2** mostra `gallery[0]`, **3** mostra `gallery[1]`, e così via. Non duplicare l'immagine iniziale nell'array. Le didascalie (`caption`) rispettano gli a capo `\n`. Se `gallery` è vuota o non contiene foto valide, i cerchi non compaiono. Il pulsante video resta disponibile accanto ai numeri, su tutte le card.

Prima di aprire una giornata con gallery vengono caricate tutte le sue foto; durante l'attesa compare «Caricamento…» sulla casella. Le card condividono la stessa cella della griglia CSS, quindi la finestra riserva da subito lo spazio della più alta. Entro i limiti dello schermo, il contenuto scorre mentre numeri e pulsante video restano visibili in basso. Puoi cambiare card anche con le frecce della tastiera. Alla riapertura si torna alla card 1. Le copertine mancanti vengono sostituite da `placeholder.png`.

## Video, orari e snackbar

La casella **12-13** è un'unica card larga due colonne ma alta quanto le altre della stessa riga, anche su telefono. È definita nel record `12` di `js/content.js`: `unlockDay: 13`, `label: "12-13"`, `span: 2`. Si sblocca il 13 dicembre all'ora italiana indicata dal suo campo `openAt` (attualmente `10:30`); il pulsante di replay la considera la sorpresa del 13. Per il pacco chiuso orizzontale, carica la PNG nel progetto e modifica il campo `lockedImage` del record 12, per esempio `"./Images/day-12/box-12-closed-wide.png"`. Per l'immagine dopo l'apertura cambia `cardImage` nello stesso record. Personalizza anche titolo, testo, immagine del divano, audio e gallery. Il giorno 13 non ha una seconda card.

I record dal **14 al 25** sono già predisposti in `DAY_CONTENT`. Trovi le cartelle `Images/day-NN/carousel/` e `Music/day-NN/` per ciascuno: carica le copertine `Images/day-NN/box-NN-background.png`, le foto in `carousel/` e gli MP3 in `Music/day-NN/`, poi aggiorna i percorsi nel record del giorno. Finché mancano le immagini viene mostrato il placeholder.

Nel giorno desiderato, dentro `DAY_CONTENT` in `js/content.js`, aggiungi una lista `videoGallery` (file MP4 presenti nella repository o URL diretti ai video). Il pulsante play compare quando ci sono video validi, anche con `videoMode: false` o senza specificare `videoMode`:

```js
videoMode: false,
videoGallery: [
  { src: "./Videos/venditti1.mp4", caption: "Il primo video\nUna seconda riga" },
  { src: "./Videos/venditti2.mp4" },
],
```

`caption` è opzionale e rispetta gli a capo; puoi aggiungere `poster: "./Images/anteprima.jpg"` per la copertina del video. Sono accettati anche semplici percorsi: `videoGallery: ["./Videos/uno.mp4", "./Videos/due.mp4"]`.

Per controllare un nuovo video prima di inserirlo nella gallery, installa FFmpeg (i comandi `ffmpeg` e `ffprobe` devono essere disponibili in PowerShell) e, dalla root del progetto, esegui:

```powershell
& .\scripts\prepara-video.ps1 ".\Videos\day-12\nuovo video.mp4"
```

Se il file è già un MP4 con video H.264 (`yuv420p`) e audio AAC, lo script lo segnala senza modificarlo. Altrimenti crea `nuovo video-web.mp4` nella **stessa cartella**, verifica il risultato e lascia intatto l'originale. Inserisci il percorso del file `-web.mp4` in `videoGallery`. Se l'output esiste già, lo script si ferma senza sovrascriverlo. I nomi con spazi vanno tra virgolette.

Foto e video sono disponibili insieme quando sono presenti i rispettivi contenuti. `videoMode: true` fa comparire il pulsante play anche senza video, mostrando l'avviso di contenuti in arrivo; non nasconde i cerchi se ci sono foto. Per cambiare l'immagine del pulsante play, aggiungi `videoIcon: "./Images/day-04/video-icon.png"`. Il lettore mostra **Precedente**, **Successivo** e il contatore quando ci sono più video. Ogni cambio ferma il filmato precedente e prepara quello scelto dall'inizio; usa i controlli del lettore per avviarlo. Riaprendo la finestra si torna al primo video. Se un file non funziona, puoi comunque passare agli altri.

Il vecchio `videoSrc: "./Videos/biscuit.mp4"` continua a funzionare per un video singolo quando `videoGallery` non è definita. La nuova lista ha precedenza: `videoGallery: []` mostra l'avviso di video in arrivo. Quando un video parte, la musica della giornata si mette in pausa e resta sospesa durante la navigazione; riprende solo chiudendo la finestra video, se era attiva. Chiudendo tutta la sorpresa si fermano entrambi.

Aggiungi `openAt: "01:00"` per scegliere l'ora di sblocco italiana (`HH:MM`, 24 ore); senza questa proprietà la casella apre a mezzanotte. La preapertura luminosa inizia tre ore prima: per il giorno 4, configurato alle 01:00, inizia il 3 dicembre alle 22:00.

Ogni click anticipato sceglie casualmente una coppia `filename` e `caption` dall'array `immagini` in `snackbar/snackbars.json`. Il nome del file si riferisce alla cartella `snackbar/`.

## Comportamento del calendario

I giorni con `title: "UNDEFINED"` restano chiusi anche dopo la data prevista (anche `"**UNDEFINED**"` viene riconosciuto). Mostrano `Images/locker.png` e «Prossimamente»; al click compare sempre «Kava si è dimenticato, arriverà prossimamente». Per renderli disponibili basta sostituire il titolo con quello definitivo: tornano a seguire le normali date di sblocco.

La snackbar dedicata si configura in `ACATONI_CONFIG`, all'inizio di `js/content.js`: `pendingImage` è la copertina, `pendingMessage` il testo, `pendingGif` il percorso della GIF e `pendingGifDuration` la durata in **millisecondi**. Il percorso predisposto è `./snackbar/kava-dimenticato.gif`; finché il file manca viene mostrato solo il messaggio. La durata provvisoria è **5000 ms**: impostala alla durata di un ciclo della GIF (ad esempio `3200` per 3,2 secondi). Il conteggio parte quando la GIF è caricata. Nel frattempo i click sulle caselle vengono ignorati, senza riavviare o prolungare l'animazione. Dopo la scadenza, un nuovo click può mostrarla di nuovo. Se il caricamento non risponde per 10 secondi, si procede con il solo testo per evitare un blocco permanente.

Nella finestra della sorpresa, data e titolo occupano tutta la larghezza. Su schermi larghi immagine e descrizione stanno affiancate quando le loro altezze sono simili; se la descrizione supera sensibilmente l'altezza della foto, l'immagine va a tutta larghezza e il testo compare sotto. Il layout si aggiorna al caricamento dell'immagine e quando cambia la larghezza della finestra. Su telefono resta a colonna singola.

**Sblocco temporaneo per lo sviluppo:** `unlockFirstDayForDevelopment: true` in `js/content.js` rende subito accessibili la card del 1° dicembre e la sua gallery, anche su GitHub Pages dopo la pubblicazione. Le altre caselle rispettano le date. Imposta il valore a `false` per ripristinare lo sblocco normale del primo giorno. Le regole qui sotto descrivono il comportamento senza questa eccezione.

- Edizione iniziale: **dicembre 2026**, fuso **Europe/Rome**, modificabili nella configurazione.
- **Recupero straordinario 2026:** in `js/content.js`, `catchUpOpening: { year: 2026, day: 25, days: [19, 20, 14] }` sposta le caselle elencate al 25 dicembre, a mezzanotte italiana, con l'animazione di apertura. Dopo Natale restano accessibili normalmente. Cambiando `year` nella configurazione per una nuova edizione, il recupero del 2026 viene ignorato. Per aggiungere una casella basta inserire il suo numero nell'array `days`; per disattivare il recupero usa `days: []`. I contenuti `UNDEFINED` restano bloccati.
- Ogni giorno si sblocca a mezzanotte italiana; il controllo si aggiorna anche lasciando aperta la pagina.
- I giorni passati restano aperti anche dopo Natale e negli anni successivi. Per una nuova edizione cambia `year`.
- Prima della data corretta si vede il pacco chiuso; il giorno 1 mostra sempre la propria copertina, ma non si può aprire in anticipo.
- Il click anticipato fa tremare la casella e mostra la snackbar. Chi preferisce movimento ridotto vede un contorno al posto della vibrazione.
- Il click su una casella aperta mostra titolo, immagine e descrizione. I cerchi numerati in basso permettono di passare direttamente alle altre card del giorno, anche con i tasti freccia.
- La finestra si chiude con ×, Escape o click sullo sfondo. Il focus torna alla casella; mentre è aperta, la navigazione da tastiera resta nella finestra.

Lo sblocco è una regola dell'interfaccia basata sull'orologio del dispositivo. In un sito statico pubblico i file non sono segreti: chi conosce gli URL o cambia l'orologio può accedere in anticipo. Per uno sblocco protetto servirebbe un backend.

## Anteprima e verifiche

### Animazione, audio e immagini ingrandite

Dalle 21:00 italiane della sera precedente, la casella di domani mostra il pacco chiuso, si illumina e vibra. Resta bloccata fino a mezzanotte: un click anticipato mostra ancora la snackbar. Nel giorno corretto, il click avvia l'animazione di apertura e poi mostra la sorpresa. Il ricordo del click viene salvato in `localStorage`; cancellando i dati del sito il pacco torna chiuso. Se lo storage non è disponibile, il ricordo vale per la visita corrente. Le date simulate in locale usano un ricordo separato. I giorni passati e lo sblocco anticipato di sviluppo si aprono direttamente; con movimento ridotto il pacco resta evidenziato senza vibrare e il click apre subito la sorpresa.

Il pulsante **Ripeti animazione di oggi**, sotto il contatore delle sorprese, riporta in vista la casella odierna e ripristina il pacco chiuso illuminato e vibrante: premilo per avviare di nuovo l'apertura. Non cancella la memoria della prima visita. Compare durante i giorni del calendario (1-24 dicembre dell'anno configurato), anche nelle anteprime locali. Rispetta le preferenze di movimento ridotto.

Per regolare la velocità, modifica `--reveal-duration: 0.9s;` nel blocco `:root` all'inizio di `styles.css`: `0.5s` è più veloce, `1.5s` più lento. La stessa durata vale per la prima scopertura e per il replay. La curva `ease-in-out` nella regola `.day-card.is-revealing .card-cover` controlla accelerazione e decelerazione.

Per abilitare l'audio di un giorno, aggiungi il file al progetto e imposta `audioSrc` nel relativo oggetto di `DAY_CONTENT`, ad esempio `audioSrc: "./Audio/day-01.mp3"`. Con un percorso vuoto il pulsante resta nascosto. La traccia parte automaticamente al click sulla casella, anche durante l'animazione di apertura, e continua in loop nella gallery e nella foto ingrandita. Il pulsante in alto a sinistra la mette in pausa o la fa ripartire. Chiudendo la sorpresa (pulsante, Escape o sfondo) si interrompe; alla riapertura riparte dall'inizio. Se il browser blocca la riproduzione o il file non funziona, compare un messaggio e puoi riprovare dal pulsante.

La neve scende solo sulla homepage, non intercetta i click e si disattiva con la preferenza di movimento ridotto. L'immagine della snackbar ha uno sfondo trasparente; la didascalia conserva la propria card.

Su PC e dispositivi mobili, clicca o tocca la foto iniziale o quella della gallery per aprirla su tutto lo schermo mantenendo le proporzioni. Chiudi la foto con il pulsante in alto a destra o Escape per tornare alla stessa card/foto, senza interrompere l'audio.

Dalla root della repository:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Apri `http://127.0.0.1:8000`. Per provare le date senza cambiare l'orologio:

- `http://127.0.0.1:8000/?date=2026-11-30` — tutte chiuse, prima immagine visibile.
- `http://127.0.0.1:8000/?date=2026-12-01` — primo giorno aperto.
- `http://127.0.0.1:8000/?date=2026-12-24` — tutte aperte.

Il parametro `date` funziona **solo su localhost / 127.0.0.1 / ::1**, viene ignorato su GitHub Pages e non modifica la configurazione pubblicata.

Test delle date e della logica dei click / gallery con Node.js (nessuna dipendenza):

```sh
node --test tests/*.test.cjs
```
