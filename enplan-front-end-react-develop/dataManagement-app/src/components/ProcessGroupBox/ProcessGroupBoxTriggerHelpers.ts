// Helper functions for ProcessGroupBox trigger logic - extracted to reduce cognitive complexity
import React from 'react';

/**
 * Handles trigger configure effect
 * Uses a ref to track the last processed triggerConfigure value to prevent multiple opens
 * Only opens panel when triggerConfigure actually increases (configure button clicked),
 * not when a processor is just selected
 */
interface TriggerRef {
  current: number;
}

export const handleTriggerConfigureEffect = (
  triggerConfigure: number | undefined,
  handleConfigure: () => Promise<void>,
  lastProcessedTriggerRef: TriggerRef,
  isPanelOpen: boolean
) => {
  // Only process if triggerConfigure is defined and greater than 0
  if (triggerConfigure !== undefined && triggerConfigure > 0) {
    // Only trigger if:
    // 1. This is a new trigger value (not already processed) - meaning triggerConfigure actually increased
    // 2. Panel is not already open (to prevent multiple opens)
    const isNewTrigger = triggerConfigure > lastProcessedTriggerRef.current;
    
    if (isNewTrigger && !isPanelOpen) {
      // New trigger and panel is closed - open it
      // This means triggerConfigure was incremented (configure button was clicked)
      lastProcessedTriggerRef.current = triggerConfigure;
      console.log('[Trigger Configure] Opening panel with triggerConfigure:', triggerConfigure);
      handleConfigure();
    } else if (isNewTrigger && isPanelOpen) {
      // New trigger but panel is already open - just update the ref
      // This handles the case where configure button is clicked while panel is open
      lastProcessedTriggerRef.current = triggerConfigure;
      console.log('[Trigger Configure] Panel already open, skipping triggerConfigure:', triggerConfigure);
    } else {
      // Same trigger value or triggerConfigure didn't increase - ignore
      // This prevents opening when a processor is just selected (triggerConfigure hasn't changed)
      console.log('[Trigger Configure] Trigger already processed or not incremented:', triggerConfigure, 'last processed:', lastProcessedTriggerRef.current);
    }
  } else if (triggerConfigure === 0 || triggerConfigure === undefined) {
    // Reset the ref when triggerConfigure is 0 or undefined
    // This happens when no configure action is pending
    if (lastProcessedTriggerRef.current > 0) {
      console.log('[Trigger Configure] Resetting trigger ref');
      lastProcessedTriggerRef.current = 0;
    }
  }
};

