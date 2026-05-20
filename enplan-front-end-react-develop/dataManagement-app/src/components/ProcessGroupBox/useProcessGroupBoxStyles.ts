// Custom hook to extract style logic and reduce cognitive complexity in ProcessGroupBox.tsx
import { useMemo } from 'react';

/**
 * Hook to generate box styles
 * This extracts complex style generation logic from the component
 */
export const useProcessGroupBoxStyles = (
  isSelected: boolean,
  isHighlighted: boolean,
  isBoxDisabled: boolean
) => {
  return useMemo(() => {
    const baseStyles = {
      width: '360px',
      height: '206px',
      borderRadius: '8px',
      userSelect: 'none' as const,
      fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      overflow: 'hidden' as const,
      flexShrink: 0,
      transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease, opacity 0.2s ease',
      cursor: 'pointer' as const,
    };

    const selectedStyles = (() => {
      if (isSelected) {
        return {
          border: '1px solid #0066ee',
          boxShadow: '0 0 0 1px #0066ee, 0 2px 4px rgba(0, 0, 0, 0.15)',
        };
      }
      if (isHighlighted) {
        return {
          border: '1px solid #4caf50',
          boxShadow: '0 0 0 2px #4caf50, 0 2px 8px rgba(76, 175, 80, 0.3)',
          backgroundColor: '#f1f8f4',
        };
      }
      return {
        border: '1px solid #d0d0d0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
      };
    })();

    const disabledStyles = isBoxDisabled ? {
      backgroundColor: '#f5f5f5',
      cursor: 'not-allowed' as const,
    } : {
      backgroundColor: '#ffffff',
      cursor: 'pointer' as const,
    };

    const hoverStyles = isBoxDisabled ? {
      '&:hover': {
        border: '1px solid #d0d0d0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
      },
    } : {
      '&:hover': {
        border: '1px solid #0066ee',
        boxShadow: '0 0 0 1px #1976d2, 0 2px 4px rgba(0, 0, 0, 0.15)',
      },
    };

    return {
      ...baseStyles,
      ...selectedStyles,
      ...disabledStyles,
      ...hoverStyles,
      '& > *:not([data-menu-container]):not([data-menu-button])': {
        pointerEvents: isBoxDisabled ? 'none' as const : 'auto' as const,
        opacity: isBoxDisabled ? 0.6 : 1,
      },
    };
  }, [isSelected, isHighlighted, isBoxDisabled]);
};

/**
 * Hook to generate box class name
 */
export const useProcessGroupBoxClassName = (
  isDragging: boolean,
  isSelected: boolean,
  isBoxDisabled: boolean
) => {
  return useMemo(() => {
    const classes = ['process-group-box'];
    if (isDragging) classes.push('dragging');
    if (isSelected) classes.push('selected');
    if (isBoxDisabled) classes.push('disabled');
    return classes.join(' ');
  }, [isDragging, isSelected, isBoxDisabled]);
};



