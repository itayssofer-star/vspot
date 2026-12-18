import { useEffect, useRef, useState } from 'react';
import type { PolishPreset } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import { useMe } from '../../state/MeContext';
import { Logo } from '../../components/Logo';
import { EveningGlow } from '../../components/EveningGlow';
import { Sparkles } from '../../components/Sparkles';
import { PolishedPhoto } from '../../components/PolishedPhoto';
import { SAMPLE_PHOTO } from './samplePhoto';
import { fileToDataUrl } from '../../utils/image';

const PRESETS: PolishPreset[] = ['natural', 'golden', 'neon'];
const POLISH_MS = 1300;

export function PhotoStep({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const { photo, setPhoto, preset, setPreset, name, setName } = useMe();
  const fileRef = useRef<HTMLInputElement>(null);
  const [polishing, setPolishing] = useState(false);
  const [showAfter, setShowAfter] = useState(true);

  const choose = (src: string) => {
    setPhoto(src);
    setShowAfter(true);
    setPolishing(true);
  };

  useEffect(() => {
    if (!polishing) return;
    const id = setTimeout(() => setPolishing(false), POLISH_MS);
    return () => clearTimeout(id);
  }, [polishing]);

  return (
    <div className="relative flex h-full flex-col overflow-y-auto px-5 pb-6 pt-5 animate-fade-in">
      <EveningGlow intensity={0.45} />
      <Sparkles className="opacity-70" />

      <div className="relative flex justify-center">
        <Logo />
      </div>

      <div className="relative mt-6 text-center">
        <h1 className="text-2xl font-bold">{t('photoTitle')}</h1>
        <p className="mt-1 text-sm text-muted">{t('photoSub')}</p>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) fileToDataUrl(file).then(choose).catch(() => undefined);
        }}
      />

      {!photo ? (
        <div className="relative mt-8 flex flex-col items-center gap-3">
          <button
            onClick={() => fileRef.current?.click()}
            className="grid aspect-[4/5] w-56 place-items-center rounded-3xl border-2 border-dashed border-ivory/20 bg-ivory/5 text-ivory-soft transition hover:border-pink/60 hover:bg-ivory/10"
          >
            <span className="flex flex-col items-center gap-2">
              <span className="text-4xl">📸</span>
              <span className="px-4 text-sm font-medium">{t('uploadPhoto')}</span>
            </span>
          </button>
          <button onClick={() => choose(SAMPLE_PHOTO)} className="text-sm font-medium text-pink underline underline-offset-4">
            {t('useSample')}
          </button>
        </div>
      ) : (
        <div className="relative mt-6 flex flex-col items-center">
          <div className="relative w-60">
            <PolishedPhoto
              src={photo}
              preset={preset}
              enhanced={!polishing && showAfter}
              className="aspect-[4/5] w-full rounded-3xl shadow-[0_0_0_2px_#FF1493,0_0_28px_rgba(255,20,147,0.35),0_20px_40px_rgba(0,0,0,0.5)]"
            />
            {polishing && (
              <div className="absolute inset-0 overflow-hidden rounded-3xl">
                <div className="absolute inset-0 bg-ink-950/30" />
                <div className="absolute inset-y-0 w-full bg-linear-to-r from-transparent via-white/35 to-transparent animate-shimmer" />
                <p className="absolute inset-x-0 bottom-4 text-center text-sm font-semibold drop-shadow">{t('polishing')}</p>
              </div>
            )}
            {!polishing && showAfter && (
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-linear-to-r from-[#FF5CAD] to-[#FF1493] px-3 py-1 text-[10px] font-extrabold tracking-[0.12em] text-white shadow-[0_4px_14px_rgba(255,20,147,0.45)] animate-pop">
                PHOTO POLISHED
              </span>
            )}
            {!polishing && (
              <span className="absolute start-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-xs font-semibold backdrop-blur">
                {showAfter ? t('after') : t('before')}
              </span>
            )}
          </div>

          {!polishing && (
            <div className="mt-4 w-full max-w-xs space-y-3 animate-fade-up">
              {/* Before / After toggle */}
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink-950/60 p-1 ring-1 ring-ivory/10">
                {[false, true].map((after) => (
                  <button
                    key={String(after)}
                    onClick={() => setShowAfter(after)}
                    className={`rounded-lg py-2 text-sm font-medium ${showAfter === after ? 'btn-neon' : 'text-ivory-soft'}`}
                  >
                    {after ? t('after') : t('before')}
                  </button>
                ))}
              </div>

              <div className="flex justify-center gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setPreset(p);
                      setShowAfter(true);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 ${
                      preset === p ? 'btn-neon ring-transparent' : 'bg-ivory/5 text-ivory-soft ring-ivory/10'
                    }`}
                  >
                    {t(`preset_${p}`)}
                  </button>
                ))}
              </div>
              <p className="text-center text-[11px] text-muted-dim">{t('polishNote')}</p>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('yourName')}
                maxLength={20}
                dir="auto"
                className="w-full rounded-xl glass-card px-4 py-3 text-sm outline-none placeholder:text-muted-dim focus:border-pink focus:ring-2 focus:ring-pink/60"
              />

              <button onClick={onDone} className="w-full rounded-full btn-neon py-3.5 font-bold">
                {t('enterApp')}
              </button>
              <button onClick={() => fileRef.current?.click()} className="w-full py-1 text-sm text-muted">
                {t('changePhoto')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
