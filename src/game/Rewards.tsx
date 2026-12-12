'use client';

import { useEffect, useState } from 'react';
import type { DialogProps } from './Dialogs';
import { art, grandTour, tiers, villages, type Ticket, type Town } from './borghi';
import { copyText, remaining, winning } from './storage';
import { GoldTicket, Icon, Stamp } from './Icons';

const localScenes: Record<Town, number[]> = {
  serrapetrona: [0, 4, 6, 7],
  tolentino: [1, 4],
  sanginesio: [0, 2, 5],
  sarnano: [1, 3, 6],
};
function Postcards({ cards, town }: { cards: Ticket[]; town: Town }) {
  const village = villages[town];
  const numbers = cards.flatMap((t) => (t.kind === 'card' ? [t.number] : []));
  const localScene = numbers.find((n) => localScenes[town].includes(n)) ?? numbers[1];
  return (
    <div className="postcards">
      {numbers.map((number) => {
        const [title, body] = village.cards[number];
        const photo = localScene === number ? `/art/${town}-card.jpg` : art(town);
        return (
          <article key={number} className="postcard">
            <div className="postcard-art" style={{ backgroundImage: `url(${photo})` }}>
              <span className="stamp">
                <Stamp town={town} />
              </span>
            </div>
            <div className="postcard-content">
              <div className="kicker">Cartolina · {village.name}</div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
function Retry({ show, close }: DialogProps) {
  return (
    <>
      <p className="retry-copy">Invita un amico per sbloccare subito un lancio di rivincita + Rallentatore!</p>
      <button className="btn yellow" onClick={() => show('invite')}>
        <Icon name="user" size={20} />
        Invita un amico
      </button>
      <button className="link-btn" onClick={close}>
        Torna ai borghi <Icon name="arrow" size={18} />
      </button>
    </>
  );
}

export function Results(props: DialogProps) {
  const { p, round, openCards, claim } = props;
  const [now, setNow] = useState(() => Date.now());
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!round?.expires) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [round]);
  if (!round) return null;
  const { cards, expires } = round,
    town = p.town,
    village = villages[town];
  const prizes = winning(cards),
    n = cards.length;
  const available = remaining(p, town);
  const left = Math.min(299, Math.max(0, Math.ceil((expires - now) / 1000)));
  const clock = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  if (!round.opened)
    return (
      <>
        <div className="dialog-heading">
          <p className="kicker">{village.name} · Volo concluso</p>
          <h2 id="dialog-title">{n === 2 ? 'Due prese al volo!' : 'Preso al volo!'}</h2>
          <p>{n === 2 ? 'Cosa si nasconde nei tuoi biglietti?' : 'Cosa si nasconde nel tuo biglietto?'}</p>
        </div>
        <button className="sealed" onClick={openCards} aria-label="Rivela il contenuto">
          {cards.map((_, i) => (
            <GoldTicket key={i} size={147} />
          ))}
        </button>
        <button className="btn yellow" onClick={openCards}>
          {n === 2 ? 'Apri i biglietti' : 'Apri il biglietto'} <Icon name="arrow" size={19} />
        </button>
        <p className="fineprint">Ogni lancio contiene 8 cartoline, 3 premi Argento e 1 Golden Pass VIP.</p>
      </>
    );
  if (!prizes.length)
    return (
      <>
        <div className="dialog-heading">
          <p className="kicker">{village.name} · Volo concluso</p>
          <h2 id="dialog-title">{n ? 'Ritenta il volo!' : 'Atterrati tutti!'}</h2>
          <p>
            {n
              ? `Nessun premio questa volta, ma hai sbloccato ${n === 2 ? 'due curiosità storiche' : 'una curiosità storica'} del borgo!`
              : 'Non hai preso biglietti. Al prossimo volo prova a toccarli appena sotto l’elicottero.'}
          </p>
        </div>
        <Postcards town={town} cards={cards} />
        <Retry {...props} />
      </>
    );
  if (!left || !available || failed)
    return (
      <>
        <div className="dialog-heading">
          <div className="medallion">
            <Icon name="clock" size={28} />
          </div>
          <p className="kicker">{village.name}</p>
          <h2 id="dialog-title">{!available ? 'Voucher esauriti' : 'Tempo scaduto'}</h2>
          <p>
            {!available
              ? 'I voucher di oggi per questo borgo sono terminati. Riprova domani o visita un altro borgo.'
              : 'Non hai confermato la richiesta in tempo. Prova a catturare un altro biglietto vincente!'}
          </p>
        </div>
        <Retry {...props} />
      </>
    );
  return (
    <>
      <div className="dialog-heading">
        <p className="kicker">{village.name} · Premio sbloccato</p>
        <h2 id="dialog-title">{prizes.length === 2 ? 'Doppia vincita!' : 'Hai vinto!'}</h2>
      </div>
      <div className="scarcity">
        <time>
          <Icon name="clock" size={20} />
          {clock}
        </time>
        <span>
          Solo <strong>{available} voucher</strong> rimasti oggi per questo borgo
        </span>
      </div>
      <form
        className="claim-form"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = String(data.get('name')).trim().replace(/\s+/g, ' '),
            email = String(data.get('email')).trim();
          if (name.split(' ').length < 2 || !name.split(' ').every((s) => /\p{L}/u.test(s))) {
            setError('Inserisci sia il nome che il cognome.');
            return;
          }
          if (!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)) {
            setError('Inserisci un indirizzo email valido.');
            return;
          }
          const places = prizes.map((_, i) => String(data.get(`place${i}`)));
          if (!claim(name, email, places)) setFailed(true);
        }}
      >
        {prizes.slice(0, available).map((prize, i) => {
          const offer = village[prize];
          return (
            <article className={`experience ${prize}`} key={i}>
              <div className="tier">
                <Icon name={prize === 'gold' ? 'trophy' : 'gift'} size={18} />
                {tiers[prize]}
              </div>
              <h3>{offer.title}</h3>
              <p>{offer.description}</p>
              {offer.places.length > 1 ? (
                <label>
                  Scegli la struttura
                  <select name={`place${i}`}>
                    {offer.places.map((venue) => (
                      <option key={venue}>{venue}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <input type="hidden" name={`place${i}`} value={offer.places[0]} />
              )}
            </article>
          );
        })}
        {prizes.length > available && (
          <p className="fineprint">Rimane un solo voucher: viene riservato il premio di maggior valore.</p>
        )}
        <div className="form-fields">
          <label>
            Nome e cognome
            <input
              required
              name="name"
              autoComplete="name"
              maxLength={90}
              minLength={3}
              placeholder="Es. Giulia Rossi"
            />
          </label>
          <label>
            Indirizzo email
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder="nome@esempio.it"
              maxLength={160}
            />
          </label>
        </div>
        <label className="privacy">
          <input type="checkbox" name="consent" required />
          <span>
            Acconsento al trattamento dei miei dati per il riscatto. Nome ed email restano solo su questo
            dispositivo e sono eliminabili dal Passaporto.
          </span>
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn yellow">
          <Icon name="lock" size={17} /> Blocca e Genera Voucher Ufficiale
        </button>
        <p className="fineprint">
          Simulazione locale: disponibilità e codici dimostrativi. Nessun dato viene inviato ai locali.
        </p>
      </form>
      <Postcards town={town} cards={cards} />
    </>
  );
}

export function Certificates({ viewing, show }: DialogProps) {
  const [index, setIndex] = useState(
    viewing.findIndex((v) => v.prize === 'tour') >= 0 ? viewing.findIndex((v) => v.prize === 'tour') : 0,
  );
  const [status, setStatus] = useState('');
  const v = viewing[index],
    tour = v.prize === 'tour';
  const place = villages[v.town];
  const experience = v.prize === 'tour' ? grandTour : place[v.prize];
  return (
    <>
      {viewing.length > 1 && (
        <div className="voucher-nav">
          {viewing.map((item, i) => (
            <button
              key={item.code}
              aria-pressed={index === i}
              onClick={() => {
                setIndex(i);
                setStatus('');
              }}
            >
              {item.prize === 'tour' ? 'Gran Tour' : `Voucher ${i + 1}`}
            </button>
          ))}
        </div>
      )}
      <article className={`certificate ${v.prize}`}>
        <div className="certificate-inner">
          <div className="seal">
            <Icon name={tour ? 'trophy' : 'star'} size={27} />
          </div>
          <p className="kicker">Vola & Vinci sul Borgo · Monti Azzurri</p>
          <h2 id="dialog-title">
            {tour ? 'Gran Tour Ambassador' : v.prize === 'gold' ? 'Certificato Oro' : 'Certificato Argento'}
          </h2>
          <p className="cert-tier">
            {tour
              ? 'Super-premio dei quattro borghi'
              : `${v.prize === 'gold' ? 'Golden Pass VIP' : 'Premio Esperienza'} · ${place.name}`}
          </p>
          <p className="named">Assegnato a</p>
          <strong className="recipient">{v.name}</strong>
          {!tour && <h3>{experience.title}</h3>}
          <p>{experience.description}</p>
          <strong className="cert-place">{v.place}</strong>
          <div className="promocode">
            <small>Codice promo</small>
            <strong>{v.code}</strong>
          </div>
          <small>
            Emesso il {new Date(v.issued).toLocaleDateString('it-IT')} · Copia dimostrativa, senza valore
            commerciale
          </small>
        </div>
      </article>
      <div className="pair certificate-buttons">
        <button
          className="btn light"
          onClick={async () =>
            setStatus((await copyText(v.code)) ? 'Codice copiato!' : 'Copia il codice manualmente')
          }
        >
          <Icon name={status === 'Codice copiato!' ? 'check' : 'copy'} size={19} />
          {status || 'Copia Codice Promo'}
        </button>
        <button className="btn navy" onClick={() => window.print()}>
          <Icon name="print" size={19} />
          Stampa / Salva PDF
        </button>
      </div>
      <button className="link-btn" onClick={() => show('passport')}>
        <Icon name="passport" size={21} />
        Apri il passaporto <Icon name="next" size={16} />
      </button>
    </>
  );
}
