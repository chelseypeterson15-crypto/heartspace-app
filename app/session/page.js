'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore, newId } from '@/lib/store';
import { Avatar, CrisisBox, Nav, useRequireLogin } from '@/components/ui';
import { nextBooking, isLive, opensAt, shortDate, clock, countdown, SESSION_MINUTES } from '@/lib/time';

// Screens 8 & 14 · Session tab (chat only opens at your booked time)
export default function SessionTab() {
  const router = useRouter();
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  if (!ok) return null;

  const next = nextBooking(data.bookings, now);
  const live = next && isLive(next, now);
  const c = next ? countdown(opensAt(next), now) : null;

  // For testing only: books a session that starts right now.
  function startDemo() {
    const b = { id: newId(), start: new Date().toISOString(), topic: data.user.topics?.[0] || 'Just want to talk', demo: true };
    save((s) => ({ ...s, bookings: [...s.bookings, b] }));
    router.push('/session/live');
  }

  return (
    <>
      <main className="page" style={{ gap: 12 }}>
        <h1>Session</h1>

        <section className="card stack center" style={{ padding: '20px 18px' }}>
          {!next && (
            <>
              <Avatar size={72} />
              <h2 style={{ fontSize: 20 }}>You haven't booked a session yet</h2>
              <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>
                A session is time just for you. Nia gives you her full attention for {SESSION_MINUTES} minutes.
              </p>
              <Link href="/book" className="btn" style={{ width: '100%' }}>Book my first session with Nia</Link>
            </>
          )}
          {next && live && (
            <>
              <Avatar size={72} online />
              <h2 style={{ fontSize: 20 }}>Your session is open</h2>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>{next.topic} · until {clock(new Date(new Date(next.start).getTime() + SESSION_MINUTES * 60000))}</p>
              <Link href="/session/live" className="btn" style={{ width: '100%' }}>Join Nia now</Link>
            </>
          )}
          {next && !live && (
            <>
              <Avatar size={72} locked />
              <h2 style={{ fontSize: 20 }}>Your chat with Nia opens at your appointment</h2>
              <div style={{ width: '100%', background: 'var(--bg)', borderRadius: 16, padding: 12 }}>
                <div className="tiny muted">Next session</div>
                <div style={{ fontFamily: 'var(--heading)', fontSize: 20, fontWeight: 600, marginTop: 2 }}>
                  {shortDate(new Date(next.start))} · {clock(new Date(next.start))}
                </div>
                <div className="row" style={{ justifyContent: 'center', marginTop: 8, gap: 8 }} aria-label="Time until it opens">
                  {[['days', c.days], ['hrs', c.hrs], ['min', c.mins]].map(([l, v]) => (
                    <div key={l} style={{ background: '#fff', borderRadius: 10, padding: '6px 10px' }}>
                      <span style={{ fontFamily: 'var(--heading)', fontWeight: 600, fontSize: 18 }}>{v}</span> <span className="tiny muted">{l}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button type="button" className="btn" style={{ width: '100%' }} disabled>Join opens 5 min before</button>
              <Link href="/book" className="small" style={{ fontWeight: 600 }}>Book another time</Link>
            </>
          )}
        </section>

        {!next && (
          <section className="card stack">
            <h2 style={{ fontSize: 16 }}>How a session works</h2>
            {[
              ['Pick a time that suits you', 'Your chat with Nia opens 5 min before.'],
              [`Talk with Nia for ${SESSION_MINUTES} minutes`, 'Share what’s on your mind, at your pace.'],
              ['Get your summary', 'Key points and small things to practise.'],
            ].map(([a, b], i) => (
              <div key={a} className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <span className="avatar" style={{ width: 28, height: 28, fontSize: 14 }}>{i + 1}</span>
                <div><div style={{ fontWeight: 600, fontSize: 14 }}>{a}</div><div className="small muted">{b}</div></div>
              </div>
            ))}
          </section>
        )}

        <section>
          <div className="row between" style={{ marginBottom: 8 }}>
            <h2>Open anytime</h2><span className="tiny muted">No booking needed</span>
          </div>
          <div className="grid-2">
            <Link href="/calm?tool=breathing" className="tile">Box breathing</Link>
            <Link href="/calm?tool=grounding" className="tile">5-4-3-2-1 grounding</Link>
            <Link href="/journal" className="tile" style={{ background: 'var(--aqua)' }}>Journal &amp; notes for Nia</Link>
            <Link href="/progress" className="tile" style={{ background: 'var(--sky)' }}>My progress</Link>
          </div>
        </section>

        <CrisisBox />

        {!live && (
          <button type="button" className="link-btn center" style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500, textDecoration: 'underline' }} onClick={startDemo}>
            Testing the app? Start a demo session now
          </button>
        )}
      </main>
      <Nav />
    </>
  );
}
