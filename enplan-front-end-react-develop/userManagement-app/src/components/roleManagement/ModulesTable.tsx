import React, { useMemo, useRef } from 'react';
import { Box } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import ToggleSwitch from 'commonApp/ToggleSwitch';
import ModuleIcon from '../userManagement/ModuleIcons';
import {
  getBaseCellStyles,
  getBaseSpanStyles,
  getModuleHeaderContainerStyles,
  getModuleIconContainerStyles
} from '../userManagement/PermissionTableConstants';
import { createGridIcons } from '../../constants/userListConstants';
import {
  PlaceholderCell,
  createRowDataWithPlaceholders,
  TableWrapper
} from './tableHelpers';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

ModuleRegistry.registerModules([AllCommunityModule]);

interface ModulesTableProps {
  modules: Array<{
    name: string;
    isEnabled: boolean;
    isActive: boolean;
  }>;
  onModuleClick: (moduleName: string) => void;
  onModuleToggle: (moduleName: string) => void;
  isReadOnly?: boolean;
  tableHeight: string;
  minRows: number;
  noOuterBorder?: boolean;
  externalGridRef?: React.RefObject<any>;
}

// Module cell renderer - moved outside component for performance
const createModuleCellRenderer = (
  onModuleClick: (moduleName: string) => void,
  onModuleToggle: (moduleName: string) => void,
  isReadOnly: boolean
) => (params: any) => {
  const data = params.data;
  
  if (!data?.isPlaceholder && !data) {
    return <PlaceholderCell />;
  }

  if (data.isPlaceholder) {
    return <PlaceholderCell />;
  }

  const { name: moduleName, isEnabled: isModuleEnabled, isActive } = data;

  return (
    <Box
      onClick={() => onModuleClick(moduleName)}
      sx={{
        ...getBaseCellStyles('100%', isActive ? '#e3f2fd' : '#ffffff'),
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        backgroundColor: isActive ? '#e3f2fd' : '#ffffff',
        color: '#5F6368',
        '&:hover': {
          backgroundColor: '#e3f2fd'
        }
      }}
    >
      <Box sx={{
        ...getModuleHeaderContainerStyles(),
        justifyContent: 'space-between',
        width: '100%',
        paddingLeft: '12px',
        paddingRight: '12px'
      }}>
        <Box sx={getModuleIconContainerStyles()}>
          <ModuleIcon moduleName={moduleName} />
          <span style={getBaseSpanStyles()}>{moduleName}</span>
        </Box>
        <Box 
          sx={{ 
            width: 30, 
            height: 14, 
            display: 'flex', 
            alignItems: 'center', 
            flexShrink: 0,
            // Ensure toggle circle alignment is consistent across rows in this table
            '& .toggle-switch': { display: 'inline-block', width: '30px', height: '14px', overflow: 'hidden' },
            '& .toggle-switch .switch': { transition: 'background-color 0.3s ease, border-color 0.3s ease, opacity 0.3s ease', overflow: 'hidden', boxSizing: 'border-box' },
            '& .toggle-switch .circle': { left: '1.5px', top: '1.4px', transform: 'translateX(0)', transition: 'transform 0.3s ease !important, background-color 0.3s ease !important', willChange: 'transform' },
            '& .toggle-switch .switch.on .circle': { transform: 'translateX(16px)', backgroundColor: 'rgba(0, 111, 230, 1)' },
            '& .toggle-switch .switch.off .circle': { transform: 'translateX(0)', backgroundColor: 'rgba(210, 228, 253, 1)' }
          }}
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <ToggleSwitch
            isOn={isModuleEnabled}
            handleToggle={() => onModuleToggle(moduleName)}
            disabled={isReadOnly}
            showPointerOnDisabled={true}
          />
        </Box>
      </Box>
    </Box>
  );
};

const ModulesTable: React.FC<ModulesTableProps> = ({
  modules,
  onModuleClick,
  onModuleToggle,
  isReadOnly = false,
  tableHeight,
  minRows,
  noOuterBorder = false,
  externalGridRef
}) => {
  const localGridRef = useRef<AgGridReact<any>>(null);
  const gridRef = externalGridRef ?? localGridRef;
  const gridIcons = useMemo(() => createGridIcons(), []);

  // Prepare row data - ensure minimum rows
  const rowData = useMemo(() => {
    return createRowDataWithPlaceholders(modules, minRows);
  }, [modules, minRows]);

  const columnDefs = useMemo(() => [
    {
      headerName: 'Module',
      field: 'name',
      width: 360,
      cellRenderer: createModuleCellRenderer(onModuleClick, onModuleToggle, isReadOnly),
      sortable: true,
      filter: false,
      resizable: false
    }
  ], [onModuleClick, onModuleToggle, isReadOnly]);

  return (
    <TableWrapper
      gridRef={gridRef}
      rowData={rowData}
      columnDefs={columnDefs}
      gridIcons={gridIcons}
      tableHeight={tableHeight}
      width="360px"
      noOuterBorder={noOuterBorder}
      borderRight={false}
    />
  );
};

export default ModulesTable;