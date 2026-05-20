// Common event handlers shared between ProcessGroupBox and ProcessGroupBoxClean
import React from 'react';

/**
 * Create context menu handler
 */
export const createHandleContextMenu = (
  setAnchorEl: (el: HTMLElement | null) => void
) => {
  return (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAnchorEl(e.currentTarget as HTMLElement);
  };
};

/**
 * Create menu close handler
 */
export const createHandleMenuClose = (
  setAnchorEl: (el: HTMLElement | null) => void
) => {
  return () => {
    setAnchorEl(null);
  };
};

/**
 * Create click handler
 */
export const createHandleClick = (
  id: string,
  name: string,
  onClick?: (id: string, name: string) => void
) => {
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClick) {
      onClick(id, name);
    }
  };
};

/**
 * Create double click handler
 */
export const createHandleDoubleClick = (
  onDoubleClick?: (e: React.MouseEvent) => void
) => {
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDoubleClick) {
      onDoubleClick(e);
    }
  };
};

/**
 * Create box class name generator
 */
export const createGetBoxClassName = (
  isSelected: boolean,
  isDragging: boolean,
  isHighlighted: boolean,
  isBoxDisabled: boolean
) => {
  return () => {
    const classes = ['process-group-box'];
    if (isSelected) classes.push('selected');
    if (isDragging) classes.push('dragging');
    if (isHighlighted) classes.push('highlighted');
    if (isBoxDisabled) classes.push('disabled');
    return classes.join(' ');
  };
};

/**
 * Create arrow mouse down handler
 */
export const createHandleArrowMouseDown = (
  id: string,
  setIsDraggingArrow: (isDragging: boolean) => void,
  onConnectionStart?: (id: string, position: { x: number; y: number }) => void
) => {
  return (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsDraggingArrow(true);
    
    if (onConnectionStart) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      onConnectionStart(id, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    }
  };
};

/**
 * Create copy ID handler
 */
export const createHandleCopyId = (
  id: string,
  setIdCopied: (copied: boolean) => void
) => {
  return () => {
    navigator.clipboard.writeText(id);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  };
};


