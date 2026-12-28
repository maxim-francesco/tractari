'use client';

import { useEffect, useRef, useState } from 'react';
import { Phone, ShieldAlert } from 'lucide-react';
import { PHONE_DISPLAY, PHONE_HREF } from '@/lib/site';

// Shown to a visitor who keeps arriving through the ad (see /api/ads-repeat-check).
// Every statement in it is true: the visits are logged (privacy policy, „Jurnal pentru
// traficul din reclame”) and repeated clicks are reported to Google.
export function RepeatClickCard({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="repeat-click-title"
        aria-describedby="repeat-click-text"
        className="w-full max-w-md rounded-2xl border-2 border-red-500 bg-[#141414] p-5 shadow-2xl md:p-7"
      >
        <div className="mb-3 flex items-center gap-3">
          <ShieldAlert className="h-9 w-9 shrink-0 text-red-500" aria-hidden="true" />
          <h2 id="repeat-click-title" className="text-lg font-black uppercase leading-tight text-white">
            Clicurile pe această reclamă sunt înregistrate
          </h2>
        </div>
        <div id="repeat-click-text" className="space-y-3 text-sm leading-relaxed text-white/90">
          <p>
            De pe această conexiune s-a apăsat de mai multe ori pe reclama noastră în ultimele zile. Fiecare
            apăsare este înregistrată cu <strong className="text-white">adresa IP, dispozitivul, data și ora</strong>.
          </p>
          <p>
            Clicurile repetate sunt raportate la Google ca trafic nevalid, iar datele pot fi predate poliției.
            Cine apasă intenționat pe reclame ca să producă pagube poate fi obligat să le plătească.
          </p>
          <p className="text-white/70">Aveți nevoie de tractare? Sunați direct, fără reclamă:</p>
        </div>
        <a
          href={PHONE_HREF}
          data-cta="repeat-notice"
          className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-black text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Phone className="h-5 w-5" aria-hidden="true" />
          {PHONE_DISPLAY}
        </a>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="mt-2 min-h-11 w-full rounded-xl border border-white/40 px-3 text-sm font-black uppercase text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Am înțeles
        </button>
      </div>
    </div>
  );
}

export default function RepeatClickNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('gclid') || params.get('gbraid') || params.get('wbraid');
    if (!id) return;
    let cancelled = false;
    fetch('/api/ads-repeat-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
      cache: 'no-store',
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { show?: boolean } | null) => {
        if (!cancelled && data?.show === true) setShow(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!show) return null;
  return <RepeatClickCard onClose={() => setShow(false)} />;
}
