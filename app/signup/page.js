'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { hashPassword, saveStore, readStore } from '@/lib/store';
import { BackButton } from '@/components/ui';

// Screen 2 · Create account
function SignUpForm() {
  const router = useRouter();
  const age = useSearchParams().get('age') || 'adult';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [terms, setTerms] = useState(false);
  const [aiOk, setAiOk] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Please tell Nia what to call you.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Your password needs at least 8 characters.');
    const existing = readStore().user;
    if (existing && existing.email === email.trim().toLowerCase()) return setError('That email already has an account here. Try logging in.');
    const passHash = await hashPassword(email, password);
    saveStore({
      user: { name: name.trim(), email: email.trim().toLowerCase(), passHash, ageGroup: age, gender: '', topics: [], tone: 'Gentle', goals: [], joined: new Date().toISOString() },
      loggedIn: true,
      bookings: [], moods: {}, sessions: {}, journal: [],
    });
    router.push('/welcome');
  }

  const ready = terms && aiOk;

  return (
    <main className="page no-nav" style={{ paddingTop: 44 }}>
      <BackButton href="/" />
      <div>
        <div className="brand" style={{ fontSize: 15 }}>Heartspace</div>
        <h1 style={{ fontSize: 28, marginTop: 4 }}>Create your space</h1>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.4 }}>
          A private place to talk, reflect and grow. It only takes a minute.
        </p>
      </div>

      <form className="stack" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="name">What should Nia call you?</label>
          <input id="name" className="input" placeholder="First name or nickname" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="input-wrap">
            <input id="password" type={show ? 'text' : 'password'} className="input" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            <button type="button" className="show" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
        </div>

        <label className="check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span>I agree to the Terms and Privacy Policy.</span></label>
        <label className="check" style={{ marginTop: -6 }}><input type="checkbox" checked={aiOk} onChange={(e) => setAiOk(e.target.checked)} />
          <span>I understand Nia is an AI for support, not emergency care.</span></label>

        {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
        <button type="submit" className="btn" disabled={!ready}>{ready ? 'Create account' : 'Tick both boxes to continue'}</button>
      </form>

      <p className="push-down center muted" style={{ margin: 0, fontSize: 14 }}>
        Already have an account? <Link href="/login" style={{ fontWeight: 600 }}>Log in</Link>
      </p>
    </main>
  );
}

export default function SignUp() {
  return <Suspense><SignUpForm /></Suspense>;
}
