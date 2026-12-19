import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { useMe } from '../../state/MeContext';
import { AiUpgradeBanner } from './AiUpgrade';
import { useI18n } from '../../i18n/I18nProvider';
import type { L } from '../../types';
import { usePersistentState } from '../../hooks/usePersistentState';
import { fileToDataUrl } from '../../utils/image';
import { LogoIcon } from '../../components/Logo';
import { ScrollRow } from '../../components/ScrollRow';

const POLISH_MS = 1300;

/* Obsidian-noir + warm gold palette for this screen only. */
/** Strength of each effect (0–100) plus an optional extra tone filter. */
type Tune = { light: number; blur: number; warm: number; extra?: string };

type Prefs = { saveToProfile: boolean; autoInDates: boolean };
const DEFAULT_PREFS: Prefs = { saveToProfile: true, autoInDates: true };

/** Screen copy in all four languages (layout mirrors automatically for Hebrew / Arabic). */
const TXT = {
  title: { en: 'Upgrade your photo', he: 'שדרוג התמונה שלך', ar: 'حسّن صورتك', ru: 'Улучшите своё фото' },
  sub: { en: 'Automatic evening-light processing for a flattering look', he: 'עיבוד תאורת ערב אוטומטי למראה מחמיא', ar: 'معالجة تلقائية بإضاءة المساء لمظهر جذاب', ru: 'Автоматическая вечерняя обработка света для выигрышного образа' },
  before: { en: 'Before', he: 'לפני', ar: 'قبل', ru: 'До' },
  after: { en: 'After', he: 'אחרי', ar: 'بعد', ru: 'После' },
  polishing: { en: 'Polishing your photo…', he: 'מלטשים את התמונה…', ar: 'نصقل صورتك…', ru: 'Обрабатываем фото…' },
  upload: { en: 'Upload or take a photo', he: 'העלו או צלמו תמונה', ar: 'ارفع أو التقط صورة', ru: 'Загрузите или сделайте фото' },
  uploadHint: { en: 'Tap here to start', he: 'הקישו כאן כדי להתחיל', ar: 'اضغط هنا للبدء', ru: 'Нажмите здесь, чтобы начать' },
  enter: { en: 'Looks great • Enter VibeSpot', he: 'נראה מעולה • כנס ל-VibeSpot', ar: 'تبدو رائعًا • ادخل إلى VibeSpot', ru: 'Отлично • Войти в VibeSpot' },
  change: { en: 'Take or choose another photo', he: 'צלם או בחר תמונה אחרת', ar: 'التقط أو اختر صورة أخرى', ru: 'Сделать или выбрать другое фото' },
  saveToProfile: { en: 'Save photo to profile', he: 'שמור תמונה לפרופיל', ar: 'احفظ الصورة في الملف الشخصي', ru: 'Сохранить фото в профиль' },
  autoInDates: { en: 'Auto-enhance in dates', he: 'הפעל שיפור אוטומטי בדייטים', ar: 'تحسين تلقائي في المواعيد', ru: 'Автоулучшение на свиданиях' },
  sound: { en: 'Experience the entrance · Sound on', he: 'חווה את הכניסה · Sound on', ar: 'عِش تجربة الدخول · مع الصوت', ru: 'Почувствуйте вход · со звуком' },
  tagLight: { en: 'Smart lighting boost', he: 'שיפור תאורה חכמה', ar: 'تحسين إضاءة ذكي', ru: 'Умное улучшение света' },
  tagBlur: { en: 'Soft background blur', he: 'ריכוך וטשטוש רקע', ar: 'تنعيم وتمويه الخلفية', ru: 'Мягкое размытие фона' },
  tagSkin: { en: 'Natural skin tone', he: 'גוון עור טבעי', ar: 'لون بشرة طبيعي', ru: 'Естественный тон кожи' },
  mainSlot: { en: 'Main', he: 'ראשית', ar: 'رئيسية', ru: 'Главное' },
  makeMain: { en: 'Set as main photo', he: 'הפוך לתמונה ראשית', ar: 'اجعلها الصورة الرئيسية', ru: 'Сделать главным фото' },
  photoCount: { en: '{n}/4 photos', he: '{n}/4 תמונות', ar: '{n}/4 صور', ru: 'Фото: {n}/4' },
  mainHint: { en: 'The main photo shows on your profile', he: 'התמונה הראשית מוצגת בפרופיל', ar: 'الصورة الرئيسية تظهر في ملفك', ru: 'Главное фото видно в профиле' },
  addPhoto: { en: 'Add photo {n}', he: 'הוספת תמונה {n}', ar: 'أضف صورة {n}', ru: 'Добавить фото {n}' },
  showPhoto: { en: 'Show photo {n}', he: 'הצגת תמונה {n}', ar: 'اعرض الصورة {n}', ru: 'Показать фото {n}' },
  removePhoto: { en: 'Remove photo', he: 'הסרת תמונה', ar: 'إزالة الصورة', ru: 'Удалить фото' },
} satisfies Record<string, Required<L>>;

