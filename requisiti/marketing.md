# Audit Marketing, Loyalty & Referral — *Vola & Vinci sul Borgo*

> **Ruolo:** Revisione tecnica e strategica di Marketing Gamification, Loyalty Program & Referral Marketing  
> **Progetto:** *Vola & Vinci sul Borgo · Unione Montana dei Monti Azzurri (Marche)*  
> **Scopo del documento:** Mappare in modo esatto tutte le meccaniche attuali (**AS-IS**), individuare criticità su conversioni, incentivi, frodi e tracciamento, e fornire una matrice chiara di leve modificabili (**TO-BE**) per governare la campagna in produzione.

---

## 1. Executive Summary

L'applicazione implementa una meccanica di **instant-win 3D gamificata** molto curata sul piano esperienziale (elicottero sui 4 borghi, raccolta biglietti al volo, countdown di scarsità, passaporto a 4 timbri, invito amico con power-up).

Tuttavia, analizzata con l'occhio del marketing orientato alle conversioni, la versione attuale è **un prototipo 100% client-side (`localStorage`)** con **5 gap critici** che impediscono oggi qualsiasi controllo reale su conversioni, budget premi e crescita virale:

1. **Zero tracciamento reale e zero persistenza server:** lead (nome/email), voucher, timbri e inviti non escono mai dal browser dell'utente.
2. **Referral sbilanciato e ad alto attrito (unidirezionale):** chi invita ottiene un incentivo, **l'invitato non riceve alcun bonus dedicato** e deve perfino copiare manualmente un codice di risposta e reinviarlo in chat all'amico.
3. **Pulsante di test attivo in produzione:** nella modale *Invita un amico* è visibile a tutti il tasto `"Simula Amico Iscritto (Test)"`, che accredita lanci infiniti con un clic.
4. **Win-rate molto alto (57,6% casuale, fino a >85% con skill) e cap locale aggirabile:** il tetto di 9 voucher/giorno per borgo è calcolato sul singolo dispositivo, non su un inventario condiviso; aprire una finestra in incognito azzera ogni limite.
5. **Nessuna attribuzione né verifica del riscatto fisico:** i codici voucher (`BORGO-...`) sono generati localmente senza validazione lato esercente (impossibile misurare il tasso di redemption *online-to-offline*).

---

## 2. Mappa Completa delle Meccaniche Attuali (AS-IS)

### 2.1 Logica del Gioco & Probabilità di Vincita

| Parametro | Valore Attuale | Riferimento Codice |
| :--- | :--- | :--- |
| **Borghi disponibili** | 4 (`serrapetrona`, `tolentino`, `sanginesio`, `sarnano`) | `src/game/borghi.ts` |
| **Lanci gratuiti** | **1 lancio gratuito al giorno per borgo** (tot. 4/giorno su tutti i borghi), basato sulla data locale del dispositivo (`YYYY-M-D`) | `src/app/page.tsx` (`free = day !== p.flights[town]`) |
| **Composizione mazzo per lancio** | **12 biglietti**: `8 Cartoline` (non vincenti) + `3 Argento` + `1 Oro`, mescolati con Fisher–Yates (`crypto.getRandomValues`) | `src/game/borghi.ts` (`deal()`) |
| **Prese per lancio** | Fino a **2 biglietti** al volo senza reinserimento (oppure 0 o 1 se gli altri cadono prima) | `src/game/FlightScene.tsx` (`captures.length === 2`) |
| **Indizi visivi / fisici (Skill)** | I biglietti **Oro** brillano **2,3×** più delle cartoline (`power: 1.65` vs `0.72`) e cadono **+17,3% più veloci** (`* 1.173`). Gli **Argento** brillano **1,6×** (`power: 1.15`). | `src/game/world/tickets.ts` (`shimmer()`), `src/game/FlightScene.tsx` |
| **Power-up "Vista Aquila"** | Dimezza la velocità di caduta (`-50%`) per **3 secondi**. Sbloccabile solo tramite invito confermato. | `src/game/FlightScene.tsx` (`slow()`) |

#### Distribuzione Probabilità (scelta casuale di 2 biglietti su 12)

