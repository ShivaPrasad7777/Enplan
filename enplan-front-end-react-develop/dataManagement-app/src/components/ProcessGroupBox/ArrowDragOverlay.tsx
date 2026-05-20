import React from 'react';
import { createPortal } from 'react-dom';
import { Box } from '@mui/material';
import { ArrowShiftDown } from '@carbon/icons-react';

interface ArrowDragOverlayProps {
  isDragging: boolean;
  position: { x: number; y: number } | null;
  arrowBoxRef: React.RefObject<HTMLDivElement | null>;
}

export const ArrowDragOverlay: React.FC<ArrowDragOverlayProps> = ({
  isDragging,
  position,
  arrowBoxRef,
}) => {
  if (!isDragging || !position || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <Box
      ref={arrowBoxRef}
      sx={{
        position: 'fixed',
        left: `${position.x - 10}px`, // Center the icon on cursor (icon is 20px, so -10px)
        top: `${position.y - 10}px`,
        pointerEvents: 'none',
        zIndex: 99999,
        willChange: 'transform',
      }}
    >
      <ArrowShiftDown 
        size={20} 
        style={{ 
          color: '#8a8a8a', 
          borderWidth: '0px',
          width: '20px',
          height: '20px',
          transform: 'rotate(-90deg)',
          display: 'block',
        }} 
      />
    </Box>,
    document.body
  );
};

