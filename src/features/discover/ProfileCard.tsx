import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { avatarGradient } from '../../components/Avatar';
import { IntentTag } from '../../components/Chip';
import { spotById } from '../../data/spots';

export function ProfileCard({ profile, onOpen }: { profile: Profile; onOpen: () => void }) {
  const { t, l } = useI18n();
  const spot = spotById(profile.spotId);
  const activeNow = profile.lastActiveMin === 0;

  return (
    <button
      onClick={onOpen}
      className="group animate-fade-up overflow-hidden rounded-2xl glass-card text-start transition hover:ring-glow-pink/50"
    >
      <div className="relative aspect-[4/3]" style={{ background: avatarGradient(profile.hue) }}>
        <span className="absolute inset-0 grid place-items-center text-5xl font-extrabold text-white/90 drop-shadow">
          {l(profile.name).charAt(0)}
        </span>
        <span className="absolute top-2 start-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
          {spot?.emoji} {spot && l(spot.name)}
        </span>
        <span className="absolute bottom-2 end-2 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white backdrop-blur">
          {activeNow && <span className="size-1.5 rounded-full bg-emerald-400" />}
          {activeNow ? t('activeNow') : t('activeMinAgo', { min: profile.lastActiveMin })}
        </span>
      </div>
      <div className="space-y-1.5 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate font-bold">
            {l(profile.name)}, {profile.age}
          </span>
          <span className="shrink-0 text-[11px] text-slate-400">{t('kmAway', { km: profile.distanceKm })}</span>
        </div>
        <p className="line-clamp-2 text-xs text-slate-400">{l(profile.bio)}</p>
        <div className="flex flex-wrap gap-1">
          {profile.intents.map((i) => (
            <IntentTag key={i} intent={i} />
          ))}
        </div>
      </div>
    </button>
  );
}
