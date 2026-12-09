'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { hashPassword, readStore, saveStore } from '@/lib/store';
import { Icon } from '@/components/ui';

// Screen 4 · Log in
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const user = readStore().user;
    const hash = await hashPassword(email, password);
    if (!user || user.email !== email.trim().toLowerCase() || user.passHash !== hash) {
      return setError("That email and password don't match an account on this device.");
    }
    saveStore({ loggedIn: true });
    router.push('/home');
  }

  return (
    <main className="page no-nav" style={{ paddingTop: 72 }}>
      <div className="stack center" style={{ gap: 10 }}>
        <span style={{ width: 76, height: 76, borderRadius: 38, background: 'var(--sky)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart" size={38} />
        </span>
        <span className="brand">Heartspace</span>
        <h1 style={{ fontSize: 28 }}>Welcome back</h1>
        <span className="muted" style={{ fontSize: 14 }}>Nia's glad you're here.</span>
      </div>

      <form className="stack" style={{ gap: 12 }} onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="field">
          <div className="row between">
            <label htmlFor="password">Password</label>
            <button type="button" className="link-btn" style={{ fontSize: 13 }} onClick={() => setError('Password reset needs a real account service. See the README for how to add one.')}>Forgot password?</button>
          </div>
          <div className="input-wrap">
            <input id="password" type={show ? 'text' : 'password'} className="input" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <button type="button" className="show" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        {error && <p className="error" role="alert" style={{ margin: 0 }}>{error}</p>}
        <button type="submit" className="btn">Log in</button>
      </form>

      <p className="push-down center muted" style={{ margin: 0, fontSize: 14 }}>
        New to Heartspace? <Link href="/" style={{ fontWeight: 600 }}>Create an account</Link>
      </p>
    </main>
  );
}
