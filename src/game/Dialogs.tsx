'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { art, grandTour, tiers, towns, villages, type Town } from './borghi';
import { copyText, replyTo, stamps, today, type Progress, type Round, type Voucher } from './storage';
import { GoldTicket, Icon, type IconName, Stamp, Wing } from './Icons';
import { Results, Certificates } from './Rewards';

export type Panel = 'result' | 'voucher' | 'passport' | 'village' | 'invite' | 'friend' | 'bonus' | 'help';
export interface DialogProps {
  panel: Panel;
  show: (next: Panel) => void;
  close: () => void;
  p: Progress;
  active: boolean;
  select: (next: Town) => void;
  round?: Round;
  openCards: () => void;
  viewing: Voucher[];
  viewVouchers: (v: Voucher[]) => void;
  claim: (name: string, email: string, places: string[]) => boolean;
  grant: () => void;
  erase: () => void;
  referral: string;
  fallback: boolean;
}

function Heading({
  icon,
  kicker,
  title,
  children,
}: {
  icon: IconName;
  kicker: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="dialog-heading">
      <div className="medallion">
        <Icon name={icon} size={29} />
      </div>
      <p className="kicker">{kicker}</p>
      <h2 id="dialog-title">{title}</h2>
      {children}
    </div>
  );
}

