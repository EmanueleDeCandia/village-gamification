# Vola & Vinci sul Borgo

Esperienza interattiva sui quattro borghi dell’Unione Montana dei Monti Azzurri. Next.js App Router, React e Three.js nativo. Il gioco non usa servizi cartografici, API di riscatto, traccianti o font remoti. Il solo endpoint di salute del progetto base resta separato dal gioco.

## Come si gioca

1. Scegli il borgo in basso. Trascina per ruotare e usa rotella, pinch o pulsanti per lo zoom. Tocca il nome del borgo per leggere monumenti, premi e strutture.
2. Avvia il lancio manualmente. Hai un lancio gratuito per borgo e giorno, secondo la data locale del dispositivo. Tocca al massimo due biglietti prima dell’atterraggio.
3. Il mazzo viene mescolato con Fisher–Yates a partire da numeri casuali Web Crypto. Ogni volo contiene **8 cartoline, 3 Argento e 1 Oro**. Con due scelte alla cieca senza reinserimento la probabilità di due cartoline è 8/12 × 7/11 ≈ 42,42%. I riflessi e la discesa più veloce dell’Oro sono indizi per chi osserva il volo.
4. Apri i biglietti. Per una vincita, il tempo di riscatto parte dalla rivelazione (04:59). Se hai preso due premi puoi riscattarli con lo stesso modulo. Ritrovi i certificati nel passaporto e puoi stamparli singolarmente dal browser. Il quarto timbro sblocca il Gran Tour Ambassador.
5. Condividi un invito via link, WhatsApp o email. L’invitato accetta e ti comunica il codice di risposta: inseriscilo in “Invita un amico”. La conferma rinnova il link e accredita un lancio extra e una carica di Vista Aquila. Il pulsante di simulazione prova lo stesso percorso. Attiva l’ala in volo per dimezzare la velocità di caduta per 3 secondi.

## Struttura del progetto

- `src/app/page.tsx`: interfaccia, stato di gioco, audio Web Audio e navigazione.
- `src/game/FlightScene.tsx`: ciclo di vita WebGL, camera, OrbitControls, luci e ombre, traiettorie, collisioni e raccolta con Raycaster.
- `src/game/world/`: geometrie e texture procedurali, terreno, cinta muraria, 30 edifici, chiesa, campanile, piazza, elicottero e biglietti. Le geometrie statiche vengono accorpate per materiale e il fondale 3D si ridisegna al movimento della camera. Non viene usata nebbia.
- `src/game/borghi.ts`: catalogo, curiosità, premi e mazzo. `src/game/storage.ts`: passaporto, gestione dei riscatti e inviti.
- `src/game/Dialogs.tsx`, `Rewards.tsx`, `Icons.tsx`: finestre, form, certificati e SVG nativi. Le regole per la stampa sono in `src/game/dialogs.css`.
- `public/art/`: paesaggio, cartoline e viste di compatibilità. I file `*-view.webp` derivano dalla scena procedurale con camera iniziale e 24% di margine verticale. Sono usati in attesa del primo frame, sui renderer software a camera iniziale e per la modalità panoramica 2D dei browser senza WebGL2. Le ricostruzioni sono interpretazioni stilizzate, non rilievi geografici.
- `public/fonts/`: caratteri locali Nunito e Fraunces con licenze OFL.

## Dati e ambito commerciale

Tutti i progressi, i codici, gli orari di scadenza e i dati inseriti nel form restano nel `localStorage` del browser (`vola-vinci.monti-azzurri.v1`). Per rimuoverli usa Passaporto → Cancella i dati locali. Se il browser blocca l’archiviazione, lo stato resta disponibile solo nella scheda aperta. I collegamenti di condivisione escono dall’app solo su azione dell’utente e non contengono nome o email del giocatore.

La dotazione di nove voucher per borgo al giorno è locale. Premi, esercizi e proposte provengono dal brief: non costituiscono conferma di convenzioni commerciali. Questa edizione non invia lead a un CRM, non autentica le iscrizioni e non convalida i codici presso gli esercenti. Una campagna con premi effettivamente spendibili richiede accordi, verifica del regolamento e una gestione affidabile di disponibilità, identità e riscatti condivisa fra i dispositivi.
