import type { ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { EveningGlow } from '../../components/EveningGlow';

/** Full-screen frame marking "this is the other person's phone" in the two-sided demo. */
export function DemoFrame({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col bg-night-950 animate-fade-in">
      <div className="flex items-center justify-between bg-glow-violet/20 px-4 py-2 text-xs font-semibold text-glow-violet">
        <span>👀 {t('demoTheirView')}</span>
        {onClose && (
          <button onClick={onClose} className="rounded-full px-2 py-0.5 hover:bg-white/10" aria-label={t('close')}>
            ✕
          </button>
        )}
      </div>
      <div className="relative flex-1 overflow-y-auto">
        <EveningGlow intensity={0.35} />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}
