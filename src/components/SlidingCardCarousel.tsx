import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useTouchSwipeEnabled } from '../hooks/useCardDeckNavigation';

export interface CarouselItem {
  key: string;
  role: 'prev' | 'visible' | 'next';
  node: React.ReactNode;
}

export interface SlidingCardCarouselHandle {
  /** Animate smoothly by 1 card width on the GPU and commit the state update on completion. */
  animateStep: (dir: 1 | -1, onCommit: () => void) => void;
  /**
   * Animate smoothly by a full spread width (2 card widths on 2-card view,
   * 1 card width on 1-card view) — ideal for whole-chapter or multi-card jumps.
   */
  animateSpread: (dir: 1 | -1, outgoingSnapshot: React.ReactNode, onCommit: () => void) => void;
}

interface SlidingCardCarouselProps {
  /** Number of simultaneously visible cards (1 on mobile/single-card view, 2 on wide deck). */
  visibleCount: 1 | 2;
  /** Gap between adjacent cards in px (default 24 to match gap-6). */
  gapPx?: number;
  /** Ordered flat track items: [prev?, ...visible, next?] with stable keys across steps. */
  items: CarouselItem[];
  /** Whether swiping right (to previous) is allowed (prev card or prev chapter exists). */
  canGoPrev: boolean;
  /** Whether swiping left (to next) is allowed (next card or next chapter exists). */
  canGoNext: boolean;
  /** Called when a finger swipe commits to previous or next. */
  onSwipePrev: () => void;
  onSwipeNext: () => void;
  /** Changes whenever active position/deck changes so layout snaps cleanly with zero flicker. */
  positionKey: string;
  /** Container width classes (e.g. "max-w-[1140px] mx-auto"). */
  className?: string;
}

const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const STEP_DURATION_MS = 230;
const SPREAD_DURATION_MS = 280;

