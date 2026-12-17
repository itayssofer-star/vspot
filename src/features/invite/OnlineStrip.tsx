import { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { useDateFlow } from '../../state/DateFlowContext';
import { PROFILES } from '../../data/profiles';
import { Avatar } from '../../components/Avatar';
import { InviteStatusBadge } from './InviteStatusBadge';
import { InvitePickerSheet } from './InvitePickerSheet';

const ONLINE = PROFILES.filter((p) => p.lastActiveMin <= 2);

/** Horizontal row of currently-online users at the top of discovery. Tap → date invite. */
export function OnlineStrip() {
  const { t, l } = useI18n();
  const { invites } = useDateFlow();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <span className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping-slow" />
            <span className="relative size-2 rounded-full bg-emerald-400" />
          </span>
          {t('onlineNow')} <span className="text-sm font-normal text-slate-500">({ONLINE.length})</span>
        </h2>
        <span className="text-[11px] text-slate-500">{t('inviteHint')}</span>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {ONLINE.map((p) => {
          const invite = invites[p.id];
          return (
            <button key={p.id} onClick={() => setSelectedId(p.id)} className="flex w-16 shrink-0 flex-col items-center gap-1">
              <span className="relative rounded-full neon-gradient p-0.5">
                <span className="block rounded-full bg-night-900 p-0.5">
                  <Avatar profile={p} size="md" online />
                </span>
                {invite && <InviteStatusBadge status={invite.status} className="absolute -end-1 -top-1" />}
              </span>
              <span className="w-full truncate text-center text-xs text-slate-300">{l(p.name)}</span>
            </button>
          );
        })}
      </div>

      <InvitePickerSheet profileId={selectedId} onClose={() => setSelectedId(null)} />
    </section>
  );
}
