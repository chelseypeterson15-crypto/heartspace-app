'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { MOODS } from '@/lib/config';

// ---------- Icons (simple line drawings) ----------
const paths = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  chart: <path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" />,
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>),
  back: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  lock: (<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  heart: <path d="M12 20c-4-3-8-6-8-10.5A4 4 0 0 1 12 8a4 4 0 0 1 8 1.5C20 14 16 17 12 20z" />,
  send: <path d="M4 12l16-8-6 16-2-7z" />,
};

export function Icon({ name, size = 22, stroke = 1.8, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {paths[name]}
    </svg>
  );
}

// ---------- Nia's avatar ----------
export function Avatar({ size = 40, online = false, locked = false }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      N
      {online && <span className="dot" />}
      {locked && (
        <span style={{ position: 'absolute', right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, background: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
          <Icon name="lock" size={15} stroke={2} />
        </span>
      )}
    </span>
  );
}

// ---------- Mood face ----------
export function MoodFace({ mood, size = 34 }) {
  const m = MOODS.find((x) => x.id === mood) || MOODS[2];
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="20" fill={m.color} />
      <circle cx="15.5" cy="19" r="2.4" fill="#1F2B38" />
      <circle cx="28.5" cy="19" r="2.4" fill="#1F2B38" />
      <path d={m.mouth} fill="none" stroke="#1F2B38" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

// ---------- Toggle switch row ----------
export function ToggleRow({ label, hint, on, onChange }) {
  return (
    <button type="button" className="toggle-row" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>
        <span style={{ fontWeight: hint ? 600 : 400 }}>{label}</span>
        {hint && <><br /><span className="tiny muted">{hint}</span></>}
      </span>
      <span className={`toggle${on ? ' on' : ''}`} />
    </button>
  );
}

// ---------- Back button ----------
export function BackButton({ href = '/home', label = 'Back' }) {
  return (
    <Link href={href} aria-label={label} className="icon-btn" style={{ marginLeft: -10 }}>
      <Icon name="back" stroke={2} />
    </Link>
  );
}

// ---------- Bottom menu ----------
const TABS = [
  { href: '/home', label: 'Home', icon: 'home' },
  { href: '/book', label: 'Calendar', icon: 'calendar' },
  { href: '/session', label: 'Session', icon: 'chat' },
  { href: '/progress', label: 'Progress', icon: 'chart' },
  { href: '/account', label: 'Account', icon: 'user' },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      {TABS.map((t) => {
        const active = path === t.href || path.startsWith(t.href + '/');
        return (
          <Link key={t.href} href={t.href} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
            <Icon name={t.icon} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

// ---------- Pages that need you to be logged in ----------
export function useRequireLogin(data) {
  const router = useRouter();
  useEffect(() => {
    if (data && (!data.user || !data.loggedIn)) router.replace('/');
  }, [data, router]);
  return !!(data && data.user && data.loggedIn);
}

// ---------- Crisis box ----------
export function CrisisBox({ children }) {
  return (
    <div className="card crisis" style={{ padding: '12px 14px' }}>
      <strong style={{ fontSize: 14 }}>Need to talk right now?</strong>
      <div className="small" style={{ marginTop: 3, lineHeight: 1.45 }}>
        {children || <>If you're struggling or not safe, don't wait for a session.{' '}</>}
        <Link href="/sos" style={{ color: 'var(--red)', fontWeight: 700, textDecoration: 'underline' }}>Get help now</Link>
      </div>
    </div>
  );
}
