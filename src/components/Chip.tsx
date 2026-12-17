import type { ReactNode } from 'react';
import type { Intent } from '../types';
import { useI18n } from '../i18n/I18nProvider';

export const INTENT_EMOJI: Record<Intent, string> = { drinks: '🍸', chat: '💬', dance: '💃', deep: '🌙' };

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide transition ${
        active
          ? 'border-gold bg-gold text-ink-950'
          : 'border-ivory/12 bg-ink-900 text-ivory-dim hover:border-gold/50 hover:text-ivory'
      }`}
    >
      {children}
    </button>
  );
}

export function IntentTag({ intent }: { intent: Intent }) {
  const { t } = useI18n();
  return (
    <span className="whitespace-nowrap rounded-full bg-ivory/8 px-2 py-0.5 text-[11px] text-ivory-dim">
      {INTENT_EMOJI[intent]} {t(`intent_${intent}`)}
    </span>
  );
}
