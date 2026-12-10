import { useEffect, useState } from 'react';

/**
 * Returns 2 cards per viewport when screen is wide enough (>= breakpointPx)
 * to comfortably show two fixed-width (~550px) cards side-by-side,
 * and 1 card per viewport on narrower screens / mobile.
 */
export function useResponsiveCardsPerPage(breakpointPx = 1200): 1 | 2 {
  const [cardsPerPage, setCardsPerPage] = useState<1 | 2>(() => {
    if (typeof window === 'undefined') return 1;
    return window.innerWidth >= breakpointPx ? 2 : 1;
  });

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${breakpointPx}px)`);
    const update = () => setCardsPerPage(mq.matches ? 2 : 1);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpointPx]);

  return cardsPerPage;
}

/**
 * Enables touch swipe gestures ONLY on touch-primary devices (phones & tablets).
 * On desktop browsers with a fine pointer + hover (mouse/trackpad), swipe gestures
 * are disabled so users can freely select text/code while still enjoying slide animations.
 */
export function useTouchSwipeEnabled(): boolean {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isFineHoverDesktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const hasCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    return hasCoarsePointer || (!isFineHoverDesktop && navigator.maxTouchPoints > 0);
  });

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const update = () => {
      setEnabled(coarseMq.matches || (!fineMq.matches && navigator.maxTouchPoints > 0));
    };
    update();
    fineMq.addEventListener('change', update);
    coarseMq.addEventListener('change', update);
    return () => {
      fineMq.removeEventListener('change', update);
      coarseMq.removeEventListener('change', update);
    };
  }, []);

  return enabled;
}

interface KeyboardNavOptions {
  onPrev: () => void;
  onNext: () => void;
  enabled?: boolean;
}

/**
 * Wires global ArrowLeft / ArrowRight navigation (ignoring active inputs)
 * and blurs previously focused buttons to prevent lingering focus rings.
 */
export function useDeckKeyboardNav({ onPrev, onNext, enabled = true }: KeyboardNavOptions) {
  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
          return;
        }
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPrev, onNext, enabled]);
}

/**
 * Smoothly aligns the top edge of a card deck directly below the sticky header,
 * keeping upper chapter-navigation / filter boxes completely scrolled out of view.
 */
export function scrollToCardsTop(el: HTMLElement | null, gapBelowHeaderPx = 10) {
  if (!el || typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    const header = document.querySelector('header');
    const headerBottom = header ? header.getBoundingClientRect().bottom : 60;
    const targetTop = Math.max(0, headerBottom) + gapBelowHeaderPx;
    const rect = el.getBoundingClientRect();
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const rawDestY = Math.max(0, Math.round(window.scrollY + rect.top - targetTop));
    const clampedDestY = Math.min(rawDestY, maxScroll);
    if (Math.abs(window.scrollY - clampedDestY) <= 10) return;
    window.scrollTo({
      top: clampedDestY,
      behavior: 'smooth',
    });
  });
}

