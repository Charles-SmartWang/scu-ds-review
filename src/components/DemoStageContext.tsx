import React, { createContext, useContext } from 'react';

interface DemoStageContextValue {
  isExpanded: boolean;
}

const DemoStageContext = createContext<DemoStageContextValue>({ isExpanded: false });

export const DemoStageProvider: React.FC<{
  isExpanded: boolean;
  children: React.ReactNode;
}> = ({ isExpanded, children }) => (
  <DemoStageContext.Provider value={{ isExpanded }}>{children}</DemoStageContext.Provider>
);

export function useDemoExpanded(): boolean {
  return useContext(DemoStageContext).isExpanded;
}

/**
 * Container-query driven asymmetric 2-column layout (Left large visual stage ~60% + Right controls/steps/tables ~40%).
 * Only splits into 2 columns when BOTH expanded AND the framed animation stage is >= 740px wide;
 * automatically falls back to a clean 1-column stack on narrower screens so content is never squeezed.
 */
export function getWideSplitClass(isExpanded: boolean, gapClass = 'gap-4'): string {
  return isExpanded
    ? `grid grid-cols-1 @[740px]:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)] ${gapClass} items-start`
    : `grid grid-cols-1 ${gapClass} items-start`;
}

/**
 * Container-query driven balanced 2-column layout (50/50 split) when expanded and >= 740px wide.
 */
export function getWideEvenClass(isExpanded: boolean, gapClass = 'gap-4'): string {
  return isExpanded
    ? `grid grid-cols-1 @[740px]:grid-cols-2 ${gapClass} items-start`
    : `grid grid-cols-1 ${gapClass} items-start`;
}
