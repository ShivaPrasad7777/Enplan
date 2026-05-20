// ProcessGroupBoxProcessorHandlers.ts - Processor-specific handlers
import { nifiApiService } from '../../api/nifi/nifiApiService';
import { Processor } from '../../pages/useLayoutProcessors';

export interface ProcessorHandlerContext {
  id: string;
  name: string;
  parentGroupId?: string;
  position?: { x: number; y: number };
  onCopy?: () => void;
  setCopyResponse?: (response: any) => void;
  onDelete?: (deletedId?: string) => void;
  setProcessorsWithReposition?: (processors: Processor[] | ((prev: Processor[]) => Processor[])) => void;
}

/**
 * Handle copy for processor
 */
export const handleProcessorCopy = async (context: ProcessorHandlerContext) => {
  console.log(`[COPY] Copying processor: ${context.id} (${context.name})`);
  console.log('[COPY] Context:', { hasSetCopyResponse: !!context.setCopyResponse, parentGroupId: context.parentGroupId });
  
  if (!context.parentGroupId) {
    console.error('[COPY] Parent group ID is required for processor copy operation');
    return;
  }
  
  try {
    const response = await nifiApiService.copyProcessor(context.parentGroupId, [context.id]);
    console.log('[COPY] Processor copied successfully, response:', response);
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
    console.error('[COPY] Failed to copy processor:', error);
    throw error;
  }
};

/**
 * Handle delete for processor
 */
export const handleProcessorDelete = async (context: ProcessorHandlerContext) => {
  console.log(`Deleting processor: ${context.id} (${context.name})`);
  const processorId = context.id;
  
  try {
    // Call delete on server first
    await nifiApiService.deleteProcessor(processorId);
    console.log('Processor deleted successfully from server');

    // Remove processor from UI only after successful API response
    if (context.setProcessorsWithReposition) {
      context.setProcessorsWithReposition((prev: Processor[]) => {
        const filtered = prev.filter(p => p.id !== processorId);
        // Log the IDs of remaining processors for verification
        console.log(`Removed processor ${processorId} from state after server confirmation`);
        return filtered;
      });
    }

    // Call onDelete callback for any additional cleanup/refresh (pass deleted id)
    if (context.onDelete) {
      try {
        context.onDelete(processorId);
      } catch (err) {
        // If the callback was provided as a no-arg closure, fall back to calling it without args
        context.onDelete();
      }
    }
  } catch (error) {
    console.error('Failed to delete processor:', error);
    // If delete failed, we should restore the processor in state
    // But for now, we'll let the onDelete callback handle the refresh
    if (context.onDelete) {
      try {
        context.onDelete(processorId);
      } catch (err) {
        context.onDelete();
      }
    }
    throw error;
  }
};

/**
 * Handle enable for processor
 */
export const handleProcessorEnable = async (context: ProcessorHandlerContext) => {
  console.log(`Enabling processor: ${context.id} (${context.name})`);
  try {
    await nifiApiService.enableProcessor(context.id);
    console.log('Processor enabled successfully');
    // Update local UI state to reflect enabled processor without
    // triggering a full refresh which can cause layout shuffling.
    if (context.setProcessorsWithReposition) {
      context.setProcessorsWithReposition((prev: Processor[]) =>
        prev.map(p => p.id === context.id ? { ...p, initialDisabledState: false } : p)
      );
    }
    // Emit event to notify other UI pieces of the change
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
        window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id: context.id, disabled: false } }));
      }
    } catch (e) {
      // best-effort
    }
  } catch (error) {
    console.error('Failed to enable processor:', error);
    throw error;
  }
};

/**
 * Handle disable for processor
 */
export const handleProcessorDisable = async (context: ProcessorHandlerContext) => {
  console.log(`Disabling processor: ${context.id} (${context.name})`);
  try {
    await nifiApiService.disableProcessor(context.id);
    console.log('Processor disabled successfully');
    // Update local UI state to reflect disabled processor without
    // triggering a full refresh which can cause layout shuffling.
    if (context.setProcessorsWithReposition) {
      context.setProcessorsWithReposition((prev: Processor[]) =>
        prev.map(p => p.id === context.id ? { ...p, initialDisabledState: true } : p)
      );
    }
    // Emit event to notify other UI pieces of the change
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
        window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id: context.id, disabled: true } }));
      }
    } catch (e) {
      // best-effort
    }
  } catch (error) {
    console.error('Failed to disable processor:', error);
    throw error;
  }
};

