// Helper functions for Layout selection logic - extracted to reduce cognitive complexity

/**
 * Checks if process group is selected
 */
export const isProcessGroupSelected = (
  selectedBoxId: string | undefined,
  selectedBoxName: string | undefined
): boolean => {
  return !!(selectedBoxId && selectedBoxName);
};

