import type { Profile } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useApp } from '../../state/AppContext';
import { BottomSheet } from '../../components/BottomSheet';
import { Avatar } from '../../components/Avatar';
import { IntentTag } from '../../components/Chip';
import { spotById } from '../../data/spots';
import { ICEBREAKERS } from '../../data/chat';

export function ProfileSheet({ profile, onClose }: { profile: Profile | null; onClose: () => void }) {
  const { t, l } = useI18n();
  const { openChat, sendMessage, evening } = useApp();
  if (!profile) return null;
  const spot = spotById(profile.spotId);

  const start = (icebreaker?: (typeof ICEBREAKERS)[number]) => {
    openChat(profile.id);
    if (icebreaker) sendMessage(profile.id, { textL: icebreaker });
    onClose();
  };

  return (
    <BottomSheet open onClose={onClose}>
      <div className="flex items-center gap-4">
        <Avatar profile={profile} size="lg" online={profile.lastActiveMin === 0} />
        <div>
          <h2 className="text-xl font-bold">
            {l(profile.name)}, {profile.age}
          </h2>
          <p className="text-sm text-muted">
            {spot?.emoji} {spot && t('atSpot', { spot: l(spot.name) })} · {t('kmAway', { km: profile.distanceKm })}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm text-ivory-dim">{l(profile.bio)}</p>

      <div className="mt-4 rounded-2xl bg-ink-950/50 p-4 ring-1 ring-ivory/5">
        <p className="text-xs font-semibold uppercase tracking-wide text-pink">{t(`prompt_${profile.prompt.key}`)}</p>
        <p className="mt-1 text-base font-medium">{l(profile.prompt.answer)}</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {profile.intents.map((i) => (
          <IntentTag key={i} intent={i} />
        ))}
      </div>

      {evening.isActive ? (
        <>
          <p className="mb-2 mt-5 text-xs font-semibold text-muted">{t('icebreakers')}</p>
          <div className="space-y-2">
            {ICEBREAKERS.slice(0, 3).map((ib, idx) => (
              <button
                key={idx}
                onClick={() => start(ib)}
                className="w-full rounded-xl bg-ivory/5 px-3 py-2.5 text-start text-sm ring-1 ring-ivory/10 hover:bg-ivory/10"
              >
                {l(ib)}
              </button>
            ))}
          </div>
          <button
            onClick={() => start()}
            className="mt-4 w-full rounded-xl btn-neon py-3 font-bold text-ivory"
          >
            💬 {t('sayHi')}
          </button>
        </>
      ) : (
        <button disabled className="mt-5 w-full rounded-xl bg-ivory/5 py-3 text-sm text-muted-dim">
          🔒 {t('sayHi')}
        </button>
      )}
    </BottomSheet>
  );
}
