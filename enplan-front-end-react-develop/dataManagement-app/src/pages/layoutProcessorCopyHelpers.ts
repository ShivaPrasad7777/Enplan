// Helper functions for processor copy logic - extracted to reduce cognitive complexity
import { nifiApiService } from '../api/nifi/nifiApiService';
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';
import { AppDispatch } from '../store/configureStore';
import { mapProcessorsForDisplay } from '../utils/processorMapper';

/**
 * Handles copying a processor
 */
export const createCopyProcessorHandler = (
  selectedBoxId: string | undefined,
  selectedBoxName: string | undefined,
  parentGroupId: string | null,
  isInsideProcessGroup: boolean,
  setCopyResponse: (response: any) => void,
  setProcessorsWithReposition: (processors: any) => void,
  dispatch: AppDispatch
) => async () => {
  if (!selectedBoxId) {
    console.log('No processor selected for copying');
    return;
  }
  
  if (!parentGroupId) {
    console.error('Parent group ID not available');
    return;
  }
  
  console.log(`Copying processor: ${selectedBoxId} (${selectedBoxName})`);
  try {
    const response = await nifiApiService.copyProcessor(parentGroupId, [selectedBoxId]);
    setCopyResponse(response);
    console.log('Copy response stored for paste:', response);
    
    if (isInsideProcessGroup && parentGroupId) {
      try {
        const response = await dispatch(fetchFlowProcessGroups({
          parentGroupId: parentGroupId,
          uiOnly: true
        }));

        if (response && typeof response === 'object' && 'payload' in response) {
          const payload = response.payload as any;
          if (payload?.processGroupFlow?.flow?.processors) {
            const mappedProcessors = mapProcessorsForDisplay(payload.processGroupFlow.flow.processors);
            setProcessorsWithReposition(mappedProcessors);
            console.log('Processors list refreshed after copy');
          }
        }
      } catch (error) {
        console.error('Failed to refresh processors after copy:', error);
      }
    }
  } catch (error) {
    console.error('Failed to copy processor:', error);
  }
};

