// Helper functions for Layout handler logic - extracted to reduce cognitive complexity
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';

/**
 * Handles box click
 */
export const handleBoxClickAction = (
  boxId: string,
  boxName: string,
  setSelectedBoxId: (id: string | undefined) => void,
  setSelectedBoxName: (name: string | undefined) => void
) => {
  setSelectedBoxId(boxId);
  setSelectedBoxName(boxName);
};

/**
 * Handles deselecting active box
 */
export const handleDeselectActiveBox = (
  selectedBoxId: string | undefined,
  setSelectedBoxId: (id: string | undefined) => void,
  setSelectedBoxName: (name: string | undefined) => void
) => {
  if (selectedBoxId) {
    setSelectedBoxId(undefined);
    setSelectedBoxName(undefined);
  }
};

/**
 * Handles box double click
 */
// Note: the actual navigation logic is handled in the base handler (handleBoxDoubleClickAction), so this wrapper is just for URL synchronization and to maintain backwards compatibility with the old parameter list.
export type BoxDoubleClickParams = {
  boxId: string;
  boxName: string;
  setIsInsideProcessGroup: (inside: boolean) => void;
  setCurrentProcessGroupName: (name: string | undefined) => void;
  setSelectedBoxId: (id: string | undefined) => void;
  setSelectedBoxName: (name: string | undefined) => void;
  setParentGroupId: (id: string) => void;
  navigationHistory?: Array<{ id: string; name: string }>;
  setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void;
};

// Backwards-compatible handler: accepts either the old parameter list or a single params object.
export const handleBoxDoubleClickAction = (
  // For backwards compatibility, this function can accept either the old parameter list or a single params object. The function will detect which one is being used and map it to the new params object format.
  boxIdOrParams: string | BoxDoubleClickParams,
  boxName?: string,
  setIsInsideProcessGroup?: (inside: boolean) => void,
  setCurrentProcessGroupName?: (name: string | undefined) => void,
  setSelectedBoxId?: (id: string | undefined) => void,
  setSelectedBoxName?: (name: string | undefined) => void,
  options?: {
    setParentGroupId?: (id: string) => void;
    navigationHistory?: Array<{ id: string; name: string }>;
    setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void;
  }
) => {
  // Map old parameters to new params object if necessary
  let params: BoxDoubleClickParams;
  if (typeof boxIdOrParams === 'string') {
    // old signature: map positional args into params
    params = {
      boxId: boxIdOrParams,
      boxName: boxName as string,
      setIsInsideProcessGroup: setIsInsideProcessGroup as (inside: boolean) => void,
      setCurrentProcessGroupName: setCurrentProcessGroupName as (name: string | undefined) => void,
      setSelectedBoxId: setSelectedBoxId as (id: string | undefined) => void,
      setSelectedBoxName: setSelectedBoxName as (name: string | undefined) => void,
      setParentGroupId: (options && typeof options.setParentGroupId === 'function') ? options.setParentGroupId : (options as any) as (id: string) => void,
      navigationHistory: options?.navigationHistory,
      setNavigationHistory: options?.setNavigationHistory,
    };
  } else {
    params = boxIdOrParams;
  }

  // Now we can use the params object as normal
  // The actual navigation logic is handled in the base handler, so this wrapper is just for URL synchronization and to maintain backwards compatibility with the old parameter list.
  const {
    boxId,
    boxName: name,
    setIsInsideProcessGroup: setInside,
    setCurrentProcessGroupName: setCurrentName,
    setSelectedBoxId: setId,
    setSelectedBoxName: setName,
    setParentGroupId: setParent,
    navigationHistory: navHistory,
    setNavigationHistory: setNavHistory,
  } = params;

  setInside(true);
  setCurrentName(name);
  setId(boxId);
  setName(name);
  setParent(boxId);

  // Add to navigation history
  if (setNavHistory && navHistory !== undefined) {
    setNavHistory([...navHistory, { id: boxId, name }]);
  }
};

/**
 * Handles breadcrumb click
 */
// Note: the actual navigation logic is handled in the base handler (handleBreadcrumbClickAction), so this wrapper is just for URL synchronization and to maintain backwards compatibility with the old parameter list.
export type BreadcrumbClickParams = {
  setIsInsideProcessGroup: (inside: boolean) => void;
  setCurrentProcessGroupName: (name: string | undefined) => void;
  setParentGroupId: (id: string) => void;
  setProcessorsWithReposition: (processors: any[]) => void;
  getRootProcessGroupId: () => Promise<string>;
  dispatch?: any;
  clickedIndex?: number;
  navigationHistory?: Array<{ id: string; name: string }>;
  setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void;
};

