import type { Presence } from '../types';
import { useI18n } from '../i18n/I18nProvider';

/**
 * Luxury 3-state status dot: warm bronze/gold = online now, clean white = seen in the last 3 days,
 * nothing at all = inactive for longer. A dark border keeps it readable on any photo.
 */
export function PresenceDot({ presence, className = 'bottom-0 end-0 size-3' }: { presence: Presence; className?: string }) {
  const { t } = useI18n();
  if (presence === 'inactive') return null;
  return (
    <span
      role="img"
      aria-label={t(presence === 'online' ? 'presenceOnline' : 'presenceRecent')}
      className={`absolute rounded-full ring-2 ring-ink-950 ${className} ${
        presence === 'online'
          ? 'bg-[radial-gradient(circle_at_35%_30%,#F6E7C1,#D4AF6A_45%,#9C6B32)] shadow-[0_0_6px_rgba(212,175,106,0.75)]'
          : 'bg-[#F4F1EA]'
      }`}
    />
  );
}
