// ProcessGroupBoxStyles.ts - All inline styles extracted from ProcessGroupBox component
import { SxProps, Theme } from '@mui/material';

// Main container styles
export const processGroupBoxContainerSx = (isSelected: boolean, isDragging: boolean, isHighlighted: boolean, position: { x: number; y: number }): SxProps<Theme> => ({
  position: 'absolute',
  left: `${position.x}px`,
  top: `${position.y}px`,
  width: '380px',
  backgroundColor: '#ffffff',
  border: isSelected ? '2px solid #0066ee' : '1px solid #d0d0d0',
  borderRadius: '8px',
  boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.15)' : '0 2px 8px rgba(0,0,0,0.1)',
  cursor: isDragging ? 'grabbing' : 'pointer',
  transition: 'box-shadow 0.2s ease, border 0.2s ease',
  outline: isHighlighted ? '3px solid #4CAF50' : 'none',
  '&:hover': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },
});

// Header styles
export const headerSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 12px',
  backgroundColor: '#f5f5f5',
  borderBottom: '1px solid #e0e0e0',
  borderTopLeftRadius: '8px',
  borderTopRightRadius: '8px',
  cursor: 'grab',
  '&:active': {
    cursor: 'grabbing',
  },
};

export const headerTitleSx: SxProps<Theme> = {
  fontSize: '14px',
  fontWeight: 600,
  color: '#333',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  flex: 1,
};

export const headerIconButtonSx: SxProps<Theme> = {
  padding: '4px',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
};

// Stats section styles
export const statsSectionSx: SxProps<Theme> = {
  padding: '12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

export const statsRowSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

export const statItemSx: SxProps<Theme> = {
  fontSize: '12px',
  color: '#666',
};

// Configuration slider styles
export const configurationSliderSx: SxProps<Theme> = {
  position: 'fixed',
  right: 0,
  top: 0,
  width: '550px',
  height: '100vh',
  backgroundColor: '#fff',
  boxShadow: '-4px 0 12px rgba(0,0,0,0.15)',
  zIndex: 1300,
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.3s ease-in-out',
};

export const configurationHeaderSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 20px',
  borderBottom: '1px solid #e0e0e0',
  backgroundColor: '#f5f5f5',
};

export const configurationContentSx: SxProps<Theme> = {
  flex: 1,
  overflowY: 'auto',
  padding: '20px',
};

// Tab styles
export const tabsSx: SxProps<Theme> = {
  borderBottom: '1px solid #e0e0e0',
  minHeight: '48px',
  '& .MuiTabs-indicator': {
    backgroundColor: '#0066ee',
    height: '2px',
  },
};

export const tabSx: SxProps<Theme> = {
  textTransform: 'none',
  fontSize: '13px',
  fontWeight: 600,
  minHeight: '48px',
  color: '#666',
  '&.Mui-selected': {
    color: '#0066ee',
    fontWeight: 600,
  },
};

// Form field styles
export const formFieldContainerSx: SxProps<Theme> = {
  marginBottom: '12px',
};

export const formLabelSx: SxProps<Theme> = {
  fontSize: '12px',
  fontWeight: 600,
  color: '#333',
  marginBottom: '6px',
  display: 'block',
};

export const textFieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    fontSize: '12px',
    fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  '& .MuiOutlinedInput-input': {
    padding: '8px 12px',
  },
};

// Button styles
export const primaryButtonSx: SxProps<Theme> = {
  fontSize: '12px',
  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  backgroundColor: '#0066ee',
  textTransform: 'none',
  minWidth: 'auto',
  padding: '6px 16px',
  '&:hover': {
    backgroundColor: '#0066ee',
  },
};

export const secondaryButtonSx: SxProps<Theme> = {
  fontSize: '12px',
  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  textTransform: 'none',
  minWidth: 'auto',
  padding: '6px 16px',
  color: '#666',
  borderColor: '#d0d0d0',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
    borderColor: '#999',
  },
};

// Menu styles
export const menuSx: SxProps<Theme> = {
  '& .MuiPaper-root': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    borderRadius: '4px',
  },
};

export const menuItemSx: SxProps<Theme> = {
  fontSize: '13px',
  padding: '8px 16px',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
};

// AG Grid styles
export const agGridContainerSx: SxProps<Theme> = {
  height: '400px',
  width: '100%',
  '& .ag-header-cell-custom': {
    fontSize: '12px',
    fontWeight: 600,
    color: '#333',
  },
  '& .ag-cell-custom': {
    fontSize: '12px',
    color: '#4A4E52',
    borderBottom: '1px solid #f0f0f0',
  },
};

// Popover styles
export const popoverSx: SxProps<Theme> = {
  '& .MuiPaper-root': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    borderRadius: '4px',
    padding: '16px',
    minWidth: '300px',
  },
};

// Value dropdown popover styles
export const valueDropdownPopoverSx: SxProps<Theme> = {
  '& .MuiPaper-root': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    borderRadius: '4px',
    padding: '16px',
    minWidth: '400px',
  },
};

// Edit parameter panel styles
export const editParameterPanelSx: SxProps<Theme> = {
  padding: '0px',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
};

// Delete warning modal styles
export const deleteWarningModalSx: SxProps<Theme> = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  backgroundColor: '#fff',
  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
  borderRadius: '8px',
  padding: '24px',
};

// Arrow box styles (for connections)
export const arrowBoxSx: SxProps<Theme> = {
  position: 'absolute',
  right: '-12px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '24px',
  height: '24px',
  backgroundColor: '#0066ee',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  zIndex: 10,
  '&:hover': {
    backgroundColor: '#0066ee',
    transform: 'translateY(-50%) scale(1.1)',
  },
};

// Connection line styles
export const connectionLineSx = (startX: number, startY: number, endX: number, endY: number): React.CSSProperties => ({
  position: 'fixed',
  pointerEvents: 'none',
  zIndex: 1000,
  stroke: '#0066ee',
  strokeWidth: 2,
    fill: 'none',
    strokeDasharray: '0',
});

// Notification styles
export const notificationSx: SxProps<Theme> = {
  '& .MuiAlert-root': {
    fontSize: '12px',
    fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
};

// Checkbox styles
export const checkboxContainerSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

export const checkboxLabelSx: SxProps<Theme> = {
  fontSize: '12px',
  color: '#4A4E52',
};

// ID copy button styles
export const idCopyButtonSx: SxProps<Theme> = {
  fontSize: '11px',
  padding: '2px 8px',
  minWidth: 'auto',
  textTransform: 'none',
  backgroundColor: idCopied => idCopied ? '#4CAF50' : '#f5f5f5',
  color: idCopied => idCopied ? '#fff' : '#666',
  '&:hover': {
    backgroundColor: idCopied => idCopied ? '#45a049' : '#e0e0e0',
  },
};

// Version badge styles
export const versionBadgeSx: SxProps<Theme> = {
  fontSize: '10px',
  padding: '2px 6px',
  backgroundColor: '#e3f2fd',
  color: '#0066ee',
  borderRadius: '4px',
  fontWeight: 600,
};

// Status indicator styles
export const statusIndicatorSx = (status: string): SxProps<Theme> => ({
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: (() => {
    if (status === 'Running') return '#4CAF50';
    if (status === 'Stopped') return '#f44336';
    if (status === 'Invalid') return '#ff9800';
    return '#9e9e9e';
  })(),
});
