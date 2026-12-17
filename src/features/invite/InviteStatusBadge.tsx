import type { DateInvite } from '../../types';

const STYLE: Record<DateInvite['status'], { icon: string; cls: string }> = {
  sent: { icon: '➤', cls: 'bg-sky-400 text-night-950' },
  accepted: { icon: '✓', cls: 'bg-emerald-400 text-night-950' },
  declined: { icon: '✕', cls: 'bg-rose-500 text-white' },
};

/** Round status icon shown on an avatar for a pending / answered invite. */
export function InviteStatusBadge({ status, className = '' }: { status: DateInvite['status']; className?: string }) {
  const s = STYLE[status];
  return (
    <span className={`grid size-5 place-items-center rounded-full text-[10px] font-black ring-2 ring-night-900 animate-pop ${s.cls} ${className}`}>
      {s.icon}
    </span>
  );
}
