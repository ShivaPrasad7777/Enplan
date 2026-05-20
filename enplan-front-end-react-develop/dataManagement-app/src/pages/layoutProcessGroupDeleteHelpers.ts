// Helper functions for Layout process group delete logic - extracted to reduce cognitive complexity
import { AppDispatch } from '../store/configureStore';
import { loadProcessorsWhenReady } from './useLayoutProcessorsHelpers';
import { Processor } from './useLayoutProcessors';

/**
 * Handles process group delete refresh
 */
export const handleProcessGroupDeleteRefresh = async (
  parentGroupId: string | null,
  isInsideProcessGroup: boolean,
  dispatch: AppDispatch,
  setProcessorsWithReposition: (processors: Processor[] | ((prev: Processor[]) => Processor[])) => void,
  deletedProcessorId?: string
) => {
  if (!parentGroupId) {
    console.error('Parent group ID not available');
    return;
  }
  
  if (!isInsideProcessGroup) {
    // For process groups (not processors), just return - process groups are handled elsewhere
    return;
  }
  
  try {
    // If we know which processor was deleted, immediately remove it from state for instant feedback
    if (deletedProcessorId) {
      setProcessorsWithReposition((prev: Processor[]) => {
        const filtered = prev.filter(p => p.id !== deletedProcessorId);
        console.log(`Immediately removed processor ${deletedProcessorId} from state`);
        return filtered;
      });
    }
    
    // Small delay before refreshing from server to allow deletion to complete
    await new Promise<void>((resolve) => setTimeout(() => resolve(), 800));
    try {
      await loadProcessorsWhenReady(
        dispatch,
        parentGroupId,
        setProcessorsWithReposition
      );
      console.log('Processors list refreshed after deletion');
    } catch (err) {
      console.error('Failed to load processors after deletion:', err);
    }
  } catch (error) {
    console.error('Failed to refresh processors after deletion:', error);
  }
};

