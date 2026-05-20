// Helper functions for Layout container event handlers

/**
 * Handles container click
 */
export const handleContainerClickAction = (
  target: HTMLElement,
  isProcessGroupClick: (target: HTMLElement) => boolean,
  isMenuOrInteractiveElement: (target: HTMLElement) => boolean,
  deselectActiveBox: () => void
) => {
  if (!isProcessGroupClick(target) && !isMenuOrInteractiveElement(target)) {
    deselectActiveBox();
  }
};

/**
 * Handles container key down
 * Returns true if event should be prevented
 */
export const handleContainerKeyDownAction = (
  target: HTMLElement,
  key: string,
  isEditableElement: (target: HTMLElement) => boolean,
  deselectActiveBox: () => void
): boolean => {
  if (!isEditableElement(target) && (key === 'Enter' || key === ' ')) {
    deselectActiveBox();
    return true;
  }
  return false;
};