- **Nessun premio (2 Cartoline):** $\frac{8}{12} \times \frac{7}{11} = \mathbf{42,42\%}$
- **Almeno 1 premio:** $\mathbf{57,58\%}$
  - 1 Cartolina + 1 Argento: **36,36%**
  - 1 Cartolina + 1 Oro: **12,12%**
  - 2 Argento (doppia vincita): **4,55%**
  - 1 Argento + 1 Oro (doppia vincita): **4,55%**
- **Probabilità di prendere l'Oro** (alla cieca): **16,67%** (ma sale drasticamente se l'utente osserva il bagliore + usa *Vista Aquila*).

> [!WARNING]
> **Impatto sul budget premi:** con un win-rate base del **57,6%** e 4 lanci gratuiti al giorno per utente, un singolo utente ha una probabilità superiore al **96,7%** di vincere almeno un premio già nel primo giorno di gioco, senza neppure invitare amici.

---

### 2.2 Catalogo Premi, Scarsità e Riscatto (Lead Generation)

#### Catalogo Premi per Borgo (`src/game/borghi.ts`)

| Borgo | Prefisso Codice | Premio Argento (*Premio Esperienza*) | Premio Oro (*Golden Pass VIP*) | Strutture Selezionabili |
| :--- | :--- | :--- | :--- | :--- |
| **Serrapetrona** | `SERR` | *Vernaccia e arte* (calice DOCG + ingresso Palazzo Claudi) | *Viaggio in cantina per due* (degustazione guidata per 2) | 1 (Argento) / 3 cantine (Oro) |
| **Tolentino** | `TOLE` | *Castello e sapori* (ridotto Rancia + tagliere Ciauscolo IGP) | *La tavola della tradizione* (menu degustazione per 2 con Vincisgrassi e tartufo) | 1 (Argento) / 2 osterie (Oro) |
| **San Ginesio** | `SGIN` | *Un brindisi sulle mura* (camminamenti Mura + calice) | *Cena sul balcone dei Sibillini* (cena tipica per 2) | 1 (Argento) / 3 ristoranti (Oro) |
| **Sarnano** | `SARN` | *Acqua e benessere* (ingresso Terme San Giacomo o guida Cascate) | *Brace & Tartufo dei Sibillini* (menu degustazione per 2) | 2 (Argento) / 4 locali (Oro) |
| **Super-premio (4 timbri)** | `TOUR` | — | **Gran Tour Ambassador:** cofanetto enogastronomico + soggiorno esperienziale | Unione Montana dei Monti Azzurri |

#### Meccanismo di Conversione / Lead Capture (`src/game/Rewards.tsx`, `src/game/storage.ts`)

1. **Rivelazione (Curiosity Gap):** dopo la cattura, i biglietti restano sigillati finché l'utente non clicca *"Apri i biglietti"*.
2. **Urgenza (Countdown):** al momento dell'apertura di almeno un premio, parte un timer di **4 minuti e 59 secondi** (`299000 ms`) per compilare il form di riscatto. Se scade, il premio viene perso.
3. **Scarsità (Cap giornaliero):** ogni borgo mostra *"Solo X voucher rimasti oggi per questo borgo"* partendo da **9 voucher/giorno** (`remaining()`). Se l'utente vince 2 premi ma resta 1 solo slot, viene riservato il premio di valore maggiore (`gold` prima di `silver`, grazie a `.sort()` alfabetico).
4. **Form di Lead Capture:**
   - Selezione della struttura convenzionata (se >1 opzione).
   - **Nome e cognome** (validati: almeno 2 parole con lettere).
   - **Indirizzo email** (validazione regex sintattica base, nessun double opt-in).
   - **Checkbox consenso privacy** (obbligatoria; dichiara esplicitamente che i dati restano solo sul dispositivo).
