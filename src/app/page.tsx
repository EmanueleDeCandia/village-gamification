'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import FlightScene, { type FlightApi } from '@/game/FlightScene';
import { deal, isTown, towns, villages, art, type Town, type Ticket } from '@/game/borghi';
import {
  blank,
  credit,
  fresh,
  readProgress,
  register,
  remaining,
  saveProgress,
  stamps,
  today,
  winning,
  type Progress,
  type Voucher,
} from '@/game/storage';
import { Wordmark, Icon, Stamp, GoldTicket, Wing } from '@/game/Icons';
import { Dialogs, type Panel } from '@/game/Dialogs';

type Effect = 'click' | 'flight' | 'catch' | 'win' | 'power';
const tunes: Record<Effect, number[]> = {
  click: [640],
  flight: [349, 440, 523, 698],
  catch: [880, 1174],
  win: [523, 659, 784, 1046, 1318],
  power: [784, 587, 392],
};

export default function HomePage() {
  const flight = useRef<FlightApi | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const [p, setProgress] = useState<Progress>(blank);
  const progress = useRef<Progress>(blank);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [active, setActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [count, setCount] = useState(0);
  const [catchPoint, setCatchPoint] = useState<{ x: number; y: number } | null>(null);
  const [message, setMessage] = useState('');
  const [viewing, setViewing] = useState<Voucher[]>([]);
  const [referral, setReferral] = useState('');
  const [day, setDay] = useState('');
  const [saved, setSaved] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const back = useRef<Panel | null>(null);

  const update = useCallback((next: Progress) => {
    progress.current = next;
    setSaved(saveProgress(next));
    setProgress(next);
  }, []);
  const note = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), 2950);
  }, []);
  const play = useCallback((effect: Effect) => {
    if (!progress.current.sound || !window.AudioContext) return;
    try {
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === 'suspended') void ctx.resume();
      tunes[effect].forEach((f, i) => {
        const t = ctx.currentTime + 0.083 * i,
          osc = ctx.createOscillator(),
          gain = ctx.createGain();
        osc.frequency.value = f;
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.086, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.254);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    } catch {
      /* audio is optional */
    }
  }, []);

  useEffect(() => {
    const init = requestAnimationFrame(() => {
      const state = readProgress();
      const query = new URLSearchParams(location.search),
        invited = query.get('invito'),
        town = query.get('borgo');
      if (isTown(town)) state.town = town;
      if (invited && /^[A-Z0-9]{12}$/.test(invited)) {
        setReferral(invited);
        setPanel('friend');
      }
      if (invited || town) history.replaceState(null, '', location.pathname);
      update(state);
      setLoaded(true);
      setDay(today());
    });
    const midnight = setInterval(() => setDay(today()), 15000);
    return () => {
      cancelAnimationFrame(init);
      clearInterval(midnight);
      if (timer.current) clearTimeout(timer.current);
      void audio.current?.close();
      audio.current = null;
    };
  }, [update]);

  const town = p.town,
    selected = villages[town],
    badges = stamps(p),
    round = p.pending[town];
  const noPrizeLeft = remaining(p, town) === 0;
  const free = day !== p.flights[town];
  const canPlay = free || p.bonus > 0;
  const handleReady = useCallback((isFallback: boolean) => {
    setPrepared(true);
    setFallback(isFallback);
  }, []);
  const show = (next: Panel) => {
    play('click');
    back.current = next === 'invite' && panel === 'result' ? 'result' : null;
    setPanel(next);
  };
  const dismissRound = () => {
    const state = progress.current;
    const pending = { ...state.pending };
    delete pending[state.town];
    update({ ...state, pending });
    setCount(0);
  };
  const close = () => {
    if (panel === 'result' && round?.opened && (noPrizeLeft || !round.expires || Date.now() >= round.expires))
      dismissRound();
    setPanel(back.current);
    back.current = null;
    if (!active) setCount(0);
  };
  const select = (next: Town) => {
    if (active) return;
    if (next === town) {
      if (panel) setPanel(null);
      else show('village');
      return;
    }
    play('click');
    setPrepared(false);
    setMessage('');
    setCount(0);
    setPanel(null);
    back.current = null;
    update({ ...progress.current, town: next });
  };
  const launch = () => {
    if (!loaded || !prepared || active) return;
    if (round) {
      show('result');
      return;
    }
    if (!canPlay) {
      show('invite');
      return;
    }
    if (!flight.current?.launch(deal())) return;
    play('flight');
    setCount(0);
    setCatchPoint(null);
    setActive(true);
    setMessage('');
    setDay(today());
    update({ ...p, flights: { ...p.flights, [town]: today() }, bonus: p.bonus - (free ? 0 : 1) });
  };
  const catchTicket = (point: { x: number; y: number }) => {
    play('catch');
    setCatchPoint(point);
    setCount((c) => Math.min(2, c + 1));
  };
  const finish = (cards: Ticket[]) => {
    const state = progress.current;
    update({
      ...state,
      pending: { ...state.pending, [state.town]: { cards, opened: cards.length === 0, expires: 0 } },
    });
    setActive(false);
    setPanel('result');
    setSeconds(0);
    setMessage('');
  };
  const eagle = () => {
    if (!p.eagle) {
      show('invite');
      return;
    }
    if (!active) {
      note('Vista Aquila pronta! Attivala durante il lancio.');
      return;
    }
    if (flight.current?.slow()) {
      play('power');
      update({ ...p, eagle: p.eagle - 1 });
    }
  };
  const openCards = () => {
    if (!round || round.opened) return;
    const won = winning(round.cards).length > 0;
    play(won ? 'win' : 'click');
    update({
      ...p,
      pending: { ...p.pending, [town]: { ...round, opened: true, expires: won ? Date.now() + 299000 : 0 } },
    });
  };
  const viewVouchers = (v: Voucher[]) => {
    setViewing(v);
    setPanel('voucher');
  };
  const claim = (name: string, email: string, places: string[]) => {
    const vouchers = register(progress.current, name, email, places);
    if (!vouchers.length) return false;
    play('win');
    const pending = { ...p.pending };
    delete pending[town];
    update({ ...p, pending, vouchers: [...vouchers, ...p.vouchers] });
    viewVouchers(vouchers);
    setCount(0);
    return true;
  };
  const grant = () => {
    const next = credit(progress.current);
    if (round?.opened && (noPrizeLeft || !round.expires || round.expires <= Date.now())) {
      next.pending = { ...next.pending };
      delete next.pending[town];
    }
    play('win');
    update(next);
    back.current = null;
    setPanel('bonus');
  };
  const erase = () => {
    if (active) return;
    update({ ...fresh(), town });
    setPanel(null);
    setViewing([]);
    setCount(0);
    note('Dati locali eliminati.');
  };
  const actionLabel = round
    ? round.opened
      ? 'Rivedi il risultato'
      : round.cards.length > 1
        ? 'Apri i tuoi biglietti'
        : 'Apri il biglietto'
    : !canPlay
      ? 'Invita un amico per rilanciare'
      : 'Sgancia 12 Biglietti sul Borgo';

  return (
    <main
      className={`game relative isolate w-full overflow-hidden select-none ${active ? 'playing' : ''} ${seconds ? 'slow-time' : ''} ${!prepared ? 'warming' : ''}`}
    >
      {loaded ? (
        <FlightScene
          api={flight}
          town={town}
          paused={!!panel}
          ready={handleReady}
          caught={catchTicket}
          finish={finish}
          seconds={setSeconds}
        />
      ) : (
        <div className="viewport">
          <div className="sky" />
          <div className="village-rest" style={{ backgroundImage: 'url(/art/serrapetrona-view.webp)' }} />
        </div>
      )}
      <div className="screen-vignette" />
      {active && catchPoint && (
        <div
          className="capture-flash"
          aria-hidden="true"
          style={{ left: catchPoint.x, top: catchPoint.y }}
          onAnimationEnd={() => setCatchPoint(null)}
        >
          <Icon name="star" size={16} /> +1
        </div>
      )}
      <header className="topbar">
        <Wordmark />
        <button
          type="button"
          className="porcelain passport"
          onClick={() => show('passport')}
          aria-label={`Passaporto dei 4 borghi, ${badges.length} timbri su 4`}
        >
          <span className="passport-label">
            <Icon name="passport" size={25} />
            <span>Passaporto</span>
          </span>
          <span className="stamps">
            {towns.map((id) => (
              <span
                className={`stamp ${badges.includes(id) ? 'stamped' : ''}`}
                title={`${villages[id].name}${badges.includes(id) ? ' · Timbrato' : ''}`}
                key={id}
              >
                <Stamp town={id} />
              </span>
            ))}
          </span>
        </button>
        <div className="top-actions flex items-center">
          <button
            type="button"
            className="porcelain invite"
            onClick={() => show('invite')}
            aria-label="Invita un amico"
          >
            <Icon name="user" size={23} />
            <span>Invita un amico</span>
            {p.bonus > 0 && <b className="bonus-number">+{p.bonus}</b>}
          </button>
          <button
            type="button"
            className="porcelain circle"
            onClick={() => {
              update({ ...p, sound: !p.sound });
              play('click');
            }}
            aria-label={p.sound ? 'Disattiva audio' : 'Attiva audio'}
            title={p.sound ? 'Disattiva audio' : 'Attiva audio'}
            aria-pressed={p.sound}
          >
            <Icon name={p.sound ? 'sound' : 'mute'} size={23} />
          </button>
          <button
            type="button"
            className="porcelain circle"
            onClick={() => show('help')}
            aria-label="Come si gioca"
            title="Come si gioca"
          >
            <Icon name="help" size={24} />
          </button>
        </div>
      </header>

      <section className="location" key={town}>
        <p>
          <Icon name="pin" size={17} />
          <span>Monti Azzurri</span>
          <i />
          Marche
        </p>
        <button
          type="button"
          onClick={() => show('village')}
          aria-label={`Scopri ${selected.name} e i premi in palio`}
        >
          <span>{selected.name}</span>
          <Icon name="info" size={25} />
        </button>
      </section>

      <div className="camera-controls" role="group" aria-label="Controlli visuale">
        <div className="glass zoom">
          <button type="button" onClick={() => flight.current?.view('in')} aria-label="Avvicina" title="Avvicina">
            <Icon name="plus" size={24} />
          </button>
          <button
            type="button"
            onClick={() => flight.current?.view('out')}
            aria-label="Allontana"
            title="Allontana"
          >
            <Icon name="minus" size={24} />
          </button>
        </div>
        <button
          type="button"
          className="glass center-camera"
          onClick={() => flight.current?.view('reset')}
          aria-label="Ripristina visuale"
          title="Ripristina visuale"
        >
          <Icon name="home" size={24} />
        </button>
      </div>

      <div className="status-group">
        <div
          className="glass status-count"
          role="status"
          aria-live="polite"
          aria-label={`Biglietti presi: ${count} su 2`}
        >
          <GoldTicket size={33} />
          <span>
            Biglietti presi<span className="count-colon">:</span>
          </span>
          <b key={count}>
            {count} <span>/</span> 2
          </b>
        </div>
        <button
          type="button"
          className={`glass eagle ${p.eagle ? 'primed' : ''}`}
          onClick={eagle}
          disabled={seconds > 0}
          aria-label={`Vista Aquila · Rallentatore 3s${p.eagle ? '' : ' · Sblocca con un invito'}`}
        >
          <Wing size={31} />
          <span>Vista Aquila</span>
          <b>{seconds || 3}s</b>
          {!seconds && (p.eagle ? <span className="charge">×{p.eagle}</span> : <Icon name="lock" size={17} />)}
        </button>
      </div>

      <section className="bottom-dock">
        <div className="launch-area" aria-live="polite">
          {active ? (
            <div className="flight-instruction glass">
              <span className="live-dot" />
              {seconds ? `Vista Aquila · ${seconds}s` : 'Tocca i biglietti in volo!'}
            </div>
          ) : (
            <>
              <button type="button" className="launch" disabled={!prepared} onClick={launch}>
                <span className="button-flare" />
                <Icon name={!canPlay && !round ? 'user' : 'ticket'} size={31} stroke={2.1} />
                <span>{actionLabel}</span>
              </button>
              <p>
                {round?.expires
                  ? 'Riapri il premio per controllare il tempo rimasto.'
                  : round
                    ? 'Scopri cosa hai raccolto in volo.'
                    : !canPlay
                      ? 'Oppure scegli un altro borgo per continuare.'
                      : !free
                        ? 'Usa un lancio extra e cattura fino a 2 biglietti!'
                        : 'Prendine 2 al volo prima che tocchino i tetti!'}
              </p>
            </>
          )}
        </div>
        <nav className="destinations" aria-label="Scegli il borgo">
          {towns.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => select(id)}
              aria-pressed={town === id}
              className="destination"
              disabled={active}
            >
              <span className="dest-art" style={{ backgroundImage: `url(${art(id)})` }} />
              <span className="dest-name">{villages[id].name}</span>
              {town === id && (
                <span className="selection">
                  <Icon name="check" size={17} />
                </span>
              )}
              {badges.includes(id) && (
                <span className="earned">
                  <Icon name="star" size={15} />
                </span>
              )}
            </button>
          ))}
        </nav>
      </section>
      {(message || !saved) && (
        <p role="status" className="snack glass">
          {message || 'Memoria locale non disponibile: progressi solo in questa scheda.'}
        </p>
      )}
      {panel && (
        <Dialogs
          key={panel}
          {...{
            panel,
            show,
            close,
            p,
            active,
            select,
            round,
            openCards,
            viewing,
            viewVouchers,
            claim,
            grant,
            erase,
            referral,
            fallback,
          }}
        />
      )}
    </main>
  );
}
