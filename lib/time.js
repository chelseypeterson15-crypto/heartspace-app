// Session timing rules.
export const SESSION_MINUTES = 45;
export const JOIN_EARLY_MINUTES = 5;
export const TIME_SLOTS = ['08:00', '10:00', '12:30', '16:00', '18:00', '20:30'];

const MIN = 60 * 1000;

export const startOf = (b) => new Date(b.start);
export const endOf = (b) => new Date(new Date(b.start).getTime() + SESSION_MINUTES * MIN);
export const opensAt = (b) => new Date(new Date(b.start).getTime() - JOIN_EARLY_MINUTES * MIN);

export function isLive(b, now = new Date()) {
  return !b.cancelled && now >= opensAt(b) && now < endOf(b);
}

// Bookings that haven't finished yet, soonest first.
export function upcoming(bookings, now = new Date()) {
  return (bookings || [])
    .filter((b) => !b.cancelled && !b.done && endOf(b) > now)
    .sort((a, b) => new Date(a.start) - new Date(b.start));
}

export const liveBooking = (bookings, now = new Date()) => upcoming(bookings, now).find((b) => isLive(b, now)) || null;
export const nextBooking = (bookings, now = new Date()) => upcoming(bookings, now)[0] || null;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const dayName = (d) => DAYS[d.getDay()];
export const pad = (n) => String(n).padStart(2, '0');
export const clock = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const shortDate = (d) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const longDate = (d) =>
  d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export function nextSevenDays(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });
}

export function slotDate(day, time) {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
}

// A slot is free if it's more than 10 minutes away and not already booked.
export function freeSlots(day, bookings, now = new Date()) {
  return TIME_SLOTS.filter((t) => {
    const d = slotDate(day, t);
    if (d.getTime() - now.getTime() < 10 * MIN) return false;
    return !(bookings || []).some((b) => !b.cancelled && new Date(b.start).getTime() === d.getTime());
  });
}

export function countdown(target, now = new Date()) {
  let ms = Math.max(0, target - now);
  const days = Math.floor(ms / (24 * 60 * MIN));
  ms -= days * 24 * 60 * MIN;
  const hrs = Math.floor(ms / (60 * MIN));
  ms -= hrs * 60 * MIN;
  const mins = Math.ceil(ms / MIN);
  return { days, hrs, mins };
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
