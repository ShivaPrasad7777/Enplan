// Shared AG Grid setup hook for ProcessGroupBoxClean to reduce duplication
import { useMemo } from 'react';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { usePropertiesGridData } from './ProcessGroupBoxHooks';
import { createPropertiesColumnDefs, propertiesDefaultColDef } from './ProcessGroupBoxColumnDefs';

interface UseProcessGroupBoxCleanGridReturn {
  propertiesRowData: any[];
  propertiesColumnDefs: any[];
  propertiesDefaultColDef: any;
  propertiesGridOptions: any;
}

/**
 * Custom hook to set up AG Grid for ProcessGroupBoxClean
 * This reduces duplication between ProcessGroupBoxClean and ProcessGroupBox
 */
export const useProcessGroupBoxCleanGrid = (
  state: ProcessGroupBoxState
): UseProcessGroupBoxCleanGridReturn => {
  // AG Grid data
  const propertiesRowData = usePropertiesGridData(state.properties);
  
  // AG Grid column definitions
  const propertiesColumnDefs = useMemo(() => createPropertiesColumnDefs(
    state.setSelectedValueProperty,
    state.setValueDropdownText,
    state.setValueSetEmptyString,
    state.setValueDropdownAnchor,
    state.setSelectedProperty,
    state.setParameterName,
    state.setParameterValue,
    state.setSetEmptyString,
    state.setSensitiveValue,
    state.setParameterDescription,
    state.setShowEditParameterPanel,
    state.setProperties
  ), [state]);

  const propertiesGridOptions = useMemo(() => ({
    suppressCellFocus: true,
    rowSelection: 'none' as const,
  }), []);

  return {
    propertiesRowData,
    propertiesColumnDefs,
    propertiesDefaultColDef,
    propertiesGridOptions,
  };
};