// Backwards-compatible async handler: supports either old parameter list or a single params object
export const handleBreadcrumbClickAction = async (params: BreadcrumbClickParams) => {
  const {
    setIsInsideProcessGroup,
    setCurrentProcessGroupName,
    setParentGroupId,
    setProcessorsWithReposition,
    getRootProcessGroupId,
    dispatch,
    clickedIndex,
    navigationHistory,
    setNavigationHistory,
  } = params;

  // If clickedIndex is undefined, we can assume this was called from the old signature and we want to navigate to root
  const prefetchAndGoToRoot = async (rootId: string) => {
    if (dispatch) {
      try {
        await dispatch(fetchFlowProcessGroups({ parentGroupId: rootId, uiOnly: true }));
      } catch (error) {
        console.error('Failed to prefetch process groups for root:', error);
      }
    }
    setIsInsideProcessGroup(false);
    setCurrentProcessGroupName(undefined);
    setParentGroupId(rootId);
    setProcessorsWithReposition([]);
    if (setNavigationHistory) setNavigationHistory([]);
  };

  // Prefetch process groups for the target level before navigating to it to ensure smoother UX with less loading states. This is especially important for intermediate levels since they are more likely to have multiple child groups/processors that need to be fetched.
  const prefetchAndGoToIntermediate = async (targetLevel: { id: string; name: string }, idx: number) => {
    if (dispatch) {
      try {
        await dispatch(fetchFlowProcessGroups({ parentGroupId: targetLevel.id, uiOnly: true }));
      } catch (error) {
        console.error('Failed to prefetch process groups for intermediate level:', error);
      }
    }
    const newHistory = (navigationHistory || []).slice(0, idx);
    if (setNavigationHistory) setNavigationHistory(newHistory);
    setIsInsideProcessGroup(true);
    setCurrentProcessGroupName(targetLevel.name);
    setParentGroupId(targetLevel.id);
    setProcessorsWithReposition([]);
  };

  // If clickedIndex is undefined or 0, navigate to root
  if (clickedIndex === undefined || clickedIndex === 0) {
    try {
      const rootId = await getRootProcessGroupId();
      await prefetchAndGoToRoot(rootId);
    } catch (error) {
      console.error('Failed to fetch root process group ID:', error);
    }
    return;
  }

  // Navigate to an intermediate level
  if (navigationHistory && setNavigationHistory && clickedIndex > 0) {
    const targetLevel = navigationHistory[clickedIndex - 1];
    await prefetchAndGoToIntermediate(targetLevel, clickedIndex);
  }
};

/**
 * Gets breadcrumb configuration
 */
export const getBreadcrumbConfiguration = (
  isInsideProcessGroup: boolean,
  currentProcessGroupName: string | undefined,
  selectedBoxName: string | undefined,
  selectedBoxId: string | undefined,
  // For backwards compatibility, we include the full navigation history in the breadcrumb configuration so that it can be used by the old breadcrumb component which relies on the navigation history being passed in as a prop. The new breadcrumb component doesn't require this since it gets the history from context, but we include it here to avoid needing to refactor the breadcrumb component at the same time as the layout handlers.
  navigationHistory?: Array<{ id: string; name: string }>
) => {
  if (isInsideProcessGroup) {
    return {
      flow: currentProcessGroupName,
      processGroup: undefined,
      id: undefined,
      // For backwards compatibility, we include the full navigation history in the breadcrumb configuration so that it can be used by the old breadcrumb component which relies on the navigation history being passed in as a prop. The new breadcrumb component doesn't require this since it gets the history from context, but we include it here to avoid needing to refactor the breadcrumb component at the same time as the layout handlers.
      hierarchy: navigationHistory || []
    };
  }
  return {
    flow: selectedBoxName,
    processGroup: 'Process Group',
    id: selectedBoxId,
    // If we're not inside a process group, we can treat the selected box as the top level in the breadcrumb hierarchy. This allows us to maintain a meaningful breadcrumb trail even when navigating to items that are not process groups, such as processors or remote process groups, without needing to refactor the breadcrumb component to handle multiple types of items.
    hierarchy: []
  };
};

/**
 * Handles view change
 */
export const handleViewChangeAction = (
  view: 'main' | 'controller-services',
  setCurrentView: (view: 'main' | 'controller-services') => void
) => {
  console.log('Layout: Changing view to:', view);
  setCurrentView(view);
};

/**
 * Handles process group action that requires selection
 */
export const handleProcessGroupActionWithSelection = async (
  action: () => Promise<void>,
  actionName: string,
  isProcessGroupSelected: () => boolean
) => {
  if (isProcessGroupSelected()) {
    await action();
  } else {
    console.log(`No process group selected for ${actionName}`);
  }
};
