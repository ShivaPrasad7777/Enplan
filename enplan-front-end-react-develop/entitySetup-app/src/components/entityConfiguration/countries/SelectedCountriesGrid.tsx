import React, { useMemo } from 'react';
import { Box, Paper, Typography } from '@mui/material';
const AgGridShell = React.lazy(() => import('commonApp/AgGridShell'));
import GridStyles from '../../grid/GridStyles';
import { createCountryColumnDefs, createGridOptions } from '../shared/gridUtils';
import { commonStyles, entityConfigurationStyles } from '../styles';
import StatusMessage from '../shared/StatusMessage';

interface SelectedCountriesGridProps {
  selectedCountries: string[];
  isEditMode: boolean;
  handleCountryToggle: (country: string) => void;
  prePopulatedCountries: string[];
  isLoadingSelectedCountries?: boolean;
  onLoadingChange?: (isLoading: boolean) => void;
}

const SelectedCountriesGrid: React.FC<SelectedCountriesGridProps> = ({
  selectedCountries,
  isEditMode,
  handleCountryToggle,
  prePopulatedCountries,
  isLoadingSelectedCountries = false,
  onLoadingChange
}) => {
  React.useEffect(() => {
    if (typeof (onLoadingChange) === 'function') onLoadingChange(!!isLoadingSelectedCountries);
  }, [isLoadingSelectedCountries, onLoadingChange]);
  // Memoize static configurations to prevent recreation on every render
  const defaultColDef = useMemo(() => ({
    suppressHeaderClickSorting: true,
    sortable: true,
    filter: true,
    resizable: true,
    headerClass: 'ag-header-cell-custom',
    unSortIcon: true,
    sortingOrder: ['asc', 'desc', null] as unknown as Array<'asc'|'desc'|null>,
  }), []);

  const gridOptions = useMemo(() => createGridOptions(), []);
  
  // Memoize column definitions to prevent recreation on every render
  // AG Grid will efficiently update when rowData changes without recreating columns
  const countryColumnDefs = useMemo(() => 
    createCountryColumnDefs(isEditMode, handleCountryToggle, prePopulatedCountries), 
    [isEditMode, handleCountryToggle, prePopulatedCountries]
  );

  // Memoize row data - AG Grid will detect changes and update efficiently
  const rowData = useMemo(() => 
    selectedCountries.map(country => ({
      country,
      isPrePopulated: prePopulatedCountries.includes(country)
    })), 
    [selectedCountries, prePopulatedCountries]
  );

  const onSortChanged = () => {
    // Let AG Grid handle sorting internally
  };

  return (
    <Paper sx={{ ...commonStyles.basePaper, ...entityConfigurationStyles.gridPaper, width: '100%', maxWidth: '320px', height: '100%', paddingTop: '12px', boxSizing: 'border-box' }}>
      <Typography variant="h6" sx={{ ...commonStyles.baseHeader, ...entityConfigurationStyles.gridHeader }}>
        Selected Countries
      </Typography>
      <Box sx={{ ...commonStyles.baseGridContainer, ...commonStyles.gridContainer }}>
        {isLoadingSelectedCountries ? (
          <StatusMessage message="Loading selected countries..." type="loading" />
        ) : (
          <AgGridShell
            rowData={rowData}
            columnDefs={countryColumnDefs}
            defaultColDef={defaultColDef}
            rowHeight={30}
            headerHeight={34}
            gridOptions={gridOptions}
            onSortChanged={onSortChanged}
            getRowStyle={() => ({ backgroundColor: 'transparent' })}
            isDraggable={false}
          />
        )}
      </Box>
      <GridStyles />
    </Paper>
  );
};

export default SelectedCountriesGrid;