5. **Emissione Voucher:**
   - Formato codice: `BORGO-<PREFISSO>-<VIP|ARG>-<10 caratteri random>` oppure `BORGO-<PREFISSO>-TOUR-<10 caratteri>` (`ticketCode()`).
   - Output: certificato stampabile/PDF (`window.print()`) + tasto *Copia Codice Promo*, archiviato nel **Passaporto**.
   - **Nota:** se l'utente vince solo Cartoline (0 premi), riceve comunque un contenuto editoriale di destination marketing (curiosità storiche/enogastronomiche del borgo) + CTA *"Invita un amico per sbloccare subito un lancio di rivincita + Rallentatore!"*.

---

### 2.3 Programma Loyalty: Il Passaporto dei 4 Borghi

- **Meccanica:** collezione a **4 timbri**, uno per ciascun borgo.
- **Condizione di ottenimento timbro:** riscattare (compilare il form) almeno 1 premio (`silver` o `gold`) nel borgo (`stamps()` in `src/game/storage.ts`).
- **Premio finale automatico:** al raggiungimento del **4° timbro**, viene emesso automaticamente il voucher **Gran Tour Ambassador** (`prize: 'tour'`), una sola volta per dispositivo (`!all.some(v => v.prize === 'tour')`).
- **Valore strategico:** spinge l'utente a esplorare tutti e 4 i comuni dell'Unione Montana anziché fermarsi al primo borgo (ottimo per *cross-destination discovery*).

---

### 2.4 Meccanismo di Referral Marketing (Analisi Dettagliata)

#### Flusso Attuale (Offline Handshake)

```mermaid
sequenceDiagram
    participant A as Utente A (Invitante)
    participant AppA as App su Dispositivo A
    participant B as Utente B (Invitato)
    participant AppB as App su Dispositivo B

    AppA->>AppA: Genera invitation (12 char random) in localStorage
    A->>B: Condivide link ?borgo=<town>&invito=<CODE12> (WhatsApp / Email / Copia)
    B->>AppB: Apre il link → apre modale "Ti hanno sfidato!"
    AppB->>AppB: Strip immediato dei query param (history.replaceState)
    B->>AppB: Clicca "Accetta l'invito"
    AppB->>B: Calcola e mostra replyTo(CODE12) (codice 7 char)
    Note over B,AppB: Nessun premio o bonus accreditato a B!
    B->>A: Invia manualmente il codice 7 char ad A (fuori app)
    A->>AppA: Inserisce codice 7 char in "Codice di conferma"
    AppA->>AppA: Verifica input === replyTo(p.invitation)
    AppA->>A: Accredita +1 lancio extra, +1 Vista Aquila e rigenera p.invitation
```

#### Dettagli Tecnici & Incentivi Attuali

| Aspetto | Comportamento Attuale |
| :--- | :--- |
| **Creazione referral** | Al primo avvio, `fresh()` genera `invitation`: 12 caratteri alfanumerici casuali salvati in `localStorage`. Il link è `${origin}${pathname}?borgo=${p.town}&invito=${p.invitation}`. |
| **Canali di condivisione** | Copia link, **WhatsApp** (`wa.me/?text=...`), **Email** (`mailto:`), tutti con messaggio precompilato contestualizzato sul borgo attivo. |
| **Verifica conversione** | Completamente offline tramite hash deterministico `replyTo(invitation)` (`src/game/storage.ts`, righe 94-98) che trasforma il codice 12-char in una risposta 7-char. |
| **Rotazione anti-riuso** | Dopo una conferma valida, `credit()` rigenera un nuovo `invitation` a 12 caratteri, così lo stesso codice di risposta non può essere reinserito una seconda volta (un link = 1 conferma). |
| **Premio per chi invita (Referrer)** | **+1 lancio extra** (utilizzabile su qualsiasi borgo) + **+1 carica Vista Aquila** (rallentatore 3s). Accumulabili senza tetto massimo (`bonus`, `eagle`). |
| **Premio per l'invitato (Referee)** | **NESSUNO.** L'invitato apre il gioco sul borgo condiviso con le stesse condizioni standard di qualsiasi visitatore organico (1 lancio/giorno per borgo). |
| **Memorizzazione & Tracciamento** | **Nessuno.** Quando l'invitato apre il link, `src/app/page.tsx` (riga 98) rimuove `?invito=...` dalla URL e non salva nemmeno nel `localStorage` chi lo ha invitato. Non esiste contatore inviti portati a termine, né legame Referrer → Referee. |
| **Scorciatoia di test esposta** | In `src/game/Dialogs.tsx` (riga 335) il bottone **`Simula Amico Iscritto (Test)`** chiama direttamente `grant()` ed è visibile a tutti gli utenti live. |

