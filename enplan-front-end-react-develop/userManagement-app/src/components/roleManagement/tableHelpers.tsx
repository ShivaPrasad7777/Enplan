import React from 'react';
import { Box } from '@mui/material';
import AgGridShell from 'commonApp/AgGridShell';

/**
 * Shared utility functions and components for role management tables
 * to eliminate code duplication between ModulesTable, SubmodulesTable, and PermissionsTable
 */

// Common AG Grid configuration
export const getDefaultColDef = () => ({
  sortable: false,
  filter: false,
  suppressHeaderClickSorting: true,
});

export const getCommonGridOptions = (gridIcons: any) => ({
  suppressSizeToFit: false,
  domLayout: 'normal' as const,
  rowHeight: 40,
  icons: gridIcons,
  suppressRowVirtualisation: true,
  rowBuffer: 0,
  suppressScrollOnNewData: true,
  ensureDomOrder: true,
});

export const getPlaceholderRowStyle = (params: any) => {
  if (params.data?.isPlaceholder) {
    return {
      backgroundColor: '#ffffff',
      opacity: 0.5,
      pointerEvents: 'none' as const,
    };
  }
  return {};
};

// Common styles for clickable cell container
export const getClickableCellContainerStyles = (backgroundColor: string = '#ffffff') => ({
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  backgroundColor,
  borderBottom: '1px solid rgba(242, 242, 240, 1)',
});

// Styles for placeholder cell
export const getPlaceholderCellContainerStyles = () => ({
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#ffffff',
  opacity: 0.5,
});

// Create row data with placeholders
export const createRowDataWithPlaceholders = <T extends { id?: string; name?: string }>(
  rows: T[],
  minRows: number,
  scopeKey?: string | null
): Array<T & { id: string; isPlaceholder?: boolean }> => {
  const result = [...rows];

  // Only render placeholder rows when the source list is fully empty.
  // If we have at least one real row, do not show placeholders.
  if (result.length === 0) {
    while (result.length < minRows) {
      result.push({
        name: '',
        isPlaceholder: true,
        id: `placeholder-${result.length}`,
      } as any);
    }
  }

  return result.map((row, index) => {
    const rowId = row.id ?? row.name ?? `row-${index}`;
    return {
      ...row,
      id: scopeKey ? `${scopeKey}-${rowId}` : rowId,
    };
  });
};

interface ClickableBoxProps {
  onClick: (e?: any) => void;
  isDisabled?: boolean;
  backgroundColor?: string;
  hoverColor?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  sx?: any;
}

/**
 * Reusable clickable box component with event propagation control
 * Prevents clicks on form controls from bubbling up
 */
export const ClickableBox: React.FC<ClickableBoxProps> = ({
  onClick,
  isDisabled = false,
  backgroundColor = '#ffffff',
  hoverColor,
  ariaLabel,
  children,
  sx = {},
}) => {
  const handleClick = (e: any) => {
    // Ignore clicks that originate from form controls (checkbox/input/label)
    const target = e?.target as HTMLElement | null;
    if (target?.closest?.('input,button,label')) {
      return;
    }

    if (!isDisabled) {
      onClick(e);
    }
  };

  return (
    <Box
      component="button"
      onClick={handleClick}
      tabIndex={0}
      aria-label={ariaLabel}
      sx={{
        ...getClickableCellContainerStyles(backgroundColor),
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        border: 'none',
        padding: 0,
        ...(hoverColor && {
          '&:hover': {
            backgroundColor: hoverColor,
          },
        }),
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

/**
 * Common placeholder cell renderer component
 */
interface PlaceholderCellProps {
  text?: string;
  children?: React.ReactNode;
}

export const PlaceholderCell: React.FC<PlaceholderCellProps> = ({ text, children }) => (
  <Box sx={getPlaceholderCellContainerStyles()}>
    {children || text}
  </Box>
);

// Common styles for hiding horizontal scrollbar
export const getHideHorizontalScrollbarStyles = () => ({
  '& .ag-body-horizontal-scroll': {
    height: '0px !important',
    maxHeight: '0px !important',
    minHeight: '0px !important',
    display: 'none !important',
  },
  '& .ag-body-viewport, & .ag-center-cols-viewport, & .ag-center-cols-clipper, & .ag-center-cols-container':
    {
      overflowX: 'hidden !important',
      touchAction: 'pan-y !important',
    },
});

// Common table wrapper styles
interface TableWrapperStyles {
  width: string;
  borderLeft?: boolean;
  borderRight?: boolean;
}

export const getTableWrapperStyles = (
  { width, borderLeft = false, borderRight = false }: TableWrapperStyles,
  noOuterBorder: boolean,
  tableHeight: string
) => ({
  border: noOuterBorder ? 'none' : '1px solid rgb(241 241 239)',
  borderLeft: noOuterBorder || !borderLeft ? 'none' : undefined,
  borderRight: noOuterBorder || !borderRight ? 'none' : undefined,
  borderRadius: '0px',
  backgroundColor: '#fff',
  overflow: 'hidden',
  width,
  boxSizing: 'border-box' as const,
  height: tableHeight,
  maxHeight: tableHeight,
  userSelect: 'none' as const,
  ...getHideHorizontalScrollbarStyles(),
});

// Common table wrapper component
interface TableWrapperProps {
  gridRef: React.RefObject<any>;
  rowData: any[];
  columnDefs: any[];
  gridIcons: any;
  tableHeight: string;
  width: string;
  noOuterBorder?: boolean;
  borderLeft?: boolean;
  borderRight?: boolean;
  additionalStyles?: any;
}

export const TableWrapper: React.FC<TableWrapperProps> = ({
  gridRef,
  rowData,
  columnDefs,
  gridIcons,
  tableHeight,
  width,
  noOuterBorder = false,
  borderLeft = false,
  borderRight = false,
  additionalStyles = {},
}) => (
  <Box
    sx={{
      ...getTableWrapperStyles({ width, borderLeft, borderRight }, noOuterBorder, tableHeight),
      ...additionalStyles,
    }}
  >
    <AgGridShell
      gridRef={gridRef}
      rowData={rowData}
      columnDefs={columnDefs}
      defaultColDef={getDefaultColDef()}
      rowHeight={40}
      headerHeight={0}
      getRowStyle={getPlaceholderRowStyle}
      gridOptions={getCommonGridOptions(gridIcons)}
      isDraggable={false}
    />
  </Box>
);
