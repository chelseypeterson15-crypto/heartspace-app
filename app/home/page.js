'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useStore, todayKey } from '@/lib/store';
import { Avatar, MoodFace, Nav, useRequireLogin } from '@/components/ui';
import { MOODS, promptOfTheDay } from '@/lib/config';
import { nextBooking, isLive, opensAt, shortDate, clock, greeting, longDate } from '@/lib/time';

// Screen 5 · Home
export default function Home() {
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  if (!ok) return null;

  const today = todayKey(now);
  const mood = data.moods[today];
  const next = nextBooking(data.bookings, now);
  const live = next && isLive(next, now);

  return (
    <>
      <main className="page">
        <div className="row between">
          <div>
            <div className="small muted"><span className="brand">Heartspace</span> · {longDate(now)}</div>
            <h1 style={{ fontSize: 28, marginTop: 4 }}>{greeting(now)}, {data.user.name}</h1>
          </div>
          <Link href="/account" aria-label="Account" className="avatar" style={{ width: 44, height: 44, fontSize: 17 }}>
            {data.user.name[0]?.toUpperCase()}
          </Link>
        </div>

        <section className="card">
          <h2>How are you feeling today?</h2>
          <div className="row between" style={{ marginTop: 12 }} role="radiogroup" aria-label="Today's mood">
            {MOODS.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={mood === m.id} className={`mood${mood === m.id ? ' on' : ''}`}
                onClick={() => save((s) => ({ ...s, moods: { ...s.moods, [today]: m.id } }))}>
                <MoodFace mood={m.id} />
                {m.label}
              </button>
            ))}
          </div>
          {mood && <p className="small" style={{ margin: '10px 0 0', color: 'var(--blue)', fontWeight: 600 }}>Thanks for checking in. It's saved to your progress.</p>}
        </section>

        {next ? (
          <section className="card blue stack">
            <div className="row">
              <Avatar size={36} />
              <span className="small" style={{ opacity: 0.92 }}>Your next session with Nia</span>
            </div>
            <div style={{ fontFamily: 'var(--heading)', fontSize: 22, fontWeight: 600 }}>
              {shortDate(new Date(next.start))} · {clock(new Date(next.start))}
            </div>
            <div style={{ fontSize: 14, opacity: 0.9 }}>Topic: {next.topic}</div>
            <div className="row">
              <Link href={live ? '/session/live' : '/session'} className="btn small grow" style={{ background: '#fff', color: 'var(--blue)', minHeight: 44 }}>
                {live ? 'Join now' : `Opens ${clock(opensAt(next))}`}
              </Link>
              <Link href="/account#sessions" className="btn small grow" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.5)', minHeight: 44 }}>Manage</Link>
            </div>
          </section>
        ) : (
          <section className="card blue stack">
            <div className="row"><Avatar size={36} /><span className="small">No session booked yet</span></div>
            <div style={{ fontFamily: 'var(--heading)', fontSize: 20, fontWeight: 600 }}>Make time for yourself</div>
            <Link href="/book" className="btn small" style={{ background: '#fff', color: 'var(--blue)', minHeight: 44 }}>Book a session with Nia</Link>
          </section>
        )}

        <section className="card aqua stack" style={{ gap: 8 }}>
          <span className="label-caps" style={{ color: 'var(--aqua-text)' }}>Today's reflection</span>
          <div style={{ fontFamily: 'var(--heading)', fontSize: 17, fontWeight: 500, lineHeight: 1.35 }}>{promptOfTheDay(now)}</div>
          <Link href="/journal" style={{ fontSize: 14, fontWeight: 600, color: 'var(--aqua-text)' }}>Write in journal →</Link>
        </section>

        <section>
          <div className="row between" style={{ marginBottom: 10 }}>
            <h2>Quick calm tools</h2>
            <span className="tiny muted">Open anytime</span>
          </div>
          <div className="grid-2">
            <Link href="/calm?tool=breathing" className="tile">Box breathing</Link>
            <Link href="/calm?tool=grounding" className="tile">5-4-3-2-1 grounding</Link>
            <Link href="/journal" className="tile">Journal</Link>
            <Link href="/book" className="tile">Book a session</Link>
          </div>
        </section>
      </main>
      <Nav />
    </>
  );
}
