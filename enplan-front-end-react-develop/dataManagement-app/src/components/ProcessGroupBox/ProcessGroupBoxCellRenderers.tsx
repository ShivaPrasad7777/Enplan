// ProcessGroupBoxCellRenderers.tsx - Extracted cell renderer components
import React from 'react';
import { Box, Typography } from '@mui/material';
import { ArrowUp, TrashCan, InformationFilled } from '@carbon/icons-react';
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));
import CustomTooltip from 'commonApp/CustomTooltip';
import { actionButtonSx } from './ProcessGroupBoxColumnDefsUtils';

interface PropertyCellRendererProps {
  value: string;
}

export const PropertyCellRenderer: React.FC<PropertyCellRendererProps> = ({ value }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', height: '100%', padding: '4px 0', width: '100%', position: 'relative' }}>
    <Typography sx={{
      fontSize: '12px',
      color:'#5F6368',
      flex: '1 1 auto',
      paddingRight: '28px',
      paddingTop: '8px',
      paddingBottom: '8px',
      overflow: 'visible',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      wordBreak: 'break-word',
      lineHeight: '22px'
    }}>
      {value}
    </Typography>
    <React.Suspense fallback={<span />}>
      <IconWithTooltip
        title={`Information about ${value}`}
        placement="top"
        icon={(
          <Box sx={{ position: 'absolute', right: '8px', top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6c757d', cursor: 'default', transition: 'color 120ms ease-in-out', '&:hover': { color: '#87CEEB' } }}>
            <InformationFilled size={14} style={{ display: 'block' }} />
          </Box>
        )}
      />
    </React.Suspense>
  </Box>
);

interface ValueCellRendererProps {
  value: string;
  propertyName: string;
  onValueClick: (e: React.MouseEvent, propertyName: string, value: string) => void;
}

export const ValueCellRenderer: React.FC<ValueCellRendererProps> = ({ value, propertyName, onValueClick }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', padding: '4px 0', width: '100%', position: 'relative' }}>
    <Typography sx={{
      fontSize: '12px',
      color: '#5F6368',
      flex: '1 1 auto',
      paddingRight: '28px',
      paddingTop: '8px',
      paddingBottom: '8px',
      overflow: 'visible',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      wordBreak: 'break-word',
      lineHeight: '22px',
      cursor: 'pointer'
    }}
    onClick={(e) => onValueClick(e, propertyName, value)}>
      {value || 'No value set'}
    </Typography>
  </Box>
);

interface ActionsCellRendererProps {
  propertyName: string;
  value: string;
  onEditClick: (e: React.MouseEvent, propertyName: string, value: string) => void;
  onDeleteClick: (e: React.MouseEvent, propertyName: string) => void;
}

export const ActionsCellRenderer: React.FC<ActionsCellRendererProps> = ({ 
  propertyName, 
  value, 
  onEditClick, 
  onDeleteClick 
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', height: '100%', width: '100%', padding: '4px 0', justifyContent: 'flex-start' }}>
    <CustomTooltip title="Edit Parameter" placement="top">
      <Box
        component="button"
        disabled
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          // Disabled - do nothing
        }}
        sx={{
          ...actionButtonSx,
          opacity: 0.3,
          cursor: 'not-allowed',
          pointerEvents: 'none',
        }}
      >
        <ArrowUp size={14} style={{ color: '#6c757d' }} />
      </Box>
    </CustomTooltip>
    <CustomTooltip title="Delete" placement="top">
      <Box
        component="button"
        onClick={(e: React.MouseEvent) => onDeleteClick(e, propertyName)}
        sx={actionButtonSx}
      >
        <TrashCan size={14} style={{ color: '#6c757d' }} />
      </Box>
    </CustomTooltip>
  </Box>
);

