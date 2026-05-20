import { ProcessGroupBoxState } from './useProcessGroupBoxState';

/**
 * Helper function to create a grid update handler for ValueDropdownPopover
 * Extracted to reduce duplication
 */
export const createGridUpdateHandler = (
  state: ProcessGroupBoxState
): ((propertyName: string, value: string) => void) => {
  return (propertyName: string, value: string) => {
    // Update grid if available
    if (state.propertiesGridRef.current?.api) {
      const rowData = state.propertiesGridRef.current.api.getRowData();
      const updatedRowData = rowData.map((row: any) => 
        row.propertyName === propertyName
          ? { ...row, value }
          : row
      );
      state.propertiesGridRef.current.api.setRowData(updatedRowData);
    }
  };
};

