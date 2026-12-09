'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useStore, todayKey, newId } from '@/lib/store';
import { Avatar, Nav, useRequireLogin } from '@/components/ui';
import { MOODS } from '@/lib/config';
import { dayName } from '@/lib/time';

const score = (id) => MOODS.find((m) => m.id === id)?.score || 0;

function streakOf(moods) {
  let n = 0;
  const d = new Date();
  if (!moods[todayKey(d)]) d.setDate(d.getDate() - 1); // today not done yet doesn't break it
  while (moods[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// Screens 11 & 15 · My progress (and its day-one version)
export default function Progress() {
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  const [view, setView] = useState('days');
  const [goal, setGoal] = useState('');
  if (!ok) return null;

  const sessionsDone = Object.values(data.sessions).filter((s) => s.endedAt).length;
  const checkins = Object.keys(data.moods).length;
  const streak = streakOf(data.moods);
  const isNew = !sessionsDone && !checkins && !data.journal.length;

  let bars;
  if (view === 'days') {
    bars = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return { label: i === 6 ? 'Today' : dayName(d), value: score(data.moods[todayKey(d)]) };
    });
  } else {
    bars = Array.from({ length: 8 }, (_, w) => {
      let total = 0, n = 0;
      for (let k = 0; k < 7; k++) {
        const d = new Date(); d.setDate(d.getDate() - ((7 - w) * 7 + k));
        const v = score(data.moods[todayKey(d)]); if (v) { total += v; n++; }
      }
      const start = new Date(); start.setDate(start.getDate() - (7 - w) * 7 - 6);
      return { label: `${start.getDate()}/${start.getMonth() + 1}`, value: n ? total / n : 0 };
    });
  }
  const hasChart = bars.some((b) => b.value);

  const goals = data.user.goals || [];
  const setGoals = (g) => save((s) => ({ ...s, user: { ...s.user, goals: g } }));
  const milestones = [
    sessionsDone >= 1 && 'First session',
    checkins >= 7 && '7 check-ins',
    data.journal.length >= 1 && 'First journal entry',
    streak >= 3 && `${streak}-day streak`,
    sessionsDone >= 5 && '5 sessions',
  ].filter(Boolean);

  return (
    <>
      <main className="page">
        <div>
          <h1>My progress</h1>
          <div className="small muted" style={{ marginTop: 4 }}>{isNew ? 'Every journey starts with one small step.' : "Small steps add up. Look how far you've come."}</div>
        </div>

        <div className="grid-3">
          {[[sessionsDone, 'Sessions'], [streak, 'Day check-in streak'], [data.journal.length, 'Journal entries']].map(([v, l]) => (
            <div key={l} className="card" style={{ padding: 12 }}>
              <div style={{ fontFamily: 'var(--heading)', fontSize: 24, fontWeight: 600, color: v ? 'var(--text)' : 'var(--muted)' }}>{v}</div>
              <div className="tiny muted">{l}</div>
            </div>
          ))}
        </div>

        <section className="card">
          <div className="row between">
            <h2>Mood over time</h2>
            <div className="row" style={{ background: 'var(--bg)', borderRadius: 10, padding: 3, gap: 0 }}>
              {['days', 'weeks'].map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                  style={{ height: 30, padding: '0 10px', border: 0, borderRadius: 8, fontSize: 12, fontWeight: 600, background: view === v ? '#fff' : 'transparent', color: view === v ? 'var(--text)' : 'var(--muted)' }}>
                  {v === 'days' ? 'Days' : 'Weeks'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative', marginTop: 14 }}>
            <div className="row" style={{ alignItems: 'flex-end', gap: 8, height: 110 }}>
              {bars.map((b, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div title={b.value ? `${b.value.toFixed(1)}/10` : 'No check-in'} style={{ width: '100%', borderRadius: 6,
                    height: b.value ? Math.round((b.value / 10) * 88) : 14,
                    background: b.value ? (i === bars.length - 1 ? 'var(--blue)' : '#B9D3EA') : 'transparent',
                    border: b.value ? 0 : '2px dashed #C5D2DE' }} />
                  <div style={{ fontSize: 10, color: 'var(--muted)' }}>{b.label}</div>
                </div>
              ))}
            </div>
            {!hasChart && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Link href="/home" className="small" style={{ background: '#fff', borderRadius: 12, padding: '8px 12px', fontWeight: 600, boxShadow: '0 1px 6px rgba(31,43,56,.08)' }}>
                  Your chart grows after your first check-in
                </Link>
              </div>
            )}
          </div>
        </section>

        {isNew && (
          <section className="card" style={{ paddingBottom: 4 }}>
            <h2 style={{ marginBottom: 2 }}>Start here</h2>
            {[['/home', 'Do your first mood check-in'], ['/book', 'Book your first session with Nia'], ['/journal', 'Write your first journal entry']].map(([h, t]) => (
              <Link key={t} href={h} className="list-row" style={{ gap: 12, justifyContent: 'flex-start' }}>
                <span style={{ width: 22, height: 22, borderRadius: 11, border: '2px solid #9EC3E2', flex: 'none' }} />
                <span className="grow" style={{ fontWeight: 500 }}>{t}</span><span className="muted">›</span>
              </Link>
            ))}
          </section>
        )}

        <section className="card stack">
          <h2>My goals</h2>
          {goals.length === 0 && <p className="small muted" style={{ margin: 0 }}>Add something you'd like to work towards. Nia can help you shape it in a session.</p>}
          {goals.map((g) => (
            <label key={g.id} className="check" style={{ alignItems: 'center', fontSize: 14 }}>
              <input type="checkbox" checked={g.done} onChange={() => setGoals(goals.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))} />
              <span className="grow" style={{ textDecoration: g.done ? 'line-through' : 'none' }}>{g.text}</span>
              <button type="button" className="link-btn tiny" style={{ color: 'var(--muted)', fontWeight: 500 }} onClick={(e) => { e.preventDefault(); setGoals(goals.filter((x) => x.id !== g.id)); }}>Remove</button>
            </label>
          ))}
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (goal.trim()) { setGoals([...goals, { id: newId(), text: goal.trim(), done: false }]); setGoal(''); } }}>
            <label htmlFor="goal" className="sr-only">New goal</label>
            <input id="goal" className="input grow" style={{ height: 44 }} placeholder="e.g. Sleep before 23:00" value={goal} onChange={(e) => setGoal(e.target.value)} />
            <button type="submit" className="btn small" style={{ minHeight: 44 }}>Add</button>
          </form>
        </section>

        {milestones.length > 0 ? (
          <div className="row wrap">
            {milestones.map((m, i) => (
              <div key={m} className={`card ${i % 2 ? 'aqua' : 'sky'}`} style={{ padding: 12, flex: '1 1 40%' }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{m}</div><div className="tiny muted">Milestone unlocked</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card aqua row" style={{ padding: '14px 16px' }}>
            <Avatar size={40} />
            <div className="small" style={{ lineHeight: 1.4, color: 'var(--aqua-text)' }}>In your first session, Nia can help you set a goal you'd like to work towards.</div>
          </div>
        )}
      </main>
      <Nav />
    </>
  );
}
