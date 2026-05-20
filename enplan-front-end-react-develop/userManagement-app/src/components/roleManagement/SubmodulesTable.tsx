import React, { useMemo, useRef } from 'react';
import { Box } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import {
  getBaseSpanStyles,
  getCellContentStyles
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

interface SubmodulesTableProps {
  submodules: Array<{
    name: string;
    isActive: boolean;
  }>;
  // Pass the parent module name along with the submodule so container
  // does not need to search globally for the module when a submodule is clicked.
  onSubmoduleClick: (moduleName: string | null, submoduleName: string) => void;
  moduleName?: string | null;
  tableHeight: string;
  minRows: number;
  noOuterBorder?: boolean;
  externalGridRef?: React.RefObject<any>;
}

// Submodule cell renderer - moved outside component for performance
const createSubmoduleCellRenderer = (
  onSubmoduleClick: (moduleName: string | null, submoduleName: string) => void,
  moduleName?: string | null
) => (params: any) => {
  const data = params.data;
  
  if (!data?.isPlaceholder && !data) {
    return (
      <PlaceholderCell>
        <Box sx={getCellContentStyles()}>
          <span style={getBaseSpanStyles()}>Sub Module</span>
        </Box>
      </PlaceholderCell>
    );
  }

  if (data.isPlaceholder) {
    return (
      <PlaceholderCell>
        <Box sx={getCellContentStyles()}>
          <span style={getBaseSpanStyles()}>Sub Module</span>
        </Box>
      </PlaceholderCell>
    );
  }

  const { name: submoduleName, isActive } = data;
  const contextModuleName = params?.context?.moduleName ?? moduleName ?? null;

  return (
    <Box
      onClick={() => onSubmoduleClick(contextModuleName, submoduleName)}
      sx={{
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
        // Use the same ash hover color when selected to keep visual consistency
        backgroundColor: isActive ? 'rgba(242, 242, 240, 1)' : '#ffffff',
        borderBottom: '1px solid rgba(242, 242, 240, 1)',
        '&:hover': {
          backgroundColor: 'rgba(242, 242, 240, 1)'
        }
      }}
    >
      <Box sx={getCellContentStyles()}>
        <span style={getBaseSpanStyles()}>{submoduleName}</span>
      </Box>
    </Box>
  );
};

const SubmodulesTable: React.FC<SubmodulesTableProps> = ({
  submodules,
  onSubmoduleClick,
  moduleName,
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
    return createRowDataWithPlaceholders(submodules, minRows);
  }, [submodules, minRows]);

  const columnDefs = useMemo(() => [
    {
      headerName: 'Sub Module',
      field: 'name',
      width: 320,
      cellRenderer: createSubmoduleCellRenderer(onSubmoduleClick, moduleName),
      sortable: true,
      filter: false,
      resizable: false
    }
  ], [onSubmoduleClick, moduleName]);

  return (
    <TableWrapper
      gridRef={gridRef}
      rowData={rowData}
      columnDefs={columnDefs}
      gridIcons={gridIcons}
      tableHeight={tableHeight}
      width="320px"
      noOuterBorder={noOuterBorder}
      borderLeft={false}
      borderRight={false}
    />
  );
};

export default SubmodulesTable;