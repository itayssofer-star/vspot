import type { Profile } from '../types';
import { useI18n } from '../i18n/I18nProvider';

const sizes = { sm: 'size-10 text-base', md: 'size-12 text-lg', lg: 'size-20 text-3xl' };

export function avatarGradient(hue: number) {
  // Squeeze the full 0–360 spectrum into the theme band: hot pink (330°) → coral → gold (45°),
  // so every person keeps a distinct color without leaving the pink/gold palette.
  const h = (330 + ((hue % 360) / 360) * 75) % 360;
  return `linear-gradient(135deg, hsl(${h} 82% 58%), hsl(${h} 70% 26%))`;
}

export function Avatar({ profile, size = 'md', online }: { profile: Profile; size?: keyof typeof sizes; online?: boolean }) {
  const { l } = useI18n();
  return (
    <div className="relative shrink-0">
      <div
        className={`${sizes[size]} grid place-items-center rounded-full font-bold text-ivory shadow-lg ring-2 ring-[rgba(245,197,66,0.27)]`}
        style={{ background: avatarGradient(profile.hue) }}
      >
        {l(profile.name).charAt(0)}
      </div>
      {online && <span className="absolute bottom-0 end-0 size-3 rounded-full bg-gold ring-2 ring-ink-800" />}
    </div>
  );
}