---

## 3. Audit Critico: Problemi di Conversione, Incentivi e Controllo

### 3.1 Fallimenti del Referral Loop (Perché oggi non converte)

1. **Attrito estremo nel doppio passaggio manuale:** chiedere all'invitato di cliccare *Accetta*, copiare un codice a 7 caratteri, tornare su WhatsApp, incollarlo all'amico, e poi chiedere all'amico di tornare nell'app e incollarlo a sua volta provoca un **drop-off stimato dell'80–90%** rispetto a un referral automatico server-side.
2. **Assenza totale di incentivo per l'invitato (One-Sided Referral):** nel referral marketing, i programmi *double-sided* ("Dai X, Ricevi Y") convertono fino a 2–3× di più. Oggi l'invitato fa un favore gratis all'amico e non riceve né un lancio bonus, né una carica di Vista Aquila, né un vantaggio sul primo volo.
3. **Conversione scollegata da un'azione di valore:** anche se funzionasse automaticamente, l'invito oggi si "conferma" al semplice clic su *"Accetta l'invito"*, senza richiedere che l'invitato giochi almeno un volo o lasci la propria email. Questo permette click-farming senza acquisizione reale di nuovi lead.
4. **Bottone di test esposto in produzione:** chiunque può cliccare *"Simula Amico Iscritto (Test)"* infinite volte e accumulare 100 lanci extra + 100 Vista Aquila in 30 secondi.

### 3.2 Rischi su Budget Premi e Controllo Conversioni

