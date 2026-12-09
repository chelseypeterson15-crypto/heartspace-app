'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';

// Screen 1 · Start – who's using Heartspace?
export default function Start() {
  const [data] = useStore();
  const router = useRouter();
  const [pick, setPick] = useState('adult');

  useEffect(() => {
    if (data?.user && data.loggedIn) router.replace('/home');
  }, [data, router]);

  const options = [
    { id: 'teen', age: '13–17', title: "I'm a teen", desc: 'Private chats, your own space', bg: 'var(--aqua)' },
    { id: 'adult', age: '18+', title: "I'm a grown-up", desc: 'Sessions, tools and progress', bg: 'var(--sky)' },
  ];

  return (
    <main className="page no-nav">
      <div className="stack center" style={{ marginTop: 8 }}>
        <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label="Nia, your Heartspace companion">
          <circle cx="42" cy="42" r="40" fill="#DCEAF5" />
          <circle cx="31" cy="38" r="4.5" fill="#2F5D8A" />
          <circle cx="53" cy="38" r="4.5" fill="#2F5D8A" />
          <path d="M30 52c6 7 18 7 24 0" fill="none" stroke="#2F5D8A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="49" r="5" fill="#F6C1A8" />
          <circle cx="60" cy="49" r="5" fill="#F6C1A8" />
        </svg>
        <h1 style={{ fontSize: 30 }}>Hi there! I'm Nia.</h1>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.4 }}>
          Who's using Heartspace today? I'll make it just right for you.
        </p>
      </div>

      <div className="stack" role="radiogroup" aria-label="Who is using Heartspace">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={pick === o.id} onClick={() => setPick(o.id)}
            className="row" style={{ padding: '12px 14px', borderRadius: 18, background: '#fff', textAlign: 'left', gap: 14,
              border: `2px solid ${pick === o.id ? 'var(--blue)' : 'var(--line)'}` }}>
            <span style={{ width: 58, height: 58, borderRadius: 16, background: o.bg, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontFamily: 'var(--heading)', fontWeight: 600, fontSize: 14, flex: 'none' }}>{o.age}</span>
            <span>
              <span style={{ display: 'block', fontFamily: 'var(--heading)', fontSize: 19, fontWeight: 600 }}>{o.title}</span>
              <span className="small muted">{o.desc}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="card aqua small" style={{ padding: '12px 14px', lineHeight: 1.45, color: 'var(--aqua-text)' }}>
        Under 18? A parent or carer helps you set up Heartspace, so you always have someone on your team.
      </div>

      <div className="push-down stack">
        <Link href={`/signup?age=${pick}`} className="btn" style={{ fontFamily: 'var(--heading)', fontSize: 18 }}>Continue</Link>
        <p className="center muted" style={{ margin: 0, fontSize: 14 }}>
          Already have an account? <Link href="/login" style={{ fontWeight: 600 }}>Log in</Link>
        </p>
      </div>
    </main>
  );
}
