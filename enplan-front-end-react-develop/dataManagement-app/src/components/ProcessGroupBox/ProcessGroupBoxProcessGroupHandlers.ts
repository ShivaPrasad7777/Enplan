// ProcessGroupBoxProcessGroupHandlers.ts - Process group-specific handlers
import { nifiApiService } from '../../api/nifi/nifiApiService';

export interface ProcessGroupHandlerContext {
  id: string;
  name: string;
  parentGroupId?: string;
  position?: { x: number; y: number };
  onCopy?: () => void;
  setCopyResponse?: (response: any) => void;
  onDelete?: (deletedId?: string) => void;
  setIsBoxDisabled?: (disabled: boolean) => void;
}

/**
 * Handle copy for process group
 */
export const handleProcessGroupCopy = async (context: ProcessGroupHandlerContext) => {
  console.log(`[COPY] Copying process group: ${context.id} (${context.name})`);
  console.log('[COPY] Context:', { hasSetCopyResponse: !!context.setCopyResponse, parentGroupId: context.parentGroupId });
  
  if (!context.parentGroupId) {
    console.error('[COPY] Parent group ID is required for copy operation');
    return;
  }
  
  try {
    const response = await nifiApiService.copyProcessGroup(context.parentGroupId, [context.id]);
    console.log('[COPY] Process group copied successfully, response:', response);
    if (context.setCopyResponse) {
      console.log('[COPY] Calling setCopyResponse with response and position:', context.position);
      // Store both the API response and the position of the copied item for offset calculation during paste
      context.setCopyResponse({
        response: response,
        position: context.position || { x: 0, y: 0 }
      });
      console.log('[COPY] setCopyResponse called with position data');
    } else {
      console.error('[COPY] setCopyResponse is NOT available!');
    }
    // Removed onCopy() call - no need to refresh list after copy since it doesn't change layout
  } catch (error) {
    console.error('[COPY] Failed to copy process group:', error);
    throw error;
  }
};

/**
 * Handle delete for process group
 */
export const handleProcessGroupDelete = async (context: ProcessGroupHandlerContext) => {
  console.log(`Deleting process group: ${context.id} (${context.name})`);
  try {
    await nifiApiService.deleteProcessGroup(context.id);
    console.log('Process group deleted successfully');
    if (context.onDelete) {
      context.onDelete(context.id);
    }
  } catch (error) {
    console.error('Failed to delete process group:', error);
    throw error;
  }
};

/**
 * Handle enable for process group
 */
export const handleProcessGroupEnable = async (context: ProcessGroupHandlerContext) => {
  console.log(`Enabling process group: ${context.id} (${context.name})`);
  
  try {
    await nifiApiService.enableProcessGroup(context.id);
    console.log('Process group enabled successfully');
    if (context.setIsBoxDisabled) {
      context.setIsBoxDisabled(false);
    }
    // Do not trigger a full refresh here. Local UI is updated via
    // `setIsBoxDisabled` and global listeners; a full list refresh
    // can cause layout shuffling and is unnecessary for enable.
  } catch (error) {
    console.error('Failed to enable process group:', error);
    throw error;
  }
};

/**
 * Handle disable for process group
 */
export const handleProcessGroupDisable = async (context: ProcessGroupHandlerContext) => {
  console.log(`Disabling process group: ${context.id} (${context.name})`);
  
  try {
    await nifiApiService.disableProcessGroup(context.id);
    console.log('Process group disabled successfully');
    if (context.setIsBoxDisabled) {
      context.setIsBoxDisabled(true);
    }
    // Do not trigger a full refresh here. Local UI is updated via
    // `setIsBoxDisabled` and global listeners; a full list refresh
    // can cause layout shuffling and is unnecessary for disable.
  } catch (error) {
    console.error('Failed to disable process group:', error);
    throw error;
  }
};
