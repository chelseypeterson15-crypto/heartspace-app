'use client';

import { useState } from 'react';
import { useStore, newId } from '@/lib/store';
import { BackButton, Icon, MoodFace, ToggleRow, useRequireLogin } from '@/components/ui';
import { promptOfTheDay, MOODS } from '@/lib/config';
import { shortDate } from '@/lib/time';

// Screen 16 · Journal
export default function Journal() {
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  const [text, setText] = useState('');
  const [mood, setMood] = useState('okay');
  const [share, setShare] = useState(true);
  const [saved, setSaved] = useState(false);
  if (!ok) return null;
  const prompt = promptOfTheDay();

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    save((s) => ({ ...s, journal: [{ id: newId(), date: new Date().toISOString(), prompt, text: text.trim(), mood, shared: share }, ...s.journal] }));
    setText('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <main className="page no-nav" style={{ paddingTop: 44, gap: 12 }}>
      <div className="row" style={{ gap: 6 }}>
        <BackButton />
        <h1 className="grow">Journal</h1>
        <span className="row tiny muted" style={{ gap: 5 }}><Icon name="lock" size={14} stroke={2} />Only you can see this</span>
      </div>

      <form className="card stack" onSubmit={submit}>
        <span className="label-caps" style={{ color: 'var(--aqua-text)' }}>Today's prompt</span>
        <label htmlFor="entry" style={{ fontFamily: 'var(--heading)', fontSize: 17, fontWeight: 500, lineHeight: 1.35 }}>{prompt}</label>
        <textarea id="entry" className="input" placeholder="Write as much or as little as you like…" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="row wrap" style={{ gap: 6 }} role="radiogroup" aria-label="How you feel">
          <span className="small muted">I feel</span>
          {MOODS.slice(1).map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mood === m.id} className={`chip${mood === m.id ? ' on' : ''}`} style={{ height: 34 }} onClick={() => setMood(m.id)}>{m.label}</button>
          ))}
        </div>
        <ToggleRow label="Share with Nia" hint="She'll read it before your next session" on={share} onChange={setShare} />
        <button type="submit" className="btn" disabled={!text.trim()}>{saved ? 'Saved' : 'Save entry'}</button>
      </form>

      <div className="row between">
        <h2>Past entries</h2>
        <span className="tiny muted">{data.journal.length} {data.journal.length === 1 ? 'entry' : 'entries'}</span>
      </div>
      {data.journal.length === 0 && <p className="small muted" style={{ margin: 0 }}>Your entries will appear here.</p>}
      <div className="stack" style={{ gap: 8 }}>
        {data.journal.map((j) => (
          <article key={j.id} className="card row" style={{ padding: '12px 14px', alignItems: 'flex-start', gap: 12 }}>
            {j.mood ? <MoodFace mood={j.mood} size={22} /> : <span style={{ width: 22 }} />}
            <div className="grow">
              <div className="row between tiny muted">
                <span>{shortDate(new Date(j.date))}{j.mood ? ` · ${MOODS.find((m) => m.id === j.mood)?.label}` : ''}</span>
                <button type="button" className="link-btn tiny" style={{ color: j.shared ? 'var(--blue)' : 'var(--muted)' }}
                  onClick={() => save((s) => ({ ...s, journal: s.journal.map((x) => (x.id === j.id ? { ...x, shared: !x.shared } : x)) }))}>
                  {j.shared ? 'Shared with Nia' : 'Private'}
                </button>
              </div>
              <div style={{ fontSize: 14, marginTop: 3, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{j.text}</div>
              <button type="button" className="link-btn tiny" style={{ color: 'var(--muted)', fontWeight: 500, marginTop: 4 }}
                onClick={() => save((s) => ({ ...s, journal: s.journal.filter((x) => x.id !== j.id) }))}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
