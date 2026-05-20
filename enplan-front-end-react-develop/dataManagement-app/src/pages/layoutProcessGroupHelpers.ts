// Helper functions for process group creation - extracted to reduce cognitive complexity
import { NIFI_CONFIG } from '../config/nifiConfig';
import { mapProcessGroupForDisplay } from '../utils/processGroupMapper';

/**
 * Calculates the position for a new process group so it appears at the end visually.
 * Finds the max X position among existing groups and places the new one after it.
 * @param processGroups Array of existing process groups
 */
export const calculateNewProcessGroupPosition = (processGroups: any[]) => {
  if (!processGroups || processGroups.length === 0) {
    return {
      x: NIFI_CONFIG.DEFAULT_POSITION.x,
      y: NIFI_CONFIG.DEFAULT_POSITION.y
    };
  }
  // Find the max X position among groups on the same Y level
  const baseY = NIFI_CONFIG.DEFAULT_POSITION.y;
  const sameYGroups = processGroups.filter(g => Math.abs(g.position.y - baseY) < 50);
  const maxX = sameYGroups.length > 0
    ? Math.max(...sameYGroups.map(g => g.position.x))
    : NIFI_CONFIG.DEFAULT_POSITION.x;
  return {
    x: maxX + NIFI_CONFIG.POSITION_OFFSET.x,
    y: baseY
  };
};

/**
 * Validates process group creation inputs
 */
export const validateProcessGroupCreation = (nameValue: string, parentGroupId: string | null): boolean => {
  // Check if name is empty or contains only whitespace
  if (!nameValue?.trim()) {
    return false;
  }
  if (!parentGroupId) {
    console.error('Parent group ID not available');
    return false;
  }
  return true;
};

/**
 * Handles successful process group creation
 */
export const handleProcessGroupCreationSuccess = async (
  apiResponse: any,
  selectedParam: string,
  processGroups: Array<any>,
  setProcessGroups: (groups: Array<any>) => void,
  isInsideProcessGroup?: boolean,
  refreshProcessors?: () => Promise<void>
) => {
  const newProcessGroup = {
    ...mapProcessGroupForDisplay(apiResponse),
    parameterContext: selectedParam ?? 'None',
  };
  
  // If we're NOT inside a processor view, add to process groups state
  if (!isInsideProcessGroup) {
    setProcessGroups([...processGroups, newProcessGroup]);
    console.log('Process group created successfully and added to local state:', apiResponse);
  } else {
    // If we're inside a processor view, refresh the processors list to include the new nested process group
    console.log('Process group created inside processor view - refreshing processors list:', apiResponse);
    if (refreshProcessors) {
      try {
        await refreshProcessors();
        console.log('Processors list refreshed successfully with new nested process group');
      } catch (error) {
        console.error('Failed to refresh processors after nested process group creation:', error);
      }
    }
  }
};