function isInsideScrollableHorizontal(target: HTMLElement | null, boundary: HTMLElement | null): boolean {
  let el = target;
  while (el && el !== boundary) {
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
      return true;
    }
    if (el.hasAttribute('data-no-swipe')) {
      return true;
    }
    if (el.scrollWidth > el.clientWidth + 4) {
      const style = window.getComputedStyle(el);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export const SlidingCardCarousel = forwardRef<SlidingCardCarouselHandle, SlidingCardCarouselProps>(
  (
    {
      visibleCount,
      gapPx = 24,
      items,
      canGoPrev,
      canGoNext,
      onSwipePrev,
      onSwipeNext,
      positionKey,
      className = '',
    },
    ref
  ) => {
    const swipeEnabled = useTouchSwipeEnabled();

    const clipRef = useRef<HTMLDivElement | null>(null);
    const measureRef = useRef<HTMLDivElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);

    const [viewportWidth, setViewportWidth] = useState(0);
    const [spreadOverlay, setSpreadOverlay] = useState<{
      dir: 1 | -1;
      snapshot: React.ReactNode;
    } | null>(null);

    const pendingCommitRef = useRef<(() => void) | null>(null);
    const animTimerRef = useRef<number | null>(null);
    const isAnimatingRef = useRef(false);

    const hasPrevItem = items.some((it) => it.role === 'prev');
    const hasNextItem = items.some((it) => it.role === 'next');

    const cardWidth =
      viewportWidth > 0
        ? visibleCount === 2
          ? (viewportWidth - gapPx) / 2
          : viewportWidth
        : 0;
    const stepPx = cardWidth > 0 ? cardWidth + gapPx : 0;
    const spreadPx = viewportWidth > 0 ? viewportWidth + gapPx : 0;
    const baseOffset = hasPrevItem ? -stepPx : 0;

    const stateRef = useRef({
      visibleCount,
      gapPx,
      canGoPrev,
      canGoNext,
      hasPrevItem,
      hasNextItem,
      onSwipePrev,
      onSwipeNext,
      viewportWidth,
      cardWidth,
      stepPx,
      spreadPx,
      baseOffset,
    });
    stateRef.current = {
      visibleCount,
      gapPx,
      canGoPrev,
      canGoNext,
      hasPrevItem,
      hasNextItem,
      onSwipePrev,
      onSwipeNext,
      viewportWidth,
      cardWidth,
      stepPx,
      spreadPx,
      baseOffset,
    };

    // Measure inner content width accurately for 1-card & 2-card geometry
    useEffect(() => {
      const el = measureRef.current;
      if (!el) return;
      const update = () => {
        const w = el.clientWidth;
        setViewportWidth((prev) => (prev === w ? prev : w));
      };
      update();
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const clearAnimTimer = useCallback(() => {
      if (animTimerRef.current !== null) {
        window.clearTimeout(animTimerRef.current);
        animTimerRef.current = null;
      }
    }, []);

    const setTrackTransform = useCallback((xPx: number, durationMs: number) => {
      const track = trackRef.current;
      if (!track) return;
      if (durationMs <= 0) {
        track.style.transition = 'none';
      } else {
        track.style.transition = `transform ${durationMs}ms ${SLIDE_EASE}`;
      }
      track.style.transform = `translate3d(${xPx}px, 0, 0)`;
    }, []);

    const flushPendingCommit = useCallback(() => {
      clearAnimTimer();
      const commit = pendingCommitRef.current;
      pendingCommitRef.current = null;
      isAnimatingRef.current = false;
      if (commit) {
        commit();
      }
    }, [clearAnimTimer]);

    // Commit immediately on real GPU transitionend (zero post-animation dead pause)
    useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const onTransitionEnd = (e: TransitionEvent) => {
        if (e.target !== track || e.propertyName !== 'transform') return;
        if (pendingCommitRef.current) {
          flushPendingCommit();
        } else if (isAnimatingRef.current) {
          clearAnimTimer();
          isAnimatingRef.current = false;
          setSpreadOverlay((cur) => (cur ? null : cur));
        }
      };
      track.addEventListener('transitionend', onTransitionEnd);
      return () => track.removeEventListener('transitionend', onTransitionEnd);
    }, [clearAnimTimer, flushPendingCommit]);

    // Synchronously snap track to exact resting baseOffset whenever positionKey or geometry changes
    useLayoutEffect(() => {
      if (spreadOverlay) return;
      setTrackTransform(baseOffset, 0);
      isAnimatingRef.current = false;
    }, [positionKey, visibleCount, baseOffset, setTrackTransform, spreadOverlay]);

    // Run full-spread (2-card on desktop / 1-card on mobile) chapter slide on the GPU
    useLayoutEffect(() => {
      if (!spreadOverlay) return;
      const { spreadPx: sp, baseOffset: bo } = stateRef.current;
      const distance = sp > 0 ? sp : 600;
      const startX = spreadOverlay.dir === 1 ? bo + distance : bo - distance;

      isAnimatingRef.current = true;
      setTrackTransform(startX, 0);

      // Force style flush on the single track node so startX is committed before transitioning
      void trackRef.current?.offsetWidth;

      setTrackTransform(bo, SPREAD_DURATION_MS);

      clearAnimTimer();
      animTimerRef.current = window.setTimeout(() => {
        isAnimatingRef.current = false;
        setSpreadOverlay(null);
        setTrackTransform(stateRef.current.baseOffset, 0);
      }, SPREAD_DURATION_MS + 45);
    }, [spreadOverlay, setTrackTransform, clearAnimTimer]);

    useEffect(() => {
      return () => clearAnimTimer();
    }, [clearAnimTimer]);

    const runStepAnimation = useCallback(
      (dir: 1 | -1, onCommit: () => void, durationMs = STEP_DURATION_MS) => {
        if (isAnimatingRef.current) {
          flushPendingCommit();
        }
        const { stepPx: sp, baseOffset: bo, hasNextItem: nextReady, hasPrevItem: prevReady } =
          stateRef.current;

        if (sp <= 0) {
          onCommit();
          return;
        }
        const hasFlank = dir === 1 ? nextReady : prevReady;
        if (!hasFlank) {
          onCommit();
          return;
        }

        isAnimatingRef.current = true;
        pendingCommitRef.current = onCommit;
        const targetX = dir === 1 ? bo - sp : bo + sp;
        setTrackTransform(targetX, durationMs);

        clearAnimTimer();
        animTimerRef.current = window.setTimeout(() => {
          flushPendingCommit();
        }, durationMs + 45);
      },
      [clearAnimTimer, flushPendingCommit, setTrackTransform]
    );

    useImperativeHandle(
      ref,
      () => ({
        animateStep: (dir, onCommit) => {
          runStepAnimation(dir, onCommit);
        },
        animateSpread: (dir, outgoingSnapshot, onCommit) => {
          if (isAnimatingRef.current) {
            flushPendingCommit();
          }
          setSpreadOverlay({ dir, snapshot: outgoingSnapshot });
          onCommit();
        },
      }),
      [runStepAnimation, flushPendingCommit]
    );

    // Touch-only 1:1 finger-tracking swipe gestures (completely disabled on fine-pointer desktop)
    useEffect(() => {
      const container = clipRef.current;
      if (!container || !swipeEnabled) return;

      let startX = 0;
      let startY = 0;
      let startTime = 0;
      let lastDx = 0;
      let lockedAxis: 'x' | 'y' | null = null;
      let ignored = false;
      let active = false;

      const onTouchStart = (e: TouchEvent) => {
        if (e.touches.length !== 1) return;
        if (isAnimatingRef.current) {
          flushPendingCommit();
        }
        const target = e.target as HTMLElement | null;
        ignored = isInsideScrollableHorizontal(target, container);
        if (ignored) return;

        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
        lastDx = 0;
        lockedAxis = null;
        active = true;
      };

      const onTouchMove = (e: TouchEvent) => {
        if (!active || ignored || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (!lockedAxis) {
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
            lockedAxis = 'x';
          } else if (Math.abs(dy) > 8) {
            lockedAxis = 'y';
            active = false;
            return;
          } else {
            return;
          }
        }

        if (lockedAxis === 'x') {
          if (e.cancelable) {
            e.preventDefault();
          }

          const {
            stepPx: sp,
            baseOffset: bo,
            canGoNext: nextOk,
            canGoPrev: prevOk,
            hasNextItem: hasNext,
            hasPrevItem: hasPrev,
          } = stateRef.current;

          const movingNext = dx < 0;
          const canMove = movingNext ? nextOk : prevOk;
          const hasFlank = movingNext ? hasNext : hasPrev;

          let effectiveDx: number;
          if (!canMove) {
            effectiveDx = Math.sign(dx) * Math.min(54, Math.abs(dx) * 0.2);
          } else if (!hasFlank) {
            effectiveDx = Math.sign(dx) * Math.min(110, Math.abs(dx) * 0.48);
          } else {
            const maxDrag = Math.max(sp * 1.06, 120);
            effectiveDx = Math.max(-maxDrag, Math.min(maxDrag, dx));
          }

          lastDx = effectiveDx;
          setTrackTransform(bo + effectiveDx, 0);
        }
      };

      const finishGesture = () => {
        if (!active) return;
        active = false;

        if (lockedAxis !== 'x') {
          lockedAxis = null;
          return;
        }
        lockedAxis = null;

        const {
          cardWidth: cw,
          stepPx: sp,
          baseOffset: bo,
          canGoNext: nextOk,
          canGoPrev: prevOk,
          hasNextItem: hasNext,
          hasPrevItem: hasPrev,
          onSwipeNext: commitNext,
          onSwipePrev: commitPrev,
        } = stateRef.current;

        const elapsed = Math.max(16, Date.now() - startTime);
        const velocity = Math.abs(lastDx) / elapsed;
        const distThreshold = Math.min(Math.max(cw * 0.22, 54), 110);
        const shouldCommit =
          Math.abs(lastDx) > distThreshold || (Math.abs(lastDx) > 26 && velocity > 0.36);

        if (shouldCommit && lastDx < 0 && nextOk) {
          if (hasNext && sp > 0) {
            const remainRatio = Math.max(0.25, Math.min(1, 1 - Math.abs(lastDx) / sp));
            const duration = Math.round(Math.max(140, Math.min(230, STEP_DURATION_MS * remainRatio)));
            isAnimatingRef.current = true;
            pendingCommitRef.current = commitNext;
            setTrackTransform(bo - sp, duration);
            clearAnimTimer();
            animTimerRef.current = window.setTimeout(() => {
              flushPendingCommit();
            }, duration + 45);
          } else {
            setTrackTransform(bo, 0);
            commitNext();
          }
          return;
        }

        if (shouldCommit && lastDx > 0 && prevOk) {
          if (hasPrev && sp > 0) {
            const remainRatio = Math.max(0.25, Math.min(1, 1 - Math.abs(lastDx) / sp));
            const duration = Math.round(Math.max(140, Math.min(230, STEP_DURATION_MS * remainRatio)));
            isAnimatingRef.current = true;
            pendingCommitRef.current = commitPrev;
            setTrackTransform(bo + sp, duration);
            clearAnimTimer();
            animTimerRef.current = window.setTimeout(() => {
              flushPendingCommit();
            }, duration + 45);
          } else {
            setTrackTransform(bo, 0);
            commitPrev();
          }
          return;
        }

        setTrackTransform(bo, 200);
      };

      container.addEventListener('touchstart', onTouchStart, { passive: true });
      container.addEventListener('touchmove', onTouchMove, { passive: false });
      container.addEventListener('touchend', finishGesture, { passive: true });
      container.addEventListener('touchcancel', finishGesture, { passive: true });

      return () => {
        container.removeEventListener('touchstart', onTouchStart);
        container.removeEventListener('touchmove', onTouchMove);
        container.removeEventListener('touchend', finishGesture);
        container.removeEventListener('touchcancel', finishGesture);
      };
    }, [swipeEnabled, clearAnimTimer, flushPendingCommit, setTrackTransform]);

    const itemWidthStyle: React.CSSProperties =
      cardWidth > 0
        ? { width: `${cardWidth}px`, flexShrink: 0 }
        : {
            width: visibleCount === 2 ? `calc((100% - ${gapPx}px) / 2)` : '100%',
            flexShrink: 0,
          };

    return (
      <div className={className}>
        <div
          ref={clipRef}
          className={`relative overflow-hidden -m-2 p-2 ${
            swipeEnabled ? 'touch-pan-y' : ''
          } select-text`}
        >
          <div ref={measureRef} className="w-full">
            <div
              ref={trackRef}
              className="relative flex items-start will-change-transform [backface-visibility:hidden]"
              style={{ gap: `${gapPx}px` }}
            >
              {/* Outgoing full-spread snapshot (2 cards desktop / 1 card mobile) during chapter switches */}
              {spreadOverlay && spreadPx > 0 && viewportWidth > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none [contain:layout_style]"
                  style={{
                    position: 'absolute',
                    top: 0,
                    width: `${viewportWidth}px`,
                    left: `${
                      spreadOverlay.dir === 1
                        ? -baseOffset - spreadPx
                        : -baseOffset + spreadPx
                    }px`,
                  }}
                >
                  {spreadOverlay.snapshot}
                </div>
              )}

              {/* Unified stable-key flex track: staying cards NEVER unmount or remount! */}
              {items.map((item) => {
                const isFlank = item.role !== 'visible';
                return (
                  <div
                    key={item.key}
                    aria-hidden={isFlank || undefined}
                    style={itemWidthStyle}
                    className={
                      isFlank
                        ? `max-h-0 overflow-visible pointer-events-none select-none [contain:layout_style] ${
                            spreadOverlay ? 'invisible' : ''
                          }`
                        : '[contain:layout_style]'
                    }
                  >
                    {item.node}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

SlidingCardCarousel.displayName = 'SlidingCardCarousel';
