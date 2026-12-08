import { useEffect, useRef, useState } from 'react';
import type React from 'react';

/**
 * Returns 2 cards per viewport when screen is wide enough (>= 1200px)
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

interface KeyboardSwipeOptions {
  onPrev: () => void;
  onNext: () => void;
  enabled?: boolean;
}

/**
 * Wires global ArrowLeft / ArrowRight navigation (ignoring active inputs)
 * and touch horizontal swipe handlers (ignoring interactive sliders/inputs).
 */
export function useDeckGestures({ onPrev, onNext, enabled = true }: KeyboardSwipeOptions) {
  const touchStartRef = useRef<{ x: number; y: number; ignored: boolean } | null>(null);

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

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    const ignored = Boolean(
      target && (target.closest('input') || target.closest('textarea') || target.closest('table'))
    );
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      ignored,
    };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.ignored || e.changedTouches.length !== 1) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    // Require clear horizontal intent (> 55px and predominantly horizontal)
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0) {
        // Swiped left (pushing next card in)
        onNext();
      } else {
        // Swiped right
        onPrev();
      }
    }
  };

  return { onTouchStart, onTouchEnd };
}