1. **Scarsità non reale (9 voucher/giorno per dispositivo):** `remaining()` conta solo i voucher presenti nel `localStorage` di quel singolo browser. Se 500 persone giocano nello stesso giorno, l'app può emettere fino a **4.500 voucher/giorno per borgo** invece di 9!
2. **Abuso immediato (Reset / Incognito):** il pulsante *"Cancella i dati locali"* nel Passaporto (o una scheda in incognito) resetta limiti giornalieri, lanci e contatore dei 9 voucher.
3. **Economia del gioco troppo generosa per premi ad alto valore (Oro):** cene per 2 e degustazioni in cantina hanno un costo reale elevato per gli esercenti. Con una probabilità del **16,67% a volo** (che sale oltre il **40–50%** per chi nota il bagliore + velocità dell'Oro), senza un cap globale lato server i premi Oro si esaurirebbero in pochi minuti o genererebbero passività enormi.
4. **Nessuna gestione del riscatto fisico (O2O - Online to Offline):** i codici `BORGO-...` non sono registrati in nessun database. Un esercente non ha modo di sapere se un PDF stampato è autentico, se è già stato usato 5 volte, o se appartiene a un cliente diverso.
5. **Lead non raccolti né verificati:** l'email inserita nel form non viene inviata a nessun CRM/DB, non ha verifica (OTP o invio voucher via email) e quindi un utente può inserire `test@test.it` pur di ottenere il PDF del voucher.

### 3.3 Opportunità Marketing Non Sfruttate

- **Trigger di condivisione limitato:** il referral è promosso soprattutto quando perdi o finisci i lanci (*pain point*), ma **manca del tutto sul picco emotivo positivo** (subito dopo una vincita Oro/Argento o sul certificato del Passaporto: *"Ho appena vinto una degustazione a Serrapetrona! Prova anche tu"*).
- **Nessuna raccolta di marketing consent separato:** oggi c'è un'unica checkbox che lega il consenso al solo riscatto locale. Per fare email marketing turistico (newsletter Monti Azzurri, eventi stagionali, pacchetti weekend) serve una **seconda checkbox opzionale** conforme GDPR per finalità promozionali.
- **Nessuna scadenza di utilizzo del voucher:** il certificato mostra solo la data di emissione, ma non una *"Valido fino al..."* (fondamentale per spingere la visita fisica in bassa stagione o nei weekend target).
- **Nessun tracciamento eventi (Funnel Analytics):** impossibile rispondere a domande base come *quanti visitatori fanno il 1° lancio? Quanti aprono i biglietti? Qual è il tasso di completamento del form entro i 04:59? Quale borgo converte di più? Quale canale (WhatsApp vs Email) porta più utenti?*

---

## 4. Architettura TO-BE: Leve da Modificare e Parametri Configurabili

Per trasformare l'app da **demo dimostrativa** a **macchina di acquisizione lead e traffico turistico controllabile**, ecco le modifiche raccomandate divise per livello di intervento.

### 4.1 Tabella Parametri di Controllo (Configurabili a livello di campagna)

| Area | Parametro Attuale (AS-IS) | Proposta Raccomandata (TO-BE) | Impatto Marketing |
| :--- | :--- | :--- | :--- |
| **Lanci gratuiti** | 1/giorno per ogni borgo (4/gg) | 1 lancio/giorno totale (o 1/borgo a settimana) + extra solo via referral o check-in | Aumenta la percezione di valore del lancio e rende il referral davvero desiderabile |
| **Win-rate / Mazzo** | 8 Cartoline, 3 Argento, 1 Oro (57,6% win) | Configurabile da backend (es. pool giornaliero fisso di premi reali + probabilità dinamica o *instant-win* a estrazione oraria) | Protegge il budget degli esercenti e garantisce sostenibilità economica |
| **Indizi visivi Oro** | Bagliore 2,3× + caduta +17,3% | Ridurre il divario (es. bagliore 1,2×) oppure legare il premio alla **estrazione server al momento della cattura**, non al singolo oggetto 3D | Evita che utenti esperti svuotino tutti i premi Oro |
| **Cap giornaliero** | 9 voucher/borgo *per dispositivo* | **Inventario globale condiviso** su DB (es. X Argento + Y Oro a settimana per struttura) | Scarsità reale e controllo 100% dei costi |
| **Countdown riscatto** | 04:59 min | Mantenere 05:00–10:00 min con **prenotazione temporanea (soft-lock)** dello slot su DB | Vera urgenza senza far perdere premi per lentezza su mobile |
| **Verifica Lead** | Regex client, nessuna email inviata | **Invio del voucher esclusivamente via email** (con link/QR) invece di mostrarlo subito a schermo | Garantisce il **100% di email reali e verificabili** (addio `fake@fake.it`) |
| **Scadenza Voucher** | Nessuna | Es. **30 giorni** dalla data di emissione (o finestra stagionale es. *"Valido fino al 30/06"*) | Spinge la visita reale nel periodo desiderato dal consorzio |
| **Pulsante Test** | Sempre visibile | Rimuovere completamente in produzione (o abilitare solo con `NODE_ENV === 'development'`) | Chiude la falla di exploit immediato |

---

### 4.2 Nuovo Flusso Referral *Double-Sided* & Automatico (TO-BE)

Per massimizzare il coefficiente virale ($K$-factor) e prevenire frodi:

1. **Incentivo Bilaterale (Give & Get):**
   - **Chi invita (Referrer):** riceve `+1 lancio extra` + `Vista Aquila ×1` (e opzionalmente 1 badge *"Ambasciatore"* dopo 3 inviti riusciti).
   - **Chi viene invitato (Referee):** riceve **subito un benvenuto dedicato** (es. `+1 carica Vista Aquila sul primo volo` oppure `+1 lancio extra immediato`), rendendo il link dell'amico più conveniente dell'accesso diretto.
2. **Attribuzione Automatica senza Codici Manuali:**
   - L'utente A ha un `refCode` univoco persistente sul backend.
   - L'utente B apre `?borgo=sarnano&ref=CODE_A`. L'app salva `referredBy = CODE_A` (cookie/localStorage + sessione).
   - **Condizione di conversione qualificata (Anti-Frode):** il bonus ad A scatta automaticamente solo quando B **completa un'azione qualificata** (es. effettua il 1° lancio *e* registra/verifica la propria email, oppure riscatta il primo premio).
   - **Cap anti-abuso:** massimo es. **5 bonus referral per utente** (o 3 a settimana), con blocco su stessa email/IP/fingerprint.
3. **Nuovi Punti di Trigger Condivisione:**
   - **Momento di gioia (Post-Vincita / Certificato):** CTA *"Condividi la tua vincita e regala Vista Aquila a un amico"*.
   - **Momento di avanzamento (Passaporto 2/4 o 3/4 timbri):** *"Ti manca solo 1 borgo al Gran Tour: invita un amico per ottenere subito un lancio extra!"*.
   - **Momento di blocco (0 lanci rimasti / 0 premi):** mantenere l'attuale CTA di rivincita.

---

### 4.3 Controllo Conversioni, Redemption in Struttura & KPI

Per chiudere il cerchio tra **gioco online** e **turismo reale nei borghi**:

1. **Voucher con QR Code univoco + Mini-App Esercente:**
   - Ogni voucher inviato via email include un **QR Code** legato al record su DB (`status: issued | redeemed | expired`).
   - L'esercente (cantina, osteria, museo, terme) scansiona il QR dal proprio smartphone con un PIN esercente e clicca **"Convalida Voucher"**.
   - Risultato: **zero duplicati**, conteggio esatto dei clienti portati in ogni singola attività, ROI dimostrabile verso i partner del territorio.
2. **Stack Dati Minimo (Riattivando Drizzle + PostgreSQL / Supabase / Neon):**
   - Tabella `users` (`id`, `email`, `name`, `marketing_consent`, `ref_code`, `referred_by_id`, `created_at`)
   - Tabella `plays` (`id`, `user_id`, `town`, `used_bonus`, `used_eagle`, `caught_count`, `prizes_won`, `created_at`)
   - Tabella `prizes_inventory` (`id`, `town`, `tier`, `venue`, `daily_cap`, `total_cap`, `remaining`)
   - Tabella `vouchers` (`id`, `code`, `user_id`, `town`, `tier`, `venue`, `status`, `issued_at`, `expires_at`, `redeemed_at`)
   - Tabella `referrals` (`id`, `referrer_id`, `referee_id`, `status: pending|qualified|rewarded`, `created_at`, `qualified_at`)
3. **Dashboard KPI Minimi da Tracciare:**
   - **Acquisition:** Visitatori unici per canale/borgo, % traffico da Referral vs Organico.
   - **Activation:** % visitatori che completano il 1° lancio; tasso di cattura medio (0, 1 o 2 biglietti).
   - **Lead Conversion:** % vincitori che completano il form entro i 04:59; tasso di verifica email.
   - **Loyalty / Engagement:** numero medio di borghi visitati per utente; % utenti che raggiungono 2, 3 e 4 timbri (*Gran Tour*).
   - **Virality ($K$-factor):** inviti condivisi per utente × tasso di conversione dell'invito.
   - **Offline Redemption (O2O):** % di voucher emessi effettivamente convalidati presso cantine/ristoranti/musei.

---

## 5. Roadmap Decisionale Rapida (Cosa decidere ora)

Per passare alle modifiche sul codice, è utile fissare queste **5 decisioni di business**:

1. **Modalità campagna:** vuoi restare in modalità *demo/presentazione* (solo pulizie UX + rimozione pulsante test + parametri configurabili in un file centrale) oppure attivare il **backend reale** (DB + invio email + QR riscatto)?
2. **Incentivo invitato:** cosa deve ricevere l'amico invitato? *(Consigliato: `+1 Vista Aquila` + `+1 lancio extra` sul borgo condiviso)*.
3. **Condizione di validazione referral:** basta il clic sul link, il 1° volo completato, oppure la registrazione email dell'invitato? *(Consigliato: 1° volo + registrazione email)*.
4. **Regole premi e frequenza:** confermiamo 1 lancio/giorno per ogni borgo e win-rate al 57,6%, oppure riduciamo la frequenza/probabilità per renderla sostenibile con i partner reali?
5. **Finalità dati (GDPR):** vuoi aggiungere una seconda spunta opzionale per l'iscrizione alla newsletter turistica dei Monti Azzurri?
