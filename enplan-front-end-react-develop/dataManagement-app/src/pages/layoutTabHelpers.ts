// Helper functions for tab handling - extracted to reduce cognitive complexity

/**
 * Handles tab change logic
 */
export const createTabChangeHandler = (
  setActiveTab: (tab: number) => void,
  setIsSliderOpen: (open: boolean) => void,
  setIsProcessorSliderOpen: (open: boolean) => void
) => (tabIdx: number) => {
  console.log('[Layout] Tab changed to:', tabIdx);
  setActiveTab(tabIdx);
  if (tabIdx === 4) {
    console.log('[Layout] Opening Process Group slider');
    setIsSliderOpen(true);
  } else if (tabIdx === 1) {
    console.log('[Layout] Opening Add Processor browser');
    setIsProcessorSliderOpen(true);
    console.log('[Layout] isProcessorSliderOpen set to true');
  }
};

