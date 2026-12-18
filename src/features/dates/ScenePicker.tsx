import type { VideoSceneId } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { SCENES, SCENE_EMOJI } from './SceneBackground';

/** Compact 3×3 grid of labelled background options (no photos inside the tiles). */
export function ScenePicker({ value, onChange }: { value: VideoSceneId; onChange: (s: VideoSceneId) => void }) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t('dateBackground')}>
      {SCENES.map((s) => {
        const active = value === s;
        return (
          <button
            key={s}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(s)}
            className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition ${
              active
                ? 'btn-neon'
                : 'border border-[rgb(var(--c-line)/0.15)] bg-[rgb(var(--c-surface)/0.7)] text-ivory-soft hover:border-[rgb(var(--c-line)/0.33)] hover:text-ivory'
            }`}
          >
            <span aria-hidden className="text-sm">{SCENE_EMOJI[s]}</span>
            <span className="truncate">{t(`scene_${s}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
