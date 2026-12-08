import React, { useEffect, useState } from 'react';
import { Keyboard, Smartphone } from 'lucide-react';

const STORAGE_KEY = 'ds_nav_hint_dismissed_v1';
const DISMISS_EVENT = 'ds-nav-hint-dismissed';

interface NavHintCapsuleProps {
  desktopText: string;
  mobileText: string;
  className?: string;
}

export const NavHintCapsule: React.FC<NavHintCapsuleProps> = ({
  desktopText,
  mobileText,
  className = '',
}) => {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const syncDismissed = () => setDismissed(true);
    window.addEventListener(DISMISS_EVENT, syncDismissed);
    return () => window.removeEventListener(DISMISS_EVENT, syncDismissed);
  }, []);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  };

  return (
    <div
      className={`rounded-full bg-[#EEF5FB]/90 border border-[#C5D6E8] px-3.5 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-[#1B4F72] ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Keyboard className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
          <span>
            电脑端按{' '}
            <kbd className="px-1.5 py-[1px] rounded bg-white border border-[#C5D6E8] font-mono text-[11px]">
              ←
            </kbd>{' '}
            /{' '}
            <kbd className="px-1.5 py-[1px] rounded bg-white border border-[#C5D6E8] font-mono text-[11px]">
              →
            </kbd>{' '}
            {desktopText}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Smartphone className="w-3.5 h-3.5 text-[#D35400] shrink-0" />
          <span>{mobileText}</span>
        </span>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        className="ml-auto px-2.5 py-0.5 rounded-full bg-white/90 border border-[#C5D6E8] text-[11px] font-semibold text-[#5D6D7E] hover:text-[#1B4F72] hover:border-[#2E86C1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        忽略
      </button>
    </div>
  );
};
