import React from 'react';
import { Box } from '@mui/material';
import { ArrowShiftDown } from '@carbon/icons-react';

// Added `isBoxDisabled` prop: if true, the arrow drag interaction is
// suppressed to prevent users from starting connection drags when the
// processor/process-group is disabled. The handler stops propagation and
// no drag is initiated; cursor is adjusted to communicate disabled state.

interface ArrowDragButtonProps {
  isProcessor: boolean;
  isDragging: boolean;
  processorId: string;
  onMouseDown: (e: React.MouseEvent) => void;
  isBoxDisabled?: boolean;
}

export const ArrowDragButton: React.FC<ArrowDragButtonProps> = ({
  isProcessor,
  isDragging,
  processorId,
  onMouseDown,
  isBoxDisabled = false,
}) => {
  return (
    <Box
      onMouseDown={(e) => {
        if (isBoxDisabled) {
          // prevent starting a drag when box is disabled
          e.stopPropagation();
          return;
        }
        onMouseDown(e);
      }}
      sx={{
        flexShrink: 0,
        marginTop: '13px',
        cursor: (() => {
          if (!isProcessor) return 'default';
          if (isBoxDisabled) return 'not-allowed';
          return isDragging ? 'grabbing' : 'grab';
        })(),
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.3 : 1, // Make original arrow semi-transparent when dragging
        transition: isDragging ? 'none' : 'opacity 0.2s',
        '&:hover': {
          opacity: (() => {
            if (isDragging) return 0.3;
            if (isProcessor && !isDragging) return 0.7;
            return 1;
          })(),
        }
      }}
      data-processor-id={isProcessor ? processorId : undefined}
    >
      <ArrowShiftDown 
        size={20} 
        style={{ 
          color: '#8a8a8a', 
          borderWidth: '0px',
          width: '20px',
          height: '20px',
          transform: 'rotate(-90deg)',
          pointerEvents: 'none'
        }} 
      />
    </Box>
  );
};

