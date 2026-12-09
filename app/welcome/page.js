'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { Avatar, useRequireLogin } from '@/components/ui';
import { GENDERS, TOPICS, TONES } from '@/lib/config';

// Screen 3 · Welcome – Nia says hi and gets to know you
export default function Welcome() {
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  if (!ok) return null;
  const u = data.user;
  const setUser = (patch) => save((s) => ({ ...s, user: { ...s.user, ...patch } }));
  const toggleTopic = (t) => setUser({ topics: u.topics.includes(t) ? u.topics.filter((x) => x !== t) : [...u.topics, t] });

  return (
    <main className="page no-nav" style={{ paddingTop: 56 }}>
      <div className="stack center" style={{ gap: 8 }}>
        <Avatar size={84} online />
        <span className="small muted">Account created</span>
        <h1 style={{ fontSize: 24 }}>Welcome to Heartspace, {u.name}</h1>
      </div>

      <div className="bubble nia" style={{ maxWidth: 'none', fontSize: 15, lineHeight: 1.5 }}>
        Hi, I'm Nia. I'm really glad you're here. This is your space – no judgement, just support. Let's get to know each other a little.
      </div>

      <section>
        <h2 style={{ marginBottom: 8, fontSize: 16 }}>How do you identify?</h2>
        <div className="row wrap" style={{ gap: 8 }} role="radiogroup" aria-label="Gender">
          {GENDERS.map((g) => (
            <button key={g} type="button" role="radio" aria-checked={u.gender === g} className={`chip${u.gender === g ? ' on' : ''}`} onClick={() => setUser({ gender: g })}>{g}</button>
          ))}
        </div>
      </section>

      <section>
        <h2 style={{ marginBottom: 8, fontSize: 16 }}>What brings you here? <span className="small muted" style={{ fontFamily: 'var(--body)', fontWeight: 400 }}>Pick any</span></h2>
        <div className="row wrap" style={{ gap: 8 }}>
          {TOPICS.slice(0, 6).concat('Just want to talk').filter((v, i, a) => a.indexOf(v) === i).map((t) => (
            <button key={t} type="button" aria-pressed={u.topics.includes(t)} className={`chip${u.topics.includes(t) ? ' on' : ''}`} onClick={() => toggleTopic(t)}>{t}</button>
          ))}
        </div>
      </section>

      <section>
        <h2 style={{ marginBottom: 8, fontSize: 16 }}>How should I talk with you?</h2>
        <div className="row" style={{ gap: 8 }} role="radiogroup" aria-label="Nia's talking style">
          {TONES.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={u.tone === t.id} className={`chip solid${u.tone === t.id ? ' on' : ''}`} style={{ flex: 1, height: 44, fontWeight: 600 }} onClick={() => setUser({ tone: t.id })}>{t.id}</button>
          ))}
        </div>
      </section>

      <div className="push-down stack">
        <Link href="/book" className="btn">Book my first session with Nia</Link>
        <Link href="/home" className="btn outline">Explore Heartspace first</Link>
      </div>
    </main>
  );
}
