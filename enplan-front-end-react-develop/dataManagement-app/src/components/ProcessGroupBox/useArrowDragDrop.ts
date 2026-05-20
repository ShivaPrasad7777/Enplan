import { useState, useEffect, useRef } from 'react';

interface UseArrowDragDropProps {
  isProcessor: boolean;
  processorId: string;
  position?: { x: number; y: number };
  onConnectionStart?: (processorId: string, position: { x: number; y: number }) => void;
  onConnectionEnd?: (targetProcessorId: string) => void;
  onMouseLeaveForConnection?: () => void;
}

export const useArrowDragDrop = ({
  isProcessor,
  processorId,
  position,
  onConnectionStart,
  onConnectionEnd,
  onMouseLeaveForConnection,
}: UseArrowDragDropProps) => {
  const [isDraggingArrow, setIsDraggingArrow] = useState(false);
  const [arrowDragPosition, setArrowDragPosition] = useState<{ x: number; y: number } | null>(null);
  const arrowBoxRef = useRef<HTMLDivElement | null>(null);

  // Handle mouse move and mouse up for arrow dragging
  useEffect(() => {
    if (!isDraggingArrow) {
      setArrowDragPosition(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      // Update arrow position to follow mouse cursor immediately
      setArrowDragPosition({
        x: e.clientX,
        y: e.clientY
      });
    };

    const handleMouseUp = (e: MouseEvent) => {
      // Check if we're over another processor box when releasing
      if (isDraggingArrow && onConnectionEnd) {
        const targetElement = document.elementFromPoint(e.clientX, e.clientY);
        if (targetElement) {
          const processorBox = targetElement.closest('[data-processor-id]');
          if (processorBox) {
            const targetId = processorBox.getAttribute('data-processor-id');
            if (targetId && targetId !== processorId) {
              // Call onConnectionEnd with the target processor ID
              onConnectionEnd(targetId);
            }
          }
        }
      }
      
      setIsDraggingArrow(false);
      setArrowDragPosition(null);
      if (onMouseLeaveForConnection) {
        onMouseLeaveForConnection();
      }
    };

    // Use capture phase and passive listeners for better performance
    document.addEventListener('mousemove', handleMouseMove, { passive: true, capture: true });
    document.addEventListener('mouseup', handleMouseUp, { passive: true, capture: true });
    return () => {
      document.removeEventListener('mousemove', handleMouseMove, { capture: true });
      document.removeEventListener('mouseup', handleMouseUp, { capture: true });
    };
  }, [isDraggingArrow, processorId, onConnectionEnd, onMouseLeaveForConnection]);

  const handleArrowMouseDown = (e: React.MouseEvent) => {
    if (isProcessor && onConnectionStart) {
      e.stopPropagation();
      e.preventDefault(); // Prevent text selection
      
      // Start dragging for connection creation
      setIsDraggingArrow(true);
      setArrowDragPosition({
        x: e.clientX,
        y: e.clientY
      });
      
      // Start connection drag
      // Use position if available, otherwise use event coordinates as fallback
      if (position) {
        const arrowX = position.x + 360; // Right edge of processor box
        const arrowY = position.y + 40; // Middle of header
        onConnectionStart(processorId, { x: arrowX, y: arrowY });
      } else {
        // Fallback to event coordinates if position is not provided
        const rect = e.currentTarget.getBoundingClientRect();
        const arrowX = rect.right;
        const arrowY = rect.top + rect.height / 2;
        onConnectionStart(processorId, { x: arrowX, y: arrowY });
      }
    }
  };

  return {
    isDraggingArrow,
    arrowDragPosition,
    arrowBoxRef,
    handleArrowMouseDown,
  };
};

