import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { L } from '../../types';
import { useI18n } from '../../i18n/I18nProvider';
import samplePhoto from '../../assets/profiles/maya.jpg';

const TXT = {
  title: { en: 'Want to upgrade your photos with AI? ✨', he: 'רוצה לשדרג את התמונות שלך עם AI? ✨', ar: 'تريد تحسين صورك بالذكاء الاصطناعي؟ ✨', ru: 'Улучшить фото с помощью ИИ? ✨' },
  sub: { en: 'Pro-level lighting, sharpness and quality for just ₪5', he: 'שיפור תאורה, חדות ואיכות ברמה מקצועית ב-5 ₪ בלבד', ar: 'تحسين الإضاءة والحدة والجودة باحتراف مقابل 5 ₪ فقط', ru: 'Свет, резкость и качество профуровня всего за 5 ₪' },
  buy: { en: 'Upgrade now for ₪5', he: 'שדרג עכשיו ב-5 ₪', ar: 'حسّن الآن مقابل 5 ₪', ru: 'Улучшить за 5 ₪' },
  preview: { en: 'Want to see how it looks first?', he: 'רוצה לראות איך זה נראה לפני?', ar: 'تريد أن ترى النتيجة أولًا؟', ru: 'Посмотреть, как это выглядит?' },
  soon: { en: 'Secure payment is coming soon — we’ll let you know ✨', he: 'התשלום המאובטח יעלה בקרוב — נעדכן אותך ✨', ar: 'الدفع الآمن قريبًا — سنخبرك ✨', ru: 'Безопасная оплата скоро — мы сообщим ✨' },
  modalTitle: { en: 'This is the AI upgrade', he: 'ככה נראה שדרוג ה-AI', ar: 'هكذا يبدو التحسين بالذكاء الاصطناعي', ru: 'Так выглядит ИИ-улучшение' },
  modalSub: { en: 'Drag the line to compare', he: 'גרור/י את הקו כדי להשוות', ar: 'اسحب الخط للمقارنة', ru: 'Перетащите линию, чтобы сравнить' },
  yourPhoto: { en: 'Your photo', he: 'התמונה שלך', ar: 'صورتك', ru: 'Ваше фото' },
  example: { en: 'Example', he: 'דוגמה', ar: 'مثال', ru: 'Пример' },
  before: { en: 'Before', he: 'לפני', ar: 'قبل', ru: 'До' },
  after: { en: 'AI ✨', he: 'AI ✨', ar: 'AI ✨', ru: 'AI ✨' },
  f1: { en: 'Studio lighting', he: 'תאורת סטודיו', ar: 'إضاءة استوديو', ru: 'Студийный свет' },
  f2: { en: 'Crisp detail', he: 'חדות ופרטים', ar: 'حدة وتفاصيل', ru: 'Чёткие детали' },
  f3: { en: 'HD quality', he: 'איכות HD', ar: 'جودة HD', ru: 'Качество HD' },
  close: { en: 'Close', he: 'סגור', ar: 'إغلاق', ru: 'Закрыть' },
} satisfies Record<string, Required<L>>;

/** Simulated AI enhancement (placeholder until the real API is connected). */
const AI_FILTER = 'brightness(1.08) contrast(1.14) saturate(1.16) sepia(0.06)';

function Spark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2.5c.9 5 3.5 7.6 8.5 8.5-5 .9-7.6 3.5-8.5 8.5-.9-5-3.5-7.6-8.5-8.5 5-.9 7.6-3.5 8.5-8.5Z" />
      <path d="M19 2c.3 1.6 1 2.3 2.6 2.6-1.6.3-2.3 1-2.6 2.6-.3-1.6-1-2.3-2.6-2.6C18 4.3 18.7 3.6 19 2Z" opacity="0.7" />
    </svg>
  );
}

