import type { ReactNode } from 'react';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useMe } from '../../state/MeContext';
import { PROFILES } from '../../data/profiles';
import { SafeImg } from '../../components/SafeImg';
import { LogoIcon } from '../../components/Logo';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { avatarGradient } from '../../components/Avatar';
import { START_LABEL } from '../../hooks/useEveningStatus';

/** Background: the same people as the Online grid, dimmed. */
const GRID = PROFILES.filter((p) => p.photo).slice(0, 6);
/** Audio-wave bar heights (px) for the line linking the two portraits. */
const BARS = [6, 14, 20, 10, 24, 12, 18, 8];

/**
 * "She answered — connecting…" moment between the ringing screen and the live video date:
 * the dimmed Online grid behind, both portraits linked by golden rings, audio waves and the V SPOT emblem.
 */
export function ConnectingOverlay({ profile, callLabel }: { profile: Profile; callLabel: string }) {
  const { t, l, dir } = useI18n();
  const { photo, preset } = useMe();
  const name = l(profile.name);

  return (
    <div dir={dir} className="relative min-h-full overflow-hidden bg-ink-950 animate-fade-in" role="status" aria-live="polite">
      {/* Dimmed Online grid */}
      <div className="pointer-events-none p-4 pt-16" aria-hidden>
        <div className="mb-3 flex justify-center">
          <span className="rounded-full border border-gold/45 bg-black/40 px-3 py-1 text-xs font-semibold tracking-wide text-ivory-dim" dir="ltr">
            LIVE • {START_LABEL} - 00:00
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {GRID.map((p) => (
            <div key={p.id} className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#D4AF6A]/20 bg-ink-800">
              <SafeImg src={p.photo!} alt="" className="absolute inset-0 size-full object-cover" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,4,10,0)_50%,rgba(6,4,10,0.9)_100%)]" />
              <span className="absolute bottom-2.5 start-3 text-sm font-bold text-white">
                {l(p.name)}, {p.age}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 bg-[rgba(6,4,10,0.55)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_38%_at_50%_44%,rgba(122,78,36,0.35),transparent_75%)]" />

      {/* Top banner: she answered */}
      <div className="absolute inset-x-0 top-3 flex justify-center px-4">
        <span className="flex items-center gap-2 rounded-full border border-[#D4AF6A]/60 bg-[linear-gradient(180deg,rgba(122,78,36,0.55),rgba(58,36,16,0.75))] px-4 py-1.5 text-sm font-semibold text-[#F3E6CC] shadow-[0_0_22px_-6px_rgba(212,175,106,0.75)] backdrop-blur-md animate-fade-up">
          ✨ {t(`connAnswered_${profile.gender}`, { name })}
          <span className="inline-flex w-4 animate-pulse">…</span>
        </span>
      </div>

      {/* Center: you ⟷ V SPOT ⟷ her */}
      <div className="absolute inset-x-0 top-[38%] -translate-y-1/2">
        <div className="relative mx-auto flex max-w-[400px] items-center justify-between gap-1 px-4">
          {/* Concentric golden rings around the emblem */}
          {[0, 0.7, 1.4].map((d) => (
            <span
              key={d}
              aria-hidden
              className="absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF6A]/55 animate-ring-pulse"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
          <span aria-hidden className="absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF6A]/25" />
          <span aria-hidden className="absolute left-1/2 top-1/2 size-[17rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF6A]/15" />

          <Portrait label={t('connYou')}>
            {photo ? (
              <PolishedPhoto src={photo} preset={preset} className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center bg-[linear-gradient(180deg,#2A1D12,#110B18)]">
                <svg viewBox="0 0 24 24" className="size-12 text-[#D4AF6A]/70" fill="currentColor" aria-hidden>
                  <circle cx="12" cy="8.5" r="4" />
                  <path d="M4 20.5c.8-4 4-6.3 8-6.3s7.2 2.3 8 6.3Z" />
                </svg>
              </span>
            )}
          </Portrait>

          <Waves />
          <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full border border-[#D4AF6A]/80 bg-ink-950 shadow-[0_0_26px_rgba(212,175,106,0.6)]">
            <LogoIcon size={40} />
          </span>
          <Waves />

          <Portrait label={`${name}, ${profile.age}`} online>
            <SafeImg
              src={profile.photo ?? profile.portrait ?? ''}
              alt=""
              className="size-full object-cover"
              fallback={
                <span className="grid size-full place-items-center text-4xl font-bold text-ivory" style={{ background: avatarGradient(profile.hue) }}>
                  {name.charAt(0)}
                </span>
              }
            />
          </Portrait>
        </div>

        <p className="mt-12 flex items-center justify-center gap-2 px-4 text-center text-[15px] font-semibold text-[#E9CF98] drop-shadow-[0_0_10px_rgba(212,175,106,0.45)]">
          <span aria-hidden>🔗</span>
          {t('connOpening', { time: callLabel })}
        </p>
      </div>

      {/* Bottom strip: tonight's perk */}
      <div className="absolute inset-x-0 bottom-0 border-t border-[#D4AF6A]/25 bg-[linear-gradient(90deg,rgba(58,36,16,0.55),rgba(122,78,36,0.55),rgba(58,36,16,0.55))] px-4 py-2 text-center text-xs text-[#F0DDB4]">
        ✓ {t('connVip')}
      </div>
    </div>
  );
}

function Portrait({ label, online, children }: { label: string; online?: boolean; children: ReactNode }) {
  return (
    <div className="relative z-10 flex shrink-0 flex-col items-center">
      <span className="relative block size-[92px] overflow-hidden rounded-full border-2 border-[#D4AF6A] bg-ink-800 p-[3px] shadow-[0_0_30px_-4px_rgba(212,175,106,0.75)] animate-pop">
        <span className="block size-full overflow-hidden rounded-full">{children}</span>
      </span>
      <span className="relative -mt-3 flex items-center whitespace-nowrap gap-1.5 rounded-full border border-[#D4AF6A]/60 bg-[#1A1008]/90 px-3 py-0.5 text-sm font-bold text-white">
        {label}
        {online && <span className="size-2 rounded-full bg-gold shadow-[0_0_6px_#D4AF6A]" />}
      </span>
    </div>
  );
}

/** Animated golden audio-wave bars. */
function Waves() {
  return (
    <span className="relative z-10 flex h-8 min-w-0 flex-1 items-center justify-center gap-[3px] overflow-hidden" aria-hidden>
      {BARS.map((h, i) => (
        <span
          key={i}
          className="w-[2.5px] origin-center rounded-full bg-[linear-gradient(180deg,#F4E6CB,#D4AF6A,#7A4E24)] shadow-[0_0_6px_rgba(212,175,106,0.6)] conn-wave"
          style={{ height: h, animationDelay: `${(i % 5) * 0.11}s` }}
        />
      ))}
    </span>
  );
}
