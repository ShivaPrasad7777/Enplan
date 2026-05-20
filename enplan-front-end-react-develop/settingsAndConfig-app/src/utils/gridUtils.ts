// Grid utilities for Settings & Configuration app

// Common column properties to eliminate duplication
export const createBaseColumnProps = (flex: number, searchValue: string, cellRendererWidth?: number) => ({
  sortable: true,
  filter: false,
  flex,
  resizable: true,
  suppressMovableColumns: false, // Will be overridden by AgGridShell
  headerClass: 'ag-header-cell-custom',
  cellClass: 'ag-cell-custom',
  cellRenderer: cellRendererWidth ? `createHighlightedCellRenderer(searchValue, ${cellRendererWidth})` : undefined,
});

// Common cell styles to eliminate duplication
export const createCellStyles = (hasOverflow = false) => ({
  ...(hasOverflow && {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }),
  paddingTop: '12px',
});

// Grid options factory to eliminate duplication
export const createGridOptions = (actionRenderer: any, icons: any) => ({
  headerHeight: 34,
  defaultColDef: {
    sortable: true,
    filter: false,
    resizable: true,
    suppressHeaderClickSorting: false, // Allow header click sorting
    suppressMovableColumns: false, // This will be overridden by AgGridShell
  },
  components: {
    actionRenderer: actionRenderer,
  },
  icons,
  overlayNoRowsTemplate: "<div style='padding: 20px; font-family: InterTight-Regular, Inter Tight, sans-serif; color: #5B6061;'>No authentication configurations available. Please check the API connection.</div>",
});

// Default column definition factory
export const createDefaultColDef = () => ({
  suppressHeaderClickSorting: false, // Allow header click sorting
  sortable: true,
  filter: false,
  resizable: true,
  headerClass: 'ag-header-cell-custom',
  unSortIcon: true,
  sortingOrder: ['asc', 'desc', null] as ('asc'|'desc'|null)[],
});

// Row style factory
export const createRowStyle = (params: any) => {
  const item = params.data;
  const isInactive = item.status === 'Inactive' || !item.isenabled;
  return {
    backgroundColor: 'rgba(255, 255, 255, 0)',
    borderBottom: '1px solid rgba(247, 247, 246, 1)',
    opacity: isInactive ? 0.7 : 1,
    filter: isInactive ? 'grayscale(0.3)' : 'none',
    transition: 'opacity 0.3s ease, filter 0.3s ease',
  };
};