function Help({ p, active, close, show, fallback }: DialogProps) {
  return (
    <>
      <Heading icon="help" kicker="Vola & Vinci sul Borgo" title="Come si gioca" />
      <ol className="howto">
        <li>
          <b>1</b>
          <div>
            <h3>Esplora i Monti Azzurri</h3>
            <p>
              Scegli un borgo in basso.{' '}
              {fallback
                ? 'Su questo dispositivo è attiva la vista panoramica 2D. Trascina e ingrandisci la veduta.'
                : 'Trascina per ruotare, usa la rotella o due dita per avvicinarti.'}{' '}
              Hai un lancio gratuito al giorno per borgo.
            </p>
          </div>
        </li>
        <li>
          <b>2</b>
          <div>
            <h3>Prendi fino a 2 biglietti</h3>
            <p>
              Sgancia i 12 biglietti e toccali prima che raggiungano i tetti o la piazza. Quelli che brillano di
              più potrebbero nascondere un premio!
            </p>
          </div>
        </li>
        <li>
          <b>3</b>
          <div>
            <h3>Apri e riscatta</h3>
            <p>Non si vince sempre. Ogni lancio contiene esattamente:</p>
            <div className="odds">
              <span>
                <b>8</b> Cartoline
              </span>
              <span>
                <b>3</b> Argento
              </span>
              <span>
                <b>1</b> Oro
              </span>
            </div>
            <p>
              Se vinci, hai 4 minuti e 59 secondi per il riscatto. Ottieni un timbro per borgo e completa il
              passaporto.
            </p>
          </div>
        </li>
        <li>
          <b>4</b>
          <div>
            <h3>Invita un amico</h3>
            <p>
              Ogni conferma ti dà un lancio extra e una carica di Vista Aquila. Attivala in volo per dimezzare la
              velocità di caduta per 3 secondi.
            </p>
          </div>
        </li>
      </ol>
      <button className="btn yellow" onClick={close}>
        {active ? 'Riprendi il volo' : 'Torna al borgo'}
        <Icon name="arrow" size={20} />
      </button>
      <button className="link-btn" onClick={() => show('village')}>
        <Icon name="gift" size={19} />
        Scopri i premi di {villages[p.town].name}
      </button>
    </>
  );
}
function VillageInfo({ p, close }: DialogProps) {
  const t = villages[p.town];
  return (
    <>
      <div
        className="dialog-photo"
        style={{ backgroundImage: `linear-gradient(transparent 20%, #09213aa6),url(${art(p.town)})` }}
      >
        <p className="kicker">Monti Azzurri · Marche</p>
        <h2 id="dialog-title">{t.name}</h2>
      </div>
      <p className="body-copy">{t.intro}</p>
      <p className="landmarks">
        <Icon name="pin" size={19} />
        {t.landmarks.join(' · ')}
      </p>
      <h3 className="section-heading">Premi del borgo</h3>
      {(['silver', 'gold'] as const).map((tier) => (
        <div key={tier} className={`experience ${tier}`}>
          <div className="tier">
            <Icon name={tier === 'gold' ? 'trophy' : 'gift'} size={18} />
            {tiers[tier]}
          </div>
          <h3>{t[tier].title}</h3>
          <p>{t[tier].description}</p>
          {tier === 'gold' && <p className="venue-list">{t[tier].places.join('  ·  ')}</p>}
        </div>
      ))}
      <p className="fineprint">
        Edizione dimostrativa. Le proposte e le disponibilità non attestano accordi con le strutture. Vini
        riservati ai maggiorenni.
      </p>
      <button className="btn yellow" onClick={close}>
        Torna al borgo <Icon name="arrow" size={20} />
      </button>
    </>
  );
}
function Passport({ p, active, select, viewVouchers, erase, close }: DialogProps) {
  const earned = stamps(p);
  const tour = p.vouchers.find((v) => v.prize === 'tour');
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Heading icon="passport" title="Il tuo passaporto" kicker="Unione Montana dei Monti Azzurri">
        <p>Riscatta almeno un premio in ogni borgo per ottenere i 4 timbri del Gran Tour.</p>
      </Heading>
      <div className="passport-grid">
        {towns.map((town) => (
          <button key={town} onClick={() => select(town)} disabled={active}>
            <span className={`stamp ${earned.includes(town) ? 'stamped' : ''}`}>
              <Stamp town={town} />
            </span>
            <strong>{villages[town].name}</strong>
            <small>
              {earned.includes(town)
                ? 'Timbrato'
                : p.pending[town]
                  ? 'Da aprire'
                  : p.flights[town] !== today()
                    ? '1 lancio'
                    : 'Visitato'}
            </small>
          </button>
        ))}
      </div>
      <div className="ambassador">
        <div className="flex items-center justify-between">
          <span className="tier">
            <Icon name={tour ? 'trophy' : 'lock'} size={18} /> Super-premio finale
          </span>
          <strong>{earned.length} / 4</strong>
        </div>
        <h3>{grandTour.title}</h3>
        <p>{grandTour.description}</p>
        {tour && (
          <button className="btn yellow" onClick={() => viewVouchers([tour])}>
            Apri il super-premio
          </button>
        )}
      </div>
      <h3 className="section-heading">
        I tuoi voucher <span>({p.vouchers.length})</span>
      </h3>
      {p.vouchers.length ? (
        <ul className="voucher-list">
          {p.vouchers.map((v) => (
            <li key={v.code}>
              <button onClick={() => viewVouchers([v])}>
                <Icon name="ticket" />
                <span>
                  <b>{v.prize === 'tour' ? grandTour.title : villages[v.town].name}</b>
                  <small>{tiers[v.prize]}</small>
                </span>
                <Icon name="next" size={17} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Qui ritroverai tutti i voucher salvati su questo dispositivo.</p>
      )}
      <button className="btn navy" onClick={close}>
        Torna al borgo
      </button>
      {!active &&
        (confirm ? (
          <div className="alert-box">
            <p>Eliminare tutti i dati locali, inclusi i voucher? Questa azione non è reversibile.</p>
            <div className="pair">
              <button className="btn light" onClick={() => setConfirm(false)}>
                Annulla
              </button>
              <button className="btn danger" onClick={erase}>
                Elimina dati
              </button>
            </div>
          </div>
        ) : (
          <button className="link-btn quiet" onClick={() => setConfirm(true)}>
            Cancella i dati locali
          </button>
        ))}
    </>
  );
}

function Share({ p, grant }: DialogProps) {
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);
  const town = villages[p.town].name;
  const link = `${location.origin}${location.pathname}?borgo=${p.town}&invito=${p.invitation}`;
  const text = encodeURIComponent(
    `Ho appena sfidato l’elicottero sopra ${town}! Prova a prendere il Golden Pass in volo. Accetta il mio invito e mandami il codice di conferma: ${link}`,
  );
  return (
    <>
      <Heading icon="user" kicker="Una nuova sfida" title="Invita un amico">
        <p>Invia il tuo link. Per ogni invito confermato ottieni entrambi i bonus.</p>
      </Heading>
      <div className="bonus-strip">
        <div>
          <GoldTicket size={36} />
          <b>+1 lancio extra</b>
        </div>
        <div>
          <Wing size={32} />
          <b>Vista Aquila · 3s</b>
        </div>
      </div>
      <div className="share-field">
        <input aria-label="Link di invito" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
        <button
          onClick={async () => setStatus((await copyText(link)) ? 'Link copiato!' : 'Seleziona e copia il link.')}
          aria-label="Copia link"
        >
          <Icon name={status === 'Link copiato!' ? 'check' : 'copy'} size={19} />
          <span>{status === 'Link copiato!' ? 'Copiato' : 'Copia'}</span>
        </button>
      </div>
      {status && (
        <p role="status" className="copied-hint">
          {status}
        </p>
      )}
      <div className="pair">
        <a
          className="btn whatsapp"
          target="_blank"
          rel="noopener noreferrer"
          href={`https://wa.me/?text=${text}`}
        >
          <Icon name="whatsapp" size={21} /> WhatsApp
        </a>
        <a
          className="btn light"
          href={`mailto:?subject=${encodeURIComponent('Vola & Vinci sopra ' + town + '!')}&body=${text}`}
        >
          <Icon name="mail" size={20} /> Email
        </a>
      </div>
      <form
        className="reply-form"
        onSubmit={(e) => {
          e.preventDefault();
          const val = new FormData(e.currentTarget).get('reply');
          if (String(val).trim().toUpperCase() === replyTo(p.invitation)) grant();
          else setError(true);
        }}
      >
        <label htmlFor="reply">Codice di conferma</label>
        <p>
          Chiedi al tuo amico il codice che compare dopo aver accettato il link. Ogni link vale per una conferma.
        </p>
        <div className="reply-field">
          <input
            id="reply"
            name="reply"
            placeholder="Inserisci il codice"
            required
            autoComplete="off"
            maxLength={12}
            onChange={() => setError(false)}
          />
          <button className="btn navy">Attiva</button>
        </div>
        {error && (
          <p role="alert" className="error">
            Codice non valido per questo invito.
          </p>
        )}
      </form>
      <button className="link-btn test-btn" onClick={grant}>
        Simula Amico Iscritto (Test) <Icon name="arrow" size={17} />
      </button>
    </>
  );
}
function Friend({ p, referral, close }: DialogProps) {
  const [accepted, setAccepted] = useState(false),
    [copied, setCopied] = useState(false);
  const answer = replyTo(referral);
  return (
    <>
      <Heading
        icon="user"
        title={accepted ? 'Invito accettato!' : 'Ti hanno sfidato!'}
        kicker="Vola & Vinci sul Borgo"
      >
        <p>
          {accepted
            ? 'Trasmetti questo codice a chi ti ha invitato per sbloccare i suoi bonus.'
            : `Un amico ti aspetta sopra ${villages[p.town].name}. Accetta l’invito e sfida l’elicottero!`}
        </p>
      </Heading>
      {accepted ? (
        <>
          <div className="return-code">{answer}</div>
          <button className="btn light" onClick={async () => setCopied(await copyText(answer))}>
            <Icon name={copied ? 'check' : 'copy'} />
            {copied ? 'Codice copiato' : 'Copia codice'}
          </button>
          <button className="btn yellow" onClick={close}>
            Esplora il borgo
          </button>
        </>
      ) : (
        <button className="btn yellow" onClick={() => setAccepted(true)}>
          Accetta l’invito
        </button>
      )}
    </>
  );
}
function Bonus({ active, p, close }: DialogProps) {
  return (
    <>
      <Heading icon="check" title="Rivincita sbloccata!" kicker="Invito confermato">
        <p>
          Hai ricevuto un lancio extra e una carica di Vista Aquila. Tocca l’ala durante il volo per rallentare i
          biglietti del 50% per 3 secondi.
        </p>
      </Heading>
      <div className="bonus-strip">
        <div>
          <GoldTicket size={36} />
          <b>
            {p.bonus} {p.bonus === 1 ? 'lancio' : 'lanci'} extra
          </b>
        </div>
        <div>
          <Wing size={32} />
          <b>Vista Aquila ×{p.eagle}</b>
        </div>
      </div>
      <button className="btn yellow" onClick={close}>
        {active ? 'Riprendi il volo' : 'Torna al borgo'} <Icon name="arrow" />
      </button>
    </>
  );
}
const contents = {
  help: Help,
  village: VillageInfo,
  passport: Passport,
  invite: Share,
  bonus: Bonus,
  friend: Friend,
  result: Results,
  voucher: Certificates,
};
export function Dialogs(props: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const Content = contents[props.panel];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`game-dialog panel-${props.panel}`}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        props.close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) props.close();
      }}
    >
      <div className="dialog-sheet">
        <button className="close-modal porcelain" aria-label="Chiudi" onClick={props.close}>
          <Icon name="close" size={18} stroke={2.7} />
        </button>
        <Content {...props} />
      </div>
    </dialog>
  );
}
