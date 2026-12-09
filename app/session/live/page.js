'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useStore, readStore } from '@/lib/store';
import { Avatar, Icon, useRequireLogin } from '@/components/ui';
import { liveBooking, endOf, clock, shortDate } from '@/lib/time';
import { niaReply, niaSummary } from '@/lib/nia';

const REFRAME = /\[\[reframe:\s*([\s\S]+?)\s*\|\|\s*([\s\S]+?)\]\]/i;

function NiaMessage({ text, onReframe }) {
  const m = text.match(REFRAME);
  const main = text.replace(REFRAME, '').trim();
  return (
    <>
      {main && <div className="bubble nia">{main}</div>}
      {m && (
        <div className="card aqua stack" style={{ gap: 8, padding: 14 }}>
          <span className="label-caps" style={{ fontSize: 11, color: 'var(--aqua-text)' }}>Try thinking it differently</span>
          <div className="small" style={{ color: 'var(--aqua-text)' }}><strong>The thought:</strong> {m[1]}</div>
          <div style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.4 }}><strong>Another view:</strong> {m[2]}</div>
          <div className="row">
            <button type="button" className="btn small outline" onClick={() => onReframe('That new way of seeing it fits me.')}>That fits me</button>
            <button type="button" className="btn small outline" onClick={() => onReframe("That doesn't quite fit for me.")}>Not quite</button>
          </div>
        </div>
      )}
    </>
  );
}

