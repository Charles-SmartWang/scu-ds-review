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
  /** Declare an upcoming 1-card-width step immediately BEFORE committing the React state update. */
  prepareStep: (dir: 1 | -1) => void;
  /**
   * Declare an upcoming full-spread transition (2 card widths on desktop, 1 on mobile)
   * immediately BEFORE committing the React state update (chapter switch / multi-card jump).
   */
  prepareSpread: (dir: 1 | -1, outgoingSnapshot: React.ReactNode) => void;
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
  /** Called when a finger swipe commits to previous or next (must commit state synchronously). */
  onSwipePrev: () => void;
  onSwipeNext: () => void;
  /** Changes whenever active position/deck changes so FLIP animation launches cleanly. */
  positionKey: string;
  /** Container width classes (e.g. "max-w-[1140px] mx-auto"). */
  className?: string;
  /** Disable touch swipe gestures (e.g. while an interactive demo card is expanded). */
  disableSwipe?: boolean;
}

type PendingTransition =
  | { kind: 'step'; dir: 1 | -1; dragOffset: number }
  | { kind: 'spread'; dir: 1 | -1; dragOffset: number; spreadId: number };

const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const STEP_DURATION_MS = 230;
const SPREAD_DURATION_MS = 270;

function isInsideScrollableHorizontal(
  target: HTMLElement | null,
  boundary: HTMLElement | null
): boolean {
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
      disableSwipe = false,
    },
    ref
  ) => {
    const touchCapable = useTouchSwipeEnabled();
    const swipeEnabled = touchCapable && !disableSwipe;

    const clipRef = useRef<HTMLDivElement | null>(null);
    const measureRef = useRef<HTMLDivElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const outgoingRef = useRef<HTMLDivElement | null>(null);

    const [viewportWidth, setViewportWidth] = useState(0);
    const [outgoingLayer, setOutgoingLayer] = useState<{
      id: number;
      snapshot: React.ReactNode;
    } | null>(null);

    const spreadIdCounterRef = useRef(0);
    const pendingAnimRef = useRef<PendingTransition | null>(null);
    const pendingTouchCarryRef = useRef<number>(0);
    const animTimerRef = useRef<number | null>(null);
    const isAnimatingRef = useRef(false);
    const lastPositionKeyRef = useRef(positionKey);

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
      canGoPrev,
      canGoNext,
      hasPrevItem,
      hasNextItem,
      onSwipePrev,
      onSwipeNext,
      cardWidth,
      stepPx,
      spreadPx,
      baseOffset,
    });
    stateRef.current = {
      canGoPrev,
      canGoNext,
      hasPrevItem,
      hasNextItem,
      onSwipePrev,
      onSwipeNext,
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

    const setElTransform = useCallback((el: HTMLElement | null, xPx: number, durationMs: number) => {
      if (!el) return;
      el.style.transition = durationMs <= 0 ? 'none' : `transform ${durationMs}ms ${SLIDE_EASE}`;
      el.style.transform = `translate3d(${xPx}px, 0, 0)`;
    }, []);

    const finishAnimation = useCallback(() => {
      clearAnimTimer();
      isAnimatingRef.current = false;
      setOutgoingLayer((cur) => (cur ? null : cur));
      setElTransform(trackRef.current, stateRef.current.baseOffset, 0);
    }, [clearAnimTimer, setElTransform]);

    // Cleanly settle on real GPU transitionend
    useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const onTransitionEnd = (e: TransitionEvent) => {
        if (e.target !== track || e.propertyName !== 'transform') return;
        if (isAnimatingRef.current) {
          finishAnimation();
        }
      };
      track.addEventListener('transitionend', onTransitionEnd);
      return () => track.removeEventListener('transitionend', onTransitionEnd);
    }, [finishAnimation]);

    useEffect(() => {
      return () => clearAnimTimer();
    }, [clearAnimTimer]);

    // Synchronously run GPU FLIP transition whenever positionKey changes (runs BEFORE paint!)
    useLayoutEffect(() => {
      const prevKey = lastPositionKeyRef.current;
      lastPositionKeyRef.current = positionKey;

      const pending = pendingAnimRef.current;
      pendingAnimRef.current = null;
      const { stepPx: sp, spreadPx: fullSp, baseOffset: bo } = stateRef.current;

      // Initial mount or non-animated state change -> snap immediately to resting baseOffset
      if (prevKey === positionKey || !pending || (sp <= 0 && fullSp <= 0)) {
        clearAnimTimer();
        isAnimatingRef.current = false;
        setOutgoingLayer((cur) => (cur ? null : cur));
        setElTransform(trackRef.current, bo, 0);
        return;
      }

      if (pending.kind === 'step' && sp > 0) {
        // Place track at previous visual position, flush style, then glide to resting baseOffset
        const fromX = bo + (pending.dir === 1 ? sp : -sp) + pending.dragOffset;
        const remainRatio = Math.max(
          0.3,
          Math.min(1, Math.abs(bo - fromX) / Math.max(1, sp))
        );
        const duration = Math.round(
          Math.max(135, Math.min(STEP_DURATION_MS, STEP_DURATION_MS * remainRatio))
        );

        clearAnimTimer();
        isAnimatingRef.current = true;
        setOutgoingLayer((cur) => (cur ? null : cur));

        setElTransform(trackRef.current, fromX, 0);
        void trackRef.current?.offsetWidth;
        setElTransform(trackRef.current, bo, duration);

        animTimerRef.current = window.setTimeout(() => {
          finishAnimation();
        }, duration + 45);
        return;
      }

      if (pending.kind === 'spread' && fullSp > 0) {
        // Outgoing snapshot sits on an independent sibling layer (0 -> ±fullSp),
        // completely decoupled from trackRef's baseOffset!
        const carry = pending.dragOffset;
        const trackFromX = bo + (pending.dir === 1 ? fullSp : -fullSp) + carry;
        const outToX = pending.dir === 1 ? -fullSp : fullSp;

        clearAnimTimer();
        isAnimatingRef.current = true;

        setElTransform(outgoingRef.current, carry, 0);
        setElTransform(trackRef.current, trackFromX, 0);
        void trackRef.current?.offsetWidth;

        setElTransform(outgoingRef.current, outToX, SPREAD_DURATION_MS);
        setElTransform(trackRef.current, bo, SPREAD_DURATION_MS);

        animTimerRef.current = window.setTimeout(() => {
          finishAnimation();
        }, SPREAD_DURATION_MS + 50);
        return;
      }

      // Fallback snap
      clearAnimTimer();
      isAnimatingRef.current = false;
      setElTransform(trackRef.current, bo, 0);
    }, [positionKey, clearAnimTimer, finishAnimation, setElTransform]);

    // Keep resting track aligned if viewport width or visibleCount resizes while idle
    useLayoutEffect(() => {
      if (isAnimatingRef.current) return;
      setElTransform(trackRef.current, baseOffset, 0);
    }, [baseOffset, visibleCount, viewportWidth, setElTransform]);

    useImperativeHandle(
      ref,
      () => ({
        prepareStep: (dir) => {
          const carry = pendingTouchCarryRef.current;
          pendingTouchCarryRef.current = 0;
          pendingAnimRef.current = { kind: 'step', dir, dragOffset: carry };
          setOutgoingLayer((cur) => (cur ? null : cur));
        },
        prepareSpread: (dir, outgoingSnapshot) => {
          const carry = pendingTouchCarryRef.current;
          pendingTouchCarryRef.current = 0;
          const id = ++spreadIdCounterRef.current;
          pendingAnimRef.current = { kind: 'spread', dir, dragOffset: carry, spreadId: id };
          setOutgoingLayer({ id, snapshot: outgoingSnapshot });
        },
      }),
      []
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
          finishAnimation();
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
            effectiveDx = Math.sign(dx) * Math.min(44, Math.abs(dx) * 0.18);
          } else if (!hasFlank) {
            effectiveDx = Math.sign(dx) * Math.min(115, Math.abs(dx) * 0.48);
          } else {
            const maxDrag = Math.max(sp * 1.04, 120);
            effectiveDx = Math.max(-maxDrag, Math.min(maxDrag, dx));
          }

          lastDx = effectiveDx;
          setElTransform(trackRef.current, bo + effectiveDx, 0);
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
        const distThreshold = Math.min(Math.max(cw * 0.22, 52), 108);
        const shouldCommit =
          Math.abs(lastDx) > distThreshold || (Math.abs(lastDx) > 26 && velocity > 0.36);

        if (shouldCommit && lastDx < 0 && nextOk) {
          if (hasNext) {
            pendingAnimRef.current = { kind: 'step', dir: 1, dragOffset: lastDx };
          } else {
            pendingTouchCarryRef.current = lastDx;
          }
          commitNext();
          return;
        }

        if (shouldCommit && lastDx > 0 && prevOk) {
          if (hasPrev) {
            pendingAnimRef.current = { kind: 'step', dir: -1, dragOffset: lastDx };
          } else {
            pendingTouchCarryRef.current = lastDx;
          }
          commitPrev();
          return;
        }

        // Did not reach commit threshold -> spring gently back to resting position
        isAnimatingRef.current = true;
        setElTransform(trackRef.current, bo, 200);
        clearAnimTimer();
        animTimerRef.current = window.setTimeout(() => {
          finishAnimation();
        }, 230);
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
    }, [swipeEnabled, clearAnimTimer, finishAnimation, setElTransform]);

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
          <div ref={measureRef} className="relative w-full">
            {/* Independent Outgoing Spread Layer (sibling of trackRef -> zero baseOffset coupling!) */}
            {outgoingLayer && (
              <div
                ref={outgoingRef}
                key={`out-${outgoingLayer.id}`}
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-0 left-0 w-full z-10 will-change-transform [backface-visibility:hidden] [contain:layout_style]"
              >
                {outgoingLayer.snapshot}
              </div>
            )}

            {/* Unified stable-key flex track: staying cards NEVER unmount or remount! */}
            <div
              ref={trackRef}
              className="relative flex items-start will-change-transform [backface-visibility:hidden]"
              style={{ gap: `${gapPx}px` }}
            >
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
                            outgoingLayer ? 'invisible' : ''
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
