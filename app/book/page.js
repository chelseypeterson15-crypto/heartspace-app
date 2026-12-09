'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useStore, newId } from '@/lib/store';
import { Avatar, Nav, useRequireLogin } from '@/components/ui';
import { TOPICS } from '@/lib/config';
import { nextSevenDays, freeSlots, slotDate, dayName, shortDate, clock, SESSION_MINUTES } from '@/lib/time';

// Screens 6 & 7 · Book a session + Booking confirmed
export default function Book() {
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  const days = useMemo(() => nextSevenDays(), []);
  const [dayIdx, setDayIdx] = useState(0);
  const [time, setTime] = useState(null);
  const [topic, setTopic] = useState(null);
  const [booked, setBooked] = useState(null);

  const slots = data ? freeSlots(days[dayIdx], data.bookings) : [];
  useEffect(() => {
    if (data && (!time || !slots.includes(time))) setTime(slots[0] || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayIdx, data]);
  useEffect(() => {
    if (data && !topic) setTopic(data.user?.topics?.[0] || 'Just want to talk');
  }, [data, topic]);

  if (!ok) return null;
  const sessionsTogether = Object.values(data.sessions).filter((s) => s.endedAt).length;

  function confirm() {
    const start = slotDate(days[dayIdx], time);
    const booking = { id: newId(), start: start.toISOString(), topic };
    save((s) => ({ ...s, bookings: [...s.bookings, booking] }));
    setBooked(booking);
  }

  return (
    <>
      <main className="page" style={{ gap: 12 }}>
        <h1>Book time with Nia</h1>

        <div className="card row" style={{ padding: 14, gap: 12 }}>
          <Avatar size={56} online />
          <div className="grow">
            <div style={{ fontFamily: 'var(--heading)', fontSize: 17, fontWeight: 600 }}>Nia</div>
            <div className="tiny muted">Your AI therapist · {data.user.tone.toLowerCase()}</div>
            <div className="tiny muted">{sessionsTogether ? `${sessionsTogether} session${sessionsTogether > 1 ? 's' : ''} together` : 'Your first session together'}</div>
          </div>
          <Link href="/account" className="tiny" style={{ fontWeight: 600 }}>Change</Link>
        </div>

        <div className="bubble nia sky">
          Hi {data.user.name}. I've kept a few times open for you this week. Pick whatever feels right – there's no wrong time to talk.
        </div>

        <section>
          <h2 style={{ fontSize: 15, marginBottom: 8 }}>This week</h2>
          <div className="row" style={{ gap: 6 }}>
            {days.map((d, i) => {
              const full = freeSlots(d, data.bookings).length === 0;
              return (
                <button key={i} type="button" className={`day${i === dayIdx ? ' on' : ''}`} disabled={full} onClick={() => setDayIdx(i)} aria-pressed={i === dayIdx}>
                  <span style={{ fontSize: 11 }}>{dayName(d)}</span>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>{d.getDate()}</span>
                  <span style={{ fontSize: 9 }}>{full ? 'Full' : i === 0 ? 'Today' : ''}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: 15, marginBottom: 8 }}>Nia is free on {shortDate(days[dayIdx])}</h2>
          <div className="row wrap" style={{ gap: 8 }}>
            {slots.length === 0 && <span className="small muted">No times left this day. Try another day.</span>}
            {slots.map((t) => (
              <button key={t} type="button" className={`chip solid${time === t ? ' on' : ''}`} aria-pressed={time === t} onClick={() => setTime(t)}>{t}</button>
            ))}
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: 15, marginBottom: 8 }}>What's on your mind? <span className="small muted" style={{ fontFamily: 'var(--body)', fontWeight: 400 }}>(optional)</span></h2>
          <div className="row wrap" style={{ gap: 8 }}>
            {TOPICS.map((t) => (
              <button key={t} type="button" className={`chip solid${topic === t ? ' on' : ''}`} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>
            ))}
          </div>
        </section>

        <button type="button" className="btn" disabled={!time} onClick={confirm}>
          {time ? `Book with Nia · ${shortDate(days[dayIdx])}, ${time}` : 'Pick a time'}
        </button>
      </main>

      {booked && (
        <div className="sheet-bg" role="dialog" aria-modal="true" aria-labelledby="booked-title">
          <div className="sheet">
            <Avatar size={72} />
            <h2 id="booked-title" style={{ fontSize: 22 }}>You're all set, {data.user.name}</h2>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--blue)' }}>
              {shortDate(new Date(booked.start))} · {clock(new Date(booked.start))} · {SESSION_MINUTES} min
            </div>
            <div className="bubble" style={{ maxWidth: 'none', background: 'var(--bg)', borderRadius: 16, fontStyle: 'italic', textAlign: 'left' }}>
              "I'm really glad you made time for yourself. Your chat with me opens 5 minutes before. See you soon." – Nia
            </div>
            <div className="row" style={{ width: '100%', marginTop: 4 }}>
              <button type="button" className="btn outline grow" onClick={() => {
                save((s) => ({ ...s, bookings: s.bookings.filter((b) => b.id !== booked.id) }));
                setBooked(null);
              }}>Change time</button>
              <Link href="/home" className="btn grow">Done</Link>
            </div>
          </div>
        </div>
      )}
      <Nav />
    </>
  );
}
