import { useEffect, useState } from 'react';
import type { DateTypeId } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useDateFlow } from '../../state/DateFlowContext';
import { BottomSheet } from '../../components/BottomSheet';
import { Avatar } from '../../components/Avatar';
import { profileById } from '../../data/profiles';
import { spotById } from '../../data/spots';
import { DATE_TYPES, dateTypeById } from '../../data/dateTypes';
import { DateThumb } from './DateThumb';
import { InviteStatusBadge } from './InviteStatusBadge';

/** Pick a date type and send an invite; afterwards shows the sent status and a link to preview the other side. */
export function InvitePickerSheet({ profileId, onClose }: { profileId: string | null; onClose: () => void }) {
  const { t, l } = useI18n();
  const { invites, sendInvite, openPreview, timedChat, openTimedChat } = useDateFlow();
  const [picked, setPicked] = useState<DateTypeId>('coffee');
  const [reinvite, setReinvite] = useState(false);

  useEffect(() => {
    setPicked('coffee');
    setReinvite(false);
  }, [profileId]);

  const profile = profileId ? profileById(profileId) : undefined;
  if (!profile) return null;

  const name = l(profile.name);
  const spot = spotById(profile.spotId);
  const invite = invites[profile.id];
  const showPicker = !invite || (invite.status === 'declined' && reinvite);

  return (
    <BottomSheet open onClose={onClose}>
      <div className="flex items-center gap-3">
        <Avatar profile={profile} online />
        <div className="min-w-0 flex-1">
          <p className="font-bold">
            {name}, {profile.age}
          </p>
          <p className="truncate text-xs text-slate-400">
            {spot?.emoji} {spot && l(spot.name)} · {l(profile.bio)}
          </p>
        </div>
      </div>

      {showPicker ? (
        <>
          <h2 className="mb-3 mt-5 text-lg font-bold">{t('inviteTitle', { name })}</h2>
          <div className="grid grid-cols-2 gap-3">
            {DATE_TYPES.map((d) => {
              const active = picked === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setPicked(d.id)}
                  className={`overflow-hidden rounded-2xl text-start ring-2 transition ${
                    active ? 'scale-[1.02] ring-glow-pink' : 'ring-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <DateThumb type={d} className="aspect-[16/10]" />
                  <div className="bg-night-700 px-3 py-2">
                    <p className="text-sm font-bold">{l(d.short)}</p>
                    <p className="truncate text-[11px] text-slate-400">{l(d.desc)}</p>
                  </div>
                </button>
              );
            })}
          </div>
          <button
            onClick={() => {
              sendInvite(profile.id, picked);
              setReinvite(false);
            }}
            className="mt-5 w-full rounded-xl btn-neon py-3 font-bold text-white"
          >
            {dateTypeById(picked).emoji} {t('sendInvite')}
          </button>
        </>
      ) : (
        <InviteState
          status={invite!.status}
          dateTypeId={invite!.dateType}
          name={name}
          onPreview={() => {
            openPreview(profile.id);
            onClose();
          }}
          onReinvite={() => setReinvite(true)}
          onOpenChat={
            timedChat?.profileId === profile.id
              ? () => {
                  openTimedChat();
                  onClose();
                }
              : undefined
          }
        />
      )}
    </BottomSheet>
  );
}

function InviteState(props: {
  status: 'sent' | 'accepted' | 'declined';
  dateTypeId: DateTypeId;
  name: string;
  onPreview: () => void;
  onReinvite: () => void;
  onOpenChat?: () => void;
}) {
  const { t, l } = useI18n();
  const dt = dateTypeById(props.dateTypeId);

  return (
    <div className="mt-5 text-center">
      <div className="relative mx-auto w-40">
        <DateThumb type={dt} className="aspect-square rounded-3xl" />
        <InviteStatusBadge status={props.status} className="absolute -end-2 -top-2 size-8! text-sm!" />
      </div>
      <p className="mt-3 text-sm text-slate-400">{l(dt.name)}</p>

      {props.status === 'sent' && (
        <>
          <h3 className="mt-1 text-xl font-bold">{t('inviteSent')}</h3>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-sky-300">
            <span className="size-1.5 animate-pulse rounded-full bg-sky-300" />
            {t('inviteSentBody', { name: props.name })}
          </p>
          <button
            onClick={props.onPreview}
            className="mt-5 w-full rounded-xl border border-dashed border-glow-violet/60 bg-white/5 py-3 text-sm font-semibold hover:bg-white/10"
          >
            👀 {t('previewTheirSide')}
          </button>
        </>
      )}

      {props.status === 'accepted' && (
        <>
          <h3 className="mt-1 text-xl font-bold text-emerald-300">{t('status_accepted')} ✓</h3>
          {props.onOpenChat && (
            <button onClick={props.onOpenChat} className="mt-5 w-full rounded-xl bg-emerald-500 py-3 font-bold text-night-950">
              ⏱ {t('openTimedChat')}
            </button>
          )}
        </>
      )}

      {props.status === 'declined' && (
        <>
          <h3 className="mt-1 text-xl font-bold text-rose-400">{t('status_declined')}</h3>
          <p className="mt-1 text-sm text-slate-400">{t('inviteDeclinedNote', { name: props.name })}</p>
          <button onClick={props.onReinvite} className="mt-5 w-full rounded-xl btn-neon py-3 font-bold">
            {t('sendInvite')}
          </button>
        </>
      )}
    </div>
  );
}
