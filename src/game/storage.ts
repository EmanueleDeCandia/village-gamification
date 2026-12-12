import { type Town, type Ticket, type Prize, isTown, towns, villages } from './borghi';

export type Voucher = {
  code: string;
  town: Town;
  prize: Prize | 'tour';
  place: string;
  name: string;
  email: string;
  issued: number;
  consent: true;
};
export type Round = { cards: Ticket[]; opened: boolean; expires: number };
export type Progress = {
  town: Town;
  flights: Partial<Record<Town, string>>;
  pending: Partial<Record<Town, Round>>;
  vouchers: Voucher[];
  bonus: number;
  eagle: number;
  invitation: string;
  sound: boolean;
};
const storageKey = 'vola-vinci.monti-azzurri.v1';
export const blank: Progress = {
  town: 'serrapetrona',
  flights: {},
  pending: {},
  vouchers: [],
  bonus: 0,
  eagle: 0,
  invitation: '',
  sound: false,
};
const randomCode = (length: number) =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(length)),
    (c) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[c % 32],
  ).join('');
export function fresh(): Progress {
  return { ...blank, invitation: randomCode(12) };
}

export function today(time = Date.now()): string {
  const at = new Date(time);
  return `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}`;
}
export function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const s = JSON.parse(raw);
      if (
        s &&
        isTown(s.town) &&
        /^[A-Z0-9]{12}$/.test(s.invitation) &&
        Array.isArray(s.vouchers) &&
        s.pending &&
        s.flights
      )
        return { ...blank, ...s };
    }
  } catch {
    /* Private browsing may disallow persistent storage. */
  }
  return fresh();
}
export function saveProgress(state: Progress) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function stamps(p: Progress) {
  return towns.filter((t) => p.vouchers.some((v) => v.prize !== 'tour' && v.town === t));
}
export function remaining(p: Progress, town: Town) {
  const day = today();
  return Math.max(
    0,
    9 - p.vouchers.filter((v) => v.town === town && v.prize !== 'tour' && today(v.issued) === day).length,
  );
}
export function winning(cards: Ticket[]): Prize[] {
  return cards.flatMap((t) => (t.kind === 'card' ? [] : [t.kind])).sort();
}
export function ticketCode(town: Town, prize: Prize | 'tour') {
  const tag = prize === 'tour' ? 'TOUR' : `${villages[town].prefix}-${prize === 'gold' ? 'VIP' : 'ARG'}`;
  return `BORGO-${tag}-${randomCode(10)}`;
}
// A single-use, offline reply for the current invitation, not an authentication token.
export function replyTo(invitation: string) {
  let n = 19;
  for (const ch of invitation) n = Math.imul(33, n) ^ ch.charCodeAt(0);
  return (n >>> 0).toString(36).toUpperCase().padStart(7, '0');
}
export function credit(p: Progress): Progress {
  return { ...p, bonus: p.bonus + 1, eagle: p.eagle + 1, invitation: randomCode(12) };
}
export function register(p: Progress, name: string, email: string, places: string[]): Voucher[] {
  const round = p.pending[p.town];
  if (!round || !round.opened || round.expires <= Date.now()) return [];
  const issued = Date.now(),
    town = p.town;
  const vouchers = winning(round.cards)
    .slice(0, remaining(p, town))
    .map(
      (prize, i): Voucher => ({
        name,
        email,
        issued,
        consent: true,
        prize,
        town,
        code: ticketCode(town, prize),
        place: villages[town][prize].places.includes(places[i]) ? places[i] : villages[town][prize].places[0],
      }),
    );
  const all = [...p.vouchers, ...vouchers];
  if (
    vouchers.length &&
    !all.some((v) => v.prize === 'tour') &&
    stamps({ ...p, vouchers: all }).length === towns.length
  ) {
    vouchers.push({
      town,
      issued,
      consent: true,
      prize: 'tour',
      name,
      email,
      place: 'Monti Azzurri · Marche',
      code: ticketCode(town, 'tour'),
    });
  }
  return vouchers;
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
    (document.querySelector('dialog[open]') ?? document.body).appendChild(input);
    try {
      input.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      input.remove();
    }
  }
}
