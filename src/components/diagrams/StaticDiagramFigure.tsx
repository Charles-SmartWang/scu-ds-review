import React from 'react';
import { DiagramId } from '../../types';
import { renderDiagramPart1 } from './StaticDiagramsPart1';
import { renderDiagramPart2 } from './StaticDiagramsPart2';

interface StaticDiagramFigureProps {
  diagramId: DiagramId;
  caption?: string;
}

const diagramElementCache = new Map<DiagramId, React.ReactNode>();

function getDiagramCached(diagramId: DiagramId): React.ReactNode {
  if (diagramElementCache.has(diagramId)) {
    return diagramElementCache.get(diagramId);
  }
  const el = renderDiagramPart1(diagramId) ?? renderDiagramPart2(diagramId) ?? null;
  diagramElementCache.set(diagramId, el);
  return el;
}

export const StaticDiagramFigure: React.FC<StaticDiagramFigureProps> = React.memo(
  ({ diagramId, caption }) => {
    const svgContent = getDiagramCached(diagramId);
    if (!svgContent) return null;

    return (
      <figure className="mt-5 rounded-xl border border-[#DCE6F1] bg-[#F8FAFC] p-3">
        <div className="w-full overflow-hidden rounded-lg">{svgContent}</div>
        {caption && (
          <figcaption className="mt-2 pt-1.5 border-t border-[#E2E8F0] text-center text-[11px] font-medium text-[#5D6D7E]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }
);
StaticDiagramFigure.displayName = 'StaticDiagramFigure';
