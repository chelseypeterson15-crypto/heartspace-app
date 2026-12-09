'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { BackButton, Nav } from '@/components/ui';
import Breathing from '@/components/Breathing';

const GROUNDING = [
  ['5', 'things you can see', 'Look around slowly. Name them in your head.'],
  ['4', 'things you can feel', 'Your feet on the floor, your clothes, the air…'],
  ['3', 'things you can hear', 'Near and far sounds.'],
  ['2', 'things you can smell', 'Or two smells you like.'],
  ['1', 'thing you can taste', 'Or one kind thing to say to yourself.'],
];

function Calm() {
  const tool = useSearchParams().get('tool') || 'breathing';
  const [step, setStep] = useState(0);
  return (
    <>
      <main className="page">
        <div className="row"><BackButton /><h1 className="grow">{tool === 'grounding' ? '5-4-3-2-1 grounding' : 'Box breathing'}</h1></div>
        {tool === 'grounding' ? (
          <section className="card stack center" style={{ padding: 24, gap: 12 }}>
            <div style={{ fontFamily: 'var(--heading)', fontSize: 64, fontWeight: 600, color: 'var(--blue)', lineHeight: 1 }}>{GROUNDING[step][0]}</div>
            <h2 style={{ fontSize: 20 }}>{GROUNDING[step][1]}</h2>
            <p className="muted" style={{ margin: 0 }}>{GROUNDING[step][2]}</p>
            {step < 4
              ? <button type="button" className="btn" style={{ width: '100%' }} onClick={() => setStep(step + 1)}>Next</button>
              : <button type="button" className="btn soft" style={{ width: '100%' }} onClick={() => setStep(0)}>Well done. Start again?</button>}
          </section>
        ) : (
          <section className="card sky" style={{ padding: 24 }}><Breathing /></section>
        )}
        <p className="small muted center">Take your time. You can come back here whenever you need to.</p>
      </main>
      <Nav />
    </>
  );
}

export default function CalmPage() {
  return <Suspense><Calm /></Suspense>;
}
