export const towns = ['serrapetrona', 'tolentino', 'sanginesio', 'sarnano'] as const;
export type Town = (typeof towns)[number];
export type Prize = 'silver' | 'gold';
export type Ticket = { kind: 'card'; number: number } | { kind: Prize };
export type Experience = { title: string; description: string; places: string[] };
export type Village = {
  name: string;
  prefix: string;
  intro: string;
  landmarks: string[];
  cards: [title: string, text: string][];
  silver: Experience;
  gold: Experience;
};

export const villages: Record<Town, Village> = {
  serrapetrona: {
    name: 'Serrapetrona',
    prefix: 'SERR',
    intro:
      'Tra i filari dell’entroterra maceratese e le acque del lago di Caccamo, un piccolo borgo custodisce i segreti di uno spumante rosso unico.',
    landmarks: ['Chiesa di San Francesco', 'Palazzo Claudi', 'Lago di Caccamo'],
    cards: [
      [
        'Tre volte Vernaccia',
        'La Vernaccia di Serrapetrona DOCG è uno spumante rosso che nasce da tre fermentazioni. Una parte delle uve appassisce prima della seconda.',
      ],
      [
        'Il polittico di San Francesco',
        'La chiesa di San Francesco custodisce il grande polittico quattrocentesco di Lorenzo d’Alessandro da San Severino.',
      ],
      [
        'La casa dei Claudi',
        'A Palazzo Claudi le opere della pittrice Anna Claudi e le carte del figlio, il poeta Claudio, raccontano una famiglia d’artisti.',
      ],
      [
        'L’acqua fra i colli',
        'Il lago di Caccamo, detto anche di Pievefavera, è un bacino artificiale nato dallo sbarramento del fiume Chienti.',
      ],
      [
        'Grappoli sospesi',
        'Negli appassimenti di Serrapetrona i grappoli scelti riposano per mesi. La perdita d’acqua concentra zuccheri e profumi.',
      ],
      [
        'Una finestra sulla preistoria',
        'A Palazzo Claudi ha trovato spazio anche la collezione paleontologica di Giulio Cacciani, un viaggio nei mondi scomparsi.',
      ],
      [
        'La Vernaccia ferma',
        'Accanto alle celebri bollicine, il territorio produce il Serrapetrona DOC, vino rosso fermo a base di Vernaccia nera.',
      ],
      [
        'Il borgo e la vite',
        'La zona di produzione della Vernaccia di Serrapetrona DOCG comprende anche piccole parti dei comuni di Belforte del Chienti e San Severino Marche.',
      ],
    ],
    silver: {
      title: 'Vernaccia e arte',
      description:
        'Un calice di Vernaccia di Serrapetrona DOCG e un ingresso alla collezione d’arte di Palazzo Claudi.',
      places: ['Palazzo Claudi'],
    },
    gold: {
      title: 'Viaggio in cantina per due',
      description:
        'Degustazione guidata completa in cantina per 2 persone: Vernaccia di Serrapetrona DOCG e Serrapetrona DOC Robbione.',
      places: [
        'Cantina Vitivinicola Alberto Quacquarini',
        'Cantina Serboni',
        'Terre di Serrapetrona – Tenuta Stefano Graidi',
      ],
    },
  },
  tolentino: {
    name: 'Tolentino',
    prefix: 'TOLE',
    intro:
      'Il Chienti, un ponte medievale e un grande ciclo di affreschi: a Tolentino la storia si legge sulle pareti dei palazzi e fra le torri della città.',
    landmarks: ['Basilica di San Nicola', 'Castello della Rancia', 'Ponte del Diavolo'],
    cards: [
      [
        'Il Cappellone di San Nicola',
        'Nella basilica di San Nicola, un ciclo di affreschi trecenteschi di scuola riminese racconta le storie del santo, di Cristo e della Vergine.',
      ],
      [
        'La fortezza e il granaio',
        'Il Castello della Rancia nacque da una grancia, una fattoria fortificata dei monaci cistercensi dell’abbazia di Fiastra.',
      ],
      [
        'Il Ponte del Diavolo',
        'Il ponte medievale sul Chienti deve il nome a una leggenda: San Nicola avrebbe ingannato il diavolo facendo attraversare per primo un cane.',
      ],
      [
        'Un orologio, quattro quadranti',
        'La Torre degli Orologi in piazza della Libertà mostra anche le fasi della luna e i giorni del mese e della settimana.',
      ],
      [
        'La battaglia del 1815',
        'Nei pressi della Rancia, nel maggio del 1815, l’esercito di Gioacchino Murat affrontò le truppe austriache.',
      ],
      [
        'Una città che sorride',
        'Palazzo Sangallo ospita il Museo Internazionale dell’Umorismo nell’Arte, dedicato alla caricatura e alla satira.',
      ],
      [
        'Un trattato a Palazzo Parisani',
        'Nel 1797 Napoleone Bonaparte e i rappresentanti di papa Pio VI firmarono il Trattato di Tolentino a Palazzo Parisani Bezzi.',
      ],
      [
        'Il teatro Vaccaj',
        'Il teatro storico porta il nome del musicista tolentinate Nicola Vaccaj, autore di un celebre metodo di canto.',
      ],
    ],
    silver: {
      title: 'Castello e sapori',
      description:
        'Ingresso ridotto al Castello della Rancia e un tagliere di Ciauscolo IGP da Alimentari Fioretti.',
      places: ['Castello della Rancia e Alimentari Fioretti'],
    },
    gold: {
      title: 'La tavola della tradizione',
      description:
        'Menu degustazione per 2 persone con Vincisgrassi alla maceratese e tartufo, nel cuore di Tolentino.',
      places: ['Osteria San Nicola', 'Osteria Ime'],
    },
  },
  sanginesio: {
    name: 'San Ginesio',
    prefix: 'SGIN',
    intro:
      'Dai camminamenti delle mura lo sguardo corre lungo i profili dei Sibillini. Per questo San Ginesio è conosciuto come il “balcone dei Sibillini”.',
    landmarks: ['Collegiata di Santa Maria Assunta', 'Mura Castellane', 'Ospedale dei Pellegrini'],
    cards: [
      [
        'Il balcone dei Sibillini',
        'I panorami che si aprono dalle mura di San Ginesio hanno dato al borgo il soprannome di “balcone dei Sibillini”.',
      ],
      [
        'Un gotico insolito',
        'La parte alta della facciata della Collegiata di Santa Maria Assunta è un raro esempio marchigiano di gotico fiorito di influenza transalpina.',
      ],
      [
        'L’Ospedale dei Pellegrini',
        'Il lungo portico vicino a Porta Picena accoglieva viandanti e pellegrini in viaggio verso Roma.',
      ],
      [
        'Il patrono degli attori',
        'Il borgo prende il nome da San Ginesio, il mimo romano venerato come patrono degli attori e della gente di teatro.',
      ],
      [
        'Il ritorno degli esuli',
        'La rievocazione storica del ritorno degli esuli ricorda i ginesini che nel Quattrocento furono accolti a Siena.',
      ],
      [
        'Una battaglia dipinta',
        'La celebre tavola di Sant’Andrea rappresenta la battaglia del 1377 fra i ginesini e i fermani, con le mura a fare da sfondo.',
      ],
      [
        'Il giurista Alberico Gentili',
        'Nato a San Ginesio nel 1552, Alberico Gentili insegnò a Oxford ed è considerato fra i fondatori del diritto internazionale.',
      ],
      [
        'Una polenta diversa',
        'La polenta locale si accompagna spesso al sugo di papera. Nei piatti dei Sibillini tornano anche selvaggina e pecorini.',
      ],
    ],
    silver: {
      title: 'Un brindisi sulle mura',
      description: 'Accesso panoramico ai camminamenti sulle Mura Castellane e un calice di benvenuto.',
      places: ['Camminamenti sulle Mura Castellane'],
    },
    gold: {
      title: 'Cena sul balcone dei Sibillini',
      description:
        'Cena tipica per 2 persone: polenta al sugo di papera o di cinghiale e Pecorino dei Sibillini.',
      places: ['Ristorante Tra Mura e Sapori', 'Ristoro Rurale Sottovento', 'Ristorante Da Isolina'],
    },
  },
  sarnano: {
    name: 'Sarnano',
    prefix: 'SARN',
    intro:
      'Vicolo dopo vicolo, i mattoni rossi del centro storico salgono a spirale verso Piazza Alta. Tutt’intorno scorrono torrenti, cascate e sorgenti termali.',
    landmarks: ['Piazza Alta', 'Santa Maria di Piazza', 'Via delle Cascate Perdute'],
    cards: [
      [
        'Un borgo a spirale',
        'Il centro medievale di Sarnano si avvolge intorno al colle in anelli concentrici, fino alla monumentale Piazza Alta.',
      ],
      [
        'L’acqua ritrovata',
        'La Via delle Cascate Perdute collega la Cascata dell’Antico Molino, quella “de lu Vagnatò” e le Cascatelle dei Romani.',
      ],
      [
        'Il cuore di Piazza Alta',
        'Sulla piazza si affacciano Santa Maria di Piazza, i palazzi del Popolo, del Podestà e dei Priori.',
      ],
      [
        'Le sorgenti dei Sibillini',
        'Le acque minerali di San Giacomo hanno reso Sarnano una meta termale ai piedi dei monti Sibillini.',
      ],
      [
        'Il segno del serafino',
        'Secondo la tradizione, fu San Francesco a suggerire il serafino che compare nello stemma comunale di Sarnano.',
      ],
      [
        'Il pittore delle Madonne',
        'La Pinacoteca di Sarnano conserva la Madonna adorante il Bambino, dipinta nel Quattrocento da Vittore Crivelli.',
      ],
      [
        'Fra due versanti',
        'Da Sarnano si sale verso il valico di Sassotetto, punto di partenza per scoprire gli alti prati dei Sibillini.',
      ],
      [
        'La sfida delle contrade',
        'Il Palio del Serafino rievoca il passato medievale di Sarnano attraverso le gare fra le contrade del borgo.',
      ],
    ],
    silver: {
      title: 'Acqua e benessere',
      description:
        'Un ingresso giornaliero alle Terme di San Giacomo oppure una guida alla Via delle Cascate Perdute.',
      places: ['Terme di San Giacomo', 'Via delle Cascate Perdute'],
    },
    gold: {
      title: 'Brace & Tartufo dei Sibillini',
      description:
        'Menu degustazione Brace & Tartufo dei Sibillini per 2 persone, fra carni alla brace e profumi del bosco.',
      places: [
        'La Marchigiana – Enoteca Compagnucci',
        'Osteria Scherzi a Parte',
        'Osteria Le Clarisse',
        'Agriturismo Le Querce',
      ],
    },
  },
};

export const grandTour: Experience = {
  title: 'Gran Tour Ambassador',
  description:
    'Il super-premio dei quattro borghi: un cofanetto enogastronomico dei Monti Azzurri e un soggiorno esperienziale nelle Marche.',
  places: ['Unione Montana dei Monti Azzurri'],
};

export const tiers = {
  silver: 'Premio Esperienza · Argento',
  gold: 'Golden Pass VIP · Oro',
  tour: 'Super-premio finale',
};
export const art = (town: Town) => `/art/${town}.jpg`;
export const isTown = (value: unknown): value is Town => towns.includes(value as Town);

// Every flight contains the complete deck. Sampling a second time is WITHOUT replacement.
export function deal(): Ticket[] {
  const deck: Ticket[] = Array.from({ length: 8 }, (_, number) => ({ kind: 'card', number }));
  deck.push({ kind: 'silver' }, { kind: 'silver' }, { kind: 'silver' }, { kind: 'gold' });
  const rolls = crypto.getRandomValues(new Uint32Array(deck.length));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor((rolls[i] / 4294967296) * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
