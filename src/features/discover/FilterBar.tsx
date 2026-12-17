import { useState } from 'react';
import type { DiscoveryFilters, Intent } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { Chip, INTENT_EMOJI } from '../../components/Chip';
import { BottomSheet } from '../../components/BottomSheet';
import { DEFAULT_FILTERS } from '../../utils/filterProfiles';

const INTENTS: Intent[] = ['drinks', 'chat', 'dance', 'deep'];

interface Props {
  filters: DiscoveryFilters;
  onChange: (f: DiscoveryFilters) => void;
  /** Live result count for a given filter set (shown on the apply button). */
  countFor: (f: DiscoveryFilters) => number;
}

export function FilterBar({ filters, onChange, countFor }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);

  const toggleIntent = (i: Intent) =>
    onChange({
      ...filters,
      intents: filters.intents.includes(i) ? filters.intents.filter((x) => x !== i) : [...filters.intents, i],
    });

  const advancedActive =
    filters.show !== DEFAULT_FILTERS.show ||
    filters.ageMin !== DEFAULT_FILTERS.ageMin ||
    filters.ageMax !== DEFAULT_FILTERS.ageMax ||
    filters.maxKm !== DEFAULT_FILTERS.maxKm;

  return (
    <>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <Chip
          active={advancedActive}
          onClick={() => {
            setDraft(filters);
            setOpen(true);
          }}
        >
          ⚙︎ {t('filters')}
        </Chip>
        {INTENTS.map((i) => (
          <Chip key={i} active={filters.intents.includes(i)} onClick={() => toggleIntent(i)}>
            {INTENT_EMOJI[i]} {t(`intent_${i}`)}
          </Chip>
        ))}
      </div>

      <BottomSheet open={open} onClose={() => setOpen(false)} title={t('filters')}>
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-300">{t('show')}</legend>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-night-950/60 p-1">
              {(['everyone', 'women', 'men'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setDraft({ ...draft, show: s })}
                  className={`rounded-lg py-2 text-sm ${draft.show === s ? 'btn-neon font-semibold' : 'text-slate-300'}`}
                >
                  {t(s)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 flex w-full justify-between text-sm font-medium text-slate-300">
              <span>{t('age')}</span>
              <span className="tabular-nums text-white">
                {draft.ageMin}–{draft.ageMax}
              </span>
            </legend>
            <div className="space-y-2">
              <input
                type="range" min={18} max={60} value={draft.ageMin}
                onChange={(e) => setDraft({ ...draft, ageMin: Math.min(Number(e.target.value), draft.ageMax) })}
                className="w-full accent-glow-pink"
              />
              <input
                type="range" min={18} max={60} value={draft.ageMax}
                onChange={(e) => setDraft({ ...draft, ageMax: Math.max(Number(e.target.value), draft.ageMin) })}
                className="w-full accent-glow-pink"
              />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 flex w-full justify-between text-sm font-medium text-slate-300">
              <span>{t('distance')}</span>
              <span className="text-white">{t('upToKm', { km: draft.maxKm })}</span>
            </legend>
            <input
              type="range" min={0.5} max={10} step={0.5} value={draft.maxKm}
              onChange={(e) => setDraft({ ...draft, maxKm: Number(e.target.value) })}
              className="w-full accent-glow-pink"
            />
          </fieldset>

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => setDraft({ ...DEFAULT_FILTERS, intents: draft.intents })}
              className="rounded-xl px-4 py-3 text-sm font-medium text-slate-300 ring-1 ring-white/10"
            >
              {t('reset')}
            </button>
            <button
              onClick={() => {
                onChange(draft);
                setOpen(false);
              }}
              className="flex-1 rounded-xl btn-neon py-3 text-sm font-bold text-white"
            >
              {t('apply', { count: countFor(draft) })}
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