/** Banner under the photo slots: pay-to-upgrade (placeholder) + a before/after preview. */
export function AiUpgradeBanner({ photo }: { photo: string | null }) {
  const { l } = useI18n();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(false), 3200);
    return () => clearTimeout(id);
  }, [notice]);

  const buy = () => {
    setOpen(false);
    setNotice(true);
  };

  return (
    <>
      <section className="relative mt-[min(0.8rem,1.6dvh)] w-full max-w-[330px] overflow-hidden rounded-2xl border border-[#D4AF6A]/45 bg-[linear-gradient(160deg,rgba(90,56,24,0.55)_0%,rgba(36,22,12,0.85)_55%,rgba(18,12,10,0.95)_100%)] px-3.5 py-3 shadow-[0_0_22px_-10px_rgba(212,175,106,0.7),inset_0_1px_0_rgba(255,236,200,0.1)]">
        <span aria-hidden className="pointer-events-none absolute -end-6 -top-8 size-24 rounded-full bg-[radial-gradient(circle,rgba(240,205,140,0.22),transparent_70%)]" />
        <h2 className="relative text-[14.5px] font-bold leading-snug text-[#F6EBD3]">{l(TXT.title)}</h2>
        <p className="relative mt-0.5 text-[12px] leading-snug text-[#CDBFA6]">{l(TXT.sub)}</p>
        <div className="relative mt-2.5 flex gap-1.5">
          <button
            type="button"
            onClick={buy}
            className="flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#F3DCA6]/70 px-3 bg-[linear-gradient(180deg,#F0D49A_0%,#D4AF6A_45%,#9C6B32_100%)] text-[12.5px] font-bold text-[#1C1108] shadow-[0_0_14px_-4px_rgba(212,175,106,0.8),inset_0_1px_0_rgba(255,255,255,0.45)] transition active:scale-[0.98]"
          >
            <Spark className="size-3.5" />
            {l(TXT.buy)}
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-9 min-w-0 flex-1 whitespace-nowrap rounded-full border border-[#D4AF6A]/60 px-2 text-[10.5px] font-semibold text-[#E5C17B] transition hover:bg-[#D4AF6A]/10 active:scale-[0.98]"
          >
            {l(TXT.preview)}
          </button>
        </div>
        {notice && (
          <p role="status" className="relative mt-2 text-center text-[11.5px] font-medium text-[#F0DDB4] animate-fade-up">
            {l(TXT.soon)}
          </p>
        )}
      </section>
      {open && <AiPreviewModal photo={photo} onClose={() => setOpen(false)} onBuy={buy} />}
    </>
  );
}

function AiPreviewModal({ photo, onClose, onBuy }: { photo: string | null; onClose: () => void; onBuy: () => void }) {
  const { l, dir } = useI18n();
  const src = photo ?? samplePhoto;
  const [split, setSplit] = useState(50);
  const dragging = useRef(false);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setSplit(Math.min(94, Math.max(6, ((e.clientX - r.left) / r.width) * 100)));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div dir={dir} role="dialog" aria-modal="true" aria-label={l(TXT.modalTitle)} className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-[360px] rounded-3xl border border-[#D4AF6A]/50 bg-[linear-gradient(180deg,#1E140C,#0B0711)] p-4 shadow-[0_0_40px_-12px_rgba(212,175,106,0.7)] preview-pop">
        <button
          type="button"
          onClick={onClose}
          aria-label={l(TXT.close)}
          className="absolute end-3 top-3 grid size-8 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white/80"
        >
          ✕
        </button>
        <h3 className="flex items-center gap-1.5 pe-9 text-[17px] font-bold text-[#F6EBD3]">
          <Spark className="size-4 text-[#E5C17B]" />
          {l(TXT.modalTitle)}
        </h3>
        <p className="mt-0.5 text-[12px] text-[#A9A2B2]">
          {l(photo ? TXT.yourPhoto : TXT.example)} · {l(TXT.modalSub)}
        </p>

        <div
          className="relative mt-3 aspect-[4/5] touch-none select-none overflow-hidden rounded-2xl border border-[#D4AF6A]/40 bg-[#120C10]"
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={(e) => dragging.current && move(e)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          {/* Before: flatter, softer, a little dim */}
          <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ filter: 'brightness(0.88) contrast(0.92) saturate(0.85) blur(0.6px)' }} />
          {/* After: AI-enhanced, right of the line */}
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
            <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ filter: AI_FILTER }} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_55%_30%,rgba(255,215,160,0.16),transparent_65%)]" />
          </div>
          <div aria-hidden className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#F6E6C4] shadow-[0_0_8px_rgba(246,230,196,0.8)]" style={{ left: `${split}%` }}>
            <span className="absolute left-1/2 top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#D4AF6A] bg-[#1E140C] text-[12px] text-[#F6E3B8]" dir="ltr">
              ‹›
            </span>
          </div>
          <span className="absolute left-2 top-2 rounded-full border border-white/15 bg-black/50 px-2.5 py-[3px] text-[11px] font-medium text-white" dir="ltr">
            {l(TXT.before)}
          </span>
          <span className="absolute right-2 top-2 rounded-full border border-[#D4AF6A]/50 bg-[rgba(110,74,22,0.65)] px-2.5 py-[3px] text-[11px] font-semibold text-white" dir="ltr">
            {l(TXT.after)}
          </span>
        </div>

        <ul className="mt-3 flex justify-center gap-2 text-[11.5px] text-[#E5D7BC]">
          {[TXT.f1, TXT.f2, TXT.f3].map((f) => (
            <li key={f.en} className="rounded-full border border-[#D4AF6A]/30 bg-[#3A2410]/50 px-2.5 py-1">
              ✓ {l(f)}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onBuy}
          className="mt-3.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[#F3DCA6]/70 bg-[linear-gradient(180deg,#F0D49A_0%,#D4AF6A_45%,#9C6B32_100%)] text-[14.5px] font-bold text-[#1C1108] shadow-[0_0_18px_-4px_rgba(212,175,106,0.85)] active:scale-[0.99]"
        >
          <Spark className="size-4" />
          {l(TXT.buy)}
        </button>
      </div>
    </div>
  );
}
