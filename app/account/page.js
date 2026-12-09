'use client';

import { useRouter } from 'next/navigation';
import { useStore, clearStore } from '@/lib/store';
import { CrisisBox, Nav, ToggleRow, useRequireLogin } from '@/components/ui';
import { GENDERS, TONES } from '@/lib/config';
import { upcoming, shortDate, clock } from '@/lib/time';

// Screen 12 · Account
export default function Account() {
  const router = useRouter();
  const [data, save] = useStore();
  const ok = useRequireLogin(data);
  if (!ok) return null;
  const u = data.user;
  const setUser = (patch) => save((s) => ({ ...s, user: { ...s.user, ...patch } }));
  const setSetting = (k, v) => save((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));
  const list = upcoming(data.bookings);

  function exportData() {
    const blob = new Blob([JSON.stringify({ journal: data.journal, moods: data.moods, sessions: data.sessions }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'heartspace-my-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <main className="page" style={{ gap: 12 }}>
        <div className="row" style={{ gap: 14 }}>
          <span className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>{u.name[0]?.toUpperCase()}</span>
          <div className="grow">
            <div style={{ fontFamily: 'var(--heading)', fontSize: 22, fontWeight: 600 }}>{u.name}</div>
            <div className="small muted">Member since {new Date(u.joined).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</div>
          </div>
        </div>

        <section className="card">
          <h2 style={{ fontSize: 16 }}>How should Nia talk with you?</h2>
          <div className="stack" style={{ marginTop: 10, gap: 8 }} role="radiogroup" aria-label="Nia's talking style">
            {TONES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={u.tone === t.id} onClick={() => setUser({ tone: t.id })}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: '8px 12px', borderRadius: 12, textAlign: 'left',
                  background: u.tone === t.id ? 'var(--sky)' : '#fff', border: `1.5px solid ${u.tone === t.id ? 'var(--blue)' : 'var(--line)'}`, color: 'var(--text)' }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{t.id}</span>
                <span className="tiny muted">{t.desc}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>How do you identify?</h2>
          <div className="row wrap" style={{ gap: 8 }} role="radiogroup" aria-label="Gender">
            {GENDERS.map((g) => (
              <button key={g} type="button" role="radio" aria-checked={u.gender === g} className={`chip${u.gender === g ? ' on' : ''}`} onClick={() => setUser({ gender: g })}>{g}</button>
            ))}
          </div>
        </section>

        <section className="card" id="sessions">
          <h2 style={{ fontSize: 16, marginBottom: 4 }}>My booked sessions</h2>
          {list.length === 0 && <p className="small muted" style={{ margin: '4px 0 0' }}>Nothing booked right now.</p>}
          {list.map((b) => (
            <div key={b.id} className="list-row">
              <span>{shortDate(new Date(b.start))} · {clock(new Date(b.start))} <span className="muted">· {b.topic}</span></span>
              <button type="button" className="link-btn" style={{ fontSize: 13, color: 'var(--red)' }}
                onClick={() => save((s) => ({ ...s, bookings: s.bookings.map((x) => (x.id === b.id ? { ...x, cancelled: true } : x)) }))}>Cancel</button>
            </div>
          ))}
        </section>

        <section className="card stack" id="contact">
          <div>
            <h2 style={{ fontSize: 16 }}>Trusted contact</h2>
            <p className="tiny muted" style={{ margin: '2px 0 0' }}>Someone you can message from the SOS screen in one tap.</p>
          </div>
          <div className="row">
            <label htmlFor="tc-name" className="sr-only">Their name</label>
            <input id="tc-name" className="input grow" style={{ height: 44 }} placeholder="Their name" defaultValue={u.trustedContact?.name || ''}
              onBlur={(e) => setUser({ trustedContact: { ...(u.trustedContact || {}), name: e.target.value.trim() } })} />
            <label htmlFor="tc-phone" className="sr-only">Their phone number</label>
            <input id="tc-phone" type="tel" className="input grow" style={{ height: 44 }} placeholder="Phone number" defaultValue={u.trustedContact?.phone || ''}
              onBlur={(e) => setUser({ trustedContact: { ...(u.trustedContact || {}), phone: e.target.value.trim() } })} />
          </div>
        </section>

        <section className="card" style={{ padding: '6px 16px' }}>
          <ToggleRow label="Session reminders" on={data.settings.remind} onChange={(v) => setSetting('remind', v)} />
          <ToggleRow label="Daily mood check-in" on={data.settings.checkin} onChange={(v) => setSetting('checkin', v)} />
        </section>

        <section className="card" style={{ padding: '6px 16px' }}>
          <button type="button" className="list-row link-btn" style={{ width: '100%', fontWeight: 400, color: 'var(--text)' }} onClick={exportData}>Download my data <span className="muted">›</span></button>
          <button type="button" className="list-row link-btn" style={{ width: '100%', fontWeight: 400, color: 'var(--text)' }}
            onClick={() => { save({ loggedIn: false }); router.push('/'); }}>Log out <span className="muted">›</span></button>
          <button type="button" className="list-row link-btn" style={{ width: '100%', fontWeight: 400, color: 'var(--red)' }}
            onClick={() => { if (confirm('Delete your account and everything saved on this device? This cannot be undone.')) { clearStore(); router.push('/'); } }}>Delete my account and data <span className="muted">›</span></button>
        </section>

        <CrisisBox>Heartspace is support, not emergency care.{' '}</CrisisBox>
      </main>
      <Nav />
    </>
  );
}
