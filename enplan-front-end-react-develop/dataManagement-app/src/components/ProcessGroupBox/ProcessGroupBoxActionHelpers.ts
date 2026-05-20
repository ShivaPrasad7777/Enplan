// Helper functions for ProcessGroupBox action handlers - extracted to reduce cognitive complexity
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

/**
 * Action handlers interface
 */
export interface ProcessGroupBoxActionHandlers {
  handleCopyProcessGroup: () => Promise<void>;
  handleStartProcessGroup: () => Promise<void>;
  handleStopProcessGroup: () => Promise<void>;
  handleEnableProcessGroup: () => Promise<void>;
  handleDisableProcessGroup: () => Promise<void>;
  handleConfigure: () => Promise<void>;
}

/**
 * Creates action handler map
 */
export const createActionHandlers = (
  state: ProcessGroupBoxState,
  handlers: ProcessGroupBoxActionHandlers
): Record<string, () => Promise<void> | void> => {
  return {
    'delete': () => {
      state.setShowDeleteWarning(true);
    },
    'copy': handlers.handleCopyProcessGroup,
    'start': handlers.handleStartProcessGroup,
    'stop': handlers.handleStopProcessGroup,
    'enable': handlers.handleEnableProcessGroup,
    'disable': handlers.handleDisableProcessGroup,
    'configure': handlers.handleConfigure,
  };
};

/**
 * Handles menu item click
 */
export const handleMenuItemClickAction = async (
  action: string,
  event: React.MouseEvent,
  actionHandlers: Record<string, () => Promise<void> | void>,
  id: string,
  handleMenuClose: () => void
) => {
  event.stopPropagation();
  
  const handler = actionHandlers[action];
  if (handler) {
    await handler();
  } else {
    console.log(`Action: ${action} for process group: ${id}`);
  }
  
  handleMenuClose();
};

