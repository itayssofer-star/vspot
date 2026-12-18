import { themedHue } from '../../components/Avatar';
import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { spotById } from '../../data/spots';

const NEON_RING = 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-gold) 50%, var(--color-pink) 100%)';

/**
 * Central spotlight circle of the lobby. Empty: dashed neon placeholder.
 * Selected: the chosen person "joins" the center (pop-in from below) with a glowing neon ring,
 * a pointing-hand cue, and a light stream connecting it to the avatar row underneath.
 */
export function Spotlight({ profile }: { profile: Profile | null }) {
  const { t, l } = useI18n();
  const spot = profile ? spotById(profile.spotId) : undefined;

  return (
    <div className="flex flex-col items-center">
      <div className="relative size-[min(42vw,150px)]">
        {/* Ambient glow */}
        <span
          className="absolute -inset-6 rounded-full blur-2xl transition-opacity duration-500"
          style={{ background: 'radial-gradient(circle, rgb(var(--c-line)/0.45), rgb(var(--c-pink)/0.18) 55%, transparent 72%)', opacity: profile ? 1 : 0.4 }}
        />

        {profile ? (
          <div key={profile.id} className="relative size-full animate-join">
            <span className="absolute -inset-2 rounded-full border-2 border-pink/70 animate-halo" />
            <div className="relative size-full rounded-full p-[4px] shadow-[0_0_34px_rgb(var(--c-line)/0.6)]" style={{ background: NEON_RING }}>
              <div className="relative size-full overflow-hidden rounded-full border-2 border-ink-950 [container-type:size]">
                {profile.photo ? (
                  <img src={profile.photo} alt="" className="size-full object-cover" />
                ) : (
                  <div
                    className="grid size-full place-items-center"
                    style={{
                      background: `radial-gradient(circle at 34% 28%, hsl(${themedHue(profile.hue)} 90% 78%) 0%, hsl(${themedHue(profile.hue)} 70% 52%) 42%, hsl(${themedHue(profile.hue, 0.12)} 65% 24%) 100%)`,
                    }}
                  >
                    <span className="font-light text-ivory drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]" style={{ fontSize: '44cqw' }}>
                      {l(profile.name).charAt(0)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <span className="absolute bottom-[8%] end-[8%] size-4 rounded-full bg-gold ring-[3px] ring-ink-950" />
            {/* Pointing-hand cue: "she's selected / joining" */}
            <span className="absolute -bottom-1 -start-3 animate-bounce text-3xl drop-shadow-[0_0_10px_rgb(var(--c-pink)/0.8)]" aria-hidden>
              👆
            </span>
          </div>
        ) : (
          <div className="relative grid size-full place-items-center rounded-full border-2 border-dashed border-[rgb(var(--c-line)/0.33)] bg-[rgb(var(--c-surface)/0.6)]">
            <span className="text-4xl opacity-70" aria-hidden>
              ✨
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 h-11 text-center">
        {profile ? (
          <div key={profile.id} className="animate-fade-up">
            <p className="font-bold">
              {l(profile.name)}, {profile.age}
            </p>
            <p className="text-xs text-pink">
              {t('inSpotlight', { name: l(profile.name) })} · {spot?.emoji} {spot && l(spot.name)}
            </p>
          </div>
        ) : (
          <>
            <p className="font-semibold text-ivory-dim">{t('spotlightEmpty')}</p>
            <p className="text-xs text-muted">{t('spotlightHint')}</p>
          </>
        )}
      </div>

      {/* Light stream from the row into the spotlight */}
      <div className="relative h-7 w-px">
        <span className={`absolute inset-0 border-s-2 border-dashed ${profile ? 'border-pink/70' : 'border-[rgb(var(--c-line)/0.18)]'}`} />
        {profile && (
          <span className="absolute -start-[3px] size-2 rounded-full bg-pink shadow-[0_0_10px_var(--color-pink)] animate-flow-up" />
        )}
      </div>
    </div>
  );
}
