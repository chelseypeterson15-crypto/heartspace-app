'use client';

// Everything the app remembers is saved in this browser (localStorage).
// This is fine for a prototype. For real users you'd swap this for a
// proper database and login service (see README).

import { useEffect, useState } from 'react';

const KEY = 'heartspace:v1';

const BLANK = {
  user: null,          // { name, email, passHash, ageGroup, gender, topics, tone, goals, joined }
  loggedIn: false,
  bookings: [],        // { id, start (ISO), topic, cancelled }
  moods: {},           // { 'YYYY-MM-DD': 'rough' | 'low' | 'okay' | 'good' | 'great' }
  sessions: {},        // bookingId -> { messages, moodBefore, moodAfter, summary, practiceDone, endedAt }
  journal: [],         // { id, date, prompt, text, mood, shared }
  settings: { remind: true, checkin: true, lock: false },
};

export function readStore() {
  if (typeof window === 'undefined') return { ...BLANK };
  try {
    return { ...BLANK, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...BLANK };
  }
}

const listeners = new Set();

export function saveStore(update) {
  const current = readStore();
  const next = typeof update === 'function' ? update(current) : { ...current, ...update };
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((fn) => fn(next));
  return next;
}

export function clearStore() {
  localStorage.removeItem(KEY);
  listeners.forEach((fn) => fn({ ...BLANK }));
}

// React hook: returns [data, save]. data is null until the page has loaded
// in the browser, so pages can show nothing for that first instant.
export function useStore() {
  const [data, setData] = useState(null);
  useEffect(() => {
    setData(readStore());
    const fn = (next) => setData(next);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return [data, saveStore];
}

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Passwords are never saved as plain text, only as a SHA-256 fingerprint.
export async function hashPassword(email, password) {
  const bytes = new TextEncoder().encode(`${email.trim().toLowerCase()}::${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
