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
| Titoli, descrizioni, immagini della finestra | `js/content.js`, oggetto `DAY_CONTENT` |
| Foto e didascalie di ogni gallery | `js/content.js`, array `gallery` del giorno |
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

Le 24 caselle esistono già: non occorre modificare HTML o logica. I testi sono testo semplice (non HTML); `\n` inserisce un a capo nella descrizione. Per cambiare solo il pulsante di un giorno, aggiungi `galleryButton: "Guarda le foto"`. Puoi anche sovrascrivere `cardImage` per una copertina con un percorso diverso.

La gallery del giorno 1 contiene inizialmente l'illustrazione fornita, come esempio sostituibile. Le altre sono vuote e mostrano un messaggio dedicato finché non aggiungi le foto. Le immagini dei giorni 2–24 non sono ancora presenti: dopo lo sblocco viene usata `placeholder.png` finché non carichi le copertine.

## Comportamento del calendario

**Sblocco temporaneo per lo sviluppo:** `unlockFirstDayForDevelopment: true` in `js/content.js` rende subito accessibili la card del 1° dicembre e la sua gallery, anche su GitHub Pages dopo la pubblicazione. Le altre caselle rispettano le date. Imposta il valore a `false` per ripristinare lo sblocco normale del primo giorno. Le regole qui sotto descrivono il comportamento senza questa eccezione.

- Edizione iniziale: **dicembre 2026**, fuso **Europe/Rome**, modificabili nella configurazione.
- Ogni giorno si sblocca a mezzanotte italiana; il controllo si aggiorna anche lasciando aperta la pagina.
- I giorni passati restano aperti anche dopo Natale e negli anni successivi. Per una nuova edizione cambia `year`.
- Prima della data corretta si vede il pacco chiuso; il giorno 1 mostra sempre la propria copertina, ma non si può aprire in anticipo.
- Il click anticipato fa tremare la casella e mostra la snackbar. Chi preferisce movimento ridotto vede un contorno al posto della vibrazione.
- Il click su una casella aperta mostra immagine, titolo, descrizione e pulsante gallery. La gallery è dedicata a quel giorno, con navigazione precedente/successiva e tasti freccia.
- La finestra si chiude con ×, Escape o click sullo sfondo. Il focus torna alla casella; mentre è aperta, la navigazione da tastiera resta nella finestra.

Lo sblocco è una regola dell'interfaccia basata sull'orologio del dispositivo. In un sito statico pubblico i file non sono segreti: chi conosce gli URL o cambia l'orologio può accedere in anticipo. Per uno sblocco protetto servirebbe un backend.

## Anteprima e verifiche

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
