// Handler setup for Layout - extracted to reduce cognitive complexity
import { LayoutStateSetters, LayoutActionHandlers } from './layoutHandlerWrapperContext';
import { handleBoxDoubleClickAction, handleBreadcrumbClickAction } from './layoutHandlerHelpers';
import { nifiApiService } from '../api/nifi/nifiApiService';

/**
 * Creates handler functions for Layout component
 */
export const createLayoutHandlers = (
  stateSetters: LayoutStateSetters,
  // Action handlers are passed in as a context object to avoid having to pass multiple parameters to each handler function, which reduces cognitive complexity and makes it easier to manage dependencies.
  actionHandlers: LayoutActionHandlers,
  navigationHistory?: Array<{ id: string; name: string }>
) => {
  const handleBoxDoubleClick = (boxId: string, boxName: string) => {
    console.log('Layout: Double-clicked on process group:', boxId, boxName);
    actionHandlers.handleBoxDoubleClickAction(
      boxId,
      boxName,
      stateSetters.setIsInsideProcessGroup,
      stateSetters.setCurrentProcessGroupName,
      stateSetters.setSelectedBoxId,
      stateSetters.setSelectedBoxName,
      // For double-click, we also need to update the parent group ID to navigate into the selected process group, so we include that setter in the context we pass to the handler.
      {
        setParentGroupId: stateSetters.setParentGroupId,
        navigationHistory,
        setNavigationHistory: stateSetters.setNavigationHistory,
      }
    );
  };
// Breadcrumb click handler - navigates back to main view or parent process group
  const handleBreadcrumbClick = async (
    dispatch?: any,
    clickedIndex?: number
  ) => {
    console.log('Layout: Navigating back to main view', clickedIndex);
    await actionHandlers.handleBreadcrumbClickAction({
      setIsInsideProcessGroup: stateSetters.setIsInsideProcessGroup,
      setCurrentProcessGroupName: stateSetters.setCurrentProcessGroupName,
      setParentGroupId: stateSetters.setParentGroupId,
      setProcessorsWithReposition: stateSetters.setProcessorsWithReposition,
      getRootProcessGroupId: actionHandlers.getRootProcessGroupId,
      dispatch,
      clickedIndex,
      navigationHistory,
      setNavigationHistory: stateSetters.setNavigationHistory,
    });
  };

  return {
    handleBoxDoubleClick,
    handleBreadcrumbClick,
  };
};

/**
 * Creates state setters context for Layout
 */
export const createLayoutStateSetters = (
  setIsInsideProcessGroup: (inside: boolean) => void,
  setCurrentProcessGroupName: (name: string | undefined) => void,
  setSelectedBoxId: (id: string | undefined) => void,
  setSelectedBoxName: (name: string | undefined) => void,
  setParentGroupId: (id: string) => void,
  // This setter is used in multiple handlers that need to update the processors list with repositioning after an action that changes the layout (like paste or delete), so we include it in the context to avoid having to pass it separately to each handler.
  setProcessorsWithReposition: (processors: any[]) => void,
  // Optional setter for navigation history, which is used to keep track of the breadcrumb trail as the user navigates through process groups. This allows us to update the breadcrumb configuration and handle breadcrumb clicks appropriately.
  setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void
): LayoutStateSetters => {
  return {
    setIsInsideProcessGroup,
    setCurrentProcessGroupName,
    setSelectedBoxId,
    setSelectedBoxName,
    setParentGroupId,
    setProcessorsWithReposition,
    // Include the navigation history setter in the context so it can be used by handlers that need to update the breadcrumb trail.
    setNavigationHistory,
  };
};

/**
 * Creates action handlers context for Layout
 */
export const createLayoutActionHandlers = (): LayoutActionHandlers => {
  return {
    getRootProcessGroupId: () => nifiApiService.getRootProcessGroupId(),
    handleBoxDoubleClickAction,
    handleBreadcrumbClickAction,
  };
};

