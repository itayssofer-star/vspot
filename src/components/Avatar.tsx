import type { Profile } from '../types';
import { useI18n } from '../i18n/I18nProvider';

const sizes = { sm: 'size-10 text-base', md: 'size-12 text-lg', lg: 'size-20 text-3xl' };

export function avatarGradient(hue: number) {
  return `linear-gradient(135deg, hsl(${hue} 85% 62%), hsl(${(hue + 50) % 360} 75% 45%))`;
}

export function Avatar({ profile, size = 'md', online }: { profile: Profile; size?: keyof typeof sizes; online?: boolean }) {
  const { l } = useI18n();
  return (
    <div className="relative shrink-0">
      <div
        className={`${sizes[size]} grid place-items-center rounded-full font-bold text-white shadow-lg ring-2 ring-[rgba(148,118,255,0.45)]`}
        style={{ background: avatarGradient(profile.hue) }}
      >
        {l(profile.name).charAt(0)}
      </div>
      {online && <span className="absolute bottom-0 end-0 size-3 rounded-full bg-emerald-400 ring-2 ring-night-800" />}
    </div>
  );
}
