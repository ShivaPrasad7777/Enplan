import React, { useMemo, useRef } from 'react';
import { Box } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import AgGridShell from 'commonApp/AgGridShell';
import {
  getBaseSpanStyles,
  getCellContentStyles,
  getCheckboxContainerStyles,
  getCheckboxStyles
} from '../userManagement/PermissionTableConstants';
import PermissionCheckbox from './PermissionCheckbox';
import { permissionCheckboxSx } from './permissionStyles';
import { createGridIcons } from '../../constants/userListConstants';
import {
  getDefaultColDef,
  getCommonGridOptions,
  getPlaceholderRowStyle,
  ClickableBox,
  PlaceholderCell,
  createRowDataWithPlaceholders
} from './tableHelpers';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

ModuleRegistry.registerModules([AllCommunityModule]);

interface PermissionsTableProps {
  permissions: Array<{
    name: string;
    key: string;
    isSelected: boolean;
    isSelectAll?: boolean;
    id?: string;
  }>;
  onPermissionToggle: (permissionKey: string) => void;
  onSelectAllToggle: () => void;
  isReadOnly?: boolean;
  tableHeight: string;
  minRows: number;
  isModuleEnabled: boolean;
  noOuterBorder?: boolean;
  externalGridRef?: React.RefObject<any>;
  scopeKey?: string | null;
}

// Permission cell renderer - moved outside component for performance
const createPermissionCellRenderer = (
  onPermissionToggle: (permissionName: string) => void,
  onSelectAllToggle: () => void,
  isReadOnly: boolean,
  isModuleEnabled: boolean
) => (params: any) => {
  const data = params.data;

  // If there is no data or this is a placeholder row, render the placeholder cell
  if (!data || data.isPlaceholder) {
    return (
      <PlaceholderCell>
        <Box sx={getCellContentStyles()}>
          <span style={getBaseSpanStyles()}>Permission</span>
        </Box>
      </PlaceholderCell>
    );
  }

  console.log('🖨️ PermissionCellRenderer render', { permissionName: data.name, permissionKey: data.key, isSelected: data.isSelected });

  const { name: permissionName, key: permissionKey, isSelected, isSelectAll } = data;

  if (isSelectAll) {
    return (
      <Box sx={{ width: '100%', height: '100%' }}>
        <PermissionCheckbox
          checked={isSelected}
          onChange={() => { console.log('🔘 onSelectAllToggle clicked'); onSelectAllToggle(); }}
          onClick={() => { console.log('🔘 Calling onSelectAllToggle'); onSelectAllToggle(); }}
          label="Select All"
          disabled={isReadOnly || !isModuleEnabled}
          sx={getCheckboxStyles()}
          containerSx={getCheckboxContainerStyles()}
          ariaLabel="Select All Permissions"
        />
      </Box>
    );
  }

  return (
    <ClickableBox
      onClick={() => {
        console.log('🔘 Calling onPermissionToggle for key:', permissionKey, 'with label:', permissionName);
        onPermissionToggle(permissionKey);
      }}
      isDisabled={isReadOnly || !isModuleEnabled}
      ariaLabel={`Permission ${permissionName}`}
    >
      <ClickableBox
        onClick={() => {
          console.log('🔘 Calling onPermissionToggle for key:', permissionKey, 'with label:', permissionName);
          onPermissionToggle(permissionKey);
        }}
        isDisabled={isReadOnly || !isModuleEnabled}
        ariaLabel={`Permission ${permissionName}`}
      >
        <PermissionCheckbox
          checked={isSelected}
          onChange={() => { console.log('🔘 onPermissionCheckbox clicked', { permissionKey, permissionName }); onPermissionToggle(permissionKey); }}
          label={permissionName}
          disabled={isReadOnly || !isModuleEnabled}
          sx={permissionCheckboxSx}
          containerSx={{ display: 'flex', alignItems: 'center', paddingLeft: '12px', width: '100%', height: '100%' }}
        />
      </ClickableBox>
    </ClickableBox>
  );
};

const PermissionsTable: React.FC<PermissionsTableProps> = ({
  permissions,
  onPermissionToggle,
  onSelectAllToggle,
  isReadOnly = false,
  tableHeight,
  minRows,
  isModuleEnabled,
  noOuterBorder = false,
  externalGridRef,
  scopeKey = null
}) => {
  console.log('🔎 PermissionsTable props:', { permissionsLength: permissions.length, isModuleEnabled, isReadOnly, scopeKey });
  const localGridRef = useRef<AgGridReact<any>>(null);
  const gridRef = externalGridRef ?? localGridRef;
  const gridIcons = useMemo(() => createGridIcons(), []);

  // Prepare row data - ensure minimum rows
  const rowData = useMemo(() => {
    return createRowDataWithPlaceholders(permissions, minRows, scopeKey);
  }, [permissions, minRows, scopeKey]);

  const columnDefs = useMemo(() => [
    {
      headerName: 'Permissions',
      field: 'name',
      flex: 1,
      cellRenderer: createPermissionCellRenderer(onPermissionToggle, onSelectAllToggle, isReadOnly, isModuleEnabled),
      sortable: true,
      filter: false,
      resizable: false
    }
  ], [isModuleEnabled, isReadOnly, onPermissionToggle, onSelectAllToggle]);

  return (
    <Box sx={{
      border: noOuterBorder ? 'none' : '1px solid rgb(241 241 239)',
      borderLeft: 'none',
      borderRadius: '0px',
      backgroundColor: '#fff',
      overflow: 'hidden',
      flex: 1.2,
      boxSizing: 'border-box',
      height: tableHeight,
      maxHeight: tableHeight,
      userSelect: 'none'
      ,
      // Remove left padding for AG Grid cells in this Permissions table only
      '& .enplan-ag-grid.ag-theme-alpine .ag-cell': {
        paddingLeft: '0px !important'
      },
      // Override AG Grid hover (default sky-blue) to use white background on hover
      '& .ag-row-hover, & .ag-row-hover .ag-cell, & .ag-row-hover .ag-cell-wrapper, & .ag-row-hover .ag-cell-value,': {
        backgroundColor: '#ffffff !important',
        backgroundImage: 'none !important'
      },
      // In some themes AG Grid applies hover on .ag-row or .ag-row .ag-cell-wrapper
      '& .ag-row, & .ag-row .ag-cell, & .ag-row .ag-cell-wrapper, & .ag-row .ag-cell-value, & .ag-row:hover, & .ag-row .ag-cell:hover': {
        backgroundColor: '#ffffff !important',
        backgroundImage: 'none !important'
      },
      // Ensure cell inner value area also gets white background
      '& .ag-cell-value, & .ag-cell-wrapper, & .ag-cell': {
        backgroundColor: 'transparent !important'
      }
    }}>
      <AgGridShell
        gridRef={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={getDefaultColDef()}
        rowHeight={40}
        headerHeight={0}
        getRowStyle={getPlaceholderRowStyle}
        gridOptions={{
          ...getCommonGridOptions(gridIcons),
          getRowId: (params: any) => params?.data?.id,
          context: { scopeKey }
        }}
        isDraggable={false}
      />
    </Box>
  );
};

export default PermissionsTable;