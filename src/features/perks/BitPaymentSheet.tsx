import { useEffect, useState } from 'react';
import type { PerkPass, Venue } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { BottomSheet } from '../../components/BottomSheet';
import { BitBadge } from './BitBadge';
import { PassCard } from './PassCard';

type Step = 'review' | 'phone' | 'waiting' | 'success';

const PHONE_RE = /^05\d-?\d{7}$/;

/** Mock Bit payment flow: review → phone → waiting for approval → pass issued. No real payment. */
export function BitPaymentSheet({ venue, onClose }: { venue: Venue | null; onClose: () => void }) {
  const { t, l } = useI18n();
  const { addPass } = useApp();
  const [step, setStep] = useState<Step>('review');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [pass, setPass] = useState<PerkPass | null>(null);

  // Reset whenever a new venue is opened.
  useEffect(() => {
    setStep('review');
    setPhone('');
    setTouched(false);
    setPass(null);
  }, [venue?.id]);

  // Auto-approve after a short "waiting for Bit" delay.
  useEffect(() => {
    if (step !== 'waiting' || !venue) return;
    const id = setTimeout(() => approve(), 3500);
    return () => clearTimeout(id);
  }, [step, venue]);

  if (!venue) return null;

  const valid = PHONE_RE.test(phone.replace(/\s/g, ''));

  function approve() {
    if (!venue) return;
    setPass(addPass(venue.id, phone));
    setStep('success');
  }

  return (
    <BottomSheet
      open
      onClose={onClose}
      locked={step === 'waiting'}
      title={
        <span className="flex items-center gap-2">
          {step === 'success' ? t('paidTitle') : t('payTitle')}
        </span>
      }
    >
      {step === 'review' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-night-950/50 p-3 ring-1 ring-white/5">
            <span className="text-3xl">{venue.emoji}</span>
            <div className="min-w-0">
              <p className="font-bold">{l(venue.name)}</p>
              <p className="text-sm text-glow-gold">🎟️ {l(venue.perk)}</p>
              <p className="text-[11px] text-slate-500">{t('validTonight')}</p>
            </div>
          </div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-400">
              <dt>{t('perkPassFee')}</dt>
              <dd dir="ltr">₪{venue.passPrice}.00</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-1.5 font-bold">
              <dt>{t('total')}</dt>
              <dd dir="ltr">₪{venue.passPrice}.00</dd>
            </div>
          </dl>
          <button
            onClick={() => setStep('phone')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-bit py-3 font-bold text-night-950"
          >
            {t('payWith')} <span className="rounded-md bg-night-950 px-1.5 text-sm font-extrabold lowercase text-bit">bit</span>
          </button>
          <p className="text-center text-[11px] text-slate-500">{t('demoPayment')}</p>
        </div>
      )}

      {step === 'phone' && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (valid) setStep('waiting');
          }}
        >
          <div className="flex items-center gap-2">
            <BitBadge />
            <p className="font-semibold">{t('phoneTitle')}</p>
          </div>
          <p className="text-sm text-slate-400">{t('phoneHint')}</p>
          <input
            autoFocus
            type="tel"
            inputMode="tel"
            dir="ltr"
            placeholder="050-1234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setTouched(true)}
            className="w-full rounded-xl bg-night-950/60 px-4 py-3 text-lg tracking-wider outline-none ring-1 ring-white/10 focus:ring-bit"
          />
          {touched && !valid && <p className="text-xs text-rose-400">{t('phoneInvalid')}</p>}
          <button type="submit" className="w-full rounded-xl bg-bit py-3 font-bold text-night-950">
            {t('sendRequest', { price: venue.passPrice })}
          </button>
          <button type="button" onClick={() => setStep('review')} className="w-full py-1 text-sm text-slate-400">
            {t('back')}
          </button>
        </form>
      )}

      {step === 'waiting' && (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="relative mb-5 grid size-20 place-items-center">
            <span className="absolute inset-0 rounded-full bg-bit/30 animate-ping-slow" />
            <span className="absolute inset-0 animate-spin rounded-full border-4 border-bit/20 border-t-bit" />
            <BitBadge />
          </div>
          <p className="font-semibold">{t('waiting')}</p>
          <p className="mt-1 text-sm text-slate-400">{t('waitingHint', { price: venue.passPrice })}</p>
          <p className="mt-1 text-xs text-slate-500" dir="ltr">{phone}</p>
          <button onClick={approve} className="mt-5 text-xs text-bit underline underline-offset-4">
            {t('simulateApprove')}
          </button>
        </div>
      )}

      {step === 'success' && pass && (
        <div className="space-y-4 text-center">
          <p className="text-sm text-slate-300">{t('paidBody', { venue: l(venue.name) })}</p>
          <PassCard pass={pass} venue={venue} />
          <button onClick={onClose} className="w-full rounded-xl btn-neon py-3 font-bold">
            {t('done')}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
