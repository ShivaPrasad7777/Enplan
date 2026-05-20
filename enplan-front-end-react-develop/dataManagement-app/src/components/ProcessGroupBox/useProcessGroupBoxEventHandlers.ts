// Custom hook to extract event handlers and reduce cognitive complexity in ProcessGroupBox.tsx
import { useCallback } from 'react';
import { ProcessGroupBoxEventHandlersContext } from './ProcessGroupBoxEventHandlersContext';

/**
 * Hook to manage box event handlers
 * This extracts complex event handling logic from the component
 * Uses context object to reduce parameter count
 */
export const useProcessGroupBoxEventHandlers = (
  context: ProcessGroupBoxEventHandlersContext
) => {
  const {
    isBoxDisabled,
    onClick,
    onDoubleClick,
    onMouseDown,
    id,
    name,
    isProcessor,
    onMouseEnterForConnection,
    onMouseLeaveForConnection,
  } = context;
  const isClickOnMenu = useCallback((target: HTMLElement): boolean => {
    return Boolean(target.closest('.MuiMenu-root') || target.closest('.MuiMenuItem-root'));
  }, []);

  const handleBoxClick = useCallback((e: React.MouseEvent) => {
    if (isBoxDisabled) {
      e.stopPropagation();
      return;
    }
    
    console.log('=== CLICK EVENT FIRED ===', name);
    
    const target = e.target as HTMLElement;
    if (isClickOnMenu(target)) {
      console.log('Clicked on menu, ignoring');
      return;
    }
    
    // Stop propagation to prevent container click from deselecting
    e.stopPropagation();
    
    if (onClick) {
      console.log('Calling parent onClick for', name);
      onClick(id, name);
    }
  }, [isBoxDisabled, name, isClickOnMenu, onClick, id]);

  const handleBoxMouseDown = useCallback((e: React.MouseEvent) => {
    if (isBoxDisabled) {
      e.stopPropagation();
      return;
    }
    
    console.log('MouseDown event for', name);
    if (onMouseDown) {
      onMouseDown(e);
    }
  }, [isBoxDisabled, name, onMouseDown]);

  const handleBoxDoubleClick = useCallback((e: React.MouseEvent) => {
    if (isBoxDisabled) {
      e.stopPropagation();
      return;
    }
    
    const target = e.target as HTMLElement;
    
    // Only prevent double click on the menu button and menu items
    // Allow double click everywhere else on the box (text, icons, statistics, etc.)
    const isMenuButton = target.closest('[data-menu-button]') !== null ||
                         target.closest('.process-group-menu') !== null ||
                         target.closest('.MuiMenu-root') !== null ||
                         target.closest('[role="menuitem"]') !== null;
    
    if (isMenuButton) {
      // Click was on menu button or menu, don't trigger double click
      return;
    }
    
    // Stop propagation to prevent container from handling it
    e.stopPropagation();
    
    if (onDoubleClick) {
      onDoubleClick(e);
    }
  }, [isBoxDisabled, onDoubleClick]);

  const handleMouseEnter = useCallback(() => {
    if (onMouseEnterForConnection && isProcessor) {
      onMouseEnterForConnection(id);
    }
  }, [onMouseEnterForConnection, isProcessor, id]);

  const handleMouseLeave = useCallback(() => {
    if (onMouseLeaveForConnection && isProcessor) {
      onMouseLeaveForConnection();
    }
  }, [onMouseLeaveForConnection, isProcessor]);

  return {
    handleBoxClick,
    handleBoxMouseDown,
    handleBoxDoubleClick,
    handleMouseEnter,
    handleMouseLeave,
  };
};

