// ProcessGroupBoxHandlers.ts - All handler functions for ProcessGroupBox component
import { nifiApiService } from '../../api/nifi/nifiApiService';
import { createAsyncHandler, HandlerContext } from './ProcessGroupBoxHandlersUtils';

export interface ProcessGroupHandlersProps {
  id: string;
  name: string;
  parentGroupId?: string;
  onCopy?: () => void;
  onDelete?: (deletedId?: string) => void;
  setIsBoxDisabled: (disabled: boolean) => void;
  setShowDeleteWarning: (show: boolean) => void;
}

export const createProcessGroupHandlers = ({
  id,
  name,
  parentGroupId,
  onCopy,
  onDelete,
  setIsBoxDisabled,
  setShowDeleteWarning,
}: ProcessGroupHandlersProps) => {
  const context: HandlerContext = { id, name, onCopy };

  const handleCopyProcessGroup = async () => {
    if (!parentGroupId) {
      console.error('Parent group ID is required for copy operation');
      return;
    }
    
    await createAsyncHandler(context, {
      actionName: 'Copying process group',
      apiCall: () => nifiApiService.copyProcessGroup(parentGroupId, [id]),
    });
  };

  const handleStartProcessGroup = async () => {
    await createAsyncHandler(context, {
      actionName: 'Starting process group',
      apiCall: () => nifiApiService.startProcessGroup(id),
    });
  };

  const handleStopProcessGroup = async () => {
    await createAsyncHandler(context, {
      actionName: 'Stopping process group',
      apiCall: () => nifiApiService.stopProcessGroup(id),
    });
  };

  const handleEnableProcessGroup = async () => {
    await createAsyncHandler(context, {
      actionName: 'Enabling process group',
      apiCall: () => nifiApiService.enableProcessGroup(id),
      onSuccess: () => setIsBoxDisabled(false),
    });
  };

  const handleDisableProcessGroup = async () => {
    await createAsyncHandler(context, {
      actionName: 'Disabling process group',
      apiCall: () => nifiApiService.disableProcessGroup(id),
      onSuccess: () => setIsBoxDisabled(true),
    });
  };

  const handleDeleteConfirm = async () => {
    console.log(`Deleting process group: ${id} (${name})`);
    // Close the delete confirmation immediately
    setShowDeleteWarning(false);
    try {
      await nifiApiService.deleteProcessGroup(id);
      console.log('Process group deleted successfully');
      if (onDelete) {
        onDelete(id);
      }
    } catch (error) {
      console.error('Failed to delete process group:', error);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteWarning(false);
  };

  return {
    handleCopyProcessGroup,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};