/** Look presets (replace the old sliders): each sets lighting, background depth and tone. */
type PresetId = 'classic' | 'impressive' | 'style' | 'cool' | 'casual';
const PRESETS: { id: PresetId; label: Required<L>; tune: Tune }[] = [
  { id: 'classic', label: { en: 'Classic', he: 'קלאסי', ar: 'كلاسيكي', ru: 'Классика' }, tune: { light: 55, blur: 24, warm: 50 } },
  { id: 'impressive', label: { en: 'Impressive', he: 'מרשים', ar: 'مُبهر', ru: 'Эффектно' }, tune: { light: 85, blur: 48, warm: 60, extra: 'contrast(1.06) saturate(1.08)' } },
  { id: 'style', label: { en: 'Style', he: 'סטייל', ar: 'أنيق', ru: 'Стиль' }, tune: { light: 60, blur: 62, warm: 28, extra: 'contrast(1.1)' } },
  { id: 'cool', label: { en: 'Cool', he: 'מגניב', ar: 'رائع', ru: 'Круто' }, tune: { light: 52, blur: 32, warm: 4, extra: 'hue-rotate(-8deg) saturate(0.94)' } },
  { id: 'casual', label: { en: 'Effortless', he: 'זרוק', ar: 'عفوي', ru: 'Небрежно' }, tune: { light: 36, blur: 10, warm: 36, extra: 'contrast(0.97)' } },
];

/* ---------- Small icons ---------- */
function Check({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function PortraitIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="12" cy="10" r="2.6" />
      <path d="M7.5 18c.9-2.2 2.6-3.3 4.5-3.3s3.6 1.1 4.5 3.3" strokeLinecap="round" />
    </svg>
  );
}
function CameraIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.4-2h5l1.4 2h1.6A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5v-8Z" strokeLinejoin="round" />
      <circle cx="12" cy="12.5" r="3.3" />
    </svg>
  );
}
function SpeakerIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z" strokeLinejoin="round" />
      <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" strokeLinecap="round" />
    </svg>
  );
}

/** Round gold sparkle emblem with soundwave bars fanning out left and right. */
function SoundwaveEmblem() {
  // Symmetric bar heights, tallest next to the emblem, fading outward
  const bars = [16, 22, 13, 26, 18, 30, 20, 14, 24, 11, 17, 9, 12, 7, 9, 5];
  return (
    <svg viewBox="0 0 240 56" className="h-[min(3rem,6dvh)] w-auto" aria-hidden>
      <defs>
        <linearGradient id="pe-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBE7B8" />
          <stop offset="1" stopColor="#C9973F" />
        </linearGradient>
        <radialGradient id="pe-core" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#2A1D0E" />
          <stop offset="1" stopColor="#0C0806" />
        </radialGradient>
      </defs>
      {bars.map((h, i) => {
        const dx = 30 + i * 5.2;
        const o = 0.8 * Math.pow(1 - i / bars.length, 1.6) + 0.04;
        return [120 - dx, 120 + dx].map((x) => (
          <rect key={`${i}-${x}`} x={x - 0.45} y={28 - (h * 0.85) / 2} width="0.9" height={h * 0.85} rx="0.45" fill="#D4AF6A" opacity={o} />
        ));
      })}
      <circle cx="120" cy="28" r="22" fill="url(#pe-core)" stroke="url(#pe-gold)" strokeWidth="1.6" />
      <circle cx="120" cy="28" r="25.5" fill="none" stroke="#D4AF6A" strokeOpacity="0.25" strokeWidth="1" />
      <path d="M120 16c1.2 6.4 4.4 9.6 10.8 10.8-6.4 1.2-9.6 4.4-10.8 10.8-1.2-6.4-4.4-9.6-10.8-10.8 6.4-1.2 9.6-4.4 10.8-10.8Z" fill="url(#pe-gold)" />
      <path d="M141 6c.5 2.4 1.5 3.4 3.9 3.9-2.4.5-3.4 1.5-3.9 3.9-.5-2.4-1.5-3.4-3.9-3.9 2.4-.5 3.4-1.5 3.9-3.9Z" fill="#FBE7B8" />
      <path d="M100 43c.4 1.7 1.1 2.4 2.8 2.8-1.7.4-2.4 1.1-2.8 2.8-.4-1.7-1.1-2.4-2.8-2.8 1.7-.4 2.4-1.1 2.8-2.8Z" fill="#D4AF6A" opacity="0.85" />
    </svg>
  );
}

