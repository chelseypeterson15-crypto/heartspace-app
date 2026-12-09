'use client';

import { useEffect, useState } from 'react';

const STEPS = [
  { label: 'Breathe in…', size: 120 },
  { label: 'Hold…', size: 120 },
  { label: 'Breathe out…', size: 70 },
  { label: 'Hold…', size: 70 },
];

// Box breathing: 4 seconds in, hold, out, hold.
export default function Breathing({ compact = false }) {
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(4);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setCount((c) => {
        if (c > 1) return c - 1;
        setStep((s) => (s + 1) % 4);
        return 4;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const s = STEPS[step];
  const box = compact ? 84 : 140;
  const size = running ? (s.size / 120) * box : box * 0.7;

  return (
    <div className={compact ? 'row' : 'stack center'} style={{ gap: 14 }}>
      <div style={{ width: box, height: box, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }} aria-hidden="true">
        <div style={{ width: size, height: size, borderRadius: '50%', background: '#fff', border: '6px solid #9EC3E2', transition: 'all 1s ease-in-out' }} />
      </div>
      <div className={compact ? 'grow' : 'stack center'} style={{ gap: 6 }}>
        <div style={{ fontFamily: 'var(--heading)', fontSize: compact ? 17 : 22, fontWeight: 600 }} aria-live="polite">
          {running ? `${s.label} ${count}` : 'Let’s breathe together'}
        </div>
        <div className="small" style={{ color: '#34506B' }}>Slow breaths help your body feel safer.</div>
        <button type="button" className="btn small" style={{ marginTop: 4, alignSelf: compact ? 'flex-start' : 'center' }}
          onClick={() => { setRunning(!running); setStep(0); setCount(4); }}>
          {running ? 'Stop' : 'Start'}
        </button>
      </div>
    </div>
  );
}
