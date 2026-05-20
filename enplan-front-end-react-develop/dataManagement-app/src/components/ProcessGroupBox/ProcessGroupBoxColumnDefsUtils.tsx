// ProcessGroupBoxColumnDefsUtils.tsx - Common utilities for column definitions
import { SxProps, Theme } from '@mui/material';

// Common cell style used across all columns
export const commonCellStyle = {
  display: 'flex',
  alignItems: 'center',
  padding: '8px 12px',
};

// Common column configuration
export const commonColumnConfig = {
  sortable: false,
  filter: false,
  suppressHeaderMenuButton: true,
  cellStyle: commonCellStyle,
  headerClass: 'ag-header-cell-custom',
  cellClass: 'ag-cell-custom',
};

// Common button style for action buttons
export const actionButtonSx: SxProps<Theme> = {
  width: '20px',
  height: '20px',
  border: 'none',
  backgroundColor: 'transparent',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  '&:hover': {
    backgroundColor: '#F0F0F0',
    borderRadius: '4px',
  },
};