function FeatureTag({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.045] px-2 py-1 text-[10.5px] font-medium leading-none text-[#E8E2D6]">
      {icon}
      {children}
    </span>
  );
}

/**
 * Photo upgrade step (always Hebrew/RTL): square before/after split, five look-preset pills, bronze entry button,
 * feature tags, preferences and a sound line. Designed to fit one phone screen without scrolling.
 */
export function PhotoStep({ onDone }: { onDone: () => void }) {
  const { photos, setPhotoAt, makeMain } = useMe();
  const { l, dir, lang } = useI18n();
  /** Slot shown in the big before/after frame; slot 0 is the main photo. */
  const [active, setActive] = useState(0);
  const src = photos[active];
  const filled = photos.filter(Boolean).length;
  const fileRef = useRef<HTMLInputElement>(null);
  /** Slot the file picker fills. */
  const target = useRef(0);
  const [polishing, setPolishing] = useState(false);
  // Preset resets to "Classic" on every visit
  const [presetId, setPresetId] = useState<PresetId>('classic');
  const tune = PRESETS.find((p) => p.id === presetId)!.tune;
  const [prefs, setPrefs] = usePersistentState<Prefs>('photoPrefs', DEFAULT_PREFS);
  /** Divider position, % from the left. Drag the photo to move it. */
  const [split, setSplit] = useState(50);
  const dragging = useRef(false);

  const choose = (next: string) => {
    setPhotoAt(target.current, next);
    setActive(target.current);
    setSplit(50);
    setPolishing(true);
  };

  const enter = () => onDone();
  const pick = (slot = active) => {
    target.current = slot;
    fileRef.current?.click();
  };
  const remove = (slot: number) => {
    setPhotoAt(slot, null);
    // The main slot never stays empty while other photos exist
    if (slot === 0) {
      const next = photos.findIndex((p, i) => i > 0 && p);
      if (next > 0) makeMain(next);
    }
    setActive(0);
  };
  const fill = (txt: Required<L>, n: number) => l(txt).replace('{n}', String(n));

  useEffect(() => {
    if (!polishing) return;
    const id = setTimeout(() => setPolishing(false), POLISH_MS);
    return () => clearTimeout(id);
  }, [polishing]);

  const moveSplit = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSplit(Math.min(92, Math.max(8, ((e.clientX - r.left) / r.width) * 100)));
  };

  // Simulated polish driven by the chosen preset (0–100 each)
  const afterFilter = `brightness(${0.92 + tune.light * 0.0008}) contrast(${1.05 + tune.blur * 0.001}) saturate(${1.03 + tune.warm * 0.002}) sepia(${tune.warm * 0.0011}) ${tune.extra ?? ''}`;
  // Depth: only the outer corners soften; the face and shirt stay fully sharp
  const bgBlur = tune.blur * 0.035;
  const sharpMask = 'radial-gradient(ellipse 62% 78% at 50% 48%, transparent 72%, #000 100%)';
  const afterClip: CSSProperties = { clipPath: `inset(0 0 0 ${split}%)` };

  const togglePref = (k: keyof Prefs) => setPrefs({ ...prefs, [k]: !prefs[k] });

  return (
    <div
      dir={dir}
      lang={lang}
      className="relative flex h-full flex-col items-center overflow-y-auto px-4 [&>*]:shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(min(1rem,2dvh),env(safe-area-inset-top))] animate-fade-in"
      style={{
        // Obsidian noir (#06040A → #110B18) with soft amber ambience
        background:
          'radial-gradient(ellipse 60% 22% at 50% 4%, rgba(212,175,106,0.16), transparent 70%), radial-gradient(ellipse 70% 30% at 50% 47%, rgba(212,175,106,0.07), transparent 70%), radial-gradient(ellipse 60% 25% at 50% 86%, rgba(176,122,44,0.12), transparent 70%), linear-gradient(180deg, #06040A 0%, #0B0711 50%, #110B18 100%)',
      }}
    >
      {/* Emblem + tight title block */}
      <SoundwaveEmblem />
      <h1 className="mt-1.5 text-center text-[23px] font-semibold leading-tight tracking-[-0.01em] text-white">{l(TXT.title)} ✨</h1>
      <p className="mt-0.5 text-center text-[13.5px] leading-snug text-[#BDB6C6]">{l(TXT.sub)}</p>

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

      {/* Square 1:1 frame, thin champagne→gold edge with a warm glow */}
      <div
        className="relative mt-[min(0.85rem,1.6dvh)] w-[min(290px,80%,max(22dvh,calc(100dvh-716px)))] shrink-0 rounded-[16px] p-px shadow-[10px_0_24px_-12px_rgba(212,175,106,0.6)]"
        style={{ background: src ? 'linear-gradient(90deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.1) 49%, #D9AE62 51%, #F0C77E 100%)' : 'rgba(229,193,123,0.35)' }}
      >
        <div
          className="relative aspect-square touch-none select-none overflow-hidden rounded-[15px] bg-[#120C10]"
          onPointerDown={(e) => {
            if (!src) return;
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            moveSplit(e);
          }}
          onPointerMove={(e) => dragging.current && moveSplit(e)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          {/* Empty slot: prompt to upload or take a photo */}
          {!src && (
            <button
              onClick={() => pick()}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[radial-gradient(ellipse_at_center,rgba(160,112,58,0.10),transparent_70%)] text-center"
            >
              <span className="grid size-16 place-items-center rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/[0.06] text-[#D4AF6A] shadow-[0_0_20px_-6px_rgba(160,112,58,0.7)]">
                <CameraIcon className="size-7" />
              </span>
              <span className="text-[15px] font-semibold text-white">{l(TXT.upload)}</span>
              <span className="text-[12px] text-[#A9A2B2]">{l(TXT.uploadHint)}</span>
            </button>
          )}

          {/* Before: the original, slightly cool */}
          {src && <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ filter: 'saturate(0.92) brightness(0.96)' }} />}

          {/* After: tuned polish, revealed right of the divider */}
          {src && !polishing && (
            <div className="absolute inset-0" style={afterClip}>
              <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ filter: afterFilter }} />
              <img
                src={src}
                alt=""
                aria-hidden
                draggable={false}
                className="absolute inset-0 size-full object-cover"
                style={{ filter: `blur(${bgBlur}px) ${afterFilter}`, WebkitMaskImage: sharpMask, maskImage: sharpMask }}
              />
              <div className="absolute inset-0 mix-blend-soft-light" style={{ background: `rgba(230,150,80,${tune.warm * 0.0026})` }} />
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 60% 45% at 55% 28%, rgba(255,205,140,${tune.light * 0.0008}), transparent 65%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.34))`,
                }}
              />
            </div>
          )}

          {polishing && (
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute inset-y-0 w-full bg-linear-to-r from-transparent via-white/25 to-transparent animate-shimmer" />
              <p className="absolute inset-x-0 bottom-6 text-center text-sm font-semibold text-white drop-shadow">{l(TXT.polishing)}</p>
            </div>
          )}

          {src && !polishing && (
            <>
              {/* Thin center split line */}
              <div
                aria-hidden
                className="absolute inset-y-0 w-px -translate-x-1/2 bg-[#F6E6C4] shadow-[0_0_6px_rgba(246,230,196,0.7)]"
                style={{ left: `${split}%` }}
              />
              <span className="absolute left-2 top-2 rounded-full border border-white/15 bg-black/45 px-2.5 py-[3px] text-[11.5px] font-medium leading-none text-white backdrop-blur">
                {l(TXT.before)}
              </span>
              <span className="absolute right-2 top-2 rounded-full border border-[#D4AF6A]/45 bg-[rgba(110,74,22,0.55)] px-2.5 py-[3px] text-[11.5px] font-medium leading-none text-white backdrop-blur">
                {l(TXT.after)} ✨
              </span>
            </>
          )}
        </div>

        {/* PHOTO POLISHED: narrow bronze pill over the bottom edge */}
        {src && !polishing && (
          <span
            className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-[#D4AF6A]/55 bg-linear-to-r from-[#3A2410] via-[#7A4E24] to-[#3A2410] px-2.5 py-[3px] text-[9.5px] font-semibold tracking-[0.08em] text-white shadow-[0_2px_10px_-2px_rgba(122,83,32,0.8)]"
            dir="ltr"
          >
            ✨ PHOTO POLISHED
          </span>
        )}
      </div>

      {/* 4 photo slots: the first is the main photo; tap a filled slot to show it above, an empty one to add */}
      <div className="mt-[min(1.35rem,2.6dvh)] w-full max-w-[300px]">
        <ul className="grid grid-cols-4 gap-2">
          {photos.map((p, i) => {
            const on = i === active;
            return (
              <li key={i} className="relative">
                <button
                  type="button"
                  onClick={() => (p ? setActive(i) : pick(i))}
                  aria-label={fill(p ? TXT.showPhoto : TXT.addPhoto, i + 1)}
                  aria-pressed={p ? on : undefined}
                  className={`relative block aspect-square w-full overflow-hidden rounded-xl transition ${
                    p
                      ? on
                        ? 'ring-2 ring-[#D4AF6A] shadow-[0_0_14px_-3px_rgba(212,175,106,0.8)]'
                        : 'ring-1 ring-white/15 opacity-80 hover:opacity-100'
                      : i === 0
                        ? 'border border-dashed border-[#D4AF6A]/70 bg-[#D4AF6A]/[0.07]'
                        : 'border border-dashed border-white/20 bg-white/[0.03] hover:border-[#D4AF6A]/50'
                  }`}
                >
                  {p ? (
                    <img src={p} alt="" draggable={false} className="size-full object-cover" style={{ filter: afterFilter }} />
                  ) : (
                    <span className={`grid size-full place-items-center text-[22px] font-light leading-none ${i === 0 ? 'text-[#E5C17B]' : 'text-white/35'}`}>+</span>
                  )}
                  {i === 0 && (
                    <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(58,36,16,0.92)_45%)] pb-[3px] pt-2 text-center text-[10px] font-bold leading-none text-[#F6E3B8]">
                      ★ {l(TXT.mainSlot)}
                    </span>
                  )}
                </button>
                {p && (
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    aria-label={l(TXT.removePhoto)}
                    className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center rounded-full border border-white/25 bg-[#0B0711] text-[11px] leading-none text-white/85 shadow"
                  >
                    ×
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-1.5 flex items-center justify-between text-[11.5px]">
          <span className="text-[#A9A2B2]">{fill(TXT.photoCount, filled)}</span>
          {active > 0 && src ? (
            <button
              type="button"
              onClick={() => {
                makeMain(active);
                setActive(0);
              }}
              className="font-semibold text-[#E5C17B] underline decoration-[#D4AF6A]/50 underline-offset-2"
            >
              ★ {l(TXT.makeMain)}
            </button>
          ) : (
            <span className="text-[#8F8899]">{l(TXT.mainHint)}</span>
          )}
        </div>
      </div>

      {/* AI upgrade offer (payment placeholder) + before/after preview */}
      <AiUpgradeBanner photo={src ?? photos.find(Boolean) ?? null} />

      {/* Look presets: horizontally scrollable pills (swipe / drag / wheel); edges fade so the next pill peeks in */}
      <div role="radiogroup" aria-label={l(TXT.title)} className="mt-[min(0.6rem,1.2dvh)] w-full max-w-[330px]">
        <ScrollRow
          arrowTop={21}
          className="gap-2 px-1 py-1.5 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
        >
          {PRESETS.map((p) => {
            const on = p.id === presetId;
            return (
              <li key={p.id} className="shrink-0">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={polishing}
                  onClick={() => setPresetId(p.id)}
                  className={`flex h-[38px] min-w-[96px] items-center justify-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold transition-[background,border-color,color,box-shadow] duration-300 ${
                    on
                      ? 'border-[#D4AF6A] bg-[linear-gradient(180deg,rgba(122,78,36,0.85),rgba(58,36,16,0.92))] text-[#F6EBD3] shadow-[0_0_16px_-3px_rgba(212,175,106,0.75),inset_0_1px_0_rgba(255,236,200,0.18)]'
                      : 'border-white/12 bg-white/[0.04] text-[#BDB6C6] hover:border-[#D4AF6A]/45 hover:text-[#ECE6DA]'
                  }`}
                >
                  {p.id === 'classic' && <LogoIcon size={18} animated={false} />}
                  {l(p.label)}
                </button>
              </li>
            );
          })}
        </ScrollRow>
      </div>

      {/* Main entry button: wide and slim, dark amber-bronze with a glowing gold edge */}
      <button
        onClick={enter}
        className="mt-[min(1rem,2dvh)] flex w-full max-w-[330px] shrink-0 items-center justify-center gap-2.5 rounded-full border border-[#D4AF6A]/70 bg-[linear-gradient(180deg,#7A4E24_0%,#5A3818_55%,#3A2410_100%)] py-[7px] text-[15px] font-semibold text-[#F6EBD3] shadow-[0_0_20px_-6px_rgba(160,112,58,0.7),inset_0_1px_0_rgba(255,236,200,0.16)] transition hover:brightness-110 active:scale-[0.99]"
      >
        <span>{l(TXT.enter)}</span>
        <svg viewBox="0 0 24 24" className="size-[18px] text-white/90" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Change photo link */}
      <button
        onClick={() => pick()}
        className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-[#D4AF6A] underline decoration-[#D4AF6A]/55 underline-offset-[3px]"
      >
        <CameraIcon className="size-4" />
        {l(TXT.change)}
      </button>

      {/* Feature tags */}
      <div className="mt-2.5 flex w-full max-w-[350px] flex-wrap justify-center gap-1.5">
        <FeatureTag icon={<Check className="size-3 text-[#D4AF6A]" />}>{l(TXT.tagLight)}</FeatureTag>
        <FeatureTag icon={<PortraitIcon className="size-3 text-[#D4AF6A]" />}>{l(TXT.tagBlur)}</FeatureTag>
        <FeatureTag icon={<Check className="size-3 text-[#D4AF6A]" />}>{l(TXT.tagSkin)}</FeatureTag>
      </div>

      {/* Preference micro-toggles */}
      <div className="mt-2 flex items-center justify-center gap-5 text-[11px] text-[#A9A2B2]">
        {(['saveToProfile', 'autoInDates'] as const).map((k) => (
          <button
            key={k}
            role="switch"
            aria-checked={prefs[k]}
            onClick={() => togglePref(k)}
            className="flex items-center gap-1"
          >
            <Check className={`size-3 transition ${prefs[k] ? 'text-[#D4AF6A]' : 'text-white/20'}`} />
            {l(TXT[k])}
          </button>
        ))}
      </div>

      {/* Sound line: replays the intro chime */}
      <button
        onClick={() => (window as Window & { __playChime?: () => void }).__playChime?.()}
        className="mt-[min(0.625rem,1.2dvh)] flex items-center gap-1.5 text-[12px] text-[#8F8899]"
      >
        <span>{l(TXT.sound)}</span>
        <SpeakerIcon className="size-4" />
      </button>
    </div>
  );
}