function Scale({ title, onPick }) {
  return (
    <div className="sheet-bg" role="dialog" aria-modal="true" aria-labelledby="scale-title">
      <div className="sheet">
        <Avatar size={56} />
        <h2 id="scale-title" style={{ fontSize: 20 }}>{title}</h2>
        <p className="small muted" style={{ margin: 0 }}>1 = really struggling · 10 = really good</p>
        <div className="grid-3" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', width: '100%' }}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className="chip" style={{ height: 48, fontSize: 16, fontWeight: 600 }} onClick={() => onPick(n)}>{n}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Screen 9 · Live session chat (only during a booked session)
export default function LiveSession() {
  const router = useRouter();
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  const [now, setNow] = useState(() => new Date());
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ending, setEnding] = useState(false);
  const [summarising, setSummarising] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const booking = data ? liveBooking(data.bookings, now) : null;
  const record = booking ? data.sessions[booking.id] : null;

  // No live session? Back to the Session tab.
  useEffect(() => {
    if (ok && !booking && !summarising) router.replace('/session');
  }, [ok, booking, summarising, router]);

  // Create the session record with Nia's greeting.
  useEffect(() => {
    if (ok && booking && !record) {
      save((s) => ({
        ...s,
        sessions: {
          ...s.sessions,
          [booking.id]: {
            topic: booking.topic,
            start: booking.start,
            moodBefore: null,
            messages: [{ role: 'assistant', content: `Hi ${s.user.name}, it's good to see you. We've got this time just for you. What's on your mind today?` }],
          },
        },
      }));
    }
  }, [ok, booking, record, save]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [record?.messages?.length, busy]);

  if (!ok || !booking || !record) return null;

  const minsLeft = Math.max(0, Math.ceil((endOf(booking) - now) / 60000));
  const timeUp = minsLeft === 0;
  const updateRecord = (patch) =>
    save((s) => ({ ...s, sessions: { ...s.sessions, [booking.id]: { ...s.sessions[booking.id], ...patch(s.sessions[booking.id]) } } }));

  async function send(message) {
    const content = (message ?? text).trim();
    if (!content || busy || timeUp) return;
    setText('');
    setError('');
    const messages = [...record.messages, { role: 'user', content }];
    updateRecord(() => ({ messages }));
    setBusy(true);
    try {
      const st = readStore();
      // Nia "thinks" for a moment so it feels like a real conversation.
      await new Promise((r) => setTimeout(r, 900 + Math.random() * 900));
      const { reply, crisis } = niaReply({
        messages,
        topic: booking.topic,
        profile: { name: st.user.name, tone: st.user.tone, topics: st.user.topics },
      });
      updateRecord((r) => ({ messages: [...r.messages, { role: 'assistant', content: reply }], crisis: r.crisis || !!crisis }));
    } catch (e) {
      setError("Nia couldn't reply just now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function finish(moodAfter) {
    setEnding(false);
    setSummarising(true);
    await new Promise((r) => setTimeout(r, 1200));
    const summary = niaSummary({ messages: record.messages, topic: booking.topic, tone: readStore().user.tone });
    save((s) => ({
      ...s,
      bookings: s.bookings.map((b) => (b.id === booking.id ? { ...b, done: true, start: b.start } : b)),
      sessions: { ...s.sessions, [booking.id]: { ...s.sessions[booking.id], moodAfter, summary, endedAt: new Date().toISOString(), practiceDone: {} } },
    }));
    router.push(`/summary?id=${booking.id}`);
  }

  return (
    <main style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
      <header className="row" style={{ padding: '44px 14px 10px', background: '#fff', borderBottom: '1px solid var(--line)', gap: 8 }}>
        <Link href="/home" aria-label="Leave the chat (your session stays open)" className="icon-btn"><Icon name="back" stroke={2} /></Link>
        <Avatar size={40} online />
        <div className="grow">
          <div style={{ fontFamily: 'var(--heading)', fontWeight: 600, fontSize: 16 }}>Nia</div>
          <div className="tiny muted">{booking.topic} · {timeUp ? 'time is up' : `${minsLeft} min left`}</div>
        </div>
        <Link href="/sos" className="btn small danger" style={{ minHeight: 36, padding: '0 12px', borderRadius: 18, background: 'var(--red-bg)', color: 'var(--red)', fontWeight: 700 }}>SOS</Link>
      </header>

      <div className="stack" style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', gap: 10 }} aria-live="polite">
        <div className="center tiny muted">Your booked session · {shortDate(new Date(booking.start))} · {clock(new Date(booking.start))}–{clock(endOf(booking))}</div>
        {record.messages.map((m, i) =>
          m.role === 'user'
            ? <div key={i} className="bubble me">{m.content}</div>
            : <NiaMessage key={i} text={m.content} onReframe={send} />
        )}
        {busy && <div className="bubble nia typing" aria-label="Nia is typing"><span /><span /><span /></div>}
        {record.crisis && (
          <div className="card crisis small" style={{ padding: '12px 14px' }}>
            <strong>You matter.</strong> Please contact someone now.{' '}
            <Link href="/sos" style={{ color: 'var(--red)', fontWeight: 700, textDecoration: 'underline' }}>Open help numbers</Link>
          </div>
        )}
        {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
        {timeUp && (
          <div className="card stack center" style={{ padding: 14 }}>
            <strong>Our time is up for today.</strong>
            <button type="button" className="btn small" onClick={() => setEnding(true)}>See my summary</button>
          </div>
        )}
        <div ref={bottom} />
      </div>

      {!timeUp && (
        <>
          <div className="row" style={{ padding: '0 16px 10px', gap: 8, overflowX: 'auto' }}>
            {['Tell me more', "I'm not sure", 'Can we pause and breathe?'].map((q) => (
              <button key={q} type="button" className="chip" style={{ flex: 'none' }} onClick={() => send(q)} disabled={busy}>{q}</button>
            ))}
          </div>
          <form className="row" style={{ padding: '10px 16px 24px', background: '#fff', borderTop: '1px solid var(--line)', gap: 8 }}
            onSubmit={(e) => { e.preventDefault(); send(); }}>
            <label htmlFor="msg" className="sr-only">Message to Nia</label>
            <input id="msg" className="input grow" style={{ borderRadius: 22, height: 44, background: 'var(--bg)' }} placeholder="Type how you feel…"
              value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
            <button type="submit" className="icon-btn" aria-label="Send" disabled={busy || !text.trim()} style={{ background: 'var(--sky)', color: 'var(--blue)' }}>
              <Icon name="send" size={20} />
            </button>
            <button type="button" className="btn small" style={{ minHeight: 44, borderRadius: 22 }} onClick={() => setEnding(true)}>End</button>
          </form>
        </>
      )}

      {record.moodBefore == null && (
        <Scale title="Before we start, how are you feeling?" onPick={(n) => updateRecord(() => ({ moodBefore: n }))} />
      )}
      {ending && <Scale title="How are you feeling now?" onPick={finish} />}
      {summarising && (
        <div className="sheet-bg"><div className="sheet"><Avatar size={56} /><strong>Nia is writing your summary…</strong></div></div>
      )}
    </main>
  );
}
