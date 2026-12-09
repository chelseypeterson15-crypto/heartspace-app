'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { HELP_LINES } from '@/lib/config';
import { Icon } from '@/components/ui';
import Breathing from '@/components/Breathing';

const tel = (n) => (/\d/.test(n) ? `tel:${n.replace(/[^\d+]/g, '')}` : undefined);
const sms = (n) => (/\d/.test(n) ? `sms:${n.replace(/[^\d+]/g, '')}` : undefined);

// Screen 13 · SOS – get help now (works without logging in)
export default function SOS() {
  const router = useRouter();
  const [data] = useStore();
  const contact = data?.user?.trustedContact;

  const Row = ({ href, icon, bg, color, title, sub }) => {
    const Tag = href && href.startsWith('/') ? Link : 'a';
    return (
    <Tag href={href} className="card row" style={{ padding: '10px 16px', minHeight: 60, border: '1px solid var(--line)', color: 'var(--text)', gap: 12 }}>
      <span style={{ width: 40, height: 40, borderRadius: 20, background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <Icon name={icon} size={20} stroke={2} />
      </span>
      <span><span style={{ display: 'block', fontWeight: 600, fontSize: 15 }}>{title}</span><span className="tiny muted">{sub}</span></span>
    </Tag>
    );
  };

  return (
    <main className="page no-nav" style={{ paddingTop: 44, gap: 12 }}>
      <div className="row between">
        <span style={{ height: 30, padding: '0 12px', borderRadius: 15, background: 'var(--red-bg)', color: 'var(--red)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center' }}>SOS</span>
        <button type="button" className="icon-btn white" aria-label="Close" onClick={() => router.back()}><Icon name="close" size={20} stroke={2} /></button>
      </div>

      <div>
        <h1 style={{ fontSize: 28, lineHeight: 1.15 }}>You're not alone.<br />Help is here.</h1>
        <p className="muted" style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.45 }}>
          If you're in danger right now, call emergency services. Real people are ready to help, any time.
        </p>
      </div>

      <a href={tel(HELP_LINES.emergency.number)} className="row" style={{ minHeight: 60, borderRadius: 16, background: 'var(--red)', color: '#fff', padding: '0 16px', gap: 12 }}>
        <Icon name="phone" size={24} stroke={2} />
        <span><span style={{ display: 'block', fontWeight: 700, fontSize: 16 }}>{HELP_LINES.emergency.label}</span><span className="tiny" style={{ opacity: 0.9 }}>{HELP_LINES.emergency.number}</span></span>
      </a>
      <Row href={tel(HELP_LINES.crisisLine.number)} icon="phone" bg="var(--red-bg)" color="var(--red)" title={HELP_LINES.crisisLine.label} sub={`${HELP_LINES.crisisLine.number} · ${HELP_LINES.crisisLine.note}`} />
      <Row href={sms(HELP_LINES.crisisText.number)} icon="chat" bg="var(--sky)" color="var(--blue)" title={HELP_LINES.crisisText.label} sub={`${HELP_LINES.crisisText.number} · ${HELP_LINES.crisisText.note}`} />
      {contact?.phone ? (
        <Row href={`sms:${contact.phone}?body=${encodeURIComponent("I'm not okay. Can you call me?")}`} icon="user" bg="var(--aqua)" color="var(--aqua-text)"
          title={`Message ${contact.name}`} sub={'Sends: "I\'m not okay. Can you call me?"'} />
      ) : (
        <Row href="/account#contact" icon="user" bg="var(--aqua)" color="var(--aqua-text)" title="Add a trusted contact" sub="Someone you can message in one tap" />
      )}

      <div className="card sky" style={{ padding: '14px 16px' }}><Breathing compact /></div>

      <p className="push-down center tiny muted" style={{ margin: 0, lineHeight: 1.45 }}>
        Nia is an AI and can't call for help on your behalf. Please reach out to one of the options above.
      </p>
    </main>
  );
}
