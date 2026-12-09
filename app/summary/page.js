'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useStore, newId } from '@/lib/store';
import { Avatar, useRequireLogin } from '@/components/ui';
import { shortDate, clock, slotDate, SESSION_MINUTES, TIME_SLOTS } from '@/lib/time';

// Screen 10 · Session summary
function SummaryView() {
  const router = useRouter();
  const id = useSearchParams().get('id');
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  if (!ok) return null;

  const ended = Object.entries(data.sessions).filter(([, s]) => s.endedAt).sort((a, b) => b[1].endedAt.localeCompare(a[1].endedAt));
  const entry = ended.find(([k]) => k === id) || ended[0];
  if (!entry) {
    return (
      <main className="page no-nav">
        <h1>No summaries yet</h1>
        <p className="muted">After your first session with Nia, your summary appears here.</p>
        <Link href="/book" className="btn">Book a session</Link>
      </main>
    );
  }
  const [sid, s] = entry;
  const sum = s.summary || { points: [], practice: [], note: '' };
  const number = ended.length - ended.findIndex(([k]) => k === sid);

  // Suggest the same time next week.
  const nextWeek = new Date(s.start);
  nextWeek.setDate(nextWeek.getDate() + 7);
  if (!TIME_SLOTS.includes(clock(nextWeek))) nextWeek.setHours(18, 0, 0, 0); // keep to normal booking times
  const taken = data.bookings.some((b) => !b.cancelled && new Date(b.start).getTime() === nextWeek.getTime());

  const toggle = (i) => save((st) => ({
    ...st,
    sessions: { ...st.sessions, [sid]: { ...st.sessions[sid], practiceDone: { ...(st.sessions[sid].practiceDone || {}), [i]: !st.sessions[sid].practiceDone?.[i] } } },
  }));

  function saveToJournal() {
    const text = `Session with Nia – ${s.topic}\n\n${sum.points.map((p) => `• ${p}`).join('\n')}\n\nTo practise:\n${sum.practice.map((p) => `• ${p}`).join('\n')}`;
    save((st) => ({ ...st, journal: [{ id: newId(), date: new Date().toISOString(), prompt: 'Session summary', text, mood: null, shared: false }, ...st.journal] }));
    router.push('/journal');
  }

  return (
    <main className="page no-nav" style={{ paddingTop: 52, gap: 14 }}>
      <div>
        <div className="small muted">Session {number} with Nia · {SESSION_MINUTES} min · {s.topic}</div>
        <h1 style={{ marginTop: 4 }}>Nice work today, {data.user.name}</h1>
        {sum.note && <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.4, fontStyle: 'italic' }}>"{sum.note}" – Nia</p>}
      </div>

      {s.moodBefore != null && s.moodAfter != null && (
        <div className="card row" style={{ justifyContent: 'space-around' }}>
          <div className="center"><div className="tiny muted">Mood before</div><div style={{ fontFamily: 'var(--heading)', fontSize: 26, fontWeight: 600, color: '#A2565F' }}>{s.moodBefore}/10</div></div>
          <span aria-hidden="true" style={{ fontSize: 22, color: 'var(--muted)' }}>→</span>
          <div className="center"><div className="tiny muted">Mood after</div><div style={{ fontFamily: 'var(--heading)', fontSize: 26, fontWeight: 600, color: 'var(--blue)' }}>{s.moodAfter}/10</div></div>
        </div>
      )}

      <section className="card">
        <h2 style={{ marginBottom: 8 }}>What we talked about</h2>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.5 }}>
          {sum.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </section>

      <section className="card aqua">
        <h2 style={{ marginBottom: 4 }}>Your practice this week</h2>
        {sum.practice.map((p, i) => (
          <label key={p} className="check" style={{ alignItems: 'center', fontSize: 14 }}>
            <input type="checkbox" checked={!!s.practiceDone?.[i]} onChange={() => toggle(i)} />
            <span>{p}</span>
          </label>
        ))}
      </section>

      <div className="card row" style={{ padding: '14px 16px' }}>
        <Avatar size={36} />
        <div className="grow"><div className="tiny muted">Nia suggests meeting again</div><div style={{ fontWeight: 600, fontSize: 15 }}>{shortDate(nextWeek)} · {clock(nextWeek)}</div></div>
        <button type="button" className="btn small soft" disabled={taken} onClick={() => {
          save((st) => ({ ...st, bookings: [...st.bookings, { id: newId(), start: slotDate(nextWeek, clock(nextWeek)).toISOString(), topic: s.topic }] }));
        }}>{taken ? 'Booked' : 'Book it'}</button>
      </div>

      <div className="row push-down">
        <button type="button" className="btn outline grow" onClick={saveToJournal}>Save to journal</button>
        <Link href="/home" className="btn grow">Done</Link>
      </div>
    </main>
  );
}

export default function Summary() {
  return <Suspense><SummaryView /></Suspense>;
}
