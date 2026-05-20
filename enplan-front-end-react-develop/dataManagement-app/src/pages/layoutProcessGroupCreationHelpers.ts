// Helper functions for Layout process group creation logic - extracted to reduce cognitive complexity
import { AppDispatch } from '../store/configureStore';
import { createProcessGroup } from '../store/Actions/nifiActions';

/**
 * Process group creation input data
 */
export interface ProcessGroupCreationInput {
  nameValue: string;
  parentGroupId: string | null;
  processGroups: any[];
  selectedParam: string;
}

/**
 * Process group creation helpers
 */
export interface ProcessGroupCreationHelpers {
  // Calculates a new position for the process group based on existing groups to avoid overlap. This is a simple implementation that places the new group below the lowest existing group in the parent, with some padding.
  calculateNewProcessGroupPosition: (processGroups: any[]) => { x: number; y: number };
  validateProcessGroupCreation: (name: string, parentId: string | null) => boolean;
  // Handles the success case after creating a process group - this includes updating the state with the new group and optionally refreshing processors if we're inside a process group (since new groups can affect processor layout).
  handleProcessGroupCreationSuccess: (payload: any, param: string, groups: any[], setGroups: (groups: any[]) => void, isInsideProcessGroup?: boolean, refreshProcessors?: () => Promise<void>) => Promise<void>;
  setProcessGroups: (groups: any[]) => void;
  handleReset: () => void;
  setIsSliderOpen: (open: boolean) => void;
  isInsideProcessGroup?: boolean;
  // Optional async function to refresh processors after creating a process group, if needed. This can be passed down to the success handler and called after updating the process groups state to ensure the UI reflects any changes that might affect processor layout (like name collisions or new group hierarchy).
  refreshProcessorsAfterCreation?: () => Promise<void>;
}

/**
 * Handles process group creation
 */
export const handleCreateProcessGroupAction = async (
  input: ProcessGroupCreationInput,
  dispatch: AppDispatch,
  helpers: ProcessGroupCreationHelpers
) => {
  if (!helpers.validateProcessGroupCreation(input.nameValue, input.parentGroupId)) {
    return;
  }
  
  try {
    const position = helpers.calculateNewProcessGroupPosition(input.processGroups);
    const resultAction = await dispatch(createProcessGroup({
      // For process group creation, parentGroupId is required and should not be null. The validation function should catch any cases where it's not provided, but we assert it here to satisfy the API requirements.
      parentGroupId: input.parentGroupId!,
      name: input.nameValue,
      position: position,
    }));

    if (createProcessGroup.fulfilled.match(resultAction)) {
      // On success, we call the helper to handle updating the state with the new process group. We also pass the optional async refresher function which can be called after updating the process groups to ensure any changes that might affect processor layout are reflected in the UI.
      await helpers.handleProcessGroupCreationSuccess(
        resultAction.payload,
        input.selectedParam,
        input.processGroups,
        helpers.setProcessGroups,
        helpers.isInsideProcessGroup,
        // pass the optional async refresher
        helpers.refreshProcessorsAfterCreation
      );
    } else {
      // Log error to console - validation should prevent this from happening
      console.error('Failed to create process group:', resultAction);
    }
    
    helpers.handleReset();
    helpers.setIsSliderOpen(false);
  } catch (error) {
    // Log error to console - validation should prevent this from happening
    console.error('Error creating process group:', error);
  }
};

