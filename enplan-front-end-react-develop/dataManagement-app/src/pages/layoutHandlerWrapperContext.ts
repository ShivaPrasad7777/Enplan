// Context interfaces for layout handler wrappers - extracted to reduce parameter count

export interface LayoutStateSetters {
  setIsInsideProcessGroup: (inside: boolean) => void;
  setCurrentProcessGroupName: (name: string | undefined) => void;
  setSelectedBoxId: (id: string | undefined) => void;
  setSelectedBoxName: (name: string | undefined) => void;
  setParentGroupId: (id: string) => void;
  setProcessorsWithReposition: (processors: any[]) => void;
  // Optional navigation history state and setter for breadcrumb navigation
  setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void;
}

export interface LayoutActionHandlers {
  getRootProcessGroupId: () => Promise<string>;
  handleBoxDoubleClickAction: (
    boxId: string,
    boxName: string,
    setIsInsideProcessGroup: (inside: boolean) => void,
    setCurrentProcessGroupName: (name: string | undefined) => void,
    setSelectedBoxId: (id: string | undefined) => void,
    // Note: setSelectedBoxName is included here for completeness, but in practice it may not be necessary to update the selected box name on double click since the name typically doesn't change. However, it's included in case there are any UI elements that rely on it being set when a box is selected.
    //  Added setSelectedBoxName to the double click handler context to ensure that any UI elements that rely on the selected box name being set will have it available when a box is double-clicked, even if the name doesn't actually change. This is a precautionary measure to prevent potential issues with undefined names in the UI after a double click.
    setSelectedBoxName: (name: string | undefined) => void,
    setParentGroupId: (id: string) => void,
    navigationHistory?: Array<{ id: string; name: string }>,
    setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void
  ) => void;
  handleBreadcrumbClickAction: (
    setIsInsideProcessGroup: (inside: boolean) => void,
    setCurrentProcessGroupName: (name: string | undefined) => void,
    setParentGroupId: (id: string) => void,
    setProcessorsWithReposition: (processors: any[]) => void,
    getRootProcessGroupId: () => Promise<string>,
    // Optional parameters for navigation history management
    dispatch?: any,
    clickedIndex?: number,
    navigationHistory?: Array<{ id: string; name: string }>,
    setNavigationHistory?: (history: Array<{ id: string; name: string }>) => void
  ) => Promise<void>;
}

