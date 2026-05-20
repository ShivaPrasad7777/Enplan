// Shared useEffect hook for arrow dragging - used by both ProcessGroupBox and ProcessGroupBoxClean
import { useEffect } from 'react';

interface UseArrowDragEffectProps {
  isDraggingArrow: boolean;
  setArrowDragPosition: (position: { x: number; y: number } | null) => void;
  setIsDraggingArrow: (isDragging: boolean) => void;
  id: string;
  onConnectionEnd?: (targetId: string) => void;
  dataAttribute?: string; // 'data-box-id' or 'data-processor-id'
}

export const useArrowDragEffect = ({
  isDraggingArrow,
  setArrowDragPosition,
  setIsDraggingArrow,
  id,
  onConnectionEnd,
  dataAttribute = 'data-box-id',
}: UseArrowDragEffectProps) => {
  useEffect(() => {
    if (!isDraggingArrow) {
      setArrowDragPosition(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setArrowDragPosition({
        x: e.clientX,
        y: e.clientY
      });
    };

    const handleMouseUp = (e: MouseEvent) => {
      setIsDraggingArrow(false);
      setArrowDragPosition(null);
      
      if (onConnectionEnd) {
        const targetElement = document.elementFromPoint(e.clientX, e.clientY);
        const targetBox = targetElement?.closest(`[${dataAttribute}]`);
        if (targetBox) {
          const targetId = targetBox.getAttribute(dataAttribute);
          if (targetId && targetId !== id) {
            onConnectionEnd(targetId);
          }
        }
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingArrow, id, onConnectionEnd, dataAttribute, setArrowDragPosition, setIsDraggingArrow]);
};


