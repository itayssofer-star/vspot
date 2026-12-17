import type { PerkPass, Venue } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { LogoIcon } from '../../components/Logo';
import { QrMock } from './QrMock';

export function PassCard({ pass, venue }: { pass: PerkPass; venue: Venue }) {
  const { t, l } = useI18n();
  const used = pass.status === 'used';

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-linear-to-br from-glow-violet/30 via-glow-pink/20 to-glow-gold/20 p-5 ring-1 ring-white/15 ${
        used ? 'opacity-60 grayscale' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-bold" dir="ltr">
          <LogoIcon size={20} animated={false} /> VibeSpot Perk Pass
        </span>
        <span className="text-2xl">{venue.emoji}</span>
      </div>
      <p className="mt-3 text-lg font-bold">{l(venue.name)}</p>
      <p className="text-sm text-glow-gold">🎟️ {l(venue.perk)}</p>
      <div className="mt-4 flex justify-center">
        <QrMock value={pass.code} />
      </div>
      <p className="mt-3 text-[11px] uppercase tracking-widest text-slate-400">{t('passCode')}</p>
      <p className="font-mono text-xl font-bold tracking-widest" dir="ltr">
        {pass.code}
      </p>
      <p className="mt-2 text-xs text-slate-300">{used ? t('used') : t('validTonight')}</p>
      {used && (
        <span className="absolute end-4 top-14 rotate-12 rounded-lg border-2 border-rose-400 px-2 py-0.5 text-sm font-extrabold uppercase text-rose-400">
          {t('used')}
        </span>
      )}
    </div>
  );
}
