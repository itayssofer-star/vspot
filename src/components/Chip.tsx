import type { ReactNode } from 'react';
import type { Intent } from '../types';
import { useI18n } from '../i18n/I18nProvider';

export const INTENT_EMOJI: Record<Intent, string> = { drinks: '🍸', chat: '💬', dance: '💃', deep: '🌙' };

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition ${
        active
          ? 'btn-neon ring-transparent'
          : 'bg-white/5 text-slate-300 ring-white/10 hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  );
}

export function IntentTag({ intent }: { intent: Intent }) {
  const { t } = useI18n();
  return (
    <span className="whitespace-nowrap rounded-full bg-white/8 px-2 py-0.5 text-[11px] text-slate-200">
      {INTENT_EMOJI[intent]} {t(`intent_${intent}`)}
    </span>
  );
}
