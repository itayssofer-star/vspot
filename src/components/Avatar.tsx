import type { Profile } from '../types';
import { presenceOf } from '../utils/presence';
import { PresenceDot } from './PresenceDot';
import { useI18n } from '../i18n/I18nProvider';
import { SafeImg } from './SafeImg';

const sizes = { compact: 'size-[52px] text-lg', sm: 'size-10 text-base', md: 'size-12 text-lg', ml: 'size-14 text-xl', match: 'size-[66px] text-2xl', lg: 'size-20 text-3xl' };

/**
 * Squeeze the full 0–360 spectrum into the active theme's band (--av-h0 … +--av-span, set in index.css):
 * Obsidian & amber theme: copper → amber → gold.
 * Every person keeps a distinct colour without leaving the palette. `shift` moves along the band (0–1).
 */
export function themedHue(hue: number, shift = 0) {
  const f = Math.min(1, ((hue % 360) / 360) + shift).toFixed(3);
  return `calc(var(--av-h0) + ${f} * var(--av-span))`;
}

export function avatarGradient(hue: number) {
  const h = themedHue(hue);
  return `linear-gradient(135deg, hsl(${h} 38% 40%), hsl(${h} 45% 14%))`;
}

export function Avatar({
  profile,
  size = 'md',
  status,
  glow,
}: {
  profile: Profile;
  size?: keyof typeof sizes;
  /** Show the 3-state presence dot (gold online / white recent / none inactive). */
  status?: boolean;
  /** Champagne-bronze ring with a soft glow (active matches). */
  glow?: boolean;
}) {
  const { l } = useI18n();
  const ring = glow
    ? 'ring-[1.5px] ring-gold/80 shadow-[0_0_12px_rgb(var(--c-pink)/0.55)]'
    : 'ring-2 ring-[rgb(var(--c-line)/0.27)] shadow-lg';
  const initial = (
    <div
      className={`${sizes[size]} grid place-items-center rounded-full font-bold text-ivory ${ring}`}
      style={{ background: avatarGradient(profile.hue) }}
    >
      {l(profile.name).charAt(0)}
    </div>
  );
  return (
    <div className="relative shrink-0">
      {profile.photo ? (
        <SafeImg src={profile.photo} alt="" className={`${sizes[size]} rounded-full object-cover ${ring}`} fallback={initial} />
      ) : (
        initial
      )}
      {status && <PresenceDot presence={presenceOf(profile)} />}
    </div>
  );
}
