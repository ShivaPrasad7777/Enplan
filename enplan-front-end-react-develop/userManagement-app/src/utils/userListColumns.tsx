import { createEllipsisCellRenderer } from 'commonApp/cellRenderers';
import { 
  createBaseColumnProps, 
  createCellStyles 
} from './gridUtils';

/**
 * Create AG Grid column definitions for user list
 */
export const createUserColumnDefs = (searchValue: string, nameCellRenderer: any) => [
  {
    field: 'name',
    headerName: 'Name',
    ...createBaseColumnProps(28, searchValue, 34),
    suppressHeaderClickSorting: true,
    valueGetter: (params: any) => {
      const user = params.data;
      return `${user.firstname || ''} ${user.lastname || ''}`.trim() || 'N/A';
    },
    cellRenderer: nameCellRenderer,
    cellStyle: {
      ...createCellStyles(true),
      padding: '0 12px',
      paddingTop: '0',
      paddingLeft: '12px',
      paddingRight: '12px',
      paddingBottom: '0'
    },
  },
  {
    field: 'emailid',
    headerName: 'User ID',
    ...createBaseColumnProps(28, searchValue, 24),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  },
  {
    field: 'phonenumber',
    headerName: 'Phone Number',
    ...createBaseColumnProps(25, searchValue, 20),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  },
  {
    field: 'role',
    headerName: 'Role',
    ...createBaseColumnProps(25, searchValue, 25),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  },
  {
    field: 'department',
    headerName: 'Department',
    ...createBaseColumnProps(25, searchValue, 25),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  },
  {
    field: 'reportingmanager',
    headerName: 'Reporting Manager',
    ...createBaseColumnProps(25, searchValue, 24),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  },
  {
    field: 'dottedorprojectmanager',
    headerName: 'Project Manager',
    ...createBaseColumnProps(25, searchValue, 24),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  },
  {
    headerName: 'Action',
    // slightly larger to provide more room on the right side
    width: 140,
    resizable: true,
    suppressMovableColumns: false,
    headerClass: 'ag-header-cell-custom',
    cellClass: 'ag-cell-custom action-cell-no-border',
    cellRenderer: 'actionRenderer',
    sortable: false,
    filter: false,
    cellStyle: {
      borderRight: 'none',
      padding: '0 4px',
      overflow: 'visible'
    }
  },
  {
    field: 'status',
    headerName: 'Status',
    // slightly reduce flex so Action column gains a bit more room
    ...createBaseColumnProps(17, searchValue, 20),
    cellRenderer: createEllipsisCellRenderer(searchValue),
    cellStyle: createCellStyles(true),
  }
];

