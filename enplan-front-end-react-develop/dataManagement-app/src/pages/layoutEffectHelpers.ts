// Helper functions for Layout useEffect logic
import { AppDispatch } from '../store/configureStore';
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { mapProcessGroupForDisplay } from '../utils/processGroupMapper';

/**
 * Creates effect handler for loading process groups
 */
export const createLoadProcessGroupsEffect = async (
  loading: boolean,
  parentGroupId: string | null,
  isInsideProcessGroup: boolean,
  dispatch: AppDispatch
) => {
  if (!loading && parentGroupId && !isInsideProcessGroup) {
    try {
      await dispatch(fetchFlowProcessGroups({
        parentGroupId: parentGroupId,
        uiOnly: true
      }));
    } catch (error) {
      console.error('Failed to load process groups:', error);
    }
  }
};

/**
 * Creates effect handler for fetching process group details
 */
export const createFetchProcessGroupEffect = async (
  connectionModalOpen: boolean,
  parentGroupId: string | null
) => {
  if (connectionModalOpen && parentGroupId) {
    try {
      console.log('Fetching process group details for:', parentGroupId);
      const processGroupData = await nifiApiService.getProcessGroup(parentGroupId);
      console.log('Process group details fetched:', processGroupData);
    } catch (error) {
      console.error('Failed to fetch process group details:', error);
    }
  }
};

/**
 * Creates effect handler for syncing Redux process groups
 */
export const createSyncProcessGroupsEffect = (
  reduxProcessGroups: any[] | undefined,
  setProcessGroups: (groups: any[]) => void
) => {
  if (reduxProcessGroups) {
    if (reduxProcessGroups.length > 0) {
      const mappedGroups = reduxProcessGroups.map(mapProcessGroupForDisplay);
      setProcessGroups(mappedGroups);
    } else {
      // Clear process groups if Redux state is empty
      // This ensures a fresh state when navigating back
      setProcessGroups([]);
    }
  }
};

