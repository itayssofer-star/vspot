import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Horizontal row that scrolls everywhere: native swipe on touch screens, click-and-drag and the mouse wheel on
 * desktop, plus subtle gold arrows on devices with a mouse (hidden on touch). Works in RTL and LTR.
 */
export function ScrollRow({ className = '', outerClassName = '', arrowTop = 26, children }: { className?: string; outerClassName?: string; /** px from the top of the list to the avatar centre */ arrowTop?: number; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [can, setCan] = useState({ left: false, right: false });
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const rtl = getComputedStyle(el).direction === 'rtl';
    // In RTL, scrollLeft runs from 0 (start, right edge) to -max
    const fromLeft = rtl ? max + el.scrollLeft : el.scrollLeft;
    setCan({ left: fromLeft > 2, right: fromLeft < max - 2 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true });
    // Language switch flips RTL/LTR without resizing: re-measure
    const dirObs = new MutationObserver(update);
    dirObs.observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
    // Vertical mouse wheel → horizontal scroll (only when the row can actually scroll)
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      el.scrollBy({ left: getComputedStyle(el).direction === 'rtl' ? -e.deltaY : e.deltaY });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      ro.disconnect();
      mo.disconnect();
      dirObs.disconnect();
      el.removeEventListener('wheel', onWheel);
    };
  }, [update]);

  // Mouse drag to scroll (touch keeps native momentum scrolling)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startScroll: ref.current.scrollLeft };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = ref.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.style.scrollBehavior = 'auto';
      el.style.cursor = 'grabbing';
    }
    if (d.moved) el.scrollLeft = d.startScroll - dx;
  };
  const endDrag = () => {
    const el = ref.current;
    drag.current.active = false;
    if (el) {
      el.style.scrollBehavior = '';
      el.style.cursor = '';
    }
  };
  // A drag shouldn't count as a tap on the avatar under the cursor
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  const page = (sign: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: sign * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  const arrow =
    'absolute top-[var(--arrow-top)] z-10 hidden size-8 -translate-y-1/2 place-items-center rounded-full border border-[#D4AF6A]/60 bg-[#06040A]/85 text-[#E5C17B] shadow-[0_0_12px_-3px_rgba(212,175,106,0.6)] backdrop-blur-sm transition hover:bg-[#3A2410] [@media(hover:hover)_and_(pointer:fine)]:grid';

  return (
    <div className={`relative ${outerClassName}`} style={{ ['--arrow-top' as string]: `${arrowTop}px` }}>
      <ul
        ref={ref}
        onScroll={update}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className={`no-scrollbar flex select-none overflow-x-auto overscroll-x-contain scroll-smooth [@media(hover:hover)_and_(pointer:fine)]:cursor-grab ${className}`}
      >
        {children}
      </ul>
      {can.left && (
        <button type="button" aria-label="‹" onClick={() => page(-1)} className={`${arrow} left-1`}>
          <Chevron flip />
        </button>
      )}
      {can.right && (
        <button type="button" aria-label="›" onClick={() => page(1)} className={`${arrow} right-1`}>
          <Chevron />
        </button>
      )}
    </div>
  );
}

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" className={`size-4 ${flip ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m9 5 7 7-7 7" />
  </svg>
);
