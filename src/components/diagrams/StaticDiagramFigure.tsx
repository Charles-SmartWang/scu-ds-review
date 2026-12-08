import React from 'react';
import { DiagramId } from '../../types';
import { renderDiagramPart1 } from './StaticDiagramsPart1';
import { renderDiagramPart2 } from './StaticDiagramsPart2';

interface StaticDiagramFigureProps {
  diagramId: DiagramId;
  caption?: string;
}

export const StaticDiagramFigure: React.FC<StaticDiagramFigureProps> = ({
  diagramId,
  caption,
}) => {
  const svgContent = renderDiagramPart1(diagramId) ?? renderDiagramPart2(diagramId);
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
};
